/* Pénzügyi ökonometria · 6. fejezet: Granger-okság. Lead-lag kapcsolatok és VAR, a Granger-próba (LR és F),
   méret és erő szimulációval, kétváltozós kontra többváltozós próba (közvetett hatás, közös ok), Granger-oksági hálózatok és Lasso-VAR.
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

  // ---------- VAR-szimuláció és Granger-próba ----------
  // B: J×J együtthatómátrix (y_t = B y_{t−1} + ε_t), L: a hibakovariancia Cholesky-tényezője (vagy null: egységmátrix)
  function simVAR(B, n, g, L, burn = 100) {
    const J = B.length; let y = new Array(J).fill(0); const out = [];
    for (let t = 0; t < n + burn; t++) { const e = L ? mvn(L, g) : B.map(() => normal(g)); y = B.map((r, i) => r.reduce((s, v, j) => s + v * y[j], 0) + e[i]); if (t >= burn) out.push(y); }
    return out;
  }
  // a VAR(1) stabilitása: a B mátrix (2×2 esetben zárt alakban) legnagyobb sajátértékének abszolútértéke
  function rho2(B) { const tr = B[0][0] + B[1][1], det = B[0][0] * B[1][1] - B[0][1] * B[1][0], disc = tr * tr / 4 - det;
    return disc >= 0 ? Math.max(Math.abs(tr / 2 + Math.sqrt(disc)), Math.abs(tr / 2 - Math.sqrt(disc))) : Math.sqrt(det); }
  // az i-edik egyenlet tervezőmátrixa: a cols változók 1..p késleltetései, a t = start..T−1 időpontokra
  function lagX(Y, cols, p, start) { const X = [], y = []; return { X, y, fill(i) { for (let t = start; t < Y.length; t++) { const r = []; cols.forEach(c => { for (let l = 1; l <= p; l++) r.push(Y[t - l][c]); }); X.push(r); y.push(Y[t][i]); } return this; } }; }
  function rssOf(X, y) { const f = ols(X, y); return f ? f.s2 * (y.length - X[0].length - 1) : NaN; }
  // momentumok gyorsan: X = [1, a cols változók 1..p késleltetései], t = start..T−1; XtX, Xᵀy_m és y_mᵀy_l a ys változókra
  function lagMom(Y, cols, p, start, ys) {
    const k = 1 + cols.length * p, A = Array.from({ length: k }, () => new Float64Array(k)), Xy = ys.map(() => new Float64Array(k)), yy = ys.map(() => new Float64Array(ys.length)), r = new Float64Array(k);
    let T = 0;
    for (let t = start; t < Y.length; t++) { r[0] = 1; let q = 1; for (const c of cols) for (let l = 1; l <= p; l++) r[q++] = Y[t - l][c]; T++;
      for (let a = 0; a < k; a++) { const ra = r[a], Aa = A[a]; for (let b = a; b < k; b++) Aa[b] += ra * r[b]; }
      ys.forEach((m, u) => { const v = Y[t][m], Xu = Xy[u]; for (let a = 0; a < k; a++) Xu[a] += r[a] * v; ys.forEach((m2, w) => { yy[u][w] += v * Y[t][m2]; }); }); }
    for (let a = 0; a < k; a++) for (let b = 0; b < a; b++) A[a][b] = A[b][a];
    return { A: A.map(x => Array.from(x)), Xy, yy, T, k };
  }
  // reziduum-keresztszorzatok: e_uᵀe_w = y_uᵀy_w − (Xᵀy_u)ᵀ(XᵀX)⁻¹Xᵀy_w
  function resCross(M) { const Q = inv(M.A); if (!Q) return null; const B = M.Xy.map(v => Q.map(row => row.reduce((s, q, j) => s + q * v[j], 0)));
    return M.yy.map((row, u) => row.map((v, w) => v - B[u].reduce((s, q, j) => s + q * M.Xy[w][j], 0))); }
  // Granger-próba: okozza-e j az i-t, a ctrl változók késleltetéseit is bevonva; p késleltetés
  function granger(Y, i, j, p, ctrl = [], start) {
    const s = start ?? p, own = [i].concat(ctrl.filter(c => c !== i && c !== j));
    const MU = lagMom(Y, own.concat([j]), p, s, [i]), MR = lagMom(Y, own, p, s, [i]), T = MU.T, ku = MU.k;
    const rssU = resCross(MU)[0][0], rssR = resCross(MR)[0][0], LR = T * Math.log(rssR / rssU), Fs = ((rssR - rssU) / p) / (rssU / (T - ku));
    return { rssU, rssR, T, ku, LR, F: Fs, pLR: pChi(LR, p), pF: pF(Fs, p, T - ku) };
  }
  // késleltetés-választás AIC-vel (vars::VARselect logikája: közös minta, ln det Σ + 2pK²/T)
  function aicLag(Y, cols, pmax = 5) {
    let best = 1, bv = Infinity;
    for (let p = 1; p <= pmax; p++) {
      const M = lagMom(Y, cols, p, pmax, cols), E = resCross(M), T = M.T, K = cols.length, S = E.map(r => r.map(v => v / T));
      const det = K === 2 ? S[0][0] * S[1][1] - S[0][1] * S[1][0] : S[0][0];
      const aic = Math.log(det) + 2 * p * K * K / T; if (aic < bv) { bv = aic; best = p; }
    }
    return best;
  }


  // ---------- 1. Lead-lag kapcsolat egy kétváltozós VAR(1)-ben ----------
  const ccf = (a, b, k) => { // corr(a_{t−k}, b_t)
    const n = a.length, x = [], y = []; for (let t = Math.max(0, k); t < n + Math.min(0, k); t++) { x.push(a[t - k]); y.push(b[t]); }
    const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0; x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; syy += (y[i] - my) ** 2; }); return sxy / Math.sqrt(sxx * syy);
  };
  function vizLead(root) {
    const f = frame(root, 'Ki vezet, ki követ? Két idősor egy VAR(1)-modellben', 'y₁ₜ = φ·y₁,ₜ₋₁ + δ·y₂,ₜ₋₁ + ε₁ₜ és y₂ₜ = γ·y₁,ₜ₋₁ + φ·y₂,ₜ₋₁ + ε₂ₜ, 400 időpont. Bal oldalon az utolsó 100 megfigyelés, jobb oldalon a keresztkorreláció: mennyire együtt mozog y₂ a k periódussal korábbi y₁-gyel. Ha a csúcs pozitív k-nál van, y₁ „vezet”. A két hibatag egyidejű korrelációja ρ.');
    const go = later(() => upd());
    const sP = slider(f.ctr, { label: 'saját tehetetlenség φ', min: 0, max: 0.95, step: 0.05, value: 0.6, format: n2 }, () => go());
    const sG = slider(f.ctr, { label: 'y₁ hatása y₂-re γ', min: -0.5, max: 0.5, step: 0.05, value: 0.3, format: n2 }, () => go());
    const sD = slider(f.ctr, { label: 'y₂ hatása y₁-re δ', min: -0.5, max: 0.5, step: 0.05, value: 0, format: n2 }, () => go());
    const sR = slider(f.ctr, { label: 'egyidejű hibakorreláció ρ', min: -0.8, max: 0.8, step: 0.1, value: 0, format: n1 }, () => go());
    const sS = slider(f.ctr, { label: 'minta sorszáma', min: 1, max: 20, step: 1, value: 1, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const phi = sP.value, gm = sG.value, dl = sD.value, rho = sR.value, B = [[phi, dl], [gm, phi]], lam = rho2(B), n = 400;
      if (lam >= 0.995) { Lp.innerHTML = Rp.innerHTML = `<p class="viz-note">Ezekkel az együtthatókkal a rendszer nem stacionárius (a B mátrix legnagyobb sajátértékének abszolútértéke ${n2(lam)} ≥ 1): a sokkok nem halnak el, a sorok felrobbannak. Csökkentsd φ-t vagy a kereszthatásokat.</p>`; f.out.innerHTML = '<span>nem stacionárius beállítás</span>'; f.calc.innerHTML = ''; return; }
      const Y = simVAR(B, n, rng(70 + 13 * sS.value), chol([[1, rho], [rho, 1]])), y1 = Y.map(r => r[0]), y2 = Y.map(r => r[1]);
      const last = Y.slice(n - 100), all = last.flat(), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.06;
      draw(Lp, { width: 380, height: 300, autoFit: false, x: { domain: [n - 100, n], label: 'idő t', format: n0, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'érték', format: n1 },
        legend: [{ label: 'y₁', color: C1 }, { label: 'y₂', color: C2 }],
        series: [{ type: 'line', data: last.map((r, k) => [n - 100 + k, r[0]]), color: C1, width: 1.8, name: 'y₁' }, { type: 'line', data: last.map((r, k) => [n - 100 + k, r[1]]), color: C2, width: 1.8, name: 'y₂' }],
        tooltip: (q, se) => `${se.name}, t = ${q[0]}<br>${n2(q[1])}` });
      const ks = Array.from({ length: 17 }, (_, i) => i - 8), cc = ks.map(k => ccf(y1, y2, k)), band = 2 / Math.sqrt(n), ymax = Math.max(0.3, ...cc.map(Math.abs)) * 1.1;
      let pk = 0; cc.forEach((v, i) => { if (Math.abs(v) > Math.abs(cc[pk])) pk = i; });
      draw(Rp, { width: 380, height: 300, autoFit: false, x: { domain: [-8.6, 8.6], label: 'k (pozitív: y₁ korábban)', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 9 }, y: { domain: [-ymax, ymax], label: 'corr(y₁,ₜ₋ₖ, y₂,ₜ)', format: n1 },
        legend: [{ label: 'keresztkorreláció', color: C4 }, { label: '±2/√n sáv', color: MUTED }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 0.8 }, { type: 'hline', value: band, color: MUTED, dash: '4 4' }, { type: 'hline', value: -band, color: MUTED, dash: '4 4' }]
          .concat(ks.map((k, i) => ({ type: 'segment', from: [k, 0], to: [k, cc[i]], color: C4, width: 2.4 })))
          .concat([{ type: 'points', data: ks.map((k, i) => [k, cc[i]]), color: C4, r: 4, name: 'keresztkorreláció' }]),
        tooltip: q => `k = ${q[0]}<br>korreláció: ${n3(q[1])}` });
      const kpk = ks[pk];
      f.out.innerHTML = `<span>max |sajátérték|: <b>${n3(lam)}</b> (stacionárius)</span><span>legerősebb együttmozgás: <b>k = ${kpk}</b> (${n2(cc[pk])})</span><span>egyidejű (k = 0): <b>${n2(cc[8])}</b></span>`;
      explain(f.calc, null, [
        ['A VAR(1) (vektor-autoregresszió) minden változót a saját és a többi változó egy periódussal korábbi értékére regresszál. Mátrixosan:', String.raw`\begin{pmatrix} y_{1,t} \\ y_{2,t}\end{pmatrix} = \begin{pmatrix} ${F(phi, 2)} & ${F(dl, 2)} \\ ${F(gm, 2)} & ${F(phi, 2)} \end{pmatrix}\begin{pmatrix} y_{1,t-1} \\ y_{2,t-1}\end{pmatrix} + \begin{pmatrix} \varepsilon_{1,t} \\ \varepsilon_{2,t}\end{pmatrix}, \qquad \mathrm{corr}(\varepsilon_{1,t}, \varepsilon_{2,t}) = ${F(rho, 1)}`],
        ['A rendszer akkor stacionárius (a sokkok hatása elhal, az átlag és a szórás időben állandó), ha a B mátrix minden sajátértékének abszolútértéke 1-nél kisebb. Itt:', String.raw`\max_k |\mu_k(B)| = ${F(lam, 3)} \lt 1`],
        [`A keresztkorreláció k-adik tagja az y₂ mostani és az y₁ k periódussal korábbi értékének korrelációja. Ha γ ≠ 0, az y₁ múltja előre jelzi y₂ jövőjét, ezért pozitív k-knál kiugrik. Független sorok esetén a minta-keresztkorreláció nagyjából ±2/√n = ±${n3(band)} sávon belül marad.`, String.raw`r(k) = \mathrm{corr}\big(y_{1,t-k},\ y_{2,t}\big), \qquad r(${kpk}) = ${F(cc[pk], 3)}`],
        ['Az egyidejű hibakorreláció (ρ) a k = 0 tagot emeli meg: a két sor ugyanabban a periódusban együtt mozog, de egyik sem jelzi előre a másikat. A Granger-okság csak a késleltetett (k ≥ 1) kapcsolatot méri; az egyidejű együttmozgás a hibák kovarianciamátrixában jelenik meg (lásd a Diebold–Yilmaz fejezetet).', String.raw`r(0) = ${F(cc[8], 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. A Granger-próba egy mintán ----------
  function vizTest(root) {
    const f = frame(root, 'A Granger-próba lépésről lépésre: szűkebb és bővebb modell', 'Az órai adatgeneráló folyamat: y₁ₜ = 0,6·y₁,ₜ₋₁ + ε₁ₜ és y₂ₜ = γ·y₁,ₜ₋₁ + 0,6·y₂,ₜ₋₁ + ε₂ₜ, vagyis y₁ Granger-okozza y₂-t (ha γ ≠ 0), fordítva nem. Mindkét irányt teszteljük M késleltetéssel. Bal oldalon a χ²(M) eloszlás sűrűsége, a 5%-os elutasítási tartománnyal és a két próbastatisztikával.');
    const go = later(() => upd());
    const sG = slider(f.ctr, { label: 'y₁ hatása y₂-re γ', min: 0, max: 0.3, step: 0.01, value: 0.1, format: n2 }, () => go());
    const sN = slider(f.ctr, { label: 'idősor hossza T', min: 50, max: 1000, step: 50, value: 400, format: n0 }, () => go());
    const sM = slider(f.ctr, { label: 'késleltetések száma M', min: 1, max: 5, step: 1, value: 1, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'minta sorszáma', min: 1, max: 30, step: 1, value: 1, format: n0 }, () => go());
    f.plot.innerHTML = '<div></div><div></div>'; const [Lp, Rp] = [f.plot.children[0], f.plot.children[1]];
    function upd() {
      const gm = sG.value, n = sN.value, M = sM.value, Y = simVAR([[0.6, 0], [gm, 0.6]], n, rng(300 + 17 * sS.value), null);
      const a = granger(Y, 1, 0, M), b = granger(Y, 0, 1, M), crit = chiInv(0.05, M), xmax = Math.max(crit * 2.2, a.LR * 1.1, b.LR * 1.1, 6);
      const xs = Array.from({ length: 241 }, (_, i) => 0.0001 + i * xmax / 240), dens = xs.map(x => [x, chiPdf(x, M)]), top = Math.min(Math.max(...dens.map(d => d[1])), M === 1 ? 1.2 : 1);
      draw(Lp, { width: 760, height: 290, autoFit: false, x: { domain: [0, xmax], label: 'próbastatisztika U', format: n1, ticks: 5 }, y: { domain: [0, top * 1.1], label: `χ²(${M}) sűrűség`, format: n2 },
        legend: [{ label: 'U: y₁ → y₂', color: C1 }, { label: 'U: y₂ → y₁', color: C2 }, { label: 'elutasítási tartomány (5%)', color: C4 }],
        series: [{ type: 'area', data: dens.filter(d => d[0] >= crit), color: C4, opacity: 0.3, base: 0 }, { type: 'line', data: dens, color: MUTED, width: 2, name: `χ²(${M})` },
          { type: 'vline', value: crit, color: C4, dash: '4 4' }, { type: 'vline', value: Math.min(a.LR, xmax), color: C1, dash: '1 0', width: 2.2 }, { type: 'vline', value: Math.min(b.LR, xmax), color: C2, dash: '1 0', width: 2.2 }],
        tooltip: q => `U = ${n2(q[0])}<br>sűrűség: ${n3(q[1])}` });
      const row = (lbl, r) => `<tr><td>${lbl}</td><td>${n2(r.rssR)}</td><td>${n2(r.rssU)}</td><td>${n2(r.LR)}</td><td>${n2(r.F)}</td><td>${r.pF < 0.0001 ? '&lt; 0,0001' : num(4)(r.pF)}</td><td>${r.pF < 0.05 ? 'elvetjük' : 'nem vetjük el'}</td></tr>`;
      Rp.innerHTML = `<div style="font-size:13px;color:var(--text-secondary);margin:10px 0 6px">A két próba (M = ${M}, T = ${a.T} felhasznált megfigyelés)</div><table class="t"><thead><tr><th>H₀ (nincs Granger-okság)</th><th>RSS szűkebb</th><th>RSS bővebb</th><th>U (LR)</th><th>F</th><th>p (F)</th><th>döntés 5%-on</th></tr></thead><tbody>${row('y₁ nem okozza y₂-t', a)}${row('y₂ nem okozza y₁-et', b)}</tbody></table>`;
      f.out.innerHTML = `<span>y₁ → y₂: U = <b>${n2(a.LR)}</b>, ${a.pF < 0.0001 ? 'p &lt; <b>0,0001</b>' : 'p = <b>' + num(4)(a.pF) + '</b>'}</span><span>y₂ → y₁: U = <b>${n2(b.LR)}</b>, p = <b>${num(4)(b.pF)}</b></span><span>kritikus érték: <b>${n2(crit)}</b></span>`;
      explain(f.calc, null, [
        [`A „y₁ nem Granger-okozza y₂-t” nullhipotézis tesztjéhez két regressziót futtatunk y₂-re. A bővebb modellben y₂ saját és y₁ múltbeli értékei is szerepelnek (M = ${M} késleltetéssel), a szűkebben csak a saját múltja:`, String.raw`\text{bővebb: } y_{2,t} = c_1 + \sum_{s=1}^{M}\phi_s y_{2,t-s} + \sum_{s=1}^{M}\gamma_s y_{1,t-s} + \epsilon_{1,t}, \qquad \text{szűkebb: } y_{2,t} = c_2 + \sum_{s=1}^{M}\alpha_s y_{2,t-s} + \epsilon_{2,t}`],
        [`Ha y₁ múltja nem segít, a két modell maradék varianciája közel azonos. Az órai próbastatisztika a két becsült hibavariancia (\\(\\hat\\sigma^2 = \\text{RSS}/T\\)) arányának logaritmusa, T-szeresen; H₀ mellett aszimptotikusan χ²(M) eloszlású (likelihood-hányados próba):`, String.raw`U = T\ln\frac{\hat\sigma^2_{\text{szűkebb}}}{\hat\sigma^2_{\text{bővebb}}} = ${a.T}\cdot\ln\frac{${F(a.rssR, 2)}}{${F(a.rssU, 2)}} = ${F(a.LR, 3)}`],
        [`Elutasítjuk H₀-t, ha U nagyobb a χ²(M) eloszlás 95%-os kvantilisénél. ${a.LR > crit ? 'Itt elutasítjuk: y₁ múltja szignifikánsan javítja y₂ előrejelzését.' : 'Itt nem utasítjuk el: ezen a mintán y₁ múltja nem javít szignifikánsan y₂ előrejelzésén' + (gm > 0 ? ', pedig a valódi γ nem nulla (másodfajú hiba; kis γ-nál hosszabb idősor kell).' : '.')}`, String.raw`U = ${F(a.LR, 3)}\ ${a.LR > crit ? String.raw`\gt` : String.raw`\le`}\ \chi^2_{0{,}95}(${M}) = ${F(crit, 3)}, \qquad p = ${a.pLR < 0.0001 ? String.raw`\lt 0{,}0001` : F(a.pLR, 4)}`],
        ['Kis mintában pontosabb az F-próba (a vars csomag causality függvénye és az lmtest::grangertest is ezt adja), amely a hibanégyzetösszegek különbségét a szabadságfokokkal skálázza:', String.raw`F = \frac{(\text{RSS}_{\text{sz}} - \text{RSS}_{\text{b}})/M}{\text{RSS}_{\text{b}}/(T - ${a.ku})} = ${F(a.F, 3)} \sim F(${M},\ ${a.T - a.ku}), \qquad p = ${a.pF < 0.0001 ? String.raw`\lt 0{,}0001` : F(a.pF, 4)}`],
        [`A fordított irányban (y₂ → y₁) a valódi hatás nulla, így az U statisztika csak a véletlen miatt tér el nullától: ${n3(b.LR)}, p = ${num(4)(b.pF)}. Ennél a mintánál ${b.pF < 0.05 ? 'mégis elutasítjuk (első fajú hiba, 5% eséllyel előfordul).' : 'helyesen nem utasítjuk el.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 3. Méret és erő szimulációval (órai kísérlet) ----------
  const NS = [50, 100, 200, 400, 800];
  function vizPower(root) {
    const f = frame(root, 'Méret és erő: mennyire megbízható a Granger-próba? (200 szimuláció mintánként)', 'Az órai kísérlet: ugyanaz a DGP, mint fent, a minta hossza 50, 100, 200, 400 és 800. Az erő az y₁ → y₂ irányú (valódi) Granger-okság kimutatásának aránya, a méret (size) a nem létező y₂ → y₁ okság hamis kimutatásának aránya. Mindkettőt két változatban: ismert késleltetéssel (M = 1) és az AIC által 1–5 közül választott késleltetéssel.');
    const go = later(() => { f.out.innerHTML = '<span>szimuláció fut…</span>'; setTimeout(upd, 30); });
    const sG = slider(f.ctr, { label: 'y₁ hatása y₂-re γ', min: 0, max: 0.3, step: 0.01, value: 0.05, format: n2 }, () => go());
    const sA = slider(f.ctr, { label: 'szignifikanciaszint α', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: n2 }, () => go());
    function upd() {
      const gm = sG.value, al = sA.value, R = 200, g = rng(9), res = NS.map(() => ({ pk: 0, sk: 0, pa: 0, sa: 0, lag: 0 }));
      NS.forEach((n, ni) => { for (let r = 0; r < R; r++) { const Y = simVAR([[0.6, 0], [gm, 0.6]], n, g, null), q = res[ni];
        q.pk += (granger(Y, 1, 0, 1).pF < al ? 1 : 0) / R; q.sk += (granger(Y, 0, 1, 1).pF < al ? 1 : 0) / R;
        const p = aicLag(Y, [0, 1], 5); q.lag += p / R; q.pa += (granger(Y, 1, 0, p).pF < al ? 1 : 0) / R; q.sa += (granger(Y, 0, 1, p).pF < al ? 1 : 0) / R; } });
      const L = [['pk', 'erő, M = 1', C1], ['pa', 'erő, AIC-vel választott M', C3], ['sk', 'méret, M = 1', C2], ['sa', 'méret, AIC-vel választott M', C4]];
      draw(f.plot, { width: 760, height: 360, autoFit: false, x: { domain: [-0.3, 4.3], label: 'idősor hossza T', format: v => (Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 4 ? n0(NS[Math.round(v)]) : ''), ticks: 5 }, y: { domain: [0, 1.02], label: 'elutasítási arány', format: v => num(0)(100 * v) + '%' },
        legend: L.map(([, l, c]) => ({ label: l, color: c })).concat([{ label: `α = ${n2(al)}`, color: MUTED }]),
        series: [{ type: 'hline', value: al, color: MUTED, dash: '4 4' }].concat(L.flatMap(([k, l, c]) => [{ type: 'line', data: res.map((q, i) => [i, q[k]]), color: c, width: 2.4, name: l }, { type: 'points', data: res.map((q, i) => [i, q[k]]), color: c, r: 4.5, name: l }])),
        tooltip: (q, se) => `T = ${NS[q[0]]}<br>${se.name}: ${pc(q[1], 1)}` });
      const last = res[4];
      f.out.innerHTML = `<span>erő T = 800-nál: <b>${pc(last.pk, 0)}</b> (M = 1), <b>${pc(last.pa, 0)}</b> (AIC)</span><span>méret T = 800-nál: <b>${pc(last.sk, 1)}</b>, <b>${pc(last.sa, 1)}</b></span><span>átlagosan választott M (T = 50 / 800): <b>${n2(res[0].lag)} / ${n2(last.lag)}</b></span>`;
      const ncp = 800 * gm * gm / (1 - 0.36), pow = 1 - normCdf(normInv(1 - al / 2) - Math.sqrt(ncp)) + normCdf(-normInv(1 - al / 2) - Math.sqrt(ncp));
      explain(f.calc, null, [
        ['A méret (size) az első fajú hiba gyakorisága: milyen arányban utasítjuk el a valójában igaz nullhipotézist. Egy jó próbánál ez közel van α-hoz. Itt az y₂ → y₁ irányú próba H₀-ja igaz, így a szimulált elutasítási arány a méret becslése:', String.raw`\widehat{\text{méret}} = \frac{\#\{p \lt \alpha \mid H_0 \text{ igaz}\}}{200}, \qquad T = 800\text{: } ${F(last.sk, 3)} \ \ (\alpha = ${F(al, 2)})`],
        ['Az erő (power) annak a valószínűsége, hogy egy létező hatást kimutatunk. Kis γ mellett csak hosszú idősoron nagy. Az erő közelítése egy késleltetéssel: a γ becslésének szórása nagyjából \\(\\sqrt{(1 - \\phi^2)/T}\\) (mert y₁ varianciája \\(1/(1 - \\phi^2)\\)), így a t-statisztika várható értéke \\(\\gamma\\sqrt{T/(1 - \\phi^2)}\\):', String.raw`\text{erő}(T = 800) \approx \Phi\Big(\gamma\sqrt{\tfrac{T}{1 - 0{,}36}} - z_{1-\alpha/2}\Big) = ${F(pow, 3)}, \qquad \text{szimulált: } ${F(last.pk, 3)}`],
        [`Ha a késleltetések számát AIC-vel választjuk, néha a szükségesnél többet veszünk be (T = 50-nél átlagosan ${n2(res[0].lag)} késleltetést, holott 1 elég). Ilyenkor a próba M szabadságfokú, és az extra paraméterek elvihetik az erő egy részét; ebben a beállításban az erő T = 800-nál ${pc(last.pa, 0)} az ismert rendű ${pc(last.pk, 0)}-kal szemben, a különbség itt ${Math.abs(last.pa - last.pk) < 0.04 ? 'kicsi, mert nagy mintán az AIC többnyire helyesen 1-et választ' : 'érdemi'}. A méret mindkét változatnál közel marad α-hoz (a 200 szimuláció miatt ±3 százalékpontos ingadozással). Ha viszont a valódi késleltetés hosszabb, mint amit feltételezünk, a fix M = 1-es próba lehet rosszul specifikált: ezért választunk a gyakorlatban információs kritériummal.`, String.raw`\text{AIC}(M) = \ln\det\hat\Sigma_M + \frac{2MK^2}{T}, \quad K = 2`],
      ]);
    }
    go();
  }

  // ---------- 4. Kétváltozós kontra többváltozós próba: közvetett hatás és közös ok ----------
  const NS4 = [100, 250, 500, 1000, 2000];
  function simCC(n, c, g) { let x = 0, y = 0, z1 = 0, z2 = 0; const out = []; for (let t = 0; t < n + 100; t++) { const z = 0.5 * z1 + normal(g), nx = 0.5 * x + c * z1 + normal(g), ny = 0.5 * y + c * z2 + normal(g); x = nx; y = ny; z2 = z1; z1 = z; if (t >= 100) out.push([y, x, z]); } return out; }
  function vizInd(root) {
    const f = frame(root, 'Kihagyott változó az idősorokban: közvetett hatás és közös ok', 'Két forgatókönyv, mindkettőben három változó, de csak kettőt figyelünk. Lánc (az órai, Hué és társai cikkét követő példa): y₂ → y₃ → y₁, közvetlen y₂ → y₁ hatás nincs. Közös ok: z egy periódus késéssel x-et, két periódus késéssel y-t mozgatja, x és y között nincs kapcsolat. Mindkét esetben azt teszteljük, hogy a „bal oldali” változó Granger-okozza-e a jobb oldalit: kétváltozós modellel, illetve a harmadik változót is bevonva. 200 szimuláció mintánként.');
    const go = later(() => { f.out.innerHTML = '<span>szimuláció fut…</span>'; setTimeout(upd, 30); });
    const sc = choice(f, [['lanc', 'Lánc: y₂ → y₃ → y₁'], ['kozos', 'Közös ok: x ← z → y']], 'lanc', () => go());
    const sC = slider(f.ctr, { label: 'a kapcsolatok erőssége c', min: 0.1, max: 0.6, step: 0.05, value: 0.3, format: n2 }, () => go());
    const sP = slider(f.ctr, { label: 'késleltetések száma M', min: 1, max: 3, step: 1, value: 2, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const s = sc(), c = sC.value, M = sP.value, R = 200, g = rng(33), bi = [], mu = [];
      NS4.forEach(n => { let a = 0, b = 0; for (let r = 0; r < R; r++) { const Y = s === 'lanc' ? simVAR([[0.5, 0, c], [0, 0.5, 0], [0, c, 0.5]], n, g, null) : simCC(n, c, g);
        a += (granger(Y, 0, 1, M).pF < 0.05 ? 1 : 0) / R; b += (granger(Y, 0, 1, M, [2]).pF < 0.05 ? 1 : 0) / R; } bi.push(a); mu.push(b); });
      const cs = F(c, 2).replace('{,}', ','), lab = s === 'lanc' ? ['y₂', 'y₁', 'y₃'] : ['x', 'y', 'z'];
      dag(Lp, s === 'lanc' ? { w: 470, h: 250, minScale: 0.65, aria: 'Lánc: y2 okozza y3-at, y3 okozza y1-et',
        nodes: { A: party(90, 190, 'y₂', 'megfigyelt', 'me', 120), B: party(380, 190, 'y₁', 'megfigyelt', 'cp', 120), Cc: party(235, 55, 'y₃', 'kihagyott változó', 'mkt', 170) },
        edges: [{ from: 'A', to: 'Cc', label: 'c = ' + cs, color: 'c1' }, { from: 'Cc', to: 'B', label: 'c = ' + cs, color: 'c1' }, { from: 'A', to: 'B', label: 'nincs közvetlen hatás', color: 'muted', dash: '4 4' }] }
        : { w: 470, h: 250, minScale: 0.65, aria: 'Közös ok: z okozza x-et és y-t',
        nodes: { A: party(90, 190, 'x', 'megfigyelt', 'me', 120), B: party(380, 190, 'y', 'megfigyelt', 'cp', 120), Cc: party(235, 55, 'z', 'kihagyott közös ok', 'mkt', 170) },
        edges: [{ from: 'Cc', to: 'A', label: '1 periódus késés', color: 'c1' }, { from: 'Cc', to: 'B', label: '2 periódus késés', color: 'c1' }, { from: 'A', to: 'B', label: 'nincs kapcsolat', color: 'muted', dash: '4 4' }] });
      draw(Rp, { width: 380, height: 300, autoFit: false, x: { domain: [-0.3, 4.3], label: 'idősor hossza T', format: v => (Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 4 ? n0(NS4[Math.round(v)]) : ''), ticks: 5 }, y: { domain: [0, 1.02], label: `„${lab[0]} → ${lab[1]}” elutasítva`, format: v => num(0)(100 * v) + '%' },
        legend: [{ label: 'kétváltozós próba', color: C2 }, { label: `${lab[2]} bevonásával`, color: C1 }, { label: '5%', color: MUTED }],
        series: [{ type: 'hline', value: 0.05, color: MUTED, dash: '4 4' }, { type: 'line', data: bi.map((v, i) => [i, v]), color: C2, width: 2.4, name: 'kétváltozós' }, { type: 'points', data: bi.map((v, i) => [i, v]), color: C2, r: 4.5, name: 'kétváltozós' },
          { type: 'line', data: mu.map((v, i) => [i, v]), color: C1, width: 2.4, name: 'háromváltozós' }, { type: 'points', data: mu.map((v, i) => [i, v]), color: C1, r: 4.5, name: 'háromváltozós' }],
        tooltip: (q, se) => `T = ${NS4[q[0]]}<br>${se.name}: ${pc(q[1], 1)}` });
      f.out.innerHTML = `<span>kétváltozós, T = 2000: <b>${pc(bi[4], 0)}</b> hamis „okság”</span><span>${lab[2]} bevonásával: <b>${pc(mu[4], 1)}</b></span>`;
      explain(f.calc, null, s === 'lanc' ? [
        ['A valódi modell egy háromváltozós VAR(1), amelyben y₂ csak y₃-on keresztül hat y₁-re:', String.raw`y_{1,t} = 0{,}5\,y_{1,t-1} + ${F(c, 2)}\,y_{3,t-1} + \varepsilon_{1,t}, \quad y_{3,t} = ${F(c, 2)}\,y_{2,t-1} + 0{,}5\,y_{3,t-1} + \varepsilon_{3,t}`],
        ['Ha y₃-at nem figyeljük, behelyettesítve látszik, hogy y₁ mégis függ y₂ múltjától, két periódusos késéssel. A kétváltozós próba ezt a közvetett, áttételes hatást „Granger-okságnak” látja; a minta növelésével egyre biztosabban:', String.raw`y_{1,t} = 0{,}5\,y_{1,t-1} + ${F(c * c, 3)}\,y_{2,t-2} + \ldots \qquad (\text{a } c^2 = ${F(c * c, 3)} \text{ áttételes hatás})`],
        [`Eredmény: T = 2000-nél a kétváltozós próba az esetek ${pc(bi[4], 0)}-ában mutat ki y₂ → y₁ okságot. Ha y₃ késleltetéseit is bevonjuk, a próba a közvetlen hatást méri, és helyesen csak az esetek kb. 5%-ában utasít el (${pc(mu[4], 1)}). M = 1-nél a kétváltozós hiba kisebb, mert a két periódusos hatást csak y₂ autokorrelációján keresztül „látja”.`, null],
        ['Ez nem feltétlenül hiba: a közvetett okság is valódi előrejelző kapcsolat (Dufour és Renault 1998: több lépéses okság). A hálózatoknál viszont a kétváltozós becslés (Billio és társai 2012) összemossa a közvetlen és a közvetett kapcsolatokat, ezért sűrűbb hálózatot mutat a valódinál.', null],
      ] : [
        ['A közös ok, z, x-et egy, y-t két periódus késéssel mozgatja; x és y között nincs semmilyen kapcsolat:', String.raw`x_t = 0{,}5\,x_{t-1} + ${F(c, 2)}\,z_{t-1} + u_t, \qquad y_t = 0{,}5\,y_{t-1} + ${F(c, 2)}\,z_{t-2} + v_t`],
        ['Mivel x mai értéke z tegnapi értékét tükrözi, y holnapi értéke pedig ugyanettől a z-től függ, x múltja előre jelzi y-t: x Granger-okozza y-t a kétváltozós modellben, pedig nincs köztük oksági kapcsolat. Ezért nem azonos a Granger-okság a valódi okozatisággal.', String.raw`\mathrm{corr}(x_{t-1}, y_t) \ne 0 \quad\text{z miatt}`],
        [`Ha z-t is bevonjuk, de csak ${M} késleltetéssel, ${M >= 2 ? 'a z₍ₜ₋₂₎ hatása kontrollálva van, ezért a próba helyesen nem talál okságot (' + pc(mu[4], 1) + ').' : 'a két periódusos z-hatás kontrollálatlan marad, és a háromváltozós próba is tévesen okságot mutat (' + pc(mu[4], 0) + '). Állítsd M-et 2-re!'}`, null],
        ['Tanulság: a Granger-okság a figyelembe vett információs halmazhoz viszonyított fogalom. Ha egy közös ok kimarad, vagy túl kevés késleltetést használunk, látszólagos okságot kapunk.', null],
      ]);
    }
    go();
  }

  // ---------- 5. Granger-hálózat öt idősorra: páronkénti, teljes VAR és adaptív Lasso-VAR ----------
  const BK = [[0.4, 0, 0.08, 0, 0], [0, 0.4, 0.07, 0, 0], [0, 0, 0.4, 0, 0], [0, 0, 0.08, 0.4, 0], [0, 0, 0.09, 0, 0.4]];
  const SK = BK.map((_, i) => BK.map((_, j) => 0.2 ** Math.abs(i - j))), LK = chol(SK);
  function netEdges(Y, meth, bonf) {
    const J = 5, al = bonf ? 0.05 / 20 : 0.05, E = Array.from({ length: J }, () => new Array(J).fill(false));
    if (meth === 'ada') {
      const X = Y.slice(0, -1), T = X.length, mx = [0, 1, 2, 3, 4].map(j => mean(X.map(r => r[j]))), Xc = X.map(r => r.map((v, j) => v - mx[j]));
      const G = mx.map((_, a) => mx.map((_, b) => Xc.reduce((s, r) => s + r[a] * r[b], 0)));
      for (let i = 0; i < J; i++) { const y = Y.slice(1).map(r => r[i]), my = mean(y), yc = y.map(v => v - my), yty = yc.reduce((s, v) => s + v * v, 0), Xy = mx.map((_, a) => Xc.reduce((s, r, t) => s + r[a] * yc[t], 0));
        const bo = ols(X, y).b.slice(1), pth = enetPath(X, y, { w: bo.map(v => 1 / Math.max(Math.abs(v), 1e-6)) });
        // RSS a momentumokból: yᵀy − 2bᵀXᵀy + bᵀXᵀXb (centrált adatokon; a konstans az átlagokat veszi fel)
        let best = null; pth.fits.forEach(ft => { const b = ft.b, rss = yty - 2 * b.reduce((s, v, a) => s + v * Xy[a], 0) + b.reduce((s, v, a) => s + v * b.reduce((q, w, c) => q + w * G[a][c], 0), 0), df = b.filter(v => Math.abs(v) > 1e-10).length, bic = T * Math.log(rss / T) + df * Math.log(T); if (!best || bic < best.bic) best = { bic, ft }; });
        best.ft.b.forEach((v, j) => { if (j !== i && Math.abs(v) > 1e-10) E[i][j] = true; }); }
      return E;
    }
    for (let i = 0; i < J; i++) for (let j = 0; j < J; j++) if (i !== j) E[i][j] = granger(Y, i, j, 1, meth === 'full' ? [0, 1, 2, 3, 4] : []).pF < al;
    return E;
  }
  function vizNet(root) {
    const f = frame(root, 'Granger-oksági hálózat öt idősorra: páronkénti próbák, teljes VAR és adaptív Lasso-VAR', 'Az órai öt idősoros példa (Kock és Callot 2015 alapján): a harmadik idősor hat az összes többire (együtthatók 0,08; 0,07; 0,08; 0,09, a csúszkával felszorozva), a többiek csak a saját múltjukra; a hibák korrelációja 0,2^|i − j|. Bal oldalon egy szimulált minta becsült hálózata (nyíl j-ből i-be: j Granger-okozza i-t), jobb oldalon 40 minta átlaga mindhárom módszerre.');
    const go = later(() => { f.out.innerHTML = '<span>szimuláció fut…</span>'; setTimeout(upd, 30); });
    const meth = choice(f, [['biv', 'Páronkénti (kétváltozós) próbák'], ['full', 'Teljes VAR-próbák'], ['ada', 'Adaptív Lasso-VAR (BIC)']], 'full', () => go());
    const corr = choice(f, [['raw', 'α = 5% próbánként'], ['bonf', 'Bonferroni (20 próba)']], 'raw', () => go());
    const sT = slider(f.ctr, { label: 'idősor hossza T', min: 100, max: 2000, step: 100, value: 500, format: n0 }, () => go());
    const sK = slider(f.ctr, { label: 'a kereszthatások szorzója', min: 1, max: 4, step: 0.5, value: 2, format: n1 }, () => go());
    const sS = slider(f.ctr, { label: 'minta sorszáma', min: 1, max: 20, step: 1, value: 1, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const T = sT.value, k = sK.value, B = BK.map((r, i) => r.map((v, j) => (i !== j ? v * k : v))), m = meth(), bonf = corr() === 'bonf';
      const E = netEdges(simVAR(B, T, rng(500 + 31 * sS.value), LK), m, bonf), pos = [0, 1, 2, 3, 4].map(q => { const a = -Math.PI / 2 + q * 2 * Math.PI / 5; return [280 + 170 * Math.cos(a), 205 + 150 * Math.sin(a)]; });
      const nodes = {}; pos.forEach(([x, y], q) => { nodes['T' + (q + 1)] = party(Math.round(x), Math.round(y), 'TS' + (q + 1), q === 2 ? 'sokkterjesztő' : '', q === 2 ? 'me' : 'bank', 92); });
      const edges = []; let tp = 0, fp = 0, fn = 0;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { if (i === j) continue; const tru = B[i][j] !== 0;
        if (E[i][j] && tru) { tp++; edges.push({ from: 'T' + (j + 1), to: 'T' + (i + 1), label: F(B[i][j], 2).replace('{,}', ','), color: 'c1' }); }
        else if (E[i][j]) { fp++; edges.push({ from: 'T' + (j + 1), to: 'T' + (i + 1), label: 'hamis', color: 'c4', dash: '5 4' }); }
        else if (tru) { fn++; edges.push({ from: 'T' + (j + 1), to: 'T' + (i + 1), label: 'kimaradt', color: 'muted', dash: '2 4' }); } }
      dag(Lp, { w: 560, h: 420, minScale: 0.55, aria: 'A becsült Granger-hálózat', nodes, edges });
      const R = 40, g = rng(77), st = { biv: [0, 0], full: [0, 0], ada: [0, 0] };
      for (let r = 0; r < R; r++) { const Y = simVAR(B, T, g, LK); ['biv', 'full', 'ada'].forEach(q => { const e = netEdges(Y, q, bonf); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (i !== j && e[i][j]) st[q][B[i][j] !== 0 ? 0 : 1] += 1 / R; }); }
      const NM = { biv: 'páronkénti próbák', full: 'teljes VAR-próbák', ada: 'adaptív Lasso-VAR' }, CC = { biv: C2, full: C1, ada: C3 };
      Rp.innerHTML = hbarsHTML('Megtalált valódi élek (4-ből), 40 minta átlaga', Object.keys(NM).map(q => [NM[q], st[q][0], CC[q], n2(st[q][0])]), 4)
        + hbarsHTML('Hamis élek (16 lehetséges közül)', Object.keys(NM).map(q => [NM[q], st[q][1], CC[q], n2(st[q][1])]), Math.max(2, ...Object.values(st).map(v => v[1])));
      f.out.innerHTML = `<span>ezen a mintán: <b>${tp}</b> valódi él megtalálva, <b>${fp}</b> hamis, <b>${fn}</b> kimaradt</span>`;
      explain(f.calc, null, [
        ['Egy Granger-hálózat csúcsai az idősorok, és j-ből i-be mutató él van, ha j múltja szignifikánsan javítja i előrejelzését. A valódi hálózat a B mátrix nem nulla, nem átlós elemeiből olvasható ki: itt a harmadik oszlop.', String.raw`j \to i \iff B_{ij} \ne 0, \qquad B_{\cdot 3} = (${[0, 1, 3, 4].map(i => F(B[i][2], 2)).join(';\\ ')})`],
        ['Páronkénti próba (Billio és társai 2012): minden (i, j) párra külön kétváltozós VAR-t becslünk. Gyors, de a harmadik változók hatását nem szűri ki, ezért közvetett és közös okból eredő hamis élek jelenhetnek meg. A teljes VAR minden egyenletben az összes változó késleltetését tartalmazza, és ebben tesztel: ez a közvetlen hatásokat méri.', String.raw`y_{i,t} = c + \sum_{m=1}^{5} B_{im}\,y_{m,t-1} + \varepsilon_{i,t}, \qquad H_0: B_{ij} = 0`],
        [`Húsz irányított pár van, ezért húsz próbát végzünk; α = 5%-on átlagosan 16 · 0,05 = 0,8 hamis élre számíthatunk csak a véletlen miatt. Bonferroni-korrekcióval (α/20 = 0,0025) a hamis élek száma kicsi, cserébe a gyenge valódi élek egy része elveszhet (lásd a p-hacking fejezetet).`, String.raw`E(\text{hamis él}) = 16\cdot\alpha = ${F(16 * (bonf ? 0.0025 : 0.05), 2)}`],
        ['Adaptív Lasso-VAR (Kock és Callot 2015): egyenletenként büntetett regresszió OLS-ből számolt súlyokkal, a λ-t BIC-kel választva (idősoron a véletlen keresztvalidáció információt szivárogtatna). Nem tesztet végez, hanem változót szelektál: él van, ha az együttható nem nulla. Sok idősornál (kp &gt; T) is működik, ahol a teljes VAR-próbák már nem.', String.raw`\min_{\beta_i}\ \frac{1}{2T}\sum_t \big(y_{i,t} - x_{t-1}^{\top}\beta_i\big)^2 + \lambda\sum_j \hat w_{ij}|\beta_{ij}|, \qquad \text{BIC}(\lambda) = T\ln\frac{\text{RSS}}{T} + \text{df}\cdot\ln T`],
        [`40 minta átlagában: páronkénti ${n2(st.biv[0])} valódi / ${n2(st.biv[1])} hamis, teljes VAR ${n2(st.full[0])} / ${n2(st.full[1])}, adaptív Lasso ${n2(st.ada[0])} / ${n2(st.ada[1])} él. Rövid idősoron és gyenge kereszthatásnál minden módszer elveszít valódi éleket: ilyenkor a hálózat hiánya nem bizonyítja a kapcsolat hiányát.`, null],
        ['A páronkénti próbák hamis élei a kereszthatások erősödésével és a minta növekedésével szaporodnak (próbáld ki: T = 2000, szorzó 4). Ennek oka, hogy TS3 a másik négy sor közös oka: TS3 múltja TS1-et és TS2-t is mozgatja, ezért kétváltozós modellben TS1 múltja előre jelzi TS2-t, és fordítva. A teljes VAR és az adaptív Lasso TS3-at kontrollálja, ezért náluk a hamis élek száma nem nő; ez a 4. szakasz közös okos példája hálózati méretben.', null],
      ]);
    }
    go();
  }

  const DEALS = {
    info: { w: 900, h: 270, aria: 'A Granger-okság két információs halmaza', minScale: 0.6,
      nodes: { A: party(150, 70, 'y_i múltja', 'y_i,t−1, y_i,t−2, …', 'bank', 220), B: party(150, 210, 'y_j múltja', 'y_j,t−1, y_j,t−2, …', 'mkt', 220),
        F: party(720, 140, 'y_i,t előrejelzése', 'E(y_i,t | információ)', 'me', 240) },
      edges: [{ from: 'A', to: 'F', label: 'mindkét modellben', color: 'c1' }, { from: 'B', to: 'F', label: 'csak a bővebben: csökkenti-e a hibát?', color: 'c4', dash: '5 4' }],
      caption: 'A Granger-okság az előrejelzés nyelvén fogalmaz. y_j akkor Granger-okozza y_i-t, ha y_i előrejelzése a teljes információs halmaz (mindkét sor múltja) alapján kisebb hibavarianciájú, mint csak y_i saját múltja alapján. A próba ezt a szaggatott nyíl hozzájárulását méri.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi ökonometria · 6. fejezet</p>
  <h1>Granger-okság: lead-lag kapcsolatok és oksági hálózatok idősorok között</h1>
  <p class="hero-lead">Előre jelzi-e az egyik piac mai mozgása a másik holnapi hozamát? A Granger-okság ezt a kérdést formalizálja: egy idősor akkor „okozza” a másikat, ha a múltja segít a másik előrejelzésében. A fejezet megmutatja, hogyan becsüljük a vektor-autoregressziót (VAR), hogyan teszteljük a Granger-okságot, mekkora mintán megbízható a próba, miért ad félrevezető eredményt, ha egy változó kimarad, és hogyan épül sok idősorból Granger-oksági hálózat, akár Lasszóval.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{H_0:\ E\big(y_{i,t} \mid I(t-1)\big) = E\big(y_{i,t} \mid I_{-y_j}(t-1)\big)} \qquad \htmlClass{c-prem}{U_{ji} = T\ln\frac{\hat\sigma^2_{i,2}}{\hat\sigma^2_{i,1}} \sim \chi^2(M)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>nincs Granger-okság: y_j múltja nem javítja y_i előrejelzését</span><span><i class="c-prem-bg"></i>az órai próbastatisztika: a szűkebb és a bővebb modell hibavarianciájának aránya</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-var"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 20 20, 30 50, 44 30 S 70 20, 84 36 S 104 30, 112 24" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M8 48 C 24 44, 34 26, 52 42 S 78 30, 92 46 S 108 36, 112 34" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/></svg><b>1. Lead-lag, VAR</b><span>ki vezet, ki követ?</span></a></li>
    <li><a href="#c-proba"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 20 8, 40 8, 60 40 S 90 56, 112 56" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M80 52 L112 56 L112 46 Z" fill="var(--hero-accent)"/></svg><b>2. A próba</b><span>szűkebb és bővebb modell</span></a></li>
    <li><a href="#c-meret"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 C 40 50, 60 20, 110 10" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 50 H110" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/></svg><b>3. Méret és erő</b><span>szimulációval</span></a></li>
    <li><a href="#c-kihagyott"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="12" r="8" fill="currentColor" opacity=".5"/><circle cx="22" cy="52" r="8" fill="var(--hero-accent)"/><circle cx="98" cy="52" r="8" fill="var(--hero-accent)"/><path d="M54 18 L28 46 M66 18 L92 46" stroke="currentColor" stroke-width="2" opacity=".7"/><path d="M32 52 H88" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/></svg><b>4. Kihagyott változó</b><span>közvetett hatás, közös ok</span></a></li>
    <li><a href="#c-halozat"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="32" r="8" fill="var(--hero-accent)"/><circle cx="18" cy="14" r="6" fill="currentColor" opacity=".5"/><circle cx="102" cy="14" r="6" fill="currentColor" opacity=".5"/><circle cx="18" cy="52" r="6" fill="currentColor" opacity=".5"/><circle cx="102" cy="52" r="6" fill="currentColor" opacity=".5"/><path d="M54 28 L24 16 M66 28 L96 16 M54 36 L24 50 M66 36 L96 50" stroke="currentColor" stroke-width="2" opacity=".7"/></svg><b>5. Hálózatok</b><span>páronként, VAR, Lasso</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-var">Lead-lag, VAR</a><a href="#c-proba">Granger-próba</a><a href="#c-meret">Méret és erő</a><a href="#c-kihagyott">Kihagyott változó</a><a href="#c-halozat">Hálózatok, Lasso-VAR</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A Lasso és az adaptív Lasso a <a href="#/oko/lasso">Regularizáció</a>, az AIC és a BIC az <a href="#/oko/ic">Információs kritériumok</a>, a VAR-modellre épülő összekötöttségi hálózat a <a href="#/oko/dy">Diebold–Yilmaz</a> fejezetben szerepel.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Idősor és késleltetés</b><i>time series, lag</i><p>Az idősor ugyanannak a változónak egymás utáni időpontokban mért értékei ($y_1, y_2, \dots, y_T$). A k-adik késleltetés a k periódussal korábbi érték: $y_{t-k}$. A Granger-okság mindig késleltetett, vagyis „időben előbb jövő” kapcsolatról szól.</p></div>
  <div><b>Stacionaritás</b><i>gyenge stacionaritás</i><p>Egy idősor stacionárius, ha a várható értéke, a varianciája és az autokovarianciái nem függenek az időtől. A Granger-próba szokásos eloszlása stacionárius sorokra érvényes; trendelő vagy véletlen bolyongást követő árfolyamokra nem, ezért árak helyett hozamokkal vagy differenciákkal dolgozunk.</p></div>
  <div><b>Autoregresszió</b><i>AR(p)</i><p>Olyan modell, amelyben a változót a saját múltbeli értékeire regresszáljuk: $y_t = c + \phi_1 y_{t-1} + \dots + \phi_p y_{t-p} + \varepsilon_t$. AR(1) esetén stacionárius, ha $|\phi| \lt 1$.</p></div>
  <div><b>VAR-modell</b><i>vektor-autoregresszió</i><p>Több idősor együttes modellje, amelyben minden változót az összes változó késleltetéseire regresszálunk: $Y_t = c + B_1 Y_{t-1} + \dots + B_p Y_{t-p} + \varepsilon_t$. A $B$ mátrixok (i, j) eleme azt méri, hogyan hat a j-edik változó múltja az i-edik mai értékére. Egyenletenként OLS-sel becsülhető.</p></div>
  <div><b>Lead-lag kapcsolat</b><i>vezetés és követés</i><p>Ha az egyik sor mozgását átlagosan követi a másik sor hasonló mozgása egy vagy több periódussal később, az első „vezet” (lead), a második „követ” (lag). Ilyen lehet például a nagy és a kis kapitalizációjú részvények, vagy a határidős és az azonnali piac kapcsolata.</p></div>
  <div><b>Információs halmaz</b><i>I(t − 1)</i><p>Mindaz, amit a t − 1 időpontban tudunk: a figyelembe vett változók összes múltbeli értéke. A Granger-okság mindig egy adott információs halmazhoz képest értendő; ha más változókat is bevonunk, az eredmény megváltozhat.</p></div>
  <div><b>Granger-okság</b><i>Granger, 1969</i><p>y_j Granger-okozza y_i-t, ha y_i feltételes várható értéke (legjobb előrejelzése) a teljes információs halmaz mellett különbözik attól, amit y_j múltja nélkül kapnánk. Röviden: y_j múltja csökkenti y_i előrejelzési hibájának varianciáját. Ez előrejelzési, nem feltétlenül oksági kapcsolat.</p></div>
  <div><b>Szűkebb és bővebb modell</b><i>restricted, unrestricted</i><p>A bővebb modell y_i-t a saját és y_j késleltetéseire regresszálja, a szűkebb csak a sajátjaira. A nullhipotézis az, hogy y_j összes késleltetésének együtthatója nulla, vagyis a szűkebb modell elég.</p></div>
  <div><b>Likelihood-hányados és F-próba</b><i>LR, Wald, F</i><p>Három rokon próba ugyanarra a kérdésre. Az LR a két modell hibavarianciájának logaritmikus arányát, a Wald és az F a hibanégyzetösszegek különbségét méri. Nagy mintán mind ugyanoda vezet; kis mintán az F a pontosabb.</p></div>
  <div><b>Méret és erő</b><i>size, power</i><p>A méret annak a valószínűsége, hogy igaz nullhipotézist elvetünk (első fajú hiba); egy jó próbánál ez α. Az erő annak a valószínűsége, hogy egy létező hatást kimutatunk. Szimulációval mindkettő mérhető: ismert modellből sok mintát generálunk, és megszámoljuk az elutasításokat.</p></div>
  <div><b>Késleltetési rend</b><i>lag order</i><p>Hány késleltetést vegyünk a VAR-ba (M vagy p). Túl kevés esetén a modell rosszul specifikált, túl sok esetén feleslegesen sok paraméter rontja az erőt. A gyakorlatban információs kritériummal (AIC, BIC) választjuk, ahogy a vars csomag VARselect függvénye.</p></div>
  <div><b>Granger-oksági hálózat</b><i>irányított gráf</i><p>Sok idősor esetén minden irányított (j, i) párra teszteljük a Granger-okságot; ahol szignifikáns, ott j-ből i-be mutató élt húzunk. Billio és társai (2012) így mérték a bankok, biztosítók és alapok közötti kapcsolatok sűrűségét a válság előtt.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A gondolat Norbert Wiener 1956-os megjegyzéséből ered: egy folyamat akkor „befolyásolja” a másikat, ha az ismerete javítja a másik előrejelzését. Clive Granger 1969-ben az Econometrica-ban tette ezt tesztelhetővé lineáris modellekre, és 2003-ban (részben ezért) közgazdasági Nobel-díjat kapott. Christopher Sims 1972-es cikke a pénzmennyiség és a nemzeti jövedelem kapcsolatát vizsgálta így, és 1980-ban a VAR-modellt tette a makroökonometria alapeszközévé.</p>
<p>A pénzügyben a 2008-as válság után lett népszerű: Billio, Getmansky, Lo és Pelizzon 2012-ben Granger-oksági hálózatokkal mutatta meg, hogy a pénzügyi intézmények közötti kapcsolatok sűrűsége a válság előtt megnőtt. Diebold és Yilmaz ugyanekkor a VAR-ra épülő variancia-felbontásból épített összekötöttségi mutatót. A nagy dimenzió problémáját (sok idősor, rövid minta) a Lasso-VAR oldotta meg: Kock és Callot (2015) véges mintás garanciákat adott, Wilms, Gelper és Croux (2016) adaptív Lasszót és bootstrapet használt a vállalati hangulatindexek előrejelző erejének tesztelésére, Hecq, Margaritella és Smeekes (2021) pedig a Lasso utáni érvényes Granger-próbát dolgozta ki. Granger maga is figyelmeztetett: a fogalom előrejelzést, nem okozatiságot jelent, ezért a „Granger-okság” kifejezést mindig a nevével együtt használjuk.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Okság = előrejelző erő</strong><p>y_j Granger-okozza y_i-t, ha y_j múltja segít y_i előrejelzésében, azon felül, amit y_i saját múltja tud. A próba két regresszió hibavarianciáját hasonlítja össze.</p></div>
  <div class="tile t2"><strong>Az eredmény az információs halmaztól függ</strong><p>Egy kihagyott harmadik változó látszólagos okságot okozhat (közös ok), vagy közvetett hatást mutathat közvetlennek. Ugyanaz a pár a kétváltozós és a többváltozós modellben más eredményt adhat.</p></div>
  <div class="tile t3"><strong>Sok idősorhoz büntetés kell</strong><p>Egy N változós VAR(p) egyenletenként Np paramétert becsül. Sok idősornál ez több, mint a megfigyelések száma: ilyenkor a Lasso-VAR szelektálja a releváns kapcsolatokat, és ebből épül a hálózat.</p></div>
</div>

<h3>A Granger-próba feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A sorok stacionáriusak (vagy a próbát a nem stacionaritáshoz igazítjuk).</b> A χ² és F eloszlás levezetése stacionárius sorokat feltételez. Véletlen bolyongásoknál a regresszió látszólagos lehet (Granger–Newbold), és a próba túl gyakran utasít el. Ezért árak helyett hozamokat használunk, vagy a Toda–Yamamoto-féle kiegészített VAR-t, amely egy extra, nem tesztelt késleltetéssel korrigál.</p>
<p><b>2. A késleltetési rend elég nagy.</b> Ha a valódi hatás két periódus késéssel jelentkezik, de mi csak egy késleltetést veszünk, a hatást nem látjuk, vagy a kimaradt késleltetések autokorrelált hibát okoznak. A túl nagy rend viszont erőt veszít. A rendet ezért információs kritériummal választjuk, és érdemes ellenőrizni, hogy a reziduumok nem autokorreláltak.</p>
<p><b>3. Minden lényeges változó benne van az információs halmazban.</b> A Granger-okság relatív fogalom: ha egy közös ok vagy egy közvetítő változó kimarad, az eredmény megváltozik. Ez az idősoros megfelelője a kihagyott változó torzításának.</p>
<p><b>4. A kapcsolat lineáris és időben állandó.</b> A VAR lineáris modell állandó együtthatókkal. Ha a kapcsolat csak válságban erős, vagy nemlineáris (például csak nagy mozgásoknál terjed), a teljes mintás lineáris próba elmoshatja. Ezért használnak gördülő ablakos becslést, illetve kvantilis- vagy volatilitás-alapú változatokat.</p>
<p><b>5. A hibák fehér zajok, véges varianciával.</b> A próbastatisztika eloszlása feltételezi, hogy a reziduumok nem autokorreláltak és nincs extrém vastag farkuk. Pénzügyi hozamoknál a heteroszkedaszticitás (volatilitás-klaszterek) gyakori: ilyenkor robusztus (például Newey–West) standard hibával számolt Wald-próba vagy bootstrap a biztonságos.</p>
<p><b>6. Az egyidejű kapcsolatot nem a próba méri.</b> Ha két piac ugyanazon a napon reagál egy hírre, az a hibák korrelációjában jelenik meg, nem a késleltetett együtthatókban. Napi adatnál egy gyors (napon belüli) terjedés ezért egyidejűnek látszik, és a Granger-próba nem találja meg; az adatok gyakorisága is része a modellnek.</p>
</div>
</section>

<section class="sec" id="c-var">
<h2><span class="num">1</span>Lead-lag kapcsolat és a VAR-modell</h2>
<p>A kiindulópont a kérdés: hogyan tudjuk mérni idősorok között a lead-lag kapcsolatot? A Granger-okságot ma az idegtudománytól (agyterületek kapcsolata) a genomikán és a klímakutatáson át a közösségi média elemzéséig használják. Az órai definíció: „xᵢ nem okozza xⱼ-t, ha xᵢ múltjának felhasználása nem csökkenti xⱼ előrejelzésének varianciáját.” Ehhez először egy olyan modell kell, amely több idősort együtt ír le: ez a VAR.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">VAR(p) modell</span>$$Y_t = c + \sum_{s=1}^{p} B_s Y_{t-s} + \varepsilon_t, \qquad \varepsilon_t \sim (0, \Sigma)$$<p>N változó esetén egyenletenként $1 + Np$ paraméter. Minden egyenlet külön OLS-sel becsülhető, mert ugyanazok a magyarázó változók szerepelnek bennük.</p></div>
  <div class="fcard"><span class="flabel">Stabilitás (stacionaritás)</span>$$\max_k |\mu_k(B)| \lt 1$$<p>VAR(1) esetén a B mátrix minden sajátértékének abszolútértéke 1-nél kisebb. Ekkor a sokkok hatása geometrikusan elhal, és a rendszernek van stacionárius eloszlása.</p></div>
  <div class="fcard"><span class="flabel">Keresztkorreláció</span>$$r(k) = \mathrm{corr}\big(y_{1,t-k},\ y_{2,t}\big)$$<p>Ha pozitív k-knál nagy, y₁ vezet. Önmagában nem elég az oksághoz, mert a sorok saját autokorrelációja is torzítja; a Granger-próba a saját múltat kiszűrve teszteli a kapcsolatot.</p></div>
</div>
<div class="viz" id="viz-lead"></div>
</section>

<section class="sec" id="c-proba">
<h2><span class="num">2</span>A Granger-próba</h2>
<p>A nullhipotézis az órai jelöléssel: y_j nem Granger-okozza y_i-t, ha y_i feltételes várható értéke ugyanaz a teljes információs halmaz mellett, mint y_j múltja nélkül.</p>
<div class="deal" data-deal="info"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A nullhipotézis</span>$$H_0:\ E\big(y_{i,t} \mid I(t-1)\big) = E\big(y_{i,t} \mid I_{-y_j}(t-1)\big)$$<p>$I(t-1) = \{(y_{i,s}, y_{j,s}) : s \le t-1\}$ a két sor teljes múltja, $I_{-y_j}(t-1) = \{y_{i,s} : s \le t-1\}$ csak y_i múltja.</p></div>
  <div class="fcard"><span class="flabel">Bővebb VAR-egyenlet</span>$$y_{i,t} = c_1 + \sum_{s=1}^{M}\phi_s y_{i,t-s} + \sum_{s=1}^{M}\gamma_s y_{j,t-s} + \epsilon_{i,1,t}$$<p>H₀ a lineáris modellben: $\gamma_1 = \dots = \gamma_M = 0$.</p></div>
  <div class="fcard"><span class="flabel">Szűkebb egyenlet</span>$$y_{i,t} = c_2 + \sum_{s=1}^{M}\alpha_s y_{i,t-s} + \epsilon_{i,2,t}$$<p>Csak a saját múlt. Ha H₀ igaz, a hibavariancia alig nagyobb, mint a bővebb modellé.</p></div>
  <div class="fcard"><span class="flabel">Próbastatisztika és döntés</span>$$U_{ji} = T\ln\frac{\hat\sigma^2_{i,2}}{\hat\sigma^2_{i,1}}, \qquad U_{ji} \gt \chi^2_{1-\eta}(M) \Rightarrow H_0 \text{ elvetése}$$<p>η a szignifikanciaszint, M a tesztelt együtthatók száma. Az F-változat: $F = \frac{(\text{RSS}_2 - \text{RSS}_1)/M}{\text{RSS}_1/(T - k)}$.</p></div>
</div>
<div class="viz" id="viz-test"></div>
<h3>Hogyan végezzük el a próbát a gyakorlatban?</h3>
<ol class="steps">
  <li><span class="who">Elemző</span><b>Adatelőkészítés.</b> Az idősorokat stacionáriussá tesszük (árak helyett log-hozamok, szükség esetén egységgyök-próba, például ADF), és azonos időpontokra illesztjük őket (eltérő kereskedési napok, időzónák).</li>
  <li><span class="who">vars</span><b>A késleltetési rend választása.</b> <code>VARselect(adat, lag.max = 5)</code> több információs kritériumot számol; az órai kód az AIC szerinti legjobbat veszi.</li>
  <li><span class="who">vars</span><b>A VAR becslése.</b> <code>VAR(adat, p = M)</code> egyenletenként OLS-sel becsül. Érdemes ellenőrizni a stabilitást (<code>roots()</code>) és a reziduumok autokorrelációját (<code>serial.test()</code>).</li>
  <li><span class="who">vars</span><b>A próba.</b> <code>causality(var, cause = "y1")$Granger</code> F-próbával teszteli, hogy y₁ összes késleltetése nulla-e a többi egyenletben. Kétváltozós esetben ugyanezt adja az <code>lmtest::grangertest(y1, y2, order = M)</code>, illetve kézzel: két <code>lm</code> és a hibanégyzetösszegek összevetése.</li>
  <li><span class="who">Elemző</span><b>Értelmezés.</b> Mindkét irányt teszteljük (lehet kölcsönös okság), sok pár esetén többszörös tesztelésre korrigálunk, és az eredményt az információs halmazzal együtt közöljük: „y₁ Granger-okozza y₂-t a {y₁, y₂, y₃} rendszerben, 2 késleltetéssel”.</li>
</ol>
</section>

<section class="sec" id="c-meret">
<h2><span class="num">3</span>Méret és erő: az órai szimulációs kísérlet</h2>
<p>Egy próba akkor jó, ha igaz H₀ mellett ritkán utasít el (a mérete α körüli), hamis H₀ mellett pedig gyakran (nagy az ereje). Az órán ezt az alábbi DGP-n mértük, 100 szimulációval mintanagyságonként; az ábra 200-zal számol.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Az órai DGP</span>$$y_{1,t} = 0{,}6\,y_{1,t-1} + 0\cdot y_{2,t-1} + \epsilon_{1,t}, \qquad y_{2,t} = 0{,}05\,y_{1,t-1} + 0{,}6\,y_{2,t-1} + \epsilon_{2,t}$$<p>y₁ gyengén (0,05) Granger-okozza y₂-t, y₂ nem okozza y₁-et. Mintaméretek: 50, 100, 200, 400, 800.</p></div>
  <div class="fcard"><span class="flabel">Erő (power)</span>$$\widehat{\text{erő}} = \frac{\#\{H_0\!: y_1 \not\to y_2 \text{ elvetve}\}}{\text{szimulációk száma}}$$<p>A valódi, de gyenge hatás kimutatásának aránya. Kis γ-nál csak hosszú idősoron nagy.</p></div>
  <div class="fcard"><span class="flabel">Méret (size)</span>$$\widehat{\text{méret}} = \frac{\#\{H_0\!: y_2 \not\to y_1 \text{ elvetve}\}}{\text{szimulációk száma}}$$<p>A nem létező okság „kimutatásának” aránya; jó próbánál a mintamérettől függetlenül α közelében marad.</p></div>
</div>
<p>Az órai kísérlet második része azt is megnézte, mi történik, ha a késleltetési rendet nem ismerjük, hanem AIC-vel választjuk az 1–5 tartományból. Az ábrán mindkét változat szerepel.</p>
<div class="viz" id="viz-power"></div>
</section>

<section class="sec" id="c-kihagyott">
<h2><span class="num">4</span>Kétváltozós kontra többváltozós modell: a kihagyott változó</h2>
<p>Az órai második kísérlet (Hué, Lucotte és Tokpavi 2019 alapján) egy háromváltozós rendszert vizsgált, amelyben y₂ nem hat közvetlenül y₁-re, csak y₃-on keresztül. A kérdés: mit mond a próba, ha csak y₁-et és y₂-t modellezzük (kétváltozós becslés), és mit, ha y₃-at is bevonjuk (többváltozós becslés)?</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Az órai DGP</span>$$\begin{aligned} y_{1,t} &= 0{,}5\,y_{1,t-1} + 0\cdot y_{2,t-1} + 0{,}2\,y_{3,t-1} + \epsilon_{1,t} \\ y_{2,t} &= 0{,}2\,y_{2,t-1} + \epsilon_{2,t} \\ y_{3,t} &= 0{,}2\,y_{2,t-1} + 0{,}6\,y_{3,t-1} + \epsilon_{3,t} \end{aligned}$$<p>Mintaméretek 100-tól 3000-ig.</p></div>
  <div class="fcard"><span class="flabel">Kétváltozós becslés</span>$$y_{1,t} = \alpha\,y_{1,t-1} + \gamma\,y_{2,t-1} + \epsilon_{1,ur,t}$$<p>A kihagyott y₃ miatt γ felveszi az áttételes hatást: a próba „okságot” talál, egyre biztosabban, ahogy T nő.</p></div>
  <div class="fcard"><span class="flabel">Többváltozós becslés</span>$$y_{1,t} = \alpha\,y_{1,t-1} + \gamma\,y_{2,t-1} + \beta\,y_{3,t-1} + \epsilon_{1,ur,t}$$<p>y₃ kontrollálása mellett γ a közvetlen hatást méri, ami nulla: a próba mérete α.</p></div>
</div>
<p>A szimulációban a kapcsolatok erőssége állítható; az órai 0,2-es értéknél a közvetett hatás (0,2 · 0,2 = 0,04) annyira kicsi, hogy csak nagyon hosszú mintán látszik. A második forgatókönyv egy közös okot mutat, amely a Granger-okság és a valódi okozatiság különbségének klasszikus példája.</p>
<div class="viz" id="viz-ind"></div>
</section>

<section class="sec" id="c-halozat">
<h2><span class="num">5</span>Granger-oksági hálózatok és a Lasso-VAR</h2>
<p>Ha N idősorunk van, N(N − 1) irányított pár között kereshetünk Granger-okságot. A szignifikáns kapcsolatokból irányított gráf épül, amelynek sűrűsége, a csúcsok be- és kimenő fokszáma a rendszer összekötöttségét és az egyes szereplők szerepét (sokkterjesztő vagy sokkfogadó) mutatja.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Páronkénti hálózat (Billio és társai 2012)</span><p>Minden párra külön kétváltozós VAR. Egyszerű és gyors, de a kihagyott változók miatt közvetett és közös okból eredő éleket is mutat, és nem súlyozott: csak azt mondja, van-e kapcsolat, azt nem, mekkora.</p></div>
  <div class="fcard"><span class="flabel">Teljes VAR</span>$$\text{paraméterek egyenletenként} = 1 + Np$$<p>A közvetlen hatásokat méri, de N = 100 idősor és p = 2 esetén egyenletenként 201 paraméter: néhány száz megfigyelésnél ez már nem becsülhető megbízhatóan.</p></div>
  <div class="fcard"><span class="flabel">Lasso-VAR</span>$$\min_{\beta_i}\ \frac{1}{T}\sum_t \big(y_{i,t} - x_{t-1}^{\top}\beta_i\big)^2 + 2\lambda_T\|\beta_i\|_1$$<p>Egyenletenként Lasso (vagy adaptív Lasso). A nulla együtthatók kiesnek, a megmaradók adják a hálózat éleit. Ritka hálózatnál nagy dimenzióban is működik.</p></div>
</div>
<p>Az órán tárgyalt cikk, Kock és Callot (2015) a Lasso-VAR elméletét adja. A diák kérdéseire a válaszok:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Mit jelent a „nem aszimptotikus oracle-egyenlőtlenség”?</span><p>Olyan felső korlát a Lasso előrejelzési hibájára és a becslés pontosságára (például $\|\hat\beta_i - \beta_i\|_1$), amely nem csak a határértékben ($T \to \infty$), hanem minden véges T-re érvényes, egy explicit, nagy valószínűségű eseményen. A korlát olyan nagyságrendű, mintha egy „orákulum” előre megmondta volna, melyik változók relevánsak, csak egy logaritmikus tényezővel rosszabb.</p></div>
  <div class="fcard"><span class="flabel">Mi a Theorem 1 lényege?</span><p>A λ_T megfelelő (a $\ln(1 + T)$, a változók száma és a hibák varianciája alapján meghatározott) választása mellett egy legalább $1 - 2(k^2p)^{1 - \ln(1+T)} - 2(1 + T)^{-1/A}$ valószínűségű halmazon a Lasso előrejelzési és becslési hibája az összes egyenletre egyszerre korlátos, és a hiba a valódi nem nulla együtthatók számával arányos. A tétel a Gram-mátrixra nem tesz feltevést, így kp &gt; T esetén is érvényes; a valószínűségi korlát T növekedtével 1-hez tart.</p></div>
  <div class="fcard"><span class="flabel">Mit mond a Table 1 a kétféle adaptív Lassóról?</span><p>Az adaptív Lasso súlyai jöhetnek Ridge- vagy Lasso-becslésből. A Ridge-súlyos változat gyakran, de csak kis különbséggel jobb, főleg kis mintán (T = 50, 100). A Lasso-súlyos változat nem tud visszahozni olyan változót, amelyet az első lépés kidobott; ha viszont a Lasso már jól becsül (nagy T), pontosabb súlyokat ad, és ez a változat lesz a jobb.</p></div>
</div>
<div class="viz" id="viz-net"></div>
<h3>A Granger-hálózatok előnyei és korlátai (órai összefoglaló)</h3>
<div class="tiles">
  <div class="tile t1"><strong>Előnyök</strong><p>Más tudományterületeken (idegtudomány, genomika) is bevett módszer, könnyen értelmezhető, és csak a lead-lag kapcsolatokra koncentrál, vagyis kifejezetten az előrejelző kapcsolatokat mutatja meg.</p></div>
  <div class="tile t2"><strong>Korlátok</strong><p>A gráf nem súlyozott, és lehet oda-vissza kapcsolat. Leggyakrabban egy lépésre (h = 1) tesztelünk, így az áttételes hatások nem látszanak (Dufour és Renault 1998). Ugyanaz a gráf több különböző B mátrixhoz is tartozhat.</p></div>
  <div class="tile t3"><strong>Kétváltozós becslés</strong><p>A hálózatot gyakran kétváltozós VAR-okból becsülik (Billio és társai 2012); ez kihagyott változó torzítást okoz. A súlyozott, egyidejű hatásokat is tartalmazó alternatíva a <a href="#/oko/dy">Diebold–Yilmaz</a>-féle összekötöttségi hálózat.</p></div>
</div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Granger-okság = okozatiság</span><p>A Granger-okság előrejelző kapcsolat. Közös ok, közvetítő változó vagy várakozások (a piac előre beárazza a jövőt) is okozhatják. Okozati állításhoz külön azonosítási stratégia kell (lásd a <a href="#/oko/kauzalitas">Kauzalitás</a> fejezetet).</p></div>
  <div class="fcard"><span class="flabel">Árak a hozamok helyett</span><p>Nem stacionárius árfolyamokon a szokásos próba látszólagos okságot mutathat. Hozamokkal vagy kointegrációs keretben (VECM), illetve Toda–Yamamoto-eljárással kell dolgozni.</p></div>
  <div class="fcard"><span class="flabel">Túl kevés késleltetés</span><p>Ha a hatás később jelentkezik, mint amennyi késleltetést használunk, a próba nem látja, a közös ok hatását pedig nem tudja kiszűrni. A rendet kritériummal kell választani és a reziduumokat ellenőrizni.</p></div>
  <div class="fcard"><span class="flabel">Csak az egyik irány tesztelése</span><p>A kapcsolat lehet kölcsönös (visszacsatolás). Mindkét irányt tesztelni kell, és a két eredményt együtt értelmezni.</p></div>
  <div class="fcard"><span class="flabel">Többszörös tesztelés hálózatban</span><p>N = 20 idősornál 380 próbát végzünk; 5%-on 19 hamis élre számíthatunk akkor is, ha semmi sincs. Bonferroni-, Holm- vagy FDR-korrekció kell (lásd a <a href="#/oko/phacking">p-hacking</a> fejezetet).</p></div>
  <div class="fcard"><span class="flabel">Egyidejű kapcsolat figyelmen kívül hagyása</span><p>Napi adaton a gyors terjedés egyidejűnek látszik, és a Granger-próba nem méri. Ilyenkor a hibák korrelációját is elemezni kell, vagy nagyobb gyakoriságú adatot kell használni.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorlás</h2>
<div class="quiz">
<details><summary>Fogalmazd meg a Granger-okság definícióját és a nullhipotézist!</summary>
<div class="ans">y_j Granger-okozza y_i-t, ha y_j múltjának felhasználása csökkenti y_i előrejelzési hibájának varianciáját. H₀: $E(y_{i,t} \mid I(t-1)) = E(y_{i,t} \mid I_{-y_j}(t-1))$, ahol $I(t-1)$ mindkét sor, $I_{-y_j}(t-1)$ csak y_i múltja. Lineáris VAR-ban: y_j összes késleltetésének együtthatója nulla az y_i egyenletében.</div></details>
<details><summary>Hogyan számoljuk az órai U próbastatisztikát, és mikor vetjük el H₀-t?</summary>
<div class="ans">Becsüljük a bővebb (saját és y_j késleltetései) és a szűkebb (csak saját késleltetések) regressziót, és vesszük a hibavarianciák becslését: $U_{ji} = T\ln(\hat\sigma^2_{i,2}/\hat\sigma^2_{i,1})$. H₀ mellett aszimptotikusan $\chi^2(M)$, ahol M a késleltetések száma; elvetjük, ha $U_{ji} \gt \chi^2_{1-\eta}(M)$.</div></details>
<details><summary>Mit jelent a próba mérete és ereje? Hogyan mérted őket az órai szimulációban?</summary>
<div class="ans">Méret: az igaz H₀ elvetésének valószínűsége (első fajú hiba), ideális esetben α. Erő: a hamis H₀ elvetésének valószínűsége. A DGP-ben y₁ okozza y₂-t (0,05-ös együtthatóval), y₂ nem okozza y₁-et; sok szimulált mintán az „y₁ → y₂” elvetési aránya az erő, az „y₂ → y₁” elvetési aránya a méret. Az erő a mintamérettel nő, a méret α körül marad.</div></details>
<details><summary>Miért mutathat a kétváltozós Granger-próba okságot akkor is, ha nincs közvetlen hatás?</summary>
<div class="ans">Mert a kihagyott változó (közvetítő vagy közös ok) hatását a megfigyelt változó múltja veszi fel. Láncban (y₂ → y₃ → y₁) y₂ múltja y₃-on keresztül előre jelzi y₁-et; közös oknál (x ← z → y, eltérő késéssel) x múltja z-t tükrözi, és így y-t is előre jelzi. A harmadik változó (elég késleltetéssel történő) bevonásával a hatás eltűnik.</div></details>
<details><summary>Hogyan hat a késleltetési rend AIC-vel történő választása a próba erejére?</summary>
<div class="ans">Az AIC néha több késleltetést választ, mint amennyi szükséges. A próbának ekkor több szabadságfoka van, a felesleges paraméterek varianciája elviszi az erő egy részét, ezért az erő kisebb, mint ismert rendnél; a méret közel marad α-hoz. Cserébe védelmet ad a túl rövid késleltetés okozta félrespecifikáció ellen.</div></details>
<details><summary>Mit jelent, hogy Kock és Callot (2015) „nem aszimptotikus oracle-egyenlőtlenségeket” bizonyít a Lassóra?</summary>
<div class="ans">Véges mintára, minden T-re érvényes felső korlátokat adnak a Lasso-VAR előrejelzési hibájára és becslési pontosságára, egy explicit, nagy valószínűségű eseményen. A korlát közel olyan, mintha előre tudnánk, mely változók relevánsak (orákulum), és a Gram-mátrixra tett feltevés nélkül, sok változó (kp &gt; T) esetén is érvényes.</div></details>
<details><summary>Sorold fel a Granger-oksági hálózatok előnyeit és korlátait!</summary>
<div class="ans">Előnyök: bevett módszer más területeken is, csak a lead-lag (előrejelző) kapcsolatokra fókuszál, könnyen értelmezhető. Korlátok: nem súlyozott gráf, lehet oda-vissza kapcsolat; jellemzően h = 1 lépésre tesztel, így az áttételes hatások nem látszanak; ugyanaz a gráf több B mátrixhoz is tartozhat; a gyakori kétváltozós becslés kihagyott változó torzítást okoz; sok pár esetén többszörös tesztelési probléma.</div></details>
</div>
</section>
`;

  KT.topics['oko/granger'] = {
    glossary: {
      defs: {
        y: ['y (idősor)', 'y_{i,t}: az i-edik idősor értéke a t időpontban; y_{i,t−s} az s periódussal korábbi érték. A példákban y₁, y₂, y₃ a megfigyelt sorok.'],
        Y: ['Yₜ (a változók vektora)', 'Az összes idősor t-beli értékét tartalmazó vektor a VAR-modellben.'],
        B: ['B (VAR-együtthatómátrix)', 'B_{ij}: a j-edik változó egy periódussal korábbi értékének hatása az i-edik változóra. Ha nem nulla (i ≠ j), j Granger-okozza i-t; B_s az s-edik késleltetés mátrixa.'],
        Sigma: ['Σ (a hibák kovarianciamátrixa)', 'A VAR-hibák egyidejű kovarianciamátrixa; az egyidejű együttmozgást hordozza, amelyet a Granger-próba nem mér. A becsült Σ determinánsa az AIC-ben szerepel.'],
        eps: ['ε (hibatag)', 'Az adott egyenlet előre nem jelezhető része (innováció); ε₁ a bővebb, ε₂ a szűkebb modell hibája.'],
        c: ['c (konstans, illetve kapcsolaterősség)', 'A VAR-egyenletek konstansa (c₁ a bővebb, c₂ a szűkebb modellben); a szimulációs példákban a láncszemek és a közös ok hatásának erőssége.'],
        phi: ['φ (saját késleltetés együtthatója)', 'A változó saját múltjának hatása (autoregresszív együttható); a stacionaritáshoz |φ| < 1 kell.'],
        gamma: ['γ (a másik változó késleltetésének együtthatója)', 'y_j múltjának hatása y_i-re a bővebb modellben. H₀: minden γ_s = 0, vagyis nincs Granger-okság.'],
        alphas: ['α_s (a szűkebb modell együtthatói)', 'A szűkebb, csak a saját késleltetéseket tartalmazó regresszió együtthatói.'],
        alpha: ['α (szignifikanciaszint)', 'Az első fajú hiba megengedett valószínűsége, jellemzően 5%.'],
        eta: ['η (szignifikanciaszint)', 'Az órai jelölésben a próba szignifikanciaszintje; χ²_{1−η}(M) a kritikus érték.'],
        M: ['M (késleltetések száma)', 'A próbában szereplő késleltetések száma, egyben a tesztelt együtthatók száma és a χ²-eloszlás szabadságfoka.'],
        T: ['T (az idősor hossza)', 'A becslésben felhasznált időpontok száma.'],
        N: ['N (idősorok száma)', 'A VAR-ban vagy a hálózatban szereplő idősorok száma.'],
        K: ['K (változók száma)', 'A VAR-modell változóinak száma (az AIC képletében).'],
        p: ['p (késleltetési rend, illetve p-érték)', 'A VAR késleltetési rendje (a próbánál M); egy próba eredménye mellett p a p-érték: annak a valószínűsége, hogy H₀ mellett legalább ilyen szélsőséges statisztikát kapunk.'],
        U: ['U (az órai próbastatisztika)', 'U_{ji} = T·ln(szűkebb hibavariancia / bővebb hibavariancia). H₀ mellett aszimptotikusan χ²(M) eloszlású.'],
        sig: ['becsült hibavariancia', 'A bővebb (σ²_{i,1}) és a szűkebb (σ²_{i,2}) modell maradék varianciája (RSS/T).'],
        chi: ['χ² (khi-négyzet eloszlás)', 'M független standard normális négyzetösszegének eloszlása; χ²_{1−η}(M) a (1 − η) kvantilise, a próba kritikus értéke.'],
        F: ['F (F-statisztika)', 'A hibanégyzetösszegek különbsége a szabadságfokokkal skálázva; H₀ mellett F(M, T − k) eloszlású. Kis mintán pontosabb, mint a χ²-változat.'],
        I: ['I(t − 1) (információs halmaz)', 'A t − 1-ig megfigyelt összes figyelembe vett adat; I_{−y_j} ugyanez y_j nélkül.'],
        H0: ['H₀ (nullhipotézis)', 'Itt: nincs Granger-okság, a tesztelt késleltetések együtthatója mind nulla.'],
        rss: ['RSS', 'Residual sum of squares: a reziduumok négyzetösszege; a szűkebb modellé sosem kisebb a bővebbénél.'],
        aic: ['AIC (Akaike)', 'A VAR-nál: ln det(becsült Σ) + 2·(paraméterek száma)/T; a legkisebb értékű késleltetési rendet választjuk. Előrejelzésre optimalizál, hajlamos túl sok késleltetést választani.'],
        bic: ['BIC (Schwarz)', 'T·ln(RSS/T) + df·ln T: erősebb büntetés, nagy mintán a valódi modellt választja; Lasso-VAR-ban a λ megválasztására.'],
        df: ['df (szabadságfok)', 'A Lassóban a nem nulla együtthatók száma.'],
        mu: ['μ_k(B) (sajátérték)', 'A B mátrix k-adik sajátértéke; ha mindegyik abszolútértéke 1-nél kisebb, a VAR(1) stacionárius.'],
        r: ['r(k) (keresztkorreláció)', 'Az y₁ k periódussal korábbi és az y₂ mostani értékének korrelációja.'],
        lam: ['λ (büntetési paraméter)', 'A Lasso büntetésének erőssége; λ_T a Kock–Callot-tételben a T-től függő választás.'],
        beta: ['βᵢ (az i-edik egyenlet együtthatói)', 'A Lasso-VAR i-edik egyenletének együtthatóvektora: az összes változó késleltetéseinek hatása yᵢ-re.'],
        bhat: ['becsült együtthatóvektor', 'A Lasso-becslés az i-edik egyenletre.'],
        w: ['ŵᵢⱼ (adaptív súly)', 'Az adaptív Lasso súlya, 1/|kezdeti becslés|: a kezdetben kicsi együtthatók erősebb büntetést kapnak.'],
        x: ['x', 'A közös okos példában megfigyelt idősor; a Lasso-VAR-ban x_{t−1} az összes változó késleltetett értékeinek vektora.'],
        z: ['z (közös ok)', 'A meg nem figyelt (kihagyott) harmadik idősor, amely x-et és y-t is mozgatja.'],
        uv: ['u, v (hibatagok)', 'Az x és y egyenletének egymástól független zajai.'],
        Phi: ['Φ (normális eloszlásfüggvény)', 'A standard normális eloszlásfüggvény.'],
        zq: ['z_{1−α/2} (normális kvantilis)', 'A standard normális eloszlás 1 − α/2 kvantilise; α = 5% esetén 1,96.'],
      },
      symbols: [
        [String.raw`\\hat\\Sigma(?:_M)?|\\Sigma(?![A-Za-z])`, 'Sigma'], [String.raw`\\hat\\sigma(?:\^2)?(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'sig'],
        [String.raw`\\(?:var)?epsilon(?:_\{[^{}]*\}|_t)?`, 'eps'], [String.raw`\\phi(?![A-Za-z])(?:_s)?`, 'phi'], [String.raw`\\gamma(?![A-Za-z])(?:_[s1M])?`, 'gamma'],
        [String.raw`\\alpha_s`, 'alphas'], [String.raw`\\alpha(?![A-Za-z_])`, 'alpha'], [String.raw`\\eta(?![A-Za-z])`, 'eta'],
        [String.raw`\\chi\^2(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'chi'], [String.raw`U_\{ji\}|(?<![A-Za-z\\{_^])U(?![A-Za-z_])`, 'U'],
        [String.raw`I_\{-y_j\}|(?<![A-Za-z\\{_^])I(?=\()`, 'I'], [String.raw`H_0`, 'H0'], [String.raw`\\text\{RSS\}(?:_\{[^{}]*\}|_[12])?`, 'rss'],
        [String.raw`\\text\{AIC\}`, 'aic'], [String.raw`\\text\{BIC\}`, 'bic'], [String.raw`\\text\{df\}`, 'df'], [String.raw`\\mu_k`, 'mu'], [String.raw`(?<![A-Za-z\\{_^])r(?=\()`, 'r'],
        [String.raw`\\lambda(?![A-Za-z])(?:_T)?`, 'lam'], [String.raw`\\hat\\beta(?:_i)?`, 'bhat'], [String.raw`\\beta(?![A-Za-z])(?:_\{[^{}]*\}|_i)?`, 'beta'], [String.raw`\\hat w(?:_\{[^{}]*\})?`, 'w'],
        [String.raw`Y_t|Y_\{t-s\}`, 'Y'], [String.raw`B_s|B_\{[^{}]*\}|(?<![A-Za-z\\{_^])B(?![A-Za-z_{])`, 'B'],
        [String.raw`(?<![A-Za-z\\])y_(?:\{[^{}]*\}|[0-9tT])`, 'y'], [String.raw`(?<![A-Za-z\\])x_(?:\{[^{}]*\}|t)`, 'x'], [String.raw`z_\{1-\\alpha/2\}`, 'zq'], [String.raw`(?<![A-Za-z\\])z_(?:\{t-[12]\}|t)`, 'z'],
        [String.raw`(?<![A-Za-z\\])[uv]_t`, 'uv'], [String.raw`(?<![A-Za-z\\{_^])c(?:_[12])?(?![A-Za-z_{^])`, 'c'],
        [String.raw`(?<![A-Za-z\\{_^])M(?![A-Za-z_])`, 'M'], [String.raw`(?<![A-Za-z\\{_^/])T(?![A-Za-z_])`, 'T'], [String.raw`(?<![A-Za-z\\{_^])N(?=p|[^A-Za-z_]|$)`, 'N'], [String.raw`(?<![A-Za-z\\{_^])K(?![A-Za-z_])`, 'K'],
        [String.raw`(?<![A-Za-z\\{_^])p(?![A-Za-z_])`, 'p'], [String.raw`(?<![A-Za-z\\{_^])F(?=\s*[=(]|\s*\\sim)`, 'F'], [String.raw`\\Phi(?![A-Za-z])`, 'Phi'],
      ],
      terms: [
        ['Granger-okoz', 'Granger-okság', 'y_j Granger-okozza y_i-t, ha y_j múltja csökkenti y_i előrejelzési hibájának varianciáját (Granger 1969). Előrejelző, nem feltétlenül okozati kapcsolat.'],
        ['Granger-okság', 'Granger-okság', 'y_j Granger-okozza y_i-t, ha y_j múltja csökkenti y_i előrejelzési hibájának varianciáját (Granger 1969). Előrejelző, nem feltétlenül okozati kapcsolat.'],
        ['vektor-autoregresszi', 'Vektor-autoregresszió (VAR)', 'Több idősor együttes lineáris modellje: minden változót az összes változó késleltetéseire regresszálunk (Sims 1980).'],
        ['stacionári', 'Stacionaritás', 'A várható érték, a variancia és az autokovarianciák időben állandók; VAR(1) esetén a B sajátértékei egységnyinél kisebbek.'],
        ['keresztkorreláci', 'Keresztkorreláció', 'Két idősor korrelációja különböző időeltolásokkal; a lead-lag kapcsolat első, nyers mutatója.'],
        ['lead-lag', 'Lead-lag kapcsolat', 'Az egyik idősor mozgását a másik hasonló mozgása követi néhány periódussal később.'],
        ['információs halmaz', 'Információs halmaz', 'A t − 1-ig megfigyelt, a modellben figyelembe vett adatok összessége; a Granger-okság ehhez képest értendő.'],
        ['likelihood-hányados', 'Likelihood-hányados próba (LR)', 'A szűkebb és a bővebb modell maximalizált likelihoodjának összevetése; normális hibáknál T·ln(szűkebb / bővebb becsült hibavariancia).'],
        ['F-prób', 'F-próba', 'Lineáris megszorítások együttes tesztje a hibanégyzetösszegek különbsége alapján; kis mintán pontosabb a χ²-próbánál.'],
        ['első fajú hiba', 'Első fajú hiba', 'Igaz nullhipotézis elvetése; valószínűsége a próba mérete.'],
        ['másodfajú hiba', 'Másodfajú hiba', 'Hamis nullhipotézis megtartása; valószínűsége 1 − erő.'],
        ['egységgyök', 'Egységgyök-próba', 'Annak tesztje, hogy az idősor véletlen bolyongás-szerű (nem stacionárius); például ADF-próba.'],
        ['Toda–Yamamoto', 'Toda–Yamamoto-eljárás', 'Granger-próba nem stacionárius sorokra: a VAR-t a szükségesnél több késleltetéssel becsüljük, de csak az eredeti késleltetéseket teszteljük.'],
        ['kointegráci', 'Kointegráció', 'Nem stacionárius sorok olyan lineáris kombinációja stacionárius; közös hosszú távú egyensúlyt jelez (VECM-modell).'],
        ['Newey–West', 'Newey–West standard hiba', 'Heteroszkedaszticitásra és autokorrelációra robusztus kovarianciabecslés.'],
        ['heteroszkedaszticit', 'Heteroszkedaszticitás', 'A hibatag varianciája nem állandó (pénzügyi hozamoknál: volatilitás-klaszterek).'],
        ['fehér zaj', 'Fehér zaj', 'Nulla várható értékű, állandó varianciájú, nem autokorrelált sorozat.'],
        ['sajátérték', 'Sajátérték', 'Olyan μ szám, amelyre Bv = μv valamely nem nulla v vektorral; a VAR stabilitását a legnagyobb abszolútértékű sajátérték dönti el.'],
        ['többszörös tesztelés', 'Többszörös tesztelés', 'Sok próba egyszerre: a véletlen elutasítások száma nő, korrekció kell (Bonferroni, Holm, FDR).'],
        ['Bonferroni', 'Bonferroni-korrekció', 'm próba esetén mindegyiket α/m szinten végezzük; így a legalább egy hamis elutasítás valószínűsége legfeljebb α.'],
        ['kihagyott változó', 'Kihagyott változó torzítás', 'Ha egy releváns, a magyarázóval korrelált változó kimarad, annak hatását a bent maradt változók veszik fel.'],
        ['közös ok', 'Közös ok (confounder)', 'Olyan harmadik változó, amely mindkét vizsgált változót mozgatja, és így közöttük látszólagos kapcsolatot okoz.'],
        ['Monte Carlo', 'Monte Carlo-szimuláció', 'Egy eljárás tulajdonságainak vizsgálata sok, ismert modellből generált mintán.'],
        ['Lasso-VAR', 'Lasso-VAR', 'VAR-modell egyenletenkénti Lasso-becsléssel: a nulla együtthatók kiesnek, így nagy dimenzióban is becsülhető ritka hálózatot ad.'],
        ['adaptív Lasso', 'Adaptív Lasso', 'Zou (2006): Lasso együtthatónkénti súlyokkal (1/|kezdeti becslés|); megfelelő λ mellett oracle tulajdonságú.'],
        ['oracle-egyenlőtlenség', 'Oracle-egyenlőtlenség', 'A becslési hibára adott korlát, amely nagyságrendben olyan, mintha a releváns változókat előre ismernénk.'],
        ['Gram-mátrix', 'Gram-mátrix', 'A magyarázó változók keresztszorzat-mátrixa, XᵀX/T; a Lasso elméletében gyakran feltesznek róla valamit (például sajátérték-alsókorlátot).'],
        ['késleltetési rend', 'Késleltetési rend', 'A modellbe vett késleltetések száma; információs kritériummal választjuk.'],
        ['összekötöttség', 'Összekötöttség (connectedness)', 'Mennyire terjednek a sokkok a rendszer elemei között; Diebold és Yilmaz a VAR előrejelzésihiba-varianciájának felbontásával méri.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizLead(c.querySelector('#viz-lead')); vizTest(c.querySelector('#viz-test')); vizPower(c.querySelector('#viz-power'));
      vizInd(c.querySelector('#viz-ind')); vizNet(c.querySelector('#viz-net'));
      wireJumps(c);
    },
  };
})();
