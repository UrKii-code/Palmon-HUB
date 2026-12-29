export type NavRoute =
  | 'home'
  | 'guides'
  | 'guide-detail'
  | 'camp-power'
  | 'palmon-combat'
  | 'seasons'
  | 'explorer'
  | 'events'
  | 'tools'
  | 'bookmarks'
  | 'news';

export type SeasonId = 'S1' | 'S2' | 'S3';
export type SeasonFilter = 'All' | SeasonId;

export type SpendingProfile = 'F2P' | 'Low Spender' | 'P2W';
export type SpendingFilter = 'All' | SpendingProfile;

export type GuideCategory =
  | 'Beginner'
  | 'Camp'
  | 'Power'
  | 'Buildings'
  | 'Resources'
  | 'Palmon'
  | 'Combat'
  | 'PvP'
  | 'PvE'
  | 'Bosses'
  | 'Teams'
  | 'Elements'
  | 'Traits'
  | 'Seasons'
  | 'Explorer'
  | 'Titles'
  | 'Events'
  | 'Guild'
  | 'Advanced'
  | 'Tips & Tricks';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type GuideType =
  | 'Walkthrough'
  | 'Image Infographic'
  | 'Reference Table'
  | 'Strategy Breakdown'
  | 'Checklist';

export type VerificationStatus =
  | 'Official'
  | 'Verified Community'
  | 'Community Strategy'
  | 'Personal Opinion'
  | 'Unverified'
  | 'Needs Update'
  | 'Sample Content';

export type GameStage = 'Early Game' | 'Mid Game' | 'Late Game' | 'End Game';

export interface GuideImage {
  id: string;
  url: string;
  caption: string;
  transcription: string;
  order: number;
}

export type GuideContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'callout'; tone: 'info' | 'tip' | 'warning'; title: string; text: string }
  | {
      type: 'table';
      caption?: string;
      headers: string[];
      rows: string[][];
    };

export interface GuideSection {
  id: string;
  heading: string;
  blocks: GuideContentBlock[];
}

export interface Guide {
  id: string;
  title: string;
  description: string;
  summary: string;
  sections: GuideSection[];
  importantNotes: string[];
  tips: string[];
  recommendedPriorities: string[];
  mistakesToAvoid: string[];
  category: GuideCategory;
  season: SeasonFilter;
  spendingStrategy: SpendingFilter;
  difficulty: DifficultyLevel;
  guideType: GuideType;
  verificationStatus: VerificationStatus;
  featured: boolean;
  curatedPopular: boolean;
  isCommunityGuide: boolean;
  author: string;
  source: string;
  guildName?: string;
  keywords: string[];
  linkedPalmonIds: string[];
  linkedBuildingIds: string[];
  linkedEventIds: string[];
  linkedTitleIds: string[];
  heroImage?: string;
  images: GuideImage[];
  publishedAt: string;
  updatedAt: string;
}

export type RoadmapPhaseKey =
  | 'before_season'
  | 'early_season'
  | 'mid_season'
  | 'late_season'
  | 'endgame';

export interface SeasonPhaseItem {
  phase: RoadmapPhaseKey;
  label: string;
  timingNote: string;
  objectives: string[];
  f2pPriority: string;
  lowSpenderPriority: string;
  p2wPriority: string;
  verificationStatus: VerificationStatus;
  linkedGuideIds: string[];
}

export interface SeasonData {
  id: SeasonId;
  name: string;
  subtitle: string;
  overview: string;
  introduction: string;
  preparationChecklist: string[];
  roadmap: SeasonPhaseItem[];
  mechanics: { title: string; detail: string; verificationStatus: VerificationStatus }[];
  seasonalPalmonNotes: string[];
  seasonalResources: string[];
  buildings: string[];
  events: string[];
  bosses: string[];
  combatNotes: string[];
  titles: string[];
  tips: string[];
  commonMistakes: string[];
  strategyBySpending: Record<
    SpendingProfile,
    {
      headline: string;
      priorities: string[];
      caution: string;
    }
  >;
  verificationStatus: VerificationStatus;
  updatedAt: string;
}

