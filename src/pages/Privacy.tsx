import { Link } from 'react-router-dom';
import { LegalPage, Section, Bullets, Mail } from '@/components/legal/LegalPage';
import { LEGAL } from '@/lib/legal';

const A = 'text-[#F52B8C] hover:opacity-80';

const PROVIDERS: [string, string, string][] = [
  ['Supabase', 'Database, accounts and file storage', 'Ireland (EU)'],
  ['Vercel', 'Website hosting', 'United States and worldwide network'],
  ['Stripe', 'Subscriptions and your clients\' payments', 'United States and EU'],
  ['Resend', 'Sending emails (confirmations, reminders, account emails)', 'United States'],
  ['PostHog', 'Website and app usage analytics', 'EU'],
  ['Apple', 'App distribution and subscriptions bought in the iPhone app', 'United States'],
  ['Google Firebase', 'Push notifications in the app, if you allow them', 'United States'],
];

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="How Nelsy collects, uses and protects personal data on its website and iPhone app."
      canonical="/privacy"
    >
      <Section n={1} title="Who is responsible">
        <p>
          Nelsy ({LEGAL.website} and the Nelsy app for iPhone) is operated by {LEGAL.operator}, an {LEGAL.status}. For the
          data of professionals who use Nelsy and of visitors to our website, we are the controller. For the data of the
          clients who book with a professional on Nelsy, that professional is the controller and we process it on their
          behalf (see section 4).
        </p>
        <p>Contact for anything about your data: <Mail />.</p>
      </Section>

      <Section n={2} title="What we collect">
        <p><strong>If you are a professional using Nelsy:</strong></p>
        <Bullets
          items={[
            'Account details: name, email, password (stored encrypted), phone number, your page link.',
            'Business details: studio name, photos, services, prices, opening hours, products, time zone and currency.',
            'Your answers to the short questions at signup (for example how clients book you today).',
            'Subscription status from Stripe or Apple. We do not see or store your full card number.',
            'For online payments: your Stripe account status. Your identity and bank details are collected and kept by Stripe, not by us.',
            'Usage data: pages and screens you open and actions you take, to improve Nelsy.',
            'In the app, if you allow notifications: a device token to send them.',
          ]}
        />
        <p><strong>If you book or buy from a professional on Nelsy:</strong> your name, email, phone number if asked, the booking or order, any notes the professional adds, and payment status. Card payments are handled by Stripe.</p>
        <p><strong>If you visit our website:</strong> usage data such as pages viewed, approximate location from your IP address, device and browser type, and where you came from.</p>
      </Section>

      <Section n={3} title="Why we use it">
        <Bullets
          items={[
            'To provide the service: your account, your page, bookings, payments, reminders and receipts (contract).',
            'To bill your subscription and keep accounting records (contract and legal obligation).',
            'To send you emails about your account and trial, and short tips to set up your page; you can turn tips off in Settings or with the link in each email (legitimate interest).',
            'To understand how Nelsy is used and improve it (consent in Europe, legitimate interest elsewhere).',
            'To prevent fraud and keep Nelsy secure (legitimate interest).',
          ]}
        />
        <p>We do not sell personal data, and we do not share it for advertising across other companies&apos; sites.</p>
      </Section>

      <Section n={4} title="Clients' data held for professionals">
        <p>
          When a client books with a professional on Nelsy, we store the client's details only to provide the service to
          that professional. The professional decides how they are used. A client who wants to see, correct or delete their
          data can ask the professional directly, or write to us and we will pass the request on and help.
        </p>
      </Section>

      <Section n={5} title="Who we share it with">
        <p>We use these providers to run Nelsy. They process data for us under contract and only for that purpose.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="py-2 pr-4 font-semibold">Provider</th>
                <th className="py-2 pr-4 font-semibold">Purpose</th>
                <th className="py-2 font-semibold">Location</th>
              </tr>
            </thead>
            <tbody>
              {PROVIDERS.map(([name, purpose, where]) => (
                <tr key={name} className="border-b border-gray-100 align-top">
                  <td className="py-2 pr-4 font-medium text-[#1A1A1A]">{name}</td>
                  <td className="py-2 pr-4">{purpose}</td>
                  <td className="py-2">{where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Your page is public by design: what you publish on it (name, photos, services, prices) can be seen by anyone with
          the link. We may also disclose data if the law requires it.
        </p>
      </Section>

      <Section n={6} title="Transfers outside Europe">
        <p>
          Some providers are based in the United States. Where data leaves the European Economic Area, the transfer relies
          on the safeguards these providers offer, such as the EU Standard Contractual Clauses or the EU-US Data Privacy
          Framework.
        </p>
      </Section>

      <Section n={7} title="Cookies and analytics">
        <p>
          We use PostHog to measure how our website and app are used. Visitors in Europe see a banner first: until they
          accept, nothing is stored on their device for analytics. You can change your choice at any time by clearing this
          site's data in your browser. We use a few strictly necessary storage items to keep you signed in and remember your
          language and consent choice.
        </p>
      </Section>

      <Section n={8} title="How long we keep it">
        <Bullets
          items={[
            'Account data: while your account is open. After you ask us to delete your account, we delete it within 30 days.',
            'Payment and invoice records: as long as the law requires for accounting (up to 10 years in France).',
            'Clients\' data held for a professional: until the professional deletes it or deletes their account.',
            'Analytics data: only as long as useful to improve Nelsy, then deleted or made anonymous.',
          ]}
        />
      </Section>

      <Section n={9} title="Your rights">
        <p>
          You can ask to access, correct, delete or export your data, to restrict or object to how we use it, and to
          withdraw your consent at any time. Write to us at <Mail />; we answer within one month. You can delete your account
          yourself in the app (Settings, Delete account) or by writing to us.
        </p>
        <p>
          If you are in the EU or the UK and think we did not respect your rights, you can complain to your data protection
          authority (in France, the <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer" className={A}>CNIL</a>).
        </p>
        <p>
          If you live in California, you have the right to know what personal information we collect and how we use it, to
          ask us to delete or correct it, and not to be treated differently for using these rights. We do not sell or share
          personal information as defined by California law.
        </p>
      </Section>

      <Section n={10} title="Security">
        <p>
          Data is sent over encrypted connections, passwords are stored encrypted, and access to the database is restricted
          so that each professional only sees their own data. No system is perfectly secure; if a breach affects you, we will
          tell you as the law requires.
        </p>
      </Section>

      <Section n={11} title="Children">
        <p>Nelsy is for professionals aged 18 and over. We do not knowingly collect data from children under 16.</p>
      </Section>

      <Section n={12} title="Changes">
        <p>
          We may update this policy. If a change matters, we will tell you by email or in the app. The date at the top shows
          the latest version. See also our <Link to="/terms" className={A}>Terms of Service</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}
