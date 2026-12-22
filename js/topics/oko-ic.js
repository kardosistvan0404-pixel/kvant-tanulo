/* Pénzügyi ökonometria · 7. fejezet: Információs kritériumok. Validáció kontra AIC/BIC, a tanuló hiba optimizmusa,
   a büntetés mint rejtett szignifikanciaszint, konzisztencia, hatékonyság és minimax kockázat (az órai szimulációs kísérletek alapján).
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
    const f = frame(root, 'Három út a modellválasztáshoz: validáció, információs kritérium, Lasso', 'Az órai probléma: y = 1·x₁ + 0,2·x₂ + 0,2·x₃ + ε, ε szórása σ, 32 megfigyelés, megfigyelt változók x₁…x₈. A 12 jelölt modell közül választunk. Validáció: becslés az első 32 − v ponton, értékelés a maradék v-n. Információs kritérium: becslés mind a 32 ponton, AIC és BIC. Lasso: 5-szörös keresztvalidáció mind a 32 ponton. A „valódi hiba” a 32 pontos becslés várható hibája új adaton (szimulációban ismerjük).');
    const go = later(() => upd());
    const sS = slider(f.ctr, { label: 'minta sorszáma', min: 1, max: 40, step: 1, value: 3, format: n0 }, () => go());
    const sV = slider(f.ctr, { label: 'validációs pontok száma v', min: 4, max: 12, step: 1, value: 6, format: n0 }, () => go());
    const sG = slider(f.ctr, { label: 'zaj szórása σ', min: 0.25, max: 1.5, step: 0.05, value: 0.75, format: n2 }, () => go());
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
      draw(Lp, { width: 380, height: 300, autoFit: false, x: { domain: [0.5, 8.5], label: 'változók száma k', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 8 }, y: { domain: [Math.max(0, lo - pad), hi + pad], label: 'RMSE', format: n2 },
        legend: [{ label: 'tanuló minta', color: C2 }, { label: `validáció (${v} pont)`, color: C4 }, { label: 'valódi hiba', color: C1 }],
        series: [['tr', C2, 'tanuló RMSE'], ['val', C4, 'validációs RMSE'], ['tru', C1, 'valódi RMSE']].flatMap(([k, c, nm]) => [{ type: 'line', data: nest(k), color: c, width: 1.6, opacity: 0.6, name: nm },
          { type: 'points', data: rows.map(r => [jit[r.i], r[k], r.i]), color: c, r: 4, name: nm }]).concat([{ type: 'points', data: [[jit[iV], rows[iV].val, iV]], color: C4, r: 8, ring: false, opacity: 0.45, name: 'validáció választása' }]),
        tooltip: (q, se) => `${q[2] + 1}. modell: ${mName(M12[q[2]])}<br>${se.name}: ${n3(q[1])}` });
      const ic = rows.flatMap(r => [r.aic, r.bic]), lo2 = Math.min(...ic), hi2 = Math.max(...ic), pad2 = (hi2 - lo2) * 0.08 + 0.5;
      draw(Rp, { width: 380, height: 300, autoFit: false, x: { domain: [0.5, 8.5], label: 'változók száma k', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 8 }, y: { domain: [lo2 - pad2, hi2 + pad2], label: 'kritérium értéke', format: n0 },
        legend: [{ label: 'AIC', color: C1 }, { label: 'BIC', color: C2 }],
        series: [['aic', C1, 'AIC'], ['bic', C2, 'BIC']].flatMap(([k, c, nm]) => [{ type: 'line', data: nest(k), color: c, width: 1.6, opacity: 0.6, name: nm }, { type: 'points', data: rows.map(r => [jit[r.i], r[k], r.i]), color: c, r: 4, name: nm }])
          .concat([{ type: 'points', data: [[jit[iA], rows[iA].aic, iA]], color: C1, r: 8, ring: false, opacity: 0.45, name: 'AIC választása' }, { type: 'points', data: [[jit[iB], rows[iB].bic, iB]], color: C2, r: 8, ring: false, opacity: 0.45, name: 'BIC választása' }]),
        tooltip: (q, se) => `${q[2] + 1}. modell: ${mName(M12[q[2]])}<br>${se.name}: ${n2(q[1])}` });
      const who = i => [i === iV ? 'validáció' : '', i === iA ? 'AIC' : '', i === iB ? 'BIC' : '', i === iT ? '<b>legjobb</b>' : ''].filter(Boolean).join(', ');
      tb.innerHTML = `<div style="font-size:13px;color:var(--text-secondary);margin:10px 0 6px">A 12 jelölt modell (az órai sorrendben). A valódi modell a 7. (x₁ + x₂ + x₃).</div><table class="t"><thead><tr><th>#</th><th>változók</th><th>tanuló RMSE</th><th>validációs RMSE</th><th>AIC</th><th>BIC</th><th>valódi RMSE</th><th>ki választja</th></tr></thead><tbody>`
        + rows.map(r => `<tr${r.i === 6 ? ' style="background:color-mix(in srgb, var(--series-1) 10%, transparent)"' : ''}><td>${r.i + 1}</td><td>${mName(r.idx)}</td><td>${n3(r.tr)}</td><td>${n3(r.val)}</td><td>${n2(r.aic)}</td><td>${n2(r.bic)}</td><td>${n3(r.tru)}</td><td>${who(r.i)}</td></tr>`).join('') + '</tbody></table>';
      const lassoTxt = lsel.length ? lsel.map(j => 'x' + '₀₁₂₃₄₅₆₇₈₉'[j + 1]).join(', ') : 'egyik sem';
      f.out.innerHTML = `<span>validáció: <b>${iV + 1}. modell</b></span><span>AIC: <b>${iA + 1}.</b></span><span>BIC: <b>${iB + 1}.</b></span><span>Lasso (CV): <b>${lassoTxt}</b></span><span>valójában legjobb: <b>${iT + 1}.</b></span>`;
      const cA = crit(fitIdx(Mall, M12[iA]).rss, n, M12[iA].length);
      explain(f.calc, null, [
        [`Direkt út: a modelleket ${n - v} ponton becsüljük, és a félretett ${v} ponton mért RMSE alapján választunk. A tanuló RMSE a változók számával mindig csökken (több változó mindig jobban illeszkedik), ezért arra nem lehet választani. A validációs RMSE ${v} pontból nagyon zajos: próbálj ki több mintát, és figyeld, mennyit ugrál a választás.`, String.raw`\text{RMSE}_{\text{val}} = \sqrt{\frac{1}{${v}}\sum_{i \in \text{val}} \big(y_i - \hat y_i\big)^2} = ${F(rows[iV].val, 3)} \quad (${iV + 1}.\ \text{modell})`],
        [`Indirekt út: minden modellt mind a 32 ponton becsülünk, és az illeszkedést (log-likelihood) a paraméterek számával büntetjük. Normális hibánál a maximalizált log-likelihood a hibanégyzetösszegből számolható; az R konvenciója szerint a paraméterek száma K = k + 2 (konstans, k meredekség és a hiba varianciája). A ${iA + 1}. modellre:`, String.raw`\ln \hat L = -\frac{n}{2}\Big(\ln 2\pi + \ln\frac{\text{RSS}}{n} + 1\Big) = ${F(cA.lnL, 2)}, \qquad \text{AIC} = 2K - 2\ln\hat L = 2\cdot ${cA.K} + ${F(-2 * cA.lnL, 2)} = ${F(cA.aic, 2)}`],
        [`A BIC ugyanezt a log-likelihoodot ln n = ln 32 = ${n2(Math.log(32))} szorzóval bünteti paraméterenként, a 2 helyett, ezért legfeljebb akkora modellt választ, mint az AIC (ebben a mintában: BIC ${iB + 1}. modell, AIC ${iA + 1}. modell${M12[iB].length < M12[iA].length ? ', vagyis kisebbet' : M12[iB].length === M12[iA].length && iA !== iB ? ', ugyanannyi változóval' : ', vagyis ugyanazt'}).`, String.raw`\text{BIC} = K\ln n - 2\ln\hat L, \qquad \ln 32 = ${F(Math.log(32), 2)} \gt 2`],
        [`Lasso: nem a 12 előre megadott modell közül választ, hanem a büntetés erősségét (λ) állítja be keresztvalidációval, és a nem nulla együtthatójú változók adják a modellt; itt: ${lassoTxt}. Részletek a Regularizáció fejezetben.`, null],
        [`A szimulációban tudjuk a valódi hibát is (32 pontos becslés, új adaton): a legjobb itt a ${iT + 1}. modell (RMSE ${n3(rows[iT].tru)}). ${iT === 6 ? 'Ebben a mintában ez éppen a valódi modell; a három út közül ' + ([iV === 6 ? 'a validáció' : '', iA === 6 ? 'az AIC' : '', iB === 6 ? 'a BIC' : ''].filter(Boolean).join(' és ') || 'egyik sem') + ' találta el.' : 'Kis mintán a valódi, 3 változós modell sem feltétlenül a legjobb előrejelző: a gyenge (0,2-es) hatások becslése néha több zajt hoz, mint amennyit javít.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Honnan jön a büntetés? A tanuló hiba optimizmusa ----------
  function vizOpt(root) {
    const f = frame(root, 'A tanuló hiba túl optimista: honnan jön a 2k büntetés?', 'Egymásba ágyazott modellek: k = 0 (csak konstans), x₁, x₁ + x₂, …, x₁…x₈, az órai DGP-n. 400 szimulált minta átlaga: a tanuló MSE (RSS/n), a valódi előrejelzési MSE új adaton, és a tanuló MSE a 2(k + 1)σ²/n büntetéssel megnövelve (Mallows-féle Cp, az AIC rokona).');
    const go = later(() => { f.out.innerHTML = '<span>szimuláció fut…</span>'; setTimeout(upd, 30); });
    const sN = slider(f.ctr, { label: 'mintaméret n', min: 16, max: 200, step: 4, value: 32, format: n0 }, () => go());
    const sG = slider(f.ctr, { label: 'zaj szórása σ', min: 0.25, max: 1.5, step: 0.05, value: 0.75, format: n2 }, () => go());
    function upd() {
      const n = sN.value, sig = sG.value, s2 = sig * sig, R = 400, g = rng(5), K = 9, tr = new Array(K).fill(0), te = new Array(K).fill(0);
      for (let r = 0; r < R; r++) { const D = simXY(n, BETA, sig, g), M = moments(D.X, D.y);
        for (let k = 0; k < K; k++) { const ft = fitIdx(M, [...Array(k).keys()]); tr[k] += ft.rss / n / R; te[k] += (s2 + excess(ft, BETA)) / R; } }
      const cp = tr.map((v, k) => v + 2 * (k + 1) * s2 / n), all = tr.concat(te, cp), hi = Math.max(...all.filter(isFinite)), lo = Math.min(...all);
      const top = Math.min(hi, Math.max(...te.slice(1)) * 1.25), ks = [...Array(K).keys()];
      draw(f.plot, { width: 760, height: 330, autoFit: false, x: { domain: [-0.3, 8.3], label: 'változók száma k (x₁…xₖ)', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 9 }, y: { domain: [Math.max(0, lo * 0.85), top], label: 'MSE', format: n2 },
        legend: [{ label: 'tanuló MSE', color: C2 }, { label: 'valódi előrejelzési MSE', color: C1 }, { label: 'tanuló MSE + 2(k + 1)σ²/n', color: C4 }, { label: 'σ²', color: MUTED }],
        series: [{ type: 'hline', value: s2, color: MUTED, dash: '4 4' }].concat([[tr, C2, 'tanuló MSE'], [te, C1, 'valódi MSE'], [cp, C4, 'büntetett tanuló MSE']].flatMap(([d, c, nm]) => [{ type: 'line', data: ks.map(k => [k, Math.min(d[k], top)]), color: c, width: 2.4, name: nm }, { type: 'points', data: ks.map(k => [k, d[k]]).filter(p => p[1] <= top), color: c, r: 4.5, name: nm }])),
        tooltip: (q, se) => `k = ${q[0]}<br>${se.name}: ${n3(q[1])}` });
      const bT = te.indexOf(Math.min(...te)), bC = cp.indexOf(Math.min(...cp)), k8 = 8;
      f.out.innerHTML = `<span>valódi MSE minimuma: <b>k = ${bT}</b></span><span>büntetett tanuló MSE minimuma: <b>k = ${bC}</b></span><span>optimizmus k = 8-nál: <b>${n3(te[k8] - tr[k8])}</b> (képlet: ${n3(2 * 9 * s2 / n)})</span>`;
      explain(f.calc, null, [
        ['A tanuló hiba azért túl kicsi, mert a becslés éppen ezekhez a pontokhoz igazodik: a k + 1 becsült paraméter a zaj egy részét is „megmagyarázza”. Rögzített magyarázó változók mellett a várható tanuló MSE pontosan:', String.raw`E\Big[\frac{\text{RSS}}{n}\Big] = \sigma^2\,\frac{n - k - 1}{n} \qquad (k = 8:\ ${F(s2 * (n - 9) / n, 3)};\ \text{szimulált: } ${F(tr[8], 3)})`],
        ['Új adaton viszont a becslés hibája hozzáadódik a zajhoz, így a várható előrejelzési MSE nagyjából σ²(1 + (k + 1)/n). Ez rögzített magyarázó változókra pontos; véletlen magyarázó változóknál (mint itt) több, kis n-nél és sok változónál jelentősen. A kettő különbsége az optimizmus:', String.raw`E[\text{MSE}_{\text{új}}] - E\Big[\frac{\text{RSS}}{n}\Big] \approx \frac{2(k+1)\sigma^2}{n} = \frac{2\cdot 9\cdot ${F(s2, 3)}}{${n}} = ${F(18 * s2 / n, 3)}\ \ (k = 8)`],
        ['Ha ezt a különbséget hozzáadjuk a tanuló hibához, a valódi előrejelzési hiba torzítatlan becslését kapjuk: ez Mallows Cp-je. Az AIC ugyanezt teszi a log-likelihood skáláján: −2 ln L normális hibánál n·ln(RSS/n) + konstans, és a 2K tag pontosan a paraméterenkénti optimizmus.', String.raw`C_p = \frac{\text{RSS}}{n} + \frac{2(k+1)\hat\sigma^2}{n}, \qquad \text{AIC} = n\ln\frac{\text{RSS}}{n} + 2K + \text{konstans}`],
        [`A büntetett görbe minimuma (k = ${bC}) ${bC === bT ? 'egybeesik' : 'közel esik'} a valódi előrejelzési hiba minimumához (k = ${bT}). A tanuló MSE minimuma mindig a legnagyobb modellnél van, ezért büntetés nélkül mindig túlillesztenénk.`, null],
      ]);
    }
    go();
  }

  // ---------- 3. A büntetés mint szignifikanciaszint ----------
  function vizPen(root) {
    const f = frame(root, 'Mennyit kell javítania egy új paraméternek? AIC, BIC és Hannan–Quinn büntetése', 'Egy d paraméterrel bővebb modellt akkor választ a kritérium, ha a log-likelihood kétszeresének növekedése (az LR-statisztika) nagyobb, mint a büntetés különbsége. Ha a kisebb modell az igaz, az LR-statisztika χ²(d) eloszlású: így minden kritériumhoz tartozik egy rejtett szignifikanciaszint. Bal oldalon a paraméterenkénti büntetés, jobb oldalon a rejtett α, a mintaméret függvényében.');
    const go = later(() => upd());
    const sN = slider(f.ctr, { label: 'mintaméret n (log skála)', min: 1, max: 5, step: 0.05, value: 2, format: v => n0(10 ** v) }, () => go());
    const sD = slider(f.ctr, { label: 'paraméterek különbsége d', min: 1, max: 5, step: 1, value: 1, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    const fx = v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(10 ** v) : '');
    function upd() {
      const ln = sN.value, n = 10 ** ln, d = sD.value, xs = Array.from({ length: 81 }, (_, i) => 1 + i * 0.05);
      const pen = { aic: () => 2, bic: x => Math.log(10 ** x), hq: x => 2 * Math.log(Math.log(10 ** x)) }, L = [['aic', 'AIC: 2', C1], ['bic', 'BIC: ln n', C2], ['hq', 'HQ: 2·ln ln n', C3]];
      draw(Lp, { width: 380, height: 290, autoFit: false, x: { domain: [1, 5], label: 'mintaméret n', format: fx, ticks: 5 }, y: { domain: [0, 12], label: 'büntetés paraméterenként', format: n0 },
        legend: L.map(([, l, c]) => ({ label: l, color: c })).concat([{ label: 'χ²(1) 5%: 3,84', color: MUTED }]),
        series: [{ type: 'hline', value: 3.841, color: MUTED, dash: '4 4' }, { type: 'vline', value: ln, color: MUTED, dash: '1 0', width: 0.8 }].concat(L.map(([k, l, c]) => ({ type: 'line', data: xs.map(x => [x, pen[k](x)]), color: c, width: 2.4, name: l }))),
        tooltip: (q, se) => `n = ${n0(10 ** q[0])}<br>${se.name}: ${n2(q[1])}` });
      const al = (k, x) => pChi(d * pen[k](x), d);
      draw(Rp, { width: 380, height: 290, autoFit: false, x: { domain: [1, 5], label: 'mintaméret n', format: fx, ticks: 5 }, y: { domain: [0, Math.max(0.2, al('aic', 1) * 1.1)], label: 'rejtett α', format: v => num(0)(100 * v) + '%' },
        legend: L.map(([, l, c]) => ({ label: l.split(':')[0], color: c })).concat([{ label: '5%', color: MUTED }]),
        series: [{ type: 'hline', value: 0.05, color: MUTED, dash: '4 4' }, { type: 'vline', value: ln, color: MUTED, dash: '1 0', width: 0.8 }].concat(L.map(([k, l, c]) => ({ type: 'line', data: xs.map(x => [x, al(k, x)]), color: c, width: 2.4, name: l.split(':')[0] }))),
        tooltip: (q, se) => `n = ${n0(10 ** q[0])}<br>${se.name}: ${pc(q[1], 2)}` });
      const aA = al('aic', ln), aB = al('bic', ln), aH = al('hq', ln);
      f.out.innerHTML = `<span>n = <b>${n0(n)}</b>, d = ${d}</span><span>rejtett α: AIC <b>${pc(aA, 1)}</b>, BIC <b>${pc(aB, 2)}</b>, HQ <b>${pc(aH, 2)}</b></span>`;
      explain(f.calc, null, [
        [`Két egymásba ágyazott modell közül (a bővebbnek d-vel több paramétere van) az AIC a bővebbet választja, ha a log-likelihood kétszeresének növekedése meghaladja a 2d-t. Ez pontosan a likelihood-hányados (LR) próba, csak rögzített kritikus értékkel:`, String.raw`\text{AIC}_{\text{bő}} \lt \text{AIC}_{\text{sz}} \iff \underbrace{2(\ln\hat L_{\text{bő}} - \ln\hat L_{\text{sz}})}_{LR} \gt 2d = ${d * 2}`],
        [`Ha a szűkebb modell az igaz, LR közelítőleg χ²(${d}) eloszlású, így az AIC rejtett szignifikanciaszintje a mintamérettől független: a fölösleges paramétereket nagy mintán is ugyanekkora eséllyel tartja meg. Ezért nem konzisztens.`, String.raw`\alpha_{\text{AIC}} = P\big(\chi^2_{${d}} \gt ${2 * d}\big) = ${F(aA, 4)}`],
        [`A BIC büntetése ln n-nel nő, így a rejtett szignifikanciaszint nullához tart: nagy mintán egyre nehezebb egy fölösleges paramétert „szignifikánsnak” látni. Ugyanakkor egy valódi hatás LR-statisztikája n-nel arányosan nő (n·β²/σ² nagyságrendben), így az előbb-utóbb a ln n-et is meghaladja: ezért konzisztens.`, String.raw`\alpha_{\text{BIC}} = P\big(\chi^2_{${d}} \gt ${d > 1 ? d : ''}\ln ${n0(n)}\big) = P\big(\chi^2_{${d}} \gt ${F(d * Math.log(n), 2)}\big) = ${F(aB, 5)}`],
        [`A Hannan–Quinn-kritérium a legkisebb, még konzisztens büntetés (2·ln ln n lassan, de végtelenhez tart); az 5%-os t-próba (χ²(1) kritikus értéke 3,84) n ≈ 47-nél egyezik meg a BIC-kel. Nagyobb mintán a BIC szigorúbb, mint egy hagyományos 5%-os próba.`, String.raw`\alpha_{\text{HQ}} = P\big(\chi^2_{${d}} \gt ${F(2 * d * Math.log(Math.log(n)), 2)}\big) = ${F(aH, 4)}, \qquad \ln n = 3{,}84 \iff n \approx 47`],
      ]);
    }
    upd();
  }

  // ---------- 4. Konzisztencia: a valódi modell kiválasztása ----------
  const NC = [50, 100, 200, 400, 800, 1600, 3200];
  let AICLIM = null;
  function aicLimit() { if (AICLIM) return AICLIM; const g = rng(9); let c = 0; const R = 40000; for (let r = 0; r < R; r++) { let S = 0, best = 0, bj = 0; for (let j = 1; j <= 5; j++) { S += normal(g) ** 2; if (S - 2 * j > best) { best = S - 2 * j; bj = j; } } if (bj === 0) c++; } return (AICLIM = c / R); }
  function vizCons(root) {
    const f = frame(root, 'Konzisztencia: megtalálja-e a kritérium a valódi modellt? (200 szimuláció mintánként)', 'Az órai kísérlet (GY10a–c, GY10h): DGP y = x₁ + 0,2·x₂ + b₃·x₃ + ε, a 12 jelölt modell közül a 7. a valódi. A vonalak azt mutatják, milyen arányban választja az AIC és a BIC a valódi modellt, illetve egy fölöslegesen nagy (8–12.) vagy egy valódi változót kihagyó (1–6.) modellt.');
    const go = later(() => { f.out.innerHTML = '<span>szimuláció fut…</span>'; setTimeout(upd, 30); });
    const sB = slider(f.ctr, { label: 'x₃ hatása b₃', min: 0.05, max: 0.4, step: 0.05, value: 0.2, format: n2 }, () => go());
    const sG = slider(f.ctr, { label: 'zaj szórása σ', min: 0.5, max: 1.5, step: 0.05, value: 0.75, format: n2 }, () => go());
    function upd() {
      const b3 = sB.value, sig = sG.value, beta = [1, 0.2, b3, 0, 0, 0, 0, 0], R = 200, g = rng(3), res = NC.map(() => ({ ta: 0, tb: 0, oa: 0, ob: 0, ua: 0, ub: 0 })), lim = aicLimit();
      NC.forEach((n, ni) => { for (let r = 0; r < R; r++) { const D = simXY(n, beta, sig, g), M = moments(D.X, D.y), a = pick(M, M12, 'aic').i, b = pick(M, M12, 'bic').i, q = res[ni];
        q.ta += (a === 6) / R; q.tb += (b === 6) / R; q.oa += (a > 6) / R; q.ob += (b > 6) / R; q.ua += (a < 6) / R; q.ub += (b < 6) / R; } });
      const L = [['ta', 'valódi modell, AIC', C1], ['tb', 'valódi modell, BIC', C2], ['oa', 'túl nagy modell, AIC', C4], ['ub', 'kihagyott változó, BIC', C3]];
      draw(f.plot, { width: 760, height: 350, autoFit: false, x: { domain: [-0.3, 6.3], label: 'mintaméret n', format: v => (Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 6 ? n0(NC[Math.round(v)]) : ''), ticks: 7 }, y: { domain: [0, 1.02], label: 'választási arány', format: v => num(0)(100 * v) + '%' },
        legend: L.map(([, l, c]) => ({ label: l, color: c })).concat([{ label: `AIC határértéke: ${pc(lim, 1)}`, color: MUTED }]),
        series: [{ type: 'hline', value: lim, color: MUTED, dash: '4 4' }].concat(L.flatMap(([k, l, c]) => [{ type: 'line', data: res.map((q, i) => [i, q[k]]), color: c, width: 2.4, name: l }, { type: 'points', data: res.map((q, i) => [i, q[k]]), color: c, r: 4.5, name: l }])),
        tooltip: (q, se) => `n = ${NC[q[0]]}<br>${se.name}: ${pc(q[1], 1)}` });
      const z = res[6], nStar = NC.find((n, i) => res[i].tb >= 0.9);
      f.out.innerHTML = `<span>n = 3200: AIC <b>${pc(z.ta, 0)}</b>, BIC <b>${pc(z.tb, 0)}</b> valódi modell</span><span>AIC túl nagy modell: <b>${pc(z.oa, 0)}</b></span><span>BIC ≥ 90%: <b>${nStar ? 'n = ' + nStar + '-tól' : 'még n = 3200-nál sem'}</b></span>`;
      explain(f.calc, null, [
        ['Konzisztens az a kritérium, amely a valódi modellt 1-hez tartó valószínűséggel választja, ha n → ∞ (feltéve, hogy a valódi modell a jelöltek között van, és véges sok paramétere van). Két hibát kell elkerülni: egy valódi változó kihagyását (alulillesztés) és fölösleges változók bevételét (túlillesztés).', String.raw`P\big(\hat M = M_0\big) \to 1, \qquad n \to \infty`],
        [`Alulillesztés: ha x₃ kimarad, a log-likelihood n-nel arányosan romlik (nagyjából n·ln(1 + b₃²/σ²) = ${num(4)(Math.log(1 + b3 * b3 / sig / sig))}·n), ami előbb-utóbb minden büntetést legyőz. A BIC-nél ehhez az kell, hogy ez a ln n-et is meghaladja; ezért gyenge hatásnál (kis b₃, nagy σ) a BIC-nek sokkal nagyobb minta kell. n = 50-nél a BIC az esetek ${pc(res[0].ub, 0)}-ában hagy ki valódi változót.`, String.raw`n\ln\Big(1 + \frac{b_3^2}{\sigma^2}\Big) \gt \ln n \quad \Longrightarrow \quad \text{BIC beveszi } x_3\text{-at}`],
        [`Túlillesztés: a 8–12. modell az igaz modell bővítése fölösleges változókkal. Az AIC minden lépésnél akkor bővít, ha a χ²(1) eloszlású LR-növekmény nagyobb 2-nél (15,7% esély), és ez n-től független. Az öt egymásba ágyazott bővítés közül egyiket sem választja annak valószínűsége, hogy a χ²(1) növekmények részösszegei mind a 2j alatt maradnak; szimulációval ez ${pc(lim, 1)}, ehhez tart az AIC görbéje.`, String.raw`P(\text{AIC a valódit választja}) \to P\Big(\max_{j \le 5}\ \big(S_j - 2j\big) \le 0\Big) \approx ${F(lim, 3)}, \quad S_j = \sum_{i=1}^{j} \chi^2_{1,i}`],
        [`Eredmény: n = 3200-nál a BIC ${pc(z.tb, 0)}, az AIC ${pc(z.ta, 0)} arányban választja a valódi modellt, és az AIC a maradék esetekben szinte mindig túl nagy modellt választ (${pc(z.oa, 0)}). Kis mintán viszont fordulhat a sorrend: ott a BIC túl szigorú, és kihagyja a gyenge valódi hatásokat.`, null],
      ]);
    }
    go();
  }

  // ---------- 5. Hatékonyság: ha a valódi modell nincs a jelöltek között ----------
  const NE = [50, 100, 200, 400, 800, 1600, 3200];
  function vizEff(root) {
    const f = frame(root, 'Hatékonyság: melyik modell jelez előre a legjobban, ha a valódi nincs a jelöltek között?', 'Az órai kísérlet (GY10d–g): y = x₁ + 0,2·x₂ + 0,2·x₃ + b₄·x₄ + ε, de x₃-at nem figyeljük meg, így a 7 jelölt modell (x₁, x₂, x₄ kombinációi) egyike sem a valódi. Bal oldalon a modellek várható előrejelzési hibája a legjobbhoz képest; jobb oldalon az, hogy az AIC és a BIC milyen arányban választja a leghatékonyabb (legkisebb várható hibájú) modellt.');
    const go = later(() => { f.out.innerHTML = '<span>szimuláció fut…</span>'; setTimeout(upd, 30); });
    const sB = slider(f.ctr, { label: 'x₄ hatása b₄', min: 0, max: 0.2, step: 0.02, value: 0.08, format: n2 }, () => go());
    const sG = slider(f.ctr, { label: 'zaj szórása σ', min: 0.5, max: 1.5, step: 0.05, value: 0.75, format: n2 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const b4 = sB.value, sig = sG.value, s2 = sig * sig, beta = [1, 0.2, 0.2, b4, 0, 0, 0, 0];
      const ep = NE.map(n => M7.map(idx => epe(s2 + beta.reduce((a, v, j) => a + (idx.includes(j) ? 0 : v * v), 0), n, idx.length))), best = ep.map(e => e.indexOf(Math.min(...e)));
      const show = [[0, 'x₁', C3], [3, 'x₁ + x₂', C2], [4, 'x₁ + x₄', MUTED], [6, 'x₁ + x₂ + x₄', C1]], rel = (ni, m) => 100 * (ep[ni][m] / ep[ni][best[ni]] - 1);
      const ymax = Math.min(12, Math.max(2, ...show.flatMap(([m]) => NE.map((_, i) => rel(i, m)))) * 1.08);
      const fxN = v => (Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 6 ? n0(NE[Math.round(v)]) : '');
      draw(Lp, { width: 380, height: 300, autoFit: false, x: { domain: [-0.3, 6.3], label: 'mintaméret n', format: fxN, ticks: 7 }, y: { domain: [0, ymax], label: 'többlet hiba a legjobbhoz képest', format: v => n1(v) + '%' },
        legend: show.map(([, l, c]) => ({ label: l, color: c })),
        series: show.flatMap(([m, l, c]) => [{ type: 'line', data: NE.map((_, i) => [i, Math.min(rel(i, m), ymax)]), color: c, width: 2.2, name: l }, { type: 'points', data: NE.map((_, i) => [i, rel(i, m)]).filter(p => p[1] <= ymax), color: c, r: 4, name: l }]),
        tooltip: (q, se) => `n = ${NE[q[0]]}<br>${se.name}: +${n2(q[1])}%` });
      const R = 200, g = rng(11), hit = NE.map(() => ({ a: 0, b: 0, ra: 0, rb: 0 }));
      NE.forEach((n, ni) => { for (let r = 0; r < R; r++) { const D = simXY(n, beta, sig, g), M = moments(D.X, D.y), pa = pick(M, M7, 'aic'), pb = pick(M, M7, 'bic'), q = hit[ni];
        q.a += (pa.i === best[ni]) / R; q.b += (pb.i === best[ni]) / R; } });
      draw(Rp, { width: 380, height: 300, autoFit: false, x: { domain: [-0.3, 6.3], label: 'mintaméret n', format: fxN, ticks: 7 }, y: { domain: [0, 1.02], label: 'a leghatékonyabb modellt választja', format: v => num(0)(100 * v) + '%' },
        legend: [{ label: 'AIC', color: C1 }, { label: 'BIC', color: C2 }],
        series: [['a', 'AIC', C1], ['b', 'BIC', C2]].flatMap(([k, l, c]) => [{ type: 'line', data: hit.map((q, i) => [i, q[k]]), color: c, width: 2.4, name: l }, { type: 'points', data: hit.map((q, i) => [i, q[k]]), color: c, r: 4.5, name: l }]),
        tooltip: (q, se) => `n = ${NE[q[0]]}, legjobb: ${mName(M7[best[q[0]]])}<br>${se.name}: ${pc(q[1], 1)}` });
      const sw = NE.findIndex((_, i) => best[i] !== best[0]);
      f.out.innerHTML = `<span>leghatékonyabb modell: <b>${mName(M7[best[0]])}</b> (n = 50)${sw > 0 ? `, <b>${mName(M7[best[sw]])}</b> (n ≥ ${NE[sw]})` : ''}</span><span>n = 400: AIC <b>${pc(hit[3].a, 0)}</b>, BIC <b>${pc(hit[3].b, 0)}</b></span>`;
      explain(f.calc, null, [
        ['Ha a valódi modell nincs a jelöltek között (itt x₃ hiányzik, vagy a valóságban a modellnek végtelen sok paramétere van), a „valódi modell megtalálása” értelmetlen cél. Helyette azt kérdezzük, melyik jelölt jelez előre a legjobban: ez a hatékony modell. Független, normális eloszlású magyarázó változók mellett egy k változós OLS-modell várható előrejelzési hibája:', String.raw`E\big[(y_0 - \hat y_0)^2\big] = \sigma_S^2\Big(1 + \frac{1}{n}\Big)\frac{n - 2}{n - k - 2}, \qquad \sigma_S^2 = \sigma^2 + \sum_{j \notin S}\beta_j^2`],
        [`Itt σ_S² a modellből kimaradó hatásokkal megnövelt zaj. Az x₁ + x₂ modellnél a kimaradó x₃ és x₄ együtthatóinak négyzetösszege ${n3(0.04 + b4 * b4)}, az x₁ + x₂ + x₄ modellnél csak ${n3(0.04)}, viszont eggyel több paramétert kell becsülni. Kis mintán a becslési zaj a drágább, nagy mintán a kihagyott hatás: ezért változik a leghatékonyabb modell n-nel.`, String.raw`n = 50:\ \ ${F(ep[0][3], 4)}\ (x_1 + x_2) \ \text{vs}\ ${F(ep[0][6], 4)}\ (x_1 + x_2 + x_4)`],
        [`Az AIC a hatékony modellt keresi: aszimptotikusan azt választja, amelyik a várható előrejelzési hibát minimalizálja. A BIC a gyenge, ${n2(b4)}-es hatást túl sokáig „nem szignifikánsnak” tartja, ezért közepes mintán gyakran a kisebb, kevésbé hatékony modellt választja (n = 400: ${pc(hit[3].b, 0)}, AIC: ${pc(hit[3].a, 0)}).`, String.raw`\text{AIC: hatékony}, \qquad \text{BIC: konzisztens, de nem hatékony}`],
        [`Fontos: a választott modellek közötti különbség előrejelzési hibában kicsi (a bal oldali ábrán néhány százalék). Az, hogy melyik kritérium „jobb”, a veszteségfüggvénytől függ: ha a cél a valódi változók azonosítása, a BIC; ha az előrejelzés, az AIC. Konzisztenciát csak az aszimptotikus hatékonyság feladásával kaphatunk (Yang 2005).`, null],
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
    const f = frame(root, 'A legrosszabb eset: mikor választ a BIC rossz modellt?', 'Bal oldalon a legegyszerűbb modellválasztás: egyetlen együttható bevételéről döntünk. A t-statisztika z ~ N(t, 1), ahol t = b·√n/σ a standardizált hatás. Az AIC akkor veszi be a változót, ha z² > 2, a BIC, ha z² > ln n. A görbék a becslés kockázatát (n-szeres négyzetes hiba σ²-tel osztva) mutatják t függvényében. Jobb oldalon az órai GY10i kísérlet (y = x₁ + 0,2·x₂ + 0,1·x₃, 12 modell, 200 szimuláció): milyen arányban választanak a kritériumok valódi változót kihagyó (1–6.) modellt.');
    const go = later(() => upd());
    const sN = slider(f.ctr, { label: 'mintaméret n (log skála)', min: 1.5, max: 6, step: 0.1, value: 2, format: v => n0(10 ** v) }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const n = 10 ** sN.value, cA = Math.sqrt(2), cB = Math.sqrt(Math.log(n)), ts = Array.from({ length: 161 }, (_, i) => i * 0.05);
      const ra = ts.map(t => riskThr(t, cA)), rb = ts.map(t => riskThr(t, cB)), top = Math.max(4, ...rb) * 1.1;
      const mA = Math.max(...ra), mB = Math.max(...rb), tA = ts[ra.indexOf(mA)], tB = ts[rb.indexOf(mB)];
      draw(Lp, { width: 380, height: 300, autoFit: false, x: { domain: [0, 8], label: 'standardizált hatás t = b√n/σ', format: n0, ticks: 5 }, y: { domain: [0, top], label: 'kockázat', format: n1 },
        legend: [{ label: 'AIC', color: C1 }, { label: 'BIC', color: C2 }, { label: 'mindig bevesz', color: C3 }, { label: 'soha', color: MUTED }],
        series: [{ type: 'line', data: ts.filter(t => t * t <= top).map(t => [t, t * t]), color: MUTED, width: 1.6, name: 'soha nem veszi be' }, { type: 'hline', value: 1, color: C3, dash: '4 4' },
          { type: 'line', data: ts.map((t, i) => [t, ra[i]]), color: C1, width: 2.6, name: 'AIC' }, { type: 'line', data: ts.map((t, i) => [t, rb[i]]), color: C2, width: 2.6, name: 'BIC' },
          { type: 'points', data: [[tA, mA], [tB, mB]], color: C4, r: 5, name: 'legrosszabb eset' }],
        tooltip: (q, se) => `t = ${n2(q[0])}<br>${se.name}: ${n2(q[1])}` });
      const bad = badCurve(), fxB = v => (Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 7 ? n0(NB[Math.round(v)]) : '');
      draw(Rp, { width: 380, height: 300, autoFit: false, x: { domain: [-0.3, 7.3], label: 'mintaméret n (b = 0,1)', format: fxB, ticks: 8 }, y: { domain: [0, 1.02], label: 'valódi változót kihagyó modell', format: v => num(0)(100 * v) + '%' },
        legend: [{ label: 'AIC', color: C1 }, { label: 'BIC', color: C2 }],
        series: [[0, 'AIC', C1], [1, 'BIC', C2]].flatMap(([k, l, c]) => [{ type: 'line', data: bad.map((q, i) => [i, q[k]]), color: c, width: 2.4, name: l }, { type: 'points', data: bad.map((q, i) => [i, q[k]]), color: c, r: 4.5, name: l }]),
        tooltip: (q, se) => `n = ${NB[q[0]]}<br>${se.name}: ${pc(q[1], 0)}` });
      f.out.innerHTML = `<span>n = <b>${n0(n)}</b></span><span>legrosszabb eset: AIC <b>${n2(mA)}</b> (t = ${n1(tA)}), BIC <b>${n2(mB)}</b> (t = ${n1(tB)})</span><span>t = 0: AIC <b>${n2(ra[0])}</b>, BIC <b>${n2(rb[0])}</b></span>`;
      explain(f.calc, null, [
        ['Egy együttható bevételéről döntünk. A becsült együttható standardizált értéke (t-statisztikája) z, amely normális eloszlású t várható értékkel. Egy fölösleges változó likelihood-hányados statisztikája nagyjából z², így az AIC akkor veszi be, ha z² > 2, a BIC, ha z² > ln n. A kockázat az együttható becslésének várható négyzetes hibája (standardizálva):', String.raw`R(t) = E\Big[\big(z\cdot 1\{|z| \gt c\} - t\big)^2\Big], \qquad c_{\text{AIC}} = \sqrt 2,\quad c_{\text{BIC}} = \sqrt{\ln n} = ${F(cB, 3)}`],
        [`Ha a hatás nulla (t = 0), a BIC kockázata kisebb (${n2(rb[0])} az AIC ${n2(ra[0])}-jével szemben): ritkábban vesz be fölösleges változót. Ha a hatás nagy, mindkettő bevesz, és a kockázat 1 (mintha mindig bevennénk). Ha soha nem vennénk be, a kockázat t².`, String.raw`R(0) = E\big[z^2\,1\{|z| \gt c\}\big]: \quad R_{\text{AIC}}(0) = ${F(ra[0], 3)},\ \ R_{\text{BIC}}(0) = ${F(rb[0], 3)}`],
        [`A közbülső tartományban a BIC kockázata megugrik: a hatás elég nagy ahhoz, hogy a kihagyása sokba kerüljön (t²), de a z-statisztika gyakran a √ln n küszöb alatt marad. A BIC legrosszabb esete ${n2(mB)} (t ≈ ${n1(tB)}), az AIC-é ${n2(mA)}. Növeld n-et: az AIC legrosszabb esete nem változik, a BIC-é ln n-nel együtt korlát nélkül nő. Ezt jelenti, hogy az AIC véges mintán sem választ „nagyon rossz modellt”, a BIC viszont igen (minimax tulajdonság).`, String.raw`\max_t R_{\text{BIC}}(t) = ${F(mB, 2)} \ \gt\ \max_t R_{\text{AIC}}(t) = ${F(mA, 2)}`],
        [`Ugyanez az eredeti b skálán: a BIC legrosszabb esete b ≈ ${n1(tB)}·σ/√n, vagyis olyan hatásoknál, amelyek n növekedésével egyre kisebbek, de mindig éppen a küszöb körül vannak. Ezért mondja az órai dia, hogy a BIC kockázata a legrosszabb esetben lassabban, nagyjából \\((n\\ln n)^{-1/2}\\) ütemben csökken, az AIC-é \\(n^{-1}\\) ütemben.`, null],
        [`Az órai kísérletben (jobb oldal, b = 0,1) a BIC n = 800-nál is az esetek ${pc(bad[7][1], 0)}-ában hagy ki valódi változót, az AIC csak ${pc(bad[7][0], 0)}-ban. (Az órai kód az 1–5. modellt számolta rossznak; itt a 6. modell, x₁ + x₃ is ide tartozik, mert x₂ kimarad belőle.)`, null],
      ]);
    }
    upd();
  }

  const DEALS = {
    split: { w: 940, h: 330, aria: 'Az adatok felosztása tanuló, validációs és teszt mintára', minScale: 0.6,
      nodes: { A: party(120, 165, 'Teljes minta', 'n megfigyelés', 'bank', 180),
        TR: party(430, 55, 'Tanuló minta', '≈ 64%', 'me', 180), VA: party(430, 165, 'Validációs minta', '≈ 16%', 'mkt', 180), TE: party(430, 275, 'Teszt minta', '≈ 20%', 'cp', 180),
        P: party(780, 55, 'Paraméterbecslés', 'β minden jelölt modellben', 'me', 230), S: party(780, 165, 'Modellválasztás', 'legkisebb validációs hiba', 'mkt', 230), E: party(780, 275, 'Végső értékelés', 'egyszer, a végén', 'cp', 230) },
      edges: [{ from: 'A', to: 'TR', label: 'véletlen felosztás', color: 'c1' }, { from: 'A', to: 'VA', color: 'c1' }, { from: 'A', to: 'TE', color: 'c1' },
        { from: 'TR', to: 'P', label: 'illesztés', color: 'c1' }, { from: 'VA', to: 'S', label: 'összevetés', color: 'c4' }, { from: 'TE', to: 'E', label: 'független mérés', color: 'c2' }],
      caption: 'A direkt út adatfelosztása (az órai, szokásos 64–16–20%-os arány). A tanuló mintán becsüljük a jelölt modelleket, a validációs mintán választunk közülük, és a teszt mintán, amelyet a modell soha nem látott, mérjük a kiválasztott modell valódi hibáját. Az információs kritériumok ehelyett mind a tanuló, mind a validációs részt becslésre használják, és a validációt a büntetőtaggal helyettesítik.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi ökonometria · 7. fejezet</p>
  <h1>Információs kritériumok: AIC, BIC és a modellválasztás</h1>
  <p class="hero-lead">Sok jelölt modell közül melyiket válasszuk, ha a tanuló mintán mindig a legbonyolultabb illeszkedik a legjobban? Az információs kritériumok az illeszkedést a paraméterek számával büntetik. A fejezet megmutatja, honnan jön a büntetés, miért konzisztens a BIC és miért hatékony az AIC, mit jelent a minimax tulajdonság, és hogyan döntsünk közöttük a céljaink alapján. Az órai szimulációs kísérletek mind megtalálhatók benne.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\text{AIC} = 2k - 2\ln\hat L} \qquad \htmlClass{c-prem}{\text{BIC} = k\ln n - 2\ln\hat L}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>paraméterenként 2 büntetés: előrejelzésre optimalizál (hatékony)</span><span><i class="c-prem-bg"></i>paraméterenként ln n büntetés: a valódi modellt keresi (konzisztens)</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-problema"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="16" width="62" height="32" rx="4" fill="var(--hero-accent)" opacity=".7"/><rect x="74" y="16" width="18" height="32" rx="4" fill="currentColor" opacity=".45"/><rect x="96" y="16" width="16" height="32" rx="4" fill="currentColor" opacity=".25"/></svg><b>1. A probléma</b><span>három út</span></a></li>
    <li><a href="#c-buntetes"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 12 C 30 40, 60 52, 110 56" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M10 30 C 30 44, 50 46, 60 44 S 90 30, 110 22" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>2. Honnan a 2k?</b><span>a tanuló hiba optimizmusa</span></a></li>
    <li><a href="#c-konzisztencia"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 C 40 50, 60 14, 110 10" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 50 C 40 30, 60 22, 110 22" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/></svg><b>3. Konzisztencia</b><span>BIC: a valódi modell</span></a></li>
    <li><a href="#c-hatekonysag"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/><circle cx="60" cy="32" r="8" fill="var(--hero-accent)"/></svg><b>4. Hatékonyság</b><span>AIC: a legjobb előrejelzés</span></a></li>
    <li><a href="#c-minimax"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 46 C 30 46, 40 14, 60 14 S 90 40, 110 40" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 40 C 40 36, 60 30, 110 40" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/></svg><b>5. Legrosszabb eset</b><span>minimax kockázat</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-problema">A probléma</a><a href="#c-buntetes">Honnan a 2k?</a><a href="#c-rejtett">Rejtett α</a><a href="#c-konzisztencia">Konzisztencia</a><a href="#c-hatekonysag">Hatékonyság</a><a href="#c-minimax">Minimax</a><a href="#c-valasztas">Melyiket?</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A túlillesztés, a keresztvalidáció és a Lasso a <a href="#/oko/lasso">Regularizáció</a> fejezetben szerepel részletesen; a VAR késleltetési rendjének választása a <a href="#/oko/granger">Granger-okság</a> fejezetben.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Likelihood</b><i>L(θ)</i><p>Annak a valószínűsége (folytonos esetben sűrűsége), hogy a modell a θ paraméterekkel éppen a megfigyelt adatokat generálja. A maximum likelihood becslés azt a θ-t választja, amely mellett ez a legnagyobb; az értékét $\hat L$ jelöli. Kényelmi okból a logaritmusával, a log-likelihooddal ($\ln\hat L$) dolgozunk.</p></div>
  <div><b>Log-likelihood lineáris regresszióban</b><i>normális hibák</i><p>Ha a hibák normálisak, a maximalizált log-likelihood csak a hibanégyzetösszegtől függ: $\ln\hat L = -\frac{n}{2}(\ln 2\pi + \ln(\text{RSS}/n) + 1)$. Kisebb RSS nagyobb log-likelihoodot jelent, így az AIC és a BIC első tagja az illeszkedést méri.</p></div>
  <div><b>Paraméterszám</b><i>k vagy K</i><p>A becsült paraméterek száma. Az R AIC() és BIC() függvénye a konstanst és a hiba varianciáját is beszámolja, ezért egy k magyarázó változós regressziónál K = k + 2. Modellek összevetésénél csak a különbség számít, így ez a konvenció a döntést nem változtatja meg.</p></div>
  <div><b>Mintán belüli és kívüli hiba</b><i>in-sample, out-of-sample</i><p>A mintán belüli (tanuló) hiba azon az adaton mért, amelyen a modellt becsültük; a mintán kívüli új adaton. A kettő eltér: a mintán belüli hiba túl optimista, mert a becslés a zajhoz is igazodik. A modellválasztás célja a mintán kívüli hiba minimalizálása vagy a valódi modell megtalálása.</p></div>
  <div><b>Túlillesztés és alulillesztés</b><i>overfitting, underfitting</i><p>Túlillesztés: a modell bonyolultabb a szükségesnél, a zajt is megtanulja, ezért új adaton rosszul teljesít. Alulillesztés: egy valódi hatás kimarad, a modell torzított. A jó kritérium e kettő között egyensúlyoz (torzítás–variancia átváltás).</p></div>
  <div><b>Jelölt modellek</b><i>candidate set</i><p>Azok a modellek, amelyek közül választunk (az órán 12 előre megadott változókombináció). Hogy a valódi modell köztük van-e, döntő: ha igen, értelme van a „megtaláltuk-e” kérdésnek; ha nem, csak a legjobb közelítést kereshetjük.</p></div>
  <div><b>Kullback–Leibler-eltérés</b><i>KL-divergencia</i><p>Két eloszlás „távolsága”: mennyi információ vész el, ha a valódi eloszlás helyett a modellét használjuk. Az AIC a várható KL-eltérés (a mintán kívüli log-likelihood) torzítatlan becslése, ezért „információs” kritérium.</p></div>
  <div><b>Konzisztencia</b><i>a modellválasztásban</i><p>A kritérium konzisztens, ha a valódi modell kiválasztásának valószínűsége 1-hez tart, ahogy n → ∞ (feltéve, hogy a valódi modell a jelöltek között van és véges dimenziós). A BIC és a Hannan–Quinn ilyen, az AIC nem.</p></div>
  <div><b>Hatékonyság</b><i>aszimptotikus hatékonyság</i><p>A kritérium hatékony, ha a kiválasztott modell átlagos mintán kívüli négyzetes hibája aszimptotikusan megegyezik a jelöltek közül elérhető legkisebbel. Ez akkor fontos, ha a valódi modell nincs a jelöltek között. Az AIC ilyen, a BIC nem.</p></div>
  <div><b>Minimax tulajdonság</b><i>legrosszabb eset</i><p>A kockázat (várható veszteség) a valódi paraméterektől függ. A minimax eljárás a legrosszabb esetbeli kockázatot minimalizálja. Az AIC véges mintán ilyen jellegű: nem választ „nagyon rossz” modellt; a BIC legrosszabb esete nagyobb lehet.</p></div>
  <div><b>Validációs megközelítés</b><i>direkt út</i><p>A minta egy részét félretesszük, a modelleket a maradékon becsüljük, és a félretett részen mért hibával választunk. Közvetlenül a mintán kívüli hibát méri, de kis mintán zajos, és a félretett adat a becslésből kimarad.</p></div>
  <div><b>Egymásba ágyazott modellek</b><i>nested models</i><p>A kisebb modell a nagyobb speciális esete (néhány együttható nullára rögzítve), például x₁ + x₂ az x₁ + x₂ + x₃-nak. Ilyenkor a két modell a likelihood-hányados próbával is összevethető, és az információs kritérium egy rögzített kritikus értékű próbának felel meg.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Hirotugu Akaike 1971-ben, egy tokiói statisztikai intézetben, az idősormodellek rendjének automatikus megválasztásán dolgozott, amikor rájött, hogy a maximalizált log-likelihood túlbecsli a modell mintán kívüli teljesítményét, és a torzítás nagyjából a paraméterek számával egyenlő. 1973-ban publikált kritériumát „An Information Criterion”-nak nevezte, ma Akaike-féle információs kritériumként ismerjük. Ugyanebben az időben Colin Mallows (1973) a lineáris regresszióra adta meg a rokon Cp-statisztikát.</p>
<p>Gideon Schwarz 1978-ban bayesi úton jutott más eredményre: ha a modellek posterior valószínűségét közelítjük (Laplace-közelítéssel), a büntetés ln n-nel nő. Így született a Schwarz-féle vagy bayesi információs kritérium (BIC). Hannan és Quinn 1979-ben megmutatta, hogy a konzisztenciához elég a 2·ln ln n büntetés is. Az 1990–2000-es években Shao (1997), Burnham és Anderson (2002) és Yang (2005) tisztázta a két kritérium viszonyát: Yang bebizonyította, hogy egyetlen kritérium sem lehet egyszerre konzisztens és minimax-optimális előrejelzésben. A közgazdaságtanban ma az AIC és a BIC a VAR- és ARIMA-rendek választásának alapeszköze, a gépi tanulásban pedig a keresztvalidáció mellett a büntetett regressziók hangolására is használják.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A tanuló hiba hazudik</strong><p>Minden új paraméter csökkenti a mintán belüli hibát, akkor is, ha haszontalan. Az információs kritériumok egy becsült korrekciót adnak hozzá: a paraméterek számával arányos büntetést.</p></div>
  <div class="tile t2"><strong>Két különböző cél</strong><p>Az AIC a legjobb előrejelzést keresi (hatékony), a BIC a valódi modellt (konzisztens). A kettő nem érhető el egyszerre: a konzisztenciáért hatékonysággal fizetünk.</p></div>
  <div class="tile t3"><strong>A büntetés rejtett szignifikanciaszint</strong><p>Egymásba ágyazott modelleknél az AIC egy kb. 15,7%-os, a BIC egy n-nel nullához tartó szintű likelihood-hányados próba. Innen érthető minden aszimptotikus tulajdonságuk.</p></div>
</div>

<h3>Az információs kritériumok feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Minden modellt ugyanazon az adaton becslünk.</b> A log-likelihood értéke a megfigyelések számától és magától az adattól függ. Ha az egyik modellnél hiányzó értékek vagy késleltetések miatt kevesebb megfigyelés marad, a kritériumok nem összevethetők. Ezért használ a VARselect közös mintát minden késleltetési rendhez.</p>
<p><b>2. A függő változó mindenhol ugyanaz.</b> Az y-ra és a ln y-ra becsült modell likelihoodja más skálán van, az AIC-jük közvetlenül nem hasonlítható össze (csak a Jacobi-korrekcióval). Ugyanez igaz a szint és a differencia modelljeire.</p>
<p><b>3. A likelihood helyesen van specifikálva (vagy közelítőleg az).</b> Az AIC levezetése feltételezi, hogy a modellcsalád közel van a valódi eloszláshoz; súlyos félrespecifikációnál a büntetés helyett a Takeuchi-féle (TIC) korrekció lenne pontos. A szokásos normális likelihood vastag farkú pénzügyi hozamoknál torzíthat.</p>
<p><b>4. A minta elég nagy a paraméterek számához képest.</b> A 2k büntetés aszimptotikus közelítés. Ha k nem elhanyagolható n-hez képest, az AIC túl gyakran választ nagy modellt; ilyenkor a kismintás korrekció (AICc) a megbízhatóbb.</p>
<p><b>5. A BIC konzisztenciájához a valódi modellnek a jelöltek között kell lennie, véges sok paraméterrel.</b> Ha a valóság bonyolultabb, mint bármelyik jelölt (ez a gyakorlatban szinte mindig így van), a „valódi modell kiválasztása” nem értelmezhető, és a BIC előnye elvész.</p>
<p><b>6. A megfigyelések (feltételesen) függetlenek.</b> A log-likelihood összegként való felírása ezt feltételezi. Idősoroknál a feltételes likelihoodot használjuk (a múltra feltételezve), ami VAR- és ARMA-modelleknél rendben van, de autokorrelált hibájú regressziónál a kritériumok félrevezetőek lehetnek.</p>
</div>
</section>

<section class="sec" id="c-problema">
<h2><span class="num">1</span>A probléma: modellválasztás 32 megfigyelésből</h2>
<p>Az órai kiinduló probléma: a valódi összefüggés $y = 1\cdot x_1 + 0{,}2\,x_2 + 0{,}2\,x_3 + \varepsilon$, a zaj szórása 0,75, és 32 mintapontunk van, de nem tudjuk, hogy x₁…x₈ közül melyik számít. A feladat: jelezzünk előre 8 másik pontra. Három lehetőségünk van.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Direkt megközelítés: validáció</span><p>A 32 pontot két részre bontjuk (26 + 6). Minden jelölt modellt a 26 ponton becsülünk, a további 6 ponton mérjük az előrejelzési hibát (RMSE), és a legkisebb hibájút választjuk.</p></div>
  <div class="fcard"><span class="flabel">Indirekt megközelítés: AIC, BIC</span><p>Mind a 32 pontot becslésre használjuk, a modellek mintán belüli illeszkedését (log-likelihood) a komplexitás büntetésével korrigáljuk, és a legkisebb kritériumértékűt választjuk.</p></div>
  <div class="fcard"><span class="flabel">Lasso</span><p>Mind a 32 ponton különböző λ büntetésű Lasso-modelleket illesztünk, és a λ-t keresztvalidációval választjuk. Nem előre megadott modellek közül választ, hanem változót szelektál.</p></div>
</div>
<div class="deal" data-deal="split"></div>
<div class="viz" id="viz-three"></div>
<h3>Hogyan végezzük el a modellválasztást a gyakorlatban?</h3>
<ol class="steps">
  <li><span class="who">Elemző</span><b>A cél rögzítése.</b> Előrejelzés (mintán kívüli hiba) vagy a releváns változók azonosítása? Az első az AIC, illetve a keresztvalidáció, a második a BIC felé mutat.</li>
  <li><span class="who">Elemző</span><b>A jelölt modellek összeállítása.</b> Elmélet alapján, vagy szisztematikusan (egymásba ágyazott sorozat, minden részhalmaz kis p-nél, késleltetési rendek 1-től p_max-ig). Minden modellt ugyanazon a mintán becsülünk.</li>
  <li><span class="who">R</span><b>Becslés és kritériumok.</b> <code>m &lt;- lm(y ~ x1 + x2)</code>, majd <code>AIC(m)</code> és <code>BIC(m)</code>; sok modellnél <code>sapply(modellek, AIC)</code> és <code>which.min</code>, ahogy az órai GY10 kódok. Lépésenkénti kereséshez <code>step(m, k = 2)</code> (AIC) vagy <code>step(m, k = log(n))</code> (BIC); VAR-nál <code>vars::VARselect(adat, lag.max)</code>.</li>
  <li><span class="who">Elemző</span><b>A választás ellenőrzése.</b> Mennyire közel van a második legjobb modell? Ha a különbség 2-nél kisebb, a két modell gyakorlatilag egyformán jó (Burnham–Anderson). A reziduumokat is ellenőrizni kell (autokorreláció, heteroszkedaszticitás).</li>
  <li><span class="who">Elemző</span><b>Független értékelés.</b> A kiválasztott modell hibáját egy olyan teszt mintán mérjük, amelyet a választáshoz nem használtunk; különben a beszámolt hiba túl optimista.</li>
</ol>
</section>

<section class="sec" id="c-buntetes">
<h2><span class="num">2</span>Honnan jön a büntetés? A tanuló hiba optimizmusa</h2>
<p>Az órai definíció szerint az információs kritériumok „a modell pontossága mellett a komplexitást is figyelembe veszik”: mintán belüli értékelés, a komplexitás büntetésével. De miért éppen 2k a büntetés? Mert ennyivel becsüli túl a mintán belüli log-likelihood a modell valódi, mintán kívüli teljesítményét.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">AIC</span>$$\text{AIC} = 2k - 2\ln\hat L$$<p>A várható mintán kívüli log-likelihood (−2-szeres) közelítőleg torzítatlan becslése. Kisebb érték jobb modellt jelent.</p></div>
  <div class="fcard"><span class="flabel">BIC</span>$$\text{BIC} = k\ln n - 2\ln\hat L$$<p>A modell posterior valószínűségének (−2-szeres logaritmusának) Laplace-közelítése egyenletes modell-prior mellett.</p></div>
  <div class="fcard"><span class="flabel">Regresszióban, normális hibákkal</span>$$-2\ln\hat L = n\ln\frac{\text{RSS}}{n} + n(1 + \ln 2\pi)$$<p>A konstans minden modellnél ugyanaz, így az összevetésben csak $n\ln(\text{RSS}/n)$ és a büntetés számít.</p></div>
  <div class="fcard"><span class="flabel">Kismintás korrekció és Hannan–Quinn</span>$$\text{AIC}_c = \text{AIC} + \frac{2k(k+1)}{n - k - 1}, \qquad \text{HQ} = 2k\ln\ln n - 2\ln\hat L$$<p>Az AICc kis mintán pontosabb, nagy mintán az AIC-hez tart; a HQ a legkisebb, még konzisztens büntetés.</p></div>
</div>
<div class="viz" id="viz-opt"></div>
<details class="derive"><summary>Levezetés: az AIC és a BIC vázlatos indoklása</summary>
<p><b>AIC.</b> Legyen a valódi sűrűség g, a modellé f(·|θ). A Kullback–Leibler-eltérés $E_g[\ln g(y)] - E_g[\ln f(y|\theta)]$; az első tag minden modellnél ugyanaz, így a második, a várható log-likelihood maximalizálása a cél. Ezt a becsült $\hat\theta$-val, új adaton kellene mérni, de csak a mintán belüli $\ln\hat L$-t ismerjük. Taylor-sorfejtéssel megmutatható, hogy a kettő különbségének várható értéke (ha a modell közel helyes) éppen a paraméterek száma:</p>
$$E\big[\ln \hat L\big] - E\big[\text{mintán kívüli log-likelihood}\big] \approx k \quad\Longrightarrow\quad -2\,E[\text{mintán kívüli}] \approx -2\ln\hat L + 2k.$$
<p><b>BIC.</b> Bayesi szemlélettel a modell valószínűsége az adatok mellett arányos a marginális likelihooddal, $p(y|M) = \int L(\theta)\pi(\theta)\,d\theta$. Nagy n mellett a likelihood a $\hat\theta$ körül egy $1/\sqrt n$ szélességű csúcs, így az integrál Laplace-közelítése:</p>
$$\ln p(y|M) = \ln\hat L - \frac{k}{2}\ln n + O(1) \quad\Longrightarrow\quad -2\ln p(y|M) \approx \text{BIC}.$$
<p>A ln n tag abból jön, hogy minden paraméter „a priori térfogatának” csak egy $n^{-1/2}$ méretű része egyezik az adatokkal: minél több a paraméter, annál nagyobb az „árnyék”, amelyet a modell elpazarol. A legkisebb BIC-ű modell így a (közelítőleg) legnagyobb posterior valószínűségű modell.</p>
</div></details>
</section>

<section class="sec" id="c-rejtett">
<h2><span class="num">3</span>A büntetés mint rejtett szignifikanciaszint</h2>
<p>Egymásba ágyazott modelleknél a kritérium döntése egy likelihood-hányados próbával egyenértékű, rögzített kritikus értékkel. Ez megmagyarázza, miért nem konzisztens az AIC, miért az a BIC, és miért viselkedik minden „fix szignifikanciaszintű” eljárás (az 5%-os t-próbát is beleértve) az AIC-hez hasonlóan. Az órai szöveg szerint: „bármely rögzített szignifikanciaszintű kritérium nem nulla valószínűséggel tart meg valójában nulla paramétereket, akármekkora a minta.”</p>
<div class="viz" id="viz-pen"></div>
</section>

<section class="sec" id="c-konzisztencia">
<h2><span class="num">4</span>Konzisztencia: a BIC megtalálja a valódi modellt</h2>
<p>Az órán használt definíciók: egy modellválasztó kritérium <b>konzisztens</b>, ha a valódi modell kiválasztásának valószínűsége 1-hez tart, ahogy n → ∞; <b>hatékony</b>, ha a kiválasztott modell átlagos mintán kívüli négyzetes hibája aszimptotikusan megegyezik a jelöltek közül elérhető legkisebbel; és <b>minimax tulajdonságú</b>, ha a modellválasztás legnagyobb lehetséges kockázatát minimalizálja.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A BIC konzisztens, ha…</span><p>…a valódi modell a jelöltek között van, és a valódi modell paramétereinek száma véges. Ekkor a valódi modellt választja, ahogy a minta nő.</p></div>
  <div class="fcard"><span class="flabel">Az AIC nem konzisztens</span><p>Nem eltűnő valószínűséggel nem a valódi modellt választja, akkor sem, ha az a jelöltek között van: a fix 2-es büntetés miatt pozitív eséllyel egy fölöslegesen nagy modellt választ.</p></div>
  <div class="fcard"><span class="flabel">Miért?</span><p>A konzisztenciához a büntetésnek végtelenhez kell tartania, ahogy n → ∞. Az AIC 2-es büntetése nem nő; a BIC-é igen, ezért nagy mintán egyre nehezebb „statisztikailag szignifikánsnak” lenni.</p></div>
</div>
<div class="viz" id="viz-cons"></div>
</section>

<section class="sec" id="c-hatekonysag">
<h2><span class="num">5</span>Hatékonyság: ha a valódi modell nincs a jelöltek között</h2>
<p>Ha a valódi modell végtelen dimenziós, vagy nincs a jelöltek között, a konzisztencia nem értelmezhető: nincs mit „megtalálni”. Ilyenkor valamilyen veszteségfüggvény, például az előrejelzés négyzetes hibájának minimalizálása a cél. Az órai összefoglaló: ha a valódi modell paramétereinek száma végtelen, vagy a valódi modell nincs a jelöltek között, az AIC aszimptotikusan hatékony a becslés és az előrejelzés négyzetes hibájában, a BIC nem. Az órai kísérletben ezért x₃-at „nem tudjuk megfigyelni”: a jelöltek mind hiányosak.</p>
<div class="viz" id="viz-eff"></div>
</section>

<section class="sec" id="c-minimax">
<h2><span class="num">6</span>A legrosszabb eset: minimax kockázat és konvergenciasebesség</h2>
<p>Ha a valódi modellnek rögzített, véges számú paramétere van, de n véges, a BIC legrosszabb esetbeli kockázata nagyobb lehet az AIC-énél. Az AIC ugyan nem konzisztens, de véges mintán nem választ igazán rossz modellt; a BIC igen. Az órai diák a konvergenciasebességet is összevetik: a kockázat az AIC-nél $O(n^{-1})$, a BIC-nél a legrosszabb esetben csak $O((n\ln n)^{-1/2})$ sebességgel csökken. Ez utóbbi lassabb: a BIC kockázata a legrosszabb paraméterértékeknél lassan javul.</p>
<div class="viz" id="viz-risk"></div>
</section>

<section class="sec" id="c-valasztas">
<h2><span class="num">7</span>Melyiket válasszam? A veszteségfüggvény dönt</h2>
<p>Az órai konklúzió: a modellek és a kritériumok a választott veszteségfüggvénytől (mintán kívüli MSE vagy a valódi modell azonosítása) függően teljesítenek jobban vagy rosszabbul. Sem az AIC, sem a BIC nem minimalizál minden veszteségfüggvényt; először azt kell tisztázni, mi a cél, és ehhez választani kritériumot. Konzisztenciát csak az aszimptotikus hatékonyság árán kaphatunk.</p>
<table class="t">
  <thead><tr><th>Kritérium</th><th>Büntetés paraméterenként</th><th>Konzisztens</th><th>Hatékony</th><th>Mikor használjuk</th></tr></thead>
  <tbody>
    <tr><td>AIC</td><td>2</td><td>nem</td><td>igen</td><td>előrejelzés, a valódi modell valószínűleg nincs a jelöltek között</td></tr>
    <tr><td>AICc</td><td>2 + kismintás korrekció</td><td>nem</td><td>igen</td><td>kis minta, sok paraméter (k/n &gt; kb. 1/40)</td></tr>
    <tr><td>BIC</td><td>ln n</td><td>igen</td><td>nem</td><td>a releváns változók, a valódi rend azonosítása; ritka modellek</td></tr>
    <tr><td>Hannan–Quinn</td><td>2·ln ln n</td><td>igen</td><td>nem</td><td>VAR- és ARMA-rend választása (köztes büntetés)</td></tr>
    <tr><td>Keresztvalidáció</td><td>nincs képlet, közvetlen mérés</td><td>leave-one-out: nem</td><td>igen (az AIC-vel aszimptotikusan egyenértékű)</td><td>bármilyen modell, nem likelihood-alapú módszerek (Lasso, fák)</td></tr>
    <tr><td>Validációs minta</td><td>nincs képlet</td><td>nem</td><td>közelítőleg</td><td>nagy adat, sok modell; kis mintán zajos</td></tr>
  </tbody>
</table>
<div class="tiles">
  <div class="tile t1"><strong>Pénzügyi előrejelzés</strong><p>Hozam-, volatilitás- vagy kockázati előrejelzéshez az AIC (vagy keresztvalidáció) a természetes választás: a cél a legkisebb mintán kívüli hiba, és a valóság úgysem egy véges VAR.</p></div>
  <div class="tile t2"><strong>Hálózatok, ritka struktúra</strong><p>Granger-hálózatnál vagy változószelekciónál, ahol a nem nulla kapcsolatok azonosítása a cél, a BIC (például a Lasso λ-jának választására) kevesebb hamis élt ad.</p></div>
  <div class="tile t3"><strong>Lasso és információs kritériumok</strong><p>A Lasso szabadságfoka a nem nulla együtthatók száma, így az AIC és a BIC a λ hangolására is használható. Idősoron ez gyakran jobb, mint a véletlen keresztvalidáció, amely a jövőből „szivárogtatna” információt.</p></div>
</div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">8</span>Gyakori hibák</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Különböző mintán becsült modellek összevetése</span><p>Késleltetések vagy hiányzó adatok miatt eltérő n mellett az AIC-értékek nem összevethetők. Minden jelöltet ugyanazon a megfigyeléshalmazon kell becsülni.</p></div>
  <div class="fcard"><span class="flabel">y és ln y modellek AIC-jének összevetése</span><p>Más a függő változó, más a likelihood skálája. Transzformált függő változónál korrekció kell, vagy mintán kívüli hibát kell összevetni.</p></div>
  <div class="fcard"><span class="flabel">Az AIC abszolút értékének értelmezése</span><p>Az AIC-nek csak a különbségei jelentenek valamit. Egy „−250-es AIC” önmagában se nem jó, se nem rossz.</p></div>
  <div class="fcard"><span class="flabel">A kiválasztott modell hibájának a tanuló mintán való közlése</span><p>A választás maga is illesztés: a győztes modell mintán belüli hibája kétszeresen is optimista. Független teszt minta vagy beágyazott keresztvalidáció kell.</p></div>
  <div class="fcard"><span class="flabel">„A BIC mindig jobb, mert konzisztens”</span><p>A konzisztencia csak akkor ér valamit, ha a valódi modell a jelöltek között van. Előrejelzésnél és bonyolult valóságnál a BIC rendszeresen túl kicsi modellt választ.</p></div>
  <div class="fcard"><span class="flabel">Kiválasztás utáni naiv következtetés</span><p>A kritérium által kiválasztott modell együtthatóinak szokásos standard hibái és p-értékei túl optimisták, mert a választás az adatokon alapult (post-selection inference; lásd a <a href="#/oko/lasso">Regularizáció</a> és a <a href="#/oko/phacking">p-hacking</a> fejezetet).</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">9</span>Gyakorlás</h2>
<div class="quiz">
<details><summary>Írd fel az AIC és a BIC képletét, és magyarázd meg a tagjaikat!</summary>
<div class="ans">$\text{AIC} = 2k - 2\ln\hat L$, $\text{BIC} = k\ln n - 2\ln\hat L$, ahol k a becsült paraméterek száma, n a mintaméret, $\hat L$ a maximalizált likelihood. Az első tag a komplexitás büntetése, a második az illeszkedés (kisebb érték jobb). A BIC paraméterenként ln n-nel büntet, ami n ≥ 8 esetén nagyobb a 2-nél, ezért kisebb modellt választ.</div></details>
<details><summary>Mi a direkt és az indirekt megközelítés a modellválasztásban?</summary>
<div class="ans">Direkt: a mintát tanuló és validációs részre bontjuk, a modelleket a tanuló részen becsüljük, és a validációs részen mért előrejelzési hiba (RMSE) alapján választunk. Indirekt: minden modellt a teljes mintán becsülünk, és a mintán belüli illeszkedést a komplexitás büntetésével korrigáljuk (AIC, BIC). A Lasso harmadik útként λ-t választ keresztvalidációval.</div></details>
<details><summary>Mit jelent a konzisztencia, a hatékonyság és a minimax tulajdonság?</summary>
<div class="ans">Konzisztens: a valódi modell kiválasztásának valószínűsége 1-hez tart, ha n → ∞. Hatékony: a kiválasztott modell átlagos mintán kívüli négyzetes hibája aszimptotikusan a jelöltek közül elérhető legkisebb. Minimax: a modellválasztás legnagyobb lehetséges kockázatát minimalizálja.</div></details>
<details><summary>Miért nem konzisztens az AIC, és miért az a BIC?</summary>
<div class="ans">A konzisztenciához a büntetésnek végtelenhez kell tartania n-nel. Az AIC büntetése fix 2 paraméterenként, ami egy rögzített (kb. 15,7%-os) szignifikanciaszintű likelihood-hányados próbának felel meg: fölösleges paramétereket n-től függetlenül pozitív eséllyel tart meg. A BIC ln n büntetése nő, a rejtett szignifikanciaszint nullához tart, a valódi hatások LR-statisztikája viszont n-nel arányosan nő, így azokat előbb-utóbb beveszi. Feltétel: a valódi modell a jelöltek között van, és véges sok paramétere van.</div></details>
<details><summary>Mikor jobb az AIC a BIC-nél?</summary>
<div class="ans">Ha a valódi modell nincs a jelöltek között vagy végtelen dimenziós, és a cél az előrejelzés: ekkor az AIC aszimptotikusan hatékony, a BIC nem. Véges mintán az AIC legrosszabb esetbeli kockázata is kisebb (minimax): nem választ nagyon rossz modellt, míg a BIC a közepes erősségű hatásokat gyakran kihagyja.</div></details>
<details><summary>Az órai kísérletben (y = x₁ + 0,2x₂ + 0,2x₃, 12 modell) mit mutat a valódi modell kiválasztási aránya a mintaméret függvényében?</summary>
<div class="ans">A BIC aránya 1-hez tart (n = 400 körül már kb. 99%), az AIC-é kb. 70–73%-on stagnál, mert a maradék esetekben fölöslegesen nagy (8–12.) modellt választ. Kis mintán (n = 50) mindkettő gyakran hibázik, a BIC inkább alulillesztéssel, az AIC inkább túlillesztéssel.</div></details>
<details><summary>Miért optimista a tanuló minta hibája, és mekkora a torzítás lineáris regresszióban?</summary>
<div class="ans">Mert a becslés a minta zajához is igazodik. A várható tanuló MSE σ²(n − k − 1)/n, a várható mintán kívüli MSE kb. σ²(1 + (k + 1)/n); a különbség kb. 2(k + 1)σ²/n. Ezt a korrekciót adja hozzá Mallows Cp-je, és log-likelihood skálán az AIC 2k tagja.</div></details>
</div>
</section>
`;

  KT.topics['oko/ic'] = {
    glossary: {
      defs: {
        aic: ['AIC (Akaike-féle információs kritérium)', '2k − 2 ln L (L a maximalizált likelihood). A várható mintán kívüli log-likelihood becslése; a legkisebb értékű modellt választjuk. Hatékony, de nem konzisztens.'],
        aicc: ['AICc (kismintás AIC)', 'AIC + 2k(k + 1)/(n − k − 1): kis mintán, sok paraméternél pontosabb; nagy n-nél az AIC-hez tart.'],
        bic: ['BIC (Schwarz-féle kritérium)', 'k·ln n − 2 ln L: a modell posterior valószínűségének közelítése. Konzisztens, ha a valódi modell a jelöltek között van.'],
        hq: ['HQ (Hannan–Quinn)', '2k·ln ln n − 2 ln L: a legkisebb, még konzisztens büntetés.'],
        cp: ['Cp (Mallows)', 'RSS/n + 2(k + 1)σ²/n: a mintán kívüli MSE torzítatlan becslése lineáris regresszióban; az AIC rokona.'],
        lnL: ['ln L (maximalizált log-likelihood)', 'A log-likelihood értéke a maximum likelihood becslésnél; normális hibájú regresszióban −(n/2)(ln 2π + ln(RSS/n) + 1).'],
        L: ['L (maximalizált likelihood)', 'Az adatok valószínűsége (sűrűsége) a becsült paraméterek mellett.'],
        k: ['k (paraméterek, illetve változók száma)', 'Az AIC és a BIC képletében a becsült paraméterek száma; az ábrákon a magyarázó változók száma (a konstanssal és σ-val K = k + 2 paraméter, ahogy az R számolja).'],
        K: ['K (paraméterek száma, R-konvenció)', 'K = k + 2: k meredekség, a konstans és a hiba varianciája.'],
        n: ['n (mintaméret)', 'A becsléshez felhasznált megfigyelések száma.'],
        d: ['d (paraméterek különbsége)', 'Két egymásba ágyazott modell paraméterszámának különbsége; a χ²-eloszlás szabadságfoka.'],
        rss: ['RSS', 'Residual sum of squares: a reziduumok négyzetösszege.'],
        mse: ['MSE', 'Mean squared error: az előrejelzési hibák négyzetének átlaga.'],
        rmse: ['RMSE', 'Az MSE négyzetgyöke, y mértékegységében.'],
        sigma: ['σ² (zajvariancia)', 'Az ε hibatag varianciája: az előrejelzés elkerülhetetlen hibája.'],
        sigS: ['σ_S² (kimaradt hatásokkal növelt zaj)', 'σ² plusz a modellből kimaradó változók együtthatóinak négyzetösszege (független, egységnyi szórású x-ek mellett).'],
        sighat: ['becsült σ²', 'A zajvariancia becslése, például a legnagyobb modell reziduumaiból.'],
        beta: ['βⱼ (valódi együttható)', 'A j-edik változó valódi hatása; β₀ a konstans.'],
        bhat: ['becsült együttható', 'Az OLS-becslés; a modellből kihagyott változóké 0.'],
        b3: ['b, b₃, b₄ (szimulált hatás)', 'A szimulációkban állítható együttható: x₃, illetve x₄ valódi hatása.'],
        x: ['xⱼ (magyarázó változó)', 'Az órai példában x₁…x₈ független standard normális változók, amelyek közül csak x₁, x₂, x₃ (és x₄) hat y-ra.'],
        y: ['y (függő változó)', 'Az előrejelzendő változó; y₀ egy új megfigyelés.'],
        eps: ['ε (hibatag)', 'Normális eloszlású zaj, szórása σ.'],
        chi: ['χ² (khi-négyzet eloszlás)', 'd szabadságfokú khi-négyzet eloszlás: egymásba ágyazott modellek LR-statisztikájának eloszlása, ha a szűkebb modell igaz.'],
        LR: ['LR (likelihood-hányados statisztika)', '2(ln L_bővebb − ln L_szűkebb): mennyivel javítja a bővebb modell a log-likelihoodot.'],
        alpha: ['α (rejtett szignifikanciaszint)', 'Annak valószínűsége, hogy a kritérium egy fölösleges paramétert megtart, ha a szűkebb modell az igaz.'],
        S: ['Sⱼ (részösszeg)', 'Az első j fölösleges változó által hozott χ²(1) eloszlású LR-növekmények összege.'],
        M: ['M (modell)', 'M₀ a valódi modell, a kalapos M a kritérium által választott; p(y|M) a modell marginális likelihoodja.'],
        theta: ['θ (paramétervektor)', 'A modell paraméterei; becslése a maximum likelihood becslés.'],
        thetahat: ['θ becslése', 'A maximum likelihood becslés.'],
        prior: ['π(θ) (prior)', 'A paraméterek a priori eloszlása a bayesi levezetésben.'],
        R: ['R (kockázat)', 'A várható veszteség, itt n-szeres többlet előrejelzési hiba σ²-tel osztva; függ a valódi b-től.'],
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
        ['információs kritérium', 'Információs kritérium', 'Modellválasztási mérték: illeszkedés (log-likelihood) mínusz a komplexitás büntetése. A legkisebb értékű modellt választjuk.'],
        ['log-likelihood', 'Log-likelihood', 'A likelihood logaritmusa; független megfigyeléseknél az egyes megfigyelések log-sűrűségeinek összege.'],
        ['túlillesztés', 'Túlillesztés', 'A modell bonyolultabb a szükségesnél: a tanuló mintán jól, új adaton rosszul teljesít.'],
        ['alulillesztés', 'Alulillesztés', 'Egy valódi hatás kimarad a modellből, ezért a modell torzított.'],
        ['konzisztens', 'Konzisztens modellválasztás', 'A valódi modell kiválasztásának valószínűsége 1-hez tart, ha n → ∞.'],
        ['konzisztencia', 'Konzisztens modellválasztás', 'A valódi modell kiválasztásának valószínűsége 1-hez tart, ha n → ∞.'],
        ['hatékony', 'Hatékony modellválasztás', 'A kiválasztott modell átlagos mintán kívüli négyzetes hibája aszimptotikusan a jelöltek közül elérhető legkisebb.'],
        ['minimax', 'Minimax tulajdonság', 'Az eljárás a legrosszabb esetbeli kockázatot minimalizálja.'],
        ['Kullback–Leibler', 'Kullback–Leibler-eltérés', 'Két eloszlás közötti információs „távolság”: E_g[ln g − ln f].'],
        ['egymásba ágyazott', 'Egymásba ágyazott modellek', 'A kisebb modell a nagyobb speciális esete (néhány együttható nullára rögzítve).'],
        ['likelihood-hányados', 'Likelihood-hányados próba', '2(ln L_bő − ln L_sz) összevetése a χ²(d) eloszlással.'],
        ['validációs minta', 'Validációs minta', 'A modellválasztásra félretett rész.'],
        ['tanuló minta', 'Tanuló minta', 'A paraméterbecslésre használt rész.'],
        ['teszt minta', 'Teszt minta', 'A végső, egyszeri értékelésre félretett rész, amelyet a választáshoz nem használunk.'],
        ['keresztvalidáci', 'Keresztvalidáció', 'A minta K részre osztása; minden részt egyszer validációra használunk, és a hibákat átlagoljuk.'],
        ['Laplace-közelítés', 'Laplace-közelítés', 'Egy éles csúcsú függvény integráljának közelítése a csúcs körüli másodrendű sorfejtéssel; a BIC levezetésének eszköze.'],
        ['marginális likelihood', 'Marginális likelihood', 'p(y|M) = ∫ L(θ) π(θ) dθ: a modell bizonyítéka a bayesi modellválasztásban.'],
        ['orákulum', 'Orákulum', 'Elméleti viszonyítási pont, amely ismeri a valódi paramétereket, és mindig a várhatóan legjobb modellt választja.'],
        ['Lasso', 'Lasso', 'Hibanégyzetösszeg + λΣ|βⱼ|: zsugorít és változót szelektál (Tibshirani 1996).'],
        ['Monte Carlo', 'Monte Carlo-szimuláció', 'Egy eljárás tulajdonságainak vizsgálata sok, ismert modellből generált mintán.'],
        ['heteroszkedaszticit', 'Heteroszkedaszticitás', 'A hibatag varianciája nem állandó.'],
        ['post-selection', 'Kiválasztás utáni következtetés', 'A kiválasztott modell szokásos standard hibái túl optimisták, mert a választás ugyanazon az adaton történt.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizThree(c.querySelector('#viz-three')); vizOpt(c.querySelector('#viz-opt')); vizPen(c.querySelector('#viz-pen'));
      vizCons(c.querySelector('#viz-cons')); vizEff(c.querySelector('#viz-eff')); vizRisk(c.querySelector('#viz-risk'));
      wireJumps(c);
    },
  };
})();
