import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, X } from 'lucide-react';
import { track } from '@/lib/analytics';
import { CHECKLIST_ORDER, SETUP_CHANGED_EVENT, checklistStatus, saveSetupState } from '@/lib/setup';
import type { ChecklistItemId, SetupState } from '@/lib/setup';
import { PINK, pageUrl } from '../lib/constants';
import { copyText, haptic } from '../lib/native';
import type { ProSnapshot } from '../lib/types';

/** Setup progress for the signed-in pro, kept live when another screen saves a step. */
export function useSetupState(data: ProSnapshot | null): SetupState {
  const [setup, setSetup] = useState<SetupState>(data?.setup ?? {});
  // Merge, never replace: a reload that lands before a step's save finishes must not untick it.
  useEffect(() => { setSetup((s) => ({ ...s, ...(data?.setup ?? {}) })); }, [data?.setup]);
  useEffect(() => {
    const onChange = (e: Event) => setSetup((s) => ({ ...s, ...((e as CustomEvent<SetupState>).detail ?? {}) }));
    window.addEventListener(SETUP_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(SETUP_CHANGED_EVENT, onChange);
  }, []);
  return setup;
}

/** Saves the "link copied" step once. Safe to call on every copy. */
export function markLinkCopied(data: ProSnapshot, setup: SetupState) {
  if (data.mode === 'live' && !setup.link_copied_at) void saveSetupState(data.profileId, { link_copied_at: new Date().toISOString() });
}

export function setupDone(data: ProSnapshot, setup: SetupState) {
  return checklistStatus({
    servicesCount: data.services.length,
    hoursRows: data.hoursRows,
    setup,
    stripeReady: data.stripeConnected,
    profile: { bio: data.merchant.bio, logo_url: data.avatarUrl },
  });
}

/** True while the Home card should show: live account, steps left, not hidden by her. */
export function showSetupChecklist(data: ProSnapshot, setup: SetupState) {
  if (data.mode !== 'live' || setup.checklist_dismissed_at) return false;
  const done = setupDone(data, setup);
  return CHECKLIST_ORDER.some((id) => !done[id]);
}

/**
 * "Set up your page": the five first steps of a new account, each one opening the screen that
 * does it, with a progress bar. Same steps and the same saved progress as the website's
 * Getting started list (src/lib/setup.ts).
 */
export function SetupChecklist({ data, setup }: { data: ProSnapshot; setup: SetupState }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const done = setupDone(data, setup);
  const doneCount = CHECKLIST_ORDER.filter((id) => done[id]).length;
  const next = CHECKLIST_ORDER.find((id) => !done[id]);
  const link = pageUrl(data.slug);

  const copyLink = async () => {
    if (await copyText(`https://${link}`)) {
      haptic('success');
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
      markLinkCopied(data, setup);
    }
  };

  const steps: Record<ChecklistItemId, { title: string; hint: string; cta: string; run: () => void }> = {
    services: { title: 'Add your first service', hint: 'Name, price and duration. Clients book from your services.', cta: 'Add', run: () => navigate('/studio/service/new') },
    hours: { title: 'Set your opening hours', hint: 'Clients can only book inside your hours.', cta: 'Set', run: () => navigate('/settings/hours') },
    profile: { title: 'Add your photo and bio', hint: 'Clients check who you are before booking someone new.', cta: 'Add', run: () => navigate('/studio?edit=profile') },
    payments: {
      title: 'Get paid online',
      hint: "Take deposits so clients don't skip. Money goes straight to your bank, 0% Nelsy commission.",
      cta: 'Connect',
      run: () => navigate('/stripe-setup', { state: { from: '/home', fromLabel: 'Home' } }),
    },
    link: { title: 'Put your link in your bio', hint: copied ? 'Link copied. Paste it in Instagram or TikTok.' : link, cta: copied ? 'Copied' : 'Copy', run: () => void copyLink() },
  };

  const dismiss = () => {
    track('getting_started_dismissed', { done: doneCount, source: 'app' });
    void saveSetupState(data.profileId, { checklist_dismissed_at: new Date().toISOString() });
  };

  return (
    <section aria-label="Set up your page" className="m-card mx-5 mt-6 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[20px] font-bold leading-snug tracking-tight">Set up your page</p>
          <p className="mt-0.5 text-[15px] text-gray-500">{doneCount} of {CHECKLIST_ORDER.length} done · a few minutes</p>
        </div>
        <button type="button" onClick={dismiss} aria-label="Hide setup steps" className="-mr-2 -mt-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-400 active:bg-gray-100">
          <X size={18} />
        </button>
      </div>
      <div
        className="mt-3.5 h-2 overflow-hidden rounded-full bg-[#FFE0EF]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={CHECKLIST_ORDER.length}
        aria-valuenow={doneCount}
      >
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(doneCount / CHECKLIST_ORDER.length) * 100}%`, backgroundColor: PINK }} />
      </div>

      <ul className="mt-2 divide-y divide-gray-100">
        {CHECKLIST_ORDER.map((id) => {
          const step = steps[id];
          if (done[id]) {
            return (
              <li key={id} className="flex min-h-[52px] items-center gap-3 py-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#11733F] text-white">
                  <Check size={15} strokeWidth={3} />
                </span>
                <span className="text-[16px] font-medium text-gray-400 line-through decoration-gray-300">{step.title}</span>
              </li>
            );
          }
          const isNext = id === next;
          return (
            <li key={id}>
              <button type="button" onClick={step.run} className="flex min-h-[68px] w-full items-center gap-3 py-3 text-left active:opacity-70">
                <span className={`h-7 w-7 shrink-0 rounded-full border-2 ${isNext ? 'border-[#F52B8C]' : 'border-gray-300'}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-semibold leading-snug text-[#1A1A1A]">{step.title}</span>
                  <span className={`mt-0.5 block text-[14px] leading-snug text-gray-500 ${isNext ? '' : 'truncate'}`}>{step.hint}</span>
                </span>
                {isNext ? (
                  <span className="flex h-10 shrink-0 items-center rounded-full px-4 text-[15px] font-bold text-white" style={{ backgroundColor: PINK }}>
                    {step.cta}
                  </span>
                ) : (
                  <ChevronRight size={20} className="shrink-0 text-gray-300" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
