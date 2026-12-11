import type { Locale } from './locales';
import type { CategoryId, ChoiceId, QuestionStep } from '@/components/onboarding/choices';

/**
 * Copy of the signup flow, written by hand in each language. Same screens, same order and (in
 * English) the same wording as the app's signup (src/mobile/screens/Onboarding.tsx):
 * signup, details, four questions, referral, how your trial works, then the card form.
 * Same wording rules as src/i18n/site.ts. "\n" in a title is a forced line break (English only,
 * where the app forces it; the other languages let the browser balance the lines).
 */
export interface SignupCopy {
  back: string;
  next: string;
  saving: string;
  skip: string;
  notNow: string;
  /** "Step 1/5" under the title of the question screens. */
  step: (n: number, total: number) => string;
  signup: {
    title: string;
    sub: string;
    username: string;
    email: string;
    password: string;
    /** Greyed example after "getnelsy.com/" while the username is empty. */
    linkPlaceholder: string;
    checking: string;
    available: string;
    taken: string;
    reserved: string;
    show: string;
    hide: string;
    showAria: string;
    hideAria: string;
    rules: [string, string, string, string];
    submit: string;
    creating: string;
    /** Under the fields when she comes back to this screen after the account exists. */
    accountReady: string;
    haveAccount: string;
    logIn: string;
    /** before [Terms and Conditions] middle [Privacy Policy] end */
    legal: { before: string; terms: string; middle: string; privacy: string; end: string };
  };
  details: {
    title: string;
    sub: (handle: string) => string;
    /** Stands in for the username in the sub line when it is unknown. */
    you: string;
    fullName: string;
    phone: string;
    /** Placeholder of the phone field: she can leave it empty. */
    phoneOptional: string;
    /** Start of "Did you mean sarah@gmail.com?", the address and the question mark follow. */
    didYouMean: string;
    countryAria: (name: string, code: string) => string;
    search: string;
    close: string;
    noResults: string;
  };
  categories: { title: string; aria: string; hint: string; labels: Record<CategoryId, string> };
  questions: { [Q in QuestionStep]: { title: string; choices: Record<ChoiceId<Q>, string> } };
  referral: { title: string; aria: string; placeholder: string; note: string; finish: string };
  trial: {
    title: string;
    sub: (days: number, price: string) => string;
    perMonth: (amount: string) => string;
    billedYearly: string;
    intervalAria: string;
    monthly: string;
    yearly: string;
    today: string;
    todayText: string;
    inDays: (days: number) => string;
    reminderText: string;
    /** Third line of the timeline: [before, bold part, after]. */
    charged: (price: string) => [string, string, string];
    /** Reassurance under the timeline: nothing today, 0% commission, one appointment pays the plan (example price). */
    covers: (zero: string, example: string) => string;
    start: string;
    starting: string;
    /** Second button on the trial screen: go in without starting the trial. */
    decideLater: string;
    /** One line under it: what she gets, and when the trial is asked again. */
    decideLaterHint: string;
    terms: string;
    privacy: string;
    logout: string;
  };
  /** Card form shown after "Start my free trial" (card saved on Stripe, nothing charged today). */
  card: { title: string; sub: (date: string) => string; dueToday: string; orCard: string; secured: string; processing: string; failed: string; loadFailed: string; incomplete: string };
  /** Account that already used its free trial: pays today on Stripe Checkout. */
  reactivate: { title: string; sub: (price: string) => string; planName: string; tagline: string; billingAria: string; monthly: string; yearlySave: (pct: number) => string; perMonthLong: string; perYearLong: string; perMonth: (amount: string) => string; perYear: (amount: string) => string; submit: string };
  errors: {
    generic: string;
    config: string;
    usernameShort: string;
    reserved: string;
    taken: string;
    linkClaimed: string;
    emailInvalid: string;
    /** "This email already has a Nelsy account." followed by the [Log in instead] link. */
    emailExists: string;
    logInInstead: string;
    nameShort: string;
    phoneRequired: string;
    phoneShort: string;
    category: string;
    choice: string;
    trialFailed: string;
    network: string;
    rateLimit: string;
    passwordWeak: string;
    profileTimeout: string;
    /** Keyed by the password rule that failed. */
    password: Record<'required' | 'too_short' | 'missing_uppercase' | 'missing_lowercase' | 'missing_number', string>;
  };
  /** Locale tag used to write dates. */
  dateLocale: string;
}

