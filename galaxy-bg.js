/* ============================================================
   STAR FIELD BACKGROUND — back depth layer
   Minimal, calm, ambient only — no nebula, no particles, no
   shooting stars. Sits behind the code-rain canvas, at a much
   lower opacity, so there's a faint sense of depth rather than
   two competing effects.
   ============================================================ */
(function () {
    "use strict";

    const canvas = document.getElementById("galaxy-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmallScreen = window.innerWidth < 768;

    let width, height, dpr;
    let stars = [];
    let lastFrame = 0;
    let running = true;

    function getTheme() {
        return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    }

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildField();
    }

    function buildField() {
        // Sparse — this is texture, not a feature
        const starCount = isSmallScreen ? 50 : 110;
        stars = Array.from({ length: starCount }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 1.1 + 0.3,
            baseAlpha: Math.random() * 0.35 + 0.15,
            twinkleSpeed: prefersReducedMotion ? 0 : Math.random() * 0.01 + 0.003,
            twinklePhase: Math.random() * Math.PI * 2
        }));
    }

    function draw(timestamp) {
        if (!running) return;
        const dt = lastFrame ? timestamp - lastFrame : 16;
        lastFrame = timestamp;

        const theme = getTheme();
        ctx.clearRect(0, 0, width, height);

        const alphaMultiplier = theme === "dark" ? 1 : 0.12;
        const starColor = theme === "dark" ? "255,255,255" : "50,60,80";

        stars.forEach(s => {
            s.twinklePhase += s.twinkleSpeed * (dt / 16);
            const twinkle = (Math.sin(s.twinklePhase) + 1) / 2;
            const alpha = (s.baseAlpha * 0.5 + s.baseAlpha * 0.5 * twinkle) * alphaMultiplier;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${starColor},${alpha})`;
            ctx.fill();
        });

        requestAnimationFrame(draw);
    }

    document.addEventListener("visibilitychange", () => {
        running = !document.hidden;
        if (running) {
            lastFrame = 0;
            requestAnimationFrame(draw);
        }
    });

    window.addEventListener("resize", resize, { passive: true });

    resize();
    requestAnimationFrame(draw);
})();