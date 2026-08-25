// ---- Sticky nav shadow ----
const nav = document.getElementById('nav');
if (nav) {
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ---- Mobile menu ----
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
if (navToggle && mobileMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
    });
  });
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Scroll reveal ----
// Elements are visible by default in CSS. Only arm the fade-in effect
// once we know we can observe and reveal them again — this way a
// slow observer, a missed threshold, or a disabled script can never
// leave content permanently hidden.
const revealEls = document.querySelectorAll('.reveal');
const statNums = document.querySelectorAll('.stat__num[data-count]');
if ('IntersectionObserver' in window && !reduceMotion) {
  revealEls.forEach(el => el.classList.add('reveal-armed'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('is-visible'), i * 35);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  // Safety net: force-reveal anything the observer hasn't caught
  // within a couple of seconds (e.g. very short or unusual viewports).
  setTimeout(() => {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }, 2500);

  // ---- Route animation ----
  const route = document.getElementById('route');
  if (route) {
    const routeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          route.classList.add('is-visible');
          routeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    routeObserver.observe(route);
  }

  // ---- Count-up stats ----
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const isDecimal = target % 1 !== 0;
      if (reduceMotion) {
        el.textContent = target + suffix;
      } else {
        let start = null;
        const dur = 1400;
        const step = (ts) => {
          if (!start) start = ts;
          const progress = Math.min((ts - start) / dur, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const val = target * eased;
          el.textContent = (isDecimal ? val.toFixed(1) : Math.round(val)) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
      countObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  statNums.forEach(el => countObserver.observe(el));

  // Safety net: make sure every stat has its final number even if
  // the observer never caught it (e.g. it was never scrolled past
  // in a way that crossed the threshold).
  setTimeout(() => {
    statNums.forEach(el => {
      if (el.textContent === '0') {
        el.textContent = el.dataset.count + (el.dataset.suffix || '');
      }
    });
  }, 3000);
} else {
  revealEls.forEach(el => el.classList.add('is-visible'));
  statNums.forEach(el => { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
}

// ---- Cursor spotlight on hero panel ----
const heroPanel = document.querySelector('.hero__panel, .svc-illus');
if (heroPanel && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
  heroPanel.addEventListener('mousemove', (e) => {
    const rect = heroPanel.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    heroPanel.style.setProperty('--sx', x + '%');
    heroPanel.style.setProperty('--sy', y + '%');
  });
}

// ---- Tilt effect on cards ----
if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.tilt').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ---- FAQ accordion ----
document.querySelectorAll('.faq-item').forEach(item => {
  const btn = item.querySelector('.faq-item__q');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const isOpen = item.classList.contains('is-open');
    item.parentElement.querySelectorAll('.faq-item').forEach(i => i.classList.remove('is-open'));
    if (!isOpen) item.classList.add('is-open');
  });
});

// ---- Marquee duplication for seamless loop ----
document.querySelectorAll('.marquee__track').forEach(track => {
  track.innerHTML += track.innerHTML;
});

// ---- Footer year ----
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ---- Placeholder booking action ----
document.querySelectorAll('a[href="#"]').forEach(btn => {
  if (btn.closest('.footer__social')) return;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    alert('This is a prototype — booking would open here in the full app.');
  });
});
