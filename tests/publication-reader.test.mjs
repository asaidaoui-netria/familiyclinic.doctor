import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

test('the reading outline observes and highlights percent-encoded Arabic fragments', () => {
  const sections = [{id: 'مقدمة'}, {id: 'الجهاز-الهضمي'}];
  const links = sections.map(section => ({
    hash: '#' + encodeURIComponent(section.id), attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    removeAttribute(name) { delete this.attributes[name]; },
  }));
  const observed = [];
  let notify;
  class IntersectionObserver {
    constructor(callback) { notify = callback; }
    observe(section) { observed.push(section); }
  }
  vm.runInNewContext(readFileSync('assets/publication-reader.js', 'utf8'), {
    window: {IntersectionObserver}, IntersectionObserver,
    document: {
      querySelector: () => null, querySelectorAll: () => links,
      getElementById: id => sections.find(section => section.id === id),
    },
  });
  assert.deepEqual(observed, sections);
  notify([{isIntersecting: true, target: sections[1]}]);
  assert.equal(links[1].attributes['aria-current'], 'location');
  assert.equal(links[0].attributes['aria-current'], undefined);
});

function createMockElement(tag = 'div', attrs = {}) {
  const listeners = new Map();
  const classes = new Set();
  const attributes = { ...attrs };
  const children = [];

  const el = {
    tagName: tag.toUpperCase(),
    id: attrs.id || '',
    value: '',
    hidden: false,
    disabled: false,
    innerHTML: '',
    _textContent: '',
    get textContent() {
      return this._textContent;
    },
    set textContent(val) {
      this._textContent = String(val);
      if (val === '') children.length = 0;
    },
    dataset: {},
    style: {},
    children,
    classList: {
      add(...names) { names.forEach(n => classes.add(n)); },
      remove(...names) { names.forEach(n => classes.delete(n)); },
      toggle(name, force) {
        const next = force === undefined ? !classes.has(name) : Boolean(force);
        if (next) classes.add(name);
        else classes.delete(name);
        return next;
      },
      contains(name) { return classes.has(name); },
    },
    setAttribute(name, value) {
      attributes[name] = String(value);
      if (name === 'id') this.id = String(value);
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attributes, name) ? attributes[name] : null;
    },
    removeAttribute(name) {
      delete attributes[name];
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, event = {}) {
      const fns = listeners.get(type) || [];
      for (const fn of fns) fn({ preventDefault() {}, ...event });
    },
    appendChild(child) {
      children.push(child);
      return child;
    },
    contains(target) {
      return target === this || children.some(c => c === target || (c.contains && c.contains(target)));
    },
    focus() {},
    select() {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  return el;
}

test('reader comfort toolbar switches font sizes, themes, theme-color meta, and persists preferences', () => {
  const storage = new Map();
  const localStorage = {
    getItem: key => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, val) => storage.set(key, String(val)),
  };

  const htmlEl = createMockElement('html');
  const themeMeta = createMockElement('meta', { name: 'theme-color', content: '#ffffff' });
  const decBtn = createMockElement('button');
  const incBtn = createMockElement('button');
  const sizeLabel = createMockElement('span');
  sizeLabel.dataset.sizeLabels = 'Normal|Large|Extra-large';

  const themeBtns = ['light', 'dark'].map(name =>
    createMockElement('button', { 'data-reader-theme-btn': name })
  );

  const toolbar = createMockElement('div');
  toolbar.hidden = true;
  toolbar.querySelector = sel => ({
    '[data-reader-size-dec]': decBtn,
    '[data-reader-size-inc]': incBtn,
    '[data-reader-size-label]': sizeLabel,
  })[sel] || null;
  toolbar.querySelectorAll = sel => (sel === '[data-reader-theme-btn]' ? themeBtns : []);

  const wrap = createMockElement('div');
  wrap.querySelector = sel => (sel === '[data-reader-toolbar]' ? toolbar : null);
  wrap.querySelectorAll = () => [];

  const windowObj = {
    addEventListener() {},
    location: { href: 'https://www.familyclinic.doctor/publications/nutrition-key-health/' },
  };
  const documentObj = {
    documentElement: htmlEl,
    body: createMockElement('body'),
    title: 'Nutrition',
    addEventListener() {},
    getElementById: () => null,
    querySelector: sel => {
      if (sel === '.publication-wrap') return wrap;
      if (sel === 'meta[name="theme-color"]') return themeMeta;
      return null;
    },
    querySelectorAll: () => [],
  };

  vm.runInNewContext(readFileSync('assets/publication-reader.js', 'utf8'), {
    window: windowObj,
    document: documentObj,
    localStorage,
    navigator: { platform: 'MacIntel' },
  });

  assert.equal(toolbar.hidden, false, 'toolbar reveals when JS runs');
  assert.equal(wrap.getAttribute('data-reader-size'), 'normal');
  assert.equal(decBtn.disabled, true);
  assert.equal(incBtn.disabled, false);
  assert.equal(sizeLabel.textContent, 'Normal');

  incBtn.dispatch('click');
  assert.equal(wrap.getAttribute('data-reader-size'), 'large');
  assert.equal(sizeLabel.textContent, 'Large');
  assert.equal(decBtn.disabled, false);
  assert.equal(storage.get('fc-reader-size'), 'large');

  incBtn.dispatch('click');
  assert.equal(wrap.getAttribute('data-reader-size'), 'xlarge');
  assert.equal(incBtn.disabled, true);

  // Switch to dark theme then back to light
  themeBtns[1].dispatch('click');
  assert.equal(htmlEl.getAttribute('data-reader-theme'), 'dark');
  assert.equal(themeMeta.getAttribute('content'), '#111714');
  assert.equal(themeBtns[1].getAttribute('aria-pressed'), 'true');
  assert.equal(themeBtns[0].getAttribute('aria-pressed'), 'false');
  assert.equal(storage.get('fc-reader-theme'), 'dark');

  // Switch back to light removes attribute
  themeBtns[0].dispatch('click');
  assert.equal(htmlEl.getAttribute('data-reader-theme'), null);
  assert.equal(themeMeta.getAttribute('content'), '#F5F3EC');
  assert.equal(themeBtns[0].getAttribute('aria-pressed'), 'true');
  assert.equal(themeBtns[1].getAttribute('aria-pressed'), 'false');
});

