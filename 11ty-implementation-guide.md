# 11ty Implementation Guide for Family Clinic

## Phase 1: Project Setup (1-2 days)

### 1. Install 11ty
```bash
npm init -y
npm install --save-dev @11ty/eleventy
npm install --save-dev @11ty/eleventy-plugin-i18n
```

### 2. Create .eleventy.js configuration
```javascript
const { EleventyI18nPlugin } = require("@11ty/eleventy");

module.exports = function(eleventyConfig) {
  // Copy assets as-is
  eleventyConfig.addPassthroughCopy("src/assets");
  
  // i18n plugin
  eleventyConfig.addPlugin(EleventyI18nPlugin, {
    defaultLanguage: "en",
    errorMode: "never"
  });

  // Custom filters for asset paths
  eleventyConfig.addFilter("assetPath", function(path, locale) {
    if (locale === "en") return `assets/${path}`;
    return `../assets/${path}`;
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data"
    }
  };
};
```

### 3. Directory Structure
```
family-clinic/
├── src/                          ← Source files
│   ├── _includes/                ← Templates/Layouts
│   │   ├── base.njk             ← Main layout
│   │   ├── header.njk           ← Header component  
│   │   ├── footer.njk           ← Footer component
│   │   └── blog-article.njk     ← Blog template
│   ├── _data/                   ← Data files
│   │   ├── site.js              ← Site configuration
│   │   ├── navigation.js        ← Navigation data
│   │   └── translations.js      ← All translations
│   ├── assets/                  ← Assets (copied as-is)
│   │   └── [your existing assets]
│   ├── en/                      ← English content
│   │   ├── index.md
│   │   ├── about.md
│   │   ├── services.md
│   │   ├── contact.md
│   │   └── blog/
│   ├── fr/                      ← French content
│   │   ├── index.md
│   │   ├── about.md
│   │   └── ...
│   └── ar/                      ← Arabic content
│       ├── index.md
│       ├── about.md
│       └── ...
├── _site/                       ← Generated output (GitHub Pages serves this)
├── .eleventy.js                 ← 11ty configuration
└── package.json
```

## Phase 2: Create Reusable Components

### 1. Base Layout (_includes/base.njk)
```html
<!DOCTYPE html>
<html lang="{{ locale }}" {% if locale == 'ar' %}dir="rtl"{% endif %}>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{% if title %}{{ title }} - {% endif %}{{ site.name[locale] }}</title>
    <meta name="description" content="{{ description or site.description[locale] }}">
    
    <!-- CSS -->
    <link rel="stylesheet" href="{{ 'styles.css' | assetPath(locale) }}">
    <link rel="stylesheet" href="{{ 'localization.css' | assetPath(locale) }}">
    {% if cssFile %}<link rel="stylesheet" href="{{ cssFile | assetPath(locale) }}">{% endif %}
    
    <!-- Favicon -->
    <link rel="apple-touch-icon" sizes="180x180" href="{{ 'favicon/apple-touch-icon.png' | assetPath(locale) }}">
    <!-- ... other favicon links ... -->
    
    <!-- Hreflang -->
    {% for lang in site.languages %}
    <link rel="alternate" href="{{ site.url }}{% if lang != 'en' %}/{{ lang }}{% endif %}{{ page.url }}" hreflang="{{ lang }}" />
    {% endfor %}
    <link rel="alternate" href="{{ site.url }}{{ page.url }}" hreflang="x-default" />
</head>

<body>
    {% include "header.njk" %}
    
    <main class="main">
        {{ content | safe }}
    </main>
    
    {% include "footer.njk" %}
    
    <!-- Scripts -->
    <script src="{{ 'script.js' | assetPath(locale) }}"></script>
    {% if jsFile %}<script src="{{ jsFile | assetPath(locale) }}"></script>{% endif %}
</body>
</html>
```

