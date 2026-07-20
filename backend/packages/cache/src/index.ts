export interface CacheAdapter {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  remember<T>(key: string, ttlSeconds: number, fn: () => Promise<T>): Promise<T>;
}

/** In-memory fallback used when Redis is unavailable. */
class MemoryCache implements CacheAdapter {
  private store = new Map<string, { value: unknown; exp: number }>();

  async get<T>(key: string): Promise<T | null> {
    const hit = this.store.get(key);
    if (!hit) return null;
    if (hit.exp && Date.now() > hit.exp) {
      this.store.delete(key);
      return null;
    }
    return hit.value as T;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    this.store.set(key, {
      value,
      exp: ttlSeconds ? Date.now() + ttlSeconds * 1000 : 0,
    });
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  async remember<T>(key: string, ttl: number, fn: () => Promise<T>) {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const fresh = await fn();
    await this.set(key, fresh, ttl);
    return fresh;
  }
}

/**
 * Redis-backed cache adapter. Requires `ioredis` + REDIS_URL. If Redis is not
 * configured, gracefully falls back to an in-memory store so the app runs
 * locally without infrastructure.
 */
class RedisCache implements CacheAdapter {
  private client: any;
  private memory = new MemoryCache();

  constructor(url?: string) {
    // Lazily required so the package imports even without the dep installed.
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Redis = require("ioredis");
      this.client = new Redis(url ?? process.env.REDIS_URL ?? "redis://localhost:6379");
    } catch {
      this.client = null;
    }
  }

  private fallback<T>(op: keyof CacheAdapter, ...args: unknown[]): Promise<T> {
    return (this.memory as any)[op](...args) as Promise<T>;
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.client) return this.fallback<T>("get", key);
    const raw = await this.client.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    if (!this.client) return this.fallback("set", key, value, ttlSeconds);
    const raw = JSON.stringify(value);
    if (ttlSeconds) await this.client.set(key, raw, "EX", ttlSeconds);
    else await this.client.set(key, raw);
  }

  async del(key: string): Promise<void> {
    if (!this.client) return this.fallback("del", key);
    await this.client.del(key);
  }

  async remember<T>(key: string, ttl: number, fn: () => Promise<T>) {
    if (!this.client) return this.fallback<T>("remember", key, ttl, fn);
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const fresh = await fn();
    await this.set(key, fresh, ttl);
    return fresh;
  }
}

let singleton: CacheAdapter | null = null;

export function getCache(): CacheAdapter {
  if (singleton) return singleton;
  singleton = new RedisCache(process.env.REDIS_URL);
  return singleton;
}

export const memoryCache = new MemoryCache();
