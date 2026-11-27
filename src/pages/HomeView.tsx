import React from 'react';
import {
  Search,
  BookOpen,
  Building2,
  Shield,
  Map,
  Calendar,
  Wrench,
  ArrowRight,
  Users,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { MEDIA_ASSETS } from '../content/media';
import { GuideCard } from '../components/guides/GuideCard';
import { NavRoute, SeasonId } from '../types/companion';
import { cn } from '../lib/utils';

interface HomeViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
  onOpenSearch: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, onOpenSearch }) => {
  const { guides, seasons } = useCompanion();

  const featuredGuides = guides.filter((g) => g.featured).slice(0, 3);
  const latestGuides = [...guides]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3);
  const curatedPopular = guides.filter((g) => g.curatedPopular).slice(0, 3);
  const f2pGuides = guides
    .filter((g) => g.spendingStrategy === 'F2P' || g.category === 'Beginner')
    .slice(0, 3);
  const communityGuides = guides.filter((g) => g.isCommunityGuide).slice(0, 3);

  const mainCategories: Array<{
    title: string;
    description: string;
    route: NavRoute;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }> = [
    {
      title: 'Planner & Tools',
      description: 'Daily/weekly checklist, build timer math, squad & power tracker',
      route: 'tools',
      icon: Wrench,
      accent: 'text-[#F5C76B]',
    },
    {
      title: 'Palmon',
      description: 'Palmanac (types & details), Tier List Palmon & Palmon Traits',
      route: 'palmon-combat',
      icon: Shield,
      accent: 'text-[#9DB8FF]',
    },
    {
      title: 'Events & Activities',
      description: 'Guild Duel, rallies, raids, investigations & event strategies',
      route: 'events',
      icon: Calendar,
      accent: 'text-[#9DB8FF]',
    },
    {
      title: 'Guide Library',
      description: 'Beginner, F2P, Low Spender, P2W & transcribed infographic guides',
      route: 'guides',
      icon: BookOpen,
      accent: 'text-[#78E39B]',
    },
    {
      title: 'Camp & Power',
      description: 'HQ progression, buildings, research, worker traits & timers',
      route: 'camp-power',
      icon: Building2,
      accent: 'text-[#78E39B]',
    },
    {
      title: 'Explorer & Titles',
      description: 'Realm titles database, map zones, temples, radar & intel',
      route: 'explorer',
      icon: Map,
      accent: 'text-[#F5C76B]',
    },
  ];

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-[#343E37] bg-[#191F1B]">
        <div className="absolute inset-0">
          <img
            src={MEDIA_ASSETS.heroCamp}
            alt="Palmon Survival wilderness camp backdrop"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111512] via-[#111512]/90 to-[#111512]/70" />
        </div>

        <div className="relative z-10 p-6 sm:p-10 max-w-3xl space-y-5">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#78E39B]">
              PALMON HUB · THE SURVIVOR&apos;S KNOWLEDGE HUB
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F7F5] [text-wrap:balance]">
              Survive. Evolve. Dominate.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A6B0A8] leading-relaxed">
              Everything you need to master Palmon Survival. Browse guides, Season 1–3 roadmaps,
              Camp &amp; Power references, Palmon profiles, Explorer titles, and F2P strategies—all
              publicly available with zero login required.
            </p>
          </div>

          {/* Large Global Search Trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full min-h-[52px] flex items-center justify-between gap-3 rounded-xl border border-[#343E37] bg-[#111512]/95 px-4 text-left hover:border-[#78E39B] transition-colors shadow-lg"
          >
            <span className="flex items-center gap-3 min-w-0">
              <Search className="h-5 w-5 text-[#78E39B] shrink-0" />
              <span className="text-sm text-[#A6B0A8] truncate">
                Search guides, Palmon, titles, Camp buildings, seasons, or transcribed images...
              </span>
            </span>
            <kbd className="hidden sm:inline font-mono text-xs text-[#A6B0A8] border border-[#343E37] rounded-md px-2 py-0.5 shrink-0">
              Ctrl+K
            </kbd>
          </button>

          {/* Quick Category Shortcuts */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#202923]/90 px-3.5 text-xs font-medium text-[#F5F7F5] hover:border-[#78E39B]/60 whitespace-nowrap"
            >
              Daily Planner
            </button>
            <button
              type="button"
              onClick={() => onNavigate('palmon-combat')}
              className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#202923]/90 px-3.5 text-xs font-medium text-[#F5F7F5] hover:border-[#78E39B]/60 whitespace-nowrap"
            >
              Palmon
            </button>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#202923]/90 px-3.5 text-xs font-medium text-[#F5F7F5] hover:border-[#78E39B]/60 whitespace-nowrap"
            >
              Events
            </button>
            <button
              type="button"
              onClick={() => onNavigate('guides')}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#78E39B] px-4 text-xs font-semibold text-[#111512] hover:bg-[#66d48a] transition-colors whitespace-nowrap"
            >
              <span>Browse Guides</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('seasons')}
              className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#202923]/90 px-3.5 text-xs font-medium text-[#F5F7F5] hover:border-[#78E39B]/60 whitespace-nowrap"
            >
              Season Guides
            </button>
          </div>
        </div>
      </section>

      {/* Main Category Cards */}
      <section aria-label="Core knowledge categories" className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F5F7F5]">Knowledge Hub Sections</h2>
          <p className="text-xs text-[#A6B0A8]">
            Jump straight to mechanics, databases, seasonal roadmaps, and player utilities.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mainCategories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.route}
                type="button"
                onClick={() => onNavigate(cat.route)}
                className="group min-h-[96px] flex items-start justify-between gap-4 rounded-2xl border border-[#343E37] bg-[#202923] p-5 text-left hover:border-[#78E39B]/50 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="h-10 w-10 rounded-xl border border-[#343E37] bg-[#191F1B] flex items-center justify-center shrink-0">
                    <Icon className={cn('h-5 w-5', cat.accent)} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#F5F7F5] group-hover:text-[#78E39B] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#A6B0A8] leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#A6B0A8] shrink-0 mt-1" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Season Shortcuts */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F5F7F5]">Season Guides</h2>
            <p className="text-xs text-[#A6B0A8]">
              Dedicated landing pages and progression roadmaps for Seasons 1, 2, and 3.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('seasons')}
            className="text-xs font-medium text-[#78E39B] hover:underline"
          >
            Open Season Center
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {seasons.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onNavigate('seasons', s.id as SeasonId)}
              className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 text-left hover:border-[#F5C76B]/60 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-[#F5C76B]">{s.id}</span>
                <span className="text-[#A6B0A8]">{s.verificationStatus}</span>
              </div>
              <h3 className="text-base font-semibold text-[#F5F7F5]">{s.name}</h3>
              <p className="text-xs text-[#A6B0A8] line-clamp-2 leading-relaxed">{s.subtitle}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Guides */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F5F7F5]">Featured Guides</h2>
            <p className="text-xs text-[#A6B0A8]">
              Core starting references and multi-section strategy guides
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('guides')}
            className="text-xs font-medium text-[#78E39B] hover:underline"
          >
            All Guides
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredGuides.map((g) => (
            <GuideCard key={g.id} guide={g} onSelect={(id) => onNavigate('guide-detail', id)} />
          ))}
        </div>
      </section>

      {/* Latest Guides & Curated Popular */}
      <section className="grid lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F5F7F5]">Latest Updated Guides</h2>
            <p className="text-xs text-[#A6B0A8]">Sorted by actual guide update date</p>
          </div>
          <div className="space-y-3">
            {latestGuides.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onNavigate('guide-detail', g.id)}
                className="w-full rounded-xl border border-[#343E37] bg-[#191F1B] p-4 text-left hover:border-[#78E39B]/50 transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#A6B0A8]">
                    <span className="text-[#78E39B] font-semibold">{g.category}</span> · {g.season}{' '}
                    · {g.updatedAt}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#F5F7F5] truncate">{g.title}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#A6B0A8] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F5F7F5]">
              Curated Essential Guides
            </h2>
            <p className="text-xs text-[#A6B0A8]">
              Editor-curated essentials (no fabricated view counts)
            </p>
          </div>
          <div className="space-y-3">
            {curatedPopular.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onNavigate('guide-detail', g.id)}
                className="w-full rounded-xl border border-[#343E37] bg-[#191F1B] p-4 text-left hover:border-[#F5C76B]/50 transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#A6B0A8]">
                    <span className="text-[#F5C76B] font-semibold">{g.spendingStrategy}</span> ·{' '}
                    {g.difficulty} · {g.verificationStatus}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#F5F7F5] truncate">{g.title}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#A6B0A8] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* F2P Recommendations & Community/Guild Guides */}
      <section className="grid lg:grid-cols-2 gap-8 items-start">
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#78E39B]">F2P Recommendations</h2>
            <p className="text-xs text-[#A6B0A8]">
              Beginner-friendly &amp; Free-to-Play progression staples
            </p>
          </div>
          <div className="space-y-2.5">
            {f2pGuides.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onNavigate('guide-detail', g.id)}
                className="w-full rounded-xl border border-[#343E37] bg-[#202923] p-3.5 text-left hover:border-[#78E39B]/50"
              >
                <p className="text-sm font-semibold text-[#F5F7F5]">{g.title}</p>
                <p className="mt-1 text-xs text-[#A6B0A8] line-clamp-2">{g.summary}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#9DB8FF]">
                Community &amp; Guild Guides
              </h2>
              <p className="text-xs text-[#A6B0A8]">
                Guild-contributed strategies with source attribution
              </p>
            </div>
            <Users className="h-5 w-5 text-[#9DB8FF]" />
          </div>
          <div className="space-y-2.5">
            {communityGuides.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onNavigate('guide-detail', g.id)}
                className="w-full rounded-xl border border-[#343E37] bg-[#202923] p-3.5 text-left hover:border-[#9DB8FF]/50"
              >
                <p className="text-xs text-[#9DB8FF]">
                  {g.guildName || g.source} · {g.author}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#F5F7F5]">{g.title}</p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
