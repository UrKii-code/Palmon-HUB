import React, { useState } from 'react';
import {
  Home,
  BookOpen,
  Shield,
  Calendar,
  Wrench,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { NavRoute } from '../../types/companion';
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
];

const ROUTE_TITLES: Record<NavRoute, string> = {
  home: 'PALMON HUB',
  guides: 'Guides',
  'guide-detail': 'Guides · Guide Reference',
  'camp-power': 'Guides · Camp & Power',
  'palmon-combat': 'Palmon',
  seasons: 'Guides · Season Guides',
  explorer: 'Guides · Explorer & Titles',
  events: 'Events & Activities',
  tools: 'Planner & Tools',
  bookmarks: 'PALMON HUB',
  news: 'Game News',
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const normalizedRoute: NavRoute =
    activeRoute === 'guide-detail' ||
    activeRoute === 'seasons' ||
    activeRoute === 'camp-power' ||
    activeRoute === 'explorer'
      ? 'guides'
      : activeRoute === 'news'
        ? 'home'
        : activeRoute;
  const mobilePrimary: NavRoute[] = ['tools', 'palmon-combat', 'home', 'events', 'guides'];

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
              </button>
            );
          })}
        </nav>

        {/* Browser Storage Note */}
        {!sidebarCollapsed && (
          <div className="border-t border-[#343E37] p-3">
            <p className="px-1 text-[11px] text-[#A6B0A8]/80 leading-snug">
              No login required. Checklists &amp; notes stay on this browser.
            </p>
          </div>
        )}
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
            <PWAInstallButton compact />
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
            <span>Checklists &amp; notes stay in your local browser only.</span>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Nav (58px high) */}
      <nav
        aria-label="Mobile primary navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[58px] grid grid-cols-5 border-t border-[#343E37] bg-[#191F1B]/95 backdrop-blur-md"
      >
        {mobilePrimary.map((route) => {
          const item = NAV_ITEMS.find((n) => n.route === route)!;
          const Icon = item.icon;
          const isActive = normalizedRoute === route;
          return (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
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
      </nav>

      <OfflineIndicator />
    </div>
  );
};
