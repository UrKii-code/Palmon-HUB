import React, { useMemo, useState } from 'react';
import {
  Building2,
  Zap,
  Package,
  Search,
  ArrowRight,
  Wrench,
  Info,
  X,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { BuildingEntry, GameStage, NavRoute, SeasonFilter } from '../types/companion';
import { GuideCard } from '../components/guides/GuideCard';
import { cn, getVerificationTextTone } from '../lib/utils';

interface CampPowerViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
}

const STAGES: Array<'All' | GameStage> = [
  'All',
  'Early Game',
  'Mid Game',
  'Late Game',
  'End Game',
];

const SUBCATEGORIES: Array<'All' | BuildingEntry['subcategory']> = [
  'All',
  'Headquarters',
  'Camp Progression',
  'Building Upgrades',
  'Upgrade Requirements',
  'Upgrade Costs',
  'Resource Requirements',
  'Technology',
  'Research',
  'Production',
  'Worker Traits',
  'Base Automation',
  'Camp Expansion',
  'Build Timer Optimization',
  'Resource Scaling',
];

export const CampPowerView: React.FC<CampPowerViewProps> = ({ onNavigate }) => {
  const { buildings, powerCategories, resources, guides } = useCompanion();

  const [tab, setTab] = useState<'camp' | 'power' | 'resources'>('camp');
  const [stageFilter, setStageFilter] = useState<'All' | GameStage>('All');
  const [seasonFilter, setSeasonFilter] = useState<SeasonFilter>('All');
  const [subFilter, setSubFilter] = useState<'All' | BuildingEntry['subcategory']>('All');
  const [query, setQuery] = useState('');

  const filteredBuildings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return buildings.filter((b) => {
      if (stageFilter !== 'All' && b.stage !== stageFilter) return false;
      if (seasonFilter !== 'All' && b.season !== 'All' && b.season !== seasonFilter) return false;
      if (subFilter !== 'All' && b.subcategory !== subFilter) return false;
      if (!q) return true;
      return `${b.name} ${b.subcategory} ${b.purpose} ${b.upgradePriority} ${b.requirementsNote}`
        .toLowerCase()
        .includes(q);
    });
  }, [buildings, stageFilter, seasonFilter, subFilter, query]);

  const filteredPower = useMemo(() => {
    const q = query.trim().toLowerCase();
    return powerCategories.filter((p) => {
      if (stageFilter !== 'All' && p.stage !== stageFilter) return false;
      if (!q) return true;
      return `${p.name} ${p.subcategory} ${p.description} ${p.f2pFocus}`.toLowerCase().includes(q);
    });
  }, [powerCategories, stageFilter, query]);

  const filteredResources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (!q) return true;
      return `${r.name} ${r.tier} ${r.sources} ${r.primaryUses} ${r.f2pSavingTip}`
        .toLowerCase()
        .includes(q);
    });
  }, [resources, query]);

  const campRelatedGuides = useMemo(
    () =>
      guides.filter((g) =>
        ['Camp', 'Power', 'Buildings', 'Resources'].includes(g.category)
      ),
    [guides]
  );

  const hasFilters =
    stageFilter !== 'All' || seasonFilter !== 'All' || subFilter !== 'All' || query.trim() !== '';

  const resetFilters = () => {
    setStageFilter('All');
    setSeasonFilter('All');
    setSubFilter('All');
    setQuery('');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
            Camp, Buildings &amp; Power Reference
          </h2>
          <p className="mt-1 text-sm text-[#A6B0A8]">
            HQ progression order, technology priorities, worker traits, resource saving habits, and
            power category breakdowns.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('tools')}
          className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#191F1B] px-3.5 text-xs font-semibold text-[#78E39B] hover:bg-[#202923] self-start sm:self-auto"
        >
          <Wrench className="h-3.5 w-3.5" />
          <span>Build Timer &amp; Power Tools</span>
        </button>
      </div>

      {/* Integrity Notice */}
      <div className="rounded-xl border border-[#9DB8FF]/30 bg-[#9DB8FF]/5 p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-[#9DB8FF] shrink-0 mt-0.5" />
        <p className="text-xs text-[#A6B0A8] leading-relaxed">
          Exact HQ upgrade resource costs and build timer formulas vary by server patch and account
          buffs. Unconfirmed tables are labeled <span className="text-[#F5F7F5]">Unverified</span>{' '}
          or <span className="text-[#F5F7F5]">Sample Content</span> rather than inventing numbers.
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Camp and Power sections"
          className="inline-flex rounded-xl border border-[#343E37] bg-[#191F1B] p-1 gap-1"
        >
          {[
            { id: 'camp', label: 'Camp & Buildings', icon: Building2 },
            { id: 'power', label: 'Power System', icon: Zap },
            { id: 'resources', label: 'Resources & Saving', icon: Package },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id as typeof tab)}
                className={cn(
                  'min-h-[38px] inline-flex items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap',
                  active
                    ? 'bg-[#202923] text-[#78E39B]'
                    : 'text-[#A6B0A8] hover:text-[#F5F7F5]'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#78E39B] hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6B0A8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter buildings, technology, worker traits, power categories, or resources..."
              className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] pl-10 pr-4 text-sm text-[#F5F7F5] placeholder-[#A6B0A8]/70 focus:border-[#78E39B] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by season"
            value={seasonFilter}
            onChange={(e) => setSeasonFilter(e.target.value as SeasonFilter)}
            className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
          >
            <option value="All">All Seasons</option>
            <option value="S1">Season 1</option>
            <option value="S2">Season 2</option>
            <option value="S3">Season 3</option>
          </select>
        </div>

        {tab !== 'resources' && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {STAGES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap',
                  stageFilter === st
                    ? 'bg-[#78E39B] text-[#111512] border-[#78E39B]'
                    : 'bg-[#111512] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                )}
              >
                {st}
              </button>
            ))}
          </div>
        )}

        {tab === 'camp' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {SUBCATEGORIES.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubFilter(sub)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0',
                  subFilter === sub
                    ? 'bg-[#202923] text-[#F5C76B] border-[#F5C76B]/50'
                    : 'bg-[#111512] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                )}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab Content */}
      {tab === 'camp' && (
        <section className="space-y-4">
          <p className="text-xs text-[#A6B0A8] tabular-nums">
            Showing {filteredBuildings.length} camp &amp; building topics
          </p>
          {filteredBuildings.length === 0 ? (
            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-8 text-center">
              <p className="text-sm font-semibold text-[#F5F7F5]">
                No camp topics match your current filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBuildings.map((b) => (
                <article
                  key={b.id}
                  className="rounded-2xl border border-[#343E37] bg-[#202923] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#78E39B] font-semibold">
                      {b.subcategory} · {b.stage}
                    </span>
                    <span className={getVerificationTextTone(b.verificationStatus)}>
                      {b.verificationStatus}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#F5F7F5]">{b.name}</h3>
                  <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">{b.purpose}</p>
                  <div className="pt-2 border-t border-[#343E37] space-y-1.5 text-xs">
                    <p className="text-[#F5F7F5]">
                      <span className="text-[#F5C76B] font-medium">Priority:</span>{' '}
                      {b.upgradePriority}
                    </p>
                    <p className="text-[#A6B0A8]">
                      <span className="text-[#9DB8FF] font-medium">Notes:</span>{' '}
                      {b.requirementsNote}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'power' && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredPower.map((p) => (
              <article
                key={p.id}
                className="rounded-2xl border border-[#343E37] bg-[#202923] p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#F5C76B]">
                    {p.subcategory} · {p.stage}
                  </span>
                  <span className={getVerificationTextTone(p.verificationStatus)}>
                    {p.verificationStatus}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#F5F7F5]">{p.name}</h3>
                <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">{p.description}</p>
                <p className="pt-2 border-t border-[#343E37] text-xs text-[#78E39B]">
                  F2P Focus: {p.f2pFocus}
                </p>
              </article>
            ))}
          </div>

          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#F5F7F5]">
                Track Your Own Power Breakdown Locally
              </h3>
              <p className="text-xs text-[#A6B0A8] mt-1">
                Enter your actual Building, Research, Palmon, and Squad numbers in Tools to sum
                your progression without guesswork.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-[#78E39B] px-4 text-xs font-semibold text-[#111512] shrink-0"
            >
              <span>Open Power Tracker</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {tab === 'resources' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResources.map((r) => (
            <article
              key={r.id}
              className="rounded-2xl border border-[#343E37] bg-[#202923] p-5 space-y-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#9DB8FF]">{r.tier} Tier</span>
                <span className={getVerificationTextTone(r.verificationStatus)}>
                  {r.verificationStatus}
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#F5F7F5]">{r.name}</h3>
              <div className="space-y-1.5 text-xs text-[#A6B0A8] leading-relaxed">
                <p>
                  <span className="text-[#F5F7F5] font-medium">Sources:</span> {r.sources}
                </p>
                <p>
                  <span className="text-[#F5F7F5] font-medium">Primary Uses:</span> {r.primaryUses}
                </p>
                <p className="text-[#78E39B]">
                  <span className="font-semibold">F2P Habit:</span> {r.f2pSavingTip}
                </p>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Linked Camp & Power Guides */}
      {campRelatedGuides.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-[#343E37]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#F5F7F5]">
              Camp &amp; Power Strategy Guides
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('guides')}
              className="text-xs font-medium text-[#78E39B] hover:underline"
            >
              Browse All Guides
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {campRelatedGuides.map((g) => (
              <GuideCard key={g.id} guide={g} onSelect={(id) => onNavigate('guide-detail', id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
