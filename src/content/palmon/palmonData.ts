import {
  CombatTopicEntry,
  PalmonEntry,
  PalmonTeamSynergyEntry,
  PalmonTierEntry,
  PalmonTraitReference,
} from '../../types/companion';

/**
 * Palmon Encyclopedia & Strategy Data
 * --------------------------------------------------------------------------
 * Add confirmed Palmon entries (target game roster: 68 Palmon across Mythic,
 * UR, SSR, SR rarities and Unevolved / Evolution / Mega Evolution stages)
 * directly to PALMON_DATA without changing any UI components.
 *
 * Content Integrity Rule:
 * - Never invent Palmon names, skill multipliers, stats, evolution lines,
 *   rankings, or meta teams.
 * - Mark placeholder/unconfirmed entries with `verificationStatus: 'Sample Content'`
 *   or `'Unverified'` and `isIncomplete: true`.
 */

export const PALMON_EXPECTED_ROSTER_TARGET = 68;

export const PALMON_DATA: PalmonEntry[] = [
  {
    id: 'palmon-sample-vanguard',
    name: 'Frontline Vanguard (Sample Profile)',
    rarity: 'Unverified',
    element: 'Earth',
    evolutionStage: 'Unknown',
    role: 'Tank',
    roles: ['Tank'],
    seasons: ['S1', 'S2', 'S3'],
    f2pUsability: 'High',
    description:
      'Structural role template representing a frontline defensive Palmon built to absorb opening damage and protect backline carries.',
    roleExplanation:
      'Tanks anchor Slots 1–2 in the Front Row, soaking targeted attacks and buying time for DPS and Support skills to cycle.',
    suitability: {
      pvp: 'Recommended',
      pve: 'Recommended',
      boss: 'Recommended',
      camp: 'Unverified',
    },
    usage: {
      pvp: 'Absorbs frontline burst damage so backline carries survive opening volleys.',
      pve: 'Reliable wave anchor across campaign and exploration encounters.',
      boss: 'Holds frontline aggro during sustained boss fights.',
      camp: 'Verify whether this unit carries gathering or defensive camp station traits in-game.',
    },
    pvpUsage: 'Absorbs frontline burst damage so backline carries survive opening volleys.',
    pveUsage: 'Reliable wave anchor across campaign and exploration encounters.',
    bossUsage: 'Holds frontline aggro during sustained boss fights.',
    campUsage: 'Verify whether this unit carries gathering or defensive camp station traits in-game.',
    skills: [
      {
        id: 'sk-vanguard-1',
        name: 'Primary Guard Skill (Sample Slot)',
        type: 'Active',
        iconName: 'shield',
        description:
          'Template slot for primary mitigation or shield active skill. Replace with exact verified skill text.',
        verificationStatus: 'Sample Content',
      },
      {
        id: 'sk-vanguard-2',
        name: 'Row Defense Trait (Sample Slot)',
        type: 'Passive',
        iconName: 'sparkles',
        description:
          'Template slot for row-based durability passive. Verify exact row trigger conditions in-game.',
        verificationStatus: 'Unverified',
      },
    ],
    strengths: ['Frontline survivability role template', 'Fits F2P single-squad progression'],
    weaknesses: ['Low solo burst damage', 'Depends on backline DPS to close fights'],
    recommendedUse: 'Front row anchor in Main Squads, PvP defense, and PvE progression.',
    buildRecommendations:
      'Prioritize defensive survivability traits (HP / Defense / Mitigation) once verified in-game.',
    buildPriorities: [
      'Upgrade primary survival/guard skill first.',
      'Invest only enough to keep the frontline alive through boss/PvE waves.',
    ],
    upgradeAdvice: 'Keep Tank promotion roughly aligned with your main carry without starving DPS.',
    caveats: ['Sample profile only — exact in-game Palmon name and stats are not verified.'],
    teamSynergy: 'Pairs naturally with a backline Support/Healer and primary DPS carry.',
    recommendedTeammates: ['palmon-sample-healer', 'palmon-sample-striker'],
    synergyRoles: ['Backline Healer / Support', 'Primary Carry DPS'],
    relatedGuideIds: ['guide-f2p-starter-blueprint', 'guide-squad-synergy-formations'],
    source: 'PALMON HUB Role Template',
    sources: ['PALMON HUB Role Template'],
    verificationStatus: 'Sample Content',
    isIncomplete: true,
    updatedAt: '2026-11-26',
  },
  {
    id: 'palmon-sample-striker',
    name: 'Primary Carry Striker (Sample Profile)',
    rarity: 'Unverified',
    element: 'Fire',
    evolutionStage: 'Unknown',
    role: 'DPS',
    roles: ['DPS'],
    seasons: ['S1', 'S2'],
    f2pUsability: 'Medium',
    description:
      'Structural role template representing a backline damage carry receiving priority skill and promotion investment.',
    roleExplanation:
      'Primary DPS carries belong in protected Back Row slots (Slots 3–5) where they scale best from attack buffs and frontline shielding.',
    suitability: {
      pvp: 'Recommended',
      pve: 'Recommended',
      boss: 'Recommended',
      camp: 'Unverified',
    },
    usage: {
      pvp: 'Primary damage threat in backline when shielded by a tank.',
      pve: 'Clears expedition waves quickly when paired with attack buffs.',
      boss: 'Main damage dealer for guild rallies and boss attempts.',
      camp: 'Unverified — check in-game station traits before assigning.',
    },
    pvpUsage: 'Primary damage threat in backline when shielded by a tank.',
    pveUsage: 'Clears expedition waves quickly when paired with attack buffs.',
    bossUsage: 'Main damage dealer for guild rallies and boss attempts.',
    campUsage: 'Unverified — check in-game station traits before assigning.',
    skills: [
      {
        id: 'sk-striker-1',
        name: 'Signature Attack Skill (Sample Slot)',
        type: 'Active',
        iconName: 'sword',
        description:
          'Template slot for main damage active skill. Replace with verified skill text in src/content/palmon/palmonData.ts.',
        verificationStatus: 'Sample Content',
      },
    ],
    strengths: ['Concentrated damage investment target', 'High impact across PvE and Bosses'],
    weaknesses: ['Vulnerable if frontline collapses early'],
    recommendedUse: 'Back row DPS slot in Main Team, Boss Team, and Arena.',
    buildRecommendations: 'Prioritize offensive traits and main active skill upgrades first.',
    buildPriorities: [
      'Max signature active damage skill before secondary passives.',
      'Protect with at least one Tank and one Support unit.',
    ],
    upgradeAdvice: 'Funnel primary promotion resources to one carry before building a second DPS.',
    caveats: ['Sample profile only — verify exact scaling curves and element matchups in-game.'],
    teamSynergy: 'Synergizes with Control disruptors or defense-reducing allies.',
    recommendedTeammates: ['palmon-sample-vanguard', 'palmon-sample-disruptor'],
    synergyRoles: ['Frontline Tank', 'Control / Buff Support'],
    relatedGuideIds: ['guide-squad-synergy-formations'],
    source: 'PALMON HUB Role Template',
    sources: ['PALMON HUB Role Template'],
    verificationStatus: 'Sample Content',
    isIncomplete: true,
    updatedAt: '2026-11-26',
  },
  {
    id: 'palmon-sample-healer',
    name: 'Grove Mender (Sample Profile)',
    rarity: 'Unverified',
    element: 'Nature',
    evolutionStage: 'Unknown',
    role: 'Support',
    roles: ['Support'],
    seasons: ['S1', 'S2', 'S3'],
    f2pUsability: 'High',
    description:
      'Structural role template representing a healing and sustain Support unit that reduces attrition across long engagements.',
    roleExplanation:
      'Support units stabilize frontline HP, stretch survivability in multi-wave PvE, and keep carries alive against Arena and Boss AoE.',
    suitability: {
      pvp: 'Recommended',
      pve: 'Recommended',
      boss: 'Recommended',
      camp: 'Unverified',
    },
    usage: {
      pvp: 'Extends frontline survival in prolonged Arena and PvP fights.',
      pve: 'Reduces attrition across multi-stage PvE explorations.',
      boss: 'Stabilizes squad HP during boss AoE phases.',
      camp: 'Verify camp station traits in-game.',
    },
    pvpUsage: 'Extends frontline survival in prolonged Arena and PvP fights.',
    pveUsage: 'Reduces attrition across multi-stage PvE explorations.',
    bossUsage: 'Stabilizes squad HP during boss AoE phases.',
    campUsage: 'Verify camp station traits in-game.',
    skills: [
      {
        id: 'sk-healer-1',
        name: 'Squad Recovery Skill (Sample Slot)',
        type: 'Active',
        iconName: 'heart',
        description:
          'Template slot for squad healing/buff skill. Update with verified healing values when confirmed.',
        verificationStatus: 'Sample Content',
      },
    ],
    strengths: ['Versatile across PvE, PvP, and Boss modes', 'High value at lower investment tiers'],
    weaknesses: ['Low direct damage contribution'],
    recommendedUse: 'Back row support slot across nearly every F2P and Low Spender lineup.',
    buildRecommendations: 'Survival & skill uptime focus (verify exact trait names in-game).',
    buildPriorities: ['Upgrade primary healing/buff skill.', 'Keep survivability adequate against backline dive.'],
    upgradeAdvice: 'Reliable F2P anchor that typically stays useful across multiple seasons.',
    caveats: ['Sample profile only — verify exact healing coefficients in-game.'],
    teamSynergy: 'Boosts effective HP of Tank + DPS cores.',
    recommendedTeammates: ['palmon-sample-vanguard', 'palmon-sample-striker'],
    synergyRoles: ['Frontline Tank', 'Carry DPS'],
    relatedGuideIds: ['guide-f2p-starter-blueprint', 'guide-squad-synergy-formations'],
    source: 'PALMON HUB Role Template',
    sources: ['PALMON HUB Role Template'],
    verificationStatus: 'Sample Content',
    isIncomplete: true,
    updatedAt: '2026-11-26',
  },
  {
    id: 'palmon-sample-disruptor',
    name: 'Storm Disruptor (Sample Profile)',
    rarity: 'Unverified',
    element: 'Electric',
    evolutionStage: 'Unknown',
    role: 'Control',
    roles: ['Control'],
    seasons: ['S1', 'S2'],
    f2pUsability: 'Medium',
    description:
      'Structural role template representing a crowd-control unit focused on interrupting enemy skill timing.',
    roleExplanation:
      'Control units shine in PvP and Arena by delaying enemy burst skills, though their value drops if bosses carry crowd-control immunity.',
    suitability: {
      pvp: 'Recommended',
      pve: 'Situational',
      boss: 'Unverified',
      camp: 'Unverified',
    },
    usage: {
      pvp: 'Interrupts enemy skill timing in Arena and PvP skirmishes.',
      pve: 'Mitigates dangerous wave attackers.',
      boss: 'Verify whether target boss resists stun/control before slotting.',
      camp: 'Unverified — check in-game station traits.',
    },
    pvpUsage: 'Interrupts enemy skill timing in Arena and PvP skirmishes.',
    pveUsage: 'Mitigates dangerous wave attackers.',
    bossUsage: 'Verify whether target boss resists stun/control before slotting.',
    campUsage: 'Unverified — check in-game station traits.',
    skills: [
      {
        id: 'sk-ctrl-1',
        name: 'Stun / Control Skill (Sample Slot)',
        type: 'Active',
        iconName: 'zap',
        description: 'Template slot for crowd-control active skill. Verify stun chance/duration in-game.',
        verificationStatus: 'Unverified',
      },
    ],
    strengths: ['Tempo control in Arena and PvP'],
    weaknesses: ['Lower value against CC-immune bosses'],
    recommendedUse: 'PvP & Arena tactical slot.',
    buildRecommendations: 'Speed / utility focus (verify in-game).',
    buildPriorities: ['Check control proc reliability before investing heavy skill books.'],
    upgradeAdvice: 'Build after your core Tank, Carry, and Support are established.',
    caveats: ['Sample profile only — swap out for single-target DPS if boss resists stun.'],
    teamSynergy: 'Pairs with burst DPS to punish stunned targets.',
    recommendedTeammates: ['palmon-sample-striker'],
    synergyRoles: ['Burst DPS Carry'],
    relatedGuideIds: ['guide-squad-synergy-formations'],
    source: 'PALMON HUB Role Template',
    sources: ['PALMON HUB Role Template'],
    verificationStatus: 'Sample Content',
    isIncomplete: true,
    updatedAt: '2026-11-26',
  },
];

