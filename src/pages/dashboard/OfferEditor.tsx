import { useState, useEffect, useRef, useCallback } from 'react';
import { currencySymbol } from '@/lib/currency';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Copy, CheckCheck, ChevronDown, ChevronUp,
  Loader2, Trash2, Eye, Smartphone, Monitor, AlertTriangle,
  ArrowRight, Clock, Tag, Video, MapPin, Mail, Link2, Send,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { track } from '@/lib/analytics';
import { updateService, createService, deleteService, uploadImage } from '@/lib/supabase-queries';
import { uploadErrorMessage } from '@/lib/imageUpload';
import { validatePrice } from '@/utils/validation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { PublicStudioView } from '@/components/studio/PublicStudioView';
import { formatCurrency } from '@/lib/utils';
import type { Merchant } from '@/types';
import { hasFeature } from '@/lib/plans';
import { isProductsDemo } from '@/lib/productsDemo';
import { isValidVideoUrl, fetchVideoLink, saveVideoLink } from '@/lib/onlineSessions';
import { CategoryField } from '@/components/dashboard/CategoryField';
import { SERVICE_REBOOK_CHOICES, delayLabel } from '@/lib/followups';
import { normalizeCategory, readLastCategory, rememberLastCategory } from '@/lib/serviceCategories';
import type { CategorizedService } from '@/lib/serviceCategories';
import { TEMPLATE_DEMOS } from '@/lib/templateDemos';
import type { LocationType } from '@/lib/onlineSessions';
import ServiceExtrasPicker from '@/components/dashboard/ServiceExtrasPicker';
import { addonsApi, createDemoAddonsApi } from '@/lib/addonsApi';
import type { AddonsApi } from '@/lib/addonsApi';
import { DEMO_ADDONS } from '@/lib/addonsDemo';

// ── Types ─────────────────────────────────────────────────────────────────────

interface ServiceRow {
  id: string;
  profile_id: string;
  name: string;
  description: string | null;
  category: string | null;
  duration_minutes: number;
  price_total: number;
  deposit_amount: number;
  active: boolean;
  is_featured: boolean;
  image_url: string | null;
  // card presentation columns (added by migration 20261101_01_service_card_fields)
  card_style: 'button' | 'callout' | 'preview' | null;
  card_subtitle: string | null;
  card_cta_text: string | null;
  payment_mode: PaymentMode | null;
  on_arrival_methods: OnSiteMethod[] | null;
  // added by migration 20261128_02_online_services (absent until applied)
  location_type?: LocationType | null;
  // added by migration 20261206_01_client_followups (absent until applied). null = her default, 0 = never
  rebook_after_days?: number | null;
}

type PaymentMode = 'on_arrival' | 'deposit' | 'full';
type OnSiteMethod = 'cash' | 'card';

const PAYMENT_MODES: { id: PaymentMode; title: string; desc: string }[] = [
  { id: 'deposit', title: 'Require a deposit', desc: 'Clients pay a deposit to book, the rest at the studio. Protects you from no-shows.' },
  { id: 'full', title: 'Full payment upfront', desc: 'Clients pay the full price online when they book.' },
  { id: 'on_arrival', title: 'Pay on arrival', desc: 'Nothing to pay online. Clients pay the full price at the studio.' },
];

interface ProfileRow {
  id: string;
  full_name?: string;
  salon_name?: string;
  bio?: string;
  slug?: string;
  logo_url?: string;
  cover_url?: string;
  specialty?: string;
  location?: string;
  instagram?: string;
  tiktok?: string;
  pinterest_url?: string;
  website_url?: string;
  theme_preset?: string;
  color_accent?: string;
  subscription_status?: string;
  plan?: string | null;
}

type VideoMode = 'link' | 'later';

const CREATOR_WAITLIST_HREF = 'mailto:hello@getnelsy.com?subject=Creator%20waitlist';

/** DEV-only: lets /dev/offer render the editor with in-memory data (never routed in production). */
export interface OfferEditorSandbox {
  profile: ProfileRow;
  service?: Partial<ServiceRow>;
  videoUrl?: string | null;
  /** Her other services (category picker). Defaults to the example nail menu. */
  services?: CategorizedService[];
}

// ── Constants ──────────────────────────────────────────────────────────────────

const DURATIONS = [
  { label: '15 min', value: 15 }, { label: '30 min', value: 30 },
  { label: '45 min', value: 45 }, { label: '1h', value: 60 },
  { label: '1h 15min', value: 75 }, { label: '1h 30min', value: 90 },
  { label: '2h', value: 120 }, { label: '2h 30min', value: 150 },
  { label: '3h', value: 180 }, { label: '4h', value: 240 },
];

type CardStyle = 'button' | 'callout' | 'preview';
type SaveState = 'idle' | 'saving' | 'saved' | 'error';
type ActiveTab = 'thumbnail' | 'checkout' | 'options';

// localStorage is a recovery fallback only — DB is authoritative.
// Extras of the service: the real library, or an in-memory one in the dev sandbox.
let sandboxExtrasApi: AddonsApi | null = null;
function extrasApiFor(sandboxServiceId: string | null): AddonsApi {
  if (!sandboxServiceId) return addonsApi;
  sandboxExtrasApi ??= createDemoAddonsApi(DEMO_ADDONS, { [sandboxServiceId]: DEMO_ADDONS.slice(0, 3).map((a) => a.id) });
  return sandboxExtrasApi;
}

function localKey(serviceId: string) { return `nelsy_offer_style_${serviceId}`; }
function cacheLocalStyle(serviceId: string, style: CardStyle) {
  try { localStorage.setItem(localKey(serviceId), style); } catch { /* noop */ }
}
function readLocalStyle(serviceId: string): CardStyle | null {
  try { return (localStorage.getItem(localKey(serviceId)) as CardStyle) || null; } catch { return null; }
}

// ── Small SVG icons for card style tiles ──────────────────────────────────────

function ButtonIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="9" width="18" height="6" rx="3" />
    </svg>
  );
}
function CalloutIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <rect x="6" y="8" width="5" height="5" rx="1" />
      <line x1="13" y1="9" x2="18" y2="9" />
      <line x1="13" y1="12" x2="18" y2="12" />
      <line x1="6" y1="16" x2="18" y2="16" />
    </svg>
  );
}
function PreviewIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <rect x="3" y="3" width="18" height="8" rx="2" />
      <line x1="3" y1="11" x2="21" y2="11" />
      <line x1="6" y1="15" x2="14" y2="15" />
      <line x1="6" y1="18" x2="11" y2="18" />
    </svg>
  );
}

// ── Live card preview (Thumbnail tab) ─────────────────────────────────────────

interface CardPreviewProps {
  cardStyle: CardStyle;
  name: string;
  subtitle: string;
  cta: string;
  imageUrl: string;
  price: string;
  accent: string;
}

