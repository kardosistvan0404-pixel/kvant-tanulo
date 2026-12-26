/* Mozgatható hasonlatok: hétköznapi képek, amelyekben a képlet jelei tárgyak. A leckék viz mezőjéből hívhatók:
     KT.scenes.seesaw(root, { … })   libikóka: átlagidő        KT.scenes.springs   rúd rugókon: regresszió
     KT.scenes.dog      póráz: kointegráció                   KT.scenes.tower     pezsgőtorony: sorrendi kifizetés
     KT.scenes.dike     gát: VaR és expected shortfall        KT.scenes.milk      tej a kávéban: szórás és N(d2)
   Új jelenet a KT.scenes.base-szel készül: csúszkák + draw(értékek, szélesség) => { svg, h, out }. A rajz a tároló
   valódi szélességéhez igazodik, ezért a feliratok telefonon is olvasható méretűek. */
(function () {
  const K = () => window.KTPlot, S = KT.scenes = {}, C = { water: 'var(--neon-cyan)', hot: 'var(--neon-amber)', bad: 'var(--neon-pink)', ok: 'var(--neon-lime)', ink: 'var(--text-primary)', soft: 'var(--text-secondary)', line: 'var(--border)', card: 'var(--surface-2)' };
  S.C = C;
  const f = (d = 2) => v => { const t = (Math.round(v * 10 ** d) / 10 ** d).toFixed(d); return (/^-[0.]+$/.test(t) ? t.slice(1) : t).replace('-', '−'); }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  S.f = f;
  const T = (x, y, s, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${o.c || C.ink}" font-size="${o.s || 13}" text-anchor="${o.a || 'middle'}"${o.b ? ' font-weight="700"' : ''}>${s}</text>`;
  const L = (x1, y1, x2, y2, c, w = 2, d) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ''} stroke-linecap="round"/>`;
  const B = (x, y, w, h, c, o = 1, r = 0, st) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="${r}" fill="${c}" fill-opacity="${o}"${st ? ` stroke="${st}" stroke-width="1.5"` : ''}/>`;
  Object.assign(S, { T, L, B });

  /* o = { title, note, sliders: [[kulcs, felirat, min, max, lépés, kezdő, kiírás]], buttons: [[felirat, fn(csúszkák, újrarajzol, animál)]],
           draw(v, W) => { svg, h, out } }: v a csúszkák értéke, out a rajz alatti kiírás (HTML) */
  S.base = (root, o) => {
    const F = K().frame(root, o.title, o.note), s = {}; let W = 0, run = 0;
    const show = () => {
      const v = {}; Object.keys(s).forEach(k => { v[k] = s[k].value; }); W = F.plot.clientWidth || 640;
      const r = o.draw(v, W); F.plot.innerHTML = `<svg viewBox="0 0 ${W} ${r.h}" width="${W}" height="${r.h}" role="img" aria-label="${o.title.replace(/"/g, '')}" style="display:block;max-width:100%">${r.svg}</svg>`; F.out.innerHTML = r.out || '';
    };
    (o.sliders || []).forEach(([k, label, min, max, step, value, format]) => { s[k] = K().slider(F.ctr, { label, min, max, step, value, format }, () => { run++; show(); }); });
    // animate({ csúszka: cél }, ezredmásodperc)
    const animate = (to, ms = 1200) => {
      const id = ++run, from = {}, t0 = performance.now(); Object.keys(to).forEach(k => { from[k] = s[k].value; });
      const tick = now => { if (id !== run || !root.isConnected) return; const p = clamp((now - t0) / ms, 0, 1), e = p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2; Object.keys(to).forEach(k => { s[k].value = from[k] + (to[k] - from[k]) * e; }); show(); if (p < 1) requestAnimationFrame(tick); };
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { Object.keys(to).forEach(k => { s[k].value = to[k]; }); show(); } else requestAnimationFrame(tick);
    };
    (o.buttons || []).forEach(([t, fn]) => KT.tools.button(F, t, () => fn(s, show, animate)));
    show(); if (window.ResizeObserver) new ResizeObserver(() => { if (Math.abs((F.plot.clientWidth || W) - W) > 4) show(); }).observe(F.plot);
  };

  // libikóka: poharak a fizetések évében; pohár = fizetés, víz = jelenérték, alátámasztás = átlagidő
  S.seesaw = (root, o = {}) => {
    const n = o.n || 3, pv = v => Array.from({ length: n }, (_, i) => { const cf = v.c + (i === n - 1 ? 100 : 0); return [i + 1, cf, cf / (1 + v.y / 100) ** (i + 1)]; });
    const D = v => { const P = pv(v), t = P.reduce((a, p) => a + p[2], 0); return P.reduce((a, p) => a + p[0] * p[2], 0) / t; };
    S.base(root, {
      title: o.title || 'The bond as a seesaw', note: o.note || 'Each glass is one payment, and it stands at the year in which it is paid. Move the support until the plank is level.',
      sliders: [['s', 'Support at year', .5, n, .01, o.s || n * .66, f(2)], ['c', 'Coupon', 0, 40, 1, o.c ?? 6, f(0)], ['y', 'Market rate', 0, 25, .5, o.y ?? 5, v => f(1)(v) + '%']],
      buttons: [['Find the balance', (s, show, go) => go({ s: D({ c: s.c.value, y: s.y.value }) }, 900)]],
      draw(v, W) {
        const P = pv(v), d = D(v), h = 300, base = 232, x0 = 34, X = t => x0 + (W - x0 - 46) * t / n, top = 150, g = Math.min(44, (W - 90) / n * .55), big = 100 + v.c;
        const ang = clamp((d - v.s) * 14, -9, 9), px = X(v.s), left = P.reduce((a, p) => a + p[2] * Math.max(0, v.s - p[0]), 0), right = P.reduce((a, p) => a + p[2] * Math.max(0, p[0] - v.s), 0), flat = Math.abs(d - v.s) < .006;
        let q = B(X(0) - 8, base - 4, X(n) - X(0) + 40, 8, C.soft, .9, 4) + L(X(0), base - 8, X(0), base + 8, C.ink, 2);
        P.forEach(([t, cf, p]) => { const H = Math.max(3, cf / big * top), w = Math.max(2, p / big * top); q += B(X(t) - g / 2, base - 4 - H, g, H, C.card, .55, 3, C.soft) + B(X(t) - g / 2 + 2, base - 4 - w, g - 4, w - 1, C.water, .75, 2) + T(X(t), base - 11 - H, f(1)(p), { c: C.water, b: 1 }); });
        const svg = `<g transform="rotate(${ang.toFixed(2)} ${px.toFixed(1)} ${base})">${q}</g><path d="M${px} ${base + 5} l-15 27 h30 z" fill="${flat ? C.ok : C.hot}"/>${L(12, base + 34, W - 12, base + 34, C.line, 2)}${T(X(0), base + 54, 'today', { c: C.soft })}${P.map(p => T(X(p[0]), base + 54, W < 420 ? p[0] : 'year ' + p[0], { c: C.soft })).join('')}`;
        return { svg, h, out: `<span>Turning force on the left: <b>${f(1)(left)}</b></span><span>on the right: <b>${f(1)(right)}</b></span><span>${flat ? `<b style="color:${C.ok}">In balance.</b> The support stands at ${f(2)(v.s)} years: this is the duration.` : right > left ? 'The right side sinks: move the support to the right.' : 'The left side sinks: move the support to the left.'}</span>` };
      },
    });
  };

  // rúd rugókon: a pontokat függőleges rugó köti a rúdhoz; nyugalmi helyzet = legkisebb négyzetek
  S.springs = (root, o) => {
    const xs = o.pts.map(p => p[0]), y0 = o.pts.map(p => p[1]), n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0), ys = v => [v.w, ...y0.slice(1)];
    const best = Y => { const my = Y.reduce((a, b) => a + b, 0) / n; return { b: xs.reduce((a, x, i) => a + (x - mx) * (Y[i] - my), 0) / sxx, a: my }; };
    S.base(root, {
      title: o.title || 'A rod held by springs', note: o.note || 'Each point holds the rod with a spring that can only move up and down. Turn and lift the rod, then let go.',
      sliders: [['b', 'Tilt of the rod', -1, 3, .01, .2, f(2)], ['a', 'Height in the middle', -4, 4, .01, 1.8, f(2)], ['w', 'Week 1: share', -10, 4, .5, y0[0], f(1)]],
      buttons: [['Let go of the rod', (s, show, go) => go(best(ys({ w: s.w.value })), 900)]],
      draw(v, W) {
        const h = 310, X = x => 40 + (W - 60) * (x + 4) / 8, y = z => 14 + (h - 44) * (8 - z) / 19, Y = ys(v), e = Y.map((z, i) => z - v.a - v.b * (xs[i] - mx)), line = x => v.a + v.b * (x - mx), sum = e.reduce((a, b) => a + b, 0), tor = e.reduce((a, r, i) => a + r * (xs[i] - mx), 0), en = e.reduce((a, r) => a + r * r, 0);
        const spring = (x, a, b) => { const k = 9, w = 6, s = (b - a) / k; let p = `M${x.toFixed(1)} ${a.toFixed(1)}`; for (let i = 1; i < k; i++) p += ` L${(x + (i % 2 ? w : -w)).toFixed(1)} ${(a + s * i).toFixed(1)}`; return p + ` L${x.toFixed(1)} ${b.toFixed(1)}`; };
        const seen = {}, off = xs.map(x => { const k = seen[x] = (seen[x] || 0) + 1; return (k - 1) * 14; });
        const calm = Math.abs(sum) < .05 && Math.abs(tor) < .15;
        const svg = L(X(-4), y(0), X(4), y(0), C.line, 1) + L(X(0), y(8), X(0), y(-11), C.line, 1) + [-3, -2, -1, 1, 2, 3].map(t => T(X(t), h - 14, f(0)(t), { c: C.soft, s: 11 }) + L(X(t), y(0) - 3, X(t), y(0) + 3, C.soft, 1)).join('') + [-8, -4, 4].map(t => T(X(-4) - 8, y(t) + 4, f(0)(t), { c: C.soft, s: 11, a: 'end' })).join('')
          + T(X(4), y(0) - 7, 'market, %', { c: C.soft, s: 12, a: 'end' }) + T(X(0) + 7, y(7.2), 'share, %', { c: C.soft, s: 12, a: 'start' })
          + e.map((r, i) => `<path d="${spring(X(xs[i]) + off[i], y(Y[i]), y(line(xs[i] + off[i] * 8 / (W - 60))))}" fill="none" stroke="${C.bad}" stroke-width="${(1 + Math.min(2, Math.abs(r) / 2)).toFixed(1)}"/>`).join('')
          + L(X(-3.9), y(line(-3.9)), X(3.9), y(line(3.9)), calm ? C.ok : C.water, 6) + Y.map((z, i) => `<circle cx="${X(xs[i]) + off[i]}" cy="${y(z)}" r="6" fill="${C.hot}"/>`).join('') + `<circle cx="${X(mx)}" cy="${y(v.a)}" r="4" fill="${C.ink}"/>`;
        return { svg, h, out: `<span>Pull up or down: <b>${f(2)(sum)}</b></span><span>Turning force: <b>${f(1)(tor)}</b></span><span>Energy in the springs: <b>${f(2)(en)}</b></span><span>${calm ? `<b style="color:${C.ok}">At rest.</b> No other position stores less energy: this is the regression line.` : 'The springs still pull: the rod will not stay here.'}</span>` };
      },
    });
  };

  // részeg és kutyája: a póráz erőssége = az eltérés naponta eltűnő része
  S.dog = (root, o = {}) => {
    const n = 90; let seed = o.seed || 7;
    S.base(root, {
      title: o.title || 'The walker and the dog', note: o.note || 'Both wander without a goal. The lead pulls the dog back by a part of the distance at each step. Take the lead off and watch.',
      sliders: [['g', 'Pull of the lead', 0, .5, .05, .2, v => f(0)(v * 100) + '%']], buttons: [['A new walk', (s, show) => { seed += 13; show(); }], ['Take the lead off', (s, show, go) => go({ g: 0 }, 500)]],
      draw(v, W) {
        const r = K().rng(seed), z = () => K().normal(r), w = [0], d = [o.gap || 4]; for (let i = 0; i < 20; i++) r();
        for (let i = 0; i < n; i++) { w.push(w[i] + 1.3 * z()); d.push(d[i] - v.g * (d[i] - w[i]) + 1.0 * z()); }
        const h = 300, all = [...w, ...d], lo = Math.min(...all), hi = Math.max(...all), X = i => 16 + (W - 74) * i / n, y = q => 20 + (h - 56) * (hi - q) / (hi - lo || 1), path = a => a.map((q, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${y(q).toFixed(1)}`).join('');
        const far = Math.max(...w.map((q, i) => Math.abs(q - d[i]))); let leads = ''; for (let i = 0; i <= n; i += 3) leads += L(X(i), y(w[i]), X(i), y(d[i]), C.hot, 1.2);
        const yw = y(w[n]), yd = y(d[n]), gap = Math.abs(yw - yd) < 16 ? (yw < yd ? -1 : 1) * (16 - Math.abs(yw - yd)) / 2 : 0;
        const svg = (v.g > 0 ? leads : '') + `<path d="${path(w)}" fill="none" stroke="${C.water}" stroke-width="2.5"/><path d="${path(d)}" fill="none" stroke="${C.bad}" stroke-width="2.5"/>` + T(X(n) + 7, yw + 4 + gap, 'walker', { c: C.water, a: 'start', b: 1 }) + T(X(n) + 7, yd + 4 - gap, 'dog', { c: C.bad, a: 'start', b: 1 }) + T(16, h - 8, 'start', { c: C.soft, a: 'start' }) + T(X(n), h - 8, `step ${n}`, { c: C.soft, a: 'end' });
        return { svg, h, out: `<span>Largest distance on this walk: <b>${f(1)(far)} m</b></span><span>Now 4 m apart, expected after 5 steps: <b>${f(2)(4 * (1 - v.g) ** 5)} m</b></span><span>${v.g ? 'Where will the pair be tomorrow? Unknown. How far apart? Not far.' : 'Without the lead the distance is itself a random walk.'}</span>` };
      },
    });
  };

  // pezsgőtorony: felül telik meg először a biztonságos tálca, alul marad üres az első veszteségviselő
  S.tower = (root, o) => S.base(root, {
    title: o.title || 'The champagne tower', note: o.note || 'One bottle is what the loans pay. The top glass is filled first; what runs over fills the next tray.',
    sliders: [['k', 'Loans that fail', 0, 3, 1, o.k ?? 1, v => `${f(0)(v)} of 3`], ['w', 'They fail together', 0, 1, .05, 0, v => f(0)(v * 100) + '%']],
    draw(v, W) {
      const h = 286, k = Math.round(v.k), pay = 3 - k, mid = Math.min(W * .36, 210), gw = Math.min(46, W * .115), names = o.names, fill = [clamp(pay, 0, 1), clamp(pay - 1, 0, 1), clamp(pay - 2, 0, 1)];
      const glass = (x, y, q, c) => `<path d="M${x - gw / 2} ${y} h${gw} l${-gw * .22} 34 h${-gw * .56} z" fill="${C.card}" fill-opacity=".6" stroke="${C.soft}" stroke-width="1.5"/>${q > 0 ? `<path d="M${x - gw / 2 + 3} ${y + 3} h${gw - 6} l${-gw * .2} 29 h${-(gw - 6) + gw * .4} z" fill="${c}" fill-opacity=".85"/>` : ''}${L(x, y + 34, x, y + 46, C.soft, 2)}${L(x - gw * .25, y + 47, x + gw * .25, y + 47, C.soft, 2)}`;
      let q = `<path d="M${mid - 9} 6 h18 v16 q9 6 9 14 h-36 q0 -8 9 -14 z" fill="${C.ok}" fill-opacity=".45" stroke="${C.soft}"/>${pay ? L(mid, 38, mid, 58, C.hot, 4) : ''}`;
      [0, 1, 2].forEach(t => { const y = 62 + t * 70; for (let i = 0; i <= t; i++) q += glass(mid + (i - t / 2) * (gw + 6), y, fill[t], C.hot); const x = mid + 1.5 * (gw + 6) + 14; q += T(x, y + 16, names[t][0], { a: 'start', b: 1, c: fill[t] ? C.ink : C.bad }) + T(x, y + 33, fill[t] ? 'full' : 'empty', { a: 'start', c: fill[t] ? C.ok : C.bad }); });
      const p = o.p, ind = [p ** 3, 3 * p * p * (1 - p) + p ** 3, 1 - (1 - p) ** 3], pr = ind.map(x => (1 - v.w) * x + v.w * p);
      return { svg: q, h, out: `<div style="flex:1 1 100%"><p style="margin:0 0 6px">How often does each glass stay empty, in 100 evenings?</p>${KT.tools.bars(names.map((m, t) => ({ label: m[1], w: pr[t] * 100 * 3, text: f(1)(pr[t] * 100), color: C.bad })))}<p style="margin:6px 0 0">Together: <b>${f(1)(pr.reduce((a, b) => a + b, 0) * 100)}</b>, whatever you set. Failing together only moves the empty glasses upwards.</p></div>` };
    },
  });

  // gát: magassága a VaR, az átcsapó víz átlagos magassága az expected shortfall
  S.dike = (root, o) => S.base(root, {
    title: o.title || 'Two villages behind the same dike', note: o.note || 'The blue columns are the highest tides out of 100 days. The dike is built so that only the chosen number of days goes over it.',
    sliders: [['k', 'Days over the dike, of 100', 1, 5, 1, o.k || 5, f(0)]],
    draw(v, W) {
      const k = Math.round(v.k), h = 280, base = 238, top = 26, U = o.max, y = q => base - (base - top) * q / U, half = W / 2; let q = '', out = '';
      o.v.forEach(([name, a], j) => {
        const x0 = j * half + 12, w = half - 24, dk = a[k], bw = (w - 26) / 6, es = a.slice(0, k).reduce((s, x) => s + x, 0) / k;
        q += T(x0 + w / 2, 14, name, { b: 1 });
        a.forEach((z, i) => { const over = i < k; q += B(x0 + i * bw, y(z), bw - 4, base - y(z), over ? C.bad : C.water, .8, 2); q += T(x0 + i * bw + bw / 2 - 2, y(z) - 5, f(z >= 10 ? 0 : 1)(z), { s: 11, c: over ? C.bad : C.water }); });
        q += `<path d="M${x0 + w - 18} ${base} l5 ${-(base - y(dk))} h8 l5 ${base - y(dk)} z" fill="${C.hot}"/>` + L(x0, y(dk), x0 + w, y(dk), C.hot, 2, '5 4') + L(x0, base, x0 + w, base, C.soft, 2);
        out += `<span style="flex:1 1 220px"><b>${name}</b><br>Dike (VaR ${100 - k}%): <b>${f(1)(dk)}</b><br>Average flood on the ${k === 1 ? 'one bad day' : k + ' bad days'} (ES): <b>${f(1)(es)}</b></span>`;
      });
      return { svg: q + T(W / 2, base + 24, 'the six highest tides, worst first', { c: C.soft }), h, out };
    },
  });

  // tej a kávéban: a cseppek helye a lehetséges árak, a vonal a kötési ár
  S.milk = (root, o = {}) => {
    const n = 600, r = K().rng(5), Z = Array.from({ length: n }, (_, i) => K().normInv((i + .5) / n)), Y = Z.map(() => r()), S0 = 100, rf = .05;
    S.base(root, {
      title: o.title || 'A drop of milk in the coffee', note: o.note || 'Seen from the side of the cup. Each white dot is one possible future of the share. The amber line is the exercise price.',
      sliders: [['t', 'Time', 0, 2, .01, 1, v => f(2)(v) + ' years'], ['s', 'Stirring (volatility)', 5, 50, 1, 20, v => f(0)(v) + '%'], ['k', 'Exercise price', 70, 140, 1, 100, f(0)]],
      buttons: [['Pour the milk again', (s, show, go) => { s.t.value = 0; show(); go({ t: 1 }, 2600); }]],
      draw(v, W) {
        const h = 250, lo = Math.log(35), hi = Math.log(290), X = p => 14 + (W - 28) * (Math.log(p) - lo) / (hi - lo), sg = v.s / 100, sd = sg * Math.sqrt(v.t), c = Math.log(S0) + (rf - sg * sg / 2) * v.t; let q = B(8, 12, W - 16, 186, '#3b2417', .9, 14, C.soft), m = 0;
        q += `<g fill="#fff6e6">`; Z.forEach((z, i) => { const p = Math.exp(c + sd * z), u = p > v.k; if (u) m++; const x = X(clamp(p, 37, 275)); q += `<circle cx="${x.toFixed(1)}" cy="${(24 + 162 * Y[i]).toFixed(1)}" r="2.2" fill-opacity="${u ? .95 : .38}"/>`; }); q += '</g>';
        q += L(X(v.k), 12, X(v.k), 198, C.hot, 2.5) + [50, 70, 100, 140, 200].map(p => L(X(p), 200, X(p), 206, C.soft, 1.5) + T(X(p), 221, p, { c: C.soft })).join('') + T(W / 2, 242, 'price of the share at the end', { c: C.soft });
        return { svg: q, h, out: `<span>Width of the cloud: <b>${f(1)(sd * 100)}%</b></span><span>Milk to the right of the line: <b>${f(1)(m / n * 100)}%</b></span><span>This part is N(d₂): the futures in which you use the call.</span>` };
      },
    });
  };
})();
