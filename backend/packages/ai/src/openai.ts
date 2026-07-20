import type {
  AiProvider,
  ChatMessage,
  FraudSignal,
  ImageEnhanceInput,
  ProductDescriptionInput,
} from "./types";

const ENDPOINT =
  process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1/chat/completions";

interface OpenAiOptions {
  apiKey?: string;
  model?: string;
}

/**
 * Pluggable OpenAI-compatible chat provider. Works with OpenAI and any
 * OpenAI-compatible endpoint (Azure, local LLMs, etc.). Requires an API key.
 */
export class OpenAiProvider implements AiProvider {
  readonly name = "openai" as const;
  private apiKey: string;
  private model: string;

  constructor(opts: OpenAiOptions = {}) {
    this.apiKey = opts.apiKey ?? process.env.OPENAI_API_KEY ?? "";
    this.model = opts.model ?? process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  }

  private async chat(
    messages: ChatMessage[],
    maxTokens = 600,
  ): Promise<string> {
    if (!this.apiKey) throw new Error("OpenAI API key not configured");
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        max_tokens: maxTokens,
      }),
    });
    if (!res.ok) throw new Error(`OpenAI error ${res.status}`);
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return json.choices?.[0]?.message?.content ?? "";
  }

  async generateProductDescription(input: ProductDescriptionInput) {
    const sys =
      `You are an e-commerce copywriter. Write a concise product title, ` +
      `a 2-3 sentence description, and 3 tag keywords. Respond as JSON: ` +
      `{"title":string,"description":string,"tags":string[]}.`;
    const user =
      `Name: ${input.name}\nCategory: ${input.category ?? "general"}\n` +
      `Brand: ${input.brand ?? "n/a"}\nTone: ${input.tone ?? "professional"}\n` +
      `Features: ${(input.features ?? []).join(", ") || "n/a"}\n` +
      `Language: ${input.language ?? "en"}`;
    const text = await this.chat([
      { role: "system", content: sys },
      { role: "user", content: user },
    ]);
    try {
      return JSON.parse(text) as {
        title: string;
        description: string;
        tags: string[];
      };
    } catch {
      return { title: input.name, description: text, tags: [] };
    }
  }

  shoppingAssistant(messages: ChatMessage[]) {
    return this.chat(messages, 400);
  }

  async enhanceImage(input: ImageEnhanceInput) {
    // Real image pipelines require a vision/tool service; return passthrough.
    return { url: input.imageUrl, applied: input.enhancements ?? [] };
  }

  async scoreFraud(signals: Record<string, unknown>): Promise<FraudSignal> {
    const sys =
      `You are a fraud analyst. Given a JSON of order signals, return JSON: ` +
      `{"score":number(0..1),"reasons":string[],"action":"ALLOW"|"REVIEW"|"BLOCK"}.`;
    const text = await this.chat(
      [
        { role: "system", content: sys },
        { role: "user", content: JSON.stringify(signals) },
      ],
      300,
    );
    try {
      return JSON.parse(text) as FraudSignal;
    } catch {
      return { score: 0.1, reasons: ["parse-fallback"], action: "ALLOW" };
    }
  }

  async recommend(
    _userId: string,
    context: { viewedIds: string[]; purchasedIds: string[]; category?: string },
  ) {
    const sys =
      `Given browsing context, return a JSON array of recommended product ids ` +
      `(strings), max 10.`;
    const text = await this.chat([
      { role: "system", content: sys },
      {
        role: "user",
        content: JSON.stringify(context),
      },
    ]);
    try {
      return JSON.parse(text) as string[];
    } catch {
      return [];
    }
  }
}
