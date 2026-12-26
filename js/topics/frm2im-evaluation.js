/* FRM Part II · Risk Management and Investment Management · Portfolio Performance Evaluation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizRet(root) {
    const f = frame(root, 'Time-weighted or money-weighted?', 'Share costs 50 at the start. You buy one, and another after a year. Dividend of 2 per share a year.');
    const a = slider(f.ctr, { label: 'Price after one year', min: 20, max: 120, step: 1, value: 53, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Price after two years', min: 20, max: 120, step: 1, value: 54, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Shares bought after year 1', min: 0, max: 10, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const r1 = (a.value + 2) / 50 - 1, r2 = (b.value + 2) / a.value - 1, g = Math.sqrt((1 + r1) * (1 + r2)) - 1, C = [-50, 2 - k.value * a.value, (1 + k.value) * (b.value + 2)], v = r => C[0] + C[1] / (1 + r) + C[2] / (1 + r) ** 2; let lo = -0.95, hi = 5; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (v(m) > 0) lo = m; else hi = m; } const m = (lo + hi) / 2;
      f.plot.innerHTML = table(['', 'Year 1', 'Year 2', 'Result'], [['Return of the share', h1(r1), h1(r2), `time-weighted (geometric) <b>${h2(g)}</b>`], ['Your cash flows', s0(C[1]), s0(C[2]), `money-weighted <b>${h2(m)}</b>`]], []);
      f.out.innerHTML = `<span>${m < g - 0.0005 ? 'You had more money at work in the <b>worse</b> year' : m > g + 0.0005 ? 'You had more money at work in the <b>better</b> year' : 'No difference'}</span>`;
      explain(f.calc, [['', T`-50 + \frac{${F(C[1], 0)}}{1+r} + \frac{${F(C[2], 0)}}{(1+r)^2} = 0 \Rightarrow r = ${P(m, 2)}`], ['Managers do not decide when customers pay in: they are measured time-weighted. Whoever decides on timing (private equity, you yourself) money-weighted.', null]]);
    }
    upd();
  }

  function vizMea(root) {
    const f = frame(root, 'Five measures for one portfolio', 'Annual figures; choose P and compare with Q (return 16%, volatility 30%, beta 1.4).');
    const r = slider(f.ctr, { label: 'Return of P', min: 0, max: 0.3, step: 0.005, value: 0.11, format: p1 }, upd), s = slider(f.ctr, { label: 'Volatility of P', min: 0.05, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd), b = slider(f.ctr, { label: 'Beta of P', min: 0.1, max: 2, step: 0.05, value: 0.7, format: n2 }, upd), m = slider(f.ctr, { label: 'Market return (volatility 18%, risk-free 4%)', min: -0.1, max: 0.25, step: 0.005, value: 0.1, format: p1 }, upd);
    function upd() {
      const g = (R, S, B) => { const e = R - 0.04, M = m.value - 0.04, al = e - B * M, u = Math.sqrt(Math.max(1e-6, S * S - B * B * 0.0324)); return [e / S, e / B, al, al / u, 0.18 * (e / S) - M]; }, p = g(r.value, Math.max(s.value, b.value * 0.18 + 0.005), b.value), q = g(0.16, 0.3, 1.4), M = [(m.value - 0.04) / 0.18, m.value - 0.04, 0, 0, 0], N = ['Sharpe', 'Treynor', 'Jensen’s alpha', 'Information ratio', 'M²'], F0 = [s2, h1, h1, s2, h1];
      f.plot.innerHTML = table(['Measure', 'P', 'Q', 'Market', 'Better', 'Relevant if'], N.map((n, i) => [n, F0[i](p[i]), F0[i](q[i]), F0[i](M[i]), Math.abs(p[i] - q[i]) < 1e-9 ? '=' : p[i] > q[i] ? 'P' : 'Q', ['whole wealth', 'one of many funds', 'part of evaluation', 'added to an index portfolio', 'whole wealth, in %'][i]]), []);
      f.out.innerHTML = s.value < b.value * 0.18 + 0.005 ? '<span>Volatility cannot be lower than beta × market volatility; it was raised</span>' : `<span>By Sharpe <b>${p[0] > q[0] ? 'P' : 'Q'}</b>, by alpha <b>${p[2] > q[2] ? 'P' : 'Q'}</b></span>`;
      explain(f.calc, [['M² of P: mix with Treasury bills until volatility is 18%:', T`M^2 = \sigma_M(S_P - S_M) = 18\%\,(${F(p[0], 2)} - ${FP(M[0], 2)}) = ${P(p[4], 1)}`], ['Higher alpha with much individual risk may be useless as the only investment, and valuable as an addition.', null]]);
    }
    upd();
  }

  function vizTim(root) {
    const f = frame(root, 'Market timing in a scatter plot', 'Manager increases beta if the market rises. Regression of Treynor–Mazuy (curve) and Henriksson–Merton (kink).');
    const c = slider(f.ctr, { label: 'Additional beta in good markets', min: -1, max: 1.5, step: 0.05, value: 0.6, format: s2 }, upd), a = slider(f.ctr, { label: 'Selection (alpha a month)', min: -0.01, max: 0.01, step: 0.001, value: 0, format: h1 }, upd); let sd = 4; button(f, 'New data', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), D = Array.from({ length: 120 }, () => { const m = 0.006 + 0.045 * normal(R); return [m, a.value + 0.6 * m + (m > 0 ? c.value * m : 0) + 0.012 * normal(R)]; }), y = D.map(d => d[1]), t0 = mols(D.map(d => [d[0], d[0] ** 2]), y), h = mols(D.map(d => [d[0], Math.max(0, d[0])]), y), g = x => h.b[0] + h.b[1] * x + h.b[2] * Math.max(0, x), q = x => t0.b[0] + t0.b[1] * x + t0.b[2] * x * x, X = linspace(-0.12, 0.13, 80);
      draw(f.plot, { height: 210, x: { domain: [-0.12, 0.13], label: 'Market excess return', format: p0 }, y: { domain: [Math.min(-0.12, ...D.map(d => d[1])) - 0.01, Math.max(0.1, ...D.map(d => d[1])) + 0.01], label: 'Fund', format: p0 }, legend: [{ label: 'curve', color: C4 }, { label: 'kink', color: C2 }], series: [{ type: 'points', data: D.filter(d => d[0] > -0.12 && d[0] < 0.13), color: C1, r: 3 }, { type: 'line', data: X.map(x => [x, q(x)]), color: C4, width: 2.5 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C2, width: 2.5 }] });
      f.out.innerHTML = `<span>Curvature c = <b>${s1(t0.b[2])}</b></span><span>Kink: additional beta <b>${s2(h.b[2])}</b> (true ${s2(c.value)})</span><span>Alpha ${h2(h.b[0])} a month</span>`;
      explain(f.calc, [['', T`r_P - r_f = a + b\,r_M + c\,\max(0, r_M):\quad ${F(h.b[0], 4)} + ${FP(h.b[1], 2)}\,r_M + ${FP(h.b[2], 2)}\max(0,r_M)`], ['In studies most funds have c below zero: beta tends to be too low in rising markets, partly because of incoming cash.', null]]);
    }
    upd();
  }

  function vizAtt(root) {
    const f = frame(root, 'Attribution of excess return', 'Benchmark 60 / 30 / 10 in shares, bonds, cash with returns of 5.8, 1.45, 0.48% a month.');
    const w = slider(f.ctr, { label: 'Share weight of the manager', min: 0, max: 0.95, step: 0.01, value: 0.7, format: p0 }, upd), u = slider(f.ctr, { label: 'Bond weight', min: 0, max: 0.95, step: 0.01, value: 0.07, format: p0 }, upd), a = slider(f.ctr, { label: 'Return of the manager’s shares', min: 0, max: 0.12, step: 0.0005, value: 0.073, format: p2 }, upd), b = slider(f.ctr, { label: 'Return of the manager’s bonds', min: -0.02, max: 0.05, step: 0.0005, value: 0.019, format: p2 }, upd);
    function upd() {
      const v = Math.min(u.value, 1 - w.value), W = [w.value, v, 1 - w.value - v], B = [0.6, 0.3, 0.1], RB = [0.058, 0.0145, 0.0048], RP = [a.value, b.value, 0.0048], al = W.map((x, i) => (x - B[i]) * RB[i]), se = W.map((x, i) => x * (RP[i] - RB[i])), S = x => x.reduce((p, q) => p + q, 0), rb = S(B.map((x, i) => x * RB[i])), rp = S(W.map((x, i) => x * RP[i]));
      f.plot.innerHTML = table(['', 'Weight', 'Benchmark', 'Allocation effect', 'Selection effect'], ['Shares', 'Bonds', 'Cash'].map((n, i) => [n, p0(W[i]), p0(B[i]), h2(al[i]), h2(se[i])]).concat([['Sum', '100%', '100%', `<b>${h2(S(al))}</b>`, `<b>${h2(S(se))}</b>`]]), [3]);
      f.out.innerHTML = `<span>Portfolio ${p2(rp)}, benchmark ${p2(rb)}</span><span>Excess return <b>${h2(rp - rb)}</b></span>`;
      explain(f.calc, [['Shares:', T`(${F(W[0], 2)} - 0.60)\cdot 5.80\% + ${F(W[0], 2)}\,(${P(a.value, 2)} - 5.80\%) = ${P(al[0], 2)} + ${FP(se[0] * 100, 2)}\%`], ['Selection can be divided again: by industries and by individual shares.', null]]);
    }
    upd();
  }

  function vizMan(root) {
    const f = frame(root, 'Sharpe ratio can be manipulated', 'Two years: a manager had luck in the first and changes risk for the second.');
    const s = slider(f.ctr, { label: 'Risk in year 2 in relation to year 1', min: 0, max: 4, step: 0.05, value: 1, format: n2 }, upd), a = slider(f.ctr, { label: 'Excess return of year 1 (volatility 10%)', min: -0.1, max: 0.3, step: 0.01, value: 0.15, format: h0 }, upd);
    function upd() {
      const g = k => { const m1 = a.value, m2 = 0.05 * k, v1 = 0.01, v2 = 0.01 * k * k, m = (m1 + m2) / 2, v = (v1 + v2) / 2 + ((m1 - m2) / 2) ** 2; return m / Math.sqrt(v); }, X = linspace(0, 4, 80).map(k => [k, g(k)]), b = X.reduce((p, q) => q[1] > p[1] ? q : p);
      draw(f.plot, { height: 180, x: { domain: [0, 4], label: 'Risk in the second year', format: n0 }, y: { domain: [Math.min(0, ...X.map(x => x[1])) - 0.05, Math.max(0.6, ...X.map(x => x[1])) * 1.05], label: 'Sharpe ratio over two years', format: n1 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'hline', value: 0.5, color: MUTED }, { type: 'points', data: [[s.value, g(s.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Now <b>${n2(g(s.value)).replace('-', '−')}</b></span><span>Best with risk of ${n2(b[0])}: <b>${n2(b[1])}</b></span><span>True ratio 0.50 each year</span>`;
      explain(f.calc, [[a.value > 0.05 ? 'After good luck: less risk preserves the average.' : 'After bad luck: more risk so that the bad year counts less.', null], ['Neither has anything to do with skill. A manipulation-proof measure (Ingersoll and others) weighs returns with a constant risk aversion, similar to Morningstar’s MRAR.', T`\Theta = \frac{1}{1-\rho}\ln\!\left(\frac1T\sum_t\left(\frac{1+r_t}{1+r_f}\right)^{1-\rho}\right)`]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/evaluation', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 8',
    title: 'Portfolio Performance Evaluation',
    lead: 'A fund doubles its money in a year in which it manages 10 million. Everyone wants to join in, 10 billion arrive, and next year it halves. The advertisement truthfully says: average annual return plus 25%. Its investors have lost billions. Performance measurement is the art of asking what exactly a number is true for.',
    tex: T`M^2 = \htmlClass{c-beta}{\sigma_M}\,(S_P - \htmlClass{c-prem}{S_M})`,
    legend: [['c-beta', 'volatility of the market'], ['c-prem', 'Sharpe ratio of the market']],
    story: [
      ['ev-ret', '<path d="M12 50 L44 34 L76 42 L108 12" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="44" cy="34" r="6" fill="var(--hero-accent)"/><circle cx="76" cy="42" r="10" fill="var(--hero-accent)"/>', 'Returns', 'Of the fund or of your money?'],
      ['ev-ris', '<path d="M14 54 H108 M16 56 V8" stroke="currentColor" stroke-width="5"/><path d="M16 46 L102 14" stroke="currentColor" stroke-width="4"/><circle cx="58" cy="18" r="7" fill="var(--hero-accent)"/>', 'Risk-adjusted', 'Five measures, three questions'],
      ['ev-tim', '<path d="M14 40 L60 34 L104 8" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M60 8 V56" stroke="currentColor" stroke-width="4" stroke-dasharray="5 4"/>', 'Timing', 'A free call option'],
      ['ev-att', '<rect x="20" y="10" width="80" height="14" fill="currentColor"/><rect x="20" y="28" width="46" height="12" fill="var(--hero-accent)"/><rect x="66" y="44" width="34" height="12" fill="none" stroke="currentColor" stroke-width="4"/>', 'Attribution', 'Allocation and selection'],
    ],
    secs: [
      ['ev-theory', '0. Theory', 'What is a good result?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Time-weighted return</b><p>Geometric mean of period returns; independent of cash flows.</p></div>
<div><b>Money-weighted return</b><p>Internal rate of return of the investor’s cash flows.</p></div>
<div><b>Sharpe ratio</b><p>Excess return per volatility.</p></div>
<div><b>Treynor ratio</b><p>Excess return per beta.</p></div>
<div><b>Jensen’s alpha</b><p>Return above the CAPM.</p></div>
<div><b>Information ratio</b><p>Alpha per unit of residual risk.</p></div>
<div><b>M²</b><p>Sharpe ratio expressed in per cent.</p></div>
<div><b>Bogey</b><p>Neutral portfolio for attribution.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Treynor (1965), Sharpe (1966) and Jensen (1968) developed their measures within three years. Jensen examined 115 funds and hardly found one that beat a simple purchase of the index after costs. The result was unpopular and has been confirmed since. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the measure depends on the use</h3>
<p>If the fund is your entire wealth, total risk counts (Sharpe). If it is one of many, only beta (Treynor). If it is added to an index portfolio, alpha per individual risk (information ratio).</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risk is constant.</b> If the manager changes it, all measures are distorted.</p>
<p><b>2. Returns are approximately normal.</b> Otherwise the measures reward hidden tail risks.</p>
<p><b>3. Enough data.</b> Noise is ten times larger than the signal.</p>
</div>`],
      ['ev-ret', '1. Returns', 'Of the fund or of your money?', T`
<viz vizRet>
<table class="t"><thead><tr><th></th><th>Time-weighted</th><th>Money-weighted</th></tr></thead><tbody>
<tr><td>Question</td><td>How well did the manager invest?</td><td>How did my money grow?</td></tr>
<tr><td>Cash flows</td><td>no influence</td><td>large influence</td></tr>
<tr><td>Use</td><td>funds, industry standard</td><td>private equity, own planning</td></tr>
</tbody></table>
<p>Average: the geometric mean describes the past; the arithmetic is the better estimate for next year. Detailed: <a href="#/cfa3perf/evaluation">CFA: performance evaluation</a>, <a href="#/cfa3perf/gips">GIPS</a>.</p>`],
      ['ev-ris', '2. Risk-adjusted measures', 'Five measures, three questions', T`
<viz vizMea>
<div class="fgrid">
<div class="fcard"><span class="flabel">Sharpe</span>$$S_P=\frac{\bar r_P-\bar r_f}{\sigma_P}$$</div>
<div class="fcard"><span class="flabel">Treynor</span>$$T_P=\frac{\bar r_P-\bar r_f}{\beta_P}$$</div>
<div class="fcard"><span class="flabel">Jensen</span>$$\alpha_P=\bar r_P-[\bar r_f+\beta_P(\bar r_M-\bar r_f)]$$</div>
<div class="fcard"><span class="flabel">Information ratio</span>$$IR=\frac{\alpha_P}{\sigma(e_P)}$$</div>
</div>
<p>M²: mix the portfolio with Treasury bills (or borrow) until it is as volatile as the market, then compare returns. Similarly T²: match beta. Graphically: M² is the vertical distance between the capital allocation lines at σ_M, T² that at beta 1.</p>
<p>Connection: positive alpha is necessary for a better Sharpe ratio than the market, but not sufficient: $S_P = \frac{\alpha_P}{\sigma_P}+\rho S_M$.</p>
<h3>Significance</h3>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">t-value of alpha</span>$$t=\frac{\alpha}{\sigma(e)/\sqrt N}$$</div></div>
<p>Alpha of 0.2% a month, residual volatility 2%: t = 2 requires 400 months. A manager would retire before being proved.</p>
<h3>Style analysis</h3>
<p>Sharpe’s regression on index portfolios with non-negative weights summing to one: over 90% of return variation of funds is explained by style. The rest is selection. In detail: <a href="#/frm2im/alpha">Alpha</a>.</p>
<h3>Manipulation</h3>
<viz vizMan>`],
      ['ev-tim', '3. Timing', 'A free call option', T`
<viz vizTim>
<div class="fgrid">
<div class="fcard"><span class="flabel">Treynor–Mazuy</span>$$r_P-r_f=a+b\,r_M+c\,r_M^2+e$$</div>
<div class="fcard"><span class="flabel">Henriksson–Merton</span>$$r_P-r_f=a+b\,r_M+c\,r_M D+e$$</div>
</div>
<p>D = 1 if the market rises, otherwise 0. c &gt; 0 means timing ability.</p>
<h3>Value of perfect timing</h3>
<p>A perfect timer receives the better of market and Treasury bills every year: that is a call on the market with the strike price equal to the risk-free growth.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Value per euro and year</span>$$2N\!\left(\tfrac12\sigma_M\sqrt T\right)-1$$</div>
<div class="fcard"><span class="flabel">Imperfect timer</span>$$(P_1+P_2-1)\cdot C$$</div>
</div>
<p>P₁ and P₂: share of correctly recognised bull and bear markets. Whoever always says “up” has P₁ = 1, P₂ = 0: value zero. With 20% volatility perfect timing is worth 8% of assets a year. Who offers this does not need customers.</p>`],
      ['ev-att', '4. Attribution', 'Allocation and selection', T`
<viz vizAtt>
<div class="fgrid">
<div class="fcard"><span class="flabel">Allocation</span>$$\sum_i(w_{Pi}-w_{Bi})\,r_{Bi}$$</div>
<div class="fcard"><span class="flabel">Selection</span>$$\sum_i w_{Pi}\,(r_{Pi}-r_{Bi})$$</div>
</div>
<deal dealAtt>
<p>The three stages: (1) asset allocation, (2) sectors within a class, (3) securities within a sector. The bogey must be fixed beforehand and be neutral. Attribution explains return, not risk: a gain from allocation may be a gain from more risk.</p>`],
      ['ev-prac', 'In practice', 'Judging a fund', T`
<ol class="steps">
<li><b>Purpose</b><span class="who">investor</span><p>Addition to an index portfolio: information ratio.</p></li>
<li><b>Return</b><span class="who">analyst</span><p>Time-weighted, after costs, monthly, ten years.</p></li>
<li><b>Style</b><span class="who">analyst</span><p>62% large value, 30% small value, 8% cash.</p></li>
<li><b>Alpha</b><span class="who">analyst</span><p>0.12% a month, residual risk 1.6%.</p></li>
<li><b>Significance</b><span class="who">analyst</span><p>t = 0.82: not proved.</p></li>
<li><b>Timing</b><span class="who">analyst</span><p>c = −0.1: none.</p></li>
<li><b>Attribution</b><span class="who">manager</span><p>Two thirds from one sector in one year.</p></li>
<li><b>Decision</b><span class="who">investor</span><p>Index fund, plus a watch list.</p></li>
</ol>`],
    ],
    deals: { dealAtt: { w: 740, h: 270, aria: 'Splitting the excess return', nodes: { E: { x: 105, y: 135, label: 'Excess return', sub: '+1.37%', kind: 'bank', w: 150 }, A: { x: 350, y: 60, label: 'Allocation', sub: '+0.31%', kind: 'me', w: 140 }, S: { x: 350, y: 210, label: 'Selection', sub: '+1.06%', kind: 'me', w: 140 }, X: { x: 620, y: 135, label: 'Sectors', sub: 'overweight in good ones', kind: 'mkt', w: 180 }, Y: { x: 620, y: 225, label: 'Securities', sub: 'better within sectors', kind: 'mkt', w: 180 } }, edges: [{ from: 'E', to: 'A', label: '', color: 'c1' }, { from: 'E', to: 'S', label: '', color: 'c1' }, { from: 'S', to: 'X', label: '', color: 'c3' }, { from: 'S', to: 'Y', label: '', color: 'c3' }], caption: 'Example of one month: with 70% shares instead of 60%, a manager gained 0.31% by allocation, the rest by better securities.' } },
    viz: { vizRet, vizMea, vizTim, vizAtt, vizMan },
    qa: [
      ['Differentiate time-weighted and dollar-weighted returns and state their uses.', 'The time-weighted return is the geometric mean of the period returns and is unaffected by deposits and withdrawals; it is used to evaluate managers who do not control cash flows. The dollar-weighted return is the internal rate of return of all cash flows, giving more weight to periods with more money; it describes the investor’s result and is used when the manager controls the cash flows.', ['definitions', 'who controls flows']],
      ['When is which risk-adjusted measure appropriate?', 'Sharpe and M² if the portfolio is the investor’s entire risky investment; Treynor and T² if it is one of many subportfolios, so that only systematic risk matters; the information ratio if it is mixed as an active portfolio with a passive one. Jensen’s alpha alone does not suffice for a ranking, since it depends on leverage and ignores residual risk.', ['Sharpe', 'Treynor', 'IR', 'alpha']],
      ['Why is it so difficult to evaluate active managers?', 'Alphas are small compared with residual volatility, so significance needs decades. Meanwhile portfolios, managers and risk change, style and survivorship bias distort comparisons, and measures can be manipulated by dynamic risk changes or options.', ['noise', 'changing composition', 'manipulation']],
      ['How is market timing measured and valued?', 'Regressions with a squared term (Treynor–Mazuy) or a dummy variable (Henriksson–Merton) show whether beta is higher in rising markets. Perfect timing equals a call on the market with strike at risk-free growth, worth 2N(σ√T/2) − 1; an imperfect timer is worth (P₁ + P₂ − 1) times that.', ['two regressions', 'option value']],
      ['Explain performance attribution.', 'Excess return over a bogey is decomposed: allocation effect equals weight differences times benchmark returns; selection effect equals portfolio weights times return differences within classes, which can be split again into sectors and securities. The sum gives total excess return. It is not adjusted for risk.', ['formulas', 'levels', 'no risk']],
    ],
    probs: [
      ['Two returns (3 points)', 'Price 50, then 53, then 54; dividend 2 each year. One share, a second one after a year. Both returns?', [
        ['Time-weighted', T`$$\sqrt{1.10\cdot\frac{56}{53}} - 1 = 7.81\%$$`],
        ['Money-weighted', T`$$-50 - \frac{51}{1+r} + \frac{112}{(1+r)^2} = 0 \Rightarrow 7.12\%$$`]]],
      ['Measures (4 points)', 'P: 11%, volatility 15%, beta 0.7. Market 10%, 18%. Risk-free 4%. Sharpe, Treynor, alpha, M²?', [
        ['Sharpe', T`$$0.467\ (\text{market } 0.333)$$`],
        ['Treynor', T`$$10\%$$`],
        ['Alpha', T`$$2.8\%$$`],
        ['M²', T`$$18\,(0.467 - 0.333) = 2.4\%$$`]]],
      ['Significance (2 points)', 'Alpha 0.2% a month, residual volatility 2%. t after 60 months? Months for t = 2?', [
        ['t', T`$$0.77$$`],
        ['Months', T`$$400$$`]]],
      ['Timing (3 points)', 'Volatility 20%, one year. Value of perfect timing? Timer with P₁ = 0.6, P₂ = 0.7?', [
        ['Perfect', T`$$2N(0.1) - 1 = 7.97\%$$`],
        ['Actual', T`$$0.3\cdot 7.97 = 2.39\%$$`]]],
      ['Attribution (4 points)', 'Benchmark 60/30/10: 5.8, 1.45, 0.48%. Manager 70/7/23: 7.3, 1.9, 0.48%. Allocation, selection, sum?', [
        ['Allocation', T`$$0.1\cdot 5.8 - 0.23\cdot 1.45 + 0.13\cdot 0.48 = 0.31\%$$`],
        ['Selection', T`$$0.7\cdot 1.5 + 0.07\cdot 0.45 = 1.08\%$$`],
        ['Sum', T`$$1.39\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Fund A: return 13%, volatility 24%, beta 0.9. Fund B: 12%, 17%, 0.9. Market: 11%, 16%. Risk-free 3%. The foundation Lark already holds an index portfolio and wants to add 10% of an active fund; family Wren wants to put its entire wealth into one fund. Five years of data are available. Fund A advertises: “right in 65% of all market forecasts” in a market that rose in 65% of the months; the manager always forecast rising prices.</p>',
    mcq: [
      ['Case: alphas of A and B:', ['2.8% and 1.8%', '10% and 9%', '2.0% and 1.0%', '0.42 and 0.53'], 0, '13 − (3 + 0.9 × 8) and 12 − 10.2.'],
      ['Case: which fund suits family Wren?', ['B, since its Sharpe ratio is higher (0.53 versus 0.42)', 'A, because of the higher alpha', 'A, because of Treynor', 'Neither can be compared'], 0, 'With the entire wealth total risk counts.'],
      ['Case: information ratios for Lark (residual risk A 19.2%, B 9.0%):', ['0.15 and 0.20: B', '0.42 and 0.53: B', '2.8 and 1.8: A', '0.20 and 0.15: A'], 0, 'Alpha divided by residual volatility.'],
      ['Case: the timing ability of A’s manager is worth:', ['zero', '65% of perfect timing', '30%', '8%'], 0, 'P₁ + P₂ − 1 = 1 + 0 − 1.'],
      ['Managers who do not control deposits and withdrawals should be measured by:', ['time-weighted return', 'money-weighted return', 'total profit in euros', 'IRR'], 0, 'Otherwise customers’ timing would be attributed to them.'],
      ['M² measures:', ['difference in return at equal volatility with the market', 'alpha squared', 'return at equal beta', 'timing'], 0, 'It is the Sharpe comparison in per cent.'],
      ['The Treynor ratio is relevant if the portfolio:', ['is one of many in a diversified fund', 'is the entire wealth', 'has no beta', 'contains options'], 0, 'Then only systematic risk remains.'],
      ['A portfolio with positive alpha has a higher Sharpe ratio than the market:', ['not necessarily, because of individual risk', 'always', 'never', 'only with beta over 1'], 0, 'S = α/σ + ρ·S_M.'],
      ['In the Henriksson–Merton regression timing ability shows in:', ['a positive coefficient of the market return times dummy', 'a high a', 'a high R²', 'a negative b'], 0, 'Beta is higher when the market rises.'],
      ['How can a manager raise the Sharpe ratio without skill after a lucky first half?', ['Reduce risk in the second half', 'Increase risk sharply', 'Change benchmark', 'Pay dividends'], 0, 'So the good average is preserved.'],
      ['The allocation effect is calculated as:', ['weight difference times benchmark return of the class', 'manager’s weight times return difference', 'alpha times beta', 'return difference times benchmark weight'], 0, 'The second alternative is the selection effect.'],
      ['Style analysis shows that differences in fund returns are explained mainly by:', ['style (asset classes held)', 'selection of single shares', 'fees', 'timing'], 0, 'R² mostly above 90%.'],
    ],
    sum: {
      formulas: [['Sharpe, Treynor', T`$\frac{\bar r-r_f}{\sigma},\ \frac{\bar r-r_f}{\beta}$`, ''], ['M²', T`$\sigma_M(S_P-S_M)$`, ''], ['t', T`$\alpha\sqrt N/\sigma(e)$`, ''], ['timer', T`$(P_1+P_2-1)C$`, ''], ['attribution', T`$\sum\Delta w\,r_B+\sum w_P\Delta r$`, '']],
      mistakes: [['Highest alpha = best fund.', 'Depends on use.'], ['65% correct = timing.', 'P₁ + P₂ − 1.'], ['Five years prove it.', 'Decades.'], ['Attribution measures skill.', 'Not adjusted for risk.']],
      terms: [['percentile', 'rank among 100'], ['residual risk', 'volatility of the regression error'], ['MRAR', 'Morningstar risk-adjusted return'], ['load', 'sales charge of a fund'], ['benchmark index fund', 'investable alternative']],
      goals: [['Returns', '<a href="#ev-ret">Part 1</a>, T1, P1'], ['Risk-adjusted, significance, style, manipulation', '<a href="#ev-ris">Part 2</a>, T2, T3, P2, P3'], ['Timing', '<a href="#ev-tim">Part 3</a>, T4, P4'], ['Attribution', '<a href="#ev-att">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2im/monitoring">Risk Monitoring and Performance Measurement</a>. Next: <a href="#/frm2im/hedgefunds">Hedge Funds</a>.',
    },
    defs: { S: ['Sharpe ratio of portfolio or market', ''], s: ['Volatility', ''], T: ['Treynor ratio; T: time in years', ''], a: ['Jensen’s alpha', ''], b: ['Beta', ''], r: ['Return', ''], f: ['Risk-free rate', ''], e: ['Residual volatility', ''], I: ['Information ratio', ''], N: ['Number of observations', ''], c: ['Timing coefficient', ''], P: ['Share of rising (1) or falling (2) markets forecast correctly', ''], C: ['Value of perfect timing', ''], w: ['Weight in portfolio (P) or benchmark (B)', ''], x: ['Correlation with the market', ''], M: ['Modigliani measure', ''] },
    symbols: [['M^2', 'M'], ['S_P', 'S'], ['S_M', 'S'], ['T_P', 'T'], ['\\sigma(e_P)', 'e'], ['\\sigma(e)', 'e'], ['\\sigma_M', 's'], ['\\sigma_P', 's'], ['\\alpha_P', 'a'], ['\\alpha', 'a'], ['\\beta_P', 'b'], ['\\bar r_P', 'r'], ['\\bar r_M', 'r'], ['\\bar r_f', 'f'], ['r_f', 'f'], ['r_M', 'r'], ['r_P', 'r'], ['w_{Pi}', 'w'], ['w_{Bi}', 'w'], ['r_{Pi}', 'r'], ['r_{Bi}', 'r'], ['P_1', 'P'], ['P_2', 'P'], ['IR', 'I'], ['\\rho', 'x'], ['N', 'N'], ['c', 'c'], ['C', 'C']],
    terms: [['CAPM', 'Model in which expected return depends on beta.'], ['Treasury bills', 'Short-term government securities.'], ['survivorship bias', 'Distortion because failures are missing.']],
  });
})();
