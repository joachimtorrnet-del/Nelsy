import type { Locale } from './locales';

/**
 * Copy of the signup flow (five short screens), written by hand in each language.
 * Same wording rules as src/i18n/site.ts.
 */
export interface SignupCopy {
  back: string;
  stepAria: (step: number, total: number) => string;
  next: string;
  saving: string;
  createAccount: string;
  creatingAccount: string;
  startTrial: string;
  /** Last step: main button (card saved on Stripe, nothing charged today) and the small way out. */
  card: { title: string; sub: (date: string) => string; dueToday: string; orCard: string; secured: string; processing: string; failed: string };
  starting: string;
  continueToPayment: string;
  skip: string;
  notNow: string;
  haveAccount: string;
  logIn: string;
  /** "By starting, you agree to the" [Terms] "and" [Privacy Policy] "." */
  agree: { starting: string; continuing: string; ours: string; terms: string; and: string; privacy: string; end: string; gdpr: string };
  errors: {
    generic: string;
    config: string;
    linkClaimed: string;
    trialFailed: (reason: string) => string;
    linkShort: string;
    reserved: string;
    taken: string;
    nameShort: string;
    emailRequired: string;
    emailInvalid: string;
    phoneShort: string;
    /** Keyed by the password rule that failed. */
    password: Record<'required' | 'too_short' | 'missing_uppercase' | 'missing_lowercase' | 'missing_number', string>;
  };
  link: { title: string; sub: string; aria: string; placeholder: string; checking: string; available: (url: string) => string; taken: string; reserved: string };
  name: { title: string; sub: string; label: string; placeholder: string };
  login: { title: string; sub: string; email: string; password: string; passwordPlaceholder: string; show: string; hide: string; showAria: string; hideAria: string; rules: [string, string, string, string] };
  phone: { title: string; sub: string; label: string; placeholder: string; search: string };
  trial: {
    title: string;
    sub: (days: number) => string;
    today: string;
    highlights: string[];
    after: (date: string, price: string) => string;
    perMonth: (amount: string) => string;
    perYear: (amount: string) => string;
    switchMonthly: (price: string) => string;
    preferYearly: (pct: number, price: string) => string;
    billedYearly: string;
  };
  reactivate: { title: string; sub: (price: string) => string; planName: string; tagline: string; billingAria: string; monthly: string; yearlySave: (pct: number) => string; perMonthLong: string; perYearLong: string };
  /** Locale tag used to write dates. */
  dateLocale: string;
  /** Name of the EU data protection regulation in this language. */
  gdprName: string;
}