const en: SignupCopy = {
  back: 'Back',
  next: 'Next',
  saving: 'Saving...',
  skip: 'Skip',
  notNow: 'Not now',
  step: (n, total) => `Step ${n}/${total}`,
  signup: {
    title: 'Hey 👋',
    sub: "Let's get you booked!",
    username: 'Username',
    email: 'Email',
    password: 'Password',
    linkPlaceholder: 'yourname',
    checking: 'Checking...',
    available: 'Available',
    taken: 'Already taken',
    reserved: 'Reserved, choose another one',
    show: 'Show',
    hide: 'Hide',
    showAria: 'Show password',
    hideAria: 'Hide password',
    rules: ['8+ characters', 'One uppercase letter', 'One lowercase letter', 'One number'],
    submit: 'Get Started',
    creating: 'Creating your account...',
    accountReady: 'Your account is created. You can still change your username.',
    haveAccount: 'Already have an account?',
    logIn: 'Log in',
    legal: { before: 'By signing up, you accept our', terms: 'Terms and Conditions', middle: ', and acknowledge you have read our', privacy: 'Privacy Policy', end: '.' },
  },
  details: {
    title: 'Share your details',
    sub: (h) => `@${h}, we need a little more info!`,
    you: 'you',
    fullName: 'Full Name',
    phone: 'Phone number',
    phoneOptional: 'Phone (optional)',
    didYouMean: 'Did you mean',
    countryAria: (name, code) => `Country code ${name} ${code}`,
    search: 'Search country',
    close: 'Close',
    noResults: 'No results',
  },
  categories: {
    title: 'Which categories do you\nrelate to most?',
    aria: 'Categories',
    hint: 'Select up to two',
    labels: {
      nails: 'Nails', nail_art: 'Nail art', gelx: 'Gel-X & extensions', lashes: 'Lashes', brows: 'Brows', makeup: 'Makeup',
      hair: 'Hair', skin: 'Skin & esthetics', nail_education: 'Nail education', beauty_content: 'Beauty content', salon_owner: 'Salon owner', other: 'Other',
    },
  },
  questions: {
    booking_method: {
      title: 'Great! How do clients\nbook you today?',
      choices: { dms_texts: 'DMs and texts', notebook: 'Notebook or notes app', other_app: 'Another booking app', starting_out: 'Just starting out' },
    },
    clients_per_week: {
      title: 'How many clients do\nyou see per week?',
      choices: { '0_5': '0 to 5', '6_15': '6 to 15', '16_30': '16 to 30', '30_plus': '30+' },
    },
    first_goal: {
      title: 'What do you want Nelsy\nto help with first?',
      choices: { online_booking: 'Online booking', deposits_no_shows: 'Deposits and no-shows', get_paid_online: 'Get paid online', sell_guides: 'Sell guides and courses' },
    },
  },
  referral: {
    title: 'Did someone refer you?',
    aria: 'Who referred you',
    placeholder: 'Nail tech @handle',
    note: "Tell us who sent you to Nelsy and we'll thank them 🎁",
    finish: 'Finish',
  },
  trial: {
    title: 'How your trial works',
    sub: (d, price) => `First ${d} days free, then ${price}`,
    perMonth: (a) => `${a}/month`,
    billedYearly: 'billed yearly',
    intervalAria: 'Billing',
    monthly: 'Monthly',
    yearly: 'Yearly',
    today: 'Today',
    todayText: 'Your booking page goes live from your link in bio.',
    inDays: (d) => `In ${d} days`,
    reminderText: "We'll remind you your trial is almost over.",
    charged: (p) => [`You'll be charged ${p}, `, 'cancel anytime', ' before.'],
    covers: (z, e) => `${z} today. Nelsy takes 0% of your bookings: one ${e} appointment a month covers your plan.`,
    start: 'Start my free trial',
    starting: 'Starting your trial...',
    decideLater: 'Decide later',
    decideLaterHint: "Build your page first. It goes live when you start your trial.",
    terms: 'Terms',
    privacy: 'Privacy Policy',
    logout: 'Logout',
  },
  card: { title: 'Add your card', sub: (date) => `You will not be charged until ${date}.`, dueToday: 'Due today', orCard: 'or pay by card', secured: 'Secured by Stripe', processing: 'Processing...', failed: 'Your card could not be saved. Please try again.', loadFailed: 'The card form could not load. Go back and try again.', incomplete: 'Some card details are missing. Check the fields in red.' },
  reactivate: { title: 'Reactivate your page', sub: (p) => `Your free trial was already used on this account. ${p}, starting today. Cancel anytime.`, planName: 'Independent', tagline: 'Get booked and paid from your link in bio.', billingAria: 'Billing', monthly: 'Monthly', yearlySave: (pct) => `Yearly, save ${pct}%`, perMonthLong: 'per month', perYearLong: 'per year', perMonth: (a) => `${a}/month`, perYear: (a) => `${a}/year`, submit: 'Continue to payment' },
  errors: {
    generic: 'Something went wrong. Please try again.',
    config: 'Configuration error. Please contact support.',
    usernameShort: 'Your username needs at least 3 characters.',
    reserved: 'This username is reserved, please choose another one.',
    taken: 'This username is already taken.',
    linkClaimed: 'Someone just claimed this username. Please choose another one.',
    emailInvalid: 'Please enter a valid email address.',
    emailExists: 'This email already has a Nelsy account.',
    logInInstead: 'Log in instead',
    nameShort: 'Please enter your full name.',
    phoneRequired: 'Enter your phone number (we only use it for account security).',
    phoneShort: 'This number looks too short. Enter it without the country code.',
    category: 'Pick at least one category.',
    choice: 'Pick the option closest to you.',
    trialFailed: 'We could not start your trial. Please try again.',
    network: 'No connection. Check your internet and try again.',
    rateLimit: 'Too many attempts. Please wait a minute and try again.',
    passwordWeak: 'This password is too easy to guess. Please choose another one.',
    profileTimeout: 'Your account is taking longer than usual to set up. Please press the button again.',
    password: {
      required: 'Password is required.',
      too_short: 'Your password needs at least 8 characters.',
      missing_uppercase: 'Your password needs one uppercase letter.',
      missing_lowercase: 'Your password needs one lowercase letter.',
      missing_number: 'Your password needs one number.',
    },
  },
  dateLocale: 'en-US',
};

