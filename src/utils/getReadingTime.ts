const WORDS_PER_MINUTE = 200;

export function getReadingTime(body?: string): string {
  if (!body) return "1 min read";

  const cleanText = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/[#>*_~\-\[\]()!|]/g, " ");

  const words = cleanText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const minutes = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
  return `${minutes} min read`;
}
