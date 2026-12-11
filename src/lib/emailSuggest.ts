// "Did you mean sarah@gmail.com?" for the common slips in an email address: a misspelled big
// provider (gmial, hotmial, yahooo, iclould) or a misspelled ending (.con, .cmo, .co).
// It only ever suggests: an address it does not recognise is left alone, and real providers that
// look like a typo of a bigger one (mail.com, ymail.com, gmx.com) are never "corrected".

// The big providers, by the name before the first dot.
const PROVIDERS = ['gmail', 'yahoo', 'hotmail', 'outlook', 'icloud', 'aol', 'live', 'msn', 'protonmail', 'comcast', 'verizon'];

// Real providers that are left alone even when they sit one slip away from a bigger one.
const REAL_NAMES = new Set([
  ...PROVIDERS,
  'mail', 'email', 'ymail', 'cloud', 'gmx', 'me', 'mac', 'hey', 'pm', 'proton', 'zoho', 'yandex', 'fastmail', 'googlemail',
  'rocketmail', 'att', 'sbcglobal', 'bellsouth', 'cox', 'charter', 'duck', 'tutanota', 'tuta', 'qq', 'web', 'orange',
  'free', 'laposte', 'wanadoo', 'sfr', 'libero', 'shaw', 'rogers', 'telus', 'bigpond', 'optonline', 'earthlink', 'juno',
]);

// Slips seen often enough to list (the distance rule below catches most of the others).
const NAME_TYPOS: Record<string, string> = {
  gmial: 'gmail', gmai: 'gmail', gamil: 'gmail', gmal: 'gmail', gmil: 'gmail', gmaill: 'gmail', gmaul: 'gmail', gnail: 'gmail',
  gmali: 'gmail', gmaik: 'gmail', gmailc: 'gmail', gimail: 'gmail', gemail: 'gmail', gmsil: 'gmail', gmeil: 'gmail', gmaiil: 'gmail',
  ggmail: 'gmail', gmaio: 'gmail', gmaol: 'gmail', gmqil: 'gmail', 'g-mail': 'gmail',
  hotmial: 'hotmail', hotmai: 'hotmail', hotmal: 'hotmail', hotmil: 'hotmail', hotmaill: 'hotmail', hotnail: 'hotmail',
  hotmali: 'hotmail', homail: 'hotmail', htomail: 'hotmail', hoitmail: 'hotmail', hormail: 'hotmail',
  yahooo: 'yahoo', yaho: 'yahoo', yahho: 'yahoo', yhoo: 'yahoo', yhaoo: 'yahoo', yaoo: 'yahoo', uahoo: 'yahoo', yahoi: 'yahoo',
  iclould: 'icloud', iclod: 'icloud', icoud: 'icloud', iclud: 'icloud', icluod: 'icloud', icloude: 'icloud',
  iclou: 'icloud', icloid: 'icloud', iclooud: 'icloud', icould: 'icloud', 'i-cloud': 'icloud',
  outlok: 'outlook', outloo: 'outlook', outlool: 'outlook', outook: 'outlook', oulook: 'outlook', otlook: 'outlook',
  outllook: 'outlook', outlouk: 'outlook',
  protonmial: 'protonmail', protonmai: 'protonmail', comcat: 'comcast', comast: 'comcast', verzon: 'verizon',
};

// Endings that are a slip of ".com" when they follow a big provider.
const COM_TYPOS = new Set(['con', 'cmo', 'co', 'cm', 'om', 'comm', 'coom', 'ccom', 'vom', 'xom', 'cim', 'cpm', 'c0m', 'col', 'ocm', 'cok', 'comn', 'coml', 'cpom', 'dom', 'cin', 'clm']);
// Providers that exist on one ending only: whatever follows them, the client meant that one.
const ONLY_COM = new Set(['gmail', 'icloud']);
const ONLY_NET = new Set(['comcast', 'verizon']);

/** Edits between two short words, counting a swap of two neighbours as one (Damerau-Levenshtein). */
function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

function fixName(name: string): string {
  if (REAL_NAMES.has(name)) return name;
  if (NAME_TYPOS[name]) return NAME_TYPOS[name];
  // One slip away from a big provider. Short names (aol, live, msn) are too easy to hit by accident.
  if (name.length >= 5) {
    for (const p of PROVIDERS) if (p.length >= 5 && distance(name, p) === 1) return p;
  }
  return name;
}

function fixEnding(name: string, ending: string): string {
  if (ONLY_COM.has(name)) return 'com';
  if (ONLY_NET.has(name)) return 'net';
  if (!PROVIDERS.includes(name)) return ending;
  if (COM_TYPOS.has(ending)) return 'com';
  return ending;
}

/**
 * The address the client probably meant, or null when the address looks fine (or cannot be judged).
 * Never changes the part before the @.
 */
export function suggestEmail(email: string): string | null {
  const value = email.trim();
  const at = value.lastIndexOf('@');
  if (at <= 0 || at === value.length - 1 || /\s/.test(value)) return null;
  const local = value.slice(0, at);
  // A comma or a doubled dot in place of the dot, a dot left at the end
  const domain = value.slice(at + 1).toLowerCase().replace(/,/g, '.').replace(/\.{2,}/g, '.').replace(/\.$/, '');
  if (!domain || domain.startsWith('.')) return null;

  const dot = domain.indexOf('.');
  const rawName = dot === -1 ? domain : domain.slice(0, dot);
  const rawEnding = dot === -1 ? '' : domain.slice(dot + 1);

  let name = fixName(rawName);
  let ending = rawEnding;
  if (!ending) {
    // "sarah@gmail" or "sarah@gmailcom": only complete it for a provider we know
    const glued = /^(.*?)(com|net)$/.exec(rawName);
    if (glued && PROVIDERS.includes(fixName(glued[1]))) name = fixName(glued[1]);
    if (!PROVIDERS.includes(name)) return null;
    ending = ONLY_NET.has(name) ? 'net' : 'com';
  } else {
    ending = fixEnding(name, ending);
  }

  const fixed = `${local}@${name}.${ending}`;
  return fixed.toLowerCase() === value.toLowerCase() ? null : fixed;
}
