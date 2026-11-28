import { Alert, Platform, Share } from 'react-native';

import type { Article } from '../types';

export async function shareArticle(article: Article): Promise<boolean> {
  const title = article.title.trim();
  const source = article.news_site.trim();
  const url = article.url.trim();

  const message = url ? `${title}\n\nvia ${source}\n${url}` : `${title}\n\nvia ${source}`;

  try {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({
        title,
        text: `${title} — ${source}`,
        url: url || undefined,
      });
      return true;
    }

    const result = await Share.share({
      title,
      message,
      url: Platform.OS === 'ios' && url ? url : undefined,
    });

    return result.action === Share.sharedAction;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return false;
    }
    Alert.alert('Share Unavailable', url ? `Copy or open this link:\n${url}` : title);
    return false;
  }
}
