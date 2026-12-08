import type { Locale } from './locales';

/** Features listed in the header menu (live in the current plan). Keys are navData feature slugs. */
export type NavMenuFeature = 'bookings' | 'deposits' | 'payments' | 'digital-products' | 'coaching' | 'link-in-bio' | 'audience-capture' | 'crm' | 'analytics';

/**
 * Copy of the marketing site (header, footer, landing page, plans), written by hand in each
 * language. The type makes a missing sentence a build error, so no language can fall behind.
 *
 * Wording choices, kept consistent across the site:
 *  - informal address everywhere (tu, tú, você, du): Nelsy talks to independent nail techs
 *  - FR: prothésiste ongulaire, acompte, lien en bio
 *  - ES: técnica de uñas, anticipo, link de la bio
 *  - PT (Brazil): nail designer, sinal, link na bio, agendamento
 *  - DE: Nageldesignerin, Anzahlung, Link in der Bio
 * The English text of the hero is the reference and must not be edited here
 * without asking.
 */
export interface SiteCopy {
  nav: {
    useCases: string; audiences: [string, string, string]; home: string; pricing: string; blog: string; affiliates: string; login: string; cta: string; openMenu: string; closeMenu: string; homeAria: string; mainAria: string;
    /** Header dropdowns (Features, Use cases). The pages they link to are in English for now. */
    menu: {
      features: string;
      /** Column titles of the Features menu: book and get paid, sell know-how, grow and manage. */
      groups: [string, string, string];
      items: Record<NavMenuFeature, [title: string, desc: string]>;
      audienceDescs: [string, string, string];
      goalsTitle: string;
      goals: [string, string];
      moreTitle: string;
      more: [string, string];
      demo: string;
      tools: string;
    };
  };
  footer: {
    tagline: string;
    product: string;
    resources: string;
    company: string;
    links: { bookings: string; deposits: string; payments: string; linkInBio: string; pricing: string; demo: string; blog: string; tools: string; bestApps: string; glossary: string; affiliates: string; contact: string; login: string };
    allPages: string;
    /** Shown next to "All pages" outside English: those pages are in English for now. Empty in English. */
    allPagesNote: string;
    privacy: string;
    terms: string;
    language: string;
  };
  landing: {
    eyebrow: string;
    hero: Record<'A', { title: string; sub: string }>;
    /** Words of the hero title that must stay together on one line ("all-in-one"). */
    heroKeepTogether: string[];
    commission: string;
    commissionAccent: string;
    continue: string;
    trialLine: (days: number) => string;
    heroAlt: string;
    skills: {
      title: [string, string];
      sub: string;
      lines: [string, string, string];
      cta: string;
      example: string;
      seeHow: string;
      personas: Record<'pro' | 'creator' | 'salon', { label: string; offerType: string; offer: string; photoAlt: string }>;
      thumbAlt: string;
      guideCover: [string, string];
      guideCoverAlt: string;
    };
    sell: {
      title: [string, string];
      sub: string;
      steps: [{ title: string; text: string }, { title: string; text: string }, { title: string; text: string }];
      cta: string;
      chips: [{ title: string; text: string }, { title: string; text: string }, { title: string; text: string }];
      demoAria: string;
      examplePage: (name: string) => string;
      seeDemo: string;
    };
    zero: { title: string; sub: string };
    allInOne: { title: string; sub: string; bubbles: [string, string, string, string, string] };
    simpler: { title: string; sub: string; rows: [string, string, string, string]; replaces: string; otherwise: string; join: string; perMonth: string; note: string; cta: string };
    closing: { features: [{ title: string; text: string }, { title: string; text: string }, { title: string; text: string }]; title: (days: number) => string; cta: string };
    plansTitle: string;
    faqTitle: string;
    faq: { q: string; a: string }[];
    final: { title: string; sub: string; cta: string };
    seo: { title: string; description: string; appDescription: string };
  };
  plans: {
    subSingle: (days: number) => string;
    monthly: string;
    yearly: string;
    billingAria: string;
    daysFree: (days: number) => string;
    planName: string;
    perMonth: string;
    afterTrial: (days: number) => string;
    billedMonthly: string;
    billedYearly: (total: string) => string;
    dueToday: string;
    startTrial: string;
    fineprint: string;
    /** Amount in US dollars the way each language writes it. */
    money: (amount: number) => string;
    /** Keyed like HIGHLIGHT_DETAILS in PlanPicker (the match string). */
    features: Record<'your booking page' | 'online payments' | 'email reminder' | '0% nelsy' | 'digital products' | 'online video' | 'shop my kit', { title: string; detail: string }>;
  };
}

