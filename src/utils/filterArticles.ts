import type { Article } from '../types';

export function filterArticlesByTitle(articles: Article[], query: string): Article[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return articles;
  }

  return articles.filter((article) => article.title.toLowerCase().includes(normalizedQuery));
}
