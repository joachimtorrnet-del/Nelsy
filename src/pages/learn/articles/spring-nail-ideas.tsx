import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'spring-nail-ideas',
  title: '50 Spring Nail Ideas to Add to Your Menu (With Pricing Tips)',
  coverTitle: '50 Spring Nail Ideas',
  seoTitle: '50 Spring Nail Ideas to Add to Your Menu (With Pricing Tips)',
  excerpt: 'For nail techs: 50 spring nail ideas to offer your clients, from pale pastels to florals and early brights, with how to turn them into a spring menu, price it and pre-book it.',
  seoDescription: '50 spring nail ideas for nail techs: pastels, florals and fresh brights to offer your clients, with how to name, price and pre-book a spring menu.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['spring nail ideas', 'spring nails', 'spring nail designs', 'nail techs', 'spring nail ideas for nail techs', 'spring nail menu', 'floral nail art pricing', 'seasonal pre-booking'],
  heroImage: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
  heroImageAlt: '50 spring nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Inspo Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The spring nail ideas worth offering your clients are a pastel palette, a floral art option and one sheer or glazed finish: group them into three or four named spring sets and announce them while clients are still wearing winter colours.",
    detail: "Pastels are less forgiving than dark shades and floral art is slow if you have not practised it, so time your own sets before you price them. Let regulars pre-book the spring menu first and take a deposit for the floral appointments.",
    points: [
      { label: "What to put on your menu", text: "A pastel colour set, a glazed or pearl finish set, and a floral set offered as accents or as a full set." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus an art tier based on how many nails carry flowers." },
      { label: "When to announce", text: "A few weeks before your first spring appointments, with dated offers for Easter and Mother's Day if you celebrate them." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'How to use this list as a nail tech' },
    { id: 'spring-pastels', label: 'Spring pastels' },
    { id: 'spring-florals', label: 'Spring florals and botanicals' },
    { id: 'fresh-brights', label: 'Fresh spring brights' },
    { id: 'spring-nail-art', label: 'Spring nail art designs' },
    { id: 'spring-effects', label: 'Spring effects and finishes' },
    { id: 'menu', label: 'Which spring designs to put on your menu' },
    { id: 'announce', label: 'When to announce your spring menu and open pre-booking' },
    { id: 'pricing', label: 'How to price spring nail designs' },
    { id: 'selling', label: 'How to sell your spring sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['summer-nail-ideas', 'pink-nail-ideas', 'white-nail-ideas', 'best-nail-colors-every-season'],
  faq: [
    { q: 'Which nail colours should I offer clients in spring?', a: 'Pastel pink, lavender, mint, powder blue and lemon yellow are the spring staples to swatch first. Add floral nail art, cherry blossom included, for March and April. By late spring, have a few brighter, more saturated colours ready for clients who start moving towards summer.' },
    { q: 'When should I start promoting spring nail content?', a: 'Count back from the first week you want spring sets in your diary. If that is early March, start showing pastels and your spring menu in February, while clients are deciding what follows their winter colours. Message your regulars before you post publicly so they can choose their dates first.' },
    { q: 'How should I price floral nail art?', a: 'Price it by time, not by flower. Time yourself painting florals on two nails and on ten, multiply by your hourly target, add the product, and publish two clear options: floral accents and a full floral set. Sculpted 3D flowers and pressed flowers take longer to build and seal, so treat them as the top tier.' },
    { q: 'Do I need a deposit for a spring set?', a: 'For a plain pastel colour it is your choice. For floral sets that block a long slot, and for appointments booked weeks ahead around Easter or Mother\'s Day, a deposit at booking protects the time you have reserved. Show the amount and your cancellation terms on your booking page.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this list as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">When the weather turns, your clients start asking for something lighter: soft pastels, flowers, clean fresh colour. This list is for you, the nail tech who has to decide what to stock, what to practise and what to put on the menu. It holds 50 spring nail ideas, from delicate florals to pale pastels and bright early-season colours.</p>
        <p className="text-gray-700 leading-relaxed">Use the five idea sections to choose your palette and your art options. Then read the business sections that follow: which designs to put on your spring menu and how to name them, when to announce the menu and open pre-booking, a pricing method, how to sell the sets with a deposit and photos on your booking page, and what to post on Instagram.</p>
      </section>

      <section id="spring-pastels">
        <h2 className="font-serif text-2xl font-bold mb-4">Spring pastels (10)</h2>
        <ol className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Baby pink: the spring classic, and the first pastel to have on your display</li>
          <li>Lilac: soft purple; an easy suggestion for a client new to pastels</li>
          <li>Mint green: fresh, clean, seasonal</li>
          <li>Powder blue: soft and airy</li>
          <li>Lemon yellow: cheerful and warm</li>
          <li>Pastel peach: warm and soft</li>
          <li>Sage green: muted, earthy pastel; modern and wearable</li>
          <li>Lavender: slightly cooler and deeper than lilac</li>
          <li>Sky blue: light, open, fresh</li>
          <li>Pastel coral: soft orange-pink warmth</li>
        </ol>
        <ArticleCallout variant="info" title="For nail techs">
          Pale pastels can go streaky. Plan time for thin coats, or a white or milky base under the colour, and include that time when you set the duration of your pastel service.
        </ArticleCallout>
      </section>

      <section id="spring-florals">
        <h2 className="font-serif text-2xl font-bold mb-4">Spring florals and botanicals (10)</h2>
        <ol start={11} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Cherry blossom nail art: a spring design worth practising before March</li>
          <li>Daisy florals on a pastel or white base</li>
          <li>Tulip nail art</li>
          <li>Pressed flower effect: dried flower effect inside gel</li>
          <li>Botanical line drawing: fine pen-style botanical illustrations</li>
          <li>Rose nail art on nude or pink</li>
          <li>Wildflower meadow abstract design</li>
          <li>Leaf and blossom combination</li>
          <li>Floral French tip: flowers at the tip or along the smile line</li>
          <li>3D flower accent nail: raised flower charm or sculpted gel flowers</li>
        </ol>
      </section>

      <section id="fresh-brights">
        <h2 className="font-serif text-2xl font-bold mb-4">Fresh spring brights (10)</h2>
        <ol start={21} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Bright coral: the bridge from spring to summer</li>
          <li>Grass green: vivid, fresh, very spring</li>
          <li>Aqua: blue-green; light and fresh</li>
          <li>Bright yellow: sunny, cheerful, high-energy</li>
          <li>Hot pink: stronger than pastel; works mid-to-late spring</li>
          <li>Electric blue: a spring push into summer energy</li>
          <li>Bright turquoise: fresh and coastal</li>
          <li>Bold red: a classic to suggest after muted winter palettes</li>
          <li>True white: a clean, fresh reset after winter</li>
          <li>Bright lavender: between pastel and saturated purple</li>
        </ol>
      </section>

      <section id="spring-nail-art">
        <h2 className="font-serif text-2xl font-bold mb-4">Spring nail art designs (10)</h2>
        <ol start={31} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Rainbow across a multi-nail set</li>
          <li>Butterfly nail art: a spring motif that works as a single accent</li>
          <li>Easter egg nail art with pastel patterns</li>
          <li>Chick and bunny illustrated nail art</li>
          <li>Abstract pastel swirls</li>
          <li>Cloud and sun accent nails</li>
          <li>Pastel colour block: two soft tones divided cleanly</li>
          <li>Spring skittles: pastel rainbow across all ten nails</li>
          <li>Bee nail art on yellow or white</li>
          <li>Ladybird (ladybug) accent on a green base</li>
        </ol>
      </section>

      <section id="spring-effects">
        <h2 className="font-serif text-2xl font-bold mb-4">Spring effects and finishes (10)</h2>
        <ol start={41} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Aurora powder in spring tones: shifting pink-to-green or pink-to-purple</li>
          <li>Jelly nails in a pastel: translucent spring colour</li>
          <li>Glazed finish on pastel: glazed donut effect in spring shades</li>
          <li>Holographic shimmer over pastels</li>
          <li>Floral foil over a light base</li>
          <li>Chrome on pastel base: chrome in a complementary colour</li>
          <li>Fine glitter in a pastel gel</li>
          <li>Pearl or lustre finish on pale pink</li>
          <li>Cat eye gel in a pastel tone</li>
          <li>Iridescent top coat over a neutral pastel</li>
        </ol>
        <p className="text-gray-700 mt-4 leading-relaxed">Related: <Link to="/blog/summer-nail-ideas" className="underline text-[#F52B8C]">summer nail ideas</Link> · <Link to="/blog/pink-nail-ideas" className="underline text-[#F52B8C]">pink nail ideas</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which spring designs to put on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Pick what you can deliver cleanly and repeat. A spring menu of three or four sets is enough: one for the client who only wants a colour change, one with a finish, and one or two with art. Everything else in this list stays in your head as an option for custom requests.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Spring Pastel Set', 'Your usual service in one pastel, or a different pastel on each nail', 'Ideas 1 to 10, 31, 37 and 38'],
            ['Spring Glaze Set', 'A pastel or pale base with a glazed, pearl, jelly or aurora finish', 'Ideas 41 to 50'],
            ['Spring Floral Accents', 'A colour set with flowers or a small motif on two to four nails', 'Ideas 11 to 13, 16, 19, 32, 35, 36, 39 and 40'],
            ['Full Floral Set', 'Florals or botanicals on every nail, pressed flowers or 3D flowers', 'Ideas 14, 15, 17, 18 and 20'],
            ['Easter Set (dated)', 'Pastel patterns and illustrated characters, offered for a short window', 'Ideas 33 and 34'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">The brights (ideas 21 to 30) do not need their own line: they are colour choices inside the first set, and you can move them forward as the season warms up. For names, stay literal. A client scrolling your booking page should know from the title alone whether "Spring Floral Accents" or "Full Floral Set" matches the picture she saved.</p>
        <p className="text-gray-700 leading-relaxed">If your menu itself needs work before you add a season to it, start with <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="announce">
        <h2 className="font-serif text-2xl font-bold mb-4">When to announce your spring menu and open pre-booking</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">If the weeks after the holidays are quieter for you, use them to prepare. Set the date of your first spring appointments and plan back from it.</p>
        <ArticleChecklist title="Spring menu launch plan" items={[
          'Five weeks before: choose the palette and practise the florals until you know your timing.',
          'Four weeks before: photograph each set and write the service names, prices and durations.',
          'Three weeks before: message your regulars with the menu and invite them to pre-book.',
          'Two weeks before: publish the spring services on your booking page and announce them on your feed.',
          'Dated offers: open Easter and Mother\'s Day slots separately, each with its own last booking date.',
          'End of season: take the spring services down and bring in your summer colours.',
        ]} />
        <p className="text-gray-700 leading-relaxed">Pre-booking does two things for you: it fills the first weeks of the season before they arrive, and it shows you which sets clients actually choose, so you know what to stock. If the start of the year is slow for you, there are more ideas in <Link to="/blog/how-to-get-nail-clients-slow-season" className="underline text-[#F52B8C]">how to get nail clients in the slow season</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price spring nail designs</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Spring looks light, but it is not quick: pastels need careful coats and flowers are painted petal by petal. Set each price from your own numbers:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Paint the set once, time it honestly, and block that time in your diary.</li>
          <li><strong>Plus product cost.</strong> Base, colour, any white underlay, powders, foil, dried flowers, charms.</li>
          <li><strong>Plus a nail art add-on tier.</strong> For florals, the simplest way to tier is by how many nails carry art.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">Run the base price through the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link>, then add the tier:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Spring examples', 'How to set the price']}
          rows={[
            ['Simple', 'A finish across the set, or a small motif on one or two nails', 'Glazed pastel, pearl finish, one daisy or butterfly accent', 'The added minutes at your hourly target, plus the powder or foil'],
            ['Detailed', 'Art on several nails, or a pattern on all ten', 'Floral French tips, cherry blossom on four nails, pastel swirls, colour block', 'Same method. Plan extra time for fine linework and for curing between layers'],
            ['Full set art', 'Hand-painted, encapsulated or sculpted work on most nails', 'Wildflower meadow set, pressed flowers in gel, 3D gel flowers', 'A longer appointment priced as one slot, with the materials counted in'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Show the tier on the service itself, so the client picks it when she books and you do not have to discuss it at the desk. There is a fuller breakdown in <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell your spring sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Florals are a visual sale. A client will not book "floral nail art" from a line of text, but she will book the exact set she can see, at a stated price, for a stated length of time.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>Photograph every spring set in daylight and attach the photo to its service.</li>
          <li>Give the floral sets their real duration, so your diary reflects the work.</li>
          <li>Ask for a deposit at booking on the full floral set and on Easter and Mother's Day slots.</li>
          <li>State your cancellation terms next to the deposit.</li>
          <li>Keep your booking link in your Instagram bio, so the path from a post to a paid booking is one tap.</li>
        </ul>
        <p className="text-gray-700 mb-4 leading-relaxed">Nelsy gives you that booking page for your link in bio: services with a photo, a price and a duration, a deposit or full payment taken at booking, and an email reminder sent to the client 24 hours before. See <Link to="/features/deposits" className="underline text-[#F52B8C]">how deposits work</Link> and the practical guide to <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">deposits for nail techs</Link>.</p>
        <p className="text-gray-700 leading-relaxed">The price is $29.99/month, with a 14-day free trial and 0% Nelsy commission on what you earn.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for spring sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Show the change of season on your page before your clients feel it. What you post in the weeks before spring is what they will ask for when it arrives.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A transition reel: a dark winter set removed, the same client leaving in a pastel.</li>
          <li>Your pastel swatches lined up in daylight, with a question in the caption asking which one she would pick.</li>
          <li>A slow close-up of a flower being painted, one petal at a time.</li>
          <li>The spring menu as a carousel, with set names, durations and the date pre-booking opens.</li>
          <li>Stories with your open slots for Easter week and Mother's Day, linked to your booking page.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Stories are a good place to ask for the booking, because you can put the link right there. For formats to copy, read <Link to="/blog/nail-tech-story-ideas-that-get-clients-to-book" className="underline text-[#F52B8C]">nail tech story ideas that get clients to book</Link>.</p>
      </section>
    </div>
  ),
});
export {};
