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
}

export interface SpaceflightArticlesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Article[];
}
