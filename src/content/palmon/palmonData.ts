import { CombatTopicEntry, PalmonEntry } from '../../types/companion';

export interface PalmonTierEntry {
  palmonId: string;
  overallTier: 'S' | 'A' | 'B' | 'Unverified';
  pveTier: 'S' | 'A' | 'B' | 'Unverified';
  pvpTier: 'S' | 'A' | 'B' | 'Unverified';
  bossTier: 'S' | 'A' | 'B' | 'Unverified';
  rationale: string;
}

export interface PalmonTraitReference {
  id: string;
  name: string;
  category: 'Combat Traits' | 'Worker & Camp Traits' | 'Row Passives' | 'Element & Synergy';
  appliesTo: string;
  summary: string;
  guidelines: string[];
  verificationStatus: PalmonEntry['verificationStatus'];
  linkedGuideId?: string;
}

export const PALMON_DATA: PalmonEntry[] = [
  {
    id: 'palmon-sample-vanguard',
    name: 'Frontline Vanguard (Sample Profile)',
    rarity: 'Unverified',
    element: 'Earth',
    role: 'Tank',
    seasons: ['S1', 'S2', 'S3'],
    f2pUsability: 'High',
    pvpUsage: 'Absorbs frontline burst damage so backline carries survive opening volleys.',
    pveUsage: 'Reliable wave anchor across campaign and exploration encounters.',
    bossUsage: 'Holds frontline aggro during sustained boss fights.',
    skills: [
      {
        id: 'sk-vanguard-1',
        name: 'Primary Guard Skill (Sample Slot)',
        type: 'Active',
        description: 'Unknown exact multipliers — replace with verified in-game skill description.',
        verificationStatus: 'Sample Content',
      },
      {
        id: 'sk-vanguard-2',
        name: 'Row Defense Trait (Sample Slot)',
        type: 'Passive',
        description: 'Unknown exact numbers — verify row target rules in-game.',
        verificationStatus: 'Unverified',
      },
    ],
    strengths: ['Frontline survivability role template', 'Fits F2P single-squad progression'],
    weaknesses: ['Low solo burst damage'],
    recommendedUse: 'Front row anchor in Main Squads, PvP defense, and PvE progression.',
    buildRecommendations: 'Prioritize defensive survivability traits once verified in-game.',
    teamSynergy: 'Pairs naturally with a backline Support/Healer and primary DPS carry.',
    relatedGuideIds: ['guide-f2p-starter-blueprint', 'guide-squad-synergy-formations'],
    verificationStatus: 'Sample Content',
    isIncomplete: true,
    updatedAt: '2026-11-26',
  },
  {
    id: 'palmon-sample-striker',
    name: 'Primary Carry Striker (Sample Profile)',
    rarity: 'Unverified',
    element: 'Fire',
    role: 'DPS',
    seasons: ['S1', 'S2'],
    f2pUsability: 'Medium',
    pvpUsage: 'Primary damage threat in backline when shielded by a tank.',
    pveUsage: 'Clears expedition waves quickly when paired with attack buffs.',
    bossUsage: 'Main damage dealer for guild rallies and boss attempts.',
    skills: [
      {
        id: 'sk-striker-1',
        name: 'Signature Attack Skill (Sample Slot)',
        type: 'Active',
        description: 'Unknown exact scaling — replace with verified skill text in src/content/palmon/palmonData.ts.',
        verificationStatus: 'Sample Content',
      },
    ],
    strengths: ['Concentrated damage investment target'],
    weaknesses: ['Vulnerable if frontline collapses early'],
    recommendedUse: 'Back row DPS slot in Main Team, Boss Team, and Arena.',
    buildRecommendations: 'Prioritize offensive traits and main skill upgrades first.',
    teamSynergy: 'Synergizes with Control disruptors or defense-reducing allies.',
    relatedGuideIds: ['guide-squad-synergy-formations'],
    verificationStatus: 'Sample Content',
    isIncomplete: true,
    updatedAt: '2026-11-26',
  },
  {
    id: 'palmon-sample-healer',
    name: 'Grove Mender (Sample Profile)',
    rarity: 'Unverified',
    element: 'Nature',
    role: 'Support',
    seasons: ['S1', 'S2', 'S3'],
    f2pUsability: 'High',
    pvpUsage: 'Extends frontline survival in prolonged Arena and PvP fights.',
    pveUsage: 'Reduces attrition across multi-stage PvE explorations.',
    bossUsage: 'Stabilizes squad HP during boss AoE phases.',
    skills: [
      {
        id: 'sk-healer-1',
        name: 'Squad Recovery Skill (Sample Slot)',
        type: 'Active',
        description: 'Unknown exact healing % — update with verified skill values.',
        verificationStatus: 'Sample Content',
      },
    ],
    strengths: ['Versatile across PvE, PvP, and Boss modes'],
    weaknesses: ['Low direct damage contribution'],
    recommendedUse: 'Back row support slot across nearly every F2P and Low Spender lineup.',
    buildRecommendations: 'Survival & skill uptime focus (verify exact trait names in-game).',
    teamSynergy: 'Boosts effective HP of Tank + DPS cores.',
    relatedGuideIds: ['guide-f2p-starter-blueprint', 'guide-squad-synergy-formations'],
    verificationStatus: 'Sample Content',
    isIncomplete: true,
    updatedAt: '2026-11-26',
  },
  {
    id: 'palmon-sample-disruptor',
    name: 'Storm Disruptor (Sample Profile)',
    rarity: 'Unverified',
    element: 'Electric',
    role: 'Control',
    seasons: ['S1', 'S2'],
    f2pUsability: 'Medium',
    pvpUsage: 'Interrupts enemy skill timing in Arena and PvP skirmishes.',
    pveUsage: 'Mitigates dangerous wave attackers.',
    bossUsage: 'Verify whether target boss resists stun/control before slotting.',
    skills: [
      {
        id: 'sk-ctrl-1',
        name: 'Stun / Control Skill (Sample Slot)',
        type: 'Active',
        description: 'Unknown exact stun duration/chance — verify in-game.',
        verificationStatus: 'Unverified',
      },
    ],
    strengths: ['Tempo control in Arena and PvP'],
    weaknesses: ['Lower value against CC-immune bosses'],
    recommendedUse: 'PvP & Arena tactical slot.',
    buildRecommendations: 'Speed / utility focus (verify in-game).',
    teamSynergy: 'Pairs with burst DPS to punish stunned targets.',
    relatedGuideIds: ['guide-squad-synergy-formations'],
    verificationStatus: 'Sample Content',
    isIncomplete: true,
    updatedAt: '2026-11-26',
  },
];

