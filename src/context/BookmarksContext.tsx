import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { loadStoredBookmarks, saveStoredBookmarks } from '../storage/appStorage';
import type { Article } from '../types';
import { triggerLightHaptic } from '../utils/haptics';

interface BookmarksContextValue {
  bookmarks: Article[];
  isHydrated: boolean;
  isBookmarked: (article: Pick<Article, 'id' | 'kind'>) => boolean;
  toggleBookmark: (article: Article) => void;
  removeBookmark: (article: Pick<Article, 'id' | 'kind'>) => void;
  clearAllBookmarks: () => void;
}

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

export function getArticleStorageKey(article: Pick<Article, 'id' | 'kind'>): string {
  return `${article.kind ?? 'article'}-${article.id}`;
}

export function BookmarksProvider({ children }: { children: React.ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Article[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    loadStoredBookmarks()
      .then((stored) => {
        if (active) {
          setBookmarks(stored);
          setIsHydrated(true);
        }
      })
      .catch(() => {
        if (active) {
          setIsHydrated(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const bookmarkKeySet = useMemo(
    () => new Set(bookmarks.map((item) => getArticleStorageKey(item))),
    [bookmarks],
  );

  const isBookmarked = useCallback(
    (article: Pick<Article, 'id' | 'kind'>) => bookmarkKeySet.has(getArticleStorageKey(article)),
    [bookmarkKeySet],
  );

  const toggleBookmark = useCallback((article: Article) => {
    triggerLightHaptic();
    const targetKey = getArticleStorageKey(article);

    setBookmarks((prev) => {
      const exists = prev.some((item) => getArticleStorageKey(item) === targetKey);
      const next = exists
        ? prev.filter((item) => getArticleStorageKey(item) !== targetKey)
        : [article, ...prev];
      void saveStoredBookmarks(next);
      return next;
    });
  }, []);

  const removeBookmark = useCallback((article: Pick<Article, 'id' | 'kind'>) => {
    triggerLightHaptic();
    const targetKey = getArticleStorageKey(article);

    setBookmarks((prev) => {
      const next = prev.filter((item) => getArticleStorageKey(item) !== targetKey);
      void saveStoredBookmarks(next);
      return next;
    });
  }, []);

  const clearAllBookmarks = useCallback(() => {
    setBookmarks([]);
    void saveStoredBookmarks([]);
  }, []);

  const value = useMemo<BookmarksContextValue>(
    () => ({
      bookmarks,
      isHydrated,
      isBookmarked,
      toggleBookmark,
      removeBookmark,
      clearAllBookmarks,
    }),
    [bookmarks, clearAllBookmarks, isBookmarked, isHydrated, removeBookmark, toggleBookmark],
  );

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

export function useBookmarks(): BookmarksContextValue {
  const ctx = useContext(BookmarksContext);
  if (!ctx) {
    throw new Error('useBookmarks must be used within a BookmarksProvider');
  }
  return ctx;
}
