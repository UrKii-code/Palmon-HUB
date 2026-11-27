import React, { useMemo, useState } from 'react';
import { Info, X, ArrowRight } from 'lucide-react';
import {
  PalmonElement,
  PalmonEntry,
  PalmonRole,
  PalmonTierEntry,
  SeasonFilter,
  TierCategory,
  TierRank,
} from '../../types/companion';
import { PalmonAvatar } from '../common/PalmonAvatar';
import { PalmonElementIcon } from './PalmonElementIcon';
import { cn, formatDateShort, getVerificationTextTone } from '../../lib/utils';

interface TierRankingsSectionProps {
  palmon: PalmonEntry[];
  tierEntries: PalmonTierEntry[];
  onSelectPalmon: (unit: PalmonEntry) => void;
}

const RANKING_CATEGORIES: TierCategory[] = ['Overall', 'PvP', 'PvE', 'Boss', 'Camp / Worker'];
const TIER_ORDER: TierRank[] = ['S', 'A', 'B', 'C', 'Unranked'];

const ELEMENTS: Array<'All' | PalmonElement> = [
  'All',
  'Nature',
  'Fire',
  'Water',
  'Earth',
  'Electric',
  'Dark',
  'Light',
  'Unknown',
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

function getTierForCategory(entry: PalmonTierEntry, category: TierCategory): TierRank {
  switch (category) {
    case 'PvP':
      return entry.pvpTier;
    case 'PvE':
      return entry.pveTier;
    case 'Boss':
      return entry.bossTier;
    case 'Camp / Worker':
      return entry.campTier;
    default:
      return entry.overallTier;
  }
}

export const TierRankingsSection: React.FC<TierRankingsSectionProps> = ({
  palmon,
  tierEntries,
  onSelectPalmon,
}) => {
  const [category, setCategory] = useState<TierCategory>('Overall');
  const [element, setElement] = useState<'All' | PalmonElement>('All');
  const [role, setRole] = useState<'All' | PalmonRole>('All');
  const [season, setSeason] = useState<SeasonFilter>('All');

  const filteredEntries = useMemo(() => {
    return tierEntries.filter((entry) => {
      const unit = palmon.find((p) => p.id === entry.palmonId);
      if (!unit) return false;
      if (element !== 'All' && unit.element !== element) return false;
      if (role !== 'All' && unit.role !== role) return false;
      if (season !== 'All' && !unit.seasons.includes(season)) return false;
      return true;
    });
  }, [tierEntries, palmon, element, role, season]);

  const hasFilters = element !== 'All' || role !== 'All' || season !== 'All';

  const resetFilters = () => {
    setElement('All');
    setRole('All');
    setSeason('All');
  };

  return (
    <div className="space-y-6">
      {/* Community Ranking Disclaimer */}
      <div className="rounded-xl border border-[#F5C76B]/30 bg-[#F5C76B]/5 p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-[#F5C76B] shrink-0 mt-0.5" />
        <p className="text-xs text-[#A6B0A8] leading-relaxed">
          <span className="text-[#F5F7F5] font-semibold">Community Rankings Notice:</span>{' '}
          Rankings shown here represent community evaluations or opinions, not official game
          rankings. Palmon lacking verified ranking evidence remain under{' '}
          <span className="text-[#F5F7F5]">Unranked / Unverified</span> rather than inventing S/A/B/C
          placements.
        </p>
      </div>

      {/* Category & Attribute Filters */}
      <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {RANKING_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
                category === cat
                  ? 'border-[#F5C76B] bg-[#202923] text-[#F5C76B]'
                  : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <select
            aria-label="Filter tier list by element"
            value={element}
            onChange={(e) => setElement(e.target.value as 'All' | PalmonElement)}
            className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
          >
            {ELEMENTS.map((el) => (
              <option key={el} value={el}>
                {el === 'All' ? 'All Elements' : el}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter tier list by role"
            value={role}
            onChange={(e) => setRole(e.target.value as 'All' | PalmonRole)}
            className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r === 'All' ? 'All Roles' : r}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter tier list by season"
            value={season}
            onChange={(e) => setSeason(e.target.value as SeasonFilter)}
            className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
          >
            <option value="All">All Seasons</option>
            <option value="S1">Season 1</option>
            <option value="S2">Season 2</option>
            <option value="S3">Season 3</option>
          </select>
        </div>

        {hasFilters && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#78E39B] hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Tier Rows */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[#F5F7F5]">
            No Palmon match the selected tier filters
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[40px] rounded-xl border border-[#343E37] bg-[#202923] px-4 text-xs font-semibold text-[#78E39B]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {TIER_ORDER.map((rank) => {
            const matching = filteredEntries.filter(
              (entry) => getTierForCategory(entry, category) === rank
            );
            if (matching.length === 0) return null;

            const rankHeadingStyle =
              rank === 'S'
                ? 'text-[#F5C76B] border-[#F5C76B]/40 bg-[#F5C76B]/10'
                : rank === 'A'
                  ? 'text-[#78E39B] border-[#78E39B]/40 bg-[#78E39B]/10'
                  : rank === 'B'
                    ? 'text-[#9DB8FF] border-[#9DB8FF]/40 bg-[#9DB8FF]/10'
                    : rank === 'C'
                      ? 'text-[#F5F7F5] border-[#343E37] bg-[#202923]'
                      : 'text-[#A6B0A8] border-[#343E37] bg-[#111512]';

            return (
              <section
                key={rank}
                className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 sm:p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'inline-flex items-center justify-center min-w-[48px] h-8 px-3 rounded-lg border font-display text-sm font-bold',
                        rankHeadingStyle
                      )}
                    >
                      {rank === 'Unranked' ? 'Unranked / Unverified' : `Tier ${rank}`}
                    </span>
                    <span className="text-xs text-[#A6B0A8] tabular-nums">
                      {category} · {matching.length} {matching.length === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {matching.map((entry) => {
                    const unit = palmon.find((p) => p.id === entry.palmonId);
                    if (!unit) return null;

                    return (
                      <button
                        key={entry.palmonId}
                        type="button"
                        onClick={() => onSelectPalmon(unit)}
                        className="rounded-xl border border-[#343E37] bg-[#202923] p-4 text-left hover:border-[#F5C76B]/50 transition-colors flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start gap-3.5 w-full">
                          <PalmonAvatar
                            name={unit.name}
                            element={unit.element}
                            imageUrl={unit.imageUrl}
                            size="md"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs text-[#A6B0A8]">
                              <span className="inline-flex items-center gap-1 font-semibold text-[#F5F7F5]">
                                <PalmonElementIcon element={unit.element} />
                                <span>{unit.element}</span>
                                <span aria-hidden="true">·</span>
                                <span>{unit.role}</span>
                              </span>
                              <span className="font-mono text-[#F5C76B] shrink-0">
                                {rank === 'Unranked' ? 'Unranked' : `Tier ${rank}`}
                              </span>
                            </div>

                            <h4 className="text-sm sm:text-base font-semibold text-[#F5F7F5] truncate">
                              {unit.name}
                            </h4>

                            <p className="text-xs text-[#A6B0A8] leading-relaxed">
                              {entry.rationale}
                            </p>
                          </div>
                        </div>

                        <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#343E37] text-[11px] text-[#A6B0A8] tabular-nums">
                          <span>
                            Source: {entry.source} ·{' '}
                            <span className={getVerificationTextTone(entry.verificationStatus)}>
                              {entry.verificationStatus}
                            </span>{' '}
                            · {formatDateShort(entry.updatedAt)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#78E39B] font-semibold">
                            <span>Profile</span>
                            <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
