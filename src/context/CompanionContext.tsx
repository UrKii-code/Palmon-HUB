import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityGuideEntry,
  BuildingEntry,
  CombatTopicEntry,
  ExplorerTopicEntry,
  GameEvent,
  Guide,
  LocalPreferences,
  PalmonEntry,
  PalmonTraitReference,
  PlannerSettings,
  PlannerTask,
  PowerCategoryEntry,
  ResourceEntry,
  SeasonData,
  SeasonId,
  SpendingProfile,
  TitleEntry,
} from '../types/companion';
import { ALL_GUIDES } from '../content/guides';
import { SEASONS_DATA } from '../content/seasons/seasonsData';
import { COMBAT_TOPICS, PALMON_DATA } from '../content/palmon/palmonData';
import { SHEET_TRAITS_DATA } from '../content/palmon/traitsEntries';
import {
  BUILDINGS_AND_CAMP_DATA,
  POWER_CATEGORIES_DATA,
  RESOURCES_DATA,
} from '../content/buildings/buildingsAndResourcesData';
import { EXPLORER_TOPICS, TITLES_DATA } from '../content/titles/explorerAndTitlesData';
import {
  ACTIVITIES_DATA,
  DEFAULT_DAILY_CHECKLIST,
  EVENTS_DATA,
} from '../content/events/eventsAndActivitiesData';
import { generateId } from '../lib/utils';
import {
  fetchPublicPalmanacSheetRows,
  mergePalmanacFromSheetRows,
} from '../lib/palmanacSheetSync';
import {
  fetchPublicTitlesSheetRows,
  parseTitlesFromSheetRows,
} from '../lib/titlesSheetSync';
import {
  fetchPublicTraitsSheetData,
  parseTraitsFromSheetRows,
} from '../lib/traitsSheetSync';
import { DEFAULT_SERVER_TIMEZONE } from '../lib/timeCenter';

const PREFS_STORAGE_KEY = 'palmon_hub_local_prefs_v1';

const DEFAULT_PREFERENCES: LocalPreferences = {
  currentSeason: 'S1',
  spendingProfile: 'F2P',
  themeMode: 'dark-forest',
  bookmarkedGuideIds: [],
  recentlyViewedGuideIds: [],
  savedPalmonIds: [],
  ownedPalmonIds: [],
  ownedTraitIds: [],
  traitInheritPalmonMap: {},
  guideNotes: {},
  searchHistory: ['F2P', 'Headquarters', 'Realm Title', 'Season 2'],
  dailyChecklist: DEFAULT_DAILY_CHECKLIST,
  seasonPrepCheckedIds: [],
  plannerSettings: {
    serverResetHourUtc: 0,
    serverResetMinuteUtc: 0,
    serverTimezone: DEFAULT_SERVER_TIMEZONE,
    timeFormat: '24h',
  },
  savedSquadSlots: [
    'palmon-sample-vanguard',
    'palmon-sample-striker',
    'palmon-sample-healer',
    'palmon-sample-disruptor',
    null,
  ],
  communityEvents: [],
};

function loadPreferences(): LocalPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<LocalPreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      plannerSettings: {
        ...DEFAULT_PREFERENCES.plannerSettings,
        ...parsed.plannerSettings,
        serverTimezone:
          !parsed.plannerSettings?.serverTimezoneUserSet &&
          (!parsed.plannerSettings?.serverTimezone || parsed.plannerSettings.serverTimezone === 'UTC')
            ? DEFAULT_SERVER_TIMEZONE
            : parsed.plannerSettings?.serverTimezone || DEFAULT_SERVER_TIMEZONE,
      },
      dailyChecklist:
        Array.isArray(parsed.dailyChecklist) && parsed.dailyChecklist.length > 0
          ? parsed.dailyChecklist
          : DEFAULT_PREFERENCES.dailyChecklist,
      ownedPalmonIds: Array.isArray(parsed.ownedPalmonIds) ? parsed.ownedPalmonIds : [],
      ownedTraitIds: Array.isArray(parsed.ownedTraitIds) ? parsed.ownedTraitIds : [],
      traitInheritPalmonMap:
        parsed.traitInheritPalmonMap && typeof parsed.traitInheritPalmonMap === 'object'
          ? parsed.traitInheritPalmonMap
          : {},
      communityEvents: Array.isArray(parsed.communityEvents) ? parsed.communityEvents : [],
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export interface PalmanacSheetSyncState {
  status: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
  syncedFormsCount: number;
  errorMessage: string | null;
}