function ServiceCardPreview({ cardStyle, name, subtitle, cta, imageUrl, price, accent }: CardPreviewProps) {
  const priceNum = parseFloat(price);
  const priceLabel = price && !isNaN(priceNum) ? formatCurrency(priceNum) : '';
  const ctaLabel = cta.trim() || 'Book now';
  const nameLabel = name.trim() || 'Service name';

  if (cardStyle === 'button') {
    return (
      <div style={{
        border: '1px solid #e5e7eb', borderRadius: 12, padding: '12px 14px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, background: '#fff',
      }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#1A1A1A', margin: 0 }}>{nameLabel}</p>
          {priceLabel && <p style={{ fontSize: 13, color: '#6b7280', margin: '2px 0 0' }}>{priceLabel}</p>}
        </div>
        <button style={{
          flexShrink: 0, padding: '8px 14px', borderRadius: 8,
          background: accent, color: '#fff', border: 'none', fontSize: 12, fontWeight: 600,
        }}>{ctaLabel}</button>
      </div>
    );
  }

  if (cardStyle === 'callout') {
    return (
      <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
        <div style={{ display: 'flex', gap: 12, padding: '12px 14px 10px' }}>
          <div style={{
            width: 64, height: 64, borderRadius: 8, flexShrink: 0, overflow: 'hidden',
            background: `linear-gradient(135deg, ${accent}20, ${accent}50)`,
          }}>
            {imageUrl && <img src={imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#1A1A1A', margin: '0 0 2px' }}>{nameLabel}</p>
            {subtitle && <p style={{ fontSize: 12, color: '#6b7280', margin: 0, lineHeight: 1.4 }}>{subtitle}</p>}
            {priceLabel && <p style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A', margin: '4px 0 0' }}>{priceLabel}</p>}
          </div>
        </div>
        <div style={{ padding: '0 14px 12px' }}>
          <button style={{
            width: '100%', padding: '9px 0', borderRadius: 8, background: accent, color: '#fff',
            border: 'none', fontSize: 13, fontWeight: 600,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}>{ctaLabel} <ArrowRight size={13} /></button>
        </div>
      </div>
    );
  }

  // preview
  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
      {imageUrl
        ? <div style={{ height: 120, overflow: 'hidden' }}><img src={imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
        : <div style={{ height: 120, background: `linear-gradient(135deg, ${accent}20, ${accent}60)` }} />}
      <div style={{ padding: '12px 14px' }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: '#1A1A1A', margin: '0 0 2px' }}>{nameLabel}</p>
        {subtitle && <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 6px', lineHeight: 1.4 }}>{subtitle}</p>}
        {priceLabel && <p style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A', margin: '0 0 10px' }}>{priceLabel}</p>}
        <button style={{
          width: '100%', padding: '9px 0', borderRadius: 8, background: accent, color: '#fff',
          border: 'none', fontSize: 13, fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}>{ctaLabel} <ArrowRight size={13} /></button>
      </div>
    </div>
  );
}

// ── Checkout page preview ──────────────────────────────────────────────────────

interface CheckoutPreviewProps {
  name: string;
  description: string;
  heroUrl: string;
  price: string;
  deposit: string;
  duration: number;
  accent: string;
  cta: string;
  online?: boolean;
}

function CheckoutPagePreview({ name, description, heroUrl, price, deposit, duration, accent, cta, online = false }: CheckoutPreviewProps) {
  const priceNum = parseFloat(price);
  const depositNum = parseFloat(deposit);
  const hasDeposit = deposit.trim() !== '' && !isNaN(depositNum) && depositNum > 0;
  const priceLabel = price && !isNaN(priceNum) ? formatCurrency(priceNum) : '';
  const chargeLabel = hasDeposit ? formatCurrency(depositNum) : priceLabel;
  const balanceLabel = hasDeposit && priceLabel ? formatCurrency(priceNum - depositNum) : '';

  return (
    <div style={{ background: '#fff', minHeight: '100%', fontFamily: 'Inter, sans-serif' }}>
      {/* Hero */}
      <div style={{ position: 'relative', height: 200, background: `linear-gradient(160deg, ${accent}25, ${accent}60)`, overflow: 'hidden' }}>
        {heroUrl && (
          <img src={heroUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        )}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.55) 100%)',
        }} />
        <div style={{ position: 'absolute', bottom: 16, left: 16, right: 16 }}>
          <p style={{ fontSize: 22, fontWeight: 800, color: '#fff', margin: 0, lineHeight: 1.2,
            fontFamily: 'Playfair Display, Georgia, serif' }}>
            {name || 'Service name'}
          </p>
        </div>
      </div>

      {/* Details */}
      <div style={{ padding: '16px 16px 0' }}>
        {/* Duration + price row */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          {duration > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#f3f4f6',
              borderRadius: 8, padding: '5px 10px', fontSize: 12, color: '#374151', fontWeight: 500 }}>
              <Clock size={12} />
              {duration} min
            </div>
          )}
          {priceLabel && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#f3f4f6',
              borderRadius: 8, padding: '5px 10px', fontSize: 12, color: '#374151', fontWeight: 500 }}>
              <Tag size={12} />
              {priceLabel}
            </div>
          )}
          {online && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#f3f4f6',
              borderRadius: 8, padding: '5px 10px', fontSize: 12, color: '#374151', fontWeight: 600 }}>
              <Video size={12} />
              Video call
            </div>
          )}
        </div>

        {/* Description */}
        {description && (
          <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.6, margin: '0 0 16px' }}>
            {description}
          </p>
        )}

        {/* Deposit info */}
        {hasDeposit && priceLabel && (
          <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 10,
            padding: '10px 12px', marginBottom: 16, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ color: '#6b7280' }}>Deposit due now</span>
              <span style={{ fontWeight: 600, color: '#1A1A1A' }}>{chargeLabel}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>Balance due on the day</span>
              <span style={{ color: '#6b7280' }}>{balanceLabel}</span>
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <div style={{ padding: '0 16px 16px' }}>
        <button style={{
          width: '100%', height: 48, borderRadius: 12, background: accent, color: '#fff',
          border: 'none', fontSize: 15, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          {cta.trim() || 'Book now'} <ArrowRight size={16} />
        </button>
      </div>

      {/* Collect info preview */}
      <div style={{ padding: '0 16px 20px' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 10px' }}>
          Client info collected
        </p>
        {['Name', 'Email', 'Phone'].map((f) => (
          <div key={f} style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: '9px 12px',
            marginBottom: 6, fontSize: 13, color: '#9ca3af' }}>{f}</div>
        ))}
      </div>
    </div>
  );
}

// ── Phone mockup ───────────────────────────────────────────────────────────────

