import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTip, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

const link = 'underline text-[#F52B8C]';

registerArticle({
  slug: 'nail-tech-deposit-request-message-templates',
  title: 'Nail Tech Deposit Request Message Templates (Copy and Paste)',
  coverTitle: 'Deposit Request Messages',
  seoTitle: 'Nail Tech Deposit Request Message Templates to Copy',
  excerpt: 'Copy-and-paste messages to ask a nail client for a deposit: new clients, regulars, long sets, after a no-show, by DM, by text and by email, plus when to send each one.',
  seoDescription: 'Nail tech deposit request message templates to copy and paste: new clients, regulars, long sets, after a no-show, by DM, text or email, and when to send.',
  category: 'policies-clients',
  audience: ['pros'],
  craft: 'nails',
  tags: ['deposit request message', 'nail tech deposit', 'deposit templates', 'client messages', 'booking policy'],
  heroImage: 'linear-gradient(135deg, #F0FDF4 0%, #BBF7D0 100%)',
  heroImageAlt: 'Nail tech deposit request message templates',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  publishedAt: '2026-12-03',
  updatedAt: '2026-12-03',
  tldr: {
    answer: 'A good deposit request message says the amount, that it comes off the final price, the deadline to pay, how to pay, and what happens if the client cancels late.',
    detail: 'Send it before you confirm the slot, never after. Copy the template that fits the situation below and replace the brackets with your own amount, notice period and payment link.',
    points: [
      { label: 'Timing', text: 'Ask at the moment the client picks a time, and hold the slot for a short, stated window.' },
      { label: 'Tone', text: 'Friendly and factual. The deposit is how the slot is confirmed, not a penalty.' },
      { label: 'Channel', text: 'Short for DM and text, fuller for email. The rules stay identical everywhere.' },
    ],
  },
  toc: [
    { id: 'what-to-say', label: 'What every deposit request should say' },
    { id: 'new-clients', label: 'Templates for new clients' },
    { id: 'regulars', label: 'Templates for regulars' },
    { id: 'long-sets', label: 'Templates for long sets and nail art' },
    { id: 'after-no-show', label: 'Templates after a no-show' },
    { id: 'by-channel', label: 'DM, text and email versions' },
    { id: 'when-to-send', label: 'When to send each message' },
    { id: 'skip-the-message', label: 'When you do not need a message at all' },
  ],
  relatedSlugs: ['nail-tech-deposit-policy', 'how-much-deposit-should-nail-tech-charge', 'nail-tech-no-show-message-templates', 'nail-tech-booking-policy-template'],
  faq: [
    { q: 'How do I politely ask a nail client for a deposit?', a: 'State it as part of how booking works, not as a favor. For example: "To confirm your appointment I take a [$X] deposit, which comes off your total on the day. Here is the link to pay." Add the deadline and your cancellation notice period in one more sentence, and thank the client.' },
    { q: 'When should I send the deposit request?', a: 'As soon as the client has chosen a service and a time, and before you tell her the slot is confirmed. If you confirm first and ask for money later, the deposit feels optional and you end up chasing it.' },
    { q: 'How long should I hold a slot while waiting for the deposit?', a: 'Pick one window and say it in the message, for example 24 hours for a booking next week or a couple of hours for a same-week slot. The exact length is your choice. What matters is that the client knows the slot is released after that time.' },
    { q: 'Should regular clients pay a deposit too?', a: 'Many nail techs apply the same rule to everyone because it is simpler to explain and feels fair. If you decide to exempt long-standing regulars, write that rule down so you apply it the same way each time, and remove the exemption after a late cancellation.' },
    { q: 'What do I say when a client does not pay the deposit?', a: 'Send one reminder before the deadline, then release the slot with a short, neutral message: "I have not received the deposit, so I have released the slot. Message me any time if you would like to rebook." Do not hold the time without the deposit.' },
    { q: 'Is a deposit non-refundable?', a: 'That depends on the policy the client agreed to and on consumer rules where you work, which differ by country and state. A common approach is to move the deposit to a new date when the client gives enough notice and to keep it for late cancellations and no-shows. This is general information, not legal advice.' },
  ],
  relatedFeatureSlugs: ['deposits', 'bookings'],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="what-to-say">
        <h2 className="font-serif text-2xl font-bold mb-4">What every deposit request should say</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Asking a client for a deposit feels awkward mostly when the message is vague. A clear request reads like a normal step in booking, and most clients treat it that way. Whatever the situation, your message needs the same five pieces of information.</p>
        <ArticleChecklist
          title="Five things to include"
          items={[
            'The amount, in numbers, and the service it applies to.',
            'That the deposit comes off the final price on the day (if that is your rule).',
            'The deadline to pay, and that the slot is released after it.',
            'How to pay: one link or one method, not three options.',
            'Your notice period and what happens to the deposit if the client cancels late or does not show up.',
          ]}
        />
        <p className="text-gray-700 leading-relaxed">The templates below use brackets for anything you need to change. Not sure what amount to ask for? The <Link to="/tools/deposit-calculator" className={link}>deposit calculator</Link> and the guide to <Link to="/nail-tech-deposits" className={link}>taking deposits as a nail tech</Link> walk through how to choose one.</p>
      </section>

      <section id="new-clients">
        <h2 className="font-serif text-2xl font-bold mb-4">Templates for new clients</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A new client has no history with you, so the message should explain the deposit once, clearly, and make paying easy.</p>
        <ArticleCallout variant="info" title="New client, standard">
          Hi [Name], thank you for getting in touch! I have [day] at [time] available for your [service]. To confirm the appointment I take a [$X] deposit, which comes off your total on the day. You can pay here: [link]. I&apos;ll hold the slot until [deadline]. If you need to move the appointment, just give me [48] hours&apos; notice and the deposit moves with you.
        </ArticleCallout>
        <ArticleCallout variant="info" title="New client, warm">
          Hi [Name], I&apos;d love to do your nails! [Day] at [time] is yours as soon as the [$X] deposit is in. It comes straight off your final price, so it is simply paying a little early. Here is the link: [link]. My full booking policy is here: [link]. See you soon!
        </ArticleCallout>
        <ArticleCallout variant="info" title="New client who asks why">
          Good question! The deposit holds your time so I don&apos;t offer it to anyone else, and it comes off your total, so you don&apos;t pay anything extra. If you give me [48] hours&apos; notice I&apos;ll move it to a new date.
        </ArticleCallout>
      </section>

      <section id="regulars">
        <h2 className="font-serif text-2xl font-bold mb-4">Templates for regulars</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">With regulars, the hard part is introducing a deposit where there was none. Give notice, explain that it applies to everyone, and thank them for their loyalty. Do not apologize for the rule.</p>
        <ArticleCallout variant="info" title="Introducing deposits to existing clients">
          Hi [Name], a quick update on how I take bookings. From [date], all appointments are confirmed with a [$X] deposit, which comes off your total on the day. Nothing else changes, and your usual slot is still yours. You can book and pay the deposit in one step here: [link]. Thank you for being such a lovely regular!
        </ArticleCallout>
        <ArticleCallout variant="info" title="Regular rebooking by message">
          Hi [Name], I&apos;ve penciled you in for [day] at [time]. Here is the deposit link to lock it in: [link]. Same as always, it comes off your total.
        </ArticleCallout>
        <ArticleCallout variant="info" title="Regular who asks for an exception">
          I completely understand, and I really value you as a client. I keep the deposit the same for everyone so it stays fair and simple. It comes off your price on the day, so the total you pay does not change.
        </ArticleCallout>
      </section>

      <section id="long-sets">
        <h2 className="font-serif text-2xl font-bold mb-4">Templates for long sets and nail art</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A long appointment is the hardest slot to refill, so many nail techs ask for a larger deposit or full payment on those services. Say why in one sentence.</p>
        <ArticleCallout variant="info" title="Long set or detailed nail art">
          Hi [Name], I&apos;d love to do this set for you! It needs a [X]-hour appointment, so I take a [$X] deposit for bookings of this length. It comes off your total on the day. I have [day] at [time]: here is the link to confirm it: [link]. For long appointments I ask for [72] hours&apos; notice to reschedule.
        </ArticleCallout>
        <ArticleCallout variant="info" title="Design that needs materials ordered in advance">
          Hi [Name], for this design I need to order [charms / a specific color] before your appointment. I take a [$X] deposit to cover the order and hold your time. It comes off your final price. Because the materials are bought for you, this deposit is kept if the appointment is cancelled within [X] days.
        </ArticleCallout>
      </section>

      <section id="after-no-show">
        <h2 className="font-serif text-2xl font-bold mb-4">Templates after a no-show or late cancellation</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">When a client who missed an appointment asks to rebook, the message should be calm and should state the new condition without a lecture. More wording for the no-show itself is in the <Link to="/blog/nail-tech-no-show-message-templates" className={link}>no-show message templates</Link>.</p>
        <ArticleCallout variant="info" title="Rebooking after a no-show">
          Hi [Name], thank you for your message. I&apos;m happy to rebook you. As the last appointment was missed, I need a new [$X] deposit to confirm the next one. Here is the link: [link]. I have [day] at [time] available.
        </ArticleCallout>
        <ArticleCallout variant="info" title="Full payment upfront after repeated no-shows">
          Hi [Name], I&apos;d be glad to see you again. After [two] missed appointments, I now take full payment at booking for your future appointments. You can book and pay here: [link]. With [48] hours&apos; notice I&apos;ll move the appointment to another date.
        </ArticleCallout>
        <ArticleTip>Decide in advance how many missed appointments trigger full payment upfront, and write it into your policy. A rule you set on a calm day is easier to apply than one invented in the moment. The <Link to="/tools/nail-tech-cancellation-policy-generator" className={link}>cancellation policy generator</Link> can produce the wording.</ArticleTip>
      </section>

      <section id="by-channel">
        <h2 className="font-serif text-2xl font-bold mb-4">DM, text and email versions</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The rule never changes between channels. Only the length does.</p>
        <ArticleCallout variant="info" title="Instagram or TikTok DM (short)">
          Hi [Name]! [Day] at [time] is free. A [$X] deposit confirms it and comes off your total. Book and pay here: [link]. I&apos;ll hold it until [deadline].
        </ArticleCallout>
        <ArticleCallout variant="info" title="Text message (very short)">
          Hi [Name], it&apos;s [Your name] from [Studio]. To confirm [day] at [time], please pay the [$X] deposit here: [link]. Slot held until [deadline]. Thank you!
        </ArticleCallout>
        <ArticleCallout variant="info" title="Email (full)">
          <strong>Subject:</strong> Confirm your nail appointment on [date]<br /><br />
          Hi [Name],<br /><br />
          Thank you for booking with [Studio]. Here are the details:<br /><br />
          Service: [service]<br />
          Date and time: [day], [time]<br />
          Price: [$X]<br />
          Deposit to confirm: [$X], deducted from your total on the day<br /><br />
          Pay the deposit here: [link]. The slot is held until [deadline] and released after that.<br /><br />
          If you need to reschedule, please give at least [48] hours&apos; notice and your deposit moves to the new date. With less notice, or if the appointment is missed, the deposit is kept.<br /><br />
          See you soon,<br />
          [Your name]
        </ArticleCallout>
        <ArticleCallout variant="info" title="Reminder before the deadline">
          Hi [Name], just a quick reminder that your slot on [day] at [time] is held until [deadline]. Here is the deposit link again: [link]. After that I&apos;ll release the time to my waitlist.
        </ArticleCallout>
      </section>

      <section id="when-to-send">
        <h2 className="font-serif text-2xl font-bold mb-4">When to send each message</h2>
        <ArticleTable
          headers={['Moment', 'Message to send', 'Why then']}
          rows={[
            ['Client picks a service and time', 'Deposit request with link and deadline', 'The slot is not confirmed until the deposit is paid'],
            ['A few hours before your deadline', 'One short reminder', 'Gives a busy client a fair second chance'],
            ['Deadline passed, nothing paid', 'Slot released message', 'Frees the time for someone else without an argument'],
            ['Deposit received', 'Confirmation with date, time and policy line', 'The client has a written record of what she agreed to'],
            ['You introduce deposits for the first time', 'Notice to all existing clients, ahead of the start date', 'Nobody is surprised at their next booking'],
            ['Client rebooks after a no-show', 'New deposit or full payment request', 'The condition is stated before you give up another slot'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Keep your full rules in one place you can link to. If you do not have them written yet, start with the <Link to="/blog/nail-tech-cancellation-policy" className={link}>nail tech cancellation policy guide</Link>.</p>
      </section>

      <section id="skip-the-message">
        <h2 className="font-serif text-2xl font-bold mb-4">When you do not need a message at all</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Every template above exists because the booking happens in a conversation. If the client books on a page that asks for the deposit before the appointment is confirmed, there is nothing to request and nothing to chase.</p>
        <p className="text-gray-700 leading-relaxed">That is what Nelsy does: you set a deposit or full payment per service, and the client pays it when she books from the link in your bio. Nelsy takes 0% commission, and you can try it free for 14 days, then $29.99/month. You still need a deposit message for clients who insist on booking by DM, so keep your favorite template saved as a quick reply. See how <Link to="/features/deposits" className={link}>deposits at booking</Link> work.</p>
      </section>
    </div>
  ),
});
export {};
