import type { ReactNode } from 'react';

interface Props {
  /** The answer as plain text. Use `children` instead when the sentence needs values from the page. */
  text?: string;
  children?: ReactNode;
  className?: string;
}

/**
 * The two or three sentences that answer the page's main question, placed right under the hero.
 * Written to be quoted as they stand by a search engine or an AI assistant, so keep them factual
 * and self-contained: no "see below", no pronoun that depends on the heading.
 */
export default function ShortAnswer({ text, children, className = '' }: Props) {
  return (
    <aside
      aria-label="Short answer"
      data-short-answer
      className={`rounded-2xl px-5 py-5 sm:px-7 sm:py-6 ${className}`}
      style={{ backgroundColor: '#FFF4F8', border: '1px solid #FBD5E5' }}
    >
      <p
        className="mb-2 uppercase"
        style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: '#B4145F' }}
      >
        Short answer
      </p>
      <p className="text-[16px] sm:text-[17px] text-gray-800" style={{ lineHeight: 1.65 }}>
        {children ?? text}
      </p>
    </aside>
  );
}
