import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  Scale,
  ImageOff,
} from 'lucide-react';
import {
  PalmonElement,
  PalmonEntry,
  PalmonEvolutionStage,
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
  ownedPalmonIds?: string[];
  compareIds?: string[];
  initialQuery?: string;
  onSelectPalmon: (unit: PalmonEntry) => void;
  onToggleOwned?: (id: string) => void;
  onToggleCompare?: (id: string) => void;
  onClearCompare?: () => void;
}

type RarityOption = 'Mythic' | 'UR' | 'SSR' | 'SR';
type EvolutionOption = 'Unevolved' | 'Evolution' | 'Mega Evolution';
type ElementOption = 'All' | 'Water' | 'Electric' | 'Earth' | 'Fire';

const RARITY_OPTIONS: RarityOption[] = ['Mythic', 'UR', 'SSR', 'SR'];
const EVOLUTION_OPTIONS: EvolutionOption[] = [
  'Unevolved',
  'Evolution',
  'Mega Evolution',
];
const ELEMENT_ICON_OPTIONS: Array<Exclude<ElementOption, 'All'>> = [
  'Water',
  'Electric',
  'Earth',
  'Fire',
];

function getEffectiveEvolutionStage(unit: PalmonEntry): PalmonEvolutionStage {
  return unit.evolutionStage || 'Unknown';
}

interface PalmanacCardProps {
  unit: PalmonEntry;
  onSelect: (unit: PalmonEntry) => void;
}

