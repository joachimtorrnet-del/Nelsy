import { useCallback, useEffect, useState } from 'react';
import { Check, Loader2, Plus, Settings2 } from 'lucide-react';
import { formatMoney } from '@/lib/currency';
import { addonDurationLabel, emptyAddonDraft, parseAddonDraft } from '@/lib/addons';
import type { AddonDraft, ServiceAddon } from '@/lib/addons';
import type { AddonsApi } from '@/lib/addonsApi';
import AddonsLibrary, { AddonForm } from './AddonsLibrary';

interface Props {
  profileId: string | null;
  /** Null for a service that is not saved yet. */
  serviceId: string | null;
  /** Online video services take no extras. */
  online: boolean;
  api: AddonsApi;
  currency: string;
  variant: 'web' | 'app';
}

/**
 * "Extras" of a service in the service editors (web and app). Ticking an extra saves at once
 * (service_addon_links), so it never depends on the editor's own Save button. The library of
 * extras (shared by all her services) opens from here.
 */
export default function ServiceExtrasPicker({ profileId, serviceId, online, api, currency, variant }: Props) {
  const app = variant === 'app';
  const [library, setLibrary] = useState<ServiceAddon[]>([]);
  const [linked, setLinked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<AddonDraft>(emptyAddonDraft);
  const [draftError, setDraftError] = useState('');
  const [busy, setBusy] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const reload = useCallback(async () => {
    if (!profileId) return;
    try {
      const [all, ids] = await Promise.all([api.list(profileId), serviceId ? api.linkedIds(serviceId) : Promise.resolve([])]);
      setLibrary(all);
      setLinked(ids);
      setError('');
    } catch {
      setError('Your extras could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [api, profileId, serviceId]);

  useEffect(() => { void reload(); }, [reload]);

  const saveLinks = async (next: string[]) => {
    if (!profileId || !serviceId) return;
    const before = linked;
    setLinked(next);
    try {
      await api.setLinks(profileId, serviceId, next);
      setError('');
    } catch {
      setLinked(before);
      setError('This change was not saved. Check your connection and try again.');
    }
  };

  const toggle = (id: string) => void saveLinks(linked.includes(id) ? linked.filter((x) => x !== id) : [...linked, id]);

  const createAndLink = async () => {
    if (!profileId) return;
    const parsed = parseAddonDraft(draft);
    if (!parsed.ok) { setDraftError(parsed.error); return; }
    setBusy(true);
    try {
      const created = await api.create(profileId, parsed.input);
      setLibrary((l) => [...l, created]);
      await saveLinks([...linked, created.id]);
      setDraft(emptyAddonDraft);
      setDraftError('');
      setAdding(false);
    } catch {
      setDraftError('This extra was not saved. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const title = app ? 'mb-2 block text-[15px] font-semibold text-[#1A1A1A]' : 'text-sm font-medium text-gray-700 block mb-1.5';
  const note = app ? 'text-[15px] leading-relaxed text-gray-500' : 'text-xs text-gray-400';

  if (online) {
    return (
      <div data-testid="service-extras">
        <p className={title}>Extras</p>
        <p className={note}>Extras are offered on in-person services only.</p>
      </div>
    );
  }

  const visible = library.filter((a) => a.active || linked.includes(a.id));

  return (
    <div data-testid="service-extras">
      <div className="flex items-center justify-between gap-3">
        <p className={title}>Extras <span className="font-normal text-gray-400">optional</span></p>
        {profileId && library.length > 0 && (
          <button type="button" onClick={() => setLibraryOpen(true)}
            className={`inline-flex items-center gap-1.5 font-semibold text-[#C2186F] ${app ? 'h-11 text-[15px]' : 'text-xs'}`}>
            <Settings2 className={app ? 'h-4 w-4' : 'h-3.5 w-3.5'} aria-hidden="true" /> My extras
          </button>
        )}
      </div>
      <p className={`${note} mb-3`}>
        Clients can add these when they book, like nail art or removal. Their price and time are added to the booking.
      </p>

      {!serviceId ? (
        <p className={`${note} rounded-xl bg-gray-50 px-4 py-3`}>Save the service first, then add its extras.</p>
      ) : loading ? (
        <div className="flex justify-center py-4 text-gray-400"><Loader2 className="h-5 w-5 animate-spin" aria-label="Loading" /></div>
      ) : (
        <>
          {visible.length > 0 && (
            <ul className="space-y-2" aria-label="Extras for this service">
              {visible.map((a) => {
                const on = linked.includes(a.id);
                return (
                  <li key={a.id}>
                    <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(a.id)}
                      className={`flex w-full items-center gap-3 rounded-2xl border text-left transition ${app ? 'min-h-[60px] px-4 py-3' : 'px-3.5 py-2.5'} ${
                        on ? 'border-[#F52B8C] bg-[#FFF7FB]' : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}>
                      <span className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border ${on ? 'border-[#F52B8C] bg-[#F52B8C] text-white' : 'border-gray-300'}`} aria-hidden="true">
                        {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block font-semibold text-[#1A1A1A] ${app ? 'text-[16px]' : 'text-sm'}`}>
                          {a.name}{!a.active && <span className="font-normal text-gray-400"> · archived</span>}
                        </span>
                        {a.duration_minutes > 0 && <span className={`block text-gray-500 ${app ? 'text-[14px]' : 'text-xs'}`}>{addonDurationLabel(a.duration_minutes)}</span>}
                      </span>
                      <span className={`flex-shrink-0 font-semibold tabular-nums text-[#1A1A1A] ${app ? 'text-[16px]' : 'text-sm'}`}>+{formatMoney(a.price, currency)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {adding ? (
            <div className={`mt-3 rounded-2xl bg-gray-50 ${app ? 'p-4' : 'p-3.5'}`}>
              <AddonForm draft={draft} onChange={(d) => { setDraft(d); setDraftError(''); }} currency={currency} variant={variant} error={draftError} />
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => { setAdding(false); setDraft(emptyAddonDraft); setDraftError(''); }}
                  className={`flex-1 rounded-full border border-gray-200 bg-white font-semibold text-[#1A1A1A] ${app ? 'h-12 text-[16px]' : 'h-10 text-sm'}`}>
                  Cancel
                </button>
                <button type="button" onClick={() => void createAndLink()} disabled={busy}
                  className={`flex-1 rounded-full bg-[#F52B8C] font-semibold text-white disabled:opacity-60 ${app ? 'h-12 text-[16px]' : 'h-10 text-sm'}`}>
                  {busy ? 'Saving' : 'Add extra'}
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setAdding(true)}
              className={`mt-3 inline-flex items-center gap-1.5 font-semibold text-[#C2186F] ${app ? 'h-11 text-[16px]' : 'text-sm'}`}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New extra
            </button>
          )}
        </>
      )}

      {error && <p role="alert" className={`mt-2 font-medium text-[#B42318] ${app ? 'text-[15px]' : 'text-xs'}`}>{error}</p>}

      {libraryOpen && profileId && (
        <AddonsLibrary
          profileId={profileId}
          api={api}
          currency={currency}
          variant={variant}
          onClose={() => { setLibraryOpen(false); void reload(); }}
        />
      )}
    </div>
  );
}
