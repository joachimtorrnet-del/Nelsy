// Facts shown on the legal pages (Terms, Privacy, Legal notice). One place to update them.
// `siren` and `address` stay null until the owner provides them: the legal notice is not
// linked from the site while either is missing.

export const LEGAL = {
  /** Who runs Nelsy: an individual entrepreneur (micro-entreprise) registered in France. */
  operator: 'Joachim Torrent',
  status: 'individual entrepreneur (entrepreneur individuel) registered in France',
  siren: '979 221 447' as string | null,
  siret: '979 221 447 00019',
  address: '5 allée du Vieux Moulin, 83160 La Valette-du-Var, France' as string | null,
  email: 'hello@getnelsy.com',
  website: 'https://getnelsy.com',
  updated: 'December 6, 2026',
  host: {
    name: 'Vercel Inc.',
    address: '440 N Barranca Ave #4133, Covina, CA 91723, United States',
    site: 'https://vercel.com',
  },
} as const;

export const legalNoticeReady = () => Boolean(LEGAL.siren && LEGAL.address);
