import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { PublicStudioView } from '@/components/studio/PublicStudioView';
import { STUDIO_TEMPLATES, TEMPLATE_DEMOS } from '@/lib/templateDemos';
import { updateProfile } from '@/lib/supabase-queries';
import { track } from '@/lib/analytics';
import type { Merchant } from '@/types';
import { useProData } from '../hooks/useProData';
import { PINK } from '../lib/constants';
import { haptic } from '../lib/native';

type Template = (typeof STUDIO_TEMPLATES)[number];

/** A few accents that sit well on every template, shown after the template's own. */
const ACCENTS = ['#F52B8C', '#1A1A1A', '#B0125E', '#E85D75', '#C8A27A', '#7C5CFF', '#2F7D6B', '#D4AF37'];

// Same proportions as the website gallery: a 390 x 750 page shown inside a smaller card.
const INNER_W = 390;
const INNER_H = 750;
const GAP = 14;

/** Card width that leaves room for the title above and the colours and button below. */
function fitCardWidth(embedded: boolean): number {
  const byWidth = Math.round(window.innerWidth * 0.62);
  const byHeight = Math.round(((window.innerHeight - (embedded ? 570 : 450)) * INNER_W) / INNER_H);
  return Math.max(150, Math.min(250, byWidth, byHeight));
}

/**
 * Template gallery, like the website designer: swipe through the templates, each shown on its
 * own example studio. Nothing changes on her page until she taps "Use this template".
 * Saves profiles.theme_preset and color_accent; a new template resets the custom background
 * and font, as the website does. Background colour and fonts stay on the website.
 */
