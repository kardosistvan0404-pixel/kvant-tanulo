/* English version of js/topics/oko-granger.js. Same sections, ids and calculations as the Hungarian original. */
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
    const f = frame(root, 'Who leads, who follows? Two time series in a VAR(1) model', 'y₁ₜ = φ·y₁,ₜ₋₁ + δ·y₂,ₜ₋₁ + ε₁ₜ and y₂ₜ = γ·y₁,ₜ₋₁ + φ·y₂,ₜ₋₁ + ε₂ₜ, 400 points in time. On the left the last 100 observations, on the right the cross-correlation: how much y₂ moves together with y₁ of k periods earlier. If the peak is at a positive k, y₁ “leads”. The contemporaneous correlation of the two error terms is ρ.');
    const go = later(() => upd());
    const sP = slider(f.ctr, { label: 'own persistence φ', min: 0, max: 0.95, step: 0.05, value: 0.6, format: n2 }, () => go());
    const sG = slider(f.ctr, { label: 'effect of y₁ on y₂ γ', min: -0.5, max: 0.5, step: 0.05, value: 0.3, format: n2 }, () => go());
    const sD = slider(f.ctr, { label: 'effect of y₂ on y₁ δ', min: -0.5, max: 0.5, step: 0.05, value: 0, format: n2 }, () => go());
    const sR = slider(f.ctr, { label: 'contemporaneous error correlation ρ', min: -0.8, max: 0.8, step: 0.1, value: 0, format: n1 }, () => go());
    const sS = slider(f.ctr, { label: 'sample number', min: 1, max: 20, step: 1, value: 1, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const phi = sP.value, gm = sG.value, dl = sD.value, rho = sR.value, B = [[phi, dl], [gm, phi]], lam = rho2(B), n = 400;
      if (lam >= 0.995) { Lp.innerHTML = Rp.innerHTML = `<p class="viz-note">With these coefficients the system is not stationary (the absolute value of the largest eigenvalue of the matrix B is ${n2(lam)} ≥ 1): the shocks do not die out, and the series explode. Decrease φ or the cross effects.</p>`; f.out.innerHTML = '<span>non-stationary setting</span>'; f.calc.innerHTML = ''; return; }
      const Y = simVAR(B, n, rng(70 + 13 * sS.value), chol([[1, rho], [rho, 1]])), y1 = Y.map(r => r[0]), y2 = Y.map(r => r[1]);
      const last = Y.slice(n - 100), all = last.flat(), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.06;
      draw(Lp, { width: 380, height: 300, autoFit: false, x: { domain: [n - 100, n], label: 'time t', format: n0, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'value', format: n1 },
        legend: [{ label: 'y₁', color: C1 }, { label: 'y₂', color: C2 }],
        series: [{ type: 'line', data: last.map((r, k) => [n - 100 + k, r[0]]), color: C1, width: 1.8, name: 'y₁' }, { type: 'line', data: last.map((r, k) => [n - 100 + k, r[1]]), color: C2, width: 1.8, name: 'y₂' }],
        tooltip: (q, se) => `${se.name}, t = ${q[0]}<br>${n2(q[1])}` });
      const ks = Array.from({ length: 17 }, (_, i) => i - 8), cc = ks.map(k => ccf(y1, y2, k)), band = 2 / Math.sqrt(n), ymax = Math.max(0.3, ...cc.map(Math.abs)) * 1.1;
      let pk = 0; cc.forEach((v, i) => { if (Math.abs(v) > Math.abs(cc[pk])) pk = i; });
      draw(Rp, { width: 380, height: 300, autoFit: false, x: { domain: [-8.6, 8.6], label: 'k (positive: y₁ earlier)', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 9 }, y: { domain: [-ymax, ymax], label: 'corr(y₁,ₜ₋ₖ, y₂,ₜ)', format: n1 },
        legend: [{ label: 'cross-correlation', color: C4 }, { label: '±2/√n band', color: MUTED }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 0.8 }, { type: 'hline', value: band, color: MUTED, dash: '4 4' }, { type: 'hline', value: -band, color: MUTED, dash: '4 4' }]
          .concat(ks.map((k, i) => ({ type: 'segment', from: [k, 0], to: [k, cc[i]], color: C4, width: 2.4 })))
          .concat([{ type: 'points', data: ks.map((k, i) => [k, cc[i]]), color: C4, r: 4, name: 'cross-correlation' }]),
        tooltip: q => `k = ${q[0]}<br>correlation: ${n3(q[1])}` });
      const kpk = ks[pk];
      f.out.innerHTML = `<span>max |eigenvalue|: <b>${n3(lam)}</b> (stationary)</span><span>strongest joint movement: <b>k = ${kpk}</b> (${n2(cc[pk])})</span><span>contemporaneous (k = 0): <b>${n2(cc[8])}</b></span>`;
      explain(f.calc, null, [
        ['The VAR(1) (vector autoregression) regresses every variable on its own value and the values of the other variables one period earlier. In matrix form:', String.raw`\begin{pmatrix} y_{1,t} \\ y_{2,t}\end{pmatrix} = \begin{pmatrix} ${F(phi, 2)} & ${F(dl, 2)} \\ ${F(gm, 2)} & ${F(phi, 2)} \end{pmatrix}\begin{pmatrix} y_{1,t-1} \\ y_{2,t-1}\end{pmatrix} + \begin{pmatrix} \varepsilon_{1,t} \\ \varepsilon_{2,t}\end{pmatrix}, \qquad \mathrm{corr}(\varepsilon_{1,t}, \varepsilon_{2,t}) = ${F(rho, 1)}`],
        ['The system is stationary (the effect of the shocks dies out, the mean and the standard deviation are constant in time) if the absolute value of every eigenvalue of the matrix B is less than 1. Here:', String.raw`\max_k |\mu_k(B)| = ${F(lam, 3)} \lt 1`],
        [`Term k of the cross-correlation is the correlation of the present value of y₂ and the value of y₁ k periods earlier. If γ ≠ 0, the past of y₁ predicts the future of y₂, so it stands out at positive k. For independent series the sample cross-correlation stays roughly within a band of ±2/√n = ±${n3(band)}.`, String.raw`r(k) = \mathrm{corr}\big(y_{1,t-k},\ y_{2,t}\big), \qquad r(${kpk}) = ${F(cc[pk], 3)}`],
        ['The contemporaneous error correlation (ρ) raises the k = 0 term: the two series move together in the same period, but neither predicts the other. Granger causality measures only the lagged (k ≥ 1) relationship; the contemporaneous joint movement appears in the covariance matrix of the errors (see the Diebold–Yilmaz chapter).', String.raw`r(0) = ${F(cc[8], 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. A Granger-próba egy mintán ----------
  function vizTest(root) {
    const f = frame(root, 'The Granger test step by step: restricted and unrestricted model', 'The data generating process from class: y₁ₜ = 0.6·y₁,ₜ₋₁ + ε₁ₜ and y₂ₜ = γ·y₁,ₜ₋₁ + 0.6·y₂,ₜ₋₁ + ε₂ₜ, that is, y₁ Granger-causes y₂ (if γ ≠ 0), but not the other way round. We test both directions with M lags. On the left the density of the χ²(M) distribution, with the 5% rejection region and the two test statistics.');
    const go = later(() => upd());
    const sG = slider(f.ctr, { label: 'effect of y₁ on y₂ γ', min: 0, max: 0.3, step: 0.01, value: 0.1, format: n2 }, () => go());
    const sN = slider(f.ctr, { label: 'length of the time series T', min: 50, max: 1000, step: 50, value: 400, format: n0 }, () => go());
    const sM = slider(f.ctr, { label: 'number of lags M', min: 1, max: 5, step: 1, value: 1, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'sample number', min: 1, max: 30, step: 1, value: 1, format: n0 }, () => go());
    f.plot.innerHTML = '<div></div><div></div>'; const [Lp, Rp] = [f.plot.children[0], f.plot.children[1]];
    function upd() {
      const gm = sG.value, n = sN.value, M = sM.value, Y = simVAR([[0.6, 0], [gm, 0.6]], n, rng(300 + 17 * sS.value), null);
      const a = granger(Y, 1, 0, M), b = granger(Y, 0, 1, M), crit = chiInv(0.05, M), xmax = Math.max(crit * 2.2, a.LR * 1.1, b.LR * 1.1, 6);
      const xs = Array.from({ length: 241 }, (_, i) => 0.0001 + i * xmax / 240), dens = xs.map(x => [x, chiPdf(x, M)]), top = Math.min(Math.max(...dens.map(d => d[1])), M === 1 ? 1.2 : 1);
      draw(Lp, { width: 760, height: 290, autoFit: false, x: { domain: [0, xmax], label: 'test statistic U', format: n1, ticks: 5 }, y: { domain: [0, top * 1.1], label: `χ²(${M}) density`, format: n2 },
        legend: [{ label: 'U: y₁ → y₂', color: C1 }, { label: 'U: y₂ → y₁', color: C2 }, { label: 'rejection region (5%)', color: C4 }],
        series: [{ type: 'area', data: dens.filter(d => d[0] >= crit), color: C4, opacity: 0.3, base: 0 }, { type: 'line', data: dens, color: MUTED, width: 2, name: `χ²(${M})` },
          { type: 'vline', value: crit, color: C4, dash: '4 4' }, { type: 'vline', value: Math.min(a.LR, xmax), color: C1, dash: '1 0', width: 2.2 }, { type: 'vline', value: Math.min(b.LR, xmax), color: C2, dash: '1 0', width: 2.2 }],
        tooltip: q => `U = ${n2(q[0])}<br>density: ${n3(q[1])}` });
      const row = (lbl, r) => `<tr><td>${lbl}</td><td>${n2(r.rssR)}</td><td>${n2(r.rssU)}</td><td>${n2(r.LR)}</td><td>${n2(r.F)}</td><td>${r.pF < 0.0001 ? '&lt; 0.0001' : num(4)(r.pF)}</td><td>${r.pF < 0.05 ? 'we reject it' : 'we do not reject it'}</td></tr>`;
      Rp.innerHTML = `<div style="font-size:13px;color:var(--text-secondary);margin:10px 0 6px">The two tests (M = ${M}, T = ${a.T} observations used)</div><table class="t"><thead><tr><th>H₀ (no Granger causality)</th><th>RSS restricted</th><th>RSS unrestricted</th><th>U (LR)</th><th>F</th><th>p (F)</th><th>decision at 5%</th></tr></thead><tbody>${row('y₁ does not cause y₂', a)}${row('y₂ does not cause y₁', b)}</tbody></table>`;
      f.out.innerHTML = `<span>y₁ → y₂: U = <b>${n2(a.LR)}</b>, ${a.pF < 0.0001 ? 'p &lt; <b>0.0001</b>' : 'p = <b>' + num(4)(a.pF) + '</b>'}</span><span>y₂ → y₁: U = <b>${n2(b.LR)}</b>, p = <b>${num(4)(b.pF)}</b></span><span>critical value: <b>${n2(crit)}</b></span>`;
      explain(f.calc, null, [
        [`To test the null hypothesis “y₁ does not Granger-cause y₂” we run two regressions for y₂. The unrestricted model contains the past values of both y₂ itself and y₁ (with M = ${M} lags), the restricted one only its own past:`, String.raw`\text{unrestricted: } y_{2,t} = c_1 + \sum_{s=1}^{M}\phi_s y_{2,t-s} + \sum_{s=1}^{M}\gamma_s y_{1,t-s} + \epsilon_{1,t}, \qquad \text{restricted: } y_{2,t} = c_2 + \sum_{s=1}^{M}\alpha_s y_{2,t-s} + \epsilon_{2,t}`],
        [`If the past of y₁ does not help, the residual variance of the two models is nearly the same. The test statistic used in class is T times the logarithm of the ratio of the two estimated error variances (\\(\\hat\\sigma^2 = \\text{RSS}/T\\)); under H₀ it has asymptotically a χ²(M) distribution (likelihood ratio test):`, String.raw`U = T\ln\frac{\hat\sigma^2_{\text{restricted}}}{\hat\sigma^2_{\text{unrestricted}}} = ${a.T}\cdot\ln\frac{${F(a.rssR, 2)}}{${F(a.rssU, 2)}} = ${F(a.LR, 3)}`],
        [`We reject H₀ if U is larger than the 95% quantile of the χ²(M) distribution. ${a.LR > crit ? 'Here we reject it: the past of y₁ significantly improves the prediction of y₂.' : 'Here we do not reject it: on this sample the past of y₁ does not significantly improve the prediction of y₂' + (gm > 0 ? ', although the true γ is not zero (type II error; with a small γ a longer time series is needed).' : '.')}`, String.raw`U = ${F(a.LR, 3)}\ ${a.LR > crit ? String.raw`\gt` : String.raw`\le`}\ \chi^2_{0.95}(${M}) = ${F(crit, 3)}, \qquad p = ${a.pLR < 0.0001 ? String.raw`\lt 0.0001` : F(a.pLR, 4)}`],
        ['In a small sample the F-test is more accurate (the causality function of the vars package and lmtest::grangertest give this too), which scales the difference of the sums of squared errors with the degrees of freedom:', String.raw`F = \frac{(\text{RSS}_{\text{r}} - \text{RSS}_{\text{u}})/M}{\text{RSS}_{\text{u}}/(T - ${a.ku})} = ${F(a.F, 3)} \sim F(${M},\ ${a.T - a.ku}), \qquad p = ${a.pF < 0.0001 ? String.raw`\lt 0.0001` : F(a.pF, 4)}`],
        [`In the reverse direction (y₂ → y₁) the true effect is zero, so the U statistic differs from zero only because of chance: ${n3(b.LR)}, p = ${num(4)(b.pF)}. For this sample ${b.pF < 0.05 ? 'we reject it all the same (type I error, it occurs with a chance of 5%).' : 'we correctly do not reject it.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 3. Méret és erő szimulációval (órai kísérlet) ----------
  const NS = [50, 100, 200, 400, 800];
  function vizPower(root) {
    const f = frame(root, 'Size and power: how reliable is the Granger test? (200 simulations per sample size)', 'The experiment from class: the same DGP as above, with a sample length of 50, 100, 200, 400 and 800. The power is the rate of detecting the (true) Granger causality in the direction y₁ → y₂, and the size is the rate of falsely detecting the non-existent causality y₂ → y₁. Both in two versions: with a known lag (M = 1) and with a lag chosen by the AIC from 1–5.');
    const go = later(() => { f.out.innerHTML = '<span>simulation running…</span>'; setTimeout(upd, 30); });
    const sG = slider(f.ctr, { label: 'effect of y₁ on y₂ γ', min: 0, max: 0.3, step: 0.01, value: 0.05, format: n2 }, () => go());
    const sA = slider(f.ctr, { label: 'significance level α', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: n2 }, () => go());
    function upd() {
      const gm = sG.value, al = sA.value, R = 200, g = rng(9), res = NS.map(() => ({ pk: 0, sk: 0, pa: 0, sa: 0, lag: 0 }));
      NS.forEach((n, ni) => { for (let r = 0; r < R; r++) { const Y = simVAR([[0.6, 0], [gm, 0.6]], n, g, null), q = res[ni];
        q.pk += (granger(Y, 1, 0, 1).pF < al ? 1 : 0) / R; q.sk += (granger(Y, 0, 1, 1).pF < al ? 1 : 0) / R;
        const p = aicLag(Y, [0, 1], 5); q.lag += p / R; q.pa += (granger(Y, 1, 0, p).pF < al ? 1 : 0) / R; q.sa += (granger(Y, 0, 1, p).pF < al ? 1 : 0) / R; } });
      const L = [['pk', 'power, M = 1', C1], ['pa', 'power, M chosen with AIC', C3], ['sk', 'size, M = 1', C2], ['sa', 'size, M chosen with AIC', C4]];
      draw(f.plot, { width: 760, height: 360, autoFit: false, x: { domain: [-0.3, 4.3], label: 'length of the time series T', format: v => (Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 4 ? n0(NS[Math.round(v)]) : ''), ticks: 5 }, y: { domain: [0, 1.02], label: 'rejection rate', format: v => num(0)(100 * v) + '%' },
        legend: L.map(([, l, c]) => ({ label: l, color: c })).concat([{ label: `α = ${n2(al)}`, color: MUTED }]),
        series: [{ type: 'hline', value: al, color: MUTED, dash: '4 4' }].concat(L.flatMap(([k, l, c]) => [{ type: 'line', data: res.map((q, i) => [i, q[k]]), color: c, width: 2.4, name: l }, { type: 'points', data: res.map((q, i) => [i, q[k]]), color: c, r: 4.5, name: l }])),
        tooltip: (q, se) => `T = ${NS[q[0]]}<br>${se.name}: ${pc(q[1], 1)}` });
      const last = res[4];
      f.out.innerHTML = `<span>power at T = 800: <b>${pc(last.pk, 0)}</b> (M = 1), <b>${pc(last.pa, 0)}</b> (AIC)</span><span>size at T = 800: <b>${pc(last.sk, 1)}</b>, <b>${pc(last.sa, 1)}</b></span><span>average M chosen (T = 50 / 800): <b>${n2(res[0].lag)} / ${n2(last.lag)}</b></span>`;
      const ncp = 800 * gm * gm / (1 - 0.36), pow = 1 - normCdf(normInv(1 - al / 2) - Math.sqrt(ncp)) + normCdf(-normInv(1 - al / 2) - Math.sqrt(ncp));
      explain(f.calc, null, [
        ['The size is the frequency of the type I error: in what proportion we reject a null hypothesis that is in fact true. For a good test this is close to α. Here the H₀ of the test in the direction y₂ → y₁ is true, so the simulated rejection rate is an estimate of the size:', String.raw`\widehat{\text{size}} = \frac{\#\{p \lt \alpha \mid H_0 \text{ true}\}}{200}, \qquad T = 800\text{: } ${F(last.sk, 3)} \ \ (\alpha = ${F(al, 2)})`],
        ['The power is the probability of detecting an existing effect. With a small γ it is large only on a long time series. An approximation of the power with one lag: the standard deviation of the estimate of γ is roughly \\(\\sqrt{(1 - \\phi^2)/T}\\) (because the variance of y₁ is \\(1/(1 - \\phi^2)\\)), so the expected value of the t-statistic is \\(\\gamma\\sqrt{T/(1 - \\phi^2)}\\):', String.raw`\text{power}(T = 800) \approx \Phi\Big(\gamma\sqrt{\tfrac{T}{1 - 0.36}} - z_{1-\alpha/2}\Big) = ${F(pow, 3)}, \qquad \text{simulated: } ${F(last.pk, 3)}`],
        [`If we choose the number of lags with AIC, we sometimes include more than necessary (for T = 50 on average ${n2(res[0].lag)} lags, although 1 is enough). The test then has M degrees of freedom, and the extra parameters can take away a part of the power; in this setting the power at T = 800 is ${pc(last.pa, 0)} compared with ${pc(last.pk, 0)} with a known order, and the difference here is ${Math.abs(last.pa - last.pk) < 0.04 ? 'small, because on a large sample AIC mostly chooses 1 correctly' : 'considerable'}. The size stays close to α in both versions (with a fluctuation of ±3 percentage points because of the 200 simulations). If, however, the true lag is longer than we assume, the test with a fixed M = 1 may be misspecified: this is why we choose with an information criterion in practice.`, String.raw`\text{AIC}(M) = \ln\det\hat\Sigma_M + \frac{2MK^2}{T}, \quad K = 2`],
      ]);
    }
    go();
  }

  // ---------- 4. Kétváltozós kontra többváltozós próba: közvetett hatás és közös ok ----------
  const NS4 = [100, 250, 500, 1000, 2000];
  function simCC(n, c, g) { let x = 0, y = 0, z1 = 0, z2 = 0; const out = []; for (let t = 0; t < n + 100; t++) { const z = 0.5 * z1 + normal(g), nx = 0.5 * x + c * z1 + normal(g), ny = 0.5 * y + c * z2 + normal(g); x = nx; y = ny; z2 = z1; z1 = z; if (t >= 100) out.push([y, x, z]); } return out; }
  function vizInd(root) {
    const f = frame(root, 'Omitted variable in time series: indirect effect and common cause', 'Two scenarios, both with three variables, of which we observe only two. Chain (the example from class, following the paper of Hué et al.): y₂ → y₃ → y₁, there is no direct effect y₂ → y₁. Common cause: z moves x with a delay of one period and y with a delay of two periods, and there is no relationship between x and y. In both cases we test whether the “left-hand” variable Granger-causes the right-hand one: with a bivariate model, and with the third variable included too. 200 simulations per sample size.');
    const go = later(() => { f.out.innerHTML = '<span>simulation running…</span>'; setTimeout(upd, 30); });
    const sc = choice(f, [['lanc', 'Chain: y₂ → y₃ → y₁'], ['kozos', 'Common cause: x ← z → y']], 'lanc', () => go());
    const sC = slider(f.ctr, { label: 'strength of the relationships c', min: 0.1, max: 0.6, step: 0.05, value: 0.3, format: n2 }, () => go());
    const sP = slider(f.ctr, { label: 'number of lags M', min: 1, max: 3, step: 1, value: 2, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const s = sc(), c = sC.value, M = sP.value, R = 200, g = rng(33), bi = [], mu = [];
      NS4.forEach(n => { let a = 0, b = 0; for (let r = 0; r < R; r++) { const Y = s === 'lanc' ? simVAR([[0.5, 0, c], [0, 0.5, 0], [0, c, 0.5]], n, g, null) : simCC(n, c, g);
        a += (granger(Y, 0, 1, M).pF < 0.05 ? 1 : 0) / R; b += (granger(Y, 0, 1, M, [2]).pF < 0.05 ? 1 : 0) / R; } bi.push(a); mu.push(b); });
      const cs = F(c, 2).replace('{,}', '.'), lab = s === 'lanc' ? ['y₂', 'y₁', 'y₃'] : ['x', 'y', 'z'];
      dag(Lp, s === 'lanc' ? { w: 470, h: 250, minScale: 0.65, aria: 'Chain: y2 causes y3, y3 causes y1',
        nodes: { A: party(90, 190, 'y₂', 'observed', 'me', 120), B: party(380, 190, 'y₁', 'observed', 'cp', 120), Cc: party(235, 55, 'y₃', 'omitted variable', 'mkt', 170) },
        edges: [{ from: 'A', to: 'Cc', label: 'c = ' + cs, color: 'c1' }, { from: 'Cc', to: 'B', label: 'c = ' + cs, color: 'c1' }, { from: 'A', to: 'B', label: 'no direct effect', color: 'muted', dash: '4 4' }] }
        : { w: 470, h: 250, minScale: 0.65, aria: 'Common cause: z causes x and y',
        nodes: { A: party(90, 190, 'x', 'observed', 'me', 120), B: party(380, 190, 'y', 'observed', 'cp', 120), Cc: party(235, 55, 'z', 'omitted common cause', 'mkt', 170) },
        edges: [{ from: 'Cc', to: 'A', label: 'delay of 1 period', color: 'c1' }, { from: 'Cc', to: 'B', label: 'delay of 2 periods', color: 'c1' }, { from: 'A', to: 'B', label: 'no relationship', color: 'muted', dash: '4 4' }] });
      draw(Rp, { width: 380, height: 300, autoFit: false, x: { domain: [-0.3, 4.3], label: 'length of the time series T', format: v => (Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 4 ? n0(NS4[Math.round(v)]) : ''), ticks: 5 }, y: { domain: [0, 1.02], label: `“${lab[0]} → ${lab[1]}” rejected`, format: v => num(0)(100 * v) + '%' },
        legend: [{ label: 'bivariate test', color: C2 }, { label: `with ${lab[2]} included`, color: C1 }, { label: '5%', color: MUTED }],
        series: [{ type: 'hline', value: 0.05, color: MUTED, dash: '4 4' }, { type: 'line', data: bi.map((v, i) => [i, v]), color: C2, width: 2.4, name: 'bivariate' }, { type: 'points', data: bi.map((v, i) => [i, v]), color: C2, r: 4.5, name: 'bivariate' },
          { type: 'line', data: mu.map((v, i) => [i, v]), color: C1, width: 2.4, name: 'trivariate' }, { type: 'points', data: mu.map((v, i) => [i, v]), color: C1, r: 4.5, name: 'trivariate' }],
        tooltip: (q, se) => `T = ${NS4[q[0]]}<br>${se.name}: ${pc(q[1], 1)}` });
      f.out.innerHTML = `<span>bivariate, T = 2000: <b>${pc(bi[4], 0)}</b> false “causality”</span><span>with ${lab[2]} included: <b>${pc(mu[4], 1)}</b></span>`;
      explain(f.calc, null, s === 'lanc' ? [
        ['The true model is a trivariate VAR(1), in which y₂ affects y₁ only through y₃:', String.raw`y_{1,t} = 0.5\,y_{1,t-1} + ${F(c, 2)}\,y_{3,t-1} + \varepsilon_{1,t}, \quad y_{3,t} = ${F(c, 2)}\,y_{2,t-1} + 0.5\,y_{3,t-1} + \varepsilon_{3,t}`],
        ['If we do not observe y₃, substitution shows that y₁ still depends on the past of y₂, with a delay of two periods. The bivariate test sees this indirect, transmitted effect as “Granger causality”; the more certainly, the larger the sample:', String.raw`y_{1,t} = 0.5\,y_{1,t-1} + ${F(c * c, 3)}\,y_{2,t-2} + \ldots \qquad (\text{a } c^2 = ${F(c * c, 3)} \text{ transmitted effect})`],
        [`Result: at T = 2000 the bivariate test detects causality y₂ → y₁ in ${pc(bi[4], 0)} of the cases. If we include the lags of y₃ too, the test measures the direct effect, and correctly rejects only in about 5% of the cases (${pc(mu[4], 1)}). For M = 1 the bivariate error is smaller, because it “sees” the two-period effect only through the autocorrelation of y₂.`, null],
        ['This is not necessarily an error: indirect causality is a real predictive relationship too (Dufour and Renault 1998: causality over several steps). In networks, however, the bivariate estimate (Billio et al. 2012) blurs the direct and the indirect relationships, so it shows a denser network than the true one.', null],
      ] : [
        ['The common cause, z, moves x with a delay of one period and y with a delay of two; there is no relationship at all between x and y:', String.raw`x_t = 0.5\,x_{t-1} + ${F(c, 2)}\,z_{t-1} + u_t, \qquad y_t = 0.5\,y_{t-1} + ${F(c, 2)}\,z_{t-2} + v_t`],
        ['Since today\'s value of x reflects yesterday\'s value of z, and tomorrow\'s value of y depends on the same z, the past of x predicts y: x Granger-causes y in the bivariate model, although there is no causal relationship between them. This is why Granger causality is not the same as true causality.', String.raw`\mathrm{corr}(x_{t-1}, y_t) \ne 0 \quad\text{because of z}`],
        [`If we include z too, with ${M} lags, ${M >= 2 ? 'the effect of z₍ₜ₋₂₎ is controlled, so the test correctly finds no causality (' + pc(mu[4], 1) + ').' : 'the two-period effect of z remains uncontrolled, and the trivariate test wrongly shows causality too (' + pc(mu[4], 0) + '). Set M to 2!'}`, null],
        ['Lesson: Granger causality is a concept relative to the information set considered. If a common cause is left out, or we use too few lags, we get spurious causality.', null],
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
    const f = frame(root, 'Granger causality network for five time series: pairwise tests, full VAR and adaptive lasso-VAR', 'The example from class with five time series (based on Kock and Callot 2015): the third time series affects all the others (coefficients 0.08; 0.07; 0.08; 0.09, multiplied with the slider), the others only their own past; the correlation of the errors is 0.2^|i − j|. On the left the estimated network of one simulated sample (arrow from j to i: j Granger-causes i), on the right the average of 40 samples for all three methods.');
    const go = later(() => { f.out.innerHTML = '<span>simulation running…</span>'; setTimeout(upd, 30); });
    const meth = choice(f, [['biv', 'Pairwise (bivariate) tests'], ['full', 'Full VAR tests'], ['ada', 'Adaptive lasso-VAR (BIC)']], 'full', () => go());
    const corr = choice(f, [['raw', 'α = 5% per test'], ['bonf', 'Bonferroni (20 tests)']], 'raw', () => go());
    const sT = slider(f.ctr, { label: 'length of the time series T', min: 100, max: 2000, step: 100, value: 500, format: n0 }, () => go());
    const sK = slider(f.ctr, { label: 'multiplier of the cross effects', min: 1, max: 4, step: 0.5, value: 2, format: n1 }, () => go());
    const sS = slider(f.ctr, { label: 'sample number', min: 1, max: 20, step: 1, value: 1, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const T = sT.value, k = sK.value, B = BK.map((r, i) => r.map((v, j) => (i !== j ? v * k : v))), m = meth(), bonf = corr() === 'bonf';
      const E = netEdges(simVAR(B, T, rng(500 + 31 * sS.value), LK), m, bonf), pos = [0, 1, 2, 3, 4].map(q => { const a = -Math.PI / 2 + q * 2 * Math.PI / 5; return [280 + 170 * Math.cos(a), 205 + 150 * Math.sin(a)]; });
      const nodes = {}; pos.forEach(([x, y], q) => { nodes['T' + (q + 1)] = party(Math.round(x), Math.round(y), 'TS' + (q + 1), q === 2 ? 'transmitter of shocks' : '', q === 2 ? 'me' : 'bank', 92); });
      const edges = []; let tp = 0, fp = 0, fn = 0;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { if (i === j) continue; const tru = B[i][j] !== 0;
        if (E[i][j] && tru) { tp++; edges.push({ from: 'T' + (j + 1), to: 'T' + (i + 1), label: F(B[i][j], 2).replace('{,}', '.'), color: 'c1' }); }
        else if (E[i][j]) { fp++; edges.push({ from: 'T' + (j + 1), to: 'T' + (i + 1), label: 'false', color: 'c4', dash: '5 4' }); }
        else if (tru) { fn++; edges.push({ from: 'T' + (j + 1), to: 'T' + (i + 1), label: 'missed', color: 'muted', dash: '2 4' }); } }
      dag(Lp, { w: 560, h: 420, minScale: 0.55, aria: 'The estimated Granger network', nodes, edges });
      const R = 40, g = rng(77), st = { biv: [0, 0], full: [0, 0], ada: [0, 0] };
      for (let r = 0; r < R; r++) { const Y = simVAR(B, T, g, LK); ['biv', 'full', 'ada'].forEach(q => { const e = netEdges(Y, q, bonf); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (i !== j && e[i][j]) st[q][B[i][j] !== 0 ? 0 : 1] += 1 / R; }); }
      const NM = { biv: 'pairwise tests', full: 'full VAR tests', ada: 'adaptive lasso-VAR' }, CC = { biv: C2, full: C1, ada: C3 };
      Rp.innerHTML = hbarsHTML('True edges found (of 4), average of 40 samples', Object.keys(NM).map(q => [NM[q], st[q][0], CC[q], n2(st[q][0])]), 4)
        + hbarsHTML('False edges (of 16 possible)', Object.keys(NM).map(q => [NM[q], st[q][1], CC[q], n2(st[q][1])]), Math.max(2, ...Object.values(st).map(v => v[1])));
      f.out.innerHTML = `<span>on this sample: <b>${tp}</b> true edges found, <b>${fp}</b> false, <b>${fn}</b> missed</span>`;
      explain(f.calc, null, [
        ['The nodes of a Granger network are the time series, and there is an edge pointing from j to i if the past of j significantly improves the prediction of i. The true network can be read from the non-zero off-diagonal elements of the matrix B: here the third column.', String.raw`j \to i \iff B_{ij} \ne 0, \qquad B_{\cdot 3} = (${[0, 1, 3, 4].map(i => F(B[i][2], 2)).join(';\\ ')})`],
        ['Pairwise test (Billio et al. 2012): for every pair (i, j) we estimate a separate bivariate VAR. It is fast, but does not filter out the effect of the third variables, so false edges arising from indirect effects and common causes can appear. The full VAR contains the lags of all variables in every equation, and tests in this: this measures the direct effects.', String.raw`y_{i,t} = c + \sum_{m=1}^{5} B_{im}\,y_{m,t-1} + \varepsilon_{i,t}, \qquad H_0: B_{ij} = 0`],
        [`There are twenty directed pairs, so we carry out twenty tests; at α = 5% we can expect on average 16 · 0.05 = 0.8 false edges just because of chance. With the Bonferroni correction (α/20 = 0.0025) the number of false edges is small, but in exchange some of the weak true edges may be lost (see the p-hacking chapter).`, String.raw`E(\text{false edge}) = 16\cdot\alpha = ${F(16 * (bonf ? 0.0025 : 0.05), 2)}`],
        ['Adaptive lasso-VAR (Kock and Callot 2015): penalised regression by equation with weights calculated from OLS, with λ chosen by BIC (on a time series random cross-validation would leak information). It does not carry out a test but selects variables: there is an edge if the coefficient is not zero. It also works with many time series (kp &gt; T), where the full VAR tests no longer do.', String.raw`\min_{\beta_i}\ \frac{1}{2T}\sum_t \big(y_{i,t} - x_{t-1}^{\top}\beta_i\big)^2 + \lambda\sum_j \hat w_{ij}|\beta_{ij}|, \qquad \text{BIC}(\lambda) = T\ln\frac{\text{RSS}}{T} + \text{df}\cdot\ln T`],
        [`On the average of 40 samples: pairwise ${n2(st.biv[0])} true / ${n2(st.biv[1])} false, full VAR ${n2(st.full[0])} / ${n2(st.full[1])}, adaptive lasso ${n2(st.ada[0])} / ${n2(st.ada[1])} edges. On a short time series and with weak cross effects every method loses true edges: in this case the lack of the network does not prove the lack of the relationship.`, null],
        ['The false edges of the pairwise tests multiply as the cross effects get stronger and the sample grows (try it: T = 2000, multiplier 4). The reason is that TS3 is the common cause of the other four series: the past of TS3 moves both TS1 and TS2, so in a bivariate model the past of TS1 predicts TS2, and vice versa. The full VAR and the adaptive lasso control for TS3, so for them the number of false edges does not grow; this is the common cause example of section 4 at network scale.', null],
      ]);
    }
    go();
  }

  const DEALS = {
    info: { w: 900, h: 270, aria: 'The two information sets of Granger causality', minScale: 0.6,
      nodes: { A: party(150, 70, 'past of y_i', 'y_i,t−1, y_i,t−2, …', 'bank', 220), B: party(150, 210, 'past of y_j', 'y_j,t−1, y_j,t−2, …', 'mkt', 220),
        F: party(720, 140, 'prediction of y_i,t', 'E(y_i,t | information)', 'me', 240) },
      edges: [{ from: 'A', to: 'F', label: 'in both models', color: 'c1' }, { from: 'B', to: 'F', label: 'only in the unrestricted one: does it reduce the error?', color: 'c4', dash: '5 4' }],
      caption: 'Granger causality is formulated in the language of prediction. y_j Granger-causes y_i if the prediction of y_i on the basis of the full information set (the past of both series) has a smaller error variance than on the basis of the own past of y_i alone. The test measures the contribution of the dashed arrow.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Econometrics · Chapter 6</p>
  <h1>Granger causality: lead-lag relationships and causality networks between time series</h1>
  <p class="hero-lead">Does today's movement of one market predict tomorrow's return of another? Granger causality formalises this question: a time series “causes” another if its past helps in predicting the other. The chapter shows how we estimate the vector autoregression (VAR), how we test Granger causality, how large a sample makes the test reliable, why it gives a misleading result if a variable is left out, and how a Granger causality network is built from many time series, even with the lasso.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{H_0:\ E\big(y_{i,t} \mid I(t-1)\big) = E\big(y_{i,t} \mid I_{-y_j}(t-1)\big)} \qquad \htmlClass{c-prem}{U_{ji} = T\ln\frac{\hat\sigma^2_{i,2}}{\hat\sigma^2_{i,1}} \sim \chi^2(M)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>no Granger causality: the past of y_j does not improve the prediction of y_i</span><span><i class="c-prem-bg"></i>the test statistic used in class: the ratio of the error variances of the restricted and the unrestricted model</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-var"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 20 20, 30 50, 44 30 S 70 20, 84 36 S 104 30, 112 24" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M8 48 C 24 44, 34 26, 52 42 S 78 30, 92 46 S 108 36, 112 34" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/></svg><b>1. Lead-lag, VAR</b><span>who leads, who follows?</span></a></li>
    <li><a href="#c-proba"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 20 8, 40 8, 60 40 S 90 56, 112 56" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M80 52 L112 56 L112 46 Z" fill="var(--hero-accent)"/></svg><b>2. The test</b><span>restricted and unrestricted model</span></a></li>
    <li><a href="#c-meret"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 C 40 50, 60 20, 110 10" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 50 H110" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/></svg><b>3. Size and power</b><span>with simulation</span></a></li>
    <li><a href="#c-kihagyott"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="12" r="8" fill="currentColor" opacity=".5"/><circle cx="22" cy="52" r="8" fill="var(--hero-accent)"/><circle cx="98" cy="52" r="8" fill="var(--hero-accent)"/><path d="M54 18 L28 46 M66 18 L92 46" stroke="currentColor" stroke-width="2" opacity=".7"/><path d="M32 52 H88" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/></svg><b>4. Omitted variable</b><span>indirect effect, common cause</span></a></li>
    <li><a href="#c-halozat"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="32" r="8" fill="var(--hero-accent)"/><circle cx="18" cy="14" r="6" fill="currentColor" opacity=".5"/><circle cx="102" cy="14" r="6" fill="currentColor" opacity=".5"/><circle cx="18" cy="52" r="6" fill="currentColor" opacity=".5"/><circle cx="102" cy="52" r="6" fill="currentColor" opacity=".5"/><path d="M54 28 L24 16 M66 28 L96 16 M54 36 L24 50 M66 36 L96 50" stroke="currentColor" stroke-width="2" opacity=".7"/></svg><b>5. Networks</b><span>pairwise, VAR, lasso</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-var">Lead-lag, VAR</a><a href="#c-proba">Granger test</a><a href="#c-meret">Size and power</a><a href="#c-kihagyott">Omitted variable</a><a href="#c-halozat">Networks, lasso-VAR</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The lasso and the adaptive lasso are in the <a href="#/oko/lasso">Regularisation</a> chapter, AIC and BIC in the <a href="#/oko/ic">Information criteria</a> chapter, and the connectedness network built on the VAR model in the <a href="#/oko/dy">Diebold–Yilmaz</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Time series and lag</b><i>one variable through time</i><p>A time series is the values of the same variable measured at consecutive points in time ($y_1, y_2, \dots, y_T$). Lag k is the value k periods earlier: $y_{t-k}$. Granger causality is always about a lagged relationship, that is, one “coming earlier in time”.</p></div>
  <div><b>Stationarity</b><i>weak stationarity</i><p>A time series is stationary if its expected value, variance and autocovariances do not depend on time. The usual distribution of the Granger test is valid for stationary series; not for prices with a trend or following a random walk, so we work with returns or differences instead of prices.</p></div>
  <div><b>Autoregression</b><i>AR(p)</i><p>A model in which we regress the variable on its own past values: $y_t = c + \phi_1 y_{t-1} + \dots + \phi_p y_{t-p} + \varepsilon_t$. An AR(1) is stationary if $|\phi| \lt 1$.</p></div>
  <div><b>VAR model</b><i>vector autoregression</i><p>A joint model of several time series, in which we regress every variable on the lags of all variables: $Y_t = c + B_1 Y_{t-1} + \dots + B_p Y_{t-p} + \varepsilon_t$. Element (i, j) of the matrices $B$ measures how the past of variable j affects today's value of variable i. It can be estimated with OLS by equation.</p></div>
  <div><b>Lead-lag relationship</b><i>leading and following</i><p>If the movement of one series is followed on average by a similar movement of the other one or more periods later, the first “leads” and the second “lags”. Such can be for example the relationship of large- and small-cap shares, or of the futures and the spot market.</p></div>
  <div><b>Information set</b><i>I(t − 1)</i><p>Everything that we know at time t − 1: all past values of the variables considered. Granger causality is always to be understood relative to a given information set; if we include other variables too, the result can change.</p></div>
  <div><b>Granger causality</b><i>Granger, 1969</i><p>y_j Granger-causes y_i if the conditional expected value (best prediction) of y_i with the full information set differs from what we would get without the past of y_j. In short: the past of y_j decreases the variance of the prediction error of y_i. This is a predictive, not necessarily causal relationship.</p></div>
  <div><b>Restricted and unrestricted model</b><i>without and with the other series</i><p>The unrestricted model regresses y_i on its own lags and on those of y_j, the restricted one only on its own. The null hypothesis is that the coefficient of every lag of y_j is zero, that is, the restricted model is enough.</p></div>
  <div><b>Likelihood ratio and F-test</b><i>LR, Wald, F</i><p>Three related tests for the same question. The LR measures the logarithmic ratio of the error variances of the two models, the Wald and the F the difference of the sums of squared errors. On a large sample all lead to the same place; on a small sample the F is the more accurate.</p></div>
  <div><b>Size and power</b><i>false alarms and detections</i><p>The size is the probability that we reject a true null hypothesis (type I error); for a good test this is α. The power is the probability of detecting an existing effect. Both can be measured with simulation: we generate many samples from a known model, and count the rejections.</p></div>
  <div><b>Lag order</b><i>how far back we look</i><p>How many lags we should include in the VAR (M or p). With too few the model is misspecified, with too many the unnecessarily many parameters reduce the power. In practice we choose it with an information criterion (AIC, BIC), as the VARselect function of the vars package does.</p></div>
  <div><b>Granger causality network</b><i>directed graph</i><p>With many time series we test Granger causality for every directed pair (j, i); where it is significant, we draw an edge pointing from j to i. This is how Billio et al. (2012) measured the density of the relationships between banks, insurers and funds before the crisis.</p></div>
</div>

<h3>A little history</h3>
<p>The idea comes from a remark of Norbert Wiener in 1956: a process “influences” another if knowing it improves the prediction of the other. Clive Granger made this testable for linear models in Econometrica in 1969, and in 2003 (partly for this) received the Nobel Memorial Prize in Economics. The 1972 paper of Christopher Sims examined the relationship of the money supply and national income in this way, and in 1980 he made the VAR model a basic tool of macroeconometrics.</p>
<p>In finance it became popular after the 2008 crisis: Billio, Getmansky, Lo and Pelizzon showed in 2012 with Granger causality networks that the density of the relationships between financial institutions had grown before the crisis. At the same time Diebold and Yilmaz built a connectedness index from the variance decomposition based on the VAR. The problem of high dimension (many time series, short sample) was solved by the lasso-VAR: Kock and Callot (2015) gave finite-sample guarantees, Wilms, Gelper and Croux (2016) used the adaptive lasso and the bootstrap to test the predictive power of business sentiment indices, and Hecq, Margaritella and Smeekes (2021) worked out a valid Granger test after the lasso. Granger himself warned that the concept means prediction, not causation, so we always use the expression “Granger causality” together with his name.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Causality = predictive power</strong><p>y_j Granger-causes y_i if the past of y_j helps in predicting y_i, beyond what the own past of y_i can do. The test compares the error variances of two regressions.</p></div>
  <div class="tile t2"><strong>The result depends on the information set</strong><p>An omitted third variable can cause spurious causality (common cause), or can make an indirect effect look direct. The same pair can give different results in the bivariate and the multivariate model.</p></div>
  <div class="tile t3"><strong>Many time series need a penalty</strong><p>A VAR(p) with N variables estimates Np parameters per equation. With many time series this is more than the number of observations: in this case the lasso-VAR selects the relevant relationships, and the network is built from this.</p></div>
</div>

<h3>The assumptions of the Granger test, and why they are needed</h3>
<div class="assume">
<p><b>1. The series are stationary (or we adjust the test to the non-stationarity).</b> The derivation of the χ² and F distributions assumes stationary series. With random walks the regression can be spurious (Granger–Newbold), and the test rejects too often. So we use returns instead of prices, or the augmented VAR of Toda and Yamamoto, which corrects with an extra lag that is not tested.</p>
<p><b>2. The lag order is large enough.</b> If the true effect appears with a delay of two periods but we include only one lag, we do not see the effect, or the lags left out cause autocorrelated errors. An order that is too large, on the other hand, loses power. So we choose the order with an information criterion, and it is worth checking that the residuals are not autocorrelated.</p>
<p><b>3. Every important variable is in the information set.</b> Granger causality is a relative concept: if a common cause or an intermediary variable is left out, the result changes. This is the time series equivalent of omitted variable bias.</p>
<p><b>4. The relationship is linear and constant in time.</b> The VAR is a linear model with constant coefficients. If the relationship is strong only in a crisis, or is nonlinear (for example it spreads only with large movements), the linear test on the full sample can blur it. So estimates with a rolling window and versions based on quantiles or volatility are used.</p>
<p><b>5. The errors are white noise with finite variance.</b> The distribution of the test statistic assumes that the residuals are not autocorrelated and have no extremely fat tail. With financial returns heteroscedasticity (volatility clusters) is frequent: in this case a Wald test calculated with a robust (for example Newey–West) standard error or the bootstrap is the safe choice.</p>
<p><b>6. The contemporaneous relationship is not measured by the test.</b> If two markets react to a piece of news on the same day, that appears in the correlation of the errors, not in the lagged coefficients. With daily data a fast (intraday) transmission therefore looks contemporaneous, and the Granger test does not find it; the frequency of the data is part of the model too.</p>
</div>
</section>

<section class="sec" id="c-var">
<h2><span class="num">1</span>Lead-lag relationship and the VAR model</h2>
<p>The starting point is the question: how can we measure the lead-lag relationship between time series? Granger causality is used today from neuroscience (the connection of brain areas) through genomics and climate research to the analysis of social media. The definition from class: “xᵢ does not cause xⱼ if using the past of xᵢ does not decrease the variance of the prediction of xⱼ.” For this first a model is needed that describes several time series together: this is the VAR.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">VAR(p) model</span>$$Y_t = c + \sum_{s=1}^{p} B_s Y_{t-s} + \varepsilon_t, \qquad \varepsilon_t \sim (0, \Sigma)$$<p>With N variables $1 + Np$ parameters per equation. Every equation can be estimated separately with OLS, because the same explanatory variables are in them.</p></div>
  <div class="fcard"><span class="flabel">Stability (stationarity)</span>$$\max_k |\mu_k(B)| \lt 1$$<p>For a VAR(1) the absolute value of every eigenvalue of the matrix B is less than 1. Then the effect of the shocks dies out geometrically, and the system has a stationary distribution.</p></div>
  <div class="fcard"><span class="flabel">Cross-correlation</span>$$r(k) = \mathrm{corr}\big(y_{1,t-k},\ y_{2,t}\big)$$<p>If it is large at positive k, y₁ leads. In itself it is not enough for causality, because the own autocorrelation of the series distorts it too; the Granger test tests the relationship with the own past filtered out.</p></div>
</div>
<div class="viz" id="viz-lead"></div>
</section>

<section class="sec" id="c-proba">
<h2><span class="num">2</span>The Granger test</h2>
<p>The null hypothesis in the notation used in class: y_j does not Granger-cause y_i if the conditional expected value of y_i is the same with the full information set as without the past of y_j.</p>
<div class="deal" data-deal="info"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The null hypothesis</span>$$H_0:\ E\big(y_{i,t} \mid I(t-1)\big) = E\big(y_{i,t} \mid I_{-y_j}(t-1)\big)$$<p>$I(t-1) = \{(y_{i,s}, y_{j,s}) : s \le t-1\}$ is the full past of the two series, $I_{-y_j}(t-1) = \{y_{i,s} : s \le t-1\}$ only the past of y_i.</p></div>
  <div class="fcard"><span class="flabel">Unrestricted VAR equation</span>$$y_{i,t} = c_1 + \sum_{s=1}^{M}\phi_s y_{i,t-s} + \sum_{s=1}^{M}\gamma_s y_{j,t-s} + \epsilon_{i,1,t}$$<p>H₀ in the linear model: $\gamma_1 = \dots = \gamma_M = 0$.</p></div>
  <div class="fcard"><span class="flabel">Restricted equation</span>$$y_{i,t} = c_2 + \sum_{s=1}^{M}\alpha_s y_{i,t-s} + \epsilon_{i,2,t}$$<p>Only its own past. If H₀ is true, the error variance is hardly larger than that of the unrestricted model.</p></div>
  <div class="fcard"><span class="flabel">Test statistic and decision</span>$$U_{ji} = T\ln\frac{\hat\sigma^2_{i,2}}{\hat\sigma^2_{i,1}}, \qquad U_{ji} \gt \chi^2_{1-\eta}(M) \Rightarrow H_0 \text{ rejected}$$<p>η is the significance level, M the number of coefficients tested. The F version: $F = \frac{(\text{RSS}_2 - \text{RSS}_1)/M}{\text{RSS}_1/(T - k)}$.</p></div>
</div>
<div class="viz" id="viz-test"></div>
<h3>How do we carry out the test in practice?</h3>
<ol class="steps">
  <li><span class="who">Analyst</span><b>Data preparation.</b> We make the time series stationary (log returns instead of prices, a unit root test if necessary, for example ADF), and align them to the same points in time (different trading days, time zones).</li>
  <li><span class="who">vars</span><b>Choosing the lag order.</b> <code>VARselect(data, lag.max = 5)</code> calculates several information criteria; the code from class takes the best according to AIC.</li>
  <li><span class="who">vars</span><b>Estimating the VAR.</b> <code>VAR(data, p = M)</code> estimates with OLS by equation. It is worth checking the stability (<code>roots()</code>) and the autocorrelation of the residuals (<code>serial.test()</code>).</li>
  <li><span class="who">vars</span><b>The test.</b> <code>causality(var, cause = "y1")$Granger</code> tests with an F-test whether every lag of y₁ is zero in the other equations. In the bivariate case the same is given by <code>lmtest::grangertest(y1, y2, order = M)</code>, or by hand: two <code>lm</code> and the comparison of the sums of squared errors.</li>
  <li><span class="who">Analyst</span><b>Interpretation.</b> We test both directions (there can be mutual causality), with many pairs we correct for multiple testing, and we report the result together with the information set: “y₁ Granger-causes y₂ in the system {y₁, y₂, y₃}, with 2 lags”.</li>
</ol>
</section>

<section class="sec" id="c-meret">
<h2><span class="num">3</span>Size and power: the simulation experiment from class</h2>
<p>A test is good if with a true H₀ it rejects rarely (its size is around α), and with a false H₀ often (its power is large). In class we measured this on the DGP below, with 100 simulations per sample size; the chart uses 200.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The DGP from class</span>$$y_{1,t} = 0.6\,y_{1,t-1} + 0\cdot y_{2,t-1} + \epsilon_{1,t}, \qquad y_{2,t} = 0.05\,y_{1,t-1} + 0.6\,y_{2,t-1} + \epsilon_{2,t}$$<p>y₁ weakly (0.05) Granger-causes y₂, and y₂ does not cause y₁. Sample sizes: 50, 100, 200, 400, 800.</p></div>
  <div class="fcard"><span class="flabel">Power</span>$$\widehat{\text{power}} = \frac{\#\{H_0\!: y_1 \not\to y_2 \text{ rejected}\}}{\text{number of simulations}}$$<p>The rate of detecting the true but weak effect. With a small γ it is large only on a long time series.</p></div>
  <div class="fcard"><span class="flabel">Size</span>$$\widehat{\text{size}} = \frac{\#\{H_0\!: y_2 \not\to y_1 \text{ rejected}\}}{\text{number of simulations}}$$<p>The rate of “detecting” a non-existent causality; for a good test it stays near α whatever the sample size.</p></div>
</div>
<p>The second part of the experiment from class also looked at what happens if we do not know the lag order but choose it with AIC from the range 1–5. The chart shows both versions.</p>
<div class="viz" id="viz-power"></div>
</section>

<section class="sec" id="c-kihagyott">
<h2><span class="num">4</span>Bivariate versus multivariate model: the omitted variable</h2>
<p>The second experiment from class (based on Hué, Lucotte and Tokpavi 2019) examined a system of three variables in which y₂ does not affect y₁ directly, only through y₃. The question: what does the test say if we model only y₁ and y₂ (bivariate estimate), and what if we include y₃ too (multivariate estimate)?</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The DGP from class</span>$$\begin{aligned} y_{1,t} &= 0.5\,y_{1,t-1} + 0\cdot y_{2,t-1} + 0.2\,y_{3,t-1} + \epsilon_{1,t} \\ y_{2,t} &= 0.2\,y_{2,t-1} + \epsilon_{2,t} \\ y_{3,t} &= 0.2\,y_{2,t-1} + 0.6\,y_{3,t-1} + \epsilon_{3,t} \end{aligned}$$<p>Sample sizes from 100 to 3000.</p></div>
  <div class="fcard"><span class="flabel">Bivariate estimate</span>$$y_{1,t} = \alpha\,y_{1,t-1} + \gamma\,y_{2,t-1} + \epsilon_{1,ur,t}$$<p>Because of the omitted y₃, γ takes up the transmitted effect: the test finds “causality”, the more certainly, the larger T.</p></div>
  <div class="fcard"><span class="flabel">Multivariate estimate</span>$$y_{1,t} = \alpha\,y_{1,t-1} + \gamma\,y_{2,t-1} + \beta\,y_{3,t-1} + \epsilon_{1,ur,t}$$<p>Controlling for y₃, γ measures the direct effect, which is zero: the size of the test is α.</p></div>
</div>
<p>In the simulation the strength of the relationships can be set; with the value 0.2 used in class the indirect effect (0.2 · 0.2 = 0.04) is so small that it can be seen only on a very long sample. The second scenario shows a common cause, which is the classical example of the difference between Granger causality and true causality.</p>
<div class="viz" id="viz-ind"></div>
</section>

<section class="sec" id="c-halozat">
<h2><span class="num">5</span>Granger causality networks and the lasso-VAR</h2>
<p>If we have N time series, we can look for Granger causality between N(N − 1) directed pairs. From the significant relationships a directed graph is built, whose density and the in- and out-degrees of its nodes show the connectedness of the system and the role of the individual participants (transmitter or receiver of shocks).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pairwise network (Billio et al. 2012)</span><p>A separate bivariate VAR for every pair. It is simple and fast, but because of the omitted variables it also shows edges arising from indirect effects and common causes, and it is not weighted: it only says whether there is a relationship, not how strong it is.</p></div>
  <div class="fcard"><span class="flabel">Full VAR</span>$$\text{parameters per equation} = 1 + Np$$<p>It measures the direct effects, but with N = 100 time series and p = 2 there are 201 parameters per equation: with a few hundred observations this can no longer be estimated reliably.</p></div>
  <div class="fcard"><span class="flabel">Lasso-VAR</span>$$\min_{\beta_i}\ \frac{1}{T}\sum_t \big(y_{i,t} - x_{t-1}^{\top}\beta_i\big)^2 + 2\lambda_T\|\beta_i\|_1$$<p>Lasso (or adaptive lasso) by equation. The zero coefficients drop out, and those remaining give the edges of the network. With a sparse network it works in high dimension too.</p></div>
</div>
<p>The paper discussed in class, Kock and Callot (2015), gives the theory of the lasso-VAR. The answers to the questions of the slides:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">What does “non-asymptotic oracle inequality” mean?</span><p>An upper bound on the prediction error of the lasso and on the accuracy of the estimate (for example $\|\hat\beta_i - \beta_i\|_1$) that is valid not only in the limit ($T \to \infty$) but for every finite T, on an explicit event of large probability. The bound is of the same order as if an “oracle” had told us in advance which variables are relevant, worse only by a logarithmic factor.</p></div>
  <div class="fcard"><span class="flabel">What is the essence of Theorem 1?</span><p>With a suitable choice of λ_T (determined from $\ln(1 + T)$, the number of variables and the variance of the errors), on a set of probability at least $1 - 2(k^2p)^{1 - \ln(1+T)} - 2(1 + T)^{-1/A}$ the prediction and estimation errors of the lasso are bounded for all equations at the same time, and the error is proportional to the number of truly non-zero coefficients. The theorem makes no assumption about the Gram matrix, so it is valid for kp &gt; T too; the probability bound tends to 1 as T grows.</p></div>
  <div class="fcard"><span class="flabel">What does Table 1 say about the two kinds of adaptive lasso?</span><p>The weights of the adaptive lasso can come from a ridge or a lasso estimate. The version with ridge weights is often better, but only by a small difference, mainly on a small sample (T = 50, 100). The version with lasso weights cannot bring back a variable that the first step threw out; but if the lasso already estimates well (large T), it gives more accurate weights, and this version becomes the better one.</p></div>
</div>
<div class="viz" id="viz-net"></div>
<h3>The advantages and limits of Granger networks (summary from class)</h3>
<div class="tiles">
  <div class="tile t1"><strong>Advantages</strong><p>An established method in other sciences too (neuroscience, genomics), easy to interpret, and concentrates only on the lead-lag relationships, that is, it shows specifically the predictive relationships.</p></div>
  <div class="tile t2"><strong>Limits</strong><p>The graph is not weighted, and there can be relationships in both directions. Most often we test for one step (h = 1), so the transmitted effects are not visible (Dufour and Renault 1998). The same graph can belong to several different matrices B.</p></div>
  <div class="tile t3"><strong>Bivariate estimate</strong><p>The network is often estimated from bivariate VARs (Billio et al. 2012); this causes omitted variable bias. The alternative that is weighted and contains contemporaneous effects too is the <a href="#/oko/dy">Diebold–Yilmaz</a> connectedness network.</p></div>
</div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Granger causality = causation</span><p>Granger causality is a predictive relationship. It can also be caused by a common cause, an intermediary variable or expectations (the market prices the future in advance). For a causal statement a separate identification strategy is needed (see the <a href="#/oko/kauzalitas">Causal analysis</a> chapter).</p></div>
  <div class="fcard"><span class="flabel">Prices instead of returns</span><p>On non-stationary prices the usual test can show spurious causality. One has to work with returns or in a cointegration framework (VECM), or with the Toda–Yamamoto procedure.</p></div>
  <div class="fcard"><span class="flabel">Too few lags</span><p>If the effect appears later than the number of lags we use, the test does not see it, and cannot filter out the effect of the common cause. The order has to be chosen with a criterion and the residuals checked.</p></div>
  <div class="fcard"><span class="flabel">Testing only one direction</span><p>The relationship can be mutual (feedback). Both directions have to be tested, and the two results interpreted together.</p></div>
  <div class="fcard"><span class="flabel">Multiple testing in a network</span><p>With N = 20 time series we carry out 380 tests; at 5% we can expect 19 false edges even if there is nothing. A Bonferroni, Holm or FDR correction is needed (see the <a href="#/oko/phacking">p-hacking</a> chapter).</p></div>
  <div class="fcard"><span class="flabel">Ignoring the contemporaneous relationship</span><p>On daily data a fast transmission looks contemporaneous, and the Granger test does not measure it. In this case the correlation of the errors has to be analysed too, or data of a higher frequency used.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice</h2>
<div class="quiz">
<details><summary>State the definition of Granger causality and the null hypothesis!</summary>
<div class="ans">y_j Granger-causes y_i if using the past of y_j decreases the variance of the prediction error of y_i. H₀: $E(y_{i,t} \mid I(t-1)) = E(y_{i,t} \mid I_{-y_j}(t-1))$, where $I(t-1)$ is the past of both series and $I_{-y_j}(t-1)$ only that of y_i. In a linear VAR: the coefficient of every lag of y_j is zero in the equation of y_i.</div></details>
<details><summary>How do we calculate the U test statistic used in class, and when do we reject H₀?</summary>
<div class="ans">We estimate the unrestricted regression (own lags and those of y_j) and the restricted one (only own lags), and take the estimates of the error variances: $U_{ji} = T\ln(\hat\sigma^2_{i,2}/\hat\sigma^2_{i,1})$. Under H₀ it is asymptotically $\chi^2(M)$, where M is the number of lags; we reject it if $U_{ji} \gt \chi^2_{1-\eta}(M)$.</div></details>
<details><summary>What do the size and the power of the test mean? How did you measure them in the simulation from class?</summary>
<div class="ans">Size: the probability of rejecting a true H₀ (type I error), ideally α. Power: the probability of rejecting a false H₀. In the DGP y₁ causes y₂ (with a coefficient of 0.05) and y₂ does not cause y₁; on many simulated samples the rejection rate of “y₁ → y₂” is the power, and that of “y₂ → y₁” the size. The power grows with the sample size, the size stays around α.</div></details>
<details><summary>Why can the bivariate Granger test show causality even if there is no direct effect?</summary>
<div class="ans">Because the past of the observed variable takes up the effect of the omitted variable (intermediary or common cause). In a chain (y₂ → y₃ → y₁) the past of y₂ predicts y₁ through y₃; with a common cause (x ← z → y, with different delays) the past of x reflects z, and so predicts y too. Including the third variable (with enough lags) the effect disappears.</div></details>
<details><summary>How does choosing the lag order with AIC affect the power of the test?</summary>
<div class="ans">AIC sometimes chooses more lags than necessary. The test then has more degrees of freedom, and the variance of the superfluous parameters takes away a part of the power, so the power is smaller than with a known order; the size stays close to α. In exchange it gives protection against the misspecification caused by too short a lag.</div></details>
<details><summary>What does it mean that Kock and Callot (2015) prove “non-asymptotic oracle inequalities” for the lasso?</summary>
<div class="ans">They give upper bounds valid for a finite sample, for every T, on the prediction error and the estimation accuracy of the lasso-VAR, on an explicit event of large probability. The bound is nearly as if we knew in advance which variables are relevant (oracle), and is valid without an assumption about the Gram matrix, with many variables (kp &gt; T) too.</div></details>
<details><summary>List the advantages and limits of Granger causality networks!</summary>
<div class="ans">Advantages: an established method in other fields too, it focuses only on the lead-lag (predictive) relationships, easy to interpret. Limits: an unweighted graph, there can be relationships in both directions; it typically tests for h = 1 step, so transmitted effects are not visible; the same graph can belong to several matrices B; the frequent bivariate estimate causes omitted variable bias; with many pairs there is a multiple testing problem.</div></details>
</div>
</section>
`;

  KT.topicsEn['oko/granger'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        y: ['y (time series)', 'y_{i,t}: the value of time series i at time t; y_{i,t−s} is the value s periods earlier. In the examples y₁, y₂, y₃ are the series observed.'],
        Y: ['Yₜ (vector of the variables)', 'The vector containing the value of every time series at time t in the VAR model.'],
        B: ['B (VAR coefficient matrix)', 'B_{ij}: the effect of the value of variable j one period earlier on variable i. If it is not zero (i ≠ j), j Granger-causes i; B_s is the matrix of lag s.'],
        Sigma: ['Σ (covariance matrix of the errors)', 'The contemporaneous covariance matrix of the VAR errors; it carries the contemporaneous joint movement, which the Granger test does not measure. The determinant of the estimated Σ is in the AIC.'],
        eps: ['ε (error term)', 'The unpredictable part of the given equation (innovation); ε₁ is the error of the unrestricted, ε₂ of the restricted model.'],
        c: ['c (intercept, or strength of the relationship)', 'The intercept of the VAR equations (c₁ in the unrestricted, c₂ in the restricted model); in the simulation examples the strength of the links of the chain and of the effect of the common cause.'],
        phi: ['φ (coefficient of the own lag)', 'The effect of the own past of the variable (autoregressive coefficient); stationarity requires |φ| < 1.'],
        gamma: ['γ (coefficient of the lag of the other variable)', 'The effect of the past of y_j on y_i in the unrestricted model. H₀: every γ_s = 0, that is, there is no Granger causality.'],
        alphas: ['α_s (coefficients of the restricted model)', 'The coefficients of the restricted regression, which contains only the own lags.'],
        alpha: ['α (significance level)', 'The permitted probability of the type I error, typically 5%.'],
        eta: ['η (significance level)', 'In the notation from class the significance level of the test; χ²_{1−η}(M) is the critical value.'],
        M: ['M (number of lags)', 'The number of lags in the test, which is also the number of coefficients tested and the degrees of freedom of the χ² distribution.'],
        T: ['T (length of the time series)', 'The number of points in time used in the estimation.'],
        N: ['N (number of time series)', 'The number of time series in the VAR or in the network.'],
        K: ['K (number of variables)', 'The number of variables of the VAR model (in the formula of the AIC).'],
        p: ['p (lag order, or p-value)', 'The lag order of the VAR (M in the test); beside the result of a test p is the p-value: the probability that under H₀ we get a statistic at least as extreme.'],
        U: ['U (the test statistic used in class)', 'U_{ji} = T·ln(error variance of the restricted model / error variance of the unrestricted model). Under H₀ it has asymptotically a χ²(M) distribution.'],
        sig: ['estimated error variance', 'The residual variance (RSS/T) of the unrestricted (σ²_{i,1}) and the restricted (σ²_{i,2}) model.'],
        chi: ['χ² (chi-squared distribution)', 'The distribution of the sum of squares of M independent standard normal variables; χ²_{1−η}(M) is its (1 − η) quantile, the critical value of the test.'],
        F: ['F (F-statistic)', 'The difference of the sums of squared errors scaled with the degrees of freedom; under H₀ it has an F(M, T − k) distribution. On a small sample it is more accurate than the χ² version.'],
        I: ['I(t − 1) (information set)', 'All data taken into account that were observed up to t − 1; I_{−y_j} is the same without y_j.'],
        H0: ['H₀ (null hypothesis)', 'Here: there is no Granger causality, and the coefficient of every lag tested is zero.'],
        rss: ['RSS', 'Residual sum of squares: that of the restricted model is never smaller than that of the unrestricted one.'],
        aic: ['AIC (Akaike)', 'For the VAR: ln det(estimated Σ) + 2·(number of parameters)/T; we choose the lag order with the smallest value. It optimises for prediction, and tends to choose too many lags.'],
        bic: ['BIC (Schwarz)', 'T·ln(RSS/T) + df·ln T: a stronger penalty, on a large sample it chooses the true model; for choosing λ in the lasso-VAR.'],
        df: ['df (degrees of freedom)', 'In the lasso the number of non-zero coefficients.'],
        mu: ['μ_k(B) (eigenvalue)', 'Eigenvalue k of the matrix B; if the absolute value of each is less than 1, the VAR(1) is stationary.'],
        r: ['r(k) (cross-correlation)', 'The correlation of the value of y₁ k periods earlier and the present value of y₂.'],
        lam: ['λ (penalty parameter)', 'The strength of the penalty of the lasso; λ_T is the choice depending on T in the Kock–Callot theorem.'],
        beta: ['βᵢ (coefficients of equation i)', 'The coefficient vector of equation i of the lasso-VAR: the effect of the lags of all variables on yᵢ.'],
        bhat: ['estimated coefficient vector', 'The lasso estimate for equation i.'],
        w: ['ŵᵢⱼ (adaptive weight)', 'The weight of the adaptive lasso, 1/|initial estimate|: coefficients that are small initially get a stronger penalty.'],
        x: ['x', 'In the example with a common cause an observed time series; in the lasso-VAR x_{t−1} is the vector of the lagged values of all variables.'],
        z: ['z (common cause)', 'The unobserved (omitted) third time series, which moves both x and y.'],
        uv: ['u, v (error terms)', 'The noises of the equations of x and y, independent of each other.'],
        Phi: ['Φ (normal distribution function)', 'The standard normal distribution function.'],
        zq: ['z_{1−α/2} (normal quantile)', 'The 1 − α/2 quantile of the standard normal distribution; for α = 5% it is 1.96.'],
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
        ['Granger-cause', 'Granger causality', 'y_j Granger-causes y_i if the past of y_j decreases the variance of the prediction error of y_i (Granger 1969). A predictive, not necessarily causal relationship.'],
        ['Granger causality', 'Granger causality', 'y_j Granger-causes y_i if the past of y_j decreases the variance of the prediction error of y_i (Granger 1969). A predictive, not necessarily causal relationship.'],
        ['vector autoregression', 'Vector autoregression (VAR)', 'A joint linear model of several time series: we regress every variable on the lags of all variables (Sims 1980).'],
        ['stationar', 'Stationarity', 'The expected value, the variance and the autocovariances are constant in time; for a VAR(1) the eigenvalues of B are less than one in absolute value.'],
        ['cross-correlation', 'Cross-correlation', 'The correlation of two time series with various time shifts; the first, raw indicator of the lead-lag relationship.'],
        ['lead-lag', 'Lead-lag relationship', 'The movement of one time series is followed by a similar movement of the other a few periods later.'],
        ['information set', 'Information set', 'All the data observed up to t − 1 and considered in the model; Granger causality is to be understood relative to this.'],
        ['likelihood ratio', 'Likelihood ratio test (LR)', 'The comparison of the maximised likelihood of the restricted and the unrestricted model; with normal errors T·ln(restricted / unrestricted estimated error variance).'],
        ['F-test', 'F-test', 'A joint test of linear restrictions on the basis of the difference of the sums of squared errors; on a small sample it is more accurate than the χ² test.'],
        ['type I error', 'Type I error', 'Rejecting a true null hypothesis; its probability is the size of the test.'],
        ['type II error', 'Type II error', 'Keeping a false null hypothesis; its probability is 1 − power.'],
        ['unit root', 'Unit root test', 'A test of whether the time series is like a random walk (non-stationary); for example the ADF test.'],
        ['Toda–Yamamoto', 'Toda–Yamamoto procedure', 'A Granger test for non-stationary series: we estimate the VAR with more lags than necessary, but test only the original lags.'],
        ['cointegrat', 'Cointegration', 'A linear combination of non-stationary series that is stationary; it indicates a common long-run equilibrium (VECM model).'],
        ['Newey–West', 'Newey–West standard error', 'A covariance estimate robust to heteroscedasticity and autocorrelation.'],
        ['heteroscedasticit', 'Heteroscedasticity', 'The variance of the error term is not constant (for financial returns: volatility clusters).'],
        ['white noise', 'White noise', 'A series with zero expected value and constant variance, not autocorrelated.'],
        ['eigenvalue', 'Eigenvalue', 'A number μ for which Bv = μv with some non-zero vector v; the stability of the VAR is decided by the eigenvalue with the largest absolute value.'],
        ['multiple testing', 'Multiple testing', 'Many tests at once: the number of random rejections grows, and a correction is needed (Bonferroni, Holm, FDR).'],
        ['Bonferroni', 'Bonferroni correction', 'With m tests we carry out each at the level α/m; so the probability of at least one false rejection is at most α.'],
        ['omitted variable', 'Omitted variable bias', 'If a relevant variable correlated with the explanatory variable is left out, the variables that stayed in take up its effect.'],
        ['common cause', 'Common cause (confounder)', 'A third variable that moves both variables examined, and so causes a spurious relationship between them.'],
        ['Monte Carlo', 'Monte Carlo simulation', 'Examining the properties of a procedure on many samples generated from a known model.'],
        ['Lasso-VAR', 'Lasso-VAR', 'A VAR model with lasso estimation by equation: the zero coefficients drop out, so it gives a sparse network that can be estimated in high dimension too.'],
        ['adaptive lasso', 'Adaptive lasso', 'Zou (2006): lasso with weights by coefficient (1/|initial estimate|); with a suitable λ it has the oracle property.'],
        ['oracle inequalit', 'Oracle inequality', 'A bound given on the estimation error, which is of the same order as if we knew the relevant variables in advance.'],
        ['Gram matrix', 'Gram matrix', 'The cross-product matrix of the explanatory variables, XᵀX/T; in the theory of the lasso something is often assumed about it (for example a lower bound on the eigenvalues).'],
        ['lag order', 'Lag order', 'The number of lags included in the model; we choose it with an information criterion.'],
        ['connectedness', 'Connectedness', 'How much shocks spread between the elements of the system; Diebold and Yilmaz measure it with the decomposition of the prediction error variance of the VAR.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizLead(c.querySelector('#viz-lead')); vizTest(c.querySelector('#viz-test')); vizPower(c.querySelector('#viz-power'));
      vizInd(c.querySelector('#viz-ind')); vizNet(c.querySelector('#viz-net'));
      wireJumps(c);
    },
  };
})();