test('inline publication search normalizes French diacritics/ligatures and Arabic hamza/tashkeel', async () => {
  const sampleIndex = [
    {
      kind: 'article',
      title: 'Le régime hypotoxique et le cœur',
      category: 'Nutrition',
      summary: 'Comprendre la nutrition énergétique et préventive.',
      keywords: 'régime hypotoxique coeur inflammation',
      url: '/fr/publications/hypotoxic-nutrition/',
      readingMinutes: 6,
    },
    {
      kind: 'article',
      title: 'الأمعاء الدقيقة وصحة الجهاز الهضمي',
      category: 'التغذية',
      summary: 'دليل علمي حول الأمعاء والتغذية الصحية.',
      keywords: 'الأمعاء الدقيقة الهضم شِفاء',
      url: '/ar/publications/the-small-intestine-and-digestive-health/',
      readingMinutes: 8,
    },
    {
      kind: 'recipe',
      title: 'Velouté de courge au curcuma',
      category: 'Cuisiner pour guérir',
      summary: 'Soupe douce et anti-inflammatoire.',
      keywords: 'courge curcuma soupe',
      url: '/fr/publications/cooking-to-heal/veloute-courge/',
      time: '25 min',
    },
  ];

  const inlineInput = createMockElement('input');
  const inlineClear = createMockElement('button');
  const inlinePanel = createMockElement('div');
  inlinePanel.hidden = true;
  const inlineList = createMockElement('ul');
  const inlineStatus = createMockElement('span');
  const inlineRoot = createMockElement('div');
  inlineRoot.hidden = true;
  inlineRoot.querySelector = sel => ({
    '[data-pub-search-inline-input]': inlineInput,
    '[data-pub-search-inline-clear]': inlineClear,
    '[data-pub-search-inline-panel]': inlinePanel,
    '[data-pub-search-inline-list]': inlineList,
    '[data-pub-search-inline-status]': inlineStatus,
  })[sel] || null;

  const wrap = createMockElement('div');
  wrap.dataset = {
    searchIndex: '/publications/search-index.json',
    readLabel: 'min read',
    kindArticle: 'Article',
    kindRecipe: 'Recipe',
    countOne: '1 result',
    countMany: '{count} results',
    emptyTitle: 'No matches',
    emptyHint: 'Try another term',
    loadingLabel: 'Loading...',
    errorLabel: 'Error',
  };
  wrap.querySelector = sel => (sel === '[data-pub-search-inline]' ? inlineRoot : null);
  wrap.querySelectorAll = () => [];

  const documentObj = {
    documentElement: createMockElement('html'),
    body: createMockElement('body'),
    addEventListener() {},
    getElementById: () => null,
    createElement: tag => createMockElement(tag),
    querySelector: sel => (sel === '.publication-wrap' ? wrap : null),
    querySelectorAll: () => [],
  };

  vm.runInNewContext(readFileSync('assets/publication-reader.js', 'utf8'), {
    window: { addEventListener() {}, location: { href: 'https://www.familyclinic.doctor/publications/' } },
    document: documentObj,
    navigator: { platform: 'MacIntel' },
    fetch: async () => ({ ok: true, json: async () => sampleIndex }),
  });

  assert.equal(inlineRoot.hidden, false, 'inline search reveals when JS & fetch are available');

  // Search French with accentless query and "coeur" matching "cœur" + "régime"
  inlineInput.value = 'regime coeur';
  inlineInput.dispatch('input');
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(inlinePanel.hidden, false);
  assert.equal(inlineList.children.length, 1);
  assert.equal(inlineList.children[0].getAttribute('role'), 'option');
  assert.equal(inlineList.children[0].children[0].href, '/fr/publications/hypotoxic-nutrition/');
  assert.equal(inlineStatus.textContent, '1 result');

  // Search Arabic with plain alef ("الامعاء") and haa instead of taa-marbuta ("التغذيه")
  inlineInput.value = 'الامعاء التغذيه';
  inlineInput.dispatch('input');
  assert.equal(inlineList.children.length, 1);
  assert.equal(inlineList.children[0].children[0].href, '/ar/publications/the-small-intestine-and-digestive-health/');

  // Search Arabic unvoweled "شفاء" matching voweled "شِفاء"
  inlineInput.value = 'شفاء';
  inlineInput.dispatch('input');
  assert.equal(inlineList.children.length, 1);

  // Non-matching query shows empty state
  inlineInput.value = 'xyznonexistent';
  inlineInput.dispatch('input');
  assert.equal(inlineList.children.length, 1);
  assert.equal(inlineList.children[0].className, 'publication-search-empty');
  assert.equal(inlineList.children[0].getAttribute('role'), 'presentation');
  assert.equal(inlineStatus.textContent, '0 results');
});

