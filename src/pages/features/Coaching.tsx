import { UserRound } from 'lucide-react';
import FeaturePage from './FeaturePage';

export default function CoachingPage() {
  return (
    <FeaturePage
      title='1:1 Coaching and Online Video Sessions for Beauty Pros | Nelsy'
      metaDescription='Sell 1:1 lessons and consultations by video from your Nelsy page: clients book a slot, pay upfront and get your video link by email.'
      canonical='/features/coaching'
      h1='Sell 1:1 coaching from your link in bio'
      heroDescription='Add an online session to your booking page: clients pick a slot, pay at booking and receive your video link in their confirmation email.'
      icon={UserRound}
      benefits={[
        { title: 'No product to create', desc: 'A coaching call sells your experience directly: how you priced your services, found your first clients or set up your studio.' },
        { title: 'Booked and paid upfront, today', desc: 'Add a session as a service with full payment at booking, so there are no unpaid calls.' },
        { title: 'Same calendar as your services', desc: 'Sessions booked as services use your Nelsy booking calendar, so you never double-book.' },
        { title: '0% Nelsy commission', desc: 'Nelsy takes no commission on bookings. Standard payment processing fees apply.' },
      ]}
      steps={[
        { step: '1', title: 'Create a coaching offer', desc: 'Set the length, the price and what the session covers.' },
        { step: '2', title: 'Choose your availability', desc: 'Clients only see the slots you open.' },
        { step: '3', title: 'Get booked and paid', desc: 'The client books, pays and receives a confirmation.' },
      ]}
      useCases={[
        'Experienced nail techs mentoring beginners',
        'Portfolio and pricing reviews for new beauty pros',
        'Business coaching for salon or studio setup',
        'Video or in-person skill sessions',
      ]}
      faq={[
        { q: 'Can I sell coaching on Nelsy today?', a: 'Yes. Online video sessions are included in the Nelsy plan: add the session to your booking page with a length, a price and full payment at booking.' },
        { q: 'Can I do coaching sessions by video?', a: 'Yes. Mark the service as online and add the link of your video room (Zoom, Google Meet or another tool you already use). The client receives it in the booking confirmation email. Nelsy does not host the video call itself.' },
        { q: 'Does Nelsy take a commission?', a: 'No. Nelsy charges 0% commission. Standard payment processing fees apply.' },
      ]}
      relatedFeatures={[
        { slug: 'bookings', title: 'Bookings', route: '/features/bookings' },
        { slug: 'payments', title: 'Payments', route: '/features/payments' },
        { slug: 'deposits', title: 'Deposits', route: '/features/deposits' },
      ]}
    />
  );
}
