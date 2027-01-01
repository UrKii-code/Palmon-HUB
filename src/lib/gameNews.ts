import { MANUAL_OFFICIAL_NEWS, OFFICIAL_NEWS_SOURCES } from '../content/news/officialNewsData';
import { GameNewsItem, NewsCategory, NewsSourceType } from '../types/companion';
import { isSafeHttpsUrl } from './googleSheetsClient';

const NEWS_CACHE_KEY = 'palmon_hub_cached_news_v1';
const ADMIN_NEWS_KEY = 'palmon_hub_admin_manual_news_v1';

const SOURCE_PRIORITY: Record<NewsSourceType, number> = {
  'official-discord': 1,
  'official-x': 2,
  'official-other': 3,
};

export function getSourceDisplayName(sourceType: NewsSourceType): string {
  switch (sourceType) {
    case 'official-discord':
      return 'Official Discord';
    case 'official-x':
      return 'Official X';
    case 'official-other':
      return 'Official Announcement';
  }
}

export function isOfficialSourceType(value: unknown): value is NewsSourceType {
  return (
    value === 'official-discord' ||
    value === 'official-x' ||
    value === 'official-other'
  );
}

export function isValidCategory(value: unknown): value is NewsCategory {
  return value === 'Patch Notes' || value === 'Announcement';
}

export function normalizeNewsItem(raw: unknown): GameNewsItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<GameNewsItem>;

  if (
    typeof candidate.id !== 'string' ||
    !candidate.id.trim() ||
    typeof candidate.title !== 'string' ||
    !candidate.title.trim() ||
    typeof candidate.summary !== 'string' ||
    !candidate.summary.trim() ||
    typeof candidate.publishedAt !== 'string' ||
    !candidate.publishedAt.trim() ||
    !isOfficialSourceType(candidate.sourceType) ||
    !isSafeHttpsUrl(candidate.originalUrl)
  ) {
    return null;
  }

  return {
    id: candidate.id.trim(),
    title: candidate.title.trim(),
    summary: candidate.summary.trim(),
    publishedAt: candidate.publishedAt.trim(),
    sourceType: candidate.sourceType,
    sourceName:
      typeof candidate.sourceName === 'string' && candidate.sourceName.trim()
        ? candidate.sourceName.trim()
        : getSourceDisplayName(candidate.sourceType),
    originalUrl: candidate.originalUrl.trim(),
    category: isValidCategory(candidate.category) ? candidate.category : 'Announcement',
    versionTag:
      typeof candidate.versionTag === 'string' && candidate.versionTag.trim()
        ? candidate.versionTag.trim()
        : undefined,
  };
}

export function sortOfficialNews(items: GameNewsItem[]): GameNewsItem[] {
  return [...items].sort((a, b) => {
    const timeA = Date.parse(a.publishedAt);
    const timeB = Date.parse(b.publishedAt);
    const validA = !Number.isNaN(timeA);
    const validB = !Number.isNaN(timeB);

    if (validA && validB && timeA !== timeB) {
      return timeB - timeA;
    }
    if (a.publishedAt !== b.publishedAt) {
      return b.publishedAt.localeCompare(a.publishedAt);
    }
    return SOURCE_PRIORITY[a.sourceType] - SOURCE_PRIORITY[b.sourceType];
  });
}

export function deduplicateAndSortNews(items: GameNewsItem[]): GameNewsItem[] {
  const map = new Map<string, GameNewsItem>();
  for (const item of items) {
    const key = `${item.id}::${item.originalUrl}`;
    if (!map.has(key)) {
      map.set(key, item);
    }
  }
  return sortOfficialNews(Array.from(map.values()));
}

export function loadCachedNews(): GameNewsItem[] {
  try {
    const raw = localStorage.getItem(NEWS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return deduplicateAndSortNews(
      parsed.map(normalizeNewsItem).filter((item): item is GameNewsItem => item !== null)
    );
  } catch {
    return [];
  }
}

export function saveCachedNews(items: GameNewsItem[]): void {
  try {
    localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAdminManualNews(): GameNewsItem[] {
  try {
    const raw = localStorage.getItem(ADMIN_NEWS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return deduplicateAndSortNews(
      parsed.map(normalizeNewsItem).filter((item): item is GameNewsItem => item !== null)
    );
  } catch {
    return [];
  }
}

export function saveAdminManualNews(items: GameNewsItem[]): void {
  try {
    localStorage.setItem(ADMIN_NEWS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchOfficialNewsFeed(signal?: AbortSignal): Promise<{
  items: GameNewsItem[];
  sourceUnavailableReasons: string[];
}> {
  const unavailableReasons = OFFICIAL_NEWS_SOURCES.filter((s) => !s.autoFetchSupported).map(
    (s) => `${s.shortLabel}: ${s.statusNote}`
  );

  const response = await fetch(`${import.meta.env.BASE_URL}news.json`, { cache: 'no-store', signal });
  if (!response.ok) {
    throw new Error(`News feed returned status ${response.status}`);
  }

  const payload = (await response.json()) as { announcements?: unknown[] };
  const feedItems = Array.isArray(payload?.announcements)
    ? payload.announcements
        .map(normalizeNewsItem)
        .filter((item): item is GameNewsItem => item !== null)
    : [];

  const manualCodeItems = MANUAL_OFFICIAL_NEWS.map(normalizeNewsItem).filter(
    (item): item is GameNewsItem => item !== null
  );
  const adminLocalItems = loadAdminManualNews();

  const merged = deduplicateAndSortNews([...feedItems, ...manualCodeItems, ...adminLocalItems]);
  saveCachedNews(merged);

  return {
    items: merged,
    sourceUnavailableReasons: unavailableReasons,
  };
}

export function formatNewsDate(publishedAt: string): string {
  const trimmed = publishedAt.trim();
  if (!trimmed) return '';

  const isoDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(trimmed);
  const date = isoDateOnly ? new Date(`${trimmed}T00:00:00Z`) : new Date(trimmed);

  if (Number.isNaN(date.getTime())) {
    return trimmed;
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(isoDateOnly ? { timeZone: 'UTC' } : {}),
  }).format(date);
}

