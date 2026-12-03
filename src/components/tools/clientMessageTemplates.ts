/**
 * Hand-written client message templates for the nail tech client message tool.
 * No AI and no network call: the page picks a template and fills the placeholders.
 *
 * Placeholders: {client} {deposit} {hours} {time} {price} {date} {minutes}
 */

export type Tone = 'warm' | 'neutral' | 'firm';

export const TONES: readonly { value: Tone; label: string }[] = [
  { value: 'warm', label: 'Warm' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'firm', label: 'Firm' },
];

/** Fields a situation can use, on top of the client first name and the optional signature. */
export type FieldKey = 'deposit' | 'hours' | 'time' | 'price' | 'date' | 'minutes';

export type ToneSet = Record<Tone, string>;

export interface Situation {
  id: string;
  label: string;
  /** One line shown under the picker and in the list of situations. */
  when: string;
  fields: FieldKey[];
  /** Label override for a field, when the default one does not fit the situation. */
  labels?: Partial<Record<FieldKey, string>>;
  messages: ToneSet;
  /** Shorter variant for Instagram DMs, only where a short reply makes sense. */
  dm?: ToneSet;
  /** Tone shown as the sample in the plain-text list on the page. */
  sample: Tone;
}

export interface SituationGroup {
  id: string;
  label: string;
  emoji: string;
  situations: Situation[];
}

