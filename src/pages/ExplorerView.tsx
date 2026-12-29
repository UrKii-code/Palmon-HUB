import React, { useEffect, useMemo, useState } from 'react';
import {
  Map as MapIcon,
  Crown,
  ArrowRight,
  Scale,
  X,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useToast } from '../context/ToastContext';
import {
  NavRoute,
  TitleEntry,
} from '../types/companion';
import { GuideCard } from '../components/guides/GuideCard';
import {
  TitleBadgeCard,
  TitleBadgeEmblem,
  TitleVisualTier,
} from '../components/titles/TitleBadgeCard';
import { cn, getVerificationTextTone } from '../lib/utils';

interface ExplorerViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
  initialTitleId?: string | null;
}

const REALM_LEADER_ID = 'title-hegemon';
const REALM_SVS_WINNER_IDS = ['title-war-god', 'title-warden'];
const REALM_OFFICER_IDS = [
  'title-consort',
  'title-strategist',
  'title-general',
  'title-architect',
  'title-scientist',
  'title-steward',
];
const REALM_OUTLAW_IDS = ['title-loafer', 'title-insurgent', 'title-bandit'];

const DESERT_LEADER_ID = 'title-king-of-the-desert';
const DESERT_OFFICIAL_IDS = [
  'title-sage-of-oasis',
  'title-craftsman-of-ra',
  'title-supreme-commander',
  'title-fortress-warlord',
];
const DESERT_CURSE_IDS = [
  'title-curse-of-set',
  'title-mummy-s-bindings',
  'title-bloodbound-curse',
  'title-dull-witted-crowd',
];

function parseEffectRows(effectText: string): Array<{ label: string; value: string | null }> {
  const clean = effectText.trim();
  if (!clean || clean === 'No stat effect listed' || /^n\/a$/i.test(clean)) {
    return [];
  }
  return clean
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const match = part.match(/^(.+?)\s+([+-]?\d+%?)$/);
      if (match) {
        return { label: match[1].trim(), value: match[2].trim() };
      }
      return { label: part, value: null };
    });
}

function getTierForTitle(t: TitleEntry): TitleVisualTier {
  if (t.id === REALM_LEADER_ID || t.id === DESERT_LEADER_ID) return 'ruler';
  if (REALM_SVS_WINNER_IDS.includes(t.id) || t.category === 'Realm Title (SvS Winner)') {
    return 'winner';
  }
  if (
    REALM_OUTLAW_IDS.includes(t.id) ||
    DESERT_CURSE_IDS.includes(t.id) ||
    t.benefits.includes('-') ||
    t.benefits.toLowerCase().startsWith('cannot ')
  ) {
    return 'penalty';
  }
  if (REALM_OFFICER_IDS.includes(t.id) || DESERT_OFFICIAL_IDS.includes(t.id)) {
    return 'officer';
  }
  return 'event';
}

