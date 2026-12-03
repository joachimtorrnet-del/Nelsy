import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTable, ArticleImage, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'french-tip-nail-ideas',
  title: '50 French Tip Nail Ideas for Nail Techs',
  coverTitle: '50 French Tip Ideas',
  seoTitle: "50 French Tip Nail Ideas for Nail Techs (Menu & Pricing Tips)",
  excerpt: "A guide for nail techs: 50 French tip nail ideas to offer your clients, plus which ones to put on your service menu, how to price them and how to get them booked.",
  seoDescription: "For nail techs: 50 French tip nail ideas to offer your clients, with tips on naming them on your menu, pricing each variation and taking deposits.",
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['french tip nail ideas', 'French manicure', 'nail inspo', 'nail designs', 'nail techs', 'nail tech service menu', 'nail art pricing', 'nail tech business'],
  heroImage: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
  heroImageAlt: '50 French tip nail ideas for nail techs',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The French tip nail ideas worth putting on your menu are the micro French for short nails, a coloured or chrome tip as a modern option, and a classic white smile line you can name as a bridal service.",
    detail: "Almost every French variation comes down to three choices: tip width, tip colour and finish. Use those three choices to name your services, and price each one from the time you book, your hourly target and your product cost.",
    points: [
      { label: "For your menu", text: "Name 3 or 4 French services (classic, micro, coloured or chrome, bridal), each with a photo, a price and a duration." },
      { label: "For your prices", text: "Time booked x your hourly target + product cost, then a nail art add-on tier: simple, detailed or full set art." },
      { label: "For your bookings", text: "Take a deposit at booking for bridal and long sets, and show your own French work on your booking page." },
    ],
  },
  toc: [
    { id: 'french-reinvented', label: 'The French manicure: reinvented' },
    { id: 'classic-refined', label: 'Classic & refined French (1–10)' },
    { id: 'coloured-tips', label: 'Coloured tip variations (11–20)' },
    { id: 'reverse-french', label: 'Reverse French & negative space (21–30)' },
    { id: 'textured-chrome', label: 'Textured & chrome French (31–40)' },
    { id: 'seasonal-occasion', label: 'Seasonal & occasion French (41–50)' },
    { id: 'execution-tips', label: 'Execution & consultation tips' },
    { id: 'menu-designs', label: 'Which French designs to put on your menu' },
    { id: 'pricing-method', label: 'How to price French tip designs' },
    { id: 'selling-deposits', label: 'How to sell them: deposits and photos' },
    { id: 'instagram-posts', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['almond-nail-ideas', 'short-nail-ideas', 'minimalist-nail-ideas'],
  faq: [
    { q: 'What\'s the easiest way to do a French manicure on a short nail?', a: 'On short nails, use a very thin white or coloured tip line: 1–2mm maximum. Thick French tips on short nails look artificial. Use nail tip guides/strips for a clean line, or a liner brush for precise hand-painting. On really short nails, a bare-look BIAB with no French line often reads better.' },
    { q: 'What\'s the difference between a French manicure and a French polish?', a: 'The terms are used interchangeably. "French manicure" typically refers to the overall nail look with a pale base and white tip; "French polish" sometimes refers specifically to the gel or polish technique used to achieve it. There\'s no industry-standard distinction.' },
    { q: 'How do I price coloured or modern French variations?', a: "Use a method rather than copying another tech's price list. Multiply the time you book for the set by your hourly target, add your product cost, then add a nail art tier: simple, detailed or full set art. A French line takes time on top of a single colour, so decide whether your classic French is its own service or a simple add-on, and say so clearly on your service menu. Variations with extra steps, such as chrome powder or an ombre fade, belong in a higher tier." },
    { q: 'Should French tips be an add-on or a separate service on my menu?', a: "Both work, as long as the client can see the choice before she books. A separate service (for example \"Gel Manicure with Classic French\") is the simplest to book and lets you set the right duration. An add-on suits techs who offer French on several base services, such as gel, BIAB and extensions. Whichever you choose, give it a photo, a price and a duration." },
    { q: 'Should I take a deposit for French tip sets?', a: "A deposit makes sense for any appointment that blocks a long slot or a date that is hard to refill, such as a bridal French, long extensions or a full set with chrome or hand-painted detail. Taking it at the moment of booking, on your booking page, means the client has committed before you hold the time." },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="french-reinvented">
        <h2 className="font-serif text-2xl font-bold mb-4">The French manicure: reinvented</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The traditional French manicure (pale pink base, white tip) spent years looking dated. Then it came back, completely reimagined. Coloured tips, reverse French, chrome tips, abstract interpretations, and micro French lines on squoval nails have collectively made "French" one of the broadest categories in nail inspo.</p>
        <p className="text-gray-700 leading-relaxed">For nail techs, understanding the full range of French variations means you can offer a version of this aesthetic to almost any client, regardless of whether they love "classic" or want something more contemporary. The 50 ideas below cover that full range.</p>
        <p className="text-gray-700 mt-4 leading-relaxed">This guide is written for you, the nail tech, not for clients collecting inspo. Each idea comes with a note on execution or on how to offer it. After the list you will find the business side: which French designs deserve their own line on your service menu, a method to price them, how to sell the longer sets with a deposit, and what to post on Instagram so the right clients book them.</p>
      </section>

      <section id="classic-refined">
        <h2 className="font-serif text-2xl font-bold mb-4">Classic & refined French (1–10)</h2>
        <ArticleImage src="photo-1612887390768-fb02affea7a6" alt="Soft pink minimal manicure, the kind of sheer base a classic French tip is painted over" />
        <div className="space-y-3">
          {[
            { n: 1, idea: 'Classic white tip on sheer pink', desc: 'The original. Execute it with precision: clean smile line, consistent tip width, high-shine topcoat. Perfect application of a classic is its own skill.' },
            { n: 2, idea: 'Micro French', desc: 'A very thin white tip. 1mm or less. Modern, minimal, and works on short nails where a full French tip would look thick.' },
            { n: 3, idea: 'Soft white on natural base', desc: 'A softer, more off-white tip on a truly natural-looking base. Less contrast than classic French: more subtle and wearable daily.' },
            { n: 4, idea: 'Nude-to-white ombre tip', desc: 'The French tip is faded in. No sharp smile line, instead a soft fade from nude to white at the free edge. Softer, more modern, requires sponge ombre technique.' },
            { n: 5, idea: 'French on almond', desc: 'Classic French on an almond shape. The tapered tip gives the French manicure a vintage glamour. A natural fit for a "wedding nails" service.' },
            { n: 6, idea: 'French on short square', desc: 'The contemporary "clean girl" French. Short square nails, very fine white tip, perfect cuticle work. All about precision over drama.' },
            { n: 7, idea: 'Double French line', desc: 'Two thin parallel tip lines. White and gold, or white and pink. Subtle variation on the classic that adds detail without complexity.' },
            { n: 8, idea: 'Sheer with glitter tip', desc: 'Replace the white tip with a strip of micro-glitter in the French line position. More glamorous than a standard French without being as bold as full glitter.' },
            { n: 9, idea: 'French with foil tip', desc: 'Gold or silver metallic foil applied in the tip position. Clean, luxurious, works on most shapes.' },
            { n: 10, idea: 'Natural French with cuticle detail', desc: 'Classic French paired with precision cuticle work and a neatening of the nail plate. The "no-design design": the polish is secondary to the nail care.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#FEF3C7] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="coloured-tips">
        <h2 className="font-serif text-2xl font-bold mb-4">Coloured tip variations (11–20)</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The French silhouette with a non-white tip is one of the most versatile nail categories, and it works in every season.</p>
        <ArticleImage src="photo-1772322586785-3a34772cbc61" alt="White nails with marbled purple and black tips" caption="Contrasting tips on a light base: the same idea as a coloured French, with a marble effect." />
        <div className="space-y-3">
          {[
            { n: 11, idea: 'Black French', desc: 'Black tip on a nude or sheer pink base. The "rock French." Edgier than classic, surprisingly wearable. Strong in autumn/winter.' },
            { n: 12, idea: 'Red French', desc: 'Cherry or warm red tip. Retro, glamorous, works especially well on almond and coffin shapes.' },
            { n: 13, idea: 'Blue French', desc: 'Cobalt or navy tip on a white or nude base. Summer-appropriate and fashion-forward.' },
            { n: 14, idea: 'Lavender French', desc: 'Soft purple tip on a milky white or nude base. A spring/summer option to add to your seasonal menu.' },
            { n: 15, idea: 'Metallic gold French', desc: 'Gold chrome or gold gel tip. Festive and glamorous. Works well at Christmas and New Year but also as a year-round "event nail."' },
            { n: 16, idea: 'Deep burgundy French', desc: 'A dark red-burgundy tip. Autumn classic. Particularly striking on almond or coffin shapes.' },
            { n: 17, idea: 'Forest green French', desc: 'Deep green tip on nude or cream base. Distinctive, autumn/winter appropriate, looks excellent on short square nails.' },
            { n: 18, idea: 'Pastel multicolour French', desc: 'A different pastel colour on each tip. Mint, lilac, baby pink, peach. Spring only. Great seasonal content.' },
            { n: 19, idea: 'Peach French', desc: 'Warm peachy tip. A softer alternative to orange for summer, and an easy one to suggest to clients who find coral too bright.' },
            { n: 20, idea: 'Gradient colour French', desc: 'The tip transitions between two colours (e.g. orange to pink, or purple to blue) within the tip itself. Advanced technique but beautiful result.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#FBCFE8] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="reverse-french">
        <h2 className="font-serif text-2xl font-bold mb-4">Reverse French & negative space (21–30)</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The reverse French inverts the traditional: colour at the base (lunula/cuticle area), clear or contrasting colour at the tip. Paired with negative space designs, these are the most editorial takes on the French tradition.</p>
        <div className="space-y-3">
          {[
            { n: 21, idea: 'Classic reverse French', desc: 'Colour applied at the cuticle half-moon, clear or nude at the tip. The most versatile reverse French: works in any colour.' },
            { n: 22, idea: 'Black reverse on nude', desc: 'Dramatic black half-moon at the base, nude nail. Graphic and editorial.' },
            { n: 23, idea: 'Gold reverse French', desc: 'Gold gel or chrome at the half-moon. Glamorous, slightly retro, very wearable for events.' },
            { n: 24, idea: 'Negative space centre', desc: 'Colour at both the base and tip, leaving a clear/natural stripe in the middle. Unusual and visually interesting.' },
            { n: 25, idea: 'Chrome reverse', desc: 'Chrome powder applied in the reverse French position at the cuticle. Strong contrast, modern.' },
            { n: 26, idea: 'Floating French', desc: 'The French line floats in the middle of the nail rather than at the tip. A white or coloured stripe in the nail centre with bare or clear gel above and below.' },
            { n: 27, idea: 'Double reverse', desc: 'Reverse French at the cuticle AND the standard French at the tip. Creating two lines of colour with nude in between. Graphic, layered.' },
            { n: 28, idea: 'Diagonal French', desc: 'The tip line is cut diagonally rather than in the traditional smile curve. Creates a geometric, asymmetric effect.' },
            { n: 29, idea: 'Abstract French', desc: 'Loose, imprecise French-inspired lines, not following the smile curve precisely, more painterly. For clients who want the French "vibe" without the traditional execution.' },
            { n: 30, idea: 'Minimalist one-nail French', desc: 'Only the ring finger has a French tip; the others are nude. The French becomes an accent rather than the whole set.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#C7D2FE] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="textured-chrome">
        <h2 className="font-serif text-2xl font-bold mb-4">Textured & chrome French (31–40)</h2>
        <ArticleImage src="photo-1770210257340-dc2b0f44642a" alt="Hand with a metallic gold manicure on almond nails" caption="Gold metallic finish, the shade used for gold chrome or foil French tips." />
        <div className="space-y-3">
          {[
            { n: 31, idea: 'Silver chrome tip', desc: 'Mirror silver chrome powder applied in the French tip position. Sharp, reflective, looks extraordinary in photographs.' },
            { n: 32, idea: 'Rose gold chrome French', desc: 'Rose gold chrome at the tip on a sheer pink or nude base. Bridal-adjacent and luxe.' },
            { n: 33, idea: 'Holographic French', desc: 'Holographic powder at the tip. Rainbow light effects as the hand moves. Statement without being loud.' },
            { n: 34, idea: 'Glitter French', desc: 'Fine glitter in the French tip position, either in gel or pressed glitter. The glitter French is a strong "event nails" offering.' },
            { n: 35, idea: 'Cat eye French', desc: 'Cat eye gel applied at the tip, creating the magnetic shifting effect only in the French position. Unusual and highly photographable.' },
            { n: 36, idea: 'Matte French', desc: 'Classic white tip with a matte topcoat overall. The contrast between the matte finish and the classic French silhouette feels fresh and modern.' },
            { n: 37, idea: 'Textured tip', desc: 'Fine sugar or sand texture at the French tip. Adding a tactile dimension to the classic silhouette.' },
            { n: 38, idea: 'Iridescent French', desc: 'A pearlescent or aurora finish at the tip. Shifts colour depending on the light. Subtle and ethereal.' },
            { n: 39, idea: 'Velvet French', desc: 'Velvet or flock texture at the tip with a smooth body. Unusual material contrast: strong portfolio content.' },
            { n: 40, idea: 'Chrome reverse French', desc: 'Mirror chrome at the base (reverse French) with a classic colour at the tip. Two techniques in one: for clients who love both.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#BBF7D0] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="seasonal-occasion">
        <h2 className="font-serif text-2xl font-bold mb-4">Seasonal & occasion French (41–50)</h2>
        <ArticleImage src="photo-1519014816548-bf5fe059798b" alt="Pink manicure with red heart and love-letter nail art" caption="Valentine's details like hearts pair well with a pink French base." />
        <div className="space-y-3">
          {[
            { n: 41, idea: 'Bridal French', desc: 'Classic or micro French on almond or squoval. Offer it as a named service with its own duration, and take a deposit to hold the date.' },
            { n: 42, idea: 'Christmas red French', desc: 'Classic French but red tip instead of white. Immediate Christmas energy. Pair with a gold foil accent nail.' },
            { n: 43, idea: 'New Year\'s glitter French', desc: 'Gold glitter or chrome tip for New Year\'s Eve. Add it to your menu in early December so clients can book ahead.' },
            { n: 44, idea: 'Valentine\'s pink French', desc: 'Pink tip or pink glitter French. Specifically market this in January as a Valentine\'s option.' },
            { n: 45, idea: 'Spring pastel French', desc: 'Soft pastel colour at the tip. Any pale colour from the spring palette. Market as a spring refresh in February/March.' },
            { n: 46, idea: 'Summer coral French', desc: 'Coral or warm orange tip for summer. Looks extraordinary in sunlight.' },
            { n: 47, idea: 'Autumn burgundy French', desc: 'Deep red-purple tip for autumn. Offer it as a seasonal colour with a defined campaign.' },
            { n: 48, idea: 'Winter navy French', desc: 'Dark navy tip on a nude or white base. Winter-appropriate, sophisticated, works for festive season to January.' },
            { n: 49, idea: 'Halloween French with details', desc: 'Black French with a small spider web or drip on the reverse side (underside of the tip). Subtle seasonal detail.' },
            { n: 50, idea: 'Birthday glitter French', desc: 'Client\'s favourite colour in the French position with a single glitter accent nail. Personalised, celebratory, great content post.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#FED7AA] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="execution-tips">
        <h2 className="font-serif text-2xl font-bold mb-4">Execution & consultation tips</h2>
        <ArticleCallout variant="tip" title="French smile line: the three common methods">
          (1) French tip guides/strips: peel-and-stick tape that creates a guide for the white. Most consistent for beginners. (2) Freehand brush: a flat or liner brush loaded with white gel, painted in a single stroke from sidewall to sidewall. Takes practice. (3) Sponge fade (for ombre French): a sponge loaded with white used to blend the tip colour. Each method produces a slightly different result: knowing all three makes you flexible.
        </ArticleCallout>
        <ArticleTable
          headers={['Client asks for', 'Clarify']}
          rows={[
            ['"Classic French"', 'Show both traditional wide-tip and micro French: clients\' definitions vary widely'],
            ['"Modern French"', 'Ask what\'s their inspo image: "modern" could mean coloured tips, reverse French, or chrome. Need a reference.'],
            ['"French but not too obvious"', 'Micro French or nude-to-white fade tip: both are subtle'],
            ['"French for my wedding"', 'Discuss nail shape alongside tip style. Bridal French on the wrong shape can date the photos.'],
          ]}
        />
        <h3 className="font-semibold text-lg mt-8 mb-3">Tip width by nail length</h3>
        <ArticleTable
          headers={['Nail length', 'Tip width that looks balanced', 'Best French styles']}
          rows={[
            ['Short natural nails', 'A very thin line, roughly 1 to 2 mm', 'Micro French, baby French, coloured micro tip'],
            ['Medium', 'About a quarter of the visible nail length', 'Classic white, coloured French, glitter French'],
            ['Long extensions', 'Up to a third of the nail length', 'Deep smile line, chrome French, double French, ombre French'],
          ]}
        />
        <ArticleChecklist title="Common French tip mistakes" items={[
          'Smile line too flat: the curve should follow the natural free edge, deeper on the sidewalls than in the centre.',
          'Uneven tip heights across the hand: check all ten nails side by side before curing the white.',
          'White too thick in one coat: build opacity with two thin layers so the line stays sharp and cures fully.',
          'Tip too wide on short nails: on short nails a thick tip makes the nail bed look shorter.',
          'Forgetting to cap the free edge: the tip is the part that chips first.',
        ]} />
        <p className="text-gray-700 mt-4 leading-relaxed">For shape ideas to pair with these: <Link to="/blog/almond-nail-ideas" className="underline text-[#F52B8C]">almond nail ideas</Link> | <Link to="/blog/short-nail-ideas" className="underline text-[#F52B8C]">short nail ideas</Link>.</p>
      </section>

      <section id="menu-designs">
        <h2 className="font-serif text-2xl font-bold mb-4">Which French designs to put on your service menu (and how to name them)</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Fifty ideas is a portfolio, not a menu. "French" means something different to every client, so the job of your menu is to turn that one word into a few clear choices. Use the three variables behind every French (tip width, tip colour and finish) to name them.</p>
        <ArticleChecklist title="A simple way to build the French part of your menu" items={[
          'Choose 3 or 4 French services you can repeat at a consistent standard, for example Classic French, Micro French, Coloured or Chrome French and Bridal French.',
          'Name each one by what the client sees: "Micro French" or "Chrome French" is easier to book than a creative name she has to decode.',
          'Put the base service first, then the look: "Gel Manicure, Classic French" or "BIAB Overlay, Micro French".',
          'Decide whether French is a separate service or an add-on, and apply the same rule across gel, BIAB and extensions.',
          'Add a photo, a price and a duration to each one so the client can choose without messaging you.',
          'Keep reverse, floating, abstract and textured French under nail art add-on tiers instead of creating one service per design.',
          'Add one seasonal French at a time (red in December, pastel in spring) and remove it when the season ends.',
        ]} />
        <p className="text-gray-700 leading-relaxed">For layout ideas, see these <Link to="/blog/nail-tech-price-list-examples" className="underline text-[#F52B8C]">nail tech price list examples</Link>.</p>
      </section>

      <section id="pricing-method">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price French tip designs</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">There is no single correct price for a French set: it depends on your costs, your area and your experience. What you can control is the method. Use the same calculation for every French on your menu.</p>
        <ArticleCallout variant="tip" title="The pricing method">
          Price = (time you book for the appointment x your hourly target) + product cost + nail art add-on tier. Your hourly target is what you need to earn per booked hour to cover your costs and pay yourself. If you have not set it yet, the <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link> works it out from your own numbers.
        </ArticleCallout>
        <p className="text-gray-700 mb-4 leading-relaxed">A smile line on ten nails takes time on top of a single colour, and a clean one takes skill. Describe each tier in words on your menu, then set its price from the extra time it adds at your hourly target.</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'French ideas that fit', 'How to set the price']}
          rows={[
            ['Simple', 'One tip line in a single colour, or French on one or two accent nails', 'Classic white tip, micro French, black or red French, one-nail French', 'Time the tip step on a practice set, then charge that time at your hourly target plus the product used'],
            ['Detailed', 'A tip with extra steps, or two techniques on every nail', 'Chrome or holographic tip, ombre fade, double French, cat eye French, gradient colour tip', 'Book a longer slot. Price the extra booked time at your hourly target and add the powders, foils or gels used'],
            ['Full set art', 'French combined with hand-painted or layered detail across all ten nails', 'Halloween French with details, abstract French, double reverse, bridal French with added art', 'Create a separate, longer service. Price the whole booked time at your hourly target, and ask for a reference photo before confirming'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Time yourself on each tier a few times before you fix the duration: your own timing is the only number that matters here. Plan extra time for long extensions, where a deeper smile line takes longer to balance across the hand. For more detail, read <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="selling-deposits">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell them: deposits and photos on your booking page</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A French sells when the client can see your version of it, understand the price and book it in one place. Two habits do most of the work.</p>
        <p className="text-gray-700 mb-4 leading-relaxed"><strong>Show a photo for every named French.</strong> Clients' definitions of "classic" and "modern" vary widely, so a photo of your own work does the consultation for you. Put it next to the price and duration, and the client arrives already knowing what she chose.</p>
        <p className="text-gray-700 mb-4 leading-relaxed"><strong>Take a deposit at booking for bridal and long sets.</strong> A bridal French holds a date you cannot easily refill, and a chrome or hand-painted French on long extensions blocks a large part of your day. A deposit taken at the moment of booking means the client has committed before you hold that time. State your deposit and cancellation terms in the service description so nothing is a surprise. Our guide to <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">taking deposits as a nail tech</Link> covers how much to ask and how to word it.</p>
        <ArticleCallout variant="success" title="How this works with Nelsy">
          With Nelsy, your booking page sits in your link in bio. Each service shows its photo, price and duration, and you can take a <Link to="/features/deposits" className="underline text-[#F52B8C]">deposit or full payment at booking</Link>. Your client gets an email reminder 24 hours before the appointment. Nelsy takes 0% commission: it is $29.99/month after a 14-day free trial.
        </ArticleCallout>
      </section>

      <section id="instagram-posts">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for French sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Post the French looks you want to be booked for, and name them the way your menu names them. If the caption says "Micro French" and your booking page says the same, the client knows exactly what to choose.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A close-up of each French service, with the service name in the caption and a line telling clients to book through the link in your bio</li>
          <li>A short video of the smile line being painted: it shows the precision clients are paying for</li>
          <li>Classic, micro and coloured French side by side, to help clients ask for the right one</li>
          <li>The same French on short, medium and long nails, so clients can picture it on their own length</li>
          <li>Your seasonal French when you add it to the menu, and a reminder when it is about to leave</li>
          <li>Bridal French posts a few months before wedding season, with a note on how far ahead to book</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">French tips are unforgiving on camera: glare and a bad angle hide a clean smile line. See <Link to="/blog/how-to-take-better-nail-photos" className="underline text-[#F52B8C]">how to take better nail photos with your phone</Link>, and for post ideas that lead to appointments, <Link to="/blog/nail-content-that-gets-bookings" className="underline text-[#F52B8C]">nail content that gets bookings</Link>.</p>
      </section>
    </div>
  ),
});
export {};
