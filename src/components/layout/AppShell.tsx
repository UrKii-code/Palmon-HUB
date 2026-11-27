import React, { useState } from 'react';
import {
  Home,
  BookOpen,
  Building2,
  Shield,
  Compass,
  Map,
  Calendar,
  Wrench,
  Bookmark,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  MoreHorizontal,
  X,
} from 'lucide-react';
import { NavRoute, SeasonId, SpendingProfile } from '../../types/companion';
import { useCompanion } from '../../context/CompanionContext';
import { PWAInstallButton, OfflineIndicator } from '../pwa/PWAInstallButton';
import { cn } from '../../lib/utils';

interface AppShellProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute, id?: string) => void;
  onOpenSearch: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  route: NavRoute;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { route: 'tools', label: 'Planner & Tools', shortLabel: 'Planner', icon: Wrench },
  { route: 'palmon-combat', label: 'Palmon', shortLabel: 'Palmon', icon: Shield },
  { route: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { route: 'events', label: 'Events & Activities', shortLabel: 'Events', icon: Calendar },
  { route: 'guides', label: 'Guides', shortLabel: 'Guides', icon: BookOpen },
  { route: 'seasons', label: 'Season Guides', shortLabel: 'Seasons', icon: Compass },
  { route: 'camp-power', label: 'Camp & Power', shortLabel: 'Camp', icon: Building2 },
  { route: 'explorer', label: 'Explorer & Titles', shortLabel: 'Explorer', icon: Map },
  { route: 'bookmarks', label: 'Bookmarks', shortLabel: 'Saved', icon: Bookmark },
];

const ROUTE_TITLES: Record<NavRoute, string> = {
  home: 'PALMON HUB',
  guides: 'Guides',
  'guide-detail': 'Guide Reference',
  'camp-power': 'Camp & Power',
  'palmon-combat': 'Palmon',
  seasons: 'Season Guides',
  explorer: 'Explorer & Titles',
  events: 'Events & Activities',
  tools: 'Planner & Tools',
  bookmarks: 'Bookmarks & Notes',
};

