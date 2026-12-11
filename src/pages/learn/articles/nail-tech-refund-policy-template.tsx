import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTip, ArticleTable, ArticleSteps } from '@/components/article/ArticleBodyComponents';

const link = 'underline text-[#F52B8C]';

registerArticle({
  slug: 'nail-tech-refund-policy-template',
  title: 'Nail Tech Refund Policy Template: Deposits, Redos and Wording',
  coverTitle: 'Refund and Redo Policy',
  seoTitle: 'Nail Tech Refund Policy Template: Redos and Deposits',
  excerpt: 'A refund and redo policy template a nail tech can adapt: deposits, lifting or chips within a set number of days, change of mind and product reactions, with wording options.',
  seoDescription: 'Nail tech refund policy template you can adapt: deposits, free fixes for lifting or chips within X days, change of mind and product reactions, with wording.',
  category: 'policies-clients',
  audience: ['pros'],
  craft: 'nails',
  tags: ['refund policy', 'redo policy', 'nail tech policy', 'policy template', 'client complaints'],
  heroImage: 'linear-gradient(135deg, #FFF0F5 0%, #FBCFE8 100%)',
  heroImageAlt: 'Nail tech refund policy template',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  publishedAt: '2026-12-03',
  updatedAt: '2026-12-03',
  tldr: {
    answer: 'A nail tech refund policy usually offers a free fix within a set number of days for problems with the work, and explains what happens to deposits, change-of-mind requests and product reactions.',
    detail: 'The template below is a starting point to adapt, not legal advice. Consumer law differs by country and state and can give clients rights that no policy can remove, so check the rules where you work.',
    points: [
      { label: 'Fix first', text: 'A repair within [X] days is the usual first remedy for lifting or chips.' },
      { label: 'Deposits', text: 'Say when a deposit moves to a new date and when it is kept.' },
      { label: 'Reactions', text: 'Stop the service, remove the product if it is safe to do so, and tell the client to seek medical advice.' },
    ],
  },
  toc: [
    { id: 'before-you-copy', label: 'Before you copy this template' },
    { id: 'what-to-cover', label: 'What a refund and redo policy covers' },
    { id: 'template', label: 'The template' },
    { id: 'wording-options', label: 'Wording options for each clause' },
    { id: 'handling-a-request', label: 'How to handle a refund request' },
    { id: 'where-to-show-it', label: 'Where to show the policy' },
  ],
  relatedSlugs: ['what-to-do-when-nail-client-complains', 'nail-tech-booking-policy-template', 'nail-tech-deposit-policy', 'nail-tech-cancellation-policy'],
  faq: [
    { q: 'Do nail techs have to give refunds?', a: 'It depends on the law where you work and on what went wrong. In many places a client has rights when a service was not carried out with reasonable care, whatever your policy says. A written policy sets out what you offer on top of that, such as a free fix within a set number of days. This is general information, not legal advice.' },
    { q: 'What is a redo policy for nails?', a: 'A redo (or fix) policy says that if the work fails within a stated period, for example lifting or a chip within [X] days, the client can come back and you repair the affected nails free of charge. It normally asks the client to contact you within that period and not to remove or have the set altered elsewhere first.' },
    { q: 'How many days should I allow for free fixes?', a: 'There is no single standard. Choose a period you can honor for every client and that matches the services you offer, and write it as a number of days so nobody has to interpret it. State it on your booking page and in your aftercare message.' },
    { q: 'Can a deposit be non-refundable?', a: 'Many nail techs keep the deposit for late cancellations and no-shows and move it to a new date when the client gives enough notice. Whether a deposit can be kept in every case depends on local consumer rules, so keep the amount proportionate and make sure the client saw the rule before paying.' },
    { q: 'What should I do if a client has a reaction to a product?', a: 'Stop the service, remove the product if it is safe to do so, advise the client to seek medical advice, and write down what was used and what happened. Then follow your insurer\'s instructions and the product manufacturer\'s guidance. A refund policy cannot replace those steps and is not medical advice.' },
  ],
  relatedFeatureSlugs: ['deposits', 'bookings'],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="before-you-copy">
        <h2 className="font-serif text-2xl font-bold mb-4">Before you copy this template</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A refund policy does two jobs. It tells clients what you will do when something goes wrong, and it stops you from deciding under pressure, in the middle of a tense message thread.</p>
        <ArticleCallout variant="warning" title="A template, not legal advice">
          Everything on this page is a template to adapt. It is not legal advice. Consumer law varies by country, and in some countries by state or province, and it can give clients rights that a policy cannot take away. Before you publish your policy, read the official consumer guidance for the place where you work, and ask your insurer or a qualified adviser if you are unsure.
        </ArticleCallout>
        <p className="text-gray-700 leading-relaxed">Replace every bracket with your own choice. The numbers in brackets are placeholders, not recommendations.</p>
      </section>

      <section id="what-to-cover">
        <h2 className="font-serif text-2xl font-bold mb-4">What a refund and redo policy covers</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Most refund questions a nail tech receives fall into five situations. A policy that answers each one in a sentence or two is enough.</p>
        <ArticleTable
          headers={['Situation', 'What the policy should say']}
          rows={[
            ['Deposit, cancellation with notice', 'Whether the deposit moves to a new date or is refunded'],
            ['Deposit, late cancellation or no-show', 'That the deposit is kept, and what "late" means in hours'],
            ['Lifting, chips or breakage soon after the appointment', 'A free fix within [X] days, how to ask for it, and what is excluded'],
            ['Change of mind about color, shape or design', 'That this is not a fault, and what a change costs'],
            ['Reaction to a product', 'That you stop, remove the product if it is safe to do so, and what happens to the payment'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Deposits and cancellations are covered in detail in the <Link to="/blog/nail-tech-cancellation-policy" className={link}>nail tech cancellation policy guide</Link>. This page focuses on what happens after the service.</p>
      </section>

      <section id="template">
        <h2 className="font-serif text-2xl font-bold mb-4">The template</h2>
        <ArticleCallout variant="info" title="Short version (booking page)">
          If something is not right with your nails, message me within [X] days and I&apos;ll fix it free of charge. Refunds are not given for change of mind. Deposits are kept for cancellations with less than [48] hours&apos; notice and for no-shows.
        </ArticleCallout>
        <ArticleCallout variant="info" title="Full version (policy page or confirmation email)">
          <strong>Refund and redo policy: [Studio name]</strong><br /><br />
          <strong>1. Fixes.</strong> I want you to love your nails. If you notice lifting, chipping or a broken nail within [X] days of your appointment, send me a photo at [contact] and I&apos;ll book you in for a free fix of the affected nails.<br /><br />
          <strong>2. What a free fix does not cover.</strong> Damage caused by accidents, picking or biting, nails used as tools, or not following the aftercare advice; sets that have been removed or altered by you or another nail tech; and requests made after [X] days. These repairs are charged at [$X] per nail.<br /><br />
          <strong>3. Change of mind.</strong> Please tell me during the appointment if you would like a different color, shape or length, so I can change it before we finish. Once you have approved the finished set, a change of color, shape or design is a new service at the usual price.<br /><br />
          <strong>4. Refunds.</strong> My first step is always to put the work right. If a fix is not possible, I&apos;ll offer [a partial refund / a full refund / a credit toward a future appointment] for the affected service. Refunds are made to the original payment method.<br /><br />
          <strong>5. Deposits.</strong> Your deposit comes off your final price. With at least [48] hours&apos; notice, it moves to your new appointment. With less notice, or if the appointment is missed, the deposit is kept.<br /><br />
          <strong>6. Reactions and sensitivities.</strong> Please tell me before your appointment about any known allergy or past reaction to nail products. If you feel itching, burning or discomfort during the service, tell me straight away and I&apos;ll stop. If a reaction appears afterwards, contact me and seek medical advice. [State what you offer here: for example removal free of charge where it is safe to do so.]<br /><br />
          <strong>7. Your legal rights.</strong> Nothing in this policy limits any rights you have under consumer law.
        </ArticleCallout>
        <ArticleTip>Clause 7 matters. It tells the client, and reminds you, that the policy sits on top of the law and does not replace it.</ArticleTip>
      </section>

      <section id="wording-options">
        <h2 className="font-serif text-2xl font-bold mb-4">Wording options for each clause</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The same rule can be written strictly or warmly. Pick the tone that sounds like you, and use it everywhere.</p>
        <ArticleTable
          headers={['Clause', 'Firm wording', 'Warm wording']}
          rows={[
            ['Free fix window', '"Repairs are free within [X] days of the appointment. After that, repairs are charged per nail."', '"If anything lifts or chips in the first [X] days, message me and I\'ll sort it for free."'],
            ['How to ask', '"Send a photo to [contact] within [X] days. Fixes are by appointment only."', '"Just send me a quick photo and we\'ll find a time that suits you."'],
            ['Change of mind', '"No refunds are given for change of mind after the service is approved."', '"Not sure about the color? Tell me before we finish and I\'ll happily change it."'],
            ['Refund when a fix fails', '"If the work cannot be corrected, a refund of the affected service is offered."', '"If I can\'t put it right, I\'ll refund the part of the service that went wrong."'],
            ['Work altered elsewhere', '"Sets removed or altered by another technician are not eligible for a fix or refund."', '"Please come back to me first: I can only fix my own work if nobody else has changed it."'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Whichever wording you choose, give clients clear aftercare advice at the appointment, because your exclusions refer to it. The <Link to="/blog/nail-tech-aftercare-guide" className={link}>nail tech aftercare guide</Link> has a version you can send.</p>
      </section>

      <section id="handling-a-request">
        <h2 className="font-serif text-2xl font-bold mb-4">How to handle a refund request</h2>
        <ArticleSteps
          steps={[
            { title: 'Reply the same day, without deciding yet', body: 'Thank the client for telling you and ask for a clear photo of the nails. A quick, calm reply lowers the temperature before you discuss money.' },
            { title: 'Check the date and the photo against your policy', body: 'Is it inside your fix window? Does the photo show a problem with the work, or damage your policy excludes? Has anyone else touched the set?' },
            { title: 'Offer the fix first', body: 'Give two appointment times. Most complaints about lifting or a chip end here, with the client happy and still on your books.' },
            { title: 'If a fix is not possible, apply your refund clause', body: 'Offer what your policy says: a partial refund, a full refund or a credit. Confirm it in writing and send it to the original payment method.' },
            { title: 'Write it down', body: 'Note the date, the nails affected, what you offered and what the client accepted. If the same problem comes back with other clients, the pattern points to a product or prep issue worth checking.' },
          ]}
        />
        <ArticleCallout variant="tip" title="Reply script">
          &quot;Thank you for letting me know, and I&apos;m sorry your nails aren&apos;t perfect. Could you send me a photo? If it is something I can fix, I&apos;ll book you in free of charge this week. I have [day] at [time] or [day] at [time].&quot;
        </ArticleCallout>
        <p className="text-gray-700 leading-relaxed">For conversations that become difficult, see <Link to="/blog/what-to-do-when-nail-client-complains" className={link}>what to do when a nail client complains</Link>.</p>
      </section>

      <section id="where-to-show-it">
        <h2 className="font-serif text-2xl font-bold mb-4">Where to show the policy</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A policy the client never saw is hard to rely on. Put it where she will read it before she pays and again after the appointment.</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Booking page:</strong> the short version, visible before the client confirms.</li>
          <li><strong>Confirmation message:</strong> a link to the full version.</li>
          <li><strong>Aftercare message:</strong> one line with the fix window and how to contact you.</li>
          <li><strong>Instagram Highlight:</strong> a &quot;Policies&quot; Highlight for clients who look before they book.</li>
        </ol>
        <p className="text-gray-700 leading-relaxed">Nelsy helps with the deposit part of this: the client <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">pays a deposit</Link> or the full price when she books from the link in your bio, so the deposit rule is applied before the appointment is confirmed. Nelsy does not decide refunds for you. Your policy does. If you still need the cancellation side written, use the <Link to="/tools/nail-tech-cancellation-policy-generator" className={link}>cancellation policy generator</Link>, and read how <Link to="/no-show-protection-for-nail-techs" className={link}>no-show protection for nail techs</Link> works.</p>
      </section>
    </div>
  ),
});
export {};
