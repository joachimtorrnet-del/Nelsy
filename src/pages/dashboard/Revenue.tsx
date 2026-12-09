import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, Clock, ArrowDownToLine, AlertCircle, CheckCircle,
  Loader2, RefreshCw, ChevronDown, ExternalLink,
  ArrowUpRight, ArrowDownLeft, RotateCcw, Banknote, Download,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { formatAmount } from '@/lib/stripe-countries';
import CollectedSummary from '../../components/dashboard/CollectedSummary';
import PayoutCelebration from '../../components/dashboard/PayoutCelebration';
// In the iPhone app only (a no-op on the website): Apple's rating prompt after a payout.
import { maybeAskForReview } from '../../mobile/lib/review';

// ── Types ─────────────────────────────────────────────────────────────────────

interface BalanceEntry {
  amount: number;      // Stripe smallest unit
  currency: string;
}

interface StripeBalance {
  connected: boolean;
  onboarding_incomplete?: boolean;
  charges_enabled?: boolean;
  payouts_enabled?: boolean;
  pending: BalanceEntry[];
  available: BalanceEntry[];
  default_currency?: string;
  payout_schedule?: { interval: string; weekly_anchor?: string; monthly_anchor?: number };
}

interface StripeTransaction {
  id: string;
  type: string;
  amount: number;      // smallest unit
  fee: number;
  net: number;
  currency: string;
  status: string;
  description: string | null;
  created: number;     // unix
  available_on: number;
  source: string | null;
  /** What was paid for, when the server could tell: the booked service or the product sold. */
  item?: { name: string; kind: 'booking' | 'product' } | null;
}

interface Payout {
  id: string;
  stripe_payout_id: string;
  amount: number;
  currency: string;
  status: string;
  estimated_arrival: string | null;
  paid_at: string | null;
  failure_message: string | null;
  created_at: string;
}

type TabId = 'overview' | 'transactions' | 'payouts';

// ── Helpers ───────────────────────────────────────────────────────────────────

const ZERO_DECIMAL = new Set(['jpy', 'krw']);

function stripeToMajor(amount: number, currency: string): number {
  return ZERO_DECIMAL.has(currency.toLowerCase()) ? amount : amount / 100;
}

function fmt(amount: number, currency: string): string {
  return formatAmount(stripeToMajor(amount, currency), currency);
}

function fmtMajor(amount: number, currency: string): string {
  return formatAmount(amount, currency);
}

