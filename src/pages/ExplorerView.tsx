import React, { useMemo, useState } from 'react';
import {
  Map,
  Crown,
  Search,
  ArrowRight,
  Scale,
  X,
  Info,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useToast } from '../context/ToastContext';
import {
  ExplorerTopicEntry,
  NavRoute,
  SeasonFilter,
  TitleEntry,
} from '../types/companion';
import { GuideCard } from '../components/guides/GuideCard';
import { cn, getVerificationTextTone } from '../lib/utils';

interface ExplorerViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
  initialTitleId?: string | null;
}

const EXPLORER_SUBCATEGORIES: Array<'All' | ExplorerTopicEntry['subcategory']> = [
  'All',
  'Titles',
  'Realm Titles',
  'Exploration',
  'Map Guides',
  'Territory',
  'Temples',
  'Seasonal Map Progression',
  'Unlock Requirements',
  'Exploration Rewards',
  'Mechanics',
  'Daily Investigations',
  'Intel',
  'Radar',
  'Activities',
];

const TITLE_CATEGORIES: Array<'All' | TitleEntry['category']> = [
  'All',
  'Realm Title',
  'Explorer Title',
  'Seasonal Title',
  'Guild / War Title',
];

export const ExplorerView: React.FC<ExplorerViewProps> = ({ onNavigate, initialTitleId }) => {
  const { titles, explorerTopics, guides } = useCompanion();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'titles' | 'explorer'>(initialTitleId ? 'titles' : 'titles');
  const [query, setQuery] = useState('');
  const [season, setSeason] = useState<SeasonFilter>('All');
  const [titleCategory, setTitleCategory] = useState<'All' | TitleEntry['category']>('All');
  const [explorerSub, setExplorerSub] = useState<'All' | ExplorerTopicEntry['subcategory']>('All');
  const [selectedTitle, setSelectedTitle] = useState<TitleEntry | null>(() =>
    initialTitleId ? titles.find((t) => t.id === initialTitleId) || null : null
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const filteredTitles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return titles.filter((t) => {
      if (titleCategory !== 'All' && t.category !== titleCategory) return false;
      if (season !== 'All' && t.season !== 'All' && t.season !== season) return false;
      if (!q) return true;
      return `${t.name} ${t.category} ${t.source} ${t.description} ${t.benefits} ${t.howToObtain}`
        .toLowerCase()
        .includes(q);
    });
  }, [titles, titleCategory, season, query]);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return explorerTopics.filter((ex) => {
      if (explorerSub !== 'All' && ex.subcategory !== explorerSub) return false;
      if (season !== 'All' && ex.season !== 'All' && ex.season !== season) return false;
      if (!q) return true;
      return `${ex.title} ${ex.subcategory} ${ex.summary} ${ex.keyNotes.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [explorerTopics, explorerSub, season, query]);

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
            <Map className="h-3.5 w-3.5" />
            <span>Map, Temples &amp; Radar</span>
          </button>
        </div>
      </div>

      {/* Integrity Notice */}
      <div className="rounded-xl border border-[#9DB8FF]/30 bg-[#9DB8FF]/5 p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-[#9DB8FF] shrink-0 mt-0.5" />
        <p className="text-xs text-[#A6B0A8] leading-relaxed">
          Title percentage bonuses, temple unlock schedules, and server rotation names differ across
          servers and patches. Unconfirmed percentages are marked{' '}
          <span className="text-[#F5F7F5]">Unverified</span> or{' '}
          <span className="text-[#F5F7F5]">Sample Content</span> rather than fabricated.
        </p>
      </div>

      {/* Search & Season Filter */}
      <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6B0A8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, realm buffs, temples, radar, intel, or map zones..."
              className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] pl-10 pr-4 text-sm text-[#F5F7F5] placeholder-[#A6B0A8]/70 focus:border-[#78E39B] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(['All', 'S1', 'S2', 'S3'] as SeasonFilter[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeason(s)}
                className={cn(
                  'min-h-[42px] px-3 rounded-xl text-xs font-medium border transition-colors',
                  season === s
                    ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                    : 'border-[#343E37] bg-[#111512] text-[#A6B0A8]'
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {tab === 'titles' ? (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {TITLE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setTitleCategory(cat)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap',
                  titleCategory === cat
                    ? 'bg-[#F5C76B] text-[#111512] border-[#F5C76B]'
                    : 'bg-[#111512] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1">
            {EXPLORER_SUBCATEGORIES.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setExplorerSub(sub)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 transition-colors',
                  explorerSub === sub
                    ? 'bg-[#78E39B] text-[#111512] border-[#78E39B]'
                    : 'bg-[#111512] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                )}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTitles.map((t) => {
            const comparing = compareIds.includes(t.id);
            return (
              <article
                key={t.id}
                className="rounded-2xl border border-[#343E37] bg-[#202923] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#F5C76B]">
                      {t.category} · {t.season}
                    </span>
                    <span className={getVerificationTextTone(t.verificationStatus)}>
                      {t.verificationStatus}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#F5F7F5]">{t.name}</h3>
                  <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">
                    {t.description}
                  </p>
                  <div className="rounded-xl border border-[#343E37] bg-[#111512] p-3 text-xs space-y-1">
                    <p className="text-[#78E39B]">
                      <span className="font-semibold">Benefits:</span> {t.benefits}
                    </p>
                    <p className="text-[#A6B0A8]">
                      <span className="text-[#F5F7F5] font-medium">Duration:</span> {t.duration}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#343E37]">
                  <button
                    type="button"
                    onClick={() => toggleCompareTitle(t.id)}
                    className={cn(
                      'min-h-[36px] rounded-lg border px-3 text-xs font-medium transition-colors',
                      comparing
                        ? 'border-[#F5C76B] bg-[#F5C76B]/15 text-[#F5C76B]'
                        : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
                    )}
                  >
                    {comparing ? 'Comparing' : 'Compare Title'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTitle(t)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78E39B] hover:underline"
                  >
                    <span>Full Requirements &amp; Tips</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTopics.map((ex) => (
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
            className="w-full max-w-lg rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#F5C76B]">
                  {selectedTitle.category} · {selectedTitle.season} ·{' '}
                  {selectedTitle.verificationStatus}
                </p>
                <h3 className="text-lg font-bold text-[#F5F7F5] mt-0.5">{selectedTitle.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTitle(null)}
                aria-label="Close title details"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#343E37] bg-[#202923] text-[#A6B0A8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm text-[#A6B0A8] leading-relaxed">{selectedTitle.description}</p>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl border border-[#343E37] bg-[#111512] p-3">
                <p className="font-semibold text-[#78E39B]">Benefits</p>
                <p className="text-[#F5F7F5]/90 mt-0.5">{selectedTitle.benefits}</p>
              </div>
              <div className="rounded-xl border border-[#343E37] bg-[#111512] p-3">
                <p className="font-semibold text-[#9DB8FF]">Source &amp; Requirements</p>
                <p className="text-[#A6B0A8] mt-0.5">
                  {selectedTitle.source} — {selectedTitle.requirements}
                </p>
              </div>
              <div className="rounded-xl border border-[#343E37] bg-[#111512] p-3">
                <p className="font-semibold text-[#F5C76B]">How to Obtain</p>
                <p className="text-[#A6B0A8] mt-0.5">{selectedTitle.howToObtain}</p>
              </div>
              <div className="rounded-xl border border-[#343E37] bg-[#111512] p-3">
                <p className="font-semibold text-[#F5F7F5]">Timing Tip</p>
                <p className="text-[#A6B0A8] mt-0.5">{selectedTitle.tips}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
