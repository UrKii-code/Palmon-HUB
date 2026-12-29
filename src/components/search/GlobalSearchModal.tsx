import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  BookOpen,
  Compass,
  Shield,
  Calendar,
  Building2,
  Map,
  Clock,
  ArrowRight,
  Wrench,
} from 'lucide-react';
import { useCompanion } from '../../context/CompanionContext';
import { NavRoute } from '../../types/companion';
import { cn } from '../../lib/utils';

type SearchCategoryFilter =
  | 'All'
  | 'Guides'
  | 'Camp & Power'
  | 'Palmon & Combat'
  | 'Seasons'
  | 'Explorer & Titles'
  | 'Events'
  | 'Tools';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: NavRoute, id?: string) => void;
}

const TOOL_SEARCH_ENTRIES = [
  {
    id: 'tool-checklist',
    title: 'Daily & Weekly Checklist',
    subtitle: 'Tools · Server reset & routine task tracker',
    keywords: 'daily weekly checklist tasks server reset tracker planner',
  },
  {
    id: 'tool-timer',
    title: 'Build Timer Math Calculator',
    subtitle: 'Tools · Speed bonus & guild help duration calculator',
    keywords: 'build timer research math speed bonus guild helps calculator',
  },
  {
    id: 'tool-power',
    title: 'Power Breakdown Tracker',
    subtitle: 'Tools · Track building, research, Palmon, and squad power',
    keywords: 'power breakdown tracker calculator squad gear',
  },
  {
    id: 'tool-squad',
    title: 'Squad Role Planner & Palmon Compare',
    subtitle: 'Tools · Plan team slots and compare Palmons or Titles',
    keywords: 'squad role planner team builder compare palmon title',
  },
  {
    id: 'tool-sheets',
    title: 'Google Sheets Sync',
    subtitle: 'Tools · Connect and refresh Palmanac spreadsheet data',
    keywords: 'google sheets sync spreadsheet palmanac export',
  },
];

