// Reading and navigation work without JavaScript; these are enhancements only.
(() => {
  const printButton = typeof document.querySelector === 'function'
    ? document.querySelector('[data-print-recipe]')
    : null;
  if (printButton) {
    printButton.hidden = false;
    printButton.addEventListener('click', () => window.print());
  }

  // Table-of-contents active heading observer (runs first and works in minimal DOM environments).
  const tocLinks = typeof document.querySelectorAll === 'function'
    ? [...document.querySelectorAll('.publication-contents nav a')]
    : [];
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const targets = new Map(tocLinks.map(link => [link, decodeURIComponent(link.hash.slice(1))]));
    const sections = [...targets.values()].map(id => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const link of tocLinks) {
          if (targets.get(link) === entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      }
    }, { rootMargin: '-110px 0px -65% 0px' });
    sections.forEach(section => observer.observe(section));
  }

  // Guard all richer interactive features behind real publication wrapper + browser DOM APIs.
  const wrap = typeof document.querySelector === 'function'
    ? document.querySelector('.publication-wrap')
    : null;
  if (!wrap || typeof document.addEventListener !== 'function' || typeof window.addEventListener !== 'function') {
    return;
  }

  const STORAGE_SIZE_KEY = 'fc-reader-size';
  const STORAGE_THEME_KEY = 'fc-reader-theme';
  const SIZES = ['normal', 'large', 'xlarge'];
  const THEMES = ['light', 'dark'];
  const THEME_COLORS = { light: '#F5F3EC', dark: '#111714' };

  function safeStorageGet(key) {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
    } catch {
      /* storage unavailable */
    }
  }

  function showFeedbackToast(message) {
    if (!message) return;
    if (window.FamilyClinicUI && typeof window.FamilyClinicUI.showToast === 'function') {
      window.FamilyClinicUI.showToast(message);
    }
  }

  function copyLink(url, message) {
    if (window.FamilyClinicUI && typeof window.FamilyClinicUI.copyText === 'function') {
      return window.FamilyClinicUI.copyText(url, message);
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(url).then(() => true).catch(() => false);
    }
    return Promise.resolve(false);
  }

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/œ/g, 'oe')
      .replace(/æ/g, 'ae')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isMacLike() {
    if (typeof navigator === 'undefined') return false;
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    return /mac|iphone|ipad|ipod/i.test(platform);
  }

  // Update keyboard shortcut hint for non-Mac desktops
  if (!isMacLike()) {
    document.querySelectorAll('.publication-kbd').forEach(el => {
      if (el.textContent === '⌘K') el.textContent = 'Ctrl K';
    });
  }

  /* 1. Reading Progress Bar */
  function setupReadingProgress() {
    const progressEl = wrap.querySelector('[data-reading-progress]');
    const barEl = progressEl && progressEl.querySelector('.publication-progress__bar');
    const proseEl = wrap.querySelector('.publication-prose');
    if (!progressEl || !barEl || !proseEl) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const rect = proseEl.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const totalScrollable = rect.height - viewportHeight * 0.55;
      let ratio = 0;
      if (totalScrollable <= 0) {
        ratio = rect.top < viewportHeight * 0.5 ? 1 : 0;
      } else {
        ratio = (-rect.top + viewportHeight * 0.25) / totalScrollable;
      }
      const clamped = Math.max(0, Math.min(1, ratio));
      barEl.style.transform = `scaleX(${clamped.toFixed(4)})`;
      progressEl.classList.toggle('is-visible', clamped > 0.005);
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(update);
      } else {
        update();
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* 2. Reader Comfort Controls (Font size + Theme) */
  function setupReaderControls() {
    const toolbar = wrap.querySelector('[data-reader-toolbar]');
    if (!toolbar) return;
    toolbar.hidden = false;

    const decBtn = toolbar.querySelector('[data-reader-size-dec]');
    const incBtn = toolbar.querySelector('[data-reader-size-inc]');
    const sizeLabel = toolbar.querySelector('[data-reader-size-label]');
    const themeBtns = [...toolbar.querySelectorAll('[data-reader-theme-btn]')];
    const sizeLabels = sizeLabel && sizeLabel.dataset.sizeLabels
      ? sizeLabel.dataset.sizeLabels.split('|')
      : ['Normal', 'Large', 'Extra-large'];

    let sizeIndex = Math.max(0, SIZES.indexOf(safeStorageGet(STORAGE_SIZE_KEY) || 'normal'));
    let theme = THEMES.includes(safeStorageGet(STORAGE_THEME_KEY)) ? safeStorageGet(STORAGE_THEME_KEY) : 'light';

    const syncThemeColorMeta = (activeTheme) => {
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', THEME_COLORS[activeTheme] || THEME_COLORS.light);
    };

    const applySize = (index) => {
      sizeIndex = Math.max(0, Math.min(SIZES.length - 1, index));
      const key = SIZES[sizeIndex];
      wrap.setAttribute('data-reader-size', key);
      if (sizeLabel) sizeLabel.textContent = sizeLabels[sizeIndex] || sizeLabels[0];
      if (decBtn) decBtn.disabled = sizeIndex === 0;
      if (incBtn) incBtn.disabled = sizeIndex === SIZES.length - 1;
      safeStorageSet(STORAGE_SIZE_KEY, key);
    };

    const applyTheme = (nextTheme) => {
      theme = THEMES.includes(nextTheme) ? nextTheme : 'light';
      if (theme === 'light') {
        document.documentElement.removeAttribute('data-reader-theme');
      } else {
        document.documentElement.setAttribute('data-reader-theme', theme);
      }
      themeBtns.forEach(btn => {
        const active = btn.getAttribute('data-reader-theme-btn') === theme;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      syncThemeColorMeta(theme);
      safeStorageSet(STORAGE_THEME_KEY, theme);
    };

    if (decBtn) decBtn.addEventListener('click', () => applySize(sizeIndex - 1));
    if (incBtn) incBtn.addEventListener('click', () => applySize(sizeIndex + 1));
    themeBtns.forEach(btn => {
      btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-reader-theme-btn')));
    });

    applySize(sizeIndex);
    applyTheme(theme);
  }

  /* 3. Share / Copy Link Buttons */
  function setupShareButtons() {
    const shareButtons = [...wrap.querySelectorAll('[data-share-publication]')];
    if (!shareButtons.length) return;
    const copiedMsg = wrap.dataset.linkCopied || '';

    shareButtons.forEach(btn => {
      btn.hidden = false;
      btn.addEventListener('click', () => {
        const url = window.location.href;
        const title = document.title;
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          navigator.share({ title, url }).catch(err => {
            if (err && err.name === 'AbortError') return;
            copyLink(url, copiedMsg);
          });
        } else {
          copyLink(url, copiedMsg);
        }
      });
    });
  }

  /* 4. Interactive Recipe Experience (Checklist, Step Completion, Wake Lock) */
  function setupRecipeInteractions() {
    // Screen Wake Lock (Cook Mode)
    const wakeBtn = wrap.querySelector('[data-wake-lock]');
    if (wakeBtn && typeof navigator !== 'undefined' && 'wakeLock' in navigator && navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
      wakeBtn.hidden = false;
      const wakeLabel = wakeBtn.querySelector('[data-wake-lock-label]');
      let wakeSentinel = null;
      let cookModeActive = false;

      const updateWakeUi = (active) => {
        wakeBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
        wakeBtn.classList.toggle('is-active', active);
        if (wakeLabel) {
          wakeLabel.textContent = active ? (wrap.dataset.cookActive || '') : (wrap.dataset.cookIdle || '');
        }
      };

      const requestLock = async (silent) => {
        try {
          wakeSentinel = await navigator.wakeLock.request('screen');
          wakeSentinel.addEventListener('release', () => {
            wakeSentinel = null;
            if (!cookModeActive) updateWakeUi(false);
          });
          updateWakeUi(true);
          if (!silent) showFeedbackToast(wrap.dataset.cookOn || '');
        } catch {
          cookModeActive = false;
          updateWakeUi(false);
        }
      };

      const releaseLock = async (silent) => {
        cookModeActive = false;
        if (wakeSentinel) {
          try {
            await wakeSentinel.release();
          } catch {
            /* already released */
          }
          wakeSentinel = null;
        }
        updateWakeUi(false);
        if (!silent) showFeedbackToast(wrap.dataset.cookOff || '');
      };

      wakeBtn.addEventListener('click', () => {
        if (cookModeActive) {
          releaseLock(false);
        } else {
          cookModeActive = true;
          requestLock(false);
        }
      });

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && cookModeActive && !wakeSentinel) {
          requestLock(true);
        }
      });
    }

    // Interactive Ingredient Checklist + Configurable Servings Scaler
    const ingredientsSection = wrap.querySelector('[data-ingredient-checklist]');
    if (ingredientsSection) {
      const items = [...ingredientsSection.querySelectorAll('ul > li')];
      const controls = ingredientsSection.querySelector('[data-ingredient-controls]');
      const progressEl = ingredientsSection.querySelector('[data-ingredient-progress]');
      const resetBtn = ingredientsSection.querySelector('[data-ingredient-reset]');
      const hintEl = ingredientsSection.querySelector('[data-ingredient-hint]');
      const tpl = wrap.dataset.ingredientsTpl || '{done} / {total}';
      const locale = wrap.dataset.publicationLocale || 'en';
      const rawIngredients = items.map(li => li.innerHTML);

      const formatScaledNumber = (value, isMetric) => {
        if (!Number.isFinite(value) || value <= 0) return '0';
        if (isMetric) {
          if (value >= 10) return String(Math.round(value));
          const half = Math.round(value * 2) / 2;
          const str = Number.isInteger(half) ? String(half) : half.toFixed(1);
          return locale === 'fr' ? str.replace('.', ',') : str;
        }
        const safeVal = Math.max(0.25, value);
        const whole = Math.floor(safeVal + 1e-6);
        const frac = safeVal - whole;
        const steps = [
          [0, ''],
          [0.25, '¼'],
          [1 / 3, '⅓'],
          [0.5, '½'],
          [2 / 3, '⅔'],
          [0.75, '¾'],
          [1, '+1'],
        ];
        let best = steps[0];
        let bestDiff = Infinity;
        for (const candidate of steps) {
          const diff = Math.abs(frac - candidate[0]);
          if (diff < bestDiff) {
            bestDiff = diff;
            best = candidate;
          }
        }
        if (best[1] === '+1') return String(whole + 1);
        return whole > 0 ? `${whole}${best[1]}` : best[1];
      };

      const scaleIngredientHtml = (originalHtml, factor) => {
        if (Math.abs(factor - 1) < 1e-6) return originalHtml;
        let result = originalHtml.replace(
          /((?:<bdi\b[^>]*>)?\s*)(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)(\s*(?:<\/bdi>)?)(?=\s*([^\s<.,;()]*))/g,
          (match, open, numRaw, close, nextUnit) => {
            let val;
            if (numRaw.includes('/')) {
              const [a, b] = numRaw.split('/').map(s => parseFloat(s.replace(',', '.')));
              val = b ? a / b : NaN;
            } else {
              val = parseFloat(numRaw.replace(',', '.'));
            }
            if (!Number.isFinite(val)) return match;
            const isMetric = /^(?:g|kg|ml|cl|dl|l|cm|mm|غرام|غ|مل|سم)$/i.test(nextUnit || '');
            return `${open}${formatScaledNumber(val * factor, isMetric)}${close}`;
          }
        );

        const halfScaled = 0.5 * factor;
        const halfFmt = formatScaledNumber(halfScaled, false);
        if (locale === 'en') {
          result = result.replace(/\bhalf a lemon\b/i, () =>
            `${halfFmt} ${halfScaled > 1 ? 'lemons' : 'lemon'}`
          );
        } else if (locale === 'fr') {
          result = result.replace(/\bun demi-citron\b/i, () =>
            `${halfFmt} ${halfScaled > 1 ? 'citrons' : 'citron'}`
          );
        } else if (locale === 'ar') {
          result = result.replace(/نصف ليمونة/, () => {
            if (Math.abs(halfScaled - 1) < 0.05) return 'ليمونة واحدة';
            if (Math.abs(halfScaled - 2) < 0.05) return 'ليمونتان';
            return `<bdi dir="ltr">${halfFmt}</bdi> ليمونة`;
          });
        }
        return result;
      };

      const formatServingsLabel = (count, baseCount, originalText) => {
        if (count === baseCount) return originalText;
        const text = String(originalText || '');
        if (locale === 'en') {
          if (/people|person/i.test(text)) return count === 1 ? '1 person' : `${count} people`;
          if (/large glass/i.test(text)) return count === 1 ? '1 large glass' : `${count} large glasses`;
          if (/small glass/i.test(text)) return count === 1 ? '1 small glass' : `${count} small glasses`;
          if (/flatbread/i.test(text)) return count === 1 ? '1 flatbread' : `${count} flatbreads`;
          if (/bowl/i.test(text)) return count === 1 ? '1 bowl' : `${count} bowls`;
        } else if (locale === 'fr') {
          if (/personne/i.test(text)) return count === 1 ? '1 personne' : `${count} personnes`;
          if (/grand[s]?\s+verre/i.test(text)) return count === 1 ? '1 grand verre' : `${count} grands verres`;
          if (/galette/i.test(text)) return count === 1 ? '1 galette' : `${count} galettes`;
          if (/bol/i.test(text)) return count === 1 ? '1 bol' : `${count} bols`;
          if (/verrine/i.test(text)) return count === 1 ? '1 verrine' : `${count} verrines`;
        } else if (locale === 'ar') {
          if (/شخصان|أشخاص/.test(text)) {
            if (count === 1) return 'شخص واحد';
            if (count === 2) return 'شخصان';
            return count <= 10 ? `${count} أشخاص` : `${count} شخصاً`;
          }
          if (/كوبان/.test(text)) {
            if (count === 1) return 'كوب كبير';
            if (count === 2) return 'كوبان كبيران';
            return count <= 10 ? `${count} أكواب كبيرة` : `${count} كوباً كبيراً`;
          }
          if (/فطائر/.test(text)) {
            if (count === 1) return 'فطيرة واحدة';
            if (count === 2) return 'فطيرتان';
            return count <= 10 ? `${count} فطائر` : `${count} فطيرة`;
          }
          if (/أوعية/.test(text)) {
            if (count === 1) return 'وعاء واحد';
            if (count === 2) return 'وعاءان';
            return count <= 10 ? `${count} أوعية` : `${count} وعاءً`;
          }
          if (/كؤوس/.test(text)) {
            if (count === 1) return 'كأس صغير (فيرين)';
            if (count === 2) return 'كأسان صغيران (فيرين)';
            return count <= 10 ? `${count} كؤوس صغيرة (فيرين)` : `${count} كأساً صغيراً (فيرين)`;
          }
        }
        return /\d+/.test(text) ? text.replace(/\d+/, String(count)) : `${count}`;
      };

      if (items.length) {
        if (controls) controls.hidden = false;
        if (hintEl) hintEl.hidden = false;
        ingredientsSection.classList.add('is-interactive');

        const updateCounter = () => {
          const done = items.filter(li => li.getAttribute('aria-checked') === 'true').length;
          if (progressEl) {
            progressEl.textContent = tpl.replace('{done}', String(done)).replace('{total}', String(items.length));
          }
          if (resetBtn) resetBtn.hidden = done === 0;
        };

        const toggleItem = (li) => {
          const next = li.getAttribute('aria-checked') !== 'true';
          li.setAttribute('aria-checked', next ? 'true' : 'false');
          li.classList.toggle('is-checked', next);
          updateCounter();
        };

        const renderIngredientItem = (li, html) => {
          const textSpan = typeof li.querySelector === 'function' ? li.querySelector('.publication-check-text') : null;
          if (textSpan) {
            textSpan.innerHTML = html;
          } else {
            li.innerHTML = `<span class="publication-check-box" aria-hidden="true"></span><span class="publication-check-text">${html}</span>`;
          }
        };

        items.forEach((li, idx) => {
          renderIngredientItem(li, rawIngredients[idx]);
          li.classList.add('publication-check-item');
          li.setAttribute('role', 'checkbox');
          li.setAttribute('aria-checked', 'false');
          li.setAttribute('tabindex', '0');

          li.addEventListener('click', () => toggleItem(li));
          li.addEventListener('keydown', event => {
            if (event.key === ' ' || event.key === 'Enter') {
              event.preventDefault();
              toggleItem(li);
            }
          });
        });

        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            items.forEach(li => {
              li.setAttribute('aria-checked', 'false');
              li.classList.remove('is-checked');
            });
            updateCounter();
          });
        }

        // Configurable Servings Stepper
        const servingsControl = ingredientsSection.querySelector('[data-servings-control]');
        const servingsStatic = ingredientsSection.querySelector('[data-servings-static]');
        const decBtn = servingsControl ? servingsControl.querySelector('[data-servings-dec]') : null;
        const incBtn = servingsControl ? servingsControl.querySelector('[data-servings-inc]') : null;
        const valueEl = servingsControl ? servingsControl.querySelector('[data-servings-value]') : null;
        const headerDisplay = wrap.querySelector('[data-servings-display]');
        const baseServings = Math.max(1, parseInt(ingredientsSection.getAttribute('data-base-servings') || '2', 10) || 2);
        const originalServings = ingredientsSection.getAttribute('data-servings-original') || (valueEl ? valueEl.textContent : '');

        if (servingsControl && decBtn && incBtn && valueEl) {
          const MIN_SERVINGS = 1;
          const MAX_SERVINGS = 12;
          let currentServings = baseServings;

          servingsControl.hidden = false;
          if (servingsStatic) servingsStatic.hidden = true;

          const applyServings = (nextCount) => {
            currentServings = Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, nextCount));
            const factor = currentServings / baseServings;
            const label = formatServingsLabel(currentServings, baseServings, originalServings);
            valueEl.textContent = label;
            if (headerDisplay) headerDisplay.textContent = label;
            decBtn.disabled = currentServings <= MIN_SERVINGS;
            incBtn.disabled = currentServings >= MAX_SERVINGS;
            servingsControl.classList.toggle('is-scaled', currentServings !== baseServings);

            items.forEach((li, idx) => {
              renderIngredientItem(li, scaleIngredientHtml(rawIngredients[idx], factor));
            });
          };

          decBtn.addEventListener('click', () => applyServings(currentServings - 1));
          incBtn.addEventListener('click', () => applyServings(currentServings + 1));
          applyServings(baseServings);
        }

        updateCounter();
      }
    }

    // Interactive Preparation Steps
    const stepsSection = wrap.querySelector('[data-step-checklist]');
    if (stepsSection) {
      const steps = [...stepsSection.querySelectorAll('.publication-steps > li')];
      const stepsHint = stepsSection.querySelector('[data-steps-hint]');
      if (steps.length) {
        if (stepsHint) stepsHint.hidden = false;
        stepsSection.classList.add('is-interactive');

        const syncCurrentStep = () => {
          let foundCurrent = false;
          steps.forEach(li => {
            const done = li.getAttribute('aria-checked') === 'true';
            const isCurrent = !done && !foundCurrent;
            if (isCurrent) foundCurrent = true;
            li.classList.toggle('is-current', isCurrent);
          });
        };

        const toggleStep = (li) => {
          const next = li.getAttribute('aria-checked') !== 'true';
          li.setAttribute('aria-checked', next ? 'true' : 'false');
          li.classList.toggle('is-done', next);
          syncCurrentStep();
        };

        steps.forEach(li => {
          li.classList.add('publication-step-item');
          li.setAttribute('role', 'checkbox');
          li.setAttribute('aria-checked', 'false');
          li.setAttribute('tabindex', '0');
          li.addEventListener('click', () => toggleStep(li));
          li.addEventListener('keydown', event => {
            if (event.key === ' ' || event.key === 'Enter') {
              event.preventDefault();
              toggleStep(li);
            }
          });
        });

        syncCurrentStep();
      }
    }
  }

  /* 5. Instant Multilingual Search (Inline Catalog + Command-Palette Dialog) */
  function setupSearch() {
    const indexUrl = wrap.dataset.searchIndex;
    const dialog = document.getElementById('fc-pub-search-dialog');
    const inlineRoot = wrap.querySelector('[data-pub-search-inline]');
    const triggers = [...document.querySelectorAll('[data-search-trigger]')];
    if (!indexUrl || typeof fetch !== 'function') return;

    triggers.forEach(btn => { btn.hidden = false; });
    if (inlineRoot) inlineRoot.hidden = false;

    const labels = {
      read: wrap.dataset.readLabel || 'min read',
      kindArticle: wrap.dataset.kindArticle || 'Article',
      kindRecipe: wrap.dataset.kindRecipe || 'Recipe',
      countOne: wrap.dataset.countOne || '1 result',
      countMany: wrap.dataset.countMany || '{count} results',
      emptyTitle: wrap.dataset.emptyTitle || 'No matching publications found.',
      emptyHint: wrap.dataset.emptyHint || '',
      loading: wrap.dataset.loadingLabel || 'Loading…',
      error: wrap.dataset.errorLabel || 'Search unavailable.',
    };

    let cachedItems = null;
    let indexPromise = null;

    function loadIndex() {
      if (cachedItems) return Promise.resolve(cachedItems);
      if (indexPromise) return indexPromise;
      indexPromise = fetch(indexUrl)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then(raw => {
          cachedItems = (Array.isArray(raw) ? raw : []).map(item => {
            const titleN = normalizeText(item.title);
            const categoryN = normalizeText(item.category);
            const summaryN = normalizeText(item.summary);
            const keywordsN = normalizeText(item.keywords);
            return {
              ...item,
              _title: titleN,
              _category: categoryN,
              _summary: summaryN,
              _keywords: keywordsN,
              _all: `${titleN} ${categoryN} ${keywordsN} ${summaryN}`,
            };
          });
          return cachedItems;
        })
        .catch(err => {
          indexPromise = null;
          throw err;
        });
      return indexPromise;
    }

    function queryItems(items, rawQuery, scope) {
      const normalized = normalizeText(rawQuery);
      const scoped = scope && scope !== 'all'
        ? items.filter(item => item.kind === scope)
        : items;

      if (!normalized) {
        return { total: scoped.length, results: scoped.slice(0, 8), hasQuery: false };
      }

      const tokens = normalized.split(' ').filter(Boolean);
      const scored = [];

      for (const item of scoped) {
        let matched = true;
        for (const token of tokens) {
          if (!item._all.includes(token)) {
            matched = false;
            break;
          }
        }
        if (!matched) continue;

        let score = 0;
        if (item._title.startsWith(normalized)) score += 120;
        else if (item._title.includes(normalized)) score += 80;

        for (const token of tokens) {
          if (item._title.includes(token)) {
            score += 32;
            if (item._title.startsWith(token) || item._title.includes(` ${token}`)) score += 12;
          }
          if (item._category.includes(token)) score += 18;
          if (item._keywords.includes(token)) score += 14;
          if (item._summary.includes(token)) score += 8;
        }
        scored.push({ item, score });
      }

      scored.sort((a, b) => b.score - a.score);
      return {
        total: scored.length,
        results: scored.slice(0, 12).map(entry => entry.item),
        hasQuery: true,
      };
    }

    function formatCount(count) {
      if (count === 1) return labels.countOne;
      return labels.countMany.replace('{count}', String(count));
    }

    function renderResultList(listEl, statusEl, inputEl, items, query, scope, idPrefix) {
      const { total, results, hasQuery } = queryItems(items, query, scope);
      listEl.textContent = '';

      if (statusEl) {
        statusEl.textContent = hasQuery ? formatCount(total) : formatCount(total);
      }

      if (!results.length) {
        const emptyLi = document.createElement('li');
        emptyLi.className = 'publication-search-empty';
        emptyLi.setAttribute('role', 'presentation');
        const titleP = document.createElement('p');
        titleP.className = 'publication-search-empty__title';
        titleP.textContent = labels.emptyTitle;
        emptyLi.appendChild(titleP);
        if (labels.emptyHint) {
          const hintP = document.createElement('p');
          hintP.className = 'publication-search-empty__hint';
          hintP.textContent = labels.emptyHint;
          emptyLi.appendChild(hintP);
        }
        listEl.appendChild(emptyLi);
        inputEl.setAttribute('aria-expanded', 'true');
        inputEl.removeAttribute('aria-activedescendant');
        return [];
      }

      const optionLinks = [];
      results.forEach((item, index) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.id = `${idPrefix}-opt-${index}`;
        li.className = 'publication-search-item';
        if (index === 0) li.setAttribute('aria-selected', 'true');

        const link = document.createElement('a');
        link.href = item.url;
        link.className = 'publication-search-link';
        link.setAttribute('tabindex', '-1');

        const top = document.createElement('div');
        top.className = 'publication-search-item__top';

        const badge = document.createElement('span');
        badge.className = `publication-search-badge publication-search-badge--${item.kind}`;
        badge.textContent = item.kind === 'recipe' ? labels.kindRecipe : labels.kindArticle;
        top.appendChild(badge);

        const meta = document.createElement('span');
        meta.className = 'publication-search-item__meta';
        const duration = item.kind === 'recipe'
          ? (item.time || '')
          : (item.readingMinutes ? `${item.readingMinutes} ${labels.read}` : '');
        meta.textContent = duration ? `${item.category} · ${duration}` : item.category;
        top.appendChild(meta);

        const titleEl = document.createElement('div');
        titleEl.className = 'publication-search-item__title';
        titleEl.textContent = item.title;

        const summaryEl = document.createElement('p');
        summaryEl.className = 'publication-search-item__summary';
        summaryEl.textContent = item.summary || '';

        link.appendChild(top);
        link.appendChild(titleEl);
        if (item.summary) link.appendChild(summaryEl);
        li.appendChild(link);
        listEl.appendChild(li);
        optionLinks.push({ li, link });
      });

      inputEl.setAttribute('aria-expanded', 'true');
      if (optionLinks[0]) {
        inputEl.setAttribute('aria-activedescendant', optionLinks[0].li.id);
      }
      return optionLinks;
    }

    function bindSearchController({ inputEl, clearEl, listEl, statusEl, panelEl, idPrefix, showWhenEmpty, getScope, onClose }) {
      let activeIndex = 0;
      let currentOptions = [];

      const setActive = (nextIndex) => {
        if (!currentOptions.length) return;
        activeIndex = (nextIndex + currentOptions.length) % currentOptions.length;
        currentOptions.forEach(({ li }, idx) => {
          const isCurrent = idx === activeIndex;
          li.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
          if (isCurrent) {
            inputEl.setAttribute('aria-activedescendant', li.id);
            if (typeof li.scrollIntoView === 'function') {
              li.scrollIntoView({ block: 'nearest' });
            }
          }
        });
      };

      const run = () => {
        const value = inputEl.value;
        if (clearEl) clearEl.hidden = !value.length;

        if (!showWhenEmpty && !value.trim()) {
          if (panelEl) panelEl.hidden = true;
          listEl.textContent = '';
          currentOptions = [];
          inputEl.setAttribute('aria-expanded', 'false');
          inputEl.removeAttribute('aria-activedescendant');
          return;
        }

        if (panelEl) panelEl.hidden = false;

        if (!cachedItems) {
          if (statusEl) statusEl.textContent = labels.loading;
          loadIndex()
            .then(() => run())
            .catch(() => {
              if (statusEl) statusEl.textContent = labels.error;
            });
          return;
        }

        const scope = typeof getScope === 'function' ? getScope() : 'all';
        currentOptions = renderResultList(listEl, statusEl, inputEl, cachedItems, value, scope, idPrefix);
        activeIndex = 0;
      };

      inputEl.addEventListener('input', run);
      inputEl.addEventListener('focus', () => {
        loadIndex().catch(() => {});
        if (inputEl.value.trim() || showWhenEmpty) run();
      });

      inputEl.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') {
          if (!currentOptions.length) return;
          event.preventDefault();
          setActive(activeIndex + 1);
        } else if (event.key === 'ArrowUp') {
          if (!currentOptions.length) return;
          event.preventDefault();
          setActive(activeIndex - 1);
        } else if (event.key === 'Enter') {
          if (currentOptions[activeIndex]) {
            event.preventDefault();
            window.location.href = currentOptions[activeIndex].link.href;
          }
        } else if (event.key === 'Escape') {
          if (typeof onClose === 'function') {
            event.preventDefault();
            onClose();
          } else if (inputEl.value) {
            event.preventDefault();
            inputEl.value = '';
            run();
          }
        }
      });

      listEl.addEventListener('mousemove', event => {
        const option = event.target.closest('[role="option"]');
        if (!option) return;
        const idx = currentOptions.findIndex(entry => entry.li === option);
        if (idx >= 0 && idx !== activeIndex) {
          activeIndex = idx;
          currentOptions.forEach(({ li }, i) => {
            li.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
          });
          inputEl.setAttribute('aria-activedescendant', option.id);
        }
      });

      if (clearEl) {
        clearEl.addEventListener('click', () => {
          inputEl.value = '';
          run();
          inputEl.focus();
        });
      }

      return { run };
    }

    // Inline catalog search
    if (inlineRoot) {
      const inlineInput = inlineRoot.querySelector('[data-pub-search-inline-input]');
      const inlineClear = inlineRoot.querySelector('[data-pub-search-inline-clear]');
      const inlinePanel = inlineRoot.querySelector('[data-pub-search-inline-panel]');
      const inlineList = inlineRoot.querySelector('[data-pub-search-inline-list]');
      const inlineStatus = inlineRoot.querySelector('[data-pub-search-inline-status]');

      if (inlineInput && inlineList) {
        bindSearchController({
          inputEl: inlineInput,
          clearEl: inlineClear,
          listEl: inlineList,
          statusEl: inlineStatus,
          panelEl: inlinePanel,
          idPrefix: 'fc-pub-inline',
          showWhenEmpty: false,
        });

        document.addEventListener('click', event => {
          if (inlinePanel && !inlinePanel.hidden && !inlineRoot.contains(event.target)) {
            inlinePanel.hidden = true;
            inlineInput.setAttribute('aria-expanded', 'false');
          }
        });
      }
    }

    // Command-palette modal search
    if (dialog) {
      const modalInput = dialog.querySelector('[data-pub-search-modal-input]');
      const modalClear = dialog.querySelector('[data-pub-search-modal-clear]');
      const modalList = dialog.querySelector('[data-pub-search-modal-list]');
      const modalStatus = dialog.querySelector('[data-pub-search-modal-status]');
      const closeBtn = dialog.querySelector('[data-pub-search-close]');
      const scopeBtns = [...dialog.querySelectorAll('[data-pub-search-scope]')];

      let currentScope = 'all';
      let lastTrigger = null;

      const closeDialog = () => {
        if (typeof dialog.close === 'function' && dialog.open) {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
        document.body.classList.remove('pub-search-open');
        if (lastTrigger && typeof lastTrigger.focus === 'function') {
          lastTrigger.focus();
          lastTrigger = null;
        }
      };

      const modalCtrl = modalInput && modalList
        ? bindSearchController({
            inputEl: modalInput,
            clearEl: modalClear,
            listEl: modalList,
            statusEl: modalStatus,
            idPrefix: 'fc-pub-modal',
            showWhenEmpty: true,
            getScope: () => currentScope,
            onClose: closeDialog,
          })
        : null;

      const openDialog = (origin, triggerEl) => {
        lastTrigger = triggerEl || document.activeElement;
        dialog.setAttribute('data-opened-by', origin || 'pointer');
        if (typeof dialog.showModal === 'function') {
          if (!dialog.open) dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
        document.body.classList.add('pub-search-open');
        if (modalInput) {
          modalInput.focus();
          modalInput.select();
        }
        if (modalCtrl) modalCtrl.run();
      };

      triggers.forEach(btn => {
        btn.addEventListener('click', () => openDialog('pointer', btn));
      });

      if (closeBtn) closeBtn.addEventListener('click', closeDialog);

      dialog.addEventListener('click', event => {
        if (event.target === dialog) closeDialog();
      });

      dialog.addEventListener('cancel', event => {
        event.preventDefault();
        closeDialog();
      });

      scopeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          currentScope = btn.getAttribute('data-pub-search-scope') || 'all';
          scopeBtns.forEach(other => {
            const active = other === btn;
            other.classList.toggle('is-active', active);
            other.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          if (modalCtrl) modalCtrl.run();
          if (modalInput) modalInput.focus();
        });
      });

      document.addEventListener('keydown', event => {
        if ((event.metaKey || event.ctrlKey) && String(event.key).toLowerCase() === 'k') {
          event.preventDefault();
          if (dialog.open) {
            closeDialog();
          } else {
            openDialog('keyboard', document.activeElement);
          }
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     6. ARTWORK SHOWCASE CARDS (Phone & tablet viewport-focus reveal on catalog & category pages)
     -------------------------------------------------------------------------- */
  function setupCategoryShowcase() {
    const cards = [...wrap.querySelectorAll('[data-category-card], [data-art-card]')];
    if (!cards.length || typeof window.matchMedia !== 'function') return;

    const touchQuery = window.matchMedia('(hover: none), (pointer: coarse)');
    let active = false;
    let rafPending = false;
    let observer = null;
    const visible = new Set();

    const clearFocus = () => {
      cards.forEach(card => card.classList.remove('is-in-focus'));
    };

    const updateActiveCard = () => {
      rafPending = false;
      if (!active) return;

      const vh = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 800;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const docHeight = document.documentElement ? document.documentElement.scrollHeight : 0;
      const nearBottom = docHeight > 0 && scrollY + vh >= docHeight - 40;

      const focalY = nearBottom ? vh * 0.62 : vh * 0.46;
      const bandTop = vh * 0.12;
      const bandBottom = nearBottom ? vh : vh * 0.86;

      const candidates = observer && visible.size ? [...visible] : cards;
      let best = null;
      let bestDistance = Infinity;

      for (const card of candidates) {
        if (typeof card.getBoundingClientRect !== 'function') continue;
        const rect = card.getBoundingClientRect();
        if (!rect || rect.height <= 0) continue;
        if (rect.bottom <= bandTop || rect.top >= bandBottom) continue;
        const centerY = rect.top + rect.height / 2;
        const distance = Math.abs(centerY - focalY);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = card;
        }
      }

      cards.forEach(card => {
        card.classList.toggle('is-in-focus', card === best);
      });
    };

    const scheduleUpdate = () => {
      if (!active || rafPending) return;
      rafPending = true;
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(updateActiveCard);
      } else {
        updateActiveCard();
      }
    };

    const enable = () => {
      if (active) return;
      active = true;
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
          }
          scheduleUpdate();
        }, { rootMargin: '80px 0px 80px 0px' });
        cards.forEach(card => observer.observe(card));
      }
      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate, { passive: true });
      updateActiveCard();
    };

    const disable = () => {
      if (!active) return;
      active = false;
      rafPending = false;
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      visible.clear();
      if (typeof window.removeEventListener === 'function') {
        window.removeEventListener('scroll', scheduleUpdate);
        window.removeEventListener('resize', scheduleUpdate);
      }
      clearFocus();
    };

    const syncMode = () => {
      if (touchQuery.matches) enable();
      else disable();
    };

    syncMode();
    if (typeof touchQuery.addEventListener === 'function') {
      touchQuery.addEventListener('change', syncMode);
    }
  }

  setupReadingProgress();
  setupReaderControls();
  setupShareButtons();
  setupRecipeInteractions();
  setupSearch();
  setupCategoryShowcase();
})();
