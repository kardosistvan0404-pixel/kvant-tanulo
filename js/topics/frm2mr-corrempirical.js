/* FRM Part II · Market Risk · Empirical Properties of Correlation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const path = (sd, n, a, mu, s) => { const R = rng(sd), P0 = [mu]; for (let i = 0; i < n; i++) P0.push(Math.max(-0.1, Math.min(0.9, P0[i] + a * (mu - P0[i]) + s * normal(R)))); return P0; };
  function vizSt(root) {
    const f = frame(root, 'Correlation and the state of the economy', 'Average pairwise correlation of the 30 Dow Jones shares, monthly, 1972–2017 (approximate averages of a published study).');
    let k = 'Level'; ['Level', 'Volatility of correlation'].forEach(n => button(f, n, () => { k = n; upd(); }));
    function upd() {
      const L = [27, 33, 37], V = [71, 83, 80], D = k === 'Level' ? L : V;
      f.plot.innerHTML = bars([['Expansion (growth above 3.5%)', C1], ['Normal (0 to 3.5%)', C4], ['Recession (two negative quarters)', C2]].map((x, i) => ({ label: x[0], w: D[i] * (k === 'Level' ? 2 : 1), color: x[1], text: D[i] + '%' })));
      f.out.innerHTML = `<span><b>${k === 'Level' ? 'Lowest in booms, highest in recessions' : 'Lowest in booms; in normal times and recessions both high'}</b></span>`;
      explain(f.calc, k === 'Level' ? [['In booms the fate of each company decides (idiosyncratic factors); in recessions the common factor: everything falls. Diversification helps least when it is needed most.', null], ['Example, 10 equally weighted shares with volatility 30%:', T`\sigma_P = 30\%\sqrt{\tfrac{1}{10} + \tfrac{9}{10}\rho}:\quad \rho = 0.27:\ ${P(0.3 * Math.sqrt(0.1 + 0.9 * 0.27), 1)};\quad \rho = 0.37:\ ${P(0.3 * Math.sqrt(0.1 + 0.9 * 0.37), 1)}`]] : [['Correlation volatility is measured like share volatility, as the relative fluctuation of the monthly values. Level and volatility are positively related: high correlations also fluctuate more, but in recessions they stay high without much additional fluctuation.', null]]);
    }
    upd();
  }

  function vizMr(root) {
    const f = frame(root, 'Mean reversion of correlation', 'Simulated monthly correlation with long-term mean 0.35.');
    let sd = 4; button(f, 'New path', () => { sd++; upd(); });
    const a = slider(f.ctr, { label: 'Mean reversion rate a', min: 0, max: 1, step: 0.05, value: 0.8, format: n2 }, upd);
    const s0x = slider(f.ctr, { label: 'Correlation today', min: 0, max: 0.8, step: 0.05, value: 0.65, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Random fluctuation', min: 0, max: 0.2, step: 0.01, value: 0.08, format: n2 }, upd);
    function upd() {
      const R = rng(sd), P0 = [s0x.value], E = [s0x.value]; for (let i = 0; i < 36; i++) { P0.push(Math.max(-0.1, Math.min(0.95, P0[i] + a.value * (0.35 - P0[i]) + v.value * normal(R)))); E.push(E[i] + a.value * (0.35 - E[i])); }
      draw(f.plot, { height: 200, x: { domain: [0, 36], label: 'Month', format: n0 }, y: { domain: [-0.1, 1], label: 'Correlation', format: n1 }, series: [{ type: 'hline', value: 0.35, color: MUTED }, { type: 'line', data: P0.map((x, i) => [i, x]), color: C1, width: 2.6 }, { type: 'line', data: E.map((x, i) => [i, x]), color: C2, width: 2, dash: true }] });
      f.out.innerHTML = `<span>Expected next month: <b>${n3(E[1])}</b></span><span>After three months: <b>${n3(E[3])}</b></span><span>Autocorrelation (one month): <b>${n2(1 - a.value)}</b></span>`;
      explain(f.calc, [
        ['Discrete Vasicek process:', T`S_t - S_{t-1} = a(\mu - S_{t-1}) + \sigma\varepsilon_t`],
        ['Expected next month:', T`${F(s0x.value, 2)} + ${F(a.value, 2)}\,(0.35 - ${F(s0x.value, 2)}) = ${F(E[1], 3)}`],
        ['With a = 1 the deviation disappears at once; with a = 0 there is no pull (random walk).', null],
      ]);
    }
    upd();
  }

  function vizReg(root) {
    const f = frame(root, 'Estimating the mean reversion rate', 'Change of correlation against its previous level.');
    let sd = 2; button(f, 'New data', () => { sd++; upd(); });
    const a = slider(f.ctr, { label: 'True rate a', min: 0, max: 1, step: 0.05, value: 0.8, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Months', min: 24, max: 540, step: 12, value: 300, format: n0 }, upd);
    function upd() {
      const S = path(sd, n.value, a.value, 0.35, 0.1), X = S.slice(0, -1), Y = X.map((x, i) => S[i + 1] - x), mx = mean(X), my = mean(Y), b = X.reduce((q, x, i) => q + (x - mx) * (Y[i] - my), 0) / X.reduce((q, x) => q + (x - mx) ** 2, 0), c = my - b * mx;
      draw(f.plot, { height: 230, x: { domain: [-0.1, 0.9], label: 'Correlation in the previous month', format: n1 }, y: { domain: [-0.6, 0.6], label: 'Change', format: n1 }, series: [{ type: 'points', data: X.map((x, i) => [x, Y[i]]), color: C1, r: 2.6 }, { type: 'line', data: [[-0.1, c - 0.1 * b], [0.9, c + 0.9 * b]], color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Slope: <b>${n3(b)}</b></span><span>Mean reversion: <b>${p1(-b)}</b></span><span>Long-term mean: <b>${n3(-c / b)}</b></span><span>Autocorrelation: <b>${p1(1 + b)}</b></span>`;
      explain(f.calc, [
        ['Regression:', T`S_t - S_{t-1} = \underbrace{a\mu}_{${F(c, 3)}} \underbrace{-a}_{${F(b, 3)}}\,S_{t-1}`],
        ['From this:', T`a = ${F(-b, 3)},\quad \mu = \frac{${F(c, 3)}}{${F(-b, 3)}} = ${F(-c / b, 3)}`],
        ['Mean reversion and one-period autocorrelation always add up to one:', T`${F(-b, 3)} + ${F(1 + b, 3)} = 1`],
      ]);
    }
    upd();
  }

  function vizDist(root) {
    const f = frame(root, 'How are correlations distributed?', 'Stylised shapes. A correlation is limited to −1 to 1, a normal distribution is not.');
    let k = 'Equities'; ['Equities', 'Bonds', 'Default probabilities'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const D = { Equities: [0.35, 0.15, 0.6, 'Johnson SB'], Bonds: [0.42, 0.2, 0.1, 'generalised extreme value (normal almost as good)'], 'Default probabilities': [0.30, 0.2, 0.5, 'Johnson SB'] };
    function upd() {
      const [m, s, g, nm] = D[k], X = linspace(-0.4, 1.1, 120), sb = x => { if (x <= -0.35 || x >= 1) return 0; const u = (x + 0.35) / 1.35, lm = Math.log((m + 0.35) / (1 - m)), d = 1.35 / (s * 4.2), z = d * (Math.log(u / (1 - u)) - lm) + g * 0.2; return d / (1.35 * u * (1 - u)) * Math.exp(-z * z / 2) / 2.5066; }, no = x => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * 2.5066), Y = X.map(sb), Z = X.map(no);
      draw(f.plot, { height: 200, x: { domain: [-0.4, 1.1], label: 'Average correlation', format: n1 }, y: { domain: [0, Math.max(...Y, ...Z) * 1.1], label: 'Density', format: n0 }, legend: [{ label: 'limited (Johnson SB type)', color: C1 }, { label: 'normal', color: MUTED }], series: [{ type: 'line', data: X.map((x, i) => [x, Z[i]]), color: MUTED, width: 2 }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'vline', value: 1, color: C2 }] });
      f.out.innerHTML = `<span>Best fit in the study: <b>${nm}</b></span>`;
      explain(f.calc, [
        ['The Johnson SB distribution has a lower and an upper limit and two shape parameters. Normal, lognormal and beta distributions fitted equity correlations poorly.', null],
        ['Most equity correlations are positive (about three quarters of all pairs). Bond correlations are higher on average and revert more slowly.', null],
      ]);
    }
    upd();
  }

  function vizAc(root) {
    const f = frame(root, 'Autocorrelation at several lags', 'How strongly is correlation today related to that of earlier months?');
    const a = slider(f.ctr, { label: 'Mean reversion rate a', min: 0.05, max: 1, step: 0.05, value: 0.8, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Share of slow movement (second component)', min: 0, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const g = k => (1 - s.value) * (1 - a.value) ** k + s.value * 0.9 ** k;
      f.plot.innerHTML = bars([1, 2, 3, 4, 5, 6, 8, 10].map(k => ({ label: `Lag ${k} months`, w: 100 * g(k), color: k === 1 ? C2 : C1, text: p0(g(k)) })));
      f.out.innerHTML = `<span>Pure Vasicek: 1 − a = <b>${n2(1 - a.value)}</b> at lag 1</span>`;
      explain(f.calc, [
        ['Pure mean reversion gives rapidly falling values:', T`\rho_k = (1-a)^k:\ ${[1, 2, 3].map(k => F((1 - a.value) ** k, 3)).join(',\\ ')}`],
        ['Real data show their highest autocorrelation at a lag of about two months and a slow decline afterwards: a small part of the movement is persistent. One should not rely on complete disappearance after a month.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/corrempirical', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 8',
    title: 'Empirical Properties of Correlation',
    lead: 'Can something as fickle as correlation be predicted? Better than one would think. Forty-five years of data show that it depends on the economic cycle, that it is pulled back to its mean, and that it has a distribution of its own. Whoever models correlation as constant or normal wastes this knowledge.',
    tex: T`S_t - S_{t-1} = \htmlClass{c-beta}{a}\,(\mu_S - S_{t-1}) + \sigma_S\varepsilon_t\qquad \htmlClass{c-prem}{AC} = 1 - \htmlClass{c-beta}{a}`,
    legend: [['c-beta', 'mean reversion rate'], ['c-prem', 'autocorrelation at one period']],
    story: [
      ['ce-st', '<path d="M10 44 C26 10 42 10 54 34 C66 58 80 58 110 16" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="70" cy="52" r="8" fill="var(--hero-accent)"/>', 'Economic states', 'Higher in bad times'],
      ['ce-mr', '<path d="M8 32 H112" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="7 4"/><path d="M10 10 L24 38 L36 24 L48 40 L60 26 L74 38 L88 28 L108 34" fill="none" stroke="currentColor" stroke-width="4.5"/>', 'Mean reversion', 'Pulled back'],
      ['ce-ac', '<path d="M18 54 V12 M36 54 V28 M54 54 V38 M72 54 V44 M90 54 V48 M106 54 V50" stroke="currentColor" stroke-width="8"/><path d="M8 56 H112" stroke="var(--hero-accent)" stroke-width="4"/>', 'Autocorrelation', 'Memory'],
      ['ce-ds', '<path d="M10 54 C26 54 30 12 46 12 C64 12 74 46 100 54" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M102 8 V56" stroke="currentColor" stroke-width="5"/>', 'Distributions', 'With limits'],
    ],
    secs: [
      ['ce-theory', '0. Theory', 'Correlation as a random variable', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Correlation level</b><p>Average of all pairs in a month.</p></div>
<div><b>Correlation volatility</b><p>Fluctuation of this level.</p></div>
<div><b>Mean reversion</b><p>Tendency to return to the long-term mean.</p></div>
<div><b>Mean reversion rate a</b><p>Share of the deviation corrected per period.</p></div>
<div><b>Autocorrelation</b><p>Relation with the variable’s own past.</p></div>
<div><b>Idiosyncratic</b><p>Concerning only one company.</p></div>
<div><b>Goodness of fit</b><p>How well a distribution describes data.</p></div>
<div><b>Johnson SB</b><p>Flexible distribution with two limits.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Gunter Meissner of Hawaii had students evaluate all 30 × 30 correlations of the Dow Jones for every month since 1972: more than 300,000 closing prices. Nassim Taleb had written in 2008 that anything based on correlation was charlatanism. The data show that correlation is unstable but by no means without rules. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: treat correlation like an interest rate</h3>
<p>Interest rates and volatilities also fluctuate around a mean and are modelled with mean reversion. Correlation shows the same behaviour and can be described by the same equation.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. A month of daily data is enough for one value.</b> About 20 observations give an uncertain estimate; part of the fluctuation is estimation noise, and part of the rapid mean reversion too.</p>
<p><b>2. The long-term mean is constant.</b> Since the 1990s index funds and globalisation have probably raised it.</p>
<p><b>3. Results for large US shares</b> need not hold for other markets.</p>
</div>`],
      ['ce-st', '1. Economic states', 'Higher in bad times', T`
<viz vizSt>`],
      ['ce-mr', '2. Mean reversion', 'Pulled back', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Mean reversion exists if</span>$$\frac{\partial(S_t - S_{t-1})}{\partial S_{t-1}} \lt 0$$</div><div class="fcard"><span class="flabel">Regression</span>$$\underbrace{S_t - S_{t-1}}_{Y} = \underbrace{a\mu_S}_{\alpha} \underbrace{-\,a}_{\beta}S_{t-1}$$</div></div>
<viz vizMr>
<viz vizReg>`],
      ['ce-ac', '3. Autocorrelation', 'Memory', T`
<viz vizAc>
<table class="t"><thead><tr><th>Correlations of</th><th>Average level, about</th><th>Mean reversion a month, about</th><th>Autocorrelation</th></tr></thead><tbody>
<tr><td>Equities (Dow)</td><td>35%</td><td>79%</td><td>21%</td></tr>
<tr><td>Bonds</td><td>42%</td><td>26%</td><td>74%</td></tr>
<tr><td>Default probabilities</td><td>30%</td><td>30%</td><td>70%</td></tr>
</tbody></table>`],
      ['ce-ds', '4. Distributions', 'With limits', T`
<viz vizDist>
<p>Does correlation volatility announce recessions? In the study it rose before several recessions, but the lead time varied from one month to several years; not a reliable signal.</p>`],
      ['ce-prac', 'In practice', 'A correlation forecast for next month’s VaR', T`
<ol class="steps">
<li><b>Calculate history</b><span class="who">analyst</span><p>Average correlation of the portfolio’s 25 shares, monthly, 15 years.</p></li>
<li><b>Regression</b><span class="who">quant</span><p>a = 0.70, mean 0.38.</p></li>
<li><b>Take the latest value</b><span class="who">quant</span><p>0.62 after a turbulent month.</p></li>
<li><b>Forecast</b><span class="who">quant</span><p>0.62 + 0.70 · (0.38 − 0.62) = 0.45.</p></li>
<li><b>Check the state</b><span class="who">economist</span><p>Recession expected: mean of recession 0.45 instead of 0.38.</p></li>
<li><b>Decide</b><span class="who">risk manager</span><p>0.50 for VaR, 0.75 for the stress test.</p></li>
<li><b>Scale the matrix</b><span class="who">quant</span><p>All pairs proportionally, keep it positive semidefinite.</p></li>
<li><b>Compare</b><span class="who">validation</span><p>Forecast against outcome every month.</p></li>
</ol>`],
    ],
    viz: { vizSt, vizMr, vizReg, vizAc, vizDist },
    qa: [
      ['How do equity correlations and their volatility behave in different economic states?', 'Correlation levels are lowest during strong growth, since company-specific factors dominate, and highest in recessions, when a common macroeconomic factor pulls everything down. Correlation volatility is lowest in expansions and high in normal times and recessions. Level and volatility are positively related.', ['expansion lowest', 'recession highest', 'positive relationship']],
      ['What is mean reversion, and how is its rate estimated?', 'It is the tendency of a variable to return to its long-term mean: high values are followed by falls and low ones by rises. In the discrete Vasicek model the expected change is a(μ − S). One regresses the change on the previous level; the negative slope is a, and the intercept divided by a is the long-term mean.', ['a(μ − S)', 'regression', 'slope = −a']],
      ['How are mean reversion and autocorrelation related?', 'Autocorrelation measures how strongly a variable depends on its own past. For one period both add up to one: a strong pull to the mean leaves little memory. For equity correlations mean reversion is close to 80% a month and autocorrelation about 20%; for bond and default correlations it is the other way round.', ['sum = 1', 'opposite properties', 'equities 80/20']],
      ['Which distributions fit empirical correlations?', 'Correlations are limited, so a normal distribution is unsuitable in principle. Equity correlations and correlations of default probabilities were best described by the Johnson SB distribution, which has four parameters and two limits. For bond correlations the generalised extreme value distribution was best, with the normal distribution close behind.', ['Johnson SB', 'GEV for bonds', 'normal unsuitable for equities']],
      ['What follows from these properties for risk management?', 'Correlations from calm years underestimate risk in a recession, so stress tests should use higher values. The latest value should not be extrapolated but be pulled towards the mean, more quickly for equities than for bonds. Finally correlation itself should be modelled as random when valuing correlation-dependent products.', ['stress higher', 'forecast with a', 'random correlation']],
    ],
    probs: [
      ['Forecast (3 points)', 'Long-term mean 36%, current average correlation 58%, mean reversion rate 75% a month. Expected value next month? In two months?', [
        ['One month', T`$$0.58 + 0.75(0.36 - 0.58) = 41.5\%$$`],
        ['Two months', T`$$0.415 + 0.75(0.36 - 0.415) = 37.4\%$$`]]],
      ['Regression (3 points)', 'Regression of the change on the previous level gives Y = 0.27 − 0.78 X. Mean reversion, long-term mean, autocorrelation?', [
        ['a', T`$$78\%$$`],
        ['Mean', T`$$0.27/0.78 = 34.6\%$$`],
        ['Autocorrelation', T`$$22\%$$`]]],
      ['Portfolio (3 points)', '30 equally weighted shares, each with volatility 28%. Portfolio volatility with average correlation 27% (boom) and 37% (recession)?', [
        ['Boom', T`$$28\%\sqrt{\tfrac{1}{30} + \tfrac{29}{30}\cdot 0.27} = 15.4\%$$`],
        ['Recession', T`$$28\%\sqrt{\tfrac{1}{30} + \tfrac{29}{30}\cdot 0.37} = 17.5\%$$`]]],
      ['Estimation noise (2 points)', 'A correlation is estimated from 21 days; true value 0.35. Standard error approximately (1 − ρ²)/√n?', [
        ['Error', T`$$0.8775/\sqrt{21} = 0.19$$`],
        ['Meaning', 'For a single pair the monthly value is very uncertain; averaging over 435 pairs smooths it.']]],
      ['Bonds and equities (2 points)', 'Correlation is 20 points above its mean in both markets. How much remains after one month (a = 0.79 and 0.26)?', [
        ['Equities', T`$$4.2\ \text{points}$$`],
        ['Bonds', T`$$14.8\ \text{points}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Quant analyst Okafor examines the average correlation of a 20-share portfolio with monthly data for 12 years. The regression of the change on the previous level gives an intercept of 0.243 and a slope of −0.675. Last month correlation was 0.60. Okafor’s colleague wants to use 0.60 for the coming month “because this is the latest information”; the forecast for the economy points to a recession.</p>',
    mcq: [
      ['Case: the long-term mean of correlation is:', ['0.36', '0.243', '0.675', '0.60'], 0, '0.243 / 0.675. The intercept is a · μ, not μ itself.'],
      ['Case: the expected correlation for next month is about:', ['0.44', '0.60', '0.36', '0.52'], 0, '0.60 + 0.675 · (0.36 − 0.60) = 0.438.'],
      ['Case: the colleague’s proposal implicitly assumes:', ['a mean reversion rate of zero', 'a rate of one', 'a normal distribution', 'a boom'], 0, 'Then today’s value would be the best forecast, as in a random walk.'],
      ['Case: autocorrelation at one month is:', ['32.5%', '67.5%', '24.3%', '60%'], 0, '1 − 0.675.'],
      ['Case: given the recession forecast, a cautious risk manager would:', ['use a value above the pure mean reversion forecast', 'use a value below the long-term mean', 'ignore correlation', 'set correlation to zero'], 0, 'Correlations were on average highest in recessions.'],
      ['Equity correlations are on average lowest in:', ['expansions', 'recessions', 'normal periods', 'crashes'], 0, 'Company-specific news dominates in good times.'],
      ['Mean reversion exists if the slope of the regression of the change on the previous level is:', ['negative', 'positive', 'zero', 'above one'], 0, 'High values are followed by falls. Zero would mean a random walk.'],
      ['The distribution that best described equity correlations in the study was:', ['Johnson SB', 'normal', 'lognormal', 'exponential'], 0, 'It has limits on both sides and can be skewed.'],
      ['Compared with equity correlations, bond correlations show:', ['weaker mean reversion', 'stronger mean reversion', 'no autocorrelation', 'negative averages'], 0, 'About a quarter instead of four fifths of the deviation is corrected each month.'],
      ['The mean reversion rate is 1. The best forecast for next period is:', ['the long-term mean', 'today’s value', 'the average of both', 'zero'], 0, 'The entire deviation is corrected in one step.'],
      ['Correlation volatility as an indicator of recessions is:', ['not reliable, since lead times vary greatly', 'exact to the month', 'always lagging by a year', 'proven useless because it falls'], 0, 'It did rise before several recessions, but between a month and years ahead.'],
      ['Part of the fluctuation of monthly correlations is due to:', ['estimation error from few daily data', 'inflation', 'dividends', 'the choice of the notional'], 0, 'About 20 observations per month give a standard error of nearly 0.2 for one pair.'],
    ],
    sum: {
      formulas: [['process', T`$S_t-S_{t-1}=a(\mu-S_{t-1})+\sigma\varepsilon$`, 'discrete Vasicek'], ['regression', T`$\beta=-a,\ \alpha=a\mu$`, ''], ['relationship', T`$AC(1)=1-a$`, ''], ['portfolio', T`$\sigma\sqrt{\tfrac1n+\tfrac{n-1}{n}\bar\rho}$`, 'equal weights']],
      mistakes: [['Intercept = mean.', 'Intercept divided by a.'], ['Last value = best forecast.', 'Pull towards the mean.'], ['Correlations are normally distributed.', 'Limited and skewed.'], ['One correlation for all times.', 'Depends on the state of the economy.']],
      terms: [['gravity', 'another name for the mean reversion rate'], ['lag', 'time shift'], ['persistence', 'long after-effect'], ['positive semidefinite', 'no portfolio with negative variance'], ['random walk', 'without a pull to a mean']],
      goals: [['Economic states', '<a href="#ce-st">Part 1</a>, T1, P3'], ['Mean reversion rate', '<a href="#ce-mr">Part 2</a>, T2, P1, P2'], ['Autocorrelation', '<a href="#ce-ac">Part 3</a>, T3, P5'], ['Best-fit distributions', '<a href="#ce-ds">Part 4</a>, T4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/corrbasics">Correlation Basics</a>. Next: <a href="#/frm2mr/copulas">Financial Correlation Modelling</a>.',
    },
    defs: { S: ['Average correlation in a month', ''], a: ['Mean reversion rate', 'Between 0 and 1.'], mu: ['Long-term mean', ''], s: ['Size of random fluctuation', ''], e: ['Random variable', 'Standard normal.'], AC: ['Autocorrelation at one period', ''], al: ['Intercept of the regression', ''], be: ['Slope of the regression', ''] },
    symbols: [['S_t', 'S'], ['S_{t-1}', 'S'], ['a', 'a'], [T`\mu_S`, 'mu'], [T`\sigma_S`, 's'], ['AC', 'AC'], [T`\alpha`, 'al'], [T`\beta`, 'be']],
    terms: [['Vasicek', 'Interest rate model with mean reversion.'], ['index funds', 'Funds that buy all shares of an index at once.'], ['standard error', 'Typical estimation error.']],
  });
})();
