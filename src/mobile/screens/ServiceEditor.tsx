import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Camera, Loader2, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { createService, deleteService, updateService, uploadImage } from '@/lib/supabase-queries';
import { imageFileProblem, uploadErrorMessage } from '@/lib/imageUpload';
import { SERVICE_REBOOK_CHOICES, delayLabel } from '@/lib/followups';
import { currencySymbol } from '@/lib/currency';
import { track } from '@/lib/analytics';
import { validatePrice } from '@/utils/validation';
import { normalizeCategory, readLastCategory, rememberLastCategory } from '@/lib/serviceCategories';
import { CategoryField } from '@/components/dashboard/CategoryField';
import { useProData } from '../hooks/useProData';
import { Toggle } from '../components/ui';
import { PINK } from '../lib/constants';
import { haptic } from '../lib/native';
import ServiceExtrasPicker from '@/components/dashboard/ServiceExtrasPicker';
import { addonsApi, createDemoAddonsApi } from '@/lib/addonsApi';
import type { AddonsApi } from '@/lib/addonsApi';
import { DEMO_ADDONS, demoAddonLinks } from '@/lib/addonsDemo';

// Demo mode: an in-memory library of extras, linked like the demo studio's services.
let demoExtrasApi: AddonsApi | null = null;
function demoExtras(services: { id: string; name: string; location_type?: 'in_person' | 'online' }[]): AddonsApi {
  demoExtrasApi ??= createDemoAddonsApi(DEMO_ADDONS, demoAddonLinks(services));
  return demoExtrasApi;
}

type PaymentMode = 'on_arrival' | 'deposit' | 'full';

const DURATIONS = [15, 30, 45, 60, 75, 90, 120, 150, 180, 240];
const PAYMENT_MODES: { id: PaymentMode; label: string; hint: string }[] = [
  { id: 'on_arrival', label: 'Pay at the studio', hint: 'Nothing to pay when booking.' },
  { id: 'deposit', label: 'Deposit to book', hint: 'A deposit online, the rest at the studio.' },
  { id: 'full', label: 'Pay in full online', hint: 'The whole price when booking.' },
];

const inputCls =
  'h-14 w-full rounded-2xl border-2 border-[#ECE6EC] bg-white px-4 text-[17px] outline-none transition placeholder:text-gray-400 focus:border-[#F52B8C]';
const labelCls = 'mb-2 block text-[15px] font-semibold text-[#1A1A1A]';