const en: SignupCopy = {
  back: 'Back',
  stepAria: (s, t) => `Step ${s} of ${t}`,
  next: 'Next',
  saving: 'Saving...',
  createAccount: 'Create my account',
  creatingAccount: 'Creating your account...',
  startTrial: 'Start my free trial',
  card: { title: 'Add your card', sub: (date) => `You will not be charged until ${date}.`, dueToday: 'Due today', orCard: 'or pay by card', secured: 'Secured by Stripe', processing: 'Processing...', failed: 'Your card could not be saved. Please try again.' },
  starting: 'Starting...',
  continueToPayment: 'Continue to payment',
  skip: 'Skip',
  notNow: 'Not now',
  haveAccount: 'Have an account?',
  logIn: 'Log in',
  agree: { starting: 'By starting, you agree to the', continuing: 'By continuing, you agree to the', ours: 'By continuing, you agree to our', terms: 'Terms', and: 'and', privacy: 'Privacy Policy', end: '.', gdpr: 'Protected under' },
  errors: {
    generic: 'Something went wrong. Please try again.',
    config: 'Configuration error. Please contact support.',
    linkClaimed: 'Someone just claimed this link. Please choose another one.',
    trialFailed: (r) => `We could not start your trial: ${r}`,
    linkShort: 'Your link needs at least 3 characters.',
    reserved: 'This name is reserved, please choose another one.',
    taken: 'This link is already taken.',
    nameShort: 'Please enter your full name.',
    emailRequired: 'Email is required.',
    emailInvalid: 'Please enter a valid email address.',
    phoneShort: 'This number looks too short. Enter it without the country code.',
    password: {
      required: 'Password is required.',
      too_short: 'Your password needs at least 8 characters.',
      missing_uppercase: 'Your password needs one uppercase letter.',
      missing_lowercase: 'Your password needs one lowercase letter.',
      missing_number: 'Your password needs one number.',
    },
  },
  link: { title: 'Claim your link', sub: 'This is the link you put in your bio. Clients book you here.', aria: 'Your link', placeholder: 'yourname', checking: 'Checking...', available: (u) => `Available: ${u}`, taken: 'Already taken, try another one', reserved: 'This name is reserved, please choose another one' },
  name: { title: "What's your name?", sub: 'It shows on your page so clients know who they book.', label: 'Full name', placeholder: 'Your name' },
  login: { title: 'Create your login', sub: 'You will use it on getnelsy.com and in the app.', email: 'Email', password: 'Password', passwordPlaceholder: 'Create a password', show: 'Show', hide: 'Hide', showAria: 'Show password', hideAria: 'Hide password', rules: ['8+ characters', 'One uppercase letter', 'One lowercase letter', 'One number'] },
  phone: { title: 'Add your phone number', sub: 'Optional. We only use it for account security, never on your page.', label: 'Phone', placeholder: 'Phone number', search: 'Search country...' },
  trial: {
    title: 'Start your free trial',
    sub: (d) => `${d} days free. You will not be charged today.`,
    today: 'today',
    highlights: ['Your booking page in your link in bio', 'Online payments and deposits', 'Email reminder 24 hours before each appointment', 'Digital products and free guides', 'Shop my kit with your affiliate links', 'Online video sessions', '0% Nelsy commission'],
    after: (date, price) => `Your page goes live today. After ${date}, it is ${price}. Cancel anytime before that date and you pay nothing.`,
    perMonth: (a) => `${a}/month`,
    perYear: (a) => `${a}/year`,
    switchMonthly: (p) => `Switch to monthly (${p})`,
    preferYearly: (pct, p) => `Prefer yearly? Save ${pct}% (${p}, billed yearly)`,
    billedYearly: 'billed yearly',
  },
  reactivate: { title: 'Reactivate your page', sub: (p) => `Your free trial was already used on this account. ${p}, starting today. Cancel anytime.`, planName: 'Independent', tagline: 'Get booked and paid from your link in bio.', billingAria: 'Billing', monthly: 'Monthly', yearlySave: (pct) => `Yearly, save ${pct}%`, perMonthLong: 'per month', perYearLong: 'per year' },
  dateLocale: 'en-US',
  gdprName: 'GDPR',
};

