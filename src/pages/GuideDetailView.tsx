import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ZoomIn,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Save,
  ChevronDown,
  ChevronUp,
  Info,
  Lightbulb,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useToast } from '../context/ToastContext';
import { GuideContentBlock, NavRoute } from '../types/companion';
import { ImageLightbox } from '../components/common/ImageLightbox';
import { GuideCard } from '../components/guides/GuideCard';
import { ResilientImage } from '../components/common/ResilientImage';
import { cn, formatDateShort, getVerificationTextTone } from '../lib/utils';

interface GuideDetailViewProps {
  guideId: string | null;
  onNavigate: (route: NavRoute, id?: string) => void;
}

export const GuideDetailView: React.FC<GuideDetailViewProps> = ({ guideId, onNavigate }) => {
  const { guides, preferences, toggleBookmarkGuide, setGuideNote, recordGuideViewed } =
    useCompanion();
  const { showToast } = useToast();

  const guide = guides.find((g) => g.id === guideId);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState(
    (guideId && preferences.guideNotes[guideId]) || ''
  );

  useEffect(() => {
    if (guideId) {
      recordGuideViewed(guideId);
    }
    setActiveImgIndex(0);
    setLightboxOpen(false);
    setNoteDraft((guideId && preferences.guideNotes[guideId]) || '');
  }, [guideId]);

  if (!guide) {
    return (
      <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-8 text-center">
        <p className="text-base font-semibold text-[#F5F7F5]">Guide not found</p>
        <button
          type="button"
          onClick={() => onNavigate('guides')}
          className="mt-4 min-h-[40px] rounded-xl bg-[#78E39B] px-4 text-sm font-semibold text-[#111512]"
        >
          Back to Guide Library
        </button>
      </div>
    );
  }

  const isBookmarked = preferences.bookmarkedGuideIds.includes(guide.id);
  const sortedImages = [...guide.images].sort((a, b) => a.order - b.order);
  const activeImage = sortedImages[activeImgIndex] || sortedImages[0];

  const relatedGuides = guides
    .filter(
      (g) => g.id !== guide.id && (g.category === guide.category || g.season === guide.season)
    )
    .slice(0, 3);

  const tocItems = [
    { id: 'sec-summary', label: 'Summary' },
    ...guide.sections.map((s) => ({ id: s.id, label: s.heading })),
    ...(guide.recommendedPriorities.length > 0
      ? [{ id: 'sec-priorities', label: 'Recommended Priorities' }]
      : []),
    ...(guide.mistakesToAvoid.length > 0
      ? [{ id: 'sec-mistakes', label: 'Mistakes to Avoid' }]
      : []),
  ];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setMobileTocOpen(false);
    }
  };

  const renderBlock = (block: GuideContentBlock, idx: number) => {
    if (block.type === 'paragraph') {
      return (
        <p key={idx} className="text-sm sm:text-[15px] text-[#F5F7F5]/90 leading-relaxed">
          {block.text}
        </p>
      );
    }
    if (block.type === 'list') {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag
          key={idx}
          className={cn(
            'space-y-2 text-sm text-[#F5F7F5]/90 pl-5',
            block.ordered ? 'list-decimal' : 'list-disc'
          )}
        >
          {block.items.map((it, i) => (
            <li key={i} className="leading-relaxed">
              {it}
            </li>
          ))}
        </Tag>
      );
    }
    if (block.type === 'callout') {
      return (
        <div
          key={idx}
          className={cn(
            'rounded-xl border p-4 space-y-1',
            block.tone === 'warning'
              ? 'border-[#F5C76B]/40 bg-[#F5C76B]/10'
              : block.tone === 'tip'
                ? 'border-[#78E39B]/40 bg-[#78E39B]/10'
                : 'border-[#9DB8FF]/40 bg-[#9DB8FF]/10'
          )}
        >
          <div className="flex items-center gap-2 text-xs font-semibold">
            {block.tone === 'warning' && <AlertTriangle className="h-4 w-4 text-[#F5C76B]" />}
            {block.tone === 'tip' && <Lightbulb className="h-4 w-4 text-[#78E39B]" />}
            {block.tone === 'info' && <Info className="h-4 w-4 text-[#9DB8FF]" />}
            <span className="text-[#F5F7F5]">{block.title}</span>
          </div>
          <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed">{block.text}</p>
        </div>
      );
    }
    if (block.type === 'table') {
      return (
        <div key={idx} className="space-y-2">
          {block.caption && <p className="text-xs font-medium text-[#A6B0A8]">{block.caption}</p>}
          <div className="overflow-x-auto rounded-xl border border-[#343E37] bg-[#111512]">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#343E37] bg-[#191F1B] text-[#A6B0A8]">
                  {block.headers.map((h, i) => (
                    <th key={i} className="py-2.5 px-3.5 font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#343E37]">
                {block.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[#191F1B]/60">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={cn(
                          'py-2.5 px-3.5 align-top',
                          cIdx === 0 ? 'font-semibold text-[#78E39B]' : 'text-[#F5F7F5]/90'
                        )}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('guides')}
          className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#191F1B] px-3.5 text-xs font-medium text-[#F5F7F5] hover:bg-[#202923]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Guide Library</span>
        </button>

        <button
          type="button"
          onClick={() => {
            toggleBookmarkGuide(guide.id);
            showToast(
              isBookmarked ? 'Bookmark removed' : 'Bookmarked in this browser',
              'info'
            );
          }}
          className={cn(
            'min-h-[40px] inline-flex items-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition-colors',
            isBookmarked
              ? 'border-[#F5C76B] bg-[#F5C76B]/15 text-[#F5C76B]'
              : 'border-[#343E37] bg-[#191F1B] text-[#F5F7F5] hover:bg-[#202923]'
          )}
        >
          <Bookmark className={cn('h-4 w-4', isBookmarked && 'fill-current')} />
          <span>{isBookmarked ? 'Bookmarked' : 'Bookmark Guide'}</span>
        </button>
      </div>

      {/* Hero & Metadata */}
      <header className="space-y-4">
        {guide.heroImage && (
          <div className="relative h-48 sm:h-64 overflow-hidden rounded-2xl border border-[#343E37] bg-[#191F1B]">
            <ResilientImage
              src={guide.heroImage}
              alt={guide.title}
              eager
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111512] via-[#111512]/30 to-transparent" />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#A6B0A8]">
          <span className="font-semibold text-[#78E39B]">{guide.season}</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#F5C76B]">{guide.spendingStrategy}</span>
          <span aria-hidden="true">·</span>
          <span>{guide.category}</span>
          <span aria-hidden="true">·</span>
          <span>{guide.difficulty}</span>
          <span aria-hidden="true">·</span>
          <span className={getVerificationTextTone(guide.verificationStatus)}>
            {guide.verificationStatus}
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#F5F7F5] [text-wrap:balance]">
          {guide.title}
        </h1>

        <p className="text-sm sm:text-base text-[#A6B0A8] max-w-3xl leading-relaxed">
          {guide.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#A6B0A8]">
          <span>Author: {guide.author}</span>
          <span aria-hidden="true">·</span>
          <span>Source: {guide.source}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Last updated {formatDateShort(guide.updatedAt)}</span>
        </div>
      </header>

      {/* Mobile Collapsible Table of Contents */}
      <div className="lg:hidden rounded-2xl border border-[#343E37] bg-[#191F1B]">
        <button
          type="button"
          onClick={() => setMobileTocOpen((o) => !o)}
          className="w-full min-h-[46px] flex items-center justify-between px-4 text-xs font-semibold text-[#F5F7F5]"
        >
          <span>Table of Contents ({tocItems.length})</span>
          {mobileTocOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {mobileTocOpen && (
          <nav className="border-t border-[#343E37] px-4 py-3 space-y-2">
            {tocItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="block w-full text-left text-xs text-[#A6B0A8] hover:text-[#78E39B] py-1"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* Original Guide Images & Gallery */}
      {sortedImages.length > 0 && (
        <section className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-[#F5F7F5]">
              Guide Images ({sortedImages.length})
            </h2>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#343E37] bg-[#202923] px-3 text-xs font-medium text-[#78E39B] hover:bg-[#2a362e]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              <span>Zoom &amp; Fullscreen</span>
            </button>
          </div>

          <div
            onClick={() => setLightboxOpen(true)}
            className="relative overflow-hidden rounded-xl border border-[#343E37] bg-[#111512] cursor-zoom-in"
          >
            <ResilientImage
              src={activeImage.url}
              alt={activeImage.caption || guide.title}
              className="w-full max-h-[540px] object-contain mx-auto"
            />
          </div>

          {activeImage.caption && <p className="text-xs text-[#A6B0A8]">{activeImage.caption}</p>}

          {sortedImages.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {sortedImages.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImgIndex(idx)}
                  className={cn(
                    'h-16 w-24 shrink-0 overflow-hidden rounded-lg border transition-colors',
                    idx === activeImgIndex
                      ? 'border-[#78E39B]'
                      : 'border-[#343E37] opacity-70 hover:opacity-100'
                  )}
                >
                  <ResilientImage
                    src={img.url}
                    alt={img.caption || `Image ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {activeImage.transcription && (
            <div className="rounded-xl border border-[#343E37] bg-[#111512] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#78E39B] mb-1.5">
                <FileText className="h-3.5 w-3.5" />
                <span>Transcribed Image Text</span>
              </div>
              <p className="text-sm text-[#F5F7F5] leading-relaxed whitespace-pre-wrap">
                {activeImage.transcription}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Main Article + Sticky Desktop Sidebar */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <section id="sec-summary" className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-2">
            <h2 className="text-lg font-semibold text-[#F5F7F5]">Summary</h2>
            <p className="text-sm sm:text-base text-[#F5F7F5]/90 leading-relaxed">{guide.summary}</p>
          </section>

          {guide.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-4 scroll-mt-20"
            >
              <h2 className="text-lg font-semibold text-[#F5F7F5]">{section.heading}</h2>
              <div className="space-y-4">
                {section.blocks.map((block, idx) => renderBlock(block, idx))}
              </div>
            </section>
          ))}

          {guide.recommendedPriorities.length > 0 && (
            <section
              id="sec-priorities"
              className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 scroll-mt-20"
            >
              <h2 className="text-base font-semibold text-[#78E39B] mb-3">
                Recommended Priorities
              </h2>
              <ul className="space-y-2">
                {guide.recommendedPriorities.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#F5F7F5]">
                    <CheckCircle2 className="h-4 w-4 text-[#78E39B] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {guide.mistakesToAvoid.length > 0 && (
            <section
              id="sec-mistakes"
              className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 scroll-mt-20"
            >
              <h2 className="text-base font-semibold text-[#F5C76B] mb-3">Mistakes to Avoid</h2>
              <ul className="space-y-2">
                {guide.mistakesToAvoid.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#A6B0A8]">
                    <AlertTriangle className="h-4 w-4 text-[#F5C76B] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Sticky Desktop TOC + Notes */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          <div className="hidden lg:block rounded-2xl border border-[#343E37] bg-[#191F1B] p-5">
            <h3 className="text-xs font-semibold text-[#A6B0A8] mb-3">Table of Contents</h3>
            <nav className="space-y-1.5">
              {tocItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="block w-full text-left text-xs text-[#F5F7F5]/85 hover:text-[#78E39B] py-1 truncate"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {guide.importantNotes.length > 0 && (
            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5">
              <h3 className="text-sm font-semibold text-[#9DB8FF] mb-2">Important Notes</h3>
              <ul className="space-y-2 text-xs text-[#A6B0A8] leading-relaxed list-disc pl-4">
                {guide.importantNotes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          {guide.tips.length > 0 && (
            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5">
              <h3 className="text-sm font-semibold text-[#78E39B] mb-2">Tips</h3>
              <ul className="space-y-2 text-xs text-[#A6B0A8] leading-relaxed list-disc pl-4">
                {guide.tips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-[#F5F7F5]">Personal Notes</h3>
              <p className="text-[11px] text-[#A6B0A8] mt-0.5">
                Saved in this browser&apos;s localStorage only (does not sync between devices).
              </p>
            </div>
            <textarea
              rows={4}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Write your own notes or server reminders..."
              className="w-full rounded-xl border border-[#343E37] bg-[#111512] p-3 text-xs text-[#F5F7F5] focus:border-[#78E39B] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setGuideNote(guide.id, noteDraft);
                showToast('Note saved to this browser');
              }}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#202923] border border-[#343E37] text-xs font-semibold text-[#78E39B] hover:bg-[#2a362e]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Local Note</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Related Guides */}
      {relatedGuides.length > 0 && (
        <section className="pt-4 border-t border-[#343E37]">
          <h2 className="text-lg font-semibold text-[#F5F7F5] mb-4">Related Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedGuides.map((rg) => (
              <GuideCard
                key={rg.id}
                guide={rg}
                onSelect={(id) => onNavigate('guide-detail', id)}
              />
            ))}
          </div>
        </section>
      )}

      <ImageLightbox
        images={sortedImages}
        initialIndex={activeImgIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
};
