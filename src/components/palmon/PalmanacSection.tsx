import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  Bookmark,
  Scale,
  ArrowUpDown,
  RotateCcw,
  ImageOff,
} from 'lucide-react';
import {
  PalmonElement,
  PalmonEntry,
  PalmonEvolutionStage,
  PalmonRarity,
  PalmonRole,
  SeasonFilter,
} from '../../types/companion';
import {
  PalmonElementIcon,
  getElementBackdropGradient,
  getEvolutionStageLabel,
  getPalmonImageUrl,
  getRarityBadgeStyle,
} from './PalmonElementIcon';
import { cn, getVerificationTextTone } from '../../lib/utils';

interface PalmanacSectionProps {
  palmon: PalmonEntry[];
  savedPalmonIds: string[];
  ownedPalmonIds?: string[];
  compareIds?: string[];
  initialQuery?: string;
  onSelectPalmon: (unit: PalmonEntry) => void;
  onToggleSave: (id: string) => void;
  onToggleOwned?: (id: string) => void;
  onToggleCompare?: (id: string) => void;
  onClearCompare?: () => void;
}

type RarityFilter = 'All' | 'Mythic' | 'UR' | 'SSR' | 'SR';
type EvolutionFilter = 'All' | 'Unevolved' | 'Evolution' | 'Mega Evolution';
type SuitabilityFilter = 'All' | 'Recommended' | 'Situational' | 'Unverified';
type SortOption = 'name-asc' | 'name-desc' | 'rarity' | 'season';

const RARITY_FILTERS: RarityFilter[] = ['All', 'Mythic', 'UR', 'SSR', 'SR'];
const EVOLUTION_FILTERS: EvolutionFilter[] = [
  'All',
  'Unevolved',
  'Evolution',
  'Mega Evolution',
];

const CORE_ELEMENTS: PalmonElement[] = [
  'Nature',
  'Fire',
  'Water',
  'Earth',
  'Electric',
  'Dark',
  'Light',
];

const ROLES: Array<'All' | PalmonRole> = [
  'All',
  'Tank',
  'DPS',
  'Support',
  'Control',
  'Gatherer',
  'Hybrid',
  'Unknown',
];

const RARITY_RANK_ORDER: Record<PalmonRarity, number> = {
  Mythic: 1,
  UR: 2,
  SSR: 3,
  SR: 4,
  Legendary: 5,
  Epic: 6,
  Rare: 7,
  Common: 8,
  Unverified: 9,
};

const SEASON_SORT_ORDER: Record<string, number> = {
  S1: 1,
  S2: 2,
  S3: 3,
};

function getEffectiveEvolutionStage(unit: PalmonEntry): PalmonEvolutionStage {
  return unit.evolutionStage || 'Unknown';
}

interface PalmanacCardProps {
  unit: PalmonEntry;
  isSaved: boolean;
  onSelect: (unit: PalmonEntry) => void;
  onToggleSave: (id: string) => void;
}

