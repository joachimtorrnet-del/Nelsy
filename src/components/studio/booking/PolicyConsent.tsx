import { Check } from 'lucide-react';
import { cardStepCopy } from '@/lib/noShow';
import type { PublicPolicy } from '@/lib/noShow';

const FOCUS_RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--bk-ink)]';

interface Props {
  policy: PublicPolicy;
  agreed: boolean;
  onChange: (agreed: boolean) => void;
  /** She pressed the button without ticking the box. */
  showError: boolean;
}

/** The studio's cancellation policy, exactly as the server wrote it, and the required consent checkbox. */
export function PolicyConsent({ policy, agreed, onChange, showError }: Props) {
  const copy = cardStepCopy(policy.language);
  return (
    <div className="rounded-2xl border border-gray-200 p-4" lang={policy.language} data-testid="policy-consent">
      <p className="text-sm font-semibold text-gray-900">{copy.policyTitle}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-gray-700 break-words" id="bk-policy-text">{policy.policy_text}</p>
      <button
        type="button"
        role="checkbox"
        aria-checked={agreed}
        aria-describedby="bk-policy-text"
        aria-invalid={showError && !agreed}
        onClick={() => onChange(!agreed)}
        className={`mt-3 w-full flex items-start gap-3 text-left rounded-xl p-2 -mx-2 ${FOCUS_RING}`}
      >
        <span
          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border ${agreed ? '' : showError ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`}
          style={agreed ? { backgroundColor: 'var(--bk-fill)', borderColor: 'var(--bk-fill)', color: 'var(--bk-on-fill)' } : undefined}
          aria-hidden="true"
        >
          {agreed && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
        </span>
        <span className="flex-1 min-w-0 text-[13px] leading-snug text-gray-900">{policy.consent_text}</span>
      </button>
      {showError && !agreed && <p role="alert" className="mt-1.5 text-[13px] text-red-600">{copy.tickToContinue}</p>}
    </div>
  );
}
