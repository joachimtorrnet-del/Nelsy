import { UserPlus } from 'lucide-react';
import FeaturePage from './FeaturePage';

export default function AudienceCapturePage() {
  return (
    <FeaturePage
      title="Audience Capture for Beauty Pros: Build an Email List You Own | Nelsy"
      metaDescription="Offer a free guide on your Nelsy page, collect the emails of the people who want it, and export your contact list anytime. Consent is built in."
      canonical="/features/audience-capture"
      h1="Own your audience beyond social media"
      heroDescription="Social media followers are rented. An email list is yours. Offer a free resource on your Nelsy page and turn visitors into contacts you can reach again."
      icon={UserPlus}
      benefits={[
        {
          title: 'Build a list you own',
          desc: 'Instagram could restrict your account tomorrow. Your email list cannot be taken away. Every subscriber is an asset that belongs to you.',
        },
        {
          title: 'Capture leads before they leave',
          desc: 'Someone who visits your page but does not book yet is still valuable. Capture their email and stay in touch until the timing is right.',
        },
        {
          title: 'Turn casual interest into real clients',
          desc: 'Plenty of people who discover your work are not ready to book that day. A free guide gives them a reason to leave their email.',
        },
        {
          title: 'Export your list anytime',
          desc: 'Every contact goes into your Audience tab with its consent status. Download the list as a CSV file and use it in the email tool you like.',
        },
      ]}
      steps={[
        {
          step: '1',
          title: 'Add a free resource to your page',
          desc: 'Upload a guide or a checklist and offer it for free on your Nelsy page. Visitors leave their email to receive it.',
        },
        {
          step: '2',
          title: 'Contacts land in your list',
          desc: "Every signup goes into your Audience tab. You see who signed up, where the contact came from, and who agreed to receive your news.",
        },
        {
          step: '3',
          title: 'Reach them when you are ready',
          desc: 'Export the contacts who agreed to hear from you and send your next availability update or seasonal offer with your email tool.',
        },
      ]}
      useCases={[
        'Nail techs who get lots of profile visits but not enough bookings',
        'Beauty pros who want to reduce reliance on Instagram for all their client acquisition',
        'Anyone running a waitlist and wanting to notify people when slots open',
        'Beauty professionals building toward a launch: new studio, new service line, new prices',
        'Lash and brow artists who want to retarget warm leads from past campaigns',
      ]}
      faq={[
        {
          q: 'Is Audience Capture available on Nelsy today?',
          a: 'Yes. Free resources and the Audience tab are included in the Nelsy plan. Contacts come from your free resources and from product purchases.',
        },
        {
          q: 'What information do I collect?',
          a: 'An email address, and whether the person agreed to receive your news. The opt-in box is never ticked in advance.',
        },
        {
          q: 'Does this work with my Instagram AutoDM?',
          a: 'Instagram AutoDM is not available yet. Today, put your Nelsy link in your bio and mention your free guide in your posts and stories.',
        },
        {
          q: 'How do I encourage people to sign up?',
          a: "Offer something relevant: early access to your booking calendar, a note when cancellations open up, or a first-appointment offer. Something that has real value for your audience.",
        },
        {
          q: 'Where do captured contacts go?',
          a: 'Into the Audience tab of your dashboard. Nelsy does not send email campaigns yet, so export the list as a CSV file to use it in an email tool.',
        },
      ]}
      relatedFeatures={[
        { slug: 'email', title: 'Email & Newsletters', route: '/features/email-newsletters' },
        { slug: 'instagram-autodm', title: 'Instagram AutoDM', route: '/features/instagram-autodm' },
        { slug: 'link-in-bio', title: 'Link in Bio', route: '/features/link-in-bio' },
      ]}
    />
  );
}
