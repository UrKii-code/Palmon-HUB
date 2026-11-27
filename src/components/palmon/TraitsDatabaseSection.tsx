import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Shield,
  Sword,
  Hammer,
  Sparkles,
  Layers,
} from 'lucide-react';
import { NavRoute, PalmonTraitReference, TraitCategory } from '../../types/companion';
import { cn, getVerificationTextTone } from '../../lib/utils';

interface TraitsDatabaseSectionProps {
  traits: PalmonTraitReference[];
  initialQuery?: string;
  onNavigate: (route: NavRoute, id?: string) => void;
}

const TRAIT_CATEGORIES: Array<'All' | TraitCategory> = [
  'All',
  'Combat Traits',
  'Worker & Camp Traits',
  'Row Passives',
  'Element & Synergy',
];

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
  initialQuery = '',
  onNavigate,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<'All' | TraitCategory>('All');
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const filteredTraits = useMemo(() => {
    const q = query.trim().toLowerCase();
    return traits.filter((tr) => {
      if (category !== 'All' && tr.category !== category) return false;
      if (!q) return true;
      return [
        tr.name,
        tr.category,
        tr.effectDescription,
        tr.applicableSituations,
        tr.recommendedUsage,
        tr.guidelines.join(' '),
        tr.source,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [traits, category, query]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const hasFilters = query.trim() !== '' || category !== 'All';

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
  };

  return (
    <div className="space-y-6">
      {/* Search & Category Filter */}
      <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6B0A8]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search traits, effects, camp worker bonuses, or row passives..."
            aria-label="Search Palmon traits"
            className="w-full min-h-[44px] rounded-xl border border-[#343E37] bg-[#111512] pl-10 pr-4 text-sm text-[#F5F7F5] placeholder-[#A6B0A8]/70 focus:border-[#9DB8FF] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {TRAIT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'min-h-[36px] px-3 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0',
                  category === cat
                    ? 'bg-[#9DB8FF] text-[#111512] border-[#9DB8FF]'
                    : 'bg-[#111512] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                )}
              >
                {cat}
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
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Trait Cards */}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {filteredTraits.map((tr) => {
            const expanded = expandedIds.includes(tr.id);
            return (
              <article
                key={tr.id}
                className="rounded-2xl border border-[#343E37] bg-[#202923] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-xl border border-[#343E37] bg-[#191F1B] flex items-center justify-center shrink-0">
                      <TraitIcon iconName={tr.iconName} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#A6B0A8]">
                        <span className="font-semibold text-[#9DB8FF]">{tr.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span className={getVerificationTextTone(tr.verificationStatus)}>
                          {tr.verificationStatus}
                        </span>
                      </p>
                      <h3 className="mt-0.5 text-base font-semibold text-[#F5F7F5]">{tr.name}</h3>
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">
                  {tr.effectDescription}
                </p>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#343E37]">
                  <button
                    type="button"
                    onClick={() => toggleExpand(tr.id)}
                    aria-expanded={expanded}
                    className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#9DB8FF] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>{expanded ? 'Hide Details' : 'Expand Details'}</span>
                    {expanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {tr.linkedGuideId && (
                    <button
                      type="button"
                      onClick={() => onNavigate('guide-detail', tr.linkedGuideId)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#78E39B] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Related Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {expanded && (
                  <div className="pt-3 border-t border-[#343E37] space-y-2.5 text-xs">
                    <div>
                      <p className="font-semibold text-[#78E39B]">Applicable Palmon / Situations</p>
                      <p className="text-[#A6B0A8] mt-0.5 leading-relaxed">
                        {tr.applicableSituations}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#F5C76B]">Recommended Usage</p>
                      <p className="text-[#A6B0A8] mt-0.5 leading-relaxed">{tr.recommendedUsage}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#F5F7F5]">Guidelines</p>
                      <ul className="list-disc pl-4 space-y-1 text-[#A6B0A8] mt-0.5">
                        {tr.guidelines.map((g, i) => (
                          <li key={i}>{g}</li>
                        ))}
                      </ul>
                    </div>
                    <p className="text-[11px] text-[#A6B0A8]/80 pt-1">Source: {tr.source}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