test('interactive recipe checklist, servings scaler, step tracker, and Wake Lock cook mode toggle cleanly', async () => {
  const ingItems = [createMockElement('li'), createMockElement('li'), createMockElement('li')];
  ingItems[0].innerHTML = '150 g plain plant-based yogurt';
  ingItems[1].innerHTML = '1 large fresh cucumber';
  ingItems[2].innerHTML = 'Juice of half a lemon';
  const ingControls = createMockElement('div');
  ingControls.hidden = true;
  const ingProgress = createMockElement('span');
  const ingReset = createMockElement('button');
  ingReset.hidden = true;
  const ingHint = createMockElement('p');
  ingHint.hidden = true;

  const servingsStatic = createMockElement('p');
  const servingsDec = createMockElement('button');
  const servingsInc = createMockElement('button');
  const servingsValue = createMockElement('span');
  servingsValue.textContent = '2 people';
  const servingsControl = createMockElement('div');
  servingsControl.hidden = true;
  servingsControl.querySelector = sel => ({
    '[data-servings-dec]': servingsDec,
    '[data-servings-inc]': servingsInc,
    '[data-servings-value]': servingsValue,
  })[sel] || null;
  const headerServingsDisplay = createMockElement('li');
  headerServingsDisplay.textContent = '2 people';

  const ingredientsSection = createMockElement('section', {
    'data-base-servings': '2',
    'data-servings-original': '2 people',
  });
  ingredientsSection.querySelector = sel => ({
    '[data-ingredient-controls]': ingControls,
    '[data-ingredient-progress]': ingProgress,
    '[data-ingredient-reset]': ingReset,
    '[data-ingredient-hint]': ingHint,
    '[data-servings-control]': servingsControl,
    '[data-servings-static]': servingsStatic,
  })[sel] || null;
  ingredientsSection.querySelectorAll = sel => (sel === 'ul > li' ? ingItems : []);

  const stepItems = [createMockElement('li'), createMockElement('li')];
  const stepsHint = createMockElement('p');
  stepsHint.hidden = true;
  const stepsSection = createMockElement('section');
  stepsSection.querySelector = sel => (sel === '[data-steps-hint]' ? stepsHint : null);
  stepsSection.querySelectorAll = sel => (sel === '.publication-steps > li' ? stepItems : []);

  const wakeLabel = createMockElement('span');
  const wakeBtn = createMockElement('button');
  wakeBtn.hidden = true;
  wakeBtn.querySelector = sel => (sel === '[data-wake-lock-label]' ? wakeLabel : null);

  let lockReleased = false;
  const mockWakeLock = {
    async request() {
      return {
        addEventListener() {},
        async release() { lockReleased = true; },
      };
    },
  };

  const wrap = createMockElement('div');
  wrap.dataset = {
    publicationLocale: 'en',
    ingredientsTpl: '{done} / {total} checked',
    cookIdle: 'Cook mode',
    cookActive: 'Screen awake',
    cookOn: 'Cook mode on',
    cookOff: 'Cook mode off',
  };
  wrap.querySelector = sel => ({
    '[data-wake-lock]': wakeBtn,
    '[data-ingredient-checklist]': ingredientsSection,
    '[data-step-checklist]': stepsSection,
    '[data-servings-display]': headerServingsDisplay,
  })[sel] || null;
  wrap.querySelectorAll = () => [];

  const toasts = [];
  const documentObj = {
    documentElement: createMockElement('html'),
    body: createMockElement('body'),
    visibilityState: 'visible',
    addEventListener() {},
    getElementById: () => null,
    querySelector: sel => (sel === '.publication-wrap' ? wrap : null),
    querySelectorAll: () => [],
  };

  vm.runInNewContext(readFileSync('assets/publication-reader.js', 'utf8'), {
    window: {
      addEventListener() {},
      FamilyClinicUI: { showToast: msg => toasts.push(msg) },
    },
    document: documentObj,
    navigator: { platform: 'MacIntel', wakeLock: mockWakeLock },
  });

  // Ingredients checklist
  assert.equal(ingControls.hidden, false);
  assert.equal(ingProgress.textContent, '0 / 3 checked');
  assert.equal(ingReset.hidden, true);
  assert.equal(ingItems[0].getAttribute('role'), 'checkbox');

  // Configurable servings stepper scales metric, countable fractions, and "half a lemon"
  assert.equal(servingsControl.hidden, false);
  assert.equal(servingsStatic.hidden, true);
  assert.equal(servingsValue.textContent, '2 people');

  servingsInc.dispatch('click');
  assert.equal(servingsValue.textContent, '3 people');
  assert.equal(headerServingsDisplay.textContent, '3 people');
  assert.equal(servingsControl.classList.contains('is-scaled'), true);
  assert.ok(ingItems[0].innerHTML.includes('225 g plain plant-based yogurt'), 'scales 150 g to 225 g for 3 people');
  assert.ok(ingItems[1].innerHTML.includes('1½ large fresh cucumber'), 'scales 1 cucumber to 1½ for 3 people');
  assert.ok(ingItems[2].innerHTML.includes('¾ lemon'), 'scales half a lemon to ¾ lemon for 3 people');

  servingsDec.dispatch('click');
  servingsDec.dispatch('click');
  assert.equal(servingsValue.textContent, '1 person');
  assert.equal(servingsDec.disabled, true);
  assert.ok(ingItems[0].innerHTML.includes('75 g plain plant-based yogurt'), 'scales 150 g to 75 g for 1 person');
  assert.ok(ingItems[1].innerHTML.includes('½ large fresh cucumber'), 'scales 1 cucumber to ½ for 1 person');

  servingsInc.dispatch('click');
  assert.equal(servingsValue.textContent, '2 people');
  assert.equal(servingsControl.classList.contains('is-scaled'), false);

  ingItems[0].dispatch('click');
  assert.equal(ingItems[0].getAttribute('aria-checked'), 'true');
  assert.equal(ingItems[0].classList.contains('is-checked'), true);
  assert.equal(ingProgress.textContent, '1 / 3 checked');
  assert.equal(ingReset.hidden, false);

  ingReset.dispatch('click');
  assert.equal(ingItems[0].getAttribute('aria-checked'), 'false');
  assert.equal(ingProgress.textContent, '0 / 3 checked');
  assert.equal(ingReset.hidden, true);

  // Step completion tracking
  assert.equal(stepItems[0].classList.contains('is-current'), true);
  assert.equal(stepItems[1].classList.contains('is-current'), false);
  stepItems[0].dispatch('click');
  assert.equal(stepItems[0].classList.contains('is-done'), true);
  assert.equal(stepItems[0].classList.contains('is-current'), false);
  assert.equal(stepItems[1].classList.contains('is-current'), true);

  // Wake lock cook mode
  assert.equal(wakeBtn.hidden, false);
  wakeBtn.dispatch('click');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(wakeBtn.getAttribute('aria-pressed'), 'true');
  assert.equal(wakeLabel.textContent, 'Screen awake');
  assert.deepEqual(toasts, ['Cook mode on']);

  wakeBtn.dispatch('click');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(lockReleased, true);
  assert.equal(wakeBtn.getAttribute('aria-pressed'), 'false');
  assert.equal(wakeLabel.textContent, 'Cook mode');
});