export interface TitlesSheetSyncState {
  status: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
  syncedTitlesCount: number;
  errorMessage: string | null;
}

export interface TraitsSheetSyncState {
  status: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
  syncedTraitsCount: number;
  errorMessage: string | null;
}

interface KnowledgeContextValue {
  // Static structured content from src/content/ + live-synced Palmanac, Titles & Traits sheets
  guides: Guide[];
  seasons: SeasonData[];
  palmon: PalmonEntry[];
  traits: PalmonTraitReference[];
  combatTopics: CombatTopicEntry[];
  buildings: BuildingEntry[];
  powerCategories: PowerCategoryEntry[];
  resources: ResourceEntry[];
  titles: TitleEntry[];
  explorerTopics: ExplorerTopicEntry[];
  events: GameEvent[];
  activities: ActivityGuideEntry[];
  sheetSyncState: PalmanacSheetSyncState;
  titlesSyncState: TitlesSheetSyncState;
  traitsSyncState: TraitsSheetSyncState;
  traitsSheetRowsCount: number;
  refreshPalmanacFromSheet: (overrideRows?: string[][]) => Promise<number>;
  refreshTitlesFromSheet: (overrideRows?: string[][]) => Promise<number>;
  refreshTraitsFromSheet: (overrideRows?: string[][]) => Promise<number>;

  // Local browser preferences (localStorage)
  preferences: LocalPreferences;
  setSeason: (season: SeasonId) => void;
  setSpendingProfile: (profile: SpendingProfile) => void;
  setThemeMode: (mode: 'dark-forest' | 'high-contrast') => void;
  toggleBookmarkGuide: (guideId: string) => void;
  clearAllBookmarks: () => void;
  recordGuideViewed: (guideId: string) => void;
  toggleSavePalmon: (palmonId: string) => void;
  toggleOwnedPalmon: (palmonId: string) => void;
  toggleOwnedTrait: (traitId: string) => void;
  toggleTraitInheritPalmon: (traitId: string, palmonId: string) => void;
  setGuideNote: (guideId: string, note: string) => void;
  addSearchHistory: (term: string) => void;
  clearSearchHistory: () => void;

  // Checklist & Tools state
  toggleChecklistTask: (taskId: string) => void;
  addChecklistTask: (
    title: string,
    cadence: 'daily' | 'weekly',
    category: PlannerTask['category']
  ) => void;
  removeChecklistTask: (taskId: string) => void;
  resetChecklistCadence: (cadence: 'daily' | 'weekly') => void;
  updatePlannerSettings: (patch: Partial<PlannerSettings>) => void;
  toggleSeasonPrepItem: (itemId: string) => void;
  setSquadSlot: (index: number, palmonId: string | null) => void;
  addCommunityEvent: (input: {
    name: string;
    overview: string;
    startDate: string | null;
    endDate: string | null;
    timezone: string;
    eventType: string;
    source: string;
    sourceUrl?: string;
    confirmationStatus: 'confirmed' | 'unconfirmed';
  }) => void;
  removeCommunityEvent: (eventId: string) => void;
}

const CompanionContext = createContext<KnowledgeContextValue | null>(null);

