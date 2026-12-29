import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  Plus,
  Repeat,
  Trash2,
} from 'lucide-react';
import { useCompanion } from '../../context/CompanionContext';
import { useLiveClock } from '../../hooks/useLiveClock';
import {
  formatEventDateTime,
  getEventTemporalInfo,
  getRecurringActivitySchedule,
  sortEventsChronologically,
} from '../../lib/eventCenter';
import { isSafeHttpsUrl } from '../../lib/googleSheetsClient';
import {
  ClockFormat,
  DEFAULT_SERVER_TIMEZONE,
  getTimeZoneOffsetLabel,
  isValidTimeZone,
} from '../../lib/timeCenter';
import { cn } from '../../lib/utils';
import { GameEvent, NavRoute } from '../../types/companion';
import { CommunityEventForm } from '../events/CommunityEventForm';

interface EventCenterSectionProps {
  onNavigate: (route: NavRoute, id?: string) => void;
}

type EventCenterTab =
  | 'all'
  | 'official-confirmed'
  | 'recurring'
  | 'community-added'
  | 'unconfirmed';

type RecurringFilter = 'all' | 'Daily' | 'Weekly' | 'Guild' | 'Exploration';

const EventCard: React.FC<{
  event: GameEvent;
  now: Date;
  serverTimeZone: string;
  clockFormat: ClockFormat;
  onRemoveCommunity?: (id: string) => void;
}> = ({ event, now, serverTimeZone, clockFormat, onRemoveCommunity }) => {
  const info = getEventTemporalInfo(event, now);
  const eventZone =
    event.timezone && isValidTimeZone(event.timezone) ? event.timezone : serverTimeZone;

  const statusTone =
    info.statusKey === 'ongoing'
      ? 'text-[#78E39B]'
      : info.statusKey === 'upcoming'
        ? 'text-[#9DB8FF]'
        : info.statusKey === 'ended'
          ? 'text-[#A6B0A8]'
          : 'text-[#F5C76B]';

  const sourceLabel = event.source || (info.isOfficial ? 'Official Announcement' : 'Reference Template');

  return (
    <article
      className={cn(
        'rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors',
        info.isHappeningSoon || info.statusKey === 'ongoing'
          ? 'border-[#78E39B]/55 bg-[#202923]'
          : 'border-[#343E37] bg-[#111512]/80'
      )}
    >
      <div className="space-y-2">
        {/* Clean Unboxed Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#A6B0A8]">
            <span className={cn('font-semibold', statusTone)}>{info.statusLabel}</span>
            {info.happeningSoonLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#78E39B]">{info.happeningSoonLabel}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{event.eventType}</span>
            <span aria-hidden="true">·</span>
            <span
              className={cn(
                'font-medium',
                info.isOfficial
                  ? 'text-[#78E39B]'
                  : event.isCommunityAdded
                    ? 'text-[#F5C76B]'
                    : 'text-[#F5C76B]'
              )}
            >
              {info.isOfficial
                ? 'Official · Confirmed'
                : event.isCommunityAdded
                  ? info.isConfirmedSchedule
                    ? 'Community-Added (Not Official)'
                    : 'Community-Added · Unconfirmed'
                  : 'Unconfirmed Schedule'}
            </span>
          </div>

          {info.countdownPrefix && info.countdownText && (
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#78E39B] tabular-nums shrink-0">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>
                {info.countdownPrefix} {info.countdownText}
              </span>
            </div>
          )}
        </div>

        <h4 className="font-display text-base sm:text-lg font-bold text-[#F5F7F5] leading-snug">
          {event.name}
        </h4>

        <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed line-clamp-2">
          {event.overview}
        </p>
      </div>

      {/* Schedule & Source Details */}
      <div className="pt-3 border-t border-[#343E37]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#A6B0A8]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-[#F5F7F5]/90">
            <Calendar className="h-3.5 w-3.5 text-[#78E39B] shrink-0" />
            <span>
              {event.startDate
                ? `${formatEventDateTime(event.startDate, serverTimeZone, clockFormat)}${
                    event.endDate
                      ? ` – ${formatEventDateTime(event.endDate, serverTimeZone, clockFormat)}`
                      : ''
                  }`
                : 'Start & end dates unconfirmed'}
            </span>
          </span>
          <span className="text-[#A6B0A8]">
            Zone: {serverTimeZone.replace(/_/g, ' ')}
            {eventZone !== serverTimeZone ? ` (Source: ${eventZone.replace(/_/g, ' ')})` : ''}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {event.sourceUrl && isSafeHttpsUrl(event.sourceUrl) ? (
            <a
              href={event.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#78E39B] hover:underline"
            >
              <span>{sourceLabel}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          ) : (
            <span>Source: {sourceLabel}</span>
          )}

          {event.isCommunityAdded && onRemoveCommunity && (
            <button
              type="button"
              onClick={() => onRemoveCommunity(event.id)}
              aria-label={`Remove ${event.name}`}
              className="inline-flex items-center gap-1 text-[#A6B0A8] hover:text-[#F5C76B] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export const EventCenterSection: React.FC<EventCenterSectionProps> = ({ onNavigate }) => {
  const { events, activities, preferences, removeCommunityEvent } = useCompanion();
  const now = useLiveClock(1000);

  const [activeTab, setActiveTab] = useState<EventCenterTab>('all');
  const [recurringFilter, setRecurringFilter] = useState<RecurringFilter>('all');
  const [composerOpen, setComposerOpen] = useState(false);

  const serverTimeZone = isValidTimeZone(preferences.plannerSettings.serverTimezone)
    ? preferences.plannerSettings.serverTimezone
    : DEFAULT_SERVER_TIMEZONE;
  const clockFormat: ClockFormat =
    preferences.plannerSettings.timeFormat === '12h' ? '12h' : '24h';
  const serverOffset = getTimeZoneOffsetLabel(serverTimeZone, now);

  const categorizedEvents = useMemo(() => {
    const sorted = sortEventsChronologically(events, now);
    const officialConfirmed: GameEvent[] = [];
    const communityAdded: GameEvent[] = [];
    const unconfirmed: GameEvent[] = [];

    for (const ev of sorted) {
      const info = getEventTemporalInfo(ev, now);
      if (info.categoryGroup === 'official-confirmed') {
        officialConfirmed.push(ev);
      } else if (info.categoryGroup === 'community-added') {
        communityAdded.push(ev);
      } else {
        unconfirmed.push(ev);
      }
    }

    const activeOrUpcomingOfficial = officialConfirmed.filter((ev) => {
      const status = getEventTemporalInfo(ev, now).statusKey;
      return status === 'upcoming' || status === 'ongoing';
    });

    return {
      officialConfirmed,
      activeOrUpcomingOfficial,
      communityAdded,
      unconfirmed,
    };
  }, [events, now]);

  const displayedActivities = useMemo(() => {
    const base =
      recurringFilter === 'all'
        ? activeTab === 'all'
          ? activities.filter((a) => a.cadence === 'Daily' || a.cadence === 'Weekly' || a.id === 'act-guild')
          : activities
        : activities.filter((a) => a.cadence === recurringFilter);

    return base.map((activity) => ({
      activity,
      schedule: getRecurringActivitySchedule(
        activity,
        now,
        serverTimeZone,
        clockFormat,
        preferences.plannerSettings.serverResetHourUtc,
        preferences.plannerSettings.serverResetMinuteUtc
      ),
    }));
  }, [
    activities,
    recurringFilter,
    activeTab,
    now,
    serverTimeZone,
    clockFormat,
    preferences.plannerSettings.serverResetHourUtc,
    preferences.plannerSettings.serverResetMinuteUtc,
  ]);

  const tabs: Array<{ id: EventCenterTab; label: string }> = [
    { id: 'all', label: 'All Categories' },
    { id: 'official-confirmed', label: 'Official Confirmed' },
    { id: 'recurring', label: 'Recurring Activities' },
    { id: 'community-added', label: 'Community-Added' },
    { id: 'unconfirmed', label: 'Unconfirmed Schedules' },
  ];

  const showOfficial = activeTab === 'all' || activeTab === 'official-confirmed';
  const showRecurring = activeTab === 'all' || activeTab === 'recurring';
  const showCommunity = activeTab === 'all' || activeTab === 'community-added';
  const showUnconfirmed = activeTab === 'all' || activeTab === 'unconfirmed';

  const officialListToRender =
    activeTab === 'all'
      ? categorizedEvents.activeOrUpcomingOfficial
      : categorizedEvents.officialConfirmed;

  return (
    <section
      aria-labelledby="event-center-heading"
      className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 id="event-center-heading" className="font-display text-xl font-bold text-[#F5F7F5]">
            Event Center
          </h2>
          <p className="text-xs text-[#A6B0A8] mt-0.5">
            Track upcoming events, recurring activities, and schedules in{' '}
            <span className="text-[#F5F7F5] font-medium">
              {serverTimeZone.replace(/_/g, ' ')} ({serverOffset})
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setComposerOpen((open) => !open)}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#111512] px-3.5 text-xs font-semibold text-[#F5F7F5] hover:border-[#F5C76B] hover:text-[#F5C76B] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Community Event</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('events')}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-[#202923] border border-[#343E37] px-3.5 text-xs font-semibold text-[#78E39B] hover:border-[#78E39B] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View All Events</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* Category Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Event center categories"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'min-h-[38px] rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors',
                active
                  ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                  : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Community Event Composer */}
      {composerOpen && (
        <CommunityEventForm
          defaultTimeZone={serverTimeZone}
          onClose={() => setComposerOpen(false)}
          onCreated={() => {
            setComposerOpen(false);
            if (activeTab !== 'all') setActiveTab('community-added');
          }}
        />
      )}

      {/* 1. Official Confirmed Events */}
      {showOfficial && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#78E39B]">
              Official Confirmed Events
            </h3>
            <span className="text-xs text-[#A6B0A8] tabular-nums">
              {officialListToRender.length}{' '}
              {officialListToRender.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          {officialListToRender.length === 0 ? (
            <div className="rounded-xl border border-[#343E37] bg-[#111512]/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#F5F7F5]">
                  No confirmed upcoming official events right now.
                </p>
                <p className="text-xs text-[#A6B0A8] mt-1 leading-relaxed max-w-2xl">
                  Event start and end dates vary by server cohort and are never fabricated. Check
                  Unconfirmed Schedules below or add a Community Event for your server.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="min-h-[38px] rounded-xl border border-[#343E37] bg-[#202923] px-3.5 text-xs font-semibold text-[#F5F7F5] hover:border-[#78E39B] hover:text-[#78E39B] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                Track Server Event
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {officialListToRender.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  now={now}
                  serverTimeZone={serverTimeZone}
                  clockFormat={clockFormat}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. Recurring Game Activities */}
      {showRecurring && (
        <div className="space-y-3 pt-4 border-t border-[#343E37]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#9DB8FF]">
                Recurring Game Activities
              </h3>
              <p className="text-xs text-[#A6B0A8]">
                Daily &amp; weekly routines with next reset in your selected server timezone.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'Daily', 'Weekly', 'Guild', 'Exploration'] as const).map((cadence) => (
                <button
                  key={cadence}
                  type="button"
                  onClick={() => setRecurringFilter(cadence)}
                  className={cn(
                    'min-h-[32px] rounded-lg border px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0',
                    recurringFilter === cadence
                      ? 'border-[#9DB8FF] bg-[#202923] text-[#9DB8FF]'
                      : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
                  )}
                >
                  {cadence === 'all' ? 'All' : cadence}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {displayedActivities.map(({ activity, schedule }) => (
              <article
                key={activity.id}
                className="rounded-xl border border-[#343E37] bg-[#111512]/80 p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A6B0A8]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#9DB8FF]">
                      <Repeat className="h-3.5 w-3.5 shrink-0" />
                      <span>{schedule.cadenceLabel}</span>
                    </span>
                    <span>{activity.category}</span>
                  </div>

                  <h4 className="text-sm font-bold text-[#F5F7F5]">{activity.name}</h4>
                  <p className="text-xs text-[#A6B0A8] leading-relaxed">
                    {schedule.scheduleSummary}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#343E37]/80 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#A6B0A8]">Next occurrence:</span>
                    {schedule.countdownText && (
                      <span className="font-mono font-semibold text-[#78E39B] tabular-nums">
                        {schedule.countdownText}
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-[11px] text-[#F5F7F5]/90 tabular-nums">
                    {schedule.nextOccurrenceText}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 3. Community-Added Events */}
      {showCommunity && (
        <div className="space-y-3 pt-4 border-t border-[#343E37]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#F5C76B]">
                Community-Added Events
              </h3>
              <p className="text-xs text-[#A6B0A8]">
                Player-entered server schedules stored locally—never presented as official.
              </p>
            </div>
            <span className="text-xs text-[#A6B0A8] tabular-nums">
              {categorizedEvents.communityAdded.length}{' '}
              {categorizedEvents.communityAdded.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          {categorizedEvents.communityAdded.length === 0 ? (
            <div className="rounded-xl border border-[#343E37] bg-[#111512]/80 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#A6B0A8]">
              <span>
                No community-added server events tracked yet. Add guild raids, alliance duels, or
                server timers to track countdowns in your selected timezone.
              </span>
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="font-semibold text-[#F5C76B] hover:underline whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                + Add Community Event
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {categorizedEvents.communityAdded.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  now={now}
                  serverTimeZone={serverTimeZone}
                  clockFormat={clockFormat}
                  onRemoveCommunity={removeCommunityEvent}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. Unconfirmed Schedules */}
      {showUnconfirmed && (
        <div className="space-y-3 pt-4 border-t border-[#343E37]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#F5C76B]">
                Unconfirmed Schedules
              </h3>
              <p className="text-xs text-[#A6B0A8]">
                Reference templates without confirmed server dates—verify exact windows in-game.
              </p>
            </div>
            <span className="text-xs text-[#A6B0A8] tabular-nums">
              {categorizedEvents.unconfirmed.length}{' '}
              {categorizedEvents.unconfirmed.length === 1 ? 'template' : 'templates'}
            </span>
          </div>

          {categorizedEvents.unconfirmed.length === 0 ? (
            <p className="text-xs text-[#A6B0A8]">No unconfirmed event schedules listed.</p>
          ) : (
            <div className="space-y-3">
              {categorizedEvents.unconfirmed.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  now={now}
                  serverTimeZone={serverTimeZone}
                  clockFormat={clockFormat}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
