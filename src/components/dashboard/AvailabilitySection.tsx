import { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { saveSetupState } from '../../lib/setup';
import NoShowProtectionSection from './NoShowProtectionSection';

const DAYS = [
  { label: 'Monday', value: 1 },
  { label: 'Tuesday', value: 2 },
  { label: 'Wednesday', value: 3 },
  { label: 'Thursday', value: 4 },
  { label: 'Friday', value: 5 },
  { label: 'Saturday', value: 6 },
  { label: 'Sunday', value: 0 },
];

interface DayAvailability {
  active: boolean;
  start_time: string;
  end_time: string;
}

type WeekAvailability = Record<number, DayAvailability>;

const BUFFER_OPTIONS = [
  { value: 0, label: 'No gap' },
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 60, label: '1 hour' },
];

const NOTICE_OPTIONS = [
  { value: 0, label: 'No minimum' },
  { value: 60, label: '1 hour before' },
  { value: 120, label: '2 hours before' },
  { value: 240, label: '4 hours before' },
  { value: 720, label: '12 hours before' },
  { value: 1440, label: '24 hours before' },
  { value: 2880, label: '48 hours before' },
];

// -1 means clients cannot change a booking themselves (profiles.client_changes_enabled = false).
const CHANGE_OPTIONS = [
  { value: 2, label: 'Up to 2 hours before' },
  { value: 12, label: 'Up to 12 hours before' },
  { value: 24, label: 'Up to 24 hours before' },
  { value: 48, label: 'Up to 48 hours before' },
  { value: 72, label: 'Up to 3 days before' },
  { value: -1, label: 'Never, they contact me' },
];

const DEFAULT_DAY: DayAvailability = { active: false, start_time: '09:00', end_time: '19:00' };

