import type { Merchant, Service } from '../types';

// Template gallery previews only: never applied to a pro's studio.
// Photos: Unsplash (free to use under the Unsplash License), hotlinked from images.unsplash.com.
const u = (id: string, w = 600, h?: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=70`;

type CardStyle = 'button' | 'callout' | 'preview';

interface Persona {
  name: string;
  slug: string;
  specialty: string;
  location: string;
  bio: string;
  avatar: string;
  /** Large header photo; defaults to the avatar portrait. */
  cover?: string;
  services: [string, string, number, number, number, string, CardStyle][]; // name, description, price, min, deposit, photo, card style
  /** Category of each entry in `services`, same order. */
  categories?: string[];
  /** Index in `services` shown as the featured card. */
  featured?: number;
  /** A full menu after `services`: category, name, description, price, min, deposit, photo (optional). */
  menu?: [string, string, string, number, number, number, string?][];
  /** Category order on the page. */
  categoryOrder?: string[];
}

function toMerchant(id: string, p: Persona): Omit<Merchant, 'theme_preset' | 'color_accent'> {
  return {
    id: `demo-${id}`,
    slug: p.slug,
    salon_name: p.name,
    name: p.name,
    bio: p.bio,
    specialty: p.specialty,
    location: p.location,
    currency: 'USD',
    instagram: p.slug,
    tiktok: p.slug,
    logo_url: u(p.avatar, 400, 400),
    cover_url: u(p.cover ?? p.avatar, 900),
    rating: 0,
    review_count: 0,
    services: withDisplayOrder(p, [
      // Ids `${id}-0`, `${id}-1`, ... stay stable: the app demo bookings point at the first ones.
      ...p.services.map(([name, description, price, duration, deposit, photo, card_style], i) => ({
        id: `${id}-${i}`, name, description, price, duration, deposit, image_url: u(photo, 600, 440), card_style,
        category: p.categories?.[i], is_featured: p.featured === i || undefined,
      })),
      ...(p.menu ?? []).map(([category, name, description, price, duration, deposit, photo], i) => ({
        id: `${id}-${p.services.length + i}`, name, description, price, duration, deposit, category,
        image_url: photo ? u(photo, 600, 440) : undefined, card_style: 'callout' as const,
      })),
    ]),
  };
}

/** display_order follows the persona's category order, then the order written in the persona. */
function withDisplayOrder(p: Persona, services: Service[]): Service[] {
  if (!p.categoryOrder) return services;
  const rank = (s: Service) => {
    const r = p.categoryOrder!.indexOf(s.category ?? '');
    return r < 0 ? p.categoryOrder!.length : r;
  };
  const sorted = services.map((s, i) => ({ s, i })).sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i);
  const order = new Map(sorted.map(({ s }, i) => [s.id, i]));
  return services.map((s) => ({ ...s, display_order: order.get(s.id) }));
}

// One persona per template, all within Nelsy's categories:
// Nails, Lashes, Brows, Makeup, Hair, Skin Care, Massage.
const PERSONAS: Record<string, Persona> = {
  classic: {
    name: 'Inès Nails', slug: 'inesnails', specialty: 'Nail artist', location: 'Brooklyn, NY',
    bio: 'Soft gel sets and hand-painted details.',
    avatar: '1611451444023-7fe9d86fe1d0',
    services: [
      ['Gel manicure', 'Builder gel, cuticle care and a glossy finish.', 45, 60, 15, '1610992015762-45dca7fa3a85', 'button'],
      ['Signature set', 'Long-lasting gel with your choice of soft colours.', 55, 75, 15, '1612887390768-fb02affea7a6', 'callout'],
      ['Minimal nail art', 'Fine lines, dots and tiny botanical details.', 65, 90, 20, '1769687209448-025548dfca8b', 'preview'],
    ],
    // A full nail menu, so the demo shows the category bar, sections and search.
    categories: ['Gel manicure', 'Gel manicure', 'Nail art'],
    featured: 1,
    categoryOrder: ['Gel manicure', 'Gel-X extensions', 'Acrylic', 'Builder gel', 'Nail art', 'Pedicure', 'Removal and repairs'],
    menu: [
      ['Gel manicure', 'Russian manicure with gel', 'Dry e-file cuticle work for a clean, close finish, then gel colour.', 60, 90, 15, '1632345031435-8727f6897d53'],
      ['Gel manicure', 'French gel manicure', 'Classic or skinny French on your natural nails.', 55, 75, 15],
      ['Gel manicure', 'Gel polish change', '', 30, 30, 0],
      ['Gel-X extensions', 'Gel-X set, short', 'Soft gel tips in your shape, one solid colour included.', 65, 90, 20, '1777287216954-2b4b22bb6bf2'],
      ['Gel-X extensions', 'Gel-X set, medium', 'Soft gel tips in your shape, one solid colour included.', 75, 105, 20],
      ['Gel-X extensions', 'Gel-X set, long', 'Soft gel tips in your shape, one solid colour included.', 85, 120, 25],
      ['Gel-X extensions', 'Gel-X set, extra long', 'For XL coffin and stiletto shapes. Please book nail art separately.', 95, 135, 25],
      ['Acrylic', 'Acrylic full set, short', 'Sculpted or tipped acrylic with gel polish.', 60, 90, 20, '1758178309407-6562d1687b01'],
      ['Acrylic', 'Acrylic full set, medium', 'Sculpted or tipped acrylic with gel polish.', 70, 105, 20],
      ['Acrylic', 'Acrylic full set, long', 'Sculpted or tipped acrylic with gel polish.', 80, 120, 25],
      ['Acrylic', 'Acrylic fill', 'Up to three weeks of growth. Over three weeks, book a new set.', 50, 75, 15],
      ['Builder gel', 'Builder gel overlay', 'Strength on your natural nails, shaped and glossy.', 55, 75, 15, '1607779097040-26e80aa78e66'],
      ['Builder gel', 'Builder gel with tips', 'Extra length with a builder gel structure.', 70, 105, 20],
      ['Builder gel', 'Builder gel fill', 'Rebalance and refill within four weeks.', 50, 75, 15],
      ['Nail art', 'French tips add-on', 'Any colour, on any set.', 15, 15, 0],
      ['Nail art', 'Chrome finish', 'Mirror or pearl chrome over your colour.', 15, 10, 0, '1604654894610-df63bc536371'],
      ['Nail art', 'Hand-painted design, per nail', 'Florals, lines, characters: send your inspiration photo when you book.', 5, 5, 0],
      ['Nail art', '3D charms, per nail', '', 4, 5, 0],
      ['Nail art', 'Full custom art set', 'A full design made with you, on top of any set. Bring two or three inspiration photos and we sketch the set together before starting.', 35, 45, 10],
      ['Pedicure', 'Classic pedicure', 'Soak, shape, cuticle care and regular polish.', 45, 45, 0],
      ['Pedicure', 'Gel pedicure', 'Classic pedicure with gel polish that lasts up to four weeks.', 55, 60, 15],
      ['Pedicure', 'Spa pedicure', 'Everything in the gel pedicure, plus a sugar scrub, a hydrating mask, hot towels and a longer massage for tired feet.', 70, 75, 20],
      ['Removal and repairs', 'Gel removal', 'Gentle soak off and a nourishing oil finish.', 15, 20, 0],
      ['Removal and repairs', 'Acrylic or Gel-X removal', 'Safe removal without damaging your natural nails.', 25, 30, 0],
      ['Removal and repairs', 'Nail repair, per nail', '', 8, 10, 0],
    ],
  },
  gallery: {
    name: 'The Lash Lab', slug: 'thelashlab', specialty: 'Lash artist', location: 'Miami, FL',
    bio: 'Lashes mapped to your eye shape.',
    avatar: '1534751516642-a1af1ef26a56',
    services: [
      ['Volume full set', 'Handmade fans for a fuller, fluffier look.', 110, 150, 30, '1639629509821-c54cdd984227', 'preview'],
      ['Classic full set', 'One extension per natural lash for a soft look.', 85, 120, 25, '1589710751893-f9a6770ad71b', 'callout'],
      ['Lash refill', 'Top up your set within three weeks.', 50, 60, 15, '1770999086860-143f54adf01b', 'button'],
    ],
  },
  blush: {
    name: 'Glow Skin', slug: 'glowskin', specialty: 'Esthetician', location: 'Austin, TX',
    bio: 'Facials and skin rituals for a calm, healthy glow.',
    avatar: '1672794776762-18dddc72982e',
    services: [
      ['Skin consultation', 'A routine built around your skin.', 35, 30, 10, '1598440947619-2c35fc9aa908', 'button'],
      ['Signature facial', 'Deep cleanse, gentle peel, mask and lymphatic massage.', 90, 75, 25, '1731514771613-991a02407132', 'callout'],
      ['Jade roller ritual', 'Cooling massage to depuff and relax the face.', 45, 30, 0, '1586220742613-b731f66f7743', 'callout'],
    ],
  },
  atelier: {
    name: 'Atelier Awa', slug: 'atelierawa', specialty: 'Hair stylist', location: 'Atlanta, GA',
    bio: 'Cuts, blowouts and colour for every texture.',
    avatar: '1632765854612-9b02b6ec2b15',
    services: [
      ['Cut and blowout', 'Wash, precision cut and a smooth blowout.', 60, 60, 15, '1634449571010-02389ed0f9b0', 'callout'],
      ['Curl styling', 'Defined, bouncy curls with heat-free options.', 55, 75, 15, '1560869713-7d0a29430803', 'callout'],
      ['Blowout', 'Smooth, voluminous finish for any occasion.', 40, 45, 10, '1580618672591-eb180b1a973f', 'button'],
    ],
  },
  noir: {
    name: 'Noir Nail Club', slug: 'noirnailclub', specialty: 'Nail artist', location: 'Chicago, IL',
    bio: 'Bold sets, chrome and statement nail art.',
    avatar: '1506863530036-1efeddceb993',
    services: [
      ['Chrome extensions', 'Sculpted extensions with a mirror chrome top.', 80, 120, 25, '1777287216954-2b4b22bb6bf2', 'callout'],
      ['Tortoise nail art', 'Hand-painted tortoiseshell with gold accents.', 70, 90, 20, '1604654894610-df63bc536371', 'callout'],
      ['Statement set', 'A full custom design, made with you.', 95, 120, 30, '1758178309407-6562d1687b01', 'button'],
    ],
  },
  minimal: {
    name: 'Lina Brows', slug: 'linabrows', specialty: 'Brow artist', location: 'Dallas, TX',
    bio: 'Natural brows that frame your face.',
    avatar: '1551184451-76b762941ad6',
    services: [
      ['Brow lamination', 'Fuller, brushed-up brows that last six weeks.', 55, 45, 15, '1516220362602-dba5272034e7', 'callout'],
      ['Brow shaping', 'Threading and tweezing tailored to your features.', 25, 30, 0, '1519415387722-a1c3bbef716c', 'button'],
      ['Tint and shape', 'Shaping plus a soft tint for definition.', 40, 40, 10, '1666858619985-701e36b3bc57', 'button'],
    ],
  },
  midnight: {
    name: 'Clara Beauty', slug: 'clarabeauty', specialty: 'Makeup artist', location: 'Los Angeles, CA',
    bio: 'Editorial and bridal makeup, skin first.',
    avatar: '1568038479111-87bf80659645',
    services: [
      ['Editorial look', 'Camera-ready makeup for shoots and campaigns.', 140, 90, 40, '1764333746348-1df13b3a4aae', 'callout'],
      ['Bridal makeup', 'Your wedding day look, built to last.', 180, 120, 60, '1620464003286-a5b0d79f32c2', 'callout'],
      ['Skin prep facial', 'Hydrating prep before a big event.', 60, 45, 15, '1761718210089-ba3bb5ccb54f', 'preview'],
    ],
  },
  split: {
    name: 'Studio Nacre', slug: 'studionacre', specialty: 'Nail technician', location: 'Seattle, WA',
    bio: 'Soft, natural nails in a calm studio.',
    avatar: '1531123897727-8f129e1688ce',
    services: [
      ['Russian manicure', 'Precise cuticle work and a flawless gel finish.', 50, 75, 15, '1632345031435-8727f6897d53', 'button'],
      ['Glitter fade', 'Sparkling ombré for a festive touch.', 55, 75, 15, '1607779097040-26e80aa78e66', 'callout'],
      ['Pastel gel set', 'Soft pastel shades on a strong gel base.', 50, 60, 15, '1610992015762-45dca7fa3a85', 'callout'],
    ],
  },
  muse: {
    name: 'Maison Sérénité', slug: 'maisonserenite', specialty: 'Massage therapist', location: 'Denver, CO',
    bio: 'Slow, restorative massages in a quiet studio.',
    avatar: '1589525231707-f2de2428f59c', cover: '1600334089648-b0d9d3028eb2',
    services: [
      ['Relaxing massage', 'Full-body massage with warm oils.', 80, 60, 20, '1519823551278-64ac92734fb1', 'callout'],
      ['Hot stone massage', 'Heated stones to release deep tension.', 95, 75, 25, '1696841212541-449ca29397cc', 'callout'],
      ['Aromatherapy ritual', 'Essential oils chosen for your mood.', 70, 50, 15, '1515377905703-c4788e51af15', 'preview'],
    ],
  },
  glow: {
    name: 'Glow by Amara', slug: 'glowbyamara', specialty: 'Lash and brow artist', location: 'New York, NY',
    bio: 'Lashes, brows and soft glam.',
    avatar: '1589156191108-c762ff4b96ab',
    services: [
      ['Hybrid lashes', 'A mix of classic and volume for texture.', 95, 120, 25, '1772236617396-2f8460293c07', 'callout'],
      ['Lash lift', 'Curl and tint your natural lashes.', 60, 60, 15, '1730226995154-efe9e13db300', 'preview'],
      ['Soft glam', 'Fresh, glowing makeup for any occasion.', 75, 60, 20, '1773688189414-7637b9b138e1', 'button'],
    ],
  },
  coach: {
    name: 'Maya Glam', slug: 'mayaglam', specialty: 'Makeup artist', location: 'Houston, TX',
    bio: 'Bridal and event makeup that lasts all night.',
    avatar: '1594465919760-441fe5908ab0',
    services: [
      ['Event makeup', 'Full glam for parties, shoots and nights out.', 85, 75, 25, '1709477542149-f4e0e21d590b', 'callout'],
      ['Bridal trial', 'Test your wedding look and lock in every detail.', 120, 90, 40, '1512496015851-a90fb38ba796', 'callout'],
      ['Makeup lesson', 'Learn a quick everyday routine with your kit.', 70, 60, 20, '1596462502278-27bfdc403348', 'button'],
    ],
  },
};

/** Example personas (template gallery, app demo mode) have no rows in the database: nothing to load for them. */
export const isExampleProfileId = (id: string) => id.startsWith('demo-');

export const TEMPLATE_DEMOS: Record<string, Omit<Merchant, 'theme_preset' | 'color_accent'>> = Object.fromEntries(
  Object.entries(PERSONAS).map(([id, p]) => [id, toMerchant(id, p)]),
);

/** Studio templates shown in My Studio and on the public /demo page. */
export const STUDIO_TEMPLATES = [
  { id: 'classic',  name: 'Classic',  themeId: 'c_classic',  accentColor: '#F52B8C' },
  { id: 'gallery',  name: 'Gallery',  themeId: 'c_gallery',  accentColor: '#1A1A1A' },
  { id: 'blush',    name: 'Blush',    themeId: 'c_blush',    accentColor: '#1A1A1A' },
  { id: 'atelier',  name: 'Atelier',  themeId: 'c_atelier',  accentColor: '#3A3330' },
  { id: 'noir',     name: 'Noir',     themeId: 'c_noir',     accentColor: '#FFFFFF' },
  { id: 'minimal',  name: 'Minimal',  themeId: 'c_minimal',  accentColor: '#F52B8C' },
  { id: 'midnight', name: 'Midnight', themeId: 'c_midnight', accentColor: '#2EF2C4' },
  { id: 'split',    name: 'Split',    themeId: 'c_split',    accentColor: '#F65AA6' },
  { id: 'muse',     name: 'Muse',     themeId: 'c_muse',     accentColor: '#F52B8C' },
  { id: 'glow',     name: 'Glow',     themeId: 'c_glow',     accentColor: '#FFE3F1' },
  { id: 'coach',    name: 'Coach',    themeId: 'c_coach',    accentColor: '#F52B8C' },
] as const;
