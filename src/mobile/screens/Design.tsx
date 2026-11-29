import { useEffect, useMemo, useState } from 'react';
import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { StudioPhonePreview } from '@/components/dashboard/StudioPhonePreview';
import { STUDIO_TEMPLATES } from '@/lib/templateDemos';
import { updateProfile } from '@/lib/supabase-queries';
import { track } from '@/lib/analytics';
import { useProData } from '../hooks/useProData';
import { DemoBanner } from '../components/ui';
import { PINK } from '../lib/constants';
import { haptic } from '../lib/native';

type Template = (typeof STUDIO_TEMPLATES)[number];

/** A few accents that sit well on every template, plus the template's own. */
const ACCENTS = ['#F52B8C', '#1A1A1A', '#B0125E', '#E85D75', '#C8A27A', '#7C5CFF', '#2F7D6B', '#D4AF37'];

/**
 * Pick a template and an accent colour for the public page, with a live preview of her own
 * page. Same fields as the website designer (profiles.theme_preset, color_accent); choosing a
 * template resets the custom background and font like the website does. Finer settings
 * (background colour, fonts) stay on the website.
 */
export default function Design() {
  const navigate = useNavigate();
  const { data, refresh } = useProData();
  const m = data?.merchant;
  const [theme, setTheme] = useState(m?.theme_preset ?? 'c_classic');
  const [accent, setAccent] = useState(m?.color_accent ?? PINK);
  const [templateChanged, setTemplateChanged] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [width, setWidth] = useState(() => Math.min(250, window.innerWidth - 120));

  useEffect(() => {
    const onResize = () => setWidth(Math.min(250, window.innerWidth - 120));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const preview = useMemo(() => {
    if (!m) return null;
    return {
      ...m,
      theme_preset: theme,
      color_accent: accent,
      // A new template starts from its own background and font, as on the website.
      color_background: templateChanged ? undefined : m.color_background,
      font_family: templateChanged ? undefined : m.font_family,
    };
  }, [m, theme, accent, templateChanged]);

  if (!data || !m || !preview) return null;

  const dirty = theme !== (m.theme_preset ?? 'c_classic') || accent.toLowerCase() !== (m.color_accent ?? PINK).toLowerCase();
  const accents = [...new Set([STUDIO_TEMPLATES.find((t) => t.themeId === theme)?.accentColor ?? PINK, ...ACCENTS].map((c) => c.toUpperCase()))];

  const pickTemplate = (t: Template) => {
    haptic('tap');
    setTheme(t.themeId);
    setAccent(t.accentColor);
    setTemplateChanged(t.themeId !== (m.theme_preset ?? 'c_classic'));
  };

  const save = async () => {
    if (saving || !dirty) return;
    setError('');
    if (data.mode === 'demo') {
      navigate('/studio?tab=design');
      return;
    }
    setSaving(true);
    try {
      const fields: Record<string, unknown> = { theme_preset: theme, color_accent: accent };
      if (templateChanged) {
        fields.color_background = null;
        fields.font_family = null;
      }
      const { error: e } = await updateProfile(data.profileId, fields);
      if (e) throw e;
      track('app_design_saved', { template: theme, template_changed: templateChanged });
      haptic('success');
      await refresh();
      navigate('/studio?tab=design');
    } catch (err) {
      console.error('Saving the design failed:', err);
      setError('We could not save your design. Check your connection and try again.');
      setSaving(false);
    }
  };

  // The preview scrolls, but its buttons and links do nothing.
  const block = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="min-h-[100dvh] animate-screen-in bg-[#F2F2F2] pt-safe">
      <div className="px-4">
        <button type="button" onClick={() => navigate('/studio?tab=design')} className="-ml-2 mt-2 inline-flex h-11 items-center gap-1.5 px-2 text-[15px] font-semibold text-gray-600">
          <ArrowLeft size={18} /> My Studio
        </button>
        <h1 className="mt-1 text-[26px] font-extrabold tracking-tight">Design</h1>
      </div>
      {data.mode === 'demo' && <div className="pt-3"><DemoBanner /></div>}

      {/* Only the top of the page shows, so the template and colour choices stay on screen. */}
      <div className="mt-4 flex max-h-[42dvh] justify-center overflow-hidden" onClickCapture={block}>
        <StudioPhonePreview merchant={preview} width={width} />
      </div>

      <div className="mt-5 rounded-t-3xl bg-white pb-36 pt-5">
        <h2 className="px-4 text-[13px] font-bold uppercase tracking-wide text-gray-400">Template</h2>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto px-4 pb-1" role="radiogroup" aria-label="Template">
          {STUDIO_TEMPLATES.map((t) => {
            const on = t.themeId === theme;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pickTemplate(t)}
                className={`flex h-11 shrink-0 items-center gap-2 rounded-full border-2 px-4 text-[14px] font-semibold transition ${on ? 'border-[#F52B8C] bg-[#FFF0F7] text-[#1A1A1A]' : 'border-gray-200 bg-white text-gray-600'}`}
              >
                <span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ backgroundColor: t.accentColor }} aria-hidden="true" />
                {t.name}
              </button>
            );
          })}
        </div>

        <h2 className="mt-5 px-4 text-[13px] font-bold uppercase tracking-wide text-gray-400">Accent colour</h2>
        <div className="no-scrollbar mt-2 flex items-center gap-3 overflow-x-auto px-4 pb-1" role="radiogroup" aria-label="Accent colour">
          {accents.map((c) => {
            const on = c === accent.toUpperCase();
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`Accent ${c}`}
                onClick={() => { haptic('tap'); setAccent(c); }}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 ${on ? 'ring-2 ring-[#F52B8C] ring-offset-2' : ''}`}
                style={{ backgroundColor: c }}
              >
                {on && <Check size={18} strokeWidth={3} style={{ color: c === '#FFFFFF' || c === '#FFE3F1' ? '#1A1A1A' : '#FFFFFF' }} />}
              </button>
            );
          })}
        </div>
        <p className="mt-4 px-4 text-[12.5px] leading-relaxed text-gray-400">Background colour and fonts are edited on getnelsy.com.</p>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-gray-100 bg-white px-4 pt-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}>
        {error && <p className="mb-2 text-center text-[13px] font-medium text-[#B42318]" role="alert">{error}</p>}
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving || !dirty}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full text-[16px] font-bold text-white transition disabled:opacity-40"
          style={{ backgroundColor: PINK }}
        >
          {saving && <Loader2 className="animate-spin" size={18} />}
          {dirty ? 'Save design' : 'Saved'}
        </button>
      </div>
    </div>
  );
}
