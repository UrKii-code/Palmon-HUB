import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  onClick?: () => void;
  eager?: boolean;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className,
  fallbackLabel,
  onClick,
  eager = false,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        onClick={onClick}
        className={cn(
          'flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#191F1B] to-[#202923] text-[#A6B0A8] border border-[#343E37] select-none',
          onClick && 'cursor-pointer',
          className
        )}
      >
        <ImageOff className="h-5 w-5 text-[#A6B0A8]/70" />
        {fallbackLabel && (
          <span className="px-3 text-center text-xs text-[#A6B0A8]">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      onClick={onClick}
      className={cn(onClick && 'cursor-zoom-in', className)}
    />
  );
};