export const CompanionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<LocalPreferences>(loadPreferences);
  const [palmon, setPalmon] = useState<PalmonEntry[]>(PALMON_DATA);
  const [titles, setTitles] = useState<TitleEntry[]>(TITLES_DATA);
  const [traits, setTraits] = useState<PalmonTraitReference[]>(SHEET_TRAITS_DATA);
  const [traitsSheetRowsCount, setTraitsSheetRowsCount] = useState<number>(SHEET_TRAITS_DATA.length);
  const [sheetSyncState, setSheetSyncState] = useState<PalmanacSheetSyncState>({
    status: 'idle',
    lastSyncedAt: null,
    syncedFormsCount: PALMON_DATA.filter((p) => p.verificationStatus !== 'Sample Content').length,
    errorMessage: null,
  });
  const [titlesSyncState, setTitlesSyncState] = useState<TitlesSheetSyncState>({
    status: 'idle',
    lastSyncedAt: null,
    syncedTitlesCount: TITLES_DATA.length,
    errorMessage: null,
  });
  const [traitsSyncState, setTraitsSyncState] = useState<TraitsSheetSyncState>({
    status: 'idle',
    lastSyncedAt: null,
    syncedTraitsCount: SHEET_TRAITS_DATA.length,
    errorMessage: null,
  });

  const refreshPalmanacFromSheet = useCallback(async (overrideRows?: string[][]): Promise<number> => {
    setSheetSyncState((prev) => ({ ...prev, status: 'syncing', errorMessage: null }));
    try {
      const rows = overrideRows ?? (await fetchPublicPalmanacSheetRows());
      const merged = mergePalmanacFromSheetRows(rows, PALMON_DATA);
      const count = merged.filter((p) => p.verificationStatus !== 'Sample Content').length;
      setPalmon(merged);
      setSheetSyncState({
        status: 'synced',
        lastSyncedAt: new Date().toISOString(),
        syncedFormsCount: count,
        errorMessage: null,
      });
      return count;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sync connected Google Sheet.';
      setSheetSyncState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: message,
      }));
      throw err;
    }
  }, []);

  const refreshTitlesFromSheet = useCallback(async (overrideRows?: string[][]): Promise<number> => {
    setTitlesSyncState((prev) => ({ ...prev, status: 'syncing', errorMessage: null }));
    try {
      const rows = overrideRows ?? (await fetchPublicTitlesSheetRows());
      const parsed = parseTitlesFromSheetRows(rows);
      if (parsed.length === 0) {
        throw new Error('No valid title rows found in the titles tab.');
      }
      setTitles(parsed);
      setTitlesSyncState({
        status: 'synced',
        lastSyncedAt: new Date().toISOString(),
        syncedTitlesCount: parsed.length,
        errorMessage: null,
      });
      return parsed.length;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sync titles Google Sheet.';
      setTitlesSyncState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: message,
      }));
      throw err;
    }
  }, []);

  const refreshTraitsFromSheet = useCallback(async (overrideRows?: string[][]): Promise<number> => {
    setTraitsSyncState((prev) => ({ ...prev, status: 'syncing', errorMessage: null }));
    try {
      const rows = overrideRows ?? (await fetchPublicTraitsSheetData());
      const parsed = parseTraitsFromSheetRows(rows);
      if (parsed.length === 0) {
        throw new Error('No valid trait rows found in the traits tab.');
      }
      setTraits(parsed);
      setTraitsSheetRowsCount(parsed.length);
      setTraitsSyncState({
        status: 'synced',
        lastSyncedAt: new Date().toISOString(),
        syncedTraitsCount: parsed.length,
        errorMessage: null,
      });
      return parsed.length;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sync traits Google Sheet.';
      setTraitsSyncState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: message,
      }));
      throw err;
    }
  }, []);

  useEffect(() => {
    void refreshPalmanacFromSheet().catch(() => {
      // Keep bundled Palmanac fallback silently if offline or network blocked
    });
    void refreshTitlesFromSheet().catch(() => {
      // Keep bundled Titles fallback silently if offline or network blocked
    });
    void refreshTraitsFromSheet().catch(() => {
      // Keep bundled Traits fallback silently if offline or network blocked
    });
  }, [refreshPalmanacFromSheet, refreshTitlesFromSheet, refreshTraitsFromSheet]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [preferences]);

  const value = useMemo<KnowledgeContextValue>(
    () => ({
      guides: ALL_GUIDES,
      seasons: SEASONS_DATA,
      palmon,
      traits,
      combatTopics: COMBAT_TOPICS,
      buildings: BUILDINGS_AND_CAMP_DATA,
      powerCategories: POWER_CATEGORIES_DATA,
      resources: RESOURCES_DATA,
      titles,
      explorerTopics: EXPLORER_TOPICS,
      events: [...EVENTS_DATA, ...(preferences.communityEvents || [])],
      activities: ACTIVITIES_DATA,
      sheetSyncState,
      titlesSyncState,
      traitsSyncState,
      traitsSheetRowsCount,
      refreshPalmanacFromSheet,
      refreshTitlesFromSheet,
      refreshTraitsFromSheet,
      preferences,

      setSeason: (currentSeason) => setPreferences((p) => ({ ...p, currentSeason })),
      setSpendingProfile: (spendingProfile) => setPreferences((p) => ({ ...p, spendingProfile })),
      setThemeMode: (themeMode) => setPreferences((p) => ({ ...p, themeMode })),

      toggleBookmarkGuide: (guideId) =>
        setPreferences((p) => {
          const exists = p.bookmarkedGuideIds.includes(guideId);
          return {
            ...p,
            bookmarkedGuideIds: exists
              ? p.bookmarkedGuideIds.filter((id) => id !== guideId)
              : [guideId, ...p.bookmarkedGuideIds],
          };
        }),

      clearAllBookmarks: () =>
        setPreferences((p) => ({ ...p, bookmarkedGuideIds: [] })),

      recordGuideViewed: (guideId) =>
        setPreferences((p) => ({
          ...p,
          recentlyViewedGuideIds: [
            guideId,
            ...p.recentlyViewedGuideIds.filter((id) => id !== guideId),
          ].slice(0, 10),
        })),

      toggleSavePalmon: (palmonId) =>
        setPreferences((p) => {
          const exists = p.savedPalmonIds.includes(palmonId);
          return {
            ...p,
            savedPalmonIds: exists
              ? p.savedPalmonIds.filter((id) => id !== palmonId)
              : [palmonId, ...p.savedPalmonIds],
          };
        }),

      toggleOwnedPalmon: (palmonId) =>
        setPreferences((p) => {
          const current = p.ownedPalmonIds || [];
          const exists = current.includes(palmonId);
          return {
            ...p,
            ownedPalmonIds: exists
              ? current.filter((id) => id !== palmonId)
              : [palmonId, ...current],
          };
        }),

      toggleOwnedTrait: (traitId) =>
        setPreferences((p) => {
          const current = p.ownedTraitIds || [];
          const exists = current.includes(traitId);
          return {
            ...p,
            ownedTraitIds: exists
              ? current.filter((id) => id !== traitId)
              : [traitId, ...current],
          };
        }),

      toggleTraitInheritPalmon: (traitId, palmonId) =>
        setPreferences((p) => {
          const currentMap = p.traitInheritPalmonMap || {};
          const currentList = currentMap[traitId] || [];
          const exists = currentList.includes(palmonId);
          const nextList = exists
            ? currentList.filter((id) => id !== palmonId)
            : [...currentList, palmonId];
          return {
            ...p,
            traitInheritPalmonMap: {
              ...currentMap,
              [traitId]: nextList,
            },
          };
        }),

      setGuideNote: (guideId, note) =>
        setPreferences((p) => ({
          ...p,
          guideNotes: { ...p.guideNotes, [guideId]: note },
        })),

      addSearchHistory: (term) => {
        const clean = term.trim();
        if (!clean) return;
        setPreferences((p) => ({
          ...p,
          searchHistory: [
            clean,
            ...p.searchHistory.filter((x) => x.toLowerCase() !== clean.toLowerCase()),
          ].slice(0, 8),
        }));
      },

      clearSearchHistory: () =>
        setPreferences((p) => ({ ...p, searchHistory: [] })),

      toggleChecklistTask: (taskId) =>
        setPreferences((p) => ({
          ...p,
          dailyChecklist: p.dailyChecklist.map((t) =>
            t.id === taskId ? { ...t, completed: !t.completed } : t
          ),
        })),

      addChecklistTask: (title, cadence, category) =>
        setPreferences((p) => ({
          ...p,
          dailyChecklist: [
            ...p.dailyChecklist,
            {
              id: generateId('chk'),
              title: title.trim(),
              cadence,
              category,
              completed: false,
              isCustom: true,
            },
          ],
        })),

      removeChecklistTask: (taskId) =>
        setPreferences((p) => ({
          ...p,
          dailyChecklist: p.dailyChecklist.filter((t) => t.id !== taskId),
        })),

      resetChecklistCadence: (cadence) =>
        setPreferences((p) => ({
          ...p,
          dailyChecklist: p.dailyChecklist.map((t) =>
            t.cadence === cadence ? { ...t, completed: false } : t
          ),
        })),

      updatePlannerSettings: (patch) =>
        setPreferences((p) => ({
          ...p,
          plannerSettings: { ...p.plannerSettings, ...patch },
        })),

      toggleSeasonPrepItem: (itemId) =>
        setPreferences((p) => {
          const exists = p.seasonPrepCheckedIds.includes(itemId);
          return {
            ...p,
            seasonPrepCheckedIds: exists
              ? p.seasonPrepCheckedIds.filter((id) => id !== itemId)
              : [...p.seasonPrepCheckedIds, itemId],
          };
        }),

      setSquadSlot: (index, palmonId) =>
        setPreferences((p) => {
          const next = [...p.savedSquadSlots];
          next[index] = palmonId;
          return { ...p, savedSquadSlots: next };
        }),

      addCommunityEvent: (input) =>
        setPreferences((p) => {
          const nowMs = Date.now();
          const startMs = input.startDate ? Date.parse(input.startDate) : NaN;
          const endMs = input.endDate ? Date.parse(input.endDate) : NaN;
          const computedStatus =
            input.confirmationStatus === 'unconfirmed' || Number.isNaN(startMs)
              ? 'unconfirmed'
              : nowMs < startMs
                ? 'upcoming'
                : !Number.isNaN(endMs) && nowMs > endMs
                  ? 'ended'
                  : 'active';

          const nextEvent: GameEvent = {
            id: generateId('comm_evt'),
            name: input.name.trim(),
            eventType: input.eventType.trim() || 'Community Schedule',
            startDate: input.startDate,
            endDate: input.endDate,
            timezone: input.timezone,
            status: computedStatus,
            confirmationStatus: input.confirmationStatus,
            isCommunityAdded: true,
            source: input.source.trim() || 'Community Submission',
            sourceUrl: input.sourceUrl?.trim() || undefined,
            overview: input.overview.trim(),
            howItWorks: 'Community-added event schedule. Verify exact rules and timers in-game.',
            freeRewards: ['Verify rewards in-game'],
            premiumRewards: ['Verify rewards in-game'],
            milestones: [],
            dailyTasks: [],
            f2pStrategy: 'Verify event mechanics and spending value in-game before committing reserves.',
            lowSpenderStrategy: 'Check bundle value against server cycle timing.',
            p2wStrategy: 'Coordinate alliance push windows in your server timezone.',
            tips: ['Community-submitted schedule — always confirm exact server timing in-game.'],
            relatedGuideIds: [],
            verificationStatus:
              input.confirmationStatus === 'confirmed' ? 'Verified Community' : 'Unverified',
          };

          return {
            ...p,
            communityEvents: [nextEvent, ...(p.communityEvents || [])],
          };
        }),

      removeCommunityEvent: (eventId) =>
        setPreferences((p) => ({
          ...p,
          communityEvents: (p.communityEvents || []).filter((ev) => ev.id !== eventId),
        })),
    }),
    [
      palmon,
      traits,
      titles,
      sheetSyncState,
      titlesSyncState,
      traitsSyncState,
      traitsSheetRowsCount,
      refreshPalmanacFromSheet,
      refreshTitlesFromSheet,
      refreshTraitsFromSheet,
      preferences,
    ]
  );

  return <CompanionContext.Provider value={value}>{children}</CompanionContext.Provider>;
};

export function useCompanion() {
  const ctx = useContext(CompanionContext);
  if (!ctx) throw new Error('useCompanion must be used within CompanionProvider');
  return ctx;
}
