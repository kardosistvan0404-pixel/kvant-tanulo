/* English version of js/topics/aring-evt.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normPdf, normInv } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pow10 = v => Math.abs(v - Math.round(v)) < 1e-9 ? '10' + String(Math.round(v)).split('').map(ch => SUP[ch]).join('') : '';
  const sgn = v => v < 0 ? `(${F(v, 3)})` : F(v, 3);
  const sci = (v, d = 2) => { if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return `${F(m, d)}\\cdot 10^{${e}}`; };
  const sciT = (v, d = 2) => { if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return `${num(d)(m)}·10${String(e).split('').map(ch => SUP[ch]).join('')}`; };
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    f.ctr.after(box); return out;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });

  // ---------- numerikus segédek ----------
  function lgamma(z) { const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lgamma(1 - z); z -= 1; let a = c[0]; const t = z + 7.5; for (let i = 1; i < 9; i++) a += c[i] / (z + i); return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a); }
  // Nelder–Mead minimalizálás
  function nm(f, x0, step, iters = 400) {
    const n = x0.length; let P = [x0.slice()]; for (let i = 0; i < n; i++) { const p = x0.slice(); p[i] += step[i]; P.push(p); }
    let V = P.map(f);
    for (let it = 0; it < iters; it++) {
      const idx = V.map((v, i) => i).sort((a, b) => V[a] - V[b]); P = idx.map(i => P[i]); V = idx.map(i => V[i]);
      if (Math.abs(V[n] - V[0]) < 1e-10 * (1 + Math.abs(V[0])) && it > 20) break;
      const c = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c[j] += P[i][j] / n;
      const pt = (t) => c.map((cj, j) => cj + t * (P[n][j] - cj));
      const xr = pt(-1), fr = f(xr);
      if (fr < V[0]) { const xe = pt(-2), fe = f(xe); if (fe < fr) { P[n] = xe; V[n] = fe; } else { P[n] = xr; V[n] = fr; } }
      else if (fr < V[n - 1]) { P[n] = xr; V[n] = fr; }
      else { const xc = fr < V[n] ? pt(-0.5) : pt(0.5), fc = f(xc);
        if (fc < Math.min(fr, V[n])) { P[n] = xc; V[n] = fc; }
        else for (let i = 1; i <= n; i++) { P[i] = P[i].map((v, j) => P[0][j] + 0.5 * (v - P[0][j])); V[i] = f(P[i]); } }
    }
    let b = 0; for (let i = 1; i <= n; i++) if (V[i] < V[b]) b = i; return { x: P[b], f: V[b] };
  }
  // GEV
  const gevCdf = (x, mu, s, xi) => { const z = (x - mu) / s; if (Math.abs(xi) < 1e-9) return Math.exp(-Math.exp(-z)); const t = 1 + xi * z; if (t <= 0) return xi > 0 ? 0 : 1; return Math.exp(-Math.pow(t, -1 / xi)); };
  const gevPdf = (x, mu, s, xi) => { const z = (x - mu) / s; if (Math.abs(xi) < 1e-9) return Math.exp(-z - Math.exp(-z)) / s; const t = 1 + xi * z; if (t <= 0) return 0; return Math.pow(t, -1 / xi - 1) * Math.exp(-Math.pow(t, -1 / xi)) / s; };
  // z_p: az a szint, amelyet egy blokk maximuma p valószínűséggel lép túl (visszatérési szint, 1/p blokk)
  const gevRet = (p, mu, s, xi) => { const y = -Math.log(1 - p); return Math.abs(xi) < 1e-9 ? mu - s * Math.log(y) : mu - s / xi * (1 - Math.pow(y, -xi)); };
  function gevNll(d, mu, s, xi) { if (s <= 0) return 1e10; let l = d.length * Math.log(s);
    for (const x of d) { const z = (x - mu) / s; if (Math.abs(xi) < 1e-6) { l += z + Math.exp(-z); } else { const t = 1 + xi * z; if (t <= 0) return 1e10; const lt = Math.log(t); l += (1 / xi + 1) * lt + Math.exp(-lt / xi); } }
    return l; }
  function gevFit(d) {
    const n = d.length, m = d.reduce((u, v) => u + v, 0) / n, sd = Math.sqrt(d.reduce((u, v) => u + (v - m) ** 2, 0) / (n - 1)), s0 = sd * Math.sqrt(6) / Math.PI;
    let best = null;
    for (const xi0 of [-0.2, 0.1, 0.4]) { const r = nm(q => gevNll(d, q[0], Math.exp(q[1]), q[2]), [m - 0.5772 * s0, Math.log(s0), xi0], [0.3 * s0, 0.2, 0.1], 600); if (!best || r.f < best.f) best = r; }
    const r2 = nm(q => gevNll(d, q[0], Math.exp(q[1]), q[2]), best.x, [0.05 * s0, 0.05, 0.03], 600);
    return { mu: r2.x[0], s: Math.exp(r2.x[1]), xi: r2.x[2], nll: r2.f };
  }
  // GPD (túllépések y > 0)
  function gpdNll(y, s, xi) { if (s <= 0) return 1e10; let l = y.length * Math.log(s); for (const v of y) { if (Math.abs(xi) < 1e-6) l += v / s; else { const t = 1 + xi * v / s; if (t <= 0) return 1e10; l += (1 / xi + 1) * Math.log(t); } } return l; }
  function gpdFit(y) { const m = y.reduce((u, v) => u + v, 0) / y.length; let best = null;
    for (const xi0 of [-0.1, 0.2, 0.5]) { const r = nm(q => gpdNll(y, Math.exp(q[0]), q[1]), [Math.log(m * (1 - xi0)), xi0], [0.2, 0.1], 500); if (!best || r.f < best.f) best = r; }
    return { s: Math.exp(best.x[0]), xi: best.x[1], nll: best.f }; }
  // Student-t: mintavétel és eloszlásfüggvény (regularizált nem teljes béta-függvénnyel)
  function gammaSample(g, k) { if (k < 1) return gammaSample(g, k + 1) * Math.pow(Math.max(g(), 1e-300), 1 / k);
    const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { x = normal(g); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = g(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; } }
  const tSample = (g, nu) => normal(g) / Math.sqrt(2 * gammaSample(g, nu / 2) / nu);
  function betacf(a, b, x) { let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-14) break; } return h; }
  function ibeta(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const tSurv = (t, nu) => t >= 0 ? 0.5 * ibeta(nu / (nu + t * t), nu / 2, 0.5) : 1 - 0.5 * ibeta(nu / (nu + t * t), nu / 2, 0.5);
  function tQuantUpper(p, nu) { let lo = 0, hi = 1; while (tSurv(hi, nu) > p) hi *= 2; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (tSurv(m, nu) > p) lo = m; else hi = m; } return (lo + hi) / 2; }
  function normSurv(z) { if (z < 2.5) return 1 - normCdf(z); let cf = z; for (let k = 80; k >= 1; k--) cf = z + k / cf; return normPdf(z) / cf; }

  // ---------- katasztrófakötvény (szemléltető számok) ----------
  const CAT = { N: 100, rf: 0.04, spread: 0.065, pAtt: 0.02, pExh: 0.01, T: 3 };
  const DEALS = {
    cat: { w: 940, h: 330, aria: 'The parties of a catastrophe bond',
      nodes: { S: party(150, 80, 'Sponsor', 'insurer or reinsurer', 'me', 230), V: party(470, 80, 'SPV (Bermuda)', 'special purpose vehicle, only for this deal', 'cp', 250), I: party(800, 80, 'Investors', 'ILS funds, pension funds', 'mkt', 220), C: party(470, 255, 'Collateral trust', 'short government bonds / money market fund', 'bank', 260) },
      edges: [{ from: 'S', to: 'V', label: `risk premium: ${n1(CAT.spread * 100)}% per year`, color: 'c2', lane: -1 }, { from: 'V', to: 'S', label: 'payout if the event occurs', color: 'c4', lane: -1, dash: '5 4' },
        { from: 'I', to: 'V', label: `principal: ${CAT.N} M$`, color: 'c3', lane: -1 }, { from: 'V', to: 'I', label: 'interest: money market + risk spread', color: 'c1', lane: -1 },
        { from: 'V', to: 'C', label: 'invests the principal', color: 'muted', lane: -1 }, { from: 'C', to: 'V', label: 'money market yield, principal at maturity', color: 'muted', lane: -1 }],
      caption: `The catastrophe bond transfers the risk of an extreme loss to the capital market. The sponsor pays a risk premium every year; the investors' money goes into a segregated trust. If there is no event during the term, the investors receive the sum of the money market yield and the premium, and the whole principal at maturity. If the event defined in the contract occurs (for example a storm with a return period of 100 years), the sponsor receives part or all of the principal. The numbers here are illustrative.` },
    catcf: { type: 'cf', n: 12, w: 900, rowH: 105, left: 210, right: 60, ticks: ['0', '', '', '', '1', '', '', '', '2', '', '', '', '3'],
      rows: [{ name: 'No event', sub: 'cash flows of the investor', flows: [{ t: 0, v: -6, text: '−100', color: 'c3' }].concat(Array.from({ length: 12 }, (_, k) => ({ t: k + 1, v: 1.3, text: k === 0 ? 'quarterly interest' : '', color: 'c1' })), [{ t: 12, v: 6, text: '+100', color: 'c3', dx: 10 }]) },
        { name: 'Event in year 2', sub: 'total loss of principal', flows: [{ t: 0, v: -6, text: '−100', color: 'c3' }].concat(Array.from({ length: 6 }, (_, k) => ({ t: k + 1, v: 1.3, text: k === 0 ? 'interest' : '', color: 'c1' })), [{ t: 6.5, v: -2.2, text: 'event: the principal goes to the sponsor', color: 'c4' }]) }],
      caption: `On top the “good” outcome: 12 quarterly interest payments (money market rate + a spread of ${n1(CAT.spread * 100)}%), and the principal is returned at maturity. Below an event in the middle of year 2: the interest payments stop, and the principal goes to cover the losses of the sponsor. The risk spread is a multiple of the annual expected loss (here ${n1((CAT.pAtt + CAT.pExh) / 2 * 100)}%): investors ask for a premium for bearing the rare, large loss.` },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Price Fluctuations · Chapter 2</p>
  <h1>Extreme value theory: the statistics of the worst days</h1>
  <p class="hero-lead">Risk management is not interested in the average day but in the worst: how large is the loss that comes on average once in ten years, and how large is the one that a bank survives with 99.9% certainty. A model estimated from the middle of the distribution says little about these. Extreme value theory gives the limiting distributions of maxima and of values above a threshold: it plays the same role for extremes as the central limit theorem does for averages.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{G(z) = \exp\Big\{-\Big(1 + \xi\,\frac{z - \mu}{\sigma}\Big)^{-1/\xi}\Big\}} \qquad \htmlClass{c-prem}{P(X - u \le y \mid X \gt u) \approx 1 - \Big(1 + \frac{\xi y}{\tilde\sigma}\Big)^{-1/\xi}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>block maxima: generalised extreme value distribution (GEV)</span><span><i class="c-prem-bg"></i>values above a threshold: generalised Pareto distribution (GPD)</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-max"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 L20 40 L30 46 L40 30 L50 38 L60 12 L70 36 L80 28 L90 44 L100 34 L112 40" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><circle cx="60" cy="12" r="5" fill="var(--hero-accent)"/></svg><b>1. Maximumok</b><span>Fisher–Tippett</span></a></li>
    <li><a href="#c-gev"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 56, 40 10, 52 10 S 80 50, 112 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. GEV</b><span>return level</span></a></li>
    <li><a href="#c-becsles"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 C 40 10, 80 10, 110 50" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 40 H 110" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/></svg><b>3. Estimation</b><span>ML, profile likelihood</span></a></li>
    <li><a href="#c-pot"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 30 H 112" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M8 50 L20 44 L30 52 L40 22 L50 46 L60 40 L70 14 L80 48 L90 42 L100 26 L112 50" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/></svg><b>4. Threshold method</b><span>GPD, Hill</span></a></li>
    <li><a href="#c-fugges"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="20" r="5" fill="var(--hero-accent)"/><circle cx="38" cy="26" r="5" fill="var(--hero-accent)"/><circle cx="46" cy="22" r="5" fill="var(--hero-accent)"/><circle cx="90" cy="18" r="5" fill="var(--hero-accent)"/><circle cx="98" cy="24" r="5" fill="var(--hero-accent)"/><path d="M8 34 H 112" stroke="currentColor" stroke-width="2" opacity=".5"/></svg><b>5. Dependence</b><span>extremal index</span></a></li>
    <li><a href="#c-tobb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 10 L60 56 L106 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M14 10 C 40 40, 80 40, 106 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>6. Two dimensions</b><span>Pickands function</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-max">Maxima</a><a href="#c-gev">GEV</a><a href="#c-becsles">Estimation</a><a href="#c-pot">Threshold method</a><a href="#c-fugges">Dependence</a><a href="#c-tobb">Two dimensions</a><a href="#c-cat">Catastrophe bond</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. Preliminaries: <a href="#/aring/stabilis">Stable distributions</a> (the limiting distribution of sums); continuation: <a href="#/aring/varcvar">VaR and CVaR</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Block maximum</b><i>the largest of a period</i><p>We divide the data into blocks of equal length (for example years), and keep only the largest value of each block: $M_n = \max(X_1, \dots, X_n)$. The largest flood of a year or the largest daily loss of a month is like this.</p></div>
  <div><b>Upper endpoint of a distribution</b><i>right endpoint</i><p>$x_F = \sup\{x : F(x) \lt 1\}$: the largest possible value (it can be infinite). The maximum without normalisation always tends to this, so we have to normalise to get a meaningful limiting distribution.</p></div>
  <div><b>Normalisation</b><i>norming constants</i><p>The shift $a_n$ and the scale $b_n \gt 0$: $(M_n - a_n)/b_n$ no longer runs away but tends to a non-degenerate distribution. Their role is the same as that of the normalisation with $\sqrt{n}$ for the average.</p></div>
  <div><b>Max-stability</b><i>closed under maxima</i><p>G is max-stable if the maximum of n independent copies of it is of the same type: $G^n(x) = G(a_nx + b_n)$. The “maximum” counterpart of stable distributions.</p></div>
  <div><b>Maximum domain of attraction (MDA)</b><i>what the maxima tend to</i><p>The distributions F whose normalised maximum tends to G. Fat (power) tail: Fréchet; finite endpoint: typically Weibull; exponentially decreasing tail (normal, exponential): Gumbel.</p></div>
  <div><b>Shape parameter</b><i>ξ</i><p>In the GEV and GPD families ξ decides the type of the tail: ξ &gt; 0 power tail (Fréchet, tail index $\alpha = 1/\xi$), ξ = 0 exponential (Gumbel), ξ &lt; 0 finite endpoint (Weibull). For real stock market losses it is typically 0.1–0.4.</p></div>
  <div><b>Return level and return period</b><i>once in T blocks</i><p>The return level for T blocks is the value that the block maximum exceeds on average once in T blocks: $P(M \gt z) = 1/T$. The “100-year flood” is the T = 100 level for annual maxima.</p></div>
  <div><b>Threshold method (POT)</b><i>peaks over threshold</i><p>Instead of block maxima we use every observation that exceeds a high threshold u, and model the distribution of the excesses ($X - u$). It uses more data, but the choice of the threshold is delicate.</p></div>
  <div><b>Mean excess function</b><i>average excess</i><p>$e(u) = E(X - u \mid X \gt u)$: by how much on average we exceed the threshold if we exceed it. For a GPD it is linear in u, so it is one of the tools for choosing the threshold.</p></div>
  <div><b>Profile likelihood</b><i>one parameter at a time</i><p>For every value of a parameter we are interested in (for example the 100-year level) the log-likelihood maximised over the other parameters. This gives an asymmetric confidence interval that is reliable in small samples too.</p></div>
  <div><b>Extremal index</b><i>θ</i><p>In dependent time series the extreme values come in groups (clusters). θ ∈ (0, 1] is the reciprocal of the average cluster size; it is 1 for an independent series.</p></div>
  <div><b>Ordered sample</b><i>order statistics</i><p>The sample arranged by size: $X_{(1)} \le \dots \le X_{(n)}$. The Hill estimator uses the logarithms of the largest k elements.</p></div>
</div>

<h3>A little history</h3>
<p>In 1928 Ronald Fisher and Leonard Tippett showed that the normalised maximum has only three possible limiting distributions; the full proof was given by Boris Gnedenko in 1943. Emil Gumbel's 1958 book made the method part of engineering practice, primarily in connection with floods and the design of dams: the dykes of the Dutch Delta Plan (after the North Sea storm surge of 1953) were designed for a return level of 10,000 years. The three types were united in the GEV family by Jenkinson (1955). The theory of values above a threshold was worked out by Balkema and de Haan (1974) and by Pickands (1975); the Hill estimator is from 1975. Leadbetter, Lindgren and Rootzén (1983) wrote a fundamental work on the extremes of dependent series. It was brought into finance by the 1997 book of Embrechts, Klüppelberg and Mikosch; since then it has been a basic tool in the measurement of market risk (Basel, expected shortfall at 97.5%) and in insurance (catastrophe risk, Solvency II) too.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A single family for the maxima</strong><p>Whatever “regular” distribution the data come from, the distribution of the block maxima is close to a GEV. This is why we can extrapolate beyond the observed data without having to know the full distribution.</p></div>
  <div class="tile t2"><strong>ξ is the most important number</strong><p>The shape parameter decides how large the very rare events are. With a positive ξ the 100-year level is much further from the 10-year one than in the normal case.</p></div>
  <div class="tile t3"><strong>A trade-off between bias and variance</strong><p>A larger block or a higher threshold: the approximation by the limiting distribution is better, but fewer data remain and the standard deviation of the estimate is larger. Every EVT analysis is the search for this compromise.</p></div>
</div>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The observations are independent and identically distributed, or at most weakly dependent.</b> The Fisher–Tippett theorem is about an independent sample. With weak dependence (under the condition D(u_n)) the limit is still a GEV, but with other parameters, and the clustering of extremes is measured by the extremal index. With strong dependence (for example volatility clusters) the dependence has to be filtered out first.</p>
<p><b>2. The distribution belongs to a maximum domain of attraction.</b> This is true of most continuous distributions, but not of all distributions: for some discrete ones (Poisson, geometric) the normalised maximum has no limiting distribution. It cannot be checked, only accepted; model diagnostics (Q-Q plot, return level plot) indicate if there is a problem.</p>
<p><b>3. The block is long enough, the threshold is high enough.</b> The GEV and the GPD are only limiting distributions; for a finite block size they are approximations. If the block is too short or the threshold too low, the estimate is biased; if it is too long or too high, there are few data and the standard deviation is large.</p>
<p><b>4. The process is stationary.</b> The interpretation of the return level assumes that the extremes of the future come from the same distribution. With climate change, a change in a river bed or a change of regulatory regime the parameters are time-dependent; this has to be handled with moving-window estimation or with covariates.</p>
<p><b>5. The extrapolation stands or falls with the model.</b> We estimate the 100-year level from 20 years of data: about the range beyond the sample only the assumption of the model (the GEV form) says anything. This is why a confidence interval should always be given too, and it is wide and asymmetric at high levels.</p>
</div>
</section>

<section class="sec" id="c-max">
<h2><span class="num">1</span>The limiting distribution of the maximum: the Fisher–Tippett theorem</h2>
<p>The distribution function of the maximum is simple: $P(M_n \le x) = F(x)^n$. As n → ∞, however, this tends to 0 for every $x \lt x_F$; the maximum runs to the endpoint. So we ask whether there is a normalisation $a_n, b_n$ with which the distribution of $(M_n - a_n)/b_n$ tends to a non-degenerate G.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Poisson connection</span>$$P(M_n \le u_n) \to e^{-\tau} \iff n\big(1 - F(u_n)\big) \to \tau$$<p>The number of observations above $u_n$ is Binomial$(n, 1 - F(u_n))$, which tends to Poisson(τ); the maximum is below it if there is none above it.</p></div>
  <div class="fcard"><span class="flabel">Fisher–Tippett (1928)</span>$$P\Big(\frac{M_n - a_n}{b_n} \le z\Big) \to G(z)$$<p>If the limit exists and is non-degenerate, G is necessarily max-stable: of Fréchet, Weibull or Gumbel type.</p></div>
  <div class="fcard"><span class="flabel">The three types</span>$$\Phi_\alpha(x) = e^{-x^{-\alpha}},\ \ \Psi_\alpha(x) = e^{-(-x)^\alpha},\ \ \Lambda(x) = e^{-e^{-x}}$$<p>Fréchet (x &gt; 0), Weibull (x &lt; 0), Gumbel. The same for minima: $\min X_i = -\max(-X_i)$.</p></div>
</div>
<details class="derive"><summary>Derivations: the Poisson connection and the three famous examples</summary>
<p><b>1. Poisson connection.</b> Let $p_n = 1 - F(u_n)$. Then $\ln P(M_n \le u_n) = n\ln(1 - p_n) \approx -np_n \to -\tau$, because $p_n \to 0$. The same backwards: if $F^n(u_n) \to e^{-\tau}$, then $np_n \to \tau$.</p>
<p><b>2. Exponential → Gumbel.</b> $F(x) = 1 - e^{-x}$, $a_n = \ln n$, $b_n = 1$: $F^n(\ln n + z) = \big(1 - e^{-z}/n\big)^n \to \exp(-e^{-z})$. For the normal the limit is Gumbel too, but $a_n \approx \sqrt{2\ln n}$, $b_n = 1/\sqrt{2\ln n}$ to leading order, and the convergence is very slow.</p>
<p><b>3. Pareto → Fréchet.</b> $F(x) = 1 - x^{-\alpha}$ (x ≥ 1), $a_n = 0$, $b_n = n^{1/\alpha}$: $F^n(n^{1/\alpha}z) = \big(1 - z^{-\alpha}/n\big)^n \to \exp(-z^{-\alpha})$. In general: if $1 - F(x) = x^{-\alpha}L(x)$, then with $b_n = F^{\leftarrow}(1 - 1/n)$ $n(1 - F(b_nz)) = \frac{1 - F(b_nz)}{1 - F(b_n)} \to z^{-\alpha}$, so $F^n(b_nz) \to \Phi_\alpha(z)$.</p>
<p><b>4. Uniform(10, 30) → Weibull (sample exam).</b> $P\big(\frac{M_n - a_n}{b_n} \lt t\big) = \big(\frac{a_n + b_nt - 10}{20}\big)^n$. With the choice $a_n = 30$, $b_n = 20/n$ this is $\big(1 + \frac{t}{n}\big)^n \to e^{t} = e^{-(-t)}$ if t &lt; 0 (and 1 if t ≥ 0): Weibull(1). In GEV parameters ξ = −1, μ = −1, σ = 1, because $\big(1 - (t + 1)\big)^{1} = -t$.</p>
<p><b>5. Where there is no limit.</b> If F has a jump at the endpoint (discrete, finite endpoint), $P(M_n \le u_n)$ can tend only to 0 or 1. For a discrete distribution with an infinite endpoint the condition is $\lim\frac{1 - F(x)}{1 - F(x-)} = 1$; this does not hold for the Poisson and geometric distributions, so there is no limiting distribution there either.</p>
</details>
<div class="viz" id="viz-max"></div>
</section>

<section class="sec" id="c-gev">
<h2><span class="num">2</span>The generalised extreme value distribution and the return level</h2>
<p>The three types can be combined into a single three-parameter family. The location parameter is μ, the scale is σ, the shape parameter is ξ. In practice we always fit this, because in this way the data decide which type is appropriate.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">GEV</span>$$G(z) = \exp\Big\{-\Big(1 + \xi\frac{z - \mu}{\sigma}\Big)^{-1/\xi}\Big\}, \quad 1 + \xi\tfrac{z - \mu}{\sigma} \gt 0$$<p>In the limiting case ξ → 0 Gumbel: $\exp\{-e^{-(z - \mu)/\sigma}\}$. ξ &gt; 0 Fréchet ($\alpha = 1/\xi$), ξ &lt; 0 Weibull, with upper endpoint $\mu - \sigma/\xi$.</p></div>
  <div class="fcard"><span class="flabel">Return level</span>$$z_p = \mu - \frac{\sigma}{\xi}\big(1 - y_p^{-\xi}\big), \quad y_p = -\ln(1 - p)$$<p>$G(z_p) = 1 - p$: the block maximum exceeds it with probability p, on average once in 1/p blocks. For ξ = 0 $z_p = \mu - \sigma\ln y_p$.</p></div>
  <div class="fcard"><span class="flabel">Return level plot</span>$$z_p \ \ (\ln y_p \approx \ln p \text{ on the axis})$$<p>ξ = 0: a straight line; ξ &lt; 0: concave, clinging to the endpoint; ξ &gt; 0: convex, steeper and steeper. The main graphical tool for checking the model.</p></div>
</div>
<details class="derive"><summary>Derivation: max-stability, the formula of the return level, and why it “comes sooner” than we would think</summary>
<p><b>1. Max-stability.</b> $G^n(z) = \exp\{-n(1 + \xi s)^{-1/\xi}\}$, where $s = (z - \mu)/\sigma$. Since $n(1 + \xi s)^{-1/\xi} = \big(n^{-\xi}(1 + \xi s)\big)^{-1/\xi}$, and $n^{-\xi}(1 + \xi s) = 1 + \xi s'$ with an s' that is linear in s, $G^n$ is the same kind of GEV, only with another μ and σ (ξ does not change). This is why the block size can be changed: the GEV of the monthly maximum and the GEV of the annual maximum give the same ξ.</p>
<p><b>2. The quantile.</b> $G(z_p) = 1 - p \iff \big(1 + \xi\frac{z_p - \mu}{\sigma}\big)^{-1/\xi} = -\ln(1 - p) = y_p \iff z_p = \mu + \frac{\sigma}{\xi}\big(y_p^{-\xi} - 1\big)$.</p>
<p><b>3. Curvature.</b> $dz_p/d\ln y_p = -\sigma y_p^{-\xi}$. For ξ = 0 this is constant (a straight line); for ξ &gt; 0, for small p (large $1/y_p$), the slope grows: convex; for ξ &lt; 0 it decreases: concave, and $z_p \to \mu - \sigma/\xi$.</p>
<p><b>4. “100-year” ≠ in 100 years.</b> The probability that we exceed the T-year level at least once in T years: $1 - (1 - 1/T)^T \to 1 - e^{-1} \approx 0.632$. So it is larger than 1/2: the “100-year flood” is more likely to occur within 100 years than not.</p>
</details>
<div class="viz" id="viz-gev"></div>
</section>

<section class="sec" id="c-becsles">
<h2><span class="num">3</span>Estimation: maximum likelihood, profile likelihood, goodness of fit</h2>
<p>We fit the GEV to the block maxima ($z_1, \dots, z_m$) with the maximum likelihood method. The log-likelihood has a closed form, but the maximum has to be found numerically, observing the condition $1 + \xi(z_i - \mu)/\sigma \gt 0$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Log-likelihood (ξ ≠ 0)</span>$$\ell = -m\ln\sigma - \Big(\frac{1}{\xi} + 1\Big)\sum_i\ln\Big(1 + \xi\frac{z_i - \mu}{\sigma}\Big) - \sum_i\Big(1 + \xi\frac{z_i - \mu}{\sigma}\Big)^{-1/\xi}$$<p>If any of the brackets is non-positive, the likelihood is 0 (the log-likelihood is −∞).</p></div>
  <div class="fcard"><span class="flabel">Regularity (Smith, 1985)</span>$$\xi \gt -0.5:\ \text{asymptotically normal}$$<p>−1 &lt; ξ ≤ −0.5: it exists, but its behaviour is not the usual one; ξ &lt; −1: there is no local maximum, the largest sample element is the estimate of the endpoint. For financial data ξ &gt; 0 is typical, and there everything is in order.</p></div>
  <div class="fcard"><span class="flabel">Profile likelihood interval</span>$$\Big\{z : 2\big(\ell(\hat\vartheta) - \ell_p(z)\big) \le \chi^2_{1;\,0.95} = 3.84\Big\}$$<p>$\ell_p(z)$: the maximum of the log-likelihood among the parameters whose 100-year level is z. The deviance is asymptotically $\chi^2_1$.</p></div>
</div>
<details class="derive"><summary>Why is the profile likelihood better than the usual ± 1.96 · standard error?</summary>
<p><b>1. Wald interval.</b> By the delta method $\mathrm{Var}(\hat z_p) \approx \nabla z_p^T\,\hat V\,\nabla z_p$, where $\hat V$ is the inverse of the Hessian of the negative log-likelihood (from the observed Fisher information). The interval is $\hat z_p \pm 1.96\sqrt{\mathrm{Var}}$: always symmetric.</p>
<p><b>2. The real uncertainty is asymmetric.</b> Above the high level there are few or no data; if ξ is slightly larger, $z_p$ becomes much larger, if it is smaller, only slightly smaller. The log-likelihood in $z_p$ is therefore skewed, and the parabola approximation is poor.</p>
<p><b>3. Reparametrisation.</b> Instead of μ we take $z_p$ as the parameter: $\mu = z_p + \frac{\sigma}{\xi}(1 - y_p^{-\xi})$. For every fixed $z_p$ we maximise over (σ, ξ): this is $\ell_p(z_p)$. The deviance $D(z_p) = 2(\ell(\hat\vartheta) - \ell_p(z_p))$ is asymptotically $\chi^2_1$, so the range below 3.84 is a 95% interval. According to simulation studies its coverage is better in small and medium samples with a positive ξ.</p>
<p><b>4. Goodness of fit.</b> The Kolmogorov–Smirnov and the $\chi^2$ test are weak; the Anderson–Darling is better: $A^2 = -n - \frac{1}{n}\sum_i(2i - 1)\big(\ln z_{(i)} + \ln(1 - z_{(n+1-i)})\big)$, where $z_{(i)} = \hat G(Z_{(i)})$; it is sensitive to both tails. With estimated parameters the critical values have to be determined by simulation.</p>
</details>
<div class="viz" id="viz-mle"></div>
</section>

<section class="sec" id="c-pot">
<h2><span class="num">4</span>The threshold method: generalised Pareto distribution, mean excess, Hill estimator</h2>
<p>The block maximum method is wasteful: it keeps a single number from a year, even if there were three large losses in that year. The threshold method uses every observation above u. The limiting distribution of the excesses follows from the same GEV.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pickands–Balkema–de Haan</span>$$P(X - u \le y \mid X \gt u) \to 1 - \Big(1 + \frac{\xi y}{\tilde\sigma}\Big)^{-1/\xi}$$<p>$\tilde\sigma = \sigma + \xi(u - \mu)$ as $u \to x_F$. ξ is the same as in the GEV; for ξ = 0 it is exponential.</p></div>
  <div class="fcard"><span class="flabel">Mean excess</span>$$e(u) = E(X - u \mid X \gt u) = \frac{\tilde\sigma_{u_0} + \xi(u - u_0)}{1 - \xi}$$<p>If ξ &lt; 1, it is a linear function of the threshold with slope $\xi/(1 - \xi)$. The linearity of the empirical curve indicates where the GPD range may begin.</p></div>
  <div class="fcard"><span class="flabel">Quantile (VaR) from the POT</span>$$x_p = u + \frac{\tilde\sigma}{\xi}\Big(\Big(\frac{p}{\eta}\Big)^{-\xi} - 1\Big), \quad \hat\eta = \frac{n_u}{n}$$<p>η is the probability of exceeding the threshold. The expected shortfall belonging to it: $\mathrm{ES}_p = \frac{x_p + \tilde\sigma - \xi u}{1 - \xi}$.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Hill estimator</span>$$H_{k,n} = \frac{1}{k}\sum_{j=1}^k\ln X_{(n-j+1)} - \ln X_{(n-k)}$$<p>The average excess of the logarithms of the largest k elements; an estimate of ξ = 1/α for a power-tailed distribution (ξ &gt; 0).</p></div>
  <div class="fcard"><span class="flabel">Hill plot</span>$$k \mapsto H_{k,n}$$<p>Small k: large standard deviation; large k: bias, because the part before the tail counts too. We look for a stable section. It is consistent if $k \to \infty$ and $k/n \to 0$.</p></div>
  <div class="fcard"><span class="flabel">Choosing the threshold (sample exam)</span>$$u \text{ such that above it } \hat e(u) \text{ is nearly linear}$$<p>Threshold too low: the excesses are not yet GPD (bias). Too high: few excesses, large standard deviation. The dependence of the estimated ξ on the threshold (stability plot) also helps.</p></div>
</div>
<details class="derive"><summary>Derivations: the GPD from the GEV, the linearity of the mean excess, the Hill estimator</summary>
<p><b>1. GPD from the GEV.</b> If the block maximum is close to a GEV, then $n(1 - F(x)) \approx \big(1 + \xi\frac{x - \mu}{\sigma}\big)^{-1/\xi}$ for high x (the Poisson connection). So $P(X \gt u + y \mid X \gt u) = \frac{1 - F(u + y)}{1 - F(u)} \approx \Big[\frac{1 + \xi(u + y - \mu)/\sigma}{1 + \xi(u - \mu)/\sigma}\Big]^{-1/\xi} = \Big(1 + \frac{\xi y}{\tilde\sigma}\Big)^{-1/\xi}$, $\tilde\sigma = \sigma + \xi(u - \mu)$.</p>
<p><b>2. Threshold stability.</b> If the excess above u is GPD(σ̃, ξ), then above a higher v it is also a GPD, with the same ξ and with scale $\tilde\sigma_v = \tilde\sigma_u + \xi(v - u)$. This makes the method self-consistent.</p>
<p><b>3. Mean excess.</b> The expected value of the GPD is $\tilde\sigma/(1 - \xi)$ (ξ &lt; 1). Because of threshold stability $e(v) = \frac{\tilde\sigma_u + \xi(v - u)}{1 - \xi}$: linear in v with slope $\xi/(1 - \xi)$, which is positive for ξ &gt; 0. For normal data e(u) is decreasing (the limiting case ξ = 0, slowly, like 1/u).</p>
<p><b>4. Hill estimator.</b> If $P(X \gt x) = Cx^{-\alpha}$ above the threshold, then $\ln X$ is exponential above $\ln u$, with expected excess $1/\alpha = \xi$. The Hill estimator is the sample average of this, with the (k+1)-th largest element as the threshold. For exactly Pareto data this is the maximum likelihood estimate. The slope of the Q-Q plot ($\ln X_{(n-j+1)}$ as a function of $-\ln\frac{j}{n+1}$) is the same.</p>
<p><b>5. The quantile.</b> $P(X \gt x) = P(X \gt u)\,P(X \gt x \mid X \gt u) = \eta\big(1 + \xi\frac{x - u}{\tilde\sigma}\big)^{-1/\xi}$. Setting this equal to p and solving for x gives $x_p$ above. If there are on average $n_y$ excesses per year, the T-year level is the quantile with $p = 1/(Tn_y)$.</p>
</details>
<div class="viz" id="viz-pot"></div>
</section>

<section class="sec" id="c-fugges">
<h2><span class="num">5</span>Dependent observations: the condition D(u_n) and the extremal index</h2>
<p>Financial time series are not independent: a large loss is often followed by further large losses (volatility clusters). With weak dependence the limiting distribution of the maximum is still a GEV, but the extremes arrive in clusters, and this is summarised by a single number, the extremal index.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Condition D(u_n) (Leadbetter, 1974)</span>$$\big|P(\max_{A_1 \cup A_2} \le u_n) - P(\max_{A_1} \le u_n)P(\max_{A_2} \le u_n)\big| \le \alpha(n, \ell)$$<p>If the two index sets are at a distance of at least ℓ, the maxima are nearly independent; $\alpha(n, \ell_n) \to 0$. It is weaker than the usual mixing condition.</p></div>
  <div class="fcard"><span class="flabel">Extremal index</span>$$G_2 = G_1^{\theta}, \quad 0 \lt \theta \le 1$$<p>$G_1$: the limit of the maximum of the independent series with the same marginal, $G_2$: that of the dependent series. ξ is the same; θ = 1/average cluster size.</p></div>
  <div class="fcard"><span class="flabel">Block estimator</span>$$\hat\theta = \frac{\ln(1 - Z_n/k_n)}{r_n\ln(1 - N_n/n)}$$<p>$N_n$: observations above the threshold; $Z_n$: the number of blocks in which there was one; $k_n$ blocks, each of length $r_n$.</p></div>
</div>
<details class="derive"><summary>Derivation: the block estimator, and why it is 1/2 in the example of the sample exam</summary>
<p><b>1. Two estimates of the same thing.</b> One observation remains below u: $F(u) \approx 1 - N_n/n$. The maximum of a block of length $r_n$ remains below u: $P(M_{r_n} \le u) \approx 1 - Z_n/k_n$. By the definition of the extremal index $P(M_{r_n} \le u) \approx F(u)^{\theta r_n}$.</p>
<p><b>2. Taking logarithms.</b> $\ln(1 - Z_n/k_n) = \theta r_n\ln(1 - N_n/n)$, from which $\hat\theta$ above. For small proportions $\hat\theta \approx \frac{Z_n}{N_n}$: the number of clusters divided by the number of excesses, that is, the reciprocal of the average cluster size.</p>
<p><b>3. The code of the sample exam.</b> $x_i$ are independent uniforms, $y_i = \max(x_i, x_{i+1})$. One large $x_i$ raises two successive values of $y$: the clusters are 2 long on average, θ = 1/2. Exactly: $P(\max_{i \le n}y_i \le u) = P(\max_{i \le n+1}x_i \le u) = u^{n+1}$, while for the independent series with marginal $F_Y(u) = u^2$ it would be $u^{2n}$. The ratio of the exponents is $\frac{n+1}{2n} \to \frac{1}{2}$.</p>
<p><b>4. ARMAX example (that of the chart).</b> $X_t = \max(aX_{t-1}, (1 - a)Z_t)$, where the $Z_t$ are independent unit Fréchet variables. The marginal is also unit Fréchet, and a large $Z_t$ starts a cluster decaying geometrically; $\theta = 1 - a$. For a normal series it is enough for the condition D(u_n) that the autocorrelations satisfy $\rho_n\ln n \to 0$; then θ = 1, and the dependence disappears in the extremes.</p>
</details>
<div class="viz" id="viz-ext"></div>
</section>

<section class="sec" id="c-tobb">
<h2><span class="num">6</span>Two dimensions: bivariate extreme value distributions</h2>
<p>We examine the joint extremes of two assets (for example two shares or two rivers) with the coordinate-wise maxima. Important: the two maxima do not necessarily occur on the same day. First we transform the marginals to a common distribution, traditionally to unit Fréchet: $Y_j = -1/\ln F_j(X_j)$. After this only the dependence structure remains.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">de Haan representation</span>$$G(x) = e^{-V(x)}, \quad V(x) = \int_{S_d}\max_j\frac{\omega_j}{x_j}\,dH(\omega)$$<p>H is a spectral measure defined on the unit simplex, $\int\omega_j\,dH = 1$ for every j.</p></div>
  <div class="fcard"><span class="flabel">Pickands function (d = 2)</span>$$G(x_1, x_2) = \exp\Big\{-\Big(\frac{1}{x_1} + \frac{1}{x_2}\Big)A\Big(\frac{x_2}{x_1 + x_2}\Big)\Big\}$$<p>A is convex, $\max(t, 1 - t) \le A(t) \le 1$. A ≡ 1: independence; $A = \max(t, 1 - t)$: full dependence.</p></div>
  <div class="fcard"><span class="flabel">Logistic (Gumbel) model</span>$$G(x) = \exp\Big\{-\Big(\sum_jx_j^{-1/\alpha}\Big)^\alpha\Big\}$$<p>0 &lt; α ≤ 1: α = 1 independence, α → 0 full dependence. $A(t) = (t^{1/\alpha} + (1 - t)^{1/\alpha})^\alpha$.</p></div>
</div>
<details class="derive"><summary>Tail dependence, asymptotic independence, and the steps of the fitting</summary>
<p><b>1. Tail dependence coefficient.</b> $\chi = \lim_{u \to 1}P\big(F_1(X_1) \gt u \mid F_2(X_2) \gt u\big)$. For a bivariate extreme value distribution $\chi = 2 - 2A(1/2)$; in the logistic model $A(1/2) = 2^{\alpha - 1}$, so $\chi = 2 - 2^\alpha$. $\theta_E = 2A(1/2) = 2^\alpha$ is the “extremal coefficient”: $P(Y_1 \le x, Y_2 \le x) = P(Y_1 \le x)^{\theta_E}$, that is, θ_E says to “how many independent variables” the pair corresponds (between 1 and 2).</p>
<p><b>2. Sibuya's theorem.</b> A bivariate distribution is asymptotically independent (the limit of the maxima is the independent G) if $\chi = 0$. The bivariate normal is like this for every ρ &lt; 1: despite the correlation the very large outliers come independently. For fat-tailed elliptical distributions (for example the elliptical model of the <a href="#/aring/stabilis">stable chapter</a> or the t-distribution), on the other hand, χ &gt; 0.</p>
<p><b>3. Positive dependence.</b> Multi-dimensional extreme value distributions are always positively quadrant dependent: $G(x) \ge G_1(x_1)\cdots G_d(x_d)$. Maxima cannot show negative dependence.</p>
<p><b>4. The steps of the fitting (sample exam).</b> (a) Fitting a GEV to each marginal, and transforming to unit Fréchet: $Y_j = -1/\ln\hat F_j(X_j)$. (b) Estimating the dependence structure: non-parametrically (Pickands estimator: $Z_i = \min\big(\frac{Y_{i1}}{t}, \frac{Y_{i2}}{1 - t}\big)$ is exponential with expected value 1/A(t), so $\hat A(t) = n/\sum Z_i$, then a convex minorant) or parametrically (symmetric, asymmetric logistic model, maximum likelihood). (c) Model choice: comparing empirical and theoretical quantiles, or an information criterion (AIC).</p>
</details>
<div class="viz" id="viz-biv"></div>
</section>

<section class="sec" id="c-cat">
<h2><span class="num">7</span>Application: the catastrophe bond</h2>
<p>The return level is not only a theoretical concept: the payment of catastrophe bonds (cat bonds) depends directly on whether an extreme event occurs. The insurer does not hold the risk of the 100-year or 250-year loss in its own capital, but sells it to the capital market in the form of a bond. For the pricing the probability of the event is needed, and this comes from an EVT model (or a catastrophe model).</p>
<div class="deal" data-deal="cat"></div>
<div class="deal" data-deal="catcf"></div>
<h3>How is a catastrophe bond created?</h3>
<ol class="steps">
  <li><span class="who">Sponsor</span><b>Defining the risk.</b> The insurer decides for what event and from what level it wants cover (for example a Florida hurricane, for the layer above the 100-year level of the reinsurance programme), and for what period (typically 3 years).</li>
  <li><span class="who">Modelling agent</span><b>Risk modelling.</b> An independent modelling firm (catastrophe model, EVT-based tail estimate) calculates the “attachment” probability (the chance of the first loss), the “exhaustion” probability (total loss) and the annual expected loss.</li>
  <li><span class="who">Lawyer, SPV</span><b>Trigger and structure.</b> They agree on the trigger: indemnity (the actual loss of the sponsor), industry index (the loss of the whole market), or parametric (for example wind speed at a given point). The SPV is typically set up in Bermuda or Ireland, only for this deal.</li>
  <li><span class="who">Rating agency, arranging bank</span><b>Rating and placement.</b> The bond may be rated (typically in the BB range), and it is sold to qualified institutional investors (in the USA under Rule 144A); the spread is determined by book building.</li>
  <li><span class="who">SPV, collateral trust</span><b>Term.</b> The investors' money goes into short government bonds, so the credit risk is minimal. Interest is paid quarterly: the money market yield and the risk premium paid by the sponsor.</li>
  <li><span class="who">Calculation agent</span><b>Event or maturity.</b> If there is an event, the calculation agent establishes whether the trigger has been met and the size of the loss; the sponsor receives a payment from the collateral trust. If there is no event, the investors get back the principal at maturity.</li>
</ol>
<p>Why do investors buy this? Because the risk of natural catastrophes is practically independent of the stock and bond markets, so it diversifies. The spread is typically a multiple of the annual expected loss. This also shows the essence of extreme value theory: the estimate of the tail is uncertain (a wide confidence interval), and the market asks for a premium for this uncertainty too.</p>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">8</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The 99.9% quantile estimated from the normal distribution is a good estimate.</b><p class="ok">✓ The normal tail underestimates the tail of real financial losses; a good fit in the middle says nothing about the tail. The tail has to be modelled separately, with a GPD or a GEV.</p></div>
  <div class="bad"><b>✗ The 100-year event comes every 100 years, so we can be calm for 99 years.</b><p class="ok">✓ Its chance is 1% in every year; within 100 years it occurs at least once with a chance of 63%, and it can come in successive years too.</p></div>
  <div class="bad"><b>✗ The lower the threshold the better, because there are more data.</b><p class="ok">✓ With a low threshold the excesses are not yet GPD: the estimate is biased. The threshold is a compromise between bias and variance (mean excess plot, stability plot).</p></div>
  <div class="bad"><b>✗ The Hill estimator works for any distribution.</b><p class="ok">✓ It is consistent only if ξ &gt; 0 (power tail). For normal data or data with a finite endpoint it is misleading, and it depends strongly on k.</p></div>
  <div class="bad"><b>✗ The confidence interval for a high return level is ± 1.96 · SE.</b><p class="ok">✓ The uncertainty upwards is much larger; the profile likelihood or the bootstrap gives an asymmetric interval, which reflects reality better.</p></div>
  <div class="bad"><b>✗ In a dependent time series we treat the excesses as independent observations.</b><p class="ok">✓ Because of the clusters an estimate of the standard errors that assumes independence is too optimistic. After declustering we fit only the cluster maxima, and correct with the extremal index.</p></div>
  <div class="bad"><b>✗ If the correlation of two assets is high, their extremes come together too.</b><p class="ok">✓ The normal distribution is asymptotically independent: χ = 0 for any ρ &lt; 1. Tail dependence has to be measured separately (χ, Pickands function, copulas).</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">9</span>Practice questions</h2>
<div class="quiz">
<details><summary>On the basis of the mean excess plot below, what threshold would you choose for fitting a GPD? What is the problem with a threshold that is too low or too high?</summary>
<div class="ans">The threshold above which the empirical mean excess function is nearly linear (for a GPD e(u) is linear). Threshold too low: the excesses do not yet follow the limiting distribution, bias. Too high: few excesses, large standard errors. To model losses we multiply the returns by −1, and so use the values below the negative threshold.</div></details>
<details><summary>X₁, …, Xₙ are independent Uniform(10; 30). With what $a_n, b_n$ does $(M_n - a_n)/b_n$ tend to a GEV distribution, and what are the parameters of the limit?</summary>
<div class="ans">$a_n = 30$, $b_n = 20/n$: $P(\cdot \lt t) = (1 + t/n)^n \to e^t$ (t &lt; 0), this is Weibull(1). With GEV parameters ξ = −1, μ = −1, σ = 1.</div></details>
<details><summary>Explain the code: <code>y[i]=max(x[i],x[i+1])</code>, then by blocks (10) it counts the blocks and elements above the threshold (0.95), and finally <code>ein=log(1-zn/(n/cl))/(cl*log(1-nn/n))</code>. What is <code>ein</code>, and what is its theoretical value?</summary>
<div class="ans">The block estimator of the extremal index: nn is the number of elements above the threshold, zn that of the blocks exceeding the threshold, and the formula is the solution of the equation $(1 - N/n)^{\theta r} = 1 - Z/k$. Since every large x raises two neighbouring values of y, the average cluster size is 2, θ = 0.5.</div></details>
<details><summary>You would like to fit a bivariate extreme value model. What are the steps, and how do you choose among the models?</summary>
<div class="ans">Fitting a GEV to the marginals and transforming to unit Fréchet ($Y_j = -1/\ln F_j(X_j)$); estimating the dependence non-parametrically (spectral measure, Pickands function) or parametrically (symmetric, asymmetric logistic, ML); choice: comparing empirical and theoretical quantiles, AIC.</div></details>
<details><summary>What is the shape of the return level plot for ξ &gt; 0, ξ = 0 and ξ &lt; 0?</summary>
<div class="ans">Plotting $z_p$ as a function of $\ln y_p$ (with rare levels in the growing direction): ξ = 0 a straight line, ξ &gt; 0 convex (the rare levels grow fast), ξ &lt; 0 concave, tending to the endpoint $\mu - \sigma/\xi$.</div></details>
<details><summary>How do we get the GPD from the GEV, and what is the relation between the scales?</summary>
<div class="ans">$n(1 - F(x)) \approx (1 + \xi(x - \mu)/\sigma)^{-1/\xi}$, so the ratio for conditional survival is $(1 + \xi y/\tilde\sigma)^{-1/\xi}$, $\tilde\sigma = \sigma + \xi(u - \mu)$; ξ is common.</div></details>
<details><summary>Why is the profile likelihood interval better for high quantiles?</summary>
<div class="ans">The log-likelihood around the level is skewed (few data in the high range), while the Wald interval is always symmetric. The $\chi^2_1$ approximation of the deviance gives better coverage in small samples too, and the interval is longer upwards.</div></details>
<details><summary>What does the Hill estimator measure, and what is the dilemma in the choice of k?</summary>
<div class="ans">The average of the log-excesses of the largest k elements, an estimate of ξ = 1/α for a power tail. Small k: large standard deviation; large k: bias. It is consistent if k → ∞, k/n → 0; k is chosen for example with a double bootstrap or by minimising the KS distance of the Pareto fit.</div></details>
</div>
</section>
`;

  // ---------- 1. Fisher–Tippett: maximumok konvergenciája ----------
  const NSX = [2, 5, 10, 30, 100, 1000, 10000, 100000];
  const PAR = {
    exp: { name: 'Exponential(1)', lim: [0, 1, 0], dom: [-3, 7], a: n => Math.log(n), b: () => 1, invS: q => -Math.log(q), lnF: x => x <= 0 ? -Infinity : Math.log1p(-Math.exp(-x)), limName: 'Gumbel' },
    par: { name: 'Pareto(3)', lim: [1, 1 / 3, 1 / 3], dom: [0, 4], a: () => 0, b: n => Math.pow(n, 1 / 3), invS: q => Math.pow(q, -1 / 3), lnF: x => x <= 1 ? -Infinity : Math.log1p(-Math.pow(x, -3)), limName: 'Fréchet(3)' },
    uni: { name: 'Uniform(10; 30)', lim: [-1, 1, -1], dom: [-5, 0.5], a: () => 30, b: n => 20 / n, invS: q => 30 - 20 * q, lnF: x => x <= 10 ? -Infinity : x >= 30 ? 0 : Math.log((x - 10) / 20), limName: 'Weibull(1)' },
    nor: { name: 'Normal', lim: [0, 1, 0], dom: [-3, 7], a: n => { const L = Math.sqrt(2 * Math.log(n)); return L - (Math.log(Math.log(n)) + Math.log(4 * Math.PI)) / (2 * L); }, b: n => 1 / Math.sqrt(2 * Math.log(n)), invS: q => -normInv(q), lnF: x => Math.log1p(-normSurv(x)), limName: 'Gumbel' },
  };
  function ksDist(P, n) { const a = P.a(n), b = P.b(n), [m, s, xi] = P.lim; let d = 0;
    for (let k = 0; k <= 200; k++) { const x = P.dom[0] + (P.dom[1] - P.dom[0]) * k / 200, e = Math.exp(n * P.lnF(a + b * x)); d = Math.max(d, Math.abs(e - gevCdf(x, m, s, xi))); } return d; }
  function vizMax(root) {
    const f = frame(root, 'The distribution of the normalised maximum and the limiting distribution', 'From four initial distributions we take 5000 times the maximum of n independent elements (precisely: the distribution function of the maximum is Fⁿ, and we sample directly from this), and draw it with the appropriate normalisation aₙ, bₙ. The orange curve is the limiting GEV density. On the right the largest deviation between the exact and the limiting distribution function as a function of n. The first three curves coincide, because in all three cases Fⁿ(aₙ + bₙx) has the form (1 − y/n)ⁿ; that of the normal distribution decreases very slowly.');
    let key = 'exp';
    const sN = slider(f.ctr, { label: 'block size n', min: 0, max: 7, step: 1, value: 2, format: v => NSX[v].toLocaleString('en-US') }, upd);
    const bs = buttons(f, Object.keys(PAR).map(k => [PAR[k].name, () => { key = k; upd(); }]));
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    const CUR = {}; for (const k in PAR) CUR[k] = NSX.map(n => [Math.log10(n), Math.log10(Math.max(ksDist(PAR[k], n), 1e-6))]);
    const COL = { exp: C1, par: C2, uni: C3, nor: C4 };
    function upd() {
      bs.forEach((b, i) => b.classList.toggle('on', Object.keys(PAR)[i] === key));
      const P = PAR[key], n = NSX[sN.value], a = P.a(n), b = P.b(n), [m, s, xi] = P.lim, g = rng(3 + seed * 71), R = 5000, [x0, x1] = P.dom;
      const nb = 50, w = (x1 - x0) / nb, cnt = new Array(nb).fill(0); let out = 0;
      for (let r = 0; r < R; r++) { const q = -Math.expm1(Math.log(Math.max(g(), 1e-300)) / n), M = P.invS(q), z = (M - a) / b, k = Math.floor((z - x0) / w); if (k >= 0 && k < nb) cnt[k]++; else out++; }
      const hist = cnt.map((c, i) => [x0 + (i + 0.5) * w, c / (R * w)]), dens = []; for (let k = 0; k <= 200; k++) { const x = x0 + (x1 - x0) * k / 200; dens.push([x, gevPdf(x, m, s, xi)]); }
      const ym = Math.max(...hist.map(q => q[1]), ...dens.map(q => q[1])) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [x0, x1], label: '(Mₙ − aₙ) / bₙ', format: n1, ticks: 6 }, y: { domain: [0, ym], label: 'density', format: n2 },
        legend: [{ label: `${P.name}, n = ${n.toLocaleString('en-US')}`, color: C3 }, { label: `limit: ${P.limName}`, color: C4 }],
        series: hist.map(q => ({ type: 'segment', from: [q[0], 0], to: [q[0], q[1]], color: fade(C3, 70), width: 5 })).concat([{ type: 'line', data: dens, color: C4, width: 2.4 }]),
        tooltip: q => `${n2(q[0])}: ${n3(q[1])}` });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 5], label: 'block size n (log scale)', format: pow10, ticks: 5 }, y: { domain: [-6, 0], label: 'sup |Fⁿ(aₙ + bₙx) − G(x)|', format: pow10 },
        legend: Object.keys(PAR).map(k => ({ label: PAR[k].name, color: COL[k] })),
        series: Object.keys(PAR).map(k => ({ type: 'line', data: CUR[k], color: COL[k], width: k === key ? 3 : 1.4, dash: k === key ? '' : '4 3' })).concat([{ type: 'points', data: [CUR[key][sN.value]], color: COL[key], r: 6 }]),
        tooltip: q => `n = ${n0(10 ** q[0])}: ${(10 ** q[1]).toExponential(1).replace('.', '.')}` });
      const ex = Math.exp(n * P.lnF(a + b)), lim = gevCdf(1, m, s, xi), dist = ksDist(P, n);
      f.out.innerHTML = `<span>aₙ = <b>${n3(a)}</b>, bₙ = <b>${b < 0.01 ? b.toExponential(2).replace('.', '.') : n3(b)}</b></span><span>largest deviation: <b>${sciT(dist)}</b></span><span>outside the range: <b>${out}</b> / ${R}</span>`;
      const st = {
        exp: [['For the exponential distribution \\(F(x) = 1 - e^{-x}\\); the normalisation is \\(a_n = \\ln n\\), \\(b_n = 1\\):', String.raw`F^n(\ln n + x) = \Big(1 - \frac{e^{-x}}{n}\Big)^n \to \exp(-e^{-x})`]],
        par: [['For Pareto(3) \\(1 - F(x) = x^{-3}\\); the normalisation is \\(a_n = 0\\), \\(b_n = n^{1/3}\\) (the 1 − 1/n quantile):', String.raw`F^n(n^{1/3}x) = \Big(1 - \frac{x^{-3}}{n}\Big)^n \to \exp(-x^{-3}) = \Phi_3(x)`]],
        uni: [['For Uniform(10; 30) the upper endpoint is 30; the normalisation is \\(a_n = 30\\), \\(b_n = 20/n\\) (sample exam):', String.raw`F^n\Big(30 + \frac{20x}{n}\Big) = \Big(1 + \frac{x}{n}\Big)^n \to e^{x}\ \ (x \lt 0)`]],
        nor: [['For the normal there is no such simple form; the usual normalisation:', String.raw`b_n = \frac{1}{\sqrt{2\ln n}} = ${F(b, 4)}, \quad a_n = \sqrt{2\ln n} - \frac{\ln\ln n + \ln 4\pi}{2\sqrt{2\ln n}} = ${F(a, 4)}`]],
      }[key];
      st.push([`The GEV parameters of the limit: μ = ${n2(m)}, σ = ${n2(s)}, ξ = ${n2(xi)} (${P.limName}). At the point x = 1 the exact and the limiting distribution function:`, String.raw`F^{${n}}(a_n + b_n\cdot 1) = ${F(ex, 5)}, \qquad G(1) = ${F(lim, 5)}`]);
      st.push([`The largest deviation over the whole range is ${sciT(dist)}. ${key === 'nor' ? 'For the normal this is of the order of per cents even at n = 100,000: the Gumbel approximation is good for normal maxima only with very large blocks, so in the GEV fitting the estimated ξ is often negative.' : key === 'uni' || key === 'par' ? 'Here the convergence is of order 1/n: the deviation falls to a tenth if the block size grows tenfold.' : 'For the exponential the convergence is fast, of order 1/n.'}`, String.raw`\sup_x\big|F^n(a_n + b_nx) - G(x)\big| = ${sci(dist)}`]);
      explain(f.calc, null, st);
    }
    upd();
  }

  // ---------- 2. GEV és visszatérési szint ----------
  function vizGev(root) {
    const f = frame(root, 'The shape of the GEV and the return level plot', 'On the left the standard GEV density (μ = 0, σ = 1) with the chosen ξ, dashed the Gumbel case (ξ = 0). On the right the return level as a function of the return period (log scale): for ξ = 0 a straight line, for ξ > 0 it bends upwards, for ξ < 0 it clings to the upper endpoint (orange line).');
    const sX = slider(f.ctr, { label: 'shape parameter ξ', min: -0.6, max: 0.8, step: 0.05, value: 0.2, format: n2 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const xi = Math.abs(sX.value) < 1e-9 ? 0 : sX.value, xs = []; for (let k = 0; k <= 300; k++) xs.push(-3 + 11 * k / 300);
      const d = xs.map(x => [x, gevPdf(x, 0, 1, xi)]), d0 = xs.map(x => [x, gevPdf(x, 0, 1, 0)]), ym = Math.max(...d.map(q => q[1]), 0.37) * 1.12;
      const ser = [{ type: 'line', data: d0, color: MUTED, width: 1.6, dash: '6 4', hover: false }, { type: 'area', data: d, color: C1, opacity: 0.18 }, { type: 'line', data: d, color: C1, width: 2.4 }];
      if (xi < 0) ser.push({ type: 'vline', value: -1 / xi, color: C4, dash: '4 3' });
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-3, 8], label: 'z', format: n0, ticks: 6 }, y: { domain: [0, ym], label: 'density', format: n2 },
        legend: [{ label: `GEV, ξ = ${n2(xi)}`, color: C1 }, { label: 'Gumbel (ξ = 0)', color: MUTED }].concat(xi < 0 ? [{ label: 'upper endpoint', color: C4 }] : []), series: ser, tooltip: q => `g(${n2(q[0])}) = ${n3(q[1])}` });
      const lt = []; for (let k = 0; k <= 120; k++) lt.push(0.2 + 2.8 * k / 120);
      const rl = lt.map(v => [v, gevRet(10 ** -v, 0, 1, xi)]), rl0 = lt.map(v => [v, gevRet(10 ** -v, 0, 1, 0)]);
      const all = rl.concat(rl0).map(q => q[1]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08;
      const s2 = [{ type: 'line', data: rl0, color: MUTED, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: rl, color: C1, width: 2.4 }];
      if (xi < 0) s2.push({ type: 'hline', value: -1 / xi, color: C4, dash: '4 3' });
      const marks = [10, 100].map(T => [Math.log10(T), gevRet(1 / T, 0, 1, xi)]); s2.push({ type: 'points', data: marks, color: C2, r: 5 });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 3], label: 'return period T (blocks, log scale)', format: pow10, ticks: 3 }, y: { domain: [lo - pad, Math.max(hi + pad, xi < 0 ? -1 / xi + pad : hi + pad)], label: 'return level z', format: hi - lo > 40 ? n0 : n1 },
        legend: [{ label: `ξ = ${n2(xi)}`, color: C1 }, { label: 'Gumbel', color: MUTED }, { label: 'T = 10 and 100', color: C2 }], series: s2, tooltip: q => `T = ${n1(10 ** q[0])}: z = ${n2(q[1])}` });
      const z10 = gevRet(0.1, 0, 1, xi), z100 = gevRet(0.01, 0, 1, xi), z1000 = gevRet(0.001, 0, 1, xi), y100 = -Math.log(0.99);
      f.out.innerHTML = `<span>10-year level: <b>${n2(z10)}</b></span><span>100-year: <b>${n2(z100)}</b></span><span>1000-year: <b>${n2(z1000)}</b></span><span>${xi < 0 ? `upper endpoint: <b>${n2(-1 / xi)}</b>` : xi > 0 ? `tail index α = 1/ξ = <b>${n2(1 / xi)}</b>` : 'exponential tail'}</span>`;
      explain(f.calc, null, [
        ['The level for 100 blocks (for example 100 years): p = 0.01, and for this \\(y_p = -\\ln(1 - p)\\):', xi === 0 ? String.raw`y_{0.01} = -\ln 0.99 = ${F(y100, 5)}, \qquad z_{0.01} = \mu - \sigma\ln y_p = -\ln ${F(y100, 5)} = ${F(z100, 3)}` : String.raw`y_{0.01} = ${F(y100, 5)}, \qquad z_{0.01} = \mu - \frac{\sigma}{\xi}\big(1 - y_p^{-\xi}\big) = -\frac{1}{${F(xi, 2)}}\big(1 - ${F(y100, 5)}^{${F(-xi, 2)}}\big) = ${F(z100, 3)}`],
        [`How much larger is the 100-year level than the 10-year one, and the 1000-year one than the 100-year one? In the Gumbel case the two steps are equal (≈ 2.30), for ξ > 0 the second is larger, for ξ < 0 smaller:`, String.raw`z_{0.01} - z_{0.1} = ${F(z100 - z10, 3)}, \qquad z_{0.001} - z_{0.01} = ${F(z1000 - z100, 3)}`],
        xi < 0 ? ['ξ < 0: the endpoint is finite, every return level remains below it:', String.raw`z_{\max} = \mu - \frac{\sigma}{\xi} = -\frac{1}{${F(xi, 2)}} = ${F(-1 / xi, 3)}`] : xi > 0 ? ['ξ > 0: the tail is a power tail, \\(1 - G(z) \\approx (\\xi z)^{-1/\\xi}\\); the tail index and the finite moments:', String.raw`\alpha = \frac{1}{\xi} = ${F(1 / xi, 2)}, \qquad E|Z|^r \lt \infty \iff r \lt ${F(1 / xi, 2)}`] : ['ξ = 0: Gumbel, the tail is exponential, every moment is finite.', String.raw`1 - G(z) \approx e^{-z}`],
        ['The probability that we exceed the 100-year level at least once in 100 years (with independent years):', String.raw`1 - 0.99^{100} = ${F(1 - 0.99 ** 100, 4)} \approx 1 - e^{-1}`],
      ]);
    }
    upd();
  }

  // ---------- 3. ML, Wald és profil-likelihood ----------
  function hess(fn, x, h) { const n = x.length, H = [...Array(n)].map(() => new Array(n).fill(0)), f0 = fn(x);
    for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { const e = (a, b) => { const y = x.slice(); y[i] += a * h[i]; y[j] += b * h[j]; return fn(y); };
      const v = i === j ? (e(1, 0) - 2 * f0 + e(-1, 0)) / (h[i] * h[i]) : (e(1, 1) - e(1, -1) - e(-1, 1) + e(-1, -1)) / (4 * h[i] * h[j]); H[i][j] = H[j][i] = v; } return H; }
  function inv3(M) { const [[a, b, c], [d, e, f], [g, h, i]] = M, A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
    return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]]; }
  function vizMle(root) {
    const f = frame(root, 'GEV fitting and the confidence interval of the 100-year level', 'Simulated block maxima (for example the largest daily loss of m years, in %) with the chosen true ξ (μ = 3, σ = 1). On the left the return level plot: the points are the ordered sample, blue is the fitted, dashed the true curve; at T = 100 the 95% Wald (orange) and profile likelihood (pink) intervals. On the right the deviance as a function of the 100-year level: the part below 3.84 is the profile interval, the dashed parabola the Wald approximation.');
    const sX = slider(f.ctr, { label: 'true ξ', min: -0.3, max: 0.6, step: 0.05, value: 0.2, format: n2 }, upd);
    const sM = slider(f.ctr, { label: 'number of blocks m', min: 15, max: 150, step: 5, value: 30, format: n0 }, upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const xiT = Math.abs(sX.value) < 1e-9 ? 0 : sX.value, m = sM.value, g = rng(17 + seed * 37), MU = 3, SG = 1, p = 0.01, yp = -Math.log(1 - p);
      const d = []; for (let i = 0; i < m; i++) { const u = Math.max(g(), 1e-12); d.push(xiT === 0 ? MU - SG * Math.log(-Math.log(u)) : MU + SG / xiT * (Math.pow(-Math.log(u), -xiT) - 1)); }
      d.sort((a, b) => a - b);
      const fit = gevFit(d), zhat = gevRet(p, fit.mu, fit.s, fit.xi), ztrue = gevRet(p, MU, SG, xiT);
      const nllv = v => gevNll(d, v[0], v[1], v[2]), x = [fit.mu, fit.s, fit.xi], H = hess(nllv, x, [1e-3 * fit.s, 1e-3 * fit.s, 1e-3]), V = inv3(H);
      const gr = [0, 1, 2].map(i => { const h = [1e-5, 1e-5, 1e-5][i], a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h; return (gevRet(p, a[0], a[1], a[2]) - gevRet(p, b[0], b[1], b[2])) / (2 * h); });
      let vz = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) vz += gr[i] * V[i][j] * gr[j]; const se = Math.sqrt(Math.max(vz, 1e-12)), wl = zhat - 1.96 * se, wu = zhat + 1.96 * se;
      // profil-likelihood: μ helyett z a paraméter
      const prof = z => { const obj = q => { const s = Math.exp(q[0]), xx = q[1], mu = Math.abs(xx) < 1e-7 ? z + s * Math.log(yp) : z + s / xx * (1 - Math.pow(yp, -xx)); return gevNll(d, mu, s, xx); };
        let best = null; for (const s0 of [st, [Math.log(fit.s), fit.xi], [Math.log(fit.s), fit.xi + 0.25], [Math.log(fit.s) - 0.3, Math.max(fit.xi - 0.25, -0.45)]]) { const r = nm(obj, s0, [0.1, 0.05], 300); if (!best || r.f < best.f) best = r; }
        st = best.x; return 2 * (best.f - fit.nll); };
      let st = [Math.log(fit.s), fit.xi]; const pts = [[zhat, 0]];
      for (let k = 1; k <= 40; k++) { const z = zhat + k * se / 5, D = prof(z); pts.push([z, D]); if (D > 6) break; }
      st = [Math.log(fit.s), fit.xi]; for (let k = 1; k <= 40; k++) { const z = zhat - k * se / 8, D = prof(z); pts.unshift([z, D]); if (D > 6) break; }
      const cross = side => { const arr = side > 0 ? pts.filter(q => q[0] >= zhat) : pts.filter(q => q[0] <= zhat).reverse(); for (let i = 1; i < arr.length; i++) if (arr[i][1] >= 3.841) { const [z0, d0] = arr[i - 1], [z1, d1] = arr[i]; return z0 + (3.841 - d0) / (d1 - d0) * (z1 - z0); } return NaN; };
      const pl = cross(-1), pu = cross(1);
      // bal: visszatérésiszint-ábra
      const lt = []; for (let k = 0; k <= 100; k++) lt.push(0.05 + 2.45 * k / 100);
      const curve = lt.map(v => [v, gevRet(10 ** -v, fit.mu, fit.s, fit.xi)]), tc = lt.map(v => [v, gevRet(10 ** -v, MU, SG, xiT)]), emp = d.map((z, i) => [-Math.log10(1 - (i + 1) / (m + 1)), z]);
      const yb = curve.concat(tc, emp).map(q => q[1]), lo0 = Math.min(...yb), hi0 = Math.max(...yb), ys = yb.concat([Math.max(wl, lo0 - 0.3 * (hi0 - lo0)), Math.min(isNaN(pu) ? wu : Math.max(pu, wu), hi0 + 1.5 * (hi0 - lo0))]), lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.06, cl = v => Math.max(lo - pad, Math.min(hi + pad, v));
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 2.5], label: 'return period (blocks, log scale)', format: pow10, ticks: 3 }, y: { domain: [lo - pad, hi + pad], label: 'return level', format: n0 },
        legend: [{ label: 'fitted', color: C1 }, { label: 'true', color: MUTED }, { label: 'Wald 95%', color: C4 }, { label: 'profile 95%', color: C2 }],
        series: [{ type: 'line', data: tc, color: MUTED, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: curve, color: C1, width: 2.4 }, { type: 'points', data: emp, color: fade(C3, 85), r: 3, ring: false },
          { type: 'segment', from: [1.94, cl(wl)], to: [1.94, cl(wu)], color: C4, width: 4 }, { type: 'segment', from: [2.06, cl(pl)], to: [2.06, isNaN(pu) ? hi + pad : cl(pu)], color: C2, width: 4 }],
        tooltip: q => `T = ${n1(10 ** q[0])}: ${n2(q[1])}` });
      const zmin = pts[0][0], zmax = pts[pts.length - 1][0], par = []; for (let k = 0; k <= 80; k++) { const z = zmin + (zmax - zmin) * k / 80; par.push([z, ((z - zhat) / se) ** 2]); }
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [zmin, zmax], label: '100-year level z', format: zmax - zmin > 20 ? n0 : n1, ticks: 5 }, y: { domain: [0, 6.5], label: 'deviancia 2(ℓ_max − ℓₚ(z))', format: n0 },
        legend: [{ label: 'profile deviance', color: C2 }, { label: 'Wald-parabola', color: C4 }, { label: 'χ²₁ 95%: 3.84', color: MUTED }, { label: 'true level', color: C1 }],
        series: [{ type: 'hline', value: 3.841, color: MUTED, dash: '4 4' }, { type: 'line', data: par.filter(q => q[1] <= 6.5), color: C4, width: 1.8, dash: '6 4', hover: false }, { type: 'line', data: pts, color: C2, width: 2.6 }, { type: 'vline', value: ztrue, color: C1, dash: '2 3' }],
        tooltip: q => `z = ${n2(q[0])}: D = ${n2(q[1])}` });
      f.out.innerHTML = `<span>ML: μ = <b>${n2(fit.mu)}</b>, σ = <b>${n2(fit.s)}</b>, ξ = <b>${n2(fit.xi)}</b></span><span>100-year level: <b>${n2(zhat)}</b> (true ${n2(ztrue)})</span><span>Wald: <b>[${n2(wl)}; ${n2(wu)}]</b></span><span>profile: <b>[${n2(pl)}; ${isNaN(pu) ? 'very large' : n2(pu)}]</b></span>`;
      explain(f.calc, null, [
        [`We maximise the log-likelihood of the ${m} block maxima with the Nelder–Mead method (started from several values of ξ, with the condition \\(1 + \\xi(z_i - \\mu)/\\sigma \\gt 0\\)):`, String.raw`\hat\mu = ${F(fit.mu, 3)},\quad \hat\sigma = ${F(fit.s, 3)},\quad \hat\xi = ${F(fit.xi, 3)},\qquad \ell(\hat\vartheta) = ${F(-fit.nll, 2)}`],
        ['The estimate of the 100-year level substituted into the formula:', String.raw`\hat z_{0.01} = \hat\mu - \frac{\hat\sigma}{\hat\xi}\big(1 - ${F(yp, 5)}^{-\hat\xi}\big) = ${F(zhat, 3)} \qquad (\text{true: } ${F(ztrue, 3)})`],
        ['Wald interval: the covariance is the inverse of the numerical Hessian of the negative log-likelihood, and the delta method gives the standard deviation of the level:', String.raw`\mathrm{se}(\hat z) = \sqrt{\nabla z^T\hat V\nabla z} = ${F(se, 3)}, \qquad ${F(zhat, 2)} \pm 1.96\cdot ${F(se, 3)} = [${F(wl, 2)};\ ${F(wu, 2)}]`],
        [`Profil-likelihood: minden rögzített z-re μ = z + (σ/ξ)(1 − y^{−ξ}) behelyettesítéssel (σ, ξ) szerint maximalizálunk, és ott vágjuk el, ahol a deviancia 3,84. ${isNaN(pu) ? 'The upper limit is beyond the examined range: from this many data we can rule out almost nothing upwards.' : `The interval is asymmetric: ${n2(pu - zhat)} units upwards, ${n2(zhat - pl)} units downwards.`}`, String.raw`\{z : 2(\ell(\hat\vartheta) - \ell_p(z)) \le 3.84\} = [${F(pl, 2)};\ ${isNaN(pu) ? '\\infty' : F(pu, 2)}]`],
      ]);
    }
    upd();
  }

  // ---------- 4. POT, mean excess, Hill ----------
  function vizPot(root) {
    const f = frame(root, 'Threshold method: mean excess plot, GPD fitting and Hill estimator', 'Ten years (2500 days) of simulated daily losses (%) with a Student t-distribution (ν degrees of freedom, so the true ξ = 1/ν). On the left the empirical mean excess function (points) and, above the chosen threshold, the line following from the fitted GPD. On the right the Hill plot: the estimated ξ by the number k of the largest elements used; the orange line is the true ξ.');
    const sV = slider(f.ctr, { label: 'degrees of freedom ν', min: 2.5, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    const sQ = slider(f.ctr, { label: 'threshold (quantile)', min: 0.8, max: 0.99, step: 0.01, value: 0.95, format: v => n0(v * 100) + '%' }, upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    let cache = null;
    function upd() {
      const nu = sV.value, q = sQ.value, N = 2500, key = nu + ':' + seed;
      if (!cache || cache.key !== key) { const g = rng(29 + seed * 53), x = []; for (let i = 0; i < N; i++) x.push(tSample(g, nu)); x.sort((a, b) => a - b); cache = { key, x }; }
      const x = cache.x, iu = Math.floor(q * N), u = x[iu], y = x.slice(iu + 1).map(v => v - u), nu_ = y.length, fit = gpdFit(y), xiT = 1 / nu;
      // mean excess
      const me = [], suf = new Array(N + 1).fill(0); for (let i = N - 1; i >= 0; i--) suf[i] = suf[i + 1] + x[i];
      for (let i = Math.floor(0.5 * N); i <= N - 10; i += 8) me.push([x[i], suf[i + 1] / (N - i - 1) - x[i]]);
      const vmax = x[N - 10], line = fit.xi < 1 ? [[u, fit.s / (1 - fit.xi)], [vmax, (fit.s + fit.xi * (vmax - u)) / (1 - fit.xi)]] : [];
      const ymx = Math.max(...me.map(p => p[1]), ...(line.length ? line.map(p => p[1]) : [0])) * 1.1;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [x[Math.floor(0.5 * N)], vmax], label: 'threshold u (daily loss, %)', format: n1, ticks: 5 }, y: { domain: [0, ymx], label: 'average excess e(u)', format: n1 },
        legend: [{ label: 'empirical e(u)', color: C3 }, { label: 'from the GPD', color: C1 }, { label: 'chosen threshold', color: C4 }],
        series: [{ type: 'points', data: me, color: fade(C3, 85), r: 3, ring: false }, { type: 'line', data: line, color: C1, width: 2.4, hover: false }, { type: 'vline', value: u, color: C4, dash: '4 3' }],
        tooltip: p => `u = ${n2(p[0])}: e = ${n2(p[1])}` });
      const hill = []; let sl = 0; for (let k = 1; k <= 600; k++) { sl += Math.log(x[N - k]); if (k >= 10 && x[N - k - 1] > 0) hill.push([k, sl / k - Math.log(x[N - k - 1])]); }
      const hk = hill.find(p => p[0] === Math.min(600, nu_)) || hill[hill.length - 1], yh = Math.max(1, ...hill.map(p => p[1])) * 1.05;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 600], label: 'number k of the largest elements used', format: n0, ticks: 6 }, y: { domain: [0, yh], label: 'estimated ξ', format: n2 },
        legend: [{ label: 'Hill estimator', color: C1 }, { label: 'true ξ = 1/ν', color: C4 }, { label: 'GPD ML (at the threshold)', color: C2 }],
        series: [{ type: 'line', data: hill, color: C1, width: 2.2 }, { type: 'hline', value: xiT, color: C4, dash: '4 3' }, { type: 'points', data: [[Math.min(nu_, 600), fit.xi]], color: C2, r: 6 }],
        tooltip: p => `k = ${n0(p[0])}: ${n3(p[1])}` });
      const pp = 0.001, eta = nu_ / N, varP = u + fit.s / fit.xi * (Math.pow(pp / eta, -fit.xi) - 1), es = (varP + fit.s - fit.xi * u) / (1 - fit.xi), h = N * (1 - pp) - 1, i0 = Math.floor(h), varE = x[i0] + (h - i0) * (x[i0 + 1] - x[i0]), varT = tQuantUpper(pp, nu);
      f.out.innerHTML = `<span>threshold u = <b>${n2(u)}</b>, excesses: <b>${nu_}</b></span><span>GPD: scale <b>${n3(fit.s)}</b>, ξ = <b>${n3(fit.xi)}</b> (true ${n3(xiT)})</span><span>99.9% VaR: POT <b>${n2(varP)}</b>, empirical ${n2(varE)}, true ${n2(varT)}</span><span>99.9% ES (POT): <b>${n2(es)}</b></span>`;
      explain(f.calc, null, [
        [`The threshold is the ${n0(q * 100)}% quantile of the sample; there are ${nu_} observations above it, and we fit a GPD to their excesses with maximum likelihood:`, String.raw`u = ${F(u, 3)}, \quad \hat\eta = \frac{n_u}{n} = \frac{${nu_}}{${N}} = ${F(eta, 4)}, \qquad \hat{\tilde\sigma} = ${F(fit.s, 3)}, \quad \hat\xi = ${F(fit.xi, 3)}`],
        ['The mean excess line from the GPD: at the threshold, and its slope:', String.raw`e(u) = \frac{\tilde\sigma}{1 - \xi} = \frac{${F(fit.s, 3)}}{1 - ${sgn(fit.xi)}} = ${F(fit.s / (1 - fit.xi), 3)}, \qquad \text{slope } \frac{\xi}{1 - \xi} = ${F(fit.xi / (1 - fit.xi), 3)}`],
        ['The 99.9% VaR (p = 0.001, a daily loss exceeded on average once in four years) from the POT quantile, and the expected shortfall belonging to it:', String.raw`x_{0.001} = ${F(u, 3)} + \frac{${F(fit.s, 3)}}{${sgn(fit.xi)}}\Big(\Big(\frac{0.001}{${F(eta, 4)}}\Big)^{-${sgn(fit.xi)}} - 1\Big) = ${F(varP, 3)}, \qquad \mathrm{ES} = \frac{${F(varP, 3)} + ${F(fit.s, 3)} - ${sgn(fit.xi)}\cdot ${F(u, 3)}}{1 - ${sgn(fit.xi)}} = ${F(es, 3)}`],
        [`Comparison: the 99.9% quantile of the true t-distribution is ${n2(varT)}, the empirical quantile (between the 2nd and 3rd largest elements) is ${n2(varE)}. The Hill estimator from the same number (k = ${hk[0]}) of elements:`, String.raw`H_{k,n} = \frac{1}{k}\sum_{j=1}^{k}\ln X_{(n-j+1)} - \ln X_{(n-k)} = ${F(hk[1], 3)} \qquad (\text{true } \xi = 1/${F(nu, 1)} = ${F(xiT, 3)})`],
      ]);
    }
    upd();
  }

  // ---------- 5. extrémindex: ARMAX ----------
  function vizExt(root) {
    const f = frame(root, 'Extremes in clusters: estimating the extremal index', 'ARMAX process: Xₜ = max(a·Xₜ₋₁, (1 − a)·Zₜ), where the Zₜ are independent unit Fréchet variables. A large shock keeps the process high for a few more days, so the threshold exceedances come in groups; the true extremal index is θ = 1 − a. On the left the last 250 values of the process (log scale) with the threshold; on the right the block estimator as a function of the threshold.');
    const sA = slider(f.ctr, { label: 'dependence a', min: 0, max: 0.9, step: 0.1, value: 0.5, format: n1 }, upd);
    const sQ = slider(f.ctr, { label: 'threshold (quantile)', min: 0.9, max: 0.995, step: 0.005, value: 0.98, format: v => n1(v * 100) + '%' }, upd);
    const sR = slider(f.ctr, { label: 'block length r', min: 5, max: 50, step: 5, value: 10, format: n0 }, upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    const N = 10000;
    const est = (X, s, q, r) => { const u = s[Math.floor(q * N)], k = Math.floor(N / r); let Nn = 0, Z = 0; for (let b = 0; b < k; b++) { let hit = false; for (let i = b * r; i < (b + 1) * r; i++) if (X[i] > u) { Nn++; hit = true; } if (hit) Z++; } return { u, Nn, Z, k, th: Math.log(1 - Z / k) / (r * Math.log(1 - Nn / (k * r))) }; };
    function upd() {
      const a = Math.round(sA.value * 10) / 10, q = sQ.value, r = sR.value, g = rng(7 + seed * 41), X = []; let x = -1 / Math.log(Math.max(g(), 1e-12));
      for (let i = 0; i < N; i++) { x = Math.max(a * x, (1 - a) * (-1 / Math.log(Math.max(g(), 1e-12)))); X.push(x); }
      const s = X.slice().sort((p, q2) => p - q2), e = est(X, s, q, r), th = 1 - a;
      const tail = X.slice(N - 250).map((v, i) => [i, Math.log10(v)]), ex = tail.filter(p => p[1] > Math.log10(e.u)), ymx = Math.max(...tail.map(p => p[1]), Math.log10(e.u)) + 0.3;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 250], label: 'time (the last 250 observations)', format: n0, ticks: 5 }, y: { domain: [-1, ymx], label: 'Xₜ (log scale)', format: pow10 },
        legend: [{ label: 'process', color: C1 }, { label: 'threshold', color: C4 }, { label: 'exceedance', color: C2 }],
        series: [{ type: 'line', data: tail, color: C1, width: 1.4 }, { type: 'hline', value: Math.log10(e.u), color: C4, dash: '4 3' }, { type: 'points', data: ex, color: C2, r: 4 }],
        tooltip: p => `t = ${p[0]}: ${n2(10 ** p[1])}` });
      const qs = []; for (let v = 0.9; v <= 0.9951; v += 0.005) qs.push(v);
      const thB = qs.map(v => { const z = est(X, s, v, r); return [v * 100, z.th]; }), thS = qs.map(v => { const z = est(X, s, v, r); return [v * 100, z.Z / z.Nn]; });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [90, 99.5], label: 'quantile of the threshold (%)', format: n1, ticks: 5 }, y: { domain: [0, 1.15], label: 'estimated θ', format: n1 },
        legend: [{ label: 'block estimator', color: C1 }, { label: 'Z / N (clusters / exceedances)', color: C3 }, { label: 'true θ = 1 − a', color: C4 }],
        series: [{ type: 'hline', value: th, color: C4, dash: '4 3' }, { type: 'line', data: thS, color: C3, width: 1.6, dash: '5 3' }, { type: 'line', data: thB, color: C1, width: 2.4 }, { type: 'vline', value: q * 100, color: MUTED, dash: '2 3' }],
        tooltip: p => `${n1(p[0])}%: ${n3(p[1])}` });
      f.out.innerHTML = `<span>exceedances N = <b>${e.Nn}</b>, blocks with one Z = <b>${e.Z}</b> / ${e.k}</span><span>estimated θ = <b>${n3(e.th)}</b> (true ${n2(th)})</span><span>average cluster size ≈ <b>${n2(1 / e.th)}</b></span>`;
      explain(f.calc, null, [
        [`The threshold is the ${n1(q * 100)}% quantile. We divide the ${N} observations into ${e.k} blocks of length ${r}, and count the exceedances and the blocks containing an exceedance:`, String.raw`u = ${F(e.u, 2)}, \qquad N_n = ${e.Nn}, \qquad Z_n = ${e.Z}, \qquad k_n = ${e.k}, \quad r_n = ${r}`],
        ['The block estimator: the maximum of a block remains below the threshold with probability \\(F^{\\theta r}\\), and we compare this with the proportion observed:', String.raw`\hat\theta = \frac{\ln(1 - ${e.Z}/${e.k})}{${r}\cdot\ln(1 - ${e.Nn}/${e.k * r})} = \frac{${F(Math.log(1 - e.Z / e.k), 4)}}{${F(r * Math.log(1 - e.Nn / (e.k * r)), 4)}} = ${F(e.th, 3)}`],
        [`Interpretation: θ is the reciprocal of the average cluster size. After a large shock the process decays at the rate of \\(a^j\\), so a cluster consists on average of \\(1/(1 - a) = ${F(1 / th, 2)}\\) exceedances (at a high threshold).`, String.raw`\theta = 1 - a = ${F(th, 2)}, \qquad \frac{Z_n}{N_n} = ${F(e.Z / e.Nn, 3)}`],
        [`Consequence: the distribution of the block maximum is \\(G^\\theta\\), with the same ξ. For the maximum of a section of length n we can calculate as if there were only \\(\\theta n\\) independent observations. ${a >= 0.7 ? 'With strong dependence the estimator depends strongly on the threshold and on the block length too: the clusters can be longer than a block.' : ''}`, String.raw`P(M_n \le u_n) \approx F(u_n)^{\theta n}`],
      ]);
    }
    upd();
  }

  // ---------- 6. kétdimenziós logisztikus modell ----------
  function posStab(al, g) { const V = Math.PI * (g() - 0.5), W = -Math.log(1 - g()); return Math.sin(al * (V + Math.PI / 2)) / Math.pow(Math.cos(V), 1 / al) * Math.pow(Math.cos(Math.PI * al / 2 + (al - 1) * V) / W, (1 - al) / al); }
  function vizBiv(root) {
    const f = frame(root, 'Logistic bivariate extreme value model', 'On the left the Pickands function: the bottom of the orange triangle (max(t, 1 − t)) is full dependence, the upper line (1) is independence, the blue curve is the logistic model; the points are the Â(t) estimated from the simulated sample. On the right 1000 sample elements on the uniform (copula) scale: with a small α the extremes come together, and the upper right corner becomes dense.');
    const sA = slider(f.ctr, { label: 'dependence parameter α', min: 0.1, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const al = sA.value, g = rng(13 + seed * 29), M = 1000, Y = [];
      for (let i = 0; i < M; i++) { const S = al >= 1 - 1e-9 ? 1 : posStab(al, g), e1 = -Math.log(1 - g()), e2 = -Math.log(1 - g()); Y.push([Math.pow(S / e1, al), Math.pow(S / e2, al)]); }
      const A = t => Math.pow(Math.pow(t, 1 / al) + Math.pow(1 - t, 1 / al), al), tt = []; for (let k = 0; k <= 100; k++) tt.push(k / 100);
      const Ahat = []; for (let k = 1; k < 20; k++) { const t = k / 20; let sZ = 0; for (const [y1, y2] of Y) sZ += Math.min(1 / y1 / t, 1 / y2 / (1 - t)); Ahat.push([t, M / sZ]); }
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: 't', format: n1, ticks: 5 }, y: { domain: [0.45, 1.05], label: 'A(t)', format: n1 },
        legend: [{ label: `logistic, α = ${n2(al)}`, color: C1 }, { label: 'estimated Â(t)', color: C3 }, { label: 'bounds', color: C4 }],
        series: [{ type: 'line', data: [[0, 1], [0.5, 0.5], [1, 1]], color: C4, width: 1.4, dash: '4 3', hover: false }, { type: 'hline', value: 1, color: C4, dash: '4 3' }, { type: 'line', data: tt.map(t => [t, A(t)]), color: C1, width: 2.6 }, { type: 'points', data: Ahat, color: C3, r: 4 }],
        tooltip: p => `A(${n2(p[0])}) = ${n3(p[1])}` });
      const U = Y.map(([a, b]) => [Math.exp(-1 / a), Math.exp(-1 / b)]);
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: 'U₁ = exp(−1/Y₁)', format: n1, ticks: 5 }, y: { domain: [0, 1], label: 'U₂ = exp(−1/Y₂)', format: n1 },
        legend: [{ label: '1000 sample elements', color: C1 }], series: [{ type: 'points', data: U, color: fade(C1, 60), r: 2.2, ring: false }], tooltip: p => `(${n3(p[0])}; ${n3(p[1])})` });
      const chi = 2 - Math.pow(2, al), q = 0.95, nb = U.filter(p => p[1] > q).length, both = U.filter(p => p[0] > q && p[1] > q).length, A5 = Ahat[9][1];
      f.out.innerHTML = `<span>χ = 2 − 2<sup>α</sup> = <b>${n3(chi)}</b></span><span>extremal coefficient θ<sub>E</sub> = 2<sup>α</sup> = <b>${n3(2 ** al)}</b></span><span>Kendall's τ = 1 − α = <b>${n2(1 - al)}</b></span><span>in the sample: P(U₁ > 0.95 | U₂ > 0.95) ≈ <b>${nb ? n2(both / nb) : '–'}</b></span>`;
      explain(f.calc, null, [
        ['The distribution function of the logistic model with unit Fréchet marginals, and the Pickands function belonging to it at the point t = 1/2:', String.raw`G(x_1, x_2) = \exp\Big\{-\big(x_1^{-1/\alpha} + x_2^{-1/\alpha}\big)^{\alpha}\Big\}, \qquad A(\tfrac{1}{2}) = 2^{\alpha - 1} = 2^{${F(al - 1, 2)}} = ${F(A(0.5), 4)}`],
        ['Tail dependence and extremal coefficient:', String.raw`\chi = 2 - 2A(\tfrac{1}{2}) = 2 - 2^{${F(al, 2)}} = ${F(chi, 4)}, \qquad \theta_E = 2^{${F(al, 2)}} = ${F(2 ** al, 4)}`],
        ['Non-parametric Pickands estimator from the sample: \\(Z_i = \\min\\big(\\frac{1/Y_{i1}}{t}, \\frac{1/Y_{i2}}{1 - t}\\big)\\) is exponential, with expected value \\(1/A(t)\\):', String.raw`\hat A(\tfrac{1}{2}) = \frac{n}{\sum_i Z_i} = ${F(A5, 4)} \qquad (\text{theoretical: } ${F(A(0.5), 4)})`],
        [`How the simulation works: S is a positive α-stable variable (\\(E\\,e^{-sS} = e^{-s^\\alpha}\\)), \\(E_1, E_2\\) are independent exponentials, and \\(Y_j = (S/E_j)^\\alpha\\). Because of the common S the two coordinates are large together; this is the same idea of a “common scaler” as in the elliptical model of the stable chapter.`, String.raw`P(Y_1 \le x_1, Y_2 \le x_2) = E\,e^{-S(x_1^{-1/\alpha} + x_2^{-1/\alpha})} = e^{-(x_1^{-1/\alpha} + x_2^{-1/\alpha})^\alpha}`],
      ]);
    }
    upd();
  }

  KT.topics['aring/evt'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        xi: ['ξ', 'Shape parameter: ξ > 0 power (Fréchet) tail, tail index 1/ξ; ξ = 0 exponential (Gumbel); ξ < 0 finite endpoint (Weibull).'],
        mu: ['μ', 'The location parameter of the GEV.'], sig: ['σ', 'The scale parameter of the GEV.'], st: ['σ̃', 'The scale parameter of the GPD at the threshold: σ + ξ(u − μ).'],
        Mn: ['Mₙ', 'The maximum of n observations (block maximum).'], an: ['aₙ', 'Normalising shift for the maximum.'], bn: ['bₙ', 'Normalising scale for the maximum (bₙ > 0).'],
        G: ['G', 'The limiting distribution function of the normalised maximum (GEV).'], zp: ['z_p', 'Return level: the block maximum exceeds it with probability p, on average once in 1/p blocks.'],
        yp: ['y_p', '−ln(1 − p) ≈ p.'], u: ['u', 'Threshold in the POT method.'], eta: ['η', 'The probability of exceeding the threshold, P(X > u); its estimate is n_u/n.'],
        e: ['e(u)', 'Mean excess: E(X − u | X > u).'], H: ['H_{k,n}', 'Hill estimator: the average of the log-excesses of the largest k elements.'], th: ['θ', 'Extremal index: the reciprocal of the average cluster size, 0 < θ ≤ 1.'],
        Nn: ['N_n', 'The number of observations above the threshold.'], Zn: ['Z_n', 'The number of blocks in which the threshold was exceeded.'], kn: ['k_n', 'The number of blocks.'], rn: ['r_n', 'The length of the blocks.'],
        A: ['A(t)', 'Pickands function: the dependence structure of the bivariate extreme value distribution; max(t, 1 − t) ≤ A(t) ≤ 1.'], chi: ['χ', 'Tail dependence coefficient: the limit of P(U₁ > u | U₂ > u) as u → 1.'],
        al: ['α', 'Here: the dependence parameter of the logistic model (α = 1 independent, α → 0 full dependence); for the Fréchet type the tail index.'],
        tau: ['τ', 'In the Poisson connection the limit of n(1 − F(uₙ)): the expected number of observations above the threshold.'], ell: ['ℓ', 'Log-likelihood; ℓₚ is the profile log-likelihood.'],
        Phi: ['Φ_α', 'Fréchet distribution function: exp(−x^(−α)), x > 0.'], Psi: ['Ψ_α', 'Weibull-type (reversed) distribution function: exp(−(−x)^α), x < 0.'], Lam: ['Λ', 'Gumbel distribution function: exp(−e^(−x)).'],
        xF: ['x_F', 'The upper endpoint of the distribution: sup{x : F(x) < 1}.'], V: ['V(x)', 'The exponent measure: G = exp(−V).'],
      },
      symbols: [
        [String.raw`\\hat\\xi|\\xi(?![A-Za-z])`, 'xi'], [String.raw`\\hat\\mu|\\mu(?![A-Za-z])`, 'mu'], [String.raw`\\hat\{\\tilde\\sigma\}|\\tilde\\sigma(?:_\{?[uv0]+\}?)?`, 'st'], [String.raw`\\hat\\sigma|\\sigma(?![A-Za-z_])`, 'sig'],
        [String.raw`M_n|M_\{r_n\}`, 'Mn'], [String.raw`(?<![A-Za-z\\{_])a_n`, 'an'], [String.raw`(?<![A-Za-z\\{_])b_n`, 'bn'], [String.raw`\\hat z_\{0\{,\}0?0?1\}|(?<![A-Za-z\\{_])z_p|(?<![A-Za-z\\{_])z_\{0\{,\}0?0?1\}`, 'zp'], [String.raw`(?<![A-Za-z\\{_])y_p`, 'yp'],
        [String.raw`\\hat\\eta|\\eta(?![A-Za-z])`, 'eta'], [String.raw`(?<![A-Za-z\\{_])e\(u\)`, 'e'], [String.raw`H_\{k,n\}`, 'H'], [String.raw`\\hat\\theta|\\theta(?![A-Za-z_])`, 'th'],
        [String.raw`N_n`, 'Nn'], [String.raw`Z_n`, 'Zn'], [String.raw`(?<![A-Za-z\\{_])k_n`, 'kn'], [String.raw`(?<![A-Za-z\\{_])r_n`, 'rn'], [String.raw`(?<![A-Za-z\\{_])A\(t\)`, 'A'], [String.raw`\\chi(?![A-Za-z^_])`, 'chi'],
        [String.raw`\\Phi_\\alpha`, 'Phi'], [String.raw`\\Psi_\\alpha`, 'Psi'], [String.raw`\\Lambda(?![A-Za-z])`, 'Lam'], [String.raw`x_F`, 'xF'], [String.raw`(?<![A-Za-z\\{_])V\(x\)`, 'V'],
      ],
      terms: [
        ['block maxim', 'Block maximum', 'The largest observation of a period (block) of fixed length.'],
        ['Fisher–Tippett', 'Fisher–Tippett theorem', 'The possible non-degenerate limiting distributions of the normalised maximum: Fréchet, Weibull, Gumbel (together: GEV).'],
        ['max-stab', 'Max-stability', 'Gⁿ(x) = G(aₙx + bₙ): the maximum is of the same type.'], ['domain of attraction', 'Maximum domain of attraction', 'The distributions whose normalised maximum tends to a given G.'],
        ['GEV', 'Generalised extreme value distribution (GEV)', 'exp{−(1 + ξ(z − μ)/σ)^(−1/ξ)}: the three types in one family.'], ['GPD', 'Generalised Pareto distribution (GPD)', 'The limiting distribution of the threshold excesses: 1 − (1 + ξy/σ̃)^(−1/ξ).'],
        ['return level', 'Return level', 'The level that the block maximum exceeds on average once in T blocks.'], ['return period', 'Return period', 'T = 1/p: one exceedance on average in this many blocks.'],
        ['mean excess', 'Mean excess function', 'E(X − u | X > u); for a GPD a linear function of the threshold.'], ['Hill-', 'Hill estimator', 'The average of the log-excesses of the largest k elements: an estimate of the tail parameter ξ = 1/α.'],
        ['profile likelihood', 'Profile likelihood', 'The likelihood maximised over the other parameters for fixed values of one parameter; it gives an asymmetric confidence interval.'], ['deviancia', 'Deviancia', '2(ℓ_max − ℓₚ): it has asymptotically a χ² distribution.'],
        ['extremal index', 'Extremal index', 'θ ∈ (0, 1]: the reciprocal of the average cluster size in dependent series.'], ['Pickands', 'Pickands function', 'A(t): the dependence structure of the bivariate extreme value distribution.'],
        ['tail depend', 'Tail dependence', 'The limiting probability that one variable is extreme if the other one is.'], ['asymptotically independent', 'Asymptotic independence', 'χ = 0: the very large values come independently (for example normal distribution, ρ < 1).'],
        ['catastrophe bond', 'Catastrophe bond', 'A bond whose principal goes to the sponsoring insurer if a defined catastrophe event occurs.'], ['SPV', 'SPV', 'Special purpose vehicle: set up only to carry out the given deal, bankruptcy-remote.'],
        ['Anderson–Darling', 'Anderson–Darling test', 'A test of fit based on the weighted squared deviation of the distribution functions, sensitive to both tails.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizMax(c.querySelector('#viz-max')); vizGev(c.querySelector('#viz-gev')); vizMle(c.querySelector('#viz-mle')); vizPot(c.querySelector('#viz-pot')); vizExt(c.querySelector('#viz-ext')); vizBiv(c.querySelector('#viz-biv'));
      wireJumps(c);
    },
  };
})();
