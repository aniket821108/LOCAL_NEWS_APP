export type ContentKind = 'article' | 'blog' | 'report';

export type FeedCategory = 'All' | 'Featured' | 'Blogs' | 'Reports' | 'Agencies';

export interface ArticleAuthor {
  name: string;
  socials: Record<string, string | null> | null;
}

export interface Article {
  id: number;
  title: string;
  summary: string;
  image_url: string;
  news_site: string;
  published_at: string;
  url: string;
  authors?: ArticleAuthor[];
  updated_at?: string;
  featured?: boolean;
  kind?: ContentKind;
}

export interface SpaceflightArticlesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Article[];
}

export interface SpaceflightInfoResponse {
  version: string;
  news_sites: string[];
}

export interface CachedFeedSnapshot {
  articles: Article[];
  featured: Article[];
  blogs: Article[];
  reports: Article[];
  publishers: string[];
  cachedAt: string;
}