export default function AvailabilitySection({ profileId }: { profileId: string }) {
  const [availability, setAvailability] = useState<WeekAvailability>(() =>
    Object.fromEntries(DAYS.map((d) => [d.value, { ...DEFAULT_DAY }]))
  );
  const [bufferMinutes, setBufferMinutes] = useState(0);
  const [minNoticeMinutes, setMinNoticeMinutes] = useState(0);
  const [changeHours, setChangeHours] = useState(24);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    void supabase
      .from('availabilities')
      .select('day_of_week, start_time, end_time, active')
      .eq('profile_id', profileId)
      .then(({ data }) => {
        if (!data) return;
        const map: WeekAvailability = Object.fromEntries(
          DAYS.map((d) => [d.value, { ...DEFAULT_DAY }])
        );
        for (const row of data) {
          map[row.day_of_week] = {
            active: row.active,
            start_time: row.start_time,
            end_time: row.end_time,
          };
        }
        setAvailability(map);
      });
    void supabase
      .from('profiles')
      .select('buffer_minutes, min_notice_minutes, cancellation_hours, client_changes_enabled')
      .eq('id', profileId)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setBufferMinutes(Number(data.buffer_minutes) || 0);
        setMinNoticeMinutes(Number(data.min_notice_minutes) || 0);
        const hours = Number(data.cancellation_hours);
        setChangeHours(data.client_changes_enabled === false ? -1
          : CHANGE_OPTIONS.some((o) => o.value === hours) ? hours : 24);
      });
  }, [profileId]);

  const update = (day: number, patch: Partial<DayAvailability>) => {
    setSaved(false);
    setAvailability((prev) => ({ ...prev, [day]: { ...prev[day], ...patch } }));
  };

  const handleSave = async () => {
    if (!supabase) return;
    setSaving(true);
    setError(null);
    try {
      const rows = DAYS.map((d) => ({
        profile_id: profileId,
        day_of_week: d.value,
        active: availability[d.value].active,
        start_time: availability[d.value].start_time,
        end_time: availability[d.value].end_time,
        break_duration_minutes: 0,
      }));

      const { error: upsertError } = await supabase
        .from('availabilities')
        .upsert(rows, { onConflict: 'profile_id,day_of_week' });

      if (upsertError) throw upsertError;

      const { error: rulesError } = await supabase
        .from('profiles')
        .update({
          buffer_minutes: bufferMinutes,
          min_notice_minutes: minNoticeMinutes,
          client_changes_enabled: changeHours !== -1,
          // The cut-off is kept when she switches client changes off, so switching back on restores it.
          ...(changeHours !== -1 ? { cancellation_hours: changeHours } : {}),
        })
        .eq('id', profileId);
      if (rulesError) throw rulesError;
      setSaved(true);
      // Ticks "Set your opening hours" in the Home checklist
      void saveSetupState(profileId, { hours_set_at: new Date().toISOString() });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const activeDaysCount = DAYS.filter((d) => availability[d.value].active).length;

  return (
    <div className="space-y-3">
      {DAYS.map((day) => {
        const avail = availability[day.value];
        return (
          <div key={day.value} className="flex min-h-[44px] items-center gap-2 sm:gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={avail.active}
              aria-label={`Open on ${day.label}`}
              onClick={() => update(day.value, { active: !avail.active })}
              className={`relative w-10 h-6 rounded-full transition-colors flex-shrink-0 ${
                avail.active ? 'bg-[#F52B8C]' : 'bg-gray-200'
              }`}
            >
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${
                avail.active ? 'left-4' : 'left-0.5'
              }`} />
            </button>

            <span className={`w-20 sm:w-24 text-sm font-medium flex-shrink-0 ${avail.active ? 'text-gray-900' : 'text-gray-400'}`}>
              {day.label}
            </span>

            {avail.active ? (
              <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
                <input
                  type="time"
                  value={avail.start_time}
                  onChange={(e) => update(day.value, { start_time: e.target.value })}
                  className="min-w-0 flex-1 text-sm border border-gray-200 rounded-lg px-2 py-2 text-gray-900 focus:outline-none focus:border-[#F52B8C]"
                />
                <span className="text-gray-400 text-xs">→</span>
                <input
                  type="time"
                  value={avail.end_time}
                  onChange={(e) => update(day.value, { end_time: e.target.value })}
                  className="min-w-0 flex-1 text-sm border border-gray-200 rounded-lg px-2 py-2 text-gray-900 focus:outline-none focus:border-[#F52B8C]"
                />
              </div>
            ) : (
              <span className="text-xs text-gray-300 flex-1">Closed</span>
            )}
          </div>
        );
      })}

      <div className="pt-4 mt-2 border-t border-gray-200 space-y-4">
        <div>
          <p className="text-sm font-semibold text-gray-900">Booking rules</p>
          <p className="text-xs text-gray-500 mt-0.5">They apply to what clients can book on your page. You can still add any booking yourself.</p>
        </div>
        <div>
          <label htmlFor="rule-buffer" className="block text-sm font-medium text-gray-700 mb-1">Time between appointments</label>
          <select
            id="rule-buffer"
            value={bufferMinutes}
            onChange={(e) => { setSaved(false); setBufferMinutes(Number(e.target.value)); }}
            className="w-full h-11 text-base border border-gray-200 rounded-xl px-3 bg-white text-gray-900 focus:outline-none focus:border-[#F52B8C]"
          >
            {BUFFER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <p className="text-xs text-gray-500 mt-1">Kept free before and after each booking, to clean up or catch up. Clients book on the hour or the half hour.</p>
        </div>
        <div>
          <label htmlFor="rule-notice" className="block text-sm font-medium text-gray-700 mb-1">Latest a client can book</label>
          <select
            id="rule-notice"
            value={minNoticeMinutes}
            onChange={(e) => { setSaved(false); setMinNoticeMinutes(Number(e.target.value)); }}
            className="w-full h-11 text-base border border-gray-200 rounded-xl px-3 bg-white text-gray-900 focus:outline-none focus:border-[#F52B8C]"
          >
            {NOTICE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <p className="text-xs text-gray-500 mt-1">No more last-minute bookings you did not see coming.</p>
        </div>
        <div>
          <label htmlFor="rule-changes" className="block text-sm font-medium text-gray-700 mb-1">Clients can cancel or move a booking</label>
          <select
            id="rule-changes"
            value={changeHours}
            onChange={(e) => { setSaved(false); setChangeHours(Number(e.target.value)); }}
            className="w-full h-11 text-base border border-gray-200 rounded-xl px-3 bg-white text-gray-900 focus:outline-none focus:border-[#F52B8C]"
          >
            {CHANGE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            {changeHours === -1
              ? 'Their emails will not include a link to change the booking.'
              : 'They use a private link in their confirmation email. You get an email each time. Deposits are never refunded automatically: you decide.'}
          </p>
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-500 px-1">{error}</p>
      )}

      {saved && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-700">Saved</p>
            <p className="text-xs text-green-600">
              {activeDaysCount === 0
                ? 'No active days, so clients will not see any slots.'
                : `Active ${activeDaysCount} day${activeDaysCount > 1 ? 's' : ''} per week.`}
            </p>
          </div>
        </div>
      )}

      <button
        onClick={() => void handleSave()}
        disabled={saving}
        className="w-full mt-1 py-2.5 rounded-xl bg-[#F52B8C] text-white text-sm font-bold disabled:opacity-60 transition hover:bg-[#E0167A]"
      >
        {saving ? 'Saving…' : 'Save'}
      </button>

      <NoShowProtectionSection profileId={profileId} windowHours={changeHours === -1 ? undefined : changeHours} />
    </div>
  );
}
