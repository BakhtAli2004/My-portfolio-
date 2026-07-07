/* ============================================================
   THEME (Dark / Light) — defaults to dark, persists in memory
   ============================================================ */
const THEME_KEY = "bakhtali-theme";
let currentTheme = "dark"; // default per brief

function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    const icon = document.getElementById("theme-icon");
    if (icon) {
        icon.className = theme === "dark" ? "fas fa-moon" : "fas fa-sun";
    }
    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
        /* localStorage unavailable (e.g. private browsing) — theme just won't persist */
    }
}

function initTheme() {
    let saved = null;
    try {
        saved = localStorage.getItem(THEME_KEY);
    } catch (e) { /* ignore */ }
    applyTheme(saved === "light" ? "light" : "dark");
}

const themeToggleBtn = document.getElementById("theme-toggle");
if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
        applyTheme(currentTheme === "dark" ? "light" : "dark");
    });
}

/* ============================================================
   TYPING EFFECT
   ============================================================ */
const textPhrases = [
    "Web Developer",
    "Java & SQL Expert",
    "C++ Programmer",
    "React Developer"
];
let activePhraseIdx = 0;
let activeCharIdx = 0;
let removingText = false;

function typeLoopEngine() {
    const outputContainer = document.getElementById("typing-text");
    if (!outputContainer) return;

    const fullString = textPhrases[activePhraseIdx];

    if (removingText) {
        outputContainer.innerHTML = fullString.substring(0, activeCharIdx - 1) + '<span class="cursor-dot">_</span>';
        activeCharIdx--;
    } else {
        outputContainer.innerHTML = fullString.substring(0, activeCharIdx + 1) + '<span class="cursor-dot">_</span>';
        activeCharIdx++;
    }

    let currentTimeoutDelay = removingText ? 40 : 80;

    if (!removingText && activeCharIdx === fullString.length) {
        currentTimeoutDelay = 1800;
        removingText = true;
    } else if (removingText && activeCharIdx === 0) {
        removingText = false;
        activePhraseIdx = (activePhraseIdx + 1) % textPhrases.length;
        currentTimeoutDelay = 400;
    }

    setTimeout(typeLoopEngine, currentTimeoutDelay);
}

/* ============================================================
   MOBILE NAV
   ============================================================ */
const menuToggleButton = document.getElementById("mobile-menu-btn");
const linksListContainer = document.getElementById("nav-links");

if (menuToggleButton && linksListContainer) {
    menuToggleButton.addEventListener("click", () => {
        linksListContainer.classList.toggle("mobile-open");
    });

    // Close mobile menu after clicking a link
    linksListContainer.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            linksListContainer.classList.remove("mobile-open");
        });
    });
}

/* ============================================================
   SCROLL SPY + PROGRESS BAR
   ============================================================ */
const scrollProgressEl = document.getElementById("scroll-progress");
const backToTopBtn = document.getElementById("back-to-top");

window.addEventListener("scroll", () => {
    // Scroll-spy active nav link
    const siteSections = document.querySelectorAll("section[id]");
    const headerLinks = document.querySelectorAll(".nav-item");
    let visibleSectionId = "home";

    siteSections.forEach(section => {
        const offsetTarget = section.offsetTop - 140;
        if (window.scrollY >= offsetTarget) {
            visibleSectionId = section.getAttribute("id");
        }
    });

    headerLinks.forEach(link => {
        const isActive = link.getAttribute("href") === `#${visibleSectionId}`;
        link.classList.toggle("active", isActive);
        if (isActive) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    // Progress bar
    if (scrollProgressEl) {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        scrollProgressEl.style.width = pct + "%";
    }

    // Back to top button
    if (backToTopBtn) {
        if (window.scrollY > 500) {
            backToTopBtn.classList.add("show");
        } else {
            backToTopBtn.classList.remove("show");
        }
    }
}, { passive: true });

if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

/* ============================================================
   ABOUT TABS
   ============================================================ */
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");

        tabButtons.forEach(b => {
            b.classList.remove("active");
            b.setAttribute("aria-selected", "false");
        });
        tabPanels.forEach(p => p.classList.remove("active"));

        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        const panel = document.querySelector(`.tab-panel[data-panel="${target}"]`);
        if (panel) panel.classList.add("active");
    });
});

/* ============================================================
   PROJECT FILTERING
   ============================================================ */
const filterChips = document.querySelectorAll(".filter-chip");
const projectCards = document.querySelectorAll(".filter-target");