### 2. Header Component (_includes/header.njk)
```html
<header class="header">
    <div class="header__container">
        <div class="header__logo">
            <a href="{% if locale == 'en' %}/{% else %}/{{ locale }}/{% endif %}" class="header__logo-link" aria-label="{{ translations.logoAria[locale] }}">
                <img src="{{ 'images/optimized/logos/clinic_logo_desktop_100x100.png' | assetPath(locale) }}"
                    srcset="{{ 'images/optimized/logos/clinic_logo_mobile_80x80.png' | assetPath(locale) }} 80w, {{ 'images/optimized/logos/clinic_logo_desktop_100x100.png' | assetPath(locale) }} 100w"
                    sizes="(max-width: 768px) 80px, 100px" 
                    alt="{{ translations.logoAlt[locale] }}" 
                    class="header__logo-img"
                    loading="lazy" 
                    onerror="this.style.display='none'">
                <h1 class="header__logo-text">{{ site.name[locale] }}</h1>
            </a>
        </div>

        <nav class="nav" aria-label="{{ translations.mainNav[locale] }}">
            <ul class="nav__list">
                {% for item in navigation %}
                <li class="nav__item">
                    <a href="{% if locale == 'en' %}{{ item.url }}{% else %}/{{ locale }}{{ item.url }}{% endif %}" 
                       class="nav__link{% if item.key == activeNav %} nav__link--active{% endif %}"
                       {% if item.key == activeNav %}aria-current="page"{% endif %}>
                        {{ item.label[locale] }}
                    </a>
                </li>
                {% endfor %}
            </ul>
        </nav>

        <!-- Language Switcher -->
        <div class="language-switcher">
            <button class="language-switcher__toggle" aria-label="{{ translations.chooseLanguage[locale] }}" aria-expanded="false">
                <span class="language-switcher__current">{{ locale | upper }}</span>
                <svg class="language-switcher__icon" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
            </button>
            <ul class="language-switcher__menu">
                {% for lang in site.languages %}
                <li>
                    <a href="{% if lang == 'en' %}{{ page.url }}{% else %}/{{ lang }}{{ page.url }}{% endif %}" 
                       data-lang="{{ lang }}"
                       {% if lang == locale %}class="active"{% endif %}>
                        {{ site.languageNames[lang] }}
                    </a>
                </li>
                {% endfor %}
            </ul>
        </div>

        <button class="header__mobile-menu" aria-label="{{ translations.toggleMobileMenu[locale] }}" aria-expanded="false">
            <span></span>
            <span></span>
            <span></span>
        </button>
    </div>
</header>
```

### 3. Data Files

#### _data/site.js
```javascript
module.exports = {
  name: {
    en: "Family Clinic",
    fr: "Family Clinic", 
    ar: "عيادة الأسرة"
  },
  description: {
    en: "Comprehensive healthcare services for families in Kenitra, Morocco",
    fr: "Services de santé complets pour les familles à Kenitra, Maroc",
    ar: "خدمات رعاية صحية شاملة للعائلات في القنيطرة، المغرب"
  },
  url: "https://familyclinic.doctor",
  languages: ["en", "fr", "ar"],
  languageNames: {
    en: "English",
    fr: "Français", 
    ar: "العربية"
  }
};
```

#### _data/navigation.js
```javascript
module.exports = [
  {
    key: "home",
    url: "/",
    label: {
      en: "Home",
      fr: "Accueil",
      ar: "الرئيسية"
    }
  },
  {
    key: "about", 
    url: "/about.html",
    label: {
      en: "About",
      fr: "À Propos",
      ar: "نبذة عنا"
    }
  },
  {
    key: "services",
    url: "/services.html", 
    label: {
      en: "Services",
      fr: "Services",
      ar: "الخدمات"
    }
  },
  {
    key: "blog",
    url: "/blog/catalog.html",
    label: {
      en: "Blog",
      fr: "Blog", 
      ar: "المدونة"
    }
  },
  {
    key: "contact",
    url: "/contact.html",
    label: {
      en: "Contact",
      fr: "Contact",
      ar: "اتصل بنا"
    }
  }
];
```

## Phase 3: Convert Content Files

### Example: src/en/index.md
```markdown
---
layout: base.njk
title: "Family Clinic - Comprehensive Healthcare in Kenitra"
description: "Professional healthcare services for families in Kenitra, Morocco. Expert medical care in a welcoming environment."
activeNav: "home"
cssFile: "index.css"
---

<!-- Hero Section -->
<section class="hero">
    <div class="hero__container">
        <div class="hero__content">
            <h1 class="hero__title">Comprehensive Healthcare for Your Family</h1>
            <p class="hero__subtitle">Expert medical care in a welcoming, compassionate environment</p>
            <!-- Rest of hero content -->
        </div>
    </div>
</section>

<!-- Rest of page content -->
```

