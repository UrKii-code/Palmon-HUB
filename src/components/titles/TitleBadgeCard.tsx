import React from 'react';
import { Award, Crown, Shield, Skull } from 'lucide-react';
import { ResilientImage } from '../common/ResilientImage';
import { cn } from '../../lib/utils';
import { TitleEntry } from '../../types/companion';

export type TitleVisualTier = 'ruler' | 'winner' | 'officer' | 'penalty' | 'event';

interface TitleBadgeCardProps {
  title: TitleEntry;
  tier?: TitleVisualTier;
  featured?: boolean;
  isComparing?: boolean;
  onSelect: (title: TitleEntry) => void;
}

const TIER_STYLES: Record<
  TitleVisualTier,
  {
    card: string;
    badgeFrame: string;
    iconTone: string;
    label: string;
  }
> = {
  ruler: {
    card: 'border-[#F5C76B]/60 bg-[#202923] hover:border-[#F5C76B]',
    badgeFrame: 'border-[#F5C76B]/50 bg-[#111512]',
    iconTone: 'text-[#F5C76B]',
    label: 'text-[#F5F7F5]',
  },
  winner: {
    card: 'border-[#9DB8FF]/45 bg-[#202923] hover:border-[#9DB8FF]',
    badgeFrame: 'border-[#9DB8FF]/40 bg-[#111512]',
    iconTone: 'text-[#9DB8FF]',
    label: 'text-[#F5F7F5]',
  },
  officer: {
    card: 'border-[#343E37] bg-[#202923] hover:border-[#78E39B]/70',
    badgeFrame: 'border-[#343E37] bg-[#111512]',
    iconTone: 'text-[#78E39B]',
    label: 'text-[#F5F7F5]',
  },
  penalty: {
    card: 'border-red-500/35 bg-[#231B1C] hover:border-red-400/70',
    badgeFrame: 'border-red-500/35 bg-[#161112]',
    iconTone: 'text-red-400',
    label: 'text-[#F5F7F5]',
  },
  event: {
    card: 'border-[#343E37] bg-[#191F1B] hover:border-[#F5C76B]/60',
    badgeFrame: 'border-[#343E37] bg-[#111512]',
    iconTone: 'text-[#F5C76B]',
    label: 'text-[#F5F7F5]',
  },
};

export const TitleBadgeEmblem: React.FC<{
  title: TitleEntry;
  tier: TitleVisualTier;
  size?: 'sm' | 'md' | 'lg';
}> = ({ title, tier, size = 'md' }) => {
  const styles = TIER_STYLES[tier];
  const sizeClass =
    size === 'lg'
      ? 'h-20 w-20 sm:h-24 sm:w-24'
      : size === 'sm'
        ? 'h-12 w-12'
        : 'h-16 w-16 sm:h-[72px] sm:w-[72px]';
  const iconClass =
    size === 'lg' ? 'h-9 w-9 sm:h-10 sm:w-10' : size === 'sm' ? 'h-5 w-5' : 'h-7 w-7';

  const FallbackIcon =
    tier === 'ruler'
      ? Crown
      : tier === 'winner'
        ? Shield
        : tier === 'penalty'
          ? Skull
          : tier === 'officer'
            ? Award
            : Crown;

  return (
    <div
      className={cn(
        'rounded-2xl border flex items-center justify-center overflow-hidden shrink-0',
        sizeClass,
        styles.badgeFrame
      )}
    >
      {title.imageUrl ? (
        <ResilientImage
          src={title.imageUrl}
          alt={title.name}
          className="h-full w-full object-contain p-1"
        />
      ) : (
        <FallbackIcon className={cn(iconClass, styles.iconTone)} aria-hidden="true" />
      )}
    </div>
  );
};

export const TitleBadgeCard: React.FC<TitleBadgeCardProps> = ({
  title,
  tier = 'event',
  featured = false,
  isComparing = false,
  onSelect,
}) => {
  const styles = TIER_STYLES[tier];

  return (
    <button
      type="button"
      onClick={() => onSelect(title)}
      className={cn(
        'group w-full rounded-2xl border transition-colors flex flex-col items-center justify-center text-center focus-visible:outline-2 focus-visible:outline-[#78E39B]',
        featured ? 'px-6 py-6 sm:py-7 gap-3' : 'px-4 py-5 gap-2.5 min-h-[144px]',
        styles.card,
        isComparing && 'ring-1 ring-[#F5C76B]'
      )}
    >
      <TitleBadgeEmblem title={title} tier={tier} size={featured ? 'lg' : 'md'} />
      <span
        className={cn(
          'font-display font-bold leading-snug',
          featured ? 'text-lg sm:text-xl' : 'text-sm sm:text-base',
          styles.label
        )}
      >
        {title.name}
      </span>
    </button>
  );
};
