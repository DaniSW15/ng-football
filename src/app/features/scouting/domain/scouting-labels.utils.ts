export function parseTagsInput(tagsText: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of tagsText.split(',')) {
    const cleaned = part.trim();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      tags.push(cleaned);
    }
  }

  return tags;
}

export function clampSimilarityScore(score: number): number {
  if (Number.isNaN(score)) {
    return 0;
  }
  return Math.min(1, Math.max(0, score));
}

export function formatSimilarityPercent(score: number): string {
  const pct = clampSimilarityScore(score) * 100;
  return `${pct.toFixed(1)}%`;
}