const SUGGESTIONS = ['F2P', 'Headquarters', 'Realm Title', 'Season 2', 'Guild Duel', 'Build Timer'];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const {
    guides,
    seasons,
    palmon,
    combatTopics,
    buildings,
    resources,
    titles,
    explorerTopics,
    events,
    activities,
    preferences,
    addSearchHistory,
    clearSearchHistory,
  } = useCompanion();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchCategoryFilter>('All');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return [];
    const items: Array<{
      id: string;
      group: Exclude<SearchCategoryFilter, 'All'>;
      title: string;
      subtitle: string;
      route: NavRoute;
      targetId?: string;
      matchedTranscript?: boolean;
    }> = [];

    // Guides (title, description, sections text, keywords, transcribed guide images)
    guides.forEach((g) => {
      const sectionText = g.sections
        .map((sec) =>
          `${sec.heading} ${sec.blocks
            .map((b) =>
              b.type === 'paragraph'
                ? b.text
                : b.type === 'list'
                  ? b.items.join(' ')
                  : b.type === 'callout'
                    ? `${b.title} ${b.text}`
                    : `${b.caption || ''} ${b.headers.join(' ')} ${b.rows.flat().join(' ')}`
            )
            .join(' ')}`
        )
        .join(' ');
      const transcriptText = g.images.map((im) => `${im.caption} ${im.transcription}`).join(' ');
      const mainMatch =
        `${g.title} ${g.description} ${g.summary} ${g.category} ${g.season} ${g.keywords.join(' ')} ${sectionText}`
          .toLowerCase()
          .includes(q);
      const transcriptMatch = transcriptText.toLowerCase().includes(q);
      if (mainMatch || transcriptMatch) {
        items.push({
          id: `g-${g.id}`,
          group: 'Guides',
          title: g.title,
          subtitle: `${g.season} · ${g.category} · ${g.verificationStatus}`,
          route: 'guide-detail',
          targetId: g.id,
          matchedTranscript: !mainMatch && transcriptMatch,
        });
      }
    });

    // Camp & Power (buildings + resources)
    buildings.forEach((b) => {
      if (`${b.name} ${b.subcategory} ${b.purpose} ${b.stage}`.toLowerCase().includes(q)) {
        items.push({
          id: `b-${b.id}`,
          group: 'Camp & Power',
          title: b.name,
          subtitle: `${b.subcategory} · ${b.stage}`,
          route: 'camp-power',
        });
      }
    });
    resources.forEach((r) => {
      if (`${r.name} ${r.tier} ${r.sources}`.toLowerCase().includes(q)) {
        items.push({
          id: `r-${r.id}`,
          group: 'Camp & Power',
          title: r.name,
          subtitle: `Resource · ${r.tier}`,
          route: 'camp-power',
        });
      }
    });

    // Palmon & Combat
    palmon.forEach((p) => {
      const hay = `${p.name} ${p.element} ${p.role} ${p.rarity} ${p.skills
        .map((s) => `${s.name} ${s.description}`)
        .join(' ')}`.toLowerCase();
      if (hay.includes(q)) {
        items.push({
          id: `p-${p.id}`,
          group: 'Palmon & Combat',
          title: p.name,
          subtitle: `Palmon · ${p.element} · ${p.role}`,
          route: 'palmon-combat',
          targetId: p.id,
        });
      }
    });
    combatTopics.forEach((c) => {
      if (`${c.title} ${c.subcategory} ${c.summary}`.toLowerCase().includes(q)) {
        items.push({
          id: `c-${c.id}`,
          group: 'Palmon & Combat',
          title: c.title,
          subtitle: `Combat · ${c.subcategory}`,
          route: 'palmon-combat',
        });
      }
    });

    // Seasons
    seasons.forEach((s) => {
      if (`${s.id} ${s.name} ${s.overview} ${s.buildings.join(' ')}`.toLowerCase().includes(q)) {
        items.push({
          id: `s-${s.id}`,
          group: 'Seasons',
          title: s.name,
          subtitle: `${s.id} · ${s.verificationStatus}`,
          route: 'seasons',
          targetId: s.id,
        });
      }
    });

    // Explorer & Titles
    titles.forEach((t) => {
      if (`${t.name} ${t.category} ${t.description} ${t.benefits}`.toLowerCase().includes(q)) {
        items.push({
          id: `t-${t.id}`,
          group: 'Explorer & Titles',
          title: t.name,
          subtitle: `Title · ${t.category}`,
          route: 'explorer',
          targetId: t.id,
        });
      }
    });
    explorerTopics.forEach((ex) => {
      if (`${ex.title} ${ex.subcategory} ${ex.summary}`.toLowerCase().includes(q)) {
        items.push({
          id: `ex-${ex.id}`,
          group: 'Explorer & Titles',
          title: ex.title,
          subtitle: `Explorer · ${ex.subcategory}`,
          route: 'explorer',
        });
      }
    });

    // Events & Activities
    events.forEach((ev) => {
      if (`${ev.name} ${ev.eventType} ${ev.overview}`.toLowerCase().includes(q)) {
        items.push({
          id: `ev-${ev.id}`,
          group: 'Events',
          title: ev.name,
          subtitle: `Event · ${ev.status}`,
          route: 'events',
          targetId: ev.id,
        });
      }
    });
    activities.forEach((ac) => {
      if (`${ac.name} ${ac.category} ${ac.summary}`.toLowerCase().includes(q)) {
        items.push({
          id: `ac-${ac.id}`,
          group: 'Events',
          title: ac.name,
          subtitle: `Activity · ${ac.cadence}`,
          route: 'events',
        });
      }
    });

    // Tools
    TOOL_SEARCH_ENTRIES.forEach((tool) => {
      if (`${tool.title} ${tool.subtitle} ${tool.keywords}`.toLowerCase().includes(q)) {
        items.push({
          id: tool.id,
          group: 'Tools',
          title: tool.title,
          subtitle: tool.subtitle,
          route: 'tools',
        });
      }
    });

    return filter === 'All' ? items : items.filter((it) => it.group === filter);
  }, [
    q,
    filter,
    guides,
    seasons,
    palmon,
    combatTopics,
    buildings,
    resources,
    titles,
    explorerTopics,
    events,
    activities,
  ]);

  if (!isOpen) return null;

  const handleSelect = (route: NavRoute, targetId?: string) => {
    if (query.trim()) addSearchHistory(query.trim());
    onNavigate(route, targetId);
    onClose();
  };

  const categories: SearchCategoryFilter[] = [
    'All',
    'Guides',
    'Camp & Power',
    'Palmon & Combat',
    'Seasons',
    'Explorer & Titles',
    'Events',
    'Tools',
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global knowledge hub search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm p-4 sm:pt-16"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#343E37] bg-[#191F1B] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center gap-3 border-b border-[#343E37] px-4 py-3">
          <Search className="h-5 w-5 text-[#78E39B] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Palmons, guides, events, and more..."
            className="w-full bg-transparent text-sm sm:text-base text-[#F5F7F5] placeholder-[#A6B0A8]/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#A6B0A8] hover:text-[#F5F7F5] hover:bg-[#202923]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#343E37] bg-[#111512]/60 px-4 py-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                filter === cat
                  ? 'bg-[#78E39B] text-[#111512]'
                  : 'text-[#A6B0A8] hover:text-[#F5F7F5] hover:bg-[#202923]'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {!q ? (
            <>
              {preferences.searchHistory.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#A6B0A8]">
                      Search History (Local Browser)
                    </span>
                    <button
                      type="button"
                      onClick={clearSearchHistory}
                      className="text-xs text-[#A6B0A8] hover:text-[#F5F7F5]"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {preferences.searchHistory.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="flex items-center gap-1.5 rounded-lg border border-[#343E37] bg-[#202923] px-3 py-1.5 text-xs text-[#F5F7F5] hover:border-[#78E39B]/50"
                      >
                        <Clock className="h-3 w-3 text-[#A6B0A8]" />
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-[#A6B0A8] mb-2">Popular Lookups</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setQuery(s)}
                      className="rounded-lg border border-[#343E37] bg-[#202923]/60 px-3 py-1.5 text-xs text-[#78E39B] hover:bg-[#202923]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#F5F7F5]">
                No knowledge entries found for "{query}"
              </p>
              <p className="mt-1 text-xs text-[#A6B0A8]">
                Try another keyword, Palmon role, title name, or switch category tabs above.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#343E37]">
              {results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.route, item.targetId)}
                  className="w-full flex items-center justify-between gap-3 py-3 px-2 text-left hover:bg-[#202923] rounded-lg transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="mt-0.5 text-[#78E39B] shrink-0">
                      {item.group === 'Guides' && <BookOpen className="h-4 w-4" />}
                      {item.group === 'Camp & Power' && <Building2 className="h-4 w-4 text-[#F5C76B]" />}
                      {item.group === 'Palmon & Combat' && <Shield className="h-4 w-4 text-[#9DB8FF]" />}
                      {item.group === 'Seasons' && <Compass className="h-4 w-4 text-[#F5C76B]" />}
                      {item.group === 'Explorer & Titles' && <Map className="h-4 w-4 text-[#78E39B]" />}
                      {item.group === 'Events' && <Calendar className="h-4 w-4 text-[#9DB8FF]" />}
                      {item.group === 'Tools' && <Wrench className="h-4 w-4 text-[#F5C76B]" />}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F5F7F5]">{item.title}</p>
                      <p className="truncate text-xs text-[#A6B0A8]">
                        {item.subtitle}
                        {item.matchedTranscript ? ' · Matched in guide image transcription' : ''}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#A6B0A8] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
