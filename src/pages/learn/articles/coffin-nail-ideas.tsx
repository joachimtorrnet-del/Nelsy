import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleImage, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'coffin-nail-ideas',
  title: '50 Coffin Nail Ideas to Offer Your Clients (With Pricing Tips)',
  coverTitle: '50 Coffin Nail Ideas',
  seoTitle: '50 Coffin Nail Ideas to Offer Your Clients (With Pricing Tips)',
  excerpt: 'A guide for nail techs: 50 coffin nail ideas to offer your clients, sorted by style, plus how to name them on your menu, price them and get them booked.',
  seoDescription: '50 coffin nail ideas for nail techs to offer clients: ombré, chrome, French and nail art sets, with how to name, price and sell them on your booking page.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['coffin nail ideas', 'coffin nail designs', 'coffin nail art', 'ballerina nail ideas', 'nail techs', 'coffin nail ideas for nail techs', 'nail tech service menu', 'nail art pricing'],
  heroImage: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)',
  heroImageAlt: '50 coffin nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The coffin nail ideas worth offering your clients are milky white, nude French, chrome tips and soft ombre: put a few on your menu as named sets and price them by time booked.",
    detail: "Coffin sets need length, so they are extension appointments and they take longer than a plain manicure. Price each design from the time you block, your product cost and a nail art add-on tier, then take a deposit when the client books.",
    points: [
      { label: "What to put on your menu", text: "Three or four named coffin sets, from a plain nude set to a full art set, each with a photo, a price and a duration." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus a simple, detailed or full set art add-on." },
      { label: "How to sell them", text: "Take a deposit at booking for long sets and show your own photos on your booking page and your Instagram." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'How to use this list as a nail tech' },
    { id: 'classic', label: 'Classic coffin styles' },
    { id: 'ombre', label: 'Ombre and gradient coffin nails' },
    { id: 'chrome-metallic', label: 'Chrome and metallic styles' },
    { id: 'nail-art', label: 'Nail art on coffin nails' },
    { id: 'seasonal-bold', label: 'Seasonal and bold ideas' },
    { id: 'length-guide', label: 'Coffin length and product guide' },
    { id: 'mistakes', label: 'Common coffin nail mistakes' },
    { id: 'why-coffin', label: 'Why clients ask for the coffin shape' },
    { id: 'menu', label: 'Which coffin designs to put on your menu' },
    { id: 'pricing', label: 'How to price coffin nail designs' },
    { id: 'selling', label: 'How to sell coffin sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['square-nail-ideas', 'french-tip-nail-ideas', 'summer-nail-ideas', 'trendy-nail-designs'],
  faq: [
    { q: 'What\'s the difference between coffin and ballerina nails?', a: 'They are the same shape: tapered sides with a flat, squared-off tip. "Coffin" is the more common name, while "ballerina" refers to the resemblance to a ballet pointe shoe. Some techs use "ballerina" for a slightly softer, more rounded corner, but there is no strict industry distinction.' },
    { q: 'How long do coffin nails need to be?', a: 'Coffin nails look best from medium length upwards, because the taper needs space to show. On very short nails the shape tends to read as square. If a client wants short nails, a short coffin is possible with a gentle taper, but set expectations at consultation by showing photos at different lengths.' },
    { q: 'Are coffin nails more likely to break than other shapes?', a: 'They can be more fragile than square or oval because the taper removes material at the sides. A well-placed apex, a tip that is not filed too narrow, and a sensible length for the client\'s lifestyle all reduce breakage. Compared with stiletto, the flat tip is less vulnerable than a sharp point.' },
    { q: 'How should a nail tech price a coffin set with nail art?', a: 'Start from the time you block for the appointment and multiply it by your hourly target. Add the product cost of the set, then add a nail art add-on that matches the work: simple, detailed or full set art. Coffin sets are extension appointments, so time your own work before you publish a price instead of copying another tech.' },
    { q: 'Should I take a deposit for long coffin sets?', a: 'Yes, it makes sense for any appointment that blocks a long slot in your day. A deposit paid at booking confirms the client is committed and covers part of your time if they do not show up. Put the deposit amount and your cancellation terms in writing on your booking page so the client sees them before paying.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this list as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Coffin nails (tapered sides with a flat, squared-off tip) are one of the shapes your clients will ask for by name. This list is written for you, the nail tech: 50 coffin designs you can offer, sorted by style, so you can decide which ones belong on your menu.</p>
        <p className="text-gray-700 leading-relaxed">Read the ideas first, then go to the last four sections. They cover which designs to put on your service menu and how to name them, a method to price them, how to sell them with a deposit and photos on your booking page, and what to post on Instagram to get booked for them.</p>
      </section>

      <section id="classic">
        <h2 className="font-serif text-2xl font-bold mb-4">Classic coffin styles (10)</h2>
        <ArticleImage src="photo-1754799670410-b282791342c3" alt="Long coffin-shaped nails in white and soft pink" />
        <ol className="list-decimal list-inside space-y-2 text-gray-700">
          <li>All-white coffin: long, bright white, a set clients recognize straight away</li>
          <li>Nude coffin with a glossy finish: clean, elegant, a good first set for a new client</li>
          <li>Nude pink: BIAB or gel, soft and wearable for clients with a dress code</li>
          <li>Soft lilac coffin with a sheer finish</li>
          <li>Black coffin: bold and simple, one color, quick to apply</li>
          <li>Classic red coffin: big in size, classic in color</li>
          <li>Milky white translucent: jelly finish, modern minimal</li>
          <li>Neutral taupe: suits clients who need office-friendly nails</li>
          <li>French coffin: white tip on nude; the length makes it look luxe</li>
          <li>Soft baby blue coffin: pastel, wearable, fresh</li>
        </ol>
      </section>

      <section id="ombre">
        <h2 className="font-serif text-2xl font-bold mb-4">Ombre and gradient coffin nails (10)</h2>
        <ArticleImage src="photo-1772322586702-73125782bd99" alt="Long nails with a blue to white ombré gradient" />
        <ol start={11} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Pink-to-white ombre: the classic "baby boomer" fade, worth having in your portfolio</li>
          <li>Nude-to-nude ombre: subtle gradient within the same color family</li>
          <li>Purple-to-blue ombre: cool-toned gradient</li>
          <li>Black-to-dark grey ombre: moody and dramatic</li>
          <li>Peach-to-coral gradient: warm summer ombre</li>
          <li>Champagne-to-rose gold: warm metallic gradient</li>
          <li>Sage green-to-mint ombre</li>
          <li>White-to-silver ombre with glitter at the tip</li>
          <li>Sunset ombre: orange, coral, pink across the set</li>
          <li>Nude-to-glitter ombre: subtle at the cuticle, sparkle at the tip</li>
        </ol>
      </section>

      <section id="chrome-metallic">
        <h2 className="font-serif text-2xl font-bold mb-4">Chrome and metallic styles (10)</h2>
        <ArticleImage src="photo-1770210257340-dc2b0f44642a" alt="Hand with metallic gold manicure" />
        <ol start={21} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Full silver mirror chrome coffin: reflective, dramatic</li>
          <li>Rose gold chrome on nude base</li>
          <li>Gold chrome coffin: warm, luxury feel</li>
          <li>Holographic chrome: rainbow shift, eye-catching</li>
          <li>Cat eye magnetic gel: the flat coffin tip shows the effect well</li>
          <li>Chrome ombre: chrome powder on tips fading to nude at the base</li>
          <li>Black with gold foil flakes: dark base, warm gold detail</li>
          <li>Purple velvet cat eye: color-shifting magnetic gel in deep purple</li>
          <li>Duochrome: shifts between two colors in the light</li>
          <li>Nude base with scattered chrome flakes (not full chrome: more subtle)</li>
        </ol>
      </section>

      <section id="nail-art">
        <h2 className="font-serif text-2xl font-bold mb-4">Nail art on coffin nails (10)</h2>
        <ArticleImage src="photo-1777287216954-2b4b22bb6bf2" alt="Long nails with metallic accents and hand-painted nail art" />
        <ol start={31} className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Marble on nude coffin: white and grey veining on a beige base</li>
          <li>3D gel flowers on the ring finger</li>
          <li>Abstract expressionist painting style: loose color strokes</li>
          <li>Swirl art: fluid organic curves in contrasting color</li>
          <li>Glazed donut finish: sheer pink with chrome on top</li>
          <li>Leopard print accent nails on a nude base</li>
          <li>Botanical press: dried flowers under gel on clear base</li>
          <li>Character nail art: themed sets for clients who want personality</li>
          <li>Written text or a name on a single nail: personalized detail</li>
          <li>Geometric color blocking: clean shapes on a contrasting base</li>
        </ol>
        <ArticleCallout variant="info" title="For nail techs">
          Coffin nails' tapered shape and flat tip makes them particularly suited to nail art that extends to the edge: the flat squared tip creates a mini canvas. French tips, detailed art at the tip, and 3D elements all sit naturally on coffin nails.
        </ArticleCallout>
      </section>

      <section id="seasonal-bold">
        <h2 className="font-serif text-2xl font-bold mb-4">Seasonal and bold ideas (10)</h2>
        <ArticleImage src="photo-1519014816548-bf5fe059798b" alt="Pink manicure with red heart and love-letter nail art" />
        <ol start={41} className="list-decimal list-inside space-y-2 text-gray-700">
          <li><strong>Spring:</strong> Pastel rainbow coffin set. One color per nail</li>
          <li><strong>Spring:</strong> White coffin with floral art. Cherry blossom or daisy</li>
          <li><strong>Summer:</strong> Hot orange or electric coral coffin</li>
          <li><strong>Summer:</strong> Tropical print art on neon base</li>
          <li><strong>Autumn:</strong> Deep plum with gold foil. Rich autumn palette</li>
          <li><strong>Autumn:</strong> Warm burnt orange ombre from tip</li>
          <li><strong>Winter:</strong> Dark forest green with pine art detail</li>
          <li><strong>Winter:</strong> White with silver glitter ombre. Snowy feel</li>
          <li><strong>Year-round bold:</strong> Red with black zebra print accent nail</li>
          <li><strong>Year-round bold:</strong> Electric blue coffin. Unexpected and striking</li>
        </ol>
      </section>

      <section id="length-guide">
        <h2 className="font-serif text-2xl font-bold mb-4">Coffin length and product guide</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The same design reads very differently at different lengths. Use this as a quick way to match an idea from the list above to the length and product a client can actually wear.</p>
        <ArticleTable
          headers={['Length', 'Designs that work best', 'Usual product']}
          rows={[
            ['Short (just past the fingertip)', 'Solid nudes, milky white, micro French, single accent nail', 'Builder gel overlay or short Gel-X tips'],
            ['Medium', 'Classic French, soft ombre, chrome tips, cat eye', 'Gel-X, hard gel or acrylic'],
            ['Long', 'Full ombre, mirror chrome, 3D art, detailed hand-painted designs', 'Acrylic, hard gel or long Gel-X tips'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">If a client is new to extensions, start one step shorter than their inspo photo. It is easier to go longer at the next appointment than to deal with breaks in the first week.</p>
      </section>

      <section id="mistakes">
        <h2 className="font-serif text-2xl font-bold mb-4">Common coffin nail mistakes</h2>
        <ArticleChecklist title="Check these before you finish the set" items={[
          'Taper starts too high: the sides should narrow gradually from the stress area, not right at the cuticle.',
          'Tip too narrow: a very thin flat tip snaps easily and starts to look like a stiletto with the point cut off.',
          'Uneven tip width across the hand: compare all ten nails from above before you seal.',
          'No apex: long coffin nails need structure at the stress area to resist breaking.',
          'Sidewalls filed unevenly: one side straighter than the other makes the whole set look crooked.',
        ]} />
        <p className="text-gray-700 leading-relaxed">For a full filing walkthrough, see <Link to="/blog/how-to-shape-coffin-nails" className="underline text-[#F52B8C]">how to shape coffin nails</Link>.</p>
      </section>

      <section id="why-coffin">
        <h2 className="font-serif text-2xl font-bold mb-4">Why clients ask for the coffin shape</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Clients choose coffin for three reasons you can use at consultation: the length looks luxurious, the tapered sides elongate the finger, and the flat tip is more practical than a sharp stiletto point. It is dramatic but still wearable.</p>
        <p className="text-gray-700 leading-relaxed">The shape also works well for ombre, chrome and nail art, which are the styles that photograph best. That makes coffin sets useful for you twice: as a service, and as content for your page.</p>
        <p className="text-gray-700 mt-4 leading-relaxed">For more shapes to offer: <Link to="/blog/square-nail-ideas" className="underline text-[#F52B8C]">50 square nail ideas</Link>. For seasonal color ideas: <Link to="/blog/summer-nail-ideas" className="underline text-[#F52B8C]">summer nail ideas</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which coffin designs to put on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Do not list 50 designs. A client choosing on her phone wants three or four clear options, and you want appointments with a known duration. Group the ideas above into a few named sets that step up in time and detail.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Coffin Set, Solid Color', 'Extensions shaped coffin, one color, glossy or matte', 'Ideas 1 to 10, except the French'],
            ['Coffin Set, French or Ombre', 'Extensions plus a French tip or a two-color fade on every nail', 'Idea 9 and ideas 11 to 20'],
            ['Coffin Set, Chrome or Cat Eye', 'Extensions plus a chrome powder or magnetic gel finish', 'Ideas 21 to 30'],
            ['Coffin Set, Full Art', 'Extensions plus hand-painted or 3D art on most nails', 'Ideas 31 to 40 and the seasonal sets'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Name each service with words your clients already use: the shape, then the finish. "Coffin Set, French or Ombre" is easier to book than a creative name nobody searches for. State the length included in the price and list extra length as its own add-on, so you do not have to negotiate it in the chair.</p>
        <p className="text-gray-700 leading-relaxed">Keep seasonal designs off the permanent menu. Offer them as a limited set for a few weeks, then swap them out. For the full structure of a menu, read <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price coffin nail designs</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">There is no single right price for a coffin set, because your rent, your products and your speed are your own. Use a method instead of copying another tech:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Time yourself on a real coffin set, from prep to top coat, and include cleanup. Multiply the hours you block by the hourly amount you need to earn.</li>
          <li><strong>Plus product cost.</strong> Tips or forms, builder product, color, chrome powder, charms. Add what the set actually uses.</li>
          <li><strong>Plus a nail art add-on tier.</strong> Art takes time on top of the base set, so it is priced on top of the base set.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">You can run the numbers in the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link>. For the add-on, three tiers are enough:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Coffin examples', 'How to set the price']}
          rows={[
            ['Simple', 'One or two accent nails, or one finish applied across the set', 'Chrome flakes, a leopard accent nail, a name on one nail', 'The extra minutes it adds, at your hourly target, plus the product'],
            ['Detailed', 'Art or an effect on every nail that needs blending or precise placement', 'Full ombre, French on all ten, marble, swirl art', 'Same method. Plan extra time for long lengths, there is more surface to cover'],
            ['Full set art', 'Hand-painted, 3D or character work on most nails', '3D gel flowers, botanical press, character sets', 'Block a longer appointment and price the whole slot, not each nail'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Write the tiers on your menu in plain words so a client can tell which one her inspo photo falls into before she books. More detail in <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell coffin sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A long coffin set with art blocks a big part of your day. If the client does not show up, you cannot fill that slot at the last minute. Two habits protect that time and make the set easier to choose.</p>
        <ArticleChecklist title="Before you publish your coffin sets" items={[
          'Take a deposit at booking for long sets, and write your cancellation terms next to it.',
          'Add your own photo to each service, taken on a real client, so the client sees what she is booking.',
          'Show the price and the duration on every service, including the art add-ons.',
          'Ask for an inspo photo before the appointment so you can confirm the right tier.',
          'Put your booking link in your Instagram bio so a client can book the set she just saw.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">With Nelsy, your booking page sits in your link in bio. Each service shows a photo, a price and a duration, and the client pays a deposit or the full amount when she books. She gets an email reminder 24 hours before. See how <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits at booking</Link> work, or read the guide on <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">how to take deposits as a nail tech</Link>.</p>
        <p className="text-gray-700 leading-relaxed">Nelsy costs $29.99/month after a 14-day free trial, with 0% Nelsy commission on your bookings.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for coffin sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Clients book what they see you do. If you want more coffin appointments, your page has to show coffin sets, with the name they have on your menu.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A filing video: square tip to coffin, sidewalls first. The shape is the selling point, so show it.</li>
          <li>The same design at short, medium and long length, so clients can pick a length before they book.</li>
          <li>A carousel of your menu sets, one photo per set, with the service name in the caption.</li>
          <li>A close-up of the flat tip on chrome, cat eye or French sets, filmed in daylight.</li>
          <li>A story that says which slots are open this week for coffin sets, with your booking link.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">End every caption with one clear action: book through the link in your bio. For more formats, read <Link to="/blog/nail-content-that-gets-bookings" className="underline text-[#F52B8C]">nail content that gets bookings, not just likes</Link>.</p>
      </section>
    </div>
  ),
});
export {};
