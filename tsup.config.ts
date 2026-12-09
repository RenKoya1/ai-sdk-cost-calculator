import { defineConfig } from "tsup";

const providers = [
  "anthropic",
  "cerebras",
  "cohere",
  "deepseek",
  "fireworks",
  "glm",
  "google",
  "groq",
  "meta",
  "mistral",
  "moonshot",
  "openai",
  "openrouter",
  "perplexity",
  "qwen",
  "together",
  "xai",
] as const;

export default defineConfig({
  entry: {
    index: "src/index.ts",
    detect: "src/shared/detect-requests.ts",
    "pricing/index": "src/pricing/index.ts",
    ...Object.fromEntries(
      providers.map((p) => [`pricing/${p}`, `src/pricing/providers/${p}.ts`]),
    ),
  },
  format: ["cjs", "esm"],
  dts: true,
  clean: true,
  minify: true,
  splitting: true,
  treeshake: true,
});
