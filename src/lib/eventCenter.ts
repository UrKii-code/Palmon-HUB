import { ActivityGuideEntry, GameEvent } from '../types/companion';
import { ClockFormat, getTimeZoneOffsetLabel, isValidTimeZone } from './timeCenter';
import { getNextServerReset } from './utils';

export type ResolvedEventTemporalStatus = 'upcoming' | 'ongoing' | 'ended' | 'unconfirmed';
export type EventCategoryGroup = 'official-confirmed' | 'community-added' | 'unconfirmed';

export interface EventTemporalInfo {
  statusKey: ResolvedEventTemporalStatus;
  statusLabel: 'Upcoming' | 'Ongoing' | 'Ended' | 'Unconfirmed';
  categoryGroup: EventCategoryGroup;
  isOfficial: boolean;
  isConfirmedSchedule: boolean;
  isHappeningSoon: boolean;
  happeningSoonLabel: 'Starting Soon' | 'Ending Soon' | null;
  countdownPrefix: 'Starts in' | 'Ends in' | null;
  countdownText: string | null;
  startMs: number | null;
  endMs: number | null;
}

export interface RecurringActivitySchedule {
  cadenceLabel: 'Daily' | 'Weekly' | 'Guild' | 'Exploration';
  scheduleSummary: string;
  nextOccurrenceText: string;
  countdownText: string | null;
  isKnownTime: boolean;
}

const HAPPENING_SOON_UPCOMING_MS = 48 * 60 * 60 * 1000;
const ENDING_SOON_ONGOING_MS = 24 * 60 * 60 * 1000;

export function formatCountdownDuration(diffMs: number): string {
  const safeMs = Math.max(0, diffMs);
  const totalSeconds = Math.floor(safeMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (days > 0) {
    return `${days}d ${hh}h ${mm}m ${ss}s`;
  }
  return `${hh}h ${mm}m ${ss}s`;
}

export function formatEventDateTime(
  isoOrDate: string | null | undefined,
  timeZone: string,
  clockFormat: ClockFormat
): string {
  if (!isoOrDate) return 'Dates unconfirmed';
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;

  const safeZone = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  const use24Hour = clockFormat === '24h';

  return new Intl.DateTimeFormat('en-US', {
    timeZone: safeZone,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: !use24Hour,
    hourCycle: use24Hour ? 'h23' : 'h12',
  }).format(parsed);
}

/**
 * Converts a local wall-clock datetime string ("YYYY-MM-DDTHH:mm") interpreted
 * in the specified IANA timezone into a UTC ISO timestamp.
 */
export function zonedWallTimeToIsoUtc(wallDateTime: string, timeZone: string): string | null {
  const match = wallDateTime
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;

  const safeZone = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  const [, year, month, day, hour, minute, second = '00'] = match;
  const targetAsUtcMs = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second)
  );

  const getZoneWallMs = (utcMs: number): number => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: safeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date(utcMs));

    const read = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((p) => p.type === type)?.value ?? '0');

    return Date.UTC(
      read('year'),
      read('month') - 1,
      read('day'),
      read('hour'),
      read('minute'),
      read('second')
    );
  };

  let guessMs = targetAsUtcMs;
  for (let i = 0; i < 2; i++) {
    const wallAtGuessMs = getZoneWallMs(guessMs);
    const diff = targetAsUtcMs - wallAtGuessMs;
    if (diff === 0) break;
    guessMs += diff;
  }

  return new Date(guessMs).toISOString();
}

export function getEventTemporalInfo(event: GameEvent, now: Date): EventTemporalInfo {
  const nowMs = now.getTime();
  const parsedStart = event.startDate ? Date.parse(event.startDate) : NaN;
  const parsedEnd = event.endDate ? Date.parse(event.endDate) : NaN;
  const startMs = Number.isNaN(parsedStart) ? null : parsedStart;
  const endMs = Number.isNaN(parsedEnd) ? null : parsedEnd;

  const isOfficial = !event.isCommunityAdded && event.verificationStatus === 'Official';
  const isConfirmedSchedule =
    startMs !== null &&
    event.confirmationStatus !== 'unconfirmed' &&
    event.status !== 'unconfirmed' &&
    event.verificationStatus !== 'Sample Content' &&
    event.verificationStatus !== 'Unverified';

  const categoryGroup: EventCategoryGroup = event.isCommunityAdded
    ? 'community-added'
    : isOfficial && isConfirmedSchedule
      ? 'official-confirmed'
      : 'unconfirmed';

  if (startMs === null) {
    return {
      statusKey: 'unconfirmed',
      statusLabel: 'Unconfirmed',
      categoryGroup,
      isOfficial,
      isConfirmedSchedule: false,
      isHappeningSoon: false,
      happeningSoonLabel: null,
      countdownPrefix: null,
      countdownText: null,
      startMs: null,
      endMs: null,
    };
  }

  if (nowMs < startMs) {
    const remainingMs = startMs - nowMs;
    const isSoon = remainingMs <= HAPPENING_SOON_UPCOMING_MS;
    return {
      statusKey: 'upcoming',
      statusLabel: 'Upcoming',
      categoryGroup,
      isOfficial,
      isConfirmedSchedule,
      isHappeningSoon: isSoon,
      happeningSoonLabel: isSoon ? 'Starting Soon' : null,
      countdownPrefix: 'Starts in',
      countdownText: formatCountdownDuration(remainingMs),
      startMs,
      endMs,
    };
  }

  if (endMs !== null && nowMs > endMs) {
    return {
      statusKey: 'ended',
      statusLabel: 'Ended',
      categoryGroup,
      isOfficial,
      isConfirmedSchedule,
      isHappeningSoon: false,
      happeningSoonLabel: null,
      countdownPrefix: null,
      countdownText: null,
      startMs,
      endMs,
    };
  }

  const remainingToEndMs = endMs !== null ? Math.max(0, endMs - nowMs) : null;
  const isEndingSoon =
    remainingToEndMs !== null && remainingToEndMs <= ENDING_SOON_ONGOING_MS;

  return {
    statusKey: 'ongoing',
    statusLabel: 'Ongoing',
    categoryGroup,
    isOfficial,
    isConfirmedSchedule,
    isHappeningSoon: isEndingSoon,
    happeningSoonLabel: isEndingSoon ? 'Ending Soon' : null,
    countdownPrefix: remainingToEndMs !== null ? 'Ends in' : null,
    countdownText:
      remainingToEndMs !== null ? formatCountdownDuration(remainingToEndMs) : null,
    startMs,
    endMs,
  };
}