const PalmanacCard: React.FC<PalmanacCardProps> = React.memo(
  ({ unit, isSaved, onSelect, onToggleSave }) => {
    const [imgError, setImgError] = useState(false);
    const imageUrl = getPalmonImageUrl(unit);
    const rarityStyle = getRarityBadgeStyle(unit.rarity);
    const evolutionStage = getEffectiveEvolutionStage(unit);
    const seasonsLabel = unit.seasons.length > 0 ? unit.seasons.join(' · ') : 'Season unverified';

    return (
      <article className="group relative h-full rounded-2xl border border-[#343E37] bg-[#202923] overflow-hidden flex flex-col transition-[border-color,transform] duration-150 hover:border-[#78E39B]/55 hover:-translate-y-0.5">
        {/* Favorite button as sibling (valid HTML, 44px touch target) */}
        <button
          type="button"
          onClick={() => onToggleSave(unit.id)}
          aria-label={isSaved ? `Remove ${unit.name} from favorites` : `Favorite ${unit.name}`}
          aria-pressed={isSaved}
          title={isSaved ? 'Favorited' : 'Save to favorites'}
          className={cn(
            'absolute top-2 right-2 z-10 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors',
            isSaved
              ? 'border-[#F5C76B] bg-[#111512]/90 text-[#F5C76B]'
              : 'border-[#343E37] bg-[#111512]/80 text-[#A6B0A8] hover:text-[#F5F7F5] hover:border-[#78E39B]/50'
          )}
        >
          <Bookmark className={cn('h-4 w-4', isSaved && 'fill-current')} aria-hidden="true" />
        </button>

        {/* Main clickable card surface */}
        <button
          type="button"
          onClick={() => onSelect(unit)}
          aria-label={`Open ${unit.name} details`}
          className="flex-1 flex flex-col text-left focus-visible:outline-none"
        >
          {/* Artwork frame */}
          <div
            className={cn(
              'relative w-full aspect-[4/3] border-b border-[#343E37] overflow-hidden bg-gradient-to-br flex items-center justify-center',
              getElementBackdropGradient(unit.element)
            )}
          >
            {imageUrl && !imgError ? (
              <img
                src={imageUrl}
                alt={unit.name}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-1.5 px-3 text-center">
                <div className="h-12 w-12 rounded-2xl border border-[#343E37] bg-[#111512]/70 flex items-center justify-center">
                  <PalmonElementIcon element={unit.element} className="h-6 w-6" />
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] text-[#A6B0A8]/85">
                  <ImageOff className="h-3 w-3" aria-hidden="true" />
                  <span>Artwork pending</span>
                </span>
              </div>
            )}

            {/* Rarity indicator */}
            <span
              className={cn(
                'absolute top-2.5 left-2.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide',
                rarityStyle.bg,
                rarityStyle.border,
                rarityStyle.text
              )}
            >
              {unit.rarity}
            </span>
          </div>

          {/* Card body */}
          <div className="flex-1 w-full p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
            <div className="space-y-1.5">
              <h3 className="font-display text-sm sm:text-base font-semibold text-[#F5F7F5] group-hover:text-[#78E39B] transition-colors line-clamp-2 leading-snug">
                {unit.name}
              </h3>

              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#A6B0A8]">
                <span
                  className="inline-flex items-center gap-1 font-medium text-[#F5F7F5]"
                  title={`Element: ${unit.element}`}
                >
                  <PalmonElementIcon element={unit.element} />
                  <span>{unit.element}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{getEvolutionStageLabel(evolutionStage)}</span>
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#343E37] flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-[#A6B0A8] tabular-nums">
              <span className="truncate">
                {seasonsLabel} · {unit.role}
              </span>
              <span className={cn('shrink-0', getVerificationTextTone(unit.verificationStatus))}>
                {unit.verificationStatus}
              </span>
            </div>
          </div>
        </button>
      </article>
    );
  }
);

PalmanacCard.displayName = 'PalmanacCard';

