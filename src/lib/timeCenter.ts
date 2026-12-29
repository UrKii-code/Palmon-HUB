export type ClockFormat = '12h' | '24h';

export interface TimeZoneOption {
  id: string;
  label: string;
  region: string;
}

export interface FormattedClockSnapshot {
  timeText: string;
  dayPeriod: string | null;
  dateText: string;
  timeZoneId: string;
  timeZoneShortName: string;
  utcOffsetLabel: string;
}

export const DEFAULT_SERVER_TIMEZONE = 'Etc/GMT+2';

const POPULAR_SERVER_TIMEZONES: string[] = [
  'Etc/GMT+2',
  'UTC',
  'America/Los_Angeles',
  'America/Denver',
  'America/Chicago',
  'America/New_York',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Moscow',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Bangkok',
  'Asia/Singapore',
  'Asia/Shanghai',
  'Asia/Seoul',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland',
];

export function isValidTimeZone(timeZone: string | undefined | null): timeZone is string {
  if (!timeZone || typeof timeZone !== 'string') return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function getDeviceTimeZone(): string {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (isValidTimeZone(resolved)) {
      return resolved;
    }
  } catch {
    // Fallback below
  }
  return 'UTC';
}

export function getTimeZoneOffsetLabel(timeZone: string, date: Date): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
    }).formatToParts(date);
    const offsetPart = parts.find((p) => p.type === 'timeZoneName')?.value || 'GMT';
    if (offsetPart === 'GMT' || offsetPart === 'UTC') {
      return 'UTC+00:00';
    }
    const match = offsetPart.match(/^GMT([+-])(\d{1,2})(?::(\d{2}))?$/);
    if (!match) {
      return offsetPart.replace('GMT', 'UTC');
    }
    const [, sign, rawHours, rawMins] = match;
    const hours = rawHours.padStart(2, '0');
    const mins = (rawMins || '00').padStart(2, '0');
    return `UTC${sign}${hours}:${mins}`;
  } catch {
    return 'UTC+00:00';
  }
}

export function formatTimeZoneDisplayName(timeZone: string): string {
  if (timeZone === 'UTC') return 'UTC';
  const etcMatch = timeZone.match(/^Etc\/GMT([+-])(\d{1,2})$/);
  if (etcMatch) {
    const [, sign, hours] = etcMatch;
    if (hours === '0') return 'UTC';
    const invertedSign = sign === '+' ? '-' : '+';
    return `UTC${invertedSign}${hours}`;
  }
  return timeZone.replace(/_/g, ' ');
}

export function getTimeZoneShortName(timeZone: string, date: Date): string {
  if (timeZone === 'UTC') return 'UTC';
  const etcMatch = timeZone.match(/^Etc\/GMT([+-])(\d{1,2})$/);
  if (etcMatch) {
    return formatTimeZoneDisplayName(timeZone);
  }
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'short',
    }).formatToParts(date);
    return parts.find((p) => p.type === 'timeZoneName')?.value || timeZone;
  } catch {
    return timeZone;
  }
}

export function formatClockSnapshot(
  date: Date,
  timeZone: string,
  format: ClockFormat
): FormattedClockSnapshot {
  const safeZone = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  const use24Hour = format === '24h';

  const timeParts = new Intl.DateTimeFormat('en-US', {
    timeZone: safeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !use24Hour,
    hourCycle: use24Hour ? 'h23' : 'h12',
  }).formatToParts(date);

  const hour = timeParts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
  const second = timeParts.find((p) => p.type === 'second')?.value ?? '00';
  const dayPeriod = !use24Hour
    ? timeParts.find((p) => p.type === 'dayPeriod')?.value ?? null
    : null;

  const dateText = new Intl.DateTimeFormat(undefined, {
    timeZone: safeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);

  return {
    timeText: `${hour}:${minute}:${second}`,
    dayPeriod,
    dateText,
    timeZoneId: safeZone,
    timeZoneShortName: getTimeZoneShortName(safeZone, date),
    utcOffsetLabel: getTimeZoneOffsetLabel(safeZone, date),
  };
}

export function getAvailableTimeZoneOptions(referenceDate: Date = new Date()): TimeZoneOption[] {
  const intlWithSupported = Intl as typeof Intl & {
    supportedValuesOf?: (key: string) => string[];
  };

  let allZones: string[] = [];
  try {
    if (typeof intlWithSupported.supportedValuesOf === 'function') {
      allZones = intlWithSupported.supportedValuesOf('timeZone');
    }
  } catch {
    allZones = [];
  }

  const combined = Array.from(
    new Set([DEFAULT_SERVER_TIMEZONE, 'UTC', ...POPULAR_SERVER_TIMEZONES, ...allZones])
  ).filter((tz) => isValidTimeZone(tz));

  return combined.map((id) => {
    const offset = getTimeZoneOffsetLabel(id, referenceDate);
    const isEtc = id.startsWith('Etc/GMT');
    const region = isEtc ? 'Fixed UTC Offsets' : id.includes('/') ? id.split('/')[0] : 'Global';
    const displayZone = formatTimeZoneDisplayName(id);
    return {
      id,
      label: `${displayZone} (${offset})`,
      region,
    };
  });
}

export function getQuickServerTimeZones(): string[] {
  return ['Etc/GMT+2', 'UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Tokyo', 'Asia/Singapore'];
}
