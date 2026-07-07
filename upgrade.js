/* ============================================================
   UPGRADE.JS — new interactions layered on top of the existing
   site. Nothing here touches Portfolio.js; it only adds.
   ============================================================ */
(function () {
    "use strict";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

    /* ----------------------------------------------------------
       1. CURSOR GLOW — soft light trailing the pointer
    ---------------------------------------------------------- */
    function initCursorGlow() {
        const glow = document.getElementById("cursor-glow");
        if (!glow || isTouch || reducedMotion) return;

        let raf = null;
        window.addEventListener("pointermove", (e) => {
            glow.classList.add("active");
            if (raf) cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
            });
        }, { passive: true });

        document.addEventListener("mouseleave", () => glow.classList.remove("active"));
    }

    /* ----------------------------------------------------------
       2. MAGNETIC BUTTONS — CTAs lean gently toward the pointer
    ---------------------------------------------------------- */
    function initMagneticButtons() {
        if (isTouch || reducedMotion) return;
        const buttons = document.querySelectorAll(".btn");

        buttons.forEach(btn => {
            const pull = 0.25;
            const max = 8;

            btn.addEventListener("mousemove", (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = (e.clientX - (rect.left + rect.width / 2)) * pull;
                const dy = (e.clientY - (rect.top + rect.height / 2)) * pull;
                btn.style.setProperty("--mx", `${Math.max(-max, Math.min(max, dx))}px`);
                btn.style.setProperty("--my", `${Math.max(-max, Math.min(max, dy))}px`);
            });
            btn.addEventListener("mouseleave", () => {
                btn.style.setProperty("--mx", "0px");
                btn.style.setProperty("--my", "0px");
            });
        });
    }

    /* ----------------------------------------------------------
       3. PROJECT CARD TILT — same idea as the profile photo,
          lighter touch, plus a small lift on hover
    ---------------------------------------------------------- */
    function initCardTilt() {
        if (isTouch || reducedMotion) return;
        const cards = document.querySelectorAll(".project-card");
        const maxTilt = 4;

        cards.forEach(card => {
            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
                const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
                card.style.setProperty("--tilt-y", `${dx * maxTilt}deg`);
                card.style.setProperty("--tilt-x", `${-dy * maxTilt}deg`);
                card.style.setProperty("--tilt-lift", "-3px");
            });
            card.addEventListener("mouseleave", () => {
                card.style.setProperty("--tilt-x", "0deg");
                card.style.setProperty("--tilt-y", "0deg");
                card.style.setProperty("--tilt-lift", "0px");
            });
        });
    }

    /* ----------------------------------------------------------
       4. COMMAND PALETTE — press "/" (or click the hint tab) to
          quick-jump anywhere, toggle theme, or grab the resume.
          This is the site's signature interaction: a small dev
          tool living inside a dev's own portfolio.
    ---------------------------------------------------------- */
    function initCommandPalette() {
        const hint = document.getElementById("cmdk-hint");
        const overlay = document.getElementById("cmdk-overlay");
        const input = document.getElementById("cmdk-input");
        const list = document.getElementById("cmdk-list");
        if (!hint || !overlay || !input || !list) return;

        const commands = [
            { label: "Home", sub: "#home", icon: "fa-house", action: () => scrollToId("home") },
            { label: "About", sub: "#about", icon: "fa-user", action: () => scrollToId("about") },
            { label: "Technical Stack", sub: "#stack", icon: "fa-layer-group", action: () => scrollToId("stack") },
            { label: "Certificates", sub: "#certificates", icon: "fa-certificate", action: () => scrollToId("certificates") },
            { label: "Projects", sub: "#projects", icon: "fa-diagram-project", action: () => scrollToId("projects") },
            { label: "Contact", sub: "#contact", icon: "fa-envelope", action: () => scrollToId("contact") },
            {
                label: "Toggle theme", sub: "dark / light", icon: "fa-circle-half-stroke",
                action: () => document.getElementById("theme-toggle")?.click()
            },
            {
                label: "Download resume", sub: "PDF", icon: "fa-file-arrow-down",
                action: () => document.querySelector(".resume-btn-nav")?.click()
            },
            {
                label: "Open GitHub", sub: "github.com/BakhtAli2004", icon: "fa-github",
                action: () => window.open("https://github.com/BakhtAli2004", "_blank", "noopener")
            }
        ];

        let activeIndex = 0;

        function scrollToId(id) {
            document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        }

        function render(query) {
            const q = query.trim().toLowerCase();
            const matches = commands.filter(c => c.label.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q));
            list.innerHTML = "";

            if (matches.length === 0) {
                list.innerHTML = `<li class="cmdk-empty">No matches. Try "about" or "resume".</li>`;
                return;
            }

            matches.forEach((cmd, i) => {
                const li = document.createElement("li");
                li.className = "cmdk-item" + (i === activeIndex ? " active" : "");
                li.setAttribute("role", "option");
                li.innerHTML = `<i class="fas ${cmd.icon}"></i><span>${cmd.label}</span><span class="cmdk-item-sub">${cmd.sub}</span>`;
                li.addEventListener("click", () => runCommand(cmd));
                list.appendChild(li);
            });
        }

        function runCommand(cmd) {
            cmd.action();
            close();
        }

        function currentMatches() {
            const q = input.value.trim().toLowerCase();
            return commands.filter(c => c.label.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q));
        }

        function open() {
            overlay.classList.add("open");
            input.value = "";
            activeIndex = 0;
            render("");
            setTimeout(() => input.focus(), 50);
            document.body.style.overflow = "hidden";
        }

        function close() {
            overlay.classList.remove("open");
            document.body.style.overflow = "";
            hint.focus();
        }

        hint.addEventListener("click", open);

        document.addEventListener("keydown", (e) => {
            const typingInField = /input|textarea/i.test(document.activeElement?.tagName || "");
            if (e.key === "/" && !typingInField && !overlay.classList.contains("open")) {
                e.preventDefault();
                open();
            } else if (e.key === "Escape" && overlay.classList.contains("open")) {
                close();
            } else if (overlay.classList.contains("open")) {
                const matches = currentMatches();
                if (e.key === "ArrowDown") {
                    e.preventDefault();
                    activeIndex = Math.min(activeIndex + 1, Math.max(matches.length - 1, 0));
                    render(input.value);
                } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    activeIndex = Math.max(activeIndex - 1, 0);
                    render(input.value);
                } else if (e.key === "Enter") {
                    e.preventDefault();
                    if (matches[activeIndex]) runCommand(matches[activeIndex]);
                }
            }
        });

        input.addEventListener("input", () => {
            activeIndex = 0;
            render(input.value);
        });

        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) close();
        });
    }

    /* ----------------------------------------------------------
       5. FLOW GRID — a rippling, water-like wireframe mesh sitting
          in half of each section. Same restrained, dashboard-style
          language as the code-rain canvas, just a different motion.
    ---------------------------------------------------------- */
    function initFlowGrids() {
        if (reducedMotion) return;
        const canvases = document.querySelectorAll(".flow-grid");
        if (!canvases.length) return;

        const COLS = 16;
        const ROWS = 12;

        function getTheme() {
            return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
        }

        function getAccentRGB() {
            const raw = getComputedStyle(document.documentElement).getPropertyValue("--accent-primary").trim();
            const probe = document.createElement("span");
            probe.style.color = raw;
            document.body.appendChild(probe);
            const rgb = getComputedStyle(probe).color;
            probe.remove();
            const m = rgb.match(/\d+/g);
            return m ? `${m[0]},${m[1]},${m[2]}` : "239,68,68";
        }

        canvases.forEach(canvas => {
            const section = canvas.closest("section[id]");
            if (!section) return;

            const ctx = canvas.getContext("2d", { alpha: true });
            let width = 0, height = 0, dpr = 1;
            let running = false;
            let t = 0;
            const accentRGB = getAccentRGB();

            function resize() {
                const rect = canvas.getBoundingClientRect();
                dpr = Math.min(window.devicePixelRatio || 1, 2);
                width = rect.width;
                height = rect.height;
                canvas.width = width * dpr;
                canvas.height = height * dpr;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }

            function draw() {
                if (!running) return;
                t += 0.006;
                ctx.clearRect(0, 0, width, height);

                const theme = getTheme();
                const baseAlpha = theme === "dark" ? 0.16 : 0.09;
                const stepX = width / COLS;
                const stepY = height / ROWS;

                ctx.lineWidth = 1;

                // Horizontal flowing lines
                for (let r = 0; r <= ROWS; r++) {
                    ctx.beginPath();
                    for (let c = 0; c <= COLS; c++) {
                        const x = c * stepX;
                        const wave = Math.sin(t * 1.3 + r * 0.5 + c * 0.35) * (stepY * 0.28);
                        const y = r * stepY + wave;
                        c === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
                    }
                    const rowAlpha = baseAlpha * (1 - Math.abs(r - ROWS / 2) / ROWS);
                    ctx.strokeStyle = `rgba(${accentRGB},${Math.max(rowAlpha, 0.02)})`;
                    ctx.stroke();
                }

                // Vertical flowing lines
                for (let c = 0; c <= COLS; c++) {
                    ctx.beginPath();
                    for (let r = 0; r <= ROWS; r++) {
                        const y = r * stepY;
                        const wave = Math.sin(t * 1.1 + c * 0.5 + r * 0.3) * (stepX * 0.22);
                        const x = c * stepX + wave;
                        r === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
                    }
                    const colAlpha = baseAlpha * 0.6 * (1 - Math.abs(c - COLS / 2) / COLS);
                    ctx.strokeStyle = `rgba(${accentRGB},${Math.max(colAlpha, 0.015)})`;
                    ctx.stroke();
                }

                requestAnimationFrame(draw);
            }

            const io = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !running) {
                        running = true;
                        resize();
                        requestAnimationFrame(draw);
                    } else if (!entry.isIntersecting) {
                        running = false;
                    }
                });
            }, { threshold: 0.05 });
            io.observe(section);

            window.addEventListener("resize", resize, { passive: true });
            document.addEventListener("visibilitychange", () => {
                if (document.hidden) {
                    running = false;
                } else if (section.getBoundingClientRect().top < window.innerHeight && section.getBoundingClientRect().bottom > 0) {
                    running = true;
                    requestAnimationFrame(draw);
                }
            });
        });
    }

    /* ----------------------------------------------------------
       5b. CERTIFICATE LIGHTBOX — clicking "View Credential" opens
           the actual certificate image in-page instead of a bare
           new tab.
    ---------------------------------------------------------- */
    function initCertLightbox() {
        const modal = document.getElementById("cert-modal");
        const img = document.getElementById("cert-modal-img");
        const closeBtn = document.getElementById("cert-modal-close");
        const triggers = document.querySelectorAll("[data-cert-view]");
        if (!modal || !img || !triggers.length) return;

        let lastFocused = null;

        function openModal(src, alt) {
            lastFocused = document.activeElement;
            img.src = src;
            img.alt = alt || "Certificate preview";
            modal.classList.add("open");
            document.body.style.overflow = "hidden";
            if (closeBtn) closeBtn.focus();
        }

        function closeModal() {
            modal.classList.remove("open");
            document.body.style.overflow = "";
            img.src = "";
            if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
        }

        triggers.forEach(link => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                const card = link.closest(".cert-card");
                const title = card ? card.querySelector("h3")?.textContent : "";
                openModal(link.getAttribute("href"), title);
            });
        });

        if (closeBtn) closeBtn.addEventListener("click", closeModal);
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
        });
    }

    /* ----------------------------------------------------------
       6. FOCUS TRAP — keeps Tab cycling inside an open overlay
          instead of escaping to the page behind it.
    ---------------------------------------------------------- */
    function trapFocus(container) {
        function handleKeydown(e) {
            if (e.key !== "Tab") return;
            const focusable = container.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            );
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
        container.addEventListener("keydown", handleKeydown);
        return () => container.removeEventListener("keydown", handleKeydown);
    }

    function initFocusTraps() {
        const videoModal = document.getElementById("video-modal");
        const certModal = document.getElementById("cert-modal");
        const cmdkOverlay = document.getElementById("cmdk-overlay");

        [videoModal, certModal, cmdkOverlay].forEach(overlay => {
            if (!overlay) return;
            let release = null;
            const observer = new MutationObserver(() => {
                const isOpen = overlay.classList.contains("open");
                if (isOpen && !release) {
                    release = trapFocus(overlay);
                } else if (!isOpen && release) {
                    release();
                    release = null;
                }
            });
            observer.observe(overlay, { attributes: true, attributeFilter: ["class"] });
        });
    }

    /* ----------------------------------------------------------
       7. WELCOME INTRO SCREEN
    ---------------------------------------------------------- */
    function initIntroScreen() {
        const intro = document.getElementById("intro-screen");
        const enterBtn = document.getElementById("intro-enter");
        const progress = document.getElementById("intro-progress");
        if (!intro) return;

        let dismissed = false;
        const releaseTrap = trapFocus(intro);

        document.body.style.overflow = "hidden";
        if (enterBtn) enterBtn.focus();

        function dismiss() {
            if (dismissed) return;
            dismissed = true;
            intro.classList.add("intro-exit");
            document.body.style.overflow = "";
            releaseTrap();
            window.removeEventListener("wheel", onFirstScroll);
            window.removeEventListener("touchmove", onFirstScroll);
            document.removeEventListener("keydown", onKeydown);
            setTimeout(() => { intro.style.display = "none"; }, 750);
        }

        function onFirstScroll() { dismiss(); }
        function onKeydown(e) {
            if (e.key === "Tab") return; // Tab keeps cycling inside the intro until it's dismissed
            dismiss();
        }

        if (enterBtn) enterBtn.addEventListener("click", dismiss);
        window.addEventListener("wheel", onFirstScroll, { passive: true, once: true });
        window.addEventListener("touchmove", onFirstScroll, { passive: true, once: true });
        document.addEventListener("keydown", onKeydown);

        if (progress) requestAnimationFrame(() => progress.classList.add("run"));
    }

    document.addEventListener("DOMContentLoaded", () => {
        initCursorGlow();
        initMagneticButtons();
        initCardTilt();
        initCommandPalette();
        initFlowGrids();
        initCertLightbox();
        initFocusTraps();
        initIntroScreen();
    });
})();