export default function Design({ embedded = false }: { /** Shown inside the Studio tab: no back header, and the button sits above the tab bar. */ embedded?: boolean } = {}) {
  const navigate = useNavigate();
  const { data, refresh } = useProData();
  const m = data?.merchant;
  const currentTheme = m?.theme_preset ?? '';
  const startIdx = Math.max(0, STUDIO_TEMPLATES.findIndex((t) => t.themeId === currentTheme));
  const [idx, setIdx] = useState(startIdx);
  /** Accent picked for a template in this visit; a template without one shows its own. */
  const [accents, setAccents] = useState<Record<string, string>>(() => (m?.color_accent && currentTheme ? { [currentTheme]: m.color_accent } : {}));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [cardW, setCardW] = useState(() => fitCardWidth(embedded));
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onResize = () => setCardW(fitCardWidth(embedded));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const scale = cardW / INNER_W;
  const cardH = Math.round(INNER_H * scale);
  const step = cardW + GAP;

  // Open on her current template.
  useEffect(() => {
    strip.current?.scrollTo({ left: startIdx * step });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onScroll = () => {
    const el = strip.current;
    if (!el) return;
    const next = Math.max(0, Math.min(STUDIO_TEMPLATES.length - 1, Math.round(el.scrollLeft / step)));
    if (next !== idx) {
      setIdx(next);
      haptic('tap');
    }
  };

  const goTo = (i: number) => strip.current?.scrollTo({ left: i * step, behavior: 'smooth' });

  const tpl: Template = STUDIO_TEMPLATES[idx];
  const accentOf = (t: Template) => accents[t.themeId] ?? t.accentColor;
  const accent = accentOf(tpl);
  const isCurrent = tpl.themeId === currentTheme;
  const dirty = !isCurrent || accent.toLowerCase() !== (m?.color_accent ?? '').toLowerCase();
  const swatches = useMemo(() => [...new Set([tpl.accentColor, ...ACCENTS].map((c) => c.toUpperCase()))], [tpl]);

  if (!data || !m) return null;

  const save = async () => {
    if (saving || !dirty) return;
    setError('');
    if (data.mode === 'demo') {
      navigate('/studio?tab=design');
      return;
    }
    setSaving(true);
    try {
      const fields: Record<string, unknown> = { theme_preset: tpl.themeId, color_accent: accent };
      if (!isCurrent) {
        fields.color_background = null;
        fields.font_family = null;
      }
      const { error: e } = await updateProfile(data.profileId, fields);
      if (e) throw e;
      track('app_design_saved', { template: tpl.themeId, template_changed: !isCurrent });
      haptic('success');
      await refresh();
      // Straight to her own page, so she sees the result.
      navigate('/studio?tab=preview');
    } catch (err) {
      console.error('Saving the design failed:', err);
      setError('We could not save your design. Check your connection and try again.');
      setSaving(false);
    }
  };

  const sidePad = `calc(50vw - ${cardW / 2}px)`;

  return (
    <div className={embedded ? 'bg-[#F6F4F5] pt-3' : 'min-h-[100dvh] animate-screen-in bg-[#F6F4F5] pt-safe'}>
      <div className="px-4">
        {!embedded && (
          <>
            <button type="button" onClick={() => navigate('/studio?tab=design')} className="-ml-2 mt-2 inline-flex h-11 items-center gap-1.5 px-2 text-[15px] font-semibold text-gray-600">
              <ArrowLeft size={18} /> My Studio
            </button>
            <h1 className="mt-1 text-[26px] font-extrabold tracking-tight">Templates</h1>
          </>
        )}
        <p className="mt-1 text-[14px] text-gray-500">Swipe to browse. Your services, photos and prices stay the same.</p>
      </div>

      {/* Gallery: one example studio per template. The middle card is the one she is looking at. */}
      <div
        ref={strip}
        onScroll={onScroll}
        className="no-scrollbar mt-5 flex snap-x snap-mandatory overflow-x-auto pb-4 pt-1"
        style={{ gap: GAP, paddingLeft: sidePad, paddingRight: sidePad, scrollPaddingLeft: sidePad }}
        role="listbox"
        aria-label="Templates"
      >
        {STUDIO_TEMPLATES.map((t, i) => {
          const focused = i === idx;
          const near = Math.abs(i - idx) <= 1;
          const demo: Merchant = {
            ...((TEMPLATE_DEMOS[t.id] ?? m) as Merchant),
            theme_preset: t.themeId,
            color_accent: accentOf(t),
            color_background: undefined,
            font_family: undefined,
          };
          return (
            // A div, not a button: the example page inside has its own buttons, and a button cannot hold another one.
            <div
              key={t.id}
              role="option"
              tabIndex={0}
              aria-selected={focused}
              aria-label={`${t.name} template`}
              onClick={() => goTo(i)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(i); } }}
              className="relative shrink-0 cursor-pointer snap-start overflow-hidden rounded-[24px] bg-white text-left"
              style={{
                width: cardW,
                height: cardH,
                boxShadow: focused ? '0 24px 50px -18px rgba(26,26,26,0.38), 0 4px 14px rgba(26,26,26,0.08)' : '0 10px 26px -16px rgba(26,26,26,0.25)',
                transform: focused ? 'scale(1)' : 'scale(0.94)',
                opacity: focused ? 1 : 0.7,
                transition: 'transform 220ms ease, opacity 220ms ease, box-shadow 220ms ease',
              }}
            >
              {near ? (
                <div style={{ width: INNER_W, height: INNER_H, transform: `scale(${scale})`, transformOrigin: 'top left', pointerEvents: 'none', userSelect: 'none' }}>
                  <PublicStudioView merchant={demo} mode="preview" />
                </div>
              ) : (
                <span className="flex h-full w-full items-center justify-center text-[15px] font-semibold text-gray-300">{t.name}</span>
              )}
              {t.themeId === currentTheme && (
                <span className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[#1A1A1A] px-3 py-1.5 text-[11px] font-bold text-white shadow-lg">
                  <Check size={12} strokeWidth={3} /> Your template
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Name of the template in view + position */}
      <div className="px-4 text-center">
        <p className="text-[20px] font-extrabold tracking-tight">{tpl.name}</p>
        <div className="mt-2 flex justify-center gap-1.5" aria-hidden="true">
          {STUDIO_TEMPLATES.map((t, i) => (
            <span key={t.id} className="h-1.5 rounded-full transition-all" style={{ width: i === idx ? 18 : 6, backgroundColor: i === idx ? PINK : '#D9D4D7' }} />
          ))}
        </div>
      </div>

      <div className="mt-5 pb-36">
        <h2 className="px-4 text-[13px] font-bold uppercase tracking-wide text-gray-400">Accent colour</h2>
        <div className="no-scrollbar mt-2 flex items-center gap-3 overflow-x-auto px-4 py-1" role="radiogroup" aria-label="Accent colour">
          {swatches.map((c) => {
            const on = c === accent.toUpperCase();
            const light = c === '#FFFFFF' || c === '#FFE3F1';
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`Accent ${c}`}
                onClick={() => {
                  haptic('tap');
                  setAccents((a) => ({ ...a, [tpl.themeId]: c }));
                }}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 ${on ? 'ring-2 ring-[#F52B8C] ring-offset-2 ring-offset-[#F6F4F5]' : ''}`}
                style={{ backgroundColor: c }}
              >
                {on && <Check size={18} strokeWidth={3} style={{ color: light ? '#1A1A1A' : '#FFFFFF' }} />}
              </button>
            );
          })}
        </div>
        <p className="mt-3 px-4 text-[12.5px] leading-relaxed text-gray-400">Background colour and fonts are edited on getnelsy.com.</p>
      </div>

      <div
        className="fixed inset-x-0 z-30 border-t border-gray-100 bg-white px-4 pt-3"
        style={embedded ? { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 60px)', paddingBottom: 12 } : { bottom: 0, paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}
      >
        {error && <p className="mb-2 text-center text-[13px] font-medium text-[#B42318]" role="alert">{error}</p>}
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving || !dirty}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full text-[16px] font-bold text-white transition disabled:opacity-40"
          style={{ backgroundColor: PINK }}
        >
          {saving && <Loader2 className="animate-spin" size={18} />}
          {!dirty ? 'This is your template' : isCurrent ? 'Save colour' : `Use ${tpl.name}`}
        </button>
      </div>
    </div>
  );
}