const fr: SignupCopy = {
  back: 'Retour',
  stepAria: (s, t) => `Étape ${s} sur ${t}`,
  next: 'Suivant',
  saving: 'Enregistrement...',
  createAccount: 'Créer mon compte',
  creatingAccount: 'Création de ton compte...',
  startTrial: 'Commencer mon essai gratuit',
  card: { title: 'Ajoute ta carte', sub: (date) => `Tu ne seras pas débitée avant le ${date}.`, dueToday: 'À payer aujourd’hui', orCard: 'ou payer par carte', secured: 'Paiement sécurisé par Stripe', processing: 'Traitement...', failed: 'Ta carte n’a pas pu être enregistrée. Réessaie.' },
  starting: 'Démarrage...',
  continueToPayment: 'Continuer vers le paiement',
  skip: 'Passer',
  notNow: 'Plus tard',
  haveAccount: 'Tu as déjà un compte ?',
  logIn: 'Connexion',
  agree: { starting: 'En commençant, tu acceptes les', continuing: 'En continuant, tu acceptes les', ours: 'En continuant, tu acceptes nos', terms: 'Conditions', and: 'et la', privacy: 'Politique de confidentialité', end: '.', gdpr: 'Protégé par le' },
  errors: {
    generic: 'Une erreur est survenue. Réessaie.',
    config: 'Erreur de configuration. Contacte le support.',
    linkClaimed: 'Quelqu’un vient de prendre ce lien. Choisis-en un autre.',
    trialFailed: (r) => `Nous n’avons pas pu démarrer ton essai : ${r}`,
    linkShort: 'Ton lien doit contenir au moins 3 caractères.',
    reserved: 'Ce nom est réservé, choisis-en un autre.',
    taken: 'Ce lien est déjà pris.',
    nameShort: 'Indique ton nom complet.',
    emailRequired: 'L’e-mail est obligatoire.',
    emailInvalid: 'Indique une adresse e-mail valide.',
    phoneShort: 'Ce numéro semble trop court. Saisis-le sans l’indicatif du pays.',
    password: {
      required: 'Le mot de passe est obligatoire.',
      too_short: 'Ton mot de passe doit contenir au moins 8 caractères.',
      missing_uppercase: 'Ton mot de passe doit contenir une majuscule.',
      missing_lowercase: 'Ton mot de passe doit contenir une minuscule.',
      missing_number: 'Ton mot de passe doit contenir un chiffre.',
    },
  },
  link: { title: 'Choisis ton lien', sub: 'C’est le lien à mettre dans ta bio. Tes clientes réservent ici.', aria: 'Ton lien', placeholder: 'tonnom', checking: 'Vérification...', available: (u) => `Disponible : ${u}`, taken: 'Déjà pris, essaies-en un autre', reserved: 'Ce nom est réservé, choisis-en un autre' },
  name: { title: 'Comment t’appelles-tu ?', sub: 'Ton nom s’affiche sur ta page pour que tes clientes sachent chez qui elles réservent.', label: 'Nom complet', placeholder: 'Ton nom' },
  login: { title: 'Crée tes identifiants', sub: 'Tu les utiliseras sur getnelsy.com et dans l’application.', email: 'E-mail', password: 'Mot de passe', passwordPlaceholder: 'Crée un mot de passe', show: 'Afficher', hide: 'Masquer', showAria: 'Afficher le mot de passe', hideAria: 'Masquer le mot de passe', rules: ['8 caractères ou plus', 'Une majuscule', 'Une minuscule', 'Un chiffre'] },
  phone: { title: 'Ajoute ton numéro de téléphone', sub: 'Facultatif. Il sert uniquement à sécuriser ton compte, jamais sur ta page.', label: 'Téléphone', placeholder: 'Numéro de téléphone', search: 'Rechercher un pays...' },
  trial: {
    title: 'Commence ton essai gratuit',
    sub: (d) => `${d} jours gratuits. Tu ne seras pas débitée aujourd’hui.`,
    today: 'aujourd’hui',
    highlights: ['Ta page de réservation dans ton lien en bio', 'Paiements en ligne et acomptes', 'Rappel par e-mail 24 heures avant chaque rendez-vous', 'Produits numériques et guides gratuits', 'Shop my kit avec tes liens d’affiliation', 'Séances en visio', '0 % de commission Nelsy'],
    after: (date, price) => `Ta page est en ligne dès aujourd’hui. Après le ${date}, c’est ${price}. Annule à tout moment avant cette date et tu ne paies rien.`,
    perMonth: (a) => `${a}/mois`,
    perYear: (a) => `${a}/an`,
    switchMonthly: (p) => `Passer au mensuel (${p})`,
    preferYearly: (pct, p) => `Tu préfères l’annuel ? Économise ${pct} % (${p}, facturé à l’année)`,
    billedYearly: 'facturé à l’année',
  },
  reactivate: { title: 'Réactive ta page', sub: (p) => `L’essai gratuit a déjà été utilisé sur ce compte. ${p}, à partir d’aujourd’hui. Annulation à tout moment.`, planName: 'Indépendante', tagline: 'Tes réservations et tes paiements, depuis ton lien en bio.', billingAria: 'Facturation', monthly: 'Mensuel', yearlySave: (pct) => `Annuel, ${pct} % d’économie`, perMonthLong: 'par mois', perYearLong: 'par an' },
  dateLocale: 'fr-FR',
  gdprName: 'RGPD',
};

