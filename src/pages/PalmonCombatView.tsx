import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Trophy,
  Sparkles,
  Users,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useToast } from '../context/ToastContext';
import {
  PALMON_TEAM_SYNERGIES,
  PALMON_TIER_LIST,
} from '../content/palmon/palmonData';
import { NavRoute, PalmonEntry } from '../types/companion';
import { PalmonAvatar } from '../components/common/PalmonAvatar';
import { PalmonElementIcon } from '../components/palmon/PalmonElementIcon';
import { PalmonProfileView } from '../components/palmon/PalmonProfileView';
import { PalmanacSection } from '../components/palmon/PalmanacSection';
import { TierRankingsSection } from '../components/palmon/TierRankingsSection';
import { TraitsDatabaseSection } from '../components/palmon/TraitsDatabaseSection';
import { TeamSynergySection } from '../components/palmon/TeamSynergySection';
import { cn, getVerificationTextTone } from '../lib/utils';

interface PalmonCombatViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
  initialPalmonId?: string | null;
}

type PalmonSectionView = 'hub' | 'palmanac' | 'tier-list' | 'traits' | 'team-synergy';

export const PalmonCombatView: React.FC<PalmonCombatViewProps> = ({
  onNavigate,
  initialPalmonId,
}) => {
  const {
    palmon,
    traits,
    guides,
    preferences,
    toggleOwnedPalmon,
    toggleOwnedTrait,
    toggleTraitInheritPalmon,
  } = useCompanion();
  const { showToast } = useToast();

  const [section, setSection] = useState<PalmonSectionView>(
    initialPalmonId ? 'palmanac' : 'hub'
  );
  const [returnSection, setReturnSection] = useState<PalmonSectionView>('palmanac');
  const [selectedPalmon, setSelectedPalmon] = useState<PalmonEntry | null>(() =>
    initialPalmonId ? palmon.find((p) => p.id === initialPalmonId) || null : null
  );

  const [compareIds, setCompareIds] = useState<string[]>([]);

  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [section, selectedPalmon]);

  useEffect(() => {
    if (!initialPalmonId) return;
    const match = palmon.find((p) => p.id === initialPalmonId);
    if (match) {
      setSection('palmanac');
      setReturnSection('palmanac');
      setSelectedPalmon(match);
    }
  }, [initialPalmonId, palmon]);

  const ownedPalmonIds = preferences.ownedPalmonIds || [];

  // Verified Featured Palmon: strictly gated on verified & complete entries
  const verifiedFeaturedPalmon = useMemo(
    () =>
      palmon.filter(
        (p) =>
          (p.verificationStatus === 'Official' ||
            p.verificationStatus === 'Verified Community') &&
          !p.isIncomplete
      ),
    [palmon]
  );

  const openPalmonProfile = (unit: PalmonEntry, originSection?: PalmonSectionView) => {
    setReturnSection(originSection ?? section);
    setSelectedPalmon(unit);
  };

  const handleToggleOwned = (id: string) => {
    const isOwned = ownedPalmonIds.includes(id);
    toggleOwnedPalmon(id);
    showToast(isOwned ? 'Removed from Owned roster' : 'Marked as Owned in this browser', 'info');
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        showToast('Compare up to 3 Palmon at once', 'warning');
        return prev;
      }
      return [...prev, id];
    });
  };

  const getBackLabel = (origin: PalmonSectionView) => {
    switch (origin) {
      case 'tier-list':
        return 'Back to Tier Rankings';
      case 'team-synergy':
        return 'Back to Team Synergy';
      case 'traits':
        return 'Back to Traits';
      case 'hub':
        return 'Back to Palmon Database';
      default:
        return 'Back to Palmanac';
    }
  };

  // Dedicated Full-Section Palmon Profile View
  if (selectedPalmon) {
    return (
      <PalmonProfileView
        unit={selectedPalmon}
        allPalmon={palmon}
        guides={guides}
        isOwned={ownedPalmonIds.includes(selectedPalmon.id)}
        isCompared={compareIds.includes(selectedPalmon.id)}
        backLabel={getBackLabel(returnSection)}
        onBack={() => setSelectedPalmon(null)}
        onToggleOwned={handleToggleOwned}
        onToggleCompare={handleToggleCompare}
        onSelectPalmon={(nextUnit) => openPalmonProfile(nextUnit, returnSection)}
        onOpenTeamSynergy={() => {
          setSelectedPalmon(null);
          setSection('team-synergy');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      {section === 'palmanac' ? (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSection('hub')}
            aria-label="Back to Palmon Database"
            className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl border border-[#343E37] bg-[#191F1B] text-[#F5F7F5] hover:bg-[#202923] hover:border-[#78E39B]/50 transition-colors shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F7F5]">
            Palmanac
          </h2>
        </div>
      ) : section === 'traits' ? (
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => setSection('hub')}
            aria-label="Back to Palmon Database"
            className="min-h-[42px] min-w-[42px] mt-0.5 inline-flex items-center justify-center rounded-xl border border-[#343E37] bg-[#191F1B] text-[#F5F7F5] hover:bg-[#202923] hover:border-[#9DB8FF]/50 transition-colors shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F7F5]">
              Traits
            </h2>
            <p className="mt-1 text-sm text-[#A6B0A8]">
              Browse S, A, B, and C rarity work and combat traits. Click any trait card to view its
              effect, tick it as owned, and choose 1 SR Palmon to inherit it.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F7F5]">
              Palmon Database
            </h2>
            <p className="mt-1 text-sm text-[#A6B0A8]">
              Explore Palmon, discover their abilities, and build stronger teams.
            </p>
          </div>

          {section !== 'hub' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSection('hub')}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs font-medium text-[#F5F7F5] hover:bg-[#202923] whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Database Hub</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* HUB VIEW */}
      {section === 'hub' && (
        <div className="space-y-8">
          {/* Featured Palmon (strictly rendered only when verified, complete entries exist) */}
          {verifiedFeaturedPalmon.length > 0 && (
            <section aria-label="Featured Palmon" className="space-y-3">
              <h3 className="font-display text-lg font-bold text-[#F5F7F5]">Featured Palmon</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {verifiedFeaturedPalmon.slice(0, 3).map((unit) => (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => openPalmonProfile(unit, 'hub')}
                    className="rounded-2xl border border-[#343E37] bg-[#202923] p-4 text-left hover:border-[#78E39B]/50 transition-colors flex items-start gap-3.5"
                  >
                    <PalmonAvatar
                      name={unit.name}
                      element={unit.element}
                      imageUrl={unit.imageUrl}
                      size="md"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-[#A6B0A8]">
                        <PalmonElementIcon element={unit.element} />
                        <span>{unit.element}</span>
                        <span aria-hidden="true">·</span>
                        <span>{unit.role}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-[#F5F7F5] truncate">{unit.name}</h4>
                      <p className={cn('text-[11px]', getVerificationTextTone(unit.verificationStatus))}>
                        {unit.verificationStatus}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Four Main Section Cards */}
          <section
            aria-label="Palmon Database Sections"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          >
            {/* 1. Palmanac */}
            <button
              type="button"
              onClick={() => setSection('palmanac')}
              className="group rounded-2xl border border-[#343E37] bg-[#202923] p-5 text-left hover:border-[#78E39B]/60 transition-colors flex flex-col justify-between gap-6 min-h-[220px]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-11 w-11 rounded-xl border border-[#343E37] bg-[#191F1B] flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-[#78E39B]" />
                  </div>
                  <span className="text-xs font-medium text-[#78E39B] tabular-nums">
                    {palmon.filter((p) => p.verificationStatus !== 'Sample Content').length}{' '}
                    Entries
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F5F7F5] group-hover:text-[#78E39B] transition-colors">
                    Palmanac
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">
                    The catalog/encyclopedia that lists available Palmons along with their types,
                    rarities, skills, and evolution paths.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3.5 border-t border-[#343E37] text-xs font-semibold text-[#78E39B]">
                <span>Open Palmanac</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>

            {/* 2. Tier Rankings */}
            <button
              type="button"
              onClick={() => setSection('tier-list')}
              className="group rounded-2xl border border-[#343E37] bg-[#202923] p-5 text-left hover:border-[#F5C76B]/60 transition-colors flex flex-col justify-between gap-6 min-h-[220px]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-11 w-11 rounded-xl border border-[#343E37] bg-[#191F1B] flex items-center justify-center">
                    <Trophy className="h-5 w-5 text-[#F5C76B]" />
                  </div>
                  <span className="text-xs font-medium text-[#F5C76B] tabular-nums">
                    {PALMON_TIER_LIST.length} Ranked Rows
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F5F7F5] group-hover:text-[#F5C76B] transition-colors">
                    Tier Rankings
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">
                    Compare community rankings across Overall, PvP, PvE, Boss, and Camp / Worker
                    categories.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3.5 border-t border-[#343E37] text-xs font-semibold text-[#F5C76B]">
                <span>View Tier Rankings</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>

            {/* 3. Traits */}
            <button
              type="button"
              onClick={() => setSection('traits')}
              className="group rounded-2xl border border-[#343E37] bg-[#202923] p-5 text-left hover:border-[#9DB8FF]/60 transition-colors flex flex-col justify-between gap-6 min-h-[220px]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-11 w-11 rounded-xl border border-[#343E37] bg-[#191F1B] flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-[#9DB8FF]" />
                  </div>
                  <span className="text-xs font-medium text-[#9DB8FF] tabular-nums">
                    {traits.length} Traits
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F5F7F5] group-hover:text-[#9DB8FF] transition-colors">
                    Traits
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">
                    Permanent buffs or occasionally debuffs attached to your Palmons that change how
                    well they fight or manage your camp.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3.5 border-t border-[#343E37] text-xs font-semibold text-[#9DB8FF]">
                <span>Browse Traits</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>

            {/* 4. Team Synergy */}
            <button
              type="button"
              onClick={() => setSection('team-synergy')}
              className="group rounded-2xl border border-[#343E37] bg-[#202923] p-5 text-left hover:border-[#78E39B]/60 transition-colors flex flex-col justify-between gap-6 min-h-[220px]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-11 w-11 rounded-xl border border-[#343E37] bg-[#191F1B] flex items-center justify-center">
                    <Users className="h-5 w-5 text-[#78E39B]" />
                  </div>
                  <span className="text-xs font-medium text-[#78E39B] tabular-nums">
                    {PALMON_TEAM_SYNERGIES.length}{' '}
                    {PALMON_TEAM_SYNERGIES.length === 1 ? 'Blueprint' : 'Teams'}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F5F7F5] group-hover:text-[#78E39B] transition-colors">
                    Team Synergy
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">
                    Role synergy lineups, formation rules, substitutions, and Squad Role Planner
                    integration.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3.5 border-t border-[#343E37] text-xs font-semibold text-[#78E39B]">
                <span>Explore Team Synergy</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>
          </section>
        </div>
      )}

      {/* Sub-section 1: Palmanac */}
      {section === 'palmanac' && (
        <PalmanacSection
          palmon={palmon}
          ownedPalmonIds={ownedPalmonIds}
          compareIds={compareIds}
          onSelectPalmon={(unit) => openPalmonProfile(unit, 'palmanac')}
          onToggleOwned={handleToggleOwned}
          onToggleCompare={handleToggleCompare}
          onClearCompare={() => setCompareIds([])}
        />
      )}

      {/* Sub-section 2: Tier Rankings */}
      {section === 'tier-list' && (
        <TierRankingsSection
          palmon={palmon}
          tierEntries={PALMON_TIER_LIST}
          onSelectPalmon={(unit) => openPalmonProfile(unit, 'tier-list')}
        />
      )}

      {/* Sub-section 3: Traits */}
      {section === 'traits' && (
        <TraitsDatabaseSection
          traits={traits}
          palmon={palmon}
          ownedTraitIds={preferences.ownedTraitIds || []}
          traitInheritPalmonMap={preferences.traitInheritPalmonMap || {}}
          onToggleOwnedTrait={toggleOwnedTrait}
          onToggleTraitInheritPalmon={toggleTraitInheritPalmon}
          onNavigate={onNavigate}
        />
      )}

      {/* Sub-section 4: Team Synergy */}
      {section === 'team-synergy' && (
        <TeamSynergySection
          teams={PALMON_TEAM_SYNERGIES}
          palmon={palmon}
          guides={guides}
          onSelectPalmon={(unit) => openPalmonProfile(unit, 'team-synergy')}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
};
