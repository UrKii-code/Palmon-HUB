import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Trophy,
  Sparkles,
  Search,
  Bookmark,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Scale,
  X,
  Info,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useToast } from '../context/ToastContext';
import {
  PALMON_TIER_LIST,
  PALMON_TRAITS,
  PalmonTraitReference,
} from '../content/palmon/palmonData';
import {
  NavRoute,
  PalmonElement,
  PalmonEntry,
  PalmonRarity,
  PalmonRole,
  SeasonFilter,
} from '../types/companion';
import { PalmonAvatar } from '../components/common/PalmonAvatar';
import { cn, getVerificationTextTone } from '../lib/utils';

interface PalmonCombatViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
  initialPalmonId?: string | null;
}

type PalmonSectionView = 'hub' | 'palmanac' | 'tier-list' | 'traits';
type TierMode = 'overallTier' | 'pveTier' | 'pvpTier' | 'bossTier';

const ELEMENTS: Array<'All' | PalmonElement> = [
  'All',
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
];
const RARITIES: Array<'All' | PalmonRarity> = [
  'All',
  'Mythic',
  'Legendary',
  'Epic',
  'Rare',
  'Common',
  'Unverified',
];

const TRAIT_CATEGORIES: Array<'All' | PalmonTraitReference['category']> = [
  'All',
  'Combat Traits',
  'Worker & Camp Traits',
  'Row Passives',
  'Element & Synergy',
];

const TIER_RANKS: Array<'S' | 'A' | 'B' | 'Unverified'> = ['S', 'A', 'B', 'Unverified'];