function PhoneMockup({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      width: 240, flexShrink: 0,
      background: '#1A1A1A', borderRadius: 36, padding: '10px 8px',
      boxShadow: '0 20px 60px rgba(0,0,0,0.22), inset 0 0 0 1px rgba(255,255,255,0.08)',
      position: 'relative',
    }}>
      <div style={{ position: 'absolute', left: -2, top: 80, width: 3, height: 24, background: '#333', borderRadius: '2px 0 0 2px' }} />
      <div style={{ position: 'absolute', left: -2, top: 112, width: 3, height: 24, background: '#333', borderRadius: '2px 0 0 2px' }} />
      <div style={{ position: 'absolute', right: -2, top: 100, width: 3, height: 36, background: '#333', borderRadius: '0 2px 2px 0' }} />
      <div style={{ background: '#fff', borderRadius: 28, overflow: 'hidden', height: 462 }}>
        <div style={{ width: 390, height: 750, transform: `scale(${224 / 390})`, transformOrigin: 'top left', pointerEvents: 'none', userSelect: 'none' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Accordion ─────────────────────────────────────────────────────────────────

function Accordion({ title, icon, children, defaultOpen = false }: { title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition text-left">
        <div className="flex items-center gap-3">
          <span className="text-gray-500">{icon}</span>
          <span className="font-semibold text-gray-900 text-sm">{title}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />}
      </button>
      {open && <div className="px-5 pb-5 border-t border-gray-100">{children}</div>}
    </div>
  );
}

// ── Delete confirm ─────────────────────────────────────────────────────────────

function DeleteConfirm({ onConfirm, onCancel, loading }: { onConfirm: () => void; onCancel: () => void; loading: boolean }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <h3 className="font-bold text-gray-900">Delete this service?</h3>
        </div>
        <p className="text-sm text-gray-500 mb-6">This permanently removes the service. Existing bookings are not affected. This cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition disabled:opacity-50">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────────

export default function OfferEditor({ devSandbox }: { devSandbox?: OfferEditorSandbox } = {}) {
  const params = useParams<{ serviceId: string }>();
  const sandbox = import.meta.env.DEV ? devSandbox : undefined;
  const serviceId = sandbox ? (sandbox.service?.id ?? 'new') : params.serviceId;
  const navigate = useNavigate();
  const isNew = serviceId === 'new';

  // Auth + data
  const [profileId, setProfileId] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveError, setSaveError] = useState('');
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Tab + preview
  const [activeTab, setActiveTab] = useState<ActiveTab>('thumbnail');
  const [previewMode, setPreviewMode] = useState<'phone' | 'desktop'>('phone');

  // Thumbnail tab fields
  const [cardStyle, setCardStyle] = useState<CardStyle>('callout');
  const [cardSubtitle, setCardSubtitle] = useState('');
  const [cardCta, setCardCta] = useState('Book now');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [uploadingThumb, setUploadingThumb] = useState(false);

  // Checkout tab fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [heroUrl, setHeroUrl] = useState('');
  const [uploadingHero, setUploadingHero] = useState(false);
  const [priceTotal, setPriceTotal] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('deposit');
  const [onSiteMethods, setOnSiteMethods] = useState<OnSiteMethod[]>(['cash', 'card']);
  const [durationMinutes, setDurationMinutes] = useState(60);
  // Rebooking reminder delay for this service. Only sent when she changed it, so saving keeps
  // working before the client follow-ups migration is applied.
  const [rebookDays, setRebookDays] = useState<number | null>(null);
  const [rebookTouched, setRebookTouched] = useState(false);
  // New services start in the category she used last (or none)
  const [category, setCategory] = useState(() => (isNew ? readLastCategory() : ''));
  // Her services, for the category picker and the position of a new service
  const [ownServices, setOwnServices] = useState<(CategorizedService & { id: string })[]>([]);

  // Location (online video sessions are a Creator plan feature)
  const [locationType, setLocationType] = useState<LocationType>(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('online') === '1' ? 'online' : 'in_person');
  const [videoMode, setVideoMode] = useState<VideoMode>('link');
  const [videoUrl, setVideoUrl] = useState('');
  // Whether the services table already has location_type (migration applied)
  const [hasLocationColumn, setHasLocationColumn] = useState(false);
  const [savedVideoUrl, setSavedVideoUrl] = useState<string | null>(null);

  // Options tab
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  // Validation + dirty
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  // Track initial load so we don't mark dirty during hydration
  const loadedRef = useRef(false);

  const thumbRef = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // ── Load ──
  const hydrate = useCallback((row: ServiceRow, link: string | null) => {
    setName(row.name);
    setDescription(row.description ?? '');
    setThumbnailUrl(row.image_url ?? '');
    setHeroUrl(row.image_url ?? '');
    setPriceTotal(row.price_total?.toString() ?? '');
    setDepositAmount(row.deposit_amount > 0 ? row.deposit_amount.toString() : '');
    setPaymentMode(row.payment_mode ?? (row.deposit_amount > 0 ? 'deposit' : 'full'));
    setOnSiteMethods(row.on_arrival_methods?.length ? row.on_arrival_methods : ['cash', 'card']);
    setDurationMinutes(row.duration_minutes ?? 60);
    setRebookDays(typeof row.rebook_after_days === 'number' ? row.rebook_after_days : null);
    setCategory(normalizeCategory(row.category));
    setIsActive(row.active ?? true);
    setIsFeatured(row.is_featured ?? false);
    setHasLocationColumn('location_type' in row && row.location_type != null);
    setLocationType(row.location_type === 'online' ? 'online' : 'in_person');
    setSavedVideoUrl(link);
    setVideoUrl(link ?? '');
    setVideoMode(row.location_type === 'online' && !link ? 'later' : 'link');
  }, []);

  const load = useCallback(async () => {
    if (sandbox) {
      setProfileId(sandbox.profile.id);
      setProfile(sandbox.profile);
      setOwnServices((sandbox.services ?? TEMPLATE_DEMOS.classic.services).map((s, i) => ({ id: `s${i}`, ...s })));
      if (sandbox.service) {
        hydrate({
          id: 'sandbox', profile_id: sandbox.profile.id, name: '', description: null, category: 'Other',
          duration_minutes: 60, price_total: 0, deposit_amount: 0, active: true, is_featured: false, image_url: null,
          card_style: 'callout', card_subtitle: null, card_cta_text: null, payment_mode: 'full', on_arrival_methods: null,
          ...sandbox.service,
        } as ServiceRow, sandbox.videoUrl ?? null);
      }
      setLoading(false);
      setTimeout(() => { loadedRef.current = true; }, 0);
      return;
    }
    if (!supabase) { navigate('/login'); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate('/login'); return; }
    setProfileId(user.id);

    const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    setProfile(prof);
    const { data: mine } = await supabase.from('services').select('id, name, category, display_order').eq('profile_id', user.id);
    setOwnServices((mine ?? []) as (CategorizedService & { id: string })[]);

    if (!isNew && serviceId) {
      const { data: svc, error } = await supabase
        .from('services')
        .select('*')
        .eq('id', serviceId)
        .eq('profile_id', user.id)
        .single();
      if (error || !svc) { navigate('/dashboard/preview'); return; }
      const row = svc as ServiceRow;
      const link = row.location_type === 'online' ? await fetchVideoLink(row.id) : null;
      hydrate(row, link);

      // DB is authoritative for card_style. Fall back to localStorage cache only if DB column is null
      // (i.e. migration not yet applied on this instance).
      const dbStyle = row.card_style;
      if (dbStyle) {
        setCardStyle(dbStyle);
        cacheLocalStyle(row.id, dbStyle); // keep cache in sync
      } else {
        const cached = readLocalStyle(row.id);
        setCardStyle(cached ?? 'callout');
      }
      setCardSubtitle(row.card_subtitle ?? '');
      setCardCta(row.card_cta_text ?? 'Book now');
    }

    setLoading(false);
    // Mark hydration complete on next tick so state setters above don't trip dirty
    setTimeout(() => { loadedRef.current = true; }, 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceId, isNew, navigate, hydrate]);

  useEffect(() => { void load(); }, [load]);

  // Mark dirty after hydration
  useEffect(() => {
    if (!loadedRef.current) return;
    setDirty(true);
  }, [name, description, thumbnailUrl, heroUrl, priceTotal, depositAmount, durationMinutes,
      category, isActive, isFeatured, cardStyle, cardSubtitle, cardCta, paymentMode, onSiteMethods,
      locationType, videoMode, videoUrl, rebookDays]);

  // Warn on unload with unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  // ── Uploads ──
  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const prev = thumbnailUrl;
    setUploadingThumb(true);
    setErrors((p) => { const n = { ...p }; delete n.thumb; return n; });
    try {
      const url = await uploadImage(file, 'services');
      setThumbnailUrl(url);
    } catch (err) {
      setThumbnailUrl(prev); // restore on failure
      setErrors((p) => ({ ...p, thumb: uploadErrorMessage(err, 'Upload failed. Please try again.') }));
    } finally {
      setUploadingThumb(false);
      if (thumbRef.current) thumbRef.current.value = '';
    }
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const prev = heroUrl;
    setUploadingHero(true);
    setErrors((p) => { const n = { ...p }; delete n.hero; return n; });
    try {
      const url = await uploadImage(file, 'services');
      setHeroUrl(url);
      setThumbnailUrl(url); // hero and thumbnail share image_url until hero_url column is added
    } catch (err) {
      setHeroUrl(prev);
      setErrors((p) => ({ ...p, hero: uploadErrorMessage(err, 'Upload failed. Please try again.') }));
    } finally {
      setUploadingHero(false);
      if (heroRef.current) heroRef.current.value = '';
    }
  };

  // Online sessions: Creator plan (server enforces it too, see 20261128_02_online_services.sql)
  const coachingUnlocked = hasFeature(profile?.plan, 'coaching') || isProductsDemo();
  const [showOnlineUpsell, setShowOnlineUpsell] = useState(false);
  const pickLocation = (next: LocationType) => {
    if (next === 'online' && !coachingUnlocked) { setShowOnlineUpsell(true); return; }
    setShowOnlineUpsell(false);
    setLocationType(next);
  };

  // ── Validation ──
  const validate = (switchToTab?: (tab: ActiveTab) => void) => {
    const e: Record<string, string> = {};
    if (locationType === 'online' && !coachingUnlocked) {
      e.location = 'Online sessions are part of the Creator plan. Switch this service to in person to save it.';
    }
    if (locationType === 'online' && videoMode === 'link' && !isValidVideoUrl(videoUrl)) {
      e.video = 'Paste a full https link, for example https://zoom.us/j/123456789, or choose to send it after booking.';
    }
    if (!name.trim()) { e.name = 'Service name is required.'; }
    const price = parseFloat(priceTotal);
    if (!priceTotal || isNaN(price) || !validatePrice(price)) {
      e.price = 'Enter a valid price greater than 0.';
    }
    const dep = parseFloat(depositAmount);
    if (paymentMode === 'deposit' && (isNaN(dep) || dep <= 0 || dep >= price)) {
      e.deposit = 'Enter a deposit above 0 and below the price.';
    }
    if (paymentMode !== 'full' && onSiteMethods.length === 0) {
      e.methods = 'Pick at least one way to pay at the studio.';
    }
    if (uploadingThumb || uploadingHero) {
      e.upload = 'Please wait for uploads to complete.';
    }
    setErrors(e);

    // Navigate to the tab that has the first error
    if (switchToTab && Object.keys(e).length > 0) {
      if (e.name || e.price || e.deposit || e.methods || e.upload || e.location || e.video) switchToTab('checkout');
    }
    return Object.keys(e).length === 0;
  };

  // ── Save ──
  const handleSave = async (publish: boolean) => {
    if (!validate((tab) => setActiveTab(tab)) || !profileId) return;
    setSaveState('saving');
    setSaveError('');

    const payload: Record<string, unknown> = {
      profile_id: profileId,
      name: name.trim(),
      description: description.trim(),
      image_url: thumbnailUrl || null,
      price_total: parseFloat(priceTotal),
      deposit_amount: paymentMode === 'deposit' ? parseFloat(depositAmount) : 0,
      payment_mode: paymentMode,
      on_arrival_methods: onSiteMethods,
      duration_minutes: durationMinutes,
      category: normalizeCategory(category) || null,
      active: publish,
      is_featured: isFeatured,
      // Card presentation — saved to DB when migration is applied
      card_style: cardStyle,
      card_subtitle: cardSubtitle.trim() || null,
      card_cta_text: cardCta.trim() || null,
    };
    // Only send location_type once the column exists (or when it is needed), so saving
    // an in-person service keeps working before the migration is applied.
    if (hasLocationColumn || locationType === 'online') payload.location_type = locationType;
    if (rebookTouched) payload.rebook_after_days = rebookDays;

    const linkToSave = locationType === 'online' && videoMode === 'link' ? videoUrl.trim() : null;
    const syncVideoLink = async (id: string) => {
      if (linkToSave) {
        if (linkToSave !== savedVideoUrl) await saveVideoLink(id, profileId, linkToSave);
      } else if (savedVideoUrl) {
        await saveVideoLink(id, profileId, null);
      }
      setSavedVideoUrl(linkToSave);
    };

    if (sandbox) {
      setDirty(false);
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2500);
      return;
    }

    rememberLastCategory(category);
    try {
      if (isNew) {
        // A new service goes last: at the end of its category, and a new category comes last on the page
        const orders = ownServices.map((s) => s.display_order ?? 0);
        payload.display_order = orders.length ? Math.max(...orders) + 1 : 0;
        const { data, error } = await createService(payload);
        if (error) throw error;
        const newId = (data as ServiceRow).id;
        if (supabase) {
          const { count } = await supabase.from('services').select('id', { count: 'exact', head: true }).eq('profile_id', profileId);
          if (count === 1) track('first_service_created', { source: 'offer_editor' });
        }
        await syncVideoLink(newId);
        cacheLocalStyle(newId, cardStyle); // keep local in sync
        setDirty(false);
        setSaveState('saved');
        navigate(`/dashboard/offer/${newId}`, { replace: true });
      } else if (serviceId) {
        const { error } = await updateService(serviceId, payload);
        if (error) throw error;
        await syncVideoLink(serviceId);
        if (payload.location_type) setHasLocationColumn(true);
        cacheLocalStyle(serviceId, cardStyle);
        setDirty(false);
        setSaveState('saved');
        setTimeout(() => setSaveState('idle'), 2500);
      }
    } catch (err) {
      setSaveState('error');
      const raw = err instanceof Error ? err.message : String(err);
      // PostgREST PGRST204: schema cache doesn't know this column — migration not applied
      const msg = raw.includes('Creator plan')
        ? 'Online sessions are part of the Creator plan. Switch this service to in person to save it.'
        : raw.includes('location_type') || raw.includes('service_video_links')
        ? 'Online sessions need the latest database update (20261128_02_online_services.sql). Your edits are preserved.'
        : raw.includes('PGRST204') || raw.includes('column') && raw.includes('schema cache')
        ? 'Database schema is out of date. Ask your admin to apply the latest migration (20261101_01_service_card_fields.sql) and try again. Your edits are preserved.'
        : raw || 'Save failed. Please try again.';
      setSaveError(msg);
    }
  };

  // ── Delete ──
  const handleDelete = async () => {
    if (!serviceId || isNew) return;
    setDeleting(true);
    try {
      await deleteService(serviceId);
      navigate('/dashboard/preview');
    } catch { setDeleting(false); setShowDelete(false); }
  };

  // Prices are shown in the pro's own currency (never a hardcoded euro sign)
  const cur = currencySymbol((profile as { business_currency?: string | null } | null)?.business_currency ?? 'EUR');

  // ── Preview merchant ──
  const accent = profile?.color_accent ?? '#F52B8C';
  const slug = profile?.slug ?? 'my-studio';
  const studioUrl = `getnelsy.com/${slug}`;

  const previewMerchant: Merchant = {
    id: profile?.id ?? 'preview',
    slug,
    salon_name: profile?.salon_name ?? profile?.full_name ?? 'My Studio',
    name: profile?.full_name ?? '',
    bio: profile?.bio ?? '',
    logo_url: profile?.logo_url,
    cover_url: profile?.cover_url,
    specialty: profile?.specialty,
    location: profile?.location,
    instagram: profile?.instagram,
    tiktok: profile?.tiktok,
    theme_preset: profile?.theme_preset,
    color_accent: accent,
    services: [{
      id: serviceId ?? 'preview-service',
      name: name || 'Service name',
      description,
      price: parseFloat(priceTotal) || 0,
      duration: durationMinutes,
      deposit: paymentMode === 'deposit' ? parseFloat(depositAmount) || 0 : 0,
      category,
      image_url: thumbnailUrl || undefined,
      is_featured: isFeatured,
      location_type: locationType,
    }],
    rating: 0,
    review_count: 0,
  };

  // ── Preview panel node (not a component — no hooks) ──
  const checkoutPreviewNode = activeTab === 'checkout' ? (
    previewMode === 'phone' ? (
      <PhoneMockup>
        <CheckoutPagePreview name={name} description={description} heroUrl={heroUrl}
          price={priceTotal} deposit={paymentMode === 'deposit' ? depositAmount : ''} duration={durationMinutes} accent={accent} cta={cardCta}
          online={locationType === 'online'} />
      </PhoneMockup>
    ) : (
      // Desktop: render at 1024px viewport, scaled to fit the 240px preview column
      <div style={{ width: '100%' }}>
        {/* Browser chrome */}
        <div style={{ background: '#e5e7eb', borderRadius: '10px 10px 0 0', padding: '7px 10px',
          display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {['#fc5f57','#febc2e','#28c840'].map((c) => (
              <div key={c} style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
            ))}
          </div>
          <div style={{ flex: 1, background: '#fff', borderRadius: 4, height: 14,
            display: 'flex', alignItems: 'center', paddingLeft: 6 }}>
            <span style={{ fontSize: 9, color: '#9ca3af' }}>getnelsy.com/{slug}/book</span>
          </div>
        </div>
        {/* Viewport at 1024px, scaled */}
        <div style={{ overflow: 'hidden', borderRadius: '0 0 8px 8px', border: '1px solid #e5e7eb', borderTop: 'none' }}>
          <div style={{ width: 1024, transform: `scale(${240 / 1024})`, transformOrigin: 'top left',
            height: Math.round(500 * (1024 / 240)), pointerEvents: 'none', userSelect: 'none' }}>
            {/* Side-by-side desktop layout: hero left, form right */}
            <div style={{ display: 'flex', minHeight: 500, fontFamily: 'Inter, sans-serif' }}>
              {/* Left: hero + details */}
              <div style={{ flex: 1, background: '#f9fafb', borderRight: '1px solid #e5e7eb', position: 'relative', overflow: 'hidden' }}>
                {heroUrl
                  ? <img src={heroUrl} alt="" style={{ width: '100%', height: 320, objectFit: 'cover', display: 'block' }} />
                  : <div style={{ height: 320, background: `linear-gradient(135deg, ${accent}20, ${accent}55)` }} />}
                <div style={{ padding: '28px 32px' }}>
                  <h1 style={{ fontSize: 32, fontWeight: 800, color: '#1A1A1A', margin: '0 0 12px',
                    fontFamily: 'Playfair Display, Georgia, serif' }}>
                    {name || 'Service name'}
                  </h1>
                  {description && <p style={{ fontSize: 15, color: '#374151', lineHeight: 1.7, margin: 0 }}>{description}</p>}
                  <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                    {durationMinutes > 0 && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: '#e5e7eb',
                        borderRadius: 8, padding: '5px 12px', fontSize: 13, color: '#374151' }}>
                        {durationMinutes} min
                      </span>
                    )}
                    {priceTotal && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: accent + '18',
                      borderRadius: 8, padding: '5px 12px', fontSize: 13, color: accent, fontWeight: 600 }}>
                      {priceTotal ? `${cur}${parseFloat(priceTotal).toFixed(0)}` : ''}
                    </span>}
                  </div>
                </div>
              </div>
              {/* Right: booking panel */}
              <div style={{ width: 380, background: '#fff', padding: '36px 32px', flexShrink: 0 }}>
                <p style={{ fontSize: 18, fontWeight: 700, color: '#1A1A1A', margin: '0 0 20px' }}>Book this service</p>
                {['Name', 'Email', 'Phone'].map((f) => (
                  <div key={f} style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: '12px 14px',
                    marginBottom: 10, fontSize: 14, color: '#9ca3af' }}>{f}</div>
                ))}
                {paymentMode === 'deposit' && parseFloat(depositAmount) > 0 && priceTotal && (
                  <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 10,
                    padding: '12px 14px', marginBottom: 10, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ color: '#6b7280' }}>Deposit due now</span>
                      <span style={{ fontWeight: 600 }}>{cur}{parseFloat(depositAmount).toFixed(0)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#6b7280' }}>Balance due on the day</span>
                      <span style={{ color: '#6b7280' }}>{cur}{(parseFloat(priceTotal) - parseFloat(depositAmount)).toFixed(0)}</span>
                    </div>
                  </div>
                )}
                <button style={{ width: '100%', height: 50, borderRadius: 12, background: accent, color: '#fff',
                  border: 'none', fontSize: 16, fontWeight: 700, marginTop: 6,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {cardCta.trim() || 'Book now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  ) : null;

  const optionsPreviewNode = activeTab === 'options' ? (
    <PhoneMockup>
      <PublicStudioView merchant={previewMerchant} mode="preview" />
    </PhoneMockup>
  ) : null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-[#F52B8C]" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Sidebar
        profile={profile}
        activeTab="preview"
        setActiveTab={(tab) => navigate(tab === 'home' ? '/dashboard' : `/dashboard/${tab}`)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <header className="h-14 flex-shrink-0 bg-white border-b border-gray-100 flex items-center px-4 lg:px-6 gap-3">
          <Link to="/dashboard/preview" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">My Studio</span>
          </Link>
          <span className="text-gray-300 text-sm">/</span>
          <span className="text-sm font-semibold text-gray-900 truncate max-w-[160px]">
            {isNew ? 'New service' : (name || 'Edit service')}
          </span>
          <div className="flex-1" />
          <div className="hidden sm:flex items-center gap-2">
            <a href={`/${slug}`} target="_blank" rel="noopener noreferrer"
              className="text-[#F52B8C] text-sm font-medium hover:opacity-80 transition truncate max-w-[180px]">
              {studioUrl}
            </a>
            <button
              onClick={() => { navigator.clipboard.writeText(`https://${studioUrl}`).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
              className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:border-[#F52B8C] hover:text-[#F52B8C] transition"
            >
              {copied ? <CheckCheck className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">

          {/* Edit column */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

            {/* Tabs */}
            <div className="flex border-b border-gray-100 bg-white px-4 lg:px-6 flex-shrink-0">
              {(['thumbnail', 'checkout', 'options'] as const).map((tab) => {
                const label = tab === 'thumbnail' ? 'Thumbnail' : tab === 'checkout' ? 'Checkout Page' : 'Options';
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-3.5 text-sm font-semibold border-b-2 transition mr-2 ${
                      activeTab === tab ? 'border-[#F52B8C] text-[#F52B8C]' : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Form */}
            <div className="flex-1 overflow-y-auto">
              <div className="max-w-xl px-4 lg:px-6 py-6 space-y-8">

                {/* ── THUMBNAIL TAB ── */}
                {activeTab === 'thumbnail' && (
                  <>
                    <section>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold mr-2">1</span>
                        Pick a style
                      </p>
                      <div className="grid grid-cols-3 gap-3">
                        {([
                          { id: 'button' as CardStyle, label: 'Button', icon: <ButtonIcon /> },
                          { id: 'callout' as CardStyle, label: 'Callout', icon: <CalloutIcon /> },
                          { id: 'preview' as CardStyle, label: 'Preview', icon: <PreviewIcon /> },
                        ]).map((style) => (
                          <button
                            key={style.id}
                            onClick={() => setCardStyle(style.id)}
                            className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition ${
                              cardStyle === style.id
                                ? 'border-[#F52B8C] bg-pink-50 text-[#F52B8C]'
                                : 'border-gray-200 text-gray-500 hover:border-gray-300'
                            }`}
                          >
                            {style.icon}
                            <span className="text-xs font-semibold">{style.label}</span>
                          </button>
                        ))}
                      </div>
                    </section>

                    <section>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold mr-2">2</span>
                        Select image
                      </p>
                      <div className="border border-gray-200 rounded-xl p-4 flex items-center gap-4">
                        <div
                          className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0 relative cursor-pointer group"
                          onClick={() => thumbRef.current?.click()}
                        >
                          {thumbnailUrl
                            ? <img src={thumbnailUrl} alt="" className="w-full h-full object-cover" />
                            : <span className="text-2xl">💅</span>}
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition rounded-xl flex items-center justify-center">
                            <Eye className="w-4 h-4 text-white" />
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-gray-600 mb-1">Thumbnail</p>
                          <p className="text-xs text-gray-400 mb-2">400 × 400 recommended</p>
                          <button
                            onClick={() => thumbRef.current?.click()}
                            disabled={uploadingThumb}
                            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
                          >
                            {uploadingThumb && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            {uploadingThumb ? 'Uploading…' : 'Choose image'}
                          </button>
                          {errors.thumb && <p className="text-red-500 text-xs mt-1">{errors.thumb}</p>}
                        </div>
                      </div>
                      <input ref={thumbRef} type="file" accept="image/*" className="hidden" onChange={handleThumbUpload} />
                    </section>

                    <section>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold mr-2">3</span>
                        Add text
                      </p>
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-sm font-medium text-gray-700">Title <span className="text-red-500">*</span></label>
                            <span className="text-xs text-gray-400">{name.length}/50</span>
                          </div>
                          <input
                            type="text" value={name} maxLength={50} onChange={(e) => setName(e.target.value)}
                            placeholder="Gel Manicure"
                            className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none ${errors.name ? 'border-red-400' : 'border-gray-200'}`}
                          />
                          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-sm font-medium text-gray-700">Subtitle</label>
                            <span className="text-xs text-gray-400">{cardSubtitle.length}/100</span>
                          </div>
                          <input
                            type="text" value={cardSubtitle} maxLength={100} onChange={(e) => setCardSubtitle(e.target.value)}
                            placeholder="Short tagline for this service"
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none"
                          />
                          <p className="text-xs text-gray-400 mt-1">Shown in Callout and Preview styles.</p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-sm font-medium text-gray-700">Button text</label>
                            <span className="text-xs text-gray-400">{cardCta.length}/30</span>
                          </div>
                          <input
                            type="text" value={cardCta} maxLength={30} onChange={(e) => setCardCta(e.target.value)}
                            placeholder="Book now"
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none"
                          />
                        </div>
                      </div>
                    </section>
                  </>
                )}

                {/* ── CHECKOUT PAGE TAB ── */}
                {activeTab === 'checkout' && (
                  <>
                    <section>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold mr-2">1</span>
                        Service image
                      </p>
                      <div
                        className="border-2 border-dashed border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:border-gray-300 transition cursor-pointer"
                        onClick={() => heroRef.current?.click()}
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
                          {heroUrl
                            ? <img src={heroUrl} alt="" className="w-full h-full object-cover" />
                            : <Eye className="w-6 h-6 text-gray-400" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-gray-400 mb-2">Shown as hero on the booking page · 1920 × 1080 recommended</p>
                          <button type="button" disabled={uploadingHero}
                            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 transition disabled:opacity-50">
                            {uploadingHero && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            {uploadingHero ? 'Uploading…' : 'Choose image'}
                          </button>
                          {errors.hero && <p className="text-red-500 text-xs mt-1">{errors.hero}</p>}
                        </div>
                      </div>
                      <input ref={heroRef} type="file" accept="image/*" className="hidden" onChange={handleHeroUpload} />
                    </section>

                    <section>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold mr-2">2</span>
                        Description
                      </p>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700 block mb-1.5">Title <span className="text-red-500">*</span></label>
                          <input
                            type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Gel Manicure"
                            className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none ${errors.name ? 'border-red-400' : 'border-gray-200'}`}
                          />
                          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 block mb-1.5">Description</label>
                          <textarea
                            value={description} onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe what clients can expect from this service…"
                            rows={5}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none resize-none"
                          />
                        </div>
                      </div>
                    </section>

                    <section>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold mr-2">3</span>
                        Location
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Location">
                        {([
                          { id: 'in_person' as LocationType, title: 'In person', desc: 'At your studio or address.', icon: MapPin },
                          { id: 'online' as LocationType, title: 'Online video call', desc: 'Zoom, Google Meet or any video link.', icon: Video },
                        ]).map((opt) => {
                          const selected = locationType === opt.id;
                          const locked = opt.id === 'online' && !coachingUnlocked;
                          const Icon = opt.icon;
                          return (
                            <button key={opt.id} type="button" role="radio" aria-checked={selected} onClick={() => pickLocation(opt.id)}
                              className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition ${selected ? 'border-[#F52B8C] bg-[#fff8fb]' : 'border-gray-200 hover:border-gray-300'}`}>
                              <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${selected ? 'text-[#F52B8C]' : 'text-gray-400'}`} />
                              <span className="min-w-0">
                                <span className="flex items-center gap-2 text-sm font-semibold text-[#1A1A1A]">
                                  {opt.title}
                                  {locked && <span className="text-[10px] font-bold uppercase tracking-wider text-[#C2186F] bg-pink-50 px-1.5 py-0.5 rounded">Creator</span>}
                                </span>
                                <span className="block text-xs text-gray-500 mt-0.5 leading-relaxed">{opt.desc}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {errors.location && <p className="text-red-500 text-xs mt-2">{errors.location}</p>}

                      {(showOnlineUpsell || (locationType === 'online' && !coachingUnlocked)) && (
                        <div className="mt-4 rounded-2xl border border-gray-100 bg-gradient-to-b from-[#fff4f9] to-white p-5 text-center">
                          <div className="w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center mx-auto mb-3">
                            <Video className="w-5 h-5 text-[#F52B8C]" strokeWidth={1.8} />
                          </div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#C2186F] mb-1.5">Creator plan</p>
                          <p className="text-base font-bold text-[#1A1A1A] mb-1.5">1:1 coaching by video</p>
                          <p className="text-[13px] text-gray-600 leading-relaxed max-w-sm mx-auto mb-4">
                            Online sessions are part of the Creator plan. Sell video consultations, lessons and mentoring
                            from your page: clients book a slot, pay, and get the video link by email.
                          </p>
                          <a href={CREATOR_WAITLIST_HREF}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#F52B8C] text-white text-sm font-bold hover:opacity-90 transition">
                            <Mail className="w-4 h-4" /> Join the waitlist
                          </a>
                          <p className="text-xs text-gray-400 mt-2">We will email you as soon as the Creator plan opens.</p>
                        </div>
                      )}

                      {locationType === 'online' && coachingUnlocked && (
                        <div className="mt-4 space-y-3">
                          <p className="text-sm font-medium text-gray-700">Video link</p>
                          <div className="space-y-2" role="radiogroup" aria-label="Video link">
                            {([
                              { id: 'link' as VideoMode, title: 'Use this link for every session', icon: Link2 },
                              { id: 'later' as VideoMode, title: "I'll send the link after booking", icon: Send },
                            ]).map((opt) => {
                              const selected = videoMode === opt.id;
                              const Icon = opt.icon;
                              return (
                                <button key={opt.id} type="button" role="radio" aria-checked={selected} onClick={() => setVideoMode(opt.id)}
                                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border text-left transition ${selected ? 'border-[#F52B8C] bg-[#fff8fb]' : 'border-gray-200 hover:border-gray-300'}`}>
                                  <span className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${selected ? 'border-[#F52B8C]' : 'border-gray-300'}`}>
                                    {selected && <span className="w-2 h-2 rounded-full bg-[#F52B8C]" />}
                                  </span>
                                  <Icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                  <span className="text-sm font-semibold text-[#1A1A1A]">{opt.title}</span>
                                </button>
                              );
                            })}
                          </div>
                          {videoMode === 'link' ? (
                            <div>
                              <input
                                type="url" inputMode="url" value={videoUrl} maxLength={2048}
                                onChange={(e) => setVideoUrl(e.target.value)}
                                placeholder="https://zoom.us/j/123456789"
                                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none ${errors.video ? 'border-red-400' : 'border-gray-200'}`}
                              />
                              {errors.video
                                ? <p className="text-red-500 text-xs mt-1">{errors.video}</p>
                                : <p className="text-xs text-gray-400 mt-1">Private: only sent to clients who booked, in their confirmation email.</p>}
                            </div>
                          ) : (
                            <p className="text-xs text-gray-500 leading-relaxed">
                              Clients are told you will send the link before the session. You will see a reminder on the booking in your calendar.
                            </p>
                          )}
                        </div>
                      )}
                    </section>

                    <section>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold mr-2">4</span>
                        Price
                      </p>
                      <div className="max-w-[220px]">
                        <label className="text-sm font-medium text-gray-700 block mb-1.5">Price ({cur}) <span className="text-red-500">*</span></label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{cur}</span>
                          <input type="number" value={priceTotal} step="0.01" min="0.01"
                            onChange={(e) => setPriceTotal(e.target.value)} placeholder="65"
                            className={`w-full pl-7 pr-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none ${errors.price ? 'border-red-400' : 'border-gray-200'}`}
                          />
                        </div>
                        {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
                      </div>

                      <p className="text-sm font-medium text-gray-700 mt-6 mb-2">Payment</p>
                      {locationType === 'online' && (
                        <div className="mb-3 p-3 rounded-xl bg-[#fff8fb] border border-pink-100 flex items-start gap-2.5">
                          <Video className="w-4 h-4 text-[#C2186F] flex-shrink-0 mt-0.5" />
                          <p className="text-xs text-[#9D174D] leading-relaxed">
                            For online sessions we recommend <strong>Full payment upfront</strong>: there is no studio visit to collect the rest, and it protects you from no-shows.
                            {paymentMode !== 'full' && (
                              <button type="button" onClick={() => setPaymentMode('full')} className="ml-1 font-semibold underline hover:no-underline">
                                Use full payment
                              </button>
                            )}
                          </p>
                        </div>
                      )}
                      <div className="space-y-2" role="radiogroup" aria-label="Payment">
                        {PAYMENT_MODES.map((m) => {
                          const selected = paymentMode === m.id;
                          return (
                            <button key={m.id} type="button" role="radio" aria-checked={selected} onClick={() => setPaymentMode(m.id)}
                              className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition ${selected ? 'border-[#F52B8C] bg-[#fff8fb]' : 'border-gray-200 hover:border-gray-300'}`}>
                              <span className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${selected ? 'border-[#F52B8C]' : 'border-gray-300'}`}>
                                {selected && <span className="w-2 h-2 rounded-full bg-[#F52B8C]" />}
                              </span>
                              <span>
                                <span className="block text-sm font-semibold text-[#1A1A1A]">{m.title}</span>
                                <span className="block text-xs text-gray-500 mt-0.5 leading-relaxed">{m.desc}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {paymentMode === 'deposit' && (
                        <div className="max-w-[220px] mt-4">
                          <label className="text-sm font-medium text-gray-700 block mb-1.5">Deposit ({cur}) <span className="text-red-500">*</span></label>
                          <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{cur}</span>
                            <input type="number" value={depositAmount} step="0.01" min="0.5"
                              onChange={(e) => setDepositAmount(e.target.value)} placeholder="15"
                              className={`w-full pl-7 pr-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none ${errors.deposit ? 'border-red-400' : 'border-gray-200'}`}
                            />
                          </div>
                          {errors.deposit && <p className="text-red-500 text-xs mt-1">{errors.deposit}</p>}
                          {parseFloat(priceTotal) > 0 && parseFloat(depositAmount) > 0 && parseFloat(depositAmount) < parseFloat(priceTotal) && (
                            <p className="text-xs text-gray-500 mt-1.5">
                              Balance {locationType === 'online' ? 'at the session' : 'at the studio'}: {cur}{(parseFloat(priceTotal) - parseFloat(depositAmount)).toFixed(2)}
                            </p>
                          )}
                        </div>
                      )}

                      {paymentMode !== 'full' && (
                        <div className="mt-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">Accepted {locationType === 'online' ? 'at the session' : 'at the studio'}</p>
                          <div className="flex gap-2">
                            {(['cash', 'card'] as OnSiteMethod[]).map((m) => {
                              const on = onSiteMethods.includes(m);
                              return (
                                <button key={m} type="button" aria-pressed={on}
                                  onClick={() => setOnSiteMethods((cur) => (on ? cur.filter((x) => x !== m) : [...cur, m]))}
                                  className={`px-4 py-2 rounded-full border text-sm font-semibold transition ${on ? 'border-[#F52B8C] bg-[#fff8fb] text-[#C2186F]' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                                  {m === 'cash' ? 'Cash' : 'Card'}
                                </button>
                              );
                            })}
                          </div>
                          {errors.methods && <p className="text-red-500 text-xs mt-1">{errors.methods}</p>}
                        </div>
                      )}
                    </section>

                    <section>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold mr-2">5</span>
                        Client info collected
                      </p>
                      <div className="border border-gray-200 rounded-xl overflow-hidden">
                        {['Name', 'Email', 'Phone'].map((field, i) => (
                          <div key={field} className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? 'border-t border-gray-100' : ''}`}>
                            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                              {field === 'Name' ? '👤' : field === 'Email' ? '✉️' : '📱'}
                            </div>
                            <span className="text-sm font-medium text-gray-700">{field}</span>
                            <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md">Required</span>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-gray-400 mt-2">Custom fields are coming in a future update.</p>
                    </section>

                    <section>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold mr-2">6</span>
                        Service details
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700 block mb-1.5">Duration</label>
                          <select value={durationMinutes} onChange={(e) => setDurationMinutes(parseInt(e.target.value))}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none bg-white">
                            {DURATIONS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="offer-rebook" className="text-sm font-medium text-gray-700 block mb-1.5">Rebooking reminder</label>
                          <select id="offer-rebook" value={rebookDays === null ? '' : String(rebookDays)}
                            onChange={(e) => { setRebookDays(e.target.value === '' ? null : parseInt(e.target.value)); setRebookTouched(true); }}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none bg-white">
                            {SERVICE_REBOOK_CHOICES.map((d) => (
                              <option key={String(d)} value={d === null ? '' : String(d)}>{d === null ? 'My default' : d === 0 ? 'Never' : `After ${delayLabel(d)}`}</option>
                            ))}
                            {rebookDays !== null && !SERVICE_REBOOK_CHOICES.includes(rebookDays) && (
                              <option value={String(rebookDays)}>After {delayLabel(rebookDays)}</option>
                            )}
                          </select>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 mt-2">The email that invites a client to book this service again. Set your default in Settings.</p>
                      <div className="mt-4">
                        <CategoryField value={category} onChange={setCategory} services={ownServices.filter((s) => s.id !== serviceId)} variant="web" />
                      </div>
                      <div className="mt-5 pt-5 border-t border-gray-100">
                        <ServiceExtrasPicker
                          profileId={profileId}
                          serviceId={isNew ? null : serviceId ?? null}
                          online={locationType === 'online'}
                          api={extrasApiFor(sandbox ? serviceId ?? 'new' : null)}
                          currency={(profile as { business_currency?: string | null } | null)?.business_currency ?? 'EUR'}
                          variant="web"
                        />
                      </div>
                    </section>
                  </>
                )}

                {/* ── OPTIONS TAB ── */}
                {activeTab === 'options' && (
                  <div className="space-y-3">
                    <Accordion title="Feature this service" icon={<span>⭐</span>} defaultOpen>
                      <div className="flex items-center justify-between pt-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900">Feature this service</p>
                          <p className="text-xs text-gray-500 mt-0.5">Highlight this service in your studio.</p>
                        </div>
                        <button
                          onClick={() => setIsFeatured(!isFeatured)}
                          className={`relative w-11 h-6 rounded-full transition flex-shrink-0 ${isFeatured ? 'bg-[#F52B8C]' : 'bg-gray-200'}`}
                        >
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isFeatured ? 'translate-x-5' : ''}`} />
                        </button>
                      </div>
                    </Accordion>

                    <Accordion title="Visibility" icon={<Eye className="w-4 h-4" />}>
                      <div className="flex items-center justify-between pt-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900">Active</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {isActive ? 'Visible to clients on your studio page.' : 'Hidden from your studio page.'}
                          </p>
                        </div>
                        <button
                          onClick={() => setIsActive(!isActive)}
                          className={`relative w-11 h-6 rounded-full transition flex-shrink-0 ${isActive ? 'bg-green-500' : 'bg-gray-200'}`}
                        >
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isActive ? 'translate-x-5' : ''}`} />
                        </button>
                      </div>
                    </Accordion>

                    <Accordion title="Confirmation email" icon={<span>✉️</span>}>
                      <div className="pt-4">
                        <p className="text-sm text-gray-600">Nelsy automatically sends a booking confirmation email to your client when a booking is created.</p>
                        <p className="text-xs text-gray-400 mt-2">Custom email content is coming in a future update.</p>
                      </div>
                    </Accordion>

                    <Accordion title="Advanced" icon={<span>⚙️</span>}>
                      <div className="pt-4">
                        {serviceId && !isNew ? (
                          <div>
                            <label className="text-xs font-semibold text-gray-500 block mb-1.5">Service URL</label>
                            <div className="flex items-center gap-2">
                              <input readOnly value={`getnelsy.com/${slug}#${serviceId.slice(0, 8)}`}
                                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-500 bg-gray-50 outline-none" />
                              <button onClick={() => { navigator.clipboard.writeText(`https://getnelsy.com/${slug}`).catch(() => {}); }}
                                className="p-2 border border-gray-200 rounded-lg text-gray-400 hover:text-gray-600 transition">
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400">URL will be available after saving.</p>
                        )}
                      </div>
                    </Accordion>
                  </div>
                )}

                {/* Upload pending warning */}
                {errors.upload && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-amber-600 animate-spin flex-shrink-0" />
                    <p className="text-sm text-amber-800">{errors.upload}</p>
                  </div>
                )}

                {saveState === 'error' && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800">{saveError}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 border-t border-gray-100 bg-white px-4 lg:px-6 py-3 flex items-center gap-3">
              {!isNew && (
                <button onClick={() => setShowDelete(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 border border-red-200 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-50 transition">
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}
              <div className="flex-1" />
              <button onClick={() => handleSave(false)} disabled={saveState === 'saving'}
                className="px-4 py-2 border border-gray-200 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 transition disabled:opacity-50">
                Save as draft
              </button>
              <button onClick={() => handleSave(true)} disabled={saveState === 'saving'}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#F52B8C] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition disabled:opacity-50">
                {saveState === 'saving'
                  ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…</>
                  : saveState === 'saved'
                  ? <><CheckCheck className="w-3.5 h-3.5" /> Saved!</>
                  : 'Publish'}
              </button>
            </div>
          </div>

          {/* Preview column (desktop only) */}
          <div className="hidden lg:flex w-72 flex-shrink-0 flex-col border-l border-gray-100 bg-gray-50">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white flex-shrink-0">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Preview</span>
              {activeTab !== 'thumbnail' && (
                <div className="flex border border-gray-200 rounded-lg overflow-hidden">
                  <button onClick={() => setPreviewMode('phone')}
                    className={`p-1.5 transition ${previewMode === 'phone' ? 'bg-[#F52B8C] text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setPreviewMode('desktop')}
                    className={`p-1.5 transition ${previewMode === 'desktop' ? 'bg-[#F52B8C] text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col items-center py-6 px-4 gap-4">
              {activeTab === 'thumbnail' ? (
                <>
                  <p className="text-xs text-gray-400 text-center">Card preview</p>
                  <div className="w-full max-w-[260px]">
                    <ServiceCardPreview
                      cardStyle={cardStyle}
                      name={name}
                      subtitle={cardSubtitle}
                      cta={cardCta}
                      imageUrl={thumbnailUrl}
                      price={priceTotal}
                      accent={accent}
                    />
                  </div>
                  <p className="text-xs text-gray-400 text-center px-2">
                    {cardStyle === 'button' && 'Minimal button — best for quick-service items.'}
                    {cardStyle === 'callout' && 'Callout — photo, title, subtitle, and CTA.'}
                    {cardStyle === 'preview' && 'Preview — large image with full details.'}
                  </p>
                </>
              ) : activeTab === 'checkout' ? (
                <>
                  <p className="text-xs text-gray-400 text-center">Booking page preview</p>
                  {checkoutPreviewNode}
                </>
              ) : (
                <>
                  <p className="text-xs text-gray-400 text-center">
                    Studio preview{!isActive && <> · <span className="text-amber-600 font-semibold">Hidden</span></>}
                  </p>
                  {optionsPreviewNode}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {showDelete && (
        <DeleteConfirm onConfirm={handleDelete} onCancel={() => setShowDelete(false)} loading={deleting} />
      )}
    </div>
  );
}
