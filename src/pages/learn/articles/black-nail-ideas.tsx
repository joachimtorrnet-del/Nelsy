import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'black-nail-ideas',
  title: '50 Black Nail Ideas to Offer Your Clients, and How to Price Them',
  coverTitle: '50 Black Nail Ideas',
  seoTitle: '50 Black Nail Ideas to Offer Clients, and How to Price Them',
  excerpt: 'A guide for nail techs: 50 black nail ideas to offer your clients, from classic gloss to chrome and nail art, plus how to list them on your menu, price them and get them booked.',
  seoDescription: '50 black nail ideas for nail techs: classic, nail art, chrome, cat eye and seasonal black sets to offer clients, with how to name, price and sell them.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['black nail ideas', 'black nails', 'black nail designs', 'nail techs', 'black nail ideas for nail techs', 'nail tech service menu', 'nail art pricing'],
  heroImage: 'linear-gradient(135deg, #F4F4F5 0%, #E4E4E7 100%)',
  heroImageAlt: '50 black nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Inspo Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The black nail ideas worth offering your clients are high-gloss black, matte black, a black French, black chrome or cat eye and one black-and-gold art set: list them by finish and price them by the time you book.",
    detail: "Black is a single-colour service at its simplest, but it shows every flaw, so plan time for clean cuticle lines and full coverage. Effects and nail art go on top as add-on tiers.",
    points: [
      { label: "What to put on your menu", text: "A solid black set, a black with effect option and a black nail art option, each with a photo, a price and a duration." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus a simple, detailed or full set art add-on." },
      { label: "How to sell them", text: "Sharp photos on a light background, a deposit at booking for long sets, and a limited Halloween set announced early." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'How to use this list as a nail tech' },
    { id: 'classic-black', label: 'Classic and minimal black' },
    { id: 'black-nail-art', label: 'Black nail art designs' },
    { id: 'black-effects', label: 'Black with effects' },
    { id: 'black-mixed', label: 'Black mixed with colour' },
    { id: 'black-seasonal', label: 'Seasonal black ideas' },
    { id: 'menu', label: 'Which black designs to put on your menu' },
    { id: 'pricing', label: 'How to price black nail designs' },
    { id: 'selling', label: 'How to sell black sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['red-nail-ideas', 'white-nail-ideas', 'nail-trends-2027', 'nail-shapes-explained'],
  faq: [
    { q: 'Are black nails still trendy?', a: 'Black is a classic colour that does not depend on a trend cycle. It is a strong option to keep on your menu for clients who want nails that look polished without being fussy. Black photographs well against skin and works on short or long nails.' },
    { q: 'What nail shape looks best with black?', a: 'Almost any shape works with black. Short square black nails have a graphic, minimalist feel. Long almond or coffin black nails are dramatic and editorial. Very long black nails in a sharp shape make a strong statement, particularly in chrome or matte.' },
    { q: 'Should I charge more for a black set than for another colour?', a: 'Not for the colour itself. Charge for the time and the product. If solid black takes you longer than a sheer shade because of the clean-up and the coverage it needs, your timed duration will show it, and the price follows the duration. Matte top coat, chrome, cat eye and nail art are add-ons.' },
    { q: 'When should I announce Halloween black sets?', a: 'Early enough for clients to book the slot before your calendar fills, and with clear start and end dates. Publish the set as a limited service with a photo, a price and a duration, then remove it once the period is over.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this list as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Black is one of the most versatile colours on your shelf: minimal on a short square nail, dramatic on a long coffin, and a base that makes chrome, foil and gold art stand out. This list gives you, the nail tech, 50 black nail ideas to offer your clients, from classic to editorial.</p>
        <p className="text-gray-700 leading-relaxed">Once you have gone through the ideas, the last four sections cover what to do with them: which ones to put on your menu and how to name them, how to price them, how to sell them on your booking page, and what to post on Instagram so clients book them.</p>
      </section>

      <section id="classic-black">
        <h2 className="font-serif text-2xl font-bold mb-4">Classic and minimal black</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>High-gloss black: the definitive classic; sharp and clean</li>
          <li>Matte black: ultra-modern, velvet-like; looks expensive</li>
          <li>Short square black: graphic and minimal</li>
          <li>Long almond black: dramatic and elongating</li>
          <li>Coffin black: bold shape, bold colour</li>
          <li>Black with a nude accent nail: one nail different for interest</li>
          <li>Near-black (very dark navy or green): black with a subtle undertone shift</li>
          <li>Black gel extension: clean, structural, wearable drama</li>
          <li>Squoval black: the understated, practical version</li>
          <li>Natural length black: subverts the expectation that dark nails need length</li>
        </ul>
      </section>

      <section id="black-nail-art">
        <h2 className="font-serif text-2xl font-bold mb-4">Black nail art designs</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Black and gold geometric nail art: a high-contrast pairing that reads clearly in photos</li>
          <li>Black and white swirls: graphic and editorial</li>
          <li>Black lace pattern nail art</li>
          <li>Black abstract lines on a nude base</li>
          <li>Black French tip on a clear or nude base</li>
          <li>Black and silver chrome combination</li>
          <li>Black spider web nail art: a set to offer for Halloween</li>
          <li>Black floral design on nude: minimalist and delicate</li>
          <li>Black marble effect: black veining on a white base</li>
          <li>Black negative space cut-outs over a nude base</li>
        </ul>
      </section>

      <section id="black-effects">
        <h2 className="font-serif text-2xl font-bold mb-4">Black with effects</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Black chrome: mirror black; incredibly striking</li>
          <li>Black cat eye gel: shifting shimmer in a dark, magnetic gel</li>
          <li>Black glitter: fine glitter in black creates a sparkle that disappears in shadow</li>
          <li>Black aurora powder: shifting purple or teal iridescence over black</li>
          <li>Black holographic: rainbow shimmer embedded in black gel</li>
          <li>Black velvet texture: soft, light-absorbing matte finish</li>
          <li>Black foil: gold or silver foil on a black base</li>
          <li>Black sugar texture: textured finish for a subtle tactile effect</li>
          <li>Black duochrome: shifts between black and another colour at different angles</li>
          <li>Black with embedded nail art (flowers or gems under a sheer layer)</li>
        </ul>
      </section>

      <section id="black-mixed">
        <h2 className="font-serif text-2xl font-bold mb-4">Black mixed with colour</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Black and red: a striking high-contrast combination</li>
          <li>Black and gold: luxe and editorial; works for every occasion</li>
          <li>Black and white: graphic, mod, timeless</li>
          <li>Black and deep purple: moody and sophisticated</li>
          <li>Black and silver: cool and metallic</li>
          <li>Black and emerald green: rich, jewel-toned combination</li>
          <li>Black and pink: striking contrast; great for maximalist looks</li>
          <li>Black and nude ombré: black fading into skin tone</li>
          <li>Black and blue: navy or electric blue with black</li>
          <li>Black base with a colourful abstract accent nail</li>
        </ul>
      </section>

      <section id="black-seasonal">
        <h2 className="font-serif text-2xl font-bold mb-4">Seasonal black ideas</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li><strong>Autumn/Halloween:</strong> Black with spider web art, black and orange combination, black cat eye</li>
          <li><strong>Winter:</strong> Black with silver chrome, black and red festive, black velvet matte</li>
          <li><strong>Spring:</strong> Black with white florals, black and pastels colour block</li>
          <li><strong>Summer:</strong> Black with neon accent, matte black with chrome accent</li>
        </ul>
        <p className="text-gray-700 mt-4 leading-relaxed">More colours to offer: <Link to="/blog/red-nail-ideas" className="underline text-[#F52B8C]">red nail ideas</Link> · <Link to="/blog/white-nail-ideas" className="underline text-[#F52B8C]">white nail ideas</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which black designs to put on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">You do not need a "black nails" category. Black fits inside the services you already sell. What helps the client is seeing the three levels of work a black set can involve, each with a photo.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Solid Colour Set, Gloss or Matte', 'Your usual gel or extension service in black, with a glossy or matte top coat', 'The ten ideas in "Classic and minimal black"'],
            ['Colour Set with Effect', 'Black plus one finish: chrome, cat eye, glitter, aurora, velvet, foil or duochrome', 'The ten ideas in "Black with effects"'],
            ['Colour Set with Nail Art', 'Black French, line work, marble, lace, negative space or a second colour', '"Black nail art designs" and "Black mixed with colour"'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Use black as the photo for at least one of these services. A client searching for a black set will recognise it at once, and you avoid creating a duplicate service for every colour.</p>
        <p className="text-gray-700 leading-relaxed">The seasonal ideas are the exception: a "Halloween Black Set" with fixed art is worth publishing as a limited service for a few weeks. For the overall layout, see <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price black nail designs</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A plain black set looks like the simplest thing on your menu, but dark pigment is unforgiving: any flooding at the cuticle or thin patch at the edge shows. Price it on what it really takes you:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Time a full black set, clean-up of the sidewalls included, and multiply the hours by the amount you need to earn per hour.</li>
          <li><strong>Plus product cost.</strong> Base, colour, top coat (matte if chosen), and powders, magnetic gel, foil or gems where used.</li>
          <li><strong>Plus a nail art add-on tier.</strong> Effects and art add minutes, and those minutes are paid.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">Work out your base price with the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link>, then add the tier that matches the design:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Black examples', 'How to set the price']}
          rows={[
            ['Simple', 'A change of finish, or one accent nail', 'Matte top coat, nude accent nail, gold foil on one nail, a single spider web', 'The added minutes at your hourly target, plus the product'],
            ['Detailed', 'An effect or a precise design on all ten nails', 'Black chrome, black cat eye, black French, abstract lines on nude, black to nude ombré', 'Same method. Plan extra time for crisp edges, black on a nude base shows every wobble'],
            ['Full set art', 'Hand-painted or layered work on most nails', 'Lace pattern, marble, black and gold geometric, embedded flowers or gems', 'Block a longer appointment and price the slot as a whole'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Removal matters with dark colours too: if a client arrives with a black set from elsewhere, removal is its own line with its own duration. Further reading: <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell black sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Black sets are requested for events, shoots and Halloween, which means fixed dates and little room to reschedule. Lock the appointment in properly.</p>
        <ArticleChecklist title="Before you publish your black sets" items={[
          'Photograph black on a light, plain background so the shape and the shine are readable.',
          'Show the price and the duration of each level: solid, with effect, with nail art.',
          'For long sets and date-bound bookings, take a deposit at booking and state your cancellation terms.',
          'Publish seasonal black sets as limited services with an end date.',
          'Ask for the client\'s reference photo in advance to confirm which tier it falls into.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">Nelsy is a booking page you put in your link in bio. Each service is listed with a photo, a price and a duration. Clients pay a deposit or the full amount at booking and get an email reminder 24 hours before their appointment. See <Link to="/features/deposits" className="underline text-[#F52B8C]">how deposits at booking work</Link> and the guide to <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">deposits for nail techs</Link>.</p>
        <p className="text-gray-700 leading-relaxed">It costs $29.99/month with a 14-day free trial, and Nelsy takes 0% commission.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for black sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Black is hard to photograph badly and easy to photograph flat. Aim for contrast and reflections, and say clearly that the set can be booked.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>Gloss and matte black on the same hand, to let clients vote in the comments or in a story poll.</li>
          <li>A close-up of the cuticle line on a solid black set: it shows your precision better than any caption.</li>
          <li>Black chrome or cat eye filmed while the hand moves.</li>
          <li>A black and gold art set photographed on a pale background.</li>
          <li>A story a few weeks before Halloween with your limited black set and the remaining slots.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Add your booking link to stories and keep it in your bio. For story formats that lead to appointments, read <Link to="/blog/nail-tech-story-ideas-that-get-clients-to-book" className="underline text-[#F52B8C]">nail tech story ideas that get clients to book</Link>.</p>
      </section>
    </div>
  ),
});
export {};
