import type { Article, SpaceflightArticlesResponse } from '../types';

export const SPACEFLIGHT_NEWS_API_BASE = 'https://api.spaceflightnewsapi.net/v4/articles/';
export const DEFAULT_ARTICLE_LIMIT = 20;
const REQUEST_TIMEOUT_MS = 15000;

export class NewsApiError extends Error {
  readonly statusCode?: number;
  readonly isTimeout: boolean;

  constructor(message: string, options?: { statusCode?: number; isTimeout?: boolean }) {
    super(message);
    this.name = 'NewsApiError';
    this.statusCode = options?.statusCode;
    this.isTimeout = options?.isTimeout ?? false;
  }
}

export interface FetchArticlesOptions {
  limit?: number;
  signal?: AbortSignal;
}

function normalizeArticle(raw: Article): Article {
  return {
    ...raw,
    title: typeof raw.title === 'string' ? raw.title.trim() : 'Untitled Article',
    summary: typeof raw.summary === 'string' ? raw.summary.trim() : '',
    image_url: typeof raw.image_url === 'string' ? raw.image_url.trim() : '',
    news_site:
      typeof raw.news_site === 'string' && raw.news_site.trim()
        ? raw.news_site.trim()
        : 'LocalNews',
    published_at: typeof raw.published_at === 'string' ? raw.published_at : '',
    url: typeof raw.url === 'string' ? raw.url.trim() : '',
  };
}

function isValidArticleRecord(item: unknown): item is Article {
  if (!item || typeof item !== 'object') {
    return false;
  }
  const candidate = item as Record<string, unknown>;
  return typeof candidate.id === 'number' && typeof candidate.title === 'string';
}

export async function fetchArticles(options: FetchArticlesOptions = {}): Promise<Article[]> {
  const { limit = DEFAULT_ARTICLE_LIMIT, signal } = options;
  const endpoint = `${SPACEFLIGHT_NEWS_API_BASE}?limit=${encodeURIComponent(String(limit))}`;

  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const handleCallerAbort = () => {
    controller.abort();
  };

  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      const abortError = new Error('Request cancelled.');
      abortError.name = 'AbortError';
      throw abortError;
    }
    signal.addEventListener('abort', handleCallerAbort, { once: true });
  }

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new NewsApiError(
        `Unable to load news right now (HTTP ${response.status}). Please try again.`,
        { statusCode: response.status },
      );
    }

    const payload: unknown = await response.json();

    if (
      !payload ||
      typeof payload !== 'object' ||
      !Array.isArray((payload as SpaceflightArticlesResponse).results)
    ) {
      throw new NewsApiError('Received an unexpected response from the news feed.');
    }

    return (payload as SpaceflightArticlesResponse).results
      .filter(isValidArticleRecord)
      .map(normalizeArticle);
  } catch (error) {
    if (error instanceof NewsApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      if (timedOut) {
        throw new NewsApiError(
          'The request took too long to respond. Please check your connection and try again.',
          { isTimeout: true },
        );
      }
      throw error;
    }

    throw new NewsApiError(
      'Unable to reach the news server. Please check your internet connection and try again.',
    );
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', handleCallerAbort);
    }
  }
}
