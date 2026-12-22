/* Pénzügyi ökonometria · 9. fejezet: Diebold–Yilmaz-keret. VAR, VMA, Cholesky- és általánosított előrejelzési hiba
   variancia-dekompozíció, összekapcsoltsági táblázat (TO, FROM, NET, TCI), nettó hálózat, a keret korlátai, becslés OLS-sel és
   adaptív Lasso-VAR-ral, gördülő ablakos dinamikus elemzés. A kifejtés, a példák és az ábrák sajátok; az adatok szimuláltak. */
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
    let h = `<div style="overflow-x:auto"><table class="scg"><caption style="caption-side:top;text-align:left;color:var(--text-secondary);font-size:13px;padding-bottom:4px">${cap}</caption><tr><th>sor ← oszlop</th>${NAMES.slice(0, k).map(n => `<th>${n}</th>`).join('')}<th>FROM</th></tr>`;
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
    const f = frame(root, 'Két idősor: impulzusválasz és előrejelzési hiba variancia-dekompozíció', 'VAR(1) két idősorra: mindkét saját késleltetés együtthatója 0,4, y₂ múltja b₁₂ súllyal hat y₁-re, és a két sokk egyidejű korrelációja ρ (szórásuk 1). Bal oldalon y₁ válasza egy y₂-sokkra kétféle azonosítással (az általánosított válasz egybeesik a „y₂ első” Cholesky-válasszal), jobb oldalon y₁ H lépéses előrejelzési hibájának felbontása: mekkora része ered a saját és mekkora a másik idősor sokkjaiból.');
    const go = later(() => upd());
    const sB = slider(f.ctr, { label: 'y₂ → y₁ késleltetett hatás b₁₂', min: 0, max: 0.5, step: 0.02, value: 0.2, format: n2 }, () => go());
    const sR = slider(f.ctr, { label: 'a sokkok korrelációja ρ', min: -0.8, max: 0.8, step: 0.05, value: 0.4, format: n2 }, () => go());
    const sH = slider(f.ctr, { label: 'előrejelzési horizont H', min: 1, max: 20, step: 1, value: 10, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const b = sB.value, r = sR.value, H = sH.value, B = [[0.4, b], [0, 0.4]], S = [[1, r], [r, 1]], A = vma([B], 11);
      const gi = A.map((Ah, h) => [h, Ah[0][0] * r + Ah[0][1]]), c12 = A.map((Ah, h) => [h, Ah[0][1] * Math.sqrt(1 - r * r)]), c21 = A.map((Ah, h) => [h, Ah[0][0] * r + Ah[0][1]]);
      // Cholesky (y1 első): y2-sokk hatása y1-re = A_h[0][1]·√(1−ρ²); (y2 első): A_h[0][0]·ρ + A_h[0][1] = általánosított
      const lo = Math.min(0, ...gi.map(p => p[1]), ...c12.map(p => p[1])), hi = Math.max(0.2, ...gi.map(p => p[1]));
      draw(Lp, { width: 380, height: 300, autoFit: false, x: { domain: [0, 10], label: 'h (periódus a sokk után)', format: n0, ticks: 6 }, y: { domain: [lo - 0.05, hi * 1.15], label: 'y₁ válasza', format: n2 },
        legend: [{ label: 'általánosított = Cholesky, y₂ első', color: C4 }, { label: 'Cholesky, y₁ első', color: C1 }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, { type: 'line', data: gi, color: C4, width: 2.4, name: 'általánosított' }, { type: 'points', data: gi, color: C4, r: 3.5 }, { type: 'line', data: c12, color: C1, width: 2, name: 'Cholesky (y₁ első)' }, { type: 'points', data: c12, color: C1, r: 3.5 }],
        tooltip: (q, s) => `h = ${q[0]}<br>${s.name || ''}: ${n3(q[1])}` });
      const g = gfevd([B], S, H), ch1 = cfevd([B], S, H, [0, 1]), ch2 = cfevd([B], S, H, [1, 0]), raw = g.raw[0], nm = g.norm[0];
      Rp.innerHTML = hbarsHTML('y₁ előrejelzési hibájának forrása (%), H = ' + H, [
        ['Cholesky, y₁ első: saját', 100 * ch1[0][0], C1, n1(100 * ch1[0][0])], ['Cholesky, y₁ első: y₂-től', 100 * ch1[0][1], C2, n1(100 * ch1[0][1])],
        ['Cholesky, y₂ első: saját', 100 * ch2[0][0], C1, n1(100 * ch2[0][0])], ['Cholesky, y₂ első: y₂-től', 100 * ch2[0][1], C2, n1(100 * ch2[0][1])],
        ['általánosított, nyers: saját', 100 * raw[0], C1, n1(100 * raw[0])], ['általánosított, nyers: y₂-től', 100 * raw[1], C2, n1(100 * raw[1]) + ' (összeg ' + n1(100 * (raw[0] + raw[1])) + ')'],
        ['általánosított, normált: saját', 100 * nm[0], C1, n1(100 * nm[0])], ['általánosított, normált: y₂-től', 100 * nm[1], C4, n1(100 * nm[1])]], 100);
      f.out.innerHTML = `<span>y₂ → y₁ részesedés: Cholesky <b>${n1(100 * ch1[0][1])}%</b> vagy <b>${n1(100 * ch2[0][1])}%</b> (sorrendtől függően)</span><span>általánosított, normált: <b>${n1(100 * nm[1])}%</b></span>`;
      explain(f.calc, null, [
        ['A VAR(1) modellt visszafelé helyettesítve a jelenlegi értéket a múltbeli sokkok összegeként írhatjuk fel (VMA- vagy Wold-reprezentáció). Az \\(A_h\\) mátrixok mutatják, hogyan hat egy h periódussal korábbi sokk ma; VAR(1)-nél egyszerűen a B mátrix hatványai.', String.raw`\begin{gathered}y_t = \sum_{h=0}^{\infty} A_h\,\varepsilon_{t-h} \\[4pt] A_0 = I,\ \ A_h = B A_{h-1} = B^h \\[4pt] A_1 = \begin{pmatrix} 0{,}4 & ${F(b, 2)} \\ 0 & 0{,}4 \end{pmatrix}\end{gathered}`],
        [`A H lépéses előrejelzési hiba a következő H periódus még ismeretlen sokkjaiból áll; varianciája y₁-re ${n3(g.fev[0])}. Ha a sokkok korrelálatlanok volnának, ezt a variancia egyértelműen szétbontható lenne a két sokk szerint. Itt azonban ρ = ${n2(r)}, ezért a két sokk közös részét valakinek „oda kell adni”.`, String.raw`\begin{gathered}\zeta_t(H) = \sum_{h=0}^{H-1} A_h\,\varepsilon_{t+H-h} \\[4pt] \mathrm{FEV}(H) = \sum_{h=0}^{H-1} A_h \Sigma A_h^{\top}, \quad \mathrm{FEV}_{11}(${H}) = ${F(g.fev[0], 3)}\end{gathered}`],
        [`Cholesky-azonosítás: a korrelált sokkokat egy alsóháromszög-mátrixszal ortogonális sokkokra bontjuk, így a közös rész teljes egészében a sorrendben elsőhöz kerül. Ha y₁ az első, y₂ részesedése ${n1(100 * ch1[0][1])}%; ha y₂ az első, ${n1(100 * ch2[0][1])}%. Öt vagy ötven idősornál a 120, illetve rengeteg lehetséges sorrend közül nincs természetes választás: ezért nem ezt használja a Diebold–Yilmaz-keret.`, String.raw`\begin{gathered}\Sigma = P P^{\top},\ P\ \text{alsó háromszög} \\[4pt] \theta^{\text{Chol}}_{12}(H) = \frac{\sum_{h=0}^{H-1}\big(e_1^{\top} A_h P e_2\big)^2}{\sum_{h=0}^{H-1} e_1^{\top} A_h \Sigma A_h^{\top} e_1}\end{gathered}`],
        [`Általánosított dekompozíció (Pesaran és Shin 1998): minden sokkot úgy kezelünk, mintha ő lenne az első, vagyis a korrelált sokkokat együtt mozgatjuk a feltételes várható értékük szerint. Az eredmény nem függ a sorrendtől, viszont a közös részt mindkét sokk „megkapja”, ezért a nyers részesedések összege ${n1(100 * (raw[0] + raw[1]))}%, nem 100%.`, String.raw`\begin{gathered}\theta^{g}_{12}(H) = \frac{\sigma_{22}^{-1}\sum_{h=0}^{H-1}\big(e_1^{\top} A_h \Sigma e_2\big)^2}{\sum_{h=0}^{H-1} e_1^{\top} A_h \Sigma A_h^{\top} e_1} = ${F(raw[1], 4)} \\[4pt] \theta^{g}_{11}(H) = ${F(raw[0], 4)}\end{gathered}`],
        [`Ezért a Diebold–Yilmaz-keret soronként normál: a nyers részesedéseket elosztjuk a sor összegével, így a sor 100%-ra összegződik. y₁ hibájának ${n1(100 * nm[1])}%-a ered y₂-től. ${nm[1] >= Math.min(ch1[0][1], ch2[0][1]) - 1e-9 && nm[1] <= Math.max(ch1[0][1], ch2[0][1]) + 1e-9 ? `Itt a normált érték a két Cholesky-sorrend eredménye közé esik (${n1(100 * Math.min(ch1[0][1], ch2[0][1]))}% és ${n1(100 * Math.max(ch1[0][1], ch2[0][1]))}% között): egyfajta kompromisszum.` : `Itt a normált érték kívül esik a két Cholesky-sorrend eredményén (${n1(100 * ch1[0][1])}% és ${n1(100 * ch2[0][1])}%): a normálás nem egyszerű átlagolás.`}`, String.raw`\tilde\theta^{g}_{12}(H) = \frac{\theta^{g}_{12}(H)}{\theta^{g}_{11}(H) + \theta^{g}_{12}(H)} = ${F(nm[1], 4)}`],
        [`A bal oldali ábrán az általánosított impulzusválasz megegyezik a „y₂ első” Cholesky-válasszal: egy y₂-sokk azonnal (h = 0) ρ-val mozgatja y₁-et, majd a b₁₂ csatornán keresztül a következő periódusokban is. Ha ρ = 0, a két azonosítás egybeesik, és a nyers általánosított részesedések összege pontosan 100%. Próbáld ki H = 1-gyel: ekkor csak az egyidejű korreláció számít, és a normált részesedés ρ²/(1 + ρ²).`, null],
      ]);
    }
    go();
  }

  // ---------- 2. Az öt idősoros összekapcsoltsági táblázat és hálózat ----------
  function vizTable(root) {
    const f = frame(root, 'Diebold–Yilmaz összekapcsoltsági táblázat és nettó hálózat öt idősorra', 'Az órai GY13 példák: VAR(1), a saját hatások 0,4-ek, a harmadik idősor hat a többire; a „II. időszak” beállításban a második idősor is hat az összes többire. A sokkok kovarianciamátrixa Toeplitz-szerkezetű, Σᵢⱼ = ρ^|i−j|. A ρ = 0 az órai A eset, a ρ = 0,2 a B eset. A táblázat sora mutatja, honnan ered az adott idősor előrejelzési hibája; a hálózatban a nyíl a nettó sokkadóból a nettó sokkfogadóba mutat.');
    const go = later(() => upd());
    const bk = choice(f, [['gy', 'GY13: TS3 hat (0,08; 0,07; 0,08; 0,09)'], ['I', 'I. időszak (0,08 mind)'], ['II', 'II. időszak: TS2 is hat']], 'gy', () => go());
    const sR = slider(f.ctr, { label: 'sokkok korrelációja ρ (Toeplitz)', min: 0, max: 0.8, step: 0.05, value: 0.2, format: n2 }, () => go());
    const sK = slider(f.ctr, { label: 'kereszthatások szorzója', min: 0, max: 4, step: 0.25, value: 1, format: n2 }, () => go());
    const sH = slider(f.ctr, { label: 'horizont H', min: 1, max: 30, step: 1, value: 10, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    function upd() {
      const kind = bk(), r = sR.value, k = sK.value, H = sH.value, B = bMat(kind, k), S = toep(5, r), g = gfevd([B], S, H), t = ctab(g.norm);
      Lp.innerHTML = tabHTML(t, `Összekapcsoltsági táblázat (%), H = ${H}, ρ = ${n2(r)}`);
      netDraw(Rp, t, 'Diebold–Yilmaz nettó hálózat');
      const imax = t.NET.indexOf(Math.max(...t.NET)), sumTO = t.TO.reduce((a, b) => a + b, 0);
      let dnet = '';
      if (kind === 'II') { const t1 = ctab(gfevd([bMat('I', k)], S, H).norm), d = t.NET.map((v, i) => v - t1.NET[i]);
        dnet = `Az I. időszakhoz képest a NET változása: ${d.map((v, i) => NAMES[i] + ' ' + n2(v)).join(', ')}. A TS3 sora és oszlopa a B mátrixban nem változott, a nettó értéke mégis ${n2(d[2])}-vel módosult: a soronkénti normálás miatt egy új kapcsolat minden más részesedést is átsúlyoz.`; }
      f.out.innerHTML = `<span>teljes összekapcsoltság (TCI): <b>${n2(t.TCI)}%</b></span>${t.NET[imax] > 0.05 ? `<span>legnagyobb nettó sokkadó: <b>${NAMES[imax]}</b> (${n2(t.NET[imax])})</span>` : '<span>nincs érdemi nettó sokkadó</span>'}`;
      explain(f.calc, null, [
        ['A táblázat i-edik sora az i-edik idősor H lépéses előrejelzési hibájának normált általánosított dekompozíciója: a j-edik oszlopban az az arány (százalékban), amely a j-edik idősor sokkjaiból ered. Minden sor összege 100.', String.raw`\begin{gathered}\tilde\theta_{ij}(H) = \frac{\theta^{g}_{ij}(H)}{\sum_{m=1}^{5}\theta^{g}_{im}(H)} \\[4pt] \sum_{j}\tilde\theta_{ij}(H) = 100\%\end{gathered}`],
        ['A FROM oszlop a sor nem átlós elemeinek összege: mennyit kap az idősor a többiektől. A TO sor az oszlop nem átlós elemeinek összege: mennyit ad a többieknek. A kettő különbsége a NET; ha pozitív, az idősor nettó sokkadó (transmitter), ha negatív, nettó sokkfogadó (receiver).', String.raw`\begin{gathered}\text{FROM}_i = \sum_{j \ne i}\tilde\theta_{ij} \\[4pt] \text{TO}_j = \sum_{i \ne j}\tilde\theta_{ij} \\[4pt] \text{NET}_i = \text{TO}_i - \text{FROM}_i\end{gathered}`],
        [`A teljes összekapcsoltsági index (TCI) a nem átlós elemek összege osztva az idősorok számával: az átlagos idősor hibájának hány százaléka ered máshonnan. Itt ${n2(sumTO)}/5 = ${n2(t.TCI)}%. Az órai A esetben (ρ = 0) 4,20/5 = 0,84%, a B esetben (ρ = 0,2) 38,24/5 = 7,65%: a ρ = 0,2-es egyidejű korreláció hozzáadása több mint kilencszeresére növeli az összekapcsoltságot.`, String.raw`\text{TCI} = \frac{1}{N}\sum_{i \ne j}\tilde\theta_{ij} = \frac{${F(sumTO, 2)}}{5} = ${F(t.TCI, 2)}\%`],
        ['A páronkénti nettó kapcsolat (NPDC) két idősor között az egymásnak adott részesedések különbsége. A hálózatban j-ből i-be mutat nyíl, ha j többet ad i-nek, mint amennyit kap tőle; a vonal vastagsága a nettó érték, a borostyán színű élek a legerősebbek. A nettó sokkadók kiemelt keretet kapnak.', String.raw`\begin{gathered}\text{NPDC}_{ij} = \tilde\theta_{ij} - \tilde\theta_{ji} \\[4pt] j \to i \iff \tilde\theta_{ij} \gt \tilde\theta_{ji}\end{gathered}`],
        [dnet || `Egyidejű korreláció nélkül (ρ = 0) és H = 1 mellett a táblázat egységmátrix: a késleltetett hatások csak a második lépéstől jelennek meg az előrejelzési hibában. Ahogy H nő, a TS3-tól érkező sokkok egyre nagyobb részt kapnak, majd a részesedések stabilizálódnak; az irodalom szokásos választása H = 10.`, null],
        ['A Toeplitz-korreláció a szomszédos idősorokat köti össze (TS1–TS2, TS2–TS3, …). Mivel az általánosított dekompozíció a korrelált sokkok közös részét mindkét irányba elszámolja, a ρ növelése szimmetrikus kapcsolatokat ad; ezek a NET-ben kiesnek, de a TCI-t növelik. A szélső idősoroknak (TS1, TS5) csak egy közvetlen szomszédjuk van (a távolabbiakkal ρ², ρ³ … a korreláció), ezért kevesebbet adnak és kapnak. Állítsd a szorzót 0-ra és ρ-t 0,5-re: késleltetett hatás nincs, a nyers kapcsolatok szimmetrikusak, a normálás után mégis a belső idősorok (TS2–TS4) lesznek nettó sokkadók (kb. +2,6), a szélsők nettó fogadók (−3,96). Ennek oka, hogy a belső sorok nyers sorösszege nagyobb (1,58–1,63 a szélsők 1,33-ával szemben), ezért a normálás jobban lecsökkenti a sorukat: ez tisztán a normálás mellékterméke.', null],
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
    const f = frame(root, 'Ugyanaz a táblázat, különböző modellek: a késleltetett és az egyidejű kapcsolat nem válik szét', 'Két idősoros VAR(1): a saját hatások 0,4-ek, b₁₂ és b₂₁ a késleltetett kereszthatások, ρ a sokkok korrelációja, H = 10. A csúszkákkal beállított modell DY-táblázatát rögzítjük, és megkeressük az összes többi (b₁₂, b₂₁, ρ) hármast, amely pontosan ugyanezt a táblázatot adja. A görbe minden pontja egy másik modell, és mindegyikhez ugyanaz a hálózati ábra tartozik.');
    const go = later(() => upd());
    const s12 = slider(f.ctr, { label: 'y₂ → y₁ késleltetett hatás b₁₂', min: 0, max: 0.5, step: 0.02, value: 0.3, format: n2 }, () => go());
    const s21 = slider(f.ctr, { label: 'y₁ → y₂ késleltetett hatás b₂₁', min: 0, max: 0.5, step: 0.02, value: 0, format: n2 }, () => go());
    const sR = slider(f.ctr, { label: 'sokkok korrelációja ρ', min: -0.6, max: 0.6, step: 0.05, value: 0.3, format: n2 }, () => go());
    function upd() {
      const b12 = s12.value, b21 = s21.value, r = sR.value, tg = tab2(b12, b21, r), fam = [[r, b12, b21]];
      for (const dir of [1, -1]) { let x = [b12, b21]; for (let q = 1; q <= 80; q++) { const rr = r + dir * q * 0.01; if (Math.abs(rr) > 0.8) break; const s = solve2(tg, rr, x); if (!s) break; x = s; fam.push([rr, s[0], s[1]]); } }
      fam.sort((a, b) => a[0] - b[0]);
      const z = fam.reduce((best, p) => (Math.abs(p[0]) < Math.abs(best[0]) ? p : best), fam[0]), zeroOK = Math.abs(z[0]) < 0.003;
      const sym = [Math.min(...fam.map(p => p[0])), Math.max(...fam.map(p => p[0]))];
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [-0.8, 0.8], label: 'a sokkok korrelációja ρ', format: n1, ticks: 9 }, y: { domain: [-0.1, 0.6], label: 'késleltetett együttható', format: n1 },
        legend: [{ label: 'b₁₂ (y₂ → y₁)', color: C4 }, { label: 'b₂₁ (y₁ → y₂)', color: C1 }, { label: 'a beállított modell', color: C2 }].concat(zeroOK && Math.abs(r) > 0.01 ? [{ label: 'ugyanez ρ = 0 mellett', color: C3 }] : []),
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, { type: 'line', data: fam.map(p => [p[0], p[1]]), color: C4, width: 2.4, name: 'b₁₂' }, { type: 'line', data: fam.map(p => [p[0], p[2]]), color: C1, width: 2.4, name: 'b₂₁' },
          { type: 'points', data: [[r, b12], [r, b21]], color: C2, r: 6 }].concat(zeroOK && Math.abs(r) > 0.01 ? [{ type: 'points', data: [[z[0], z[1]], [z[0], z[2]]], color: C3, r: 6 }] : []),
        tooltip: (q, s) => `ρ = ${n3(q[0])}<br>${s.name || ''}: ${n3(q[1])}` });
      f.out.innerHTML = `<span>rögzített táblázat: y₁ ← y₂ <b>${n2(100 * tg[0])}%</b>, y₂ ← y₁ <b>${n2(100 * tg[1])}%</b></span><span>ugyanezt adó modellek: ρ ∈ [${n2(sym[0])}; ${n2(sym[1])}]</span>`;
      explain(f.calc, null, [
        [`A beállított modell (b₁₂ = ${n2(b12)}, b₂₁ = ${n2(b21)}, ρ = ${n2(r)}) DY-táblázatában y₁ hibájának ${n2(100 * tg[0])}%-a ered y₂-től, y₂ hibájának ${n2(100 * tg[1])}%-a y₁-től. Két idősornál a táblázatot ez a két szám határozza meg, a modellnek viszont három paramétere van: egy egyenletrendszer két egyenlettel és három ismeretlennel, amelynek általában egy egész görbényi megoldása van.`, String.raw`\begin{gathered}\tilde\theta_{12}(b_{12}, b_{21}, \rho) = ${F(tg[0], 4)} \\[4pt] \tilde\theta_{21}(b_{12}, b_{21}, \rho) = ${F(tg[1], 4)}\end{gathered}`],
        [`A görbét úgy kaptuk, hogy ρ-t kis lépésekben eltoltuk, és minden ρ-ra Newton-módszerrel megoldottuk a két egyenletet b₁₂-re és b₂₁-re. ${zeroOK ? `Például a ρ = 0 modell (b₁₂ = ${n3(z[1])}, b₂₁ = ${n3(z[2])}) egyidejű korreláció nélkül, tisztán késleltetett hatásokkal adja ugyanezt a táblázatot${b21 < 0.005 && z[2] > 0.01 ? ', ráadásul két irányú késleltetett kapcsolattal, holott a beállított modellben y₁ egyáltalán nem hat y₂-re' : ''}.` : 'Itt a ρ = 0 nem érhető el: ennyi egyidejű összefüggést késleltetett hatások nem tudnak pótolni.'}`, null],
        ['Ez az órai diák első korlátja: a DY-keretben a B (késleltetett, lead-lag) és a Σ (egyidejű) hatás nincs szétválasztva, és két különböző (B, Σ) párhoz ugyanaz a hálózati ábra tartozhat. A Granger-alapú hálózat ezzel szemben csak a B nem nulla elemeit nézi: a görbe különböző pontjaihoz más Granger-hálózat tartozik (egy irány, két irány).', String.raw`\begin{gathered}\text{DY:}\ \ (B, \Sigma) \mapsto \tilde\Theta(H) \ \ \text{nem invertálható} \\[4pt] \text{Granger:}\ \ j \to i \iff B_{ij} \ne 0\end{gathered}`],
        ['A második korlát a normálásból jön: mivel minden sor 100%-ra összegződik, egyetlen B- vagy Σ-elem változása a sor összes részesedését átsúlyozza. A strukturális törés ezért nehezen lokalizálható: egy új kapcsolat a régieket is látszólag gyengíti (lásd az előző ábra II. időszakát).', null],
      ]);
    }
    go();
  }

  // ---------- 4. Becslés: elméleti és becsült táblázat (GY13_3, GY13_4) ----------
  function vizEst(root) {
    const f = frame(root, 'Becsült összekapcsoltság: VAR OLS-sel és adaptív Lasso-VAR-ral', 'Az órai GY13_3 és GY13_4 feladat: a GY13 DGP-ből (TS3 hat a többire, Toeplitz-korreláció ρ = 0,2) T hosszú idősort szimulálunk, VAR(1)-et becslünk OLS-sel (konstans nélkül, mint a vars::VAR type = "none"), illetve egyenletenként adaptív Lassóval (Ridge-CV súlyok, majd Lasso-CV λ_min), és a becsült B, Σ alapján számoljuk a táblázatot. Jobb oldalon 30 szimulált minta átlaga.');
    const go = later(() => { f.out.innerHTML = '<span>szimuláció fut…</span>'; setTimeout(upd, 30); });
    const meth = choice(f, [['ols', 'VAR OLS-sel'], ['ada', 'Adaptív Lasso-VAR']], 'ols', () => go());
    const sT = slider(f.ctr, { label: 'idősor hossza T', min: 100, max: 1000, step: 50, value: 200, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'minta sorszáma', min: 1, max: 20, step: 1, value: 1, format: n0 }, () => go());
    const [Lp, Rp] = twin(f);
    const B0 = bMat('gy'), S0 = toep(5, 0.2), L0 = chol(S0), t0 = ctab(gfevd([B0], S0, 10).norm);
    function upd() {
      const T = sT.value, m = meth(), Y = simVAR1(B0, T, rng(900 + 37 * sS.value), L0), fit = m === 'ols' ? varOLS(Y) : varAda(Y, rng(5 + sS.value)), t = ctab(gfevd([fit.B], fit.S, 10).norm);
      Lp.innerHTML = tabHTML(t, `Becsült táblázat (%), ${m === 'ols' ? 'OLS' : 'adaptív Lasso'}, T = ${T}`);
      const R = 30, g = rng(4242 + T), st = { ols: { tci: 0, net: 0, z: 0 }, ada: { tci: 0, net: 0, z: 0 } };
      for (let q = 0; q < R; q++) { const Yq = simVAR1(B0, T, g, L0); for (const mm2 of ['ols', 'ada']) { const fq = mm2 === 'ols' ? varOLS(Yq) : varAda(Yq, g), tq = ctab(gfevd([fq.B], fq.S, 10).norm);
        st[mm2].tci += tq.TCI / R; st[mm2].net += tq.NET.reduce((s, v, i) => s + Math.abs(v - t0.NET[i]), 0) / 5 / R; st[mm2].z += fq.B.reduce((s, rw, i) => s + rw.filter((v, j) => B0[i][j] === 0 && Math.abs(v) < 1e-12).length, 0) / 16 / R; } }
      Rp.innerHTML = hbarsHTML('Átlagos TCI (%), 30 minta; valódi: ' + n2(t0.TCI), [['elméleti', t0.TCI, MUTED, n2(t0.TCI)], ['OLS', st.ols.tci, C1, n2(st.ols.tci)], ['adaptív Lasso', st.ada.tci, C4, n2(st.ada.tci)]], Math.max(st.ols.tci, st.ada.tci, t0.TCI) * 1.1)
        + hbarsHTML('Átlagos |NET-hiba| idősoronként (százalékpont)', [['OLS', st.ols.net, C1, n2(st.ols.net)], ['adaptív Lasso', st.ada.net, C4, n2(st.ada.net)]], Math.max(st.ols.net, st.ada.net) * 1.15)
        + hbarsHTML('A 16 nulla B-elemből pontosan nullára becsült (arány)', [['OLS', st.ols.z, C1, pc(st.ols.z, 0)], ['adaptív Lasso', st.ada.z, C4, pc(st.ada.z, 0)]], 1);
      f.out.innerHTML = `<span>ezen a mintán TCI: <b>${n2(t.TCI)}%</b> (elméleti: ${n2(t0.TCI)}%)</span><span>TS3 NET: <b>${n2(t.NET[2])}</b> (elméleti: ${n2(t0.NET[2])})</span>`;
      const bias = st.ols.tci - t0.TCI;
      explain(f.calc, null, [
        ['A gyakorlatban B és Σ ismeretlen: a VAR-t becsüljük, és a becsült mátrixokat tesszük a dekompozícióba. A becsült táblázat ezért maga is véletlen: más mintán más lenne.', String.raw`\begin{gathered}\hat\Theta(H) = \tilde\Theta\big(\hat B, \hat\Sigma, H\big) \\[4pt] \hat\Sigma = \frac{1}{T-2}\sum_t \hat\varepsilon_t \hat\varepsilon_t^{\top}\end{gathered}`],
        [`OLS-sel a 25 együttható mindegyike becslési hibát kap, a valóban nulla 16 elem is. Ezek a kis, hamis kereszthatások mind a nem átlós cellákba kerülnek, ezért a becsült TCI felfelé torzított: 30 minta átlagában ${n2(st.ols.tci)}% a valódi ${n2(t0.TCI)}% helyett (${bias > 0 ? '+' : ''}${n2(bias)} százalékpont). A torzítás T növelésével csökken.`, String.raw`E\big[\widehat{\text{TCI}}\big] - \text{TCI} \approx ${F(bias, 2)}\ \text{százalékpont}, \quad T = ${T}`],
        [`Az adaptív Lasso a nulla együtthatók ${pc(st.ada.z, 0)}-át pontosan nullára becsüli, így kevesebb hamis kapcsolat kerül a táblázatba: az átlagos TCI ${n2(st.ada.tci)}%. Cserébe a valódi, gyenge kereszthatásokat is zsugorítja vagy kinullázza; ${st.ada.net < st.ols.net ? 'ennél a mintahossznál összességében a nettó értékek is pontosabbak' : 'ennél a mintahossznál ezért a nettó értékek hibája nagyobb, mint OLS-nél'} (|NET-hiba|: OLS ${n2(st.ols.net)}, adaptív Lasso ${n2(st.ada.net)}). Rövid idősornál és sok változónál a Lasso előnye nő; hosszú idősoron az OLS is pontos.`, null],
        ['A becslési bizonytalanság miatt a táblázat kis értékeit óvatosan kell értelmezni: egy 1–2%-os kapcsolat könnyen lehet becslési zaj. Ezért a kutatásokban gyakran bootstrap-intervallumot számolnak a táblázat elemeire, vagy csak a statisztikailag szignifikáns nettó kapcsolatokat rajzolják ki (az órai DY_functions.R a hálózati ábrán az élek egy részét küszöböléssel hagyja el).', null],
      ]);
    }
    go();
  }

  // ---------- 5. Dinamikus összekapcsoltság gördülő ablakkal ----------
  function vizRoll(root) {
    const f = frame(root, 'Dinamikus elemzés gördülő ablakkal: egy strukturális törés nyomon követése', 'Az órai strukturális változás példája: 1000 periódusból az első 500-ban az I. időszak modellje (TS3 hat a többire), a második 500-ban a II. időszaké (TS2 is hat), ρ = 0,2. Minden ablakra VAR(1)-et becslünk OLS-sel, és kiszámoljuk a TCI-t és a nettó értékeket (H = 10). A szaggatott vonalak az elméleti értékek a két időszakban; a vastag görbe 12 szimulált pálya átlaga, a vékony egyetlen pálya.');
    const go = later(() => { f.out.innerHTML = '<span>számolás fut…</span>'; setTimeout(upd, 30); });
    const what = choice(f, [['tci', 'TCI'], ['net', 'NET: TS2 és TS3']], 'tci', () => go());
    const sW = slider(f.ctr, { label: 'ablakhossz w', min: 60, max: 400, step: 20, value: 200, format: n0 }, () => go());
    const sK = slider(f.ctr, { label: 'kereszthatások szorzója', min: 1, max: 4, step: 0.5, value: 2, format: n1 }, () => go());
    const sS = slider(f.ctr, { label: 'minta sorszáma', min: 1, max: 20, step: 1, value: 1, format: n0 }, () => go());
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
      const ser = isT ? [{ type: 'line', data: step(th1.TCI, th2.TCI), color: MUTED, dash: '5 4', width: 1.6, name: 'elméleti TCI' }, { type: 'line', data: one.map(p => [p[0], p[1]]), color: C2, width: 1.2, opacity: 0.55, name: 'egy pálya' }, { type: 'line', data: pts.map(p => [p[0], p[1]]), color: C1, width: 2.6, name: 'becsült TCI, 12 pálya átlaga' }]
        : [{ type: 'line', data: step(th1.NET[1], th2.NET[1]), color: C4, dash: '5 4', width: 1.4, name: 'elméleti NET TS2' }, { type: 'line', data: step(th1.NET[2], th2.NET[2]), color: C1, dash: '5 4', width: 1.4, name: 'elméleti NET TS3' },
          { type: 'line', data: pts.map(p => [p[0], p[2]]), color: C4, width: 2.2, name: 'NET TS2' }, { type: 'line', data: pts.map(p => [p[0], p[3]]), color: C1, width: 2.2, name: 'NET TS3' }];
      const vals = isT ? pts.map(p => p[1]).concat(one.map(p => p[1]), [th1.TCI, th2.TCI]) : pts.flatMap(p => [p[2], p[3]]).concat([th1.NET[1], th2.NET[1], th1.NET[2], th2.NET[2]]);
      const lo = Math.min(...vals), hi = Math.max(...vals), pad = 0.1 * (hi - lo || 1);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [0, 1000], label: 'az ablak utolsó periódusa', format: n0, ticks: 6 }, y: { domain: [isT ? Math.max(0, lo - pad) : lo - pad, hi + pad], label: isT ? 'TCI (%)' : 'NET', format: n1 },
        legend: isT ? [{ label: 'becsült TCI, 12 pálya átlaga', color: C1 }, { label: 'egy szimulált pálya (minta sorszáma)', color: C2 }, { label: 'elméleti', color: MUTED }] : [{ label: 'NET TS2 (12 pálya átlaga)', color: C4 }, { label: 'NET TS3 (12 pálya átlaga)', color: C1 }, { label: 'szaggatott: elméleti', color: MUTED }],
        series: [{ type: 'vline', value: 500, color: MUTED, dash: '2 4', width: 1 }].concat(ser), tooltip: (q, s) => `t = ${n0(q[0])}<br>${s.name || ''}: ${n2(q[1])}` });
      // mikor lépi át a becsült TCI a két elméleti érték felét
      const mid = (th1.TCI + th2.TCI) / 2, cross = pts.find(p => p[0] > 500 && p[1] > mid), lag = cross ? cross[0] - 500 : null;
      f.out.innerHTML = `<span>elméleti TCI: <b>${n2(th1.TCI)}%</b> → <b>${n2(th2.TCI)}%</b></span><span>átlagos becsült TCI a felezőpontot ${lag !== null ? `<b>${lag}</b> periódussal a törés után` : 'nem'} lépi át</span>${bias1 !== null ? `<span>torzítás a törés előtt: <b>+${n1(bias1)}</b> százalékpont</span>` : ''}`;
      explain(f.calc, null, [
        [`A statikus elemzés egyetlen táblázatot becsül a teljes mintára. A dinamikus elemzésben egy w = ${w} hosszú ablakot csúsztatunk végig (itt 10 periódusonként), és minden ablakban újra becsüljük a VAR-t és a táblázatot. Így az összekapcsoltság időbeli alakulása, például válságok idején a megugrása, követhető (Diebold és Yilmaz 2012, 2014).`, String.raw`\widehat{\text{TCI}}_t = \text{TCI}\Big(\hat B_{[t-w+1,\ t]},\ \hat\Sigma_{[t-w+1,\ t]}\Big)`],
        [`Elméletben a TCI a törésnél ugrik (${n2(th1.TCI)}% → ${n2(th2.TCI)}%), a becsült görbe azonban fokozatosan emelkedik: amíg az ablakban régi és új adatok keverednek, a becslés a kettő keveréke. Az átlagos görbe kb. w periódus alatt ér át; ${lag !== null ? `a két elméleti szint felezőpontját itt ${lag} periódussal a törés után lépi át` : 'itt a felezőpontot sem éri el'}. Rövid ablak gyorsabban reagál, de zajosabb; hosszú ablak simább, de késik.`, null],
        [`Az átlagos becsült görbe az elméleti ${(bias1 ?? bias2 ?? 0) > 0 ? 'fölött' : 'alatt'} fut: ${bias1 !== null ? `a törés előtti ablakokban átlagosan ${n1(bias1)}` : ''}${bias1 !== null && bias2 !== null ? ', ' : ''}${bias2 !== null ? `a teljesen a törés utáni ablakokban ${n1(bias2)}` : ''} százalékponttal. Ez a 4. szakasz OLS-torzítása: egy w = ${w} hosszú ablakban a 25 együttható becslési zaja hamis kapcsolatokat ad. Egyetlen pálya (vékony vonal) ennél sokkal jobban ingadozik, ezért a valóságban egy ugrást csak akkor értelmezzünk, ha nagy és tartós.`, String.raw`E\big[\widehat{\text{TCI}}_t\big] - \text{TCI}_t \approx ${bias1 !== null ? F(bias1, 1) : F(bias2 || 0, 1)}\ \text{százalékpont}`],
        ['A NET nézetben látszik a normálás mellékhatása: a II. időszakban TS2 nettó sokkadóvá válik, és bár TS3 késleltetett hatásai nem változtak, a nettó értéke is elmozdul, mert a sorok újra 100%-ra normálódnak. Ezért a diák szerint a strukturális törések értelmezése a DY-keretben nehezebb.', null],
        ['A kereszthatások szorzóját növelve a törés nagyobb lesz a becslési zajhoz képest. Az órai együtthatók (szorzó 1) mellett a TCI ugrása (7,65% → 11,36%) összemérhető egyetlen pálya ingadozásával egy 200 hosszú ablakban; ilyenkor a törés sok pálya átlagában jól látszik, egy valódi adatsoron viszont nehezen.', null],
      ]);
    }
    go();
  }
  const DEALS = {
    crisis: { w: 940, h: 330, aria: 'Sokkterjedés 2008 szeptemberében', minScale: 0.6,
      nodes: { L: party(120, 80, 'Lehman Brothers', 'csőd: 2008. szept. 15.', 'cp', 200), R: party(470, 80, 'Reserve Primary Fund', 'pénzpiaci alap', 'mkt', 220), I: party(820, 80, 'Befektetők', 'tömeges visszaváltás', 'me', 190),
        C: party(820, 250, 'Kereskedelmi papír piaca', 'rövid lejáratú finanszírozás', 'mkt', 240), B: party(470, 250, 'Bankok, vállalatok', 'finanszírozási nehézség', 'bank', 210), A: party(120, 250, 'AIG', 'CDS-eladó, mentés: szept. 16.', 'cp', 210) },
      edges: [{ from: 'L', to: 'R', label: 'értékvesztett papírok', color: 'c4' }, { from: 'R', to: 'I', label: '„broke the buck”', color: 'c4' }, { from: 'I', to: 'C', label: 'kivonják a pénzt', color: 'c2', side: 1 }, { from: 'C', to: 'B', label: 'drágább forrás', color: 'c2' },
        { from: 'A', to: 'B', label: 'kitettség', color: 'c1' }],
      caption: 'Miért érdekes az összekapcsoltság? 2008 szeptemberében a Lehman Brothers csődje néhány nap alatt átterjedt a pénzpiaci alapokra (a Reserve Primary Fund egy jegyre jutó eszközértéke 1 dollár alá esett, mert Lehman-papírokat tartott), onnan a kereskedelmi papírok piacára és a bankok finanszírozására; az AIG-t pedig azért kellett megmenteni, mert a hitelderivatív- (CDS-) kötelezettségein keresztül a nagy bankok is ki voltak téve neki. A sokk nem egy intézményen belül maradt: a rendszer kapcsolatain terjedt. A Diebold–Yilmaz-keret ezeket a kapcsolatokat méri, az árakból.' },
    dy: { w: 940, h: 300, aria: 'A Diebold–Yilmaz-eljárás lépései', minScale: 0.6,
      nodes: { D: party(100, 70, 'Idősorok', 'hozam, volatilitás', 'bank', 160), V: party(330, 70, 'VAR(p) becslése', 'becsült B és Σ', 'mkt', 180), M: party(580, 70, 'VMA-alak', 'Aₕ együtthatók', 'mkt', 170), G: party(830, 70, 'Általánosított FEVD', 'θ(H), H = 10', 'me', 200),
        N: party(830, 230, 'Soronkénti normálás', 'sorösszeg = 100%', 'mkt', 200), T: party(560, 230, 'Összekapcsoltsági táblázat', 'TO, FROM, NET, TCI', 'me', 240), H: party(240, 230, 'Hálózat', 'nettó élek, csúcsméret', 'cp', 190) },
      edges: [{ from: 'D', to: 'V', color: 'c1' }, { from: 'V', to: 'M', color: 'c1' }, { from: 'M', to: 'G', color: 'c1' }, { from: 'G', to: 'N', color: 'c4' }, { from: 'N', to: 'T', color: 'c4' }, { from: 'T', to: 'H', color: 'c2' }],
      caption: 'A Diebold–Yilmaz-eljárás a diák 1–8. lépése szerint. A becslés (VAR) és a dekompozíció külön lépés: ugyanaz a táblázat bármilyen becsült B és Σ mátrixból kiszámolható, OLS-ből, Lasso-VAR-ból vagy gördülő ablakból.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi ökonometria · 9. fejezet</p>
  <h1>Diebold–Yilmaz összekapcsoltság: hálózat a variancia-dekompozícióból</h1>
  <p class="hero-lead">Hogyan mérhető, hogy egy bank, egy piac vagy egy eszköz sokkjai mennyire terjednek át a többire? A Diebold–Yilmaz-keret egy VAR-modell előrejelzési hibáit bontja fel: az i-edik idősor hibájának mekkora része ered a j-edik idősor sokkjaiból. Az eredmény egy táblázat, amely egyben irányított, súlyozott hálózat is. A fejezet lépésről lépésre felépíti a módszert, kiszámolja az órai példák tábláit, megmutatja a korlátait, a becslést (OLS és adaptív Lasso) és a dinamikus, gördülő ablakos elemzést.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\tilde\theta_{ij}(H) = \frac{\theta^{g}_{ij}(H)}{\sum_{m=1}^{N}\theta^{g}_{im}(H)}}$$ $$\htmlClass{c-prem}{\text{TCI} = \frac{1}{N}\sum_{i \ne j}\tilde\theta_{ij}(H)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>i hibájának j-től eredő, sorra normált része</span><span><i class="c-prem-bg"></i>a teljes összekapcsoltság: a nem átlós részesedések átlaga idősoronként</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-vma"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L20 14 L32 34 L44 26 L56 30 L68 28 L112 29" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>1. Dekompozíció</b><span>Cholesky vagy általánosított</span></a></li>
    <li><a href="#c-tabla"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="20" y="8" width="80" height="48" rx="4" fill="none" stroke="currentColor" opacity=".6"/><path d="M20 24 H100 M20 40 H100 M47 8 V56 M73 8 V56" stroke="currentColor" opacity=".4"/><rect x="47" y="24" width="26" height="16" fill="var(--hero-accent)" opacity=".7"/></svg><b>2. Táblázat</b><span>TO, FROM, NET, TCI</span></a></li>
    <li><a href="#c-korlat"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="32" r="12" fill="none" stroke="currentColor" opacity=".6"/><circle cx="90" cy="32" r="12" fill="none" stroke="currentColor" opacity=".6"/><path d="M44 28 H76 M44 36 H76" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>3. Korlátok</b><span>B és Σ összemosódik</span></a></li>
    <li><a href="#c-becsles"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="40" r="3" fill="currentColor"/><circle cx="50" cy="30" r="3" fill="currentColor"/><circle cx="70" cy="34" r="3" fill="currentColor"/><circle cx="90" cy="22" r="3" fill="currentColor"/><path d="M14 46 L106 16" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>4. Becslés</b><span>OLS és Lasso-VAR</span></a></li>
    <li><a href="#c-dinamikus"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 46 H58 C 66 46, 70 18, 80 18 H112" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M60 8 V58" stroke="currentColor" stroke-dasharray="3 4" opacity=".6"/></svg><b>5. Dinamika</b><span>gördülő ablak, törés</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-vma">Dekompozíció</a><a href="#c-tabla">Táblázat</a><a href="#c-korlat">Korlátok</a><a href="#c-becsles">Becslés</a><a href="#c-dinamikus">Dinamika</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A VAR-modell, a Granger-okság és a Granger-alapú hálózat a <a href="#/oko/granger">Granger-okság</a> fejezetben, az adaptív Lasso a <a href="#/oko/lasso">Regularizáció</a> fejezetben szerepel; a pénzügyi hálózatok másik megközelítése (mag–periféria, rendszerkockázat) a Pénzügyi Kockázatok Kezelése tárgyban.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>VAR(p) modell</b><i>vektor-autoregresszió</i><p>N idősor együttes modellje: mindegyik idősor értéke az összes idősor p korábbi értékének lineáris függvénye plusz egy sokk. A B_l együtthatómátrixok a késleltetett (lead-lag) kapcsolatokat, a sokkok Σ kovarianciamátrixa az egyidejű együttmozgást írja le.</p></div>
  <div><b>Stacionaritás, stabilitás</b><i>a VAR feltétele</i><p>A VAR stabil, ha egy sokk hatása idővel elhal; VAR(1)-nél ez akkor teljesül, ha B minden sajátértékének abszolútértéke 1-nél kisebb. Csak stabil modellnek van értelmes VMA-alakja és véges előrejelzési hibavarianciája, ezért a hozamokat vagy volatilitásokat elemezzük, nem az árfolyamokat.</p></div>
  <div><b>VMA- vagy Wold-reprezentáció</b><i>$A_h$</i><p>A stabil VAR átírható a múltbeli sokkok végtelen összegére: a ma megfigyelt érték az elmúlt periódusok sokkjainak súlyozott összege. Az A_h mátrix (i, j) eleme megmutatja, mennyivel mozdul az i-edik idősor h periódussal a j-edik sokk után.</p></div>
  <div><b>Impulzusválasz-függvény</b><i>IVF, IRF</i><p>Egy idősor időbeli reakciója egy másik idősor egységnyi (vagy egy szórásnyi) sokkjára. Korrelált sokkoknál el kell dönteni, mit jelent „egy idősor sokkja”: ez az azonosítás kérdése.</p></div>
  <div><b>Előrejelzési hiba és varianciája</b><i>$\zeta_t(H)$, FEV</i><p>A H lépéses előrejelzés hibája a következő H periódus még ismeretlen sokkjainak súlyozott összege. Varianciája (EHV, FEV) azt méri, mennyire bizonytalan az előrejelzés; H növelésével nő, majd a feltétel nélküli varianciához tart.</p></div>
  <div><b>Variancia-dekompozíció</b><i>EHVD, FEVD</i><p>Az előrejelzési hiba varianciájának felbontása forrás szerint: az i-edik idősor hibájának mekkora része ered a saját és mekkora a többi idősor sokkjaiból. Ez a Diebold–Yilmaz-táblázat nyersanyaga.</p></div>
  <div><b>Cholesky-azonosítás</b><i>ortogonalizált</i><p>A korrelált sokkokat egy alsóháromszög-mátrixszal korrelálatlan sokkokra bontjuk. A közös rész a sorrendben elsőhöz kerül, ezért az eredmény a változók sorrendjétől függ; N idősornak N! sorrendje van (5-nek 120).</p></div>
  <div><b>Általánosított dekompozíció</b><i>Pesaran–Shin 1998</i><p>Minden sokkot úgy kezel, mintha ő lenne az első: a korrelált sokkokat a feltételes várható értékük szerint együtt mozgatja. Független a sorrendtől, de a közös részt mindkét irányba elszámolja, ezért egy sor részesedéseinek összege nem 1.</p></div>
  <div><b>Normálás</b><i>$\tilde\theta_{ij}$</i><p>A Diebold–Yilmaz-keret az általánosított részesedéseket elosztja a sor összegével, így minden sor 100%-ra összegződik, és a táblázat elemei összevethetők. Ára: egyetlen kapcsolat változása a sor összes elemét átsúlyozza.</p></div>
  <div><b>Összekapcsoltsági táblázat</b><i>connectedness table</i><p>A diákon „összekötöttségi tábla”. N × N-es táblázat: az i-edik sor j-edik eleme i hibájának j-től eredő százaléka. Az átló a saját sokkok része, a nem átlós elemek a kapcsolatok. Egy irányított, súlyozott hálózat szomszédsági mátrixa.</p></div>
  <div><b>FROM, TO, NET, TCI</b><i>összesítő mutatók</i><p>FROM: a sor nem átlós összege (mennyit kap az idősor). TO: az oszlop nem átlós összege (mennyit ad). NET = TO − FROM: pozitív a nettó sokkadónál, negatív a nettó sokkfogadónál. TCI: a nem átlós elemek összege osztva N-nel, a rendszer egészének összekapcsoltsága.</p></div>
  <div><b>Páronkénti nettó kapcsolat</b><i>NPDC</i><p>Két idősor között: amennyit j ad i-nek, mínusz amennyit i ad j-nek. A nettó hálózat nyilai ennek az előjelét és nagyságát mutatják.</p></div>
  <div><b>Horizont</b><i>H</i><p>Hány lépésre előre nézzük az előrejelzési hibát. H = 1-nél csak az egyidejű korreláció számít; nagyobb H-nál a késleltetett, „tovagyűrűző” hatások is. Az irodalomban leggyakrabban H = 10.</p></div>
  <div><b>Gördülő ablak</b><i>rolling window</i><p>A modellt egy w hosszú, időben csúszó ablakon becsüljük újra és újra, így az összekapcsoltság időbeli változása követhető (dinamikus elemzés). A statikus elemzés a teljes mintára egyetlen táblázatot ad.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A 2008–2009-es pénzügyi válság megmutatta, hogy egy intézmény kockázata nem érthető meg a kapcsolatai nélkül: a sokkok a pénzügyi rendszer hálózatán terjednek. A válság után sorra születtek a rendszerkockázati mérőszámok. A ΔCoVaR (Adrian és Brunnermeier 2016; a diákon „Tobias and Brunnermeier” szerepel, Tobias Adrian keresztneve keveredett a vezetéknevével) azt méri, mennyit nő a rendszer kockázata, ha egy intézmény bajba kerül. Az MES (Acharya, Engle és Richardson 2012) és az SRISK (Brownlees és Engle 2017) az intézmény várható tőkehiányát becsli egy piaci összeomlás esetén. A TENET (Härdle, Wang és Yu 2016) farokeseményekre épített hálózat.</p>
<p>Két hálózati megközelítés közgazdasági kérdésként fogalmazza meg a kapcsolatokat. Billio, Getmansky, Lo és Pelizzon (2012) Granger-okság alapú hálózatot épített bankok, biztosítók, brókerek és fedezeti alapok hozamaiból (lásd a <a href="#/oko/granger">Granger-okság</a> fejezetet). Francis X. Diebold és Kamil Yilmaz a variancia-dekompozícióból indult ki. Első cikkükben (2009, Economic Journal) a globális részvénypiacok hozam- és volatilitás-átgyűrűzését mérték Cholesky-dekompozícióval. A második (2012, International Journal of Forecasting, „Better to give than to receive”) áttért a sorrendfüggetlen általánosított dekompozícióra (Koop, Pesaran és Potter 1996; Pesaran és Shin 1998), és bevezette az irányított (TO, FROM, NET) mutatókat. A harmadik (2014, Journal of Econometrics) a táblázatot hálózatként értelmezte, és amerikai pénzügyi cégek összekapcsoltságát vizsgálta. Azóta ez a pénzügyi hálózati cikkek leggyakrabban használt módszere; A frekvenciatartománybeli változatot (Baruník és Křehlík 2018: rövid és hosszú távú összekapcsoltság) az órai FEVD.R kód type = "frequency" beállítása tartalmazza.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Összekapcsoltság = az előrejelzési hiba más idősorokból eredő része</strong><p>Ha egy bank hozamának előrejelzési hibáját nagyrészt más bankok sokkjai magyarázzák, a bank erősen kapcsolódik a rendszerhez. A mérés egyetlen VAR-ból és annak hibakovarianciájából jön.</p></div>
  <div class="tile t2"><strong>Az általánosított dekompozíció sorrendfüggetlen, de normálni kell</strong><p>A korrelált sokkok közös részét mindkét irányba elszámolja, ezért a sorokat 100%-ra normáljuk. Ez teszi összevethetővé a táblázatot, és ez okozza az értelmezési nehézségeket is.</p></div>
  <div class="tile t3"><strong>A táblázat egyben hálózat</strong><p>A cellák az élek súlyai, a TO és FROM a csúcsok ki- és befokai, a NET megmondja, ki adja és ki kapja a sokkokat. Gördülő ablakkal a hálózat időbeli változása is követhető.</p></div>
</div>

<h3>A módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Az idősorok stacionáriusak, a VAR stabil.</b> A dekompozíció a VMA-alakra épül, amely csak stabil VAR-nál létezik; nem stacionárius adatnál (árfolyamszintek) az előrejelzési hiba varianciája H-val korlátlanul nő, és a részesedések értelmüket vesztik. Ezért hozamokat, volatilitásokat vagy differenciált sorokat használunk.</p>
<p><b>2. A VAR helyesen specifikált.</b> A késleltetésszám (p) legyen elég nagy ahhoz, hogy a reziduumok ne legyenek autokorreláltak, és a rendszerben legyen benne minden fontos szereplő. Egy kihagyott közös ok (például a piaci index) hamis kapcsolatokat okoz a többi idősor között, ahogy a Granger-hálózatoknál is.</p>
<p><b>3. A sokkok együttesen normálisak (legalábbis lineáris a feltételes várható értékük).</b> Az általánosított impulzusválasz a korrelált sokkokat a feltételes várható értékük szerint mozgatja, ami normális eloszlásnál pontosan a lineáris regresszió. A diák képlete (1) is erre épül: ekkor egy periódusra a j-től eredő rész éppen a korreláció négyzete.</p>
<p><b>4. A paraméterek az elemzett időszakon belül állandók.</b> A statikus táblázat egyetlen B és Σ mátrixot feltételez. Ha a kapcsolatok változnak (válság idején jellemzően erősödnek), a teljes mintás becslés átlagol, ezért gördülő ablakos, dinamikus elemzés kell; az ablakon belül viszont szintén állandónak tekintjük őket.</p>
<p><b>5. A horizont megválasztása tudatos.</b> H = 1 csak az egyidejű kapcsolatokat méri, nagy H a késleltetett, tovagyűrűző hatásokat is. Az eredmény függ H-tól, ezért a választást indokolni kell (szokásos H = 10), és érdemes ellenőrizni, hogy a következtetés stabil-e más H mellett.</p>
<p><b>6. A becslési hiba kezelhető.</b> A táblázat a becsült B és Σ függvénye, így minden eleme becslési hibát hordoz. Sok idősornál és rövid mintánál a hamis kis kereszthatások felfelé torzítják az összekapcsoltságot; ilyenkor regularizált (Lasso-) VAR vagy bootstrap-intervallum segít.</p>
</div>
<div class="deal" data-deal="crisis"></div>
</section>

<section class="sec" id="c-vma">
<h2><span class="num">1</span>A VAR-tól a variancia-dekompozícióig</h2>
<p>Kezdjük két idősorral, ahol minden lépés követhető. A diák 1–5. lépése: VAR(p)-t illesztünk, átírjuk VMA-alakba, felírjuk a H lépéses előrejelzési hibát, kiszámoljuk a varianciáját, és felbontjuk forrás szerint.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. VAR(p)</span>$$y_t = \sum_{l=1}^{p} B_l\,y_{t-l} + \varepsilon_t,\quad \varepsilon_t \sim (0, \Sigma)$$<p>A késleltetett hatások a B_l mátrixokban, az egyidejűek Σ-ban.</p></div>
  <div class="fcard"><span class="flabel">2. VMA (Wold)</span>$$y_t = \sum_{h=0}^{\infty} A_h\,\varepsilon_{t-h}$$<p>A_0 = I, A_h = B_1A_{h−1} + … + B_pA_{h−p}; VAR(1)-nél A_h = B^h.</p></div>
  <div class="fcard"><span class="flabel">3–4. Előrejelzési hiba</span>$$\mathrm{FEV}(H) = \sum_{h=0}^{H-1} A_h \Sigma A_h^{\top}$$<p>A H lépéses hiba a jövőbeli sokkok összege; az átló az egyes idősorok hibavarianciája.</p></div>
</div>
<p>A felbontásnál jön a gond: ha a sokkok korreláltak (Σ nem diagonális), nincs egyértelmű válasz arra, hogy a közös mozgás „kié”. A Cholesky-felbontás a sorrendre bízza, az általánosított felbontás mindkét félnek odaadja. A Diebold–Yilmaz-keret az utóbbit használja, majd soronként normál.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Általánosított (nyers)</span>$$\theta^{g}_{ij}(H) = \frac{\sigma_{jj}^{-1}\sum_{h=0}^{H-1}\big(e_i^{\top} A_h \Sigma e_j\big)^2}{\sum_{h=0}^{H-1} e_i^{\top} A_h \Sigma A_h^{\top} e_i}$$<p>A diák (7) képlete. A sorösszeg általában nagyobb 1-nél.</p></div>
  <div class="fcard"><span class="flabel">Normált</span>$$\tilde\theta_{ij}(H) = \frac{\theta^{g}_{ij}(H)}{\sum_{m}\theta^{g}_{im}(H)}$$<p>A diák (8) képlete; minden sor 100%.</p></div>
</div>
<details class="derive"><summary>Levezetés: miért a korreláció négyzete egy periódusra?</summary>
<p>A diák (1) képlete szerint j hozzájárulása i változékonyságához az a varianciacsökkenés, amelyet j ismerete jelent i előrejelzésében. Együttesen normális, nulla várható értékű Y_i, Y_j esetén a feltételes várható érték lineáris:</p>
$$E(Y_i \mid Y_j) = \frac{\sigma_{ij}}{\sigma_{jj}}\,Y_j, \qquad E\big[Y_i - E(Y_i \mid Y_j)\big]^2 = \sigma_{ii} - \frac{\sigma_{ij}^2}{\sigma_{jj}}$$
<p>Behelyettesítve a hozzájárulás a korreláció négyzete:</p>
$$\theta^{g}_{ij} = \frac{\sigma_{ii} - \big(\sigma_{ii} - \sigma_{ij}^2/\sigma_{jj}\big)}{\sigma_{ii}} = \frac{\sigma_{ij}^2}{\sigma_{ii}\,\sigma_{jj}} = \rho_{ij}^2$$
<p>Ez éppen a (7) képlet H = 1 esetben (A_0 = I). A korreláció szimmetrikus, ezért θ_ij = θ_ji: egy periódusra a kapcsolatok kölcsönösek, nettó irány nélkül. Irányt csak a késleltetett hatások (H &gt; 1) adnak. Több periódusra ugyanez a gondolat a jövőbeli sokkok sorozatára alkalmazva adja a (6), majd a (7) képletet: a j-edik sokk ismerete σ_jj^{−1}(e_iᵀA_hΣe_j)² mértékben csökkenti i hibavarianciáját minden h-ra.</p>
<p>Mivel minden j-re a teljes közös részt beszámítjuk, a sor összege a korrelált esetben meghaladja az 1-et. Két idősornál, H = 1-re: 1 + ρ². Normálva a j-től eredő rész ρ²/(1 + ρ²).</p>
</details>
<div class="viz" id="viz-decomp"></div>
</section>

<section class="sec" id="c-tabla">
<h2><span class="num">2</span>Az összekapcsoltsági táblázat és a hálózat</h2>
<p>A normált részesedésekből álló táblázat a Diebold–Yilmaz-keret központi eredménye. Az idősorhoz tartozó sor és oszlop összegzésével vizsgálható az adott idősor szerepe a rendszerben (nettó sokkterjesztő vagy nettó sokkfogadó), a teljes táblázatból pedig a rendszer egészének összekapcsoltsága.</p>
<div class="deal" data-deal="dy"></div>
<h3>A számítás lépései</h3>
<ol class="steps">
  <li><span class="who">Adat</span><b>A rendszer kiválasztása.</b> N idősor ugyanarra az időszakra: hozamok vagy volatilitások (például napi realizált volatilitás). Ellenőrizzük a stacionaritást.</li>
  <li><span class="who">VAR</span><b>VAR(p) illesztése.</b> A késleltetésszámot információs kritériummal választjuk (lásd az <a href="#/oko/ic">Információs kritériumok</a> fejezetet); megkapjuk a becsült B és Σ mátrixokat.</li>
  <li><span class="who">VMA</span><b>VMA-együtthatók.</b> A_0 = I, A_h = Σ_l B_l A_{h−l}, h = 0, …, H − 1. Az órai IRF.R ezt számolja rekurzívan.</li>
  <li><span class="who">FEV</span><b>Előrejelzési hibavariancia.</b> FEV(H) = Σ A_hΣA_hᵀ; az átló a nevező.</li>
  <li><span class="who">FEVD</span><b>Általánosított dekompozíció.</b> A számlálóban σ_jj^{−1}·Σ(e_iᵀA_hΣe_j)², minden (i, j) párra. Az órai FEVD.R: <code>FEVD(Phi = B, Sigma = Sigma, nfore = 10, type = "time", generalized = TRUE)</code>.</li>
  <li><span class="who">Normálás</span><b>Soronként 100%.</b> θ̃_ij = θ_ij / Σ_m θ_im.</li>
  <li><span class="who">Táblázat</span><b>Összekapcsoltsági táblázat.</b> <code>ConnectednessTable(fevd)</code>: a százalékos táblázat, valamint TO, FROM, NET, TCI és NPDC.</li>
  <li><span class="who">Elemző</span><b>Értelmezés és ábra.</b> Ki a nettó sokkadó, ki a fogadó, mekkora a TCI; a hálózati ábrán a nettó élek irányítottak, a csúcsok mérete TO + FROM.</li>
</ol>
<div class="viz" id="viz-table"></div>
<h3>Az órai példák számai</h3>
<p>A diák és a GY13 kód öt idősoros példája Kock és Callot (2015) együtthatómátrixára épül: minden idősor saját késleltetésének együtthatója 0,4, a harmadik idősor pedig 0,08, 0,07, 0,08 és 0,09 együtthatóval hat a többire. A fenti ábra pontosan visszaadja a diák tábláit:</p>
<table class="t">
<tr><th>Eset</th><th>Beállítás</th><th>TCI</th><th>NET (TS1…TS5)</th></tr>
<tr><td>A eset</td><td>GY13, ρ = 0</td><td>4,20/5 = 0,84%</td><td>−1,04; −0,80; 4,20; −1,04; −1,31</td></tr>
<tr><td>B eset</td><td>GY13, ρ = 0,2</td><td>38,24/5 = 7,65%</td><td>−1,80; −1,25; 6,80; −1,61; −2,15</td></tr>
<tr><td>I. időszak</td><td>0,08 mind, ρ = 0,2</td><td>7,65%</td><td>−1,81; −1,63; 6,87; −1,63; −1,81</td></tr>
<tr><td>II. időszak</td><td>+ TS2 hat, ρ = 0,2</td><td>56,82/5 = 11,36%</td><td>−7,18; 13,63; 6,23; −5,76; −6,92</td></tr>
</table>
<p>Két megjegyzés. A strukturális változás diáján az I. időszak mátrixában minden TS3-együttható 0,08 (ez adja a diákon közölt NET I. értékeket), míg a GY13_2.R kódban az első időszak a 0,08; 0,07; 0,08; 0,09 együtthatókat használja; a két változat a harmadik tizedesjegyben tér el. A B esetben néhány cella (például 90,65 a 90,66 helyett) a kerekítés miatt különbözik az itt számolttól. A diák szövege szerint az A eset teljes összekapcsoltsága „4.2/5 = 0.8%”: ez 0,84% kerekítve.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A eset (ρ = 0)</span><p>A harmadik idősor sokkjai átterjednek a többire, a többiek sokkjai sem a harmadikra, sem egymásra nem hatnak. A táblázat nem átlós része csak a TS3 oszlopban nem nulla.</p></div>
  <div class="fcard"><span class="flabel">B eset (ρ = 0,2)</span><p>A korrelált sokkok miatt mindenki hat mindenkire, és a harmadik idősor is kap a többitől. A TS3 továbbra is a legnagyobb nettó sokkadó, de a TCI kilencszeres.</p></div>
  <div class="fcard"><span class="flabel">II. időszak</span><p>A második idősor hatása megnő az összes többire: TS2 lesz a legnagyobb nettó sokkadó (13,63), és a TCI 11,36%-ra nő. A TS3 nettó értéke is változik, pedig a TS3 kapcsolatai nem változtak.</p></div>
</div>
<details class="derive"><summary>Hogyan rajzolja az órai DY_functions.R a hálózatot?</summary>
<p>A <code>networkplot</code> függvény a páronkénti nettó táblázatból (NPDC) indul: a negatív előjelű elemeket megtartva, a diagonálist nullázva kapja az irányított éleket, majd küszöböléssel elhagyja a gyenge éleket. A csúcs mérete a TO + FROM (mennyire vesz részt a csúcs a sokkok forgalmában), a csúcs körüli kördiagram a TO/(TO + FROM) arány: 0,55 fölött piros (nettó sokkadó), 0,45 alatt zöld (nettó fogadó). Két időszak összehasonlításakor egy harmadik ábra a különbséget mutatja; a csúcs kerete vastagabb, ha az arány 0,2-nél többet változott. A fenti ábra ugyanezt a logikát követi egyszerűbb formában: a nyíl a nettó adótól a nettó fogadóig mutat, a vastagság a nettó érték, a kiemelt keretű csúcsok a nettó sokkadók.</p>
</details>
</section>

<section class="sec" id="c-korlat">
<h2><span class="num">3</span>A Diebold–Yilmaz-keret korlátai, és összevetés a Granger-hálózattal</h2>
<p>A diák szerint a DY-keret fő előnyei: a VAR becslésén és azonosításán túl nincs szükség külön feltételre; a táblázat természetes módon irányított, súlyozott hálózat, nettó kapcsolatokkal; egyszerűen számolható és értelmezhető; aggregált (rendszer-) és idősor-szinten is elemezhető; statikus és dinamikus elemzésre is alkalmas; és H = 10 mellett a tovagyűrűző hatásokat is mutatja. A korlátok viszont lényegesek.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">B és Σ nincs szétválasztva</span><p>A táblázat a késleltetett (lead-lag) és az egyidejű kapcsolatokat együtt méri. Két különböző (B, Σ) mátrixpárhoz ugyanaz a hálózati ábra tartozhat (lásd az ábrát).</p></div>
  <div class="fcard"><span class="flabel">A normálás átsúlyoz</span><p>Ha B vagy Σ egyetlen eleme változik, a normálás miatt a hálózat minden kapcsolata megváltozik. A strukturális törések értelmezése ezért nehezebb.</p></div>
  <div class="fcard"><span class="flabel">Becslési hiba</span><p>Sok idősornál a VAR paramétereinek száma N²p; a becslési zaj felfelé torzítja az összekapcsoltságot (lásd a 4. szakaszt).</p></div>
</div>
<div class="viz" id="viz-same"></div>
<h3>DY-hálózat kontra Granger-hálózat</h3>
<table class="t">
<tr><th></th><th>Diebold–Yilmaz-hálózat</th><th>Granger-okság alapú hálózat</th></tr>
<tr><td>Mit mér?</td><td>Az előrejelzési hiba variancia-részesedéseit: késleltetett és egyidejű kapcsolat együtt</td><td>Csak a késleltetett (lead-lag) kapcsolatot: j múltja javítja-e i előrejelzését</td></tr>
<tr><td>Az élek</td><td>Súlyozottak, nettó irányúak; minden pár között van valamekkora kapcsolat</td><td>Nem súlyozottak (van vagy nincs), lehet oda-vissza él</td></tr>
<tr><td>Horizont</td><td>H = 10 jellemző, a tovagyűrűző hatások is látszanak</td><td>h = 1 a leggyakoribb, az áttételes hatások nem látszanak (Dufour és Renault 1998; Dufour és Taamouti 2010; Hué és társai 2019)</td></tr>
<tr><td>Egyértelműség</td><td>Különböző (B, Σ) pároknak lehet ugyanaz a táblázata</td><td>Nem egyértelmű a gráf és a B kapcsolata: több B-hez ugyanaz a gráf tartozhat</td></tr>
<tr><td>Tipikus becslés</td><td>Teljes VAR (OLS, Lasso-VAR), gördülő ablakkal</td><td>Gyakran kétváltozós VAR-okból (Billio és társai 2012), ami kihagyottváltozó-torzítást okoz</td></tr>
<tr><td>Hol használják még?</td><td>Makro- és pénzügyi átgyűrűzés, rendszerkockázat</td><td>Idegtudomány, genomika (Shojaie és Fox 2022)</td></tr>
</table>
</section>

<section class="sec" id="c-becsles">
<h2><span class="num">4</span>Becslés: OLS-VAR és adaptív Lasso-VAR</h2>
<p>A valódi B és Σ ismeretlen, ezért a táblázatot becsült mátrixokból számoljuk. Az órai GY13_3 feladat egy 200 hosszú szimulált idősorra OLS-sel becsült VAR(1)-ből számolja a táblázatot, és összeveti az elméletivel; a GY13_4 ugyanezt egyenletenként adaptív Lassóval teszi. Öt idősornál a VAR(1) 25 együtthatót becsül; 50 idősornál és 2 késleltetésnél már 5000-et, ahol az OLS használhatatlanná válik, és regularizáció kell (Kock és Callot 2015; Demirer, Diebold, Liu és Yilmaz 2018).</p>
<div class="viz" id="viz-est"></div>
<h3>Hogyan csináljuk R-ben?</h3>
<ol class="steps">
  <li><span class="who">tsDyn</span><b>Szimuláció.</b> <code>tsDyn::VAR.sim(B, n = 200, include = "none", varcov = Sigma)</code> a GY13 B mátrixával és a Toeplitz-kovarianciával.</li>
  <li><span class="who">vars</span><b>OLS-VAR.</b> <code>tsVAR &lt;- vars::VAR(adat, p = 1, type = "none")</code>, majd <code>B_hat &lt;- Bcoef(tsVAR)</code> és <code>Sigma_hat &lt;- cov(resid(tsVAR))</code>.</li>
  <li><span class="who">glmnet</span><b>Adaptív Lasso-VAR.</b> Egyenletenként: <code>cv.glmnet(x, y[, i], alpha = 0)</code> Ridge-becslés, súlyok <code>1/abs(ridge)</code>, majd <code>cv.glmnet(x, y[, i], alpha = 1, penalty.factor = súlyok)</code> és a λ_min-hez tartozó együtthatók; a reziduumokból a becsült Σ.</li>
  <li><span class="who">FEVD</span><b>Táblázatok.</b> Az elméleti és a becsült (B, Σ) párra is <code>FEVD(…, nfore = 10, generalized = TRUE)</code> és <code>ConnectednessTable()</code>.</li>
  <li><span class="who">Elemző</span><b>Összevetés.</b> A <code>networkplot</code> a két hálózatot és a különbségüket rajzolja ki; figyeljük a hamis kis éleket és a TCI torzítását.</li>
</ol>
<p class="note">Megjegyzés az órai kódhoz: a GY13_4 a keresztvalidációt véletlen hajtásokkal végzi, ami idősornál információt szivárogtathat a jövőből; a <a href="#/oko/granger">Granger-okság</a> fejezet Lasso-VAR-ja ezért BIC-kel választ λ-t. A fenti ábra az órai eljárást követi (Ridge-CV súlyok, Lasso-CV λ_min, 10 hajtás).</p>
</section>

<section class="sec" id="c-dinamikus">
<h2><span class="num">5</span>Dinamikus összekapcsoltság és strukturális törés</h2>
<p>A pénzügyi összekapcsoltság nem állandó: válságok idején a korrelációk és az átgyűrűzés jellemzően megugrik. Diebold és Yilmaz ezért gördülő ablakos becslést használ: minden ablakban újra becsülik a VAR-t, és a TCI vagy a NET időbeli alakulását ábrázolják. Az órai GY13_2 feladat két időszak elméleti hálózatát veti össze; az alábbi ábra ugyanezt a törést egy szimulált idősoron, gördülő ablakkal követi.</p>
<div class="viz" id="viz-roll"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Ablakhossz</span><p>Rövid ablak gyorsan reagál a változásra, de a becslés zajos; hosszú ablak sima, de késik, és a törés után még sokáig a régi rendszert is tartalmazza. Napi adatnál gyakori a 200 napos ablak.</p></div>
  <div class="fcard"><span class="flabel">Mit nézzünk?</span><p>A TCI szintjét és ugrásait (rendszerszintű stressz), a NET előjelváltásait (ki válik sokkadóvá), és a páronkénti nettó kapcsolatokat a kiemelt időpontokban.</p></div>
  <div class="fcard"><span class="flabel">Óvatosság</span><p>A normálás miatt egy új erős kapcsolat a többiek részesedését is csökkenti; egy idősor NET-jének változása nem feltétlenül az ő kapcsolatainak változása.</p></div>
</div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Árfolyamszintek a VAR-ban</span><p>Nem stacionárius adatnál a VMA-alak nem létezik, az előrejelzési hiba varianciája H-val elszáll. Hozamokat vagy volatilitásokat használjunk.</p></div>
  <div class="fcard"><span class="flabel">Cholesky-sorrend önkényes választása</span><p>Az eredmény a sorrendtől függ; ha mégis Cholesky-t használunk, több sorrendet kell kipróbálni. Az általánosított dekompozíció ezt kikerüli.</p></div>
  <div class="fcard"><span class="flabel">A nyers általánosított részesedések összegzése</span><p>A nem normált sorok összege 100%-nál több; normálás nélkül a TO, FROM és TCI nem értelmezhető százalékként.</p></div>
  <div class="fcard"><span class="flabel">Egyidejű korreláció mint irány</span><p>A közös sokk szimmetrikus kapcsolatot ad, nettó irány nélkül. Irányról csak a késleltetett hatások és a NET alapján beszélhetünk.</p></div>
  <div class="fcard"><span class="flabel">A kis cellák túlértelmezése</span><p>Becsült táblázatban az 1–2%-os értékek gyakran becslési zajok; OLS-sel a TCI felfelé torzított. Bootstrap-intervallum vagy regularizált becslés segít.</p></div>
  <div class="fcard"><span class="flabel">A NET-változás oksági értelmezése</span><p>A normálás minden részesedést átsúlyoz: egy idősor NET-je akkor is változhat, ha az ő kapcsolatai változatlanok.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorlás</h2>
<div class="quiz">
<details><summary>Mi a Diebold–Yilmaz-keret alapötlete?</summary>
<div class="ans">Egy N idősoros VAR-modell előrejelzési hibájának varianciáját felbontjuk forrás szerint: az i-edik idősor H lépéses hibájának mekkora része ered a j-edik idősor sokkjaiból. Ez a becsült B és Σ mátrixok nemlineáris transzformációja. A részesedésekből összekapcsoltsági táblázat lesz, amelynek sor- és oszlopösszegei megmutatják az egyes idősorok szerepét (nettó sokkadó vagy fogadó), a nem átlós elemek átlaga pedig a rendszer teljes összekapcsoltságát.</div></details>
<details><summary>Sorold fel a DY-eljárás lépéseit!</summary>
<div class="ans">1. VAR(p) illesztése. 2. VMA- (Wold-) reprezentáció: A_h mátrixok. 3. A H lépéses előrejelzési hiba felírása: ζ_t(H) = Σ A_hε_{t+H−h}. 4. Az előrejelzési hibavariancia: FEV(H) = Σ A_hΣA_hᵀ. 5. (Általánosított) variancia-dekompozíció. 6. Soronkénti normálás. 7. Összekapcsoltsági táblázat. 8. TO, FROM, NET (és TCI) idősoronként.</div></details>
<details><summary>Miért általánosított és nem Cholesky-dekompozíciót használ a DY-keret?</summary>
<div class="ans">A Cholesky-dekompozíció a korrelált sokkok közös részét a sorrendben elsőnek adja, így az eredmény a változók sorrendjétől függ, és N idősornak N! sorrendje van. Az általánosított dekompozíció (Pesaran és Shin 1998) sorrendfüggetlen: minden sokkot úgy kezel, mintha első volna. Ára, hogy a sorösszeg nem 1, ezért normálni kell.</div></details>
<details><summary>Mennyi a j-től eredő rész egy periódusra (H = 1), és miért?</summary>
<div class="ans">Együttesen normális sokkoknál a korreláció négyzete: θ_ij = (σ_ii − E[Y_i − E(Y_i | Y_j)]²)/σ_ii = σ_ij²/(σ_iiσ_jj) = ρ_ij². Ez szimmetrikus, ezért H = 1-nél nincs nettó irány. Két idősornál a normált rész ρ²/(1 + ρ²).</div></details>
<details><summary>Hogyan számoljuk a TO, FROM, NET és TCI mutatókat?</summary>
<div class="ans">FROM_i: az i-edik sor nem átlós elemeinek összege (mennyit kap). TO_j: a j-edik oszlop nem átlós elemeinek összege (mennyit ad). NET_i = TO_i − FROM_i. TCI = a nem átlós elemek összege / N. Az órai A esetben TCI = 4,20/5 = 0,84%, a B esetben 38,24/5 = 7,65%.</div></details>
<details><summary>Értelmezd az órai A és B esetet!</summary>
<div class="ans">Mindkettőben a harmadik idősor késleltetetten hat a többire. Az A esetben a sokkok korrelálatlanok: csak TS3 ad, a többiek csak kapnak tőle, egymásra nem hatnak, és TS3 sem kap senkitől (TCI 0,84%). A B esetben a sokkok korreláltak (Toeplitz, ρ = 0,2): mindenki hat mindenkire, TS3 is kap, de továbbra is ő a legnagyobb nettó sokkadó (NET 6,80); a TCI 7,65%.</div></details>
<details><summary>Mik a DY-keret korlátai?</summary>
<div class="ans">A B (késleltetett) és a Σ (egyidejű) hatás nincs szétválasztva, ezért két különböző (B, Σ) párhoz ugyanaz a hálózat tartozhat. A normálás miatt egy elem változása minden kapcsolatot átsúlyoz, így a strukturális törések nehezebben értelmezhetők. Emellett a becslési hiba (sok paraméter) felfelé torzítja az összekapcsoltságot.</div></details>
<details><summary>Hasonlítsd össze a DY- és a Granger-hálózatot!</summary>
<div class="ans">A Granger-hálózat csak a lead-lag kapcsolatot méri, élei nem súlyozottak és lehetnek oda-vissza irányúak; jellemzően h = 1, így az áttételes hatások nem látszanak, és gyakran kétváltozós VAR-okból becsülik (kihagyottváltozó-torzítás). A DY-hálózat súlyozott, nettó irányú, H = 10-zel a tovagyűrűző hatásokat is mutatja, de az egyidejű és a késleltetett kapcsolatot összemossa.</div></details>
<details><summary>Miért torzított felfelé a becsült TCI, és mit tehetünk ellene?</summary>
<div class="ans">OLS-sel a valóban nulla kereszthatások is kis, nem nulla becslést kapnak, és ezek mind a nem átlós cellákba kerülnek. A torzítás nő az idősorok számával és csökken a mintahosszal. Ellene: regularizált VAR (adaptív Lasso, ahogy a GY13_4 kódban), hosszabb minta, vagy bootstrap-intervallum a táblázat elemeire.</div></details>
<details><summary>Mit mutat a gördülő ablakos elemzés egy strukturális törésnél?</summary>
<div class="ans">A becsült TCI és NET nem ugrik, hanem fokozatosan, nagyjából egy ablakhossz alatt áll át az új szintre, mert az ablakban régi és új adatok keverednek. Rövid ablak gyorsabb, de zajosabb. Az órai II. időszak példájában TS2 nettó sokkadóvá válik, és a normálás miatt TS3 NET-je is változik, bár a kapcsolatai nem.</div></details>
</div>
</section>
`;

  KT.topics['oko/dy'] = {
    glossary: {
      defs: {
        tth: ['θ̃ᵢⱼ(H) (normált részesedés)', 'Az i-edik idősor H lépéses előrejelzési hibavarianciájának a j-edik idősor sokkjaiból eredő, soronként 100%-ra normált része: az összekapcsoltsági táblázat (i, j) cellája.'],
        th: ['θᵢⱼ(H) (nyers részesedés)', 'Az általánosított (Pesaran–Shin) vagy Cholesky-dekompozícióból kapott részesedés normálás előtt; az általánosított változat sorösszege 1-nél nagyobb lehet.'],
        A: ['A_h (VMA-együttható)', 'A Wold-reprezentáció együtthatómátrixa: az (i, j) elem megmutatja, mennyivel mozdul az i-edik idősor h periódussal a j-edik sokk után. A_0 = I, VAR(1)-nél A_h = Bʰ.'],
        B: ['B (VAR-együtthatómátrix)', 'A késleltetett (lead-lag) kapcsolatok mátrixa: B_ij az j-edik idősor előző értékének hatása az i-edikre.'],
        b: ['b₁₂, b₂₁ (kereszthatás)', 'A kétváltozós példában az egyik idősor előző értékének hatása a másikra.'],
        Sigma: ['Σ (sokkok kovarianciamátrixa)', 'Az egyidejű együttmozgást leíró mátrix; a példákban Toeplitz-szerkezetű, Σᵢⱼ = ρ^|i−j|.'],
        sig: ['σⱼⱼ (sokk varianciája)', 'Σ átlós eleme: a j-edik sokk varianciája; az általánosított impulzusválasz egy szórásnyi sokkot ad, ezért ezzel normál.'],
        eps: ['ε (sokk, innováció)', 'A VAR előre nem jelezhető hibatagja; várható értéke 0, kovarianciamátrixa Σ.'],
        zeta: ['ζ_t(H) (előrejelzési hiba)', 'A H lépéses előrejelzés hibája: a következő H periódus sokkjainak A_h-val súlyozott összege.'],
        fev: ['FEV(H) (előrejelzési hibavariancia)', 'Σ A_hΣA_hᵀ, h = 0…H−1; az átló az egyes idősorok előrejelzési hibájának varianciája.'],
        tci: ['TCI (teljes összekapcsoltsági index)', 'A táblázat nem átlós elemeinek összege osztva az idősorok számával: az átlagos idősor hibájának hány százaléka ered máshonnan.'],
        dir: ['TO, FROM, NET', 'FROM: a sor nem átlós összege (mennyit kap az idősor); TO: az oszlop nem átlós összege (mennyit ad); NET = TO − FROM.'],
        npdc: ['NPDC (páronkénti nettó kapcsolat)', 'θ̃ᵢⱼ − θ̃ⱼᵢ: a j-től i-hez és az i-től j-hez menő részesedés különbsége; a nettó hálózat élei.'],
        rho: ['ρ (korreláció)', 'A sokkok egyidejű korrelációja; a Toeplitz-példában a szomszédos idősoroké.'],
        e: ['eᵢ (egységvektor)', 'Az i-edik koordinátát kiválasztó vektor: eᵢᵀM az M mátrix i-edik sora.'],
        H: ['H (horizont)', 'Hány lépésre előre vizsgáljuk az előrejelzési hibát; a DY-irodalomban jellemzően 10.'],
        N: ['N (idősorok száma)', 'A rendszert alkotó idősorok száma; az órai példákban 5.'],
        y: ['y (idősorvektor)', 'A rendszer idősorainak vektora (hozamok, volatilitások) a t időpontban.'],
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
        ['összekapcsoltság', 'Összekapcsoltság (connectedness)', 'Diebold és Yilmaz mérőszáma: az idősorok előrejelzési hibavarianciájának más idősorok sokkjaiból eredő része.'],
        ['összekötöttségi', 'Összekötöttségi táblázat', 'A diák elnevezése az összekapcsoltsági táblázatra (connectedness table).'],
        ['variancia-dekompozíció', 'Előrejelzési hiba variancia-dekompozíció (FEVD)', 'Az előrejelzési hiba varianciájának felbontása aszerint, melyik idősor sokkjaiból ered.'],
        ['impulzusválasz', 'Impulzusválasz-függvény', 'Egy idősor időbeli reakciója egy másik idősor sokkjára; a VMA-együtthatókból számolható.'],
        ['Wold', 'Wold-reprezentáció', 'Egy stacionárius folyamat felírása a múltbeli sokkok (végtelen) súlyozott összegeként; VAR-nál a VMA-alak.'],
        ['Cholesky', 'Cholesky-azonosítás', 'A korrelált sokkok ortogonalizálása alsóháromszög-mátrixszal; az eredmény a változók sorrendjétől függ.'],
        ['általánosított', 'Általánosított impulzusválasz és dekompozíció', 'Koop, Pesaran és Potter (1996), Pesaran és Shin (1998): sorrendfüggetlen, a korrelált sokkokat a feltételes várható értékük szerint együtt mozgatja.'],
        ['sokkadó', 'Nettó sokkadó (transmitter)', 'Olyan idősor, amely többet ad a többieknek, mint amennyit kap tőlük: NET > 0.'],
        ['sokkfogadó', 'Nettó sokkfogadó (receiver)', 'Olyan idősor, amely többet kap a többiektől, mint amennyit ad: NET < 0.'],
        ['gördülő ablak', 'Gördülő ablak', 'A modellt egy időben csúszó, rögzített hosszú ablakon becsüljük újra, így a mutatók időbeli alakulása követhető.'],
        ['Toeplitz', 'Toeplitz-mátrix', 'Olyan mátrix, amelynek elemei csak az |i − j| távolságtól függnek; itt Σᵢⱼ = ρ^|i−j|.'],
        ['stacionári', 'Stacionaritás', 'Az idősor eloszlása (legalább a várható érték és az autokovarianciák) időben állandó; a VAR-elemzés feltétele.'],
        ['rendszerkockázat', 'Rendszerkockázat', 'Annak kockázata, hogy egy intézmény vagy piac bajai a pénzügyi rendszer egészére átterjednek.'],
        ['CoVaR', 'ΔCoVaR', 'Adrian és Brunnermeier (2016): a rendszer VaR-jának növekedése, ha egy intézmény stresszhelyzetbe kerül.'],
        ['SRISK', 'SRISK', 'Brownlees és Engle (2017): egy intézmény várható tőkehiánya egy súlyos piaci visszaesés esetén.'],
        ['Granger-hálózat', 'Granger-hálózat', 'Billio és társai (2012): él j-ből i-be, ha j Granger-okozza i-t; csak a késleltetett kapcsolatot méri.'],
        ['strukturális törés', 'Strukturális törés', 'A modell paramétereinek hirtelen változása egy időpontban.'],
        ['Lasso-VAR', 'Lasso-VAR', 'Egyenletenként Lassóval (vagy adaptív Lassóval) becsült VAR; sok idősornál is működik, a nulla kapcsolatokat kinullázza.'],
        ['előrejelzési hiba', 'Előrejelzési hiba', 'A tényleges és az előrejelzett érték különbsége; H lépésre a következő H periódus sokkjaiból áll.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizDecomp(c.querySelector('#viz-decomp')); vizTable(c.querySelector('#viz-table')); vizSame(c.querySelector('#viz-same'));
      vizEst(c.querySelector('#viz-est')); vizRoll(c.querySelector('#viz-roll'));
      wireJumps(c);
    },
  };
})();
