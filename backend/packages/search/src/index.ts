export interface SearchDoc {
  id: string;
  title: string;
  description?: string;
  category?: string;
  brand?: string;
  price?: number;
  tags?: string[];
  [k: string]: unknown;
}

export interface SearchHit extends SearchDoc {
  score: number;
}

export interface SearchQuery {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  tags?: string[];
  limit?: number;
  offset?: number;
}

export interface SearchAdapter {
  index(name: string, docs: SearchDoc[]): Promise<void>;
  upsert(name: string, doc: SearchDoc): Promise<void>;
  remove(name: string, id: string): Promise<void>;
  search(name: string, query: SearchQuery): Promise<SearchHit[]>;
}

class MemorySearch implements SearchAdapter {
  private indices = new Map<string, SearchDoc[]>();

  private get(name: string): SearchDoc[] {
    if (!this.indices.has(name)) this.indices.set(name, []);
    return this.indices.get(name)!;
  }

  async index(name: string, docs: SearchDoc[]): Promise<void> {
    this.indices.set(name, [...docs]);
  }

  async upsert(name: string, doc: SearchDoc): Promise<void> {
    const list = this.get(name);
    const idx = list.findIndex((d) => d.id === doc.id);
    if (idx >= 0) list[idx] = doc;
    else list.push(doc);
  }

  async remove(name: string, id: string): Promise<void> {
    const list = this.get(name);
    this.indices.set(
      name,
      list.filter((d) => d.id !== id),
    );
  }

  async search(name: string, query: SearchQuery): Promise<SearchHit[]> {
    let docs = this.get(name);
    const q = query.q?.toLowerCase();
    if (q) {
      docs = docs.filter((d) => {
        const hay = `${d.title} ${d.description ?? ""} ${d.category ?? ""} ${
          d.brand ?? ""
        } ${(d.tags ?? []).join(" ")}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (query.category) docs = docs.filter((d) => d.category === query.category);
    if (query.brand) docs = docs.filter((d) => d.brand === query.brand);
    if (query.minPrice != null) docs = docs.filter((d) => (d.price ?? 0) >= query.minPrice!);
    if (query.maxPrice != null) docs = docs.filter((d) => (d.price ?? 0) <= query.maxPrice!);
    if (query.tags?.length)
      docs = docs.filter((d) => (query.tags ?? []).some((t) => d.tags?.includes(t)));
    const offset = query.offset ?? 0;
    const limit = query.limit ?? 20;
    return docs
      .slice(offset, offset + limit)
      .map((d, i) => ({ ...d, score: 1 - i * 0.01 }));
  }
}

/**
 * Elasticsearch/OpenSearch adapter. Uses the REST API (no native client dep
 * required) so it works with both ES and OpenSearch. Falls back to in-memory
 * search when SEARCH_URL is not set.
 */
class EsSearch implements SearchAdapter {
  private base: string;
  private memory = new MemorySearch();

  constructor(baseUrl?: string) {
    this.base = baseUrl ?? process.env.SEARCH_URL ?? "http://localhost:9200";
  }

  private async es(path: string, body?: unknown, method = "GET") {
    const res = await fetch(`${this.base}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`Search error ${res.status}`);
    return res.json();
  }

  async index(name: string, docs: SearchDoc[]): Promise<void> {
    try {
      await this.es(`/${name}`, {
        mappings: { properties: { title: { type: "text" } } },
      }, "PUT");
      for (const d of docs) await this.upsert(name, d);
    } catch {
      return this.memory.index(name, docs);
    }
  }

  async upsert(name: string, doc: SearchDoc): Promise<void> {
    try {
      await this.es(`/${name}/_doc/${doc.id}`, doc, "PUT");
    } catch {
      return this.memory.upsert(name, doc);
    }
  }

  async remove(name: string, id: string): Promise<void> {
    try {
      await this.es(`/${name}/_doc/${id}`, undefined, "DELETE");
    } catch {
      return this.memory.remove(name, id);
    }
  }

  async search(name: string, query: SearchQuery): Promise<SearchHit[]> {
    const must: unknown[] = [];
    if (query.q) must.push({ match: { _all: query.q } });
    if (query.category) must.push({ term: { category: query.category } });
    if (query.brand) must.push({ term: { brand: query.brand } });
    const filter: unknown[] = [];
    if (query.minPrice != null)
      filter.push({ range: { price: { gte: query.minPrice } } });
    if (query.maxPrice != null)
      filter.push({ range: { price: { lte: query.maxPrice } } });
    try {
      const body: any = {
        size: query.limit ?? 20,
        from: query.offset ?? 0,
        query: { bool: { must, filter } },
      };
      const res: any = await this.es(`/${name}/_search`, body, "POST");
      return (res.hits?.hits ?? []).map((h: any) => ({
        ...h._source,
        score: h._score,
      }));
    } catch {
      return this.memory.search(name, query);
    }
  }
}

let singleton: SearchAdapter | null = null;

export function getSearch(): SearchAdapter {
  if (singleton) return singleton;
  singleton = new EsSearch(process.env.SEARCH_URL);
  return singleton;
}

export const memorySearch = new MemorySearch();