/**
 * Tier Rankings Data
 * --------------------------------------------------------------------------
 * IMPORTANT: Do not assign S/A/B/C tiers to Palmon that lack reliable ranking data.
 * All unverified/sample profiles default cleanly to `'Unranked'`.
 */
export const PALMON_TIER_LIST: PalmonTierEntry[] = [
  {
    palmonId: 'palmon-sample-vanguard',
    overallTier: 'Unranked',
    pvpTier: 'Unranked',
    pveTier: 'Unranked',
    bossTier: 'Unranked',
    campTier: 'Unranked',
    rationale:
      'Sample frontline Tank template — awaiting verified in-game stats and community meta testing before assigning an S/A/B/C tier.',
    source: 'Pending Community Verification',
    updatedAt: '2026-11-27',
    verificationStatus: 'Unverified',
  },
  {
    palmonId: 'palmon-sample-healer',
    overallTier: 'Unranked',
    pvpTier: 'Unranked',
    pveTier: 'Unranked',
    bossTier: 'Unranked',
    campTier: 'Unranked',
    rationale:
      'Sample Support/Healer template — awaiting verified skill numbers and community tier consensus.',
    source: 'Pending Community Verification',
    updatedAt: '2026-11-27',
    verificationStatus: 'Unverified',
  },
  {
    palmonId: 'palmon-sample-striker',
    overallTier: 'Unranked',
    pvpTier: 'Unranked',
    pveTier: 'Unranked',
    bossTier: 'Unranked',
    campTier: 'Unranked',
    rationale:
      'Sample primary DPS template — awaiting verified multiplier curves and season comparisons.',
    source: 'Pending Community Verification',
    updatedAt: '2026-11-27',
    verificationStatus: 'Unverified',
  },
  {
    palmonId: 'palmon-sample-disruptor',
    overallTier: 'Unranked',
    pvpTier: 'Unranked',
    pveTier: 'Unranked',
    bossTier: 'Unranked',
    campTier: 'Unranked',
    rationale:
      'Sample Control/Stun template — awaiting verified proc rates and boss immunity checks.',
    source: 'Pending Community Verification',
    updatedAt: '2026-11-27',
    verificationStatus: 'Unverified',
  },
];

