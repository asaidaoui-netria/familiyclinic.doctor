(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', () => {
        const filterButtons = Array.from(document.querySelectorAll('[data-service-filter]'));
        const filterStatus = document.querySelector('[data-filter-status]');
        const navLinks = Array.from(document.querySelectorAll('.services-nav__link'));
        const serviceCards = Array.from(document.querySelectorAll('.service-detail'));
        const scrollFadeWraps = Array.from(document.querySelectorAll('[data-scroll-fade]'));

        if (!serviceCards.length) return;

        const totalCount = serviceCards.length;
        let activeFilter = 'all';
        let activeServiceId = '';
        let lockScrollSpyUntil = 0;

        const motionOK = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isRTL = () => document.documentElement.getAttribute('dir') === 'rtl';

        function getScrollOffset() {
            const header = document.querySelector('.header');
            const headerHeight = header ? header.offsetHeight : 76;
            const mobileNav = window.innerWidth <= 900 ? document.querySelector('.services-nav') : null;
            const mobileNavHeight = mobileNav ? mobileNav.offsetHeight : 0;
            return headerHeight + mobileNavHeight + 24;
        }

        function updateScrollFades() {
            const rtl = isRTL();
            scrollFadeWraps.forEach(wrap => {
                const scroller = wrap.firstElementChild;
                if (!scroller) return;
                const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
                if (maxScroll <= 4) {
                    wrap.setAttribute('data-overflow-start', 'false');
                    wrap.setAttribute('data-overflow-end', 'false');
                    return;
                }
                const offset = rtl ? Math.abs(scroller.scrollLeft) : scroller.scrollLeft;
                wrap.setAttribute('data-overflow-start', offset > 6 ? 'true' : 'false');
                wrap.setAttribute('data-overflow-end', offset < maxScroll - 6 ? 'true' : 'false');
            });
        }

        scrollFadeWraps.forEach(wrap => {
            const scroller = wrap.firstElementChild;
            if (!scroller) return;
            scroller.addEventListener('scroll', updateScrollFades, { passive: true });
        });
        window.addEventListener('resize', updateScrollFades, { passive: true });

        function updateStatusText(visibleCount) {
            if (!filterStatus) return;
            const template = filterStatus.getAttribute('data-template') || '{count} / {total}';
            filterStatus.textContent = template
                .replace('{count}', String(visibleCount))
                .replace('{total}', String(totalCount));
        }

        function setActiveNavLink(serviceId, options = {}) {
            if (!serviceId || serviceId === activeServiceId) return;
            activeServiceId = serviceId;

            navLinks.forEach(link => {
                const isMatch = link.getAttribute('href') === `#${serviceId}`;
                link.classList.toggle('services-nav__link--active', isMatch);
                if (isMatch) {
                    link.setAttribute('aria-current', 'location');
                    if (options.scrollStrip && window.innerWidth <= 900) {
                        const strip = link.parentElement;
                        if (strip && strip.scrollWidth > strip.clientWidth) {
                            const linkRect = link.getBoundingClientRect();
                            const stripRect = strip.getBoundingClientRect();
                            const targetScrollLeft =
                                strip.scrollLeft +
                                (linkRect.left - stripRect.left) -
                                (stripRect.width - linkRect.width) / 2;
                            strip.scrollTo({
                                left: targetScrollLeft,
                                behavior: options.instant || !motionOK() ? 'auto' : 'smooth'
                            });
                        }
                    }
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        }

        function applyFilter(category, options = {}) {
            activeFilter = category;
            let visibleCount = 0;
            let firstVisibleId = '';

            filterButtons.forEach(btn => {
                const isSelected = btn.getAttribute('data-service-filter') === category;
                btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
            });

            serviceCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category') || '';
                const matches = category === 'all' || cardCategory === category;

                if (matches) {
                    visibleCount += 1;
                    const isFirstVisible = !firstVisibleId;
                    if (isFirstVisible) firstVisibleId = card.id;
                    const wasHidden = card.hidden;
                    card.hidden = false;
                    card.classList.toggle('service-detail--first', isFirstVisible);
                    if (wasHidden && options.animate !== false && motionOK()) {
                        card.classList.remove('service-detail--entering');
                        void card.offsetWidth;
                        card.classList.add('service-detail--entering');
                    }
                } else {
                    card.hidden = true;
                    card.classList.remove('service-detail--entering', 'service-detail--first');
                }
            });

            navLinks.forEach(link => {
                const linkCategory = link.getAttribute('data-category') || '';
                const matches = category === 'all' || linkCategory === category;
                link.classList.toggle('services-nav__link--dimmed', !matches);
            });

            // Clear stale URL hash when the active hash target is filtered out
            if (window.location.hash && window.history && window.history.replaceState) {
                const hashedId = decodeURIComponent(window.location.hash.slice(1));
                const hashedTarget = hashedId ? document.getElementById(hashedId) : null;
                if (hashedTarget && hashedTarget.hidden) {
                    window.history.replaceState(null, '', window.location.pathname + window.location.search);
                }
            }

            updateStatusText(visibleCount);

            if (firstVisibleId && !options.preserveActive) {
                activeServiceId = '';
                setActiveNavLink(firstVisibleId, { scrollStrip: false });
            }

            window.requestAnimationFrame(updateScrollFades);
        }

        function scrollToService(targetId, options = {}) {
            const target = document.getElementById(targetId);
            if (!target) return;

            if (target.hidden) {
                applyFilter('all', { animate: false, preserveActive: true });
            }

            const useInstant = Boolean(options.instant) || !motionOK();
            const top = target.getBoundingClientRect().top + window.scrollY - getScrollOffset();
            lockScrollSpyUntil = Date.now() + (useInstant ? 120 : 750);
            window.scrollTo({
                top: Math.max(0, top),
                behavior: useInstant ? 'auto' : 'smooth'
            });

            setActiveNavLink(targetId, { scrollStrip: true, instant: useInstant });

            if (options.updateHash && window.history && window.history.replaceState) {
                window.history.replaceState(null, '', `#${targetId}`);
            }
        }

        // Category filter buttons
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.getAttribute('data-service-filter') || 'all';
                if (category === activeFilter) return;
                applyFilter(category, { animate: true });
            });
        });

        // Sidebar / strip navigation links (capture phase so we override script.js generic anchor scroll)
        navLinks.forEach(link => {
            link.addEventListener('click', (event) => {
                const href = link.getAttribute('href');
                if (!href || !href.startsWith('#')) return;
                const targetId = href.slice(1);
                if (!document.getElementById(targetId)) return;

                event.preventDefault();
                event.stopImmediatePropagation();
                scrollToService(targetId, { updateHash: true });
            }, true);
        });

        // Scroll-spy using rAF-throttled scroll position across visible cards
        let ticking = false;
        function updateScrollSpy() {
            ticking = false;
            if (Date.now() < lockScrollSpyUntil) return;
            const visibleCards = serviceCards.filter(card => !card.hidden);
            if (!visibleCards.length) return;

            const scrollY = window.scrollY || window.pageYOffset || 0;
            const vh = window.innerHeight || document.documentElement.clientHeight || 800;
            const docHeight = document.documentElement ? document.documentElement.scrollHeight : 0;
            const nearBottom = docHeight > 0 && scrollY + vh >= docHeight - 40;

            let current = visibleCards[0];
            if (nearBottom) {
                current = visibleCards[visibleCards.length - 1];
            } else {
                const probeY = getScrollOffset() + 36;
                for (let i = 0; i < visibleCards.length; i++) {
                    const rect = visibleCards[i].getBoundingClientRect();
                    if (rect.top <= probeY) {
                        current = visibleCards[i];
                    } else {
                        break;
                    }
                }
            }

            if (current && current.id) {
                setActiveNavLink(current.id, { scrollStrip: true });
            }
        }

        const unlockScrollSpy = () => {
            lockScrollSpyUntil = 0;
        };
        window.addEventListener('wheel', unlockScrollSpy, { passive: true });
        window.addEventListener('touchstart', unlockScrollSpy, { passive: true });

        window.addEventListener('scroll', () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(updateScrollSpy);
            }
        }, { passive: true });

        // Handle initial URL hash crisply without a delayed double-scroll jolt
        const initialHash = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : '';
        if (initialHash && document.getElementById(initialHash)) {
            setActiveNavLink(initialHash, { scrollStrip: true, instant: true });
            window.requestAnimationFrame(() => {
                scrollToService(initialHash, { updateHash: false, instant: true });
            });
        } else {
            updateScrollSpy();
        }

        updateScrollFades();
    });
})();
