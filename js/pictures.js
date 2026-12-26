/* „Picture it”: hétköznapi hasonlat minden képlethez.
   Az adat a js/pictures-data.js (készíti: node tools/pictures/build.js): KT.pictures = { e: { id: [cím, html] }, i: [id, …], m: { kulcs: sorszám },
   d: { név: [cím, magyarázat] }, s: { id: { jel: név } }, l: { 'tárgy|oldal kulcsa': sorszám } }.
   A kulcs a képlet TeX-forrásának lenyomata (picKey), ezért ugyanaz a képlet minden fejezetben ugyanazt a hasonlatot kapja.
   Az oldalon az első előfordulás nyitva jelenik meg, a többi egy gombbal nyitható. Számolásnál, amelynek nincs saját
   hasonlata, az egyik oldalán álló kifejezés képletének hasonlata érhető el. */
(function () {
  const G = typeof window === 'undefined' ? global : window, KT = G.KT = G.KT || {};
  // \htmlData{..}{TÖRZS} -> TÖRZS, majd a térközök, méretek és zárójelek elhagyása
  function bare(t) {
    const end = i => { let d = 0; for (; i < t.length; i++) { if (t[i] === '\\') { i++; continue; } if (t[i] === '{') d++; else if (t[i] === '}' && !--d) return i; } return t.length; };
    for (let m; (m = /\\html(?:Data|Class|Id|Style)\s*\{/.exec(t));) { const a = end(m.index + m[0].length - 1) + 1, b = end(a); t = t.slice(0, m.index) + t.slice(a + 1, b) + t.slice(b + 1); }
    return t.replace(/\\(?:footnotesize|small|scriptsize|normalsize|displaystyle|textstyle|limits|nolimits|mathop|operatorname\*?|left|right|[bB]igg?[lrm]?)(?![A-Za-z])/g, '').replace(/\\[dt]frac/g, '\\frac').replace(/\\lt(?![A-Za-z])/g, '<').replace(/\\gt(?![A-Za-z])/g, '>').replace(/\\(?:qquad|quad)(?![A-Za-z])|\\[,;:! ]|~/g, ' ');
  }
  const picKey = t => { const s = bare(t).replace(/[\s{}]/g, '').replace(/[.,;]+$/, ''); let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = (Math.imul(b, 33) + c) >>> 0; } return a.toString(36) + (b % 1296).toString(36); };
  // az egyenlőségek betűt tartalmazó oldalai: a behelyettesített számolás ezek alapján találja meg a képlete hasonlatát
const RE = /=|\\approx|\\Rightarrow|\\iff|\\le(?![a-z])|\\ge(?![a-z])|,\s\s/;
  const sides = t => { const S = bare(t).split(RE).map(x => x.replace(/[\s{}]/g, '').replace(/[.,;:]+$/, '')).filter(x => /[A-Za-z]/.test(x.replace(/\\(?:frac|sqrt|cdot|times|text|ln|max|min|sum|left|right|exp|quad|dots|%)/g, '')));
    const b = /^([A-Za-z]{2,}|\\(?:text|mathrm)[A-Za-z ]{2,})[_^(]/.exec((bare(t).split(RE)[0] || '').replace(/[\s{}]/g, '')); if (b) S.push(b[1]); return S; }; // a több betűs jel index nélkül is (VaR_1 -> VaR)
  KT.picKey = picKey; KT.picBare = bare; KT.picSides = sides;
  if (typeof document === 'undefined') return;

  let state = 0, wait = []; const seen = new WeakMap();
  const load = fn => { if (state === 2) return fn(); wait.push(fn); if (state) return; state = 1; const s = document.createElement('script'); s.src = 'js/pictures-data.js'; s.onload = () => { state = 2; wait.splice(0).forEach(f => f()); }; document.head.appendChild(s); };
  const src = k => { const a = k.querySelector('annotation'); return a ? a.textContent : ''; };
  const body = id => { const d = document.createElement('div'); d.className = 'pic-b'; d.dataset.of = id; const [t, h] = KT.pictures.e[id]; d.innerHTML = `<b>Picture it: ${t}</b>${h}`; return d; };
  // a hasonlat saját jelei a saját magyarázatukat kapják (kulcs: p.név, lásd js/glossary.js)
  const signs = d => { const S = KT.pictures.s[d.dataset.of]; if (S) d.querySelectorAll('.katex-html *').forEach(e => { if (!e.children.length && Object.prototype.hasOwnProperty.call(S, e.textContent.trim())) (e.closest('[data-g]') || e).dataset.g = 'p.' + S[e.textContent.trim()]; }); };
  const fill = d => { KT.renderMath(d, true); signs(d); if (KT.glossary) KT.glossary.decorateTerms(d); };
  const chip = (id, small) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pic-c' + (small ? ' s' : ''); b.dataset.pic = id; b.setAttribute('aria-expanded', 'false'); b.title = 'Picture it: ' + KT.pictures.e[id][0].replace(/<[^>]+>/g, ''); b.innerHTML = small ? '💡' : `💡 ${KT.pictures.e[id][0]}`; return b; };

  function wire(root) {
    const all = [...root.querySelectorAll('.katex')].filter(k => !k.closest('.pic-b, .deftip, nav, svg, .hero-legend') && (!k.closest('.viz') || k.closest('.calc')) && !k.dataset.pic); if (!all.length) return;
    load(() => {
      const P = KT.pictures, page = root.closest('#content') || root, old = seen.get(page), st = old && old.at === location.hash && page.contains(old.mark) ? old : { ids: new Set(), by: {}, at: location.hash, mark: page.querySelector('section, h1, h2') || root }; seen.set(page, st);
      const sub = (/^#\/([^/]+)\//.exec(location.hash) || [])[1] || '', L = P.l || {}, find = S => { for (const x of S) if (st.by[x]) return st.by[x]; for (const x of S) { const h = '|' + picKey(x), n = L[sub + h] !== undefined ? L[sub + h] : L[h]; if (n !== undefined) return P.i[n]; } };
      const F = all.map(k => { const t = src(k), id = P.i[P.m[picKey(t)]], S = sides(t); if (id) S.forEach(x => { if (!st.by[x]) st.by[x] = id; }); return [k, id, S]; });
      F.forEach(([k, own, S]) => {
        const disp = k.closest('.katex-display'), id = own || (disp && find(S)); if (!id || !P.e[id] || !k.isConnected || k.dataset.pic) return; k.dataset.pic = id;
        if (!disp) { if (k.closest('a, button, .ls-cap')) return; k.after(chip(id, true)); return; }
        const cell = disp.closest('td, .ls-m, .th-f, .calc-f, .case-w'), first = own && !st.ids.has(id) && !disp.closest('.qa, .ls-m, td, .ls-cap, .mcq, .calc');
        const at = disp.closest('.hero-formula') || cell || disp, box = document.createElement('div'); box.className = 'pic';
        const c = chip(id); box.appendChild(c); if (first) { st.ids.add(id); const b = body(id); box.appendChild(b); box.classList.add('on'); c.setAttribute('aria-expanded', 'true'); fill(b); }
        if (cell && cell.matches('td, .ls-m, .calc-f')) cell.appendChild(box); else at.after(box);
      });
    });
  }
  KT.wirePictures = wire;

  document.addEventListener('click', e => {
    const h = e.target.closest && e.target.closest('.pic.on > .pic-b > b'), o = h && h.closest('.pic'), g = o && o.querySelector('.pic-c'); // a cím újra becsukja
    if (g) { o.classList.remove('on'); g.setAttribute('aria-expanded', 'false'); g.focus({ preventScroll: true }); return; }
    const c = e.target.closest && e.target.closest('.pic-c'); if (!c) return; e.preventDefault();
    let box = c.closest('.pic'); const row = c.closest('tr');
    if (!box || row) { // sorközi képlet: a doboz a bekezdés vagy listaelem végére, táblázatban a sor alá, teljes szélességben kerül
      const old = c.picBox; if (old && old.isConnected) { old.remove(); c.setAttribute('aria-expanded', 'false'); return; }
      const host = c.closest('td, li, p, dd, div'), b = document.createElement('div'); b.className = 'pic on'; const d = body(c.dataset.pic); b.appendChild(d); c.picBox = b; if (row) { const tr = document.createElement('tr'), td = document.createElement('td'); tr.className = 'pic-row'; td.colSpan = [...row.cells].reduce((n, x) => n + x.colSpan, 0); td.appendChild(b); tr.appendChild(td); row.after(tr); c.picBox = tr; } else if (host.matches('p')) host.after(b); else host.appendChild(b); c.setAttribute('aria-expanded', 'true'); fill(d); return;
    }
    let b = box.querySelector('.pic-b'); if (!b) { b = body(c.dataset.pic); box.appendChild(b); fill(b); }
    const on = box.classList.toggle('on'); c.setAttribute('aria-expanded', String(on));
  });
})();
