import { FileDown } from 'lucide-react';
import FeaturePage from './FeaturePage';

export default function DigitalProductsPage() {
  return (
    <FeaturePage
      title='Sell Digital Products from Your Link in Bio | Nelsy'
      metaDescription='Sell guides, templates and presets from your Nelsy page, next to your bookings. Clients pay online and get their file. 0% Nelsy commission.'
      canonical='/features/digital-products'
      h1='Sell digital products from your link in bio'
      heroDescription='Guides, aftercare cards, price list templates and photo presets: create a file once and sell it from your link in bio, on the same page as your bookings.'
      icon={FileDown}
      benefits={[
        { title: 'Earn while you are not working', desc: 'A digital product sells at night, on weekends and while you are with a client.' },
        { title: 'Start small', desc: 'A low-price guide is often a creator\'s first online sale, and it shows you what your audience will pay for.' },
        { title: 'Next to your bookings', desc: 'Your products sit on the same page as your services, so a client can book and buy in one visit.' },
        { title: 'Free resources too', desc: 'Offer a free guide in exchange for an email, and see who agreed to hear from you in your Audience tab.' },
      ]}
      steps={[
        { step: '1', title: 'Upload your file', desc: 'Add your guide, template or preset with a title, a cover and a price.' },
        { step: '2', title: 'Publish it on your page', desc: 'It appears on your link in bio with a buy button.' },
        { step: '3', title: 'Clients buy and get their file', desc: 'Payment is taken online and the client receives their download.' },
      ]}
      useCases={[
        'Nail techs selling price list or consultation templates',
        'Lash and brow artists selling aftercare guides',
        'Creators selling Lightroom presets for nail and beauty photos',
        'Educators selling a step-by-step guide before launching a full course',
      ]}
      faq={[
        { q: 'Can I sell digital products on Nelsy today?', a: 'Yes. Digital products and free resources are included in the Nelsy plan. Add your file in the Products tab of your dashboard with a title, a cover and a price, and it appears on your page. Connect Stripe to take payments.' },
        { q: 'What can I sell as a digital product?', a: 'Any file you have the rights to: PDF guides, templates, checklists, presets, design packs or content calendars. See our list of 35 digital product ideas for beauty creators.' },
        { q: 'Does Nelsy take a commission?', a: 'No. Nelsy takes 0% commission on your bookings and sales. Standard payment processing fees apply.' },
      ]}
      relatedFeatures={[
        { slug: 'courses', title: 'Courses', route: '/features/courses' },
        { slug: 'link-in-bio', title: 'Link in Bio', route: '/features/link-in-bio' },
        { slug: 'bookings', title: 'Bookings', route: '/features/bookings' },
      ]}
    />
  );
}
