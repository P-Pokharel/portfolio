// Progressive enhancements only: the page is complete without this file.

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 1. Footer year stays current.
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // 2. Highlight the nav pill for the section on screen.
  const navLinks = new Map();
  document.querySelectorAll('.site-nav .pill[href^="#"]').forEach((link) => {
    const section = document.querySelector(link.getAttribute('href'));
    if (section) navLinks.set(section, link);
  });

  if ('IntersectionObserver' in window && navLinks.size) {
    const setActive = (section) => {
      navLinks.forEach((link, s) => {
        const on = s === section;
        link.classList.toggle('is-active', on);
        if (on) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };

    // A section counts as current when it crosses a line ~40% down the viewport.
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target);
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    navLinks.forEach((_, section) => spy.observe(section));

    // Clear the highlight back at the hero.
    const hero = document.getElementById('about');
    if (hero) {
      new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(null); },
        { rootMargin: '-40% 0px -55% 0px' }
      ).observe(hero);
    }
  }

  // 3. Cards rise in as they scroll into view (CSS only hides them when
  //    motion is allowed, so with reduced motion this is a no-op).
  const revealEls = document.querySelectorAll('.reveal');
  const showAll = () => revealEls.forEach((el) => el.classList.add('is-visible'));

  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    showAll();
  } else {
    const reveal = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.1 }
    );
    revealEls.forEach((el) => reveal.observe(el));
    // If the visitor turns on reduced motion mid-visit, stop animating.
    reduceMotion.addEventListener?.('change', (e) => { if (e.matches) showAll(); });
  }

  // 4. "Copy" button next to the email (shown only when the Clipboard API exists).
  const toast = document.querySelector('[data-toast]');
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    if (!navigator.clipboard) return;
    btn.hidden = false;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = 'Copied!';
        if (toast) toast.textContent = 'Email address copied to clipboard';
      } catch {
        btn.textContent = 'Copy failed';
      }
      setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
    });
  });
})();
