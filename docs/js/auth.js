/* WIMVA customer accounts and checkout.
   With a Firebase config (site-src/build.py -> FIREBASE) sign-in uses Firebase Authentication:
   Google, Facebook, Apple and email/password. Without it the page runs in demo mode and keeps
   the profile on this device only (no passwords are stored in demo mode). */
const cfg = JSON.parse(document.getElementById('auth-config').textContent);
const USER_KEY = 'wimva-user';
const ORDERS_KEY = 'wimva-orders';
const DEMO_KEY = 'wimva-demo-accounts';
const live = cfg.firebase && cfg.firebase.apiKey;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const getJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const setJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const currentUser = () => getJSON(USER_KEY, null);
const setUser = (u) => { if (u) setJSON(USER_KEY, u); else localStorage.removeItem(USER_KEY); window.dispatchEvent(new Event('wimva-user')); };
const note = (msg, bad) => { const n = $('acct-note') || $('checkout-note'); if (n) { n.textContent = msg; n.classList.toggle('bad', !!bad); } };

let fb = null; // { auth, mod }
async function firebase() {
  if (!live) return null;
  if (fb) return fb;
  const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const app = await import(base + 'firebase-app.js');
  const mod = await import(base + 'firebase-auth.js');
  const auth = mod.getAuth(app.initializeApp(cfg.firebase));
  mod.onAuthStateChanged(auth, (u) => {
    if (u) {
      const prev = currentUser() || {};
      setUser({ uid: u.uid, name: u.displayName || prev.name || (u.email || '').split('@')[0], email: u.email || '', phone: prev.phone || u.phoneNumber || '',
        provider: (u.providerData[0] && u.providerData[0].providerId || 'password').replace('.com', '') });
    } else setUser(null);
    paint();
  });
  try { await mod.getRedirectResult(auth); } catch (e) { note(friendly(e), true); }
  fb = { auth, mod };
  return fb;
}

const friendly = (e) => {
  const c = (e && e.code) || '';
  if (c.includes('popup-closed')) return 'Sign-in was cancelled.';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'That email and password don’t match an account.';
  if (c.includes('email-already-in-use')) return 'There is already an account with that email. Sign in instead.';
  if (c.includes('weak-password')) return 'Choose a password of at least 8 characters.';
  if (c.includes('account-exists-with-different-credential')) return 'That email is already linked to another sign-in method. Try Google or email.';
  if (c.includes('operation-not-allowed')) return 'This sign-in option isn’t switched on yet.';
  if (c.includes('unauthorized-domain')) return 'This website address isn’t allowed for sign-in yet.';
  return 'Something went wrong. Please try again.';
};

// ---------------- account page ----------------
const nextUrl = () => { const n = new URLSearchParams(location.search).get('next'); return n && /^[\w-]+\.html$/.test(n) ? n : null; };
const afterSignIn = () => { const n = nextUrl(); if (n) location.href = n; else paint(); };

function paint() {
  const u = currentUser();
  if ($('acct-auth')) {
    $('acct-auth').hidden = !!u;
    $('acct-profile').hidden = !u;
    if (u) {
      $('p-name').textContent = (u.name || '').split(' ')[0] || 'there';
      $('p-email').textContent = u.email;
      $('p-provider').textContent = u.provider === 'demo' ? 'Demo account' : 'Signed in with ' + ({ google: 'Google', facebook: 'Facebook', apple: 'Apple', password: 'email' }[u.provider] || u.provider);
      renderOrders(u);
    }
  }
  if ($('checkout-form')) prefill(u);
}

function renderOrders(u) {
  const box = $('orders');
  const list = getJSON(ORDERS_KEY, []).filter((o) => !u || !o.email || o.email.toLowerCase() === (u.email || '').toLowerCase());
  if (!list.length) { box.innerHTML = '<p class="muted">No order requests yet. When you check out, they show up here.</p>'; return; }
  box.innerHTML = list.slice().reverse().map((o) => `
    <details class="order">
      <summary><b>${esc(o.number)}</b><span>${new Date(o.date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })}</span><span>${o.items.reduce((a, b) => a + b.qty, 0)} items</span><b>${o.items.some((i) => i.from) ? 'from ' : ''}${window.WimvaCart.fmt(o.total)}</b><span class="badge out">Sent</span></summary>
      <ul>${o.items.map((i) => `<li><span>${i.qty} × ${esc(i.name)}</span><span>${window.WimvaCart.fmt(i.qty * i.price)}</span></li>`).join('')}</ul>
      <p class="fine">${esc(o.delivery)} · ${esc(o.address)}</p>
    </details>`).join('');
}

