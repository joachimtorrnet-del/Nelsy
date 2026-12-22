import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTip, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

const link = 'underline text-[#F52B8C]';

registerArticle({
  slug: 'nail-tech-consent-and-patch-test-form',
  title: 'Nail Tech Consent Form and Patch Test Record: Template to Adapt',
  coverTitle: 'Consent and Patch Test Form',
  seoTitle: 'Nail Tech Consent Form and Patch Test Record Template',
  excerpt: 'What a nail tech consent form and a patch test record usually contain, with a template you can adapt, and who decides when a patch test is required.',
  seoDescription: 'Nail tech consent form and patch test record: what each usually contains, a template to adapt, and who decides when a patch test is needed. Not legal advice.',
  category: 'policies-clients',
  audience: ['pros'],
  craft: 'nails',
  tags: ['consent form', 'patch test', 'client record', 'nail tech forms', 'client consultation'],
  heroImage: 'linear-gradient(135deg, #EFF6FF 0%, #BFDBFE 100%)',
  heroImageAlt: 'Nail tech consent form and patch test record',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  publishedAt: '2026-12-03',
  updatedAt: '2026-12-03',
  tldr: {
    answer: 'A nail tech consent form records who the client is, what she told you about her health and past reactions, which service she agreed to, and her signature and the date.',
    detail: 'A patch test record notes the product tested, where and when, and the result. This page is a template to adapt, not legal or medical advice: product instructions, your insurer and local rules decide when a patch test is required.',
    points: [
      { label: 'Consent form', text: 'Details, health questions, service agreed, aftercare received, signature and date.' },
      { label: 'Patch test record', text: 'Product and batch, test area, date and time, result, signatures.' },
      { label: 'Who decides', text: 'The product manufacturer, your insurer and your local licensing authority.' },
    ],
  },
  toc: [
    { id: 'read-this-first', label: 'Read this first' },
    { id: 'consent-form-contents', label: 'What a consent form usually contains' },
    { id: 'consent-template', label: 'Consent form template' },
    { id: 'patch-test-record', label: 'What a patch test record usually contains' },
    { id: 'patch-test-template', label: 'Patch test record template' },
    { id: 'when-required', label: 'Who decides when a patch test is required' },
    { id: 'storing-forms', label: 'Storing and updating forms' },
  ],
  relatedSlugs: ['nail-tech-client-card-system', 'nail-tech-aftercare-guide', 'nail-tech-booking-policy-template', 'how-to-start-a-nail-business-2026'],
  faq: [
    { q: 'Do nail techs need a consent form?', a: 'Whether a form is required depends on your local licensing rules and on your insurance policy, so check both. Many nail techs use one in any case, because it creates a written record of what the client told you and what she agreed to before the service started. This is general information, not legal advice.' },
    { q: 'What should a nail consent form include?', a: 'Usually the client\'s contact details, questions about allergies, skin and nail conditions and past reactions, the service agreed, a statement that she has been given aftercare advice, and her signature and the date. Your insurer may ask for specific questions, so compare your form with your policy wording.' },
    { q: 'Do I need to patch test for gel or acrylic nails?', a: 'Follow the instructions of the product you use, the conditions of your insurance and any rule from your local licensing authority. Those three sources decide whether and how a test is carried out. If they do not agree, apply the strictest one and ask your insurer to confirm in writing.' },
    { q: 'How long should I keep consent forms?', a: 'Retention periods come from your insurer and from the data protection rules where you work, and they differ from place to place. Ask your insurer how long it expects records to be kept, store forms securely, and do not keep health details longer than you need to.' },
    { q: 'Can a consent form protect me if a client has a reaction?', a: 'A signed form shows what you asked and what the client told you. It does not remove your responsibility to work with reasonable care or to follow product instructions, and it does not waive a client\'s legal rights. Treat it as a record, not as a shield.' },
  ],
  relatedFeatureSlugs: ['crm', 'bookings'],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="read-this-first">
        <h2 className="font-serif text-2xl font-bold mb-4">Read this first</h2>
        <ArticleCallout variant="warning" title="Not legal or medical advice">
          This page describes what consent forms and patch test records usually contain and gives a template to adapt. It is not legal advice and it is not medical advice. The instructions supplied with each product, the conditions of your insurance policy and the rules of your state board or local authority decide when a patch test is required and what your records must contain. Check those sources before you use any form.
        </ArticleCallout>
        <p className="text-gray-700 leading-relaxed">With that said, a clear form is useful for a simple reason: it makes you ask the same questions of every client, and it leaves a dated record of the answers. Replace every bracket in the templates with your own details.</p>
      </section>

      <section id="consent-form-contents">
        <h2 className="font-serif text-2xl font-bold mb-4">What a consent form usually contains</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A consent form is filled in before the first service and reviewed when anything changes. It normally has six parts.</p>
        <ArticleTable
          headers={['Part', 'What it records', 'Why it is there']}
          rows={[
            ['Client details', 'Name, phone, email, and a parent or guardian for a minor if your rules allow the service', 'So you can contact the client and identify the record'],
            ['Health and history questions', 'Known allergies, skin or nail conditions, past reactions to nail products, anything else the client wants you to know', 'So you can decide whether to proceed, adapt the service or refer the client to a medical professional'],
            ['Service agreed', 'The service, the product system, any add-ons', 'So there is no doubt about what was requested'],
            ['Information given', 'That you explained the service, the risks named in the product instructions, and the aftercare', 'So the consent is informed'],
            ['Consent statement', 'A short statement the client agrees to', 'The actual consent'],
            ['Signature and date', 'Client signature, your name, the date', 'Shows when the form was completed'],
          ]}
        />
        <ArticleTip>Ask only what you need for the service. Health details are sensitive information, and in many places data protection rules apply to how you collect and keep them.</ArticleTip>
      </section>

      <section id="consent-template">
        <h2 className="font-serif text-2xl font-bold mb-4">Consent form template</h2>
        <ArticleCallout variant="info" title="Client consent form: [Studio name]">
          <strong>Client details</strong><br />
          Full name: [ ]<br />
          Phone: [ ] Email: [ ]<br />
          Date of birth (if required by your local rules or insurer): [ ]<br /><br />
          <strong>Health and history</strong> (answer yes or no, and give details for any yes)<br />
          Do you have any known allergies, including to nail products, adhesives or latex? [ ]<br />
          Have you ever had a reaction to a nail service or product? [ ]<br />
          Do you have any skin or nail condition on your hands or feet at the moment? [ ]<br />
          Is there anything about your health you would like me to know before we start? [ ]<br /><br />
          <strong>Service</strong><br />
          Service booked: [ ]<br />
          Product system: [ ]<br /><br />
          <strong>Consent</strong><br />
          I confirm that the information above is accurate to the best of my knowledge, and I will tell [Your name] if it changes.<br />
          The service has been explained to me, and I have had the chance to ask questions.<br />
          I have received aftercare advice.<br />
          I understand that I should tell [Your name] straight away if I feel itching, burning or discomfort during the service.<br />
          I agree to receive the service described above.<br /><br />
          Client signature: [ ] Date: [ ]<br />
          Nail tech: [ ] Date: [ ]
        </ArticleCallout>
        <p className="text-gray-700 leading-relaxed">Add or remove questions to match what your insurer and your product instructions ask for. If a client answers yes to a health question and you are not sure whether to proceed, do not guess: ask her to check with a medical professional first. For the wider first-appointment conversation (lifestyle, shape, length, design), a separate <Link to="/tools/nail-tech-client-consultation-form" className={link}>client consultation form</Link> keeps the consent form short.</p>
      </section>

      <section id="patch-test-record">
        <h2 className="font-serif text-2xl font-bold mb-4">What a patch test record usually contains</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A patch test record is a separate, shorter document. Where a test is carried out, the record shows what was tested, how and when, and what was observed. The method itself (where the product is applied, how long to wait, what counts as a reaction) comes from the product instructions, not from this page.</p>
        <ArticleChecklist
          title="A patch test record usually notes"
          items={[
            'Client name and the date and time of the test.',
            'The product tested: brand, product name and batch number if shown.',
            'The area where the product was applied.',
            'The method used, as stated in the product instructions.',
            'The waiting period stated in the product instructions.',
            'The result, and the date and time it was checked.',
            'What was decided: proceed, do not proceed, or seek medical advice first.',
            'Signatures of the client and the nail tech.',
          ]}
        />
      </section>

      <section id="patch-test-template">
        <h2 className="font-serif text-2xl font-bold mb-4">Patch test record template</h2>
        <ArticleCallout variant="info" title="Patch test record: [Studio name]">
          Client name: [ ]<br />
          Date and time of test: [ ]<br />
          Product tested (brand, name, batch number): [ ]<br />
          Area of application: [ ]<br />
          Method followed (from the product instructions): [ ]<br />
          Waiting period stated in the product instructions: [ ]<br /><br />
          Result checked on (date and time): [ ]<br />
          Result: no reaction observed / reaction observed (describe): [ ]<br />
          Decision: proceed with service / do not proceed / client advised to seek medical advice: [ ]<br /><br />
          I confirm that the test was carried out as described and that I reported the result accurately.<br />
          Client signature: [ ] Date: [ ]<br />
          Nail tech: [ ] Date: [ ]
        </ArticleCallout>
        <ArticleCallout variant="warning" title="If a client reports a reaction">
          Do not carry out the service. Advise the client to seek medical advice, note what happened on the record, and follow your insurer&apos;s and the manufacturer&apos;s instructions. Do not try to diagnose the reaction yourself.
        </ArticleCallout>
      </section>

      <section id="when-required">
        <h2 className="font-serif text-2xl font-bold mb-4">Who decides when a patch test is required</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">There is no single answer that applies to every product and every place, which is why this page does not give one. Three sources decide, and you should check all three.</p>
        <ArticleTable
          headers={['Source', 'What to look for', 'Where to find it']}
          rows={[
            ['Product manufacturer', 'Whether a test is instructed, how to do it and how long to wait', 'The label, the leaflet and the safety data sheet for each product'],
            ['Your insurer', 'Whether cover depends on a test or a signed form, and how often it must be repeated', 'Your policy wording, or ask the insurer in writing'],
            ['State board or local authority', 'Any record-keeping or consent requirement for your license', 'The official website of your licensing authority'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">If the three sources differ, apply the strictest one. When you change product system, read the new instructions before the first client, because the answer may change with the product.</p>
      </section>

      <section id="storing-forms">
        <h2 className="font-serif text-2xl font-bold mb-4">Storing and updating forms</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Keep forms private.</strong> Paper forms go in a locked place, digital forms behind a password. Health answers are not something to leave on the desk.</li>
          <li><strong>Review at each change.</strong> Ask &quot;Has anything changed with your health or allergies since last time?&quot; and note the date of the answer.</li>
          <li><strong>Redo the form for a new service or product system.</strong> Consent given for a gel manicure does not describe an acrylic full set.</li>
          <li><strong>Follow your insurer on retention.</strong> How long records are kept depends on your insurer and on local data protection rules.</li>
          <li><strong>Send the form before the appointment.</strong> A client who fills it in at home answers more carefully than one balancing a clipboard at your desk.</li>
        </ul>
        <p className="text-gray-700 mb-4 leading-relaxed">Nelsy is not a consent form tool, and it is better to say so plainly. What it covers is the booking side: clients book from the link in your bio, <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">pay a deposit</Link> or the full price, receive an <Link to="/appointment-reminders-for-nail-techs" className="underline text-[#F52B8C]">email reminder</Link> 24 hours before, and appear in your <Link to="/client-management-for-nail-techs" className="underline text-[#F52B8C]">client list</Link>. Keep your signed forms in whatever system your insurer accepts, and file them under the same client name. If forms inside the booking tool matter to you, Acuity includes custom client forms on every plan: see our <Link to="/acuity-alternative-nail-techs" className="underline text-[#F52B8C]">Acuity alternative for nail techs</Link>.</p>
        <p className="text-gray-700 leading-relaxed">Next, put your other rules in writing with the <Link to="/blog/nail-tech-booking-policy-template" className={link}>booking policy template</Link> and the <Link to="/blog/nail-tech-cancellation-policy" className={link}>cancellation policy guide</Link>, and see how a <Link to="/blog/nail-tech-client-card-system" className={link}>client card system</Link> keeps service notes in one place.</p>
      </section>
    </div>
  ),
});
export {};
