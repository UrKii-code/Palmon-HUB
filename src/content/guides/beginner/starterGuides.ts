import { Guide } from '../../../types/companion';
import { MEDIA_ASSETS } from '../../media';

export const STARTER_GUIDES: Guide[] = [
  {
    id: 'guide-f2p-starter-blueprint',
    title: 'Beginner Survival & F2P Progression Blueprint',
    description:
      'Sample starter guide covering early camp momentum, queue uptime, stamina discipline, and avoiding early resource traps.',
    summary:
      'Keep your primary Camp Headquarters and Research queues running continuously, concentrate upgrade materials on one main squad, and hold universal speed-ups for scoring milestones.',
    sections: [
      {
        id: 'early-loop',
        heading: '1. The Core Early-Game Survival Loop',
        blocks: [
          {
            type: 'paragraph',
            text: 'Early progression in Palmon Survival rewards steady queue uptime and focused resource allocation rather than spreading upgrades thinly across your entire roster.',
          },
          {
            type: 'list',
            ordered: true,
            items: [
              'Prioritize Camp Headquarters and prerequisite buildings so progression caps stay unlocked.',
              'Keep Research active continuously—economy and march efficiency compound daily.',
              'Join an active guild early for help timers, shared chests, and rally participation.',
              'Focus XP and skill upgrades onto one 5-slot Main Squad before building secondary squads.',
            ],
          },
          {
            type: 'callout',
            tone: 'info',
            title: 'Sample Content Notice',
            text: 'This starter walkthrough is structured as Sample Content. Replace or expand exact server-specific building levels in src/content/guides/beginner/starterGuides.ts.',
          },
        ],
      },
      {
        id: 'spending-comparison',
        heading: '2. F2P vs Low Spender vs P2W Focus',
        blocks: [
          {
            type: 'table',
            caption: 'Strategic focus comparison across spending tiers (Qualitative Reference)',
            headers: ['Profile', 'Primary Advantage', 'Where to Hold Resources', 'Common Pitfall'],
            rows: [
              [
                'F2P',
                'Timing & event alignment',
                'Universal speed-ups & summon items until milestone events',
                'Spending premium currency on instant basic resources',
              ],
              [
                'Low Spender',
                'Permanent progression unlocks',
                'Overlap bundle purchases with active event point phases',
                'Buying short-term consumables instead of lasting account value',
              ],
              [
                'P2W',
                'Early territory & rally tempo',
                'Coordinate major pushes with guild rally schedules',
                'Overbuilding unfocused squads without row/element synergy',
              ],
            ],
          },
        ],
      },
    ],
    importantNotes: [
      'Exact HQ prerequisite tables are not invented here—check your in-game upgrade preview or add verified tables in src/content/buildings/.',
    ],
    tips: [
      'Leave unopened resource packs in your inventory until immediately needed for an upgrade.',
      'Use the Daily Checklist inside Tools to track daily missions and free store claims.',
    ],
    recommendedPriorities: [
      'Camp HQ & core queue uptime',
      'Active guild membership & daily helps',
      'Single-squad resource concentration',
    ],
    mistakesToAvoid: [
      'Upgrading every unlocked Palmon evenly during week one.',
      'Spending speed-ups outside milestone or Guild Duel scoring windows.',
    ],
    category: 'Beginner',
    season: 'S1',
    spendingStrategy: 'F2P',
    difficulty: 'Beginner',
    guideType: 'Walkthrough',
    verificationStatus: 'Sample Content',
    featured: true,
    curatedPopular: true,
    isCommunityGuide: false,
    author: 'PALMON HUB Editorial',
    source: 'Sample Knowledge Base Template',
    keywords: ['beginner', 'f2p', 'starter', 'camp', 'speed-ups', 'stamina', 'queues'],
    linkedPalmonIds: ['palmon-sample-vanguard', 'palmon-sample-healer'],
    linkedBuildingIds: ['bldg-hq', 'bldg-research'],
    linkedEventIds: [],
    linkedTitleIds: [],
    heroImage: MEDIA_ASSETS.heroCamp,
    images: [
      {
        id: 'img-starter-map',
        url: MEDIA_ASSETS.fieldGuide,
        caption: 'Sample Field Guide Illustration — replace with your guild’s infographic PNG/JPG.',
        transcription:
          'Early priority checklist: Keep HQ and Research busy, save universal speedups for events, focus one core squad first.',
        order: 0,
      },
    ],
    publishedAt: '2026-11-10',
    updatedAt: '2026-11-26',
  },
  {
    id: 'guide-f2p-efficiency-tips',
    title: 'F2P Resource Saving & Stamina Discipline',
    description:
      'Practical habits for Free-to-Play players to maximize milestone chests, free rewards, and guild rally income.',
    summary:
      'Consistent free claims, guild rally joins, and disciplined speed-up hoarding close much of the early gap for F2P survivors.',
    sections: [
      {
        id: 'inventory-safety',
        heading: '1. Bag Resource Safety & Event Timing',
        blocks: [
          {
            type: 'paragraph',
            text: 'Keep resource chests inside your bag rather than opening them early. Only claim exact amounts needed right before starting a major construction or research upgrade.',
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'Timing Tip',
            text: 'Before using speed-ups or summon tokens, check the Events & Activities page to verify whether a matching milestone day is active.',
          },
        ],
      },
      {
        id: 'daily-habits',
        heading: '2. High-Value Daily Habits',
        blocks: [
          {
            type: 'list',
            items: [
              'Claim all free shop refreshes, mail gifts, and daily mission chests.',
              'Use stamina before it caps so natural regeneration is never wasted.',
              'Send maximum guild helps and join guild rallies whenever online.',
            ],
          },
        ],
      },
    ],
    importantNotes: [
      'Classified as Community Strategy — verify specific event point ratios against your server’s live event window.',
    ],
    tips: [
      'Bookmark this guide so it remains in your browser’s quick-access Bookmarks tab.',
    ],
    recommendedPriorities: [
      'Never let stamina sit at cap',
      'Keep bag resources packed until upgrade start',
      'Complete daily mission milestone chests',
    ],
    mistakesToAvoid: [
      'Opening all resource boxes at once.',
      'Skipping guild rallies because your march is weaker—join as a filler when allowed.',
    ],
    category: 'Tips & Tricks',
    season: 'All',
    spendingStrategy: 'F2P',
    difficulty: 'Beginner',
    guideType: 'Checklist',
    verificationStatus: 'Community Strategy',
    featured: false,
    curatedPopular: true,
    isCommunityGuide: true,
    author: 'Community Contributors',
    source: 'Community Strategy Archive',
    keywords: ['f2p', 'resources', 'stamina', 'saving', 'tips', 'chests'],
    linkedPalmonIds: [],
    linkedBuildingIds: ['bldg-production'],
    linkedEventIds: ['event-guild-duel-sample'],
    linkedTitleIds: [],
    heroImage: MEDIA_ASSETS.fieldGuide,
    images: [],
    publishedAt: '2026-11-12',
    updatedAt: '2026-11-25',
  },
];
