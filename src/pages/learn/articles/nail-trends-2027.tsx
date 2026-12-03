import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleImage, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'nail-trends-2027',
  title: 'Nail Trends 2027: What to Add to Your Menu and How to Price It',
  coverTitle: 'Nail Trends 2027',
  seoTitle: 'Nail Trends 2027: What to Add to Your Menu and How to Price It',
  excerpt: 'A guide for nail techs: the nail trends to test in 2027 (colours, finishes, nail art, shapes), which ones to add to your menu, what to learn and how to price trend sets.',
  seoDescription: 'Nail trends 2027 for nail techs: the colours, finishes, nail art and shapes to test, which to add to your service menu, what to learn and how to price them.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['nail trends 2027', '2027 nail trends', 'nail art trends 2027', 'nail techs', 'nail trends for nail techs', 'nail tech service menu', 'nail art pricing'],
  heroImage: 'linear-gradient(135deg, #FDF4FF 0%, #F3E8FF 100%)',
  heroImageAlt: 'Nail trends 2027 for nail techs: what to add to your service menu',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The 2027 nail trends worth testing on your menu are deep plum and aubergine, undertoned nudes, glazed and chrome finishes, abstract hand-painted botanicals and shorter, softer shapes.",
    detail: "None of them needs a new menu. Most are a shade, a powder or an art add-on on top of services you already offer. Add two or three as named options, time yourself on each, price them by method and let your own bookings tell you which ones to keep.",
    points: [
      { label: "What to add to your menu", text: "Two or three trend options as add-ons or limited sets, each with a photo, a price and a duration." },
      { label: "What to learn", text: "Chrome and glazed powder application, loose botanical brushwork and short soft shaping." },
      { label: "How to price trend sets", text: "Time booked x your hourly target, plus product cost, plus a simple, detailed or full set art add-on." },
    ],
  },
  toc: [
    { id: 'how-to-use', label: 'How to use this guide as a nail tech' },
    { id: 'at-a-glance', label: '2027 nail trends at a glance' },
    { id: 'colour-trends', label: 'Colour trends for 2027' },
    { id: 'finish-trends', label: 'Finish and texture trends' },
    { id: 'art-trends', label: 'Nail art trends' },
    { id: 'shape-trends', label: 'Shape trends' },
    { id: 'for-nail-techs', label: 'What this means for nail techs' },
    { id: 'menu', label: 'Which trends to add to your menu' },
    { id: 'learn', label: 'What to learn for 2027' },
    { id: 'pricing', label: 'How to price trend sets' },
    { id: 'selling', label: 'How to sell trend sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['best-nail-colors-every-season', 'nail-colors-for-skin-undertone', 'luxury-nail-ideas', 'bridal-nail-ideas'],
  faq: [
    { q: "How do nail trends work for a nail tech's business?", a: "Trends give you a shortlist of things to test: shades to stock, examples to prepare for your portfolio and designs to price before a client asks. You do not need to follow every trend, but knowing them helps you speak your clients' language." },
    { q: "Should I change what I offer based on nail trends?", a: "Adapt where it fits your style and skills, and ignore the rest. If you specialise in minimal nails, your clients chose you for that style, and a maximal chrome set does not have to be on your menu. Adding one or two trend options to your existing menu is usually enough." },
    { q: "What will be the biggest nail colour in 2027?", a: "No one can say for certain, and this guide is an editorial selection, not a forecast backed by data. The shades to test first are deep plums and aubergines, warm earthy shades like terracotta, and nudes chosen to match the client's undertone. Watch what your own clients request and adjust your stock from there." },
    { q: "How should a nail tech price a trend set?", a: "The same way as any other service: the time you block multiplied by your hourly target, plus the product the set uses, plus a nail art add-on if there is art. A new shade costs the same as any other colour. A powder finish or hand-painted art adds time, so it is priced as an add-on." },
    { q: "How many trends should I add to my service menu?", a: "Two or three is a sensible start. Pick the ones closest to what you already do well, add them as add-ons or limited sets, and review after a few weeks: keep what gets booked and remove what does not." },
  ],
  relatedFeatureSlugs: ['analytics', 'instagram-autodm'],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <ArticleCallout variant="info" title="About this guide">
        This is an editorial selection of directions to test, not a forecast backed by survey or sales data. Treat it as a shortlist, then let your own clients decide: what they ask for and what they book is the only trend data that matters for your business.
      </ArticleCallout>

      <section id="how-to-use">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this guide as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">This guide is written for you, the nail tech, not for a client collecting ideas. It lists the 2027 nail trends in four groups (colours, finishes, nail art, shapes) so you can decide what to stock, what to practise and what to put in front of your clients.</p>
        <p className="text-gray-700 leading-relaxed">The second half is the business side: which trends to add to your service menu and how to name them, what to learn first, a method to price trend sets, how to sell them with a deposit and photos on your booking page, and what to post on Instagram to get booked for them.</p>
      </section>

      <section id="at-a-glance">
        <h2 className="font-serif text-2xl font-bold mb-4">2027 nail trends at a glance</h2>
        <ArticleTable
          headers={['Trend', 'What a client may ask for', 'Easiest way to offer it']}
          rows={[
            ['Deep plum and aubergine', 'Dark, moody solid colour', 'Add two or three dark purple shades to your gel range'],
            ['Undertoned nudes', 'A nude that matches their skin', 'Swatch pink-nude, lilac-nude and warm-nude side by side'],
            ['Glazed and chrome finishes', 'Glazed donut, mirror chrome', 'Keep white pearl, silver and gold powders in stock'],
            ['Abstract botanicals', 'Loose painted flowers on one or two nails', 'Offer as a per-nail art add-on'],
            ['Short, soft shapes', 'Short soft square or rounded nails', 'Builder gel overlays on natural length'],
          ]}
        />
      </section>

      <section id="colour-trends">
        <h2 className="font-serif text-2xl font-bold mb-4">Colour trends for 2027</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Deep aubergine and plum:</strong> Rich purple-adjacent shades, moodier and less warm than burgundy</li>
          <li><strong>Warm terracotta and clay:</strong> Earthy, skin-toned warm colours. They pair well with natural finishes</li>
          <li><strong>Barely-there nudes with undertone:</strong> Not flat beige but undertoned: pink-nude, lilac-nude, green-nude</li>
          <li><strong>Deep navy and midnight blue:</strong> Dark cool tones, an alternative to offer a client who always picks black or burgundy</li>
          <li><strong>Soft mint and sage:</strong> Cool greens that read fresh without being bright</li>
          <li><strong>Chocolate and espresso brown:</strong> Neutral warm shades that are easy to wear and easy to suggest to a client who usually picks nude</li>
          <li><strong>Sunset coral:</strong> Warmer orange-pinks as a spring and summer alternative to colder pinks</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">A new colour does not change your price or your timing. It is the cheapest trend to test: buy one shade per family, swatch it on a tip and show it at consultation.</p>
      </section>

      <section id="finish-trends">
        <h2 className="font-serif text-2xl font-bold mb-4">Finish and texture trends</h2>
        <ArticleImage src="photo-1770210257340-dc2b0f44642a" alt="Hand with a metallic gold manicure on almond nails" />
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Glazed donut / glass skin nails:</strong> An ultra-glossy, high-shine finish, usually a sheer base with a pearl powder on top. It has a name clients know, so use that name on your menu</li>
          <li><strong>Matte with gloss accents:</strong> Matte base with a single glossy element (an accent nail, a line, a shape). More wearable than all-matte</li>
          <li><strong>Metallic chrome:</strong> Silver chrome and rose gold are the two powders to have first</li>
          <li><strong>Velvet or suede texture:</strong> A rubbed-back powder effect that creates a fabric-like finish</li>
          <li><strong>Gel X with thin, natural look:</strong> The "barely there extension". Length with a natural, skin-toned finish that looks like real nails</li>
        </ul>
      </section>

      <section id="art-trends">
        <h2 className="font-serif text-2xl font-bold mb-4">Nail art trends</h2>
        <ArticleImage src="photo-1754951661104-2a13d50d4741" alt="Nails with abstract blue and orange colour-block nail art" />
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Abstract botanical:</strong> Loose, hand-painted flowers and leaves. Impressionistic rather than precise</li>
          <li><strong>Negative space designs:</strong> Using the natural nail or bare sections as part of the design</li>
          <li><strong>3D florals:</strong> Dimensional gel flower or petal designs on one or two accent nails</li>
          <li><strong>Minimalist linework:</strong> Thin, fine lines. Single lines, geometric shapes, line-art faces</li>
          <li><strong>Aura / aurora nails:</strong> A blended, atmospheric colour effect that you can offer in many colour combinations</li>
          <li><strong>Foil and texture mixing:</strong> Combining foil, chrome powder, and different finishes in one set for a layered, editorial look</li>
        </ul>
      </section>

      <section id="shape-trends">
        <h2 className="font-serif text-2xl font-bold mb-4">Shape trends</h2>
        <ArticleImage src="photo-1612887390768-fb02affea7a6" alt="Soft pink minimal manicure" />
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Soft square:</strong> A low-maintenance shape that suits most hands and is a safe suggestion for an undecided client</li>
          <li><strong>Almond:</strong> For extension clients who want length with elegance</li>
          <li><strong>Short and rounded:</strong> Shorter, understated nails, suited to clients who want to keep their natural nails healthy</li>
          <li><strong>Tapered squoval:</strong> A hybrid shape with soft square edges and slight taper. Flatters wide nail beds</li>
        </ul>
      </section>

      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">What this means for nail techs</h2>
        <ArticleChecklist title="Your 2027 trend checklist" items={[
          'Stock terracotta, aubergine, navy and sage in your gel polish range if you have not already.',
          'Practise abstract botanical nail art: the loose style is forgiving, so it is a good first trend design to learn.',
          'Have a chrome powder or foil selection ready for clients who ask for glazed or metallic finishes.',
          'Create content around "2027 nail trends" early in the year, with your own work as the examples.',
          'Photograph every trend set you do in good daylight: real work on real clients is the most convincing proof that you can do the look.',
          'Add trend designs to your service menu with a clear add-on price, so clients can book them directly instead of asking by message.',
        ]} />
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which trends to add to your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A trend only earns you money once a client can book it. But you do not need all of them. Sort the trends by how they fit into what you already sell:</p>
        <ArticleTable
          headers={['Type of trend', 'Where it goes on your menu', 'Name it like this (example)']}
          rows={[
            ['New colours (plum, terracotta, navy, sage, brown, coral)', 'Nowhere new. They are part of your existing colour services', 'No new service. Mention the new shades in the service description'],
            ['Finishes (glazed, chrome, velvet, matte with gloss)', 'An add-on to any gel or builder service', 'Glazed Finish Add-On, Chrome Finish Add-On'],
            ['Nail art (botanical, negative space, linework, aura, 3D florals, foil mixing)', 'A nail art add-on by tier', 'Nail Art, Simple / Detailed / Full Set'],
            ['Shapes and natural-look extensions', 'Your existing overlay and extension services', 'Builder Gel Overlay, Short Soft Square'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Use the name the client already knows. If she searches for "glazed donut nails", a service called "Glazed Finish Add-On" is one she can recognise and book without sending you a message first.</p>
        <p className="text-gray-700 leading-relaxed">If you want to test a full trend look, publish it as a limited set for a few weeks (for example a "2027 Trend Set" with one colour, one finish and two art nails). Keep it if it gets booked, drop it if it does not. The full method is in <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="learn">
        <h2 className="font-serif text-2xl font-bold mb-4">What to learn for 2027</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Learning time is limited, so start with the skills that cover several trends at once.</p>
        <ArticleTable
          headers={['Skill', 'Trends it covers', 'How to practise']}
          rows={[
            ['Powder application over a no-wipe top coat', 'Glazed, mirror chrome, velvet, foil and texture mixing', 'Practise on tips until the finish is even to the edges, then time a full hand'],
            ['Loose brushwork with a liner brush', 'Abstract botanical, minimalist linework, negative space', 'Paint the same flower on ten tips and keep the fastest version that still looks good'],
            ['Colour blending', 'Aura nails, soft gradients', 'Test your blending tool and your colour pairs on tips before trying them on a client'],
            ['Short shaping', 'Soft square, short and rounded, tapered squoval', 'File each shape on your own nails or a practice hand and compare both sides from above'],
            ['Undertone matching', 'Undertoned nudes', 'Swatch your nudes on clear tips and hold them against different skin tones'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Do not put a design on your menu until you can repeat it at a steady speed. Your price depends on your time, and your time is only known once you have done the design several times.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price trend sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A design being fashionable is not a pricing method. What a trend set costs you is time and product, so that is what you charge for:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Time the trend set on a model or a regular client, cleanup included. Multiply the hours you block by the hourly amount you need to earn.</li>
          <li><strong>Plus product cost.</strong> Powders, foils, art gels, 3D gel, soft gel tips. New products bought for a trend count too.</li>
          <li><strong>Plus a nail art add-on tier.</strong> Finishes and art sit on top of the base service, so they are charged on top of it.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">Put your own figures into the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link>. Then place each 2027 trend in a tier:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', '2027 trend examples', 'How to set the price']}
          rows={[
            ['No add-on', 'A new shade in a standard colour service', 'Aubergine, terracotta, navy, sage, chocolate, coral, undertoned nudes', 'Your usual service price. A colour change adds no time'],
            ['Simple', 'One finish across the set, or art on one or two nails', 'Glazed or chrome finish, matte with a gloss accent, fine linework accents', 'The extra minutes at your hourly target, plus the powder or gel used'],
            ['Detailed', 'Art or a blended effect on every nail', 'Aura nails, abstract botanicals on all ten, negative space designs', 'Same method. Plan extra time while the technique is still new to you'],
            ['Full set art', '3D or layered work on most nails', '3D florals, foil and texture mixing across the set', 'Block a longer appointment and price the whole slot, not each nail'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Re-time yourself after a month. Trend techniques get faster with practice, and you can then choose between shortening the slot or keeping the price as your margin. Read more in <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell trend sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A client who saw a trend on her phone wants to know two things: can you do it, and what will it cost. Answer both before she has to ask.</p>
        <ArticleChecklist title="Before you publish a trend set" items={[
          'Photograph the set on a real hand, in daylight, and use that photo on the service.',
          'Show the price and the duration, including the add-on, so there is no surprise at checkout.',
          'Take a deposit at booking for long art sets, and state your cancellation terms next to it.',
          'Ask for the inspo photo in advance and confirm which tier it falls into.',
          'Put your booking link in your Instagram bio so the client can book the look she just saw.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">On Nelsy, your booking page lives in your link in bio and each service shows a photo, a price and a duration. The client pays a deposit or the full amount at booking and gets an email reminder 24 hours before. Here is how <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits at booking</Link> work, and a full guide to <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">deposits for nail techs</Link>.</p>
        <p className="text-gray-700 leading-relaxed">Nelsy costs $29.99/month, starts with a 14-day free trial and takes 0% commission on your bookings.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for 2027 trends</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Posting about trends only pays off when the examples are yours. A client books the tech she has seen do the look.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A carousel titled "2027 nail trends you can book with me", one of your own sets per slide.</li>
          <li>A chrome or glazed powder rub-on video: the moment the finish appears is the whole clip.</li>
          <li>A swatch video of your new shades on tips, held against skin, with the colour names on screen.</li>
          <li>One trend shown two ways: as a simple add-on and as a full set, with the service names in the caption.</li>
          <li>A story with your open slots for trend sets this week and your booking link.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Finish each caption with one action: book through the link in your bio. For formats that lead to appointments, read <Link to="/blog/nail-content-that-gets-bookings" className="underline text-[#F52B8C]">nail content that gets bookings, not just likes</Link>.</p>
      </section>
    </div>
  ),
});
export {};
