(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', () => {
        const filterButtons = Array.from(document.querySelectorAll('[data-service-filter]'));
        const filterStatus = document.querySelector('[data-filter-status]');
        const navLinks = Array.from(document.querySelectorAll('.services-nav__link'));
        const serviceCards = Array.from(document.querySelectorAll('.service-detail'));

        if (!serviceCards.length) return;

        const totalCount = serviceCards.length;
        let activeFilter = 'all';
        let activeServiceId = '';
        let lockScrollSpyUntil = 0;

        const motionOK = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function getScrollOffset() {
            const header = document.querySelector('.header');
            const headerHeight = header ? header.offsetHeight : 76;
            const mobileNav = window.innerWidth <= 900 ? document.querySelector('.services-nav') : null;
            const mobileNavHeight = mobileNav ? mobileNav.offsetHeight : 0;
            return headerHeight + mobileNavHeight + 24;
        }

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
                                behavior: motionOK() ? 'smooth' : 'auto'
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

            updateStatusText(visibleCount);

            if (firstVisibleId && !options.preserveActive) {
                activeServiceId = '';
                setActiveNavLink(firstVisibleId, { scrollStrip: false });
            }
        }

        function scrollToService(targetId, options = {}) {
            const target = document.getElementById(targetId);
            if (!target) return;

            if (target.hidden) {
                applyFilter('all', { animate: false, preserveActive: true });
            }

            const top = target.getBoundingClientRect().top + window.scrollY - getScrollOffset();
            lockScrollSpyUntil = Date.now() + (motionOK() ? 750 : 120);
            window.scrollTo({
                top: Math.max(0, top),
                behavior: motionOK() ? 'smooth' : 'auto'
            });

            setActiveNavLink(targetId, { scrollStrip: true });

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

        // Sidebar / pill-strip navigation links (capture phase so we override script.js generic anchor scroll)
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

            const probeY = getScrollOffset() + 36;
            let current = visibleCards[0];

            for (let i = 0; i < visibleCards.length; i++) {
                const rect = visibleCards[i].getBoundingClientRect();
                if (rect.top <= probeY) {
                    current = visibleCards[i];
                } else {
                    break;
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

        // Handle initial URL hash cleanly
        const initialHash = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : '';
        if (initialHash && document.getElementById(initialHash)) {
            setActiveNavLink(initialHash, { scrollStrip: true });
            window.setTimeout(() => {
                scrollToService(initialHash, { updateHash: false });
            }, 80);
        } else {
            updateScrollSpy();
        }
    });
})();
