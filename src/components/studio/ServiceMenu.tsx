/**
 * ServiceMenu: the public service list for pros with a long menu (more than 6 services, or
 * several categories). Sticky category chips, one section per category, compact rows with a
 * Book button, a search field above 15 services. Shared by every template: colours and fonts
 * come in through `tone`, built from the template's NelsyTheme.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { offeredAddons } from '@/lib/addons';
import type { CSSProperties, ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import type { Service } from '@/types';
import { useMoney } from '@/lib/currency';
import { SEARCH_MIN, groupServicesByCategory, matchesServiceQuery } from '@/lib/serviceCategories';
import { VideoCallBadge } from '@/components/studio/VideoCallBadge';

export interface MenuTone {
  /** Text on cards. */
  text: string;
  muted: string;
  cardBg: string;
  cardBorder: string;
  cardBlur?: string;
  /** Book button and active chip. */
  accent: string;
  accentText: string;
  /** Background behind the sticky chip bar (the page colour). */
  barBg: string;
  /** Text drawn straight on the page (section titles, chips). Defaults to `text`. */
  pageText?: string;
  pageMuted?: string;
  /** Inactive chip surface, drawn with `pageText`. Defaults to the card surface drawn with `text`. */
  chipBg?: string;
  /** Active chip. Defaults to the Book button colours. */
  chipActiveBg?: string;
  chipActiveText?: string;
  font?: string;
  headingFont?: string;
  shadow?: string;
  radius?: number;
  /** Show "(15 deposit)" in rows, for templates whose cards show the deposit. */
  showDeposit?: boolean;
}

interface Props {
  services: Service[];
  tone: MenuTone;
  isPreview?: boolean;
  onBook?: (serviceId: string) => void;
  /** The template's own big card, used for services marked as featured. */
  renderFeatured?: (service: Service) => ReactNode;
  /** Horizontal padding of the parent: the chip bar bleeds over it to reach the page edges. */
  bleed?: number;
}

const LONG_DESCRIPTION = 90;

function isDeposit(s: Service) {
  const mode = s.payment_mode ?? (s.deposit > 0 ? 'deposit' : 'full');
  return mode === 'deposit' && s.deposit > 0;
}

/** Wall clock, outside render: used only by scroll handlers. */
const now = () => Date.now();

function reducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function ServiceRow({ service, tone, isPreview, onBook, divider }: {
  service: Service; tone: MenuTone; isPreview: boolean; onBook?: (id: string) => void; divider: boolean;
}) {
  const money = useMoney();
  const [open, setOpen] = useState(false);
  const desc = (service.card_subtitle || service.description || '').trim();
  const long = desc.length > LONG_DESCRIPTION;
  const book = () => { if (!isPreview) onBook?.(service.id); };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '14px 12px 14px 16px',
      borderTop: divider ? `1px solid ${tone.cardBorder}` : 'none',
    }}>
      {service.image_url && (
        <img src={service.image_url} alt={service.name} loading="lazy" style={{
          width: 52, height: 52, borderRadius: 12, objectFit: 'cover', flexShrink: 0, display: 'block',
        }} />
      )}
      <button
        type="button"
        onClick={long ? () => setOpen((v) => !v) : book}
        aria-expanded={long ? open : undefined}
        aria-label={long ? undefined : `Book ${service.name}`}
        disabled={isPreview && !long}
        style={{
          flex: 1, minWidth: 0, minHeight: 44, padding: 0, background: 'none', border: 'none',
          textAlign: 'left', color: tone.text, font: 'inherit', cursor: isPreview && !long ? 'default' : 'pointer',
        }}
      >
        <span style={{
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          fontSize: 15, fontWeight: 650, lineHeight: 1.3, letterSpacing: '-0.01em',
        }}>
          {service.name}
        </span>
        <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2px 6px', marginTop: 3, fontSize: 13, color: tone.muted }}>
          {service.duration > 0 && <span>{service.duration} min</span>}
          {service.duration > 0 && <span aria-hidden="true" style={{ opacity: 0.5 }}>·</span>}
          <span style={{ fontWeight: 700, color: tone.text }}>{money(service.price)}</span>
          {tone.showDeposit && isDeposit(service) && <span>({money(service.deposit)} deposit)</span>}
          {service.location_type === 'online' && <VideoCallBadge color={tone.text} background="rgba(128,128,128,0.14)" />}
          {offeredAddons(service).length > 0 && <span data-testid="extras-hint">+ extras available</span>}
        </span>
        {desc && (
          <span style={{
            display: open ? 'block' : '-webkit-box', WebkitLineClamp: open ? undefined : 1, WebkitBoxOrient: 'vertical',
            overflow: 'hidden', marginTop: 4, fontSize: 12.5, lineHeight: 1.45, color: tone.muted,
          }}>
            {desc}
            {long && !open && <span className="sr-only"> (show more)</span>}
          </span>
        )}
        {long && (
          <span aria-hidden="true" style={{ display: 'inline-block', marginTop: 3, fontSize: 12, fontWeight: 700, color: tone.text, opacity: 0.75 }}>
            {open ? 'Less' : 'More'}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={book}
        disabled={isPreview}
        aria-label={`Book ${service.name}`}
        style={{
          flexShrink: 0, minHeight: 44, minWidth: 44, padding: '4px 0', background: 'none', border: 'none',
          cursor: isPreview ? 'default' : 'pointer', font: 'inherit',
        }}
      >
        <span style={{
          display: 'inline-flex', alignItems: 'center', height: 34, padding: '0 15px', borderRadius: 999,
          background: tone.accent, color: tone.accentText, fontSize: 13.5, fontWeight: 700, letterSpacing: '-0.005em',
        }}>
          Book
        </span>
      </button>
    </div>
  );
}

