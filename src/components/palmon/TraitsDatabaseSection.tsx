import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  Check,
  ArrowRight,
  Shield,
  Sword,
  Hammer,
  Sparkles,
  Layers,
} from 'lucide-react';
import {
  NavRoute,
  PalmonEntry,
  PalmonTraitReference,
  TraitCategory,
} from '../../types/companion';
import { PalmonAvatar } from '../common/PalmonAvatar';
import { PalmonElementIcon } from './PalmonElementIcon';
import { cn, getVerificationTextTone } from '../../lib/utils';

interface TraitsDatabaseSectionProps {
  traits: PalmonTraitReference[];
  palmon: PalmonEntry[];
  ownedTraitIds: string[];
  traitInheritPalmonMap: Record<string, string[]>;
  onToggleOwnedTrait: (traitId: string) => void;
  onToggleTraitInheritPalmon: (traitId: string, palmonId: string) => void;
  initialQuery?: string;
  onNavigate: (route: NavRoute, id?: string) => void;
}

type RarityFilter = 'All' | 'S' | 'A' | 'B' | 'C';
type InheritRarityFilter = 'All' | 'SSR' | 'SR';

const RARITY_ORDER: Record<string, number> = { S: 0, A: 1, B: 2, C: 3 };

const RARITY_STYLES: Record<
  'S' | 'A' | 'B' | 'C',
  { badge: string; activeBtn: string; label: string }
> = {
  S: {
    badge: 'bg-[#ffd700]/15 text-[#ffd700] border-[#ffd700]/45',
    activeBtn: 'bg-[#ffd700] text-[#111512] border-[#ffd700]',
    label: 'S',
  },
  A: {
    badge: 'bg-[#7f00ff]/20 text-[#d0a6ff] border-[#9f5cff]/55',
    activeBtn: 'bg-[#7f00ff] text-[#F5F7F5] border-[#a855f7]',
    label: 'A',
  },
  B: {
    badge: 'bg-[#02d8e9]/15 text-[#42e6f5] border-[#02d8e9]/45',
    activeBtn: 'bg-[#02d8e9] text-[#111512] border-[#02d8e9]',
    label: 'B',
  },
  C: {
    badge: 'bg-[#898989]/20 text-[#b8b8b8] border-[#898989]/50',
    activeBtn: 'bg-[#898989] text-[#111512] border-[#898989]',
    label: 'C',
  },
};

const TraitIcon: React.FC<{ iconName?: PalmonTraitReference['iconName'] }> = ({ iconName }) => {
  switch (iconName) {
    case 'shield':
      return <Shield className="h-4 w-4 text-[#F5C76B]" aria-hidden="true" />;
    case 'sword':
      return <Sword className="h-4 w-4 text-orange-300" aria-hidden="true" />;
    case 'hammer':
      return <Hammer className="h-4 w-4 text-[#78E39B]" aria-hidden="true" />;
    case 'layers':
      return <Layers className="h-4 w-4 text-[#9DB8FF]" aria-hidden="true" />;
    case 'sparkles':
    default:
      return <Sparkles className="h-4 w-4 text-[#9DB8FF]" aria-hidden="true" />;
  }
};