filterChips.forEach(chip => {
    chip.addEventListener("click", () => {
        filterChips.forEach(c => {
            c.classList.remove("active");
            c.setAttribute("aria-pressed", "false");
        });
        chip.classList.add("active");
        chip.setAttribute("aria-pressed", "true");

        const categoryName = chip.getAttribute("data-filter");

        projectCards.forEach(card => {
            if (categoryName === "all" || card.classList.contains(categoryName)) {
                card.classList.remove("hide");
            } else {
                card.classList.add("hide");
            }
        });
    });
});

/* ============================================================
   ANIMATED COUNTERS, SKILL BARS, COMPLEXITY BARS
   (triggered once each, on scroll into view)
   ============================================================ */
function animateCount(el, target, duration = 1200) {
    const start = 0;
    const startTime = performance.now();

    function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = Math.floor(progress * (target - start) + start);
        el.textContent = value;
        if (progress < 1) {
            requestAnimationFrame(tick);
        } else {
            el.textContent = target;
        }
    }
    requestAnimationFrame(tick);
}

const countObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            const target = parseInt(el.getAttribute("data-count"), 10) || 0;
            animateCount(el, target);
            observer.unobserve(el);
        }
    });
}, { threshold: 0.4 });

document.querySelectorAll(".hero-stat-num").forEach(el => countObserver.observe(el));

const fillObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            if (el.classList.contains("skill-bar-fill")) {
                const level = el.getAttribute("data-level") || "0";
                el.style.setProperty("--target-width", level + "%");
                el.classList.add("filled");
            } else if (el.classList.contains("complexity-fill")) {
                el.classList.add("filled");
            }
            observer.unobserve(el);
        }
    });
}, { threshold: 0.3 });

document.querySelectorAll(".skill-bar-fill").forEach(el => fillObserver.observe(el));
document.querySelectorAll(".complexity-fill").forEach(el => fillObserver.observe(el));

/* ============================================================
   FORM VALIDATION
   ============================================================ */
const contactForm = document.getElementById("contact-form");

const validators = {
    name: (value) => {
        if (!value.trim()) return "Please enter your name.";
        if (value.trim().length < 2) return "Name must be at least 2 characters.";
        return "";
    },
    email: (value) => {
        if (!value.trim()) return "Please enter your email address.";
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value.trim())) return "Please enter a valid email address.";
        return "";
    },
    message: (value) => {
        if (!value.trim()) return "Please enter a message.";
        if (value.trim().length < 10) return "Message should be at least 10 characters.";
        return "";
    }
};

function validateField(fieldId) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`error-${fieldId}`);
    const group = field.closest(".form-group");
    if (!field || !errorEl || !validators[fieldId]) return true;

    const errorMsg = validators[fieldId](field.value);

    if (errorMsg) {
        errorEl.textContent = errorMsg;
        group.classList.add("invalid");
        group.classList.remove("valid");
        return false;
    } else {
        errorEl.textContent = "";
        group.classList.remove("invalid");
        group.classList.add("valid");
        return true;
    }
}

if (contactForm) {
    ["name", "email", "message"].forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field) return;
        field.addEventListener("blur", () => validateField(fieldId));
        field.addEventListener("input", () => {
            // Clear error state as the user types a fix; full re-validate on blur/submit
            const group = field.closest(".form-group");
            if (group.classList.contains("invalid")) validateField(fieldId);
        });
    });

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const nameValid = validateField("name");
        const emailValid = validateField("email");
        const messageValid = validateField("message");

        if (!nameValid || !emailValid || !messageValid) {
            const firstInvalid = contactForm.querySelector(".form-group.invalid input, .form-group.invalid textarea");
            if (firstInvalid) firstInvalid.focus();
            return;
        }

        const submitBtn = contactForm.querySelector("button[type='submit']");
        const successEl = document.getElementById("form-success");
        const errorEl = document.getElementById("form-error");

        submitBtn.disabled = true;
        const originalHTML = submitBtn.innerHTML;
        submitBtn.innerHTML = "<span>Sending...</span> <i class='fas fa-spinner fa-spin'></i>";
        if (errorEl) errorEl.style.display = "none";

        function resetFormUI() {
            contactForm.reset();
            ["name", "email", "message"].forEach(id => {
                const group = document.getElementById(id).closest(".form-group");
                group.classList.remove("valid", "invalid");
            });
        }

        function fallbackToEmail() {
            // No working Formspree endpoint yet (or the request failed) —
            // open the visitor's email client with everything pre-filled
            // so the message is never lost.
            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const message = document.getElementById("message").value.trim();
            const subject = encodeURIComponent(`Portfolio contact from ${name}`);
            const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
            window.location.href = `mailto:bakhtali1101@gmail.com?subject=${subject}&body=${body}`;
            if (errorEl) errorEl.style.display = "block";
        }

        const formConfigured = contactForm.action && !contactForm.action.includes("YOUR_FORM_ID");

        if (!formConfigured) {
            // Formspree isn't set up yet — skip the network call entirely
            // and go straight to the email fallback.
            fallbackToEmail();
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalHTML;
            return;
        }

        // Real delivery via Formspree (https://formspree.io) — no backend needed.
        // 1. Create a free form at formspree.io and copy your endpoint URL.
        // 2. Paste it into the form's action="..." attribute in index.html.
        fetch(contactForm.action, {
            method: "POST",
            body: new FormData(contactForm),
            headers: { Accept: "application/json" }
        })
            .then((response) => {
                if (!response.ok) throw new Error("Form submission failed");

                if (successEl) successEl.style.display = "block";
                resetFormUI();

                setTimeout(() => {
                    if (successEl) successEl.style.display = "none";
                }, 5000);
            })
            .catch(() => {
                fallbackToEmail();
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalHTML;
            });
    });
}

