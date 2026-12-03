import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'winter-nail-ideas',
  title: '50 Winter Nail Ideas for Your Festive Menu (With Pricing Tips)',
  coverTitle: '50 Winter Nail Ideas',
  seoTitle: '50 Winter Nail Ideas for Your Festive Menu (With Pricing Tips)',
  excerpt: 'Written for nail techs: 50 winter nail ideas to offer your clients, from festive reds to icy blues, with how to build a festive menu, price it and pre-book December.',
  seoDescription: '50 winter nail ideas for nail techs: festive red, dark green, chrome and glitter sets to offer clients, plus how to price and pre-book a festive menu.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['winter nail ideas', 'winter nails', 'winter nail designs', 'nail techs', 'winter nail ideas for nail techs', 'christmas nail menu', 'festive nail pricing', 'nail tech holiday booking'],
  heroImage: 'linear-gradient(135deg, #F8F9FF 0%, #E0E7FF 100%)',
  heroImageAlt: '50 winter nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Inspo Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The winter nail ideas worth offering your clients are classic red, dark green, a jewel tone, silver chrome and a glitter finish: package them as a short festive menu and open your December diary early.",
    detail: "December appointments are the ones clients plan around parties and family dates, so the slots matter as much as the designs. Publish the menu before you open the diary, let regulars pre-book first, and take a deposit on every festive slot.",
    points: [
      { label: "What to put on your menu", text: "A festive colour set, a sparkle or chrome set and one art set, then a quieter January option once the parties are over." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus an add-on tier for glitter, gems, charms and hand-painted art." },
      { label: "When to announce", text: "Several weeks before your first festive appointments, with a pre-booking window for regulars and a deposit to hold each slot." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'How to use this list as a nail tech' },
    { id: 'festive', label: 'Festive Christmas nails' },
    { id: 'winter-jewel', label: 'Winter jewel tones' },
    { id: 'icy-winter', label: 'Icy and frosty winter' },
    { id: 'winter-nail-art', label: 'Winter nail art designs' },
    { id: 'winter-effects', label: 'Winter effects and finishes' },
    { id: 'menu', label: 'Which winter designs to put on your menu' },
    { id: 'announce', label: 'When to announce your festive menu and open pre-booking' },
    { id: 'pricing', label: 'How to price winter nail designs' },
    { id: 'selling', label: 'How to sell your festive sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['fall-nail-ideas', 'spring-nail-ideas', 'red-nail-ideas', 'how-to-handle-christmas-nail-rush'],
  faq: [
    { q: 'Which winter nail colours should a nail tech stock?', a: 'Plan for a classic creme red, a dark green, a navy and a burgundy, plus silver and gold chrome for the festive weeks. Check that you have enough of each before December, because running out of red in the busiest week costs you appointments. For January, have dark neutrals and clean nudes ready for clients who want to move away from festive looks.' },
    { q: 'Should I create a specific Christmas nail menu?', a: 'Yes: a dedicated festive nail menu with specific designs, prices and booking dates tells clients what is available and manages expectations. It also lets you say honestly how many festive slots are left, and it gives you a clear set of services to show in your content during the booking window.' },
    { q: 'When should I open my December diary?', a: 'Work backwards from your first festive appointment. Publish the menu, give your regulars a few days to pre-book their usual rhythm, then open the remaining slots to everyone. The earlier your December dates are visible on your booking page, the less you have to manage by message in the busy weeks.' },
    { q: 'How do I price festive nail art without undercharging?', a: 'Price the base service from the time you block and your hourly target, add the product, then add an art tier. Gems, charms and hand-painted characters take time to place and seal, so time one full set before you publish the price, and block the longer appointment instead of squeezing it into a standard slot.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this list as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Winter covers two very different periods in your diary: the festive weeks, when clients want red, green and sparkle for specific dates, and January and February, when they want something calmer. This guide is for you, the nail tech: 50 winter nail ideas to offer, from festive reds to icy blues, sorted so you can build a menu for both periods.</p>
        <p className="text-gray-700 leading-relaxed">The ideas come first. After them, five sections deal with the business side: which designs belong on your menu and what to call them, when to announce the festive menu and open pre-booking, how to price the sets with a method, how to sell them with deposits and photos on your booking page, and what to post on Instagram.</p>
      </section>

      <section id="festive">
        <h2 className="font-serif text-2xl font-bold mb-4">Festive Christmas nails (10)</h2>
        <ol className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Classic red: the Christmas nail every client understands; keep a good creme red in stock</li>
          <li>Red and gold combination</li>
          <li>Dark green: forest, emerald, or deep holly green</li>
          <li>Red and green festive combination</li>
          <li>Gold: full metallic gold for maximum festive glam</li>
          <li>Silver: icy and festive</li>
          <li>Red glitter: an elevated classic with sparkle</li>
          <li>Green with gold foil detail</li>
          <li>Candy cane nails: red and white stripe design</li>
          <li>Gingerbread man nail art</li>
        </ol>
      </section>

      <section id="winter-jewel">
        <h2 className="font-serif text-2xl font-bold mb-4">Winter jewel tones (10)</h2>
        <ol start={11} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Midnight navy: deep, rich blue</li>
          <li>Sapphire blue: vivid jewel blue</li>
          <li>Emerald green: vibrant, rich, festive-adjacent</li>
          <li>Deep plum: dark purple; moody and elegant</li>
          <li>Burgundy: wine red; a set a client can wear all winter</li>
          <li>Deep teal: dark blue-green; complex and modern</li>
          <li>Oxblood: near-black dark red</li>
          <li>Ruby red: deeper than classic red; gemstone quality</li>
          <li>Dark violet: intense purple-blue</li>
          <li>Black cherry: very dark pink-red</li>
        </ol>
      </section>

      <section id="icy-winter">
        <h2 className="font-serif text-2xl font-bold mb-4">Icy and frosty winter (10)</h2>
        <ol start={21} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Ice blue: pale, frosty, crystalline</li>
          <li>Silver chrome: mirror metallic; a winter statement set</li>
          <li>White with silver glitter</li>
          <li>Powder blue: soft, cool, delicate</li>
          <li>Glazed donut: sheer white with silver shimmer, an option for clients who want winter without Christmas</li>
          <li>Holographic silver: rainbow shimmer in a cool silver</li>
          <li>Pale lavender: soft, frosty purple</li>
          <li>Frosted white matte: snow-like velvet finish</li>
          <li>Pale grey: cool and quiet</li>
          <li>Crystalline clear with silver flecks</li>
        </ol>
        <ArticleCallout variant="info" title="For nail techs">
          The icy palette is your January menu. Once the festive sets come off, clients who do not want red or glitter any more can move to these without changing their usual service.
        </ArticleCallout>
      </section>

      <section id="winter-nail-art">
        <h2 className="font-serif text-2xl font-bold mb-4">Winter nail art designs (10)</h2>
        <ol start={31} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Snowflake nail art on dark or icy base</li>
          <li>Christmas tree illustration</li>
          <li>Reindeer nail art</li>
          <li>Plaid or tartan pattern in festive colours</li>
          <li>Holly and berries design</li>
          <li>Star nail art in gold</li>
          <li>Bauble illustration designs</li>
          <li>Bow detail: 3D or illustrated ribbon bow</li>
          <li>Abstract glitter storm: scattered glitter on a dark base</li>
          <li>Marble in white and gold for New Year</li>
        </ol>
      </section>

      <section id="winter-effects">
        <h2 className="font-serif text-2xl font-bold mb-4">Winter effects and finishes (10)</h2>
        <ol start={41} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Glitter tips on red or green</li>
          <li>Silver or gold chrome on any dark base</li>
          <li>Velvet matte on burgundy or plum</li>
          <li>Cat eye gel in dark tones</li>
          <li>Gold foil on dark green or navy</li>
          <li>Aurora powder on dark red or plum</li>
          <li>Rhinestone accent: crystals and gems for festive sets</li>
          <li>3D bow charm: a festive add-on you can offer on one or two nails</li>
          <li>Glitter ombré from base to tip</li>
          <li>Full glitter set: gel with glitter particles throughout for maximum sparkle</li>
        </ol>
        <p className="text-gray-700 mt-4 leading-relaxed">Related: <Link to="/blog/how-to-handle-christmas-nail-rush" className="underline text-[#F52B8C]">how to handle the Christmas nail rush</Link> · <Link to="/blog/fall-nail-ideas" className="underline text-[#F52B8C]">fall nail ideas</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which winter designs to put on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">In the festive weeks your time is the scarce thing, so the menu has to protect it. Offer a small number of sets you can repeat quickly and well, and keep one longer art option for the clients who want it and are ready to book the time.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Festive Colour Set', 'Your usual service in red, dark green, gold, silver or a jewel tone', 'Ideas 1 to 8 and 11 to 20'],
            ['Festive Sparkle Set', 'A festive colour plus glitter, chrome, foil or cat eye across the set', 'Ideas 41 to 46, 49 and 50'],
            ['Christmas Art Set', 'Hand-painted art, gems or charms on two to four nails, or on the full set as a longer appointment', 'Ideas 9, 10, 31 to 39, 47 and 48'],
            ['New Year Set', 'White and gold marble, silver chrome or a full glitter set for the last week of December', 'Ideas 22, 40 and 50'],
            ['Winter Reset (January)', 'An icy or pale shade on a clean, short shape', 'Ideas 21 to 30'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Call the sets what they are. "Christmas Art Set" is clear on a phone screen, and the description underneath can list what the client may choose: snowflakes, holly, a bow, a tartan accent. Limit the choices inside each set so you are not designing from scratch at every appointment.</p>
        <p className="text-gray-700 leading-relaxed">Put an end date on the festive services and switch to the January option when they come down. The general rules for building a menu are in <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="announce">
        <h2 className="font-serif text-2xl font-bold mb-4">When to announce your festive menu and open pre-booking</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Clients want their festive set fresh for a particular date, which pushes everyone towards the same few days. The earlier your slots are visible, the more evenly you can fill them. Plan it in steps, counting back from your first festive appointment:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Decide your December hours first.</strong> Extra days, your last working day, the days you are closed. Publish them before anything else.</li>
          <li><strong>Prepare the menu and the photos.</strong> Do each festive set once on tips so you have a photo and a real timing.</li>
          <li><strong>Open pre-booking to regulars.</strong> Give them a few days to reserve their December slot before you post publicly.</li>
          <li><strong>Announce to everyone.</strong> Post the festive menu with the booking dates and the deposit, and pin it.</li>
          <li><strong>Update weekly.</strong> Say which days still have slots and which are full, so late bookers move to the dates you need to fill.</li>
          <li><strong>Rebook January in the chair.</strong> A festive set needs a removal or infill a few weeks later, so offer that date before the client leaves.</li>
        </ol>
        <p className="text-gray-700 leading-relaxed">For the full plan, read the <Link to="/blog/holiday-booking-strategy-nail-techs" className="underline text-[#F52B8C]">holiday booking strategy for nail techs</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price winter nail designs</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Festive sets are easy to underprice, because the extras look small: a few gems, a bow, a bit of glitter. Each one adds minutes. Work the price out before the rush, not during it:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Use the timing from your practice set, with prep and cleanup included.</li>
          <li><strong>Plus product cost.</strong> Colour, glitter gel, chrome powder, foil, rhinestones and charms, counted per set.</li>
          <li><strong>Plus a nail art add-on tier.</strong> The tier reflects how long the decoration takes, not how festive it looks.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">Enter your own numbers in the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link> to get the base price, then add one of three tiers:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Winter examples', 'How to set the price']}
          rows={[
            ['Simple', 'One effect across the set, or decoration on one or two nails', 'Glitter tips, a gold star accent, one bow charm, velvet matte', 'The minutes it adds, at your hourly target, plus the product used'],
            ['Detailed', 'An effect or pattern on every nail', 'Glitter ombré, chrome on a dark base, snowflakes on all ten, candy cane stripes', 'Same method. Plan extra time for sealing glitter and gems so they last through the holidays'],
            ['Full set art', 'Hand-painted characters, tartan or heavy embellishment on most nails', 'Reindeer and gingerbread sets, full tartan, rhinestone layouts', 'Book it as its own longer appointment and price the slot as a whole'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">If you decide to charge differently for the busiest dates, state it on the menu in advance instead of announcing it in the chair. The tier logic is explained further in <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell your festive sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">An empty chair on a festive date is very hard to refill at the last minute. Selling the festive menu is mostly about making each booking firm.</p>
        <ArticleChecklist title="Before you open your December diary" items={[
          'A deposit, or full payment, at booking on every festive slot.',
          'Your cancellation and lateness terms visible before the client pays.',
          'A photo of each festive set on its service, so she books a design and not a vague idea.',
          'Durations that match your real timings, with the art set as a longer service.',
          'Your December hours and your last booking date written on the page.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">With Nelsy, the booking page in your link in bio shows each service with its photo, price and duration. The client pays a deposit or the full amount when she books and receives an email reminder 24 hours before the appointment. Read how <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits at booking</Link> work, and the guide to <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">nail tech deposits</Link>.</p>
        <p className="text-gray-700 leading-relaxed">Nelsy is $29.99/month with a 14-day free trial and 0% Nelsy commission.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for winter sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">In the weeks before the holidays, post less inspiration and more information: what you offer, what it costs in time, and which dates are open.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A pinned post with the festive menu: one photo per set, names matching your booking page.</li>
          <li>A reel of the red you use, applied in one take, with the service name on screen.</li>
          <li>A close-up of glitter, chrome and gems filmed under warm indoor light, the way they will be seen at a party.</li>
          <li>A weekly story with your remaining December slots and your last booking date.</li>
          <li>In January, a clean icy set with a caption inviting clients to book their reset.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Every post points to the link in your bio. For a full set of festive post ideas, see <Link to="/blog/christmas-marketing-ideas-nail-techs" className="underline text-[#F52B8C]">Christmas marketing ideas for nail techs</Link>.</p>
      </section>
    </div>
  ),
});
export {};