if ($('acct-auth')) {
  if (!live) $('acct-demo').hidden = false;
  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
    const which = t.dataset.tab;
    document.querySelectorAll('.tab').forEach((x) => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
    $('form-signin').hidden = which !== 'signin'; $('form-signup').hidden = which !== 'signup';
    $('acct-title').textContent = which === 'signin' ? 'Sign in to WIMVA' : 'Create your WIMVA account';
    note('');
  }));
  if (new URLSearchParams(location.search).get('tab') === 'signup') document.querySelector('[data-tab="signup"]').click();

  document.querySelectorAll('.social-btn').forEach((b) => b.addEventListener('click', async () => {
    const name = { google: 'Google', facebook: 'Facebook', apple: 'Apple' }[b.dataset.provider];
    if (!live) { note(`${name} sign-in will work once WIMVA’s sign-in service is connected. For now, create an account with your email below.`, true); return; }
    try {
      const { auth, mod } = await firebase();
      const p = b.dataset.provider === 'google' ? new mod.GoogleAuthProvider()
        : b.dataset.provider === 'facebook' ? new mod.FacebookAuthProvider()
          : new mod.OAuthProvider('apple.com');
      if (b.dataset.provider === 'apple') { p.addScope('email'); p.addScope('name'); }
      note('Opening ' + name + '...');
      const small = window.matchMedia('(max-width: 700px)').matches;
      if (small) await mod.signInWithRedirect(auth, p);
      else { await mod.signInWithPopup(auth, p); note(''); afterSignIn(); }
    } catch (e) { note(friendly(e), true); }
  }));

  $('form-signup').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target; if (!f.reportValidity()) return;
    const d = Object.fromEntries(new FormData(f));
    if (!live) {
      const accounts = getJSON(DEMO_KEY, {});
      accounts[d.email.toLowerCase()] = { name: d.name, phone: d.phone };
      setJSON(DEMO_KEY, accounts);
      setUser({ uid: 'demo-' + d.email.toLowerCase(), name: d.name, email: d.email, phone: d.phone, provider: 'demo' });
      afterSignIn(); return;
    }
    try {
      const { auth, mod } = await firebase();
      const cred = await mod.createUserWithEmailAndPassword(auth, d.email, d.password);
      await mod.updateProfile(cred.user, { displayName: d.name });
      setUser({ uid: cred.user.uid, name: d.name, email: d.email, phone: d.phone, provider: 'password' });
      afterSignIn();
    } catch (err) { note(friendly(err), true); }
  });

  $('form-signin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target; if (!f.reportValidity()) return;
    const d = Object.fromEntries(new FormData(f));
    if (!live) {
      const acc = getJSON(DEMO_KEY, {})[d.email.toLowerCase()];
      if (!acc) { note('No demo account with that email on this device. Create one first.', true); return; }
      setUser({ uid: 'demo-' + d.email.toLowerCase(), name: acc.name, email: d.email, phone: acc.phone, provider: 'demo' });
      afterSignIn(); return;
    }
    try { const { auth, mod } = await firebase(); await mod.signInWithEmailAndPassword(auth, d.email, d.password); afterSignIn(); }
    catch (err) { note(friendly(err), true); }
  });

  $('forgot').addEventListener('click', async () => {
    const email = $('form-signin').email.value.trim();
    if (!email) { note('Type your email above first, then tap “Forgot your password?”.', true); return; }
    if (!live) { note('Password reset works once sign-in is connected.', true); return; }
    try { const { auth, mod } = await firebase(); await mod.sendPasswordResetEmail(auth, email); note('We’ve emailed you a link to reset your password.'); }
    catch (err) { note(friendly(err), true); }
  });

  $('signout').addEventListener('click', async () => {
    if (live) { const { auth, mod } = await firebase(); await mod.signOut(auth); }
    setUser(null); paint();
  });
}

// ---------------- checkout ----------------
function prefill(u) {
  const f = $('checkout-form'); if (!f) return;
  $('acct-hint').hidden = !!u;
  if (!u) return;
  ['name', 'email', 'phone'].forEach((k) => { if (!f[k].value && u[k]) f[k].value = u[k]; });
}

if ($('checkout-form')) {
  $('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const items = window.WimvaCart.items();
    if (!items.length) { note('Your cart is empty. Add something from the shop first.', true); return; }
    if (!f.reportValidity()) return;
    const d = Object.fromEntries(new FormData(f));
    const now = new Date();
    const number = 'WV-' + now.toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const order = { number, date: now.toISOString(), name: d.name, email: d.email, phone: d.phone, address: d.address, delivery: d.delivery, notes: d.notes || '',
      items: items.map((i) => ({ id: i.id, name: i.name, qty: i.qty, price: i.price, unit: i.unit, from: !!i.from })), total: window.WimvaCart.total() };
    const anyFrom = order.items.some((i) => i.from);
    const orders = getJSON(ORDERS_KEY, []); orders.push(order); setJSON(ORDERS_KEY, orders);

    const lines = [`Hi Wilfred, I would like to place an order. Order ${number}`, ''];
    order.items.forEach((i) => lines.push(`${i.qty} x ${i.name}${i.unit === 'per metre' ? ' (metres)' : ''} - ${i.from ? 'from ' : ''}${window.WimvaCart.fmt(i.qty * i.price)}`));
    lines.push('', `Estimated total: ${anyFrom ? 'from ' : ''}${window.WimvaCart.fmt(order.total)}${anyFrom ? ' (final price after measuring)' : ''}`, `${order.delivery}`, `Name: ${order.name}`, `Phone: ${order.phone}`, `Email: ${order.email}`, `Address: ${order.address}`);
    if (order.notes) lines.push(`Notes: ${order.notes}`);
    const wa = 'https://wa.me/' + cfg.wa + '?text=' + encodeURIComponent(lines.join('\n'));

    if (cfg.formspree) {
      try {
        await fetch('https://formspree.io/f/' + cfg.formspree, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ _subject: 'Shop order ' + number, order: lines.join('\n'), email: order.email }) });
      } catch (err) { /* WhatsApp below still carries the order */ }
    }
    window.WimvaCart.clear();
    $('checkout').hidden = true;
    $('checkout-done').hidden = false;
    $('done-number').textContent = number;
    $('done-wa').href = wa;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.open(wa, '_blank', 'noopener');
  });
}

window.addEventListener('wimva-user', paint);
paint();
if (live) firebase().catch(() => note('Sign-in could not load. Check your connection.', true));
