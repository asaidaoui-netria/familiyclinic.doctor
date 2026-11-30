(function () {
    'use strict';

    const WEEKDAY_INDEX = {
        Sun: 0,
        Mon: 1,
        Tue: 2,
        Wed: 3,
        Thu: 4,
        Fri: 5,
        Sat: 6
    };

    function getCasablancaWeekday(date = new Date()) {
        try {
            const formatter = new Intl.DateTimeFormat('en-US', {
                timeZone: 'Africa/Casablanca',
                weekday: 'short'
            });
            const dayName = formatter.format(date);
            return typeof WEEKDAY_INDEX[dayName] === 'number' ? WEEKDAY_INDEX[dayName] : null;
        } catch (error) {
            return null;
        }
    }

    function highlightTodayHours() {
        const todayIndex = getCasablancaWeekday();
        if (todayIndex === null) return;

        const rows = document.querySelectorAll('[data-clinic-hours] .contact-details__day[data-days]');
        rows.forEach(row => {
            const days = (row.getAttribute('data-days') || '')
                .split(',')
                .map(value => parseInt(value.trim(), 10));
            const isToday = days.includes(todayIndex);

            row.classList.toggle('contact-details__day--today', isToday);
            const badge = row.querySelector('.contact-details__today-badge');
            if (badge) {
                badge.hidden = !isToday;
            }
        });
    }

    function initFAQ() {
        const faqItems = Array.from(document.querySelectorAll('.faq-item'));
        if (!faqItems.length) return;

        function setItemState(item, expanded) {
            const question = item.querySelector('.faq-item__question');
            const answer = item.querySelector('.faq-item__answer');
            if (!question || !answer) return;

            question.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            answer.classList.toggle('active', expanded);
            item.classList.toggle('faq-item--open', expanded);
        }

        faqItems.forEach(item => {
            const question = item.querySelector('.faq-item__question');
            if (!question) return;

            question.addEventListener('click', () => {
                const isExpanded = question.getAttribute('aria-expanded') === 'true';

                faqItems.forEach(other => {
                    if (other !== item) {
                        setItemState(other, false);
                    }
                });

                setItemState(item, !isExpanded);
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        highlightTodayHours();
        initFAQ();
    });
})();
