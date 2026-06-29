/**
 * NextStep Pro — script.js
 * Clean, modular, production-ready JavaScript
 */

'use strict';

/* ═══════════════════════════════════════════════════════════
   UTILITY
═══════════════════════════════════════════════════════════ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ═══════════════════════════════════════════════════════════
   NAV — Scroll + Mobile Burger + Hero state
═══════════════════════════════════════════════════════════ */
function initNav() {
  const nav        = $('#nav');
  const burger     = $('#burger');
  const mobileMenu = $('#mobileMenu');
  const hero       = $('#hero');

  if (!nav) return;

  nav.classList.add('nav--on-hero');

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);

    if (hero) {
      const heroBottom = hero.offsetTop + hero.offsetHeight;
      nav.classList.toggle('nav--on-hero', window.scrollY < heroBottom - 80);
    }

    updateBackToTop();
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Burger toggle
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    $$('a', mobileMenu).forEach(a => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });
  }

  // Smooth scroll for nav links
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.getElementById(href.slice(1));
      if (target) {
        e.preventDefault();
        const offset = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: offset, behavior: 'smooth' });
      }
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   BACK TO TOP
═══════════════════════════════════════════════════════════ */
function updateBackToTop() {
  const btn = $('#backToTop');
  if (btn) btn.classList.toggle('visible', window.scrollY > 400);
}

function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ═══════════════════════════════════════════════════════════
   SCROLL ANIMATIONS (IntersectionObserver)
═══════════════════════════════════════════════════════════ */
function initScrollAnimations() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('[data-animate]').forEach(el => el.classList.add('visible'));
    return;
  }

  const items = $$('[data-animate]');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = parseInt(el.dataset.delay || '0', 10);
      setTimeout(() => el.classList.add('visible'), delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => observer.observe(el));
}

/* ═══════════════════════════════════════════════════════════
   COUNTER ANIMATION
═══════════════════════════════════════════════════════════ */
function animateCounter(el, target, duration = 1800) {
  const start = performance.now();

  const step = (now) => {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased).toLocaleString('fr-FR');
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.count, 10);
      if (!isNaN(target)) animateCounter(el, target);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

/* ═══════════════════════════════════════════════════════════
   PARCOURS FILTER (animated)
═══════════════════════════════════════════════════════════ */
function initParcoursFilter() {
  const filterBtns = $$('.filter-btn');
  const cards      = $$('.parcours__card');

  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active state
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      // Filter cards with animation
      cards.forEach(card => {
        const categories = card.dataset.category || '';
        const show = filter === 'all' || categories.includes(filter);

        if (show) {
          card.classList.remove('hidden', 'is-filtering-out');
          card.style.display = '';
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.classList.add('is-filtering-out');
          setTimeout(() => {
            card.classList.add('hidden');
            card.style.display = 'none';
            card.classList.remove('is-filtering-out');
          }, 400);
        }
      });
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   GROWTH BARS — Animate on scroll
═══════════════════════════════════════════════════════════ */
function initGrowthBars() {
  const fills = $$('.growth-fill');
  if (!fills.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const fill  = entry.target;
      const width = fill.getAttribute('data-width') || fill.style.width;
      fill.style.width = '0%';
      setTimeout(() => { fill.style.width = width; }, 200);
      observer.unobserve(fill);
    });
  }, { threshold: 0.3 });

  fills.forEach(fill => {
    if (!fill.getAttribute('data-width') && fill.style.width) {
      fill.setAttribute('data-width', fill.style.width);
    }
    fill.style.width = '0%';
    observer.observe(fill);
  });
}

/* ═══════════════════════════════════════════════════════════
   RECONVERSION STEPS — Cascade animation
═══════════════════════════════════════════════════════════ */
function initReconversionSteps() {
  const steps = $('.reconversion__steps');
  if (!steps) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    steps.classList.add('is-visible');
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.2 });

  observer.observe(steps);
}

/* ═══════════════════════════════════════════════════════════
   EMAIL VALIDATION
═══════════════════════════════════════════════════════════ */
function isValidEmail(email) {
  // RFC 5322-inspired regex — covers standard email formats
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function showEmailError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  inputEl.setAttribute('aria-invalid', 'true');
  inputEl.classList.add('input--error');
}

