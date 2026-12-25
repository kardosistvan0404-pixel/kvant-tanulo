/* English version of js/topics/aring-varcvar.js. Same sections, ids and calculations as the Hungarian original. */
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
  function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const cc of c) s += cc / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) { let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break; }
    return h; }
  function ibeta(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  function tCdf(x, nu) { const p = 0.5 * ibeta(nu / (nu + x * x), nu / 2, 0.5); return x > 0 ? 1 - p : p; }
  const tPdfLog = (x, nu) => lgamma((nu + 1) / 2) - lgamma(nu / 2) - 0.5 * Math.log(nu * Math.PI) - (nu + 1) / 2 * Math.log(1 + x * x / nu);
  function tInv(p, nu) { let x = normInv(p); for (let it = 0; it < 30; it++) { const d = (tCdf(x, nu) - p) / Math.exp(tPdfLog(x, nu)); x -= Math.max(-2, Math.min(2, d)); if (Math.abs(d) < 1e-10) break; } return x; }
  const t4q = p => { const a = 4 * p * (1 - p), q = Math.cos(Math.acos(Math.sqrt(a)) / 3) / Math.sqrt(a); return Math.sign(p - 0.5) * 2 * Math.sqrt(Math.max(0, q - 1)); };
  const tq = (p, nu) => nu === 4 ? t4q(p) : tInv(p, nu);
  const tSample = (g, nu) => { const z = normal(g); let w = 0; for (let k = 0; k < nu; k++) { const u = normal(g); w += u * u; } return z / Math.sqrt(w / nu); };
  const srt = a => Float64Array.from(a).sort();
  // VaR és CVaR zárt alakban: normális és (szórásra skálázott) t-eloszlás, veszteségre
  function riskNorm(a, s) { const z = normInv(a); return { v: s * z, e: s * normPdf(z) / (1 - a) }; }
  function riskT(a, s, nu) { const k = s * Math.sqrt((nu - 2) / nu), q = tq(a, nu), f = Math.exp(tPdfLog(q, nu)); return { v: k * q, e: k * (nu + q * q) / (nu - 1) * f / (1 - a), q, f, k }; }
  // általános (Acerbi-féle) CVaR diszkrét eloszlásra: VaR + E(X − VaR)⁺/(1 − α)
  function discRisk(xs, ps, a) { const idx = xs.map((x, i) => i).sort((i, j) => xs[i] - xs[j]); let c = 0, v = xs[idx[idx.length - 1]];
    for (const i of idx) { c += ps[i]; if (c >= a - 1e-12) { v = xs[i]; break; } }
    let ex = 0; xs.forEach((x, i) => { if (x > v) ex += ps[i] * (x - v); }); return { v, e: v + ex / (1 - a) }; }
  // empirikus VaR és CVaR rendezett mintából
  const empVaR = (s, a) => s[Math.min(s.length - 1, Math.ceil(a * s.length) - 1)];
  function empES(s, a) { const n = s.length, k = Math.min(n - 1, Math.ceil(a * n) - 1); let t = 0; for (let i = k; i < n; i++) t += s[i]; return t / (n - k); }
  const DEALS = {
    bondcf: { type: 'cf', n: 1, w: 760, rowH: 118, left: 250, right: 90, ticks: ['today', 'in 1 year'],
      rows: [{ name: 'One bond, no default', sub: 'probability 96%', flows: [{ t: 0, v: -100, text: '−100 (purchase price)', color: 'c2' }, { t: 1, v: 106, text: '+106 (principal + interest)', color: 'c3' }] },
        { name: 'One bond, default', sub: 'probability 4%: nothing comes back', flows: [{ t: 0, v: -100, text: '−100 (purchase price)', color: 'c2' }] },
        { name: 'Half and half in two bonds,', sub: 'exactly one default: 7.68%', flows: [{ t: 0, v: -100, text: '−50 − 50', color: 'c2' }, { t: 1, v: 53, text: '+53 (only the survivor pays)', color: 'c4' }] }],
      caption: 'The cash flows of a one-year bond with default risk. For a single bond the probability of default (4%) is smaller than 5%, so the 95% VaR “does not see” the default: VaR = −6, that is, a gain. If we split the money between two independent bonds, the probability that at least one of them defaults is 1 − 0.96² = 7.84% &gt; 5%, and the VaR jumps to 47. According to VaR, therefore, diversification increases risk; according to CVaR it (rightly) reduces it.' },
    putwrite: { w: 960, h: 320, aria: 'The participants of writing a put option',
      nodes: { W: party(160, 80, 'Option writer', 'sells the put option', 'me', 220), B: party(800, 80, 'Option buyer', 'buys protection against a crash', 'cp', 220), K: party(480, 250, 'Clearing house', 'margin, daily settlement', 'bank', 240) },
      edges: [{ from: 'B', to: 'W', label: 'option premium today', color: 'c1', lane: -1 }, { from: 'W', to: 'B', label: 'at expiry max(K − S, 0)', color: 'c2', lane: -1 },
        { from: 'W', to: 'K', label: 'margin deposit', color: 'muted', lane: 0, dash: '4 3' }, { from: 'B', to: 'K', label: 'payment of the premium', color: 'muted', lane: 0, dash: '4 3' }],
      caption: 'Option writing is a typical “asymmetric” risk: the option writer almost always keeps the premium (a small, seemingly certain gain), but rarely, in a large fall, pays a lot. The standard deviation and the 95% VaR hardly detect this rare large loss or not at all if its probability is below 5%; the CVaR, as the average of the tail, does.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Price Fluctuations · Chapter 7</p>
  <h1>VaR and CVaR: how much money should we set aside for the bad days?</h1>
  <p class="hero-lead">Banks and regulators would like to express the risk of a portfolio in a single number: how large a loss can occur on a bad day. VaR is a quantile (“on 99% of the days we lose less than this”), CVaR is the average of the losses beyond the quantile (“if the day is bad already, this much on average”). The chapter is about why it matters which one we use: VaR can penalise diversification, CVaR does not; and their estimation and the choice of model often have a larger effect than the definition itself.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\mathrm{VaR}_\alpha(X) = \inf\{x : P(X \le x) \ge \alpha\}} \qquad \htmlClass{c-prem}{\mathrm{CVaR}_\alpha(X) = \min_C\Big\{C + \frac{E(X - C)^+}{1 - \alpha}\Big\}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the α-quantile of the loss: a loss larger than this occurs with probability at most 1 − α</span><span><i class="c-prem-bg"></i>the average of the tail above the quantile, in the minimum form of Rockafellar and Uryasev</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-koherencia"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="30" width="20" height="28" fill="currentColor" opacity=".5"/><rect x="40" y="38" width="20" height="20" fill="currentColor" opacity=".5"/><rect x="80" y="14" width="26" height="44" fill="var(--hero-accent)"/><path d="M66 36 H76" stroke="currentColor" stroke-width="2"/></svg><b>1. Coherence</b><span>when is a measure good?</span></a></li>
    <li><a href="#c-var"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 30 58, 40 8, 60 8 S 90 58, 112 58" stroke="currentColor" stroke-width="2" fill="none" opacity=".7"/><path d="M84 6 V60" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="4 3"/></svg><b>2. VaR</b><span>quantile and its estimation</span></a></li>
    <li><a href="#c-cvar"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 30 58, 40 8, 60 8 S 90 58, 112 58" stroke="currentColor" stroke-width="2" fill="none" opacity=".7"/><path d="M84 40 C 92 50, 100 56, 112 58 L84 58 Z" fill="var(--hero-accent)"/></svg><b>3. CVaR</b><span>the average of the tail</span></a></li>
    <li><a href="#c-modell"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 34 58, 44 6, 60 6 S 86 58, 112 58" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/><path d="M8 56 C 40 54, 46 14, 60 14 S 80 54, 112 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>4. Model</b><span>normal or t?</span></a></li>
    <li><a href="#c-garch"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M6 32 l6 -3 l6 5 l6 -4 l6 3 l6 -2 l4 -14 l4 26 l4 -20 l4 16 l4 -10 l6 4 l6 -2 l6 2 l6 -1 l6 1 l6 -1 l6 1 l6 -1" stroke="var(--hero-accent)" stroke-width="2" fill="none"/></svg><b>5. GARCH</b><span>risk changing over time</span></a></li>
    <li><a href="#c-portfolio"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 14 C 40 60, 80 60, 110 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="60" cy="49" r="4.5" fill="currentColor"/></svg><b>6. Portfolio</b><span>minimum CVaR</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-koherencia">Coherence</a><a href="#c-var">VaR</a><a href="#c-cvar">CVaR</a><a href="#c-modell">Model dependence</a><a href="#c-garch">GARCH</a><a href="#c-portfolio">Portfolio</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The practical methods of calculating VaR (historical, parametric, Monte Carlo) are in the VaR chapter of the <a href="#/pkk/t02">Financial Risk Management</a> course, fat tails and extreme value theory in the <a href="#/aring/evt">Extreme value theory</a> chapter, and the estimation error of portfolio optimisation in the <a href="#/aring/randommatrix">Random matrices</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Loss variable, sign convention</b><i>positive = bad</i><p>In this chapter X always denotes a <em>loss</em>: a positive value is bad, a negative value is a gain. If the value of the portfolio changes from $V_0$ to $V_1$, the loss is $X = V_0 - V_1$ (or in returns $X = -r$). Two conventions live side by side: risk managers and the lecture put the loss on the right side (then VaR is an upper quantile), many textbooks and some of the R packages the return (then VaR is the negative of a lower quantile). The formulas are the same, only the signs are reversed, so in any problem it is always worth clarifying first on which side the loss is.</p></div>
  <div><b>Confidence level (α)</b><i>0.95, 0.99</i><p>According to the convention of the lecture α is close to 1 (0.95, 0.99), and VaR is the level that the loss does not exceed with probability α. Other sources (for example Acerbi and Tasche, or certain R functions) denote by α the probability of the tail (0.05, 0.01), and write $\mathrm{VaR}_{1\%}$ for the same thing. Regulation speaks of “99% VaR”; when $1 - \alpha$ appears in a formula, that is always the probability of the tail.</p></div>
  <div><b>Quantile and generalised inverse</b><i>also for step functions</i><p>If the distribution function F is continuous and strictly increasing, the α-quantile is simply $F^{-1}(\alpha)$. For a discrete distribution F is a step function and has no inverse, so we use the generalised inverse: $F^{\leftarrow}(\alpha) = \inf\{x : F(x) \ge \alpha\}$, that is, the smallest x where the distribution function reaches α. This always exists, and gives the “leftmost” suitable point of the step function.</p></div>
  <div><b>Risk measure</b><i>one number for the risk</i><p>A function that assigns a real number to every random variable (of the loss type): $R(X)$. The most important interpretation: R(X) is the capital that has to be set aside for the position to be “acceptable”. The standard deviation is a risk measure too, but not in this sense: it is not an amount of capital, and it penalises gains in the same way as losses.</p></div>
  <div><b>Coherent risk measure</b><i>four expectations of common sense</i><p>The four axioms of Artzner, Delbaen, Eber and Heath (1999): translation invariance, positive homogeneity, monotonicity and subadditivity. These state what common sense expects of a capital requirement. Coherence does not guarantee that a measure is “good”, only that it does not contradict these expectations.</p></div>
  <div><b>Subadditivity and diversification</b><i>together not riskier</i><p>$R(X + Y) \le R(X) + R(Y)$: two positions together cannot be riskier than separately. If this is violated, a bank can reduce its capital requirement by breaking its portfolio into parts on paper, and the risk of a combined portfolio cannot be bounded from above by the sum of the risks of the parts.</p></div>
  <div><b>Value at Risk (VaR)</b><i>where the tail begins</i><p>The α-quantile of the loss: $\mathrm{VaR}_\alpha(X) = F_X^{\leftarrow}(\alpha)$. In words: over a given horizon (1 or 10 days) with probability α we do not lose more than this. It says nothing about how large the loss is if the remaining $1 - \alpha$ case occurs.</p></div>
  <div><b>Conditional VaR / Expected Shortfall</b><i>CVaR, ES: the average of the tail</i><p>The average of the tail above the VaR: in the continuous case $E(X \mid X \ge \mathrm{VaR}_\alpha)$. The two names denote the same thing (CVaR has become widespread rather in optimisation, ES in regulation). For a discrete distribution the “conditional expected value” can be understood in several ways; the coherent version is the integral $\frac{1}{1 - \alpha}\int_{\alpha}^{1} \mathrm{VaR}_\beta\,d\beta$.</p></div>
  <div><b>Elliptical distribution</b><i>elliptical contours</i><p>A multivariate distribution whose density (if it exists) is constant along ellipses: $f(x) = g((x - \mu)^T\Sigma^{-1}(x - \mu))$. The multivariate normal and the multivariate t-distribution are such. Its important property is that every linear combination is a shifted, rescaled version of the same type, so the risk of a portfolio is fully determined by the expected value and the standard deviation.</p></div>
  <div><b>Comonotonic variables</b><i>moving together</i><p>X and Y are comonotonic if both are non-decreasing functions of the same variable (for example a share and a call option on it). There is then no diversification: both VaR and CVaR add up exactly.</p></div>
  <div><b>Conditional standard deviation and volatility</b><i>given today's information</i><p>$\sigma_t$ is the standard deviation of tomorrow's return given today's information. In financial time series this changes over time: calm and stormy periods alternate. So VaR should be calculated conditionally ($\mathrm{VaR}_t = z_\alpha\sigma_t$), not from a single distribution of the whole past.</p></div>
  <div><b>Extremal index</b><i>do extremes come in clusters?</i><p>In a stationary series the distribution of the maximum is $P(\max_{t \le n} X_t \le u_n) \approx F(u_n)^{n\theta}$, where $0 \lt \theta \le 1$. For an independent series θ = 1; if the large values come in clusters, θ &lt; 1, and $1/\theta$ is the average number of extreme values belonging to one cluster.</p></div>
  <div><b>Backtesting</b><i>checking against reality</i><p>Checking whether the VaR model keeps the promised level in reality too: with a 99% VaR an exceedance should be seen on about 1% of the days. With independent days the number of exceedances has a binomial distribution, which gives the statistical test (Kupiec test), and the clustering of the exceedances over time also points to an error of the model.</p></div>
</div>

<h3>A little history</h3>
<p>VaR grew out of the internal risk management of the large investment banks at the end of the eighties. Dennis Weatherstone, the chairman of J.P. Morgan, asked to see every day at 4:15 in a single number how much the bank could lose the next day; this became the “4:15 report”, and in 1994 the bank made the methodology public under the name RiskMetrics. In 1996 the Basel Committee on Banking Supervision based the capital requirement of market risk on the 10-day 99% VaR, and for checking the internal models it introduced the “traffic light” system based on the number of exceedances.</p>
<p>The theoretical weakness of VaR was shown by Philippe Artzner, Freddy Delbaen, Jean-Marc Eber and David Heath in 1999: they introduced the concept of the coherent risk measure, and showed that VaR is not subadditive. The proposed replacement became the average of the tail. In 2000 Rockafellar and Uryasev noticed that CVaR can also be written as the value of a one-variable minimisation problem, which in portfolio optimisation leads to a linear programming problem; in 2002 Acerbi and Tasche cleared up the confusion of definitions around discrete distributions. In 2016 (finalised in 2019) the Basel Committee, in the new regulation of market risk (FRTB), made the 97.5% expected shortfall the basis of the capital requirement instead of the 99% VaR.</p>
<p>The modelling of volatility developed in parallel: Robert Engle introduced the ARCH model in 1982 (and received the Nobel Prize in Economics for this in 2003), and Tim Bollerslev generalised it to the GARCH model in 1986. With these VaR becomes “conditional”: tomorrow's risk depends on today's market situation.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>VaR is a single point on the distribution</strong><p>VaR tells only where the bad region of probability $1 - \alpha$ begins, not how large the losses are there. Two portfolios can have very different tails with the same VaR; CVaR already distinguishes them.</p></div>
  <div class="tile t2"><strong>Diversification must not be penalised</strong><p>Of the four axioms of coherence VaR can violate subadditivity: with rare, large losses (default, option writing) the VaR of the split portfolio can be larger than the sum of those of the parts. CVaR is always subadditive.</p></div>
  <div class="tile t3"><strong>The model and time matter more than the formula</strong><p>From the same data the normal and the t-distribution give CVaRs differing by as much as 40%, and the unconditional VaR is too cautious on calm days and too low in a crisis. The estimation error, the choice of model and the change of volatility over time are in practice larger items than the difference between VaR and CVaR.</p></div>
</div>

<h3>The assumptions of the method, and why they are needed</h3>
<div class="assume">
<p><b>1. The distribution of the loss is known or can be estimated well.</b> VaR and CVaR are functions of the distribution, but in reality we have only a sample. If we know the tail of the distribution poorly (few extreme observations), the estimate of the 99% or 99.9% quantile is very inaccurate, and that of the CVaR even more so, because for the average of the tail the rarest observations are needed too.</p>
<p><b>2. The composition of the portfolio does not change over the chosen horizon.</b> The 10-day VaR assumes that we do not close or hedge the positions during the 10 days. If the position can be liquidated quickly, the true risk is smaller; if the liquidity of the market disappears in the crisis, it is larger. This is why every risk factor received its own liquidity horizon in the FRTB.</p>
<p><b>3. The losses are (conditionally) stationary.</b> Past data say something about the future only if the distribution does not change, or at least changes in a known way (for example according to a GARCH model). The unconditional VaR estimated from a long window averages out the change of volatility, and so the exceedances cluster.</p>
<p><b>4. The √h rule of time scaling is exact only for independent, identically distributed returns.</b> Regulation allowed the 10-day VaR to be obtained from the one-day one by multiplying it by $\sqrt{10}$. For normal, independent returns with zero mean this is exact; for fat-tailed or autocorrelated returns it is biased, and with GARCH-type volatility the shape of the distribution over several days is different too.</p>
<p><b>5. Risk can be described by one number.</b> This is a compromise rather than an assumption: a single number can be compared, put into a limit and reported. Its price is that the information on the shape of the tail is lost; so besides VaR it is worth looking at CVaR, stress tests and scenarios too.</p>
</div>
</section>

<section class="sec" id="c-koherencia">
<h2><span class="num">1</span>Coherent risk measures</h2>
<p>What do we expect of a capital requirement? The lecture lists four properties; X and Y are loss variables, c is a real number, a &gt; 0. Behind each there is a sensible financial expectation.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Translation invariance (additivity)</span>$$R(X + c) = R(X) + c$$<p>If we add a certain amount c to the loss, the capital needed grows by exactly c. Consequence: $R(X - R(X)) = 0$, that is, if we set aside a capital of R(X), the position is just acceptable.</p></div>
  <div class="fcard"><span class="flabel">2. Positive homogeneity</span>$$R(aX) = aR(X), \quad a \gt 0$$<p>Doubling the position doubles the risk too. This is reasonable for small positions; for very large ones the risk can grow faster because of liquidity risk, so there are also risk measures that are only convex (not homogeneous).</p></div>
  <div class="fcard"><span class="flabel">3. Monotonicity</span>$$X \le Y \text{ (almost surely)} \Rightarrow R(X) \le R(Y)$$<p>If a position loses at most as much as another in every outcome, its risk cannot be larger either. The standard deviation does not satisfy this: a certain gain has zero standard deviation, while a gain that is sometimes even larger does not.</p></div>
  <div class="fcard"><span class="flabel">4. Subadditivity (convexity)</span>$$R(wX + (1 - w)Y) \le wR(X) + (1 - w)R(Y)$$<p>The lecture writes this convex form. With homogeneity this is equivalent to the subadditivity $R(X + Y) \le R(X) + R(Y)$. Its meaning: diversification cannot increase risk.</p></div>
</div>
<details class="derive"><summary>Why are convexity and subadditivity equivalent for a homogeneous measure?</summary>
<p><b>From subadditive to convex.</b> If R is subadditive and positively homogeneous, then $R(wX + (1 - w)Y) \le R(wX) + R((1 - w)Y) = wR(X) + (1 - w)R(Y)$ if $0 \lt w \lt 1$.</p>
<p><b>From convex to subadditive.</b> If R is convex and homogeneous, with the choice $w = 1/2$, $R(X + Y) = 2R\big(\tfrac12X + \tfrac12Y\big) \le 2\big(\tfrac12R(X) + \tfrac12R(Y)\big) = R(X) + R(Y)$.</p>
<p><b>Without homogeneity.</b> The two concepts separate: convex risk measures (Föllmer and Schied, 2002) give up homogeneity but keep convexity, because the expectation that “a large position is disproportionately risky” is compatible with rewarding diversification.</p>
</details>

<h3>VaR satisfies the first three</h3>
<p>VaR is a quantile, and a quantile remains a quantile after a strictly increasing, continuous function. So $\mathrm{VaR}_\alpha(X + c) = \mathrm{VaR}_\alpha(X) + c$ and $\mathrm{VaR}_\alpha(aX) = a\,\mathrm{VaR}_\alpha(X)$ ($a \gt 0$). If $X \le Y$, then $P(X \le x) \ge P(Y \le x)$ for every x, so the distribution function of X reaches the level α at the latest where that of Y does: $\mathrm{VaR}_\alpha(X) \le \mathrm{VaR}_\alpha(Y)$. The trouble is with the fourth.</p>

<h3>The counterexample of the lecture</h3>
<p>Let the distribution of the loss Z be: $P(Z = 1) = 0.91$, $P(Z = 90) = 0.04$, $P(Z = 100) = 0.01$, $P(Z = 200) = 0.04$. Let us split it into two parts: X is the part of the small losses ($X = Z$ if $Z \lt 100$, otherwise 0), Y that of the large ones ($Y = Z$ if $Z \ge 100$, otherwise 0). Then in every outcome $Z = X + Y$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The distribution of X</span>$$P(X = 0) = 0.05,\ P(X = 1) = 0.91,\ P(X = 90) = 0.04$$<p>$P(X \le 1) = 0.96 \ge 0.95$, but $P(X \le 0) = 0.05$, so $\mathrm{VaR}_{0.95}(X) = 1$.</p></div>
  <div class="fcard"><span class="flabel">The distribution of Y</span>$$P(Y = 0) = 0.95,\ P(Y = 100) = 0.01,\ P(Y = 200) = 0.04$$<p>$P(Y \le 0) = 0.95$ already reaches α, so $\mathrm{VaR}_{0.95}(Y) = 0$: the large losses have a total probability of 5%, and this just “fits” into the tail.</p></div>
  <div class="fcard"><span class="flabel">The distribution of Z = X + Y</span>$$P(Z \le 1) = 0.91 \lt 0.95 \le P(Z \le 90) = 0.95$$<p>$\mathrm{VaR}_{0.95}(Z) = 90 \gt 1 + 0 = \mathrm{VaR}(X) + \mathrm{VaR}(Y)$. According to VaR the risk of the combined position is 90 times the sum of the parts.</p></div>
</div>
<p>What happened? Separately, in both parts the probability of the bad outcomes is at most 5%, so VaR “slips past” them in both. Together the probability of the bad outcomes is 9%, and the quantile slides into the loss of 90. In the same example the CVaR is $\mathrm{CVaR}(X) = 72.2$, $\mathrm{CVaR}(Y) = 180$, $\mathrm{CVaR}(Z) = 180 \le 252.2$: the average of the tail cannot slip past the rare losses.</p>
<details class="derive"><summary>Calculating the CVaR values step by step</summary>
<p><b>Formula.</b> $\mathrm{CVaR}_\alpha = \mathrm{VaR}_\alpha + E(X - \mathrm{VaR}_\alpha)^+/(1 - \alpha)$, $1 - \alpha = 0.05$.</p>
<p><b>X.</b> $E(X - 1)^+ = 0.04 \cdot 89 = 3.56$, so $\mathrm{CVaR}(X) = 1 + 3.56/0.05 = 72.2$.</p>
<p><b>Y.</b> $E(Y - 0)^+ = 0.01 \cdot 100 + 0.04 \cdot 200 = 9$, so $\mathrm{CVaR}(Y) = 0 + 9/0.05 = 180$.</p>
<p><b>Z.</b> $E(Z - 90)^+ = 0.01 \cdot 10 + 0.04 \cdot 110 = 4.5$, so $\mathrm{CVaR}(Z) = 90 + 4.5/0.05 = 180$. Here $P(Z \gt 90) = 0.05$ exactly, so this is at the same time $E(Z \mid Z \gt 90) = (0.01 \cdot 100 + 0.04 \cdot 200)/0.05 = 180$.</p>
</details>

<h3>When is VaR subadditive after all?</h3>
<p>According to the lecture, if the joint distribution of the losses is elliptical, VaR is convex. The reason: any linear combination of an elliptical vector has the form $w^T\mu + \sqrt{w^T\Sigma w}\,Y_0$, where $Y_0$ is a fixed distribution independent of the weights. So $\mathrm{VaR}_\alpha(w^TX) = w^T\mu + \sqrt{w^T\Sigma w}\,q_\alpha(Y_0)$. $\sqrt{w^T\Sigma w}$ is a norm (the length defined by Σ), and norms satisfy the triangle inequality, so for $\alpha \gt 0.5$ ($q_\alpha(Y_0) \gt 0$) VaR is subadditive. The trouble is therefore with non-elliptical, skewed, discrete or very fat-tailed losses: credit risk, option positions, operational risk. In a very fat-tailed, non-elliptical case (for example independent Pareto losses with exponent $\alpha_{\text{tail}} \lt 1$) VaR is systematically “superadditive”.</p>
<div class="viz" id="viz-sub"></div>
</section>

<section class="sec" id="c-var">
<h2><span class="num">2</span>Value at Risk: definition and estimation</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Definition</span>$$\mathrm{VaR}_\alpha(X) = \inf\{x : F_X(x) \ge \alpha\}$$<p>The smallest level that the loss does not exceed with probability at least α. For a continuous, strictly increasing F it is $F^{-1}(\alpha)$.</p></div>
  <div class="fcard"><span class="flabel">For a normal loss</span>$$\mathrm{VaR}_\alpha = \mu + z_\alpha\sigma, \quad z_{0.95} = 1.645,\ z_{0.99} = 2.326$$<p>This is the “parametric” or variance–covariance method. If the value of the portfolio is V and the standard deviation of the return is σ, the VaR in money is $V z_\alpha\sigma$ (the expected return is often neglected over a short horizon).</p></div>
  <div class="fcard"><span class="flabel">Time scaling (for independent returns)</span>$$\mathrm{VaR}^{(h\ \text{days})}_\alpha \approx \sqrt h\;\mathrm{VaR}^{(1\ \text{day})}_\alpha$$<p>The sum of the returns of h independent days with the same standard deviation has a standard deviation $\sqrt h$ times as large. With fat tails and volatility clustering this is only an approximation.</p></div>
</div>

<h3>How do we estimate VaR from the sample?</h3>
<p>The lecture mentions two nonparametric methods. Let $X_{(1)} \le \dots \le X_{(n)}$ be the ordered sample.</p>
<p><b>Empirical quantile (historical simulation).</b> $\widehat{\mathrm{VaR}}_\alpha = X_{(\lceil n\alpha\rceil)}$: for a sample of 250 days the 99% VaR is the third largest loss. Its advantage is that no distribution has to be assumed. Its disadvantage is that it depends on a single observation: if a large loss drops out of the window, the VaR changes in a jump. The lecture puts it this way: it is <em>not robust</em>.</p>
<p><b>Average of weighted quantiles.</b> Instead of a single ordered element we average several elements around the quantile. The best known is the Harrell–Davis estimator: $\widehat{\mathrm{VaR}}_\alpha = \sum_i W_i X_{(i)}$, where $W_i = I_{i/n}(a, b) - I_{(i-1)/n}(a, b)$ are probabilities of a beta distribution, $a = (n + 1)\alpha$, $b = (n + 1)(1 - \alpha)$. The weights concentrate around the $\lceil n\alpha\rceil$-th element, but the neighbours count too, so the estimate is smoother and has a smaller variance.</p>
<p><b>Parametric estimation.</b> We fit a family of distributions (normal, t, stable, GPD for the tail) and calculate its quantile. If the model is good, it is much more accurate than the nonparametric one; if it is bad (for example we fit a normal to fat-tailed data), the estimate is biased, and the bias does not decrease with the sample size.</p>
<p>The lecture stresses: <em>it is important that the supervisory authority accepts the chosen method</em>. The internal model of a bank can be used for the capital requirement only if the supervisor has approved it and the result of backtesting is satisfactory.</p>
<div class="viz" id="viz-est"></div>

<h3>How does VaR work in the daily practice of a bank?</h3>
<ol class="steps">
  <li><span class="who">Front office</span><b>End-of-day positions.</b> At the end of the day the trading system collects all open positions of the bank: bonds, shares, currencies, swaps, options.</li>
  <li><span class="who">Risk management</span><b>Risk factors.</b> Every position is broken down into risk factors (points of the yield curve, exchange rates, volatilities), and scenarios are made from the daily changes of these over the past 1–2 years (historical simulation), or they are simulated from a model.</li>
  <li><span class="who">Risk management</span><b>Repricing and VaR/ES.</b> The portfolio is repriced in every scenario; the empirical 99% quantile of the resulting losses is the VaR, the average above 97.5% the ES. This is compared with the trading limits.</li>
  <li><span class="who">Risk management</span><b>Backtesting.</b> The next day the actual result is compared with the VaR of the previous day. Over 250 trading days with a 99% VaR the expected number of exceedances is 2.5; according to the Basel “traffic light” 0–4 exceedances are the green, 5–9 the yellow, 10 or more the red zone.</li>
  <li><span class="who">Supervisor</span><b>Capital requirement.</b> According to the old Basel rule the capital is the larger of yesterday's VaR and the average VaR of the past 60 days multiplied by (at least) 3; in the yellow zone the multiplier is larger than 3. In the FRTB the same role is played by the 97.5% ES, with liquidity horizons and calibrated to a stress period.</li>
</ol>
</section>

<section class="sec" id="c-cvar">
<h2><span class="num">3</span>Conditional VaR: the average of the tail</h2>
<p>VaR tells where the tail begins; CVaR how large the average loss in it is. The lecture starts with two conditional definitions:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Lower and upper conditional VaR</span>$$C^-_\alpha = E(X \mid X \ge \mathrm{VaR}_\alpha), \qquad C^+_\alpha = E(X \mid X \gt \mathrm{VaR}_\alpha)$$<p>For a continuous distribution $P(X = \mathrm{VaR}_\alpha) = 0$, so the two are identical. For a discrete distribution they can differ, and neither is necessarily coherent.</p></div>
  <div class="fcard"><span class="flabel">Integral form</span>$$\mathrm{CVaR}_\alpha = \frac{1}{1 - \alpha}\int_{\alpha}^{1} \mathrm{VaR}_\beta\,d\beta$$<p>The average of the VaRs at all levels stricter than α. This is the “right” general definition (Acerbi and Tasche, 2002): it is always coherent, and in the continuous case it agrees with $C^\pm_\alpha$.</p></div>
  <div class="fcard"><span class="flabel">Minimum form (Rockafellar and Uryasev)</span>$$\mathrm{CVaR}_\alpha = \min_C\Big\{C + \frac{1}{1 - \alpha}E(X - C)^+\Big\}$$<p>The minimum is at $C = \mathrm{VaR}_\alpha$. On the slide of the lecture α stands in the denominator; in the convention of the lecture (α close to 1) the right denominator is $1 - \alpha$, as the derivation below and the chart also show.</p></div>
</div>
<details class="derive"><summary>Derivation: why is VaR the location of the minimum, and why is CVaR the minimum?</summary>
<p><b>1. Convexity.</b> $F(C) = C + \frac{1}{1 - \alpha}E(X - C)^+$. The function $C \mapsto (x - C)^+$ is convex for every x, the expected value preserves convexity, so F is convex: every local minimum is global.</p>
<p><b>2. Derivative.</b> $\frac{d}{dC}E(X - C)^+ = -P(X \gt C)$ (in the continuous case; for a discrete one this is the right-hand derivative). So $F'(C) = 1 - \frac{P(X \gt C)}{1 - \alpha}$, which is negative as long as $P(X \gt C) \gt 1 - \alpha$, and positive if $P(X \gt C) \lt 1 - \alpha$. The change of sign is at $P(X \le C) = \alpha$, that is, $C = \mathrm{VaR}_\alpha$.</p>
<p><b>3. The value of the minimum.</b> $F(\mathrm{VaR}_\alpha) = \mathrm{VaR}_\alpha + \frac{1}{1 - \alpha}E(X - \mathrm{VaR}_\alpha)^+$. In the continuous case $E(X - v)^+ = E[(X - v)\mathbf 1_{X \gt v}] = (1 - \alpha)\big(E(X \mid X \gt v) - v\big)$ if $v = \mathrm{VaR}_\alpha$, so $F(\mathrm{VaR}_\alpha) = E(X \mid X \gt \mathrm{VaR}_\alpha) = C^+_\alpha$.</p>
<p><b>4. Integral form.</b> If U is uniform on [0, 1], then $X \overset{d}{=} \mathrm{VaR}_U(X)$ (quantile transformation). So $E(X - v)^+ = \int_0^1(\mathrm{VaR}_\beta - v)^+d\beta = \int_{\alpha}^{1}(\mathrm{VaR}_\beta - v)\,d\beta$ if $v = \mathrm{VaR}_\alpha$, because for $\beta \lt \alpha$ the term is zero. Substituting, $F(v) = v + \frac{1}{1 - \alpha}\int_{\alpha}^{1}\mathrm{VaR}_\beta\,d\beta - v$, which is the integral form. This derivation works for a discrete distribution too, so the minimum and the integral form agree in general.</p>
<p><b>5. Coherence.</b> It can be shown that $\mathrm{CVaR}_\alpha(X) = \sup\{E(XD) : 0 \le D \le \frac{1}{1 - \alpha}, E D = 1\}$: the expected value of the loss under the “worst” weighting that weights an outcome at most by a factor of $1/(1 - \alpha)$. The supremum of linear functions is subadditive, homogeneous and monotone, and $E((X + c)D) = E(XD) + c$, so CVaR is coherent.</p>
</details>
<p><b>Further properties from the lecture.</b> CVaR is <em>closed</em>: if $X_n \to X$ and $R(X_n) \le 0$ (every $X_n$ is an acceptable position), then X is acceptable too, $R(X) \le 0$. This is a technical but important property: the set of the acceptable positions is closed, and we cannot “slip out” of it in the limit. The practical disadvantage: CVaR is <em>hard to estimate without a reliable parametric model</em>. The empirical estimate is the average of the largest $n(1 - \alpha)$ observations; with 250 days at 97.5% this is only about 6 data points, and these are the rarest, least known values. In addition CVaR (in contrast to VaR) is not “elicitable” (Gneiting, 2011): there is no scoring function whose expected value is minimised exactly by the true CVaR, so backtesting it is harder too.</p>
<div class="viz" id="viz-ru"></div>
</section>

<section class="sec" id="c-modell">
<h2><span class="num">4</span>Model dependence: normal or t-distribution?</h2>
<p>The example of the lecture: the risk of the daily log return of a share position of 10,000 units if the annual volatility is 20%. The daily standard deviation is $\sigma_d = 0.2/\sqrt{250} = 1.265\%$, in money $126.5$. We scale the normal and the t-distribution with 4 degrees of freedom so that their standard deviations are the same; the difference is only the shape of the tail.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Normal distribution</span>$$\mathrm{VaR}_\alpha = V\sigma_d z_\alpha, \qquad \mathrm{CVaR}_\alpha = V\sigma_d\frac{\varphi(z_\alpha)}{1 - \alpha}$$<p>φ is the standard normal density. The CVaR formula comes from $\int_z^\infty x\varphi(x)\,dx = \varphi(z)$.</p></div>
  <div class="fcard"><span class="flabel">t-distribution with the same standard deviation</span>$$k = V\sigma_d\sqrt{\frac{\nu - 2}{\nu}}, \quad \mathrm{VaR}_\alpha = k\,q, \quad \mathrm{CVaR}_\alpha = k\,\frac{\nu + q^2}{\nu - 1}\cdot\frac{f_\nu(q)}{1 - \alpha}$$<p>q is the α-quantile of the $t_\nu$ distribution, $f_\nu$ its density. The standard deviation of $t_\nu$ is $\sqrt{\nu/(\nu - 2)}$, which is why the scaling k is needed; ν &gt; 2 is needed for a finite variance.</p></div>
</div>
<p>The table of the lecture ($V = 10{,}000$, annual volatility 20%):</p>
<table class="t">
<thead><tr><th>α</th><th>0.9</th><th>0.95</th><th>0.975</th><th>0.99</th><th>0.995</th></tr></thead>
<tbody>
<tr><td>VaR (normal)</td><td>162.1</td><td>208.1</td><td>247.9</td><td>294.3</td><td>325.8</td></tr>
<tr><td>VaR ($t_4$)</td><td>137.1</td><td>190.7</td><td>248.3</td><td>335.1</td><td>411.8</td></tr>
<tr><td>CVaR (normal)</td><td>222.0</td><td>260.9</td><td>295.7</td><td>337.2</td><td>365.8</td></tr>
<tr><td>CVaR ($t_4$)</td><td>223.4</td><td>286.3</td><td>356.7</td><td>465.8</td><td>563.5</td></tr>
</tbody></table>
<p>Three things are worth reading off. First: with a low α (0.9, 0.95) the VaR of the t-distribution is <em>smaller</em> than that of the normal. With the same standard deviation the t-distribution has more mass near the centre and in the very distant tail, and less on the “shoulders”; the 90% quantile falls exactly on the shoulder. Second: around 0.975 the two VaRs are equal, above this that of the t is considerably larger, by 26% at 99.5%. Third: the CVaR is larger for the t-distribution at every level in the table, because the distant, fat tail pulls up the average of the tail; by 54% at 99.5%. So the chosen model can easily have a larger effect than whether we use VaR or CVaR. (Calculated from the closed formulas the $t_4$ CVaR row is 223.5; 286.5; 357.2; 466.9; 565.7, and the values on the slide are 0.1–0.4% smaller, probably because of a numerical approximation.)</p>
<div class="viz" id="viz-model"></div>
</section>

<section class="sec" id="c-garch">
<h2><span class="num">5</span>Risk changing over time: ARCH and GARCH</h2>
<p>By the 1980s it had become clear that the linear ARMA models do not describe the characteristic behaviour of financial time series. The “stylised facts” of the lecture:</p>
<div class="tiles">
  <div class="tile t1"><strong>The returns are not autocorrelated</strong><p>The direction of today's return can practically not be predicted from yesterday's return (otherwise it would be easy to make money).</p></div>
  <div class="tile t2"><strong>The squared returns are autocorrelated</strong><p>After a large move yesterday a large move is likely today too, but its direction is uncertain: volatility clusters (volatility clustering).</p></div>
  <div class="tile t3"><strong>Fat-tailed distribution</strong><p>Large daily moves are much more frequent than we would expect on the basis of the normal distribution; the kurtosis is well above 3.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">ARCH(q) (Engle, 1982)</span>$$X_t = \sigma_t\varepsilon_t, \qquad \sigma_t^2 = \omega + \sum_{i=1}^q\alpha_iX_{t-i}^2$$<p>$\omega \gt 0$, $\alpha_i \ge 0$, $\alpha_q \gt 0$; $\varepsilon_t$ is an innovation with expected value 0 and standard deviation 1; $\sigma_t^2$ is the conditional variance with respect to the natural filtration $\Omega_t = \sigma\{X_s : s \le t\}$.</p></div>
  <div class="fcard"><span class="flabel">GARCH(p, q) (Bollerslev, 1986)</span>$$\sigma_t^2 = \omega + \sum_{i=1}^q\alpha_iX_{t-i}^2 + \sum_{j=1}^p\beta_j\sigma_{t-j}^2$$<p>In practice ARCH needed a large q; if past conditional variances are included, a few parameters are enough. $\varepsilon_t$ is independent, identically distributed, symmetric, with unit standard deviation, and generally $\kappa_\varepsilon = E\varepsilon_t^4 \lt \infty$.</p></div>
  <div class="fcard"><span class="flabel">Stationarity</span>$$\sum_{i=1}^q\alpha_i + \sum_{j=1}^p\beta_j \lt 1 \ \Rightarrow\ E X_t^2 = \frac{\omega}{1 - \sum\alpha_i - \sum\beta_j}$$<p>The process is then second-order stationary. The most widely used version is GARCH(1,1).</p></div>
</div>
<p>If $\varepsilon_t$ is standard normal, the process is <em>conditionally normal</em>: $X_t \mid \Omega_{t-1} \sim N(0, \sigma_t^2)$. The conditional variance changes with the incoming information, and sudden market shocks cause a jump in $\sigma_t^2$. From this follows the <em>conditional VaR</em>: $\mathrm{VaR}_{t,\alpha} = z_\alpha\sigma_t$, which is small in a calm period and large in a crisis. The unconditional distribution is nevertheless fat-tailed, since it is a mixture of normals with small and large standard deviations; for GARCH(1,1) the kurtosis is $3(1 - (\alpha_1 + \beta_1)^2)/(1 - (\alpha_1 + \beta_1)^2 - 2\alpha_1^2) \gt 3$ if the denominator is positive (otherwise the fourth moment is infinite).</p>

<h3>Estimation: quasi-maximum likelihood</h3>
<p>The most reliable and most widespread method is QML. Assuming conditional normality the log-likelihood is</p>
<div class="fcard">$$\log L(\theta; x_1, \dots, x_n) = -\frac n2\log 2\pi - \frac12\sum_{t=1}^n\log\sigma_t^2(\theta) - \sum_{t=1}^n\frac{x_t^2}{2\sigma_t^2(\theta)}, \qquad \theta = (\omega, \alpha_1, \dots, \alpha_q, \beta_1, \dots, \beta_p)^T$$<p>We calculate $\sigma_t^2(\theta)$ recursively; the starting values: $x_{1-q}^2 = \dots = x_0^2 = x_1^2$ and $\tilde\sigma_0^2 = \dots = \tilde\sigma_{1-p}^2 = x_1^2$. We look for the maximum numerically, iteratively (for example with the Newton–Raphson method). The word “quasi” indicates that we use normality only for writing down the objective function; the estimate is good even if the innovations are in reality not normal.</p></div>
<details class="derive"><summary>The asymptotic properties of the QML estimate (the two theorems of the lecture)</summary>
<p><b>Consistency.</b> If the QML estimator is regular and the starting values are the above, then $\hat\theta_n \to \theta_0$ almost surely, where $\theta_0$ is the true parameter vector.</p>
<p><b>Asymptotic normality.</b> Under further regularity conditions (for example $\kappa_\varepsilon \lt \infty$) $\sqrt n(\hat\theta_n - \theta_0) \to N\big(0, (\kappa_\varepsilon - 1)J^{-1}\big)$ in distribution, where $J = E_{\theta_0}\Big[\frac{\partial^2\ell_t(\theta_0)}{\partial\theta\partial\theta^T}\Big] = E_{\theta_0}\Big[\frac{1}{\sigma_t^4(\theta_0)}\frac{\partial\sigma_t^2(\theta_0)}{\partial\theta}\frac{\partial\sigma_t^2(\theta_0)}{\partial\theta^T}\Big]$. With normal innovations $\kappa_\varepsilon = 3$, so the multiplier is 2; with fatter-tailed innovations the estimate is less accurate.</p>
<p><b>Further properties.</b> If the distribution of ε is symmetric, J is block diagonal, so the estimates of the corresponding parameters are asymptotically independent. If only the moments of order $2 \lt j \lt 4$ are finite, the convergence is slower. The limiting distribution depends on the parameters (for example if a true parameter is 0, we are on the boundary of the parameter space), so the usual confidence intervals cannot always be given. According to a remark of the lecture the stability of the estimate is questionable in practice: the parameters move noticeably from window to window.</p>
</details>

<h3>Extreme value properties and the extremal index</h3>
<p>GARCH processes are fat-tailed even if $\varepsilon_t$ is normal: the tail of the marginal distribution is polynomial and regular, so the limiting distribution of the maximum is Fréchet. The extremal index exists, and for GARCH it is smaller than 1, that is, the extreme values come in clusters (the same is true for σ and |X|). For VaR this means that the exceedances are not independent either: a bad day is more likely to be followed by another bad day. θ = 1 holds for an independent series (for example if the reaction parameter of the GARCH is 0). The lecture also shows a simulation table for GARCH(1,1) with standard normal noise, with $\alpha_1 = 0.1$: for $\beta_1 = 0.9;\ 0.8;\ 0.7;\ 0.6$ it is $1/\theta = 2;\ 12;\ 16;\ 19$. Such estimates depend strongly on the threshold and the method, so in the exam the qualitative statement is the important one: θ &lt; 1, clusters, a maximum of the Fréchet type.</p>
<p>The block estimator of the sample exam: we divide the series into $n/cl$ blocks of length $cl$; nn is the number of observations above the threshold, zn the number of blocks whose maximum is above the threshold. In an independent series the maximum of a block remains below the threshold with probability $(1 - nn/n)^{cl}$, in a dependent series with the θ-th power of this; from the empirical equation $\hat\theta = \frac{\log(1 - zn/(n/cl))}{cl\cdot\log(1 - nn/n)}$.</p>
<div class="viz" id="viz-garch"></div>
</section>

<section class="sec" id="c-portfolio">
<h2><span class="num">6</span>CVaR-optimal portfolio</h2>
<p>If we measure risk with CVaR instead of the standard deviation, the portfolio choice changes too. Both the homework and the sample exam ask for this: comparing the minimum variance and the minimum CVaR portfolio. For elliptical (for example normal) returns with equal expected values the two are the same, since there every measure is a monotone function of $w^T\Sigma w$; for skewed or discrete losses (default, option positions) they differ.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Rockafellar–Uryasev linear program</span>$$\min_{w,\,C,\,u}\ C + \frac{1}{(1 - \alpha)S}\sum_{s=1}^S u_s \quad \text{f.h.}\quad u_s \ge L_s(w) - C,\ u_s \ge 0,\ \sum_i w_i = 1$$<p>$L_s(w) = -\sum_i w_ir_{is}$ is the loss of the portfolio in the s-th scenario (a historical day or a simulation). Both the objective function and the constraints are linear in w, C and u, so the problem can be solved quickly with linear programming, even for several thousand scenarios.</p></div>
  <div class="fcard"><span class="flabel">Why do we not minimise VaR?</span>$$w \mapsto \mathrm{VaR}_\alpha(w^TX) \ \text{is not convex}$$<p>VaR is not subadditive, so as a function of the weights it is not convex either: it can have several local minima, and the numerical optimisation easily stops in the wrong place. CVaR is convex, so its minimum can be found reliably; as a by-product the variable C at the minimum also gives the estimate of the VaR.</p></div>
</div>
<h3>The cash flows of bonds with default risk</h3>
<div class="deal" data-deal="bondcf"></div>
<h3>A rare, large loss: option writing</h3>
<div class="deal" data-deal="putwrite"></div>
<h3>How does an option writing position come about?</h3>
<ol class="steps">
  <li><span class="who">Option writer</span><b>Offer.</b> A fund or a bank (the “option writer”) offers a put option, for example on a share index: at expiry the buyer can sell the index to it at the strike K. The typical deal has a strike 10–20% below the current price, so it is rarely exercised.</li>
  <li><span class="who">Option buyer</span><b>Payment of the premium.</b> The buyer (typically an institutional investor wishing to hedge) pays the option premium today; this is the certain income of the option writer, the “small, regular gain” side of the deal.</li>
  <li><span class="who">Clearing house</span><b>Margin.</b> For an exchange-traded option the clearing house asks the writer for margin, and recalculates it daily: if the index falls and the value of the option rises, it asks for an additional payment (margin call).</li>
  <li><span class="who">Both parties</span><b>Expiry.</b> If the index is above K, the option expires worthless, and the writer keeps the premium. If the index falls below K in a crisis, the writer pays $K - S$, which can be many times the premium.</li>
  <li><span class="who">Risk management</span><b>Measurement.</b> If the probability of exercise is below 5%, the 95% VaR shows this position as profitable; the CVaR, as the average of the tail, takes the rare, large payment into account too. So it is worth limiting such strategies with CVaR (or a stress test).</li>
</ol>
<div class="viz" id="viz-port"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The 99% VaR is the largest loss that can occur.</b><p class="ok">✓ VaR is only the beginning of the tail: on 1% of the days the loss is larger, and VaR says nothing about by how much. This is what CVaR and the stress test are for.</p></div>
  <div class="bad"><b>✗ VaR is always subadditive, except in theoretical examples.</b><p class="ok">✓ With bonds with default risk, option writing and very fat-tailed (non-elliptical) losses it happens in practice too that the VaR of the split portfolio is larger than those of the parts. For an elliptical distribution, however, it is really subadditive.</p></div>
  <div class="bad"><b>✗ $C^-_\alpha$ and $C^+_\alpha$ are always equal, and both are coherent.</b><p class="ok">✓ They agree only for a continuous distribution. In the discrete case they can differ, and in general neither is coherent; the coherent general definition is the integral $\frac{1}{1 - \alpha}\int_{\alpha}^{1}\mathrm{VaR}_\beta\,d\beta$ (or the Rockafellar–Uryasev minimum).</p></div>
  <div class="bad"><b>✗ We estimate CVaR as accurately as VaR.</b><p class="ok">✓ CVaR is the average of the tail, so it depends on the rarest observations; with fat tails its relative error is larger than that of VaR. Without a reliable parametric (for example GPD) tail model it is hard to estimate.</p></div>
  <div class="bad"><b>✗ The t-distribution gives a larger VaR at every level than the normal with the same standard deviation.</b><p class="ok">✓ At 90–95% it gives a smaller one, because there is less mass on the “shoulder” of the t-distribution; it is larger only at very high levels (above about 97.5%). The CVaR, however, is typically larger everywhere.</p></div>
  <div class="bad"><b>✗ The unconditional VaR, if estimated well, also gives the exceedances well.</b><p class="ok">✓ Over the long run the number can be in order, but the exceedances cluster: in a calm period there are hardly any, in a crisis many one after another. The conditional (GARCH) VaR makes the exceedances more even.</p></div>
  <div class="bad"><b>✗ A GARCH model with normal innovations gives returns with a normal distribution.</b><p class="ok">✓ Only conditionally normal. The unconditional distribution is a mixture of normals, fat-tailed, with a polynomial tail.</p></div>
  <div class="bad"><b>✗ In the Rockafellar–Uryasev formula the multiplier is $1/\alpha$.</b><p class="ok">✓ If α is close to 1 (the convention of the lecture), the multiplier is $1/(1 - \alpha)$, the reciprocal of the probability of the tail. $1/\alpha$ is right only if α denotes the probability of the tail itself (0.05, 0.01).</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Practice</h2>
<div class="quiz">
<details><summary>List the properties of coherent risk measures! Which one does VaR not satisfy?</summary>
<div class="ans">Translation invariance $R(X + c) = R(X) + c$, positive homogeneity $R(aX) = aR(X)$, monotonicity ($X \le Y \Rightarrow R(X) \le R(Y)$) and subadditivity (convexity) $R(wX + (1 - w)Y) \le wR(X) + (1 - w)R(Y)$. VaR can violate subadditivity; for an elliptical distribution, however, it satisfies it.</div></details>
<details><summary>Show with an example that VaR is not subadditive!</summary>
<div class="ans">$P(Z = 1) = 0.91$, $P(Z = 90) = 0.04$, $P(Z = 100) = 0.01$, $P(Z = 200) = 0.04$; $X = Z\mathbf 1_{Z \lt 100}$, $Y = Z\mathbf 1_{Z \ge 100}$. Then $\mathrm{VaR}_{0.95}(X) = 1$, $\mathrm{VaR}_{0.95}(Y) = 0$, but $\mathrm{VaR}_{0.95}(X + Y) = 90$. A simpler example: two independent bonds with a default probability of 4%; one by one the 95% VaR does not see the default, together (at least one default with a chance of 7.84%) it does.</div></details>
<details><summary>Write down the possible definitions of CVaR! When do they agree?</summary>
<div class="ans">$C^-_\alpha = E(X \mid X \ge \mathrm{VaR}_\alpha)$, $C^+_\alpha = E(X \mid X \gt \mathrm{VaR}_\alpha)$; for a continuous distribution they are equal. In general $\mathrm{CVaR}_\alpha = \frac{1}{1 - \alpha}\int_{\alpha}^{1}\mathrm{VaR}_\beta\,d\beta = \min_C\{C + E(X - C)^+/(1 - \alpha)\}$, which is always coherent. In the discrete case $C^-_\alpha \le \mathrm{CVaR}_\alpha \le C^+_\alpha$, and equality generally does not hold (for the Z of the lecture at 0.95 $C^- = 140$, CVaR $= C^+ = 180$).</div></details>
<details><summary>Why is VaR the location of the minimum of the Rockafellar–Uryasev function?</summary>
<div class="ans">$F(C) = C + E(X - C)^+/(1 - \alpha)$ is convex, its derivative is $1 - P(X \gt C)/(1 - \alpha)$, which changes sign where $P(X \le C) = \alpha$, that is, at $C = \mathrm{VaR}_\alpha$. The value of the minimum is $\mathrm{VaR}_\alpha + E(X - \mathrm{VaR}_\alpha)^+/(1 - \alpha)$, which is the CVaR.</div></details>
<details><summary>What properties does CVaR have, and what is its main disadvantage?</summary>
<div class="ans">It is coherent, closed ($X_n \to X$, $R(X_n) \le 0 \Rightarrow R(X) \le 0$), convex in the portfolio weights, and can be optimised with a linear program. Its disadvantage is that without a reliable parametric model it is hard to estimate (it depends on the rarest observations), and it is not elicitable, so it is harder to backtest.</div></details>
<details><summary>How can VaR be estimated nonparametrically? What is the trouble with the empirical quantile?</summary>
<div class="ans">With an empirical quantile ($X_{(\lceil n\alpha\rceil)}$) or with an average of weighted quantiles (for example the Harrell–Davis estimator). The empirical quantile depends on a single ordered sample element, so it is not robust and jumps about; the weighted version is smoother and has a smaller variance. The chosen method has to be accepted by the supervisory authority.</div></details>
<details><summary>Why does the t₄ distribution give a smaller VaR at 90% than the normal with the same standard deviation, and a larger one at 99%?</summary>
<div class="ans">With the same standard deviation the mass of the t-distribution is larger in the centre and in the distant tail, and smaller on the “shoulders” (about 1–2 standard deviations away). The 90% quantile falls on the shoulder, so there that of the t is smaller; above 97.5% the distant tail dominates, and there it is larger. The whole tail counts in the CVaR, so that of the t is typically larger everywhere.</div></details>
<details><summary>Write down the GARCH(p, q) model and the condition of stationarity! Which stylised facts does it reproduce?</summary>
<div class="ans">$X_t = \sigma_t\varepsilon_t$, $\sigma_t^2 = \omega + \sum_{i=1}^q\alpha_iX_{t-i}^2 + \sum_{j=1}^p\beta_j\sigma_{t-j}^2$, $\omega \gt 0$, $\alpha_i, \beta_j \ge 0$; it is second-order stationary if $\sum\alpha_i + \sum\beta_j \lt 1$. It reproduces: the returns are uncorrelated, their squares are positively autocorrelated, volatility clustering, fat tail (even with a normal ε).</div></details>
<details><summary>How do we estimate the parameters of GARCH, and what is the asymptotic distribution like?</summary>
<div class="ans">With quasi-maximum likelihood: maximising $-\frac12\sum(\log\sigma_t^2(\theta) + x_t^2/\sigma_t^2(\theta))$, written down on the basis of conditional normality. The estimator is consistent, and $\sqrt n(\hat\theta_n - \theta_0) \to N(0, (\kappa_\varepsilon - 1)J^{-1})$, where $J = E[\sigma_t^{-4}\,\partial_\theta\sigma_t^2\,\partial_\theta\sigma_t^{2\,T}]$. For a symmetric ε, J is block diagonal.</div></details>
<details><summary>What is the extremal index, and what does it say about GARCH processes? How can it be estimated with blocks?</summary>
<div class="ans">$P(\max_{t \le n}X_t \le u_n) \approx F(u_n)^{n\theta}$, $0 \lt \theta \le 1$; $1/\theta$ is the average cluster size. For GARCH processes θ &lt; 1: the extremes come in clusters. Block estimate: $\hat\theta = \log(1 - zn/(n/cl))/(cl\cdot\log(1 - nn/n))$, where nn is the number of observations above the threshold, and zn the number of blocks of length cl whose maximum is above the threshold.</div></details>
</div>
</section>
`;


  // ---------- 1. A VaR nem szubadditív: az előadás példája ----------
  function vizSub(root) {
    const f = frame(root, 'The counterexample of the lecture: VaR(X + Y) > VaR(X) + VaR(Y)', 'The distribution of the loss Z: 1 (probability 0.95 − p), 90 (0.04), 100 (0.01), 200 (p). X is the part of the small losses (Z if Z < 100, otherwise 0), Y that of the large ones (Z if Z ≥ 100, otherwise 0), so Z = X + Y. On the left the distribution function of Z and the level α; on the right the VaR and the CVaR for the parts and for the whole.');
    const sA = slider(f.ctr, { label: 'α (confidence level)', min: 0.9, max: 0.99, step: 0.005, value: 0.95, format: v => num(3)(v) }, upd);
    const sP = slider(f.ctr, { label: 'P(Z = 200) = p', min: 0.005, max: 0.045, step: 0.005, value: 0.04, format: v => num(3)(v) }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const a = sA.value, p = sP.value, Zx = [1, 90, 100, 200], Zp = [0.95 - p, 0.04, 0.01, p];
      const X = discRisk([1, 90, 0], [0.95 - p, 0.04, 0.01 + p], a), Y = discRisk([0, 100, 200], [0.99 - p, 0.01, p], a), Z = discRisk(Zx, Zp, a);
      const cdf = [[-10, 0]]; let c = 0; Zx.forEach((x, i) => { cdf.push([x, c]); c += Zp[i]; cdf.push([x, c]); }); cdf.push([215, 1]);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-10, 215], label: 'loss Z', format: n0, ticks: 5 }, y: { domain: [0.85, 1.005], label: 'P(Z ≤ z)', format: v => num(2)(v) },
        legend: [{ label: 'distribution function of Z', color: C1 }, { label: `α = ${num(3)(a)}`, color: C2 }, { label: 'VaR(Z)', color: C4 }],
        series: [{ type: 'line', data: cdf, color: C1, width: 2.4, name: 'F(z)' }, { type: 'hline', value: a, color: C2, dash: '6 4', width: 1.5 }, { type: 'vline', value: Z.v, color: C4, dash: '3 3', width: 2 }],
        tooltip: p2 => `z = ${n0(p2[0])}<br>F(z) = ${num(3)(p2[1])}` });
      const mx = Math.max(X.e + Y.e, Z.e, X.v + Y.v, Z.v, 1);
      Rp.innerHTML = hbarsHTML(`VaR<sub>${num(3)(a)}</sub>`, [['VaR(X)', Math.max(0, X.v), C1, n0(X.v)], ['VaR(Y)', Math.max(0, Y.v), C3, n0(Y.v)], ['VaR(X) + VaR(Y)', Math.max(0, X.v + Y.v), MUTED, n0(X.v + Y.v)], ['VaR(X + Y)', Math.max(0, Z.v), Z.v > X.v + Y.v ? C2 : C4, n0(Z.v)]], mx)
        + hbarsHTML(`CVaR<sub>${num(3)(a)}</sub>`, [['CVaR(X)', X.e, C1, n1(X.e)], ['CVaR(Y)', Y.e, C3, n1(Y.e)], ['CVaR(X) + CVaR(Y)', X.e + Y.e, MUTED, n1(X.e + Y.e)], ['CVaR(X + Y)', Z.e, C4, n1(Z.e)]], mx);
      const bad = Z.v > X.v + Y.v + 1e-9;
      f.out.innerHTML = `<span>VaR: ${n0(X.v)} + ${n0(Y.v)} = <b>${n0(X.v + Y.v)}</b> vs. <b>${n0(Z.v)}</b> ${bad ? '(not subadditive!)' : '(holds here)'}</span><span>CVaR: ${n1(X.e)} + ${n1(Y.e)} = <b>${n1(X.e + Y.e)}</b> ≥ <b>${n1(Z.e)}</b></span>`;
      const pz = (k) => F(Zp.slice(0, k + 1).reduce((s, v) => s + v, 0), 3);
      explain(f.calc, null, [
        ['VaR is the α-quantile: the smallest z for which P(Z ≤ z) ≥ α. The distribution function of Z at the steps:', String.raw`P(Z \le 1) = ${pz(0)}, \quad P(Z \le 90) = ${pz(1)}, \quad P(Z \le 100) = ${pz(2)}, \quad P(Z \le 200) = 1 \ \Rightarrow\ \mathrm{VaR}_{${F(a, 3)}}(Z) = ${Z.v}`],
        [`For X the values 0 and 1 together have a probability of 0.96 (with any p), and the loss of 90 only 0.04. For Y the probability of 0 is 0.99 − p = ${n3(0.99 - p)}, and that of the large losses together only 0.01 + p = ${n3(0.01 + p)}:`, String.raw`\mathrm{VaR}_{${F(a, 3)}}(X) = ${X.v}, \qquad \mathrm{VaR}_{${F(a, 3)}}(Y) = ${Y.v}`],
        [bad ? 'The two parts look “safe” separately, because in both the probability of the bad outcomes is at most 1 − α. Added together, however, the probabilities of the bad outcomes add up, and already cross the level 1 − α: VaR penalises diversification.' : 'With this α and p the inequality happens to hold. Set them back to α = 0.95 and p = 0.04: there it is violated.', String.raw`\mathrm{VaR}(X + Y) = ${Z.v} ${bad ? '\\gt' : '\\le'} ${X.v + Y.v} = \mathrm{VaR}(X) + \mathrm{VaR}(Y)`],
        ['CVaR (in the general, Acerbi form) also adds the average excess loss above the VaR. For Z:', String.raw`\mathrm{CVaR}_\alpha(Z) = \mathrm{VaR}_\alpha + \frac{E(Z - \mathrm{VaR}_\alpha)^+}{1 - \alpha} = ${Z.v} + \frac{${F(Zx.reduce((s, x, i) => s + Zp[i] * Math.max(0, x - Z.v), 0), 3)}}{${F(1 - a, 3)}} = ${F(Z.e, 2)}`],
        ['CVaR is coherent, so it is always subadditive:', String.raw`\mathrm{CVaR}(X) + \mathrm{CVaR}(Y) = ${F(X.e, 2)} + ${F(Y.e, 2)} = ${F(X.e + Y.e, 2)} \ \ge\ ${F(Z.e, 2)} = \mathrm{CVaR}(X + Y)`],
      ]);
    }
    upd();
  }

  // ---------- 2. VaR-becslők ----------
  // névelő számok elé: az 1., 5., 50., 1000. elé „az”, a többi elé „a”
  const art = v => { const t = String(v); return t === '1' || t[0] === '5' || (t.length === 4 && t[0] === '1') ? 'the' : 'a'; };
  const DST = {
    norm: { name: 'normal', gen: g => normal(g), q: a => normInv(a) },
    t4: { name: 't₄ (fat-tailed)', gen: g => tSample(g, 4) / Math.SQRT2, q: a => t4q(a) / Math.SQRT2 },
    t3: { name: 't₃ (very fat-tailed)', gen: g => tSample(g, 3) / Math.sqrt(3), q: a => tInv(a, 3) / Math.sqrt(3) },
  };
  const hdCache = {};
  function hdW(n, p) { const k = n + '|' + p; if (hdCache[k]) return hdCache[k]; const a = p * (n + 1), b = (1 - p) * (n + 1), w = new Float64Array(n); let prev = 0;
    for (let i = 1; i <= n; i++) { const c = ibeta(i / n, a, b); w[i - 1] = c - prev; prev = c; } hdCache[k] = w; return w; }
  function vizEst(root) {
    const f = frame(root, 'How do we estimate VaR? Empirical quantile, weighted quantile, normal model', 'We take a sample of n elements from losses with unit standard deviation, and estimate the VaR in three ways: with the empirical quantile (a single ordered sample element), with the Harrell–Davis weighted average of quantiles (all ordered elements with beta weights), and with the normal model (mean + z·standard deviation). On the basis of 400 repeated samples: on the left the distribution of the estimates and the true value, on the right the bias and the root mean squared error.');
    const go = later(upd);
    const sN = slider(f.ctr, { label: 'sample size n', min: 50, max: 1000, step: 50, value: 250, format: n0 }, go);
    const getA = choice(f, [['0.95', 'α = 0.95'], ['0.99', 'α = 0.99']], '0.95', upd);
    const getD = choice(f, Object.keys(DST).map(k => [k, DST[k].name]), 't4', upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const n = sN.value, a = +getA(), D = DST[getD()], tv = D.q(a), R = 400, g = rng(71 + n), w = hdW(n, a), z = normInv(a);
      const E = { emp: [], hd: [], nor: [] }, ES = []; let first = null;
      for (let r = 0; r < R; r++) {
        const x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = D.gen(g); const s = x.slice().sort();
        let hd = 0; for (let i = 0; i < n; i++) hd += w[i] * s[i]; const m = mean(s), sd = sdev(Array.from(s));
        E.emp.push(empVaR(s, a)); E.hd.push(hd); E.nor.push(m + z * sd); ES.push(empES(s, a));
        if (!r) first = { s, m, sd, hd, k: Math.ceil(a * n) };
      }
      const all = [...E.emp, ...E.hd, ...E.nor].sort((p, q) => p - q), lo = Math.min(all[Math.floor(0.005 * all.length)], tv), hi = Math.max(all[Math.floor(0.995 * all.length)], tv), pd = (hi - lo) * 0.06;
      const H = k => hist(E[k], lo - pd, hi + pd, 30, R), hs = { emp: H('emp'), hd: H('hd'), nor: H('nor') }, ym = Math.max(hs.emp.max, hs.hd.max, hs.nor.max) * 1.12;
      const COL = { emp: C1, hd: C3, nor: C2 }, NAME = { emp: 'empirical quantile', hd: 'Harrell–Davis', nor: 'normal model' };
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [lo - pd, hi + pd], label: 'estimated VaR (in units of standard deviation)', format: n1, ticks: 5 }, y: { domain: [0, ym], label: 'density', format: fa },
        legend: ['emp', 'hd', 'nor'].map(k => ({ label: NAME[k], color: COL[k] })).concat([{ label: `true VaR = ${n3(tv)}`, color: C4 }]),
        series: ['emp', 'hd', 'nor'].map(k => ({ type: 'line', data: hs[k].pts, color: COL[k], width: 2, hover: false })).concat([{ type: 'vline', value: tv, color: C4, dash: '1 0', width: 2 }]) });
      const st = k => { const b = mean(E[k]) - tv, rm = Math.sqrt(mean(E[k].map(v => (v - tv) ** 2))); return { b, rm }; }, S = { emp: st('emp'), hd: st('hd'), nor: st('nor') };
      const tES = getD() === 'norm' ? riskNorm(a, 1).e : riskT(a, 1, getD() === 't4' ? 4 : 3).e, esRm = Math.sqrt(mean(ES.map(v => (v - tES) ** 2)));
      const mx = Math.max(...Object.values(S).map(s => s.rm));
      Rp.innerHTML = hbarsHTML('Root mean squared error (RMSE)', ['emp', 'hd', 'nor'].map(k => [NAME[k], S[k].rm, COL[k], n3(S[k].rm)]), mx)
        + hbarsHTML('Bias (average estimate − true)', ['emp', 'hd', 'nor'].map(k => [NAME[k], Math.abs(S[k].b), COL[k], (S[k].b < 0 ? '−' : '+') + n3(Math.abs(S[k].b))]), mx)
        + hbarsHTML('Relative RMSE: empirical estimate of VaR and CVaR', [['VaR (empirical)', S.emp.rm / tv, C1, n0(100 * S.emp.rm / tv) + '%'], ['CVaR (empirical)', esRm / tES, C2, n0(100 * esRm / tES) + '%']], Math.max(S.emp.rm / tv, esRm / tES));
      f.out.innerHTML = `<span>true VaR: <b>${n3(tv)}</b></span><span>RMSE: empirical <b>${n3(S.emp.rm)}</b>, Harrell–Davis <b>${n3(S.hd.rm)}</b>, normal <b>${n3(S.nor.rm)}</b></span>`;
      const k = first.k, top = w.reduce((s2, v, i) => v > s2.v ? { v, i } : s2, { v: 0, i: 0 });
      explain(f.calc, null, [
        [`The true VaR is the ${n2(a)}-quantile of the chosen distribution (${D.name}), scaled to unit standard deviation:`, String.raw`\mathrm{VaR}_{${F(a, 2)}} = F^{-1}(${F(a, 2)}) = ${F(tv, 4)}`],
        [`Empirical quantile: element number ⌈nα⌉ of the ordered sample. In the first sample this is number ${k} counted from the smallest loss (that is, number ${n - k + 1} counted from the largest); it depends only on 1–2 sample elements, so it fluctuates:`, String.raw`\widehat{\mathrm{VaR}} = X_{(\lceil n\alpha\rceil)} = X_{(${k})} = ${F(first.s[k - 1], 4)}`],
        ['Harrell–Davis: a weighted average of all the ordered elements; the weights are the probabilities of a Beta(α(n + 1), (1 − α)(n + 1)) distribution on the sections [(i − 1)/n, i/n]. The elements around the quantile get the largest weight:', String.raw`\widehat{\mathrm{VaR}}_{\text{HD}} = \sum_i W_iX_{(i)} = ${F(first.hd, 4)}, \qquad \max_i W_i = W_{${top.i + 1}} = ${F(top.v, 3)}`],
        ['Normal model: from the mean and the standard deviation of the sample. It has a small variance, but for a fat-tailed distribution it is biased, because it calculates the quantile with the z-value of the normal distribution:', String.raw`\widehat{\mathrm{VaR}}_{N} = \bar X + z_\alpha s = ${F(first.m, 3)} + ${F(z, 3)}\cdot ${F(first.sd, 3)} = ${F(first.m + z * first.sd, 4)}`],
        [S.hd.rm <= S.emp.rm ? `Here the error of the Harrell–Davis estimator is ${n0(100 * (1 - S.hd.rm / S.emp.rm))}% smaller than that of the empirical quantile: it averages several sample elements, so it jumps less. This is what the lecture means by the “better coverage” of the weighted quantiles.` : `Here the Harrell–Davis estimator is worse: at a high level (α = ${n2(a)}) with a small sample the beta weights put considerable weight on the few largest elements, even on the sample maximum (${'\\(W_n = '}${F(w[n - 1], 3)}${'\\)'}); with a fat tail these are very scattered, and because of the convexity of the quantile function they also bias the estimate upwards. At a medium level (α = 0.95), with a larger sample or a thinner tail the weighting is advantageous.`, String.raw`\frac{\mathrm{RMSE}_{\text{HD}}}{\mathrm{RMSE}_{\text{emp}}} = \frac{${F(S.hd.rm, 3)}}{${F(S.emp.rm, 3)}} = ${F(S.hd.rm / S.emp.rm, 3)}, \qquad \text{bias}_{\text{HD}} = ${F(S.hd.b, 3)}`],
        ['The root mean squared error on 400 repeated samples (the joint effect of the bias and the standard deviation):', String.raw`\mathrm{RMSE}:\ \text{emp. } ${F(S.emp.rm, 3)}, \ \ \text{HD } ${F(S.hd.rm, 3)}, \ \ \text{norm. } ${F(S.nor.rm, 3)} \qquad (\text{bias norm.: } ${F(S.nor.b, 3)})`],
        ['The empirical estimate of the CVaR (the average of the losses above the VaR) is relatively less accurate, because it is based on even fewer and the most extreme observations; with a fat tail the difference is large. This is why the lecture says that without a reliable parametric model it is hard to estimate:', String.raw`\frac{\mathrm{RMSE}(\widehat{\mathrm{VaR}})}{\mathrm{VaR}} = ${F(100 * S.emp.rm / tv, 1)}\%, \qquad \frac{\mathrm{RMSE}(\widehat{\mathrm{CVaR}})}{\mathrm{CVaR}} = ${F(100 * esRm / tES, 1)}\%`],
      ]);
    }
    upd();
  }

  // ---------- 3. CVaR: a Rockafellar–Uryasev-függvény ----------
  function vizRU(root) {
    const f = frame(root, 'CVaR as a minimum: F(C) = C + E(X − C)⁺ / (1 − α)', 'On the left the distribution of the loss, the VaR (dashed) and the tail above the VaR (highlighted), whose average is the CVaR. On the right the Rockafellar–Uryasev function: the location of its minimum is the VaR, the value of its minimum the CVaR. For a discrete distribution the minimum can be taken on a whole section (the location of the minimum is not unique).');
    const sA = slider(f.ctr, { label: 'α', min: 0.8, max: 0.995, step: 0.005, value: 0.95, format: v => num(3)(v) }, upd);
    const getD = choice(f, [['norm', 'normal'], ['t4', 't₄'], ['disc', 'discrete (the Z of the lecture)']], 't4', upd);
    const [Lp, Rp] = twin(f);
    const M = 4000;
    function upd() {
      const a = sA.value, d = getD(); let qs, VaR, ES, dens = null, disc = null;
      if (d === 'disc') { disc = { x: [1, 90, 100, 200], p: [0.91, 0.04, 0.01, 0.04] }; const r = discRisk(disc.x, disc.p, a); VaR = r.v; ES = r.e; }
      else { const Q = d === 'norm' ? (u => normInv(u)) : (u => t4q(u) / Math.SQRT2); qs = new Float64Array(M); for (let i = 0; i < M; i++) qs[i] = Q((i + 0.5) / M);
        const r = d === 'norm' ? riskNorm(a, 1) : riskT(a, 1, 4); VaR = r.v; ES = r.e;
        dens = []; for (let k = 0; k <= 240; k++) { const x = -4 + 9 * k / 240; dens.push([x, d === 'norm' ? normPdf(x) : Math.SQRT2 * Math.exp(tPdfLog(x * Math.SQRT2, 4))]); } }
      const Ex = C => disc ? disc.x.reduce((s, x, i) => s + disc.p[i] * Math.max(0, x - C), 0) : qs.reduce((s, q) => s + Math.max(0, q - C), 0) / M;
      const Fc = C => C + Ex(C) / (1 - a);
      if (disc) {
        draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-10, 215], label: 'loss', format: n0, ticks: 5 }, y: { domain: [0, 1], label: 'probability', format: fa },
          legend: [{ label: 'P(Z = z)', color: C1 }, { label: 'VaR', color: C4 }, { label: 'CVaR', color: C2 }],
          series: disc.x.map((x, i) => ({ type: 'segment', from: [x, 0], to: [x, disc.p[i]], color: x > VaR ? C2 : C1, width: 8 })).concat([{ type: 'vline', value: VaR, color: C4, dash: '4 4', width: 2 }, { type: 'vline', value: ES, color: C2, dash: '1 0', width: 2 }]) });
      } else {
        const tail = dens.filter(p => p[0] >= VaR);
        draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-4, 5], label: 'loss (in units of standard deviation)', format: n0, ticks: 5 }, y: { domain: [0, 0.6], label: 'density', format: fa },
          legend: [{ label: 'density', color: C1 }, { label: `VaR = ${n3(VaR)}`, color: C4 }, { label: `CVaR = ${n3(ES)}`, color: C2 }],
          series: [{ type: 'area', data: tail, color: C2, opacity: 0.35 }, { type: 'line', data: dens, color: C1, width: 2.2, name: 'density' }, { type: 'vline', value: VaR, color: C4, dash: '4 4', width: 2 }, { type: 'vline', value: ES, color: C2, dash: '1 0', width: 2 }],
          tooltip: p => `x = ${n2(p[0])}<br>f(x) = ${n3(p[1])}` });
      }
      const c0 = disc ? -10 : VaR - 3, c1 = disc ? 215 : VaR + 3, cs = []; for (let k = 0; k <= 160; k++) { const C = c0 + (c1 - c0) * k / 160; cs.push([C, Fc(C)]); }
      const ymin = Math.min(...cs.map(p => p[1])), ymax = Math.max(...cs.map(p => p[1])), yr = ymax - ymin;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [c0, c1], label: 'C', format: disc ? n0 : n1, ticks: 5 }, y: { domain: [ymin - 0.08 * yr, ymax + 0.05 * yr], label: 'F(C)', format: disc ? n0 : fa },
        legend: [{ label: 'F(C) = C + E(X − C)⁺/(1 − α)', color: C1 }, { label: 'minimum: (VaR, CVaR)', color: C2, point: true }],
        series: [{ type: 'line', data: cs, color: C1, width: 2.4, name: 'F(C)' }, { type: 'hline', value: ES, color: C2, dash: '4 4', width: 1.2 }, { type: 'points', data: [[VaR, ES]], color: C2, r: 6.5, name: 'minimum' }],
        tooltip: p => `C = ${n2(p[0])}<br>F(C) = ${n3(p[1])}` });
      f.out.innerHTML = `<span>VaR<sub>α</sub> = <b>${disc ? n0(VaR) : n3(VaR)}</b></span><span>CVaR<sub>α</sub> = <b>${disc ? n1(ES) : n3(ES)}</b></span>${disc ? `<span>C⁻ = E(Z | Z ≥ VaR) = <b>${n1(condMean(disc, VaR, true))}</b>, C⁺ = E(Z | Z > VaR) = <b>${isFinite(condMean(disc, VaR, false)) ? n1(condMean(disc, VaR, false)) : '–'}</b></span>` : ''}`;
      const steps = [
        ['The derivative of the Rockafellar–Uryasev function with respect to C is 1 − P(X > C)/(1 − α). This changes sign where P(X > C) = 1 − α, that is, at the VaR:', String.raw`F'(C) = 1 - \frac{P(X \gt C)}{1 - \alpha} = 0 \iff P(X \le C) = \alpha \iff C = \mathrm{VaR}_\alpha = ${disc ? VaR : F(VaR, 4)}`],
        ['The value of the minimum is the CVaR: the VaR plus the expected value of the excess above the VaR divided by 1 − α (in the continuous case this is the average of the tail):', String.raw`\min_C F(C) = \mathrm{VaR}_\alpha + \frac{E(X - \mathrm{VaR}_\alpha)^+}{1 - \alpha} = ${disc ? VaR : F(VaR, 4)} + \frac{${F(Ex(VaR), 4)}}{${F(1 - a, 3)}} = ${F(ES, 4)}`],
      ];
      if (disc) {
        const cmn = condMean(disc, VaR, true), cpl = condMean(disc, VaR, false);
        steps.push(['For a discrete distribution the two conditional definitions can differ: C⁻ counts the VaR in the tail too (with a larger probability than 1 − α), C⁺ does not. The general CVaR is between the two, and only that is coherent:', String.raw`C^-_\alpha = E(Z \mid Z \ge ${VaR}) = ${F(cmn, 2)}, \qquad C^+_\alpha = E(Z \mid Z \gt ${VaR}) = ${isFinite(cpl) ? F(cpl, 2) : '\\text{undefined}'}, \qquad \mathrm{CVaR}_\alpha = ${F(ES, 2)}`]);
        steps.push(['If α falls exactly on the level of a step (for example α = 0.95), F(C) is horizontal over a section: every C there is a minimum point, and the VaR is the left end of the section. The value of the minimum (the CVaR) is unique all the same.', String.raw`F'(C) = 1 - \frac{P(Z \gt C)}{1 - \alpha}`]);
      } else {
        const rN = riskNorm(a, 1), rT = riskT(a, 1, 4);
        steps.push([d === 'norm' ? 'For the normal distribution there is a closed form: the average of the tail is the value of the density function at the quantile divided by 1 − α:' : 'For the t-distribution (ν = 4, scaled to unit standard deviation) the closed form is:', d === 'norm' ? String.raw`\mathrm{CVaR}_\alpha = \frac{\varphi(z_\alpha)}{1 - \alpha} = \frac{${F(normPdf(normInv(a)), 4)}}{${F(1 - a, 3)}} = ${F(rN.e, 4)}` : String.raw`\mathrm{CVaR}_\alpha = k\,\frac{\nu + q^2}{\nu - 1}\cdot\frac{f_\nu(q)}{1 - \alpha} = \frac{1}{\sqrt2}\cdot\frac{4 + ${F(rT.q, 3)}^2}{3}\cdot\frac{${F(rT.f, 4)}}{${F(1 - a, 3)}} = ${F(rT.e, 4)}`]);
        steps.push(['The integral form gives the same: the CVaR is the average of the values \\(\\mathrm{VaR}_\\beta\\) over \\(\\beta \\in [\\alpha, 1]\\) (here with a numerical integral, with the substitution \\(\\beta = 1 - (1 - \\alpha)s^2\\), which smooths the quantile tending to infinity near 1):', String.raw`\frac{1}{1 - \alpha}\int_{\alpha}^{1}\mathrm{VaR}_\beta\,d\beta \approx ${F(intVaR(d, a), 4)}`]);
      }
      explain(f.calc, null, steps);
    }
    function intVaR(d, a) { const Q = d === 'norm' ? (u => normInv(u)) : (u => t4q(u) / Math.SQRT2), K = 4000; let sum = 0; for (let i = 0; i < K; i++) { const t = (i + 0.5) / K; sum += Q(1 - (1 - a) * t * t) * 2 * t; } return sum / K; }
    function condMean(D, v, incl) { let s = 0, p = 0; D.x.forEach((x, i) => { if (incl ? x >= v : x > v) { s += x * D.p[i]; p += D.p[i]; } }); return p ? s / p : NaN; }
    upd();
  }

  // ---------- 4. Modellfüggés: normális és t ----------
  function vizModel(root) {
    const f = frame(root, 'The same standard deviation, a different model: VaR and CVaR with the normal and the t-distribution', 'The example of the lecture: a share position of 10,000 units, with the daily standard deviation of the log return from the annual volatility (divided by √250). The standard deviation of the normal and the t-distribution is the same, only their tails differ. On the left the VaR and the CVaR as a function of α, on the right at the chosen α.');
    const sS = slider(f.ctr, { label: 'annual volatility', min: 0.1, max: 0.6, step: 0.05, value: 0.2, format: v => n0(100 * v) + '%' }, upd);
    const sN = slider(f.ctr, { label: 'degrees of freedom ν of the t-distribution', min: 3, max: 30, step: 1, value: 4, format: n0 }, upd);
    const sA = slider(f.ctr, { label: 'α', min: 0.9, max: 0.995, step: 0.005, value: 0.99, format: v => num(3)(v) }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const V = 10000, s = V * sS.value / Math.sqrt(250), nu = sN.value, a = sA.value, as = []; for (let k = 0; k <= 60; k++) as.push(0.9 + 0.099 * k / 60);
      const N = as.map(x => riskNorm(x, s)), T = as.map(x => riskT(x, s, nu)), ym = Math.max(...T.map(r => r.e), ...N.map(r => r.e)) * 1.05;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0.9, 1], label: 'α', format: v => num(2)(v), ticks: 5 }, y: { domain: [0, ym], label: 'loss (units)', format: n0 },
        legend: [{ label: 'VaR, normal', color: C1 }, { label: `VaR, t${nu}`, color: C2 }, { label: 'CVaR, normal (dashed)', color: C1 }, { label: `CVaR, t${nu} (dashed)`, color: C2 }],
        series: [{ type: 'line', data: as.map((x, i) => [x, N[i].v]), color: C1, width: 2.2, name: 'VaR normal' }, { type: 'line', data: as.map((x, i) => [x, T[i].v]), color: C2, width: 2.2, name: `VaR t${nu}` },
          { type: 'line', data: as.map((x, i) => [x, N[i].e]), color: C1, width: 2, dash: '6 4', name: 'CVaR normal' }, { type: 'line', data: as.map((x, i) => [x, T[i].e]), color: C2, width: 2, dash: '6 4', name: `CVaR t${nu}` },
          { type: 'vline', value: a, color: MUTED, dash: '2 4', width: 1 }],
        tooltip: (p, se) => `<b>${se.name}</b><br>α = ${num(3)(p[0])}<br>${n1(p[1])}` });
      const rn = riskNorm(a, s), rt = riskT(a, s, nu), mx = Math.max(rn.e, rt.e);
      Rp.innerHTML = hbarsHTML(`α = ${num(3)(a)}, 10,000 units, daily std. dev. ${n1(s)}`, [['VaR, normal', rn.v, C1, n1(rn.v)], [`VaR, t${nu}`, rt.v, C2, n1(rt.v)], ['CVaR, normal', rn.e, C1, n1(rn.e)], [`CVaR, t${nu}`, rt.e, C2, n1(rt.e)]], mx);
      const cross = as.find((x, i) => T[i].v >= N[i].v);
      f.out.innerHTML = `<span>daily standard deviation: <b>${n1(s)}</b></span><span>VaR ratio t/normal: <b>${n3(rt.v / rn.v)}</b></span><span>CVaR ratio: <b>${n3(rt.e / rn.e)}</b></span>${cross ? `<span>the two VaR curves cross at α ≈ <b>${num(3)(cross)}</b></span>` : ''}`;
      const z = normInv(a);
      explain(f.calc, null, [
        ['The daily standard deviation from the annual volatility (with 250 trading days a year), in units:', String.raw`\sigma = 10{,}000\cdot\frac{${F(sS.value, 2)}}{\sqrt{250}} = ${F(s, 2)}`],
        ['In the normal model the VaR is the standard normal quantile multiplied by the standard deviation, and the CVaR is the value of the density function divided by 1 − α (times the standard deviation):', String.raw`\mathrm{VaR} = z_\alpha\sigma = ${F(z, 4)}\cdot ${F(s, 2)} = ${F(rn.v, 1)}, \qquad \mathrm{CVaR} = \sigma\frac{\varphi(z_\alpha)}{1 - \alpha} = ${F(s, 2)}\cdot\frac{${F(normPdf(z), 4)}}{${F(1 - a, 3)}} = ${F(rn.e, 1)}`],
        [`The standard deviation of the t${nu} distribution is √(ν/(ν − 2)), so for the same standard deviation we multiply by the scale k = σ√((ν − 2)/ν):`, String.raw`k = ${F(s, 2)}\cdot\sqrt{\tfrac{${nu - 2}}{${nu}}} = ${F(rt.k, 2)}, \qquad \mathrm{VaR} = k\,t_{${nu}}^{-1}(\alpha) = ${F(rt.k, 2)}\cdot ${F(rt.q, 4)} = ${F(rt.v, 1)}`],
        ['The CVaR of the t-distribution in closed form:', String.raw`\mathrm{CVaR} = k\,\frac{\nu + q^2}{\nu - 1}\cdot\frac{f_\nu(q)}{1 - \alpha} = ${F(rt.k, 2)}\cdot\frac{${nu} + ${F(rt.q, 3)}^2}{${nu - 1}}\cdot\frac{${F(rt.f, 4)}}{${F(1 - a, 3)}} = ${F(rt.e, 1)}`],
        [`With the same standard deviation the mass of the fat-tailed t-distribution is more concentrated in the centre, so at a low α (${cross ? `below about ${num(3)(cross)}` : 'here everywhere'}) the t VaR is the smaller, at a high α the larger. The CVaR looks at the whole tail, so for the t model it is almost always larger. The table of the lecture (ν = 4, 20%) shows the same (normal vs. t): at 0.9 162.1 vs. 137.1, at 0.995 325.8 vs. 411.8.`, String.raw`\frac{\mathrm{VaR}^{t}}{\mathrm{VaR}^{N}} = ${F(rt.v / rn.v, 3)}, \qquad \frac{\mathrm{CVaR}^{t}}{\mathrm{CVaR}^{N}} = ${F(rt.e / rn.e, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. GARCH és időben változó VaR ----------
  function acf(x, L) { const m = mean(x), v = x.reduce((s, y) => s + (y - m) ** 2, 0); const out = []; for (let k = 1; k <= L; k++) { let s = 0; for (let t = k; t < x.length; t++) s += (x[t] - m) * (x[t - k] - m); out.push([k, s / v]); } return out; }
  function garchSim(g, n, om, al, be) { let s2 = om / Math.max(1e-6, 1 - al - be), x = 0; const X = new Float64Array(n), S = new Float64Array(n);
    for (let t = -500; t < n; t++) { s2 = om + al * x * x + be * s2; x = Math.sqrt(s2) * normal(g); if (t >= 0) { X[t] = x; S[t] = Math.sqrt(s2); } } return { X, S }; }
  function vizGarch(root) {
    const f = frame(root, 'GARCH(1,1): volatility clustering and VaR changing over time', 'A simulated log return series of 1000 days (unconditional daily standard deviation 1%, normal innovations). On the left the losses, the GARCH conditional 99% VaR (blue band) and the constant VaR calculated from the whole sample (dashed); the exceedances are highlighted. On the right the autocorrelation of the returns and of the squared returns: the returns are not correlated, their squares are.');
    const go = later(upd);
    const sA = slider(f.ctr, { label: 'α₁ (reaction to shocks)', min: 0, max: 0.3, step: 0.01, value: 0.1, format: n2 }, go);
    const sB = slider(f.ctr, { label: 'β₁ (memory of volatility)', min: 0, max: 0.95, step: 0.01, value: 0.85, format: n2 }, go);
    let seed = 1; buttons(f, [['New path', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f); const n = 1000, z = normInv(0.99);
    function upd() {
      let al = sA.value, be = sB.value; const capped = al + be > 0.995; if (capped) be = 0.995 - al;
      const om = 1e-4 * (1 - al - be), g = rng(19 + seed * 83), { X, S } = garchSim(g, n, om, al, be), L = Array.from(X, x => -100 * x);
      const sL = srt(L), cV = empVaR(sL, 0.99), gV = Array.from(S, s => 100 * z * s);
      const exG = [], exC = []; L.forEach((l, t) => { if (l > gV[t]) exG.push([t, l]); if (l > cV) exC.push([t, l]); });
      const clus = e => { let c = 0, last = -99; e.forEach(([t]) => { if (t - last > 10) c++; last = t; }); return c; };
      const ym = Math.max(...L.map(Math.abs), ...gV) * 1.08;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, n], label: 'days', format: n0, ticks: 5 }, y: { domain: [-ym, ym], label: 'loss (%)', format: fa },
        legend: [{ label: 'daily loss', color: MUTED }, { label: 'GARCH VaR 99%', color: C1 }, { label: 'constant VaR 99%', color: C2 }, { label: 'exceedance (GARCH VaR)', color: C4, point: true }],
        series: [{ type: 'area', data: gV.map((v, t) => [t, v]), base: 0, color: C1, opacity: 0.18 }, { type: 'line', data: L.map((l, t) => [t, l]), color: MUTED, width: 0.8, hover: false },
          { type: 'line', data: gV.map((v, t) => [t, v]), color: C1, width: 1.3, hover: false }, { type: 'hline', value: cV, color: C2, dash: '6 4', width: 1.5 }, { type: 'points', data: exG, color: C4, r: 3.5, name: 'exceedance' }],
        tooltip: p => `day ${p[0]}<br>loss ${n2(p[1])}%` });
      const a1 = acf(Array.from(X), 20), a2 = acf(Array.from(X, x => x * x), 20), band = 1.96 / Math.sqrt(n);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 21], label: 'lag (days)', format: n0, ticks: 5 }, y: { domain: [-0.15, Math.max(0.4, ...a2.map(p => p[1])) * 1.1], label: 'autocorrelation', format: fa },
        legend: [{ label: 'returns', color: C3, point: true }, { label: 'squared returns', color: C2, point: true }, { label: '±1.96/√n band', color: MUTED }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, { type: 'hline', value: band, color: MUTED, dash: '3 3', width: 1 }, { type: 'hline', value: -band, color: MUTED, dash: '3 3', width: 1 },
          { type: 'points', data: a1, color: C3, r: 4, name: 'return' }, { type: 'points', data: a2, color: C2, r: 4, name: 'squared return' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>lag ${p[0]}: ${n3(p[1])}` });
      const m = mean(Array.from(X)), v2 = mean(Array.from(X, x => (x - m) ** 2)), kurt = mean(Array.from(X, x => (x - m) ** 4)) / (v2 * v2), ab = al + be, den = 1 - ab * ab - 2 * al * al, kth = den > 0 ? 3 * (1 - ab * ab) / den : Infinity;
      const u95 = empVaR(sL, 0.95), nn = L.filter(l => l > u95).length; let zn = 0; for (let b = 0; b < n / 10; b++) if (Math.max(...L.slice(10 * b, 10 * b + 10)) > u95) zn++;
      const thB = Math.min(1, Math.log(1 - zn / (n / 10)) / (10 * Math.log(1 - nn / n)));
      const pBin = k => { let p = 0, c = 1; for (let i = 0; i <= k; i++) { if (i) c *= (n - i + 1) / i; p += c * 0.01 ** i * 0.99 ** (n - i); } return p; };
      f.out.innerHTML = `<span>exceedances: GARCH <b>${exG.length}</b>, constant <b>${exC.length}</b> (expected 10)</span><span>extremal index (block estimate): <b>${n2(thB)}</b></span><span>kurtosis: <b>${n2(kurt)}</b>${capped ? '  (α₁ + β₁ limited to 0.995)' : ''}</span>`;
      explain(f.calc, null, [
        ['The GARCH(1,1) model: today\'s conditional variance consists of yesterday\'s squared return and yesterday\'s variance. It is weakly stationary if α₁ + β₁ < 1, and then the unconditional variance is ω/(1 − α₁ − β₁); here we choose ω so that this is (1%)²:', String.raw`\sigma_t^2 = \omega + \alpha_1X_{t-1}^2 + \beta_1\sigma_{t-1}^2, \qquad \omega = 10^{-4}(1 - ${F(al, 2)} - ${F(be, 2)}) = ${F(1e4 * om, 3)}\cdot 10^{-4}`],
        [al > 0 ? 'The effect of a shock on the conditional variance decreases by a factor of (α₁ + β₁) a day; the half-life in days:' : 'For α₁ = 0 the returns do not affect the variance: σ_t is constant from the first day, and the half-life from the formula describes only the disappearance of the starting value:', String.raw`\text{half-life} = \frac{\ln 0.5}{\ln(\alpha_1 + \beta_1)} = \frac{\ln 0.5}{\ln ${F(ab, 3)}} = ${ab > 0 ? F(Math.log(0.5) / Math.log(ab), 1) : '0'}`],
        ['Even with normal innovations the unconditional distribution is fat-tailed: the fourth moment (if it exists) is larger than for the normal. Theoretical and sample kurtosis:', String.raw`\kappa = \frac{3(1 - (\alpha_1 + \beta_1)^2)}{1 - (\alpha_1 + \beta_1)^2 - 2\alpha_1^2} = ${isFinite(kth) ? F(kth, 2) : '\\infty'}, \qquad \hat\kappa = ${F(kurt, 2)}`],
        [`Over 1000 days we expect to exceed the 99% VaR 10 times. We exceeded the constant VaR calculated from the whole sample ${exC.length} times, and the conditional VaR of the GARCH ${exG.length} times. ${al > 0 ? `The exceedances of the constant VaR cluster (in the calm period the VaR is too large, in the stormy one too small); the ${exC.length} exceedances came in ${clus(exC)} clusters (counting those separated by gaps shorter than 10 days as one cluster).` : 'For α₁ = 0 the volatility is constant, the two VaRs practically coincide, and the exceedances are independent.'}`, String.raw`P(\text{at most } ${exG.length} \text{ exceedances} \mid p = 0.01) = ${F(pBin(exG.length), 3)}, \qquad \mathrm{VaR}_t = z_{0.99}\,\sigma_t = 2.326\,\sigma_t`],
        [`The clustering of the extremes is measured by the extremal index (θ): 1/θ is the average cluster size. For an independent series θ = 1, for GARCH θ < 1. The block estimate of the sample exam: the threshold is the 95% empirical quantile of the losses (${n2(u95)}%), nn = ${nn} observations are above it, and of the 100 blocks of 10 days the maximum of zn = ${zn} blocks crosses it. In an independent series the distribution function of the block maximum at the threshold would be (1 − nn/n)¹⁰, in a dependent series the θ-th power of this:`, String.raw`\hat\theta = \frac{\ln(1 - \text{zn}/(n/10))}{10\,\ln(1 - \text{nn}/n)} = \frac{\ln(1 - ${zn}/100)}{10\ln(1 - ${nn}/1000)} = ${F(thB, 3)}, \qquad \frac{1}{\hat\theta} = ${thB > 0 ? F(1 / thB, 2) : "\\infty"}`],
        [al > 0 ? 'The autocorrelation of the returns and of their squares: the returns are practically uncorrelated (within the band), but the autocorrelation of their squares is positive. This is volatility clustering, one of the “stylised facts” of the lecture:' : 'For α₁ = 0 the series is independent, identically distributed normal, so the squared returns are not autocorrelated either: the points are scattered within the band.', String.raw`\hat\rho_X(1) = ${F(a1[0][1], 3)}, \qquad \hat\rho_{X^2}(1) = ${F(a2[0][1], 3)}, \qquad \pm\frac{1.96}{\sqrt n} = \pm ${F(band, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 6. Diverzifikáció: minimum-variancia és minimum-CVaR ----------
  function vizPort(root) {
    const f = frame(root, 'Diversification according to the three measures: standard deviation, VaR and CVaR', 'We mix two assets in the proportion w and 1 − w. “Bonds”: two independent bonds with a default probability of 4% (in default the loss is 100, otherwise the return is 6). “Share + option writing”: a share with a t₄ distribution and a strategy with a small, certain return that rarely loses a lot (−8% with a 3% chance). On the left the measures as a function of w and the locations of the minima; on the right the convexity inequality at the chosen w.');
    const getS = choice(f, [['bond', 'two bonds that can default'], ['eq', 'share + option writing']], 'bond', upd);
    const sA = slider(f.ctr, { label: 'α', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: n2 }, upd);
    const sW = slider(f.ctr, { label: 'weight in asset 1, w', min: 0, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const [Lp, Rp] = twin(f); const NS = 20000, g0 = rng(2025), A = new Float64Array(NS), B = new Float64Array(NS);
    for (let i = 0; i < NS; i++) { A[i] = 2 * tSample(g0, 4) / Math.SQRT2; B[i] = g0() < 0.03 ? 8 : -0.3; }
    function risk(sc, w, a) {
      if (sc === 'bond') { const xs = [], ps = []; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([d1, d2]) => { xs.push(w * (d1 ? 100 : -6) + (1 - w) * (d2 ? 100 : -6)); ps.push((d1 ? 0.04 : 0.96) * (d2 ? 0.04 : 0.96)); });
        const r = discRisk(xs, ps, a), m = xs.reduce((s, x, i) => s + x * ps[i], 0), sd = Math.sqrt(xs.reduce((s, x, i) => s + ps[i] * (x - m) ** 2, 0)); return { v: r.v, e: r.e, sd }; }
      const L = new Float64Array(NS); for (let i = 0; i < NS; i++) L[i] = w * A[i] + (1 - w) * B[i]; const s = L.slice().sort(); return { v: empVaR(s, a), e: empES(s, a), sd: sdev(Array.from(L)) };
    }
    function upd() {
      const sc = getS(), a = sA.value, w = sW.value, ws = []; for (let k = 0; k <= 40; k++) ws.push(k / 40);
      const R = ws.map(x => risk(sc, x, a)), arg = key => { const m = Math.min(...R.map(r => r[key])); return ws[R.findIndex(r => r[key] <= m + 1e-7)]; }, flat = key => Math.max(...R.map(r => r[key])) - Math.min(...R.map(r => r[key])) < 1e-7, argT = key => flat(key) ? 'any' : n2(arg(key));
      const all = R.flatMap(r => [r.v, r.e, r.sd]), y0 = Math.min(0, ...all), y1 = Math.max(...all), pad = (y1 - y0) * 0.08;
      const unit = sc === 'bond' ? '' : '%';
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'w (weight in asset 1)', format: fa, ticks: 5 }, y: { domain: [y0 - pad, y1 + pad], label: sc === 'bond' ? 'risk (units)' : 'risk (%)', format: (y1 - y0) > 20 ? n0 : fa },
        legend: [{ label: 'standard deviation', color: C3 }, { label: `VaR ${n2(a)}`, color: C1 }, { label: `CVaR ${n2(a)}`, color: C2 }, { label: 'locations of the minima', color: C4, point: true }],
        series: [{ type: 'line', data: ws.map((x, i) => [x, R[i].sd]), color: C3, width: 2, name: 'standard deviation' }, { type: 'line', data: ws.map((x, i) => [x, R[i].v]), color: C1, width: 2.2, name: 'VaR' }, { type: 'line', data: ws.map((x, i) => [x, R[i].e]), color: C2, width: 2.2, name: 'CVaR' },
          { type: 'vline', value: w, color: MUTED, dash: '2 4', width: 1 }, { type: 'points', data: ['sd', 'v', 'e'].filter(k => !flat(k)).map(k => { const x = arg(k); return [x, R[Math.round(x * 40)][k]]; }), color: C4, r: 5.5, name: 'minimum' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>w = ${n2(p[0])}<br>${n2(p[1])}${unit}` });
      const r1 = risk(sc, 1, a), r0 = risk(sc, 0, a), rw = risk(sc, w, a);
      const cV = w * r1.v + (1 - w) * r0.v, cE = w * r1.e + (1 - w) * r0.e, mx = Math.max(Math.abs(cV), Math.abs(rw.v), cE, rw.e, 1);
      const fmt = v => (v < 0 ? '−' : '') + n2(Math.abs(v)) + unit;
      Rp.innerHTML = hbarsHTML(`VaR: w·R(1) + (1 − w)·R(2) vs. R(mixture), w = ${n2(w)}`, [['weighted sum', Math.abs(cV), MUTED, fmt(cV)], ['mixture', Math.abs(rw.v), rw.v > cV + 1e-9 ? C2 : C1, fmt(rw.v)]], mx)
        + hbarsHTML('CVaR: the same', [['weighted sum', cE, MUTED, fmt(cE)], ['mixture', rw.e, C1, fmt(rw.e)]], mx);
      f.out.innerHTML = `<span>minimum standard deviation: <b>w = ${argT('sd')}</b></span><span>minimum VaR: <b>w = ${argT('v')}</b></span><span>minimum CVaR: <b>w = ${argT('e')}</b></span>`;
      const one = a <= 0.96 + 1e-9, hv = risk('bond', 0.5, a).v, flatV = Math.max(...R.map(r => r.v)) - Math.min(...R.map(r => r.v)) < 1e-9;
      const steps = sc === 'bond' ? [
        [`The loss of one bond: 100 if it defaults (4%), otherwise −6 (a gain). ${one ? 'Since 0.04 ≤ 1 − α, the default does not count in the VaR:' : 'Since 0.04 > 1 − α, the default already falls in the VaR:'}`, String.raw`P(L \gt -6) = 0.04 ${one ? '\\le' : '\\gt'} ${F(1 - a, 2)} \ \Rightarrow\ \mathrm{VaR}_{${F(a, 2)}}(L_1) = ${one ? '-6' : '100'}`],
        [`In the half-and-half portfolio what matters is the probability that at least one of the bonds defaults (the loss is then 50 − 3 = 47), and that both do (100). ${hv > 40 && hv < 60 ? 'The first already crosses the level 1 − α, so the VaR is 47.' : hv < 0 ? 'With this α neither crosses the level 1 − α, so the VaR is −6.' : 'With this α both count, and the VaR is 100.'}`, String.raw`P(\text{at least one default}) = 1 - 0.96^2 = 0.0784, \quad P(\text{two defaults}) = 0.0016 \ \Rightarrow\ \mathrm{VaR}_{${F(a, 2)}}\big(\tfrac12L_1 + \tfrac12L_2\big) = ${F(hv, 0)}`],
        [`At the chosen weight w = ${n2(w)} and α = ${n2(a)} the convexity axiom of the lecture (R(wX + (1 − w)Y) ≤ wR(X) + (1 − w)R(Y)) ${rw.v > cV + 1e-9 ? 'is violated' : 'holds here'} for the VaR, and always holds for the CVaR:`, String.raw`\mathrm{VaR}: ${F(rw.v, 2)} ${rw.v > cV + 1e-9 ? '\\gt' : '\\le'} ${F(cV, 2)}, \qquad \mathrm{CVaR}: ${F(rw.e, 2)} \le ${F(cE, 2)}`],
        [flatV ? 'With this α (α ≤ 0.92) the VaR is −6 for every w: in none of the portfolios does the default fall in the VaR, so the VaR sees no risk at all. The CVaR is the same here for every w: since the VaR is the smallest possible loss, the excess above the VaR (L + 6) is always non-negative, so its expected value is linear in w, and the two endpoints are the same. At such a low level only the standard deviation makes a difference, and it chooses the half-and-half portfolio.' : (arg('v') === 0 || arg('v') === 1) ? 'According to VaR, therefore, the concentrated portfolio (w = 0 or 1) is the best, although according to the standard deviation and the CVaR the half-and-half one has the smallest risk. This is the well-known trap of VaR-based limit systems: risk can be pushed into the “unseen” tail.' : 'With this α the VaR too considers the half-and-half portfolio the best, because the single default either falls in the VaR already for one bond (α > 0.96), or does not even in the diversified portfolio (α ≤ 0.92). So the problem appears in a range of α (here 0.92 < α ≤ 0.96), and the location of the minimum changes in jumps with α; that of the CVaR does not.', String.raw`\arg\min_w\mathrm{VaR} = ${flat('v') ? '\\text{any } w' : n2(arg('v'))}, \quad \arg\min_w\mathrm{CVaR} = ${flat('e') ? '\\text{any } w' : n2(arg('e'))}, \quad \arg\min_w\sigma = ${n2(arg('sd'))}`],
      ] : [
        ['The daily loss of the share has a t₄ distribution, with a standard deviation of 2%; the option writing strategy earns 0.3% every day, but loses 8% with a 3% chance (like a sold, deeply out-of-the-money option). Their standard deviations:', String.raw`\sigma_1 = ${F(r1.sd, 2)}\%, \qquad \sigma_2 = ${F(r0.sd, 2)}\%`],
        ['According to the standard deviation the second asset is safer, and the minimum variance mixture contains it with a large weight. The CVaR, however, sees the rare large loss too:', String.raw`\arg\min_w\sigma = ${n2(arg('sd'))}, \qquad \arg\min_w\mathrm{CVaR}_{${F(a, 2)}} = ${n2(arg('e'))}`],
        [`At α = ${n2(a)} the 3% bad outcome ${r0.v > 0 ? 'affects (0.03 > 1 − α)' : 'does not affect (0.03 ≤ 1 − α)'} the VaR. The VaR of the second asset is therefore ${r0.v > 0 ? 'the loss of 8%' : 'the gain of 0.3% (loss −0.3%), that is, the VaR does not see the risk'}:`, String.raw`\mathrm{VaR}_{${F(a, 2)}}(L_2) = ${F(r0.v, 2)}\%, \qquad \mathrm{CVaR}_{${F(a, 2)}}(L_2) = ${F(r0.e, 2)}\%`],
        ['In practice the minimum CVaR portfolio can be calculated with linear programming (Rockafellar–Uryasev): for S scenarios the constraints are linear in w and C. Here we found it on a grid, on 20,000 simulated days:', String.raw`\min_{w, C, u}\ C + \frac{1}{(1 - \alpha)S}\sum_{s=1}^Su_s, \quad u_s \ge L_s(w) - C, \ \ u_s \ge 0`],
      ];
      explain(f.calc, null, steps);
    }
    upd();
  }

  KT.topicsEn['aring/varcvar'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        al: ['α (confidence level)', 'According to the convention of the lecture a number close to 1 (0.95, 0.99): the loss does not exceed the VaR with probability α. 1 − α is the probability of the tail.'],
        atail: ['Tail index', 'The exponent of the Pareto-type tail: P(X > x) ≈ c·x^(−α). If it is smaller than 1, even the expected value is infinite, and VaR can be superadditive.'],
        bl: ['β (integration level)', 'A confidence level stricter than α; the CVaR is the average of the values VaR_β over β ∈ [α, 1].'],
        ga: ['αᵢ (ARCH coefficient)', 'The weight of the past squared returns in the conditional variance: how strongly volatility reacts to a fresh shock. Non-negative.'],
        gb: ['βⱼ (GARCH coefficient)', 'The weight of the past conditional variances: the “memory” of volatility. If α₁ + β₁ is close to 1, the effect of the shocks dies away slowly.'],
        om: ['ω', 'The constant term of the conditional variance (ω > 0). In the stationary case the unconditional variance is ω/(1 − Σαᵢ − Σβⱼ).'],
        eps: ['ε (innovation)', 'Independent, identically distributed, symmetric noise with expected value 0 and standard deviation 1; X_t = σ_t·ε_t. Often standard normal.'],
        kap: ['κ (kurtosis)', 'The fourth standardised moment, E(X − μ)⁴/σ⁴. For the normal distribution 3; a larger value points to a fat tail. κ_ε is the fourth moment of the innovation.'],
        kaph: ['Estimated kurtosis', 'The fourth central moment of the sample divided by the square of the variance.'],
        st: ['σ_t (conditional standard deviation)', 'The standard deviation of the return of day t given the previous days. In GARCH it is updated recursively; σ_t² is the conditional variance.'],
        s0: ['Starting value', 'The initial conditional variances of the QML recursion; according to the lecture we take them equal to x₁².'],
        sd: ['σ_d (daily standard deviation)', 'The standard deviation of the daily return: the annual volatility divided by √250 (about 250 trading days in a year).'],
        sig: ['σ (standard deviation)', 'The standard deviation of the loss (or the return).'],
        sigalg: ['σ-algebra', 'In the notation Ω_t = σ{X_s : s ≤ t} it means the information (filtration) generated by the values observed up to t, not a standard deviation.'],
        Om: ['Ω_t (information)', 'The information known up to time t: the σ-algebra generated by the observations so far (natural filtration).'],
        VaR: ['VaR (Value at Risk)', 'The α-quantile of the loss: inf{x : P(X ≤ x) ≥ α}. A loss larger than this occurs with probability at most 1 − α.'],
        VaRh: ['Estimated VaR', 'The value of the VaR calculated from the sample (on the basis of an empirical quantile, a weighted quantile or a parametric model).'],
        CVaR: ['CVaR (Expected Shortfall)', 'The average of the tail above the VaR: (1/(1 − α))∫VaR_β dβ = min_C {C + E(X − C)⁺/(1 − α)}. A coherent risk measure.'],
        Cm: ['C⁻ (lower conditional VaR)', 'E(X | X ≥ VaR_α): it counts the loss equal to the VaR in the tail too. For a discrete distribution it can be smaller than the CVaR, and it is not always coherent.'],
        Cp: ['C⁺ (upper conditional VaR)', 'E(X | X > VaR_α): it averages only the losses strictly larger than the VaR. In the discrete case it can be larger than the CVaR.'],
        Cpm: ['C± (conditional VaRs)', 'The two conditional definitions, C⁻ = E(X | X ≥ VaR) and C⁺ = E(X | X > VaR); for a continuous distribution they are equal.'],
        C: ['C (auxiliary variable)', 'The variable of the Rockafellar–Uryasev function; the location of its minimum is the VaR, the value of its minimum the CVaR.'],
        FC: ['F(C)', 'The Rockafellar–Uryasev function: C + E(X − C)⁺/(1 − α). Convex in C.'],
        cdf: ['Distribution function', 'F_X(x) = P(X ≤ x). The generalised inverse F←(α) = inf{x : F(x) ≥ α} is the quantile.'],
        z: ['z_α', 'The α-quantile of the standard normal distribution: z₀.₉₅ = 1.645, z₀.₉₉ = 2.326.'],
        phi: ['φ', 'The standard normal density function: φ(x) = e^(−x²/2)/√(2π).'],
        fnu: ['f_ν', 'The density function of the t-distribution with ν degrees of freedom.'],
        nu: ['ν (degrees of freedom)', 'The parameter of the t-distribution: the smaller it is, the fatter the tail. The standard deviation is finite only for ν > 2: √(ν/(ν − 2)).'],
        k: ['k (scaling)', 'The multiplier of the t-distribution with which its standard deviation becomes equal to that of the normal: Vσ_d·√((ν − 2)/ν).'],
        V: ['V (value of the position)', 'The market value of the portfolio; the VaR in money is V times the VaR measured in returns.'],
        q: ['q (t-quantile)', 'The α-quantile of the t_ν distribution.'],
        J: ['J (information matrix)', 'The expected value of the second derivative of the (negative) log-likelihood at the true parameter; the asymptotic covariance of the QML estimator is (κ_ε − 1)J⁻¹/n.'],
        ell: ['ℓ_t', 'The (negative) log-likelihood contribution of the t-th observation: ½(log σ_t² + x_t²/σ_t²).'],
        thp: ['θ (GARCH parameter vector)', 'θ = (ω, α₁, …, α_q, β₁, …, β_p)ᵀ. θ₀ is the true value, the one with a hat the QML estimate.'],
        the: ['θ (extremal index)', '0 < θ ≤ 1; P(max X_t ≤ u_n) ≈ F(u_n)^{nθ}. 1/θ is the average cluster size: θ = 1 for an independent series, θ < 1 for GARCH.'],
        un: ['u_n', 'The sequence of thresholds depending on n, compared with which we examine the distribution of the maximum.'],
        us: ['u_s (auxiliary variable)', 'In the LP the excess loss above C in the s-th scenario: u_s ≥ L_s(w) − C, u_s ≥ 0. At the optimum u_s = (L_s − C)⁺.'],
        Ls: ['L_s(w)', 'The loss of the portfolio in the s-th scenario with the weights w: −Σ w_i r_is.'],
        Sn: ['S', 'The number of scenarios (historical days or simulations).'],
        Xord: ['Ordered sample', 'X_(1) ≤ … ≤ X_(n): the observations ordered by size; X_(i) is the i-th smallest.'],
        W: ['Wᵢ (Harrell–Davis weight)', 'The probability that a variable with a Beta((n + 1)α, (n + 1)(1 − α)) distribution falls in the interval ((i − 1)/n, i/n].'],
        Ib: ['I_x(a, b)', 'The regularised incomplete beta function, the distribution function of the Beta(a, b) distribution at x.'],
        Dw: ['D (weighting)', 'A non-negative random variable with expected value 1 that weights the outcomes by a factor of at most 1/(1 − α). The CVaR is the expected value of the loss under the worst such weighting.'],
        Y0: ['Y₀', 'The one-dimensional “basic type” of the elliptical distribution: every linear combination is a shifted, rescaled version of this.'],
        acf: ['Sample autocorrelation', 'The correlation of the series with its own lagged values; for returns close to 0, for squared returns positive in GARCH.'],
        Sig: ['Σ', 'Covariance matrix (for an elliptical distribution the scatter matrix).'],
        mu: ['μ', 'Expected value (for an elliptical distribution the centre).'],
      },
      symbols: [
        [String.raw`\\widehat\{\\mathrm\{VaR\}\}(?:_\\alpha)?`, 'VaRh'],
        [String.raw`\\mathrm\{VaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_\\[a-z]+|_[A-Za-z0-9])?`, 'VaR'],
        [String.raw`\\mathrm\{CVaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_\\[a-z]+|_[A-Za-z0-9])?`, 'CVaR'],
        [String.raw`C\^-(?:_\\alpha)?`, 'Cm'], [String.raw`C\^\+(?:_\\alpha)?`, 'Cp'], [String.raw`C\^\\pm(?:_\\alpha)?`, 'Cpm'],
        [String.raw`\\alpha_\{\\text\{tail\}\}`, 'atail'], [String.raw`\\alpha_(?:1|i|q)(?![0-9])`, 'ga'], [String.raw`\\alpha(?![A-Za-z_])`, 'al'],
        [String.raw`\\beta_(?:1|j|p)(?![0-9])`, 'gb'], [String.raw`\\beta(?![A-Za-z_])`, 'bl'],
        [String.raw`\\sigma(?=\\\{)`, 'sigalg'], [String.raw`\\tilde\\sigma_(?:0|\{1-p\})`, 's0'], [String.raw`\\sigma_(?:t|\{t-[1j]\})(?![A-Za-z])`, 'st'], [String.raw`\\sigma_d`, 'sd'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'],
        [String.raw`\\Omega_(?:t|\{t-1\})`, 'Om'], [String.raw`\\omega(?![A-Za-z])`, 'om'], [String.raw`\\varepsilon(?:_t)?(?![A-Za-z])`, 'eps'],
        [String.raw`\\hat\\kappa`, 'kaph'], [String.raw`\\kappa(?:_\\varepsilon)?`, 'cap'],
        [String.raw`\\theta_0|\\hat\\theta_n|\\theta(?=\)|;)|\\theta(?= = \(\\omega)`, 'thp'], [String.raw`\\hat\\theta|\\theta(?![A-Za-z])`, 'the'],
        [String.raw`z_\\alpha|z_\{0\{,\}\d+\}`, 'z'], [String.raw`\\varphi`, 'phi'], [String.raw`f_\\nu`, 'fnu'], [String.raw`\\nu(?![A-Za-z])`, 'nu'],
        [String.raw`(?<![A-Za-z\\{_^])k(?= = V|\\,q|\\,\\frac)`, 'k'], [String.raw`(?<![A-Za-z\\{_])V(?=\\sigma| = 10)`, 'V'],
        [String.raw`(?<![A-Za-z\\{_])J(?=\^\{-1\}| = E|\))`, 'J'], [String.raw`\\ell_t`, 'ell'], [String.raw`u_n`, 'un'], [String.raw`u_s`, 'us'], [String.raw`L_s(?:\(w\))?`, 'Ls'], [String.raw`(?<=\))S(?=\})`, 'Sn'],
        [String.raw`F\(C\)`, 'FC'], [String.raw`F_X|F\^\{\\leftarrow\}`, 'cdf'],
        [String.raw`X_\{\((?:i|1|n|\\lceil n\\alpha\\rceil)\)\}`, 'Xord'], [String.raw`(?<![A-Za-z\\{_])W_i`, 'W'], [String.raw`I_\{\(?i(?:-1)?\)?/n\}`, 'Ib'],
        [String.raw`(?<![A-Za-z\\{_])D(?= \\le|\)|$| = 1)`, 'Dw'], [String.raw`Y_0`, 'Y0'], [String.raw`\\hat\\rho_(?:X|\{X\^2\})`, 'acf'],
        [String.raw`\\Sigma(?![A-Za-z])`, 'Sig'], [String.raw`\\mu(?![A-Za-z_])`, 'mu'],
      ],
      terms: [
        ['Value at Risk', 'Value at Risk (VaR)', 'Value at Risk: the α-quantile of the loss over a given horizon. A loss larger than this occurs with probability at most 1 − α.'],
        ['Conditional VaR', 'Conditional VaR (CVaR)', 'The average of the tail above the VaR; also called expected shortfall. A coherent risk measure.'],
        ['expected shortfall', 'Expected shortfall (ES)', 'The regulatory name of the CVaR: the average loss of the worst outcomes with probability 1 − α. The FRTB uses it at the 97.5% level.'],
        ['convex risk measure', 'Convex risk measure', 'The generalisation of coherent measures (Föllmer–Schied): instead of homogeneity it requires only convexity.'],
        ['koheren', 'Coherent risk measure', 'Artzner–Delbaen–Eber–Heath (1999): a translation invariant, positively homogeneous, monotone and subadditive risk measure.'],
        ['subadditiv', 'Subadditivity', 'R(X + Y) ≤ R(X) + R(Y): the risk of the combined position is not larger than those of the parts. The mathematical form of the principle of diversification.'],
        ['superadditive', 'Superadditivity', 'R(X + Y) > R(X) + R(Y): combining increases the measured risk. VaR can be such with rare, large losses.'],
        ['translation invarian', 'Translation invariance', 'R(X + c) = R(X) + c: a certain loss increases the capital needed by exactly this much.'],
        ['positive homogeneity', 'Positive homogeneity', 'R(aX) = aR(X), a > 0: risk grows in proportion to the size of the position.'],
        ['monotonicity', 'Monotonicity', 'If X ≤ Y in every outcome, then R(X) ≤ R(Y).'],
        ['elliptical', 'Elliptical distribution', 'A distribution with a density constant along ellipses (normal, t). Every linear combination of it is of the same type; for it VaR is subadditive.'],
        ['comonotonic', 'Comonotonic variables', 'Non-decreasing functions of the same variable: they move together, there is no diversification; VaR and CVaR add up.'],
        ['generalised inverse', 'Generalised inverse', 'F←(α) = inf{x : F(x) ≥ α}: a quantile that makes sense for a step distribution function too.'],
        ['Harrell–Davis', 'Harrell–Davis estimator', 'A weighted quantile estimator: the average of all elements of the ordered sample with weights from a beta distribution. It is smoother and has a smaller variance than the empirical quantile.'],
        ['Rockafellar–Uryasev', 'Rockafellar–Uryasev', 'CVaR = min_C {C + E(X − C)⁺/(1 − α)}; for a portfolio it can be turned into a linear program (2000).'],
        ['Acerbi', 'Acerbi and Tasche (2002)', 'They showed that the integral form of the CVaR is coherent for discrete distributions too, but the definitions with a conditional expected value are not always.'],
        ['historical simulation', 'Historical simulation', 'Estimating VaR with the empirical quantile of scenarios made from past daily changes.'],
        ['backtest', 'Backtesting', 'Checking the number of the VaR exceedances and their distribution over time: with a 99% VaR it should be exceeded on about 1% of the days.'],
        ['traffic light', 'Basel traffic light', '250 days, 99% VaR: 0–4 exceedances green, 5–9 yellow (larger capital multiplier), 10 or more red zone.'],
        ['Kupiec', 'Kupiec test', 'A likelihood ratio test based on the number of exceedances (1995): it assumes a binomial distribution with the given probability 1 − α.'],
        ['FRTB', 'FRTB', 'Fundamental Review of the Trading Book: the market risk regulation of the Basel Committee of 2016 (finalised in 2019), with a 97.5% expected shortfall.'],
        ['RiskMetrics', 'RiskMetrics', 'The VaR methodology made public by J.P. Morgan in 1994 (exponentially weighted volatility, normal distribution).'],
        ['stylised fact', 'Stylised facts', 'The general empirical characteristics of financial return series: no autocorrelation, the squares are autocorrelated, volatility clustering, fat tail.'],
        ['volatility cluster', 'Volatility clustering', 'Large moves are followed by large ones, small ones by small ones (regardless of direction); the autocorrelation of the squared returns is positive.'],
        ['GARCH', 'GARCH model', 'Generalised ARCH (Bollerslev, 1986): the conditional variance is a linear function of past squared returns and past conditional variances.'],
        ['ARCH model', 'ARCH model', 'Autoregressive conditional heteroscedasticity model (Engle, 1982): σ_t² = ω + Σαᵢ X²_{t−i}.'],
        ['quasi-maximum', 'Quasi-maximum likelihood (QML)', 'Estimation by maximising the normal conditional likelihood even if the innovations are not normal; consistent and asymptotically normal.'],
        ['QML', 'Quasi-maximum likelihood (QML)', 'Estimation by maximising the normal conditional likelihood even if the innovations are not normal.'],
        ['extremal index', 'Extremal index', '0 < θ ≤ 1; it measures the clustering of extreme values, and 1/θ is the average cluster size.'],
        ['block estimat', 'Block estimator', 'Estimating the extremal index from the number of observations above the threshold and of blocks whose maximum is above the threshold.'],
        ['Fréchet', 'Fréchet distribution', 'The limiting distribution of the maximum of distributions with a polynomial tail (one of the extreme value distributions).'],
        ['elicitab', 'Elicitability', 'A statistic is elicitable if there is a scoring function whose expected value is minimised exactly by it. VaR (a quantile) is such, CVaR on its own is not (Gneiting, 2011).'],
        ['linear program', 'Linear programming', 'Optimising a linear objective function under linear inequalities; it can be solved quickly even in large sizes (simplex, interior point methods).'],
        ['option writ', 'Option writing', 'Selling (writing) an option: an immediate premium income, in exchange for a rarely large payment obligation.'],
        ['margin call', 'Margin call (additional margin)', 'A demand to top up the margin if the loss of the position exceeds the level.'],
        ['Newton–Raphson', 'Newton–Raphson method', 'An iterative root-finding and optimisation procedure using the gradient and the second derivatives (Hessian matrix).'],
        ['kurtosis', 'Kurtosis', 'The fourth standardised moment; 3 for the normal. A larger value indicates a fatter tail.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizSub(c.querySelector('#viz-sub')); vizEst(c.querySelector('#viz-est')); vizRU(c.querySelector('#viz-ru'));
      vizModel(c.querySelector('#viz-model')); vizGarch(c.querySelector('#viz-garch')); vizPort(c.querySelector('#viz-port'));
      wireJumps(c);
    },
  };
})();