export const PalmonCombatView: React.FC<PalmonCombatViewProps> = ({
  onNavigate,
  initialPalmonId,
}) => {
  const { palmon, guides, preferences, toggleSavePalmon } = useCompanion();
  const { showToast } = useToast();

  const [section, setSection] = useState<PalmonSectionView>(
    initialPalmonId ? 'palmanac' : 'hub'
  );
  const [selectedPalmon, setSelectedPalmon] = useState<PalmonEntry | null>(() =>
    initialPalmonId ? palmon.find((p) => p.id === initialPalmonId) || null : null
  );

  // Palmanac filters
  const [query, setQuery] = useState('');
  const [element, setElement] = useState<'All' | PalmonElement>('All');
  const [role, setRole] = useState<'All' | PalmonRole>('All');
  const [rarity, setRarity] = useState<'All' | PalmonRarity>('All');
  const [season, setSeason] = useState<SeasonFilter>('All');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  // Tier List filter
  const [tierMode, setTierMode] = useState<TierMode>('overallTier');

  // Trait filter
  const [traitCategory, setTraitCategory] =
    useState<'All' | PalmonTraitReference['category']>('All');
  const [traitQuery, setTraitQuery] = useState('');

  const filteredPalmon = useMemo(() => {
    const q = query.trim().toLowerCase();
    return palmon.filter((p) => {
      if (element !== 'All' && p.element !== element) return false;
      if (role !== 'All' && p.role !== role) return false;
      if (rarity !== 'All' && p.rarity !== rarity) return false;
      if (season !== 'All' && !p.seasons.includes(season)) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.element} ${p.role} ${p.recommendedUse} ${p.teamSynergy} ${p.skills
        .map((s) => `${s.name} ${s.description}`)
        .join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [palmon, query, element, role, rarity, season]);

  const filteredTraits = useMemo(() => {
    const q = traitQuery.trim().toLowerCase();
    return PALMON_TRAITS.filter((tr) => {
      if (traitCategory !== 'All' && tr.category !== traitCategory) return false;
      if (!q) return true;
      return `${tr.name} ${tr.category} ${tr.appliesTo} ${tr.summary} ${tr.guidelines.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [traitCategory, traitQuery]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        showToast('Compare up to 3 Palmon at once', 'warning');
        return prev;
      }
      return [...prev, id];
    });
  };

  const comparedPalmon = compareIds
    .map((id) => palmon.find((p) => p.id === id))
    .filter((p): p is PalmonEntry => Boolean(p));

  return (
    <div className="space-y-8">
      {/* 1. Header (Palmon) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F7F5]">Palmon</h2>
          <p className="mt-1 text-sm text-[#A6B0A8]">
            Palmanac, Tier List Palmon, and Palmon Trait references.
          </p>
        </div>

        {section !== 'hub' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSection('hub')}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs font-medium text-[#F5F7F5] hover:bg-[#202923]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Palmon Cards</span>
            </button>
            <div className="inline-flex rounded-xl border border-[#343E37] bg-[#191F1B] p-1 gap-1">
              {(
                [
                  { id: 'palmanac', label: 'Palmanac' },
                  { id: 'tier-list', label: 'Tier List Palmon' },
                  { id: 'traits', label: 'Palmon Trait' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={cn(
                    'min-h-[34px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap',
                    section === item.id
                      ? 'bg-[#202923] text-[#78E39B]'
                      : 'text-[#A6B0A8] hover:text-[#F5F7F5]'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. The 3 Cards: Palmanac, Tier List Palmon, Palmon Trait */}
      {section === 'hub' && (
        <section aria-label="Palmon sections" className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Palmanac */}
          <button
            type="button"
            onClick={() => setSection('palmanac')}
            className="group rounded-2xl border border-[#343E37] bg-[#202923] p-6 text-left hover:border-[#78E39B]/60 transition-colors flex flex-col justify-between gap-6 min-h-[220px]"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-11 w-11 rounded-xl border border-[#343E37] bg-[#191F1B] flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-[#78E39B]" />
                </div>
                <span className="text-xs font-medium text-[#78E39B] tabular-nums">
                  {palmon.length} Profiles
                </span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-[#F5F7F5] group-hover:text-[#78E39B] transition-colors">
                  Palmanac
                </h3>
                <p className="mt-2 text-sm text-[#A6B0A8] leading-relaxed">
                  Type Palmon (element, role, rarity, season) and full details Palmon (skills,
                  PvP/PvE/Boss usage, builds &amp; side-by-side compare).
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#343E37] text-xs font-semibold text-[#78E39B]">
              <span>Open Palmanac</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          {/* Card 2: Tier List Palmon */}
          <button
            type="button"
            onClick={() => setSection('tier-list')}
            className="group rounded-2xl border border-[#343E37] bg-[#202923] p-6 text-left hover:border-[#F5C76B]/60 transition-colors flex flex-col justify-between gap-6 min-h-[220px]"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-11 w-11 rounded-xl border border-[#343E37] bg-[#191F1B] flex items-center justify-center">
                  <Trophy className="h-5 w-5 text-[#F5C76B]" />
                </div>
                <span className="text-xs font-medium text-[#F5C76B]">Overall · PvE · PvP · Boss</span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-[#F5F7F5] group-hover:text-[#F5C76B] transition-colors">
                  Tier List Palmon
                </h3>
                <p className="mt-2 text-sm text-[#A6B0A8] leading-relaxed">
                  Compare Palmon priority across Overall F2P value, PvE stages, PvP Arena, and
                  Guild Boss encounters.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#343E37] text-xs font-semibold text-[#F5C76B]">
              <span>View Tier List</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          {/* Card 3: Palmon Trait */}
          <button
            type="button"
            onClick={() => setSection('traits')}
            className="group rounded-2xl border border-[#343E37] bg-[#202923] p-6 text-left hover:border-[#9DB8FF]/60 transition-colors flex flex-col justify-between gap-6 min-h-[220px]"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-11 w-11 rounded-xl border border-[#343E37] bg-[#191F1B] flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-[#9DB8FF]" />
                </div>
                <span className="text-xs font-medium text-[#9DB8FF]">
                  {PALMON_TRAITS.length} Categories
                </span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-[#F5F7F5] group-hover:text-[#9DB8FF] transition-colors">
                  Palmon Trait
                </h3>
                <p className="mt-2 text-sm text-[#A6B0A8] leading-relaxed">
                  Combat traits, row passive triggers, elemental aura traits, and camp worker
                  station traits.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#343E37] text-xs font-semibold text-[#9DB8FF]">
              <span>Explore Palmon Traits</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>
        </section>
      )}

      {/* Sub-view 1: PALMANAC (Type Palmon & Details Palmon) */}
      {section === 'palmanac' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#F5C76B]/30 bg-[#F5C76B]/5 p-4 flex items-start gap-3">
            <AlertTriangle className="h-4 w-4 text-[#F5C76B] shrink-0 mt-0.5" />
            <p className="text-xs text-[#A6B0A8] leading-relaxed">
              Sample role profiles are clearly labeled{' '}
              <span className="text-[#F5F7F5]">Sample Content</span> where exact in-game Palmon
              names and multipliers are unverified. Add confirmed entries in{' '}
              <code className="font-mono text-[#78E39B]">src/content/palmon/palmonData.ts</code>.
            </p>
          </div>

          {/* Type & Search Filters */}
          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6B0A8]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Palmon name, type, skill, or synergy..."
                  className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] pl-10 pr-4 text-sm text-[#F5F7F5] placeholder-[#A6B0A8]/70 focus:border-[#78E39B] focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter by element type"
                value={element}
                onChange={(e) => setElement(e.target.value as 'All' | PalmonElement)}
                className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
              >
                {ELEMENTS.map((el) => (
                  <option key={el} value={el}>
                    {el === 'All' ? 'All Element Types' : el}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by role type"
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
                aria-label="Filter by rarity"
                value={rarity}
                onChange={(e) => setRarity(e.target.value as 'All' | PalmonRarity)}
                className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
              >
                {RARITIES.map((rar) => (
                  <option key={rar} value={rar}>
                    {rar === 'All' ? 'All Rarities' : rar}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                {(['All', 'S1', 'S2', 'S3'] as SeasonFilter[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSeason(s)}
                    className={cn(
                      'px-3 py-1 rounded-lg text-xs font-medium border transition-colors',
                      season === s
                        ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                        : 'border-[#343E37] bg-[#111512] text-[#A6B0A8]'
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#A6B0A8] tabular-nums">
                Showing {filteredPalmon.length} Palmon
              </span>
            </div>
          </div>

          {/* Compare Tray */}
          {comparedPalmon.length > 0 && (
            <section className="rounded-2xl border border-[#78E39B]/40 bg-[#191F1B] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Scale className="h-4 w-4 text-[#78E39B]" />
                  <h3 className="text-sm font-semibold text-[#F5F7F5]">
                    Side-by-Side Comparison ({comparedPalmon.length}/3)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="text-xs text-[#A6B0A8] hover:text-[#F5F7F5]"
                >
                  Clear
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#343E37] text-[#A6B0A8]">
                      <th className="py-2 pr-4 font-semibold">Attribute</th>
                      {comparedPalmon.map((cp) => (
                        <th key={cp.id} className="py-2 px-3 font-semibold text-[#F5F7F5] min-w-[180px]">
                          {cp.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#343E37]">
                    <tr>
                      <td className="py-2 pr-4 text-[#A6B0A8]">Type · Role</td>
                      {comparedPalmon.map((cp) => (
                        <td key={cp.id} className="py-2 px-3 text-[#78E39B]">
                          {cp.element} · {cp.role}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-[#A6B0A8]">F2P Value</td>
                      {comparedPalmon.map((cp) => (
                        <td key={cp.id} className="py-2 px-3 text-[#F5C76B]">
                          {cp.f2pUsability}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-[#A6B0A8]">PvP Usage</td>
                      {comparedPalmon.map((cp) => (
                        <td key={cp.id} className="py-2 px-3 text-[#F5F7F5]/90">
                          {cp.pvpUsage}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-[#A6B0A8]">Boss Usage</td>
                      {comparedPalmon.map((cp) => (
                        <td key={cp.id} className="py-2 px-3 text-[#F5F7F5]/90">
                          {cp.bossUsage}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Palmanac Grid */}
          {filteredPalmon.length === 0 ? (
            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-8 text-center text-sm text-[#A6B0A8]">
              No Palmon match those type filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPalmon.map((p) => {
                const saved = preferences.savedPalmonIds.includes(p.id);
                const compared = compareIds.includes(p.id);
                return (
                  <article
                    key={p.id}
                    className="rounded-2xl border border-[#343E37] bg-[#202923] p-5 flex flex-col justify-between gap-4 hover:border-[#78E39B]/40 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedPalmon(p)}
                          className="flex items-start gap-3.5 text-left min-w-0 flex-1"
                        >
                          <PalmonAvatar
                            name={p.name}
                            element={p.element}
                            imageUrl={p.imageUrl}
                            size="md"
                          />
                          <div className="min-w-0">
                            <p className="text-xs text-[#A6B0A8]">
                              <span className="text-[#78E39B] font-semibold">{p.element}</span> ·{' '}
                              {p.role} · {p.rarity}
                            </p>
                            <h3 className="mt-0.5 text-base font-semibold text-[#F5F7F5] hover:text-[#78E39B] truncate">
                              {p.name}
                            </h3>
                            <p
                              className={cn(
                                'text-[11px] mt-0.5',
                                getVerificationTextTone(p.verificationStatus)
                              )}
                            >
                              {p.verificationStatus} · F2P: {p.f2pUsability}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            toggleSavePalmon(p.id);
                            showToast(
                              saved ? 'Removed from Saved Palmon' : 'Saved in this browser',
                              'info'
                            );
                          }}
                          aria-label={saved ? `Unsave ${p.name}` : `Save ${p.name}`}
                          className={cn(
                            'min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border transition-colors shrink-0',
                            saved
                              ? 'border-[#F5C76B] bg-[#F5C76B]/15 text-[#F5C76B]'
                              : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
                          )}
                        >
                          <Bookmark className={cn('h-4 w-4', saved && 'fill-current')} />
                        </button>
                      </div>

                      <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">
                        {p.recommendedUse}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#343E37]">
                      <button
                        type="button"
                        onClick={() => toggleCompare(p.id)}
                        className={cn(
                          'min-h-[36px] rounded-lg border px-3 text-xs font-medium transition-colors',
                          compared
                            ? 'border-[#78E39B] bg-[#78E39B]/15 text-[#78E39B]'
                            : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
                        )}
                      >
                        {compared ? 'Comparing' : 'Compare'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedPalmon(p)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78E39B] hover:underline"
                      >
                        <span>Details Palmon</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sub-view 2: TIER LIST PALMON */}
      {section === 'tier-list' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#F5C76B]/30 bg-[#F5C76B]/5 p-4 flex items-start gap-3">
            <Info className="h-4 w-4 text-[#F5C76B] shrink-0 mt-0.5" />
            <p className="text-xs text-[#A6B0A8] leading-relaxed">
              Current tier rows use <span className="text-[#F5F7F5]">Sample Content</span> role
              templates so no unconfirmed Palmon rankings are fabricated. Tap any Palmon card to
              inspect its full details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'overallTier', label: 'Overall / F2P' },
                { id: 'pveTier', label: 'PvE' },
                { id: 'pvpTier', label: 'PvP / Arena' },
                { id: 'bossTier', label: 'Boss Battles' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setTierMode(mode.id)}
                className={cn(
                  'min-h-[38px] rounded-xl border px-3.5 text-xs font-semibold transition-colors',
                  tierMode === mode.id
                    ? 'border-[#F5C76B] bg-[#202923] text-[#F5C76B]'
                    : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {TIER_RANKS.map((rank) => {
              const entries = PALMON_TIER_LIST.filter((t) => t[tierMode] === rank);
              if (entries.length === 0) return null;

              const rankAccent =
                rank === 'S'
                  ? 'text-[#F5C76B] border-[#F5C76B]/40 bg-[#F5C76B]/10'
                  : rank === 'A'
                    ? 'text-[#78E39B] border-[#78E39B]/40 bg-[#78E39B]/10'
                    : rank === 'B'
                      ? 'text-[#9DB8FF] border-[#9DB8FF]/40 bg-[#9DB8FF]/10'
                      : 'text-[#A6B0A8] border-[#343E37] bg-[#111512]';

              return (
                <div
                  key={rank}
                  className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'inline-flex items-center justify-center min-w-[44px] h-8 px-3 rounded-lg border font-display text-sm font-bold',
                        rankAccent
                      )}
                    >
                      {rank === 'Unverified' ? 'Unverified' : `Tier ${rank}`}
                    </span>
                    <span className="text-xs text-[#A6B0A8] tabular-nums">
                      {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {entries.map((entry) => {
                      const unit = palmon.find((p) => p.id === entry.palmonId);
                      if (!unit) return null;
                      return (
                        <button
                          key={entry.palmonId}
                          type="button"
                          onClick={() => setSelectedPalmon(unit)}
                          className="rounded-xl border border-[#343E37] bg-[#202923] p-4 text-left hover:border-[#F5C76B]/50 transition-colors flex items-start gap-3.5"
                        >
                          <PalmonAvatar
                            name={unit.name}
                            element={unit.element}
                            imageUrl={unit.imageUrl}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-[#F5F7F5] truncate">
                                {unit.name}
                              </p>
                              <span className="text-[11px] text-[#78E39B] shrink-0">
                                {unit.element} · {unit.role}
                              </span>
                            </div>
                            <p className="text-xs text-[#A6B0A8] leading-relaxed">
                              {entry.rationale}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-view 3: PALMON TRAIT */}
      {section === 'traits' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6B0A8]" />
              <input
                type="search"
                value={traitQuery}
                onChange={(e) => setTraitQuery(e.target.value)}
                placeholder="Search combat traits, row passives, worker traits, or elemental aura rules..."
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] pl-10 pr-4 text-sm text-[#F5F7F5] placeholder-[#A6B0A8]/70 focus:border-[#9DB8FF] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {TRAIT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTraitCategory(cat)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap',
                    traitCategory === cat
                      ? 'bg-[#9DB8FF] text-[#111512] border-[#9DB8FF]'
                      : 'bg-[#111512] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTraits.map((tr) => (
              <article
                key={tr.id}
                className="rounded-2xl border border-[#343E37] bg-[#202923] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#9DB8FF]">{tr.category}</span>
                    <span className={getVerificationTextTone(tr.verificationStatus)}>
                      {tr.verificationStatus}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#F5F7F5]">{tr.name}</h3>
                  <p className="text-[11px] text-[#78E39B]">Applies to: {tr.appliesTo}</p>
                  <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">{tr.summary}</p>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-[#F5F7F5]/90">
                    {tr.guidelines.map((g, i) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ul>
                </div>

                {tr.linkedGuideId && (
                  <div className="pt-3 border-t border-[#343E37]">
                    <button
                      type="button"
                      onClick={() => onNavigate('guide-detail', tr.linkedGuideId)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78E39B] hover:underline"
                    >
                      <span>Open Related Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Palmon Details Modal */}
      {selectedPalmon && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPalmon.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setSelectedPalmon(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <PalmonAvatar
                  name={selectedPalmon.name}
                  element={selectedPalmon.element}
                  imageUrl={selectedPalmon.imageUrl}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="text-xs text-[#78E39B] font-semibold">
                    {selectedPalmon.element} · {selectedPalmon.role} · {selectedPalmon.rarity}
                  </p>
                  <h3 className="text-xl font-bold text-[#F5F7F5] mt-0.5">
                    {selectedPalmon.name}
                  </h3>
                  <p className="text-xs text-[#A6B0A8] mt-1">
                    Seasons: {selectedPalmon.seasons.join(', ')} · F2P Usability:{' '}
                    {selectedPalmon.f2pUsability} · {selectedPalmon.verificationStatus}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPalmon(null)}
                aria-label="Close profile"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#343E37] bg-[#202923] text-[#A6B0A8] hover:text-[#F5F7F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedPalmon.isIncomplete && (
              <div className="rounded-xl border border-[#F5C76B]/40 bg-[#F5C76B]/10 p-3 text-xs text-[#F5C76B]">
                Incomplete / Sample Profile — update exact skill descriptions and multipliers in{' '}
                <code className="font-mono">src/content/palmon/palmonData.ts</code> once verified
                in-game.
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-[#343E37] bg-[#111512] p-3">
                <p className="font-semibold text-[#9DB8FF] mb-1">PvP Usage</p>
                <p className="text-[#A6B0A8] leading-relaxed">{selectedPalmon.pvpUsage}</p>
              </div>
              <div className="rounded-xl border border-[#343E37] bg-[#111512] p-3">
                <p className="font-semibold text-[#78E39B] mb-1">PvE Usage</p>
                <p className="text-[#A6B0A8] leading-relaxed">{selectedPalmon.pveUsage}</p>
              </div>
              <div className="rounded-xl border border-[#343E37] bg-[#111512] p-3">
                <p className="font-semibold text-[#F5C76B] mb-1">Boss Usage</p>
                <p className="text-[#A6B0A8] leading-relaxed">{selectedPalmon.bossUsage}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-sm font-semibold text-[#F5F7F5]">Skills &amp; Traits</h4>
              {selectedPalmon.skills.map((sk) => (
                <div
                  key={sk.id}
                  className="rounded-xl border border-[#343E37] bg-[#202923] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#F5F7F5]">{sk.name}</span>
                    <span className="text-[#78E39B]">
                      {sk.type} · {sk.verificationStatus}
                    </span>
                  </div>
                  <p className="text-xs text-[#A6B0A8] leading-relaxed">{sk.description}</p>
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl border border-[#343E37] bg-[#111512] p-3.5 space-y-1.5">
                <p className="font-semibold text-[#78E39B]">Strengths</p>
                <ul className="list-disc pl-4 space-y-1 text-[#A6B0A8]">
                  {selectedPalmon.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-[#343E37] bg-[#111512] p-3.5 space-y-1.5">
                <p className="font-semibold text-[#F5C76B]">Weaknesses</p>
                <ul className="list-disc pl-4 space-y-1 text-[#A6B0A8]">
                  {selectedPalmon.weaknesses.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#A6B0A8]">
              <p>
                <span className="text-[#F5F7F5] font-semibold">Build Recommendations:</span>{' '}
                {selectedPalmon.buildRecommendations}
              </p>
              <p>
                <span className="text-[#F5F7F5] font-semibold">Team Synergy:</span>{' '}
                {selectedPalmon.teamSynergy}
              </p>
            </div>

            {selectedPalmon.relatedGuideIds.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#343E37]">
                {selectedPalmon.relatedGuideIds.map((gid) => {
                  const g = guides.find((item) => item.id === gid);
                  if (!g) return null;
                  return (
                    <button
                      key={gid}
                      type="button"
                      onClick={() => {
                        setSelectedPalmon(null);
                        onNavigate('guide-detail', gid);
                      }}
                      className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3 text-xs font-medium text-[#78E39B] hover:border-[#78E39B]"
                    >
                      <span>{g.title}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
