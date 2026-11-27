import React, { useState } from 'react';
import { Flame, Droplets, Leaf, Mountain, Zap, Moon, Sun, Compass } from 'lucide-react';
import { PalmonElement } from '../../types/companion';
import { cn } from '../../lib/utils';

interface PalmonAvatarProps {
  name: string;
  element: PalmonElement;
  imageUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const ELEMENT_STYLES: Record<PalmonElement, { bg: string; iconColor: string }> = {
  Nature: { bg: 'from-[#192c1f] to-[#111512]', iconColor: 'text-[#78E39B]' },
  Fire: { bg: 'from-[#2d1c19] to-[#111512]', iconColor: 'text-orange-400' },
  Water: { bg: 'from-[#192433] to-[#111512]', iconColor: 'text-[#9DB8FF]' },
  Earth: { bg: 'from-[#282219] to-[#111512]', iconColor: 'text-[#F5C76B]' },
  Electric: { bg: 'from-[#2a2718] to-[#111512]', iconColor: 'text-yellow-300' },
  Dark: { bg: 'from-[#231d2b] to-[#111512]', iconColor: 'text-purple-300' },
  Light: { bg: 'from-[#2c291f] to-[#111512]', iconColor: 'text-[#F5C76B]' },
  Unknown: { bg: 'from-[#1e2420] to-[#111512]', iconColor: 'text-[#A6B0A8]' },
};

export const PalmonAvatar: React.FC<PalmonAvatarProps> = ({
  name,
  element,
  imageUrl,
  size = 'md',
  className,
}) => {
  const [imgError, setImgError] = useState(false);
  const style = ELEMENT_STYLES[element] || ELEMENT_STYLES.Unknown;

  const sizeClass =
    size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-20 w-20' : 'h-14 w-14';
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';

  if (imageUrl && !imgError) {
    return (
      <img
        src={imageUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={cn(
          'rounded-xl object-cover border border-[#343E37] shrink-0 bg-[#191F1B]',
          sizeClass,
          className
        )}
      />
    );
  }

  const renderElementIcon = () => {
    switch (element) {
      case 'Fire':
        return <Flame className={cn(iconSize, style.iconColor)} />;
      case 'Water':
        return <Droplets className={cn(iconSize, style.iconColor)} />;
      case 'Nature':
        return <Leaf className={cn(iconSize, style.iconColor)} />;
      case 'Earth':
        return <Mountain className={cn(iconSize, style.iconColor)} />;
      case 'Electric':
        return <Zap className={cn(iconSize, style.iconColor)} />;
      case 'Dark':
        return <Moon className={cn(iconSize, style.iconColor)} />;
      case 'Light':
        return <Sun className={cn(iconSize, style.iconColor)} />;
      default:
        return <Compass className={cn(iconSize, style.iconColor)} />;
    }
  };

  return (
    <div
      aria-label={`${name} (${element} crest)`}
      className={cn(
        'flex items-center justify-center rounded-xl border border-[#343E37] bg-gradient-to-br shrink-0',
        style.bg,
        sizeClass,
        className
      )}
    >
      {renderElementIcon()}
    </div>
  );
};
