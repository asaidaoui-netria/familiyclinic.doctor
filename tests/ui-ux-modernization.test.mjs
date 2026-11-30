import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

import { outputPath, readOutput } from "./helpers/site.mjs";

const SOURCE_ROOT = fileURLToPath(new URL("..", import.meta.url));

const CLINIC_ROUTES = [
  "index.html", "about.html", "services.html", "contact.html",
  "fr/index.html", "fr/about.html", "fr/services.html", "fr/contact.html",
  "ar/index.html", "ar/about.html", "ar/services.html", "ar/contact.html",
];

const HOME_ROUTES = [
  { route: "index.html", locale: "en", bookCover: "book-640.webp" },
  { route: "fr/index.html", locale: "fr", bookCover: "book-fr-640.webp" },
  { route: "ar/index.html", locale: "ar", bookCover: "book-ar-640.webp" },
];

const SERVICES_ROUTES = ["services.html", "fr/services.html", "ar/services.html"];
const ABOUT_ROUTES = ["about.html", "fr/about.html", "ar/about.html"];
const CONTACT_ROUTES = [
  { route: "contact.html", src: "src/en/contact.njk" },
  { route: "fr/contact.html", src: "src/fr/contact.njk" },
  { route: "ar/contact.html", src: "src/ar/contact.njk" },
];

const SEARCH_INDICES = [
  { path: "publications/search-index.json", locale: "en" },
  { path: "fr/publications/search-index.json", locale: "fr" },
  { path: "ar/publications/search-index.json", locale: "ar" },
];

