/* ==========================================================
   Lumière Hair Atelier – interactions & animation
   ========================================================== */
(() => {
  'use strict';

  /* ---------- CONFIG (edit these) ---------- */
  const SALON_EMAIL = 'hello@example.com.au';   // REPLACE: where requests are sent when no endpoint is set
  const FORM_ENDPOINT = '';                      // REPLACE: e.g. a Formspree / Netlify / own API URL (POST, JSON)
  const CLOSED_DAYS = [0, 1];                    // 0 = Sunday, 1 = Monday (matches placeholder opening hours)

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';

  if (window.lucide) lucide.createIcons();
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Images: responsive srcset + failure fallback ---------- */
  const sizesFor = (img) => {
    if (img.closest('.card, .member')) return '(max-width:1100px) 50vw, 25vw';
    if (img.closest('.g')) return '(max-width:900px) 50vw, 34vw';
    if (img.closest('.about__img-small')) return '(max-width:900px) 40vw, 22vw';
    if (img.closest('.about__media')) return '(max-width:900px) 90vw, 45vw';
    return '100vw';
  };
  $$('img[src*="images.unsplash.com"]').forEach((img) => {
    const base = img.src.replace(/([?&])w=\d+/, '$1w={w}');
    if (!base.includes('{w}')) return;
    img.srcset = [480, 800, 1200, 1800].map((w) => `${base.replace('{w}', w)} ${w}w`).join(', ');
    img.sizes = sizesFor(img);
  });
  const markFailed = (img) => { img.style.visibility = 'hidden'; img.dataset.failed = 'true'; };
  $$('img').forEach((img) => {
    img.addEventListener('error', () => markFailed(img));
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) markFailed(img);
  });

  /* ---------- Header + mobile nav ---------- */
  const header = $('#header');
  const burger = $('#burger');
  const nav = $('#nav');
  const setStuck = () => header.classList.toggle('is-stuck', window.scrollY > 40);
  setStuck();
  window.addEventListener('scroll', setStuck, { passive: true });

  const toggleNav = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    header.classList.toggle('nav-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggleNav(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => toggleNav(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleNav(false); });
  window.matchMedia('(min-width:901px)').addEventListener('change', () => toggleNav(false));

  /* Highlight current section in nav */
  const links = $$('.nav__list a');
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('is-current', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['home', 'about', 'services', 'gallery', 'team', 'contact'].forEach((id) => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

  /* ---------- Back to top ---------- */
  const toTop = $('#toTop');
  window.addEventListener('scroll', () => toTop.classList.toggle('is-visible', window.scrollY > 900), { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  /* ---------- Animations (GSAP + ScrollTrigger) ---------- */
  const loader = $('.loader');
  const hideLoader = () => loader && loader.remove();

  if (reduced || !hasGSAP) {
    hideLoader();
  } else {
    gsap.registerPlugin(ScrollTrigger);
    setTimeout(hideLoader, 4000); // failsafe

    // Page entrance + hero reveal
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to('.loader__logo', { autoAlpha: 0, y: -10, duration: .6, delay: .5 })
      .to(loader, { yPercent: -100, duration: .9, ease: 'power4.inOut', onComplete: hideLoader }, '-=.1')
      .from('.hero__title .line > span', { yPercent: 115, duration: 1.2, stagger: .14 }, '-=.35')
      .from('[data-hero-fade]', { autoAlpha: 0, y: 24, duration: 1, stagger: .12 }, '-=.8')
      .from('.header__inner', { autoAlpha: 0, y: -16, duration: .9 }, '-=.9');

    // Scroll reveals
    $$('[data-reveal]').forEach((el) => {
      gsap.from(el, { autoAlpha: 0, y: 34, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    // Image reveals (curtain)
    $$('.img-reveal').forEach((el) => {
      gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.3, ease: 'power4.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });

    // Staggered cards
    ['.card', '.member', '.why__item', '.g'].forEach((sel) => {
      gsap.set(sel, { autoAlpha: 0, y: 40 });
      ScrollTrigger.batch(sel, {
        start: 'top 90%', once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, stagger: .1, ease: 'power3.out', overwrite: true })
      });
    });

    // Subtle parallax
    $$('[data-parallax]').forEach((img) => {
      gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.to('[data-hero]', { yPercent: 10, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------- Testimonials slider ---------- */
  const slides = $$('.slide');
  const dotsWrap = $('#dots');
  let idx = 0, timer;
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Show review ${i + 1}`);
    b.addEventListener('click', () => { go(i); restart(); });
    dotsWrap.appendChild(b);
  });
  const dots = $$('button', dotsWrap);
  function go(n) {
    idx = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { s.classList.toggle('is-active', i === idx); s.setAttribute('aria-hidden', String(i !== idx)); });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
  }
  function restart() { clearInterval(timer); if (!reduced) timer = setInterval(() => go(idx + 1), 7000); }
  $('#prev').addEventListener('click', () => { go(idx - 1); restart(); });
  $('#next').addEventListener('click', () => { go(idx + 1); restart(); });
  const slider = $('#slider');
  slider.addEventListener('mouseenter', () => clearInterval(timer));
  slider.addEventListener('mouseleave', restart);
  slider.addEventListener('focusin', () => clearInterval(timer));
  go(0); restart();

  /* ---------- Gallery lightbox ---------- */
  const lb = $('#lightbox');
  const lbImg = $('.lightbox__img', lb);
  const tiles = $$('.g');
  let lbIndex = 0, lastFocus = null;
  const show = (i) => {
    lbIndex = (i + tiles.length) % tiles.length;
    lbImg.src = tiles[lbIndex].dataset.full;
    lbImg.alt = tiles[lbIndex].dataset.alt || '';
  };
  const openLb = (i) => {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    void lb.offsetWidth;
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    $('.lightbox__close', lb).focus();
  };
  const closeLb = () => {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => { lb.hidden = true; lbImg.src = ''; }, 400);
    if (lastFocus) lastFocus.focus();
  };
  tiles.forEach((t, i) => t.addEventListener('click', () => openLb(i)));
  $('.lightbox__close', lb).addEventListener('click', closeLb);
  $('.lightbox__nav--prev', lb).addEventListener('click', () => show(lbIndex - 1));
  $('.lightbox__nav--next', lb).addEventListener('click', () => show(lbIndex + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(lbIndex - 1);
    if (e.key === 'ArrowRight') show(lbIndex + 1);
  });

  /* ---------- "Learn More" pre-selects the service ---------- */
  const serviceSelect = $('#b-service');
  $$('[data-service]').forEach((a) => a.addEventListener('click', () => {
    const want = a.dataset.service.replace(/&amp;/g, '&');
    const opt = [...serviceSelect.options].find((o) => o.textContent.trim() === want);
    if (opt) serviceSelect.value = opt.value || opt.textContent;
  }));

  /* ---------- Forms: validation + submit ---------- */
  const dateInput = $('#b-date');
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = iso(new Date());

  const validators = {
    name: (v) => v.trim().length >= 2 || 'Please enter your name.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
    phone: (v) => v.replace(/\D/g, '').length >= 8 || 'Please enter a valid phone number.',
    service: (v) => !!v || 'Please choose a service.',
    time: (v) => !!v || 'Please choose a time.',
    message: (v, f) => f.dataset.kind === 'booking' || v.trim().length >= 5 || 'Please enter a message.',
    date: (v) => {
      if (!v) return 'Please choose a date.';
      const d = new Date(v + 'T00:00:00');
      if (d < new Date(new Date().setHours(0, 0, 0, 0))) return 'Please choose a future date.';
      if (CLOSED_DAYS.includes(d.getDay())) return 'We are closed on that day. Please pick another.';
      return true;
    }
  };

  const check = (field, form) => {
    const fn = validators[field.name];
    if (!fn) return true;
    const res = fn(field.value, form);
    const wrap = field.closest('.field');
    const err = $('.err', wrap);
    const ok = res === true;
    wrap.classList.toggle('has-error', !ok);
    field.setAttribute('aria-invalid', String(!ok));
    if (err) err.textContent = ok ? '' : res;
    return ok;
  };

  $$('form.form').forEach((form) => {
    const fields = $$('input, select, textarea', form);
    fields.forEach((f) => {
      f.addEventListener('blur', () => { if (f.value || f.closest('.field').classList.contains('has-error')) check(f, form); });
      f.addEventListener('input', () => { if (f.closest('.field').classList.contains('has-error')) check(f, form); });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = $('.form__status', form);
      status.className = 'form__status';
      status.textContent = '';
      const results = fields.map((f) => check(f, form));
      if (results.includes(false)) {
        const bad = fields.find((f) => f.getAttribute('aria-invalid') === 'true');
        bad && bad.focus();
        status.textContent = 'Please check the highlighted fields.';
        status.classList.add('is-bad');
        return;
      }

      const data = Object.fromEntries(new FormData(form).entries());
      data.type = form.dataset.kind;
      const btn = $('button[type="submit"]', form);
      btn.disabled = true;

      try {
        if (FORM_ENDPOINT) {
          const res = await fetch(FORM_ENDPOINT, {
            method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data)
          });
          if (!res.ok) throw new Error('Request failed');
          status.textContent = form.dataset.kind === 'booking'
            ? 'Thank you! Your request has been sent and we will confirm your appointment shortly.'
            : 'Thank you! Your message has been sent.';
        } else {
          // No backend configured: open the visitor's email app with the details pre-filled.
          const subject = form.dataset.kind === 'booking' ? `Booking request: ${data.service}` : 'Website enquiry';
          const body = Object.entries(data).filter(([k, v]) => v && k !== 'type').map(([k, v]) => `${k}: ${v}`).join('\n');
          window.location.href = `mailto:${SALON_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          status.textContent = 'Your email app should now open with your details ready to send. Nothing is sent until you press send.';
        }
        status.classList.add('is-ok');
        form.reset();
      } catch (err) {
        status.textContent = 'Sorry, something went wrong. Please try again or call us directly.';
        status.classList.add('is-bad');
      } finally {
        btn.disabled = false;
      }
    });
  });
})();
