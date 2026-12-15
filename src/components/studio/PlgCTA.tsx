import { useEffect, useRef } from 'react';
import type { NelsyTheme } from '@/lib/themes';
import { trackPlgCtaView, trackPlgCtaClick } from '@/lib/analytics';

interface Props {
  profileId: string;
  theme: NelsyTheme;
}

export function PlgCTA({ profileId, theme }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const viewTracked = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !viewTracked.current) {
        viewTracked.current = true;
        trackPlgCtaView(profileId);
      }
    }, { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [profileId]);

  // Through the smart link: iPhones go to the App Store (Face ID trial), others to signup with the referral kept
  const href = `https://getnelsy.com/app?src=studio_plg&ref=${encodeURIComponent(profileId)}`;

  return (
    <div style={{ textAlign: 'center', padding: '20px 0 32px' }}>
      <a
        ref={ref}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackPlgCtaClick(profileId)}
        style={{
          // Small pill, like the "made with" badge on link-in-bio pages: visible, never louder than the pro's page
          display: 'inline-flex',
          alignItems: 'center',
          minHeight: 36,
          padding: '0 16px',
          borderRadius: 999,
          border: `1px solid ${theme.textSecondary}33`,
          fontSize: 12.5,
          fontWeight: 600,
          color: theme.textSecondary,
          textDecoration: 'none',
          opacity: 0.85,
          transition: 'opacity 0.15s',
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.opacity = '1'; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.opacity = '0.85'; }}
      >
        Made with Nelsy · Create your own page →
      </a>
    </div>
  );
}

/**
 * "Powered by Nelsy" footer for studio templates. On live pages it's a tracked link to signup
 * (every studio page is an acquisition channel); in dashboard previews it stays plain text.
 */
export function PoweredByNelsy({ profileId, isPreview, color, brandColor, fontSize = 11 }: {
  profileId: string;
  isPreview?: boolean;
  color: string;
  brandColor: string;
  fontSize?: number;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const viewTracked = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || isPreview) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !viewTracked.current) {
        viewTracked.current = true;
        trackPlgCtaView(profileId);
      }
    }, { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [profileId, isPreview]);

  const label = <>Powered by <strong style={{ color: brandColor }}>Nelsy</strong></>;
  const liveLabel = <>Made with <strong style={{ color: brandColor }}>Nelsy</strong> · Create your own page →</>;
  if (isPreview) return <span style={{ fontSize, color }}>{label}</span>;

  return (
    <a
      ref={ref}
      href={`https://getnelsy.com/app?src=studio_plg&ref=${encodeURIComponent(profileId)}`}
      target="_blank"
      rel="noopener"
      onClick={() => trackPlgCtaClick(profileId)}
      style={{ fontSize: Math.max(fontSize, 12), color, textDecoration: 'none' }}
    >
      {liveLabel}
    </a>
  );
}

/**
 * The bar fixed at the bottom of every live page, like Stan's "Try 14 Days Free": the Nelsy
 * name on the left, the free trial on the right. It goes through the smart link (iPhones to the
 * App Store, others to signup) with the pro's id as the referral.
 */
export function NelsyBar({ profileId }: { profileId: string }) {
  const viewTracked = useRef(false);
  useEffect(() => {
    if (viewTracked.current) return;
    viewTracked.current = true;
    trackPlgCtaView(profileId);
  }, [profileId]);

  return (
    <a
      href={`https://getnelsy.com/app?src=studio_plg&ref=${encodeURIComponent(profileId)}`}
      target="_blank"
      rel="noopener"
      onClick={() => trackPlgCtaClick(profileId)}
      data-testid="nelsy-bar"
      style={{
        pointerEvents: 'auto',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        height: 44, padding: '0 16px 0 10px', borderRadius: 999,
        backgroundColor: '#FFFFFF', color: '#1A1A1A', textDecoration: 'none',
        boxShadow: '0 4px 18px rgba(0,0,0,0.14)', border: '1px solid rgba(0,0,0,0.05)',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <img src="/favicon.svg" alt="" width={24} height={24} style={{ borderRadius: 7, display: 'block' }} />
        <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em' }}>Nelsy</span>
      </span>
      <span style={{ fontSize: 14, fontWeight: 700, color: '#D6246E' }}>Try 14 days free</span>
    </a>
  );
}
