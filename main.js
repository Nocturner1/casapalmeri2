/* ================================================================
   CASA PALMERI — main.js
   Handles: i18n language switching · nav · FAQ accordion · animations
   ================================================================ */

'use strict';

// ── Language state ─────────────────────────────────────────────
const DEFAULT_LANG = 'it';
let currentLang = DEFAULT_LANG;

function setLanguage(lang) {
  const t = window.pageTranslations;
  if (!t || !t[lang]) return;
  const dict = t[lang];

  // Update all data-i18n text nodes
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (key in dict) el.innerHTML = dict[key];
  });

  // Update title
  if (dict['meta.title']) document.title = dict['meta.title'];

  // Update meta description
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && dict['meta.description']) metaDesc.content = dict['meta.description'];

  // Update html[lang]
  document.documentElement.lang = lang;

  // Highlight active lang button
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
    btn.setAttribute('aria-pressed', btn.dataset.lang === lang ? 'true' : 'false');
  });

  localStorage.setItem('cp-lang', lang);
  currentLang = lang;
}

function initLanguage() {
  const saved = localStorage.getItem('cp-lang');
  const t = window.pageTranslations;
  const lang = (saved && t && t[saved]) ? saved : DEFAULT_LANG;
  setLanguage(lang);
}

// ── Navigation ─────────────────────────────────────────────────
function initNav() {
  const nav       = document.getElementById('main-nav');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');
  const overlay   = document.getElementById('nav-overlay');
  if (!nav) return;

  // Scroll class
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hamburger open/close
  const openMenu  = () => {
    hamburger?.classList.add('open');
    navLinks?.classList.add('open');
    if (overlay) overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  };
  const closeMenu = () => {
    hamburger?.classList.remove('open');
    navLinks?.classList.remove('open');
    if (overlay) overlay.classList.remove('visible');
    document.body.style.overflow = '';
  };

  hamburger?.addEventListener('click', () =>
    navLinks?.classList.contains('open') ? closeMenu() : openMenu()
  );

  overlay?.addEventListener('click', closeMenu);
  navLinks?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  // Highlight current page link
  const path = window.location.pathname.replace(/\/$/, '') || '/index';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const page = href.replace('.html', '').replace('/', '');
    if (
      (page === 'index' && (path === '/' || path.endsWith('index'))) ||
      (page !== 'index' && path.endsWith(page))
    ) a.classList.add('active');
  });
}

// ── FAQ accordion ───────────────────────────────────────────────
function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn  = item.querySelector('.faq-btn');
    const body = item.querySelector('.faq-body');
    if (!btn || !body) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item.open').forEach(other => {
        other.classList.remove('open');
        const b = other.querySelector('.faq-body');
        if (b) b.style.maxHeight = '';
      });

      // Open this one if it was closed
      if (!isOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });
}

// ── Intersection observer (fade-up) ────────────────────────────
function initAnimations() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.fade-up').forEach(el => el.classList.add('visible'));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.08 });

  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
}

// ── Lang buttons ────────────────────────────────────────────────
function initLangButtons() {
  document.querySelectorAll('.lang-btn').forEach(btn =>
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang))
  );
}

// ── Boot ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initFAQ();
  initAnimations();
  initLangButtons();
  initLanguage();
});