const en: SiteCopy = {
  nav: { useCases: 'Use cases', audiences: ['Nail techs', 'Content creators', 'Nail salons'], home: 'Home', pricing: 'Pricing', blog: 'Blog', affiliates: 'Affiliates', login: 'Log in', cta: 'Start free trial', openMenu: 'Open menu', closeMenu: 'Close menu', homeAria: 'Nelsy home', mainAria: 'Main navigation',
    menu: {
      features: 'Features',
      groups: ['Book & get paid', 'Sell your know-how', 'Grow & manage'],
      items: {
        bookings: ['Bookings', 'Clients book your services 24/7.'],
        deposits: ['Deposits', 'Secure every appointment upfront.'],
        payments: ['Payments', 'Get paid online, straight to your bank.'],
        'digital-products': ['Digital products', 'Sell guides and templates from your page.'],
        coaching: ['Video sessions', 'Sell 1:1 calls, paid at booking.'],
        'link-in-bio': ['Link in bio', 'One page for your whole business.'],
        'audience-capture': ['Audience capture', 'Grow your email list with a free guide.'],
        crm: ['Clients', 'Every client and visit in one list.'],
        analytics: ['Analytics', 'Visits, bookings and revenue at a glance.'],
      },
      audienceDescs: ['Get booked and paid from your link in bio.', 'Turn your followers into clients and sales.', 'Bookings and payments for your whole team.'],
      goalsTitle: 'By goal',
      goals: ['Get booked from Instagram', 'Reduce no-shows'],
      moreTitle: 'More crafts',
      more: ['Lash techs', 'Independent beauty pros'],
      demo: 'See a live demo',
      tools: 'Free tools',
    },
  },
  footer: {
    tagline: 'Your all-in-one link for nail techs',
    product: 'Product',
    resources: 'Resources',
    company: 'Company',
    links: { bookings: 'Bookings', deposits: 'Deposits', payments: 'Payments', linkInBio: 'Link in bio', pricing: 'Pricing', demo: 'Live demo', blog: 'Blog', tools: 'Free tools', bestApps: 'Best booking apps', glossary: 'Glossary', affiliates: 'Affiliates', contact: 'Contact', login: 'Log in' },
    allPages: 'All pages',
    allPagesNote: '',
    privacy: 'Privacy',
    terms: 'Terms',
    language: 'Language',
  },
  landing: {
    eyebrow: 'Your all-in-one link for nail techs',
    hero: {
      A: { title: 'Meet Your\nAll-in-One Nail Tech\nStore', sub: 'Nelsy is the easiest way to get booked and paid.\nAll of your services, deposits, and bookings are now hosted within your link in bio.' },
    },
    heroKeepTogether: ['All-in-One', 'Nail Tech'],
    commission: 'Nelsy commission,',
    commissionAccent: 'always.',
    continue: 'Continue',
    trialLine: (d) => `${d}-day free trial · $0 today · Cancel anytime`,
    heroAlt: 'A Nelsy beauty creator page with bookings, a coaching session and a downloadable guide',
    skills: {
      title: ['Turn your skills', 'into income.'],
      sub: 'Your services, your know-how and your team, ready to book or buy.',
      lines: ['A gel set with a deposit.', 'A nail guide your followers buy.', 'A whole nail salon on one link.'],
      cta: 'Start your page',
      example: 'Example',
      seeHow: 'See how it works',
      personas: {
        pro: { label: 'Nail tech · Bookings', offerType: 'Booking · Deposit', offer: 'Gel-X full set', photoAlt: 'Nail tech in her studio checking a finished set of nails' },
        creator: { label: 'Nail tech · Creator', offerType: 'Digital guide', offer: 'Gel-X at home: the full guide', photoAlt: 'Smiling nail tech framing her face with her nail art for the camera' },
        salon: { label: 'Nail salon · Team', offerType: 'Team booking', offer: 'Book with your nail tech', photoAlt: 'Pink nail salon where a nail tech works while a client smiles' },
      },
      thumbAlt: 'Nude gel nail set',
      guideCover: ['Gel-X', 'at home'],
      guideCoverAlt: 'Gel-X at home guide cover',
    },
    sell: {
      title: ['Now give it', 'a place to sell.'],
      sub: 'Your own beauty store. One link. Everything you offer.',
      steps: [
        { title: 'Make it yours.', text: 'Pick a template, add your photos and colors, and put your services and products front and center.' },
        { title: 'Share it everywhere.', text: 'Put your link in your Instagram and TikTok bio, your stories, your DMs and your emails.' },
        { title: 'Nelsy handles the rest.', text: 'Booking, deposits or pay on arrival, checkout and delivery in one place, so you can spend more time on your craft.' },
      ],
      cta: 'Show me the plans',
      chips: [
        { title: 'New booking', text: 'Signature set · Sat 10:30' },
        { title: 'Deposit received', text: '$15 for Signature set' },
        { title: 'Guide sold', text: 'Nail care at home' },
      ],
      demoAria: 'Open the live demo page',
      examplePage: (name) => `${name}, example page`,
      seeDemo: 'See the live demo',
    },
    zero: { title: 'Nelsy commission.', sub: 'Keep more of every booking. Nelsy never takes a cut of your bookings or deposits. Only the usual card fees of online payments apply.' },
    allInOne: { title: 'Not Just Another Link in Bio 🚀', sub: 'Nelsy has everything you need to run your nail business. All in one place.', bubbles: ['BOOKINGS', 'DEPOSITS', 'DIGITAL PRODUCTS', 'VIDEO SESSIONS', 'SHOP MY KIT'] },
    simpler: {
      title: 'A Simpler Solution 💰',
      sub: 'No more paying for 4 different apps! Nelsy brings it all home.',
      rows: ['Link in bio', 'Booking page with deposits', 'Digital products store', 'Online video sessions'],
      replaces: 'Replaces',
      otherwise: 'What you’d spend otherwise',
      join: 'Join Nelsy',
      perMonth: '/mo',
      note: 'Monthly prices of the lowest paid plans (Beacons Creator, GlossGenius Standard, Payhip Plus, Zoom Pro), read on their websites on December 3, 2026.',
      cta: 'Start my free trial',
    },
    closing: {
      features: [
        { title: 'No Coding Required', text: 'Nelsy is the simplest way to get started. Your booking page is ready in a few minutes.' },
        { title: 'Easy Checkout', text: 'Clients pick a service and a time, then pay their deposit in a few taps.' },
        { title: 'Reminders Sent for You', text: 'Nelsy emails each client a reminder 24 hours before the appointment.' },
      ],
      title: (d) => `Try Nelsy for ${d} days free`,
      cta: 'Start my trial',
    },
    plansTitle: 'Choose your plan',
    faqTitle: 'Your questions, answered',
    faq: [
      { q: 'What can I sell with Nelsy?', a: 'Your nail services, with online booking, deposits and payments, all from one link you share in your bio. You can also sell digital guides, share free resources, offer online video sessions and recommend your favorite products in Shop my kit.' },
      { q: 'Do I need a website or technical skills?', a: 'No. Pick a template, add your services and photos, and your page is ready to share. No code, no website needed.' },
      { q: 'Does Nelsy take a cut of my sales?', a: 'No. Nelsy charges 0% commission on your bookings and sales. You pay your plan, and standard payment processing fees apply to online payments.' },
      { q: 'How does the free trial work?', a: 'You get 14 days free and pay $0 today. You add a card to start and it is charged only after the trial. Cancel anytime before that and you pay nothing.' },
      { q: 'How much does Nelsy cost?', a: 'One plan: $29.99 a month, or $25 a month billed yearly. It includes your booking page, deposits, online payments and email reminders, with 0% Nelsy commission. The first 14 days are free: your card is charged only after the trial.' },
      { q: 'Can clients pay at the appointment instead of online?', a: 'Yes. For each service you choose pay on arrival, a deposit, or full payment upfront, and you can record cash or card payments taken at the studio.' },
    ],
    final: { title: 'Start your free trial', sub: 'Your bookings, deposits and payments. One link.', cta: 'Get started' },
    seo: {
      title: 'Nelsy: The All-in-One Booking Link for Nail Techs',
      description: 'Take bookings with deposits and get paid from your link in bio. 0% Nelsy commission. Try it free for 14 days.',
      appDescription: 'The all-in-one booking link for nail techs: online bookings with deposits or pay on arrival, email reminders and payments, with 0% Nelsy commission.',
    },
  },
  plans: {
    subSingle: (d) => `One plan, everything included. Free for ${d} days, $0 today.`,
    monthly: 'Monthly',
    yearly: 'Yearly',
    billingAria: 'Billing period',
    daysFree: (d) => `${d} days free`,
    planName: 'Independent',
    perMonth: '/mo',
    afterTrial: (d) => `After ${d}-day free trial`,
    billedMonthly: 'Billed monthly',
    billedYearly: (t) => `Billed yearly (${t})`,
    dueToday: 'Due today:',
    startTrial: 'Start my free trial',
    fineprint: 'Prices shown in USD. Standard payment processing fees apply. 0% Nelsy commission.',
    money: (n) => `$${n.toLocaleString('en-US')}`,
    features: {
      'your booking page': { title: 'Your booking page', detail: 'In your link in bio, with your photos, services and colors' },
      'online payments': { title: 'Payments and deposits', detail: 'Take a deposit or the full price when clients book' },
      'email reminder': { title: 'Email reminders', detail: 'Clients get an email reminder 24 hours before each appointment' },
      '0% nelsy': { title: '0% Nelsy commission', detail: 'Keep what you earn. Standard processing fees apply' },
      'digital products': { title: 'Digital products', detail: 'Sell your guides and templates, or offer a free one to grow your list' },
      'online video': { title: 'Online video sessions', detail: 'Sell 1:1 lessons and consultations by video call' },
      'shop my kit': { title: 'Shop my kit', detail: 'Recommend the products you use with your affiliate links' },
    },
  },
};

