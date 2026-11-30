(function () {
    'use strict';

    // Clinic schedule in Africa/Casablanca local time (0 = Sun ... 6 = Sat)
    // Each shift is [openMinutes, closeMinutes] from midnight
    const CLINIC_SCHEDULE = {
        0: [],
        1: [[540, 1020]],
        2: [[540, 1020]],
        3: [[540, 1020]],
        4: [[540, 1020]],
        5: [[540, 780], [900, 1080]],
        6: [[540, 780]]
    };

    const WEEKDAY_INDEX = {
        Sun: 0,
        Mon: 1,
        Tue: 2,
        Wed: 3,
        Thu: 4,
        Fri: 5,
        Sat: 6
    };

    let toastElement = null;
    let toastTimer = null;

    function formatMinutes(totalMinutes) {
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        return `${hours}:${String(minutes).padStart(2, '0')}`;
    }

    function getCasablancaTime(date) {
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Africa/Casablanca',
            weekday: 'short',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23'
        });

        const parts = {};
        formatter.formatToParts(date).forEach(part => {
            if (part.type !== 'literal') {
                parts[part.type] = part.value;
            }
        });

        const dayIndex = WEEKDAY_INDEX[parts.weekday];
        const hour = parseInt(parts.hour, 10) % 24;
        const minute = parseInt(parts.minute, 10);

        return {
            dayIndex,
            minutes: hour * 60 + minute
        };
    }

    function getClinicStatus(date = new Date()) {
        try {
            const { dayIndex, minutes } = getCasablancaTime(date);
            if (typeof dayIndex !== 'number' || Number.isNaN(minutes)) {
                return null;
            }

            const todayShifts = CLINIC_SCHEDULE[dayIndex] || [];

            for (let i = 0; i < todayShifts.length; i++) {
                const [openAt, closeAt] = todayShifts[i];
                if (minutes >= openAt && minutes < closeAt) {
                    return {
                        isOpen: true,
                        kind: 'open',
                        time: formatMinutes(closeAt),
                        dayIndex
                    };
                }
            }

            // Check if clinic opens or reopens later today
            for (let i = 0; i < todayShifts.length; i++) {
                const [openAt] = todayShifts[i];
                if (minutes < openAt) {
                    return {
                        isOpen: false,
                        kind: i > 0 ? 'reopensToday' : 'opensToday',
                        time: formatMinutes(openAt),
                        dayIndex
                    };
                }
            }

            // Otherwise find the next day with an open shift
            for (let offset = 1; offset <= 7; offset++) {
                const nextDay = (dayIndex + offset) % 7;
                const shifts = CLINIC_SCHEDULE[nextDay];
                if (shifts && shifts.length > 0) {
                    return {
                        isOpen: false,
                        kind: 'opensNextDay',
                        time: formatMinutes(shifts[0][0]),
                        dayIndex: nextDay
                    };
                }
            }

            return null;
        } catch (error) {
            return null;
        }
    }

    function updateClinicStatusBadges() {
        const badges = document.querySelectorAll('[data-clinic-status]');
        if (!badges.length) return;

        const status = getClinicStatus();
        if (!status) return;

        badges.forEach(badge => {
            const textEl = badge.querySelector('.clinic-status__text') || badge;
            const daysAttr = badge.getAttribute('data-days') || '';
            const days = daysAttr.split('|');

            let template = '';
            if (status.isOpen) {
                template = badge.getAttribute('data-open-until') || badge.getAttribute('data-open-now') || '';
            } else if (status.kind === 'reopensToday') {
                template = badge.getAttribute('data-reopens-at') || badge.getAttribute('data-closed-now') || '';
            } else if (status.kind === 'opensToday') {
                template = badge.getAttribute('data-opens-today-at') || badge.getAttribute('data-closed-now') || '';
            } else {
                template = badge.getAttribute('data-opens-at') || badge.getAttribute('data-closed-now') || '';
            }

            if (!template) return;

            const dayLabel = days[status.dayIndex] || '';
            const message = template
                .replace('{time}', status.time)
                .replace('{day}', dayLabel);

            textEl.textContent = message;
            badge.classList.toggle('clinic-status--open', status.isOpen);
            badge.classList.toggle('clinic-status--closed', !status.isOpen);
            badge.setAttribute('data-status-state', status.isOpen ? 'open' : 'closed');
        });
    }

    function ensureToastElement() {
        if (toastElement) return toastElement;

        toastElement = document.createElement('div');
        toastElement.className = 'site-toast';
        toastElement.setAttribute('role', 'status');
        toastElement.setAttribute('aria-live', 'polite');
        toastElement.setAttribute('aria-atomic', 'true');
        toastElement.innerHTML =
            '<svg class="site-toast__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M4.5 10.5l3.5 3.5 7.5-8"/>' +
            '</svg>' +
            '<span class="site-toast__message"></span>';

        document.body.appendChild(toastElement);
        return toastElement;
    }

    function showToast(message, duration = 2600) {
        if (!message) return;

        const el = ensureToastElement();
        const messageNode = el.querySelector('.site-toast__message');
        if (messageNode) {
            messageNode.textContent = message;
        }

        if (toastTimer) {
            window.clearTimeout(toastTimer);
            toastTimer = null;
        }

        el.classList.add('site-toast--visible');

        toastTimer = window.setTimeout(() => {
            el.classList.remove('site-toast--visible');
            toastTimer = null;
        }, duration);
    }

    function copyText(text, successMessage) {
        if (!text) return Promise.resolve(false);

        const defaultLabel =
            (document.body && document.body.getAttribute('data-copied-label')) ||
            'Copied to clipboard';
        const message = successMessage || defaultLabel;

        const finish = (ok) => {
            if (ok) showToast(message);
            return ok;
        };

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            return navigator.clipboard.writeText(text)
                .then(() => finish(true))
                .catch(() => finish(fallbackCopyText(text)));
        }

        return Promise.resolve(finish(fallbackCopyText(text)));
    }

    function fallbackCopyText(text) {
        try {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            textarea.style.pointerEvents = 'none';
            document.body.appendChild(textarea);
            textarea.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(textarea);
            return ok;
        } catch (error) {
            return false;
        }
    }

    function setupScrollHeader() {
        const header = document.querySelector('.header');
        if (!header) return;

        const syncHeaderState = () => {
            header.classList.toggle('header--scrolled', window.scrollY > 12);
        };

        syncHeaderState();
        window.addEventListener('scroll', syncHeaderState, { passive: true });
    }

    function setupMobileNavigation() {
        const mobileMenuButton = document.querySelector('.header__mobile-menu');
        const nav = document.querySelector('.nav');
        if (!mobileMenuButton || !nav) return;

        const backdrop = document.createElement('div');
        backdrop.className = 'nav-backdrop';
        backdrop.setAttribute('aria-hidden', 'true');
        document.body.appendChild(backdrop);

        const isOpen = () => nav.classList.contains('nav--open');

        const openNav = () => {
            mobileMenuButton.setAttribute('aria-expanded', 'true');
            nav.classList.add('nav--open');
            backdrop.classList.add('nav-backdrop--visible');
            document.body.classList.add('nav-scroll-lock');
        };

        const closeNav = (options = {}) => {
            if (!isOpen()) return;
            mobileMenuButton.setAttribute('aria-expanded', 'false');
            nav.classList.remove('nav--open');
            backdrop.classList.remove('nav-backdrop--visible');
            document.body.classList.remove('nav-scroll-lock');

            const langToggle = nav.querySelector('.language-switcher__toggle');
            const langMenu = nav.querySelector('.language-switcher__menu');
            if (langToggle && langMenu) {
                langToggle.setAttribute('aria-expanded', 'false');
                langMenu.classList.remove('show');
            }

            if (options.returnFocus) {
                mobileMenuButton.focus();
            }
        };

        mobileMenuButton.addEventListener('click', (event) => {
            event.stopPropagation();
            if (isOpen()) {
                closeNav();
            } else {
                openNav();
            }
        });

        backdrop.addEventListener('click', () => closeNav());

        document.addEventListener('click', (event) => {
            if (!isOpen()) return;
            if (!event.target.closest('.header__mobile-menu') && !event.target.closest('.nav')) {
                closeNav();
            }
        });

        nav.addEventListener('click', (event) => {
            const navLink = event.target.closest('a.nav__link');
            if (navLink && isOpen()) {
                closeNav();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && isOpen()) {
                closeNav({ returnFocus: true });
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768 && isOpen()) {
                closeNav();
            }
        }, { passive: true });
    }

    function highlightInfoBandTodayHours() {
        if (typeof document.querySelectorAll !== 'function') return;
        const rows = document.querySelectorAll('[data-info-band-hours] .info-band__hours-row[data-days]');
        if (!rows.length) return;

        let todayIndex = null;
        try {
            const { dayIndex } = getCasablancaTime(new Date());
            if (typeof dayIndex === 'number') todayIndex = dayIndex;
        } catch (error) {
            return;
        }
        if (todayIndex === null) return;

        rows.forEach(row => {
            const days = (row.getAttribute('data-days') || '')
                .split(',')
                .map(value => parseInt(value.trim(), 10));
            const isToday = days.includes(todayIndex);

            row.classList.toggle('info-band__hours-row--today', isToday);
            const dot = row.querySelector('.info-band__today-dot');
            if (dot) {
                dot.hidden = !isToday;
            }
        });
    }

    const CHECKMARK_SVG_PATHS = '<path d="M4.5 10.5l3.5 3.5 7.5-8"/>';

    function flashCopiedButton(trigger) {
        if (!trigger || !trigger.classList) return;

        const svg = trigger.querySelector('svg');
        const label = trigger.querySelector('.copy-btn__label');
        const origLabel = trigger.getAttribute('data-copy-label');
        const copiedLabel = trigger.getAttribute('data-copied-label');

        if (svg && !svg._fcOrigMarkup) {
            svg._fcOrigMarkup = svg.innerHTML;
        }

        trigger.classList.add('copy-btn--copied');
        if (svg) svg.innerHTML = CHECKMARK_SVG_PATHS;
        if (label && copiedLabel) label.textContent = copiedLabel;

        if (trigger._fcCopyResetTimer) {
            window.clearTimeout(trigger._fcCopyResetTimer);
        }

        trigger._fcCopyResetTimer = window.setTimeout(() => {
            trigger.classList.remove('copy-btn--copied');
            if (svg && svg._fcOrigMarkup) svg.innerHTML = svg._fcOrigMarkup;
            if (label && origLabel) label.textContent = origLabel;
            trigger._fcCopyResetTimer = null;
        }, 1500);
    }

    function setupCopyButtons() {
        document.addEventListener('click', (event) => {
            const trigger = event.target.closest('[data-copy]');
            if (!trigger) return;

            event.preventDefault();
            const value = trigger.getAttribute('data-copy');
            const message = trigger.getAttribute('data-copy-message') || '';
            copyText(value, message).then((ok) => {
                if (ok) flashCopiedButton(trigger);
            });
        });
    }

    function setupScrollReveal() {
        const targets = document.querySelectorAll('[data-reveal], .reveal');
        if (!targets.length) return;

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || typeof IntersectionObserver === 'undefined') {
            targets.forEach(el => el.classList.add('reveal--visible'));
            return;
        }

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal--visible');
                    obs.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -32px 0px'
        });

        targets.forEach(el => observer.observe(el));
    }

    function setupSmoothAnchors() {
        const anchorLinks = document.querySelectorAll('a[href^="#"]');
        anchorLinks.forEach(link => {
            link.addEventListener('click', function (event) {
                // Article contents use native fragment navigation for shareable URLs,
                // keyboard focus, and IDs that cannot be used as CSS selectors.
                if (this.classList.contains('skip-link') || this.closest('.publication-wrap')) return;
                const href = this.getAttribute('href');
                if (href && href !== '#') {
                    const target = document.querySelector(href);
                    if (target) {
                        event.preventDefault();
                        const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                        target.scrollIntoView({
                            behavior: motionOK ? 'smooth' : 'auto',
                            block: 'start'
                        });
                    }
                }
            });
        });
    }

    function setupHeroHoursPill() {
        const widgets = document.querySelectorAll('[data-hero-hours]');
        if (!widgets.length) return;

        const hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)');

        widgets.forEach(widget => {
            const trigger = widget.querySelector('.hero-hours__trigger');
            const panel = widget.querySelector('.hero-hours__panel');
            if (!trigger || !panel) return;

            let isPinned = false;
            let isHovered = false;

            function sync() {
                const isOpen = isPinned || isHovered;
                widget.classList.toggle('hero-hours--open', isOpen);
                trigger.setAttribute('aria-expanded', String(isOpen));
                panel.setAttribute('aria-hidden', String(!isOpen));
            }

            trigger.addEventListener('click', () => {
                if (hoverMedia.matches && isHovered && !isPinned) {
                    isPinned = true;
                } else {
                    isPinned = !isPinned;
                    if (!isPinned) isHovered = false;
                }
                sync();
            });

            widget.addEventListener('mouseenter', () => {
                if (!hoverMedia.matches) return;
                isHovered = true;
                sync();
            });

            widget.addEventListener('mouseleave', () => {
                if (!hoverMedia.matches) return;
                isHovered = false;
                sync();
            });

            widget.addEventListener('keydown', (event) => {
                if (event.key === 'Escape' && (isPinned || isHovered)) {
                    isPinned = false;
                    isHovered = false;
                    sync();
                    trigger.focus();
                }
            });

            document.addEventListener('click', (event) => {
                if (isPinned && !widget.contains(event.target)) {
                    isPinned = false;
                    isHovered = false;
                    sync();
                }
            });
        });
    }

    function setupFeaturedArtShowcase() {
        const cards = [...document.querySelectorAll('.featured-card[data-art-card], .pub-card[data-art-card]')];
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

    function setupImageFallbacks() {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            img.addEventListener('error', function () {
                console.warn('Failed to load image:', this.src);
                this.style.display = 'none';

                const parent = this.parentElement;
                if (parent && parent.classList.contains('service-card__icon')) {
                    parent.innerHTML = '<div class="service-card__icon-fallback" aria-hidden="true">✚</div>';
                } else if (parent && parent.classList.contains('team-member__photo')) {
                    parent.innerHTML = '<div class="team-member__photo-fallback" aria-hidden="true">✚</div>';
                }
            });
        });
    }

    // Expose shared UI utilities for page-specific scripts
    window.FamilyClinicUI = {
        showToast,
        copyText,
        getClinicStatus
    };

    document.addEventListener('DOMContentLoaded', () => {
        setupScrollHeader();
        setupMobileNavigation();
        updateClinicStatusBadges();
        highlightInfoBandTodayHours();
        setupHeroHoursPill();
        setupCopyButtons();
        setupScrollReveal();
        setupFeaturedArtShowcase();
        setupSmoothAnchors();
        setupImageFallbacks();

        // Keep live open/closed badge & today marker accurate if tab stays open
        window.setInterval(() => {
            updateClinicStatusBadges();
            highlightInfoBandTodayHours();
        }, 60000);
    });
})();
