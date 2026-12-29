import React, { useMemo, useState } from 'react';
import { Globe, Laptop, Settings, X } from 'lucide-react';
import { useCompanion } from '../../context/CompanionContext';
import { useLiveClock } from '../../hooks/useLiveClock';
import {
  ClockFormat,
  DEFAULT_SERVER_TIMEZONE,
  formatClockSnapshot,
  formatTimeZoneDisplayName,
  getAvailableTimeZoneOptions,
  getDeviceTimeZone,
  getQuickServerTimeZones,
  isValidTimeZone,
} from '../../lib/timeCenter';
import { cn } from '../../lib/utils';

export const TimeCenterSection: React.FC = () => {
  const { preferences, updatePlannerSettings } = useCompanion();
  const now = useLiveClock(1000);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const deviceTimeZone = useMemo(() => getDeviceTimeZone(), []);

  const serverTimeZone = isValidTimeZone(preferences.plannerSettings.serverTimezone)
    ? preferences.plannerSettings.serverTimezone
    : DEFAULT_SERVER_TIMEZONE;

  const clockFormat: ClockFormat =
    preferences.plannerSettings.timeFormat === '12h' ? '12h' : '24h';

  const localClock = formatClockSnapshot(now, deviceTimeZone, clockFormat);
  const serverClock = formatClockSnapshot(now, serverTimeZone, clockFormat);

  const timeZoneOptions = useMemo(() => getAvailableTimeZoneOptions(now), [
    // Recompute offsets only when the hour/day rolls over or settings open
    settingsOpen,
    now.getUTCHours(),
  ]);

  const popularZoneIds = useMemo(() => getQuickServerTimeZones(), []);

  const groupedZones = useMemo(() => {
    const groups = new Map<string, typeof timeZoneOptions>();
    for (const option of timeZoneOptions) {
      const list = groups.get(option.region) ?? [];
      list.push(option);
      groups.set(option.region, list);
    }
    return Array.from(groups.entries());
  }, [timeZoneOptions]);

  const handleTimeFormatChange = (nextFormat: ClockFormat) => {
    updatePlannerSettings({ timeFormat: nextFormat });
  };

  const handleServerTimeZoneChange = (nextZone: string) => {
    if (!isValidTimeZone(nextZone)) return;
    updatePlannerSettings({ serverTimezone: nextZone, serverTimezoneUserSet: true });
  };

  return (
    <section
      aria-labelledby="time-center-heading"
      className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 sm:p-6 space-y-4"
    >
      {/* Time Center Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 id="time-center-heading" className="font-display text-xl font-bold text-[#F5F7F5]">
            Time Center
          </h2>
          <p className="text-xs text-[#A6B0A8] mt-0.5">
            Compare your local device clock with your Palmon Survival server time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* 12h / 24h Switch */}
          <div
            role="group"
            aria-label="Clock display format"
            className="inline-flex items-center rounded-xl border border-[#343E37] bg-[#111512] p-1 gap-1"
          >
            {(['12h', '24h'] as ClockFormat[]).map((fmt) => {
              const active = clockFormat === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleTimeFormatChange(fmt)}
                  className={cn(
                    'min-h-[34px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
                    active
                      ? 'bg-[#202923] text-[#78E39B]'
                      : 'text-[#A6B0A8] hover:text-[#F5F7F5]'
                  )}
                >
                  {fmt === '12h' ? '12-Hour' : '24-Hour'}
                </button>
              );
            })}
          </div>

          {/* Settings Toggle Button */}
          <button
            type="button"
            aria-expanded={settingsOpen}
            aria-controls="time-center-settings"
            onClick={() => setSettingsOpen((open) => !open)}
            className={cn(
              'min-h-[42px] inline-flex items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
              settingsOpen
                ? 'border-[#F5C76B] bg-[#202923] text-[#F5C76B]'
                : 'border-[#343E37] bg-[#111512] text-[#F5F7F5] hover:border-[#78E39B]'
            )}
          >
            {settingsOpen ? <X className="h-3.5 w-3.5" /> : <Settings className="h-3.5 w-3.5" />}
            <span>Server Timezone</span>
          </button>
        </div>
      </div>

      {/* Expandable Server & Clock Settings */}
      {settingsOpen && (
        <div
          id="time-center-settings"
          className="rounded-xl border border-[#343E37] bg-[#111512] p-4 space-y-3"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="server-timezone-select"
                className="block text-xs font-semibold text-[#F5F7F5]"
              >
                Preferred Game Server Timezone (IANA)
              </label>
              <select
                id="server-timezone-select"
                value={serverTimeZone}
                onChange={(e) => handleServerTimeZoneChange(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs sm:text-sm text-[#F5F7F5] focus:border-[#78E39B] focus:outline-none"
              >
                {groupedZones.map(([region, options]) => (
                  <optgroup key={region} label={region}>
                    {options.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => handleServerTimeZoneChange(deviceTimeZone)}
              className="min-h-[42px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3.5 text-xs font-semibold text-[#A6B0A8] hover:text-[#F5F7F5] hover:border-[#78E39B]/50 transition-colors whitespace-nowrap shrink-0"
            >
              Match Device ({deviceTimeZone.replace(/_/g, ' ')})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] text-[#A6B0A8] mr-1">Common server zones:</span>
            {popularZoneIds.map((zoneId) => {
              const active = serverTimeZone === zoneId;
              return (
                <button
                  key={zoneId}
                  type="button"
                  onClick={() => handleServerTimeZoneChange(zoneId)}
                  className={cn(
                    'min-h-[32px] rounded-lg border px-2.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0',
                    active
                      ? 'border-[#F5C76B] bg-[#202923] text-[#F5C76B]'
                      : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
                  )}
                >
                  {formatTimeZoneDisplayName(zoneId)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Side-by-Side Clocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Local Time Card */}
        <article className="rounded-xl border border-[#343E37] bg-[#202923] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#78E39B]">
              <Laptop className="h-4 w-4 shrink-0" />
              <span>Local Time</span>
            </div>
            <span className="text-xs text-[#A6B0A8]">Device Clock</span>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <time
                dateTime={now.toISOString()}
                className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F7F5] tabular-nums"
              >
                {localClock.timeText}
              </time>
              {localClock.dayPeriod && (
                <span className="font-mono text-sm font-semibold text-[#78E39B]">
                  {localClock.dayPeriod}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[#F5F7F5]/90">{localClock.dateText}</p>
          </div>

          <div className="pt-3 border-t border-[#343E37] flex flex-wrap items-center justify-between gap-2 text-xs text-[#A6B0A8]">
            <span className="truncate">
              {localClock.timeZoneId.replace(/_/g, ' ')}
              {localClock.timeZoneShortName &&
              localClock.timeZoneShortName !== localClock.timeZoneId
                ? ` · ${localClock.timeZoneShortName}`
                : ''}
            </span>
            <span className="font-mono text-[#78E39B] tabular-nums shrink-0">
              {localClock.utcOffsetLabel}
            </span>
          </div>
        </article>

        {/* Server Time Card */}
        <article className="rounded-xl border border-[#343E37] bg-[#202923] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F5C76B]">
              <Globe className="h-4 w-4 shrink-0" />
              <span>Server Time</span>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="text-xs font-medium text-[#F5C76B] hover:underline whitespace-nowrap shrink-0"
            >
              Change Zone
            </button>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <time
                dateTime={now.toISOString()}
                className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F7F5] tabular-nums"
              >
                {serverClock.timeText}
              </time>
              {serverClock.dayPeriod && (
                <span className="font-mono text-sm font-semibold text-[#F5C76B]">
                  {serverClock.dayPeriod}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[#F5F7F5]/90">{serverClock.dateText}</p>
          </div>

          <div className="pt-3 border-t border-[#343E37] flex flex-wrap items-center justify-between gap-2 text-xs text-[#A6B0A8]">
            <span className="truncate">
              {formatTimeZoneDisplayName(serverClock.timeZoneId)}
              {serverClock.timeZoneShortName &&
              serverClock.timeZoneShortName !== serverClock.timeZoneId &&
              serverClock.timeZoneShortName !== formatTimeZoneDisplayName(serverClock.timeZoneId)
                ? ` · ${serverClock.timeZoneShortName}`
                : ''}
            </span>
            <span className="font-mono text-[#F5C76B] tabular-nums shrink-0">
              {serverClock.utcOffsetLabel}
            </span>
          </div>
        </article>
      </div>
    </section>
  );
};