const fr: SiteCopy = {
  nav: { useCases: 'Pour qui', audiences: ['Prothésistes ongulaires', 'Créatrices de contenu', 'Salons'], home: 'Accueil', pricing: 'Tarifs', blog: 'Blog', affiliates: 'Parrainage', login: 'Connexion', cta: 'Essai gratuit', openMenu: 'Ouvrir le menu', closeMenu: 'Fermer le menu', homeAria: 'Accueil Nelsy', mainAria: 'Navigation principale',
    menu: {
      features: 'Fonctionnalités',
      groups: ['Réserver et encaisser', 'Vendre ton savoir-faire', 'Grandir et gérer'],
      items: {
        bookings: ['Réservations', 'Tes clientes réservent 24 h/24.'],
        deposits: ['Acomptes', 'Chaque rendez-vous sécurisé à l’avance.'],
        payments: ['Paiements', 'Paiement en ligne, versé sur ton compte.'],
        'digital-products': ['Produits numériques', 'Vends guides et modèles depuis ta page.'],
        coaching: ['Séances vidéo', 'Vends des appels en tête-à-tête, payés à la réservation.'],
        'link-in-bio': ['Lien en bio', 'Une seule page pour toute ton activité.'],
        'audience-capture': ['Collecte de contacts', 'Fais grandir ta liste avec un guide gratuit.'],
        crm: ['Clientes', 'Toutes tes clientes et leurs visites au même endroit.'],
        analytics: ['Statistiques', 'Visites, réservations et revenus en un coup d’œil.'],
      },
      audienceDescs: ['Fais-toi réserver et payer depuis ton lien en bio.', 'Transforme tes abonnées en clientes et en ventes.', 'Réservations et paiements pour toute ton équipe.'],
      goalsTitle: 'Par objectif',
      goals: ['Remplir ton agenda via Instagram', 'Réduire les rendez-vous manqués'],
      moreTitle: 'Autres métiers',
      more: ['Techniciennes cils', 'Pros beauté indépendantes'],
      demo: 'Voir une démo',
      tools: 'Outils gratuits',
    },
  },
  footer: {
    tagline: 'Ton lien tout-en-un de prothésiste ongulaire',
    product: 'Produit',
    resources: 'Ressources',
    company: 'Nelsy',
    links: { bookings: 'Réservations', deposits: 'Acomptes', payments: 'Paiements', linkInBio: 'Lien en bio', pricing: 'Tarifs', demo: 'Démo en direct', blog: 'Blog', tools: 'Outils gratuits', bestApps: 'Meilleures applis de réservation', glossary: 'Glossaire', affiliates: 'Parrainage', contact: 'Contact', login: 'Connexion' },
    allPages: 'Toutes les pages',
    allPagesNote: 'en anglais',
    privacy: 'Confidentialité',
    terms: 'Conditions',
    language: 'Langue',
  },
  landing: {
    eyebrow: 'Ton lien tout-en-un de prothésiste ongulaire',
    hero: {
      A: { title: 'Le lien tout-en-un des prothésistes ongulaires.', sub: 'Nelsy est le moyen le plus simple de te faire réserver et payer.\nToutes tes prestations, tes réservations et tes acomptes, réunis dans ton lien en bio.' },
    },
    heroKeepTogether: ['tout-en-un', 'Le lien'],
    commission: 'de commission Nelsy,',
    commissionAccent: 'pour toujours.',
    continue: 'Continuer',
    trialLine: (d) => `${d} jours d'essai gratuit · 0 $ aujourd'hui · Annulation à tout moment`,
    heroAlt: 'Une page Nelsy de créatrice beauté avec des réservations, une séance de coaching et un guide à télécharger',
    skills: {
      title: ['Transforme ton savoir-faire', 'en revenus.'],
      sub: 'Tes prestations, ton expertise et ton équipe, prêtes à être réservées ou achetées.',
      lines: ['Une pose gel avec acompte.', 'Un guide ongles que tes abonnées achètent.', 'Tout un salon sur un seul lien.'],
      cta: 'Créer ma page',
      example: 'Exemple',
      seeHow: 'Voir comment ça marche',
      personas: {
        pro: { label: 'Prothésiste ongulaire · Réservations', offerType: 'Réservation · Acompte', offer: 'Pose complète Gel-X', photoAlt: 'Prothésiste ongulaire dans son studio qui vérifie une pose terminée' },
        creator: { label: 'Prothésiste ongulaire · Créatrice', offerType: 'Guide numérique', offer: 'Le Gel-X à la maison : le guide complet', photoAlt: 'Prothésiste ongulaire souriante qui encadre son visage avec son nail art face à la caméra' },
        salon: { label: 'Salon d’ongles · Équipe', offerType: 'Réservation en équipe', offer: 'Réserve avec ta prothésiste', photoAlt: 'Salon d’ongles rose où une prothésiste travaille pendant qu’une cliente sourit' },
      },
      thumbAlt: 'Pose gel nude',
      guideCover: ['Gel-X', 'à la maison'],
      guideCoverAlt: 'Couverture du guide Gel-X à la maison',
    },
    sell: {
      title: ['Donne-lui maintenant', 'un endroit où vendre.'],
      sub: 'Ta propre boutique beauté. Un seul lien. Tout ce que tu proposes.',
      steps: [
        { title: 'Fais-en ta page.', text: 'Choisis un modèle, ajoute tes photos et tes couleurs, et mets tes prestations et tes produits en avant.' },
        { title: 'Partage-la partout.', text: 'Mets ton lien dans ta bio Instagram et TikTok, tes stories, tes DM et tes e-mails.' },
        { title: 'Nelsy s’occupe du reste.', text: 'Réservation, acompte ou paiement sur place, encaissement et livraison au même endroit, pour que tu passes plus de temps sur ton métier.' },
      ],
      cta: 'Voir les tarifs',
      chips: [
        { title: 'Nouvelle réservation', text: 'Pose signature · sam. 10:30' },
        { title: 'Acompte reçu', text: '15 $ pour la pose signature' },
        { title: 'Guide vendu', text: 'Soin des ongles à la maison' },
      ],
      demoAria: 'Ouvrir la page de démo en direct',
      examplePage: (name) => `${name}, page d’exemple`,
      seeDemo: 'Voir la démo en direct',
    },
    zero: { title: 'de commission Nelsy.', sub: 'Garde plus sur chaque réservation. Nelsy ne prend jamais de part sur tes réservations ni sur tes acomptes. Seuls les frais de carte habituels des paiements en ligne s’appliquent.' },
    allInOne: { title: 'Bien plus qu’un lien en bio 🚀', sub: 'Nelsy a tout ce qu’il te faut pour gérer ton activité. Au même endroit.', bubbles: ['RÉSERVATIONS', 'ACOMPTES', 'PRODUITS NUMÉRIQUES', 'SÉANCES VIDÉO', 'SHOP MY KIT'] },
    simpler: {
      title: 'Une solution plus simple 💰',
      sub: 'Fini de payer 4 applis différentes ! Nelsy réunit tout.',
      rows: ['Lien en bio', 'Page de réservation avec acomptes', 'Boutique de produits numériques', 'Séances vidéo en ligne'],
      replaces: 'Remplace',
      otherwise: 'Ce que tu paierais ailleurs',
      join: 'Rejoins Nelsy',
      perMonth: '/mois',
      note: 'Prix mensuels des offres payantes les moins chères (Beacons Creator, GlossGenius Standard, Payhip Plus, Zoom Pro), relevés sur leurs sites le 3 décembre 2026.',
      cta: 'Commencer mon essai gratuit',
    },
    closing: {
      features: [
        { title: 'Aucun code', text: 'Nelsy est le moyen le plus simple de te lancer. Ta page de réservation est prête en quelques minutes.' },
        { title: 'Paiement facile', text: 'Ta cliente choisit sa prestation et son horaire, puis paie son acompte en quelques gestes.' },
        { title: 'Rappels envoyés pour toi', text: 'Nelsy envoie un rappel par e-mail à chaque cliente 24 heures avant le rendez-vous.' },
      ],
      title: (d) => `Essaie Nelsy gratuitement pendant ${d} jours`,
      cta: 'Commencer mon essai',
    },
    plansTitle: 'Choisis ton offre',
    faqTitle: 'Les réponses à tes questions',
    faq: [
      { q: 'Que puis-je vendre avec Nelsy ?', a: 'Tes prestations d’ongles, avec la réservation en ligne, les acomptes et les paiements, le tout depuis un seul lien à partager dans ta bio. Tu peux aussi vendre des guides numériques, partager des ressources gratuites, proposer des séances vidéo en ligne et recommander tes produits préférés dans Shop my kit.' },
      { q: 'Ai-je besoin d’un site web ou de compétences techniques ?', a: 'Non. Choisis un modèle, ajoute tes prestations et tes photos, et ta page est prête à être partagée. Pas de code, pas de site web.' },
      { q: 'Nelsy prend-elle une commission sur mes ventes ?', a: 'Non. Nelsy prélève 0 % de commission sur tes réservations et tes ventes. Tu paies ton abonnement, et les frais de traitement standards s’appliquent aux paiements en ligne.' },
      { q: 'Comment fonctionne l’essai gratuit ?', a: 'Tu as 14 jours gratuits et tu paies 0 $ aujourd’hui. Tu ajoutes ta carte pour commencer et elle n’est débitée qu’après l’essai. Annule quand tu veux avant cette date et tu ne paies rien.' },
      { q: 'Combien coûte Nelsy ?', a: 'Une seule offre : 29,99 $ par mois, ou 25 $ par mois avec la facturation annuelle. Elle comprend ta page de réservation, les acomptes, les paiements en ligne et les rappels par e-mail, avec 0 % de commission Nelsy. Les 14 premiers jours sont gratuits : ta carte n’est débitée qu’après l’essai.' },
      { q: 'Mes clientes peuvent-elles payer au rendez-vous plutôt qu’en ligne ?', a: 'Oui. Pour chaque prestation, tu choisis le paiement sur place, un acompte ou le paiement complet à la réservation, et tu peux enregistrer les paiements en espèces ou par carte reçus au salon.' },
    ],
    final: { title: 'Commence ton essai gratuit', sub: 'Tes réservations, tes acomptes et tes paiements. Un seul lien.', cta: 'Commencer' },
    seo: {
      title: 'Nelsy : le lien de réservation des prothésistes ongulaires',
      description: 'Prends des réservations avec acompte et fais-toi payer depuis ton lien en bio. 0 % de commission Nelsy. 14 jours gratuits.',
      appDescription: 'Le lien de réservation tout-en-un des prothésistes ongulaires : réservations en ligne avec acompte ou paiement sur place, rappels par e-mail et paiements, avec 0 % de commission Nelsy.',
    },
  },
  plans: {
    subSingle: (d) => `Une seule offre, tout compris. Gratuit pendant ${d} jours, 0 $ aujourd’hui.`,
    monthly: 'Mensuel',
    yearly: 'Annuel',
    billingAria: 'Période de facturation',
    daysFree: (d) => `${d} jours gratuits`,
    planName: 'Indépendante',
    perMonth: '/mois',
    afterTrial: (d) => `Après ${d} jours d’essai gratuit`,
    billedMonthly: 'Facturation mensuelle',
    billedYearly: (t) => `Facturation annuelle (${t})`,
    dueToday: 'À payer aujourd’hui :',
    startTrial: 'Commencer mon essai gratuit',
    fineprint: 'Prix affichés en dollars américains (USD). Les frais de traitement standards s’appliquent. 0 % de commission Nelsy.',
    money: (n) => `${n.toLocaleString('fr-FR')} $`,
    features: {
      'your booking page': { title: 'Ta page de réservation', detail: 'Dans ton lien en bio, avec tes photos, tes prestations et tes couleurs' },
      'online payments': { title: 'Paiements et acomptes', detail: 'Demande un acompte ou le prix complet à la réservation' },
      'email reminder': { title: 'Rappels par e-mail', detail: 'Tes clientes reçoivent un rappel par e-mail 24 heures avant chaque rendez-vous' },
      '0% nelsy': { title: '0 % de commission Nelsy', detail: 'Garde ce que tu gagnes. Les frais de traitement standards s’appliquent' },
      'digital products': { title: 'Produits numériques', detail: 'Vends tes guides et tes modèles, ou offres-en un pour agrandir ta liste de contacts' },
      'online video': { title: 'Séances en visio', detail: 'Vends des cours particuliers et des consultations en appel vidéo' },
      'shop my kit': { title: 'Shop my kit', detail: 'Recommande les produits que tu utilises avec tes liens d’affiliation' },
    },
  },
};