export const PALMON_TRAITS: PalmonTraitReference[] = [
  {
    id: 'trait-row-passive',
    name: 'Front-Row & Back-Row Trigger Traits',
    category: 'Row Passives',
    iconName: 'layers',
    effectDescription:
      'Passives that trigger based on deployment position (Front Row, Back Row, or adjacent slots).',
    applicableSituations: 'Tank, Support, and Carry positioning across all 5-slot squads.',
    recommendedUsage:
      'Audit passive trigger requirements every time you swap Palmon between Front and Back rows.',
    guidelines: [
      'Verify exact row conditions inside the Palmon trait tooltip before swapping formation slots.',
      'Do not place a Back-Row-only damage buffer into a Front-Row tank slot.',
    ],
    source: 'Community Strategy Reference',
    verificationStatus: 'Community Strategy',
    linkedGuideId: 'guide-squad-synergy-formations',
  },
  {
    id: 'trait-combat-role',
    name: 'Role-Matched Combat Traits (Attack / Defense / HP / Speed)',
    category: 'Combat Traits',
    iconName: 'sword',
    effectDescription:
      'Combat-oriented traits enhancing damage output, survivability, or action order depending on role.',
    applicableSituations: 'Main Squad, Arena, PvP skirmishes, and Boss lineups.',
    recommendedUsage:
      'Match defensive mitigation traits to frontline Tanks, offensive scaling to your carry DPS, and uptime/survival to Supports.',
    guidelines: [
      'Exact percentage rolls and trait reroll costs vary by patch—verify inside your Palmon trait menu.',
      'Focus trait optimization on your core 5-slot squad before rolling traits on bench units.',
    ],
    source: 'Community Strategy Reference',
    verificationStatus: 'Community Strategy',
    linkedGuideId: 'guide-power-system-breakdown',
  },
  {
    id: 'trait-camp-worker',
    name: 'Camp Worker & Station Production Traits',
    category: 'Worker & Camp Traits',
    iconName: 'hammer',
    effectDescription:
      'Utility traits that boost camp resource output, production speed, or gathering efficiency when staffed.',
    applicableSituations: 'Camp production buildings, research/worker stations, and offline income.',
    recommendedUsage:
      'Assign idle utility Palmon with matching station traits whenever you unlock new camp slots.',
    guidelines: [
      'Check station assignment slots after unlocking new Palmon so idle worker traits are never wasted.',
      'Exact percentage bonuses depend on Palmon rarity and trait tier—never assume unverified values.',
    ],
    source: 'Unverified Mechanics Slot',
    verificationStatus: 'Unverified',
    linkedGuideId: 'guide-camp-hq-progression',
  },
  {
    id: 'trait-element-synergy',
    name: 'Elemental Affinity & Aura Traits',
    category: 'Element & Synergy',
    iconName: 'sparkles',
    effectDescription:
      'Formation or unit traits that interact with same-element allies or elemental matchup advantages.',
    applicableSituations: 'Multi-element and mono-element squad planning in PvE and Arena.',
    recommendedUsage:
      'Check whether fielding multiple allies of the same element activates an in-game formation bonus.',
    guidelines: [
      'Check in-game formation aura tooltips to confirm whether 3+ same-element bonuses apply.',
      'Balance elemental counter advantages against your strongest invested carry.',
    ],
    source: 'Sample Content Template',
    verificationStatus: 'Sample Content',
    linkedGuideId: 'guide-squad-synergy-formations',
  },
];

