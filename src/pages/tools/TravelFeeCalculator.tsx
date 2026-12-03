import { useState } from 'react';
import { Link } from 'react-router-dom';
import ToolPage, { ResultLine, Prose } from '@/components/tools/ToolPage';
import { AmountField, Segmented, CurrencyField, ActionButton, toNumber, formatMoney, formatNumber } from '@/components/tools/toolFields';
import type { CurrencySymbol } from '@/components/tools/toolFields';

const link = 'underline text-[#F52B8C]';

type Unit = 'mi' | 'km';
type Trip = 'round' | 'oneway';

const UNIT_WORD: Record<Unit, { one: string; many: string }> = {
  mi: { one: 'mile', many: 'miles' },
  km: { one: 'km', many: 'km' },
};

export default function TravelFeeCalculator() {
  const [symbol, setSymbol] = useState<CurrencySymbol>('$');
  const [unit, setUnit] = useState<Unit>('mi');
  const [trip, setTrip] = useState<Trip>('round');
  const [distance, setDistance] = useState('8');
  const [costPerUnit, setCostPerUnit] = useState('0.5');
  const [minutes, setMinutes] = useState('20');
  const [hourly, setHourly] = useState('30');
  const [parking, setParking] = useState('5');
  const [minimum, setMinimum] = useState('');

  const legs = trip === 'round' ? 2 : 1;
  const totalDistance = toNumber(distance) * legs;
  const totalMinutes = toNumber(minutes) * legs;
  const mileage = totalDistance * toNumber(costPerUnit);
  const time = (totalMinutes / 60) * toNumber(hourly);
  const extras = toNumber(parking);
  const calculated = mileage + time + extras;
  const floor = toNumber(minimum);
  const minimumApplies = floor > calculated;
  const fee = Math.max(calculated, floor);
  const perUnit = toNumber(distance) > 0 ? fee / toNumber(distance) : 0;

  const words = UNIT_WORD[unit];
  const distanceLabel = `${formatNumber(toNumber(distance), Number.isInteger(toNumber(distance)) ? 0 : 1)} ${toNumber(distance) === 1 ? words.one : words.many}`;
  const covers = [mileage > 0 && 'mileage', time > 0 && 'travel time', extras > 0 && 'parking or toll costs'].filter(Boolean) as string[];
  const coversText = covers.length > 1 ? `${covers.slice(0, -1).join(', ')} and ${covers[covers.length - 1]}` : covers[0] ?? 'travel';
  const policyLine = `Travel fee: ${formatMoney(fee, symbol, true)} per appointment for addresses around ${distanceLabel} from my base. It covers ${coversText}, and it is added to the service price when you book.`;

  const calculator = (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-4 shadow-sm">
        <h2 className="text-base font-bold text-gray-900">Your trip</h2>
        <div className="grid grid-cols-2 gap-4">
          <Segmented label="Distance unit" value={unit} onChange={setUnit} options={[{ value: 'mi', label: 'Miles' }, { value: 'km', label: 'Km' }]} />
          <CurrencyField value={symbol} onChange={setSymbol} />
        </div>
        <Segmented label="Trip to count" value={trip} onChange={setTrip} options={[{ value: 'round', label: 'There and back' }, { value: 'oneway', label: 'One way only' }]} />
        <div className="grid grid-cols-2 gap-4">
          <AmountField label="Distance one way" value={distance} onChange={setDistance} suffix={unit} />
          <AmountField label={`Cost per ${words.one}`} value={costPerUnit} onChange={setCostPerUnit} prefix={symbol} step={0.01} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <AmountField label="Travel time one way" value={minutes} onChange={setMinutes} suffix="min" />
          <AmountField label="Hourly rate for your time" value={hourly} onChange={setHourly} prefix={symbol} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <AmountField label="Parking and tolls" value={parking} onChange={setParking} prefix={symbol} step={0.01} />
          <AmountField label="Minimum fee (optional)" value={minimum} onChange={setMinimum} prefix={symbol} step={0.01} />
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">Example values are pre-filled. Replace every one with your own figures: the calculator only uses what you type.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm">
        <h2 className="text-base font-bold text-gray-900 mb-1">Your travel fee</h2>
        <p className="text-xs text-gray-500 mb-3">Updates as you type</p>
        <div aria-live="polite">
          <ResultLine label="Suggested travel fee per appointment" value={formatMoney(fee, symbol)} formula={minimumApplies ? 'your minimum fee (higher than the calculated cost)' : 'mileage + time + parking and tolls'} highlight />
          <ResultLine label="Mileage" value={formatMoney(mileage, symbol)} formula={`${formatNumber(totalDistance, 1)} ${unit} × ${formatMoney(toNumber(costPerUnit), symbol)}`} />
          <ResultLine label="Your travel time" value={formatMoney(time, symbol)} formula={`${formatNumber(totalMinutes, 0)} min ÷ 60 × ${formatMoney(toNumber(hourly), symbol)}`} />
          <ResultLine label="Parking and tolls" value={formatMoney(extras, symbol)} />
          <ResultLine label="Calculated cost of the trip" value={formatMoney(calculated, symbol)} />
          <ResultLine label={`Fee per ${words.one} from your base`} value={formatMoney(perUnit, symbol)} formula="fee ÷ distance one way" />
        </div>
        <div className="mt-5 rounded-xl bg-[#FFF7FA] border border-pink-100 p-4">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Line for your booking policy</p>
          <p className="text-sm text-[#1A1A1A] leading-relaxed mb-3" data-testid="policy-line">{policyLine}</p>
          <ActionButton label="Copy the policy line" text={policyLine} primary />
        </div>
      </div>
    </div>
  );

  return (
    <ToolPage
      slug="mobile-nail-tech-travel-fee-calculator"
      name="Mobile Nail Tech Travel Fee Calculator"
      seoTitle="Mobile Nail Tech Travel Fee Calculator (Free)"
      seoDescription="Free travel fee calculator for mobile nail techs: enter your distance, cost per mile or km, travel time and parking to get a fee per appointment."
      h1="Mobile Nail Tech Travel Fee Calculator"
      intro="Work out what to charge for travelling to a client: mileage, the time you spend on the road, parking and tolls. You get a fee per appointment, the breakdown, and a line to paste in your booking policy."
      calculator={calculator}
      toc={[
        { id: 'how-to-use', label: 'How to use it' },
        { id: 'formula', label: 'How the fee is calculated' },
        { id: 'example', label: 'A worked example' },
        { id: 'zones', label: 'Turn it into travel zones' },
        { id: 'policy', label: 'Show the fee before the booking' },
      ]}
      faq={[
        { q: 'How do I calculate a travel fee as a mobile nail tech?', a: 'Add three costs: the distance you drive multiplied by your cost per mile or km, the time you spend travelling multiplied by the hourly rate you want for your time, and parking or tolls. This calculator does that sum from your own figures.' },
        { q: 'Should I count the trip back home?', a: 'If you go back to your base after the appointment, count both ways: you drive and spend the time twice. If you go straight on to another client nearby, you can count one way only. The calculator lets you choose.' },
        { q: 'What should I use as my cost per mile or km?', a: 'Use your own running costs: fuel or charging, plus the share of insurance, servicing and wear you want each trip to cover. Divide what your vehicle costs you over a period by the distance you drove in that period. If you use public transport or taxis, set the cost per mile to zero and put the fare in the parking and tolls field.' },
        { q: 'Why add an hourly rate for travel time?', a: 'Time on the road is time you cannot spend on a paid service. Pricing it, even at a lower rate than your service rate, is what keeps a far-away appointment from earning you less than one close to home.' },
        { q: 'What is the minimum fee for?', a: 'A minimum fee is the lowest amount you charge for any call-out, whatever the distance. If the calculated cost is below your minimum, the calculator suggests your minimum instead. Leave the field empty if you do not want one.' },
        { q: 'Should the travel fee be separate from the service price?', a: 'That is your choice. A separate fee keeps your service prices the same for every client and makes the travel cost visible. Including it in a higher mobile price is simpler to read. Either way, state it before the client books.' },
      ]}
      cta={{ title: 'Get booked and paid before you set off', text: 'With Nelsy, clients book from the link in your bio and pay a deposit or the full price at booking. 0% Nelsy commission, $29.99/month after a 14-day free trial.' }}
      related={[
        { label: 'Best booking apps for mobile nail techs', href: '/blog/best-booking-apps-mobile-nail-techs' },
        { label: 'Nail tech pricing guide', href: '/blog/nail-tech-pricing-guide' },
        { label: 'How to collect deposits as a nail tech', href: '/nail-tech-deposits' },
        { label: 'Nail tech pricing calculator', href: '/tools/nail-tech-pricing-calculator' },
      ]}
    >
      <Prose id="how-to-use" title="How to use it">
        <ol className="list-decimal list-inside space-y-2">
          <li><strong>Pick miles or km and your currency symbol.</strong></li>
          <li><strong>Enter the distance and travel time one way.</strong> Choose whether to count the trip back.</li>
          <li><strong>Enter your cost per mile or km and the hourly rate you want for your time.</strong> Both come from you: the calculator does not use market rates.</li>
          <li><strong>Add parking and tolls</strong>, and a minimum fee if you have one.</li>
          <li><strong>Copy the policy line</strong> and paste it where clients book.</li>
        </ol>
      </Prose>

      <Prose id="formula" title="How the fee is calculated">
        <p><strong>Mileage = distance one way × number of legs × cost per mile or km.</strong> The number of legs is 2 for there and back, 1 for one way.</p>
        <p><strong>Travel time = minutes one way × number of legs ÷ 60 × your hourly rate.</strong></p>
        <p><strong>Travel fee = mileage + travel time + parking and tolls.</strong> If you set a minimum fee and it is higher, the minimum is used.</p>
      </Prose>

      <Prose id="example" title="A worked example">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="font-bold text-gray-900 mb-2">A client 8 miles away, 20 minutes each way</p>
          <p>With example figures of $0.50 per mile, $30 per hour for your time and $5 of parking, counting there and back: mileage is 16 miles × $0.50 = $8.00. Travel time is 40 minutes ÷ 60 × $30 = $20.00. Parking is $5.00. Travel fee: $8 + $20 + $5 = <strong>$33.00</strong>.</p>
        </div>
        <p>These figures are only an example to show the sum. Your own cost per mile and hourly rate give your own fee.</p>
      </Prose>

      <Prose id="zones" title="Turn it into travel zones">
        <p>A different fee for every address is hard to publish. You can group addresses into a few zones instead. Run the calculator once for a typical distance in each zone, for example a near zone, a middle zone and a far zone, and note the three fees.</p>
        <p>The &quot;fee per mile from your base&quot; line helps you compare zones: if it rises sharply for short trips, a minimum fee may be simpler than a per-distance price. To price the service itself, use the <Link to="/tools/nail-tech-pricing-calculator" className={link}>nail tech pricing calculator</Link>.</p>
      </Prose>

      <Prose id="policy" title="Show the fee before the booking">
        <ul className="list-disc list-inside space-y-2">
          <li>Write the travel fee, or the fee for each zone, on your booking page and price list.</li>
          <li>Say what it covers and that it is added to the service price.</li>
          <li>Say what happens to the fee if the client cancels late or is not at the address.</li>
        </ul>
        <p>Taking a <Link to="/nail-tech-deposits" className={link}>deposit at booking</Link> protects the trip as well as the appointment. See also the guide to <Link to="/blog/best-booking-apps-mobile-nail-techs" className={link}>booking apps for mobile nail techs</Link>.</p>
      </Prose>
    </ToolPage>
  );
}
