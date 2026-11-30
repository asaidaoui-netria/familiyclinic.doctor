(function () {
    'use strict';

    const root = document.querySelector('[data-hero-courtyard]');
    if (!root) return;

    const catEl = document.getElementById('hc-cat');
    const catFlip = document.getElementById('hc-cat-flip');
    const catPeek = document.getElementById('hc-cat-peek');
    const rightBush = document.getElementById('hc-right-bush');
    const leftBush = document.getElementById('hc-left-bush');
    const bird1El = document.getElementById('hc-bird-1');
    const bird2El = document.getElementById('hc-bird-2');
    const birdShadow = document.getElementById('hc-bird-shadow');

    if (!catEl || !catFlip || !bird1El) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
    const randBetween = (min, max) => min + Math.random() * (max - min);

    function shouldAnimate() {
        return !reducedMotionQuery.matches && isHeroVisible && isTabVisible;
    }

    // Sync courtyard atmosphere gently to Casablanca clinic local time
    function syncCourtyardLight() {
        try {
            const formatter = new Intl.DateTimeFormat('en-US', {
                timeZone: 'Africa/Casablanca',
                hour: '2-digit',
                hourCycle: 'h23'
            });
            const hour = parseInt(formatter.format(new Date()), 10);
            if (Number.isNaN(hour)) return;
            if (hour >= 7 && hour < 12) {
                root.setAttribute('data-light', 'morning');
            } else if (hour >= 16 || hour < 7) {
                root.setAttribute('data-light', 'golden');
            } else {
                root.setAttribute('data-light', 'afternoon');
            }
        } catch (error) {
            root.setAttribute('data-light', 'afternoon');
        }
    }

    function triggerRustle(bushEl) {
        if (!bushEl || !shouldAnimate()) return;
        bushEl.classList.remove('hc-bush--rustling');
        void bushEl.getBoundingClientRect();
        bushEl.classList.add('hc-bush--rustling');
    }

    // =========================================================================
    // SINGLE-ANIMAL COURTYARD DIRECTOR
    // Guarantees at most ONE animal is on screen at any time, separated by long,
    // peaceful stretches of sunlit courtyard stillness.
    // =========================================================================
    let directorEpoch = 0;
    let catX = 740;
    let catY = 456;
    let catFacing = 1;
    let perchIndex = 0;
    let lastAnimal = null;
    let catVisitCount = 0;
    const activeRafs = new Set();
    const activeTimers = new Set();

    function stopAllActivity() {
        directorEpoch++;
        activeRafs.forEach((id) => cancelAnimationFrame(id));
        activeRafs.clear();
        activeTimers.forEach((id) => window.clearTimeout(id));
        activeTimers.clear();
        if (catPeek) catPeek.classList.remove('is-peeking');
        if (birdShadow) birdShadow.style.opacity = '0';
    }

    function schedule(delayMs, myEpoch, fn) {
        const id = window.setTimeout(() => {
            activeTimers.delete(id);
            if (myEpoch !== directorEpoch || !shouldAnimate()) return;
            fn();
        }, delayMs);
        activeTimers.add(id);
    }

    function setCatTransform(x, y, facing, opacity = 1, scaleOverride = null) {
        catX = x;
        catY = y;
        if (facing !== undefined) catFacing = facing;
        const depthScale = scaleOverride !== null
            ? scaleOverride
            : 0.76 + ((y - 380) / 240) * 0.32;
        catEl.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${depthScale.toFixed(3)})`);
        catEl.style.opacity = String(opacity);
        catFlip.setAttribute('transform', `scale(${catFacing}, 1)`);
    }

    function setCatPose(pose) {
        catEl.setAttribute('data-pose', pose);
    }

    function setBirdTransform(el, x, y, facing, scale = 0.92, rotDeg = 0, opacity = 1) {
        const flip = el.querySelector('.hc-bird-flip');
        el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${scale.toFixed(3)})`);
        if (flip) flip.setAttribute('transform', `scale(${facing}, 1)`);
        el.style.opacity = String(opacity);
    }

    function hideAllCreatures() {
        catEl.style.opacity = '0';
        bird1El.style.opacity = '0';
        if (bird2El) bird2El.style.opacity = '0';
        if (birdShadow) birdShadow.style.opacity = '0';
        if (catPeek) catPeek.classList.remove('is-peeking');
    }

    function setStaticCozyScene() {
        // Reduced-motion / paused scene: one serene sleeping cat on the sunlit step
        hideAllCreatures();
        setCatPose('sleep');
        setCatTransform(1054, 398, -1, 1, 0.84);
    }

    // -------------------------------------------------------------------------
    // Cat Cameos (unhurried, cozy, always exits cleanly before next visitor)
    // -------------------------------------------------------------------------
    function walkCatTo(tx, ty, durationMs, myEpoch, onDone) {
        const sx = catX;
        const sy = catY;
        const dir = tx >= sx ? 1 : -1;
        setCatPose('walk');
        setCatTransform(sx, sy, dir, 1);

        const start = performance.now();
        function frame(now) {
            if (myEpoch !== directorEpoch || !shouldAnimate()) return;
            const raw = Math.min(1, (now - start) / durationMs);
            const t = easeInOutSine(raw);
            setCatTransform(sx + (tx - sx) * t, sy + (ty - sy) * t, dir, 1);
            if (raw < 1) {
                const id = requestAnimationFrame(frame);
                activeRafs.add(id);
            } else if (onDone) {
                onDone();
            }
        }
        const id = requestAnimationFrame(frame);
        activeRafs.add(id);
    }

    function runCatBushCameo(myEpoch, onComplete) {
        hideAllCreatures();
        triggerRustle(leftBush);
        setCatTransform(752, 472, 1, 1);

        walkCatTo(990, 496, 5200, myEpoch, () => {
            setCatPose('sit');
            schedule(randBetween(2200, 3400), myEpoch, () => {
                walkCatTo(1206, 505, 4200, myEpoch, () => {
                    triggerRustle(rightBush);
                    setCatTransform(1224, 506, 1, 0);

                    schedule(randBetween(2000, 3200), myEpoch, () => {
                        if (catPeek) catPeek.classList.add('is-peeking');
                        schedule(randBetween(3600, 5000), myEpoch, () => {
                            if (catPeek) catPeek.classList.remove('is-peeking');
                            schedule(1400, myEpoch, () => {
                                triggerRustle(rightBush);
                                hideAllCreatures();
                                onComplete();
                            });
                        });
                    });
                });
            });
        });
    }

    function runCatNapCameo(myEpoch, onComplete) {
        hideAllCreatures();
        triggerRustle(rightBush);
        setCatTransform(1176, 488, -1, 1);

        walkCatTo(1054, 398, 4400, myEpoch, () => {
            setCatPose('groom');
            setCatTransform(1054, 398, -1, 1, 0.84);

            schedule(2800, myEpoch, () => {
                setCatPose('sleep');
                setCatTransform(1054, 398, -1, 1, 0.84);

                schedule(randBetween(12000, 16500), myEpoch, () => {
                    setCatPose('stretch');
                    schedule(2600, myEpoch, () => {
                        walkCatTo(742, 444, 5800, myEpoch, () => {
                            triggerRustle(leftBush);
                            hideAllCreatures();
                            onComplete();
                        });
                    });
                });
            });
        });
    }

    // -------------------------------------------------------------------------
    // Single Songbird Cameo (4 authentic perches, never paired or crowded)
    // -------------------------------------------------------------------------
    const PERCHES = [
        {
            x: 834, y: 184, facing: 1, scale: 0.96,
            enterFrom: { x: 640, y: -30 },
            exitTo: { x: 1475, y: 58 },
            hops: [],
            shadowY: null
        },
        {
            x: 940, y: 395, facing: 1, scale: 0.88,
            enterFrom: { x: 1475, y: 128 },
            exitTo: { x: 740, y: -30 },
            hops: [18, 12],
            shadowY: 399
        },
        {
            x: 682, y: 147, facing: 1, scale: 0.94,
            enterFrom: { x: 1465, y: 54 },
            exitTo: { x: 560, y: -28 },
            hops: [],
            shadowY: null
        },
        {
            x: 1144, y: 318, facing: -1, scale: 0.9,
            enterFrom: { x: 760, y: -28 },
            exitTo: { x: 1475, y: 112 },
            hops: [16],
            shadowY: 322
        }
    ];

    function flyBirdArc(el, p0, p1, p2, durationMs, scale, shadowY, myEpoch, onDone) {
        el.setAttribute('data-state', 'fly');
        const facing = p2.x >= p0.x ? 1 : -1;
        const start = performance.now();

        function frame(now) {
            if (myEpoch !== directorEpoch || !shouldAnimate()) return;
            const raw = Math.min(1, (now - start) / durationMs);
            const t = easeOutCubic(raw);
            const omt = 1 - t;
            const x = omt * omt * p0.x + 2 * omt * t * p1.x + t * t * p2.x;
            const y = omt * omt * p0.y + 2 * omt * t * p1.y + t * t * p2.y;
            const pitch = (1 - t) * (p2.y > p0.y ? 10 : -11) * facing;
            const fadeIn = Math.min(1, raw * 6);
            const isLeaving = p2.x < -10 || p2.x > 1450 || p2.y < -10;
            const fadeOut = isLeaving ? Math.min(1, (1 - raw) * 5) : 1;

            el.classList.toggle('hc-bird--gliding', raw > 0.34 && raw < 0.64);
            setBirdTransform(el, x, y, facing, scale, pitch, Math.min(fadeIn, fadeOut));

            if (birdShadow && shadowY !== null) {
                const dist = Math.max(0, shadowY - y);
                const shadowAlpha = Math.max(0, 1 - dist / 95) * 0.8;
                const shadowScale = 0.55 + shadowAlpha * 0.5;
                birdShadow.setAttribute('transform', `translate(${x.toFixed(1)}, ${shadowY.toFixed(1)}) scale(${shadowScale.toFixed(2)})`);
                birdShadow.style.opacity = shadowAlpha.toFixed(2);
            }

            if (raw < 1) {
                const id = requestAnimationFrame(frame);
                activeRafs.add(id);
            } else {
                el.classList.remove('hc-bird--gliding');
                if (onDone) onDone();
            }
        }
        const id = requestAnimationFrame(frame);
        activeRafs.add(id);
    }

    function runBirdHops(el, startX, y, hops, facing, scale, shadowY, myEpoch, onDone) {
        if (!hops.length) {
            onDone(startX);
            return;
        }
        let idx = 0;
        let curX = startX;

        function nextHop() {
            if (idx >= hops.length) {
                onDone(curX);
                return;
            }
            const dx = hops[idx++];
            const dir = dx >= 0 ? 1 : -1;
            const x0 = curX;
            const start = performance.now();
            const dur = 380;

            function frame(now) {
                if (myEpoch !== directorEpoch || !shouldAnimate()) return;
                const t = Math.min(1, (now - start) / dur);
                const x = x0 + dx * t;
                const arcY = y - Math.sin(t * Math.PI) * 9;
                setBirdTransform(el, x, arcY, dir, scale, 0, 1);
                if (birdShadow && shadowY !== null) {
                    birdShadow.setAttribute('transform', `translate(${x.toFixed(1)}, ${shadowY.toFixed(1)}) scale(${(1 - Math.sin(t * Math.PI) * 0.25).toFixed(2)})`);
                    birdShadow.style.opacity = '0.78';
                }
                if (t < 1) {
                    const id = requestAnimationFrame(frame);
                    activeRafs.add(id);
                } else {
                    curX = x0 + dx;
                    setBirdTransform(el, curX, y, dir, scale, 0, 1);
                    schedule(randBetween(1400, 2400), myEpoch, nextHop);
                }
            }
            const id = requestAnimationFrame(frame);
            activeRafs.add(id);
        }

        schedule(randBetween(1800, 2600), myEpoch, nextHop);
    }

    function runBirdCameo(myEpoch, onComplete) {
        hideAllCreatures();
        // Alternate subtly between sparrow and olive-gold finch, strictly one at a time
        const useAltBird = bird2El && Math.random() > 0.65;
        const activeBird = useAltBird ? bird2El : bird1El;
        const perch = PERCHES[perchIndex % PERCHES.length];
        perchIndex++;

        const ctrlIn = {
            x: (perch.enterFrom.x + perch.x) * 0.5,
            y: Math.min(perch.enterFrom.y, perch.y) + 92
        };

        flyBirdArc(activeBird, perch.enterFrom, ctrlIn, { x: perch.x, y: perch.y }, 2250, perch.scale, perch.shadowY, myEpoch, () => {
            activeBird.setAttribute('data-state', 'perch');
            setBirdTransform(activeBird, perch.x, perch.y, perch.facing, perch.scale, 0, 1);

            runBirdHops(activeBird, perch.x, perch.y, perch.hops, perch.facing, perch.scale, perch.shadowY, myEpoch, (finalX) => {
                schedule(randBetween(4500, 7200), myEpoch, () => {
                    const ctrlOut = {
                        x: (finalX + perch.exitTo.x) * 0.5,
                        y: Math.min(perch.y, perch.exitTo.y) - 48
                    };
                    flyBirdArc(activeBird, { x: finalX, y: perch.y }, ctrlOut, perch.exitTo, 2100, perch.scale, perch.shadowY, myEpoch, () => {
                        hideAllCreatures();
                        onComplete();
                    });
                });
            });
        });
    }

    // -------------------------------------------------------------------------
    // Calm Turn-Taking Loop (1 visitor -> long quiet pause -> next visitor)
    // -------------------------------------------------------------------------
    function queueNextVisitor(myEpoch, initialDelay = false) {
        const quietDelay = initialDelay
            ? randBetween(4200, 6200)
            : randBetween(16000, 26000);

        schedule(quietDelay, myEpoch, () => {
            // Favor alternating gently so both birds and the cat feel rare and special
            let chooseBird;
            if (lastAnimal === 'bird') {
                chooseBird = Math.random() < 0.35;
            } else if (lastAnimal === 'cat') {
                chooseBird = Math.random() < 0.72;
            } else {
                chooseBird = Math.random() < 0.55;
            }

            if (chooseBird) {
                lastAnimal = 'bird';
                runBirdCameo(myEpoch, () => queueNextVisitor(myEpoch, false));
            } else {
                lastAnimal = 'cat';
                const cameo = catVisitCount % 2 === 0 ? runCatBushCameo : runCatNapCameo;
                catVisitCount++;
                cameo(myEpoch, () => queueNextVisitor(myEpoch, false));
            }
        });
    }

    function refreshAll() {
        stopAllActivity();
        if (shouldAnimate()) {
            const myEpoch = directorEpoch;
            hideAllCreatures();
            queueNextVisitor(myEpoch, true);
        } else {
            setStaticCozyScene();
        }
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            const visible = entry.isIntersecting;
            if (visible !== isHeroVisible) {
                isHeroVisible = visible;
                refreshAll();
            }
        }, { threshold: 0.05 });
        observer.observe(root);
    }

    document.addEventListener('visibilitychange', () => {
        isTabVisible = !document.hidden;
        refreshAll();
    });

    if (typeof reducedMotionQuery.addEventListener === 'function') {
        reducedMotionQuery.addEventListener('change', refreshAll);
    }

    syncCourtyardLight();
    refreshAll();
})();
