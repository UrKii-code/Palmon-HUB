import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
  FileText,
} from 'lucide-react';
import { GuideImage } from '../../types/companion';

interface ImageLightboxProps {
  images: GuideImage[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  images,
  initialIndex = 0,
  isOpen,
  onClose,
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [showTranscription, setShowTranscription] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setIndex(initialIndex);
    setZoom(1);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setIndex((i) => (i + 1) % images.length);
        setZoom(1);
      }
      if (e.key === 'ArrowLeft') {
        setIndex((i) => (i - 1 + images.length) % images.length);
        setZoom(1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, images.length, onClose]);

  if (!isOpen || images.length === 0) return null;

  const current = images[index] || images[0];

  const toggleFullscreen = () => {
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Guide image viewer"
      className="fixed inset-0 z-50 flex flex-col bg-[#111512]/95 backdrop-blur-md"
    >
      {/* Top Toolbar */}
      <div className="flex items-center justify-between gap-4 border-b border-[#343E37] bg-[#191F1B] px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#F5F7F5]">
            {current.caption || `Guide Image ${index + 1}`}
          </p>
          <p className="text-xs text-[#A6B0A8] tabular-nums">
            Image {index + 1} of {images.length} · Zoom {Math.round(zoom * 100)}%
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#343E37] bg-[#202923] text-[#F5F7F5] hover:bg-[#2a362e]"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset zoom"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#343E37] bg-[#202923] text-[#F5F7F5] hover:bg-[#2a362e]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#343E37] bg-[#202923] text-[#F5F7F5] hover:bg-[#2a362e]"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          {current.transcription && (
            <button
              type="button"
              onClick={() => setShowTranscription((s) => !s)}
              className="min-h-[40px] flex items-center gap-1.5 rounded-lg border border-[#343E37] bg-[#202923] px-3 text-xs font-medium text-[#78E39B] hover:bg-[#2a362e] whitespace-nowrap"
            >
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Text</span>
            </button>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            className="hidden sm:flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#343E37] bg-[#202923] text-[#F5F7F5] hover:bg-[#2a362e]"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close viewer"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-[#202923] border border-[#343E37] text-[#F5F7F5] hover:bg-red-500/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="relative flex-1 overflow-auto flex items-center justify-center p-4">
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setIndex((i) => (i - 1 + images.length) % images.length);
              setZoom(1);
            }}
            aria-label="Previous image"
            className="fixed left-3 top-1/2 -translate-y-1/2 z-10 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#343E37] bg-[#191F1B]/90 text-[#F5F7F5] hover:bg-[#202923]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <img
          src={current.url}
          alt={current.caption || `Guide image ${index + 1}`}
          referrerPolicy="no-referrer"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
          className="max-h-[78vh] max-w-full rounded-lg object-contain transition-transform duration-150 select-none"
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setIndex((i) => (i + 1) % images.length);
              setZoom(1);
            }}
            aria-label="Next image"
            className="fixed right-3 top-1/2 -translate-y-1/2 z-10 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#343E37] bg-[#191F1B]/90 text-[#F5F7F5] hover:bg-[#202923]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Transcription Panel */}
      {showTranscription && current.transcription && (
        <div className="border-t border-[#343E37] bg-[#191F1B] px-4 py-3 max-h-44 overflow-y-auto">
          <div className="mx-auto max-w-3xl">
            <p className="text-xs font-semibold text-[#78E39B] mb-1">Transcribed Image Content</p>
            <p className="text-sm text-[#F5F7F5] leading-relaxed whitespace-pre-wrap">
              {current.transcription}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
