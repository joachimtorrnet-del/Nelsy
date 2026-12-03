import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleImage, ArticleTable, ArticleSteps, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'chrome-nail-ideas',
  title: '50 Chrome Nail Ideas to Add to Your Service Menu (With Pricing Method)',
  coverTitle: '50 Chrome Nail Ideas',
  seoTitle: "50 Chrome Nail Ideas to Add to Your Menu (With Pricing Method)",
  excerpt: 'A guide for nail techs: 50 chrome nail ideas to offer your clients across every colour and style, plus how to list chrome on your menu, price it as an add-on and get it booked.',
  seoDescription: "50 chrome nail ideas for nail techs: silver, gold, rose gold, colour and aurora chrome to offer clients, with how to name, price and sell them on your menu.",
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['chrome nail ideas', 'chrome nails', 'mirror nail designs', 'nail techs', 'chrome nail ideas for nail techs', 'chrome add-on pricing', 'nail tech service menu'],
  heroImage: 'linear-gradient(135deg, #F8F9FF 0%, #E0E7FF 100%)',
  heroImageAlt: '50 chrome nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Inspo Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The chrome nail ideas worth offering your clients are mirror silver, rose gold or gold chrome, chrome French tips and a soft glazed chrome: sell chrome as an add-on to any gel service and price it by time and powder.",
    detail: "Chrome powder is rubbed onto a cured gel layer to create a mirror finish. The base colour underneath changes the result, so one powder gives you several looks to offer. The add-on is quick on a full nail and slower when placed on tips or combined with art.",
    points: [
      { label: "What to put on your menu", text: "A full-set chrome add-on, a chrome French or accent option, and a chrome with nail art option, each with a photo and a price." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus the chrome tier that matches the placement." },
      { label: "How to sell them", text: "Video of your chrome in daylight, the add-on shown on your booking page, and a deposit at booking for long chrome sets." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'How to use this list as a nail tech' },
    { id: 'silver-chrome', label: 'Silver and white chrome' },
    { id: 'gold-chrome', label: 'Gold and rose gold chrome' },
    { id: 'colour-chrome', label: 'Colour chrome' },
    { id: 'chrome-nail-art', label: 'Chrome with nail art' },
    { id: 'chrome-effects', label: 'Chrome with other effects' },
    { id: 'chrome-vs', label: 'Chrome vs aurora vs cat eye' },
    { id: 'how-to-chrome', label: 'How to apply chrome powder' },
    { id: 'menu', label: 'Which chrome options to put on your menu' },
    { id: 'pricing', label: 'How to price chrome nails' },
    { id: 'selling', label: 'How to sell chrome sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['how-to-make-chrome-nails-last-longer', 'ombre-nail-ideas', 'nail-trends-2027', 'luxury-nail-ideas'],
  faq: [
    { q: 'How long does chrome last on nails?', a: 'Chrome applied correctly over a compatible base and sealed with the right top coat typically lasts the full wear period of a gel set: 2 to 4 weeks depending on wear and aftercare. The most common reason for early degradation is an incompatible top coat or insufficient sealing. See the full guide on making chrome nails last longer.' },
    { q: 'What\'s the difference between chrome and aurora powder?', a: 'Chrome powder creates a solid mirror finish in a single colour (silver, gold, etc.). Aurora powder creates a shifting, iridescent effect that moves between multiple colours depending on the viewing angle, typically white-to-pink-to-purple or similar. Aurora is softer and more ethereal; chrome is harder and more graphic.' },
    { q: 'Should I charge extra for chrome?', a: 'Yes. Chrome adds steps to the service (an extra top coat layer, buffing, sealing the edges, a final top coat) and uses powder. Time those steps on a full set, multiply by your hourly target and add the product. List the result as a chrome add-on with its own price and duration.' },
    { q: 'How do I list chrome on my booking page?', a: 'List it as an add-on that a client can combine with a gel manicure, builder gel or extensions, with a photo of your own chrome work. If you offer chrome French tips or chrome with nail art, give them a separate line, because they take you longer than chrome on the full nail.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this list as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Chrome is one of the most eye-catching finishes you can offer: a mirror surface made with a powder, on top of a service your client is already booking. That makes it an easy add-on to sell. Here are 50 chrome ideas across every colour and style, written for you, the nail tech.</p>
        <p className="text-gray-700 leading-relaxed">After the ideas and the application steps, the last four sections deal with the business side: how to list chrome on your menu, a method to price it, how to sell it on your booking page, and what to post on Instagram to get chrome appointments.</p>
      </section>

      <section id="silver-chrome">
        <h2 className="font-serif text-2xl font-bold mb-4">Silver and white chrome</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Mirror silver chrome: classic, high-impact, works on every length</li>
          <li>White chrome: clean, modern, futuristic feel</li>
          <li>Silver chrome on black: the highest-contrast chrome combination</li>
          <li>Silver chrome on nude: subtle base, dramatic effect</li>
          <li>Silver chrome on short square: minimalist and graphic</li>
          <li>Silver chrome on long coffin: dramatic and editorial</li>
          <li>Silver chrome French tip: chrome only on the tip for a modern French</li>
          <li>Pewter / gunmetal chrome: darker, moody silver</li>
          <li>Silver chrome full set: all nails matching, clean shape</li>
          <li>Silver chrome with rhinestone accent: elevated metallic</li>
        </ul>
      </section>

      <section id="gold-chrome">
        <h2 className="font-serif text-2xl font-bold mb-4">Gold and rose gold chrome</h2>
        <ArticleImage src="photo-1770210257340-dc2b0f44642a" alt="Hand with a metallic gold manicure on almond nails" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Gold mirror chrome: warm, luxurious, summer to winter</li>
          <li>Rose gold chrome: warm-pink metallic; an easy first chrome for a cautious client</li>
          <li>Copper chrome: warm, earthy metallic; great for autumn</li>
          <li>Champagne chrome: pale, warm, almost nude metallic</li>
          <li>Gold chrome on black: ultra-luxe combination</li>
          <li>Rose gold chrome on nude: soft and elegant</li>
          <li>Gold chrome French tip: tip only in mirror gold</li>
          <li>Bronze chrome: warm, deep, rich metallic</li>
          <li>Gold chrome ombré: chrome powder intensifying toward the tip</li>
          <li>Two-tone gold and silver chrome: warm and cool metallics on alternating nails</li>
        </ul>
      </section>

      <section id="colour-chrome">
        <h2 className="font-serif text-2xl font-bold mb-4">Colour chrome</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Pink chrome: hot pink mirror finish; vivid and bold</li>
          <li>Red chrome: mirror red; striking and dramatic</li>
          <li>Blue chrome: mirror blue on a matching or black base</li>
          <li>Green chrome: emerald or forest green mirror effect</li>
          <li>Purple chrome: deep or bright purple mirror finish</li>
          <li>Teal chrome: blue-green shifting mirror</li>
          <li>Orange chrome: warm, fiery metallic</li>
          <li>Black chrome: mirror black; intense and modern</li>
          <li>Colour-shifting chrome (duochrome): shifts between two colours at different angles</li>
          <li>Iridescent aurora powder, not strictly chrome but in the same family; shifting multi-colour</li>
        </ul>
      </section>

      <section id="chrome-nail-art">
        <h2 className="font-serif text-2xl font-bold mb-4">Chrome with nail art</h2>
        <ArticleImage src="photo-1777287216954-2b4b22bb6bf2" alt="Long nails with metallic accents and hand-painted nail art" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Chrome base with black abstract line art over the top</li>
          <li>Chrome accent nail on a coordinated colour set</li>
          <li>Chrome ombré (chrome powder only on half the nail)</li>
          <li>Chrome through a negative space design</li>
          <li>Chrome with rhinestones: gems on a mirror base</li>
          <li>Chrome French tip on a clear extension</li>
          <li>Chrome moon shape only: reverse French in chrome</li>
          <li>Chrome with foil overlay: layers of chrome and foil for texture</li>
          <li>Chrome with stamping: stamped design over a chrome base</li>
          <li>Multi-chrome set: different chrome colour on each nail</li>
        </ul>
      </section>

      <section id="chrome-effects">
        <h2 className="font-serif text-2xl font-bold mb-4">Chrome with other effects</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Chrome with gel colour base (the base colour affects the chrome finish)</li>
          <li>Matte chrome: chrome powder sealed with a matte top coat for a satin finish</li>
          <li>Chrome over gel extension: the extension shape reads through the mirror</li>
          <li>Chrome with 3D nail art on the accent nail</li>
          <li>Chrome half-and-half: chrome on half the nail, colour on the other half</li>
          <li>Chrome over clear gel for a glass-like finish</li>
          <li>Chrome cat eye combination: two types of metallic shimmer together</li>
          <li>Chrome over a glitter base: layering effects for maximum impact</li>
          <li>Chrome with a velvet matte accent nail: contrast of finishes</li>
          <li>Chrome with botanical nail art on a contrasting nail</li>
        </ul>
      </section>

      <section id="chrome-vs">
        <h2 className="font-serif text-2xl font-bold mb-4">Chrome vs aurora vs cat eye</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Clients often use "chrome" for any shiny metallic nail. These are the three effects they usually mean:</p>
        <ArticleTable
          headers={['Effect', 'What it looks like', 'How it is made']}
          rows={[
            ['Chrome', 'Solid mirror finish in one colour', 'Chrome powder rubbed onto a cured no-wipe top coat or a cured gel layer'],
            ['Aurora / glazed', 'Soft, shifting pearl or rainbow sheen', 'Aurora or pearl powder rubbed onto the same kind of surface'],
            ['Cat eye', 'A band of light that moves when the hand moves', 'Magnetic gel with metal particles, pulled into shape with a magnet before curing'],
          ]}
        />
      </section>

      <section id="how-to-chrome">
        <h2 className="font-serif text-2xl font-bold mb-4">How to apply chrome powder</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Exact steps vary by brand, so follow your powder's instructions. The general process looks like this:</p>
        <ArticleSteps steps={[
          { title: 'Apply and cure your colour', body: 'The base colour changes the result: black gives the most mirror-like silver, nude or white gives a softer, lighter chrome.' },
          { title: 'Apply the top coat the brand recommends', body: 'Most chrome powders are rubbed onto a cured no-wipe top coat. Cure fully.' },
          { title: 'Rub in the powder', body: 'Use a silicone tool or sponge applicator and buff the powder in with light pressure until the surface turns reflective.' },
          { title: 'Remove loose powder and seal the edges', body: 'Brush off excess, then cap the free edge with top coat. Unsealed edges are where chrome wears first.' },
          { title: 'Apply a final top coat and cure', body: 'One or two thin layers protect the chrome. Gloss keeps the mirror effect; matte gives a satin metal look.' },
        ]} />
        <ArticleChecklist title="Why chrome looks dull or patchy" items={[
          'The surface under the powder was tacky or not fully cured.',
          'Too little rubbing: the mirror effect needs firm, even buffing.',
          'Dust or fingerprints on the nail before the powder went on.',
          'Top coat applied too thick, which can wrinkle or blur the mirror finish.',
        ]} />
        <p className="text-gray-700 mt-4 leading-relaxed">Technique guide: <Link to="/blog/how-to-make-chrome-nails-last-longer" className="underline text-[#F52B8C]">how to make chrome nails last longer</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which chrome options to put on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Chrome is a finish, not a set. On a menu it works best as an add-on that sits on top of whatever base service the client picks. Three lines are enough to cover all 50 ideas.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Add-on: Full Chrome', 'One chrome or aurora powder on all ten nails', 'Silver, gold, rose gold and colour chrome, matte chrome, glazed looks'],
            ['Add-on: Chrome French or Accent', 'Chrome placed on tips, on a moon, on half the nail or on one or two nails', 'Chrome French tips, reverse French, chrome ombré, accent nail, half-and-half'],
            ['Add-on: Chrome with Nail Art', 'Chrome combined with line art, stamping, gems, foil or 3D work', 'The "Chrome with nail art" list and the 3D and botanical combinations'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">As the comparison above shows, clients say "chrome" for aurora, glazed and sometimes cat eye. Put those words in the description of the add-on, and name the powders you stock (silver, gold, rose gold, pearl) so the client knows what she can choose from.</p>
        <p className="text-gray-700 leading-relaxed">If you do not want to stock every colour, list the ones you have and leave the rest out. A short, accurate list is easier to deliver than "any chrome". For how add-ons fit with the rest of your services, read <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price chrome nails</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">If you add chrome for free, you work extra minutes on every set without being paid for them. It has its own steps and its own product, so give it its own price, worked out like this:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Time the chrome steps alone on a full set: top coat, cure, buffing in the powder, dusting off, sealing the free edge, final top coat. Multiply by the hourly amount you need to earn.</li>
          <li><strong>Plus product cost.</strong> The powder, the applicators and the extra top coat layers. A pot of powder covers many sets, so divide its cost by the sets you get from it.</li>
          <li><strong>Plus the chrome tier.</strong> Placement changes the time more than colour does.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">The free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link> gives you the base service price. Add chrome on top using one of these tiers:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Chrome examples', 'How to set the price']}
          rows={[
            ['Simple', 'One powder on the full nail, or chrome on one or two accent nails', 'Mirror silver full set, rose gold on nude, chrome accent nail', 'The minutes the chrome steps add at your hourly target, plus the powder'],
            ['Detailed', 'Chrome that has to be placed or masked precisely on every nail', 'Chrome French tips, reverse French moon, chrome ombré, half-and-half, multi-chrome set', 'Same method. Plan extra time for clean edges, loose powder sticks where you do not want it'],
            ['Full set art', 'Chrome plus another technique on most nails', 'Line art or stamping over chrome, chrome with gems, chrome with 3D or botanical art', 'Book a longer slot and price the whole appointment'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Review the add-on when your powder supplier changes price or when you get faster. More detail in <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell chrome sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Chrome sells itself when the client sees it move in the light, and it gets added to the appointment when it is offered before the day, not during it. Set both up once.</p>
        <ArticleChecklist title="Before you publish your chrome add-ons" items={[
          'Show the chrome add-on next to your base services, with its own price and extra duration.',
          'Use your own photo of a finished chrome set as the service image.',
          'List the powders you stock so the client chooses a colour you can deliver.',
          'For long extension sets with chrome and art, take a deposit when the client books and display your cancellation terms.',
          'Tell the client how to look after it: see the guide on making chrome last, linked above.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">Your Nelsy booking page goes in your link in bio and shows each service with its photo, price and duration. The client pays a deposit or the full amount when she books, and receives an email reminder 24 hours before. Learn how <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits at booking</Link> work, or read <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">the nail tech deposits guide</Link>.</p>
        <p className="text-gray-700 leading-relaxed">Pricing is simple: a 14-day free trial, then $29.99/month, and 0% Nelsy commission on your bookings.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for chrome</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A still photo flattens a mirror finish. Chrome needs movement, so film it.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>The rub-in moment: the nail going from flat colour to mirror in a few seconds.</li>
          <li>A slow hand turn near a window, so the reflection travels across the nails.</li>
          <li>One powder over three bases (black, nude, white) to show how the base changes the result.</li>
          <li>A side-by-side of chrome, aurora and cat eye, to teach clients which word to use when they book.</li>
          <li>A chrome French on short nails, for clients who think chrome only suits long sets.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Write the add-on name in the caption and direct people to the booking link in your bio. The wider method is in <Link to="/blog/how-to-get-nail-clients-from-instagram" className="underline text-[#F52B8C]">how to get nail clients from Instagram</Link>.</p>
      </section>
    </div>
  ),
});
export {};