export const SITUATION_GROUPS: SituationGroup[] = [
  {
    id: 'cancellations',
    label: 'Cancellations and no-shows',
    emoji: '🙏',
    situations: [
      {
        id: 'last-minute-cancellation',
        label: 'Last-minute cancellation',
        when: 'A client cancels inside your notice period.',
        fields: ['hours', 'deposit'],
        sample: 'neutral',
        messages: {
          warm: "Hi {client}, thanks for letting me know, and I hope everything is okay. Since this is inside my {hours}-hour cancellation window, the {deposit} deposit stays with the missed appointment. I'd love to get you rebooked whenever you're ready.",
          neutral: "Hi {client}, thanks for the heads up. Because the cancellation came with less than {hours} hours' notice, the {deposit} deposit is not refundable, as stated in my booking policy. Let me know when you'd like to rebook.",
          firm: "Hi {client}, I've received your cancellation. My policy requires {hours} hours' notice, so the {deposit} deposit is kept and can't be moved to another date. A new deposit will be needed to book your next appointment.",
        },
      },
      {
        id: 'no-show',
        label: 'No-show',
        when: 'A client did not come and did not message you.',
        fields: ['deposit'],
        sample: 'warm',
        messages: {
          warm: "Hi {client}, I missed you at your appointment today and wanted to check that you're all right. As my policy explains, the {deposit} deposit covers the reserved time when an appointment is missed. Whenever you're ready, I'd be happy to find you a new spot.",
          neutral: "Hi {client}, you were booked with me today and I didn't see you or hear from you. Per my booking policy, the {deposit} deposit is kept for missed appointments. If you'd like to rebook, a new deposit will hold your next slot.",
          firm: "Hi {client}, you did not show up for today's appointment and I received no message beforehand. The {deposit} deposit is forfeited under my no-show policy. Any future booking will need to be paid in full in advance.",
        },
      },
      {
        id: 'repeat-canceller',
        label: 'Repeat canceller',
        when: 'A client keeps canceling or moving appointments on short notice.',
        fields: ['hours'],
        sample: 'firm',
        messages: {
          warm: "Hi {client}, I always enjoy having you in, so I want to be upfront with you. Your last few appointments were canceled close to the time, and those hours are hard for me to fill. Going forward I'll need a deposit to hold your spot, plus at least {hours} hours' notice for any change. Thanks so much for understanding.",
          neutral: "Hi {client}, I've noticed several of your recent appointments were canceled or moved on short notice. From now on, your bookings will require a deposit and at least {hours} hours' notice for changes. You can book again anytime on those terms.",
          firm: "Hi {client}, there have now been several short-notice cancellations on your bookings. I can only hold future times for you with full payment at booking, and changes need at least {hours} hours' notice. If that doesn't work for you, I understand, but I can't keep reserving time that goes unused.",
        },
      },
      {
        id: 'late-reschedule',
        label: 'Asking to reschedule late',
        when: 'A client wants to move an appointment inside your notice period.',
        fields: ['hours', 'time'],
        labels: { time: 'New time you can offer' },
        sample: 'warm',
        messages: {
          warm: "Hi {client}, thanks for reaching out! Changes inside {hours} hours normally count as a late cancellation, but I do have {time} open and I'm happy to move you there this once. Does that work for you?",
          neutral: "Hi {client}, rescheduling needs at least {hours} hours' notice, so this request falls inside my late-change window. I can offer {time} as a one-time exception. After that, the usual policy applies.",
          firm: "Hi {client}, I can't reschedule with less than {hours} hours' notice without it counting as a late cancellation. You're welcome to keep your original time, or to book {time} with a new deposit. Let me know which you prefer.",
        },
      },
    ],
  },
  {
    id: 'lateness',
    label: 'Lateness',
    emoji: '⏰',
    situations: [
      {
        id: 'client-running-late',
        label: 'Client is running late',
        when: 'A client messages to say she will be late.',
        fields: ['minutes'],
        labels: { minutes: 'Your grace period' },
        sample: 'neutral',
        messages: {
          warm: "Hi {client}, no worries, thanks for telling me! I can hold your spot for {minutes} minutes. If you arrive after that, I may need to simplify the design so we finish on time. Drive safe.",
          neutral: "Hi {client}, thanks for letting me know. My grace period is {minutes} minutes. After that I'll need to shorten the service to stay on schedule, or we can reschedule.",
          firm: "Hi {client}, noted. I can wait {minutes} minutes past your start time. Beyond that the appointment is treated as a late cancellation, since my next client is booked right after you.",
        },
        dm: {
          warm: 'No worries, {client}! I can hold your spot for {minutes} minutes. Drive safe.',
          neutral: 'Thanks, {client}. My grace period is {minutes} minutes, after that the service is shortened.',
          firm: 'Noted, {client}. I can wait {minutes} minutes. After that the appointment is canceled.',
        },
      },
      {
        id: 'more-than-15-late',
        label: 'More than 15 minutes late',
        when: 'A client is over 15 minutes late and you cannot do the service.',
        fields: ['deposit'],
        sample: 'firm',
        messages: {
          warm: "Hi {client}, I waited as long as I could, but at more than 15 minutes past your start time I can't fit the full service in before my next client. I'm so sorry we missed each other today. The {deposit} deposit stays with this appointment, and I'd love to see you at a new time.",
          neutral: "Hi {client}, you're now more than 15 minutes late, which is past my grace period. I have to release the appointment, and the {deposit} deposit is kept per my late policy. You can rebook whenever you're ready.",
          firm: "Hi {client}, your appointment started more than 15 minutes ago and I've had to cancel it. Under my late policy this counts as a no-show, so the {deposit} deposit is not refunded. A new deposit is required to rebook.",
        },
      },
      {
        id: 'tech-running-late',
        label: 'You are running late',
        when: 'You are behind schedule and need to warn the next client.',
        fields: ['minutes'],
        labels: { minutes: 'How late you are' },
        sample: 'warm',
        messages: {
          warm: "Hi {client}, I'm so sorry, I'm running about {minutes} minutes behind today. You'll still get your full appointment, I promise. If the later start doesn't work for you, just tell me and we'll find another time.",
          neutral: "Hi {client}, a quick heads up that I'm running about {minutes} minutes behind schedule. Your service won't be shortened. If the delay is a problem, reply here and I'll offer you another time.",
          firm: "Hi {client}, I'm running {minutes} minutes late for your appointment, and I apologize. Your full service time is kept. If you can't stay later, let me know now and I'll move you to another slot at no cost to you.",
        },
        dm: {
          warm: "Hi {client}, so sorry, I'm running about {minutes} minutes behind. You still get your full appointment!",
          neutral: "Hi {client}, heads up: I'm running about {minutes} minutes behind. Your service won't be shortened.",
          firm: "Hi {client}, I'm running {minutes} minutes late, my apologies. Tell me now if you need another slot.",
        },
      },
    ],
  },
  {
    id: 'deposits-prices',
    label: 'Deposits and prices',
    emoji: '💅',
    situations: [
      {
        id: 'deposit-request',
        label: 'Asking for a deposit',
        when: 'A client wants to book and you need the deposit first.',
        fields: ['deposit', 'hours'],
        sample: 'warm',
        messages: {
          warm: "Hi {client}, I'm so excited to do your nails! To lock in your appointment I take a {deposit} deposit, which comes off your total on the day. It's refundable if you cancel at least {hours} hours ahead. I'll send the payment details as soon as you're ready.",
          neutral: "Hi {client}, to confirm your appointment I require a {deposit} deposit. It goes toward your service total and is refundable with at least {hours} hours' notice. Your slot is confirmed once the deposit is paid.",
          firm: "Hi {client}, all appointments require a {deposit} deposit at booking, with no exceptions. It is deducted from your total and kept if you cancel with less than {hours} hours' notice or don't show up. I can't hold the time until it's paid.",
        },
        dm: {
          warm: 'Hi {client}! To lock in your spot I take a {deposit} deposit, and it comes off your total. Want the payment details?',
          neutral: "Hi {client}, a {deposit} deposit confirms your appointment and goes toward your total. Refundable with {hours} hours' notice.",
          firm: 'Hi {client}, I only hold appointments with a {deposit} deposit paid at booking. No deposit, no reserved time.',
        },
      },
      {
        id: 'deposit-refused',
        label: 'Client refuses the deposit',
        when: 'A client does not want to pay a deposit to book.',
        fields: ['deposit'],
        sample: 'neutral',
        messages: {
          warm: "Hi {client}, I completely understand, and I appreciate you being honest with me. The {deposit} deposit is how I protect the time I set aside for each client, and it comes straight off your total. If you change your mind, I'd be glad to book you in.",
          neutral: "Hi {client}, I understand your hesitation. The {deposit} deposit applies to every client and is deducted from the price of your service. I'm not able to confirm an appointment without it.",
          firm: "Hi {client}, the {deposit} deposit is required for every booking and I don't make exceptions. Without it, I can't reserve a time for you. You're welcome to book whenever that works for you.",
        },
      },
      {
        id: 'deposit-dispute',
        label: 'Deposit dispute after a cancellation',
        when: 'A client asks for the deposit back after a late cancellation.',
        fields: ['deposit', 'hours'],
        sample: 'neutral',
        messages: {
          warm: "Hi {client}, I hear you, and I know it's frustrating to lose a deposit. The appointment was canceled with less than {hours} hours' notice, and the policy shown at booking says the {deposit} deposit is kept in that case. I can't refund it, but I'd really like to see you again.",
          neutral: "Hi {client}, I've looked at your request. The cancellation was made less than {hours} hours before the appointment, and my booking policy states the {deposit} deposit is non-refundable in that situation. I'm unable to refund it.",
          firm: "Hi {client}, the deposit policy was shown when you booked: cancellations with less than {hours} hours' notice forfeit the {deposit} deposit. That applies here, so no refund will be issued. My decision on this is final.",
        },
      },
      {
        id: 'discount-request',
        label: 'Asking for a discount',
        when: 'A client asks for a lower price or a deal.',
        fields: ['price'],
        labels: { price: 'Price of the service' },
        sample: 'warm',
        messages: {
          warm: "Hi {client}, thank you so much for asking, it means a lot that you want to book with me! My prices are set to cover quality products and the time each set takes, so I don't offer discounts. The service is {price}, and I'd love to have you in.",
          neutral: "Hi {client}, thanks for your message. I don't offer discounts: the price of this service is {price}, the same for every client. Let me know if you'd like to book.",
          firm: "Hi {client}, my prices are not negotiable. The service is {price}. If that fits your budget, I'm happy to book you.",
        },
        dm: {
          warm: "Hi {client}, thank you for asking! I don't offer discounts, the service is {price}. I'd love to have you in.",
          neutral: "Hi {client}, I don't offer discounts. The service is {price} for every client.",
          firm: "Hi {client}, my prices aren't negotiable. The service is {price}.",
        },
      },
      {
        id: 'price-increase',
        label: 'Price increase announcement',
        when: 'You are raising a price and telling a regular client.',
        fields: ['price', 'date'],
        labels: { price: 'New price' },
        sample: 'neutral',
        messages: {
          warm: "Hi {client}, I wanted you to hear this from me first. Starting {date}, your service will be {price}. Anything you've already booked before that date stays at the current price. Thank you for supporting my small business, it truly means a lot.",
          neutral: 'Hi {client}, a quick update on pricing. From {date}, the price of your service will be {price}. Appointments already booked before that date keep the current price.',
          firm: 'Hi {client}, please note that my prices change on {date}. Your service will be {price} from that date, for all clients. Bookings made after {date} are charged at the new price.',
        },
      },
      {
        id: 'why-more-expensive',
        label: '"Why are you more expensive?"',
        when: 'A client compares your price with another nail tech.',
        fields: ['price'],
        labels: { price: 'Your price' },
        sample: 'warm',
        messages: {
          warm: "Hi {client}, that's a fair question, and I'm glad you asked! My price of {price} reflects the products I use, the time I block out for you and the training behind my work. I'd rather take the time to do it properly than rush. If it fits your budget, I'd love to have you.",
          neutral: "Hi {client}, prices vary from one nail tech to another. Mine is {price}, based on my products, my time and my experience. I understand if you'd prefer another option.",
          firm: "Hi {client}, I set my prices based on my own costs and time, not on what others charge. The service is {price}. If that's outside your budget, no hard feelings.",
        },
        dm: {
          warm: "Hi {client}, fair question! My {price} covers my products, my time and my training. If it fits your budget, I'd love to have you.",
          neutral: 'Hi {client}, prices vary between nail techs. Mine is {price}, based on my products, time and experience.',
          firm: "Hi {client}, my price is {price}, set on my own costs and time. I don't price-match.",
        },
      },
    ],
  },
  {
    id: 'after-appointment',
    label: 'After the appointment',
    emoji: '💗',
    situations: [
      {
        id: 'lifting-or-chip',
        label: 'Complaint about lifting or a chip',
        when: 'A client reports a problem within your fix period.',
        fields: ['time'],
        labels: { time: 'Time you can offer for the fix' },
        sample: 'warm',
        messages: {
          warm: "Hi {client}, oh no, I'm sorry that happened! Thank you for telling me right away. Could you send me a clear photo of the nail? I have a spot for a free fix: {time}.",
          neutral: "Hi {client}, thanks for letting me know. Please send a photo of the nail so I can see what happened. Since it's within my fix period, the repair is free. I can see you at this time: {time}.",
          firm: "Hi {client}, I need a photo of the nail before I can assess it. If the lifting or chip comes from the application, I'll repair it at no charge. Damage from wear or picking is repaired at my usual fix price. Available time: {time}.",
        },
      },
      {
        id: 'fix-outside-policy',
        label: 'Redo or fix request outside your policy',
        when: 'A client asks for a free redo after your fix period has ended.',
        fields: ['price'],
        labels: { price: 'Price of a repair' },
        sample: 'neutral',
        messages: {
          warm: "Hi {client}, thank you for reaching out, and I'm sorry your set isn't holding up. My free fixes cover the first days after an appointment, and we're past that now. I'd be happy to repair it for {price}. Want me to find you a time?",
          neutral: "Hi {client}, thanks for your message. This request is outside my free fix period, so the repair would be charged at {price}. Let me know if you'd like to book it.",
          firm: "Hi {client}, my policy covers free fixes only within the stated period, and that period has ended. I don't offer free redos or refunds after that point. A repair is available for {price}.",
        },
      },
      {
        id: 'review-request',
        label: 'Asking for a review',
        when: 'A happy client has just left and you would like a review.',
        fields: [],
        sample: 'warm',
        messages: {
          warm: "Hi {client}, it was so good to see you! If you're happy with your nails, would you mind leaving me a short review? It only takes a minute and it helps new clients find me. Thank you so much.",
          neutral: "Hi {client}, thank you for coming in. If you have a minute, I'd appreciate a short review of your appointment. It helps other clients decide whether to book.",
          firm: "Hi {client}, thanks for your visit. I'm asking each client for a review this month: could you leave yours today? Two sentences are plenty.",
        },
        dm: {
          warm: 'Hi {client}, so good to see you! If you love your nails, would you leave me a quick review? It really helps.',
          neutral: 'Hi {client}, thanks for coming in. Could you leave a short review when you have a minute?',
          firm: "Hi {client}, I'm asking every client for a review this month. Could you leave yours today?",
        },
      },
      {
        id: 'rebooking-reminder',
        label: 'Rebooking reminder',
        when: 'A regular client has not booked the next appointment yet.',
        fields: ['time'],
        labels: { time: 'Open slot you can offer' },
        sample: 'neutral',
        messages: {
          warm: "Hi {client}, I hope you're still loving your nails! You're coming up on fill time, and I'd hate for you to miss out on a spot. I have {time} open if you'd like it.",
          neutral: "Hi {client}, it's about time for your next appointment. I have {time} available. Reply here or use my booking link to reserve it.",
          firm: "Hi {client}, my calendar is filling up for the coming weeks. If you want to keep your usual rhythm, {time} is open right now. I can't hold it without a booking.",
        },
        dm: {
          warm: "Hi {client}, you're due for a fill soon! I have {time} open if you want it.",
          neutral: 'Hi {client}, time for your next appointment. I have {time} available.',
          firm: "Hi {client}, my calendar is filling up. {time} is open now, but I can't hold it without a booking.",
        },
      },
    ],
  },
  {
    id: 'boundaries',
    label: 'Boundaries',
    emoji: '🤍',
    situations: [
      {
        id: 'late-night-messages',
        label: 'Messages late at night',
        when: 'A client messages you outside your working hours and expects an answer.',
        fields: [],
        sample: 'warm',
        messages: {
          warm: "Hi {client}, thanks for your message! I switch my phone off in the evenings to rest, so I answer messages during my working hours. I'll always get back to you by the next business day. You can also book anytime through my booking link.",
          neutral: 'Hi {client}, I reply to messages during business hours only. Anything sent in the evening is answered the next working day. For bookings, my booking link is available at any hour.',
          firm: "Hi {client}, please keep messages to my business hours. I don't respond late at night, and several messages in a row won't get a faster reply. Bookings and changes go through my booking link.",
        },
      },
      {
        id: 'squeeze-in',
        label: 'Asking to squeeze in',
        when: 'A client asks for a slot on a day that is already full.',
        fields: ['time'],
        labels: { time: 'Your next opening' },
        sample: 'neutral',
        messages: {
          warm: "Hi {client}, I wish I could, but I'm fully booked that day and I don't want to rush your nails. My next opening is {time}. Shall I save it for you?",
          neutral: "Hi {client}, I don't have any availability at that time and I don't take squeeze-in appointments. The next open slot is {time}. Let me know if you'd like it.",
          firm: "Hi {client}, I'm not able to squeeze anyone in. Adding appointments makes my booked clients wait, so my schedule stays as it is. The next available time is {time}.",
        },
        dm: {
          warm: "Hi {client}! I'm fully booked that day, but I have {time} open. Want it?",
          neutral: 'Hi {client}, no availability then. Next open slot: {time}.',
          firm: "Hi {client}, I don't squeeze clients in. Next available time: {time}.",
        },
      },
      {
        id: 'extra-guests',
        label: 'Bringing extra guests or children',
        when: 'A client plans to come with friends, a partner or children.',
        fields: [],
        sample: 'warm',
        messages: {
          warm: "Hi {client}, I'm looking forward to seeing you! One small thing: my space is small and I work with sharp tools and strong products, so I ask clients to come alone. If childcare falls through, just message me and we'll find another time.",
          neutral: "Hi {client}, a reminder that appointments are for the booked client only. I'm not able to accommodate extra guests or children in the studio. Please plan accordingly, and tell me if you need to move your appointment.",
          firm: "Hi {client}, guests and children are not allowed during appointments, for safety and space reasons. If you arrive with someone, I won't be able to start the service and the appointment will count as a late cancellation.",
        },
      },
      {
        id: 'decline-client',
        label: 'Declining a client politely',
        when: 'You do not want to take on, or keep, a client.',
        fields: [],
        sample: 'neutral',
        messages: {
          warm: "Hi {client}, thank you for thinking of me. After some thought, I don't believe I'm the right nail tech for what you're looking for, and I'd rather be honest than disappoint you. I wish you all the best in finding a great fit.",
          neutral: "Hi {client}, thank you for your interest. I'm not able to take you on as a client at this time. I wish you the best in finding the right nail tech.",
          firm: "Hi {client}, I've decided not to continue booking appointments with you. This decision is final, so please don't send further booking requests. I wish you well.",
        },
      },
    ],
  },
];

export const ALL_SITUATIONS: Situation[] = SITUATION_GROUPS.flatMap((g) => g.situations);

export type TemplateValues = Record<'client' | FieldKey, string>;

/** Replaces every {placeholder} with its value. */
export function fillTemplate(text: string, values: TemplateValues): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? values[key as keyof TemplateValues] : match));
}

/** Values used for the plain-text samples on the page. */
export const SAMPLE_VALUES: TemplateValues = {
  client: 'Jess',
  deposit: '$20',
  hours: '24',
  time: 'Thursday at 2:00 PM',
  price: '$65',
  date: 'January 5',
  minutes: '10',
};
