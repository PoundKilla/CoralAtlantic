/* =========================================================
   CORAL & ATLANTIC — main.js  v3.0
   Complete interactivity layer
   ========================================================= */

'use strict';

(function () {

  /* ─────────────────────────────────────
     1. CUSTOM CURSOR
  ───────────────────────────────────── */
  const cursor     = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursorRing');

  if (cursor && cursorRing && window.matchMedia('(hover: hover)').matches) {
    let curX = 0, curY = 0, ringX = 0, ringY = 0;

    document.addEventListener('mousemove', e => {
      curX = e.clientX; curY = e.clientY;
      cursor.style.left = curX + 'px';
      cursor.style.top  = curY + 'px';
    }, { passive: true });

    // Smooth ring follow
    function animRing() {
      ringX += (curX - ringX) * 0.12;
      ringY += (curY - ringY) * 0.12;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top  = ringY + 'px';
      requestAnimationFrame(animRing);
    }
    animRing();

    // Hover effect on interactive elements
    document.querySelectorAll('a, button, .prop-card, .pillar, .service-card, .agent-card, .testi-card').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hover');
        cursorRing.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hover');
        cursorRing.classList.remove('hover');
      });
    });
  }

  /* ─────────────────────────────────────
     2. SCROLL PROGRESS BAR
  ───────────────────────────────────── */
  const progressBar = document.getElementById('progressBar');
  function updateProgress() {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct  = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });

  /* ─────────────────────────────────────
     3. NAVBAR
  ───────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  function updateNav() {
    if (!navbar) return;
    if (window.scrollY > 60) {
      navbar.classList.add('solid');
    } else {
      navbar.classList.remove('solid');
    }
  }
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  /* ─────────────────────────────────────
     4. MOBILE MENU
  ───────────────────────────────────── */
  const burger  = document.getElementById('navBurger');
  const mMenu   = document.getElementById('mobileMenu');

  function openMenu() {
    mMenu.classList.add('open');
    burger.classList.add('open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    mMenu.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (burger && mMenu) {
    burger.addEventListener('click', () => {
      mMenu.classList.contains('open') ? closeMenu() : openMenu();
    });
    mMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

    // Close on Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mMenu.classList.contains('open')) closeMenu();
    });
  }

  /* ─────────────────────────────────────
     5. SCROLL REVEAL
  ───────────────────────────────────── */
  const revealEls = document.querySelectorAll('[data-reveal], [data-reveal-fade]');
  if (revealEls.length) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
    revealEls.forEach(el => obs.observe(el));
  }

  /* ─────────────────────────────────────
     6. HERO STAT COUNTERS
  ───────────────────────────────────── */
  function animCounter(el, target, prefix, suffix, duration) {
    const isDecimal = !Number.isInteger(target);
    const start = performance.now();
    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = eased * target;
      el.textContent = prefix + (isDecimal ? val.toFixed(1) : Math.round(val)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const statEls = document.querySelectorAll('.hero-stat .n[data-count]');
  if (statEls.length) {
    const statObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const target = parseFloat(el.dataset.count || '0');
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        animCounter(el, target, prefix, suffix, 1800);
        statObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    statEls.forEach(el => statObs.observe(el));
  }

  /* ─────────────────────────────────────
     7. TESTIMONIAL SLIDER
  ───────────────────────────────────── */
  const slides  = document.querySelectorAll('.testi-slide');
  const dots    = document.querySelectorAll('.dot[data-slide]');
  const prevBtn = document.getElementById('tPrev');
  const nextBtn = document.getElementById('tNext');
  let current = 0;
  let autoTimer;

  function goSlide(idx) {
    idx = ((idx % slides.length) + slides.length) % slides.length;
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-selected', 'false');
    current = idx;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected', 'true');
  }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goSlide(current + 1), 7000);
  }

  if (slides.length > 1) {
    if (prevBtn) prevBtn.addEventListener('click', () => { goSlide(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goSlide(current + 1); startAuto(); });
    dots.forEach(dot => {
      dot.addEventListener('click', () => { goSlide(+dot.dataset.slide); startAuto(); });
    });

    // Pause on hover
    const sliderEl = document.querySelector('.testi-slider');
    if (sliderEl) {
      sliderEl.addEventListener('mouseenter', () => clearInterval(autoTimer));
      sliderEl.addEventListener('mouseleave', startAuto);
    }

    // Touch swipe support
    let touchStartX = 0;
    const track = document.getElementById('testiTrack');
    if (track) {
      track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
      track.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) { goSlide(dx < 0 ? current + 1 : current - 1); startAuto(); }
      }, { passive: true });
    }

    startAuto();
  }

  /* ─────────────────────────────────────
     8. PROPERTY MODAL
  ───────────────────────────────────── */
  const modal    = document.getElementById('propModal');
  const mClose   = document.getElementById('modalClose');

  function openModal(card) {
    const d = card.dataset;
    document.getElementById('modalImg').src        = d.img || '';
    document.getElementById('modalImg').alt        = d.name || 'Property image';
    document.getElementById('mPrice').textContent  = d.price || '';
    document.getElementById('mLoc').textContent    = d.loc || '';
    document.getElementById('mName').textContent   = d.name || '';
    document.getElementById('mAddr').textContent   = d.addr || '';
    document.getElementById('mDesc').textContent   = d.desc || '';
    document.getElementById('mBeds').textContent   = d.beds || '';
    document.getElementById('mBaths').textContent  = d.baths || '';
    document.getElementById('mSqft').textContent   = d.sqft || '';

    // Features
    const featList = document.getElementById('mFeatures');
    featList.innerHTML = '';
    try {
      const features = JSON.parse(d.features || '[]');
      features.forEach(f => {
        const li = document.createElement('li');
        li.textContent = f;
        featList.appendChild(li);
      });
    } catch (e) {}

    // Agent
    document.getElementById('mAgentImg').src         = d.agentImg || '';
    document.getElementById('mAgentImg').alt         = d.agentName || 'Agent';
    document.getElementById('mAgentName').textContent  = d.agentName || '';
    document.getElementById('mAgentTitle').textContent = d.agentTitle || '';
    document.getElementById('mAgentPhone').textContent = d.agentPhone || '';

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    document.getElementById('modalInner').scrollTop = 0;
  }

  window.closeModal = function () {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };

  // Open on card click
  document.querySelectorAll('.prop-card[data-modal="true"]').forEach(card => {
    card.addEventListener('click', e => {
      // Don't open if clicking quick action buttons
      if (e.target.closest('.prop-quick-btn')) return;
      openModal(card);
    });
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card); }
    });
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
  });

  // Close modal
  if (mClose) mClose.addEventListener('click', closeModal);
  if (modal)  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeModal();
  });

  /* ─────────────────────────────────────
     9. SMOOTH ANCHOR SCROLLING
  ───────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const navH = navbar ? navbar.offsetHeight : 80;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ─────────────────────────────────────
     10. ACTIVE NAV LINK on scroll
  ───────────────────────────────────── */
  const sections = document.querySelectorAll('section[id], div[id="home"]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      navLinks.forEach(a => {
        const href = a.getAttribute('href').replace('#', '');
        a.classList.toggle('is-active', href === id);
      });
    });
  }, { threshold: 0.35 });

  sections.forEach(s => sectionObs.observe(s));

  /* ─────────────────────────────────────
     11. BACK TO TOP
  ───────────────────────────────────── */
  const btt = document.getElementById('backToTop');
  function updateBTT() {
    if (!btt) return;
    btt.classList.toggle('show', window.scrollY > 400);
  }
  window.addEventListener('scroll', updateBTT, { passive: true });
  if (btt) btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ─────────────────────────────────────
     12. SEARCH FORM
  ───────────────────────────────────── */
  const searchBtn = document.getElementById('searchBtn');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      const loc   = document.getElementById('s-loc')?.value;
      const type  = document.getElementById('s-type')?.value;
      const price = document.getElementById('s-price')?.value;
      // In a real app, this would navigate to a filtered results page.
      // For demo, scroll to properties and show a toast-style feedback.
      const propSection = document.getElementById('properties');
      if (propSection) {
        const navH = navbar ? navbar.offsetHeight : 80;
        const top  = propSection.getBoundingClientRect().top + window.scrollY - navH - 20;
        window.scrollTo({ top, behavior: 'smooth' });
      }
      // Visual feedback
      searchBtn.textContent = 'Searching…';
      searchBtn.style.background = 'var(--coral)';
      setTimeout(() => {
        searchBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> Search Properties`;
        searchBtn.style.background = '';
      }, 1400);
    });
  }

  /* ─────────────────────────────────────
     13. CONTACT FORM VALIDATION & SUBMIT
  ───────────────────────────────────── */
  const form      = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const successEl = document.getElementById('formSuccess');

  function validateField(input) {
    const grp = input.closest('.form-group');
    if (!grp) return true;
    const isValid = input.checkValidity();
    grp.classList.toggle('has-error', !isValid);
    return isValid;
  }

  // Live validation on blur
  if (form) {
    form.querySelectorAll('[required]').forEach(input => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.closest('.form-group')?.classList.contains('has-error')) validateField(input);
      });
    });

    form.addEventListener('submit', function(e) {
      e.preventDefault();

      // Validate all required fields
      let valid = true;
      this.querySelectorAll('[required]').forEach(input => {
        if (!validateField(input)) valid = false;
      });
      if (!valid) {
        this.querySelector('.has-error [required]')?.focus();
        return;
      }

      // Animate button
      submitBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Sending…';
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.75';

      // Simulate send (no backend)
      setTimeout(() => {
        successEl.classList.add('show');
        form.reset();
        form.querySelectorAll('.form-group').forEach(g => g.classList.remove('has-error'));
        submitBtn.innerHTML = '✓ Inquiry Sent';
        submitBtn.style.opacity = '1';
        submitBtn.style.background = '#2d6a4f';

        // Scroll to success message
        successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Reset button after 5 seconds
        setTimeout(() => {
          submitBtn.innerHTML = 'Send Private Inquiry <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
          submitBtn.disabled = false;
          submitBtn.style.background = '';
          successEl.classList.remove('show');
        }, 6000);
      }, 1300);
    });
  }

  /* ─────────────────────────────────────
     14. PROP QUICK ACTION BUTTONS
  ───────────────────────────────────── */
  document.querySelectorAll('.prop-quick-btn').forEach((btn, i) => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const icon = i % 2 === 0
        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>'
        : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
      btn.innerHTML = icon;
      btn.style.background = 'var(--coral)';
      btn.style.color = '#fff';
      setTimeout(() => {
        btn.innerHTML = i % 2 === 0
          ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>'
          : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>';
        btn.style.background = '';
        btn.style.color = '';
      }, 1500);
    });
  });

  /* ─────────────────────────────────────
     15. PARALLAX — hero scroll
  ───────────────────────────────────── */
  const heroBg = document.querySelector('.hero-bg img');
  if (heroBg && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight * 1.5) {
        heroBg.style.transform = `scale(1) translateY(${y * 0.25}px)`;
      }
    }, { passive: true });
  }

})();
