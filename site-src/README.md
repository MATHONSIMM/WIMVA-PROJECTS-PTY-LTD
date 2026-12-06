# WIMVA website source

The live site is the static files in `docs/` (published by GitHub Pages). This folder builds them.

- `python3 site-src/images.py` – run after adding or replacing photos in `docs/images/`. Crops phone-screenshot bands, skips duplicates, writes sharp WebP sizes to `docs/img/` (never larger than the original) and `images.json`.
- `python3 site-src/build.py` – rebuilds every page in `docs/` from `site-src/pages/*.html` with the shared header and footer.
- Contact form: put a Formspree form ID in `FORMSPREE_ID` in `build.py` and rebuild. Until then the form opens WhatsApp with the message filled in.
- New photos are categorised by words in the file name (aluminium, staircase/balustrade, patio/canopy/skylight, smoker). Name files descriptively.
