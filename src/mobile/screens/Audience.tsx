import { useEffect, useMemo, useState } from 'react';
import { Mail, Search, Users } from 'lucide-react';
import { hasFeature } from '@/lib/plans';
import { CONTACT_SOURCE_LABEL, consentState, getMyContacts } from '@/lib/contacts';
import type { Contact } from '@/lib/contacts';
import { useProData } from '../hooks/useProData';
import { BackHeader, DemoBanner, EmptyState, Spinner } from '../components/ui';
import { PlanGate } from '../components/PlanGate';
import { DEMO_CONTACTS } from '../lib/demo';
import { fmtShortDate } from '../lib/format';

const CONSENT: Record<ReturnType<typeof consentState>, { label: string; bg: string; fg: string }> = {
  subscribed: { label: 'Subscribed', bg: '#E3F7EC', fg: '#11733F' },
  unsubscribed: { label: 'Unsubscribed', bg: '#EEEEEE', fg: '#6B6B6B' },
  no_consent: { label: 'No marketing', bg: '#F5F5F5', fg: '#6B6B6B' },
};

/** Contacts list (read-only). Same table and Creator gate as the website Audience page. */
export default function Audience() {
  const { data } = useProData();
  const [live, setLive] = useState<Contact[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState('');
  const unlocked = !!data && hasFeature(data.plan, 'digital_products');
  const contacts = data?.mode === 'demo' ? DEMO_CONTACTS : live;

  useEffect(() => {
    if (!data || !unlocked || data.mode === 'demo') return;
    let alive = true;
    getMyContacts(data.profileId)
      .then((c) => alive && setLive(c))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [data, unlocked]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!contacts || !term) return contacts ?? [];
    return contacts.filter((c) => c.email.toLowerCase().includes(term) || (c.first_name ?? '').toLowerCase().includes(term));
  }, [contacts, q]);

  if (!data) return null;
  const subscribed = (contacts ?? []).filter((c) => consentState(c) === 'subscribed').length;

  return (
    <div className="pb-8">
      <BackHeader to="/settings" label="Settings" title="Audience" />
      <div className="h-3" />
      {data.mode === 'demo' && <DemoBanner />}

      {!unlocked ? (
        <PlanGate
          icon={<Users size={22} />}
          feature="Audience"
          what="Everyone who downloads a free resource or buys a product joins your contacts list, with their marketing consent."
        />
      ) : failed ? (
        <EmptyState icon={<Users size={24} />} title="We could not load your contacts" sub="Check your connection and try again." />
      ) : !contacts ? (
        <Spinner />
      ) : contacts.length === 0 ? (
        <EmptyState icon={<Users size={24} />} title="No contacts yet" sub="Share a free resource from your page to start your list." />
      ) : (
        <>
          <div className="mx-5 grid grid-cols-2 gap-4">
            <div className="m-card px-5 py-4">
              <p className="text-[15px] text-gray-500">Contacts</p>
              <p className="text-[28px] font-extrabold tracking-tight">{contacts.length}</p>
            </div>
            <div className="m-card px-5 py-4">
              <p className="text-[15px] text-gray-500">Subscribed</p>
              <p className="text-[28px] font-extrabold tracking-tight">{subscribed}</p>
            </div>
          </div>

          <label className="m-card mx-5 mt-5 flex h-12 items-center gap-2.5 !rounded-full px-5">
            <Search size={18} className="text-gray-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name or email"
              className="h-full min-w-0 flex-1 bg-transparent text-[17px] outline-none"
              type="search"
            />
          </label>

          <ul className="m-gutter mt-5 space-y-3">
            {filtered.map((c) => {
              const s = CONSENT[consentState(c)];
              return (
                <li key={c.id} className="m-card flex min-h-[84px] items-center gap-4 py-4 pl-5 pr-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFF0F7] text-[16px] font-bold text-[#F52B8C]">
                    {(c.first_name || c.email)[0].toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="m-row-title truncate">{c.first_name || c.email.split('@')[0]}</p>
                    <p className="m-row-sub truncate">{c.email}</p>
                    <p className="truncate text-[14px] text-gray-400">
                      {CONTACT_SOURCE_LABEL[c.source] ?? c.source} · {fmtShortDate(c.created_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none" style={{ backgroundColor: s.bg, color: s.fg }}>
                      {s.label}
                    </span>
                    <a href={`mailto:${c.email}`} aria-label={`Email ${c.email}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100">
                      <Mail size={15} />
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
          {filtered.length === 0 && <p className="mx-5 mt-5 text-center text-[15px] text-gray-500">No contact matches this search.</p>}
          <p className="mx-5 mt-5 text-center text-[13px] text-gray-400">Export your list as a CSV on getnelsy.com.</p>
        </>
      )}
    </div>
  );
}
