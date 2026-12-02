const routes = {
  home: { en: "/index.html", fr: "/fr/index.html", ar: "/ar/index.html" },
  about: { en: "/about.html", fr: "/fr/about.html", ar: "/ar/about.html" },
  services: { en: "/services.html", fr: "/fr/services.html", ar: "/ar/services.html" },
  publications: { en: "/publications/", fr: "/fr/publications/", ar: "/ar/publications/" },
  contact: { en: "/contact.html", fr: "/fr/contact.html", ar: "/ar/contact.html" },
  notFound: { en: "/404.html" }
};

function localizedUrl(pageKey, locale) {
  const localizedRoutes = routes[pageKey];

  if (!localizedRoutes) throw new Error(`Unknown page key: ${pageKey}`);
  if (!localizedRoutes[locale]) throw new Error(`Unsupported locale "${locale}" for page key "${pageKey}"`);

  return localizedRoutes[locale];
}

const serviceAnchors = {
  en: ["family-medicine", "holistic-consultations", "quantum-scan", "naturopathy", "hijamah", "physiotherapy", "dermatology", "judiciary-medical-expertise", "weight-loss"],
  fr: ["medecine-familiale", "consultations-holistiques", "quantum-scan", "naturopathie", "hijamah", "physiotherapie", "dermatologie", "expertise-medicale-judiciaire", "perte-de-poids"],
  ar: ["family-medicine", "holistic-consultations", "quantum-scan", "naturopathy", "hijamah", "physiotherapy", "dermatology", "judiciary-medical-expertise", "weight-loss"]
};

const featuredPublicationSlugs = [
  "nutrition-key-health",
  "hypotoxic-nutrition",
  "nature-to-factory"
];