const es: SiteCopy = {
  nav: { useCases: 'Para quién', audiences: ['Técnicas de uñas', 'Creadoras de contenido', 'Salones'], home: 'Inicio', pricing: 'Precios', blog: 'Blog', affiliates: 'Afiliados', login: 'Iniciar sesión', cta: 'Prueba gratis', openMenu: 'Abrir menú', closeMenu: 'Cerrar menú', homeAria: 'Inicio de Nelsy', mainAria: 'Navegación principal',
    menu: {
      features: 'Funciones',
      groups: ['Reservar y cobrar', 'Vende lo que sabes', 'Crece y gestiona'],
      items: {
        bookings: ['Reservas', 'Tus clientas reservan 24/7.'],
        deposits: ['Depósitos', 'Asegura cada cita por adelantado.'],
        payments: ['Pagos', 'Cobra en línea, directo a tu banco.'],
        'digital-products': ['Productos digitales', 'Vende guías y plantillas desde tu página.'],
        coaching: ['Sesiones por video', 'Vende llamadas 1:1, pagadas al reservar.'],
        'link-in-bio': ['Link en bio', 'Una página para todo tu negocio.'],
        'audience-capture': ['Captación de audiencia', 'Haz crecer tu lista con una guía gratis.'],
        crm: ['Clientas', 'Todas tus clientas y visitas en una lista.'],
        analytics: ['Estadísticas', 'Visitas, reservas e ingresos de un vistazo.'],
      },
      audienceDescs: ['Recibe reservas y pagos desde tu link en bio.', 'Convierte a tus seguidoras en clientas y ventas.', 'Reservas y pagos para todo tu equipo.'],
      goalsTitle: 'Por objetivo',
      goals: ['Consigue reservas desde Instagram', 'Reduce las ausencias'],
      moreTitle: 'Más oficios',
      more: ['Técnicas de pestañas', 'Profesionales de belleza independientes'],
      demo: 'Ver una demo',
      tools: 'Herramientas gratis',
    },
  },
  footer: {
    tagline: 'Tu link todo en uno para técnicas de uñas',
    product: 'Producto',
    resources: 'Recursos',
    company: 'Nelsy',
    links: { bookings: 'Reservas', deposits: 'Anticipos', payments: 'Pagos', linkInBio: 'Link en la bio', pricing: 'Precios', demo: 'Demo en vivo', blog: 'Blog', tools: 'Herramientas gratis', bestApps: 'Mejores apps de reservas', glossary: 'Glosario', affiliates: 'Afiliados', contact: 'Contacto', login: 'Iniciar sesión' },
    allPages: 'Todas las páginas',
    allPagesNote: 'en inglés',
    privacy: 'Privacidad',
    terms: 'Términos',
    language: 'Idioma',
  },
  landing: {
    eyebrow: 'Tu link todo en uno para técnicas de uñas',
    hero: {
      A: { title: 'El link todo en uno para técnicas de uñas.', sub: 'Nelsy es la forma más fácil de recibir reservas y cobrar.\nTodos tus servicios, reservas y anticipos, ahora en el link de tu bio.' },
    },
    heroKeepTogether: ['todo en uno', 'técnicas de uñas'],
    commission: 'de comisión de Nelsy,',
    commissionAccent: 'siempre.',
    continue: 'Continuar',
    trialLine: (d) => `${d} días de prueba gratis · $0 hoy · Cancela cuando quieras`,
    heroAlt: 'Una página de Nelsy de una creadora de belleza con reservas, una sesión de coaching y una guía descargable',
    skills: {
      title: ['Convierte tu talento', 'en ingresos.'],
      sub: 'Tus servicios, tu experiencia y tu equipo, listos para reservar o comprar.',
      lines: ['Un set de gel con anticipo.', 'Una guía de uñas que compran tus seguidoras.', 'Todo un salón de uñas en un solo link.'],
      cta: 'Crea tu página',
      example: 'Ejemplo',
      seeHow: 'Mira cómo funciona',
      personas: {
        pro: { label: 'Técnica de uñas · Reservas', offerType: 'Reserva · Anticipo', offer: 'Set completo de Gel-X', photoAlt: 'Técnica de uñas en su estudio revisando un set de uñas terminado' },
        creator: { label: 'Técnica de uñas · Creadora', offerType: 'Guía digital', offer: 'Gel-X en casa: la guía completa', photoAlt: 'Técnica de uñas sonriente que enmarca su rostro con su nail art frente a la cámara' },
        salon: { label: 'Salón de uñas · Equipo', offerType: 'Reserva en equipo', offer: 'Reserva con tu técnica de uñas', photoAlt: 'Salón de uñas rosa donde una técnica trabaja mientras una clienta sonríe' },
      },
      thumbAlt: 'Set de uñas de gel nude',
      guideCover: ['Gel-X', 'en casa'],
      guideCoverAlt: 'Portada de la guía Gel-X en casa',
    },
    sell: {
      title: ['Ahora dale', 'un lugar donde vender.'],
      sub: 'Tu propia tienda de belleza. Un solo link. Todo lo que ofreces.',
      steps: [
        { title: 'Hazla tuya.', text: 'Elige una plantilla, añade tus fotos y tus colores, y pon tus servicios y productos en primer plano.' },
        { title: 'Compártela en todas partes.', text: 'Pon tu link en tu bio de Instagram y TikTok, en tus historias, tus mensajes y tus correos.' },
        { title: 'Nelsy se encarga del resto.', text: 'Reserva, anticipo o pago en el local, cobro y entrega en un solo lugar, para que dediques más tiempo a tu oficio.' },
      ],
      cta: 'Ver los planes',
      chips: [
        { title: 'Nueva reserva', text: 'Set signature · sáb 10:30' },
        { title: 'Anticipo recibido', text: '$15 por el set signature' },
        { title: 'Guía vendida', text: 'Cuidado de uñas en casa' },
      ],
      demoAria: 'Abrir la página de demo en vivo',
      examplePage: (name) => `${name}, página de ejemplo`,
      seeDemo: 'Ver la demo en vivo',
    },
    zero: { title: 'de comisión Nelsy.', sub: 'Quédate con más de cada reserva. Nelsy nunca se lleva una parte de tus reservas ni de tus anticipos. Solo se aplican las comisiones de tarjeta habituales de los pagos online.' },
    allInOne: { title: 'Mucho más que un link en la bio 🚀', sub: 'Nelsy tiene todo lo que necesitas para llevar tu negocio de uñas. Todo en un solo lugar.', bubbles: ['RESERVAS', 'ANTICIPOS', 'PRODUCTOS DIGITALES', 'SESIONES DE VIDEO', 'SHOP MY KIT'] },
    simpler: {
      title: 'Una solución más simple 💰',
      sub: '¡Se acabó pagar 4 apps distintas! Nelsy lo reúne todo.',
      rows: ['Link en la bio', 'Página de reservas con anticipos', 'Tienda de productos digitales', 'Sesiones de video online'],
      replaces: 'Reemplaza a',
      otherwise: 'Lo que pagarías por separado',
      join: 'Únete a Nelsy',
      perMonth: '/mes',
      note: 'Precios mensuales de los planes de pago más baratos (Beacons Creator, GlossGenius Standard, Payhip Plus, Zoom Pro), consultados en sus sitios web el 3 de diciembre de 2026.',
      cta: 'Empezar mi prueba gratis',
    },
    closing: {
      features: [
        { title: 'Sin programar', text: 'Nelsy es la forma más simple de empezar. Tu página de reservas está lista en pocos minutos.' },
        { title: 'Pago fácil', text: 'Tu clienta elige el servicio y la hora, y paga su anticipo en unos pocos toques.' },
        { title: 'Recordatorios automáticos', text: 'Nelsy envía a cada clienta un recordatorio por email 24 horas antes de la cita.' },
      ],
      title: (d) => `Prueba Nelsy gratis durante ${d} días`,
      cta: 'Empezar mi prueba',
    },
    plansTitle: 'Elige tu plan',
    faqTitle: 'Respuestas a tus preguntas',
    faq: [
      { q: '¿Qué puedo vender con Nelsy?', a: 'Tus servicios de uñas, con reservas online, anticipos y pagos, todo desde un solo link que compartes en tu bio. También puedes vender guías digitales, compartir recursos gratis, ofrecer sesiones de video online y recomendar tus productos favoritos en Shop my kit.' },
      { q: '¿Necesito una página web o conocimientos técnicos?', a: 'No. Elige una plantilla, añade tus servicios y tus fotos, y tu página queda lista para compartir. Sin código y sin página web.' },
      { q: '¿Nelsy se queda con una parte de mis ventas?', a: 'No. Nelsy cobra 0 % de comisión sobre tus reservas y tus ventas. Pagas tu plan, y a los pagos online se les aplican las comisiones estándar de procesamiento.' },
      { q: '¿Cómo funciona la prueba gratis?', a: 'Tienes 14 días gratis y pagas $0 hoy. Añades tu tarjeta para empezar y solo se cobra después de la prueba. Cancela cuando quieras antes de esa fecha y no pagas nada.' },
      { q: '¿Cuánto cuesta Nelsy?', a: 'Un solo plan: $29.99 al mes, o $25 al mes con facturación anual. Incluye tu página de reservas, anticipos, pagos online y recordatorios por correo, con 0 % de comisión de Nelsy. Los primeros 14 días son gratis: tu tarjeta solo se cobra después de la prueba.' },
      { q: '¿Mis clientas pueden pagar en la cita en lugar de pagar online?', a: 'Sí. Para cada servicio eliges pago en el local, un anticipo o el pago completo al reservar, y puedes registrar los pagos en efectivo o con tarjeta que recibes en el salón.' },
    ],
    final: { title: 'Empieza tu prueba gratis', sub: 'Tus reservas, anticipos y pagos. Un solo link.', cta: 'Empezar' },
    seo: {
      title: 'Nelsy: el link de reservas todo en uno para técnicas de uñas',
      description: 'Recibe reservas con anticipo y cobra desde el link de tu bio. 0 % de comisión de Nelsy. Pruébalo gratis 14 días.',
      appDescription: 'El link de reservas todo en uno para técnicas de uñas: reservas online con anticipo o pago en el local, recordatorios por correo y pagos, con 0 % de comisión de Nelsy.',
    },
  },
  plans: {
    subSingle: (d) => `Un solo plan, todo incluido. Gratis durante ${d} días, 0 $ hoy.`,
    monthly: 'Mensual',
    yearly: 'Anual',
    billingAria: 'Período de facturación',
    daysFree: (d) => `${d} días gratis`,
    planName: 'Independiente',
    perMonth: '/mes',
    afterTrial: (d) => `Después de ${d} días de prueba gratis`,
    billedMonthly: 'Facturación mensual',
    billedYearly: (t) => `Facturación anual (${t})`,
    dueToday: 'A pagar hoy:',
    startTrial: 'Empezar mi prueba gratis',
    fineprint: 'Precios en dólares estadounidenses (USD). Se aplican las comisiones estándar de procesamiento de pagos. 0 % de comisión de Nelsy.',
    money: (n) => `$${n.toLocaleString('en-US')}`,
    features: {
      'your booking page': { title: 'Tu página de reservas', detail: 'En el link de tu bio, con tus fotos, tus servicios y tus colores' },
      'online payments': { title: 'Pagos y anticipos', detail: 'Cobra un anticipo o el precio completo al reservar' },
      'email reminder': { title: 'Recordatorios por correo', detail: 'Tus clientas reciben un recordatorio por correo 24 horas antes de cada cita' },
      '0% nelsy': { title: '0 % de comisión de Nelsy', detail: 'Quédate con lo que ganas. Se aplican las comisiones estándar de procesamiento' },
      'digital products': { title: 'Productos digitales', detail: 'Vende tus guías y plantillas, o regala una para hacer crecer tu lista de contactos' },
      'online video': { title: 'Sesiones por videollamada', detail: 'Vende clases individuales y asesorías por videollamada' },
      'shop my kit': { title: 'Shop my kit', detail: 'Recomienda los productos que usas con tus links de afiliada' },
    },
  },
};

