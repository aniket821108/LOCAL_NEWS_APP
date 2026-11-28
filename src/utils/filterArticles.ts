import type { Article } from '../types';

const STOP_WORDS = new Set([
  'with',
  'from',
  'that',
  'this',
  'will',
  'have',
  'more',
  'after',
  'into',
  'over',
  'first',
  'live',
  'coverage',
  'mission',
  'space',
  'news',
  'launch',
  'report',
  'update',
]);

export function filterArticlesByTitle(articles: Article[], query: string): Article[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return articles;
  }

  return articles.filter((article) => article.title.toLowerCase().includes(normalizedQuery));
}

export function filterArticlesByQuery(articles: Article[], query: string): Article[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return articles;
  }

  return articles.filter(
    (article) =>
      article.title.toLowerCase().includes(normalizedQuery) ||
      article.news_site.toLowerCase().includes(normalizedQuery) ||
      article.summary.toLowerCase().includes(normalizedQuery),
  );
}

export function getSearchSuggestions(
  articles: Article[],
  query: string,
  limit: number = 5,
): string[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return [];
  }

  const seen = new Set<string>();
  const suggestions: string[] = [];

  for (const article of articles) {
    const title = article.title.trim();
    if (title.toLowerCase().includes(normalizedQuery) && !seen.has(title)) {
      seen.add(title);
      suggestions.push(title);
      if (suggestions.length >= limit) {
        break;
      }
    }
  }

  return suggestions;
}

export function getCategoryLabel(article: Article): string {
  if (article.kind === 'blog') {
    return 'Analysis & Blog';
  }
  if (article.kind === 'report') {
    return 'Mission Report';
  }
  if (article.featured) {
    return 'Featured';
  }
  return 'Dispatch';
}

function tokenizeTitle(title: string): Set<string> {
  const tokens = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOP_WORDS.has(word));
  return new Set(tokens);
}

export function findRelatedArticles(
  article: Article,
  pool: Article[],
  limit: number = 4,
): Article[] {
  const targetTokens = tokenizeTitle(article.title);

  const scored = pool
    .filter((candidate) => !(candidate.id === article.id && candidate.kind === article.kind))
    .map((candidate) => {
      let score = 0;
      if (candidate.news_site === article.news_site) {
        score += 2;
      }
      const candidateTokens = tokenizeTitle(candidate.title);
      for (const token of targetTokens) {
        if (candidateTokens.has(token)) {
          score += 3;
        }
      }
      return { candidate, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length >= limit) {
    return scored.slice(0, limit).map((entry) => entry.candidate);
  }

  const selectedIds = new Set(scored.map((entry) => `${entry.candidate.kind ?? 'article'}-${entry.candidate.id}`));
  const fallback = pool.filter((candidate) => {
    const key = `${candidate.kind ?? 'article'}-${candidate.id}`;
    return !(candidate.id === article.id && candidate.kind === article.kind) && !selectedIds.has(key);
  });

  return [...scored.map((entry) => entry.candidate), ...fallback].slice(0, limit);
}
