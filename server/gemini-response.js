export function parseGeminiJson(text) {
  if (typeof text !== "string" || !text.trim()) {
    throw new SyntaxError("Gemini returned an empty response.");
  }

  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return JSON.parse(fenced ? fenced[1] : trimmed);
}
