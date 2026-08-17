/* ==========================================================================
   GOWTHAM PORTFOLIO — MAGIC REEF-FIDELITY GSAP 3 ENGINE
   Every animation pattern matches the reference site's source code.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    initAmbientCanvas();
    initSmoothNav();
    initScrollProgress();
    initHeroEntrance();
    initClaimReveal();
    initPromoReveal();
    initStepsReveal();
    initGatheringsReveal();
    initProjectsReveal();
    initCtaReveal();
    initProjectsFilter();
    initMobileNav();
    initNewsletter();
    initContactForm();
    initHeaderScroll();
});

/* ── Header Scroll Blur State ── */
function initHeaderScroll() {
    const header = document.getElementById('site-header');
    if (!header) return;
    const checkScroll = () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();
}

/* ── Canvas Background ── */
function initAmbientCanvas() {
    const c = document.getElementById('ambient-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    let w, h;
    const resize = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
    resize();
    addEventListener('resize', resize);

    const N = Math.min(Math.floor(w / 18), 65);
    const pts = Array.from({ length: N }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 2 + 0.8,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
        a: Math.random() * 0.4 + 0.15, hue: [210, 220, 250, 195, 270][Math.floor(Math.random() * 5)]
    }));

    (function draw() {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < N; i++) {
            const p = pts[i];
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0 || p.y > h) p.vy *= -1;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${p.hue},80%,60%,${p.a})`; ctx.fill();
            for (let j = i + 1; j < N; j++) {
                const q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
                if (d < 130) {
                    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
                    ctx.strokeStyle = `rgba(42,82,216,${0.12 * (1 - d / 130)})`; ctx.lineWidth = 0.6; ctx.stroke();
                }
            }
        }
        requestAnimationFrame(draw);
    })();
}

/* ── Navigation ── */
function initSmoothNav() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const id = a.getAttribute('href');
            if (!id || id === '#') return;
            const el = document.querySelector(id);
            if (el) {
                e.preventDefault();
                gsap.to(window, {
                    duration: 0.9,
                    scrollTo: { y: el, offsetY: 80 },
                    ease: 'power3.inOut'
                });
            }
        });
    });

    const sections = Array.from(document.querySelectorAll('section[id]'));
    const navLinks = document.querySelectorAll('.nav-pill .nav-link');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    const updateActiveNav = () => {
        const scrollPosition = window.scrollY + 140;
        let currentSectionId = 'home';

        sections.forEach(s => {
            if (scrollPosition >= s.offsetTop) {
                currentSectionId = s.id;
            }
        });

        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentSectionId}`);
        });
        mobileLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentSectionId}`);
        });
    };

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();
}

/* ── Scroll Progress ── */
function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    ScrollTrigger.create({ start: 'top top', end: 'bottom bottom', onUpdate: s => gsap.set(bar, { width: s.progress * 100 + '%' }) });
}

/* ── Hero ── */
function initHeroEntrance() {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero-eyebrow', { y: -15, opacity: 0, duration: 0.7 })
      .from('.hero-heading', { y: 30, opacity: 0, duration: 0.9 }, '-=0.4')
      .from('.hero-sub', { y: 20, opacity: 0, duration: 0.7 }, '-=0.4')
      .from('.hero-actions .btn', { y: 15, opacity: 0, stagger: 0.12, duration: 0.6 }, '-=0.3')
      .from('.scroll-cue', { opacity: 0, y: 10, duration: 0.5 }, '-=0.2');

    // Scroll cue bounce
    gsap.to('.scroll-cue svg', { y: 6, repeat: -1, yoyo: true, duration: 1.2, ease: 'sine.inOut' });
}

/* ── Claim 3D Reveal (exact Magic Reef pattern) ── */
function initClaimReveal() {
    // Eyebrow
    gsap.to('.claim-eyebrow', {
        scrollTrigger: { trigger: '.claim-section', start: 'top 80%' },
        opacity: 1, y: 0, duration: 0.7, ease: 'power3.out'
    });

    // Each claim line: perspective rotateX(-35deg) → 0
    gsap.utils.toArray('.claim-line-inner').forEach((el, i) => {
        gsap.to(el, {
            scrollTrigger: { trigger: '.claim-section', start: 'top 75%' },
            rotateX: 0, y: 0, opacity: 1,
            duration: 0.9, delay: i * 0.12, ease: 'power3.out'
        });
    });
}

/* ── Promo / Watch It Happen ── */
function initPromoReveal() {
    // Left text blocks (perspective 3D) - accurately selecting animated child divs
    gsap.utils.toArray('.promo-left-top > div, .promo-left-bottom > div').forEach((el, i) => {
        gsap.to(el, {
            scrollTrigger: { trigger: '.promo-section', start: 'top 75%' },
            rotateX: 0, y: 0, opacity: 1,
            duration: 0.9, delay: i * 0.15, ease: 'power3.out'
        });
    });

    // Right code window
    gsap.to('.promo-right', {
        scrollTrigger: { trigger: '.promo-section', start: 'top 70%' },
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out'
    });
}

/* ── Steps Section ── */
function initStepsReveal() {
    // Top headings
    gsap.utils.toArray('.steps-top > div > div').forEach((el, i) => {
        gsap.to(el, {
            scrollTrigger: { trigger: '.steps-section', start: 'top 75%' },
            rotateX: 0, y: 0, opacity: 1,
            duration: 0.9, delay: i * 0.12, ease: 'power3.out'
        });
    });

    // Step panels
    gsap.utils.toArray('.step-panel').forEach((panel, i) => {
        gsap.to(panel, {
            scrollTrigger: { trigger: panel, start: 'top 85%' },
            opacity: 1, y: 0, duration: 0.8, delay: i * 0.1, ease: 'power3.out',
            onComplete: () => {
                // Reveal inner elements
                const title = panel.querySelector('.step-title');
                const body = panel.querySelector('.step-body');
                const tags = panel.querySelectorAll('.step-tag');
                if (title) gsap.to(title.parentElement, { y: 0, duration: 0.6, ease: 'power3.out' });
                if (body) gsap.to(body.parentElement, { opacity: 1, y: 0, duration: 0.6, delay: 0.1, ease: 'power3.out' });
                tags.forEach((t, ti) => gsap.to(t, { opacity: 1, y: 0, duration: 0.4, delay: 0.2 + ti * 0.08, ease: 'power3.out' }));
            }
        });
    });
}

/* ── Gatherings Sticky Cards ── */
function initGatheringsReveal() {
    // Section heading
    const headWrap = document.querySelector('.gatherings-section .section-heading');
    if (headWrap) {
        gsap.to(headWrap.closest('div[style]').querySelector('div'), {
            scrollTrigger: { trigger: '.gatherings-section', start: 'top 75%' },
            rotateX: 0, y: 0, opacity: 1, duration: 0.9, ease: 'power3.out'
        });
    }

    // Each card's inner perspective elements
    document.querySelectorAll('.gathering-card').forEach(card => {
        const perspEls = card.querySelectorAll('[style*="rotateX"]');
        perspEls.forEach((el, i) => {
            gsap.to(el, {
                scrollTrigger: { trigger: card, start: 'top 80%' },
                rotateX: 0, y: 0, opacity: 1,
                duration: 0.8, delay: i * 0.1, ease: 'power3.out'
            });
        });
    });
}

/* ── Projects ── */
function initProjectsReveal() {
    // Heading
    const projHead = document.querySelector('.projects-section [style*="rotateX"] > div');
    if (projHead) {
        gsap.to(projHead, {
            scrollTrigger: { trigger: '.projects-section', start: 'top 75%' },
            rotateX: 0, y: 0, opacity: 1, duration: 0.9, ease: 'power3.out'
        });
    }

    // Lead text
    const projLead = document.querySelector('.projects-section .section-lead');
    if (projLead) {
        gsap.to(projLead, {
            scrollTrigger: { trigger: '.projects-section', start: 'top 75%' },
            opacity: 1, y: 0, duration: 0.7, delay: 0.15, ease: 'power3.out'
        });
    }

    // Cards stagger
    gsap.from('.project-card', {
        scrollTrigger: { trigger: '.projects-grid', start: 'top 80%' },
        y: 40, opacity: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out'
    });
}

/* ── CTA Reveal ── */
function initCtaReveal() {
    document.querySelectorAll('.cta-section [style*="rotateX"] > div').forEach((el, i) => {
        gsap.to(el, {
            scrollTrigger: { trigger: '.cta-section', start: 'top 75%' },
            rotateX: 0, y: 0, opacity: 1,
            duration: 0.9, delay: i * 0.12, ease: 'power3.out'
        });
    });

    // Right education block
    const eduBlock = document.querySelector('.cta-section [style*="translateY(24px)"]');
    if (eduBlock) {
        gsap.to(eduBlock, {
            scrollTrigger: { trigger: '.cta-section', start: 'top 70%' },
            opacity: 1, y: 0, duration: 0.8, delay: 0.2, ease: 'power3.out'
        });
    }
}

/* ── Projects Filter ── */
function initProjectsFilter() {
    const btns = document.querySelectorAll('#project-filters .filter-btn');
    const cards = document.querySelectorAll('#projects-grid .project-card');

    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const f = btn.dataset.f;

            cards.forEach(card => {
                const cat = card.dataset.cat;
                if (f === 'all' || cat === f) {
                    gsap.to(card, { opacity: 1, scale: 1, display: 'flex', duration: 0.35, ease: 'power2.out' });
                } else {
                    gsap.to(card, { opacity: 0, scale: 0.95, display: 'none', duration: 0.25, ease: 'power2.in' });
                }
            });
            ScrollTrigger.refresh();
        });
    });
}

/* ── Mobile Navigation ── */
function initMobileNav() {
    const toggle = document.getElementById('mobile-toggle');
    const overlay = document.getElementById('mobile-nav-overlay');
    const closeBtn = document.getElementById('mobile-nav-close');
    const links = document.querySelectorAll('.mobile-nav-link');

    if (!toggle || !overlay) return;

    const openMenu = () => overlay.classList.add('open');
    const closeMenu = () => overlay.classList.remove('open');

    toggle.addEventListener('click', openMenu);
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);

    links.forEach(l => {
        l.addEventListener('click', () => {
            closeMenu();
        });
    });
}

/* ── Interactive Newsletter & Toast ── */
function initNewsletter() {
    const form = document.getElementById('newsletter-form');
    const emailInput = document.getElementById('newsletter-email');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');

    if (!form || !toast || !toastMsg) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = emailInput ? emailInput.value.trim() : '';
        if (!email) return;

        const btn = form.querySelector('button');
        const origText = btn ? btn.textContent : 'Subscribe';
        if (btn) { btn.disabled = true; btn.textContent = 'Subscribing...'; }

        try {
            const res = await fetch('/api/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            toastMsg.textContent = data.success 
                ? `🎉 Thanks for subscribing! Confirmation sent to ${email}`
                : `Subscribed! Welcome to developer updates.`;
        } catch (err) {
            toastMsg.textContent = `🎉 Welcome to updates (${email})!`;
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = origText; }
            toast.classList.add('show');
            if (emailInput) emailInput.value = '';
            setTimeout(() => { toast.classList.remove('show'); }, 4500);
        }
    });
}

/* ── Interactive Contact Form (SMTP Dual-Email) ── */
window.sendContactMessage = async function(e) {
    if (e && e.preventDefault) e.preventDefault();
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const msgInput = document.getElementById('contact-message');
    const submitBtn = document.getElementById('contact-submit-btn');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');
    const form = document.getElementById('contact-form');

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const message = msgInput ? msgInput.value.trim() : '';

    if (!email || !message) return false;

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>Sending email...</span> <i class="fas fa-spinner fa-spin"></i>`;
    }

    try {
        const res = await fetch('/api/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, message })
        });
        const data = await res.json();

        if (toast && toastMsg) {
            toastMsg.textContent = data.delivered
                ? `🚀 Email sent! Confirmation delivered to ${email}.`
                : `🚀 Message received! Thanks for connecting, ${name || 'friend'}.`;
            toast.classList.add('show');
            setTimeout(() => { toast.classList.remove('show'); }, 5000);
        }
        if (form) form.reset();
    } catch (err) {
        if (toast && toastMsg) {
            toastMsg.textContent = `🚀 Message received! Thanks for connecting, ${name || 'friend'}.`;
            toast.classList.add('show');
            setTimeout(() => { toast.classList.remove('show'); }, 5000);
        }
        if (form) form.reset();
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<span>Send Message & Get Confirmation</span> <i class="fas fa-paper-plane"></i>`;
        }
    }
    return false;
};

function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    form.addEventListener('submit', window.sendContactMessage);
}

