import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  AlertTriangle,
  Shield,
  Swords,
  Skull,
  Hammer,
  CheckCircle2,
  Scale,
  Users,
  BookOpen,
  GitBranch,
  ImageOff,
} from 'lucide-react';
import { Guide, NavRoute, PalmonEntry } from '../../types/companion';
import { PalmonAvatar } from '../common/PalmonAvatar';
import {
  PalmonElementIcon,
  PalmonSkillIcon,
  getElementBackdropGradient,
  getEvolutionStageLabel,
  getPalmonImageUrl,
  getRarityBadgeStyle,
} from './PalmonElementIcon';
import { cn, formatDateShort, getVerificationTextTone } from '../../lib/utils';

interface PalmonProfileViewProps {
  unit: PalmonEntry;
  allPalmon: PalmonEntry[];
  guides: Guide[];
  isOwned: boolean;
  isCompared: boolean;
  backLabel: string;
  onBack: () => void;
  onToggleOwned: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onSelectPalmon: (unit: PalmonEntry) => void;
  onOpenTeamSynergy: () => void;
  onNavigate: (route: NavRoute, id?: string) => void;
}

export const PalmonProfileView: React.FC<PalmonProfileViewProps> = ({
  unit,
  allPalmon,
  guides,
  isOwned,
  isCompared,
  backLabel,
  onBack,
  onToggleOwned,
  onToggleCompare,
  onSelectPalmon,
  onOpenTeamSynergy,
  onNavigate,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);

  useEffect(() => {
    setHeroImgError(false);
  }, [unit.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBack]);

  const heroImageUrl = getPalmonImageUrl(unit);
  const rarityStyle = getRarityBadgeStyle(unit.rarity);
  const evolutionLabel = getEvolutionStageLabel(unit.evolutionStage);
  const rolesDisplay =
    unit.roles && unit.roles.length > 0 ? unit.roles.join(', ') : unit.role;
  const sourcesDisplay =
    unit.sources && unit.sources.length > 0
      ? unit.sources.join(', ')
      : unit.source || 'Not available';

  const isVerifiedEntry =
    unit.verificationStatus === 'Official' ||
    unit.verificationStatus === 'Verified Community';

  const hasVerifiedStrengthsWeaknesses =
    isVerifiedEntry && (unit.strengths.length > 0 || unit.weaknesses.length > 0);

  const relatedGuides = useMemo(
    () =>
      unit.relatedGuideIds
        .map((gid) => guides.find((g) => g.id === gid))
        .filter((g): g is Guide => Boolean(g)),
    [unit.relatedGuideIds, guides]
  );

  // Related Palmon built from evolution links, synergy teammates, or shared element/role
  const relatedPalmon = useMemo(() => {
    const items: Array<{ entry: PalmonEntry; relation: string }> = [];
    const seen = new Set<string>([unit.id]);

    const addIfMatch = (candidate: PalmonEntry | undefined, relation: string) => {
      if (!candidate || seen.has(candidate.id)) return;
      seen.add(candidate.id);
      items.push({ entry: candidate, relation });
    };

    (unit.evolutionLine || []).forEach((node) => {
      if (node.palmonId) {
        addIfMatch(
          allPalmon.find((p) => p.id === node.palmonId),
          `Evolution (${node.stage})`
        );
      }
    });

    (unit.recommendedTeammates || []).forEach((pid) => {
      addIfMatch(
        allPalmon.find((p) => p.id === pid),
        'Synergy Teammate'
      );
    });

    allPalmon.forEach((p) => {
      if (items.length >= 4) return;
      if (unit.verificationStatus !== 'Sample Content' && p.verificationStatus === 'Sample Content') {
        return;
      }
      if (p.element === unit.element && p.element !== 'Unknown') {
        addIfMatch(p, `Same Element (${p.element})`);
      } else if (p.role === unit.role && p.role !== 'Unknown') {
        addIfMatch(p, `Same Role (${p.role})`);
      }
    });

    return items.slice(0, 4);
  }, [unit, allPalmon]);

  const hasAnyUsageText = Boolean(
    unit.usage?.pve ||
      unit.pveUsage ||
      unit.usage?.pvp ||
      unit.pvpUsage ||
      unit.usage?.boss ||
      unit.bossUsage ||
      unit.usage?.camp ||
      unit.campUsage
  );

  const usageModes = hasAnyUsageText
    ? [
        {
          key: 'pve',
          label: 'PvE',
          icon: Shield,
          accent: 'text-[#78E39B]',
          text: unit.usage?.pve || unit.pveUsage,
          suitability: unit.suitability?.pve,
        },
        {
          key: 'pvp',
          label: 'PvP',
          icon: Swords,
          accent: 'text-[#9DB8FF]',
          text: unit.usage?.pvp || unit.pvpUsage,
          suitability: unit.suitability?.pvp,
        },
        {
          key: 'boss',
          label: 'Boss',
          icon: Skull,
          accent: 'text-[#F5C76B]',
          text: unit.usage?.boss || unit.bossUsage,
          suitability: unit.suitability?.boss,
        },
        {
          key: 'camp',
          label: 'Camp / Worker',
          icon: Hammer,
          accent: 'text-[#78E39B]',
          text: unit.usage?.camp || unit.campUsage || '',
          suitability: unit.suitability?.camp,
        },
      ].filter((m) => Boolean(m.text))
    : [];

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#191F1B] px-4 text-xs font-semibold text-[#F5F7F5] hover:bg-[#202923] transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleCompare(unit.id)}
            aria-pressed={isCompared}
            className={cn(
              'min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
              isCompared
                ? 'border-[#78E39B] bg-[#78E39B]/15 text-[#78E39B]'
                : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
            )}
          >
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isCompared ? 'Comparing' : 'Compare'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleOwned(unit.id)}
            aria-pressed={isOwned}
            className={cn(
              'min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
              isOwned
                ? 'border-[#78E39B] bg-[#78E39B]/15 text-[#78E39B]'
                : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
            )}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isOwned ? 'Owned' : 'Mark Owned'}</span>
          </button>
        </div>
      </div>

      {/* 1. Profile Header */}
      <header className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          {/* Artwork / Missing Artwork Placeholder */}
          <div
            className={cn(
              'relative h-28 w-28 sm:h-32 sm:w-32 rounded-2xl border border-[#343E37] overflow-hidden shrink-0 bg-gradient-to-br flex items-center justify-center',
              getElementBackdropGradient(unit.element)
            )}
          >
            {unit.backgroundImageUrl && (
              <img
                src={unit.backgroundImageUrl}
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-85"
              />
            )}
            {heroImageUrl && !heroImgError ? (
              <img
                src={heroImageUrl}
                alt={unit.name}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="relative z-[1] h-full w-full object-contain p-1.5"
              />
            ) : (
              <div className="relative z-[1] flex flex-col items-center justify-center gap-1.5 px-2 text-center">
                <PalmonElementIcon element={unit.element} className="h-8 w-8" />
                <span className="inline-flex items-center gap-1 text-[10px] text-[#A6B0A8]/85">
                  <ImageOff className="h-3 w-3" aria-hidden="true" />
                  <span>Artwork pending</span>
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A6B0A8]">
              <span
                className={cn(
                  'rounded-md border px-2 py-0.5 text-[11px] font-semibold',
                  rarityStyle.bg,
                  rarityStyle.border,
                  rarityStyle.text
                )}
              >
                {unit.rarity}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#F5F7F5]">
                <PalmonElementIcon element={unit.element} />
                <span>{unit.element}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{evolutionLabel}</span>
              <span aria-hidden="true">·</span>
              <span className={getVerificationTextTone(unit.verificationStatus)}>
                {unit.verificationStatus}
              </span>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F7F5] [text-wrap:balance]">
              {unit.name}
            </h3>

            <p className="text-xs text-[#A6B0A8] tabular-nums">
              {unit.formationRow && unit.formationRow !== 'Unknown' ? (
                <>
                  Position: <span className="text-[#F5F7F5]">{unit.formationRow}</span>
                  <span aria-hidden="true"> · </span>
                </>
              ) : null}
              Role: <span className="text-[#F5F7F5]">{rolesDisplay}</span>
              <span aria-hidden="true"> · </span>
              Seasons:{' '}
              <span className="text-[#F5F7F5]">
                {unit.seasons.length > 0 ? unit.seasons.join(', ') : 'Not available'}
              </span>
              <span aria-hidden="true"> · </span>
              Updated {formatDateShort(unit.updatedAt)}
            </p>
          </div>
        </div>

        {(unit.isIncomplete ||
          unit.verificationStatus === 'Sample Content' ||
          unit.verificationStatus === 'Unverified') && (
          <div className="rounded-xl border border-[#F5C76B]/40 bg-[#F5C76B]/10 p-3.5 flex items-start gap-2.5 text-xs text-[#F5C76B]">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Partial Palmanac Entry: Verified roster details (rarity, element, evolution stage,
              and formation position) are shown; unconfirmed skills, seasons, and mode ratings are
              marked Not available rather than guessed.
            </span>
          </div>
        )}
      </header>

      {/* 2. Overview */}
      <section className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4">
        <h4 className="font-display text-lg font-bold text-[#F5F7F5]">Overview</h4>
        <div className="grid md:grid-cols-2 gap-6 text-sm">
          <div className="space-y-3">
            <div>
              <p className="text-xs font-semibold text-[#78E39B]">Description</p>
              <p className="mt-1 text-[#A6B0A8] leading-relaxed">
                {unit.description || unit.recommendedUse || 'Not available'}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#9DB8FF]">Role Explanation</p>
              <p className="mt-1 text-[#A6B0A8] leading-relaxed">
                {unit.roleExplanation || 'Not available'}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs border-t md:border-t-0 md:border-l border-[#343E37] pt-4 md:pt-0 md:pl-6">
            <div>
              <dt className="text-[#A6B0A8]">Element</dt>
              <dd className="mt-0.5 font-semibold text-[#F5F7F5] inline-flex items-center gap-1">
                <PalmonElementIcon element={unit.element} />
                <span>{unit.element}</span>
              </dd>
            </div>
            <div>
              <dt className="text-[#A6B0A8]">Rarity</dt>
              <dd className={cn('mt-0.5 font-semibold', rarityStyle.text)}>{unit.rarity}</dd>
            </div>
            <div>
              <dt className="text-[#A6B0A8]">Evolution Stage</dt>
              <dd className="mt-0.5 font-semibold text-[#F5F7F5]">{evolutionLabel}</dd>
            </div>
            <div>
              <dt className="text-[#A6B0A8]">F2P Usability</dt>
              <dd className="mt-0.5 font-semibold text-[#F5C76B]">{unit.f2pUsability}</dd>
            </div>
            <div>
              <dt className="text-[#A6B0A8]">Formation Row</dt>
              <dd className="mt-0.5 font-semibold text-[#F5F7F5]">
                {unit.formationRow || 'Unknown'}
              </dd>
            </div>
            <div>
              <dt className="text-[#A6B0A8]">Seasons</dt>
              <dd className="mt-0.5 font-semibold text-[#F5F7F5] tabular-nums">
                {unit.seasons.length > 0 ? unit.seasons.join(', ') : 'Not available'}
              </dd>
            </div>
            <div>
              <dt className="text-[#A6B0A8]">Sources</dt>
              <dd className="mt-0.5 text-[#F5F7F5]">{sourcesDisplay}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 3. Evolution Line */}
      <section className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-[#9DB8FF]" aria-hidden="true" />
          <h4 className="font-display text-lg font-bold text-[#F5F7F5]">Evolution</h4>
        </div>

        {unit.evolutionLine && unit.evolutionLine.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {unit.evolutionLine.map((node, idx) => {
              const linkedEntry = node.palmonId
                ? allPalmon.find((p) => p.id === node.palmonId)
                : undefined;
              const isCurrent = linkedEntry?.id === unit.id;

              const inner = (
                <div className="flex items-center gap-3 min-w-0">
                  <PalmonAvatar
                    name={node.name}
                    element={linkedEntry?.element || unit.element}
                    imageUrl={node.imageUrl || (linkedEntry ? getPalmonImageUrl(linkedEntry) : undefined)}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-[#9DB8FF]">{node.stage}</p>
                    <p className="text-xs sm:text-sm font-semibold text-[#F5F7F5] truncate">
                      {node.name}
                    </p>
                    {node.verificationStatus && (
                      <p className={cn('text-[11px]', getVerificationTextTone(node.verificationStatus))}>
                        {node.verificationStatus}
                      </p>
                    )}
                  </div>
                  {linkedEntry && !isCurrent && (
                    <ArrowRight className="h-3.5 w-3.5 text-[#A6B0A8] shrink-0" aria-hidden="true" />
                  )}
                </div>
              );

              return linkedEntry && !isCurrent ? (
                <button
                  key={`${node.stage}-${idx}`}
                  type="button"
                  onClick={() => onSelectPalmon(linkedEntry)}
                  className="rounded-xl border border-[#343E37] bg-[#202923] p-3.5 text-left hover:border-[#78E39B]/50 transition-colors"
                >
                  {inner}
                </button>
              ) : (
                <div
                  key={`${node.stage}-${idx}`}
                  className={cn(
                    'rounded-xl border p-3.5',
                    isCurrent
                      ? 'border-[#78E39B]/60 bg-[#202923]'
                      : 'border-[#343E37] bg-[#202923]'
                  )}
                >
                  {inner}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-[#A6B0A8]">
            Evolution line data is not available or not yet verified for this Palmon. Only
            confirmed stages (Unevolved, Evolution, or Mega Evolution) are displayed.
          </p>
        )}
      </section>

      {/* 4. Skills & Abilities */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-lg font-bold text-[#F5F7F5] tabular-nums">
            Skills &amp; Abilities ({unit.skills.length})
          </h4>
          <span className="text-xs text-[#A6B0A8]">
            Verified skill effects shown only when confirmed
          </span>
        </div>

        {unit.skills.length === 0 ? (
          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 text-xs text-[#A6B0A8]">
            Skill information is not available yet for this Palmon.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unit.skills.map((sk) => {
              const verifiedSkillEffect =
                (sk.verificationStatus === 'Official' ||
                  sk.verificationStatus === 'Verified Community') &&
                (sk.verifiedEffects || sk.effect);

              return (
                <article
                  key={sk.id}
                  className="rounded-2xl border border-[#343E37] bg-[#202923] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 rounded-xl border border-[#343E37] bg-[#191F1B] flex items-center justify-center shrink-0">
                        <PalmonSkillIcon iconName={sk.iconName} type={sk.type} />
                      </div>
                      <div className="min-w-0">
                        <h5 className="text-sm font-semibold text-[#F5F7F5] truncate">{sk.name}</h5>
                        <p className="text-xs text-[#A6B0A8]">
                          <span>{sk.type}</span>
                          {sk.cooldownOrCost ? (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="tabular-nums">{sk.cooldownOrCost}</span>
                            </>
                          ) : null}
                          <span aria-hidden="true"> · </span>
                          <span className={getVerificationTextTone(sk.verificationStatus)}>
                            {sk.verificationStatus}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">
                    {sk.description}
                  </p>

                  {verifiedSkillEffect ? (
                    <p className="text-xs text-[#78E39B] pt-2 border-t border-[#343E37]">
                      Effect: {verifiedSkillEffect}
                    </p>
                  ) : (
                    <p className="text-[11px] text-[#A6B0A8]/80 pt-2 border-t border-[#343E37]">
                      Exact skill effects and multipliers unverified — check in-game tooltip.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Usage */}
      <section className="space-y-3">
        <h4 className="font-display text-lg font-bold text-[#F5F7F5]">Usage</h4>
        {usageModes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {usageModes.map((mode) => {
              const Icon = mode.icon;
              return (
                <div
                  key={mode.key}
                  className="rounded-2xl border border-[#343E37] bg-[#202923] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className={cn('inline-flex items-center gap-1.5', mode.accent)}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{mode.label}</span>
                    </span>
                    {mode.suitability && (
                      <span className="text-[11px] font-normal text-[#A6B0A8]">
                        {mode.suitability}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#A6B0A8] leading-relaxed">{mode.text}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 text-xs text-[#A6B0A8]">
            Mode usage ratings (PvE, PvP, Boss, Camp) are not yet available for this Palmon.
          </div>
        )}
      </section>

      {/* 6. Strengths & Weaknesses (Only shown when verified information exists) */}
      <section className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4">
        <h4 className="font-display text-lg font-bold text-[#F5F7F5]">
          Strengths &amp; Weaknesses
        </h4>

        {hasVerifiedStrengthsWeaknesses ? (
          <div className="grid md:grid-cols-2 gap-5">
            {unit.strengths.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#78E39B]">Strengths</p>
                <ul className="space-y-2 text-xs sm:text-sm text-[#F5F7F5]/90">
                  {unit.strengths.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="h-4 w-4 text-[#78E39B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {unit.weaknesses.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#F5C76B]">Weaknesses</p>
                <ul className="space-y-2 text-xs sm:text-sm text-[#A6B0A8]">
                  {unit.weaknesses.map((w, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <AlertTriangle
                        className="h-4 w-4 text-[#F5C76B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-[#A6B0A8]">
            Verified strengths and weaknesses are not yet available for this Palmon. Only confirmed
            in-game or verified community evaluations are shown here.
          </p>
        )}
      </section>

      {/* 7. Related Palmon */}
      <section className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#78E39B]" aria-hidden="true" />
            <h4 className="font-display text-lg font-bold text-[#F5F7F5]">Related Palmon</h4>
          </div>
          <button
            type="button"
            onClick={onOpenTeamSynergy}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3 text-xs font-semibold text-[#78E39B] hover:border-[#78E39B]/60 whitespace-nowrap shrink-0"
          >
            <span>Open Team Synergy</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {unit.teamSynergy && (
          <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">{unit.teamSynergy}</p>
        )}

        {relatedPalmon.length === 0 ? (
          <p className="text-xs text-[#A6B0A8]">
            No related Palmon entries found in the current database.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedPalmon.map(({ entry, relation }) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelectPalmon(entry)}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#343E37] bg-[#202923] p-3.5 text-left hover:border-[#78E39B]/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PalmonAvatar
                    name={entry.name}
                    element={entry.element}
                    imageUrl={getPalmonImageUrl(entry)}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#9DB8FF]">{relation}</p>
                    <p className="text-xs sm:text-sm font-semibold text-[#F5F7F5] truncate">
                      {entry.name}
                    </p>
                    <p className="text-[11px] text-[#A6B0A8]">
                      {entry.rarity} · {entry.element} · {entry.role}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#A6B0A8] shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Related Guides */}
      {relatedGuides.length > 0 && (
        <section className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#F5C76B]" aria-hidden="true" />
            <h4 className="font-display text-lg font-bold text-[#F5F7F5]">Related Guides</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {relatedGuides.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onNavigate('guide-detail', g.id)}
                className="rounded-xl border border-[#343E37] bg-[#202923] p-4 text-left hover:border-[#78E39B]/50 transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#78E39B] font-semibold">
                    {g.category} · {g.season} · {g.spendingStrategy}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#F5F7F5] truncate">{g.title}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#A6B0A8] shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
