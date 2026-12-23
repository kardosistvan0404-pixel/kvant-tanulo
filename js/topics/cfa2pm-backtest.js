/* CFA Level II · Portfolio Management · Backtesting and Simulation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, rng, normal, mean, sdev, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const cum = A => { const c = [100]; A.forEach(x => c.push(c[c.length - 1] * (1 + x))); return c; };
  const mdd = c => { let pk = c[0], m = 0, a = 0, b = 0, ip = 0; c.forEach((x, i) => { if (x > pk) { pk = x; ip = i; } if (1 - x / pk > m) { m = 1 - x / pk; a = ip; b = i; } }); return { m, a, b }; };

  function vizRoll(root) {
    const f = frame(root, 'The rolling window', '48 months of data. Yellow: the months on which the signal is calibrated. Green: the next month, in which it is tested.');
    const w = slider(f.ctr, { label: 'Length of the window, months', min: 6, max: 24, step: 1, value: 12, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Step', min: 1, max: 24, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const a = t.value, b = a + w.value;
      draw(f.plot, { height: 120, autoFit: false, x: { domain: [0, 49], label: 'Month', format: n0 }, y: { domain: [0, 1], format: () => '' }, series: [{ type: 'segment', from: [1, 0.5], to: [48, 0.5], color: MUTED, width: 3 }, { type: 'segment', from: [a, 0.5], to: [b - 1, 0.5], color: C4, width: 14 }, { type: 'points', data: [[b, 0.5]], color: C3, r: 8 }] });
      f.out.innerHTML = `<span>Calibration: months <b>${a} to ${b - 1}</b></span><span>Test: month <b>${b}</b></span><span>Out-of-sample months altogether: <b>${48 - w.value}</b></span>`;
      explain(f.calc, [
        ['In every step only data known at that time may be used.', null],
        ['Then the window moves on by one month: what was a test becomes part of the calibration.', T`\text{number of tests} = 48 - ${w.value} = ${48 - w.value}`],
        [w.value < 10 ? 'Short window: adapts quickly, but the estimate is noisy.' : w.value > 18 ? 'Long window: stable estimate, slow to notice a new regime, and fewer tests.' : 'A compromise between adapting quickly and estimating stably.', null],
      ]);
    }
    upd();
  }

  function vizMet(root) {
    const f = frame(root, 'What do we read from the result?', 'Monthly returns of a strategy over ten years. (Simulated.)');
    const m = slider(f.ctr, { label: 'Average yearly return', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Yearly volatility', min: 0.03, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const j = slider(f.ctr, { label: 'Size of rare crashes', min: 0, max: 0.25, step: 0.01, value: 0.08, format: p0 }, upd);
    let seed = 4; button(f, 'New path', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), A = Array.from({ length: 120 }, () => { const u = R(), n = normal(R); return m.value / 12 + v.value / Math.sqrt(12) * n - (u < 0.03 ? j.value : 0) + 0.03 * j.value; }), c = cum(A), d = mdd(c), mu = mean(A) * 12, s = sdev(A) * Math.sqrt(12), dn = Math.sqrt(mean(A.map(x => Math.min(0, x - 0.02 / 12) ** 2)) * 12), so = A.slice().sort((x, y) => x - y), hi = Math.max(...c) * 1.05, lo = Math.min(...c) * 0.95;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 120], label: 'Months', format: n0 }, y: { domain: [lo, hi], label: 'Value', format: n0 }, series: [{ type: 'line', data: c.map((x, i) => [i, x]), color: C1, width: 2 }, { type: 'line', data: c.slice(d.a, d.b + 1).map((x, i) => [i + d.a, x]), color: C2, width: 3 }, { type: 'points', data: [[d.a, c[d.a]], [d.b, c[d.b]]], color: C4, r: 6 }] });
      f.out.innerHTML = `<span>Sharpe: <b>${n2((mu - 0.02) / s)}</b></span><span>Sortino: <b>${n2((mu - 0.02) / dn)}</b></span><span>Maximum drawdown: <b>${p1(d.m)}</b></span><span>Monthly 5% VaR: <b>${p1(-so[5])}</b>, CVaR: <b>${p1(-mean(so.slice(0, 6)))}</b></span>`;
      explain(f.calc, [
        ['Sharpe: excess return per unit of volatility (riskless rate 2%).', T`\frac{${P(mu, 1)} - 2\%}{${P(s, 1)}} = ${F((mu - 0.02) / s, 2)}`],
        ['Sortino: only downside deviation is in the denominator.', T`\frac{${P(mu, 1)} - 2\%}{${P(dn, 1)}} = ${F((mu - 0.02) / dn, 2)}`],
        ['Maximum drawdown: from peak to trough (pink).', T`\frac{${F(c[d.b], 1)}}{${F(c[d.a], 1)}} - 1 = ${P(-d.m, 1)}`],
      ]);
    }
    upd();
  }

  function vizSnoop(root) {
    const f = frame(root, 'Data snooping: the best of many worthless strategies', 'None of the strategies is worth anything: each is pure chance. We try many over ten years, and show only the best.');
    const n = slider(f.ctr, { label: 'Strategies tried', min: 1, max: 500, step: 1, value: 100, format: n0 }, upd);
    let seed = 7; button(f, 'Try others', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), S = Array.from({ length: n.value }, () => normal(R)), b = Math.max(...S), c = S.filter(x => x > 1.96).length, B = Array(28).fill(0); S.forEach(x => { const i = Math.floor((x + 3.5) / 0.25); if (i >= 0 && i < 28) B[i]++; });
      const pts = []; B.forEach((k, i) => pts.push([-3.5 + i * 0.25, k], [-3.25 + i * 0.25, k]));
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [-3.5, 4], label: 't-statistic', format: n0 }, y: { domain: [0, Math.max(...B) * 1.15], label: 'Strategies', format: n0 }, series: [{ type: 'area', data: pts, color: C1 }, { type: 'line', data: pts, color: C1, width: 1.5 }, { type: 'vline', value: 1.96, color: C4 }, { type: 'vline', value: Math.min(4, b), color: C2 }] });
      const p = 1 - 0.975 ** n.value;
      f.out.innerHTML = `<span>t of the best: <b>${n2(b)}</b>, Sharpe ratio: <b>${n2(b / Math.sqrt(10))}</b></span><span>Seem significant (t &gt; 1.96): <b>${c}</b></span>`;
      explain(f.calc, [
        ['Probability that at least one worthless strategy has t above 1.96:', T`1 - 0.975^{${n.value}} = ${P(p, 1)}`],
        ['A t-statistic over ten years corresponds to this Sharpe ratio:', T`\frac{t}{\sqrt{10}} = \frac{${F(b, 2)}}{\sqrt{10}} = ${F(b / Math.sqrt(10), 2)}`],
        ['Defence: a higher threshold (t above 3), cross-validation, other markets, and above all an economic reason thought of beforehand.', null],
      ]);
    }
    upd();
  }

  function vizSurv(root) {
    const f = frame(root, 'Survivorship bias', '500 companies start. Every year some go bankrupt (−100% that year). The rest earn a yearly average that you set.');
    const r = slider(f.ctr, { label: 'Return of survivors, yearly', min: 0.02, max: 0.15, step: 0.005, value: 0.09, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Fail each year', min: 0, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Years', min: 5, max: 30, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const t = (1 - d.value) * (1 + r.value) - 1, X = linspace(0, y.value, y.value), a = (1 + r.value) ** y.value * 100, b = (1 + t) ** y.value * 100;
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, y.value], label: 'Years', format: n0 }, y: { domain: [0, a * 1.08], label: 'Value of 100', format: n0 }, legend: [{ label: 'only today’s companies', color: C2 }, { label: 'all companies of that time', color: C3 }], series: [{ type: 'line', data: X.map(i => [i, 100 * (1 + r.value) ** i]), color: C2, width: 3 }, { type: 'line', data: X.map(i => [i, 100 * (1 + t) ** i]), color: C3, width: 3 }] });
      f.out.innerHTML = `<span>Alive after ${y.value} years: <b>${n0(500 * (1 - d.value) ** y.value)}</b> of 500</span><span>Backtest shows: <b>${p1(r.value)}</b></span><span>Reality: <b>${p1(t)}</b></span>`;
      explain(f.calc, [
        ['True average return, with the bankrupt ones:', T`(1 - ${P(d.value, 1)})(1 + ${P(r.value, 1)}) - 1 = ${P(t, 2)}`],
        ['The error after so many years:', T`\frac{${F(a, 0)}}{${F(b, 0)}} = ${F(a / b, 2)}\ \text{times too much}`],
        ['Solution: “point-in-time” data, which contain the list of the index as it was on that day, and the numbers known on that day.', null],
      ]);
    }
    upd();
  }

  function vizRp(root) {
    const f = frame(root, 'Two ways of combining factors: equal weights or risk parity', 'Value: volatility 12%. Momentum: 18%. Quality: you set it.');
    const q = slider(f.ctr, { label: 'Volatility of quality', min: 0.02, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation of value and momentum', min: -0.8, max: 0.6, step: 0.05, value: -0.4, format: n2 }, upd);
    function upd() {
      const s = [0.12, 0.18, q.value], C = (i, j) => s[i] * s[j] * (i === j ? 1 : i + j === 1 ? c.value : 0.1), rc = w => { const m = [0, 1, 2].map(i => w.reduce((t, x, j) => t + x * C(i, j), 0)), v = w.reduce((t, x, i) => t + x * m[i], 0); return { v, r: w.map((x, i) => x * m[i] / v) }; };
      let w = [1, 1, 1].map((_, i) => 1 / s[i]), t = w.reduce((a, b) => a + b); w = w.map(x => x / t);
      for (let k = 0; k < 400; k++) { const g = rc(w).r; w = w.map((x, i) => x * Math.sqrt((1 / 3) / Math.max(0.001, g[i]))); t = w.reduce((a, b) => a + b); w = w.map(x => x / t); }
      const e = [1 / 3, 1 / 3, 1 / 3], E = rc(e), Rr = rc(w);
      f.plot.innerHTML = table(['', 'Equal: weight', 'share of risk', 'Risk parity: weight', 'share of risk'], ['Value', 'Momentum', 'Quality'].map((l, i) => [l, p0(e[i]), p0(E.r[i]), p0(w[i]), p0(Rr.r[i])]));
      f.out.innerHTML = `<span>Volatility with equal weights: <b>${p1(Math.sqrt(E.v))}</b></span><span>with risk parity: <b>${p1(Math.sqrt(Rr.v))}</b></span>`;
      explain(f.calc, [
        ['Share of risk of a factor: weight × covariance with the portfolio / variance.', T`\frac{w_i\,\mathrm{Cov}(R_i, R_p)}{\sigma_p^2}`],
        ['Risk parity looks for the weights at which these are all one third. No return forecast is necessary for it, only the covariances.', null],
        ['In a backtest a second rolling window is needed for this: covariances too may only come from data known at the time.', null],
      ]);
    }
    upd();
  }

  function vizSim(root) {
    const f = frame(root, 'What does simulation add? Fat tails and joint falls', 'Two assets, each with a monthly volatility of 5%, half and half. 3,000 draws.');
    const k = slider(f.ctr, { label: 'Distribution', min: 0, max: 1, step: 1, value: 1, format: v => v ? 'multivariate t (fat tails)' : 'multivariate normal' }, upd);
    const g = slider(f.ctr, { label: 'Degrees of freedom of t', min: 3, max: 30, step: 1, value: 4, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.9, step: 0.05, value: 0.4, format: n2 }, upd);
    let seed = 9; button(f, 'New draws', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), D = Array.from({ length: 3000 }, () => { const a = normal(R), b = c.value * a + Math.sqrt(1 - c.value ** 2) * normal(R); let m = 1; if (k.value) { let q = 0; for (let i = 0; i < g.value; i++) q += normal(R) ** 2; m = Math.sqrt((g.value - 2) / q); } return [0.05 * a * m, 0.05 * b * m]; }), p = D.map(d => (d[0] + d[1]) / 2).sort((x, y) => x - y), V = -p[29], C = -mean(p.slice(0, 30)), both = D.filter(d => d[0] < -0.1 && d[1] < -0.1).length;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [-0.3, 0.3], label: 'Asset 1', format: p0 }, y: { domain: [-0.3, 0.3], label: 'Asset 2', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'points', data: D.slice(0, 1200).filter(d => Math.abs(d[0]) < 0.3 && Math.abs(d[1]) < 0.3), color: C1, r: 2 }, { type: 'points', data: D.filter(d => d[0] < -0.1 && d[1] < -0.1 && d[0] > -0.3 && d[1] > -0.3), color: C2, r: 3.5 }] });
      f.out.innerHTML = `<span>1% VaR of the portfolio: <b>${p1(V)}</b></span><span>CVaR: <b>${p1(C)}</b></span><span>Both fall by more than 10%: <b>${both}</b> of 3,000</span>`;
      explain(f.calc, [
        ['Volatility and correlation are the same in both settings. Only the shape differs.', null],
        ['For a normal distribution, 1% VaR by formula:', T`2.326\cdot 5\%\cdot\sqrt{\frac{1 + ${F(c.value, 2)}}{2}} = ${P(2.326 * 0.05 * Math.sqrt((1 + c.value) / 2), 1)}`],
        ['With the t-distribution large falls of the two assets occur together more often (tail dependence, pink dots).', null],
        ['The price: more parameters to estimate, so more estimation error.', null],
      ]);
    }
    upd();
  }

  const vizBias = root => caseLab(root, 'Where is the mistake?', 'Find the bias in the backtest.', [
    ['The test buys shares on 1 January based on the annual profit for the previous year, which is published in March.', 1, '', 'Look-ahead bias: nobody knew it in January. Remedy: a reporting lag of 3 to 4 months.'],
    ['Members of the index of today are examined for the past thirty years.', 0, '', 'Survivorship bias. (Also look-ahead: in 1996 nobody knew who would be in it today.)'],
    ['We tried 300 signals and show the one with t = 2.9.', 2, '', 'Data snooping.'],
    ['The database corrects an old GDP figure ten years later, and we use the corrected one.', 1, '', 'Look-ahead bias through revised data: point-in-time data are necessary.'],
    ['A database of hedge funds which does not contain funds that have closed.', 0, '', 'Survivorship bias.'],
    ['We adjusted the length of the window until the Sharpe ratio became the best.', 2, '', 'Data snooping, also called overfitting.'],
  ], ['Survivorship', 'Look-ahead', 'Data snooping']);

  KT.chapter({
    id: 'cfa2pm/backtest', level: 'II',
    kicker: 'CFA Level II · Portfolio Management',
    title: 'Backtesting and Simulation',
    lead: 'A strategy that would have earned 20% a year in the past twenty years. Would you give it your money? Not until you have asked how many others were tried before it. Backtesting is a dress rehearsal on the past: indispensable, and very easy to cheat with, even oneself.',
    tex: T`\text{live return} = \htmlClass{c-beta}{\text{backtested return}} - \htmlClass{c-prem}{\text{biases} - \text{costs}}`,
    legend: [['c-beta', 'what the past shows'], ['c-prem', 'what we did not notice while testing']],
    story: [
      ['bt-roll', '<path d="M12 32 H108" stroke="currentColor" stroke-width="3"/><rect x="26" y="22" width="40" height="20" fill="var(--hero-accent)" opacity=".8"/><circle cx="76" cy="32" r="6" fill="currentColor"/><path d="M88 22 L98 32 L88 42" fill="none" stroke="currentColor" stroke-width="3"/>', 'Three steps', 'Design, simulate, evaluate'],
      ['bt-bias', '<path d="M60 10 L104 54 H16 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 26 V40 M60 46 V48" stroke="var(--hero-accent)" stroke-width="5"/>', 'Biases', 'Survivors, foresight, snooping'],
      ['bt-sim', '<circle cx="34" cy="24" r="4" fill="currentColor"/><circle cx="50" cy="36" r="4" fill="currentColor"/><circle cx="62" cy="26" r="4" fill="currentColor"/><circle cx="74" cy="38" r="4" fill="currentColor"/><circle cx="88" cy="18" r="4" fill="currentColor"/><circle cx="24" cy="50" r="5" fill="var(--hero-accent)"/><circle cx="34" cy="54" r="5" fill="var(--hero-accent)"/>', 'Simulation', 'Bootstrap, Monte Carlo'],
      ['bt-scen', '<path d="M12 40 H34 L44 14 L54 54 L64 40 H108" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Scenario, sensitivity', 'Regimes, fat tails'],
    ],
    secs: [
      ['bt-theory', 'Theory', 'Theory: what does the past prove?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Backtest</b><p>Simulating an investment process on past data.</p></div>
<div><b>In-sample</b><p>Data on which the rule was chosen.</p></div>
<div><b>Out-of-sample</b><p>Data it had not seen before.</p></div>
<div><b>Investment universe</b><p>Securities from which we may choose.</p></div>
<div><b>Factor portfolio</b><p>Best fifth bought, worst fifth sold short.</p></div>
<div><b>Turnover</b><p>How much is exchanged at rebalancing.</p></div>
<div><b>Regime</b><p>Period with its own rules: recession, high volatility.</p></div>
<div><b>Bootstrap</b><p>Random drawing with replacement.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The warnings are as old as the method. <b>David Leinweber</b> searched a United Nations database in the 1990s for what best explained the American share index: it was butter production in Bangladesh, and with American cheese and the sheep population of the two countries the fit was 99%. Nobody took it seriously, but many do so with less amusing variables. In 2016 Harvey, Liu and Zhu counted over 300 “discovered” factors, and suggested that a t-value of 2 is no longer enough, only 3. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>A backtest does not prove that a strategy will work. It can prove that it would not have worked, and shows in what circumstances it suffers. We are looking for robustness, not the best past result.</p>
<deal steps>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The future resembles the past.</b> But financial data are not stationary: rules of the game change.</p>
<p><b>2. We would have known the data at that time.</b> Reporting dates and revisions count.</p>
<p><b>3. We could have traded at those prices.</b> Costs, market impact, short-selling fees, taxes.</p>
<p><b>4. Our own trading would not have changed prices.</b> Many follow well-known factors, and their premium shrinks.</p>
</div>`],
      ['bt-roll', 'Three steps', 'The three steps of backtesting', T`
<ol class="steps">
<li><b>Strategy design</b><p>Hypothesis with an economic reason; goals; rules. Parameters: universe, definition of return and currency, benchmark, frequency of rebalancing (usually monthly), start and end.</p></li>
<li><b>Historical investment simulation</b><p>At every date a portfolio according to the rules, using only data known then, with a rolling window.</p></li>
<li><b>Analysis of output</b><p>Return, volatility, Sharpe, Sortino, drawdown, turnover, concentration.</p></li>
</ol>
<viz roll>
<viz met>
<h3>Several factors together</h3>
<viz rp>
<p>Long–short (hedged) portfolio by Fama and French: rank by the factor, buy the top fifth, sell the bottom. Weakness: many investors may not sell short, and the middle is left out. Alternative: correlation between signal and later return (information coefficient).</p>`],
      ['bt-bias', 'Biases', 'Biases and defences', T`
<viz bias>
<viz surv>
<viz snoop>
<table class="t"><tr><th>Bias</th><th>Defence</th></tr>
<tr><td>Survivorship</td><td>point-in-time index membership, with the bankrupt ones</td></tr>
<tr><td>Look-ahead</td><td>reporting lag, unrevised data, no parameters from the future</td></tr>
<tr><td>Data snooping</td><td>higher t threshold (3), cross-validation: training and test data, other regions, other times</td></tr></table>`],
      ['bt-sim', 'Simulation', 'Historical and Monte Carlo simulation', T`
<table class="t"><tr><th></th><th>Rolling-window backtest</th><th>Historical simulation</th><th>Monte Carlo</th></tr>
<tr><td>Order of data</td><td>original</td><td>random draws</td><td>new, generated</td></tr>
<tr><td>Result</td><td>one path (deterministic)</td><td>random, non-deterministic</td><td>random, non-deterministic</td></tr>
<tr><td>Distribution</td><td>the past</td><td>the past</td><td>chosen, fitted to the past</td></tr>
<tr><td>Can show something new?</td><td>no</td><td>only in new combinations</td><td>yes, if the distribution is good</td></tr></table>
<h3>Steps of a simulation</h3>
<ol class="steps">
<li><b>Target variable</b><p>For example the return of the portfolio next month.</p></li>
<li><b>Key decision variables</b><p>Factor or asset returns.</p></li>
<li><b>Number of trials</b><p>Usually 1,000 to 10,000.</p></li>
<li><b>Choice of distribution</b><p>Historical: draws from past months, as a whole row, so that correlations remain. Monte Carlo: multivariate distribution, fitted.</p></li>
<li><b>Random numbers and conversion</b></li>
<li><b>Calculation of the target variable in each trial</b></li>
<li><b>Evaluation</b><p>Average, volatility, VaR, CVaR, drawdown.</p></li>
</ol>
<p><b>Bootstrapping:</b> drawing with replacement. Useful if more trials are needed than we have data.</p>
<viz sim>`],
      ['bt-scen', 'Scenario, sensitivity', 'Scenario analysis and sensitivity analysis', T`
<div class="compare"><div><h4>Scenario analysis</h4><p>Performance separately in regimes: recession and expansion; high and low volatility. An average hides that a strategy fails in every recession. Stress test: the worst combinations.</p></div><div><h4>Sensitivity analysis</h4><p>What if the inputs are different? Typical: replace the multivariate normal by a skewed t-distribution, and repeat the simulation. If the result changes a lot, tail risk is great.</p></div></div>
<table class="t"><tr><th>Property of real returns</th><th>Consequence</th></tr>
<tr><td>negative skewness</td><td>large falls more frequent than large rises</td></tr>
<tr><td>excess kurtosis</td><td>extreme months more frequent</td></tr>
<tr><td>tail dependence</td><td>factors fall together, diversification weakens exactly then</td></tr></table>
<div class="box warn"><b>More parameters, more error.</b> A skewed t-distribution needs estimates for skewness and degrees of freedom, too. With little data the “better” distribution may give a worse estimate.</div>`],
      ['bt-prac', 'In practice', 'How is it done in practice? A new factor on the committee’s table', T`
<ol class="steps">
<li><b>Proposal</b><span class="who">researcher</span><p>Companies with few receivables compared with sales do better. Backtest 1995–2025: 9% a year, Sharpe 0.95.</p></li>
<li><b>First question</b><span class="who">head of research</span><p>“How many versions did you try?” “Forty.” The threshold of t is raised to 3.2; result 5.2: still good.</p></li>
<li><b>Data</b><p>Reports used at the end of the quarter. With a delay of three months the return is 6.4%.</p></li>
<li><b>Dead companies</b><p>Put back: 5.1%.</p></li>
<li><b>Costs</b><p>Turnover 180% a year, 0.35% per trade: 4.5%.</p></li>
<li><b>Regimes</b><p>In recessions −7% a year, in expansions +7%.</p></li>
<li><b>Other markets</b><p>Europe 3.1%, Japan 0.4%.</p></li>
<li><b>Decision</b><p>Small weight in the multifactor model, in paper trading for a year. Sharpe expected: 0.3.</p></li>
</ol>`],
    ],
    deals: {
      steps: { w: 740, h: 130, aria: 'Steps of a backtest', nodes: { A: { x: 95, y: 60, label: 'Hypothesis', sub: 'economic reason', kind: 'me', w: 145 }, B: { x: 290, y: 60, label: 'Rules', sub: 'universe, window', kind: 'mkt', w: 145 }, C: { x: 480, y: 60, label: 'Simulation', sub: 'only data known then', kind: 'mkt', w: 165 }, D: { x: 665, y: 60, label: 'Evaluation', sub: 'and doubts', kind: 'bank', w: 125 } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'B', to: 'C', color: 'c4' }, { from: 'C', to: 'D', color: 'c3' }], caption: 'Important: there is no arrow back. Whoever returns from evaluation to the rules again and again is adjusting the rule to the noise.' },
    },
    viz: { roll: vizRoll, met: vizMet, rp: vizRp, bias: vizBias, surv: vizSurv, snoop: vizSnoop, sim: vizSim },
    qa: [
      ['What are the steps of backtesting, and what is a rolling window?', 'Strategy design (hypothesis, rules, parameters), historical investment simulation (forming and rebalancing portfolios by the rules), and analysis of output. In a rolling window the signal is calibrated on a fixed length of past data, tested on the next period, and the window then moves on; so every result is out-of-sample and imitates real investing.', ['design', 'simulation', 'evaluation, walk-forward']],
      ['Describe the three main biases and the defence against them.', 'Survivorship bias: only entities alive today are in the data; point-in-time lists help. Look-ahead bias: using information unknown at the time; reporting lags and unrevised data help. Data snooping: selecting a model on the basis of its test result; a higher significance threshold, cross-validation and an economic rationale help.', ['survivors', 'future information', 'many trials']],
      ['How do historical simulation and Monte Carlo differ from a rolling-window backtest?', 'A rolling-window backtest follows the one actual order of history and gives one result. Historical simulation draws randomly from past observations, Monte Carlo from a fitted distribution; both give a distribution of results. Historical simulation cannot show anything outside the past, Monte Carlo depends on the chosen distribution.', ['deterministic', 'random draws', 'fitted distribution']],
      ['Why are normal distributions not enough, and what is the alternative?', 'Asset and factor returns have negative skewness, excess kurtosis and tail dependence, thus a normal distribution underestimates joint large losses. A multivariate skewed t-distribution handles these, but needs more parameters and so carries greater estimation error. Comparing the two is a form of sensitivity analysis.', ['skewness, kurtosis', 'tail dependence', 'estimation error']],
      ['What does risk parity mean, and how does it compare with equal weighting?', 'With risk parity every factor contributes equally to total risk, so weights depend on volatilities and correlations. Equal weighting ignores these; the most volatile factor dominates risk. Risk parity often gives lower volatility and a higher Sharpe ratio, but requires covariance estimates, hence a second rolling window.', ['equal risk contribution', 'covariance needed', 'no return forecast']],
    ],
    probs: [
      ['Drawdown', 'Value of a strategy: 100, 112, 105, 98, 109, 125, 110. Maximum drawdown?', [
        ['Candidates', T`$$98/112 - 1 = -12.5\%;\qquad 110/125 - 1 = -12.0\%$$`],
        ['Result', T`$12.5\%$, from 112 to 98.`]]],
      ['Many trials', '60 independent worthless strategies at a one-sided significance level of 2.5%. How many seem good? Probability of at least one?', [
        ['Expected number', T`$$60\cdot 0.025 = 1.5$$`],
        ['At least one', T`$$1 - 0.975^{60} = 78\%$$`]]],
      ['From gross to net', 'Backtested return 8% a year. Turnover 250% a year, cost 0.4% per value traded; survivorship bias estimated at 0.9%. Volatility 11%, riskless rate 2%. Sharpe before and after?', [
        ['Costs', T`$$2.5\cdot 0.4\% = 1.0\%$$`],
        ['Net return', T`$$8 - 1.0 - 0.9 = 6.1\%$$`],
        ['Sharpe ratio', T`$$6/11 = 0.55\ \rightarrow\ 4.1/11 = 0.37$$`]]],
      ['Risk contribution', 'Two uncorrelated factors, volatilities 8% and 16%. Weights for risk parity? Share of risk with equal weights?', [
        ['Risk parity', T`$$w_1/w_2 = 16/8:\quad 66.7\%\ \text{and}\ 33.3\%$$`],
        ['Equal weights', T`$$\frac{8^2}{8^2 + 16^2} = 20\%\ \text{and}\ 80\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Tomasz Abernathy-Ito tests an “earnings surprise” factor. The universe consists of the present members of an index, for 25 years back. Portfolios are formed on the last day of every quarter, using the profits for that quarter. Of 80 versions he presents the best, with t = 2.3. He applies a rolling window of 36 months to 300 months of data. The strategy’s value rose from 100 to 180, fell to 126, then rose to 240. Afterwards he runs a Monte Carlo simulation with a multivariate normal distribution, although factor returns have a kurtosis of 9 and negative skewness. A colleague suggests drawing 10,000 months from the 300 with replacement.</p>',
    mcq: [
      ['Using the present members of the index causes:', ['survivorship bias', 'data snooping', 'no bias'], 0, 'Companies that failed or were removed from the index within 25 years are missing. The result looks better than it would have been in reality.'],
      ['Using the profits of the quarter on its last day is:', ['look-ahead bias', 'survivorship bias', 'correct'], 0, 'They are published weeks later.'],
      ['The best of 80 versions with t = 2.3 is:', ['not convincing', 'significant', 'proof of skill'], 0, 'Data snooping.'],
      ['Number of out-of-sample months:', ['264', '300', '36'], 0, '300 − 36.'],
      ['Maximum drawdown:', ['30%', '54%', '25%'], 0, '126/180.'],
      ['The simulation with normal distribution probably:', ['underestimates large losses', 'overestimates large losses', 'is unbiased in the tail'], 0, 'A normal distribution has a kurtosis of 3 and no skewness. With 9 and negative skewness severe losses are much more frequent.'],
      ['The suggestion of the colleague is called:', ['bootstrapping', 'stress test', 'cross-validation'], 0, 'Drawing with replacement from one’s own history produces new samples of any length without assuming a distribution.'],
      ['Which is non-deterministic?', ['Monte Carlo simulation', 'rolling-window backtest', 'both'], 0, 'It draws random numbers, so without a fixed seed every run gives a somewhat different result. The backtest always yields the same one.'],
      ['Comparing results in recession and non-recession is:', ['scenario analysis', 'historical simulation', 'risk parity'], 0, 'One examines whether the strategy depends on the economic environment. The periods are defined by a scenario variable.'],
      ['In risk parity, a factor with low volatility and low correlations gets:', ['a higher weight', 'a lower weight', 'an equal weight'], 0, 'Each factor is to contribute the same risk. Quiet, independent factors must therefore be weighted more heavily.'],
      ['Drawing whole months (all factors together) in historical simulation is necessary because:', ['correlations are thus preserved', 'it is faster', 'it gives a normal distribution'], 0, 'If each factor were drawn from a different month, the relationships between them, especially in crises, would be lost.'],
      ['The disadvantage of the skewed t-distribution:', ['more parameters, more estimation error', 'it cannot handle fat tails', 'it cannot be simulated'], 0, 'Besides means and covariances, degrees of freedom and skewness parameters must be estimated for each factor, from the same limited data.'],
    ],
    sum: {
      formulas: [['Sharpe, Sortino', T`$\dfrac{\bar R - R_f}{\sigma},\ \dfrac{\bar R - R_f}{\sigma_{\text{down}}}$`, ''], ['maximum drawdown', T`$1 - \dfrac{\text{trough}}{\text{previous peak}}$`, 'the largest'], ['many trials', T`$1 - (1 - \alpha)^n$`, 'at least one false discovery'], ['share of risk', T`$w_i\,\mathrm{Cov}(R_i, R_p)/\sigma_p^2$`, 'risk parity: all equal'], ['out-of-sample periods', 'all − length of the window', '']],
      mistakes: [['A good backtest is proof.', 'Only a filter.'], ['Annual profit used on 1 January.', 'Delay of months.'], ['Drawdown from the start.', 'From the last peak.'], ['Assets simulated separately.', 'Multivariate distribution is needed.']],
      terms: [['walk-forward', 'rolling window'], ['point-in-time data', 'as known on that day'], ['cross-validation', 'training and test data in turns'], ['bootstrapping', 'drawing with replacement'], ['tail dependence', 'falling together'], ['risk parity', 'equal contributions to risk']],
      goals: [['Goals, steps, rolling window', '<a href="#bt-roll">Part 1</a>, T1'], ['Metrics, problems', '<a href="#bt-bias">Parts 1–2</a>, T2, P1–P3'], ['Historical and Monte Carlo simulation', '<a href="#bt-sim">Part 3</a>, T3'], ['Scenario, sensitivity, fat tails', '<a href="#bt-scen">Part 4</a>, T4–T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2pm/var">Measuring and Managing Market Risk</a>. Next: <a href="#/cfa2pm/macro">Economics and Investment Markets</a>.',
    },
    defs: { w: ['Weight of the factor', ''], s: ['Volatility of the portfolio', ''], c: ['Covariance', 'Of the return of the factor and of the portfolio.'], r: ['Average return', ''], f: ['Riskless rate', ''], a: ['Significance level', ''], n: ['Number of trials', ''], d: ['Downside deviation', 'Only returns below the target count.'] },
    symbols: [['w_i', 'w'], [T`\sigma_p^2`, 's'], [T`\sigma_{\text{down}}`, 'd'], [T`\bar R`, 'r'], ['R_f', 'f'], [T`\alpha`, 'a'], ['n', 'n']],
    terms: [['stationary', 'Statistical properties do not change in time.'], ['market impact', 'The price moves because of our own order.'], ['rebalancing', 'Restoring the planned weights.'], ['kurtosis', 'Measure of fat tails; 3 for a normal distribution.'], ['skewness', 'Asymmetry of the distribution.'], ['paper trading', 'Following a strategy without real money.'], ['overfitting', 'The rule learns the noise as well.'], ['receivables', 'Sales not yet paid by customers.']],
  });
})();
