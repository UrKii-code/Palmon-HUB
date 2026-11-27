import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Square,
  ArrowRight,
  AlertTriangle,
  Compass,
  Layers,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { NavRoute, SeasonId, SpendingProfile } from '../types/companion';
import { GuideCard } from '../components/guides/GuideCard';
import { cn, getVerificationTextTone } from '../lib/utils';

interface SeasonsViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
  initialSeason?: SeasonId;
}

export const SeasonsView: React.FC<SeasonsViewProps> = ({ onNavigate, initialSeason }) => {
  const { seasons, guides, preferences, setSeason, setSpendingProfile, toggleSeasonPrepItem } =
    useCompanion();

  const [activeSeason, setActiveSeason] = useState<SeasonId>(
    initialSeason || preferences.currentSeason
  );
  const [strategy, setStrategy] = useState<SpendingProfile>(preferences.spendingProfile);

  useEffect(() => {
    if (initialSeason) setActiveSeason(initialSeason);
  }, [initialSeason]);

  const seasonData = seasons.find((s) => s.id === activeSeason) || seasons[0];

  const seasonGuides = useMemo(
    () => guides.filter((g) => g.season === activeSeason || g.season === 'All'),
    [guides, activeSeason]
  );

  const strategyBlock = seasonData.strategyBySpending[strategy];

  return (
    <div className="space-y-8">
      {/* Header + Season Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#F5C76B]">DEDICATED SEASON HUB</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F7F5] mt-1">
            {seasonData.name}
          </h2>
          <p className="mt-1 text-sm text-[#A6B0A8]">{seasonData.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Season selector"
            className="inline-flex rounded-xl border border-[#343E37] bg-[#191F1B] p-1 gap-1"
          >
            {(['S1', 'S2', 'S3'] as SeasonId[]).map((sid) => (
              <button
                key={sid}
                type="button"
                role="tab"
                aria-selected={activeSeason === sid}
                onClick={() => {
                  setActiveSeason(sid);
                  setSeason(sid);
                }}
                className={cn(
                  'min-h-[38px] rounded-lg px-4 text-xs font-semibold transition-colors',
                  activeSeason === sid
                    ? 'bg-[#78E39B] text-[#111512]'
                    : 'text-[#A6B0A8] hover:text-[#F5F7F5]'
                )}
              >
                Season {sid.slice(1)}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Spending strategy"
            className="inline-flex rounded-xl border border-[#343E37] bg-[#191F1B] p-1 gap-1"
          >
            {(['F2P', 'Low Spender', 'P2W'] as SpendingProfile[]).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  setStrategy(sp);
                  setSpendingProfile(sp);
                }}
                className={cn(
                  'min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap',
                  strategy === sp
                    ? 'bg-[#202923] text-[#F5C76B]'
                    : 'text-[#A6B0A8] hover:text-[#F5F7F5]'
                )}
              >
                {sp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Overview & Introduction */}
      <section className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#78E39B] flex items-center gap-1.5">
              <Compass className="h-4 w-4" />
              <span>Season Overview &amp; Introduction</span>
            </span>
            <span className={getVerificationTextTone(seasonData.verificationStatus)}>
              {seasonData.verificationStatus}
            </span>
          </div>
          <p className="text-sm text-[#F5F7F5]/90 leading-relaxed">{seasonData.overview}</p>
          <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">
            {seasonData.introduction}
          </p>

          {/* Strategy Highlight */}
          <div className="rounded-xl border border-[#343E37] bg-[#202923] p-4 space-y-2">
            <p className="text-xs font-semibold text-[#F5C76B]">{strategyBlock.headline}</p>
            <ul className="space-y-1 text-xs text-[#F5F7F5]/90 list-disc pl-4">
              {strategyBlock.priorities.map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
            </ul>
            <p className="text-xs text-[#A6B0A8] pt-1">
              <span className="text-orange-300 font-medium">Caution:</span> {strategyBlock.caution}
            </p>
          </div>
        </div>

        {/* Local Browser Prep Checklist */}
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[#F5F7F5]">Preparation Checklist</h3>
            <p className="text-[11px] text-[#A6B0A8] mt-0.5">
              Saved locally in your browser for {seasonData.id}.
            </p>
          </div>
          <div className="space-y-2.5">
            {seasonData.preparationChecklist.map((item, idx) => {
              const checkId = `${seasonData.id}_prep_${idx}`;
              const checked = preferences.seasonPrepCheckedIds.includes(checkId);
              return (
                <button
                  key={checkId}
                  type="button"
                  onClick={() => toggleSeasonPrepItem(checkId)}
                  className="w-full flex items-start gap-2.5 text-left rounded-xl border border-[#343E37] bg-[#111512] p-3 hover:border-[#78E39B]/40 transition-colors"
                >
                  {checked ? (
                    <CheckSquare className="h-4 w-4 text-[#78E39B] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="h-4 w-4 text-[#A6B0A8] shrink-0 mt-0.5" />
                  )}
                  <span
                    className={cn(
                      'text-xs leading-relaxed',
                      checked ? 'line-through text-[#A6B0A8]' : 'text-[#F5F7F5]'
                    )}
                  >
                    {item}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5-Stage Visual Progression Roadmap */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#78E39B]" />
          <h3 className="font-display text-lg font-bold text-[#F5F7F5]">
            5-Stage Season Progression Roadmap
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {seasonData.roadmap.map((phase, idx) => {
            const priorityText =
              strategy === 'F2P'
                ? phase.f2pPriority
                : strategy === 'Low Spender'
                  ? phase.lowSpenderPriority
                  : phase.p2wPriority;

            return (
              <div
                key={phase.phase}
                className="rounded-2xl border border-[#343E37] bg-[#202923] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-[#78E39B]">
                      0{idx + 1} · {phase.timingNote}
                    </span>
                    <span className={getVerificationTextTone(phase.verificationStatus)}>
                      {phase.verificationStatus}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#F5F7F5]">{phase.label}</h4>
                  <ul className="space-y-1 text-xs text-[#A6B0A8] list-disc pl-4">
                    {phase.objectives.map((obj, i) => (
                      <li key={i}>{obj}</li>
                    ))}
                  </ul>
                  <div className="rounded-xl border border-[#343E37] bg-[#111512] p-2.5 text-[11px]">
                    <span className="font-semibold text-[#F5C76B]">{strategy}:</span>{' '}
                    <span className="text-[#F5F7F5]/90">{priorityText}</span>
                  </div>
                </div>

                {phase.linkedGuideIds.length > 0 && (
                  <div className="pt-2 border-t border-[#343E37] space-y-1">
                    {phase.linkedGuideIds.map((gid) => {
                      const g = guides.find((item) => item.id === gid);
                      if (!g) return null;
                      return (
                        <button
                          key={gid}
                          type="button"
                          onClick={() => onNavigate('guide-detail', gid)}
                          className="w-full flex items-center justify-between text-left text-[11px] font-medium text-[#78E39B] hover:underline"
                        >
                          <span className="truncate">{g.title}</span>
                          <ArrowRight className="h-3 w-3 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Mechanics & Seasonal Reference Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-2.5">
          <h3 className="text-sm font-semibold text-[#78E39B]">Season Mechanics</h3>
          {seasonData.mechanics.length === 0 ? (
            <p className="text-xs text-[#A6B0A8]">
              No confirmed mechanics logged yet for {seasonData.id}.
            </p>
          ) : (
            <div className="space-y-2.5">
              {seasonData.mechanics.map((m, idx) => (
                <div key={idx} className="rounded-xl border border-[#343E37] bg-[#111512] p-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#F5F7F5]">{m.title}</span>
                    <span className={getVerificationTextTone(m.verificationStatus)}>
                      {m.verificationStatus}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#A6B0A8] leading-relaxed">{m.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-[#9DB8FF]">
            Seasonal Palmon, Resources &amp; Buildings
          </h3>
          <div>
            <p className="font-semibold text-[#F5F7F5] mb-1">Palmon Notes</p>
            <ul className="list-disc pl-4 space-y-1 text-[#A6B0A8]">
              {seasonData.seasonalPalmonNotes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-[#F5F7F5] mb-1">Resources</p>
            <ul className="list-disc pl-4 space-y-1 text-[#A6B0A8]">
              {seasonData.seasonalResources.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-[#F5F7F5] mb-1">Key Buildings</p>
            <ul className="list-disc pl-4 space-y-1 text-[#A6B0A8]">
              {seasonData.buildings.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-[#F5C76B]">
            Events, Bosses, Titles &amp; Mistakes
          </h3>
          <div>
            <p className="font-semibold text-[#F5F7F5] mb-1">Events &amp; Bosses</p>
            <ul className="list-disc pl-4 space-y-1 text-[#A6B0A8]">
              {[...seasonData.events, ...seasonData.bosses].map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-[#F5F7F5] mb-1">Titles &amp; Combat</p>
            <ul className="list-disc pl-4 space-y-1 text-[#A6B0A8]">
              {[...seasonData.titles, ...seasonData.combatNotes].map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="pt-2 border-t border-[#343E37]">
            <p className="font-semibold text-orange-300 flex items-center gap-1.5 mb-1">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Common Mistakes</span>
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[#A6B0A8]">
              {seasonData.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Season Guides */}
      <section className="space-y-4 pt-4 border-t border-[#343E37]">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#F5F7F5]">
            {seasonData.id} &amp; Evergreen Guides ({seasonGuides.length})
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('guides')}
            className="text-xs font-medium text-[#78E39B] hover:underline"
          >
            Open Full Guide Library
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {seasonGuides.map((g) => (
            <GuideCard key={g.id} guide={g} onSelect={(id) => onNavigate('guide-detail', id)} />
          ))}
        </div>
      </section>
    </div>
  );
};