const es: SignupCopy = {
  back: 'Atrás',
  stepAria: (s, t) => `Paso ${s} de ${t}`,
  next: 'Siguiente',
  saving: 'Guardando...',
  createAccount: 'Crear mi cuenta',
  creatingAccount: 'Creando tu cuenta...',
  startTrial: 'Empezar mi prueba gratis',
  card: { title: 'Añade tu tarjeta', sub: (date) => `No se te cobrará nada hasta el ${date}.`, dueToday: 'A pagar hoy', orCard: 'o paga con tarjeta', secured: 'Pago seguro con Stripe', processing: 'Procesando...', failed: 'No se pudo guardar tu tarjeta. Inténtalo de nuevo.' },
  starting: 'Empezando...',
  continueToPayment: 'Continuar al pago',
  skip: 'Omitir',
  notNow: 'Ahora no',
  haveAccount: '¿Ya tienes una cuenta?',
  logIn: 'Iniciar sesión',
  agree: { starting: 'Al empezar, aceptas los', continuing: 'Al continuar, aceptas los', ours: 'Al continuar, aceptas nuestros', terms: 'Términos', and: 'y la', privacy: 'Política de privacidad', end: '.', gdpr: 'Protegido por el' },
  errors: {
    generic: 'Algo salió mal. Inténtalo de nuevo.',
    config: 'Error de configuración. Contacta con soporte.',
    linkClaimed: 'Alguien acaba de elegir este link. Elige otro.',
    trialFailed: (r) => `No pudimos iniciar tu prueba: ${r}`,
    linkShort: 'Tu link necesita al menos 3 caracteres.',
    reserved: 'Este nombre está reservado, elige otro.',
    taken: 'Este link ya está ocupado.',
    nameShort: 'Escribe tu nombre completo.',
    emailRequired: 'El correo es obligatorio.',
    emailInvalid: 'Escribe un correo electrónico válido.',
    phoneShort: 'Este número parece demasiado corto. Escríbelo sin el prefijo del país.',
    password: {
      required: 'La contraseña es obligatoria.',
      too_short: 'Tu contraseña necesita al menos 8 caracteres.',
      missing_uppercase: 'Tu contraseña necesita una mayúscula.',
      missing_lowercase: 'Tu contraseña necesita una minúscula.',
      missing_number: 'Tu contraseña necesita un número.',
    },
  },
  link: { title: 'Elige tu link', sub: 'Es el link que pones en tu bio. Tus clientas reservan aquí.', aria: 'Tu link', placeholder: 'tunombre', checking: 'Comprobando...', available: (u) => `Disponible: ${u}`, taken: 'Ya está ocupado, prueba con otro', reserved: 'Este nombre está reservado, elige otro' },
  name: { title: '¿Cómo te llamas?', sub: 'Aparece en tu página para que tus clientas sepan con quién reservan.', label: 'Nombre completo', placeholder: 'Tu nombre' },
  login: { title: 'Crea tu acceso', sub: 'Lo usarás en getnelsy.com y en la app.', email: 'Correo electrónico', password: 'Contraseña', passwordPlaceholder: 'Crea una contraseña', show: 'Mostrar', hide: 'Ocultar', showAria: 'Mostrar contraseña', hideAria: 'Ocultar contraseña', rules: ['8 caracteres o más', 'Una mayúscula', 'Una minúscula', 'Un número'] },
  phone: { title: 'Añade tu número de teléfono', sub: 'Opcional. Solo lo usamos para la seguridad de tu cuenta, nunca en tu página.', label: 'Teléfono', placeholder: 'Número de teléfono', search: 'Buscar país...' },
  trial: {
    title: 'Empieza tu prueba gratis',
    sub: (d) => `${d} días gratis. Hoy no se te cobrará nada.`,
    today: 'hoy',
    highlights: ['Tu página de reservas en el link de tu bio', 'Pagos online y anticipos', 'Recordatorio por correo 24 horas antes de cada cita', 'Productos digitales y guías gratis', 'Shop my kit con tus links de afiliada', 'Sesiones por videollamada', '0 % de comisión de Nelsy'],
    after: (date, price) => `Tu página se publica hoy. Después del ${date}, son ${price}. Cancela en cualquier momento antes de esa fecha y no pagas nada.`,
    perMonth: (a) => `${a}/mes`,
    perYear: (a) => `${a}/año`,
    switchMonthly: (p) => `Cambiar a mensual (${p})`,
    preferYearly: (pct, p) => `¿Prefieres el plan anual? Ahorra ${pct} % (${p}, facturado al año)`,
    billedYearly: 'facturado al año',
  },
  reactivate: { title: 'Reactiva tu página', sub: (p) => `La prueba gratis ya se usó en esta cuenta. ${p}, a partir de hoy. Cancela cuando quieras.`, planName: 'Independiente', tagline: 'Recibe reservas y pagos desde el link de tu bio.', billingAria: 'Facturación', monthly: 'Mensual', yearlySave: (pct) => `Anual, ahorra ${pct} %`, perMonthLong: 'al mes', perYearLong: 'al año' },
  dateLocale: 'es-ES',
  gdprName: 'RGPD',
};

