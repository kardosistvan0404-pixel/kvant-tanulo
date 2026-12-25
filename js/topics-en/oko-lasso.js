/* English version of js/topics/oko-lasso.js. Same sections, ids and calculations as the Hungarian original. */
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

  const DEALS = {
    pds: { w: 940, h: 320, aria: 'The causal map of post-double-selection', minScale: 0.6,
      nodes: { X: party(470, 60, 'Confounderek', 'x₁…x₅: strongly on d, weakly on y', 'bank', 260), D: party(170, 250, 'Treatment d', 'for example taking out a loan, training', 'me', 200),
        Y: party(770, 250, 'Outcome y', 'for example income, return', 'cp', 200), XD: party(110, 60, 'x affecting only d', 'x₁₁…x₁₅', 'mkt', 180), XY: party(830, 60, 'x affecting only y', 'x₆…x₁₀', 'mkt', 180) },
      edges: [{ from: 'X', to: 'D', label: 'δ: strong', color: 'c4' }, { from: 'X', to: 'Y', label: 'β: weak', color: 'c4', dash: '5 4' }, { from: 'D', to: 'Y', label: 'θ: the effect sought', color: 'c1' },
        { from: 'XD', to: 'D', label: 'the lasso for d finds them', color: 'c2', at: 0.45 }, { from: 'XY', to: 'Y', label: 'the lasso for y finds them', color: 'c2', at: 0.45 }],
      caption: 'The causal map on which the naive single selection fails. The direct effect of the confounders on y (dashed arrow) is small, so the lasso run for y often leaves them out; their effect on d, however, is large, so leaving them out strongly biases the estimate of θ. Post-double-selection runs a lasso for d too, which finds exactly these variables.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Econometrics · Chapter 5</p>
  <h1>Regularisation: ridge, lasso, elastic net and adaptive lasso</h1>
  <p class="hero-lead">If there are many possible explanatory variables and few observations, the method of least squares is too flexible: it learns the noise too, and predicts badly. Regularisation disciplines the estimate with a penalty term. The ridge shrinks every coefficient, the lasso sets the small coefficients exactly to zero, that is, it also selects variables, and the adaptive lasso uses weights such that on a large sample it finds the true model. At the end of the chapter we also look at how a valid confidence interval can be given for a treatment effect after the selection of the lasso.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\hat\beta^{\text{lasso}} = \arg\min_{\beta}\ \sum_{i=1}^{n}\big(y_i - \beta_0 - x_i^{\top}\beta\big)^2 + \lambda\sum_{j=1}^{p}|\beta_j|} \qquad \htmlClass{c-prem}{\hat w_j = \frac{1}{|\hat\beta_j|^{\gamma}}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the lasso: the sum of squared errors plus λ times the sum of the absolute values of the coefficients</span><span><i class="c-prem-bg"></i>the weight of the adaptive lasso: a coefficient that is small according to the initial estimate gets a large penalty</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-elorejelzes"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 C 30 20, 70 14, 112 10" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/><path d="M8 50 C 30 30, 50 26, 66 30 S 100 50, 112 56" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>1. Overfitting</b><span>bias and variance</span></a></li>
    <li><a href="#c-bunt"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 8 L92 32 L60 56 L28 32 Z" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><circle cx="60" cy="32" r="22" fill="none" stroke="currentColor" opacity=".5" stroke-width="2"/></svg><b>2. Penalised regression</b><span>ridge, lasso, elastic net</span></a></li>
    <li><a href="#c-cv"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="22" width="18" height="20" fill="var(--hero-accent)"/><rect x="30" y="22" width="18" height="20" fill="currentColor" opacity=".45"/><rect x="52" y="22" width="18" height="20" fill="currentColor" opacity=".45"/><rect x="74" y="22" width="18" height="20" fill="currentColor" opacity=".45"/><rect x="96" y="22" width="18" height="20" fill="currentColor" opacity=".45"/></svg><b>3. Cross-validation</b><span>the choice of λ</span></a></li>
    <li><a href="#c-adaptiv"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 H40 L110 8" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 54 L110 8" stroke="currentColor" stroke-dasharray="4 4" opacity=".5"/></svg><b>4. Adaptive lasso</b><span>oracle property</span></a></li>
    <li><a href="#c-pds"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="12" r="8" fill="currentColor" opacity=".5"/><circle cx="22" cy="52" r="8" fill="var(--hero-accent)"/><circle cx="98" cy="52" r="8" fill="currentColor" opacity=".5"/><path d="M54 18 L28 46 M66 18 L92 46 M30 52 H90" stroke="currentColor" stroke-width="2" opacity=".7"/></svg><b>5. Inference</b><span>post-double-selection</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-elorejelzes">Overfitting</a><a href="#c-bunt">Ridge, lasso</a><a href="#c-cv">Cross-validation</a><a href="#c-korrelalt">Correlated variables</a><a href="#c-adaptiv">Adaptive lasso</a><a href="#c-pds">Post-double-selection</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The geometry of the lasso and the ridge (diamond and circle) and a portfolio application (sparse index tracking) are shown in the <a href="#/aring/lasso">lasso chapter of Price Fluctuations</a>; AIC and BIC are in detail in the <a href="#/oko/ic">Information criteria</a> chapter, and the use of the lasso for time series in the <a href="#/oko/granger">Granger causality</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Prediction versus explanation</b><i>prediction vs. inference</i><p>In prediction the aim is to hit the y-value of a new observation as accurately as possible; it does not matter “why” a variable is in the model. In explanation (inference) we are interested in the size and the uncertainty of a particular coefficient. Regularisation is primarily a tool of prediction; at the end of the chapter we will see how it can be used for inference too.</p></div>
  <div><b>Training, validation and test sample</b><i>estimate, choose, evaluate</i><p>We estimate the model on the training sample, choose among the models (or hyperparameters) on the validation sample, and measure the performance of the chosen model on the test sample once, at the end. The split used in class is for example 64/16/20%. If we choose and evaluate on the same data, we underestimate the error.</p></div>
  <div><b>Overfitting</b><i>learning the noise</i><p>The model learns the random noise of the training sample too: there its error is very small, but on new data it is large. It occurs if the model is too flexible compared with the number of observations, for example with many variables and few observations.</p></div>
  <div><b>Bias and variance</b><i>bias–variance trade-off</i><p>The expected prediction error of an estimated model consists of three parts: the square of the bias (how much it errs on average), the variance (how much it jumps from sample to sample) and the variance of the noise, which nothing can decrease. With a simpler model the bias is larger but the variance is smaller; the good model minimises the sum of the two.</p></div>
  <div><b>Regularisation</b><i>penalised estimation</i><p>We add a penalty term to the sum of squared errors, which makes large coefficients expensive. With this we deliberately bias the estimate towards zero, and in exchange the variance decreases much more, so the prediction error becomes smaller overall.</p></div>
  <div><b>Hyperparameter</b><i>λ, α, γ</i><p>A setting of the model which is not estimated by least squares but has to be chosen by us, typically with cross-validation. λ is the strength of the penalty: λ = 0 is plain OLS, and with a large λ every coefficient is close to zero.</p></div>
  <div><b>L1 and L2 norm</b><i>|β| and β²</i><p>The L1 norm is the sum of the absolute values $\sum_j|\beta_j|$ (lasso), the square of the L2 norm is the sum of squares $\sum_j\beta_j^2$ (ridge). The L1 penalty has a “peak” at zero, so a coefficient can stop there; the L2 is smooth, so it only shrinks.</p></div>
  <div><b>Selection versus shrinkage</b><i>throw out or pull towards zero</i><p>Shrinkage pulls the coefficients towards zero but keeps them in (ridge). Selection sets certain coefficients exactly to zero, that is, it throws the variable out (lasso, best subset). One of the key questions of the lecture slides is precisely this difference.</p></div>
  <div><b>Sparsity</b><i>few variables matter</i><p>The assumption that of the many possible explanatory variables only a few have a non-zero coefficient. The lasso works well if reality is sparse, or can at least be approximated well with few variables.</p></div>
  <div><b>Standardisation</b><i>mean 0, standard deviation 1</i><p>The penalty punishes the size of the coefficients, but the size of the coefficient depends on the unit of measurement of the variable (whether we measure in forints or in thousands of forints). So we standardise the variables before the estimation; the glmnet package does this by default, and gives back the coefficients on the original scale.</p></div>
  <div><b>Cross-validation</b><i>K-fold cross-validation</i><p>We divide the sample into K parts, use every part once as a validation sample, and fit on the others. The average of the K validation errors is the estimate of the prediction error of the model. In this way we use the whole sample, and the estimate is less noisy than with a single split.</p></div>
  <div><b>Oracle property</b><i>Fan and Li, 2001</i><p>A selection estimator is an “oracle” if on a large sample (1) it selects the truly non-zero variables, with probability tending to 1, and (2) it estimates their coefficients as accurately as if we had known in advance which the true model is. The lasso is in general not like this, the adaptive lasso is.</p></div>
  <div><b>The two scales of λ</b><i>course versus glmnet</i><p>On the slides the penalised objective function is the sum of squared errors plus $\lambda\sum_j|\beta_j|$. The glmnet package (and our charts) use 1/(2n) times the sum of squared errors, so the λ there is 1/(2n) times the λ of the slides. On the two scales the same model belongs to different λ numbers; so a λ value always has to be given together with its scale.</p></div>
</div>

<h3>A little history</h3>
<p>The idea is older in mathematics than in statistics: Andrey Tikhonov introduced the quadratic penalty in 1943 for the stable solution of ill-conditioned systems of equations. Arthur Hoerl and Robert Kennard brought it over to regression in 1970 under the name “ridge regression”, for the case when the explanatory variables are strongly correlated and the OLS estimate is extremely unstable. In 1995 Leo Breiman already shrank and selected at the same time with the “nonnegative garrote” method. Robert Tibshirani published the lasso (Least Absolute Shrinkage and Selection Operator) in 1996, which formulated the same as a convex problem that is easy to compute.</p>
<p>The lasso became usable on a mass scale in the 2000s: Efron, Hastie, Johnstone and Tibshirani were able to compute the whole regularisation path with the LARS algorithm in 2004, and Friedman, Hastie and Tibshirani made it lightning-fast with coordinatewise optimisation (glmnet) in 2010. Hui Zou and Trevor Hastie introduced the elastic net for the problem of correlated variables in 2005, Zou the adaptive lasso in 2006, and in the same year Zhao and Yu gave exactly when the lasso selects correctly. In economics the 2014 post-double-selection method of Belloni, Chernozhukov and Hansen made it possible to draw valid conclusions about a treatment effect even with many possible control variables. In finance the lasso is today a basic tool of factor selection, return prediction and high-dimensional Granger causality (for example Wilms, Gelper and Croux 2016, one of the papers of the course).</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A little bias saves a lot of variance</strong><p>OLS is unbiased, but with many variables it is very noisy. The penalty pulls the estimate towards zero: it errs a little on average, but it is much more stable, and predicts better on new data.</p></div>
  <div class="tile t2"><strong>The absolute value penalty selects</strong><p>The penalty of the lasso is not smooth at zero, so the small coefficients become exactly zero. A single estimation shrinks and decides which variable should stay in the model at the same time.</p></div>
  <div class="tile t3"><strong>Prediction and inference are different tasks</strong><p>The cross-validated lasso is a good predictor, but its coefficients are biased, and after the selection the usual confidence interval is invalid. For inference a separate procedure is needed, for example post-double-selection.</p></div>
</div>

<h3>The assumptions of the method, and why they are needed</h3>
<div class="assume">
<p><b>1. The model is linear in the parameters, and the error is independent of the explanatory variables.</b> Penalised regression looks for the linear approximation of the conditional expected value just as OLS does. It can handle nonlinearity only if we ourselves add transformed variables (squares, interactions), and this makes the number of variables grow quickly, which is precisely what makes regularisation necessary.</p>
<p><b>2. The true model is sparse, or can be approximated well with few variables.</b> The selection power of the lasso depends on only a few coefficients being large. If every variable has a small effect (dense model), the lasso throws out variables arbitrarily, and the ridge typically predicts better.</p>
<p><b>3. The variables are on a comparable scale.</b> The penalty applies the same λ to every coefficient, so without standardisation the coefficient of variables with a small unit of measurement (large numerical values) is small and hardly penalised, and that of the others too much. Standardisation is the condition of the penalty being “fair”.</p>
<p><b>4. The observations are independent (or the cross-validation respects the dependence).</b> The random split of K-fold cross-validation assumes that the validation points are independent of the training ones. For time series this is not true: there validation that keeps the time order, with blocks or a rolling window, is needed, otherwise the information of the future leaks into the estimation of the past.</p>
<p><b>5. For correct selection the irrelevant variables must not be too strongly correlated with the relevant ones.</b> This is the irrepresentable condition. If it is violated, the lasso does not find the true model with certainty with any λ, however large the sample. The adaptive lasso does not require this condition, so it is more reliable for selection.</p>
<p><b>6. The true non-zero coefficients are not too small (beta-min condition).</b> No method can reliably distinguish from zero a coefficient that is very small compared with the level of the noise and the penalty. So a selection result always has to be read like this: “the selected variables have a large enough effect”, and not: “the effect of the variables left out is zero”.</p>
</div>
</section>

<section class="sec" id="c-elorejelzes">
<h2><span class="num">1</span>Prediction, overfitting, bias and variance</h2>
<p>The problem from class: the data generating process is $y = 1\cdot x_1 + 0.2\,x_2 + 0.2\,x_3 + \varepsilon$, the standard deviation of the noise is 0.75, we have 32 observations, and we observe eight variables ($x_1, \dots, x_8$), but do not know which of them matters. The task: let us predict for 8 new observations. Three kinds of approach offer themselves, and the chapter goes through all three.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Direct: validation sample</span><p>We split the 32 points into two parts (26 training, 6 validation). On the training part we fit models of different complexity, on the validation part we measure the prediction error (RMSE), and choose the model with the smallest error. It is simple, but on the basis of 6 points the choice is very noisy.</p></div>
  <div class="fcard"><span class="flabel">Indirect: information criterion</span>$$\text{AIC} = 2k - 2\ln L, \qquad \text{BIC} = k\ln n - 2\ln L$$<p>We fit on all 32 points, and penalise the fit of the model with the number of parameters. The penalty of BIC is larger, so it chooses a smaller model. In detail: <a href="#/oko/ic">Information criteria</a>.</p></div>
  <div class="fcard"><span class="flabel">Regularisation: lasso</span><p>We fit lasso models with different λ on all 32 points, and choose the best with cross-validation. There is no need to try all $2^8 = 256$ combinations of variables: the penalty itself decides on the variables.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The decomposition of the expected prediction error</span>$$E\big(y_0 - \hat f(x_0)\big)^2 = \big(E\hat f(x_0) - f(x_0)\big)^2 + \mathrm{Var}\,\hat f(x_0) + \sigma^2$$<p>The square of the bias plus the variance plus the unavoidable noise. The error measured on the training sample underestimates this, because the model “predicts” its own noise too.</p></div>
  <div class="fcard"><span class="flabel">Why do we not try every model?</span>$$\#\text{models} = 2^p, \qquad p = 40 \ \Rightarrow\ \approx 1.1\cdot 10^{12}$$<p>Choosing the best subset is an NP-hard problem: the number of possible models grows exponentially with the number of variables. So in high dimension a method is needed that selects with a single convex optimisation.</p></div>
</div>
<div class="viz" id="viz-poly"></div>
</section>

<section class="sec" id="c-bunt">
<h2><span class="num">2</span>Penalised regression: ridge, lasso, elastic net</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">OLS</span>$$\hat\beta^{\text{OLS}} = \arg\min_{\beta}\sum_{i=1}^{n}\Big(y_i - \beta_0 - \sum_{j=1}^{p}\beta_j x_{ij}\Big)^2$$<p>Unbiased, but if p is close to n its variance is large; if p &gt; n it is not even unique.</p></div>
  <div class="fcard"><span class="flabel">Ridge (L2 regularisation)</span>$$\hat\beta^{\text{ridge}} = \arg\min_{\beta}\ \text{RSS}(\beta) + \lambda\sum_{j=1}^{p}\beta_j^2$$<p>Closed-form solution: $\hat\beta^{\text{ridge}} = (X^{\top}X + \lambda I)^{-1}X^{\top}y$. It shrinks every coefficient and sets none to zero.</p></div>
  <div class="fcard"><span class="flabel">Lasso (L1 regularisation)</span>$$\hat\beta^{\text{lasso}} = \arg\min_{\beta}\ \text{RSS}(\beta) + \lambda\sum_{j=1}^{p}|\beta_j|$$<p>It has no closed form (except in the orthonormal case), but it is convex, so it can be solved quickly. With a large enough λ certain coefficients are exactly zero: it selects.</p></div>
  <div class="fcard"><span class="flabel">Elastic net</span>$$\text{RSS}(\beta) + \lambda_1\sum_{j}\beta_j^2 + \lambda_2\sum_{j}|\beta_j|$$<p>A mixture of the two penalties. The glmnet writes it with one λ and a mixing proportion α: $\lambda\big[\tfrac{1 - \alpha}{2}\sum_j\beta_j^2 + \alpha\sum_j|\beta_j|\big]$; α = 1 is the lasso, α = 0 the ridge.</p></div>
</div>
<details class="derive"><summary>Derivation: the closed form of the ridge and the soft thresholding of the lasso</summary>
<p><b>Ridge.</b> The objective function in matrix form is $(y - X\beta)^{\top}(y - X\beta) + \lambda\beta^{\top}\beta$ (on centred data, without an intercept). Differentiating with respect to β and setting it equal to zero:</p>
$$-2X^{\top}(y - X\beta) + 2\lambda\beta = 0 \ \Rightarrow\ (X^{\top}X + \lambda I)\beta = X^{\top}y \ \Rightarrow\ \hat\beta^{\text{ridge}} = (X^{\top}X + \lambda I)^{-1}X^{\top}y.$$
<p>The matrix $X^{\top}X + \lambda I$ can always be inverted for λ &gt; 0, even if p &gt; n or the variables are perfectly correlated: this is how Hoerl and Kennard solved the problem of multicollinearity. If $X^{\top}X = I$, the solution is $b/(1 + \lambda)$, where b is the OLS estimate.</p>
<p><b>Lasso, orthonormal case.</b> If $X^{\top}X = I$, the objective function splits by coefficient: $(b_j - \beta_j)^2 + \lambda|\beta_j|$. If $\beta_j \gt 0$, the derivative is $-2(b_j - \beta_j) + \lambda = 0$, so $\beta_j = b_j - \lambda/2$, which is positive only if $b_j \gt \lambda/2$. On the negative side symmetrically. At zero the function cannot be differentiated; for $|b_j| \le \lambda/2$ the subgradient condition gives zero as the optimum. In summary, the soft thresholding:</p>
$$\hat\beta_j^{\text{lasso}} = \mathrm{sign}(b_j)\Big(|b_j| - \frac{\lambda}{2}\Big)_{+}.$$
<p><b>General case: coordinatewise optimisation.</b> If we fix the other coefficients, for a single $\beta_j$ we get the same one-variable problem, where the covariance of variable j and the partial residual (y reduced by the effect of the other variables) takes the place of $b_j$. The glmnet repeats this round and round until the solution does not change; going through the λ grid from the top down it always starts from the previous solution, so the whole path can be computed in seconds.</p>
</details>
<p>The chart shows how the particular methods transform the OLS estimate of a single coefficient if the variables are orthonormal. The ridge shrinks proportionally, the lasso shifts and stops at zero, the best subset (L0) either keeps or throws out, and the adaptive lasso penalises small coefficients strongly and large ones hardly at all.</p>
<div class="viz" id="viz-thresh"></div>
</section>

<section class="sec" id="c-cv">
<h2><span class="num">3</span>The regularisation path and cross-validation</h2>
<p>We cannot tell λ from theory, so we compute all solutions on a grid (glmnet by default at 100 values, we at 60), this is the regularisation path, and choose with cross-validation. The steps of the lecture slides:</p>
<ol class="steps">
  <li><span class="who">Step 1</span><b>Split.</b> We divide the data set randomly into K parts (folds); typically K = 5 or 10.</li>
  <li><span class="who">Step 2</span><b>Fitting on K − 1 parts.</b> We choose one part, fit lasso models with different λ hyperparameters using the data of the remaining K − 1 parts together, and then predict with these for the chosen part.</li>
  <li><span class="who">Step 3</span><b>Calculating the error.</b> We calculate the mean squared error (MSE) of the prediction for every λ.</li>
  <li><span class="who">Step 4</span><b>Repetition.</b> We carry out the second and the third step for all K parts, so every observation will be a validation point exactly once.</li>
  <li><span class="who">Step 5</span><b>Averaging.</b> For every λ we average the MSE of the K parts; this is the CV error, and its standard error comes from their standard deviation.</li>
  <li><span class="who">Step 6</span><b>Choice.</b> We choose the λ for which the averaged MSE is the smallest (λ_min), or for a simpler model the largest λ for which the CV error is still within the minimum plus one standard error (λ_1se). Finally we fit on the whole sample with the chosen λ.</li>
</ol>
<div class="fgrid">
  <div class="fcard"><span class="flabel">CV error</span>$$\text{CV}(\lambda) = \frac{1}{K}\sum_{k=1}^{K}\frac{1}{n_k}\sum_{i \in \text{fold}_k}\big(y_i - \hat f^{(-k)}_{\lambda}(x_i)\big)^2$$<p>$\hat f^{(-k)}_{\lambda}$ is the model estimated without part k, with penalty λ.</p></div>
  <div class="fcard"><span class="flabel">One standard error rule</span>$$\lambda_{1se} = \max\{\lambda : \text{CV}(\lambda) \le \text{CV}(\lambda_{\min}) + \text{SE}(\lambda_{\min})\}$$<p>The CV curve is flat and noisy around the minimum; λ_1se gives an equally good prediction in the statistical sense, but with fewer variables.</p></div>
  <div class="fcard"><span class="flabel">Mekkora legyen K?</span><p>With a small K (for example 3) the training parts are much smaller than the whole sample, so the CV error is biased upwards. A large K (up to n, leave-one-out) is less biased, but the estimates are strongly correlated, and the computation is more expensive. 5 or 10 is a good compromise; the Gy8_5 code compares 3, 5 and 10 folds.</p></div>
</div>
<div class="viz" id="viz-path"></div>
<p>It cannot be decided on the basis of a single sample which method is better: the following simulation solves the same task on 100 independent samples, and compares OLS, the best subset (with validation, AIC, BIC), the lasso, the ridge and the adaptive lasso, both from the point of view of prediction and of variable selection.</p>
<div class="viz" id="viz-cmp"></div>
<h3>How do we fit a lasso model in practice?</h3>
<ol class="steps">
  <li><span class="who">Analyst</span><b>Data preparation.</b> Putting together the list of possible explanatory variables (transformations, interactions, lags), handling missing data. We put the test sample aside at this point, and do not touch it until the end.</li>
  <li><span class="who">glmnet</span><b>Standardisation and path.</b> The program standardises, and computes the whole regularisation path on the λ grid (in R <code>glmnet(x, y, alpha = 1)</code>; α = 0 is the ridge).</li>
  <li><span class="who">glmnet</span><b>Cross-validation.</b> <code>cv.glmnet(x, y, nfolds = 5)</code> carries out the six steps above, and gives the value of λ_min and λ_1se. The standardisation has to be done within the folds, otherwise information leaks from the validation part.</li>
  <li><span class="who">Analyst</span><b>Choice according to the aim.</b> For prediction typically λ_min, for an interpretable, smaller model λ_1se. It is worth checking the stability of the variable selection with several random splits or on bootstrap samples.</li>
  <li><span class="who">Analyst</span><b>Evaluation.</b> We evaluate the chosen model once, on the test sample put aside. We do not interpret the coefficients as causal effects, and do not give the usual standard errors for them.</li>
</ol>
</section>

<section class="sec" id="c-korrelalt">
<h2><span class="num">4</span>Correlated variables and the elastic net</h2>
<p>One weakness of the lasso is the handling of correlated variables. If two variables measure almost the same, the lasso typically keeps only one of them, and which one is decided by the sample noise: on another sample it would choose the other. Moreover, if p &gt; n, the lasso can select at most n variables. The elastic net of Zou and Hastie handles both problems by adding the quadratic penalty: correlated variables get in or out as a group, with nearly the same coefficient.</p>
<div class="viz" id="viz-group"></div>
</section>

<section class="sec" id="c-adaptiv">
<h2><span class="num">5</span>Adaptive lasso and the oracle property</h2>
<p>The answer to the four questions of the slides is in this section: what the oracle property means, when the lasso is not consistent, what the objective function of the adaptive lasso is, and how many hyperparameters it has.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Oracle property</span>$$P\big(\hat S = S\big) \to 1, \qquad \sqrt n\big(\hat\beta_S - \beta_S\big) \xrightarrow{d} N\big(0, \sigma^2 C_{SS}^{-1}\big)$$<p>On a large sample exactly the true variables (S) get in, and the distribution of their coefficients is the same as if we had known S in advance and had run OLS only on those.</p></div>
  <div class="fcard"><span class="flabel">When is the lasso not consistent?</span>$$\big\|C_{S^cS}\,C_{SS}^{-1}\,\mathrm{sign}(\beta_S)\big\|_\infty \lt 1$$<p>The irrepresentable condition (Zhao and Yu 2006; Zou 2006). If it is violated, that is, if a linear combination of the relevant variables “represents” an irrelevant variable too well, the selection of the lasso is not consistent. Because of the bias it cannot be an oracle even if the condition holds: it shrinks the large coefficients by λ/2 too.</p></div>
  <div class="fcard"><span class="flabel">The objective function of the adaptive lasso</span>$$\hat\beta^{\text{ada}} = \arg\min_{\beta}\ \sum_{i=1}^{n}\Big(y_i - \beta_0 - \sum_{j=1}^{p}\beta_j x_{ij}\Big)^2 + \lambda\sum_{j=1}^{p}\hat w_j|\beta_j|, \qquad \hat w_j = \frac{1}{|\hat\beta_j|^{\gamma}}$$<p>We calculate the weights from an initial, consistent estimate (Zou: OLS; in the code used in class and for p &gt; n: ridge).</p></div>
  <div class="fcard"><span class="flabel">How many hyperparameters does it have?</span><p>Two: the strength of the penalty λ and the exponent of the weights γ (according to Zou γ &gt; 0, typically 0.5, 1 or 2; in practice often γ = 1, as in the code used in class). Both can be chosen with cross-validation. An implicit third decision is the choice of the initial estimator, and if that is a ridge, its own λ.</p></div>
</div>
<details class="derive"><summary>Why is the adaptive lasso an oracle? (Zou 2006, Theorem 2, sketch)</summary>
<p>Suppose that the initial estimator is $\sqrt n$-consistent (for example OLS), and λ grows with the sample size so that $\lambda_n/\sqrt n \to 0$, but $\lambda_n n^{(\gamma - 1)/2} \to \infty$ (this is to be understood in the scaling of the course).</p>
<p><b>True variables:</b> if $\beta_j \ne 0$, then $\hat w_j \to 1/|\beta_j|^{\gamma}$, which is finite. The effect of the penalty on the coefficient is of the order $\lambda_n\hat w_j/\sqrt n \to 0$, so the bias of the estimate disappears, and the coefficient behaves like OLS run on the true model.</p>
<p><b>Irrelevant variables:</b> if $\beta_j = 0$, the initial estimate is of size $O(1/\sqrt n)$, so the order of $\hat w_j$ is $n^{\gamma/2}$, and the penalty is $\lambda_n n^{\gamma/2}/\sqrt n = \lambda_n n^{(\gamma - 1)/2} \to \infty$. A non-zero coefficient of such a variable is therefore infinitely expensive, and the estimate gives zero with probability tending to 1.</p>
<p>The irrepresentable condition is not needed, because the weights automatically “switch off” the penalty on the true variables and magnify it on the irrelevant ones. In the orthonormal case this can be seen well: the threshold is $\lambda/(2|b_j|^{\gamma})$, huge for a small b and negligible for a large b.</p>
</details>
<div class="viz" id="viz-zou"></div>
<p>This is exactly why the paper discussed in the <a href="#/oko/granger">Granger causality</a> part of the course (Wilms, Gelper and Croux 2016) uses the adaptive lasso: with many time series and many lags, discovering the Granger causality network requires correct selection, not only good prediction. There the uncertainty of the selection is measured with a bootstrap procedure (see the <a href="#/oko/bootstrap">Bootstrap</a> chapter).</p>
</section>

<section class="sec" id="c-pds">
<h2><span class="num">6</span>Inference after the lasso: post-double-selection</h2>
<p>The advantage of the lasso is that no theoretical model is needed for selecting the relevant explanatory variables. Its disadvantage is that it gives a biased estimate, and after the selection the confidence interval cannot be made in the “traditional way”: if we select variables and estimate the standard error on the same data, we ignore the randomness of the selection. The typical question in practice: how large the effect of a treatment (d) on y is, if we have many possible control variables and do not know which are needed.</p>
<div class="deal" data-deal="pds"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The model</span>$$y_i = \theta d_i + x_i^{\top}\beta + \varepsilon_i, \qquad d_i = x_i^{\top}\delta + v_i$$<p>θ is the causal effect if every confounder is among the observed x (conditional independence, see the <a href="#/oko/kauzalitas">Causal analysis</a> chapter). β and δ are sparse: few x matter.</p></div>
  <div class="fcard"><span class="flabel">The error of the naive way</span>$$\text{naive} \approx \frac{\mathrm{Cov}(d, x_{\text{omitted}}^{\top}\beta)}{\mathrm{Var}(d)}$$<p>The lasso run for y leaves out those confounders that influence y only weakly. If these affect d strongly, the omitted variable bias stays large, and does not disappear on a large sample either.</p></div>
  <div class="fcard"><span class="flabel">Post-double-selection</span>$$\hat S = \hat S_y \cup \hat S_d$$<p>Belloni, Chernozhukov and Hansen (2014): lasso for y on the x, lasso for d on the x, then OLS with d and the union of the two sets. The usual (robust) standard error is valid.</p></div>
</div>
<h3>The steps of post-double-selection</h3>
<ol class="steps">
  <li><span class="who">Lasso 1</span><b>The model of the outcome.</b> Lasso for y on all possible controls (without d). The set selected is $\hat S_y$: the variables that predict y.</li>
  <li><span class="who">Lasso 2</span><b>The model of the treatment.</b> Lasso for d on the same controls. The set selected is $\hat S_d$: the variables that predict the treatment. Those confounders which the first step missed turn up here.</li>
  <li><span class="who">OLS</span><b>Regression afterwards.</b> OLS for y with d and the variables of $\hat S_y \cup \hat S_d$ (controls considered important by the researcher can also be added). The coefficient θ and its heteroscedasticity-robust standard error give the inference.</li>
  <li><span class="who">Analyst</span><b>The choice of the penalty.</b> Here λ is made not with cross-validation but with a theoretical (plug-in) rule, which ensures that a variable arising from noise gets in only with a small probability. In R the <code>rlassoEffect</code> function of the <code>hdm</code> package works like this.</li>
</ol>
<p>Why does it work? According to the Frisch–Waugh–Lovell theorem the OLS estimate of θ comes from the regression of the residuals of y and d on the controls. An omitted variable causes bias only if it affects both y and d; with double selection such a variable can be left out only if both lassos leave it out, that is, if both of its effects are small, and then the bias (the product of the two effects) is negligible. This property is called “Neyman orthogonality”, and it is the basic idea of the double machine learning methods.</p>
<div class="viz" id="viz-pds"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Forgetting standardisation</span><p>If the variables have different units of measurement, the penalty hits them arbitrarily. The glmnet standardises by default; with one's own implementation or another package attention has to be paid to this.</p></div>
  <div class="fcard"><span class="flabel">The causal interpretation of a lasso coefficient</span><p>The coefficients of the lasso are shrunk (biased towards zero), and it often chooses randomly among the variables. That a variable was left out does not mean that it has no effect; that it stayed in does not mean that it causes y.</p></div>
  <div class="fcard"><span class="flabel">OLS standard error on the selected model</span><p>If after the lasso we run OLS on the same data and report the usual t-test, the significance is too optimistic: the selection was made from the data too. For inference sample splitting or post-double-selection is needed.</p></div>
  <div class="fcard"><span class="flabel">Random cross-validation on a time series</span><p>If the folds mix the days randomly, the model predicts the past having learnt from the data of the future, and the CV error is too optimistic. For time series validation in time order (rolling or in blocks) is needed.</p></div>
  <div class="fcard"><span class="flabel">Information leakage between the folds</span><p>If we carry out the standardisation, the pre-screening of the variables or the imputation of missing values on the whole sample, and cross-validate only afterwards, the information of the validation part has already got into the training part. Every data-dependent step has to be carried out within the folds.</p></div>
  <div class="fcard"><span class="flabel">Using λ_min for selection</span><p>The λ minimising the CV error is optimal for prediction, and typically keeps too many variables in. If the aim is to identify the relevant variables, λ_1se, the adaptive lasso or stability selection is the better choice.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Practice</h2>
<div class="quiz">
<details><summary>What is the difference between selection and shrinkage? Which method does what?</summary>
<div class="ans">Shrinkage pulls the coefficients towards zero but does not set them to zero (ridge). Selection sets certain coefficients exactly to zero, that is, it throws the variable out (best subset). The lasso does both: it sets the small coefficients to zero and shrinks the large ones by λ/2 (in the orthonormal case). So does the elastic net.</div></details>
<details><summary>Write down the closed form of the ridge estimate! Why does it always exist?</summary>
<div class="ans">$\hat\beta^{\text{ridge}} = (X^{\top}X + \lambda I)^{-1}X^{\top}y$. $X^{\top}X$ is positive semidefinite, and adding $\lambda I$ for λ &gt; 0 raises every eigenvalue to at least λ, so the matrix is positive definite and can be inverted, even if p &gt; n or there is perfect multicollinearity.</div></details>
<details><summary>What is the lasso estimate with orthonormal explanatory variables? How do an OLS coefficient b = 2 and one b = 0.3 change with λ = 1 (course scaling)?</summary>
<div class="ans">$\hat\beta = \mathrm{sign}(b)(|b| - \lambda/2)_{+}$. For λ = 1 the threshold is 0.5: the coefficient b = 2 becomes 1.5, and b = 0.3 becomes zero. The ridge in the same place is $b/(1 + \lambda)$: 1 and 0.15.</div></details>
<details><summary>Describe the steps of K-fold cross-validation for choosing the λ of the lasso!</summary>
<div class="ans">(1) We divide the data randomly into K parts. (2) We put one part aside, fit lasso models with different λ on the remaining K − 1 parts, and predict for the part put aside. (3) We calculate the MSE of the prediction. (4) We repeat this for all K parts. (5) We average the K MSEs for each λ. (6) We choose the λ belonging to the smallest average MSE (or λ_1se), and refit on the whole sample.</div></details>
<details><summary>What does it mean that an estimate has the oracle property?</summary>
<div class="ans">On a large sample (1) it selects exactly the truly non-zero variables with probability tending to 1, and (2) the asymptotic distribution of their coefficients is the same as if we had known the true model in advance and had run OLS only on that. It behaves as if an “oracle” had told us which variables matter.</div></details>
<details><summary>In what case will the lasso estimate not be consistent (in the sense of variable selection)?</summary>
<div class="ans">If the irrepresentable condition is violated: $\|C_{S^cS}C_{SS}^{-1}\mathrm{sign}(\beta_S)\|_\infty \ge 1$, that is, if an irrelevant variable is too strongly correlated with a linear combination of the relevant variables. In the example of Zou (2006) (three true variables with a correlation of −0.39 with each other, the fourth with 0.23 with them) the indicator is 3.14, and the lasso does not find the true model with certainty with any λ. Besides, the lasso biases the large coefficients too, so the second half of the oracle property does not hold either.</div></details>
<details><summary>What is the objective function of the adaptive lasso, and how many hyperparameters does it have?</summary>
<div class="ans">$\sum_i(y_i - \beta_0 - \sum_j\beta_j x_{ij})^2 + \lambda\sum_j\hat w_j|\beta_j|$, where $\hat w_j = 1/|\hat\beta_j|^{\gamma}$ is from an initial consistent estimate (OLS or ridge). It has two hyperparameters: λ and γ; both can be chosen with cross-validation. The choice of the initial estimator (and for a ridge its λ) is a further decision.</div></details>
<details><summary>Why does the lasso choose only one of two strongly correlated variables, and what does the elastic net do instead?</summary>
<div class="ans">With coefficients of the same sign the L1 penalty depends only on the sum, so the penalty is indifferent to how it is divided, and the solution falls on one of the variables depending on the sample noise. The quadratic term of the elastic net makes the objective function strictly convex and prefers the equal division: correlated variables get in as a group, with similar coefficients.</div></details>
<details><summary>Why is the naive “lasso, then OLS” procedure biased in estimating a treatment effect, and how does post-double-selection correct this?</summary>
<div class="ans">The lasso run for y keeps only the variables needed for predicting y; those confounders which affect y weakly but d strongly are left out and cause omitted variable bias. Post-double-selection runs a lasso for d too, which finds these variables, and runs OLS with the union of the two selected sets. So only a variable that affects both y and d weakly can be left out, and the bias from this is negligible; the usual confidence interval is valid.</div></details>
<details><summary>Which method would you choose for (a) prediction, (b) variable selection, (c) inference about a treatment effect, if there are many possible variables?</summary>
<div class="ans">(a) Cross-validated lasso (λ_min), ridge or elastic net; for a dense model the ridge, for correlated groups the elastic net. (b) Adaptive lasso, a lasso chosen with λ_1se, or BIC, checking the stability of the selection. (c) Post-double-selection (or double machine learning), because this gives a valid standard error for the treatment effect.</div></details>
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
    const f = frame(root, 'Overfitting: the more flexible the model, the better it is on the training sample, but not on new data', 'The true relationship is a third-degree polynomial (the seminar example: 1 − 2x − 3x² + 5x³), and the observations are this plus noise. On 80% of the sample (training sample) we fit a polynomial of degree d, and on the remaining 20% (validation sample) we measure how well it predicts. On the right panel you can choose: the errors of the given sample by degree, or the decomposition of the expected prediction error into bias and variance on the basis of 200 simulated samples.');
    const go = later(() => upd());
    const sD = slider(f.ctr, { label: 'degree d of the polynomial', min: 1, max: 9, step: 1, value: 3, format: n0 }, () => go());
    const sN = slider(f.ctr, { label: 'sample size n', min: 20, max: 200, step: 5, value: 50, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'standard deviation of the noise σ', min: 0.25, max: 1.5, step: 0.05, value: 0.75, format: n2 }, () => go());
    const sSeed = slider(f.ctr, { label: 'sample number', min: 1, max: 30, step: 1, value: 25, format: n0 }, () => go());
    const mode = choice(f, [['rmse', 'Error by degree (this sample)'], ['bv', 'Bias² and variance (200 samples)']], 'rmse', () => go());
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
        legend: [{ label: 'training sample', color: C1, point: true }, { label: 'validation sample', color: C2, point: true }, { label: 'true f(x)', color: 'var(--text-primary)' }, { label: `fitted, d = ${d}`, color: C4 }],
        series: [{ type: 'line', data: grid.map(x => [x, fTrue(x)]), color: 'var(--text-primary)', width: 1.6, dash: '5 4', hover: false },
          { type: 'line', data: grid.map(x => [x, cur.fn(x)]), color: C4, width: 2.4, name: `fit of degree ${d}` },
          { type: 'points', data: xt.map((x, i) => [x, yt[i]]), color: C1, r: 3.6, name: 'training' }, { type: 'points', data: xv.map((x, i) => [x, yv[i]]), color: C2, r: 4.2, name: 'validation' }],
        tooltip: (q, se) => `${se.name}<br>x = ${n2(q[0])}<br>y = ${n2(q[1])}` });
      if (mode() === 'rmse') {
        const ok = errs.filter(Boolean), top = Math.max(...ok.map(e => Math.max(e.tr, e.va)));
        draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0.5, 9.5], label: 'degree d of the polynomial', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 9 }, y: { domain: [0, Math.min(top * 1.1, 4 * s + 1)], label: 'RMSE', format: n2 },
          legend: [{ label: 'training RMSE', color: C1 }, { label: 'validation RMSE', color: C2 }, { label: 'σ (unavoidable)', color: MUTED }],
          series: [{ type: 'hline', value: s, color: MUTED, dash: '4 4' }, { type: 'vline', value: d, color: C4, dash: '1 0', width: 1 },
            { type: 'line', data: ok.map(e => [e.k, e.tr]), color: C1, width: 2.2, name: 'training' }, { type: 'points', data: ok.map(e => [e.k, e.tr]), color: C1, r: 4, name: 'training' },
            { type: 'line', data: ok.map(e => [e.k, e.va]), color: C2, width: 2.2, name: 'validation' }, { type: 'points', data: ok.map(e => [e.k, e.va]), color: C2, r: 4, name: 'validation' }],
          tooltip: (q, se) => `d = ${q[0]}<br>${se.name} RMSE: ${n3(q[1])}` });
      } else {
        const bv = biasVar(n, s), top = Math.max(...bv.map(r => r.mse));
        draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0.5, 9.5], label: 'degree d of the polynomial', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 9 }, y: { domain: [0, Math.min(top * 1.08, 3 * s * s + 0.6)], label: 'squared error', format: n2 },
          legend: [{ label: 'bias²', color: C1 }, { label: 'variance', color: C3 }, { label: 'expected test MSE', color: C2 }, { label: 'σ²', color: MUTED }],
          series: [{ type: 'hline', value: s * s, color: MUTED, dash: '4 4' }, { type: 'vline', value: d, color: C4, dash: '1 0', width: 1 },
            { type: 'line', data: bv.map(r => [r.d, r.b2]), color: C1, width: 2.2, name: 'bias²' }, { type: 'line', data: bv.map(r => [r.d, r.v]), color: C3, width: 2.2, name: 'variance' },
            { type: 'line', data: bv.map(r => [r.d, r.mse]), color: C2, width: 2.6, name: 'expected test MSE' }, { type: 'points', data: bv.map(r => [r.d, r.mse]), color: C2, r: 4, name: 'expected test MSE' }],
          tooltip: (q, se) => `d = ${q[0]}<br>${se.name}: ${n3(q[1])}` });
      }
      const bv = biasVar(n, s), bd = bv[d - 1], bbest = bv.reduce((a, b) => (b.mse < a.mse ? b : a));
      f.out.innerHTML = `<span>training RMSE: <b>${n3(cur.tr)}</b></span><span>validation RMSE: <b>${n3(cur.va)}</b></span><span>best according to the validation: <b>d = ${best.k}</b></span><span>best in expectation (200 samples): <b>d = ${bbest.d}</b></span>`;
      explain(f.calc, null, [
        [`Of the ${n} observations ${ntr} are the training and ${n - ntr} the validation sample. On the training sample we estimate the coefficients of the polynomial of degree d = ${d} with least squares (${d + 1} parameters), then on both samples calculate the root of the mean squared error:`, String.raw`\text{RMSE} = \sqrt{\frac{1}{m}\sum_{i=1}^{m}\big(y_i - \hat f(x_i)\big)^2}, \qquad \text{RMSE}_{\text{training}} = ${F(cur.tr, 3)}, \quad \text{RMSE}_{\text{valid}} = ${F(cur.va, 3)}`],
        ['The training error never grows with the degree: the polynomial of higher degree contains the lower ones, so the least squares fit is at least as good. The validation error, however, is measured on new points, and beyond a certain point starts to grow, because the model already learns the noise too. For this sample the validation error is the smallest at the degree d = ' + best.k + ' here. Browse the samples: on the basis of ' + (n - ntr) + ' validation points the “best” degree jumps a lot from sample to sample, so cross-validation, which uses every point for validation, is more reliable:', String.raw`\hat d = \arg\min_d \text{RMSE}_{\text{valid}}(d) = ${best.k}, \qquad \text{RMSE}_{\text{valid}}(${best.k}) = ${F(best.va, 3)}`],
        [`At a new point the expected squared prediction error splits into three parts. On 200 simulated training samples (each of ${ntr} points) the average squared bias and the variance of the fit of degree d = ${d}, averaged over 41 points of the interval [0, 1]:`, String.raw`E\big(y_0 - \hat f(x_0)\big)^2 = \underbrace{\big(E\hat f(x_0) - f(x_0)\big)^2}_{\text{naive}^2 = ${F(bd.b2, 4)}} + \underbrace{\mathrm{Var}\,\hat f(x_0)}_{${F(bd.v, 4)}} + \underbrace{\sigma^2}_{${F(s * s, 4)}} = ${F(bd.mse, 4)}`],
        [`At a low degree the bias dominates (the model cannot follow the curvature), at a high degree the variance (the estimate jumps from sample to sample). The expected error is the smallest where the sum of the two is minimal; here d = ${bbest.d}. The true relationship is of the third degree, but with a small sample or large noise a simpler model can win too, because its variance is smaller.`, String.raw`d^{*} = \arg\min_d \big(\text{naive}^2_d + \text{variance}_d\big) = ${bbest.d}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Ortonormált eset: zsugorítás és küszöbölés ----------
  function vizThresh(root) {
    const f = frame(root, 'What does the penalty do to a single coefficient? Shrinkage and thresholding', 'If the explanatory variables are orthonormal (XᵀX = I), the estimate of every method is a simple function of the OLS estimate, separately for each coefficient. On the horizontal axis is the OLS estimate, on the vertical what the particular methods turn it into. The points show the result at the OLS value chosen with the slider. (The scaling of the course: the penalised objective function is the sum of squared errors plus λ times the penalty.)');
    const sL = slider(f.ctr, { label: 'penalty λ', min: 0, max: 3, step: 0.05, value: 1, format: n2 }, upd);
    const sG = slider(f.ctr, { label: 'exponent of the adaptive weight γ', min: 0.5, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const sB = slider(f.ctr, { label: 'OLS estimate b', min: -3, max: 3, step: 0.05, value: 1.5, format: n2 }, upd);
    const ridge = (b, l) => b / (1 + l), lasso = (b, l) => soft(b, l / 2), ada = (b, l, g) => (b === 0 ? 0 : soft(b, l / (2 * Math.abs(b) ** g))), hard = (b, l) => (b * b > l ? b : 0);
    function upd() {
      const l = sL.value, g = sG.value, b = sB.value, xs = Array.from({ length: 601 }, (_, i) => -3 + i / 100);
      const vals = { r: ridge(b, l), l: lasso(b, l), a: ada(b, l, g), h: hard(b, l) };
      draw(f.plot, { width: 760, height: 380, autoFit: false, x: { domain: [-3, 3], label: 'OLS estimate b', format: n1 }, y: { domain: [-3, 3], label: 'penalised estimate', format: n1 },
        legend: [{ label: 'OLS (no penalty)', color: MUTED }, { label: 'Ridge', color: C3 }, { label: 'Lasso', color: C1 }, { label: `adaptive lasso (γ = ${n1(g)})`, color: C2 }, { label: 'best subset', color: C4 }],
        series: [{ type: 'line', data: [[-3, -3], [3, 3]], color: MUTED, width: 1.2, dash: '4 4', hover: false }, { type: 'vline', value: b, color: MUTED, dash: '2 3' },
          { type: 'line', data: [[-3, -3], [-Math.sqrt(l), -Math.sqrt(l)], [NaN, NaN], [-Math.sqrt(l), 0], [Math.sqrt(l), 0], [NaN, NaN], [Math.sqrt(l), Math.sqrt(l)], [3, 3]], color: C4, width: 2, name: 'best subset' },
          { type: 'line', data: xs.map(x => [x, ridge(x, l)]), color: C3, width: 2.2, name: 'Ridge' },
          { type: 'line', data: xs.map(x => [x, ada(x, l, g)]), color: C2, width: 2.2, name: 'adaptive lasso' },
          { type: 'line', data: xs.map(x => [x, lasso(x, l)]), color: C1, width: 2.4, name: 'Lasso' },
          { type: 'points', data: [[b, vals.r]], color: C3, r: 5.5, name: 'Ridge' }, { type: 'points', data: [[b, vals.l]], color: C1, r: 5.5, name: 'Lasso' },
          { type: 'points', data: [[b, vals.a]], color: C2, r: 5.5, name: 'adaptive lasso' }, { type: 'points', data: [[b, vals.h]], color: C4, r: 5.5, name: 'best subset' }],
        tooltip: (q, se) => `${se.name}<br>OLS: ${n2(q[0])} → ${n3(q[1])}` });
      const zero = Object.entries({ Lasso: vals.l, 'adaptive lasso': vals.a, 'best subset': vals.h }).filter(([, v]) => v === 0).map(([k]) => k);
      f.out.innerHTML = `<span>Ridge: <b>${n3(vals.r)}</b></span><span>Lasso: <b>${n3(vals.l)}</b></span><span>adaptive lasso: <b>${n3(vals.a)}</b></span><span>best subset: <b>${n3(vals.h)}</b></span>`;
      const ab = Math.abs(b), thrA = ab > 0 ? l / (2 * ab ** g) : Infinity;
      explain(f.calc, null, [
        ['With orthonormal explanatory variables the sum of squared errors splits by coefficient, so for every coefficient a separate one-variable problem has to be solved, where b is the OLS estimate:', String.raw`\sum_i (y_i - x_i^{\top}\beta)^2 = \text{const.} + \sum_j (b_j - \beta_j)^2`],
        [`Ridge: the derivative of \\((b - \\beta)^2 + \\lambda\\beta^2\\) is zero if \\(\\beta = b/(1 + \\lambda)\\). It shrinks every coefficient by the same proportion, but never makes it exactly zero.`, String.raw`\hat\beta^{\text{ridge}} = \frac{b}{1 + \lambda} = \frac{${sg(b, 2)}}{1 + ${F(l, 2)}} = ${F(vals.r, 3)}`],
        [`Lasso: \\((b - \\beta)^2 + \\lambda|\\beta|\\) cannot be differentiated at zero. If β ≠ 0, the derivative is \\(-2(b - \\beta) + \\lambda\\,\\mathrm{sign}(\\beta) = 0\\), that is, \\(\\beta = b - \\tfrac{\\lambda}{2}\\mathrm{sign}(b)\\); this is consistent only if \\(|b| \\gt \\lambda/2\\). Otherwise zero is the optimum. This is soft thresholding: it pushes the large coefficients towards zero by λ/2 too.`, String.raw`\hat\beta^{\text{lasso}} = \mathrm{sign}(b)\Big(|b| - \frac{\lambda}{2}\Big)_{+} = \mathrm{sign}(${F(b, 2)})\big(${F(ab, 2)} - ${F(l / 2, 3)}\big)_{+} = ${F(vals.l, 3)}`],
        [`Adaptive lasso: the weight of the penalty by coefficient is \\(w = 1/|b|^{\\gamma}\\), so the threshold is \\(\\lambda/(2|b|^{\\gamma})\\). The small (probably zero) coefficients get a large threshold, the large ones a small one: a large coefficient is hardly distorted, and this is the key of the oracle property.`, String.raw`\hat\beta^{\text{ada}} = \mathrm{sign}(b)\Big(|b| - \frac{\lambda}{2|b|^{\gamma}}\Big)_{+}, \qquad \text{threshold} = ${isFinite(thrA) ? F(thrA, 3) : String.raw`\infty`}, \qquad \hat\beta^{\text{ada}} = ${F(vals.a, 3)}`],
        [`Best subset (L0 penalty, \\(\\lambda\\cdot\\#\\{\\beta_j \\ne 0\\}\\)): it keeps the coefficient unchanged if \\(b^2 \\gt \\lambda\\), otherwise sets it to zero. It is unbiased for those kept, but it jumps: a small change of the data can bring in or drop a variable, so it is unstable.` + (zero.length ? ` With the chosen b the following give zero: ${zero.join(', ')}.` : ''), String.raw`\hat\beta^{\text{L0}} = b\cdot\mathbf 1\{|b| \gt \sqrt{\lambda}\}, \qquad \sqrt{\lambda} = ${F(Math.sqrt(l), 3)}, \qquad \hat\beta^{\text{L0}} = ${F(vals.h, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Regularizációs út és keresztvalidáció (az órai adatgeneráló folyamat) ----------
  const BETA8 = [1, 0.2, 0.2, 0, 0, 0, 0, 0];
  function genLin(g, n, beta, s) { const X = [], y = []; for (let i = 0; i < n; i++) { const x = beta.map(() => normal(g)); X.push(x); y.push(x.reduce((a, v, j) => a + v * beta[j], 0) + s * normal(g)); } return { X, y }; }
  const vecTex = b => String.raw`\big(` + b.map(v => (Math.abs(v) < 1e-10 ? '0' : F(v, 3))).join(';\\ ') + String.raw`\big)`;
  const METH = { l: 'Lasso', r: 'Ridge', e: 'Elastic net (α = 0.5)', a: 'Adaptive lasso' };
  function fitMethod(m, X, y, K, seed) {
    if (m === 'a') { const cr = cvEnet(X, y, { a: 0, K, g: rng(seed) }); const w = cr.fits[cr.iMin].b.map(v => 1 / Math.max(Math.abs(v), 1e-6));
      return Object.assign(cvEnet(X, y, { w, K, g: rng(seed + 1) }), { wRaw: w, ridge: cr }); }
    return cvEnet(X, y, { a: m === 'r' ? 0 : m === 'e' ? 0.5 : 1, K, g: rng(seed) });
  }

  function vizPath(root) {
    const f = frame(root, 'Regularisation path and cross-validation: y = x₁ + 0.2x₂ + 0.2x₃, with eight observed variables', 'The example from class: eight independent, standard normal explanatory variables, of which only the first three matter (coefficients 1; 0.2; 0.2), and the standard deviation of the noise is 0.75. On the left the coefficients as a function of the strength of the penalty (the penalty grows to the right), on the right the K-fold cross-validation error on the same λ grid. The amber dashed line is λ_min, minimising the CV error, the grey one λ_1se, the “simplest within one standard error”, and the white one the λ chosen with the slider.');
    const go = later(() => upd());
    let cache = { key: '' }, resetPos = true;
    const meth = choice(f, [['l', 'Lasso'], ['r', 'Ridge'], ['e', 'Elastic net (α = 0.5)'], ['a', 'Adaptive lasso']], 'l', () => { resetPos = true; go(); });
    const sN = slider(f.ctr, { label: 'sample size n', min: 20, max: 200, step: 5, value: 40, format: n0 }, () => { resetPos = true; go(); });
    const sSeed = slider(f.ctr, { label: 'sample number', min: 1, max: 30, step: 1, value: 3, format: n0 }, () => { resetPos = true; go(); });
    const sK = slider(f.ctr, { label: 'number of folds K', min: 3, max: 10, step: 1, value: 5, format: n0 }, () => { resetPos = true; go(); });
    const sI = slider(f.ctr, { label: 'the place of the chosen λ on the grid', min: 0, max: 59, step: 1, value: 20, format: i => (cache.res ? 'λ = ' + fa(+cache.res.lams[i].toPrecision(2)) : n0(i)) }, () => go());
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
      for (let j = 7; j >= 0; j--) ser.push({ type: 'line', data: res.fits.map((q, k) => [ll[k], q.b[j]]), color: j < 3 ? cols[j] : MUTED, width: j < 3 ? 2.4 : 1.3, name: `x${j + 1} (true β = ${n1(BETA8[j])})` });
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: xd, label: 'ln λ  (stronger penalty to the right)', format: n1, ticks: 6 }, y: { domain: [ylo - pad, yhi + pad], label: 'estimated coefficient', format: n2 },
        legend: [{ label: 'x₁ (β = 1)', color: C1 }, { label: 'x₂ (β = 0.2)', color: C2 }, { label: 'x₃ (β = 0.2)', color: C3 }, { label: 'x₄–x₈ (β = 0)', color: MUTED }],
        series: vl.concat(ser), tooltip: (q, se) => `${se.name}<br>λ = ${n3(Math.exp(q[0]))}<br>coefficient: ${n3(q[1])}` });
      const lo = res.cvm.map((v, k) => v - res.cvsd[k]), hi = res.cvm.map((v, k) => v + res.cvsd[k]), ymin = Math.min(...lo), ymax = Math.max(...hi), p2 = (ymax - ymin) * 0.08;
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: xd, label: 'ln λ', format: n1, ticks: 6 }, y: { domain: [Math.max(0, ymin - p2), ymax + p2], label: `${K}-fold CV mean MSE`, format: n2 },
        legend: [{ label: 'CV error', color: C2 }, { label: '± 1 standard error', color: MUTED }, { label: 'λ_min', color: C4 }, { label: 'λ_1se', color: MUTED }],
        series: vl.concat([{ type: 'line', data: ll.map((x, k) => [x, lo[k]]), color: MUTED, width: 1, hover: false }, { type: 'line', data: ll.map((x, k) => [x, hi[k]]), color: MUTED, width: 1, hover: false },
          { type: 'line', data: ll.map((x, k) => [x, res.cvm[k]]), color: C2, width: 2.2, name: 'CV error' }, { type: 'points', data: [[ll[res.iMin], res.cvm[res.iMin]]], color: C4, r: 5.5, name: 'λ_min' }]),
        tooltip: q => `λ = ${n3(Math.exp(q[0]))}<br>CV MSE = ${n3(q[1])}` });
      const nz = fit.b.filter(v => Math.abs(v) > 1e-10).length, nzMin = res.fits[res.iMin].b.filter(v => Math.abs(v) > 1e-10).length, nz1 = res.fits[res.i1se].b.filter(v => Math.abs(v) > 1e-10).length;
      f.out.innerHTML = `<span>chosen λ: <b>${n3(res.lams[i])}</b></span><span>non-zero coefficients: <b>${m === 'r' ? '8 (the ridge sets nothing to zero)' : nz + ' / 8'}</b></span><span>λ_min = <b>${n3(res.lams[res.iMin])}</b> (${nzMin} variables)</span><span>λ_1se = <b>${n3(res.lams[res.i1se])}</b> (${nz1} variables)</span>`;
      const a = m === 'r' ? 0 : m === 'e' ? 0.5 : 1, pen = m === 'r' ? String.raw`\frac{1}{2}\sum_j\beta_j^2` : m === 'e' ? String.raw`\Big[\frac{1 - \alpha}{2}\sum_j\beta_j^2 + \alpha\sum_j|\beta_j|\Big]` : m === 'a' ? String.raw`\sum_j \hat w_j|\beta_j|` : String.raw`\sum_j|\beta_j|`;
      const steps = [
        [`We standardise the variables (mean 0, standard deviation 1) and centre y, so that the penalty affects every variable equally. In the scaling of the glmnet package the objective function to be minimised is (the λ of the course is \\(2n\\) times this):`, String.raw`\min_{\beta_0,\beta}\ \frac{1}{2n}\sum_{i=1}^{n}\big(y_i - \beta_0 - x_i^{\top}\beta\big)^2 + \lambda ${pen}, \qquad n = ${n}`],
        ['We look for the solution by coordinate: we update one coefficient, fix the others, and go round and round until nothing changes. A step follows from the covariance (\\(r_j\\)) of the partial residuals and variable j by soft thresholding. We go through the λ grid from the largest value down, and always start from the previous solution (warm start).', String.raw`\hat\beta_j \leftarrow \frac{S\big(r_j,\ \lambda\alpha w_j\big)}{1 + \lambda(1 - \alpha)w_j}, \qquad S(z, t) = \mathrm{sign}(z)(|z| - t)_{+}, \qquad \alpha = ${F(a, 1)}`],
        [`Cross-validation: we divide the ${n} observations randomly into ${K} parts. We put every part aside once, fit on the others on the whole λ grid, and measure the MSE of the prediction on the part put aside. The average of the ${K} values is the CV error; the smallest is at λ_min:`, String.raw`\text{CV}(\lambda) = \frac{1}{K}\sum_{k=1}^{K}\text{MSE}_k(\lambda), \qquad \text{CV}(\lambda_{\min}) = ${F(res.cvm[res.iMin], 4)}, \qquad \lambda_{\min} = ${F(res.lams[res.iMin], 4)}`],
        ['The one standard error rule: the estimate of the CV error is noisy itself, so we choose the strongest penalty whose CV error is still within the minimum plus one standard error. This gives a simpler model with nearly the same predictive power.', String.raw`\lambda_{1se} = \max\{\lambda : \text{CV}(\lambda) \le \text{CV}(\lambda_{\min}) + \text{SE}(\lambda_{\min})\}, \quad ${F(res.cvm[res.iMin], 4)} + ${F(res.cvsd[res.iMin], 4)} \ \Rightarrow\ \lambda_{1se} = ${F(res.lams[res.i1se], 4)}`],
        [`With the chosen λ = ${n3(res.lams[i])} the coefficients (on the original scale) and the true values:`, String.raw`\hat\beta = ${vecTex(fit.b)}, \qquad \beta = (1;\ 0.2;\ 0.2;\ 0;\ 0;\ 0;\ 0;\ 0)`],
      ];
      if (m === 'a') steps.push(['Adaptive lasso: we calculate the weights from the cross-validated ridge estimate (as the seminar code does), \\(\\hat w_j = 1/|\\hat\\beta_j^{\\text{ridge}}|\\), then, like glmnet, scale them so that their sum is 8. Variables with a large ridge coefficient get a small penalty, those close to zero a large one:', String.raw`\hat w \propto ${vecTex(res.wRaw)}`]);
      if (m === 'r') steps.push(['The ridge sets nothing to zero: it shrinks every coefficient, but all eight variables stay in the model. So the ridge can be good for prediction, but not for variable selection.', null]);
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
  const CMP = [['ols', 'OLS, all 8 variables', MUTED], ['val', 'subset, validation (80/20)', C4], ['aic', 'subset, AIC', C4], ['bic', 'subset, BIC', C4],
    ['lmin', 'Lasso, CV λ_min', C1], ['l1se', 'Lasso, CV λ_1se', C1], ['ridge', 'Ridge, CV λ_min', C3], ['ada', 'adaptive lasso, CV', C2]];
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
    const f = frame(root, 'Which method predicts best, and which finds the true model? (100 simulated samples)', 'The same data generating process as above, but now we run all the methods on 100 independent samples, as the seminar codes (Gy8_4, Gy8_6, Gy8_7) do. We choose the best subset out of all 255 possible combinations of variables. At the top the expected prediction error (RMSE) on new data, at the bottom the accuracy of the variable selection.');
    const go = later(() => { f.out.innerHTML = '<span>simulation running…</span>'; setTimeout(upd, 30); });
    const sN = slider(f.ctr, { label: 'sample size n', min: 20, max: 200, step: 4, value: 32, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'standard deviation of the noise σ', min: 0.25, max: 2, step: 0.05, value: 0.75, format: n2 }, () => go());
    const sB = slider(f.ctr, { label: 'coefficient of x₂ and x₃', min: 0, max: 0.5, step: 0.01, value: 0.2, format: n2 }, () => go());
    function upd() {
      const n = sN.value, s = sS.value, b23 = sB.value, beta = [1, b23, b23, 0, 0, 0, 0, 0], R = 100, g = rng(2024), supp = beta.map(v => v !== 0), ns = supp.filter(Boolean).length;
      const agg = {}; CMP.forEach(([k]) => { agg[k] = { rm: 0, nz: 0, z: 0, ex: 0, sz: 0 }; });
      for (let r = 0; r < R; r++) { const res = cmpRep(g, n, beta, s);
        CMP.forEach(([k]) => { const ft = res[k], a = agg[k], sel = ft.b.map(v => Math.abs(v) > 1e-10);
          a.rm += Math.sqrt(s * s + ft.b0 * ft.b0 + ft.b.reduce((q, v, j) => q + (v - beta[j]) ** 2, 0)) / R;
          const nz = sel.filter((v, j) => v && supp[j]).length, z = sel.filter((v, j) => !v && !supp[j]).length;
          a.nz += nz / R; a.z += z / R; a.ex += (nz === ns && z === 8 - ns ? 1 : 0) / R; a.sz += sel.filter(Boolean).length / R; }); }
      const exc = CMP.map(([k]) => agg[k].rm - s), mx = Math.max(...exc);
      f.plot.innerHTML = hbarsHTML(`Expected RMSE on new data (the bar is the avoidable part above σ = ${n2(s)})`, CMP.map(([k, l, c], i) => [l, exc[i], c, n3(agg[k].rm)]), mx);
      f.plot.innerHTML += `<div style="font-size:13px;color:var(--text-secondary);margin:14px 0 6px">Variable selection on 100 samples (true model: ${ns === 1 ? 'only x₁' : 'x₁, x₂, x₃'})</div><table class="t"><thead><tr><th>method</th><th>exactly the true model</th><th>true ones kept (of ${ns})</th><th>superfluous ones filtered out (of ${8 - ns})</th><th>average size</th></tr></thead><tbody>`
        + CMP.map(([k, l]) => `<tr><td>${l}</td><td>${pc(agg[k].ex, 0)}</td><td>${n2(agg[k].nz)}</td><td>${n2(agg[k].z)}</td><td>${n1(agg[k].sz)}</td></tr>`).join('') + '</tbody></table>';
      const bestP = CMP.reduce((a, c) => (agg[c[0]].rm < agg[a[0]].rm ? c : a)), bestS = CMP.reduce((a, c) => (agg[c[0]].ex > agg[a[0]].ex ? c : a));
      f.out.innerHTML = `<span>best prediction: <b>${bestP[1]}</b></span><span>the true model most often: <b>${bestS[1]}</b> (${pc(agg[bestS[0]].ex, 0)})</span>`;
      explain(f.calc, null, [
        ['Since the explanatory variables are independent standard normal, the expected squared error of an estimated model on a new observation can be calculated in closed form: the variance of the noise plus the sum of squares of the differences between the estimated and the true coefficients (including the intercept). So no separate test sample has to be generated.', String.raw`E\big(y_0 - \hat y_0\big)^2 = \sigma^2 + \hat\beta_0^2 + \sum_{j=1}^{8}(\hat\beta_j - \beta_j)^2, \qquad \text{RMSE} = \sqrt{\cdot}`],
        [`OLS with all 8 variables is unbiased, but it estimates 5 superfluous coefficients too, whose variance worsens the prediction. Expected RMSE: ${n3(agg.ols.rm)}. The best subset chooses out of 255 models: the validation version fits on 80% of the sample and measures on 20% (with n = ${n} ${n - Math.round(0.8 * n)} validation points, so it is noisy), while AIC and BIC fit on the whole sample and penalise the number of parameters:`, String.raw`\text{AIC} = 2k - 2\ln L, \qquad \text{BIC} = k\ln n - 2\ln L, \qquad \ln n = ${F(Math.log(n), 2)} \gt 2 \text{ if } n \ge 8`],
        [`The lasso with λ_min predicts well (${n3(agg.lmin.rm)}), but keeps many superfluous variables in: on average ${n2(agg.lmin.z)} filtered out of ${8 - ns}. λ_1se is stricter, with fewer superfluous variables, but it also throws out the weak true variables (x₂, x₃) more often.`, null],
        [`The adaptive lasso with weights calculated from the ridge estimate penalises small coefficients more strongly: expected RMSE ${n3(agg.ada.rm)}, exactly the true model in ${pc(agg.ada.ex, 0)} of the cases. BIC chooses smaller models than AIC because of the larger penalty (average size ${n1(agg.bic.sz)} and ${n1(agg.aic.sz)}).`, null],
        ['Lesson: a choice optimised for prediction (λ_min, AIC) typically gives a larger model than necessary, because a superfluous small coefficient does less harm to the prediction than a missing true variable. For selection BIC, λ_1se and the adaptive lasso are better, especially on a large sample.', null],
      ]);
    }
    go();
  }

  // ---------- 5. Erősen korrelált változók: a Lasso választ, a Ridge és az elastic net megosztja ----------
  function vizGroup(root) {
    const f = frame(root, 'Two strongly correlated, equally important variables: which gets the weight?', 'y = 0.5·x₁ + 0.5·x₂ + ε, where the correlation of x₁ and x₂ is ρ. We fit lasso, elastic net (α = 0.5) and ridge models on 60 independent samples, each with a cross-validated λ, and plot the two estimated coefficients as a point. The dashed line is the sum b₁ + b₂ = 1, the white point the true value.');
    const go = later(() => upd());
    const sR = slider(f.ctr, { label: 'correlation ρ', min: 0, max: 0.99, step: 0.01, value: 0.95, format: n2 }, () => go());
    const sN = slider(f.ctr, { label: 'sample size n', min: 20, max: 200, step: 5, value: 30, format: n0 }, () => go());
    function upd() {
      const rho = sR.value, n = sN.value, L = chol([[1, rho], [rho, 1]]), g = rng(4242), R = 60, M = [['l', 1, 'Lasso', C1], ['e', 0.5, 'Elastic net (α = 0.5)', C2], ['r', 0, 'Ridge', C3]];
      const pts = { l: [], e: [], r: [] };
      for (let r = 0; r < R; r++) { const X = [], y = []; for (let i = 0; i < n; i++) { const x = mvn(L, g); X.push(x); y.push(0.5 * x[0] + 0.5 * x[1] + normal(g)); }
        M.forEach(([k, a]) => { const c = cvEnet(X, y, { a, K: 5, g }); pts[k].push(c.fits[c.iMin].b.slice()); }); }
      const all = Object.values(pts).flat().flat(), lo = Math.min(-0.2, ...all), hi = Math.max(1.2, ...all), pad = (hi - lo) * 0.05;
      const st = {}; M.forEach(([k]) => { st[k] = { z: pts[k].filter(b => Math.abs(b[0]) < 1e-10 || Math.abs(b[1]) < 1e-10).length / R, d: mean(pts[k].map(b => Math.abs(b[0] - b[1]))), s: mean(pts[k].map(b => b[0] + b[1])) }; });
      draw(f.plot, { width: 760, height: 400, autoFit: false, x: { domain: [lo - pad, hi + pad], label: 'b₁ (the estimated coefficient of x₁)', format: n1 }, y: { domain: [lo - pad, hi + pad], label: 'b₂', format: n1 },
        legend: M.map(([, , l, c]) => ({ label: l, color: c, point: true })).concat([{ label: 'true (0.5; 0.5)', color: 'var(--text-primary)', point: true }]),
        series: [{ type: 'line', data: [[lo - pad, 1 - lo + pad], [hi + pad, 1 - hi - pad]], color: MUTED, width: 1.2, dash: '5 4', hover: false }, { type: 'vline', value: 0, color: MUTED, dash: '1 0', width: 0.8 }, { type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 0.8 }]
          .concat(M.slice().reverse().map(([k, , l, c]) => ({ type: 'points', data: pts[k], color: c, r: 4, opacity: 0.85, name: l })))
          .concat([{ type: 'points', data: [[0.5, 0.5]], color: 'var(--text-primary)', r: 6.5, name: 'true value' }]),
        tooltip: (q, se) => `${se.name}<br>b₁ = ${n3(q[0])}, b₂ = ${n3(q[1])}` });
      f.out.innerHTML = M.map(([k, , l]) => `<span>${l}: one of the coefficients is 0: <b>${pc(st[k].z, 0)}</b>, average |b₁ − b₂|: <b>${n2(st[k].d)}</b></span>`).join('');
      explain(f.calc, null, [
        [`If ρ is close to 1, x₁ and x₂ measure almost the same, so the data determine only the sum b₁ + b₂ well, and hardly how it is divided. The average of the estimated sum is ${n3(st.l.s)} for the lasso and ${n3(st.r.s)} for the ridge (the true one is 1; it is smaller because of the shrinkage).`, String.raw`\mathrm{Var}(\hat b_1 - \hat b_2) \propto \frac{1}{1 - \rho}, \qquad \rho = ${F(rho, 2)}`],
        [`Lasso: for coefficients of the same sign the L1 penalty \\(|b_1| + |b_2|\\) depends only on the sum, so the penalty is indifferent to how it is divided; the small sample noise decides which variable gets the weight. In ${pc(st.l.z, 0)} of the samples one of the coefficients is exactly zero: the lasso keeps one of the two variables at random.`, String.raw`|b_1| + |b_2| = b_1 + b_2 \quad (b_1, b_2 \ge 0)`],
        ['Ridge: for a given sum the quadratic penalty is the smallest with equal division, so the ridge spreads the weight evenly between the correlated variables, and never sets anything to zero.', String.raw`\min_{b_1 + b_2 = s}\ (b_1^2 + b_2^2) \ \Rightarrow\ b_1 = b_2 = \frac{s}{2}`],
        [`Elastic net: a mixture of the two penalties. Because of the quadratic term the objective function is strictly convex, so the solution is unique, and the grouping property holds (Zou and Hastie, 2005): the coefficients of strongly correlated variables get close to each other, while the L1 term can still set to zero. Here one of the coefficients is zero in ${pc(st.e.z, 0)} of the cases, and the average difference is ${n2(st.e.d)}.`, String.raw`\frac{|\hat\beta_i - \hat\beta_j|}{\|y\|_1} \le \frac{1}{\lambda_2}\sqrt{2(1 - \rho_{ij})}`],
      ]);
    }
    upd();
  }

  // ---------- 6. Mikor nem konzisztens a Lasso? Az irreprezentálhatósági feltétel (Zou 2006 példája) ----------
  function vizZou(root) {
    const f = frame(root, 'When does the lasso choose a wrong model? The example of Zou (2006) and the adaptive lasso', 'y = 5.6·(x₁ + x₂ + x₃) + ε, and there is a fourth, irrelevant variable, x₄. The correlation of x₁, x₂, x₃ with each other is ρ, that of x₄ with all three ρ₄ (the basic setting in class: −0.39 and 0.23, Gy8_8 and Gy8_9). On the left the coefficients of the lasso (or the adaptive lasso) on an infinite sample, without noise, as a function of the penalty; the paths of x₁, x₂ and x₃ coincide because of the symmetry. On the right 100 simulated samples: how often x₄ gets in wrongly, and how often we get exactly the true model.');
    const go = later(() => { f.out.innerHTML = '<span>simulation running…</span>'; setTimeout(upd, 30); });
    const pm = choice(f, [['l', 'Population path: lasso'], ['a', 'Population path: adaptive lasso']], 'l', () => go());
    const sR = slider(f.ctr, { label: 'correlation of x₁, x₂, x₃ ρ', min: -0.45, max: 0.8, step: 0.01, value: -0.39, format: n2 }, () => go());
    const sR4 = slider(f.ctr, { label: 'correlation of x₄ with the others ρ₄', min: 0, max: 0.6, step: 0.01, value: 0.23, format: n2 }, () => go());
    const sN = slider(f.ctr, { label: 'sample size n', min: 50, max: 600, step: 10, value: 120, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'standard deviation of the noise σ', min: 1, max: 10, step: 0.5, value: 5, format: n1 }, () => go());
    const [Lp, Rp] = twin(f), beta = [5.6, 5.6, 5.6, 0];
    function upd() {
      const rho = sR.value, r4 = sR4.value, n = sN.value, s = sS.value, pd = 1 + 2 * rho > 0.02 && 1 - 3 * r4 * r4 / (1 + 2 * rho) > 0.02;
      if (!pd) { Lp.innerHTML = Rp.innerHTML = '<p class="viz-note">This correlation matrix is not positive definite (such correlations are not possible at the same time). Decrease ρ₄ or increase ρ.</p>'; f.out.innerHTML = '<span>not a valid setting</span>'; f.calc.innerHTML = ''; return; }
      const C = [[1, rho, rho, r4], [rho, 1, rho, r4], [rho, rho, 1, r4], [r4, r4, r4, 1]], Lc = chol(C), eta = 3 * r4 / (1 + 2 * rho);
      // populációs út: G = C, c = Cβ (egységnyi varianciák, így már standardizált)
      const P = { p: 4, G: C, c: C.map(r => r.reduce((a, v, j) => a + v * beta[j], 0)) }, ada = pm() === 'a', w = ada ? [1 / 5.6, 1 / 5.6, 1 / 5.6, 1e6] : [1, 1, 1, 1];
      const lmax = lamMax(P, 1, w), lams = Array.from({ length: 121 }, (_, i) => lmax * Math.pow(1e-3, i / 120)), ll = lams.map(Math.log), bz = [0, 0, 0, 0];
      const path = lams.map(l => cd(P, Math.max(l, 1e-9), 1, w, bz).slice()), cols = [C1, C2, C3, C4];
      const allB = path.flat(), ylo = Math.min(0, ...allB), yhi = Math.max(...allB) * 1.06;
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [ll[120], ll[0]], label: ada ? 'ln λ (weighted penalty, stronger to the right)' : 'ln λ (stronger penalty to the right)', format: n1, ticks: 6 }, y: { domain: [ylo - 0.3, yhi + 0.3], label: 'coefficient (n → ∞)', format: n1 },
        legend: [{ label: 'x₁', color: C1 }, { label: 'x₂', color: C2 }, { label: 'x₃', color: C3 }, { label: 'x₄ (irrelevant)', color: C4 }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 0.8 }].concat([0, 1, 2, 3].map(j => ({ type: 'line', data: ll.map((l, k) => [l, path[k][j]]), color: cols[j], width: j === 3 ? 2.8 : 2, dash: j === 1 ? '6 3' : j === 2 ? '2 3' : '', name: `x${j + 1}` }))),
        tooltip: (q, se) => `${se.name}<br>λ = ${n3(Math.exp(q[0]))}<br>coefficient: ${n3(q[1])}` });
      // Monte Carlo
      const R = 100, g = rng(606), st = { l: [0, 0], ar: [0, 0], ao: [0, 0] };
      const ok = b => b.slice(0, 3).every(v => Math.abs(v) > 1e-10) && Math.abs(b[3]) <= 1e-10;
      for (let r = 0; r < R; r++) { const X = [], y = []; for (let i = 0; i < n; i++) { const x = mvn(Lc, g); X.push(x); y.push(x.reduce((a, v, j) => a + v * beta[j], 0) + s * normal(g)); }
        const cl = cvEnet(X, y, { K: 5, g }), cr = cvEnet(X, y, { K: 5, g, a: 0 });
        const car = cvEnet(X, y, { K: 5, g, w: cr.fits[cr.iMin].b.map(v => 1 / Math.max(Math.abs(v), 1e-6)) });
        const bo = ols(X, y).b.slice(1), cao = cvEnet(X, y, { K: 5, g, w: bo.map(v => 1 / Math.max(Math.abs(v), 1e-6)) });
        [['l', cl], ['ar', car], ['ao', cao]].forEach(([k, c]) => { const b = c.fits[c.iMin].b; st[k][0] += (Math.abs(b[3]) > 1e-10 ? 1 : 0) / R; st[k][1] += (ok(b) ? 1 : 0) / R; }); }
      const NM = { l: 'Lasso', ar: 'adaptive lasso, ridge weights (code from class)', ao: 'adaptive lasso, OLS weights (Zou)' }, CC = { l: C1, ar: C3, ao: C2 };
      Rp.innerHTML = hbarsHTML('P(x₄ gets in wrongly), CV λ_min', Object.keys(NM).map(k => [NM[k], st[k][0], CC[k], pc(st[k][0], 0)]), 1)
        + hbarsHTML('P(exactly the true model: x₁, x₂, x₃ yes, x₄ no)', Object.keys(NM).map(k => [NM[k], st[k][1], CC[k], pc(st[k][1], 0)]), 1);
      const enter = path.findIndex(b => b.some(v => Math.abs(v) > 1e-10)), first = enter >= 0 ? path[enter].findIndex(v => Math.abs(v) > 1e-10) : -1;
      f.out.innerHTML = `<span>irrepresentable condition indicator: <b>${n2(eta)}</b> (${eta < 1 ? 'less than 1: the condition holds' : 'at least 1: the condition is violated'})</span><span>first to enter on the population path: <b>x${first + 1}</b></span>`;
      const c1 = 5.6 * (1 + 2 * rho), c4 = 3 * 5.6 * r4;
      explain(f.calc, null, [
        ['On an infinite sample the lasso sees only the correlation matrix of the variables and their covariances with y. The covariance of x₁ (and by symmetry x₂, x₃) and of the irrelevant x₄ with y:', String.raw`\mathrm{Cov}(x_1, y) = 5.6\,(1 + 2\rho) = ${F(c1, 3)}, \qquad \mathrm{Cov}(x_4, y) = 3\cdot 5.6\,\rho_4 = ${F(c4, 3)}`],
        [`The lasso path is empty at the largest λ, and the variable most strongly correlated with y enters first. ${c4 > Math.abs(c1) ? 'Here this is the irrelevant x₄, because the negative correlation of the three true variables partly cancels their effects, while x₄ moves together with all three.' : 'Here the true variables enter first.'}`, String.raw`\lambda_{\max} = \max_j |\mathrm{Cov}(x_j, y)| = ${F(Math.max(Math.abs(c1), c4), 3)}`],
        ['According to Zhao and Yu (2006) and Zou (2006) the lasso can select the correct model only if the irrelevant variables cannot be “represented” too well with the relevant ones. Let S denote the true variables; the condition is:', String.raw`\big\|C_{S^cS}\,C_{SS}^{-1}\,\mathrm{sign}(\beta_S)\big\|_\infty \lt 1, \qquad \text{here } \frac{3\rho_4}{1 + 2\rho} = \frac{3\cdot ${F(r4, 2)}}{1 + 2\cdot ${sg(rho, 2)}} = ${F(eta, 3)}`],
        [eta >= 1 ? 'The indicator is larger than 1, so there is no λ at which exactly {x₁, x₂, x₃} would come out on an infinite sample: a small enough λ is needed to keep the true variables, but then x₄ stays in too. On a finite sample the noise sometimes luckily cancels this, so the proportion of the correct model is not zero, but it does not tend to 1 as the sample size grows either.' : 'The indicator is less than 1: on the lasso path there is a section of λ where exactly the true variables are active. Then on a large enough sample the lasso also selects well with a suitable λ.', null],
        [`Adaptive lasso: the weights are \\(\\hat w_j = 1/|\\hat\\beta_j|\\). The initial estimate is OLS, which is consistent, so on a large sample the weight of x₄ tends to infinity, while those of the true variables stay bounded; this restores the correct selection (oracle property). In the simulation the proportion of the correct model is ${pc(st.ao[1], 0)} with OLS weights and ${pc(st.l[1], 0)} with the lasso. The ridge weights of the code from class inherit an error similar to that of the lasso with strong shrinkage: the ridge also gives a lot of weight to x₄ if the true variables cancel each other (${pc(st.ar[1], 0)}).`, String.raw`\hat w_4 = \frac{1}{|\hat\beta_4^{\text{OLS}}|} \xrightarrow{\,n\to\infty\,} \infty, \qquad \hat w_{1,2,3} \to \frac{1}{5.6}`],
      ]);
    }
    go();
  }

  // ---------- 7. Következtetés Lasso után: naiv szelekció kontra post-double-selection ----------
  function vizPDS(root) {
    const f = frame(root, 'Treatment effect with many possible control variables: naive lasso selection versus post-double-selection', 'y = θ·d + Σ βⱼxⱼ + ε and d = Σ δⱼxⱼ + v, θ = 0.5. x₁…x₅ are confounders: they affect d strongly (δ) and y more weakly (β). x₆…x₁₀ affect only y, x₁₁…x₁₅ only d, and the other possible controls are irrelevant. On 100 simulated samples we compare four estimators: the naive single selection, post-double-selection, OLS run with all controls and the “oracle” OLS, which knows the true model.');
    const go = later(() => { f.out.innerHTML = '<span>simulation running…</span>'; setTimeout(upd, 30); });
    const sN = slider(f.ctr, { label: 'sample size n', min: 100, max: 400, step: 10, value: 200, format: n0 }, () => go());
    const sP = slider(f.ctr, { label: 'number of possible controls p', min: 20, max: 100, step: 5, value: 50, format: n0 }, () => go());
    const sCy = slider(f.ctr, { label: 'effect of the confounders on y β', min: 0, max: 0.6, step: 0.05, value: 0.25, format: n2 }, () => go());
    const sCd = slider(f.ctr, { label: 'effect of the confounders on d δ', min: 0.1, max: 1, step: 0.05, value: 0.5, format: n2 }, () => go());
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
      const M = [['naive', 'naive (single) selection', C2], ['pds', 'post-double-selection', C1], ['orac', 'oracle (true controls)', C3]].concat(fullOK ? [['full', 'OLS with all ' + p + ' controls', MUTED]] : []);
      const stats = {}; M.forEach(([k]) => { const v = est[k].filter(isFinite); stats[k] = { m: mean(v) - TH, s: sdev(v) }; });
      const allv = M.flatMap(([k]) => est[k]).filter(isFinite), x0 = Math.max(TH - 1, Math.min(...allv) - 0.02), x1 = Math.min(TH + 1, Math.max(...allv) + 0.02);
      const H = M.map(([k, , c]) => ({ k, c, h: hist(est[k].filter(isFinite), x0, x1, 28, R) })), ymax = Math.max(...H.map(h => h.h.max));
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [x0, x1], label: 'estimated θ', format: n2, ticks: 5 }, y: { domain: [0, ymax * 1.1], label: 'density (100 samples)', format: fa },
        legend: M.map(([, l, c]) => ({ label: l, color: c })).concat([{ label: 'true θ = 0.5', color: 'var(--text-primary)' }]),
        series: H.slice().reverse().map(h => ({ type: 'line', data: h.h.pts, color: h.c, width: h.k === 'pds' || h.k === 'naive' ? 2.4 : 1.6, name: M.find(q => q[0] === h.k)[1] }))
          .concat([{ type: 'vline', value: TH, color: 'var(--text-primary)', dash: '1 0', width: 1.4 }]),
        tooltip: (q, se) => `${se.name}<br>θ ≈ ${n2(q[0])}<br>density: ${n1(q[1])}` });
      Rp.innerHTML = hbarsHTML('The coverage of the 95% confidence interval (target: 95%)', M.map(([k, l, c]) => [l, cov[k], c, pc(cov[k], 0)]), 1)
        + hbarsHTML('Average bias (the length of the bar is |bias|; the sign is at the number)', M.map(([k, l, c]) => [l, Math.abs(stats[k].m), c, (stats[k].m >= 0 ? '+' : '−') + n3(Math.abs(stats[k].m))]), Math.max(0.05, ...M.map(([k]) => Math.abs(stats[k].m))))
        + hbarsHTML('The standard deviation of the estimates from sample to sample', M.map(([k, l, c]) => [l, stats[k].s, c, n3(stats[k].s)]), Math.max(...M.map(([k]) => stats[k].s)));
      const q = normInv(1 - 0.1 / Math.log(n) / (2 * p)), ovb = 5 * cy * cdd / (5 * cdd * cdd + 5 * cdd * cdd + 1);
      f.out.innerHTML = `<span>naive: bias <b>${sn(stats.naive.m)}</b>, coverage <b>${pc(cov.naive, 0)}</b></span><span>PDS: bias <b>${sn(stats.pds.m)}</b>, coverage <b>${pc(cov.pds, 0)}</b></span><span>confounders kept (of 5): naive <b>${n1(keep.naive)}</b>, PDS <b>${n1(keep.pds)}</b></span>${fullOK ? '' : '<span>OLS run with all controls cannot be estimated reliably here (p is too close to n)</span>'}`;
      explain(f.calc, null, [
        ['Here we choose the hyperparameter of the lasso not with cross-validation but with the theoretical (“plug-in”) rule of Belloni, Chernozhukov and Hansen: the penalty is just large enough that with a large probability no irrelevant variable gets in merely because of the noise. We estimate the noise standard deviation σ iteratively from the residuals of the selected model.', String.raw`\lambda = 1.1\cdot\hat\sigma\cdot\frac{\Phi^{-1}\big(1 - \tfrac{0.1}{2p\ln n}\big)}{\sqrt n}, \qquad p = ${p},\ n = ${n}:\ \ \Phi^{-1}(\cdot) = ${F(q, 3)}`],
        [`Naive single selection: we regress y on d and all the x so that we do not penalise d, then run OLS with the selected controls. The lasso only looks at how much a variable improves the prediction of y if d is already in. A confounder contributes to this only by approximately β = ${n2(cy)}, which is small compared with the penalty, so it is often left out (on average ${n1(keep.naive)} of the 5 stay in). The omitted variable bias, however, is large through the effect δ = ${n2(cdd)} on d:`, String.raw`\text{naive} \approx \frac{\mathrm{Cov}(d, \sum_{j \le 5}\beta x_j)}{\mathrm{Var}(d)} = \frac{5\beta\delta}{10\delta^2 + 1} = \frac{5\cdot ${F(cy, 2)}\cdot ${F(cdd, 2)}}{10\cdot ${F(cdd, 2)}^2 + 1} = ${F(ovb, 3)} \quad (\text{if all are left out})`],
        ['Post-double-selection (Belloni, Chernozhukov and Hansen, 2014): two separate lassos, one for y, the other for d, both on the x only. The lasso run for d finds the variables that strongly influence the treatment, that is, precisely the dangerous confounders. After this comes OLS with d and the union of the two selected sets:', String.raw`\hat S = \hat S_y \cup \hat S_d, \qquad y_i = \theta d_i + \sum_{j \in \hat S}\beta_j x_{ij} + \varepsilon_i \ \ (\text{OLS})`],
        [`Result on 100 samples: the bias of the naive estimator is ${sn(stats.naive.m)}, and the coverage of the 95% interval only ${pc(cov.naive, 0)}; the bias of PDS is ${sn(stats.pds.m)}, its coverage ${pc(cov.pds, 0)}. The standard deviation of PDS (${n3(stats.pds.s)}) is larger than that of the oracle (${n3(stats.orac.s)}), because it also includes the variables x₁₁…x₁₅, which explain only d, and these decrease the own variation of d beyond the controls.`, String.raw`\text{coverage} = \frac{1}{100}\#\big\{|\hat\theta - \theta| \le 1.96\cdot\widehat{\mathrm{se}}(\hat\theta)\big\}`],
        [fullOK ? `OLS run with all controls is unbiased (average deviation ${sn(stats.full.m)}), but with p = ${p} controls its standard deviation is ${n3(stats.full.s)}; as p approaches n this standard deviation explodes, and for p ≥ n OLS cannot even be computed. PDS handles this situation too, as long as the true model is sparse.` : `Since p = ${p} is too close to n = ${n}, OLS run with all controls gives no usable estimate here; PDS works in this case too, as long as the true model is sparse.`, null],
      ]);
    }
    go();
  }

  KT.topicsEn['oko/lasso'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        lam: ['λ (penalty parameter)', 'The strength of the penalty. λ = 0: OLS; large λ: every coefficient is close to zero. In the scaling of the course we add it to the sum of squared errors, in glmnet to 1/(2n) times that.'],
        lammin: ['λ_min', 'The penalty minimising the cross-validation error: optimal for prediction.'],
        lam1se: ['λ_1se', 'The largest λ whose CV error is still within the minimum plus one standard error: a simpler model with nearly the same predictive power.'],
        lam12: ['λ₁, λ₂ (elastic net)', 'The separate weights of the quadratic and the absolute value penalty in the objective function of the elastic net.'],
        alpha: ['α (mixing proportion, glmnet)', 'The proportion of the L1 part in the penalty of the elastic net: α = 1 lasso, α = 0 ridge, a value in between elastic net. (In this chapter it is not the significance level.)'],
        beta: ['β, βⱼ (regression coefficient)', 'The true coefficient of explanatory variable j; β₀ is the intercept, β_S the vector of the true non-zero coefficients.'],
        bhat: ['estimated coefficient', 'The coefficient given by the estimator (OLS, ridge, lasso, adaptive lasso); the superscript indicates the method.'],
        b: ['b (estimated coefficient)', 'In the orthonormal example the OLS estimate, which the penalised methods transform; in the example with correlated variables the two estimated coefficients.'],
        w: ['ŵⱼ (adaptive weight)', 'The penalty weight of the adaptive lasso by coefficient, 1/|initial estimate|^γ. Small initial estimate: large weight, strong penalty.'],
        gamma: ['γ (exponent of the adaptive weight)', 'The second hyperparameter of the adaptive lasso; according to Zou positive, typically 0.5, 1 or 2.'],
        sigma: ['σ (standard deviation of the noise)', 'The standard deviation of the error term ε: the unavoidable part of the prediction error is σ².'],
        sigmahat: ['estimate of σ', 'The estimate of the standard deviation of the noise from the residuals of the selected model; the plug-in λ is proportional to this.'],
        rho: ['ρ (correlation)', 'Correlation between explanatory variables; ρ₄ is the correlation of the irrelevant x₄ with the true variables.'],
        theta: ['θ (treatment effect)', 'The causal effect of the treatment d on y; the aim is its estimate and confidence interval.'],
        thetahat: ['estimate of θ', 'The estimate of the treatment effect obtained from OLS, with the selected control variables.'],
        delta: ['δ (the model of the treatment)', 'The effect of the control variables on the treatment d: d = xᵀδ + v.'],
        x: ['x (explanatory variable)', 'xᵢⱼ: variable j of observation i; xᵢ is the vector of variables of observation i.'],
        y: ['y (dependent variable)', 'The variable to be predicted or explained; y₀ is a new observation.'],
        d: ['d (treatment)', 'The treatment variable whose effect is measured by θ.'],
        v: ['v (noise of the treatment)', 'The part of the treatment d not explained by the controls.'],
        eps: ['ε (error term)', 'Noise not explained by the model and independent of the explanatory variables.'],
        n: ['n (sample size)', 'The number of observations.'],
        p: ['p (number of variables)', 'The number of possible explanatory variables (controls); in high dimension p is comparable with n or larger.'],
        K: ['K (number of folds)', 'In cross-validation we divide the sample into this many parts; typically 5 or 10.'],
        S: ['S (the true model)', 'The set of the variables with a non-zero coefficient; S^c is the other (irrelevant) variables.'],
        Shat: ['estimated set of variables', 'The variables selected by the lasso; S_y from the lasso run for y, S_d from the one for d.'],
        C: ['C (blocks of the correlation matrix)', 'C_SS is the correlation matrix of the true variables among themselves, C_{S^cS} that between the irrelevant and the true variables.'],
        soft: ['S(z, t) (soft thresholding)', 'sign(z)·max(|z| − t, 0): a z with an absolute value smaller than t becomes zero, and the larger ones are pushed by t towards zero.'],
        fhat: ['estimated prediction function', 'The model estimated on the training sample; f^(−k) is estimated without fold k.'],
        f: ['f(x) (true relationship)', 'The conditional expected value E(y | x), which the model tries to approximate.'],
        cv: ['CV(λ) (cross-validation error)', 'The average of the validation MSEs of the K folds with the given λ.'],
        mse: ['MSE', 'Mean squared error: the average of the squares of the prediction errors.'],
        rmse: ['RMSE', 'The square root of the MSE, in the unit of measurement of y.'],
        rss: ['RSS', 'Residual sum of squares: the sum of the squared errors, Σ(yᵢ − ŷᵢ)².'],
        aic: ['AIC (Akaike)', '2k − 2 ln L: fit penalised with the number of parameters; it optimises for prediction.'],
        bic: ['BIC (Schwarz)', 'k ln n − 2 ln L: a stronger penalty, on a large sample it chooses the true model (consistent).'],
        lnL: ['ln L (log-likelihood)', 'The maximised log-likelihood; with a normal error −(n/2)(ln(2π·RSS/n) + 1).'],
        se: ['SE (standard error)', 'The standard error of the estimate of the CV error: the standard deviation of the fold MSEs divided by √K.'],
        rj: ['r_j (partial covariance)', 'The covariance of the standardised variable j and the partial residual (y minus the estimated effect of the other variables); the coordinatewise step thresholds this.'],
        Phi: ['Φ⁻¹ (normal quantile)', 'The inverse of the standard normal distribution function.'],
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
        ['adaptive lasso', 'Adaptive lasso', 'Zou (2006): the lasso with weights by coefficient, ŵⱼ = 1/|initial estimate|^γ. With a suitable λ it has the oracle property.'],
        ['elastic net', 'Elastic net', 'Zou and Hastie (2005): a mixture of the ridge and the lasso penalty; it selects correlated variables as a group.'],
        ['Lasso', 'Lasso', 'Least Absolute Shrinkage and Selection Operator (Tibshirani 1996): sum of squared errors + λΣ|βⱼ|. It shrinks and selects.'],
        ['lassos', 'Lasso', 'Least Absolute Shrinkage and Selection Operator (Tibshirani 1996): sum of squared errors + λΣ|βⱼ|. It shrinks and selects.'],
        ['Ridge', 'Ridge regression', 'Hoerl and Kennard (1970): sum of squared errors + λΣβⱼ²; closed form (XᵀX + λI)⁻¹Xᵀy. It shrinks, does not select.'],
        ['cross-validat', 'Cross-validation', 'Dividing the sample into K parts; we use every part once for validation, fit on the others, and average the errors.'],
        ['overfitting', 'Overfitting', 'The model learns the noise of the training sample too: its error is small there and large on new data.'],
        ['regularisation path', 'Regularisation path', 'The coefficients as a function of λ, from the largest λ (every coefficient is zero) to the smallest.'],
        ['regularisation', 'Regularisation', 'Adding a penalty term to the objective function, which makes large coefficients expensive; it gives a large decrease of the variance for a small bias.'],
        ['sparsity', 'Sparsity', 'The assumption that of the many possible variables only a few have a non-zero coefficient.'],
        ['oracle', 'Oracle property', 'On a large sample it selects the true variables, and estimates their coefficients as if we knew the true model in advance.'],
        ['irrepresentable', 'Irrepresentable condition', 'Zhao and Yu (2006): ‖C_{S^cS} C_SS⁻¹ sign(β_S)‖∞ < 1. The (nearly) necessary condition of the selection consistency of the lasso.'],
        ['soft thresholding', 'Soft thresholding', 'sign(z)(|z| − t)₊: the one-variable solution of the lasso; it sets small values to zero and shrinks large ones by t.'],
        ['coordinatewise', 'Coordinatewise optimisation', 'It updates one coefficient at a time and fixes the others; the algorithm of glmnet.'],
        ['post-double-selection', 'Post-double-selection', 'Belloni, Chernozhukov and Hansen (2014): lasso for y and for the treatment too, then OLS with the union of the two selected sets; valid inference about the treatment effect.'],
        ['glmnet', 'glmnet (R package)', 'The package of Friedman, Hastie and Tibshirani for the fast computation of the whole path of the lasso, ridge and elastic net; cv.glmnet: cross-validation.'],
        ['hyperparameter', 'Hyperparameter', 'A setting of the model that is not estimated but chosen (λ, α, γ), typically with cross-validation.'],
        ['standardiz', 'Standardisation', 'Subtracting the mean of the variables and dividing by the standard deviation, so that the penalty affects every variable equally.'],
        ['best subset', 'Best subset', 'It chooses the best of all 2^p combinations of variables (according to validation, AIC, BIC); L0 penalty.'],
        ['one standard error', 'One standard error rule', 'The largest λ whose CV error is within the minimum + 1 SE; it gives a simpler model.'],
        ['validation sample', 'Validation sample', 'The part put aside for model selection; we measure the prediction error of the various models on this.'],
        ['training sample', 'Training sample', 'The part of the sample on which we estimate the parameters of the model.'],
        ['test sample', 'Test sample', 'The part put aside for the final, one-off evaluation, which we do not touch during model selection.'],
        ['confounder', 'Confounder', 'A variable that affects both the treatment and the outcome; leaving it out biases the estimate of the treatment effect.'],
        ['plug-in', 'Plug-in λ', 'A penalty chosen with a theoretical rule (not with cross-validation): 1.1·σ·Φ⁻¹(1 − 0.1/(2p·ln n))/√n (on the glmnet scale).'],
        ['Frisch–Waugh–Lovell', 'Frisch–Waugh–Lovell theorem', 'The OLS estimate of a coefficient is the same as the regression of the residuals of the dependent variable and of the given explanatory variable on the other variables.'],
        ['Neyman orthogonality', 'Neyman orthogonality', 'The estimating function is insensitive to small errors of the nuisance parameters (here the effects of the controls); the basis of double machine learning.'],
        ['double machine learning', 'Double machine learning', 'Chernozhukov et al.: valid inference with nuisance parts estimated by machine learning, using an orthogonal estimating function and sample splitting.'],
        ['grouping property', 'Grouping property', 'The elastic net assigns nearly the same coefficient to strongly correlated variables.'],
        ['beta-min', 'Beta-min condition', 'The absolute value of the true non-zero coefficients must not be much smaller than the level of the noise and the penalty, otherwise they cannot be distinguished from zero.'],
        ['NP-hard', 'NP-hard problem', 'A problem for which no algorithm with a running time polynomial in the size is known; finding the best subset is like this.'],
        ['omitted variable', 'Omitted variable bias', 'If a variable affecting y and correlated with the explanatory variable is left out, the coefficient of the explanatory variable takes up its effect too.'],
        ['Monte Carlo', 'Monte Carlo simulation', 'Examining the properties of a procedure on many samples generated from a known model.'],
        ['information leakage', 'Information leakage (data leakage)', 'The information of the validation or test data gets into the training (for example with joint standardisation), so the error is too optimistic.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizPoly(c.querySelector('#viz-poly')); vizThresh(c.querySelector('#viz-thresh')); vizPath(c.querySelector('#viz-path')); vizCompare(c.querySelector('#viz-cmp'));
      vizGroup(c.querySelector('#viz-group')); vizZou(c.querySelector('#viz-zou')); vizPDS(c.querySelector('#viz-pds'));
      wireJumps(c);
    },
  };
})();
