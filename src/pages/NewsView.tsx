import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Megaphone,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { OFFICIAL_NEWS_SOURCES } from '../content/news/officialNewsData';
import { useGameNews } from '../hooks/useGameNews';
import { formatNewsDate, getSourceDisplayName } from '../lib/gameNews';
import { isSafeHttpsUrl } from '../lib/googleSheetsClient';
import { cn } from '../lib/utils';
import { NavRoute, NewsCategory, NewsSourceType } from '../types/companion';

interface NewsViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
}

type SourceFilter = 'all' | NewsSourceType;
type CategoryFilter = 'all' | NewsCategory;

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export const NewsView: React.FC<NewsViewProps> = ({ onNavigate }) => {
  const {
    items,
    adminIds,
    isLoading,
    error,
    sourceUnavailableReasons,
    refresh,
    addManualAnnouncement,
    removeManualAnnouncement,
    exportAnnouncementsJson,
  } = useGameNews();

  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [adminOpen, setAdminOpen] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  // Admin manual announcement form state
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [publishedAt, setPublishedAt] = useState(getTodayIsoDate);
  const [sourceType, setSourceType] = useState<NewsSourceType>('official-discord');
  const [category, setCategory] = useState<NewsCategory>('Patch Notes');
  const [versionTag, setVersionTag] = useState('');
  const [originalUrl, setOriginalUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const newestItemId = items[0]?.id ?? null;

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (sourceFilter !== 'all' && item.sourceType !== sourceFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [items, sourceFilter, categoryFilter]);

  const handleSourceTypeChange = (nextSource: NewsSourceType) => {
    setSourceType(nextSource);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const trimmedTitle = title.trim();
    const trimmedSummary = summary.trim();
    const trimmedDate = publishedAt.trim();
    const trimmedUrl = originalUrl.trim();

    if (!trimmedTitle) {
      setFormError('Please enter the official announcement title.');
      return;
    }
    if (!trimmedSummary) {
      setFormError('Please enter a short description or summary.');
      return;
    }
    if (!trimmedDate) {
      setFormError('Please select a publication date.');
      return;
    }
    if (!isSafeHttpsUrl(trimmedUrl)) {
      setFormError('Please provide a valid https:// URL to the original official announcement.');
      return;
    }

    const created = addManualAnnouncement({
      id: `manual-${Date.now()}`,
      title: trimmedTitle,
      summary: trimmedSummary,
      publishedAt: trimmedDate,
      sourceType,
      sourceName: getSourceDisplayName(sourceType),
      originalUrl: trimmedUrl,
      category,
      versionTag: versionTag.trim() || undefined,
    });

    if (!created) {
      setFormError('Unable to validate announcement entry. Check all fields.');
      return;
    }

    setTitle('');
    setSummary('');
    setVersionTag('');
    setOriginalUrl('');
    setFormSuccess('Official announcement added and saved.');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportAnnouncementsJson());
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setFormError('Clipboard access unavailable in this browser.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#A6B0A8] hover:text-[#78E39B] transition-colors self-start"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={isLoading}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#191F1B] px-3.5 text-xs font-semibold text-[#F5F7F5] hover:border-[#78E39B] disabled:opacity-60 transition-colors"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isLoading && 'animate-spin text-[#78E39B]')} />
            <span>{isLoading ? 'Checking Feed...' : 'Refresh News'}</span>
          </button>

          <button
            type="button"
            aria-expanded={adminOpen}
            onClick={() => setAdminOpen((open) => !open)}
            className={cn(
              'min-h-[40px] inline-flex items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors',
              adminOpen
                ? 'border-[#F5C76B] bg-[#202923] text-[#F5C76B]'
                : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Admin: Add Official News</span>
          </button>
        </div>
      </div>

      {/* Page Intro & Official Source Directory */}
      <section className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
            Official Game News &amp; Patch Notes
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#A6B0A8] max-w-3xl leading-relaxed">
            Verified announcements and patch notes from official Palmon Survival channels. Unofficial
            posts and fan rumors are excluded.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {OFFICIAL_NEWS_SOURCES.map((source) => (
            <div
              key={source.type}
              className="rounded-xl border border-[#343E37] bg-[#111512]/80 p-4 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#F5F7F5]">{source.shortLabel}</span>
                  <span className="font-mono text-[11px] text-[#A6B0A8]">
                    Priority #{source.priority}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#A6B0A8] leading-relaxed">{source.statusNote}</p>
              </div>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78E39B] hover:underline self-start"
              >
                <span>Open {source.shortLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>

        {sourceUnavailableReasons.length > 0 && (
          <p className="text-[11px] text-[#A6B0A8]">
            Automatic live scraping of Discord and X is not enabled because it requires external
            Discord bot credentials or a paid X API plan. Administrators can publish official entries
            below or in <code className="text-[#F5F7F5]">public/news.json</code>.
          </p>
        )}
      </section>

      {/* Collapsible Administrator Manual Entry Form */}
      {adminOpen && (
        <section
          aria-label="Administrator official announcement manager"
          className="rounded-2xl border border-[#F5C76B]/45 bg-[#191F1B] p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#F5F7F5]">
                Add Official Announcement (Admin)
              </h3>
              <p className="text-xs text-[#A6B0A8] mt-0.5">
                Only add verified announcements with a direct link to the original official post.
              </p>
            </div>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => void handleCopyJson()}
                className="min-h-[38px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs font-semibold text-[#F5F7F5] hover:border-[#78E39B] self-start sm:self-center"
              >
                {copiedJson ? (
                  <Check className="h-3.5 w-3.5 text-[#78E39B]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#A6B0A8]" />
                )}
                <span>{copiedJson ? 'Copied news.json' : 'Copy news.json'}</span>
              </button>
            )}
          </div>

          <form onSubmit={handleAddSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="news-title" className="block text-xs font-semibold text-[#F5F7F5]">
                Announcement Title
              </label>
              <input
                id="news-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Patch Notes: Version Update & Maintenance"
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] placeholder:text-[#A6B0A8]/60 focus:border-[#78E39B] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="news-source" className="block text-xs font-semibold text-[#F5F7F5]">
                Official Source
              </label>
              <select
                id="news-source"
                value={sourceType}
                onChange={(e) => handleSourceTypeChange(e.target.value as NewsSourceType)}
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] focus:border-[#78E39B] focus:outline-none"
              >
                <option value="official-discord">Official Discord</option>
                <option value="official-x">Official X (@PalmonSurvival)</option>
                <option value="official-other">Other Official Announcement</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="news-category" className="block text-xs font-semibold text-[#F5F7F5]">
                Category
              </label>
              <select
                id="news-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as NewsCategory)}
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] focus:border-[#78E39B] focus:outline-none"
              >
                <option value="Patch Notes">Patch Notes</option>
                <option value="Announcement">Announcement</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="news-date" className="block text-xs font-semibold text-[#F5F7F5]">
                Publication Date
              </label>
              <input
                id="news-date"
                type="date"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] focus:border-[#78E39B] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="news-version" className="block text-xs font-semibold text-[#F5F7F5]">
                Version Tag (Optional)
              </label>
              <input
                id="news-version"
                type="text"
                value={versionTag}
                onChange={(e) => setVersionTag(e.target.value)}
                placeholder="e.g., v1.4.0"
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] placeholder:text-[#A6B0A8]/60 focus:border-[#78E39B] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="news-url" className="block text-xs font-semibold text-[#F5F7F5]">
                Original Official Announcement URL (https://)
              </label>
              <input
                id="news-url"
                type="url"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                placeholder="https://discord.gg/palmonsurvival or https://x.com/PalmonSurvival/status/..."
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] placeholder:text-[#A6B0A8]/60 focus:border-[#78E39B] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="news-summary" className="block text-xs font-semibold text-[#F5F7F5]">
                Short Summary / Description
              </label>
              <textarea
                id="news-summary"
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Concise summary of the official patch notes or announcement..."
                className="w-full rounded-xl border border-[#343E37] bg-[#111512] p-3 text-sm text-[#F5F7F5] placeholder:text-[#A6B0A8]/60 focus:border-[#78E39B] focus:outline-none"
              />
            </div>

            {formError && (
              <p className="md:col-span-2 text-xs font-medium text-[#F5C76B]">{formError}</p>
            )}
            {formSuccess && (
              <p className="md:col-span-2 text-xs font-medium text-[#78E39B]">{formSuccess}</p>
            )}

            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                className="min-h-[42px] rounded-xl bg-[#78E39B] px-5 text-xs font-semibold text-[#111512] hover:bg-[#66d48a] transition-colors"
              >
                Save Official Announcement
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Feed Error Banner */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#F5C76B]/45 bg-[#202923] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-start gap-2.5 text-[#F5F7F5]">
            <AlertTriangle className="h-4 w-4 text-[#F5C76B] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#F5C76B]">Feed refresh failed ({error})</p>
              <p className="text-[#A6B0A8] mt-0.5">
                {items.length > 0
                  ? 'Previously retrieved official announcements remain available below.'
                  : 'No cached announcements are saved yet. Please check official channels above.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="min-h-[36px] rounded-lg border border-[#F5C76B]/50 px-3 text-xs font-semibold text-[#F5C76B] hover:bg-[#111512] shrink-0 self-start sm:self-center"
          >
            Retry
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by source">
          {(
            [
              { id: 'all', label: 'All Sources' },
              { id: 'official-discord', label: 'Official Discord' },
              { id: 'official-x', label: 'Official X' },
              { id: 'official-other', label: 'Other Official' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSourceFilter(opt.id)}
              className={cn(
                'min-h-[36px] rounded-xl border px-3 text-xs font-semibold transition-colors',
                sourceFilter === opt.id
                  ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                  : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
          {(['all', 'Patch Notes', 'Announcement'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'min-h-[36px] rounded-xl border px-3 text-xs font-semibold transition-colors',
                categoryFilter === cat
                  ? 'border-[#F5C76B] bg-[#202923] text-[#F5C76B]'
                  : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
              )}
            >
              {cat === 'all' ? 'All Types' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* News List */}
      {isLoading && items.length === 0 ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3 animate-pulse"
            >
              <div className="h-3 w-44 rounded bg-[#202923]" />
              <div className="h-6 w-1/2 rounded bg-[#202923]" />
              <div className="h-4 w-full rounded bg-[#202923]" />
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 sm:p-8 text-center space-y-3">
          <div className="mx-auto h-11 w-11 rounded-xl border border-[#343E37] bg-[#202923] flex items-center justify-center">
            <Megaphone className="h-5 w-5 text-[#78E39B]" />
          </div>
          <h3 className="font-display text-lg font-bold text-[#F5F7F5]">
            {items.length === 0
              ? 'No new official announcements available right now.'
              : 'No announcements match the selected filter.'}
          </h3>
          <p className="text-xs sm:text-sm text-[#A6B0A8] max-w-lg mx-auto leading-relaxed">
            {items.length === 0
              ? 'Check Official Palmon Survival Discord or X directly above, or open the Admin panel to record a verified official announcement.'
              : 'Reset the source or category filter to view all official announcements.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const isNewest = item.id === newestItemId;
            const isAdminAdded = adminIds.has(item.id);
            return (
              <article
                key={item.id}
                className={cn(
                  'rounded-2xl border p-5 space-y-3',
                  isNewest
                    ? 'border-[#78E39B]/55 bg-[#202923]'
                    : 'border-[#343E37] bg-[#191F1B]'
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#A6B0A8]">
                    {isNewest && (
                      <>
                        <span className="font-semibold text-[#78E39B]">Latest</span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span
                      className={cn(
                        'font-semibold',
                        item.sourceType === 'official-discord'
                          ? 'text-[#9DB8FF]'
                          : item.sourceType === 'official-x'
                            ? 'text-[#F5F7F5]'
                            : 'text-[#F5C76B]'
                      )}
                    >
                      {item.sourceName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    {item.versionTag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#F5C76B]">{item.versionTag}</span>
                      </>
                    )}
                  </div>
                  <time
                    dateTime={item.publishedAt}
                    className="font-mono text-xs text-[#A6B0A8] tabular-nums"
                  >
                    {formatNewsDate(item.publishedAt)}
                  </time>
                </div>

                <h3 className="font-display text-lg font-bold text-[#F5F7F5]">{item.title}</h3>
                <p className="text-sm text-[#A6B0A8] leading-relaxed">{item.summary}</p>

                <div className="pt-2 border-t border-[#343E37] flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={item.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78E39B] hover:underline"
                  >
                    <span>Read Original Announcement</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  {isAdminAdded && (
                    <button
                      type="button"
                      onClick={() => removeManualAnnouncement(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#A6B0A8] hover:text-[#F5C76B] transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