/**
 * Team Synergy Data
 * --------------------------------------------------------------------------
 * Strictly avoid claiming unverified teams are meta.
 * Only verified/community-documented compositions belong here; unconfirmed
 * structural blueprints must be labeled `Sample Content`.
 */
export const PALMON_TEAM_SYNERGIES: PalmonTeamSynergyEntry[] = [
  {
    id: 'team-sample-f2p-core',
    name: 'Balanced Role Core (Sample Structural Template)',
    category: 'F2P Teams',
    members: [
      {
        palmonId: 'palmon-sample-vanguard',
        name: 'Frontline Tank Slot (Sample)',
        role: 'Tank',
        position: 'Front Row',
        element: 'Earth',
      },
      {
        palmonId: 'palmon-sample-disruptor',
        name: 'Off-Tank / Control Slot (Sample)',
        role: 'Control',
        position: 'Front Row',
        element: 'Electric',
      },
      {
        palmonId: 'palmon-sample-striker',
        name: 'Primary Carry DPS (Sample)',
        role: 'DPS',
        position: 'Back Row',
        element: 'Fire',
      },
      {
        palmonId: 'palmon-sample-healer',
        name: 'Squad Healer / Support (Sample)',
        role: 'Support',
        position: 'Back Row',
        element: 'Nature',
      },
    ],
    formationNotes:
      'Place durable Tank/Control units in Front Row slots and protect your primary Carry + Healer in Back Row slots. Verify every unit’s row passive trigger.',
    mainStrategy:
      'Focus promotion and skill investment into one core lineup rather than spreading materials thinly across multiple squads.',
    strengths: [
      'Clean Tank + Carry + Support role coverage',
      'Minimizes wasted XP/skill books for F2P accounts',
    ],
    weaknesses: [
      'Sample structural template — replace slots with verified Palmon once confirmed for your season',
    ],
    recommendedUse: 'Structural starting blueprint until verified Season 1–3 meta teams are logged.',
    substitutions:
      'Swap Control slot for a second DPS or sustain unit in Boss fights where enemies resist stun.',
    spendingStrategy: 'F2P',
    season: 'All',
    source: 'PALMON HUB Structural Template (Not a Verified Meta Team)',
    verificationStatus: 'Sample Content',
    relatedGuideIds: ['guide-squad-synergy-formations', 'guide-f2p-starter-blueprint'],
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