export type PalmonElement =
  | 'Nature'
  | 'Fire'
  | 'Water'
  | 'Earth'
  | 'Electric'
  | 'Dark'
  | 'Light'
  | 'Unknown';

export type PalmonRole =
  | 'Tank'
  | 'DPS'
  | 'Support'
  | 'Gatherer'
  | 'Control'
  | 'Hybrid'
  | 'Unknown';

export type PalmonRarity =
  | 'Mythic'
  | 'UR'
  | 'SSR'
  | 'SR'
  | 'Common'
  | 'Rare'
  | 'Epic'
  | 'Legendary'
  | 'Unverified';

export type PalmonEvolutionStage = 'Unevolved' | 'Evolution' | 'Mega Evolution' | 'Unknown';

export interface PalmonEvolutionStageNode {
  stage: 'Unevolved' | 'Evolution' | 'Mega Evolution';
  palmonId?: string;
  name: string;
  imageUrl?: string;
  verificationStatus?: VerificationStatus;
}

export interface PalmonSkill {
  id: string;
  name: string;
  type: 'Active' | 'Passive' | 'Trait';
  iconName?: 'sword' | 'shield' | 'sparkles' | 'heart' | 'zap';
  description: string;
  effect?: string;
  verifiedEffects?: string;
  cooldownOrCost?: string;
  verificationStatus: VerificationStatus;
}

export interface PalmonSuitability {
  pvp: 'Recommended' | 'Situational' | 'Unverified';
  pve: 'Recommended' | 'Situational' | 'Unverified';
  boss: 'Recommended' | 'Situational' | 'Unverified';
  camp: 'Recommended' | 'Situational' | 'Unverified';
}

export interface PalmonUsageMap {
  pve?: string;
  pvp?: string;
  boss?: string;
  camp?: string;
}

export interface PalmonEntry {
  id: string;
  name: string;
  image?: string;
  imageUrl?: string;
  backgroundImageUrl?: string;
  rarity: PalmonRarity;
  element: PalmonElement;
  evolutionStage?: PalmonEvolutionStage;
  evolutionLine?: PalmonEvolutionStageNode[];
  role: PalmonRole;
  roles?: PalmonRole[];
  formationRow?: 'Frontliner' | 'Backliner' | 'Unknown';
  seasons: SeasonId[];
  f2pUsability: 'High' | 'Medium' | 'Low' | 'Unverified';
  description?: string;
  roleExplanation?: string;
  suitability?: PalmonSuitability;
  usage?: PalmonUsageMap;
  pvpUsage: string;
  pveUsage: string;
  bossUsage: string;
  campUsage?: string;
  skills: PalmonSkill[];
  strengths: string[];
  weaknesses: string[];
  recommendedUse: string;
  buildRecommendations: string;
  buildPriorities?: string[];
  upgradeAdvice?: string;
  caveats?: string[];
  teamSynergy: string;
  recommendedTeammates?: string[];
  synergyRoles?: string[];
  relatedGuideIds: string[];
  source?: string;
  sources?: string[];
  verificationStatus: VerificationStatus;
  isIncomplete: boolean;
  updatedAt: string;
}

export type TierRank = 'S' | 'A' | 'B' | 'C' | 'Unranked';
export type TierCategory = 'Overall' | 'PvP' | 'PvE' | 'Boss' | 'Camp / Worker';

export interface PalmonTierEntry {
  palmonId: string;
  overallTier: TierRank;
  pvpTier: TierRank;
  pveTier: TierRank;
  bossTier: TierRank;
  campTier: TierRank;
  rationale: string;
  source: string;
  updatedAt: string;
  verificationStatus: VerificationStatus;
}

