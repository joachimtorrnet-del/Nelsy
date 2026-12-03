import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'pink-nail-ideas',
  title: '50 Pink Nail Ideas for Your Service Menu (and How to Price Them)',
  coverTitle: '50 Pink Nail Ideas',
  seoTitle: '50 Pink Nail Ideas for Nail Techs: Menu and Pricing Tips',
  excerpt: 'A guide for nail techs: 50 pink nail ideas for your clients, from sheer blush to hot pink chrome, with how to turn them into menu services, price them and fill your calendar with them.',
  seoDescription: '50 pink nail ideas for nail techs: soft, bright, chrome, ombré and nail art pinks to offer your clients, plus how to name, price and sell each one.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['pink nail ideas', 'pink nails', 'pink nail designs', 'nail techs', 'pink nail ideas for nail techs', 'nail service menu', 'how to price nail art'],
  heroImage: 'linear-gradient(135deg, #FFF0F6 0%, #FDDDE6 100%)',
  heroImageAlt: '50 pink nail ideas for nail techs and their service menu',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Inspo Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "For your menu, pink splits into two services: sheer and soft pinks that work as an everyday set on natural nails or builder gel, and bold pinks, effects and art that work as statement sets with an add-on.",
    detail: "Sheer pinks need careful, even application and bold pinks need clean edges, so neither is a quick job. Set each price from the time you block and your product cost, then add an art tier when the design needs one.",
    points: [
      { label: "What to put on your menu", text: "A soft pink everyday service, a pink French or ombré, a pink effect finish and one seasonal pink set that you rotate." },
      { label: "How to price them", text: "Hours blocked x your hourly target, plus product, plus a simple, detailed or full set art add-on." },
      { label: "How to sell them", text: "Match the pink to the client's skin tone at consultation, put a real photo on each service and take a deposit for the long sets." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'Who this list is for' },
    { id: 'soft-pink', label: 'Soft and neutral pinks' },
    { id: 'bright-pink', label: 'Bright and bold pinks' },
    { id: 'pink-nail-art', label: 'Pink nail art designs' },
    { id: 'pink-effects', label: 'Pink with effects' },
    { id: 'seasonal-pink', label: 'Seasonal pink ideas' },
    { id: 'menu', label: 'Turning pink ideas into menu services' },
    { id: 'pricing', label: 'A pricing method for pink sets' },
    { id: 'selling', label: 'Getting pink sets booked and paid' },
    { id: 'instagram', label: 'Instagram posts that bring pink bookings' },
  ],
  relatedSlugs: ['red-nail-ideas', 'white-nail-ideas', 'bridal-nail-ideas', 'nail-colors-for-skin-undertone'],
  faq: [
    { q: 'Which pink suits fair skin?', a: 'Soft baby pink, sheer milky pink, and pastel pinks tend to look good on fair skin. Very peachy pinks can clash with pink undertones in light skin. Cool-toned pinks (with a hint of lavender) are often especially flattering. Swatch two options on your client before you start.' },
    { q: 'Which pink suits dark skin?', a: 'Hot pink, fuchsia, and deep dusty rose stand out well on dark skin tones, and neon pink gives strong contrast on deeper complexions. Very pale baby pink can look washed out on dark skin, so show your client a bolder option next to it and let her compare.' },
    { q: 'Should a sheer pink set cost less than a hot pink set?', a: 'Not automatically. Price follows your time and product, not how bold the colour looks. A sheer pink that has to be perfectly even on a well-prepped nail can take as long as an opaque colour. Time both on real clients and use the same hourly target for each.' },
    { q: 'How do I handle a client who sends a pink inspo photo with art I did not quote for?', a: 'Ask for the inspo photo before the appointment, not in the chair. Reply with the service and the add-on tier it falls into, so the price and the duration are agreed before she books. If your booking page lists the tiers in plain words, most clients can work it out themselves.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">Who this list is for</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">This is a working list for nail techs, not a mood board for clients. It gives you 50 pink nail ideas to offer, from barely-there blush to hot pink chrome, grouped the way you would stock and sell them.</p>
        <p className="text-gray-700 leading-relaxed">After the ideas, four sections deal with the business side: how to turn pinks into a short list of menu services, a method to price them, how to get them booked with a deposit and a photo, and which Instagram posts bring pink bookings.</p>
      </section>

      <section id="soft-pink">
        <h2 className="font-serif text-2xl font-bold mb-4">Soft and neutral pinks</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">These understated pinks work for clients who want polished without too much colour. They suit clients with a dress code at work and they grow out discreetly, which makes them a natural fit for an everyday service.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Sheer milky pink: barely-there with a healthy glow effect</li>
          <li>Baby pink: soft, classic, an easy first choice for a new client</li>
          <li>Dusty rose: slightly muted, vintage-modern feel</li>
          <li>Blush nude: skin-like warmth with a pink undertone</li>
          <li>Lavender-pink: cool-toned and soft; a good option for fair skin</li>
          <li>Peach-pink: warm, glowy, works well as a summer everyday look</li>
          <li>Champagne pink: warm shimmer with a subtle pink base</li>
          <li>Mauve: rosy-brown neutral; sophisticated and muted</li>
          <li>Ballet slipper: pale, classic, minimal</li>
          <li>Sheer jelly pink: translucent glass-nail effect in a warm pink</li>
        </ul>
      </section>

      <section id="bright-pink">
        <h2 className="font-serif text-2xl font-bold mb-4">Bright and bold pinks</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">For clients who want their nails to make a statement. These pinks stand out in photos, so they also make strong content for your page.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Hot pink: bold, energetic, attention-grabbing</li>
          <li>Fuchsia: deep, vivid, especially flattering on dark skin</li>
          <li>Magenta: red-leaning bold pink; warm and vibrant</li>
          <li>Neon pink: electric, UV-reactive, summer statement</li>
          <li>Bubblegum pink: bright but sweet, slightly retro</li>
          <li>Coral pink: orange-leaning; warm and tropical</li>
          <li>Rose pink: mid-intensity, classic femininity</li>
          <li>Barbie pink: saturated, joyful, playful</li>
          <li>Deep berry pink: darker and moodier; transitions well into autumn</li>
          <li>True red-pink: barely a pink, almost a red; bold and modern</li>
        </ul>
      </section>

      <section id="pink-nail-art">
        <h2 className="font-serif text-2xl font-bold mb-4">Pink nail art designs</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Pink French tip on a clear base: modern and minimal</li>
          <li>Hot pink geometric lines on white</li>
          <li>Pink florals with gold detailing</li>
          <li>Dusty rose abstract swirls</li>
          <li>Pink marble effect</li>
          <li>Baby pink with white negative space design</li>
          <li>Pink and red colour block</li>
          <li>Pink butterfly nail art</li>
          <li>Pink gradient from light to deep on each nail</li>
          <li>Pink cow print: a playful pattern that stands out in a feed</li>
        </ul>
      </section>

      <section id="pink-effects">
        <h2 className="font-serif text-2xl font-bold mb-4">Pink with effects</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Pink chrome: mirror finish in rose gold or hot pink chrome</li>
          <li>Pink ombré: baby pink fading to hot pink or fuchsia</li>
          <li>Pink glitter: party-ready with fine or chunky glitter in a pink gel base</li>
          <li>Pink aurora effect: shifting pink-to-purple iridescent powder</li>
          <li>Pink cat eye gel: magnetic shifting shimmer in rose or pink</li>
          <li>Pink jelly with rhinestones: sheer base with scattered stones</li>
          <li>Pink foil transfer: irregular foil flecks over a pink base</li>
          <li>Pink holographic: shifting rainbow shimmer over a pink base</li>
          <li>Pink velvet texture: ultra-matte velvet finish in blush or rose</li>
          <li>Pink strawberry nail (textured strawberry surface detail): a seasonal design to offer for a limited time</li>
        </ul>
        <ArticleCallout variant="info" title="For nail techs">
          Effects change the look of the pink underneath. Chrome over a baby pink and chrome over a hot pink are two different sets. Keep a few sample tips of each effect over a light and a bold pink, so your client chooses from the real result and not from a filtered photo.
        </ArticleCallout>
      </section>

      <section id="seasonal-pink">
        <h2 className="font-serif text-2xl font-bold mb-4">Seasonal pink ideas</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li><strong>Spring:</strong> Cherry blossom pink, pastel pinks, floral details</li>
          <li><strong>Summer:</strong> Neon pink, coral pink, watermelon pink-and-green</li>
          <li><strong>Autumn:</strong> Dusty rose, mauve, berry-pink</li>
          <li><strong>Winter:</strong> Deep dusty rose, blush with silver glitter, pink and red combination</li>
          <li><strong>Valentine's Day:</strong> Hot pink, pink hearts, pink and white with gold</li>
        </ul>
        <p className="text-gray-700 mt-4 leading-relaxed">More ideas to offer: <Link to="/blog/bridal-nail-ideas" className="underline text-[#F52B8C]">bridal nail ideas</Link> · <Link to="/blog/nail-colors-for-skin-undertone" className="underline text-[#F52B8C]">nail colours by skin tone</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Turning pink ideas into menu services</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Pink covers two very different clients. One wants a soft pink she can wear for weeks without thinking about it. The other wants a pink that gets noticed. Build your pink offer around those two, and keep the shade names for your swatch ring.</p>
        <ArticleTable
          headers={['Menu name (example)', 'Who it is for', 'Ideas from this list']}
          rows={[
            ['Soft Pink Manicure', 'The client who wants a clean, low-maintenance everyday set', 'All ten soft and neutral pinks'],
            ['Pink French or Ombré', 'The client who wants a classic look with a small twist', 'Pink French tip, pink gradient, pink ombré'],
            ['Colour + Effect Finish', 'The client who wants shine or shimmer without hand-painted art', 'Pink chrome, aurora, cat eye, holographic, velvet'],
            ['Pink Art Set', 'The client who arrives with an inspo photo', 'Florals, marble, butterflies, cow print, colour block'],
            ['Seasonal Pink Set (limited)', 'Clients booking for spring, summer or Valentine\'s Day', 'The seasonal section, one set at a time'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Use plain words in the service name and put the pink in the description: clients look for "French", "chrome" or "nail art", then check that you do it in pink. If you work on both natural nails and extensions, keep the base service (gel manicure, builder gel, extensions) separate from the finish, so the same pink add-on can sit on any of them.</p>
        <p className="text-gray-700 leading-relaxed">A step by step guide to the structure is in <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">A pricing method for pink sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Nobody can hand you the right price for a pink set, because it depends on your costs and your pace. What you can use is a formula that works for any design in this list:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Hours blocked x your hourly target.</strong> Use the time the client holds in your calendar, including prep and cleanup, not only the time you spend painting.</li>
          <li><strong>Plus product cost.</strong> Count what the set really uses: base and builder, colour, top coat, and powders, foils or stones.</li>
          <li><strong>Plus the art add-on.</strong> Pick the tier that matches the work and add it to the base service.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">Enter your own figures in the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link> to get your hourly target and a base price. Then sort the pink designs into tiers:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Pink examples', 'How to set the price']}
          rows={[
            ['Simple', 'A finish or a small detail that adds a few minutes', 'Glitter top layer, foil flecks, a few rhinestones, one butterfly accent nail', 'Extra time at your hourly target, plus the product used'],
            ['Detailed', 'A technique repeated on all ten nails', 'Pink French, ombré, chrome, cat eye, marble, cow print', 'Same formula. Plan extra time for blending an ombré and for sheer bases that need an extra coat'],
            ['Full set art', 'Hand-painted or textured work on most nails', 'Florals with gold, butterflies on every nail, strawberry texture', 'Price the full appointment slot as one service with its own duration'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Review the tiers when you notice a design always runs over. That is a sign it belongs one tier up. See also <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">Getting pink sets booked and paid</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The risk with pink is the vague request. "Something pink" can mean a sheer blush or a neon art set, and the two do not take the same slot. Settle the service before the client arrives.</p>
        <ArticleChecklist title="Make pink services easy to book" items={[
          'Put one photo of your own work on each pink service, so the difference between soft, effect and art is visible.',
          'Write the duration and the price next to every service and every add-on.',
          'Ask for an inspo photo when the client books an art set, and confirm the tier in writing.',
          'Take a deposit at booking for the long sets and state your cancellation terms next to it.',
          'Keep a note of each client\'s pink in your client list, so a repeat booking takes seconds to prepare.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">Nelsy gives you a booking page for your link in bio, where each service has its photo, price and duration. The client pays a deposit or the full amount at booking and receives an email reminder 24 hours before the appointment. Read how <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits work in Nelsy</Link> and the guide to <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">nail tech deposits</Link>.</p>
        <p className="text-gray-700 leading-relaxed">The price is $29.99/month, with a 14-day free trial and 0% Nelsy commission.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">Instagram posts that bring pink bookings</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Pink is easy to post and easy to scroll past. The posts that lead to a booking are the ones that help a client choose and then tell her how to book.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>"Which pink are you?": a carousel with one soft, one bright and one effect pink, each with its service name.</li>
          <li>A sheer pink shown on two or three skin tones, so clients can see how it reads on a hand like theirs.</li>
          <li>A short video of chrome or cat eye being applied over pink. The transformation is the hook.</li>
          <li>Your seasonal pink set, posted before the season starts, with the dates it is available.</li>
          <li>A story with your open slots for the week and a link to your booking page.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Say in the caption what the set is called on your menu and where to book it. The full method is in <Link to="/blog/how-to-get-nail-clients-from-instagram" className="underline text-[#F52B8C]">how to get nail clients from Instagram</Link>.</p>
      </section>
    </div>
  ),
});
export {};
