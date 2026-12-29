import React from 'react';
import { Search, BookOpen, Shield, Calendar, Wrench } from 'lucide-react';
import { MEDIA_ASSETS } from '../content/media';
import { TimeCenterSection } from '../components/home/TimeCenterSection';
import { EventCenterSection } from '../components/home/EventCenterSection';
import { GameNewsSection } from '../components/home/GameNewsSection';
import { NavRoute } from '../types/companion';

interface HomeViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
  onOpenSearch: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, onOpenSearch }) => {
  return (
    <div className="space-y-6">
      {/* Welcome Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-[#343E37] bg-[#191F1B]">
        <div className="absolute inset-0">
          <img
            src={MEDIA_ASSETS.heroCamp}
            alt="Palmon Survival wilderness camp backdrop"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111512] via-[#111512]/90 to-[#111512]/65" />
        </div>

        <div className="relative z-10 p-5 sm:p-7 max-w-3xl space-y-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#78E39B]">
              Palmon Survival Companion
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F5F7F5] [text-wrap:balance]">
              Welcome to Palmon HUB
            </h2>
            <p className="mt-2 text-sm text-[#A6B0A8] leading-relaxed max-w-2xl">
              Your companion platform for Palmon Survival players—explore Palmons, guides, tactical
              tools, and event schedules in one place.
            </p>
          </div>

          {/* Prominent Global Search Trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full min-h-[48px] flex items-center gap-3 rounded-xl border border-[#343E37] bg-[#111512]/95 px-4 text-left hover:border-[#78E39B] focus-visible:outline-2 focus-visible:outline-[#78E39B] transition-colors"
          >
            <Search className="h-4 w-4 sm:h-5 sm:w-5 text-[#78E39B] shrink-0" />
            <span className="text-sm text-[#A6B0A8] truncate">
              Search Palmons, guides, events, and more...
            </span>
          </button>

          {/* Quick-Access Navigation */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('palmon-combat')}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#343E37] bg-[#202923]/95 px-4 text-xs font-semibold text-[#F5F7F5] hover:border-[#78E39B] hover:text-[#78E39B] transition-colors whitespace-nowrap shrink-0"
            >
              <Shield className="h-3.5 w-3.5 text-[#9DB8FF] shrink-0" />
              <span>Palmac</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#343E37] bg-[#202923]/95 px-4 text-xs font-semibold text-[#F5F7F5] hover:border-[#78E39B] hover:text-[#78E39B] transition-colors whitespace-nowrap shrink-0"
            >
              <Wrench className="h-3.5 w-3.5 text-[#F5C76B] shrink-0" />
              <span>Tools</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('guides')}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#78E39B] px-4 text-xs font-semibold text-[#111512] hover:bg-[#66d48a] transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>Guides</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#343E37] bg-[#202923]/95 px-4 text-xs font-semibold text-[#F5F7F5] hover:border-[#78E39B] hover:text-[#78E39B] transition-colors whitespace-nowrap shrink-0"
            >
              <Calendar className="h-3.5 w-3.5 text-[#9DB8FF] shrink-0" />
              <span>Events</span>
            </button>
          </div>
        </div>
      </section>

      {/* Time Center */}
      <TimeCenterSection />

      {/* Event Center */}
      <EventCenterSection onNavigate={onNavigate} />

      {/* Game News */}
      <GameNewsSection onNavigate={onNavigate} />
    </div>
  );
};
