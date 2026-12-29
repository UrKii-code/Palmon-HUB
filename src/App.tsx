/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { CompanionProvider, useCompanion } from './context/CompanionContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { GlobalSearchModal } from './components/search/GlobalSearchModal';
import { HomeView } from './pages/HomeView';
import { GuidesView, GuidesSectionTab } from './pages/GuidesView';
import { GuideDetailView } from './pages/GuideDetailView';
import { PalmonCombatView } from './pages/PalmonCombatView';
import { EventsView } from './pages/EventsView';
import { ToolsView } from './pages/ToolsView';
import { NewsView } from './pages/NewsView';
import { NavRoute, SeasonId } from './types/companion';

const VALID_ROUTES: NavRoute[] = [
  'home',
  'guides',
  'guide-detail',
  'camp-power',
  'palmon-combat',
  'seasons',
  'explorer',
  'events',
  'tools',
  'news',
];

function parseInitialRoute(): { route: NavRoute; selectedId: string | null } {
  try {
    const params = new URLSearchParams(window.location.search);
    const sec = params.get('section') as NavRoute | null;
    const id = params.get('id');
    if (sec && VALID_ROUTES.includes(sec)) {
      return { route: sec, selectedId: id };
    }
  } catch {
    // Ignore malformed query params
  }
  return { route: 'home', selectedId: null };
}

const HubAppContent: React.FC = () => {
  const { preferences } = useCompanion();
  const initial = parseInitialRoute();

  const [route, setRoute] = useState<NavRoute>(initial.route);
  const [selectedId, setSelectedId] = useState<string | null>(initial.selectedId);
  const [searchOpen, setSearchOpen] = useState(false);

  const navigate = useCallback((nextRoute: NavRoute, id?: string) => {
    setRoute(nextRoute);
    setSelectedId(id ?? null);
    try {
      const url = new URL(window.location.href);
      if (nextRoute === 'home' && !id) {
        url.searchParams.delete('section');
        url.searchParams.delete('id');
      } else {
        url.searchParams.set('section', nextRoute);
        if (id) url.searchParams.set('id', id);
        else url.searchParams.delete('id');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API restrictions in embedded iframes
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const seasonIdProp: SeasonId | undefined =
    selectedId === 'S1' || selectedId === 'S2' || selectedId === 'S3'
      ? selectedId
      : undefined;

  const isGuidesRoute =
    route === 'guides' ||
    route === 'seasons' ||
    route === 'camp-power' ||
    route === 'explorer';

  const guidesInitialSection: GuidesSectionTab =
    route === 'seasons'
      ? 'seasons'
      : route === 'camp-power'
        ? 'camp-power'
        : route === 'explorer'
          ? 'explorer'
          : 'library';

  return (
    <div
      className={
        preferences.themeMode === 'high-contrast'
          ? 'contrast-110 selection:bg-[#78E39B]/30'
          : 'selection:bg-[#78E39B]/30'
      }
    >
      <AppShell
        activeRoute={route}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
      >
        {route === 'home' && (
          <HomeView onNavigate={navigate} onOpenSearch={() => setSearchOpen(true)} />
        )}
        {isGuidesRoute && (
          <GuidesView
            onNavigate={navigate}
            initialSection={guidesInitialSection}
            initialSeason={seasonIdProp}
            initialTitleId={route === 'explorer' ? selectedId : null}
          />
        )}
        {route === 'guide-detail' && (
          <GuideDetailView guideId={selectedId} onNavigate={navigate} />
        )}
        {route === 'palmon-combat' && (
          <PalmonCombatView onNavigate={navigate} initialPalmonId={selectedId} />
        )}
        {route === 'events' && <EventsView onNavigate={navigate} />}
        {route === 'tools' && <ToolsView onNavigate={navigate} />}
        {route === 'news' && <NewsView onNavigate={navigate} />}
      </AppShell>

      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <CompanionProvider>
        <HubAppContent />
      </CompanionProvider>
    </ToastProvider>
  );
}