const pt: SiteCopy = {
  nav: { useCases: 'Para quem', audiences: ['Nail designers', 'Criadoras de conteúdo', 'Salões'], home: 'Início', pricing: 'Preços', blog: 'Blog', affiliates: 'Afiliados', login: 'Entrar', cta: 'Teste grátis', openMenu: 'Abrir menu', closeMenu: 'Fechar menu', homeAria: 'Início da Nelsy', mainAria: 'Navegação principal',
    menu: {
      features: 'Recursos',
      groups: ['Agendar e receber', 'Venda o que você sabe', 'Cresça e gerencie'],
      items: {
        bookings: ['Agendamentos', 'Suas clientes agendam 24 horas por dia.'],
        deposits: ['Sinal', 'Garanta cada horário com antecedência.'],
        payments: ['Pagamentos', 'Receba online, direto na sua conta.'],
        'digital-products': ['Produtos digitais', 'Venda guias e modelos pela sua página.'],
        coaching: ['Sessões por vídeo', 'Venda chamadas individuais, pagas no agendamento.'],
        'link-in-bio': ['Link na bio', 'Uma página para todo o seu negócio.'],
        'audience-capture': ['Captação de público', 'Aumente sua lista com um guia grátis.'],
        crm: ['Clientes', 'Todas as clientes e visitas em uma lista.'],
        analytics: ['Estatísticas', 'Visitas, agendamentos e receita num relance.'],
      },
      audienceDescs: ['Receba agendamentos e pagamentos pelo link na bio.', 'Transforme seguidoras em clientes e vendas.', 'Agendamentos e pagamentos para toda a equipe.'],
      goalsTitle: 'Por objetivo',
      goals: ['Agendamentos pelo Instagram', 'Menos faltas'],
      moreTitle: 'Outras profissões',
      more: ['Lash designers', 'Profissionais de beleza independentes'],
      demo: 'Ver uma demo',
      tools: 'Ferramentas grátis',
    },
  },
  footer: {
    tagline: 'Seu link completo de nail designer',
    product: 'Produto',
    resources: 'Recursos',
    company: 'Nelsy',
    links: { bookings: 'Agendamentos', deposits: 'Sinal', payments: 'Pagamentos', linkInBio: 'Link na bio', pricing: 'Preços', demo: 'Demo ao vivo', blog: 'Blog', tools: 'Ferramentas grátis', bestApps: 'Melhores apps de agendamento', glossary: 'Glossário', affiliates: 'Afiliados', contact: 'Contato', login: 'Entrar' },
    allPages: 'Todas as páginas',
    allPagesNote: 'em inglês',
    privacy: 'Privacidade',
    terms: 'Termos',
    language: 'Idioma',
  },
  landing: {
    eyebrow: 'Seu link completo de nail designer',
    hero: {
      A: { title: 'O link tudo em um para nail designers.', sub: 'A Nelsy é o jeito mais fácil de receber agendamentos e pagamentos.\nTodos os seus serviços, agendamentos e sinais, agora no seu link na bio.' },
    },
    heroKeepTogether: ['tudo em um', 'nail designers'],
    commission: 'de comissão da Nelsy,',
    commissionAccent: 'sempre.',
    continue: 'Continuar',
    trialLine: (d) => `${d} dias de teste grátis · US$ 0 hoje · Cancele quando quiser`,
    heroAlt: 'Uma página Nelsy de criadora de beleza com agendamentos, uma sessão de mentoria e um guia para baixar',
    skills: {
      title: ['Transforme seu talento', 'em renda.'],
      sub: 'Seus serviços, seu conhecimento e sua equipe, prontos para agendar ou comprar.',
      lines: ['Um alongamento em gel com sinal.', 'Um guia de unhas que suas seguidoras compram.', 'Um salão inteiro em um só link.'],
      cta: 'Criar minha página',
      example: 'Exemplo',
      seeHow: 'Veja como funciona',
      personas: {
        pro: { label: 'Nail designer · Agendamentos', offerType: 'Agendamento · Sinal', offer: 'Alongamento completo em Gel-X', photoAlt: 'Nail designer no estúdio conferindo um alongamento finalizado' },
        creator: { label: 'Nail designer · Criadora', offerType: 'Guia digital', offer: 'Gel-X em casa: o guia completo', photoAlt: 'Nail designer sorridente emoldurando o rosto com sua nail art para a câmera' },
        salon: { label: 'Salão de unhas · Equipe', offerType: 'Agendamento em equipe', offer: 'Agende com sua nail designer', photoAlt: 'Salão de unhas rosa onde uma nail designer trabalha enquanto uma cliente sorri' },
      },
      thumbAlt: 'Unhas em gel nude',
      guideCover: ['Gel-X', 'em casa'],
      guideCoverAlt: 'Capa do guia Gel-X em casa',
    },
    sell: {
      title: ['Agora dê a ele', 'um lugar para vender.'],
      sub: 'Sua própria loja de beleza. Um só link. Tudo o que você oferece.',
      steps: [
        { title: 'Deixe com a sua cara.', text: 'Escolha um modelo, adicione suas fotos e cores, e coloque seus serviços e produtos em destaque.' },
        { title: 'Compartilhe em todo lugar.', text: 'Coloque seu link na bio do Instagram e do TikTok, nos stories, nas DMs e nos e-mails.' },
        { title: 'A Nelsy cuida do resto.', text: 'Agendamento, sinal ou pagamento no local, cobrança e entrega em um só lugar, para você dedicar mais tempo ao seu trabalho.' },
      ],
      cta: 'Ver os planos',
      chips: [
        { title: 'Novo agendamento', text: 'Unhas signature · sáb. 10:30' },
        { title: 'Sinal recebido', text: 'US$ 15 pelas unhas signature' },
        { title: 'Guia vendido', text: 'Cuidado com as unhas em casa' },
      ],
      demoAria: 'Abrir a página de demo ao vivo',
      examplePage: (name) => `${name}, página de exemplo`,
      seeDemo: 'Ver a demo ao vivo',
    },
    zero: { title: 'de comissão Nelsy.', sub: 'Fique com mais de cada agendamento. A Nelsy nunca fica com uma parte dos seus agendamentos nem dos seus sinais. Só se aplicam as taxas normais de cartão dos pagamentos online.' },
    allInOne: { title: 'Muito mais que um link na bio 🚀', sub: 'A Nelsy tem tudo o que você precisa para tocar o seu negócio de unhas. Tudo em um só lugar.', bubbles: ['AGENDAMENTOS', 'SINAIS', 'PRODUTOS DIGITAIS', 'SESSÕES DE VÍDEO', 'SHOP MY KIT'] },
    simpler: {
      title: 'Uma solução mais simples 💰',
      sub: 'Chega de pagar 4 apps diferentes! A Nelsy junta tudo.',
      rows: ['Link na bio', 'Página de agendamento com sinal', 'Loja de produtos digitais', 'Sessões de vídeo online'],
      replaces: 'Substitui',
      otherwise: 'O que você gastaria por fora',
      join: 'Venha para a Nelsy',
      perMonth: '/mês',
      note: 'Preços mensais dos planos pagos mais baratos (Beacons Creator, GlossGenius Standard, Payhip Plus, Zoom Pro), consultados nos sites deles em 3 de dezembro de 2026.',
      cta: 'Começar meu teste grátis',
    },
    closing: {
      features: [
        { title: 'Sem programação', text: 'A Nelsy é o jeito mais simples de começar. Sua página de agendamento fica pronta em poucos minutos.' },
        { title: 'Pagamento fácil', text: 'Sua cliente escolhe o serviço e o horário e paga o sinal em poucos toques.' },
        { title: 'Lembretes automáticos', text: 'A Nelsy envia um lembrete por e-mail para cada cliente 24 horas antes do horário.' },
      ],
      title: (d) => `Teste a Nelsy grátis por ${d} dias`,
      cta: 'Começar meu teste',
    },
    plansTitle: 'Escolha seu plano',
    faqTitle: 'Respostas para suas dúvidas',
    faq: [
      { q: 'O que posso vender com a Nelsy?', a: 'Seus serviços de unhas, com agendamento online, sinal e pagamentos, tudo em um só link que você compartilha na bio. Você também pode vender guias digitais, compartilhar materiais gratuitos, oferecer sessões de vídeo online e indicar seus produtos favoritos no Shop my kit.' },
      { q: 'Preciso de um site ou de conhecimento técnico?', a: 'Não. Escolha um modelo, adicione seus serviços e fotos, e sua página fica pronta para compartilhar. Sem código e sem site.' },
      { q: 'A Nelsy fica com uma parte das minhas vendas?', a: 'Não. A Nelsy cobra 0% de comissão sobre seus agendamentos e vendas. Você paga seu plano, e as taxas padrão de processamento se aplicam aos pagamentos online.' },
      { q: 'Como funciona o teste grátis?', a: 'Você tem 14 dias grátis e paga US$ 0 hoje. Você adiciona seu cartão para começar e ele só é cobrado depois do teste. Cancele quando quiser antes dessa data e você não paga nada.' },
      { q: 'Quanto custa a Nelsy?', a: 'Um só plano: US$ 29,99 por mês, ou US$ 25 por mês no plano anual. Inclui sua página de agendamentos, sinal, pagamentos online e lembretes por e-mail, com 0% de comissão da Nelsy. Os primeiros 14 dias são grátis: seu cartão só é cobrado depois do teste.' },
      { q: 'Minhas clientes podem pagar no atendimento em vez de pagar online?', a: 'Sim. Para cada serviço você escolhe pagamento no local, sinal ou pagamento integral no agendamento, e pode registrar os pagamentos em dinheiro ou cartão recebidos no salão.' },
    ],
    final: { title: 'Comece seu teste grátis', sub: 'Seus agendamentos, sinais e pagamentos. Um só link.', cta: 'Começar' },
    seo: {
      title: 'Nelsy: o link de agendamento completo para nail designers',
      description: 'Receba agendamentos com sinal e seja paga pelo link da sua bio. 0% de comissão da Nelsy. Teste grátis por 14 dias.',
      appDescription: 'O link de agendamento completo para nail designers: agendamentos online com sinal ou pagamento no local, lembretes por e-mail e pagamentos, com 0% de comissão da Nelsy.',
    },
  },
  plans: {
    subSingle: (d) => `Um só plano, tudo incluído. Grátis por ${d} dias, US$ 0 hoje.`,
    monthly: 'Mensal',
    yearly: 'Anual',
    billingAria: 'Período de cobrança',
    daysFree: (d) => `${d} dias grátis`,
    planName: 'Independente',
    perMonth: '/mês',
    afterTrial: (d) => `Após ${d} dias de teste grátis`,
    billedMonthly: 'Cobrança mensal',
    billedYearly: (t) => `Cobrança anual (${t})`,
    dueToday: 'A pagar hoje:',
    startTrial: 'Começar meu teste grátis',
    fineprint: 'Preços em dólares americanos (USD). Aplicam-se as taxas padrão de processamento de pagamentos. 0% de comissão da Nelsy.',
    money: (n) => `US$ ${n.toLocaleString('pt-BR')}`,
    features: {
      'your booking page': { title: 'Sua página de agendamento', detail: 'No link da sua bio, com suas fotos, seus serviços e suas cores' },
      'online payments': { title: 'Pagamentos e sinal', detail: 'Cobre um sinal ou o valor total no agendamento' },
      'email reminder': { title: 'Lembretes por e-mail', detail: 'Suas clientes recebem um lembrete por e-mail 24 horas antes de cada atendimento' },
      '0% nelsy': { title: '0% de comissão da Nelsy', detail: 'Fique com o que você ganha. Aplicam-se as taxas padrão de processamento' },
      'digital products': { title: 'Produtos digitais', detail: 'Venda seus guias e modelos, ou ofereça um de graça para aumentar sua lista de contatos' },
      'online video': { title: 'Sessões por vídeo', detail: 'Venda aulas individuais e consultorias por chamada de vídeo' },
      'shop my kit': { title: 'Shop my kit', detail: 'Recomende os produtos que você usa com seus links de afiliada' },
    },
  },
};

