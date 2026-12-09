/**
 * A model reference: a model id string, or any object exposing `modelId`.
 * An AI SDK `LanguageModel` (string id or provider model instance) fits this
 * shape, so it can be passed as is.
 */
export type ModelLike = string | { readonly modelId: string };

export function getModelId(model: ModelLike): string {
  if (typeof model === "string") return model;
  if (model && typeof model === "object" && typeof model.modelId === "string") {
    return model.modelId;
  }
  return "";
}
