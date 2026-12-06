/* WIMVA Projects - small enhancements. The site is fully readable without this file. */
(function () {
  'use strict';

  // Header shadow on scroll + mobile menu
  var head = document.querySelector('.site-head');
  var onScroll = function () { if (head) head.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus(); }
    });
  }

  // Light / dark theme (the choice is remembered on this device)
  var root = document.documentElement;
  var themeBtn = document.querySelector('.theme-btn');
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var applyTheme = function (t, save) {
    root.setAttribute('data-theme', t);
    if (metaTheme) metaTheme.setAttribute('content', t === 'dark' ? '#0B1226' : '#1B2B5E');
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    if (save) { try { localStorage.setItem('wimva-theme', t); } catch (e) {} }
  };
  applyTheme(root.getAttribute('data-theme') || 'light', false);
  if (themeBtn) themeBtn.addEventListener('click', function () { applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); });
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var follow = function (e) { var saved = null; try { saved = localStorage.getItem('wimva-theme'); } catch (x) {} if (!saved) applyTheme(e.matches ? 'dark' : 'light', false); };
    if (mq.addEventListener) mq.addEventListener('change', follow);
  }

  // Installable app: service worker + install button
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  var installBtns = document.querySelectorAll('.install-btn');
  var installBtn = installBtns.length ? { set hidden(v) { installBtns.forEach(function (b) { b.hidden = v; }); },
    addEventListener: function (t, f) { installBtns.forEach(function (b) { b.addEventListener(t, f); }); } } : null;
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    if (installBtn && !standalone) installBtn.hidden = false;
  });
  window.addEventListener('appinstalled', function () { deferred = null; if (installBtn) installBtn.hidden = true; });
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (installBtn && isIOS && !standalone) installBtn.hidden = false;
  if (installBtn) installBtn.addEventListener('click', function () {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; installBtn.hidden = true; });
    } else {
      var help = document.getElementById('install-help');
      if (help && help.showModal) help.showModal();
    }
  });

  // Floating WhatsApp button: a speech bubble with rotating lines appears after a few seconds
  var waf = document.getElementById('wa-float');
  if (waf) {
    var line = waf.querySelector('.wa-line');
    var lines = [
      'Got a project? Let&rsquo;s talk.',
      'Send a photo, get a quote.<small>Windows, doors, patios, steel</small>',
      'Need it measured?<small>Ask Wilfred on WhatsApp</small>',
      'Built in Gauteng, made to fit.<small>Chat to us now</small>'
    ];
    var k = 0, rot = null, dismissed = false;
    try { dismissed = sessionStorage.getItem('wimva-wa-bubble') === 'off'; } catch (e) {}
    var next = function () {
      line.classList.add('swap');
      setTimeout(function () { k = (k + 1) % lines.length; line.innerHTML = lines[k]; line.classList.remove('swap'); }, 300);
    };
    var hideBubble = function (remember) {
      waf.classList.remove('show-bubble'); clearInterval(rot);
      if (remember) { try { sessionStorage.setItem('wimva-wa-bubble', 'off'); } catch (e) {} }
    };
    if (!dismissed) {
      setTimeout(function () {
        waf.classList.add('show-bubble');
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) rot = setInterval(next, 4500);
        // tuck the bubble away after a while so it never gets in the way; the button stays
        setTimeout(function () { hideBubble(false); }, 30000);
      }, 3500);
    }
    waf.querySelector('.wa-bubble-x').addEventListener('click', function () { hideBubble(true); });
    waf.querySelector('.wa-btn').addEventListener('mouseenter', function () { if (!waf.classList.contains('show-bubble')) { line.innerHTML = lines[0]; waf.classList.add('show-bubble'); } });
    waf.querySelector('.wa-btn').addEventListener('mouseleave', function () { if (!rot) waf.classList.remove('show-bubble'); });
    waf.querySelector('.wa-btn').addEventListener('click', function () { hideBubble(true); });
  }

  // Services dropdown: hover on desktop, tap the arrow on phones, Esc or click outside to close
  var menu = document.querySelector('.has-menu');
  if (menu) {
    var caret = menu.querySelector('.menu-caret');
    var desktop = window.matchMedia('(min-width: 981px) and (hover: hover)');
    var closeT = null;
    var setOpen = function (open) {
      menu.classList.toggle('is-open', open);
      caret.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    caret.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!menu.classList.contains('is-open')); });
    menu.addEventListener('mouseenter', function () { if (desktop.matches) { clearTimeout(closeT); setOpen(true); } });
    menu.addEventListener('mouseleave', function () { if (desktop.matches) closeT = setTimeout(function () { setOpen(false); }, 180); });
    menu.addEventListener('focusout', function (e) { if (desktop.matches && !menu.contains(e.relatedTarget)) setOpen(false); });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); caret.focus(); }
    });
    if (!desktop.matches && menu.querySelector('.menu-top[aria-current]')) setOpen(true);
  }

  // Old links like services.html#glass go to the new page for that service
  if (document.body.classList.contains('pg-services') && /^#(aluminium|glass|steel|outdoor|furniture|carpentry|renovations|building)$/.test(location.hash)) {
    location.replace('service-' + location.hash.slice(1) + '.html');
  }

  // Hero slideshow
  var slider = document.querySelector('[data-slider]');
  if (slider) {
    var slides = slider.querySelectorAll('.slide');
    var cap = slider.querySelector('.slide-cap');
    var count = slider.querySelector('.slide-count b');
    var bar = slider.querySelector('.slide-progress i');
    var toggle = slider.querySelector('[data-toggle]');
    var DUR = 6000, i = 0, timer = null;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var paused = reduced, hover = false;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var icon = function (name) {
      return name === 'play' ? '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M8 5v14l11-7Z"/></svg>'
        : '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>';
    };
    var restartBar = function () {
      if (!bar) return;
      bar.classList.remove('run'); void bar.offsetWidth;
      if (!paused && !hover) { bar.style.setProperty('--dur', DUR + 'ms'); bar.classList.add('run'); }
    };
    var schedule = function () {
      clearTimeout(timer);
      if (!paused && !hover) timer = setTimeout(function () { go(i + 1); }, DUR);
      restartBar();
    };
    var go = function (n) {
      slides[i].classList.remove('is-on');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('is-on');
      if (cap) cap.textContent = slides[i].getAttribute('data-cap') || '';
      if (count) count.textContent = pad(i + 1);
      // warm up the next photo so the crossfade never shows a half-loaded image
      var next = slides[(i + 1) % slides.length].querySelector('img');
      if (next && next.loading === 'lazy') next.loading = 'eager';
      schedule();
    };
    var setPaused = function (p) {
      paused = p;
      if (toggle) { toggle.innerHTML = icon(p ? 'play' : 'pause'); toggle.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow'); }
      schedule();
    };
    slider.querySelector('[data-next]').addEventListener('click', function () { go(i + 1); });
    slider.querySelector('[data-prev]').addEventListener('click', function () { go(i - 1); });
    if (toggle) toggle.addEventListener('click', function () { setPaused(!paused); });
    slider.addEventListener('mouseenter', function () { hover = true; schedule(); });
    slider.addEventListener('mouseleave', function () { hover = false; schedule(); });
    slider.addEventListener('focusin', function () { hover = true; schedule(); });
    slider.addEventListener('focusout', function () { hover = false; schedule(); });
    var x0 = null;
    slider.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else schedule(); });
    var second = slides[1] && slides[1].querySelector('img');
    if (second) second.loading = 'eager';
    setPaused(paused);
  }

  // Gallery filters + lightbox
  var grid = document.getElementById('gallery');
  if (grid) {
    var chips = document.querySelectorAll('.chip');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-filter');
        chips.forEach(function (o) { var on = o === c; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        grid.querySelectorAll('.g-item').forEach(function (it) { it.hidden = !(f === 'all' || it.getAttribute('data-cat') === f); });
      });
    });
    var lb = document.getElementById('lightbox');
    if (lb && typeof lb.showModal === 'function') {
      var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('figcaption'), cur = 0;
      var visible = function () { return Array.prototype.filter.call(grid.querySelectorAll('.g-item'), function (it) { return !it.hidden; }); };
      var show = function (k) {
        var items = visible(); if (!items.length) return;
        cur = (k + items.length) % items.length;
        var a = items[cur].querySelector('a');
        // never stretch a photo past its own size; that is what made the old slideshow blurry
        lbImg.style.maxWidth = 'min(100%, ' + a.getAttribute('data-w') + 'px)';
        lbImg.src = a.getAttribute('href');
        lbImg.alt = items[cur].querySelector('img').alt;
        lbCap.textContent = items[cur].querySelector('figcaption').textContent;
      };
      grid.addEventListener('click', function (e) {
        var a = e.target.closest('.g-item a'); if (!a) return;
        e.preventDefault();
        show(visible().indexOf(a.parentNode)); lb.showModal();
      });
      lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
      lb.querySelector('.lb-prev').addEventListener('click', function () { show(cur - 1); });
      lb.querySelector('.lb-next').addEventListener('click', function () { show(cur + 1); });
      lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
      lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
    }
  }

  // Contact form: Formspree when configured, otherwise WhatsApp with the message filled in
  var form = document.getElementById('quote-form');
  if (form) {
    var note = form.querySelector('.form-note');
    form.addEventListener('submit', function (e) {
      if (form._gotcha && form._gotcha.value) { e.preventDefault(); return; }
      var d = new FormData(form);
      var action = form.getAttribute('action');
      if (!action) {
        e.preventDefault();
        var lines = ['Hi Wilfred, I would like a quote.', 'Name: ' + d.get('name'), 'Phone: ' + d.get('phone')];
        if (d.get('email')) lines.push('Email: ' + d.get('email'));
        lines.push('Service: ' + d.get('service'));
        if (d.get('area')) lines.push('Area: ' + d.get('area'));
        lines.push('Details: ' + d.get('message'));
        note.textContent = 'Opening WhatsApp with your message. Press send there to reach Wilfred.';
        window.location.href = 'https://wa.me/' + form.getAttribute('data-wa') + '?text=' + encodeURIComponent(lines.join('\n'));
        return;
      }
      e.preventDefault();
      note.textContent = 'Sending...';
      fetch(action, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(); form.reset(); note.textContent = 'Thank you. Wilfred will be in touch soon.'; })
        .catch(function () { note.textContent = 'That did not go through. Please call or WhatsApp 065 649 9256.'; });
    });
  }
})();
