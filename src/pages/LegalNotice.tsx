import { LegalPage, Section, Mail } from '@/components/legal/LegalPage';
import { LEGAL } from '@/lib/legal';

/** Legal notice required for a French professional website (publisher, host, contact). */
export default function LegalNotice() {
  return (
    <LegalPage title="Legal Notice" description="Publisher and host of the Nelsy website." canonical="/legal">
      <Section title="Publisher">
        <p>
          {LEGAL.operator}, {LEGAL.status}.
          {LEGAL.siren ? <><br />SIREN: {LEGAL.siren} (SIRET {LEGAL.siret})</> : null}
          {LEGAL.address ? <><br />Address: {LEGAL.address}</> : null}
          <br />Email: <Mail />
        </p>
        <p>Publication director: {LEGAL.operator}.</p>
      </Section>

      <Section title="Hosting">
        <p>
          {LEGAL.host.name}, {LEGAL.host.address}.{' '}
          <a href={LEGAL.host.site} target="_blank" rel="noopener noreferrer" className="text-[#F52B8C] hover:opacity-80">{LEGAL.host.site}</a>
          <br />Data is stored by Supabase in the European Union (Ireland).
        </p>
      </Section>

      <Section title="Intellectual property">
        <p>
          The Nelsy name, logo, website and app are protected. Professionals keep the rights to the content they publish
          on their own pages.
        </p>
      </Section>
    </LegalPage>
  );
}
