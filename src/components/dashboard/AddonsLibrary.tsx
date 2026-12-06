import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, Plus, X } from 'lucide-react';
import { currencySymbol, formatMoney } from '@/lib/currency';
import { ADDON_DURATIONS, addonDurationLabel, addonToDraft, emptyAddonDraft, parseAddonDraft } from '@/lib/addons';
import type { AddonDraft, ServiceAddon } from '@/lib/addons';
import type { AddonsApi } from '@/lib/addonsApi';

type Variant = 'web' | 'app';

/** Name, price and extra time of one extra. */
export function AddonForm({ draft, onChange, currency, variant, error }: {
  draft: AddonDraft; onChange: (d: AddonDraft) => void; currency: string; variant: Variant; error?: string;
}) {
  const app = variant === 'app';
  const field = app
    ? 'h-12 w-full rounded-2xl border-2 border-[#ECE6EC] bg-white px-4 text-[16px] outline-none focus:border-[#F52B8C]'
    : 'h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent';
  const label = app ? 'mb-1.5 block text-[14px] font-semibold text-[#1A1A1A]' : 'mb-1 block text-xs font-medium text-gray-600';
  const minutes = ADDON_DURATIONS.includes(draft.duration_minutes) ? ADDON_DURATIONS : [...ADDON_DURATIONS, draft.duration_minutes].sort((a, b) => a - b);
  return (
    <div className="space-y-2.5">
      <label className="block">
        <span className={label}>Name</span>
        <input className={field} value={draft.name} maxLength={80} placeholder="Nail art"
          onChange={(e) => onChange({ ...draft, name: e.target.value })} />
      </label>
      <div className="grid grid-cols-2 gap-2.5">
        <label className="block">
          <span className={label}>Price ({currencySymbol(currency)})</span>
          <input className={field} value={draft.price} inputMode="decimal" placeholder="10"
            onChange={(e) => onChange({ ...draft, price: e.target.value.replace(/[^\d.,]/g, '') })} />
        </label>
        <label className="block">
          <span className={label}>Extra time</span>
          <select className={`${field} appearance-none`} value={draft.duration_minutes}
            onChange={(e) => onChange({ ...draft, duration_minutes: Number(e.target.value) })}>
            {minutes.map((m) => <option key={m} value={m}>{m === 0 ? 'No extra time' : addonDurationLabel(m)}</option>)}
          </select>
        </label>
      </div>
      {error && <p role="alert" className={`font-medium text-[#B42318] ${app ? 'text-[14px]' : 'text-xs'}`}>{error}</p>}
    </div>
  );
}

interface LibraryProps {
  profileId: string;
  api: AddonsApi;
  currency: string;
  variant: Variant;
  onClose: () => void;
}

/**
 * "My extras": the library shared by all her services. Edit, archive (hidden from clients,
 * kept on past bookings) or delete an extra, and add new ones. Full screen in the app, a
 * dialog on the website.
 */