const fr: SignupCopy = {
  back: 'Retour',
  next: 'Suivant',
  saving: 'Enregistrement...',
  skip: 'Passer',
  notNow: 'Plus tard',
  step: (n, total) => `Étape ${n}/${total}`,
  signup: {
    title: 'Coucou 👋',
    sub: 'On remplit ton agenda !',
    username: 'Nom d’utilisatrice',
    email: 'E-mail',
    password: 'Mot de passe',
    linkPlaceholder: 'tonnom',
    checking: 'Vérification...',
    available: 'Disponible',
    taken: 'Déjà pris',
    reserved: 'Réservé, choisis-en un autre',
    show: 'Afficher',
    hide: 'Masquer',
    showAria: 'Afficher le mot de passe',
    hideAria: 'Masquer le mot de passe',
    rules: ['8 caractères ou plus', 'Une majuscule', 'Une minuscule', 'Un chiffre'],
    submit: 'C’est parti',
    creating: 'Création de ton compte...',
    accountReady: 'Ton compte est créé. Tu peux encore changer ton nom d’utilisatrice.',
    haveAccount: 'Tu as déjà un compte ?',
    logIn: 'Connecte-toi',
    legal: { before: 'En t’inscrivant, tu acceptes nos', terms: 'Conditions générales', middle: ' et tu confirmes avoir lu notre', privacy: 'Politique de confidentialité', end: '.' },
  },
  details: {
    title: 'Parle-nous de toi',
    sub: (h) => `@${h}, il nous faut encore quelques infos !`,
    you: 'toi',
    fullName: 'Nom complet',
    phone: 'Numéro de téléphone',
    phoneOptional: 'Téléphone (facultatif)',
    didYouMean: 'Vouliez-vous dire',
    countryAria: (name, code) => `Indicatif du pays ${name} ${code}`,
    search: 'Rechercher un pays',
    close: 'Fermer',
    noResults: 'Aucun résultat',
  },
  categories: {
    title: 'Quelles catégories te correspondent le plus ?',
    aria: 'Catégories',
    hint: 'Deux choix maximum',
    labels: {
      nails: 'Ongles', nail_art: 'Nail art', gelx: 'Gel-X et extensions', lashes: 'Cils', brows: 'Sourcils', makeup: 'Maquillage',
      hair: 'Coiffure', skin: 'Soins et esthétique', nail_education: 'Formation ongles', beauty_content: 'Contenu beauté', salon_owner: 'Gérante de salon', other: 'Autre',
    },
  },
  questions: {
    booking_method: {
      title: 'Super ! Comment tes clientes réservent aujourd’hui ?',
      choices: { dms_texts: 'DM et SMS', notebook: 'Carnet ou appli de notes', other_app: 'Une autre appli de réservation', starting_out: 'Je débute' },
    },
    clients_per_week: {
      title: 'Combien de clientes vois-tu par semaine ?',
      choices: { '0_5': '0 à 5', '6_15': '6 à 15', '16_30': '16 à 30', '30_plus': '30+' },
    },
    first_goal: {
      title: 'Avec quoi veux-tu que Nelsy t’aide en premier ?',
      choices: { online_booking: 'Réservation en ligne', deposits_no_shows: 'Acomptes et absences', get_paid_online: 'Être payée en ligne', sell_guides: 'Vendre guides et formations' },
    },
  },
  referral: {
    title: 'Quelqu’un t’a recommandé Nelsy ?',
    aria: 'Qui t’a recommandé Nelsy',
    placeholder: '@pseudo d’une prothésiste',
    note: 'Dis-nous qui t’a fait découvrir Nelsy et on la remerciera 🎁',
    finish: 'Terminer',
  },
  trial: {
    title: 'Ton essai, pas à pas',
    sub: (d, price) => `${d} jours gratuits, puis ${price}`,
    perMonth: (a) => `${a}/mois`,
    billedYearly: 'facturé à l’année',
    intervalAria: 'Facturation',
    monthly: 'Mensuel',
    yearly: 'Annuel',
    today: 'Aujourd’hui',
    todayText: 'Ta page de réservation est en ligne depuis ton lien en bio.',
    inDays: (d) => `Dans ${d} jours`,
    reminderText: 'On te prévient que ton essai est bientôt terminé.',
    charged: (p) => [`Tu seras débitée de ${p}, `, 'annule quand tu veux', ' avant.'],
    covers: (z, e) => `${z} aujourd’hui. Nelsy ne prend aucune commission sur tes réservations : un seul rendez-vous à ${e} par mois paie ton abonnement.`,
    start: 'Commencer mon essai gratuit',
    starting: 'Démarrage de ton essai...',
    decideLater: 'Décider plus tard',
    decideLaterHint: "Crée d'abord ta page. Elle sera en ligne quand tu commenceras ton essai.",
    terms: 'Conditions',
    privacy: 'Confidentialité',
    logout: 'Déconnexion',
  },
  card: { title: 'Ajoute ta carte', sub: (date) => `Tu ne seras pas débitée avant le ${date}.`, dueToday: 'À payer aujourd’hui', orCard: 'ou payer par carte', secured: 'Paiement sécurisé par Stripe', processing: 'Traitement...', failed: 'Ta carte n’a pas pu être enregistrée. Réessaie.', loadFailed: 'Le formulaire de carte n’a pas pu se charger. Reviens en arrière et réessaie.', incomplete: 'Il manque des informations sur ta carte. Vérifie les champs en rouge.' },
  reactivate: { title: 'Réactive ta page', sub: (p) => `L’essai gratuit a déjà été utilisé sur ce compte. ${p}, à partir d’aujourd’hui. Annulation à tout moment.`, planName: 'Indépendante', tagline: 'Tes réservations et tes paiements, depuis ton lien en bio.', billingAria: 'Facturation', monthly: 'Mensuel', yearlySave: (pct) => `Annuel, ${pct} % d’économie`, perMonthLong: 'par mois', perYearLong: 'par an', perMonth: (a) => `${a}/mois`, perYear: (a) => `${a}/an`, submit: 'Continuer vers le paiement' },
  errors: {
    generic: 'Une erreur est survenue. Réessaie.',
    config: 'Erreur de configuration. Contacte le support.',
    usernameShort: 'Ton nom d’utilisatrice doit contenir au moins 3 caractères.',
    reserved: 'Ce nom d’utilisatrice est réservé, choisis-en un autre.',
    taken: 'Ce nom d’utilisatrice est déjà pris.',
    linkClaimed: 'Quelqu’un vient de prendre ce nom d’utilisatrice. Choisis-en un autre.',
    emailInvalid: 'Indique une adresse e-mail valide.',
    emailExists: 'Cet e-mail a déjà un compte Nelsy.',
    logInInstead: 'Connecte-toi plutôt',
    nameShort: 'Indique ton nom complet.',
    phoneRequired: 'Indique ton numéro de téléphone (il sert uniquement à sécuriser ton compte).',
    phoneShort: 'Ce numéro semble trop court. Saisis-le sans l’indicatif du pays.',
    category: 'Choisis au moins une catégorie.',
    choice: 'Choisis l’option la plus proche de ta situation.',
    trialFailed: 'Nous n’avons pas pu démarrer ton essai. Réessaie.',
    network: 'Pas de connexion. Vérifie ta connexion internet et réessaie.',
    rateLimit: 'Trop de tentatives. Patiente une minute et réessaie.',
    passwordWeak: 'Ce mot de passe est trop facile à deviner. Choisis-en un autre.',
    profileTimeout: 'La création de ton compte prend plus de temps que prévu. Appuie de nouveau sur le bouton.',
    password: {
      required: 'Le mot de passe est obligatoire.',
      too_short: 'Ton mot de passe doit contenir au moins 8 caractères.',
      missing_uppercase: 'Ton mot de passe doit contenir une majuscule.',
      missing_lowercase: 'Ton mot de passe doit contenir une minuscule.',
      missing_number: 'Ton mot de passe doit contenir un chiffre.',
    },
  },
  dateLocale: 'fr-FR',
};

