"""Build the WIMVA website into docs/.

Every page gets the same static header and footer (no JavaScript injection),
so the footer always sits at the bottom and nothing depends on scripts to show.

Page bodies live in site-src/pages/<name>.html. The first line is a comment
holding JSON meta: {"title": ..., "description": ..., "nav": ..., "h1": ...}
Tokens you can use inside a page body:
  {{img slug|sizes|class|alt}}   responsive WebP image from docs/img (alt defaults to the photo title)
  {{icon name}}                  inline SVG icon
  {{wa Text for the message}}    WhatsApp link with a prefilled message
  {{gallery}}                    the full project gallery, generated from images.json
Run: python3 site-src/build.py   (after python3 site-src/images.py when photos change)
"""
import html, json, os, re, datetime
import products as catalogue
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(os.path.dirname(HERE), 'docs')
SITE = 'https://mathonsimm.github.io/wimva-projects-pty-ltd/'
PHONE, PHONE_INTL, EMAIL = '065 649 9256', '27656499256', 'enquiries@wimvaprojects.co.za'
# Paste your Formspree form ID here (e.g. 'xayzabcd') to receive contact-form emails.
# While it is empty the form opens WhatsApp with the message filled in instead.
FORMSPREE_ID = ''

# Customer sign-in (Google, Facebook, Apple, email) runs on Firebase Authentication.
# Paste the web app config from the Firebase console here, e.g.
# FIREBASE = {"apiKey": "...", "authDomain": "wimva-xxxx.firebaseapp.com", "projectId": "wimva-xxxx", "appId": "..."}
# These values are public by design (they identify the project, they are not secrets).
# While it is empty the account page runs in demo mode: accounts are saved on the visitor's device only.
FIREBASE = {}

IMAGES = {o['slug']: o for o in json.load(open(os.path.join(HERE, 'images.json')))}

# Photos kept off the gallery: phone-screen leftovers, near-duplicates, product renders,
# and a few pictures whose origin should be confirmed before showing them as WIMVA work.
GALLERY_EXCLUDE = {
    'dark-bronze-aluminium-bifold-door-4-panel-residential-exterior',       # same door as the 1600px photo, has a phone button on it
    'anthracite-aluminium-top-hung-window-duplicate-angle-wimva',
    'anthracite-aluminium-door-installation-brick-wall-construction-site-wimva',  # phone button on the photo
    'black-steel-louvre-carport-pergola-arabic-modern-residential-completed',  # confirm origin
    'steel-laser-cut-geometric-gate-pergola-under-construction-arabic-villa',  # confirm origin
    'exposed-steel-beam-ceiling-industrial-interior-pendant-lights',          # confirm origin
    'exterior-water-feature-stone-wall-glass-basin-residential',               # confirm origin
}
CATS = [('aluminium', 'Aluminium windows & doors'), ('stairs', 'Glass balustrades & stairs'),
        ('steel', 'Steel & welding'), ('outdoor', 'Patios & roofs')]

NAV = [('index', 'index.html', 'Home'), ('services', 'services.html', 'Services'), ('gallery', 'gallery.html', 'Projects'),
       ('shop', 'shop.html', 'Shop'), ('about', 'about.html', 'About'), ('contact', 'contact.html', 'Contact')]

# Services menu: (slug, menu name, one-line description). Each has its own page: service-<slug>.html
SERVICES = [
    ('aluminium', 'Aluminium windows & doors', 'Top-hung, sliding, pivot and bi-fold'),
    ('glass', 'Glass balustrades & staircases', 'Frameless glass and steel stairs'),
    ('steel', 'Welding & metal fabrication', 'Gates, burglar bars, railings, repairs'),
    ('outdoor', 'Carports, patios & roofs', 'Carports, enclosures and skylights'),
    ('furniture', 'Furniture & cabinetry', 'Kitchens, wardrobes, office furniture'),
    ('carpentry', 'Carpentry & woodwork', 'Doors, frames, ceilings, shelving'),
    ('renovations', 'Renovations & maintenance', 'Kitchens, bathrooms, tiling, painting'),
    ('building', 'Building & construction', 'Houses, extensions, garages, walls'),
]

def others(current):
    links = ''.join(f'<a href="service-{s}.html">{html.escape(n)}</a>' for s, n, _ in SERVICES if s != current)
    return (f'<section class="others"><div class="wrap others-row"><p class="others-h">Other services</p>'
            f'<div class="others-links">{links}</div></div></section>')

