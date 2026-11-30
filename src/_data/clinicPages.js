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
      heroEyebrow: "Ouled Oujih, Kenitra · Reception & Appointments",
      detailsEyebrow: "Direct Information",
      todayLabel: "Today",
      callDirectly: "Call the Clinic",
      openInMaps: "Open in Google Maps",
      entranceAlt: "Family Clinic storefront entrance in Ouled Oujih, Kenitra",
      mapEyebrow: "Location & Access",
      faqEyebrow: "Patient Information"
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
      closingTitle: "Envie d’une médecine familiale attentive et fidèle à Kénitra ?",
      closingDesc: "Découvrez nos neuf disciplines cliniques et intégratives, parcourez la bibliothèque santé du Dr Said-Alaoui ou appelez notre accueil pour échanger directement avec Mme Imarhrane.",
      closingServicesCta: "Découvrir nos services",
      closingPublicationsCta: "Entrer dans la bibliothèque"
    },
    contact: {
      heroEyebrow: "Ouled Oujih, Kénitra · Accueil & Rendez-vous",
      detailsEyebrow: "Coordonnées directes",
      todayLabel: "Aujourd'hui",
      callDirectly: "Appeler la clinique",
      openInMaps: "Ouvrir dans Google Maps",
      entranceAlt: "Entrée de Family Clinic à Ouled Oujih, Kénitra",
      mapEyebrow: "Localisation & Accès",
      faqEyebrow: "Informations Pratiques"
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
      closingDesc: "استكشف تخصصاتنا التسعة الطبية والتكاملية، وطالع المكتبة الصحية للدكتور سعيد العلوي، أو اتصل بمكتب الاستقبال للتحدث مباشرة مع السيدة إمرهان صفاء.",
      closingServicesCta: "استكشف خدماتنا",
      closingPublicationsCta: "دخول قاعة القراءة"
    },
    contact: {
      heroEyebrow: "أولاد أوجيه، القنيطرة · الاستقبال والمواعيد",
      detailsEyebrow: "معلومات الاتصال المباشر",
      todayLabel: "اليوم",
      callDirectly: "اتصل بالعيادة",
      openInMaps: "افتح في خرائط جوجل",
      entranceAlt: "واجهة ومدخل عيادة الأسرة في أولاد أوجيه، القنيطرة",
      mapEyebrow: "الموقع والوصول",
      faqEyebrow: "معلومات للمرضى"
    }
  }
};

export default {
  serviceMedia,
  locales
};
