import React, { useMemo, useState } from 'react';
import { CalendarPlus, X } from 'lucide-react';
import { useCompanion } from '../../context/CompanionContext';
import { zonedWallTimeToIsoUtc } from '../../lib/eventCenter';
import { isSafeHttpsUrl } from '../../lib/googleSheetsClient';
import { getAvailableTimeZoneOptions, isValidTimeZone } from '../../lib/timeCenter';

interface CommunityEventFormProps {
  defaultTimeZone: string;
  onClose?: () => void;
  onCreated?: () => void;
}

export const CommunityEventForm: React.FC<CommunityEventFormProps> = ({
  defaultTimeZone,
  onClose,
  onCreated,
}) => {
  const { addCommunityEvent } = useCompanion();

  const initialZone = isValidTimeZone(defaultTimeZone) ? defaultTimeZone : 'UTC';
  const timeZoneOptions = useMemo(() => getAvailableTimeZoneOptions(new Date()), []);

  const [name, setName] = useState('');
  const [eventType, setEventType] = useState('Alliance / Server Event');
  const [overview, setOverview] = useState('');
  const [timezone, setTimezone] = useState(initialZone);
  const [startLocal, setStartLocal] = useState('');
  const [endLocal, setEndLocal] = useState('');
  const [confirmationStatus, setConfirmationStatus] = useState<'unconfirmed' | 'confirmed'>(
    'unconfirmed'
  );
  const [source, setSource] = useState('Community / Guild Notice');
  const [sourceUrl, setSourceUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter an event title.');
      return;
    }
    if (!overview.trim()) {
      setError('Please enter a short description for this event.');
      return;
    }

    const trimmedUrl = sourceUrl.trim();
    if (trimmedUrl && !isSafeHttpsUrl(trimmedUrl)) {
      setError('Reference link must be a valid https:// URL.');
      return;
    }

    let startIso: string | null = null;
    let endIso: string | null = null;

    if (startLocal.trim()) {
      startIso = zonedWallTimeToIsoUtc(startLocal, timezone);
      if (!startIso) {
        setError('Start date and time format is invalid.');
        return;
      }
    }

    if (endLocal.trim()) {
      endIso = zonedWallTimeToIsoUtc(endLocal, timezone);
      if (!endIso) {
        setError('End date and time format is invalid.');
        return;
      }
    }

    if (confirmationStatus === 'confirmed' && !startIso) {
      setError('Please enter a start date and time for a player-confirmed schedule.');
      return;
    }

    if (startIso && endIso && Date.parse(endIso) < Date.parse(startIso)) {
      setError('End date and time must be after the start date and time.');
      return;
    }

    addCommunityEvent({
      name,
      overview,
      startDate: startIso,
      endDate: endIso,
      timezone,
      eventType,
      source: source.trim() || 'Community Submission',
      sourceUrl: trimmedUrl || undefined,
      confirmationStatus,
    });

    setName('');
    setOverview('');
    setStartLocal('');
    setEndLocal('');
    setSourceUrl('');
    onCreated?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[#F5C76B]/45 bg-[#111512] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#F5F7F5] flex items-center gap-2">
            <CalendarPlus className="h-4 w-4 text-[#F5C76B]" />
            <span>Add Community Event Schedule</span>
          </h3>
          <p className="text-xs text-[#A6B0A8] mt-0.5">
            Saved locally in this browser and always labeled{' '}
            <span className="text-[#F5C76B] font-medium">Community-Added · Not Official</span>.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close community event form"
            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#A6B0A8] hover:text-[#F5F7F5] hover:bg-[#202923]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
        <div className="space-y-1.5">
          <label htmlFor="comm-evt-name" className="block font-semibold text-[#F5F7F5]">
            Event Title
          </label>
          <input
            id="comm-evt-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Server 112 Temple Siege"
            className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs sm:text-sm text-[#F5F7F5] placeholder:text-[#A6B0A8]/60 focus:border-[#78E39B] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="comm-evt-type" className="block font-semibold text-[#F5F7F5]">
            Event Type
          </label>
          <input
            id="comm-evt-type"
            type="text"
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            placeholder="e.g., Guild Competition, Raid, Server Event"
            className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs sm:text-sm text-[#F5F7F5] placeholder:text-[#A6B0A8]/60 focus:border-[#78E39B] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="comm-evt-status" className="block font-semibold text-[#F5F7F5]">
            Schedule Confirmation
          </label>
          <select
            id="comm-evt-status"
            value={confirmationStatus}
            onChange={(e) =>
              setConfirmationStatus(e.target.value as 'unconfirmed' | 'confirmed')
            }
            className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs sm:text-sm text-[#F5F7F5] focus:border-[#78E39B] focus:outline-none"
          >
            <option value="unconfirmed">Unconfirmed / Estimated (Community)</option>
            <option value="confirmed">Verified for My Server (Community, Not Official)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="comm-evt-tz" className="block font-semibold text-[#F5F7F5]">
            Event Timezone
          </label>
          <select
            id="comm-evt-tz"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs sm:text-sm text-[#F5F7F5] focus:border-[#78E39B] focus:outline-none"
          >
            {timeZoneOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="comm-evt-start" className="block font-semibold text-[#F5F7F5]">
            Start Date &amp; Time
          </label>
          <input
            id="comm-evt-start"
            type="datetime-local"
            value={startLocal}
            onChange={(e) => setStartLocal(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs sm:text-sm text-[#F5F7F5] focus:border-[#78E39B] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="comm-evt-end" className="block font-semibold text-[#F5F7F5]">
            End Date &amp; Time (Optional)
          </label>
          <input
            id="comm-evt-end"
            type="datetime-local"
            value={endLocal}
            onChange={(e) => setEndLocal(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs sm:text-sm text-[#F5F7F5] focus:border-[#78E39B] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="comm-evt-source" className="block font-semibold text-[#F5F7F5]">
            Source / Reference
          </label>
          <input
            id="comm-evt-source"
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="e.g., Guild Discord #announcements"
            className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs sm:text-sm text-[#F5F7F5] placeholder:text-[#A6B0A8]/60 focus:border-[#78E39B] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="comm-evt-url" className="block font-semibold text-[#F5F7F5]">
            Reference URL (Optional https://)
          </label>
          <input
            id="comm-evt-url"
            type="url"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://..."
            className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#191F1B] px-3 text-xs sm:text-sm text-[#F5F7F5] placeholder:text-[#A6B0A8]/60 focus:border-[#78E39B] focus:outline-none"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label htmlFor="comm-evt-desc" className="block font-semibold text-[#F5F7F5]">
            Description
          </label>
          <textarea
            id="comm-evt-desc"
            rows={2}
            value={overview}
            onChange={(e) => setOverview(e.target.value)}
            placeholder="What is happening and what should players prepare?"
            className="w-full rounded-xl border border-[#343E37] bg-[#191F1B] p-3 text-xs sm:text-sm text-[#F5F7F5] placeholder:text-[#A6B0A8]/60 focus:border-[#78E39B] focus:outline-none"
          />
        </div>
      </div>

      {error && <p className="text-xs font-medium text-[#F5C76B]">{error}</p>}

      <div className="flex justify-end gap-2">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] rounded-xl border border-[#343E37] px-4 text-xs font-semibold text-[#A6B0A8] hover:text-[#F5F7F5]"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="min-h-[38px] rounded-xl bg-[#78E39B] px-4 text-xs font-semibold text-[#111512] hover:bg-[#66d48a] transition-colors"
        >
          Save Community Event
        </button>
      </div>
    </form>
  );
};