test('category showcase activates background artwork for the single card in viewport focus on touch/tablet devices', () => {
  const rects = [
    { top: 140, bottom: 300, height: 160 },
    { top: 320, bottom: 480, height: 160 },
    { top: 520, bottom: 680, height: 160 },
  ];
  const cards = rects.map((_, idx) => {
    const el = createMockElement('a', { 'data-category-card': '' });
    el.getBoundingClientRect = () => rects[idx];
    return el;
  });

  const wrap = createMockElement('div');
  wrap.querySelector = () => null;
  wrap.querySelectorAll = sel => (sel.includes('[data-category-card]') || sel.includes('[data-art-card]') ? cards : []);

  const windowListeners = new Map();
  let mqlChangeHandler = null;
  const mql = {
    matches: true,
    addEventListener(type, fn) {
      if (type === 'change') mqlChangeHandler = fn;
    },
  };

  const windowObj = {
    innerHeight: 800,
    scrollY: 0,
    matchMedia: () => mql,
    requestAnimationFrame: fn => fn(),
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = windowListeners.get(type) || [];
      windowListeners.set(type, list.filter(item => item !== fn));
    },
  };

  const documentObj = {
    documentElement: { clientHeight: 800, scrollHeight: 2400 },
    body: createMockElement('body'),
    addEventListener() {},
    getElementById: () => null,
    querySelector: sel => (sel === '.publication-wrap' ? wrap : null),
    querySelectorAll: () => [],
  };

  vm.runInNewContext(readFileSync('assets/publication-reader.js', 'utf8'), {
    window: windowObj,
    document: documentObj,
    navigator: { platform: 'iPhone' },
  });

  // Card 1 center (400) is closest to focal line (368)
  assert.equal(cards[0].classList.contains('is-in-focus'), false);
  assert.equal(cards[1].classList.contains('is-in-focus'), true);
  assert.equal(cards[2].classList.contains('is-in-focus'), false);

  // Scroll down so card 2 moves into the focal band
  rects[0] = { top: -180, bottom: -20, height: 160 };
  rects[1] = { top: 0, bottom: 160, height: 160 };
  rects[2] = { top: 280, bottom: 440, height: 160 };
  for (const fn of windowListeners.get('scroll') || []) fn();

  assert.equal(cards[0].classList.contains('is-in-focus'), false);
  assert.equal(cards[1].classList.contains('is-in-focus'), false);
  assert.equal(cards[2].classList.contains('is-in-focus'), true);

  // Switching to fine hover pointer clears touch scroll-focus state
  mql.matches = false;
  mqlChangeHandler();
  assert.equal(cards.some(c => c.classList.contains('is-in-focus')), false);
});
