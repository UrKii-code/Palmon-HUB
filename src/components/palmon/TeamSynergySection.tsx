import React, { useMemo, useState } from 'react';
import {
  Users,
  ArrowRight,
  Info,
  X,
  Wrench,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  Guide,
  NavRoute,
  PalmonEntry,
  PalmonTeamSynergyEntry,
  SeasonFilter,
  SpendingFilter,
  TeamCategory,
} from '../../types/companion';
import { PalmonAvatar } from '../common/PalmonAvatar';
import { PalmonElementIcon } from './PalmonElementIcon';
import { cn, getVerificationTextTone } from '../../lib/utils';

interface TeamSynergySectionProps {
  teams: PalmonTeamSynergyEntry[];
  palmon: PalmonEntry[];
  guides: Guide[];
  onSelectPalmon: (unit: PalmonEntry) => void;
  onNavigate: (route: NavRoute, id?: string) => void;
}

const TEAM_CATEGORIES: Array<'All' | TeamCategory> = [
  'All',
  'PvP Teams',
  'PvE Teams',
  'Boss Teams',
  'F2P Teams',
  'Beginner Teams',
  'Advanced Teams',
];

export const TeamSynergySection: React.FC<TeamSynergySectionProps> = ({
  teams,
  palmon,
  guides,
  onSelectPalmon,
  onNavigate,
}) => {
  const [category, setCategory] = useState<'All' | TeamCategory>('All');
  const [season, setSeason] = useState<SeasonFilter>('All');
  const [spending, setSpending] = useState<SpendingFilter>('All');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);

  const filteredTeams = useMemo(() => {
    return teams.filter((team) => {
      if (category !== 'All' && team.category !== category) return false;
      if (season !== 'All' && team.season !== 'All' && team.season !== season) return false;
      if (
        spending !== 'All' &&
        team.spendingStrategy !== 'All' &&
        team.spendingStrategy !== spending
      ) {
        return false;
      }
      if (
        verifiedOnly &&
        team.verificationStatus !== 'Official' &&
        team.verificationStatus !== 'Verified Community'
      ) {
        return false;
      }
      return true;
    });
  }, [teams, category, season, spending, verifiedOnly]);

  const verifiedTeamsCount = useMemo(
    () =>
      teams.filter(
        (t) =>
          t.verificationStatus === 'Official' || t.verificationStatus === 'Verified Community'
      ).length,
    [teams]
  );

  const hasFilters = category !== 'All' || season !== 'All' || spending !== 'All' || verifiedOnly;

  const resetFilters = () => {
    setCategory('All');
    setSeason('All');
    setSpending('All');
    setVerifiedOnly(false);
  };

  return (
    <div className="space-y-6">
      {/* Integrity Notice & Squad Planner Link */}
      <div className="rounded-2xl border border-[#9DB8FF]/30 bg-[#9DB8FF]/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Info className="h-4 w-4 text-[#9DB8FF] shrink-0 mt-0.5" />
          <p className="text-xs text-[#A6B0A8] leading-relaxed">
            {verifiedTeamsCount === 0 ? (
              <>
                <span className="text-[#F5F7F5] font-semibold">
                  No verified meta team compositions have been added yet.
                </span>{' '}
                We do not invent unverified meta teams. Below is a clearly labeled structural
                sample blueprint until verified compositions are documented in{' '}
                <code className="font-mono text-[#78E39B]">src/content/palmon/palmonData.ts</code>.
              </>
            ) : (
              'Filter verified team compositions by mode, season, and spending profile.'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('tools')}
          className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#202923] px-3.5 text-xs font-semibold text-[#78E39B] hover:border-[#78E39B]/60 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Wrench className="h-3.5 w-3.5" />
          <span>Open Squad Role Planner</span>
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {TEAM_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'min-h-[38px] px-3 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0',
                category === cat
                  ? 'bg-[#78E39B] text-[#111512] border-[#78E39B]'
                  : 'bg-[#111512] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter teams by season"
              value={season}
              onChange={(e) => setSeason(e.target.value as SeasonFilter)}
              className="min-h-[38px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
            >
              <option value="All">All Seasons</option>
              <option value="S1">Season 1</option>
              <option value="S2">Season 2</option>
              <option value="S3">Season 3</option>
            </select>

            <select
              aria-label="Filter teams by spending strategy"
              value={spending}
              onChange={(e) => setSpending(e.target.value as SpendingFilter)}
              className="min-h-[38px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
            >
              <option value="All">All Spending Profiles</option>
              <option value="F2P">F2P</option>
              <option value="Low Spender">Low Spender</option>
              <option value="P2W">P2W</option>
            </select>

            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className={cn(
                'min-h-[38px] rounded-xl border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                verifiedOnly
                  ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                  : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
              )}
            >
              Verified Only ({verifiedTeamsCount})
            </button>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#78E39B] hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State or Team Cards */}
      {filteredTeams.length === 0 ? (
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-10 text-center space-y-3">
          <Users className="h-8 w-8 text-[#A6B0A8] mx-auto" />
          <p className="text-base font-semibold text-[#F5F7F5]">
            No verified teams added for this selection yet
          </p>
          <p className="text-xs text-[#A6B0A8] max-w-md mx-auto leading-relaxed">
            No verified {category === 'All' ? '' : `${category} `}compositions match the active
            filters. You can reset filters to inspect the structural sample blueprint or plan custom
            slots in the Squad Role Planner.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[40px] rounded-xl border border-[#343E37] bg-[#202923] px-4 text-xs font-semibold text-[#78E39B]"
              >
                Show All Entries
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="min-h-[40px] rounded-xl bg-[#78E39B] px-4 text-xs font-semibold text-[#111512]"
            >
              Open Squad Role Planner
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredTeams.map((team) => {
            const linkedGuides = team.relatedGuideIds
              .map((gid) => guides.find((g) => g.id === gid))
              .filter((g): g is Guide => Boolean(g));

            return (
              <article
                key={team.id}
                className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#A6B0A8]">
                      <span className="font-semibold text-[#78E39B]">{team.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-[#F5C76B]">{team.spendingStrategy}</span>
                      <span aria-hidden="true"> · </span>
                      <span>Season: {team.season}</span>
                      <span aria-hidden="true"> · </span>
                      <span className={getVerificationTextTone(team.verificationStatus)}>
                        {team.verificationStatus}
                      </span>
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#F5F7F5]">
                      {team.name}
                    </h3>
                  </div>

                  <span className="text-xs text-[#A6B0A8] shrink-0">Source: {team.source}</span>
                </div>

                {/* Members & Positioning Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {team.members.map((member, idx) => {
                    const linkedUnit = member.palmonId
                      ? palmon.find((p) => p.id === member.palmonId)
                      : undefined;
                    const element = linkedUnit?.element || member.element || 'Unknown';

                    const content = (
                      <div className="flex items-center gap-3 min-w-0">
                        <PalmonAvatar
                          name={member.name}
                          element={element}
                          imageUrl={linkedUnit?.imageUrl}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[#9DB8FF]">
                            {member.position} · {member.role}
                          </p>
                          <p className="text-xs font-semibold text-[#F5F7F5] truncate">
                            {member.name}
                          </p>
                          <p className="inline-flex items-center gap-1 text-[11px] text-[#A6B0A8]">
                            <PalmonElementIcon element={element} className="h-3 w-3" />
                            <span>{element}</span>
                          </p>
                        </div>
                      </div>
                    );

                    return linkedUnit ? (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSelectPalmon(linkedUnit)}
                        className="rounded-xl border border-[#343E37] bg-[#202923] p-3 text-left hover:border-[#78E39B]/50 transition-colors"
                      >
                        {content}
                      </button>
                    ) : (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#343E37] bg-[#202923] p-3"
                      >
                        {content}
                      </div>
                    );
                  })}
                </div>

                {/* Strategy Details */}
                <div className="grid lg:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-[#78E39B]">Main Strategy</p>
                      <p className="mt-1 text-[#A6B0A8] leading-relaxed">{team.mainStrategy}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#9DB8FF]">
                        Formation &amp; Positioning
                      </p>
                      <p className="mt-1 text-[#A6B0A8] leading-relaxed">{team.formationNotes}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#F5C76B]">Recommended Use</p>
                      <p className="mt-1 text-[#A6B0A8] leading-relaxed">{team.recommendedUse}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-[#78E39B] mb-1">Strengths</p>
                      <ul className="space-y-1 text-xs text-[#F5F7F5]/90">
                        {team.strengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#78E39B] shrink-0 mt-0.5" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#F5C76B] mb-1">
                        Weaknesses &amp; Caveats
                      </p>
                      <ul className="space-y-1 text-xs text-[#A6B0A8]">
                        {team.weaknesses.map((w, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <AlertTriangle className="h-3.5 w-3.5 text-[#F5C76B] shrink-0 mt-0.5" />
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#F5F7F5]">Substitutions</p>
                      <p className="mt-1 text-xs text-[#A6B0A8] leading-relaxed">
                        {team.substitutions}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Linked Guides + Squad Planner Action */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#343E37]">
                  <div className="flex flex-wrap items-center gap-2">
                    {linkedGuides.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => onNavigate('guide-detail', g.id)}
                        className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3 text-xs font-medium text-[#78E39B] hover:border-[#78E39B]"
                      >
                        <span>{g.title}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('tools')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9DB8FF] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Test in Squad Planner</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