ICONS = {
    'phone': '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 7 7L16 14l5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
    'mail': '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/>',
    'pin': '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'prev': '<path d="M15 5l-7 7 7 7"/>',
    'next': '<path d="M9 5l7 7-7 7"/>',
    'close': '<path d="M6 6l12 12M18 6 6 18"/>',
    'menu': '<path d="M4 7h16M4 12h16M4 17h16"/>',
    'pause': '<path d="M9 6v12M15 6v12"/>',
    'play': '<path d="M8 5v14l11-7Z"/>',
    'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    'moon': '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
    'install': '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 19h14"/>',
    'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'cart': '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20.5" r="1.3"/><circle cx="17" cy="20.5" r="1.3"/>',
    'search': '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    'minus': '<path d="M5 12h14"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'trash': '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    'google': '<path d="M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.1a4.4 4.4 0 0 1-1.9 2.9v2.4h3.1c1.8-1.7 2.7-4.1 2.7-7Z" fill="#4285F4" stroke="none"/><path d="M12 21.5c2.6 0 4.7-.9 6.3-2.3l-3.1-2.4c-.9.6-2 .9-3.2.9-2.5 0-4.6-1.7-5.3-3.9H3.5v2.5A9.5 9.5 0 0 0 12 21.5Z" fill="#34A853" stroke="none"/><path d="M6.7 13.8a5.7 5.7 0 0 1 0-3.6V7.7H3.5a9.5 9.5 0 0 0 0 8.6l3.2-2.5Z" fill="#FBBC05" stroke="none"/><path d="M12 6.3c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9.5 9.5 0 0 0 3.5 7.7l3.2 2.5C7.4 8 9.5 6.3 12 6.3Z" fill="#EA4335" stroke="none"/>',
    'facebook': '<path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12Z" fill="#1877F2" stroke="none"/>',
    'apple': '<path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7a4.6 4.6 0 0 0-3.6-1.9c-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.2-.9a4.8 4.8 0 0 0-4 2.5c-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4a10 10 0 0 0 1.3-2.8 4.3 4.3 0 0 1-2.4-3.9ZM14 5.4a4.3 4.3 0 0 0 1-3.1 4.4 4.4 0 0 0-2.9 1.5 4.1 4.1 0 0 0-1 3 3.7 3.7 0 0 0 2.9-1.4Z" fill="currentColor" stroke="none"/>',
    'whatsapp': '<path d="M4 20l1.3-4A8 8 0 1 1 8.3 19Z"/><path d="M9.2 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .4-.1.6l-.5.6c.6 1.2 1.6 2.1 2.8 2.7l.6-.6c.2-.2.4-.2.6-.1l1.5.7c.2.1.3.3.3.5v.5c0 .3-.1.6-.5.8-.6.4-1.5.6-2.6.2a8.6 8.6 0 0 1-4.6-4.4c-.4-1-.3-2 .1-2.9Z"/>',
}

def icon(name, cls='ic'):
    return f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>'

def wa(text):
    return f'https://wa.me/{PHONE_INTL}?text={quote(text)}'

def img(slug, sizes='100vw', cls='', alt=None, eager=False, extra=''):
    o = IMAGES[slug]
    srcset = ', '.join(f'img/{slug}-{w}.webp {w}w' for w in o['widths'])
    mid = next((w for w in o['widths'] if w >= 800), o['widths'][-1])
    alt = o['title'] if alt is None else alt
    load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    c = f' class="{cls}"' if cls else ''
    return (f'<img{c} src="img/{slug}-{mid}.webp" srcset="{srcset}" sizes="{sizes}" width="{o["w"]}" height="{o["h"]}" '
            f'alt="{html.escape(alt)}" {load}{extra}>')

NOUNS = {'window', 'windows', 'door', 'doors', 'staircase', 'balustrade', 'carport', 'enclosure', 'skylight', 'canopy',
         'frame', 'frames', 'railing', 'stairs', 'pergola', 'panel', 'unit', 'landing'}

