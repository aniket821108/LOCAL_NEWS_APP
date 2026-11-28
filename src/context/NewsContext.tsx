import * as Network from 'expo-network';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';

import { fetchDashboardFeed } from '../api/newsApi';
import {
  clearFeedAndSearchCache,
  loadCachedFeed,
  loadSearchHistory,
  saveCachedFeed,
  saveSearchHistory,
} from '../storage/appStorage';
import type { Article } from '../types';
import { getArticleStorageKey } from './BookmarksContext';

interface NewsContextValue {
  articles: Article[];
  featured: Article[];
  blogs: Article[];
  reports: Article[];
  publishers: string[];
  allArticlesPool: Article[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  isOffline: boolean;
  isShowingCachedData: boolean;
  lastSyncedAt: string | null;
  searchHistory: string[];
  refreshFeed: () => void;
  retryFeed: () => void;
  addSearchHistory: (term: string) => void;
  removeSearchHistoryItem: (term: string) => void;
  clearSearchHistory: () => void;
  clearCachedData: () => Promise<void>;
}

const NewsContext = createContext<NewsContextValue | null>(null);

export function NewsProvider({ children }: { children: React.ReactNode }) {
  const networkState = Network.useNetworkState();

  const [articles, setArticles] = useState<Article[]>([]);
  const [featured, setFeatured] = useState<Article[]>([]);
  const [blogs, setBlogs] = useState<Article[]>([]);
  const [reports, setReports] = useState<Article[]>([]);
  const [publishers, setPublishers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isShowingCachedData, setIsShowingCachedData] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  const activeRequestRef = useRef<AbortController | null>(null);
  const hasLoadedArticlesRef = useRef(false);

  const isOffline = useMemo(() => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.onLine === false) {
      return true;
    }
    return networkState.isConnected === false || networkState.isInternetReachable === false;
  }, [networkState.isConnected, networkState.isInternetReachable]);

  const applySnapshot = useCallback(
    (snapshot: {
      articles: Article[];
      featured: Article[];
      blogs: Article[];
      reports: Article[];
      publishers: string[];
      cachedAt: string;
    }, fromCache: boolean) => {
      hasLoadedArticlesRef.current = snapshot.articles.length > 0;
      setArticles(snapshot.articles);
      setFeatured(snapshot.featured);
      setBlogs(snapshot.blogs);
      setReports(snapshot.reports);
      setPublishers(snapshot.publishers);
      setLastSyncedAt(snapshot.cachedAt);
      setIsShowingCachedData(fromCache);
    },
    [],
  );

  const runFetch = useCallback(
    (mode: 'initial' | 'refresh') => {
      activeRequestRef.current?.abort();
      const controller = new AbortController();
      activeRequestRef.current = controller;

      fetchDashboardFeed(controller.signal)
        .then((snapshot) => {
          if (controller.signal.aborted) {
            return;
          }
          setError(null);
          applySnapshot(snapshot, false);
          void saveCachedFeed(snapshot);
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted || (err instanceof Error && err.name === 'AbortError')) {
            return;
          }
          const message =
            err instanceof Error && err.message
              ? err.message
              : 'Unable to reach the news server. Please try again.';
          setError(message);
          if (hasLoadedArticlesRef.current) {
            setIsShowingCachedData(true);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            if (mode === 'initial') {
              setLoading(false);
            } else {
              setRefreshing(false);
            }
          }
        });
    },
    [applySnapshot],
  );

  useEffect(() => {
    let active = true;

    loadSearchHistory()
      .then((history) => {
        if (active) {
          setSearchHistory(history);
        }
      })
      .catch(() => {});

    loadCachedFeed()
      .then((cached) => {
        if (!active) {
          return;
        }
        if (cached) {
          applySnapshot(cached, true);
          setLoading(false);
        }
        runFetch(cached ? 'refresh' : 'initial');
      })
      .catch(() => {
        if (active) {
          runFetch('initial');
        }
      });

    return () => {
      active = false;
      activeRequestRef.current?.abort();
    };
  }, [applySnapshot, runFetch]);

  const retryFeed = useCallback(() => {
    const mode = hasLoadedArticlesRef.current ? 'refresh' : 'initial';
    setError(null);
    if (mode === 'initial') {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    runFetch(mode);
  }, [runFetch]);

  const refreshFeed = useCallback(() => {
    setError(null);
    setRefreshing(true);
    runFetch('refresh');
  }, [runFetch]);

  const addSearchHistory = useCallback((term: string) => {
    const cleaned = term.trim();
    if (!cleaned) {
      return;
    }
    setSearchHistory((prev) => {
      const next = [cleaned, ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())].slice(
        0,
        8,
      );
      void saveSearchHistory(next);
      return next;
    });
  }, []);

  const removeSearchHistoryItem = useCallback((term: string) => {
    setSearchHistory((prev) => {
      const next = prev.filter((item) => item !== term);
      void saveSearchHistory(next);
      return next;
    });
  }, []);

  const clearSearchHistory = useCallback(() => {
    setSearchHistory([]);
    void saveSearchHistory([]);
  }, []);

  const clearCachedData = useCallback(async () => {
    await clearFeedAndSearchCache();
    setSearchHistory([]);
    setLastSyncedAt(null);
    setIsShowingCachedData(false);
  }, []);

  const allArticlesPool = useMemo(() => {
    const map = new Map<string, Article>();
    for (const item of [...articles, ...featured, ...blogs, ...reports]) {
      const key = getArticleStorageKey(item);
      if (!map.has(key)) {
        map.set(key, item);
      }
    }
    return Array.from(map.values());
  }, [articles, blogs, featured, reports]);

  const value = useMemo<NewsContextValue>(
    () => ({
      articles,
      featured,
      blogs,
      reports,
      publishers,
      allArticlesPool,
      loading,
      refreshing,
      error,
      isOffline,
      isShowingCachedData,
      lastSyncedAt,
      searchHistory,
      refreshFeed,
      retryFeed,
      addSearchHistory,
      removeSearchHistoryItem,
      clearSearchHistory,
      clearCachedData,
    }),
    [
      addSearchHistory,
      allArticlesPool,
      articles,
      blogs,
      clearCachedData,
      clearSearchHistory,
      error,
      featured,
      isOffline,
      isShowingCachedData,
      lastSyncedAt,
      loading,
      publishers,
      refreshFeed,
      refreshing,
      removeSearchHistoryItem,
      reports,
      retryFeed,
      searchHistory,
    ],
  );

  return <NewsContext.Provider value={value}>{children}</NewsContext.Provider>;
}

export function useNewsFeed(): NewsContextValue {
  const ctx = useContext(NewsContext);
  if (!ctx) {
    throw new Error('useNewsFeed must be used within a NewsProvider');
  }
  return ctx;
}