const PalmanacCard: React.FC<PalmanacCardProps> = React.memo(
  ({ unit, onSelect }) => {
    const [imgError, setImgError] = useState(false);
    const imageUrl = getPalmonImageUrl(unit);
    const rarityStyle = getRarityBadgeStyle(unit.rarity);
    const evolutionStage = getEffectiveEvolutionStage(unit);
    const seasonsLabel = unit.seasons.length > 0 ? unit.seasons.join(' · ') : 'Season unverified';
    const footerSummary =
      unit.seasons.length > 0 || unit.role !== 'Unknown'
        ? `${seasonsLabel} · ${unit.role}`
        : unit.formationRow && unit.formationRow !== 'Unknown'
          ? unit.formationRow
          : 'Position unverified';

    return (
      <article className="group relative h-full rounded-2xl border border-[#343E37] bg-[#202923] overflow-hidden flex flex-col transition-[border-color,transform] duration-150 hover:border-[#78E39B]/55 hover:-translate-y-0.5">

        <button
          type="button"
          onClick={() => onSelect(unit)}
          aria-label={`Open ${unit.name} details`}
          className="flex-1 flex flex-col text-left focus-visible:outline-none"
        >
          <div
            className={cn(
              'relative w-full aspect-[4/3] border-b border-[#343E37] overflow-hidden bg-gradient-to-br flex items-center justify-center',
              getElementBackdropGradient(unit.element)
            )}
          >
            {unit.backgroundImageUrl && (
              <img
                src={unit.backgroundImageUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-80"
              />
            )}
            {imageUrl && !imgError ? (
              <img
                src={imageUrl}
                alt={unit.name}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="relative z-[1] h-full w-full object-contain p-2 transition-transform duration-200 group-hover:scale-[1.04]"
              />
            ) : (
              <div className="relative z-[1] flex flex-col items-center justify-center gap-1.5 px-3 text-center">
                <div className="h-12 w-12 rounded-2xl border border-[#343E37] bg-[#111512]/70 flex items-center justify-center">
                  <PalmonElementIcon element={unit.element} className="h-6 w-6" />
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] text-[#A6B0A8]/85">
                  <ImageOff className="h-3 w-3" aria-hidden="true" />
                  <span>Artwork pending</span>
                </span>
              </div>
            )}

            <span
              className={cn(
                'absolute top-2.5 left-2.5 z-[2] rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide',
                rarityStyle.bg,
                rarityStyle.border,
                rarityStyle.text
              )}
            >
              {unit.rarity}
            </span>
          </div>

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
              <span className="truncate">{footerSummary}</span>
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
  compareIds = [],
  initialQuery = '',
  onSelectPalmon,
  onClearCompare,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [rarity, setRarity] = useState<RarityOption | null>(null);
  const [evolution, setEvolution] = useState<EvolutionOption | null>('Unevolved');
  const [element, setElement] = useState<ElementOption>('All');

  const filteredPalmon = useMemo(() => {
    const q = query.trim().toLowerCase();

    return palmon.filter((p) => {
      if (p.verificationStatus === 'Sample Content') return false;
      if (rarity !== null && p.rarity !== rarity) return false;
      if (evolution !== null && getEffectiveEvolutionStage(p) !== evolution) return false;
      if (element !== 'All' && p.element !== (element as PalmonElement)) return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.name === 'Baboom' && 'baboon'.includes(q)) ||
        p.element.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        (p.formationRow ? p.formationRow.toLowerCase().includes(q) : false)
      );
    });
  }, [palmon, query, rarity, evolution, element]);

  const comparedPalmon = compareIds
    .map((id) => palmon.find((p) => p.id === id))
    .filter((p): p is PalmonEntry => Boolean(p));

  const getRarityButtonClass = (r: RarityOption, active: boolean) => {
    switch (r) {
      case 'Mythic':
        return active
          ? 'border-red-400 bg-red-500/25 text-red-200 ring-1 ring-red-400/50'
          : 'border-red-500/40 bg-red-500/10 text-red-400 hover:border-red-400/70 hover:bg-red-500/15';
      case 'UR':
        return active
          ? 'border-[#F5C76B] bg-[#F5C76B]/25 text-[#F5C76B] ring-1 ring-[#F5C76B]/50'
          : 'border-[#F5C76B]/40 bg-[#F5C76B]/10 text-[#F5C76B] hover:border-[#F5C76B]/70 hover:bg-[#F5C76B]/15';
      case 'SSR':
        return active
          ? 'border-purple-400 bg-purple-500/25 text-purple-200 ring-1 ring-purple-400/50'
          : 'border-purple-400/40 bg-purple-500/10 text-purple-300 hover:border-purple-400/70 hover:bg-purple-500/15';
      case 'SR':
        return active
          ? 'border-sky-400 bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50'
          : 'border-sky-400/40 bg-sky-500/10 text-sky-300 hover:border-sky-400/70 hover:bg-sky-500/15';
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <section
        aria-label="Palmanac search and filters"
        className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 sm:p-5 space-y-4"
      >
        {/* Full-width Search Bar */}
        <div className="relative w-full">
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

        {/* Rarity Buttons (Mythic, UR, SSR, SR) */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Rarity filter">
          {RARITY_OPTIONS.map((r) => {
            const active = rarity === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRarity((prev) => (prev === r ? null : r))}
                aria-pressed={active}
                className={cn(
                  'min-h-[40px] rounded-xl border px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
                  getRarityButtonClass(r, active)
                )}
              >
                {r}
              </button>
            );
          })}
        </div>

        {/* Evolution & Element Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Evolution Buttons (Unevolved default active, Evolution, Mega Evolution) */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Evolution filter"
          >
            {EVOLUTION_OPTIONS.map((ev) => {
              const active = evolution === ev;
              return (
                <button
                  key={ev}
                  type="button"
                  onClick={() => setEvolution((prev) => (prev === ev ? null : ev))}
                  aria-pressed={active}
                  className={cn(
                    'min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
                    active
                      ? 'border-[#9DB8FF] bg-[#9DB8FF]/15 text-[#9DB8FF]'
                      : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
                  )}
                >
                  {ev}
                </button>
              );
            })}
          </div>

          {/* Element Buttons (All, Water, Electric, Earth, Fire) */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Element filter"
          >
            <button
              type="button"
              onClick={() => setElement('All')}
              aria-pressed={element === 'All'}
              aria-label="All elements"
              title="All elements"
              className={cn(
                'min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
                element === 'All'
                  ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                  : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
              )}
            >
              All
            </button>

            {ELEMENT_ICON_OPTIONS.map((el) => {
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
      {filteredPalmon.length === 0 ? (
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[#F5F7F5]">
            {query.trim()
              ? `No Palmon found matching "${query.trim()}"`
              : 'No Palmon match the selected filters'}
          </p>
          <p className="text-xs text-[#A6B0A8] max-w-md mx-auto leading-relaxed">
            Try clearing your search or toggling off active rarity, evolution, or element filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setRarity(null);
              setEvolution(null);
              setElement('All');
            }}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#78E39B]/50 bg-[#202923] px-4 text-xs font-semibold text-[#78E39B] hover:border-[#78E39B]"
          >
            <span>Show All Palmon</span>
          </button>
        </div>
      ) : (
        <div
          aria-label="Palmon encyclopedia grid"
          className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          {filteredPalmon.map((unit) => (
            <PalmanacCard
              key={unit.id}
              unit={unit}
              onSelect={onSelectPalmon}
            />
          ))}
        </div>
      )}
    </div>
  );
};
