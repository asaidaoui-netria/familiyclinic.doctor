(function () {
    'use strict';

    const container = document.querySelector('[data-hero-art]');
    if (!container) return;

    const canvas = container.querySelector('[data-hero-canvas]');
    const fallbackImg = container.querySelector('.hero-art__fallback');
    const imgSrc = container.getAttribute('data-art-src');
    if (!canvas || !imgSrc) return;

    const WIND_STRENGTH = 0.7;
    const SHIMMER_STRENGTH = 0.7;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;
    let rafId = null;

    // Subtle Casablanca time-of-day warmth (morning -> warm afternoon -> golden hour)
    function getCasablancaWarmth() {
        try {
            const formatter = new Intl.DateTimeFormat('en-US', {
                timeZone: 'Africa/Casablanca',
                hour: '2-digit',
                hourCycle: 'h23'
            });
            const hour = parseInt(formatter.format(new Date()), 10);
            if (Number.isNaN(hour)) return 0.52;
            if (hour >= 7 && hour < 12) return 0.18;
            if (hour >= 16 || hour < 7) return 0.92;
            return 0.52;
        } catch (error) {
            return 0.52;
        }
    }

    const timeWarmth = getCasablancaWarmth();

    // =========================================================================
    // WEBGL APOTHECARY COPPERPLATE ETCHING + FOLIAGE WIND + LIGHT SHIMMER
    // =========================================================================
    const VERT_SRC = `
        attribute vec2 aPos;
        varying vec2 vUv;
        void main() {
            vUv = aPos * 0.5 + 0.5;
            gl_Position = vec4(aPos, 0.0, 1.0);
        }
    `;

    const FRAG_SRC = `
        precision highp float;
        varying vec2 vUv;

        uniform sampler2D uTex;
        uniform vec2 uCssSize;
        uniform vec2 uTexSize;
        uniform float uTime;
        uniform float uWind;
        uniform float uShimmer;
        uniform float uWarmth;
        uniform float uRtl;
        uniform float uCompact;
        uniform float uTextBottom;
        uniform float uReduced;

        const vec3 PAPER_LINEN = vec3(0.9608, 0.9529, 0.9255); // #F5F3EC
        const vec3 FOREST_INK  = vec3(0.110, 0.220, 0.165);    // #1C382A

        float hash21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
        }

        float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = hash21(i);
            float b = hash21(i + vec2(1.0, 0.0));
            float c = hash21(i + vec2(0.0, 1.0));
            float d = hash21(i + vec2(1.0, 1.0));
            return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbm(vec2 p) {
            float v = 0.0;
            float amp = 0.5;
            mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
            for (int i = 0; i < 4; i++) {
                v += amp * noise(p);
                p = rot * p * 2.03 + vec2(11.7, 5.3);
                amp *= 0.5;
            }
            return v;
        }

        float luma(vec3 c) {
            return dot(c, vec3(0.299, 0.587, 0.114));
        }

        // Color-keyed + region-aware foliage mask: sways palms, yucca blades,
        // weeping blossoms, and shrubs while keeping architecture rigid.
        float getFoliageMask(vec2 puv, vec3 col) {
            float greenDom = col.g - max(col.r * 0.90, col.b * 0.96);
            float greenMask = smoothstep(0.012, 0.095, greenDom);

            float darkLeaf = smoothstep(0.32, 0.08, luma(col))
                           * smoothstep(-0.01, 0.04, col.g - col.r * 0.88)
                           * smoothstep(0.64, 0.76, puv.x)
                           * smoothstep(0.92, 0.05, puv.y);

            vec2 treeD = (puv - vec2(0.265, 0.255)) / vec2(0.145, 0.225);
            float treeZone = smoothstep(1.15, 0.35, dot(treeD, treeD));
            float treeTex = smoothstep(0.35, 0.85, luma(col)) * treeZone;
            treeTex *= smoothstep(0.135, 0.18, puv.x);

            float redDom = col.r - max(col.g * 1.15, col.b * 1.15);
            vec2 gerD = (puv - vec2(0.76, 0.65)) / vec2(0.14, 0.12);
            float geraniumZone = smoothstep(1.1, 0.2, dot(gerD, gerD));
            float geraniumMask = smoothstep(0.08, 0.22, redDom) * geraniumZone;

            vec2 shrubD = (puv - vec2(0.24, 0.55)) / vec2(0.13, 0.11);
            float shrubMask = smoothstep(1.1, 0.3, dot(shrubD, shrubD))
                            * (greenMask + smoothstep(0.08, 0.22, redDom) * 0.7);

            float doorProtect = 1.0 - (
                smoothstep(0.45, 0.48, puv.x) * (1.0 - smoothstep(0.61, 0.64, puv.x)) *
                smoothstep(0.21, 0.25, puv.y) * (1.0 - smoothstep(0.51, 0.55, puv.y))
            );

            float mask = clamp(max(max(greenMask, darkLeaf * 0.85), max(treeTex * 0.92, max(geraniumMask, shrubMask))), 0.0, 1.0);
            return mask * doorProtect;
        }

        vec2 applyWindUv(vec2 puv) {
            if (uReduced > 0.5 || uWind <= 0.001) return puv;

            vec3 baseCol = texture2D(uTex, puv).rgb;
            float mask = getFoliageMask(puv, baseCol);
            if (mask <= 0.002) return puv;

            float gust = 0.58 + 0.42 * sin(uTime * 0.42 + puv.x * 2.4 - puv.y * 1.1);
            float slowWave = sin(uTime * 1.15 + puv.x * 8.5 + puv.y * 4.5);
            float fineFlutter = sin(uTime * 2.85 + puv.x * 26.0 - puv.y * 19.0) * 0.32;
            float eddy = (noise(puv * 11.0 + vec2(uTime * 0.48, -uTime * 0.22)) - 0.5) * 0.9;

            float tipBoost = 1.0 + 0.45 * smoothstep(0.65, 0.96, puv.x) + 0.35 * smoothstep(0.48, 0.12, puv.y);

            vec2 disp = vec2(
                (slowWave * 0.72 + fineFlutter + eddy * 0.55) * 0.0046,
                (cos(uTime * 1.05 + puv.x * 7.0 + puv.y * 5.0) * 0.45 + eddy * 0.35) * 0.0028
            ) * mask * gust * tipBoost * uWind;

            vec2 warped = clamp(puv + disp, vec2(0.002), vec2(0.998));
            float destMask = getFoliageMask(warped, texture2D(uTex, warped).rgb);
            return mix(puv, warped, mix(0.45, 1.0, destMask));
        }

        vec3 kuwahara(vec2 uv, vec2 texel, float radius) {
            vec3 m0 = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0), m3 = vec3(0.0);
            vec3 s0 = vec3(0.0), s1 = vec3(0.0), s2 = vec3(0.0), s3 = vec3(0.0);

            for (int j = 0; j <= 2; j++) {
                for (int i = 0; i <= 2; i++) {
                    vec2 off = vec2(float(i), float(j)) * texel * radius;
                    vec3 c0 = texture2D(uTex, clamp(uv + vec2(-off.x, -off.y), 0.001, 0.999)).rgb;
                    vec3 c1 = texture2D(uTex, clamp(uv + vec2( off.x, -off.y), 0.001, 0.999)).rgb;
                    vec3 c2 = texture2D(uTex, clamp(uv + vec2(-off.x,  off.y), 0.001, 0.999)).rgb;
                    vec3 c3 = texture2D(uTex, clamp(uv + vec2( off.x,  off.y), 0.001, 0.999)).rgb;

                    m0 += c0; s0 += c0 * c0;
                    m1 += c1; s1 += c1 * c1;
                    m2 += c2; s2 += c2 * c2;
                    m3 += c3; s3 += c3 * c3;
                }
            }

            float n = 9.0;
            m0 /= n; s0 = abs(s0 / n - m0 * m0);
            m1 /= n; s1 = abs(s1 / n - m1 * m1);
            m2 /= n; s2 = abs(s2 / n - m2 * m2);
            m3 /= n; s3 = abs(s3 / n - m3 * m3);

            float v0 = s0.r + s0.g + s0.b;
            float v1 = s1.r + s1.g + s1.b;
            float v2 = s2.r + s2.g + s2.b;
            float v3 = s3.r + s3.g + s3.b;

            float minV = v0;
            vec3 best = m0;
            if (v1 < minV) { minV = v1; best = m1; }
            if (v2 < minV) { minV = v2; best = m2; }
            if (v3 < minV) { best = m3; }
            return best;
        }

        float sobelEdge(vec2 uv, vec2 texel) {
            float tl = luma(texture2D(uTex, uv + texel * vec2(-1.0, -1.0)).rgb);
            float t  = luma(texture2D(uTex, uv + texel * vec2( 0.0, -1.0)).rgb);
            float tr = luma(texture2D(uTex, uv + texel * vec2( 1.0, -1.0)).rgb);
            float l  = luma(texture2D(uTex, uv + texel * vec2(-1.0,  0.0)).rgb);
            float r  = luma(texture2D(uTex, uv + texel * vec2( 1.0,  0.0)).rgb);
            float bl = luma(texture2D(uTex, uv + texel * vec2(-1.0,  1.0)).rgb);
            float b  = luma(texture2D(uTex, uv + texel * vec2( 0.0,  1.0)).rgb);
            float br = luma(texture2D(uTex, uv + texel * vec2( 1.0,  1.0)).rgb);

            float gx = -tl - 2.0 * l - bl + tr + 2.0 * r + br;
            float gy = -tl - 2.0 * t - tr + bl + 2.0 * b + br;
            return length(vec2(gx, gy));
        }

        vec3 gradeBotanical(vec3 c, float satBoost) {
            vec3 creamHighlight = vec3(0.992, 0.968, 0.912);
            c = mix(c, creamHighlight, smoothstep(0.84, 1.02, luma(c)) * 0.42);
            float lum = luma(c);
            vec3 warmShadow = vec3(0.145, 0.175, 0.160);
            c = mix(c, max(c, warmShadow), smoothstep(0.24, 0.02, lum) * 0.42);
            float g = luma(c);
            c = mix(vec3(g), c, satBoost);
            vec3 warmTint = mix(vec3(0.985, 1.005, 0.995), vec3(1.045, 0.995, 0.925), uWarmth);
            return clamp(c * warmTint, 0.0, 1.0);
        }

        vec3 applyLightShimmer(vec3 col, vec2 puv, float foliageMask) {
            float t = uReduced > 0.5 ? 0.0 : uTime;
            float s = uShimmer;

            vec2 beamCoord = vec2(puv.x * 5.2 + puv.y * 3.1, puv.y * 4.4 - puv.x * 1.4);
            float dapple1 = fbm(beamCoord + vec2(t * 0.14, t * 0.07));
            float dapple2 = fbm(beamCoord * 1.85 - vec2(t * 0.19, -t * 0.09));
            float dapple = smoothstep(0.36, 0.78, dapple1 * 0.62 + dapple2 * 0.38);

            float sunlitZone = smoothstep(0.12, 0.78, luma(col))
                             * smoothstep(0.06, 0.28, puv.x)
                             * (1.0 - smoothstep(0.86, 1.0, puv.x) * 0.4);

            float pulse = 0.72 + 0.28 * sin(t * 0.55 + puv.x * 2.2);
            vec3 sunColor = mix(vec3(1.0, 0.965, 0.87), vec3(1.0, 0.89, 0.68), uWarmth);
            col += sunColor * dapple * sunlitZone * 0.115 * pulse * s;

            float leafShimmer = smoothstep(0.55, 0.88, noise(puv * 28.0 + vec2(t * 0.75, -t * 0.45)))
                              * foliageMask
                              * smoothstep(0.22, 0.65, luma(col));
            col += vec3(1.0, 0.97, 0.86) * leafShimmer * 0.11 * s;

            vec2 doorD = (puv - vec2(0.565, 0.385)) / vec2(0.072, 0.145);
            float doorGlow = exp(-dot(doorD, doorD) * 1.65);
            float hearthBreath = 0.78 + 0.22 * sin(t * 0.68);
            col += vec3(0.98, 0.78, 0.42) * doorGlow * (0.12 + 0.14 * uWarmth) * hearthBreath * s;

            if (uReduced < 0.5 && s > 0.05) {
                for (int i = 0; i < 4; i++) {
                    float fi = float(i);
                    vec2 motePos = vec2(
                        0.40 + 0.11 * fi + 0.025 * sin(t * (0.24 + fi * 0.05) + fi * 2.1),
                        0.18 + 0.09 * mod(fi * 1.7, 2.3) + 0.02 * cos(t * (0.28 + fi * 0.04) + fi)
                    );
                    float d = length((puv - motePos) * vec2(1.5, 1.0));
                    float moteGlow = smoothstep(0.018, 0.0, d);
                    float twinkle = 0.35 + 0.65 * sin(t * (0.65 + fi * 0.17) + fi * 3.1);
                    col += vec3(1.0, 0.96, 0.84) * moteGlow * 0.22 * max(0.0, twinkle) * s;
                }
            }

            return clamp(col, 0.0, 1.0);
        }

        void main() {
            vec2 screenUv = vec2(vUv.x, 1.0 - vUv.y);
            float sx = mix(screenUv.x, 1.0 - screenUv.x, uRtl);
            float sy = screenUv.y;

            float canvasAspect = uCssSize.x / max(uCssSize.y, 1.0);
            float texAspect = uTexSize.x / max(uTexSize.y, 1.0);
            bool isCompact = uCompact > 0.5;

            float paperNoise = fbm(vec2(sx * 9.0, sy * 7.5)) - 0.5;
            float fadeMask;
            vec2 puv;
            if (isCompact) {
                float fadeStart = clamp(uTextBottom - 0.015, 0.22, 0.72);
                float fadeEnd = min(0.95, fadeStart + 0.23);
                float edgeCurve = sy + (sx - 0.5) * 0.04 + paperNoise * 0.062;
                fadeMask = smoothstep(fadeStart, fadeEnd, edgeCurve);

                float artTop = max(0.0, fadeStart - 0.02);
                float artHeight = max(1.0 - artTop, 0.28);
                float localY = (sy - artTop) / artHeight;
                float regionAspect = uCssSize.x / max(uCssSize.y * artHeight, 1.0);
                if (regionAspect > texAspect) {
                    float vScale = texAspect / regionAspect;
                    puv = vec2(sx, (localY - 0.5) * vScale + 0.44);
                } else {
                    float uScale = regionAspect / texAspect;
                    puv = vec2((sx - 0.5) * uScale + 0.56, localY * 0.86);
                }
            } else {
                float artStart = 0.20;
                float artWidth = 1.0 - artStart;
                float localX = (sx - artStart) / artWidth;
                float regionAspect = (uCssSize.x * artWidth) / max(uCssSize.y, 1.0);
                if (regionAspect > texAspect) {
                    float vScale = texAspect / regionAspect;
                    puv = vec2(localX, (sy - 0.5) * vScale + 0.485);
                } else {
                    float uScale = regionAspect / texAspect;
                    puv = vec2(1.0 - (1.0 - localX) * uScale, sy);
                }
                float edgeCurve = sx + (sy - 0.48) * 0.045 + paperNoise * 0.065;
                fadeMask = smoothstep(0.36, 0.57, edgeCurve);
            }

            vec2 px = screenUv * uCssSize;
            float fineTooth = (noise(px * 0.55) - 0.5) * 0.024;

            if ((!isCompact && puv.x < 0.0) || (isCompact && puv.y < 0.0) || fadeMask <= 0.002) {
                gl_FragColor = vec4(PAPER_LINEN + fineTooth * 0.45, 1.0);
                return;
            }

            vec2 clampedPuv = clamp(puv, vec2(0.002), vec2(0.998));
            vec2 windUv = applyWindUv(clampedPuv);
            vec2 texel = 1.0 / uTexSize;

            vec3 rawCol = texture2D(uTex, windUv).rgb;
            float foliageMask = getFoliageMask(windUv, rawCol);
            float paperGrain = (fbm(px * 0.14) - 0.5) * 0.055;

            // Botanical Apothecary Copperplate Etching + Hand-Tinted Wash
            vec3 smoothBase = kuwahara(windUv, texel, 1.0);
            float lum = luma(gradeBotanical(smoothBase, 0.9));
            float edge = sobelEdge(windUv, texel);

            float hatch1 = sin((px.x + px.y) * 1.15 + noise(px * 0.04) * 1.2) * 0.5 + 0.5;
            float hatch2 = sin((px.x - px.y) * 1.15 - noise(px * 0.05) * 1.2) * 0.5 + 0.5;
            float hatch3 = sin(px.y * 1.45) * 0.5 + 0.5;

            float shade = 1.0;
            shade *= mix(1.0, smoothstep(0.22, 0.72, hatch1), smoothstep(0.76, 0.44, lum) * 0.55);
            shade *= mix(1.0, smoothstep(0.28, 0.76, hatch2), smoothstep(0.48, 0.20, lum) * 0.58);
            shade *= mix(1.0, smoothstep(0.32, 0.78, hatch3), smoothstep(0.24, 0.06, lum) * 0.45);

            float contour = smoothstep(0.11, 0.36, edge);
            float inkAmount = clamp((1.0 - shade) * 0.78 + contour * 0.74, 0.0, 0.92);

            vec3 tintedPaper = mix(PAPER_LINEN, gradeBotanical(smoothBase, 0.68), 0.46);
            vec3 inkColor = mix(FOREST_INK, vec3(0.24, 0.19, 0.13), 0.35);
            vec3 artCol = mix(tintedPaper, inkColor, inkAmount);
            artCol += paperGrain * 0.75 + fineTooth * 0.8;
            artCol = applyLightShimmer(artCol, windUv, foliageMask);

            vec3 finalCol = mix(PAPER_LINEN + fineTooth * 0.45, artCol, fadeMask);
            gl_FragColor = vec4(finalCol, 1.0);
        }
    `;

    function compileShader(gl, type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            gl.deleteShader(shader);
            return null;
        }
        return shader;
    }

    function initWebGL(img) {
        const gl = canvas.getContext('webgl', {
            alpha: false,
            antialias: false,
            powerPreference: 'default',
            preserveDrawingBuffer: false
        });
        if (!gl) return null;

        const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
        if (!vs || !fs) return null;

        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.deleteProgram(program);
            return null;
        }
        gl.useProgram(program);

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
            -1, -1,  1, -1, -1,  1,
            -1,  1,  1, -1,  1,  1
        ]), gl.STATIC_DRAW);

        const aPos = gl.getAttribLocation(program, 'aPos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

        const uniforms = {
            uTex: gl.getUniformLocation(program, 'uTex'),
            uCssSize: gl.getUniformLocation(program, 'uCssSize'),
            uTexSize: gl.getUniformLocation(program, 'uTexSize'),
            uTime: gl.getUniformLocation(program, 'uTime'),
            uWind: gl.getUniformLocation(program, 'uWind'),
            uShimmer: gl.getUniformLocation(program, 'uShimmer'),
            uWarmth: gl.getUniformLocation(program, 'uWarmth'),
            uRtl: gl.getUniformLocation(program, 'uRtl'),
            uCompact: gl.getUniformLocation(program, 'uCompact'),
            uTextBottom: gl.getUniformLocation(program, 'uTextBottom'),
            uReduced: gl.getUniformLocation(program, 'uReduced')
        };

        gl.uniform1i(uniforms.uTex, 0);
        gl.uniform2f(uniforms.uTexSize, img.naturalWidth || 1440, img.naturalHeight || 960);

        const heroSection = container.closest('.hero');
        const heroContent = heroSection ? heroSection.querySelector('.hero__content') : null;

        let width = 0;
        let height = 0;
        let cssWidth = 0;
        let cssHeight = 0;
        let textBottomRatio = 0.46;
        let layoutDirty = true;

        function measureLayout() {
            const rect = container.getBoundingClientRect();
            cssWidth = Math.max(1, rect.width);
            cssHeight = Math.max(1, rect.height);
            const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
            const nextW = Math.max(1, Math.round(cssWidth * dpr));
            const nextH = Math.max(1, Math.round(cssHeight * dpr));
            if (nextW !== width || nextH !== height) {
                width = nextW;
                height = nextH;
                canvas.width = width;
                canvas.height = height;
                gl.viewport(0, 0, width, height);
            }
            if (heroContent) {
                const cRect = heroContent.getBoundingClientRect();
                if (cRect.height > 0) {
                    textBottomRatio = Math.max(0.24, Math.min(0.74, (cRect.bottom - rect.top) / cssHeight));
                }
            }
            layoutDirty = false;
        }

        const startTime = performance.now();

        function drawFrame(now) {
            if (layoutDirty || width === 0) measureLayout();
            const isRtl = document.documentElement.getAttribute('dir') === 'rtl' ? 1.0 : 0.0;
            const isCompact = cssWidth <= 1024 ? 1.0 : 0.0;
            const isReduced = reducedMotionQuery.matches ? 1.0 : 0.0;
            const elapsed = (now - startTime) * 0.001;

            gl.uniform2f(uniforms.uCssSize, cssWidth, cssHeight);
            gl.uniform1f(uniforms.uTime, elapsed);
            gl.uniform1f(uniforms.uWind, WIND_STRENGTH);
            gl.uniform1f(uniforms.uShimmer, SHIMMER_STRENGTH);
            gl.uniform1f(uniforms.uWarmth, timeWarmth);
            gl.uniform1f(uniforms.uRtl, isRtl);
            gl.uniform1f(uniforms.uCompact, isCompact);
            gl.uniform1f(uniforms.uTextBottom, textBottomRatio);
            gl.uniform1f(uniforms.uReduced, isReduced);

            gl.drawArrays(gl.TRIANGLES, 0, 6);
        }

        function tick(now) {
            drawFrame(now);
            if (!reducedMotionQuery.matches && isHeroVisible && isTabVisible) {
                rafId = requestAnimationFrame(tick);
            } else {
                rafId = null;
            }
        }

        function start() {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = null;
            layoutDirty = true;
            drawFrame(performance.now());
            if (!reducedMotionQuery.matches && isHeroVisible && isTabVisible) {
                rafId = requestAnimationFrame(tick);
            }
        }

        container.classList.add('hero-art--webgl');
        if (heroSection) heroSection.classList.add('hero--webgl');
        if (fallbackImg) fallbackImg.setAttribute('aria-hidden', 'true');

        const markDirtyAndDraw = () => {
            layoutDirty = true;
            drawFrame(performance.now());
        };

        window.addEventListener('resize', markDirtyAndDraw, { passive: true });
        if ('ResizeObserver' in window) {
            const ro = new ResizeObserver(markDirtyAndDraw);
            ro.observe(container);
            if (heroContent) ro.observe(heroContent);
        }
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(markDirtyAndDraw);
        }
        return { start };
    }

    const img = new Image();
    img.decoding = 'async';
    img.onload = function () {
        const renderer = initWebGL(img);
        if (!renderer) return;

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                const entry = entries[0];
                if (!entry) return;
                if (entry.isIntersecting !== isHeroVisible) {
                    isHeroVisible = entry.isIntersecting;
                    renderer.start();
                }
            }, { threshold: 0.05 });
            observer.observe(container);
        }

        document.addEventListener('visibilitychange', () => {
            isTabVisible = !document.hidden;
            renderer.start();
        });

        if (typeof reducedMotionQuery.addEventListener === 'function') {
            reducedMotionQuery.addEventListener('change', () => renderer.start());
        }

        renderer.start();
    };
    img.src = imgSrc;
})();
