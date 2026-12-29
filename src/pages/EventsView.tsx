import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ArrowRight,
  Clock,
  Info,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useLiveClock } from '../hooks/useLiveClock';
import { ActivityGuideEntry, NavRoute } from '../types/companion';
import { GuideCard } from '../components/guides/GuideCard';
import { ResilientImage } from '../components/common/ResilientImage';
import { CommunityEventForm } from '../components/events/CommunityEventForm';
import {
  formatEventDateTime,
  getEventTemporalInfo,
  getRecurringActivitySchedule,
  ResolvedEventTemporalStatus,
  sortEventsChronologically,
} from '../lib/eventCenter';
import {
  ClockFormat,
  DEFAULT_SERVER_TIMEZONE,
  formatTimeZoneDisplayName,
  isValidTimeZone,
} from '../lib/timeCenter';
import { cn, getVerificationTextTone } from '../lib/utils';

interface EventsViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
}

const CADENCES: Array<'All' | ActivityGuideEntry['cadence']> = [
  'All',
  'Daily',
  'Weekly',
  'Guild',
  'Exploration',
];

export const EventsView: React.FC<EventsViewProps> = ({ onNavigate }) => {
  const { events, activities, guides, preferences, removeCommunityEvent } = useCompanion();
  const now = useLiveClock(1000);

  const [statusFilter, setStatusFilter] = useState<'all' | ResolvedEventTemporalStatus>('all');
  const [cadenceFilter, setCadenceFilter] = useState<'All' | ActivityGuideEntry['cadence']>('All');
  const [composerOpen, setComposerOpen] = useState(false);

  const serverTimeZone = isValidTimeZone(preferences.plannerSettings.serverTimezone)
    ? preferences.plannerSettings.serverTimezone
    : DEFAULT_SERVER_TIMEZONE;
  const clockFormat: ClockFormat =
    preferences.plannerSettings.timeFormat === '12h' ? '12h' : '24h';

  const filteredEvents = useMemo(() => {
    const sorted = sortEventsChronologically(events, now);
    return sorted.filter((e) =>
      statusFilter === 'all' ? true : getEventTemporalInfo(e, now).statusKey === statusFilter
    );
  }, [events, statusFilter, now]);

  const filteredActivities = useMemo(
    () =>
      activities.filter((a) => (cadenceFilter === 'All' ? true : a.cadence === cadenceFilter)),
    [activities, cadenceFilter]
  );

  const eventGuides = useMemo(
    () => guides.filter((g) => g.category === 'Events' || g.category === 'Guild'),
    [guides]
  );

  const statusTone: Record<ResolvedEventTemporalStatus, string> = {
    ongoing: 'text-[#78E39B]',
    upcoming: 'text-[#9DB8FF]',
    ended: 'text-[#A6B0A8]',
    unconfirmed: 'text-[#F5C76B]',
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
            Events &amp; Activity Guides
          </h2>
          <p className="mt-1 text-sm text-[#A6B0A8]">
            Event mechanics, Guild Duel cycles, rallies, raids, temple windows, investigations,
            and F2P / Low Spender / P2W preparation strategies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setComposerOpen((open) => !open)}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#191F1B] px-3.5 text-xs font-semibold text-[#F5C76B] hover:border-[#F5C76B] transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Community Event</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('tools')}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#191F1B] px-3.5 text-xs font-semibold text-[#78E39B] hover:bg-[#202923]"
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Open Daily &amp; Weekly Checklist</span>
          </button>
        </div>
      </div>

      {composerOpen && (
        <CommunityEventForm
          defaultTimeZone={serverTimeZone}
          onClose={() => setComposerOpen(false)}
          onCreated={() => setComposerOpen(false)}
        />
      )}

      {/* Integrity Notice */}
      <div className="rounded-xl border border-[#9DB8FF]/30 bg-[#9DB8FF]/5 p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-[#9DB8FF] shrink-0 mt-0.5" />
        <p className="text-xs text-[#A6B0A8] leading-relaxed">
          Event start/end dates vary by server cohort and are never fabricated. Times display in
          your Time Center server timezone ({formatTimeZoneDisplayName(serverTimeZone)}). Templates
          without confirmed dates display <span className="text-[#F5C76B]">Unconfirmed</span>, and
          community submissions are always labeled{' '}
          <span className="text-[#F5C76B]">Community-Added · Not Official</span>.
        </p>
      </div>

      {/* Events Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-[#F5F7F5]">Events Reference</h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'ongoing', 'upcoming', 'unconfirmed', 'ended'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border capitalize transition-colors',
                  statusFilter === st
                    ? 'bg-[#78E39B] text-[#111512] border-[#78E39B]'
                    : 'bg-[#191F1B] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                )}
              >
                {st === 'all' ? 'All Events' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {filteredEvents.length === 0 ? (
            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-8 text-center text-sm text-[#A6B0A8]">
              No events match this status filter.
            </div>
          ) : (
            filteredEvents.map((ev) => {
              const info = getEventTemporalInfo(ev, now);
              return (
                <article
                  key={ev.id}
                  className={cn(
                    'rounded-2xl border bg-[#191F1B] overflow-hidden',
                    info.isHappeningSoon || info.statusKey === 'ongoing'
                      ? 'border-[#78E39B]/55'
                      : 'border-[#343E37]'
                  )}
                >
                  {ev.bannerUrl && (
                    <div className="relative h-40 sm:h-48">
                      <ResilientImage
                        src={ev.bannerUrl}
                        alt={ev.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#191F1B] via-[#191F1B]/40 to-transparent" />
                    </div>
                  )}

                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#A6B0A8]">
                          <span className={cn('font-semibold', statusTone[info.statusKey])}>
                            {info.statusLabel}
                          </span>
                          {info.happeningSoonLabel && (
                            <>
                              {' '}
                              · <span className="font-semibold text-[#78E39B]">{info.happeningSoonLabel}</span>
                            </>
                          )}{' '}
                          · {ev.eventType} ·{' '}
                          <span className={getVerificationTextTone(ev.verificationStatus)}>
                            {ev.isCommunityAdded
                              ? info.isConfirmedSchedule
                                ? 'Community-Added (Not Official)'
                                : 'Community-Added · Unconfirmed'
                              : ev.verificationStatus}
                          </span>
                        </p>
                        <h4 className="mt-1 text-xl font-bold text-[#F5F7F5]">{ev.name}</h4>
                      </div>

                      <div className="flex flex-col sm:items-end gap-1 text-xs text-[#A6B0A8] tabular-nums">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#78E39B]" />
                          <span>
                            {ev.startDate
                              ? `${formatEventDateTime(ev.startDate, serverTimeZone, clockFormat)}${
                                  ev.endDate
                                    ? ` – ${formatEventDateTime(ev.endDate, serverTimeZone, clockFormat)}`
                                    : ''
                                }`
                              : 'Verify dates in-game'}
                          </span>
                        </div>
                        {info.countdownPrefix && info.countdownText && (
                          <span className="font-mono font-semibold text-[#78E39B]">
                            {info.countdownPrefix} {info.countdownText}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-[#F5F7F5]/90 leading-relaxed">{ev.overview}</p>

                    <div className="grid lg:grid-cols-2 gap-4 text-xs">
                      <div className="rounded-xl border border-[#343E37] bg-[#111512] p-4 space-y-2">
                        <p className="font-semibold text-[#78E39B]">How It Works</p>
                        <p className="text-[#A6B0A8] leading-relaxed">{ev.howItWorks}</p>
                        <p className="font-semibold text-[#F5F7F5] pt-2">Daily Checklist</p>
                        <ul className="space-y-1 text-[#A6B0A8]">
                          {ev.dailyTasks.map((t, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#78E39B] shrink-0 mt-0.5" />
                              <span>{t}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-[#343E37] bg-[#111512] p-4 space-y-2.5">
                        <p className="font-semibold text-[#F5C76B]">
                          Strategy Highlight ({preferences.spendingProfile})
                        </p>
                        <p className="text-[#F5F7F5] leading-relaxed">
                          {preferences.spendingProfile === 'F2P'
                            ? ev.f2pStrategy
                            : preferences.spendingProfile === 'Low Spender'
                              ? ev.lowSpenderStrategy
                              : ev.p2wStrategy}
                        </p>
                        <div className="pt-2 border-t border-[#343E37] space-y-1 text-[#A6B0A8]">
                          <p>
                            <span className="text-[#78E39B] font-medium">Free Rewards:</span>{' '}
                            {ev.freeRewards.join('; ')}
                          </p>
                          <p>
                            <span className="text-[#9DB8FF] font-medium">Premium Tiers:</span>{' '}
                            {ev.premiumRewards.join('; ')}
                          </p>
                        </div>
                      </div>
                    </div>

                    {(ev.relatedGuideIds.length > 0 || ev.isCommunityAdded) && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#343E37]">
                        <div className="flex flex-wrap gap-2">
                          {ev.relatedGuideIds.map((gid) => {
                            const g = guides.find((item) => item.id === gid);
                            if (!g) return null;
                            return (
                              <button
                                key={gid}
                                type="button"
                                onClick={() => onNavigate('guide-detail', gid)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78E39B] hover:underline"
                              >
                                <span>Read {g.title}</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            );
                          })}
                        </div>
                        {ev.isCommunityAdded && (
                          <button
                            type="button"
                            onClick={() => removeCommunityEvent(ev.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#A6B0A8] hover:text-[#F5C76B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove Community Event</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Daily, Weekly, Guild & Exploration Activity Guides */}
      <section className="space-y-4 pt-4 border-t border-[#343E37]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#F5F7F5]">
              Daily, Weekly &amp; Guild Activity Guides
            </h3>
            <p className="text-xs text-[#A6B0A8]">
              Guild Duel, Rallies, Raids, Temple Activities, Investigations &amp; Radar
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {CADENCES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCadenceFilter(c)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors',
                  cadenceFilter === c
                    ? 'bg-[#9DB8FF] text-[#111512] border-[#9DB8FF]'
                    : 'bg-[#191F1B] text-[#A6B0A8] border-[#343E37] hover:text-[#F5F7F5]'
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredActivities.map((ac) => {
            const schedule = getRecurringActivitySchedule(
              ac,
              now,
              serverTimeZone,
              clockFormat,
              preferences.plannerSettings.serverResetHourUtc,
              preferences.plannerSettings.serverResetMinuteUtc
            );
            return (
              <article
                key={ac.id}
                className="rounded-2xl border border-[#343E37] bg-[#202923] p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#9DB8FF]">
                      {ac.category} · {ac.cadence}
                    </span>
                    <span className={getVerificationTextTone(ac.verificationStatus)}>
                      {ac.verificationStatus}
                    </span>
                  </div>
                  <h4 className="text-base font-semibold text-[#F5F7F5]">{ac.name}</h4>
                  <p className="text-xs text-[#A6B0A8] leading-relaxed">{ac.summary}</p>
                  <div className="rounded-xl border border-[#343E37] bg-[#111512]/70 p-3 space-y-1 text-xs">
                    <p className="text-[#A6B0A8]">{schedule.scheduleSummary}</p>
                    <p className="font-mono text-[11px] text-[#F5F7F5]/90 tabular-nums">
                      Next: {schedule.nextOccurrenceText}
                    </p>
                    {schedule.countdownText && (
                      <p className="font-mono font-semibold text-[#78E39B] tabular-nums">
                        Resets in {schedule.countdownText}
                      </p>
                    )}
                  </div>
                  <ul className="space-y-1 text-xs text-[#F5F7F5]/90">
                    {ac.checklist.map((c, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#78E39B] shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {ac.linkedGuideId && (
                  <div className="pt-2 border-t border-[#343E37]">
                    <button
                      type="button"
                      onClick={() => onNavigate('guide-detail', ac.linkedGuideId)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78E39B] hover:underline"
                    >
                      <span>Open Strategy Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Related Guides */}
      {eventGuides.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-[#343E37]">
          <h3 className="font-display text-lg font-bold text-[#F5F7F5]">
            Event &amp; Guild Strategy Guides
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {eventGuides.map((g) => (
              <GuideCard key={g.id} guide={g} onSelect={(id) => onNavigate('guide-detail', id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
