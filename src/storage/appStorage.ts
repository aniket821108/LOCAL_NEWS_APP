import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Article, CachedFeedSnapshot, ThemeMode } from '../types';

const STORAGE_KEYS = {
  bookmarks: '@localnews/bookmarks_v1',
  themeMode: '@localnews/theme_mode_v1',
  cachedFeed: '@localnews/cached_feed_v1',
  searchHistory: '@localnews/search_history_v1',
} as const;

const MAX_SEARCH_HISTORY = 8;

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage failures are non-fatal; UI continues functioning in memory.
  }
}

export async function loadStoredBookmarks(): Promise<Article[]> {
  const parsed = await readJson<unknown>(STORAGE_KEYS.bookmarks);
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed.filter(
    (item): item is Article =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as Article).id === 'number' &&
      typeof (item as Article).title === 'string',
  );
}

export async function saveStoredBookmarks(bookmarks: Article[]): Promise<void> {
  await writeJson(STORAGE_KEYS.bookmarks, bookmarks);
}

export async function loadStoredThemeMode(): Promise<ThemeMode | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.themeMode);
    if (raw === 'system' || raw === 'light' || raw === 'dark') {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveStoredThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.themeMode, mode);
  } catch {
    // Ignore storage write errors.
  }
}

export async function loadCachedFeed(): Promise<CachedFeedSnapshot | null> {
  const parsed = await readJson<unknown>(STORAGE_KEYS.cachedFeed);
  if (!parsed || typeof parsed !== 'object') {
    return null;
  }
  const candidate = parsed as Partial<CachedFeedSnapshot>;
  if (!Array.isArray(candidate.articles) || candidate.articles.length === 0) {
    return null;
  }
  return {
    articles: candidate.articles,
    featured: Array.isArray(candidate.featured) ? candidate.featured : [],
    blogs: Array.isArray(candidate.blogs) ? candidate.blogs : [],
    reports: Array.isArray(candidate.reports) ? candidate.reports : [],
    publishers: Array.isArray(candidate.publishers) ? candidate.publishers : [],
    cachedAt: typeof candidate.cachedAt === 'string' ? candidate.cachedAt : new Date().toISOString(),
  };
}

export async function saveCachedFeed(snapshot: CachedFeedSnapshot): Promise<void> {
  await writeJson(STORAGE_KEYS.cachedFeed, snapshot);
}

export async function loadSearchHistory(): Promise<string[]> {
  const parsed = await readJson<unknown>(STORAGE_KEYS.searchHistory);
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed
    .filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
    .slice(0, MAX_SEARCH_HISTORY);
}

export async function saveSearchHistory(history: string[]): Promise<void> {
  await writeJson(STORAGE_KEYS.searchHistory, history.slice(0, MAX_SEARCH_HISTORY));
}

export async function clearFeedAndSearchCache(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([STORAGE_KEYS.cachedFeed, STORAGE_KEYS.searchHistory]);
  } catch {
    // Ignore storage removal errors.
  }
}