const es: SignupCopy = {
  back: 'Atrás',
  next: 'Siguiente',
  saving: 'Guardando...',
  skip: 'Omitir',
  notNow: 'Ahora no',
  step: (n, total) => `Paso ${n}/${total}`,
  signup: {
    title: '¡Hola! 👋',
    sub: '¡Vamos a llenar tu agenda!',
    username: 'Nombre de usuaria',
    email: 'Correo electrónico',
    password: 'Contraseña',
    linkPlaceholder: 'tunombre',
    checking: 'Comprobando...',
    available: 'Disponible',
    taken: 'Ya está en uso',
    reserved: 'Reservado, elige otro',
    show: 'Mostrar',
    hide: 'Ocultar',
    showAria: 'Mostrar contraseña',
    hideAria: 'Ocultar contraseña',
    rules: ['8 caracteres o más', 'Una mayúscula', 'Una minúscula', 'Un número'],
    submit: 'Empezar',
    creating: 'Creando tu cuenta...',
    accountReady: 'Tu cuenta ya está creada. Todavía puedes cambiar tu nombre de usuaria.',
    haveAccount: '¿Ya tienes una cuenta?',
    logIn: 'Inicia sesión',
    legal: { before: 'Al registrarte, aceptas nuestros', terms: 'Términos y condiciones', middle: ' y confirmas que has leído nuestra', privacy: 'Política de privacidad', end: '.' },
  },
  details: {
    title: 'Cuéntanos sobre ti',
    sub: (h) => `@${h}, ¡necesitamos algunos datos más!`,
    you: 'tú',
    fullName: 'Nombre completo',
    phone: 'Número de teléfono',
    phoneOptional: 'Teléfono (opcional)',
    didYouMean: '¿Quisiste decir',
    countryAria: (name, code) => `Prefijo del país ${name} ${code}`,
    search: 'Buscar país',
    close: 'Cerrar',
    noResults: 'Sin resultados',
  },
  categories: {
    title: '¿Qué categorías te representan mejor?',
    aria: 'Categorías',
    hint: 'Elige hasta dos',
    labels: {
      nails: 'Uñas', nail_art: 'Nail art', gelx: 'Gel-X y extensiones', lashes: 'Pestañas', brows: 'Cejas', makeup: 'Maquillaje',
      hair: 'Cabello', skin: 'Piel y estética', nail_education: 'Formación de uñas', beauty_content: 'Contenido de belleza', salon_owner: 'Dueña de salón', other: 'Otra',
    },
  },
  questions: {
    booking_method: {
      title: '¡Genial! ¿Cómo reservan hoy tus clientas?',
      choices: { dms_texts: 'DMs y mensajes', notebook: 'Libreta o app de notas', other_app: 'Otra app de reservas', starting_out: 'Estoy empezando' },
    },
    clients_per_week: {
      title: '¿Cuántas clientas atiendes por semana?',
      choices: { '0_5': '0 a 5', '6_15': '6 a 15', '16_30': '16 a 30', '30_plus': '30+' },
    },
    first_goal: {
      title: '¿Con qué quieres que Nelsy te ayude primero?',
      choices: { online_booking: 'Reservas online', deposits_no_shows: 'Anticipos y ausencias', get_paid_online: 'Cobrar online', sell_guides: 'Vender guías y cursos' },
    },
  },
  referral: {
    title: '¿Alguien te recomendó Nelsy?',
    aria: 'Quién te recomendó Nelsy',
    placeholder: '@usuario de la técnica de uñas',
    note: 'Cuéntanos quién te habló de Nelsy y le daremos las gracias 🎁',
    finish: 'Finalizar',
  },
  trial: {
    title: 'Así funciona tu prueba',
    sub: (d, price) => `Primeros ${d} días gratis, luego ${price}`,
    perMonth: (a) => `${a}/mes`,
    billedYearly: 'facturado al año',
    intervalAria: 'Facturación',
    monthly: 'Mensual',
    yearly: 'Anual',
    today: 'Hoy',
    todayText: 'Tu página de reservas se publica en el link de tu bio.',
    inDays: (d) => `En ${d} días`,
    reminderText: 'Te avisaremos de que tu prueba está por terminar.',
    charged: (p) => [`Se te cobrarán ${p}, `, 'cancela cuando quieras', ' antes.'],
    covers: (z, e) => `${z} hoy. Nelsy no cobra comisión por tus reservas: una sola cita de ${e} al mes paga tu plan.`,
    start: 'Empezar mi prueba gratis',
    starting: 'Iniciando tu prueba...',
    decideLater: 'Decidir más tarde',
    decideLaterHint: "Crea primero tu página. Estará en línea cuando empieces tu prueba.",
    terms: 'Términos',
    privacy: 'Privacidad',
    logout: 'Cerrar sesión',
  },
  card: { title: 'Añade tu tarjeta', sub: (date) => `No se te cobrará nada hasta el ${date}.`, dueToday: 'A pagar hoy', orCard: 'o paga con tarjeta', secured: 'Pago seguro con Stripe', processing: 'Procesando...', failed: 'No se pudo guardar tu tarjeta. Inténtalo de nuevo.', loadFailed: 'No se pudo cargar el formulario de tarjeta. Vuelve atrás e inténtalo de nuevo.', incomplete: 'Faltan datos de tu tarjeta. Revisa los campos en rojo.' },
  reactivate: { title: 'Reactiva tu página', sub: (p) => `La prueba gratis ya se usó en esta cuenta. ${p}, a partir de hoy. Cancela cuando quieras.`, planName: 'Independiente', tagline: 'Recibe reservas y pagos desde el link de tu bio.', billingAria: 'Facturación', monthly: 'Mensual', yearlySave: (pct) => `Anual, ahorra ${pct} %`, perMonthLong: 'al mes', perYearLong: 'al año', perMonth: (a) => `${a}/mes`, perYear: (a) => `${a}/año`, submit: 'Continuar al pago' },
  errors: {
    generic: 'Algo salió mal. Inténtalo de nuevo.',
    config: 'Error de configuración. Contacta con soporte.',
    usernameShort: 'Tu nombre de usuaria necesita al menos 3 caracteres.',
    reserved: 'Este nombre de usuaria está reservado, elige otro.',
    taken: 'Este nombre de usuaria ya está en uso.',
    linkClaimed: 'Alguien acaba de elegir este nombre de usuaria. Elige otro.',
    emailInvalid: 'Escribe un correo electrónico válido.',
    emailExists: 'Este correo ya tiene una cuenta en Nelsy.',
    logInInstead: 'Mejor inicia sesión',
    nameShort: 'Escribe tu nombre completo.',
    phoneRequired: 'Escribe tu número de teléfono (solo lo usamos para la seguridad de tu cuenta).',
    phoneShort: 'Este número parece demasiado corto. Escríbelo sin el prefijo del país.',
    category: 'Elige al menos una categoría.',
    choice: 'Elige la opción que más se parezca a tu caso.',
    trialFailed: 'No pudimos iniciar tu prueba. Inténtalo de nuevo.',
    network: 'Sin conexión. Revisa tu conexión a internet e inténtalo de nuevo.',
    rateLimit: 'Demasiados intentos. Espera un minuto e inténtalo de nuevo.',
    passwordWeak: 'Esta contraseña es demasiado fácil de adivinar. Elige otra.',
    profileTimeout: 'Tu cuenta está tardando más de lo normal en crearse. Pulsa el botón otra vez.',
    password: {
      required: 'La contraseña es obligatoria.',
      too_short: 'Tu contraseña necesita al menos 8 caracteres.',
      missing_uppercase: 'Tu contraseña necesita una mayúscula.',
      missing_lowercase: 'Tu contraseña necesita una minúscula.',
      missing_number: 'Tu contraseña necesita un número.',
    },
  },
  dateLocale: 'es-ES',
};