export const ExplorerView: React.FC<ExplorerViewProps> = ({ onNavigate, initialTitleId }) => {
  const { titles, explorerTopics, guides } = useCompanion();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'titles' | 'explorer'>(initialTitleId ? 'titles' : 'titles');
  const [selectedTitle, setSelectedTitle] = useState<TitleEntry | null>(() =>
    initialTitleId ? titles.find((t) => t.id === initialTitleId) || null : null
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    if (!initialTitleId) return;
    const match = titles.find((t) => t.id === initialTitleId);
    if (match) {
      setTab('titles');
      setSelectedTitle(match);
    }
  }, [initialTitleId, titles]);

  const toggleCompareTitle = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        showToast('Compare up to 3 titles at once', 'warning');
        return prev;
      }
      return [...prev, id];
    });
  };

  const comparedTitles = compareIds
    .map((id) => titles.find((t) => t.id === id))
    .filter((t): t is TitleEntry => Boolean(t));

  const explorerGuides = useMemo(
    () => guides.filter((g) => g.category === 'Explorer' || g.category === 'Titles'),
    [guides]
  );

  const titlesById = useMemo(
    () => new Map(titles.map((t) => [t.id, t])),
    [titles]
  );

  const pickTitles = (ids: string[]) =>
    ids.map((id) => titlesById.get(id)).filter((t): t is TitleEntry => Boolean(t));

  const realmLeader = titlesById.get(REALM_LEADER_ID) || null;
  const realmSvsWinners = pickTitles(REALM_SVS_WINNER_IDS);
  const realmOfficers = pickTitles(REALM_OFFICER_IDS);
  const realmOutlaws = pickTitles(REALM_OUTLAW_IDS);
  const realmStructuredIds = new Set([
    REALM_LEADER_ID,
    ...REALM_SVS_WINNER_IDS,
    ...REALM_OFFICER_IDS,
    ...REALM_OUTLAW_IDS,
  ]);
  const realmExtraTitles = titles.filter(
    (t) =>
      (t.category === 'Realm Title' || t.category === 'Realm Title (SvS Winner)') &&
      !realmStructuredIds.has(t.id)
  );
  const hasRealmSection =
    Boolean(realmLeader) ||
    realmSvsWinners.length > 0 ||
    realmOfficers.length > 0 ||
    realmOutlaws.length > 0 ||
    realmExtraTitles.length > 0;

  const desertLeader = titlesById.get(DESERT_LEADER_ID) || null;
  const desertOfficials = pickTitles(DESERT_OFFICIAL_IDS);
  const desertCurses = pickTitles(DESERT_CURSE_IDS);
  const desertStructuredIds = new Set([
    DESERT_LEADER_ID,
    ...DESERT_OFFICIAL_IDS,
    ...DESERT_CURSE_IDS,
  ]);
  const desertExtraTitles = titles.filter(
    (t) => t.category === 'Desert Title' && !desertStructuredIds.has(t.id)
  );
  const hasDesertSection =
    Boolean(desertLeader) ||
    desertOfficials.length > 0 ||
    desertCurses.length > 0 ||
    desertExtraTitles.length > 0;

  const otherTitles = titles.filter(
    (t) =>
      t.category !== 'Realm Title' &&
      t.category !== 'Realm Title (SvS Winner)' &&
      t.category !== 'Desert Title'
  );

  const selectedTitleTier: TitleVisualTier = selectedTitle
    ? getTierForTitle(selectedTitle)
    : 'event';
  const selectedEffectRows = selectedTitle ? parseEffectRows(selectedTitle.benefits) : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
            Explorer &amp; Titles Reference
          </h2>
          <p className="mt-1 text-sm text-[#A6B0A8]">
            Realm Titles database, title comparison, map sectors, temples, daily investigations,
            intel missions, and radar mechanics.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Explorer sections"
          className="inline-flex rounded-xl border border-[#343E37] bg-[#191F1B] p-1 gap-1 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'titles'}
            onClick={() => setTab('titles')}
            className={cn(
              'min-h-[38px] inline-flex items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap',
              tab === 'titles'
                ? 'bg-[#202923] text-[#F5C76B]'
                : 'text-[#A6B0A8] hover:text-[#F5F7F5]'
            )}
          >
            <Crown className="h-3.5 w-3.5" />
            <span>Titles Database</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'explorer'}
            onClick={() => setTab('explorer')}
            className={cn(
              'min-h-[38px] inline-flex items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap',
              tab === 'explorer'
                ? 'bg-[#202923] text-[#78E39B]'
                : 'text-[#A6B0A8] hover:text-[#F5F7F5]'
            )}
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>Map, Temples &amp; Radar</span>
          </button>
        </div>
      </div>

      {/* Titles Comparison Panel */}
      {tab === 'titles' && comparedTitles.length > 0 && (
        <section className="rounded-2xl border border-[#F5C76B]/40 bg-[#191F1B] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-[#F5C76B]" />
              <h3 className="text-sm font-semibold text-[#F5F7F5]">
                Side-by-Side Title Comparison ({comparedTitles.length}/3)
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
                  <th className="py-2 pr-4 font-semibold">Field</th>
                  {comparedTitles.map((t) => (
                    <th key={t.id} className="py-2 px-3 font-semibold text-[#F5F7F5] min-w-[180px]">
                      {t.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#343E37]">
                <tr>
                  <td className="py-2 pr-4 text-[#A6B0A8]">Category</td>
                  {comparedTitles.map((t) => (
                    <td key={t.id} className="py-2 px-3 text-[#F5C76B]">
                      {t.category}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-[#A6B0A8]">Duration</td>
                  {comparedTitles.map((t) => (
                    <td key={t.id} className="py-2 px-3 text-[#F5F7F5]/90">
                      {t.duration}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-[#A6B0A8]">Benefits</td>
                  {comparedTitles.map((t) => (
                    <td key={t.id} className="py-2 px-3 text-[#78E39B]">
                      {t.benefits}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-[#A6B0A8]">How to Obtain</td>
                  {comparedTitles.map((t) => (
                    <td key={t.id} className="py-2 px-3 text-[#A6B0A8]">
                      {t.howToObtain}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Main Content */}
      {tab === 'titles' ? (
        <div className="space-y-8">
          {titles.length === 0 && (
            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-8 text-center text-sm text-[#A6B0A8]">
              No titles available yet.
            </div>
          )}

          {/* Realm Titles — Structured Hierarchy */}
          {hasRealmSection && (
            <section
              aria-labelledby="realm-titles-heading"
              className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-6"
            >
              <div className="text-center space-y-1">
                <h3
                  id="realm-titles-heading"
                  className="font-display text-xl sm:text-2xl font-bold text-[#F5C76B]"
                >
                  Realm Titles
                </h3>
                <p className="text-xs text-[#A6B0A8]">
                  Click any badge to view effects and details.
                </p>
              </div>

              {/* Hegemon */}
              {realmLeader && (
                <div className="max-w-sm mx-auto">
                  <TitleBadgeCard
                    title={realmLeader}
                    tier="ruler"
                    featured
                    isComparing={compareIds.includes(realmLeader.id)}
                    onSelect={setSelectedTitle}
                  />
                </div>
              )}

              {/* SvS Winner */}
              {realmSvsWinners.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#343E37]">
                  <div className="text-center">
                    <h4 className="font-display text-base sm:text-lg font-bold text-[#9DB8FF]">
                      SvS Winner
                    </h4>
                    <p className="text-[11px] text-[#A6B0A8] mt-0.5">
                      Removed upon the Temple Reset event
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-2xl mx-auto">
                    {realmSvsWinners.map((t) => (
                      <TitleBadgeCard
                        key={t.id}
                        title={t}
                        tier="winner"
                        isComparing={compareIds.includes(t.id)}
                        onSelect={setSelectedTitle}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Officer */}
              {realmOfficers.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#343E37]">
                  <h4 className="text-center font-display text-base sm:text-lg font-bold text-[#78E39B]">
                    Officer
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {realmOfficers.map((t) => (
                      <TitleBadgeCard
                        key={t.id}
                        title={t}
                        tier="officer"
                        isComparing={compareIds.includes(t.id)}
                        onSelect={setSelectedTitle}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Outlaw */}
              {realmOutlaws.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#343E37]">
                  <h4 className="text-center font-display text-base sm:text-lg font-bold text-red-400">
                    Outlaw
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {realmOutlaws.map((t) => (
                      <TitleBadgeCard
                        key={t.id}
                        title={t}
                        tier="penalty"
                        isComparing={compareIds.includes(t.id)}
                        onSelect={setSelectedTitle}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Any extra Realm Titles added in Google Sheet later */}
              {realmExtraTitles.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#343E37]">
                  <h4 className="text-center font-display text-base font-bold text-[#A6B0A8]">
                    Other Realm Titles
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {realmExtraTitles.map((t) => (
                      <TitleBadgeCard
                        key={t.id}
                        title={t}
                        tier={getTierForTitle(t)}
                        isComparing={compareIds.includes(t.id)}
                        onSelect={setSelectedTitle}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Desert Titles — Structured Hierarchy */}
          {hasDesertSection && (
            <section
              aria-labelledby="desert-titles-heading"
              className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-6"
            >
              <div className="text-center space-y-1">
                <h3
                  id="desert-titles-heading"
                  className="font-display text-xl sm:text-2xl font-bold text-[#F5C76B]"
                >
                  Desert Titles
                </h3>
                <p className="text-xs text-[#A6B0A8]">
                  Click any badge to view effects and details.
                </p>
              </div>

              {/* King of the Desert */}
              {desertLeader && (
                <div className="max-w-sm mx-auto">
                  <TitleBadgeCard
                    title={desertLeader}
                    tier="ruler"
                    featured
                    isComparing={compareIds.includes(desertLeader.id)}
                    onSelect={setSelectedTitle}
                  />
                </div>
              )}

              {/* Desert Officials */}
              {desertOfficials.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#343E37]">
                  <h4 className="text-center font-display text-base sm:text-lg font-bold text-[#78E39B]">
                    Desert Officials
                  </h4>
                  <div className="grid grid-cols-2 gap-3.5 max-w-2xl mx-auto">
                    {desertOfficials.map((t) => (
                      <TitleBadgeCard
                        key={t.id}
                        title={t}
                        tier="officer"
                        isComparing={compareIds.includes(t.id)}
                        onSelect={setSelectedTitle}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Desert Curses */}
              {desertCurses.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#343E37]">
                  <h4 className="text-center font-display text-base sm:text-lg font-bold text-red-400">
                    Desert Curses
                  </h4>
                  <div className="grid grid-cols-2 gap-3.5 max-w-2xl mx-auto">
                    {desertCurses.map((t) => (
                      <TitleBadgeCard
                        key={t.id}
                        title={t}
                        tier="penalty"
                        isComparing={compareIds.includes(t.id)}
                        onSelect={setSelectedTitle}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Any extra Desert Titles added in Google Sheet later */}
              {desertExtraTitles.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#343E37]">
                  <h4 className="text-center font-display text-base font-bold text-[#A6B0A8]">
                    Other Desert Titles
                  </h4>
                  <div className="grid grid-cols-2 gap-3.5 max-w-2xl mx-auto">
                    {desertExtraTitles.map((t) => (
                      <TitleBadgeCard
                        key={t.id}
                        title={t}
                        tier={getTierForTitle(t)}
                        isComparing={compareIds.includes(t.id)}
                        onSelect={setSelectedTitle}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Event & Other Titles */}
          {otherTitles.length > 0 && (
            <section
              aria-labelledby="event-titles-heading"
              className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-4"
            >
              <div className="text-center space-y-1">
                <h3
                  id="event-titles-heading"
                  className="font-display text-xl sm:text-2xl font-bold text-[#F5C76B]"
                >
                  Event Titles
                </h3>
                <p className="text-xs text-[#A6B0A8]">
                  Click any badge to view description and validity.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                {otherTitles.map((t) => (
                  <TitleBadgeCard
                    key={t.id}
                    title={t}
                    tier="event"
                    isComparing={compareIds.includes(t.id)}
                    onSelect={setSelectedTitle}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {explorerTopics.map((ex) => (
            <article
              key={ex.id}
              className="rounded-2xl border border-[#343E37] bg-[#202923] p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#78E39B]">
                    {ex.subcategory} · {ex.season}
                  </span>
                  <span className={getVerificationTextTone(ex.verificationStatus)}>
                    {ex.verificationStatus}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#F5F7F5]">{ex.title}</h3>
                <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">{ex.summary}</p>
                <ul className="list-disc pl-4 space-y-1 text-xs text-[#F5F7F5]/90">
                  {ex.keyNotes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
              {ex.linkedGuideId && (
                <div className="pt-2 border-t border-[#343E37]">
                  <button
                    type="button"
                    onClick={() => onNavigate('guide-detail', ex.linkedGuideId)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78E39B] hover:underline"
                  >
                    <span>Read Explorer Guide</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Linked Explorer & Titles Guides */}
      {explorerGuides.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-[#343E37]">
          <h3 className="font-display text-lg font-bold text-[#F5F7F5]">
            Explorer &amp; Title Guides
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {explorerGuides.map((g) => (
              <GuideCard key={g.id} guide={g} onSelect={(id) => onNavigate('guide-detail', id)} />
            ))}
          </div>
        </section>
      )}

      {/* Title Detail Modal */}
      {selectedTitle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedTitle.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setSelectedTitle(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <TitleBadgeEmblem
                  title={selectedTitle}
                  tier={selectedTitleTier}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F5C76B]">
                    {selectedTitle.category} · {selectedTitle.duration}
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#F5F7F5] mt-0.5">
                    {selectedTitle.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTitle(null)}
                aria-label="Close title details"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#343E37] bg-[#202923] text-[#A6B0A8] hover:text-[#F5F7F5] shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#A6B0A8]">Description</p>
              <p className="text-sm text-[#F5F7F5]/95 leading-relaxed">
                {selectedTitle.description}
              </p>
            </div>

            {/* Effects Table */}
            <div className="rounded-xl border border-[#343E37] bg-[#111512] p-4 space-y-2.5">
              <p
                className={cn(
                  'text-xs font-semibold',
                  selectedTitleTier === 'penalty' ? 'text-red-400' : 'text-[#78E39B]'
                )}
              >
                Effects
              </p>
              {selectedEffectRows.length > 0 ? (
                <div className="divide-y divide-[#343E37]/80">
                  {selectedEffectRows.map((row, idx) => (
                    <div
                      key={idx}
                      className="py-1.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs sm:text-sm"
                    >
                      <span className="text-[#F5F7F5]/90">{row.label}</span>
                      {row.value && (
                        <span
                          className={cn(
                            'font-mono font-semibold tabular-nums shrink-0',
                            row.value.startsWith('-') ? 'text-red-400' : 'text-[#78E39B]'
                          )}
                        >
                          {row.value}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#A6B0A8]">No stat effect listed</p>
              )}
            </div>

            {/* Tip */}
            <div className="rounded-xl border border-[#343E37] bg-[#111512]/70 p-3.5 text-xs space-y-1">
              <p className="font-semibold text-[#F5C76B]">Tip</p>
              <p className="text-[#A6B0A8] leading-relaxed">{selectedTitle.tips}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#343E37]">
              <button
                type="button"
                onClick={() => toggleCompareTitle(selectedTitle.id)}
                className={cn(
                  'min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors',
                  compareIds.includes(selectedTitle.id)
                    ? 'border-[#F5C76B] bg-[#F5C76B]/15 text-[#F5C76B]'
                    : 'border-[#343E37] bg-[#202923] text-[#F5F7F5] hover:border-[#F5C76B]/60'
                )}
              >
                <Scale className="h-3.5 w-3.5" />
                <span>
                  {compareIds.includes(selectedTitle.id) ? 'Comparing' : 'Compare Title'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTitle(null)}
                className="min-h-[38px] rounded-xl bg-[#78E39B] px-4 text-xs font-semibold text-[#111512] hover:bg-[#66d48a]"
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
