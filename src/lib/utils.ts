export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDateShort(isoOrDate: string | null | undefined): string {
  if (!isoOrDate) return 'Dates unconfirmed';
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getNextServerReset(
  hourUtc: number,
  minuteUtc: number,
  now: Date = new Date()
): { nextReset: Date; hoursLeft: number; minutesLeft: number } {
  const next = new Date(now);
  next.setUTCHours(hourUtc, minuteUtc, 0, 0);
  if (next.getTime() <= now.getTime()) {
    next.setUTCDate(next.getUTCDate() + 1);
  }
  const diffMs = Math.max(0, next.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  return {
    nextReset: next,
    hoursLeft: Math.floor(totalMinutes / 60),
    minutesLeft: totalMinutes % 60,
  };
}

export function getVerificationTextTone(status: string): string {
  switch (status) {
    case 'Official':
      return 'text-[#78E39B]';
    case 'Verified Community':
      return 'text-[#9DB8FF]';
    case 'Community Strategy':
      return 'text-[#F5C76B]';
    case 'Personal Opinion':
      return 'text-[#9DB8FF]';
    case 'Needs Update':
      return 'text-orange-300';
    case 'Sample Content':
    case 'Unverified':
    default:
      return 'text-[#A6B0A8]';
  }
}
