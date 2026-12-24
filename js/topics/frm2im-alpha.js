/* FRM Part II · Risk Management and Investment Management · Alpha and the Low-Risk Anomaly
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizReg(root) {
    const f = frame(root, 'Alpha depends on the benchmark', 'Simulated manager: beta 0.7, value exposure 0.5, small true alpha. 20 years, monthly.');
    let k = 0; const N = ['Index', 'Index, risk-adjusted', 'Index and value']; N.forEach((x, i) => button(f, x, () => { k = i; upd(); })); let sd = 6; button(f, 'New history', () => { sd++; upd(); });
    const a0 = slider(f.ctr, { label: 'True alpha a year', min: -0.02, max: 0.04, step: 0.005, value: 0.01, format: h1 }, upd);
    function upd() {
      const R = rng(sd), D = Array.from({ length: 240 }, () => { const m = 0.005 + 0.043 * normal(R), h = 0.0033 + 0.03 * normal(R); return [m, h, a0.value / 12 + 0.7 * m + 0.5 * h + 0.015 * normal(R)]; }), y = D.map(d => d[2]);
      let al, te, b = []; if (k === 0) { const e = D.map(d => d[2] - d[0]); al = mean(e); te = sdev(e); b = [1]; } else { const X = D.map(d => k === 1 ? [d[0]] : [d[0], d[1]]), m = mols(X, y); al = m.b[0]; b = m.b.slice(1); te = sdev(D.map((d, i) => y[i] - al - X[i].reduce((s, x, j) => s + x * b[j], 0))); }
      const c = [0], z = [0]; D.forEach((d, i) => { const e = y[i] - (k === 0 ? d[0] : k === 1 ? b[0] * d[0] : b[0] * d[0] + b[1] * d[1]); c.push(c[i] + e); });
      draw(f.plot, { height: 190, x: { domain: [0, 20], label: 'Years', format: n0 }, y: { domain: [Math.min(0, ...c) - 0.03, Math.max(0.05, ...c) + 0.03], label: 'Cumulative excess return', format: p0 }, series: [{ type: 'line', data: c.map((v, i) => [i / 12, v]), color: C1, width: 2.5 }, { type: 'hline', value: 0, color: MUTED }] });
      const t0 = al / te * Math.sqrt(240);
      f.out.innerHTML = `<span>Alpha <b>${h1(12 * al)}</b> a year</span><span>Tracking error ${p1(te * Math.sqrt(12))}</span><span>Information ratio <b>${s2(al / te * Math.sqrt(12))}</b></span><span>t = ${s1(t0)}</span>`;
      explain(f.calc, [[k === 0 ? 'Benchmark: 100% index. Beta of 0.7 is ignored: alpha and risk are both wrong.' : k === 1 ? `Benchmark: ${n2(b[0])} index + ${n2(1 - b[0])} cash. The value premium still counts as skill.` : `Benchmark: ${n2(b[0])} index + ${n2(1 - b[0])} cash + ${n2(b[1])} HML. What remains is skill or luck.`, null], ['', T`IR = \frac{\alpha}{\text{TE}} = \frac{${P(12 * al, 1)}}{${P(te * Math.sqrt(12), 1)}} = ${F(al / te * Math.sqrt(12), 2)}`]]);
    }
    upd();
  }

  function vizFun(root) {
    const f = frame(root, 'Fundamental law of active management', 'IR = IC × √BR');
    const c = slider(f.ctr, { label: 'Information coefficient IC (skill)', min: 0, max: 0.3, step: 0.005, value: 0.05, format: n3 }, upd);
    const b = slider(f.ctr, { label: 'Breadth BR (bets a year)', min: 1, max: 1000, step: 1, value: 100, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of the bets', min: 0, max: 0.5, step: 0.01, value: 0, format: n2 }, upd);
    function upd() {
      const e = b.value / (1 + (b.value - 1) * r.value), I = c.value * Math.sqrt(e), X = linspace(1, 1000, 100).map(n => [n, c.value * Math.sqrt(n / (1 + (n - 1) * r.value))]);
      draw(f.plot, { height: 180, x: { domain: [1, 1000], label: 'Number of bets', format: n0 }, y: { domain: [0, Math.max(0.1, c.value * Math.sqrt(1000)) * 1.05], label: 'Information ratio', format: n1 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[b.value, I]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Independent bets: <b>${n0(e)}</b></span><span>IR <b>${n2(I)}</b></span><span>Hit rate about <b>${p1(0.5 + c.value / 2)}</b></span>`;
      explain(f.calc, [['', T`${F(c.value, 3)}\cdot\sqrt{${F(e, 0)}} = ${F(I, 2)}`], ['Correlated bets shrink breadth dramatically: 1,000 shares held because all are cheap are one bet. Also ignored: costs, restrictions, and IC falling with size.', null]]);
    }
    upd();
  }

  function vizNl(root) {
    const f = frame(root, 'Alpha out of nothing', 'Manager holds the index and sells calls. No skill at all; market return normal.');
    const K = slider(f.ctr, { label: 'Strike price (market return)', min: -0.1, max: 0.3, step: 0.01, value: 0.05, format: h0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.05, max: 0.4, step: 0.01, value: 0.18, format: p0 }, upd);
    function upd() {
      const m = 0.06, R = rng(9), z = Array.from({ length: 400 }, () => m + s.value * normal(R)), d = (0 - K.value) / s.value, prem = (0 - K.value) * normCdf(d) + s.value * Math.exp(-d * d / 2) / Math.sqrt(2 * Math.PI), Y = z.map(x => x + prem * 1.15 - Math.max(0, x - K.value)), g = mols(z.map(x => [x]), Y), lo = m - 3 * s.value, hi = m + 3 * s.value, y = x => x + prem * 1.15 - Math.max(0, x - K.value);
      draw(f.plot, { height: 200, x: { domain: [lo, hi], label: 'Market excess return', format: p0 }, y: { domain: [lo + prem, Math.max(y(K.value), g.b[0] + g.b[1] * hi) + 0.05], label: 'Portfolio', format: p0 }, legend: [{ label: 'true payoff', color: C1 }, { label: 'regression', color: C2 }], series: [{ type: 'line', data: linspace(lo, hi, 80).map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'line', data: [[lo, g.b[0] + g.b[1] * lo], [hi, g.b[0] + g.b[1] * hi]], color: C2, width: 2.5, dash: '6 4' }] });
      f.out.innerHTML = `<span>“Alpha” <b>${h1(g.b[0])}</b></span><span>Beta <b>${n2(g.b[1])}</b></span>`;
      explain(f.calc, [['Premium assumed 15% above fair value (volatility premium). The regression draws a straight line through a bent curve and calls the rest alpha. Remedies: option-like factors in the regression, or evaluation of skewness.', null]]);
    }
    upd();
  }

  function vizSty(root) {
    const f = frame(root, 'Style analysis: time-varying weights', 'A fund moves from growth to value. Fixed regression versus rolling window of 36 months.');
    const s = slider(f.ctr, { label: 'Speed of the change', min: 0, max: 1, step: 0.05, value: 0.6, format: n2 }, upd); let sd = 3; button(f, 'New data', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), w = t => 0.1 + 0.8 * s.value / (1 + Math.exp(-(t - 60) / 10)), D = Array.from({ length: 120 }, (_, t) => { const m = 0.006 + 0.04 * normal(R), v = m + 0.022 * normal(R), g = m + 0.022 * normal(R); return [v, g, w(t) * v + (1 - w(t)) * g + 0.004 * normal(R)]; }), fit = S => { const x = S.map(d => d[0] - d[1]), y = S.map(d => d[2] - d[1]), xx = x.reduce((a, b) => a + b * b, 0); return Math.max(0, Math.min(1, x.reduce((a, b, i) => a + b * y[i], 0) / xx)); }, all = fit(D), roll = []; for (let t = 36; t <= 120; t++) roll.push([t, fit(D.slice(t - 36, t))]);
      draw(f.plot, { height: 190, x: { domain: [0, 120], label: 'Month', format: n0 }, y: { domain: [0, 1], label: 'Share of value', format: p0 }, legend: [{ label: 'true', color: MUTED }, { label: 'rolling 36 months', color: C1 }, { label: 'constant', color: C2 }], series: [{ type: 'line', data: linspace(0, 120, 120).map(t => [t, w(t)]), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: roll, color: C1, width: 3 }, { type: 'hline', value: all, color: C2 }] });
      f.out.innerHTML = `<span>Constant estimate <b>${p0(all)}</b></span><span>Rolling at the end <b>${p0(roll[roll.length - 1][1])}</b>, true ${p0(w(120))}</span>`;
      explain(f.calc, [['Weights are not negative and sum to one, therefore replicable with index funds. The return of the following month is compared with the weights estimated until today: genuine alpha is then what the cheap copy did not deliver.', null]]);
    }
    upd();
  }

  function vizLow(root) {
    const f = frame(root, 'Low-risk anomaly', 'Quintiles sorted by past volatility or beta (US shares, rounded after Ang).');
    let k = 0; ['Past volatility', 'Past beta'].forEach((x, i) => button(f, x, () => { k = i; upd(); }));
    const D = [[[10.1, 0.8], [10.8, 0.6], [10.6, 0.45], [8.5, 0.27], [0.5, 0.0]], [[15.1, 0.9], [15.3, 0.75], [15.2, 0.6], [14.9, 0.5], [12.7, 0.4]]];
    const l = slider(f.ctr, { label: 'Betting against beta: beta of the low portfolio', min: 0.3, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd), h = slider(f.ctr, { label: 'beta of the high portfolio', min: 1.1, max: 2.2, step: 0.05, value: 1.6, format: n2 }, upd);
    function upd() {
      const M = Math.max(...D[k].map(x => x[0]));
      f.plot.innerHTML = bars(D[k].map((x, i) => ({ label: `${i + 1} ${i === 0 ? '(lowest risk)' : i === 4 ? '(highest)' : ''}`, off: 0, w: 100 * x[0] / M, color: i === 4 ? C2 : C1, text: `${x[0].toFixed(1)}%, Sharpe ${x[1].toFixed(2)}` })));
      const L = D[1][0][0] - 3, H = D[1][4][0] - 3, z = L / l.value - H / h.value;
      f.out.innerHTML = `<span>${k ? 'Returns nearly flat, Sharpe ratio falls with beta' : 'Highest volatility: hardly any return'}</span><span>Betting against beta: <b>${h1(z / 100)}</b> a year</span>`;
      explain(f.calc, [['Long 1/β low, short 1/β high (excess returns with a risk-free rate of 3%):', T`\frac{${F(L, 1)}}{${F(l.value, 2)}} - \frac{${F(H, 1)}}{${F(h.value, 2)}} = ${F(z, 1)}\%`], ['Scaling makes both sides have a beta of 1; hence market-neutral. Costs and leverage are ignored.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/alpha', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 3',
    title: 'Alpha and the Low-Risk Anomaly',
    lead: 'A manager beats the index by 1.5% a year for twenty years. Sensation? It depends on what you compare them with. Adjusted for lower risk, it is 3.4%. If you add that they simply bought cheap shares, perhaps nothing remains. Alpha is not a property of the manager. It is a sentence that begins with “compared with”.',
    tex: T`IR = \frac{\htmlClass{c-prem}{\alpha}}{\bar\sigma} \approx \htmlClass{c-beta}{IC}\cdot\sqrt{BR}`,
    legend: [['c-prem', 'average excess return over the benchmark'], ['c-beta', 'skill; BR: number of independent bets']],
    story: [
      ['ah-alp', '<path d="M12 52 L108 20" stroke="currentColor" stroke-width="6"/><path d="M12 40 L108 8" stroke="var(--hero-accent)" stroke-width="6"/><path d="M60 24 V36" stroke="currentColor" stroke-width="5"/>', 'Alpha', 'Compared with what?'],
      ['ah-law', '<circle cx="24" cy="20" r="5" fill="currentColor"/><circle cx="44" cy="20" r="5" fill="currentColor"/><circle cx="64" cy="20" r="5" fill="currentColor"/><circle cx="84" cy="20" r="5" fill="currentColor"/><circle cx="24" cy="42" r="5" fill="currentColor"/><circle cx="44" cy="42" r="5" fill="var(--hero-accent)"/><circle cx="64" cy="42" r="5" fill="currentColor"/><circle cx="84" cy="42" r="5" fill="var(--hero-accent)"/>', 'Fundamental law', 'A little skill, many bets'],
      ['ah-ben', '<rect x="16" y="38" width="22" height="18" fill="currentColor"/><rect x="48" y="28" width="22" height="28" fill="currentColor"/><rect x="80" y="10" width="22" height="46" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Factor benchmarks', 'Cheap copies'],
      ['ah-low', '<path d="M14 14 C40 14 70 18 106 54" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M14 50 L106 12" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/>', 'Low risk', 'Less risk, more return'],
    ],
    secs: [
      ['ah-theory', '0. Theory', 'Alpha is relative', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Benchmark</b><p>Passive alternative one could have held.</p></div>
<div><b>Excess (active) return</b><p>Portfolio minus benchmark.</p></div>
<div><b>Alpha</b><p>Average excess return over the benchmark.</p></div>
<div><b>Tracking error</b><p>Volatility of excess return.</p></div>
<div><b>Information ratio</b><p>Alpha divided by tracking error.</p></div>
<div><b>Information coefficient</b><p>Correlation of forecasts and results.</p></div>
<div><b>Breadth</b><p>Number of independent bets a year.</p></div>
<div><b>Mimicking portfolio</b><p>Passive copy with the same factor exposures.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1975 two economists showed that shares with high beta earned too little for it. A fund based on this was planned at a big US bank and abandoned in favour of index funds. The idea came back in the 2000s as “low volatility”. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: alpha belongs to a benchmark</h3>
<p>Change the benchmark, and alpha changes, although not a single trade has changed. So choosing the benchmark well is half the measurement.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The benchmark is investable.</b> Otherwise nobody could have realised the alternative.</p>
<p><b>2. Exposures are constant.</b> If not: style analysis.</p>
<p><b>3. Relationships are linear.</b> If options are contained, regressions invent alpha.</p>
</div>`],
      ['ah-alp', '1. Alpha', 'Compared with what?', T`
<viz vizReg>
<div class="fgrid">
<div class="fcard"><span class="flabel">Alpha</span>$$\alpha = \frac{1}{T}\sum_t (r_t - r^{bmk}_t)$$</div>
<div class="fcard"><span class="flabel">Tracking error</span>$$\bar\sigma = \operatorname{stdev}(r_t - r^{bmk}_t)$$</div>
<div class="fcard"><span class="flabel">Information ratio</span>$$IR = \alpha/\bar\sigma$$</div>
<div class="fcard"><span class="flabel">Sharpe ratio</span>$$SR = \frac{\bar r - r_f}{\sigma}$$</div>
</div>
<p>With the risk-free rate as benchmark the information ratio becomes the Sharpe ratio.</p>
<h3>Four properties of a good benchmark</h3>
<ol><li><b>well defined</b>: published, verifiable;</li><li><b>tradable</b>: cheap alternative;</li><li><b>replicable</b>: also by the asset owner; absolute return targets often are not;</li><li><b>adjusted for risk</b>: most common mistake.</li></ol>`],
      ['ah-law', '2. Fundamental law', 'A little skill, many bets', T`
<viz vizFun>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Grinold’s law</span>$$IR \approx IC\cdot\sqrt{BR}$$</div></div>
<p>To achieve an IR of 0.5: with four bets a year (market timing) an IC of 0.25; with 400 only 0.025. Value, size and momentum strategies live on breadth.</p>
<p>Limitations: assumes no restrictions and costs; IC is the same for all bets, in fact falls with volume of assets; bets are not independent (1,000 cheap shares are one value bet); investor with mean-variance preferences.</p>
<p>In detail: <a href="#/cfa2pm/active">CFA: fundamental law with transfer coefficient</a>.</p>`],
      ['ah-ben', '3. Factor benchmarks', 'Cheap copies', T`
<deal dealBen>
<p>From a factor regression follows the copy: beta of 0.7, value of 0.5 means: 0.70 in the index, 0.30 in cash, plus 0.50 long value and short growth. Alpha = return above this copy.</p>
<h3>What is found in reality?</h3>
<ul><li>Buffett’s company (1990 to 2012): CAPM alpha 0.72% a month with beta 0.5; with size and value 0.65% still significant. Explanatory power only about a quarter: a lot of individual risk.</li><li>Large pension fund: beta of 1 to shares and bonds explains nearly everything; alpha negative, about the level of its cost.</li><li>Property: factor models with bonds, listed property funds and shares explain part of it.</li></ul>
<p>Statistical proof is difficult: with an IR of 0.5 it takes 16 years for t = 2.</p>
<h3>Style analysis</h3>
<viz vizSty>
<h3>Nonlinear strategies</h3>
<viz vizNl>
<p>Not only option sellers: dynamic strategies such as rebalancing, momentum with stop-loss or merger arbitrage also have bent payoffs. Alphas and information ratios can then be manipulated.</p>`],
      ['ah-low', '4. Low risk', 'Less risk, more return', T`
<viz vizLow>
<p>The anomaly has three parts: (1) volatility is <b>negatively</b> related to future returns; (2) realised beta is negatively related to future returns; (3) minimum variance portfolios do better than the market.</p>
<table class="t"><thead><tr><th></th><th>Volatility anomaly</th><th>Beta anomaly</th></tr></thead><tbody>
<tr><td>Returns by quintile</td><td>collapse in the highest group</td><td>flat, slightly lower at the top</td></tr>
<tr><td>What is anomalous</td><td>returns themselves</td><td>Sharpe ratios and alphas</td></tr>
<tr><td>How to use it</td><td>long low, short high</td><td>leverage needed: betting against beta (BAB)</td></tr>
</tbody></table>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Betting against beta</span>$$BAB = \frac{r_L-r_f}{\beta_L}-\frac{r_H-r_f}{\beta_H}$$</div></div>
<p>With simultaneous (not past) measurement, by contrast, beta and return are positively related: the CAPM only fails because past beta is a poor forecast and because the premium is too small.</p>
<h3>Explanations</h3>
<ul><li><b>data mining</b>: refuted by other markets and periods;</li><li><b>leverage constraints</b>: whoever may not borrow buys high-beta shares and makes them expensive;</li><li><b>agency problems</b>: managers with tracking error limits cannot exploit it: buying low-beta shares with small alpha raises tracking error;</li><li><b>preferences</b>: love of lotteries, celebrity shares; optimists set prices if short sales are difficult.</li></ul>
<p>Presumably all together, and each only in part.</p>`],
      ['ah-prac', 'In practice', 'Selecting a manager', T`
<ol class="steps">
<li><b>Claim</b><span class="who">manager</span><p>“+3.1% above the index for ten years.”</p></li>
<li><b>Data</b><span class="who">analyst</span><p>Monthly, after fees, including closed funds.</p></li>
<li><b>Beta</b><span class="who">analyst</span><p>1.18: takes away 1.1%.</p></li>
<li><b>Factors</b><span class="who">analyst</span><p>Small companies 0.4, momentum 0.3: takes away 2.2%.</p></li>
<li><b>Remainder</b><span class="who">analyst</span><p>−0.2%, t = −0.1.</p></li>
<li><b>Form</b><span class="who">risk</span><p>Skewness, performance in the worst five months.</p></li>
<li><b>Price</b><span class="who">CIO</span><p>The same exposures through index funds cost 0.15 instead of 1.2%.</p></li>
<li><b>Decision</b><span class="who">CIO</span><p>No contract. One would have paid for beta.</p></li>
</ol>`],
    ],
    deals: { dealBen: { w: 740, h: 270, aria: 'Return split into copy and alpha', nodes: { M: { x: 110, y: 135, label: 'Manager', sub: 'fee 1.2%', kind: 'me', w: 140 }, I: { x: 400, y: 45, label: '0.70 index + 0.30 cash', kind: 'mkt', w: 220 }, V: { x: 400, y: 135, label: '0.50 value minus growth', kind: 'mkt', w: 220 }, A: { x: 400, y: 225, label: 'Remainder: alpha', kind: 'bank', w: 180 }, C: { x: 650, y: 90, label: 'Index funds', sub: 'fee 0.1–0.2%', kind: 'bank', w: 130 } }, edges: [{ from: 'M', to: 'I', label: '', color: 'c1' }, { from: 'M', to: 'V', label: '', color: 'c1' }, { from: 'M', to: 'A', label: '', color: 'c2' }, { from: 'C', to: 'I', label: '', color: 'muted', dash: true }, { from: 'C', to: 'V', label: '', color: 'muted', dash: true }], caption: 'The upper two parts can be bought cheaply. High fees should be paid only for the lowest.' } },
    viz: { vizReg, vizFun, vizSty, vizNl, vizLow },
    qa: [
      ['Define alpha, tracking error, information ratio and Sharpe ratio.', 'Alpha is the average return in excess of a benchmark; tracking error the standard deviation of this excess return; the information ratio is alpha divided by tracking error. The Sharpe ratio is mean excess return over the risk-free rate divided by portfolio volatility, that is, the information ratio with cash as benchmark (not risk-adjusted).', ['four definitions', 'relation']],
      ['How does the choice of benchmark affect alpha, and what is a good benchmark?', 'An inappropriate benchmark produces false alpha: ignoring a beta below one understates it, ignoring value or momentum exposure overstates it. A good benchmark is well defined, tradable, replicable and adjusted for risk; it represents a passive low-cost alternative for the investor.', ['examples', 'four properties']],
      ['State the fundamental law and its limitations.', 'IR ≈ IC × √BR: performance rises with skill and with the square root of the number of independent bets. It ignores costs and constraints, assumes constant IC, independence and mean-variance preferences. Correlated bets and falling IC with size of assets reduce breadth in reality.', ['formula', 'at least three limits']],
      ['How do style analysis and nonlinear payoffs affect measurement of alpha?', 'If factor exposures vary over time, rolling style analysis with tradable funds, non-negative weights and sum of one creates a changing benchmark. Nonlinear strategies such as selling options yield apparent alpha in linear regressions; one should include option factors or examine skewness and tail behaviour.', ['rolling, constraints', 'false alpha', 'remedies']],
      ['Describe the low-risk anomaly and its explanations.', 'Shares with low past volatility or beta have equal or higher returns than risky ones, contrary to the CAPM. For volatility the returns of the riskiest group collapse; for beta mainly Sharpe ratios decline. Explanations are leverage constraints, tracking error limits and agency problems, investor preferences for lottery-like shares, and less convincingly data mining.', ['volatility vs beta', 'explanations']],
    ],
    probs: [
      ['Ratios (3 points)', 'Portfolio 9.5%, volatility 12%; benchmark 8.0%, volatility 15%; tracking error 6%; risk-free 3%. IR, Sharpe ratios?', [
        ['IR', T`$$1.5/6 = 0.25$$`],
        ['Sharpe', T`$$0.54;\ 0.33$$`]]],
      ['Risk-adjusted benchmark (3 points)', 'Same portfolio, beta 0.73. Alpha against a beta-adjusted benchmark?', [
        ['Benchmark', T`$$3 + 0.73\cdot 5 = 6.65\%$$`],
        ['Alpha', T`$$2.85\%$$`]]],
      ['Fundamental law (3 points)', 'Target IR 0.5. IC required with 4, 100, 400 bets? How many independent bets do 400 with correlation 0.05 make?', [
        ['IC', T`$$0.25;\ 0.05;\ 0.025$$`],
        ['Independent', T`$$\frac{400}{1 + 399\cdot 0.05} = 19$$`]]],
      ['Mimicking portfolio (3 points)', 'Beta 0.7, value 0.5; index excess 6%, HML 4%; risk-free 3%. Portfolio returned 10%. Copy and alpha?', [
        ['Copy', T`$$3 + 4.2 + 2 = 9.2\%$$`],
        ['Alpha', T`$$0.8\%$$`]]],
      ['Betting against beta (3 points)', 'Low portfolio: excess 12.1%, beta 0.6. High: 9.7%, beta 1.6. Return? Positions per euro?', [
        ['Positions', T`$$1.67\ \text{long},\ 0.63\ \text{short}$$`],
        ['Return', T`$$20.2 - 6.1 = 14.1\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Fund Kestrel: 11% a year over 25 years, volatility 13%, beta 0.8, value exposure 0.4. Index: 9%, volatility 16%. Risk-free 3%, HML premium 3%. Tracking error against the index 7%, residual volatility after factors 5%. Kestrel holds 800 shares and speaks of “800 independent decisions”. In the last three years it has begun to sell index options.</p>',
    mcq: [
      ['Case: information ratio against the plain index:', ['0.29', '0.62', '2.0', '0.46'], 0, '2 / 7.'],
      ['Case: alpha against the beta-adjusted benchmark:', ['3.2%', '2.0%', '8.0%', '1.2%'], 0, '11 − (3 + 0.8 × 6) = 3.2.'],
      ['Case: alpha after considering value too, and information ratio:', ['2.0% and 0.40', '3.2% and 0.64', '2.0% and 0.29', '0.8% and 0.16'], 0, '3.2 − 0.4 × 3 = 2.0; divided by 5.'],
      ['Case: the 800 decisions are:', ['far fewer independent bets, as value ties them together', 'exactly 800 bets', 'more than 800', 'irrelevant'], 0, 'Correlated bets reduce breadth.'],
      ['Case: the sale of options requires attention because:', ['linear regressions then show alpha without skill', 'it lowers fees', 'it raises beta to 2', 'it is prohibited'], 0, 'The payoff is bent; losses occur in extremes.'],
      ['Which is not required of a good benchmark?', ['High past returns', 'Tradability', 'Clear definition', 'Risk adjustment'], 0, 'It is to be appropriate, not impressive.'],
      ['The information ratio becomes the Sharpe ratio if the benchmark is:', ['the risk-free rate', 'the market index', 'zero beta', 'HML'], 0, 'Then alpha is the excess return over cash.'],
      ['To double the IR with the same IC one needs:', ['four times as many independent bets', 'twice as many', 'half as many', 'eight times as many'], 0, 'Breadth enters through its root.'],
      ['In style analysis weights are restricted so that they:', ['are not negative and sum to one', 'are equal', 'sum to zero', 'are larger than one'], 0, 'So the copy can be realised with funds.'],
      ['The volatility anomaly shows that shares with the highest past volatility have:', ['especially low future returns', 'the highest returns', 'average returns and Sharpe ratios', 'a beta of zero'], 0, 'Contrary to every risk-based model.'],
      ['Why can a long-only manager with a tracking error limit hardly use the anomaly?', ['Low-beta shares with small alpha increase tracking error more than they earn', 'They are not listed', 'They have negative dividends', 'The limit applies only to bonds'], 0, 'The limits themselves preserve the anomaly.'],
      ['A betting-against-beta portfolio is:', ['long leveraged low-beta and short deleveraged high-beta shares', 'long high beta', 'long the index only', 'long volatility'], 0, 'Both legs are scaled to a beta of one.'],
    ],
    sum: {
      formulas: [['IR', T`$\alpha/\bar\sigma$`, ''], ['fundamental law', T`$IR\approx IC\sqrt{BR}$`, ''], ['mimicking portfolio', T`$(1-\beta)r_f+\beta r_m+h\,HML$`, ''], ['BAB', T`$\frac{r_L-r_f}{\beta_L}-\frac{r_H-r_f}{\beta_H}$`, '']],
      mistakes: [['Better than the index = alpha.', 'Risk-adjusted?'], ['1,000 shares = 1,000 bets.', 'Correlated.'], ['Alpha in a regression = skill.', 'Or options.'], ['High risk = high return.', 'Not within shares.']],
      terms: [['tracking error limit', 'maximum deviation allowed'], ['idiosyncratic volatility', 'part not explained by factors'], ['quintile', 'one fifth of shares'], ['lottery preference', 'love of small chances of large gains'], ['absolute return', 'target independent of the market']],
      goals: [['Alpha, ratios, benchmark', '<a href="#ah-alp">Part 1</a>, T1, T2, P1, P2'], ['Fundamental law', '<a href="#ah-law">Part 2</a>, T3, P3'], ['Factor regression, style, nonlinear', '<a href="#ah-ben">Part 3</a>, T4, P4'], ['Low-risk anomaly', '<a href="#ah-low">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2im/factors">Factors</a>. Next: <a href="#/frm2im/construction">Portfolio Construction</a>.',
    },
    defs: { a: ['Alpha', ''], T: ['Number of periods', ''], r: ['Portfolio return', ''], B: ['Benchmark return', ''], s: ['Tracking error', ''], I: ['Information ratio', ''], C: ['Information coefficient', ''], N: ['Breadth: independent bets', ''], S: ['Sharpe ratio', ''], f: ['Risk-free rate', ''], v: ['Volatility', ''], b: ['Beta', ''], h: ['Value exposure', ''], H: ['High minus low factor', ''], L: ['Return of the low-beta portfolio', ''], K: ['Return of the high-beta portfolio', ''], m: ['Market return', ''] },
    symbols: [['r^{bmk}_t', 'B'], ['HML', 'H'], ['IR', 'I'], ['IC', 'C'], ['BR', 'N'], ['SR', 'S'], ['r_t', 'r'], ['\\bar r', 'r'], ['\\bar\\sigma', 's'], ['r_f', 'f'], ['r_L', 'L'], ['r_H', 'K'], ['r_m', 'm'], ['\\beta_L', 'b'], ['\\beta_H', 'b'], ['\\beta', 'b'], ['\\alpha', 'a'], ['\\sigma', 'v'], ['T', 'T'], ['h', 'h']],
    terms: [['momentum', 'Continuation of recent price trends.'], ['merger arbitrage', 'Buying takeover targets.'], ['skewness', 'Asymmetry of a distribution.']],
  });
})();
