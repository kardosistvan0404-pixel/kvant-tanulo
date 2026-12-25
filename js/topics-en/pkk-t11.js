/* English version of js/topics/pkk-t11.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normInv, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const N = normCdf;

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function lgamma(x) {
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    x -= 1; let a = c[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  const mmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const mpow = (A, n) => { let P = A; for (let i = 1; i < n; i++) P = mmul(P, A); return P; };

  // ---------- Adatok ----------
  const MAT = [
    { nm: "Moody's 1970–2013 (lecture)", st: ['Aaa', 'Aa', 'A', 'Baa', 'Ba', 'B', 'Caa', 'Ca-C', 'D'], m: [
      [90.65, 8.67, 0.65, 0.00, 0.03, 0.00, 0.00, 0.00, 0.00], [0.95, 89.44, 8.95, 0.54, 0.07, 0.02, 0.01, 0.00, 0.02], [0.06, 2.56, 90.73, 5.86, 0.58, 0.11, 0.03, 0.00, 0.06],
      [0.04, 0.18, 4.20, 90.27, 4.17, 0.78, 0.16, 0.02, 0.18], [0.01, 0.06, 0.37, 6.17, 83.45, 8.06, 0.65, 0.07, 1.16], [0.01, 0.03, 0.12, 0.34, 5.08, 82.90, 6.69, 0.65, 4.18],
      [0.00, 0.02, 0.02, 0.12, 0.42, 9.74, 71.07, 4.06, 14.55], [0.00, 0.00, 0.07, 0.00, 0.43, 2.37, 10.59, 42.36, 44.20], [0, 0, 0, 0, 0, 0, 0, 0, 100]],
      cum: { yrs: [1, 2, 3, 4, 5, 7, 10], q: [[0.000, 0.013, 0.013, 0.037, 0.104, 0.241, 0.489], [0.022, 0.068, 0.136, 0.260, 0.410, 0.682, 1.017], [0.062, 0.199, 0.434, 0.679, 0.958, 1.615, 2.759],
        [0.174, 0.504, 0.906, 1.373, 1.862, 2.872, 4.623], [1.110, 3.071, 5.371, 7.839, 10.065, 13.911, 19.323], [3.904, 9.274, 14.723, 19.509, 23.869, 31.774, 40.560], [15.894, 27.003, 35.800, 42.796, 48.828, 56.878, 66.212]] } },
    { nm: 'S&P 1981–2020 (Hull 19.1)', st: ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC/C', 'D'], m: [
      [89.85, 9.35, 0.55, 0.05, 0.11, 0.03, 0.05, 0.00], [0.50, 90.76, 8.08, 0.49, 0.05, 0.06, 0.02, 0.02], [0.03, 1.67, 92.61, 5.23, 0.27, 0.12, 0.02, 0.05],
      [0.00, 0.10, 3.45, 91.93, 3.78, 0.46, 0.11, 0.17], [0.01, 0.03, 0.12, 5.03, 86.00, 7.51, 0.61, 0.70], [0.00, 0.02, 0.08, 0.17, 5.18, 85.09, 5.66, 3.81],
      [0.00, 0.00, 0.12, 0.20, 0.65, 14.72, 50.90, 33.42], [0, 0, 0, 0, 0, 0, 0, 100]],
      cum: { yrs: [1, 2, 3, 4, 5, 7, 10, 15], q: [[0.00, 0.03, 0.13, 0.24, 0.34, 0.51, 0.70, 0.90], [0.02, 0.06, 0.11, 0.21, 0.30, 0.49, 0.70, 0.99], [0.05, 0.13, 0.22, 0.33, 0.46, 0.76, 1.20, 1.84],
        [0.16, 0.43, 0.75, 1.14, 1.54, 2.27, 3.24, 4.54], [0.63, 1.93, 3.46, 4.99, 6.43, 8.89, 11.64, 14.65], [3.34, 7.80, 11.75, 14.89, 17.35, 20.99, 24.62, 28.24], [28.30, 38.33, 43.42, 46.36, 48.58, 50.75, 52.76, 54.76]] } },
  ];
  MAT.forEach(M => { M.P = M.m.map(r => { const s = r.reduce((a, b) => a + b, 0); return r.map(x => x / s); }); });
  // CreditMetrics Technical Document: egyéves átmenetmátrix (S&P), határidős zéró hozamgörbék, a BBB-kötvény értékei
  const CM = { st: ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'D'], m: [
      [90.81, 8.33, 0.68, 0.06, 0.12, 0, 0, 0], [0.70, 90.65, 7.79, 0.64, 0.06, 0.14, 0.02, 0], [0.09, 2.27, 91.05, 5.52, 0.74, 0.26, 0.01, 0.06], [0.02, 0.33, 5.95, 86.93, 5.30, 1.17, 0.12, 0.18],
      [0.03, 0.14, 0.67, 7.73, 80.53, 8.84, 1.00, 1.06], [0, 0.11, 0.24, 0.43, 6.48, 83.46, 4.07, 5.20], [0.22, 0, 0.22, 1.30, 2.38, 11.24, 64.86, 19.79]],
    fw: [[3.60, 4.17, 4.73, 5.12], [3.65, 4.22, 4.78, 5.17], [3.72, 4.32, 4.93, 5.32], [4.10, 4.67, 5.25, 5.63], [5.55, 6.02, 6.78, 7.27], [6.05, 7.02, 8.03, 8.52], [15.05, 15.02, 14.03, 13.52]],
    v: [109.37, 109.19, 108.66, 107.55, 102.02, 98.10, 83.64, 51.13] };

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    mod: { w: 900, h: 300, aria: 'Credit VaR methodologies',
      nodes: { S: party(150, 60, 'Structural, “mark-to-market”', 'an economic model behind default', 'mkt', 260), A: party(150, 240, 'Actuarial, “default mode”', 'default is like a loss event', 'bank', 260),
        M: party(480, 30, 'Merton, KMV', 'asset value, default point', 'me', 200), C: party(480, 100, 'CreditMetrics', 'the whole rating matrix', 'me', 200), P: party(480, 240, 'CreditRisk+', 'PD and the standard deviation of PD', 'me', 200),
        V: party(770, 150, 'Vasicek, Basel II IRB', 'one-factor, diversified', 'ccp', 220) },
      edges: [{ from: 'S', to: 'M', color: 'c1' }, { from: 'S', to: 'C', color: 'c1' }, { from: 'A', to: 'P', color: 'c2' }, { from: 'C', to: 'V', color: 'c5', dash: '5 4' }, { from: 'P', to: 'V', color: 'c5', dash: '5 4' }],
      caption: 'The classification of the lecture. In structural models the cause of default is modelled (Merton: the assets fall below the debt), and CreditMetrics estimates the whole rating change. In actuarial models the cause of default is not observable, as with a loss event; CreditRisk+ calculates by recursive summation of elementary distributions, and besides the PDs it also needs the standard deviation of the PD. The combination of the two is the Vasicek model, which with simple normality assumptions gives the Basel II IRB formula for a diversified portfolio.' },
    bond: { type: 'cf', n: 5, w: 760, rowH: 120, left: 200, right: 50, rows: [
      { name: 'BBB bond', sub: '5 years, 6% coupon, face value 100', flows: [1, 2, 3, 4].map(t => ({ t, v: 12, text: '+6', color: 'c1' })).concat([{ t: 5, v: 60, text: '+106', color: 'c1' }]) },
      { name: 'Value in 1 year', sub: 'coupon + present value of the rest', flows: [{ t: 1, v: 60, text: '6 + PV(with the curve of the year-end rating)', color: 'c3' }] }],
      ticks: ['today', '1 year (VaR horizon)', '2', '3', '4', '5'],
      caption: 'The example bond of CreditMetrics: a 5-year senior unsecured bond with an annual coupon of 6%, rated BBB. The risk horizon is 1 year: we then receive the first coupon, and discount the remaining four cash flows with the forward yield curve belonging to the year-end rating. If the issuer defaults by then, the bond is worth the recovery (for senior unsecured on average 51.13% of face value).' },
    cm: { w: 900, h: 300, aria: 'The steps of CreditMetrics',
      nodes: { E: party(110, 60, 'Exposures', 'bonds, loans, derivatives', 'mkt', 200), R: party(110, 150, 'Transition matrix', 'one-year rating change', 'mkt', 200), S: party(110, 240, 'Yield curves', 'forward spread per rating', 'mkt', 200),
        K: party(420, 60, 'Correlation', 'from share returns, Gaussian copula', 'bank', 230), V: party(420, 195, 'Revaluation', 'for every possible year-end rating', 'bank', 230),
        D: party(740, 130, 'Distribution of the portfolio value', 'Monte Carlo simulation', 'me', 230), Q: party(740, 245, 'Credit VaR', 'percentile: expected − quantile', 'ccp', 200) },
      edges: [{ from: 'E', to: 'V', color: 'c1' }, { from: 'R', to: 'V', color: 'c1' }, { from: 'S', to: 'V', color: 'c1' }, { from: 'E', to: 'K', color: 'c1' }, { from: 'K', to: 'D', color: 'c5' }, { from: 'V', to: 'D', color: 'c3' }, { from: 'D', to: 'Q', color: 'c2' }],
      caption: 'The building blocks of CreditMetrics (J.P. Morgan, 1997). For every counterparty: with what probability it will be in which rating in one year (transition matrix), and what the exposure will then be worth (revaluation with the forward curve of the rating, the recovery at default). We link the rating changes of the counterparties through the correlation of their share returns; the VaR comes from the distribution of the simulated portfolio values.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 11</p>
  <h1>Credit VaR: rating matrices, CreditMetrics, CreditRisk+ and Basel II</h1>
  <p class="hero-lead">How much can a bank lose on its credit portfolio in a bad year? Credit VaR gives the answer. This topic presents the transition matrix and the multi-year transition probabilities that can be calculated from it, the CreditMetrics method (which also measures the loss of value due to a downgrade), the CreditRisk+ model with its insurance logic, the treatment of the correlation between defaults, and how the Vasicek model became the Basel II capital requirement for credit risk.</p>
  <div class="hero-formula">$$P^{(n)} = P^n, \qquad \htmlClass{c-beta}{\text{VaR}_{q}} = E[V_1] - V_1^{(1 - q)}, \qquad \htmlClass{c-prem}{\text{WCDR}} = N\Big(\frac{N^{-1}(\text{PD}) + \sqrt{\rho}\,N^{-1}(q)}{\sqrt{1 - \rho}}\Big)$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>credit VaR from the distribution of the portfolio value</span><span><i class="c-prem-bg"></i>worst case default rate</span></div>
  </div>
  <ol class="story">
    <li><a href="#t11-matrix"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".35"><rect x="10" y="8" width="22" height="14"/><rect x="36" y="26" width="22" height="14"/><rect x="62" y="44" width="22" height="14"/></g><g fill="var(--hero-accent)"><rect x="10" y="8" width="22" height="14"/><rect x="36" y="26" width="22" height="14"/><rect x="62" y="44" width="22" height="14"/></g></svg><b>1. Transition matrix</b><span>rating change</span></a></li>
    <li><a href="#t11-cm"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 56 V48 M30 56 V50 M46 56 V40 M62 56 V8 M78 56 V44 M94 56 V52" stroke="currentColor" stroke-width="4"/><path d="M14 56 V48" stroke="var(--hero-accent)" stroke-width="4"/></svg><b>2. CreditMetrics</b><span>revaluation, VaR</span></a></li>
    <li><a href="#t11-crp"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 20 10, 36 10, 50 40 C 62 56, 90 54, 112 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. CreditRisk+</b><span>number of defaults</span></a></li>
    <li><a href="#t11-bazel"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="20" y="10" width="80" height="44" rx="6" stroke="currentColor" stroke-width="2" fill="none"/><text x="60" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="var(--hero-accent)">99.9%</text></svg><b>4. Basel II</b><span>capital requirement</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t11-hatter">Theory</a><a href="#t11-matrix">Transition matrix</a><a href="#t11-cm">CreditMetrics</a><a href="#t11-kopula">Correlation</a><a href="#t11-port">Portfolio VaR</a> <a href="#t11-crp">CreditRisk+</a><a href="#t11-vasicek">Vasicek</a><a href="#t11-felar">Spread risk</a><a href="#t11-bazel">Basel II capital</a><a href="#t11-osszevet">Comparison</a><a href="#t11-folyamat">Process</a><a href="#t11-hibak">Mistakes</a><a href="#t11-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t11-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Credit VaR</b><i>credit value at risk</i><p>Analogous to market VaR (lecture): the credit loss that we do not exceed over a given horizon (typically 1 year) with a given probability (for example 99.9%). Some models count only the loss from default, others also the loss from downgrades and spread changes.</p></div>
  <div><b>Rating and rating category</b><i>classification of creditworthiness</i><p>A letter classification of creditworthiness (S&P: AAA, AA, A, BBB, BB, B, CCC/C; Moody's: Aaa, Aa, A, Baa, Ba, B, Caa, Ca-C). Down to BBB/Baa it is investment grade, below that speculative grade. Banks also use their own internal ratings.</p></div>
  <div><b>Transition matrix</b><i>migration matrix</i><p>A table whose $i$-th row shows with what probability a company rated $i$ will be in each category (and in default) in one year. Each row adds up to 100%. Default is an “absorbing” state: there is no way back from it.</p></div>
  <div><b>Markov property</b><i>no memory</i><p>The future rating change depends only on the present rating, not on past ones. The multi-year matrix is then a power of the one-year one. In reality this is not completely true: recently downgraded companies have a greater chance of being downgraded again (“rating momentum”).</p></div>
  <div><b>Forward yield curve</b><i>forward curve</i><p>The future zero-coupon yields (here: starting in one year) that can be fixed today. CreditMetrics uses one forward curve per rating: with these it revalues the bond according to its year-end rating.</p></div>
  <div><b>Recovery at default</b><i>value after default</i><p>The value of the defaulted bond as a proportion of face value. For a senior unsecured bond CreditMetrics uses 51.13% on average, with a standard deviation of 25.45% (Topic 9: it varies with the ranking).</p></div>
  <div><b>Default correlation</b><i>joint defaults</i><p>Defaults are not independent: in a bad economic year many companies default at the same time. According to Hull this is a key element of every credit VaR model; if the correlation rises (it typically does under stress), the risk of the portfolio rises.</p></div>
  <div><b>Gaussian copula</b><i>linking distributions</i><p>A method of linking arbitrary individual distributions (here: rating changes) through normally distributed, correlated “latent” variables. Both CreditMetrics and the Vasicek model use it.</p></div>
  <div><b>Poisson and negative binomial distribution</b><i>number of defaults</i><p>The number of many independent events with small probabilities follows a Poisson distribution. If the default rate itself fluctuates (according to a gamma distribution), the number of defaults is negative binomial, with a fatter tail: this is what CreditRisk+ uses.</p></div>
  <div><b>Regulatory and economic capital</b><i>regulatory vs economic capital</i><p>Regulatory capital is the legal minimum (Basel II: Vasicek formula, 99.9%, 1 year). Economic capital is the bank's own estimate of its risks (often with a CreditMetrics-type model), which it also uses to measure the performance of business lines (RAROC).</p></div>
</div>

<h3>A little history</h3>
<p>J.P. Morgan made the VaR of market risk widely known in 1994 (RiskMetrics). For credit risk the task is harder: the horizon is longer (1 year, not 1 day), the loss distribution is strongly skewed, and historical simulation does not work, because companies still alive today did not default in the past. In 1997 three approaches appeared almost at the same time. J.P. Morgan's <b>CreditMetrics</b> (technical document, April 1997) is based on the rating transition matrix and the revaluation of bonds; <b>CreditRisk+</b> of Credit Suisse Financial Products (October 1997) counts only defaults, with the tools of actuarial mathematics; and KMV started from the Merton model (Topic 10). Oldřich Vasicek had already derived the distribution of the default rate of a large loan portfolio in 1987, in an internal KMV paper; Michael Gordy (2003) showed that in a one-factor, granular portfolio the capital of the loans can be added up. The internal ratings-based (IRB) capital formula of Basel II (2004) is based on this (Topic 8).</p>
<div class="deal" data-deal="mod"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A loss is not only a default</strong><p>If a BBB bond is downgraded to BB, a higher yield is required of it, so its price falls: at market value this is a loss too. CreditMetrics measures this as well, default-based models do not.</p></div>
  <div class="tile t2"><strong>The correlation creates the tail</strong><p>With independent defaults the distribution of the loss is almost symmetric, and the risk of a large portfolio is small. Because of the common factor (the economy) the bad years are very bad: the tail is fat, the VaR is large.</p></div>
  <div class="tile t3"><strong>The Basel II formula is a VaR</strong><p>The IRB capital requirement is the 99.9% one-year loss quantile of the Vasicek model minus the expected loss, added up loan by loan.</p></div>
</div>

<details class="derive"><summary>Derivation: multi-year transition matrix, CreditMetrics thresholds and the negative binomial distribution</summary>
<p><b>1. Multi-year matrix.</b> Let $p_{ij}$ be the probability that a company rated $i$ is rated $j$ in one year. If the rating change is a Markov process (the years are independent, and only the present rating matters), then in two years we can get from $i$ to $j$ through the possible intermediate ratings:</p>
$$p^{(2)}_{ij} = \sum_k p_{ik}\,p_{kj} \quad\Rightarrow\quad P^{(2)} = P\cdot P = P^2, \qquad P^{(n)} = P^n$$
<p>The $n$-year cumulative probability of default is the last column of $P^n$. For a shorter period we have to take a root of the matrix (half a year: $P^{1/2}$, one month: $P^{1/12}$); this can be calculated with an eigenvalue decomposition (Hull, Appendix J).</p>
<p><b>2. Thresholds for the ratings.</b> CreditMetrics assigns to every company a standard normal “latent” variable ($x$), which corresponds to the asset return of the company. We map the probabilities of the row to intervals of the normal distribution, from the best rating to default:</p>
$$x &lt; N^{-1}(p_{\text{AAA}}) \Rightarrow \text{AAA}; \quad N^{-1}(p_{\text{AAA}}) &lt; x &lt; N^{-1}(p_{\text{AAA}} + p_{\text{AA}}) \Rightarrow \text{AA}; \;\dots;\; x > N^{-1}(1 - p_{\text{D}}) \Rightarrow \text{default}$$
<p>For a single company this gives back exactly the row of the matrix. The $x$ variables of two companies are correlated (with the correlation of their share returns), and this is what makes their rating changes related.</p>
<p><b>3. The number of defaults (CreditRisk+).</b> With $n$ independent loans, each with a default probability of $q$, the number of defaults is binomial, and for small $q$ and large $n$ it is Poisson with expected value $\mu = qn$: $P(m) = e^{-\mu}\mu^m/m!$. If $\mu$ itself is random with a gamma distribution (shape $\alpha$, scale $\beta$), then weighting the Poisson probabilities with the gamma density and integrating gives a negative binomial distribution:</p>
$$P(m) = \frac{\Gamma(m + \alpha)}{\Gamma(m + 1)\,\Gamma(\alpha)}\,p^m(1 - p)^\alpha, \qquad \alpha = \frac{\mu^2}{\sigma^2}, \quad p = \frac{\sigma^2}{\mu + \sigma^2}$$
<p>where $\mu$ and $\sigma$ are the expected value and the standard deviation of the expected number of defaults. For $\sigma \to 0$ we get back the Poisson distribution.</p>
<p><b>4. Vasicek.</b> If the latent variable of the companies is $x_i = \sqrt{\rho}\,Z + \sqrt{1 - \rho}\,\varepsilon_i$ (one common factor), then for a given $Z$ the default rate is $N\big((N^{-1}(\text{PD}) - \sqrt{\rho}Z)/\sqrt{1 - \rho}\big)$, and substituting the bad quantile of $Z$ gives the WCDR (Topic 8).</p>
</details>

<h3>The assumptions of credit VaR models, and why they are needed</h3>
<div class="assume">
<p><b>1. The rating change is a Markov process, and the transition matrix is constant over time.</b> This makes the multi-year matrix a power of the one-year one, and this allows the use of a single matrix averaged over a long period. In reality there is rating momentum, and the matrix changes with the economic cycle (more downgrades in a crisis); the matrix raised to a power therefore underestimates the risk of large downgrades for companies with good ratings (note to Hull's Table 19.2).</p>
<p><b>2. Companies with the same rating are homogeneous.</b> Every BBB company has the same transition probabilities and the same spread. This makes it possible to calculate from the rows of the table; the price is that company-specific information is lost (this is exactly what KMV criticises, Topic 10).</p>
<p><b>3. For the revaluation, today's forward yield curves give the year-end spreads per rating.</b> So in one year only the rating changes, the level of spreads does not. According to Hull this is a simple assumption; in the extension a spread index is random too, and every spread depends on it.</p>
<p><b>4. The correlation of the rating changes equals the correlation of the share returns, and we link them with a Gaussian copula.</b> This makes the correlation observable (the correlation between defaults can hardly be measured directly, because there are few defaults). The Gaussian copula has small tail dependence, so it may underestimate joint extreme events.</p>
<p><b>5. The recovery is random but independent of the rating changes.</b> The recovery is often sampled from an empirical distribution (for example a beta distribution). In reality it is lower in bad years (Topic 9), which makes the tail even fatter.</p>
<p><b>6. Vasicek / Basel: one common factor and an infinitely granular portfolio.</b> This makes it possible to calculate capital loan by loan and to add it up. In a concentrated portfolio (a few large debtors) the true risk is larger (Topic 8).</p>
</div>
</section>

<section class="sec" id="t11-matrix">
<h2><span class="num">1</span>Transition matrix and transition probabilities</h2>
<p>In the one-year Moody's matrix of the lecture (1970–2013), for example, a company rated Baa stays Baa with a probability of 90.27%, is upgraded to A with 4.20%, downgraded to Ba with 4.17%, and defaults with 0.18%. According to Hull, if the rating change in one year is independent of that in another, a transition matrix can be calculated from the matrix for any period: for two years we multiply the matrix by itself, for five years we take its fifth power. This is how Hull's Table 19.2 obtains the five-year S&P matrix.</p>
<div class="viz" id="viz-mat"></div>
<p>Hull's observation: if we compare the five-year matrix calculated in this way with the five-year transitions actually observed, companies with good ratings default or suffer large downgrades more often in reality than the Markov assumption would say. This is the consequence of rating momentum: a company that has been downgraded once has a greater chance of being downgraded again.</p>
</section>

<section class="sec" id="t11-cm">
<h2><span class="num">2</span>The CreditMetrics methodology for one bond</h2>
<p>CreditMetrics is the best known model of the rating-based approach. For a single bond it gives the distribution of the value in one year in three steps: (1) the probabilities of the possible year-end ratings from the row of the transition matrix; (2) for every rating the year-end value of the bond, discounted with the forward yield curve of the rating (the recovery at default); (3) from the two the whole distribution, and from this the VaR.</p>
<div class="deal" data-deal="bond"></div>
<table class="t"><tr><th>Year-end rating</th><th>1 year</th><th>2 years</th><th>3 years</th><th>4 years</th><th>The value of the bond in 1 year</th></tr>
<tr><td>AAA</td><td>3.60%</td><td>4.17%</td><td>4.73%</td><td>5.12%</td><td>109.37</td></tr><tr><td>AA</td><td>3.65%</td><td>4.22%</td><td>4.78%</td><td>5.17%</td><td>109.19</td></tr>
<tr><td>A</td><td>3.72%</td><td>4.32%</td><td>4.93%</td><td>5.32%</td><td>108.66</td></tr><tr><td>BBB</td><td>4.10%</td><td>4.67%</td><td>5.25%</td><td>5.63%</td><td>107.55</td></tr>
<tr><td>BB</td><td>5.55%</td><td>6.02%</td><td>6.78%</td><td>7.27%</td><td>102.02</td></tr><tr><td>B</td><td>6.05%</td><td>7.02%</td><td>8.03%</td><td>8.52%</td><td>98.10</td></tr>
<tr><td>CCC</td><td>15.05%</td><td>15.02%</td><td>14.03%</td><td>13.52%</td><td>83.64</td></tr><tr><td>Default</td><td colspan="4">recovery (senior unsecured, average)</td><td>51.13</td></tr></table>
<p>The example of the lecture from this: $\text{VaR}(99.82\%) = 107.55 - 51.13 = 56.42$ dollars. According to the explanation in the notes, the 99.82% level is not only a “convenient” choice: for a bank rated BBB this would be the level “appropriate” to its rating, because the annual chance of a loss larger than the VaR (default) is $100\% - 99.82\% = 0.18\%$, exactly the one-year PD of the BBB category. In the chart below you can choose another initial rating and confidence level; the year-end values of the bond depend on the year-end rating, the initial rating changes only the probabilities.</p>
<div class="viz" id="viz-cm"></div>
</section>

<section class="sec" id="t11-kopula">
<h2><span class="num">3</span>Correlation: the copula model of CreditMetrics</h2>
<p>In a portfolio the rating changes of the counterparties are related. Hull's description: in every simulation step we sample two (or more) standard normal variables whose correlation is the correlation of the companies' share returns (for example 0.2). The value of $x_A$ of a company rated A decides its new rating according to the thresholds of its row: from Hull's Table 19.1, AAA if $x_A &lt; -3.3416$, AA between $-3.3416$ and $-2.1201$, it stays A between $-2.1201$ and $1.5813$, … and default if $x_A > 3.2905$. For the company rated B the default threshold is $N^{-1}(0.9619) = 1.7744$.</p>
<div class="viz" id="viz-cop"></div>
</section>

<section class="sec" id="t11-port">
<h2><span class="num">4</span>Portfolio credit VaR with Monte Carlo simulation</h2>
<p>Now we put several identical bonds into the portfolio (the bond of the CreditMetrics example, from different issuers) and correlate their rating changes with a one-factor model: $x_i = \sqrt{\rho}\,Z + \sqrt{1 - \rho}\,\varepsilon_i$. Notice the two effects: <b>diversification</b> (more bonds) reduces the VaR per bond, but only as far as the <b>correlation</b> allows; with a large $\rho$ even many bonds do not help, because they deteriorate together.</p>
<div class="viz" id="viz-port"></div>
</section>

<section class="sec" id="t11-crp">
<h2><span class="num">5</span>CreditRisk+: the insurance approach</h2>
<p>According to Hull, CreditRisk+ (Credit Suisse, 1997) uses analytic approximations well established in the insurance industry, and counts only the loss from default (an actuarial, “default mode” model, Topic 9). According to the lecture, besides the PDs it also needs the standard deviation of the PD. The logic: if the default rate is known and defaults are independent, the number of defaults follows a Poisson distribution; if the default rate is uncertain (it changes from year to year), the number of defaults is negative binomial. The uncertainty of the default rate creates the correlation between defaults: every company has the same (high or low) default rate in that year.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Poisson (known default rate)</span>$$P(m) = \frac{e^{-\mu}\mu^m}{m!}$$<p>$\mu = qn$ is the expected number of defaults. In Hull's Table 19.4, for $\mu = 4$ the 99.9% percentile is 11 defaults.</p></div>
  <div class="fcard"><span class="flabel">Negative binomial (uncertain rate)</span>$$P(m) = \frac{\Gamma(m + \alpha)}{\Gamma(m + 1)\Gamma(\alpha)}p^m(1 - p)^\alpha$$<p>$\alpha = \mu^2/\sigma^2$, $p = \sigma^2/(\mu + \sigma^2)$. With $\sigma = 10$ the 99.9% percentile is 98 defaults: the tail is enormous.</p></div>
  <div class="fcard"><span class="flabel">Loss</span>$$L = \sum_{\text{defaults}} (1 - R)\,\text{EAD}$$<p>According to the lecture, the exposures, reduced by the recovery, are sorted into exposure bands (with an average exposure in each), and the loss distribution is calculated recursively from the closed form of the probability generating function.</p></div>
</div>
<div class="viz" id="viz-crp"></div>
<p>Hull's Monte Carlo version: (1) we sample an overall default rate (for example from the historical years), (2) with a regression we determine from this the default rate of each category of debtors, (3) we sample the number of defaults per category, (4) a loss rate for every default, (5) we add up the loss, (6) we repeat this many times, (7) we read the VaR off the loss distribution.</p>
</section>

<section class="sec" id="t11-vasicek">
<h2><span class="num">6</span>The Vasicek model: a closed formula for credit VaR</h2>
<p>According to Hull, the Gaussian copula model of Vasicek gives the high percentiles of the distribution of the default rate of a loan portfolio. The $X$-th percentile over a period $T$ (worst case default rate):</p>
$$\text{WCDR}(T, X) = N\Big(\frac{N^{-1}(\text{PD}) + \sqrt{\rho}\,N^{-1}(X)}{\sqrt{1 - \rho}}\Big), \qquad \text{VaR} \approx \sum_i \text{WCDR}_i\cdot\text{EAD}_i\cdot\text{LGD}_i$$
<p>The summation is the result of Gordy (2003): in a one-factor world, if every loan is a small part of the portfolio, the percentile is approximately the sum of the percentiles of the loans. According to Hull, $\rho$ is approximately the correlation of the asset returns, and so of the share returns, of two companies; for unlisted companies it is the average correlation of similar listed companies. The chart below calculates Hull's Problem 19.10 (10 million dollars of small exposures, PD 1%, recovery 40%, $\rho = 0.2$, 99.5%).</p>
<div class="viz" id="viz-vas"></div>
</section>

<section class="sec" id="t11-felar">
<h2><span class="num">7</span>Credit spread risk in the trading book</h2>
<p>In the trading book the value of credit-sensitive products depends on spreads, so a VaR with a short horizon (for example 10 days) is needed there. Hull mentions two possibilities: <b>historical simulation</b> of spread changes (problem: companies alive today did not default in the past, so default is left out; nor are spreads updated daily for every company), or <b>a version of CreditMetrics</b> with a 10-day transition matrix and random spreads per rating.</p>
<p>Hull's Example 19.1: a 2-year zero-coupon bond of 1000 dollars, risk-free yield 3%, spread 200 bp, price $1000/1.05^2 = 907.03$. In the next month it improves to BBB with a probability of 0.6%, stays BB with 98.5%, deteriorates to B with 0.8%, and defaults with 0.1% (it is then worth 400). Three equally likely spreads belong to every rating.</p>
<table class="t"><tr><th>Rating</th><th>Spread (bp)</th><th>Probability</th><th>Bond value</th><th>Loss</th></tr>
<tr><td>Default</td><td></td><td>0.100%</td><td>400.00</td><td>507.03</td></tr><tr><td>B</td><td>500</td><td>0.267%</td><td>862.85</td><td>44.17</td></tr>
<tr><td>B</td><td>450</td><td>0.267%</td><td>870.56</td><td>36.47</td></tr><tr><td>B</td><td>400</td><td>0.267%</td><td>878.38</td><td>28.65</td></tr>
<tr><td>BB</td><td>240</td><td>32.833%</td><td>904.11</td><td>2.92</td></tr><tr><td>BB</td><td>200</td><td>32.833%</td><td>910.72</td><td>−3.70</td></tr>
<tr><td>BB</td><td>160</td><td>32.833%</td><td>917.41</td><td>−10.38</td></tr><tr><td>BBB</td><td>120</td><td>0.200%</td><td>924.17</td><td>−17.14</td></tr>
<tr><td>BBB</td><td>100</td><td>0.200%</td><td>927.58</td><td>−20.55</td></tr><tr><td>BBB</td><td>80</td><td>0.200%</td><td>931.01</td><td>−23.98</td></tr></table>
<p>Sorting the losses by size: at confidence levels above 99.9% the VaR is 507.03 (default), between 99.633% and 99.9% it is 44.17, and at 99% only 2.92 dollars. Credit VaR is thus very sensitive to the confidence level, because the distribution consists of a few rare, large losses.</p>
<p><b>Constant level of risk.</b> According to Hull, banks sometimes assume that the portfolio is rebalanced regularly (for example, they sell the downgraded BBB bonds every month and buy new BBB ones). The monthly matrix is then applied 12 times starting from the BBB row: the probability of default is smaller (0.12% instead of 0.17% a year), while that of a smaller downgrade is larger (4.4% instead of 3.78%). VaR and ES are therefore usually smaller.</p>
</section>

<section class="sec" id="t11-bazel">
<h2><span class="num">8</span>The methods of the capital requirement for credit risk in Basel II</h2>
<p>Basel II (Topic 8 in detail) allows three methods for credit risk. The capital function of the internal ratings-based approaches is exactly the Vasicek credit VaR: one-year horizon, 99.9% confidence, a single common factor, an infinitely granular portfolio, and the expected loss deducted (it is covered by provisions).</p>
<table class="t"><tr><th>Method</th><th>Source of the risk weight</th><th>The bank's own estimate</th><th>Relationship with the credit VaR models</th></tr>
<tr><td>Standardised</td><td>external rating → regulatory weight (0–150%)</td><td>none</td><td>rating-based, but not a model: the weights are fixed</td></tr>
<tr><td>Foundation IRB (F-IRB)</td><td>capital function</td><td>PD</td><td>Vasicek VaR at 99.9%, supervisory LGD (45%), EAD and M (2.5 years)</td></tr>
<tr><td>Fejlett IRB (A-IRB)</td><td>capital function</td><td>PD, LGD, EAD, M</td><td>Vasicek VaR; the maturity adjustment stands in for downgrade (CreditMetrics-type) risk</td></tr></table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">IRB capital requirement</span>$$K = \text{LGD}\cdot\big[\text{WCDR}(1\text{ years}, 99.9\%) - \text{PD}\big]\cdot\text{MA}$$<p>The Vasicek formula, with the correlation from the regulator's formula (12–24% for corporates). According to Hull, the maturity adjustment handles the fact that a loan longer than one year can deteriorate without default.</p></div>
  <div class="fcard"><span class="flabel">RWA and capital</span>$$\text{RWA} = 12.5\cdot K\cdot\text{EAD}, \qquad \text{equity} = 8\%\cdot\text{RWA}$$<p>Because of the multiplier $12.5 = 1/8\%$, the minimum capital is exactly $K\cdot\text{EAD}$, that is, the unexpected loss.</p></div>
  <div class="fcard"><span class="flabel">Why not CreditMetrics?</span>$$\text{portfolio invariance}$$<p>The regulator wanted a formula in which the capital of a loan depends only on its own parameters (it can be added up and checked). The full portfolio model of CreditMetrics is left for economic capital (Pillar 2, ICAAP).</p></div>
</div>
</section>

<section class="sec" id="t11-osszevet">
<h2><span class="num">9</span>Comparing the three models</h2>
<p>Hull's Question 19.1: how do the Vasicek model, CreditRisk+ and CreditMetrics differ in (a) when they recognise a credit loss, and (b) how they model default correlation?</p>
<table class="t"><tr><th></th><th>Vasicek (Basel IRB)</th><th>CreditRisk+</th><th>CreditMetrics</th></tr>
<tr><td>When is there a loss?</td><td>at default (the maturity adjustment stands in for downgrades)</td><td>only at default</td><td>at default and at a downgrade (at market value)</td></tr>
<tr><td>Correlation</td><td>one-factor Gaussian copula, $\rho$</td><td>the common, random default rate (the standard deviation of the PD)</td><td>Gaussian copula for the rating changes, from share correlations</td></tr>
<tr><td>Calculation</td><td>closed formula</td><td>analytic (recursive) or Monte Carlo</td><td>Monte Carlo simulation</td></tr>
<tr><td>Data needed</td><td>PD, LGD, EAD, $\rho$</td><td>PD and its standard deviation, exposure bands</td><td>transition matrix, forward curves per rating, recovery, correlations</td></tr>
<tr><td>Approach</td><td>combined</td><td>actuarial</td><td>structural, mark-to-market</td></tr></table>
<p>Hull's interesting remark: if CreditMetrics and CreditRisk+ were based on the same assumptions, they would give the same loss distribution in the long run, only the timing of the losses would differ. If a loan is downgraded from A to BBB in year 1 and to B in year 2, and defaults in year 3, CreditRisk+ sees a loss only in year 3, whereas CreditMetrics records a revaluation loss in all three years; in theory the total of the two is the same.</p>
</section>

<section class="sec" id="t11-folyamat">
<h2><span class="num">10</span>How does a bank calculate credit VaR?</h2>
<div class="deal" data-deal="cm"></div>
<ol class="steps">
  <li><span class="who">Risk management</span><b>Collecting exposures.</b> For each counterparty, the loans, bonds, guarantees and the expected exposure of the derivatives (EAD), the collateral and the ranking (recovery).</li>
  <li><span class="who">Risk management, rating model</span><b>Rating and transition matrix.</b> The internal (or external) rating of every counterparty; a one-year transition matrix estimated from the bank's own historical data or from the table of the rating agencies.</li>
  <li><span class="who">Market data</span><b>Spread curves.</b> Today's yield curves per rating, and from these the forward curves one year ahead for the revaluation.</li>
  <li><span class="who">Risk management</span><b>Correlation.</b> The correlation of the rating changes from the counterparties' share returns (or from industry and country factors).</li>
  <li><span class="who">Model</span><b>Simulation.</b> Many thousands of scenarios: the new rating of every counterparty, sampling the recovery at default, revaluing the portfolio. The expected value, the VaR and the ES from the distribution of the simulated values.</li>
  <li><span class="who">Management, supervisor</span><b>Use.</b> Economic capital (ICAAP, Pillar 2), RAROC and limits for the business lines, identifying concentrations. Independently of this, the Basel formula gives the regulatory minimum (Pillar 1).</li>
</ol>
</section>

<section class="sec" id="t11-hibak">
<h2><span class="num">11</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The five-year transition matrix is five times the one-year one.</b><p class="ok">✓ It is the fifth power ($P^5$, by matrix multiplication), under the Markov assumption.</p></div>
  <div class="bad"><b>✗ CreditMetrics measures only the loss from default.</b><p class="ok">✓ It also measures the loss of value due to a downgrade; only CreditRisk+ and the Vasicek model (without the maturity adjustment) measure default alone.</p></div>
  <div class="bad"><b>✗ Credit VaR can be calculated with the normal distribution (2.33σ).</b><p class="ok">✓ The distribution of credit losses is strongly skewed: in the CreditMetrics example the VaR from the 99% percentile is 8.99, the normal approximation only 6.97.</p></div>
  <div class="bad"><b>✗ Diversification reduces credit risk without limit.</b><p class="ok">✓ Only the idiosyncratic part; the risk due to the common factor (correlation) remains even in an infinitely large portfolio: this is what the Vasicek WCDR measures.</p></div>
  <div class="bad"><b>✗ In CreditRisk+ defaults are independent, so there is no correlation.</b><p class="ok">✓ The common, random default rate (the standard deviation of the PD) creates the correlation: this is what makes the tail of the negative binomial fat.</p></div>
  <div class="bad"><b>✗ Credit VaR needs a risk-neutral PD.</b><p class="ok">✓ VaR is scenario analysis: the scenarios need a real-world PD; the valuation of the portfolio at the horizon, however, needs a risk-neutral one (beginning of Hull's Chapter 19).</p></div>
</div>
</section>

<section class="sec" id="t11-quiz">
<h2><span class="num">12</span>Practice questions</h2>
<div class="quiz">
<details><summary>In the CreditMetrics example the value of the BBB bond is 107.55, 51.13 at default, and the one-year PD of BBB is 0.18%. What is the 99.82% VaR, and why exactly this level?</summary>
<div class="ans">$107.55 - 51.13 = 56.42$. The 0.18% tail is exactly the probability of default; a bank rated BBB would hold the level of safety appropriate to its rating (with an annual chance of default of 0.18%).</div></details>
<details><summary>Based on Hull's Table 19.1, what is the probability that an AAA company is AAA again in two years? (It is enough to calculate the AAA → AAA → AAA and AAA → AA → AAA paths.)</summary>
<div class="ans">$0.8985^2 + 0.0935\cdot 0.0050 + 0.0055\cdot 0.0003 \approx 0.8073 + 0.0005 = 80.78\%$ (the other paths are negligible).</div></details>
<details><summary>A bank has 100 one-year loans, each with a default probability of 1%. What is the probability of 6 or more defaults if they are independent (with the Poisson approximation)?</summary>
<div class="ans">$\mu = 1$, $P(m \ge 6) = 1 - e^{-1}(1 + 1 + \tfrac{1}{2} + \tfrac{1}{6} + \tfrac{1}{24} + \tfrac{1}{120}) \approx 0.06\%$. (With the binomial it is about 0.05%.)</div></details>
<details><summary>Hull 19.10: 10 million dollars of small exposures, PD 1%, recovery 40%, ρ = 0.2. What is the 99.5% one-year credit VaR with the Vasicek model?</summary>
<div class="ans">$\text{WCDR} = N\big((N^{-1}(0.01) + \sqrt{0.2}\,N^{-1}(0.995))/\sqrt{0.8}\big) = N((-2.326 + 0.447\cdot 2.576)/0.894) = N(-1.313) = 9.46\%$. $\text{VaR} = 10\cdot 0.6\cdot 0.0946 \approx 0.57$ million dollars (without the expected loss of 0.06 million, the unexpected part is about 0.51 million).</div></details>
<details><summary>Hull's Question 19.1: how do the three models differ in recognising the loss and in correlation?</summary>
<div class="ans">Vasicek: at default, one-factor Gaussian copula. CreditRisk+: only at default, the common, uncertain default rate gives the correlation. CreditMetrics: default and downgrade (market value), Gaussian copula for the rating changes with the correlation of shares.</div></details>
<details><summary>What does rating momentum mean, and which assumption does it violate?</summary>
<div class="ans">A recently downgraded company has a greater chance of being downgraded again. It violates the Markov assumption (the past change matters too), so the matrix raised to a power underestimates the chance of large downgrades and defaults.</div></details>
<details><summary>Why does Basel II use the Vasicek model and not CreditMetrics?</summary>
<div class="ans">Because in the one-factor, granular Vasicek model the capital of the loans can be added up (it is portfolio invariant), and it can be calculated and checked with a closed formula from few parameters (PD, LGD, EAD, M). The full portfolio model is suited to economic capital (Pillar 2).</div></details>
</div>
</section>
`;

  // ---------- 1. Átmenetmátrix ----------
  function vizMat(root) {
    const f = frame(root, 'The transition matrix and its powers', 'The table is the n-year transition matrix (the n-th power of the one-year one), in per cent; a darker cell means a larger probability. Below it, the cumulative probability of default of the selected rating: from the matrix (Markov) and from the actual cohort statistics.');
    let src = 0, ri = 3;
    modeButtons(f, MAT.map(m => m.nm), i => { src = i; upd(); }, 0);
    modeButtons(f, ['Aaa / AAA', 'Aa / AA', 'A', 'Baa / BBB', 'Ba / BB', 'B', 'Caa / CCC'], i => { ri = i; upd(); }, 3);
    const yn = slider(f.ctr, { label: 'Number of years (n)', min: 1, max: 10, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const M = MAT[src], n = yn.value, P = mpow(M.P, n), k = M.st.length, D = k - 1, cr = M.cum, nm = M.st[ri];
      const cell = (v, i, j) => `<td style="background:color-mix(in srgb, var(--series-1) ${Math.round(Math.min(1, Math.sqrt(v)) * 75)}%, transparent)${i === ri ? ';outline:1px solid var(--neon-amber)' : ''}">${v < 0.00005 ? '0' : (v * 100).toFixed(2).replace('.', '.')}</td>`;
      const tbl = `<div class="scgw"><table class="t mat"><tr><th>${n} years</th>${M.st.map(s => `<th>${s}</th>`).join('')}</tr>${P.slice(0, D).map((r, i) => `<tr><th>${M.st[i]}</th>${r.map((v, j) => cell(v, i, j)).join('')}</tr>`).join('')}</table></div>`;
      const mk = []; let Q = M.P; for (let t = 1; t <= 10; t++) { if (t > 1) Q = mmul(Q, M.P); mk.push([t, Q[ri][D] * 100]); }
      const hist = cr.yrs.filter(t => t <= 10).map((t, i) => [t, cr.q[ri][i]]), ym = Math.max(...mk.map(p => p[1]), ...hist.map(p => p[1]), 0.05) * 1.15;
      f.plot.innerHTML = tbl + '<div class="matchart"></div>';
      draw(f.plot.querySelector('.matchart'), {
        width: 760, height: 280, autoFit: false, x: { domain: [0, 10.3], label: 'Year', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, ym], label: 'Cumulative PD (%)', format: v => n2(v) },
        legend: [{ label: `From the matrix (Pⁿ), ${nm}`, color: C1 }, { label: 'Actual cohort statistics', color: C4, point: true }],
        series: [{ type: 'line', data: [[0, 0]].concat(mk), color: C1, width: 2.4, name: 'From the matrix' }, { type: 'points', data: mk, color: C1, r: 3.5, name: 'From the matrix' }, { type: 'points', data: hist, color: C4, r: 5.5, name: 'Actual' },
          { type: 'vline', value: n, color: MUTED, dash: '3 4' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>year ${n0(p[0])}: ${n3(p[1])}%`,
      });
      const row = M.P[ri], P2 = mmul(M.P, M.P), j = ri;
      const terms = row.map((v, k2) => [v, M.P[k2][D]]).filter(t => t[0] > 0 && t[1] > 0).sort((a, b) => b[0] * b[1] - a[0] * a[1]).slice(0, 3);
      f.out.innerHTML = `<span>${nm} → ${nm} in ${n} years: <b>${p2(P[ri][ri])}</b></span><span>${nm} → default in ${n} years: <b>${p3(P[ri][D])}</b></span><span>Actual ${cr.yrs.includes(n) ? n + ' -year: ' + n3(cr.q[ri][cr.yrs.indexOf(n)]) + '%' : '(no data for this year)'}</span>`;
      explain(f.calc, null, [
        [`<b>One-year matrix</b>: the ${n === 1 ? 'displayed' : 'one-year'} row for ${nm}; the row adds up to 100% (because of rounding we normalised the rows to 100%).`, String.raw`\text{${nm}} \to \text{${nm}}: ${Pc(row[j], 2)}, \qquad \text{${nm}} \to \text{default}: ${Pc(row[D], 2)}`],
        ['<b>Two years</b>: we sum over every possible intermediate rating; the largest terms of reaching default:', String.raw`p^{(2)}_{i,\text{D}} = \sum_k p_{ik}\,p_{k\text{D}} = ${terms.map(t => F(t[0], 4) + String.raw`\cdot ` + F(t[1], 4)).join(' + ')} + \ldots = ${Pc(P2[ri][D], 3)}`],
        [`<b>${n} years</b>: the matrix to the power ${n}; a company rated ${nm} has a ${p2(P[ri][ri])} chance of staying ${nm} and a ${p3(P[ri][D])} chance of defaulting.`, String.raw`P^{(${n})} = P^{${n}}`],
        [`<b>Comparison</b>: the cumulative PD for ${n} years calculated from the matrix is ${p3(P[ri][D])}${cr.yrs.includes(n) ? `, that of the actual cohort statistics ${n3(cr.q[ri][cr.yrs.indexOf(n)])}%` : ''}. The reason for the difference is the violation of the Markov assumption (rating momentum), and the fact that the two tables treat companies whose rating was withdrawn slightly differently.`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. CreditMetrics egy kötvényre ----------
  function vizCM(root) {
    const f = frame(root, 'CreditMetrics: the distribution of the bond\'s value in one year', 'Lollipop chart: the year-end value (horizontal) and its probability (vertical, on a logarithmic scale). The bond: 5 years, 6% coupon, senior unsecured.');
    let ri = 3;
    modeButtons(f, CM.st.slice(0, 7).map(s => 'Initial: ' + s), i => { ri = i; upd(); }, 3);
    const cf = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.9995, step: 0.0001, value: 0.9982, format: v => n2(v * 100) + '%' }, upd);
    function upd() {
      const p = CM.m[ri].map(x => x / 100), v = CM.v, q = cf.value, mean = p.reduce((s, x, i) => s + x * v[i], 0), sd = Math.sqrt(p.reduce((s, x, i) => s + x * (v[i] - mean) ** 2, 0));
      const ord = v.map((x, i) => i).sort((a, b) => v[a] - v[b]); let cum = 0, qi = ord[ord.length - 1];
      for (const i of ord) { cum += p[i]; if (cum >= 1 - q - 1e-9) { qi = i; break; } }
      const qv = v[qi], start = v[ri], varM = mean - qv, varS = start - qv, z = normInv(q), varN = z * sd;
      const lg = x => Math.log10(Math.max(x, 1e-6) * 100);
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [45, 113], label: 'The value of the bond in 1 year', format: n0 },
        y: { domain: [-3, 2.1], label: 'Probability (%, log)', format: v2 => (Math.abs(v2 - Math.round(v2)) < 1e-9 ? (v2 >= 0 ? n0(Math.pow(10, v2)) : Math.pow(10, v2).toFixed(-v2).replace('.', '.')) : '') },
        legend: [{ label: 'Year-end states', color: C1, point: true }, { label: 'Expected value', color: C3 }, { label: `${n2(q * 100)}% quantile`, color: C2 }],
        series: v.map((x, i) => ({ type: 'segment', from: [x, -3], to: [x, lg(p[i])], color: i === qi ? C2 : C1, width: 2 }))
          .concat([{ type: 'points', data: v.map((x, i) => [x, lg(p[i])]).filter((_, i) => p[i] > 0), color: C1, r: 6, name: 'State' }, { type: 'vline', value: mean, color: C3, dash: '6 4' }, { type: 'vline', value: qv, color: C2, dash: '4 3', width: 1.8 }]),
        labels: v.map((x, i) => (p[i] > 0 ? { x, y: lg(p[i]), text: CM.st[i], dy: -12 } : null)).filter(Boolean),
        tooltip: (pt) => `value ${n2(pt[0])}<br>probability ${n3(Math.pow(10, pt[1]))}%`,
      });
      f.out.innerHTML = `<span>Expected value: <b>${n2(mean)}</b></span><span>Standard deviation: <b>${n2(sd)}</b></span><span>Quantile: <b>${n2(qv)}</b> (${CM.st[qi]})</span><span>VaR from the expected value: <b>${n2(varM)}</b></span><span>VaR from the unchanged (${CM.st[ri]}) value: <b>${n2(varS)}</b></span><span>Normal approximation: ${n2(varN)}</span>`;
      const bv = 6 + 6 / 1.041 + 6 / Math.pow(1.0467, 2) + 6 / Math.pow(1.0525, 3) + 106 / Math.pow(1.0563, 4);
      explain(f.calc, null, [
        ['<b>Revaluation</b> in one year, for example for a BBB rating: the first coupon plus the remaining cash flows discounted with the BBB forward curve:', String.raw`V_{\text{BBB}} = 6 + \frac{6}{1.041} + \frac{6}{1.0467^2} + \frac{6}{1.0525^3} + \frac{106}{1.0563^4} = ${F(bv, 2)} \approx 107.55`],
        [`<b>Expected value</b> with the probabilities of the ${CM.st[ri]} row:`, String.raw`E[V_1] = \sum_j p_j V_j = ${p.map((x, i) => (x > 0 ? F(x, 4) + String.raw`\cdot ` + F(v[i], 2) : null)).filter(Boolean).slice(0, 4).join(' + ')} + \ldots = ${F(mean, 2)}`],
        ['<b>Standard deviation</b>:', String.raw`\sigma = \sqrt{\sum_j p_j (V_j - ${F(mean, 2)})^2} = ${F(sd, 2)}`],
        [`<b>Quantile</b>: sorting the states by value, we add up the probabilities until we reach ${n2((1 - q) * 100)}%. This happens at the state ${CM.st[qi]}:`, String.raw`V_1^{(${F((1 - q) * 100, 2)}\%)} = ${F(qv, 2)}`],
        ['<b>Credit VaR</b> relative to the expected value and to the value with an unchanged rating:', String.raw`\text{VaR} = ${F(mean, 2)} - ${F(qv, 2)} = ${F(varM, 2)}, \qquad ${F(start, 2)} - ${F(qv, 2)} = ${F(varS, 2)}`],
        [`<b>Normal approximation</b>: \\(${F(z, 3)}\\cdot\\sigma = ${F(varN, 2)}\\). ${varN < varM ? 'It is smaller than the true percentile VaR: the normal distribution underestimates the tail of the skewed distribution.' : 'Here it is larger than the percentile VaR, because the quantile of the discrete distribution happens to fall on a favourable state; at higher levels the normal approximation underestimates.'} The default setting of the lecture (BBB, 99.82%) gives 56.42 relative to the unchanged value.`, null],
      ]);
    }
    upd();
  }

  // ---------- 3. Kopula ----------
  function vizCop(root) {
    const f = frame(root, 'The correlation model of CreditMetrics: a company rated A and one rated B (Hull, Figure 19.2)', 'Every point is a simulated year: a pair (x_A, x_B) of correlated standard normals. The vertical lines are the thresholds of company A, the horizontal ones those of company B (Hull\'s Table 19.1). Red: at least one of them defaults; yellow: at least one is downgraded.');
    const rr = slider(f.ctr, { label: 'Correlation ρ (share returns)', min: -0.5, max: 0.95, step: 0.05, value: 0.2, format: n2 }, upd);
    const M = MAT[1], rowA = M.P[2], rowB = M.P[5];
    const cuts = row => { const c = []; let s = 0; for (let j = 0; j < row.length - 1; j++) { s += row[j]; c.push(normInv(Math.min(Math.max(s, 1e-12), 1 - 1e-12))); } return c; };
    const cA = cuts(rowA), cB = cuts(rowB), state = (x, c) => { let j = 0; while (j < c.length && x > c[j]) j++; return j; };
    function upd() {
      const r = rr.value, g = rng(11), pts = [], NS = 100000; let dA = 0, dB = 0, dAB = 0, dnA = 0, dnB = 0, dnAB = 0;
      const col = { ok: [], dn: [], df: [] };
      for (let k = 0; k < NS; k++) {
        const z1 = normal(g), z2 = normal(g), xa = z1, xb = r * z1 + Math.sqrt(1 - r * r) * z2, sa = state(xa, cA), sb = state(xb, cB);
        const da = sa === 7, db = sb === 7, wa = sa > 2, wb = sb > 5;
        if (da) dA++; if (db) dB++; if (da && db) dAB++; if (wa) dnA++; if (wb) dnB++; if (wa && wb) dnAB++;
        if (k < 1500) (da || db ? col.df : wa || wb ? col.dn : col.ok).push([xa, xb]);
      }
      draw(f.plot, {
        width: 760, height: 380, autoFit: false, x: { domain: [-4, 4], label: 'x_A (the company rated A)', format: n0 }, y: { domain: [-4, 4], label: 'x_B (the company rated B)', format: n0 },
        legend: [{ label: 'No downgrade', color: MUTED, point: true }, { label: 'Downgrade', color: C4, point: true }, { label: 'Default', color: C2, point: true }],
        series: cA.filter(c => Math.abs(c) < 4).map(c => ({ type: 'vline', value: c, color: C1, dash: '4 4' })).concat(cB.filter(c => Math.abs(c) < 4).map(c => ({ type: 'hline', value: c, color: C3, dash: '4 4' })))
          .concat([{ type: 'points', data: col.ok, color: MUTED, r: 2, ring: false, opacity: 0.5, hover: false }, { type: 'points', data: col.dn, color: C4, r: 2.6, ring: false, hover: false }, { type: 'points', data: col.df, color: C2, r: 3.2, ring: false, hover: false }]),
      });
      const pa = dnA / NS, pb = dnB / NS, pab = dnAB / NS;
      f.out.innerHTML = `<span>P(A downgraded) = <b>${p2(pa)}</b></span><span>P(B downgraded) = <b>${p2(pb)}</b></span><span>P(both) = <b>${p3(pab)}</b> (if independent ${p3(pa * pb)})</span><span>P(B defaults) = ${p2(dB / NS)}</span>`;
      explain(f.calc, null, [
        ['<b>Thresholds from row A</b> (Hull 19.1): the ranges of upgrade, no change and downgrade:', String.raw`N^{-1}(0.0003) = ${F(cA[0], 4)}, \quad N^{-1}(0.0003 + 0.0167) = ${F(cA[1], 4)}, \quad N^{-1}(0.0003 + 0.0167 + 0.9261) = ${F(cA[2], 4)}`],
        ['<b>The default thresholds</b>: company A defaults if \\(x_A\\) is larger than the quantile of the cumulative probability before default in its row, and similarly for company B:', String.raw`x_A > N^{-1}(0.9995) = ${F(cA[6], 4)}, \qquad x_B > N^{-1}(0.9619) = ${F(cB[6], 4)}`],
        ['<b>Correlated pair</b> from two independent standard normals (\\(z_1, z_2\\)):', String.raw`x_A = z_1, \qquad x_B = ${F(r, 2)}\,z_1 + \sqrt{1 - ${F(r, 2)}^2}\,z_2`],
        [`<b>Joint downgrade</b> from 100,000 simulated years: ${p3(pab)}, in the case of independence \\(${F(pa * 100, 2)}\\% \\cdot ${F(pb * 100, 2)}\\% = ${F(pa * pb * 100, 3)}\\%\\). ${r > 0 ? 'With a positive correlation the bad years come together: the two companies deteriorate at the same time.' : r < 0 ? 'With a negative correlation they deteriorate together less often (rare in reality).' : 'Without correlation the joint probability is the product.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. Portfólió-VaR ----------
  function vizPort(root) {
    const f = frame(root, 'Portfolio credit VaR: n identical bonds, one-factor correlation', 'The bond of the CreditMetrics example from n different issuers, with equal weights. 20,000 simulated years; the curve is the distribution of the portfolio value per bond, the dashed lines are the 99% and 99.9% quantiles. The horizontal axis collects the rare, worst 0.02% at its left edge, so that the curve is not squeezed.');
    let ri = 3;
    modeButtons(f, CM.st.slice(0, 7), i => { ri = i; upd(); }, 3);
    const nn = slider(f.ctr, { label: 'Number of bonds n', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const rr = slider(f.ctr, { label: 'Asset correlation ρ', min: 0, max: 0.8, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const n = nn.value, r = rr.value, p = CM.m[ri].map(x => x / 100), v = CM.v, g = rng(2024), NT = 20000, cut = [], cum = [];
      let s = 0; for (let j = 0; j < 7; j++) { s += p[j]; cum.push(s); cut.push(s >= 1 ? Infinity : s <= 0 ? -Infinity : normInv(s)); }
      const vals = new Float64Array(NT), a = Math.sqrt(r), b = Math.sqrt(1 - r);
      for (let t = 0; t < NT; t++) { const Z = normal(g); let tot = 0; for (let i = 0; i < n; i++) { const x = a * Z + b * normal(g); let j = 0; while (j < 7 && x > cut[j]) j++; tot += v[j]; } vals[t] = tot / n; }
      const sorted = Array.from(vals).sort((x, y) => x - y), mean = sorted.reduce((x, y) => x + y, 0) / NT, q99 = sorted[Math.floor(0.01 * NT)], q999 = sorted[Math.floor(0.001 * NT)];
      const lo = Math.floor(Math.min(q999, sorted[Math.floor(0.0002 * NT)]) - 1), hi = 110, nb = 70, h = new Array(nb).fill(0), w = (hi - lo) / nb;
      sorted.forEach(x => { const k = Math.min(nb - 1, Math.max(0, Math.floor((x - lo) / w))); h[k]++; });
      const dens = h.map((c, k) => [lo + (k + 0.5) * w, c / NT * 100]);
      const ym = Math.max(...dens.map(d => d[1])) * 1.1;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'Portfolio value per bond in 1 year', format: n0 }, y: { domain: [0, ym], label: 'Frequency (%)', format: v2 => n1(v2) },
        legend: [{ label: 'Simulated distribution', color: C1 }, { label: 'Expected value', color: C3 }, { label: '99% / 99.9% quantile', color: C2 }],
        series: [{ type: 'area', data: dens, color: C1, opacity: 0.25, base: 0 }, { type: 'line', data: dens, color: C1, width: 1.8, name: 'Frequency' }, { type: 'vline', value: mean, color: C3, dash: '6 4' },
          { type: 'vline', value: q99, color: C2, dash: '5 4' }, { type: 'vline', value: q999, color: C2, dash: '2 3' }],
        tooltip: (pt) => `value ${n1(pt[0])}<br>${n2(pt[1])}%`,
      });
      const pp = CM.m[ri].map(x => x / 100), m1 = pp.reduce((x, y, i) => x + y * v[i], 0);
      f.out.innerHTML = `<span>Expected value: <b>${n2(mean)}</b></span><span>99% VaR: <b>${n2(mean - q99)}</b></span><span>99.9% VaR: <b>${n2(mean - q999)}</b></span><span>(per bond, for a face value of 100)</span>`;
      explain(f.calc, null, [
        ['<b>Latent variable</b> for every bond: common factor (\\(Z\\)) and idiosyncratic part (\\(\\varepsilon_i\\)):', String.raw`x_i = \sqrt{${F(r, 2)}}\,Z + \sqrt{1 - ${F(r, 2)}}\,\varepsilon_i`],
        [`<b>Rating from the thresholds</b>: the normal quantiles of the cumulative probabilities of the ${CM.st[ri]} row:`, String.raw`${cut.map((c, k) => [c, cum[k]]).filter(([c, u]) => isFinite(c) && u > 1e-6).slice(-4).map(([c, u]) => String.raw`N^{-1}(${F(u, 4)}) = ${F(c, 3)}`).join(',\\ ')}`],
        [`<b>Revaluation and average</b>: in every simulated year the average of the year-end values of the ${n} bonds. The expected value (${n2(mean)}) agrees with that calculated for one bond (${n2(m1)}); diversification does not change the expected value.`, null],
        ['<b>VaR</b> from the quantiles of the simulated distribution:', String.raw`\text{VaR}_{99\%} = ${F(mean, 2)} - ${F(q99, 2)} = ${F(mean - q99, 2)}, \qquad \text{VaR}_{99.9\%} = ${F(mean, 2)} - ${F(q999, 2)} = ${F(mean - q999, 2)}`],
        [`Try it: with ρ = 0, the VaR falls strongly as n increases (defaults are diversified away); with ρ = 0.5 it remains large even at n = 100, because in a bad year of the common factor many bonds deteriorate at the same time. This “residual” risk is what the Vasicek WCDR measures (section 6).`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. CreditRisk+ ----------
  function vizCRP(root) {
    const f = frame(root, 'CreditRisk+: the distribution of the number of defaults (Hull, Table 19.4)', 'Grey: Poisson (the default rate is known); coloured: negative binomial (the standard deviation of the default rate is σ). The vertical line is the 99.9% percentile.');
    const mu = slider(f.ctr, { label: 'Expected number of defaults μ', min: 1, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    const sg = slider(f.ctr, { label: 'Standard deviation σ of the expected number of defaults', min: 0, max: 10, step: 0.1, value: 2, format: n1 }, upd);
    const ls = slider(f.ctr, { label: 'Loss per default (million)', min: 0.1, max: 10, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const m = mu.value, s = sg.value, L = ls.value, M = 400;
      const pois = k => Math.exp(k * Math.log(m) - m - lgamma(k + 1));
      const nb = s < 1e-6 ? pois : (k => { const al = m * m / (s * s), pp = s * s / (m + s * s); return Math.exp(lgamma(k + al) - lgamma(k + 1) - lgamma(al) + k * Math.log(pp) + al * Math.log(1 - pp)); });
      const P = [], Q = []; let cP = 0, cN = 0, q99P = null, q99N = null, q999N = null;
      for (let k = 0; k <= M; k++) { const a = pois(k), b = nb(k); P.push([k, a * 100]); Q.push([k, b * 100]); cP += a; cN += b; if (q99P === null && cP >= 0.999) q99P = k; if (q99N === null && cN >= 0.99) q99N = k; if (q999N === null && cN >= 0.999) q999N = k; }
      const xm = Math.max(q999N + 3, m * 2.5, 12), ym = Math.max(...P.slice(0, xm + 1).map(p => p[1]), ...Q.slice(0, xm + 1).map(p => p[1])) * 1.12;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [-0.5, xm + 0.5], label: 'Number of defaults', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, ym], label: 'Probability (%)', format: v => n1(v) },
        legend: [{ label: 'Poisson (σ = 0)', color: MUTED }, { label: `Negative binomial (σ = ${n1(s)})`, color: C1 }, { label: '99.9% percentile', color: C2 }],
        series: Q.slice(0, xm + 1).map(p => ({ type: 'segment', from: [p[0] + 0.12, 0], to: [p[0] + 0.12, p[1]], color: C1, width: Math.max(2, Math.min(8, 300 / xm)) }))
          .concat(P.slice(0, xm + 1).map(p => ({ type: 'segment', from: [p[0] - 0.12, 0], to: [p[0] - 0.12, p[1]], color: MUTED, width: Math.max(1.5, Math.min(5, 200 / xm)) })))
          .concat([{ type: 'points', data: Q.slice(0, xm + 1).map(p => [p[0] + 0.12, p[1]]), color: C1, r: 2.5, ring: false, name: 'Negative binomial' }, { type: 'vline', value: q999N, color: C2, dash: '5 4' }]),
        tooltip: (p, sr) => `<b>${sr.name}</b><br>${n0(p[0])} defaults: ${n3(p[1])}%`,
      });
      const al = s > 0 ? m * m / (s * s) : Infinity, pp = s > 0 ? s * s / (m + s * s) : 0;
      f.out.innerHTML = `<span>99.9% percentile: Poisson <b>${q99P}</b>, negative binomial <b>${q999N}</b> defaults</span><span>99.9% VaR: <b>${n1(q999N * L)} million</b> (Poisson: ${n1(q99P * L)})</span><span>Expected loss: ${n1(m * L)} million</span>`;
      explain(f.calc, null, [
        ['<b>Poisson</b> (independent defaults, known rate), for example 0 defaults:', String.raw`P(0) = e^{-${F(m, 1)}} = ${F(Math.exp(-m), 4)}`],
        s > 0 ? ['<b>The parameters of the negative binomial</b>:', String.raw`\alpha = \frac{\mu^2}{\sigma^2} = \frac{${F(m, 1)}^2}{${F(s, 1)}^2} = ${F(al, 3)}, \qquad p = \frac{\sigma^2}{\mu + \sigma^2} = \frac{${F(s * s, 2)}}{${F(m + s * s, 2)}} = ${F(pp, 4)}`]
          : ['<b>σ = 0</b>: there is no uncertainty in the default rate, the two distributions are the same (Poisson).', null],
        s > 0 ? ['<b>The probability of 0 defaults</b> in the negative binomial:', String.raw`P(0) = (1 - p)^\alpha = ${F(1 - pp, 4)}^{${F(al, 3)}} = ${F(Math.pow(1 - pp, al), 4)}`] : ['', null],
        ['<b>99.9% percentile</b>: the smallest number of defaults at which the cumulative probability reaches 99.9%; the VaR is the loss of this many defaults:', String.raw`m_{99.9\%} = ${q999N} \;\Rightarrow\; \text{VaR} = ${q999N}\cdot ${F(L, 1)} = ${F(q999N * L, 1)}`],
        [`Hull's table (μ = 4): 11 defaults at σ = 0, 13 at σ = 1, 17 at σ = 2, 39 at σ = 5, 98 at σ = 10. The uncertainty of the default rate (which means correlation between defaults) enlarges the tail dramatically, while the expected value is unchanged.`, null],
      ].filter(s2 => s2[0]));
    }
    upd();
  }

  // ---------- 6. Vasicek ----------
  function vizVas(root) {
    const f = frame(root, 'Vasicek credit VaR (Hull, Problem 19.10)', 'The quantile of the loss as a function of the confidence level. At the selected level, the VaR and the part above the expected loss (the capital).');
    const ex = slider(f.ctr, { label: 'Exposure (million $)', min: 1, max: 100, step: 1, value: 10, format: n0 }, upd);
    const pd = slider(f.ctr, { label: 'PD', min: 0.001, max: 0.1, step: 0.001, value: 0.01, format: p1 }, upd);
    const rc = slider(f.ctr, { label: 'Recovery R', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const ro = slider(f.ctr, { label: 'Correlation ρ', min: 0.01, max: 0.6, step: 0.01, value: 0.2, format: n2 }, upd);
    const cl = slider(f.ctr, { label: 'Confidence level X', min: 0.9, max: 0.9995, step: 0.0005, value: 0.995, format: v => n2(v * 100) + '%' }, upd);
    function upd() {
      const E = ex.value, P = pd.value, L = 1 - rc.value, r = ro.value, X = cl.value;
      const w = x => normCdf((normInv(P) + Math.sqrt(r) * normInv(x)) / Math.sqrt(1 - r)), W = w(X), VaR = E * L * W, EL = E * L * P;
      const xs = []; for (let i = 0; i <= 200; i++) xs.push(0.9 + 0.0995 * i / 200);
      const curve = xs.map(x => [x * 100, E * L * w(x)]), ym = Math.max(E * L * w(0.9995), VaR) * 1.12;
      draw(f.plot, {
        width: 760, height: 300, autoFit: false, x: { domain: [90, 100], label: 'Confidence level (%)', format: n0 }, y: { domain: [0, ym], label: 'Loss (million $)', format: v => n2(v) },
        legend: [{ label: 'VaR(X)', color: C1 }, { label: 'Expected loss', color: C4 }, { label: 'Selected', color: C2, point: true }],
        series: [{ type: 'line', data: curve, color: C1, width: 2.6, name: 'VaR' }, { type: 'hline', value: EL, color: C4, dash: '6 4' }, { type: 'points', data: [[X * 100, VaR]], color: C2, r: 6, name: 'Selected' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n2(p[0])}%: ${n3(p[1])} million`,
      });
      f.out.innerHTML = `<span>WCDR = <b>${p2(W)}</b></span><span>VaR = <b>${n3(VaR)} million</b></span><span>Expected loss: ${n3(EL)}</span><span>Unexpected loss (capital): <b>${n3(VaR - EL)}</b></span>`;
      explain(f.calc, null, [
        ['<b>Kvantilisek</b>:', String.raw`N^{-1}(${F(P, 3)}) = ${F(normInv(P), 3)}, \qquad N^{-1}(${F(X, 4)}) = ${F(normInv(X), 3)}`],
        ['<b>Worst case default rate</b>:', String.raw`\text{WCDR} = N\Big(\frac{${F(normInv(P), 3)} + \sqrt{${F(r, 2)}}\cdot ${F(normInv(X), 3)}}{\sqrt{1 - ${F(r, 2)}}}\Big) = N(${F((normInv(P) + Math.sqrt(r) * normInv(X)) / Math.sqrt(1 - r), 4)}) = ${Pc(W, 2)}`],
        ['<b>VaR</b> (exposure × LGD × WCDR):', String.raw`\text{VaR} = ${F(E, 0)}\cdot ${F(L, 2)}\cdot ${F(W, 4)} = ${F(VaR, 3)}`],
        ['<b>Unexpected loss</b> (capital by the Basel logic, without maturity adjustment):', String.raw`${F(VaR, 3)} - ${F(E, 0)}\cdot ${F(L, 2)}\cdot ${F(P, 3)} = ${F(VaR - EL, 3)}`],
        ['Basel II IRB is the same at 99.9% with a one-year horizon, with the correlation given by the regulator (12–24% for corporates), with a maturity adjustment, and converted into RWA with a multiplier of 12.5 (Topic 8).', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t11'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        P: ['Transition matrix (P)', 'The matrix of one-year rating change probabilities; Pⁿ is the n-year one.'], pij: ['p_ij', 'The probability that a company rated i is rated j in one year.'],
        VaR: ['Credit VaR', 'The credit loss that we do not exceed over a given horizon with a given probability.'], WCDR: ['WCDR', 'Worst case default rate: the X-th percentile of the distribution of the default rate.'],
        PD: ['PD', 'Probability of default.'], LGD: ['LGD', 'Loss given default.'], EAD: ['EAD', 'Exposure at default.'], rho: ['Correlation (ρ)', 'The correlation of the companies\' latent (asset) variables; approximately the correlation of share returns.'],
        Ninv: ['N⁻¹(·)', 'The quantile function of the standard normal distribution.'], N: ['N(·)', 'The standard normal distribution function.'], V1: ['V₁', 'The value of the bond (portfolio) in one year.'],
        mu: ['μ', 'The expected number of defaults (CreditRisk+).'], sig: ['σ', 'Standard deviation: in CreditRisk+ that of the expected number of defaults, in CreditMetrics that of the bond value.'],
        al: ['α', 'The (gamma) shape parameter of the negative binomial: μ²/σ².'], pp: ['p', 'The parameter of the negative binomial: σ²/(μ + σ²).'], Gam: ['Γ(·)', 'The gamma function; for integers Γ(n) = (n − 1)!.'],
        x: ['Latent variable (x)', 'The standardised asset return of the company; its thresholds determine the new rating.'], Z: ['Common factor (Z)', 'The state of the economy, standard normal.'], eps: ['Idiosyncratic factor (ε)', 'The company\'s own, independent risk.'],
        K: ['Capital requirement (K)', 'LGD · (WCDR − PD) · MA.'], MA: ['MA', 'Maturity adjustment.'], RWA: ['RWA', 'Risk-weighted assets: 12.5 · K · EAD.'], m: ['m', 'The number of defaults.'],
      },
      symbols: [
        [String.raw`P\^\{\(\d+\)\}|P\^\{?n\}?|P\^\{\d+\}|P\^\{\(n\)\}`, 'P'], [String.raw`p\^\{\(2\)\}_\{(?:[^{}]|\{[^{}]*\})*\}|p_\{(?:[^{}]|\{[^{}]*\})*\}|p_j`, 'pij'], [String.raw`\\text\{VaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'VaR'], [String.raw`\\text\{WCDR\}(?:_i)?`, 'WCDR'],
        [String.raw`\\text\{PD\}`, 'PD'], [String.raw`\\text\{LGD\}(?:_i)?`, 'LGD'], [String.raw`\\text\{EAD\}(?:_i)?`, 'EAD'], [String.raw`\\rho`, 'rho'], [String.raw`N\^\{-1\}`, 'Ninv'], [String.raw`(?<![A-Za-z\\{_])N(?=\\Big|\\!|\()`, 'N'],
        [String.raw`V_1(?:\^\{(?:[^{}]|\{[^{}]*\})*\})?|V_\{\\text\{BBB\}\}`, 'V1'], [String.raw`\\mu`, 'mu'], [String.raw`\\sigma`, 'sig'], [String.raw`\\alpha`, 'al'], [String.raw`\\Gamma`, 'Gam'],
        [String.raw`x_(?:A|B|i)`, 'x'], [String.raw`(?<![A-Za-z\\{_])Z(?![A-Za-z_])`, 'Z'], [String.raw`\\varepsilon_i`, 'eps'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`\\text\{MA\}`, 'MA'], [String.raw`\\text\{RWA\}`, 'RWA'],
        [String.raw`(?<![A-Za-z\\{_])m(?=\)|_\{)`, 'm'],
      ],
      terms: [
        ['transition matri', 'Transition matrix', 'The table of the probabilities of rating changes.'], ['CreditMetrics', 'CreditMetrics', 'J.P. Morgan (1997): rating change + revaluation + Gaussian copula, Monte Carlo credit VaR.'],
        ['CreditRisk+', 'CreditRisk+', 'Credit Suisse (1997): actuarial model, the number of defaults is Poisson / negative binomial.'], ['Vasicek', 'Vasicek model', 'One-factor Gaussian copula for the default rate of a large portfolio.'],
        ['Markov', 'Markov property', 'The future depends only on the present state, not on the past.'], ['rating momentum', 'Rating momentum', 'A downgraded company has a greater chance of being downgraded again.'],
        ['forward yield curve', 'Forward yield curve', 'The future zero-coupon yields that can be fixed today.'], ['copula', 'Copula', 'A function that links individual distributions; the Gaussian copula does so through correlated normals.'],
        ['economic capital', 'Economic capital', 'The bank\'s own estimate of the capital needed for its risks.'], ['regulatory capital', 'Regulatory capital', 'The legal minimum capital.'],
        ['negative binomial', 'Negative binomial distribution', 'A Poisson distribution with a gamma-distributed intensity; a fatter tail.'], ['Poisson', 'Poisson distribution', 'The distribution of the number of many rare, independent events.'],
        ['granular', 'Granular portfolio', 'Many exposures, each of them small.'], ['constant level of risk', 'Constant level of risk', 'The portfolio is regularly restored to its original rating composition.'],
        ['percentile', 'Percentile', 'The value below which a given proportion of the distribution falls.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizMat(c.querySelector('#viz-mat')); vizCM(c.querySelector('#viz-cm')); vizCop(c.querySelector('#viz-cop')); vizPort(c.querySelector('#viz-port')); vizCRP(c.querySelector('#viz-crp')); vizVas(c.querySelector('#viz-vas'));
      wireJumps(c);
    },
  };
})();
