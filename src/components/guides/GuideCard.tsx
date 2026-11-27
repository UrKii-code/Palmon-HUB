import React from 'react';
import { Bookmark, Image as ImageIcon } from 'lucide-react';
import { Guide } from '../../types/companion';
import { useCompanion } from '../../context/CompanionContext';
import { useToast } from '../../context/ToastContext';
import { ResilientImage } from '../common/ResilientImage';
import { MEDIA_ASSETS } from '../../content/media';
import { cn, formatDateShort, getVerificationTextTone } from '../../lib/utils';

interface GuideCardProps {
  guide: Guide;
  onSelect: (guideId: string) => void;
}

export const GuideCard: React.FC<GuideCardProps> = ({ guide, onSelect }) => {
  const { preferences, toggleBookmarkGuide } = useCompanion();
  const { showToast } = useToast();
  const isBookmarked = preferences.bookmarkedGuideIds.includes(guide.id);
  const thumbnail = guide.heroImage || guide.images[0]?.url || MEDIA_ASSETS.fieldGuide;

  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleBookmarkGuide(guide.id);
    showToast(
      isBookmarked ? 'Removed from Bookmarks' : 'Saved to Bookmarks (this browser)',
      'info'
    );
  };

  return (
    <article
      onClick={() => onSelect(guide.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(guide.id);
        }
      }}
      className="group cursor-pointer rounded-2xl border border-[#343E37] bg-[#202923] overflow-hidden flex flex-col hover:border-[#78E39B]/50 transition-colors focus-visible:outline-2 focus-visible:outline-[#78E39B]"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#191F1B]">
        <ResilientImage
          src={thumbnail}
          alt={guide.title}
          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111512]/80 via-transparent to-transparent pointer-events-none" />

        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {guide.images.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#111512]/85 px-2 py-1 text-[11px] font-medium text-[#F5F7F5] tabular-nums">
              <ImageIcon className="h-3 w-3 text-[#78E39B]" />
              {guide.images.length}
            </span>
          )}
          <button
            type="button"
            onClick={handleBookmark}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark guide'}
            className={cn(
              'min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#111512]/85 transition-colors',
              isBookmarked ? 'text-[#F5C76B]' : 'text-[#F5F7F5] hover:text-[#78E39B]'
            )}
          >
            <Bookmark className={cn('h-4 w-4', isBookmarked && 'fill-current')} />
          </button>
        </div>
      </div>

      <div className="flex-1 p-4 flex flex-col justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#A6B0A8] mb-1.5">
            <span className="font-semibold text-[#78E39B]">{guide.season}</span>
            {guide.spendingStrategy !== 'All' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#F5C76B]">{guide.spendingStrategy}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{guide.category}</span>
            <span aria-hidden="true">·</span>
            <span>{guide.difficulty}</span>
          </div>

          <h3 className="text-base font-semibold text-[#F5F7F5] leading-snug group-hover:text-[#78E39B] transition-colors line-clamp-2">
            {guide.title}
          </h3>

          <p className="mt-1.5 text-sm text-[#A6B0A8] line-clamp-2 leading-relaxed">
            {guide.description}
          </p>
        </div>

        <div className="pt-2.5 border-t border-[#343E37] flex items-center justify-between gap-2 text-xs text-[#A6B0A8]">
          <span className="truncate">
            {guide.isCommunityGuide ? `${guide.guildName || guide.author}` : guide.author} ·{' '}
            <span className={getVerificationTextTone(guide.verificationStatus)}>
              {guide.verificationStatus}
            </span>
          </span>
          <span className="shrink-0 tabular-nums">{formatDateShort(guide.updatedAt)}</span>
        </div>
      </div>
    </article>
  );
};
