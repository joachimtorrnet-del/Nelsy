import { FOLLOWUP_KEYS, REBOOK_DELAY_CHOICES, delayLabel, readFollowupSettings } from '@/lib/followups';

interface Props {
  /** profiles.notification_preferences as loaded (absent keys = on). */
  prefs: Record<string, unknown>;
  /** Saves one key (merged into notification_preferences by the caller). */
  onChange: (key: string, value: boolean | number) => void;
  onOpenReviews?: () => void;
}

function Switch({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`relative w-12 h-7 rounded-full transition-colors flex-shrink-0 mt-0.5 ${on ? 'bg-[#F52B8C]' : 'bg-gray-200'}`}
    >
      <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all ${on ? 'left-6' : 'left-1'}`} />
    </button>
  );
}

/** Website Settings > Client follow-ups: rebooking emails (and their delay), waitlist, review requests. */
export default function ClientFollowupsSection({ prefs, onChange, onOpenReviews }: Props) {
  const s = readFollowupSettings(prefs);
  const rows = [
    {
      key: FOLLOWUP_KEYS.rebooking, on: s.rebooking, label: 'Rebooking Reminders',
      desc: `One email ${delayLabel(s.rebookDays)} after a visit, with a link to book the same service again`,
    },
    {
      key: FOLLOWUP_KEYS.waitlist, on: s.waitlist, label: 'Waitlist',
      desc: 'On a full day, clients can join your waitlist and get an email when a spot opens',
    },
    {
      key: FOLLOWUP_KEYS.reviews, on: s.reviews, label: 'Review Requests',
      desc: 'One email after a visit asking for a star rating. Your page shows reviews from 3',
    },
  ];

  return (
    <div className="space-y-4">
      {rows.map((r) => (
        <div key={r.key}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-900">{r.label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{r.desc}</p>
            </div>
            <Switch on={r.on} onClick={() => onChange(r.key, !r.on)} label={r.label} />
          </div>
          {r.key === FOLLOWUP_KEYS.rebooking && s.rebooking && (
            <div className="mt-3 flex items-center justify-between gap-4 rounded-xl bg-white px-3 py-2.5">
              <label htmlFor="rebook-delay" className="text-sm text-gray-700">
                Send it after
                <span className="block text-xs text-gray-400">You can change it for each service</span>
              </label>
              <select
                id="rebook-delay"
                value={s.rebookDays}
                onChange={(e) => onChange(FOLLOWUP_KEYS.rebookDays, Number(e.target.value))}
                className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-900"
              >
                {!(REBOOK_DELAY_CHOICES as readonly number[]).includes(s.rebookDays) && (
                  <option value={s.rebookDays}>{delayLabel(s.rebookDays)}</option>
                )}
                {REBOOK_DELAY_CHOICES.map((d) => <option key={d} value={d}>{delayLabel(d)}</option>)}
              </select>
            </div>
          )}
        </div>
      ))}
      <p className="text-xs text-gray-400">
        Clients who unsubscribed never get rebooking or review emails. Each email has an unsubscribe link.
        {onOpenReviews && (
          <> <button type="button" onClick={onOpenReviews} className="font-semibold text-[#F52B8C] hover:underline">See your reviews</button></>
        )}
      </p>
    </div>
  );
}
