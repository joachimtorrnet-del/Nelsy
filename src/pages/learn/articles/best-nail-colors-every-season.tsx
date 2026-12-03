import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'best-nail-colors-every-season',
  title: 'Best Nail Colours for Every Season: What to Advise Clients',
  coverTitle: 'Colours for Every Season',
  seoTitle: 'Best Nail Colours for Every Season: What to Advise Clients',
  excerpt: 'A guide for nail techs: the best nail colours for every season, how to advise a client during a colour consultation and how to present colour choices on your booking page.',
  seoDescription: 'Best nail colours for every season, written for nail techs: spring to winter shades, how to advise clients on colour and present choices on your booking page.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['best nail colors every season', 'seasonal nail colors', 'nail colors by season', 'nail techs', 'seasonal nail colors for nail techs', 'nail colour consultation', 'nail tech service menu'],
  heroImage: 'linear-gradient(135deg, #FFF7ED 0%, #FEF3C7 100%)',
  heroImageAlt: 'Best nail colours for every season, a guide for nail techs',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The best nail colours for every season are pastels in spring, brights and warm nudes in summer, earthy deep shades in autumn and dark or icy tones in winter: use them as a shortlist to show your clients, not as a rule.",
    detail: "A seasonal palette makes the colour consultation faster. Prepare seven shades per season, swatch them on tips and offer three at a time. Colour alone does not change your price: finishes and art do, and they are priced as add-ons.",
    points: [
      { label: "At the consultation", text: "Ask about the occasion and any dress code, then show three swatched shades against the client's skin." },
      { label: "On your booking page", text: "List services, not colours. Say in the description that colour is chosen at the appointment, and add a limited seasonal set." },
      { label: "How to price", text: "Time booked x your hourly target, plus product cost. Add a tier only for finishes, French or nail art." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'How to use this guide as a nail tech' },
    { id: 'spring', label: 'Spring nail colours' },
    { id: 'summer', label: 'Summer nail colours' },
    { id: 'autumn', label: 'Autumn nail colours' },
    { id: 'winter', label: 'Winter nail colours' },
    { id: 'year-round', label: 'Year-round classics' },
    { id: 'consultation', label: 'How to advise a client on colour' },
    { id: 'menu', label: 'How to present colours on your booking page' },
    { id: 'pricing', label: 'How to price seasonal colour sets' },
    { id: 'selling', label: 'How to sell seasonal sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['nail-trends-2027', 'nail-colors-for-skin-undertone', 'luxury-nail-ideas', 'vacation-nail-ideas'],
  faq: [
    { q: 'Do seasonal nail colours really matter?', a: 'They are a guide, not a rule. A client can wear burgundy in July or a pastel pink in November if she loves it. Seasonal colour guides are useful as a shortlist for the client who cannot decide, and as a reason to refresh your swatches and your content four times a year.' },
    { q: 'What\'s the most versatile nail colour across all seasons?', a: 'Soft nude or skin-toned shades work in every season, as long as the nude is matched to the client\'s skin. A barely-pink nude in spring, a warmer nude in summer, a caramel nude in autumn and a cool greige in winter keep the same idea with a slight seasonal adjustment.' },
    { q: 'How many colours should a nail tech stock per season?', a: 'There is no required number. A practical approach is to keep your year-round classics permanently and add a small seasonal group of shades, such as the seven per season in this guide. Buy one bottle of each first and reorder only the shades your clients actually choose.' },
    { q: 'Should I list every colour on my booking page?', a: 'No. Clients book a service and a time slot, and choose the colour with you. List the service with its price and duration, say that colour is chosen at the appointment, and show your current palette in a photo or on Instagram.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this guide as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">"What colour should I get?" is a question you will hear again and again. This guide is written for you, the nail tech: it gives you seven shades per season, with a short reason for each that you can repeat to your client in the chair.</p>
        <p className="text-gray-700 leading-relaxed">After the four seasons and the year-round classics, the guide covers the business side: how to run a quick colour consultation, how to present colour choices on your booking page, how to price seasonal sets, how to sell them and what to post on Instagram.</p>
        <ArticleCallout variant="info" title="About the palettes">
          These palettes are an editorial selection based on colour conventions, not on sales or survey data. Your own clients and your own climate come first: note which shades get chosen and adjust your stock.
        </ArticleCallout>
      </section>

      <section id="spring">
        <h2 className="font-serif text-2xl font-bold mb-4">Spring nail colours</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Spring nails lean lighter and fresher after winter's deeper shades.</p>
        <ArticleTable
          headers={['Colour', 'Why it works']}
          rows={[
            ['Pastel pink', 'Fresh and soft: the shade that says spring straight away'],
            ['Mint green', 'Cool and crisp; feels new and modern'],
            ['Lilac / soft lavender', 'Romantic; a gentle step into colour for a client who usually wears nude'],
            ['Peach / apricot', 'Warm and soft; bridges winter nudes and summer brights'],
            ['Baby blue', 'Cool and playful; a spring classic'],
            ['Soft yellow', 'Cheerful; pairs well with spring florals'],
            ['Warm white / off-white', 'Clean and classic; works for the "clean girl" aesthetic'],
          ]}
        />
      </section>

      <section id="summer">
        <h2 className="font-serif text-2xl font-bold mb-4">Summer nail colours</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Summer is the season for brighter, bolder colour, or very clean nudes that complement tanned skin.</p>
        <ArticleTable
          headers={['Colour', 'Why it works']}
          rows={[
            ['Coral', 'A summer classic: warm orange-pink that flatters tan skin'],
            ['Bright red', 'Bold and timeless; works on hands and toes'],
            ['Neon pink', 'High-impact and playful: suited to holiday and festival sets'],
            ['Aqua / turquoise', 'Reminiscent of sea and sky: strongly seasonal'],
            ['Warm nude', 'Glows against tanned skin; low-maintenance and elegant'],
            ['Bright white', 'Clean and bold; contrasts strongly against warm skin'],
            ['Orange', 'From peach-orange to burnt orange: a summer statement'],
          ]}
        />
      </section>

      <section id="autumn">
        <h2 className="font-serif text-2xl font-bold mb-4">Autumn nail colours</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Autumn brings rich, complex colours that photograph well, which makes it a good season to refresh your portfolio.</p>
        <ArticleTable
          headers={['Colour', 'Why it works']}
          rows={[
            ['Burgundy / wine', 'The classic autumn shade: rich and easy to suggest'],
            ['Terracotta / burnt orange', 'Earthy and warm; clearly seasonal'],
            ['Chocolate brown', 'Understated elegance; a deep neutral for clients who avoid bright colour'],
            ['Forest / olive green', 'Moody and deep; an alternative to burgundy'],
            ['Mauve / dusty rose', 'Muted pink-purple that bridges the summer-autumn gap'],
            ['Rust', 'Warm red-orange that reads "autumn" immediately'],
            ['Caramel nude', 'The autumn neutral: warmer than summer nudes, softer than winter tones'],
          ]}
        />
      </section>

      <section id="winter">
        <h2 className="font-serif text-2xl font-bold mb-4">Winter nail colours</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Winter moves between deep, dramatic shades and clean, icy tones, plus festive glitter and chrome.</p>
        <ArticleTable
          headers={['Colour', 'Why it works']}
          rows={[
            ['Deep red / scarlet', 'Festive and sophisticated: the Christmas nail classic'],
            ['Navy blue', 'Dark and elegant; a winter alternative to black'],
            ['Deep plum / aubergine', 'Rich and moody; suits the darker months'],
            ['Black', 'Striking and graphic; strong for winter editorial looks'],
            ['Icy blue / silver', 'Cool and wintery; strong paired with chrome or shimmer finish'],
            ['Greige / taupe', 'The winter neutral: works with any winter wardrobe'],
            ['Dark forest green', 'Festive without being overtly Christmas: deep and refined'],
          ]}
        />
      </section>

      <section id="year-round">
        <h2 className="font-serif text-2xl font-bold mb-4">Year-round classics</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Some nail colours are not tied to a season. Keep these in stock all year:</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li><strong>Soft nude / skin-toned pink:</strong> Always wearable, once matched to the client's skin</li>
          <li><strong>Classic red:</strong> No season owns red. It works in July and in December</li>
          <li><strong>Clean white:</strong> A modern classic that works across all seasons</li>
          <li><strong>Soft pink:</strong> Never out of place; the shade shifts slightly each season</li>
          <li><strong>Clear / gloss:</strong> The glazed, glossy look works on any colour at any time</li>
        </ul>
      </section>

      <section id="consultation">
        <h2 className="font-serif text-2xl font-bold mb-4">How to advise a client on colour</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A colour consultation should take a couple of minutes, not eat into the appointment. The season gives you a starting shortlist; the client's answers narrow it down.</p>
        <ArticleChecklist title="A quick seasonal colour consultation" items={[
          'Ask what the nails are for: everyday, work with a dress code, a holiday, an event.',
          'Ask what she wore last time and whether she wants the same mood or a change.',
          'Offer three shades from the current season, not the whole wall: one safe, one seasonal, one bolder.',
          'Show swatches on tips or sticks and hold them against her skin, since a bottle does not show the real colour.',
          'Check the undertone if she hesitates between two similar shades.',
          'Write the chosen shade in your client notes, so you can suggest the next one at her following visit.',
        ]} />
        <p className="text-gray-700 leading-relaxed">If a client wants an out-of-season colour, do it. The palettes are there to help her decide, not to overrule her. For matching shades to skin, see <Link to="/blog/nail-colors-for-skin-undertone" className="underline text-[#F52B8C]">nail colours for each skin undertone</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">How to present colours on your booking page</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A booking page sells services and time slots, not bottles. Listing every shade makes the page long and out of date as soon as you change your stock. Present colour in three places instead:</p>
        <ArticleTable
          headers={['Where', 'What to write or show', 'Example']}
          rows={[
            ['Service description', 'That any colour from your range is included and chosen at the appointment', '"Gel Manicure, Any Colour. Colour chosen with you on the day."'],
            ['Service photo', 'Your own photo in a shade of the current season, changed four times a year', 'A burgundy set in autumn, a coral set in summer'],
            ['A limited seasonal set', 'One named set for a few weeks, with a fixed design, price and duration', '"Autumn Set: burgundy with a gold accent nail"'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Name the seasonal set with the season and the colour, so the client understands it at a glance. Remove it when the season ends. For how to structure the rest of your services, read <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price seasonal colour sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A seasonal colour is not a reason to charge more by itself: burgundy takes the same time as pink. Your price comes from the same method all year:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Time the full appointment, including the colour consultation and cleanup.</li>
          <li><strong>Plus product cost.</strong> Base, colour, top coat, and any powder, glitter or foil the seasonal set uses.</li>
          <li><strong>Plus a nail art add-on tier.</strong> Only when the set includes more than one plain colour.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">Check your numbers with the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link>. For seasonal sets, the tiers look like this:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Seasonal examples', 'How to set the price']}
          rows={[
            ['No add-on', 'One colour on every nail', 'Pastel pink in spring, burgundy in autumn', 'Your standard service price'],
            ['Simple', 'A finish over the colour, or one or two accent nails', 'Chrome over icy blue, a glitter accent nail at Christmas', 'The extra minutes at your hourly target, plus product'],
            ['Detailed', 'Several colours across the hand, a French or an ombré on every nail', 'A pastel set with one colour per nail, an autumn colour French', 'Same method. Plan extra time for each additional colour to apply and cure'],
            ['Full set art', 'Hand-painted seasonal art on most nails', 'Spring florals, festive designs', 'Block a longer appointment and price the whole slot'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Dark and neon shades can need an extra coat or more careful cleanup around the cuticle. If that adds time for you, include it in the slot you book. More in <Link to="/blog/how-to-price-nail-services-for-profit" className="underline text-[#F52B8C]">how to price nail services for profit</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell seasonal sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The change of season is a natural reason to contact your clients and to update what they see when they open your booking page.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>Swap your service photos when the season changes, using your own work.</li>
          <li>Publish your limited seasonal set with a photo, a price and a duration.</li>
          <li>Take a deposit at booking for the busy weeks of the season and for long art sets, with your cancellation terms next to it.</li>
          <li>Tell your existing clients that the new palette is in, using your client list.</li>
          <li>Keep your booking link in your Instagram bio so a seasonal post leads straight to a slot.</li>
        </ul>
        <p className="text-gray-700 mb-4 leading-relaxed">Nelsy puts your booking page in your link in bio. Every service shows a photo, a price and a duration, the client pays a deposit or the full amount when she books, and she receives an email reminder 24 hours before. Learn how <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits at booking</Link> work, or read <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">the nail tech deposit guide</Link>.</p>
        <p className="text-gray-700 leading-relaxed">The price is $29.99/month after a 14-day free trial, with 0% Nelsy commission.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram each season</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Four seasons give you four content moments a year without having to invent a theme.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A swatch reel of your new seasonal shades on tips, with each colour name on screen.</li>
          <li>A carousel: "seven colours to book this autumn", each slide a set you did.</li>
          <li>The same shade on two different skin tones, to help clients picture it on themselves.</li>
          <li>A poll in stories between two shades, then post the winner as a finished set.</li>
          <li>A story announcing your seasonal set and the weeks it is available, with your booking link.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Always end with where to book: the link in your bio. To plan these posts ahead, use the <Link to="/blog/nail-tech-content-calendar-30-day" className="underline text-[#F52B8C]">30-day content calendar for nail techs</Link>.</p>
      </section>
    </div>
  ),
});
export {};
