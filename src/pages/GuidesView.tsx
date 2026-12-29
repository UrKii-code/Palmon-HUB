import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  Compass,
  Map,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import {
  DifficultyLevel,
  GuideCategory,
  GuideType,
  NavRoute,
  SeasonFilter,
  SeasonId,
} from '../types/companion';
import { GuideCard } from '../components/guides/GuideCard';
import { SeasonsView } from './SeasonsView';
import { CampPowerView } from './CampPowerView';
import { ExplorerView } from './ExplorerView';
import { cn } from '../lib/utils';

export type GuidesSectionTab = 'library' | 'seasons' | 'camp-power' | 'explorer';

interface GuidesViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
  initialSection?: GuidesSectionTab;
  initialCategory?: 'All' | GuideCategory;
  initialSeason?: SeasonId;
  initialTitleId?: string | null;
}

const GUIDE_SECTION_TABS: Array<{
  id: GuidesSectionTab;
  route: NavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'library', route: 'guides', label: 'Guide Library', icon: BookOpen },
  { id: 'seasons', route: 'seasons', label: 'Season Guides', icon: Compass },
  { id: 'camp-power', route: 'camp-power', label: 'Camp & Power', icon: Building2 },
  { id: 'explorer', route: 'explorer', label: 'Explorer & Titles', icon: Map },
];

const CATEGORIES: Array<'All' | GuideCategory> = [
  'All',
  'Beginner',
  'Camp',
  'Power',
  'Buildings',
  'Resources',
  'Palmon',
  'Combat',
  'PvP',
  'PvE',
  'Bosses',
  'Teams',
  'Elements',
  'Traits',
  'Seasons',
  'Explorer',
  'Titles',
  'Events',
  'Guild',
  'Advanced',
  'Tips & Tricks',
];

const GUIDE_TYPES: Array<'All' | GuideType> = [
  'All',
  'Walkthrough',
  'Image Infographic',
  'Reference Table',
  'Strategy Breakdown',
  'Checklist',
];