def caption(o):
    """Short, human caption from the descriptive file name."""
    words = o['title'].split()
    for k, w in enumerate(words):
        if w.lower() in NOUNS:
            words = words[:max(k + 1, 2)]; break
    text = ' '.join(words)
    if any(x in o['slug'] for x in ('under-construction', 'prepped', 'fabrication', 'formwork')):
        text += ', in progress'
    return text

def gallery():
    items = [o for o in IMAGES.values() if o['cat'] in dict(CATS) and o['slug'] not in GALLERY_EXCLUDE]
    order = {c: i for i, (c, _) in enumerate(CATS)}
    items.sort(key=lambda o: (order[o['cat']], -o['w']))
    chips = ['<button type="button" class="chip is-on" data-filter="all" aria-pressed="true">All <span>' + str(len(items)) + '</span></button>']
    for c, label in CATS:
        n = sum(o['cat'] == c for o in items)
        chips.append(f'<button type="button" class="chip" data-filter="{c}" aria-pressed="false">{label} <span>{n}</span></button>')
    cards = []
    for o in items:
        big = o['widths'][-1]
        cards.append(f'<figure class="g-item" data-cat="{o["cat"]}"><a href="img/{o["slug"]}-{big}.webp" data-w="{o["w"]}" data-h="{o["h"]}">'
                     f'{img(o["slug"], "(min-width: 1100px) 340px, (min-width: 700px) 45vw, 92vw")}</a>'
                     f'<figcaption>{html.escape(caption(o))}</figcaption></figure>')
    return (f'<div class="chips" role="group" aria-label="Filter projects">{"".join(chips)}</div>'
            f'<div class="g-grid" id="gallery">{"".join(cards)}</div>')

def rand(n):
    return 'R\u00a0' + f'{n:,.0f}'.replace(',', '\u00a0')

def shop_grid():
    types = dict(catalogue.TYPES)
    cards = []
    for i, p in enumerate(catalogue.PRODUCTS):
        stock = '<span class="badge in">In stock</span>' if p['stock'] == 'in' else '<span class="badge out">Built to order</span>'
        unit = '<span class="from">From</span> ' if p['from'] else ''
        suffix = ' <small>/ metre</small>' if p['unit'] == 'per metre' else ''
        cards.append(f'''<article class="p-card" data-id="{p['id']}" data-name="{html.escape(p['name'].lower())}" data-type="{p['type']}" data-price="{p['price']}" data-stock="{p['stock']}" data-added="{p['added']}" data-order="{i}">
  <button type="button" class="p-media" data-quick aria-label="Quick view: {html.escape(p['name'])}">{img(p['img'], '(min-width: 1200px) 280px, (min-width: 700px) 30vw, 46vw')}{stock}</button>
  <div class="p-body">
    <p class="p-type">{types[p['type']]}</p>
    <h3 class="p-name"><button type="button" data-quick>{html.escape(p['name'])}</button></h3>
    <p class="p-price">{unit}<b>{rand(p['price'])}</b>{suffix}</p>
    <p class="p-basis">{'Depends on size and type' if p['from'] else 'Fixed price'}</p>
    <div class="p-actions" data-actions></div>
  </div>
</article>''')
    data = {'demo': catalogue.DEMO_PRICES, 'types': catalogue.TYPES, 'products': [
        dict(p, img=f"img/{p['img']}-{next((w for w in IMAGES[p['img']]['widths'] if w >= 800), IMAGES[p['img']]['widths'][-1])}.webp",
             thumb=f"img/{p['img']}-{IMAGES[p['img']]['widths'][0]}.webp", typeName=types[p['type']]) for p in catalogue.PRODUCTS]}
    chips = '<button type="button" class="chip is-on" data-type="all" aria-pressed="true">All</button>' + ''.join(
        f'<button type="button" class="chip" data-type="{k}" aria-pressed="false">{v}</button>' for k, v in catalogue.TYPES)
    return (f'<div class="chips shop-types" role="group" aria-label="Product type">{chips}</div>'
            f'<div class="p-grid" id="p-grid">{"".join(cards)}</div>'
            f'<script id="shop-data" type="application/json">{json.dumps(data)}</script>')

