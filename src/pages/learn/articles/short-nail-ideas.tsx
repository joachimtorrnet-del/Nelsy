import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTip, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'short-nail-ideas',
  title: '50 Short Nail Ideas for Your Service Menu (And How to Price Them)',
  coverTitle: '50 Short Nail Ideas',
  seoTitle: '50 Short Nail Ideas for Your Service Menu (With Pricing Tips)',
  excerpt: 'A guide for nail techs: 50 short nail ideas to offer your clients, from clean neutrals to chrome, plus how to list them on your menu, price them and get them booked.',
  seoDescription: '50 short nail ideas for nail techs: neutrals, minimal art, finishes, colour and seasonal sets to offer clients, with how to name, price and sell them.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['short nail ideas', 'short nails', 'nail inspo', 'minimal nails', 'nail techs', 'short nail ideas for nail techs', 'nail tech service menu', 'gel manicure pricing'],
  heroImage: 'linear-gradient(135deg, #F0FFF4 0%, #A7F3D0 100%)',
  heroImageAlt: '50 short nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The short nail ideas worth offering your clients are a skin-tone nude, milky sheer pink, natural BIAB, a micro French and one small accent design: sell them as a full gel service, not a budget option.",
    detail: "Short sets are natural nail appointments, so the slot is shorter than an extension set, but prep, cuticle work and application have to be precise. Price from the time you book, your product cost and a small art or finish add-on.",
    points: [
      { label: "What to put on your menu", text: "A gel manicure, a BIAB overlay and two add-ons (finish and nail art), each with a photo, a price and a duration." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus the add-on tier that matches the design." },
      { label: "How to sell them", text: "Close-up photos of your own short sets on your booking page, payment or a deposit at booking, and regular short-nail posts." },
    ],
  },
  toc: [
    { id: 'why-short-nails', label: 'Why short nails are a proper service' },
    { id: 'neutral-clean', label: 'Neutral & clean short nails (1 to 10)' },
    { id: 'minimal-art', label: 'Minimal nail art (11 to 20)' },
    { id: 'texture-finish', label: 'Texture & finish ideas (21 to 30)' },
    { id: 'colour-pop', label: 'Colour pop short nails (31 to 40)' },
    { id: 'occasion', label: 'Occasion & seasonal short nails (41 to 50)' },
    { id: 'consultation', label: 'Client consultation tips' },
    { id: 'menu', label: 'Which short nail services to put on your menu' },
    { id: 'pricing', label: 'How to price short nail designs' },
    { id: 'selling', label: 'How to sell short nail services' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['almond-nail-ideas', 'minimalist-nail-ideas', 'french-tip-nail-ideas', 'nail-file-grit-guide'],
  faq: [
    { q: 'Can short nails look expensive?', a: 'Yes. A precisely shaped, flawlessly applied short gel nail with clean cuticles reads premium. The "clean girl" nail aesthetic is built on short nails. The key is flawless application and a deliberate finish, not length.' },
    { q: 'What nail shape works best on short nails?', a: 'Square, squoval, and rounded are the most flattering on short nails. Square elongates the nail bed slightly; squoval suits most hands; rounded softens and is practical for everyday use. Avoid stiletto or strong almond shapes on very short nails as they require free edge length to look intentional.' },
    { q: 'How do I upsell clients who want short nails?', a: 'Short nails can carry gel polish upgrades, nail art, chrome finishes, and cuticle treatments. Price the service as a full gel manicure, not a budget option. The design possibilities on short nails are different from long nails but equally valuable.' },
    { q: 'Should a short set cost less than a long set?', a: 'Price by time and product, not by length alone. A short gel manicure usually takes you less time than an extension set, so its base price is lower for that reason. It should not be discounted further because the nails are short: prep, cuticle work and a clean application are the same skill.' },
    { q: 'Do I need a deposit for a short gel manicure?', a: 'It is your policy to set. The simplest approach is one rule for every service, so clients are not confused: a deposit or full payment at booking, with the cancellation terms shown before the client pays. A short slot left empty at the last minute is still time you cannot resell.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="why-short-nails">
        <h2 className="font-serif text-2xl font-bold mb-4">Why short nails are a proper service, not a downgrade</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">This guide is for nail techs. Some of your clients wear short nails because they prefer them, not because they cannot grow them, and they expect the same quality of service, design thinking and finish as your extension clients. Below are 50 short nail ideas you can offer them, grouped by style.</p>
        <p className="text-gray-700 leading-relaxed">Short sets also suit the way you run your day: the appointment is shorter than an extension set, and the natural nail care involved is something a client cannot easily do at home. After the ideas, the last four sections cover the business side: what to list on your menu, a pricing method, how to sell these services on your booking page, and what to post on Instagram.</p>
        <ArticleCallout variant="info" title="Short nails and the clean girl aesthetic">
          The "clean girl" nail look (neutral colours, perfect cuticles and a refined finish) is almost always short. Clients who ask for it notice quality: on a short, sheer nail there is nowhere to hide uneven prep or flooded cuticles.
        </ArticleCallout>
      </section>

      <section id="neutral-clean">
        <h2 className="font-serif text-2xl font-bold mb-4">Neutral & clean short nails (1 to 10)</h2>
        <div className="space-y-3">
          {[
            { n: 1, idea: 'Skin-tone nude', desc: 'The closest possible match to your client\'s skin tone. A "my nails but better" look. Requires product knowledge and colour-matching skill. Note the shade on her client card so you can repeat it.' },
            { n: 2, idea: 'Milky sheer pink', desc: 'Translucent soft pink. Sits between natural and polished. Works on short nails because the sheerness doesn\'t make the nail look stubby. Top with a high-shine topcoat.' },
            { n: 3, idea: 'Cool white', desc: 'Crisp, opaque white. One of the cleanest short nail looks. Apply precisely: any flooding of the cuticle is visible with white. Requires confident application.' },
            { n: 4, idea: 'Barely-there blush', desc: 'The faintest wash of warm pink. Almost like tinted lip balm on the nail. BIAB or a sheer gel in a blush tone. For clients who want "natural" but still done.' },
            { n: 5, idea: 'Warm oat / latte', desc: 'Warm-toned neutral in the cream-beige family. Works across seasons. Particularly flattering on warmer skin tones.' },
            { n: 6, idea: 'Cool grey', desc: 'Light to mid grey. Clean, minimal, unexpected. Suits clients with a monochrome or editorial wardrobe aesthetic.' },
            { n: 7, idea: 'Natural BIAB', desc: 'Builder in a bottle in a clear or pink-tinted shade over the natural nail. Strengthens while looking completely natural. Great for nail biters and pickers who want to grow.' },
            { n: 8, idea: 'Deep taupe', desc: 'A darker neutral. Grey-brown or mauve-taupe. The winter alternative to summer nude. Add a satin finish for a matte-adjacent effect.' },
            { n: 9, idea: 'Porcelain off-white', desc: 'Off-white with a yellow-cream undertone. Warmer than bright white, cooler than a full cream. Interesting without being statement.' },
            { n: 10, idea: 'Pale nude French', desc: 'The classic pale base with a white tip, but on short nails, the French line should be kept fine and close to the actual free edge. Avoid thick tips that look artificial on short nails.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#A7F3D0] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="minimal-art">
        <h2 className="font-serif text-2xl font-bold mb-4">Minimal nail art on short nails (11 to 20)</h2>
        <p className="text-gray-700 mb-6 leading-relaxed">The key with nail art on short nails: restrain the scale. One or two design elements per nail rather than filling the whole canvas.</p>
        <div className="space-y-3">
          {[
            { n: 11, idea: 'Single thin line', desc: 'One horizontal or vertical metallic line across the nail. Can be applied with a liner brush or liner tape. Subtle but creates a graphic, editorial finish.' },
            { n: 12, idea: 'Dot accent', desc: 'One or three small dots in a contrasting colour, often chrome or white on a neutral base. Simple to execute, high-impact.' },
            { n: 13, idea: 'Negative space half moon', desc: 'A crescent of bare (clear or natural) nail at the cuticle, with the rest covered in colour. Clean, graphic, and one of the most elegant looks for short nails.' },
            { n: 14, idea: 'Micro florals', desc: 'Very small hand-painted flowers (3 to 5mm) on one accent nail. On a short nail, scale them down to single-petal daisy or tiny rose.' },
            { n: 15, idea: 'Abstract line art', desc: 'Abstract curved or geometric lines in a single colour over a contrasting base. Goes with most aesthetics: minimalist, editorial, maximalist depending on colour choice.' },
            { n: 16, idea: 'Tiny heart', desc: 'A single small hand-painted or foil heart on the ring finger. An easy add-on around Valentine\'s that also works year-round.' },
            { n: 17, idea: 'Star detail', desc: 'One small star outline or filled star. Can be foil sticker or hand-painted. A celestial detail that sits well on a short nail.' },
            { n: 18, idea: 'White swipe', desc: 'A single thick swipe of white on one nail over a darker base. Imprecise, painterly, effortlessly modern.' },
            { n: 19, idea: 'Gold foil fragments', desc: 'Small pieces of gold or silver foil applied randomly across one or two nails. Creates texture and interest without requiring brush work.' },
            { n: 20, idea: 'Marble effect', desc: 'Subtle marble nail art on one accent nail. Vein lines in grey or white over an off-white or grey base. A classic nail technique that suits short nails well.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#FDE68A] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="texture-finish">
        <h2 className="font-serif text-2xl font-bold mb-4">Texture & finish ideas (21 to 30)</h2>
        <div className="space-y-3">
          {[
            { n: 21, idea: 'Matte finish', desc: 'Any colour with a matte topcoat. Transforms a classic gel polish into something contemporary. Particularly effective on bold colours: red, black, forest green.' },
            { n: 22, idea: 'Satin finish', desc: 'Between matte and shiny. A low-gloss satin. More refined than matte, less typical than high-shine. Nude or neutral in satin reads extremely premium.' },
            { n: 23, idea: 'Micro glitter all-over', desc: 'Fine glitter integrated throughout a sheer or solid gel colour. Not chunky: a sparkle within the colour rather than on top of it.' },
            { n: 24, idea: 'Chrome on short nails', desc: 'Chrome powder works excellently on short nails. The effect is as dramatic as on long nails. Rose gold, silver, and aurora chrome are all strong choices.' },
            { n: 25, idea: 'Cat eye gel', desc: 'Magnetic cat eye gel creates a shifting metallic stripe effect. Very eye-catching on short nails. Requires a magnet tool applied before curing.' },
            { n: 26, idea: 'Jelly finish', desc: 'Translucent, jewel-like gel. Looks like coloured glass over the nail. Works in soft pinks, corals, and deeper tones.' },
            { n: 27, idea: 'Velvet / flock finish', desc: 'A textured velvet-like finish using specific gel textures. Unusual, tactile, very Instagram-friendly. Strong portfolio content.' },
            { n: 28, idea: 'Duochrome shift', desc: 'A gel that shifts between two colours depending on the viewing angle. Green-to-gold, pink-to-silver, purple-to-blue. Sophisticated and wearable on short nails.' },
            { n: 29, idea: 'Crystalline / gemstone effect', desc: 'Using clear gel with glitter or flakes to create a gemstone effect. Particularly strong in quartz-like palettes (clear with white flakes) or amethyst (sheer purple with silver flakes).' },
            { n: 30, idea: 'Two-finish mix', desc: 'Alternating nails in matte and glossy finishes in the same or complementary colours. Interesting without being complicated.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#FECDD3] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="colour-pop">
        <h2 className="font-serif text-2xl font-bold mb-4">Colour pop short nails (31 to 40)</h2>
        <div className="space-y-3">
          {[
            { n: 31, idea: 'Cherry red', desc: 'Bright warm red on short nails. Classic and unexpectedly striking. Short nails in red have a retro, confident energy.' },
            { n: 32, idea: 'Bright coral', desc: 'A summer shade. Orange-leaning coral looks particularly good in summer light and photographs well.' },
            { n: 33, idea: 'Neon yellow', desc: 'Not for every client, but excellent for summer content. Clients with confidence in colour will love this.' },
            { n: 34, idea: 'Electric blue', desc: 'A clean, saturated blue. Short nails in a bold colour look intentional and fashion-forward.' },
            { n: 35, idea: 'Hot pink', desc: 'Bright, saturated pink, not the pale version. Short nails in hot pink have strong energy and create excellent Instagram content.' },
            { n: 36, idea: 'Emerald green', desc: 'Rich jewel-toned green. Works exceptionally well in autumn/winter. Add a gold chrome accent nail for a festive edge.' },
            { n: 37, idea: 'Burnt orange', desc: 'Warm, terracotta-adjacent orange. An autumn colour. Particularly flattering on warm and olive skin tones.' },
            { n: 38, idea: 'Lavender', desc: 'Soft purple for spring and summer. Clean and fresh, an easy suggestion for a client who is unsure about colour.' },
            { n: 39, idea: 'Navy blue', desc: 'Deep navy. A sophisticated alternative to black. Strong in autumn/winter.' },
            { n: 40, idea: 'Multicolour mix', desc: 'A different bold colour on each finger. Playful, expressive, and a conversation starter. Works best when colours are in the same saturation family so they feel cohesive.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#BFDBFE] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="occasion">
        <h2 className="font-serif text-2xl font-bold mb-4">Occasion & seasonal short nails (41 to 50)</h2>
        <div className="space-y-3">
          {[
            { n: 41, idea: 'Clean bridal', desc: 'Short, square or squoval, sheer pink or white. A good option for a bride who finds long nails impractical. Flawless application required.' },
            { n: 42, idea: 'Winter white', desc: 'Crisp white in winter. Feels snowy and fresh against darker winter wardrobes.' },
            { n: 43, idea: 'Christmas red with gold foil', desc: 'Classic red with a foil accent on one nail. Short nails in Christmas red look intentional and festive without feeling over the top.' },
            { n: 44, idea: 'Summer French', desc: 'The French manicure in a summer palette. Coral tip, peach base, or a reverse French with coloured base and nude tip.' },
            { n: 45, idea: 'Valentine\'s blush', desc: 'Soft blush pink with a minimal heart detail on one nail. Wearable for clients who don\'t want an overtly "Valentine\'s Day" look.' },
            { n: 46, idea: 'Halloween black', desc: 'Full black on short nails is more wearable than on long nails. Feels more editorial, less gothic. Add a subtle spider web accent if your client wants seasonal detail.' },
            { n: 47, idea: 'Spring mint', desc: 'Pale mint green. Fresh, clean, springlike. A strong short nail look because the pale colour doesn\'t shorten the visual length of the finger.' },
            { n: 48, idea: 'Autumn burgundy', desc: 'Deep burgundy. The classic autumn colour. Versatile on short nails and flattering on most skin tones.' },
            { n: 49, idea: 'Graduation nude glam', desc: 'Elegant nude with a single accent nail in rose gold chrome. Smart enough for a formal occasion, wearable everyday after.' },
            { n: 50, idea: 'New Year\'s glitter', desc: 'A sheer or nude base with a gold or silver micro-glitter overlay. Subtle enough to wear into January, special enough for New Year\'s Eve.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#E9D5FF] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="consultation">
        <h2 className="font-serif text-2xl font-bold mb-4">Client consultation tips for short nails</h2>
        <ArticleTable
          headers={['Client says', 'What to explore']}
          rows={[
            ['"Just natural looking"', 'Show examples of BIAB, sheer pink, and skin-tone nude: clarify whether they mean truly bare-looking or just understated'],
            ['"Short, just clean"', 'Establish shape preference: square, squoval, or rounded, and whether they want gel or polish only'],
            ['"Something for work"', 'Neutrals, sheer, or a muted colour. Short nails in workplace settings read professional.'],
            ['"I bite my nails"', 'BIAB or a structured base coat helps strengthen while looking natural. Focus on nail health alongside aesthetics.'],
          ]}
        />
        <ArticleTip>Short nail clients often do not realise how much the shape contributes to the final look. Spending 2 minutes on shape consultation, showing square vs squoval vs round on their hand, elevates the result and the client's appreciation of your expertise.</ArticleTip>
        <p className="text-gray-700 mt-4 leading-relaxed">For more designs to offer: <Link to="/blog/minimalist-nail-ideas" className="underline text-[#F52B8C]">minimalist nail ideas</Link> | <Link to="/blog/french-tip-nail-ideas" className="underline text-[#F52B8C]">French tip nail ideas</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which short nail services to put on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Short nail clients rarely want to scroll through design names. They want to know what the appointment is, how long it takes and what it costs. Build the menu around two base services and two add-ons, and let the 50 ideas above be the examples you show in photos.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Gel Manicure, Short Nails', 'Shape, cuticle work, one gel colour, glossy top coat', 'Ideas 1 to 6, 8, 9, 31 to 39, 42, 47 and 48'],
            ['BIAB Overlay, Natural Nails', 'Builder gel for strength in a clear or tinted shade', 'Ideas 4 and 7, and any colour applied over it'],
            ['Add-on: Finish', 'Matte, satin, chrome, cat eye, jelly, glitter or duochrome', 'Ideas 21 to 30'],
            ['Add-on: Minimal Nail Art', 'French line, accent nail or a small detail on each nail', 'Ideas 10 to 20, 40, 41 and 43 to 50'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Keep the names literal. "Gel Manicure, Short Nails" is what a client looks for, so that is what the service should be called. In the description, say that removal of a previous set is or is not included, because that changes the time you need.</p>
        <p className="text-gray-700 leading-relaxed">Present the add-ons at booking, not in the chair: a client who has already chosen "Add-on: Finish" arrives expecting the extra minutes and the extra cost. More on this in <Link to="/blog/how-to-upsell-nail-services" className="underline text-[#F52B8C]">how to upsell nail services</Link> and <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price short nail designs</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The risk with short nails is underpricing them because they look simple. Length is not what you charge for. You charge for your time, your product and your skill, and the sum works the same way as for any other set:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Time a full short gel manicure on a real client, including dry prep, cuticle work and cleanup, then multiply by the hourly amount you need.</li>
          <li><strong>Plus product cost.</strong> Base, builder gel if you use it, colour, top coat, and any powder, foil or magnetic gel.</li>
          <li><strong>Plus an add-on tier.</strong> A finish or a design adds minutes, so it adds to the price.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">Put your own figures into the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link> to get a base price. Then sort the designs into tiers:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Short nail examples', 'How to set the price']}
          rows={[
            ['Simple', 'A different top coat, or one small detail on one or two nails', 'Matte or satin finish, dot accent, tiny heart, star, foil fragments', 'The few extra minutes at your hourly target, plus the product'],
            ['Detailed', 'An effect or a design on all ten nails', 'Chrome, cat eye, fine French, negative space half moon, line art on every nail', 'Same method. Plan extra time for fine lines, a small nail leaves little room for correction'],
            ['Full set art', 'A different design or colour story on each nail', 'Micro florals on every nail, gemstone effect, multicolour mix with art', 'Book it as a longer slot and price the whole slot'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">If you already have a price list, compare it against this method one service at a time. You can see how other techs lay theirs out in <Link to="/blog/nail-tech-price-list-examples" className="underline text-[#F52B8C]">nail tech price list examples</Link>, and go deeper on art in <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell short nail services</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A short set sells on finish, and finish only shows in a close photo. Most of the selling happens before the client writes to you: she looks at the picture, the price and the duration, and decides.</p>
        <ArticleChecklist title="Before you publish your short nail services" items={[
          'Use a close-up of your own work for each service: cuticle line and shine visible, natural light.',
          'Show the price and the duration, and list each add-on with its own price.',
          'Decide your payment rule (deposit or full payment at booking) and apply it to every service.',
          'Write your cancellation terms where the client sees them before paying.',
          'Add a line on how often you recommend coming back, so the client can plan her next visit.',
        ]} />
        <p className="text-gray-700 mb-4 leading-relaxed">Nelsy gives you a booking page to place in your link in bio. Services appear with a photo, a price and a duration. The client pays a deposit or the full amount as she books and gets an email reminder 24 hours before the appointment. Read how <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits at booking</Link> work, or the complete guide to <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">deposits for nail techs</Link>.</p>
        <p className="text-gray-700 leading-relaxed">You can try Nelsy free for 14 days. After that it is $29.99/month, with 0% Nelsy commission on what your clients pay.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for short nails</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">If your feed only shows long extension sets, a client who wears her nails short will assume you do not want her booking. Show short work on purpose.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A prep-to-finish video of a short gel manicure: the cuticle work is the part clients cannot do themselves.</li>
          <li>The same hand in square, squoval and round, to help clients name the shape they want.</li>
          <li>A grow-out update on a BIAB client over several appointments, with her permission.</li>
          <li>One base colour shown with three finishes: glossy, matte and chrome.</li>
          <li>A macro shot of a single tiny detail, such as a dot, a heart or a micro French line.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Name the service in the caption exactly as it appears on your menu, and point to the link in your bio. For the formats that lead to appointments, see <Link to="/blog/nail-content-that-gets-bookings" className="underline text-[#F52B8C]">nail content that gets bookings, not just likes</Link>.</p>
      </section>
    </div>
  ),
});
export {};
