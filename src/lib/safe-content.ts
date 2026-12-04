export function safeLocalPath(value: unknown, fallback = "/en") {
  return typeof value === "string" && /^\/(en|fr)(\/|$)/.test(value) && !value.startsWith("//") ? value : fallback;
}

export function safeMediaPath(value: unknown) {
  return typeof value === "string" && /^\/(assets|api\/media)\//.test(value) && !value.startsWith("//") ? value : "";
}