export type TraitCategory =
  | 'Combat Traits'
  | 'Worker & Camp Traits'
  | 'Row Passives'
  | 'Element & Synergy';

export interface PalmonTraitReference {
  id: string;
  name: string;
  category: TraitCategory;
  rarity?: 'S' | 'A' | 'B' | 'C';
  rarityColor?: string;
  isNegative?: boolean;
  traitOwned?: string;
  palmonInherit?: string;
  iconName?: 'shield' | 'sword' | 'hammer' | 'sparkles' | 'layers';
  effectDescription: string;
  applicableSituations: string;
  recommendedUsage: string;
  guidelines: string[];
  source: string;
  verificationStatus: VerificationStatus;
  linkedGuideId?: string;
}

export type TeamCategory =
  | 'PvP Teams'
  | 'PvE Teams'
  | 'Boss Teams'
  | 'F2P Teams'
  | 'Beginner Teams'
  | 'Advanced Teams';

export interface TeamMemberSlot {
  palmonId?: string;
  name: string;
  role: PalmonRole;
  position: 'Front Row' | 'Back Row' | 'Flexible';
  element?: PalmonElement;
}

export interface PalmonTeamSynergyEntry {
  id: string;
  name: string;
  category: TeamCategory;
  members: TeamMemberSlot[];
  formationNotes: string;
  mainStrategy: string;
  strengths: string[];
  weaknesses: string[];
  recommendedUse: string;
  substitutions: string;
  spendingStrategy: SpendingFilter;
  season: SeasonFilter;
  source: string;
  verificationStatus: VerificationStatus;
  relatedGuideIds: string[];
}

export interface CombatTopicEntry {
  id: string;
  title: string;
  subcategory:
    | 'Squad Synergy'
    | 'Element Counters'
    | 'Formation'
    | 'Row Passives'
    | 'Skills'
    | 'Stun Strategies'
    | 'Boss Battles'
    | 'PvP'
    | 'PvE'
    | 'Arena'
    | 'Team Progression'
    | 'Palmon Power Optimization';
  summary: string;
  keyRules: string[];
  verificationStatus: VerificationStatus;
  linkedGuideId?: string;
}

export type EventStatus = 'upcoming' | 'active' | 'ended' | 'unconfirmed';
export type EventConfirmationStatus = 'confirmed' | 'unconfirmed';

export interface GameEvent {
  id: string;
  name: string;
  bannerUrl?: string;
  eventType: string;
  startDate: string | null;
  endDate: string | null;
  timezone?: string;
  status: EventStatus;
  confirmationStatus?: EventConfirmationStatus;
  isCommunityAdded?: boolean;
  source?: string;
  sourceUrl?: string;
  overview: string;
  howItWorks: string;
  freeRewards: string[];
  premiumRewards: string[];
  milestones: { label: string; requirement: string; reward: string }[];
  dailyTasks: string[];
  f2pStrategy: string;
  lowSpenderStrategy: string;
  p2wStrategy: string;
  tips: string[];
  relatedGuideIds: string[];
  verificationStatus: VerificationStatus;
}

export interface ActivityGuideEntry {
  id: string;
  name: string;
  cadence: 'Daily' | 'Weekly' | 'Guild' | 'Exploration';
  category:
    | 'Daily Activities'
    | 'Weekly Activities'
    | 'Guild Activities'
    | 'Guild Duel'
    | 'Rally'
    | 'Raid'
    | 'Temple Activities'
    | 'Investigations'
    | 'Radar Activities';
  summary: string;
  checklist: string[];
  verificationStatus: VerificationStatus;
  linkedGuideId?: string;
}

