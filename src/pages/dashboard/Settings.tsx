import { useState, useEffect } from 'react';
import { track } from '@/lib/analytics';
import { currencySymbol } from '@/lib/currency';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronRight, ChevronDown, LogOut, Edit2, Clock, AlertTriangle, X, Repeat } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { updateProfile } from '../../lib/supabase-queries';
import ImageUpload from '../../components/dashboard/ImageUpload';
import EditProfileModal from '../../components/dashboard/EditProfileModal';
import ChangePasswordModal from '../../components/dashboard/ChangePasswordModal';
import Toast from '../../components/dashboard/Toast';
import AvailabilitySection from '../../components/dashboard/AvailabilitySection';
import ClientFollowupsSection from '../../components/dashboard/ClientFollowupsSection';
import { useToast } from '../../hooks/useToast';
import { formatTrialEnd, openAddCard, useTrialCard } from '../../lib/trial';

export interface SettingsProfile {
  id?: string;
  full_name?: string;
  slug?: string;
  logo_url?: string;
  [key: string]: unknown;
}

// ── Cancellation: ask why first, answer with one concrete offer, then let her cancel ──────────
type CancelReasonKey = 'setup' | 'missing' | 'other_app' | 'price' | 'other';
const CANCEL_REASONS: { key: CancelReasonKey; label: string }[] = [
  { key: 'setup', label: 'I do not know how to set it up' },
  { key: 'missing', label: 'Something I need is missing' },
  { key: 'other_app', label: 'I prefer the app I already use' },
  { key: 'price', label: 'It is too expensive for me' },
  { key: 'other', label: 'Another reason' },
];
/** Free-text follow-up shown with the offer: what we most need to learn from each cancellation. */
const CANCEL_QUESTIONS: Record<CancelReasonKey, string | null> = {
  setup: 'What got in the way? (optional)',
  missing: 'What is missing for you? (optional)',
  other_app: 'Which app do you use, and what does it do better? (optional)',
  price: 'What price would feel fair to you? (optional)',
  other: 'Tell us more (optional)',
};
const mailto = (subject: string, body: string) => `mailto:hello@getnelsy.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const CANCEL_OFFERS: Record<CancelReasonKey, { title: string; text: string; cta: string; href: string }> = {
  setup: {
    title: 'We can set it up for you',
    text: 'Send us your services and prices (a photo of your price list is enough) and we will build your page for you, for free.',
    cta: 'Set up my page for me',
    href: mailto('Please set up my Nelsy page', 'Hi, here are my services and prices:\n\n'),
  },
  missing: {
    title: 'Tell us what is missing',
    text: 'Nelsy is new and we add what nail techs ask for. Tell us what you need and we will answer you personally.',
    cta: 'Tell Nelsy what I need',
    href: mailto('What I need in Nelsy', 'Hi, what I need is:\n\n'),
  },
  other_app: {
    title: 'We can move you over',
    text: 'Tell us which app you use. We will copy your services and prices into Nelsy so you can compare without redoing everything.',
    cta: 'Move my services for me',
    href: mailto('Move me to Nelsy', 'Hi, the app I use today is:\n\n'),
  },
  price: {
    title: 'Write to us before you go',
    text: 'Tell us what would make Nelsy worth it for you. We read every message and answer personally.',
    cta: 'Write to Nelsy',
    href: mailto('About the Nelsy price', 'Hi,\n\n'),
  },
  other: {
    title: 'Can we help first?',
    text: 'Tell us what went wrong. We read every message and answer personally.',
    cta: 'Write to Nelsy',
    href: mailto('Feedback before I cancel', 'Hi,\n\n'),
  },
};

export default function Settings({ profile: profileProp, onNavigate }: { profile?: SettingsProfile | null; onNavigate?: (tab: string) => void }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<SettingsProfile | null>(profileProp ?? null);
  const [saving, setSaving] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>('notifications');
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const { toast, showSuccess, showError, showInfo, hideToast } = useToast();

  // Every stored key is kept (the client follow-up keys too), so one save never drops another.
  const [notifications, setNotifications] = useState<Record<string, unknown> & {
    purchase_confirmations: boolean; new_bookings: boolean; reminders: boolean; client_reminders: boolean; lifecycle_emails: boolean;
  }>({
    purchase_confirmations: true,
    new_bookings: true,
    reminders: false,
    // Email reminder to clients 24h before each appointment (send-booking-reminders). On unless switched off.
    client_reminders: true,
    // Trial activation emails from Nelsy to the pro (send-lifecycle-emails). On unless switched off or unsubscribed.
    lifecycle_emails: true,
  });
  const [loadingPortal, setLoadingPortal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelReason, setCancelReason] = useState<CancelReasonKey | null>(null);
  const [cancelDetail, setCancelDetail] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState<{ periodEnd: number } | null>(null);
  const [addingCard, setAddingCard] = useState(false);
  const feeCur = currencySymbol((profile as { business_currency?: string | null } | null)?.business_currency ?? 'EUR');
  const isTrialing = (profile?.subscription_status as string | undefined) === 'trialing';
  const cancelOffer = CANCEL_OFFERS[cancelReason ?? 'other'];
  const trialCard = useTrialCard(profile?.subscription_status as string | undefined);

  // Sync from parent prop, or load independently if not provided
  useEffect(() => {
    if (profileProp) {
      setProfile(profileProp);
      if (profileProp.notification_preferences) {
        setNotifications((prev) => ({ ...prev, ...(profileProp.notification_preferences as Partial<typeof notifications>) }));
      }
    } else {
      void loadProfile();
    }
  }, [profileProp]);

  const loadProfile = async () => {
    if (!supabase) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (data) {
        setProfile(data as SettingsProfile);
        if (data.notification_preferences) {
          setNotifications((prev) => ({ ...prev, ...(data.notification_preferences as Partial<typeof notifications>) }));
        }
      }
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    if (type === 'error') showError(message);
    else if (type === 'info') showInfo(message);
    else showSuccess(message);
  };

  const handleAvatarUploaded = async (url: string) => {
    if (!profile?.id) return;
    setSaving(true);
    try {
      await updateProfile(profile.id as string, { logo_url: url });
      setProfile({ ...profile, logo_url: url });
      showToast('Avatar updated!');
    } catch { showToast('Failed to update avatar', 'error'); }
    finally { setSaving(false); }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    navigate('/login');
  };

  const toggleSection = (name: string) => {
    setOpenSection(openSection === name ? null : name);
  };

  const toggleNotification = async (key: keyof typeof notifications) => {
    if (!profile?.id) return;
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    try {
      await updateProfile(profile.id as string, { notification_preferences: updated });
    } catch {
      setNotifications(notifications); // rollback on failure
      showToast('Failed to save notification preference', 'error');
    }
  };

  /** Client follow-ups (rebooking, waitlist, reviews): same JSON, merged with the other keys. */
  const saveFollowupPref = async (key: string, value: boolean | number) => {
    if (!profile?.id) return;
    const before = notifications;
    const updated = { ...notifications, [key]: value };
    setNotifications(updated);
    try {
      await updateProfile(profile.id as string, { notification_preferences: updated });
    } catch {
      setNotifications(before);
      showToast('Failed to save this setting', 'error');
    }
  };

  const handleSubscription = async () => {
    if (!supabase || !profile?.id) return;
    setLoadingPortal(true);
    try {
      const status = profile.subscription_status as string | undefined;
      const hasActiveSub = status === 'active' || status === 'trialing' || status === 'past_due';

      if (hasActiveSub) {
        // Open billing portal to manage existing subscription
        const { data, error } = await supabase.functions.invoke('create-billing-portal', {
          body: { return_url: window.location.origin + '/dashboard' },
        });
        if (error || !data?.url) throw new Error(error?.message ?? 'No URL returned');
        window.location.href = data.url as string;
      } else {
        // No live plan: the trial screen starts the no-card trial, or sends to Checkout
        // (immediate payment) when this account already used its free trial.
        navigate('/onboarding?step=plan');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Une erreur est survenue';
      showToast(msg, 'error');
    } finally {
      setLoadingPortal(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!supabase) return;
    setCancelLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('cancel-subscription', {});
      if (error || !data?.success) throw new Error(error?.message ?? 'Failed to cancel');
      setCancelSuccess({ periodEnd: data.current_period_end as number });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not cancel subscription. Try again.';
      showToast(msg, 'error');
      setShowCancelModal(false);
    } finally {
      setCancelLoading(false);
    }
  };

  const handleAddCard = async () => {
    setAddingCard(true);
    try {
      await openAddCard();
    } catch {
      showToast('Could not open the card form. Please try again.', 'error');
      setAddingCard(false);
    }
  };

  const needsCard = !!trialCard && trialCard.status === 'trialing' && !trialCard.hasCard;
  // Trial without a card: open the Account section so "Add a card" is the first thing she sees there.
  useEffect(() => { if (needsCard) setOpenSection('account'); }, [needsCard]);

  const accountItems: { label: string; desc: string; action: () => void; danger?: boolean }[] = [
    ...(needsCard ? [{
      label: 'Add a card',
      desc: addingCard ? 'Redirecting…' : `Keep your page live after your free trial${trialCard?.trialEnd ? ` ends on ${formatTrialEnd(trialCard.trialEnd)}` : ''}`,
      action: () => void handleAddCard(),
    }] : []),
    { label: 'Edit Profile Details', desc: 'Update name, email, address', action: () => setShowEditProfile(true) },
    { label: 'Change Password', desc: 'Update your password', action: () => setShowChangePassword(true) },
    {
      label: (() => {
        const s = profile?.subscription_status as string | undefined;
        return (s === 'active' || s === 'trialing' || s === 'past_due') ? 'Manage subscription' : 'Subscribe to Nelsy';
      })(),
      desc: loadingPortal ? 'Redirecting…' : (() => {
        const s = profile?.subscription_status as string | undefined;
        return (s === 'active' || s === 'trialing' || s === 'past_due') ? 'Change plan or update payment'
          : (s === 'cancelled' || s === 'canceled') ? 'Reactivate your page' : 'Start your 14-day free trial';
      })(),
      action: () => void handleSubscription(),
    },
    { label: 'Stripe Payments', desc: 'Connected account, payouts, configuration', action: () => onNavigate ? onNavigate('stripe') : navigate('/onboarding-stripe') },
    { label: 'Income', desc: 'Balance, history, withdraw funds', action: () => onNavigate ? onNavigate('revenue') : navigate('/dashboard') },
    isTrialing
      ? { label: 'Cancel free trial', desc: 'You will not be charged', action: () => setShowCancelModal(true), danger: true }
      : { label: 'Cancel subscription', desc: 'End your Nelsy plan at period end', action: () => setShowCancelModal(true), danger: true },
  ];

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#F52B8C] border-t-transparent" />
      </div>
    );
  }

  const initials = (profile.full_name as string || 'N').charAt(0).toUpperCase();

  return (
    <div className="bg-white min-h-screen pb-24">
      <div className="px-4 pt-5 space-y-5">

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

        {/* Profile Card */}
        <div className="bg-gray-50 rounded-2xl p-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0 border-2 border-white shadow-sm">
              {profile.logo_url
                ? <img src={profile.logo_url as string} alt="avatar" className="w-full h-full object-cover" />
                : <span className="text-gray-600 font-bold text-xl">{initials}</span>
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900">{profile.full_name as string}</p>
              <p className="text-gray-400 text-sm">{profile.email as string}</p>
              <p className="text-[#F52B8C] text-xs mt-0.5">getnelsy.com/{profile.slug as string}</p>
            </div>
            <button
              onClick={() => setShowEditProfile(true)}
              className="p-2 text-gray-400 hover:text-gray-600 transition flex-shrink-0"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>

          {/* Avatar Upload */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs font-semibold text-gray-400 mb-3">Profile Photo</p>
            <ImageUpload
              currentImageUrl={profile.logo_url as string | null}
              onImageUploaded={handleAvatarUploaded}
              userId={profile.id as string}
              folder="avatars"
              maxSizeMB={5}
            />
            {saving && <p className="text-xs text-gray-400 text-center mt-2">Saving...</p>}
          </div>
        </div>

        {/* Availability Settings Accordion */}
        <div className="bg-gray-50 rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('availability')}
            className="w-full px-5 py-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                <Clock className="w-4 h-4 text-gray-600" />
              </div>
              <span className="font-semibold text-gray-900">My hours and booking rules</span>
            </div>
            <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${openSection === 'availability' ? 'rotate-180' : ''}`} />
          </button>

          {openSection === 'availability' && profile?.id && (
            <div className="px-5 pb-5 border-t border-gray-200 pt-4">
              <AvailabilitySection profileId={profile.id as string} />
            </div>
          )}
        </div>

        {/* Notification Settings Accordion */}
        <div className="bg-gray-50 rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('notifications')}
            className="w-full px-5 py-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                <Bell className="w-4 h-4 text-gray-600" />
              </div>
              <span className="font-semibold text-gray-900">Notification Settings</span>
            </div>
            <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${openSection === 'notifications' ? 'rotate-180' : ''}`} />
          </button>

          {openSection === 'notifications' && (
            <div className="px-5 pb-4 border-t border-gray-200 pt-4 space-y-4">
              {[
                { key: 'purchase_confirmations', label: 'New Bookings', desc: 'Receive a notification each time a client books' },
                { key: 'new_bookings', label: 'Booking Confirmations', desc: 'Notify when a client confirms their appointment' },
                { key: 'client_reminders', label: 'Client Reminders', desc: 'Email your clients a reminder 24 hours before each appointment' },
                { key: 'lifecycle_emails', label: 'Setup Tips from Nelsy', desc: 'Short emails during your free trial to help you set up your page' },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">{label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                  </div>
                  <button
                    onClick={() => void toggleNotification(key as keyof typeof notifications)}
                    className={`relative w-12 h-7 rounded-full transition-colors flex-shrink-0 mt-0.5 ${
                      notifications[key as keyof typeof notifications] ? 'bg-[#F52B8C]' : 'bg-gray-200'
                    }`}
                  >
                    <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all ${
                      notifications[key as keyof typeof notifications] ? 'left-6' : 'left-1'
                    }`} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Client follow-ups Accordion */}
        <div className="bg-gray-50 rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('followups')}
            className="w-full px-5 py-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                <Repeat className="w-4 h-4 text-gray-600" />
              </div>
              <span className="font-semibold text-gray-900">Client Follow-ups</span>
            </div>
            <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${openSection === 'followups' ? 'rotate-180' : ''}`} />
          </button>

          {openSection === 'followups' && (
            <div className="px-5 pb-4 border-t border-gray-200 pt-4">
              <ClientFollowupsSection
                prefs={notifications}
                onChange={(key, value) => void saveFollowupPref(key, value)}
                onOpenReviews={onNavigate ? () => onNavigate('reviews') : undefined}
              />
            </div>
          )}
        </div>

        {/* Account Settings Accordion */}
        <div className="bg-gray-50 rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('account')}
            className="w-full px-5 py-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-600 text-sm">⚙️</span>
              </div>
              <span className="font-semibold text-gray-900">Account Settings</span>
            </div>
            <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${openSection === 'account' ? 'rotate-180' : ''}`} />
          </button>

          {openSection === 'account' && (
            <div className="border-t border-gray-200">
              {accountItems.map((item, i) => (
                <button
                  key={i}
                  onClick={item.action}
                  className={`w-full px-5 py-3.5 flex items-center justify-between transition border-b border-gray-100 last:border-0 ${
                    item.danger ? 'hover:bg-red-50' : 'hover:bg-gray-100'
                  }`}
                >
                  <div className="text-left">
                    <p className={`text-sm font-semibold ${item.danger ? 'text-red-500' : 'text-gray-900'}`}>{item.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                  </div>
                  <ChevronRight className={`w-4 h-4 flex-shrink-0 ${item.danger ? 'text-red-300' : 'text-gray-400'}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pricing & Fees */}
        <div className="bg-gray-50 rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('pricing')}
            className="w-full px-5 py-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-600 text-sm">💎</span>
              </div>
              <span className="font-semibold text-gray-900">Pricing & Fees</span>
            </div>
            <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${openSection === 'pricing' ? 'rotate-180' : ''}`} />
          </button>

          {openSection === 'pricing' && (
            <div className="px-5 pb-5 border-t border-gray-200 pt-4 space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <p className="text-sm font-semibold text-green-900 mb-2">How it works</p>
                <ul className="text-sm text-green-800 space-y-1.5">
                  <li>✅ Your clients pay the exact price of your service</li>
                  <li>✅ You receive 100% minus payment fees (~2.9%)</li>
                  <li>✅ <strong>Zero Nelsy commission on your bookings</strong></li>
                  <li>✅ Just a monthly subscription for unlimited everything</li>
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-2">Example:</p>
                <div className="bg-white border border-gray-200 rounded-xl p-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Your client pays</span>
                    <span className="font-semibold text-gray-900">{feeCur}65.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Stripe fees (example: 2.9% + {feeCur}0.25)</span>
                    <span className="text-red-500 font-medium">−{feeCur}2.14</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Nelsy commission</span>
                    <span className="text-green-600 font-semibold">{feeCur}0.00 ✨</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 flex justify-between">
                    <span className="font-bold text-gray-900">You receive</span>
                    <span className="font-bold text-[#F52B8C]">{feeCur}62.86</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-400">
                Payment fees go to Stripe, the industry standard for secure payments, and depend on your country and the card used. Nelsy takes 0% commission: you only pay the monthly subscription.
              </p>
            </div>
          )}
        </div>

        {/* Legal */}
        <div className="bg-gray-50 rounded-2xl overflow-hidden">
          <a href="/terms" target="_blank" className="flex items-center justify-between px-5 py-4 border-b border-gray-200 hover:bg-gray-100 transition">
            <span className="text-sm font-semibold text-gray-900">Terms of Service</span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </a>
          <a href="/privacy" target="_blank" className="flex items-center justify-between px-5 py-4 hover:bg-gray-100 transition">
            <span className="text-sm font-semibold text-gray-900">Privacy Policy</span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </a>
        </div>

        {/* Log Out */}
        <button
          onClick={handleLogout}
          className="w-full py-4 border-2 border-gray-200 rounded-2xl flex items-center justify-center gap-2 text-gray-700 font-semibold hover:bg-gray-50 transition"
        >
          <LogOut className="w-5 h-5" />
          Log out
        </button>

        <p className="text-center text-xs text-gray-300 pb-2">Nelsy v1.0.0</p>
      </div>

      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        onSuccess={() => { loadProfile(); showToast('Profile updated!'); }}
        profile={profile}
      />

      <ChangePasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        onSuccess={() => showToast('Password changed!')}
      />

      {toast && <Toast type={toast.type} message={toast.message} onClose={hideToast} />}

      {/* Cancel Subscription Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            {cancelSuccess ? (
              <>
                <div className="text-center mb-4">
                  <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-2xl">✅</span>
                  </div>
                  <h2 className="text-lg font-bold text-gray-900">Subscription cancelled</h2>
                  <p className="text-sm text-gray-500 mt-2">
                    Your access remains active until{' '}
                    <strong>
                      {new Date(cancelSuccess.periodEnd * 1000).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'long', year: 'numeric',
                      })}
                    </strong>
                    . After that, your account will be deactivated.
                  </p>
                </div>
                <button
                  onClick={() => { setShowCancelModal(false); setCancelSuccess(null); }}
                  className="w-full py-3 bg-gray-900 text-white rounded-xl font-semibold text-sm"
                >
                  Close
                </button>
              </>
            ) : (
              <>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  </div>
                  <button onClick={() => { setShowCancelModal(false); setCancelReason(null); setCancelDetail(''); }} aria-label="Close" className="text-gray-400 hover:text-gray-600 p-1">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                {cancelReason === null ? (
                  <>
                    {/* Step 1: ask why, so we can help before she leaves (and learn from every cancellation) */}
                    <h2 className="text-lg font-bold text-gray-900 mb-1">Before you go, what is not working?</h2>
                    <p className="text-sm text-gray-500 mb-4">Pick one. We may be able to fix it today.</p>
                    <div className="space-y-2">
                      {CANCEL_REASONS.map((r) => (
                        <button
                          key={r.key}
                          onClick={() => { setCancelReason(r.key); track('cancel_reason_selected', { reason: r.key, trialing: isTrialing }); }}
                          className="w-full min-h-[48px] px-4 text-left border border-gray-200 text-gray-800 rounded-xl font-medium text-sm hover:border-[#F52B8C] hover:bg-pink-50 transition"
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    {/* Step 2: one concrete offer for that reason, then a clear way to cancel anyway */}
                    <h2 className="text-lg font-bold text-gray-900 mb-1">{cancelOffer.title}</h2>
                    <p className="text-sm text-gray-500 mb-5">{cancelOffer.text}</p>
                    {cancelReason && CANCEL_QUESTIONS[cancelReason] && (
                      <div className="mb-4">
                        <label htmlFor="cancel-detail" className="mb-1.5 block text-sm font-semibold text-gray-800">{CANCEL_QUESTIONS[cancelReason]}</label>
                        <textarea
                          id="cancel-detail"
                          value={cancelDetail}
                          onChange={(e) => setCancelDetail(e.target.value.slice(0, 500))}
                          rows={3}
                          className="w-full resize-none rounded-xl border border-gray-200 px-3.5 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:border-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-[#1A1A1A]"
                          placeholder="Your answer helps us improve Nelsy"
                        />
                      </div>
                    )}
                    <div className="space-y-2">
                      <a
                        href={cancelOffer.href}
                        onClick={() => { track('cancel_offer_accepted', { reason: cancelReason, trialing: isTrialing, ...(cancelDetail.trim() ? { detail: cancelDetail.trim() } : {}) }); setShowCancelModal(false); setCancelReason(null); setCancelDetail(''); }}
                        className="flex w-full min-h-[48px] items-center justify-center bg-[#F52B8C] text-white rounded-xl font-semibold text-sm hover:opacity-90 transition"
                      >
                        {cancelOffer.cta}
                      </a>
                      <button
                        onClick={() => { track('cancel_confirmed', { reason: cancelReason, trialing: isTrialing, ...(cancelDetail.trim() ? { detail: cancelDetail.trim() } : {}) }); void handleCancelSubscription(); }}
                        disabled={cancelLoading}
                        className="w-full min-h-[48px] border border-gray-300 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50 transition disabled:opacity-50"
                      >
                        {cancelLoading ? 'Cancelling...' : isTrialing ? 'Cancel my free trial' : 'Cancel my subscription'}
                      </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-3 text-center">
                      {isTrialing
                        ? 'If you cancel, you will not be charged. Your page stays live until the end of your free trial.'
                        : 'If you cancel, you keep full access until the end of your current billing period.'}
                    </p>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
