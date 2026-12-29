import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Megaphone,
  RefreshCw,
} from 'lucide-react';
import { OFFICIAL_NEWS_SOURCES } from '../../content/news/officialNewsData';
import { useGameNews } from '../../hooks/useGameNews';
import { formatNewsDate } from '../../lib/gameNews';
import { cn } from '../../lib/utils';
import { GameNewsItem, NavRoute } from '../../types/companion';

interface GameNewsSectionProps {
  onNavigate: (route: NavRoute, id?: string) => void;
}

const CompactNewsCard: React.FC<{ item: GameNewsItem; isNewest: boolean }> = ({
  item,
  isNewest,
}) => {
  return (
    <article
      className={cn(
        'rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors',
        isNewest
          ? 'border-[#78E39B]/55 bg-[#202923]'
          : 'border-[#343E37] bg-[#111512]/80 hover:border-[#343E37]'
      )}
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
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
            <span className="text-[#A6B0A8]">{item.category}</span>
            {item.versionTag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#F5C76B]">{item.versionTag}</span>
              </>
            )}
          </div>
          <time
            dateTime={item.publishedAt}
            className="font-mono text-xs text-[#A6B0A8] tabular-nums shrink-0"
          >
            {formatNewsDate(item.publishedAt)}
          </time>
        </div>

        <h3 className="font-display text-base sm:text-lg font-bold text-[#F5F7F5] leading-snug">
          {item.title}
        </h3>

        <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed line-clamp-2">
          {item.summary}
        </p>
      </div>

      <div className="pt-2 border-t border-[#343E37]/80 flex items-center justify-between gap-2">
        <a
          href={item.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78E39B] hover:underline"
        >
          <span>Original Announcement</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
      </div>
    </article>
  );
};

export const GameNewsSection: React.FC<GameNewsSectionProps> = ({ onNavigate }) => {
  const { items, isLoading, error, refresh } = useGameNews();
  const visibleItems = items.slice(0, 4);
  const newestItem = visibleItems[0] ?? null;
  const secondaryItems = visibleItems.slice(1);

  return (
    <section
      aria-labelledby="game-news-heading"
      className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 id="game-news-heading" className="font-display text-xl font-bold text-[#F5F7F5]">
            Game News
          </h2>
          <p className="text-xs text-[#A6B0A8] mt-0.5">
            Official Palmon Survival patch notes and announcements from verified channels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={isLoading}
            aria-label="Refresh game news"
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs font-semibold text-[#A6B0A8] hover:text-[#F5F7F5] hover:border-[#78E39B]/50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isLoading && 'animate-spin text-[#78E39B]')} />
            <span>{isLoading ? 'Checking...' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-[#202923] border border-[#343E37] px-3.5 text-xs font-semibold text-[#78E39B] hover:border-[#78E39B] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View All News</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* Prioritized Official Sources Bar */}
      <div className="rounded-xl border border-[#343E37] bg-[#111512]/70 px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#A6B0A8]">
          <span className="font-semibold text-[#F5F7F5]">Official Sources:</span>
          {OFFICIAL_NEWS_SOURCES.map((source, idx) => (
            <React.Fragment key={source.type}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#78E39B] hover:underline font-medium"
              >
                <span>{source.shortLabel}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </React.Fragment>
          ))}
        </div>
        <span className="text-[11px] text-[#A6B0A8]">
          Live Discord/X auto-sync requires external bot/API credentials; feed uses verified official entries.
        </span>
      </div>

      {/* Graceful Error Banner (Preserves Existing Items Below) */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#F5C76B]/45 bg-[#202923] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-start gap-2.5 text-[#F5F7F5]">
            <AlertTriangle className="h-4 w-4 text-[#F5C76B] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#F5C76B]">
                Unable to reach the official news feed right now.
              </p>
              <p className="text-[#A6B0A8] mt-0.5">
                {items.length > 0
                  ? 'Showing previously saved official announcements below.'
                  : 'Use the official Discord or X links above to check live announcements directly.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="min-h-[36px] rounded-lg border border-[#F5C76B]/50 px-3 text-xs font-semibold text-[#F5C76B] hover:bg-[#111512] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading Skeleton (Only when no cached items are available yet) */}
      {isLoading && items.length === 0 ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading official game news">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#343E37] bg-[#111512]/80 p-4 space-y-2.5 animate-pulse"
            >
              <div className="h-3 w-40 rounded bg-[#202923]" />
              <div className="h-5 w-2/3 rounded bg-[#202923]" />
              <div className="h-4 w-full rounded bg-[#202923]" />
            </div>
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        /* Clear Empty State */
        <div className="rounded-xl border border-[#343E37] bg-[#111512]/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl border border-[#343E37] bg-[#202923] flex items-center justify-center shrink-0">
              <Megaphone className="h-5 w-5 text-[#78E39B]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#F5F7F5]">
                No new official announcements available right now.
              </h3>
              <p className="mt-1 text-xs text-[#A6B0A8] leading-relaxed max-w-xl">
                Only verified official patch notes and announcements from Palmon Survival Discord, X,
                or official notices appear here. Check the official channels directly or add an
                official announcement via the News page.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="min-h-[40px] rounded-xl border border-[#343E37] bg-[#202923] px-4 text-xs font-semibold text-[#F5F7F5] hover:border-[#78E39B] hover:text-[#78E39B] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            Manage / View News
          </button>
        </div>
      ) : (
        /* News Cards with Newest Highlighted */
        <div className="space-y-3">
          {newestItem && <CompactNewsCard item={newestItem} isNewest />}

          {secondaryItems.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {secondaryItems.map((item) => (
                <CompactNewsCard key={item.id} item={item} isNewest={false} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