export function sortEventsChronologically(events: GameEvent[], now: Date): GameEvent[] {
  const rank: Record<ResolvedEventTemporalStatus, number> = {
    ongoing: 0,
    upcoming: 1,
    unconfirmed: 2,
    ended: 3,
  };

  return [...events].sort((a, b) => {
    const infoA = getEventTemporalInfo(a, now);
    const infoB = getEventTemporalInfo(b, now);

    if (rank[infoA.statusKey] !== rank[infoB.statusKey]) {
      return rank[infoA.statusKey] - rank[infoB.statusKey];
    }

    if (infoA.statusKey === 'ongoing') {
      const endA = infoA.endMs ?? Number.MAX_SAFE_INTEGER;
      const endB = infoB.endMs ?? Number.MAX_SAFE_INTEGER;
      if (endA !== endB) return endA - endB;
    }

    if (infoA.startMs !== null && infoB.startMs !== null && infoA.startMs !== infoB.startMs) {
      return infoA.statusKey === 'ended'
        ? infoB.startMs - infoA.startMs
        : infoA.startMs - infoB.startMs;
    }

    return a.name.localeCompare(b.name);
  });
}

export function getRecurringActivitySchedule(
  activity: ActivityGuideEntry,
  now: Date,
  serverTimeZone: string,
  clockFormat: ClockFormat,
  resetHourUtc: number,
  resetMinuteUtc: number
): RecurringActivitySchedule {
  const safeZone = isValidTimeZone(serverTimeZone) ? serverTimeZone : 'UTC';
  const resetInfo = getNextServerReset(resetHourUtc, resetMinuteUtc, now);
  const nextResetFormatted = formatEventDateTime(
    resetInfo.nextReset.toISOString(),
    safeZone,
    clockFormat
  );
  const resetCountdown = formatCountdownDuration(
    resetInfo.nextReset.getTime() - now.getTime()
  );
  const zoneOffset = getTimeZoneOffsetLabel(safeZone, now);

  switch (activity.id) {
    case 'act-daily':
      return {
        cadenceLabel: 'Daily',
        scheduleSummary: 'Resets daily at server reset',
        nextOccurrenceText: `${nextResetFormatted} (${zoneOffset})`,
        countdownText: resetCountdown,
        isKnownTime: true,
      };
    case 'act-investigations':
      return {
        cadenceLabel: 'Daily',
        scheduleSummary: 'Daily exploration cycle before server reset',
        nextOccurrenceText: `${nextResetFormatted} (${zoneOffset})`,
        countdownText: resetCountdown,
        isKnownTime: true,
      };
    case 'act-guild':
      return {
        cadenceLabel: 'Daily',
        scheduleSummary: 'Daily tech donations & alliance helps',
        nextOccurrenceText: `${nextResetFormatted} (${zoneOffset})`,
        countdownText: resetCountdown,
        isKnownTime: true,
      };
    case 'act-weekly':
      return {
        cadenceLabel: 'Weekly',
        scheduleSummary: 'Weekly shop & ranking reset cycle',
        nextOccurrenceText: 'Check in-game weekly reset timer',
        countdownText: null,
        isKnownTime: false,
      };
    case 'act-guild-duel':
      return {
        cadenceLabel: 'Weekly',
        scheduleSummary: 'Multi-day themed guild competition cycle',
        nextOccurrenceText: 'Verify active cycle dates in-game',
        countdownText: null,
        isKnownTime: false,
      };
    case 'act-radar':
      return {
        cadenceLabel: 'Daily',
        scheduleSummary: 'Timed radar charges (avoid hitting cap)',
        nextOccurrenceText: 'Depends on in-game charge timer',
        countdownText: null,
        isKnownTime: false,
      };
    case 'act-raid':
      return {
        cadenceLabel: 'Guild',
        scheduleSummary: 'Scheduled alliance boss window',
        nextOccurrenceText: 'Set by guild leadership / in-game',
        countdownText: null,
        isKnownTime: false,
      };
    case 'act-temple':
      return {
        cadenceLabel: 'Guild',
        scheduleSummary: 'Contested server landmark window',
        nextOccurrenceText: 'Verify shield drop countdown in-game',
        countdownText: null,
        isKnownTime: false,
      };
    default:
      return {
        cadenceLabel: activity.cadence,
        scheduleSummary: `${activity.cadence} activity cycle`,
        nextOccurrenceText: 'Verify availability in-game',
        countdownText: null,
        isKnownTime: false,
      };
  }
}
