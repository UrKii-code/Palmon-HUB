import { GameNewsItem, NewsSourceType } from '../../types/companion';

export interface OfficialNewsSourceMeta {
  type: NewsSourceType;
  name: string;
  shortLabel: string;
  priority: number;
  url: string;
  autoFetchSupported: boolean;
  statusNote: string;
}

export const OFFICIAL_NEWS_SOURCES: OfficialNewsSourceMeta[] = [
  {
    type: 'official-discord',
    name: 'Official Palmon Survival Discord',
    shortLabel: 'Official Discord',
    priority: 1,
    url: 'https://discord.gg/palmonsurvival',
    autoFetchSupported: false,
    statusNote: 'Requires a server-side Discord Bot token for automatic sync.',
  },
  {
    type: 'official-x',
    name: 'Official Palmon Survival X (@PalmonSurvival)',
    shortLabel: 'Official X',
    priority: 2,
    url: 'https://x.com/PalmonSurvival',
    autoFetchSupported: false,
    statusNote: 'Requires paid X API access for automatic timeline retrieval.',
  },
  {
    type: 'official-other',
    name: 'Official Facebook & In-Game Notices',
    shortLabel: 'Other Official',
    priority: 3,
    url: 'https://www.facebook.com/PalmonSurvival/',
    autoFetchSupported: false,
    statusNote: 'Published manually by administrators with verified official links.',
  },
];

/**
 * Administrator Manual Announcements Registry
 *
 * Add verified official Palmon: Survival patch notes or announcements here
 * (or publish them to /public/news.json). Never add fan-made posts, rumors,
 * or unofficial wiki links. Every item must preserve an https:// link to the
 * original official announcement.
 *
 * Example:
 * {
 *   id: 'news-2026-01-15-patch',
 *   title: 'Season Update & Maintenance Notice',
 *   summary: 'Official summary copied or condensed from the official announcement.',
 *   publishedAt: '2026-01-15',
 *   sourceType: 'official-discord',
 *   sourceName: 'Official Discord',
 *   originalUrl: 'https://discord.gg/palmonsurvival',
 *   category: 'Patch Notes',
 * }
 */
export const MANUAL_OFFICIAL_NEWS: GameNewsItem[] = [];
