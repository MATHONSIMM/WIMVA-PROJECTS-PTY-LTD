/* WIMVA shop: cart (saved on this device), cart drawer, shop filters and sorting, quick view, checkout. */
(function () {
  'use strict';
  var KEY = 'wimva-cart';
  var fmt = function (n) {
    try { return new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(n); }
    catch (e) { return 'R ' + Math.round(n); }
  };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var icon = function (d) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = { minus: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/>' };

  // ---- cart store ----
  var read = function () { try { var c = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(c) ? c : []; } catch (e) { return []; } };
  var cart = read();
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} render(); };
  var find = function (id) { for (var i = 0; i < cart.length; i++) if (cart[i].id === id) return cart[i]; return null; };
  var qtyOf = function (id) { var it = find(id); return it ? it.qty : 0; };
  var add = function (p, n) {
    var it = find(p.id);
    if (it) it.qty = Math.min(99, it.qty + (n || 1));
    else cart.push({ id: p.id, name: p.name, price: p.price, unit: p.unit, from: !!p.from, img: p.thumb || p.img, qty: n || 1, stock: p.stock });
    save();
  };
  var setQty = function (id, q) {
    var it = find(id); if (!it) return;
    if (q <= 0) cart = cart.filter(function (x) { return x.id !== id; }); else it.qty = Math.min(99, q);
    save();
  };
  var count = function () { return cart.reduce(function (a, b) { return a + b.qty; }, 0); };
  var total = function () { return cart.reduce(function (a, b) { return a + b.qty * b.price; }, 0); };
  window.WimvaCart = { items: function () { return cart.slice(); }, total: total, clear: function () { cart = []; save(); }, fmt: fmt };
  window.addEventListener('storage', function (e) { if (e.key === KEY) { cart = read(); render(); } });

  // ---- shop data (only on the shop page) ----
  var data = null, byId = {};
  var dataEl = document.getElementById('shop-data');
  if (dataEl) { try { data = JSON.parse(dataEl.textContent); data.products.forEach(function (p) { byId[p.id] = p; }); } catch (e) {} }
  var unitLabel = function (u) { return u === 'per metre' ? ' / metre' : ''; };

  // ---- drawer ----
  var drawer = document.getElementById('cart');
  var scrim = document.querySelector('.cart-scrim');
  var lastFocus = null;
  var openCart = function () {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.removeAttribute('inert'); drawer.setAttribute('aria-hidden', 'false');
    drawer.classList.add('is-open'); if (scrim) scrim.hidden = false;
    document.body.classList.add('cart-lock');
    var c = drawer.querySelector('.cart-close'); if (c) c.focus();
  };
  var closeCart = function () {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); drawer.setAttribute('inert', '');
    if (scrim) scrim.hidden = true;
    document.body.classList.remove('cart-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  document.querySelectorAll('.cart-btn').forEach(function (b) { b.addEventListener('click', openCart); });
  if (drawer) drawer.querySelector('.cart-close').addEventListener('click', closeCart);
  if (scrim) scrim.addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCart(); });

  var stepper = function (id, q, small) {
    return '<div class="stepper' + (small ? ' sm' : '') + '" data-id="' + esc(id) + '">' +
      '<button type="button" data-step="-1" aria-label="Remove one">' + icon(I.minus) + '</button>' +
      '<span aria-live="polite">' + q + '</span>' +
      '<button type="button" data-step="1" aria-label="Add one">' + icon(I.plus) + '</button></div>';
  };

  var renderDrawer = function () {
    var list = document.getElementById('cart-items'); if (!list) return;
    if (!cart.length) {
      list.innerHTML = '<div class="cart-empty">' + icon(I.cart) + '<p><b>Your cart is empty.</b> Browse the shop and add windows, doors, patio rooms and more.</p></div>';
    } else {
      list.innerHTML = cart.map(function (it) {
        return '<div class="cart-item">' +
          '<img src="' + esc(it.img) + '" alt="" width="72" height="72" loading="lazy">' +
          '<div class="ci-body"><p class="ci-name">' + esc(it.name) + '</p>' +
          '<p class="ci-price">' + (it.from ? 'From ' : '') + fmt(it.price) + unitLabel(it.unit) + (it.stock === 'out' ? ' <span class="ci-tag">Built to order</span>' : '') + '</p>' +
          stepper(it.id, it.qty, true) + '</div>' +
          '<div class="ci-side"><b>' + (it.from ? '<small>from</small> ' : '') + fmt(it.price * it.qty) + '</b><button type="button" class="ci-remove" data-remove="' + esc(it.id) + '" aria-label="Remove ' + esc(it.name) + '">' + icon(I.trash) + '</button></div>' +
          '</div>';
      }).join('');
    }
    var st = document.getElementById('cart-subtotal'); if (st) st.textContent = (cart.some(function (x) { return x.from; }) ? 'From ' : '') + fmt(total());
    var co = drawer && drawer.querySelector('.cart-checkout');
    if (co) co.classList.toggle('is-disabled', !cart.length);
  };

  var renderBadges = function () {
    var n = count();
    document.querySelectorAll('.cart-count').forEach(function (b) { b.textContent = n > 99 ? '99+' : n; b.hidden = n === 0; });
    document.querySelectorAll('.cart-btn').forEach(function (b) { b.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items')); });
  };

  // product card buttons: "Add to cart" or a stepper when already in the cart
  var actionsHtml = function (p) {
    var q = qtyOf(p.id);
    if (!q) return '<button type="button" class="btn btn-navy add-btn" data-add="' + esc(p.id) + '">' + icon(I.plus) + (p.stock === 'out' ? 'Order to build' : 'Add to cart') + '</button>';
    return stepper(p.id, q) + '<button type="button" class="view-cart" data-open-cart>In cart &middot; view</button>';
  };
  var renderCards = function () {
    document.querySelectorAll('.p-card').forEach(function (card) {
      var p = byId[card.getAttribute('data-id')]; if (!p) return;
      card.querySelector('[data-actions]').innerHTML = actionsHtml(p);
    });
    if (quickId) { var qa = document.getElementById('quick-actions'); if (qa) qa.innerHTML = actionsHtml(byId[quickId]); }
  };

  var bumped = null;
  var render = function () {
    renderBadges(); renderDrawer(); renderCards(); renderCheckout();
    if (bumped) { document.querySelectorAll('.cart-btn').forEach(function (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }); bumped = null; }
  };

  // one click handler for every cart control on the page
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add],[data-step],[data-remove],[data-open-cart]');
    if (!t) return;
    if (t.hasAttribute('data-add')) { var p = byId[t.getAttribute('data-add')]; if (p) { bumped = true; add(p, 1); toast(p.name + ' added to your cart'); } }
    else if (t.hasAttribute('data-step')) { var id = t.closest('.stepper').getAttribute('data-id'); var it = find(id); if (it) { setQty(id, it.qty + (+t.getAttribute('data-step'))); } }
    else if (t.hasAttribute('data-remove')) setQty(t.getAttribute('data-remove'), 0);
    else if (t.hasAttribute('data-open-cart')) { var q = document.getElementById('quick'); if (q && q.open) q.close(); openCart(); }
  });

  // small confirmation message
  var toastEl = null, toastT = null;
  var toast = function (msg) {
    if (!toastEl) {
      toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = esc(msg) + ' <button type="button" data-open-cart>View cart</button>';
    toastEl.classList.add('is-on'); clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  };

  // ---- shop filters ----
  var grid = document.getElementById('p-grid');
  var quickId = null;
  if (grid && data) {
    var q = document.getElementById('shop-q'), stockSel = document.getElementById('shop-stock'), sortSel = document.getElementById('shop-sort');
    var chips = document.querySelectorAll('.shop-types .chip');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.p-card'));
    var type = 'all';
    var params = new URLSearchParams(location.search);
    if (params.get('q')) q.value = params.get('q');
    if (params.get('type')) type = params.get('type');
    if (params.get('stock')) stockSel.value = params.get('stock');
    if (params.get('sort')) sortSel.value = params.get('sort');

    var apply = function (push) {
      var term = q.value.trim().toLowerCase();
      var words = term.split(/\s+/).filter(Boolean);
      var stock = stockSel.value, sort = sortSel.value;
      chips.forEach(function (c) { var on = c.getAttribute('data-type') === type; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = 0;
      cards.forEach(function (c) {
        var p = byId[c.getAttribute('data-id')];
        var hay = (p.name + ' ' + p.typeName + ' ' + p.desc).toLowerCase();
        var ok = (type === 'all' || p.type === type) && (stock === 'all' || p.stock === stock) && words.every(function (w) { return hay.indexOf(w) > -1; });
        c.hidden = !ok; if (ok) shown++;
      });
      var cmp = {
        featured: function (a, b) { return a.order - b.order; },
        az: function (a, b) { return a.name.localeCompare(b.name); },
        za: function (a, b) { return b.name.localeCompare(a.name); },
        'price-asc': function (a, b) { return a.price - b.price; },
        'price-desc': function (a, b) { return b.price - a.price; },
        'new': function (a, b) { return b.added.localeCompare(a.added) || a.order - b.order; },
        old: function (a, b) { return a.added.localeCompare(b.added) || a.order - b.order; }
      }[sort] || function () { return 0; };
      cards.map(function (c) { var d = c.dataset; return { el: c, order: +d.order, name: byId[d.id].name, price: +d.price, added: d.added }; })
        .sort(cmp).forEach(function (x) { grid.appendChild(x.el); });
      document.getElementById('shop-count').textContent = shown === cards.length ? cards.length + ' products' : shown + ' of ' + cards.length + ' products';
      document.getElementById('shop-empty').hidden = shown !== 0;
      if (push) {
        var sp = new URLSearchParams();
        if (term) sp.set('q', term); if (type !== 'all') sp.set('type', type);
        if (stock !== 'all') sp.set('stock', stock); if (sort !== 'featured') sp.set('sort', sort);
        var qs = sp.toString(); history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
      }
    };
    var debounce = null;
    q.addEventListener('input', function () { clearTimeout(debounce); debounce = setTimeout(function () { apply(true); }, 120); });
    stockSel.addEventListener('change', function () { apply(true); });
    sortSel.addEventListener('change', function () { apply(true); });
    chips.forEach(function (c) { c.addEventListener('click', function () { type = c.getAttribute('data-type'); apply(true); }); });
    document.getElementById('shop-reset').addEventListener('click', function () { q.value = ''; type = 'all'; stockSel.value = 'all'; sortSel.value = 'featured'; apply(true); });
    apply(false);

    // quick view
    var dlg = document.getElementById('quick');
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-quick]'); if (!b || !dlg || !dlg.showModal) return;
      var p = byId[b.closest('.p-card').getAttribute('data-id')]; quickId = p.id;
      document.getElementById('quick-img').src = p.img; document.getElementById('quick-img').alt = p.name;
      document.getElementById('quick-type').textContent = p.typeName;
      document.getElementById('quick-name').textContent = p.name;
      document.getElementById('quick-desc').textContent = p.desc;
      document.getElementById('quick-stock').innerHTML = p.stock === 'in' ? '<span class="badge in">In stock</span>' : '<span class="badge out">Out of stock</span> We build it to order, usually in 2 to 3 weeks.';
      document.getElementById('quick-price').innerHTML = (p.from ? '<span class="from">From</span> ' : '') + '<b>' + fmt(p.price) + '</b>' + (p.unit === 'per metre' ? ' <small>/ metre</small>' : '');
      document.getElementById('quick-note').textContent = p.basis + (p.from ? ' We measure on site and confirm the final price in your quote.' : '') + (data.demo ? ' Demo price for display.' : '');
      document.getElementById('quick-actions').innerHTML = actionsHtml(p);
      dlg.showModal();
    });
    if (dlg) {
      dlg.querySelector('.quick-close').addEventListener('click', function () { dlg.close(); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', function () { quickId = null; });
    }
  }

  // ---- checkout ----
  var renderCheckout = function () {
    var box = document.getElementById('summary-items'); if (!box) return;
    if (!cart.length) box.innerHTML = '<p class="cart-empty-sm">Your cart is empty. <a href="shop.html">Go to the shop</a>.</p>';
    else box.innerHTML = cart.map(function (it) {
      return '<div class="s-item"><img src="' + esc(it.img) + '" alt="" width="56" height="56"><div><p class="ci-name">' + esc(it.name) + '</p>' +
        stepper(it.id, it.qty, true) + '</div><b>' + (it.from ? '<small>from</small> ' : '') + fmt(it.qty * it.price) + '</b></div>';
    }).join('');
    var anyFrom = cart.some(function (x) { return x.from; });
    document.getElementById('summary-total').textContent = (anyFrom ? 'From ' : '') + fmt(total());
    var sl = document.getElementById('summary-label'); if (sl) sl.textContent = anyFrom ? 'Estimated total (starting price)' : 'Total';
  };

  // header: show the signed-in customer's initial on the account button
  var paintUser = function () {
    var u = null; try { u = JSON.parse(localStorage.getItem('wimva-user')); } catch (e) {}
    document.querySelectorAll('.account-btn').forEach(function (a) {
      var s = a.querySelector('.acct-initial');
      if (u && u.name) { s.textContent = u.name.trim().charAt(0).toUpperCase(); s.hidden = false; a.classList.add('signed-in'); a.setAttribute('aria-label', 'My account (' + u.name + ')'); }
      else { s.hidden = true; a.classList.remove('signed-in'); a.setAttribute('aria-label', 'My account'); }
    });
  };
  window.addEventListener('wimva-user', paintUser);
  window.addEventListener('storage', function (e) { if (e.key === 'wimva-user') paintUser(); });
  paintUser();

  render();
})();
