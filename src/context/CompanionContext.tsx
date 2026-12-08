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

const PREFS_STORAGE_KEY = 'palmon_hub_local_prefs_v1';

const DEFAULT_PREFERENCES: LocalPreferences = {
  currentSeason: 'S1',
  spendingProfile: 'F2P',
  themeMode: 'dark-forest',
  bookmarkedGuideIds: [],
  recentlyViewedGuideIds: [],
  savedPalmonIds: [],
  ownedPalmonIds: [],
  guideNotes: {},
  searchHistory: ['F2P', 'Headquarters', 'Realm Title', 'Season 2'],
  dailyChecklist: DEFAULT_DAILY_CHECKLIST,
  seasonPrepCheckedIds: [],
  plannerSettings: {
    serverResetHourUtc: 0,
    serverResetMinuteUtc: 0,
  },
  savedSquadSlots: [
    'palmon-sample-vanguard',
    'palmon-sample-striker',
    'palmon-sample-healer',
    'palmon-sample-disruptor',
    null,
  ],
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
      },
      dailyChecklist:
        Array.isArray(parsed.dailyChecklist) && parsed.dailyChecklist.length > 0
          ? parsed.dailyChecklist
          : DEFAULT_PREFERENCES.dailyChecklist,
      ownedPalmonIds: Array.isArray(parsed.ownedPalmonIds) ? parsed.ownedPalmonIds : [],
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

interface KnowledgeContextValue {
  // Static structured content from src/content/ + live-synced Palmanac sheet
  guides: Guide[];
  seasons: SeasonData[];
  palmon: PalmonEntry[];
  combatTopics: CombatTopicEntry[];
  buildings: BuildingEntry[];
  powerCategories: PowerCategoryEntry[];
  resources: ResourceEntry[];
  titles: TitleEntry[];
  explorerTopics: ExplorerTopicEntry[];
  events: GameEvent[];
  activities: ActivityGuideEntry[];
  sheetSyncState: PalmanacSheetSyncState;
  refreshPalmanacFromSheet: (overrideRows?: string[][]) => Promise<number>;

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
}

const CompanionContext = createContext<KnowledgeContextValue | null>(null);

export const CompanionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<LocalPreferences>(loadPreferences);
  const [palmon, setPalmon] = useState<PalmonEntry[]>(PALMON_DATA);
  const [sheetSyncState, setSheetSyncState] = useState<PalmanacSheetSyncState>({
    status: 'idle',
    lastSyncedAt: null,
    syncedFormsCount: PALMON_DATA.filter((p) => p.verificationStatus !== 'Sample Content').length,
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

  useEffect(() => {
    void refreshPalmanacFromSheet().catch(() => {
      // Keep bundled Palmanac fallback silently if offline or network blocked
    });
  }, [refreshPalmanacFromSheet]);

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
      combatTopics: COMBAT_TOPICS,
      buildings: BUILDINGS_AND_CAMP_DATA,
      powerCategories: POWER_CATEGORIES_DATA,
      resources: RESOURCES_DATA,
      titles: TITLES_DATA,
      explorerTopics: EXPLORER_TOPICS,
      events: EVENTS_DATA,
      activities: ACTIVITIES_DATA,
      sheetSyncState,
      refreshPalmanacFromSheet,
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
    }),
    [palmon, sheetSyncState, refreshPalmanacFromSheet, preferences]
  );

  return <CompanionContext.Provider value={value}>{children}</CompanionContext.Provider>;
};

export function useCompanion() {
  const ctx = useContext(CompanionContext);
  if (!ctx) throw new Error('useCompanion must be used within CompanionProvider');
  return ctx;
}
