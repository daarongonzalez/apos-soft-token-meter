export const MODEL_COLORS: Record<string, { color: string; dash: number[] }> = {
  "claude-3-5-sonnet":  { color: "#534AB7", dash: [] },
  "claude-3-5-haiku":   { color: "#854F0B", dash: [2, 3] },
  "claude-3-opus":      { color: "#3C3489", dash: [8, 4] },
  "claude-sonnet-4-6":  { color: "#6B5CE7", dash: [5, 2] },
  "claude-haiku-4-5":   { color: "#A0671A", dash: [2, 4] },
  "gpt-4o":             { color: "#0F6E56", dash: [6, 3] },
  "gpt-4o-mini":        { color: "#185FA5", dash: [8, 4] },
  "gpt-4-turbo":        { color: "#1A7A6E", dash: [4, 2] },
  "gemini-1.5-pro":     { color: "#993C1D", dash: [3, 3] },
  "gemini-1.5-flash":   { color: "#712B13", dash: [6, 2, 2, 2] },
};

export const FALLBACK_COLOR = { color: "#888780", dash: [4, 4] };

export function getModelColor(model: string): { color: string; dash: number[] } {
  // Try exact match first, then prefix match
  if (MODEL_COLORS[model]) return MODEL_COLORS[model];
  const key = Object.keys(MODEL_COLORS).find((k) => model.startsWith(k) || k.startsWith(model));
  return key ? MODEL_COLORS[key] : FALLBACK_COLOR;
}