export const PALMON_TIER_LIST: PalmonTierEntry[] = [
  {
    palmonId: 'palmon-sample-vanguard',
    overallTier: 'S',
    pveTier: 'S',
    pvpTier: 'A',
    bossTier: 'A',
    rationale: 'Sample frontline Tank slot — essential anchor for F2P progression and multi-wave survival.',
  },
  {
    palmonId: 'palmon-sample-healer',
    overallTier: 'S',
    pveTier: 'S',
    pvpTier: 'S',
    bossTier: 'S',
    rationale: 'Sample Support/Healer slot — high value across PvE, Arena, and sustained Boss phases.',
  },
  {
    palmonId: 'palmon-sample-striker',
    overallTier: 'A',
    pveTier: 'A',
    pvpTier: 'A',
    bossTier: 'S',
    rationale: 'Sample primary DPS carry slot — scales sharply once protected by a frontline Tank.',
  },
  {
    palmonId: 'palmon-sample-disruptor',
    overallTier: 'B',
    pveTier: 'B',
    pvpTier: 'S',
    bossTier: 'Unverified',
    rationale: 'Sample Control/Stun slot — strong in PvP/Arena tempo; check boss CC immunity before slotting.',
  },
];

export const PALMON_TRAITS: PalmonTraitReference[] = [
  {
    id: 'trait-row-passive',
    name: 'Front-Row & Back-Row Trigger Traits',
    category: 'Row Passives',
    appliesTo: 'Tank, Support, DPS Squad Slots',
    summary:
      'Many Palmon passives check whether the unit is deployed in the Front Row or Back Row—or buff adjacent allies in the same row.',
    guidelines: [
      'Verify exact row conditions inside the Palmon trait tooltip before swapping formation slots.',
      'Do not place a Back-Row-only damage buffer into a Front-Row tank slot.',
    ],
    verificationStatus: 'Community Strategy',
    linkedGuideId: 'guide-squad-synergy-formations',
  },
  {
    id: 'trait-combat-role',
    name: 'Role-Matched Combat Traits (Attack / Defense / HP / Speed)',
    category: 'Combat Traits',
    appliesTo: 'Main Squad, Arena & Boss Lineups',
    summary:
      'Match defensive mitigation traits to frontline Tanks, offensive scaling to your primary DPS carry, and skill uptime/survivability to Supports.',
    guidelines: [
      'Exact percentage rolls and trait reroll costs vary by patch—verify inside your Palmon trait menu.',
      'Focus trait optimization on your core 5-slot squad before rolling traits on bench units.',
    ],
    verificationStatus: 'Community Strategy',
    linkedGuideId: 'guide-power-system-breakdown',
  },
  {
    id: 'trait-camp-worker',
    name: 'Camp Worker & Station Production Traits',
    category: 'Worker & Camp Traits',
    appliesTo: 'Camp Stations, Production & Gathering',
    summary:
      'Non-combat or utility Palmon with worker traits boost camp resource production, crafting speed, or gathering efficiency when assigned to stations.',
    guidelines: [
      'Check station assignment slots after unlocking new Palmon so idle worker traits are never wasted.',
      'Exact percentage bonuses depend on Palmon rarity and trait tier—never assume unverified values.',
    ],
    verificationStatus: 'Unverified',
    linkedGuideId: 'guide-camp-hq-progression',
  },
  {
    id: 'trait-element-synergy',
    name: 'Elemental Affinity & Aura Traits',
    category: 'Element & Synergy',
    appliesTo: 'Multi-Element & Mono-Element Squads',
    summary:
      'Some Palmon traits reward fielding multiple allies of the same element or countering opposing elements in PvE and Arena.',
    guidelines: [
      'Check in-game formation aura tooltips to confirm whether 3+ same-element bonuses apply.',
      'Balance elemental counter advantages against your strongest invested carry.',
    ],
    verificationStatus: 'Sample Content',
    linkedGuideId: 'guide-squad-synergy-formations',
  },
];