/* ============================================================
   SCROLL-REVEAL (auto-tags cards/sections, fades up into view)
   ============================================================ */
function initScrollReveal() {
    const targets = document.querySelectorAll(
        ".section-head, .about-card, .skill-card, .project-card, .contact-card, .contact-info-item, .cert-card"
    );
    targets.forEach((el, i) => {
        el.setAttribute("data-animate", "fade-up");
        el.style.transitionDelay = `${Math.min(i % 6, 5) * 60}ms`;
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("in-view");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    targets.forEach(el => revealObserver.observe(el));
}

/* ============================================================
   PROFILE MOUSE-FOLLOW PARALLAX TILT
   ============================================================ */
function initProfileTilt() {
    const wrapper = document.getElementById("profile-tilt");
    if (!wrapper) return;

    const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || reducedMotion) return;

    const maxTilt = 12;

    wrapper.addEventListener("mousemove", (e) => {
        const rect = wrapper.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);

        const rotateY = dx * maxTilt;
        const rotateX = -dy * maxTilt;

        wrapper.style.transform = `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    wrapper.addEventListener("mouseleave", () => {
        wrapper.style.transform = "perspective(700px) rotateX(0deg) rotateY(0deg)";
    });
}

/* ============================================================
   UPGRADE PACK — new features, added without touching anything
   above. Called from the same DOMContentLoaded block at the
   bottom of this file.
   ============================================================ */

/* ---- 1. Glass lightning stagger --------------------------------
   Gives every glassy surface its own random delay so the shimmer
   sweeps don't all flash in sync.
   ------------------------------------------------------------- */
function initLightningStagger() {
    const glassEls = document.querySelectorAll(
        ".about-card, .skill-card, .project-card, .contact-card, .id-badge, .cert-card"
    );
    glassEls.forEach(el => {
        el.style.setProperty("--lightning-delay", `${(Math.random() * 6).toFixed(2)}s`);
    });
}

/* ---- 2. Project demo video modal --------------------------------
   Any card marked with [data-video] opens its clip in the modal.
   Right now that's just the Bank Management System card — add the
   same data-video attribute to any other <article class="project-card">
   to give it a demo too.
   ------------------------------------------------------------- */
function initVideoModal() {
    const modal = document.getElementById("video-modal");
    const player = document.getElementById("video-modal-player");
    const closeBtn = document.getElementById("video-modal-close");
    const triggers = document.querySelectorAll("[data-video]");
    if (!modal || !player) return;

    let lastFocused = null;

    function openModal(src) {
        if (!src) return;
        lastFocused = document.activeElement;
        player.setAttribute("src", src);
        modal.classList.add("open");
        document.body.style.overflow = "hidden";
        player.play().catch(() => {
            /* autoplay may be blocked by the browser — the controls still work */
        });
        if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
        modal.classList.remove("open");
        player.pause();
        player.removeAttribute("src");
        player.load();
        document.body.style.overflow = "";
        if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }

    triggers.forEach(card => {
        card.addEventListener("click", () => openModal(card.getAttribute("data-video")));
        card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openModal(card.getAttribute("data-video"));
            }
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

/* ---- 3. Hanging ID ribbon on the About section -------------------
   Drops in once, the first time #about scrolls into view.
   ------------------------------------------------------------- */
function initIdRibbon() {
    const ribbon = document.getElementById("id-ribbon");
    const aboutSection = document.getElementById("about");
    if (!ribbon || !aboutSection) return;

    const ribbonObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                ribbon.classList.add("in-view");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    ribbonObserver.observe(aboutSection);
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    typeLoopEngine();
    initScrollReveal();
    initProfileTilt();
    initLightningStagger();
    initVideoModal();
    initIdRibbon();
});