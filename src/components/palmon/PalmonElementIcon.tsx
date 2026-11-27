import React from 'react';
import {
  Flame,
  Droplets,
  Leaf,
  Mountain,
  Zap,
  Moon,
  Sun,
  Compass,
  Sword,
  Shield,
  Sparkles,
  Heart,
} from 'lucide-react';
import {
  PalmonElement,
  PalmonEntry,
  PalmonEvolutionStage,
  PalmonRarity,
  PalmonSkill,
} from '../../types/companion';
import { cn } from '../../lib/utils';

export const PalmonElementIcon: React.FC<{ element: PalmonElement; className?: string }> = ({
  element,
  className,
}) => {
  switch (element) {
    case 'Fire':
      return <Flame className={cn('h-3.5 w-3.5 text-orange-400', className)} aria-hidden="true" />;
    case 'Water':
      return <Droplets className={cn('h-3.5 w-3.5 text-[#9DB8FF]', className)} aria-hidden="true" />;
    case 'Nature':
      return <Leaf className={cn('h-3.5 w-3.5 text-[#78E39B]', className)} aria-hidden="true" />;
    case 'Earth':
      return <Mountain className={cn('h-3.5 w-3.5 text-[#F5C76B]', className)} aria-hidden="true" />;
    case 'Electric':
      return <Zap className={cn('h-3.5 w-3.5 text-yellow-300', className)} aria-hidden="true" />;
    case 'Dark':
      return <Moon className={cn('h-3.5 w-3.5 text-purple-300', className)} aria-hidden="true" />;
    case 'Light':
      return <Sun className={cn('h-3.5 w-3.5 text-[#F5C76B]', className)} aria-hidden="true" />;
    default:
      return <Compass className={cn('h-3.5 w-3.5 text-[#A6B0A8]', className)} aria-hidden="true" />;
  }
};

export const PalmonSkillIcon: React.FC<{
  iconName?: PalmonSkill['iconName'];
  type: PalmonSkill['type'];
  className?: string;
}> = ({ iconName, type, className }) => {
  switch (iconName) {
    case 'sword':
      return <Sword className={cn('h-4 w-4 text-orange-300', className)} aria-hidden="true" />;
    case 'shield':
      return <Shield className={cn('h-4 w-4 text-[#F5C76B]', className)} aria-hidden="true" />;
    case 'heart':
      return <Heart className={cn('h-4 w-4 text-[#78E39B]', className)} aria-hidden="true" />;
    case 'zap':
      return <Zap className={cn('h-4 w-4 text-yellow-300', className)} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={cn('h-4 w-4 text-[#9DB8FF]', className)} aria-hidden="true" />;
    default:
      return type === 'Active' ? (
        <Sword className={cn('h-4 w-4 text-[#78E39B]', className)} aria-hidden="true" />
      ) : (
        <Sparkles className={cn('h-4 w-4 text-[#9DB8FF]', className)} aria-hidden="true" />
      );
  }
};

export function getRarityBadgeStyle(rarity: PalmonRarity): {
  text: string;
  border: string;
  bg: string;
} {
  switch (rarity) {
    case 'Mythic':
      return {
        text: 'text-[#F5C76B]',
        border: 'border-[#F5C76B]/50',
        bg: 'bg-[#F5C76B]/15',
      };
    case 'UR':
      return {
        text: 'text-rose-300',
        border: 'border-rose-400/50',
        bg: 'bg-rose-400/15',
      };
    case 'SSR':
      return {
        text: 'text-[#9DB8FF]',
        border: 'border-[#9DB8FF]/50',
        bg: 'bg-[#9DB8FF]/15',
      };
    case 'SR':
      return {
        text: 'text-[#78E39B]',
        border: 'border-[#78E39B]/50',
        bg: 'bg-[#78E39B]/15',
      };
    case 'Legendary':
      return {
        text: 'text-[#F5C76B]',
        border: 'border-[#F5C76B]/40',
        bg: 'bg-[#F5C76B]/10',
      };
    case 'Epic':
      return {
        text: 'text-purple-300',
        border: 'border-purple-400/40',
        bg: 'bg-purple-400/10',
      };
    case 'Rare':
      return {
        text: 'text-[#9DB8FF]',
        border: 'border-[#9DB8FF]/40',
        bg: 'bg-[#9DB8FF]/10',
      };
    default:
      return {
        text: 'text-[#A6B0A8]',
        border: 'border-[#343E37]',
        bg: 'bg-[#191F1B]',
      };
  }
}

export function getElementBackdropGradient(element: PalmonElement): string {
  switch (element) {
    case 'Fire':
      return 'from-[#331b17] via-[#1b1615] to-[#111512]';
    case 'Water':
      return 'from-[#162638] via-[#141c24] to-[#111512]';
    case 'Nature':
      return 'from-[#173021] via-[#141f18] to-[#111512]';
    case 'Earth':
      return 'from-[#2e2416] via-[#1c1a14] to-[#111512]';
    case 'Electric':
      return 'from-[#2f2b16] via-[#1d1c14] to-[#111512]';
    case 'Dark':
      return 'from-[#251b31] via-[#191620] to-[#111512]';
    case 'Light':
      return 'from-[#312b19] via-[#1f1d15] to-[#111512]';
    default:
      return 'from-[#202923] via-[#171d19] to-[#111512]';
  }
}

export function getEvolutionStageLabel(stage?: PalmonEvolutionStage): string {
  return stage || 'Unknown';
}

export function getPalmonImageUrl(unit: PalmonEntry): string | undefined {
  return unit.imageUrl || unit.image;
}