export default function AddonsLibrary({ profileId, api, currency, variant, onClose }: LibraryProps) {
  const app = variant === 'app';
  const [addons, setAddons] = useState<ServiceAddon[]>([]);
  const [usage, setUsage] = useState<Map<string, number>>(new Map());
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null); // addon id, or 'new'
  const [draft, setDraft] = useState<AddonDraft>(emptyAddonDraft);
  const [formError, setFormError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      const [list, counts] = await Promise.all([api.list(profileId), api.usage(profileId)]);
      setAddons(list);
      setUsage(counts);
      setError('');
    } catch {
      setError('Your extras could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [api, profileId]);

  useEffect(() => { void reload(); }, [reload]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      await reload();
      return true;
    } catch {
      setError('This change was not saved. Check your connection and try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    const parsed = parseAddonDraft(draft);
    if (!parsed.ok) { setFormError(parsed.error); return; }
    const ok = await run(() => (editing === 'new' ? api.create(profileId, parsed.input) : api.update(editing!, parsed.input)));
    if (ok) { setEditing(null); setFormError(''); }
  };

  const startEdit = (a: ServiceAddon | null) => {
    setEditing(a ? a.id : 'new');
    setDraft(a ? addonToDraft(a) : emptyAddonDraft);
    setFormError('');
    setConfirmDelete(null);
  };

  const btn = app ? 'h-11 rounded-full px-4 text-[15px] font-semibold' : 'h-9 rounded-full px-3.5 text-xs font-semibold';

  const form = (
    <div className={`rounded-2xl bg-gray-50 ${app ? 'p-4' : 'p-3.5'}`}>
      <AddonForm draft={draft} onChange={(d) => { setDraft(d); setFormError(''); }} currency={currency} variant={variant} error={formError} />
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => setEditing(null)} className={`${btn} flex-1 border border-gray-200 bg-white text-[#1A1A1A]`}>Cancel</button>
        <button type="button" onClick={() => void save()} disabled={busy} className={`${btn} flex-1 bg-[#F52B8C] text-white disabled:opacity-60`}>
          {busy ? 'Saving' : editing === 'new' ? 'Add extra' : 'Save'}
        </button>
      </div>
    </div>
  );

  const body = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="My extras"
      data-testid="addons-library"
      className={app
        ? 'fixed inset-0 z-[60] flex flex-col bg-[var(--m-bg,#FAF7F9)] pt-safe'
        : 'fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4'}
      onClick={app ? undefined : (e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className={app ? 'flex min-h-0 flex-1 flex-col' : 'flex max-h-[min(720px,calc(100dvh-32px))] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl'}>
        <div className={`flex items-center justify-between gap-3 ${app ? 'm-gutter pt-3' : 'border-b border-gray-100 px-6 py-4'}`}>
          <div className="min-w-0">
            <h2 className={app ? 'm-title' : 'text-lg font-bold text-gray-900'}>My extras</h2>
            <p className={app ? 'mt-1 text-[15px] text-gray-500' : 'text-xs text-gray-500'}>Shared by all your services. Tick them on each service.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className={`min-h-0 flex-1 overflow-y-auto ${app ? 'm-gutter pb-16 pt-5' : 'px-6 py-5'}`}>
          {loading ? (
            <div className="flex justify-center py-10 text-gray-400"><Loader2 className="h-6 w-6 animate-spin" aria-label="Loading" /></div>
          ) : (
            <>
              {addons.length === 0 && editing !== 'new' && (
                <p className={`text-gray-500 ${app ? 'text-[15px]' : 'text-sm'}`}>No extras yet. Add nail art, removal or extra length, then tick them on your services.</p>
              )}
              <ul className="space-y-2.5">
                {addons.map((a) => (
                  <li key={a.id} className={app ? 'm-card p-4' : 'rounded-2xl border border-gray-100 p-3.5'}>
                    {editing === a.id ? form : (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className={`font-semibold text-[#1A1A1A] ${app ? 'text-[16px]' : 'text-sm'}`}>
                              {a.name}{!a.active && <span className="ml-1.5 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">Archived</span>}
                            </p>
                            <p className={`text-gray-500 ${app ? 'text-[14px]' : 'text-xs'}`}>
                              {[addonDurationLabel(a.duration_minutes) || 'No extra time', `${usage.get(a.id) ?? 0} service${(usage.get(a.id) ?? 0) === 1 ? '' : 's'}`].join(' · ')}
                            </p>
                          </div>
                          <p className={`flex-shrink-0 font-semibold tabular-nums text-[#1A1A1A] ${app ? 'text-[16px]' : 'text-sm'}`}>+{formatMoney(a.price, currency)}</p>
                        </div>
                        {confirmDelete === a.id ? (
                          <div className="mt-3 rounded-xl bg-[#FDECEC] p-3">
                            <p className={`font-semibold text-[#B42318] ${app ? 'text-[15px]' : 'text-xs'}`}>Delete this extra? Past bookings keep it.</p>
                            <div className="mt-2 flex gap-2">
                              <button type="button" onClick={() => setConfirmDelete(null)} className={`${btn} flex-1 bg-white text-[#1A1A1A]`}>Keep it</button>
                              <button type="button" disabled={busy} onClick={() => void run(() => api.remove(a.id)).then(() => setConfirmDelete(null))}
                                className={`${btn} flex-1 bg-[#B42318] text-white disabled:opacity-60`}>Delete</button>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            <button type="button" onClick={() => startEdit(a)} className={`${btn} border border-gray-200 bg-white text-[#1A1A1A]`}>Edit</button>
                            <button type="button" disabled={busy} onClick={() => void run(() => api.update(a.id, { active: !a.active }))}
                              className={`${btn} border border-gray-200 bg-white text-[#1A1A1A]`}>{a.active ? 'Archive' : 'Restore'}</button>
                            <button type="button" onClick={() => setConfirmDelete(a.id)} className={`${btn} text-[#B42318]`}>Delete</button>
                          </div>
                        )}
                      </>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-3">
                {editing === 'new' ? form : (
                  <button type="button" onClick={() => startEdit(null)}
                    className={`inline-flex items-center gap-1.5 font-semibold text-[#C2186F] ${app ? 'h-11 text-[16px]' : 'h-9 text-sm'}`}>
                    <Plus className="h-4 w-4" aria-hidden="true" /> New extra
                  </button>
                )}
              </div>
              <p className={`mt-5 text-gray-400 ${app ? 'text-[13px]' : 'text-xs'}`}>
                Archived extras are hidden from clients. Changing a price never changes bookings already made.
              </p>
            </>
          )}
          {error && <p role="alert" className={`mt-3 font-medium text-[#B42318] ${app ? 'text-[15px]' : 'text-xs'}`}>{error}</p>}
        </div>
      </div>
    </div>
  );

  return createPortal(body, document.body);
}
