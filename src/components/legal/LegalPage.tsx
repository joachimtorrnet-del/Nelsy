import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import SEOMeta from '@/components/SEOMeta';
import { LEGAL } from '@/lib/legal';

/** Shared layout of the legal pages: title, update date, numbered sections. */
export function LegalPage({ title, description, canonical, children }: { title: string; description: string; canonical: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <SEOMeta title={title} description={description} canonical={canonical} />
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">
        <Link to="/" className="mb-6 inline-block text-[#F52B8C] hover:opacity-80">
          ← Back to Home
        </Link>
        <h1 className="text-3xl font-bold text-[#1A1A1A]">{title}</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated: {LEGAL.updated}</p>
        <div className="mt-8 space-y-8 text-[15px] leading-relaxed text-gray-700">{children}</div>
      </div>
    </div>
  );
}

export function Section({ n, title, children }: { n?: number; title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold text-[#1A1A1A]">{n ? `${n}. ${title}` : title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-6">
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  );
}

export function Mail() {
  return <a href={`mailto:${LEGAL.email}`} className="text-[#F52B8C] hover:opacity-80">{LEGAL.email}</a>;
}
