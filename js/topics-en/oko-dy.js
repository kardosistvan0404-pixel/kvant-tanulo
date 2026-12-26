/* English version of js/topics/oko-dy.js. Same sections, ids and calculations as the Hungarian original. */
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
  // ---------- 9. fejezet: VAR → VMA → (általánosított) előrejelzési hiba variancia dekompozíció ----------
  const mm = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  const tr = A => A[0].map((_, j) => A.map(r => r[j]));
  const eye = k => Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => +(i === j)));
  // VMA-együtthatók A_0 = I, A_h = Σ_l B_l A_{h−l} (h = 0..H−1); Bs = [B_1, ..., B_p]
  function vma(Bs, H) { const k = Bs[0].length, A = [eye(k)];
    for (let h = 1; h < H; h++) { let M = Array.from({ length: k }, () => new Array(k).fill(0));
      for (let l = 1; l <= Math.min(h, Bs.length); l++) { const P = mm(Bs[l - 1], A[h - l]); M = M.map((r, i) => r.map((v, j) => v + P[i][j])); }
      A.push(M); }
    return A; }
  // általánosított FEVD (Pesaran–Shin 1998, Diebold–Yilmaz 2012): nyers θ (sorösszeg ≠ 1) és sorra normált θ̃
  function gfevd(Bs, S, H) { const k = S.length, A = vma(Bs, H), raw = Array.from({ length: k }, () => new Array(k).fill(0)), fev = new Array(k).fill(0);
    for (const Ah of A) { const AS = mm(Ah, S), ASA = mm(AS, tr(Ah));
      for (let i = 0; i < k; i++) { fev[i] += ASA[i][i]; for (let j = 0; j < k; j++) raw[i][j] += AS[i][j] ** 2 / S[j][j]; } }
    const th = raw.map((r, i) => r.map(v => v / fev[i])), nm = th.map(r => { const s = r.reduce((a, b) => a + b, 0); return r.map(v => v / s); });
    return { raw: th, norm: nm, fev, A }; }
  // Cholesky (ortogonalizált) FEVD adott sorrendben: ord = a változók sorrendje
  function cfevd(Bs, S, H, ord) { const k = S.length, o = ord || [...Array(k).keys()], P = o.map(i => o.map(j => S[i][j])), L0 = chol(P);
    const L = Array.from({ length: k }, () => new Array(k).fill(0)); o.forEach((i, a) => o.forEach((j, b) => { L[i][j] = L0[a][b]; }));
    const A = vma(Bs, H), num = Array.from({ length: k }, () => new Array(k).fill(0));
    for (const Ah of A) { const AL = mm(Ah, L); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) num[i][j] += AL[i][j] ** 2; }
    return num.map(r => { const s = r.reduce((a, b) => a + b, 0); return r.map(v => v / s); }); }
  // összekapcsoltsági táblázat (százalékban), TO / FROM / NET / TCI és páronkénti nettó (NPDC)
  function ctab(th) { const k = th.length, C = th.map(r => r.map(v => 100 * v));
    const FROM = C.map((r, i) => r.reduce((s, v, j) => s + (i === j ? 0 : v), 0)), TO = C[0].map((_, j) => C.reduce((s, r, i) => s + (i === j ? 0 : r[j]), 0));
    const NET = TO.map((v, i) => v - FROM[i]), TCI = TO.reduce((a, b) => a + b, 0) / k, NPDC = C.map((r, i) => r.map((v, j) => v - C[j][i]));
    return { C, FROM, TO, NET, TCI, NPDC }; }
  // VAR(1) szimuláció beégetéssel, hibák N(0, S) Cholesky-tényezővel
  function simVAR1(B, T, g, L, burn = 100) { const k = B.length; let y = new Array(k).fill(0); const Y = [];
    for (let t = 0; t < T + burn; t++) { const e = mvn(L, g); y = B.map((r, i) => r.reduce((s, v, j) => s + v * y[j], 0) + e[i]); if (t >= burn) Y.push(y); }
    return Y; }
  // VAR(1) OLS-becslése konstans nélkül (vars::VAR type = "none"), Σ a reziduumok kovarianciája (n − 1-es nevező, mint az R cov())
  function varOLS(Y) { const k = Y[0].length, X = Y.slice(0, -1), Z = Y.slice(1), XX = Array.from({ length: k }, () => new Array(k).fill(0)), XZ = Array.from({ length: k }, () => new Array(k).fill(0));
    for (let t = 0; t < X.length; t++) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) { XX[a][b] += X[t][a] * X[t][b]; XZ[a][b] += X[t][a] * Z[t][b]; }
    const Bt = mm(inv(XX), XZ), B = tr(Bt), R = Z.map((z, t) => z.map((v, i) => v - B[i].reduce((s, b, j) => s + b * X[t][j], 0)));
    return { B, S: covM(R), R }; }
  function covM(R) { const n = R.length, k = R[0].length, m = new Array(k).fill(0); R.forEach(r => r.forEach((v, i) => { m[i] += v / n; }));
    const S = Array.from({ length: k }, () => new Array(k).fill(0)); R.forEach(r => { for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) S[a][b] += (r[a] - m[a]) * (r[b] - m[b]) / (n - 1); }); return S; }
  // adaptív Lasso-VAR az órai GY13_4 szerint: egyenletenként Ridge-CV súlyok (1/|β_ridge|), majd Lasso-CV (λ_min)
  function varAda(Y, g) { const k = Y[0].length, X = Y.slice(0, -1), Z = Y.slice(1), B = [], R = Z.map(() => new Array(k).fill(0));
    for (let i = 0; i < k; i++) { const y = Z.map(z => z[i]), rd = cvEnet(X, y, { a: 0, K: 10, g, nl: 50 }), rb = rd.fits[rd.iMin].b;
      const w = rb.map(v => 1 / Math.max(Math.abs(v), 1e-8)), ad = cvEnet(X, y, { a: 1, K: 10, g, w, raw: true, nl: 50 }), ft = ad.fits[ad.iMin];
      B.push(ft.b.slice()); X.forEach((x, t) => { R[t][i] = y[t] - pred(ft, x); }); }
    return { B, S: covM(R) }; }
  const toep = (k, r) => Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => Math.pow(r, Math.abs(i - j))));
  // ---------- közös: az órai öt idősoros példák (GY13, 1210-es dia) ----------
  const NAMES = ['TS1', 'TS2', 'TS3', 'TS4', 'TS5'];
  function bMat(kind, k = 1) { const B = Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => (i === j ? 0.4 : 0)));
    const c3 = kind === 'gy' ? [0.08, 0.07, 0, 0.08, 0.09] : [0.08, 0.08, 0, 0.08, 0.08]; [0, 1, 3, 4].forEach(i => { B[i][2] = k * c3[i]; });
    if (kind === 'II') { B[0][1] = 0.12 * k; B[2][1] = 0.12 * k; B[3][1] = 0.11 * k; B[4][1] = 0.13 * k; }
    return B; }
  // összekapcsoltsági táblázat HTML-ben, a nem átlós cellák háttere az érték nagyságával arányos
  function tabHTML(t, cap) { const k = t.C.length, mo = Math.max(1, ...t.C.flatMap((r, i) => r.filter((_, j) => j !== i)));
    const cell = (v, i, j) => `<td style="background:${i === j ? 'transparent' : fade(C1, Math.round(Math.min(60, 60 * v / mo)))};${i === j ? 'color:var(--text-secondary)' : ''}">${n2(v)}</td>`;
    let h = `<div style="overflow-x:auto"><table class="scg"><caption style="caption-side:top;text-align:left;color:var(--text-secondary);font-size:13px;padding-bottom:4px">${cap}</caption><tr><th>row ← column</th>${NAMES.slice(0, k).map(n => `<th>${n}</th>`).join('')}<th>FROM</th></tr>`;
    t.C.forEach((r, i) => { h += `<tr><th>${NAMES[i]}</th>${r.map((v, j) => cell(v, i, j)).join('')}<td><b>${n2(t.FROM[i])}</b></td></tr>`; });
    h += `<tr><th>TO</th>${t.TO.map(v => `<td><b>${n2(v)}</b></td>`).join('')}<td><b>${n2(t.TO.reduce((a, b) => a + b, 0))}</b></td></tr>`;
    h += `<tr><th>NET</th>${t.NET.map(v => `<td style="color:${v > 0.005 ? 'var(--neon-amber)' : v < -0.005 ? 'var(--series-1)' : 'inherit'}"><b>${n2(v)}</b></td>`).join('')}<td>TCI ${n2(t.TCI)}%</td></tr></table></div>`;
    return h; }
  // nettó hálózat: él i-ből j-be, ha i többet ad j-nek, mint amennyit kap tőle (NPDC); vastagság ∝ nettó érték
  function netDraw(el, t, aria) { const k = t.C.length, pos = [...Array(k).keys()].map(q => { const a = -Math.PI / 2 + q * 2 * Math.PI / k; return [280 + 175 * Math.cos(a), 210 + 150 * Math.sin(a)]; });
    const nodes = {}; pos.forEach(([x, y], q) => { nodes['N' + q] = party(Math.round(x), Math.round(y), NAMES[q], 'NET ' + n2(t.NET[q]), t.NET[q] > 0.005 ? 'me' : '', 104); });
    const pairs = []; for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) { const d = t.C[j][i] - t.C[i][j]; pairs.push(d >= 0 ? [i, j, d] : [j, i, -d]); }
    const mx = Math.max(0.01, ...pairs.map(p => p[2])), edges = pairs.filter(p => p[2] >= Math.max(0.05, 0.04 * mx)).map(([a, b, d]) => ({ from: 'N' + a, to: 'N' + b, width: 1.2 + 6 * d / mx, color: d >= 0.5 * mx ? 'c4' : 'c1', label: d >= 0.3 * mx ? n2(d) : '' }));
    dag(el, { w: 560, h: 430, minScale: 0.55, aria, nodes, edges }); }

  // ---------- 1. Két idősor: impulzusválasz és variancia-dekompozíció ----------
  function vizDecomp(root) {
    const f = frame(root, 'Two time series: impulse response and forecast error variance decomposition', 'VAR(1) for two time series: the coefficient of both own lags is 0.4, the past of y₂ affects y₁ with weight b₁₂, and the contemporaneous correlation of the two shocks is ρ (their standard deviation is 1). On the left the response of y₁ to a y₂ shock with two kinds of identification (the generalised response coincides with the “y₂ first” Cholesky response), on the right the decomposition of the H-step forecast error of y₁: how much of it comes from its own shocks and how much from those of the other time series.');
    const go = later(() => upd());
    const sB = slider(f.ctr, { label: 'y₂ → y₁ lagged effect b₁₂', min: 0, max: 0.5, step: 0.02, value: 0.2, format: n2 }, () => go());
    const sR = slider(f.ctr, { label: 'correlation of the shocks ρ', min: -0.8, max: 0.8, step: 0.05, value: 0.4, format: n2 }, () => go());
    const sH = slider(f.ctr, { label: 'forecast horizon H', min: 1, max: 20, step: 1, value: 10, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const b = sB.value, r = sR.value, H = sH.value, B = [[0.4, b], [0, 0.4]], S = [[1, r], [r, 1]], A = vma([B], 11);
      const gi = A.map((Ah, h) => [h, Ah[0][0] * r + Ah[0][1]]), c12 = A.map((Ah, h) => [h, Ah[0][1] * Math.sqrt(1 - r * r)]), c21 = A.map((Ah, h) => [h, Ah[0][0] * r + Ah[0][1]]);
      // Cholesky (y1 első): y2-sokk hatása y1-re = A_h[0][1]·√(1−ρ²); (y2 első): A_h[0][0]·ρ + A_h[0][1] = általánosított
      const lo = Math.min(0, ...gi.map(p => p[1]), ...c12.map(p => p[1])), hi = Math.max(0.2, ...gi.map(p => p[1]));
      draw(Lp, { width: 380, height: 300, autoFit: false, x: { domain: [0, 10], label: 'h (periods after the shock)', format: n0, ticks: 6 }, y: { domain: [lo - 0.05, hi * 1.15], label: 'response of y₁', format: n2 },
        legend: [{ label: 'generalised = Cholesky, y₂ first', color: C4 }, { label: 'Cholesky, y₁ first', color: C1 }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, { type: 'line', data: gi, color: C4, width: 2.4, name: 'generalised' }, { type: 'points', data: gi, color: C4, r: 3.5 }, { type: 'line', data: c12, color: C1, width: 2, name: 'Cholesky (y₁ first)' }, { type: 'points', data: c12, color: C1, r: 3.5 }],
        tooltip: (q, s) => `h = ${q[0]}<br>${s.name || ''}: ${n3(q[1])}` });
      const g = gfevd([B], S, H), ch1 = cfevd([B], S, H, [0, 1]), ch2 = cfevd([B], S, H, [1, 0]), raw = g.raw[0], nm = g.norm[0];
      Rp.innerHTML = hbarsHTML('source of the forecast error of y₁ (%), H = ' + H, [
        ['Cholesky, y₁ first: own', 100 * ch1[0][0], C1, n1(100 * ch1[0][0])], ['Cholesky, y₁ first: from y₂', 100 * ch1[0][1], C2, n1(100 * ch1[0][1])],
        ['Cholesky, y₂ first: own', 100 * ch2[0][0], C1, n1(100 * ch2[0][0])], ['Cholesky, y₂ first: from y₂', 100 * ch2[0][1], C2, n1(100 * ch2[0][1])],
        ['generalised, raw: own', 100 * raw[0], C1, n1(100 * raw[0])], ['generalised, raw: from y₂', 100 * raw[1], C2, n1(100 * raw[1]) + ' (sum ' + n1(100 * (raw[0] + raw[1])) + ')'],
        ['generalised, normalised: own', 100 * nm[0], C1, n1(100 * nm[0])], ['generalised, normalised: from y₂', 100 * nm[1], C4, n1(100 * nm[1])]], 100);
      f.out.innerHTML = `<span>y₂ → y₁ share: Cholesky <b>${n1(100 * ch1[0][1])}%</b> or <b>${n1(100 * ch2[0][1])}%</b> (depending on the order)</span><span>generalised, normalised: <b>${n1(100 * nm[1])}%</b></span>`;
      explain(f.calc, null, [
        ['Substituting the VAR(1) model backwards, we can write the present value as the sum of past shocks (VMA or Wold representation). The matrices \\(A_h\\) show how a shock h periods earlier affects today; for a VAR(1) they are simply the powers of the matrix B.', String.raw`\begin{gathered}y_t = \sum_{h=0}^{\infty} A_h\,\varepsilon_{t-h} \\[4pt] A_0 = I,\ \ A_h = B A_{h-1} = B^h \\[4pt] A_1 = \begin{pmatrix} 0.4 & ${F(b, 2)} \\ 0 & 0.4 \end{pmatrix}\end{gathered}`],
        [`The H-step forecast error consists of the still unknown shocks of the next H periods; its variance for y₁ is ${n3(g.fev[0])}. If the shocks were uncorrelated, this variance could be split unambiguously between the two shocks. Here, however, ρ = ${n2(r)}, so the common part of the two shocks has to be “given” to one of them.`, String.raw`\begin{gathered}\zeta_t(H) = \sum_{h=0}^{H-1} A_h\,\varepsilon_{t+H-h} \\[4pt] \mathrm{FEV}(H) = \sum_{h=0}^{H-1} A_h \Sigma A_h^{\top}, \quad \mathrm{FEV}_{11}(${H}) = ${F(g.fev[0], 3)}\end{gathered}`],
        [`Cholesky identification: we split the correlated shocks into orthogonal shocks with a lower triangular matrix, so the common part goes entirely to the first in the order. If y₁ is the first, the share of y₂ is ${n1(100 * ch1[0][1])}%; if y₂ is the first, ${n1(100 * ch2[0][1])}%. With five or fifty time series there is no natural choice among the 120 or the enormous number of possible orders: this is why the Diebold–Yilmaz framework does not use this.`, String.raw`\begin{gathered}\Sigma = P P^{\top},\ P\ \text{lower triangular} \\[4pt] \theta^{\text{Chol}}_{12}(H) = \frac{\sum_{h=0}^{H-1}\big(e_1^{\top} A_h P e_2\big)^2}{\sum_{h=0}^{H-1} e_1^{\top} A_h \Sigma A_h^{\top} e_1}\end{gathered}`],
        [`Generalised decomposition (Pesaran and Shin 1998): we treat every shock as if it were the first, that is, we move the correlated shocks together according to their conditional expected value. The result does not depend on the order, but both shocks “receive” the common part, so the sum of the raw shares is ${n1(100 * (raw[0] + raw[1]))}%, not 100%.`, String.raw`\begin{gathered}\theta^{g}_{12}(H) = \frac{\sigma_{22}^{-1}\sum_{h=0}^{H-1}\big(e_1^{\top} A_h \Sigma e_2\big)^2}{\sum_{h=0}^{H-1} e_1^{\top} A_h \Sigma A_h^{\top} e_1} = ${F(raw[1], 4)} \\[4pt] \theta^{g}_{11}(H) = ${F(raw[0], 4)}\end{gathered}`],
        [`This is why the Diebold–Yilmaz framework normalises by row: we divide the raw shares by the sum of the row, so the row adds up to 100%. ${n1(100 * nm[1])}% of the error of y₁ comes from y₂. ${nm[1] >= Math.min(ch1[0][1], ch2[0][1]) - 1e-9 && nm[1] <= Math.max(ch1[0][1], ch2[0][1]) + 1e-9 ? `Here the normalised value falls between the results of the two Cholesky orders (between ${n1(100 * Math.min(ch1[0][1], ch2[0][1]))}% and ${n1(100 * Math.max(ch1[0][1], ch2[0][1]))}%): a kind of compromise.` : `Here the normalised value falls outside the results of the two Cholesky orders (${n1(100 * ch1[0][1])}% and ${n1(100 * ch2[0][1])}%): the normalisation is not a simple averaging.`}`, String.raw`\tilde\theta^{g}_{12}(H) = \frac{\theta^{g}_{12}(H)}{\theta^{g}_{11}(H) + \theta^{g}_{12}(H)} = ${F(nm[1], 4)}`],
        [`On the left chart the generalised impulse response is the same as the “y₂ first” Cholesky response: a y₂ shock moves y₁ immediately (h = 0) by ρ, then through the b₁₂ channel in the following periods too. If ρ = 0, the two identifications coincide, and the sum of the raw generalised shares is exactly 100%. Try it with H = 1: then only the contemporaneous correlation matters, and the normalised share is ρ²/(1 + ρ²).`, null],
      ]);
    }
    go();
  }

  // ---------- 2. Az öt idősoros összekapcsoltsági táblázat és hálózat ----------
  function vizTable(root) {
    const f = frame(root, 'Diebold–Yilmaz connectedness table and net network for five time series', 'The GY13 examples from class: VAR(1), the own effects are 0.4, the third time series affects the others; in the “Period II” setting the second time series also affects all the others. The covariance matrix of the shocks has a Toeplitz structure, Σᵢⱼ = ρ^|i−j|. ρ = 0 is case A from class, ρ = 0.2 case B. The row of the table shows where the forecast error of the given time series comes from; in the network the arrow points from the net transmitter of shocks to the net receiver.');
    const go = later(() => upd());
    const bk = choice(f, [['gy', 'GY13: TS3 affects the others (0.08; 0.07; 0.08; 0.09)'], ['I', 'Period I (0.08 for all)'], ['II', 'Period II: TS2 affects the others too']], 'gy', () => go());
    const sR = slider(f.ctr, { label: 'correlation of the shocks ρ (Toeplitz)', min: 0, max: 0.8, step: 0.05, value: 0.2, format: n2 }, () => go());
    const sK = slider(f.ctr, { label: 'multiplier of the cross effects', min: 0, max: 4, step: 0.25, value: 1, format: n2 }, () => go());
    const sH = slider(f.ctr, { label: 'horizon H', min: 1, max: 30, step: 1, value: 10, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const kind = bk(), r = sR.value, k = sK.value, H = sH.value, B = bMat(kind, k), S = toep(5, r), g = gfevd([B], S, H), t = ctab(g.norm);
      Lp.innerHTML = tabHTML(t, `Connectedness table (%), H = ${H}, ρ = ${n2(r)}`);
      netDraw(Rp, t, 'Diebold–Yilmaz net network');
      const imax = t.NET.indexOf(Math.max(...t.NET)), sumTO = t.TO.reduce((a, b) => a + b, 0);
      let dnet = '';
      if (kind === 'II') { const t1 = ctab(gfevd([bMat('I', k)], S, H).norm), d = t.NET.map((v, i) => v - t1.NET[i]);
        dnet = `The change of the NET compared with Period I: ${d.map((v, i) => NAMES[i] + ' ' + n2(v)).join(', ')}. The row and the column of TS3 did not change in the matrix B, and yet its net value changed by ${n2(d[2])}: because of the normalisation by row a new relationship reweights every other share too.`; }
      f.out.innerHTML = `<span>total connectedness (TCI): <b>${n2(t.TCI)}%</b></span>${t.NET[imax] > 0.05 ? `<span>largest net transmitter of shocks: <b>${NAMES[imax]}</b> (${n2(t.NET[imax])})</span>` : '<span>there is no notable net transmitter of shocks</span>'}`;
      explain(f.calc, null, [
        ['Row i of the table is the normalised generalised decomposition of the H-step forecast error of time series i: column j contains the proportion (in per cent) that comes from the shocks of time series j. The sum of every row is 100.', String.raw`\begin{gathered}\tilde\theta_{ij}(H) = \frac{\theta^{g}_{ij}(H)}{\sum_{m=1}^{5}\theta^{g}_{im}(H)} \\[4pt] \sum_{j}\tilde\theta_{ij}(H) = 100\%\end{gathered}`],
        ['The FROM column is the sum of the off-diagonal elements of the row: how much the time series receives from the others. The TO row is the sum of the off-diagonal elements of the column: how much it gives to the others. The difference of the two is the NET; if it is positive, the time series is a net transmitter of shocks, if negative, a net receiver.', String.raw`\begin{gathered}\text{FROM}_i = \sum_{j \ne i}\tilde\theta_{ij} \\[4pt] \text{TO}_j = \sum_{i \ne j}\tilde\theta_{ij} \\[4pt] \text{NET}_i = \text{TO}_i - \text{FROM}_i\end{gathered}`],
        [`The total connectedness index (TCI) is the sum of the off-diagonal elements divided by the number of time series: what percentage of the error of the average time series comes from elsewhere. Here ${n2(sumTO)}/5 = ${n2(t.TCI)}%. In case A from class (ρ = 0) it is 4.20/5 = 0.84%, in case B (ρ = 0.2) 38.24/5 = 7.65%: adding a contemporaneous correlation of ρ = 0.2 makes the connectedness more than nine times as large.`, String.raw`\text{TCI} = \frac{1}{N}\sum_{i \ne j}\tilde\theta_{ij} = \frac{${F(sumTO, 2)}}{5} = ${F(t.TCI, 2)}\%`],
        ['The net pairwise directional connectedness (NPDC) between two time series is the difference of the shares given to each other. In the network an arrow points from j to i if j gives more to i than it receives from it; the thickness of the line is the net value, and the amber edges are the strongest. The net transmitters get a highlighted frame.', String.raw`\begin{gathered}\text{NPDC}_{ij} = \tilde\theta_{ij} - \tilde\theta_{ji} \\[4pt] j \to i \iff \tilde\theta_{ij} \gt \tilde\theta_{ji}\end{gathered}`],
        [dnet || `Without contemporaneous correlation (ρ = 0) and with H = 1 the table is an identity matrix: the lagged effects appear in the forecast error only from the second step on. As H grows, the shocks arriving from TS3 get an ever larger part, then the shares stabilise; the usual choice of the literature is H = 10.`, null],
        ['The Toeplitz correlation connects neighbouring time series (TS1–TS2, TS2–TS3, …). Since the generalised decomposition counts the common part of the correlated shocks in both directions, increasing ρ gives symmetric relationships; these cancel in the NET but increase the TCI. The time series at the edges (TS1, TS5) have only one direct neighbour (with the more distant ones the correlation is ρ², ρ³ …), so they give and receive less. Set the multiplier to 0 and ρ to 0.5: there is no lagged effect, the raw relationships are symmetric, and yet after the normalisation the inner time series (TS2–TS4) become net transmitters (about +2.6) and those at the edges net receivers (−3.96). The reason is that the raw row sum of the inner series is larger (1.58–1.63 against 1.33 at the edges), so the normalisation reduces their row more: this is purely a by-product of the normalisation.', null],
      ]);
    }
    go();
  }

  // ---------- 3. A DY-keret korlátja: különböző (B, Σ) párok, ugyanaz a táblázat ----------
  const tab2 = (b12, b21, r, H = 10) => { const t = gfevd([[[0.4, b12], [b21, 0.4]]], [[1, r], [r, 1]], H).norm; return [t[0][1], t[1][0]]; };
  function solve2(tg, r, x0) { let x = x0.slice();
    for (let it = 0; it < 60; it++) { const f = tab2(x[0], x[1], r).map((v, i) => v - tg[i]); if (Math.hypot(...f) < 1e-11) return x;
      const h = 1e-6, J = [0, 1].map(q => { const y = x.slice(); y[q] += h; return tab2(y[0], y[1], r).map((v, i) => (v - tg[i] - f[i]) / h); });
      const a = J[0][0], b = J[1][0], c = J[0][1], d = J[1][1], det = a * d - b * c; if (!isFinite(det) || Math.abs(det) < 1e-13) return null;
      x = [x[0] - (d * f[0] - b * f[1]) / det, x[1] - (-c * f[0] + a * f[1]) / det]; if (Math.abs(x[0]) > 0.58 || Math.abs(x[1]) > 0.58) return null; }
    return null; }
  function vizSame(root) {
    const f = frame(root, 'The same table, different models: the lagged and the contemporaneous relationship are not separated', 'VAR(1) with two time series: the own effects are 0.4, b₁₂ and b₂₁ are the lagged cross effects, ρ the correlation of the shocks, H = 10. We fix the DY table of the model set with the sliders, and find all other triples (b₁₂, b₂₁, ρ) that give exactly the same table. Every point of the curve is a different model, and the same network diagram belongs to each.');
    const go = later(() => upd());
    const s12 = slider(f.ctr, { label: 'y₂ → y₁ lagged effect b₁₂', min: 0, max: 0.5, step: 0.02, value: 0.3, format: n2 }, () => go());
    const s21 = slider(f.ctr, { label: 'y₁ → y₂ lagged effect b₂₁', min: 0, max: 0.5, step: 0.02, value: 0, format: n2 }, () => go());
    const sR = slider(f.ctr, { label: 'correlation of the shocks ρ', min: -0.6, max: 0.6, step: 0.05, value: 0.3, format: n2 }, () => go());
    function upd() {
      const b12 = s12.value, b21 = s21.value, r = sR.value, tg = tab2(b12, b21, r), fam = [[r, b12, b21]];
      for (const dir of [1, -1]) { let x = [b12, b21]; for (let q = 1; q <= 80; q++) { const rr = r + dir * q * 0.01; if (Math.abs(rr) > 0.8) break; const s = solve2(tg, rr, x); if (!s) break; x = s; fam.push([rr, s[0], s[1]]); } }
      fam.sort((a, b) => a[0] - b[0]);
      const z = fam.reduce((best, p) => (Math.abs(p[0]) < Math.abs(best[0]) ? p : best), fam[0]), zeroOK = Math.abs(z[0]) < 0.003;
      const sym = [Math.min(...fam.map(p => p[0])), Math.max(...fam.map(p => p[0]))];
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [-0.8, 0.8], label: 'correlation of the shocks ρ', format: n1, ticks: 9 }, y: { domain: [-0.1, 0.6], label: 'lagged coefficient', format: n1 },
        legend: [{ label: 'b₁₂ (y₂ → y₁)', color: C4 }, { label: 'b₂₁ (y₁ → y₂)', color: C1 }, { label: 'the model set', color: C2 }].concat(zeroOK && Math.abs(r) > 0.01 ? [{ label: 'the same with ρ = 0', color: C3 }] : []),
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, { type: 'line', data: fam.map(p => [p[0], p[1]]), color: C4, width: 2.4, name: 'b₁₂' }, { type: 'line', data: fam.map(p => [p[0], p[2]]), color: C1, width: 2.4, name: 'b₂₁' },
          { type: 'points', data: [[r, b12], [r, b21]], color: C2, r: 6 }].concat(zeroOK && Math.abs(r) > 0.01 ? [{ type: 'points', data: [[z[0], z[1]], [z[0], z[2]]], color: C3, r: 6 }] : []),
        tooltip: (q, s) => `ρ = ${n3(q[0])}<br>${s.name || ''}: ${n3(q[1])}` });
      f.out.innerHTML = `<span>table fixed: y₁ ← y₂ <b>${n2(100 * tg[0])}%</b>, y₂ ← y₁ <b>${n2(100 * tg[1])}%</b></span><span>models giving the same: ρ ∈ [${n2(sym[0])}; ${n2(sym[1])}]</span>`;
      explain(f.calc, null, [
        [`In the DY table of the model set (b₁₂ = ${n2(b12)}, b₂₁ = ${n2(b21)}, ρ = ${n2(r)}) ${n2(100 * tg[0])}% of the error of y₁ comes from y₂, and ${n2(100 * tg[1])}% of the error of y₂ from y₁. With two time series the table is determined by these two numbers, but the model has three parameters: a system with two equations and three unknowns, which in general has a whole curve of solutions.`, String.raw`\begin{gathered}\tilde\theta_{12}(b_{12}, b_{21}, \rho) = ${F(tg[0], 4)} \\[4pt] \tilde\theta_{21}(b_{12}, b_{21}, \rho) = ${F(tg[1], 4)}\end{gathered}`],
        [`We obtained the curve by shifting ρ in small steps, and for every ρ solving the two equations for b₁₂ and b₂₁ with Newton's method. ${zeroOK ? `For example the ρ = 0 model (b₁₂ = ${n3(z[1])}, b₂₁ = ${n3(z[2])}) gives the same table without contemporaneous correlation, with purely lagged effects${b21 < 0.005 && z[2] > 0.01 ? ', moreover with a lagged relationship in both directions, although in the model set y₁ does not affect y₂ at all' : ''}.` : 'Here ρ = 0 cannot be reached: lagged effects cannot replace so much contemporaneous dependence.'}`, null],
        ['This is the first limitation on the slides from class: in the DY framework the B (lagged, lead-lag) and the Σ (contemporaneous) effects are not separated, and the same network diagram can belong to two different pairs (B, Σ). The Granger-based network, by contrast, looks only at the non-zero elements of B: different Granger networks belong to different points of the curve (one direction, two directions).', String.raw`\begin{gathered}\text{DY:}\ \ (B, \Sigma) \mapsto \tilde\Theta(H) \ \ \text{not invertible} \\[4pt] \text{Granger:}\ \ j \to i \iff B_{ij} \ne 0\end{gathered}`],
        ['The second limitation comes from the normalisation: since every row adds up to 100%, the change of a single element of B or Σ reweights every share of the row. A structural break is therefore hard to locate: a new relationship seemingly weakens the old ones too (see Period II of the previous chart).', null],
      ]);
    }
    go();
  }

  // ---------- 4. Becslés: elméleti és becsült táblázat (GY13_3, GY13_4) ----------
  function vizEst(root) {
    const f = frame(root, 'Estimated connectedness: VAR with OLS and with the adaptive lasso', 'The GY13_3 and GY13_4 problems from class: we simulate a time series of length T from the GY13 DGP (TS3 affects the others, Toeplitz correlation ρ = 0.2), estimate a VAR(1) with OLS (without an intercept, as vars::VAR type = "none" does) and by equation with the adaptive lasso (ridge CV weights, then lasso CV λ_min), and calculate the table on the basis of the estimated B and Σ. On the right the average of 30 simulated samples.');
    const go = later(() => { f.out.innerHTML = '<span>simulation running…</span>'; setTimeout(upd, 30); });
    const meth = choice(f, [['ols', 'VAR OLS-sel'], ['ada', 'Adaptive lasso-VAR']], 'ols', () => go());
    const sT = slider(f.ctr, { label: 'length of the time series T', min: 100, max: 1000, step: 50, value: 200, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'sample number', min: 1, max: 20, step: 1, value: 1, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    const B0 = bMat('gy'), S0 = toep(5, 0.2), L0 = chol(S0), t0 = ctab(gfevd([B0], S0, 10).norm);
    function upd() {
      const T = sT.value, m = meth(), Y = simVAR1(B0, T, rng(900 + 37 * sS.value), L0), fit = m === 'ols' ? varOLS(Y) : varAda(Y, rng(5 + sS.value)), t = ctab(gfevd([fit.B], fit.S, 10).norm);
      Lp.innerHTML = tabHTML(t, `Estimated table (%), ${m === 'ols' ? 'OLS' : 'adaptive lasso'}, T = ${T}`);
      const R = 30, g = rng(4242 + T), st = { ols: { tci: 0, net: 0, z: 0 }, ada: { tci: 0, net: 0, z: 0 } };
      for (let q = 0; q < R; q++) { const Yq = simVAR1(B0, T, g, L0); for (const mm2 of ['ols', 'ada']) { const fq = mm2 === 'ols' ? varOLS(Yq) : varAda(Yq, g), tq = ctab(gfevd([fq.B], fq.S, 10).norm);
        st[mm2].tci += tq.TCI / R; st[mm2].net += tq.NET.reduce((s, v, i) => s + Math.abs(v - t0.NET[i]), 0) / 5 / R; st[mm2].z += fq.B.reduce((s, rw, i) => s + rw.filter((v, j) => B0[i][j] === 0 && Math.abs(v) < 1e-12).length, 0) / 16 / R; } }
      Rp.innerHTML = hbarsHTML('Average TCI (%), 30 samples; true: ' + n2(t0.TCI), [['theoretical', t0.TCI, MUTED, n2(t0.TCI)], ['OLS', st.ols.tci, C1, n2(st.ols.tci)], ['adaptive lasso', st.ada.tci, C4, n2(st.ada.tci)]], Math.max(st.ols.tci, st.ada.tci, t0.TCI) * 1.1)
        + hbarsHTML('Average |NET error| per time series (percentage points)', [['OLS', st.ols.net, C1, n2(st.ols.net)], ['adaptive lasso', st.ada.net, C4, n2(st.ada.net)]], Math.max(st.ols.net, st.ada.net) * 1.15)
        + hbarsHTML('Of the 16 zero elements of B estimated exactly as zero (proportion)', [['OLS', st.ols.z, C1, pc(st.ols.z, 0)], ['adaptive lasso', st.ada.z, C4, pc(st.ada.z, 0)]], 1);
      f.out.innerHTML = `<span>on this sample TCI: <b>${n2(t.TCI)}%</b> (theoretical: ${n2(t0.TCI)}%)</span><span>TS3 NET: <b>${n2(t.NET[2])}</b> (theoretical: ${n2(t0.NET[2])})</span>`;
      const bias = st.ols.tci - t0.TCI;
      explain(f.calc, null, [
        ['In practice B and Σ are unknown: we estimate the VAR, and put the estimated matrices into the decomposition. The estimated table is therefore random itself: on another sample it would be different.', String.raw`\begin{gathered}\hat\Theta(H) = \tilde\Theta\big(\hat B, \hat\Sigma, H\big) \\[4pt] \hat\Sigma = \frac{1}{T-2}\sum_t \hat\varepsilon_t \hat\varepsilon_t^{\top}\end{gathered}`],
        [`With OLS each of the 25 coefficients gets an estimation error, including the 16 elements that are truly zero. These small, false cross effects all get into the off-diagonal cells, so the estimated TCI is biased upwards: on the average of 30 samples ${n2(st.ols.tci)}% instead of the true ${n2(t0.TCI)}% (${bias > 0 ? '+' : ''}${n2(bias)} percentage points). The bias decreases as T grows.`, String.raw`E\big[\widehat{\text{TCI}}\big] - \text{TCI} \approx ${F(bias, 2)}\ \text{percentage points}, \quad T = ${T}`],
        [`The adaptive lasso estimates ${pc(st.ada.z, 0)} of the zero coefficients as exactly zero, so fewer false relationships get into the table: the average TCI is ${n2(st.ada.tci)}%. In exchange it also shrinks the true, weak cross effects or sets them to zero; ${st.ada.net < st.ols.net ? 'at this sample length the net values are more accurate overall too' : 'at this sample length the error of the net values is therefore larger than with OLS'} (|NET error|: OLS ${n2(st.ols.net)}, adaptive lasso ${n2(st.ada.net)}). With a short time series and many variables the advantage of the lasso grows; on a long time series OLS is accurate too.`, null],
        ['Because of the estimation uncertainty the small values of the table have to be interpreted with care: a relationship of 1–2% can easily be estimation noise. So in research a bootstrap interval is often calculated for the elements of the table, or only the statistically significant net relationships are drawn (DY_functions.R from class leaves out some of the edges of the network diagram with a threshold).', null],
      ]);
    }
    go();
  }

  // ---------- 5. Dinamikus összekapcsoltság gördülő ablakkal ----------
  function vizRoll(root) {
    const f = frame(root, 'Dynamic analysis with a rolling window: following a structural break', 'The example of a structural change from class: of 1000 periods in the first 500 the model is that of Period I (TS3 affects the others), in the second 500 that of Period II (TS2 affects them too), ρ = 0.2. For every window we estimate a VAR(1) with OLS, and calculate the TCI and the net values (H = 10). The dashed lines are the theoretical values in the two periods; the thick curve is the average of 12 simulated paths, the thin one a single path.');
    const go = later(() => { f.out.innerHTML = '<span>calculating…</span>'; setTimeout(upd, 30); });
    const what = choice(f, [['tci', 'TCI'], ['net', 'NET: TS2 and TS3']], 'tci', () => go());
    const sW = slider(f.ctr, { label: 'window length w', min: 60, max: 400, step: 20, value: 200, format: n0 }, () => go());
    const sK = slider(f.ctr, { label: 'multiplier of the cross effects', min: 1, max: 4, step: 0.5, value: 2, format: n1 }, () => go());
    const sS = slider(f.ctr, { label: 'sample number', min: 1, max: 20, step: 1, value: 1, format: n0 }, () => go());
    function upd() {
      const w = sW.value, k = sK.value, S = toep(5, 0.2), L = chol(S), B1 = bMat('I', k), B2 = bMat('II', k), g = rng(1300 + 17 * sS.value);
      // folytonos szimuláció a törésen át (100 periódus beégetés, majd 500 + 500); R pálya átlaga és egy kiemelt pálya
      const th1 = ctab(gfevd([B1], S, 10).norm), th2 = ctab(gfevd([B2], S, 10).norm), R = 12, ends = [];
      for (let e = w; e <= 1000; e += 10) ends.push(e);
      const avg = ends.map(e => [e, 0, 0, 0]), one = [];
      for (let q = 0; q < R; q++) { let y = new Array(5).fill(0); const Yall = [];
        for (let t = 0; t < 1100; t++) { const B = t < 600 ? B1 : B2, ee = mvn(L, g); y = B.map((r, i) => r.reduce((s2, v, j) => s2 + v * y[j], 0) + ee[i]); if (t >= 100) Yall.push(y); }
        ends.forEach((e, m) => { const ft = varOLS(Yall.slice(e - w, e)), t = ctab(gfevd([ft.B], ft.S, 10).norm); avg[m][1] += t.TCI / R; avg[m][2] += t.NET[1] / R; avg[m][3] += t.NET[2] / R; if (q === 0) one.push([e, t.TCI, t.NET[1], t.NET[2]]); }); }
      const pts = avg, pre = avg.filter(p => p[0] <= 500), bias1 = pre.length ? mean(pre.map(p => p[1])) - th1.TCI : null, post = avg.filter(p => p[0] - w >= 500), bias2 = post.length ? mean(post.map(p => p[1])) - th2.TCI : null;
      const isT = what() === 'tci', step = (a, b) => [[0, a], [500, a], [500, b], [1000, b]];
      const ser = isT ? [{ type: 'line', data: step(th1.TCI, th2.TCI), color: MUTED, dash: '5 4', width: 1.6, name: 'theoretical TCI' }, { type: 'line', data: one.map(p => [p[0], p[1]]), color: C2, width: 1.2, opacity: 0.55, name: 'one path' }, { type: 'line', data: pts.map(p => [p[0], p[1]]), color: C1, width: 2.6, name: 'estimated TCI, average of 12 paths' }]
        : [{ type: 'line', data: step(th1.NET[1], th2.NET[1]), color: C4, dash: '5 4', width: 1.4, name: 'theoretical NET TS2' }, { type: 'line', data: step(th1.NET[2], th2.NET[2]), color: C1, dash: '5 4', width: 1.4, name: 'theoretical NET TS3' },
          { type: 'line', data: pts.map(p => [p[0], p[2]]), color: C4, width: 2.2, name: 'NET TS2' }, { type: 'line', data: pts.map(p => [p[0], p[3]]), color: C1, width: 2.2, name: 'NET TS3' }];
      const vals = isT ? pts.map(p => p[1]).concat(one.map(p => p[1]), [th1.TCI, th2.TCI]) : pts.flatMap(p => [p[2], p[3]]).concat([th1.NET[1], th2.NET[1], th1.NET[2], th2.NET[2]]);
      const lo = Math.min(...vals), hi = Math.max(...vals), pad = 0.1 * (hi - lo || 1);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [0, 1000], label: 'last period of the window', format: n0, ticks: 6 }, y: { domain: [isT ? Math.max(0, lo - pad) : lo - pad, hi + pad], label: isT ? 'TCI (%)' : 'NET', format: n1 },
        legend: isT ? [{ label: 'estimated TCI, average of 12 paths', color: C1 }, { label: 'one simulated path (sample number)', color: C2 }, { label: 'theoretical', color: MUTED }] : [{ label: 'NET TS2 (average of 12 paths)', color: C4 }, { label: 'NET TS3 (average of 12 paths)', color: C1 }, { label: 'dashed: theoretical', color: MUTED }],
        series: [{ type: 'vline', value: 500, color: MUTED, dash: '2 4', width: 1 }].concat(ser), tooltip: (q, s) => `t = ${n0(q[0])}<br>${s.name || ''}: ${n2(q[1])}` });
      // mikor lépi át a becsült TCI a két elméleti érték felét
      const mid = (th1.TCI + th2.TCI) / 2, cross = pts.find(p => p[0] > 500 && p[1] > mid), lag = cross ? cross[0] - 500 : null;
      f.out.innerHTML = `<span>theoretical TCI: <b>${n2(th1.TCI)}%</b> → <b>${n2(th2.TCI)}%</b></span><span>the average estimated TCI crosses the midpoint: ${lag !== null ? `<b>${lag}</b> periods after the break` : 'no'}</span>${bias1 !== null ? `<span>bias before the break: <b>+${n1(bias1)}</b> percentage points</span>` : ''}`;
      explain(f.calc, null, [
        [`The static analysis estimates a single table for the whole sample. In the dynamic analysis we slide a window of length w = ${w} along (here in steps of 10 periods), and re-estimate the VAR and the table in every window. In this way the course of the connectedness in time, for example its jump at times of crisis, can be followed (Diebold and Yilmaz 2012, 2014).`, String.raw`\widehat{\text{TCI}}_t = \text{TCI}\Big(\hat B_{[t-w+1,\ t]},\ \hat\Sigma_{[t-w+1,\ t]}\Big)`],
        [`In theory the TCI jumps at the break (${n2(th1.TCI)}% → ${n2(th2.TCI)}%), but the estimated curve rises gradually: as long as old and new data are mixed in the window, the estimate is a mixture of the two. The average curve gets across in about w periods; ${lag !== null ? `here it crosses the midpoint of the two theoretical levels ${lag} periods after the break` : 'here it does not even reach the midpoint'}. A short window reacts faster but is noisier; a long window is smoother but lags.`, null],
        [`The average estimated curve runs ${(bias1 ?? bias2 ?? 0) > 0 ? 'above' : 'below'} the theoretical one: ${bias1 !== null ? `in the windows before the break on average by ${n1(bias1)}` : ''}${bias1 !== null && bias2 !== null ? ', ' : ''}${bias2 !== null ? `in the windows entirely after the break by ${n1(bias2)}` : ''} percentage points. This is the OLS bias of section 4: in a window of length w = ${w} the estimation noise of the 25 coefficients gives false relationships. A single path (thin line) fluctuates much more than this, so in reality a jump should be interpreted only if it is large and lasting.`, String.raw`E\big[\widehat{\text{TCI}}_t\big] - \text{TCI}_t \approx ${bias1 !== null ? F(bias1, 1) : F(bias2 || 0, 1)}\ \text{percentage points}`],
        ['In the NET view the side effect of the normalisation is visible: in Period II TS2 becomes a net transmitter of shocks, and although the lagged effects of TS3 have not changed, its net value moves too, because the rows are normalised to 100% again. This is why according to the slides the interpretation of structural breaks is harder in the DY framework.', null],
        ['Increasing the multiplier of the cross effects, the break becomes larger compared with the estimation noise. With the coefficients from class (multiplier 1) the jump of the TCI (7.65% → 11.36%) is comparable with the fluctuation of a single path in a window of length 200; in this case the break is clearly visible on the average of many paths, but hard to see on a single real data series.', null],
      ]);
    }
    go();
  }
  const DEALS = {
    crisis: { w: 940, h: 330, aria: 'The spread of a shock in September 2008', minScale: 0.6,
      nodes: { L: party(120, 80, 'Lehman Brothers', 'bankruptcy: 15 Sept 2008', 'cp', 200), R: party(470, 80, 'Reserve Primary Fund', 'money market fund', 'mkt', 220), I: party(820, 80, 'Investors', 'mass redemptions', 'me', 190),
        C: party(820, 250, 'Commercial paper market', 'short-term funding', 'mkt', 240), B: party(470, 250, 'Banks, companies', 'funding difficulty', 'bank', 210), A: party(120, 250, 'AIG', 'CDS seller, rescue: 16 Sept', 'cp', 210) },
      edges: [{ from: 'L', to: 'R', label: 'written-down paper', color: 'c4' }, { from: 'R', to: 'I', label: '“broke the buck”', color: 'c4' }, { from: 'I', to: 'C', label: 'withdraw their money', color: 'c2', side: 1 }, { from: 'C', to: 'B', label: 'more expensive funding', color: 'c2' },
        { from: 'A', to: 'B', label: 'exposure', color: 'c1' }],
      caption: 'Why is connectedness interesting? In September 2008 the bankruptcy of Lehman Brothers spread within a few days to money market funds (the net asset value per share of the Reserve Primary Fund fell below 1 dollar, because it held Lehman paper), from there to the commercial paper market and to the funding of banks; and AIG had to be rescued because through its credit derivative (CDS) obligations the large banks were exposed to it too. The shock did not stay within one institution: it spread along the connections of the system. The Diebold–Yilmaz framework measures these connections, from prices.' },
    dy: { w: 940, h: 300, aria: 'The steps of the Diebold–Yilmaz procedure', minScale: 0.6,
      nodes: { D: party(100, 70, 'Time series', 'return, volatility', 'bank', 160), V: party(330, 70, 'Estimating a VAR(p)', 'estimated B and Σ', 'mkt', 180), M: party(580, 70, 'VMA form', 'coefficients Aₕ', 'mkt', 170), G: party(830, 70, 'Generalised FEVD', 'θ(H), H = 10', 'me', 200),
        N: party(830, 230, 'Normalisation by row', 'row sum = 100%', 'mkt', 200), T: party(560, 230, 'Connectedness table', 'TO, FROM, NET, TCI', 'me', 240), H: party(240, 230, 'Network', 'net edges, node size', 'cp', 190) },
      edges: [{ from: 'D', to: 'V', color: 'c1' }, { from: 'V', to: 'M', color: 'c1' }, { from: 'M', to: 'G', color: 'c1' }, { from: 'G', to: 'N', color: 'c4' }, { from: 'N', to: 'T', color: 'c4' }, { from: 'T', to: 'H', color: 'c2' }],
      caption: 'The Diebold–Yilmaz procedure following steps 1–8 of the slides. The estimation (VAR) and the decomposition are separate steps: the same table can be calculated from any estimated matrices B and Σ, from OLS, from a lasso-VAR or from a rolling window.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Econometrics · Chapter 9</p>
  <h1>Diebold–Yilmaz connectedness: a network from the variance decomposition</h1>
  <p class="hero-lead">How can we measure how much the shocks of a bank, a market or an asset spread to the others? The Diebold–Yilmaz framework decomposes the forecast errors of a VAR model: how much of the error of time series i comes from the shocks of time series j. The result is a table, which is a directed, weighted network at the same time. The chapter builds up the method step by step, calculates the tables of the examples from class, and shows its limitations, the estimation (OLS and adaptive lasso) and the dynamic analysis with a rolling window.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\tilde\theta_{ij}(H) = \frac{\theta^{g}_{ij}(H)}{\sum_{m=1}^{N}\theta^{g}_{im}(H)}}$$ $$\htmlClass{c-prem}{\text{TCI} = \frac{1}{N}\sum_{i \ne j}\tilde\theta_{ij}(H)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the part of the error of i coming from j, normalised by row</span><span><i class="c-prem-bg"></i>total connectedness: the average of the off-diagonal shares per time series</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-vma"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L20 14 L32 34 L44 26 L56 30 L68 28 L112 29" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>1. Decomposition</b><span>Cholesky or generalised</span></a></li>
    <li><a href="#c-tabla"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="20" y="8" width="80" height="48" rx="4" fill="none" stroke="currentColor" opacity=".6"/><path d="M20 24 H100 M20 40 H100 M47 8 V56 M73 8 V56" stroke="currentColor" opacity=".4"/><rect x="47" y="24" width="26" height="16" fill="var(--hero-accent)" opacity=".7"/></svg><b>2. Table</b><span>TO, FROM, NET, TCI</span></a></li>
    <li><a href="#c-korlat"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="32" r="12" fill="none" stroke="currentColor" opacity=".6"/><circle cx="90" cy="32" r="12" fill="none" stroke="currentColor" opacity=".6"/><path d="M44 28 H76 M44 36 H76" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>3. Limitations</b><span>B and Σ are blurred together</span></a></li>
    <li><a href="#c-becsles"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="40" r="3" fill="currentColor"/><circle cx="50" cy="30" r="3" fill="currentColor"/><circle cx="70" cy="34" r="3" fill="currentColor"/><circle cx="90" cy="22" r="3" fill="currentColor"/><path d="M14 46 L106 16" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>4. Estimation</b><span>OLS and lasso-VAR</span></a></li>
    <li><a href="#c-dinamikus"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 46 H58 C 66 46, 70 18, 80 18 H112" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M60 8 V58" stroke="currentColor" stroke-dasharray="3 4" opacity=".6"/></svg><b>5. Dynamics</b><span>rolling window, break</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-vma">Decomposition</a><a href="#c-tabla">Table</a><a href="#c-korlat">Limitations</a><a href="#c-becsles">Estimation</a><a href="#c-dinamikus">Dynamics</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The VAR model, Granger causality and the Granger-based network are in the <a href="#/oko/granger">Granger causality</a> chapter, and the adaptive lasso in the <a href="#/oko/lasso">Regularisation</a> chapter; another approach to financial networks (core–periphery, systemic risk) is in the Financial Risk Management course.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>VAR(p) model</b><i>vector autoregression</i><p>The joint model of N time series: the value of each time series is a linear function of the p earlier values of all time series plus a shock. The coefficient matrices B_l describe the lagged (lead-lag) relationships, the covariance matrix Σ of the shocks the contemporaneous joint movement.</p></div>
  <div><b>Stationarity, stability</b><i>the condition of the VAR</i><p>The VAR is stable if the effect of a shock dies out in time; for a VAR(1) this holds if the absolute value of every eigenvalue of B is less than 1. Only a stable model has a meaningful VMA form and a finite long-run forecast error variance, so we analyse returns or volatilities, not prices.</p></div>
  <div><b>VMA or Wold representation</b><i>$A_h$</i><p>A stable VAR can be rewritten as an infinite sum of past shocks: the value observed today is the weighted sum of the shocks of past periods. Element (i, j) of the matrix A_h shows how much time series i moves h periods after shock j.</p></div>
  <div><b>Impulse response function</b><i>IRF</i><p>The reaction in time of a time series to a shock of one unit (or one standard deviation) of another time series. With correlated shocks it has to be decided what “the shock of a time series” means: this is the question of identification.</p></div>
  <div><b>Forecast error and its variance</b><i>$\zeta_t(H)$, FEV</i><p>The error of the H-step forecast is the weighted sum of the still unknown shocks of the next H periods. Its variance (FEV) measures how uncertain the forecast is; it grows with H, then tends to the unconditional variance.</p></div>
  <div><b>Variance decomposition</b><i>FEVD</i><p>The decomposition of the variance of the forecast error by source: how much of the error of time series i comes from its own shocks and how much from those of the other time series. This is the raw material of the Diebold–Yilmaz table.</p></div>
  <div><b>Cholesky identification</b><i>orthogonalised</i><p>We split the correlated shocks into uncorrelated shocks with a lower triangular matrix. The common part goes to the first in the order, so the result depends on the order of the variables; N time series have N! orders (120 for 5).</p></div>
  <div><b>Generalised decomposition</b><i>Pesaran–Shin 1998</i><p>It treats every shock as if it were the first: it moves the correlated shocks together according to their conditional expected value. It is independent of the order, but counts the common part in both directions, so the sum of the shares of a row is not 1.</p></div>
  <div><b>Normalisation</b><i>$\tilde\theta_{ij}$</i><p>The Diebold–Yilmaz framework divides the generalised shares by the sum of the row, so every row adds up to 100%, and the elements of the table are comparable. Its price: the change of a single relationship reweights every element of the row.</p></div>
  <div><b>Connectedness table</b><i>who receives from whom</i><p>An N × N table: element j of row i is the percentage of the error of i coming from j. The diagonal is the part of the own shocks, the off-diagonal elements are the relationships. It is the adjacency matrix of a directed, weighted network.</p></div>
  <div><b>FROM, TO, NET, TCI</b><i>summary indicators</i><p>FROM: the off-diagonal sum of the row (how much the time series receives). TO: the off-diagonal sum of the column (how much it gives). NET = TO − FROM: positive for a net transmitter, negative for a net receiver of shocks. TCI: the sum of the off-diagonal elements divided by N, the connectedness of the whole system.</p></div>
  <div><b>Net pairwise relationship</b><i>NPDC</i><p>Between two time series: what j gives to i minus what i gives to j. The arrows of the net network show the sign and the size of this.</p></div>
  <div><b>Horizon</b><i>H</i><p>How many steps ahead we look at the forecast error. With H = 1 only the contemporaneous correlation matters; with a larger H the lagged, “rippling” effects too. In the literature H = 10 is the most frequent.</p></div>
  <div><b>Rolling window</b><i>estimation that moves in time</i><p>We re-estimate the model again and again on a window of length w sliding in time, so the change of the connectedness in time can be followed (dynamic analysis). The static analysis gives a single table for the whole sample.</p></div>
</div>

<h3>A little history</h3>
<p>The financial crisis of 2008–2009 showed that the risk of an institution cannot be understood without its connections: shocks spread on the network of the financial system. After the crisis measures of systemic risk were born one after the other. ΔCoVaR (Adrian and Brunnermeier 2016; the slides have “Tobias and Brunnermeier”, where the first name of Tobias Adrian was mixed up with the family name) measures how much the risk of the system grows if an institution gets into trouble. MES (Acharya, Engle and Richardson 2012) and SRISK (Brownlees and Engle 2017) estimate the expected capital shortfall of the institution in a market crash. TENET (Härdle, Wang and Yu 2016) is a network built on tail events.</p>
<p>Two network approaches formulate the connections as an economic question. Billio, Getmansky, Lo and Pelizzon (2012) built a network based on Granger causality from the returns of banks, insurers, brokers and hedge funds (see the <a href="#/oko/granger">Granger causality</a> chapter). Francis X. Diebold and Kamil Yilmaz started from the variance decomposition. In their first paper (2009, Economic Journal) they measured the return and volatility spillovers of global equity markets with a Cholesky decomposition. The second (2012, International Journal of Forecasting, “Better to give than to receive”) switched to the generalised decomposition, which is independent of the order (Koop, Pesaran and Potter 1996; Pesaran and Shin 1998), and introduced the directional (TO, FROM, NET) indicators. The third (2014, Journal of Econometrics) interpreted the table as a network, and examined the connectedness of American financial companies. Since then this has been the most frequently used method of financial network papers; the frequency domain version (Baruník and Křehlík 2018: short-term and long-term connectedness) is contained in the type = "frequency" setting of the FEVD.R code from class.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Connectedness = the part of the forecast error coming from other time series</strong><p>If the forecast error of the return of a bank is explained largely by the shocks of other banks, the bank is strongly connected to the system. The measurement comes from a single VAR and its error covariance.</p></div>
  <div class="tile t2"><strong>The generalised decomposition is independent of the order, but has to be normalised</strong><p>It counts the common part of the correlated shocks in both directions, so we normalise the rows to 100%. This makes the table comparable, and this causes the difficulties of interpretation too.</p></div>
  <div class="tile t3"><strong>The table is a network at the same time</strong><p>The cells are the weights of the edges, TO and FROM the out- and in-degrees of the nodes, and the NET tells who gives and who receives the shocks. With a rolling window the change of the network in time can be followed too.</p></div>
</div>

<h3>The assumptions of the method, and why they are needed</h3>
<div class="assume">
<p><b>1. The time series are stationary, the VAR is stable.</b> The decomposition is built on the VMA form, which exists only for a stable VAR; for non-stationary data (price levels) the variance of the forecast error grows without limit with H, and the shares lose their meaning. So we use returns, volatilities or differenced series.</p>
<p><b>2. The VAR is correctly specified.</b> The number of lags (p) should be large enough for the residuals not to be autocorrelated, and every important participant should be in the system. An omitted common cause (for example the market index) causes false relationships between the other time series, as with Granger networks too.</p>
<p><b>3. The shocks are jointly normal (or at least their conditional expected value is linear).</b> The generalised impulse response moves the correlated shocks according to their conditional expected value, which for a normal distribution is exactly the linear regression. Formula (1) of the slides rests on this too: then for one period the part coming from j is exactly the square of the correlation.</p>
<p><b>4. The parameters are constant within the period analysed.</b> The static table assumes a single B and Σ matrix. If the relationships change (at times of crisis they typically get stronger), the estimate on the whole sample averages, so a dynamic analysis with a rolling window is needed; within the window, however, we again regard them as constant.</p>
<p><b>5. The choice of the horizon is deliberate.</b> H = 1 measures only the contemporaneous relationships, a large H the lagged, rippling effects too. The result depends on H, so the choice has to be justified (H = 10 is usual), and it is worth checking whether the conclusion is stable with other H.</p>
<p><b>6. The estimation error can be handled.</b> The table is a function of the estimated B and Σ, so every element carries an estimation error. With many time series and a short sample the false small cross effects bias the connectedness upwards; in this case a regularised (lasso) VAR or a bootstrap interval helps.</p>
</div>
<div class="deal" data-deal="crisis"></div>
</section>

<section class="sec" id="c-vma">
<h2><span class="num">1</span>From the VAR to the variance decomposition</h2>
<p>Let us start with two time series, where every step can be followed. Steps 1–5 of the slides: we fit a VAR(p), rewrite it in VMA form, write down the H-step forecast error, calculate its variance, and decompose it by source.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. VAR(p)</span>$$y_t = \sum_{l=1}^{p} B_l\,y_{t-l} + \varepsilon_t,\quad \varepsilon_t \sim (0, \Sigma)$$<p>The lagged effects are in the matrices B_l, the contemporaneous ones in Σ.</p></div>
  <div class="fcard"><span class="flabel">2. VMA (Wold)</span>$$y_t = \sum_{h=0}^{\infty} A_h\,\varepsilon_{t-h}$$<p>A_0 = I, A_h = B_1A_{h−1} + … + B_pA_{h−p}; for a VAR(1) A_h = B^h.</p></div>
  <div class="fcard"><span class="flabel">3–4. Forecast error</span>$$\mathrm{FEV}(H) = \sum_{h=0}^{H-1} A_h \Sigma A_h^{\top}$$<p>The H-step error is the sum of the future shocks; the diagonal is the error variance of the individual time series.</p></div>
</div>
<p>The trouble comes with the decomposition: if the shocks are correlated (Σ is not diagonal), there is no unambiguous answer to “whose” the common movement is. The Cholesky decomposition leaves it to the order, the generalised decomposition gives it to both parties. The Diebold–Yilmaz framework uses the latter, then normalises by row.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Generalised (raw)</span>$$\theta^{g}_{ij}(H) = \frac{\sigma_{jj}^{-1}\sum_{h=0}^{H-1}\big(e_i^{\top} A_h \Sigma e_j\big)^2}{\sum_{h=0}^{H-1} e_i^{\top} A_h \Sigma A_h^{\top} e_i}$$<p>Formula (7) of the slides. The row sum is in general larger than 1.</p></div>
  <div class="fcard"><span class="flabel">Normalised</span>$$\tilde\theta_{ij}(H) = \frac{\theta^{g}_{ij}(H)}{\sum_{m}\theta^{g}_{im}(H)}$$<p>Formula (8) of the slides; every row is 100%.</p></div>
</div>
<details class="derive"><summary>Derivation: why is it the square of the correlation for one period?</summary>
<p>According to formula (1) of the slides the contribution of j to the variability of i is the decrease of variance that knowing j means in forecasting i. For jointly normal Y_i, Y_j with zero expected value the conditional expected value is linear:</p>
$$E(Y_i \mid Y_j) = \frac{\sigma_{ij}}{\sigma_{jj}}\,Y_j, \qquad E\big[Y_i - E(Y_i \mid Y_j)\big]^2 = \sigma_{ii} - \frac{\sigma_{ij}^2}{\sigma_{jj}}$$
<p>Substituting, the contribution is the square of the correlation:</p>
$$\theta^{g}_{ij} = \frac{\sigma_{ii} - \big(\sigma_{ii} - \sigma_{ij}^2/\sigma_{jj}\big)}{\sigma_{ii}} = \frac{\sigma_{ij}^2}{\sigma_{ii}\,\sigma_{jj}} = \rho_{ij}^2$$
<p>This is exactly formula (7) in the case H = 1 (A_0 = I). The correlation is symmetric, so θ_ij = θ_ji: for one period the relationships are mutual, without a net direction (before the normalisation). Only the lagged effects (H &gt; 1) give a direction. For several periods the same idea applied to the sequence of future shocks gives formula (6) and then (7): knowing shock j decreases the error variance of i by σ_jj^{−1}(e_iᵀA_hΣe_j)² for every h.</p>
<p>Since we count the full common part for every j, the sum of the row exceeds 1 in the correlated case. For two time series and H = 1: 1 + ρ². Normalised, the part coming from j is ρ²/(1 + ρ²).</p>
</details>
<div class="viz" id="viz-decomp"></div>
</section>

<section class="sec" id="c-tabla">
<h2><span class="num">2</span>The connectedness table and the network</h2>
<p>The table of the normalised shares is the central result of the Diebold–Yilmaz framework. Summing the row and the column belonging to a time series we can examine the role of that time series in the system (net transmitter or net receiver of shocks), and from the full table the connectedness of the whole system.</p>
<div class="deal" data-deal="dy"></div>
<h3>The steps of the calculation</h3>
<ol class="steps">
  <li><span class="who">Data</span><b>Choosing the system.</b> N time series for the same period: returns or volatilities (for example daily realised volatility). We check the stationarity.</li>
  <li><span class="who">VAR</span><b>Fitting a VAR(p).</b> We choose the number of lags with an information criterion (see the <a href="#/oko/ic">Information criteria</a> chapter); we get the estimated matrices B and Σ.</li>
  <li><span class="who">VMA</span><b>VMA coefficients.</b> A_0 = I, A_h = Σ_l B_l A_{h−l}, h = 0, …, H − 1. IRF.R from class calculates this recursively.</li>
  <li><span class="who">FEV</span><b>Forecast error variance.</b> FEV(H) = Σ A_hΣA_hᵀ; the diagonal is the denominator.</li>
  <li><span class="who">FEVD</span><b>Generalised decomposition.</b> In the numerator σ_jj^{−1}·Σ(e_iᵀA_hΣe_j)², for every pair (i, j). FEVD.R from class: <code>FEVD(Phi = B, Sigma = Sigma, nfore = 10, type = "time", generalized = TRUE)</code>.</li>
  <li><span class="who">Normalisation</span><b>100% by row.</b> θ̃_ij = θ_ij / Σ_m θ_im.</li>
  <li><span class="who">Table</span><b>Connectedness table.</b> <code>ConnectednessTable(fevd)</code>: the table in per cent, and TO, FROM, NET, TCI and NPDC.</li>
  <li><span class="who">Analyst</span><b>Interpretation and diagram.</b> Who is the net transmitter of shocks, who the receiver, how large the TCI is; in the network diagram the net edges are directed, and the size of the nodes is TO + FROM.</li>
</ol>
<div class="viz" id="viz-table"></div>
<h3>The numbers of the examples from class</h3>
<p>The example of the slides and of the GY13 code with five time series is built on the coefficient matrix of Kock and Callot (2015): the coefficient of the own lag of every time series is 0.4, and the third time series affects the others with coefficients of 0.08, 0.07, 0.08 and 0.09. The figure above exactly reproduces the tables of the slides:</p>
<table class="t">
<tr><th>Eset</th><th>Setting</th><th>TCI</th><th>NET (TS1…TS5)</th></tr>
<tr><td>A eset</td><td>GY13, ρ = 0</td><td>4.20/5 = 0.84%</td><td>−1.04; −0.80; 4.20; −1.04; −1.31</td></tr>
<tr><td>B eset</td><td>GY13, ρ = 0.2</td><td>38.24/5 = 7.65%</td><td>−1.80; −1.25; 6.80; −1.61; −2.15</td></tr>
<tr><td>Period I</td><td>0.08 for all, ρ = 0.2</td><td>7.65%</td><td>−1.81; −1.63; 6.87; −1.63; −1.81</td></tr>
<tr><td>Period II</td><td>+ TS2 affects the others, ρ = 0.2</td><td>56.82/5 = 11.36%</td><td>−7.18; 13.63; 6.23; −5.76; −6.92</td></tr>
</table>
<p>Two remarks. On the slide of the structural change every TS3 coefficient is 0.08 in the matrix of Period I (this gives the NET values of Period I on the slide), while in the GY13_2.R code the first period uses the coefficients 0.08; 0.07; 0.08; 0.09; the two versions differ in the third decimal. In case B a few cells (for example 90.65 instead of 90.66) differ from those calculated here because of rounding. According to the text of the slides the total connectedness of case A is “4.2/5 = 0.8%”: this is 0.84% rounded.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A eset (ρ = 0)</span><p>The shocks of the third time series spread to the others, while the shocks of the others affect neither the third nor each other. The off-diagonal part of the table is non-zero only in the TS3 column.</p></div>
  <div class="fcard"><span class="flabel">B eset (ρ = 0.2)</span><p>Because of the correlated shocks everybody affects everybody, and the third time series receives from the others too. TS3 is still the largest net transmitter of shocks, but the TCI is nine times as large.</p></div>
  <div class="fcard"><span class="flabel">Period II</span><p>The effect of the second time series on all the others grows: TS2 becomes the largest net transmitter (13.63), and the TCI grows to 11.36%. The net value of TS3 changes too, although the relationships of TS3 have not changed.</p></div>
</div>
<details class="derive"><summary>How does DY_functions.R from class draw the network?</summary>
<p>The <code>networkplot</code> function starts from the net pairwise table (NPDC): keeping the elements with a negative sign and setting the diagonal to zero it gets the directed edges, then leaves out the weak edges with a threshold. The size of the node is TO + FROM (how much the node takes part in the traffic of the shocks), and the pie chart around the node is the ratio TO/(TO + FROM): above 0.55 red (net transmitter), below 0.45 green (net receiver). In comparing two periods a third figure shows the difference; the frame of the node is thicker if the ratio changed by more than 0.2. The figure above follows the same logic in a simpler form: the arrow points from the net transmitter to the net receiver, the thickness is the net value, and the nodes with a highlighted frame are the net transmitters.</p>
</details>
</section>

<section class="sec" id="c-korlat">
<h2><span class="num">3</span>The limitations of the Diebold–Yilmaz framework, and a comparison with the Granger network</h2>
<p>According to the slides the main advantages of the DY framework are: beyond estimating and identifying the VAR no separate condition is needed; the table is naturally a directed, weighted network with net relationships; it is simple to calculate and interpret; it can be analysed both at the aggregate (system) level and by time series; it is suitable for both static and dynamic analysis; and with H = 10 it shows the rippling effects too. The limitations, however, are essential.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">B and Σ are not separated</span><p>The table measures the lagged (lead-lag) and the contemporaneous relationships together. The same network diagram can belong to two different matrix pairs (B, Σ) (see the chart).</p></div>
  <div class="fcard"><span class="flabel">The normalisation reweights</span><p>If a single element of B or Σ changes, because of the normalisation every relationship in the affected rows of the network changes. The interpretation of structural breaks is therefore harder.</p></div>
  <div class="fcard"><span class="flabel">Estimation error</span><p>With many time series the number of parameters of the VAR is N²p; the estimation noise biases the connectedness upwards (see section 4).</p></div>
</div>
<div class="viz" id="viz-same"></div>
<h3>DY network versus Granger network</h3>
<table class="t">
<tr><th></th><th>Diebold–Yilmaz network</th><th>Network based on Granger causality</th></tr>
<tr><td>What does it measure?</td><td>The variance shares of the forecast error: the lagged and the contemporaneous relationship together</td><td>Only the lagged (lead-lag) relationship: whether the past of j improves the prediction of i</td></tr>
<tr><td>The edges</td><td>Weighted, with a net direction; there is some relationship between every pair</td><td>Not weighted (there is one or not), there can be edges in both directions</td></tr>
<tr><td>Horizon</td><td>H = 10 is typical, the rippling effects are visible too</td><td>h = 1 is the most frequent, the transmitted effects are not visible (Dufour and Renault 1998; Dufour and Taamouti 2010; Hué et al. 2019)</td></tr>
<tr><td>Uniqueness</td><td>Different pairs (B, Σ) can have the same table</td><td>The relationship of the graph and B is not unique: the same graph can belong to several B</td></tr>
<tr><td>Typical estimation</td><td>Full VAR (OLS, lasso-VAR), with a rolling window</td><td>Often from bivariate VARs (Billio et al. 2012), which causes omitted variable bias</td></tr>
<tr><td>Where else is it used?</td><td>Macroeconomic and financial spillovers, systemic risk</td><td>Neuroscience, genomics (Shojaie and Fox 2022)</td></tr>
</table>
</section>

<section class="sec" id="c-becsles">
<h2><span class="num">4</span>Estimation: OLS-VAR and adaptive lasso-VAR</h2>
<p>The true B and Σ are unknown, so we calculate the table from estimated matrices. The GY13_3 problem from class calculates the table from a VAR(1) estimated with OLS on a simulated time series of length 200, and compares it with the theoretical one; GY13_4 does the same by equation with the adaptive lasso. With five time series the VAR(1) estimates 25 coefficients; with 50 time series and 2 lags already 5000, where OLS becomes useless and regularisation is needed (Kock and Callot 2015; Demirer, Diebold, Liu and Yilmaz 2018).</p>
<div class="viz" id="viz-est"></div>
<h3>How do we do it in R?</h3>
<ol class="steps">
  <li><span class="who">tsDyn</span><b>Simulation.</b> <code>tsDyn::VAR.sim(B, n = 200, include = "none", varcov = Sigma)</code> with the matrix B of GY13 and the Toeplitz covariance.</li>
  <li><span class="who">vars</span><b>OLS-VAR.</b> <code>tsVAR &lt;- vars::VAR(data, p = 1, type = "none")</code>, then <code>B_hat &lt;- Bcoef(tsVAR)</code> and <code>Sigma_hat &lt;- cov(resid(tsVAR))</code>.</li>
  <li><span class="who">glmnet</span><b>Adaptive lasso-VAR.</b> By equation: <code>cv.glmnet(x, y[, i], alpha = 0)</code> ridge estimate, weights <code>1/abs(ridge)</code>, then <code>cv.glmnet(x, y[, i], alpha = 1, penalty.factor = weights)</code> and the coefficients belonging to λ_min; the estimated Σ from the residuals.</li>
  <li><span class="who">FEVD</span><b>Tables.</b> For both the theoretical and the estimated pair (B, Σ) <code>FEVD(…, nfore = 10, generalized = TRUE)</code> and <code>ConnectednessTable()</code>.</li>
  <li><span class="who">Analyst</span><b>Comparison.</b> <code>networkplot</code> draws the two networks and their difference; let us watch the false small edges and the bias of the TCI.</li>
</ol>
<p class="note">A remark on the code from class: GY13_4 does the cross-validation with random folds, which for a time series can leak information from the future; this is why the lasso-VAR of the <a href="#/oko/granger">Granger causality</a> chapter chooses λ with BIC. The figure above follows the procedure from class (ridge CV weights, lasso CV λ_min, 10 folds).</p>
</section>

<section class="sec" id="c-dinamikus">
<h2><span class="num">5</span>Dynamic connectedness and structural break</h2>
<p>Financial connectedness is not constant: at times of crisis correlations and spillovers typically jump. So Diebold and Yilmaz use an estimate with a rolling window: they re-estimate the VAR in every window, and plot the course of the TCI or the NET in time. The GY13_2 problem from class compares the theoretical networks of two periods; the chart below follows the same break on a simulated time series with a rolling window.</p>
<div class="viz" id="viz-roll"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Window length</span><p>A short window reacts to the change quickly, but the estimate is noisy; a long window is smooth but lags, and contains the old regime for a long time after the break. For daily data a window of 200 days is frequent.</p></div>
  <div class="fcard"><span class="flabel">What should we look at?</span><p>The level and the jumps of the TCI (system-wide stress), the changes of sign of the NET (who becomes a transmitter of shocks), and the net pairwise relationships at the important dates.</p></div>
  <div class="fcard"><span class="flabel">Caution</span><p>Because of the normalisation a new strong relationship decreases the share of the others too; a change of the NET of a time series is not necessarily a change of its own relationships.</p></div>
</div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Price levels in the VAR</span><p>For non-stationary data the VMA form does not exist, and the variance of the forecast error explodes with H. Let us use returns or volatilities.</p></div>
  <div class="fcard"><span class="flabel">An arbitrary choice of the Cholesky order</span><p>The result depends on the order; if we use Cholesky all the same, several orders have to be tried. The generalised decomposition avoids this.</p></div>
  <div class="fcard"><span class="flabel">Summing the raw generalised shares</span><p>The sum of the unnormalised rows is more than 100%; without normalisation TO, FROM and TCI cannot be interpreted as percentages.</p></div>
  <div class="fcard"><span class="flabel">Contemporaneous correlation as a direction</span><p>A common shock gives a symmetric relationship, without a net direction. We can speak of a direction only on the basis of the lagged effects and the NET.</p></div>
  <div class="fcard"><span class="flabel">Overinterpreting the small cells</span><p>In an estimated table values of 1–2% are often estimation noise; with OLS the TCI is biased upwards. A bootstrap interval or a regularised estimate helps.</p></div>
  <div class="fcard"><span class="flabel">A causal interpretation of a change of the NET</span><p>The normalisation reweights every share: the NET of a time series can change even if its own relationships are unchanged.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice</h2>
<div class="quiz">
<details><summary>What is the basic idea of the Diebold–Yilmaz framework?</summary>
<div class="ans">We decompose the variance of the forecast error of a VAR model with N time series by source: how much of the H-step error of time series i comes from the shocks of time series j. This is a nonlinear transformation of the estimated matrices B and Σ. The shares become a connectedness table, whose row and column sums show the role of the individual time series (net transmitter or receiver of shocks), and the sum of its off-diagonal elements divided by N shows the total connectedness of the system.</div></details>
<details><summary>List the steps of the DY procedure!</summary>
<div class="ans">1. Fitting a VAR(p). 2. VMA (Wold) representation: matrices A_h. 3. Writing down the H-step forecast error: ζ_t(H) = Σ A_hε_{t+H−h}. 4. The forecast error variance: FEV(H) = Σ A_hΣA_hᵀ. 5. (Generalised) variance decomposition. 6. Normalisation by row. 7. Connectedness table. 8. TO, FROM, NET (and TCI) by time series.</div></details>
<details><summary>Why does the DY framework use a generalised and not a Cholesky decomposition?</summary>
<div class="ans">The Cholesky decomposition gives the common part of the correlated shocks to the first in the order, so the result depends on the order of the variables, and N time series have N! orders. The generalised decomposition (Pesaran and Shin 1998) is independent of the order: it treats every shock as if it were the first. Its price is that the row sum is not 1, so it has to be normalised.</div></details>
<details><summary>How large is the part coming from j for one period (H = 1), and why?</summary>
<div class="ans">With jointly normal shocks the square of the correlation: θ_ij = (σ_ii − E[Y_i − E(Y_i | Y_j)]²)/σ_ii = σ_ij²/(σ_iiσ_jj) = ρ_ij². This is symmetric, so for H = 1 there is no net direction in the raw shares. For two time series the normalised part is ρ²/(1 + ρ²).</div></details>
<details><summary>How do we calculate the TO, FROM, NET and TCI indicators?</summary>
<div class="ans">FROM_i: the sum of the off-diagonal elements of row i (how much it receives). TO_j: the sum of the off-diagonal elements of column j (how much it gives). NET_i = TO_i − FROM_i. TCI = the sum of the off-diagonal elements / N. In case A from class TCI = 4.20/5 = 0.84%, in case B 38.24/5 = 7.65%.</div></details>
<details><summary>Interpret cases A and B from class!</summary>
<div class="ans">In both the third time series affects the others with a lag. In case A the shocks are uncorrelated: only TS3 gives, the others only receive from it, they do not affect each other, and TS3 does not receive from anybody (TCI 0.84%). In case B the shocks are correlated (Toeplitz, ρ = 0.2): everybody affects everybody, TS3 receives too, but it is still the largest net transmitter (NET 6.80); the TCI is 7.65%.</div></details>
<details><summary>What are the limitations of the DY framework?</summary>
<div class="ans">The B (lagged) and the Σ (contemporaneous) effects are not separated, so the same network can belong to two different pairs (B, Σ). Because of the normalisation the change of one element reweights the relationships, so structural breaks are harder to interpret. Besides, the estimation error (many parameters) biases the connectedness upwards.</div></details>
<details><summary>Compare the DY and the Granger network!</summary>
<div class="ans">The Granger network measures only the lead-lag relationship, its edges are not weighted and can run in both directions; typically h = 1, so the transmitted effects are not visible, and it is often estimated from bivariate VARs (omitted variable bias). The DY network is weighted, with a net direction, and with H = 10 shows the rippling effects too, but it blurs the contemporaneous and the lagged relationship together.</div></details>
<details><summary>Why is the estimated TCI biased upwards, and what can we do about it?</summary>
<div class="ans">With OLS the truly zero cross effects also get small, non-zero estimates, and these all get into the off-diagonal cells. The bias grows with the number of time series and decreases with the sample length. Remedies: a regularised VAR (adaptive lasso, as in the GY13_4 code), a longer sample, or a bootstrap interval for the elements of the table.</div></details>
<details><summary>What does the rolling window analysis show at a structural break?</summary>
<div class="ans">The estimated TCI and NET do not jump but move to the new level gradually, over roughly one window length, because old and new data are mixed in the window. A short window is faster but noisier. In the Period II example from class TS2 becomes a net transmitter of shocks, and because of the normalisation the NET of TS3 changes too, although its relationships do not.</div></details>
</div>
</section>
`;

  KT.topicsEn['oko/dy'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        tth: ['θ̃ᵢⱼ(H) (normalised share)', 'The part of the H-step forecast error variance of time series i coming from the shocks of time series j, normalised to 100% by row: cell (i, j) of the connectedness table.'],
        th: ['θᵢⱼ(H) (raw share)', 'The share obtained from the generalised (Pesaran–Shin) or the Cholesky decomposition before normalisation; the row sum of the generalised version can be larger than 1.'],
        A: ['A_h (VMA coefficient)', 'The coefficient matrix of the Wold representation: element (i, j) shows how much time series i moves h periods after shock j. A_0 = I, for a VAR(1) A_h = Bʰ.'],
        B: ['B (VAR coefficient matrix)', 'The matrix of the lagged (lead-lag) relationships: B_ij is the effect of the previous value of time series j on time series i.'],
        b: ['b₁₂, b₂₁ (cross effect)', 'In the bivariate example the effect of the previous value of one time series on the other.'],
        Sigma: ['Σ (covariance matrix of the shocks)', 'The matrix describing the contemporaneous joint movement; in the examples it has a Toeplitz structure, Σᵢⱼ = ρ^|i−j|.'],
        sig: ['σⱼⱼ (variance of a shock)', 'A diagonal element of Σ: the variance of shock j; the generalised impulse response gives a shock of one standard deviation, so it normalises with this.'],
        eps: ['ε (shock, innovation)', 'The unpredictable error term of the VAR; its expected value is 0, its covariance matrix Σ.'],
        zeta: ['ζ_t(H) (forecast error)', 'The error of the H-step forecast: the sum of the shocks of the next H periods weighted with A_h.'],
        fev: ['FEV(H) (forecast error variance)', 'Σ A_hΣA_hᵀ, h = 0…H−1; the diagonal is the variance of the forecast error of the individual time series.'],
        tci: ['TCI (total connectedness index)', 'The sum of the off-diagonal elements of the table divided by the number of time series: what percentage of the error of the average time series comes from elsewhere.'],
        dir: ['TO, FROM, NET', 'FROM: the off-diagonal sum of the row (how much the time series receives); TO: the off-diagonal sum of the column (how much it gives); NET = TO − FROM.'],
        npdc: ['NPDC (net pairwise directional connectedness)', 'θ̃ᵢⱼ − θ̃ⱼᵢ: the difference of the shares going from j to i and from i to j; the edges of the net network.'],
        rho: ['ρ (correlation)', 'The contemporaneous correlation of the shocks; in the Toeplitz example that of neighbouring time series.'],
        e: ['eᵢ (unit vector)', 'The vector selecting coordinate i: eᵢᵀM is row i of the matrix M.'],
        H: ['H (horizon)', 'How many steps ahead we examine the forecast error; in the DY literature typically 10.'],
        N: ['N (number of time series)', 'The number of time series making up the system; 5 in the examples from class.'],
        y: ['y (vector of time series)', 'The vector of the time series of the system (returns, volatilities) at time t.'],
      },
      symbols: [
        [String.raw`\\tilde\\theta(?:\^\{g\})?(?:_\{[^{}]*\})?`, 'tth'], [String.raw`\\theta(?:\^\{(?:[^{}]|\{[^{}]*\})*\})?(?:_\{[^{}]*\}|_[0-9]+)?`, 'th'],
        [String.raw`(?<![A-Za-z\\{_^])A_(?:h|0|1|\{[^{}]*\})(?:\^\{\\top\})?`, 'A'], [String.raw`\\hat\\Sigma|\\Sigma(?![A-Za-z])`, 'Sigma'], [String.raw`\\sigma_\{?[a-z0-9]+\}?(?:\^\{-1\})?`, 'sig'],
        [String.raw`\\varepsilon(?:_\{[^{}]*\}|_t)?`, 'eps'], [String.raw`\\zeta_t\(H\)|\\zeta_t`, 'zeta'], [String.raw`\\mathrm\{FEV\}(?:_\{?[0-9]+\}?)?`, 'fev'],
        [String.raw`\\text\{TCI\}`, 'tci'], [String.raw`\\text\{(?:FROM|TO|NET)\}(?:_[ij])?`, 'dir'], [String.raw`\\text\{NPDC\}(?:_\{ij\})?`, 'npdc'],
        [String.raw`\\rho(?![A-Za-z])(?:_\{[^{}]*\})?`, 'rho'], [String.raw`(?<![A-Za-z\\{_^])b_\{(?:12|21)\}`, 'b'], [String.raw`\\hat B|(?<![A-Za-z\\{_^])B(?:_l)?(?![A-Za-z_{])`, 'B'],
        [String.raw`(?<![A-Za-z\\{_^])e_[ij](?:\^\{\\top\})?`, 'e'], [String.raw`(?<![A-Za-z\\{_^(])H(?![A-Za-z_)])`, 'H'], [String.raw`(?<![A-Za-z\\{_^])N(?![A-Za-z_])`, 'N'],
        [String.raw`(?<![A-Za-z\\])y_(?:t|\{[^{}]*\})`, 'y'],
      ],
      terms: [
        ['connectedness', 'Connectedness', 'The measure of Diebold and Yilmaz: the part of the forecast error variance of the time series coming from the shocks of other time series.'],
        ['connectedness table', 'Connectedness table', 'The table of the normalised shares: row i shows from which time series the forecast error of time series i comes.'],
        ['variance decomposition', 'Forecast error variance decomposition (FEVD)', 'The decomposition of the variance of the forecast error according to which time series\' shocks it comes from.'],
        ['impulse response', 'Impulse response function', 'The reaction in time of a time series to a shock of another time series; it can be calculated from the VMA coefficients.'],
        ['Wold', 'Wold representation', 'Writing a stationary process as the (infinite) weighted sum of past shocks; for a VAR the VMA form.'],
        ['Cholesky', 'Cholesky identification', 'Orthogonalising the correlated shocks with a lower triangular matrix; the result depends on the order of the variables.'],
        ['generalised', 'Generalised impulse response and decomposition', 'Koop, Pesaran and Potter (1996), Pesaran and Shin (1998): independent of the order, it moves the correlated shocks together according to their conditional expected value.'],
        ['transmitter', 'Net transmitter of shocks', 'A time series that gives more to the others than it receives from them: NET > 0.'],
        ['receiver', 'Net receiver of shocks', 'A time series that receives more from the others than it gives: NET < 0.'],
        ['rolling window', 'Rolling window', 'We re-estimate the model on a window of fixed length sliding in time, so the course of the indicators in time can be followed.'],
        ['Toeplitz', 'Toeplitz matrix', 'A matrix whose elements depend only on the distance |i − j|; here Σᵢⱼ = ρ^|i−j|.'],
        ['stationar', 'Stationarity', 'The distribution of the time series (at least the expected value and the autocovariances) is constant in time; the condition of VAR analysis.'],
        ['systemic risk', 'Systemic risk', 'The risk that the troubles of an institution or market spread to the whole financial system.'],
        ['CoVaR', 'ΔCoVaR', 'Adrian and Brunnermeier (2016): the growth of the VaR of the system if an institution gets into distress.'],
        ['SRISK', 'SRISK', 'Brownlees and Engle (2017): the expected capital shortfall of an institution in a severe market downturn.'],
        ['Granger network', 'Granger network', 'Billio et al. (2012): there is an edge from j to i if j Granger-causes i; it measures only the lagged relationship.'],
        ['structural break', 'Structural break', 'A sudden change of the parameters of the model at a point in time.'],
        ['Lasso-VAR', 'Lasso-VAR', 'A VAR estimated by equation with the lasso (or adaptive lasso); it works with many time series too, and sets the zero relationships to zero.'],
        ['forecast error', 'Forecast error', 'The difference of the actual and the forecast value; for H steps it consists of the shocks of the next H periods.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizDecomp(c.querySelector('#viz-decomp')); vizTable(c.querySelector('#viz-table')); vizSame(c.querySelector('#viz-same'));
      vizEst(c.querySelector('#viz-est')); vizRoll(c.querySelector('#viz-roll'));
      wireJumps(c);
    },
  };
})();
