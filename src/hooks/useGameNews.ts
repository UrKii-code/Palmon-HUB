import { useCallback, useEffect, useRef, useState } from 'react';
import { MANUAL_OFFICIAL_NEWS, OFFICIAL_NEWS_SOURCES } from '../content/news/officialNewsData';
import {
  deduplicateAndSortNews,
  fetchOfficialNewsFeed,
  loadAdminManualNews,
  loadCachedNews,
  normalizeNewsItem,
  saveAdminManualNews,
  saveCachedNews,
} from '../lib/gameNews';
import { GameNewsItem } from '../types/companion';

function getInitialStoredNews(): GameNewsItem[] {
  const cached = loadCachedNews();
  const codeManual = MANUAL_OFFICIAL_NEWS.map(normalizeNewsItem).filter(
    (item): item is GameNewsItem => item !== null
  );
  const adminLocal = loadAdminManualNews();
  return deduplicateAndSortNews([...cached, ...codeManual, ...adminLocal]);
}

export function useGameNews() {
  const [items, setItems] = useState<GameNewsItem[]>(() => getInitialStoredNews());
  const [adminIds, setAdminIds] = useState<Set<string>>(
    () => new Set(loadAdminManualNews().map((item) => item.id))
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [sourceUnavailableReasons, setSourceUnavailableReasons] = useState<string[]>(() =>
    OFFICIAL_NEWS_SOURCES.filter((s) => !s.autoFetchSupported).map(
      (s) => `${s.shortLabel}: ${s.statusNote}`
    )
  );

  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchOfficialNewsFeed(controller.signal);
      if (!mountedRef.current || controller.signal.aborted) return;

      setItems(result.items);
      setSourceUnavailableReasons(result.sourceUnavailableReasons);
      setLastCheckedAt(new Date().toISOString());
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      if (!mountedRef.current) return;

      const reason =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to reach the official news feed.';
      setError(reason);
    } finally {
      if (mountedRef.current && !controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void refresh();

    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, [refresh]);

  const addManualAnnouncement = useCallback((rawItem: GameNewsItem): GameNewsItem | null => {
    const normalized = normalizeNewsItem(rawItem);
    if (!normalized) return null;

    const currentAdmin = loadAdminManualNews();
    const nextAdmin = deduplicateAndSortNews([normalized, ...currentAdmin]);
    saveAdminManualNews(nextAdmin);
    setAdminIds(new Set(nextAdmin.map((entry) => entry.id)));

    setItems((prev) => {
      const merged = deduplicateAndSortNews([normalized, ...prev]);
      saveCachedNews(merged);
      return merged;
    });

    return normalized;
  }, []);

  const removeManualAnnouncement = useCallback((id: string) => {
    const nextAdmin = loadAdminManualNews().filter((entry) => entry.id !== id);
    saveAdminManualNews(nextAdmin);
    setAdminIds(new Set(nextAdmin.map((entry) => entry.id)));

    const codeManual = MANUAL_OFFICIAL_NEWS.map(normalizeNewsItem).filter(
      (item): item is GameNewsItem => item !== null
    );
    const nextCached = loadCachedNews().filter((entry) => entry.id !== id);
    const merged = deduplicateAndSortNews([...nextCached, ...codeManual, ...nextAdmin]);
    saveCachedNews(merged);
    setItems(merged);
  }, []);

  const exportAnnouncementsJson = useCallback(() => {
    return JSON.stringify(
      {
        updatedAt: new Date().toISOString(),
        announcements: items,
      },
      null,
      2
    );
  }, [items]);

  return {
    items,
    adminIds,
    isLoading,
    error,
    lastCheckedAt,
    sourceUnavailableReasons,
    refresh,
    addManualAnnouncement,
    removeManualAnnouncement,
    exportAnnouncementsJson,
  };
}
