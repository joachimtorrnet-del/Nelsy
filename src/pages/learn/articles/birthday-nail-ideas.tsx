import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTip, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'birthday-nail-ideas',
  title: '40 Birthday Nail Ideas to Offer Your Clients (Pricing and Deposits)',
  coverTitle: '40 Birthday Nail Ideas',
  seoTitle: '40 Birthday Nail Ideas to Offer Clients (Pricing and Deposits)',
  excerpt: 'A guide for nail techs: 40 birthday nail ideas to offer your clients across every style and nail length, plus how to price birthday sets, handle group bookings and take deposits.',
  seoDescription: '40 birthday nail ideas for nail techs to offer clients: glam, fun, minimal and bold sets, with how to price them, take deposits and book birthday groups.',
  category: 'nail-inspo',
  audience: ['pros'],
  craft: 'nails',
  tags: ['birthday nail ideas', 'birthday nails', 'nail inspo', 'occasion nails', 'nail techs', 'birthday nail ideas for nail techs', 'occasion nail pricing', 'nail group bookings', 'nail tech deposits'],
  heroImage: 'linear-gradient(135deg, #FFF0F9 0%, #F0ABFC 100%)',
  heroImageAlt: '40 birthday nail ideas for nail techs to offer their clients',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  updatedAt: '2026-12-03',
  publishedAt: '2026-10-21',
  tldr: {
    answer: "The birthday nail ideas worth offering your clients fall into four styles (glam, playful, minimal and bold colour): put one birthday set per style on your menu and book each one with a deposit.",
    detail: "A birthday is a dated appointment: the client needs the set done a few days before, and often wants friends done too. Price the set from your time and product, agree the design in advance for detailed art, and ask every guest in a group to book and pay her own deposit.",
    points: [
      { label: "What to put on your menu", text: "A Birthday Glam set, a Birthday Art set and a quieter Birthday Minimal set, each with a photo, a price and a duration." },
      { label: "How to price them", text: "Time booked x your hourly target, plus product cost, plus a simple, detailed or full set art add-on." },
      { label: "How to sell them", text: "Deposit at booking, a design check before detailed sets, and one slot per guest for group bookings." },
    ],
  },
  toc: [
    { id: 'birthday-bookings', label: 'Why birthday nails are a booking opportunity' },
    { id: 'glam-celebratory', label: 'Glam & celebratory birthday nails (1 to 10)' },
    { id: 'fun-playful', label: 'Fun & playful birthday nails (11 to 20)' },
    { id: 'minimal-elegant', label: 'Minimal & elegant birthday nails (21 to 30)' },
    { id: 'colourful-bold', label: 'Colourful & bold birthday nails (31 to 40)' },
    { id: 'menu', label: 'Which birthday designs to put on your menu' },
    { id: 'pricing', label: 'How to price birthday nail sets' },
    { id: 'trials-groups', label: 'Design checks, group bookings and deposits' },
    { id: 'selling', label: 'How to sell birthday sets' },
    { id: 'marketing-birthday', label: 'Marketing birthday nail appointments' },
    { id: 'instagram', label: 'What to post on Instagram' },
  ],
  relatedSlugs: ['almond-nail-ideas', 'short-nail-ideas', 'french-tip-nail-ideas', 'how-to-get-more-nail-client-rebookings'],
  faq: [
    { q: 'Should I offer a birthday discount on nails?', a: 'You don\'t need to. If you want a birthday benefit, make it about value rather than a price reduction: a complimentary nail art add-on, or a birthday design at no extra charge for returning clients, gives the client a reason to book her birthday set with you without teaching her to wait for discounts. Work out what the benefit costs you in time before you offer it.' },
    { q: 'How do I find out clients\' birthdays?', a: 'Ask at the appointment or in your intake process: "Do you have any upcoming occasions we should know about?" Some booking platforms allow custom intake questions. Alternatively, add a line to your booking confirmation: "Got a birthday coming up? We have special birthday nail sets available." Keep the date in your notes next to your client list so you can message her the month before.' },
    { q: 'What nail length is best for birthday nails?', a: 'The client\'s preference is the priority, but if she is undecided, suggest her usual length with a special design or finish rather than suddenly going longer for a birthday. Long extensions on a client who is not used to them often cause practical problems by the following week.' },
    { q: 'How do I handle a birthday group booking as a solo nail tech?', a: 'Treat it as several appointments in a row, not one. Decide how many sets you can complete well in the time available, offer the group a short menu of two or three sets so the durations are known, and ask each guest to book her own slot and pay her own deposit. Add a break to the plan so a late arrival does not push every appointment back.' },
    { q: 'Should I take a deposit for birthday nails?', a: 'Yes, for the same reason as any dated appointment: the client needs that slot, and so does someone else if she cancels late. A deposit at booking confirms her commitment and covers part of your time. For groups, take one deposit per guest so one cancellation does not put the whole booking in doubt.' },
  ],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="birthday-bookings">
        <h2 className="font-serif text-2xl font-bold mb-4">Why birthday nails are a repeating booking opportunity</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Every client has a birthday every year. If you know when it is, you have a predictable booking opportunity 12 months into the future. A birthday set is also something clients like to show off, so it is a natural moment to ask them to tag you when they post it.</p>
        <p className="text-gray-700 mb-4 leading-relaxed">This guide is written for you, the nail tech. The 40 ideas below are organised by aesthetic rather than design technique, so you can find the right match for any client personality, from understated elegant to full celebration mode.</p>
        <p className="text-gray-700 leading-relaxed">After the ideas, you will find the business side: which birthday sets to put on your menu, a method to price them, how to handle design checks, group bookings and deposits, and what to post to get booked for them.</p>
        <ArticleCallout variant="info" title="Capture birthday bookings in advance">
          When a client books her birthday nails, ask: "When is your birthday this year?" and note it down. Set yourself a reminder for 4 to 5 weeks before to send a message: "Your birthday is coming up: shall we book your birthday nails?"
        </ArticleCallout>
      </section>

      <section id="glam-celebratory">
        <h2 className="font-serif text-2xl font-bold mb-4">Glam & celebratory birthday nails (1 to 10)</h2>
        <div className="space-y-3">
          {[
            { n: 1, idea: 'Full gold chrome', desc: 'All nails in gold mirror chrome. High-impact, for clients who want the full birthday moment.' },
            { n: 2, idea: 'Champagne shimmer', desc: 'Warm gold shimmer gel. More restrained than mirror chrome but still celebratory. Works for clients who want glam without being over the top.' },
            { n: 3, idea: 'Rose gold chrome almond', desc: 'Long almond shape in rose gold chrome. Bridal-adjacent but more celebratory in energy. Easy to suggest to a client who wants shine but not glitter.' },
            { n: 4, idea: 'Glitter ombre', desc: 'Gradient from solid colour at the base to heavy glitter at the tip. Can be tailored to the client\'s favourite colour.' },
            { n: 5, idea: 'Silver holographic', desc: 'Holographic chrome that shifts between rainbow colours. Made to be seen under party lights.' },
            { n: 6, idea: 'Deep red glam', desc: 'Rich, deep red with a high-shine topcoat. The "classic birthday red," for clients who don\'t want sparkle but want occasion energy.' },
            { n: 7, idea: 'Sparkle tips', desc: 'Nude base with chunky glitter or micro-glitter at the tips. Understated during the day, dramatic under event lighting.' },
            { n: 8, idea: 'Multi-chrome', desc: 'Aurora chrome that shifts between pink, purple, and gold. Maximum iridescence, maximum celebration.' },
            { n: 9, idea: 'Hot pink shimmer', desc: 'Bold hot pink with a shimmer or metallic finish. High energy and celebratory, a quick set to offer when the client wants colour and shine in one.' },
            { n: 10, idea: 'Birthday glitter mix', desc: 'Each nail a different glitter or shimmer. Coordinated in a palette but each slightly different. Maximalist in the best way.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#F0ABFC] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="fun-playful">
        <h2 className="font-serif text-2xl font-bold mb-4">Fun & playful birthday nails (11 to 20)</h2>
        <div className="space-y-3">
          {[
            { n: 11, idea: 'Confetti nail art', desc: 'Small confetti dots scattered across one or all nails. Celebratory without being heavy.' },
            { n: 12, idea: '"Happy Birthday" text nail', desc: 'Tiny "HBD" or "Birthday Girl" lettered on the accent nail. A detail that takes skill and that clients remember.' },
            { n: 13, idea: 'Birthday cake nail', desc: 'A small birthday cake with candles on the accent nail. Charming, clearly for the occasion, good content for your page.' },
            { n: 14, idea: 'Sprinkle design', desc: 'Colourful sprinkle shapes across one or all nails on a pastel or white base. Fun, dessert-coded, appeals to clients with a playful style.' },
            { n: 15, idea: 'Star burst', desc: 'Radial star pattern on the ring finger in gold or silver on a deep base. Firework energy.' },
            { n: 16, idea: 'Balloon nail art', desc: 'Small illustrated balloons (outlines or filled shapes) on a nude or white base. Birthday-specific and easy to recognise in a photo.' },
            { n: 17, idea: 'Bow detail', desc: 'A ribbon bow on the accent nail, either painted or 3D gel bow. Suits clients who like the coquette aesthetic.' },
            { n: 18, idea: 'Multicolour polka dots', desc: 'Coloured dots in a mixed palette on a white base. Cheerful and playful, for clients who want fun over sophistication.' },
            { n: 19, idea: 'Pearl detail', desc: 'Small flat-back pearl gems applied to a neutral base. Elegant but with a "celebration" feeling that works for birthday and bridal.' },
            { n: 20, idea: 'Holographic confetti foil', desc: 'Holographic foil flakes scattered across a clear or sheer base. Catches every light differently: party energy in a very wearable format.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#FDE68A] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="minimal-elegant">
        <h2 className="font-serif text-2xl font-bold mb-4">Minimal & elegant birthday nails (21 to 30)</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Not every client wants glitter and balloons for her birthday. These options are for clients who prefer understated celebration.</p>
        <div className="space-y-3">
          {[
            { n: 21, idea: 'Perfect nude + single gold line', desc: 'Skin-tone nude with one fine gold line on each nail. The most understated way to mark an occasion.' },
            { n: 22, idea: 'Glazed birthday nails', desc: 'Sheer pink with white chrome wash. The "glazed donut" as a birthday set. Sophisticated, wearable, flattering.' },
            { n: 23, idea: 'Champagne satin', desc: 'Warm champagne-coloured gel in a satin finish. Celebratory in colour without being sparkly.' },
            { n: 24, idea: 'Cream with micro gold detail', desc: 'Off-white gel with one micro gold detail per nail, either a dot, star, or tiny foil fragment.' },
            { n: 25, idea: 'Classic French + birthday colour accent', desc: 'Classic French with a single nail in the client\'s favourite colour. Elegant structure with a birthday personalisation.' },
            { n: 26, idea: 'Rose gold chrome accent', desc: 'Nude set with one rose gold chrome accent nail. Understated celebration: works year-round.' },
            { n: 27, idea: 'Pearl white chrome', desc: 'Soft pearlescent chrome on all nails. Bridal-level luxury for a birthday event.' },
            { n: 28, idea: 'Navy with gold foil', desc: 'Deep navy with small gold foil pieces on each nail. Dramatic but polished.' },
            { n: 29, idea: 'Mauve satin', desc: 'Dusty mauve in a satin finish. An elegant birthday option for clients who want something slightly special but wearable beyond the day itself.' },
            { n: 30, idea: 'Monochrome black and gold', desc: 'Black base with a gold chrome accent nail. The understated glamour birthday set.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#E7E5E4] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="colourful-bold">
        <h2 className="font-serif text-2xl font-bold mb-4">Colourful & bold birthday nails (31 to 40)</h2>
        <div className="space-y-3">
          {[
            { n: 31, idea: 'Client\'s favourite colour, maximised', desc: 'Ask the client her favourite colour and build a full set around it. A birthday is the occasion to commit to a colour she\'d usually tone down.' },
            { n: 32, idea: 'Rainbow skittles', desc: 'Each nail a different colour of the rainbow. Maximum colour energy: a birthday party on ten nails.' },
            { n: 33, idea: 'Hot pink everything', desc: 'Bold, saturated pink on every nail. Simple, strong, and quick for you to apply.' },
            { n: 34, idea: 'Barbie pink chrome', desc: 'Hot pink with a chrome powder overlay. Intense, shiny, celebratory.' },
            { n: 35, idea: 'Cobalt blue birthday', desc: 'Bold cobalt blue as a birthday colour for clients who want to stand out. Unusual and striking.' },
            { n: 36, idea: 'Colour explosion ombre', desc: 'Multiple vivid colours blended into a full-nail ombre. Each nail a different section of the spectrum.' },
            { n: 37, idea: 'Electric purple', desc: 'Vivid, saturated purple on short or long nails. Works for a wide range of clients.' },
            { n: 38, idea: 'Coral meets gold', desc: 'Warm coral base with a gold shimmer overlay or accent. Summer birthday energy, and a set that photographs well for your page.' },
            { n: 39, idea: 'Teal with silver chrome accent', desc: 'Deep teal body with silver chrome on the ring finger. Unexpected, beautiful, works as a birthday or event set.' },
            { n: 40, idea: 'Personalised palette', desc: 'Design a set in colours that mean something to the client. Team colours, favourite colour combo, aesthetic she\'s known for. The most personal birthday nail option.' },
          ].map(({ n, idea, desc }) => (
            <div key={n} className="border-l-4 border-[#A5F3FC] pl-4">
              <p className="font-semibold">{n}. {idea}</p>
              <p className="text-gray-600 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="menu">
        <h2 className="font-serif text-2xl font-bold mb-4">Which birthday designs to put on your menu</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">You do not need 40 birthday services. You need a few clear ones that a client can find when she searches your booking page for "birthday", each with a duration you can rely on.</p>
        <ArticleTable
          headers={['Menu name (example)', 'What it includes', 'Ideas from this list']}
          rows={[
            ['Birthday Colour Set', 'Your usual service in a bold or favourite colour, one colour or skittles', 'Ideas 6, 31 to 33, 35 and 37'],
            ['Birthday Glam Set', 'A chrome, shimmer or glitter finish across the set', 'Ideas 1 to 5, 7 to 10, 27, 34 and 38'],
            ['Birthday Minimal Set', 'A neutral base with one fine gold, foil or chrome detail', 'Ideas 21 to 26 and 28 to 30'],
            ['Birthday Art Set', 'Hand-painted or 3D birthday art on accent nails or on the full set', 'Ideas 11 to 20, 36, 39 and 40'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Put the word "Birthday" at the start of each name. It tells the client the service exists, and it tells you the date matters when you see the booking. In the description, say what she can choose (colour, accent nail, lettering) and what is included in the length.</p>
        <p className="text-gray-700 leading-relaxed">Unlike a seasonal menu, birthday sets can stay on your page all year. If you want to sell a set and an extra together, for example a birthday set with a pedicure, see <Link to="/blog/how-to-create-nail-service-packages" className="underline text-[#F52B8C]">how to create nail service packages</Link>.</p>
      </section>

      <section id="pricing">
        <h2 className="font-serif text-2xl font-bold mb-4">How to price birthday nail sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">An occasion does not change how you calculate a price. It changes how much art the client asks for, and that is what you charge for. Use the same three parts every time:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Time booked x your hourly target.</strong> Time one birthday set of each type from prep to top coat, with cleanup, and block that time.</li>
          <li><strong>Plus product cost.</strong> Base, colour, chrome powder, glitter, foil, pearls, 3D gel.</li>
          <li><strong>Plus a nail art add-on tier.</strong> Lettering, cakes and balloons are slow, precise work, so they sit above a plain finish.</li>
        </ol>
        <p className="text-gray-700 mb-4 leading-relaxed">The free <Link to="/tools/nail-tech-pricing-calculator" className="underline text-[#F52B8C]">nail tech pricing calculator</Link> gives you the base figure. Then pick the tier that matches the request:</p>
        <ArticleTable
          headers={['Add-on tier', 'What it covers', 'Birthday examples', 'How to set the price']}
          rows={[
            ['Simple', 'One finish across the set, or a small detail on one or two nails', 'Sparkle tips, a single gold line, one chrome accent nail, pearl detail', 'The extra minutes at your hourly target, plus the product'],
            ['Detailed', 'An effect on every nail, or hand-painted art on accent nails', 'Glitter ombre, confetti, "HBD" lettering, a birthday cake accent, a 3D bow', 'Same method. Plan extra time for lettering, it is the part that gets redone'],
            ['Full set art', 'Custom or mixed art on most nails', 'Birthday glitter mix, colour explosion ombre, a personalised palette with art', 'A longer appointment priced as one slot, agreed with the client beforehand'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">If you give a birthday gift, such as a free accent nail, choose it from the simple tier so you know what it costs you. For the logic behind the tiers, read <Link to="/blog/how-to-price-nail-art-add-ons" className="underline text-[#F52B8C]">how to price nail art add-ons</Link>.</p>
      </section>

      <section id="trials-groups">
        <h2 className="font-serif text-2xl font-bold mb-4">Design checks, group bookings and deposits</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Birthday appointments have a deadline, and they often arrive with friends attached. Three habits keep them under control.</p>
        <h3 className="font-serif text-xl font-bold mb-3">A design check before detailed sets</h3>
        <p className="text-gray-700 mb-4 leading-relaxed">A full trial is rarely needed for a birthday, but a custom set should not be improvised on the day. Ask for the inspo photo when the client books, confirm the tier and the duration by message, and for a milestone birthday with complex art, offer a short paid trial appointment where you paint one or two nails. If the client is new to you and wants extensions, a first set a few weeks earlier works as the trial.</p>
        <h3 className="font-serif text-xl font-bold mb-3">Group bookings</h3>
        <p className="text-gray-700 mb-4 leading-relaxed">A birthday group is several appointments back to back. Before you say yes, check that you can finish every set at your normal standard in the time you have.</p>
        <ArticleChecklist title="Before you accept a birthday group" items={[
          'Fix the maximum number of guests you can do in one day and do not go above it.',
          'Offer the group two or three sets to choose from, so every duration is known in advance.',
          'Ask each guest to book her own slot, with her own name and contact details.',
          'Take a deposit from each guest, not one payment from the organiser.',
          'Schedule the birthday client first or last, as she prefers, and add a break in the middle.',
          'Send the group your lateness and cancellation terms in writing.',
        ]} />
        <h3 className="font-serif text-xl font-bold mb-3">Deposits</h3>
        <p className="text-gray-700 leading-relaxed">A birthday slot is booked for a date that cannot move, which makes a late cancellation costly for you. Take a deposit when the client books and put your terms where she can read them first. For how to choose the amount, see <Link to="/blog/how-much-deposit-should-nail-tech-charge" className="underline text-[#F52B8C]">how much deposit a nail tech should charge</Link>.</p>
      </section>

      <section id="selling">
        <h2 className="font-serif text-2xl font-bold mb-4">How to sell birthday sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The client planning her birthday is already decided: she wants her nails done and she has a date. Your job is to make it easy to choose a set and reserve the slot before she asks someone else.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>Give each birthday service its own photo, from your own work.</li>
          <li>Show the price and the duration, with the art tiers as options.</li>
          <li>Recommend a booking date a few days before the birthday, and say so in the description.</li>
          <li>Take the deposit at booking, for single clients and for each guest in a group.</li>
          <li>Share one booking link the organiser can forward to her friends.</li>
        </ul>
        <p className="text-gray-700 mb-4 leading-relaxed">With Nelsy, your booking page lives in your link in bio. Each service has a photo, a price and a duration; the client pays a deposit or the full amount when she books and gets an email reminder 24 hours before. Each guest of a group books her own slot through the same link. See how <Link to="/features/deposits" className="underline text-[#F52B8C]">deposits at booking</Link> work, or read <Link to="/nail-tech-deposits" className="underline text-[#F52B8C]">the nail tech guide to deposits</Link>.</p>
        <p className="text-gray-700 leading-relaxed">Nelsy costs $29.99/month after a 14-day free trial, and takes 0% Nelsy commission on your bookings.</p>
      </section>

      <section id="marketing-birthday">
        <h2 className="font-serif text-2xl font-bold mb-4">Marketing birthday nail appointments</h2>
        <ArticleTable
          headers={['Tactic', 'What it looks like']}
          rows={[
            ['Birthday month reminder', 'Message clients the month before their birthday: "Your birthday\'s coming up: want to book your birthday nails?"'],
            ['Birthday inspo post', 'Post a birthday nail set in the month it\'s most relevant: if many of your clients have summer birthdays, post in May or June'],
            ['Instagram Story CTA', '"Is your birthday this month? 🎂 Book your set through the link in my bio"'],
            ['Booking page mention', 'Add "Occasion nails: birthday, events, bridal" to your booking page service descriptions'],
          ]}
        />
        <ArticleTip>Ask in the caption for the save: "Save this for your birthday." A client who bookmarks a set is telling you what she wants later, so make sure the same set exists on your booking page under the same name when she comes back.</ArticleTip>
        <p className="text-gray-700 mt-4 leading-relaxed">For client retention strategies: <Link to="/blog/how-to-get-more-nail-client-rebookings" className="underline text-[#F52B8C]">how to get more nail client rebookings</Link>.</p>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">What to post on Instagram to get booked for birthday sets</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Birthday content works all year, because someone in your audience always has one coming. Post it regularly and make the next step obvious.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li>A finished birthday set with the menu name and the duration in the caption.</li>
          <li>A carousel: the same birthday idea in glam, minimal and playful versions, so clients can place themselves.</li>
          <li>A lettering close-up, "HBD" or a name, filmed as you paint it.</li>
          <li>A group day recap, with the clients' permission: several hands, one photo, how the booking worked.</li>
          <li>A monthly story: "Birthday next month? Slots are open", with your booking link.</li>
        </ul>
        <p className="text-gray-700 leading-relaxed">When a client tags you in her birthday post, reshare it with the name of the set. For the kinds of posts that lead to appointments, read <Link to="/blog/nail-content-that-gets-bookings" className="underline text-[#F52B8C]">nail content that gets bookings, not just likes</Link>.</p>
      </section>
    </div>
  ),
});
export {};