export const GuidesView: React.FC<GuidesViewProps> = ({
  onNavigate,
  initialSection = 'library',
  initialCategory = 'All',
  initialSeason,
  initialTitleId,
}) => {
  const { guides, palmon, buildings, events, titles } = useCompanion();

  const [activeTab, setActiveTab] = useState<GuidesSectionTab>(initialSection);
  const [query, setQuery] = useState('');
  const [season, setSeason] = useState<SeasonFilter>('All');
  const [category, setCategory] = useState<'All' | GuideCategory>(initialCategory);
  const [difficulty, setDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [guideType, setGuideType] = useState<'All' | GuideType>('All');
  const [sortBy, setSortBy] = useState<'updated' | 'title'>('updated');
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    setActiveTab(initialSection);
  }, [initialSection]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return guides
      .filter((g) => {
        if (season !== 'All' && g.season !== 'All' && g.season !== season) return false;
        if (category !== 'All' && g.category !== category) return false;
        if (difficulty !== 'All' && g.difficulty !== difficulty) return false;
        if (guideType !== 'All' && g.guideType !== guideType) return false;

        if (!q) return true;

        const sectionText = g.sections
          .map((sec) =>
            `${sec.heading} ${sec.blocks
              .map((b) =>
                b.type === 'paragraph'
                  ? b.text
                  : b.type === 'list'
                    ? b.items.join(' ')
                    : b.type === 'callout'
                      ? `${b.title} ${b.text}`
                      : `${b.caption || ''} ${b.headers.join(' ')} ${b.rows.flat().join(' ')}`
              )
              .join(' ')}`
          )
          .join(' ');
        const linkedNames = [
          ...g.linkedPalmonIds.map((id) => palmon.find((p) => p.id === id)?.name || ''),
          ...g.linkedBuildingIds.map((id) => buildings.find((b) => b.id === id)?.name || ''),
          ...g.linkedEventIds.map((id) => events.find((e) => e.id === id)?.name || ''),
          ...g.linkedTitleIds.map((id) => titles.find((t) => t.id === id)?.name || ''),
        ].join(' ');
        const transcripts = g.images.map((im) => `${im.caption} ${im.transcription}`).join(' ');

        const haystack = [
          g.title,
          g.description,
          g.summary,
          g.category,
          g.season,
          g.keywords.join(' '),
          sectionText,
          linkedNames,
          transcripts,
        ]
          .join(' ')
          .toLowerCase();

        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [
    guides,
    palmon,
    buildings,
    events,
    titles,
    query,
    season,
    category,
    difficulty,
    guideType,
    sortBy,
  ]);

  const clearFilters = () => {
    setQuery('');
    setSeason('All');
    setCategory('All');
    setDifficulty('All');
    setGuideType('All');
    setSortBy('updated');
  };

  return (
    <div className="space-y-6">
      {/* Guides Sub-Navigation Bar */}
      <div
        role="tablist"
        aria-label="Guides sections"
        className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#343E37] bg-[#191F1B] p-1.5"
      >
        {GUIDE_SECTION_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveTab(tab.id);
                onNavigate(tab.route);
              }}
              className={cn(
                'min-h-[40px] inline-flex items-center gap-2 rounded-xl px-3.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap',
                isActive
                  ? 'bg-[#202923] text-[#78E39B] border border-[#343E37]'
                  : 'text-[#A6B0A8] hover:text-[#F5F7F5] border border-transparent'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'seasons' && (
        <SeasonsView onNavigate={onNavigate} initialSeason={initialSeason} />
      )}

      {activeTab === 'camp-power' && <CampPowerView onNavigate={onNavigate} />}

      {activeTab === 'explorer' && (
        <ExplorerView onNavigate={onNavigate} initialTitleId={initialTitleId} />
      )}

      {activeTab === 'library' && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
                Global Guide Library
              </h2>
              <p className="mt-1 text-sm text-[#A6B0A8]">
                Filter by season, category, difficulty, or search across guide text and transcribed
                images.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#191F1B] px-3.5 text-xs font-medium text-[#F5F7F5] hover:bg-[#202923] self-start sm:self-auto"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#78E39B]" />
              <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
            </button>
          </div>

          {/* Search & Multi-Filters */}
          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6B0A8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, guide text, Palmon, buildings, titles, or image transcriptions..."
              className="w-full min-h-[44px] rounded-xl border border-[#343E37] bg-[#111512] pl-10 pr-4 text-sm text-[#F5F7F5] placeholder-[#A6B0A8]/70 focus:border-[#78E39B] focus:outline-none"
            />
          </div>

          <select
            aria-label="Sort guides"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'updated' | 'title')}
            className="min-h-[44px] rounded-xl border border-[#343E37] bg-[#111512] px-3.5 text-sm text-[#F5F7F5]"
          >
            <option value="updated">Sort: Last Updated</option>
            <option value="title">Sort: Title A–Z</option>
          </select>
        </div>

        {showFilters && (
          <div className="space-y-3 pt-2 border-t border-[#343E37]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#A6B0A8] mb-1">Season</label>
                <div className="grid grid-cols-4 gap-1 rounded-xl border border-[#343E37] bg-[#111512] p-1">
                  {(['All', 'S1', 'S2', 'S3'] as SeasonFilter[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSeason(s)}
                      className={cn(
                        'py-1.5 rounded-lg text-xs font-medium transition-colors',
                        season === s
                          ? 'bg-[#202923] text-[#78E39B]'
                          : 'text-[#A6B0A8] hover:text-[#F5F7F5]'
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#A6B0A8] mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'All' | DifficultyLevel)}
                  className="w-full min-h-[38px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
                >
                  <option value="All">All Difficulties</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#A6B0A8] mb-1">Guide Type</label>
                <select
                  value={guideType}
                  onChange={(e) => setGuideType(e.target.value as 'All' | GuideType)}
                  className="w-full min-h-[38px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
                >
                  {GUIDE_TYPES.map((gt) => (
                    <option key={gt} value={gt}>
                      {gt === 'All' ? 'All Guide Types' : gt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border',
                    category === cat
                      ? 'bg-[#78E39B] text-[#111512] border-[#78E39B]'
                      : 'bg-[#111512] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Result Count */}
      <div className="flex items-center justify-between text-xs text-[#A6B0A8]">
        <span className="tabular-nums">
          Showing {filtered.length} {filtered.length === 1 ? 'guide' : 'guides'}
        </span>
        {(query ||
          season !== 'All' ||
          category !== 'All' ||
          difficulty !== 'All' ||
          guideType !== 'All') && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 text-[#78E39B] hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-10 text-center">
          <p className="text-base font-semibold text-[#F5F7F5]">No guides match your search</p>
          <p className="mt-1.5 text-sm text-[#A6B0A8]">
            Try clearing filters or search for broader keywords like F2P, Camp, or Season.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 min-h-[40px] rounded-xl bg-[#202923] border border-[#343E37] px-4 text-xs font-semibold text-[#78E39B]"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((g) => (
            <GuideCard key={g.id} guide={g} onSelect={(id) => onNavigate('guide-detail', id)} />
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
};
