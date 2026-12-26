/* English version of js/topics/aring-randommatrix.js. Same sections, ids and calculations as the Hungarian original. */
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
  // ---------- numerika: szimmetrikus sajátérték-feladat (Householder-tridiagonalizálás + implicit QL, a JAMA alapján) ----------
  function symEig(A0, vec) {
    const n = A0.length, V = A0.map(r => Float64Array.from(r)), d = new Float64Array(n), e = new Float64Array(n);
    for (let j = 0; j < n; j++) d[j] = V[n - 1][j];
    for (let i = n - 1; i > 0; i--) {
      let scale = 0, h = 0;
      for (let k = 0; k < i; k++) scale += Math.abs(d[k]);
      if (scale === 0) { e[i] = d[i - 1]; for (let j = 0; j < i; j++) { d[j] = V[i - 1][j]; V[i][j] = 0; V[j][i] = 0; } }
      else {
        for (let k = 0; k < i; k++) { d[k] /= scale; h += d[k] * d[k]; }
        let f = d[i - 1], g = Math.sqrt(h); if (f > 0) g = -g;
        e[i] = scale * g; h -= f * g; d[i - 1] = f - g;
        for (let j = 0; j < i; j++) e[j] = 0;
        for (let j = 0; j < i; j++) { f = d[j]; V[j][i] = f; g = e[j] + V[j][j] * f; for (let k = j + 1; k <= i - 1; k++) { g += V[k][j] * d[k]; e[k] += V[k][j] * f; } e[j] = g; }
        f = 0; for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; }
        const hh = f / (h + h); for (let j = 0; j < i; j++) e[j] -= hh * d[j];
        for (let j = 0; j < i; j++) { f = d[j]; g = e[j]; for (let k = j; k <= i - 1; k++) V[k][j] -= (f * e[k] + g * d[k]); d[j] = V[i - 1][j]; V[i][j] = 0; }
      }
      d[i] = h;
    }
    if (vec) {
      for (let i = 0; i < n - 1; i++) {
        V[n - 1][i] = V[i][i]; V[i][i] = 1; const h = d[i + 1];
        if (h !== 0) { for (let k = 0; k <= i; k++) d[k] = V[k][i + 1] / h;
          for (let j = 0; j <= i; j++) { let g = 0; for (let k = 0; k <= i; k++) g += V[k][i + 1] * V[k][j]; for (let k = 0; k <= i; k++) V[k][j] -= g * d[k]; } }
        for (let k = 0; k <= i; k++) V[k][i + 1] = 0;
      }
      for (let j = 0; j < n; j++) { d[j] = V[n - 1][j]; V[n - 1][j] = 0; }
      V[n - 1][n - 1] = 1;
    } else for (let j = 0; j < n; j++) d[j] = V[j][j];
    e[0] = 0;
    for (let i = 1; i < n; i++) e[i - 1] = e[i]; e[n - 1] = 0;
    let f = 0, tst1 = 0; const eps = Math.pow(2, -52);
    for (let l = 0; l < n; l++) {
      tst1 = Math.max(tst1, Math.abs(d[l]) + Math.abs(e[l]));
      let m = l; while (m < n) { if (Math.abs(e[m]) <= eps * tst1) break; m++; }
      if (m > l) {
        let iter = 0;
        do {
          let g = d[l], p = (d[l + 1] - g) / (2 * e[l]), r = Math.hypot(p, 1); if (p < 0) r = -r;
          d[l] = e[l] / (p + r); d[l + 1] = e[l] * (p + r); const dl1 = d[l + 1]; let h = g - d[l];
          for (let i = l + 2; i < n; i++) d[i] -= h; f += h;
          p = d[m]; let c = 1, c2 = c, c3 = c; const el1 = e[l + 1]; let s = 0, s2 = 0;
          for (let i = m - 1; i >= l; i--) {
            c3 = c2; c2 = c; s2 = s; g = c * e[i]; h = c * p; r = Math.hypot(p, e[i]); e[i + 1] = s * r; s = e[i] / r; c = p / r; p = c * d[i] - s * g; d[i + 1] = h + s * (c * g + s * d[i]);
            if (vec) for (let k = 0; k < n; k++) { h = V[k][i + 1]; V[k][i + 1] = s * V[k][i] + c * h; V[k][i] = c * V[k][i] - s * h; }
          }
          p = -s * s2 * c3 * el1 * e[l] / dl1; e[l] = s * p; d[l] = c * p;
        } while (Math.abs(e[l]) > eps * tst1 && ++iter < 60);
      }
      d[l] += f; e[l] = 0;
    }
    const idx = Array.from(d, (v, i) => i).sort((a, b) => d[b] - d[a]);   // csökkenő sorrend
    return { val: idx.map(i => d[i]), vec: vec ? idx.map(i => Float64Array.from(V, row => row[i])) : null };
  }
  // Cholesky-felbontás (Σ = L·Lᵀ), megoldás és mintakovariancia
  function chol(A) { const n = A.length, L = A.map(() => new Float64Array(n));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; if (i === j) { if (s <= 0) return null; L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j]; }
    return L; }
  function cholSolve(L, b) { const n = L.length, y = new Float64Array(n), x = new Float64Array(n);
    for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i][k] * y[k]; y[i] = s / L[i][i]; }
    for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k]; x[i] = s / L[i][i]; }
    return x; }
  // X: T sor, N oszlop; a mintakovariancia (átlag levonásával, T − 1-gyel osztva, vagy ismert 0 átlaggal T-vel)
  function sampleCov(X, demean) { const T = X.length, N = X[0].length, m = new Float64Array(N), S = Array.from({ length: N }, () => new Float64Array(N));
    if (demean) { X.forEach(r => { for (let i = 0; i < N; i++) m[i] += r[i] / T; }); }
    const z = new Float64Array(N);
    X.forEach(r => { for (let i = 0; i < N; i++) z[i] = r[i] - m[i]; for (let i = 0; i < N; i++) { const zi = z[i], Si = S[i]; for (let j = 0; j <= i; j++) Si[j] += zi * z[j]; } });
    const dv = demean ? T - 1 : T; for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) { S[i][j] /= dv; S[j][i] = S[i][j]; }
    return S; }
  const matVec = (A, x) => A.map(r => r.reduce((s, v, j) => s + v * x[j], 0));
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  // minimum-variancia súlyok: Σ⁻¹1 / (1ᵀΣ⁻¹1)
  function gmv(S) { const L = chol(S); if (!L) return null; const x = cholSolve(L, new Float64Array(S.length).fill(1)), s = x.reduce((a, v) => a + v, 0); return x.map(v => v / s); }
  const quadForm = (S, w) => dot(w, matVec(S, w));
  // Marchenko–Pastur-sűrűség (σ² skálával): a nem nulla sajátértékek sűrűsége, N-nel normálva
  function mpDens(l, r, s2 = 1) { const lm = s2 * (1 - Math.sqrt(r)) ** 2, lp = s2 * (1 + Math.sqrt(r)) ** 2; if (l <= lm || l >= lp) return 0; return Math.sqrt((lp - l) * (l - lm)) / (2 * Math.PI * r * s2 * l); }
  // faktormodell: egy piaci faktor és k szektor; a valódi korrelációs mátrix és egy szimulált T × N hozamminta
  function factorCorr(N, k, rm, rs) { const C = Array.from({ length: N }, () => new Float64Array(N)), sec = i => i % k;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) C[i][j] = i === j ? 1 : rm + (sec(i) === sec(j) ? rs : 0); return C; }
  function factorSample(g, N, T, k, rm, rs) { const a = Math.sqrt(rm), b = Math.sqrt(rs), c = Math.sqrt(1 - rm - rs), X = [];
    for (let t = 0; t < T; t++) { const M = normal(g), S = []; for (let s = 0; s < k; s++) S.push(normal(g)); const row = new Float64Array(N); for (let i = 0; i < N; i++) row[i] = a * M + b * S[i % k] + c * normal(g); X.push(row); }
    return X; }

  const DEALS = {
    short: { w: 960, h: 330, aria: 'The participants of short selling',
      nodes: { L: party(150, 70, 'Lender', 'custodian, pension fund', 'bank', 220), B: party(480, 70, 'Investor', 'negative weight in the portfolio', 'me', 220),
        P: party(810, 70, 'Exchange (buyers)', 'liquid market', 'mkt', 200), K: party(480, 260, 'Clearing house / broker', 'margin management', 'cp', 240) },
      edges: [{ from: 'L', to: 'B', label: 'borrowed share', color: 'c1', lane: -1 }, { from: 'B', to: 'L', label: 'lending fee + compensation for the dividend', color: 'c2', lane: -1 },
        { from: 'B', to: 'P', label: 'sale today, at price P₀', color: 'c1', lane: -1 }, { from: 'P', to: 'B', label: 'sale proceeds (cash)', color: 'c4', lane: -1 },
        { from: 'B', to: 'K', label: 'margin (collateral)', color: 'muted', lane: 0, dash: '4 3' }],
      caption: 'Short selling: the investor borrows a share, sells it in the market, then buys it back later and returns it to the lender. If the price has fallen in the meantime, the investor gains (P₀ − P₁); if it has risen, the investor loses, in principle without limit. The negative weights of the Markowitz model are such positions; the model assumes that this can be done without cost and without limit.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Price Fluctuations · Chapter 6</p>
  <h1>Random matrices: how much noise is there in the covariance matrix?</h1>
  <p class="hero-lead">For a portfolio of 100 shares 5050 covariances have to be estimated, and typically we have only a few hundred daily returns. The estimated matrix is therefore full of noise, and portfolio optimisation magnifies exactly this noise, because it uses the inverse of the matrix. Random matrix theory tells us what the spectrum of a purely random matrix looks like: what differs from this is signal (market, sectors), what falls inside it is noise.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{f_{\text{MP}}(\lambda) = \frac{\sqrt{(\lambda_+ - \lambda)(\lambda - \lambda_-)}}{2\pi r\lambda}, \quad \lambda_\pm = (1 \pm \sqrt r)^2} \qquad \htmlClass{c-prem}{q_0 \approx \Big(1 - \frac{N}{T}\Big)^{-1/2}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>Marchenko–Pastur: the distribution of the eigenvalues of pure noise, r = N/T</span><span><i class="c-prem-bg"></i>this many times larger is the true standard deviation of the estimated minimum variance portfolio than the theoretical one</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-wigner"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 58 A 50 50 0 0 1 110 58" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 58 H110" stroke="currentColor" stroke-width="1.5" opacity=".6"/></svg><b>1. Wigner</b><span>semicircle law</span></a></li>
    <li><a href="#c-mp"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M18 58 C 22 10, 40 12, 60 30 S 100 56, 108 58" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 58 H110" stroke="currentColor" stroke-width="1.5" opacity=".6"/></svg><b>2. Marchenko–Pastur</b><span>the noise of the sample covariance</span></a></li>
    <li><a href="#c-piac"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="12" y="30" width="8" height="28" fill="currentColor" opacity=".5"/><rect x="22" y="20" width="8" height="38" fill="currentColor" opacity=".5"/><rect x="32" y="36" width="8" height="22" fill="currentColor" opacity=".5"/><rect x="66" y="46" width="8" height="12" fill="var(--hero-accent)"/><rect x="100" y="50" width="8" height="8" fill="var(--hero-accent)"/></svg><b>3. Market data</b><span>market, sectors, noise</span></a></li>
    <li><a href="#c-markowitz"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M110 8 C 40 16, 30 40, 34 40 C 30 40, 40 60, 110 62" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="34" cy="40" r="4" fill="currentColor"/></svg><b>4. Markowitz</b><span>minimum variance</span></a></li>
    <li><a href="#c-q0"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 60 54, 90 44, 104 8" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M108 4 V62" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" opacity=".6"/></svg><b>5. The estimation error</b><span>q0 and the sample size</span></a></li>
    <li><a href="#c-szures"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 H60" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M60 50 L66 20 H110" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>6. Spectrum filtering</b><span>averaging out the noise</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-wigner">Wigner</a><a href="#c-mp">Marchenko–Pastur</a><a href="#c-piac">Market spectrum</a><a href="#c-markowitz">Markowitz</a><a href="#c-q0">Estimation error</a><a href="#c-szures">Filtering</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The basics of the CAPM and the efficient frontier are in the <a href="#/bnp/capm">CAPM</a> chapter, index tracking regularised with LASSO in the <a href="#/aring/lasso">LASSO</a> chapter, and CVaR minimisation in the <a href="#/aring/varcvar">VaR and CVaR</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Eigenvalue and eigenvector</b><i>stretching without turning</i><p>For a square matrix A, $Av = \lambda v$: A only stretches the vector in the direction v, λ times. The eigenvalues of a symmetric matrix are real, and its eigenvectors can be chosen perpendicular to one another. For a covariance matrix λ is the variance of the portfolio whose weights are the elements of v.</p></div>
  <div><b>Spectral decomposition</b><i>a matrix from its eigenvectors</i><p>A symmetric matrix can be written in the form $A = \sum_l \lambda_l v^{(l)}v^{(l)T}$. The inverse has the same vectors but reciprocal eigenvalues: $A^{-1} = \sum_l \lambda_l^{-1}v^{(l)}v^{(l)T}$. So the small eigenvalues are the largest in the inverse.</p></div>
  <div><b>Spectrum and empirical spectral distribution</b><i>the set of eigenvalues</i><p>The spectrum is the set of the eigenvalues. The empirical spectral distribution puts a weight of 1/N on every eigenvalue: $\frac1N\sum_i\delta_{\lambda_i}$. This is a random probability measure, and for a large N it can tend to a deterministic limit.</p></div>
  <div><b>Random matrix</b><i>random elements</i><p>A matrix whose elements are random variables (a measurable mapping into the space of matrices). Its eigenvalues are random too; it is hard to describe them one by one, but the distribution of all of them together (the spectrum) is surprisingly regular in large sizes.</p></div>
  <div><b>Wigner matrix</b><i>symmetric noise</i><p>A symmetric $N \times N$ matrix whose elements on and above the main diagonal are independent, identically distributed, with expected value 0 and standard deviation 1.</p></div>
  <div><b>Wishart matrix</b><i>sample covariance of pure noise</i><p>$W = X^TX/T$, where X is a matrix of size $T \times N$ consisting of independent elements with expected value 0 and standard deviation 1. This is the sample covariance matrix if the true covariance matrix is the identity matrix (every asset is independent and has the same standard deviation).</p></div>
  <div><b>Aspect ratio</b><i>assets per observation</i><p>$r = N/T$: the number of variables (assets) divided by the number of observations (days). Classical statistics examines the case $r \to 0$ (N fixed, T grows); in financial practice r is not small, so the limit of random matrix theory, where N and T grow together, is more realistic.</p></div>
  <div><b>Weak convergence</b><i>convergence of distributions</i><p>A sequence of measures (distributions) converges weakly if the integral of every bounded, continuous function converges. Here it means: the histogram of the eigenvalues fits a fixed density function better and better.</p></div>
  <div><b>Method of moments</b><i>a distribution from its moments</i><p>The k-th moment of a distribution is $\int x^k d\nu$. If the moments converge, and the moments of the limit determine the distribution uniquely (Carleman condition), then the distributions converge too. For matrices $\frac1N\sum\lambda_i^k = \frac1N\mathrm{tr}(A^k)$, which can be calculated from the elements.</p></div>
  <div><b>Global minimum variance portfolio (GMV)</b><i>the smallest possible risk</i><p>The portfolio with a total weight of 1 whose variance is the smallest possible. It depends only on the covariance matrix and not on the expected returns, so it is the cleanest case for examining the effect of estimation error.</p></div>
  <div><b>Short selling</b><i>selling what we have borrowed</i><p>Selling a borrowed security with the intention of buying it back cheaper later. The portfolio weight is negative. Optimisation can give negative weights too; in practice these come with costs and constraints.</p></div>
  <div><b>Estimation error and q0</b><i>the price of not knowing Σ</i><p>The true risk of the “optimal” portfolio calculated with estimated parameters is larger than that of the real optimum. $q_0 \ge 1$ is the ratio of these, measured in standard deviation (Pafka–Kondor).</p></div>
</div>

<h3>A little history</h3>
<p>Random matrices appeared in statistics: in 1928 John Wishart determined the distribution of the covariance matrix of a normal sample. The spectrum of large matrices began to be studied by Eugene Wigner in the 1950s, to describe the energy levels of heavy atomic nuclei: the Hamiltonian was too complicated, so Wigner replaced it with a random symmetric matrix, and the statistics of the levels agreed surprisingly well with the measurements. Vladimir Marchenko and Leonid Pastur gave the limiting distribution of the spectrum of Wishart matrices in 1967.</p>
<p>The theory arrived in finance in 1999: Laloux, Cizeau, Bouchaud and Potters, and also Plerou and co-authors, showed that in the correlation matrix of the shares of the S&amp;P 500 the great majority of the eigenvalues fall inside the Marchenko–Pastur region, that is, they cannot be distinguished from pure noise. Only one large eigenvalue (the market) and a few medium ones (sectors) stick out. The effect on portfolio optimisation was examined by Szilárd Pafka and Imre Kondor (2002–2004); the q0 measure and the $(1 - N/T)^{-1/2}$ rule come from them, and the doctoral thesis of István Varga-Haszonits (2009) summarised the instability of risk measures.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Pure noise has a shape too</strong><p>If we estimate a covariance matrix from 200 daily returns of 100 independent assets, the true eigenvalues are all 1, yet the estimated ones are scattered between 0.09 and 2.9. This is the Marchenko–Pastur region: what falls in it cannot be distinguished from noise.</p></div>
  <div class="tile t2"><strong>The inverse magnifies the noise</strong><p>Optimisation uses the inverse of the covariance matrix, where the smallest (and most underestimated) eigenvalues are the largest. The estimated “optimal” portfolio therefore builds exactly on the noise, and its true risk is larger than expected.</p></div>
  <div class="tile t3"><strong>Filtering: keeping the signal</strong><p>We keep the eigenvalues above the Marchenko–Pastur region (market, sectors) and replace the others with their average. The filtered matrix is more stable, and it is invertible even if there are more assets than observations.</p></div>
</div>

<h3>The assumptions of the method, and why they are needed</h3>
<div class="assume">
<p><b>1. The matrix elements are independent, with expected value 0 and the same (finite) standard deviation.</b> This is how the Wigner and the Marchenko–Pastur theorems are stated. If the elements are not independent (returns move together with the market), eigenvalues sticking out of the spectrum appear; it is exactly from these that we recognise the true structure. The theory therefore gives the null hypothesis: this is what the spectrum would look like if there were no dependence.</p>
<p><b>2. The moments are finite.</b> The proof builds on the moments. If the elements have a stable distribution with infinite variance (this is one model of fat-tailed returns), the limiting distribution is not bounded but has a polynomial tail: instead of the semicircle or the Marchenko–Pastur band very large eigenvalues appear too.</p>
<p><b>3. N and T grow together, in a fixed ratio.</b> If N is fixed and T → ∞, the sample covariance is consistent, and the spectrum tends to that of the identity matrix. If T is fixed and N → ∞, the spectrum degenerates (the weight of the zero eigenvalue tends to one). There is a non-trivial limit only with $N/T \to r$; finite-sample numbers are described well by this approximation.</p>
<p><b>4. The returns are stationary over time.</b> A covariance matrix can be estimated from the data of T days only if it does not change in the meantime. In practice accuracy would need a longer window and stationarity a shorter one; this contradiction makes portfolio optimisation unstable from the outset.</p>
<p><b>5. Portfolio optimisation assumes an ideal market.</b> Any (even a negative) quantity can be bought, the market is liquid (our trading does not move the price), and there is no transaction cost. The estimation error is considerable even so; in reality costs and constraints make the situation worse.</p>
<p><b>6. For the q0 analysis: normal, independent observations and known expected values.</b> The $(1 - N/T)^{-1/2}$ rule comes from such simulations (and from the Marchenko–Pastur theorem). With fat-tailed or time-dependent returns the error can be even larger, and the estimation of the expected returns causes further, often even larger uncertainty.</p>
</div>
</section>

<section class="sec" id="c-wigner">
<h2><span class="num">1</span>The Wigner matrix and the semicircle law</h2>
<p>Let us take a large, symmetric matrix with independent, standard normal elements. Its eigenvalues are roughly between $\pm 2\sqrt N$, so divided by $2\sqrt N$ they fall in the interval [−1, 1]. According to Wigner's theorem the histogram of the eigenvalues then tends to a density with the shape of a semicircle, and this limit does not depend on the distribution of the elements, only on their having expected value 0, standard deviation 1 and finite moments. This is the “central limit theorem” of random matrix theory.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Wigner matrix</span>$$X = X^T, \quad X_{ij} \ (i \le j) \text{ independent}, \quad E X_{ij} = 0, \ \mathrm{Var}\,X_{ij} = 1$$<p>The eigenvalues: $\lambda_1, \dots, \lambda_N$. The scaled empirical spectral distribution is $\nu_N = \frac1N\sum_i\delta_{\lambda_i/(2\sqrt N)}$.</p></div>
  <div class="fcard"><span class="flabel">Semicircle law (Wigner, 1955)</span>$$\nu_N \Rightarrow \nu, \qquad \frac{d\nu}{d\lambda} = \frac{2}{\pi}\sqrt{1 - \lambda^2}, \quad -1 \lt \lambda \lt 1$$<p>The weak convergence holds almost surely as N → ∞.</p></div>
  <div class="fcard"><span class="flabel">The moments of the semicircle</span>$$\int\lambda^{2k}d\nu = \frac{C_k}{4^k}, \qquad C_k = \frac{1}{k + 1}\binom{2k}{k} = 1, 2, 5, 14, 42, \dots$$<p>The odd moments are 0. $C_k$ are the Catalan numbers: this is how many “non-crossing pairings” 2k points have.</p></div>
</div>
<details class="derive"><summary>The idea of the proof: moments, traces and the Catalan numbers</summary>
<p><b>1. Moment = trace.</b> The k-th moment of the scaled spectrum can be calculated from the trace of the matrix power: $Y_{Nk} = \int x^k d\nu_N = \frac{1}{N}\sum_i\Big(\frac{\lambda_i}{2\sqrt N}\Big)^k = \frac{1}{N(2\sqrt N)^k}\mathrm{tr}(X^k)$, and $\mathrm{tr}(X^k) = \sum_{i_1, \dots, i_k}X_{i_1i_2}X_{i_2i_3}\cdots X_{i_ki_1}$, that is, a sum over closed paths of k steps on the vertices $\{1, \dots, N\}$.</p>
<p><b>2. The second moment.</b> $E\,\mathrm{tr}(X^2) = \sum_{i,j}E X_{ij}^2 = N^2$, so $E Y_{N2} = N^2/(N\cdot 4N) = 1/4$, which is the second moment of the semicircle ($C_1/4 = 1/4$). This shows the reason for the $2\sqrt N$ scaling: the mean square of the eigenvalues is N, so their order of magnitude is $\sqrt N$.</p>
<p><b>3. Higher moments.</b> The expected value of a path is non-zero only if it passes along each of its edges at least twice (otherwise an independent factor with expected value 0 remains). The dominant paths are those that pass along each edge exactly twice, with the edges forming a tree: these have k/2 + 1 different vertices, so their number is roughly $N^{k/2 + 1}$ times the number of the trees. The number of such paths of length k = 2m (plane trees) is exactly $C_m$, so $E Y_{N,2m} \to C_m/4^m$. The number of all other paths is of order $N^{k/2}$ at most, so they vanish as 1/N.</p>
<p><b>4. Almost sure convergence.</b> With a similar calculation $\mathrm{Var}(Y_{Nk}) \le c_k/N^2$. According to the Chebyshev inequality and the Borel–Cantelli lemma $P(|Y_{Nk} - EY_{Nk}| \gt N^{-1/4} \text{ infinitely often}) = 0$, because $\sum_N c_kN^{1/2}/N^2 \lt \infty$. So every moment converges almost surely.</p>
<p><b>5. From moments to the distribution (Carleman).</b> The sequence $\nu_N$ is tight (the second moments are bounded), so every subsequence has a convergent subsequence, and the moments of their limits are the moments of the semicircle. If $\sum_k \mu_{2k}^{-1/(2k)} = \infty$ (Carleman condition), at most one distribution belongs to these moments; the semicircle has bounded support, so the condition holds. The characteristic function then follows from its Taylor series, and the limit is uniquely the semicircle.</p>
<p><b>6. Generalisations.</b> The proof does not use normality: it is enough if the elements have expected value 0, standard deviation 1 and all their moments are finite (in fact even less is enough). For elements with infinite variance (stable ones), however, the limiting distribution is not bounded and has a polynomial tail: this can be tried on the chart with the Cauchy elements.</p>
</details>
<div class="viz" id="viz-wigner"></div>
</section>

<section class="sec" id="c-mp">
<h2><span class="num">2</span>The Wishart matrix and the Marchenko–Pastur distribution</h2>
<p>In finance we work not with symmetric noise matrices but with covariance matrices. If we observe N assets for T days, and the returns are independent and standardised (the true covariance matrix is the identity matrix), then the estimated covariance matrix is the Wishart matrix. Every element of it is estimated well if T is large: the main diagonal fluctuates around 1 and the other elements around 0 with a standard deviation of $1/\sqrt T$. The eigenvalues, however, do not concentrate around 1 but are scattered over a wide band, and the width of the band depends only on the ratio $r = N/T$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The elements of the Wishart matrix</span>$$W = \frac{1}{T}X^TX, \quad E W_{ij} = \delta_{ij}, \quad \mathrm{Var}\,W_{ij} = \frac{1 + (\kappa - 2)\delta_{ij}}{T}$$<p>X has size $T \times N$, its elements are independent, with expected value 0 and standard deviation 1; $\kappa = E X_{ij}^4$ (3 for the normal).</p></div>
  <div class="fcard"><span class="flabel">Marchenko–Pastur theorem (1967)</span>$$\frac{1}{N}\sum_i\delta_{\lambda_i} \Rightarrow f_{\text{MP}}(\lambda)\,d\lambda = \frac{\sqrt{(\lambda_+ - \lambda)(\lambda - \lambda_-)}}{2\pi r\lambda}\mathbb{1}_{\{\lambda_- \lt \lambda \lt \lambda_+\}}d\lambda$$<p>If $N, T \to \infty$, $N/T = r \le 1$; the support is $\lambda_\pm = (1 \pm \sqrt r)^2$. The lecture denotes the density by $\rho_{N;T}$.</p></div>
  <div class="fcard"><span class="flabel">Properties</span>$$\int\lambda\,f_{\text{MP}} = 1, \qquad \int(\lambda - 1)^2f_{\text{MP}} = r, \qquad \lambda_+ - \lambda_- = 4\sqrt r$$<p>If $r \gt 1$, the matrix is singular: the weight of the eigenvalue 0 is $1 - 1/r$, and the rest is described by the same formula.</p></div>
</div>
<p>The limiting cases show clearly why this is the interesting scale. If N is fixed and T → ∞ (or in general $N/T \to 0$), then $\mathrm{Var}\,W_{ij} \to 0$, the matrix tends to the identity matrix, and $\lambda_\pm \to 1$: the spectrum contracts to 1, as classical statistics promises. If $T \lt N$, the rank of $W$ is at most T, so a $(N - T)/N$ share of the eigenvalues is exactly 0; if T is fixed and N → ∞, the spectrum contracts to 0. There is a true, non-degenerate limiting distribution only if $N/T$ tends to a positive number. If $r \to 1$ (that is, $T \to N$ from above), then $\lambda_- \to 0$: the smallest eigenvalues approach zero, and the inverse of the matrix explodes. This will be the trouble of portfolio optimisation.</p>
<details class="derive"><summary>Derivation: the moments of the elements, the mean and standard deviation of the spectrum, and the sample exam question</summary>
<p><b>1. The expected value of the elements.</b> $W_{ij} = \frac1T\sum_t X_{ti}X_{tj}$. If $i \ne j$, the two factors are independent with expected value 0, so $E W_{ij} = 0$; if $i = j$, $E X_{ti}^2 = 1$, so $E W_{ii} = 1$.</p>
<p><b>2. The variance of the elements.</b> For $i \ne j$ the T terms are independent, each with variance $E X_{ti}^2X_{tj}^2 = 1$, so $\mathrm{Var}\,W_{ij} = T/T^2 = 1/T$. On the main diagonal $\mathrm{Var}\,X_{ti}^2 = \kappa - 1$, so $\mathrm{Var}\,W_{ii} = (\kappa - 1)/T$. The two together: $(1 + (\kappa - 2)\delta_{ij})/T$.</p>
<p><b>3. The mean of the spectrum.</b> $\frac1N\sum\lambda_i = \frac1N\mathrm{tr}\,W = \frac1N\sum_iW_{ii} \to 1$. The mean of the eigenvalues is therefore right; the error is in their scatter.</p>
<p><b>4. The scatter of the spectrum.</b> $\frac1N\sum\lambda_i^2 = \frac1N\mathrm{tr}\,W^2 = \frac1N\sum_{i,j}W_{ij}^2$. The N terms of the main diagonal each give about 1, the other $N(N - 1)$ terms each about $1/T$, so $\frac1N\sum\lambda_i^2 \approx 1 + (N - 1)/T \approx 1 + r$, and the variance is $\approx r$. Although the error of each element is small ($1/\sqrt T$), the errors of the many elements add up in the eigenvalues: this is why the spectrum is scattered over a band $4\sqrt r$ wide.</p>
<p><b>5. Problem 1.8 of the sample exam.</b> “How large can the support of the Marchenko–Pastur distribution be?” The support is $[(1 - \sqrt r)^2, (1 + \sqrt r)^2]$, its width is $4\sqrt r$. With $r \le 1$ this is widest at $r = 1$: [0, 4]. If we allow $N/T = r \gt 1$, a weight of $1 - 1/r$ goes to 0, the support of the continuous part is the same formula, and its width $4\sqrt r$ can be arbitrarily large.</p>
<p><b>6. Subtracting the mean.</b> The practical estimator is $\hat\sigma_{ij} = \frac{1}{T - 1}\sum_t Z_{it}Z_{jt}$, where $Z_{it} = X_{it} - \bar X_i$. Subtracting the mean takes away one degree of freedom, and the limiting distribution remains the same ($T - 1$ stands in place of T). The main trouble is not this but the fact that real returns are not independent: this is the subject of the next section.</p>
</details>
<div class="viz" id="viz-mp"></div>
</section>

<section class="sec" id="c-piac">
<h2><span class="num">3</span>The spectrum of the market covariance matrix: market, sectors and noise</h2>
<p>With real returns the spectrum of the estimated correlation matrix consists of three parts. The first is one very large eigenvalue, the <b>market mode</b>: almost every element of the eigenvector belonging to it is positive, and this is the common fluctuation of the whole economy (roughly an equally weighted index portfolio). It is followed by a few medium eigenvalues: these are the common movements of the <b>sectors</b> (banks, energy, technology), and they carry a considerable part of the total variance. The rest, 90–95% of the eigenvalues, falls in the Marchenko–Pastur band: this cannot be distinguished from <b>noise</b>. In the chart of the lecture (406 shares of the S&amp;P 500) the largest eigenvalue had to go on a separate chart, so much larger is it than the others, and even after removing the medium eigenvalues a systematic deviation from the Marchenko–Pastur shape remained.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Perron–Frobenius theorem</span>$$A \text{ has positive elements} \ \Rightarrow\ \lambda_1 \gt |\lambda_i| \ (i \ge 2), \quad v^{(1)}_i \gt 0$$<p>The largest eigenvalue is simple, and every element of its eigenvector is positive. The elements of the correlation matrix are mostly positive, and then the statement usually holds too.</p></div>
  <div class="fcard"><span class="flabel">The eigenvalue of the one-factor model</span>$$C_{ij} = \rho \ (i \ne j) \ \Rightarrow\ \lambda_1 = 1 + (N - 1)\rho, \quad \lambda_2 = \dots = \lambda_N = 1 - \rho$$<p>Already with $\rho = 0.2$ and 100 shares $\lambda_1 = 20.8$: a fifth of the total variance is in a single direction.</p></div>
  <div class="fcard"><span class="flabel">Noise band after removing the market</span>$$\sigma^2 = 1 - \frac{\lambda_1}{N}, \qquad \lambda_\pm = \sigma^2(1 \pm \sqrt r)^2$$<p>The market mode takes away the $\lambda_1/N$ part of the variance; the Marchenko–Pastur band of the remaining noise is smaller by this much (Laloux and co-authors, 1999).</p></div>
</div>
<details class="derive"><summary>Derivation: the spectrum of the one-factor model and the signal/noise boundary</summary>
<p><b>1. The model.</b> Let every standardised return be $R_i = \sqrt\rho\,M + \sqrt{1 - \rho}\,\varepsilon_i$, where M is the market factor and the $\varepsilon_i$ are independent idiosyncratic noises. The correlation matrix is then $C = (1 - \rho)I + \rho\,\mathbf{1}\mathbf{1}^T$.</p>
<p><b>2. Eigenvalues.</b> For the vector $\mathbf{1}$, $C\mathbf{1} = (1 - \rho)\mathbf{1} + \rho N\mathbf{1}$, so $\lambda_1 = 1 + (N - 1)\rho$, and the eigenvector is the equally weighted portfolio $v^{(1)} = \mathbf{1}/\sqrt N$. Every vector perpendicular to $\mathbf{1}$ (for example “buy share 1, sell share 2”) is an eigenvector with eigenvalue $1 - \rho$.</p>
<p><b>3. Sectors.</b> If the shares belong to k equal sectors, and there is an additional correlation of $\rho_s$ within the sector, then $k - 1$ further eigenvalues appear, of size $1 - \rho - \rho_s + (N/k)\rho_s$. Their eigenvectors are the differences between the sectors (for example “banks minus energy”).</p>
<p><b>4. Signal or noise?</b> Of the eigenvalues estimated from the sample we regard as signal those above the upper limit $\sigma^2(1 + \sqrt r)^2$. Those below the limit may still be real, but from the sample they cannot be distinguished from noise. This is used by the filtering of section 6.</p>
</details>
<div class="viz" id="viz-real"></div>
</section>

<section class="sec" id="c-markowitz">
<h2><span class="num">4</span>Markowitz portfolio: aim, assumptions, solution</h2>
<p>The aim of portfolio optimisation is the largest possible return with the smallest possible risk. The two contradict each other, so a compromise is needed: for a prescribed expected return we look for the portfolio with the smallest risk (Markowitz, 1952). Risk is measured by the variance, so the problem is minimising a quadratic form under linear constraints. The assumptions of the lecture: any real (even negative) quantity of any share can be bought, the market is liquid, our trading does not influence the prices, and there is no transaction cost.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Minimum variance portfolio</span>$$\min_{w \in \mathbb{R}^N}\sum_{i,j}\sigma_{ij}w_iw_j, \quad \sum_iw_i = 1 \ \Rightarrow\ w^{*}_i = \frac{\sum_j(\Sigma^{-1})_{ij}}{\sum_{j,k}(\Sigma^{-1})_{jk}}$$<p>In matrix form $w^{*} = \Sigma^{-1}\mathbf{1}/(\mathbf{1}^T\Sigma^{-1}\mathbf{1})$, and the minimal variance is $1/(\mathbf{1}^T\Sigma^{-1}\mathbf{1})$.</p></div>
  <div class="fcard"><span class="flabel">The Markowitz problem</span>$$\min_w w^T\Sigma w, \quad w^T\mu = m, \quad w^T\mathbf{1} = 1$$<p>The variance of the optimal portfolios: $\sigma^2(m) = \frac{Am^2 - 2Bm + C}{AC - B^2}$, where $A = \mathbf{1}^T\Sigma^{-1}\mathbf{1}$, $B = \mathbf{1}^T\Sigma^{-1}\mu$, $C = \mu^T\Sigma^{-1}\mu$. In the (σ, m) plane this is a hyperbola: the efficient frontier is its upper branch.</p></div>
  <div class="fcard"><span class="flabel">Sharpe ratio</span>$$\max_w\frac{E(\mu_p) - \mu_r}{\sigma_p}$$<p>With a risk-free asset (with return $\mu_r$) it is maximised by the tangency portfolio. There can be other objective functions too: a utility function, VaR or CVaR minimisation, returns with a stable distribution (there the estimated α also has an important role).</p></div>
</div>
<details class="derive"><summary>Derivation: the minimum variance weights with the Lagrange method</summary>
<p><b>1. The Lagrangian.</b> $\mathcal{L}(w, \gamma) = w^T\Sigma w - \gamma(\mathbf{1}^Tw - 1)$. The derivative with respect to w is zero: $2\Sigma w = \gamma\mathbf{1}$, so $w = \frac{\gamma}{2}\Sigma^{-1}\mathbf{1}$.</p>
<p><b>2. The constraint.</b> $\mathbf{1}^Tw = \frac\gamma2\mathbf{1}^T\Sigma^{-1}\mathbf{1} = 1$, from which $\frac\gamma2 = 1/(\mathbf{1}^T\Sigma^{-1}\mathbf{1})$, and $w^{*} = \Sigma^{-1}\mathbf{1}/(\mathbf{1}^T\Sigma^{-1}\mathbf{1})$.</p>
<p><b>3. The minimal variance.</b> $w^{*T}\Sigma w^{*} = \frac{\mathbf{1}^T\Sigma^{-1}\Sigma\Sigma^{-1}\mathbf{1}}{(\mathbf{1}^T\Sigma^{-1}\mathbf{1})^2} = \frac{1}{\mathbf{1}^T\Sigma^{-1}\mathbf{1}}$.</p>
<p><b>4. Why is it sensitive?</b> With the spectral decomposition $\Sigma^{-1}\mathbf{1} = \sum_l\lambda_l^{-1}(v^{(l)T}\mathbf{1})v^{(l)}$. The weights are dominated by the directions of the smallest eigenvalues, and exactly these are the worst estimated ones (the bottom of the Marchenko–Pastur band is much smaller than the true value). The estimated portfolio therefore puts a large weight on “hedging” combinations that happened to seem to have a small variance in the sample.</p>
<p><b>5. With two constraints.</b> The Markowitz problem needs two Lagrange multipliers; the solution is $w = \Sigma^{-1}(\gamma_1\mathbf{1} + \gamma_2\mu)$, the multipliers come from a 2 × 2 linear system of equations, and from this follows the formula of the hyperbola.</p>
</details>
<div class="deal" data-deal="short"></div>
<h3>How does a negative weight come about in practice?</h3>
<ol class="steps">
  <li><span class="who">Investor</span><b>Optimisation.</b> On the basis of the estimated μ and Σ the investor calculates the weights; the weight of some assets is negative, for example −15%. With a portfolio of HUF 1 million this means a short position worth HUF 150 thousand.</li>
  <li><span class="who">Broker</span><b>Borrowing.</b> The broker borrows the share in the securities lending market (typically from large custodians and pension funds). For this margin has to be deposited and a lending fee paid; for shares that are rarely lent (“hard to borrow”) this is expensive.</li>
  <li><span class="who">Market</span><b>Sale.</b> The borrowed share is sold on the exchange; the proceeds go to the margin account. If a dividend is paid in the meantime, the short seller compensates the lender for it.</li>
  <li><span class="who">Clearing house</span><b>Daily margin management.</b> If the price rises, the loss has to be covered daily (margin call); if the margin is not enough, the position is closed.</li>
  <li><span class="who">Investor</span><b>Closing or rebalancing.</b> The investor changes the position according to the re-estimated weights: buys back the share and returns it. Every rebalancing is a transaction cost; if the estimated weights jump a lot from sample to sample, this cost is considerable.</li>
</ol>
<div class="viz" id="viz-front"></div>
</section>

<section class="sec" id="c-q0">
<h2><span class="num">5</span>Measuring the estimation error: the q0 measure</h2>
<p>In reality we know neither the distribution of the returns nor its parameters. The optimum obtained with estimated parameters differs from the true one, the weights have a random error, and the true risk of the estimated portfolio is larger than that of the real optimum. The question is by how much. A simulation measure for this is $q_0$: we generate a sample of length T from a known distribution, calculate the estimated optimal portfolio ($\hat w$) from it, and compare it with the true optimum (w), measured with the true covariance matrix.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Definition</span>$$q_0 = \sqrt{\frac{\sum_{i,j}\hat w_i\hat w_j\sigma_{ij}}{\sum_{i,j}w_iw_j\sigma_{ij}}} \ \ge\ 1$$<p>The square root of the ratio of the variances of the estimated and the true optimum. It is always at least 1, because w is the true minimum.</p></div>
  <div class="fcard"><span class="flabel">The Pafka–Kondor rule</span>$$q_0 \approx \Big(1 - \frac{N}{T}\Big)^{-1/2}$$<p>It does not depend on the expected values and the standard deviations. If $N/T$ is fixed and $N \to \infty$, $\mathrm{sd}(q_0) \to 0$: the error becomes deterministic.</p></div>
  <div class="fcard"><span class="flabel">Required sample size</span>$$T = \frac{N}{1 - 1/q_0^2}$$<p>For example with N = 100 and $q_0 = 1.2$, $T = 100/(1 - 1/1.44) = 327.3$, that is, 328 observations. The required T grows linearly with N.</p></div>
</div>
<p>The lessons of the rule according to the lecture: if N is fixed and T decreases, both the expected value and the standard deviation of $q_0$ grow. If $N/T \to 1$, then $q_0 \to \infty$, and for $N/T \gt 1$ there is no solution at all, because the estimated covariance matrix is not invertible. From daily data, for 100 shares and a 10% excess of risk ($q_0 = 1.1$), $T = 100/(1 - 1/1.21) = 576.2$, that is, 577 days, more than two years are needed; over such a time, however, the market is hardly stationary. If we look not only at the risk but at the weights themselves, the situation is even worse: the fluctuation of the weights is well above 100%, and so the problem is “almost hopeless”.</p>
<details class="derive"><summary>Derivation: why exactly (1 − N/T)^(−1/2)? (with the inverse moments of the Marchenko–Pastur distribution)</summary>
<p><b>1. The identity matrix is enough.</b> With normal returns the estimator $\hat w$ is affine equivariant: if we transform the returns with $\Sigma^{1/2}$, the estimated and the true portfolio are transformed in the same way, and the ratio of the variances does not change in distribution. So we may assume that $\Sigma = I$; then $w = \mathbf{1}/N$, and the true minimal variance is $1/N$.</p>
<p><b>2. The ratio.</b> The estimated matrix is the Wishart matrix, $S$. Then $\hat w = S^{-1}\mathbf{1}/(\mathbf{1}^TS^{-1}\mathbf{1})$, and $\hat w^T\hat w = \mathbf{1}^TS^{-2}\mathbf{1}/(\mathbf{1}^TS^{-1}\mathbf{1})^2$. With the unit vector $u = \mathbf{1}/\sqrt N$: $q_0^2 = N\,\hat w^T\hat w = \dfrac{u^TS^{-2}u}{(u^TS^{-1}u)^2}$.</p>
<p><b>3. Quadratic forms from the spectrum.</b> The eigenvectors of the Wishart matrix have “random directions”, so for a fixed unit vector $u^TS^{-k}u \approx \frac1N\mathrm{tr}\,S^{-k} \to \int\lambda^{-k}f_{\text{MP}}(\lambda)\,d\lambda$.</p>
<p><b>4. The inverse moments.</b> For the Marchenko–Pastur distribution $\int\lambda^{-1}f_{\text{MP}} = \frac{1}{1 - r}$ and $\int\lambda^{-2}f_{\text{MP}} = \frac{1}{(1 - r)^3}$.</p>
<p><b>5. Put together.</b> $q_0^2 \to \dfrac{(1 - r)^{-3}}{\big((1 - r)^{-1}\big)^2} = \dfrac{1}{1 - r}$, that is, $q_0 \to (1 - r)^{-1/2}$, where $r = N/T$. The singularity at $r \to 1$ comes from the phenomenon $\lambda_- \to 0$: the reciprocal of the smallest eigenvalues explodes.</p>
<p><b>6. In the sample the estimator looks optimistic.</b> It can be calculated in the same way that the minimal variance measured in the sample is $\approx (1 - r)$ times the true one. The estimated portfolio therefore looks better in the sample and is worse in reality than the real optimum; the ratio of the two variances is $1/(1 - r)^2$.</p>
</details>
<div class="viz" id="viz-q0"></div>
</section>

<section class="sec" id="c-szures">
<h2><span class="num">6</span>Spectrum filtering: averaging out the noise</h2>
<p>If a low, k-dimensional subspace is responsible for most of the variability of the covariance matrix, then its basis is given by the eigenvectors belonging to the k largest eigenvalues. We choose the value of k by fitting a Marchenko–Pastur distribution to the empirical spectrum and keeping the eigenvalues that fall above the band. In place of the other eigenvalues we write their average. In this way the trace of the matrix (the total variance) does not change, but the smallest eigenvalues become larger, and the inverse does not magnify the noise.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Filtered covariance matrix</span>$$\tilde\sigma_{ij} = \sum_{l=1}^k\lambda_lv^{(l)}_iv^{(l)}_j + \bar\lambda\sum_{l=k+1}^Nv^{(l)}_iv^{(l)}_j$$<p>$\lambda_1 \ge \dots \ge \lambda_N$ are the eigenvalues, $v^{(l)}$ the eigenvectors, $\bar\lambda$ the average of the eigenvalues with index $k + 1, \dots, N$.</p></div>
  <div class="fcard"><span class="flabel">Choosing k</span>$$k = \#\{l : \lambda_l \gt \sigma^2(1 + \sqrt r)^2\}, \quad \sigma^2 = 1 - \frac{\lambda_1}{N}$$<p>For a correlation matrix (unit standard deviations); with a covariance matrix we standardise first.</p></div>
  <div class="fcard"><span class="flabel">What do we gain?</span>$$\lambda_{\min}(\tilde\Sigma) = \bar\lambda \gt 0$$<p>The filtered matrix is invertible even for $T \lt N$, because the 0 eigenvalues become positive. The singularity at $N/T = 1$ disappears, and $q_0$ does not become too large even with a small $T$.</p></div>
</div>
<p>According to the summary of the lecture filtering helps the risk a lot, but the fluctuation of the portfolio weights does not decrease considerably. There are other tools too: LASSO or ridge regularisation (a penalty on the weights), shrinkage estimators (for example that of Ledoit and Wolf, which pulls the sample covariance towards a simple target matrix), robust models that also give a confidence interval (and we optimise for the worst case of the interval), mean–VaR or mean–CVaR portfolios, and, instead of the Pearson correlation, a matrix built from pairwise tail dependence coefficients (with 1s on the main diagonal).</p>
<details class="derive"><summary>Derivation: why does the total variance not change, and why is the inverse more stable?</summary>
<p><b>1. The trace is preserved.</b> $\mathrm{tr}\,\tilde\Sigma = \sum_{l \le k}\lambda_l + (N - k)\bar\lambda = \sum_{l \le k}\lambda_l + \sum_{l \gt k}\lambda_l = \mathrm{tr}\,\Sigma$, because the eigenvectors have unit length. The average variance is therefore the same.</p>
<p><b>2. The inverse.</b> $\tilde\Sigma^{-1} = \sum_{l \le k}\lambda_l^{-1}v^{(l)}v^{(l)T} + \bar\lambda^{-1}\sum_{l \gt k}v^{(l)}v^{(l)T}$. In the noise directions every reciprocal is the same ($1/\bar\lambda$), so the weights are not shifted towards the directions that happened to be estimated as small.</p>
<p><b>3. What does this do to the portfolio?</b> The filtered optimum does not distinguish between the noise directions, but in the signal directions (market, sectors) it follows the estimated structure. If the true noise part is nearly uniform too (as in the factor model), filtering takes us close to the true optimum.</p>
</details>
<div class="viz" id="viz-filter"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ If every covariance is accurate (with an error of $1/\sqrt T$), the matrix is accurate too.</b><p class="ok">✓ The small errors of the elements add up in the eigenvalues: the spectrum is scattered over a band $4\sqrt{N/T}$ wide even if the true matrix is the identity matrix. The “size” of the matrix (N) is just as important as T.</p></div>
  <div class="bad"><b>✗ The smallest estimated eigenvalues are the safest portfolios.</b><p class="ok">✓ The bottom of the Marchenko–Pastur band shows a much smaller value than the true one. These “safe” combinations are accidents of the sample; optimisation puts a large weight exactly on them.</p></div>
  <div class="bad"><b>✗ The minimal variance measured in the sample is the expected risk.</b><p class="ok">✓ The variance of the estimated optimum is optimistically small in the sample (about $(1 - N/T)$ times the true minimum), and in reality larger (about $1/(1 - N/T)$ times). It has to be measured out of sample.</p></div>
  <div class="bad"><b>✗ A longer data series is always better.</b><p class="ok">✓ Accuracy needs a long window, but the distribution of the returns changes in the meantime. Because of the contradiction between stationarity and sample size, filtering, regularisation or a factor model is often better than simply more data.</p></div>
  <div class="bad"><b>✗ If $N \gt T$, the portfolio cannot be optimised.</b><p class="ok">✓ The sample covariance is then singular, but the filtered (or shrunken) matrix is invertible, and gives a sensible portfolio with a low $q_0$.</p></div>
  <div class="bad"><b>✗ Filtering makes the weights stable.</b><p class="ok">✓ The risk improves a lot, but the fluctuation of the weights from sample to sample remains large. If the weights matter (transaction cost), constraints or penalty terms are needed too.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Practice questions</h2>
<div class="quiz">
<details><summary>State Wigner's theorem, and outline the steps of the proof! (sample exam)</summary>
<div class="ans">If X is symmetric and consists of independent, standard normal elements (or more generally ones with expected value 0, standard deviation 1 and finite moments), then $\frac1N\sum_i\delta_{\lambda_i/(2\sqrt N)}$ tends weakly to the semicircle distribution with density $\frac2\pi\sqrt{1 - \lambda^2}$. Proof: the moments can be calculated from the traces, $E\,Y_{Nk}$ tends to the Catalan numbers ($C_m/4^m$) through the closed paths traversing trees, the variance is of order $c_k/N^2$, because of Borel–Cantelli the convergence is almost sure, the sequence is tight, and because of the Carleman condition the moments determine the limit uniquely.</div></details>
<details><summary>How large is the support of the Marchenko–Pastur distribution, and when is it widest? (sample exam 1.8)</summary>
<div class="ans">$[(1 - \sqrt r)^2, (1 + \sqrt r)^2]$, its width is $4\sqrt r$. For $r \le 1$ it is widest at $r = 1$, [0, 4]. If $N/T = r \gt 1$, there is a mass of $1 - 1/r$ at 0, and the width of the continuous part is $4\sqrt r$, which can be arbitrarily large.</div></details>
<details><summary>What are the expected value and the variance of the elements of the Wishart matrix?</summary>
<div class="ans">$E W_{ij} = \delta_{ij}$, $\mathrm{Var}\,W_{ij} = (1 + (\kappa - 2)\delta_{ij})/T$, where $\kappa = E X^4$. For normal elements it is $2/T$ on the main diagonal and $1/T$ outside it.</div></details>
<details><summary>Why is there no non-degenerate limiting distribution if N/T → 0 or N/T → ∞?</summary>
<div class="ans">If $N/T \to 0$, the variance of the elements tends to 0, the matrix converges to the identity matrix, and the spectrum contracts to 1. If $T \lt N$, the rank of the matrix is at most T, the weight of the eigenvalue 0 is $(N - T)/N$, and as $N/T \to \infty$ the spectrum contracts to 0. Only $N/T \to r \in (0, \infty)$ gives a non-trivial limit.</div></details>
<details><summary>What is q0, and how large a sample is needed for N = 50 shares if we allow at most a 5% excess of risk?</summary>
<div class="ans">$q_0 = \sqrt{\hat w^T\Sigma\hat w / w^T\Sigma w}$; the ratio of the true standard deviation of the estimated optimum and the real minimal standard deviation. $q_0 \approx (1 - N/T)^{-1/2}$, so $T = N/(1 - 1/q_0^2) = 50/(1 - 1/1.1025) = 50/0.0930 \approx 538$ observations.</div></details>
<details><summary>Why does the estimated correlation matrix have one outstandingly large eigenvalue, and what is its eigenvector like?</summary>
<div class="ans">The shares move according to a common market factor, and the correlations are mostly positive. According to the Perron–Frobenius theorem the largest eigenvalue of a matrix with positive elements is simple, and every element of its eigenvector is positive: this is the “market portfolio”. In the one-factor model $\lambda_1 = 1 + (N - 1)\rho$.</div></details>
<details><summary>How do we filter the covariance matrix, and what do we gain with it?</summary>
<div class="ans">We decompose it spectrally, keep the k eigenvalues above the Marchenko–Pastur band, and replace the others with their average: $\tilde\sigma_{ij} = \sum_{l \le k}\lambda_lv^{(l)}_iv^{(l)}_j + \bar\lambda\sum_{l \gt k}v^{(l)}_iv^{(l)}_j$. The trace does not change, the small eigenvalues become larger, the matrix is invertible even for $T \lt N$, and $q_0$ becomes smaller, especially around $N/T \approx 1$. The fluctuation of the weights, however, does not decrease considerably.</div></details>
<details><summary>What happens to the spectrum if the matrix elements have a stable distribution with infinite variance?</summary>
<div class="ans">The method of moments does not work, and the limiting distribution does not have bounded support: it has a polynomial tail, that is, a few very large eigenvalues appear too. With fat-tailed returns, therefore, some of the eigenvalues “sticking out” are not necessarily signal.</div></details>
</div>
</section>
`;

  // ---------- 1. Wigner-mátrix ----------
  const t3 = g => { const z = normal(g); let w = 0; for (let k = 0; k < 3; k++) { const u = normal(g); w += u * u; } return z / Math.sqrt(w / 3); };
  const ELEM = {
    norm: { name: 'normal', gen: g => normal(g), k4: 3 },
    rad: { name: '±1 (coin toss)', gen: g => g() < 0.5 ? -1 : 1, k4: 1 },
    unif: { name: 'uniform', gen: g => Math.sqrt(3) * (2 * g() - 1), k4: 1.8 },
    t5: { name: 't₅ (fat-tailed)', gen: g => { const z = normal(g); let w = 0; for (let k = 0; k < 5; k++) { const u = normal(g); w += u * u; } return z / Math.sqrt(w / 5) / Math.sqrt(5 / 3); }, k4: 9 },
    cauchy: { name: 'Cauchy (infinite variance)', gen: g => Math.tan(Math.PI * (g() - 0.5)), k4: Infinity },
  };
  const CAT = [1, 2, 5, 14, 42];
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const TB = (v, d) => { if (!isFinite(v) || Math.abs(v) < 1e4) return F(v, d); const e = Math.floor(Math.log10(Math.abs(v))); return `${F(v / 10 ** e, 1)}\\cdot 10^{${e}}`; };
  const big = v => { if (!isFinite(v) || Math.abs(v) < 1e4) return n3(v); const e = Math.floor(Math.log10(Math.abs(v))); return n1(v / 10 ** e) + '·10' + String(e).split('').map(c => SUP[c]).join(''); };
  function vizWigner(root) {
    const f = frame(root, 'The spectrum of the Wigner matrix and the semicircle law', 'The eigenvalues of an N × N symmetric random matrix divided by 2√N. On the left the histogram and the semicircle density (dashed), on the right the ratio of the even moments to the moments of the semicircle (1 = perfect agreement). Change the distribution of the elements: the limit is the same, except for the Cauchy elements with infinite variance.');
    const go = later(upd);
    const sN = slider(f.ctr, { label: 'matrix size N', min: 20, max: 400, step: 20, value: 200, format: n0 }, go);
    const getE = choice(f, ['norm', 'rad', 'unif', 't5', 'cauchy'].map(k => [k, ELEM[k].name]), 'norm', upd);
    let seed = 1; buttons(f, [['New matrix', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const N = sN.value, E = ELEM[getE()], g = rng(11 + seed * 37), A = Array.from({ length: N }, () => new Float64Array(N));
      let s2 = 0; for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) { const v = E.gen(g); A[i][j] = v; A[j][i] = v; s2 += (i === j ? 1 : 2) * v * v; }
      const lam = symEig(A, false).val, sc = lam.map(l => l / (2 * Math.sqrt(N)));
      const nb = Math.max(12, Math.min(48, Math.round(2.4 * Math.sqrt(N)))), h = hist(sc, -1.5, 1.5, nb, N);
      const semi = []; for (let k = 0; k <= 200; k++) { const x = -1 + k / 100; semi.push([x, 2 / Math.PI * Math.sqrt(Math.max(0, 1 - x * x))]); }
      const ym = Math.max(h.max, 2 / Math.PI) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-1.5, 1.5], label: 'λ / (2√N)', format: fa, ticks: 6 }, y: { domain: [0, ym], label: 'density', format: fa },
        legend: [{ label: `eigenvalues (N = ${N})`, color: C1 }, { label: 'semicircle: (2/π)√(1 − λ²)', color: C2 }],
        series: [{ type: 'area', data: h.pts, color: C1, opacity: 0.3 }, { type: 'line', data: h.pts, color: C1, width: 1.3, hover: false }, { type: 'line', data: semi, color: C2, width: 2.2, dash: '6 4', name: 'semicircle' }],
        tooltip: (p, s) => `λ/(2√N) = ${n2(p[0])}<br>density ${n3(p[1])}` });
      const mom = [1, 2, 3, 4, 5].map(k => sc.reduce((a, x) => a + x ** (2 * k), 0) / N), th = CAT.map((c, i) => c / 4 ** (i + 1)), ratio = mom.map((m, i) => m / th[i]);
      const clip = v => Math.min(1.97, v);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [1, 11], label: 'order of the moment (2k)', format: n0, ticks: 5 }, y: { domain: [0, 2], label: 'empirical / semicircle', format: fa },
        legend: [{ label: 'empirical moment / semicircle moment', color: C1, point: true }, { label: 'perfect agreement', color: MUTED }],
        series: [{ type: 'hline', value: 1, color: MUTED, dash: '1 0', width: 1 }, { type: 'points', data: ratio.map((v, i) => [2 * i + 2, clip(v)]), color: C1, r: 6, name: 'ratio' }],
        tooltip: p => { const i = Math.round(p[0] / 2) - 1; return `m<sub>${2 * i + 2}</sub> = ${n3(mom[i])}<br>semicircle: ${n3(th[i])}<br>ratio: ${n3(ratio[i])}`; } });
      const lmax = sc[0], lmin = sc[N - 1], cau = getE() === 'cauchy';
      f.out.innerHTML = `<span>largest: <b>${big(lmax)}</b></span><span>smallest: <b>${big(lmin)}</b></span><span>m₂ = <b>${big(mom[0])}</b> (semicircle 0.25)</span><span>m₄ = <b>${big(mom[1])}</b> (0.125)</span>${h.out ? `<span>outside the band [−1.5; 1.5]: <b>${h.out}</b> eigenvalues</span>` : ''}`;
      const steps = [
        ['Why is 2√N the scale? The sum of the squares of the eigenvalues is the sum of the squares of the elements of the matrix (the trace is invariant), which consists of N² terms, each 1 on average. The mean square of the eigenvalues is therefore about N, and their order of magnitude √N:', String.raw`\frac{1}{N}\sum_i\lambda_i^2 = \frac{1}{N}\mathrm{tr}(X^2) = \frac{1}{N}\sum_{i,j}X_{ij}^2 = ${TB(s2 / N, 1)} ${cau ? '\\gg' : '\\approx'} N = ${N}`],
        ['The scaled second moment from this: division by 4N. The second moment of the semicircle is 1/4 (C₁ = 1):', String.raw`m_2 = \frac{1}{N}\sum_i\Big(\frac{\lambda_i}{2\sqrt N}\Big)^2 = \frac{${TB(s2 / N, 1)}}{4\cdot ${N}} = ${TB(mom[0], 4)} \quad\text{vs.}\quad \frac{C_1}{4} = 0.25`],
        [cau ? 'The fourth and sixth moments of the semicircle come from the Catalan numbers (2 and 5); with Cauchy elements the measured values are orders of magnitude larger, because the moments do not exist:' : 'The fourth and the sixth moment agree with the Catalan numbers (2 and 5), because the dominant closed paths traverse trees:', String.raw`m_4 = ${TB(mom[1], 4)} \ \text{vs.}\ \frac{C_2}{4^2} = \frac{2}{16} = 0.125, \qquad m_6 = ${TB(mom[2], 4)} \ \text{vs.}\ \frac{C_3}{4^3} = \frac{5}{64} = ${F(5 / 64, 4)}`],
        [cau ? 'The edges of the spectrum: with Cauchy elements the largest scaled eigenvalue is far above 1, and there is no bounded support.' + ' ' : '' + `The edges of the spectrum: the largest and the smallest scaled eigenvalue are close to ±1. At the edges the deviation decreases in the order of N^(−2/3) (Tracy–Widom fluctuation), so it can still be seen at size ${N}.`, String.raw`\frac{\lambda_{\max}}{2\sqrt N} = ${TB(lmax, 3)}, \qquad \frac{\lambda_{\min}}{2\sqrt N} = ${TB(lmin, 3)}`],
      ];
      if (getE() === 'cauchy') steps.push(['With Cauchy elements there is no variance, and the method of moments collapses: a few huge elements dominate the matrix, and some of the eigenvalues fall far outside the band [−1, 1]. The limiting distribution is then not bounded and has a polynomial tail (for stable elements this is the generalisation of the lecture).', String.raw`\max_{i,j}|X_{ij}| \gg 2\sqrt N = ${F(2 * Math.sqrt(N), 1)}, \qquad \#\{|\lambda_i| \gt 2\sqrt N\cdot 1.5\} = ${h.out}`]);
      else steps.push([`Universality: the fourth moment of the elements (${E.name}) is κ = ${isFinite(E.k4) ? n1(E.k4) : '∞'}, yet the limit is the same semicircle. The leading term of the moments depends only on the variance; the effect of the higher moments vanishes as 1/N.`, String.raw`\frac{m_{2k}}{C_k/4^k}:\ ${ratio.map((v, i) => `${2 * i + 2} \\mapsto ${TB(v, 3)}`).join(',\\ ')}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 2. Wishart-mátrix és Marchenko–Pastur ----------
  function vizMP(root) {
    const f = frame(root, 'The spectrum of the sample covariance matrix: Marchenko–Pastur', 'A covariance matrix estimated from T daily returns of N independent, standardised assets (W = XᵀX/T). The true matrix is the identity matrix, every true eigenvalue is 1. On the left the histogram of the estimated eigenvalues and the Marchenko–Pastur density (dashed); for r > 1 the zero eigenvalues are not shown on the histogram. On the right the band limits λ± as a function of r, and the points are the smallest and the largest (non-zero) eigenvalue of the present sample.');
    const go = later(upd);
    const sN = slider(f.ctr, { label: 'number of assets N', min: 50, max: 300, step: 50, value: 150, format: n0 }, go);
    const sR = slider(f.ctr, { label: 'r = N/T', min: 0.1, max: 2, step: 0.05, value: 0.5, format: n2 }, go);
    const getE = choice(f, [['norm', 'normal returns'], ['t5', 't₅ (fat-tailed)'], ['rad', '±1']], 'norm', upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const N = sN.value, T = Math.max(2, Math.round(N / sR.value)), r = N / T, E = ELEM[getE()], g = rng(5 + seed * 97), X = [];
      for (let t = 0; t < T; t++) { const row = new Float64Array(N); for (let i = 0; i < N; i++) row[i] = E.gen(g); X.push(row); }
      const W = sampleCov(X, false), lam = symEig(W, false).val, tol = 1e-8 * lam[0], nz = lam.filter(l => l > tol), z = N - nz.length;
      const lm = (1 - Math.sqrt(r)) ** 2, lp = (1 + Math.sqrt(r)) ** 2, x1 = Math.max(lp, nz[0]) * 1.12;
      const h = hist(nz, 0, x1, 40, N), dens = []; for (let k = 1; k < 400; k++) { const l = lm + (lp - lm) * k / 400; dens.push([l, mpDens(l, r)]); }
      const dmid = mpDens(lm + (lp - lm) * 0.3, r), ym = Math.max(h.max * 1.15, dmid * 1.4);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, x1], label: 'eigenvalue λ', format: fa, ticks: 5 }, y: { domain: [0, ym], label: 'density', format: fa },
        legend: [{ label: `estimated eigenvalues (T = ${T})`, color: C1 }, { label: 'Marchenko–Pastur', color: C2 }, { label: 'true value: 1', color: MUTED }],
        series: [{ type: 'area', data: h.pts, color: C1, opacity: 0.3 }, { type: 'line', data: h.pts, color: C1, width: 1.3, hover: false }, { type: 'line', data: dens, color: C2, width: 2.2, dash: '6 4', name: 'Marchenko–Pastur' },
          { type: 'vline', value: 1, color: MUTED, dash: '2 4', width: 1.2 }],
        tooltip: (p, s) => `λ = ${n2(p[0])}<br>density ${n3(p[1])}` });
      const rg = []; for (let k = 0; k <= 100; k++) rg.push(0.02 + 1.98 * k / 100);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 2], label: 'r = N/T', format: fa, ticks: 5 }, y: { domain: [0, Math.max(6.2, nz[0] * 1.05)], label: 'eigenvalue', format: fa },
        legend: [{ label: 'λ₊ = (1 + √r)²', color: C2 }, { label: 'λ₋ = (1 − √r)²', color: C1 }, { label: 'the extreme eigenvalues of the sample', color: C4, point: true }],
        series: [{ type: 'area', data: rg.map(x => [x, (1 + Math.sqrt(x)) ** 2]), base: 0, color: C3, opacity: 0.08 }, { type: 'line', data: rg.map(x => [x, (1 + Math.sqrt(x)) ** 2]), color: C2, width: 2, name: 'λ₊' },
          { type: 'line', data: rg.map(x => [x, (1 - Math.sqrt(x)) ** 2]), color: C1, width: 2, name: 'λ₋' }, { type: 'hline', value: 1, color: MUTED, dash: '2 4', width: 1 },
          { type: 'points', data: [[r, nz[0]], [r, nz[nz.length - 1]]], color: C4, r: 6, name: 'sample' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>r = ${n2(p[0])}<br>λ = ${n3(p[1])}` });
      const m1 = lam.reduce((a, l) => a + l, 0) / N, m2 = lam.reduce((a, l) => a + l * l, 0) / N, vr = m2 - m1 * m1;
      let od = 0, oc = 0; for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { od += W[i][j] ** 2; oc++; }
      f.out.innerHTML = `<span>T = <b>${T}</b>, r = <b>${n3(r)}</b></span><span>MP band: <b>[${n3(lm)}; ${n3(lp)}]</b></span><span>sample: <b>[${n3(nz[nz.length - 1])}; ${n3(nz[0])}]</b></span>${z ? `<span>zero eigenvalues: <b>${z}</b></span>` : ''}`;
      const steps = [
        [`N = ${N} assets and T = ${T} days, the aspect ratio and the limits of the Marchenko–Pastur band:`, String.raw`r = \frac{N}{T} = \frac{${N}}{${T}} = ${F(r, 3)}, \qquad \lambda_\pm = (1 \pm \sqrt{${F(r, 3)}})^2 = ${F(lp, 3)},\ ${F(lm, 3)}`],
        [`Every element is estimated well: the standard deviation of the off-diagonal elements is about 1/√T. Here, from the mean square of the ${oc} elements:`, String.raw`\sqrt{\overline{W_{ij}^2}} = ${F(Math.sqrt(od / oc), 4)} \approx \frac{1}{\sqrt T} = ${F(1 / Math.sqrt(T), 4)}`],
        ['The mean of the eigenvalues is right (the trace is the sum of the main diagonal, which is about N):', String.raw`\frac{1}{N}\sum_i\lambda_i = \frac{1}{N}\mathrm{tr}\,W = ${F(m1, 4)} \approx 1`],
        ['Their variance, however, is about r, because the many small errors of the elements add up in the eigenvalues:', String.raw`\frac{1}{N}\sum_i\lambda_i^2 - \Big(\frac{1}{N}\sum_i\lambda_i\Big)^2 = ${F(vr, 3)} \approx r = ${F(r, 3)}`],
        ['The extreme eigenvalues of the sample are close to the limits of the band. The true value would be 1 for each of them:', String.raw`\lambda_{\max} = ${F(nz[0], 3)}\ (\lambda_+ = ${F(lp, 3)}), \qquad \lambda_{\min} = ${F(nz[nz.length - 1], 3)}\ (\lambda_- = ${F(lm, 3)})`],
      ];
      if (z) steps.push([`Since T < N, the rank of the matrix is at most T, so N − T = ${z} eigenvalues are exactly 0 (their weight is 1 − 1/r). The matrix is not invertible, and no minimum variance portfolio can be calculated from it.`, String.raw`\frac{N - T}{N} = \frac{${z}}{${N}} = ${F(z / N, 3)} = 1 - \frac{1}{r}`]);
      else steps.push(['In the inverse of the covariance matrix the reciprocal of the smallest eigenvalue is the largest. Every eigenvalue of the true inverse is 1, but that of the estimate can be this large: portfolio optimisation will magnify this.', String.raw`\frac{1}{\lambda_{\min}} = \frac{1}{${F(nz[nz.length - 1], 3)}} = ${F(1 / nz[nz.length - 1], 2)}, \qquad \frac{1}{\lambda_-} = ${F(1 / lm, 2)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 3. Piaci spektrum: faktormodell ----------
  const SECC = [C1, C2, C3, C4, MUTED];
  function vizReal(root) {
    const f = frame(root, 'Market, sectors and noise in a simulated share market', 'Standardised daily returns of 100 shares: a common market factor, 5 sectors (20 shares each) and idiosyncratic noise. The eigenvalues of the matrix estimated from the sample (left): the largest (market) falls outside the scale, the sectors stick out of the Marchenko–Pastur band (dashed, with the market variance removed), and the others fall in the band. On the right the elements of the chosen eigenvector, coloured by sector.');
    const go = later(upd);
    const sR = slider(f.ctr, { label: 'r = N/T', min: 0.1, max: 0.9, step: 0.05, value: 0.4, format: n2 }, go);
    const sM = slider(f.ctr, { label: 'market correlation ρ', min: 0, max: 0.5, step: 0.05, value: 0.2, format: n2 }, go);
    const sS = slider(f.ctr, { label: 'excess within the sector ρₛ', min: 0, max: 0.3, step: 0.05, value: 0.1, format: n2 }, go);
    const getV = choice(f, [['0', '1st eigenvector (market)'], ['1', '2nd eigenvector'], ['2', '3rd eigenvector']], '0', upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f); const N = 100, K = 5;
    function upd() {
      const T = Math.round(N / sR.value), r = N / T, rm = sM.value, rs = sS.value, g = rng(84 + seed * 61);
      const X = factorSample(g, N, T, K, rm, rs), S = sampleCov(X, true), E = symEig(S, true), lam = E.val;
      const s2 = 1 - lam[0] / N, lp = s2 * (1 + Math.sqrt(r)) ** 2, lm = s2 * (1 - Math.sqrt(r)) ** 2, big = lam.filter(l => l > lp).length;
      const t1 = 1 - rm - rs + N * rm + (N / K) * rs, ts = 1 - rm - rs + (N / K) * rs, tn = 1 - rm - rs;
      const x1 = Math.max(lp * 1.35, (lam[1] || lp) * 1.1), h = hist(lam, 0, x1, 40, N);
      const dens = []; for (let k = 1; k < 300; k++) { const l = lm + (lp - lm) * k / 300; dens.push([l, mpDens(l, r, s2)]); }
      const ym = Math.max(h.max, mpDens(lm + (lp - lm) * 0.3, r, s2) * 1.3) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, x1], label: 'eigenvalue λ', format: fa, ticks: 5 }, y: { domain: [0, ym], label: 'density', format: fa },
        legend: [{ label: 'estimated eigenvalues', color: C1 }, { label: 'Marchenko–Pastur σ²-tel', color: C2 }, { label: 'above λ₊: signal', color: C4, point: true }],
        series: [{ type: 'area', data: h.pts, color: C1, opacity: 0.3 }, { type: 'line', data: h.pts, color: C1, width: 1.3, hover: false }, { type: 'line', data: dens, color: C2, width: 2.2, dash: '6 4', name: 'MP' },
          { type: 'vline', value: lp, color: C2, dash: '2 4', width: 1.2 }, { type: 'points', data: lam.filter(l => l > lp && l < x1).map(l => [l, ym * 0.04]), color: C4, r: 5, name: 'signal' }],
        tooltip: (p, s) => s.name === 'signal' ? `eigenvalue: ${n2(p[0])}` : `λ = ${n2(p[0])}<br>density ${n3(p[1])}` });
      const li = +getV(), v = E.vec[li], sgn = v.reduce((a, x) => a + x, 0) < 0 ? -1 : 1, comp = Array.from(v, x => sgn * x), ma = Math.max(...comp.map(Math.abs)) * 1.15;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, N + 1], label: 'number of the share', format: n0, ticks: 5 }, y: { domain: [-ma, ma], label: `elements of v(${li + 1})`, format: fa },
        legend: [0, 1, 2, 3, 4].map(s => ({ label: `sector ${s + 1}`, color: SECC[s], point: true })),
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }].concat(li === 0 ? [{ type: 'hline', value: 1 / Math.sqrt(N), color: MUTED, dash: '4 4', width: 1 }] : [])
          .concat([0, 1, 2, 3, 4].map(s => ({ type: 'points', data: comp.map((c, i) => [i + 1, c]).filter((p, i) => i % K === s), color: SECC[s], r: 3.2, ring: false, name: `sector ${s + 1}` }))),
        tooltip: (p, s) => `<b>${s.name}</b><br>share ${p[0]}: ${n3(p[1])}` });
      const pos1 = Array.from(E.vec[0]).filter(x => x * sgn0(E.vec[0]) > 0).length, sig = lam.slice(0, big).reduce((a, l) => a + l, 0);
      f.out.innerHTML = `<span>λ₁ = <b>${n2(lam[0])}</b> (true ${n2(t1)})</span><span>λ₊ = <b>${n3(lp)}</b></span><span>above λ₊: <b>${big}</b> eigenvalues</span><span>variance share of the signal: <b>${n0(100 * sig / N)}%</b></span>`;
      explain(f.calc, null, [
        [`The eigenvalues of the true correlation matrix from the factor model (N = ${N}, 5 sectors, ${N / K} shares per sector): one market, four sector and ${N - K} noise eigenvalues:`, String.raw`\lambda_1 = 1 - \rho - \rho_s + N\rho + \tfrac{N}{5}\rho_s = ${F(t1, 2)}, \quad \lambda_{2..5} = 1 - \rho - \rho_s + \tfrac{N}{5}\rho_s = ${F(ts, 2)}, \quad \lambda_{6..${N}} = ${F(tn, 2)}`],
        [`Estimated from T = ${T} days the largest eigenvalue can be seen well. Its sampling standard deviation is about λ₁·√(2/T), that is, its error is small compared with its size, but in absolute value it is comparable with the width of the noise band:`, String.raw`\hat\lambda_1 = ${F(lam[0], 2)}, \quad \lambda_1\sqrt{2/T} = ${F(t1 * Math.sqrt(2 / T), 2)}, \qquad \frac{\hat\lambda_1}{N} = ${F(lam[0] / N, 3)} \ \text{(this share of the total variance)}`],
        ['The noise band: the market mode takes away the λ₁/N part of the variance, and the upper limit of the Marchenko–Pastur band fitted to the rest is the signal/noise threshold:', String.raw`\sigma^2 = 1 - \frac{${F(lam[0], 2)}}{${N}} = ${F(s2, 3)}, \qquad \lambda_+ = \sigma^2(1 + \sqrt{${F(r, 2)}})^2 = ${F(lp, 3)}`],
        [`There are ${big} eigenvalues above the threshold (in the model there are ${rs > 0 ? 5 : 1} true signals${rs > 0 && big < 5 ? '; if we find fewer, the sector effect is lost in the noise, because it is weak or there are few observations' : ''}). These carry this share of the variance, while ${n0(100 * (N - big) / N)}% of the eigenvalues are in the noise band:`, String.raw`\frac{1}{N}\sum_{l \le ${big}}\hat\lambda_l = \frac{${F(sig, 2)}}{${N}} = ${F(sig / N, 3)}`],
        [`Perron–Frobenius: of the elements of the market eigenvector (with the sign chosen so that their sum is positive) ${pos1} out of ${N} are positive; ideally all are around 1/√N = ${n2(1 / Math.sqrt(N))}, that is, the market mode is an equally weighted index portfolio. The 2nd and 3rd eigenvectors set sectors against one another (the points are grouped by sector).`, String.raw`v^{(1)}_i \approx \frac{1}{\sqrt{${N}}} = ${F(1 / Math.sqrt(N), 3)}, \qquad \#\{i : v^{(1)}_i \gt 0\} = ${pos1}`],
      ]);
    }
    const sgn0 = v => v.reduce((a, x) => a + x, 0) < 0 ? -1 : 1;
    upd();
  }

  // ---------- 4. Hatékony front: valódi, becsült és megvalósult ----------
  function frontier(mu, S) {
    const L = chol(S); if (!L) return null; const N = mu.length, one = new Float64Array(N).fill(1), a = cholSolve(L, one), b = cholSolve(L, mu);
    const A = a.reduce((s, v) => s + v, 0), B = dot(a, mu), C = dot(b, mu), D = A * C - B * B;
    const w = m => { const g1 = (C - B * m) / D, g2 = (A * m - B) / D; return Array.from(a, (v, i) => g1 * v + g2 * b[i]); };
    return { A, B, C, D, w, sd: m => Math.sqrt(Math.max(0, (A * m * m - 2 * B * m + C) / D)), mg: B / A, sg: 1 / Math.sqrt(A) };
  }
  function vizFront(root) {
    const f = frame(root, 'Efficient frontier: the true one, the estimated one and the one actually achieved', '10 shares (expected return 4–13%, standard deviation 12–30% per year, pairwise correlation 0.3). We estimate the expected returns and the covariance matrix from T monthly returns. Blue: the true frontier. Pink: the frontier estimated from the sample, as it looks in the sample. Orange: the same estimated portfolios measured with the true parameters, that is, what we actually achieve. The points are the minimum variance portfolios.');
    const go = later(upd);
    const sT = slider(f.ctr, { label: 'observations T (months)', min: 24, max: 360, step: 12, value: 60, format: n0 }, go);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f); const N = 10;
    const mu = Array.from({ length: N }, (_, i) => 0.04 + 0.01 * i), sd = Array.from({ length: N }, (_, i) => 0.12 + 0.02 * i);
    const Sig = sd.map((si, i) => Float64Array.from(sd, (sj, j) => si * sj * (i === j ? 1 : 0.3))), Lt = chol(Sig.map(r => r.map(v => v / 12)));
    const TR = frontier(mu, Sig);
    function upd() {
      const T = sT.value, g = rng(41 + seed * 53), X = [];
      for (let t = 0; t < T; t++) { const z = Array.from({ length: N }, () => normal(g)), row = new Float64Array(N); for (let i = 0; i < N; i++) { let s = mu[i] / 12; for (let k = 0; k <= i; k++) s += Lt[i][k] * z[k]; row[i] = s; } X.push(row); }
      const mh = new Float64Array(N); X.forEach(r => r.forEach((v, i) => mh[i] += 12 * v / T));
      const Sh = sampleCov(X, true).map(r => r.map(v => 12 * v)), ES = frontier(mh, Sh);
      const ms = []; for (let k = 0; k <= 80; k++) ms.push(-0.02 + 0.3 * k / 80);
      const tru = ms.map(m => [100 * TR.sd(m), 100 * m]), est = ms.map(m => [100 * ES.sd(m), 100 * m]);
      const real = ms.map(m => { const w = ES.w(m); return [100 * Math.sqrt(quadForm(Sig, w)), 100 * dot(w, mu)]; });
      const wg = ES.w(ES.mg), gReal = [100 * Math.sqrt(quadForm(Sig, wg)), 100 * dot(wg, mu)];
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 40], label: 'standard deviation σ (%/year)', format: n0, ticks: 5 }, y: { domain: [-2, 25], label: 'expected return (%/year)', format: n0 },
        legend: [{ label: 'true frontier', color: C1 }, { label: 'estimated (in the sample)', color: C2 }, { label: 'actually achieved', color: C4 }],
        series: [{ type: 'line', data: tru, color: C1, width: 2.4, name: 'true' }, { type: 'line', data: est, color: C2, width: 2, dash: '6 4', name: 'estimated' }, { type: 'line', data: real, color: C4, width: 2, name: 'achieved' },
          { type: 'points', data: [[100 * TR.sg, 100 * TR.mg]], color: C1, r: 5.5, name: 'true GMV' }, { type: 'points', data: [[100 * ES.sg, 100 * ES.mg]], color: C2, r: 5.5, name: 'estimated GMV' }, { type: 'points', data: [gReal], color: C4, r: 5.5, name: 'achieved GMV' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>σ = ${n1(p[0])}%<br>return = ${n1(p[1])}%` });
      const q0 = gReal[0] / (100 * TR.sg), rr = N / T;
      Rp.innerHTML = hbarsHTML('The standard deviation of the minimum variance portfolio (%/year)', [['true optimum', 100 * TR.sg, C1, n2(100 * TR.sg) + '%'], ['estimated, in the sample', 100 * ES.sg, C2, n2(100 * ES.sg) + '%'], ['estimated, in reality', gReal[0], C4, n2(gReal[0]) + '%']], Math.max(100 * TR.sg, 100 * ES.sg, gReal[0]))
        + hbarsHTML('Estimated weights (minimum variance), 10 shares', Array.from(wg, (w, i) => [`${i + 1}. (σ ${n0(100 * sd[i])}%)`, Math.abs(w), w < 0 ? C2 : C1, (w < 0 ? '−' : '') + n0(100 * Math.abs(w)) + '%']), Math.max(...wg.map(Math.abs)));
      f.out.innerHTML = `<span>q0 (GMV) = <b>${n3(q0)}</b></span><span>theory (1 − N/T)^(−1/2) = <b>${n3(1 / Math.sqrt(1 - rr))}</b></span><span>N/T = <b>${n3(rr)}</b></span>`;
      const wt = TR.w(TR.mg);
      explain(f.calc, null, [
        ['From the true parameters: the coefficients of the formula of the frontier and the standard deviation of the minimum variance (GMV) portfolio:', String.raw`A = \mathbf{1}^T\Sigma^{-1}\mathbf{1} = ${F(TR.A, 2)}, \quad B = ${F(TR.B, 3)}, \quad C = ${F(TR.C, 4)}, \qquad \sigma_{\text{GMV}} = \frac{1}{\sqrt A} = ${F(100 * TR.sg, 2)}\%`],
        [`The same estimated from T = ${T} monthly returns, in the sample: the estimated minimum is usually smaller than the true one (the sample is “optimistic”):`, String.raw`\hat\sigma_{\text{GMV}} = \frac{1}{\sqrt{\mathbf{1}^T\hat\Sigma^{-1}\mathbf{1}}} = ${F(100 * ES.sg, 2)}\% \qquad \Big(\sqrt{1 - N/T}\cdot\sigma_{\text{GMV}} = ${F(100 * TR.sg * Math.sqrt(Math.max(0, 1 - rr)), 2)}\%\Big)`],
        ['The standard deviation actually achieved with the estimated weights, measured with the true covariance matrix, and the ratio of this to the true optimum, which is q0:', String.raw`\sqrt{\hat w^T\Sigma\hat w} = ${F(gReal[0], 2)}\%, \qquad q_0 = \frac{${F(gReal[0], 2)}}{${F(100 * TR.sg, 2)}} = ${F(q0, 3)} \quad \text{vs.} \quad \Big(1 - \frac{${N}}{${T}}\Big)^{-1/2} = ${F(1 / Math.sqrt(1 - rr), 3)}`],
        ['The weights are even more uncertain than the risk: the largest difference between the true and the estimated GMV weights (in percentage points):', String.raw`\max_i|\hat w_i - w^{*}_i| = ${F(100 * Math.max(...wg.map((w, i) => Math.abs(w - wt[i]))), 1)}\ \text{percentage points}`],
        ['On the upper branch of the frontier the estimation error of the expected returns dominates: we overestimate the return of the shares that look best in the sample, so the estimated frontier typically runs high, and the one actually achieved is below the true one. The standard error of the estimate of the expected return for one share:', String.raw`\mathrm{se}(\hat\mu_i) = \frac{\sigma_i}{\sqrt{T/12}} = \frac{${F(100 * sd[N - 1], 0)}\%}{\sqrt{${F(T / 12, 1)}}} = ${F(100 * sd[N - 1] / Math.sqrt(T / 12), 2)}\%\ \ (\text{for the riskiest one})`],
      ]);
    }
    upd();
  }

  // ---------- 5. q0 szimulációval ----------
  function q0sim(g, N, T) {
    const X = []; for (let t = 0; t < T; t++) { const row = new Float64Array(N); for (let i = 0; i < N; i++) row[i] = normal(g); X.push(row); }
    const w = gmv(sampleCov(X, true)); if (!w) return NaN; return Math.sqrt(N * dot(w, w));
  }
  function vizQ0(root) {
    const f = frame(root, 'The distribution of q0 and the (1 − N/T)^(−1/2) rule', 'True covariance matrix: identity matrix (the result does not depend on the true standard deviations and correlations). We estimate the matrix from T normal observations, calculate the minimum variance portfolio, and measure its true standard deviation. On the left the mean ± standard deviation of q0 as a function of N/T (12 simulations per grid point) and the theoretical curve; on the right the histogram of q0 at the chosen N/T.');
    const go = later(upd);
    const sN = slider(f.ctr, { label: 'number of assets N', min: 10, max: 100, step: 10, value: 50, format: n0 }, go);
    const sR = slider(f.ctr, { label: 'r = N/T', min: 0.1, max: 0.95, step: 0.05, value: 0.5, format: n2 }, go);
    let seed = 1; buttons(f, [['New simulation', () => { seed++; grid = null; upd(); }]]);
    const [Lp, Rp] = twin(f); let grid = null;
    function upd() {
      const N = sN.value, T = Math.round(N / sR.value), r = N / T;
      if (!grid || grid.N !== N) { const g = rng(300 + seed * 17 + N), pts = []; for (let k = 1; k <= 9; k++) { const rr = k / 10, TT = Math.round(N / rr), q = []; for (let j = 0; j < 12; j++) q.push(q0sim(g, N, TT)); pts.push([N / TT, mean(q), sdev(q)]); } grid = { N, pts }; }
      const reps = Math.max(40, Math.min(200, Math.round(3e8 / (N * N * T / 2)))), g = rng(900 + seed * 13 + N * 7 + T), Q = []; for (let j = 0; j < reps; j++) Q.push(q0sim(g, N, T));
      const mq = mean(Q), sq = sdev(Q), th = 1 / Math.sqrt(1 - r), sQ = Q.slice().sort((a, b) => a - b);
      const curve = []; for (let k = 0; k <= 95; k++) { const x = k / 100; curve.push([x, 1 / Math.sqrt(1 - x)]); }
      const ytop = Math.max(4.6, ...grid.pts.map(p => p[1] + p[2]), mq + sq) * 1.05;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'r = N/T', format: fa, ticks: 5 }, y: { domain: [1, ytop], label: 'q0', format: fa },
        legend: [{ label: '(1 − N/T)^(−1/2)', color: C2 }, { label: 'simulation: mean ± standard deviation', color: C1, point: true }, { label: 'chosen r', color: C4, point: true }],
        series: [{ type: 'line', data: curve, color: C2, width: 2.2, name: 'theory' }].concat(grid.pts.map(p => ({ type: 'segment', from: [p[0], p[1] - p[2]], to: [p[0], p[1] + p[2]], color: fade(C1, 70), width: 2 })))
          .concat([{ type: 'points', data: grid.pts.map(p => [p[0], p[1]]), color: C1, r: 4.5, name: 'simulation' }, { type: 'points', data: [[r, mq]], color: C4, r: 6.5, name: 'chosen' }]),
        tooltip: (p, s) => `<b>${s.name}</b><br>N/T = ${n3(p[0])}<br>q0 = ${n3(p[1])}` });
      const lo = Math.max(1, sQ[0] - 0.05 * (sQ[sQ.length - 1] - sQ[0] + 0.01)), hi = sQ[sQ.length - 1] + 0.05 * (sQ[sQ.length - 1] - sQ[0] + 0.01), hh = hist(Q, lo, hi, 24, reps);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [lo, hi], label: `q0 (N = ${N}, T = ${T})`, format: v => (hi - lo) < 0.2 ? n3(v) : n2(v), ticks: 5 }, y: { domain: [0, hh.max * 1.15], label: 'density', format: fa },
        legend: [{ label: `${reps} simulations`, color: C1 }, { label: 'theory', color: C2 }, { label: 'mean', color: C4 }],
        series: [{ type: 'area', data: hh.pts, color: C1, opacity: 0.3 }, { type: 'line', data: hh.pts, color: C1, width: 1.3, hover: false }, { type: 'vline', value: th, color: C2, dash: '6 4', width: 2 }, { type: 'vline', value: mq, color: C4, dash: '2 3', width: 2 }],
        tooltip: p => `q0 = ${n3(p[0])}` });
      const T11 = N / (1 - 1 / 1.21), T12 = N / (1 - 1 / 1.44);
      f.out.innerHTML = `<span>T = <b>${T}</b></span><span>mean q0: <b>${n3(mq)}</b> (theory ${n3(th)})</span><span>standard deviation of q0: <b>${n3(sq)}</b></span><span>for q0 = 1.1: <b>T = ${Math.ceil(T11)}</b>; for 1.2: <b>${Math.ceil(T12)}</b></span>`;
      explain(f.calc, null, [
        [`The number of observations with N = ${N} and r = ${n2(sR.value)} (rounded to a whole number, so the actual ratio may differ slightly):`, String.raw`T = \frac{N}{r} = ${T}, \qquad \frac{N}{T} = ${F(r, 3)}`],
        ['With the identity matrix the true optimum is the equally weighted portfolio (wᵢ = 1/N, variance 1/N), and the true variance of the estimated portfolio is simply the sum of the squares of the weights. So q0 is:', String.raw`q_0 = \sqrt{\frac{\hat w^T I\,\hat w}{1/N}} = \sqrt{N\sum_i\hat w_i^2}, \qquad \text{in simulation 1: } ${F(Q[0], 4)}`],
        [`The mean and standard deviation of the ${reps} simulations, compared with the limit derived from the Marchenko–Pastur distribution:`, String.raw`\overline{q_0} = ${F(mq, 3)}, \quad \mathrm{sd}(q_0) = ${F(sq, 3)}, \qquad \Big(1 - \frac{N}{T}\Big)^{-1/2} = \Big(1 - ${F(r, 3)}\Big)^{-1/2} = ${F(th, 3)}`],
        ['With a fixed N/T the standard deviation of q0 decreases as N increases (the histogram narrows): for a large N the estimation error is practically deterministic. Try values between N = 10 and N = 100.', String.raw`\mathrm{sd}(q_0) \to 0, \quad q_0 \to \Big(1 - \frac{N}{T}\Big)^{-1/2} \qquad (N \to \infty,\ N/T = \text{const.})`],
        [`The required sample size for a permitted error, by inverting the rule. For ${N} assets:`, String.raw`T = \frac{N}{1 - 1/q_0^2}: \qquad q_0 = 1.1 \Rightarrow T = \frac{${N}}{1 - 1/1.21} = ${F(T11, 1)}, \qquad q_0 = 1.2 \Rightarrow T = \frac{${N}}{1 - 1/1.44} = ${F(T12, 1)}`],
      ]);
    }
    upd();
  }

  // ---------- 6. Spektrumszűrés ----------
  function filtered(S, r) {
    const N = S.length, E = symEig(S, true), lam = E.val, s2 = Math.max(0.05, 1 - lam[0] / N), lp = s2 * (1 + Math.sqrt(r)) ** 2;
    const k = Math.max(1, lam.filter(l => l > lp).length), lb = lam.slice(k).reduce((a, l) => a + Math.max(0, l), 0) / (N - k);
    const F2 = Array.from({ length: N }, (_, i) => { const row = new Float64Array(N); row[i] = lb; return row; });
    for (let l = 0; l < k; l++) { const v = E.vec[l], c = lam[l] - lb; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) F2[i][j] += c * v[i] * v[j]; }
    return { S: F2, k, lb, lp, s2, lam };
  }
  function vizFilter(root) {
    const f = frame(root, 'Filtered and raw covariance matrix in portfolio optimisation', '60 shares: market factor (ρ = 0.25) and 3 sectors (ρₛ = 0.15). On the left the mean of q0 as a function of N/T (8 simulations per grid point) with the raw sample covariance (it can be calculated only for N/T < 1) and with the filtered matrix. On the right, at the chosen N/T, the minimum variance weights of one sample for the first 30 shares: true, raw and filtered.');
    const go = later(upd);
    const sR = slider(f.ctr, { label: 'r = N/T', min: 0.2, max: 1.6, step: 0.1, value: 0.8, format: n1 }, go);
    let seed = 1; buttons(f, [['New simulation', () => { seed++; grid = null; upd(); }]]);
    const [Lp, Rp] = twin(f); const N = 60, K = 3, RM = 0.25, RS = 0.15, C = factorCorr(N, K, RM, RS), w0 = gmv(C), v0 = quadForm(C, w0); let grid = null;
    const q0 = w => Math.sqrt(quadForm(C, w) / v0);
    function one(g, T) { const S = sampleCov(factorSample(g, N, T, K, RM, RS), true), fl = filtered(S, N / T), wf = gmv(fl.S), wr = T - 1 >= N + 2 ? gmv(S) : null; return { fl, wf, wr, qf: q0(wf), qr: wr ? q0(wr) : NaN }; }
    function upd() {
      if (!grid) { const g = rng(500 + seed * 29), pts = []; for (let k = 2; k <= 16; k++) { const T = Math.round(N / (k / 10)), qf = [], qr = []; for (let j = 0; j < 8; j++) { const o = one(g, T); qf.push(o.qf); if (isFinite(o.qr)) qr.push(o.qr); } pts.push([N / T, mean(qf), qr.length ? mean(qr) : NaN]); } grid = pts; }
      const T = Math.round(N / sR.value), r = N / T, o = one(rng(77 + seed * 5 + T), T);
      const curve = []; for (let k = 0; k <= 93; k++) { const x = k / 100; curve.push([x, 1 / Math.sqrt(1 - x)]); }
      const raw = grid.filter(p => isFinite(p[2]) && p[0] < 0.95), ytop = Math.min(4.5, Math.max(2, ...raw.map(p => p[2]), ...grid.map(p => p[1]))) * 1.08;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1.7], label: 'r = N/T', format: fa, ticks: 5 }, y: { domain: [1, ytop], label: 'q0', format: fa },
        legend: [{ label: 'raw sample covariance', color: C2 }, { label: 'filtered matrix', color: C1 }, { label: '(1 − N/T)^(−1/2)', color: MUTED }, { label: 'this sample', color: C4, point: true }],
        series: [{ type: 'line', data: curve, color: MUTED, width: 1.5, dash: '5 4', name: 'theory (raw)' }, { type: 'line', data: raw.map(p => [p[0], p[2]]), color: C2, width: 2.2, name: 'raw' }, { type: 'line', data: grid.map(p => [p[0], p[1]]), color: C1, width: 2.2, name: 'filtered' },
          { type: 'vline', value: 1, color: MUTED, dash: '2 4', width: 1 }, { type: 'points', data: [[r, o.qf]].concat(isFinite(o.qr) && o.qr < ytop ? [[r, o.qr]] : []), color: C4, r: 6, name: 'this sample' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>N/T = ${n2(p[0])}<br>q0 = ${n3(p[1])}` });
      const M = 30, mtf = Math.max(...[...w0.slice(0, M), ...o.wf.slice(0, M)].map(Math.abs)), mraw = o.wr ? Math.max(...o.wr.slice(0, M).map(Math.abs)) : 0, ma = Math.max(mtf * 1.3, Math.min(mraw, 3 * mtf) * 1.08), rawOut = o.wr ? o.wr.slice(0, M).filter(w => Math.abs(w) > ma).length : 0;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, M + 1], label: 'number of the share', format: n0, ticks: 5 }, y: { domain: [-ma, ma], label: 'weight', format: v => n0(100 * v) + '%' },
        legend: [{ label: 'true optimum', color: MUTED, point: true }].concat(o.wr ? [{ label: 'raw estimate', color: C2, point: true }] : []).concat([{ label: 'filtered estimate', color: C1, point: true }]),
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, { type: 'points', data: Array.from(w0.slice(0, M), (w, i) => [i + 1, w]), color: MUTED, r: 5, name: 'true' }]
          .concat(o.wr ? [{ type: 'points', data: Array.from(o.wr.slice(0, M), (w, i) => [i + 1.25, w]), color: C2, r: 3.5, ring: false, name: 'raw' }] : [])
          .concat([{ type: 'points', data: Array.from(o.wf.slice(0, M), (w, i) => [i + 0.75, w]), color: C1, r: 3.5, ring: false, name: 'filtered' }]),
        tooltip: (p, s) => `<b>${s.name}</b><br>share ${Math.round(p[0])}: ${n1(100 * p[1])}%` });
      const err = w => Math.sqrt(w.reduce((a, v, i) => a + (v - w0[i]) ** 2, 0) / dot(w0, w0));
      f.out.innerHTML = `<span>T = <b>${T}</b></span><span>eigenvalues kept k = <b>${o.fl.k}</b></span><span>q0 filtered: <b>${n3(o.qf)}</b></span><span>q0 raw: <b>${o.wr ? n3(o.qr) : 'cannot be calculated'}</b></span>${rawOut ? `<span>outside the right-hand chart: ${rawOut} raw weights</span>` : ''}`;
      explain(f.calc, null, [
        [`After the spectral decomposition of the matrix estimated from the sample (T = ${T}), the upper limit of the noise band (with the market eigenvalue removed):`, String.raw`\hat\lambda_1 = ${F(o.fl.lam[0], 2)}, \quad \sigma^2 = 1 - \frac{${F(o.fl.lam[0], 2)}}{${N}} = ${F(o.fl.s2, 3)}, \quad \lambda_+ = \sigma^2\big(1 + \sqrt{${F(r, 2)}}\big)^2 = ${F(o.fl.lp, 3)}`],
        [`There are k = ${o.fl.k} eigenvalues above the threshold (in the model 1 market and 2 sector eigenvalues are the true signal). The other ${N - o.fl.k} are replaced by their average${r > 1 ? `  (including ${N - T + 1} zeros too, because T − 1 < N)` : ''}:`, String.raw`\bar\lambda = \frac{1}{${N - o.fl.k}}\sum_{l \gt ${o.fl.k}}\hat\lambda_l = ${F(o.fl.lb, 4)}, \qquad \hat\lambda_{\min} = ${F(Math.max(0, o.fl.lam[N - 1]), 4)} \ \to\ \bar\lambda`],
        ['The minimum variance weights with the filtered matrix, and q0 measured with the true covariance matrix:', String.raw`\tilde w = \frac{\tilde\Sigma^{-1}\mathbf{1}}{\mathbf{1}^T\tilde\Sigma^{-1}\mathbf{1}}, \qquad q_0^{\text{filtered}} = \sqrt{\frac{\tilde w^T\Sigma\tilde w}{w^{*T}\Sigma w^{*}}} = ${F(o.qf, 3)}`],
        [o.wr ? 'The same with the raw sample covariance (compared with the value according to the Pafka–Kondor rule):' : 'The raw sample covariance is singular here (T − 1 < N + 2), or nearly so, and therefore cannot be inverted reliably; the filtered matrix, however, can, because its smallest eigenvalue has become the positive average.', o.wr ? String.raw`q_0^{\text{raw}} = ${F(o.qr, 3)}, \qquad \Big(1 - \frac{N}{T}\Big)^{-1/2} = ${F(1 / Math.sqrt(1 - r), 3)}` : String.raw`\lambda_{\min}(\hat\Sigma) = 0, \qquad \lambda_{\min}(\tilde\Sigma) = \bar\lambda = ${F(o.fl.lb, 4)} \gt 0`],
        ['The relative error of the weights (the norm of the deviation from the true optimum compared with the norm of the true weight vector). Filtering improves the risk a lot, but the fluctuation of the weights remains large:', String.raw`\frac{\|\tilde w - w^{*}\|}{\|w^{*}\|} = ${F(err(o.wf), 2)}${o.wr ? String.raw`, \qquad \frac{\|\hat w - w^{*}\|}{\|w^{*}\|} = ${F(err(o.wr), 2)}` : ''}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['aring/randommatrix'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        lam: ['λ', 'Eigenvalue; for a covariance matrix the variance of the portfolio given by the eigenvector belonging to it.'],
        lpm: ['λ±', 'The limits of the Marchenko–Pastur band: σ²(1 ± √r)²; the eigenvalues of pure noise fall between these.'],
        l1: ['λ₁', 'The largest eigenvalue; for returns the market mode.'],
        lbar: ['Averaged eigenvalue', 'The average of the eigenvalues in the noise band (with index k + 1, …, N); filtering replaces them with this.'],
        r: ['r', 'Aspect ratio: N/T, the number of assets divided by the number of observations.'],
        W: ['W', 'Wishart matrix: XᵀX/T, the sample covariance matrix when the true covariance is the identity.'],
        X: ['X', 'Random matrix: for Wigner N × N and symmetric, for Wishart a T × N data matrix, with independent elements of expected value 0 and standard deviation 1.'],
        kap: ['κ', 'The fourth moment of the elements, E X⁴ (3 for the normal).'],
        dij: ['δᵢⱼ', 'Kronecker delta: 1 if i = j, otherwise 0.'],
        dir: ['δ', 'Dirac measure: a unit mass at a single point; the spectral distribution is the average of these.'],
        nu: ['ν', 'Spectral measure: νₙ is the empirical distribution of the scaled eigenvalues, ν the semicircle distribution.'],
        Y: ['Y_Nk', 'The k-th moment of the scaled spectrum: (1/N)·tr(Xᵏ)/(2√N)ᵏ.'],
        Ck: ['C_k', 'Catalan number: (2k)!/(k!(k + 1)!) = 1, 2, 5, 14, 42, …; the moments of the semicircle are C_k/4ᵏ.'],
        Sig: ['Σ', 'The true covariance matrix.'], Sigt: ['Filtered matrix', 'The spectrum-filtered covariance matrix: the noise eigenvalues replaced by their average.'], Sigh: ['Estimated Σ', 'The covariance matrix estimated from the sample.'],
        sij: ['σᵢⱼ', 'The covariance of the i-th and the j-th asset (an element of the matrix Σ).'], sijt: ['Filtered σᵢⱼ', 'An element of the filtered covariance matrix.'],
        s2: ['σ²', 'The variance of the noise part in the correlation matrix: 1 − λ₁/N; we scale the Marchenko–Pastur band with this.'],
        ws: ['w*', 'The weights of the true minimum variance (optimal) portfolio.'], wh: ['Estimated weights', 'The optimal weights obtained from the estimated covariance matrix.'], wt: ['Filtered weights', 'The optimal weights obtained from the filtered covariance matrix.'],
        q0: ['q0', 'The true standard deviation of the estimated optimal portfolio divided by the standard deviation of the true optimum; ≥ 1.'],
        v: ['v⁽ˡ⁾', 'The l-th eigenvector (of unit length); the direction of the weights of a portfolio.'],
        one: ['1', 'A vector of all ones; 1ᵀw = 1 is the condition of full investment.'],
        S: ['S', 'Wishart matrix (sample covariance when the true covariance is the identity).'],
        mu: ['μ', 'Expected return (vector).'], mur: ['μᵣ', 'The return of the risk-free asset.'], mup: ['μₚ', 'The return of the portfolio.'],
        fmp: ['Marchenko–Pastur density', 'The limiting density of the non-zero eigenvalues: √((λ₊ − λ)(λ − λ₋))/(2πrλ).'],
        gam: ['γ', 'Lagrange multiplier.'], lag: ['Lagrangian', 'The sum of the objective function and the constraints, the latter taken with multipliers.'],
        Cij: ['Cᵢⱼ', 'An element of the correlation matrix.'],
      },
      symbols: [
        [String.raw`\\lambda_\\pm|\\lambda_\+|\\lambda_-`, 'lpm'], [String.raw`\\hat\\lambda_1|\\lambda_1(?![0-9])`, 'l1'], [String.raw`\\bar\\lambda`, 'lbar'], [String.raw`\\hat\\lambda(?:_\{?[a-z]+\}?)?|\\lambda(?:_[ilN]|_\{[a-z.0-9]+\})?(?![A-Za-z])`, 'lam'],
        [String.raw`(?<![A-Za-z\\{_^])r(?![A-Za-z_(])`, 'r'], [String.raw`(?<![A-Za-z\\{_])W(?![A-Za-z])`, 'W'], [String.raw`(?<![A-Za-z\\{_])X(?=[_^])`, 'X'],
        [String.raw`\\kappa`, 'kap'], [String.raw`\\delta_\{ij\}`, 'dij'], [String.raw`\\delta(?=_\{\\lambda)`, 'dir'], [String.raw`\\nu(?:_N)?(?![A-Za-z])`, 'nu'], [String.raw`Y_\{N(?:k|2|,2m)\}`, 'Y'],
        [String.raw`(?<![A-Za-z\\{_])C_[kmK123](?![A-Za-z0-9])`, 'Ck'], [String.raw`C_\{ij\}`, 'Cij'],
        [String.raw`\\tilde\\Sigma`, 'Sigt'], [String.raw`\\hat\\Sigma`, 'Sigh'], [String.raw`\\Sigma(?![A-Za-z])`, 'Sig'],
        [String.raw`\\tilde\\sigma_\{ij\}`, 'sijt'], [String.raw`\\hat\\sigma_\{ij\}|\\sigma_\{ij\}`, 'sij'], [String.raw`\\sigma\^2(?!\(m\))`, 's2'],
        [String.raw`w\^\{\*\}(?:_i)?|w\^\{\*T\}`, 'ws'], [String.raw`\\hat w(?:_i|_j|\^T)?`, 'wh'], [String.raw`\\tilde w(?:\^T)?`, 'wt'], [String.raw`q_0`, 'q0'],
        [String.raw`v\^\{\(\w\)T?\}(?:_[ij])?`, 'v'], [String.raw`\\mathbf\{1\}`, 'one'], [String.raw`(?<![A-Za-z\\{_])S(?=\^)`, 'S'],
        [String.raw`\\mu_r`, 'mur'], [String.raw`\\mu_p`, 'mup'], [String.raw`\\mu(?![A-Za-z_])`, 'mu'], [String.raw`f_\{\\text\{MP\}\}`, 'fmp'], [String.raw`\\gamma(?![A-Za-z])`, 'gam'], [String.raw`\\mathcal\{L\}`, 'lag'],
      ],
      terms: [
        ['Wigner matrix', 'Wigner matrix', 'A symmetric random matrix with independent elements of expected value 0 and standard deviation 1 (on and above the main diagonal).'],
        ['Wishart', 'Wishart matrix', 'A random matrix of the form XᵀX/T; the model of the sample covariance matrix.'],
        ['semicircle', 'Semicircle law', 'The limiting distribution of the scaled spectrum of the Wigner matrix: its density is (2/π)√(1 − λ²) on the interval [−1, 1].'],
        ['Marchenko–Pastur', 'Marchenko–Pastur distribution', 'The limiting distribution of the spectrum of the Wishart matrix as N/T → r, on the band [(1 − √r)², (1 + √r)²].'],
        ['eigenvalue', 'Eigenvalue', 'Av = λv: the matrix stretches the direction v λ times.'],
        ['eigenvector', 'Eigenvector', 'The direction that the matrix only stretches; for a symmetric matrix the eigenvectors are perpendicular.'],
        ['spectral decomposition', 'Spectral decomposition', 'A = Σ λₗ v⁽ˡ⁾v⁽ˡ⁾ᵀ: writing the matrix with its eigenvalues and eigenvectors.'],
        ['spectral distribution', 'Empirical spectral distribution', 'A probability measure putting a weight of 1/N on every eigenvalue.'],
        ['Perron–Frobenius', 'Perron–Frobenius theorem', 'The largest eigenvalue of a matrix with positive elements is simple, and its eigenvector has positive elements.'],
        ['Carleman', 'Carleman condition', 'If Σ μ₂ₖ^(−1/(2k)) = ∞, the moments determine the distribution uniquely.'],
        ['Catalan', 'Catalan numbers', '1, 2, 5, 14, 42, …: the number of plane trees and of non-crossing pairings.'],
        ['Borel–Cantelli', 'Borel–Cantelli lemma', 'If the sum of the probabilities of the events is finite, almost surely only finitely many of them occur.'],
        ['method of moments', 'Method of moments', 'Proving the convergence of distributions through the convergence of the moments.'],
        ['market mode', 'Market mode', 'The largest eigenvalue of the correlation matrix and its eigenvector with positive elements: the common movement of the whole market.'],
        ['minimum variance', 'Minimum variance portfolio', 'Of the portfolios with a total weight of 1 the one with the smallest variance: Σ⁻¹1/(1ᵀΣ⁻¹1).'],
        ['efficient frontier', 'Efficient frontier', 'The portfolios with the smallest risk for a given expected return; in the (σ, μ) plane the upper branch of a hyperbola.'],
        ['shortol', 'Short selling', 'Selling a borrowed security; a negative portfolio weight.'],
        ['Sharpe ratio', 'Sharpe ratio', '(E(μₚ) − μᵣ)/σₚ: the return above the risk-free rate per unit of risk.'],
        ['shrinkage estimator', 'Shrinkage estimator', 'It pulls the sample covariance towards a simple target matrix, reducing the variance of the estimate.'],
        ['Ledoit–Wolf', 'Ledoit–Wolf estimator', 'A covariance matrix estimator shrunken with an optimal weight.'],
        ['spectrum filtering', 'Spectrum filtering', 'Averaging out the eigenvalues in the Marchenko–Pastur band of the covariance matrix.'],
        ['stationar', 'Stationarity', 'The distribution does not change over time; without this a long sample does not improve the estimate.'],
        ['margin call', 'Margin call (additional margin)', 'A demand to top up the margin if the loss of the position exceeds the level.'],
        ['securities lending', 'Securities lending', 'A security handed over temporarily for a fee and collateral; the condition of short selling.'],
        ['Lagrange', 'Lagrange method', 'Constrained optimisation: we add the constraints with multipliers to the objective function and set the derivatives to zero.'],
        ['affine equivariant', 'Affin ekvivariancia', 'If we transform the data linearly, the estimator is transformed in the same way.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizWigner(c.querySelector('#viz-wigner')); vizMP(c.querySelector('#viz-mp')); vizReal(c.querySelector('#viz-real'));
      vizFront(c.querySelector('#viz-front')); vizQ0(c.querySelector('#viz-q0')); vizFilter(c.querySelector('#viz-filter'));
      wireJumps(c);
    },
  };
})();
