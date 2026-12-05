/* ═══════════════════════════════════════════════════════════
   WIMVA Projects — site.js
   Hero slideshow · Navbar · Scroll animations · Counters
═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── NAVBAR SCROLL SHRINK ──────────────────────────────── */
  const siteNav = document.getElementById('siteNav');
  if (siteNav) {
    const onScroll = () => siteNav.classList.toggle('scrolled', window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── MOBILE NAV TOGGLE ─────────────────────────────────── */
  const navToggle  = document.getElementById('navToggle');
  const navMenu    = document.getElementById('navMenu');

  // overlay element
  const overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  document.body.appendChild(overlay);

  const openNav  = () => { navMenu?.classList.add('open'); navToggle?.classList.add('open'); overlay.classList.add('visible'); navToggle?.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; };
  const closeNav = () => { navMenu?.classList.remove('open'); navToggle?.classList.remove('open'); overlay.classList.remove('visible'); navToggle?.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };

  navToggle?.addEventListener('click', () => navMenu?.classList.contains('open') ? closeNav() : openNav());
  overlay.addEventListener('click', closeNav);

  // mobile: accordion for has-dropdown items
  document.querySelectorAll('.has-dropdown > .nav-link').forEach(link => {
    link.addEventListener('click', e => {
      if (window.innerWidth < 992) {
        e.preventDefault();
        const item = link.closest('.has-dropdown');
        item.classList.toggle('open');
      }
    });
  });

  // close nav on ESC
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });

  /* ── HERO SLIDESHOW ────────────────────────────────────── */
  const SLIDE_DURATION = 6000; // ms per slide
  const slides       = document.querySelectorAll('.slide');
  const dots         = document.querySelectorAll('.dot');
  const progressBar  = document.getElementById('slideProgressBar');
  const prevBtn      = document.getElementById('slidePrev');
  const nextBtn      = document.getElementById('slideNext');

  if (slides.length) {
    let current  = 0;
    let timer    = null;
    let progTimer = null;

    const goTo = idx => {
      slides[current].classList.remove('active');
      dots[current]?.classList.remove('active');
      current = (idx + slides.length) % slides.length;
      slides[current].classList.add('active');
      dots[current]?.classList.add('active');
      resetProgress();
    };

    const resetProgress = () => {
      if (!progressBar) return;
      progressBar.style.transition = 'none';
      progressBar.style.width = '0%';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          progressBar.style.transition = `width ${SLIDE_DURATION}ms linear`;
          progressBar.style.width = '100%';
        });
      });
    };

    const startAuto = () => {
      timer = setInterval(() => goTo(current + 1), SLIDE_DURATION);
    };
    const stopAuto = () => clearInterval(timer);
    const restartAuto = () => { stopAuto(); startAuto(); };

    prevBtn?.addEventListener('click', () => { goTo(current - 1); restartAuto(); });
    nextBtn?.addEventListener('click', () => { goTo(current + 1); restartAuto(); });

    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        goTo(parseInt(dot.dataset.slide, 10));
        restartAuto();
      });
    });

    // keyboard arrows
    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  { goTo(current - 1); restartAuto(); }
      if (e.key === 'ArrowRight') { goTo(current + 1); restartAuto(); }
    });

    // touch / swipe
    let touchX = 0;
    const slideshow = document.getElementById('heroSlideshow');
    slideshow?.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
    slideshow?.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) { dx < 0 ? goTo(current + 1) : goTo(current - 1); restartAuto(); }
    }, { passive: true });

    // pause on hover
    slideshow?.addEventListener('mouseenter', stopAuto);
    slideshow?.addEventListener('mouseleave', () => { startAuto(); });

    // init
    resetProgress();
    startAuto();
  }

  /* ── SCROLL REVEAL ANIMATION ───────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  }

  /* ── STAT COUNTERS ─────────────────────────────────────── */
  const statEls = document.querySelectorAll('.stat-number[data-count]');
  if (statEls.length) {
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const dur    = 1800;
        const start  = performance.now();
        const tick = now => {
          const p = Math.min((now - start) / dur, 1);
          const val = Math.round(easeOut(p) * target);
          el.textContent = val + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        countIO.unobserve(el);
      });
    }, { threshold: 0.5 });
    statEls.forEach(el => countIO.observe(el));
  }

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  /* ── GALLERY FILTER ────────────────────────────────────── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.filter;
        galleryItems.forEach(item => {
          const show = cat === 'all' || item.dataset.category === cat;
          item.style.display = show ? '' : 'none';
          if (show) {
            item.style.animation = 'fadeIn .4s ease';
          }
        });
      });
    });
  }

  /* ── LIGHTBOX ──────────────────────────────────────────── */
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg   = document.getElementById('lightboxImg');
  if (lightboxModal && lightboxImg) {
    document.querySelectorAll('.gallery-item').forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        const modal = new bootstrap.Modal(lightboxModal);
        modal.show();
      });
    });
  }

  /* ── SCROLL-TO-TOP ─────────────────────────────────────── */
  const scrollTopBtn = document.getElementById('scrollTop');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── ACTIVE NAV LINK HIGHLIGHT (anchor hash) ───────────── */
  const hash = window.location.hash;
  if (hash) {
    const target = document.querySelector(hash);
    if (target) {
      setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);
    }
  }

  /* ── FADE-IN KEYFRAME (dynamic) ───────────────────────── */
  if (!document.getElementById('wimva-anim-style')) {
    const style = document.createElement('style');
    style.id = 'wimva-anim-style';
    style.textContent = '@keyframes fadeIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }';
    document.head.appendChild(style);
  }

});
