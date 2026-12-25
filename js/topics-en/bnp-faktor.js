/* English version of js/topics/bnp-faktor.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, rng, normal, wireJumps, frame, explain, fmtTex, pTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d), PP = (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n2 = num(2), n3 = num(3);

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Asset pricing</p>
  <h1>Factor models: risk has more than one source</h1>
  <p class="hero-lead">The CAPM knows a single risk factor, the market. According to the APT and the Fama–French models, returns are driven by several common factors, and each of them may earn its own premium.</p>
  <div class="hero-formula">$$E(r_i) - r_f = \htmlClass{c-beta}{\beta_{i,M}}\,\big[E(r_M) - r_f\big] + \htmlClass{c-prem}{s_i}\,E(\text{SMB}) + \htmlClass{c-sys}{h_i}\,E(\text{HML})$$
    <div class="hero-legend">
      <span><i class="c-beta-bg"></i>market beta (as in the CAPM)</span> <span><i class="c-prem-bg"></i>size loading: small companies</span> <span><i class="c-sys-bg"></i>value loading: high book-to-market ratio</span>
    </div>
  </div>
  <ol class="story">
    <li><a href="#fk-modell"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="30" width="22" height="26" rx="3" fill="currentColor"/><rect x="40" y="40" width="22" height="16" rx="3" fill="var(--hero-accent)"/><rect x="70" y="44" width="22" height="12" rx="3" fill="currentColor" opacity=".6"/><rect x="100" y="50" width="12" height="6" rx="2" fill="currentColor" opacity=".35"/></svg>
      <b>1. Factor structure</b><span>Several common sources of risk</span></a></li>
    <li><a href="#fk-apt"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L112 14" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="44" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="32" r="6" fill="currentColor"/></svg>
      <b>2. APT</b><span>No arbitrage instead of equilibrium</span></a></li>
    <li><a href="#fk-ff"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><rect x="14" y="10" width="28" height="18" rx="3"/><rect x="46" y="10" width="28" height="18" rx="3" opacity=".6"/><rect x="78" y="10" width="28" height="18" rx="3" opacity=".35"/></g><g fill="var(--hero-accent)"><rect x="14" y="34" width="28" height="18" rx="3"/><rect x="46" y="34" width="28" height="18" rx="3" opacity=".6"/><rect x="78" y="34" width="28" height="18" rx="3" opacity=".35"/></g></svg>
      <b>3. Fama–French</b><span>SMB and HML from portfolios</span></a></li>
    <li><a href="#fk-becsles"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><circle cx="20" cy="46" r="4"/><circle cx="36" cy="38" r="4"/><circle cx="52" cy="40" r="4"/><circle cx="68" cy="28" r="4"/><circle cx="84" cy="26" r="4"/><circle cx="100" cy="16" r="4"/></g><path d="M10 50 L110 12" stroke="var(--hero-accent)" stroke-width="3"/></svg>
      <b>4. Estimation and testing</b><span>Regression, in two steps</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#fk-hatter">Theory</a><a href="#fk-modell">Factor model</a><a href="#fk-apt">APT</a><a href="#fk-ff">Fama–French</a><a href="#fk-prem">Expected return</a> <a href="#fk-becsles">Estimation</a><a href="#fk-teszt">Testing</a><a href="#fk-tobb">More factors</a><a href="#fk-befektetes">Factor investing</a><a href="#fk-hibak">Mistakes</a><a href="#fk-quiz">Practice</a>
</nav>
<p class="hint">Tip: hover over a variable in a formula or a term with a dotted underline to see its definition.</p>

<section class="sec" id="fk-hatter">
<h2><span class="num">0</span>Theoretical background: why is one beta not enough?</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Excess return</b><i>return over the risk-free rate</i><p>The return minus the risk-free rate, $r_i - r_f$. Factor models explain this part, because the risk-free part needs no risk factor: anyone can get it without risk.</p></div>
  <div><b>Factor</b><i>common source of risk</i><p>A common driver that moves the returns of many securities at once: the market as a whole, the level of interest rates, inflation, or the performance of a type of company (small, cheap). Because it affects everyone, diversification cannot remove it.</p></div>
  <div><b>Factor loading (beta)</b><i>factor exposure</i><p>It shows how sensitive a security is to a factor: if the factor unexpectedly rises by 1 percentage point, this is how much the return is expected to change. A security has a separate loading on each factor.</p></div>
  <div><b>Factor premium</b><i>reward for exposure</i><p>The expected excess return for one unit of factor exposure. It is positive if investors dislike the risk of that factor and are willing to bear it only for an extra reward.</p></div>
  <div><b>Market capitalisation (size)</b><i>market value of equity</i><p>The market value of all shares of a company: the share price times the number of shares. This is “size” in the Fama–French model: a small company is one whose market value is small.</p></div>
  <div><b>Book-to-market ratio (BE/ME)</b><i>value vs. growth</i><p>The book value of the company's equity divided by its market value. If it is high, the market prices the company cheaply relative to its books (value). If it is low, the market is pricing in strong growth (growth).</p></div>
  <div><b>Short selling and the long–short portfolio</b><i>selling borrowed securities</i><p>In short selling we sell borrowed securities and buy them back later; we gain if their price falls in the meantime. A long–short portfolio buys one group and shorts the other, so its net investment is zero and it gains or loses only on the difference between the two groups.</p></div>
  <div><b>Regression, t-statistic, R²</b><i>OLS estimation</i><p>Regression finds the coefficients with which the explanatory variables fit the returns best. The t-statistic shows whether a coefficient differs reliably from zero (roughly, if |t| &gt; 2), and R² shows what share of the variation in returns the model explains.</p></div>
</div>
<h3>A little history</h3>
<p>After the CAPM (1964) it soon turned out that the model does not perform well empirically: the SML is flatter in reality, and characteristics other than beta also predict returns. The answer came from two directions. In 1973 <b>Robert Merton</b> showed (ICAPM) that if investment opportunities change over time, investors also hedge against these changes in addition to the market, so several betas can be priced. In 1976 <b>Stephen Ross</b> derived a multifactor pricing formula from an entirely different basis, without equilibrium or utility functions, purely from the <b>absence of arbitrage</b>: this is the <b>APT</b> (Arbitrage Pricing Theory). <b>Chen, Roll and Ross</b> (1986) tried macroeconomic factors (industrial production, inflation, risk spreads). <b>Eugene Fama and Kenneth French</b> (1992, 1993) reached today's best-known model empirically: with a <b>size</b> and a <b>value</b> factor in addition to the market. Later came <b>momentum</b> (Jegadeesh and Titman 1993, Carhart 1997), <b>liquidity</b> (Pástor and Stambaugh 2003), and in 2015 the Fama–French five-factor model (profitability, investment policy). Fama received the Nobel prize in 2013.</p>

<h3>The basic idea</h3>
<p>Diversification removes firm-specific risk, but only that. What hits <i>every</i> company at once (the business cycle, interest rates, inflation, the oil price) remains even in a well-diversified portfolio. The CAPM compresses these into a single number, the market beta. Factor models take them apart: every common source of risk is a <b>factor</b>, and every security has a separate <b>sensitivity</b> (factor loading, beta) to each factor. If a factor cannot be diversified away and investors dislike being exposed to it, then bearing it earns a premium. The expected excess return is then the sum of the factor premiums weighted by the betas.</p>

<h3>How does the APT follow from the absence of arbitrage?</h3>
<p>The argument of the APT does not say what investors want, only what cannot happen: two well-diversified portfolios carrying the same risk cannot offer different expected returns, because otherwise one could gain without risk and own capital by selling the dearer one and buying the cheaper one.</p>
<details class="derive"><summary>Derivation: the one-factor case, from two well-diversified portfolios</summary>
<p>Take two well-diversified portfolios, $A$ and $B$, with betas $\beta_A \ne \beta_B$. Because they are well diversified, their idiosyncratic risk is negligible and their returns depend only on the factor:</p>
$$r_A = E(r_A) + \beta_A F, \qquad r_B = E(r_B) + \beta_B F$$
<p>Combine them into a portfolio $P$ that is independent of the factor. To do this we put weight $w$ in $A$ and weight $1-w$ in $B$ so that the beta is zero:</p>
$$w\,\beta_A + (1-w)\,\beta_B = 0 \;\Rightarrow\; w = \frac{-\beta_B}{\beta_A - \beta_B}$$
<p>This portfolio is risk-free, so in an arbitrage-free market it must earn exactly $r_f$: $w\,E(r_A) + (1-w)\,E(r_B) = r_f$. Substituting and rearranging:</p>
$$\frac{E(r_A) - r_f}{\beta_A} = \frac{E(r_B) - r_f}{\beta_B} = \lambda$$
<p>So the ratio is the same for every well-diversified portfolio: the risk premium is proportional to beta, $E(r_P) - r_f = \beta_P\,\lambda$. Here $\lambda$ is the <b>risk premium</b> of the factor, and if the factor is the market, then $\lambda = E(r_M) - r_f$, which is the SML. With several factors the same logic can be applied to each factor separately, so:</p>
$$E(r_P) - r_f = \beta_{P,1}\,\lambda_1 + \beta_{P,2}\,\lambda_2 + \dots + \beta_{P,K}\,\lambda_K$$
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. Returns are described by a few common factors and an idiosyncratic term (linear factor structure).</b> We assume that $r_i = E(r_i) + \sum_k \beta_{i,k} F_k + e_i$, where the idiosyncratic terms are uncorrelated with each other and with the factors. This is needed because only then does risk separate into a diversifiable and a non-diversifiable part. If the idiosyncratic terms are correlated, there is an omitted common factor.</p>
<p><b>2. There are very many securities, so well-diversified portfolios exist.</b> The APT argument works with well-diversified portfolios, in which idiosyncratic risk is negligible. This takes many assets, each with a small weight. The APT is therefore exact for such portfolios, while for single securities it holds only for “almost all” assets; a few exceptions do not create arbitrage.</p>
<p><b>3. There is no arbitrage, and investors exploit mispricing immediately.</b> It is enough to have a few rational participants who notice and exploit the riskless profit; not every investor has to be rational. This is the most important advantage of the APT over the CAPM, because it is a much weaker assumption than common mean–variance optimisation.</p>
<p><b>4. Factor portfolios exist and can be traded.</b> A factor portfolio is a well-diversified portfolio whose beta is 1 on one given factor and 0 on all the others. Any factor exposure can be put together from these, and their excess returns measure the premiums $\lambda$. The Fama–French SMB and HML are portfolios of this kind, built in practice.</p>
<p><b>5. Frictionless market: there are no transaction costs, and short selling is possible.</b> In the arbitrage portfolio one side has to be sold. If this is expensive or prohibited, mispricing can persist. This explains why it is harder to apply the APT in small, illiquid markets.</p>
</div>
<p><b>What is missing:</b> the APT does not say <i>which</i> the factors are, or how large the premiums are. These have to be found empirically, and this is also the greatest weakness of the theory: with enough data mining almost anything can look like a “factor”.</p>
</section>

<section class="sec" id="fk-modell">
<h2><span class="num">1</span>The multifactor model and the decomposition of risk</h2>
<p>The factor model splits the return into three parts: the expected part, the response to the <i>surprises</i> in the common factors, and the firm-specific surprise.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">One-factor model</span>$$r_i = E(r_i) + \beta_i\,F + e_i$$<p class="small">$F$ is the unexpected part of the factor (its mean is 0), $e_i$ is the firm-specific surprise.</p></div>
  <div class="fcard"><span class="flabel">Two-factor example</span>$$r_i = E(r_i) + \beta_{i,\text{GDP}}\,\text{GDP} + \beta_{i,\text{IR}}\,\text{IR} + e_i$$<p class="small">Unexpected changes in GDP and in the interest rate (IR).</p></div>
</div>
<div class="fcard wide"><span class="flabel">Decomposition of the variance (two factors)</span>$$\sigma_i^2 = \underbrace{\beta_1^2\sigma_{F_1}^2 + \beta_2^2\sigma_{F_2}^2 + 2\beta_1\beta_2\,\text{Cov}(F_1,F_2)}_{\text{systematic: cannot be diversified}} + \underbrace{\sigma^2(e_i)}_{\text{idiosyncratic}}$$</div>
<div class="split">
  <div>
    <p>The decomposition matters because the two parts behave quite differently in a portfolio. With $n$ equally weighted, independent shares, idiosyncratic risk falls to $\sigma^2(e)/n$, but the systematic part remains, because the beta of the portfolio is the average of the betas. Use the slider to see how the idiosyncratic part disappears while the risk from the factors does not change.</p>
    <p>If the two factors are <b>negatively correlated</b> (and both betas have the same sign), the cross term reduces risk: the two exposures partly hedge each other.</p>
  </div>
  <div class="viz" id="viz-var"></div>
</div>
</section>

<section class="sec" id="fk-apt">
<h2><span class="num">2</span>APT: pricing from the absence of arbitrage</h2>
<div class="fcard wide"><span class="flabel">APT pricing equation (K factors)</span>$$E(r_i) = r_f + \beta_{i,1}\,\lambda_1 + \beta_{i,2}\,\lambda_2 + \dots + \beta_{i,K}\,\lambda_K$$</div>
<p>In the one-factor case, if the factor is the market, this has the same form as the SML. The difference is the route: the CAPM gets here from equilibrium and the preferences of investors, the APT only from the fact that there is no “free lunch”.</p>
<div class="split">
  <div>
    <p><b>Arbitrage in practice.</b> Let $A$ be a well-diversified portfolio with $\beta_A = 1$, $E(r_A) = 10\%$ and $r_f = 4\%$. Another well-diversified portfolio, $C$, has a beta of $0.5$ and an expected return of $6\%$. If we put 50% in $A$ and 50% in the risk-free asset, the resulting portfolio $D$ also has a beta of $0.5$, but its expected return is $0.5\cdot10\% + 0.5\cdot4\% = 7\%$.</p>
    <p>$D$ offers more for the same risk, so we sell $C$ (short) and buy $D$. The net investment of the position is zero, its beta is zero, and its return is certainly $7\% - 6\% = 1\%$. Such a situation cannot last in an efficient market: the price of $C$ falls until its return rises to 7% and the point gets onto the line.</p>
  </div>
  <div class="viz" id="viz-arb"></div>
</div>
<div class="compare">
  <div><b>APT</b><ul><li>It is built on well-diversified portfolios.</li><li>It needs no mean–variance optimisation, only the absence of arbitrage.</li><li>It works with observable, tradable factors.</li><li>A few individual securities may be exceptions.</li><li>It does not say what the factors are.</li></ul></div>
  <div><b>CAPM</b><ul><li>It is built on the unobservable “true” market portfolio.</li><li>Strong assumptions: homogeneous expectations, mean–variance decisions.</li><li>It makes an exact statement about every single security.</li><li>A single, unambiguous factor: the market.</li><li>Convenient in company valuation and in calculating the cost of capital.</li></ul></div>
</div>
</section>

<section class="sec" id="fk-ff">
<h2><span class="num">3</span>The Fama–French three-factor model</h2>
<p>Fama and French observed that two simple company characteristics predict the average return much better than beta: <b>size</b> (market capitalisation) and the <b>ratio of book value to market value</b> (BE/ME). Small companies and companies with a high BE/ME (value companies) earned more on average. They built two factors from these, each the return on a <b>long–short portfolio</b>:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">SMB: Small Minus Big (size)</span>$$\text{SMB} = \tfrac13(SV + SN + SG) - \tfrac13(BV + BN + BG)$$</div>
  <div class="fcard"><span class="flabel">HML: High Minus Low (value)</span>$$\text{HML} = \tfrac12(SV + BV) - \tfrac12(SG + BG)$$</div>
</div>
<p>The six portfolios come from a double sort: shares are divided by size at the median into two groups (Small, Big), and by BE/ME at the 30th and 70th percentiles into three groups (Value = high, Neutral, Growth = low). SMB subtracts the average of the three big portfolios from that of the three small ones, so the value effect drops out; HML subtracts the average of the two growth portfolios from that of the two value ones, so the size effect drops out. The two factors are therefore roughly “clean”.</p>
<div class="viz" id="viz-ff"></div>
<div class="fcard wide"><span class="flabel">The time-series regression (on monthly excess returns)</span>$$r_{it} - r_{ft} = \alpha_i + \beta_{i,M}\,(r_{Mt} - r_{ft}) + s_i\,\text{SMB}_t + h_i\,\text{HML}_t + e_{it}$$</div>
<div class="cards4">
  <div class="mini"><b>$\beta_{i,M}$</b><p>Market sensitivity, similar to the CAPM beta (but not the same, because there are now other explanatory variables too).</p></div>
  <div class="mini"><b>$s_i &gt; 0$</b><p>It behaves like small companies. $s_i &lt; 0$: like large companies.</p></div>
  <div class="mini"><b>$h_i &gt; 0$</b><p>It behaves like a value share. $h_i &lt; 0$: like a growth share.</p></div>
  <div class="mini"><b>$\alpha_i$</b><p>The average return not explained by the factors. If the model is good, $\alpha_i \approx 0$.</p></div>
</div>
</section>

<section class="sec" id="fk-prem">
<h2><span class="num">4</span>Expected return from the factors</h2>
<p>If we know the loadings and the factor premiums, the expected excess return is the sum of the contributions of the individual factors. The chart uses illustrative premiums (market 6%, SMB 2%, HML 3% a year, similar in magnitude to long-term US averages). For a growth share ($h &lt; 0$) the HML contribution is <i>negative</i>: we expect a lower return from it than the CAPM would suggest on the basis of its market beta.</p>
<div class="viz" id="viz-prem"></div>
</section>

<section class="sec" id="fk-becsles">
<h2><span class="num">5</span>Estimating the loadings by regression</h2>
<p>We estimate the loadings by multiple OLS regression: we regress the monthly excess return of the share (or fund, ETF) on the factor returns (these can be downloaded from Kenneth French's website). The chart shows on simulated data how precise the estimate is, and how much more the three-factor model explains than the CAPM if the share really does load on the size and value factors.</p>
<div class="viz" id="viz-reg"></div>
<details class="derive"><summary>The OLS estimate in matrix form</summary>
<p>Write the $T$ observations in matrices: $y$ is the vector of excess returns and $X$ is a $T\times4$ matrix whose columns are the ones (for the constant), the market excess return, SMB and HML. The estimate and its standard errors:</p>
$$\hat b = (X^\top X)^{-1}X^\top y, \qquad \widehat{\text{Var}}(\hat b) = \hat\sigma^2_e\,(X^\top X)^{-1}, \qquad \hat\sigma^2_e = \frac{\sum_t \hat e_t^2}{T - 4}$$
<p>The $t$-statistic of a coefficient is the estimate divided by its standard error; it is usually regarded as significant from around $|t| &gt; 2$. $R^2$ shows what share of the variation in returns the factors explain: $R^2 = 1 - \sum \hat e_t^2 / \sum (y_t - \bar y)^2$.</p>
</details>
</section>

<section class="sec" id="fk-teszt">
<h2><span class="num">6</span>Testing the models: the two-step procedure</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Step 1: time-series regression (for every asset)</span>$$r_{it} - r_{ft} = a_i + b_i\,(r_{Mt} - r_{ft}) + e_{it}$$<p class="small">Result: estimated beta $b_i$, average excess return $\bar r_i - r_f$, idiosyncratic variance $\sigma^2(e_i)$.</p></div>
  <div class="fcard"><span class="flabel">Step 2: cross-sectional regression</span>$$\bar r_i - r_f = \gamma_0 + \gamma_1\,b_i + \gamma_2\,\sigma^2(e_i) + u_i$$<p class="small">Under the CAPM: $\gamma_0 = 0$, $\gamma_1 = \bar r_M - r_f$, $\gamma_2 = 0$.</p></div>
</div>
<p>The early tests (Lintner, then Miller and Scholes) found that the SML is <b>too flat</b>, the intercept is <b>too high</b>, and idiosyncratic risk also has explanatory power. Part of this, however, is a flaw of the method: in the second step the betas are <b>estimated</b> values, with measurement error. If the explanatory variable is noisy, the estimate of the slope is biased towards zero (attenuation) and the intercept upwards. This is what you can see in the chart.</p>
<div class="viz" id="viz-att"></div>
<div class="tiles">
  <div class="tile t1"><b>Solution: portfolios</b><p>Fama and MacBeth (1973) sorted shares into portfolios by estimated beta. The betas of portfolios are much more precise, and the dispersion of the betas stays large. In this way they found that the relationship is linear and that idiosyncratic risk is <strong>not</strong> priced.</p></div>
  <div class="tile t2"><b>Roll's critique (1977)</b><p>The only testable statement is that the market portfolio is mean–variance efficient. If the index used (e.g. the S&amp;P 500) is efficient, the SML holds automatically; if it is not, we reject it. But the true market portfolio <strong>cannot be observed</strong>, so strictly speaking the CAPM cannot be tested.</p></div>
</div>
</section>

<section class="sec" id="fk-tobb">
<h2><span class="num">7</span>Further factors: momentum, liquidity, FF5</h2>
<div class="cards4">
  <div class="mini"><b>Momentum (UMD, WML)</b><p>The winners of the past 3–12 months minus the losers. Carhart (1997) added it to FF3 as a fourth factor. The other factors hardly explain it.</p></div>
  <div class="mini"><b>Liquidity</b><p>Pástor and Stambaugh (2003): shares that are sensitive to market-wide liquidity earn a premium. Liquidity can be measured by turnover, the bid–ask spread or the Amihud measure.</p></div>
  <div class="mini"><b>RMW (profitability)</b><p>Robust Minus Weak: the difference between the returns of the most and the least profitable companies (FF5, 2015).</p></div>
  <div class="mini"><b>CMA (investment)</b><p>Conservative Minus Aggressive: the difference between the returns of companies that invest conservatively and aggressively (FF5).</p></div>
</div>
<p>Macro factor models (Chen, Roll and Ross 1986) take another route: the factors are the growth of industrial production, expected and unexpected inflation, and unexpected changes in risk spreads. These have a clear economic interpretation but cannot be traded directly. A word of caution: the behaviour of factors can change over time and from country to country. The size premium, for example, even changed sign in Japan, and results based on US data are often weaker in other markets. <b>Survivorship bias</b> can also bias estimated premiums upwards if we examine only the successful markets and companies.</p>
<h3>Risk or mispricing?</h3>
<p>Two explanations compete. According to the <b>rational</b> one, small and value companies really are riskier (for example, they are weaker in bad times and have more difficulty getting finance), and this is why they earn a premium. According to the <b>behavioural</b> one, investors overreact to past growth: they overprice “glamour” companies and underprice boring value companies, and the difference in returns is the slow correction of the error. Value shares, for example, react more favourably to earnings announcements, which supports the mispricing view.</p>
</section>

<section class="sec" id="fk-befektetes">
<h2><span class="num">8</span>Factor investing (smart beta)</h2>
<p>Our understanding of where portfolio returns come from has developed in three stages. In the 1960s and 70s the whole return was regarded as the merit of the active manager. After the CAPM, the market return could be obtained with cheap passive index funds, and only the remainder counted as alpha. Today we know that a large part of this remainder is systematic factor return, which can also be obtained with rule-based, transparent indices. This is <b>factor investing</b>.</p>
<div class="tiles">
  <div class="tile t1"><b>Factor-mimicking portfolio</b><p>A long–short portfolio with unit exposure to one factor and zero exposure to every other source of risk. It is rebalanced regularly (monthly, weekly) and covers a very broad universe of at least 100 shares.</p></div>
  <div class="tile t2"><b>Equal or value weighting?</b><p>With equal weighting every share has the same weight, which overweights small companies. With value weighting the weight is proportional to market capitalisation, which follows the market better and is cheaper to trade.</p></div>
</div>
<p>Estimating the factor loadings of a fund or ETF shows what risk we are really buying. The high alpha of an “active” fund often disappears if we also include the size, value and momentum factors in the regression: it turns out that the return came from factor exposure that can be bought cheaply.</p>
</section>

<section class="sec" id="fk-szotar">
<h2><span class="num">9</span>Glossary</h2>
<div class="glossary">
  <div><b>Factor</b><i>common source of risk</i><p>A non-diversifiable source of risk that moves the returns of many securities at once.</p></div>
  <div><b>Factor loading</b><i>factor exposure</i><p>The sensitivity of the security to the given factor: the regression coefficient.</p></div>
  <div><b>Factor premium</b><i>factor risk premium, λ</i><p>The expected excess return for one unit of factor exposure.</p></div>
  <div><b>Well-diversified portfolio</b><i>negligible idiosyncratic risk</i><p>It consists of so many assets with small weights that its idiosyncratic risk is negligible.</p></div>
  <div><b>SMB</b><i>small minus big</i><p>Size factor: the return of small companies minus that of large companies.</p></div>
  <div><b>HML</b><i>high minus low</i><p>Value factor: the return of companies with a high book-to-market ratio minus that of companies with a low one.</p></div>
  <div><b>Long–short portfolio</b><i>zero-investment portfolio</i><p>We buy one side and short the other; the net investment is zero.</p></div>
  <div><b>Attenuation bias</b><i>errors in variables</i><p>If an explanatory variable is measured with noise, the estimate of the slope is biased towards zero.</p></div>
</div>
</section>

<section class="sec" id="fk-hibak">
<h2><span class="num">10</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “The APT is an equilibrium model, like the CAPM.”</b><p class="ok">✓ The APT follows from the absence of arbitrage; it needs neither equilibrium nor mean–variance decisions.</p></div>
  <div class="bad"><b>✗ “The FF3 beta is the same as the CAPM beta.”</b><p class="ok">✓ With other explanatory variables present the market coefficient also changes, if the market is correlated with SMB or HML and the share loads on them.</p></div>
  <div class="bad"><b>✗ “A negative HML loading is a wrong estimate.”</b><p class="ok">✓ For growth shares it is natural: their book-to-market ratio is low.</p></div>
  <div class="bad"><b>✗ “The APT is exact for every single share.”</b><p class="ok">✓ It is exact for well-diversified portfolios; a few individual assets can deviate, because that does not create arbitrage.</p></div>
  <div class="bad"><b>✗ “If the SML is flat in the test, beta certainly does not matter.”</b><p class="ok">✓ The measurement error of the estimated beta flattens the SML by itself. The test has to be done with portfolios (Fama–MacBeth).</p></div>
</div>
</section>

<section class="sec" id="fk-quiz">
<h2><span class="num">11</span>Practice questions</h2>
<div class="quiz">
<details><summary>Portfolio X has a beta of 1.2 and an expected return of 10%. For portfolio Y they are 2 and 25%. $r_f = 4\%$, $E(r_M) = 9\%$. Which one is on the SML, and what would you do?</summary>
<div class="ans">SML: $4\% + \beta\cdot5\%$. X: $4\% + 1.2\cdot5\% = 10\%$, so it is on the line. Y: $4\% + 2\cdot5\% = 14\% &lt; 25\%$, so it is underpriced (above the SML). If it is well diversified: we buy Y and short a combination with a beta of 2 (200% market, −100% risk-free, i.e. a loan). The position with zero beta and zero investment earns an expected $25\% - 14\% = 11\%$.</div></details>
<details><summary>Well-diversified portfolio A has a beta of 1 and an expected return of 10%, $r_f = 4\%$. Portfolio C has a beta of 0.5 and an expected return of 6%. Is there arbitrage?</summary>
<div class="ans">Yes. D = 50% A + 50% risk-free: beta 0.5, expected return 7%. We short C and buy D: zero investment, zero beta, $+1\%$.</div></details>
<details><summary>The FF3 loadings of a share: $\beta_M = 1.1$, $s = 0.5$, $h = -0.4$. Market premium 6%, SMB premium 2%, HML premium 3%, $r_f = 3\%$. What is the expected return?</summary>
<div class="ans">$3\% + 1.1\cdot6\% + 0.5\cdot2\% - 0.4\cdot3\% = 3\% + 6.6\% + 1\% - 1.2\% = 9.4\%$. It behaves like a small growth company.</div></details>
<details><summary>What does it mean if $\alpha$ is significantly positive in the FF3 regression of a fund?</summary>
<div class="ans">The fund achieved an extra return over and above its market, size and value exposure; the model does not explain this (it is either genuine manager performance or an omitted factor, for example momentum).</div></details>
<details><summary>How are SMB and HML constructed?</summary>
<div class="ans">Double sort: 2 groups by size (median), 3 groups by BE/ME (30% / 40% / 30%). SMB = the average of the three small portfolios minus that of the three big ones. HML = the average of the two value portfolios minus the average of the two growth ones.</div></details>
<details><summary>Why is the slope of the second-step regression biased downwards?</summary>
<div class="ans">Because the explanatory variable (the estimated beta) contains measurement error. The expected value of the slope is $\gamma_1\cdot\text{Var}(\beta)/(\text{Var}(\beta) + \sigma^2_{\text{error}})$, which is smaller than the true one. The intercept is therefore biased upwards.</div></details>
<details><summary>Two factors: $\beta_1 = 1$, $\beta_2 = 0.5$, $\sigma_{F_1} = 4\%$, $\sigma_{F_2} = 3\%$, the factors are uncorrelated, $\sigma(e) = 6\%$. What are the total and the systematic variance?</summary>
<div class="ans">Systematic: $1\cdot0.0016 + 0.25\cdot0.0009 = 0.001825$. Idiosyncratic: $0.0036$. Total: $0.005425$, the standard deviation is $7.37\%$. 34% of the variance is systematic.</div></details>
<details><summary>What is the essence of Roll's critique?</summary>
<div class="ans">The only testable statement of the CAPM is that the market portfolio is mean–variance efficient. The true market portfolio cannot be observed, and a test of the proxy (e.g. the S&amp;P 500) is not a test of the CAPM.</div></details>
</div>
</section>
`;

  // ---------- 1. Variancia-felbontás két faktorral ----------
  function vizVar(root) {
    const f = frame(root, 'Decomposing risk with two factors', 'σ(F₁) = 4%, σ(F₂) = 3% a month. Equally weighted portfolio of shares with the same loadings and independent idiosyncratic risk.');
    const b1 = slider(f.ctr, { label: 'β₁ (GDP)', min: -1, max: 2, step: 0.05, value: 1, format: n2 }, upd);
    const b2 = slider(f.ctr, { label: 'β₂ (interest rate)', min: -1, max: 2, step: 0.05, value: 0.5, format: n2 }, upd);
    const rho = slider(f.ctr, { label: 'Corr(F₁, F₂)', min: -0.9, max: 0.9, step: 0.05, value: 0, format: n2 }, upd);
    const se = slider(f.ctr, { label: 'σ(e) for one share', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Number of shares n', min: 1, max: 100, step: 1, value: 1, format: v => v }, upd);
    const bars = document.createElement('div'); bars.className = 'dbars'; f.plot.appendChild(bars);
    const s1 = 0.04, s2 = 0.03;
    function upd() {
      const v1 = b1.value ** 2 * s1 * s1, v2 = b2.value ** 2 * s2 * s2, vc = 2 * b1.value * b2.value * rho.value * s1 * s2, ve = se.value ** 2 / n.value;
      const tot = v1 + v2 + vc + ve, mx = Math.max(v1, v2, Math.abs(vc), ve, tot, 1e-9);
      const rows = [['β₁² σ²(F₁)', v1], ['β₂² σ²(F₂)', v2], ['2β₁β₂ Cov', vc], ['σ²(e) / n', ve], ['Total variance', tot]];
      bars.innerHTML = rows.map(([l, v], k) => dbar(l, v, mx, (v * 1e4).toFixed(1) + ' ‱', k === 4)).join('');
      const sys = v1 + v2 + vc;
      f.out.innerHTML = `<span>Standard deviation: <b>${p2(Math.sqrt(Math.max(tot, 0)))}</b></span><span>Systematic share: <b>${p0(tot > 0 ? sys / tot : 0)}</b></span>`;
      explain(f.calc, null, [
        ['The own contribution of each factor is the square of the beta times the variance of the factor:', String.raw`\beta_1^2\sigma_{F_1}^2 = ${FP(b1.value)}^2\cdot 0.04^2 = ${F(v1 * 1e4, 2)}\cdot 10^{-4}, \qquad \beta_2^2\sigma_{F_2}^2 = ${FP(b2.value)}^2\cdot 0.03^2 = ${F(v2 * 1e4, 2)}\cdot 10^{-4}`],
        ['The cross term comes from the co-movement of the two factors. Its sign depends on the signs of the two betas and of the correlation:', String.raw`2\beta_1\beta_2\,\rho\,\sigma_{F_1}\sigma_{F_2} = 2\cdot ${FP(b1.value)}\cdot ${FP(b2.value)}\cdot ${FP(rho.value)}\cdot 0.04\cdot 0.03 = ${F(vc * 1e4, 2)}\cdot 10^{-4}`],
        [`In an equally weighted portfolio of ${n.value} independent shares the idiosyncratic variance falls to 1/${n.value} of its value, because independent errors largely cancel each other out:`, String.raw`\frac{\sigma^2(e)}{n} = \frac{${F(se.value, 3)}^2}{${n.value}} = ${F(ve * 1e4, 2)}\cdot 10^{-4}`],
        ['Adding these up we get the total variance, and its square root is the standard deviation:', String.raw`\sigma^2 = ${F(tot * 1e4, 2)}\cdot 10^{-4} \;\Rightarrow\; \sigma = ${Pc(Math.sqrt(Math.max(tot, 0)))}`],
        [n.value === 1 ? 'Increase the number of shares: the idiosyncratic part disappears quickly, but the risk from the factors stays exactly the same. This cannot be diversified away, which is why it can earn a premium.'
          : `With ${n.value} shares, ${p0(tot > 0 ? sys / tot : 0)} of the risk is already systematic. This part cannot be reduced by diversification, only through the betas.`, null],
      ]);
    }
    upd();
  }

  // eltérő előjelű vízszintes sáv (középen a nulla)
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / mx * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? `right:50%` : `left:50%`};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // ---------- 2. APT arbitrázs ----------
  function vizArb(root) {
    const f = frame(root, 'Arbitrage with one factor', 'Well-diversified portfolio A: β = 1, E(r) = 10%; r_f = 4%. Set the beta and the expected return of portfolio C.');
    const bc = slider(f.ctr, { label: 'β_C', min: 0, max: 2, step: 0.05, value: 0.5, format: n2 }, upd);
    const ec = slider(f.ctr, { label: 'E(r_C)', min: 0.02, max: 0.18, step: 0.0025, value: 0.06, format: p2 }, upd);
    const rf = 0.04, eA = 0.10, lam = eA - rf;
    function upd() {
      const b = bc.value, eD = rf + b * lam, gap = ec.value - eD;
      draw(f.plot, {
        width: 520, height: 380,
        x: { domain: [0, 2], label: 'Factor beta', format: n2, ticks: 5 },
        y: { domain: [0, 0.18], label: 'Expected return', format: p0 },
        legend: [{ label: 'APT line', color: C1 }, { label: 'C', color: C2, point: true }, { label: 'D = mixture of A and r_f', color: C3, point: true }],
        series: [{ type: 'line', data: [[0, rf], [2, rf + 2 * lam]], color: C1, name: 'APT line' },
          { type: 'segment', from: [b, ec.value], to: [b, eD], color: MUTED, dash: '4 3' },
          { type: 'points', data: [[0, rf], [1, eA]], color: C1, r: 5, name: 'r_f and A' },
          { type: 'points', data: [[b, eD]], color: C3, r: 7, name: 'D' }, { type: 'points', data: [[b, ec.value]], color: C2, r: 7, name: 'C' }],
        labels: [{ x: 1, y: eA, text: 'A' }, { x: 0, y: rf, text: 'r_f' }, { x: b, y: ec.value, text: 'C', bold: true }, { x: b, y: eD, text: 'D' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>β = ${n2(p[0])}<br>E(r) = ${p2(p[1])}`,
      });
      f.out.innerHTML = Math.abs(gap) < 0.0005 ? '<span>C is on the line: <b>no arbitrage</b>.</span>'
        : `<span>${gap < 0 ? 'C is <b>overpriced</b> (low return): short C, buy D.' : 'C is <b>underpriced</b> (high return): buy C, short D.'}</span><span>Certain profit: <b>${p2(Math.abs(gap))}</b></span>`;
      explain(f.calc, null, [
        ['The premium of the factor can be read from portfolio A, because its beta is 1:', String.raw`\lambda = \frac{E(r_A) - r_f}{\beta_A} = \frac{10\% - 4\%}{1} = 6\%`],
        [`We build portfolio D with the same beta as C: a weight of w = ${n2(b)} in A, the rest in the risk-free asset${b > 1 ? ' (a negative weight means borrowing)' : ''}:`, String.raw`\beta_D = w\cdot 1 + (1-w)\cdot 0 = ${F(b)} \;\Rightarrow\; E(r_D) = ${F(b)}\cdot 10\% + ${FP(1 - b)}\cdot 4\% = ${Pc(eD)}`],
        ['D carries the same factor risk as C. The arbitrage position buys one and shorts the other, so both its net investment and its beta are zero:', String.raw`\beta_{\text{arb}} = ${F(b)} - ${F(b)} = 0`],
        [Math.abs(gap) < 0.0005 ? 'The two expected returns are equal, so there is no riskless profit: C is priced consistently.' : 'The certain return of the position is the difference between the two expected returns (a well-diversified portfolio has no idiosyncratic risk to spoil it):',
          Math.abs(gap) < 0.0005 ? null : String.raw`|E(r_C) - E(r_D)| = |${Pc(ec.value)} - ${Pc(eD)}| = ${Pc(Math.abs(gap))}`],
        ['Because anyone can do this, the pressure moves the price of C until its return gets onto the line: this gives the pricing equation of the APT.', String.raw`E(r_C) = r_f + \beta_C\,\lambda = 4\% + ${F(b)}\cdot 6\% = ${Pc(eD)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. SMB és HML a 2×3 portfólióból ----------
  function vizFF(root) {
    const f = frame(root, 'SMB and HML in one month, from the six portfolios', 'Illustrative monthly returns. The sliders set the strength of the size and value effects; the cells also contain small individual deviations.');
    const m = slider(f.ctr, { label: 'Market this month', min: -0.06, max: 0.06, step: 0.0025, value: 0.01, format: p2 }, upd);
    const sz = slider(f.ctr, { label: 'Size effect (small − big)', min: -0.03, max: 0.03, step: 0.001, value: 0.006, format: p1 }, upd);
    const vl = slider(f.ctr, { label: 'Value effect (value − growth)', min: -0.03, max: 0.03, step: 0.001, value: 0.008, format: p1 }, upd);
    const grid = document.createElement('div'); grid.className = 'ffgrid'; f.plot.appendChild(grid);
    const noise = { SV: 0.003, SN: -0.002, SG: 0.001, BV: -0.001, BN: 0.002, BG: -0.003 };
    function upd() {
      const r = {};
      ['S', 'B'].forEach(a => ['V', 'N', 'G'].forEach(b => { r[a + b] = m.value + (a === 'S' ? 1 : -1) * sz.value / 2 + (b === 'V' ? 1 : b === 'G' ? -1 : 0) * vl.value / 2 + noise[a + b]; }));
      const smb = (r.SV + r.SN + r.SG) / 3 - (r.BV + r.BN + r.BG) / 3, hml = (r.SV + r.BV) / 2 - (r.SG + r.BG) / 2;
      const cell = k => `<div class="ffc ${k[1] === 'V' ? 'v' : k[1] === 'G' ? 'g' : 'n'}"><b>${k}</b><span>${p2(r[k])}</span></div>`;
      grid.innerHTML = `<div></div><div class="ffh">Value<br><small>high BE/ME, top 30%</small></div><div class="ffh">Neutral<br><small>middle 40%</small></div><div class="ffh">Growth<br><small>low BE/ME, bottom 30%</small></div>
        <div class="ffh">Small<br><small>below the median</small></div>${cell('SV')}${cell('SN')}${cell('SG')}
        <div class="ffh">Big<br><small>above the median</small></div>${cell('BV')}${cell('BN')}${cell('BG')}`;
      f.out.innerHTML = `<span>SMB = <b>${p2(smb)}</b></span><span>HML = <b>${p2(hml)}</b></span>`;
      const P = v => Pc(v, 2), PPx = v => PP(v, 2);
      explain(f.calc, null, [
        ['SMB is the average return of the three small portfolios minus that of the three big ones. The value groups appear on both sides, so the value effect drops out:', String.raw`\tfrac13(${P(r.SV)} + ${PPx(r.SN)} + ${PPx(r.SG)}) - \tfrac13(${P(r.BV)} + ${PPx(r.BN)} + ${PPx(r.BG)})`],
        ['Calculating the two averages:', String.raw`\text{SMB} = ${P((r.SV + r.SN + r.SG) / 3)} - ${PPx((r.BV + r.BN + r.BG) / 3)} = ${P(smb)}`],
        ['HML is the average of the two value portfolios minus that of the two growth portfolios. Small and big appear on both sides, so the size effect drops out:', String.raw`\text{HML} = \tfrac12(${P(r.SV)} + ${PPx(r.BV)}) - \tfrac12(${P(r.SG)} + ${PPx(r.BG)}) = ${P((r.SV + r.BV) / 2)} - ${PPx((r.SG + r.BG) / 2)} = ${P(hml)}`],
        ['Notice that the market move (the slider) does not change either factor: both are long–short differences, so the common market part drops out. This is why the three factors carry roughly independent information in the FF regression.', null],
      ]);
    }
    upd();
  }

  // ---------- 4. Elvárt hozam felbontása ----------
  function vizPrem(root) {
    const f = frame(root, 'Expected excess return from the factor contributions', 'Illustrative annual premiums: market 6%, SMB 2%, HML 3%; r_f = 3%.');
    const bm = slider(f.ctr, { label: 'β_M', min: 0, max: 2, step: 0.05, value: 1.1, format: n2 }, upd);
    const s = slider(f.ctr, { label: 's (size)', min: -0.6, max: 1.2, step: 0.05, value: 0.5, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'h (value)', min: -0.8, max: 1, step: 0.05, value: -0.4, format: n2 }, upd);
    const bars = document.createElement('div'); bars.className = 'dbars'; f.plot.appendChild(bars);
    const MRP = 0.06, SP = 0.02, HP = 0.03, RF = 0.03;
    const presets = document.createElement('div'); presets.className = 'controls';
    [['Large growth', [1.05, -0.25, -0.45]], ['Small value', [1.0, 0.9, 0.7]], ['Market index', [1, 0, 0]], ['Defensive value', [0.7, -0.1, 0.5]]].forEach(([l, v]) => {
      const bt = document.createElement('button'); bt.className = 'btn'; bt.textContent = l;
      bt.addEventListener('click', () => { bm.value = v[0]; s.value = v[1]; h.value = v[2]; upd(); }); presets.appendChild(bt);
    });
    f.ctr.after(presets);
    function upd() {
      const cm = bm.value * MRP, cs = s.value * SP, ch = h.value * HP, tot = cm + cs + ch, mx = Math.max(Math.abs(cm), Math.abs(cs), Math.abs(ch), Math.abs(tot), 0.01);
      bars.innerHTML = [['Market: β_M · 6%', cm], ['Size: s · 2%', cs], ['Value: h · 3%', ch], ['Total excess return', tot]].map(([l, v], k) => dbar(l, v, mx, p2(v), k === 3)).join('');
      f.out.innerHTML = `<span>Expected return: <b>${p2(RF + tot)}</b></span><span>Based on the market beta alone: <b>${p2(RF + cm)}</b></span>`;
      explain(f.calc, null, [
        ['The contribution of each factor is the loading times the premium of the factor:', String.raw`${F(bm.value)}\cdot 6\% = ${Pc(cm)}, \qquad ${FP(s.value)}\cdot 2\% = ${Pc(cs)}, \qquad ${FP(h.value)}\cdot 3\% = ${Pc(ch)}`],
        ['The expected excess return is the sum of these, and the expected return adds the risk-free rate to it:', String.raw`E(r_i) = 3\% + ${Pc(cm)} + ${PP(cs)} + ${PP(ch)} = ${Pc(RF + tot)}`],
        [Math.abs(cs + ch) < 0.0005 ? 'The size and value contributions add up to zero, so here FF3 and the calculation with the market beta alone give the same result.'
          : `Together the size and value exposures change the ${p2(RF + cm)} obtained from the market beta alone by ${cs + ch > 0 ? '+' : ''}${p2(cs + ch)}. ${ch < 0 ? 'The negative h (growth character) reduces the expected return.' : ch > 0 ? 'The positive h (value character) increases the expected return.' : ''}`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Regresszió szimulált adatokon ----------
  function ols(X, y) {
    const k = X[0].length, n = y.length, A = Array.from({ length: k }, () => new Array(2 * k).fill(0)), Xty = new Array(k).fill(0);
    for (let t = 0; t < n; t++) for (let i = 0; i < k; i++) { Xty[i] += X[t][i] * y[t]; for (let j = 0; j < k; j++) A[i][j] += X[t][i] * X[t][j]; }
    for (let i = 0; i < k; i++) A[i][k + i] = 1;
    for (let c = 0; c < k; c++) { // Gauss–Jordan, részleges főelemkiválasztással
      let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c] || 1e-12;
      for (let j = 0; j < 2 * k; j++) A[c][j] /= d;
      for (let r = 0; r < k; r++) if (r !== c) { const m = A[r][c]; for (let j = 0; j < 2 * k; j++) A[r][j] -= m * A[c][j]; }
    }
    const inv = A.map(r => r.slice(k)), b = inv.map(r => r.reduce((s, v, j) => s + v * Xty[j], 0));
    let sse = 0, ybar = y.reduce((a, v) => a + v, 0) / n, sst = 0;
    for (let t = 0; t < n; t++) { const e = y[t] - X[t].reduce((s, v, j) => s + v * b[j], 0); sse += e * e; sst += (y[t] - ybar) ** 2; }
    const s2 = sse / (n - k);
    return { b, se: inv.map((r, i) => Math.sqrt(Math.max(s2 * r[i], 0))), r2: 1 - sse / sst, s2 };
  }

  function vizReg(root) {
    const f = frame(root, 'FF3 regression on simulated monthly data', 'True model: α = 0, β_M = 1. You set the size and value loadings; the factors and the error term are random.');
    const s = slider(f.ctr, { label: 'True s', min: -0.5, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'True h', min: -0.8, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const se = slider(f.ctr, { label: 'σ(e) monthly', min: 0.005, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const T = slider(f.ctr, { label: 'Number of months T', min: 24, max: 600, step: 12, value: 120, format: v => v }, upd);
    let seed = 7;
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'New sample';
    btn.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9); upd(); }); f.ctr.appendChild(btn);
    const tbl = document.createElement('div'); f.plot.appendChild(tbl);
    function upd() {
      const R = rng(seed), X = [], X1 = [], y = [];
      for (let t = 0; t < T.value; t++) {
        const mk = 0.006 + 0.045 * normal(R), smb = 0.002 + 0.03 * normal(R), hml = 0.003 + 0.03 * normal(R) - 0.2 * (mk - 0.006);
        y.push(1 * mk + s.value * smb + h.value * hml + se.value * normal(R)); X.push([1, mk, smb, hml]); X1.push([1, mk]);
      }
      const ff = ols(X, y), capm = ols(X1, y), names = ['α (monthly)', 'β_M', 's', 'h'], truth = [0, 1, s.value, h.value];
      tbl.innerHTML = `<table class="t"><tr><th>Coefficient</th><th>True</th><th>Estimated</th><th>Std. error</th><th>t-stat</th></tr>
        ${ff.b.map((b, i) => `<tr><td>${names[i]}</td><td>${i === 0 ? p2(0) : n2(truth[i])}</td><td><b>${i === 0 ? p2(b) : n3(b)}</b></td><td>${i === 0 ? p2(ff.se[i]) : n3(ff.se[i])}</td><td>${num(1)(b / ff.se[i])}</td></tr>`).join('')}</table>`;
      const R2 = [['CAPM R²', capm.r2], ['FF3 R²', ff.r2]];
      tbl.insertAdjacentHTML('beforeend', `<div class="hbars">${R2.map(([l, v]) => `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${(Math.max(v, 0) * 100).toFixed(1)}%"></i></span><span class="hb-v">${p0(v)}</span></div>`).join('')}</div>`);
      f.out.innerHTML = `<span>CAPM beta on the same data: <b>${n3(capm.b[1])}</b></span><span>CAPM alpha: <b>${p2(capm.b[0])}</b> a month</span>`;
      const [a, bM, bs, bh] = ff.b;
      explain(f.calc, null, [
        ['The estimated equation for the monthly excess return:', String.raw`\hat r_{it} - r_{ft} = ${Pc(a, 3)} + ${F(bM, 3)}\,(r_{Mt} - r_{ft}) + ${FP(bs, 3)}\,\text{SMB}_t + ${FP(bh, 3)}\,\text{HML}_t`],
        [`The t-statistic of the size loading is the ratio of the estimate to the standard error. ${Math.abs(bs / ff.se[2]) > 2 ? 'Because |t| > 2, the loading is significant.' : 'Because |t| < 2, the loading cannot be distinguished from zero.'}`, String.raw`t_s = \frac{\hat s}{\text{se}(\hat s)} = \frac{${F(bs, 3)}}{${F(ff.se[2], 3)}} = ${F(bs / ff.se[2], 1)}`],
        [`The precision of the estimate improves with the sample size: the standard error is roughly proportional to 1/√T. With ${T.value} months the standard error of the estimate of h is ${n3(ff.se[3])}; with four times as much data it would be about half.`, String.raw`\text{se}(\hat h) \approx \frac{\sigma(e)}{\sqrt{T}\,\sigma(\text{HML})} = \frac{${F(se.value, 3)}}{\sqrt{${T.value}}\cdot 0.03} \approx ${F(se.value / (Math.sqrt(T.value) * 0.03), 3)}`],
        [`R² is the share of the variance explained. The CAPM explains ${p0(capm.r2)}, FF3 ${p0(ff.r2)}. ${s.value === 0 && h.value === 0 ? 'Because the true s and h are zero, the two extra factors add hardly anything.' : 'The difference comes from the SMB and HML exposure, which the CAPM sweeps into the error term.'}`, String.raw`R^2 = 1 - \frac{\sum_t \hat e_t^2}{\sum_t (y_t - \bar y)^2}`],
        [`Look at the CAPM beta (${n3(capm.b[1])}): it differs from 1 because in the simulation HML is slightly negatively correlated with the market, and part of the effect of the omitted factor goes into the market beta (omitted variable bias); random sampling error adds to this.`, null],
      ]);
    }
    upd();
  }

  // ---------- 6. Attenuáció a második lépésben ----------
  function vizAtt(root) {
    const f = frame(root, 'Second step: measurement error in beta flattens the SML', '30 assets; the true relationship is E(r) − r_f = β · 6%. The horizontal axis shows the estimated beta.');
    const sm = slider(f.ctr, { label: 'Error of the beta estimate (std. dev.)', min: 0, max: 0.6, step: 0.02, value: 0.3, format: n2 }, upd);
    let seed = 3;
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'New sample';
    btn.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9); upd(); }); f.ctr.appendChild(btn);
    function upd() {
      const R = rng(seed), pts = [], lam = 0.06;
      const tb = [];
      for (let i = 0; i < 30; i++) { const b = 0.4 + 1.2 * i / 29; tb.push(b); }
      const vb = tb.reduce((s, b) => s + (b - 1) ** 2, 0) / 30;
      for (let i = 0; i < 30; i++) { const b = tb[i], ret = lam * b + 0.006 * normal(R), bh = b + sm.value * normal(R); pts.push([bh, ret]); }
      const mx = pts.reduce((s, p) => s + p[0], 0) / 30, my = pts.reduce((s, p) => s + p[1], 0) / 30;
      const sxy = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0), sxx = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
      const g1 = sxy / sxx, g0 = my - g1 * mx, att = vb / (vb + sm.value ** 2);
      const xs = pts.map(p => p[0]), lo = Math.min(0, ...xs), hi = Math.max(2, ...xs);
      draw(f.plot, {
        x: { domain: [lo, hi], label: 'Estimated beta', format: n2 },
        y: { domain: [Math.min(0, ...pts.map(p => p[1])), Math.max(0.12, ...pts.map(p => p[1]))], label: 'Average excess return', format: p0 },
        legend: [{ label: 'True SML', color: C1 }, { label: 'Estimated (step 2)', color: C2 }, { label: 'Assets', color: MUTED, point: true }],
        series: [{ type: 'line', data: [[lo, lam * lo], [hi, lam * hi]], color: C1, name: 'True SML' }, { type: 'line', data: [[lo, g0 + g1 * lo], [hi, g0 + g1 * hi]], color: C2, dash: '6 4', name: 'Estimated' },
          { type: 'points', data: pts, color: MUTED, r: 4, name: 'Asset' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>estimated β = ${n2(p[0])}<br>${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>Estimated slope γ₁: <b>${p2(g1)}</b> (true 6%)</span><span>Intercept γ₀: <b>${p2(g0)}</b> (true 0%)</span>`;
      explain(f.calc, null, [
        ['The OLS slope of the second step is the covariance divided by the variance of the estimated betas:', String.raw`\hat\gamma_1 = \frac{\sum (\hat b_i - \bar{\hat b})(\bar r_i - \bar{\bar r})}{\sum (\hat b_i - \bar{\hat b})^2} = ${Pc(g1)}`],
        ['The estimated beta is the true beta plus noise. The noise increases the denominator (the dispersion of the betas) but not the numerator, because it is unrelated to the return. The slope is therefore expected to be a fraction of the true value:', String.raw`E(\hat\gamma_1) \approx \gamma_1\cdot\frac{\text{Var}(\beta)}{\text{Var}(\beta) + \sigma^2_{\text{error}}} = 6\%\cdot\frac{${F(vb, 3)}}{${F(vb, 3)} + ${F(sm.value ** 2, 3)}} = ${Pc(lam * att)}`],
        ['The regression line passes through the averages, so if the slope is smaller, the intercept will be larger:', String.raw`\hat\gamma_0 = \bar{\bar r} - \hat\gamma_1\,\bar{\hat b} = ${Pc(my)} - ${Pc(g1)}\cdot ${F(mx)} = ${Pc(g0)}`],
        [sm.value === 0 ? 'Without measurement error the estimated line coincides with the true SML, apart from the noise in the returns.' : 'The early CAPM tests saw the same thing: too flat an SML, too high an intercept. Sorting into portfolios (Fama–MacBeth) reduces the measurement error but keeps the dispersion of the betas, so the fraction gets close to 1.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['bnp/faktor'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        SMB: ['SMB (Small Minus Big)', 'Size factor: the return on the portfolio of small companies minus that of large ones.'],
        HML: ['HML (High Minus Low)', 'Value factor: the return of companies with a high book-to-market ratio (value) minus that of companies with a low one (growth).'],
        s: ['Size loading (s)', 'The sensitivity of the share to the SMB factor. Positive: it behaves like a small company.'],
        h: ['Value loading (h)', 'The sensitivity of the share to the HML factor. Positive: value, negative: growth character.'],
        lam: ['Factor premium (λ)', 'The expected excess return for one unit of factor exposure.'],
        F: ['Factor (F)', 'The unexpected change in the common risk factor; its expected value is 0.'],
        e: ['Idiosyncratic return (e)', 'The firm-specific, diversifiable surprise.'],
        gamma: ['γ (second step)', 'The coefficients of the cross-sectional regression: γ₀ is the intercept, γ₁ the price of beta.'],
        GDP: ['GDP factor', 'The unexpected change in economic growth.'], IR: ['Kamatfaktor (IR)', 'The unexpected change in the interest rate.'],
        b: ['Estimated beta (b)', 'The beta obtained from the time-series regression of the first step.'],
      },
      symbols: [
        [String.raw`\\text\{SMB\}(?:_t)?`, 'SMB'], [String.raw`\\text\{HML\}(?:_t)?`, 'HML'],
        [String.raw`\\text\{GDP\}`, 'GDP'], [String.raw`\\text\{IR\}`, 'IR'],
        [String.raw`\\lambda(?:_\{?[0-9K]\}?)?`, 'lam'], [String.raw`\\gamma_[0-9]`, 'gamma'], [String.raw`\\hat\\gamma_[0-9]`, 'gamma'],
        [String.raw`(?<![A-Za-z\\{])s_i`, 's'], [String.raw`(?<![A-Za-z\\{])h_i`, 'h'], [String.raw`(?<![A-Za-z\\{])b_i`, 'b'],
        [String.raw`(?<![A-Za-z\\{])F_?\{?[0-9K]?\}?(?![A-Za-z])`, 'F'], [String.raw`(?<![A-Za-z\\{])e_\{?i`, 'e'],
      ],
      terms: [
        ['factor loading', 'Factor loading', 'The sensitivity of the security to a factor (regression coefficient).'],
        ['factor premium', 'Factor premium', 'The expected excess return for one unit of factor exposure.'],
        ['well-diversified', 'Well-diversified portfolio', 'It consists of so many assets with small weights that its idiosyncratic risk is negligible.'],
        ['arbitrage', 'Arbitrage', 'A riskless profit without own capital.'],
        ['factor portfolio', 'Factor portfolio', 'A well-diversified portfolio with a beta of 1 on one factor and 0 on the others.'],
        ['long–short', 'Long–short portfolio', 'Buying one side and shorting the other; the net investment is zero.'],
        ['momentum', 'Momentum', 'The difference between the returns of recent winners and losers (UMD/WML).'],
        ['attenuation', 'Attenuation bias', 'If an explanatory variable is measured with noise, the slope is biased towards zero.'],
        ['survivorship bias', 'Survivorship bias', 'If we examine only the surviving markets and companies, we overestimate returns.'],
        ['factor investing', 'Factor investing (smart beta)', 'A rule-based, transparent portfolio that buys a targeted factor exposure.'],
        ['ICAPM', 'ICAPM (Merton, 1973)', 'Multi-period CAPM: several betas are priced because investors hedge against changes in investment opportunities.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizVar(c.querySelector('#viz-var')); vizArb(c.querySelector('#viz-arb')); vizFF(c.querySelector('#viz-ff'));
      vizPrem(c.querySelector('#viz-prem')); vizReg(c.querySelector('#viz-reg')); vizAtt(c.querySelector('#viz-att'));
      wireJumps(c);
    },
  };
})();
