import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Trash2,
  History,
  StickyNote,
  Shield,
  Info,
  ArrowRight,
  Sliders,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useToast } from '../context/ToastContext';
import { GuideCategory, NavRoute, SeasonId, SpendingProfile } from '../types/companion';
import { GuideCard } from '../components/guides/GuideCard';
import { PalmonAvatar } from '../components/common/PalmonAvatar';
import { cn } from '../lib/utils';

interface BookmarksViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({ onNavigate }) => {
  const {
    guides,
    palmon,
    preferences,
    toggleBookmarkGuide,
    clearAllBookmarks,
    toggleSavePalmon,
    setGuideNote,
    setSeason,
    setSpendingProfile,
    setThemeMode,
  } = useCompanion();
  const { showToast, confirmAction } = useToast();

  const [categoryFilter, setCategoryFilter] = useState<'All' | GuideCategory>('All');

  const bookmarkedGuides = useMemo(
    () =>
      preferences.bookmarkedGuideIds
        .map((id) => guides.find((g) => g.id === id))
        .filter((g): g is NonNullable<typeof g> => Boolean(g))
        .filter((g) => (categoryFilter === 'All' ? true : g.category === categoryFilter)),
    [preferences.bookmarkedGuideIds, guides, categoryFilter]
  );

  const recentlyViewed = useMemo(
    () =>
      preferences.recentlyViewedGuideIds
        .map((id) => guides.find((g) => g.id === id))
        .filter((g): g is NonNullable<typeof g> => Boolean(g)),
    [preferences.recentlyViewedGuideIds, guides]
  );