function clearEmailError(inputEl, errorEl) {
  errorEl.textContent = '';
  inputEl.removeAttribute('aria-invalid');
  inputEl.classList.remove('input--error');
}

/* ═══════════════════════════════════════════════════════════
   EMAILJS — Send notification to admin
═══════════════════════════════════════════════════════════ */
function sendEmailNotification(templateParams) {
  const cfg = window.EMAILJS_CONFIG || {};
  if (!cfg.publicKey || cfg.publicKey === 'VOTRE_PUBLIC_KEY') {
    console.warn('NextStep Pro: EmailJS non configuré. Ajoutez vos clés dans index.html.');
    return Promise.resolve('not_configured');
  }

  if (typeof emailjs === 'undefined') {
    console.warn('NextStep Pro: EmailJS SDK non chargé.');
    return Promise.resolve('sdk_missing');
  }

  emailjs.init({ publicKey: cfg.publicKey });

  return emailjs.send(cfg.serviceId, cfg.templateId, templateParams)
    .then(() => 'sent')
    .catch((err) => {
      console.error('EmailJS error:', err);
      return 'error';
    });
}

/* ═══════════════════════════════════════════════════════════
   FORM HANDLING
═══════════════════════════════════════════════════════════ */
function initForms() {

  // ── Contact form ────────────────────────────────────────
  const contactForm = $('.contact__form');
  if (contactForm) {
    const emailInput = $('#email', contactForm);
    const emailError = $('#email-error');

    // Inline validation on blur
    if (emailInput && emailError) {
      emailInput.addEventListener('blur', () => {
        const val = emailInput.value.trim();
        if (val && !isValidEmail(val)) {
          showEmailError(emailInput, emailError, '⚠ Adresse email invalide. Exemple : nom@domaine.com');
        } else {
          clearEmailError(emailInput, emailError);
        }
      });
      emailInput.addEventListener('input', () => {
        if (emailInput.classList.contains('input--error') && isValidEmail(emailInput.value.trim())) {
          clearEmailError(emailInput, emailError);
        }
      });
    }

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Validate email before submission
      if (emailInput && emailError) {
        const val = emailInput.value.trim();
        if (!val) {
          showEmailError(emailInput, emailError, '⚠ L\'email est obligatoire.');
          emailInput.focus();
          return;
        }
        if (!isValidEmail(val)) {
          showEmailError(emailInput, emailError, '⚠ Adresse email invalide. Exemple : nom@domaine.com');
          emailInput.focus();
          return;
        }
        clearEmailError(emailInput, emailError);
      }

      const btn      = contactForm.querySelector('[type="submit"]');
      const original = btn.textContent;
      btn.textContent = 'Envoi en cours…';
      btn.disabled = true;

      // Build template parameters (must match your EmailJS template variables)
      const templateParams = {
        from_name    : ($('#name', contactForm) || {}).value || 'Inconnu',
        from_email   : emailInput ? emailInput.value.trim() : '',
        secteur      : ($('#secteur', contactForm) || {}).value || '',
        message      : ($('#message', contactForm) || {}).value || '',
        to_name      : 'NextStep Pro',
        reply_to     : emailInput ? emailInput.value.trim() : '',
      };

      sendEmailNotification(templateParams).then((status) => {
        btn.textContent = '✓ Message envoyé !';
        btn.style.background = 'var(--emerald)';

        const toastMsg = status === 'not_configured'
          ? 'Demande reçue ! (Configurez EmailJS pour les notifications email.)'
          : 'Votre demande a été envoyée. Notre équipe vous contactera sous 24h.';
        showToast(toastMsg);

        setTimeout(() => {
          btn.textContent = original;
          btn.style.background = '';
          btn.disabled = false;
          contactForm.reset();
        }, 3000);
      });
    });
  }

  // ── Newsletter form ──────────────────────────────────────
  const newsletterForm = $('.newsletter-form');
  if (newsletterForm) {
    const nlInput = $('#newsletter-email') || newsletterForm.querySelector('input[type="email"]');
    const nlError = $('#newsletter-error');

    // Inline validation on blur
    if (nlInput && nlError) {
      nlInput.addEventListener('blur', () => {
        const val = nlInput.value.trim();
        if (val && !isValidEmail(val)) {
          showEmailError(nlInput, nlError, '⚠ Email invalide. Exemple : nom@domaine.com');
        } else {
          clearEmailError(nlInput, nlError);
        }
      });
      nlInput.addEventListener('input', () => {
        if (nlInput.classList.contains('input--error') && isValidEmail(nlInput.value.trim())) {
          clearEmailError(nlInput, nlError);
        }
      });
    }

    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (nlInput && nlError) {
        const val = nlInput.value.trim();
        if (!val) {
          showEmailError(nlInput, nlError, '⚠ Veuillez entrer votre email.');
          nlInput.focus();
          return;
        }
        if (!isValidEmail(val)) {
          showEmailError(nlInput, nlError, '⚠ Email invalide. Exemple : nom@domaine.com');
          nlInput.focus();
          return;
        }
        clearEmailError(nlInput, nlError);
      }

      const btn  = newsletterForm.querySelector('button');
      const orig = btn.textContent;
      btn.textContent = 'Envoi…';
      btn.disabled = true;

      // Notify admin of new newsletter subscriber
      const templateParams = {
        from_email : nlInput ? nlInput.value.trim() : '',
        from_name  : 'Abonné Newsletter',
        message    : `Nouvel abonné newsletter : ${nlInput ? nlInput.value.trim() : ''}`,
        secteur    : 'Newsletter',
        to_name    : 'NextStep Pro',
      };

      sendEmailNotification(templateParams).then(() => {
        btn.textContent = '✓ Inscrit !';
        btn.style.background = 'var(--emerald)';
        if (nlInput) nlInput.value = '';

        showToast('Vous êtes abonné à la newsletter NextStep Pro !');

        setTimeout(() => {
          btn.textContent = orig;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      });
    });
  }
}

