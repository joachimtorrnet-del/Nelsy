import { useState } from 'react';
import { Link } from 'react-router-dom';
import ToolPage, { ResultLine, Prose } from '@/components/tools/ToolPage';
import { AmountField, LabeledInput, Segmented, CurrencyField, ActionButton, toNumber, formatMoney, formatNumber } from '@/components/tools/toolFields';
import type { CurrencySymbol } from '@/components/tools/toolFields';

const link = 'underline text-[#F52B8C]';

type IncreaseType = 'percent' | 'flat';

/** "2027-01-04" from a date input, shown as a long date. */
function formatDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  // The message is in English, so month names stay English; the day/month order follows the visitor's English locale.
  const lang = typeof navigator !== 'undefined' && navigator.language?.startsWith('en') ? navigator.language : 'en-US';
  return d.toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function PriceIncreaseCalculator() {
  const [symbol, setSymbol] = useState<CurrencySymbol>('$');
  const [price, setPrice] = useState('50');
  const [clients, setClients] = useState('40');
  const [type, setType] = useState<IncreaseType>('percent');
  const [increase, setIncrease] = useState('10');
  const [lostShare, setLostShare] = useState('0');
  const [service, setService] = useState('');
  const [startDate, setStartDate] = useState('');
  const [signature, setSignature] = useState('');

  const current = toNumber(price);
  const monthly = toNumber(clients);
  const step = type === 'percent' ? (current * toNumber(increase)) / 100 : toNumber(increase);
  const next = current + step;
  const increasePct = current > 0 ? (step / current) * 100 : 0;
  const lost = Math.min(toNumber(lostShare), 100);
  const clientsAfter = monthly * (1 - lost / 100);
  const before = current * monthly;
  const after = next * clientsAfter;
  const change = after - before;
  // Revenue is unchanged when new price × remaining clients = current price × current clients.
  const breakEvenShare = next > 0 ? (1 - current / next) * 100 : 0;
  const breakEvenClients = (monthly * breakEvenShare) / 100;

  const dateText = formatDate(startDate) || '[start date]';
  const subject = service.trim() ? `the price of ${service.trim()}` : 'my price';
  const message = [
    'Hi lovely,',
    '',
    `A quick note to let you know that from ${dateText}, ${subject} will be ${formatMoney(next, symbol, true)} (currently ${formatMoney(current, symbol, true)}).`,
    '',
    'Appointments already booked before that date keep the current price.',
    '',
    'Thank you so much for your support. I love doing your nails and I am looking forward to seeing you soon.',
    ...(signature.trim() ? ['', signature.trim()] : []),
  ].join('\n');

  const calculator = (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-4 shadow-sm">
          <h2 className="text-base font-bold text-gray-900">Your service today</h2>
          <CurrencyField value={symbol} onChange={setSymbol} />
          <div className="grid grid-cols-2 gap-4">
            <AmountField label="Current price" value={price} onChange={setPrice} prefix={symbol} step={0.01} />
            <AmountField label="Clients per month" value={clients} onChange={setClients} hint="Appointments for this service" />
          </div>
          <Segmented label="Type of increase" value={type} onChange={setType} options={[{ value: 'percent', label: 'Percentage' }, { value: 'flat', label: 'Flat amount' }]} />
          <AmountField
            label={type === 'percent' ? 'Increase in percent' : 'Increase amount'}
            value={increase}
            onChange={setIncrease}
            prefix={type === 'flat' ? symbol : undefined}
            suffix={type === 'percent' ? '%' : undefined}
            step={type === 'percent' ? 1 : 0.01}
          />
          <AmountField label="Share of clients you expect to lose (optional)" value={lostShare} onChange={setLostShare} suffix="%" max={100} hint="Your own assumption. Leave 0 if you expect none." />
          <p className="text-xs text-gray-500 leading-relaxed">Example values are pre-filled. The calculator only uses the figures you type.</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-900 mb-1">After the increase</h2>
          <p className="text-xs text-gray-500 mb-3">Updates as you type</p>
          <div aria-live="polite">
            <ResultLine label="New price" value={formatMoney(next, symbol)} formula={type === 'percent' ? 'current price × (1 + increase %)' : 'current price + increase'} highlight />
            <ResultLine label="Increase" value={`${formatMoney(step, symbol)} (${formatNumber(increasePct, 1)}%)`} />
            <ResultLine label="Monthly revenue before" value={formatMoney(before, symbol)} formula="current price × clients" />
            <ResultLine label="Monthly revenue after" value={formatMoney(after, symbol)} formula={lost > 0 ? `new price × ${formatNumber(clientsAfter, 1)} clients` : 'new price × clients'} />
            <ResultLine label="Change per month" value={`${change >= 0 ? '+' : '−'}${formatMoney(Math.abs(change), symbol)}`} />
            <ResultLine label="Break-even share of clients lost" value={`${formatNumber(breakEvenShare, 1)}%`} formula="1 − current price ÷ new price" />
          </div>
          <p className="mt-4 rounded-xl bg-[#FFF7FA] border border-pink-100 p-3 text-sm text-[#1A1A1A] leading-relaxed" data-testid="break-even">
            {step > 0
              ? `With these figures, you earn the same as today if ${formatNumber(breakEvenShare, 1)}% of these clients stop booking, which is ${formatNumber(breakEvenClients, 1)} of your ${formatNumber(monthly, 0)} monthly clients. Lose fewer and you earn more, lose more and you earn less.`
              : 'Enter an increase above zero to see how many clients you could lose before earning less.'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm">
        <h2 className="text-base font-bold text-gray-900 mb-1">Announcement message</h2>
        <p className="text-xs text-gray-500 mb-4">Fill in the details, then copy the message and adapt the wording to your own voice.</p>
        <div className="grid sm:grid-cols-3 gap-4 mb-4">
          <LabeledInput label="Service name" value={service} onChange={setService} placeholder="e.g. a gel manicure" />
          <LabeledInput label="Start date of the new price" value={startDate} onChange={setStartDate} type="date" />
          <LabeledInput label="Your name (optional)" value={signature} onChange={setSignature} placeholder="e.g. Maya" />
        </div>
        <p className="whitespace-pre-line rounded-xl bg-gray-50 border border-gray-200 p-4 text-sm text-[#1A1A1A] leading-relaxed mb-4" data-testid="announcement">{message}</p>
        <ActionButton label="Copy the message" text={message} primary />
      </div>
    </div>
  );

  return (
    <ToolPage
      slug="nail-tech-price-increase-calculator"
      name="Nail Tech Price Increase Calculator"
      seoTitle="Nail Tech Price Increase Calculator + Client Message"
      seoDescription="Free price increase calculator for nail techs: see your new price, monthly revenue before and after, your break-even point and a message for clients."
      h1="Nail Tech Price Increase Calculator"
      intro="Test a price increase before you announce it. Enter your current price and your monthly clients to see the new price, your revenue before and after, how many clients you could lose before earning less, and a message to send."
      calculator={calculator}
      toc={[
        { id: 'how-to-use', label: 'How to use it' },
        { id: 'formula', label: 'How the numbers are calculated' },
        { id: 'example', label: 'A worked example' },
        { id: 'break-even', label: 'Reading the break-even point' },
        { id: 'announce', label: 'Announcing the new price' },
      ]}
      faq={[
        { q: 'How do I calculate a price increase for a nail service?', a: 'For a percentage increase, multiply the current price by the percentage and add the result: 10% on a $50 service is $5, so the new price is $55. For a flat increase, add the amount to the current price. The calculator shows both the new price and the percentage it represents.' },
        { q: 'What does the break-even share of clients mean?', a: 'It is the share of clients for this service who could stop booking before your monthly revenue falls below what it is today. It equals 1 minus the current price divided by the new price. With a price going from $50 to $55, that is 9.1%.' },
        { q: 'Does the calculator predict how many clients I will lose?', a: 'No. Nobody can know that in advance, and the calculator does not guess. The share of clients lost is your own assumption, set to 0 by default. Change it to test a cautious scenario and compare the result with the break-even share.' },
        { q: 'Should I raise prices by a percentage or a flat amount?', a: 'A percentage keeps the gaps between your services in proportion, which suits a full price list update. A flat amount is easier to explain for a single service. The calculator converts one into the other so you can see both.' },
        { q: 'How much notice should I give clients before a price increase?', a: 'There is no single rule. Give enough notice for regular clients to see the message before their next appointment, and state the exact start date. Keeping the old price for appointments already booked avoids surprises at checkout.' },
        { q: 'Does this include my costs or taxes?', a: 'No. It compares revenue before and after for one service. If fewer clients also means fewer products used or more free time, your real result may be better than the revenue line shows. To include costs, use the pricing calculator.' },
      ]}
      cta={{ title: 'Show your new prices where clients book', text: 'With Nelsy, each service has its photo, price and duration on your booking page, and clients pay a deposit or the full price at booking. 0% Nelsy commission.' }}
      related={[
        { label: 'When should a nail tech raise prices?', href: '/blog/when-should-nail-tech-raise-prices' },
        { label: 'Price increase message templates', href: '/blog/nail-tech-price-increase-message-templates' },
        { label: 'Nail tech pricing guide', href: '/blog/nail-tech-pricing-guide' },
        { label: 'Nail tech pricing calculator', href: '/tools/nail-tech-pricing-calculator' },
      ]}
    >
      <Prose id="how-to-use" title="How to use it">
        <ol className="list-decimal list-inside space-y-2">
          <li><strong>Enter the current price of one service</strong> and how many clients book it in a typical month.</li>
          <li><strong>Choose a percentage or a flat increase</strong> and type the amount.</li>
          <li><strong>Optional: enter the share of clients you think you might lose.</strong> This is your assumption, not a forecast.</li>
          <li><strong>Compare your revenue before and after</strong>, and check the break-even share.</li>
          <li><strong>Add the service name and start date</strong>, then copy the announcement message.</li>
        </ol>
      </Prose>

      <Prose id="formula" title="How the numbers are calculated">
        <p><strong>New price = current price + increase.</strong> A percentage increase is the current price × the percentage.</p>
        <p><strong>Revenue before = current price × clients per month.</strong> <strong>Revenue after = new price × clients per month × (1 − share of clients lost).</strong></p>
        <p><strong>Break-even share of clients lost = 1 − current price ÷ new price.</strong> At that share, revenue after equals revenue before.</p>
      </Prose>

      <Prose id="example" title="A worked example">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="font-bold text-gray-900 mb-2">A $50 service booked 40 times a month, raised by 10%</p>
          <p>New price: $50 + 10% = <strong>$55.00</strong>. Revenue before: $50 × 40 = $2,000. Revenue after with no client lost: $55 × 40 = $2,200, so $200 more per month. Break-even: 1 − 50 ÷ 55 = <strong>9.1%</strong>, which is 3.6 of the 40 clients.</p>
          <p className="mt-2">If you assume 5% of clients stop booking: 40 × 95% = 38 clients, and $55 × 38 = $2,090, still $90 more than before.</p>
        </div>
        <p>These figures are an example to show the sum, not a prediction of what your clients will do.</p>
      </Prose>

      <Prose id="break-even" title="Reading the break-even point">
        <p>The break-even share tells you how much room the increase gives you. The larger the increase, the larger the share of clients you could lose before your revenue drops. It says nothing about how many clients will actually leave: that depends on your clients, your area and how the change is announced.</p>
        <p>Revenue is also not the whole picture. Fewer appointments for the same revenue means fewer products used and more free slots. If you are unsure whether it is time, read <Link to="/blog/when-should-nail-tech-raise-prices" className={link}>when a nail tech should raise prices</Link>, and check your costs with the <Link to="/tools/nail-tech-pricing-calculator" className={link}>nail tech pricing calculator</Link>.</p>
      </Prose>

      <Prose id="announce" title="Announcing the new price">
        <ul className="list-disc list-inside space-y-2">
          <li>Give the new price and the exact start date, in the same message.</li>
          <li>Say what happens to appointments already booked.</li>
          <li>Keep it short and thank your clients. You do not need to justify the change in detail.</li>
          <li>Update your booking page and price list on the start date so every place shows the same price.</li>
        </ul>
        <p>For other wordings, see the <Link to="/blog/nail-tech-price-increase-message-templates" className={link}>price increase message templates</Link>. The <Link to="/blog/nail-tech-pricing-guide" className={link}>nail tech pricing guide</Link> covers how to set rates across your whole menu.</p>
      </Prose>
    </ToolPage>
  );
}
