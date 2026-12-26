/* CFA Level I 2027 · Equities · Module 12: CAPM, Market Model and Other Factor-Based Models
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, F, P, PP, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean } = KT.tools;
  const sg = (x, f) => (x < 0 ? '−' : '+') + f(Math.abs(x));

  function vizPaid(root) {
    const f = frame(root, 'Which risk is paid for?', 'The market fluctuates by 18% a year. We hold n shares of the same kind, whose own events are independent of each other. How much of the risk of one share remains?');
    const s = slider(f.ctr, { label: 'Volatility of a share', min: 0.18, max: 0.8, step: 0.01, value: 0.36, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation with the market', min: 0.05, max: 0.95, step: 0.05, value: 0.5, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Number of shares', min: 1, max: 50, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const b = c.value * s.value / 0.18, m = b * 0.18, e2 = s.value ** 2 - m * m, y = k => Math.sqrt(m * m + e2 / k), G = Array.from({ length: 50 }, (_, i) => i + 1);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [1, 50], label: 'Number of shares', format: n0, ticks: [1, 10, 20, 30, 40, 50] }, y: { domain: [0, s.value * 1.1], label: 'Volatility of the portfolio', format: p0 }, legend: [{ label: 'total risk', color: C1 }, { label: 'market part, this is paid for', color: C4 }], series: [KT.tools.band(G, () => m, k => y(k), C2, 0.15), { type: 'hline', value: m, color: C4 }, { type: 'line', data: G.map(k => [k, y(k)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, y(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Beta: <b>${n2(b)}</b></span><span>Market part of the variance of a share: <b>${p0(c.value ** 2)}</b></span><span>Required return (3.5% + beta · 5%): <b>${p1(0.035 + 0.05 * b)}</b></span>`;
      explain(f.calc, [
        ['Beta:', T`${F(c.value, 2)}\cdot\frac{${P(s.value, 0)}}{18\%} = ${F(b, 2)}`],
        ['Variance in two parts:', T`${F(b, 2)}^2\cdot 0.18^2 + \sigma_\varepsilon^2 = ${F(m * m, 4)} + ${F(e2, 4)} = ${F(s.value ** 2, 4)}`],
        ['With this many shares only the own part gets smaller:', T`\sqrt{${F(m * m, 4)} + \frac{${F(e2, 4)}}{${n.value}}} = ${P(y(n.value), 1)}`],
        ['The market does not pay for the pink area, because anyone can get rid of it for free.', null],
      ]);
    }
    upd();
  }

  function vizBeta(root) {
    const f = frame(root, 'Five years of data: what is beta?', 'The true beta is known only to us. Each point is one month. The regression line tries to guess it from 60 points.');
    const b = slider(f.ctr, { label: 'True beta', min: 0.2, max: 2, step: 0.1, value: 1.1, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Own volatility of the share, a month', min: 0.01, max: 0.15, step: 0.01, value: 0.07, format: p0 }, upd);
    let seed = 5; button(f, 'Other five years', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), X = Array.from({ length: 60 }, () => 0.007 + 0.045 * normal(R)), Y = X.map(x => b.value * x + e.value * normal(R)), mx = mean(X), my = mean(Y), Sxx = X.reduce((s, x) => s + (x - mx) ** 2, 0), bh = X.reduce((s, x, i) => s + (x - mx) * (Y[i] - my), 0) / Sxx, ah = my - bh * mx, se = Math.sqrt(X.reduce((s, x, i) => s + (Y[i] - ah - bh * x) ** 2, 0) / 58 / Sxx), ad = bh * 2 / 3 + 1 / 3;
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [-0.15, 0.15], label: 'Return of the market in the month', format: p0, ticks: [-0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15] }, y: { domain: [-0.4, 0.4], label: 'Return of the share', format: p0, ticks: [-0.4, -0.2, 0, 0.2, 0.4] }, legend: [{ label: 'estimated line', color: C1 }, { label: 'true line', color: C4 }], series: [{ type: 'line', data: [[-0.15, -0.15 * b.value], [0.15, 0.15 * b.value]], color: C4, width: 2 }, { type: 'line', data: [[-0.15, ah - 0.15 * bh], [0.15, ah + 0.15 * bh]], color: C1, width: 3 }, { type: 'points', data: X.map((x, i) => [x, Y[i]]).filter(z => Math.abs(z[0]) <= 0.15 && Math.abs(z[1]) <= 0.4), color: C3, r: 3.5 }] });
      const wd = 4 * se * 0.05;
      f.out.innerHTML = `<span>Estimated beta: <b>${n2(bh)}</b> (true: ${n1(b.value)})</span><span>95% range: <b>${n2(bh - 2 * se)}</b> to <b>${n2(bh + 2 * se)}</b></span><span>Adjusted beta: <b>${n2(ad)}</b></span>`;
      explain(f.calc, [
        ['Slope of the regression and its standard error:', T`\hat\beta = ${F(bh, 2)},\qquad SE = ${F(se, 2)}`],
        ['Approximate 95% range:', T`${F(bh, 2)}\pm 2\cdot ${F(se, 2)}`],
        ['With a premium of 5% the required return is uncertain within a band of:', T`4\cdot ${F(se, 2)}\cdot 5\% = ${P(wd, 1)}`],
        ['Adjusted beta: two thirds of the estimate, one third of the average, 1:', T`\tfrac23\cdot ${F(bh, 2)} + \tfrac13 = ${F(ad, 2)}`],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Same business, different debt', 'The business has an unlevered beta. As debt grows, less equity carries the same risk. Tax 25%, risk-free rate 4%, premium 5%, cost of debt 6%.');
    const u = slider(f.ctr, { label: 'Beta of the business', min: 0.3, max: 1.5, step: 0.01, value: 0.83, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Debt / equity', min: 0, max: 2, step: 0.05, value: 0.5, format: n2 }, upd);
    function upd() {
      const B = x => u.value * (1 + 0.75 * x), b = B(d.value), re = 0.04 + 0.05 * b, w = 1 / (1 + d.value), wa = w * re + (1 - w) * 0.045, G = linspace(0, 2, 40);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 2], label: 'Debt / equity', format: n1 }, y: { domain: [0, 4], label: 'Beta', format: n0 }, legend: [{ label: 'beta of the share', color: C1 }, { label: 'beta of the business', color: C4 }], series: [{ type: 'hline', value: u.value, color: C4 }, { type: 'line', data: G.map(x => [x, B(x)]), color: C1, width: 3 }, { type: 'points', data: [[d.value, b]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Beta of the share: <b>${n2(b)}</b></span><span>Cost of equity: <b>${p2(re)}</b></span><span>WACC: <b>${p2(wa)}</b></span>`;
      explain(f.calc, [
        ['Levered beta:', T`${F(u.value, 2)}\cdot(1 + 0.75\cdot ${F(d.value, 2)}) = ${F(b, 3)}`],
        ['Cost of equity:', T`4\% + ${F(b, 3)}\cdot 5\% = ${P(re, 2)}`],
        ['WACC with the weights of equity and debt:', T`${F(w, 3)}\cdot ${P(re, 2)} + ${F(1 - w, 3)}\cdot 6\%\cdot 0.75 = ${P(wa, 2)}`],
        ['In reality the cost of debt also rises with leverage, so the last number is too favourable for large debt.', null],
      ]);
    }
    upd();
  }

  function vizErp(root) {
    const f = frame(root, 'How many years would we need?', 'The past premium is an average of very different years. How sure can we be of it, if shares fluctuate by 20% a year?');
    const n = slider(f.ctr, { label: 'Years of data', min: 5, max: 150, step: 5, value: 100, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Average premium in the data', min: 0.02, max: 0.08, step: 0.005, value: 0.055, format: p1 }, upd);
    function upd() {
      const se = 0.2 / Math.sqrt(n.value), G = linspace(5, 150, 100), h = x => 0.4 / Math.sqrt(x);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [5, 150], label: 'Years of data', format: n0, ticks: [5, 25, 50, 75, 100, 125, 150] }, y: { domain: [-0.18, 0.28], label: 'Equity risk premium', format: p0, ticks: [-0.1, 0, 0.1, 0.2] }, legend: [{ label: 'average', color: C1 }, { label: '95% range', color: C4 }], series: [KT.tools.band(G, x => m.value - h(x), x => m.value + h(x), C4, 0.18), { type: 'hline', value: 0, color: MUTED }, { type: 'line', data: [[5, m.value], [150, m.value]], color: C1, width: 3 }, { type: 'segment', from: [n.value, m.value - 2 * se], to: [n.value, m.value + 2 * se], color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Standard error: <b>${p1(se)}</b></span><span>Range: <b>${p1(m.value - 2 * se)}</b> to <b>${p1(m.value + 2 * se)}</b></span><span>Years needed for ±1 point: <b>1,600</b></span>`;
      explain(f.calc, [
        ['Standard error of the average:', T`\frac{20\%}{\sqrt{${n.value}}} = ${P(se, 2)}`],
        ['95% range:', T`${P(m.value, 1)}\pm 2\cdot ${P(se, 2)}`],
        ['For a range of ±1 point:', T`n = \Big(\frac{2\cdot 20\%}{1\%}\Big)^2 = 1600\text{ years}`],
        ['In addition, a hundred years’ data only exists for countries whose market has survived. This is survivorship bias, and it makes the premium look higher.', null],
      ]);
    }
    upd();
  }

  function vizFac(root) {
    const f = frame(root, 'Ladder of four factors', 'Risk-free rate 3.5%. Yearly premiums: market 5%, size 2%, value 3.5%, momentum 6%. A fund earned 10.5% on average. Is its manager clever?');
    const S = [['Market', 0.05, 1.1, 0, 2], ['Size', 0.02, 0.4, -1, 1.5], ['Value', 0.035, -0.3, -1, 1.5], ['Momentum', 0.06, 0.2, -1, 1]], q = S.map(s => slider(f.ctr, { label: s[0] + ' beta', min: s[3], max: s[4], step: 0.1, value: s[2], format: v => (v < 0 ? '−' : '') + n1(Math.abs(v)) }, upd));
    function upd() {
      const v = S.map((s, i) => s[1] * q[i].value), tot = 0.035 + v.reduce((a, b) => a + b, 0), cap = 0.035 + v[0];
      let run = 0; const E = [['Risk-free', 0.035], ...S.map((s, i) => [s[0], v[i]])].map(([l, x]) => { const a = run; run += x; return [l, x, Math.min(a, run), Math.max(a, run)]; }), lo = Math.min(0, tot, ...E.map(e => e[2])), hi = Math.max(0.105, tot, ...E.map(e => e[3])), k = 100 / (hi - lo);
      f.plot.innerHTML = bars([...E.map(e => ({ label: e[0], off: (e[2] - lo) * k, w: (e[3] - e[2]) * k, color: e[1] < 0 ? C2 : C3, text: sg(e[1], p2) })), { label: 'Expected', off: (Math.min(0, tot) - lo) * k, w: Math.abs(tot) * k, color: C1, text: p2(tot) }, { label: 'Earned', off: (0 - lo) * k, w: 0.105 * k, color: C4, text: '10.50%' }]);
      f.out.innerHTML = `<span>Alpha by the CAPM: <b>${sg(0.105 - cap, p2)}</b></span><span>Alpha by four factors: <b>${sg(0.105 - tot, p2)}</b></span>`;
      explain(f.calc, [
        ['CAPM:', T`3.5\% + ${F(q[0].value, 1)}\cdot 5\% = ${P(cap, 2)}`],
        ['Four factors:', T`${P(cap, 2)} + ${PP3(q[1].value)}\cdot 2\% + ${PP3(q[2].value)}\cdot 3.5\% + ${PP3(q[3].value)}\cdot 6\% = ${P(tot, 2)}`],
        ['What remains is the alpha:', T`10.5\% - ${P(tot, 2)} = ${P(0.105 - tot, 2)}`],
        ['If the alpha of the CAPM disappears with four factors, then the manager has not picked well, but has held small, cheap or rising shares. This can also be bought cheaply with an index fund.', null],
      ]);
    }
    const PP3 = x => (x < 0 ? '(' + F(x, 1) + ')' : F(x, 1));
    upd();
  }

  KT.chapter({
    id: 'cfa1eq27/factors',
    kicker: 'CFA Level I 2027 · Equities · Module 12',
    title: 'CAPM, Market Model and Factor Models',
    lead: 'In every valuation formula there was a small letter, r. Up to now we simply assumed it, now we find out where it comes from. How high a return may an investor ask for a given risk? The answer of the CAPM is surprisingly short, that of the factor models longer, and both are more uncertain than they look with two decimals.',
    tex: T`E[r_i] = r_f + \htmlClass{c-beta}{\beta_i}\,\htmlClass{c-prem}{(E[r_m] - r_f)}`,
    legend: [['c-beta', 'how much it moves with the market'], ['c-prem', 'price of one unit of market risk']],
    story: [
      ['fa-capm', '<path d="M12 56 V8 M12 56 H112" stroke="currentColor" stroke-width="3"/><path d="M12 46 L108 14" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="60" cy="18" r="5" fill="currentColor"/>', 'CAPM', 'The price of risk'],
      ['fa-market', '<path d="M14 54 L106 10" stroke="var(--hero-accent)" stroke-width="4"/><g fill="currentColor"><circle cx="28" cy="40" r="4"/><circle cx="44" cy="46" r="4"/><circle cx="56" cy="26" r="4"/><circle cx="72" cy="34" r="4"/><circle cx="90" cy="12" r="4"/></g>', 'Market model', 'Estimating beta'],
      ['fa-erp', '<path d="M60 8 V56" stroke="currentColor" stroke-width="3"/><path d="M36 20 C48 32 72 32 84 20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 48 H100" stroke="var(--hero-accent)" stroke-width="5"/>', 'Risk premium', 'The least certain number'],
      ['fa-multi', '<g><rect x="12" y="40" width="20" height="16" fill="none" stroke="currentColor" stroke-width="3"/><rect x="36" y="28" width="20" height="28" fill="none" stroke="currentColor" stroke-width="3"/><rect x="60" y="20" width="20" height="36" fill="none" stroke="currentColor" stroke-width="3"/><rect x="84" y="8" width="20" height="48" fill="var(--hero-accent)"/></g>', 'Several factors', 'Size, value, momentum'],
    ],
    secs: [
      ['fa-theory', 'Theory', 'Theory: only risk that cannot be avoided is paid for', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Required return</b><p>What the investor demands for the risk; the cost of equity for the company.</p></div>
<div><b>Beta</b><p>How strongly the share moves together with the market.</p></div>
<div><b>Equity risk premium (ERP)</b><p>Expected return of shares above the risk-free rate.</p></div>
<div><b>Alpha</b><p>Return above what the risk justifies.</p></div>
<div><b>Specific risk</b><p>Events of a single company; can be diversified away.</p></div>
<div><b>SML</b><p>Security market line: required return against beta.</p></div>
<div><b>Factor</b><p>A common cause that moves many shares at the same time.</p></div>
<div><b>Factor loading</b><p>How sensitive the share is to a factor.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>William Sharpe</b>, a young researcher, wanted to simplify Markowitz’s portfolio calculation in the early 1960s, because one run on the computers of the time was expensive. He assumed that every share is only connected with the others through the market. From this simplification came beta, and from beta the CAPM. His paper was rejected at first, because the assumptions were found unrealistic; it was published in 1964, and brought him a Nobel Prize in 1990. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a pharmaceutical company may be less risky than a car maker</h3>
<p>The price of a company developing a single drug may halve in a day. But the result of a clinical trial does not depend on the economy: whoever holds a hundred such companies hardly feels one failure. A car maker fluctuates less, but always falls when everything else falls too. The CAPM says that only the second kind of risk deserves a reward.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. One period, common expectations, no taxes or costs, borrowing at the risk-free rate.</b> Reality differs from this, but as a starting point it is good.</p>
<p><b>2. The market portfolio contains everything, and cannot be observed</b> (Roll’s critique). What we test is only whether an index is efficient.</p>
<p><b>3. Beta is stable.</b> After a change of business, an acquisition or a change of debt the old beta misleads.</p>
<p><b>4. Investors are diversified.</b> Somebody whose whole wealth is in one company bears specific risk too, and asks for more.</p>
</div>`],
      ['fa-capm', 'CAPM', 'Where does the CAPM come from?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Required return</span>$$\small E[r_i] = r_f + \beta_i(E[r_m] - r_f)$$</div>
<div class="fcard"><span class="flabel">Beta</span>$$\beta_i = \frac{Cov(r_i, r_m)}{\sigma_m^2} = \rho_{im}\frac{\sigma_i}{\sigma_m}$$</div>
</div>
<details class="derive"><summary>Derivation in three steps</summary><p>1. If everybody holds the market portfolio, the risk of a share is what it <b>adds to the portfolio</b>. Since $\sigma_m^2 = \sum w_i Cov(r_i, r_m)$, this contribution is its covariance. 2. In equilibrium every share gives the same extra return for a unit of contribution, otherwise people would exchange one for the other: $\frac{E[r_i] - r_f}{Cov(r_i, r_m)} = \frac{E[r_m] - r_f}{\sigma_m^2}$. 3. Multiplying by the covariance we get the formula.</p></details>
<viz paid>
<table class="t"><tr><th></th><th>CML</th><th>SML</th></tr>
<tr><td>Horizontal axis</td><td>volatility</td><td>beta</td></tr>
<tr><td>Valid for</td><td>efficient portfolios only</td><td>every share and portfolio</td></tr>
<tr><td>Above the line</td><td>impossible</td><td>undervalued: positive alpha</td></tr></table>`],
      ['fa-market', 'Market model', 'The market model and beta in practice', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Market model</span>$$r_i = \alpha_i + \beta_i r_m + \varepsilon_i$$</div>
<div class="fcard"><span class="flabel">Risk in two parts</span>$$\sigma_i^2 = \beta_i^2\sigma_m^2 + \sigma_\varepsilon^2$$</div>
<div class="fcard"><span class="flabel">Covariance of two shares</span>$$\small Cov(r_i, r_j) = \beta_i\beta_j\sigma_m^2$$</div>
</div>
<p>This is a statistical description, and not a theory of equilibrium. Its benefit: for 500 shares, instead of 124,750 covariances 500 betas are enough.</p>
<viz beta>
<p>Horizon, frequency and index all change the estimate. With daily data the beta of a rarely traded share is too low.</p>
<h3>Beta and debt</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Unlevering</span>$$\beta_U = \frac{\beta_L}{1 + (1 - t)D/E}$$</div>
<div class="fcard"><span class="flabel">Adjusted beta</span>$$\beta_{adj} = \tfrac23\beta + \tfrac13$$</div>
</div>
<viz lev>
<div class="box key"><p><b>Beta of an unlisted company:</b> we take the betas of similar listed companies, remove the effect of their debt, average them, then put in the debt of our own company.</p></div>`],
      ['fa-erp', 'Risk premium', 'Estimating the equity risk premium', T`
<table class="t"><tr><th>Method</th><th>Strength</th><th>Weakness</th></tr>
<tr><td><b>Historical</b></td><td>facts</td><td>large standard error, survivorship bias</td></tr>
<tr><td><b>Forward-looking</b>: dividend yield + growth − risk-free rate</td><td>fresh</td><td>assumption about growth</td></tr>
<tr><td><b>Survey</b></td><td>expectations of people</td><td>depends on the mood</td></tr></table>
<viz erp>
<div class="fgrid"><div class="fcard"><span class="flabel">Forward-looking premium</span>$$ERP = \frac{D_1}{P_0} + g - r_f$$</div><div class="fcard"><span class="flabel">Country premium</span>$$CRP = s\cdot\frac{\sigma_{equity}}{\sigma_{bond}}$$</div></div>
<p>$s$ is the yield spread of the country’s government bonds above those of a safe country, multiplied by how many times more shares fluctuate than bonds.</p>`],
      ['fa-multi', 'Several factors', 'APT and the well-known factors', T`
<div class="fcard"><span class="flabel">Arbitrage pricing theory (APT)</span>$$E[r_i] = r_f + \sum_k\beta_{ik}\lambda_k$$</div>
<p>If returns are driven by k factors, and the specific part can be diversified away, then without arbitrage this follows. Its assumptions are weaker than those of the CAPM, but it does not name the factors.</p>
<table class="t"><tr><th>Factor</th><th>What do we buy, what do we sell?</th></tr>
<tr><td><b>Market</b></td><td>market − risk-free</td></tr>
<tr><td><b>Size (SMB)</b></td><td>small − big companies</td></tr>
<tr><td><b>Value (HML)</b></td><td>high − low book-to-price</td></tr>
<tr><td><b>Momentum</b></td><td>last year’s winners − losers</td></tr></table>
<deal factor>
<viz fac>
<p>Two explanations compete: the premium is a reward for <b>risk</b>, or the result of <b>behavioural mistakes</b>. In the first case it remains, in the second it may weaken after being discovered.</p>`],
      ['fa-prac', 'In practice', 'How is it done in practice? Required return of a ferry company', T`
<ol class="steps">
<li><b>Risk-free rate</b><span class="who">analyst</span><p>10-year government bond in the currency of the cash flow: 3.5%.</p></li>
<li><b>Beta from regression</b><p>1.25, standard error 0.20: anywhere between 0.85 and 1.65.</p></li>
<li><b>Beta from the industry</b><p>Five shipping companies, unlevered 0.71 on average; with own debt: 1.10.</p></li>
<li><b>Choice</b><p>The industry average, because the errors of five companies partly cancel each other.</p></li>
<li><b>Premium</b><p>5%, as in all other models of the firm.</p></li>
<li><b>Result</b><p>3.5% + 1.10 · 5% = 9.0%.</p></li>
<li><b>Honesty</b><span class="who">head of research</span><p>“The value should be given at 8% and 10% too. We do not know this number more precisely than that.”</p></li>
</ol>`],
    ],
    deals: {
      factor: { w: 740, h: 250, aria: 'Building the value factor', nodes: { L: { x: 110, y: 60, label: 'Cheap shares', sub: 'high book-to-price', kind: 'bank', w: 170 }, F: { x: 380, y: 125, label: 'Value factor', sub: 'needs almost no capital', kind: 'me', w: 180 }, S: { x: 110, y: 190, label: 'Expensive shares', sub: 'low book-to-price', kind: 'mkt', w: 170 }, R: { x: 645, y: 125, label: 'Its return', sub: 'cheap − expensive', kind: 'bank', w: 150 } }, edges: [{ from: 'L', to: 'F', label: 'buy 100', color: 'c3' }, { from: 'S', to: 'F', label: 'sell 100', color: 'c2' }, { from: 'F', to: 'R', label: '9% − 5.5%', color: 'c1' }], caption: 'The movement of the market falls out, only the difference between the two groups remains: 3.5%.' },
    },
    viz: { paid: vizPaid, beta: vizBeta, lev: vizLev, erp: vizErp, fac: vizFac },
    qa: [
      ['How can the required return of a very volatile share be low?', 'Because the CAPM only pays for risk that cannot be eliminated by diversification. The price of a drug developer is moved by the results of its trials, which are independent of the economy: its volatility is huge, its beta small. Many such shares together hardly bring any risk. An investor who holds only this one bears a risk the market does not pay for.', ['only systematic risk', 'high volatility, low beta', 'diversified investor']],
      ['What is the difference between the CAPM and the market model?', 'The CAPM is a theory of equilibrium: from assumptions about investors it follows what return is required. The market model is a statistical regression, which describes how a share moved with an index, and allows any alpha. The beta used in the CAPM is usually estimated with the market model. With raw returns the alpha of a fairly priced share is $r_f(1 - \\beta)$, not zero.', ['equilibrium vs regression', 'beta is estimated with it', 'alpha with raw returns']],
      ['Why is the beta of similar companies used instead of the company’s own?', 'An individual estimate has a large standard error, often 0.2 or more, and an unlisted company has no estimate at all. The average of an industry partly cancels these errors. However, different leverage has to be filtered out: unlevering, averaging, then relevering with the target capital structure. The condition is that the business risk is really similar.', ['estimation error', 'unlever, average, relever', 'similar business risk']],
      ['Why is the past equity premium uncertain, even with a hundred years of data?', 'With a volatility of 20% the standard error of the average of a hundred years is two percentage points, so the 95% range is eight points wide. In addition, the past is not representative: the markets that survived are overrepresented, valuations have risen, and the structure of the economy has changed. So it should be compared with a forward-looking estimate as well.', ['standard error', 'survivorship', 'forward-looking check']],
      ['The CAPM alpha of a fund is 2%, its four-factor alpha is zero. What does this mean?', 'The excess return does not come from selection but from exposure to known factors, for example small and cheap companies. This is not worthless, but it is not skill, and can be reached with a cheap factor fund. The manager’s fee should be compared with this. It also has to be asked whether the factor will bring a premium in the future.', ['factor exposure, not skill', 'cheap alternative', 'future of the premium']],
    ],
    probs: [
      ['Beta and required return', 'Correlation 0.5, volatility of the share 36%, of the market 18%. Risk-free 3.5%, premium 5%. What part of the variance is market risk?', [
        ['Beta', T`$$0.5\cdot\frac{36}{18} = 1.0$$`],
        ['Required return', T`$$3.5\% + 1.0\cdot 5\% = 8.5\%$$ In spite of twice the volatility, the same as the market’s.`],
        ['Variance', T`$$\frac{0.0324}{0.1296} = 25\%$$`]]],
      ['Is it cheap?', 'β = 1.2, risk-free 3%, premium 5%. The analyst expects 10.5%.', [
        ['Required', T`$$3\% + 1.2\cdot 5\% = 9\%$$`],
        ['Alpha', T`$$10.5\% - 9\% = +1.5\text{ points}$$ Above the SML: undervalued.`]]],
      ['Industry beta', 'Tax 25%. Three companies: β = 1.10, 1.30, 0.95; D/E = 0.4, 0.8, 0.2. Our target D/E is 0.5, risk-free 4%, premium 5%, cost of debt 6%. Cost of equity and WACC?', [
        ['Unlevered betas', T`$$\frac{1.10}{1.30} = 0.846,\quad\frac{1.30}{1.60} = 0.813,\quad\frac{0.95}{1.15} = 0.826$$`],
        ['Average, then relevering', T`$$0.828\cdot(1 + 0.75\cdot 0.5) = 1.139$$`],
        ['Cost of equity', T`$$4\% + 1.139\cdot 5\% = 9.69\%$$`],
        ['WACC', T`$$\tfrac23\cdot 9.69\% + \tfrac13\cdot 4.5\% = 7.96\%$$`]]],
      ['Risk premiums', 'a) Dividend yield 1.4%, long-term growth 6%, risk-free 4.3%. b) Government bond spread 2%, shares fluctuate 1.5 times more than bonds; β = 1.1, risk-free 3.5%, mature market premium 5%.', [
        ['Forward-looking', T`$$1.4\% + 6\% - 4.3\% = 3.1\%$$`],
        ['Country premium', T`$$2\%\cdot 1.5 = 3\%$$`],
        ['Required return', T`$$3.5\% + 1.1\cdot(5\% + 3\%) = 12.3\%$$`]]],
      ['Four factors', 'Risk-free 3.5%; betas 1.1; 0.4; −0.3; 0.2; premiums 5%; 2%; 3.5%; 6%.', [
        ['Calculation', T`$$3.5 + 5.5 + 0.8 - 1.05 + 1.2 = 9.95\%$$`],
        ['CAPM', T`$$3.5 + 5.5 = 9.0\%$$ The negative value loading points to growth shares.`]]],
      ['Correlation from betas', 'β = 1.2 and 0.8; market volatility 20%, that of the shares 30% and 25%.', [
        ['Covariance', T`$$1.2\cdot 0.8\cdot 0.04 = 0.0384$$`],
        ['Correlation', T`$$\frac{0.0384}{0.30\cdot 0.25} = 0.51$$`]]],
    ],
    mcq: [
      ['Horizontal axis of the SML:', ['volatility', 'beta', 'alpha'], 1, 'That of the CML is volatility.'],
      ['Raw beta 1.6. Adjusted beta:', ['1.20', '1.40', '1.60'], 1, '2/3 · 1.6 + 1/3.'],
      ['A share above the SML is:', ['overvalued', 'fairly valued', 'undervalued'], 2, 'It brings more than required.'],
      ['Which risk is paid for according to the CAPM?', ['total', 'systematic', 'specific'], 1, 'The other can be diversified away.'],
      ['Debt grows, the business is unchanged. The beta of the share:', ['grows', 'falls', 'does not change'], 0, 'Less equity bears the same risk.'],
      ['β = 0.8, risk-free 3%, market return 9%. Required return:', ['7.2%', '7.8%', '10.2%'], 1, '3 + 0.8 · 6.'],
      ['The HML factor buys:', ['small companies', 'high book-to-price companies', 'last year’s winners'], 1, 'Value.'],
      ['Correlation 0.7 with the market. R²:', ['0.49', '0.70', '0.84'], 0, '0.7².'],
      ['The advantage of the APT over the CAPM:', ['it names the factors', 'weaker assumptions', 'it needs no data'], 1, 'No arbitrage is enough.'],
      ['Beta of a risk-free asset:', ['0', '1', 'cannot be determined'], 0, 'It does not move with the market.'],
      ['Survivorship bias makes the past premium look:', ['lower', 'higher', 'unchanged'], 1, 'Failed markets are missing.'],
      ['βL = 1.4, D/E = 1, tax 25%. Beta of the business:', ['0.70', '0.80', '1.05'], 1, '1.4/1.75.'],
    ],
    sum: {
      formulas: [['required return', T`$r_f + \beta_i(E[r_m] - r_f)$`, 'diversified investor'], ['beta', T`$\rho_{im}\sigma_i/\sigma_m$`, ''], ['beta without debt', T`$\dfrac{\beta_L}{1 + (1 - t)D/E}$`, 'debt with zero beta'], ['forward-looking premium', T`$\dfrac{D_1}{P_0} + g - r_f$`, 'constant growth'], ['several factors', T`$r_f + \sum\beta_{ik}\lambda_k$`, 'no arbitrage']],
      mistakes: [['High volatility = high required return.', 'Beta counts.'], ['Market return in place of the premium.', 'The risk-free rate has to be deducted.'], ['Averaging levered betas.', 'First unlever.'], ['Beta with two decimals as a fact.', 'Its standard error is around 0.2.']],
      terms: [['security market line', 'required return against beta'], ['equity risk premium', 'extra return of shares'], ['adjusted beta', 'beta pulled towards 1'], ['unlevered beta', 'beta of the business without debt'], ['arbitrage pricing theory', 'several factors, no arbitrage'], ['country risk premium', 'extra premium for a less safe country']],
      goals: [['CAPM and market model', '<a href="#fa-capm">Part 1</a>, <a href="#fa-market">Part 2</a>, T1–T3, P1–P3, P6'], ['Risk premiums', '<a href="#fa-erp">Part 3</a>, T4, P4'], ['Multifactor models', '<a href="#fa-multi">Part 4</a>, T5, P5']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. Its 2026 counterpart is in Portfolio Management: <a href="#/cfa1pm/risk2">Portfolio Risk and Return: Part II</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { Ei: ['Expected (required) return of share i', ''], rf: ['Risk-free rate', ''], bi: ['Beta of share i', ''], Em: ['Expected return of the market', ''], cov: ['Covariance', ''], sm: ['Volatility of the market', ''], si: ['Volatility of share i', ''], rho: ['Correlation of the share and the market', ''], al: ['Alpha', 'Return not explained by the market.'], ep: ['Specific return', 'Own events of the company.'], se: ['Specific volatility', ''], bU: ['Unlevered beta', 'Beta of the business.'], bL: ['Levered beta', 'Beta of the share.'], bA: ['Adjusted beta', ''], de: ['Debt to equity', ''], erp: ['Equity risk premium', ''], crp: ['Country risk premium', ''], lam: ['Premium of factor k', ''], bk: ['Sensitivity of share i to factor k', ''], D1: ['Dividend next year', ''], P0: ['Price today', ''] },
    symbols: [['E[r_i]', 'Ei'], ['E[r_m]', 'Em'], ['r_f', 'rf'], [/\\beta_\{ik\}/, 'bk'], [/\\beta_\{adj\}/, 'bA'], [/\\beta_U/, 'bU'], [/\\beta_L/, 'bL'], [/\\beta_[ij]/, 'bi'], [/\\sigma_m/, 'sm'], [/\\sigma_i/, 'si'], [/\\sigma_\\varepsilon/, 'se'], [/\\rho_\{im\}/, 'rho'], [/\\alpha_i/, 'al'], [/\\varepsilon_i/, 'ep'], [/(?<![A-Za-z\\])Cov/, 'cov'], [/(?<![A-Za-z\\])ERP/, 'erp'], [/(?<![A-Za-z\\])CRP/, 'crp'], [/\\lambda_k/, 'lam'], ['D/E', 'de'], ['D_1', 'D1'], ['P_0', 'P0']],
    terms: [['WACC', 'Weighted average cost of capital.'], ['standard error', 'Typical error of an estimate.'], ['survivorship bias', 'Those who disappeared are missing from the data.'], ['clinical trial', 'Testing a drug on patients.'], ['book-to-price', 'Book value divided by price; high for cheap shares.'], ['arbitrage', 'Riskless profit from different prices of the same thing.'], ['index fund', 'A fund that simply holds the members of an index.']],
  });
})();