### Example: src/fr/index.md  
```markdown
---
layout: base.njk
title: "Family Clinic - Soins de Santé Complets à Kenitra"
description: "Services de santé professionnels pour les familles à Kenitra, Maroc. Soins médicaux experts dans un environnement accueillant."
activeNav: "home"
cssFile: "index.css"
---

<!-- Hero Section -->
<section class="hero">
    <div class="hero__container">
        <div class="hero__content">
            <h1 class="hero__title">Soins de Santé Complets pour Votre Famille</h1>
            <p class="hero__subtitle">Soins médicaux experts dans un environnement accueillant et compatissant</p>
            <!-- Rest of hero content in French -->
        </div>
    </div>
</section>

<!-- Rest of page content -->
```

## Phase 4: Blog System

### Blog Article Template (_includes/blog-article.njk)
```html
---
layout: base.njk
---

<article class="blog-article">
    <header class="article-header">
        <nav class="breadcrumb" aria-label="{{ translations.breadcrumbNav[locale] }}">
            <a href="{% if locale == 'en' %}/{% else %}/{{ locale }}/{% endif %}">{{ translations.home[locale] }}</a>
            <span>/</span>
            <a href="{% if locale == 'en' %}/blog/{% else %}/{{ locale }}/blog/{% endif %}">{{ translations.blog[locale] }}</a>
            <span>/</span>
            <span>{{ title }}</span>
        </nav>
        
        <div class="article-meta">
            <time datetime="{{ date | date: '%Y-%m-%d' }}">{{ date | date: translations.dateFormat[locale] }}</time>
            <span class="article-meta__author">{{ translations.byAuthor[locale] }} {{ author }}</span>
        </div>
        
        <h1 class="article-title">{{ title }}</h1>
        <p class="article-excerpt">{{ excerpt }}</p>
    </header>
    
    <div class="article-content">
        {{ content | safe }}
    </div>
    
    <footer class="article-footer">
        <div class="article-tags">
            {% for tag in tags %}
            <a href="{% if locale == 'en' %}/blog/{% else %}/{{ locale }}/blog/{% endif %}#{{ tag }}" class="tag">{{ tag }}</a>
            {% endfor %}
        </div>
    </footer>
</article>
```

### Blog Article Example: src/en/blog/welcome-to-family-clinic.md
```markdown
---
layout: blog-article.njk
title: "Welcome to Family Clinic"
excerpt: "Discover our comprehensive approach to family healthcare and wellness."
date: 2025-08-17
author: "Dr. Said-Alaoui Moulay Abdellah"
tags: ["wellness", "family-medicine"]
image: "welcome-clinic.jpg"
activeNav: "blog"
cssFile: "blog-article.css"
---

# Welcome to Our Family Clinic

We are delighted to welcome you to our comprehensive healthcare facility...

[Rest of article content]
```

## Phase 5: Build & Deploy

### package.json scripts
```json
{
  "scripts": {
    "build": "eleventy",
    "serve": "eleventy --serve",
    "debug": "DEBUG=Eleventy* eleventy"
  }
}
```

### GitHub Actions (.github/workflows/build.yml)
```yaml
name: Build and Deploy
on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm install
        
      - name: Build site
        run: npm run build
        
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./_site
```

## Benefits You'll Gain

### 🚀 **Massive Reduction in Redundancy**
- **Before**: 132+ files with repeated headers/footers
- **After**: 1 header component, 1 footer component, reused everywhere

### ⚡ **Easier Updates**  
- **Before**: Update navigation → edit 132+ files
- **After**: Update navigation → edit 1 data file

### 🌍 **Better i18n Management**
- **Before**: Scattered translations across files
- **After**: Centralized translation data files

### 🔧 **Simpler Asset Paths**
- **Before**: Complex relative paths (`../`, `../../`)  
- **After**: Automatic path resolution with filters

### 📝 **Content-Focused Workflow**
- **Before**: Copy entire HTML structure for new pages
- **After**: Create simple Markdown files with frontmatter

### 🏗️ **Future-Proof Architecture**
- Easy to add new languages
- Simple to add new page types
- Maintainable component system
- Built-in SEO optimization

## Migration Strategy

1. **Phase 1**: Set up 11ty alongside existing site
2. **Phase 2**: Convert 1-2 pages to test workflow  
3. **Phase 3**: Migrate all main pages
4. **Phase 4**: Convert blog system
5. **Phase 5**: Switch GitHub Pages to serve `_site/` directory

This transformation would reduce your maintenance burden by ~95% while making your site much more scalable and maintainable!