function durationLabel(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/**
 * Create or edit a service without leaving the app: name, description, duration, price,
 * how the client pays, the photo, and whether it shows on the page. Card style and online
 * sessions stay on the website editor; saving here never touches those fields.
 */
export default function ServiceEditor() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const isNew = !serviceId || serviceId === 'new';
  const navigate = useNavigate();
  const { data, refresh } = useProData();
  const demo = data?.mode === 'demo';
  const cur = currencySymbol(data?.currency ?? 'EUR');

  const [loading, setLoading] = useState(!isNew);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  // New services start in the category she used last (or none)
  const [category, setCategory] = useState(() => (isNew ? readLastCategory() : ''));
  const [duration, setDuration] = useState(60);
  const [price, setPrice] = useState('');
  const [mode, setMode] = useState<PaymentMode>('on_arrival');
  const [deposit, setDeposit] = useState('');
  const [active, setActive] = useState(true);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageChanged, setImageChanged] = useState(false);
  // Rebooking reminder delay: null = her default, 0 = never. Sent only when changed here.
  const [rebookDays, setRebookDays] = useState<number | null>(null);
  const [rebookTouched, setRebookTouched] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (isNew || !data) return;
    let cancelled = false;
    const fill = (row: { name: string; description?: string | null; category?: string | null; duration_minutes: number; price_total: number; deposit_amount?: number | null; payment_mode?: string | null; active?: boolean | null; image_url?: string | null }) => {
      setImageUrl(row.image_url ?? null);
      setName(row.name);
      setDescription(row.description ?? '');
      setCategory(normalizeCategory(row.category));
      setDuration(row.duration_minutes || 60);
      setPrice(String(row.price_total ?? ''));
      const dep = Number(row.deposit_amount) || 0;
      const m = row.payment_mode === 'deposit' || row.payment_mode === 'full' || row.payment_mode === 'on_arrival' ? row.payment_mode : dep > 0 ? 'deposit' : 'on_arrival';
      setMode(m);
      setDeposit(dep > 0 ? String(dep) : '');
      setActive(row.active !== false);
    };
    (async () => {
      if (demo || !supabase) {
        const s = data.services.find((x) => x.id === serviceId);
        if (s) fill({ name: s.name, description: s.description, category: s.category, duration_minutes: s.duration, price_total: s.price, deposit_amount: s.deposit, active: s.active, image_url: s.image_url ?? null });
        if (!cancelled) setLoading(false);
        return;
      }
      const { data: row, error } = await supabase
        .from('services')
        .select('name, description, category, duration_minutes, price_total, deposit_amount, payment_mode, active, image_url')
        .eq('id', serviceId)
        .eq('profile_id', data.profileId)
        .maybeSingle();
      if (cancelled) return;
      if (error || !row) {
        navigate('/studio', { replace: true });
        return;
      }
      fill(row);
      setLoading(false);
      // Separate, best-effort read: the column exists once the client follow-ups migration is applied.
      const { data: extra } = await supabase.from('services').select('rebook_after_days').eq('id', serviceId).maybeSingle();
      const days = (extra as { rebook_after_days?: number | null } | null)?.rebook_after_days;
      if (!cancelled && typeof days === 'number') setRebookDays(days);
    })();
    return () => {
      cancelled = true;
    };
    // Load once per service: later refreshes of the snapshot must not overwrite what she is typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceId, isNew, !!data]);

  if (!data) return null;

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Give this service a name.';
    const p = parseFloat(price.replace(',', '.'));
    if (!price || Number.isNaN(p) || !validatePrice(p)) e.price = 'Enter a price above 0.';
    const d = parseFloat(deposit.replace(',', '.'));
    if (mode === 'deposit' && (Number.isNaN(d) || d <= 0 || d >= p)) e.deposit = 'Enter a deposit above 0 and below the price.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (saving || uploading || !validate()) return;
    setSaveError('');
    rememberLastCategory(category);
    if (demo) {
      navigate('/studio');
      return;
    }
    setSaving(true);
    const p = parseFloat(price.replace(',', '.'));
    // Only the fields this screen edits: photo, card style, location and pay-at-studio methods are left as they are.
    const fields: Record<string, unknown> = {
      name: name.trim(),
      description: description.trim(),
      category: normalizeCategory(category) || null,
      duration_minutes: duration,
      price_total: p,
      payment_mode: mode,
      deposit_amount: mode === 'deposit' ? parseFloat(deposit.replace(',', '.')) : 0,
      active,
    };
    // The photo is sent only when she changed it here, so a save never wipes a photo set on the website.
    if (imageChanged) fields.image_url = imageUrl;
    if (rebookTouched) fields.rebook_after_days = rebookDays;
    try {
      if (isNew) {
        // A new service goes last: at the end of its category, and a new category comes last on the page
        const orders = data.services.map((s, i) => s.display_order ?? i);
        const display_order = orders.length ? Math.max(...orders) + 1 : 0;
        const { error } = await createService({ ...fields, profile_id: data.profileId, display_order, on_arrival_methods: ['cash', 'card'] });
        if (error) throw error;
        if (data.services.length === 0) track('first_service_created', { source: 'app' });
      } else {
        const { error } = await updateService(serviceId!, fields);
        if (error) throw error;
      }
      haptic('success');
      await refresh();
      navigate('/studio');
    } catch (err) {
      console.error('Saving the service failed:', err);
      setSaveError('We could not save this service. Check your connection and try again.');
      setSaving(false);
    }
  };

  const remove = async () => {
    if (deleting || isNew) return;
    if (demo) {
      navigate('/studio');
      return;
    }
    setDeleting(true);
    try {
      const { error } = await deleteService(serviceId!);
      if (error) throw error;
      await refresh();
      navigate('/studio');
    } catch (err) {
      console.error('Deleting the service failed:', err);
      // A service that already has bookings cannot be removed: hiding it keeps the history.
      setSaveError('This service has bookings, so it cannot be deleted. Turn off "Show on my page" to hide it instead.');
      setConfirmDelete(false);
      setDeleting(false);
    }
  };

  const pickPhoto = async (file: File | undefined) => {
    if (!file || uploading) return;
    setSaveError('');
    const problem = imageFileProblem(file);
    if (problem) {
      setSaveError(problem);
      return;
    }
    if (demo) {
      setImageUrl(URL.createObjectURL(file));
      setImageChanged(true);
      return;
    }
    setUploading(true);
    try {
      setImageUrl(await uploadImage(file, 'services'));
      setImageChanged(true);
    } catch (err) {
      console.error('Uploading the service photo failed:', err);
      setSaveError(uploadErrorMessage(err, 'We could not upload this photo. Check your connection and try again.'));
    } finally {
      setUploading(false);
    }
  };

  const onlinePay = mode !== 'on_arrival';

  return (
    <div className="min-h-[100dvh] animate-screen-in bg-[var(--m-bg)] pt-safe">
      <div className="m-gutter pb-40">
        <button type="button" onClick={() => navigate('/studio')} className="-ml-2 mt-2 inline-flex h-11 items-center gap-1.5 px-2 text-[17px] font-medium text-gray-600">
          <ArrowLeft size={20} /> My Studio
        </button>
        <h1 className="m-title mt-2">{isNew ? 'New service' : 'Edit service'}</h1>

        {loading ? (
          <div className="flex justify-center pt-16 text-gray-400">
            <Loader2 className="animate-spin" size={26} aria-label="Loading" />
          </div>
        ) : (
          <>
            <div className="m-card mt-6 flex items-center gap-4 p-5">
              <label className="relative flex h-[84px] w-[84px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#E2D9E2] bg-[var(--m-bg)] text-gray-400">
                {imageUrl ? <img src={imageUrl} alt="" className="h-full w-full object-cover" /> : <Camera size={24} aria-hidden="true" />}
                {uploading && (
                  <span className="absolute inset-0 flex items-center justify-center bg-white/70">
                    <Loader2 className="animate-spin text-[#F52B8C]" size={22} aria-label="Uploading" />
                  </span>
                )}
                <input type="file" accept="image/*" className="sr-only" aria-label="Service photo" onChange={(e) => { void pickPhoto(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
              <div className="min-w-0">
                <p className="m-row-title">Photo</p>
                <p className="m-row-sub mt-0.5">{imageUrl ? 'Tap the photo to change it.' : 'Optional. Shown on your page.'}</p>
                {imageUrl && (
                  <button type="button" onClick={() => { setImageUrl(null); setImageChanged(true); }} className="-mb-2 h-11 text-[15px] font-medium text-[#B42318]">
                    Remove photo
                  </button>
                )}
              </div>
            </div>

            <label className="mt-7 block">
              <span className={labelCls}>Name</span>
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Gel manicure" maxLength={80} aria-invalid={!!errors.name} />
              {errors.name && <span className="mt-1.5 block text-[15px] font-medium text-[#B42318]">{errors.name}</span>}
            </label>

            <div className="mt-5">
              <CategoryField value={category} onChange={setCategory} services={data.services.filter((s) => s.id !== serviceId)} variant="app" />
            </div>

            <label className="mt-5 block">
              <span className={labelCls}>
                Description <span className="font-normal text-gray-400">optional</span>
              </span>
              <textarea
                className={`${inputCls} h-24 resize-none py-3 leading-snug`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is included, in a sentence or two."
                maxLength={400}
              />
            </label>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <label className="block">
                <span className={labelCls}>Duration</span>
                <select className={`${inputCls} appearance-none`} value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                  {(DURATIONS.includes(duration) ? DURATIONS : [...DURATIONS, duration].sort((a, b) => a - b)).map((d) => (
                    <option key={d} value={d}>
                      {durationLabel(d)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={labelCls}>Price ({cur})</span>
                <input className={inputCls} value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" placeholder="45" aria-invalid={!!errors.price} />
              </label>
            </div>
            {errors.price && <span className="mt-1.5 block text-[15px] font-medium text-[#B42318]">{errors.price}</span>}

            <label className="mt-5 block">
              <span className={labelCls}>Rebooking reminder</span>
              <select
                className={`${inputCls} appearance-none`}
                value={rebookDays === null ? '' : String(rebookDays)}
                onChange={(e) => { setRebookDays(e.target.value === '' ? null : Number(e.target.value)); setRebookTouched(true); }}
              >
                {SERVICE_REBOOK_CHOICES.map((d) => (
                  <option key={String(d)} value={d === null ? '' : String(d)}>{d === null ? 'My default (Settings)' : d === 0 ? 'Never' : `After ${delayLabel(d)}`}</option>
                ))}
                {rebookDays !== null && !SERVICE_REBOOK_CHOICES.includes(rebookDays) && <option value={String(rebookDays)}>After {delayLabel(rebookDays)}</option>}
              </select>
            </label>

            <fieldset className="mt-7">
              <legend className={labelCls}>How clients pay</legend>
              <div className="space-y-3">
                {PAYMENT_MODES.map((m) => {
                  const on = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setMode(m.id)}
                      className={`flex min-h-[72px] w-full items-center gap-4 rounded-[20px] border-2 px-4 py-3 text-left [box-shadow:var(--m-shadow)] transition ${on ? 'border-[#F52B8C] bg-[#FFF7FB]' : 'border-transparent bg-white'}`}
                    >
                      <span className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 ${on ? 'border-[#F52B8C]' : 'border-gray-300'}`}>
                        {on && <span className="h-2.5 w-2.5 rounded-full bg-[#F52B8C]" />}
                      </span>
                      <span className="min-w-0">
                        <span className="m-row-title block">{m.label}</span>
                        <span className="m-row-sub mt-0.5 block">{m.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {mode === 'deposit' && (
              <label className="mt-5 block">
                <span className={labelCls}>Deposit ({cur})</span>
                <input className={inputCls} value={deposit} onChange={(e) => setDeposit(e.target.value)} inputMode="decimal" placeholder="15" aria-invalid={!!errors.deposit} />
                {errors.deposit && <span className="mt-1.5 block text-[15px] font-medium text-[#B42318]">{errors.deposit}</span>}
              </label>
            )}

            {onlinePay && !data.stripeConnected && (
              <p className="mt-4 rounded-[20px] bg-[#FFF7E6] px-5 py-4 text-[15px] leading-relaxed text-[#8A5A00]">
                Online payments need your Stripe account. Until it is connected (Settings, Payment methods), clients cannot pay online for this service.
              </p>
            )}

            <div className="mt-7">
              <ServiceExtrasPicker
                profileId={data.profileId}
                serviceId={isNew ? null : serviceId ?? null}
                online={!!data.services.find((s) => s.id === serviceId)?.online}
                api={demo ? demoExtras(data.services) : addonsApi}
                currency={data.currency ?? 'EUR'}
                variant="app"
              />
            </div>

            <div className="m-card mt-7 flex items-center justify-between gap-4 py-4 pl-5 pr-3">
              <div className="min-w-0">
                <p className="m-row-title">Show on my page</p>
                <p className="m-row-sub mt-0.5">{active ? 'Clients can book it.' : 'Hidden from clients.'}</p>
              </div>
              <Toggle checked={active} onChange={setActive} label="Show on my page" />
            </div>

            {!isNew && (
              <div className="mt-7">
                {confirmDelete ? (
                  <div className="rounded-[20px] bg-[#FDECEC] p-5">
                    <p className="text-[16px] font-semibold text-[#B42318]">Delete this service for good?</p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => setConfirmDelete(false)} className="h-12 rounded-full bg-white text-[16px] font-semibold text-[#1A1A1A]">
                        Keep it
                      </button>
                      <button type="button" onClick={() => void remove()} disabled={deleting} className="h-12 rounded-full bg-[#B42318] text-[16px] font-semibold text-white disabled:opacity-60">
                        {deleting ? 'Deleting' : 'Delete'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmDelete(true)} className="flex h-11 items-center gap-2 text-[16px] font-medium text-[#B42318]">
                    <Trash2 size={17} /> Delete service
                  </button>
                )}
              </div>
            )}

            <p className="mt-6 text-[13px] leading-relaxed text-gray-400">Card style and online sessions are edited on getnelsy.com.</p>
          </>
        )}
      </div>

      {!loading && (
        <div className="fixed inset-x-0 bottom-0 bg-white px-5 pt-3 shadow-[0_-6px_24px_rgba(64,36,56,0.06)]" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}>
          {saveError && <p className="mb-2 text-center text-[15px] font-medium text-[#B42318]" role="alert">{saveError}</p>}
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving || uploading}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-full text-[17px] font-bold text-white transition disabled:opacity-60"
            style={{ backgroundColor: PINK }}
          >
            {saving && <Loader2 className="animate-spin" size={18} />}
            {isNew ? 'Add service' : 'Save changes'}
          </button>
        </div>
      )}
    </div>
  );
}