const PalmonHubLogo: React.FC = () => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
    className="h-8 w-8 shrink-0 rounded-lg border border-[#343E37] bg-[#111512]"
  >
    <path
      d="M17 6C10.5 8 7 14 7 20.5C7 24.8 10.2 28.4 14.5 29.5C13.2 25.2 13.4 19.2 17 13.5V6Z"
      fill="#78E39B"
    />
    <path
      d="M20 11L28.5 19.5L20 28L15 23L20 11Z"
      stroke="#F5C76B"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="21" cy="19.5" r="2" fill="#F5C76B" />
  </svg>
);

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  onOpenSearch,
  children,
}) => {
  const { preferences, setSeason, setSpendingProfile } = useCompanion();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const normalizedRoute = activeRoute === 'guide-detail' ? 'guides' : activeRoute;
  const mobilePrimary: NavRoute[] = ['tools', 'palmon-combat', 'home', 'events', 'guides'];
  const mobileSecondary = NAV_ITEMS.filter((item) => !mobilePrimary.includes(item.route));

  return (
    <div className="min-h-screen bg-[#111512] text-[#F5F7F5] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r border-[#343E37] bg-[#191F1B] transition-[width] duration-200 shrink-0',
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-[254px]'
        )}
      >
        <div className="flex h-14 items-center justify-between gap-2 border-b border-[#343E37] px-3.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 min-w-0 text-left"
          >
            <PalmonHubLogo />
            {!sidebarCollapsed && (
              <span className="font-display text-sm font-bold tracking-tight text-[#F5F7F5] whitespace-nowrap">
                PALMON HUB
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#A6B0A8] hover:text-[#F5F7F5] hover:bg-[#202923]"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = normalizedRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                title={sidebarCollapsed ? item.label : undefined}
                className={cn(
                  'w-full min-h-[42px] flex items-center justify-between gap-2.5 rounded-xl px-3 text-sm font-medium transition-colors whitespace-nowrap',
                  isActive
                    ? 'bg-[#202923] text-[#78E39B] border border-[#343E37]'
                    : 'text-[#A6B0A8] hover:text-[#F5F7F5] hover:bg-[#202923]/60 border border-transparent'
                )}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className={cn('h-4 w-4 shrink-0', isActive && 'text-[#78E39B]')} />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!sidebarCollapsed &&
                  item.route === 'bookmarks' &&
                  preferences.bookmarkedGuideIds.length > 0 && (
                    <span className="font-mono text-[11px] text-[#F5C76B] tabular-nums">
                      {preferences.bookmarkedGuideIds.length}
                    </span>
                  )}
              </button>
            );
          })}
        </nav>

        {/* Season Shortcuts + Browser Storage Note */}
        <div className="border-t border-[#343E37] p-3 space-y-2.5">
          {!sidebarCollapsed && (
            <>
              <p className="text-[11px] font-medium text-[#A6B0A8] px-1">Season Shortcuts</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['S1', 'S2', 'S3'] as SeasonId[]).map((sid) => (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => {
                      setSeason(sid);
                      onNavigate('seasons', sid);
                    }}
                    className={cn(
                      'min-h-[34px] rounded-lg border text-xs font-semibold transition-colors',
                      preferences.currentSeason === sid
                        ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                        : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
                    )}
                  >
                    {sid}
                  </button>
                ))}
              </div>
              <p className="px-1 text-[11px] text-[#A6B0A8]/80 leading-snug">
                No login required. Bookmarks & notes stay on this browser.
              </p>
            </>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Top Utility Bar */}
        <header className="hidden lg:flex h-14 sticky top-0 z-30 items-center justify-between gap-6 border-b border-[#343E37] bg-[#111512]/90 backdrop-blur-md px-6">
          <div className="flex items-center gap-4 min-w-0">
            <h1 className="text-sm font-semibold text-[#F5F7F5] truncate">
              {ROUTE_TITLES[activeRoute]}
            </h1>
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex items-center gap-2.5 min-h-[38px] w-80 rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs text-[#A6B0A8] hover:border-[#78E39B]/50 hover:text-[#F5F7F5] transition-colors"
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-[#78E39B]" />
              <span className="truncate flex-1 text-left">
                Search guides, Palmon, titles, Camp...
              </span>
              <kbd className="font-mono text-[10px] text-[#A6B0A8]/80">Ctrl+K</kbd>
            </button>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Spending strategy filter"
              className="flex items-center rounded-xl border border-[#343E37] bg-[#191F1B] p-0.5"
            >
              {(['F2P', 'Low Spender', 'P2W'] as SpendingProfile[]).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpendingProfile(sp)}
                  className={cn(
                    'px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap',
                    preferences.spendingProfile === sp
                      ? 'bg-[#202923] text-[#F5C76B]'
                      : 'text-[#A6B0A8] hover:text-[#F5F7F5]'
                  )}
                >
                  {sp}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('bookmarks')}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs font-medium text-[#F5F7F5] hover:bg-[#202923] whitespace-nowrap"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#F5C76B]" />
              <span className="tabular-nums">
                Bookmarks ({preferences.bookmarkedGuideIds.length})
              </span>
            </button>

            <PWAInstallButton compact />
          </div>
        </header>

        {/* Mobile Compact Header (52px high) */}
        <header className="lg:hidden sticky top-0 z-30 h-[52px] flex items-center justify-between gap-2 border-b border-[#343E37] bg-[#111512]/95 backdrop-blur-md px-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 min-w-0 min-h-[44px]"
          >
            <PalmonHubLogo />
            <span className="font-display text-sm font-bold text-[#F5F7F5] truncate">
              {ROUTE_TITLES[activeRoute]}
            </span>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search knowledge hub"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#78E39B] hover:bg-[#202923]"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('bookmarks')}
              aria-label="Open bookmarks"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#F5C76B] hover:bg-[#202923]"
            >
              <Bookmark className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 pb-24 lg:pb-10">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 py-5 sm:py-7">{children}</div>
        </main>

        {/* Quiet Public Footer */}
        <footer className="hidden lg:block border-t border-[#343E37] bg-[#111512] py-5 px-6 text-xs text-[#A6B0A8]">
          <div className="mx-auto max-w-[1240px] flex items-center justify-between gap-4">
            <span>
              PALMON HUB — Public, anonymous community knowledge hub for Palmon Survival. No login
              required.
            </span>
            <span>Bookmarks, checklists & notes stay in your local browser only.</span>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Nav (58px high) */}
      <nav
        aria-label="Mobile primary navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[58px] grid grid-cols-6 border-t border-[#343E37] bg-[#191F1B]/95 backdrop-blur-md"
      >
        {mobilePrimary.map((route) => {
          const item = NAV_ITEMS.find((n) => n.route === route)!;
          const Icon = item.icon;
          const isActive = normalizedRoute === route;
          return (
            <button
              key={route}
              type="button"
              onClick={() => {
                setMobileMoreOpen(false);
                onNavigate(route);
              }}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors',
                isActive ? 'text-[#78E39B]' : 'text-[#A6B0A8]'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-full px-1">{item.shortLabel}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMoreOpen((o) => !o)}
          className={cn(
            'flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors',
            mobileMoreOpen || mobileSecondary.some((s) => s.route === normalizedRoute)
              ? 'text-[#78E39B]'
              : 'text-[#A6B0A8]'
          )}
        >
          <MoreHorizontal className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Bottom Sheet */}
      {mobileMoreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More sections"
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/70 backdrop-blur-sm"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="rounded-t-3xl border-t border-[#343E37] bg-[#191F1B] px-4 pt-3 pb-6 max-h-[82vh] overflow-y-auto space-y-4"
          >
            <div className="mx-auto h-1.5 w-10 rounded-full bg-[#343E37]" />

            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#F5F7F5]">Knowledge Hub Sections</p>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close menu"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#A6B0A8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#343E37] bg-[#111512] p-3">
              <div>
                <p className="text-[11px] font-medium text-[#A6B0A8] mb-1.5">Season Focus</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['S1', 'S2', 'S3'] as SeasonId[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSeason(s)}
                      className={cn(
                        'min-h-[40px] rounded-xl text-xs font-semibold border transition-colors',
                        preferences.currentSeason === s
                          ? 'border-[#78E39B] bg-[#78E39B]/15 text-[#78E39B]'
                          : 'border-[#343E37] bg-[#202923] text-[#A6B0A8]'
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#A6B0A8] mb-1.5">Spending Strategy</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['F2P', 'Low Spender', 'P2W'] as SpendingProfile[]).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpendingProfile(sp)}
                      className={cn(
                        'min-h-[40px] rounded-xl text-xs font-semibold border transition-colors',
                        preferences.spendingProfile === sp
                          ? 'border-[#F5C76B] bg-[#F5C76B]/15 text-[#F5C76B]'
                          : 'border-[#343E37] bg-[#202923] text-[#A6B0A8]'
                      )}
                    >
                      {sp}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {mobileSecondary.map((item) => {
                const Icon = item.icon;
                const active = normalizedRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      onNavigate(item.route);
                    }}
                    className={cn(
                      'min-h-[48px] flex items-center gap-2.5 rounded-xl border px-3.5 text-sm font-medium text-left transition-colors',
                      active
                        ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                        : 'border-[#343E37] bg-[#202923] text-[#F5F7F5]'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <PWAInstallButton />
              <span className="text-[11px] text-[#A6B0A8]">Public · No login required</span>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
};
