import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTip, ArticleTable, ArticleChecklist } from '@/components/article/ArticleBodyComponents';

const link = 'underline text-[#F52B8C]';

registerArticle({
  slug: 'nail-tech-sanitation-checklist',
  title: 'Nail Tech Sanitation Checklist: Daily, Between Clients, Weekly',
  coverTitle: 'Sanitation Checklist',
  seoTitle: 'Nail Tech Sanitation Checklist: Daily and Weekly Cleaning',
  excerpt: 'A good-practice cleaning checklist for nail techs: what to do between clients, at the start and end of each day and once a week, and where the binding rules come from.',
  seoDescription: 'Nail tech sanitation checklist: good-practice cleaning steps between clients, daily and weekly, plus where to find the rules your state board requires.',
  category: 'nail-education',
  audience: ['pros'],
  craft: 'nails',
  tags: ['sanitation checklist', 'nail tech hygiene', 'cleaning checklist', 'disinfection', 'nail desk setup'],
  heroImage: 'linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 100%)',
  heroImageAlt: 'Nail tech sanitation checklist',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Education Guide',
  publishedAt: '2026-12-03',
  updatedAt: '2026-12-03',
  tldr: {
    answer: 'A nail tech sanitation routine has three rhythms: reset the desk and tools between every client, open and close the day with a full clean, and deep clean the room once a week.',
    detail: 'This checklist is general good practice. The rules that bind you come from your state board or local authority and from the instructions on each product, so read those first and adjust the list to match.',
    points: [
      { label: 'Between clients', text: 'Hands, tools, single-use items, desk surface, fresh towel.' },
      { label: 'Daily', text: 'Opening check, closing clean, disinfectant solution, laundry, trash.' },
      { label: 'Weekly', text: 'Storage, lamp, extraction, floors, stock and expiry dates.' },
    ],
  },
  toc: [
    { id: 'rules-first', label: 'Rules first: who sets the standard' },
    { id: 'clean-vs-disinfect', label: 'Cleaning and disinfecting are two steps' },
    { id: 'between-clients', label: 'Between-client checklist' },
    { id: 'daily', label: 'Daily checklist' },
    { id: 'weekly', label: 'Weekly checklist' },
    { id: 'buffer-time', label: 'Build the time into your schedule' },
    { id: 'common-gaps', label: 'Common gaps to check' },
  ],
  relatedSlugs: ['nail-tech-starter-kit', 'nail-prep-guide', 'how-to-create-nail-client-experience', 'how-to-start-nail-business-from-home'],
  faq: [
    { q: 'What should a nail tech clean between clients?', a: 'As good practice: wash or sanitize your hands, remove used tools from the desk, throw away single-use items, clean and then disinfect reusable tools according to the disinfectant label, wipe the desk surface and lamp, and set out a fresh towel. Your state board or local authority may require more, so check its rules.' },
    { q: 'What disinfectant should a nail tech use?', a: 'Use a disinfectant that your state board or local authority accepts for salon tools, and follow its label exactly, including dilution and contact time. The accepted product types differ from place to place, so check your authority\'s official guidance rather than relying on a general list.' },
    { q: 'Can nail files and buffers be reused?', a: 'It depends on the item and on your local rules. Many files, buffers and orange sticks are sold as single-use because they cannot be disinfected, and your authority may say what must be discarded after each client. Read the manufacturer\'s instructions and your authority\'s rules for each item.' },
    { q: 'How long does cleaning between clients take?', a: 'It depends on your setup and the service you just finished. Time yourself for a week doing the full routine without rushing, then add that number of minutes as a gap between appointments in your booking calendar.' },
    { q: 'Do home-based nail techs follow the same hygiene rules?', a: 'Whether and how a home studio is licensed and inspected depends on where you live. Ask your state board or local authority before you take clients at home, and apply the same routine you would in a salon.' },
  ],
  relatedFeatureSlugs: ['bookings'],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="rules-first">
        <h2 className="font-serif text-2xl font-bold mb-4">Rules first: who sets the standard</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Clients rarely comment on a clean desk, but they notice a dirty one immediately. More importantly, hygiene is the part of your work that is regulated, and the rules are not the same everywhere.</p>
        <ArticleCallout variant="warning" title="This is good practice, not the rulebook">
          The checklists on this page are a general routine to adapt. They do not replace the rules of your state board or local authority, and they do not replace the instructions printed on your disinfectant, your tools and your products. Where an official rule or a product label says something different from this page, follow the rule or the label.
        </ArticleCallout>
        <p className="text-gray-700 mb-4 leading-relaxed">Before you finalize your own routine, collect three things:</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700">
          <li><strong>Your authority&apos;s sanitation rules.</strong> Find them on the official website of your state board or local licensing authority, and save or print the current version.</li>
          <li><strong>The label and instructions for your disinfectant.</strong> They state what the product is for, how to dilute it, how long items must stay wet or immersed, and how often to change the solution.</li>
          <li><strong>The manufacturer&apos;s instructions for each tool.</strong> They say whether an item is reusable and how it should be cleaned.</li>
        </ol>
      </section>

      <section id="clean-vs-disinfect">
        <h2 className="font-serif text-2xl font-bold mb-4">Cleaning and disinfecting are two steps</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The most common shortcut is to drop a dusty tool straight into disinfectant. Cleaning and disinfecting do different jobs, and the order matters.</p>
        <ArticleTable
          headers={['Step', 'What it does', 'In practice']}
          rows={[
            ['1. Clean', 'Removes visible dust, product and debris', 'Brush and wash the tool with soap or detergent and water, then rinse and dry'],
            ['2. Disinfect', 'Treats the cleaned surface with a disinfectant', 'Immerse or wet the item for the full contact time stated on the label'],
            ['3. Store', 'Keeps treated tools away from used ones', 'Dry, then keep in a clean, closed container until the next client'],
          ]}
        />
        <ArticleTip>Debris left on a tool gets in the way of the disinfectant. If a tool cannot be cleaned first, for example a porous file, check the manufacturer&apos;s instructions: many such items are meant to be used once.</ArticleTip>
      </section>

      <section id="between-clients">
        <h2 className="font-serif text-2xl font-bold mb-4">Between-client checklist</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">This is the routine that happens many times a day, so it has to be short enough that you never skip it.</p>
        <ArticleChecklist
          title="After each client"
          items={[
            'Wash your hands, or change gloves and wash your hands, before touching clean supplies.',
            'Move every used tool off the desk into a container marked for used items.',
            'Throw away single-use items: files and buffers that cannot be disinfected, orange sticks, cotton, wipes, forms, toe separators.',
            'Clean reusable tools, then disinfect them for the contact time on the label.',
            'Empty and wipe the dust collector tray or surface, and brush out e-file bits before cleaning them as their instructions say.',
            'Wipe the desk surface, hand rest, lamp interior and base, and armrests with a product suitable for those surfaces.',
            'Replace the towel or disposable desk cover.',
            'Close product bottles and wipe their necks so lids seal.',
            'Set out clean tools from the closed container, in front of the next client if you can.',
            'Ask the next client to wash or sanitize her hands before you start.',
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Opening a clean tool set in front of the client takes seconds and shows your routine without you having to describe it.</p>
      </section>

      <section id="daily">
        <h2 className="font-serif text-2xl font-bold mb-4">Daily checklist</h2>
        <ArticleChecklist
          title="Start of day"
          items={[
            'Check that enough clean, disinfected tool sets are ready for the day\'s bookings.',
            'Prepare fresh disinfectant solution if the label says to change it daily, and note the time.',
            'Stock single-use items within reach: files, buffers, wipes, gloves, towels or desk covers.',
            'Check soap, hand sanitizer and paper towels at the sink.',
            'Wipe the desk, client chair arms and door handles.',
            'Ventilate the room and switch on extraction if you use it.',
          ]}
        />
        <ArticleChecklist
          title="End of day"
          items={[
            'Clean and disinfect every tool used, dry them and store them closed.',
            'Empty the disinfectant container, wash it and leave it to dry if the label requires a fresh solution each day.',
            'Empty dust collector filters or bags as their instructions say.',
            'Put used towels in a closed laundry bag and wash them according to your authority\'s rules.',
            'Wipe all work surfaces, the lamp, the e-file handpiece exterior, bottles and containers.',
            'Empty the trash and replace the liner.',
            'Sweep or vacuum the floor around the desk.',
            'Clean the sink and restock it.',
          ]}
        />
        <p className="text-gray-700 leading-relaxed">If you offer pedicures, your foot basin or spa has its own cleaning steps after each client and at the end of the day. Follow the equipment manufacturer&apos;s instructions and your authority&apos;s rules, which may treat pedicure equipment separately.</p>
      </section>

      <section id="weekly">
        <h2 className="font-serif text-2xl font-bold mb-4">Weekly checklist</h2>
        <ArticleChecklist
          title="Once a week"
          items={[
            'Empty drawers and tool storage, wipe them out and let them dry before refilling.',
            'Wash the inside and outside of all storage containers.',
            'Clean the lamp fully, including the removable base plate, as the manufacturer describes.',
            'Check extraction filters and replace them on the schedule in the instructions.',
            'Mop the floor and wipe baseboards, shelves and display areas where dust settles.',
            'Wash chair covers, cushions and any fabric the client touches.',
            'Check expiry dates and the condition of disinfectant, products and first-aid supplies.',
            'Inspect tools for rust, damage or dull edges and replace what is worn.',
            'Count single-use stock and reorder before you run out.',
            'Review your written routine against your authority\'s current rules.',
          ]}
        />
        <ArticleTip>Keep a simple dated log of your daily and weekly cleaning. Your authority may ask for one, and even where it does not, a log shows an inspector or an insurer that the routine is real.</ArticleTip>
      </section>

      <section id="buffer-time">
        <h2 className="font-serif text-2xl font-bold mb-4">Build the time into your schedule</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Sanitation fails when the calendar leaves no room for it. If appointments are booked back to back, the between-client routine is the first thing to shrink.</p>
        <p className="text-gray-700 mb-4 leading-relaxed">Time your full reset for a week, then make that gap part of every appointment. One way is to set each service duration so it includes the reset. A service listed on your booking page with its real duration, clean-up included, means clients cannot book into the minutes you need. On Nelsy, each service has its own duration, price and photo, so the reset time can simply be part of the duration you enter.</p>
        <p className="text-gray-700 leading-relaxed">Cleaning time is also a cost. When you work out your prices, count the minutes and the single-use items per client: the <Link to="/tools/nail-tech-pricing-calculator" className={link}>nail tech pricing calculator</Link> is the place to start, and the <Link to="/blog/nail-tech-expense-list" className={link}>nail tech expense list</Link> shows where hygiene supplies sit in your costs.</p>
        <p className="text-gray-700 mt-4 leading-relaxed">Build that buffer into your <Link to="/nail-tech-scheduling-app" className="underline text-[#F52B8C]">scheduling app</Link>, so the calendar leaves you the minutes without you having to defend them.</p>
      </section>

      <section id="common-gaps">
        <h2 className="font-serif text-2xl font-bold mb-4">Common gaps to check</h2>
        <ArticleTable
          headers={['Gap', 'What to check']}
          rows={[
            ['Tools removed from disinfectant too early', 'The contact time on the label, measured with a timer'],
            ['Solution used for too long', 'How often the label says to replace it, and whether visible debris means changing it sooner'],
            ['Clean and used tools stored together', 'Two clearly marked containers, one for each'],
            ['Reusing single-use items', 'The manufacturer\'s instructions and your authority\'s list of items to discard'],
            ['Phone, card reader and pens', 'Whether they are in your wipe-down routine, since both you and the client touch them'],
            ['Product bottles and brush handles', 'A wipe at the end of each day'],
            ['Home studio shared spaces', 'Whether the client route (door, hallway, bathroom) is cleaned on service days'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Setting up from scratch? The <Link to="/blog/nail-tech-starter-kit" className={link}>nail tech starter kit</Link> lists the equipment to buy, and the guide to <Link to="/blog/how-to-start-nail-business-from-home" className={link}>starting a nail business from home</Link> covers the licensing questions to ask first. Clear rules for clients belong in writing too: see the <Link to="/blog/nail-tech-cancellation-policy" className={link}>cancellation policy guide</Link>.</p>
      </section>
    </div>
  ),
});
export {};
