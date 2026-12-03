import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import ToolPage, { Prose } from '@/components/tools/ToolPage';
import { AmountField, LabeledInput, Segmented, CurrencyField, ActionButton, toNumber, formatMoney } from '@/components/tools/toolFields';
import type { CurrencySymbol } from '@/components/tools/toolFields';
import { SITUATION_GROUPS, ALL_SITUATIONS, TONES, SAMPLE_VALUES, fillTemplate } from '@/components/tools/clientMessageTemplates';
import type { Tone, FieldKey, TemplateValues } from '@/components/tools/clientMessageTemplates';

const link = 'underline text-[#F52B8C]';

const TONE_LABEL: Record<Tone, string> = { warm: 'Warm', neutral: 'Neutral', firm: 'Firm' };

const DEFAULT_LABELS: Record<FieldKey, string> = {
  deposit: 'Deposit amount',
  hours: 'Notice period',
  time: 'Day and time',
  price: 'Price',
  date: 'Start date of the new price',
  minutes: 'Minutes',
};

const TEMPLATE_COUNT = ALL_SITUATIONS.length * TONES.length;

export default function ClientMessageTemplates() {
  const situationId = useId();
  const [selected, setSelected] = useState(ALL_SITUATIONS[0].id);
  const [tone, setTone] = useState<Tone>('warm');
  const [symbol, setSymbol] = useState<CurrencySymbol>('$');
  const [client, setClient] = useState('');
  const [signature, setSignature] = useState('');
  const [emoji, setEmoji] = useState(false);
  const [raw, setRaw] = useState<Record<FieldKey, string>>({
    deposit: '20', hours: '24', time: '', price: '', date: '', minutes: '10',
  });

  const group = SITUATION_GROUPS.find((g) => g.situations.some((s) => s.id === selected)) ?? SITUATION_GROUPS[0];
  const situation = group.situations.find((s) => s.id === selected) ?? group.situations[0];
  const usesMoney = situation.fields.includes('deposit') || situation.fields.includes('price');

  function setField(key: FieldKey, value: string) {
    setRaw((prev) => ({ ...prev, [key]: value }));
  }

  const money = (v: string, fallback: string) => (toNumber(v) > 0 ? formatMoney(toNumber(v), symbol, true) : fallback);
  const whole = (v: string, fallback: string) => (toNumber(v) > 0 ? String(toNumber(v)) : fallback);

  const values: TemplateValues = {
    client: client.trim() || '[client name]',
    deposit: money(raw.deposit, '[deposit amount]'),
    price: money(raw.price, '[price]'),
    hours: whole(raw.hours, '[X]'),
    minutes: whole(raw.minutes, '[X]'),
    time: raw.time.trim() || '[day and time]',
    date: raw.date.trim() || '[date]',
  };

  const suffix = emoji ? ` ${group.emoji}` : '';
  const body = fillTemplate(situation.messages[tone], values) + suffix;
  const message = signature.trim() ? `${body}\n${signature.trim()}` : body;
  const dmMessage = situation.dm ? fillTemplate(situation.dm[tone], values) + suffix : null;

  function renderField(key: FieldKey) {
    const label = situation.labels?.[key] ?? DEFAULT_LABELS[key];
    switch (key) {
      case 'deposit':
      case 'price':
        return <AmountField key={key} label={label} value={raw[key]} onChange={(v) => setField(key, v)} prefix={symbol} step={0.01} />;
      case 'hours':
        return <AmountField key={key} label={label} value={raw.hours} onChange={(v) => setField('hours', v)} suffix="hours" step={1} />;
      case 'minutes':
        return <AmountField key={key} label={label} value={raw.minutes} onChange={(v) => setField('minutes', v)} suffix="minutes" step={1} />;
      case 'time':
        return <LabeledInput key={key} label={label} value={raw.time} onChange={(v) => setField('time', v)} placeholder="e.g. Thursday at 2:00 PM" />;
      case 'date':
        return <LabeledInput key={key} label={label} value={raw.date} onChange={(v) => setField('date', v)} placeholder="e.g. January 5" />;
    }
  }

  const tool = (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-4 shadow-sm">
        <h2 className="text-base font-bold text-gray-900">1. Pick the situation and the tone</h2>
        <div>
          <label htmlFor={situationId} className="block text-sm font-semibold text-gray-700 mb-1">Situation</label>
          <select
            id={situationId}
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border-2 border-gray-200 focus:border-pink-400 px-3 py-2.5 text-base sm:text-sm font-medium text-gray-900 outline-none bg-white transition-colors"
          >
            {SITUATION_GROUPS.map((g) => (
              <optgroup key={g.id} label={g.label}>
                {g.situations.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-2">{situation.when}</p>
        </div>
        <Segmented label="Tone" value={tone} onChange={setTone} options={TONES} />

        <h2 className="text-base font-bold text-gray-900 pt-2">2. Fill in the details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LabeledInput label="Client first name" value={client} onChange={setClient} placeholder="e.g. Jess" maxLength={30} />
          <LabeledInput label="Your name (optional)" value={signature} onChange={setSignature} placeholder="e.g. Maya" maxLength={30} />
        </div>
        {usesMoney && <CurrencyField value={symbol} onChange={setSymbol} />}
        {situation.fields.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{situation.fields.map(renderField)}</div>
        )}
        <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
          <input
            type="checkbox"
            checked={emoji}
            onChange={(e) => setEmoji(e.target.checked)}
            className="w-5 h-5 accent-[#F52B8C]"
          />
          <span className="text-sm font-semibold text-gray-700">Add a friendly emoji</span>
        </label>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm">
        <h2 className="text-base font-bold text-gray-900 mb-1">3. Copy your message</h2>
        <p className="text-xs text-gray-500 mb-3">{situation.label} · {TONE_LABEL[tone]} tone · Updates as you type</p>
        <p
          className="whitespace-pre-line break-words rounded-xl bg-gray-50 border border-gray-200 p-4 text-[15px] text-[#1A1A1A] leading-relaxed mb-4"
          data-testid="message"
          aria-live="polite"
        >
          {message}
        </p>
        <ActionButton label="Copy the message" text={message} primary />

        {dmMessage && (
          <div className="mt-6 pt-5 border-t border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 mb-2">Short version for an Instagram DM</h3>
            <p className="break-words rounded-xl bg-[#FFF7FA] border border-pink-100 p-4 text-[15px] text-[#1A1A1A] leading-relaxed mb-4" data-testid="dm-message">
              {dmMessage}
            </p>
            <ActionButton label="Copy for Instagram DM" text={dmMessage} />
          </div>
        )}

        <p className="text-xs text-gray-500 leading-relaxed mt-5">
          Read the message before you send it and replace anything left in [brackets]. These messages are templates, not legal advice: only quote a deposit or a fee that matches the policy your client saw when booking.
        </p>
      </div>
    </div>
  );

  return (
    <ToolPage
      slug="nail-tech-client-message-templates"
      name="Nail Tech Client Message Templates"
      seoTitle="Nail Tech Client Message Templates for Every Situation"
      seoDescription={`Free client message templates for nail techs: ${ALL_SITUATIONS.length} situations in a warm, neutral or firm tone. Late cancellations, no-shows, deposits, prices and boundaries.`}
      h1="Nail Tech Client Message Templates: Replies for Every Situation"
      intro={`Pick a situation and a tone, add your client's first name, and copy a reply that is ready to send. ${TEMPLATE_COUNT} hand-written messages for cancellations, no-shows, late clients, deposits, prices, fixes and boundaries.`}
      calculator={tool}
      toc={[
        { id: 'how-to-use', label: 'How to use it' },
        { id: 'situations', label: `All ${ALL_SITUATIONS.length} situations, with a sample` },
        { id: 'tones', label: 'Warm, neutral or firm' },
        { id: 'before-you-send', label: 'Before you send' },
      ]}
      faq={[
        { q: 'What should I say to a client who cancels at the last minute?', a: 'Thank her for telling you, name the notice period in your policy, say what happens to the deposit, and offer to rebook. For example: "Thanks for the heads up. Because the cancellation came with less than 24 hours\' notice, the $20 deposit is not refundable, as stated in my booking policy. Let me know when you\'d like to rebook."' },
        { q: 'How do I message a client about a no-show without sounding rude?', a: 'State what happened, what your policy says and what the next step is, in that order, and leave out blame. The warm version checks that the client is all right first. The firm version asks for full payment in advance for future bookings.' },
        { q: 'Which tone should I choose: warm, neutral or firm?', a: 'Warm suits regular clients and first-time situations. Neutral states the facts and the policy without extra wording. Firm is for repeated situations, or when a softer message has already been ignored. All three tones say the same thing about your policy; only the wording around it changes.' },
        { q: 'Can I send these messages by text and by Instagram DM?', a: 'Yes. Every message is plain text you can paste into a text message, WhatsApp, email or a DM. Some situations also have a shorter version written for Instagram DMs, with its own copy button.' },
        { q: 'Are these templates legal advice?', a: 'No. They are message templates, not legal advice. A message can only repeat the policy your client accepted when booking, so check that the deposit, notice period and fees you quote match your own written policy and the rules that apply where you work.' },
        { q: 'Is this tool free, and does it use AI?', a: 'It is free, with no signup. No AI is involved: every message was written by hand, and the page only inserts the details you type, in your browser.' },
      ]}
      cta={{ title: 'Have fewer of these conversations', text: 'With Nelsy, clients book from the link in your bio and pay a deposit or the full price at booking, then get an email reminder 24 hours before. $29.99/month, 0% Nelsy commission.' }}
      related={[
        { label: 'Cancellation policy generator', href: '/tools/nail-tech-cancellation-policy-generator' },
        { label: 'Appointment reminder templates', href: '/tools/nail-tech-appointment-reminder-templates' },
        { label: 'Deposit request message templates', href: '/blog/nail-tech-deposit-request-message-templates' },
        { label: 'How to take deposits as a nail tech', href: '/nail-tech-deposits' },
        { label: 'No-show protection for nail techs', href: '/no-show-protection-for-nail-techs' },
        { label: 'Price increase calculator', href: '/tools/nail-tech-price-increase-calculator' },
      ]}
    >
      <Prose id="how-to-use" title="How to use it">
        <ol className="list-decimal list-inside space-y-2">
          <li><strong>Pick the situation</strong> from the list: cancellations and no-shows, lateness, deposits and prices, after the appointment, or boundaries.</li>
          <li><strong>Choose a tone</strong>: warm, neutral or firm. Each situation has its own message in all three.</li>
          <li><strong>Fill in the details</strong> the message uses, such as the client's first name, your deposit, your notice period or a new time.</li>
          <li><strong>Copy the message</strong>, paste it into your text or DM, and adjust the wording to sound like you.</li>
        </ol>
        <p>Anything you leave empty shows up in [brackets] so you can spot it before sending.</p>
      </Prose>

      <Prose id="situations" title={`All ${ALL_SITUATIONS.length} situations, with a sample message`}>
        <p>Each situation below has three versions in the tool. Here is one sample for each, filled in with example details (a client named Jess, a $20 deposit, 24 hours' notice).</p>
        {SITUATION_GROUPS.map((g) => (
          <div key={g.id}>
            <h3 className="text-lg font-bold text-gray-900 mt-8 mb-3">{g.label}</h3>
            <div className="space-y-3">
              {g.situations.map((s) => (
                <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-5">
                  <h4 className="font-bold text-gray-900 text-sm">{s.label}</h4>
                  <p className="text-xs text-gray-500 mt-1 mb-3">{s.when} Sample tone: {TONE_LABEL[s.sample].toLowerCase()}.</p>
                  <p className="text-sm text-[#1A1A1A] leading-relaxed">{fillTemplate(s.messages[s.sample], SAMPLE_VALUES)}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Prose>

      <Prose id="tones" title="Warm, neutral or firm: how the tones differ">
        <ul className="list-disc list-inside space-y-2">
          <li><strong>Warm</strong> opens with a kind word and ends with an invitation to rebook. Use it with regulars and when something happens for the first time.</li>
          <li><strong>Neutral</strong> gives the facts and the policy in plain words. Use it when you want the message to be short and impossible to misread.</li>
          <li><strong>Firm</strong> states the rule and the consequence, with no softening. Use it when the situation repeats or an earlier message was ignored.</li>
        </ul>
        <p>The policy itself does not change with the tone. A warm message that waives the deposit is a different decision, not a different tone, so decide what you will do first and pick the wording second.</p>
      </Prose>

      <Prose id="before-you-send" title="Before you send">
        <p>These messages are templates, not legal advice. They work when they repeat a rule the client already accepted, so write that rule down first. The <Link to="/tools/nail-tech-cancellation-policy-generator" className={link}>cancellation policy generator</Link> gives you a policy to show at booking, and the guide to <Link to="/nail-tech-deposits" className={link}>nail tech deposits</Link> explains how to set the amount.</p>
        <p>For the message that asks for the deposit, there are more wordings in the <Link to="/blog/nail-tech-deposit-request-message-templates" className={link}>deposit request message templates</Link>. To limit missed appointments before they happen, see <Link to="/no-show-protection-for-nail-techs" className={link}>no-show protection for nail techs</Link> and send a reminder with the <Link to="/tools/nail-tech-appointment-reminder-templates" className={link}>appointment reminder templates</Link>.</p>
        <p>Raising a price? Work out the new price with the <Link to="/tools/nail-tech-price-increase-calculator" className={link}>price increase calculator</Link>, then use the price increase announcement above.</p>
      </Prose>
    </ToolPage>
  );
}