const pt: SignupCopy = {
  back: 'Voltar',
  stepAria: (s, t) => `Etapa ${s} de ${t}`,
  next: 'Avançar',
  saving: 'Salvando...',
  createAccount: 'Criar minha conta',
  creatingAccount: 'Criando sua conta...',
  startTrial: 'Começar meu teste grátis',
  card: { title: 'Adicione seu cartão', sub: (date) => `Você não será cobrada antes de ${date}.`, dueToday: 'A pagar hoje', orCard: 'ou pague com cartão', secured: 'Pagamento seguro com Stripe', processing: 'Processando...', failed: 'Não foi possível salvar seu cartão. Tente de novo.' },
  starting: 'Começando...',
  continueToPayment: 'Continuar para o pagamento',
  skip: 'Pular',
  notNow: 'Agora não',
  haveAccount: 'Já tem uma conta?',
  logIn: 'Entrar',
  agree: { starting: 'Ao começar, você aceita os', continuing: 'Ao continuar, você aceita os', ours: 'Ao continuar, você aceita nossos', terms: 'Termos', and: 'e a', privacy: 'Política de Privacidade', end: '.', gdpr: 'Protegido pelo' },
  errors: {
    generic: 'Algo deu errado. Tente de novo.',
    config: 'Erro de configuração. Fale com o suporte.',
    linkClaimed: 'Alguém acabou de escolher este link. Escolha outro.',
    trialFailed: (r) => `Não foi possível iniciar seu teste: ${r}`,
    linkShort: 'Seu link precisa ter pelo menos 3 caracteres.',
    reserved: 'Este nome é reservado, escolha outro.',
    taken: 'Este link já está em uso.',
    nameShort: 'Digite seu nome completo.',
    emailRequired: 'O e-mail é obrigatório.',
    emailInvalid: 'Digite um e-mail válido.',
    phoneShort: 'Este número parece curto demais. Digite sem o código do país.',
    password: {
      required: 'A senha é obrigatória.',
      too_short: 'Sua senha precisa ter pelo menos 8 caracteres.',
      missing_uppercase: 'Sua senha precisa de uma letra maiúscula.',
      missing_lowercase: 'Sua senha precisa de uma letra minúscula.',
      missing_number: 'Sua senha precisa de um número.',
    },
  },
  link: { title: 'Escolha seu link', sub: 'É o link que você coloca na bio. Suas clientes agendam aqui.', aria: 'Seu link', placeholder: 'seunome', checking: 'Verificando...', available: (u) => `Disponível: ${u}`, taken: 'Já está em uso, tente outro', reserved: 'Este nome é reservado, escolha outro' },
  name: { title: 'Qual é o seu nome?', sub: 'Ele aparece na sua página para suas clientes saberem com quem estão agendando.', label: 'Nome completo', placeholder: 'Seu nome' },
  login: { title: 'Crie seu acesso', sub: 'Você vai usá-lo em getnelsy.com e no aplicativo.', email: 'E-mail', password: 'Senha', passwordPlaceholder: 'Crie uma senha', show: 'Mostrar', hide: 'Ocultar', showAria: 'Mostrar senha', hideAria: 'Ocultar senha', rules: ['8 caracteres ou mais', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número'] },
  phone: { title: 'Adicione seu telefone', sub: 'Opcional. Usamos apenas para a segurança da sua conta, nunca na sua página.', label: 'Telefone', placeholder: 'Número de telefone', search: 'Buscar país...' },
  trial: {
    title: 'Comece seu teste grátis',
    sub: (d) => `${d} dias grátis. Você não será cobrada hoje.`,
    today: 'hoje',
    highlights: ['Sua página de agendamento no link da bio', 'Pagamentos online e sinal', 'Lembrete por e-mail 24 horas antes de cada atendimento', 'Produtos digitais e guias gratuitos', 'Shop my kit com seus links de afiliada', 'Sessões por vídeo', '0% de comissão da Nelsy'],
    after: (date, price) => `Sua página entra no ar hoje. Depois de ${date}, são ${price}. Cancele a qualquer momento antes dessa data e você não paga nada.`,
    perMonth: (a) => `${a}/mês`,
    perYear: (a) => `${a}/ano`,
    switchMonthly: (p) => `Mudar para o mensal (${p})`,
    preferYearly: (pct, p) => `Prefere o anual? Economize ${pct}% (${p}, cobrado por ano)`,
    billedYearly: 'cobrado por ano',
  },
  reactivate: { title: 'Reative sua página', sub: (p) => `O teste grátis já foi usado nesta conta. ${p}, a partir de hoje. Cancele quando quiser.`, planName: 'Independente', tagline: 'Receba agendamentos e pagamentos pelo link da sua bio.', billingAria: 'Cobrança', monthly: 'Mensal', yearlySave: (pct) => `Anual, economize ${pct}%`, perMonthLong: 'por mês', perYearLong: 'por ano' },
  dateLocale: 'pt-BR',
  gdprName: 'RGPD',
};

const de: SignupCopy = {
  back: 'Zurück',
  stepAria: (s, t) => `Schritt ${s} von ${t}`,
  next: 'Weiter',
  saving: 'Wird gespeichert...',
  createAccount: 'Konto erstellen',
  creatingAccount: 'Dein Konto wird erstellt...',
  startTrial: 'Kostenlosen Test starten',
  card: { title: 'Karte hinterlegen', sub: (date) => `Vor dem ${date} wird nichts abgebucht.`, dueToday: 'Heute fällig', orCard: 'oder mit Karte zahlen', secured: 'Sichere Zahlung über Stripe', processing: 'Wird verarbeitet...', failed: 'Deine Karte konnte nicht gespeichert werden. Bitte versuche es erneut.' },
  starting: 'Wird gestartet...',
  continueToPayment: 'Weiter zur Zahlung',
  skip: 'Überspringen',
  notNow: 'Nicht jetzt',
  haveAccount: 'Du hast schon ein Konto?',
  logIn: 'Anmelden',
  agree: { starting: 'Mit dem Start akzeptierst du die', continuing: 'Wenn du fortfährst, akzeptierst du die', ours: 'Wenn du fortfährst, akzeptierst du unsere', terms: 'AGB', and: 'und die', privacy: 'Datenschutzerklärung', end: '.', gdpr: 'Geschützt durch die' },
  errors: {
    generic: 'Etwas ist schiefgelaufen. Bitte versuch es noch einmal.',
    config: 'Konfigurationsfehler. Bitte wende dich an den Support.',
    linkClaimed: 'Jemand hat sich diesen Link gerade gesichert. Bitte wähle einen anderen.',
    trialFailed: (r) => `Dein Test konnte nicht gestartet werden: ${r}`,
    linkShort: 'Dein Link braucht mindestens 3 Zeichen.',
    reserved: 'Dieser Name ist reserviert, bitte wähle einen anderen.',
    taken: 'Dieser Link ist schon vergeben.',
    nameShort: 'Bitte gib deinen vollständigen Namen ein.',
    emailRequired: 'Die E-Mail-Adresse ist erforderlich.',
    emailInvalid: 'Bitte gib eine gültige E-Mail-Adresse ein.',
    phoneShort: 'Diese Nummer wirkt zu kurz. Gib sie ohne Ländervorwahl ein.',
    password: {
      required: 'Das Passwort ist erforderlich.',
      too_short: 'Dein Passwort braucht mindestens 8 Zeichen.',
      missing_uppercase: 'Dein Passwort braucht einen Großbuchstaben.',
      missing_lowercase: 'Dein Passwort braucht einen Kleinbuchstaben.',
      missing_number: 'Dein Passwort braucht eine Zahl.',
    },
  },
  link: { title: 'Sichere dir deinen Link', sub: 'Das ist der Link für deine Bio. Hier buchen dich deine Kundinnen.', aria: 'Dein Link', placeholder: 'deinname', checking: 'Wird geprüft...', available: (u) => `Verfügbar: ${u}`, taken: 'Schon vergeben, probier einen anderen', reserved: 'Dieser Name ist reserviert, bitte wähle einen anderen' },
  name: { title: 'Wie heißt du?', sub: 'Dein Name steht auf deiner Seite, damit Kundinnen wissen, bei wem sie buchen.', label: 'Vollständiger Name', placeholder: 'Dein Name' },
  login: { title: 'Erstelle deinen Login', sub: 'Du nutzt ihn auf getnelsy.com und in der App.', email: 'E-Mail', password: 'Passwort', passwordPlaceholder: 'Passwort erstellen', show: 'Anzeigen', hide: 'Verbergen', showAria: 'Passwort anzeigen', hideAria: 'Passwort verbergen', rules: ['Mindestens 8 Zeichen', 'Ein Großbuchstabe', 'Ein Kleinbuchstabe', 'Eine Zahl'] },
  phone: { title: 'Füge deine Telefonnummer hinzu', sub: 'Optional. Wir nutzen sie nur für die Sicherheit deines Kontos, nie auf deiner Seite.', label: 'Telefon', placeholder: 'Telefonnummer', search: 'Land suchen...' },
  trial: {
    title: 'Starte deinen kostenlosen Test',
    sub: (d) => `${d} Tage kostenlos. Heute wird nichts abgebucht.`,
    today: 'heute',
    highlights: ['Deine Buchungsseite in deinem Link in der Bio', 'Online-Zahlungen und Anzahlungen', 'Erinnerung per E-Mail 24 Stunden vor jedem Termin', 'Digitale Produkte und kostenlose Guides', 'Shop my kit mit deinen Affiliate-Links', 'Online-Sessions per Video', '0 % Nelsy-Provision'],
    after: (date, price) => `Deine Seite geht heute online. Nach dem ${date} kostet es ${price}. Kündige jederzeit vorher und du zahlst nichts.`,
    perMonth: (a) => `${a}/Monat`,
    perYear: (a) => `${a}/Jahr`,
    switchMonthly: (p) => `Zu monatlich wechseln (${p})`,
    preferYearly: (pct, p) => `Lieber jährlich? Spare ${pct} % (${p}, jährliche Abrechnung)`,
    billedYearly: 'jährliche Abrechnung',
  },
  reactivate: { title: 'Reaktiviere deine Seite', sub: (p) => `Der kostenlose Test wurde auf diesem Konto bereits genutzt. ${p}, ab heute. Jederzeit kündbar.`, planName: 'Independent', tagline: 'Buchungen und Zahlungen über deinen Link in der Bio.', billingAria: 'Abrechnung', monthly: 'Monatlich', yearlySave: (pct) => `Jährlich, ${pct} % sparen`, perMonthLong: 'pro Monat', perYearLong: 'pro Jahr' },
  dateLocale: 'de-DE',
  gdprName: 'DSGVO',
};

export const SIGNUP_COPY: Record<Locale, SignupCopy> = { en, fr, es, pt, de };
