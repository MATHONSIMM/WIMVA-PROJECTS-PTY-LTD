"""Prepare WIMVA photos for the website.
- crops the black bands (and app buttons) around phone screenshots
- skips exact duplicates and stock images that are not WIMVA's own work
- writes WebP at several widths, never larger than the original (no upscaling = no blur)
- writes site-src/images.json (category, title, sizes) used by the page builder
Run: python3 site-src/images.py
"""
import hashlib, json, os, re
from PIL import Image, ImageOps, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs', 'images')
OUT = os.path.join(ROOT, 'docs', 'img')
WIDTHS = [480, 800, 1200, 1600]

# Not WIMVA's own work (stock / tiny placeholders) - never shown as projects
SKIP = {'building-construction.jpg', 'carpentry-woodwork.jpg', 'furniture-manufacturing.jpg', 'main-building.jpg',
        'renovations-property-improvements.jpg', 'welding-metal-fabrication.jpg', 'wimva-logo.jpg'}

def category(name):
    n = name.lower()
    if 'smoker' in n or 'product-render' in n or 'product-yard' in n: return 'products'
    if 'patio' in n or 'canopy' in n or 'skylight' in n or 'water-feature' in n: return 'outdoor'
    if 'aluminium' in n: return 'aluminium'
    if 'staircase' in n or 'balustrade' in n: return 'stairs'
    return 'steel'

TITLE_FIX = {'sa': '', 'wimva': '', 'project': '', 'south': '', 'africa': '', 'tophung': 'top-hung', 'bifold': 'bi-fold',
             'crealco': 'Crealco', 'led': 'LED', 'arabic': 'Arabic-style', 'duplicate': '', 'angle': ''}

def title(name):
    words = re.sub(r'\.(jpe?g|png)$', '', name).split('-')
    words = [TITLE_FIX.get(w, w) for w in words]
    t = ' '.join(w for w in words if w).strip()
    t = re.sub(r'(\d+) pane', r'\1-pane', t).replace('  ', ' ')
    return t[:1].upper() + t[1:]

def crop_bands(im):
    """Trim near-black rows/columns at the edges (phone screenshot bands with app buttons on them)."""
    g = ImageOps.grayscale(im)
    w, h = g.size
    px = g.load()
    def dark_row(y):
        step = max(1, w // 120)
        vals = [px[x, y] for x in range(0, w, step)]
        return sum(v < 28 for v in vals) / len(vals) > 0.82
    def dark_col(x):
        step = max(1, h // 120)
        vals = [px[x, y] for y in range(0, h, step)]
        return sum(v < 28 for v in vals) / len(vals) > 0.82
    top, bot = 0, h - 1
    while top < h // 2 and dark_row(top): top += 1
    while bot > h // 2 and dark_row(bot): bot -= 1
    left, right = 0, w - 1
    while left < w // 2 and dark_col(left): left += 1
    while right > w // 2 and dark_col(right): right -= 1
    if (top > 4 or h - 1 - bot > 4 or left > 4 or w - 1 - right > 4) and (bot - top) > h * 0.3:
        pad = 2
        return im.crop((left + pad if left else 0, top + pad if top else 0, right - pad if right < w - 1 else w, bot - pad if bot < h - 1 else h)), True
    return im, False

def main():
    os.makedirs(OUT, exist_ok=True)
    seen, out = {}, []
    for name in sorted(os.listdir(SRC)):
        if not re.search(r'\.(jpe?g)$', name, re.I) or name in SKIP: continue
        path = os.path.join(SRC, name)
        digest = hashlib.md5(open(path, 'rb').read()).hexdigest()
        if digest in seen: print('duplicate skipped:', name, '=', seen[digest]); continue
        seen[digest] = name
        im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
        im, cropped = crop_bands(im)
        slug = re.sub(r'\.(jpe?g)$', '', name, flags=re.I)
        widths = [x for x in WIDTHS if x <= im.width] or [im.width]
        if im.width not in widths and im.width < WIDTHS[-1] and im.width - widths[-1] > 120: widths.append(im.width)
        for wd in widths:
            r = im if wd == im.width else im.resize((wd, round(im.height * wd / im.width)), Image.LANCZOS)
            r.save(os.path.join(OUT, f'{slug}-{wd}.webp'), 'WEBP', quality=80, method=6)
        big = widths[-1]
        (im if big == im.width else im.resize((big, round(im.height * big / im.width)), Image.LANCZOS)).save(os.path.join(OUT, f'{slug}.jpg'), 'JPEG', quality=82, optimize=True, progressive=True)
        out.append({'slug': slug, 'cat': category(name), 'title': title(name), 'w': im.width, 'h': im.height, 'widths': widths, 'cropped': cropped})
    json.dump(out, open(os.path.join(os.path.dirname(__file__), 'images.json'), 'w'), indent=1)
    print(len(out), 'images;', sum(o['cropped'] for o in out), 'cropped;', {c: sum(o['cat'] == c for o in out) for c in sorted({o['cat'] for o in out})})

    # transparent logo (navy background keyed out) for light backgrounds and the favicon
    lg = Image.open(os.path.join(SRC, 'Logo.png')).convert('RGBA')
    px = lg.load()
    for y in range(lg.height):
        for x in range(lg.width):
            r, g, b, a = px[x, y]
            lum = 0.3 * r + 0.59 * g + 0.11 * b
            if b > r + 25 and lum < 110:  # navy background
                px[x, y] = (r, g, b, 0)
    lg.save(os.path.join(OUT, 'wimva-logo-mark.png'), optimize=True)

if __name__ == '__main__':
    main()