function fmtDate(unix: number): string {
  return new Date(unix * 1000).toLocaleDateString('en-US', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function fmtDateStr(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function txIcon(type: string) {
  if (type === 'payment' || type === 'charge') return <ArrowDownLeft className="w-4 h-4 text-emerald-500" />;
  if (type === 'payout') return <ArrowUpRight className="w-4 h-4 text-blue-500" />;
  if (type === 'refund' || type === 'payment_refund') return <RotateCcw className="w-4 h-4 text-amber-500" />;
  return <ArrowDownLeft className="w-4 h-4 text-gray-400" />;
}

function txLabel(type: string): string {
  const labels: Record<string, string> = {
    payment: 'Payment received',
    charge: 'Payment received',
    payout: 'Bank payout',
    refund: 'Refund',
    payment_refund: 'Refund',
    transfer: 'Transfer',
  };
  return labels[type] ?? type;
}

// ── CSV export ────────────────────────────────────────────────────────────────

function exportTransactionsCSV(transactions: StripeTransaction[]) {
  const headers = ['Date', 'Type', 'Description', 'Amount', 'Fee', 'Net', 'Currency', 'Status'];
  const rows = transactions.map((tx) => [
    new Date(tx.created * 1000).toISOString().slice(0, 10),
    tx.type,
    tx.description ?? '',
    (ZERO_DECIMAL.has(tx.currency) ? tx.amount : tx.amount / 100).toFixed(2),
    (ZERO_DECIMAL.has(tx.currency) ? tx.fee : tx.fee / 100).toFixed(2),
    (ZERO_DECIMAL.has(tx.currency) ? tx.net : tx.net / 100).toFixed(2),
    tx.currency.toUpperCase(),
    tx.status,
  ]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nelsy-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Transaction summary (gross / fees / net) per currency ─────────────────────

interface TxSummary { gross: number; fees: number; net: number; refunds: number }

function summarizeTransactions(txs: StripeTransaction[]): Record<string, TxSummary> {
  const result: Record<string, TxSummary> = {};
  for (const tx of txs) {
    const c = tx.currency.toLowerCase();
    if (!result[c]) result[c] = { gross: 0, fees: 0, net: 0, refunds: 0 };
    if (tx.type === 'payment' || tx.type === 'charge') {
      result[c].gross += tx.amount;
      result[c].fees += tx.fee;
      result[c].net += tx.net;
    } else if (tx.type === 'refund' || tx.type === 'payment_refund') {
      result[c].refunds += Math.abs(tx.amount);
    }
  }
  return result;
}

function payoutStatusBadge(status: string) {
  const map: Record<string, { label: string; cls: string }> = {
    pending: { label: 'Pending', cls: 'bg-amber-100 text-amber-700' },
    in_transit: { label: 'In transit', cls: 'bg-blue-100 text-blue-700' },
    paid: { label: 'Paid', cls: 'bg-emerald-100 text-emerald-700' },
    failed: { label: 'Failed', cls: 'bg-red-100 text-red-700' },
    canceled: { label: 'Canceled', cls: 'bg-gray-100 text-gray-500' },
  };
  const s = map[status] ?? { label: status, cls: 'bg-gray-100 text-gray-500' };
  return (
    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${s.cls}`}>{s.label}</span>
  );
}

// ── Cash-out confirmation modal ───────────────────────────────────────────────

interface CashOutModalProps {
  currency: string;
  amount: number; // Stripe smallest unit
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}

function CashOutModal({ currency, amount, onConfirm, onCancel, loading }: CashOutModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 px-4">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
            <Banknote className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Confirm withdrawal</h3>
            <p className="text-xs text-gray-500">Payout to your bank account</p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-2xl p-4 mb-5 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Available amount</span>
            <span className="font-bold text-gray-900">{fmt(amount, currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Nelsy fee</span>
            <span className="font-semibold text-emerald-600">0%</span>
          </div>
          <div className="border-t border-gray-200 pt-2 flex justify-between">
            <span className="font-semibold text-gray-700">You will receive</span>
            <span className="font-black text-gray-900">{fmt(amount, currency)}</span>
          </div>
        </div>

        <p className="text-xs text-gray-400 mb-5 leading-relaxed">
          The payout starts immediately. It usually reaches your bank account within
          1 to 4 business days, depending on your country and bank.
          Arrival dates are not guaranteed.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-3 rounded-xl bg-[#F52B8C] hover:bg-[#E0167A] text-white text-sm font-bold disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {loading ? 'Sending...' : 'Confirm'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface RevenueProps {
  /** The pro's own currency (profiles.business_currency), for the "collected" summary. */
  currency?: string | null;
  /** The app opens the Stripe setup in the browser instead of following the dashboard link. */
  onSetupPayments?: () => void;
  /** How the app hands an outside address to the phone's browser (see openExternalAfterWait in src/mobile/lib/native.ts). */
  openInBrowser?: (url: string) => void;
}

export default function Revenue({ onSetupPayments, openInBrowser, currency }: RevenueProps = {}) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [balance, setBalance] = useState<StripeBalance | null>(null);
  // Her own currency when the caller knows it, else the currency of her Stripe balance
  const summaryCurrency = (currency ?? balance?.available[0]?.currency ?? balance?.pending[0]?.currency ?? 'EUR').toUpperCase();
  const [balanceLoading, setBalanceLoading] = useState(true);
  const [balanceError, setBalanceError] = useState<string | null>(null);

  const [transactions, setTransactions] = useState<StripeTransaction[]>([]);
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);
  const [txHasMore, setTxHasMore] = useState(false);
  const [txLastId, setTxLastId] = useState<string | null>(null);

  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [payoutsLoading, setPayoutsLoading] = useState(false);
  const [payoutsError, setPayoutsError] = useState<string | null>(null);

  // Cash-out flow
  const [cashOutCurrency, setCashOutCurrency] = useState<string | null>(null);
  const [cashOutRequestId, setCashOutRequestId] = useState<string | null>(null);
  const [showCashOutModal, setShowCashOutModal] = useState(false);
  const [cashOutLoading, setCashOutLoading] = useState(false);
  const [cashOutResult, setCashOutResult] = useState<{ success: boolean; message: string } | null>(null);
  /** The payout that just started: shows the full-screen celebration. */
  const [celebration, setCelebration] = useState<{ amount: number; currency: string } | null>(null);

  const fetchBalance = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) { setBalanceLoading(false); return; }
    setBalanceLoading(true);
    setBalanceError(null);
    try {
      const { data, error } = await supabase.functions.invoke('get-stripe-balance');
      if (error) throw new Error(error.message);
      setBalance(data as StripeBalance);
    } catch (e) {
      setBalanceError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setBalanceLoading(false);
    }
  }, []);

  const fetchTransactions = useCallback(async (append = false) => {
    if (!isSupabaseConfigured || !supabase) return;
    setTxLoading(true);
    setTxError(null);
    try {
      const body: Record<string, unknown> = { type: 'all', limit: 25 };
      if (append && txLastId) body.starting_after = txLastId;
      const { data, error } = await supabase.functions.invoke('get-stripe-transactions', { body });
      if (error) throw new Error(error.message);
      const result = data as { transactions: StripeTransaction[]; has_more: boolean; last_id: string | null };
      setTransactions((prev) => append ? [...prev, ...result.transactions] : result.transactions);
      setTxHasMore(result.has_more);
      setTxLastId(result.last_id);
    } catch (e) {
      setTxError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setTxLoading(false);
    }
  }, [txLastId]);

  const fetchPayouts = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setPayoutsLoading(true);
    setPayoutsError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data, error } = await supabase
        .from('payouts')
        .select('*')
        .eq('profile_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      setPayouts((data ?? []) as Payout[]);
    } catch (e) {
      setPayoutsError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setPayoutsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBalance();
  }, [fetchBalance]);

  useEffect(() => {
    if (activeTab === 'transactions' && transactions.length === 0) void fetchTransactions();
    if (activeTab === 'payouts') void fetchPayouts();
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCashOut = (currency: string) => {
    setCashOutCurrency(currency);
    // Generate a stable request_id for this UI action: prevents double-submit
    setCashOutRequestId(crypto.randomUUID());
    setCashOutResult(null);
    setShowCashOutModal(true);
  };

  const handleCashOutConfirm = async () => {
    if (!cashOutCurrency || !supabase) return;
    setCashOutLoading(true);
    // The amount she is cashing out, read before the balance refreshes to zero
    const paidOut = balance?.available.find((e) => e.currency === cashOutCurrency)?.amount ?? 0;
    try {
      const { data, error } = await supabase.functions.invoke('create-payout', {
        body: { currency: cashOutCurrency, request_id: cashOutRequestId },
      });
      if (error) {
        const msg = (data as { error?: string })?.error ?? error.message;
        throw new Error(msg);
      }
      setShowCashOutModal(false);
      setCashOutResult({ success: true, message: 'Payout started. It should reach your bank within 1 to 4 business days.' });
      if (paidOut > 0) setCelebration({ amount: paidOut, currency: cashOutCurrency });
      // Refresh balance and payouts
      await fetchBalance();
      void fetchPayouts();
    } catch (e) {
      setShowCashOutModal(false);
      setCashOutResult({ success: false, message: e instanceof Error ? e.message : 'Unknown error' });
    } finally {
      setCashOutLoading(false);
    }
  };

  // ── No Stripe account ──────────────────────────────────────────────────────

  if (!balanceLoading && balance && !balance.connected) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-black text-espresso mb-6">Income</h1>
        <CollectedSummary currency={summaryCurrency} />
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm text-center">
          <AlertCircle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-gray-900 mb-2">Take deposits online</h2>
          <p className="text-gray-500 text-sm mb-5">
            Connect Stripe so clients can pay a deposit or the full price when they book. Your online balance and payouts will show here.
          </p>
          {onSetupPayments ? (
            <button type="button" onClick={onSetupPayments} className="inline-flex px-5 py-2.5 rounded-xl bg-[#F52B8C] text-white text-sm font-bold hover:opacity-90 transition">
              Set up payments
            </button>
          ) : (
            <a href="/dashboard/stripe" className="inline-flex px-5 py-2.5 rounded-xl bg-[#F52B8C] text-white text-sm font-bold hover:opacity-90 transition">
              Set up payments
            </a>
          )}
        </div>
      </div>
    );
  }

  // ── Tabs ───────────────────────────────────────────────────────────────────

  const tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: 'Balance' },
    { id: 'transactions', label: 'History' },
    { id: 'payouts', label: 'Payouts' },
  ];

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black text-espresso">Income</h1>
        <button
          onClick={() => void fetchBalance()}
          className="p-2 rounded-xl hover:bg-gray-100 transition"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 text-gray-400 ${balanceLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <CollectedSummary currency={summaryCurrency} />

      {/* Cash-out result banner */}
      {cashOutResult && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-4 rounded-2xl px-4 py-3 text-sm font-medium flex items-center gap-2 ${
            cashOutResult.success
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {cashOutResult.success ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
          {cashOutResult.message}
          <button onClick={() => setCashOutResult(null)} className="ml-auto text-xs underline opacity-60">OK</button>
        </motion.div>
      )}

      {/* Tab nav */}
      <div className="flex gap-1 bg-gray-100 rounded-2xl p-1 mb-5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Overview tab ────────────────────────────────────────────────────── */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {balanceLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
            </div>
          )}

          {balanceError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
              {balanceError}
              <button onClick={() => void fetchBalance()} className="ml-2 underline">Try again</button>
            </div>
          )}

          {balance && !balanceLoading && (
            <>
              {/* Account status */}
              {(!balance.charges_enabled || !balance.payouts_enabled) && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span className="font-semibold text-amber-800">Action required on your Stripe account</span>
                  </div>
                  <ul className="text-amber-700 space-y-1 text-xs ml-6 list-disc">
                    {!balance.charges_enabled && <li>Card payments not enabled</li>}
                    {!balance.payouts_enabled && <li>Bank payouts not enabled: identity verification is in progress or required</li>}
                  </ul>
                </div>
              )}

              {/* Balance cards */}
              {balance.available.map((entry) => (
                <motion.div
                  key={`avail-${entry.currency}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">Available to withdraw</p>
                      <p className="text-3xl font-black text-gray-900">{fmt(entry.amount, entry.currency)}</p>
                    </div>
                    <div className="w-10 h-10 bg-emerald-100 rounded-2xl flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-emerald-600" />
                    </div>
                  </div>

                  {entry.amount > 0 && balance.payouts_enabled ? (
                    <button
                      onClick={() => handleCashOut(entry.currency)}
                      className="w-full py-3 rounded-2xl bg-[#F52B8C] hover:bg-[#E0167A] text-white font-bold text-sm hover:opacity-90 transition flex items-center justify-center gap-2"
                    >
                      <ArrowDownToLine className="w-4 h-4" />
                      Withdraw my funds
                    </button>
                  ) : (
                    <div className="w-full py-3 rounded-2xl bg-gray-100 text-gray-400 font-semibold text-sm text-center">
                      {!balance.payouts_enabled
                        ? 'Payouts not enabled. Finish setting up Stripe'
                        : 'No balance available'}
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Pending balance */}
              {balance.pending.filter((e) => e.amount > 0).map((entry) => (
                <div
                  key={`pend-${entry.currency}`}
                  className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">Pending availability</p>
                      <p className="text-2xl font-black text-gray-500">{fmt(entry.amount, entry.currency)}</p>
                    </div>
                    <div className="w-10 h-10 bg-amber-100 rounded-2xl flex items-center justify-center">
                      <Clock className="w-5 h-5 text-amber-600" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    Funds received and being processed by Stripe.
                    {balance.payout_schedule?.interval === 'daily' && ' Usually available within 1 to 2 business days.'}
                    {balance.payout_schedule?.interval === 'weekly' && ` Available every ${balance.payout_schedule.weekly_anchor}.`}
                    {!balance.payout_schedule && ' Timing depends on your Stripe payout schedule.'}
                  </p>
                </div>
              ))}

              {/* Empty state */}
              {balance.available.length === 0 && balance.pending.filter((e) => e.amount > 0).length === 0 && (
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm text-center">
                  <TrendingUp className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No balance yet. Payments you receive will appear here.</p>
                </div>
              )}

              {/* Sales summary from loaded transactions */}
              {transactions.length > 0 && (() => {
                const summary = summarizeTransactions(transactions);
                return Object.entries(summary).map(([c, s]) => (
                  <div key={`sum-${c}`} className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                      Activity summary · {c.toUpperCase()} <span className="text-gray-300 font-normal normal-case">(last {transactions.length} transactions loaded)</span>
                    </p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-400 text-xs mb-0.5">Gross sales</p>
                        <p className="font-bold text-gray-900">{fmt(s.gross, c)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-0.5">Processing fees</p>
                        <p className="font-bold text-gray-500">{fmt(s.fees, c)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-0.5">Refunds</p>
                        <p className="font-bold text-amber-600">{s.refunds > 0 ? `- ${fmt(s.refunds, c)}` : 'None'}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-0.5">Net received</p>
                        <p className="font-black text-gray-900">{fmt(s.net, c)}</p>
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-3">
                      Fees and net amounts from Stripe balance transactions: exact, not estimated.
                      Load more transactions in the History tab to extend the range.
                    </p>
                  </div>
                ));
              })()}

              {/* Disclaimer */}
              <p className="text-xs text-gray-400 text-center px-2">
                Live balances from Stripe. A payout may group multiple payments.
                Nelsy charges no withdrawal fee.
              </p>
            </>
          )}
        </div>
      )}

      {/* ── Transactions tab ─────────────────────────────────────────────────── */}
      {activeTab === 'transactions' && (
        <div className="space-y-3">
          {transactions.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={() => exportTransactionsCSV(transactions)}
                className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-700 transition px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
          )}
          {txLoading && transactions.length === 0 && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
            </div>
          )}

          {txError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
              {txError}
              <button onClick={() => void fetchTransactions()} className="ml-2 underline">Try again</button>
            </div>
          )}

          {transactions.length === 0 && !txLoading && !txError && (
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm text-center">
              <p className="text-gray-400 text-sm">No transactions yet.</p>
            </div>
          )}

          {transactions.map((tx) => (
            <div key={tx.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-50 rounded-xl flex items-center justify-center flex-shrink-0">
                {txIcon(tx.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{tx.item?.name ?? txLabel(tx.type)}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-400">
                  {tx.item && (
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${tx.item.kind === 'product' ? 'bg-[#FFF1E6] text-[#B4540A]' : 'bg-[#FFE9F3] text-[#C2186F]'}`}>
                      {tx.type === 'refund' || tx.type === 'payment_refund' ? 'Refund' : tx.item.kind === 'product' ? 'Digital product' : 'Booking'}
                    </span>
                  )}
                  {fmtDate(tx.created)}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className={`text-sm font-bold ${tx.net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {tx.net >= 0 ? '+' : ''}{fmt(tx.net, tx.currency)}
                </p>
                {tx.fee > 0 && (
                  <p className="text-[10px] text-gray-400">fee {fmt(tx.fee, tx.currency)}</p>
                )}
              </div>
            </div>
          ))}

          {txHasMore && (
            <button
              onClick={() => void fetchTransactions(true)}
              disabled={txLoading}
              className="w-full py-3 rounded-2xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {txLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronDown className="w-4 h-4" />}
              Load more
            </button>
          )}

          <p className="text-xs text-gray-400 text-center">
            Data comes directly from Stripe: actual fees and net amounts.
          </p>
        </div>
      )}

      {/* ── Payouts tab ──────────────────────────────────────────────────────── */}
      {activeTab === 'payouts' && (
        <div className="space-y-3">
          {payoutsLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
            </div>
          )}

          {payoutsError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
              {payoutsError}
            </div>
          )}

          {payouts.length === 0 && !payoutsLoading && !payoutsError && (
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm text-center">
              <Banknote className="w-8 h-8 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No payouts yet.</p>
            </div>
          )}

          {payouts.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-bold text-gray-900">{fmtMajor(p.amount, p.currency)}</p>
                  <p className="text-xs text-gray-400">{fmtDateStr(p.created_at)}</p>
                </div>
                {payoutStatusBadge(p.status)}
              </div>

              {p.status === 'paid' && p.paid_at && (
                <p className="text-xs text-emerald-600">Paid on {fmtDateStr(p.paid_at)}</p>
              )}
              {(p.status === 'pending' || p.status === 'in_transit') && p.estimated_arrival && (
                <p className="text-xs text-gray-400">Estimated arrival around {fmtDateStr(p.estimated_arrival)} (not guaranteed)</p>
              )}
              {p.status === 'failed' && p.failure_message && (
                <p className="text-xs text-red-600 mt-1">{p.failure_message}</p>
              )}

              <p className="text-[10px] text-gray-300 mt-1 font-mono">{p.stripe_payout_id}</p>
            </div>
          ))}

          <p className="text-xs text-gray-400 text-center px-2">
            A payout may group several payments. The arrival date is a Stripe estimate.
          </p>
        </div>
      )}

      {/* Cash-out modal */}
      <AnimatePresence>
        {showCashOutModal && cashOutCurrency && balance && (
          <CashOutModal
            currency={cashOutCurrency}
            amount={balance.available.find((e) => e.currency === cashOutCurrency)?.amount ?? 0}
            onConfirm={() => void handleCashOutConfirm()}
            onCancel={() => setShowCashOutModal(false)}
            loading={cashOutLoading}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {celebration && <PayoutCelebration value={celebration.amount} format={(v) => fmt(v, celebration.currency)} onClose={() => { setCelebration(null); void maybeAskForReview('payout'); }} />}
      </AnimatePresence>

      {/* Stripe dashboard link */}
      {balance?.connected && (
        <div className="mt-6 text-center">
          <button
            onClick={async () => {
              if (!supabase) return;
              try {
                const { data, error } = await supabase.functions.invoke('create-stripe-dashboard-link');
                if (error || !data?.url) throw new Error('Could not open the Stripe dashboard');
                if (openInBrowser) openInBrowser(data.url as string);
                else window.open(data.url as string, '_blank', 'noopener');
              } catch (e) {
                alert(e instanceof Error ? e.message : 'Something went wrong');
              }
            }}
            className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-gray-600 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            See full details on Stripe
          </button>
        </div>
      )}
    </div>
  );
}
