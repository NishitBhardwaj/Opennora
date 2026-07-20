import { MockAiProvider } from "./mock";
import { OpenAiProvider } from "./openai";
import type { AiProvider } from "./types";

export * from "./types";
export { MockAiProvider } from "./mock";
export { OpenAiProvider } from "./openai";

let singleton: AiProvider | null = null;

/**
 * Returns the configured AI provider. Defaults to the deterministic mock so the
 * app runs with zero configuration. Set AI_PROVIDER=openai and OPENAI_API_KEY
 * to use a real LLM.
 */
export function getAiProvider(): AiProvider {
  if (singleton) return singleton;
  const name = (process.env.AI_PROVIDER ?? "mock").toLowerCase();
  switch (name) {
    case "openai":
    case "anthropic":
      singleton = new OpenAiProvider();
      break;
    default:
      singleton = new MockAiProvider();
  }
  return singleton;
}
