/* English version of js/topics/oko-ic.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normInv, normPdf } = KTPlot.enc;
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
function dag(el, spec) { el.innerHTML = '<div data-deal="g"></div>'; KTPlot.enc.deals(el, { g: spec }); }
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
  // ---------- eloszlások: F és khi-négyzet (regularizált béta- és gammafüggvénnyel) ----------
  function lgam(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (let j = 0; j < 6; j++) s += c[j] / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) {
    const FP = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
      aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2)); d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break; }
    return h;
  }
  function ibeta(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const pF = (f, d1, d2) => (f <= 0 ? 1 : ibeta(d2 / 2, d1 / 2, d2 / (d2 + d1 * f)));   // P(F > f)
  function gammaQ(a, x) { // regularizált felső nem teljes gammafüggvény
    if (x <= 0) return 1;
    if (x < a + 1) { let ap = a, s = 1 / a, d = s; for (let n = 0; n < 500; n++) { ap++; d *= x / ap; s += d; if (Math.abs(d) < Math.abs(s) * 1e-14) break; } return 1 - s * Math.exp(-x + a * Math.log(x) - lgam(a)); }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-14) break; }
    return Math.exp(-x + a * Math.log(x) - lgam(a)) * h;
  }
  const pChi = (x, k) => gammaQ(k / 2, x / 2);                                          // P(χ²_k > x)
  const chiPdf = (x, k) => (x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - lgam(k / 2)));
  const chiInv = (a, k) => { let lo = 0, hi = 200; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (pChi(m, k) > a) lo = m; else hi = m; } return (lo + hi) / 2; };

  // ---------- információs kritériumok: gyors OLS a momentumokból ----------
  // szimulált adat: x ~ N(0, I_p), y = xβ + ε, ε ~ N(0, σ²)
  function simXY(n, beta, sig, g) { const p = beta.length, X = [], y = []; for (let i = 0; i < n; i++) { const r = new Array(p); let m = 0; for (let j = 0; j < p; j++) { r[j] = normal(g); m += r[j] * beta[j]; } X.push(r); y.push(m + sig * normal(g)); } return { X, y }; }
  // centrált momentumok: átlagok, XᵀX, Xᵀy, yᵀy (a konstanst az átlagok veszik fel)
  function moments(X, y) { const n = y.length, p = X[0].length, mx = new Array(p).fill(0); let my = 0;
    for (let i = 0; i < n; i++) { my += y[i] / n; for (let j = 0; j < p; j++) mx[j] += X[i][j] / n; }
    const C = Array.from({ length: p }, () => new Array(p).fill(0)), cxy = new Array(p).fill(0); let cyy = 0;
    for (let i = 0; i < n; i++) { const yi = y[i] - my; cyy += yi * yi; const r = X[i].map((v, j) => v - mx[j]); for (let a = 0; a < p; a++) { cxy[a] += r[a] * yi; for (let b = a; b < p; b++) C[a][b] += r[a] * r[b]; } }
    for (let a = 0; a < p; a++) for (let b = 0; b < a; b++) C[a][b] = C[b][a];
    return { n, mx, my, C, cxy, cyy }; }
  // OLS a változók egy részhalmazára (idx): együtthatók a teljes p hosszú vektorban (a kimaradtak 0), konstans, RSS
  function fitIdx(M, idx) { const p = M.mx.length, b = new Array(p).fill(0); let rss = M.cyy;
    if (idx.length) { const Q = inv(idx.map(a => idx.map(c => M.C[a][c]))), v = idx.map(a => M.cxy[a]), bs = Q.map(r => r.reduce((s, q, j) => s + q * v[j], 0)); idx.forEach((a, i) => { b[a] = bs[i]; }); rss -= bs.reduce((s, q, i) => s + q * v[i], 0); }
    const b0 = M.my - b.reduce((s, q, j) => s + q * M.mx[j], 0); return { b, b0, rss, k: idx.length }; }
  // normális log-likelihood és a kritériumok; R konvenció: a paraméterek száma k + 2 (konstans, meredekségek, σ)
  const lnLik = (rss, n) => -n / 2 * (Math.log(2 * Math.PI) + Math.log(rss / n) + 1);
  function crit(rss, n, k) { const K = k + 2, l = lnLik(rss, n); return { lnL: l, K, aic: 2 * K - 2 * l, bic: K * Math.log(n) - 2 * l, hq: 2 * K * Math.log(Math.log(n)) - 2 * l, aicc: 2 * K - 2 * l + 2 * K * (K + 1) / (n - K - 1) }; }
  // várható többlet előrejelzési hiba független standard normális x mellett: b0² + ‖b − β‖²
  const excess = (ft, beta) => ft.b0 * ft.b0 + ft.b.reduce((s, q, j) => s + (q - beta[j]) ** 2, 0);
  // az órai 12 modell (x1…x8 közül) és a 7 modell, ha x3 nem figyelhető meg (indexek 0-tól)
  const M12 = [[0], [1], [2], [0, 1], [1, 2], [0, 2], [0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6, 7]];
  const M7 = [[0], [1], [3], [0, 1], [0, 3], [1, 3], [0, 1, 3]];
  const mName = idx => { const s = idx.map(j => j + 1); if (s.length >= 4 && s.every((v, i) => v === i + 1)) return `x₁…x${'₀₁₂₃₄₅₆₇₈₉'[s.length]}`; return s.map(v => 'x' + '₀₁₂₃₄₅₆₇₈₉'[v]).join(' + '); };
  // választás: a legkisebb kritériumértékű modell indexe
  function pick(M, models, key) { let best = 0, bv = Infinity; const fits = models.map(idx => fitIdx(M, idx)); fits.forEach((f, i) => { const v = crit(f.rss, M.n, f.k)[key]; if (v < bv) { bv = v; best = i; } }); return { i: best, fits }; }
  // véletlen design OLS várható előrejelzési hibája (k regresszor + konstans): σ_S²(1 + 1/n)(n − 2)/(n − k − 2)
  const epe = (s2, n, k) => s2 * (1 + 1 / n) * (n - 2) / (n - k - 2);

  const BETA = [1, 0.2, 0.2, 0, 0, 0, 0, 0];
  const nOf = idx => idx.length;
  // a k szerinti ábrákon az azonos k-jú modelleket kicsit szétcsúsztatjuk
  const jit = M12.map((idx, i) => { const same = M12.filter(m => m.length === idx.length), pos = same.indexOf(idx); return idx.length + (same.length > 1 ? (pos - (same.length - 1) / 2) * 0.18 : 0); });
  const NEST = [0, 3, 6, 7, 8, 9, 10, 11];

  // ---------- 1. Három út a modellválasztáshoz (az órai 32 pontos probléma) ----------
  function vizThree(root) {
    const f = frame(root, 'Three ways of choosing a model: validation, information criterion, lasso', 'The problem from class: y = 1·x₁ + 0.2·x₂ + 0.2·x₃ + ε, the standard deviation of ε is σ, 32 observations, observed variables x₁…x₈. We choose out of 12 candidate models. Validation: estimation on the first 32 − v points, evaluation on the remaining v. Information criterion: estimation on all 32 points, AIC and BIC. Lasso: 5-fold cross-validation on all 32 points. The “true error” is the expected error of the 32-point estimate on new data (in a simulation we know it).');
    const go = later(() => upd());
    const sS = slider(f.ctr, { label: 'sample number', min: 1, max: 40, step: 1, value: 3, format: n0 }, () => go());
    const sV = slider(f.ctr, { label: 'number of validation points v', min: 4, max: 12, step: 1, value: 6, format: n0 }, () => go());
    const sG = slider(f.ctr, { label: 'standard deviation of the noise σ', min: 0.25, max: 1.5, step: 0.05, value: 0.75, format: n2 }, () => go());
    const [Lp, Rp] = twin(f); const tb = document.createElement('div'); f.plot.after(tb);
    function upd() {
      const sig = sG.value, v = sV.value, n = 32, g = rng(1000 + 37 * sS.value), D = simXY(n, BETA, sig, g);
      const Mall = moments(D.X, D.y), Mtr = moments(D.X.slice(0, n - v), D.y.slice(0, n - v));
      const rows = M12.map((idx, i) => { const fa_ = fitIdx(Mall, idx), ft = fitIdx(Mtr, idx), c = crit(fa_.rss, n, idx.length);
        const val = Math.sqrt(D.X.slice(n - v).reduce((s, r, t) => s + (D.y[n - v + t] - ft.b0 - ft.b.reduce((q, b, j) => q + b * r[j], 0)) ** 2, 0) / v);
        return { i, idx, tr: Math.sqrt(ft.rss / (n - v)), val, aic: c.aic, bic: c.bic, tru: Math.sqrt(sig * sig + excess(fa_, BETA)) }; });
      const am = key => rows.reduce((b, r) => (r[key] < b[key] ? r : b), rows[0]).i;
      const iV = am('val'), iA = am('aic'), iB = am('bic'), iT = am('tru');
      const cv = cvEnet(D.X, D.y, { K: 5, g: rng(77 + sS.value) }), lsel = cv.fits[cv.iMin].b.map((b, j) => (Math.abs(b) > 1e-10 ? j : -1)).filter(j => j >= 0);
      const all = rows.flatMap(r => [r.tr, r.val, r.tru]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08 + 0.01;
      const nest = key => NEST.map(i => [jit[i], rows[i][key]]);
      draw(Lp, { width: 380, height: 300, autoFit: false, x: { domain: [0.5, 8.5], label: 'number of variables k', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 8 }, y: { domain: [Math.max(0, lo - pad), hi + pad], label: 'RMSE', format: n2 },
        legend: [{ label: 'training sample', color: C2 }, { label: `validation (${v} points)`, color: C4 }, { label: 'true error', color: C1 }],
        series: [['tr', C2, 'training RMSE'], ['val', C4, 'validation RMSE'], ['tru', C1, 'true RMSE']].flatMap(([k, c, nm]) => [{ type: 'line', data: nest(k), color: c, width: 1.6, opacity: 0.6, name: nm },
          { type: 'points', data: rows.map(r => [jit[r.i], r[k], r.i]), color: c, r: 4, name: nm }]).concat([{ type: 'points', data: [[jit[iV], rows[iV].val, iV]], color: C4, r: 8, ring: false, opacity: 0.45, name: 'choice of the validation' }]),
        tooltip: (q, se) => `model ${q[2] + 1}: ${mName(M12[q[2]])}<br>${se.name}: ${n3(q[1])}` });
      const ic = rows.flatMap(r => [r.aic, r.bic]), lo2 = Math.min(...ic), hi2 = Math.max(...ic), pad2 = (hi2 - lo2) * 0.08 + 0.5;
      draw(Rp, { width: 380, height: 300, autoFit: false, x: { domain: [0.5, 8.5], label: 'number of variables k', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 8 }, y: { domain: [lo2 - pad2, hi2 + pad2], label: 'value of the criterion', format: n0 },
        legend: [{ label: 'AIC', color: C1 }, { label: 'BIC', color: C2 }],
        series: [['aic', C1, 'AIC'], ['bic', C2, 'BIC']].flatMap(([k, c, nm]) => [{ type: 'line', data: nest(k), color: c, width: 1.6, opacity: 0.6, name: nm }, { type: 'points', data: rows.map(r => [jit[r.i], r[k], r.i]), color: c, r: 4, name: nm }])
          .concat([{ type: 'points', data: [[jit[iA], rows[iA].aic, iA]], color: C1, r: 8, ring: false, opacity: 0.45, name: 'choice of AIC' }, { type: 'points', data: [[jit[iB], rows[iB].bic, iB]], color: C2, r: 8, ring: false, opacity: 0.45, name: 'choice of BIC' }]),
        tooltip: (q, se) => `model ${q[2] + 1}: ${mName(M12[q[2]])}<br>${se.name}: ${n2(q[1])}` });
      const who = i => [i === iV ? 'validation' : '', i === iA ? 'AIC' : '', i === iB ? 'BIC' : '', i === iT ? '<b>best</b>' : ''].filter(Boolean).join(', ');
      tb.innerHTML = `<div style="font-size:13px;color:var(--text-secondary);margin:10px 0 6px">The 12 candidate models (in the order used in class). The true model is no. 7 (x₁ + x₂ + x₃).</div><table class="t"><thead><tr><th>#</th><th>variables</th><th>training RMSE</th><th>validation RMSE</th><th>AIC</th><th>BIC</th><th>true RMSE</th><th>chosen by</th></tr></thead><tbody>`
        + rows.map(r => `<tr${r.i === 6 ? ' style="background:color-mix(in srgb, var(--series-1) 10%, transparent)"' : ''}><td>${r.i + 1}</td><td>${mName(r.idx)}</td><td>${n3(r.tr)}</td><td>${n3(r.val)}</td><td>${n2(r.aic)}</td><td>${n2(r.bic)}</td><td>${n3(r.tru)}</td><td>${who(r.i)}</td></tr>`).join('') + '</tbody></table>';
      const lassoTxt = lsel.length ? lsel.map(j => 'x' + '₀₁₂₃₄₅₆₇₈₉'[j + 1]).join(', ') : 'none';
      f.out.innerHTML = `<span>validation: <b>model ${iV + 1}</b></span><span>AIC: <b>${iA + 1}</b></span><span>BIC: <b>${iB + 1}</b></span><span>Lasso (CV): <b>${lassoTxt}</b></span><span>really the best: <b>${iT + 1}</b></span>`;
      const cA = crit(fitIdx(Mall, M12[iA]).rss, n, M12[iA].length);
      explain(f.calc, null, [
        [`Direct way: we estimate the models on ${n - v} points, and choose on the basis of the RMSE measured on the ${v} points put aside. The training RMSE always decreases with the number of variables (more variables always fit better), so it cannot be used for choosing. The validation RMSE from ${v} points is very noisy: try several samples, and watch how much the choice jumps.`, String.raw`\text{RMSE}_{\text{val}} = \sqrt{\frac{1}{${v}}\sum_{i \in \text{val}} \big(y_i - \hat y_i\big)^2} = ${F(rows[iV].val, 3)} \quad (${iV + 1}.\ \text{models})`],
        [`Indirect way: we estimate every model on all 32 points, and penalise the fit (log-likelihood) with the number of parameters. With a normal error the maximised log-likelihood can be calculated from the sum of squared errors; by the convention of R the number of parameters is K = k + 2 (the intercept, k slopes and the variance of the error). For model ${iA + 1}:`, String.raw`\ln \hat L = -\frac{n}{2}\Big(\ln 2\pi + \ln\frac{\text{RSS}}{n} + 1\Big) = ${F(cA.lnL, 2)}, \qquad \text{AIC} = 2K - 2\ln\hat L = 2\cdot ${cA.K} + ${F(-2 * cA.lnL, 2)} = ${F(cA.aic, 2)}`],
        [`BIC penalises the same log-likelihood with a multiplier of ln n = ln 32 = ${n2(Math.log(32))} per parameter instead of 2, so it chooses a model at most as large as AIC does (in this sample: BIC model ${iB + 1}, AIC model ${iA + 1}${M12[iB].length < M12[iA].length ? ', that is, a smaller one' : M12[iB].length === M12[iA].length && iA !== iB ? ', with the same number of variables' : ', that is, the same one'}).`, String.raw`\text{BIC} = K\ln n - 2\ln\hat L, \qquad \ln 32 = ${F(Math.log(32), 2)} \gt 2`],
        [`Lasso: it does not choose out of the 12 models given in advance, but sets the strength of the penalty (λ) with cross-validation, and the variables with a non-zero coefficient give the model; here: ${lassoTxt}. Details are in the Regularisation chapter.`, null],
        [`In the simulation we know the true error too (32-point estimate, on new data): the best here is model ${iT + 1} (RMSE ${n3(rows[iT].tru)}). ${iT === 6 ? 'In this sample this is exactly the true model; of the three ways ' + ([iV === 6 ? 'the validation' : '', iA === 6 ? 'AIC' : '', iB === 6 ? 'a BIC' : ''].filter(Boolean).join(' and ') || 'none') + ' found it.' : 'On a small sample even the true model with 3 variables is not necessarily the best predictor: estimating the weak effects (of 0.2) sometimes brings more noise than it improves.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Honnan jön a büntetés? A tanuló hiba optimizmusa ----------
  function vizOpt(root) {
    const f = frame(root, 'The training error is too optimistic: where does the penalty 2k come from?', 'Nested models: k = 0 (intercept only), x₁, x₁ + x₂, …, x₁…x₈, on the DGP from class. The average of 400 simulated samples: the training MSE (RSS/n), the true prediction MSE on new data, and the training MSE increased by the penalty 2(k + 1)σ²/n (Mallows\'s Cp, a relative of AIC).');
    const go = later(() => { f.out.innerHTML = '<span>simulation running…</span>'; setTimeout(upd, 30); });
    const sN = slider(f.ctr, { label: 'sample size n', min: 16, max: 200, step: 4, value: 32, format: n0 }, () => go());
    const sG = slider(f.ctr, { label: 'standard deviation of the noise σ', min: 0.25, max: 1.5, step: 0.05, value: 0.75, format: n2 }, () => go());
    function upd() {
      const n = sN.value, sig = sG.value, s2 = sig * sig, R = 400, g = rng(5), K = 9, tr = new Array(K).fill(0), te = new Array(K).fill(0);
      for (let r = 0; r < R; r++) { const D = simXY(n, BETA, sig, g), M = moments(D.X, D.y);
        for (let k = 0; k < K; k++) { const ft = fitIdx(M, [...Array(k).keys()]); tr[k] += ft.rss / n / R; te[k] += (s2 + excess(ft, BETA)) / R; } }
      const cp = tr.map((v, k) => v + 2 * (k + 1) * s2 / n), all = tr.concat(te, cp), hi = Math.max(...all.filter(isFinite)), lo = Math.min(...all);
      const top = Math.min(hi, Math.max(...te.slice(1)) * 1.25), ks = [...Array(K).keys()];
      draw(f.plot, { width: 760, height: 330, autoFit: false, x: { domain: [-0.3, 8.3], label: 'number of variables k (x₁…xₖ)', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 9 }, y: { domain: [Math.max(0, lo * 0.85), top], label: 'MSE', format: n2 },
        legend: [{ label: 'training MSE', color: C2 }, { label: 'true prediction MSE', color: C1 }, { label: 'training MSE + 2(k + 1)σ²/n', color: C4 }, { label: 'σ²', color: MUTED }],
        series: [{ type: 'hline', value: s2, color: MUTED, dash: '4 4' }].concat([[tr, C2, 'training MSE'], [te, C1, 'true MSE'], [cp, C4, 'penalised training MSE']].flatMap(([d, c, nm]) => [{ type: 'line', data: ks.map(k => [k, Math.min(d[k], top)]), color: c, width: 2.4, name: nm }, { type: 'points', data: ks.map(k => [k, d[k]]).filter(p => p[1] <= top), color: c, r: 4.5, name: nm }])),
        tooltip: (q, se) => `k = ${q[0]}<br>${se.name}: ${n3(q[1])}` });
      const bT = te.indexOf(Math.min(...te)), bC = cp.indexOf(Math.min(...cp)), k8 = 8;
      f.out.innerHTML = `<span>minimum of the true MSE: <b>k = ${bT}</b></span><span>minimum of the penalised training MSE: <b>k = ${bC}</b></span><span>optimism at k = 8: <b>${n3(te[k8] - tr[k8])}</b> (formula: ${n3(2 * 9 * s2 / n)})</span>`;
      explain(f.calc, null, [
        ['The training error is too small because the estimate adjusts to exactly these points: the k + 1 estimated parameters “explain” a part of the noise too. With fixed explanatory variables the expected training MSE is exactly:', String.raw`E\Big[\frac{\text{RSS}}{n}\Big] = \sigma^2\,\frac{n - k - 1}{n} \qquad (k = 8:\ ${F(s2 * (n - 9) / n, 3)};\ \text{simulated: } ${F(tr[8], 3)})`],
        ['On new data, however, the error of the estimate is added to the noise, so the expected prediction MSE is roughly σ²(1 + (k + 1)/n). This is exact for fixed explanatory variables; for random explanatory variables (as here) it is more, considerably so with a small n and many variables. The difference of the two is the optimism:', String.raw`E[\text{MSE}_{\text{new}}] - E\Big[\frac{\text{RSS}}{n}\Big] \approx \frac{2(k+1)\sigma^2}{n} = \frac{2\cdot 9\cdot ${F(s2, 3)}}{${n}} = ${F(18 * s2 / n, 3)}\ \ (k = 8)`],
        ['If we add this difference to the training error, we get an unbiased estimate of the true prediction error: this is Mallows\'s Cp. AIC does the same on the scale of the log-likelihood: with a normal error −2 ln L is n·ln(RSS/n) + constant, and the term 2K is exactly the optimism per parameter.', String.raw`C_p = \frac{\text{RSS}}{n} + \frac{2(k+1)\hat\sigma^2}{n}, \qquad \text{AIC} = n\ln\frac{\text{RSS}}{n} + 2K + \text{constant}`],
        [`The minimum of the penalised curve (k = ${bC}) ${bC === bT ? 'coincides with' : 'is close to'} the minimum of the true prediction error (k = ${bT}). The minimum of the training MSE is always at the largest model, so without a penalty we would always overfit.`, null],
      ]);
    }
    go();
  }

  // ---------- 3. A büntetés mint szignifikanciaszint ----------
  function vizPen(root) {
    const f = frame(root, 'How much does a new parameter have to improve? The penalty of AIC, BIC and Hannan–Quinn', 'The criterion chooses a model with d more parameters if the increase of twice the log-likelihood (the LR statistic) is larger than the difference of the penalties. If the smaller model is the true one, the LR statistic has a χ²(d) distribution: so a hidden significance level belongs to every criterion. On the left the penalty per parameter, on the right the hidden α, as a function of the sample size.');
    const go = later(() => upd());
    const sN = slider(f.ctr, { label: 'sample size n (log scale)', min: 1, max: 5, step: 0.05, value: 2, format: v => n0(10 ** v) }, () => go());
    const sD = slider(f.ctr, { label: 'difference of parameters d', min: 1, max: 5, step: 1, value: 1, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    const fx = v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(10 ** v) : '');
    function upd() {
      const ln = sN.value, n = 10 ** ln, d = sD.value, xs = Array.from({ length: 81 }, (_, i) => 1 + i * 0.05);
      const pen = { aic: () => 2, bic: x => Math.log(10 ** x), hq: x => 2 * Math.log(Math.log(10 ** x)) }, L = [['aic', 'AIC: 2', C1], ['bic', 'BIC: ln n', C2], ['hq', 'HQ: 2·ln ln n', C3]];
      draw(Lp, { width: 380, height: 290, autoFit: false, x: { domain: [1, 5], label: 'sample size n', format: fx, ticks: 5 }, y: { domain: [0, 12], label: 'penalty per parameter', format: n0 },
        legend: L.map(([, l, c]) => ({ label: l, color: c })).concat([{ label: 'χ²(1) 5%: 3.84', color: MUTED }]),
        series: [{ type: 'hline', value: 3.841, color: MUTED, dash: '4 4' }, { type: 'vline', value: ln, color: MUTED, dash: '1 0', width: 0.8 }].concat(L.map(([k, l, c]) => ({ type: 'line', data: xs.map(x => [x, pen[k](x)]), color: c, width: 2.4, name: l }))),
        tooltip: (q, se) => `n = ${n0(10 ** q[0])}<br>${se.name}: ${n2(q[1])}` });
      const al = (k, x) => pChi(d * pen[k](x), d);
      draw(Rp, { width: 380, height: 290, autoFit: false, x: { domain: [1, 5], label: 'sample size n', format: fx, ticks: 5 }, y: { domain: [0, Math.max(0.2, al('aic', 1) * 1.1)], label: 'hidden α', format: v => num(0)(100 * v) + '%' },
        legend: L.map(([, l, c]) => ({ label: l.split(':')[0], color: c })).concat([{ label: '5%', color: MUTED }]),
        series: [{ type: 'hline', value: 0.05, color: MUTED, dash: '4 4' }, { type: 'vline', value: ln, color: MUTED, dash: '1 0', width: 0.8 }].concat(L.map(([k, l, c]) => ({ type: 'line', data: xs.map(x => [x, al(k, x)]), color: c, width: 2.4, name: l.split(':')[0] }))),
        tooltip: (q, se) => `n = ${n0(10 ** q[0])}<br>${se.name}: ${pc(q[1], 2)}` });
      const aA = al('aic', ln), aB = al('bic', ln), aH = al('hq', ln);
      f.out.innerHTML = `<span>n = <b>${n0(n)}</b>, d = ${d}</span><span>hidden α: AIC <b>${pc(aA, 1)}</b>, BIC <b>${pc(aB, 2)}</b>, HQ <b>${pc(aH, 2)}</b></span>`;
      explain(f.calc, null, [
        [`Of two nested models (the unrestricted one has d more parameters) AIC chooses the larger one if the increase of twice the log-likelihood exceeds 2d. This is exactly the likelihood ratio (LR) test, only with a fixed critical value:`, String.raw`\text{AIC}_{\text{u}} \lt \text{AIC}_{\text{r}} \iff \underbrace{2(\ln\hat L_{\text{u}} - \ln\hat L_{\text{r}})}_{LR} \gt 2d = ${d * 2}`],
        [`If the restricted model is the true one, LR has approximately a χ²(${d}) distribution, so the hidden significance level of AIC is independent of the sample size: it keeps superfluous parameters with the same chance on a large sample too. This is why it is not consistent.`, String.raw`\alpha_{\text{AIC}} = P\big(\chi^2_{${d}} \gt ${2 * d}\big) = ${F(aA, 4)}`],
        [`The penalty of BIC grows with ln n, so the hidden significance level tends to zero: on a large sample it is ever harder to see a superfluous parameter as “significant”. At the same time the LR statistic of a true effect grows in proportion to n (of the order n·β²/σ²), so sooner or later it exceeds ln n too: this is why it is consistent.`, String.raw`\alpha_{\text{BIC}} = P\big(\chi^2_{${d}} \gt ${d > 1 ? d : ''}\ln ${n0(n)}\big) = P\big(\chi^2_{${d}} \gt ${F(d * Math.log(n), 2)}\big) = ${F(aB, 5)}`],
        [`The Hannan–Quinn criterion is the smallest penalty that is still consistent (2·ln ln n tends to infinity slowly, but it does); the 5% t-test (the critical value of χ²(1) is 3.84) agrees with BIC at n ≈ 47. On a larger sample BIC is stricter than a traditional 5% test.`, String.raw`\alpha_{\text{HQ}} = P\big(\chi^2_{${d}} \gt ${F(2 * d * Math.log(Math.log(n)), 2)}\big) = ${F(aH, 4)}, \qquad \ln n = 3.84 \iff n \approx 47`],
      ]);
    }
    upd();
  }

  // ---------- 4. Konzisztencia: a valódi modell kiválasztása ----------
  const NC = [50, 100, 200, 400, 800, 1600, 3200];
  let AICLIM = null;
  function aicLimit() { if (AICLIM) return AICLIM; const g = rng(9); let c = 0; const R = 40000; for (let r = 0; r < R; r++) { let S = 0, best = 0, bj = 0; for (let j = 1; j <= 5; j++) { S += normal(g) ** 2; if (S - 2 * j > best) { best = S - 2 * j; bj = j; } } if (bj === 0) c++; } return (AICLIM = c / R); }
  function vizCons(root) {
    const f = frame(root, 'Consistency: does the criterion find the true model? (200 simulations per sample size)', 'The experiment from class (GY10a–c, GY10h): DGP y = x₁ + 0.2·x₂ + b₃·x₃ + ε, and of the 12 candidate models no. 7 is the true one. The lines show in what proportion AIC and BIC choose the true model, an unnecessarily large one (8–12) or one leaving out a true variable (1–6).');
    const go = later(() => { f.out.innerHTML = '<span>simulation running…</span>'; setTimeout(upd, 30); });
    const sB = slider(f.ctr, { label: 'effect of x₃ b₃', min: 0.05, max: 0.4, step: 0.05, value: 0.2, format: n2 }, () => go());
    const sG = slider(f.ctr, { label: 'standard deviation of the noise σ', min: 0.5, max: 1.5, step: 0.05, value: 0.75, format: n2 }, () => go());
    function upd() {
      const b3 = sB.value, sig = sG.value, beta = [1, 0.2, b3, 0, 0, 0, 0, 0], R = 200, g = rng(3), res = NC.map(() => ({ ta: 0, tb: 0, oa: 0, ob: 0, ua: 0, ub: 0 })), lim = aicLimit();
      NC.forEach((n, ni) => { for (let r = 0; r < R; r++) { const D = simXY(n, beta, sig, g), M = moments(D.X, D.y), a = pick(M, M12, 'aic').i, b = pick(M, M12, 'bic').i, q = res[ni];
        q.ta += (a === 6) / R; q.tb += (b === 6) / R; q.oa += (a > 6) / R; q.ob += (b > 6) / R; q.ua += (a < 6) / R; q.ub += (b < 6) / R; } });
      const L = [['ta', 'true model, AIC', C1], ['tb', 'true model, BIC', C2], ['oa', 'too large model, AIC', C4], ['ub', 'omitted variable, BIC', C3]];
      draw(f.plot, { width: 760, height: 350, autoFit: false, x: { domain: [-0.3, 6.3], label: 'sample size n', format: v => (Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 6 ? n0(NC[Math.round(v)]) : ''), ticks: 7 }, y: { domain: [0, 1.02], label: 'proportion chosen', format: v => num(0)(100 * v) + '%' },
        legend: L.map(([, l, c]) => ({ label: l, color: c })).concat([{ label: `limit of AIC: ${pc(lim, 1)}`, color: MUTED }]),
        series: [{ type: 'hline', value: lim, color: MUTED, dash: '4 4' }].concat(L.flatMap(([k, l, c]) => [{ type: 'line', data: res.map((q, i) => [i, q[k]]), color: c, width: 2.4, name: l }, { type: 'points', data: res.map((q, i) => [i, q[k]]), color: c, r: 4.5, name: l }])),
        tooltip: (q, se) => `n = ${NC[q[0]]}<br>${se.name}: ${pc(q[1], 1)}` });
      const z = res[6], nStar = NC.find((n, i) => res[i].tb >= 0.9);
      f.out.innerHTML = `<span>n = 3200: AIC <b>${pc(z.ta, 0)}</b>, BIC <b>${pc(z.tb, 0)}</b> true model</span><span>AIC too large model: <b>${pc(z.oa, 0)}</b></span><span>BIC ≥ 90%: <b>${nStar ? 'n = ' + nStar + ' onwards' : 'not even at n = 3200'}</b></span>`;
      explain(f.calc, null, [
        ['A criterion is consistent if it chooses the true model with probability tending to 1 as n → ∞ (provided that the true model is among the candidates and has finitely many parameters). Two errors have to be avoided: leaving out a true variable (underfitting) and including superfluous variables (overfitting).', String.raw`P\big(\hat M = M_0\big) \to 1, \qquad n \to \infty`],
        [`Underfitting: if x₃ is left out, the log-likelihood worsens in proportion to n (roughly n·ln(1 + b₃²/σ²) = ${num(4)(Math.log(1 + b3 * b3 / sig / sig))}·n), which sooner or later beats every penalty. For BIC this has to exceed ln n too; so with a weak effect (small b₃, large σ) BIC needs a much larger sample. At n = 50 BIC leaves out a true variable in ${pc(res[0].ub, 0)} of the cases.`, String.raw`n\ln\Big(1 + \frac{b_3^2}{\sigma^2}\Big) \gt \ln n \quad \Longrightarrow \quad \text{BIC includes } x_3\text{}`],
        [`Overfitting: models 8–12 are extensions of the true model with superfluous variables. At every step AIC extends if the LR increment, which has a χ²(1) distribution, is larger than 2 (a chance of 15.7%), and this is independent of n. The probability that none of the five nested extensions is chosen is that of every partial sum of the χ²(1) increments staying below 2j; by simulation this is ${pc(lim, 1)}, and the curve of AIC tends to this.`, String.raw`P(\text{AIC chooses the true one}) \to P\Big(\max_{j \le 5}\ \big(S_j - 2j\big) \le 0\Big) \approx ${F(lim, 3)}, \quad S_j = \sum_{i=1}^{j} \chi^2_{1,i}`],
        [`Result: at n = 3200 BIC chooses the true model in a proportion of ${pc(z.tb, 0)} and AIC of ${pc(z.ta, 0)}, and in the remaining cases AIC almost always chooses too large a model (${pc(z.oa, 0)}). On a small sample, however, the order can reverse: there BIC is too strict, and leaves out the weak true effects.`, null],
      ]);
    }
    go();
  }

  // ---------- 5. Hatékonyság: ha a valódi modell nincs a jelöltek között ----------
  const NE = [50, 100, 200, 400, 800, 1600, 3200];
  function vizEff(root) {
    const f = frame(root, 'Efficiency: which model predicts best if the true one is not among the candidates?', 'The experiment from class (GY10d–g): y = x₁ + 0.2·x₂ + 0.2·x₃ + b₄·x₄ + ε, but we do not observe x₃, so none of the 7 candidate models (combinations of x₁, x₂, x₄) is the true one. On the left the expected prediction error of the models compared with the best; on the right the proportion in which AIC and BIC choose the most efficient model (with the smallest expected error).');
    const go = later(() => { f.out.innerHTML = '<span>simulation running…</span>'; setTimeout(upd, 30); });
    const sB = slider(f.ctr, { label: 'effect of x₄ b₄', min: 0, max: 0.2, step: 0.02, value: 0.08, format: n2 }, () => go());
    const sG = slider(f.ctr, { label: 'standard deviation of the noise σ', min: 0.5, max: 1.5, step: 0.05, value: 0.75, format: n2 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const b4 = sB.value, sig = sG.value, s2 = sig * sig, beta = [1, 0.2, 0.2, b4, 0, 0, 0, 0];
      const ep = NE.map(n => M7.map(idx => epe(s2 + beta.reduce((a, v, j) => a + (idx.includes(j) ? 0 : v * v), 0), n, idx.length))), best = ep.map(e => e.indexOf(Math.min(...e)));
      const show = [[0, 'x₁', C3], [3, 'x₁ + x₂', C2], [4, 'x₁ + x₄', MUTED], [6, 'x₁ + x₂ + x₄', C1]], rel = (ni, m) => 100 * (ep[ni][m] / ep[ni][best[ni]] - 1);
      const ymax = Math.min(12, Math.max(2, ...show.flatMap(([m]) => NE.map((_, i) => rel(i, m)))) * 1.08);
      const fxN = v => (Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 6 ? n0(NE[Math.round(v)]) : '');
      draw(Lp, { width: 380, height: 300, autoFit: false, x: { domain: [-0.3, 6.3], label: 'sample size n', format: fxN, ticks: 7 }, y: { domain: [0, ymax], label: 'extra error compared with the best', format: v => n1(v) + '%' },
        legend: show.map(([, l, c]) => ({ label: l, color: c })),
        series: show.flatMap(([m, l, c]) => [{ type: 'line', data: NE.map((_, i) => [i, Math.min(rel(i, m), ymax)]), color: c, width: 2.2, name: l }, { type: 'points', data: NE.map((_, i) => [i, rel(i, m)]).filter(p => p[1] <= ymax), color: c, r: 4, name: l }]),
        tooltip: (q, se) => `n = ${NE[q[0]]}<br>${se.name}: +${n2(q[1])}%` });
      const R = 200, g = rng(11), hit = NE.map(() => ({ a: 0, b: 0, ra: 0, rb: 0 }));
      NE.forEach((n, ni) => { for (let r = 0; r < R; r++) { const D = simXY(n, beta, sig, g), M = moments(D.X, D.y), pa = pick(M, M7, 'aic'), pb = pick(M, M7, 'bic'), q = hit[ni];
        q.a += (pa.i === best[ni]) / R; q.b += (pb.i === best[ni]) / R; } });
      draw(Rp, { width: 380, height: 300, autoFit: false, x: { domain: [-0.3, 6.3], label: 'sample size n', format: fxN, ticks: 7 }, y: { domain: [0, 1.02], label: 'chooses the most efficient model', format: v => num(0)(100 * v) + '%' },
        legend: [{ label: 'AIC', color: C1 }, { label: 'BIC', color: C2 }],
        series: [['a', 'AIC', C1], ['b', 'BIC', C2]].flatMap(([k, l, c]) => [{ type: 'line', data: hit.map((q, i) => [i, q[k]]), color: c, width: 2.4, name: l }, { type: 'points', data: hit.map((q, i) => [i, q[k]]), color: c, r: 4.5, name: l }]),
        tooltip: (q, se) => `n = ${NE[q[0]]}, best: ${mName(M7[best[q[0]]])}<br>${se.name}: ${pc(q[1], 1)}` });
      const sw = NE.findIndex((_, i) => best[i] !== best[0]);
      f.out.innerHTML = `<span>most efficient model: <b>${mName(M7[best[0]])}</b> (n = 50)${sw > 0 ? `, <b>${mName(M7[best[sw]])}</b> (n ≥ ${NE[sw]})` : ''}</span><span>n = 400: AIC <b>${pc(hit[3].a, 0)}</b>, BIC <b>${pc(hit[3].b, 0)}</b></span>`;
      explain(f.calc, null, [
        ['If the true model is not among the candidates (here x₃ is missing, or in reality the model has infinitely many parameters), “finding the true model” is a meaningless aim. Instead we ask which candidate predicts best: this is the efficient model. With independent, normally distributed explanatory variables the expected prediction error of an OLS model with k variables is:', String.raw`E\big[(y_0 - \hat y_0)^2\big] = \sigma_S^2\Big(1 + \frac{1}{n}\Big)\frac{n - 2}{n - k - 2}, \qquad \sigma_S^2 = \sigma^2 + \sum_{j \notin S}\beta_j^2`],
        [`Here σ_S² is the noise increased by the effects left out of the model. For the model x₁ + x₂ the sum of squares of the coefficients of the omitted x₃ and x₄ is ${n3(0.04 + b4 * b4)}, for the model x₁ + x₂ + x₄ only ${n3(0.04)}, but one more parameter has to be estimated. On a small sample the estimation noise is more expensive, on a large sample the omitted effect: this is why the most efficient model changes with n.`, String.raw`n = 50:\ \ ${F(ep[0][3], 4)}\ (x_1 + x_2) \ \text{vs}\ ${F(ep[0][6], 4)}\ (x_1 + x_2 + x_4)`],
        [`AIC looks for the efficient model: asymptotically it chooses the one that minimises the expected prediction error. BIC regards the weak effect of ${n2(b4)} as “not significant” for too long, so on a medium sample it often chooses the smaller, less efficient model (n = 400: ${pc(hit[3].b, 0)}, AIC: ${pc(hit[3].a, 0)}).`, String.raw`\text{AIC: efficient}, \qquad \text{BIC: consistent, but not efficient}`],
        [`Important: the difference between the chosen models is small in prediction error (a few per cent on the left chart). Which criterion is “better” depends on the loss function: if the aim is to identify the true variables, BIC; if it is prediction, AIC. Consistency can be had only by giving up asymptotic efficiency (Yang 2005).`, null],
      ]);
    }
    go();
  }

  // ---------- 6. Legrosszabb eset: minimax kockázat és rossz modellek ----------
  const NB = [50, 100, 200, 300, 400, 500, 600, 800];
  let BADC = null;
  function badCurve() { if (BADC) return BADC; const g = rng(3), R = 200, beta = [1, 0.2, 0.1, 0, 0, 0, 0, 0];
    BADC = NB.map(n => { let a = 0, b = 0; for (let r = 0; r < R; r++) { const D = simXY(n, beta, 0.75, g), M = moments(D.X, D.y); a += (pick(M, M12, 'aic').i < 6) / R; b += (pick(M, M12, 'bic').i < 6) / R; } return [a, b]; }); return BADC; }
  // egy együttható bevétele küszöbbel: z ~ N(t, 1), a becslés z, ha |z| > c, különben 0; kockázat E[(becslés − t)²]
  function riskThr(t, c) { const m = 400, h = 2 * c / m; let inn = 0, pin = 0;
    for (let i = 0; i <= m; i++) { const z = -c + i * h, w = (i === 0 || i === m ? 1 : i % 2 ? 4 : 2) * h / 3, ph = Math.exp(-0.5 * (z - t) ** 2) / Math.sqrt(2 * Math.PI); inn += w * (z - t) ** 2 * ph; pin += w * ph; }
    return 1 - inn + t * t * pin; }
  function vizRisk(root) {
    const f = frame(root, 'The worst case: when does BIC choose a bad model?', 'On the left the simplest model choice: we decide on including a single coefficient. The t-statistic is z ~ N(t, 1), where t = b·√n/σ is the standardised effect. AIC includes the variable if z² > 2, BIC if z² > ln n. The curves show the risk of the estimate (n times the squared error divided by σ²) as a function of t. On the right the GY10i experiment from class (y = x₁ + 0.2·x₂ + 0.1·x₃, 12 models, 200 simulations): in what proportion the criteria choose a model (1–6) that leaves out a true variable.');
    const go = later(() => upd());
    const sN = slider(f.ctr, { label: 'sample size n (log scale)', min: 1.5, max: 6, step: 0.1, value: 2, format: v => n0(10 ** v) }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const n = 10 ** sN.value, cA = Math.sqrt(2), cB = Math.sqrt(Math.log(n)), ts = Array.from({ length: 161 }, (_, i) => i * 0.05);
      const ra = ts.map(t => riskThr(t, cA)), rb = ts.map(t => riskThr(t, cB)), top = Math.max(4, ...rb) * 1.1;
      const mA = Math.max(...ra), mB = Math.max(...rb), tA = ts[ra.indexOf(mA)], tB = ts[rb.indexOf(mB)];
      draw(Lp, { width: 380, height: 300, autoFit: false, x: { domain: [0, 8], label: 'standardised effect t = b√n/σ', format: n0, ticks: 5 }, y: { domain: [0, top], label: 'risk', format: n1 },
        legend: [{ label: 'AIC', color: C1 }, { label: 'BIC', color: C2 }, { label: 'always includes', color: C3 }, { label: 'never', color: MUTED }],
        series: [{ type: 'line', data: ts.filter(t => t * t <= top).map(t => [t, t * t]), color: MUTED, width: 1.6, name: 'never includes it' }, { type: 'hline', value: 1, color: C3, dash: '4 4' },
          { type: 'line', data: ts.map((t, i) => [t, ra[i]]), color: C1, width: 2.6, name: 'AIC' }, { type: 'line', data: ts.map((t, i) => [t, rb[i]]), color: C2, width: 2.6, name: 'BIC' },
          { type: 'points', data: [[tA, mA], [tB, mB]], color: C4, r: 5, name: 'worst case' }],
        tooltip: (q, se) => `t = ${n2(q[0])}<br>${se.name}: ${n2(q[1])}` });
      const bad = badCurve(), fxB = v => (Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 7 ? n0(NB[Math.round(v)]) : '');
      draw(Rp, { width: 380, height: 300, autoFit: false, x: { domain: [-0.3, 7.3], label: 'sample size n (b = 0.1)', format: fxB, ticks: 8 }, y: { domain: [0, 1.02], label: 'model leaving out a true variable', format: v => num(0)(100 * v) + '%' },
        legend: [{ label: 'AIC', color: C1 }, { label: 'BIC', color: C2 }],
        series: [[0, 'AIC', C1], [1, 'BIC', C2]].flatMap(([k, l, c]) => [{ type: 'line', data: bad.map((q, i) => [i, q[k]]), color: c, width: 2.4, name: l }, { type: 'points', data: bad.map((q, i) => [i, q[k]]), color: c, r: 4.5, name: l }]),
        tooltip: (q, se) => `n = ${NB[q[0]]}<br>${se.name}: ${pc(q[1], 0)}` });
      f.out.innerHTML = `<span>n = <b>${n0(n)}</b></span><span>worst case: AIC <b>${n2(mA)}</b> (t = ${n1(tA)}), BIC <b>${n2(mB)}</b> (t = ${n1(tB)})</span><span>t = 0: AIC <b>${n2(ra[0])}</b>, BIC <b>${n2(rb[0])}</b></span>`;
      explain(f.calc, null, [
        ['We decide on including one coefficient. The standardised value (t-statistic) of the estimated coefficient is z, which has a normal distribution with expected value t. The likelihood ratio statistic of a superfluous variable is roughly z², so AIC includes it if z² > 2, BIC if z² > ln n. The risk is the expected squared error of the estimate of the coefficient (standardised):', String.raw`R(t) = E\Big[\big(z\cdot 1\{|z| \gt c\} - t\big)^2\Big], \qquad c_{\text{AIC}} = \sqrt 2,\quad c_{\text{BIC}} = \sqrt{\ln n} = ${F(cB, 3)}`],
        [`If the effect is zero (t = 0), the risk of BIC is smaller (${n2(rb[0])} against ${n2(ra[0])} for AIC): it includes a superfluous variable less often. If the effect is large, both include it, and the risk is 1 (as if we always included it). If we never included it, the risk would be t².`, String.raw`R(0) = E\big[z^2\,1\{|z| \gt c\}\big]: \quad R_{\text{AIC}}(0) = ${F(ra[0], 3)},\ \ R_{\text{BIC}}(0) = ${F(rb[0], 3)}`],
        [`In the range in between the risk of BIC jumps: the effect is large enough for leaving it out to be costly (t²), but the z-statistic often stays below the threshold √ln n. The worst case of BIC is ${n2(mB)} (t ≈ ${n1(tB)}), that of AIC ${n2(mA)}. Increase n: the worst case of AIC does not change, that of BIC grows with ln n without limit. This is what it means that AIC does not choose a “very bad model” on a finite sample either, but BIC does (minimax property).`, String.raw`\max_t R_{\text{BIC}}(t) = ${F(mB, 2)} \ \gt\ \max_t R_{\text{AIC}}(t) = ${F(mA, 2)}`],
        [`The same on the original b scale: the worst case of BIC is b ≈ ${n1(tB)}·σ/√n, that is, for effects which get smaller as n grows but are always just around the threshold. This is why the slide from class says that the worst-case risk of BIC decreases more slowly, roughly at the rate \\((n\\ln n)^{-1/2}\\), and that of AIC at the rate \\(n^{-1}\\). (In this example with one coefficient the exact worst-case order for BIC is (ln n)/n, which is also slower than that of AIC.)`, null],
        [`In the experiment from class (right side, b = 0.1) BIC leaves out a true variable in ${pc(bad[7][1], 0)} of the cases even at n = 800, AIC only in ${pc(bad[7][0], 0)}. (The code from class counted models 1–5 as wrong; here model 6, x₁ + x₃, belongs here too, because x₂ is left out of it.)`, null],
      ]);
    }
    upd();
  }

  const DEALS = {
    split: { w: 940, h: 330, aria: 'Splitting the data into training, validation and test sample', minScale: 0.6,
      nodes: { A: party(120, 165, 'Whole sample', 'n observations', 'bank', 180),
        TR: party(430, 55, 'Training sample', '≈ 64%', 'me', 180), VA: party(430, 165, 'Validation sample', '≈ 16%', 'mkt', 180), TE: party(430, 275, 'Test sample', '≈ 20%', 'cp', 180),
        P: party(780, 55, 'Estimating parameters', 'β in every candidate model', 'me', 230), S: party(780, 165, 'Choosing a model', 'smallest validation error', 'mkt', 230), E: party(780, 275, 'Final evaluation', 'once, at the end', 'cp', 230) },
      edges: [{ from: 'A', to: 'TR', label: 'random split', color: 'c1' }, { from: 'A', to: 'VA', color: 'c1' }, { from: 'A', to: 'TE', color: 'c1' },
        { from: 'TR', to: 'P', label: 'fitting', color: 'c1' }, { from: 'VA', to: 'S', label: 'comparison', color: 'c4' }, { from: 'TE', to: 'E', label: 'independent measurement', color: 'c2' }],
      caption: 'The data split of the direct way (the usual proportions from class, 64–16–20%). On the training sample we estimate the candidate models, on the validation sample we choose among them, and on the test sample, which the model has never seen, we measure the true error of the chosen model. Information criteria use both the training and the validation part for estimation instead, and replace the validation with the penalty term.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Econometrics · Chapter 7</p>
  <h1>Information criteria: AIC, BIC and model choice</h1>
  <p class="hero-lead">Which of many candidate models should we choose if on the training sample the most complicated one always fits best? Information criteria penalise the fit with the number of parameters. The chapter shows where the penalty comes from, why BIC is consistent and why AIC is efficient, what the minimax property means, and how to decide between them on the basis of our aims. All the simulation experiments from class can be found in it.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\text{AIC} = 2k - 2\ln\hat L} \qquad \htmlClass{c-prem}{\text{BIC} = k\ln n - 2\ln\hat L}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>a penalty of 2 per parameter: it optimises for prediction (efficient)</span><span><i class="c-prem-bg"></i>a penalty of ln n per parameter: it looks for the true model (consistent)</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-problema"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="16" width="62" height="32" rx="4" fill="var(--hero-accent)" opacity=".7"/><rect x="74" y="16" width="18" height="32" rx="4" fill="currentColor" opacity=".45"/><rect x="96" y="16" width="16" height="32" rx="4" fill="currentColor" opacity=".25"/></svg><b>1. The problem</b><span>three ways</span></a></li>
    <li><a href="#c-buntetes"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 12 C 30 40, 60 52, 110 56" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M10 30 C 30 44, 50 46, 60 44 S 90 30, 110 22" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>2. Where does 2k come from?</b><span>the optimism of the training error</span></a></li>
    <li><a href="#c-konzisztencia"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 C 40 50, 60 14, 110 10" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 50 C 40 30, 60 22, 110 22" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/></svg><b>3. Consistency</b><span>BIC: the true model</span></a></li>
    <li><a href="#c-hatekonysag"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/><circle cx="60" cy="32" r="8" fill="var(--hero-accent)"/></svg><b>4. Efficiency</b><span>AIC: the best prediction</span></a></li>
    <li><a href="#c-minimax"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 46 C 30 46, 40 14, 60 14 S 90 40, 110 40" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 40 C 40 36, 60 30, 110 40" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/></svg><b>5. Worst case</b><span>minimax risk</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-problema">The problem</a><a href="#c-buntetes">Where does 2k come from?</a><a href="#c-rejtett">Hidden α</a><a href="#c-konzisztencia">Consistency</a><a href="#c-hatekonysag">Efficiency</a><a href="#c-minimax">Minimax</a><a href="#c-valasztas">Which one?</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. Overfitting, cross-validation and the lasso are in detail in the <a href="#/oko/lasso">Regularisation</a> chapter; the choice of the lag order of the VAR in the <a href="#/oko/granger">Granger causality</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Likelihood</b><i>L(θ)</i><p>The probability (in the continuous case the density) with which the model with the parameters θ generates exactly the observed data. The maximum likelihood estimate chooses the θ for which this is the largest; its value is denoted by $\hat L$. For convenience we work with its logarithm, the log-likelihood ($\ln\hat L$).</p></div>
  <div><b>Log-likelihood in linear regression</b><i>normal errors</i><p>If the errors are normal, the maximised log-likelihood depends only on the sum of squared errors: $\ln\hat L = -\frac{n}{2}(\ln 2\pi + \ln(\text{RSS}/n) + 1)$. A smaller RSS means a larger log-likelihood, so the log-likelihood term of AIC and BIC measures the fit.</p></div>
  <div><b>Number of parameters</b><i>k or K</i><p>The number of estimated parameters. The AIC() and BIC() functions of R count the intercept and the variance of the error too, so for a regression with k explanatory variables K = k + 2. In comparing models only the difference matters, so this convention does not change the decision.</p></div>
  <div><b>In-sample and out-of-sample error</b><i>old data, new data</i><p>The in-sample (training) error is measured on the data on which we estimated the model; the out-of-sample one on new data. The two differ: the in-sample error is too optimistic, because the estimate adjusts to the noise too. The aim of model choice is to minimise the out-of-sample error or to find the true model.</p></div>
  <div><b>Overfitting and underfitting</b><i>too complicated, too simple</i><p>Overfitting: the model is more complicated than necessary, it learns the noise too, so it performs badly on new data. Underfitting: a true effect is left out, and the model is biased. A good criterion balances between the two (bias–variance trade-off).</p></div>
  <div><b>Candidate models</b><i>candidate set</i><p>The models out of which we choose (in class 12 combinations of variables given in advance). Whether the true model is among them is decisive: if it is, the question “did we find it” makes sense; if it is not, we can only look for the best approximation.</p></div>
  <div><b>Kullback–Leibler divergence</b><i>KL divergence</i><p>The “distance” of two distributions: how much information is lost if we use the distribution of the model instead of the true one. AIC is an (approximately) unbiased estimate of the expected KL divergence (the out-of-sample log-likelihood), up to a constant that is the same for every model, which is why it is an “information” criterion.</p></div>
  <div><b>Consistency</b><i>in model choice</i><p>A criterion is consistent if the probability of choosing the true model tends to 1 as n → ∞ (provided that the true model is among the candidates and is finite-dimensional). BIC and Hannan–Quinn are like this, AIC is not.</p></div>
  <div><b>Efficiency</b><i>asymptotic efficiency</i><p>A criterion is efficient if the average out-of-sample squared error of the chosen model agrees asymptotically with the smallest achievable among the candidates. This is important if the true model is not among the candidates. AIC is like this, BIC is not.</p></div>
  <div><b>Minimax property</b><i>worst case</i><p>The risk (expected loss) depends on the true parameters. A minimax procedure minimises the worst-case risk. On a finite sample AIC is of this nature: it does not choose a “very bad” model; the worst case of BIC can be larger.</p></div>
  <div><b>Validation approach</b><i>direct way</i><p>We put a part of the sample aside, estimate the models on the rest, and choose by the error measured on the part put aside. It measures the out-of-sample error directly, but on a small sample it is noisy, and the data put aside are left out of the estimation.</p></div>
  <div><b>Nested models</b><i>one inside the other</i><p>The smaller model is a special case of the larger one (a few coefficients fixed at zero), for example x₁ + x₂ of x₁ + x₂ + x₃. In this case the two models can be compared with the likelihood ratio test too, and the information criterion corresponds to a test with a fixed critical value.</p></div>
</div>

<h3>A little history</h3>
<p>Hirotugu Akaike was working on the automatic choice of the order of time series models in a statistical institute in Tokyo in 1971 when he realised that the maximised log-likelihood overestimates the out-of-sample performance of the model, and that the bias roughly equals the number of parameters. He called the criterion he published in 1973 “An Information Criterion”; today we know it as the Akaike information criterion. At the same time Colin Mallows (1973) gave the related Cp statistic for linear regression.</p>
<p>In 1978 Gideon Schwarz arrived at a different result on a Bayesian path: if we approximate the posterior probability of the models (with the Laplace approximation), the penalty grows with ln n. This is how the Schwarz or Bayesian information criterion (BIC) was born. Hannan and Quinn showed in 1979 that a penalty of 2·ln ln n is enough for consistency. In the 1990s and 2000s Shao (1997), Burnham and Anderson (2002) and Yang (2005) clarified the relationship of the two criteria: Yang proved that no single criterion can be both consistent and minimax-optimal in prediction. In economics AIC and BIC are today basic tools for choosing VAR and ARIMA orders, and in machine learning they are used besides cross-validation for tuning penalised regressions too.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>The training error lies</strong><p>Every new parameter decreases the in-sample error, even if it is useless. Information criteria add an estimated correction to it: a penalty proportional to the number of parameters.</p></div>
  <div class="tile t2"><strong>Two different aims</strong><p>AIC looks for the best prediction (efficient), BIC for the true model (consistent). The two cannot be achieved at once: we pay for consistency with efficiency.</p></div>
  <div class="tile t3"><strong>The penalty is a hidden significance level</strong><p>For nested models AIC is a likelihood ratio test with a level of about 15.7%, and BIC one with a level tending to zero with n. All their asymptotic properties can be understood from this.</p></div>
</div>

<h3>The assumptions of the information criteria, and why they are needed</h3>
<div class="assume">
<p><b>1. We estimate every model on the same data.</b> The value of the log-likelihood depends on the number of observations and on the data themselves. If for one of the models fewer observations remain because of missing values or lags, the criteria cannot be compared. This is why VARselect uses a common sample for every lag order.</p>
<p><b>2. The dependent variable is the same everywhere.</b> The likelihoods of a model estimated for y and for ln y are on different scales, and their AIC cannot be compared directly (only with the Jacobian correction). The same is true for models of the level and of the difference.</p>
<p><b>3. The likelihood is correctly specified (or approximately so).</b> The derivation of AIC assumes that the family of models is close to the true distribution; with serious misspecification the Takeuchi correction (TIC) would be accurate instead of the penalty. The usual normal likelihood can be misleading for fat-tailed financial returns.</p>
<p><b>4. The sample is large enough compared with the number of parameters.</b> The penalty 2k is an asymptotic approximation. If k is not negligible compared with n, AIC chooses a large model too often; in this case the small-sample correction (AICc) is more reliable.</p>
<p><b>5. For the consistency of BIC the true model has to be among the candidates, with finitely many parameters.</b> If reality is more complicated than any of the candidates (in practice this is almost always so), “choosing the true model” cannot be interpreted, and the advantage of BIC is lost.</p>
<p><b>6. The observations are (conditionally) independent.</b> Writing the log-likelihood as a sum assumes this. For time series we use the conditional likelihood (conditioning on the past), which is all right for VAR and ARMA models, but for a regression with autocorrelated errors the criteria can be misleading.</p>
</div>
</section>

<section class="sec" id="c-problema">
<h2><span class="num">1</span>The problem: choosing a model from 32 observations</h2>
<p>The starting problem from class: the true relationship is $y = 1\cdot x_1 + 0.2\,x_2 + 0.2\,x_3 + \varepsilon$, the standard deviation of the noise is 0.75, and we have 32 sample points, but do not know which of x₁…x₈ matters. The task: let us predict for 8 other points. We have three possibilities.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Direct approach: validation</span><p>We split the 32 points into two parts (26 + 6). We estimate every candidate model on the 26 points, measure the prediction error (RMSE) on the other 6 points, and choose the one with the smallest error.</p></div>
  <div class="fcard"><span class="flabel">Indirect approach: AIC, BIC</span><p>We use all 32 points for estimation, correct the in-sample fit of the models (log-likelihood) with the penalty of complexity, and choose the one with the smallest criterion value.</p></div>
  <div class="fcard"><span class="flabel">Lasso</span><p>We fit lasso models with different penalties λ on all 32 points, and choose λ with cross-validation. It does not choose out of models given in advance, but selects variables.</p></div>
</div>
<div class="deal" data-deal="split"></div>
<div class="viz" id="viz-three"></div>
<h3>How do we carry out model choice in practice?</h3>
<ol class="steps">
  <li><span class="who">Analyst</span><b>Fixing the aim.</b> Prediction (out-of-sample error) or the identification of the relevant variables? The first points towards AIC or cross-validation, the second towards BIC.</li>
  <li><span class="who">Analyst</span><b>Putting together the candidate models.</b> On the basis of theory, or systematically (a nested sequence, every subset for a small p, lag orders from 1 to p_max). We estimate every model on the same sample.</li>
  <li><span class="who">R</span><b>Estimation and criteria.</b> <code>m &lt;- lm(y ~ x1 + x2)</code>, then <code>AIC(m)</code> and <code>BIC(m)</code>; for many models <code>sapply(models, AIC)</code> and <code>which.min</code>, as in the GY10 codes from class. For a stepwise search <code>step(m, k = 2)</code> (AIC) or <code>step(m, k = log(n))</code> (BIC); for a VAR <code>vars::VARselect(data, lag.max)</code>.</li>
  <li><span class="who">Analyst</span><b>Checking the choice.</b> How close is the second best model? If the difference is less than 2, the two models are practically equally good (Burnham–Anderson). The residuals have to be checked too (autocorrelation, heteroscedasticity).</li>
  <li><span class="who">Analyst</span><b>Independent evaluation.</b> We measure the error of the chosen model on a test sample that we did not use for the choice; otherwise the reported error is too optimistic.</li>
</ol>
</section>

<section class="sec" id="c-buntetes">
<h2><span class="num">2</span>Where does the penalty come from? The optimism of the training error</h2>
<p>According to the definition from class information criteria “take complexity into account besides the accuracy of the model”: in-sample evaluation, with a penalty on complexity. But why is the penalty exactly 2k? Because this is how much the in-sample log-likelihood (times two) overestimates the true, out-of-sample performance of the model.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">AIC</span>$$\text{AIC} = 2k - 2\ln\hat L$$<p>An approximately unbiased estimate of (−2 times) the expected out-of-sample log-likelihood. A smaller value means a better model.</p></div>
  <div class="fcard"><span class="flabel">BIC</span>$$\text{BIC} = k\ln n - 2\ln\hat L$$<p>The Laplace approximation of (−2 times the logarithm of) the posterior probability of the model with a uniform model prior.</p></div>
  <div class="fcard"><span class="flabel">In regression, with normal errors</span>$$-2\ln\hat L = n\ln\frac{\text{RSS}}{n} + n(1 + \ln 2\pi)$$<p>The constant is the same for every model, so in the comparison only $n\ln(\text{RSS}/n)$ and the penalty matter.</p></div>
  <div class="fcard"><span class="flabel">Small-sample correction and Hannan–Quinn</span>$$\text{AIC}_c = \text{AIC} + \frac{2k(k+1)}{n - k - 1}, \qquad \text{HQ} = 2k\ln\ln n - 2\ln\hat L$$<p>AICc is more accurate on a small sample, and tends to AIC on a large one; HQ is the smallest penalty that is still consistent.</p></div>
</div>
<div class="viz" id="viz-opt"></div>
<details class="derive"><summary>Derivation: a sketch of the reasoning behind AIC and BIC</summary>
<p><b>AIC.</b> Let the true density be g, that of the model f(·|θ). The Kullback–Leibler divergence is $E_g[\ln g(y)] - E_g[\ln f(y|\theta)]$; the first term is the same for every model, so the aim is to maximise the second, the expected log-likelihood. This would have to be measured with the estimated $\hat\theta$, on new data, but we know only the in-sample $\ln\hat L$. With a Taylor expansion it can be shown that the expected value of the difference of the two (if the model is nearly correct) is exactly the number of parameters:</p>
$$E\big[\ln \hat L\big] - E\big[\text{out-of-sample log-likelihood}\big] \approx k \quad\Longrightarrow\quad -2\,E[\text{out-of-sample}] \approx -2\ln\hat L + 2k.$$
<p><b>BIC.</b> In the Bayesian view the probability of the model given the data is proportional to the marginal likelihood, $p(y|M) = \int L(\theta)\pi(\theta)\,d\theta$. With a large n the likelihood is a peak of width $1/\sqrt n$ around $\hat\theta$, so the Laplace approximation of the integral is:</p>
$$\ln p(y|M) = \ln\hat L - \frac{k}{2}\ln n + O(1) \quad\Longrightarrow\quad -2\ln p(y|M) \approx \text{BIC}.$$
<p>The term ln n comes from the fact that only a part of size $n^{-1/2}$ of the “prior volume” of each parameter agrees with the data: the more parameters there are, the larger the “volume” that the model wastes. So the model with the smallest BIC is the model with (approximately) the largest posterior probability.</p>
</div></details>
</section>

<section class="sec" id="c-rejtett">
<h2><span class="num">3</span>The penalty as a hidden significance level</h2>
<p>For nested models the decision of the criterion is equivalent to a likelihood ratio test with a given critical value. This explains why AIC is not consistent, why BIC is, and why every procedure with a “fixed significance level” (including the 5% t-test) behaves similarly to AIC. According to the text from class: “any criterion with a fixed significance level keeps parameters that are in fact zero with non-zero probability, however large the sample.”</p>
<div class="viz" id="viz-pen"></div>
</section>

<section class="sec" id="c-konzisztencia">
<h2><span class="num">4</span>Consistency: BIC finds the true model</h2>
<p>The definitions used in class: a criterion for model choice is <b>consistent</b> if the probability of choosing the true model tends to 1 as n → ∞; <b>efficient</b> if the average out-of-sample squared error of the chosen model agrees asymptotically with the smallest achievable among the candidates; and it has the <b>minimax property</b> if it minimises the largest possible risk of the model choice.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">BIC is consistent if…</span><p>…the true model is among the candidates, and the number of parameters of the true model is finite. Then it chooses the true model as the sample grows.</p></div>
  <div class="fcard"><span class="flabel">AIC is not consistent</span><p>With a probability that does not vanish it does not choose the true model, even if that is among the candidates: because of the fixed penalty of 2 it chooses an unnecessarily large model with a positive chance.</p></div>
  <div class="fcard"><span class="flabel">Why?</span><p>For consistency the penalty has to tend to infinity as n → ∞. The penalty of 2 of AIC does not grow; that of BIC does, so on a large sample it is ever harder to be “statistically significant”.</p></div>
</div>
<div class="viz" id="viz-cons"></div>
</section>

<section class="sec" id="c-hatekonysag">
<h2><span class="num">5</span>Efficiency: if the true model is not among the candidates</h2>
<p>If the true model is infinite-dimensional or is not among the candidates, consistency cannot be interpreted: there is nothing to “find”. In this case the aim is to minimise some loss function, for example the squared error of the prediction. The summary from class: if the number of parameters of the true model is infinite, or the true model is not among the candidates, AIC is asymptotically efficient in the squared error of estimation and prediction, BIC is not. This is why in the experiment from class x₃ “cannot be observed”: the candidates are all incomplete.</p>
<div class="viz" id="viz-eff"></div>
</section>

<section class="sec" id="c-minimax">
<h2><span class="num">6</span>The worst case: minimax risk and rate of convergence</h2>
<p>If the true model has a fixed, finite number of parameters but n is finite, the worst-case risk of BIC can be larger than that of AIC. Although AIC is not consistent, on a finite sample it does not choose a really bad model; BIC does. The slides from class compare the rate of convergence too: the risk decreases at the rate $O(n^{-1})$ for AIC, and in the worst case only at the rate $O((n\ln n)^{-1/2})$ for BIC. The latter is slower: the risk of BIC improves slowly at the worst parameter values.</p>
<div class="viz" id="viz-risk"></div>
</section>

<section class="sec" id="c-valasztas">
<h2><span class="num">7</span>Which one should I choose? The loss function decides</h2>
<p>The conclusion from class: the models and the criteria perform better or worse depending on the loss function chosen (out-of-sample MSE or identifying the true model). Neither AIC nor BIC minimises every loss function; first it has to be clarified what the aim is, and the criterion chosen for that. Consistency can be had only at the price of asymptotic efficiency.</p>
<table class="t">
  <thead><tr><th>Criterion</th><th>Penalty per parameter</th><th>Consistent</th><th>Efficient</th><th>When we use it</th></tr></thead>
  <tbody>
    <tr><td>AIC</td><td>2</td><td>no</td><td>igen</td><td>prediction, the true model is probably not among the candidates</td></tr>
    <tr><td>AICc</td><td>2 + small-sample correction</td><td>no</td><td>igen</td><td>small sample, many parameters (k/n &gt; about 1/40)</td></tr>
    <tr><td>BIC</td><td>ln n</td><td>igen</td><td>no</td><td>identifying the relevant variables, the true order; sparse models</td></tr>
    <tr><td>Hannan–Quinn</td><td>2·ln ln n</td><td>igen</td><td>no</td><td>choosing a VAR or ARMA order (intermediate penalty)</td></tr>
    <tr><td>Cross-validation</td><td>no formula, direct measurement</td><td>leave-one-out: no</td><td>yes (asymptotically equivalent to AIC)</td><td>any model, methods not based on likelihood (lasso, trees)</td></tr>
    <tr><td>Validation sample</td><td>no formula</td><td>no</td><td>approximately</td><td>large data, many models; noisy on a small sample</td></tr>
  </tbody>
</table>
<div class="tiles">
  <div class="tile t1"><strong>Financial prediction</strong><p>For predicting returns, volatility or risk AIC (or cross-validation) is the natural choice: the aim is the smallest out-of-sample error, and reality is not a finite VAR anyway.</p></div>
  <div class="tile t2"><strong>Networks, sparse structure</strong><p>For a Granger network or variable selection, where the aim is to identify the non-zero relationships, BIC (for example for choosing the λ of the lasso) gives fewer false edges.</p></div>
  <div class="tile t3"><strong>Lasso and information criteria</strong><p>The degrees of freedom of the lasso is the number of non-zero coefficients, so AIC and BIC can be used for tuning λ too. On a time series this is often better than random cross-validation, which would “leak” information from the future.</p></div>
</div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">8</span>Common mistakes</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Comparing models estimated on different samples</span><p>With a different n because of lags or missing data the AIC values cannot be compared. Every candidate has to be estimated on the same set of observations.</p></div>
  <div class="fcard"><span class="flabel">Comparing the AIC of models for y and for ln y</span><p>The dependent variable is different, and so is the scale of the likelihood. For a transformed dependent variable a correction is needed, or the out-of-sample errors have to be compared.</p></div>
  <div class="fcard"><span class="flabel">Interpreting the absolute value of AIC</span><p>Only the differences of AIC mean anything. An “AIC of −250” in itself is neither good nor bad.</p></div>
  <div class="fcard"><span class="flabel">Reporting the error of the chosen model on the training sample</span><p>The choice itself is a fit too: the in-sample error of the winning model is optimistic twice over. An independent test sample or nested cross-validation is needed.</p></div>
  <div class="fcard"><span class="flabel">“BIC is always better, because it is consistent”</span><p>Consistency is worth something only if the true model is among the candidates. For prediction and with a complicated reality BIC regularly chooses too small a model.</p></div>
  <div class="fcard"><span class="flabel">Naive inference after selection</span><p>The usual standard errors and p-values of the coefficients of the model chosen by the criterion are too optimistic, because the choice was based on the data (post-selection inference; see the <a href="#/oko/lasso">Regularisation</a> and the <a href="#/oko/phacking">p-hacking</a> chapters).</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">9</span>Practice</h2>
<div class="quiz">
<details><summary>Write down the formulas of AIC and BIC, and explain their terms!</summary>
<div class="ans">$\text{AIC} = 2k - 2\ln\hat L$, $\text{BIC} = k\ln n - 2\ln\hat L$, where k is the number of estimated parameters, n the sample size and $\hat L$ the maximised likelihood. The first term is the penalty of complexity, the second the fit (a smaller value is better). BIC penalises with ln n per parameter, which is larger than 2 for n ≥ 8, so it chooses a smaller model.</div></details>
<details><summary>What are the direct and the indirect approach in model choice?</summary>
<div class="ans">Direct: we split the sample into a training and a validation part, estimate the models on the training part, and choose on the basis of the prediction error (RMSE) measured on the validation part. Indirect: we estimate every model on the whole sample, and correct the in-sample fit with a penalty on complexity (AIC, BIC). The lasso, as a third way, chooses λ with cross-validation.</div></details>
<details><summary>What do consistency, efficiency and the minimax property mean?</summary>
<div class="ans">Consistent: the probability of choosing the true model tends to 1 as n → ∞. Efficient: the average out-of-sample squared error of the chosen model is asymptotically the smallest achievable among the candidates. Minimax: it minimises the largest possible risk of the model choice.</div></details>
<details><summary>Why is AIC not consistent, and why is BIC?</summary>
<div class="ans">For consistency the penalty has to tend to infinity with n. The penalty of AIC is a fixed 2 per parameter, which corresponds to a likelihood ratio test with a fixed significance level (of about 15.7%): it keeps superfluous parameters with a positive chance whatever n is. The ln n penalty of BIC grows, the hidden significance level tends to zero, while the LR statistic of true effects grows in proportion to n, so it includes those sooner or later. Condition: the true model is among the candidates, and has finitely many parameters.</div></details>
<details><summary>When is AIC better than BIC?</summary>
<div class="ans">If the true model is not among the candidates or is infinite-dimensional, and the aim is prediction: then AIC is asymptotically efficient, BIC is not. On a finite sample the worst-case risk of AIC is smaller too (minimax): it does not choose a very bad model, while BIC often leaves out effects of medium strength.</div></details>
<details><summary>In the experiment from class (y = x₁ + 0.2x₂ + 0.2x₃, 12 models) what does the proportion of choosing the true model show as a function of the sample size?</summary>
<div class="ans">The proportion of BIC tends to 1 (around n = 400 it is already about 99%), that of AIC stagnates at about 70–73%, because in the remaining cases it chooses an unnecessarily large model (8–12). On a small sample (n = 50) both often err, BIC rather by underfitting, AIC rather by overfitting.</div></details>
<details><summary>Why is the error of the training sample optimistic, and how large is the bias in linear regression?</summary>
<div class="ans">Because the estimate adjusts to the noise of the sample too. The expected training MSE is σ²(n − k − 1)/n, the expected out-of-sample MSE about σ²(1 + (k + 1)/n); the difference is about 2(k + 1)σ²/n. This correction is added by Mallows's Cp, and on the log-likelihood scale by the 2k term of AIC.</div></details>
</div>
</section>
`;

  KT.topics['oko/ic'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        aic: ['AIC (Akaike information criterion)', '2k − 2 ln L (L is the maximised likelihood). An estimate of (−2 times) the expected out-of-sample log-likelihood; we choose the model with the smallest value. Efficient, but not consistent.'],
        aicc: ['AICc (small-sample AIC)', 'AIC + 2k(k + 1)/(n − k − 1): more accurate on a small sample with many parameters; for a large n it tends to AIC.'],
        bic: ['BIC (Schwarz criterion)', 'k·ln n − 2 ln L: an approximation of (−2 times the logarithm of) the posterior probability of the model. Consistent if the true model is among the candidates.'],
        hq: ['HQ (Hannan–Quinn)', '2k·ln ln n − 2 ln L: the smallest penalty that is still consistent.'],
        cp: ['Cp (Mallows)', 'RSS/n + 2(k + 1)σ²/n: an unbiased estimate of the out-of-sample MSE in linear regression; a relative of AIC.'],
        lnL: ['ln L (maximised log-likelihood)', 'The value of the log-likelihood at the maximum likelihood estimate; in a regression with normal errors −(n/2)(ln 2π + ln(RSS/n) + 1).'],
        L: ['L (maximised likelihood)', 'The probability (density) of the data with the estimated parameters.'],
        k: ['k (number of parameters, or of variables)', 'In the formula of AIC and BIC the number of estimated parameters; on the charts the number of explanatory variables (with the intercept and σ K = k + 2 parameters, as R counts them).'],
        K: ['K (number of parameters, R convention)', 'K = k + 2: k slopes, the intercept and the variance of the error.'],
        n: ['n (sample size)', 'The number of observations used for the estimation.'],
        d: ['d (difference of parameters)', 'The difference of the number of parameters of two nested models; the degrees of freedom of the χ² distribution.'],
        rss: ['RSS', 'Residual sum of squares: the sum of the squared residuals.'],
        mse: ['MSE', 'Mean squared error: the average of the squares of the prediction errors.'],
        rmse: ['RMSE', 'The square root of the MSE, in the unit of measurement of y.'],
        sigma: ['σ² (noise variance)', 'The variance of the error term ε: the unavoidable error of the prediction.'],
        sigS: ['σ_S² (noise increased by the omitted effects)', 'σ² plus the sum of squares of the coefficients of the variables left out of the model (with independent x of unit standard deviation).'],
        sighat: ['estimated σ²', 'The estimate of the noise variance, for example from the residuals of the largest model.'],
        beta: ['βⱼ (true coefficient)', 'The true effect of variable j; β₀ is the intercept.'],
        bhat: ['estimated coefficient', 'The OLS estimate; it is 0 for the variables left out of the model.'],
        b3: ['b, b₃, b₄ (simulated effect)', 'The coefficient that can be set in the simulations: the true effect of x₃ and of x₄.'],
        x: ['xⱼ (explanatory variable)', 'In the example from class x₁…x₈ are independent standard normal variables, of which only x₁, x₂, x₃ (and x₄) affect y.'],
        y: ['y (dependent variable)', 'The variable to be predicted; y₀ is a new observation.'],
        eps: ['ε (error term)', 'Normally distributed noise with standard deviation σ.'],
        chi: ['χ² (chi-squared distribution)', 'Chi-squared distribution with d degrees of freedom: the distribution of the LR statistic of nested models if the restricted model is true.'],
        LR: ['LR (likelihood ratio statistic)', '2(ln L_unrestricted − ln L_restricted): how much the unrestricted model improves the log-likelihood.'],
        alpha: ['α (hidden significance level)', 'The probability that the criterion keeps a superfluous parameter if the restricted model is the true one.'],
        S: ['Sⱼ (partial sum)', 'The sum of the LR increments, with a χ²(1) distribution, brought by the first j superfluous variables.'],
        M: ['M (model)', 'M₀ is the true model, M with a hat the one chosen by the criterion; p(y|M) is the marginal likelihood of the model.'],
        theta: ['θ (parameter vector)', 'The parameters of the model; their estimate is the maximum likelihood estimate.'],
        thetahat: ['estimate of θ', 'The maximum likelihood estimate.'],
        prior: ['π(θ) (prior)', 'The prior distribution of the parameters in the Bayesian derivation.'],
        R: ['R (risk)', 'The expected loss, here n times the extra prediction error divided by σ²; it depends on the true b.'],
      },
      symbols: [
        [String.raw`\\text\{AIC\}(?:_c|_\{[^{}]*\}|_\{\\text\{[^{}]*\}\})?`, 'aic'], [String.raw`\\text\{BIC\}(?:_\{[^{}]*\})?`, 'bic'], [String.raw`\\text\{HQ\}`, 'hq'], [String.raw`C_p`, 'cp'],
        [String.raw`\\ln\s*\\hat L(?:_\{[^{}]*\})?`, 'lnL'], [String.raw`\\hat L`, 'L'], [String.raw`\\text\{RSS\}`, 'rss'], [String.raw`\\text\{MSE\}(?:_\{[^{}]*\})?`, 'mse'], [String.raw`\\text\{RMSE\}(?:_\{[^{}]*\})?`, 'rmse'],
        [String.raw`\\sigma_S\^2`, 'sigS'], [String.raw`\\hat\\sigma\^2`, 'sighat'], [String.raw`\\sigma(?![A-Za-z])`, 'sigma'],
        [String.raw`\\hat\\beta(?:_[0j])?`, 'bhat'], [String.raw`\\beta(?![A-Za-z])(?:_[0j])?`, 'beta'], [String.raw`(?<![A-Za-z\\])b_[34]|(?<![A-Za-z\\{_^])b(?![A-Za-z_{])`, 'b3'],
        [String.raw`(?<![A-Za-z\\])x_[0-9j]`, 'x'], [String.raw`\\hat y_[0i]|(?<![A-Za-z\\])y_[0i]`, 'y'], [String.raw`\\varepsilon`, 'eps'],
        [String.raw`\\chi\^2(?:_\{[^{}]*\}|_[0-9d])?`, 'chi'], [String.raw`(?<![A-Za-z\\])LR`, 'LR'], [String.raw`\\alpha(?![A-Za-z])(?:_\{\\text\{[^{}]*\}\})?`, 'alpha'], [String.raw`(?<![A-Za-z\\])S_j`, 'S'],
        [String.raw`\\hat M|M_0`, 'M'], [String.raw`\\hat\\theta`, 'thetahat'], [String.raw`\\theta(?![A-Za-z])`, 'theta'], [String.raw`\\pi\(\\theta\)`, 'prior'], [String.raw`R_\{\\text\{[^{}]*\}\}`, 'R'],
        [String.raw`(?<![A-Za-z\\{_^])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_^])k(?![A-Za-z_])`, 'k'], [String.raw`(?<![A-Za-z\\{_^])n(?![A-Za-z_{])`, 'n'], [String.raw`(?<![A-Za-z\\{_^])d(?![A-Za-z_])`, 'd'],
      ],
      terms: [
        ['information criteri', 'Information criterion', 'A measure for model choice: the fit (log-likelihood) corrected with a penalty on complexity. We choose the model with the smallest value.'],
        ['log-likelihood', 'Log-likelihood', 'The logarithm of the likelihood; for independent observations the sum of the log densities of the individual observations.'],
        ['overfitting', 'Overfitting', 'The model is more complicated than necessary: it performs well on the training sample and badly on new data.'],
        ['underfitting', 'Underfitting', 'A true effect is left out of the model, so the model is biased.'],
        ['consistent', 'Consistent model choice', 'The probability of choosing the true model tends to 1 as n → ∞.'],
        ['consistency', 'Consistent model choice', 'The probability of choosing the true model tends to 1 as n → ∞.'],
        ['efficient', 'Efficient model choice', 'The average out-of-sample squared error of the chosen model is asymptotically the smallest achievable among the candidates.'],
        ['minimax', 'Minimax property', 'The procedure minimises the worst-case risk.'],
        ['Kullback–Leibler', 'Kullback–Leibler divergence', 'An information “distance” between two distributions: E_g[ln g − ln f].'],
        ['nested', 'Nested models', 'The smaller model is a special case of the larger one (a few coefficients fixed at zero).'],
        ['likelihood ratio', 'Likelihood ratio test', 'Comparing 2(ln L_u − ln L_r) with the χ²(d) distribution.'],
        ['validation sample', 'Validation sample', 'The part put aside for model choice.'],
        ['training sample', 'Training sample', 'The part used for estimating the parameters.'],
        ['test sample', 'Test sample', 'The part put aside for the final, one-off evaluation, which we do not use for the choice.'],
        ['cross-validat', 'Cross-validation', 'Dividing the sample into K parts; we use every part once for validation, and average the errors.'],
        ['Laplace approximation', 'Laplace approximation', 'Approximating the integral of a function with a sharp peak by a second-order expansion around the peak; the tool of the derivation of BIC.'],
        ['marginal likelihood', 'Marginal likelihood', 'p(y|M) = ∫ L(θ) π(θ) dθ: the evidence for the model in Bayesian model choice.'],
        ['oracle', 'Oracle', 'A theoretical benchmark which knows the true parameters, and always chooses the model that is best in expectation.'],
        ['Lasso', 'Lasso', 'Sum of squared errors + λΣ|βⱼ|: it shrinks and selects variables (Tibshirani 1996).'],
        ['Monte Carlo', 'Monte Carlo simulation', 'Examining the properties of a procedure on many samples generated from a known model.'],
        ['heteroscedasticit', 'Heteroscedasticity', 'The variance of the error term is not constant.'],
        ['post-selection', 'Post-selection inference', 'The usual standard errors of the chosen model are too optimistic, because the choice was made on the same data.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizThree(c.querySelector('#viz-three')); vizOpt(c.querySelector('#viz-opt')); vizPen(c.querySelector('#viz-pen'));
      vizCons(c.querySelector('#viz-cons')); vizEff(c.querySelector('#viz-eff')); vizRisk(c.querySelector('#viz-risk'));
      wireJumps(c);
    },
  };
})();
