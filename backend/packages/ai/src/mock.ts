import type {
  AiProvider,
  ChatMessage,
  FraudSignal,
  ImageEnhanceInput,
  ProductDescriptionInput,
} from "./types";

function pick<T>(arr: T[], seed: string): T {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return arr[h % arr.length]!;
}

const TAG_POOL = [
  "premium",
  "best-seller",
  "eco-friendly",
  "new-arrival",
  "limited-edition",
  "trending",
  "handmade",
  "fast-shipping",
];

export class MockAiProvider implements AiProvider {
  readonly name = "mock" as const;

  async generateProductDescription(input: ProductDescriptionInput) {
    const tone = input.tone ?? "professional";
    const brand = input.brand ? `from ${input.brand}` : "";
    const category = input.category ?? "product";
    const features = (input.features ?? [])
      .map((f) => f.trim())
      .filter(Boolean);
    const featureLine =
      features.length > 0
        ? ` Key features include ${features.join(", ")}.`
        : "";
    const title = `${input.name} — ${category} (${tone})`;
    const description =
      `Discover the ${input.name}, a ${tone} ${category} ${brand}. ` +
      `Crafted for everyday performance and reliability, it blends quality materials with thoughtful design.${featureLine} ` +
      `Backed by Openora's buyer protection and fast delivery.`;
    const tags = [pick(TAG_POOL, input.name), pick(TAG_POOL, category)];
    return { title, description, tags: [...new Set(tags)] };
  }

  async shoppingAssistant(messages: ChatMessage[]) {
    const last = [...messages].reverse().find((m) => m.role === "user");
    const q = last?.content ?? "";
    return (
      `Hi! I'm your Openora shopping assistant (mock). You asked: "${q}". ` +
      `Based on our catalog, I'd suggest browsing top-rated items in your category, ` +
      `filtering by price and free shipping, and checking today's flash sales. ` +
      `Connect a real LLM provider to get personalized, live recommendations.`
    );
  }

  async enhanceImage(input: ImageEnhanceInput) {
    return {
      url: input.imageUrl,
      applied: input.enhancements ?? ["upscale", "color-correct"],
    };
  }

  async scoreFraud(signals: Record<string, unknown>): Promise<FraudSignal> {
    const amount = Number(signals.orderAmount ?? 0);
    const ipMismatch = Boolean(signals.ipCountryMismatch);
    const newAccount = Boolean(signals.accountAgeDays && Number(signals.accountAgeDays) < 1);
    let score = 0.05;
    const reasons: string[] = [];
    if (amount > 2000) {
      score += 0.3;
      reasons.push("High order value");
    }
    if (ipMismatch) {
      score += 0.4;
      reasons.push("Billing/IP country mismatch");
    }
    if (newAccount) {
      score += 0.2;
      reasons.push("New account placing large order");
    }
    score = Math.min(1, score);
    const action: FraudSignal["action"] =
      score > 0.7 ? "BLOCK" : score > 0.4 ? "REVIEW" : "ALLOW";
    return { score, reasons, action };
  }

  async recommend(
    _userId: string,
    context: { viewedIds: string[]; purchasedIds: string[]; category?: string },
  ) {
    // Mock: echo a deterministic shuffle of viewed + category signal.
    const pool = [...context.viewedIds, ...context.purchasedIds];
    return pool.length ? pool.slice(0, 5) : [];
  }
}
