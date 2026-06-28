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
   FORM HANDLING
═══════════════════════════════════════════════════════════ */
function initForms() {
  // Contact form
  const contactForm = $('.contact__form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn      = contactForm.querySelector('[type="submit"]');
      const original = btn.textContent;

      btn.textContent = '✓ Message envoyé !';
      btn.style.background = 'var(--emerald)';
      btn.disabled = true;

      setTimeout(() => {
        btn.textContent = original;
        btn.style.background = '';
        btn.disabled = false;
        contactForm.reset();
      }, 3000);

      showToast('Votre demande a été envoyée. Notre équipe vous contactera sous 24h.');
    });
  }

  // Newsletter form
  const newsletterForm = $('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      const btn   = newsletterForm.querySelector('button');
      const orig  = btn.textContent;

      btn.textContent = '✓ Inscrit !';
      btn.style.background = 'var(--emerald)';
      input.value = '';

      setTimeout(() => {
        btn.textContent = orig;
        btn.style.background = '';
      }, 3000);

      showToast('Vous êtes abonné à la newsletter NextStep Pro !');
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