export const TraitsDatabaseSection: React.FC<TraitsDatabaseSectionProps> = ({
  traits,
  palmon,
  ownedTraitIds,
  traitInheritPalmonMap,
  onToggleOwnedTrait,
  onToggleTraitInheritPalmon,
  initialQuery = '',
  onNavigate,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<'All' | TraitCategory>('All');
  const [rarity, setRarity] = useState<RarityFilter>('All');
  const [selectedTrait, setSelectedTrait] = useState<PalmonTraitReference | null>(null);
  const [inheritSearch, setInheritSearch] = useState('');
  const [inheritRarity, setInheritRarity] = useState<InheritRarityFilter>('All');

  useEffect(() => {
    if (!selectedTrait) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTrait(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedTrait]);

  const inheritablePalmon = useMemo(() => {
    return palmon
      .filter(
        (p) =>
          p.verificationStatus !== 'Sample Content' &&
          (p.rarity === 'SSR' || p.rarity === 'SR')
      )
      .sort((a, b) => {
        if (a.rarity !== b.rarity) return a.rarity === 'SSR' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
  }, [palmon]);

  const filteredInheritOptions = useMemo(() => {
    const q = inheritSearch.trim().toLowerCase();
    return inheritablePalmon.filter((p) => {
      if (inheritRarity !== 'All' && p.rarity !== inheritRarity) return false;
      if (!q) return true;
      return `${p.name} ${p.element} ${p.rarity}`.toLowerCase().includes(q);
    });
  }, [inheritablePalmon, inheritRarity, inheritSearch]);

  const categoryOptions = useMemo<Array<'All' | TraitCategory>>(() => {
    const present = new Set(traits.map((t) => t.category));
    const ordered: TraitCategory[] = [
      'Worker & Camp Traits',
      'Combat Traits',
      'Row Passives',
      'Element & Synergy',
    ];
    return ['All', ...ordered.filter((c) => present.has(c))];
  }, [traits]);

  const filteredTraits = useMemo(() => {
    const q = query.trim().toLowerCase();
    return traits
      .filter((tr) => {
        if (category !== 'All' && tr.category !== category) return false;
        if (rarity !== 'All' && tr.rarity !== rarity) return false;
        if (!q) return true;
        return [
          tr.name,
          tr.category,
          tr.rarity || '',
          tr.effectDescription,
          tr.traitOwned || '',
          tr.palmonInherit || '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        const ra = a.rarity ? RARITY_ORDER[a.rarity] ?? 99 : 99;
        const rb = b.rarity ? RARITY_ORDER[b.rarity] ?? 99 : 99;
        if (ra !== rb) return ra - rb;
        if (a.category !== b.category) return a.category.localeCompare(b.category);
        return a.name.localeCompare(b.name);
      });
  }, [traits, category, rarity, query]);

  const hasFilters = query.trim() !== '' || category !== 'All' || rarity !== 'All';

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setRarity('All');
  };

  const openTraitDetails = (trait: PalmonTraitReference) => {
    setInheritSearch('');
    setInheritRarity('All');
    setSelectedTrait(trait);
  };

  const selectedOwned = selectedTrait ? ownedTraitIds.includes(selectedTrait.id) : false;
  const selectedInheritIds = selectedTrait ? traitInheritPalmonMap[selectedTrait.id] || [] : [];
  const selectedInheritPalmon = selectedInheritIds
    .map((id) => inheritablePalmon.find((p) => p.id === id))
    .filter((p): p is PalmonEntry => Boolean(p));

  const selectedStyle = selectedTrait?.rarity ? RARITY_STYLES[selectedTrait.rarity] : null;
  const selectedIsWork = selectedTrait?.category === 'Worker & Camp Traits';

  return (
    <div className="space-y-5">
      {/* Search, Category & Rarity Filters */}
      <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6B0A8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search traits by name, effect, or category..."
              aria-label="Search Palmon traits"
              className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] pl-10 pr-4 text-sm text-[#F5F7F5] placeholder-[#A6B0A8]/70 focus:border-[#9DB8FF] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Filter by rarity">
            {(['All', 'S', 'A', 'B', 'C'] as RarityFilter[]).map((r) => {
              const active = rarity === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRarity(r)}
                  className={cn(
                    'min-h-[42px] min-w-[40px] px-2.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0',
                    active
                      ? r === 'All'
                        ? 'bg-[#9DB8FF] text-[#111512] border-[#9DB8FF]'
                        : RARITY_STYLES[r].activeBtn
                      : 'bg-[#111512] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                  )}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {categoryOptions.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'min-h-[34px] px-3 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0',
                  category === cat
                    ? 'bg-[#78E39B] text-[#111512] border-[#78E39B]'
                    : 'bg-[#111512] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                )}
              >
                {cat === 'Worker & Camp Traits' ? 'Work' : cat === 'Combat Traits' ? 'Combat' : cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-[#A6B0A8] tabular-nums">
              {filteredTraits.length} / {traits.length} traits
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-medium text-[#78E39B] hover:underline whitespace-nowrap shrink-0"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Trait Cards — Rarity & Name Only */}
      {filteredTraits.length === 0 ? (
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[#F5F7F5]">No traits match your filter</p>
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[40px] rounded-xl border border-[#343E37] bg-[#202923] px-4 text-xs font-semibold text-[#78E39B]"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredTraits.map((tr) => {
            const rStyle = tr.rarity ? RARITY_STYLES[tr.rarity] : null;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => openTraitDetails(tr)}
                className={cn(
                  'group flex items-center gap-2.5 rounded-2xl border bg-[#202923] px-3.5 py-3 text-left transition-colors min-h-[58px] focus-visible:outline-2 focus-visible:outline-[#9DB8FF]',
                  tr.isNegative
                    ? 'border-[#898989]/35 hover:border-[#898989]/70'
                    : 'border-[#343E37] hover:border-[#9DB8FF]/60'
                )}
              >
                {tr.rarity && rStyle ? (
                  <span
                    aria-label={`Rarity ${tr.rarity}`}
                    className={cn(
                      'h-8 w-8 rounded-lg border font-display text-sm font-bold flex items-center justify-center shrink-0',
                      rStyle.badge
                    )}
                  >
                    {rStyle.label}
                  </span>
                ) : (
                  <div className="h-8 w-8 rounded-lg border border-[#343E37] bg-[#191F1B] flex items-center justify-center shrink-0">
                    <TraitIcon iconName={tr.iconName} />
                  </div>
                )}
                <span className="text-sm font-semibold text-[#F5F7F5] leading-tight group-hover:text-[#9DB8FF] transition-colors line-clamp-2">
                  {tr.name}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Trait Detail Modal */}
      {selectedTrait && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedTrait.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setSelectedTrait(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-5 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {selectedTrait.rarity && selectedStyle ? (
                  <span
                    aria-label={`Rarity ${selectedTrait.rarity}`}
                    className={cn(
                      'h-11 w-11 rounded-xl border font-display text-lg font-bold flex items-center justify-center shrink-0',
                      selectedStyle.badge
                    )}
                  >
                    {selectedStyle.label}
                  </span>
                ) : (
                  <div className="h-11 w-11 rounded-xl border border-[#343E37] bg-[#202923] flex items-center justify-center shrink-0">
                    <TraitIcon iconName={selectedTrait.iconName} />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#9DB8FF]">
                    {selectedIsWork ? 'Work Trait' : 'Combat Trait'}
                    {selectedTrait.rarity ? ` · ${selectedTrait.rarity} Rarity` : ''}
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#F5F7F5] mt-0.5">
                    {selectedTrait.name}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTrait(null)}
                aria-label="Close trait details"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#343E37] bg-[#202923] text-[#A6B0A8] hover:text-[#F5F7F5] shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Effect */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#A6B0A8]">Effect</p>
              <p
                className={cn(
                  'rounded-xl border border-[#343E37] bg-[#111512] px-4 py-3 text-sm font-medium leading-relaxed',
                  selectedTrait.isNegative ? 'text-red-300' : 'text-[#78E39B]'
                )}
              >
                {selectedTrait.effectDescription}
              </p>
            </div>

            {/* Trait Owned Tick */}
            <label
              className={cn(
                'flex items-center justify-between gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors select-none min-h-[48px]',
                selectedOwned
                  ? 'border-[#78E39B]/60 bg-[#78E39B]/10'
                  : 'border-[#343E37] bg-[#111512] hover:border-[#78E39B]/40'
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={selectedOwned}
                  onChange={() => onToggleOwnedTrait(selectedTrait.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors',
                    selectedOwned
                      ? 'border-[#78E39B] bg-[#78E39B] text-[#111512]'
                      : 'border-[#A6B0A8]/60 bg-[#191F1B]'
                  )}
                >
                  {selectedOwned && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#F5F7F5]">Trait Owned</p>
                  <p className="text-[11px] text-[#A6B0A8]">
                    {selectedOwned
                      ? 'Marked as owned on this browser.'
                      : 'Tick to mark this trait as owned.'}
                  </p>
                </div>
              </div>
              {selectedTrait.traitOwned && (
                <span className="text-[11px] text-[#F5C76B] shrink-0">
                  Sheet: {selectedTrait.traitOwned}
                </span>
              )}
            </label>

            {/* Palmon Inherit (SSR & SR Picker) */}
            <div className="rounded-xl border border-[#343E37] bg-[#111512] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#F5F7F5]">
                    Palmon Inherit (SSR &amp; SR)
                  </p>
                  <p className="text-[11px] text-[#A6B0A8] mt-0.5">
                    Choose SSR or SR Palmon to inherit this trait.
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#78E39B] tabular-nums">
                  {selectedInheritPalmon.length} selected
                </span>
              </div>

              {selectedTrait.palmonInherit && (
                <p className="text-[11px] text-[#F5C76B]">
                  Sheet note: {selectedTrait.palmonInherit}
                </p>
              )}

              {/* Selected chips */}
              {selectedInheritPalmon.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pb-1">
                  {selectedInheritPalmon.map((unit) => (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => onToggleTraitInheritPalmon(selectedTrait.id, unit.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#78E39B]/45 bg-[#202923] pl-1.5 pr-2 py-1 text-xs text-[#F5F7F5] hover:border-red-400/60 transition-colors"
                    >
                      <PalmonAvatar
                        name={unit.name}
                        element={unit.element}
                        imageUrl={unit.imageUrl}
                        size="sm"
                      />
                      <span className="font-medium">{unit.name}</span>
                      <span
                        className={cn(
                          'text-[10px] font-bold',
                          unit.rarity === 'SSR' ? 'text-[#F5C76B]' : 'text-[#9DB8FF]'
                        )}
                      >
                        {unit.rarity}
                      </span>
                      <X className="h-3 w-3 text-[#A6B0A8]" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}

              {/* Picker Search + SSR/SR Filter */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#A6B0A8]" />
                  <input
                    type="search"
                    value={inheritSearch}
                    onChange={(e) => setInheritSearch(e.target.value)}
                    placeholder="Find SSR or SR Palmon..."
                    aria-label="Search SSR or SR Palmon to inherit"
                    className="w-full min-h-[36px] rounded-lg border border-[#343E37] bg-[#191F1B] pl-8 pr-3 text-xs text-[#F5F7F5] placeholder-[#A6B0A8]/70 focus:border-[#78E39B] focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-1" role="group" aria-label="Filter Palmon rarity">
                  {(['All', 'SSR', 'SR'] as InheritRarityFilter[]).map((rf) => (
                    <button
                      key={rf}
                      type="button"
                      onClick={() => setInheritRarity(rf)}
                      className={cn(
                        'min-h-[36px] px-2.5 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0',
                        inheritRarity === rf
                          ? 'bg-[#78E39B] text-[#111512] border-[#78E39B]'
                          : 'bg-[#191F1B] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                      )}
                    >
                      {rf}
                    </button>
                  ))}
                </div>
              </div>

              {/* SSR & SR Palmon List */}
              {filteredInheritOptions.length === 0 ? (
                <p className="text-xs text-[#A6B0A8] py-4 text-center">
                  No SSR or SR Palmon match your search.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
                  {filteredInheritOptions.map((unit) => {
                    const checked = selectedInheritIds.includes(unit.id);
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => onToggleTraitInheritPalmon(selectedTrait.id, unit.id)}
                        aria-pressed={checked}
                        className={cn(
                          'flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left transition-colors',
                          checked
                            ? 'border-[#78E39B]/60 bg-[#78E39B]/10'
                            : 'border-[#343E37] bg-[#191F1B] hover:border-[#9DB8FF]/50'
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <PalmonAvatar
                            name={unit.name}
                            element={unit.element}
                            imageUrl={unit.imageUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#F5F7F5] truncate">
                              {unit.name}
                            </p>
                            <div className="flex items-center gap-1 text-[10px] text-[#A6B0A8]">
                              <PalmonElementIcon element={unit.element} />
                              <span
                                className={cn(
                                  'font-bold',
                                  unit.rarity === 'SSR' ? 'text-[#F5C76B]' : 'text-[#9DB8FF]'
                                )}
                              >
                                {unit.rarity}
                              </span>
                            </div>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={cn(
                            'h-5 w-5 rounded-md border flex items-center justify-center shrink-0',
                            checked
                              ? 'border-[#78E39B] bg-[#78E39B] text-[#111512]'
                              : 'border-[#343E37] bg-[#111512]'
                          )}
                        >
                          {checked && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer / Actions */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#343E37]">
              <div className="flex items-center gap-3 min-w-0 text-[11px]">
                <span className={cn('truncate', getVerificationTextTone(selectedTrait.verificationStatus))}>
                  {selectedTrait.source}
                </span>
                {selectedTrait.linkedGuideId && (
                  <button
                    type="button"
                    onClick={() => {
                      const gid = selectedTrait.linkedGuideId!;
                      setSelectedTrait(null);
                      onNavigate('guide-detail', gid);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#78E39B] hover:underline shrink-0"
                  >
                    <span>Guide</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedTrait(null)}
                className="min-h-[38px] rounded-xl bg-[#78E39B] px-4 text-xs font-semibold text-[#111512] hover:bg-[#66d48a] shrink-0"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