function resolveOutputUrl(url) {
  const clean = url.split("#")[0].split("?")[0];
  const rel = clean.replace(/^\//, "");
  if (rel.endsWith("/") || rel === "") {
    return outputPath(join(rel, "index.html"));
  }
  return outputPath(rel);
}

/* 1. Shared shell, progressive enhancement & cross-track CSS integration */
test("shared shell CSS & JS enforce progressive enhancement without runtime style injection", async () => {
  const scriptJs = await readOutput("assets/script.js");
  assert.doesNotMatch(scriptJs, /createElement\s*\(\s*['"]style['"]\s*\)|<style/i, "script.js injects no runtime <style>");
  assert.match(scriptJs, /window\.FamilyClinicUI\s*=/, "script.js exposes FamilyClinicUI utilities");

  const stylesCss = await readOutput("assets/styles.css");
  for (const token of ["--surface-warm:", "--shadow-xs:", "--shadow-sm:", "--shadow-md:", "--shadow-lg:", "--ease-out:", "--ease-drawer:"]) {
    assert.ok(stylesCss.includes(token), `styles.css defines ${token}`);
  }
  assert.match(stylesCss, /\.header--scrolled\s*{[^}]*backdrop-filter:\s*blur/s, "styles.css defines frosted scrolled header");
  assert.match(stylesCss, /\.nav\.nav--open\s*{[^}]*opacity:\s*1/s, "styles.css defines animated mobile drawer");
  assert.match(stylesCss, /\.site-toast\s*{/, "styles.css defines toast notification");
  assert.match(stylesCss, /\.js-enhanced\s+\[data-reveal\]/, "styles.css gates scroll reveal behind .js-enhanced");
  assert.match(stylesCss, /@keyframes\s+headerLogoEmbrace/, "styles.css defines header logo embrace keyframes");
  assert.match(stylesCss, /@keyframes\s+headerNameInkLtr/, "styles.css defines LTR fountain-pen ink sweep keyframes");
  assert.match(stylesCss, /@keyframes\s+headerNameInkRtl/, "styles.css defines RTL fountain-pen ink sweep keyframes");
  assert.match(stylesCss, /@keyframes\s+headerBrassTrace/, "styles.css defines brass hairline trace keyframes");
  assert.match(stylesCss, /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{[^}]*\.header__logo-img/s, "styles.css gates header brand load animation behind prefers-reduced-motion: no-preference");
  assert.doesNotMatch(stylesCss, /\.mobile-action-bar/, "styles.css omits redundant sticky mobile action bar");

  // Cross-track CSS integration checks
  const localizationCss = await readOutput("assets/localization.css");
  assert.doesNotMatch(localizationCss, /!important/, "localization.css has no !important RTL overrides");
  assert.match(localizationCss, /:where\(\[lang="ar"\]\)\s+ul:not\(\[class\]\)/, "localization.css scopes Arabic list defaults to zero specificity");

  const publicationsCss = await readOutput("assets/publications.css");
  assert.match(publicationsCss, /html\[data-reader-theme="dark"\]\s+\.language-switcher__menu\s+a/, "dark theme styles actual language switcher links");
  assert.match(publicationsCss, /html\[data-reader-theme="dark"\]\s+\.footer\s*{/, "dark theme styles footer");
  assert.doesNotMatch(publicationsCss, /data-reader-theme="warm"/, "omits removed warm reader theme");
  assert.match(publicationsCss, /body\.pub-search-open\s*{[^}]*overflow:\s*hidden/s, "publications.css locks scroll when search dialog is open");
});

test("header collapses Call Us inside the primary nav and omits any redundant bottom mobile action bar", async () => {
  const sampleRoutes = [
    ...CLINIC_ROUTES,
    "404.html",
    "publications/index.html",
    "fr/publications/index.html",
    "ar/publications/index.html",
    "publications/nutrition-key-health/index.html",
    "publications/cooking-to-heal/index.html",
  ];
  for (const route of sampleRoutes) {
    const html = await readOutput(route);
    const nav = html.match(/<nav class="nav"[\s\S]*?<\/nav>/)?.[0] ?? "";
    assert.match(nav, /class="[^"]*header__call/, `${route} places header call CTA inside collapsible nav`);
    assert.doesNotMatch(html, /has-mobile-action-bar/, `${route} omits has-mobile-action-bar body class`);
    assert.doesNotMatch(html, /class="mobile-action-bar"/, `${route} omits redundant sticky mobile action bar`);
  }
});

/* 2. Live clinic status & copy utility (VM-tested against Africa/Casablanca schedule) */
test("FamilyClinicUI.getClinicStatus accurately computes open/closed states across Africa/Casablanca hours", () => {
  const windowObj = {
    setTimeout,
    clearTimeout,
    setInterval() {},
    addEventListener() {},
  };
  const documentObj = {
    body: {
      getAttribute: () => "Copied",
      appendChild() {},
    },
    addEventListener() {},
    createElement: () => ({
      className: "",
      style: {},
      setAttribute() {},
      querySelector: () => ({ textContent: "" }),
      classList: { add() {}, remove() {} },
    }),
  };

  let copiedValue = null;
  const context = {
    window: windowObj,
    document: documentObj,
    navigator: {
      clipboard: {
        writeText: async text => { copiedValue = text; },
      },
    },
    Intl,
    Date,
    console,
  };

  vm.runInNewContext(readFileSync(join(SOURCE_ROOT, "assets/script.js"), "utf8"), context);
  const ui = windowObj.FamilyClinicUI;
  assert.ok(ui && typeof ui.getClinicStatus === "function", "getClinicStatus is exposed");

  const statusOf = iso => ({ ...ui.getClinicStatus(new Date(iso)) });

  // July 2026 in Africa/Casablanca is UTC+1 (no Ramadan shift):
  // Monday 2026-07-06 10:00 UTC => 11:00 Casablanca (open until 17:00)
  assert.deepEqual(statusOf("2026-07-06T10:00:00Z"), { isOpen: true, kind: "open", time: "17:00", dayIndex: 1 });

  // Monday 2026-07-06 07:30 UTC => 08:30 Casablanca (opens today at 9:00)
  assert.deepEqual(statusOf("2026-07-06T07:30:00Z"), { isOpen: false, kind: "opensToday", time: "9:00", dayIndex: 1 });

  // Friday 2026-07-10 12:30 UTC => 13:30 Casablanca (midday break, reopens at 15:00)
  assert.deepEqual(statusOf("2026-07-10T12:30:00Z"), { isOpen: false, kind: "reopensToday", time: "15:00", dayIndex: 5 });

  // Friday 2026-07-10 15:00 UTC => 16:00 Casablanca (afternoon shift, open until 18:00)
  assert.deepEqual(statusOf("2026-07-10T15:00:00Z"), { isOpen: true, kind: "open", time: "18:00", dayIndex: 5 });

  // Saturday 2026-07-11 10:00 UTC => 11:00 Casablanca (open until 13:00)
  assert.deepEqual(statusOf("2026-07-11T10:00:00Z"), { isOpen: true, kind: "open", time: "13:00", dayIndex: 6 });

  // Saturday 2026-07-11 13:00 UTC => 14:00 Casablanca (closed, opens Monday at 9:00)
  assert.deepEqual(statusOf("2026-07-11T13:00:00Z"), { isOpen: false, kind: "opensNextDay", time: "9:00", dayIndex: 1 });

  // Sunday 2026-07-12 10:00 UTC => 11:00 Casablanca (closed, opens Monday at 9:00)
  assert.deepEqual(statusOf("2026-07-12T10:00:00Z"), { isOpen: false, kind: "opensNextDay", time: "9:00", dayIndex: 1 });

  // Copy utility writes to clipboard
  return ui.copyText("+212-641-745-441", "Phone copied").then(ok => {
    assert.equal(ok, true);
    assert.equal(copiedValue, "+212-641-745-441");
  });
});

/* 3. Homepage EN/FR/AR */
test("EN/FR/AR homepages render Botanical Apothecary split hero, numbered service rows, studio team portraits, and Reading Room spotlight", async () => {
  for (const { route, bookCover } of HOME_ROUTES) {
    const html = await readOutput(route);

    // Full-bleed programmatic entrance hero + integrated location + expandable live status & opening hours pill
    const heroSection = html.match(/<section class="hero"[\s\S]*?<\/section>/)?.[0] ?? "";
    assert.match(heroSection, /class="hero__grid"/, `${route} has hero layout grid`);
    assert.match(heroSection, /data-hero-art/, `${route} renders programmatic entrance hero art`);
    assert.match(heroSection, /data-hero-location/, `${route} integrates clinic location inside hero`);
    assert.doesNotMatch(heroSection, /N\*47/, `${route} uses proper degree sign instead of N*47 typo`);
    assert.match(heroSection, /class="info-band__meta-link/, `${route} exposes explicit Google Maps link in hero`);
    assert.match(heroSection, /class="copy-btn copy-btn--quiet"/, `${route} renders inline address copy control in hero`);
    assert.match(heroSection, /data-clinic-status/, `${route} renders live clinic status`);
    assert.match(heroSection, /data-hero-hours/, `${route} renders expandable opening hours pill`);
    assert.match(heroSection, /data-info-band-hours/, `${route} renders structured opening hours table inside hero pill`);
    assert.equal((heroSection.match(/class="info-band__hours-row/g) ?? []).length, 4, `${route} renders 4 day groups including Sunday inside hero pill`);
    assert.doesNotMatch(heroSection, /class="hero__caption"/, `${route} omits redundant hero address caption`);
    assert.doesNotMatch(heroSection, /class="hero__trust"/, `${route} omits vanity hero KPI strip`);
    assert.doesNotMatch(html, /<section class="info-band"/, `${route} omits separate below-hero info band`);

    // 3 editorial service artwork showcase cards (no decorative icon boxes)
    assert.equal((html.match(/class="featured-card"/g) ?? []).length, 3, `${route} has 3 featured service cards`);
    assert.equal((html.match(/class="featured-card__backdrop"/g) ?? []).length, 3, `${route} renders hover/focus artwork backdrop on all 3 featured service cards`);
    for (const slug of ["featured-family-medicine.webp", "featured-holistic-consultations.webp", "featured-quantum-scan.webp"]) {
      const assetUrl = `/assets/images/optimized/clinic/${slug}`;
      assert.ok(html.includes(assetUrl), `${route} references ${slug} artwork`);
      assert.ok(existsSync(resolveOutputUrl(assetUrl)), `${route} featured card artwork resolves: ${assetUrl}`);
    }
    assert.doesNotMatch(html, /class="featured-card__chip"/, `${route} has no square icon chips on service rows`);

    // Studio portrait frames for team & Hippocrates editorial quote
    assert.equal((html.match(/class="portrait-card__frame"/g) ?? []).length, 2, `${route} renders 2 studio-framed team portraits`);
    assert.match(html, /class="editorial-quote"/, `${route} renders editorial quote`);
    assert.doesNotMatch(html, /about_clinic_desktop_800x400\.jpg/, `${route} drops mislabeled stock tea image`);

    // Section 04 publications spotlight
    const pubSectionMatch = html.match(/<section[^>]*data-section="publications"[\s\S]*?<\/section>/);
    assert.ok(pubSectionMatch, `${route} renders Section 04 publications spotlight`);
    const pubSection = pubSectionMatch[0];

    const pubCards = [...pubSection.matchAll(/<a class="pub-card" href="([^"]+)"/g)].map(m => m[1]);
    assert.equal(pubCards.length, 3, `${route} spotlights 3 health articles`);
    assert.equal((pubSection.match(/class="pub-card__backdrop"/g) ?? []).length, 3, `${route} renders hover/focus artwork backdrop on all 3 spotlight articles`);
    for (const slug of ["featured-pub-nutrition.webp", "featured-pub-hypotoxic.webp", "featured-pub-diets.webp"]) {
      const assetUrl = `/assets/images/optimized/clinic/${slug}`;
      assert.ok(pubSection.includes(assetUrl), `${route} spotlight references ${slug}`);
      assert.ok(existsSync(resolveOutputUrl(assetUrl)), `${route} spotlight artwork resolves: ${assetUrl}`);
    }
    for (const url of pubCards) {
      assert.ok(existsSync(resolveOutputUrl(url)), `${route} spotlight article resolves: ${url}`);
    }

    assert.ok(pubSection.includes(`/assets/images/publications/${bookCover}`), `${route} shows localized cookbook cover ${bookCover}`);
  }
});

/* 4. Services EN/FR/AR */
test("EN/FR/AR services pages render numbered editorial directory without stock banners, underlined category tabs, scroll-spy styles, and resolving publication links", async () => {
  const servicesCss = await readOutput("assets/services.css");
  assert.match(servicesCss, /\.services-nav__link--active/, "services.css styles active scroll-spy link");
  assert.match(servicesCss, /\.services-filter__btn\[aria-pressed="true"\]/, "services.css styles active filter tab");
  assert.match(servicesCss, /grid-template-columns:\s*minmax\(0,\s*1fr\)/, "services.css prevents mobile grid track overflow");

  const servicesJs = await readOutput("assets/services.js");
  assert.match(servicesJs, /data-service-filter/, "services.js wires category filter tabs");
  assert.match(servicesJs, /services-nav__link--active/, "services.js toggles active scroll-spy link");
  assert.match(servicesJs, /lockScrollSpyUntil/, "services.js prevents mid-scroll scroll-spy drift on click");

  const serviceArtSlugs = [
    "family-medicine",
    "holistic-consultations",
    "quantum-scan",
    "naturopathy",
    "hijamah",
    "physiotherapy",
    "dermatology",
    "judiciary-medical-expertise",
    "weight-loss"
  ];

  for (const route of SERVICES_ROUTES) {
    const html = await readOutput(route);

    // Zero mismatched stock photo banners on services
    assert.doesNotMatch(html, /assets\/images\/optimized\/services\//, `${route} omits mismatched stock service banners`);
    assert.equal((html.match(/<article class="service-detail"/g) ?? []).length, 9, `${route} renders all 9 numbered editorial service entries`);
    assert.equal((html.match(/class="service-detail__header-backdrop"/g) ?? []).length, 9, `${route} renders chapter header plate backdrop on all 9 service entries`);
    for (const slug of serviceArtSlugs) {
      const assetUrl = `/assets/images/optimized/clinic/featured-${slug}.webp`;
      assert.ok(html.includes(assetUrl), `${route} references ${slug} chapter header artwork`);
      assert.ok(existsSync(resolveOutputUrl(assetUrl)), `${route} chapter header artwork resolves: ${assetUrl}`);
    }

    // Category filter tabs
    for (const cat of ["all", "medical", "holistic", "wellness"]) {
      assert.match(html, new RegExp(`data-service-filter="${cat}"`), `${route} includes filter tab "${cat}"`);
    }

    // Contextual publication links inside service entries resolve
    const pubLinks = [...html.matchAll(/<div class="service-detail__actions">[\s\S]*?<a href="([^"]*\/publications\/[^"]*)"/g)].map(m => m[1]);
    assert.equal(pubLinks.length, 9, `${route} provides contextual publication link on every service entry`);
    for (const url of pubLinks) {
      assert.ok(existsSync(resolveOutputUrl(url)), `${route} contextual publication link resolves: ${url}`);
    }
  }
});

/* 5. About & Contact EN/FR/AR */
test("EN/FR/AR About pages render editorial monograph opening, studio team portraits, and no cloned SaaS KPI bar", async () => {
  for (const route of ABOUT_ROUTES) {
    const html = await readOutput(route);
    const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? "";
    assert.doesNotMatch(main, /class="about-metrics__item"/, `${route} omits vanity KPI bar`);
    assert.doesNotMatch(main, /clinic_entrance_desktop_800x400\.jpg/, `${route} avoids cloning homepage entrance hero`);
    assert.match(main, /class="editorial-quote"/, `${route} includes editorial Hippocrates quote`);
    assert.equal((main.match(/class="portrait-card__frame"/g) ?? []).length, 2, `${route} renders 2 studio-framed team portraits`);
    assert.match(main, /id="dr-said-alaoui"/, `${route} preserves Dr. Said-Alaoui anchor`);
  }
});

test("EN/FR/AR Contact pages render live status, copy buttons, today-highlight hours, CSS Grid FAQ, and zero hardcoded phone numbers", async () => {
  const contactCss = await readOutput("assets/contact.css");
  assert.match(contactCss, /\.faq-item__answer\s*{[^}]*grid-template-rows:\s*0fr/s, "contact.css uses smooth CSS Grid FAQ accordion");
  assert.match(contactCss, /\.faq-item__answer\.active\s*{[^}]*grid-template-rows:\s*1fr/s, "contact.css expands FAQ via grid-template-rows: 1fr");
  assert.doesNotMatch(contactCss, /max-height:\s*200px/, "contact.css has no legacy max-height: 200px clipping");

  // Verify contact.js today-highlight logic in VM
  const rows = ["1,2,3,4", "5", "6", "0"].map(days => {
    const badge = { hidden: true };
    const classes = new Set();
    return {
      badge,
      classes,
      getAttribute: attr => (attr === "data-days" ? days : null),
      querySelector: sel => (sel === ".contact-details__today-badge" ? badge : null),
      classList: {
        toggle(cls, force) {
          if (force) classes.add(cls);
          else classes.delete(cls);
        },
      },
    };
  });
  let domReady = null;
  vm.runInNewContext(readFileSync(join(SOURCE_ROOT, "assets/contact.js"), "utf8"), {
    document: {
      addEventListener(ev, fn) { if (ev === "DOMContentLoaded") domReady = fn; },
      querySelectorAll: sel => (sel.includes("data-clinic-hours") ? rows : []),
    },
    Intl,
    Date,
  });
  assert.ok(domReady, "contact.js registers DOMContentLoaded handler");
  domReady();
  const todayCount = rows.filter(r => r.classes.has("contact-details__day--today")).length;
  assert.equal(todayCount, 1, "contact.js highlights exactly one day group for today");
  const visibleBadges = rows.filter(r => r.badge.hidden === false).length;
  assert.equal(visibleBadges, 1, "contact.js reveals exactly one Today badge");

  for (const { route, src } of CONTACT_ROUTES) {
    const templateSource = readFileSync(join(SOURCE_ROOT, src), "utf8");
    assert.doesNotMatch(templateSource, /\+212-641-745-441|641-745-441/, `${src} contains no hardcoded phone number`);

    const html = await readOutput(route);
    assert.match(html, /data-clinic-status/, `${route} shows live clinic status`);
    assert.ok((html.match(/data-copy="/g) ?? []).length >= 2, `${route} includes copy phone & address buttons`);
    assert.match(html, /data-clinic-hours/, `${route} marks clinic hours container`);
    assert.equal((html.match(/class="contact-details__today-badge"/g) ?? []).length, 4, `${route} includes today badge placeholders`);
    assert.match(html, /https:\/\/maps\.app\.goo\.gl\/sPxKYDMUdsN9dVV2A/, `${route} includes Directions CTA`);
  }
});

/* 6. Publications & Cookbook EN/FR/AR */
test("EN/FR/AR publication search indices each contain 111 valid items (91 articles + 20 recipes) with resolving URLs", async () => {
  for (const { path, locale } of SEARCH_INDICES) {
    assert.ok(existsSync(outputPath(path)), `${path} is generated`);
    const raw = await readOutput(path);
    const items = JSON.parse(raw);

    assert.ok(Array.isArray(items), `${path} parses as a JSON array`);
    assert.equal(items.length, 111, `${path} contains 111 items (91 articles + 20 recipes)`);

    const articles = items.filter(item => item.kind === "article");
    const recipes = items.filter(item => item.kind === "recipe");
    assert.equal(articles.length, 91, `${path} contains 91 articles`);
    assert.equal(recipes.length, 20, `${path} contains 20 recipes`);

    for (const item of items) {
      assert.ok(item.title && item.title.length > 0, `${locale} item has title`);
      assert.ok(item.url && item.url.startsWith("/"), `${locale} item has local URL`);
      assert.ok(item.category && item.category.length > 0, `${locale} item has category`);
      assert.ok(existsSync(resolveOutputUrl(item.url)), `${path} item URL resolves in _site/: ${item.url}`);
    }
  }
});

test("EN/FR/AR publication articles and recipes render reader comfort, care bridge, and interactive cooking hooks", async () => {
  const sampleArticles = [
    "publications/nutrition-key-health/index.html",
    "fr/publications/nutrition-key-health/index.html",
    "ar/publications/nutrition-key-health/index.html",
  ];
  for (const route of sampleArticles) {
    const html = await readOutput(route);
    assert.match(html, /data-reading-progress/, `${route} includes reading progress bar`);
    assert.match(html, /data-reader-toolbar/, `${route} includes reader comfort toolbar`);
    assert.match(html, /data-reader-size-dec/, `${route} includes font decrease control`);
    assert.match(html, /data-reader-size-inc/, `${route} includes font increase control`);
    assert.match(html, /data-reader-theme-btn="light"/, `${route} includes light theme toggle`);
    assert.doesNotMatch(html, /data-reader-theme-btn="warm"/, `${route} omits removed warm theme toggle`);
    assert.match(html, /data-reader-theme-btn="dark"/, `${route} includes dark theme toggle`);
    assert.match(html, /data-share-publication/, `${route} includes share/copy link button`);
    assert.match(html, /id="fc-pub-search-dialog"/, `${route} includes command-palette search dialog`);

    const careMatch = html.match(/<aside class="publication-care"[\s\S]*?<\/aside>/);
    assert.ok(careMatch, `${route} includes contextual clinic care bridge`);
    const serviceHref = careMatch[0].match(/class="publication-care__btn publication-care__btn--primary" href="([^"]+)"/)?.[1];
    assert.ok(serviceHref && existsSync(resolveOutputUrl(serviceHref)), `${route} care bridge service link resolves: ${serviceHref}`);
  }

  const indices = await Promise.all(SEARCH_INDICES.map(async s => JSON.parse(await readOutput(s.path))));
  for (let i = 0; i < indices.length; i++) {
    const firstRecipe = indices[i].find(item => item.kind === "recipe");
    assert.ok(firstRecipe, `${SEARCH_INDICES[i].locale} index includes a recipe`);
    const recipeOutputRel = firstRecipe.url.replace(/^\//, "") + "index.html";
    const html = await readOutput(recipeOutputRel);
    assert.match(html, /data-ingredient-checklist/, `${recipeOutputRel} includes interactive ingredient checklist`);
    assert.match(html, /data-servings-control/, `${recipeOutputRel} includes configurable servings stepper`);
    assert.match(html, /data-base-servings="\d+"/, `${recipeOutputRel} declares numeric base servings`);
    assert.doesNotMatch(html, /Hypotoxic · Gluten-free|Hypotoxique · Sans gluten|منخفضة السمية · خالية من الغلوتين/, `${recipeOutputRel} omits dietary tags from recipe header`);
    assert.match(html, /data-ingredient-progress/, `${recipeOutputRel} includes ingredient progress counter`);
    assert.match(html, /data-ingredient-reset/, `${recipeOutputRel} includes ingredient reset button`);
    assert.match(html, /data-step-checklist/, `${recipeOutputRel} includes interactive step container`);
    assert.match(html, /class="publication-steps"/, `${recipeOutputRel} renders ordered preparation steps`);
    assert.match(html, /data-wake-lock/, `${recipeOutputRel} includes Screen Wake Lock cook mode button`);
    assert.match(html, /id="fc-pub-search-dialog"/, `${recipeOutputRel} includes search dialog`);
  }
});