def header(active, svc=''):
    items = []
    for key, href, label in NAV:
        cur = ' aria-current="page"' if key == active else ''
        if key != 'services':
            items.append(f'<li><a href="{href}"{cur}>{label}</a></li>'); continue
        menu = ''.join(f'<li><a href="service-{s}.html"{" aria-current=\"page\"" if s == svc else ""}><b>{html.escape(n)}</b><span>{html.escape(d)}</span></a></li>'
                       for s, n, d in SERVICES)
        items.append(f'''<li class="has-menu">
        <a href="{href}" class="menu-top"{cur}>{label}</a><button type="button" class="menu-caret" aria-expanded="false" aria-controls="svc-menu"><span class="sr">Show services</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        <div class="mega" id="svc-menu">
          <div class="mega-inner">
            <ul class="mega-list">{menu}</ul>
            <a class="mega-aside" href="contact.html">
              {img('anthracite-aluminium-panoramic-window-5-pane-installer-on-site-wimva', '260px', 'mega-img', '')}
              <span><b>Not sure what you need?</b>Send us photos of the job and we&rsquo;ll tell you.</span>
            </a>
          </div>
          <a class="mega-all" href="services.html">All services {icon('arrow')}</a>
        </div>
      </li>''')
    links = ''.join(items)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap head-row">
    <a class="brand" href="index.html" aria-label="WIMVA Projects home"><img src="images/Logo.png" width="372" height="170" alt="WIMVA Projects (Pty) Ltd"></a>
    <nav class="nav" id="nav" aria-label="Main">
      <ul>{links}</ul>
      <a class="nav-phone" href="tel:+{PHONE_INTL}">{icon('phone')} {PHONE}</a>
      <button class="nav-install install-btn" type="button" hidden>{icon('install')} Install the WIMVA app</button>
    </nav>
    <div class="head-tools">
      <button class="icon-btn install-btn" type="button" hidden aria-label="Install the WIMVA app" title="Install the WIMVA app">{icon('install')}</button>
      <a class="icon-btn account-btn" href="account.html" aria-label="My account" title="My account">{icon('user')}<span class="acct-initial" hidden></span></a>
      <button class="icon-btn cart-btn" type="button" aria-label="Cart" title="Cart" aria-controls="cart">{icon('cart')}<span class="cart-count" hidden>0</span></button>
      <button class="icon-btn theme-btn" type="button" aria-label="Switch to dark mode" title="Light or dark">{icon('sun', 'ic sun')}{icon('moon', 'ic moon')}</button>
    </div>
    <a class="btn btn-gold head-cta" href="contact.html">Get a quote</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">{icon('menu')}<span class="sr">Menu</span></button>
  </div>
</header>'''

def footer():
    year = datetime.date.today().year
    return f'''<section class="cta-band">
  <div class="wrap cta-row">
    <p class="cta-line">Let&rsquo;s build something<br>that works.</p>
    <div class="cta-actions">
      <a class="btn btn-gold" href="contact.html">Request a quote {icon('arrow')}</a>
      <a class="btn btn-line-light" href="{wa('Hi Wilfred, I would like a quote from WIMVA Projects.')}">{icon('whatsapp')} WhatsApp Wilfred</a>
    </div>
  </div>
</section>
<footer class="site-foot">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <img src="images/Logo.png" width="372" height="170" alt="WIMVA Projects (Pty) Ltd" loading="lazy">
      <p>Furniture, carpentry, welding, aluminium and glass, renovations and building work. Made to specification, supplied and installed across Gauteng.</p>
    </div>
    <div>
      <h2 class="foot-h">Pages</h2>
      <ul class="foot-list">{''.join(f'<li><a href="{h}">{l}</a></li>' for _, h, l in NAV)}</ul>
    </div>
    <div>
      <h2 class="foot-h">Talk to Wilfred</h2>
      <ul class="foot-list foot-contact">
        <li><a href="tel:+{PHONE_INTL}">{icon('phone')} {PHONE}</a></li>
        <li><a href="{wa('Hi Wilfred, I have a question for WIMVA Projects.')}">{icon('whatsapp')} WhatsApp</a></li>
        <li><a href="mailto:{EMAIL}">{icon('mail')} {EMAIL}</a></li>
        <li>{icon('pin')} Gauteng, South Africa</li>
      </ul>
    </div>
    <div>
      <h2 class="foot-h">Hours</h2>
      <dl class="hours"><dt>Mon&ndash;Fri</dt><dd>07:30&ndash;17:00</dd><dt>Saturday</dt><dd>08:00&ndash;13:00</dd><dt>Sunday</dt><dd>Closed</dd></dl>
    </div>
  </div>
  <div class="wrap foot-base"><span>&copy; {year} WIMVA Projects (Pty) Ltd</span><span>Building. Creating. Transforming.</span></div>
