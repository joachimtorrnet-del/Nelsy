import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleImage, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'white-nail-ideas',
  title: '50 White Nail Ideas to Offer Your Clients (With Pricing Tips)',
  coverTitle: '50 White Nail Ideas',
  seoTitle: "50 White Nail Ideas to Offer Your Clients (With Pricing Tips)",
  excerpt: 'A guide for nail techs: 50 white nail ideas to offer your clients, from milky white to chrome and nail art, with advice on what to list on your menu, how to price white sets and how to get them booked.',
  seoDescription: "50 white nail ideas for nail techs: milky, French, chrome and nail art whites to offer clients, plus how to list, price and sell them on your booking page.",
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['white nail ideas', 'white nails', 'white nail designs', 'nail techs', 'white nail ideas for nail techs', 'nail tech menu ideas', 'pricing nail designs'],
  heroImage: 'linear-gradient(135deg, #FAFAFA 0%, #F4F4F5 100%)',
  heroImageAlt: '50 white nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Inspo Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The white nail ideas to offer your clients are milky white as an everyday set, bright opaque white for contrast, a white French as your classic and white chrome as the upgrade. Price each one by the time it takes you.",
    detail: "White is the least forgiving colour to apply: it needs thin coats, an extra layer and a very neat cuticle line. Time your own white sets before you set a price, and plan extra time compared with a mid-tone colour.",
    points: [
      { label: "What to put on your menu", text: "Milky or opaque white as a solid colour service, a white French, a chrome or glazed finish, and white nail art as an add-on." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus a simple, detailed or full set art add-on." },
      { label: "How to sell them", text: "Swatch two or three whites at consultation, show your own photos on your booking page and take a deposit for long sets." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'A white nail list written for nail techs' },
    { id: 'classic-white', label: 'Classic and minimal white' },
    { id: 'soft-white', label: 'Soft and off-white shades' },
    { id: 'white-nail-art', label: 'White nail art designs' },
    { id: 'white-effects', label: 'White with effects' },
    { id: 'white-mixed', label: 'White mixed with colour' },
    { id: 'which-white', label: 'Which white suits which skin tone' },
    { id: 'white-mistakes', label: 'Getting white nails right' },
    { id: 'menu', label: 'White services to list on your menu' },
    { id: 'pricing', label: 'How to price white nail sets' },
    { id: 'selling', label: 'How to sell white sets to your clients' },
    { id: 'instagram', label: 'White nail content for Instagram' },
  ],
  relatedSlugs: ['black-nail-ideas', 'pink-nail-ideas', 'minimalist-nail-ideas', 'nail-colors-for-skin-undertone'],
  faq: [
    { q: 'Why are white nail sets good content for a nail tech?', a: 'White photographs well: it reflects light clearly, shows the shape of the nail and stays crisp on camera against almost any background. It also shows your application quality, because streaks and uneven cuticle lines are easy to see on white. A clean white set in your portfolio is proof of skill that clients can judge for themselves.' },
    { q: 'How do I get white gel polish fully opaque without streaks?', a: 'White gel is one of the harder colours to apply streak-free. Use a white gel specifically formulated for opacity (not a sheer white). Apply in three thin coats rather than two thick ones. The first coat will look patchy, that\'s normal. Build coverage gradually. See the full guide on applying gel polish without streaks.' },
    { q: 'Should I charge more for a white set than for another solid colour?', a: 'Charge for the time you block. If an opaque white takes you an extra coat and more clean-up than a mid-tone colour, your appointment is longer and the price should follow. Time a few white sets on real clients, then decide whether white fits your standard solid colour service or needs a slightly longer slot.' },
    { q: 'What should I tell a client before she books a white set?', a: 'Tell her that white can pick up stains from things like turmeric, hair dye and self tan, and how to look after it. Agree the exact white (bright, milky or warm) from a swatch, not from a screen. Writing this in the service description on your booking page avoids surprises at the appointment.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">A white nail list written for nail techs</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">White looks simple and is demanding to apply, which is exactly why it is worth doing well. This article gives you, the nail tech, 50 white nail ideas to offer your clients, from clean minimalist sets to detailed nail art, on short and long nails.</p>
        <p className="text-gray-700 leading-relaxed">The ideas come first, followed by a shade guide and an application checklist. The final sections are about your business: which white services to list on your menu, how to price them with a method, how to sell them with photos and a deposit, and what white nail content to post on Instagram.</p>
      </section>

      <section id="classic-white">
        <h2 className="font-serif text-2xl font-bold mb-4">Classic and minimal white</h2>
        <ArticleImage src="photo-1633955726992-2b7c0d2d2a69" alt="Bright white nail polish on dark skin hands" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Bright opaque white: clean, crisp, graphic</li>
          <li>White on short square nails: a modern, minimalist option for clients who keep their nails short</li>
          <li>White on long almond: elongating and editorial</li>
          <li>White coffin nails: bold shape, clean colour</li>
          <li>White with a single chrome accent nail</li>
          <li>White with one negative space nail</li>
          <li>White French tip (traditional): white tip on a natural base</li>
          <li>All-white set with a glossy finish</li>
          <li>White matte: gives a sculptural, modern quality</li>
          <li>White with a single gold foil stripe</li>
        </ul>
      </section>

      <section id="soft-white">
        <h2 className="font-serif text-2xl font-bold mb-4">Soft and off-white shades</h2>
        <ArticleImage src="photo-1754799670410-b282791342c3" alt="Long coffin-shaped nails in white and soft pink" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Milk white: slightly warm, creamy, softer than pure white</li>
          <li>Ivory: warm off-white; flattering on warm undertones</li>
          <li>Vanilla: cream-white with a yellow warmth; soft and wearable</li>
          <li>Chalk white: cool off-white; clean and modern</li>
          <li>Cloud white: slightly grey-tinged; airy and minimal</li>
          <li>Sheer white / glass white: translucent milk effect; the "clean girl" nail</li>
          <li>Pearlescent white: white with a subtle shifting shimmer</li>
          <li>Coconut white: warm, creamy, tropical feel</li>
          <li>White with silver undertone: cool and metallic-adjacent</li>
          <li>Nude-white: barely any colour; extremely skin-close</li>
        </ul>
      </section>

      <section id="white-nail-art">
        <h2 className="font-serif text-2xl font-bold mb-4">White nail art designs</h2>
        <ArticleImage src="photo-1772322586785-3a34772cbc61" alt="White nails with marbled purple and black tips" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>White with black abstract lines</li>
          <li>White with gold geometric detailing</li>
          <li>White floral designs: daisy, rose, or cherry blossom</li>
          <li>White marble effect with grey veining</li>
          <li>White and nude colour block</li>
          <li>White with soft pastel swirls</li>
          <li>White negative space with a window into a bare nail</li>
          <li>White snowflake designs (winter)</li>
          <li>White cloud nail art on a sky blue base</li>
          <li>White 3D bow or flower accent nail</li>
        </ul>
      </section>

      <section id="white-effects">
        <h2 className="font-serif text-2xl font-bold mb-4">White with effects</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>White chrome: mirror-white; highly reflective and clean</li>
          <li>White aurora powder: shifting white-to-blue-to-purple iridescence</li>
          <li>White glitter: fine silver glitter embedded in a white base</li>
          <li>White pearl shimmer: subtle lustre in a white gel</li>
          <li>White holographic: white with rainbow shimmer</li>
          <li>White velvet matte: soft, light-diffusing matte texture</li>
          <li>White cat eye gel: shifting shimmer in a white magnetic gel</li>
          <li>White with silver foil: asymmetric foil flecks</li>
          <li>Glazed donut nails: sheer white with a chrome shimmer, a look clients ask for by name</li>
          <li>White jelly with rhinestones: sheer and sparkly</li>
        </ul>
      </section>

      <section id="white-mixed">
        <h2 className="font-serif text-2xl font-bold mb-4">White mixed with colour</h2>
        <ArticleImage src="photo-1772322586702-73125782bd99" alt="Long nails with a blue to white ombré gradient" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>White and black: graphic, high-contrast, editorial</li>
          <li>White and pastel ombré: soft gradient from white to any pastel</li>
          <li>White and gold: luxe and minimal</li>
          <li>White and green: crisp, fresh, summery</li>
          <li>White and blue: nautical or clean and coastal</li>
          <li>White and pink: soft, feminine, classic</li>
          <li>White and red: striking; clean base with a red accent nail</li>
          <li>White with multicolour swirls: maximalist and playful</li>
          <li>White and nude mix: understated and polished</li>
          <li>White with a neon accent nail: graphic contrast</li>
        </ul>
      </section>

      <section id="which-white">
        <h2 className="font-serif text-2xl font-bold mb-4">Which white suits which skin tone</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">White is not one colour. The undertone of the white changes how it looks against the skin, so it is worth swatching two or three on your client at consultation.</p>
        <ArticleTable
          headers={['White shade', 'Undertone', 'Often flattering on']}
          rows={[
            ['Bright opaque white', 'Neutral to cool', 'Deep and medium skin tones, for strong contrast'],
            ['Milky or sheer white', 'Soft, slightly pink', 'Most skin tones; the most forgiving choice'],
            ['Ivory, vanilla, coconut', 'Warm', 'Warm and olive undertones'],
            ['Chalk or cloud white', 'Cool, slightly grey', 'Cool and pink undertones'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">These are starting points, not rules. More on undertones in <Link to="/blog/nail-colors-for-skin-undertone" className="underline text-[#F52B8C]">nail colours for every skin undertone</Link>.</p>
      </section>

      <section id="white-mistakes">
        <h2 className="font-serif text-2xl font-bold mb-4">Getting white nails right</h2>
        <ArticleChecklist title="Tips for a clean white set" items={[
          'Use thin coats: white is heavily pigmented, and thick coats can cure poorly and wrinkle.',
          'Expect the first coat to look streaky: opacity comes with the second or third thin coat.',
          'Keep the cuticle line very neat: white shows every flood and wobble.',
          'Clean brushes well: a trace of a darker colour in the brush shows up straight away in white.',
          'Use a non-yellowing top coat if your brand offers one, and tell clients that turmeric, hair dye and self tan can stain white.',
        ]} />
        <p className="text-gray-700 mt-4 leading-relaxed">More ideas to offer: <Link to="/blog/minimalist-nail-ideas" className="underline text-[#F52B8C]">minimalist nail ideas</Link> · <Link to="/blog/black-nail-ideas" className="underline text-[#F52B8C]">black nail ideas</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">White services to list on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Clients rarely type "ivory" or "chalk white" into a booking page. They look for milky nails, a French, chrome, or a design they saw in a photo. Four or five entries are enough to cover the 50 ideas above.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Milky White Manicure', 'A sheer or milky white on natural nails or builder gel', 'Milk white, sheer glass white, nude-white, pearlescent white'],
            ['Solid White Set', 'Fully opaque white, glossy or matte, on any shape', 'Bright opaque white, ivory, vanilla, chalk, white matte'],
            ['Classic White French', 'White tip on a natural or sheer base', 'The traditional white French tip'],
            ['White Chrome or Glazed Finish', 'A chrome, pearl, aurora or cat eye finish over white', 'White chrome, glazed donut, aurora, pearl shimmer'],
            ['White + Nail Art (add-on)', 'Art on a white base, priced by tier', 'Marble, florals, black lines, clouds, 3D bow, colour mixes'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Separate "milky" from "solid" in the names. They are different looks and different amounts of work, and a client who wanted a soft milky white will not be happy with a bright opaque one. A photo on each service removes the doubt.</p>
        <p className="text-gray-700 leading-relaxed">Winter designs such as snowflakes fit a seasonal entry that you remove afterwards. To build the rest of your list, see <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price white nail sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">White is where pricing "per colour" stops working. An opaque white often needs an extra thin coat and slower, cleaner work at the cuticle. The fair way to reflect that is to price your time:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Time a white set specifically, do not assume it matches your other solid colours. Include prep and cleanup, then multiply by the hourly amount you need to earn.</li>
          <li><strong>Plus product cost.</strong> Base, white gel, top coat, and chrome or pearl powder, foil or 3D gel when the design uses them.</li>
          <li><strong>Plus a nail art add-on tier</strong> when there is art on top of the white.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">Work out your hourly target and your base prices with the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link>. Then describe your add-ons in tiers a client can understand:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'White examples', 'How to set the price']}
          rows={[
            ['Simple', 'An accent on one or two nails, or a quick finish', 'Chrome accent nail, gold foil stripe, one negative space nail, silver foil flecks', 'The minutes it adds, at your hourly target, plus the product'],
            ['Detailed', 'A technique on every nail', 'White French, pastel ombré, chrome or glazed finish on all ten, marble', 'Same method. Plan extra time for a crisp smile line and for buffing chrome on a smooth base'],
            ['Full set art', 'Hand-painted or 3D work on most nails', 'Florals, cloud art, multicolour swirls, 3D bows', 'Give it its own longer slot and price the slot as a whole'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">If a white set regularly needs a correction coat, add those minutes to the service duration instead of absorbing them. Related reading: <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell white sets to your clients</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A white set is sold on trust: the client has to believe it will come out clean and even. Your photos and a clear description do most of that work before she ever messages you.</p>
        <ArticleChecklist title="Before you publish your white services" items={[
          'Use your own close-up photo on each white service, taken in daylight, with the cuticle line visible.',
          'Name the white in the description (bright, milky or warm) so the client knows which one she is booking.',
          'Show the price and the duration on each service and each add-on.',
          'Add a short aftercare line about staining, so expectations are set at booking.',
          'Take a deposit at booking for extension sets and full art sets, with your cancellation terms written next to it.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">On Nelsy, you list each service with a photo, a price and a duration on a booking page that lives in your link in bio. Clients pay a deposit or the full amount when they book, and an email reminder goes out 24 hours before. Learn more about <Link to="/features/deposits" className="underline text-[#F52B8C]">taking deposits at booking</Link>, or read <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">the nail tech guide to deposits</Link>.</p>
        <p className="text-gray-700 leading-relaxed">You can try Nelsy free for 14 days. After that it is $29.99/month, and Nelsy takes 0% commission on your bookings.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">White nail content for Instagram</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">White is unforgiving on camera in the same way it is on the nail: every streak shows. That is good news if your application is clean, because the photo proves it.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A macro shot of a finished white set in soft daylight, no filter, cuticle line in focus.</li>
          <li>Milky white next to bright white on the same hand or on tips, with both service names in the caption.</li>
          <li>A coat by coat video: patchy first coat, even third coat. It shows clients why the set takes the time it does.</li>
          <li>A chrome or glazed finish being buffed onto white, filmed close.</li>
          <li>A white French on short and on long nails, so clients see it works at their length.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Avoid white or very pale backgrounds, the nails disappear into them. For lighting and angles, read <Link to="/blog/how-to-take-better-nail-photos" className="underline text-[#F52B8C]">how to take better nail photos</Link>, and close each caption by pointing to the booking link in your bio.</p>
      </section>
    </div>
  ),
});
export {};
