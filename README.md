# Kvant tanuló

Saját vizsgafelkészítő jegyzet kvantitatív pénzügyi tárgyakhoz: fogalmak, képletek és interaktív ábrák egy oldalon.

Statikus oldal, build lépés nélkül. Helyben: `python3 -m http.server`, majd `http://localhost:8000`.

## Felépítés

- `index.html`: az oldal váza
- `js/data.js`: tárgyak és témák listája
- `js/topics/<tárgy>-<téma>.js`: egy kidolgozott téma (szöveg, képletek, ábrák); `KT.topics['tárgy/téma']` alá regisztrál
- `js/plot.js`: kis SVG-grafikon és csúszka segéd
- `vendor/katex`: KaTeX képletszedő (MIT licenc), helyben, hogy CDN nélkül is működjön

Új téma: hozz létre egy fájlt a `js/topics` mappában, és vedd fel egy `<script>` sorral az `index.html`-be.