</footer>'''

LD = {
    '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', 'name': 'WIMVA Projects (Pty) Ltd',
    'url': SITE, 'telephone': '+' + PHONE_INTL, 'email': EMAIL, 'image': SITE + 'img/patio-enclosure-og.jpg',
    'logo': SITE + 'images/Logo.png', 'areaServed': 'Gauteng, South Africa',
    'address': {'@type': 'PostalAddress', 'addressRegion': 'Gauteng', 'addressCountry': 'ZA'},
    'openingHoursSpecification': [
        {'@type': 'OpeningHoursSpecification', 'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], 'opens': '07:30', 'closes': '17:00'},
        {'@type': 'OpeningHoursSpecification', 'dayOfWeek': 'Saturday', 'opens': '08:00', 'closes': '13:00'}],
}

AUTH_TAGS = ''  # set in main()
THEME_JS = """<script>(function(){var t;try{t=localStorage.getItem('wimva-theme')}catch(e){}if(t!=='dark'&&t!=='light')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)})()</script>"""

def page(name, meta, body):
    canon = SITE + ('' if name == 'index' else name + '.html')
    ld = f'<script type="application/ld+json">{json.dumps(LD)}</script>' if name in ('index', 'contact') else ''
    preload = ''
    m = re.search(r'<img[^>]*fetchpriority="high"[^>]*srcset="([^"]+)"[^>]*sizes="([^"]+)"', body)
    if m:
        preload = f'<link rel="preload" as="image" imagesrcset="{m.group(1)}" imagesizes="{m.group(2)}">'
    robots = '<meta name="robots" content="noindex">' if name == '404' else ''
    return f'''<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(meta['title'])}</title>
<meta name="description" content="{html.escape(meta['description'])}">
{robots}<link rel="canonical" href="{canon}">
<meta property="og:type" content="website"><meta property="og:site_name" content="WIMVA Projects">
<meta property="og:title" content="{html.escape(meta['title'])}"><meta property="og:description" content="{html.escape(meta['description'])}">
<meta property="og:url" content="{canon}"><meta property="og:image" content="{SITE}img/patio-enclosure-og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1B2B5E">
<meta name="color-scheme" content="light dark">
{THEME_JS}
<link rel="icon" type="image/png" href="img/favicon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="WIMVA"><meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="preload" href="fonts/archivo-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
{preload}<link rel="stylesheet" href="css/wimva.css?v={VERSION}">
{ld}
</head>
<body class="pg-{name}">
{header(meta.get('nav', name), meta.get('svc', ''))}
<main id="main">
{body}
</main>
{footer()}
<div class="wa-float" id="wa-float">
  <div class="wa-bubble" role="status" aria-live="polite">
    <button type="button" class="wa-bubble-x" aria-label="Hide message">{icon('close')}</button>
    <p class="wa-line">Got a project? Let&rsquo;s talk.</p>
  </div>
  <a class="wa-btn" href="{wa('Hi Wilfred, I am on the WIMVA website (' + meta['title'].split('|')[0].strip() + ') and I would like some help.')}" target="_blank" rel="noopener" aria-label="Chat to WIMVA on WhatsApp">
    <span class="wa-ring" aria-hidden="true"></span><span class="wa-ring r2" aria-hidden="true"></span>
    <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.7c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7Zm5.9-8c-.3-.2-1.9-1-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.5 4.9 2 .9 2.8.9 3.8.8.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5l-.6-.4Z"/></svg>
  </a>
</div>
<aside class="cart" id="cart" aria-label="Your cart" aria-hidden="true" inert>
  <div class="cart-head"><h2>Your cart</h2><button type="button" class="icon-btn cart-close" aria-label="Close cart">{icon('close')}</button></div>
  <div class="cart-items" id="cart-items"></div>
  <div class="cart-foot">
    <div class="cart-row"><span>Subtotal</span><b id="cart-subtotal">R 0</b></div>
    <p class="cart-note">{'Demo prices for display. ' if catalogue.DEMO_PRICES else ''}“From” prices depend on your sizes. Delivery and installation are quoted with your order.</p>
    <a class="btn btn-gold cart-checkout" href="checkout.html">Checkout {icon('arrow')}</a>
    <a class="cart-shop" href="shop.html">Continue shopping</a>
  </div>
