import type { LanguageModel } from "ai";

export function getModelId(model: LanguageModel | string): string {
  if (typeof model === "string") return model;
  if (model && typeof model === "object" && typeof model.modelId === "string") {
    return model.modelId;
  }
  return "";
}
