import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'red-nail-ideas',
  title: '50 Red Nail Ideas to Offer Your Clients (With Pricing Tips)',
  coverTitle: '50 Red Nail Ideas',
  seoTitle: '50 Red Nail Ideas to Offer Your Clients (With Pricing Tips)',
  excerpt: 'A guide for nail techs: 50 red nail ideas to offer your clients, from classic creme to chrome and nail art, plus how to name them on your menu, price them and get them booked.',
  seoDescription: '50 red nail ideas for nail techs to offer clients: classic, deep, bright, chrome and art reds, with how to name, price and sell them on your booking page.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['red nail ideas', 'red nails', 'red nail designs', 'nail techs', 'red nail ideas for nail techs', 'nail tech service menu', 'nail art pricing'],
  heroImage: 'linear-gradient(135deg, #FFF1F1 0%, #FEE2E2 100%)',
  heroImageAlt: '50 red nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Inspo Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The red nail ideas worth offering your clients are a classic red creme, one deep red, one bright red and a red effect such as chrome or cat eye: list them as named services and price them by time booked.",
    detail: "Red is a colour, not a technique, so the same shade can be a quick one-colour gel or a long art set. Decide the price from the time you block, your product cost and a nail art add-on tier, not from the shade.",
    points: [
      { label: "What to put on your menu", text: "A solid red service, a red French or ombré, a red effect finish and a red art set, each with a photo, a price and a duration." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus a simple, detailed or full set art add-on." },
      { label: "How to sell them", text: "Swatch two or three reds at consultation, take a deposit for long art sets and show your own red sets on your booking page." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'How to use this list as a nail tech' },
    { id: 'classic-red', label: 'Classic and timeless reds' },
    { id: 'deep-red', label: 'Deep and dark reds' },
    { id: 'bright-red', label: 'Bright and bold reds' },
    { id: 'red-nail-art', label: 'Red nail art' },
    { id: 'red-effects', label: 'Red with effects' },
    { id: 'menu', label: 'Which red designs to put on your menu' },
    { id: 'pricing', label: 'How to price red nail designs' },
    { id: 'selling', label: 'How to sell red sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['pink-nail-ideas', 'black-nail-ideas', 'nail-colors-for-skin-undertone', 'nail-trends-2027'],
  faq: [
    { q: 'Which red suits cool undertones?', a: 'Cool-undertone skin is usually flattered by blue-based reds: think true red, cherry red, and raspberry-red. These lean slightly toward blue-pink in the red family. Very orange-reds (tomato, brick) can look harsh against cool undertones, so swatch before you commit to a full set.' },
    { q: 'Which red suits warm undertones?', a: 'Warm-undertone skin is usually flattered by warm reds: tomato red, brick red, terracotta-red, and orange-adjacent reds. These share the yellow or orange undertone of the skin and create a cohesive, warm look. Show your client one warm and one cool red side by side at consultation.' },
    { q: 'How should a nail tech price a red set with nail art?', a: 'Start from the time you block for the appointment and multiply it by your hourly target. Add the product cost, then add a nail art add-on that matches the work: simple, detailed or full set art. A plain red and a red tartan set are the same colour and very different appointments, so price the time, not the shade.' },
    { q: 'Should I list every red shade on my service menu?', a: 'No. Shades belong in your swatch ring, not on your menu. List services by the work involved, for example a one-colour gel, a French or ombré, an effect finish and an art set, and let the client pick her red at the appointment. Your menu stays short and every service has a known duration.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this list as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Red is a colour your clients will keep asking for, in every season and on every shape. This list is written for you, the nail tech: 50 red nail ideas you can offer, sorted from classic creme to effects and nail art, so you can decide which reds to stock and which designs deserve a place on your menu.</p>
        <p className="text-gray-700 leading-relaxed">Go through the ideas first, then read the last four sections. They cover which red designs to put on your service menu and how to name them, a method to price them, how to sell them with a deposit and photos on your booking page, and what to post on Instagram to get booked for them.</p>
      </section>

      <section id="classic-red">
        <h2 className="font-serif text-2xl font-bold mb-4">Classic and timeless reds</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">These are the reds a client means when she says "just a classic red". Keep at least two of them in your kit, one cooler and one warmer.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Classic red creme: opaque, high-shine, timeless</li>
          <li>Cherry red: bright with a slightly blue undertone; a safe first red for a new client</li>
          <li>Ruby red: slightly deeper and more jewel-toned than cherry</li>
          <li>Crimson: deep, rich, saturated red; elegant and grown-up</li>
          <li>Red with a square or squoval shape: a classic pairing clients recognise straight away</li>
          <li>Short red nails: clean, polished, practical for clients who work with their hands</li>
          <li>Red French tip: a modern twist on the classic French</li>
          <li>Glossy red on long almond: glamorous and editorial</li>
          <li>Red with a single accent nail in black</li>
          <li>Red with gold foil detailing for clients booking before an event</li>
        </ul>
      </section>

      <section id="deep-red">
        <h2 className="font-serif text-2xl font-bold mb-4">Deep and dark reds</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Oxblood: very deep, almost black-red; an autumn and winter shade to keep in stock</li>
          <li>Burgundy: wine-red with a purple undertone; sophisticated</li>
          <li>Dark cherry: deep red with warmth; glowy in certain lights</li>
          <li>Bordeaux: a French wine red; deep and rich</li>
          <li>Garnet: deep, slightly brown-red; warm and jewel-like</li>
          <li>Deep brick red: terracotta-toned dark red; earthy and modern</li>
          <li>Deep red with a shimmer finish: adds depth and dimension</li>
          <li>Near-black red, so deep it reads black-red; maximum drama</li>
          <li>Dark red velvet matte: deep red in an ultra-matte finish</li>
          <li>Deep red with chrome powder: shifts between red and copper</li>
        </ul>
      </section>

      <section id="bright-red">
        <h2 className="font-serif text-2xl font-bold mb-4">Bright and bold reds</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Fire red: blue-based true red; electric and sharp</li>
          <li>Tomato red: warm, orange-adjacent; fresh and summery</li>
          <li>Coral red: orange-leaning red; tropical and warm</li>
          <li>Red-orange: a deliberate push into orange territory; summery and bold</li>
          <li>Neon red: electric, UV-reactive; a summer statement</li>
          <li>Candy apple red: glossy, saturated, high-shine</li>
          <li>Rose-red: slightly pink-leaning red; softer than pure red, good for a client who is unsure about red</li>
          <li>Strawberry red: bright mid-red with warmth</li>
          <li>Signal red: pure, clean, graphic; modern minimalist</li>
          <li>Red metallic: red with a full-on metallic sheen</li>
        </ul>
      </section>

      <section id="red-nail-art">
        <h2 className="font-serif text-2xl font-bold mb-4">Red nail art</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Red and gold geometric designs: classic luxe pairing</li>
          <li>Red roses on a nude or white base</li>
          <li>Red and black colour block: graphic and high-contrast</li>
          <li>Red swirls on a cream base</li>
          <li>Red Christmas nails: festive red with gold or green accents</li>
          <li>Red plaid / tartan pattern nail art</li>
          <li>Red heart accent nail</li>
          <li>Red with white polka dots: vintage pin-up</li>
          <li>Red and silver star detailing for festive looks</li>
          <li>Red cherry nail art (cherry graphics on tips)</li>
        </ul>
        <ArticleCallout variant="info" title="For nail techs">
          Red pigment is strong. It shows every flooded cuticle and it can tint a pale base when you paint red art over nude or white. Cap the base with a cured layer before you paint, work with a fine liner brush, and keep a clean-up brush next to you.
        </ArticleCallout>
      </section>

      <section id="red-effects">
        <h2 className="font-serif text-2xl font-bold mb-4">Red with effects</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Red chrome: mirror red or red-to-copper shift</li>
          <li>Red cat eye gel: magnetic shifting shimmer in red</li>
          <li>Red ombré: cherry fading into deep crimson</li>
          <li>Red glitter: classic festive red with gold or red glitter</li>
          <li>Red aurora powder: iridescent shift over a red base</li>
          <li>Red velvet matte: luxe flat finish on a deep red</li>
          <li>Red with gold foil flecks: editorial, for event bookings</li>
          <li>Red holographic: rainbow shimmer shifting over a red base</li>
          <li>Jelly red: translucent, glass-nail effect in red</li>
          <li>Red with crystal rhinestone accent: elevated classic</li>
        </ul>
        <p className="text-gray-700 mt-4 leading-relaxed">More colours to offer: <Link to="/blog/pink-nail-ideas" className="underline text-[#F52B8C]">pink nail ideas</Link> · <Link to="/blog/black-nail-ideas" className="underline text-[#F52B8C]">black nail ideas</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which red designs to put on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A menu with 50 reds is a swatch ring, not a menu. Your client picks her shade in the chair. What she needs to pick on her phone is the type of appointment, so group the ideas above by the work they take.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Gel Manicure, Solid Colour', 'One red on every nail, glossy or matte', 'Classic, deep and bright reds'],
            ['Gel Manicure, French or Ombré', 'A red French tip or a red fade on every nail', 'Red French tip, red ombré'],
            ['Gel Manicure, Effect Finish', 'A chrome, cat eye, aurora or velvet finish over red', 'Most of the "red with effects" section'],
            ['Nail Art Set', 'Hand-painted or detailed art on most nails', 'Roses, tartan, polka dots, cherries, geometric gold'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Name each service by the work, then let the description mention red: "Gel Manicure, Solid Colour (classic red, burgundy, any shade)". A client searching your page for a red set finds it, and you do not need a new service for every colour you stock.</p>
        <p className="text-gray-700 leading-relaxed">Christmas and Valentine's designs are worth a limited set with its own name and photo for a few weeks, then take it down. For the full structure of a menu, read <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price red nail designs</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Do not price by colour. A plain crimson and a red tartan set use the same bottle and very different amounts of your day. Build each price in three steps:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Time a real red set from prep to top coat, cleanup included. Multiply the hours you block by the hourly amount you need to earn.</li>
          <li><strong>Plus product cost.</strong> Base, colour, top coat, and anything extra the design uses: chrome powder, foil, rhinestones, magnetic gel.</li>
          <li><strong>Plus a nail art add-on tier.</strong> Art is priced on top of the base service, because it takes time on top of the base service.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">The free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link> does the maths for you. For the add-on, three tiers cover every red design in this list:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Red examples', 'How to set the price']}
          rows={[
            ['Simple', 'One or two accent nails, or one finish across the set', 'Heart accent nail, black accent nail, gold foil flecks, one rhinestone', 'The extra minutes it adds, at your hourly target, plus the product'],
            ['Detailed', 'A design or effect on every nail that needs precise placement', 'Red French, red ombré, polka dots, swirls, cat eye', 'Same method. Plan extra time for clean-up, red shows every slip'],
            ['Full set art', 'Hand-painted work on most nails', 'Roses, tartan, cherry art, geometric gold', 'Block a longer appointment and price the whole slot, not each nail'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Removal of an old dark red can take longer and may stain the natural nail, so if you offer removal, time it and list it as its own line. More detail in <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell red sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Red sells itself as a colour. What you have to sell is the right red for this client, and the upgrade from a plain colour to a French, an effect or an art set.</p>
        <ArticleChecklist title="Before you publish your red services" items={[
          'Swatch one cool red and one warm red against the client\'s skin at consultation, then let her choose.',
          'Add your own photo to each service, taken on a real client, so she sees the result before she books.',
          'Show the price and the duration on every service, including the art add-ons.',
          'Take a deposit at booking for full art sets and for the busy weeks before Christmas and Valentine\'s Day.',
          'Tell the client how to look after a red set: dark reds show growth and chips sooner than a nude.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">With Nelsy, your booking page sits in your link in bio. Each service shows a photo, a price and a duration, and the client pays a deposit or the full amount when she books. She gets an email reminder 24 hours before. See how <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits at booking</Link> work, or read the guide on <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">how to take deposits as a nail tech</Link>.</p>
        <p className="text-gray-700 leading-relaxed">Nelsy costs $29.99/month after a 14-day free trial, with 0% Nelsy commission on your bookings.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for red sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Red is hard to photograph well: phone cameras tend to oversaturate it and lose the detail. A page that shows red accurately tells clients you can deliver the shade they have in mind.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A swatch video: five reds from your kit on one hand or on tips, named in the caption, so clients can pick before they book.</li>
          <li>The same red on two skin tones, to show how the undertone changes the result.</li>
          <li>A close-up of your cuticle line on a red set, in daylight. Clean edges on red are proof of skill.</li>
          <li>A seasonal carousel a few weeks ahead: your Christmas or Valentine's red set, with the service name and the dates it is available.</li>
          <li>A before and after from a plain red to a red French or chrome, to show the upgrade.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Finish each caption with one action: book through the link in your bio. For more formats, read <Link to="/blog/nail-content-that-gets-bookings" className="underline text-[#F52B8C]">nail content that gets bookings, not just likes</Link>.</p>
      </section>
    </div>
  ),
});
export {};
