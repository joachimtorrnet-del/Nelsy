import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Calendar from '@/pages/dashboard/Calendar';
import { agendaApi } from '@/lib/agendaApi';
import { createDemoAgendaApi } from '@/lib/agendaDemo';
import { createDemoFollowupsApi, followupsApi } from '@/lib/followups';
import { useProData } from '../hooks/useProData';
import { TimezoneBanner } from '../components/TimezoneBanner';
import { DemoBanner } from '../components/ui';

/**
 * The Bookings tab is the same agenda as the website dashboard (day, week and list views,
 * add a booking, block time, reschedule, cancel, no-show, notes), so the pro never has to
 * leave the app to manage an appointment. Demo mode runs on an in-memory agenda.
 */
export default function Bookings() {
  const { data, refresh } = useProData();
  const navigate = useNavigate();
  const demo = data?.mode === 'demo';
  const timezone = data?.timezone ?? 'Europe/Paris';
  const api = useMemo(() => (demo ? createDemoAgendaApi({ timezone }) : agendaApi), [demo, timezone]);
  const followups = useMemo(() => (demo ? createDemoFollowupsApi() : followupsApi), [demo]);
  const profile = useMemo(
    () => (data ? { id: data.profileId, full_name: data.fullName, slug: data.slug, timezone: data.timezone, business_currency: data.currency } : null),
    [data],
  );

  if (!data) return null;

  return (
    // --agenda-top keeps the sticky agenda header below the status bar / notch.
    <div className="app-agenda min-h-[calc(100dvh-60px)] bg-white" style={{ ['--agenda-top' as string]: 'env(safe-area-inset-top, 0px)' }}>
      {demo && <div className="pt-2"><DemoBanner /></div>}
      <TimezoneBanner />
      <Calendar
        profile={profile}
        api={api}
        followups={followups}
        onDataChanged={demo ? undefined : () => void refresh()}
        onViewClient={demo ? null : (b) => navigate(`/customers?q=${encodeURIComponent(b.clientName)}`, { state: { from: '/bookings', fromLabel: 'Bookings' } })}
      />
    </div>
  );
}