/* ═══════════════════════════════════════════════════════════
   TOAST NOTIFICATION (CSS class .ns-toast)
═══════════════════════════════════════════════════════════ */
function showToast(message, duration = 4000) {
  const existing = $('#ns-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'ns-toast';
  toast.className = 'ns-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
    ${message}
  `;

  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('is-visible'));

  setTimeout(() => {
    toast.classList.remove('is-visible');
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

/* ═══════════════════════════════════════════════════════════
   QUIZ INTERACTIVITY
═══════════════════════════════════════════════════════════ */
function initQuiz() {
  const options = $$('.quiz-option');
  options.forEach(opt => {
    opt.addEventListener('click', () => {
      const group = opt.closest('.quiz-options');
      if (group) {
        $$('.quiz-option', group).forEach(o => o.classList.remove('quiz-option--selected'));
      }
      opt.classList.add('quiz-option--selected');
      const radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });

  const nextBtn = $('.quiz-card .btn--gold');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const selected = $('.quiz-option--selected');
      if (!selected) {
        nextBtn.textContent = 'Choisissez une option →';
        setTimeout(() => { nextBtn.textContent = 'Question suivante →'; }, 2000);
        return;
      }
      showToast('Analyse en cours… Quiz complet disponible sur la plateforme.');
    });
  }
}

/* ═══════════════════════════════════════════════════════════
   FLOATING CARDS — Subtle parallax
═══════════════════════════════════════════════════════════ */
function initFloatingCards() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth < 900) return;

  const float1 = $('.hero__card--float');
  const float2 = $('.hero__card--float2');
  if (!float1 && !float2) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;

    requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      if (float1) float1.style.transform = `translateY(${scrollY * 0.05}px)`;
      if (float2) float2.style.transform = `translateY(${-scrollY * 0.04}px)`;
      ticking = false;
    });
  }, { passive: true });
}

/* ═══════════════════════════════════════════════════════════
   KEYBOARD ACCESSIBILITY
═══════════════════════════════════════════════════════════ */
function initAccessibility() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      document.body.classList.add('keyboard-nav');
    }

    if (e.key === 'Escape') {
      const mobileMenu = $('#mobileMenu');
      const burger     = $('#burger');
      if (mobileMenu && mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        burger.focus();
      }
    }
  });

  document.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-nav');
  });
}

/* ═══════════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════════ */
function init() {
  initNav();
  initBackToTop();
  initScrollAnimations();
  initCounters();
  initParcoursFilter();
  initGrowthBars();
  initReconversionSteps();
  initForms();
  initQuiz();
  initFloatingCards();
  initAccessibility();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}