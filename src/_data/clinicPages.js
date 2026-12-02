const serviceMedia = [
  {
    key: "family-medicine",
    num: "01",
    category: "medical",
    pubCategory: "well-being"
  },
  {
    key: "holistic-consultations",
    num: "02",
    category: "holistic",
    pubCategory: "well-being"
  },
  {
    key: "quantum-scan",
    num: "03",
    category: "wellness",
    pubCategory: "longevity"
  },
  {
    key: "naturopathy",
    num: "04",
    category: "holistic",
    pubCategory: "nutrition"
  },
  {
    key: "hijamah",
    num: "05",
    category: "holistic",
    pubCategory: "elimination"
  },
  {
    key: "physiotherapy",
    num: "06",
    category: "holistic",
    pubCategory: "well-being"
  },
  {
    key: "dermatology",
    num: "07",
    category: "medical",
    pubCategory: "autoimmune-conditions"
  },
  {
    key: "judiciary-medical-expertise",
    num: "08",
    category: "medical",
    pubCategory: null
  },
  {
    key: "weight-loss",
    num: "09",
    category: "wellness",
    pubCategory: "nutrition"
  }
];

function pubLink(locale, slug) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  return slug ? `${prefix}/publications/categories/${slug}/` : `${prefix}/publications/`;
}