</aside>
<div class="cart-scrim" hidden></div>
<dialog class="install-help" id="install-help" aria-labelledby="ih-title">
  <h2 id="ih-title">Add WIMVA to your home screen</h2>
  <ol><li>Tap the <b>Share</b> button in Safari.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. WIMVA opens like an app.</li></ol>
  <form method="dialog"><button class="btn btn-navy">Got it</button></form>
</dialog>
<script src="js/wimva.js?v={VERSION}" defer></script>
<script src="js/shop.js?v={VERSION}" defer></script>{AUTH_TAGS if name in ('account', 'checkout') else ''}
</body>
</html>
'''

VERSION = datetime.datetime.now().strftime('%Y%m%d%H%M')

def render_tokens(body):
    def rep(m):
        kind, arg = m.group(1), (m.group(2) or '').strip()
        if kind == 'icon': return icon(arg)
        if kind == 'wa': return wa(arg)
        if kind == 'gallery': return gallery()
        if kind == 'others': return others(arg)
        if kind == 'shopgrid': return shop_grid()
        if kind == 'demo': return ('<p class="demo-note"><b>Demo prices.</b> Prices are for display while the shop is being set up. Your final price is confirmed in your quote.</p>' if catalogue.DEMO_PRICES else '')
        if kind == 'formspree': return f'https://formspree.io/f/{FORMSPREE_ID}' if FORMSPREE_ID else ''
        if kind in ('img', 'imgeager'):
            parts = arg.split('|') + ['', '', '']
            return img(parts[0].strip(), parts[1].strip() or '100vw', parts[2].strip(), parts[3].strip() or None, eager=(kind == 'imgeager'))
        raise ValueError(kind)
    body = re.sub(r'\{\{(imgeager|img|icon|wa|gallery|formspree|others|shopgrid|demo)\s*([^}]*)\}\}', rep, body)
    for k, v in {'PHONE': PHONE, 'PHONE_INTL': PHONE_INTL, 'EMAIL': EMAIL}.items():
        body = body.replace('%' + k + '%', v)
    return body

def main():
    global AUTH_TAGS
    AUTH_TAGS = (f'\n<script id="auth-config" type="application/json">{json.dumps({"firebase": FIREBASE, "wa": PHONE_INTL, "formspree": FORMSPREE_ID})}</script>'
                 f'\n<script type="module" src="js/auth.js?v={VERSION}"></script>')
    pages_dir = os.path.join(HERE, 'pages')
    built = []
    for fn in sorted(os.listdir(pages_dir)):
        if not fn.endswith('.html'): continue
        name = fn[:-5]
        raw = open(os.path.join(pages_dir, fn), encoding='utf-8').read()
        m = re.match(r'<!--\s*(\{.*?\})\s*-->\s*', raw, re.S)
        meta = json.loads(m.group(1))
        out = page(name, meta, render_tokens(raw[m.end():]))
        open(os.path.join(DOCS, fn), 'w', encoding='utf-8').write(out)
        built.append(name)
    urls = ''.join(f'<url><loc>{SITE}{"" if n == "index" else n + ".html"}</loc></url>' for n in built if n != '404')
    open(os.path.join(DOCS, 'sitemap.xml'), 'w').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    # service worker: caches the pages, styles and fonts so the installed app opens fast and works offline
    core = ['./', 'index.html'] + [f'{n}.html' for n in built] + ['css/wimva.css?v=' + VERSION, 'js/wimva.js?v=' + VERSION, 'js/shop.js?v=' + VERSION, 'js/auth.js?v=' + VERSION,
            'site.webmanifest', 'images/Logo.png', 'img/favicon.png', 'img/icon-192.png'] + \
           ['fonts/' + f for f in sorted(os.listdir(os.path.join(DOCS, 'fonts')))]
    core = list(dict.fromkeys(core))
    sw = open(os.path.join(HERE, 'sw.template.js')).read().replace('__VERSION__', VERSION).replace('__CORE__', json.dumps(core))
    open(os.path.join(DOCS, 'sw.js'), 'w').write(sw)
    open(os.path.join(DOCS, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n')
    print('built', built)

if __name__ == '__main__':
    main()
