// ─────────────────────────────────────────────────────────────────────────────
// DEV-ONLY sandbox for client follow-ups (routed only when import.meta.env.DEV, see App.tsx).
//
//   /dev/followups               the Reviews tab with example (fictional) reviews
//   /dev/followups?tab=settings  the Settings page (open Client Follow-ups)
// ─────────────────────────────────────────────────────────────────────────────
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import Reviews from '@/pages/dashboard/Reviews';
import Settings from '@/pages/dashboard/Settings';
import { createDemoFollowupsApi } from '@/lib/followups';

export function FollowupsSandbox() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get('tab') === 'settings' ? 'settings' : 'reviews');
  const api = useMemo(() => createDemoFollowupsApi(), []);
  const profile = { id: 'demo', full_name: 'Maya Laurent', slug: 'studio-maya', subscription_status: 'active', plan: 'independent_monthly' };
  return (
    <DashboardLayout profile={profile} activeTab={tab} setActiveTab={setTab}>
      {tab === 'reviews' ? (
        <Reviews profile={profile} api={api} />
      ) : tab === 'settings' ? (
        // The real Settings page; saving fails quietly here (no account behind the sandbox).
        <Settings profile={{ ...profile, notification_preferences: { client_reminders: true } }} onNavigate={setTab} />
      ) : (
        <p className="p-8 text-sm text-gray-500">Sandbox: only Reviews and Settings are wired.</p>
      )}
    </DashboardLayout>
  );
}
