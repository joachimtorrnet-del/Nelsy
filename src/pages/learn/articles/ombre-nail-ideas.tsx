import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleImage, ArticleTable, ArticleSteps, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'ombre-nail-ideas',
  title: '50 Ombré Nail Ideas to Offer Your Clients (And How to Price Them)',
  coverTitle: '50 Ombré Nail Ideas',
  seoTitle: '50 Ombre Nail Ideas for Nail Techs: Menu, Pricing and Booking',
  excerpt: 'A guide for nail techs: 50 ombré nail ideas to offer your clients, from baby boomer to sunset gradients, plus how to list them on your menu, price the blending time and get them booked.',
  seoDescription: '50 ombre nail ideas for nail techs: pink, French, sunset, dark and pastel gradients to offer clients, with how to name, price and sell them on your menu.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['ombre nail ideas', 'gradient nails', 'ombre nail designs', 'nail techs', 'ombre nail ideas for nail techs', 'nail tech service menu', 'nail art pricing'],
  heroImage: 'linear-gradient(135deg, #FFF0F6 0%, #E0E7FF 100%)',
  heroImageAlt: '50 ombré nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Inspo Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The ombré nail ideas worth offering your clients are baby pink to white, nude to pink, one sunset gradient and one dark fade: list ombré as a named add-on and price it by the blending time it adds.",
    detail: "An ombré blends two or more colours across the nail with a sponge, a brush or powders. Every extra colour and every high-contrast pair means more passes, so the time you book is what sets the price.",
    points: [
      { label: "What to put on your menu", text: "A two-colour ombré, a multi-colour ombré and an ombré with effects, each with a photo, a price and a duration." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus an add-on tier based on the number of colours and effects." },
      { label: "How to sell them", text: "Photos of your own blends on your booking page, a deposit at booking for long sets, and blending videos on Instagram." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'How to use this list as a nail tech' },
    { id: 'classic-ombre', label: 'Classic two-colour ombré' },
    { id: 'sunset-ombre', label: 'Sunset and multi-colour ombré' },
    { id: 'dark-ombre', label: 'Dark and moody ombré' },
    { id: 'pastel-ombre', label: 'Pastel and soft ombré' },
    { id: 'ombre-effects', label: 'Ombré with effects' },
    { id: 'how-to-ombre', label: 'How to do ombré nails' },
    { id: 'ombre-mistakes', label: 'Common ombré mistakes' },
    { id: 'menu', label: 'Which ombré designs to put on your menu' },
    { id: 'pricing', label: 'How to price ombré nails' },
    { id: 'selling', label: 'How to sell ombré sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['pink-nail-ideas', 'chrome-nail-ideas', 'summer-nail-ideas', 'abstract-nail-ideas'],
  faq: [
    { q: "What technique is used for ombré nails?", a: "The most common technique uses a makeup sponge: gel colour is dabbed onto the nail in the blend zone in thin layers, curing between each layer. Some techs blend two uncured gels with a brush instead, and acrylic or dip ombrés are done by overlapping two powder colours." },
    { q: "Which colour combinations look best for ombré?", a: "Colours that sit next to each other on the colour wheel blend most easily: pink to purple, blue to teal, peach to pink. High-contrast pairs such as black to white need more layers to blend smoothly, and opposite colours can turn muddy where they meet. Test a new pair on a nail tip first." },
    { q: "What is baby boomer ombré?", a: "Baby boomer is the name for a soft pink-to-white ombré: a sheer pink at the cuticle fading into white at the tip. It is a softer, blended alternative to the classic French manicure." },
    { q: "Can you do ombré on short nails?", a: "Yes. On short nails, keep to two colours and a wide, soft blend zone so the gradient has room to show. Nude to pink and pink to white work especially well at short lengths." },
    { q: "Should ombré be an add-on or its own service on my menu?", a: "Either works, as long as the client can see the total before she books. As an add-on, it sits on top of any base service (gel manicure, builder gel, extensions). As its own service, the price already includes the base. Pick one way and use it for every ombré on your menu." },
    { q: "How should a nail tech price an ombré set?", a: "Start from the time you block, multiplied by your hourly target, and add the product you use. Then add an ombré tier: two colours from the same family, a multi-colour or high-contrast blend, or an ombré with chrome, glitter or gems. Time each one on a practice hand before you set the price." },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this list as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">An ombré is a gradient that blends two or more colours across each nail. This page is written for nail techs: 50 ombré ideas you can offer your clients, grouped by colour family, followed by the technique and the mistakes to avoid.</p>
        <p className="text-gray-700 leading-relaxed">The last four sections are about your business: which ombrés to list on your menu and what to call them, a method to price the blending time, how to sell them with photos and a deposit on your booking page, and what to post on Instagram so clients book them.</p>
      </section>

      <section id="classic-ombre">
        <h2 className="font-serif text-2xl font-bold mb-4">Classic two-colour ombré</h2>
        <ArticleImage src="photo-1772322586702-73125782bd99" alt="Blue and white ombré nails" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Baby pink to white: the softest ombré, a safe first suggestion for a new client</li>
          <li>Pink to purple: romantic and versatile</li>
          <li>Nude to pink: subtle and skin-flattering</li>
          <li>Blue to teal: fresh and cool</li>
          <li>Peach to coral: warm and summery</li>
          <li>Lavender to pink: soft and dreamy</li>
          <li>Nude to gold: warm glam ombré</li>
          <li>White to silver chrome: clean metallic gradient</li>
          <li>Rose to burgundy: dark to light in the same red family</li>
          <li>Mint to white: fresh and minimal</li>
        </ul>
      </section>

      <section id="sunset-ombre">
        <h2 className="font-serif text-2xl font-bold mb-4">Sunset and multi-colour ombré</h2>
        <ArticleImage src="photo-1754951661104-2a13d50d4741" alt="Nails with abstract blue and orange colour blocks" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Sunset ombré: yellow-orange-pink-purple across the nail</li>
          <li>Rainbow ombré: all colours of the spectrum across a full set</li>
          <li>Fire ombré: yellow to orange to red</li>
          <li>Tropical ombré: yellow to turquoise</li>
          <li>Ocean ombré: white to aqua to deep blue</li>
          <li>Peacock ombré: teal to royal blue to purple</li>
          <li>Autumn ombré: gold to orange to burgundy</li>
          <li>Galaxy ombré: black to deep purple to blue with glitter</li>
          <li>Cotton candy ombré: blue and pink blend</li>
          <li>Watermelon ombré: red to pink to white tip</li>
        </ul>
      </section>

      <section id="dark-ombre">
        <h2 className="font-serif text-2xl font-bold mb-4">Dark and moody ombré</h2>
        <ArticleImage src="photo-1587393794661-ef05657e10b9" alt="Dark manicure on short nails" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Black to deep red: dramatic and intense</li>
          <li>Black to burgundy: dark and sophisticated</li>
          <li>Black to deep purple: gothic and editorial</li>
          <li>Dark navy to black: subtle tonal ombré</li>
          <li>Black to chrome: ultra-modern metallic fade</li>
          <li>Charcoal to smoke: neutral dark ombré</li>
          <li>Deep teal to black: moody and cool</li>
          <li>Oxblood to nude: dark base fading to skin tone</li>
          <li>Forest green to black: earthy and autumnal</li>
          <li>Dark plum to nude: sophisticated fade</li>
        </ul>
      </section>

      <section id="pastel-ombre">
        <h2 className="font-serif text-2xl font-bold mb-4">Pastel and soft ombré</h2>
        <ArticleImage src="photo-1607779097040-26e80aa78e66" alt="Pastel lilac, white and glitter nails" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Pastel rainbow across a full set: each nail a different pastel step</li>
          <li>Lilac to pale pink: soft and feminine</li>
          <li>Sky blue to white: cloud-like and airy</li>
          <li>Mint to yellow: fresh and cheerful</li>
          <li>Peach to vanilla: warm and skin-flattering</li>
          <li>Powder pink to nude: barely-there soft ombré</li>
          <li>Pastel blue to pastel pink: an option for celebration sets</li>
          <li>Lavender to mint: cool and refreshing</li>
          <li>All pastels on alternating nails: coordinated set with each nail slightly different</li>
          <li>White to pastel: barely visible at one end, soft colour at the other</li>
        </ul>
      </section>

      <section id="ombre-effects">
        <h2 className="font-serif text-2xl font-bold mb-4">Ombré with effects</h2>
        <ArticleImage src="photo-1772322586785-3a34772cbc61" alt="White nails with marbled purple and black tips" />
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Ombré with chrome powder at the tip: gradient fading into a mirror finish</li>
          <li>Glitter ombré: fade from colour to glitter at the tip</li>
          <li>Aurora ombré: iridescent powder over a colour gradient</li>
          <li>Velvet matte ombré: soft gradient in a matte finish</li>
          <li>Chrome to colour ombré: mirror chrome fading into a deep colour</li>
          <li>Foil fleck ombré: scattered foil intensifying toward one end</li>
          <li>Glassy ombré: sheer jelly effect in a gradient</li>
          <li>Rhinestone-tipped ombré: gems concentrated at the tip of a gradient</li>
          <li>Holographic ombré: shifting shimmer embedded in the gradient</li>
          <li>Pigment powder ombré: pressed pigment dusted into the wet gel gradient</li>
        </ul>
      </section>

      <section id="how-to-ombre">
        <h2 className="font-serif text-2xl font-bold mb-4">How to do ombré nails</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">There are three common ways to blend an ombré. Which one you use depends on the product and the look you want.</p>
        <ArticleTable
          headers={['Method', 'How it works', 'Best for']}
          rows={[
            ['Sponge', 'Gel colours dabbed onto the nail with a makeup sponge, in thin layers, curing between layers', 'Pink-to-white "baby boomer" ombré, high-contrast gradients'],
            ['Brush blend', 'Two uncured gel colours placed side by side and blended in the middle with a lightly loaded brush', 'Soft gradients in colours from the same family'],
            ['Powder (acrylic or dip)', 'Two powder colours layered so they overlap in the middle of the nail', 'Acrylic and dip sets, especially pink-and-white'],
          ]}
        />
        <ArticleSteps steps={[
          { title: 'Apply the base colour', body: 'Paint the lighter or main colour over the whole nail and cure it. This is the colour that will show at the cuticle end.' },
          { title: 'Load the sponge or brush lightly', body: 'Too much product on the sponge gives a heavy, blotchy edge. Dab off the excess on a palette first.' },
          { title: 'Build the gradient in thin passes', body: 'Start at the free edge and dab or blend upwards, stopping a little further from the tip each time. Cure between passes.' },
          { title: 'Clean the skin before curing', body: 'Sponging puts colour on the skin around the nail. Remove it with a brush dipped in cleanser, or use a liquid latex barrier before you start.' },
          { title: 'Seal with top coat', body: 'A glossy top coat smooths out the sponge texture and makes the blend look seamless.' },
        ]} />
      </section>

      <section id="ombre-mistakes">
        <h2 className="font-serif text-2xl font-bold mb-4">Common ombré mistakes</h2>
        <ArticleChecklist title="What makes an ombré look patchy" items={[
          'A visible line between colours: the blend zone is too narrow, so add another light pass higher up the nail.',
          'Thick, uneven texture: too much gel on the sponge or too many layers without thinning.',
          'Colour on the cuticles after curing: clean or protect the skin before every cure, not at the end.',
          'Colours that turn muddy in the middle: opposite colours on the colour wheel can mix into brown or grey, so test the blend first.',
          'Gradient at different heights on each nail: pick a stopping point, such as one third of the nail, and keep it the same on all ten.',
        ]} />
        <p className="text-gray-700 mt-4 leading-relaxed">More designs to offer: <Link to="/blog/chrome-nail-ideas" className="underline text-[#F52B8C]">chrome nail ideas</Link> · <Link to="/blog/abstract-nail-ideas" className="underline text-[#F52B8C]">abstract nail ideas</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which ombré designs to put on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Your clients do not need 50 colour pairs to choose from. They need to understand that ombré exists at different levels of work. Offer three levels, and use the ideas above as the photo examples for each.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Ombré, Two Colours', 'A soft fade between two shades on every nail, including baby boomer', 'Classic two-colour, pastel and most of the dark ombrés'],
            ['Ombré, Multi-Colour', 'Three or more colours blended on each nail, or a gradient that runs across the set', 'Sunset, rainbow, ocean, peacock, galaxy, pastel rainbow'],
            ['Ombré with Effects', 'A gradient finished with chrome, glitter, foil, aurora powder or gems', 'The ten ideas in "Ombré with effects"'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Clients use several words for the same thing: ombré, gradient, fade, baby boomer, French ombré. Put the word "ombré" in the service name and mention the others in the description, so she recognises what she saw online.</p>
        <p className="text-gray-700 leading-relaxed">Say clearly which base services the ombré can be added to, and whether the colours are the client's choice or a fixed pair. For the rest of the menu, see <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price ombré nails</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Ombré uses little extra product. What it uses is time: thin passes, a cure between each, and skin clean-up. So the price has to come from your clock, in three parts:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Time one full ombré set with the method you actually use (sponge, brush or powder), then multiply the hours by the hourly amount you need to earn.</li>
          <li><strong>Plus product cost.</strong> Colours, sponges, latex barrier, top coat, and any chrome powder, glitter or gems.</li>
          <li><strong>Plus the ombré tier.</strong> The more colours and the higher the contrast, the more passes you need.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">Enter your hours and costs in the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link>, then place each design in a tier:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Ombré examples', 'How to set the price']}
          rows={[
            ['Simple', 'Two colours from the same family, one soft blend', 'Baby pink to white, nude to pink, lilac to pale pink, powder pink to nude', 'The blending minutes at your hourly target, plus the product'],
            ['Detailed', 'Three or more colours, or a high-contrast pair that needs extra passes', 'Sunset, fire, ocean, black to chrome, oxblood to nude', 'Same method. Plan extra time for each additional colour and for dark-to-light fades'],
            ['Full set art', 'A gradient plus an effect, or a gradient that changes from nail to nail', 'Galaxy with glitter, aurora ombré, rhinestone-tipped ombré, pastel rainbow across the set', 'Reserve a longer appointment and price the whole slot'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">If you offer ombré in both gel and acrylic, time them separately: the two methods do not take you the same time. See also <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell ombré sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The word "ombré" covers very different results, from a barely visible nude fade to a five-colour sunset. The easiest way to avoid a mismatch is to let the client see your version before she commits, and to secure the time once she does.</p>
        <ArticleChecklist title="Before you publish your ombré services" items={[
          'Add a photo of your own blend to each level, so the client can compare two-colour, multi-colour and effects.',
          'Show price and duration for each level.',
          'Ask the client to send her reference photo when she books, so you can check the tier and the colours you have in stock.',
          'Take a deposit at booking for multi-colour and effects sets on extensions, with your cancellation terms next to it.',
          'State how many colours are included, to avoid adding a third shade for free in the chair.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">On Nelsy, each service on your booking page carries a photo, a price and a duration, and the page goes in your link in bio. Your client pays a deposit or the full amount to confirm, and an email reminder goes out 24 hours before. Details on <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits at booking</Link>, and the guide on <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">taking deposits as a nail tech</Link>.</p>
        <p className="text-gray-700 leading-relaxed">Nelsy costs $29.99/month, starts with a 14-day free trial and charges 0% commission on your bookings.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for ombré</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Ombré is a process people like to watch, which makes it good video material. Use that to show clients you can blend cleanly.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A sponge or brush blending video, sped up, from the first pass to the top coat.</li>
          <li>A close-up of the blend zone in daylight with no filter, so the smooth transition is visible.</li>
          <li>The same colour pair on a short and a long nail, to show ombré works at both lengths.</li>
          <li>A carousel of your three menu levels with the service name on each slide.</li>
          <li>A seasonal gradient (sunset in summer, a dark fade in autumn) with the dates you offer it.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Close each post by sending viewers to the booking link in your bio. For more video formats, go through <Link to="/blog/50-instagram-reel-ideas-for-nail-techs" className="underline text-[#F52B8C]">50 Instagram Reel ideas for nail techs</Link>.</p>
      </section>
    </div>
  ),
});
export {};
