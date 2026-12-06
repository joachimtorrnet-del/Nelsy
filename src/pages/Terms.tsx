import { Link } from 'react-router-dom';
import { LegalPage, Section, Bullets, Mail } from '@/components/legal/LegalPage';
import { LEGAL } from '@/lib/legal';
import { PLANS, TRIAL_DAYS } from '@/lib/plans';

const P = PLANS.independent;

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      description="The terms that govern the use of Nelsy, the booking link and online store for independent nail techs."
      canonical="/terms"
    >
      <Section n={1} title="Who we are">
        <p>
          Nelsy ({LEGAL.website}, and the Nelsy app for iPhone) is operated by {LEGAL.operator}, an {LEGAL.status}
          {LEGAL.siren ? <> (SIREN {LEGAL.siren})</> : null}. In these terms, "Nelsy", "we" and "us" mean the operator.
          "You" means the professional who creates a Nelsy account. "Clients" means the people who book or buy from your page.
        </p>
        <p>By creating an account or using Nelsy, you accept these terms. If you do not accept them, do not use Nelsy.</p>
      </Section>

      <Section n={2} title="The service">
        <p>
          Nelsy gives you a public page with your own link, where clients can see your services and products, book an
          appointment and pay online. It also includes a calendar, a client list, reminders, analytics and tools to sell
          digital products. Features can change over time; we describe the current ones on our website.
        </p>
        <p>
          Nelsy is a tool for professionals. You use it for your business, not as a consumer. You must be at least 18 years
          old and able to enter into a contract.
        </p>
      </Section>

      <Section n={3} title="Your account">
        <Bullets
          items={[
            'Give accurate information and keep it up to date.',
            'Keep your password private. You are responsible for what happens under your account.',
            <>Tell us at <Mail /> if you think someone else has access to your account.</>,
            'One account per person or business, unless we agree otherwise.',
          ]}
        />
      </Section>

      <Section n={4} title="Free trial and subscription">
        <p>
          New accounts get a {TRIAL_DAYS}-day free trial. When you start it on our website, you add a payment card; nothing
          is charged during the trial.
        </p>
        <p>
          <strong>At the end of the trial, your subscription starts automatically</strong> and your card is charged
          ${P.monthly} per month, or ${P.yearlyTotal} per year if you chose yearly billing (prices in US dollars,
          plus any tax that applies). The subscription then <strong>renews automatically</strong> at the start of each new
          month or year until you cancel. We email you before the end of your trial.
        </p>
        <p>
          We may change our prices. A new price applies to you only from your next renewal after we have told you by email
          at least 30 days in advance; you can cancel before it applies.
        </p>
        <p>
          The free trial is offered once per person or business. If a trial was already used, a new subscription starts
          with a payment.
        </p>
      </Section>

      <Section n={5} title="Subscriptions bought in the iPhone app">
        <p>
          If you subscribe from the Nelsy app on iPhone, the purchase is made with your Apple Account and handled by Apple.
          Apple charges you, renews the subscription and processes any refund request under its own terms. To cancel, go to
          your Apple Account subscriptions on your device (Settings, your name, Subscriptions); deleting the app does not
          cancel it.
        </p>
      </Section>

      <Section n={6} title="Cancelling">
        <p>
          You can cancel at any time in your Nelsy dashboard (Settings) for subscriptions bought on our website, or in your
          Apple Account for subscriptions bought in the app. Cancelling stops the next renewal: your page stays live until
          the end of the trial or of the period you already paid for, then it is paused. Your data is kept so you can come
          back, unless you ask us to delete your account (see our <Link to="/privacy" className="text-[#F52B8C] hover:opacity-80">Privacy Policy</Link>).
        </p>
      </Section>

      <Section n={7} title="Refunds">
        <p>
          Subscription fees already paid are not refunded, including for a period you did not use in full, except where
          the law requires a refund or where we decide otherwise. If you think you were charged by mistake, write to us at{' '}
          <Mail /> and we will look at it. Refunds for purchases made through Apple are handled by Apple.
        </p>
      </Section>

      <Section n={8} title="Payments from your clients">
        <Bullets
          items={[
            <>Online payments from your clients (deposits, full payments, products) go through Stripe, to your own Stripe account. To accept them you create or connect a Stripe account and accept Stripe's terms, including the <a href="https://stripe.com/legal/connect-account" target="_blank" rel="noopener noreferrer" className="text-[#F52B8C] hover:opacity-80">Stripe Connected Account Agreement</a>.</>,
            'Nelsy takes 0% commission on your bookings and sales. Stripe charges its own processing fees, which are deducted by Stripe.',
            'Money paid by your clients is yours. Nelsy does not hold it. Payout timing is set by Stripe.',
            'You set your prices, deposits, cancellation and refund rules, and you are responsible for refunds, chargebacks and disputes with your clients.',
            'You are responsible for your own taxes, licences, insurance and the services you provide to your clients.',
          ]}
        />
        <p>
          If you turn on no-show protection, your clients save a card when they book and you can charge a no-show or
          late-cancellation fee. You choose that policy and you decide each charge. You are responsible for it: the policy
          must be fair and lawful, and you only charge when it really applies. If a client disputes a fee you charged,
          the disputed amount and any dispute or bank fees are yours. Nelsy may recover them, and any negative balance
          they cause on your Stripe account, from your future payouts. Nelsy may pause fee charges on your account after
          repeated disputes.
        </p>
      </Section>

      <Section n={9} title="Your content and your clients' data">
        <p>
          You keep ownership of everything you put on Nelsy (photos, texts, prices, products). You give us the right to
          host, copy and display it only to run and show your page and to provide the service. You confirm you have the
          rights to it.
        </p>
        <p>
          When your clients book or buy, Nelsy stores their details (such as name, email, phone number, booking and notes)
          for you. For this data, you are the controller and Nelsy processes it on your behalf. We:
        </p>
        <Bullets
          items={[
            'use it only to provide the service to you (bookings, reminders, receipts, your client list);',
            'keep it confidential and protect it with appropriate security measures;',
            'use only the providers listed in our Privacy Policy to process it;',
            'help you answer your clients\' requests to access or delete their data;',
            'tell you without undue delay if we become aware of a breach affecting it;',
            'delete it when you delete your account, except what the law requires us to keep.',
          ]}
        />
        <p>You are responsible for having a valid reason to collect it and for informing your clients.</p>
      </Section>

      <Section n={10} title="What you must not do">
        <Bullets
          items={[
            'Sell illegal products or services, or anything that infringes someone else\'s rights.',
            'Publish false, misleading or offensive content, or fake reviews.',
            'Send spam or contact clients who did not agree to be contacted.',
            'Try to break, overload, copy or reverse engineer Nelsy, or access other accounts.',
            'Use Nelsy for fraud or to collect payments for someone else.',
          ]}
        />
      </Section>

      <Section n={11} title="Availability">
        <p>
          We work to keep Nelsy available and to protect your data, but we cannot promise it will always be available or
          free of errors. We may suspend it for maintenance or for security reasons. Nelsy is provided as it is.
        </p>
      </Section>

      <Section n={12} title="Liability">
        <p>
          To the extent the law allows, we are not liable for indirect losses (such as lost profits, lost bookings or lost
          data), and our total liability to you for any claim is limited to the amount you paid us in the 12 months before
          the claim. Nothing in these terms limits liability that cannot be limited by law.
        </p>
      </Section>

      <Section n={13} title="Suspension and termination">
        <p>
          You can stop using Nelsy and delete your account at any time. We may suspend or close an account that breaks
          these terms, puts others at risk or is used for fraud. When possible we will tell you first and give you a chance
          to fix the problem.
        </p>
      </Section>

      <Section n={14} title="Changes to these terms">
        <p>
          We may update these terms. If a change matters, we will tell you by email or in the app before it applies. The
          date at the top shows the latest version.
        </p>
      </Section>

      <Section n={15} title="Applicable law">
        <p>
          These terms are governed by French law. If we disagree, we will first try to solve it together; write to us at{' '}
          <Mail />. If we cannot, the competent courts of France will decide, unless the law of your country gives you the
          right to go to another court.
        </p>
      </Section>

      <Section n={16} title="Contact">
        <p>
          Questions about these terms: <Mail />.
        </p>
      </Section>
    </LegalPage>
  );
}
