import type {
  Article,
  CachedFeedSnapshot,
  ContentKind,
  SpaceflightArticlesResponse,
  SpaceflightInfoResponse,
} from '../types';

export const SPACEFLIGHT_NEWS_API_ROOT = 'https://api.spaceflightnewsapi.net/v4';
export const SPACEFLIGHT_NEWS_API_BASE = `${SPACEFLIGHT_NEWS_API_ROOT}/articles/`;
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
  offset?: number;
  newsSite?: string;
  search?: string;
  isFeatured?: boolean;
  kind?: ContentKind;
  signal?: AbortSignal;
}

const ENDPOINT_BY_KIND: Record<ContentKind, string> = {
  article: `${SPACEFLIGHT_NEWS_API_ROOT}/articles/`,
  blog: `${SPACEFLIGHT_NEWS_API_ROOT}/blogs/`,
  report: `${SPACEFLIGHT_NEWS_API_ROOT}/reports/`,
};

function normalizeArticle(raw: Article, kind: ContentKind): Article {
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
    kind: raw.kind ?? kind,
  };
}

function isValidArticleRecord(item: unknown): item is Article {
  if (!item || typeof item !== 'object') {
    return false;
  }
  const candidate = item as Record<string, unknown>;
  return typeof candidate.id === 'number' && typeof candidate.title === 'string';
}

async function fetchJsonWithTimeout<T>(url: string, signal?: AbortSignal): Promise<T> {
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
    const response = await fetch(url, {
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

    return (await response.json()) as T;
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

export async function fetchArticles(options: FetchArticlesOptions = {}): Promise<Article[]> {
  const {
    limit = DEFAULT_ARTICLE_LIMIT,
    offset,
    newsSite,
    search,
    isFeatured,
    kind = 'article',
    signal,
  } = options;

  const params = new URLSearchParams();
  params.set('limit', String(limit));

  if (typeof offset === 'number' && offset > 0) {
    params.set('offset', String(offset));
  }
  if (newsSite && newsSite.trim()) {
    params.set('news_site', newsSite.trim());
  }
  if (search && search.trim()) {
    params.set('search', search.trim());
  }
  if (isFeatured) {
    params.set('is_featured', 'true');
  }

  const baseUrl = ENDPOINT_BY_KIND[kind];
  const endpoint = `${baseUrl}?${params.toString()}`;
  const payload = await fetchJsonWithTimeout<unknown>(endpoint, signal);

  if (
    !payload ||
    typeof payload !== 'object' ||
    !Array.isArray((payload as SpaceflightArticlesResponse).results)
  ) {
    throw new NewsApiError('Received an unexpected response from the news feed.');
  }

  return (payload as SpaceflightArticlesResponse).results
    .filter(isValidArticleRecord)
    .map((item) => normalizeArticle(item, kind));
}

export async function fetchNewsSites(signal?: AbortSignal): Promise<string[]> {
  const payload = await fetchJsonWithTimeout<unknown>(`${SPACEFLIGHT_NEWS_API_ROOT}/info/`, signal);

  if (
    !payload ||
    typeof payload !== 'object' ||
    !Array.isArray((payload as SpaceflightInfoResponse).news_sites)
  ) {
    return [];
  }

  return (payload as SpaceflightInfoResponse).news_sites
    .filter((site): site is string => typeof site === 'string' && site.trim().length > 0)
    .map((site) => site.trim());
}

export async function fetchDashboardFeed(signal?: AbortSignal): Promise<CachedFeedSnapshot> {
  const articlesPromise = fetchArticles({ limit: DEFAULT_ARTICLE_LIMIT, kind: 'article', signal });
  const featuredPromise = fetchArticles({ limit: 8, isFeatured: true, kind: 'article', signal });
  const blogsPromise = fetchArticles({ limit: 12, kind: 'blog', signal });
  const reportsPromise = fetchArticles({ limit: 10, kind: 'report', signal });
  const sitesPromise = fetchNewsSites(signal);

  const [articles, featuredRes, blogsRes, reportsRes, sitesRes] = await Promise.all([
    articlesPromise,
    featuredPromise.catch(() => [] as Article[]),
    blogsPromise.catch(() => [] as Article[]),
    reportsPromise.catch(() => [] as Article[]),
    sitesPromise.catch(() => [] as string[]),
  ]);

  const fallbackPublishers = Array.from(new Set(articles.map((item) => item.news_site)));

  return {
    articles,
    featured: featuredRes.length > 0 ? featuredRes : articles.slice(0, 3),
    blogs: blogsRes,
    reports: reportsRes,
    publishers: sitesRes.length > 0 ? sitesRes : fallbackPublishers,
    cachedAt: new Date().toISOString(),
  };
}
