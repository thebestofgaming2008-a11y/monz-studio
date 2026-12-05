export function errorText(e: unknown) {
  return e instanceof Error
    ? e.message.replace(/^.*ConvexError: /, "").split("\n")[0]
    : "Something went wrong. Please try again.";
}

export function field(f: FormData, key: string) {
  const v = f.get(key);
  return typeof v === "string" ? v : "";
}
export function cssValue(v: unknown, fallback: string) {
  return typeof v === "string" || typeof v === "number" ? String(v) : fallback;
}
