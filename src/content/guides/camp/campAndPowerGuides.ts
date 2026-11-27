import { Guide } from '../../../types/companion';
import { MEDIA_ASSETS } from '../../media';

export const CAMP_AND_POWER_GUIDES: Guide[] = [
  {
    id: 'guide-camp-hq-progression',
    title: 'Camp Progression, HQ Priorities & Build Timer Optimization',
    description:
      'How to sequence Headquarters prerequisites, research queues, worker traits, and build timer reductions across Early to Late game.',
    summary:
      'Camp progress determines your building caps and unlocks. Reduce wasted waiting time by stacking guild helps, construction speed bonuses, and tech reductions before launching long timers.',
    sections: [
      {
        id: 'hq-framework',
        heading: '1. Headquarters & Prerequisite Sequencing',
        blocks: [
          {
            type: 'paragraph',
            text: 'Instead of maxing every production structure at every tier, identify the exact buildings required for your next Camp Headquarters level and queue those first.',
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'No Fabricated Upgrade Costs',
            text: 'Exact wood/stone/crystal costs per HQ level vary across patches and are not guessed here. Populate verified per-level cost tables inside src/content/buildings/buildingsAndResourcesData.ts as confirmed.',
          },
        ],
      },
      {
        id: 'timer-stacking',
        heading: '2. Build Timer Optimization Sequence',
        blocks: [
          {
            type: 'list',
            ordered: true,
            items: [
              'Activate any available construction speed buff or relevant Realm/Explorer Title before tapping Upgrade.',
              'Assign Palmon with verified Production or Builder Worker Traits to camp stations.',
              'Start the build and immediately request Guild Helps before spending any speed-ups.',
              'Use the Build Timer Calculator in Tools to estimate final reduced duration.',
            ],
          },
        ],
      },
      {
        id: 'stage-priorities',
        heading: '3. Progression by Game Stage',
        blocks: [
          {
            type: 'table',
            caption: 'Qualitative Camp & Research Priorities by Stage',
            headers: ['Stage', 'Camp Focus', 'Technology / Research Focus'],
            rows: [
              ['Early Game', 'HQ prerequisites & extra queue uptime', 'Gathering & basic construction speed'],
              ['Mid Game', 'Guild hall, troop/squad capacity & resource scaling', 'Core combat stats & march speed'],
              ['Late Game', 'High-tier military & camp automation efficiency', 'Specialized PvP / Boss tech'],
              ['End Game', 'Seasonal buildings & max-cap optimizations', 'Season-specific resistance & endgame combat'],
            ],
          },
        ],
      },
    ],
    importantNotes: [
      'Always wait for full Guild Helps before applying speed-ups to long builds.',
    ],
    tips: [
      'Start your longest construction or research timer right before sleeping.',
    ],
    recommendedPriorities: [
      'Always stack construction buffs & titles before starting long builds',
      'Keep Research running 24/7 alongside Camp HQ',
      'Assign Worker Trait Palmon to active production stations',
    ],
    mistakesToAvoid: [
      'Using speed-ups before Guild Helps have filled.',
      'Leaving Research idle while focusing only on Camp buildings.',
    ],
    category: 'Camp',
    season: 'All',
    spendingStrategy: 'All',
    difficulty: 'Intermediate',
    guideType: 'Reference Table',
    verificationStatus: 'Community Strategy',
    featured: true,
    curatedPopular: true,
    isCommunityGuide: false,
    author: 'PALMON HUB Editorial',
    source: 'Camp & Power Reference Template',
    keywords: ['camp', 'headquarters', 'hq', 'buildings', 'power', 'research', 'worker traits', 'timers'],
    linkedPalmonIds: [],
    linkedBuildingIds: ['bldg-hq', 'bldg-research', 'bldg-production'],
    linkedEventIds: [],
    linkedTitleIds: ['title-builder-sample'],
    heroImage: MEDIA_ASSETS.heroCamp,
    images: [],
    publishedAt: '2026-11-14',
    updatedAt: '2026-11-26',
  },
  {
    id: 'guide-power-system-breakdown',
    title: 'Understanding Total Power & Real Combat Strength',
    description:
      'Breakdown of Total Power categories (Buildings, Technology, Palmon, Squads) and why raw power numbers alone can mislead in PvP.',
    summary:
      'Total Power aggregates multiple account categories, but combat effectiveness depends heavily on focused squad synergy, skills, and research rather than padded bench power.',
    sections: [
      {
        id: 'power-categories',
        heading: '1. Main Power Categories',
        blocks: [
          {
            type: 'list',
            items: [
              'Camp & Building Power: Permanent structural progress from upgraded facilities.',
              'Technology / Research Power: Economy and combat bonuses unlocked in the Research post.',
              'Palmon Power: Levels, promotions, skills, and traits across your roster.',
              'Squad / Gear / Title Modifiers: Active combat multipliers applied in marches.',
            ],
          },
        ],
      },
      {
        id: 'real-vs-padded',
        heading: '2. Focused Combat Power vs Padded Power',
        blocks: [
          {
            type: 'callout',
            tone: 'tip',
            title: 'Key Principle',
            text: 'Leveling unused Palmon inflates your profile Total Power without strengthening your primary march. Prioritize upgrades that directly boost your Main Squad and combat tech.',
          },
        ],
      },
    ],
    importantNotes: [
      'Exact point-per-level power formulas are not fabricated; use the Power Breakdown Tracker in Tools with your actual in-game category values.',
    ],
    tips: [
      'Track your category totals weekly to spot whether Research or Palmon skills are falling behind.',
    ],
    recommendedPriorities: [
      'Main Squad Palmon levels & key skills',
      'Combat Research trees',
      'HQ & Military capacity buildings',
    ],
    mistakesToAvoid: [
      'Chasing inflated Total Power by upgrading low-impact bench units.',
    ],
    category: 'Power',
    season: 'All',
    spendingStrategy: 'All',
    difficulty: 'Intermediate',
    guideType: 'Strategy Breakdown',
    verificationStatus: 'Community Strategy',
    featured: false,
    curatedPopular: false,
    isCommunityGuide: false,
    author: 'PALMON HUB Editorial',
    source: 'Camp & Power Reference Template',
    keywords: ['power', 'total power', 'power leveling', 'combat power', 'research'],
    linkedPalmonIds: [],
    linkedBuildingIds: ['bldg-hq', 'bldg-research'],
    linkedEventIds: [],
    linkedTitleIds: [],
    images: [],
    publishedAt: '2026-11-16',
    updatedAt: '2026-11-25',
  },
];
