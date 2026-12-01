import { useEffect, useState } from 'react';
import { Coins } from 'lucide-react';
import { currencySymbol } from '@/lib/currency';
import { deviceCurrency, saveProfileCurrency } from '@/lib/region';

/**
 * For accounts created before the currency was saved at signup: their prices show in euros by
 * default. When the device is in a euro country the default is simply confirmed. Anywhere else
 * she is asked once, because prices she already typed are amounts in her own currency and
 * only she can say which one. Nothing changes without her click.
 */
export function CurrencyBanner({ profileCurrency }: { profileCurrency: string | null | undefined }) {
  const guess = deviceCurrency();
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const unset = !profileCurrency;

  useEffect(() => {
    if (unset && guess === 'EUR') void saveProfileCurrency('EUR');
  }, [unset, guess]);

  if (!unset || !guess || guess === 'EUR' || status === 'done') return null;

  const choose = async (code: string) => {
    setStatus('saving');
    const saved = await saveProfileCurrency(code);
    setStatus(saved ? 'done' : 'error');
    if (saved) setTimeout(() => window.location.reload(), 600);
  };

  return (
    <div className="mx-4 mt-4 lg:mx-8 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
      <Coins size={18} className="text-amber-600 shrink-0" aria-hidden />
      <p className="text-sm text-amber-900 flex-1">
        Your prices are shown in <strong>euros (€)</strong> on your page. Are they in <strong>{guess} ({currencySymbol(guess)})</strong>?
        The amounts stay the same, only the currency changes.
        {status === 'error' && <span className="block text-red-600 mt-1">Could not update. Please try again.</span>}
      </p>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => void choose(guess)} disabled={status === 'saving'}
          className="min-h-[44px] rounded-full bg-[#1A1A1A] px-4 text-sm font-semibold text-white disabled:opacity-60">
          {status === 'saving' ? 'Updating...' : `Use ${guess}`}
        </button>
        <button type="button" onClick={() => void choose('EUR')} disabled={status === 'saving'}
          className="min-h-[44px] rounded-full px-3 text-sm font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-60">
          Keep euros
        </button>
      </div>
    </div>
  );
}
