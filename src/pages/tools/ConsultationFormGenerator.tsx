import { useEffect, useId, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import ToolPage, { Prose } from '@/components/tools/ToolPage';
import { LabeledInput, ActionButton } from '@/components/tools/toolFields';

const PINK = '#F52B8C';
const link = 'underline text-[#F52B8C]';

type Field =
  | { kind: 'line'; label: string }
  | { kind: 'lines'; label: string }
  | { kind: 'choice'; label: string; options: string[] }
  | { kind: 'text'; text: string };

type SectionKey = 'contact' | 'history' | 'allergies' | 'medical' | 'lifestyle' | 'photo' | 'signature';

interface FormSection {
  key: SectionKey;
  title: string;
  hint: string;
  fields: Field[];
}

const YES_NO = ['Yes', 'No'];

const SECTIONS: FormSection[] = [
  {
    key: 'contact',
    title: 'Contact details',
    hint: 'Name, phone, email, date',
    fields: [
      { kind: 'line', label: 'Full name' },
      { kind: 'line', label: 'Phone' },
      { kind: 'line', label: 'Email' },
      { kind: 'line', label: 'Date of birth (optional)' },
      { kind: 'choice', label: 'Best way to contact you', options: ['Text', 'Call', 'Email', 'Instagram'] },
      { kind: 'line', label: 'Date of this consultation' },
    ],
  },
  {
    key: 'history',
    title: 'Nail history',
    hint: 'Current nails, past services, habits',
    fields: [
      { kind: 'choice', label: 'What is on your nails today?', options: ['Nothing', 'Regular polish', 'Gel polish', 'Builder gel', 'Acrylic', 'Soft gel tips', 'Other'] },
      { kind: 'line', label: 'When was your last nail service, and where?' },
      { kind: 'choice', label: 'Has a nail product ever caused you a problem (lifting, soreness, itching, damage)?', options: YES_NO },
      { kind: 'lines', label: 'If yes, what happened?' },
      { kind: 'choice', label: 'Do you bite or pick your nails or the skin around them?', options: YES_NO },
      { kind: 'lines', label: 'Anything else about your natural nails I should know?' },
    ],
  },
  {
    key: 'allergies',
    title: 'Allergies and sensitivities',
    hint: 'Known reactions to products',
    fields: [
      { kind: 'choice', label: 'Do you have any known allergy?', options: YES_NO },
      { kind: 'lines', label: 'If yes, to what?' },
      { kind: 'choice', label: 'Have you ever reacted to any of these?', options: ['Gel or acrylic products', 'Nail glue or adhesives', 'Plasters or tape', 'Latex', 'Fragrance', 'Nail polish remover or acetone', 'None that I know of'] },
      { kind: 'lines', label: 'Describe any past reaction (redness, itching, swelling, blisters)' },
      { kind: 'choice', label: 'Is your skin sensitive or easily irritated?', options: YES_NO },
    ],
  },
  {
    key: 'medical',
    title: 'Medical notes relevant to nail services',
    hint: 'Only what matters for the appointment',
    fields: [
      { kind: 'text', text: 'Share only what you are comfortable sharing. This helps me decide whether a service is suitable today or whether you should check with a health professional first.' },
      { kind: 'choice', label: 'Do you have a condition that affects your skin, nails, circulation or healing?', options: YES_NO },
      { kind: 'choice', label: 'Do you currently have any cut, infection, wart or irritation on your hands or feet?', options: YES_NO },
      { kind: 'choice', label: 'Are you taking any medication that affects your skin or nails?', options: YES_NO },
      { kind: 'choice', label: 'Are you pregnant or breastfeeding?', options: ['Yes', 'No', 'Prefer not to say'] },
      { kind: 'lines', label: 'Details for any "yes" above' },
    ],
  },
  {
    key: 'lifestyle',
    title: 'Lifestyle and preferences',
    hint: 'Work, hobbies, length, shape, style',
    fields: [
      { kind: 'line', label: 'Your work and hobbies (typing, gym, childcare, water, cleaning products)' },
      { kind: 'choice', label: 'Preferred length', options: ['Short', 'Medium', 'Long', 'Not sure'] },
      { kind: 'choice', label: 'Preferred shape', options: ['Square', 'Squoval', 'Round', 'Oval', 'Almond', 'Coffin', 'Stiletto', 'Not sure'] },
      { kind: 'choice', label: 'Style you like', options: ['Natural', 'One colour', 'French', 'Nail art', 'Not sure'] },
      { kind: 'line', label: 'How often would you like to come back?' },
      { kind: 'lines', label: 'What would you like from your nails (stronger, longer, low upkeep, a special occasion)?' },
    ],
  },
  {
    key: 'photo',
    title: 'Photo consent',
    hint: 'Permission to take and share photos',
    fields: [
      { kind: 'choice', label: 'May I take photos or videos of your nails?', options: YES_NO },
      { kind: 'choice', label: 'May I share them on my social media and website?', options: ['Yes', 'Yes, without tagging me', 'No'] },
      { kind: 'line', label: 'Your social media handle, if you would like to be tagged' },
      { kind: 'text', text: 'You can change your mind at any time by telling me. I will stop sharing new photos and remove existing posts on request.' },
    ],
  },
  {
    key: 'signature',
    title: 'Signature',
    hint: 'Declaration, signature and date',
    fields: [
      { kind: 'text', text: 'I confirm that the information above is correct to the best of my knowledge, and I will tell my nail technician if anything changes before a future appointment.' },
      { kind: 'line', label: 'Client name' },
      { kind: 'line', label: 'Client signature' },
      { kind: 'line', label: 'Date' },
      { kind: 'line', label: 'Nail technician' },
    ],
  },
];

const BLANK = '______________________________';

function fieldToText(f: Field): string[] {
  switch (f.kind) {
    case 'line':
      return [`${f.label}: ${BLANK}`];
    case 'lines':
      return [`${f.label}:`, BLANK + BLANK, BLANK + BLANK];
    case 'choice':
      return [`${f.label}`, `   ${f.options.map((o) => `[ ] ${o}`).join('   ')}`];
    case 'text':
      return [f.text];
  }
}

function formToText(title: string, business: string, sections: FormSection[]): string {
  const out: string[] = [title.toUpperCase()];
  if (business) out.push(business);
  for (const s of sections) {
    out.push('', '', s.title.toUpperCase(), '-'.repeat(s.title.length));
    for (const f of s.fields) out.push('', ...fieldToText(f));
  }
  return out.join('\n');
}

/** The form as the client sees it: used for the on-screen preview and for the printed page. */
function FormSheet({ title, business, sections }: { title: string; business: string; sections: FormSection[] }) {
  return (
    <div className="text-[#1A1A1A]">
      <p className="font-serif text-2xl font-bold leading-tight">{title}</p>
      {business && <p className="text-sm text-gray-600 mt-1">{business}</p>}
      {sections.map((s) => (
        <section key={s.key} className="mt-6" style={{ breakInside: 'avoid' }}>
          <h3 className="text-sm font-bold uppercase tracking-wider border-b-2 border-[#1A1A1A] pb-1 mb-3">{s.title}</h3>
          <div className="space-y-3">
            {s.fields.map((f, i) => {
              if (f.kind === 'text') return <p key={i} className="text-sm leading-relaxed text-gray-700">{f.text}</p>;
              if (f.kind === 'line') {
                return (
                  <div key={i} className="flex flex-wrap items-end gap-x-2 text-sm">
                    <span className="font-medium">{f.label}</span>
                    <span className="flex-1 min-w-[120px] border-b border-gray-400 h-5" aria-hidden="true" />
                  </div>
                );
              }
              if (f.kind === 'lines') {
                return (
                  <div key={i} className="text-sm">
                    <span className="font-medium">{f.label}</span>
                    <span className="block border-b border-gray-400 h-7" aria-hidden="true" />
                    <span className="block border-b border-gray-400 h-7" aria-hidden="true" />
                  </div>
                );
              }
              return (
                <div key={i} className="text-sm">
                  <p className="font-medium">{f.label}</p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-gray-700">
                    {f.options.map((o) => (
                      <span key={o} className="inline-flex items-center gap-1.5">
                        <span className="inline-block w-3.5 h-3.5 border border-gray-500 rounded-sm flex-shrink-0" aria-hidden="true" />
                        {o}
                      </span>
                    ))}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

const DEFAULT_ON: Record<SectionKey, boolean> = {
  contact: true, history: true, allergies: true, medical: true, lifestyle: true, photo: true, signature: true,
};

export default function ConsultationFormGenerator() {
  const groupId = useId();
  const [enabled, setEnabled] = useState(DEFAULT_ON);
  const [business, setBusiness] = useState('');
  const [printing, setPrinting] = useState(false);

  // The printable sheet is mounted only while the browser prints, so nothing extra sits in the page otherwise.
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);

  const title = 'Nail Client Consultation Form';
  const sections = SECTIONS.filter((s) => enabled[s.key]);
  const text = formToText(title, business.trim(), sections);
  const empty = sections.length === 0;

  const calculator = (
    <div className="grid md:grid-cols-5 gap-6">
      <div className="md:col-span-2 bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-5 shadow-sm self-start">
        <h2 className="text-base font-bold text-gray-900">Build your form</h2>
        <LabeledInput label="Business name (optional)" value={business} onChange={setBusiness} placeholder="e.g. Nails by Maya" hint="Shown under the form title" />
        <fieldset>
          <legend className="block text-sm font-semibold text-gray-700 mb-2">Sections to include</legend>
          <div className="space-y-2">
            {SECTIONS.map((s) => {
              const id = `${groupId}-${s.key}`;
              return (
                <label
                  key={s.key}
                  htmlFor={id}
                  className={`flex items-center gap-3 min-h-[44px] rounded-xl border-2 px-3 py-2 cursor-pointer transition-colors ${enabled[s.key] ? 'border-pink-300 bg-[#FFF7FA]' : 'border-gray-200 bg-white'}`}
                >
                  <input
                    id={id}
                    type="checkbox"
                    checked={enabled[s.key]}
                    onChange={(e) => setEnabled((prev) => ({ ...prev, [s.key]: e.target.checked }))}
                    className="w-5 h-5 flex-shrink-0"
                    style={{ accentColor: PINK }}
                  />
                  <span>
                    <span className="block text-sm font-semibold text-gray-900">{s.title}</span>
                    <span className="block text-xs text-gray-500">{s.hint}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 leading-relaxed">
          This is a template, not legal or medical advice. Rules on client records, consent and health information vary by place: check what applies where you work and adapt the wording.
        </p>
      </div>

      <div className="md:col-span-3 bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">Your form</h2>
            <p className="text-xs text-gray-500" aria-live="polite">{sections.length} of {SECTIONS.length} sections</p>
          </div>
          {!empty && (
            <div className="flex flex-wrap gap-2">
              <ActionButton label="Copy as text" text={text} primary />
              <ActionButton label="Print" onClick={() => window.print()} />
            </div>
          )}
        </div>
        {empty ? (
          <p className="rounded-xl bg-gray-50 border border-gray-200 p-5 text-sm text-gray-600">Tick at least one section to build your form.</p>
        ) : (
          <div className="rounded-xl border border-gray-200 p-4 sm:p-6" data-testid="form-preview">
            <FormSheet title={title} business={business.trim()} sections={sections} />
          </div>
        )}
      </div>

      {printing && !empty && createPortal(
        <div id="consultation-form-print" style={{ padding: '0 4mm', background: '#fff' }}>
          <style>{'@media print { #root { display: none !important; } @page { margin: 14mm; } } @media screen { #consultation-form-print { display: none; } }'}</style>
          <FormSheet title={title} business={business.trim()} sections={sections} />
        </div>,
        document.body,
      )}
    </div>
  );

  return (
    <ToolPage
      slug="nail-tech-client-consultation-form"
      name="Nail Tech Client Consultation Form"
      seoTitle="Nail Tech Client Consultation Form: Free Template"
      seoDescription="Free nail client consultation form generator: tick the sections you need, from nail history and allergies to photo consent, then copy or print it."
      h1="Nail Tech Client Consultation Form Generator"
      intro="Build a consultation form for new nail clients in a minute. Tick the sections you want, from contact details to allergies, photo consent and a signature line, then copy the form as text or print it."
      calculator={calculator}
      toc={[
        { id: 'how-to-use', label: 'How to use it' },
        { id: 'sections', label: 'What each section is for' },
        { id: 'when', label: 'When to use the form' },
        { id: 'keep', label: 'Keeping the answers' },
      ]}
      faq={[
        { q: 'What should a nail client consultation form include?', a: 'A consultation form can cover contact details, nail history, allergies and sensitivities, medical notes that matter for nail services, lifestyle and preferences, photo consent and a signature. This generator lets you tick the ones you want and leaves out the rest.' },
        { q: 'Is this consultation form free to use?', a: 'Yes. You can copy it, print it and change the wording for your own business without signing up. It is a starting template, so read it through and adapt it before you give it to clients.' },
        { q: 'Is this form a legal document?', a: 'No. It is a template to help you ask consistent questions, not legal or medical advice. Rules on consent, client records and health information vary by country, state and licensing body, and your insurer may ask for specific wording. Check what applies where you work.' },
        { q: 'Can I use the form digitally instead of printing it?', a: 'Yes. Use "Copy as text" and paste the form into a document, a notes app, an email or an online form builder. The printed version has tick boxes and lines to fill in by hand.' },
        { q: 'Why ask about allergies before a nail service?', a: 'So you know about past reactions before you choose products for a client. The form only records what the client tells you. It does not replace a patch test, the product instructions or medical advice.' },
        { q: 'How often should a client fill in a new form?', a: 'A sensible approach is once before the first appointment, then again whenever something changes: a new allergy, a new medication, a pregnancy or a long gap between visits. The signature section asks clients to tell you about changes.' },
      ]}
      cta={{ title: 'Keep every client in one place', text: 'With Nelsy, clients book from the link in your bio, pay a deposit or the full price at booking, and land in your client list. 0% Nelsy commission.' }}
      related={[
        { label: 'Client management for nail techs', href: '/client-management-for-nail-techs' },
        { label: 'How to create a nail client experience', href: '/blog/how-to-create-nail-client-experience' },
        { label: 'How to set boundaries with nail clients', href: '/blog/how-to-set-boundaries-with-nail-clients' },
        { label: 'Cancellation policy generator', href: '/tools/nail-tech-cancellation-policy-generator' },
      ]}
    >
      <Prose id="how-to-use" title="How to use it">
        <ol className="list-decimal list-inside space-y-2">
          <li><strong>Add your business name</strong> if you want it under the title.</li>
          <li><strong>Tick the sections you need.</strong> The form updates as you go.</li>
          <li><strong>Copy it as text</strong> to paste into a document or an online form, or <strong>print it</strong> for clients to fill in by hand.</li>
          <li><strong>Read it through and adapt the wording</strong> to your services and to the rules where you work.</li>
        </ol>
      </Prose>

      <Prose id="sections" title="What each section is for">
        <ul className="list-disc list-inside space-y-2">
          <li><strong>Contact details:</strong> who the client is and how to reach her about an appointment.</li>
          <li><strong>Nail history:</strong> what is on her nails now and how past services went, so you can plan removal and prep time.</li>
          <li><strong>Allergies and sensitivities:</strong> reactions she already knows about, recorded before you pick products.</li>
          <li><strong>Medical notes:</strong> only what is relevant to a nail service. If an answer worries you, the safe step is to ask the client to check with a health professional.</li>
          <li><strong>Lifestyle and preferences:</strong> her work, hobbies and taste, which guide length, shape and style.</li>
          <li><strong>Photo consent:</strong> a clear yes or no before you post her nails.</li>
          <li><strong>Signature:</strong> the client confirms her answers and agrees to tell you about changes.</li>
        </ul>
      </Prose>

      <Prose id="when" title="When to use the form">
        <p>A consultation form is most useful before a first appointment, when you know nothing about the client yet. Sending it ahead of time keeps the appointment itself for the service. It is also worth using again after a long gap or when a regular client tells you something has changed.</p>
        <p>The form sits well next to your other policies. The <Link to="/tools/nail-tech-cancellation-policy-generator" className={link}>cancellation policy generator</Link> writes your rules on cancellations and no-shows, and the guide on <Link to="/blog/how-to-set-boundaries-with-nail-clients" className={link}>setting boundaries with nail clients</Link> covers how to present them.</p>
      </Prose>

      <Prose id="keep" title="Keeping the answers">
        <p>A filled-in form contains personal details and, with the medical section, health information. Keep it somewhere only you can access, collect only what you need, and do not share it. How long you may or must keep client records depends on where you work, so check your local rules and your insurance terms.</p>
        <p>For the rest of your client records, see <Link to="/client-management-for-nail-techs" className={link}>client management for nail techs</Link>.</p>
      </Prose>
    </ToolPage>
  );
}
