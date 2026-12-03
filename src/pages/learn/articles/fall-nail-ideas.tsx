import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'fall-nail-ideas',
  title: '50 Fall Nail Ideas to Offer Your Clients (With Pricing Tips)',
  coverTitle: '50 Fall Nail Ideas',
  seoTitle: '50 Fall Nail Ideas to Offer Your Clients (With Pricing Tips)',
  excerpt: 'A guide for nail techs: 50 fall nail ideas to offer your clients, from earthy neutrals to deep colours, plus how to build a fall menu, price it and pre-book it.',
  seoDescription: '50 fall nail ideas for nail techs: burgundy, rust, brown and autumn nail art to offer clients, with how to name, price and pre-book your fall menu.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['fall nail ideas', 'autumn nails', 'fall nail designs', 'nail techs', 'fall nail ideas for nail techs', 'seasonal nail menu', 'nail art pricing', 'nail tech pre-booking'],
  heroImage: 'linear-gradient(135deg, #FFF7ED 0%, #FEF3C7 100%)',
  heroImageAlt: '50 fall nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Inspo Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The fall nail ideas worth offering your clients are burgundy, chocolate brown, rust and a warm neutral, plus one or two art sets: turn them into a short fall menu and announce it before the season starts.",
    detail: "Most fall sets are solid colours on your usual base service, so the work is in choosing a tight palette, naming the sets and pricing the art on top. Open pre-booking for your regulars first, and take a deposit for the long art appointments.",
    points: [
      { label: "What to put on your menu", text: "A fall palette of six to eight colours, one finish set and one or two art sets, each with a photo, a price and a duration." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus a simple, detailed or full set art add-on." },
      { label: "When to announce", text: "A few weeks before the first appointments you want to fill, with pre-booking for regulars before you post it publicly." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'How to use this list as a nail tech' },
    { id: 'warm-autumnal', label: 'Warm and earthy autumnal colours' },
    { id: 'deep-dark', label: 'Deep and dark fall colours' },
    { id: 'neutrals-fall', label: 'Fall neutrals' },
    { id: 'fall-nail-art', label: 'Fall nail art designs' },
    { id: 'fall-effects', label: 'Fall effects and finishes' },
    { id: 'menu', label: 'Which fall designs to put on your menu' },
    { id: 'announce', label: 'When to announce your fall menu and open pre-booking' },
    { id: 'pricing', label: 'How to price fall nail designs' },
    { id: 'selling', label: 'How to sell your fall sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['winter-nail-ideas', 'black-nail-ideas', 'red-nail-ideas', 'best-nail-colors-every-season'],
  faq: [
    { q: 'Which fall nail colours should a nail tech stock?', a: 'Cover three families: warm and earthy (burnt orange, rust, terracotta, mustard), deep and dark (burgundy, oxblood, chocolate brown, deep olive, plum) and warm neutrals (mushroom, taupe, chai). The neutrals give an autumnal feel without looking overtly seasonal, which suits clients who prefer understated colour. You do not need every shade in this list: pick six to eight you will actually use and swatch them on a display.' },
    { q: 'When should I start promoting fall nail content?', a: 'Work backwards from the first week you want to do fall sets. If that is early September, start posting swatches and your fall menu from late August, so the content and your availability are visible before clients choose their next set. Offer your regulars the slots first, then post publicly.' },
    { q: 'How do I price a fall nail art set?', a: 'Use the same method as the rest of your menu: the time you block multiplied by your hourly target, plus the product the set uses, plus a nail art add-on tier that matches the work. Time yourself on one leaf or plaid set before you publish the price, because hand-painted art is where appointments run over.' },
    { q: 'Should I take a deposit for seasonal sets?', a: 'It makes sense for the long art appointments and for any slot a client pre-books weeks ahead. A deposit paid at booking confirms she is committed and covers part of your time if she does not show up. Write the amount and your cancellation terms on your booking page so she reads them before paying.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this list as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Fall is the season when your clients swap brights for rich, warm and moody colours. This list is written for you, the nail tech: 50 fall nail ideas you can offer, grouped by colour family, art and finish, so you can pick a palette and build a seasonal menu from it.</p>
        <p className="text-gray-700 leading-relaxed">Go through the ideas, then read the last five sections. They cover which designs to put on your fall menu and how to name them, when to announce the menu and open pre-booking, a method to price the sets, how to sell them with a deposit and photos on your booking page, and what to post on Instagram to get booked for them.</p>
      </section>

      <section id="warm-autumnal">
        <h2 className="font-serif text-2xl font-bold mb-4">Warm and earthy autumnal colours (10)</h2>
        <ol className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Burnt orange: the colour clients picture when they say "fall nails"</li>
          <li>Rust: deeper, more muted orange-brown; earthy and wearable</li>
          <li>Terracotta: warm clay tone; an easy suggestion for a client who finds orange too bright</li>
          <li>Copper: warm metallic with an autumnal feel</li>
          <li>Mustard yellow: bold, seasonal, strong in photos for your page</li>
          <li>Caramel: warm mid-brown with orange warmth</li>
          <li>Pumpkin orange: slightly brighter, a seasonal statement for October</li>
          <li>Amber: golden-brown; warm and jewel-like</li>
          <li>Golden yellow: harvest-inspired, warm and rich</li>
          <li>Warm brick red: between red and terracotta; versatile for clients who always wear red</li>
        </ol>
      </section>

      <section id="deep-dark">
        <h2 className="font-serif text-2xl font-bold mb-4">Deep and dark fall colours (10)</h2>
        <ol start={11} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Burgundy: deep wine red, a safe first suggestion for an undecided client</li>
          <li>Oxblood: darker than burgundy, almost black-red</li>
          <li>Chocolate brown: rich, warm, grounding</li>
          <li>Dark plum: deep purple-brown; sophisticated</li>
          <li>Deep forest green: dark, earthy, carries a client from autumn into winter</li>
          <li>Garnet: deep red with a jewel-like quality</li>
          <li>Dark fig: deep purple-brown; unusual, good for a client who wants something different</li>
          <li>Black with warm undertone: near-black in brown or red</li>
          <li>Dark olive: muted, earthy green</li>
          <li>Deep navy: cool, structured, transitions well into winter</li>
        </ol>
        <ArticleCallout variant="info" title="For nail techs">
          Dark colours show every flaw. Plan a few extra minutes for cuticle prep and a clean line at the sidewalls, and cap the free edge so the tip wear does not show after a few days.
        </ArticleCallout>
      </section>

      <section id="neutrals-fall">
        <h2 className="font-serif text-2xl font-bold mb-4">Fall neutrals (10)</h2>
        <ol start={21} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Warm taupe: grey-beige with warmth</li>
          <li>Mushroom: muted, earthy brown-nude</li>
          <li>Chai: warm spiced brown-nude</li>
          <li>Walnut: mid-brown nude</li>
          <li>Cashmere: soft warm cream-beige</li>
          <li>Stone: cool greige; works all seasons but feels very autumnal</li>
          <li>Dark nude: deeper than the skin-tone nudes your client usually wears</li>
          <li>Mink: grey-taupe neutral</li>
          <li>Warm sand: golden-beige</li>
          <li>Biscuit: light warm brown; soft and elegant</li>
        </ol>
      </section>

      <section id="fall-nail-art">
        <h2 className="font-serif text-2xl font-bold mb-4">Fall nail art designs (10)</h2>
        <ol start={31} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Autumn leaf nail art: maple and oak leaf designs</li>
          <li>Pumpkin nail art</li>
          <li>Abstract autumnal ombré: orange to burgundy</li>
          <li>Mushroom nail art: illustrated fungi designs</li>
          <li>Spiderweb nail art (October / Halloween)</li>
          <li>Ghost and pumpkin Halloween set</li>
          <li>Berry and floral botanical design</li>
          <li>Acorn and pinecone illustrations</li>
          <li>Dark florals: moody, jewel-toned flower designs</li>
          <li>Autumnal plaid or tartan pattern</li>
        </ol>
      </section>

      <section id="fall-effects">
        <h2 className="font-serif text-2xl font-bold mb-4">Fall effects and finishes (10)</h2>
        <ol start={41} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Velvet matte on burgundy or oxblood</li>
          <li>Copper chrome: warm metallic with autumnal feel</li>
          <li>Gold foil over a dark base</li>
          <li>Dark cat eye gel: shifting shimmer on deep colours</li>
          <li>Aurora powder over deep red or plum</li>
          <li>Fine gold glitter in a warm-toned gel</li>
          <li>Shimmer in terracotta or rust</li>
          <li>Chrome on dark forest green</li>
          <li>Dark duochrome: shifts between two dark colours</li>
          <li>Textured pumpkin nail (3D textured design for seasonal clients)</li>
        </ol>
        <p className="text-gray-700 mt-4 leading-relaxed">Related: <Link to="/blog/winter-nail-ideas" className="underline text-[#F52B8C]">winter nail ideas</Link> · <Link to="/blog/best-nail-colors-every-season" className="underline text-[#F52B8C]">best nail colours for every season</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which fall designs to put on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Fifty ideas is a reference, not a menu. A seasonal menu works when it is short enough to read in one screen: a palette, one finish option and one or two art sets. Each line should be an appointment with a duration you already know.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Fall Colour Edit', 'Your usual gel or builder service in one of six to eight fall shades you have swatched', 'Ideas 1 to 30: choose a few from each family'],
            ['Fall Finish Set', 'A fall shade plus one effect across the set: matte, chrome, cat eye or foil', 'Ideas 41 to 49'],
            ['Fall Art Set', 'A fall shade plus hand-painted art on two to four nails', 'Ideas 31, 33, 34, 37, 38, 39 and 40'],
            ['Halloween Set (October only)', 'Themed art on most nails, offered for a few weeks', 'Ideas 32, 35, 36 and 50'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Name the sets with the season and the level of work, because that is what a client understands at a glance. "Fall Art Set" tells her what she is booking; a poetic name does not. If you want named colours, keep them for the swatch display and the caption, not the service title.</p>
        <p className="text-gray-700 leading-relaxed">Add the fall sets as temporary services next to your permanent ones and remove them when the season ends. For the structure of the full menu, read <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="announce">
        <h2 className="font-serif text-2xl font-bold mb-4">When to announce your fall menu and open pre-booking</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Decide the first week you want fall sets in your chair, then count backwards. A simple plan looks like this:</p>
        <ArticleTable
          headers={['When', 'What you do']}
          rows={[
            ['About four weeks before', 'Choose the palette, do the sets on tips or on yourself, take the photos'],
            ['About three weeks before', 'Tell your regulars first: a message or a story for close friends with the menu and the dates you are opening'],
            ['About two weeks before', 'Publish the fall services on your booking page and announce the menu on your feed'],
            ['During the season', 'Post one fall set a week with the service name, and say which slots are left'],
            ['Early October', 'Open the Halloween set as a short, dated offer'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Pre-booking is simply letting clients reserve those slots before the season begins. Give regulars a head start of a few days, ask for a deposit to hold each slot, and be clear about the date the menu ends. The same logic applies to the busy weeks at the end of the year: see the <Link to="/blog/holiday-booking-strategy-nail-techs" className="underline text-[#F52B8C]">holiday booking strategy for nail techs</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price fall nail designs</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A seasonal set should not get a price pulled from another tech's page. Your costs and your speed are yours, so build each price from three parts:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Do each fall set once before you sell it and time it from prep to top coat, cleanup included.</li>
          <li><strong>Plus product cost.</strong> The base service, the colour, and whatever the finish uses: chrome powder, foil, matte top coat, magnetic gel.</li>
          <li><strong>Plus a nail art add-on tier.</strong> A solid burgundy and a hand-painted plaid set are not the same appointment, so the art is priced on top.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">The free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link> does the arithmetic for you. For the art, three tiers cover everything in this list:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Fall examples', 'How to set the price']}
          rows={[
            ['Simple', 'One finish across the set, or art on one or two accent nails', 'Velvet matte, gold foil on a dark base, a single leaf accent', 'The extra minutes it adds, at your hourly target, plus the product'],
            ['Detailed', 'An effect or art on every nail that needs blending or placement', 'Orange to burgundy ombré, cat eye, chrome on forest green, dark florals', 'Same method. Plan extra time for dark bases, they need clean edges'],
            ['Full set art', 'Hand-painted or 3D work on most nails', 'Plaid or tartan, ghost and pumpkin set, textured pumpkin nails', 'Block a longer appointment and price the whole slot, not each nail'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Describe the tiers in plain words on your menu so a client can place her inspo photo before she books. More detail in <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell your fall sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A seasonal menu sells when the client can see the set, see the price and reserve it in the same minute. It fails when she has to send a message and wait for your answer.</p>
        <ArticleChecklist title="Before you publish your fall menu" items={[
          'One photo per fall service, taken by you, on a real hand or a full set of tips.',
          'The price and the duration on every service, art tiers included.',
          'A deposit at booking for the art sets and for any slot pre-booked weeks ahead.',
          'Your cancellation terms written next to the deposit.',
          'An end date in the service description, so clients know the menu is temporary.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">With Nelsy, your booking page sits in your link in bio. Each service shows a photo, a price and a duration, and the client pays a deposit or the full amount when she books, then gets an email reminder 24 hours before. See how <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits at booking</Link> work, or read the guide on <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">taking deposits as a nail tech</Link>.</p>
        <p className="text-gray-700 leading-relaxed">Nelsy costs $29.99/month after a 14-day free trial, with 0% Nelsy commission on your bookings.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for fall sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Your fall content has one job: show the sets on your menu, under the names they have on your booking page, before clients decide what to get next.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A swatch reel of your fall palette, one stick per shade, with the menu name on screen.</li>
          <li>A carousel of the fall menu: one photo per set, service name and duration in the caption.</li>
          <li>A before and after from a summer bright to a deep fall colour on the same client.</li>
          <li>A process clip of one art set, the plaid or the leaves, filmed from above.</li>
          <li>A story with the pre-booking dates and the slots still open, with your booking link.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Batch the photos and clips in one session before the season so you are not filming between clients. To plan the weeks, use the <Link to="/blog/nail-tech-content-calendar-30-day" className="underline text-[#F52B8C]">30-day content calendar for nail techs</Link>.</p>
      </section>
    </div>
  ),
});
export {};
