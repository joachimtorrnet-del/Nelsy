import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleCallout, ArticleTip, ArticleTable, ArticleSteps } from '@/components/article/ArticleBodyComponents';

const link = 'underline text-[#F52B8C]';
const BLS_OOH = 'https://www.bls.gov/ooh/personal-care-and-service/manicurists-and-pedicurists.htm';
const BLS_OEWS = 'https://www.bls.gov/oes/oes_emp.htm';

registerArticle({
  slug: 'how-much-do-nail-techs-make',
  title: 'How Much Do Nail Techs Make? Official Pay Data and a Method',
  coverTitle: 'How Much Nail Techs Make',
  seoTitle: 'How Much Do Nail Techs Make? Official Data and a Method',
  excerpt: 'The official U.S. median pay for manicurists and pedicurists, what that figure leaves out, and a method to estimate what a self-employed nail tech keeps.',
  seoDescription: 'How much do nail techs make? The official U.S. BLS median pay for manicurists and pedicurists, what it leaves out, and a method to estimate your own income.',
  category: 'pricing-money',
  audience: ['pros'],
  craft: 'nails',
  tags: ['how much do nail techs make', 'nail tech salary', 'nail tech income', 'self-employed nail tech', 'nail business finances'],
  heroImage: 'linear-gradient(135deg, #FFF7ED 0%, #FED7AA 100%)',
  heroImageAlt: 'How much do nail techs make',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  publishedAt: '2026-12-03',
  updatedAt: '2026-12-03',
  tldr: {
    answer: 'The U.S. Bureau of Labor Statistics reports a 2025 median pay of $35,760 per year, or $17.19 per hour, for manicurists and pedicurists.',
    detail: 'That figure comes from a survey of employers that does not include the self-employed. If you work for yourself, estimate your own number: clients per day x average ticket x days worked, minus product, rent and fees.',
    points: [
      { label: 'Official figure', text: '$35,760 per year, $17.19 per hour (BLS, May 2025 data, bls.gov).' },
      { label: 'What it leaves out', text: 'Self-employed nail techs are not in the survey behind it.' },
      { label: 'Your own number', text: 'Revenue from your calendar, minus your real costs, before tax.' },
    ],
  },
  toc: [
    { id: 'official-figure', label: 'The official U.S. figure' },
    { id: 'what-it-leaves-out', label: 'What the official figure leaves out' },
    { id: 'the-method', label: 'The method for a self-employed nail tech' },
    { id: 'worked-example', label: 'Worked example (made-up inputs)' },
    { id: 'what-changes-income', label: 'What changes your income most' },
    { id: 'run-your-numbers', label: 'Run your own numbers' },
  ],
  relatedSlugs: ['nail-tech-monthly-income-calculator', 'nail-tech-profit-margin-explained', 'how-many-nail-clients-per-day', 'nail-tech-expense-list'],
  faq: [
    { q: 'How much do nail techs make a year in the U.S.?', a: 'The U.S. Bureau of Labor Statistics Occupational Outlook Handbook lists 2025 median pay for manicurists and pedicurists as $35,760 per year. Median means half of workers earned more and half earned less. Source: bls.gov/ooh/personal-care-and-service/manicurists-and-pedicurists.htm, page last modified August 27, 2026.' },
    { q: 'How much do nail techs make an hour?', a: 'According to the same BLS page, the median hourly wage for manicurists and pedicurists was $17.19 in May 2025. The lowest 10 percent earned less than $13.90 and the highest 10 percent earned more than $24.10.' },
    { q: 'Does the official figure include self-employed nail techs?', a: 'No. The BLS wage figures come from the Occupational Employment and Wage Statistics survey of employers, and the BLS overview of that survey says it does not include the self-employed. A booth renter or home-based nail tech has to calculate her own income from revenue and costs.' },
    { q: 'How do I estimate my income as a self-employed nail tech?', a: 'Multiply clients per day by your average ticket and by the days you work in a year to get revenue. Then subtract product, rent, payment fees, software, insurance and other costs. What is left is your income before tax. The worked example in this article shows each step with made-up inputs.' },
    { q: 'Is nail tech a growing job?', a: 'The BLS Occupational Outlook Handbook projects employment of manicurists and pedicurists to grow 9 percent from 2025 to 2035, and reports about 201,800 jobs in 2025. Projections describe employment across the country, not the demand in your town.' },
  ],
  relatedFeatureSlugs: ['deposits', 'payments'],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="official-figure">
        <h2 className="font-serif text-2xl font-bold mb-4">The official U.S. figure</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Most numbers you see online for nail tech income have no source. This page uses one official source only: the Occupational Outlook Handbook published by the U.S. Bureau of Labor Statistics (BLS), entry &quot;Manicurists and Pedicurists.&quot; We read it in December 2026; the page states that it was last modified on August 27, 2026.</p>
        <ArticleTable
          caption="Source: U.S. Bureau of Labor Statistics, Occupational Outlook Handbook, Manicurists and Pedicurists (bls.gov), last modified August 27, 2026"
          headers={['Measure', 'Figure published by BLS', 'Period']}
          rows={[
            ['Median pay per year', '$35,760', '2025'],
            ['Median pay per hour', '$17.19', 'May 2025'],
            ['Lowest 10 percent earned less than', '$13.90 per hour', 'May 2025'],
            ['Highest 10 percent earned more than', '$24.10 per hour', 'May 2025'],
            ['Number of jobs', 'About 201,800', '2025'],
            ['Projected employment growth', '9 percent', '2025 to 2035'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Source: <a href={BLS_OOH} target="_blank" rel="noopener noreferrer" className={link}>bls.gov/ooh/personal-care-and-service/manicurists-and-pedicurists.htm</a>.</p>
        <p className="text-gray-700 leading-relaxed">A median is the middle value: half of the workers in the occupation earned more than that amount and half earned less. It is not an average, and it is not a starting wage. These are national figures for the United States. This article does not give figures for other countries, because we only quote numbers we could read on an official source ourselves.</p>
      </section>

      <section id="what-it-leaves-out">
        <h2 className="font-serif text-2xl font-bold mb-4">What the official figure leaves out</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">The BLS wage figures come from its Occupational Employment and Wage Statistics (OEWS) program, which surveys employers. The BLS overview of that program states that the survey &quot;does not include the self-employed, owners and partners in unincorporated firms&quot; (source: <a href={BLS_OEWS} target="_blank" rel="noopener noreferrer" className={link}>bls.gov/oes/oes_emp.htm</a>).</p>
        <p className="text-gray-700 mb-4 leading-relaxed">That matters, because many nail techs rent a booth, a suite or a room, or work from home. If that is you, the official median describes employees, not your business. It also describes wages, while a self-employed nail tech has revenue and costs, which is a different calculation.</p>
        <ArticleCallout variant="info" title="How to read the BLS number">
          Use it as a reference point for employed nail techs in the United States. Do not use it as a forecast of what a self-employed nail tech will take home, in either direction. For that you need your own inputs.
        </ArticleCallout>
      </section>

      <section id="the-method">
        <h2 className="font-serif text-2xl font-bold mb-4">The method for a self-employed nail tech</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Your income is not a statistic. It is the result of a short formula whose inputs you can read from your own calendar and bank statements.</p>
        <ArticleCallout variant="success" title="The formula">
          <strong>Revenue</strong> = clients per day x average ticket x days worked per year<br />
          <strong>Income before tax</strong> = revenue minus product, rent, payment fees and other business costs
        </ArticleCallout>
        <ArticleSteps
          steps={[
            { title: 'Clients per day', body: 'Count the appointments you actually completed over the last four weeks and divide by the days you worked. Use completed appointments, not the slots you offered.' },
            { title: 'Average ticket', body: 'Divide the money clients paid you over the same period by the number of appointments. This already blends short and long services, add-ons and discounts.' },
            { title: 'Days worked per year', body: 'Days per week x the weeks you really work. Take out vacations, public holidays, training days and sick days.' },
            { title: 'Product cost', body: 'What you spend on gel, acrylic, tips, files, wipes, gloves and other consumables. Dividing a month of supply spending by the month\'s appointments gives a cost per client.' },
            { title: 'Rent', body: 'Booth, suite or studio rent. If you work from home, the share of household costs your tax rules allow you to count.' },
            { title: 'Fees and other costs', body: 'Card processing fees, booking software, insurance, license renewals, training, phone, laundry and marketing.' },
          ]}
        />
        <p className="text-gray-700 leading-relaxed">What is left is income before tax. Self-employment taxes and income tax depend on where you live and on your situation, so this page does not estimate them. Ask a tax professional or read your tax authority&apos;s official guidance. A full list of costs to check is in the <Link to="/blog/nail-tech-expense-list" className={link}>nail tech expense list</Link>.</p>
      </section>

      <section id="worked-example">
        <h2 className="font-serif text-2xl font-bold mb-4">Worked example (made-up inputs)</h2>
        <ArticleCallout variant="warning" title="This is an example, not data">
          Every input below is invented to show the arithmetic. None of it comes from a survey, from BLS or from Nelsy users, and it is not a typical or expected result. Replace each line with your own numbers.
        </ArticleCallout>
        <ArticleTable
          caption="Example with made-up inputs"
          headers={['Line', 'Made-up input', 'Per year']}
          rows={[
            ['Clients per day', '5', ''],
            ['Average ticket', '$60', ''],
            ['Days worked', '4 days x 48 weeks = 192 days', ''],
            ['Appointments', '5 x 192', '960'],
            ['Revenue', '960 x $60', '$57,600'],
            ['Product', '$4 per client x 960', '$3,840'],
            ['Rent', '$800 per month x 12', '$9,600'],
            ['Payment fees', '3% of revenue (example rate)', '$1,728'],
            ['Software and phone', '$60 per month x 12', '$720'],
            ['Insurance, license, training', 'Example total', '$1,200'],
            ['Total costs', '', '$17,088'],
            ['Income before tax', '$57,600 minus $17,088', '$40,512'],
          ]}
        />
        <p className="text-gray-700 leading-relaxed">Do not compare the last line with the BLS median. One is an invented illustration of a business before tax, the other is a measured wage for employees. The point of the example is the structure: once the lines are in a table, you can change one input and see what moves.</p>
      </section>

      <section id="what-changes-income">
        <h2 className="font-serif text-2xl font-bold mb-4">What changes your income most</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Using the same made-up example, here is what happens when one input changes and everything else stays the same.</p>
        <ArticleTable
          caption="Same made-up example, one input changed at a time"
          headers={['Change', 'Effect on revenue per year', 'Income before tax']}
          rows={[
            ['Starting point', '$57,600', '$40,512'],
            ['Average ticket $65 instead of $60', '$62,400', '$45,168'],
            ['6 clients per day instead of 5', '$69,120', '$50,918'],
            ['One missed appointment per week, unpaid', '$54,720', '$37,910'],
            ['Rent $1,000 per month instead of $800', '$57,600', '$38,112'],
          ]}
        />
        <p className="text-gray-700 mb-4 leading-relaxed">Three lessons hold whatever your real numbers are:</p>
        <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
          <li><strong>Ticket and volume multiply.</strong> A small change in price or in clients per day is repeated on every working day of the year. If you are thinking about raising prices, the <Link to="/tools/nail-tech-price-increase-calculator" className={link}>price increase calculator</Link> shows the effect before you announce anything.</li>
          <li><strong>Empty slots cost the full ticket.</strong> A missed appointment removes revenue but not rent. A deposit taken at booking means a no-show is not a total loss. See <Link to="/nail-tech-deposits" className={link}>how to take deposits as a nail tech</Link>.</li>
          <li><strong>Fixed costs do not shrink in a quiet month.</strong> Rent and subscriptions are due whether you see 40 clients or 80, so know the number of appointments that covers them.</li>
        </ul>
        <ArticleTip>Clients per day has a physical limit: your hands and your hours. Before planning a sixth client, read <Link to="/blog/how-many-nail-clients-per-day" className={link}>how many nail clients per day</Link> is realistic for the services you offer.</ArticleTip>
        <p className="text-gray-700 mt-4 leading-relaxed">One input people forget is the fee a booking marketplace takes on new clients. The models are compared in <Link to="/no-commission-booking-app-nail-techs" className="underline text-[#F52B8C]">booking apps with no commission</Link>.</p>
      </section>

      <section id="run-your-numbers">
        <h2 className="font-serif text-2xl font-bold mb-4">Run your own numbers</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">You need about half an hour, your calendar for the last four weeks and your bank statement.</p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
          <li>Fill in the six inputs from the method above with your real figures.</li>
          <li>Check whether each service covers its time and product with the <Link to="/tools/nail-tech-pricing-calculator" className={link}>nail tech pricing calculator</Link>.</li>
          <li>Turn the yearly result into a monthly one with the <Link to="/blog/nail-tech-monthly-income-calculator" className={link}>monthly income calculation</Link>.</li>
          <li>Repeat every three months, because prices, rent and client numbers move.</li>
        </ol>
        <p className="text-gray-700 leading-relaxed">Booking software is one of the cost lines, so count it honestly. Nelsy is $29.99/month, or $25/month billed yearly, with a 14-day free trial and 0% Nelsy commission on your bookings. Clients book from the link in your bio and pay a deposit or the full price when they book, so a missed appointment is not a total loss. It will not raise your prices or fill your calendar for you: those inputs stay yours.</p>
      </section>
    </div>
  ),
});
export {};
