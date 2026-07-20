export type AiProviderName = "mock" | "openai" | "anthropic" | "custom";

export interface AiRequestOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface ProductDescriptionInput {
  name: string;
  category?: string;
  brand?: string;
  features?: string[];
  tone?: "professional" | "casual" | "luxury" | "playful";
  language?: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ImageEnhanceInput {
  imageUrl: string;
  enhancements?: ("upscale" | "denoise" | "background-remove" | "color-correct")[];
}

export interface FraudSignal {
  score: number; // 0..1, higher = riskier
  reasons: string[];
  action: "ALLOW" | "REVIEW" | "BLOCK";
}

export interface AiProvider {
  readonly name: AiProviderName;
  generateProductDescription(
    input: ProductDescriptionInput,
    opts?: AiRequestOptions,
  ): Promise<{ title: string; description: string; tags: string[] }>;
  shoppingAssistant(
    messages: ChatMessage[],
    context?: { catalogSnippet?: string },
    opts?: AiRequestOptions,
  ): Promise<string>;
  enhanceImage(
    input: ImageEnhanceInput,
    opts?: AiRequestOptions,
  ): Promise<{ url: string; applied: string[] }>;
  scoreFraud(
    signals: Record<string, unknown>,
    opts?: AiRequestOptions,
  ): Promise<FraudSignal>;
  recommend(
    userId: string,
    context: { viewedIds: string[]; purchasedIds: string[]; category?: string },
    opts?: AiRequestOptions,
  ): Promise<string[]>;
}