export function ServiceMenu({ services, tone, isPreview = false, onBook, renderFeatured, bleed = 16 }: Props) {
  const uid = useId();
  const [query, setQuery] = useState('');
  const q = query.trim();
  const showSearch = services.length >= SEARCH_MIN;

  const allGroups = useMemo(() => groupServicesByCategory(services), [services]);
  const groups = useMemo(
    () => (q ? groupServicesByCategory(services.filter((s) => matchesServiceQuery(s, q))) : allGroups),
    [services, allGroups, q],
  );
  const showBar = allGroups.length > 1 && groups.length > 1;
  const featured = q ? [] : services.filter((s) => s.is_featured);

  const pageText = tone.pageText ?? tone.text;
  const pageMuted = tone.pageMuted ?? tone.muted;
  const radius = tone.radius ?? 18;

  // ── Scroll spy: the active chip follows the section under the bar ──────────
  const barRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const sections = useRef(new Map<string, HTMLElement>());
  const [active, setActive] = useState<string>(groups[0]?.key ?? '');
  const [stuck, setStuck] = useState(false);
  const lockUntil = useRef(0);

  useEffect(() => {
    if (!showBar) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const bar = barRef.current?.getBoundingClientRect();
      const first = sections.current.get(groups[0]?.key ?? '')?.getBoundingClientRect();
      // Stuck: the bar sits at the top while the first section has scrolled under it
      setStuck(!!bar && !!first && first.top < bar.bottom + 4);
      if (now() < lockUntil.current) return;
      const barBottom = bar?.bottom ?? 0;
      let current = groups[0]?.key ?? '';
      for (const g of groups) {
        const el = sections.current.get(g.key);
        if (el && el.getBoundingClientRect().top - barBottom <= 24) current = g.key;
      }
      setActive(current);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    // Capture: the page may scroll inside a container (dashboard preview) as well as the window.
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [showBar, groups]);

  // Keep the active chip visible in the bar (horizontal scroll only, never the page).
  useEffect(() => {
    const bar = chipsRef.current;
    const chip = bar?.querySelector<HTMLElement>(`[data-key="${CSS.escape(active)}"]`);
    if (!bar || !chip) return;
    const left = chip.offsetLeft - bar.clientWidth / 2 + chip.offsetWidth / 2;
    bar.scrollTo({ left: Math.max(0, left), behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [active]);

  const jump = (key: string) => {
    setActive(key);
    lockUntil.current = now() + 800;
    const el = sections.current.get(key);
    if (!el) return;
    el.style.scrollMarginTop = `${(barRef.current?.offsetHeight ?? 0) + 8}px`;
    el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  const cardBox: CSSProperties = {
    background: tone.cardBg,
    border: `1px solid ${tone.cardBorder}`,
    borderRadius: radius,
    overflow: 'hidden',
    boxShadow: tone.shadow ?? '0 10px 30px -18px rgba(0,0,0,0.18), 0 1px 2px rgba(0,0,0,0.03)',
    backdropFilter: tone.cardBlur,
    WebkitBackdropFilter: tone.cardBlur,
    color: tone.text,
  };

  const sectionTitle = (label: string, count: number | null, id?: string) => (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, margin: '0 2px 10px' }}>
      <h3 id={id} style={{
        margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: '-0.015em', lineHeight: 1.2,
        color: pageText, fontFamily: tone.headingFont ?? tone.font,
      }}>
        {label}
      </h3>
      {count !== null && (
        <span style={{ fontSize: 12.5, fontWeight: 500, color: pageMuted, whiteSpace: 'nowrap' }}>
          {count} {count === 1 ? 'service' : 'services'}
        </span>
      )}
    </div>
  );

  return (
    <div style={{ fontFamily: tone.font, color: pageText }}>
      {/* Featured services keep the template's big card, above the categories */}
      {featured.length > 0 && (
        <section aria-labelledby={`${uid}-featured`} style={{ marginBottom: 22 }}>
          {sectionTitle('Featured', null, `${uid}-featured`)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {featured.map((s) => (
              <div key={s.id}>
                {renderFeatured ? renderFeatured(s) : (
                  <div style={cardBox}><ServiceRow service={s} tone={tone} isPreview={isPreview} onBook={onBook} divider={false} /></div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {showSearch && (
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <Search size={17} aria-hidden="true" style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)', color: tone.muted }} />
          <input
            type="text"
            role="searchbox"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${services.length} services`}
            aria-label="Search services"
            style={{
              width: '100%', height: 48, padding: '0 46px 0 42px', borderRadius: 14,
              border: `1px solid ${tone.cardBorder}`, background: tone.cardBg, color: tone.text,
              fontSize: 16, fontFamily: 'inherit', outlineColor: tone.accent, boxSizing: 'border-box',
              WebkitAppearance: 'none', appearance: 'none',
            }}
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search" style={{
              position: 'absolute', right: 2, top: 2, width: 44, height: 44, border: 'none', background: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: tone.muted, cursor: 'pointer',
            }}>
              <X size={17} />
            </button>
          )}
        </div>
      )}

      {/* Sticky category bar */}
      {showBar && (
        <div ref={barRef} style={{
          position: 'sticky', top: 0, zIndex: 20,
          margin: `0 -${bleed}px 14px`, padding: `8px 0`,
          background: tone.barBg,
          boxShadow: stuck ? '0 10px 14px -12px rgba(0,0,0,0.28)' : 'none',
          transition: 'box-shadow 0.2s ease',
        }}>
          <nav aria-label="Service categories">
            <div ref={chipsRef} className="no-scrollbar" style={{
              position: 'relative', display: 'flex', gap: 8, overflowX: 'auto', padding: `2px ${bleed}px`,
              scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch',
              // Soft fade on the right edge: more chips are a swipe away
              maskImage: 'linear-gradient(to right, #000 calc(100% - 28px), transparent)',
              WebkitMaskImage: 'linear-gradient(to right, #000 calc(100% - 28px), transparent)',
            }}>
              {groups.map((g) => {
                const on = g.key === active;
                const activeBg = tone.chipActiveBg ?? tone.accent;
                return (
                  <button
                    key={g.key}
                    type="button"
                    data-key={g.key}
                    aria-current={on ? 'true' : undefined}
                    onClick={() => jump(g.key)}
                    style={{
                      flexShrink: 0, height: 40, padding: '0 16px', borderRadius: 999,
                      border: `1px solid ${on ? activeBg : tone.cardBorder}`,
                      background: on ? activeBg : (tone.chipBg ?? tone.cardBg),
                      color: on ? (tone.chipActiveText ?? tone.accentText) : tone.chipBg ? pageText : tone.text,
                      fontSize: 14, fontWeight: on ? 700 : 550, fontFamily: 'inherit', whiteSpace: 'nowrap',
                      cursor: 'pointer', transition: 'background-color 0.15s ease, color 0.15s ease',
                    }}
                  >
                    {g.name}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {q && groups.length === 0 && (
        <div style={{ textAlign: 'center', padding: '28px 8px', color: pageMuted, fontSize: 14 }}>
          <p style={{ margin: 0 }}>No service matches “{q}”.</p>
          <button type="button" onClick={() => setQuery('')} style={{
            marginTop: 8, minHeight: 44, padding: '0 16px', border: 'none', background: 'none',
            color: pageText, fontWeight: 700, fontSize: 14, textDecoration: 'underline', cursor: 'pointer', fontFamily: 'inherit',
          }}>
            Clear search
          </button>
        </div>
      )}

      {groups.map((g, gi) => (
        <section
          key={g.key}
          ref={(el) => { if (el) sections.current.set(g.key, el); else sections.current.delete(g.key); }}
          aria-labelledby={`${uid}-cat-${gi}`}
          style={{ marginBottom: 22 }}
        >
          {sectionTitle(g.name || 'Services', g.services.length, `${uid}-cat-${gi}`)}
          <div style={cardBox}>
            {g.services.map((s, i) => (
              <ServiceRow key={s.id} service={s} tone={tone} isPreview={isPreview} onBook={onBook} divider={i > 0} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
