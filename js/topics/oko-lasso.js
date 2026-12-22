/* Pénzügyi ökonometria · 5. fejezet: Regularizáció. Előrejelzés és túlillesztés, Ridge, Lasso, elastic net,
   keresztvalidáció, adaptív Lasso és az oracle tulajdonság, következtetés Lasso után (post-double-selection).
   A kifejtés, a példák és az ábrák sajátok; az adatok szimuláltak. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normInv, normPdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const sg = (v, d = 3) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    (f._lastBox || f.ctr).after(box); f._lastBox = box; return out;
  }
  function choice(f, list, init, cb) {
    let cur = init; const bs = buttons(f, list.map(([k, label]) => [label, () => { cur = k; mark(); cb(k); }]));
    const mark = () => bs.forEach((b, i) => b.classList.toggle('on', list[i][0] === cur)); mark();
    return () => cur;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const later = fn => { let tm = 0; return () => { clearTimeout(tm); tm = setTimeout(fn, 60); }; };
  // tengelyfelirat annyi tizedessel, amennyi a pontos értékhez kell
  const fa = v => { for (let d = 1; d <= 4; d++) if (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7) return num(d)(v); return n3(v); };
  const sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  // hisztogram sűrűségként (lépcsős görbe), a tartományon kívüli értékek száma külön
  function hist(vals, x0, x1, nb, norm) {
    const c = new Array(nb).fill(0), w = (x1 - x0) / nb; let out = 0;
    vals.forEach(v => { const k = Math.floor((v - x0) / w); if (k >= 0 && k < nb) c[k]++; else if (v === x1) c[nb - 1]++; else out++; });
    const pts = []; c.forEach((k, i) => { const y = k / (norm * w); pts.push([x0 + i * w, y], [x0 + (i + 1) * w, y]); });
    return { pts, out, max: Math.max(...c) / (norm * w) };
  }
  function hbarsHTML(caption, rows, max) {
    return `<div style="font-size:13px;color:var(--text-secondary);margin-top:6px">${caption}</div><div class="hbars">` + rows.map(([l, v, col, txt]) =>
      `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${Math.max(0, Math.min(100, 100 * v / (max || 1))).toFixed(1)}%;background:${col}"></i></span><span class="hb-v">${txt}</span></div>`).join('') + '</div>';
  }
  const logistic = v => 1 / (1 + Math.exp(-v));
  const bern = (g, p) => (g() < p ? 1 : 0);
  // kis lineáris rendszer: Gauss–Jordan inverz (k ≤ 8)
  function inv(A) { const k = A.length, M = A.map((r, i) => r.concat(Array.from({ length: k }, (_, j) => (i === j ? 1 : 0))));
    for (let c = 0; c < k; c++) { let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      const d = M[c][c]; if (Math.abs(d) < 1e-14) return null; for (let j = 0; j < 2 * k; j++) M[c][j] /= d;
      for (let r = 0; r < k; r++) if (r !== c) { const f = M[r][c]; if (f) for (let j = 0; j < 2 * k; j++) M[r][j] -= f * M[c][j]; } }
    return M.map(r => r.slice(k)); }
  // OLS konstanssal: X sorai a magyarázó változók (konstans nélkül); visszaad: b, se, s2
  function ols(X, y) {
    const n = y.length, k = X[0].length + 1, XtX = Array.from({ length: k }, () => new Array(k).fill(0)), Xty = new Array(k).fill(0);
    for (let i = 0; i < n; i++) { const r = [1].concat(X[i]); for (let a = 0; a < k; a++) { Xty[a] += r[a] * y[i]; for (let b = 0; b < k; b++) XtX[a][b] += r[a] * r[b]; } }
    const Q = inv(XtX); if (!Q) return null; const b = Q.map(row => row.reduce((s, v, j) => s + v * Xty[j], 0));
    let rss = 0; for (let i = 0; i < n; i++) { const r = [1].concat(X[i]); const e = y[i] - r.reduce((s, v, j) => s + v * b[j], 0); rss += e * e; }
    const s2 = rss / (n - k); return { b, se: Q.map((row, j) => Math.sqrt(s2 * row[j])), s2 };
  }
  // logisztikus regresszió (Newton–Raphson / IRLS) konstanssal
  function logit(X, y, it = 25) {
    const n = y.length, k = X[0].length + 1; let b = new Array(k).fill(0);
    for (let t = 0; t < it; t++) {
      const H = Array.from({ length: k }, () => new Array(k).fill(0)), gr = new Array(k).fill(0);
      for (let i = 0; i < n; i++) { const r = [1].concat(X[i]), p = logistic(r.reduce((s, v, j) => s + v * b[j], 0)), w = p * (1 - p);
        for (let a = 0; a < k; a++) { gr[a] += r[a] * (y[i] - p); for (let c = 0; c < k; c++) H[a][c] += w * r[a] * r[c]; } }
      const Q = inv(H); if (!Q) break; const step = Q.map(row => row.reduce((s, v, j) => s + v * gr[j], 0)); b = b.map((v, j) => v + step[j]);
      if (Math.max(...step.map(Math.abs)) < 1e-9) break;
    }
    return b;
  }
function dag(el, spec) { el.innerHTML = '<div data-deal="g"></div>'; KTPlot.deals(el, { g: spec }); }
  const pc = (v, d = 1) => num(d)(100 * v) + '%';
  // ---------- numerikus segédek: elastic net koordinátánkénti optimalizálással (glmnet-skálázás) ----------
  // cél: (1/2n)·Σ(y − b0 − xb)² + λ·Σ w_j[(1 − a)/2·b_j² + a·|b_j|], standardizált x-szel (1/n-es szórás)
  const soft = (z, t) => (z > t ? z - t : z < -t ? z + t : 0);
  // standardizált Gram-mátrix (a magyarázókból egyszer), majd a válaszváltozóval vett kovarianciák
  function prepX(X) {
    const n = X.length, p = X[0].length, mx = new Array(p).fill(0), sx = new Array(p).fill(0);
    for (const r of X) for (let j = 0; j < p; j++) mx[j] += r[j] / n;
    for (const r of X) for (let j = 0; j < p; j++) sx[j] += (r[j] - mx[j]) ** 2 / n;
    for (let j = 0; j < p; j++) sx[j] = Math.sqrt(sx[j]) || 1;
    const Z = X.map(r => r.map((v, j) => (v - mx[j]) / sx[j])), G = Array.from({ length: p }, () => new Array(p).fill(0));
    for (const z of Z) for (let j = 0; j < p; j++) { const zj = z[j] / n; if (zj) for (let k = j; k < p; k++) G[j][k] += zj * z[k]; }
    for (let j = 0; j < p; j++) for (let k = 0; k < j; k++) G[j][k] = G[k][j];
    return { n, p, mx, sx, G, Z };
  }
  function withY(PX, y) { const n = PX.n, my = y.reduce((s, v) => s + v, 0) / n, c = new Array(PX.p).fill(0);
    PX.Z.forEach((z, i) => { const yc = (y[i] - my) / n; for (let j = 0; j < PX.p; j++) c[j] += z[j] * yc; }); return Object.assign({}, PX, { my, c }); }
  const prep = (X, y) => withY(prepX(X), y);
  function cd(P, lam, a, w, b, tol = 1e-8, maxit = 2000) {
    const { p, G, c } = P;
    for (let it = 0; it < maxit; it++) { let dmax = 0;
      for (let j = 0; j < p; j++) { let r = c[j]; for (let k = 0; k < p; k++) if (k !== j && b[k] !== 0) r -= G[j][k] * b[k];
        const nb = soft(r, lam * a * w[j]) / (G[j][j] + lam * (1 - a) * w[j]); const d = Math.abs(nb - b[j]); if (d > dmax) dmax = d; b[j] = nb; }
      if (dmax < tol) break; }
    return b;
  }
  const lamMax = (P, a, w) => { let m = 0; for (let j = 0; j < P.p; j++) if (w[j] > 0) m = Math.max(m, Math.abs(P.c[j]) / w[j]); return m / Math.max(a, 1e-3); };
  const lamGrid = (top, nl, eps) => Array.from({ length: nl }, (_, i) => top * Math.pow(eps, i / (nl - 1)));
  // a súlyokat (penalty factor) a glmnet-hez hasonlóan p összegűre skálázzuk
  const normW = (w, p) => { if (!w) return new Array(p).fill(1); const s = w.reduce((t, v) => t + v, 0); return w.map(v => v * p / s); };
  function unstd(P, bz) { const b = bz.map((v, j) => v / P.sx[j]); return { b0: P.my - b.reduce((s, v, j) => s + v * P.mx[j], 0), b }; }
  function enetPath(X, y, o = {}) {
    const P = o.P || prep(X, y), a = o.a ?? 1, w = o.raw ? o.w : normW(o.w, P.p);
    const lams = o.lams || lamGrid(lamMax(P, a, w), o.nl || 60, o.eps || (a < 0.01 ? 1e-5 : P.n > P.p ? 1e-4 : 1e-2));
    const bz = new Array(P.p).fill(0), fits = lams.map(l => unstd(P, cd(P, l, a, w, bz).slice()));
    return { lams, fits, P };
  }
  const pred = (fit, x) => fit.b0 + fit.b.reduce((s, v, j) => s + v * x[j], 0);
  function folds(n, K, g) { const idx = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } const f = new Array(n); idx.forEach((v, r) => { f[v] = r % K; }); return f; }
  function cvEnet(X, y, o = {}) {
    const full = enetPath(X, y, o), K = o.K || 5, fid = folds(y.length, K, o.g), L = full.lams.length, errs = [];
    for (let k = 0; k < K; k++) {
      const tr = [], te = []; y.forEach((_, i) => (fid[i] === k ? te : tr).push(i));
      const pk = enetPath(tr.map(i => X[i]), tr.map(i => y[i]), Object.assign({}, o, { lams: full.lams }));
      errs.push(pk.fits.map(ft => te.reduce((s, i) => s + (y[i] - pred(ft, X[i])) ** 2, 0) / te.length));
    }
    const cvm = [], cvsd = [];
    for (let l = 0; l < L; l++) { const e = errs.map(r => r[l]), m = e.reduce((s, v) => s + v, 0) / K; cvm.push(m); cvsd.push(Math.sqrt(e.reduce((s, v) => s + (v - m) ** 2, 0) / (K - 1) / K)); }
    let iMin = 0; for (let l = 1; l < L; l++) if (cvm[l] < cvm[iMin]) iMin = l;
    let i1 = iMin; for (let l = 0; l <= iMin; l++) if (cvm[l] <= cvm[iMin] + cvsd[iMin]) { i1 = l; break; }
    return Object.assign(full, { cvm, cvsd, iMin, i1se: i1 });
  }
  // korrelált normális vektorok Cholesky-felbontással
  function chol(C) { const k = C.length, L = Array.from({ length: k }, () => new Array(k).fill(0));
    for (let i = 0; i < k; i++) for (let j = 0; j <= i; j++) { let s = C[i][j]; for (let m = 0; m < j; m++) s -= L[i][m] * L[j][m]; L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j][j]; }
    return L; }
  const mvn = (L, g) => { const z = L.map(() => normal(g)); return L.map(r => r.reduce((s, v, m) => s + v * z[m], 0)); };
  // Belloni–Chernozhukov–Hansen-féle „plug-in” λ: c·σ·Φ⁻¹(1 − γ/(2p))/√n, σ iterált becsléssel (post-Lasso reziduumokból).
  // P: előkészített (standardizált) adat, X, y: az eredeti adat az utólagos OLS-hez; w = 0: büntetés nélküli változó
  function lassoPlug(P, X, y, w) {
    const n = P.n, ww = w || new Array(P.p).fill(1), np = ww.filter(v => v > 0).length, q = normInv(1 - 0.1 / Math.log(n) / (2 * np));
    const sdY = Math.sqrt(y.reduce((s, v) => s + (v - P.my) ** 2, 0) / (n - 1)); let sig = sdY, sel = [];
    for (let it = 0; it < 5; it++) {
      const lam = 1.1 * sig * q / Math.sqrt(n), pth = enetPath(null, null, { lams: [lam], w: ww, raw: true, P });
      sel = []; pth.fits[0].b.forEach((v, j) => { if (Math.abs(v) > 1e-10 || ww[j] === 0) sel.push(j); });
      if (!sel.length) { sig = sdY; break; }
      const f = ols(X.map(r => sel.map(j => r[j])), y); if (!f || !isFinite(f.s2)) break; sig = Math.sqrt(f.s2);
    }
    return sel;
  }

  const DEALS = {
    pds: { w: 940, h: 320, aria: 'A post-double-selection okozati térképe', minScale: 0.6,
      nodes: { X: party(470, 60, 'Confounderek', 'x₁…x₅: d-re erősen, y-ra gyengén', 'bank', 260), D: party(170, 250, 'Kezelés d', 'például hitelfelvétel, képzés', 'me', 200),
        Y: party(770, 250, 'Kimenet y', 'például jövedelem, hozam', 'cp', 200), XD: party(110, 60, 'Csak d-re ható x', 'x₁₁…x₁₅', 'mkt', 180), XY: party(830, 60, 'Csak y-ra ható x', 'x₆…x₁₀', 'mkt', 180) },
      edges: [{ from: 'X', to: 'D', label: 'δ: erős', color: 'c4' }, { from: 'X', to: 'Y', label: 'β: gyenge', color: 'c4', dash: '5 4' }, { from: 'D', to: 'Y', label: 'θ: a keresett hatás', color: 'c1' },
        { from: 'XD', to: 'D', label: 'Lasso d-re megtalálja', color: 'c2', at: 0.45 }, { from: 'XY', to: 'Y', label: 'Lasso y-ra megtalálja', color: 'c2', at: 0.45 }],
      caption: 'Az okozati térkép, amelyen a naiv egyszeri szelekció elbukik. A confounderek y-ra gyakorolt közvetlen hatása (szaggatott nyíl) kicsi, ezért az y-ra futtatott Lasso gyakran kihagyja őket; a d-re gyakorolt hatásuk viszont nagy, így a kihagyásuk erősen torzítja θ becslését. A post-double-selection a d-re is futtat egy Lassót, amely éppen ezeket a változókat találja meg.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi ökonometria · 5. fejezet</p>
  <h1>Regularizáció: Ridge, Lasso, elastic net és adaptív Lasso</h1>
  <p class="hero-lead">Ha sok a lehetséges magyarázó változó és kevés a megfigyelés, a legkisebb négyzetek módszere túl rugalmas: a zajt is megtanulja, és rosszul jelez előre. A regularizáció a becslést egy büntetőtaggal fegyelmezi. A Ridge minden együtthatót zsugorít, a Lasso a kis együtthatókat pontosan nullára állítja, vagyis változót is szelektál, az adaptív Lasso pedig olyan súlyokat használ, hogy nagy mintán a valódi modellt találja meg. A fejezet végén azt is megnézzük, hogyan lehet a Lasso kiválasztása után érvényes konfidenciaintervallumot adni egy kezelési hatásra.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\hat\beta^{\text{lasso}} = \arg\min_{\beta}\ \sum_{i=1}^{n}\big(y_i - \beta_0 - x_i^{\top}\beta\big)^2 + \lambda\sum_{j=1}^{p}|\beta_j|} \qquad \htmlClass{c-prem}{\hat w_j = \frac{1}{|\hat\beta_j|^{\gamma}}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>a Lasso: hibanégyzetösszeg plusz az együtthatók abszolútérték-összegének λ-szorosa</span><span><i class="c-prem-bg"></i>az adaptív Lasso súlya: a kezdeti becslés szerint kicsi együttható nagy büntetést kap</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-elorejelzes"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 C 30 20, 70 14, 112 10" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/><path d="M8 50 C 30 30, 50 26, 66 30 S 100 50, 112 56" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>1. Túlillesztés</b><span>torzítás és variancia</span></a></li>
    <li><a href="#c-bunt"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 8 L92 32 L60 56 L28 32 Z" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><circle cx="60" cy="32" r="22" fill="none" stroke="currentColor" opacity=".5" stroke-width="2"/></svg><b>2. Büntetett regresszió</b><span>Ridge, Lasso, elastic net</span></a></li>
    <li><a href="#c-cv"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="22" width="18" height="20" fill="var(--hero-accent)"/><rect x="30" y="22" width="18" height="20" fill="currentColor" opacity=".45"/><rect x="52" y="22" width="18" height="20" fill="currentColor" opacity=".45"/><rect x="74" y="22" width="18" height="20" fill="currentColor" opacity=".45"/><rect x="96" y="22" width="18" height="20" fill="currentColor" opacity=".45"/></svg><b>3. Keresztvalidáció</b><span>a λ megválasztása</span></a></li>
    <li><a href="#c-adaptiv"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 H40 L110 8" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 54 L110 8" stroke="currentColor" stroke-dasharray="4 4" opacity=".5"/></svg><b>4. Adaptív Lasso</b><span>oracle tulajdonság</span></a></li>
    <li><a href="#c-pds"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="12" r="8" fill="currentColor" opacity=".5"/><circle cx="22" cy="52" r="8" fill="var(--hero-accent)"/><circle cx="98" cy="52" r="8" fill="currentColor" opacity=".5"/><path d="M54 18 L28 46 M66 18 L92 46 M30 52 H90" stroke="currentColor" stroke-width="2" opacity=".7"/></svg><b>5. Következtetés</b><span>post-double-selection</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-elorejelzes">Túlillesztés</a><a href="#c-bunt">Ridge, Lasso</a><a href="#c-cv">Keresztvalidáció</a><a href="#c-korrelalt">Korrelált változók</a><a href="#c-adaptiv">Adaptív Lasso</a><a href="#c-pds">Post-double-selection</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A Lasso és a Ridge geometriáját (rombusz és kör) és egy portfóliós alkalmazást (ritka indexkövetés) az <a href="#/aring/lasso">Áringadozások Lasso-fejezete</a> mutatja be; az AIC és a BIC részletesen az <a href="#/oko/ic">Információs kritériumok</a> fejezetben, a Lasso idősoros használata a <a href="#/oko/granger">Granger-okság</a> fejezetben szerepel.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Előrejelzés kontra magyarázat</b><i>prediction vs. inference</i><p>Az előrejelzésnél az a cél, hogy egy új megfigyelés y-értékét minél pontosabban eltaláljuk; mindegy, melyik változó „miért” van a modellben. A magyarázatnál (következtetésnél) egy konkrét együttható nagysága és bizonytalansága érdekel. A regularizáció elsősorban előrejelző eszköz; a fejezet végén látjuk, hogyan lehet következtetésre is használni.</p></div>
  <div><b>Tanító, validációs és tesztminta</b><i>train, validation, test</i><p>A tanító mintán becsüljük a modellt, a validációs mintán választunk a modellek (vagy hiperparaméterek) közül, a tesztmintán pedig egyszer, a végén mérjük a kiválasztott modell teljesítményét. Az órai felosztás például 64/16/20%. Ha ugyanazon az adaton választunk és értékelünk, a hibát alábecsüljük.</p></div>
  <div><b>Túlillesztés</b><i>overfitting</i><p>A modell a tanító minta véletlen zaját is megtanulja: ott nagyon kicsi a hibája, új adaton viszont nagy. Akkor fordul elő, ha a modell túl rugalmas a megfigyelések számához képest, például sok változó és kevés megfigyelés esetén.</p></div>
  <div><b>Torzítás és variancia</b><i>bias–variance trade-off</i><p>Egy becsült modell várható előrejelzési hibája három részből áll: a torzítás négyzete (mennyire téved átlagosan), a variancia (mennyire ugrál mintáról mintára) és a zaj varianciája, amelyet semmi sem tud csökkenteni. Egyszerűbb modellnél nagyobb a torzítás, de kisebb a variancia; a jó modell a kettő összegét minimalizálja.</p></div>
  <div><b>Regularizáció</b><i>büntetett becslés</i><p>A hibanégyzetösszeghez egy büntetőtagot adunk, amely a nagy együtthatókat drágává teszi. Ezzel szándékosan torzítjuk a becslést a nulla felé, cserébe a variancia sokkal jobban csökken, így az előrejelzési hiba összességében kisebb lesz.</p></div>
  <div><b>Hiperparaméter</b><i>λ, α, γ</i><p>A modell olyan beállítása, amelyet nem a legkisebb négyzetek becsülnek, hanem nekünk kell megválasztani, jellemzően keresztvalidációval. A λ a büntetés erőssége: λ = 0 a sima OLS, nagy λ mellett minden együttható nullához közeli.</p></div>
  <div><b>L1 és L2 norma</b><i>|β| és β²</i><p>Az L1 norma az abszolútértékek összege $\sum_j|\beta_j|$ (Lasso), az L2 norma négyzete a négyzetösszeg $\sum_j\beta_j^2$ (Ridge). Az L1-büntetés a nullában „csúcsos”, ezért ott meg tud állni egy együttható; az L2 sima, ezért csak zsugorít.</p></div>
  <div><b>Szelekció kontra zsugorítás</b><i>selection vs. shrinkage</i><p>A zsugorítás az együtthatókat a nulla felé húzza, de bent hagyja őket (Ridge). A szelekció egyes együtthatókat pontosan nullára állít, vagyis kidobja a változót (Lasso, legjobb részhalmaz). Az órai diák egyik kulcskérdése éppen ez a különbség.</p></div>
  <div><b>Ritkaság</b><i>sparsity</i><p>Az a feltevés, hogy a sok lehetséges magyarázó változó közül csak kevésnek nem nulla az együtthatója. A Lasso akkor működik jól, ha a valóság ritka, vagy legalább jól közelíthető kevés változóval.</p></div>
  <div><b>Standardizálás</b><i>átlag 0, szórás 1</i><p>A büntetés az együtthatók nagyságát bünteti, az együttható nagysága viszont a változó mértékegységétől függ (forintban vagy ezer forintban mérünk). Ezért a változókat a becslés előtt standardizáljuk; a glmnet csomag ezt alapból megteszi, és az együtthatókat az eredeti skálán adja vissza.</p></div>
  <div><b>Keresztvalidáció</b><i>K-fold cross-validation</i><p>A mintát K részre osztjuk, és mindegyik részt egyszer validációs mintaként használjuk, a többin illesztünk. A K validációs hiba átlaga a modell előrejelzési hibájának becslése. Így a teljes mintát felhasználjuk, és a becslés kevésbé zajos, mint egyetlen felosztásnál.</p></div>
  <div><b>Oracle tulajdonság</b><i>Fan és Li, 2001</i><p>Egy szelekciós becslő akkor „orákulum”, ha nagy mintán (1) a valódi nem nulla változókat választja ki, 1-hez tartó valószínűséggel, és (2) ezek együtthatóit ugyanolyan pontosan becsüli, mintha előre tudtuk volna, melyik a valódi modell. A Lasso általában nem ilyen, az adaptív Lasso igen.</p></div>
  <div><b>A λ két skálája</b><i>kurzus kontra glmnet</i><p>A diákon a büntetett célfüggvény a hibanégyzetösszeg plusz $\lambda\sum_j|\beta_j|$. A glmnet csomag (és az ábráink) a hibanégyzetösszeg 1/(2n)-szeresét használja, így az ottani λ a diák szerinti λ 1/(2n)-szerese. A két skálán ugyanaz a modell más λ-számhoz tartozik; ezért egy λ-értéket mindig a skálájával együtt kell megadni.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A gondolat a matematikában régebbi, mint a statisztikában: Andrej Tyihonov 1943-ban rosszul kondicionált egyenletrendszerek stabil megoldására vezette be a négyzetes büntetést. Arthur Hoerl és Robert Kennard 1970-ben „ridge regression” néven a regresszióba hozta át, amikor a magyarázó változók erősen korreláltak és az OLS-becslés szélsőségesen instabil volt. Leo Breiman 1995-ben a „nonnegative garrote” módszerrel már egyszerre zsugorított és szelektált. Robert Tibshirani 1996-ban publikálta a Lassót (Least Absolute Shrinkage and Selection Operator), amely ugyanezt egy konvex, könnyen számolható feladatként fogalmazta meg.</p>
<p>A Lasso a 2000-es években lett tömegesen használható: Efron, Hastie, Johnstone és Tibshirani 2004-ben a LARS-algoritmussal az egész regularizációs utat ki tudta számolni, Friedman, Hastie és Tibshirani 2010-ben a koordinátánkénti optimalizálással (glmnet) tette villámgyorssá. Hui Zou és Trevor Hastie 2005-ben vezette be az elastic netet a korrelált változók problémájára, Zou 2006-ban az adaptív Lassót, és ugyanabban az évben Zhao és Yu megadta, pontosan mikor szelektál helyesen a Lasso. A közgazdaságtanban Belloni, Chernozhukov és Hansen 2014-es post-double-selection módszere tette lehetővé, hogy sok lehetséges kontrollváltozó mellett is érvényes következtetést vonjunk le egy kezelési hatásról. A pénzügyben a Lasso ma a faktorválasztás, a hozam-előrejelzés és a nagy dimenziós Granger-okság (például Wilms, Gelper és Croux 2016, a kurzus egyik cikke) alapeszköze.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Egy kis torzítás sok varianciát spórol</strong><p>Az OLS torzítatlan, de sok változónál nagyon zajos. A büntetés a becslést a nulla felé húzza: kicsit téved átlagosan, de sokkal stabilabb, és új adaton jobban jelez előre.</p></div>
  <div class="tile t2"><strong>Az abszolútérték-büntetés szelektál</strong><p>A Lasso büntetése a nullában nem sima, ezért a kis együtthatók pontosan nullára kerülnek. Egyetlen becslés egyszerre zsugorít és dönt arról, melyik változó maradjon a modellben.</p></div>
  <div class="tile t3"><strong>Előrejelzés és következtetés más feladat</strong><p>A keresztvalidált Lasso jó előrejelző, de az együtthatói torzítottak, és a kiválasztás után a szokásos konfidenciaintervallum érvénytelen. Következtetéshez külön eljárás kell, például a post-double-selection.</p></div>
</div>

<h3>A módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A modell lineáris a paraméterekben, és a hiba független a magyarázóktól.</b> A büntetett regresszió ugyanúgy a feltételes várható érték lineáris közelítését keresi, mint az OLS. Nemlinearitást csak úgy tud kezelni, ha mi magunk adunk hozzá transzformált változókat (négyzeteket, interakciókat), és ettől a változók száma gyorsan nő, ami éppen a regularizációt teszi szükségessé.</p>
<p><b>2. A valódi modell ritka, vagy jól közelíthető kevés változóval.</b> A Lasso szelekciós ereje azon múlik, hogy csak kevés együttható nagy. Ha minden változónak van kis hatása (sűrű modell), a Lasso önkényesen dob ki változókat, és a Ridge jellemzően jobban jelez előre.</p>
<p><b>3. A változók összemérhető skálán vannak.</b> A büntetés ugyanazt a λ-t alkalmazza minden együtthatóra, ezért standardizálás nélkül a kis mértékegységű (nagy számértékű) változók együtthatója kicsi, és alig büntetődik, a többié túlságosan. A standardizálás a feltétele annak, hogy a büntetés „igazságos” legyen.</p>
<p><b>4. A megfigyelések függetlenek (vagy a keresztvalidáció tiszteletben tartja a függőséget).</b> A K-szoros keresztvalidáció véletlen felosztása feltételezi, hogy a validációs pontok függetlenek a tanítóktól. Idősoroknál ez nem igaz: ott időrendet tartó, blokkos vagy gördülő ablakos validáció kell, különben a jövő információja szivárog a múlt becslésébe.</p>
<p><b>5. A helyes szelekcióhoz az irreleváns változók nem lehetnek túl erősen korreláltak a relevánsokkal.</b> Ez az irreprezentálhatósági feltétel. Ha sérül, a Lasso semmilyen λ mellett nem találja meg biztosan a valódi modellt, akármekkora a minta. Az adaptív Lasso ezt a feltételt nem igényli, ezért szelekcióra megbízhatóbb.</p>
<p><b>6. A valódi nem nulla együtthatók nem túl kicsik (béta-min feltétel).</b> Egy, a zaj szintjéhez és a büntetéshez képest nagyon kicsi együtthatót semmilyen módszer nem tud megbízhatóan megkülönböztetni a nullától. Ezért szelekciós eredményt mindig úgy kell olvasni: „a kiválasztott változók elég nagy hatásúak”, nem pedig: „a kimaradt változók hatása nulla”.</p>
</div>
</section>

<section class="sec" id="c-elorejelzes">
<h2><span class="num">1</span>Előrejelzés, túlillesztés, torzítás és variancia</h2>
<p>Az órai probléma: az adatgeneráló folyamat $y = 1\cdot x_1 + 0{,}2\,x_2 + 0{,}2\,x_3 + \varepsilon$, a zaj szórása 0,75, 32 megfigyelésünk van, és nyolc változót figyelünk meg ($x_1, \dots, x_8$), de nem tudjuk, melyik számít. A feladat: jelezzünk előre 8 új megfigyelésre. Háromféle megközelítés kínálkozik, és a fejezet mindhármat végigveszi.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Direkt: validációs minta</span><p>A 32 pontot két részre bontjuk (26 tanító, 6 validációs). A tanító részen különböző komplexitású modelleket illesztünk, a validációs részen mérjük az előrejelzési hibát (RMSE), és a legkisebb hibájú modellt választjuk. Egyszerű, de 6 pont alapján a választás nagyon zajos.</p></div>
  <div class="fcard"><span class="flabel">Indirekt: információs kritérium</span>$$\text{AIC} = 2k - 2\ln L, \qquad \text{BIC} = k\ln n - 2\ln L$$<p>Mind a 32 ponton illesztünk, és a modell illeszkedését a paraméterek számával büntetjük. A BIC büntetése nagyobb, ezért kisebb modellt választ. Részletesen: <a href="#/oko/ic">Információs kritériumok</a>.</p></div>
  <div class="fcard"><span class="flabel">Regularizáció: Lasso</span><p>Mind a 32 ponton különböző λ-jú Lasso-modelleket illesztünk, és keresztvalidációval választjuk ki a legjobbat. Nem kell végigpróbálni a $2^8 = 256$ változókombinációt: a büntetés maga dönt a változókról.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A várható előrejelzési hiba felbontása</span>$$E\big(y_0 - \hat f(x_0)\big)^2 = \big(E\hat f(x_0) - f(x_0)\big)^2 + \mathrm{Var}\,\hat f(x_0) + \sigma^2$$<p>Torzítás négyzete plusz variancia plusz az elkerülhetetlen zaj. A tanító mintán mért hiba ezt alábecsüli, mert a modell a saját zaját is „előrejelzi”.</p></div>
  <div class="fcard"><span class="flabel">Miért nem próbálunk ki minden modellt?</span>$$\#\text{modell} = 2^p, \qquad p = 40 \ \Rightarrow\ \approx 1{,}1\cdot 10^{12}$$<p>A legjobb részhalmaz kiválasztása NP-nehéz feladat: a lehetséges modellek száma exponenciálisan nő a változók számával. Nagy dimenzióban ezért kell olyan módszer, amely egyetlen konvex optimalizálással szelektál.</p></div>
</div>
<div class="viz" id="viz-poly"></div>
</section>

<section class="sec" id="c-bunt">
<h2><span class="num">2</span>Büntetett regresszió: Ridge, Lasso, elastic net</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">OLS</span>$$\hat\beta^{\text{OLS}} = \arg\min_{\beta}\sum_{i=1}^{n}\Big(y_i - \beta_0 - \sum_{j=1}^{p}\beta_j x_{ij}\Big)^2$$<p>Torzítatlan, de ha p közel van n-hez, nagy a varianciája; ha p &gt; n, nem is egyértelmű.</p></div>
  <div class="fcard"><span class="flabel">Ridge (L2-regularizáció)</span>$$\hat\beta^{\text{ridge}} = \arg\min_{\beta}\ \text{RSS}(\beta) + \lambda\sum_{j=1}^{p}\beta_j^2$$<p>Zárt alakú megoldás: $\hat\beta^{\text{ridge}} = (X^{\top}X + \lambda I)^{-1}X^{\top}y$. Minden együtthatót zsugorít, egyiket sem nullázza.</p></div>
  <div class="fcard"><span class="flabel">Lasso (L1-regularizáció)</span>$$\hat\beta^{\text{lasso}} = \arg\min_{\beta}\ \text{RSS}(\beta) + \lambda\sum_{j=1}^{p}|\beta_j|$$<p>Nincs zárt alakja (kivéve ortonormált esetben), de konvex, így gyorsan megoldható. Elég nagy λ mellett egyes együtthatók pontosan nullák: szelektál.</p></div>
  <div class="fcard"><span class="flabel">Elastic net</span>$$\text{RSS}(\beta) + \lambda_1\sum_{j}\beta_j^2 + \lambda_2\sum_{j}|\beta_j|$$<p>A két büntetés keveréke. A glmnet egy λ-val és egy α keverési aránnyal írja: $\lambda\big[\tfrac{1 - \alpha}{2}\sum_j\beta_j^2 + \alpha\sum_j|\beta_j|\big]$; α = 1 a Lasso, α = 0 a Ridge.</p></div>
</div>
<details class="derive"><summary>Levezetés: a Ridge zárt alakja és a Lasso puha küszöbölése</summary>
<p><b>Ridge.</b> A célfüggvény mátrixosan $(y - X\beta)^{\top}(y - X\beta) + \lambda\beta^{\top}\beta$ (centrált adaton, konstans nélkül). β szerint deriválva és nullával egyenlővé téve:</p>
$$-2X^{\top}(y - X\beta) + 2\lambda\beta = 0 \ \Rightarrow\ (X^{\top}X + \lambda I)\beta = X^{\top}y \ \Rightarrow\ \hat\beta^{\text{ridge}} = (X^{\top}X + \lambda I)^{-1}X^{\top}y.$$
<p>A $X^{\top}X + \lambda I$ mátrix λ &gt; 0 esetén mindig invertálható, akkor is, ha p &gt; n vagy a változók tökéletesen korreláltak: ezért oldotta meg Hoerl és Kennard a multikollinearitás problémáját. Ha $X^{\top}X = I$, a megoldás $b/(1 + \lambda)$, ahol b az OLS-becslés.</p>
<p><b>Lasso, ortonormált eset.</b> Ha $X^{\top}X = I$, a célfüggvény együtthatónként szétesik: $(b_j - \beta_j)^2 + \lambda|\beta_j|$. Ha $\beta_j \gt 0$, a derivált $-2(b_j - \beta_j) + \lambda = 0$, tehát $\beta_j = b_j - \lambda/2$, ami csak akkor pozitív, ha $b_j \gt \lambda/2$. Negatív oldalon szimmetrikusan. A nullában a függvény nem deriválható; a szubgradiens feltétel $|b_j| \le \lambda/2$ esetén a nullát adja optimumnak. Összefoglalva a puha küszöbölés (soft thresholding):</p>
$$\hat\beta_j^{\text{lasso}} = \mathrm{sign}(b_j)\Big(|b_j| - \frac{\lambda}{2}\Big)_{+}.$$
<p><b>Általános eset: koordinátánkénti optimalizálás.</b> Ha a többi együtthatót rögzítjük, egyetlen $\beta_j$-re ugyanez az egyváltozós feladat adódik, ahol $b_j$ helyére a j-edik változó és a részleges reziduum (a többi változó hatásával csökkentett y) kovarianciája kerül. A glmnet ezt ismétli körbe-körbe, amíg a megoldás nem változik; a λ-rácson felülről lefelé haladva mindig az előző megoldásból indul, így az egész út másodpercek alatt kiszámolható.</p>
</details>
<p>Az ábra azt mutatja, hogyan alakítja át az egyes módszer egyetlen együttható OLS-becslését, ha a változók ortonormáltak. A Ridge arányosan zsugorít, a Lasso eltol és a nullánál megállít, a legjobb részhalmaz (L0) vagy megtart, vagy kidob, az adaptív Lasso pedig a kis együtthatókat erősen, a nagyokat alig bünteti.</p>
<div class="viz" id="viz-thresh"></div>
</section>

<section class="sec" id="c-cv">
<h2><span class="num">3</span>A regularizációs út és a keresztvalidáció</h2>
<p>A λ-t nem tudjuk elméletből megmondani, ezért egy rácson (a glmnet alapból 100 értéken, mi 60-on) kiszámoljuk az összes megoldást, ez a regularizációs út, és keresztvalidációval választunk. Az órai diák lépései:</p>
<ol class="steps">
  <li><span class="who">1. lépés</span><b>Felosztás.</b> Az adathalmazt véletlenszerűen K részre (foldra) osztjuk; tipikusan K = 5 vagy 10.</li>
  <li><span class="who">2. lépés</span><b>Illesztés K − 1 részen.</b> Kiválasztunk egy részt, a maradék K − 1 rész adatait együtt használva különböző λ hiperparaméterekkel Lasso-modelleket illesztünk, majd ezekkel előrejelzünk a kiválasztott részre.</li>
  <li><span class="who">3. lépés</span><b>Hibaszámítás.</b> Kiszámoljuk az előrejelzés átlagos négyzetes hibáját (MSE) minden λ-ra.</li>
  <li><span class="who">4. lépés</span><b>Ismétlés.</b> A második és a harmadik lépést elvégezzük mind a K részre, így minden megfigyelés pontosan egyszer lesz validációs pont.</li>
  <li><span class="who">5. lépés</span><b>Átlagolás.</b> Minden λ-ra átlagoljuk a K rész MSE-jét; ez a CV-hiba, a szórásából pedig a standard hiba.</li>
  <li><span class="who">6. lépés</span><b>Választás.</b> Azt a λ-t választjuk, amelyiknél az átlagolt MSE a legkisebb (λ_min), vagy egyszerűbb modellért a legnagyobb olyan λ-t, amelynél a CV-hiba még a minimum plusz egy standard hibán belül van (λ_1se). Végül a teljes mintán illesztünk a választott λ-val.</li>
</ol>
<div class="fgrid">
  <div class="fcard"><span class="flabel">CV-hiba</span>$$\text{CV}(\lambda) = \frac{1}{K}\sum_{k=1}^{K}\frac{1}{n_k}\sum_{i \in \text{fold}_k}\big(y_i - \hat f^{(-k)}_{\lambda}(x_i)\big)^2$$<p>$\hat f^{(-k)}_{\lambda}$ a k-adik rész nélkül, λ büntetéssel becsült modell.</p></div>
  <div class="fcard"><span class="flabel">Egy standard hiba szabály</span>$$\lambda_{1se} = \max\{\lambda : \text{CV}(\lambda) \le \text{CV}(\lambda_{\min}) + \text{SE}(\lambda_{\min})\}$$<p>A CV-görbe a minimum körül lapos és zajos; a λ_1se ugyanolyan jó előrejelzést ad statisztikai értelemben, de kevesebb változóval.</p></div>
  <div class="fcard"><span class="flabel">Mekkora legyen K?</span><p>Kis K (például 3) esetén a tanító részek jóval kisebbek a teljes mintánál, ezért a CV-hiba felfelé torzított. Nagy K (n-ig, leave-one-out) kevésbé torzított, de a becslések erősen korreláltak, és a számítás drágább. Az 5 vagy 10 jó kompromisszum; a Gy8_5 kód a 3, 5 és 10 foldot hasonlítja össze.</p></div>
</div>
<div class="viz" id="viz-path"></div>
<p>Egyetlen minta alapján nem dönthető el, melyik módszer jobb: a következő szimuláció ugyanazt a feladatot 100 független mintán oldja meg, és összeveti az OLS-t, a legjobb részhalmazt (validációval, AIC-vel, BIC-vel), a Lassót, a Ridge-et és az adaptív Lassót, egyrészt az előrejelzés, másrészt a változószelekció szempontjából.</p>
<div class="viz" id="viz-cmp"></div>
<h3>Hogyan illesztünk Lasso-modellt a gyakorlatban?</h3>
<ol class="steps">
  <li><span class="who">Elemző</span><b>Adatelőkészítés.</b> A lehetséges magyarázó változók listájának összeállítása (transzformációk, interakciók, késleltetések), hiányzó adatok kezelése. A tesztmintát ekkor félretesszük, és a végéig nem nyúlunk hozzá.</li>
  <li><span class="who">glmnet</span><b>Standardizálás és út.</b> A program standardizál, és a λ-rácson kiszámolja a teljes regularizációs utat (az R-ben <code>glmnet(x, y, alpha = 1)</code>; α = 0 a Ridge).</li>
  <li><span class="who">glmnet</span><b>Keresztvalidáció.</b> A <code>cv.glmnet(x, y, nfolds = 5)</code> a fenti hat lépést végzi el, és megadja a λ_min és a λ_1se értékét. A standardizálásnak a foldokon belül kell történnie, különben információ szivárog a validációs részből.</li>
  <li><span class="who">Elemző</span><b>Választás a cél szerint.</b> Előrejelzéshez jellemzően λ_min, értelmezhető, kisebb modellhez λ_1se. A változószelekció stabilitását érdemes több véletlen felosztással vagy bootstrap mintákon ellenőrizni.</li>
  <li><span class="who">Elemző</span><b>Értékelés.</b> A kiválasztott modellt egyszer, a félretett tesztmintán értékeljük. Az együtthatókat nem értelmezzük okozati hatásként, és nem adunk hozzájuk szokásos standard hibát.</li>
</ol>
</section>

<section class="sec" id="c-korrelalt">
<h2><span class="num">4</span>Korrelált változók és az elastic net</h2>
<p>A Lasso egyik gyengesége a korrelált változók kezelése. Ha két változó szinte ugyanazt méri, a Lasso jellemzően csak az egyiket tartja meg, és hogy melyiket, azt a mintazaj dönti el: egy másik mintán a másikat választaná. Ráadásul ha p &gt; n, a Lasso legfeljebb n változót választhat ki. Zou és Hastie elastic netje a négyzetes büntetés hozzáadásával mindkét problémát kezeli: a korrelált változók csoportosan kerülnek be vagy ki, közel azonos együtthatóval.</p>
<div class="viz" id="viz-group"></div>
</section>

<section class="sec" id="c-adaptiv">
<h2><span class="num">5</span>Adaptív Lasso és az oracle tulajdonság</h2>
<p>A diák négy kérdésére a válasz ebben a szakaszban van: mit jelent az oracle tulajdonság, mikor nem konzisztens a Lasso, mi az adaptív Lasso célfüggvénye, és hány hiperparamétere van.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Oracle tulajdonság</span>$$P\big(\hat S = S\big) \to 1, \qquad \sqrt n\big(\hat\beta_S - \beta_S\big) \xrightarrow{d} N\big(0, \sigma^2 C_{SS}^{-1}\big)$$<p>Nagy mintán pontosan a valódi változók (S) kerülnek be, és az együtthatóik eloszlása ugyanaz, mintha előre ismertük volna S-t és csak azokon futtattunk volna OLS-t.</p></div>
  <div class="fcard"><span class="flabel">Mikor nem konzisztens a Lasso?</span>$$\big\|C_{S^cS}\,C_{SS}^{-1}\,\mathrm{sign}(\beta_S)\big\|_\infty \lt 1$$<p>Az irreprezentálhatósági feltétel (Zhao és Yu 2006; Zou 2006). Ha sérül, vagyis egy irreleváns változót a relevánsok lineáris kombinációja túl jól „reprezentál”, a Lasso szelekciója nem konzisztens. A torzítás miatt akkor sem lehet orákulum, ha a feltétel teljesül: a nagy együtthatókat is λ/2-vel zsugorítja.</p></div>
  <div class="fcard"><span class="flabel">Az adaptív Lasso célfüggvénye</span>$$\hat\beta^{\text{ada}} = \arg\min_{\beta}\ \sum_{i=1}^{n}\Big(y_i - \beta_0 - \sum_{j=1}^{p}\beta_j x_{ij}\Big)^2 + \lambda\sum_{j=1}^{p}\hat w_j|\beta_j|, \qquad \hat w_j = \frac{1}{|\hat\beta_j|^{\gamma}}$$<p>A súlyokat egy kezdeti, konzisztens becslésből számoljuk (Zou: OLS; az órai kód és p &gt; n esetén Ridge).</p></div>
  <div class="fcard"><span class="flabel">Hány hiperparamétere van?</span><p>Kettő: a büntetés erőssége λ és a súlyok kitevője γ (Zou szerint γ &gt; 0, tipikusan 0,5, 1 vagy 2; a gyakorlatban sokszor γ = 1, ahogy az órai kódban is). Mindkettőt keresztvalidációval lehet választani. Implicit harmadik döntés a kezdeti becslő megválasztása, és ha az Ridge, annak saját λ-ja.</p></div>
</div>
<details class="derive"><summary>Miért orákulum az adaptív Lasso? (Zou 2006, 2. tétel, vázlat)</summary>
<p>Tegyük fel, hogy a kezdeti becslő $\sqrt n$-konzisztens (például OLS), és λ úgy nő a mintamérettel, hogy $\lambda_n/\sqrt n \to 0$, de $\lambda_n n^{(\gamma - 1)/2} \to \infty$ (ez a kurzus skálázásában értendő).</p>
<p><b>Valódi változók:</b> ha $\beta_j \ne 0$, akkor $\hat w_j \to 1/|\beta_j|^{\gamma}$, ami véges. A büntetés hatása az együtthatóra $\lambda_n\hat w_j/\sqrt n \to 0$ nagyságrendű, tehát a becslés torzítása eltűnik, és az együttható úgy viselkedik, mint a valódi modellen futtatott OLS.</p>
<p><b>Irreleváns változók:</b> ha $\beta_j = 0$, a kezdeti becslés $O(1/\sqrt n)$ nagyságú, így $\hat w_j$ nagyságrendje $n^{\gamma/2}$, és a büntetés $\lambda_n n^{\gamma/2}/\sqrt n = \lambda_n n^{(\gamma - 1)/2} \to \infty$. Egy ilyen változó nem nulla együtthatója ezért végtelenül drága, a becslés 1-hez tartó valószínűséggel nullát ad.</p>
<p>Az irreprezentálhatósági feltételre nincs szükség, mert a súlyok automatikusan „kikapcsolják” a büntetést a valódi változókon és felnagyítják az irrelevánsakon. Ortonormált esetben ez jól látszik: a küszöb $\lambda/(2|b_j|^{\gamma})$, kicsi b esetén óriási, nagy b esetén elhanyagolható.</p>
</details>
<div class="viz" id="viz-zou"></div>
<p>A kurzus <a href="#/oko/granger">Granger-okság</a> részében tárgyalt cikk (Wilms, Gelper és Croux 2016) éppen ezért használ adaptív Lassót: sok idősor és sok késleltetés mellett a Granger-oksági hálózat feltárásához helyes szelekció kell, nem csak jó előrejelzés. A szelekció bizonytalanságát ott bootstrap eljárással mérik (lásd a <a href="#/oko/bootstrap">Bootstrap</a> fejezetet).</p>
</section>

<section class="sec" id="c-pds">
<h2><span class="num">6</span>Következtetés Lasso után: post-double-selection</h2>
<p>A Lasso előnye, hogy nem kell elméleti modell a releváns magyarázó változók kiválasztásához. Hátránya, hogy torzított becslést ad, és a kiválasztás után a konfidenciaintervallum nem készíthető a „hagyományos módon”: ha ugyanazon az adaton választunk változót és becsülünk standard hibát, a választás véletlenségét figyelmen kívül hagyjuk. A tipikus kérdés a gyakorlatban: mekkora egy kezelés (d) hatása y-ra, ha sok lehetséges kontrollváltozónk van, és nem tudjuk, melyik kell.</p>
<div class="deal" data-deal="pds"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A modell</span>$$y_i = \theta d_i + x_i^{\top}\beta + \varepsilon_i, \qquad d_i = x_i^{\top}\delta + v_i$$<p>θ az okozati hatás, ha a megfigyelt x-ek között minden confounder szerepel (feltételes függetlenség, lásd a <a href="#/oko/kauzalitas">Kauzalitás</a> fejezetet). A β és δ ritka: kevés x számít.</p></div>
  <div class="fcard"><span class="flabel">A naiv út hibája</span>$$\text{torzítás} \approx \frac{\mathrm{Cov}(d, x_{\text{kihagyott}}^{\top}\beta)}{\mathrm{Var}(d)}$$<p>Az y-ra futtatott Lasso kihagyja azokat a confoundereket, amelyek y-t csak gyengén befolyásolják. Ha ezek d-re erősen hatnak, a kihagyott változó torzítása nagy marad, és nagy mintán sem tűnik el.</p></div>
  <div class="fcard"><span class="flabel">Post-double-selection</span>$$\hat S = \hat S_y \cup \hat S_d$$<p>Belloni, Chernozhukov és Hansen (2014): Lasso y-ra az x-eken, Lasso d-re az x-eken, majd OLS d-vel és a két halmaz uniójával. A szokásos (robusztus) standard hiba érvényes.</p></div>
</div>
<h3>A post-double-selection lépései</h3>
<ol class="steps">
  <li><span class="who">1. Lasso</span><b>A kimenet modellje.</b> Lasso y-ra az összes lehetséges kontrollon (d nélkül). A kiválasztott halmaz $\hat S_y$: a változók, amelyek y-t előrejelzik.</li>
  <li><span class="who">2. Lasso</span><b>A kezelés modellje.</b> Lasso d-re ugyanezeken a kontrollokon. A kiválasztott halmaz $\hat S_d$: a változók, amelyek a kezelést előrejelzik. Itt kerülnek elő azok a confounderek, amelyeket az első lépés elmulasztott.</li>
  <li><span class="who">OLS</span><b>Utólagos regresszió.</b> OLS y-ra d-vel és $\hat S_y \cup \hat S_d$ változóival (a kutató által fontosnak tartott kontrollok is hozzáadhatók). A θ együttható és heteroszkedaszticitás-robusztus standard hibája adja a következtetést.</li>
  <li><span class="who">Elemző</span><b>A büntetés megválasztása.</b> A λ itt nem keresztvalidációval, hanem elméleti szabállyal (plug-in) készül, amely azt biztosítja, hogy zajból eredő változó csak kis valószínűséggel kerüljön be. Az R-ben a <code>hdm</code> csomag <code>rlassoEffect</code> függvénye így működik.</li>
</ol>
<p>Miért működik? A Frisch–Waugh–Lovell-tétel szerint θ OLS-becslése az y és a d kontrollokra vett reziduumainak regressziójából jön. Egy kihagyott változó csak akkor okoz torzítást, ha y-ra és d-re is hat; a kettős szelekció mellett egy ilyen változó csak akkor maradhat ki, ha mindkét Lasso kihagyja, vagyis ha mindkét hatása kicsi, és akkor a torzítás (a két hatás szorzata) elhanyagolható. Ezt a tulajdonságot nevezik „Neyman-ortogonalitásnak”, és ez a double machine learning módszerek alapgondolata.</p>
<div class="viz" id="viz-pds"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Standardizálás elmulasztása</span><p>Ha a változók eltérő mértékegységűek, a büntetés önkényesen sújtja őket. A glmnet alapból standardizál; saját implementációnál vagy más csomagnál erre figyelni kell.</p></div>
  <div class="fcard"><span class="flabel">A Lasso-együttható okozati értelmezése</span><p>A Lasso együtthatói zsugorítottak (a nulla felé torzítottak), és a változók közül sokszor véletlenszerűen választ. Egy kimaradt változó nem jelenti, hogy nincs hatása; egy bent maradt sem azt, hogy okozza y-t.</p></div>
  <div class="fcard"><span class="flabel">OLS standard hiba a kiválasztott modellen</span><p>Ha a Lasso után ugyanazon az adaton OLS-t futtatunk, és a szokásos t-próbát közöljük, a szignifikancia túl optimista: a kiválasztás is az adatból történt. Következtetéshez mintafelosztás vagy post-double-selection kell.</p></div>
  <div class="fcard"><span class="flabel">Véletlen keresztvalidáció idősoron</span><p>Ha a foldok véletlenszerűen keverik a napokat, a modell a jövő adataiból tanulva jelzi előre a múltat, és a CV-hiba túl optimista. Idősornál időrendi (gördülő vagy blokkos) validáció kell.</p></div>
  <div class="fcard"><span class="flabel">Információszivárgás a foldok között</span><p>Ha a standardizálást, a változók előszűrését vagy a hiányzó értékek pótlását a teljes mintán végezzük, majd utána keresztvalidálunk, a validációs rész információja már a tanítóba került. Minden adatfüggő lépést a foldokon belül kell elvégezni.</p></div>
  <div class="fcard"><span class="flabel">λ_min használata szelekcióra</span><p>A CV-hibát minimalizáló λ az előrejelzésre optimális, és jellemzően túl sok változót hagy bent. Ha a cél a releváns változók azonosítása, λ_1se, adaptív Lasso vagy stabilitásszelekció a jobb választás.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Gyakorlás</h2>
<div class="quiz">
<details><summary>Mi a különbség a szelekció és a zsugorítás (selection vs. shrinkage) között? Melyik módszer mit csinál?</summary>
<div class="ans">A zsugorítás az együtthatókat a nulla felé húzza, de nem nullázza (Ridge). A szelekció egyes együtthatókat pontosan nullára állít, vagyis kidobja a változót (legjobb részhalmaz). A Lasso mindkettőt csinálja: a kis együtthatókat nullázza, a nagyokat λ/2-vel (ortonormált esetben) zsugorítja. Az elastic net szintén.</div></details>
<details><summary>Írd fel a Ridge-becslés zárt alakját! Miért mindig létezik?</summary>
<div class="ans">$\hat\beta^{\text{ridge}} = (X^{\top}X + \lambda I)^{-1}X^{\top}y$. A $X^{\top}X$ pozitív szemidefinit, a $\lambda I$ hozzáadása λ &gt; 0 esetén minden sajátértéket legalább λ-ra emel, így a mátrix pozitív definit és invertálható, akkor is, ha p &gt; n vagy tökéletes multikollinearitás van.</div></details>
<details><summary>Ortonormált magyarázóknál mi a Lasso-becslés? Hogyan változik egy b = 2 és egy b = 0,3 OLS-együttható λ = 1 mellett (kurzus skálázás)?</summary>
<div class="ans">$\hat\beta = \mathrm{sign}(b)(|b| - \lambda/2)_{+}$. λ = 1-nél a küszöb 0,5: a b = 2 együtthatóból 1,5 lesz, a b = 0,3 nulla. Ridge ugyanitt $b/(1 + \lambda)$: 1 és 0,15.</div></details>
<details><summary>Írd le a K-szoros keresztvalidáció lépéseit a Lasso λ-jának kiválasztására!</summary>
<div class="ans">(1) Az adatot véletlenszerűen K részre osztjuk. (2) Egy részt félreteszünk, a maradék K − 1 részen különböző λ-kkal Lasso-modelleket illesztünk, és a félretett részre előrejelzünk. (3) Kiszámoljuk az előrejelzés MSE-jét. (4) Ezt mind a K részre megismételjük. (5) λ-nként átlagoljuk a K MSE-t. (6) A legkisebb átlagos MSE-hez tartozó λ-t választjuk (vagy a λ_1se-t), és a teljes mintán újraillesztünk.</div></details>
<details><summary>Mit jelent, hogy egy becslés oracle tulajdonsággal rendelkezik?</summary>
<div class="ans">Nagy mintán (1) 1-hez tartó valószínűséggel pontosan a valódi nem nulla változókat választja ki, és (2) ezek együtthatóinak aszimptotikus eloszlása ugyanaz, mintha előre tudtuk volna a valódi modellt, és csak azon futtattunk volna OLS-t. Úgy viselkedik, mintha egy „orákulum” elárulta volna, melyik változó számít.</div></details>
<details><summary>Milyen esetben nem lesz a Lasso-becslés konzisztens (a változószelekció értelmében)?</summary>
<div class="ans">Ha sérül az irreprezentálhatósági feltétel: $\|C_{S^cS}C_{SS}^{-1}\mathrm{sign}(\beta_S)\|_\infty \ge 1$, vagyis egy irreleváns változó túl erősen korrelál a releváns változók egy lineáris kombinációjával. Zou (2006) példájában (három valódi változó egymás közt −0,39, a negyedik velük 0,23 korrelációval) a mutató 3,14, és a Lasso semmilyen λ mellett nem találja meg biztosan a valódi modellt. Emellett a Lasso a nagy együtthatókat is torzítja, így az oracle tulajdonság második fele sem teljesül.</div></details>
<details><summary>Mi az adaptív Lasso célfüggvénye, és hány hiperparamétere van?</summary>
<div class="ans">$\sum_i(y_i - \beta_0 - \sum_j\beta_j x_{ij})^2 + \lambda\sum_j\hat w_j|\beta_j|$, ahol $\hat w_j = 1/|\hat\beta_j|^{\gamma}$ egy kezdeti konzisztens becslésből (OLS vagy Ridge). Két hiperparamétere van: λ és γ; mindkettő keresztvalidációval választható. A kezdeti becslő megválasztása (és Ridge esetén annak λ-ja) további döntés.</div></details>
<details><summary>Miért választ a Lasso két erősen korrelált változó közül csak egyet, és mit tesz ezzel szemben az elastic net?</summary>
<div class="ans">Azonos előjelű együtthatóknál az L1-büntetés csak az összegtől függ, így a büntetés közömbös a megosztás iránt, és a megoldás a mintazajtól függően az egyik változóra kerül. Az elastic net négyzetes tagja szigorúan konvexszé teszi a célfüggvényt, és az egyenlő megosztást részesíti előnyben: a korrelált változók csoportosan, hasonló együtthatóval kerülnek be.</div></details>
<details><summary>Miért torzít a naiv „Lasso, majd OLS” eljárás egy kezelési hatás becslésénél, és hogyan javítja ezt a post-double-selection?</summary>
<div class="ans">Az y-ra futtatott Lasso csak az y előrejelzéséhez szükséges változókat tartja meg; azok a confounderek, amelyek y-ra gyengén, de d-re erősen hatnak, kimaradnak, és kihagyott változó torzítást okoznak. A post-double-selection d-re is futtat egy Lassót, amely ezeket a változókat megtalálja, és a két kiválasztott halmaz uniójával futtat OLS-t. Így csak az a változó maradhat ki, amely y-ra és d-re is gyengén hat, és ennek torzítása elhanyagolható; a szokásos konfidenciaintervallum érvényes.</div></details>
<details><summary>Melyik módszert választanád (a) előrejelzésre, (b) változószelekcióra, (c) egy kezelési hatás következtetésére, ha sok a lehetséges változó?</summary>
<div class="ans">(a) Keresztvalidált Lasso (λ_min), Ridge vagy elastic net; sűrű modellnél a Ridge, korrelált csoportoknál az elastic net. (b) Adaptív Lasso, λ_1se-vel választott Lasso vagy BIC, a szelekció stabilitásának ellenőrzésével. (c) Post-double-selection (vagy double machine learning), mert ez ad érvényes standard hibát a kezelési hatásra.</div></details>
</div>
</section>
`;

  // ---------- 1. Túlillesztés: polinomfokszám, tanító és validációs hiba ----------
  const fTrue = x => 1 - 2 * x - 3 * x * x + 5 * x ** 3;
  // Legendre-bázis az u = 2x − 1 változóban: ugyanazt a polinomteret feszíti ki, mint 1, x, …, x^d, de jól kondicionált
  const legendre = (x, d) => { const u = 2 * x - 1, P = [1, u]; for (let k = 1; k < d; k++) P.push(((2 * k + 1) * u * P[k] - k * P[k - 1]) / (k + 1)); return P.slice(1, d + 1); };
  function polyFit(xs, ys, d) { const f = ols(xs.map(x => legendre(x, d)), ys); return f ? (x => legendre(x, d).reduce((s, v, j) => s + v * f.b[j + 1], f.b[0])) : null; }
  const rmse = (fn, xs, ys) => Math.sqrt(xs.reduce((s, x, i) => s + (ys[i] - fn(x)) ** 2, 0) / xs.length);

  function vizPoly(root) {
    const f = frame(root, 'Túlillesztés: minél rugalmasabb a modell, annál jobb a tanító mintán, de nem az új adaton', 'A valódi összefüggés egy harmadfokú polinom (a szemináriumi példa: 1 − 2x − 3x² + 5x³), a megfigyelések ehhez adott zaj. A minta 80%-án (tanító minta) d-edfokú polinomot illesztünk, a maradék 20%-on (validációs minta) mérjük, mennyire jól jelez előre. A jobb oldali panelen választhatsz: az adott minta hibái a fokszám szerint, vagy 200 szimulált minta alapján a várható előrejelzési hiba felbontása torzításra és varianciára.');
    const go = later(() => upd());
    const sD = slider(f.ctr, { label: 'polinom fokszáma d', min: 1, max: 9, step: 1, value: 3, format: n0 }, () => go());
    const sN = slider(f.ctr, { label: 'mintaméret n', min: 20, max: 200, step: 5, value: 50, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'zaj szórása σ', min: 0.25, max: 1.5, step: 0.05, value: 0.75, format: n2 }, () => go());
    const sSeed = slider(f.ctr, { label: 'minta sorszáma', min: 1, max: 30, step: 1, value: 25, format: n0 }, () => go());
    const mode = choice(f, [['rmse', 'Hiba a fokszám szerint (ez a minta)'], ['bv', 'Torzítás² és variancia (200 minta)']], 'rmse', () => go());
    const [Lp, Rp] = twin(f);
    let bvCache = { key: '' };
    function biasVar(n, s) {
      const key = n + '|' + s; if (bvCache.key === key) return bvCache.res;
      const g = rng(777), R = 200, grid = Array.from({ length: 41 }, (_, i) => i / 40), ntr = Math.round(0.8 * n);
      const pr = Array.from({ length: 9 }, () => grid.map(() => [])), te = new Array(9).fill(0);
      for (let r = 0; r < R; r++) {
        const xs = [], ys = []; for (let i = 0; i < ntr; i++) { const x = g(); xs.push(x); ys.push(fTrue(x) + s * normal(g)); }
        for (let d = 1; d <= 9; d++) { const fn = polyFit(xs, ys, d); if (!fn) continue; grid.forEach((x, k) => pr[d - 1][k].push(fn(x))); }
      }
      const res = pr.map((rows, di) => { let b2 = 0, v = 0; rows.forEach((vals, k) => { const m = mean(vals); b2 += (m - fTrue(grid[k])) ** 2 / grid.length; v += vals.reduce((a, q) => a + (q - m) ** 2, 0) / vals.length / grid.length; });
        return { d: di + 1, b2, v, mse: b2 + v + s * s }; });
      bvCache = { key, res }; return res;
    }
    function upd() {
      const d = sD.value, n = sN.value, s = sS.value, g = rng(1000 + sSeed.value * 7919), ntr = Math.round(0.8 * n);
      const xs = [], ys = []; for (let i = 0; i < n; i++) { const x = g(); xs.push(x); ys.push(fTrue(x) + s * normal(g)); }
      const xt = xs.slice(0, ntr), yt = ys.slice(0, ntr), xv = xs.slice(ntr), yv = ys.slice(ntr);
      const errs = []; for (let k = 1; k <= 9; k++) { const fn = polyFit(xt, yt, k); errs.push(fn ? { k, tr: rmse(fn, xt, yt), va: rmse(fn, xv, yv), fn } : null); }
      const cur = errs[d - 1], best = errs.filter(Boolean).reduce((a, b) => (b.va < a.va ? b : a));
      const lo = Math.min(...ys) - 0.4, hi = Math.max(...ys) + 0.4, grid = Array.from({ length: 201 }, (_, i) => i / 200);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'x', format: n1, ticks: 5 }, y: { domain: [lo, hi], label: 'y', format: n1 },
        legend: [{ label: 'tanító minta', color: C1, point: true }, { label: 'validációs minta', color: C2, point: true }, { label: 'valódi f(x)', color: 'var(--text-primary)' }, { label: `illesztett, d = ${d}`, color: C4 }],
        series: [{ type: 'line', data: grid.map(x => [x, fTrue(x)]), color: 'var(--text-primary)', width: 1.6, dash: '5 4', hover: false },
          { type: 'line', data: grid.map(x => [x, cur.fn(x)]), color: C4, width: 2.4, name: `${d}-edfokú illesztés` },
          { type: 'points', data: xt.map((x, i) => [x, yt[i]]), color: C1, r: 3.6, name: 'tanító' }, { type: 'points', data: xv.map((x, i) => [x, yv[i]]), color: C2, r: 4.2, name: 'validációs' }],
        tooltip: (q, se) => `${se.name}<br>x = ${n2(q[0])}<br>y = ${n2(q[1])}` });
      if (mode() === 'rmse') {
        const ok = errs.filter(Boolean), top = Math.max(...ok.map(e => Math.max(e.tr, e.va)));
        draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0.5, 9.5], label: 'polinom fokszáma d', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 9 }, y: { domain: [0, Math.min(top * 1.1, 4 * s + 1)], label: 'RMSE', format: n2 },
          legend: [{ label: 'tanító RMSE', color: C1 }, { label: 'validációs RMSE', color: C2 }, { label: 'σ (elkerülhetetlen)', color: MUTED }],
          series: [{ type: 'hline', value: s, color: MUTED, dash: '4 4' }, { type: 'vline', value: d, color: C4, dash: '1 0', width: 1 },
            { type: 'line', data: ok.map(e => [e.k, e.tr]), color: C1, width: 2.2, name: 'tanító' }, { type: 'points', data: ok.map(e => [e.k, e.tr]), color: C1, r: 4, name: 'tanító' },
            { type: 'line', data: ok.map(e => [e.k, e.va]), color: C2, width: 2.2, name: 'validációs' }, { type: 'points', data: ok.map(e => [e.k, e.va]), color: C2, r: 4, name: 'validációs' }],
          tooltip: (q, se) => `d = ${q[0]}<br>${se.name} RMSE: ${n3(q[1])}` });
      } else {
        const bv = biasVar(n, s), top = Math.max(...bv.map(r => r.mse));
        draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0.5, 9.5], label: 'polinom fokszáma d', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 9 }, y: { domain: [0, Math.min(top * 1.08, 3 * s * s + 0.6)], label: 'négyzetes hiba', format: n2 },
          legend: [{ label: 'torzítás²', color: C1 }, { label: 'variancia', color: C3 }, { label: 'várható teszt MSE', color: C2 }, { label: 'σ²', color: MUTED }],
          series: [{ type: 'hline', value: s * s, color: MUTED, dash: '4 4' }, { type: 'vline', value: d, color: C4, dash: '1 0', width: 1 },
            { type: 'line', data: bv.map(r => [r.d, r.b2]), color: C1, width: 2.2, name: 'torzítás²' }, { type: 'line', data: bv.map(r => [r.d, r.v]), color: C3, width: 2.2, name: 'variancia' },
            { type: 'line', data: bv.map(r => [r.d, r.mse]), color: C2, width: 2.6, name: 'várható teszt MSE' }, { type: 'points', data: bv.map(r => [r.d, r.mse]), color: C2, r: 4, name: 'várható teszt MSE' }],
          tooltip: (q, se) => `d = ${q[0]}<br>${se.name}: ${n3(q[1])}` });
      }
      const bv = biasVar(n, s), bd = bv[d - 1], bbest = bv.reduce((a, b) => (b.mse < a.mse ? b : a));
      f.out.innerHTML = `<span>tanító RMSE: <b>${n3(cur.tr)}</b></span><span>validációs RMSE: <b>${n3(cur.va)}</b></span><span>validáció szerint legjobb: <b>d = ${best.k}</b></span><span>várhatóan legjobb (200 minta): <b>d = ${bbest.d}</b></span>`;
      explain(f.calc, null, [
        [`A ${n} megfigyelésből ${ntr} a tanító, ${n - ntr} a validációs minta. A tanító mintán a d = ${d} fokú polinom együtthatóit legkisebb négyzetekkel becsüljük (${d + 1} paraméter), majd mindkét mintán kiszámoljuk a hiba négyzetes átlagának gyökét:`, String.raw`\text{RMSE} = \sqrt{\frac{1}{m}\sum_{i=1}^{m}\big(y_i - \hat f(x_i)\big)^2}, \qquad \text{RMSE}_{\text{tanító}} = ${F(cur.tr, 3)}, \quad \text{RMSE}_{\text{valid}} = ${F(cur.va, 3)}`],
        ['A tanító hiba a fokszámmal sosem nő: a magasabb fokú polinom tartalmazza az alacsonyabbakat, így a legkisebb négyzetes illesztés legalább olyan jó. A validációs hiba viszont az új pontokon mér, és egy ponton túl nőni kezd, mert a modell már a zajt is megtanulja. Ennél a mintánál a validációs hiba a d = ' + best.k + ' fokszámnál a legkisebb. Lapozz a minták között: ' + (n - ntr) + ' validációs pont alapján a „legjobb” fokszám mintáról mintára sokat ugrál, ezért megbízhatóbb a keresztvalidáció, amely minden pontot felhasznál validációra:', String.raw`\hat d = \arg\min_d \text{RMSE}_{\text{valid}}(d) = ${best.k}, \qquad \text{RMSE}_{\text{valid}}(${best.k}) = ${F(best.va, 3)}`],
        [`Egy új pontban a várható négyzetes előrejelzési hiba három részre bomlik. 200 szimulált tanító mintán (mindegyik ${ntr} pont) a d = ${d} fokú illesztés átlagos torzításnégyzete és varianciája a [0, 1] intervallum 41 pontjára átlagolva:`, String.raw`E\big(y_0 - \hat f(x_0)\big)^2 = \underbrace{\big(E\hat f(x_0) - f(x_0)\big)^2}_{\text{torzítás}^2 = ${F(bd.b2, 4)}} + \underbrace{\mathrm{Var}\,\hat f(x_0)}_{${F(bd.v, 4)}} + \underbrace{\sigma^2}_{${F(s * s, 4)}} = ${F(bd.mse, 4)}`],
        [`Alacsony fokszámnál a torzítás dominál (a modell nem tudja követni a görbületet), magasnál a variancia (a becslés mintáról mintára ugrál). A várható hiba ott a legkisebb, ahol a kettő összege minimális; itt d = ${bbest.d}. A valódi összefüggés harmadfokú, de kis mintánál vagy nagy zajnál egy egyszerűbb modell is nyerhet, mert kisebb a varianciája.`, String.raw`d^{*} = \arg\min_d \big(\text{torzítás}^2_d + \text{variancia}_d\big) = ${bbest.d}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Ortonormált eset: zsugorítás és küszöbölés ----------
  function vizThresh(root) {
    const f = frame(root, 'Mit csinál a büntetés egyetlen együtthatóval? Zsugorítás és küszöbölés', 'Ha a magyarázó változók ortonormáltak (XᵀX = I), minden módszer becslése az OLS-becslés egy egyszerű függvénye, együtthatónként külön. A vízszintes tengelyen az OLS-becslés, a függőlegesen az, amivé az egyes módszerek alakítják. A pontok a csúszkával választott OLS-értéknél mutatják az eredményt. (A kurzus skálázása: a büntetett célfüggvény a hibanégyzetösszeg plusz λ-szor a büntetés.)');
    const sL = slider(f.ctr, { label: 'büntetés λ', min: 0, max: 3, step: 0.05, value: 1, format: n2 }, upd);
    const sG = slider(f.ctr, { label: 'adaptív súly kitevője γ', min: 0.5, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const sB = slider(f.ctr, { label: 'OLS-becslés b', min: -3, max: 3, step: 0.05, value: 1.5, format: n2 }, upd);
    const ridge = (b, l) => b / (1 + l), lasso = (b, l) => soft(b, l / 2), ada = (b, l, g) => (b === 0 ? 0 : soft(b, l / (2 * Math.abs(b) ** g))), hard = (b, l) => (b * b > l ? b : 0);
    function upd() {
      const l = sL.value, g = sG.value, b = sB.value, xs = Array.from({ length: 601 }, (_, i) => -3 + i / 100);
      const vals = { r: ridge(b, l), l: lasso(b, l), a: ada(b, l, g), h: hard(b, l) };
      draw(f.plot, { width: 760, height: 380, autoFit: false, x: { domain: [-3, 3], label: 'OLS-becslés b', format: n1 }, y: { domain: [-3, 3], label: 'büntetett becslés', format: n1 },
        legend: [{ label: 'OLS (nincs büntetés)', color: MUTED }, { label: 'Ridge', color: C3 }, { label: 'Lasso', color: C1 }, { label: `adaptív Lasso (γ = ${n1(g)})`, color: C2 }, { label: 'legjobb részhalmaz', color: C4 }],
        series: [{ type: 'line', data: [[-3, -3], [3, 3]], color: MUTED, width: 1.2, dash: '4 4', hover: false }, { type: 'vline', value: b, color: MUTED, dash: '2 3' },
          { type: 'line', data: [[-3, -3], [-Math.sqrt(l), -Math.sqrt(l)], [NaN, NaN], [-Math.sqrt(l), 0], [Math.sqrt(l), 0], [NaN, NaN], [Math.sqrt(l), Math.sqrt(l)], [3, 3]], color: C4, width: 2, name: 'legjobb részhalmaz' },
          { type: 'line', data: xs.map(x => [x, ridge(x, l)]), color: C3, width: 2.2, name: 'Ridge' },
          { type: 'line', data: xs.map(x => [x, ada(x, l, g)]), color: C2, width: 2.2, name: 'adaptív Lasso' },
          { type: 'line', data: xs.map(x => [x, lasso(x, l)]), color: C1, width: 2.4, name: 'Lasso' },
          { type: 'points', data: [[b, vals.r]], color: C3, r: 5.5, name: 'Ridge' }, { type: 'points', data: [[b, vals.l]], color: C1, r: 5.5, name: 'Lasso' },
          { type: 'points', data: [[b, vals.a]], color: C2, r: 5.5, name: 'adaptív Lasso' }, { type: 'points', data: [[b, vals.h]], color: C4, r: 5.5, name: 'legjobb részhalmaz' }],
        tooltip: (q, se) => `${se.name}<br>OLS: ${n2(q[0])} → ${n3(q[1])}` });
      const zero = Object.entries({ Lasso: vals.l, 'adaptív Lasso': vals.a, 'legjobb részhalmaz': vals.h }).filter(([, v]) => v === 0).map(([k]) => k);
      f.out.innerHTML = `<span>Ridge: <b>${n3(vals.r)}</b></span><span>Lasso: <b>${n3(vals.l)}</b></span><span>adaptív Lasso: <b>${n3(vals.a)}</b></span><span>legjobb részhalmaz: <b>${n3(vals.h)}</b></span>`;
      const ab = Math.abs(b), thrA = ab > 0 ? l / (2 * ab ** g) : Infinity;
      explain(f.calc, null, [
        ['Ortonormált magyarázóknál a hibanégyzetösszeg együtthatónként szétesik, így minden együtthatóra külön egy egyváltozós feladatot kell megoldani, ahol b az OLS-becslés:', String.raw`\sum_i (y_i - x_i^{\top}\beta)^2 = \text{konst.} + \sum_j (b_j - \beta_j)^2`],
        [`Ridge: a \\((b - \\beta)^2 + \\lambda\\beta^2\\) deriváltja nulla, ha \\(\\beta = b/(1 + \\lambda)\\). Minden együtthatót ugyanazzal az arányban zsugorít, de soha nem tesz pontosan nullává.`, String.raw`\hat\beta^{\text{ridge}} = \frac{b}{1 + \lambda} = \frac{${sg(b, 2)}}{1 + ${F(l, 2)}} = ${F(vals.r, 3)}`],
        [`Lasso: a \\((b - \\beta)^2 + \\lambda|\\beta|\\) nem deriválható a nullában. Ha β ≠ 0, a derivált \\(-2(b - \\beta) + \\lambda\\,\\mathrm{sign}(\\beta) = 0\\), vagyis \\(\\beta = b - \\tfrac{\\lambda}{2}\\mathrm{sign}(b)\\); ez csak akkor konzisztens, ha \\(|b| \\gt \\lambda/2\\). Különben a nulla az optimum. Ez a puha küszöbölés: a nagy együtthatókat is λ/2-vel tolja a nulla felé.`, String.raw`\hat\beta^{\text{lasso}} = \mathrm{sign}(b)\Big(|b| - \frac{\lambda}{2}\Big)_{+} = \mathrm{sign}(${F(b, 2)})\big(${F(ab, 2)} - ${F(l / 2, 3)}\big)_{+} = ${F(vals.l, 3)}`],
        [`Adaptív Lasso: a büntetés együtthatónkénti súlya \\(w = 1/|b|^{\\gamma}\\), ezért a küszöb \\(\\lambda/(2|b|^{\\gamma})\\). A kicsi (valószínűleg nulla) együtthatók nagy küszöböt kapnak, a nagyok kicsit: a nagy együttható alig torzul, ez az oracle tulajdonság kulcsa.`, String.raw`\hat\beta^{\text{ada}} = \mathrm{sign}(b)\Big(|b| - \frac{\lambda}{2|b|^{\gamma}}\Big)_{+}, \qquad \text{küszöb} = ${isFinite(thrA) ? F(thrA, 3) : String.raw`\infty`}, \qquad \hat\beta^{\text{ada}} = ${F(vals.a, 3)}`],
        [`Legjobb részhalmaz (L0-büntetés, \\(\\lambda\\cdot\\#\\{\\beta_j \\ne 0\\}\\)): megtartja az együtthatót változatlanul, ha \\(b^2 \\gt \\lambda\\), különben nullázza. Torzítatlan a megtartottakra, de ugrásszerű: egy kis adatváltozás be- vagy kiejthet egy változót, ezért instabil.` + (zero.length ? ` A választott b mellett nullát ad: ${zero.join(', ')}.` : ''), String.raw`\hat\beta^{\text{L0}} = b\cdot\mathbf 1\{|b| \gt \sqrt{\lambda}\}, \qquad \sqrt{\lambda} = ${F(Math.sqrt(l), 3)}, \qquad \hat\beta^{\text{L0}} = ${F(vals.h, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Regularizációs út és keresztvalidáció (az órai adatgeneráló folyamat) ----------
  const BETA8 = [1, 0.2, 0.2, 0, 0, 0, 0, 0];
  function genLin(g, n, beta, s) { const X = [], y = []; for (let i = 0; i < n; i++) { const x = beta.map(() => normal(g)); X.push(x); y.push(x.reduce((a, v, j) => a + v * beta[j], 0) + s * normal(g)); } return { X, y }; }
  const vecTex = b => String.raw`\big(` + b.map(v => (Math.abs(v) < 1e-10 ? '0' : F(v, 3))).join(';\\ ') + String.raw`\big)`;
  const METH = { l: 'Lasso', r: 'Ridge', e: 'Elastic net (α = 0,5)', a: 'Adaptív Lasso' };
  function fitMethod(m, X, y, K, seed) {
    if (m === 'a') { const cr = cvEnet(X, y, { a: 0, K, g: rng(seed) }); const w = cr.fits[cr.iMin].b.map(v => 1 / Math.max(Math.abs(v), 1e-6));
      return Object.assign(cvEnet(X, y, { w, K, g: rng(seed + 1) }), { wRaw: w, ridge: cr }); }
    return cvEnet(X, y, { a: m === 'r' ? 0 : m === 'e' ? 0.5 : 1, K, g: rng(seed) });
  }

  function vizPath(root) {
    const f = frame(root, 'Regularizációs út és keresztvalidáció: y = x₁ + 0,2x₂ + 0,2x₃, nyolc megfigyelt változóval', 'Az órai példa: nyolc független, standard normális magyarázó változó, amelyek közül csak az első három számít (együtthatók 1; 0,2; 0,2), a zaj szórása 0,75. A bal oldalon az együtthatók a büntetés erősségének függvényében (jobbra nő a büntetés), a jobb oldalon a K-szoros keresztvalidációs hiba ugyanazon a λ-rácson. A borostyán szaggatott vonal a CV-hibát minimalizáló λ_min, a szürke a „legegyszerűbb, egy standard hibán belüli” λ_1se, a fehér a csúszkával választott λ.');
    const go = later(() => upd());
    let cache = { key: '' }, resetPos = true;
    const meth = choice(f, [['l', 'Lasso'], ['r', 'Ridge'], ['e', 'Elastic net (α = 0,5)'], ['a', 'Adaptív Lasso']], 'l', () => { resetPos = true; go(); });
    const sN = slider(f.ctr, { label: 'mintaméret n', min: 20, max: 200, step: 5, value: 40, format: n0 }, () => { resetPos = true; go(); });
    const sSeed = slider(f.ctr, { label: 'minta sorszáma', min: 1, max: 30, step: 1, value: 3, format: n0 }, () => { resetPos = true; go(); });
    const sK = slider(f.ctr, { label: 'foldok száma K', min: 3, max: 10, step: 1, value: 5, format: n0 }, () => { resetPos = true; go(); });
    const sI = slider(f.ctr, { label: 'választott λ helye a rácson', min: 0, max: 59, step: 1, value: 20, format: i => (cache.res ? 'λ = ' + fa(+cache.res.lams[i].toPrecision(2)) : n0(i)) }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const m = meth(), n = sN.value, seed = sSeed.value, K = sK.value, key = [m, n, seed, K].join('|');
      if (cache.key !== key) { const d = genLin(rng(500 + seed * 7919), n, BETA8, 0.75); cache = { key, d, res: fitMethod(m, d.X, d.y, K, 31 + seed) }; }
      const { res, d } = cache, L = res.lams.length;
      if (resetPos) { sI.value = res.iMin; resetPos = false; }
      const i = Math.min(L - 1, sI.value); sI.value = i;
      const ll = res.lams.map(Math.log), fit = res.fits[i], allB = res.fits.flatMap(q => q.b);
      const ylo = Math.min(0, ...allB), yhi = Math.max(...allB), pad = (yhi - ylo) * 0.08;
      const xd = [Math.min(...ll), Math.max(...ll)], cols = [C1, C2, C3];
      const vl = [{ type: 'vline', value: ll[res.iMin], color: C4, dash: '5 4', width: 1.4 }, { type: 'vline', value: ll[res.i1se], color: MUTED, dash: '5 4', width: 1.4 }, { type: 'vline', value: ll[i], color: 'var(--text-primary)', dash: '1 0', width: 1.2 }];
      const ser = [];
      for (let j = 7; j >= 0; j--) ser.push({ type: 'line', data: res.fits.map((q, k) => [ll[k], q.b[j]]), color: j < 3 ? cols[j] : MUTED, width: j < 3 ? 2.4 : 1.3, name: `x${j + 1} (valódi β = ${n1(BETA8[j])})` });
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: xd, label: 'ln λ  (jobbra erősebb büntetés)', format: n1, ticks: 6 }, y: { domain: [ylo - pad, yhi + pad], label: 'becsült együttható', format: n2 },
        legend: [{ label: 'x₁ (β = 1)', color: C1 }, { label: 'x₂ (β = 0,2)', color: C2 }, { label: 'x₃ (β = 0,2)', color: C3 }, { label: 'x₄–x₈ (β = 0)', color: MUTED }],
        series: vl.concat(ser), tooltip: (q, se) => `${se.name}<br>λ = ${n3(Math.exp(q[0]))}<br>együttható: ${n3(q[1])}` });
      const lo = res.cvm.map((v, k) => v - res.cvsd[k]), hi = res.cvm.map((v, k) => v + res.cvsd[k]), ymin = Math.min(...lo), ymax = Math.max(...hi), p2 = (ymax - ymin) * 0.08;
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: xd, label: 'ln λ', format: n1, ticks: 6 }, y: { domain: [Math.max(0, ymin - p2), ymax + p2], label: `${K}-szoros CV átlagos MSE`, format: n2 },
        legend: [{ label: 'CV-hiba', color: C2 }, { label: '± 1 standard hiba', color: MUTED }, { label: 'λ_min', color: C4 }, { label: 'λ_1se', color: MUTED }],
        series: vl.concat([{ type: 'line', data: ll.map((x, k) => [x, lo[k]]), color: MUTED, width: 1, hover: false }, { type: 'line', data: ll.map((x, k) => [x, hi[k]]), color: MUTED, width: 1, hover: false },
          { type: 'line', data: ll.map((x, k) => [x, res.cvm[k]]), color: C2, width: 2.2, name: 'CV-hiba' }, { type: 'points', data: [[ll[res.iMin], res.cvm[res.iMin]]], color: C4, r: 5.5, name: 'λ_min' }]),
        tooltip: q => `λ = ${n3(Math.exp(q[0]))}<br>CV MSE = ${n3(q[1])}` });
      const nz = fit.b.filter(v => Math.abs(v) > 1e-10).length, nzMin = res.fits[res.iMin].b.filter(v => Math.abs(v) > 1e-10).length, nz1 = res.fits[res.i1se].b.filter(v => Math.abs(v) > 1e-10).length;
      f.out.innerHTML = `<span>választott λ: <b>${n3(res.lams[i])}</b></span><span>nem nulla együttható: <b>${m === 'r' ? '8 (a Ridge nem nulláz)' : nz + ' / 8'}</b></span><span>λ_min = <b>${n3(res.lams[res.iMin])}</b> (${nzMin} változó)</span><span>λ_1se = <b>${n3(res.lams[res.i1se])}</b> (${nz1} változó)</span>`;
      const a = m === 'r' ? 0 : m === 'e' ? 0.5 : 1, pen = m === 'r' ? String.raw`\frac{1}{2}\sum_j\beta_j^2` : m === 'e' ? String.raw`\Big[\frac{1 - \alpha}{2}\sum_j\beta_j^2 + \alpha\sum_j|\beta_j|\Big]` : m === 'a' ? String.raw`\sum_j \hat w_j|\beta_j|` : String.raw`\sum_j|\beta_j|`;
      const steps = [
        [`A változókat standardizáljuk (átlag 0, szórás 1), y-t centráljuk, hogy a büntetés minden változót egyformán érjen. A glmnet csomag skálázásában a minimalizált célfüggvény (a kurzus λ-ja ennek \\(2n\\)-szerese):`, String.raw`\min_{\beta_0,\beta}\ \frac{1}{2n}\sum_{i=1}^{n}\big(y_i - \beta_0 - x_i^{\top}\beta\big)^2 + \lambda ${pen}, \qquad n = ${n}`],
        ['A megoldást koordinátánként keressük: egy együtthatót frissítünk, a többit rögzítjük, és körbe-körbe járunk, amíg semmi nem változik. Egy lépés a részleges reziduumok és a j-edik változó kovarianciájából (\\(r_j\\)) puha küszöböléssel adódik. A λ-rácsot a legnagyobb értéktől lefelé járjuk, és mindig az előző megoldásból indulunk (meleg indítás).', String.raw`\hat\beta_j \leftarrow \frac{S\big(r_j,\ \lambda\alpha w_j\big)}{1 + \lambda(1 - \alpha)w_j}, \qquad S(z, t) = \mathrm{sign}(z)(|z| - t)_{+}, \qquad \alpha = ${F(a, 1)}`],
        [`Keresztvalidáció: a ${n} megfigyelést véletlenszerűen ${K} részre osztjuk. Minden részt egyszer félreteszünk, a többin a teljes λ-rácson illesztünk, és a félretett részen mérjük az előrejelzés MSE-jét. A ${K} érték átlaga a CV-hiba; a legkisebb a λ_min-nél van:`, String.raw`\text{CV}(\lambda) = \frac{1}{K}\sum_{k=1}^{K}\text{MSE}_k(\lambda), \qquad \text{CV}(\lambda_{\min}) = ${F(res.cvm[res.iMin], 4)}, \qquad \lambda_{\min} = ${F(res.lams[res.iMin], 4)}`],
        ['Az egy standard hiba szabály: a CV-hiba becslése maga is zajos, ezért a legerősebb olyan büntetést választjuk, amelynek CV-hibája még a minimum plusz egy standard hibán belül van. Ez egyszerűbb modellt ad, közel azonos előrejelző erővel.', String.raw`\lambda_{1se} = \max\{\lambda : \text{CV}(\lambda) \le \text{CV}(\lambda_{\min}) + \text{SE}(\lambda_{\min})\}, \quad ${F(res.cvm[res.iMin], 4)} + ${F(res.cvsd[res.iMin], 4)} \ \Rightarrow\ \lambda_{1se} = ${F(res.lams[res.i1se], 4)}`],
        [`A választott λ = ${n3(res.lams[i])} mellett az együtthatók (az eredeti skálán) és a valódi értékek:`, String.raw`\hat\beta = ${vecTex(fit.b)}, \qquad \beta = (1;\ 0{,}2;\ 0{,}2;\ 0;\ 0;\ 0;\ 0;\ 0)`],
      ];
      if (m === 'a') steps.push(['Adaptív Lasso: a súlyokat a keresztvalidált Ridge-becslésből számoljuk (ahogy a szemináriumi kód is), \\(\\hat w_j = 1/|\\hat\\beta_j^{\\text{ridge}}|\\), majd a glmnet-hez hasonlóan úgy skálázzuk, hogy összegük 8 legyen. A nagy Ridge-együtthatójú változók kis büntetést kapnak, a nulla közeliek nagyot:', String.raw`\hat w \propto ${vecTex(res.wRaw)}`]);
      if (m === 'r') steps.push(['A Ridge semmit nem nulláz: minden együtthatót zsugorít, de mind a nyolc változó a modellben marad. Ezért a Ridge előrejelzésre jó lehet, változószelekcióra nem.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 4. Monte Carlo: OLS, legjobb részhalmaz (validáció, AIC, BIC), Lasso, Ridge, adaptív Lasso ----------
  // minden részhalmaz OLS-e a Gram-mátrixból (konstans mindig benne)
  function gram(X, y) { const k = X[0].length + 1, A = Array.from({ length: k }, () => new Array(k).fill(0)), v = new Array(k).fill(0); let yy = 0;
    X.forEach((r, i) => { const z = [1].concat(r); for (let a = 0; a < k; a++) { v[a] += z[a] * y[i]; for (let b = a; b < k; b++) A[a][b] += z[a] * z[b]; } yy += y[i] * y[i]; });
    for (let a = 0; a < k; a++) for (let b = 0; b < a; b++) A[a][b] = A[b][a]; return { A, v, yy }; }
  function subFit(Gm, S) { const idx = [0].concat(S.map(j => j + 1)), Q = inv(idx.map(a => idx.map(b => Gm.A[a][b]))); if (!Q) return null;
    const vs = idx.map(a => Gm.v[a]), b = Q.map(r => r.reduce((s, q, j) => s + q * vs[j], 0)); return { b, rss: Gm.yy - b.reduce((s, q, j) => s + q * vs[j], 0) }; }
  const CMP = [['ols', 'OLS, mind a 8 változó', MUTED], ['val', 'részhalmaz, validáció (80/20)', C4], ['aic', 'részhalmaz, AIC', C4], ['bic', 'részhalmaz, BIC', C4],
    ['lmin', 'Lasso, CV λ_min', C1], ['l1se', 'Lasso, CV λ_1se', C1], ['ridge', 'Ridge, CV λ_min', C3], ['ada', 'adaptív Lasso, CV', C2]];
  function cmpRep(g, n, beta, s) {
    const p = beta.length, { X, y } = genLin(g, n, beta, s), Gm = gram(X, y), ntr = Math.round(0.8 * n), Gt = gram(X.slice(0, ntr), y.slice(0, ntr));
    const full = (S, b) => { const B = new Array(p).fill(0); S.forEach((j, m) => { B[j] = b[m + 1]; }); return { b0: b[0], b: B }; };
    let A = null, B = null, V = null;
    for (let mask = 1; mask < 1 << p; mask++) { const S = []; for (let j = 0; j < p; j++) if (mask >> j & 1) S.push(j);
      const ft = subFit(Gm, S); if (!ft) continue; const k = S.length + 2, ll = -n / 2 * (Math.log(2 * Math.PI * Math.max(ft.rss, 1e-12) / n) + 1);
      const aic = 2 * k - 2 * ll, bic = k * Math.log(n) - 2 * ll; if (!A || aic < A.v) A = { v: aic, S, b: ft.b }; if (!B || bic < B.v) B = { v: bic, S, b: ft.b };
      const fv = subFit(Gt, S); if (!fv) continue; let e = 0; for (let i = ntr; i < n; i++) { let q = fv.b[0]; S.forEach((j, m) => { q += fv.b[m + 1] * X[i][j]; }); e += (y[i] - q) ** 2; } if (!V || e < V.v) V = { v: e, S }; }
    const all = Array.from({ length: p }, (_, j) => j), cl = cvEnet(X, y, { K: 5, g }), cr = cvEnet(X, y, { K: 5, g, a: 0 });
    const ca = cvEnet(X, y, { K: 5, g, w: cr.fits[cr.iMin].b.map(v => 1 / Math.max(Math.abs(v), 1e-6)) });
    return { ols: full(all, subFit(Gm, all).b), val: full(V.S, subFit(Gm, V.S).b), aic: full(A.S, A.b), bic: full(B.S, B.b), lmin: cl.fits[cl.iMin], l1se: cl.fits[cl.i1se], ridge: cr.fits[cr.iMin], ada: ca.fits[ca.iMin] };
  }

  function vizCompare(root) {
    const f = frame(root, 'Melyik módszer jelez előre a legjobban, és melyik találja meg a valódi modellt? (100 szimulált minta)', 'Ugyanaz az adatgeneráló folyamat, mint fent, csak most 100 független mintán futtatjuk le az összes módszert, ahogy a szemináriumi kódok (Gy8_4, Gy8_6, Gy8_7) is. A legjobb részhalmazt mind a 255 lehetséges változókombináció közül választjuk. Felül a várható előrejelzési hiba (RMSE) új adaton, alul a változószelekció pontossága.');
    const go = later(() => { f.out.innerHTML = '<span>szimuláció fut…</span>'; setTimeout(upd, 30); });
    const sN = slider(f.ctr, { label: 'mintaméret n', min: 20, max: 200, step: 4, value: 32, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'zaj szórása σ', min: 0.25, max: 2, step: 0.05, value: 0.75, format: n2 }, () => go());
    const sB = slider(f.ctr, { label: 'x₂ és x₃ együtthatója', min: 0, max: 0.5, step: 0.01, value: 0.2, format: n2 }, () => go());
    function upd() {
      const n = sN.value, s = sS.value, b23 = sB.value, beta = [1, b23, b23, 0, 0, 0, 0, 0], R = 100, g = rng(2024), supp = beta.map(v => v !== 0), ns = supp.filter(Boolean).length;
      const agg = {}; CMP.forEach(([k]) => { agg[k] = { rm: 0, nz: 0, z: 0, ex: 0, sz: 0 }; });
      for (let r = 0; r < R; r++) { const res = cmpRep(g, n, beta, s);
        CMP.forEach(([k]) => { const ft = res[k], a = agg[k], sel = ft.b.map(v => Math.abs(v) > 1e-10);
          a.rm += Math.sqrt(s * s + ft.b0 * ft.b0 + ft.b.reduce((q, v, j) => q + (v - beta[j]) ** 2, 0)) / R;
          const nz = sel.filter((v, j) => v && supp[j]).length, z = sel.filter((v, j) => !v && !supp[j]).length;
          a.nz += nz / R; a.z += z / R; a.ex += (nz === ns && z === 8 - ns ? 1 : 0) / R; a.sz += sel.filter(Boolean).length / R; }); }
      const exc = CMP.map(([k]) => agg[k].rm - s), mx = Math.max(...exc);
      f.plot.innerHTML = hbarsHTML(`Várható RMSE új adaton (a sáv a σ = ${n2(s)} fölötti, elkerülhető rész)`, CMP.map(([k, l, c], i) => [l, exc[i], c, n3(agg[k].rm)]), mx);
      f.plot.innerHTML += `<div style="font-size:13px;color:var(--text-secondary);margin:14px 0 6px">Változószelekció 100 mintán (valódi modell: ${ns === 1 ? 'csak x₁' : 'x₁, x₂, x₃'})</div><table class="t"><thead><tr><th>módszer</th><th>pontosan a valódi modell</th><th>megtartott valódi (${ns}-ből)</th><th>kiszűrt felesleges (${8 - ns}-ből)</th><th>átlagos méret</th></tr></thead><tbody>`
        + CMP.map(([k, l]) => `<tr><td>${l}</td><td>${pc(agg[k].ex, 0)}</td><td>${n2(agg[k].nz)}</td><td>${n2(agg[k].z)}</td><td>${n1(agg[k].sz)}</td></tr>`).join('') + '</tbody></table>';
      const bestP = CMP.reduce((a, c) => (agg[c[0]].rm < agg[a[0]].rm ? c : a)), bestS = CMP.reduce((a, c) => (agg[c[0]].ex > agg[a[0]].ex ? c : a));
      f.out.innerHTML = `<span>legjobb előrejelzés: <b>${bestP[1]}</b></span><span>legtöbbször a valódi modell: <b>${bestS[1]}</b> (${pc(agg[bestS[0]].ex, 0)})</span>`;
      explain(f.calc, null, [
        ['Mivel a magyarázó változók független standard normálisak, egy becsült modell várható négyzetes hibája egy új megfigyelésen zárt alakban számolható: a zaj varianciája plusz a becsült és a valódi együtthatók eltérésének négyzetösszege (a konstanssal együtt). Így nem kell külön tesztmintát generálni.', String.raw`E\big(y_0 - \hat y_0\big)^2 = \sigma^2 + \hat\beta_0^2 + \sum_{j=1}^{8}(\hat\beta_j - \beta_j)^2, \qquad \text{RMSE} = \sqrt{\cdot}`],
        [`Az OLS mind a 8 változóval torzítatlan, de 5 felesleges együtthatót is becsül, ezek varianciája rontja az előrejelzést. Várható RMSE: ${n3(agg.ols.rm)}. A legjobb részhalmaz a 255 modell közül választ: a validációs változat a minta 80%-án illeszt és 20%-án mér (n = ${n} mellett ${n - Math.round(0.8 * n)} validációs pont, ezért zajos), az AIC és a BIC a teljes mintán illeszt és a paraméterek számát bünteti:`, String.raw`\text{AIC} = 2k - 2\ln L, \qquad \text{BIC} = k\ln n - 2\ln L, \qquad \ln n = ${F(Math.log(n), 2)} \gt 2 \text{ ha } n \ge 8`],
        [`A Lasso λ_min-nel jól jelez előre (${n3(agg.lmin.rm)}), de sok felesleges változót is bent hagy: átlagosan ${n2(agg.lmin.z)} kiszűrt a ${8 - ns}-ből. A λ_1se szigorúbb, kevesebb felesleges változóval, de a gyenge valódi változókat (x₂, x₃) is gyakrabban kidobja.`, null],
        [`Az adaptív Lasso a Ridge-becslésből számolt súlyokkal a kicsi együtthatókat erősebben bünteti: várható RMSE ${n3(agg.ada.rm)}, pontosan a valódi modell az esetek ${pc(agg.ada.ex, 0)}-ában. A BIC a nagyobb büntetés miatt kisebb modelleket választ, mint az AIC (átlagos méret ${n1(agg.bic.sz)} és ${n1(agg.aic.sz)}).`, null],
        ['Tanulság: az előrejelzésre optimalizált választás (λ_min, AIC) jellemzően a szükségesnél nagyobb modellt ad, mert egy felesleges, kicsi együttható kevésbé árt az előrejelzésnek, mint egy hiányzó valódi változó. A szelekcióra a BIC, a λ_1se és az adaptív Lasso jobb, különösen nagy mintán.', null],
      ]);
    }
    go();
  }

  // ---------- 5. Erősen korrelált változók: a Lasso választ, a Ridge és az elastic net megosztja ----------
  function vizGroup(root) {
    const f = frame(root, 'Két erősen korrelált, egyformán fontos változó: ki kapja a súlyt?', 'y = 0,5·x₁ + 0,5·x₂ + ε, ahol x₁ és x₂ korrelációja ρ. 60 független mintán illesztünk Lasso-, elastic net- (α = 0,5) és Ridge-modellt, mindegyiknél keresztvalidált λ-val, és a két becsült együtthatót pontként ábrázoljuk. A szaggatott egyenes a b₁ + b₂ = 1 összeg, a fehér pont a valódi érték.');
    const go = later(() => upd());
    const sR = slider(f.ctr, { label: 'korreláció ρ', min: 0, max: 0.99, step: 0.01, value: 0.95, format: n2 }, () => go());
    const sN = slider(f.ctr, { label: 'mintaméret n', min: 20, max: 200, step: 5, value: 30, format: n0 }, () => go());
    function upd() {
      const rho = sR.value, n = sN.value, L = chol([[1, rho], [rho, 1]]), g = rng(4242), R = 60, M = [['l', 1, 'Lasso', C1], ['e', 0.5, 'Elastic net (α = 0,5)', C2], ['r', 0, 'Ridge', C3]];
      const pts = { l: [], e: [], r: [] };
      for (let r = 0; r < R; r++) { const X = [], y = []; for (let i = 0; i < n; i++) { const x = mvn(L, g); X.push(x); y.push(0.5 * x[0] + 0.5 * x[1] + normal(g)); }
        M.forEach(([k, a]) => { const c = cvEnet(X, y, { a, K: 5, g }); pts[k].push(c.fits[c.iMin].b.slice()); }); }
      const all = Object.values(pts).flat().flat(), lo = Math.min(-0.2, ...all), hi = Math.max(1.2, ...all), pad = (hi - lo) * 0.05;
      const st = {}; M.forEach(([k]) => { st[k] = { z: pts[k].filter(b => Math.abs(b[0]) < 1e-10 || Math.abs(b[1]) < 1e-10).length / R, d: mean(pts[k].map(b => Math.abs(b[0] - b[1]))), s: mean(pts[k].map(b => b[0] + b[1])) }; });
      draw(f.plot, { width: 760, height: 400, autoFit: false, x: { domain: [lo - pad, hi + pad], label: 'b₁ (az x₁ becsült együtthatója)', format: n1 }, y: { domain: [lo - pad, hi + pad], label: 'b₂', format: n1 },
        legend: M.map(([, , l, c]) => ({ label: l, color: c, point: true })).concat([{ label: 'valódi (0,5; 0,5)', color: 'var(--text-primary)', point: true }]),
        series: [{ type: 'line', data: [[lo - pad, 1 - lo + pad], [hi + pad, 1 - hi - pad]], color: MUTED, width: 1.2, dash: '5 4', hover: false }, { type: 'vline', value: 0, color: MUTED, dash: '1 0', width: 0.8 }, { type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 0.8 }]
          .concat(M.slice().reverse().map(([k, , l, c]) => ({ type: 'points', data: pts[k], color: c, r: 4, opacity: 0.85, name: l })))
          .concat([{ type: 'points', data: [[0.5, 0.5]], color: 'var(--text-primary)', r: 6.5, name: 'valódi érték' }]),
        tooltip: (q, se) => `${se.name}<br>b₁ = ${n3(q[0])}, b₂ = ${n3(q[1])}` });
      f.out.innerHTML = M.map(([k, , l]) => `<span>${l}: egyik együttható 0: <b>${pc(st[k].z, 0)}</b>, átlagos |b₁ − b₂|: <b>${n2(st[k].d)}</b></span>`).join('');
      explain(f.calc, null, [
        [`Ha ρ közel van 1-hez, x₁ és x₂ szinte ugyanazt méri, ezért az adat csak a b₁ + b₂ összeget határozza meg jól, a megosztást alig. A becsült összeg átlaga a Lasszónál ${n3(st.l.s)}, a Ridge-nél ${n3(st.r.s)} (a valódi 1, a zsugorítás miatt kisebb).`, String.raw`\mathrm{Var}(\hat b_1 - \hat b_2) \propto \frac{1}{1 - \rho}, \qquad \rho = ${F(rho, 2)}`],
        [`Lasso: az L1-büntetés \\(|b_1| + |b_2|\\) azonos előjelű együtthatóknál csak az összegtől függ, így a büntetés közömbös a megosztás iránt; a kis mintazaj dönti el, melyik változó kapja a súlyt. A minták ${pc(st.l.z, 0)}-ában az egyik együttható pontosan nulla: a Lasso a két változó közül véletlenszerűen az egyiket tartja meg.`, String.raw`|b_1| + |b_2| = b_1 + b_2 \quad (b_1, b_2 \ge 0)`],
        ['Ridge: a négyzetes büntetés adott összeg mellett az egyenlő megosztásnál a legkisebb, ezért a Ridge a korrelált változók között egyenletesen osztja szét a súlyt, és sosem nulláz.', String.raw`\min_{b_1 + b_2 = s}\ (b_1^2 + b_2^2) \ \Rightarrow\ b_1 = b_2 = \frac{s}{2}`],
        [`Elastic net: a két büntetés keveréke. A négyzetes tag miatt a célfüggvény szigorúan konvex, így a megoldás egyértelmű, és teljesül a csoportosító tulajdonság (Zou és Hastie, 2005): erősen korrelált változók együtthatói közel kerülnek egymáshoz, miközben az L1-tag továbbra is nullázhat. Itt az egyik együttható az esetek ${pc(st.e.z, 0)}-ában nulla, az átlagos különbség ${n2(st.e.d)}.`, String.raw`\frac{|\hat\beta_i - \hat\beta_j|}{\|y\|_1} \le \frac{1}{\lambda_2}\sqrt{2(1 - \rho_{ij})}`],
      ]);
    }
    upd();
  }

  // ---------- 6. Mikor nem konzisztens a Lasso? Az irreprezentálhatósági feltétel (Zou 2006 példája) ----------
  function vizZou(root) {
    const f = frame(root, 'Mikor választ rossz modellt a Lasso? Zou (2006) példája és az adaptív Lasso', 'y = 5,6·(x₁ + x₂ + x₃) + ε, és van egy negyedik, irreleváns változó, x₄. Az x₁, x₂, x₃ egymással ρ, az x₄ mindhárommal ρ₄ korrelációjú (az órai alapbeállítás: −0,39 és 0,23, Gy8_8 és Gy8_9). Bal oldalon a Lasso (vagy az adaptív Lasso) együtthatói végtelen mintán, zaj nélkül, a büntetés függvényében; x₁, x₂ és x₃ útja a szimmetria miatt egybeesik. Jobb oldalon 100 szimulált minta: milyen gyakran kerül be tévesen x₄, és milyen gyakran kapjuk pontosan a valódi modellt.');
    const go = later(() => { f.out.innerHTML = '<span>szimuláció fut…</span>'; setTimeout(upd, 30); });
    const pm = choice(f, [['l', 'Populációs út: Lasso'], ['a', 'Populációs út: adaptív Lasso']], 'l', () => go());
    const sR = slider(f.ctr, { label: 'x₁, x₂, x₃ korrelációja ρ', min: -0.45, max: 0.8, step: 0.01, value: -0.39, format: n2 }, () => go());
    const sR4 = slider(f.ctr, { label: 'x₄ korrelációja a többivel ρ₄', min: 0, max: 0.6, step: 0.01, value: 0.23, format: n2 }, () => go());
    const sN = slider(f.ctr, { label: 'mintaméret n', min: 50, max: 600, step: 10, value: 120, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'zaj szórása σ', min: 1, max: 10, step: 0.5, value: 5, format: n1 }, () => go());
    const [Lp, Rp] = twin(f), beta = [5.6, 5.6, 5.6, 0];
    function upd() {
      const rho = sR.value, r4 = sR4.value, n = sN.value, s = sS.value, pd = 1 + 2 * rho > 0.02 && 1 - 3 * r4 * r4 / (1 + 2 * rho) > 0.02;
      if (!pd) { Lp.innerHTML = Rp.innerHTML = '<p class="viz-note">Ez a korrelációs mátrix nem pozitív definit (ilyen korrelációk egyszerre nem lehetségesek). Csökkentsd ρ₄-et vagy növeld ρ-t.</p>'; f.out.innerHTML = '<span>nem érvényes beállítás</span>'; f.calc.innerHTML = ''; return; }
      const C = [[1, rho, rho, r4], [rho, 1, rho, r4], [rho, rho, 1, r4], [r4, r4, r4, 1]], Lc = chol(C), eta = 3 * r4 / (1 + 2 * rho);
      // populációs út: G = C, c = Cβ (egységnyi varianciák, így már standardizált)
      const P = { p: 4, G: C, c: C.map(r => r.reduce((a, v, j) => a + v * beta[j], 0)) }, ada = pm() === 'a', w = ada ? [1 / 5.6, 1 / 5.6, 1 / 5.6, 1e6] : [1, 1, 1, 1];
      const lmax = lamMax(P, 1, w), lams = Array.from({ length: 121 }, (_, i) => lmax * Math.pow(1e-3, i / 120)), ll = lams.map(Math.log), bz = [0, 0, 0, 0];
      const path = lams.map(l => cd(P, Math.max(l, 1e-9), 1, w, bz).slice()), cols = [C1, C2, C3, C4];
      const allB = path.flat(), ylo = Math.min(0, ...allB), yhi = Math.max(...allB) * 1.06;
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [ll[120], ll[0]], label: ada ? 'ln λ (súlyozott büntetés, jobbra erősebb)' : 'ln λ (jobbra erősebb büntetés)', format: n1, ticks: 6 }, y: { domain: [ylo - 0.3, yhi + 0.3], label: 'együttható (n → ∞)', format: n1 },
        legend: [{ label: 'x₁', color: C1 }, { label: 'x₂', color: C2 }, { label: 'x₃', color: C3 }, { label: 'x₄ (irreleváns)', color: C4 }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 0.8 }].concat([0, 1, 2, 3].map(j => ({ type: 'line', data: ll.map((l, k) => [l, path[k][j]]), color: cols[j], width: j === 3 ? 2.8 : 2, dash: j === 1 ? '6 3' : j === 2 ? '2 3' : '', name: `x${j + 1}` }))),
        tooltip: (q, se) => `${se.name}<br>λ = ${n3(Math.exp(q[0]))}<br>együttható: ${n3(q[1])}` });
      // Monte Carlo
      const R = 100, g = rng(606), st = { l: [0, 0], ar: [0, 0], ao: [0, 0] };
      const ok = b => b.slice(0, 3).every(v => Math.abs(v) > 1e-10) && Math.abs(b[3]) <= 1e-10;
      for (let r = 0; r < R; r++) { const X = [], y = []; for (let i = 0; i < n; i++) { const x = mvn(Lc, g); X.push(x); y.push(x.reduce((a, v, j) => a + v * beta[j], 0) + s * normal(g)); }
        const cl = cvEnet(X, y, { K: 5, g }), cr = cvEnet(X, y, { K: 5, g, a: 0 });
        const car = cvEnet(X, y, { K: 5, g, w: cr.fits[cr.iMin].b.map(v => 1 / Math.max(Math.abs(v), 1e-6)) });
        const bo = ols(X, y).b.slice(1), cao = cvEnet(X, y, { K: 5, g, w: bo.map(v => 1 / Math.max(Math.abs(v), 1e-6)) });
        [['l', cl], ['ar', car], ['ao', cao]].forEach(([k, c]) => { const b = c.fits[c.iMin].b; st[k][0] += (Math.abs(b[3]) > 1e-10 ? 1 : 0) / R; st[k][1] += (ok(b) ? 1 : 0) / R; }); }
      const NM = { l: 'Lasso', ar: 'adaptív Lasso, Ridge-súlyok (órai kód)', ao: 'adaptív Lasso, OLS-súlyok (Zou)' }, CC = { l: C1, ar: C3, ao: C2 };
      Rp.innerHTML = hbarsHTML('P(x₄ tévesen bekerül), CV λ_min', Object.keys(NM).map(k => [NM[k], st[k][0], CC[k], pc(st[k][0], 0)]), 1)
        + hbarsHTML('P(pontosan a valódi modell: x₁, x₂, x₃ igen, x₄ nem)', Object.keys(NM).map(k => [NM[k], st[k][1], CC[k], pc(st[k][1], 0)]), 1);
      const enter = path.findIndex(b => b.some(v => Math.abs(v) > 1e-10)), first = enter >= 0 ? path[enter].findIndex(v => Math.abs(v) > 1e-10) : -1;
      f.out.innerHTML = `<span>irreprezentálhatósági mutató: <b>${n2(eta)}</b> (${eta < 1 ? 'kisebb, mint 1: a feltétel teljesül' : 'legalább 1: a feltétel sérül'})</span><span>a populációs úton először belépő: <b>x${first + 1}</b></span>`;
      const c1 = 5.6 * (1 + 2 * rho), c4 = 3 * 5.6 * r4;
      explain(f.calc, null, [
        ['Végtelen mintán a Lasso csak a változók korrelációs mátrixát és a változók y-nal vett kovarianciáit látja. Az x₁ (és szimmetria miatt x₂, x₃) illetve az irreleváns x₄ kovarianciája y-nal:', String.raw`\mathrm{Cov}(x_1, y) = 5{,}6\,(1 + 2\rho) = ${F(c1, 3)}, \qquad \mathrm{Cov}(x_4, y) = 3\cdot 5{,}6\,\rho_4 = ${F(c4, 3)}`],
        [`A Lasso-út a legnagyobb λ-nál üres, és először az a változó lép be, amelyik a legerősebben korrelál y-nal. ${c4 > Math.abs(c1) ? 'Itt ez az irreleváns x₄, mert a három valódi változó negatív korrelációja egymás hatását részben kioltja, x₄ viszont mindhármukkal együtt mozog.' : 'Itt a valódi változók lépnek be először.'}`, String.raw`\lambda_{\max} = \max_j |\mathrm{Cov}(x_j, y)| = ${F(Math.max(Math.abs(c1), c4), 3)}`],
        ['Zhao és Yu (2006), illetve Zou (2006) szerint a Lasso csak akkor választhatja ki a helyes modellt, ha az irreleváns változók nem „reprezentálhatók” túlságosan jól a relevánsokkal. Jelölje S a valódi változókat; a feltétel:', String.raw`\big\|C_{S^cS}\,C_{SS}^{-1}\,\mathrm{sign}(\beta_S)\big\|_\infty \lt 1, \qquad \text{itt } \frac{3\rho_4}{1 + 2\rho} = \frac{3\cdot ${F(r4, 2)}}{1 + 2\cdot ${sg(rho, 2)}} = ${F(eta, 3)}`],
        [eta >= 1 ? 'A mutató nagyobb 1-nél, ezért nincs olyan λ, amelynél végtelen mintán pontosan {x₁, x₂, x₃} jönne ki: a valódi változók megtartásához elég kicsi λ kell, de akkor x₄ is bent marad. Véges mintán a zaj néha szerencsésen kioltja ezt, ezért a helyes modell aránya nem nulla, de a mintaméret növelésével sem tart 1-hez.' : 'A mutató kisebb 1-nél: a Lasso-úton van olyan λ-szakasz, ahol pontosan a valódi változók aktívak. Ekkor elég nagy mintán megfelelő λ-val a Lasso is jól szelektál.', null],
        [`Adaptív Lasso: a súlyok \\(\\hat w_j = 1/|\\hat\\beta_j|\\). A kezdeti becslés OLS, amely konzisztens, ezért x₄ súlya nagy mintán a végtelenhez tart, a valódi változóké korlátos marad; ez helyreállítja a helyes szelekciót (oracle tulajdonság). A szimulációban OLS-súlyokkal a helyes modell aránya ${pc(st.ao[1], 0)}, Lasszóval ${pc(st.l[1], 0)}. Az órai kód Ridge-súlyai erős zsugorításnál a Lasszóhoz hasonló hibát örökölnek: a Ridge is x₄-nek ad sok súlyt, ha a valódi változók egymást kioltják (${pc(st.ar[1], 0)}).`, String.raw`\hat w_4 = \frac{1}{|\hat\beta_4^{\text{OLS}}|} \xrightarrow{\,n\to\infty\,} \infty, \qquad \hat w_{1,2,3} \to \frac{1}{5{,}6}`],
      ]);
    }
    go();
  }

  // ---------- 7. Következtetés Lasso után: naiv szelekció kontra post-double-selection ----------
  function vizPDS(root) {
    const f = frame(root, 'Kezelési hatás sok lehetséges kontrollváltozóval: naiv Lasso-szelekció kontra post-double-selection', 'y = θ·d + Σ βⱼxⱼ + ε és d = Σ δⱼxⱼ + v, θ = 0,5. Az x₁…x₅ confounderek: d-re erősen (δ), y-ra gyengébben (β) hatnak. Az x₆…x₁₀ csak y-ra, az x₁₁…x₁₅ csak d-re hat, a többi lehetséges kontroll irreleváns. 100 szimulált mintán négy becslőt hasonlítunk össze: a naiv egyszeri szelekciót, a post-double-selection-t, az összes kontrollal futtatott OLS-t és az „orákulum” OLS-t, amely ismeri a valódi modellt.');
    const go = later(() => { f.out.innerHTML = '<span>szimuláció fut…</span>'; setTimeout(upd, 30); });
    const sN = slider(f.ctr, { label: 'mintaméret n', min: 100, max: 400, step: 10, value: 200, format: n0 }, () => go());
    const sP = slider(f.ctr, { label: 'lehetséges kontrollok száma p', min: 20, max: 100, step: 5, value: 50, format: n0 }, () => go());
    const sCy = slider(f.ctr, { label: 'confounder hatása y-ra β', min: 0, max: 0.6, step: 0.05, value: 0.25, format: n2 }, () => go());
    const sCd = slider(f.ctr, { label: 'confounder hatása d-re δ', min: 0.1, max: 1, step: 0.05, value: 0.5, format: n2 }, () => go());
    const [Lp, Rp] = twin(f), TH = 0.5, sn = v => (v < 0 ? '−' : '+') + n3(Math.abs(v));
    function upd() {
      const n = sN.value, p = sP.value, cy = sCy.value, cdd = sCd.value, R = 100, g = rng(9090), fullOK = p < n - 10;
      const by = new Array(p).fill(0), bd = new Array(p).fill(0); for (let j = 0; j < 5; j++) { by[j] = cy; bd[j] = cdd; } for (let j = 5; j < 10; j++) by[j] = 1; for (let j = 10; j < 15; j++) bd[j] = cdd;
      const est = { naive: [], pds: [], full: [], orac: [] }, cov = { naive: 0, pds: 0, full: 0, orac: 0 }, sz = { naive: 0, pds: 0 }, keep = { naive: 0, pds: 0 };
      for (let r = 0; r < R; r++) {
        const X = [], d = [], y = []; for (let i = 0; i < n; i++) { const x = Array.from({ length: p }, () => normal(g)), di = x.reduce((a, v, j) => a + v * bd[j], 0) + normal(g); X.push(x); d.push(di); y.push(TH * di + x.reduce((a, v, j) => a + v * by[j], 0) + normal(g)); }
        const fitT = S => { const q = ols(X.map((xr, i) => [d[i]].concat(S.map(j => xr[j]))), y); return q ? [q.b[1], q.se[1]] : [NaN, NaN]; };
        const PX = prepX(X), Xd = X.map((xr, i) => [d[i]].concat(xr));
        // naiv: Lasso y-ra (d büntetés nélkül, x-ek büntetve), majd OLS a kiválasztottakkal
        const s1 = lassoPlug(prep(Xd, y), Xd, y, [0].concat(new Array(p).fill(1))).filter(j => j > 0).map(j => j - 1);
        // post-double-selection: Lasso y-ra és d-re külön (d nélkül), a két halmaz uniója
        const sy = lassoPlug(withY(PX, y), X, y), sd = lassoPlug(withY(PX, d), X, d), su = [...new Set(sy.concat(sd))].sort((a, b) => a - b);
        const res = { naive: fitT(s1), pds: fitT(su), orac: fitT([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) }; if (fullOK) res.full = fitT(Array.from({ length: p }, (_, j) => j));
        sz.naive += s1.length / R; sz.pds += su.length / R; keep.naive += s1.filter(j => j < 5).length / R; keep.pds += su.filter(j => j < 5).length / R;
        Object.keys(res).forEach(k => { est[k].push(res[k][0]); cov[k] += (Math.abs(res[k][0] - TH) <= 1.96 * res[k][1] ? 1 : 0) / R; });
      }
      const M = [['naive', 'naiv (egyszeri) szelekció', C2], ['pds', 'post-double-selection', C1], ['orac', 'orákulum (valódi kontrollok)', C3]].concat(fullOK ? [['full', 'OLS mind a ' + p + ' kontrollal', MUTED]] : []);
      const stats = {}; M.forEach(([k]) => { const v = est[k].filter(isFinite); stats[k] = { m: mean(v) - TH, s: sdev(v) }; });
      const allv = M.flatMap(([k]) => est[k]).filter(isFinite), x0 = Math.max(TH - 1, Math.min(...allv) - 0.02), x1 = Math.min(TH + 1, Math.max(...allv) + 0.02);
      const H = M.map(([k, , c]) => ({ k, c, h: hist(est[k].filter(isFinite), x0, x1, 28, R) })), ymax = Math.max(...H.map(h => h.h.max));
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [x0, x1], label: 'becsült θ', format: n2, ticks: 5 }, y: { domain: [0, ymax * 1.1], label: 'sűrűség (100 minta)', format: fa },
        legend: M.map(([, l, c]) => ({ label: l, color: c })).concat([{ label: 'valódi θ = 0,5', color: 'var(--text-primary)' }]),
        series: H.slice().reverse().map(h => ({ type: 'line', data: h.h.pts, color: h.c, width: h.k === 'pds' || h.k === 'naive' ? 2.4 : 1.6, name: M.find(q => q[0] === h.k)[1] }))
          .concat([{ type: 'vline', value: TH, color: 'var(--text-primary)', dash: '1 0', width: 1.4 }]),
        tooltip: (q, se) => `${se.name}<br>θ ≈ ${n2(q[0])}<br>sűrűség: ${n1(q[1])}` });
      Rp.innerHTML = hbarsHTML('A 95%-os konfidenciaintervallum lefedettsége (cél: 95%)', M.map(([k, l, c]) => [l, cov[k], c, pc(cov[k], 0)]), 1)
        + hbarsHTML('Átlagos torzítás (a sáv hossza |torzítás|; az előjel a számnál)', M.map(([k, l, c]) => [l, Math.abs(stats[k].m), c, (stats[k].m >= 0 ? '+' : '−') + n3(Math.abs(stats[k].m))]), Math.max(0.05, ...M.map(([k]) => Math.abs(stats[k].m))))
        + hbarsHTML('A becslések szórása mintáról mintára', M.map(([k, l, c]) => [l, stats[k].s, c, n3(stats[k].s)]), Math.max(...M.map(([k]) => stats[k].s)));
      const q = normInv(1 - 0.1 / Math.log(n) / (2 * p)), ovb = 5 * cy * cdd / (5 * cdd * cdd + 5 * cdd * cdd + 1);
      f.out.innerHTML = `<span>naiv: torzítás <b>${sn(stats.naive.m)}</b>, lefedettség <b>${pc(cov.naive, 0)}</b></span><span>PDS: torzítás <b>${sn(stats.pds.m)}</b>, lefedettség <b>${pc(cov.pds, 0)}</b></span><span>megtartott confounder (5-ből): naiv <b>${n1(keep.naive)}</b>, PDS <b>${n1(keep.pds)}</b></span>${fullOK ? '' : '<span>az összes kontrollal futtatott OLS itt nem becsülhető megbízhatóan (p túl közel van n-hez)</span>'}`;
      explain(f.calc, null, [
        ['A Lasso hiperparaméterét itt nem keresztvalidációval, hanem Belloni, Chernozhukov és Hansen elméleti („plug-in”) szabályával választjuk: a büntetés éppen akkora, hogy nagy valószínűséggel egyetlen irreleváns változó se kerüljön be pusztán a zaj miatt. A σ zajszórást iteratívan becsüljük a kiválasztott modell reziduumaiból.', String.raw`\lambda = 1{,}1\cdot\hat\sigma\cdot\frac{\Phi^{-1}\big(1 - \tfrac{0{,}1}{2p\ln n}\big)}{\sqrt n}, \qquad p = ${p},\ n = ${n}:\ \ \Phi^{-1}(\cdot) = ${F(q, 3)}`],
        [`Naiv egyszeri szelekció: y-t regresszáljuk d-re és az összes x-re úgy, hogy d-t nem büntetjük, majd a kiválasztott kontrollokkal OLS-t futtatunk. A Lasso csak azt nézi, mennyit javít egy változó y előrejelzésén, ha d már bent van. Egy confounder ehhez hozzávetőleg csak β = ${n2(cy)}-vel járul hozzá, ami a büntetéshez képest kicsi, ezért gyakran kimarad (átlagosan ${n1(keep.naive)} marad bent az 5-ből). A kihagyott változó torzítása viszont a d-re gyakorolt δ = ${n2(cdd)} hatáson keresztül nagy:`, String.raw`\text{torzítás} \approx \frac{\mathrm{Cov}(d, \sum_{j \le 5}\beta x_j)}{\mathrm{Var}(d)} = \frac{5\beta\delta}{10\delta^2 + 1} = \frac{5\cdot ${F(cy, 2)}\cdot ${F(cdd, 2)}}{10\cdot ${F(cdd, 2)}^2 + 1} = ${F(ovb, 3)} \quad (\text{ha mind kimarad})`],
        ['Post-double-selection (Belloni, Chernozhukov és Hansen, 2014): két külön Lasso, az egyik y-ra, a másik d-re, mindkettő csak az x-eken. A d-re futtatott Lasso megtalálja azokat a változókat, amelyek a kezelést erősen befolyásolják, vagyis éppen a veszélyes confoundereket. Ezután OLS jön d-vel és a két kiválasztott halmaz uniójával:', String.raw`\hat S = \hat S_y \cup \hat S_d, \qquad y_i = \theta d_i + \sum_{j \in \hat S}\beta_j x_{ij} + \varepsilon_i \ \ (\text{OLS})`],
        [`Eredmény 100 mintán: a naiv becslő torzítása ${sn(stats.naive.m)}, a 95%-os intervallum lefedettsége csak ${pc(cov.naive, 0)}; a PDS torzítása ${sn(stats.pds.m)}, lefedettsége ${pc(cov.pds, 0)}. A PDS szórása (${n3(stats.pds.s)}) nagyobb, mint az orákulumé (${n3(stats.orac.s)}), mert a csak d-t magyarázó x₁₁…x₁₅ változókat is bevonja, ezek csökkentik a d saját, kontrollokon túli szóródását.`, String.raw`\text{lefedettség} = \frac{1}{100}\#\big\{|\hat\theta - \theta| \le 1{,}96\cdot\widehat{\mathrm{se}}(\hat\theta)\big\}`],
        [fullOK ? `Az összes kontrollal futtatott OLS torzítatlan (átlagos eltérés ${sn(stats.full.m)}), de p = ${p} kontroll mellett a szórása ${n3(stats.full.s)}; ahogy p közelít n-hez, ez a szórás felrobban, p ≥ n esetén pedig az OLS nem is számolható. A PDS ezt a helyzetet is kezeli, amíg a valódi modell ritka.` : `Mivel p = ${p} túl közel van n = ${n}-hez, az összes kontrollal futtatott OLS itt nem ad használható becslést; a PDS ilyenkor is működik, amíg a valódi modell ritka.`, null],
      ]);
    }
    go();
  }

  KT.topics['oko/lasso'] = {
    glossary: {
      defs: {
        lam: ['λ (büntetési paraméter)', 'A büntetés erőssége. λ = 0: OLS; nagy λ: minden együttható nullához közeli. A kurzus skálázásában a hibanégyzetösszeghez, a glmnet-ben annak 1/(2n)-szereséhez adjuk.'],
        lammin: ['λ_min', 'A keresztvalidációs hibát minimalizáló büntetés: előrejelzésre optimális.'],
        lam1se: ['λ_1se', 'A legnagyobb λ, amelynek CV-hibája még a minimum plusz egy standard hibán belül van: egyszerűbb modell, közel azonos előrejelző erővel.'],
        lam12: ['λ₁, λ₂ (elastic net)', 'A négyzetes és az abszolútérték-büntetés külön súlya az elastic net célfüggvényében.'],
        alpha: ['α (keverési arány, glmnet)', 'Az elastic net büntetésében az L1-rész aránya: α = 1 Lasso, α = 0 Ridge, köztes érték elastic net. (Ebben a fejezetben nem szignifikanciaszint.)'],
        beta: ['β, βⱼ (regressziós együttható)', 'A j-edik magyarázó változó valódi együtthatója; β₀ a konstans, β_S a valódi nem nulla együtthatók vektora.'],
        bhat: ['becsült együttható', 'A becslő (OLS, Ridge, Lasso, adaptív Lasso) által adott együttható; a felső index jelzi a módszert.'],
        b: ['b (becsült együttható)', 'Az ortonormált példában az OLS-becslés, amelyet a büntetett módszerek átalakítanak; a korrelált változós példában a két becsült együttható.'],
        w: ['ŵⱼ (adaptív súly)', 'Az adaptív Lasso együtthatónkénti büntetési súlya, 1/|kezdeti becslés|^γ. Kis kezdeti becslés: nagy súly, erős büntetés.'],
        gamma: ['γ (az adaptív súly kitevője)', 'Az adaptív Lasso második hiperparamétere; Zou szerint pozitív, jellemzően 0,5, 1 vagy 2.'],
        sigma: ['σ (zaj szórása)', 'Az ε hibatag szórása: az előrejelzési hiba elkerülhetetlen része σ².'],
        sigmahat: ['σ becslése', 'A zaj szórásának becslése a kiválasztott modell reziduumaiból; a plug-in λ ehhez arányos.'],
        rho: ['ρ (korreláció)', 'Magyarázó változók közötti korreláció; ρ₄ az irreleváns x₄ korrelációja a valódi változókkal.'],
        theta: ['θ (kezelési hatás)', 'A d kezelés okozati hatása y-ra; ennek becslése és konfidenciaintervalluma a cél.'],
        thetahat: ['θ becslése', 'Az OLS-ből kapott becslés a kezelési hatásra, a kiválasztott kontrollváltozókkal.'],
        delta: ['δ (a kezelés modellje)', 'A kontrollváltozók hatása a d kezelésre: d = xᵀδ + v.'],
        x: ['x (magyarázó változó)', 'xᵢⱼ: az i-edik megfigyelés j-edik változója; xᵢ az i-edik megfigyelés változóvektora.'],
        y: ['y (függő változó)', 'Az előrejelzendő vagy magyarázandó változó; y₀ egy új megfigyelés.'],
        d: ['d (kezelés)', 'A kezelési (treatment) változó, amelynek a hatását θ méri.'],
        v: ['v (a kezelés zaja)', 'A d kezelés kontrollokkal nem magyarázott része.'],
        eps: ['ε (hibatag)', 'A modell által nem magyarázott, a magyarázóktól független zaj.'],
        n: ['n (mintaméret)', 'A megfigyelések száma.'],
        p: ['p (változók száma)', 'A lehetséges magyarázó változók (kontrollok) száma; nagy dimenzióban p összemérhető n-nel vagy nagyobb.'],
        K: ['K (foldok száma)', 'A keresztvalidációban ennyi részre osztjuk a mintát; tipikusan 5 vagy 10.'],
        S: ['S (a valódi modell)', 'A nem nulla együtthatójú változók halmaza; S^c a többi (irreleváns) változó.'],
        Shat: ['becsült változóhalmaz', 'A Lasso által kiválasztott változók; S_y az y-ra, S_d a d-re futtatott Lassóból.'],
        C: ['C (korrelációs mátrix blokkjai)', 'C_SS a valódi változók egymás közti, C_{S^cS} az irreleváns és a valódi változók közötti korrelációs mátrixa.'],
        soft: ['S(z, t) (puha küszöbölés)', 'sign(z)·max(|z| − t, 0): t-nél kisebb abszolútértékű z-ből nulla lesz, a nagyobbakat t-vel a nulla felé tolja.'],
        fhat: ['becsült előrejelző függvény', 'A tanító mintán becsült modell; f^(−k) a k-adik fold nélkül becsült.'],
        f: ['f(x) (valódi összefüggés)', 'A feltételes várható érték E(y | x), amelyet a modell közelíteni próbál.'],
        cv: ['CV(λ) (keresztvalidációs hiba)', 'A K fold validációs MSE-jének átlaga az adott λ mellett.'],
        mse: ['MSE', 'Mean squared error: az előrejelzési hibák négyzetének átlaga.'],
        rmse: ['RMSE', 'Az MSE négyzetgyöke, y mértékegységében.'],
        rss: ['RSS', 'Residual sum of squares: a hibák négyzetösszege, Σ(yᵢ − ŷᵢ)².'],
        aic: ['AIC (Akaike)', '2k − 2 ln L: illeszkedés büntetve a paraméterek számával; előrejelzésre optimalizál.'],
        bic: ['BIC (Schwarz)', 'k ln n − 2 ln L: erősebb büntetés, nagy mintán a valódi modellt választja (konzisztens).'],
        lnL: ['ln L (log-likelihood)', 'A maximalizált log-likelihood; normális hibánál −(n/2)(ln(2π·RSS/n) + 1).'],
        se: ['SE (standard hiba)', 'A CV-hiba becslésének standard hibája: a fold-MSE-k szórása osztva √K-val.'],
        rj: ['r_j (részleges kovariancia)', 'A j-edik standardizált változó és a részleges reziduum (y mínusz a többi változó becsült hatása) kovarianciája; a koordinátánkénti lépés ebből küszöböl.'],
        Phi: ['Φ⁻¹ (normális kvantilis)', 'A standard normális eloszlásfüggvény inverze.'],
      },
      symbols: [
        [String.raw`\\lambda_\{\\min\}`, 'lammin'], [String.raw`\\lambda_\{1se\}`, 'lam1se'], [String.raw`\\lambda_[12](?![0-9])`, 'lam12'], [String.raw`\\lambda(?![A-Za-z])(?:_n)?`, 'lam'],
        [String.raw`\\alpha(?![A-Za-z])`, 'alpha'], [String.raw`\\hat\\beta(?:_\{[^{}]*\}|_[0-9jS])?`, 'bhat'], [String.raw`\\beta(?![A-Za-z])(?:_\{ij\}|_[0-9ijS])?`, 'beta'],
        [String.raw`\\hat w(?:_\{[^{}]*\}|_[0-9j])?|(?<![A-Za-z\\])w_j`, 'w'], [String.raw`\\gamma(?![A-Za-z])`, 'gamma'], [String.raw`\\hat\\sigma`, 'sigmahat'], [String.raw`\\sigma(?![A-Za-z])`, 'sigma'],
        [String.raw`\\rho(?![A-Za-z])(?:_\{ij\}|_4)?`, 'rho'], [String.raw`\\hat\\theta`, 'thetahat'], [String.raw`\\theta(?![A-Za-z])`, 'theta'], [String.raw`\\delta(?![A-Za-z])`, 'delta'],
        [String.raw`(?<![A-Za-z\\])x_(?:\{ij\}|[ij0])`, 'x'], [String.raw`(?<![A-Za-z\\])y_[i0]`, 'y'], [String.raw`(?<![A-Za-z\\{_^])d_i|(?<=\\mathrm\{(?:Var|Cov)\}\()d`, 'd'], [String.raw`(?<![A-Za-z\\])v_i`, 'v'],
        [String.raw`\\varepsilon(?:_i)?`, 'eps'], [String.raw`(?<![A-Za-z\\{_^])n(?![A-Za-z_{])`, 'n'], [String.raw`(?<![A-Za-z\\{_^])p(?![A-Za-z_])`, 'p'], [String.raw`(?<![A-Za-z\\{_^])K(?![A-Za-z_])`, 'K'],
        [String.raw`\\hat S(?:_[yd])?`, 'Shat'], [String.raw`(?<![A-Za-z\\{_^])S(?=\()`, 'soft'], [String.raw`C_\{S\^cS\}|C_\{SS\}`, 'C'], [String.raw`(?<![A-Za-z\\{_^])S(?![A-Za-z_(])`, 'S'],
        [String.raw`\\hat f`, 'fhat'], [String.raw`(?<![A-Za-z\\])f\(x_0\)`, 'f'], [String.raw`\\text\{CV\}`, 'cv'], [String.raw`\\text\{MSE\}(?:_k)?`, 'mse'], [String.raw`\\text\{RMSE\}`, 'rmse'], [String.raw`\\text\{RSS\}`, 'rss'],
        [String.raw`\\text\{AIC\}`, 'aic'], [String.raw`\\text\{BIC\}`, 'bic'], [String.raw`\\ln L`, 'lnL'], [String.raw`\\text\{SE\}`, 'se'], [String.raw`\\Phi\^\{-1\}`, 'Phi'], [String.raw`(?<![A-Za-z\\])r_j`, 'rj'],
        [String.raw`(?<![A-Za-z\\{_^])b(?![A-Za-z])(?:_[0-9j])?|\\hat b_[12]`, 'b'],
      ],
      terms: [
        ['adaptív Lasso', 'Adaptív Lasso', 'Zou (2006): a Lasso együtthatónkénti súlyokkal, ŵⱼ = 1/|kezdeti becslés|^γ. Megfelelő λ mellett oracle tulajdonságú.'],
        ['elastic net', 'Elastic net', 'Zou és Hastie (2005): a Ridge- és a Lasso-büntetés keveréke; korrelált változókat csoportosan választ.'],
        ['Lasso', 'Lasso', 'Least Absolute Shrinkage and Selection Operator (Tibshirani 1996): hibanégyzetösszeg + λΣ|βⱼ|. Zsugorít és szelektál.'],
        ['Lasszó', 'Lasso', 'Least Absolute Shrinkage and Selection Operator (Tibshirani 1996): hibanégyzetösszeg + λΣ|βⱼ|. Zsugorít és szelektál.'],
        ['Ridge', 'Ridge-regresszió', 'Hoerl és Kennard (1970): hibanégyzetösszeg + λΣβⱼ²; zárt alak (XᵀX + λI)⁻¹Xᵀy. Zsugorít, nem szelektál.'],
        ['keresztvalidáci', 'Keresztvalidáció', 'A minta K részre osztása; minden részt egyszer validációra használunk, a többin illesztünk, és a hibákat átlagoljuk.'],
        ['túlillesztés', 'Túlillesztés', 'A modell a tanító minta zaját is megtanulja: ott kicsi, új adaton nagy a hibája.'],
        ['regularizációs út', 'Regularizációs út', 'Az együtthatók a λ függvényében, a legnagyobb (minden együttható nulla) λ-tól a legkisebbig.'],
        ['regularizáci', 'Regularizáció', 'Büntetőtag hozzáadása a célfüggvényhez, amely a nagy együtthatókat drágává teszi; kis torzításért nagy varianciacsökkenést ad.'],
        ['ritkaság', 'Ritkaság (sparsity)', 'Feltevés, hogy a sok lehetséges változó közül csak kevésnek nem nulla az együtthatója.'],
        ['oracle', 'Oracle tulajdonság', 'Nagy mintán a valódi változókat választja ki, és azok együtthatóit úgy becsüli, mintha a valódi modellt előre ismernénk.'],
        ['irreprezentálhatósági', 'Irreprezentálhatósági feltétel', 'Zhao és Yu (2006): ‖C_{S^cS} C_SS⁻¹ sign(β_S)‖∞ < 1. A Lasso szelekciós konzisztenciájának (közel) szükséges feltétele.'],
        ['puha küszöbölés', 'Puha küszöbölés (soft thresholding)', 'sign(z)(|z| − t)₊: a Lasso egyváltozós megoldása; kis értékeket nulláz, nagyokat t-vel zsugorít.'],
        ['koordinátánkénti', 'Koordinátánkénti optimalizálás', 'Egyszerre egy együtthatót frissít, a többit rögzíti; a glmnet algoritmusa.'],
        ['post-double-selection', 'Post-double-selection', 'Belloni, Chernozhukov és Hansen (2014): Lasso y-ra és a kezelésre is, majd OLS a két kiválasztott halmaz uniójával; érvényes következtetés a kezelési hatásra.'],
        ['glmnet', 'glmnet (R-csomag)', 'Friedman, Hastie és Tibshirani csomagja a Lasso, Ridge és elastic net teljes útjának gyors számolására; cv.glmnet: keresztvalidáció.'],
        ['hiperparaméter', 'Hiperparaméter', 'A modell nem becsült, hanem választott beállítása (λ, α, γ), jellemzően keresztvalidációval.'],
        ['standardiz', 'Standardizálás', 'A változók átlagának kivonása és szórással osztása, hogy a büntetés minden változót egyformán érjen.'],
        ['legjobb részhalmaz', 'Legjobb részhalmaz (best subset)', 'Az összes 2^p változókombináció közül a legjobbat választja (validáció, AIC, BIC szerint); L0-büntetés.'],
        ['egy standard hiba', 'Egy standard hiba szabály', 'A legnagyobb λ, amelynek CV-hibája a minimum + 1 SE-n belül van; egyszerűbb modellt ad.'],
        ['validációs minta', 'Validációs minta', 'A modellválasztásra félretett rész; ezen mérjük a különböző modellek előrejelzési hibáját.'],
        ['tanító minta', 'Tanító minta', 'A minta azon része, amelyen a modell paramétereit becsüljük.'],
        ['tesztmint', 'Tesztminta', 'A végső, egyszeri értékelésre félretett rész, amelyhez a modellválasztás során nem nyúlunk.'],
        ['confounder', 'Confounder', 'Olyan változó, amely a kezelésre és a kimenetre is hat; kihagyása torzítja a kezelési hatás becslését.'],
        ['plug-in', 'Plug-in λ', 'Elméleti szabállyal (nem keresztvalidációval) választott büntetés: 1,1·σ·Φ⁻¹(1 − 0,1/(2p·ln n))/√n (glmnet-skálán).'],
        ['Frisch–Waugh–Lovell', 'Frisch–Waugh–Lovell-tétel', 'Egy együttható OLS-becslése megegyezik a függő változó és az adott magyarázó többi változóra vett reziduumainak regressziójával.'],
        ['Neyman-ortogonalitás', 'Neyman-ortogonalitás', 'A becslőfüggvény érzéketlen a zavaró paraméterek (itt a kontrollok hatásainak) kis hibáira; a double machine learning alapja.'],
        ['double machine learning', 'Double machine learning', 'Chernozhukov és társai: gépi tanulással becsült zavaró részek mellett, ortogonális becslőfüggvénnyel és mintafelosztással érvényes következtetés.'],
        ['csoportosító tulajdonság', 'Csoportosító tulajdonság', 'Az elastic net erősen korrelált változókhoz közel azonos együtthatót rendel.'],
        ['béta-min', 'Béta-min feltétel', 'A valódi nem nulla együtthatók abszolútértéke nem lehet a zaj és a büntetés szintjénél sokkal kisebb, különben nem különböztethetők meg a nullától.'],
        ['NP-nehéz', 'NP-nehéz feladat', 'Olyan feladat, amelyre nem ismert a méretben polinomiális idejű algoritmus; a legjobb részhalmaz keresése ilyen.'],
        ['kihagyott változó', 'Kihagyott változó torzítás', 'Ha egy y-ra ható és a magyarázóval korrelált változó kimarad, a magyarázó együtthatója annak hatását is felveszi.'],
        ['Monte Carlo', 'Monte Carlo-szimuláció', 'Egy eljárás tulajdonságainak vizsgálata sok, ismert modellből generált mintán.'],
        ['információszivárgás', 'Információszivárgás (data leakage)', 'A validációs vagy tesztadat információja bekerül a tanításba (például közös standardizálással), ezért a hiba túl optimista.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizPoly(c.querySelector('#viz-poly')); vizThresh(c.querySelector('#viz-thresh')); vizPath(c.querySelector('#viz-path')); vizCompare(c.querySelector('#viz-cmp'));
      vizGroup(c.querySelector('#viz-group')); vizZou(c.querySelector('#viz-zou')); vizPDS(c.querySelector('#viz-pds'));
      wireJumps(c);
    },
  };
})();