const pt: SignupCopy = {
  back: 'Voltar',
  next: 'Avançar',
  saving: 'Salvando...',
  skip: 'Pular',
  notNow: 'Agora não',
  step: (n, total) => `Etapa ${n}/${total}`,
  signup: {
    title: 'Oi 👋',
    sub: 'Vamos lotar sua agenda!',
    username: 'Nome de usuária',
    email: 'E-mail',
    password: 'Senha',
    linkPlaceholder: 'seunome',
    checking: 'Verificando...',
    available: 'Disponível',
    taken: 'Já está em uso',
    reserved: 'Reservado, escolha outro',
    show: 'Mostrar',
    hide: 'Ocultar',
    showAria: 'Mostrar senha',
    hideAria: 'Ocultar senha',
    rules: ['8 caracteres ou mais', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número'],
    submit: 'Começar',
    creating: 'Criando sua conta...',
    accountReady: 'Sua conta já foi criada. Você ainda pode mudar seu nome de usuária.',
    haveAccount: 'Já tem uma conta?',
    logIn: 'Entrar',
    legal: { before: 'Ao se cadastrar, você aceita nossos', terms: 'Termos e Condições', middle: ' e confirma que leu nossa', privacy: 'Política de Privacidade', end: '.' },
  },
  details: {
    title: 'Conte um pouco sobre você',
    sub: (h) => `@${h}, precisamos de mais algumas informações!`,
    you: 'você',
    fullName: 'Nome completo',
    phone: 'Número de telefone',
    phoneOptional: 'Telefone (opcional)',
    didYouMean: 'Você quis dizer',
    countryAria: (name, code) => `Código do país ${name} ${code}`,
    search: 'Buscar país',
    close: 'Fechar',
    noResults: 'Nenhum resultado',
  },
  categories: {
    title: 'Com quais categorias você mais se identifica?',
    aria: 'Categorias',
    hint: 'Escolha até duas',
    labels: {
      nails: 'Unhas', nail_art: 'Nail art', gelx: 'Gel-X e alongamentos', lashes: 'Cílios', brows: 'Sobrancelhas', makeup: 'Maquiagem',
      hair: 'Cabelo', skin: 'Pele e estética', nail_education: 'Cursos de unhas', beauty_content: 'Conteúdo de beleza', salon_owner: 'Dona de salão', other: 'Outra',
    },
  },
  questions: {
    booking_method: {
      title: 'Ótimo! Como suas clientes agendam hoje?',
      choices: { dms_texts: 'DMs e mensagens', notebook: 'Caderno ou app de notas', other_app: 'Outro app de agendamento', starting_out: 'Estou começando' },
    },
    clients_per_week: {
      title: 'Quantas clientes você atende por semana?',
      choices: { '0_5': '0 a 5', '6_15': '6 a 15', '16_30': '16 a 30', '30_plus': '30+' },
    },
    first_goal: {
      title: 'Com o que você quer que a Nelsy ajude primeiro?',
      choices: { online_booking: 'Agendamento online', deposits_no_shows: 'Sinal e faltas', get_paid_online: 'Receber online', sell_guides: 'Vender guias e cursos' },
    },
  },
  referral: {
    title: 'Alguém indicou a Nelsy?',
    aria: 'Quem indicou a Nelsy para você',
    placeholder: '@ da nail designer',
    note: 'Conte quem indicou a Nelsy para você e a gente agradece a ela 🎁',
    finish: 'Concluir',
  },
  trial: {
    title: 'Como funciona seu teste',
    sub: (d, price) => `${d} dias grátis, depois ${price}`,
    perMonth: (a) => `${a}/mês`,
    billedYearly: 'cobrado anualmente',
    intervalAria: 'Cobrança',
    monthly: 'Mensal',
    yearly: 'Anual',
    today: 'Hoje',
    todayText: 'Sua página de agendamento entra no ar pelo link da sua bio.',
    inDays: (d) => `Em ${d} dias`,
    reminderText: 'A gente avisa que seu teste está quase no fim.',
    charged: (p) => [`Você será cobrada em ${p}, `, 'cancele quando quiser', ' antes disso.'],
    covers: (z, e) => `${z} hoje. A Nelsy não cobra comissão sobre seus agendamentos: um único atendimento de ${e} por mês paga o seu plano.`,
    start: 'Começar meu teste grátis',
    starting: 'Iniciando seu teste...',
    decideLater: 'Decidir depois',
    decideLaterHint: "Crie sua página primeiro. Ela fica no ar quando você começar o teste.",
    terms: 'Termos',
    privacy: 'Privacidade',
    logout: 'Sair',
  },
  card: { title: 'Adicione seu cartão', sub: (date) => `Você não será cobrada antes de ${date}.`, dueToday: 'A pagar hoje', orCard: 'ou pague com cartão', secured: 'Pagamento seguro com Stripe', processing: 'Processando...', failed: 'Não foi possível salvar seu cartão. Tente de novo.', loadFailed: 'Não foi possível carregar o formulário do cartão. Volte e tente de novo.', incomplete: 'Faltam dados do seu cartão. Confira os campos em vermelho.' },
  reactivate: { title: 'Reative sua página', sub: (p) => `O teste grátis já foi usado nesta conta. ${p}, a partir de hoje. Cancele quando quiser.`, planName: 'Independente', tagline: 'Receba agendamentos e pagamentos pelo link da sua bio.', billingAria: 'Cobrança', monthly: 'Mensal', yearlySave: (pct) => `Anual, economize ${pct}%`, perMonthLong: 'por mês', perYearLong: 'por ano', perMonth: (a) => `${a}/mês`, perYear: (a) => `${a}/ano`, submit: 'Continuar para o pagamento' },
  errors: {
    generic: 'Algo deu errado. Tente de novo.',
    config: 'Erro de configuração. Fale com o suporte.',
    usernameShort: 'Seu nome de usuária precisa ter pelo menos 3 caracteres.',
    reserved: 'Este nome de usuária é reservado, escolha outro.',
    taken: 'Este nome de usuária já está em uso.',
    linkClaimed: 'Alguém acabou de escolher este nome de usuária. Escolha outro.',
    emailInvalid: 'Digite um e-mail válido.',
    emailExists: 'Este e-mail já tem uma conta na Nelsy.',
    logInInstead: 'Entre na sua conta',
    nameShort: 'Digite seu nome completo.',
    phoneRequired: 'Digite seu número de telefone (usamos apenas para a segurança da sua conta).',
    phoneShort: 'Este número parece curto demais. Digite sem o código do país.',
    category: 'Escolha pelo menos uma categoria.',
    choice: 'Escolha a opção mais próxima da sua realidade.',
    trialFailed: 'Não foi possível iniciar seu teste. Tente de novo.',
    network: 'Sem conexão. Verifique sua internet e tente de novo.',
    rateLimit: 'Muitas tentativas. Aguarde um minuto e tente de novo.',
    passwordWeak: 'Esta senha é fácil demais de adivinhar. Escolha outra.',
    profileTimeout: 'Sua conta está demorando mais que o normal para ficar pronta. Toque no botão de novo.',
    password: {
      required: 'A senha é obrigatória.',
      too_short: 'Sua senha precisa ter pelo menos 8 caracteres.',
      missing_uppercase: 'Sua senha precisa de uma letra maiúscula.',
      missing_lowercase: 'Sua senha precisa de uma letra minúscula.',
      missing_number: 'Sua senha precisa de um número.',
    },
  },
  dateLocale: 'pt-BR',
};

const de: SignupCopy = {
  back: 'Zurück',
  next: 'Weiter',
  saving: 'Wird gespeichert...',
  skip: 'Überspringen',
  notNow: 'Nicht jetzt',
  step: (n, total) => `Schritt ${n}/${total}`,
  signup: {
    title: 'Hey 👋',
    sub: 'Füllen wir deinen Kalender!',
    username: 'Benutzername',
    email: 'E-Mail',
    password: 'Passwort',
    linkPlaceholder: 'deinname',
    checking: 'Wird geprüft...',
    available: 'Verfügbar',
    taken: 'Schon vergeben',
    reserved: 'Reserviert, wähle einen anderen',
    show: 'Anzeigen',
    hide: 'Verbergen',
    showAria: 'Passwort anzeigen',
    hideAria: 'Passwort verbergen',
    rules: ['Mindestens 8 Zeichen', 'Ein Großbuchstabe', 'Ein Kleinbuchstabe', 'Eine Zahl'],
    submit: 'Los geht’s',
    creating: 'Dein Konto wird erstellt...',
    accountReady: 'Dein Konto ist erstellt. Deinen Benutzernamen kannst du noch ändern.',
    haveAccount: 'Du hast schon ein Konto?',
    logIn: 'Anmelden',
    legal: { before: 'Mit der Registrierung akzeptierst du unsere', terms: 'AGB', middle: ' und bestätigst, dass du unsere', privacy: 'Datenschutzerklärung', end: ' gelesen hast.' },
  },
  details: {
    title: 'Erzähl uns von dir',
    sub: (h) => `@${h}, wir brauchen noch ein paar Infos!`,
    you: 'du',
    fullName: 'Vollständiger Name',
    phone: 'Telefonnummer',
    phoneOptional: 'Telefon (optional)',
    didYouMean: 'Meintest du',
    countryAria: (name, code) => `Ländervorwahl ${name} ${code}`,
    search: 'Land suchen',
    close: 'Schließen',
    noResults: 'Keine Ergebnisse',
  },
  categories: {
    title: 'Was passt am besten zu dir?',
    aria: 'Kategorien',
    hint: 'Wähle bis zu zwei',
    labels: {
      nails: 'Nägel', nail_art: 'Nail Art', gelx: 'Gel-X & Verlängerungen', lashes: 'Wimpern', brows: 'Augenbrauen', makeup: 'Make-up',
      hair: 'Haare', skin: 'Haut & Kosmetik', nail_education: 'Nagel-Schulungen', beauty_content: 'Beauty-Content', salon_owner: 'Salonbesitzerin', other: 'Sonstiges',
    },
  },
  questions: {
    booking_method: {
      title: 'Super! Wie buchen dich deine Kundinnen heute?',
      choices: { dms_texts: 'DMs und SMS', notebook: 'Notizbuch oder Notizen-App', other_app: 'Eine andere Buchungs-App', starting_out: 'Ich fange gerade an' },
    },
    clients_per_week: {
      title: 'Wie viele Kundinnen hast du pro Woche?',
      choices: { '0_5': '0 bis 5', '6_15': '6 bis 15', '16_30': '16 bis 30', '30_plus': '30+' },
    },
    first_goal: {
      title: 'Wobei soll Nelsy dir zuerst helfen?',
      choices: { online_booking: 'Online-Buchung', deposits_no_shows: 'Anzahlungen und No-Shows', get_paid_online: 'Online bezahlt werden', sell_guides: 'Guides und Kurse verkaufen' },
    },
  },
  referral: {
    title: 'Hat dir jemand Nelsy empfohlen?',
    aria: 'Wer hat dir Nelsy empfohlen',
    placeholder: '@Name der Nageldesignerin',
    note: 'Sag uns, wer dir Nelsy empfohlen hat, und wir bedanken uns bei ihr 🎁',
    finish: 'Fertig',
  },
  trial: {
    title: 'So läuft dein Test ab',
    sub: (d, price) => `${d} Tage kostenlos, danach ${price}`,
    perMonth: (a) => `${a}/Monat`,
    billedYearly: 'jährliche Abrechnung',
    intervalAria: 'Abrechnung',
    monthly: 'Monatlich',
    yearly: 'Jährlich',
    today: 'Heute',
    todayText: 'Deine Buchungsseite geht über deinen Link in der Bio online.',
    inDays: (d) => `In ${d} Tagen`,
    reminderText: 'Wir erinnern dich daran, dass dein Test bald endet.',
    charged: (p) => [`Dir werden ${p} berechnet, `, 'jederzeit vorher kündbar', '.'],
    covers: (z, e) => `Heute ${z}. Nelsy nimmt 0 % Provision auf deine Buchungen: Ein einziger Termin für ${e} im Monat bezahlt deinen Tarif.`,
    start: 'Kostenlosen Test starten',
    starting: 'Dein Test wird gestartet...',
    decideLater: 'Später entscheiden',
    decideLaterHint: "Erstelle zuerst deine Seite. Sie geht online, sobald du deinen Test startest.",
    terms: 'AGB',
    privacy: 'Datenschutz',
    logout: 'Abmelden',
  },
  card: { title: 'Karte hinterlegen', sub: (date) => `Vor dem ${date} wird nichts abgebucht.`, dueToday: 'Heute fällig', orCard: 'oder mit Karte zahlen', secured: 'Sichere Zahlung über Stripe', processing: 'Wird verarbeitet...', failed: 'Deine Karte konnte nicht gespeichert werden. Bitte versuch es noch einmal.', loadFailed: 'Das Kartenformular konnte nicht geladen werden. Geh zurück und versuch es noch einmal.', incomplete: 'Es fehlen noch Kartendaten. Prüf die rot markierten Felder.' },
  reactivate: { title: 'Reaktiviere deine Seite', sub: (p) => `Der kostenlose Test wurde auf diesem Konto bereits genutzt. ${p}, ab heute. Jederzeit kündbar.`, planName: 'Independent', tagline: 'Buchungen und Zahlungen über deinen Link in der Bio.', billingAria: 'Abrechnung', monthly: 'Monatlich', yearlySave: (pct) => `Jährlich, ${pct} % sparen`, perMonthLong: 'pro Monat', perYearLong: 'pro Jahr', perMonth: (a) => `${a}/Monat`, perYear: (a) => `${a}/Jahr`, submit: 'Weiter zur Zahlung' },
  errors: {
    generic: 'Etwas ist schiefgelaufen. Bitte versuch es noch einmal.',
    config: 'Konfigurationsfehler. Bitte wende dich an den Support.',
    usernameShort: 'Dein Benutzername braucht mindestens 3 Zeichen.',
    reserved: 'Dieser Benutzername ist reserviert, bitte wähle einen anderen.',
    taken: 'Dieser Benutzername ist schon vergeben.',
    linkClaimed: 'Jemand hat sich diesen Benutzernamen gerade gesichert. Bitte wähle einen anderen.',
    emailInvalid: 'Bitte gib eine gültige E-Mail-Adresse ein.',
    emailExists: 'Zu dieser E-Mail-Adresse gibt es schon ein Nelsy-Konto.',
    logInInstead: 'Melde dich stattdessen an',
    nameShort: 'Bitte gib deinen vollständigen Namen ein.',
    phoneRequired: 'Gib deine Telefonnummer ein (wir nutzen sie nur für die Sicherheit deines Kontos).',
    phoneShort: 'Diese Nummer wirkt zu kurz. Gib sie ohne Ländervorwahl ein.',
    category: 'Wähle mindestens eine Kategorie.',
    choice: 'Wähle die Option, die am besten zu dir passt.',
    trialFailed: 'Dein Test konnte nicht gestartet werden. Bitte versuch es noch einmal.',
    network: 'Keine Verbindung. Prüfe deine Internetverbindung und versuch es noch einmal.',
    rateLimit: 'Zu viele Versuche. Bitte warte eine Minute und versuch es noch einmal.',
    passwordWeak: 'Dieses Passwort ist zu leicht zu erraten. Bitte wähle ein anderes.',
    profileTimeout: 'Die Einrichtung deines Kontos dauert länger als üblich. Bitte tippe noch einmal auf den Button.',
    password: {
      required: 'Das Passwort ist erforderlich.',
      too_short: 'Dein Passwort braucht mindestens 8 Zeichen.',
      missing_uppercase: 'Dein Passwort braucht einen Großbuchstaben.',
      missing_lowercase: 'Dein Passwort braucht einen Kleinbuchstaben.',
      missing_number: 'Dein Passwort braucht eine Zahl.',
    },
  },
  dateLocale: 'de-DE',
};

export const SIGNUP_COPY: Record<Locale, SignupCopy> = { en, fr, es, pt, de };