export const PalmanacSection: React.FC<PalmanacSectionProps> = ({
  palmon,
  savedPalmonIds,
  compareIds = [],
  initialQuery = '',
  onSelectPalmon,
  onToggleSave,
  onClearCompare,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [rarity, setRarity] = useState<RarityFilter>('All');
  const [evolution, setEvolution] = useState<EvolutionFilter>('All');
  const [element, setElement] = useState<'All' | PalmonElement>('All');
  const [role, setRole] = useState<'All' | PalmonRole>('All');
  const [season, setSeason] = useState<SeasonFilter>('All');
  const [pvpFilter, setPvpFilter] = useState<SuitabilityFilter>('All');
  const [pveFilter, setPveFilter] = useState<SuitabilityFilter>('All');
  const [bossFilter, setBossFilter] = useState<SuitabilityFilter>('All');
  const [campFilter, setCampFilter] = useState<SuitabilityFilter>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  // Rarity counts computed strictly from actual database entries
  const rarityCounts = useMemo(() => {
    const counts: Record<RarityFilter, number> = {
      All: palmon.length,
      Mythic: 0,
      UR: 0,
      SSR: 0,
      SR: 0,
    };
    palmon.forEach((p) => {
      if (p.rarity === 'Mythic' || p.rarity === 'UR' || p.rarity === 'SSR' || p.rarity === 'SR') {
        counts[p.rarity] += 1;
      }
    });
    return counts;
  }, [palmon]);

  // Evolution counts computed strictly from actual database entries
  const evolutionCounts = useMemo(() => {
    const counts: Record<EvolutionFilter, number> = {
      All: palmon.length,
      Unevolved: 0,
      Evolution: 0,
      'Mega Evolution': 0,
    };
    palmon.forEach((p) => {
      if (
        p.evolutionStage === 'Unevolved' ||
        p.evolutionStage === 'Evolution' ||
        p.evolutionStage === 'Mega Evolution'
      ) {
        counts[p.evolutionStage] += 1;
      }
    });
    return counts;
  }, [palmon]);

  const filteredAndSortedPalmon = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = palmon.filter((p) => {
      if (rarity !== 'All' && p.rarity !== rarity) return false;
      if (evolution !== 'All' && getEffectiveEvolutionStage(p) !== evolution) return false;
      if (element !== 'All' && p.element !== element) return false;

      if (role !== 'All') {
        const unitRoles = p.roles && p.roles.length > 0 ? p.roles : [p.role];
        if (!unitRoles.includes(role)) return false;
      }

      if (season !== 'All' && !p.seasons.includes(season)) return false;

      if (pvpFilter !== 'All' && (p.suitability?.pvp || 'Unverified') !== pvpFilter) return false;
      if (pveFilter !== 'All' && (p.suitability?.pve || 'Unverified') !== pveFilter) return false;
      if (bossFilter !== 'All' && (p.suitability?.boss || 'Unverified') !== bossFilter) return false;
      if (campFilter !== 'All' && (p.suitability?.camp || 'Unverified') !== campFilter) return false;

      if (favoritesOnly && !savedPalmonIds.includes(p.id)) return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.element.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'rarity': {
          const diff =
            (RARITY_RANK_ORDER[a.rarity] ?? 99) - (RARITY_RANK_ORDER[b.rarity] ?? 99);
          return diff !== 0 ? diff : a.name.localeCompare(b.name);
        }
        case 'season': {
          const minA = Math.min(...(a.seasons.map((s) => SEASON_SORT_ORDER[s] ?? 99).concat(99)));
          const minB = Math.min(...(b.seasons.map((s) => SEASON_SORT_ORDER[s] ?? 99).concat(99)));
          return minA !== minB ? minA - minB : a.name.localeCompare(b.name);
        }
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return sorted;
  }, [
    palmon,
    query,
    rarity,
    evolution,
    element,
    role,
    season,
    pvpFilter,
    pveFilter,
    bossFilter,
    campFilter,
    favoritesOnly,
    savedPalmonIds,
    sortBy,
  ]);

  const hasActiveFilters =
    query.trim() !== '' ||
    rarity !== 'All' ||
    evolution !== 'All' ||
    element !== 'All' ||
    role !== 'All' ||
    season !== 'All' ||
    pvpFilter !== 'All' ||
    pveFilter !== 'All' ||
    bossFilter !== 'All' ||
    campFilter !== 'All' ||
    favoritesOnly ||
    sortBy !== 'name-asc';

  const resetAllFilters = () => {
    setQuery('');
    setRarity('All');
    setEvolution('All');
    setElement('All');
    setRole('All');
    setSeason('All');
    setPvpFilter('All');
    setPveFilter('All');
    setBossFilter('All');
    setCampFilter('All');
    setFavoritesOnly(false);
    setSortBy('name-asc');
  };

  const comparedPalmon = compareIds
    .map((id) => palmon.find((p) => p.id === id))
    .filter((p): p is PalmonEntry => Boolean(p));

  const getRarityFilterActiveClass = (r: RarityFilter) => {
    switch (r) {
      case 'Mythic':
        return 'border-[#F5C76B] bg-[#F5C76B]/15 text-[#F5C76B]';
      case 'UR':
        return 'border-rose-400/70 bg-rose-400/15 text-rose-300';
      case 'SSR':
        return 'border-[#9DB8FF] bg-[#9DB8FF]/15 text-[#9DB8FF]';
      case 'SR':
        return 'border-[#78E39B] bg-[#78E39B]/15 text-[#78E39B]';
      default:
        return 'border-[#78E39B] bg-[#202923] text-[#78E39B]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Search, Filters & Sorting */}
      <section
        aria-label="Palmanac search and filters"
        className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 sm:p-5 space-y-4"
      >
        {/* Top Row: Search + Sort + Reset */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-6">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6B0A8]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Palmon by name..."
              aria-label="Search Palmon by name"
              className="w-full min-h-[44px] rounded-xl border border-[#343E37] bg-[#111512] pl-10 pr-10 text-sm text-[#F5F7F5] placeholder-[#A6B0A8]/70 focus:border-[#78E39B] focus:outline-none"
            />
            {query !== '' && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                title="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#A6B0A8] hover:text-[#F5F7F5]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-[#A6B0A8] shrink-0 hidden sm:block" aria-hidden="true" />
            <select
              aria-label="Sort Palmon"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full min-h-[44px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs font-medium text-[#F5F7F5]"
            >
              <option value="name-asc">Sort: Alphabetical A–Z</option>
              <option value="name-desc">Sort: Alphabetical Z–A</option>
              <option value="rarity">Sort: Rarity (Mythic → SR)</option>
              <option value="season">Sort: Season (S1 → S3)</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFavoritesOnly((prev) => !prev)}
              aria-pressed={favoritesOnly}
              className={cn(
                'flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
                favoritesOnly
                  ? 'border-[#F5C76B] bg-[#F5C76B]/15 text-[#F5C76B]'
                  : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
              )}
            >
              <Bookmark className={cn('h-3.5 w-3.5', favoritesOnly && 'fill-current')} aria-hidden="true" />
              <span className="tabular-nums">Favorites ({savedPalmonIds.length})</span>
            </button>

            <button
              type="button"
              onClick={resetAllFilters}
              disabled={!hasActiveFilters}
              aria-label="Reset all filters"
              className={cn(
                'min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
                hasActiveFilters
                  ? 'border-[#78E39B]/60 bg-[#202923] text-[#78E39B] hover:border-[#78E39B]'
                  : 'border-[#343E37] bg-[#111512] text-[#A6B0A8]/50 cursor-not-allowed'
              )}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Rarity Filters */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#A6B0A8]">Rarity</span>
            <span className="text-xs text-[#A6B0A8] tabular-nums">
              Showing {filteredAndSortedPalmon.length} of {palmon.length}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by rarity">
            {RARITY_FILTERS.map((r) => {
              const active = rarity === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRarity(r)}
                  aria-pressed={active}
                  className={cn(
                    'min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums',
                    active
                      ? getRarityFilterActiveClass(r)
                      : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
                  )}
                >
                  {r} ({rarityCounts[r]})
                </button>
              );
            })}
          </div>
        </div>

        {/* Evolution & Element Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
          {/* Evolution Categories */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#A6B0A8]">Evolution Category</span>
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter by evolution category"
            >
              {EVOLUTION_FILTERS.map((ev) => {
                const active = evolution === ev;
                return (
                  <button
                    key={ev}
                    type="button"
                    onClick={() => setEvolution(ev)}
                    aria-pressed={active}
                    className={cn(
                      'min-h-[40px] rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums',
                      active
                        ? 'border-[#9DB8FF] bg-[#9DB8FF]/15 text-[#9DB8FF]'
                        : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
                    )}
                  >
                    {ev} ({evolutionCounts[ev]})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Element Compact Icon Filters */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#A6B0A8]">Element</span>
              <span className="text-xs text-[#F5F7F5]">{element}</span>
            </div>
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter by element"
            >
              <button
                type="button"
                onClick={() => setElement('All')}
                aria-pressed={element === 'All'}
                aria-label="All elements"
                title="All elements"
                className={cn(
                  'min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
                  element === 'All'
                    ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                    : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
                )}
              >
                All
              </button>

              {CORE_ELEMENTS.map((el) => {
                const active = element === el;
                return (
                  <button
                    key={el}
                    type="button"
                    onClick={() => setElement(active ? 'All' : el)}
                    aria-pressed={active}
                    aria-label={`Filter by ${el} element`}
                    title={el}
                    className={cn(
                      'min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors shrink-0',
                      active
                        ? 'border-[#78E39B] bg-[#202923]'
                        : 'border-[#343E37] bg-[#111512] hover:border-[#78E39B]/40'
                    )}
                  >
                    <PalmonElementIcon element={el} className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Toggle for Supported Secondary Filters (Role, Season, Mode Suitability) */}
        <div className="pt-2 border-t border-[#343E37] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowMoreFilters((s) => !s)}
            aria-expanded={showMoreFilters}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#111512] px-3.5 text-xs font-semibold text-[#F5F7F5] hover:bg-[#202923] transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#78E39B]" aria-hidden="true" />
            <span>
              {showMoreFilters
                ? 'Hide Role, Season & Mode Filters'
                : 'Role, Season & Mode Suitability Filters'}
            </span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-semibold text-[#78E39B] hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {showMoreFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            <div>
              <label htmlFor="palmanac-role-filter" className="block text-[11px] text-[#A6B0A8] mb-1">
                Role
              </label>
              <select
                id="palmanac-role-filter"
                value={role}
                onChange={(e) => setRole(e.target.value as 'All' | PalmonRole)}
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r === 'All' ? 'All Roles' : r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="palmanac-season-filter" className="block text-[11px] text-[#A6B0A8] mb-1">
                Season
              </label>
              <select
                id="palmanac-season-filter"
                value={season}
                onChange={(e) => setSeason(e.target.value as SeasonFilter)}
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
              >
                <option value="All">All Seasons</option>
                <option value="S1">Season 1 (S1)</option>
                <option value="S2">Season 2 (S2)</option>
                <option value="S3">Season 3 (S3)</option>
              </select>
            </div>

            <div>
              <label htmlFor="palmanac-pvp-filter" className="block text-[11px] text-[#A6B0A8] mb-1">
                PvP Suitability
              </label>
              <select
                id="palmanac-pvp-filter"
                value={pvpFilter}
                onChange={(e) => setPvpFilter(e.target.value as SuitabilityFilter)}
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
              >
                <option value="All">Any PvP</option>
                <option value="Recommended">Recommended</option>
                <option value="Situational">Situational</option>
                <option value="Unverified">Unverified</option>
              </select>
            </div>

            <div>
              <label htmlFor="palmanac-pve-filter" className="block text-[11px] text-[#A6B0A8] mb-1">
                PvE Suitability
              </label>
              <select
                id="palmanac-pve-filter"
                value={pveFilter}
                onChange={(e) => setPveFilter(e.target.value as SuitabilityFilter)}
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
              >
                <option value="All">Any PvE</option>
                <option value="Recommended">Recommended</option>
                <option value="Situational">Situational</option>
                <option value="Unverified">Unverified</option>
              </select>
            </div>

            <div>
              <label htmlFor="palmanac-boss-filter" className="block text-[11px] text-[#A6B0A8] mb-1">
                Boss Suitability
              </label>
              <select
                id="palmanac-boss-filter"
                value={bossFilter}
                onChange={(e) => setBossFilter(e.target.value as SuitabilityFilter)}
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
              >
                <option value="All">Any Boss</option>
                <option value="Recommended">Recommended</option>
                <option value="Situational">Situational</option>
                <option value="Unverified">Unverified</option>
              </select>
            </div>

            <div>
              <label htmlFor="palmanac-camp-filter" className="block text-[11px] text-[#A6B0A8] mb-1">
                Camp / Worker Suitability
              </label>
              <select
                id="palmanac-camp-filter"
                value={campFilter}
                onChange={(e) => setCampFilter(e.target.value as SuitabilityFilter)}
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
              >
                <option value="All">Any Camp / Worker</option>
                <option value="Recommended">Recommended</option>
                <option value="Situational">Situational</option>
                <option value="Unverified">Unverified</option>
              </select>
            </div>
          </div>
        )}
      </section>

      {/* Optional Comparison Tray (when units are added from Profile view) */}
      {comparedPalmon.length > 0 && onClearCompare && (
        <section className="rounded-2xl border border-[#78E39B]/40 bg-[#191F1B] p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-[#78E39B]" aria-hidden="true" />
              <h4 className="text-sm font-semibold text-[#F5F7F5] tabular-nums">
                Side-by-Side Comparison ({comparedPalmon.length}/3)
              </h4>
            </div>
            <button
              type="button"
              onClick={onClearCompare}
              className="text-xs font-medium text-[#A6B0A8] hover:text-[#F5F7F5]"
            >
              Clear Comparison
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#343E37] text-[#A6B0A8]">
                  <th className="py-2 pr-4 font-semibold">Attribute</th>
                  {comparedPalmon.map((cp) => (
                    <th key={cp.id} className="py-2 px-3 font-semibold text-[#F5F7F5] min-w-[160px]">
                      {cp.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#343E37]">
                <tr>
                  <td className="py-2 pr-4 text-[#A6B0A8]">Rarity · Element</td>
                  {comparedPalmon.map((cp) => (
                    <td key={cp.id} className="py-2 px-3 text-[#78E39B]">
                      {cp.rarity} · {cp.element}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-[#A6B0A8]">Evolution · Role</td>
                  {comparedPalmon.map((cp) => (
                    <td key={cp.id} className="py-2 px-3 text-[#9DB8FF]">
                      {getEvolutionStageLabel(cp.evolutionStage)} · {cp.role}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-[#A6B0A8]">Seasons</td>
                  {comparedPalmon.map((cp) => (
                    <td key={cp.id} className="py-2 px-3 text-[#F5C76B]">
                      {cp.seasons.join(', ')}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Responsive Card Grid or Empty State */}
      {filteredAndSortedPalmon.length === 0 ? (
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[#F5F7F5]">
            {query.trim()
              ? `No Palmon found matching "${query.trim()}"`
              : favoritesOnly && savedPalmonIds.length === 0
                ? 'No favorite Palmon saved yet'
                : 'No Palmon match the selected filters'}
          </p>
          <p className="text-xs text-[#A6B0A8] max-w-md mx-auto leading-relaxed">
            {favoritesOnly && savedPalmonIds.length === 0
              ? 'Tap the bookmark icon on any Palmon card or profile to save it in this browser.'
              : 'Try clearing your search or resetting rarity, evolution, element, and mode filters.'}
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#78E39B]/50 bg-[#202923] px-4 text-xs font-semibold text-[#78E39B] hover:border-[#78E39B]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset All Filters</span>
          </button>
        </div>
      ) : (
        <div
          aria-label="Palmon encyclopedia grid"
          className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          {filteredAndSortedPalmon.map((unit) => (
            <PalmanacCard
              key={unit.id}
              unit={unit}
              isSaved={savedPalmonIds.includes(unit.id)}
              onSelect={onSelectPalmon}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      )}
    </div>
  );
};
