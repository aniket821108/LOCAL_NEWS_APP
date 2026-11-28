import type { Article } from '../types';

const WORDS_PER_MINUTE = 180;

export function estimateReadingMinutes(article: Pick<Article, 'title' | 'summary'>): number {
  const combined = `${article.title} ${article.summary}`.trim();
  if (!combined) {
    return 1;
  }
  const words = combined.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export function formatReadingTime(article: Pick<Article, 'title' | 'summary'>): string {
  const minutes = estimateReadingMinutes(article);
  return `${minutes} min read`;
}
