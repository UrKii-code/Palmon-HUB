import { Guide } from '../../../types/companion';
import { MEDIA_ASSETS } from '../../media';

export const EXPLORER_AND_TITLE_GUIDES: Guide[] = [
  {
    id: 'guide-explorer-titles-radar',
    title: 'Explorer Overview: Realm Titles, Temples, Radar & Daily Investigations',
    description:
      'Reference guide explaining how Explorer progression, Realm Titles, Temple buffs, and Radar/Intel activities tie together.',
    summary:
      'Explorer activities supply steady daily intel rewards, map unlocks, and temporary or rotational Realm Titles that reduce timers or boost combat during key pushes.',
    sections: [
      {
        id: 'titles-workflow',
        heading: '1. Using Realm & Explorer Titles Effectively',
        blocks: [
          {
            type: 'paragraph',
            text: 'Before starting expensive camp upgrades, heavy research, or guild war rallies, check whether a Realm or Temple Title is available from your server leadership or exploration milestones.',
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Verify Exact Server Title Buffs',
            text: 'Title names, duration windows, and exact buff percentages vary by season and server rules. Check the Titles Database in Explorer for clearly marked entries.',
          },
        ],
      },
      {
        id: 'radar-intel',
        heading: '2. Daily Radar & Investigation Routine',
        blocks: [
          {
            type: 'list',
            items: [
              'Clear daily Radar / Intel nodes before cap to avoid losing timed refreshes.',
              'Prioritize higher-tier investigations or seasonal map unlocks first.',
              'Coordinate Temple territory objectives with your guild rather than soloing contested zones.',
            ],
          },
        ],
      },
    ],
    importantNotes: [
      'Inspired by community Explorer & Title reference hubs—no title stat numbers are fabricated.',
    ],
    tips: [
      'Apply temporary construction/research titles BEFORE tapping upgrade, then release the slot promptly for guildmates if rotational.',
    ],
    recommendedPriorities: [
      'Clear daily Radar/Intel charges regularly',
      'Verify title timing before launching long timers',
    ],
    mistakesToAvoid: [
      'Applying a construction title after an upgrade has already started.',
    ],
    category: 'Explorer',
    season: 'All',
    spendingStrategy: 'All',
    difficulty: 'Beginner',
    guideType: 'Reference Table',
    verificationStatus: 'Sample Content',
    featured: false,
    curatedPopular: true,
    isCommunityGuide: false,
    author: 'PALMON HUB Editorial',
    source: 'Explorer Reference Template',
    keywords: ['explorer', 'titles', 'realm titles', 'radar', 'intel', 'investigations', 'temples', 'map'],
    linkedPalmonIds: [],
    linkedBuildingIds: [],
    linkedEventIds: [],
    linkedTitleIds: ['title-builder-sample', 'title-scholar-sample'],
    heroImage: MEDIA_ASSETS.guildOutpost,
    images: [],
    publishedAt: '2026-11-19',
    updatedAt: '2026-11-26',
  },
];