const de: SiteCopy = {
  nav: { useCases: 'Für wen', audiences: ['Nageldesignerinnen', 'Content Creatorinnen', 'Nagelstudios'], home: 'Start', pricing: 'Preise', blog: 'Blog', affiliates: 'Partnerprogramm', login: 'Anmelden', cta: 'Kostenlos testen', openMenu: 'Menü öffnen', closeMenu: 'Menü schließen', homeAria: 'Nelsy Startseite', mainAria: 'Hauptnavigation',
    menu: {
      features: 'Funktionen',
      groups: ['Buchen und bezahlt werden', 'Wissen verkaufen', 'Wachsen und verwalten'],
      items: {
        bookings: ['Buchungen', 'Kundinnen buchen rund um die Uhr.'],
        deposits: ['Anzahlungen', 'Jeden Termin im Voraus absichern.'],
        payments: ['Zahlungen', 'Online bezahlt werden, direkt auf dein Konto.'],
        'digital-products': ['Digitale Produkte', 'Verkaufe Guides und Vorlagen auf deiner Seite.'],
        coaching: ['Videositzungen', 'Verkaufe 1:1-Calls, bezahlt bei der Buchung.'],
        'link-in-bio': ['Link in Bio', 'Eine Seite für dein ganzes Business.'],
        'audience-capture': ['Kontakte sammeln', 'Baue deine Liste mit einem kostenlosen Guide auf.'],
        crm: ['Kundinnen', 'Alle Kundinnen und Besuche in einer Liste.'],
        analytics: ['Statistiken', 'Besuche, Buchungen und Umsatz auf einen Blick.'],
      },
      audienceDescs: ['Buchungen und Zahlungen über deinen Link in Bio.', 'Mach aus Followerinnen Kundinnen und Verkäufe.', 'Buchungen und Zahlungen für dein ganzes Team.'],
      goalsTitle: 'Nach Ziel',
      goals: ['Buchungen über Instagram', 'Weniger No-Shows'],
      moreTitle: 'Weitere Berufe',
      more: ['Wimpernstylistinnen', 'Selbstständige Beauty-Profis'],
      demo: 'Demo ansehen',
      tools: 'Kostenlose Tools',
    },
  },
  footer: {
    tagline: 'Dein All-in-one-Link als Nageldesignerin',
    product: 'Produkt',
    resources: 'Ressourcen',
    company: 'Nelsy',
    links: { bookings: 'Buchungen', deposits: 'Anzahlungen', payments: 'Zahlungen', linkInBio: 'Link in der Bio', pricing: 'Preise', demo: 'Live-Demo', blog: 'Blog', tools: 'Kostenlose Tools', bestApps: 'Die besten Buchungs-Apps', glossary: 'Glossar', affiliates: 'Partnerprogramm', contact: 'Kontakt', login: 'Anmelden' },
    allPages: 'Alle Seiten',
    allPagesNote: 'auf Englisch',
    privacy: 'Datenschutz',
    terms: 'AGB',
    language: 'Sprache',
  },
  landing: {
    eyebrow: 'Dein All-in-one-Link als Nageldesignerin',
    hero: {
      A: { title: 'Der All-in-one-Link für dein Nagelstudio.', sub: 'Mit Nelsy wirst du so einfach wie nie gebucht und bezahlt.\nAll deine Leistungen, Buchungen und Anzahlungen jetzt im Link in deiner Bio.' },
    },
    heroKeepTogether: ['All-in-one-Link', 'dein Nagelstudio'],
    commission: 'Nelsy-Provision,',
    commissionAccent: 'für immer.',
    continue: 'Weiter',
    trialLine: (d) => `${d} Tage kostenlos testen · Heute 0 $ · Jederzeit kündbar`,
    heroAlt: 'Eine Nelsy-Seite einer Beauty-Creatorin mit Buchungen, einer Coaching-Session und einem Guide zum Herunterladen',
    skills: {
      title: ['Mach dein Können', 'zu Einkommen.'],
      sub: 'Deine Leistungen, dein Wissen und dein Team, bereit zum Buchen oder Kaufen.',
      lines: ['Eine Gel-Modellage mit Anzahlung.', 'Ein Nagel-Guide, den deine Follower kaufen.', 'Ein ganzes Nagelstudio über einen Link.'],
      cta: 'Seite erstellen',
      example: 'Beispiel',
      seeHow: 'So funktioniert es',
      personas: {
        pro: { label: 'Nageldesignerin · Buchungen', offerType: 'Buchung · Anzahlung', offer: 'Gel-X Neumodellage', photoAlt: 'Nageldesignerin in ihrem Studio prüft eine fertige Modellage' },
        creator: { label: 'Nageldesignerin · Creatorin', offerType: 'Digitaler Guide', offer: 'Gel-X zu Hause: der komplette Guide', photoAlt: 'Lächelnde Nageldesignerin, die ihr Gesicht mit ihrer Nail Art für die Kamera umrahmt' },
        salon: { label: 'Nagelstudio · Team', offerType: 'Team-Buchung', offer: 'Buche bei deiner Nageldesignerin', photoAlt: 'Rosa Nagelstudio, in dem eine Nageldesignerin arbeitet, während eine Kundin lächelt' },
      },
      thumbAlt: 'Gelnägel in Nude',
      guideCover: ['Gel-X', 'zu Hause'],
      guideCoverAlt: 'Cover des Guides Gel-X zu Hause',
    },
    sell: {
      title: ['Gib ihm jetzt', 'einen Ort zum Verkaufen.'],
      sub: 'Dein eigener Beauty-Shop. Ein Link. Alles, was du anbietest.',
      steps: [
        { title: 'Mach sie zu deiner.', text: 'Wähle eine Vorlage, füge deine Fotos und Farben hinzu und stelle deine Leistungen und Produkte in den Mittelpunkt.' },
        { title: 'Teile sie überall.', text: 'Setz deinen Link in deine Instagram- und TikTok-Bio, in deine Storys, deine DMs und deine E-Mails.' },
        { title: 'Nelsy erledigt den Rest.', text: 'Buchung, Anzahlung oder Zahlung vor Ort, Bezahlung und Lieferung an einem Ort, damit dir mehr Zeit für dein Handwerk bleibt.' },
      ],
      cta: 'Preise ansehen',
      chips: [
        { title: 'Neue Buchung', text: 'Signature-Set · Sa. 10:30' },
        { title: 'Anzahlung erhalten', text: '15 $ für das Signature-Set' },
        { title: 'Guide verkauft', text: 'Nagelpflege zu Hause' },
      ],
      demoAria: 'Live-Demo-Seite öffnen',
      examplePage: (name) => `${name}, Beispielseite`,
      seeDemo: 'Live-Demo ansehen',
    },
    zero: { title: 'Nelsy-Provision.', sub: 'Behalte mehr von jeder Buchung. Nelsy nimmt nie einen Anteil an deinen Buchungen oder Anzahlungen. Es fallen nur die üblichen Kartengebühren für Online-Zahlungen an.' },
    allInOne: { title: 'Mehr als nur ein Link in der Bio 🚀', sub: 'Nelsy hat alles, was du für dein Nagelbusiness brauchst. Alles an einem Ort.', bubbles: ['BUCHUNGEN', 'ANZAHLUNGEN', 'DIGITALE PRODUKTE', 'VIDEOSITZUNGEN', 'SHOP MY KIT'] },
    simpler: {
      title: 'Eine einfachere Lösung 💰',
      sub: 'Schluss mit 4 verschiedenen Apps! Nelsy bringt alles zusammen.',
      rows: ['Link in der Bio', 'Buchungsseite mit Anzahlungen', 'Shop für digitale Produkte', 'Online-Videositzungen'],
      replaces: 'Ersetzt',
      otherwise: 'Was du sonst zahlen würdest',
      join: 'Komm zu Nelsy',
      perMonth: '/Monat',
      note: 'Monatspreise der günstigsten Bezahltarife (Beacons Creator, GlossGenius Standard, Payhip Plus, Zoom Pro), abgerufen auf deren Websites am 3. Dezember 2026.',
      cta: 'Kostenlos testen',
    },
    closing: {
      features: [
        { title: 'Kein Code nötig', text: 'Mit Nelsy legst du ganz einfach los. Deine Buchungsseite steht in wenigen Minuten.' },
        { title: 'Einfach bezahlen', text: 'Deine Kundin wählt Leistung und Uhrzeit und zahlt ihre Anzahlung mit wenigen Tipps.' },
        { title: 'Automatische Erinnerungen', text: 'Nelsy schickt jeder Kundin 24 Stunden vor dem Termin eine Erinnerung per E-Mail.' },
      ],
      title: (d) => `Teste Nelsy ${d} Tage kostenlos`,
      cta: 'Testphase starten',
    },
    plansTitle: 'Wähle deinen Tarif',
    faqTitle: 'Antworten auf deine Fragen',
    faq: [
      { q: 'Was kann ich mit Nelsy verkaufen?', a: 'Deine Nagelbehandlungen mit Online-Buchung, Anzahlungen und Zahlungen, alles über einen Link, den du in deiner Bio teilst. Du kannst auch digitale Guides verkaufen, kostenlose Inhalte teilen, Online-Videositzungen anbieten und deine Lieblingsprodukte in Shop my kit empfehlen.' },
      { q: 'Brauche ich eine Website oder technische Kenntnisse?', a: 'Nein. Wähle eine Vorlage, füge deine Leistungen und Fotos hinzu, und deine Seite ist bereit zum Teilen. Kein Code, keine Website nötig.' },
      { q: 'Behält Nelsy einen Anteil an meinen Verkäufen?', a: 'Nein. Nelsy berechnet 0 % Provision auf deine Buchungen und Verkäufe. Du zahlst deinen Tarif, und für Online-Zahlungen fallen die üblichen Zahlungsgebühren an.' },
      { q: 'Wie funktioniert der kostenlose Test?', a: 'Du testest 14 Tage kostenlos und zahlst heute 0 $. Zum Start hinterlegst du deine Karte, abgebucht wird erst nach dem Test. Kündige jederzeit vorher und du zahlst nichts.' },
      { q: 'Was kostet Nelsy?', a: 'Ein Tarif: 29,99 $ pro Monat oder 25 $ pro Monat bei jährlicher Abrechnung. Enthalten sind deine Buchungsseite, Anzahlungen, Online-Zahlungen und Erinnerungen per E-Mail, mit 0 % Nelsy-Provision. Die ersten 14 Tage sind kostenlos: Deine Karte wird erst nach dem Test belastet.' },
      { q: 'Können Kundinnen beim Termin statt online bezahlen?', a: 'Ja. Für jede Leistung wählst du Zahlung vor Ort, eine Anzahlung oder die volle Zahlung bei der Buchung, und du kannst Bar- oder Kartenzahlungen aus dem Studio eintragen.' },
    ],
    final: { title: 'Starte deinen kostenlosen Test', sub: 'Deine Buchungen, Anzahlungen und Zahlungen. Ein Link.', cta: 'Loslegen' },
    seo: {
      title: 'Nelsy: der All-in-one-Buchungslink für Nageldesignerinnen',
      description: 'Nimm Buchungen mit Anzahlung an und lass dich über deinen Link in der Bio bezahlen. 0 % Nelsy-Provision. 14 Tage kostenlos.',
      appDescription: 'Der All-in-one-Buchungslink für Nageldesignerinnen: Online-Buchungen mit Anzahlung oder Zahlung vor Ort, Erinnerungen per E-Mail und Zahlungen, mit 0 % Nelsy-Provision.',
    },
  },
  plans: {
    subSingle: (d) => `Ein Tarif, alles inklusive. ${d} Tage kostenlos, heute 0 $.`,
    monthly: 'Monatlich',
    yearly: 'Jährlich',
    billingAria: 'Abrechnungszeitraum',
    daysFree: (d) => `${d} Tage kostenlos`,
    planName: 'Independent',
    perMonth: '/Monat',
    afterTrial: (d) => `Nach ${d} Tagen kostenlosem Test`,
    billedMonthly: 'Monatliche Abrechnung',
    billedYearly: (t) => `Jährliche Abrechnung (${t})`,
    dueToday: 'Heute fällig:',
    startTrial: 'Kostenlosen Test starten',
    fineprint: 'Preise in US-Dollar (USD). Es fallen die üblichen Zahlungsgebühren an. 0 % Nelsy-Provision.',
    money: (n) => `${n.toLocaleString('de-DE')} $`,
    features: {
      'your booking page': { title: 'Deine Buchungsseite', detail: 'In deinem Link in der Bio, mit deinen Fotos, Leistungen und Farben' },
      'online payments': { title: 'Zahlungen und Anzahlungen', detail: 'Verlange bei der Buchung eine Anzahlung oder den vollen Preis' },
      'email reminder': { title: 'Erinnerungen per E-Mail', detail: 'Deine Kundinnen erhalten 24 Stunden vor jedem Termin eine Erinnerung per E-Mail' },
      '0% nelsy': { title: '0 % Nelsy-Provision', detail: 'Behalte, was du verdienst. Es fallen die üblichen Zahlungsgebühren an' },
      'digital products': { title: 'Digitale Produkte', detail: 'Verkaufe deine Guides und Vorlagen, oder verschenke einen, um deine Kontaktliste aufzubauen' },
      'online video': { title: 'Online-Sessions per Video', detail: 'Verkaufe Einzelstunden und Beratungen per Videoanruf' },
      'shop my kit': { title: 'Shop my kit', detail: 'Empfiehl die Produkte, die du nutzt, mit deinen Affiliate-Links' },
    },
  },
};

export const SITE_COPY: Record<Locale, SiteCopy> = { en, fr, es, pt, de };