const locales = {
  en: {
    clinicName: "Family Clinic",
    logoAlt: "Family Clinic Logo",
    homeAriaLabel: "Go to Family Clinic homepage",
    navigationAriaLabel: "Main navigation",
    languageSwitcherAriaLabel: "Choose language",
    mobileMenuAriaLabel: "Toggle mobile menu",
    navLabels: { home: "Home", about: "About", services: "Services", publications: "Publications", contact: "Contact" },
    skipToContent: "Skip to content",
    cta: { headerCall: "Call Us", heroCall: "Call to Book an Appointment" },
    status: {
      openNow: "Open now",
      openUntil: "Open now · closes at {time}",
      closedNow: "Closed now",
      reopensAt: "Closed · reopens at {time}",
      opensTodayAt: "Closed · opens today at {time}",
      opensAt: "Closed · opens {day} at {time}",
      days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      fallback: "Mon–Sat · Open from 9:00"
    },
    ui: {
      copied: "Copied to clipboard",
      copyShort: "Copy",
      copiedShort: "Copied",
      copyPhone: "Copy phone number",
      copyAddress: "Copy clinic address",
      copyEmail: "Copy email address",
      phoneCopied: "Phone number copied",
      addressCopied: "Clinic address copied",
      emailCopied: "Email address copied",
      closeMenu: "Close navigation menu"
    },
    mobileBar: {
      ariaLabel: "Quick clinic actions",
      call: "Call Clinic",
      directions: "Directions"
    },
    home: {
      eyebrow: "Ouled Oujih, Kenitra · Since 2021",
      secondaryCta: "Explore our 9 disciplines",
      entranceAlt: "Family Clinic entrance in Ouled Oujih, Kenitra",
      entranceCaption: "N°47, Bloc B, Ouled Oujih · Kenitra",
      servicesEyebrow: "Clinical Disciplines",
      servicesCta: "View all 9 services",
      aboutEyebrow: "Our Philosophy",
      aboutQuote: "“Let food be your medicine before your medicines become your food.”",
      aboutQuoteAuthor: "Hippocrates",
      aboutPillars: ["Integrative Family Medicine", "Listening & Continuity", "Clarity & Patient Education"],
      aboutEthos: [
        { num: "01", title: "Integrative Family Medicine", desc: "Four decades of clinical discernment paired with therapeutic nutrition and time-honored natural care." },
        { num: "02", title: "Unhurried Listening & Continuity", desc: "Consultations given the quiet time they deserve, walking beside your family from infancy to elderhood." },
        { num: "03", title: "Clarity & Patient Education", desc: "Clear, grounded medical explanations that help you understand the roots of illness and take an informed role in your health." }
      ],
      teamEyebrow: "The Practice",
      publicationsEyebrow: "The Reading Room · Health Library",
      publicationsTitle: "Read Dr. Said-Alaoui’s health library online",
      publicationsSubtitle: "Clear, deeply considered monographs on hypotoxic nutrition, preventive medicine, and chronic health, written by Dr. Said-Alaoui Moulay Abdellah so every patient can understand their own body.",
      publicationsCta: "Enter the Reading Room",
      readArticle: "Read monograph",
      bookEyebrow: "From the Bookshelf · 200 Recipes",
      bookTitle: "Cooking to Heal",
      bookDesc: "Twenty complete hypotoxic, gluten-free, and dairy-free recipes drawn from the 200-recipe volume, free to read, cook from, and print at home.",
      bookCta: "Explore 20 Recipes",
      bookAlt: "Cooking to Heal book cover",
      bookUrl: "/publications/cooking-to-heal/",
      bookImage: "/assets/images/publications/book-640.webp",
      bookImageSmall: "/assets/images/publications/book-240.webp"
    },
    footer: {
      description: "Integrative family medicine in Kenitra, uniting forty years of clinical wisdom, therapeutic nutrition, and unhurried human care across generations.",
      quickLinksHeading: "Quick Links", servicesHeading: "Services", contactHeading: "Contact Info",
      addressLabel: "Address:", phoneLabel: "Phone:", emailLabel: "Email:", hoursLabel: "Hours:",
      copyright: "Family Clinic. All rights reserved.", poweredBy: "Powered by", netriaLogoAlt: "Netria Logo"
    },
    contact: {
      title: "Contact Information", addressLabel: "Address", phoneLabel: "Phone", emailLabel: "Email", languagesLabel: "Languages", hoursLabel: "Opening Hours",
      addressLines: ["N°47, Bloc B, Ouled Oujih", "Kenitra, Morocco", "14080"], languages: "English, French, Arabic",
      hours: [{ day: "Monday - Thursday", time: ["9:00 - 17:00"] }, { day: "Friday", time: ["9:00 - 13:00", "15:00 - 18:00"] }, { day: "Saturday", time: ["9:00 - 13:00"] }, { day: "Sunday", time: ["Closed"] }],
      bandHours: [
        { days: "1,2,3,4", day: "Mon – Thu", time: "9:00 – 17:00" },
        { days: "5", day: "Friday", time: "9:00 – 13:00 · 15:00 – 18:00" },
        { days: "6", day: "Saturday", time: "9:00 – 13:00" },
        { days: "0", day: "Sunday", time: "Closed", closed: true }
      ],
      footerHours: ["Mon-Thu: 9:00 - 17:00", "Fri: 9:00 - 13:00, 15:00 - 18:00", "Sat: 9:00 - 13:00"]
    },
    services: ["Family Medicine", "Holistic Consultations", "Quantum Scan", "Naturopathy", "Hijamah", "Physiotherapy", "Dermatology & Integrative Surgery", "Judiciary Medical Expertise", "Weight Loss"]
  },
  fr: {
    clinicName: "Family Clinic",
    logoAlt: "Logo Family Clinic",
    homeAriaLabel: "Aller à la page d'accueil de Family Clinic",
    navigationAriaLabel: "Navigation principale",
    languageSwitcherAriaLabel: "Choisir la langue",
    mobileMenuAriaLabel: "Basculer le menu mobile",
    navLabels: { home: "Accueil", about: "À Propos", services: "Services", publications: "Publications", contact: "Contact" },
    skipToContent: "Aller au contenu",
    cta: { headerCall: "Appelez-nous", heroCall: "Appelez pour prendre rendez-vous" },
    status: {
      openNow: "Ouvert maintenant",
      openUntil: "Ouvert · ferme à {time}",
      closedNow: "Fermé actuellement",
      reopensAt: "Fermé · rouvre à {time}",
      opensTodayAt: "Fermé · ouvre aujourd'hui à {time}",
      opensAt: "Fermé · ouvre {day} à {time}",
      days: ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."],
      fallback: "Lun–Sam · Ouvert dès 9h00"
    },
    ui: {
      copied: "Copié dans le presse-papiers",
      copyShort: "Copier",
      copiedShort: "Copié",
      copyPhone: "Copier le numéro de téléphone",
      copyAddress: "Copier l'adresse de la clinique",
      copyEmail: "Copier l'adresse email",
      phoneCopied: "Numéro de téléphone copié",
      addressCopied: "Adresse de la clinique copiée",
      emailCopied: "Adresse email copiée",
      closeMenu: "Fermer le menu de navigation"
    },
    mobileBar: {
      ariaLabel: "Actions rapides de la clinique",
      call: "Appeler",
      directions: "Itinéraire"
    },
    home: {
      eyebrow: "Ouled Oujih, Kénitra · Depuis 2021",
      secondaryCta: "Découvrir nos 9 disciplines",
      entranceAlt: "Entrée de Family Clinic à Ouled Oujih, Kénitra",
      entranceCaption: "N°47, Bloc B, Ouled Oujih · Kénitra",
      servicesEyebrow: "Disciplines cliniques",
      servicesCta: "Voir les 9 services",
      aboutEyebrow: "Notre approche",
      aboutQuote: "« Que ton aliment soit ton seul médicament avant que tes médicaments ne deviennent ton aliment. »",
      aboutQuoteAuthor: "Hippocrate",
      aboutPillars: ["Médecine de famille intégrative", "Écoute & continuité", "Clarté & pédagogie santé"],
      aboutEthos: [
        { num: "01", title: "Médecine de famille intégrative", desc: "La rigueur de quarante ans de clinique alliée à la nutrition thérapeutique et aux soins naturels éprouvés." },
        { num: "02", title: "Écoute posée & continuité", desc: "Des consultations qui prennent le temps nécessaire pour accompagner chaque génération de votre famille." },
        { num: "03", title: "Clarté & pédagogie santé", desc: "Des explications médicales limpides pour comprendre l’origine de vos troubles et devenir acteur éclairé de votre santé." }
      ],
      teamEyebrow: "Le Cabinet",
      publicationsEyebrow: "La Bibliothèque · Écrits de santé",
      publicationsTitle: "Lire les écrits santé du Dr Said-Alaoui en ligne",
      publicationsSubtitle: "Des monographies claires et approfondies sur l’alimentation hypotoxique, la prévention et les maladies chroniques, rédigées par le Dr Said-Alaoui Moulay Abdellah pour éclairer chaque patient.",
      publicationsCta: "Entrer dans la bibliothèque",
      readArticle: "Lire la monographie",
      bookEyebrow: "Ouvrage du cabinet · 200 recettes",
      bookTitle: "Cuisiner pour guérir",
      bookDesc: "Vingt recettes complètes, hypotoxiques, sans gluten ni produits laitiers, tirées du recueil de 200 recettes et librement accessibles à lire, cuisiner et imprimer.",
      bookCta: "Explorer 20 recettes",
      bookAlt: "Couverture du livre Cuisiner pour guérir",
      bookUrl: "/fr/publications/cooking-to-heal/",
      bookImage: "/assets/images/publications/book-fr-640.webp",
      bookImageSmall: "/assets/images/publications/book-fr-240.webp"
    },
    footer: {
      description: "Médecine de famille intégrative à Kénitra, alliant quarante ans d’expérience clinique, nutrition thérapeutique et attention humaine à travers les générations.",
      quickLinksHeading: "Liens rapides", servicesHeading: "Services", contactHeading: "Informations de contact",
      addressLabel: "Adresse :", phoneLabel: "Téléphone :", emailLabel: "Email :", hoursLabel: "Heures d'ouverture :",
      copyright: "Family Clinic. Tous droits réservés.", poweredBy: "Propulsé par", netriaLogoAlt: "Logo Netria"
    },
    contact: {
      title: "Informations de Contact", addressLabel: "Adresse", phoneLabel: "Téléphone", emailLabel: "Email", languagesLabel: "Langues", hoursLabel: "Horaires d'Ouverture",
      addressLines: ["N°47, Bloc B, Ouled Oujih", "Kénitra, Maroc", "14080"], languages: "Anglais, Français, Arabe",
      hours: [{ day: "Lundi - Jeudi", time: ["9:00 - 17:00"] }, { day: "Vendredi", time: ["9:00 - 13:00", "15:00 - 18:00"] }, { day: "Samedi", time: ["9:00 - 13:00"] }, { day: "Dimanche", time: ["Fermé"] }],
      bandHours: [
        { days: "1,2,3,4", day: "Lun – Jeu", time: "9:00 – 17:00" },
        { days: "5", day: "Vendredi", time: "9:00 – 13:00 · 15:00 – 18:00" },
        { days: "6", day: "Samedi", time: "9:00 – 13:00" },
        { days: "0", day: "Dimanche", time: "Fermé", closed: true }
      ],
      footerHours: ["Lun-Jeu : 9:00 - 17:00", "Ven : 9:00 - 13:00, 15:00 - 18:00", "Sam : 9:00 - 13:00"]
    },
    services: ["Médecine de famille", "Consultations Holistiques", "Quantum Scan", "Naturopathie", "Hijamah", "Physiothérapie", "Dermatologie & Chirurgie Intégrative", "Expertise Médicale Judiciaire", "Perte de Poids"]
  },
  ar: {
    clinicName: "عيادة الأسرة",
    logoAlt: "شعار عيادة الأسرة",
    homeAriaLabel: "عيادة الأسرة - الصفحة الرئيسية",
    navigationAriaLabel: "التنقل الرئيسي",
    languageSwitcherAriaLabel: "اختر اللغة",
    mobileMenuAriaLabel: "تبديل القائمة المحمولة",
    navLabels: { home: "الرئيسية", about: "نبذة عنا", services: "الخدمات", publications: "المنشورات", contact: "اتصل بنا" },
    skipToContent: "الانتقال إلى المحتوى",
    cta: { headerCall: "اتصل بنا", heroCall: "اتصل لحجز موعد" },
    status: {
      openNow: "مفتوح الآن",
      openUntil: "مفتوح الآن · يغلق على {time}",
      closedNow: "مغلق الآن",
      reopensAt: "مغلق · يعيد الفتح على {time}",
      opensTodayAt: "مغلق · يفتح اليوم على {time}",
      opensAt: "مغلق · يفتح {day} على {time}",
      days: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
      fallback: "الإثنين–السبت · يفتح من 9:00"
    },
    ui: {
      copied: "تم النسخ إلى الحافظة",
      copyShort: "نسخ",
      copiedShort: "تم النسخ",
      copyPhone: "نسخ رقم الهاتف",
      copyAddress: "نسخ عنوان العيادة",
      copyEmail: "نسخ البريد الإلكتروني",
      phoneCopied: "تم نسخ رقم الهاتف",
      addressCopied: "تم نسخ عنوان العيادة",
      emailCopied: "تم نسخ البريد الإلكتروني",
      closeMenu: "إغلاق قائمة التنقل"
    },
    mobileBar: {
      ariaLabel: "إجراءات سريعة للعيادة",
      call: "اتصل بالعيادة",
      directions: "الاتجاهات"
    },
    home: {
      eyebrow: "أولاد أوجيه، القنيطرة · منذ 2021",
      secondaryCta: "استكشف تخصصاتنا التسعة",
      entranceAlt: "مدخل عيادة الأسرة في أولاد أوجيه، القنيطرة",
      entranceCaption: "رقم 47، بلوك ب، أولاد أوجيه · القنيطرة",
      servicesEyebrow: "التخصصات الطبية",
      servicesCta: "عرض جميع الخدمات (9)",
      aboutEyebrow: "فلسفتنا الطبية",
      aboutQuote: "«ليكن غذاؤك دواءك قبل أن يصبح دواؤك غذاءك.»",
      aboutQuoteAuthor: "أبقراط",
      aboutPillars: ["طب أسرة تكاملي", "إنصات ومتابعة مستمرة", "وضوح وتثقيف صحي"],
      aboutEthos: [
        { num: "01", title: "طب أسرة تكاملي", desc: "بصيرة أربعة عقود من الممارسة السريرية مقترنة بالتغذية العلاجية ووسائل الطب الطبيعي الأصيل." },
        { num: "02", title: "إنصات متأنٍّ واستمرارية", desc: "استشارات تُمنح ما تستحقه من وقت وهدوء، ترافق عائلتكم من الطفولة المبكرة إلى مراحل العمر المتقدمة." },
        { num: "03", title: "وضوح وتثقيف صحي", desc: "شروح طبية مبسطة وواضحة تعينك على فهم جذور العلة والمشاركة بوعي في صون صحتك." }
      ],
      teamEyebrow: "العيادة",
      publicationsEyebrow: "قاعة القراءة · المكتبة الصحية",
      publicationsTitle: "طالِع المكتبة الصحية للدكتور سعيد العلوي مباشرة",
      publicationsSubtitle: "دراسات ومقالات طبية واضحة حول التغذية منخفضة السمية والطب الوقائي والأمراض المزمنة، أعدّها الدكتور سعيد العلوي مولاي عبد الله ليكون المريض على بصيرة من صحته.",
      publicationsCta: "دخول قاعة القراءة",
      readArticle: "اقرأ المقال",
      bookEyebrow: "من مكتبة العيادة · 200 وصفة",
      bookTitle: "الطبخ للشفاء",
      bookDesc: "عشرون وصفة متكاملة، منخفضة السمية وخالية من الغلوتين والألبان، مختارة من كتاب يضم 200 وصفة ومتاحة للقراءة والطبخ والطباعة مجاناً.",
      bookCta: "استكشف 20 وصفة",
      bookAlt: "غلاف كتاب الطبخ للشفاء",
      bookUrl: "/ar/publications/cooking-to-heal/",
      bookImage: "/assets/images/publications/book-ar-640.webp",
      bookImageSmall: "/assets/images/publications/book-ar-240.webp"
    },
    footer: {
      description: "طب أسرة تكاملي في القنيطرة يجمع بين أربعة عقود من الخبرة السريرية والتغذية العلاجية والرعاية الإنسانية المتأنية عبر الأجيال.",
      quickLinksHeading: "روابط سريعة", servicesHeading: "خدماتنا", contactHeading: "معلومات الاتصال",
      addressLabel: "العنوان:", phoneLabel: "الهاتف:", emailLabel: "البريد الإلكتروني:", hoursLabel: "ساعات العمل:",
      copyright: "عيادة الأسرة. جميع الحقوق محفوظة.", poweredBy: "مدعوم بواسطة", netriaLogoAlt: "شعار Netria"
    },
    contact: {
      title: "معلومات الاتصال", addressLabel: "العنوان", phoneLabel: "الهاتف", emailLabel: "البريد الإلكتروني", languagesLabel: "اللغات", hoursLabel: "ساعات العمل",
      addressLines: ["رقم 47، بلوك ب، أولاد أوجيه", "القنيطرة، المغرب", "14080"], languages: "العربية، الفرنسية، الإنجليزية",
      hours: [{ day: "الإثنين - الخميس", time: ["9:00 - 17:00"] }, { day: "الجمعة", time: ["9:00 - 13:00", "15:00 - 18:00"] }, { day: "السبت", time: ["9:00 - 13:00"] }, { day: "الأحد", time: ["مغلق"] }],
      bandHours: [
        { days: "1,2,3,4", day: "الإثنين – الخميس", time: "9:00 – 17:00" },
        { days: "5", day: "الجمعة", time: "9:00 – 13:00 · 15:00 – 18:00" },
        { days: "6", day: "السبت", time: "9:00 – 13:00" },
        { days: "0", day: "الأحد", time: "مغلق", closed: true }
      ],
      footerHours: ["الاثنين-الخميس: 9:00 - 17:00", "الجمعة: 9:00 - 13:00، 15:00 - 18:00", "السبت: 9:00 - 13:00"]
    },
    services: ["طب الأسرة", "الاستشارات الشمولية", "المسح الكمي", "الطب الطبيعي", "الحجامة", "العلاج الطبيعي", "طب الأمراض الجلدية والجراحة التكاملية", "الخبرة الطبية القضائية", "تخسيس الوزن"]
  }
};

export default {
  url: "https://www.familyclinic.doctor",
  analyticsDomain: "familyclinic.doctor",
  ogImage: "/assets/images/optimized/clinic/clinic_entrance_desktop_800x400.jpg",
  ogLocales: { en: "en_US", fr: "fr_FR", ar: "ar_MA" },
  routes,
  localizedUrl,
  localeNames: { en: "English", fr: "Français", ar: "العربية" },
  navigation: [{ key: "home" }, { key: "about" }, { key: "services" }, { key: "publications" }, { key: "contact" }],
  contact: { mapUrl: "https://maps.app.goo.gl/sPxKYDMUdsN9dVV2A", phone: "+212-641-745-441", email: "saidalaoui.m.a@gmail.com", latitude: "34.2611", longitude: "-6.5802", postalCode: "14080" },
  locales,
  serviceAnchors,
  featuredPublicationSlugs
};