export const COMBAT_TOPICS: CombatTopicEntry[] = [
  {
    id: 'combat-synergy',
    title: 'Squad Synergy & Role Balance',
    subcategory: 'Squad Synergy',
    summary: 'Combine frontline mitigation, sustained or burst DPS, and support recovery rather than stacking five fragile attackers.',
    keyRules: ['Verify which buffs target a single row vs the whole squad.', 'Keep investment focused on one primary squad first.'],
    verificationStatus: 'Community Strategy',
    linkedGuideId: 'guide-squad-synergy-formations',
  },
  {
    id: 'combat-elements',
    title: 'Element Counters & Matchups',
    subcategory: 'Element Counters',
    summary: 'Check elemental advantage indicators before attacking high-tier PvE nodes or Arena opponents.',
    keyRules: ['Exact percentage bonus multipliers are not guessed—verify in-game combat tooltip.'],
    verificationStatus: 'Unverified',
    linkedGuideId: 'guide-squad-synergy-formations',
  },
  {
    id: 'combat-formation',
    title: 'Formation & Row Passives',
    subcategory: 'Formation',
    summary: 'Frontline slots absorb initial targeting while backline slots protect carries and healers.',
    keyRules: ['Check whether passive traits specify Front Row, Back Row, or Adjacent allies.'],
    verificationStatus: 'Community Strategy',
    linkedGuideId: 'guide-squad-synergy-formations',
  },
  {
    id: 'combat-row-passives',
    title: 'Row Passives & Positioning Checks',
    subcategory: 'Row Passives',
    summary: 'Audit every squad member’s passive trigger condition after swapping slots.',
    keyRules: ['Do not place a back-row-only buffer in frontline slots.'],
    verificationStatus: 'Community Strategy',
    linkedGuideId: 'guide-squad-synergy-formations',
  },
  {
    id: 'combat-skills',
    title: 'Skills & Upgrade Order',
    subcategory: 'Skills',
    summary: 'Prioritize signature active skills on your primary carry and tank before spreading skill books to bench units.',
    keyRules: ['Verify skill scaling curves before maxing secondary traits.'],
    verificationStatus: 'Community Strategy',
  },
  {
    id: 'combat-stun',
    title: 'Stun & Control Strategies',
    subcategory: 'Stun Strategies',
    summary: 'Crowd control shines in PvP and Arena by delaying enemy active skills, but loses value on CC-immune bosses.',
    keyRules: ['Check boss status immunity icons before bringing pure Control units.'],
    verificationStatus: 'Community Strategy',
    linkedGuideId: 'guide-squad-synergy-formations',
  },
  {
    id: 'combat-boss',
    title: 'Boss Battles',
    subcategory: 'Boss Battles',
    summary: 'Swap AoE wave-clear or PvP stun units for sustained single-target DPS and steady healing.',
    keyRules: ['Use a saved Boss squad preset distinct from your Arena defense.'],
    verificationStatus: 'Community Strategy',
  },
  {
    id: 'combat-pvp',
    title: 'PvP Skirmishes',
    subcategory: 'PvP',
    summary: 'Focus on burst protection, speed/control tempo, and scouting enemy elements before engaging.',
    keyRules: ['Coordinate guild rallies for fortified targets instead of solo marching.'],
    verificationStatus: 'Community Strategy',
  },
  {
    id: 'combat-pve',
    title: 'PvE Progression',
    subcategory: 'PvE',
    summary: 'Sustain and AoE clearing keep HP healthy across multi-wave stages.',
    keyRules: ['Include at least one healer/sustain unit for pushing higher PvE chapters.'],
    verificationStatus: 'Community Strategy',
  },
  {
    id: 'combat-arena',
    title: 'Arena Optimization',
    subcategory: 'Arena',
    summary: 'Adjust formation order to counter common opponent frontlines.',
    keyRules: ['Review combat replays to spot which row collapses first.'],
    verificationStatus: 'Community Strategy',
  },
  {
    id: 'combat-progression',
    title: 'Team Progression Milestones',
    subcategory: 'Team Progression',
    summary: 'Build Squad 1 to a reliable baseline before diverting XP into Squad 2 for multi-march events.',
    keyRules: ['Resetting or transferring resources depends on in-game mechanics—check before investing.'],
    verificationStatus: 'Sample Content',
  },
  {
    id: 'combat-power-opt',
    title: 'Palmon Power Optimization',
    subcategory: 'Palmon Power Optimization',
    summary: 'Prioritize upgrades that directly improve battle impact (carry skills, frontline durability, core synergy) over padded bench levels.',
    keyRules: ['Pair Palmon upgrades with Guild Duel scoring phases when possible.'],
    verificationStatus: 'Community Strategy',
    linkedGuideId: 'guide-power-system-breakdown',
  },
];
