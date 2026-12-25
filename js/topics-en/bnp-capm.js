/* English version of js/topics/bnp-capm.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, explain, fmtTex, pTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  // negatív szám zárójelben, hogy a behelyettesítés olvasható maradjon
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d), PP = (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p0 = pct(0), n2 = num(2);

  // determinisztikus véletlen (hogy a szimuláció újratöltéskor ugyanaz maradjon, amíg nem kérünk újat)
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function normal(r) { const u = Math.max(r(), 1e-12), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Week 4</p>
  <h1>CAPM: only market risk earns a premium</h1>
  <p class="hero-lead">Diversification removes firm-specific risk. What remains is measured by beta, and the expected return is linear in beta.</p>
  <div class="hero-formula">$$E(r_i) = \htmlClass{c-rf}{r_f} + \htmlClass{c-beta}{\beta_i}\,\htmlClass{c-prem}{\big(E(r_M) - r_f\big)}$$
    <div class="hero-legend">
      <span><i class="c-rf-bg"></i>the price of time: risk-free rate</span> <span><i class="c-beta-bg"></i>the amount of risk: beta</span> <span><i class="c-prem-bg"></i>the price of risk: market risk premium</span>
    </div>
  </div>
  <ol class="story">
    <li><a href="#capm-div"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 6 C 20 40, 40 46, 112 48" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 52 H112" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="5 4"/></svg>
      <b>1. Diversification</b><span>With many shares, idiosyncratic risk disappears</span></a></li>
    <li><a href="#capm-ket"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 54 C 40 46, 36 30, 44 22 C 56 10, 84 8, 110 6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M6 46 L114 4" stroke="var(--hero-accent)" stroke-width="2"/><circle cx="50" cy="19" r="5" fill="var(--hero-accent)"/></svg>
      <b>2. Optimal portfolio</b><span>The steepest line is tangent to the frontier</span></a></li>
    <li><a href="#capm-beta"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><circle cx="18" cy="50" r="3.5"/><circle cx="30" cy="40" r="3.5"/><circle cx="44" cy="44" r="3.5"/><circle cx="58" cy="30" r="3.5"/><circle cx="70" cy="34" r="3.5"/><circle cx="84" cy="20" r="3.5"/><circle cx="100" cy="16" r="3.5"/></g><path d="M8 56 L112 8" stroke="var(--hero-accent)" stroke-width="2.5"/></svg>
      <b>3. Beta</b><span>The measure of co-movement with the market</span></a></li>
    <li><a href="#capm-sml"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L112 14" stroke="currentColor" stroke-width="3"/><circle cx="46" cy="22" r="5" fill="var(--hero-good)"/><circle cx="84" cy="40" r="5" fill="var(--hero-bad)"/></svg>
      <b>4. SML</b><span>Underpriced above it, overpriced below it</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#capm-elmelet">Theory</a><a href="#capm-div">Diversification</a><a href="#capm-ket">Two assets</a><a href="#capm-cml">CML</a><a href="#capm-sml">SML</a> <a href="#capm-beta">Beta</a><a href="#capm-scl">Estimation</a><a href="#capm-szotar">Glossary</a><a href="#capm-hibak">Mistakes</a><a href="#capm-quiz">Practice</a>
</nav>
<p class="hint">Tip: hover over a variable in a formula or a term with a dotted underline to see its definition.</p>

<section class="sec" id="capm-elmelet">
<h2><span class="num">0</span>Theoretical background: where does the CAPM come from?</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Expected return</b><i>mean return</i><p>The probability-weighted average of the possible returns: what we expect from an investment “on average”. It does not mean that we will get exactly this much, only that it would be the average over many repetitions. In practice we estimate it from past averages or from a model.</p></div>
  <div><b>Standard deviation</b><i>volatility</i><p>It shows how much the return fluctuates around its mean. The larger it is, the more uncertain the outcome. In portfolio theory this is the measure of risk.</p></div>
  <div><b>Covariance and correlation</b><i>co-movement</i><p>They measure how much two returns move together. Correlation is the covariance normalised to lie between −1 and 1: at 1 they always move together, at 0 there is no linear relationship between them, at −1 they always move in opposite directions. The lower the correlation, the more holding the two assets together reduces risk.</p></div>
  <div><b>Diversification</b><i>spreading risk</i><p>Spreading wealth over many assets that do not move together perfectly. The individual surprises of companies (a bad product, a good contract) cancel out, so the risk of the portfolio is smaller than the average risk of its elements.</p></div>
  <div><b>Systematic and idiosyncratic risk</b><i>market vs. firm-specific</i><p>Idiosyncratic risk is specific to one company and can be removed by diversification. Systematic risk hits the whole market (recession, rising interest rates), so not even diversification removes it. The most important claim of the CAPM is that only the latter earns an extra return.</p></div>
  <div><b>Risk-free asset</b><i>e.g. treasury bill</i><p>An investment whose return over the period considered is certain, for example a short-term government security. Its return, $r_f$, is the pure time value of money; every risky investment has to promise more than this (as long as its beta is positive).</p></div>
  <div><b>Risk premium</b><i>expected excess return</i><p>The difference between the expected return and the risk-free rate: what the investor asks for taking risk. The market risk premium, $E(r_M) - r_f$, is the reward for the risk of the whole market.</p></div>
  <div><b>Market portfolio</b><i>all risky assets</i><p>In theory it contains all risky assets, each in proportion to its market value. In practice we approximate it with a broad stock index (for example the S&amp;P 500). Beta always measures risk relative to this.</p></div>
</div>
<h3>A little history</h3>
<p>The model was born in three steps. In 1952 <b>Harry Markowitz</b> showed that the investor has to look at the return and risk of the <i>portfolio</i>, not of the individual securities, and that because of covariances risk can be reduced by diversification. This gave birth to mean–variance optimisation and the efficient frontier. In 1958 <b>James Tobin</b> added the risk-free asset and proved the separation theorem: the composition of the risky portfolio does not depend on how risk averse someone is. Finally <b>William Sharpe</b> (1964), <b>John Lintner</b> (1965) and <b>Jan Mossin</b> (1966) asked the question: what happens if <i>everyone</i> thinks this way? The answer is the equilibrium pricing model, the CAPM. Markowitz and Sharpe received the Nobel prize in economics in 1990.</p>

<h3>The investor's decision problem</h3>
<p>The investor of the model looks only at the <b>expected return</b> and the <b>standard deviation</b> of the portfolio. This preference is described by a simple utility function, where $A$ is the degree of risk aversion:</p>
<div class="fcard wide"><span class="flabel">Mean–variance utility</span>$$U = E(r) - \tfrac12\,A\,\sigma^2$$</div>
<p>Why are two numbers enough? Two cases justify it: if returns are (multivariate) normally distributed, the distribution is fully described by the expected values and the covariance matrix; or if the investor's utility function is quadratic. Neither is exactly true, but as an approximation it works well, and from this assumption every further step can be derived rigorously.</p>

<h3>The four steps of the argument</h3>
<ol class="steps">
  <li><b>Every investor chooses an efficient portfolio.</b> For a given standard deviation they want the highest possible expected return, so they choose from the upper branch of the efficient frontier.</li>
  <li><b>Because of the risk-free asset everyone holds the same risky portfolio.</b> Mixing with the risk-free asset gives a straight line, and the steepest line (the highest Sharpe ratio) passes through the tangency portfolio. Risk aversion decides only where we sit on this line.</li>
  <li><b>In equilibrium this common portfolio is the market portfolio.</b> If everyone holds the same risky portfolio and the market has to clear (someone has to hold every security issued), then this portfolio must contain every asset in proportion to its market value.</li>
  <li><b>The market portfolio is efficient, and this gives the SML.</b> If $M$ is the tangency portfolio, no small change in the weight of any asset can improve the Sharpe ratio. For every asset this condition gives exactly the CAPM equation.</li>
</ol>
<details class="derive"><summary>Derivation of the CAPM from step 4</summary>
<p>Consider a portfolio that contains asset $i$ with weight $w$ and the market portfolio with weight $1-w$:</p>
$$E(r_w) = w\,E(r_i) + (1-w)\,E(r_M), \qquad \sigma_w^2 = w^2\sigma_i^2 + (1-w)^2\sigma_M^2 + 2w(1-w)\operatorname{Cov}(r_i,r_M)$$
<p>At the point $w = 0$ (where we are in the market portfolio itself) the slope of the curve is:</p>
$$\frac{\partial E(r_w)}{\partial w}\Big|_{w=0} = E(r_i) - E(r_M), \qquad \frac{\partial \sigma_w}{\partial w}\Big|_{w=0} = \frac{\operatorname{Cov}(r_i,r_M) - \sigma_M^2}{\sigma_M}$$
$$\frac{dE}{d\sigma}\Big|_{w=0} = \frac{\big(E(r_i) - E(r_M)\big)\,\sigma_M}{\operatorname{Cov}(r_i,r_M) - \sigma_M^2}$$
<p>Because $M$ is the tangency point, this slope must equal the slope of the CML, $\big(E(r_M) - r_f\big)/\sigma_M$ (otherwise the curve would cross the CML and there would be a portfolio better than $M$). Rearranging the equality:</p>
$$E(r_i) - E(r_M) = \big(E(r_M) - r_f\big)\Big(\frac{\operatorname{Cov}(r_i,r_M)}{\sigma_M^2} - 1\Big) \;\Rightarrow\; E(r_i) = r_f + \beta_i\big(E(r_M) - r_f\big)$$
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
  <p><b>1. There are many small, price-taking investors.</b> No participant is large enough to move prices with its purchases or sales. This is needed because otherwise large investors would take their own price impact into account and would not optimise at the given prices.</p>
  <p><b>2. Everyone plans for the same single period.</b> Investors maximise their utility over a common horizon (e.g. one year) and do not care about what happens afterwards. This makes the model static; in a multi-period world investors would also hedge against changes in future investment opportunities (this is handled by Merton's intertemporal CAPM).</p>
  <p><b>3. It is possible to invest only in publicly traded financial assets, and to borrow and lend without limit at the risk-free rate.</b> The first part makes the market portfolio well defined. The second ensures that the capital allocation line, starting from $r_f$, can be extended beyond the risky portfolio. If the borrowing rate is higher, the line has a kink, and Black's zero-beta model takes its place.</p>
  <p><b>4. There are no taxes or transaction costs.</b> So only return and risk matter to investors, and portfolio weights can be changed at any time at no cost. With taxes, different assets would be favourable for different people (e.g. dividends and capital gains are taxed differently), and not everyone would hold the same portfolio.</p>
  <p><b>5. Every investor is a rational mean–variance optimiser.</b> They consider only the expected return and the standard deviation, and choose by Markowitz's method. This gives the efficient frontier its role in the whole argument.</p>
  <p><b>6. Homogeneous expectations.</b> Everyone assumes the same expected returns, standard deviations and correlations. This is the strongest assumption: only because of it does everyone have the same tangency portfolio, and only so can that be the market portfolio. With different expectations everyone would hold a different portfolio.</p>
</div>

<h3>What does the model say, and what does it not say?</h3>
<p>The CAPM is an <b>equilibrium</b>, <b>forward-looking</b> model: it tells us what expected return an asset <i>has to</i> offer for its risk. It does not claim that past returns lie exactly on the SML. In practice there are two difficulties. Roll (1977) pointed out that the true market portfolio (all wealth, including real estate and human capital) cannot be observed, so strictly speaking the model cannot even be tested, only through the approximation of an index. Empirical tests (Black, Jensen and Scholes 1972; Fama and MacBeth 1973) found that the SML is flatter in reality than expected, and Fama and French (1992) found that beta alone hardly explains differences in returns, whereas company size and the book-to-market ratio do. This led to factor models. In spite of this the CAPM has remained the basic model of practice: in estimating the cost of capital, in performance evaluation (alpha), and as a framework for thinking about risk.</p>
</section>

<section class="sec" id="capm-div">
<h2><span class="num">1</span>Diversification: which risk disappears?</h2>
<div class="tiles">
  <div class="tile t1"><svg viewBox="0 0 64 40" aria-hidden="true"><path d="M4 30 L16 18 L28 24 L40 10 L52 16 L60 6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M4 34 L16 22 L28 28 L40 14 L52 20 L60 10" fill="none" stroke="currentColor" stroke-width="3" opacity=".45"/></svg>
    <b>Systematic risk</b><p>Interest rates, inflation, the business cycle: they move every share at once. It <strong>remains</strong>, so it earns a premium.</p></div>
  <div class="tile t2"><svg viewBox="0 0 64 40" aria-hidden="true"><path d="M4 20 L14 8 L24 30 L34 12 L44 28 L54 14 L60 22" fill="none" stroke="currentColor" stroke-width="3"/></svg>
    <b>Idiosyncratic risk</b><p>A company's own affairs: a strike, a new product, a lawsuit. With many shares it <strong>averages out</strong>.</p></div>
</div>
<div class="split">
  <div>
    <p>$N$ shares with equal weights, each with a standard deviation of $\sigma$ and a pairwise correlation of $\rho$:</p>
    <div class="fcard"><span class="flabel">Variance of the portfolio</span>$$\sigma_P^2 = \underbrace{\htmlClass{c-idio}{\frac{\sigma^2}{N}}}_{\text{idiosyncratic}} + \underbrace{\htmlClass{c-sys}{\Big(1-\frac{1}{N}\Big)\rho\,\sigma^2}}_{\text{common}}$$</div>
    <p>As $N$ increases, the first term tends to zero and the second to $\rho\sigma^2$. This floor is the systematic risk.</p>
  </div>
  <div class="viz" id="viz-div"></div>
</div>
</section>

<section class="sec" id="capm-ket">
<h2><span class="num">2</span>A portfolio of two risky assets</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Expected return: a weighted average</span>$$E(r_P) = w_D E(r_D) + w_E E(r_E)$$</div>
  <div class="fcard"><span class="flabel">Variance: the covariance matters too</span>$$\sigma_P^2 = w_D^2\sigma_D^2 + w_E^2\sigma_E^2 + 2w_Dw_E\rho_{DE}\sigma_D\sigma_E$$</div>
</div>
<div class="callout"><b>The point:</b> as long as $\rho_{DE} &lt; 1$, the standard deviation of the portfolio is smaller than the weighted average of the individual standard deviations. This is why the curve bends to the left of the straight line between the two assets. Move the correlation slider and watch the curve.</div>
<div class="viz" id="viz-front"></div>
<details class="derive"><summary>Formulas: minimum variance and optimal risky portfolio</summary>
  <p>Minimum variance portfolio (the leftmost point of the curve):</p>
  $$w_D^{\min} = \frac{\sigma_E^2 - \operatorname{Cov}(r_D,r_E)}{\sigma_D^2 + \sigma_E^2 - 2\operatorname{Cov}(r_D,r_E)}$$
  <p>Optimal risky portfolio (the tangency point), with excess returns $R_D = E(r_D) - r_f$, $R_E = E(r_E) - r_f$:</p>
  $$w_D^{*} = \frac{R_D\,\sigma_E^2 - R_E\operatorname{Cov}(r_D,r_E)}{R_D\,\sigma_E^2 + R_E\,\sigma_D^2 - (R_D + R_E)\operatorname{Cov}(r_D,r_E)}$$
</details>
</section>

<section class="sec" id="capm-cml">
<h2><span class="num">3</span>Risk-free asset, CML and the separation theorem</h2>
<div class="split">
  <div>
    <p>Mixing the risk-free asset ($r_f$) with a risky portfolio gives a straight line. Its slope is the Sharpe ratio, and the steepest line is the best:</p>
    <div class="fcard"><span class="flabel">Sharpe ratio</span>$$S_P = \frac{E(r_P) - r_f}{\sigma_P}$$</div>
    <p>The separation theorem splits the decision into two steps:</p>
    <ol class="steps">
      <li><b>What should I buy?</b> Everyone chooses the same optimal risky portfolio.</li>
      <li><b>How much?</b> Risk aversion ($A$) decides only what share of wealth ($y$) goes into it: $$y^* = \frac{E(r_P) - r_f}{A\,\sigma_P^2}$$</li>
    </ol>
  </div>
  <div class="viz" id="viz-alloc"></div>
</div>
<p>If every investor thinks this way, the optimal risky portfolio is the <b>market portfolio</b> itself ($M$), and the line is called the <b>capital market line (CML)</b>:</p>
<div class="fcard wide"><span class="flabel">CML: only for efficient portfolios</span>$$E(r_C) = r_f + \frac{E(r_M) - r_f}{\sigma_M}\,\sigma_C$$</div>
</section>

<section class="sec" id="capm-sml">
<h2><span class="num">4</span>CAPM and the security market line (SML)</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The measure of risk</span>$$\beta_i = \frac{\operatorname{Cov}(r_i, r_M)}{\sigma_M^2}$$</div>
  <div class="fcard"><span class="flabel">SML: for every asset</span>$$E(r_i) = r_f + \beta_i\big(E(r_M)-r_f\big)$$</div>
</div>
<div class="tiles">
  <div class="tile good"><b>Above the SML: $\alpha &gt; 0$</b><p>It earns more than its risk requires, so it is <strong>underpriced</strong>. Buy.</p></div>
  <div class="tile bad"><b>Below the SML: $\alpha &lt; 0$</b><p>It earns less than its risk requires, so it is <strong>overpriced</strong>. Sell.</p></div>
</div>
<div class="fcard wide"><span class="flabel">Alfa</span>$$\alpha_i = E(r_i)_{\text{own estimate}} - \big[r_f + \beta_i(E(r_M)-r_f)\big]$$</div>
<div class="viz" id="viz-sml"></div>
</section>

<section class="sec" id="capm-beta">
<h2><span class="num">5</span>Beta in detail</h2>

<h3>What does beta measure?</h3>
<div class="fcard wide"><span class="flabel">Three equivalent forms</span>$$\beta_i = \frac{\operatorname{Cov}(r_i, r_M)}{\sigma_M^2} = \htmlClass{c-beta}{\rho_{iM}}\cdot\htmlClass{c-prem}{\frac{\sigma_i}{\sigma_M}} = \text{slope of the regression line}$$</div>
<div class="split">
  <div>
    <p><b>Literally:</b> if the market excess return rises by 1 percentage point, that of the share is expected to rise by $\beta_i$ percentage points. With $\beta = 1.5$, in a month when the market earns +2% we expect +3%, and when it earns −2% we expect −3%.</p>
    <p>Beta is <b>the product of two things</b>: how close the relationship with the market is ($\rho_{iM}$), and how much the share fluctuates relative to the market ($\sigma_i/\sigma_M$). Even a share with a large standard deviation can have a small beta if it hardly correlates with the market. Try it with the sliders.</p>
  </div>
  <div class="viz" id="viz-beta"></div>
</div>

<h3>Where is a given beta on the scale?</h3>
<div class="viz" id="viz-scale"></div>
<p class="small">The average beta of all assets, weighted by market weights, is exactly 1: $\sum_i w_i\beta_i = 1$.</p>

<h3>Why beta, and not the standard deviation?</h3>
<p>Asset $i$ accounts for exactly the share $w_i\beta_i$ of the risk of the market portfolio. This is what matters to a diversified investor, because the idiosyncratic part averages out. In equilibrium the ratio of the premium to the contribution to risk is the same for every asset, and this gives the CAPM.</p>
<details class="derive"><summary>Derivation</summary>
  $$\sigma_M^2 = \operatorname{Cov}\Big(\sum_i w_i r_i,\ r_M\Big) = \sum_i w_i \operatorname{Cov}(r_i, r_M) = \sigma_M^2 \sum_i w_i \beta_i$$
  $$\frac{E(r_i) - r_f}{\beta_i} = \frac{E(r_M) - r_f}{1} \quad\Longrightarrow\quad E(r_i) = r_f + \beta_i\big(E(r_M) - r_f\big)$$
</details>

<h3>Splitting risk in the index model</h3>
<p>The index model: $R_i = \alpha_i + \beta_i R_M + e_i$, where $e_i$ is the idiosyncratic term, uncorrelated with the market.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Total = systematic + idiosyncratic</span>$$\sigma_i^2 = \htmlClass{c-sys}{\beta_i^2\sigma_M^2} + \htmlClass{c-idio}{\sigma^2(e_i)}$$</div>
  <div class="fcard"><span class="flabel">Two shares are linked only through the market</span>$$\operatorname{Cov}(r_i, r_j) = \beta_i\beta_j\sigma_M^2$$</div>
  <div class="fcard"><span class="flabel">Systematic share</span>$$R^2 = \frac{\beta_i^2\sigma_M^2}{\sigma_i^2} = \rho_{iM}^2$$</div>
  <div class="fcard"><span class="flabel">Correlations</span>$$\operatorname{Corr}(r_i, r_j) = \rho_{iM}\,\rho_{jM}$$</div>
</div>
<p>The great advantage: for $n$ shares we do not need $n(n-1)/2$ covariances; $n$ betas, $n$ idiosyncratic variances and the variance of the market are enough.</p>

<h3>Portfolio beta and target beta</h3>
<div class="split">
  <div>
    <div class="fcard"><span class="flabel">Beta is linear in the weights</span>$$\beta_P = \sum_i w_i\beta_i$$</div>
    <p>From the risk-free asset ($\beta = 0$) and the market ($\beta = 1$), with a market weight of $w$, $\beta_P = w$. Any target beta can be set in this way.</p>
  </div>
  <div class="viz" id="viz-target"></div>
</div>

<h3>Estimation in practice</h3>
<div class="cards4">
  <div class="mini"><b>Period</b><p>5 years of monthly (60 data points) or 2 years of weekly data. Longer = smaller error, but beta may change in the meantime.</p></div>
  <div class="mini"><b>Index</b><p>The true market portfolio cannot be observed: S&amp;P 500, MSCI World, BUX (Budapest). A different index gives a different beta.</p></div>
  <div class="mini"><b>Excess return</b><p>In theory we regress $r - r_f$ values on each other.</p></div>
  <div class="mini"><b>Standard error</b><p>$SE(\hat\beta) \approx \sigma(e)/(\sigma_M\sqrt{n})$, for an individual share often 0.2–0.3.</p></div>
</div>

<h3>Betas drift towards 1: adjusted beta</h3>
<div class="split">
  <div>
    <div class="fcard"><span class="flabel">Blume adjustment (e.g. Bloomberg)</span>$$\beta_{\text{adj}} = \tfrac{2}{3}\,\hat\beta + \tfrac{1}{3}\cdot 1$$</div>
    <p>Over time companies become larger and more diversified, and extreme estimates are partly just noise. According to Rosenberg and Guy, future beta can be predicted better with the help of the variability of earnings and cash flow, EPS growth, size, dividend yield and the debt/asset ratio.</p>
  </div>
  <div class="viz" id="viz-adj"></div>
</div>

<h3>Supplement: leverage and beta</h3>
<div class="fcard wide"><span class="flabel">Hamada equation</span>$$\beta_L = \beta_U\Big[1 + (1-T)\frac{D}{E}\Big]$$</div>
<p>The beta of a share contains both business risk and financial risk, so within an industry the beta of a company with more debt is higher.</p>

<h3>Worked example: beta by hand</h3>
<div class="split">
  <div>
    <table class="t">
      <tr><th>t</th><th>$R_M$</th><th>$R_i$</th><th>$\Delta R_M$</th><th>$\Delta R_i$</th><th>szorzat</th><th>$\Delta R_M^2$</th></tr>
      <tr><td>1</td><td>2</td><td>3</td><td>1</td><td>2</td><td>2</td><td>1</td></tr>
      <tr><td>2</td><td>−1</td><td>−2</td><td>−2</td><td>−3</td><td>6</td><td>4</td></tr>
      <tr><td>3</td><td>3</td><td>5</td><td>2</td><td>4</td><td>8</td><td>4</td></tr>
      <tr><td>4</td><td>−2</td><td>−3</td><td>−3</td><td>−4</td><td>12</td><td>9</td></tr>
      <tr><td>5</td><td>3</td><td>2</td><td>2</td><td>1</td><td>2</td><td>4</td></tr>
      <tr><th>Σ / mean</th><th>1</th><th>1</th><th></th><th></th><th>30</th><th>22</th></tr>
    </table>
    <p class="small">Excess returns in %; $\Delta$ = deviation from the mean.</p>
    $$\hat\beta = \frac{30}{22} \approx 1.36, \qquad \hat\alpha = 1 - 1.36\cdot 1 = -0.36\%$$
    <p>$\rho = 30/\sqrt{22\cdot46} \approx 0.94$, so $R^2 \approx 0.89$: 89% of the variance comes from the market.</p>
  </div>
  <div class="viz" id="viz-worked"></div>
</div>
</section>

<section class="sec" id="capm-scl">
<h2><span class="num">6</span>Estimating beta by regression (SCL)</h2>
<div class="fcard wide"><span class="flabel">Security characteristic line</span>$$r_{i,t} - r_{f,t} = \alpha_i + \beta_i\,(r_{M,t} - r_{f,t}) + e_{i,t}$$</div>
<p>The intercept is alpha, the slope is beta, and the scatter of the points is the idiosyncratic risk. Set the noise to a high level and see how uncertain the estimate becomes.</p>
<div class="viz" id="viz-scl"></div>
</section>

<section class="sec" id="capm-szotar">
<h2><span class="num">7</span>Glossary</h2>
<div class="glossary">
  <div><b>Systematic risk</b><i>market risk</i><p>It cannot be diversified, so this is what the market pays for.</p></div>
  <div><b>Idiosyncratic risk</b><i>firm-specific risk</i><p>It can be removed by diversification.</p></div>
  <div><b>SML</b><i>Security Market Line</i><p>Expected return as a function of beta, for every asset.</p></div>
  <div><b>CML</b><i>Capital Market Line</i><p>Expected return as a function of the standard deviation, only for efficient portfolios.</p></div>
  <div><b>SCL</b><i>Security Characteristic Line</i><p>A regression line whose slope is beta.</p></div>
  <div><b>Alfa</b><i>alpha</i><p>The excess return relative to the SML.</p></div>
  <div><b>Sharpe ratio</b><i>reward-to-variability ratio</i><p>The risk premium per unit of total risk.</p></div>
  <div><b>Capital allocation line</b><i>CAL</i><p>Mixtures of the risk-free asset and a risky portfolio.</p></div>
</div>
</section>

<section class="sec" id="capm-hibak">
<h2><span class="num">8</span>Common mistakes in the exam</h2>
<div class="compare">
  <div class="bad"><b>✗ “The CML and the SML are the same.”</b><p class="ok">✓ The axis of the CML is the <i>standard deviation</i>, and it holds only for efficient portfolios. The axis of the SML is <i>beta</i>, and it holds for every asset.</p></div>
  <div class="bad"><b>✗ “I also subtract r<sub>f</sub> from the risk premium.”</b><p class="ok">✓ $E(r_M) - r_f$ is already the premium. If the problem gives this, there is nothing more to subtract.</p></div>
  <div class="bad"><b>✗ “Above the SML = overpriced.”</b><p class="ok">✓ Above it the expected return is high, so the price is low: <b>underpriced</b>.</p></div>
  <div class="bad"><b>✗ “High standard deviation = high expected return.”</b><p class="ok">✓ Only beta matters. The expected return of a share with a high standard deviation but a low beta is low.</p></div>
</div>
<p class="small">For the assumptions of the model in detail see the <a href="#capm-elmelet">Theoretical background</a> section.</p>
</section>

<section class="sec" id="capm-quiz">
<h2><span class="num">9</span>Practice questions</h2>
<div class="quiz">
<details><summary>$r_f = 4\%$, $E(r_M) = 10\%$, $\beta = 1.5$. What is the expected return according to the CAPM?</summary>
<div class="ans">$E(r) = 4\% + 1.5\cdot(10\% - 4\%) = 13\%$.</div></details>
<details><summary>An analyst expects 15% for the previous share. What is alpha, and what would you do?</summary>
<div class="ans">$\alpha = 15\% - 13\% = +2\%$. Above the SML, underpriced: buy.</div></details>
<details><summary>Standard deviation 40%, beta 1.2, market standard deviation 20%. What are the idiosyncratic standard deviation and $R^2$?</summary>
<div class="ans">Systematic: $1.2^2 \cdot 0.2^2 = 0.0576$. Total: $0.16$. Idiosyncratic variance $0.1024$, so $\sigma(e) = 32\%$. $R^2 = 0.36$.</div></details>
<details><summary>40% is in a share with $\beta = 0.8$, 60% in one with $\beta = 1.3$. What is the beta of the portfolio?</summary>
<div class="ans">$\beta_P = 0.4\cdot0.8 + 0.6\cdot1.3 = 1.1$.</div></details>
<details><summary>$E(r_D) = 8\%$, $\sigma_D = 12\%$, $E(r_E) = 13\%$, $\sigma_E = 20\%$, $\rho = 0.3$, $r_f = 5\%$. What is the optimal risky portfolio?</summary>
<div class="ans">$\operatorname{Cov} = 0.0072$, $R_D = 3\%$, $R_E = 8\%$: $$w_D^* = \frac{0.03\cdot0.04 - 0.08\cdot0.0072}{0.03\cdot0.04 + 0.08\cdot0.0144 - 0.11\cdot0.0072} = 0.40$$ $w_E^* = 0.60$, $E(r_P) = 11\%$, $\sigma_P \approx 14.2\%$, Sharpe $\approx 0.42$. Check it in chart 2.</div></details>
<details><summary>The correlation with the market is 0.6, the standard deviation 30%, the market standard deviation 18%. What is beta, and how large is the systematic part?</summary>
<div class="ans">$\beta = 0.6\cdot0.30/0.18 = 1.0$. $R^2 = \rho^2 = 0.36$: although beta is 1, 64% of the variance is idiosyncratic.</div></details>
<details><summary>The estimated beta is 1.6. What is the adjusted beta?</summary>
<div class="ans">$\tfrac23\cdot1.6 + \tfrac13 = 1.4$.</div></details>
<details><summary>With only the market and the risk-free asset, how can we get $\beta_P = 0.7$? What is the expected return ($r_f = 3\%$, $E(r_M) = 9\%$)?</summary>
<div class="ans">70% market, 30% risk-free. $E(r_P) = 3\% + 0.7\cdot6\% = 7.2\%$.</div></details>
<details><summary>The betas of two shares are 0.8 and 1.5, and the market standard deviation is 20%. What is their covariance?</summary>
<div class="ans">$\operatorname{Cov} = 0.8\cdot1.5\cdot0.04 = 0.048$.</div></details>
<details><summary>Unlevered beta 0.9, new $D/E = 0.5$, tax 20%. What is the beta of the share?</summary>
<div class="ans">$\beta_L = 0.9\cdot[1 + 0.8\cdot0.5] = 1.26$.</div></details>
</div>
</section>
`;

  function vizDiversification(root) {
    root.innerHTML = `<div class="viz-title">Standard deviation of the portfolio as a function of the number of shares</div>
      <div class="viz-note">Equal weights; every share has the same standard deviation and pairwise correlation.</div><div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;
    const ctr = root.querySelector('.controls');
    const s = slider(ctr, { label: 'Individual standard deviation σ', min: 0.2, max: 0.7, step: 0.01, value: 0.5, format: p0 }, upd);
    const r = slider(ctr, { label: 'Correlation ρ', min: 0, max: 0.8, step: 0.01, value: 0.15, format: n2 }, upd);
    function upd() {
      const sig = s.value, rho = r.value, data = [];
      for (let n = 1; n <= 100; n++) data.push([n, Math.sqrt(sig * sig / n + (1 - 1 / n) * rho * sig * sig)]);
      const floor = Math.sqrt(rho) * sig;
      draw(root.querySelector('.plot'), {
        x: { domain: [0, 100], label: 'Number of shares (N)', format: num(0) },
        y: { domain: [0, 0.75], label: 'Portfolio standard deviation', format: p0 },
        legend: [{ label: 'Portfolio standard deviation', color: C1 }, { label: 'Systematic risk (lower bound)', color: C2 }],
        series: [{ type: 'line', data, color: C1, name: 'Portfolio standard deviation' }, { type: 'hline', value: floor, color: C2, dash: '6 4' }],
        tooltip: p => `N = ${p[0]}<br>σ<sub>P</sub> = ${p1(p[1])}<br>of which above the floor: ${p1(p[1] - floor)}`,
        ariaLabel: 'The standard deviation of the portfolio falls with the number of shares and tends to the systematic risk.',
      });
      const at20 = data[19][1];
      root.querySelector('.readout').innerHTML = `<span>1 share: <b>${p1(sig)}</b></span><span>20 shares: <b>${p1(at20)}</b></span> <span>Infinitely many: <b>${p1(floor)}</b></span><span>With 20 shares <b>${p0((sig - at20) / (sig - floor || 1))}</b> of the removable risk has already disappeared</span>`;
      const A = sig * sig / 20, B = (1 - 1 / 20) * rho * sig * sig;
      explain(root.querySelector('.calcbox'), null, [
        ['The variance of the portfolio has two terms: the <b>idiosyncratic</b> part is divided by N (this disappears), and the <b>common</b> part remains through the correlation.', String.raw`\sigma_P^2 = \frac{\sigma^2}{N} + \Big(1-\frac{1}{N}\Big)\rho\,\sigma^2`],
        [`We substitute N = 20, σ = ${p0(sig)}, ρ = ${n2(rho)}. The first term is the idiosyncratic, the second the common variance:`, String.raw`\sigma_P^2 = \frac{${F(sig)}^2}{20} + \Big(1-\frac{1}{20}\Big)\cdot ${F(rho)}\cdot ${F(sig)}^2 = ${F(A, 4)} + ${F(B, 4)} = ${F(A + B, 4)}`],
        ['The standard deviation is the square root of the variance:', String.raw`\sigma_P = \sqrt{${F(A + B, 4)}} = ${Pc(at20)}`],
        ['With infinitely many shares the first term tends to zero and only the common part remains. This is the systematic risk, the orange line:', String.raw`\sigma_P \to \sqrt{\rho}\,\sigma = \sqrt{${F(rho)}}\cdot ${F(sig)} = ${Pc(floor)}`],
        ['The share of the removable part (the difference between 1 share and the floor) that has disappeared with 20 shares:', String.raw`\frac{${Pc(sig, 1)} - ${Pc(at20)}}{${Pc(sig, 1)} - ${Pc(floor)}} = ${Pc((sig - at20) / (sig - floor || 1), 0)}`],
      ]);
    }
    upd();
  }

  function vizFrontier(root) {
    root.innerHTML = `<div class="viz-title">Possible portfolios of two assets, minimum variance and optimal portfolio</div>
      <div class="viz-note">Bond fund: E(r)=8%, σ=12%. Stock fund: E(r)=13%, σ=20% (example from Bodie–Kane–Marcus). The dashed part means a short position.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;
    const ED = 0.08, SD = 0.12, EE = 0.13, SE = 0.20;
    const ctr = root.querySelector('.controls');
    const r = slider(ctr, { label: 'Correlation ρ', min: -1, max: 0.8, step: 0.05, value: 0.3, format: n2 }, upd);
    const f = slider(ctr, { label: 'Risk-free rate r<sub>f</sub>', min: 0, max: 0.06, step: 0.005, value: 0.05, format: p1 }, upd);
    const port = wD => { const wE = 1 - wD, cov = r.value * SD * SE;
      return [Math.sqrt(Math.max(0, wD * wD * SD * SD + wE * wE * SE * SE + 2 * wD * wE * cov)), wD * ED + wE * EE, wD]; };
    function upd() {
      const cov = r.value * SD * SE, rf = f.value;
      const wMin = (SE * SE - cov) / (SD * SD + SE * SE - 2 * cov), pMin = port(wMin);
      const RD = ED - rf, RE = EE - rf, den = RD * SE * SE + RE * SD * SD - (RD + RE) * cov;
      const wT = (RD * SE * SE - RE * cov) / den, pT = port(wT);
      // a görbe mindig érje el a nevezetes pontokat (short pozíciók esetén is)
      const wLo = Math.min(-0.5, wT - 0.3, wMin - 0.3), wHi = Math.max(1.5, wT + 0.3, wMin + 0.3);
      const solid = [], dashL = [], dashR = [];
      for (let w = wLo; w <= wHi + 1e-9; w += (wHi - wLo) / 300) { const p = port(w); (w < -1e-9 ? dashR : w > 1 + 1e-9 ? dashL : solid).push(p); }
      const ok = den > 0 && pT[1] > rf && pMin[1] > rf;
      const sharpe = ok ? (pT[1] - rf) / pT[0] : NaN;
      const series = [
        { type: 'line', data: dashR, color: C1, dash: '5 5', name: 'Portfolio (short bonds)' },
        { type: 'line', data: dashL, color: C1, dash: '5 5', name: 'Portfolio (short stocks)' },
        { type: 'line', data: solid, color: C1, name: 'Portfolio' },
      ];
      if (ok) series.push({ type: 'line', data: [[0, rf], [2, rf + sharpe * 2]], color: C3, name: 'Capital allocation line', hover: false });
      series.push({ type: 'points', data: [[pMin[0], pMin[1], pMin[2]]], color: C2, r: 6, name: 'Minimum variance portfolio' });
      if (ok) series.push({ type: 'points', data: [[pT[0], pT[1], pT[2]]], color: C3, r: 6, name: 'Optimal risky portfolio (P)' });
      series.push({ type: 'points', data: [[SD, ED, 1], [SE, EE, 0]], color: MUTED, r: 5, name: 'Individual asset' });
      draw(root.querySelector('.plot'), {
        x: { domain: [0, 0.3], label: 'Standard deviation (σ)', format: p0 },
        y: { domain: [0, 0.18], label: 'Expected return E(r)', format: p0 },
        legend: [{ label: 'Possible portfolios', color: C1 }, { label: 'Capital allocation line (CAL)', color: C3 },
          { label: 'Minimum variance', color: C2, point: true }, { label: 'Optimal risky portfolio', color: C3, point: true }],
        series,
        labels: [{ x: SD, y: ED, text: 'Bonds (D)' }, { x: SE, y: EE, text: 'Stocks (E)' },
          ...(ok ? [{ x: pT[0], y: pT[1], text: 'P', bold: true }, { x: pMin[0], y: pMin[1], text: 'Min. var.' }] : [])],
        tooltip: (p, s) => `<b>${s.name}</b><br>σ = ${p1(p[0])}, E(r) = ${p1(p[1])}` + (p[2] !== undefined ? `<br>Weight of bonds: ${p0(p[2])}, of stocks: ${p0(1 - p[2])}` : ''),
        ariaLabel: 'Portfolios of two assets in the standard deviation–expected return plane.',
      });
      root.querySelector('.readout').innerHTML = `<span>Min. variance: w<sub>D</sub> = <b>${p1(wMin)}</b>, σ = <b>${p1(pMin[0])}</b>, E(r) = <b>${p1(pMin[1])}</b></span>` +
        (ok ? `<span>Optimal: w<sub>D</sub> = <b>${p1(wT)}</b>, σ = <b>${p1(pT[0])}</b>, E(r) = <b>${p1(pT[1])}</b>, Sharpe = <b>${n2(sharpe)}</b></span>`
            : `<span>At this r<sub>f</sub> there is no tangency point on the upper branch of the frontier (r<sub>f</sub> ≥ the return of the min. variance portfolio).</span>`);
      const RDv = ED - rf, REv = EE - rf;
      explain(root.querySelector('.calcbox'), null, [
        [`First the covariance from the correlation: the product of the two standard deviations times ρ.`, String.raw`\operatorname{Cov}(r_D,r_E) = \rho\,\sigma_D\sigma_E = ${FP(r.value)}\cdot ${F(SD)}\cdot ${F(SE)} = ${F(cov, 4)}`],
        ['The bond weight of the minimum variance portfolio (the leftmost point of the curve):', String.raw`w_D^{\min} = \frac{\sigma_E^2 - \operatorname{Cov}}{\sigma_D^2 + \sigma_E^2 - 2\operatorname{Cov}} = \frac{${F(SE * SE, 4)} - ${FP(cov, 4)}}{${F(SD * SD, 4)} + ${F(SE * SE, 4)} - 2\cdot ${FP(cov, 4)}} = ${F(wMin, 3)}`],
        [`Its expected return is the weighted average, its standard deviation comes from the variance formula (the weight of stocks is 1 − w<sub>D</sub> = ${F(1 - wMin, 3).replace('{,}', '.')}):`, String.raw`E(r) = ${FP(wMin, 3)}\cdot 8\% + ${FP(1 - wMin, 3)}\cdot 13\% = ${Pc(pMin[1])}, \quad \sigma = ${Pc(pMin[0])}`],
        ...(ok ? [
          [`For the optimal portfolio we need excess returns (return minus r<sub>f</sub> = ${p1(rf)}):`, String.raw`R_D = 8\% - ${Pc(rf, 1)} = ${Pc(RDv, 1)}, \qquad R_E = 13\% - ${Pc(rf, 1)} = ${Pc(REv, 1)}`],
          ['The bond weight of the tangency point:', String.raw`w_D^{*} = \frac{${F(RDv, 3)}\cdot ${F(SE * SE, 4)} - ${F(REv, 3)}\cdot ${FP(cov, 4)}}{${F(RDv, 3)}\cdot ${F(SE * SE, 4)} + ${F(REv, 3)}\cdot ${F(SD * SD, 4)} - ${F(RDv + REv, 3)}\cdot ${FP(cov, 4)}} = ${F(wT, 3)}`],
          [`With this the return, the standard deviation and the Sharpe ratio (the slope of the line) of the portfolio. ${wT < 0 || wT > 1 ? 'The weight is not between 0 and 1: this means a short position.' : ''}`, String.raw`E(r_P) = ${Pc(pT[1])}, \quad \sigma_P = ${Pc(pT[0])}, \quad S_P = \frac{${Pc(pT[1])} - ${Pc(rf, 1)}}{${Pc(pT[0])}} = ${F(sharpe)}`],
        ] : [[`Here r<sub>f</sub> (${p1(rf)}) is not lower than the return of the minimum variance portfolio, so no line drawn from r<sub>f</sub> is tangent to the upper branch of the frontier: there is no optimal risky portfolio.`, null]]),
      ]);
    }
    upd();
  }

  function vizSML(root) {
    root.innerHTML = `<div class="viz-title">Security market line and the alpha of a share</div>
      <div class="viz-note">Set the market, then the beta of the share and your own expectation of its return.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;

    const ctr = root.querySelector('.controls');
    const rf = slider(ctr, { label: 'r<sub>f</sub>', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const em = slider(ctr, { label: 'E(r<sub>M</sub>)', min: 0.04, max: 0.15, step: 0.005, value: 0.10, format: p1 }, upd);
    const b = slider(ctr, { label: 'Beta of the share β', min: 0, max: 2, step: 0.05, value: 1.5, format: n2 }, upd);
    const ex = slider(ctr, { label: 'Expected return (analyst)', min: 0, max: 0.25, step: 0.005, value: 0.15, format: p1 }, upd);
    function upd() {
      const capm = rf.value + b.value * (em.value - rf.value), alpha = ex.value - capm;
      const line = []; for (let x = 0; x <= 2.0001; x += 0.05) line.push([+x.toFixed(2), rf.value + x * (em.value - rf.value)]);
      draw(root.querySelector('.plot'), {
        x: { domain: [0, 2], label: 'Beta (β)', format: num(1), ticks: 4 },
        y: { domain: [0, 0.26], label: 'Expected return E(r)', format: p0 },
        legend: [{ label: 'SML', color: C1 }, { label: 'Market portfolio (β = 1)', color: MUTED, point: true }, { label: 'Share', color: C2, point: true }],
        series: [
          { type: 'line', data: line, color: C1, name: 'SML' },
          { type: 'segment', from: [b.value, capm], to: [b.value, ex.value], color: alpha >= 0 ? 'var(--good)' : 'var(--bad)', width: 2, dash: '3 3' },
          { type: 'points', data: [[1, em.value]], color: MUTED, r: 6, name: 'Market portfolio' },
          { type: 'points', data: [[b.value, ex.value]], color: C2, r: 7, name: 'Share' },
        ],
        labels: [{ x: b.value, y: (capm + ex.value) / 2, text: 'α = ' + p1(alpha), dx: 10, dy: 4, bold: true }, { x: 1, y: em.value, text: 'M', dx: -10, dy: -8, anchor: 'end' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>β = ${n2(p[0])}<br>E(r) = ${p1(p[1])}`,
        ariaLabel: 'The SML and the position of a share relative to it.',
      });
      const verdict = Math.abs(alpha) < 0.0025 ? 'is on the SML: correctly priced'
        : alpha > 0 ? 'is <b>above</b> the SML: <b>underpriced</b> (buy)' : 'is <b>below</b> the SML: <b>overpriced</b> (sell)';
      root.querySelector('.readout').innerHTML = `<span>Market risk premium: <b>${p1(em.value - rf.value)}</b></span> <span>Return according to the CAPM: <b>${p1(capm)}</b></span><span>Alpha: <b>${p1(alpha)}</b></span><span>The share ${verdict}</span>`;
      explain(root.querySelector('.calcbox'), null, [
        ['The market risk premium: this is how much more the market earns than the risk-free asset.', String.raw`E(r_M) - r_f = ${Pc(em.value, 1)} - ${Pc(rf.value, 1)} = ${Pc(em.value - rf.value, 1)}`],
        [`The (equilibrium) return according to the CAPM: we add β times the premium to the risk-free rate (β = ${n2(b.value)}).`, String.raw`E(r_i) = ${Pc(rf.value, 1)} + ${F(b.value)}\cdot ${Pc(em.value - rf.value, 1)} = ${Pc(capm)}`],
        ['Alpha is the difference between your own (analyst\'s) expectation and the CAPM return:', String.raw`\alpha = ${Pc(ex.value, 1)} - ${Pc(capm)} = ${Pc(alpha)}`],
        [alpha > 0.0025 ? 'Positive alpha: the share earns more than its risk justifies. This is possible only if its price is low, so it is <b>underpriced</b>; its point is above the SML.'
          : alpha < -0.0025 ? 'Negative alpha: it earns less than its risk justifies, so its price is too high: <b>overpriced</b>; its point is below the SML.'
          : 'Alpha is close to zero: the share is correctly priced, it is on the SML.', null],
      ]);
    }
    upd();
  }


  function vizBeta(root) {
    root.innerHTML = `<div class="viz-title">The two components of beta and the decomposition of risk</div>
      <div class="viz-note">β = ρ · σ<sub>i</sub> / σ<sub>M</sub>. The bar splits the total variance of the share into a systematic and an idiosyncratic part.</div>
      <div class="controls"></div><div class="bars"></div><div class="readout"></div><div class="calcbox"></div>`;
    const ctr = root.querySelector('.controls');
    const rho = slider(ctr, { label: 'Correlation with the market ρ', min: -0.5, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const si = slider(ctr, { label: 'Standard deviation of the share σ<sub>i</sub>', min: 0.05, max: 0.6, step: 0.01, value: 0.30, format: p0 }, upd);
    const sm = slider(ctr, { label: 'Standard deviation of the market σ<sub>M</sub>', min: 0.08, max: 0.35, step: 0.01, value: 0.18, format: p0 }, upd);
    function upd() {
      const b = rho.value * si.value / sm.value, tot = si.value ** 2, sys = (b * sm.value) ** 2, idio = tot - sys, sh = sys / tot;
      const cls = b < 0 ? 'negative beta: moves against the market' : b < 0.05 ? 'practically independent of the market' : b < 0.95 ? 'defensive' : b <= 1.05 ? 'moves with the market' : 'aggressive';
      root.querySelector('.bars').innerHTML = `
        <div style="display:flex;height:34px;border-radius:6px;overflow:hidden;margin:6px 0 4px;gap:2px">
          <div title="Systematic variance" style="width:${(sh * 100).toFixed(1)}%;background:var(--series-1)"></div>
          <div title="Idiosyncratic variance" style="flex:1;background:var(--series-2)"></div></div>
        <div class="legend"><span><i style="background:var(--series-1)"></i>Systematic: β²σ<sub>M</sub>² = ${num(4)(sys)} (${p0(sh)})</span> <span><i style="background:var(--series-2)"></i>Idiosyncratic: σ²(e) = ${num(4)(idio)} (${p0(1 - sh)})</span></div>`;
      root.querySelector('.readout').innerHTML = `<span>Beta: <b>${n2(b)}</b> (${cls})</span> <span>Total variance σ<sub>i</sub>² = <b>${num(4)(tot)}</b></span><span>R² = ρ² = <b>${n2(rho.value ** 2)}</b></span> <span>+1% market excess return → expected <b>${(b >= 0 ? '+' : '') + n2(b)}%</b> on the share</span>`;
      explain(root.querySelector('.calcbox'), null, [
        ['Beta is the product of the correlation and the ratio of the two standard deviations:', String.raw`\beta = \rho\,\frac{\sigma_i}{\sigma_M} = ${F(rho.value)}\cdot\frac{${F(si.value)}}{${F(sm.value)}} = ${F(b)}`],
        ['The total variance of the share is the square of its standard deviation:', String.raw`\sigma_i^2 = ${F(si.value)}^2 = ${F(tot, 4)}`],
        ['The systematic (market) part: the square of beta times the variance of the market.', String.raw`\beta^2\sigma_M^2 = ${FP(b)}^2\cdot ${F(sm.value)}^2 = ${F(sys, 4)}`],
        ['What does not come from the market is the idiosyncratic risk (the difference):', String.raw`\sigma^2(e) = ${F(tot, 4)} - ${F(sys, 4)} = ${F(idio, 4)}`],
        ['The share of the systematic part is R², which is always the square of the correlation:', String.raw`R^2 = \frac{${F(sys, 4)}}{${F(tot, 4)}} = ${F(sys / tot)} = \rho^2 = ${FP(rho.value)}^2`],
      ]);
    }
    upd();
  }

  // Szeparációs tétel: kockázatkerülés -> mennyit teszünk az optimális kockázatos portfólióba
  function vizAlloc(root) {
    root.innerHTML = `<div class="viz-title">How much should I put into the risky portfolio?</div>
      <div class="viz-note">P: E(r) = 11%, σ = 14.2% (default setting of chart 2), r<sub>f</sub> = 5%. The orange curve is the investor's indifference curve.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;
    const EP = 0.11, SP = 0.142, RF = 0.05;
    const A = slider(root.querySelector('.controls'), { label: 'Risk aversion A', min: 1, max: 10, step: 0.5, value: 4, format: num(1) }, upd);
    function upd() {
      const y = (EP - RF) / (A.value * SP * SP), sC = y * SP, eC = RF + y * (EP - RF);
      const U = eC - 0.5 * A.value * sC * sC, ind = [];
      for (let s = 0; s <= 0.3001; s += 0.005) ind.push([s, U + 0.5 * A.value * s * s]);
      draw(root.querySelector('.plot'), {
        width: 520, height: 360,
        x: { domain: [0, 0.3], label: 'Standard deviation (σ)', format: p0, ticks: 6 },
        y: { domain: [0, 0.2], label: 'Expected return', format: p0 },
        legend: [{ label: 'CAL', color: C3 }, { label: 'Indifference curve', color: C2 }, { label: 'Chosen portfolio (C)', color: C1, point: true }],
        series: [
          { type: 'line', data: [[0, RF], [2, RF + 2 * (EP - RF) / SP]], color: C3, hover: false },
          { type: 'line', data: ind, color: C2, dash: '6 4', hover: false },
          { type: 'points', data: [[SP, EP]], color: MUTED, r: 5, name: 'Optimal risky portfolio (P)' },
          { type: 'points', data: [[sC, eC]], color: C1, r: 7, name: 'Chosen complete portfolio (C)' },
        ],
        labels: [{ x: SP, y: EP, text: 'P', dx: 8, dy: 16 }, { x: sC, y: eC, text: 'C', dx: -10, dy: -10, anchor: 'end', bold: true }],
        tooltip: (p, s) => `<b>${s.name}</b><br>σ = ${p1(p[0])}, E(r) = ${p1(p[1])}`,
      });
      root.querySelector('.readout').innerHTML = `<span>y* = <b>${p0(y)}</b> a P-be, <b>${p0(1 - y)}</b> ${y > 1 ? 'borrowing (at r<sub>f</sub>)' : 'in the risk-free asset'}</span> <span>E(r<sub>C</sub>) = <b>${p1(eC)}</b>, σ<sub>C</sub> = <b>${p1(sC)}</b></span>`;
      explain(root.querySelector('.calcbox'), null, [
        [`The optimal risky share: the risk premium divided by risk aversion (A = ${num(1)(A.value)}) times the variance of P.`, String.raw`y^* = \frac{E(r_P) - r_f}{A\,\sigma_P^2} = \frac{11\% - 5\%}{${F(A.value, 1)}\cdot ${F(SP, 3)}^2} = \frac{${F(EP - RF)}}{${F(A.value * SP * SP, 4)}} = ${F(y, 3)}`],
        [y > 1 ? `y* > 1, so we put more than our wealth into P: we borrow the difference (${p0(y - 1)}) at the risk-free rate.` : `${p0(y)} of wealth goes into P, the remaining ${p0(1 - y)} into the risk-free asset.`, null],
        ['The expected return and standard deviation of the complete portfolio (the standard deviation of the risk-free part is 0):', String.raw`E(r_C) = r_f + y^*(E(r_P) - r_f) = 5\% + ${F(y, 3)}\cdot 6\% = ${Pc(eC)}, \quad \sigma_C = y^*\sigma_P = ${Pc(sC)}`],
        ['The larger A is, the smaller y*: the point C slides down the CAL towards r<sub>f</sub>. The slope of the CAL (Sharpe) does not change.', null],
      ]);
    }
    upd();
  }

  // Béta-skála szemléltető példákkal
  function vizScale(root) {
    const ex = [[-0.2, 'Gold (in a crisis)', 0], [0, 'Risk-free', 1], [0.5, 'Utilities', 0], [0.65, 'Consumer staples', 1],
      [1, 'Market index', 0], [1.3, 'Technology', 1], [1.5, 'Automotive', 0], [1.85, 'Highly leveraged company', 1]];
    const W = 860, H = 170, L = 30, R = 30, x = b => L + (b + 0.5) / 2.7 * (W - L - R), y0 = 86;
    const zones = [[-0.5, 0, 'var(--series-3)', 'negative'], [0, 1, C1, 'defensive'], [1, 2.2, C2, 'aggressive']];
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Beta scale with illustrative examples">`;
    zones.forEach(z => { s += `<rect x="${x(z[0]) + 1}" y="${y0 - 7}" width="${x(z[1]) - x(z[0]) - 2}" height="14" rx="4" fill="${z[2]}" opacity=".85"><title>${z[3]}</title></rect>`; });
    [-0.5, 0, 0.5, 1, 1.5, 2].forEach(t => { s += `<text x="${x(t)}" y="${H - 4}" text-anchor="middle">${num(1)(t)}</text>`; });
    ex.forEach(([b, lbl, up]) => {
      const yy = up ? y0 - 44 : y0 + 44;
      s += `<g><title>${lbl}: β ≈ ${num(2)(b)}</title><line x1="${x(b)}" x2="${x(b)}" y1="${up ? yy + 6 : y0 + 8}" y2="${up ? y0 - 8 : yy - 14}" stroke="var(--text-secondary)" stroke-width="1"/>
        <circle cx="${x(b)}" cy="${y0}" r="5" fill="var(--surface-1)" stroke="var(--text-primary)" stroke-width="2"/>
        <text class="lbl" x="${x(b)}" y="${yy}" text-anchor="middle">${lbl}</text></g>`;
    });
    s += `</svg>`;
    root.innerHTML = `<div class="viz-title">Typical betas</div><div class="viz-note">Illustrative magnitudes; the exact value depends on the period and the index.</div>
      <div class="legend">${zones.map(z => `<span><i style="background:${z[2]}"></i>${z[3]} (${z[0] < 0 ? 'β < 0' : z[0] === 0 ? '0 ≤ β < 1' : 'β > 1'})</span>`).join('')}</div>` + s;
  }

  // Célbéta: piac és kockázatmentes eszköz keverése
  function vizTarget(root) {
    root.innerHTML = `<div class="viz-title">Setting a target beta</div><div class="viz-note">r<sub>f</sub> = 3%, E(r<sub>M</sub>) = 9%</div>
      <div class="controls"></div><div class="alloc"></div><div class="readout"></div><div class="calcbox"></div>`;
    const b = slider(root.querySelector('.controls'), { label: 'Target β', min: 0, max: 2, step: 0.05, value: 1.4, format: n2 }, upd);
    function upd() {
      const w = b.value, scale = 100 / Math.max(1, w);
      root.querySelector('.alloc').innerHTML = `
        <div class="abar"><span style="width:${w * scale}%;background:var(--series-1)">${w > 0.15 ? 'Market ' + p0(w) : ''}</span>
          ${w < 1 ? `<span style="width:${(1 - w) * scale}%;background:var(--series-3)">${1 - w > 0.15 ? 'Risk-free ' + p0(1 - w) : ''}</span>` : ''}</div>
        ${w > 1 ? `<div class="abar"><span style="width:${(w - 1) * scale}%;background:var(--series-2)">Loan ${p0(w - 1)}</span></div>` : ''}`;
      root.querySelector('.readout').innerHTML = `<span>β<sub>P</sub> = <b>${n2(w)}</b></span><span>E(r<sub>P</sub>) = 3% + ${n2(w)} · 6% = <b>${p1(0.03 + w * 0.06)}</b></span>`;
      explain(root.querySelector('.calcbox'), null, [
        ['The beta of the portfolio is the weighted average. The beta of the market is 1, that of the risk-free asset 0, so the market weight <i>equals</i> the target beta:', String.raw`\beta_P = w\cdot 1 + (1-w)\cdot 0 = w \;\Rightarrow\; w = ${F(w)}`],
        [w > 1 ? `Because w > 1, we put ${p0(w)} of our wealth into the market. For this we borrow ${p0(w - 1)} at r<sub>f</sub>: the risk-free weight is negative, ${F(1 - w).replace('{,}', '.')}.`
          : w < 1 ? `${p0(w)} of wealth goes into the market, ${p0(1 - w)} into the risk-free asset.` : 'All wealth goes into the market portfolio.', null],
        ['The expected return is the weighted average of the two parts, which is the same as the CAPM formula:', String.raw`E(r_P) = ${F(w)}\cdot 9\% + ${FP(1 - w)}\cdot 3\% = 3\% + ${F(w)}\cdot 6\% = ${Pc(0.03 + w * 0.06)}`],
      ]);
    }
    upd();
  }

  // Korrigált béta: a becslések 1 felé húzása
  function vizAdj(root) {
    const raw = [0.3, 0.7, 1.0, 1.4, 2.0], pos = v => (v / 2.2 * 100).toFixed(1) + '%';
    root.innerHTML = `<div class="viz-title">Estimated and adjusted beta</div>
      <div class="legend"><span><i class="pt" style="background:var(--text-secondary)"></i>estimated β</span><span><i class="pt" style="background:var(--series-1)"></i>adjusted</span></div>
      <div class="adj">${raw.map(r => { const a = 2 / 3 * r + 1 / 3, lo = Math.min(r, a), hi = Math.max(r, a);
        return `<div class="adj-row" title="estimated β = ${n2(r)} → adjusted ${n2(a)}"><span class="adj-l">${n2(r)} → ${n2(a)}</span><div class="adj-t">
          <i class="one" style="left:${pos(1)}"></i><i class="seg" style="left:${pos(lo)};width:calc(${pos(hi)} - ${pos(lo)})"></i>
          <i class="d raw" style="left:${pos(r)}"></i><i class="d new" style="left:${pos(a)}"></i></div></div>`; }).join('')}
      </div><div class="viz-note" style="margin-top:6px">The vertical line is β = 1. Every estimate moves a third closer to it.</div><div class="calcbox"></div>`;
    explain(root.querySelector('.calcbox'), null, [
      ['The adjusted beta is the weighted average of the estimate and 1, with weights ⅔ and ⅓. For example, if the estimated β = 2.0:', String.raw`\beta_{\text{adj}} = \tfrac23\cdot 2.0 + \tfrac13\cdot 1 = 1.333 + 0.333 = 1.67`],
      ['The distance from 1 always falls by a third, because:', String.raw`\beta_{\text{adj}} - 1 = \tfrac23\,(\hat\beta - 1)`],
      ['High betas therefore move down, low ones up, and 1 does not change (0.3 → 0.53; 1.4 → 1.27).', null],
    ]);
  }

  // Kidolgozott példa ábrája
  function vizWorked(root) {
    root.innerHTML = `<div class="viz-title">The five observations and the estimated line</div><div class="plot"></div>`;
    const pts = [[2, 3], [-1, -2], [3, 5], [-2, -3], [3, 2]], bh = 30 / 22, ah = 1 - bh;
    draw(root.querySelector('.plot'), {
      width: 480, height: 330,
      x: { domain: [-3, 4], label: 'Market excess return (%)', format: num(0), ticks: 7 },
      y: { domain: [-4, 6], label: 'Excess return of the share (%)', format: num(0), ticks: 5 },
      series: [{ type: 'hline', value: 0 }, { type: 'vline', value: 0 },
        { type: 'line', data: [[-3, ah - 3 * bh], [4, ah + 4 * bh]], color: C2, hover: false },
        { type: 'points', data: pts, color: C1, r: 6, name: 'Observation' }],
      labels: [{ x: 3.2, y: ah + 3.2 * bh, text: 'slope 1.36', dx: -6, dy: -10, anchor: 'end' }],
      tooltip: p => `R<sub>M</sub> = ${p[0]}%, R<sub>i</sub> = ${p[1]}%`,
    });
  }

  function vizSCL(root) {
    root.innerHTML = `<div class="viz-title">Estimating beta by regression</div>
      <div class="viz-note">Simulated data: 60 monthly market excess returns (mean 0.6%, standard deviation 4.5%); those of the share come from the chosen true parameters + random noise.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;
    const ctr = root.querySelector('.controls');
    const b = slider(ctr, { label: 'True β', min: 0, max: 2, step: 0.05, value: 1.2, format: n2 }, upd);
    const a = slider(ctr, { label: 'True α (monthly)', min: -0.01, max: 0.01, step: 0.001, value: 0, format: p1 }, upd);
    const e = slider(ctr, { label: 'Idiosyncratic noise σ(e)', min: 0, max: 0.10, step: 0.005, value: 0.05, format: p1 }, upd);
    let seed = 7;
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'New sample';
    btn.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9); upd(); }); ctr.appendChild(btn);
    function upd() {
      const r = rng(seed), pts = [];
      for (let i = 0; i < 60; i++) { const m = 0.006 + 0.045 * normal(r); pts.push([m, a.value + b.value * m + e.value * normal(r)]); }
      const mx = pts.reduce((s, p) => s + p[0], 0) / 60, my = pts.reduce((s, p) => s + p[1], 0) / 60;
      let sxy = 0, sxx = 0, syy = 0; pts.forEach(p => { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) ** 2; syy += (p[1] - my) ** 2; });
      const bh = sxy / sxx, ah = my - bh * mx, r2 = syy ? (sxy * sxy) / (sxx * syy) : 1;
      const se = Math.sqrt(Math.max(0, (syy - bh * sxy) / 58) / sxx);
      draw(root.querySelector('.plot'), {
        x: { domain: [-0.15, 0.15], label: 'Market excess return (monthly)', format: p0 },
        y: { domain: [-0.35, 0.35], label: 'Excess return of the share (monthly)', format: p0 },
        legend: [{ label: 'Monthly observation (simulated)', color: C1, point: true }, { label: 'Estimated SCL', color: C2 }],
        series: [{ type: 'hline', value: 0 }, { type: 'vline', value: 0 },
          { type: 'points', data: pts, color: C1, r: 4, opacity: 0.85, name: 'Month' },
          { type: 'line', data: [[-0.15, ah - 0.15 * bh], [0.15, ah + 0.15 * bh]], color: C2, name: 'SCL', hover: false }],
        tooltip: p => `Market: ${p1(p[0])}<br>Share: ${p1(p[1])}`,
        ariaLabel: 'Scatter plot of the excess returns of the share and the market, with the fitted regression line.',
      });
      root.querySelector('.readout').innerHTML = `<span>Estimated beta: <b>${n2(bh)}</b> (true: ${n2(b.value)}), standard error: <b>${n2(se)}</b>, 95% interval: ${n2(bh - 2 * se)} – ${n2(bh + 2 * se)}</span> <span>Estimated alpha: <b>${p1(ah)}</b> per month</span><span>R² = <b>${n2(r2)}</b>: the share of the variance that comes from the market</span>`;
      explain(root.querySelector('.calcbox'), null, [
        ['The estimate of beta: the co-movement (sum of cross products) divided by the variation of the market (sum of squares). x is the excess return of the market, y that of the share, 60 months.', String.raw`\hat\beta = \frac{\sum (x_t-\bar x)(y_t-\bar y)}{\sum (x_t-\bar x)^2} = \frac{${F(sxy, 5)}}{${F(sxx, 5)}} = ${F(bh)}`],
        ['Alpha is the intercept: the line passes through the point of the averages.', String.raw`\hat\alpha = \bar y - \hat\beta\,\bar x = ${Pc(my, 3)} - ${F(bh)}\cdot ${PP(mx, 3)} = ${Pc(ah, 3)}`],
        ['R² measures how much of the variation of the share is explained by the market:', String.raw`R^2 = \frac{\big(\sum(x-\bar x)(y-\bar y)\big)^2}{\sum(x-\bar x)^2\,\sum(y-\bar y)^2} = ${F(r2)}`],
        ['The standard error of beta comes from the standard deviation of the residuals (n − 2 = 58 degrees of freedom). The larger the noise and the smaller the variation of the market, the more uncertain the estimate:', String.raw`SE(\hat\beta) = \frac{\sqrt{\text{SSR}/58}}{\sqrt{\sum (x_t-\bar x)^2}} = ${F(se)}`],
        [`The approximate 95% interval: \\(\\hat\\beta \\pm 2\\cdot\\text{SE}\\). The true β (${n2(b.value)}) ${Math.abs(b.value - bh) <= 2 * se ? 'is in it' : 'is <b>not</b> in it (this happens about once in 20 samples)'}.`, String.raw`${F(bh)} \pm 2\cdot ${F(se)} = [${F(bh - 2 * se)};\ ${F(bh + 2 * se)}]`],
      ]);
    }
    upd();
  }

  KT.topicsEn['bnp/capm'] = {
    glossary: { lang: 'en', common: true },
    render(c) {
      c.innerHTML = html;
      vizDiversification(c.querySelector('#viz-div'));
      vizFrontier(c.querySelector('#viz-front'));
      vizSML(c.querySelector('#viz-sml'));
      vizBeta(c.querySelector('#viz-beta'));
      vizAlloc(c.querySelector('#viz-alloc'));
      vizScale(c.querySelector('#viz-scale'));
      vizTarget(c.querySelector('#viz-target'));
      vizAdj(c.querySelector('#viz-adj'));
      vizWorked(c.querySelector('#viz-worked'));
      vizSCL(c.querySelector('#viz-scl'));
      // a tartalomjegyzék linkjei ne a hash-routert váltsák, hanem görgessenek
      c.querySelectorAll('.chips a, .story a').forEach(a => a.addEventListener('click', ev => {
        ev.preventDefault(); c.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
      }));
    },
  };
})();
