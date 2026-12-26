/* Kis SVG-grafikon segéd: tengelyek, vonalak, pontok, szöveges címkék, hover tooltip.
   Használat: KTPlot.draw(elem, opciók). Újrarajzoláskor egyszerűen újra kell hívni. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  let tipEl = null;
  function tip() {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl); }
    return tipEl;
  }
  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function niceStep(span, n) {
    const raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    return [1, 2, 2.5, 5, 10].map(m => m * mag).find(st => span / st <= n) || 10 * mag;
  }
  // 2,5-ös lépésnél a kerekítő számformátum egyenetlen feliratokat adna (3, 5, 8, 10): ilyenkor 5-ös lépés kell
  function unevenLabels(ticks, fmt) {
    const v = ticks.map(t => parseFloat(String(fmt(t)).replace(/\s/g, '').replace('−', '-').replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.')));
    if (v.length < 3 || v.some(isNaN)) return false;
    const d = v.slice(1).map((x, i) => x - v[i]), lo = Math.min(...d), hi = Math.max(...d);
    return hi - lo > 0.05 * Math.abs(hi);
  }
  function niceTicks(min, max, n, fmt) {
    const span = max - min; if (span <= 0) return [min];
    const raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => span / s <= n) || 10 * mag;
    const run = st => { const out = []; for (let v = Math.ceil(min / st - 1e-9) * st; v <= max + 1e-9; v += st) out.push(+v.toFixed(10)); return out; };
    const out = run(step);
    return fmt && Math.abs(step / mag - 2.5) < 1e-9 && unevenLabels(out, fmt) ? run(5 * mag) : out;
  }
  const pct = (d = 0) => v => (v * 100).toFixed(d).replace('.', ',') + '%';
  const num = (d = 2) => v => v.toFixed(d).replace('.', ',');

  function draw(container, o) {
    // a rajz a tároló valódi szélességéhez igazodik, így a feliratok mindig olvasható méretűek
    const baseW = o.width || 760, baseH = o.height || 380;
    const W = Math.round(container.clientWidth || baseW), H = Math.round(Math.min(Math.max(W * baseH / baseW, 240), baseH * 1.15));
    container._kt = o; container._ktW = W;
    if (!container._ro && window.ResizeObserver) {
      container._ro = new ResizeObserver(() => { if (Math.abs(container.clientWidth - container._ktW) > 4) draw(container, container._kt); });
      container._ro.observe(container);
    }
    const m = Object.assign({ top: 16, right: 24, bottom: 46, left: 62 }, o.margin || {});
    // Tengelyek automatikus bővítése: minden pont és felirat a rajzterületen belül marad
    let [x0, x1] = o.x.domain, [y0, y1] = o.y.domain;
    if (o.autoFit !== false) {
      const xs = [], ys = [];
      (o.series || []).forEach(s => { if (s.type === 'points') s.data.forEach(p => { if (isFinite(p[0]) && isFinite(p[1])) { xs.push(p[0]); ys.push(p[1]); } }); });
      (o.labels || []).forEach(l => { if (isFinite(l.x) && isFinite(l.y)) { xs.push(l.x); ys.push(l.y); } });
      const grow = (lo, hi, vals) => {
        if (!vals.length) return [lo, hi];
        const mn = Math.min(...vals), mx = Math.max(...vals), pad = (hi - lo) * 0.06;
        const step = niceStep(Math.max(hi, mx) - Math.min(lo, mn), 6);
        if (mx > hi - pad) hi = Math.ceil((mx + pad) / step) * step;
        if (mn < lo + pad && mn < lo) lo = Math.floor((mn - pad) / step) * step;
        return [lo, hi];
      };
      [x0, x1] = grow(x0, x1, xs); [y0, y1] = grow(y0, y1, ys);
    }
    // hosszú tengelyszámoknál (pl. 150,000) szélesebb bal margó, hogy ne érjenek a tengelyfelirathoz
    if (!(o.margin && o.margin.left !== undefined)) {
      const f = o.y.format || num(1), len = Math.max(...(Array.isArray(o.y.ticks) ? o.y.ticks : niceTicks(y0, y1, o.y.ticks || 6, f)).map(v => String(f(v)).length));
      m.left = Math.max(m.left, Math.round((o.y.label ? 28 : 12) + len * 7));
    }
    const X = v => m.left + (v - x0) / (x1 - x0) * (W - m.left - m.right);
    const Y = v => H - m.bottom - (v - y0) / (y1 - y0) * (H - m.top - m.bottom);
    const xf = o.x.format || num(1), yf = o.y.format || num(1);
    container.innerHTML = '';
    if (o.legend) {
      const lg = document.createElement('div'); lg.className = 'legend';
      o.legend.forEach(l => { const s = document.createElement('span');
        s.innerHTML = `<i class="${l.point ? 'pt' : ''}" style="background:${l.color}"></i>${l.label}`; lg.appendChild(s); });
      container.appendChild(lg);
    }
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': o.ariaLabel || '' }, container);
    const clipId = 'c' + Math.random().toString(36).slice(2);
    el('rect', { x: m.left, y: m.top, width: W - m.left - m.right, height: H - m.top - m.bottom },
      el('clipPath', { id: clipId }, el('defs', {}, svg)));
    const g = el('g', { class: 'grid' }, svg);
    (Array.isArray(o.y.ticks) ? o.y.ticks : niceTicks(y0, y1, o.y.ticks || 6, yf)).forEach(v => {
      el('line', { x1: m.left, x2: W - m.right, y1: Y(v), y2: Y(v) }, g);
      el('text', { x: m.left - 8, y: Y(v) + 4, 'text-anchor': 'end' }, svg).textContent = yf(v);
    });
    (Array.isArray(o.x.ticks) ? o.x.ticks : niceTicks(x0, x1, Math.min(o.x.ticks || 8, Math.max(3, Math.floor(W / 80))), xf)).forEach(v => {
      el('line', { x1: X(v), x2: X(v), y1: m.top, y2: H - m.bottom, 'stroke-opacity': .6 }, g);
      el('text', { x: X(v), y: H - m.bottom + 18, 'text-anchor': 'middle' }, svg).textContent = xf(v);
    });
    el('line', { x1: m.left, x2: W - m.right, y1: H - m.bottom, y2: H - m.bottom, class: 'axis-line' }, svg);
    el('line', { x1: m.left, x2: m.left, y1: m.top, y2: H - m.bottom, class: 'axis-line' }, svg);
    if (o.x.label) el('text', { x: (m.left + W - m.right) / 2, y: H - 6, 'text-anchor': 'middle', class: 'lbl' }, svg).textContent = o.x.label;
    if (o.y.label) el('text', { x: 14, y: (m.top + H - m.bottom) / 2, 'text-anchor': 'middle', class: 'lbl',
      transform: `rotate(-90 14 ${(m.top + H - m.bottom) / 2})` }, svg).textContent = o.y.label;

    const plot = el('g', { 'clip-path': `url(#${clipId})` }, svg);
    const hoverPts = [];
    (o.series || []).forEach(s => {
      if (s.type === 'line') {
        // nem véges értéknél megszakítjuk a vonalat (pl. végtelen meredekség szélső beállításnál)
        let pen = 'M'; const d = s.data.map(p => {
          const px = X(p[0]), py = Y(p[1]);
          if (!isFinite(px) || !isFinite(py)) { pen = 'M'; return ''; }
          const seg = pen + Math.max(-1e4, Math.min(1e4, px)).toFixed(1) + ' ' + Math.max(-1e4, Math.min(1e4, py)).toFixed(1); pen = 'L'; return seg;
        }).join('');
        el('path', { d, fill: 'none', stroke: s.color, 'stroke-width': s.width || 2, 'stroke-dasharray': s.dash || '',
          'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, plot);
        if (s.hover !== false) s.data.forEach(p => { if (p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1) hoverPts.push({ p, s, line: true }); });
      } else if (s.type === 'area') {
        // kitöltött terület a görbe és az alapvonal (s.base, alapból a tengely alja) között
        const pts = s.data.filter(p => isFinite(X(p[0])) && isFinite(Y(p[1])));
        if (pts.length > 1) {
          const b = Y(s.base !== undefined ? s.base : y0);
          const d = 'M' + X(pts[0][0]).toFixed(1) + ' ' + b.toFixed(1) + pts.map(p => 'L' + X(p[0]).toFixed(1) + ' ' + Math.max(-1e4, Math.min(1e4, Y(p[1]))).toFixed(1)).join('')
            + 'L' + X(pts[pts.length - 1][0]).toFixed(1) + ' ' + b.toFixed(1) + 'Z';
          el('path', { d, fill: s.color, 'fill-opacity': s.opacity || 0.25, stroke: 'none' }, plot);
        }
      } else if (s.type === 'points') {
        s.data.forEach(p => {
          if (!(p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1)) return;
          el('circle', { cx: X(p[0]), cy: Y(p[1]), r: s.r || 4.5, fill: s.color, stroke: 'var(--surface-1)', 'stroke-width': s.ring === false ? 0 : 2,
            'fill-opacity': s.opacity || 1 }, plot);
          if (s.hover !== false) hoverPts.push({ p, s });
        });
      } else if (s.type === 'vline' || s.type === 'hline') {
        const a = s.type === 'vline' ? { x1: X(s.value), x2: X(s.value), y1: m.top, y2: H - m.bottom }
                                     : { x1: m.left, x2: W - m.right, y1: Y(s.value), y2: Y(s.value) };
        el('line', Object.assign(a, { stroke: s.color || 'var(--text-secondary)', 'stroke-dasharray': s.dash || '4 4', 'stroke-width': s.width || 1.2 }), plot);
      } else if (s.type === 'segment') {
        el('line', { x1: X(s.from[0]), y1: Y(s.from[1]), x2: X(s.to[0]), y2: Y(s.to[1]), stroke: s.color, 'stroke-width': s.width || 1.5,
          'stroke-dasharray': s.dash || '' }, plot);
      }
    });
    // Feliratok elhelyezése ütközésfigyeléssel: a pontokat és a már elhelyezett feliratokat kerüli,
    // és csak a rajzterületen belülre kerülhet.
    const boxes = [];
    (o.series || []).forEach(s => { if (s.type === 'points') s.data.forEach(p => { const r = (s.r || 4.5) + 2; boxes.push([X(p[0]) - r, Y(p[1]) - r, X(p[0]) + r, Y(p[1]) + r]); }); });
    (o.series || []).forEach(s => { if (s.type === 'line') for (let k = 1; k < s.data.length; k++) {
      const ax = X(s.data[k - 1][0]), ay = Y(s.data[k - 1][1]), bx = X(s.data[k][0]), by = Y(s.data[k][1]);
      const n = Math.min(400, Math.ceil(Math.hypot(bx - ax, by - ay) / 8));
      if (!isFinite(ax + ay + bx + by)) continue;
      for (let j = 0; j <= n; j++) { const px = ax + (bx - ax) * j / (n || 1), py = ay + (by - ay) * j / (n || 1); boxes.push([px - 3, py - 3, px + 3, py + 3]); }
    } });
    const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const inside = b => b[0] >= m.left + 2 && b[2] <= W - m.right - 2 && b[1] >= m.top && b[3] <= H - m.bottom - 2;
    (o.labels || []).forEach(l => {
      if (!(isFinite(l.x) && isFinite(l.y) && l.x >= x0 && l.x <= x1 && l.y >= y0 && l.y <= y1)) return;
      const px = X(l.x), py = Y(l.y), w = l.text.length * (l.bold ? 7.2 : 6.6) + 2, h = 14;
      const cands = [];
      if (l.dx !== undefined || l.dy !== undefined) cands.push([l.dx || 8, l.dy || -8, l.anchor || 'start']);
      [[9, -9, 'start'], [9, 17, 'start'], [-9, -9, 'end'], [-9, 17, 'end'], [0, -13, 'middle'], [0, 23, 'middle'], [14, 4, 'start'], [-14, 4, 'end']]
        .forEach(c => cands.push(c));
      let best = null, bestCost = Infinity;
      cands.forEach(([dx, dy, an], i) => {
        const left = an === 'start' ? px + dx : an === 'end' ? px + dx - w : px + dx - w / 2;
        const b = [left, py + dy - h + 3, left + w, py + dy + 3];
        let cost = boxes.reduce((a, bx) => a + overlap(b, bx), 0) + (inside(b) ? 0 : 1e6) + i * 0.5;
        if (!best || cost < bestCost) { bestCost = cost; best = { dx, dy, an, b }; }
      });
      boxes.push(best.b);
      const t = el('text', { x: px + best.dx, y: py + best.dy, 'text-anchor': best.an, class: 'lbl' }, svg);
      t.textContent = l.text; if (l.bold) t.setAttribute('font-weight', 600);
    });

    // hover: legközelebbi pont (vonalaknál x szerint a kurzor alatt)
    const cross = el('line', { y1: m.top, y2: H - m.bottom, stroke: 'var(--text-secondary)', 'stroke-width': 1, visibility: 'hidden' }, svg);
    const ring = el('circle', { r: 6, fill: 'none', 'stroke-width': 2, visibility: 'hidden' }, svg);
    const hit = el('rect', { x: m.left, y: m.top, width: W - m.left - m.right, height: H - m.top - m.bottom, fill: 'transparent' }, svg);
    const fmtTip = o.tooltip || ((p, s) => `${s.name ? `<b>${s.name}</b><br>` : ''}${o.x.label || 'x'}: ${xf(p[0])}<br>${o.y.label || 'y'}: ${yf(p[1])}`);
    function move(ev) {
      const r = svg.getBoundingClientRect(), k = W / r.width;
      const mx = (ev.clientX - r.left) * k, my = (ev.clientY - r.top) * k;
      let best = null, bd = Infinity;
      hoverPts.forEach(h => {
        const dx = X(h.p[0]) - mx, dy = Y(h.p[1]) - my;
        const d = h.line ? Math.abs(dx) * 3 + Math.abs(dy) * 0.6 : Math.hypot(dx, dy);
        if (d < bd) { bd = d; best = h; }
      });
      if (!best || bd > 60) return leave();
      const px = X(best.p[0]), py = Y(best.p[1]);
      cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('visibility', best.line ? 'visible' : 'hidden');
      ring.setAttribute('cx', px); ring.setAttribute('cy', py); ring.setAttribute('stroke', best.s.color); ring.setAttribute('visibility', 'visible');
      const t = tip(); t.innerHTML = fmtTip(best.p, best.s); t.style.display = 'block';
      const tx = ev.clientX + 14, tw = t.offsetWidth;
      t.style.left = (tx + tw > window.innerWidth - 8 ? ev.clientX - tw - 14 : tx) + 'px';
      t.style.top = (ev.clientY + 14) + 'px';
    }
    function leave() { cross.setAttribute('visibility', 'hidden'); ring.setAttribute('visibility', 'hidden'); tip().style.display = 'none'; }
    hit.addEventListener('pointermove', move); hit.addEventListener('pointerleave', leave);
    return { X, Y, svg };
  }

  /* Csúszka-segéd: <label>név <input range> <output></label>; onChange minden mozgatáskor fut. */
  function slider(parent, { label, min, max, step, value, format }, onChange) {
    const l = document.createElement('label');
    l.innerHTML = `<span>${label}</span>`;
    const inp = document.createElement('input'); Object.assign(inp, { type: 'range', min, max, step, value });
    const out = document.createElement('output');
    const upd = () => { out.textContent = (format || (v => v))(+inp.value); };
    inp.addEventListener('input', () => { upd(); onChange(); });
    l.append(inp, out); parent.appendChild(l); upd();
    return { get value() { return +inp.value; }, set value(v) { inp.value = v; upd(); }, set label(t) { l.firstChild.innerHTML = t; }, el: l };
  }

  // Közös matematikai és oldalsegédek a témafájloknak
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function normal(r) { const u = Math.max(r(), 1e-12), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function normPdf(x) { return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); }
  function normCdf(x) { // Abramowitz–Stegun 26.2.17, hiba < 7.5e-8
    const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = normPdf(x);
    const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x >= 0 ? 1 - p : p;
  }
  function normInv(p) { // Acklam-féle közelítés
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const q = Math.min(Math.max(p, 1e-12), 1 - 1e-12);
    if (q < 0.02425) { const u = Math.sqrt(-2 * Math.log(q)); return (((((c[0]*u+c[1])*u+c[2])*u+c[3])*u+c[4])*u+c[5]) / ((((d[0]*u+d[1])*u+d[2])*u+d[3])*u+1); }
    if (q > 1 - 0.02425) { const u = Math.sqrt(-2 * Math.log(1 - q)); return -(((((c[0]*u+c[1])*u+c[2])*u+c[3])*u+c[4])*u+c[5]) / ((((d[0]*u+d[1])*u+d[2])*u+d[3])*u+1); }
    const u = q - 0.5, r = u * u;
    return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*u / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
  }
  // fejezetugró linkek (.chips, .story) görgessenek, ne a hash-routert váltsák
  function wireJumps(c) {
    // minden oldalon belüli #azonosító link görgessen (a #/... linkek továbbra is a routerhez mennek)
    c.addEventListener('click', ev => {
      const a = ev.target.closest && ev.target.closest('a[href^="#"]'); if (!a) return;
      const h = a.getAttribute('href'); if (h.startsWith('#/') || h === '#') return;
      let t = null; try { t = c.querySelector(h); } catch (e) { return; }
      if (!t) return; ev.preventDefault(); t.scrollIntoView({ behavior: 'smooth' });
    });
  }
  // Lépésenkénti, magyarázott számolás egy ábra alá.
  // explain(elem, 'Cím', [['magyarázó szöveg', 'LaTeX képlet behelyettesítve'], ...])
  const fmtTex = (v, d = 2) => (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace('.', '{,}').replace('-', '-');
  function tex(t, display) {
    if (!window.katex) return t;
    const src = KT.glossary ? KT.glossary.preprocess(t) : t;
    return katex.renderToString(src, { displayMode: !!display, throwOnError: false, strict: false,
      trust: c => c.command === '\\htmlData' || c.command === '\\htmlClass' });
  }
  // Ha az ábra egy keskeny .split oszlopban van, a magyarázat a split alá kerül, teljes szélességben,
  // hogy a képletek ne lógjanak ki. Az eredeti calcbox elem marad a hívó azonosítója.
  // a beépített feliratok nyelve a legközelebbi lang jelölésből
  const inEn = el => { const l = el.closest('[lang]'); return !!l && l.lang === 'en'; };
  function explainTarget(el) {
    if (el._kt) return el._kt;
    const split = el.closest('.split');
    if (!split) return (el._kt = el);
    const viz = el.closest('.viz'), t = viz && viz.querySelector('.viz-title');
    const box = document.createElement('div'); box.className = 'calc-wide';
    if (t) box.dataset.title = t.textContent;
    let after = split; while (after.nextElementSibling && after.nextElementSibling.classList.contains('calc-wide')) after = after.nextElementSibling;
    after.after(box); el.style.display = 'none';
    return (el._kt = box);
  }
  // a magyarázó szövegben \( ... \) közötti rész soron belüli képlet (újrarajzoláskor is)
  const inl = t => String(t).replace(/\\\(([\s\S]+?)\\\)/g, (m, x) => tex(x, false));
  function explain(el, title, steps) {
    if (!el) return;
    const host = el; el = explainTarget(host);
    const base = inEn(el) ? 'Where do the numbers come from? Step by step' : 'Hogyan jön ki? Lépésről lépésre';
    if (el !== host && !title) title = base + (el.dataset.title ? ` <span class="calc-of">(${el.dataset.title})</span>` : '');
    // az újraszámolás után a nyitva lévő hasonlatok nyitva maradnak
    const open = [...el.querySelectorAll('.calc li')].map(x => !!x.querySelector('.pic.on'));
    el.innerHTML = `<details class="calc" ${el.dataset.open === '0' ? '' : 'open'}><summary>${title || base}</summary><ol>${steps.map(([txt, f]) =>
      `<li><div class="calc-t">${inl(txt)}</div>${f ? `<div class="calc-f">${tex(f, true)}</div>` : ''}</li>`).join('')}</ol></details>`;
    const d = el.querySelector('details'); d.addEventListener('toggle', () => { el.dataset.open = d.open ? '1' : '0'; });
    if (KT.wirePictures) { KT.wirePictures(el); el.querySelectorAll('.calc li').forEach((x, i) => { const c = open[i] && x.querySelector('.calc-f .pic:not(.on) .pic-c'); if (c) c.click(); }); }
  }
  // százalék LaTeX-ben: 0.0512 -> 5{,}12\%
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';

  // ---------- Ügyletábrák ----------
  // Szereplők (dobozok) és köztük nyilak a pénz- és termékáramlásokkal.
  // deal(el, { w, h, nodes: { id: { x, y, label, sub, kind, w } }, edges: [{ from, to, label, sub, color, dash, lane, side, at }], notes: [{ x, y, text }] })
  // A két irányú nyilak lane = 1-gyel automatikusan két oldalra kerülnek.
  const DCOL = { c1: 'var(--series-1)', c2: 'var(--series-2)', c3: 'var(--series-3)', c4: 'var(--neon-amber)', c5: 'var(--neon-violet)', muted: 'var(--text-secondary)' };
  function deal(el, o) {
    const W = o.w || 720, H = o.h || 240, NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'dealsvg'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', o.aria || (inEn(el) ? 'Deal diagram' : 'Ügyletábra')); svg.style.minWidth = Math.round(W * (o.minScale || 0.72)) + 'px'; svg.style.maxWidth = Math.round(W * 1.12) + 'px';
    const defs = el2('defs', {}, svg);
    const used = new Set((o.edges || []).map(e => e.color || 'c1'));
    used.forEach(c => { const m = el2('marker', { id: 'dm-' + c + o._id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      el2('path', { d: 'M0 0 L10 5 L0 10 z', fill: DCOL[c] || c }, m); });
    function el2(n, a, p) { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
    const box = id => { const n = o.nodes[id], w = n.w || 150, h = n.h || (n.sub ? 58 : 44); return { cx: n.x, cy: n.y, w, h }; };
    // a középpontból induló sugár és a doboz szélének metszéspontja
    const clip = (b, dx, dy, px, py) => { const tx = dx ? (b.w / 2 + 4) / Math.abs(dx) : Infinity, ty = dy ? (b.h / 2 + 4) / Math.abs(dy) : Infinity, t = Math.min(tx, ty); return [px + dx * t, py + dy * t]; };
    const gE = el2('g', { class: 'd-edges' }, svg), gN = el2('g', { class: 'd-nodes' }, svg), gL = el2('g', { class: 'd-labels' }, svg);
    (o.edges || []).forEach(e => {
      const a = box(e.from), b = box(e.to), col = e.color || 'c1';
      let dx = b.cx - a.cx, dy = b.cy - a.cy; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      const nx = -dy, ny = dx, gap = e.gap || 12, lane = e.lane || 0;
      const ox = nx * lane * gap, oy = ny * lane * gap;
      const [x1, y1] = clip(a, dx, dy, a.cx + ox, a.cy + oy), [x2, y2] = clip(b, -dx, -dy, b.cx + ox, b.cy + oy);
      el2('line', { x1, y1, x2, y2, stroke: DCOL[col] || col, 'stroke-width': e.width || 2.2, 'stroke-dasharray': e.dash || '', 'marker-end': `url(#dm-${col}${o._id})`,
        ...(e.both ? { 'marker-start': `url(#dm-${col}${o._id})` } : {}) }, gE);
      if (e.label) {
        const side = e.side !== undefined ? e.side : (lane < 0 ? -1 : 1), at = e.at !== undefined ? e.at : 0.5;
        const lx = x1 + (x2 - x1) * at + nx * side * (e.off || 14), ly = y1 + (y2 - y1) * at + ny * side * (e.off || 14);
        const lines = [e.label].concat(e.sub ? [e.sub] : []), fs = 12.5, lw = Math.max(...lines.map(t => t.length)) * fs * 0.54 + 10, lh = lines.length * 15 + 4;
        // a felirat a nyíl melletti oldalra kerül; függőleges nyílnál balra/jobbra igazítjuk
        const anchorShift = Math.abs(nx) > 0.7 ? side * nx * lw / 2 : 0;
        const cx = lx + anchorShift, cy = ly + (Math.abs(ny) > 0.7 ? side * ny * (lh / 2 - 8) : 0);
        el2('rect', { x: cx - lw / 2, y: cy - lh / 2, width: lw, height: lh, rx: 6, class: 'd-lbg' }, gL);
        lines.forEach((t, i) => { const tx = el2('text', { x: cx, y: cy - lh / 2 + 15 + i * 15, 'text-anchor': 'middle', class: i ? 'd-sub' : 'd-lt', fill: i ? '' : (DCOL[col] || col) }, gL); tx.textContent = t; });
      }
    });
    Object.keys(o.nodes).forEach(id => {
      const n = o.nodes[id], b = box(id), g = el2('g', { class: 'd-node ' + (n.kind || '') }, gN);
      el2('rect', { x: b.cx - b.w / 2, y: b.cy - b.h / 2, width: b.w, height: b.h, rx: 10 }, g);
      const t = el2('text', { x: b.cx, y: b.cy + (n.sub ? -4 : 5), 'text-anchor': 'middle', class: 'd-nl' }, g); t.textContent = n.label;
      if (n.sub) { const s = el2('text', { x: b.cx, y: b.cy + 15, 'text-anchor': 'middle', class: 'd-ns' }, g); s.textContent = n.sub; }
    });
    (o.notes || []).forEach(nt => { const t = el2('text', { x: nt.x, y: nt.y, 'text-anchor': nt.anchor || 'middle', class: 'd-note' }, svg); t.textContent = nt.text; });
    el.innerHTML = ''; el.appendChild(svg);
    if (o.caption) { const c = document.createElement('div'); c.className = 'deal-cap'; c.innerHTML = o.caption; el.appendChild(c); }
  }
  let dealSeq = 0;
  // Pénzáramlás-idővonal: soronként egy szereplő vagy láb; felfelé nyíl = kap, lefelé = fizet.
  // cfline(el, { n, ticks: ['0','1',...], rows: [{ name, flows: [{ t, v, text, color }] }], w, rowH })
  function cfline(el, o) {
    const NS = 'http://www.w3.org/2000/svg', n = o.n, W = o.w || 720, rowH = o.rowH || 120, left = o.left || 130, right = o.right || 60, top = 10;
    const H = top + o.rows.length * rowH + 30, X = t => left + t * (W - left - right) / n;
    const mx = Math.max(...o.rows.flatMap(r => r.flows.map(f => Math.abs(f.v))), 1e-9), maxL = rowH / 2 - 22;
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'dealsvg cfl'); svg.style.minWidth = Math.round(W * 0.72) + 'px'; svg.style.maxWidth = Math.round(W * 1.12) + 'px';
    const id = 'cf' + (++dealSeq);
    function el2(nm, a, p) { const e = document.createElementNS(NS, nm); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
    const defs = el2('defs', {}, svg);
    ['c1', 'c2', 'c3', 'c4', 'c5', 'muted'].forEach(c => { const m = el2('marker', { id: id + c, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs); el2('path', { d: 'M0 0 L10 5 L0 10 z', fill: DCOL[c] }, m); });
    o.rows.forEach((r, i) => {
      const y0 = top + i * rowH + rowH / 2;
      el2('line', { x1: left - 6, x2: W - right + 6, y1: y0, y2: y0, class: 'cfl-axis' }, svg);
      const nm = el2('text', { x: 8, y: y0 - 4, class: 'd-nl', 'text-anchor': 'start' }, svg); nm.textContent = r.name;
      if (r.sub) { const s = el2('text', { x: 8, y: y0 + 13, class: 'd-ns', 'text-anchor': 'start' }, svg); s.textContent = r.sub; }
      r.flows.forEach(f => {
        const len = Math.max(16, Math.abs(f.v) / mx * maxL), up = f.v > 0, col = f.color || (up ? 'c3' : 'c2'), x = X(f.t) + (f.dx || 0);
        const y1 = up ? y0 - 2 : y0 + 2, y2 = up ? y0 - len : y0 + len;
        el2('line', { x1: x, x2: x, y1, y2, stroke: DCOL[col], 'stroke-width': 3, 'marker-end': `url(#${id}${col})` }, svg);
        if (f.text) { const t = el2('text', { x, y: up ? y2 - 6 : y2 + 15, 'text-anchor': 'middle', class: 'd-sub cfl-t' }, svg); t.textContent = f.text; }
      });
    });
    (o.ticks || Array.from({ length: n + 1 }, (_, k) => String(k))).forEach((t, k) => { const x = X(k); el2('line', { x1: x, x2: x, y1: top, y2: H - 26, class: 'cfl-tick' }, svg); const tx = el2('text', { x, y: H - 8, 'text-anchor': 'middle', class: 'd-ns' }, svg); tx.textContent = t; });
    el.innerHTML = ''; el.appendChild(svg);
    if (o.caption) { const c = document.createElement('div'); c.className = 'deal-cap'; c.innerHTML = o.caption; el.appendChild(c); }
  }
  // a [data-deal] helyőrzőket kitölti a megadott leírásokból
  function deals(root, specs) {
    root.querySelectorAll('[data-deal]').forEach(el => { const s = specs[el.dataset.deal]; if (!s) return; s._id = ++dealSeq; (s.type === 'cf' ? cfline : deal)(el, s); });
  }

  // egyszerű "viz" keret: cím, megjegyzés, vezérlők, rajzterület, kiírás
  function frame(root, title, note) {
    root.innerHTML = `<div class="viz-title">${title}</div>${note ? `<div class="viz-note">${note}</div>` : ''}<div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;
    return { ctr: root.querySelector('.controls'), plot: root.querySelector('.plot'), out: root.querySelector('.readout'), calc: root.querySelector('.calcbox') };
  }

  // Angol nyelvű fejezetek formázói: tizedespont, valódi mínuszjel, angol címsor a számolásoknál
  const minus = t => t.replace('-', '−');
  const enTex = (v, d = 2) => { const t = (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d); return /^-[0.]+$/.test(t) ? t.slice(1) : t; };
  const en = {
    num: (d = 2) => v => minus(enTex(v, d)),
    pct: (d = 0) => v => minus(enTex(v * 100, d)) + '%',
    fmtTex: enTex,
    pTex: (v, d = 2) => enTex(v * 100, d) + '\\%',
    explain: (el, steps) => explain(el, 'Where do the numbers come from? Step by step', steps),
  };

  // Feleletválasztós teszt: .mcq (data-ok = a jó válasz sorszáma), az eredmény a .mcq-score elembe kerül
  function wireMcq(c) {
    const qs = [...c.querySelectorAll('.mcq')], score = c.querySelector('.mcq-score'); let done = 0, good = 0;
    const show = () => { if (score) score.textContent = c.lang === 'en' ? `Answered: ${done} / ${qs.length}, correct: ${good}` : `Megválaszolva: ${done} / ${qs.length}, ebből helyes: ${good}`; };
    qs.forEach(q => { const bs = [...q.querySelectorAll('button')], ok = +q.dataset.ok;
      bs.forEach((b, i) => b.addEventListener('click', () => {
        done++; if (i === ok) good++;
        bs.forEach((x, j) => { x.disabled = true; if (j === ok) { x.classList.add('right'); x.insertAdjacentText('afterbegin', '✓ '); } });
        if (i !== ok) { b.classList.add('wrong'); b.insertAdjacentText('afterbegin', '✗ '); }
        q.classList.add('done'); show();
      })); });
    show();
  }

  // az egyetemi fejezetek angol változatainak: a magyar segédek ugyanazzal a hívási formával, angol számformátummal
  const enc = { draw, slider, niceTicks, rng, normal, normPdf, normCdf, normInv, wireJumps, frame, explain, tex, deal, cfline, deals,
    num: en.num, pct: en.pct, fmtTex: en.fmtTex, pTex: en.pTex };

  window.KTPlot = { en, enc, wireMcq, draw, slider, pct, num, niceTicks, rng, normal, normPdf, normCdf, normInv, wireJumps, frame, explain, tex, fmtTex, pTex, deal, cfline, deals };
})();
