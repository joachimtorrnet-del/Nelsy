import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'nail-colors-for-skin-undertone',
  title: 'Best Nail Colours for Skin Undertone: A Guide for Nail Techs',
  coverTitle: 'Colours for Every Undertone',
  seoTitle: 'Best Nail Colours for Skin Undertone: A Guide for Nail Techs',
  excerpt: 'A guide for nail techs: how to read a client\'s skin undertone, which nail colours to suggest for warm, cool and neutral undertones, and how to show colour choices on your booking page.',
  seoDescription: 'Best nail colours for skin undertone, for nail techs: shades to suggest for warm, cool and neutral clients, and how to run a quick colour consultation.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['nail colors for skin undertone', 'nail polish for skin tone', 'best nail colors skin undertone', 'nail techs', 'nail colour consultation', 'nail colors for clients', 'nail tech service menu'],
  heroImage: 'linear-gradient(135deg, #FFF0F6 0%, #FCE4F5 100%)',
  heroImageAlt: 'Best nail colours for skin undertone, a guide for nail techs',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The best nail colours for a client's skin undertone are warm shades (coral, terracotta, caramel nude) for warm undertones, blue-based shades (berry, lilac, navy) for cool undertones, and almost anything for neutral undertones.",
    detail: "Use undertone as a consultation tool, not a rule. Check the client's undertone in daylight, hold two or three swatches against her skin and let her choose. Matching colour is advice you give within the service: it is not a separate price.",
    points: [
      { label: "At the consultation", text: "Read the undertone, then compare a warm and a cool version of the shade she wants, on swatch tips against her skin." },
      { label: "On your booking page", text: "List services with photo, price and duration. Show your work on different skin tones so every client can picture the result." },
      { label: "How to price", text: "Time booked x your hourly target, plus product cost. A custom-mixed or layered nude is an add-on, because it takes extra time." },
    ],
  },
  toc: [
    { id: 'for-nail-techs', label: 'How to use this guide as a nail tech' },
    { id: 'what-is-undertone', label: 'What is skin undertone?' },
    { id: 'warm-undertone', label: 'Best nail colours for warm undertones' },
    { id: 'cool-undertone', label: 'Best nail colours for cool undertones' },
    { id: 'neutral-undertone', label: 'Best nail colours for neutral undertones' },
    { id: 'universally-flattering', label: 'Universally flattering shades' },
    { id: 'consultation', label: 'How to run an undertone colour consultation' },
    { id: 'menu', label: 'How to present colour choices on your booking page' },
    { id: 'pricing', label: 'How to price colour-matched sets' },
    { id: 'selling', label: 'How to sell colour-matched sets' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['best-nail-colors-every-season', 'nail-trends-2027', 'luxury-nail-ideas', 'bridal-nail-ideas'],
  faq: [
    { q: 'How do I find out a client\'s skin undertone?', a: 'Three quick checks, done in daylight: (1) Look at the veins on her inner wrist. Green or olive veins suggest a warm undertone; blue or purple veins suggest cool. (2) Ask how her skin reacts to sun. Warm undertones tend to tan easily; cool undertones tend to burn more easily. (3) Ask which jewellery she prefers on her skin: gold tends to flatter warm undertones; silver tends to flatter cool. If neither is clearly better, treat her as neutral. These are guides, so confirm with swatches.' },
    { q: 'Does skin depth (light, medium, deep) matter for nail colour?', a: 'Both undertone and depth matter. Undertone determines which hues flatter the client; depth affects how shades read: a nude that works on deep skin may look washed out on very fair skin. The undertone guide here applies across depths, but shades need adjusting to how light or dark the client\'s skin is.' },
    { q: 'What should a nail tech do when a client wants a colour that clashes with her undertone?', a: 'Do the colour she wants. You can offer an alternative once, for example the same red in a warmer or cooler version, and show both swatches against her skin. If she still prefers her first choice, that is the right colour for the appointment.' },
    { q: 'Should colour matching be a paid service?', a: 'A quick undertone check is part of a normal consultation and is included in the service. What can justify an add-on is extra work: mixing a custom nude, layering sheer shades to get the match, or testing several shades on the nail. Price that by the time it adds.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="for-nail-techs">
        <h2 className="font-serif text-2xl font-bold mb-4">How to use this guide as a nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">When a client says "I never know which nude suits me", undertone is your answer. This guide is written for you, the nail tech: it explains how to read a client's undertone and gives you a list of shades to suggest for warm, cool and neutral skin, with a reason you can say out loud for each.</p>
        <p className="text-gray-700 leading-relaxed">The last sections turn that knowledge into business: a step-by-step colour consultation, how to present colour choices on your booking page, how to price colour-matched sets, how to sell them and what to post on Instagram.</p>
      </section>

      <section id="what-is-undertone">
        <h2 className="font-serif text-2xl font-bold mb-4">What is skin undertone?</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Skin undertone is the subtle colour beneath the surface of the skin: warm (yellow, peachy, golden tones), cool (pink, red, bluish tones), or neutral (a mix of both). It does not change with tanning or seasons; it is the client's baseline hue.</p>
        <p className="text-gray-700 leading-relaxed">Undertone matters for nail colour because colours that share the client's undertone harmonise with her skin, while clashing undertones can make nails look jarring or hands look washed out.</p>
      </section>

      <section id="warm-undertone">
        <h2 className="font-serif text-2xl font-bold mb-4">Best nail colours for warm undertones</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Warm undertones: yellow, peachy, golden. For these clients, suggest warm nail shades with orange, yellow, or golden leanings.</p>
        <ArticleTable
          headers={['Shade', 'Why it flatters']}
          rows={[
            ['Coral', 'Orange-pink warmth enhances the golden glow of warm skin'],
            ['Terracotta / burnt orange', 'Earthy warm tones mirror the skin\'s warmth'],
            ['Caramel nude', 'Warm beige with yellow undertone reads as a natural skin tone'],
            ['Warm red', 'Orange-red rather than blue-red; harmonises with warm complexions'],
            ['Peach', 'Soft and skin-adjacent; glowing and flattering'],
            ['Gold / bronze chrome', 'Metallic warmth that matches rather than contrasts'],
            ['Warm burgundy', 'Deep earthy wine rather than cool berry'],
          ]}
        />
      </section>

      <section id="cool-undertone">
        <h2 className="font-serif text-2xl font-bold mb-4">Best nail colours for cool undertones</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Cool undertones: pink, red, blue. For these clients, suggest cool nail shades with blue, purple, or grey leanings.</p>
        <ArticleTable
          headers={['Shade', 'Why it flatters']}
          rows={[
            ['True red / blue-based red', 'A blue-red rather than orange-red; crisp and classic on cool skin'],
            ['Deep berry / plum', 'Purple-pinks that share the pink-blue of cool undertones'],
            ['Lavender / lilac', 'Cool pink-purple; soft and ethereal against fair cool skin'],
            ['Baby blue', 'Cool and harmonious against pink-blue undertoned skin'],
            ['Dusty rose / muted pink', 'Pink with a cool grey or lilac base rather than a warm peachy base'],
            ['Navy', 'Deep blue that suits the cool depth of pink-based undertones'],
            ['Silver chrome', 'Cooler metallic that enhances rather than clashes'],
          ]}
        />
      </section>

      <section id="neutral-undertone">
        <h2 className="font-serif text-2xl font-bold mb-4">Best nail colours for neutral undertones</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Neutral undertones: a mix of warm and cool, or neither dominant. This is the most flexible undertone: most colours work, including shades that clash on warmer or cooler skin.</p>
        <ArticleTable
          headers={['Shade', 'Notes']}
          rows={[
            ['Warm nudes and cool nudes', 'Both work: let the client pick based on the season or an outfit'],
            ['Mauve / greige', 'A shade that sits between warm and cool; a natural fit for neutral undertones'],
            ['Classic red', 'Neutral reds work particularly well, neither orange nor blue leaning'],
            ['Soft pink', 'Most pinks flatter neutral undertones'],
            ['Most earth tones', 'Brown, khaki, caramel: all work well'],
          ]}
        />
      </section>

      <section id="universally-flattering">
        <h2 className="font-serif text-2xl font-bold mb-4">Universally flattering shades</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A handful of nail colours are safe suggestions across most undertones and depths. Keep them in your range for the client who does not want a consultation:</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li><strong>Chocolate brown:</strong> Neutral brown with slight warmth sits well on warm, cool and neutral skin</li>
          <li><strong>Classic red:</strong> A true mid-red (not too orange, not too blue) is the easiest red to suggest</li>
          <li><strong>Soft white:</strong> Clean but not stark; works well across skin tones</li>
          <li><strong>Sheer/glazed finish:</strong> A high-shine sheer layer enhances any undertone rather than fighting it</li>
        </ul>
        <ArticleCallout variant="info" title="Nudes are not universal">
          The idea of a "universal nude" is a myth. A nude that works on one skin tone can look ashy, washed out, or orange on another. Match nudes to the client's undertone carefully, and expect to test a few shades before you find the right one.
        </ArticleCallout>
      </section>

      <section id="consultation">
        <h2 className="font-serif text-2xl font-bold mb-4">How to run an undertone colour consultation</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A client does not need the theory of undertones. She needs you to hold up two shades and say which one suits her and why. Here is a routine you can do at the start of the appointment.</p>
        <ArticleChecklist title="Undertone consultation, step by step" items={[
          'Look at the client\'s hands in daylight or under a neutral lamp, since warm bulbs distort skin colour.',
          'Check the inner wrist veins and ask which jewellery she wears, gold or silver.',
          'Ask which colour she had in mind before you suggest anything.',
          'Take the shade she wants in a warm version and a cool version, on swatch tips, and hold both against her fingers.',
          'Say what you see in plain words: "this one makes your skin look brighter, this one greys it".',
          'Let her decide, then note her undertone and the chosen shade in your client notes for next time.',
        ]} />
        <p className="text-gray-700 leading-relaxed">Swatch tips matter more than anything else here. Paint your whole range on clear tips, label them, and sort your nudes from cool to warm so you can pull the right three quickly. For shortlists by time of year, see <Link to="/blog/best-nail-colors-every-season" className="underline text-[#F52B8C]">the best nail colours for every season</Link>.</p>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">How to present colour choices on your booking page</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">A client cannot pick her exact shade from a phone screen, and you should not ask her to. On your booking page, the aim is to reassure her that you will find her colour, and to let her book the right service.</p>
        <ArticleTable
          headers={['Element', 'What to do', 'Example wording']}
          rows={[
            ['Service name', 'Name the service, not the shade', '"Builder Gel Overlay, Nude or Colour"'],
            ['Service description', 'Say that colour matching is part of the appointment', '"We choose your shade together, matched to your skin tone."'],
            ['Service photos', 'Use your own sets on different skin tones and undertones', 'A caramel nude on warm skin, a rose nude on cool skin'],
            ['Optional add-on', 'List custom work separately, with its own price and duration', '"Custom Nude Blend"'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Avoid shade charts with dozens of colour names. They go out of date when you restock and they push the decision onto the client. To build the rest of your services, read <Link to="/blog/how-to-create-nail-service-menu" className="underline text-[#F52B8C]">how to create a nail service menu</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price colour-matched sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Colour advice is part of the service, not a line on the bill. What you charge for is the time and the product, calculated the usual way:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Include the few minutes of consultation in the slot you block, so it is paid time.</li>
          <li><strong>Plus product cost.</strong> Base, colour, top coat, plus any extra shades used to build the match.</li>
          <li><strong>Plus a nail art add-on tier.</strong> For finishes, French tips and art applied over the matched colour.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">Work it out with the free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link>. For colour-matched work, the tiers can be described like this:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Undertone examples', 'How to set the price']}
          rows={[
            ['No add-on', 'One shade from your range, chosen at consultation', 'A caramel nude for a warm client, a berry for a cool client', 'Your standard service price, consultation time included'],
            ['Simple', 'A finish or accent chosen to suit the undertone', 'Gold chrome on warm skin, silver chrome on cool skin', 'The extra minutes at your hourly target, plus the powder'],
            ['Detailed', 'A custom nude: mixed or layered sheer shades, tested on the nail', 'Two sheer nudes layered to match a client between warm and neutral', 'Same method. Plan extra time for testing and for the additional coats'],
            ['Full set art', 'Art over a matched base on most nails', 'A matched nude with a French or hand-painted detail on every nail', 'Block a longer appointment and price the whole slot'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">If you find yourself mixing nudes often, time it and publish it as its own add-on instead of absorbing the minutes. More on the method in <Link to="/blog/how-to-price-nail-services-for-profit" className="underline text-[#F52B8C]">how to price nail services for profit</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell colour-matched sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">"I will find your nude" is a clear promise, and it is one a client can see in photos before she books. Make it visible everywhere she meets you.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>Put photos of your work on a range of skin tones on your services, not a single hand model.</li>
          <li>Mention colour matching in the description of your nude and builder gel services.</li>
          <li>Show the price and the duration of each service and of the custom nude add-on.</li>
          <li>Take a deposit at booking for long appointments, with your cancellation terms written beside it.</li>
          <li>Keep each client's undertone and shade in your notes, so rebooking the same colour is easy.</li>
        </ul>
        <p className="text-gray-700 mb-4 leading-relaxed">With Nelsy, you get a booking page for your link in bio where each service has a photo, a price and a duration. Clients pay a deposit or the full amount at booking and get an email reminder 24 hours before. See <Link to="/features/deposits" className="underline text-[#F52B8C]">how deposits at booking work</Link> and the guide to <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">taking deposits as a nail tech</Link>.</p>
        <p className="text-gray-700 leading-relaxed">It costs $29.99/month, with a 14-day free trial and 0% Nelsy commission on your bookings.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for colour-matched nails</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Undertone content works because it answers a question the viewer has about herself. Teach a little, then show that you do it in the chair.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A side-by-side: the same client's hand with a warm nude swatch and a cool nude swatch, and which one you chose.</li>
          <li>A short reel on the wrist vein and jewellery checks, filmed on a real client with her permission.</li>
          <li>A carousel of three nudes on three skin tones, with the service name in the caption.</li>
          <li>Your swatch tips sorted from cool to warm, in one overhead shot.</li>
          <li>A story inviting followers to book a set with a colour match, with your booking link.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">Give one next step in every caption: book through the link in your bio. For getting the colours true on camera, read <Link to="/blog/how-to-take-better-nail-photos" className="underline text-[#F52B8C]">how to take better nail photos</Link>.</p>
      </section>
    </div>
  ),
});
export {};
