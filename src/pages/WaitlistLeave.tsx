import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { getWaitlistEntry, leaveWaitlist, waitlistRangeLabel } from '@/lib/followups';
import type { WaitlistLinkEntry } from '@/lib/followups';

/**
 * /waitlist/:token. The "Leave the waitlist" link of the "A spot opened" email.
 * Opening the page changes nothing (link scanners prefetch links); the button does.
 */
export default function WaitlistLeave() {
  const { token = '' } = useParams<{ token: string }>();
  const [entry, setEntry] = useState<WaitlistLinkEntry | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'left' | 'not_found' | 'error'>('loading');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    void getWaitlistEntry(token).then((res) => {
      if (!alive) return;
      if (res === 'not_found' || res === 'error') setState(res);
      else { setEntry(res); setState('ready'); }
    });
    return () => { alive = false; };
  }, [token]);

  const leave = async () => {
    setBusy(true);
    const res = await leaveWaitlist(token);
    setBusy(false);
    setState(res === 'ok' ? 'left' : res);
  };

  const shell = (children: ReactNode) => (
    <div className="min-h-dvh bg-[#fbf8fa] flex items-start sm:items-center justify-center px-4 py-8 font-sans">
      <div className="w-full max-w-[440px] bg-white rounded-3xl border border-gray-100 shadow-[0_12px_40px_rgba(0,0,0,0.06)] p-5 sm:p-8">
        {children}
      </div>
    </div>
  );

  if (state === 'loading') {
    return shell(<div className="flex justify-center py-16" role="status" aria-label="Loading"><Loader2 className="h-7 w-7 animate-spin text-[#F52B8C]" /></div>);
  }
  if (state === 'left') {
    return shell(
      <div className="py-4 text-center">
        <CheckCircle2 className="mx-auto h-9 w-9 text-green-600" strokeWidth={1.6} />
        <h1 className="mt-4 text-xl font-bold text-[#1A1A1A]">You left the waitlist</h1>
        <p className="mt-2 text-sm text-gray-600">You will not get more emails about openings{entry ? ` with ${entry.studio}` : ''}.</p>
        {entry?.slug && (
          <a href={`/${entry.slug}`} className="mt-6 inline-flex h-11 items-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-[#1A1A1A]">
            Go to {entry.studio}&rsquo;s page
          </a>
        )}
      </div>,
    );
  }
  if (state !== 'ready' || !entry) {
    return shell(
      <div className="py-6 text-center">
        <XCircle className="mx-auto h-9 w-9 text-gray-300" strokeWidth={1.6} />
        <h1 className="mt-4 text-xl font-bold text-[#1A1A1A]">
          {state === 'not_found' ? 'You are not on this waitlist' : 'Something went wrong'}
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          {state === 'not_found' ? 'You already left it, or the dates have passed.' : 'Check your connection and reload this page.'}
        </p>
      </div>,
    );
  }
  return shell(
    <div>
      <p className="text-sm font-semibold text-[#F52B8C]">{entry.studio}</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#1A1A1A]">Leave the waitlist?</h1>
      <div className="mt-5 rounded-2xl bg-gray-50 px-4 py-3 text-sm text-gray-700">
        {entry.service && <p><span className="text-gray-500">Service:</span> <span className="font-semibold">{entry.service}</span></p>}
        <p className="mt-1"><span className="text-gray-500">Days:</span> <span className="font-semibold">{waitlistRangeLabel(entry.date_from, entry.date_to)}</span></p>
      </div>
      <button
        type="button"
        onClick={() => void leave()}
        disabled={busy}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#1A1A1A] text-[15px] font-bold text-white disabled:opacity-60"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Leave the waitlist
      </button>
      {entry.slug && (
        <a href={`/${entry.slug}`} className="mt-2 flex h-11 w-full items-center justify-center text-sm font-semibold text-gray-600">
          Stay on it
        </a>
      )}
    </div>,
  );
}
