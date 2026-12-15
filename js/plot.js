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
  function niceTicks(min, max, n) {
    const span = max - min; if (span <= 0) return [min];
    const raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => span / s <= n) || 10 * mag;
    const out = []; for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  }
  const pct = (d = 0) => v => (v * 100).toFixed(d).replace('.', ',') + '%';
  const num = (d = 2) => v => v.toFixed(d).replace('.', ',');

  function draw(container, o) {
    const W = o.width || 760, H = o.height || 380;
    const m = Object.assign({ top: 16, right: 24, bottom: 46, left: 62 }, o.margin || {});
    const [x0, x1] = o.x.domain, [y0, y1] = o.y.domain;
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
    niceTicks(y0, y1, o.y.ticks || 6).forEach(v => {
      el('line', { x1: m.left, x2: W - m.right, y1: Y(v), y2: Y(v) }, g);
      el('text', { x: m.left - 8, y: Y(v) + 4, 'text-anchor': 'end' }, svg).textContent = yf(v);
    });
    niceTicks(x0, x1, o.x.ticks || 8).forEach(v => {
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
        const d = s.data.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
        el('path', { d, fill: 'none', stroke: s.color, 'stroke-width': s.width || 2, 'stroke-dasharray': s.dash || '',
          'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, plot);
        if (s.hover !== false) s.data.forEach(p => hoverPts.push({ p, s, line: true }));
      } else if (s.type === 'points') {
        s.data.forEach(p => {
          el('circle', { cx: X(p[0]), cy: Y(p[1]), r: s.r || 4.5, fill: s.color, stroke: 'var(--surface-1)', 'stroke-width': s.ring === false ? 0 : 2,
            'fill-opacity': s.opacity || 1 }, plot);
          if (s.hover !== false) hoverPts.push({ p, s });
        });
      } else if (s.type === 'vline' || s.type === 'hline') {
        const a = s.type === 'vline' ? { x1: X(s.value), x2: X(s.value), y1: m.top, y2: H - m.bottom }
                                     : { x1: m.left, x2: W - m.right, y1: Y(s.value), y2: Y(s.value) };
        el('line', Object.assign(a, { stroke: s.color || 'var(--text-secondary)', 'stroke-dasharray': s.dash || '4 4', 'stroke-width': 1.2 }), plot);
      } else if (s.type === 'segment') {
        el('line', { x1: X(s.from[0]), y1: Y(s.from[1]), x2: X(s.to[0]), y2: Y(s.to[1]), stroke: s.color, 'stroke-width': s.width || 1.5,
          'stroke-dasharray': s.dash || '' }, plot);
      }
    });
    (o.labels || []).forEach(l => {
      const t = el('text', { x: X(l.x) + (l.dx || 8), y: Y(l.y) + (l.dy || -8), 'text-anchor': l.anchor || 'start', class: 'lbl' }, svg);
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
    return { get value() { return +inp.value; }, set value(v) { inp.value = v; upd(); } };
  }

  window.KTPlot = { draw, slider, pct, num, niceTicks };
})();
