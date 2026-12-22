import { Link } from 'react-router-dom';
import { registerArticle } from '@/lib/articles';
import { ArticleTip } from '@/components/article/ArticleBodyComponents';

registerArticle({
  slug: 'nail-tech-referral-message-templates',
  title: 'Nail Tech Referral Message Templates',
  coverTitle: 'Referral Message Templates',
  seoTitle: 'Nail Tech Referral Message Templates (Copy & Paste)',
  excerpt: 'Word of mouth is the most powerful way nail techs grow. Templates for asking existing clients to refer friends: naturally, warmly, and without feeling salesy.',
  seoDescription: 'Nail tech referral message templates: copy-paste WhatsApp, DM and Instagram scripts to ask clients to refer friends, formally or informally.',
  category: 'get-clients',
  audience: ['pros'],
  craft: 'nails',
  tags: ['nail tech referral message template', 'nail tech referral programme', 'referral message nail tech'],
  heroImage: 'linear-gradient(135deg, #FFF0F6 0%, #FCE4F5 100%)',
  heroImageAlt: 'Nail tech referral message templates',
  author: 'Nelsy Editorial',
  authorRole: 'Nail Tech Business Guide',
  publishedAt: '2026-10-21',
  toc: [
    { id: 'informal-referral', label: 'Informal referral ask templates' },
    { id: 'referral-programme', label: 'Referral programme announcement templates' },
    { id: 'when-they-refer', label: 'When a client refers someone' },
    { id: 'instagram', label: 'Instagram referral templates' },
    { id: 'timing', label: 'When and how to ask' },
  ],
  relatedSlugs: ['nail-tech-review-request-templates', 'nail-tech-client-follow-up-templates', 'how-to-get-more-nail-clients', 'nail-tech-giveaway-ideas'],
  faq: [
    { q: 'Should I offer an incentive for referrals?', a: 'An incentive can help: a discount for the referring client, for the referred client, or for both. But many referrals happen naturally through word of mouth without any incentive. The most important factor is that clients love your work enough to recommend it; the incentive is a bonus, not the main driver.' },
    { q: 'How often should I ask clients to refer people?', a: 'Once per client relationship is enough, when you ask, plant the idea, and let clients decide naturally. Repeatedly asking the same client to refer people feels desperate. Better to ask once, make it easy with a booking link, and let your work do the rest.' },
  ],
  relatedFeatureSlugs: ['crm', 'email-newsletters'],
  content: () => (
    <div className="space-y-12 text-[#1A1A1A]">
      <section id="informal-referral">
        <h2 className="font-serif text-2xl font-bold mb-4">Informal referral ask templates</h2>
        <p className="text-gray-700 mb-4 leading-relaxed"><strong>Natural referral ask in a follow-up message:</strong></p>
        <blockquote className="border-l-4 border-[#F4C2C2] pl-4 italic text-gray-600 mb-6">
          Hi [Name]! I'm so glad you loved your nails 💕 If any of your friends or family are looking for a nail tech, I'd love it if you passed my details on. You can share my booking link with them: [link]. Thank you so much: it means everything! ✨
        </blockquote>
        <p className="text-gray-700 mb-4 leading-relaxed"><strong>In-person ask:</strong></p>
        <blockquote className="border-l-4 border-[#F4C2C2] pl-4 italic text-gray-600 mb-6">
          I'm always happy to take on new clients, if any of your friends are looking, just pass on my Instagram or booking link! 😊
        </blockquote>
        <p className="text-gray-700 mb-4 leading-relaxed"><strong>WhatsApp referral ask (when they compliment your work):</strong></p>
        <blockquote className="border-l-4 border-[#F4C2C2] pl-4 italic text-gray-600">
          Aw thank you so much, that means the world! 💕 If any of your friends want their nails done, feel free to send them my way! My booking link is [link]
        </blockquote>
      </section>

      <section id="referral-programme">
        <h2 className="font-serif text-2xl font-bold mb-4">Referral programme announcement templates</h2>
        <p className="text-gray-700 mb-4 leading-relaxed"><strong>Launching a simple referral programme:</strong></p>
        <blockquote className="border-l-4 border-[#F4C2C2] pl-4 italic text-gray-600 mb-6">
          Hi [Name]! I'm launching a little referral programme, if you send a friend my way and they book in, you both get [discount/benefit, e.g. £10 off your next appointment]. Just ask them to mention your name when they book! Thank you for your continued support. 💕 [Your name]
        </blockquote>
        <p className="text-gray-700 mb-4 leading-relaxed"><strong>Instagram announcement for a referral programme:</strong></p>
        <blockquote className="border-l-4 border-[#F4C2C2] pl-4 italic text-gray-600">
          💕 Refer a friend!<br /><br />
          Know someone who needs their nails done? Send them my way and you both get [benefit]!<br /><br />
          Just ask them to mention your name when they book at [link]. I love my community: thank you for spreading the love! ✨
        </blockquote>
        <ArticleTip>Keep your referral programme simple: one clear benefit, one action required. Complex multi-step referral programmes with codes are overkill for most solo nail techs.</ArticleTip>
        <p className="text-gray-700 mt-4 leading-relaxed">For the scheme behind these messages, see <Link to="/blog/how-to-build-nail-client-referral-program" className="underline text-[#F52B8C]">how to build a nail client referral program</Link>.</p>
      </section>

      <section id="when-they-refer">
        <h2 className="font-serif text-2xl font-bold mb-4">When a client refers someone</h2>
        <p className="text-gray-700 mb-4 leading-relaxed">Always acknowledge the referral when a client sends someone your way:</p>
        <blockquote className="border-l-4 border-[#F4C2C2] pl-4 italic text-gray-600 mb-6">
          Hi [Name]! I wanted to say a huge thank you: [friend's name] just booked in and mentioned you sent them! That means so much. I've applied [your referral benefit] to your account/next appointment. You're the best! 💕
        </blockquote>
        <blockquote className="border-l-4 border-[#F4C2C2] pl-4 italic text-gray-600">
          Thank you so much for the recommendation! [friend's name] has booked in for [date]. I really appreciate you spreading the word: it means everything to a small business 🙏✨
        </blockquote>
      </section>

      <section id="instagram">
        <h2 className="font-serif text-2xl font-bold mb-4">Instagram referral templates</h2>
        <p className="text-gray-700 mb-4 leading-relaxed"><strong>Story slide encouraging tagging and sharing:</strong></p>
        <blockquote className="border-l-4 border-[#F4C2C2] pl-4 italic text-gray-600 mb-6">
          Do you have a friend who needs their nails done? 👀<br />
          Tag them below: I have availability coming up!<br />
          Book at [link] 💅
        </blockquote>
        <p className="text-gray-700 mb-4 leading-relaxed"><strong>Post caption encouraging referrals:</strong></p>
        <blockquote className="border-l-4 border-[#F4C2C2] pl-4 italic text-gray-600">
          Good nails are meant to be shared 💅✨<br /><br />
          Tag a friend who needs a fresh set, and if they mention you when they book, you'll both get [benefit].<br /><br />
          Book at link in bio 🤍
        </blockquote>
      </section>

      <section id="timing">
        <h2 className="font-serif text-2xl font-bold mb-4">When and how to ask</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li><strong>Best moment:</strong> When a client is visibly happy. At the end of the appointment, or right after they compliment you</li>
          <li><strong>In a follow-up message:</strong> Natural extension of a post-appointment check-in</li>
          <li><strong>When a client is at peak happiness:</strong> Just had a set they've been raving about; it's the right time to ask</li>
          <li><strong>Not when:</strong> They've raised a complaint, they seem stressed, or it's their first visit (wait until they've been coming a few times)</li>
        </ul>
      </section>
    </div>
  ),
});
export {};
