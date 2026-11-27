import { Guide } from '../../../types/companion';
import { MEDIA_ASSETS } from '../../media';

export const PALMON_AND_COMBAT_GUIDES: Guide[] = [
  {
    id: 'guide-squad-synergy-formations',
    title: 'Squad Synergy, Formations, Row Passives & Element Counters',
    description:
      'Core tactical guide covering front/back row positioning, row passives, stun timing, and elemental matchup fundamentals.',
    summary:
      'Strong squads balance frontline durability, sustained or burst DPS, support recovery, and tactical control while respecting row-based passive triggers and element advantages.',
    sections: [
      {
        id: 'formation-basics',
        heading: '1. Frontline vs Backline Formations',
        blocks: [
          {
            type: 'paragraph',
            text: 'Place durable Tanks or defensive Hybrids in the frontline slots to absorb initial burst damage while keeping fragile DPS and Support units protected in the back row.',
          },
          {
            type: 'callout',
            tone: 'info',
            title: 'Row Passives & Skill Targeting',
            text: 'Always read whether a Palmon’s passive buffs only its current row, adjacent allies, or the entire squad. Misplacing a row-restricted buffer wastes its passive value.',
          },
        ],
      },
      {
        id: 'control-and-boss',
        heading: '2. Stun Strategies vs Boss Immunity',
        blocks: [
          {
            type: 'table',
            caption: 'Mode-Specific Role Adjustments (General Strategy)',
            headers: ['Mode', 'Tank & Sustain Need', 'Control / Stun Value', 'DPS Focus'],
            rows: [
              ['PvP / Arena', 'High burst survival & cleanse/heal', 'High — interrupts enemy skill cycles', 'Burst or priority target focus'],
              ['PvE Waves', 'Moderate sustain across waves', 'Useful for wave mitigation', 'AoE wave clear'],
              ['Boss Battles', 'Steady boss tanking & healing', 'Low if boss is CC-immune (verify)', 'Sustained single-target DPS'],
            ],
          },
        ],
      },
    ],
    importantNotes: [
      'Exact element damage percentage modifiers and specific Palmon skill coefficients are marked Unverified until confirmed from live patch testing.',
    ],
    tips: [
      'Test formation swaps in Arena/PvE before committing skill books to a secondary Palmon.',
    ],
    recommendedPriorities: [
      'Match row placement to each Palmon’s row passive',
      'Swap Control units out for pure single-target DPS on CC-immune bosses',
    ],
    mistakesToAvoid: [
      'Running an identical PvP crowd-control squad against boss encounters that resist stuns.',
    ],
    category: 'Combat',
    season: 'All',
    spendingStrategy: 'All',
    difficulty: 'Intermediate',
    guideType: 'Strategy Breakdown',
    verificationStatus: 'Community Strategy',
    featured: true,
    curatedPopular: true,
    isCommunityGuide: true,
    author: 'Combat Strategy Contributors',
    source: 'Community Combat Notes',
    keywords: ['combat', 'formation', 'synergy', 'row passives', 'elements', 'stun', 'pvp', 'boss'],
    linkedPalmonIds: [
      'palmon-sample-vanguard',
      'palmon-sample-striker',
      'palmon-sample-healer',
      'palmon-sample-disruptor',
    ],
    linkedBuildingIds: [],
    linkedEventIds: [],
    linkedTitleIds: [],
    heroImage: MEDIA_ASSETS.fieldGuide,
    images: [],
    publishedAt: '2026-11-18',
    updatedAt: '2026-11-26',
  },
];