  const savedPalmon = useMemo(
    () =>
      preferences.savedPalmonIds
        .map((id) => palmon.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [preferences.savedPalmonIds, palmon]
  );

  const noteEntries = useMemo(
    () =>
      Object.entries(preferences.guideNotes).filter(([, val]) => val.trim().length > 0),
    [preferences.guideNotes]
  );

  const handleClearBookmarks = async () => {
    const ok = await confirmAction({
      title: 'Clear all bookmarks?',
      message:
        'This removes all saved guide bookmarks from this browser’s local storage. Public guides remain available.',
      confirmLabel: 'Clear Bookmarks',
      destructive: true,
    });
    if (ok) {
      clearAllBookmarks();
      showToast('All browser bookmarks cleared', 'info');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
            Bookmarks, Recent History &amp; Personal Notes
          </h2>
          <p className="mt-1 text-sm text-[#A6B0A8]">
            Manage your bookmarked guides, recently viewed references, saved Palmon, and personal
            notes.
          </p>
        </div>

        {preferences.bookmarkedGuideIds.length > 0 && (
          <button
            type="button"
            onClick={handleClearBookmarks}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 self-start sm:self-auto"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear All Bookmarks</span>
          </button>
        )}
      </div>

      {/* Explicit Local Storage Transparency */}
      <div className="rounded-xl border border-[#9DB8FF]/30 bg-[#9DB8FF]/5 p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-[#9DB8FF] shrink-0 mt-0.5" />
        <p className="text-xs text-[#A6B0A8] leading-relaxed">
          Everything on this page is stored strictly inside your current browser&apos;s{' '}
          <code className="font-mono text-[#F5F7F5]">localStorage</code>. No account is needed, and
          bookmarks, notes, or checklists do not sync between different browsers or devices.
        </p>
      </div>

      {/* Bookmarked Guides */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-[#F5C76B]" />
            <h3 className="font-display text-lg font-bold text-[#F5F7F5]">
              Bookmarked Guides ({bookmarkedGuides.length})
            </h3>
          </div>

          <select
            aria-label="Filter bookmarked guides by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | GuideCategory)}
            className="min-h-[38px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs text-[#F5F7F5]"
          >
            <option value="All">All Categories</option>
            {Array.from(new Set(guides.map((g) => g.category))).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {bookmarkedGuides.length === 0 ? (
          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-[#F5F7F5]">No bookmarked guides yet</p>
            <p className="text-xs text-[#A6B0A8]">
              Tap the bookmark icon on any guide card or detail page to pin it here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('guides')}
              className="min-h-[40px] rounded-xl bg-[#78E39B] px-4 text-xs font-semibold text-[#111512]"
            >
              Browse Guide Library
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bookmarkedGuides.map((g) => (
              <div key={g.id} className="space-y-2">
                <GuideCard guide={g} onSelect={(id) => onNavigate('guide-detail', id)} />
                <button
                  type="button"
                  onClick={() => {
                    toggleBookmarkGuide(g.id);
                    showToast('Removed bookmark', 'info');
                  }}
                  className="text-xs text-[#A6B0A8] hover:text-red-300"
                >
                  Remove bookmark
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed + Saved Palmon */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#78E39B]" />
            <h3 className="text-sm font-semibold text-[#F5F7F5]">
              Recently Viewed Guides ({recentlyViewed.length})
            </h3>
          </div>
          {recentlyViewed.length === 0 ? (
            <p className="text-xs text-[#A6B0A8]">
              Guides you open will appear here automatically for quick backtracking.
            </p>
          ) : (
            <div className="space-y-2">
              {recentlyViewed.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onNavigate('guide-detail', g.id)}
                  className="w-full rounded-xl border border-[#343E37] bg-[#202923] p-3 text-left flex items-center justify-between gap-3 hover:border-[#78E39B]/50"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-[#78E39B]">{g.category}</p>
                    <p className="text-sm font-medium text-[#F5F7F5] truncate">{g.title}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#A6B0A8] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#9DB8FF]" />
            <h3 className="text-sm font-semibold text-[#F5F7F5]">
              Saved Palmon ({savedPalmon.length})
            </h3>
          </div>
          {savedPalmon.length === 0 ? (
            <p className="text-xs text-[#A6B0A8]">
              Bookmark Palmon profiles inside Palmon &amp; Combat to pin them here.
            </p>
          ) : (
            <div className="space-y-2">
              {savedPalmon.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-[#343E37] bg-[#202923] p-3 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate('palmon-combat', p.id)}
                    className="flex items-center gap-3 min-w-0 text-left flex-1"
                  >
                    <PalmonAvatar name={p.name} element={p.element} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F5F7F5] truncate">{p.name}</p>
                      <p className="text-xs text-[#A6B0A8]">
                        {p.element} · {p.role}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSavePalmon(p.id)}
                    className="text-xs text-[#A6B0A8] hover:text-red-300"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Personal Notes & Browser Preferences */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <StickyNote className="h-4 w-4 text-[#F5C76B]" />
            <h3 className="text-sm font-semibold text-[#F5F7F5]">
              Personal Guide Notes ({noteEntries.length})
            </h3>
          </div>
          {noteEntries.length === 0 ? (
            <p className="text-xs text-[#A6B0A8]">
              Add personal notes inside any guide&apos;s sidebar to keep server-specific reminders.
            </p>
          ) : (
            <div className="space-y-3">
              {noteEntries.map(([gid, text]) => {
                const g = guides.find((item) => item.id === gid);
                return (
                  <div
                    key={gid}
                    className="rounded-xl border border-[#343E37] bg-[#202923] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate('guide-detail', gid)}
                        className="text-xs font-semibold text-[#78E39B] hover:underline truncate text-left"
                      >
                        {g?.title || gid}
                      </button>
                      <button
                        type="button"
                        onClick={() => setGuideNote(gid, '')}
                        className="text-[11px] text-[#A6B0A8] hover:text-red-300"
                      >
                        Clear Note
                      </button>
                    </div>
                    <p className="text-xs text-[#F5F7F5]/90 whitespace-pre-wrap">{text}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[#78E39B]" />
            <h3 className="text-sm font-semibold text-[#F5F7F5]">Local Browser Preferences</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <p className="text-[#A6B0A8] mb-1.5">Default Season Focus</p>
              <div className="grid grid-cols-3 gap-2">
                {(['S1', 'S2', 'S3'] as SeasonId[]).map((sid) => (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => setSeason(sid)}
                    className={cn(
                      'min-h-[38px] rounded-xl border font-semibold',
                      preferences.currentSeason === sid
                        ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                        : 'border-[#343E37] bg-[#111512] text-[#A6B0A8]'
                    )}
                  >
                    {sid}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[#A6B0A8] mb-1.5">Default Spending Strategy</p>
              <div className="grid grid-cols-3 gap-2">
                {(['F2P', 'Low Spender', 'P2W'] as SpendingProfile[]).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpendingProfile(sp)}
                    className={cn(
                      'min-h-[38px] rounded-xl border font-semibold',
                      preferences.spendingProfile === sp
                        ? 'border-[#F5C76B] bg-[#202923] text-[#F5C76B]'
                        : 'border-[#343E37] bg-[#111512] text-[#A6B0A8]'
                    )}
                  >
                    {sp}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[#A6B0A8] mb-1.5">Readability Theme Preference</p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'dark-forest', label: 'Dark Forest (Default)' },
                    { id: 'high-contrast', label: 'High Contrast Text' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setThemeMode(mode.id)}
                    className={cn(
                      'min-h-[38px] rounded-xl border font-semibold px-3',
                      preferences.themeMode === mode.id
                        ? 'border-[#9DB8FF] bg-[#202923] text-[#9DB8FF]'
                        : 'border-[#343E37] bg-[#111512] text-[#A6B0A8]'
                    )}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