export interface BuildingEntry {
  id: string;
  name: string;
  subcategory:
    | 'Camp Progression'
    | 'Building Upgrades'
    | 'Headquarters'
    | 'Upgrade Requirements'
    | 'Upgrade Costs'
    | 'Resource Requirements'
    | 'Technology'
    | 'Research'
    | 'Production'
    | 'Worker Traits'
    | 'Base Automation'
    | 'Camp Expansion'
    | 'Build Timer Optimization'
    | 'Resource Scaling';
  stage: GameStage;
  season: SeasonFilter;
  purpose: string;
  upgradePriority: string;
  requirementsNote: string;
  verificationStatus: VerificationStatus;
}

export interface PowerCategoryEntry {
  id: string;
  name: string;
  subcategory: 'Total Power' | 'Power Categories' | 'Power Leveling';
  stage: GameStage;
  description: string;
  f2pFocus: string;
  verificationStatus: VerificationStatus;
}

export interface ResourceEntry {
  id: string;
  name: string;
  tier: 'Basic' | 'Advanced' | 'Seasonal' | 'Premium';
  sources: string;
  primaryUses: string;
  f2pSavingTip: string;
  verificationStatus: VerificationStatus;
}

export interface TitleEntry {
  id: string;
  name: string;
  imageUrl?: string;
  category:
    | 'Realm Title'
    | 'Realm Title (SvS Winner)'
    | 'Event Title'
    | 'Desert Title'
    | 'Explorer Title'
    | 'Seasonal Title'
    | 'Guild / War Title';
  season: SeasonFilter;
  source: string;
  description: string;
  requirements: string;
  benefits: string;
  duration: string;
  howToObtain: string;
  tips: string;
  verificationStatus: VerificationStatus;
}

export interface ExplorerTopicEntry {
  id: string;
  title: string;
  subcategory:
    | 'Titles'
    | 'Realm Titles'
    | 'Exploration'
    | 'Map Guides'
    | 'Territory'
    | 'Temples'
    | 'Seasonal Map Progression'
    | 'Unlock Requirements'
    | 'Exploration Rewards'
    | 'Mechanics'
    | 'Daily Investigations'
    | 'Intel'
    | 'Radar'
    | 'Activities';
  season: SeasonFilter;
  summary: string;
  keyNotes: string[];
  verificationStatus: VerificationStatus;
  linkedGuideId?: string;
}

export interface PlannerTask {
  id: string;
  title: string;
  cadence: 'daily' | 'weekly';
  category:
    | 'Daily Missions'
    | 'Free Rewards'
    | 'Resource Collection'
    | 'Guild Activities'
    | 'Event Tasks'
    | 'Building Upgrades'
    | 'Weekly Objective'
    | 'Custom';
  completed: boolean;
  isCustom: boolean;
}

export interface PlannerSettings {
  serverResetHourUtc: number;
  serverResetMinuteUtc: number;
  serverTimezone?: string;
  serverTimezoneUserSet?: boolean;
  timeFormat?: '12h' | '24h';
}

export interface LocalPreferences {
  currentSeason: SeasonId;
  spendingProfile: SpendingProfile;
  themeMode: 'dark-forest' | 'high-contrast';
  bookmarkedGuideIds: string[];
  recentlyViewedGuideIds: string[];
  savedPalmonIds: string[];
  ownedPalmonIds?: string[];
  ownedTraitIds?: string[];
  traitInheritPalmonMap?: Record<string, string[]>;
  guideNotes: Record<string, string>;
  searchHistory: string[];
  dailyChecklist: PlannerTask[];
  seasonPrepCheckedIds: string[];
  plannerSettings: PlannerSettings;
  savedSquadSlots: (string | null)[];
  communityEvents?: GameEvent[];
}

export type NewsSourceType = 'official-discord' | 'official-x' | 'official-other';

export type NewsCategory = 'Patch Notes' | 'Announcement';

export interface GameNewsItem {
  id: string;
  title: string;
  summary: string;
  publishedAt: string;
  sourceType: NewsSourceType;
  sourceName: string;
  originalUrl: string;
  category: NewsCategory;
  versionTag?: string;
}
