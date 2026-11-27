import { Guide } from '../../../types/companion';
import { MEDIA_ASSETS } from '../../media';

export const SEASON_AND_EVENT_GUIDES: Guide[] = [
  {
    id: 'guide-season-transition-prep',
    title: 'Season Transition & Stockpile Preparation Checklist (S1 → S2 / S3)',
    description:
      'How to audit carryover items, align guild landing zones, and prepare F2P/Low Spender accounts before a new season opens.',
    summary:
      'Confirm official carryover rules before spending stockpiles at the end of a season, coordinate guild sector landings early, and hold flexible speed-ups until S2/S3 mechanics are verified.',
    sections: [
      {
        id: 'carryover-audit',
        heading: '1. Pre-Season Carryover Audit',
        blocks: [
          {
            type: 'paragraph',
            text: 'Seasonal transitions frequently separate permanent account progression from season-limited currencies or buildings. Never burn stockpiles blindly before reading your server’s official season notice.',
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Unverified Seasonal Carryover Rules',
            text: 'Because carryover lists can change between patches and server groups, verify every seasonal currency in-game before season end.',
          },
        ],
      },
      {
        id: 'prep-steps',
        heading: '2. 7-Day Pre-Season Checklist',
        blocks: [
          {
            type: 'list',
            ordered: true,
            items: [
              'Spend expiring seasonal tokens before the season shop closes.',
              'Hold universal speed-ups and stamina reserves that carry over.',
              'Confirm guild landing sector and officer rally schedule.',
            ],
          },
        ],
      },
    ],
    importantNotes: [
      'Marked Unverified until updated with official Season 2 / Season 3 patch notes.',
    ],
    tips: [
      'Use the Season Preparation Planner inside Tools to check off transition tasks locally.',
    ],
    recommendedPriorities: [
      'Audit expiring vs carryover items',
      'Align guild sector plan',
    ],
    mistakesToAvoid: [
      'Letting non-carryover seasonal currencies expire unused.',
    ],
    category: 'Seasons',
    season: 'S2',
    spendingStrategy: 'Low Spender',
    difficulty: 'Intermediate',
    guideType: 'Checklist',
    verificationStatus: 'Unverified',
    featured: false,
    curatedPopular: false,
    isCommunityGuide: false,
    author: 'PALMON HUB Editorial',
    source: 'Season Planning Template',
    keywords: ['season 1', 'season 2', 'season 3', 'carryover', 'preparation', 'roadmap'],
    linkedPalmonIds: [],
    linkedBuildingIds: ['bldg-seasonal-outpost'],
    linkedEventIds: [],
    linkedTitleIds: [],
    images: [],
    publishedAt: '2026-11-20',
    updatedAt: '2026-11-26',
  },
  {
    id: 'guide-guild-duel-rally-ops',
    title: 'Guild Duel, Rallies & Alliance Coordination Playbook',
    description:
      'Community guild playbook for Guild Duel resource-saving discipline, rally caller alignment, and war window etiquette.',
    summary:
      'Aligning member upgrades with matching Guild Duel scoring days and maintaining clean rally joiner rules boosts alliance rewards without extra spending.',
    sections: [
      {
        id: 'guild-duel-discipline',
        heading: '1. Guild Duel Saving Discipline',
        blocks: [
          {
            type: 'paragraph',
            text: 'Save construction speed-ups, research speed-ups, and Palmon promotions so each upgrade scores double value inside your guild’s active Guild Duel phase.',
          },
        ],
      },
      {
        id: 'rally-rules',
        heading: '2. Rally & Raid Coordination',
        blocks: [
          {
            type: 'list',
            items: [
              'Designate primary rally callers during peak timezone blocks.',
              'Confirm whether joiners should send specific frontline or support presets.',
              'Keep shields/defenses verified before contested war windows.',
            ],
          },
        ],
      },
    ],
    importantNotes: [
      'Community guild template—customize exact daily scoring themes in src/content/guides/seasons/seasonAndEventGuides.ts.',
    ],
    tips: [
      'Zoom into uploaded guild rally charts inside the Gallery Viewer on mobile while coordinating in-game.',
    ],
    recommendedPriorities: [
      'Hold upgrades for matching Guild Duel themes',
      'Follow rally caller formation rules',
    ],
    mistakesToAvoid: [
      'Spending next day’s upgrades right before daily reset without checking tomorrow’s theme.',
    ],
    category: 'Guild',
    season: 'All',
    spendingStrategy: 'All',
    difficulty: 'Intermediate',
    guideType: 'Image Infographic',
    verificationStatus: 'Community Strategy',
    featured: false,
    curatedPopular: true,
    isCommunityGuide: true,
    author: 'Alliance Tacticians',
    source: 'Community Guild Archive',
    guildName: 'Vanguard Guild Reference',
    keywords: ['guild', 'guild duel', 'rally', 'raid', 'alliance', 'war', 'events'],
    linkedPalmonIds: [],
    linkedBuildingIds: ['bldg-guild-hall'],
    linkedEventIds: ['event-guild-duel-sample'],
    linkedTitleIds: [],
    heroImage: MEDIA_ASSETS.guildOutpost,
    images: [
      {
        id: 'img-guild-outpost',
        url: MEDIA_ASSETS.guildOutpost,
        caption: 'Sample Guild Outpost Infographic Slot — replace with your alliance rally chart.',
        transcription:
          'Guild Duel & Rally Rules: Match upgrades to daily theme, follow rally leader formation, verify shield status during war windows.',
        order: 0,
      },
    ],
    publishedAt: '2026-11-21',
    updatedAt: '2026-11-26',
  },
];