const locales = {
  en: {
    services: {
      eyebrow: "Medical & Integrative Practice",
      indexLabel: "Index",
      filterAriaLabel: "Filter healthcare services by category",
      navAriaLabel: "Jump to a service",
      callToInquire: "Call to inquire",
      statusTemplate: "Showing {count} of {total} disciplines",
      sidebarReceptionLabel: "Reception",
      sidebarNote: "Walk-ins welcome · Calling ahead is appreciated",
      furtherReadingLabel: "From the Reading Room",
      closingEyebrow: "Need Guidance?",
      closingTitle: "Unsure which discipline fits your needs?",
      closingDesc: "Speak directly with our reception desk. Walk-in patients are welcome, and calling ahead helps us prepare time for you.",
      factLabels: {
        audience: "Who it’s for",
        focus: "Clinical focus"
      },
      facts: [
        { audience: "All ages · Newborns to seniors", focus: "Lifelong primary & preventive care" },
        { audience: "Adults · Lingering or multi-system symptoms", focus: "Whole-person root-cause evaluation" },
        { audience: "Preventive check-ups · Subtle imbalances", focus: "Non-invasive bioenergetic screening" },
        { audience: "Chronic terrain · Preventive nutrition", focus: "Hypotoxic nutrition & phytotherapy" },
        { audience: "Muscular tension · Circulation & renewal", focus: "Sterile, physician-supervised cupping" },
        { audience: "Pain relief · Post-op & mobility care", focus: "Manual therapy & guided rehabilitation" },
        { audience: "Skin, scalp & nails · Minor procedures", focus: "Clinical dermatology & terrain care" },
        { audience: "Courts · Counsel, insurers & families", focus: "Impartial IME & medico-legal reports" },
        { audience: "Metabolic weight · Hormonal balance", focus: "Medically guided sustainable nutrition" }
      ],
      categories: [
        { id: "all", label: "All Disciplines", count: 9 },
        { id: "medical", label: "Medical Care", count: 3 },
        { id: "holistic", label: "Holistic & Therapies", count: 4 },
        { id: "wellness", label: "Diagnostics & Metabolic", count: 2 }
      ],
      categoryLabels: {
        medical: "Medical Care",
        holistic: "Holistic & Therapies",
        wellness: "Diagnostics & Metabolic"
      },
      pubLinks: [
        { url: pubLink("en", "well-being"), label: "Read Well-being monographs" },
        { url: pubLink("en", "well-being"), label: "Read Well-being monographs" },
        { url: pubLink("en", "longevity"), label: "Read Longevity monographs" },
        { url: pubLink("en", "nutrition"), label: "Read Nutrition fundamentals" },
        { url: pubLink("en", "elimination"), label: "Read Elimination & Detox monographs" },
        { url: pubLink("en", "well-being"), label: "Read Well-being monographs" },
        { url: pubLink("en", "autoimmune-conditions"), label: "Read Skin & Immunity monographs" },
        { url: pubLink("en", null), label: "Enter the Reading Room" },
        { url: pubLink("en", "nutrition"), label: "Read Nutrition fundamentals" }
      ]
    },
    about: {
      heroEyebrow: "About the Practice · Ouled Oujih, Kenitra",
      heroSubtitle: "“The care that brings us together”",
      heroSecondaryCta: "Meet Our Team",
      missionEyebrow: "Our Philosophy",
      teamEyebrow: "Your Care Team",
      valuesEyebrow: "What Guides Us",
      doctorRoleLine: "Family Medicine Physician · 40+ Years Experience · Medical Author",
      doctorPublicationsCta: "Explore Dr. Said-Alaoui’s Publications",
      nurseRoleLine: "Registered Nurse · Patient Reception & Clinical Care",
      closingEyebrow: "Begin Your Care",
      closingTitle: "Ready for unhurried, lifelong family medicine in Kenitra?",
      closingDesc: "Discover our nine clinical and integrative disciplines, browse Dr. Said-Alaoui’s health library, or call our reception desk to speak with Mrs. Imarhrane directly.",
      closingServicesCta: "Explore Services",
      closingPublicationsCta: "Enter the Reading Room"
    },
    contact: {
      heroEyebrow: "Ouled Oujih, Kenitra · Reception",
      heroDirectionsCta: "Find Us & Directions",
      detailsEyebrow: "Direct Contact",
      phoneHint: "Appointments & patient inquiries",
      hoursNote: "Walk-in patients welcome · Calling ahead is appreciated",
      todayLabel: "Today",
      callDirectly: "Call the Clinic",
      openInMaps: "Open in Google Maps",
      entranceAlt: "Family Clinic storefront entrance in Ouled Oujih, Kenitra",
      mapEyebrow: "Location & Access",
      mapSubtitle: "In the quiet Ouled Oujih neighborhood of Kenitra, just steps from Ar-Rayan Mosque.",
      accessTitle: "Getting Here",
      accessItems: [
        { label: "From Train Station", value: "~14 minutes by car" },
        { label: "City Bus", value: "Lines 5, 12, 14, and 16" },
        { label: "Parking", value: "Free street parking nearby" }
      ],
      faqEyebrow: "Patient Information",
      faqSubtitle: "Preparing for your first consultation? Here are answers to what patients ask most before visiting.",
      faqPromptLabel: "Prefer to speak with reception?"
    }
  },
  fr: {
    services: {
      eyebrow: "Médecine & Pratique Intégrative",
      indexLabel: "Sommaire",
      filterAriaLabel: "Filtrer les services de santé par catégorie",
      navAriaLabel: "Accéder directement à un service",
      callToInquire: "Appeler pour renseignements",
      statusTemplate: "Affichage de {count} sur {total} disciplines",
      sidebarReceptionLabel: "Accueil",
      sidebarNote: "Sans rendez-vous bienvenu · Appel conseillé",
      furtherReadingLabel: "Dans la bibliothèque",
      closingEyebrow: "Besoin d’orientation ?",
      closingTitle: "Vous hésitez sur la discipline la plus adaptée ?",
      closingDesc: "Échangez directement avec notre accueil. Les visites sans rendez-vous sont bienvenues ; un appel préalable nous permet de vous réserver le temps juste.",
      factLabels: {
        audience: "Public",
        focus: "Axe clinique"
      },
      facts: [
        { audience: "Tous âges · Du nourrisson aux aînés", focus: "Suivi primaire et préventif au long cours" },
        { audience: "Adultes · Troubles durables ou diffus", focus: "Lecture globale et recherche des causes" },
        { audience: "Prévention · Déséquilibres discrets", focus: "Dépistage bioénergétique non invasif" },
        { audience: "Terrain chronique · Nutrition préventive", focus: "Alimentation hypotoxique & phytothérapie" },
        { audience: "Tensions musculaires · Circulation", focus: "Ventouses stériles sous contrôle médical" },
        { audience: "Douleurs · Post-opératoire & mobilité", focus: "Thérapie manuelle & rééducation ciblée" },
        { audience: "Peau, cuir chevelu · Petite chirurgie", focus: "Dermatologie clinique & soin du terrain" },
        { audience: "Juridictions · Avocats, assureurs & familles", focus: "Examens indépendants & rapports médico-légaux" },
        { audience: "Métabolisme · Équilibre pondéral", focus: "Nutrition thérapeutique sous suivi médical" }
      ],
      categories: [
        { id: "all", label: "Toutes les disciplines", count: 9 },
        { id: "medical", label: "Soins Médicaux", count: 3 },
        { id: "holistic", label: "Holistique & Thérapies", count: 4 },
        { id: "wellness", label: "Diagnostics & Métabolisme", count: 2 }
      ],
      categoryLabels: {
        medical: "Soins Médicaux",
        holistic: "Holistique & Thérapies",
        wellness: "Diagnostics & Métabolisme"
      },
      pubLinks: [
        { url: pubLink("fr", "well-being"), label: "Monographies Bien-être" },
        { url: pubLink("fr", "well-being"), label: "Monographies Bien-être" },
        { url: pubLink("fr", "longevity"), label: "Monographies Longévité" },
        { url: pubLink("fr", "nutrition"), label: "Fondamentaux Nutrition" },
        { url: pubLink("fr", "elimination"), label: "Monographies Élimination & Détox" },
        { url: pubLink("fr", "well-being"), label: "Monographies Bien-être" },
        { url: pubLink("fr", "autoimmune-conditions"), label: "Monographies Peau & Immunité" },
        { url: pubLink("fr", null), label: "Entrer dans la bibliothèque" },
        { url: pubLink("fr", "nutrition"), label: "Fondamentaux Nutrition" }
      ]
    },
    about: {
      heroEyebrow: "À propos du cabinet · Ouled Oujih, Kénitra",
      heroSubtitle: "« Le soin qui nous rassemble »",
      heroSecondaryCta: "Rencontrer l'équipe",
      missionEyebrow: "Notre Philosophie",
      teamEyebrow: "Votre Équipe Soignante",
      valuesEyebrow: "Ce Qui Nous Guide",
      doctorRoleLine: "Médecin de famille · 40+ ans d’expérience · Auteur médical",
      doctorPublicationsCta: "Parcourir les publications du Dr Said-Alaoui",
      nurseRoleLine: "Infirmière diplômée · Accueil des patients & soins infirmiers",
      closingEyebrow: "Votre Parcours de Soins",
      closingTitle: "Envie d’une médecine de famille attentive et fidèle à Kénitra ?",
      closingDesc: "Découvrez nos neuf disciplines cliniques et intégratives, parcourez la bibliothèque santé du Dr Said-Alaoui ou appelez notre accueil pour échanger directement avec Mme Imarhrane.",
      closingServicesCta: "Découvrir nos services",
      closingPublicationsCta: "Entrer dans la bibliothèque"
    },
    contact: {
      heroEyebrow: "Ouled Oujih, Kénitra · Accueil",
      heroDirectionsCta: "Plan & Accès",
      detailsEyebrow: "Coordonnées Directes",
      phoneHint: "Rendez-vous & renseignements",
      hoursNote: "Sans rendez-vous bienvenu · Appel préalable conseillé",
      todayLabel: "Aujourd'hui",
      callDirectly: "Appeler la clinique",
      openInMaps: "Ouvrir dans Google Maps",
      entranceAlt: "Entrée de Family Clinic à Ouled Oujih, Kénitra",
      mapEyebrow: "Localisation & Accès",
      mapSubtitle: "Au cœur du quartier calme d’Ouled Oujih à Kénitra, à quelques pas de la mosquée Ar-Rayan.",
      accessTitle: "Repères d’accès",
      accessItems: [
        { label: "Depuis la gare", value: "Environ 14 minutes en voiture" },
        { label: "Bus urbains", value: "Lignes 5, 12, 14 et 16" },
        { label: "Stationnement", value: "Gratuit dans les rues voisines" }
      ],
      faqEyebrow: "Informations Pratiques",
      faqSubtitle: "Vous préparez votre première consultation ? Voici les réponses aux questions les plus fréquentes avant votre venue.",
      faqPromptLabel: "Une question pour notre accueil ?"
    }
  },
  ar: {
    services: {
      eyebrow: "الممارسة الطبية والتكاملية",
      indexLabel: "الفهرس",
      filterAriaLabel: "تصفية خدمات الرعاية الصحية حسب الفئة",
      navAriaLabel: "الانتقال السريع إلى خدمة",
      callToInquire: "اتصل للاستفسار",
      statusTemplate: "عرض {count} من {total} تخصصات",
      sidebarReceptionLabel: "الاستقبال",
      sidebarNote: "نستقبل بدون موعد · يُستحسن الاتصال مسبقاً",
      furtherReadingLabel: "من قاعة القراءة",
      closingEyebrow: "هل تحتاج إلى توجيه؟",
      closingTitle: "غير متأكد من التخصص الأنسب لحالتك؟",
      closingDesc: "تحدث مباشرةً مع مكتب الاستقبال. نرحب بالزيارات دون موعد، ويساعدنا الاتصال المسبق على تخصيص الوقت الملائم لكم.",
      factLabels: {
        audience: "الفئة المستفيدة",
        focus: "المحور السريري"
      },
      facts: [
        { audience: "جميع الأعمار · من الرضيع إلى كبار السن", focus: "رعاية أولية ووقائية ممتدة عبر العمر" },
        { audience: "البالغون · الأعراض الممتدة والمتداخلة", focus: "قراءة شمولية وتتبّع لجذور الاختلال" },
        { audience: "الوقاية · مؤشرات الاختلال المبكر", focus: "تقييم طاقي حيوي غير جراحي" },
        { audience: "البنية المزمنة · التغذية الوقائية", focus: "تغذية منخفضة السمية وعلاج بالنباتات" },
        { audience: "الشدّ العضلي · تنشيط الدورة الدموية", focus: "حجامة معقّمة تحت إشراف طبي مباشر" },
        { audience: "الألم · التأهيل بعد الجراحة والحركة", focus: "علاج يدوي وتأهيل حركي موجّه" },
        { audience: "الجلد والشعر · الجراحة الجلدية الصغرى", focus: "طب الجلدية السريري ورعاية العمق" },
        { audience: "القضاء · المحامون وشركات التأمين والأسر", focus: "معاينات مستقلة وتقارير طبية شرعية" },
        { audience: "التمثيل الغذائي · توازن الوزن", focus: "تغذية علاجية مستدامة بإشراف طبي" }
      ],
      categories: [
        { id: "all", label: "جميع التخصصات", count: 9 },
        { id: "medical", label: "الرعاية الطبية", count: 3 },
        { id: "holistic", label: "العلاج الشمولي والبديل", count: 4 },
        { id: "wellness", label: "التشخيص والتمثيل الغذائي", count: 2 }
      ],
      categoryLabels: {
        medical: "الرعاية الطبية",
        holistic: "العلاج الشمولي والبديل",
        wellness: "التشخيص والتمثيل الغذائي"
      },
      pubLinks: [
        { url: pubLink("ar", "well-being"), label: "اقرأ مقالات الرفاهية" },
        { url: pubLink("ar", "well-being"), label: "اقرأ مقالات الرفاهية" },
        { url: pubLink("ar", "longevity"), label: "اقرأ مقالات طول العمر" },
        { url: pubLink("ar", "nutrition"), label: "اقرأ أساسيات التغذية" },
        { url: pubLink("ar", "elimination"), label: "اقرأ مقالات التخلص من السموم" },
        { url: pubLink("ar", "well-being"), label: "اقرأ مقالات الرفاهية" },
        { url: pubLink("ar", "autoimmune-conditions"), label: "اقرأ مقالات المناعة والجلد" },
        { url: pubLink("ar", null), label: "دخول قاعة القراءة" },
        { url: pubLink("ar", "nutrition"), label: "اقرأ أساسيات التغذية" }
      ]
    },
    about: {
      heroEyebrow: "عن العيادة · أولاد أوجيه، القنيطرة",
      heroSubtitle: "«الرعاية التي تجمعنا»",
      heroSecondaryCta: "تعرّف على فريقنا",
      missionEyebrow: "فلسفتنا الطبية",
      teamEyebrow: "فريق الرعاية",
      valuesEyebrow: "القيم التي توجهنا",
      doctorRoleLine: "طبيب الأسرة · أكثر من 40 عاماً من الخبرة · مؤلف طبي",
      doctorPublicationsCta: "تصفّح منشورات الدكتور سعيد العلوي",
      nurseRoleLine: "ممرضة مجازة · استقبال المرضى والرعاية التمريضية",
      closingEyebrow: "ابدأ رحلتك الصحية",
      closingTitle: "هل تبحث عن رعاية أسرية متأنية وممتدة عبر السنين في القنيطرة؟",
      closingDesc: "استكشف تخصصاتنا التسعة الطبية والتكاملية، وطالع المكتبة الصحية للدكتور سعيد العلوي، أو اتصل بمكتب الاستقبال للتحدث مباشرة مع السيدة إمغران صفاء.",
      closingServicesCta: "استكشف خدماتنا",
      closingPublicationsCta: "دخول قاعة القراءة"
    },
    contact: {
      heroEyebrow: "أولاد أوجيه، القنيطرة · الاستقبال",
      heroDirectionsCta: "الموقع والوصول",
      detailsEyebrow: "الاتصال المباشر",
      phoneHint: "للمواعيد والاستفسارات",
      hoursNote: "نستقبل بدون موعد · يُستحسن الاتصال مسبقاً",
      todayLabel: "اليوم",
      callDirectly: "اتصل بالعيادة",
      openInMaps: "افتح في خرائط جوجل",
      entranceAlt: "واجهة ومدخل عيادة الأسرة في أولاد أوجيه، القنيطرة",
      mapEyebrow: "الموقع والوصول",
      mapSubtitle: "في حي أولاد أوجيه الهادئ بمدينة القنيطرة، على بُعد خطوات من مسجد الريان.",
      accessTitle: "معالم الوصول",
      accessItems: [
        { label: "من محطة القطار", value: "نحو 14 دقيقة بالسيارة" },
        { label: "الحافلات العمومية", value: "الخطوط 5 و12 و14 و16" },
        { label: "ركن السيارات", value: "مجاني في الشوارع المحيطة" }
      ],
      faqEyebrow: "معلومات للمرضى",
      faqSubtitle: "تستعد لزيارتك الأولى؟ إليك إجابات واضحة عن أكثر الأسئلة التي يطرحها المرضى قبل الحضور.",
      faqPromptLabel: "تفضّل التحدث مع الاستقبال مباشرة؟"
    }
  }
};

export default {
  serviceMedia,
  locales
};
