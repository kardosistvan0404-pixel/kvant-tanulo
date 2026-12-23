/* CAIA Level II · Risk and Risk Management · Liquidity and Funding Risks
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, normInv, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function vizLev(root) {
    const f = frame(root, 'Trading level and funding level', 'The manager trades as if the entire trading level had been paid in. In thousands.');
    const t = slider(f.ctr, { label: 'Trading level', min: 200, max: 2000, step: 50, value: 1000, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Money actually paid in (share)', min: 0.1, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Return on the trading level', min: -0.3, max: 0.3, step: 0.01, value: -0.12, format: h0 }, upd);
    const m = slider(f.ctr, { label: 'Margin requirement (share of trading level)', min: 0.02, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Management fee on the trading level', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const fu = t.value * c.value, e = fu + t.value * (r.value - g.value), M = t.value * m.value;
      f.plot.innerHTML = bars([['Trading level', t.value, MUTED], ['Funding level', fu, C1], ['Notional funding', t.value - fu, C4], ['Equity at year-end', Math.max(0, e), e >= M ? C3 : C2], ['Margin needed', M, C5]].map(([l, v, q]) => ({ label: l, off: 0, w: v / t.value * 60, color: q, text: n0(v) })));
      f.out.innerHTML = `<span>Return on money paid in: <b>${h1((r.value - g.value) / c.value)}</b></span><span>${e < M ? '<b>Margin not covered: more money or closing</b>' : 'Margin is covered'}</span>`;
      explain(f.calc, [
        ['Trading level = funding + notional:', T`${F(t.value, 0)} = ${F(fu, 0)} + ${F(t.value - fu, 0)}`],
        ['Return on the money paid in:', T`\frac{${br(r.value, 0)} - ${P(g.value, 2)}}{${F(c.value, 2)}} = ${P((r.value - g.value) / c.value, 1)}`],
        ['Notional funding is cheap leverage: nothing is borrowed, so no interest is paid. But gains, losses, and also fees relate to the full trading level.', null],
      ]);
    }
    upd();
  }

  function vizStress(root) {
    const f = frame(root, 'One very bad day', 'Portfolio of futures. Prices move by several standard deviations and the exchange raises margins at the same time.');
    const v = slider(f.ctr, { label: 'Daily volatility of the account', min: 0.002, max: 0.02, step: 0.001, value: 0.008, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Size of the move (standard deviations)', min: 1, max: 10, step: 1, value: 8, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Margin to equity', min: 0.02, max: 0.5, step: 0.01, value: 0.14, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Margin raised to (multiple)', min: 1, max: 4, step: 0.25, value: 2, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Free cash (share of the account)', min: 0, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const l = v.value * k.value, d = m.value * (x.value - 1), t = l + d;
      f.plot.innerHTML = bars([{ label: 'VaR 95% a day', off: 0, w: Math.min(100, 1.645 * v.value * 150), color: MUTED, text: p1(1.645 * v.value) }, { label: 'Loss', off: 0, w: Math.min(100, l * 150), color: C2, text: p1(l) }, { label: 'Additional margin', off: Math.min(100, l * 150), w: Math.min(100 - Math.min(100, l * 150), d * 150), color: C4, text: p1(d) }, { label: 'Free cash', off: 0, w: c.value * 150 > 100 ? 100 : c.value * 150, color: C3, text: p1(c.value) }]);
      f.out.innerHTML = `<span>Cash needed in a day: <b>${p1(t)}</b> of the account</span><span>${t > c.value ? `<b>Missing: ${p1(t - c.value)}</b>, positions have to be closed` : 'Free cash is enough'}</span>`;
      explain(f.calc, [
        ['Loss:', T`${k.value}\cdot ${P(v.value, 1)} = ${P(l, 1)}`],
        ['Additional margin:', T`${P(m.value, 0)}\cdot(${F(x.value, 2)} - 1) = ${P(d, 1)}`],
        ['Under normality an eight-sigma day would never occur; in reality something similar does every few years. Note that the larger item is often not the loss but the raised margin.', null],
      ]);
    }
    upd();
  }

  function vizVar(root) {
    const f = frame(root, 'Which volatility does VaR use?', 'Daily returns with a jump of volatility on day 100. Equal weights versus exponential weights.');
    const l = slider(f.ctr, { label: 'Weight of the newest observation (λ)', min: 0.01, max: 0.3, step: 0.01, value: 0.06, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Window with equal weights (days)', min: 20, max: 200, step: 10, value: 100, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    let seed = 4; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), r = Array.from({ length: 400 }, (_, i) => (i < 300 ? 0.007 : 0.018) * normal(R)), z = -normInv(1 - c.value); let v = 0.007 ** 2; const A = [], B = []; let a = 0, b = 0;
      for (let t = 1; t < 400; t++) { v = (1 - l.value) * v + l.value * r[t - 1] ** 2; if (t >= 200) { const q = z * sdev(r.slice(t - w.value, t)), e = z * Math.sqrt(v); A.push([t - 200, -q]); B.push([t - 200, -e]); if (r[t] < -q) a++; if (r[t] < -e) b++; } }
      const m = Math.max(...r.slice(200).map(Math.abs)) * 1.1;
      draw(f.plot, { height: 210, x: { domain: [0, 200], label: 'Day', format: n0 }, y: { domain: [-m, m], label: 'Return', format: p0 }, legend: [{ label: 'equal weights', color: C2 }, { label: 'exponential', color: C1 }], series: [{ type: 'line', data: r.slice(200).map((x, i) => [i, x]), color: MUTED, width: 1.4 }, { type: 'line', data: A, color: C2, width: 2.6 }, { type: 'line', data: B, color: C1, width: 2.6 }] });
      f.out.innerHTML = `<span>Exceeded: equal weights <b>${a}</b>, exponential <b>${b}</b>, expected ${n0(200 * (1 - c.value))}</span>`;
      const s = Math.sqrt(v);
      explain(f.calc, [
        ['Update of the variance:', T`\sigma_T^2 = ${F(1 - l.value, 2)}\,\sigma_{T-1}^2 + ${F(l.value, 2)}\,R_{T-1}^2`],
        ['VaR on the last day:', T`${F(z, 3)}\cdot ${P(s, 2)} = ${P(z * s, 2)}`],
        ['After the jump the equally weighted VaR lags behind for months, and afterwards remains high for long. A larger λ reacts faster but fluctuates more.', null],
      ]);
    }
    upd();
  }

  function vizOmega(root) {
    const f = frame(root, 'Omega: gains above versus losses below the target', 'Twelve monthly returns; change the target and the worst month.');
    const g = slider(f.ctr, { label: 'Target return a month', min: -0.02, max: 0.03, step: 0.0025, value: 0.005, format: h2 }, upd);
    const w = slider(f.ctr, { label: 'Worst month', min: -0.2, max: 0, step: 0.01, value: -0.06, format: h0 }, upd);
    const B = [0.031, 0.012, -0.018, 0.024, 0.008, 0.041, -0.011, 0.017, null, 0.022, -0.004, 0.028];
    function upd() {
      const r = B.map(x => x === null ? w.value : x), u = r.reduce((a, x) => a + Math.max(x - g.value, 0), 0), d = r.reduce((a, x) => a + Math.max(g.value - x, 0), 0);
      draw(f.plot, { height: 200, x: { domain: [0.5, 12.5], label: 'Month', format: n0 }, y: { domain: [Math.min(-0.03, w.value * 1.1), 0.05], label: 'Return', format: p0 }, series: [{ type: 'hline', value: g.value, color: C4 }, { type: 'points', data: r.map((x, i) => [i + 1, x]).filter(q => q[1] >= g.value), color: C3, r: 6 }, { type: 'points', data: r.map((x, i) => [i + 1, x]).filter(q => q[1] < g.value), color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Omega: <b>${d > 0 ? n2(u / d) : 'infinite'}</b></span><span>Mean: <b>${h2(mean(r))}</b></span>`;
      explain(f.calc, [
        ['Ratio of the sums above and below:', d > 0 ? T`\Omega = \frac{${P(u, 2)}}{${P(d, 2)}} = ${F(u / d, 2)}` : T`\text{no month is below the target}`],
        ['The number of observations cancels out. Omega is 1 exactly when the target equals the mean. It uses the entire distribution, so it also notices skewness, which the Sharpe ratio does not.', null],
      ]);
    }
    upd();
  }

  function vizCall(root) {
    const f = frame(root, 'Private funds: when promises fall due', 'Investor of 1,000. Commitments uncalled 300; liquid portfolio 60%, of which shares and bonds.');
    const u = slider(f.ctr, { label: 'Uncalled commitments', min: 0, max: 600, step: 20, value: 300, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Called in the crisis year', min: 0, max: 0.8, step: 0.05, value: 0.35, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Distributions from old funds', min: 0, max: 150, step: 5, value: 20, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Own spending', min: 0, max: 100, step: 5, value: 45, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Fall of listed shares', min: 0, max: 0.6, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const need = u.value * a.value + s.value - d.value, bonds = 120, sh = 480 * (1 - e.value), k = 0.16;
      f.plot.innerHTML = bars([{ label: 'Calls', off: 0, w: u.value * a.value * k, color: C2, text: n0(u.value * a.value) }, { label: 'Spending', off: u.value * a.value * k, w: s.value * k, color: C4, text: n0(s.value) }, { label: 'Distributions', off: 0, w: d.value * k, color: C3, text: n0(d.value) }, { label: 'Bonds, cash', off: 0, w: bonds * k, color: C1, text: n0(bonds) }, { label: 'Shares after the fall', off: 0, w: sh * k, color: MUTED, text: n0(sh) }]);
      f.out.innerHTML = `<span>Net need: <b>${n0(need)}</b></span><span>${need <= bonds ? 'Bonds and cash are enough' : need - bonds <= sh ? `Shares to be sold at the bottom: <b>${n0(need - bonds)}</b>` : `<b>Not solvable: ${n0(need - bonds - sh)} missing</b>`}</span>`;
      explain(f.calc, [
        ['Net need:', T`${u.value}\cdot ${F(a.value, 2)} + ${s.value} - ${d.value} = ${F(need, 0)}`],
        ['In a crisis three things come together: calls continue, distributions stop, and the reserve has lost its value. Non-payment is the worst solution: the whole stake paid in so far may be lost.', null],
      ]);
    }
    upd();
  }

  function vizSmooth(root) {
    const f = frame(root, 'Smoothing and unsmoothing', 'True yearly returns (beta 0.8 to the market) and what an appraiser reports. Sixty periods.');
    const r = slider(f.ctr, { label: 'Autocorrelation ρ', min: 0, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Assumed ρ in the correction', min: 0, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd);
    let seed = 9; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), M = [], t = [], q = [], c = []; for (let i = 0; i < 60; i++) { M.push(0.02 + 0.08 * normal(R)); t.push(0.8 * M[i] + 0.03 * normal(R)); q.push(i ? (1 - r.value) * t[i] + r.value * q[i - 1] : t[i]); c.push(i ? (q[i] - v.value * q[i - 1]) / (1 - v.value) : q[i]); }
      const be = y => { const a = mean(M), b = mean(y); return M.reduce((s, x, i) => s + (x - a) * (y[i] - b), 0) / M.reduce((s, x) => s + (x - a) ** 2, 0); }, hi = Math.max(...t.map(Math.abs), ...c.map(Math.abs)) * 1.1;
      draw(f.plot, { height: 210, x: { domain: [0, 59], label: 'Period', format: n0 }, y: { domain: [-hi, hi], label: 'Return', format: p0 }, legend: [{ label: 'true', color: MUTED }, { label: 'reported', color: C2 }, { label: 'unsmoothed', color: C1 }], series: [[t, MUTED, 4], [q, C2, 2.6], [c, C1, 1.8]].map(([y, k, w]) => ({ type: 'line', data: y.map((x, i) => [i, x]), color: k, width: w })) });
      f.plot.insertAdjacentHTML('beforeend', table(['', 'True', 'Reported', 'Unsmoothed'], [['Volatility', p1(sdev(t)), p1(sdev(q)), p1(sdev(c))], ['Beta', n2(be(t)), n2(be(q)), n2(be(c))], ['Mean', p1(mean(t)), p1(mean(q)), p1(mean(c))]]));
      f.out.innerHTML = `<span>Reported volatility: <b>${p0(sdev(q) / sdev(t))}</b> of the true</span>`;
      explain(f.calc, [
        ['Last period, corrected:', T`\frac{${P(q[59], 2)} - ${F(v.value, 2)}\cdot ${br(q[58], 2)}}{1 - ${F(v.value, 2)}} = ${P(c[59], 2)}`],
        ['Theoretical ratio of volatilities:', T`\sqrt{\frac{1 - ${F(r.value, 2)}}{1 + ${F(r.value, 2)}}} = ${P(Math.sqrt((1 - r.value) / (1 + r.value)), 0)}`],
        ['The mean hardly changes, but risk does. If the assumed ρ is too high, we “correct” too much, and the result fluctuates more than reality.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2rm/liquidity', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management',
    title: 'Liquidity and Funding Risks',
    lead: 'A strategy may be right and still fail for lack of cash on a Tuesday. Futures ask for money every evening, private funds with ten days’ notice, and the values of houses pretend that nothing has happened. Three kinds of liquidity risk, and methods for measuring them before they strike.',
    tex: T`R_t^{true} \approx \frac{\htmlClass{c-prem}{R_t} - \rho\,\htmlClass{c-beta}{R_{t-1}}}{1-\rho}`,
    legend: [['c-prem', 'reported now'], ['c-beta', 'reported in the previous period']],
    story: [
      ['lq-mar', '<rect x="14" y="8" width="92" height="48" fill="none" stroke="currentColor" stroke-width="4"/><rect x="14" y="36" width="92" height="20" fill="var(--hero-accent)"/><path d="M14 22 H106" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Margin', 'Trading and funding level'],
      ['lq-var', '<path d="M8 56 Q36 56 48 30 Q60 4 72 30 Q84 56 112 56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 56 Q28 56 38 46 V56 Z" fill="var(--hero-accent)"/>', 'VaR for futures', 'And stress tests'],
      ['lq-call', '<path d="M60 8 V34 M48 24 L60 36 L72 24" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M20 40 V56 H100 V40" fill="none" stroke="currentColor" stroke-width="5"/>', 'Capital calls', 'Funding of private funds'],
      ['lq-smo', '<path d="M8 40 L22 14 L36 50 L52 18 L66 52 L82 12 L98 44 L112 24" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M8 36 Q40 30 60 34 T112 28" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Smoothing', 'Hidden risk'],
    ],
    secs: [
      ['lq-theory', 'Theory', 'Theory: right, but out of cash', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Funding risk</b><p>The danger of not being able to pay when it is due.</p></div>
<div><b>Market liquidity</b><p>How quickly and cheaply an asset can be sold.</p></div>
<div><b>Initial margin</b><p>Deposit for opening a futures position.</p></div>
<div><b>Maintenance margin</b><p>Minimum; below it the account must be filled up.</p></div>
<div><b>VaR</b><p>Loss not exceeded with a given probability in a given time.</p></div>
<div><b>Capital call</b><p>A fund demands part of the money committed.</p></div>
<div><b>Smoothing</b><p>Reported values follow true ones with a delay.</p></div>
<div><b>Autocorrelation</b><p>Relationship between a return and the previous one.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1993 the American subsidiary of Metallgesellschaft had promised to deliver oil products at fixed prices for up to ten years, and hedged with short-term futures. When oil fell, the futures brought losses due in cash every day, whereas the gain on the delivery contracts would only have come in over years. The parent stopped the programme and booked losses of over a billion dollars. Economists still argue whether the hedge was wrong or only its funding. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: economic and cash risk are different</h3>
<p>Two positions may offset each other perfectly in value while requiring cash at completely different times. So liquidity has to be planned like a separate portfolio: what may be demanded, by when, and out of what do we pay if prices are low at that moment?</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Margins stay the same.</b> Exchanges raise them precisely in turbulent times.</p>
<p><b>2. Stop-loss orders are executed at the given price.</b> With a gap overnight they are not.</p>
<p><b>3. Returns are normal.</b> Parametric VaR says nothing about what comes beyond the limit.</p>
<p><b>4. Smoothing is of first order.</b> A convenient model; the true process may be more complex.</p>
</div>`],
      ['lq-mar', 'Margin', 'Futures accounts and margin', T`
<div class="fcard"><span class="flabel">Three levels of a managed account</span>$$\text{trading level} = \text{funding level} + \text{notional level}$$</div>
<viz lev>
<ul>
<li><b>Spread margin:</b> for a long and a short position in related contracts the exchange asks for less, since their risks partly offset one another.</li>
<li><b>Margin to equity:</b> margin deposited / equity of the account. For typical CTAs 5–20%; close to 100% means maximum leverage with no reserve.</li>
<li><b>Single-currency margining:</b> the clearing member converts money into the currency required by each exchange, which saves the manager many small currency positions.</li>
<li><b>Daily settlement:</b> gains can be invested, losses have to be financed; if interest is high, this also affects the result.</li></ul>
<p>Details of contracts: <a href="#/caia1ra/commodities">Commodities</a>.</p>`],
      ['lq-var', 'VaR', 'Measuring potential cash needs', T`
<table class="t"><tr><th>Measure</th><th>What does it say?</th><th>What does it conceal?</th></tr>
<tr><td><b>Capital at risk (CaR)</b></td><td>loss if every stop-loss is reached on the same day</td><td>gaps beyond the stop; offsetting positions (so it may also overstate)</td></tr>
<tr><td><b>VaR</b></td><td>loss exceeded with probability of 5%</td><td>the size of losses beyond it</td></tr>
<tr><td><b>Stress test</b></td><td>loss + additional margin in an extreme case</td><td>its probability</td></tr></table>
<div class="fgrid"><div class="fcard"><span class="flabel">Parametric VaR</span>$$VaR = \left|\,\mu + z_{1-c}\,\sigma\,\right|$$</div>
<div class="fcard"><span class="flabel">Exponential weighting</span>$$\small \sigma_T^2 = (1-\lambda)\,\sigma_{T-1}^2 + \lambda\,R_{T-1}^2$$</div></div>
<p class="small">The second formula neglects the (daily, tiny) mean. In other books λ is the weight of the <i>old</i> variance, e.g. 0.94; here it is the weight of the new observation, e.g. 0.06.</p>
<viz var>
<viz stress>
<div class="fcard"><span class="flabel">Omega ratio</span>$$\Omega = \frac{\sum \max(R_i - \tau, 0)}{\sum \max(\tau - R_i, 0)}$$</div>
<viz omega>`],
      ['lq-call', 'Capital calls', 'Funding of illiquid portfolios', T`
<deal who>
<viz call>
<p><b>Sources of money in order:</b> distributions from mature funds; cash and short bonds; listed shares; credit line (expensive or cancelled in a crisis); sale of fund stakes on the secondary market at a discount. The remaining chapters show how to forecast and plan commitments: <a href="#/caia2rm/peliq">Private Equity Liquidity Management</a> and <a href="#/caia2rm/pacing">Commitment Pacing</a>.</p>`],
      ['lq-smo', 'Smoothing', 'Smoothed prices and unsmoothing', T`
<h3>Why do reported prices lag behind?</h3>
<ol><li><b>Old prices</b> in the index: not every component was traded in the period.</li>
<li><b>Anchoring:</b> appraisers cling to their previous estimate.</li>
<li><b>Selection:</b> in a rising market those houses are sold first that are cheap; in a falling one owners wait.</li>
<li><b>Delay:</b> the price agreed in spring becomes data only in autumn.</li></ol>
<p>In a liquid market arbitrageurs would eliminate the lag at once. Here they cannot: appraised values cannot be traded, transaction costs are high, and short selling is not possible.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Model for prices</span>$$\small P_t^{true} = P_{t-1} + \frac{1}{a}\left(P_t - P_{t-1}\right)$$</div>
<div class="fcard"><span class="flabel">Model for returns</span>$$\small R_t^{true} \approx \frac{R_t - \rho\,R_{t-1}}{1-\rho},\quad a = 1-\rho$$</div></div>
<viz smooth>
<p><b>Three steps:</b> (1) decide on the form of autocorrelation (mostly first order); (2) estimate ρ, e.g. by regressing the return on the previous one; (3) insert.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">True beta</span>$$\beta^{true} = \frac{\beta}{1-\rho}$$</div>
<div class="fcard"><span class="flabel">True volatility</span>$$\sigma^{true} = \sigma\sqrt{\frac{1+\rho}{1-\rho}}$$</div></div>
<p><b>Consequences if we fail to correct:</b> volatility, correlation and beta too low, Sharpe ratio too high; the optimiser overweights real estate; and annual risk computed as quarterly risk times √4 is far too small. The American appraisal index NPI had a quarterly volatility of a few percent, yet lost about 25% in five consecutive quarters in 2008–2009.</p>`],
      ['lq-prac', 'In practice', 'How is it done in practice? Liquidity plan of a pension fund', T`
<ol class="steps">
<li><b>Inventory</b><span class="who">risk manager</span><p>All sources of possible payments: currency hedges, interest rate swaps, futures, uncalled commitments, pensions. Until now four departments had four lists.</p></li>
<li><b>Horizons</b><p>One day, one month, one year.</p></li>
<li><b>One day</b><p>Rates +1 point, dollar +5%: 310 million in collateral.</p></li>
<li><b>One year</b><p>Calls 420, pensions 260, distributions 60 instead of 380.</p></li>
<li><b>Buffer</b><p>Government bonds are 380 million; money market 90. In a stress month 140 would be missing.</p></li>
<li><b>Measures</b><p>Repo line with two banks; shares in index futures instead of funds, which frees cash; new commitments −30% for a year.</p></li>
<li><b>Order of sales</b><p>Written list: what is sold first, who decides, within what time.</p></li>
<li><b>True risk</b><p>Real estate unsmoothed with ρ = 0.55: 5% → 9.3% volatility; its target weight 14% → 9%.</p></li>
</ol>`],
    ],
    deals: {
      who: { w: 740, h: 270, aria: 'Cash flows of an investor with private funds', nodes: { I: { x: 100, y: 130, label: 'Investor', sub: 'promises 300', kind: 'me', w: 130 }, F: { x: 380, y: 65, label: 'Private fund', sub: 'calls when it needs', kind: 'bank', w: 150 }, C: { x: 640, y: 65, label: 'Companies', sub: 'bought and sold', kind: 'mkt', w: 130 }, L: { x: 380, y: 200, label: 'Liquid portfolio', sub: 'shares, bonds', kind: 'mkt', w: 150 } }, edges: [{ from: 'I', to: 'F', label: 'calls', color: 'c2', lane: 1 }, { from: 'F', to: 'I', label: 'distributions', color: 'c3', lane: 1 }, { from: 'F', to: 'C', label: 'purchases', color: 'c1' }, { from: 'L', to: 'I', label: 'sales', color: 'c4' }], caption: 'The date of the calls is chosen by the fund, not by the investor. The reserve waits in the liquid portfolio, whose value falls just when the calls hurt.' },
    },
    viz: { lev: vizLev, stress: vizStress, var: vizVar, omega: vizOmega, call: vizCall, smooth: vizSmooth },
    qa: [
      ['Explain trading level, funding level and notional level with an example.', 'The trading level is the amount on which positions, returns and fees are calculated; the funding level is the money actually deposited; the notional level is the difference. With a trading level of 1 million and 400,000 deposited, notional funding is 600,000, and a return of 8% on the trading level means 20% on the money deposited.', ['basis of returns', 'money deposited', 'difference, leverage']],
      ['Compare capital at risk with value at risk.', 'CaR adds up losses if every position reached its stop-loss on the same day. It ignores offsetting positions (overstates) and gaps through the stop (understates). VaR gives a quantile of the distribution of portfolio losses, takes correlations into account, but says nothing about the size of losses beyond the quantile and depends on the estimation period.', ['sum of stops', 'gaps, offsets', 'quantile']],
      ['Why does a stress test for futures include a rise in margins?', 'Exchanges raise margins when volatility jumps. So on the day of a large loss a further, often larger, amount of cash is needed for the same positions. Whoever plans only for losses may be forced to close positions although equity would be sufficient.', ['volatility raises margins', 'two demands at once', 'forced closing']],
      ['Name the causes of price smoothing and why arbitrage does not eliminate it.', 'Outdated prices in indices, anchoring of appraisers, selection of properties sold, and delays in reporting. Arbitrage would need the asset to be traded at the reported price; appraisals are not offers, transaction costs are high and short selling is impossible.', ['four causes', 'not tradable', 'costs']],
      ['What effects does smoothing have on the statistics used in portfolio optimisation?', 'The mean is barely affected. Volatility, correlation and beta are understated, and consequently the Sharpe ratio is overstated; autocorrelation also makes long-term risk larger than the square root rule suggests. The optimiser assigns too large a weight to such assets. Unsmoothing corrects this approximately.', ['mean unchanged', 'risk understated', 'weights too large']],
    ],
    probs: [
      ['Futures account (3 points)', 'Trading level 1.5 million, deposited 500,000. Management fee 1.5% on the trading level; the program earns 9% before fees. Return on the money deposited? And at −9%?', [
        ['Gain', T`$$1.5\cdot(9\% - 1.5\%) = 0.1125\ \text{million} = 22.5\%\ \text{of } 0.5$$`],
        ['Loss', T`$$1.5\cdot(-10.5\%) = -0.1575 = -31.5\%$$`]]],
      ['VaR (3 points)', 'Daily mean 0.05%, volatility 1.4%, account of 40 million. One-day VaR at 95% and 99% (z = −1.645; −2.326)? With exponential weighting λ = 0.1, after a day of −5%, what is the new volatility?', [
        ['95%', T`$$0.05 - 1.645\cdot 1.4 = -2.25\%\ \to\ 0.90\ \text{million}$$`],
        ['99%', T`$$0.05 - 2.326\cdot 1.4 = -3.21\%\ \to\ 1.28\ \text{million}$$`],
        ['New volatility', T`$$\sqrt{0.9\cdot 1.96 + 0.1\cdot 25} = \sqrt{4.264} = 2.06\%$$`]]],
      ['Omega (2 points)', 'Returns: 4%, −3%, 2%, 6%, −5%, 1%. Target 1%. Omega?', [
        ['Above', T`$$3 + 1 + 5 = 9$$`],
        ['Below', T`$$4 + 6 = 10$$`],
        ['Ratio', T`$$\Omega = 0.90$$`]]],
      ['Unsmoothing (4 points)', 'Reported returns in three consecutive periods: 3%, 1%, −4%; ρ = 0.5. True returns in the last two? Reported beta 0.25 and volatility 4%: true ones?', [
        ['Second', T`$$\frac{1 - 0.5\cdot 3}{0.5} = -1\%$$`],
        ['Third', T`$$\frac{-4 - 0.5\cdot 1}{0.5} = -9\%$$`],
        ['Beta', T`$$0.25/0.5 = 0.50$$`],
        ['Volatility', T`$$4\%\cdot\sqrt{1.5/0.5} = 6.9\%$$`]]],
      ['Recommend (3 points)', 'A fund holds 5% cash, 20% government bonds, 40% shares, 35% private assets; uncalled commitments amount to 30% of assets. Is it liquid in a crisis with shares −50%, 40% called and spending of 5%? Two recommendations.', [
        ['Need', T`$$0.4\cdot 30 + 5 = 17\%$$`],
        ['Source', 'Cash and government bonds are 25%: enough for one year, but not for two.'],
        ['Recommendation', 'Fewer new commitments; calendar of calls; bonds not used for other purposes such as collateral.']]],
    ],
    vignette: '<p><b>Case.</b> The Halvard Family Foundation opens an account with a CTA: trading level 5 million, 1.5 million paid in. Margin deposited: 0.6 million. The program’s daily volatility is 1% of the trading level. The foundation also holds real estate fund units with a reported volatility of 5%, beta 0.2 and autocorrelation of 0.6.</p><p>Treasurer Oona Brightwell says: “Real estate is our safest investment, its Sharpe ratio is 1.1. The futures account cannot lose more than what our VaR shows: 1.645%.” In a stress test the consultant assumes a day with five standard deviations and a doubling of margins.</p>',
    mcq: [
      ['Notional level of the account:', ['3.5 million', '5.0 million', '1.5 million', '0.9 million'], 0, '5 − 1.5.'],
      ['Margin to equity:', ['40%', '12%', '30%', '8%'], 0, '0.6 / 1.5.'],
      ['A return of −6% on the trading level means on the money paid in:', ['−20%', '−6%', '−1.8%', '−40%'], 0, '−0.3 / 1.5.'],
      ['Cash needed in the stress test (loss + additional margin):', ['0.85 million', '0.25 million', '0.60 million', '1.45 million'], 0, '5 · 5% + 0.6.'],
      ['Equity of 1.5 million, margin after doubling 1.2 million. After the stress day the account:', ['just covers the margin', 'is empty', 'has more than a million to spare', 'needs no margin'], 0, '1.5 − 0.25 = 1.25.'],
      ['Brightwell’s remark on VaR is wrong, because:', ['VaR is exceeded on one day in twenty', 'VaR is always too high', 'futures have no VaR', 'VaR contains the additional margin'], 0, 'VaR marks the boundary of the worst 5% of days, about twelve a year. How far the loss goes beyond it is left open.'],
      ['True beta of the real estate funds:', ['0.50', '0.20', '0.08', '0.32'], 0, '0.2 / 0.4.'],
      ['True volatility:', ['10.0%', '5.0%', '12.5%', '2.5%'], 0, '5 · √(1.6 / 0.4).'],
      ['The Sharpe ratio after unsmoothing:', ['is about half as high', 'is unchanged', 'doubles', 'becomes negative'], 0, 'Same mean, double volatility.'],
      ['Capital at risk understates the loss, if:', ['prices jump beyond the stop-loss', 'positions offset one another', 'margins fall', 'the account is fully funded'], 0, 'Overnight the price may fall far below the agreed limit. The sale then takes place at the next possible price.'],
      ['An omega of 1 at a target equal to the mean:', ['is always the case', 'means no risk', 'indicates negative skewness', 'is impossible'], 0, 'At the mean, gains and losses weighted by probability balance exactly. This says nothing about risk or skewness.'],
      ['Reported returns −2% and then +10%, ρ = 0.6. True second return:', ['28%', '10%', '20%', '12%'], 0, '(10 + 1.2) / 0.4.'],
    ],
    sum: {
      formulas: [['trading level', 'funding + notional', ''], ['VaR', T`$|\mu+z\sigma|$`, ''], ['stress', 'loss + additional margin', ''], ['omega', 'sum above / sum below the target', ''], ['unsmoothing', T`$(R_t-\rho R_{t-1})/(1-\rho)$`, ''], ['true beta', T`$\beta/(1-\rho)$`, '']],
      mistakes: [['VaR = maximum loss.', 'It is a limit that is exceeded regularly.'], ['Hedged = no need of cash.', 'Timing of cash flows differs.'], ['Low reported volatility = low risk.', 'Check autocorrelation.'], ['Fees relate to money paid in.', 'With CTAs mostly to the trading level.']],
      terms: [['clearing member', 'bank through which one trades on an exchange'], ['gap', 'price jump without trading in between'], ['EWMA', 'exponentially weighted moving average'], ['partial moment', 'average of deviations on one side'], ['appraisal', 'valuation by an expert'], ['stale price', 'outdated price']],
      goals: [['Margin', '<a href="#lq-mar">Part 1</a>, T1, P1'], ['VaR for futures', '<a href="#lq-var">Part 2</a>, T2–T3, P2–P3'], ['Capital calls', '<a href="#lq-call">Part 3</a>, P5'], ['Smoothing', '<a href="#lq-smo">Part 4</a>, T4–T5, P4']],
      note: 'Previous: <a href="#/caia2rm/benchmark">Benchmarking and Performance Attribution</a>. Next: <a href="#/caia2rm/hedging">Hedging, Rebalancing and Monitoring</a>.',
    },
    defs: { Rt: ['Reported return', ''], R1: ['Reported return of the previous period', ''], Rtr: ['True return', ''], rho: ['Autocorrelation of first order', ''], mu: ['Mean return', ''], z: ['Quantile of the standard normal distribution', ''], s: ['Volatility', ''], l: ['Weight of the newest observation', ''], P: ['Reported price', ''], Ptr: ['True price', ''], P1: ['Reported price of the previous period', ''], a: ['Speed of adjustment', '1 − ρ'], b: ['Reported beta', ''], bt: ['True beta', ''], st: ['True volatility', ''], tau: ['Target return', ''], Om: ['Omega ratio', ''], Ri: ['Return of period i', ''], sT: ['Variance estimated for today', ''], sT1: ['Variance estimated for yesterday', ''] },
    symbols: [['R_t', 'Rt'], ['R_{t-1}', 'R1'], ['R_t^{true}', 'Rtr'], [T`\rho`, 'rho'], [T`\mu`, 'mu'], ['z_{1-c}', 'z'], ['z', 'z'], [T`\sigma`, 's'], [T`\lambda`, 'l'], ['P_t', 'P'], ['P_t^{true}', 'Ptr'], ['P_{t-1}', 'P1'], ['a', 'a'], [T`\beta`, 'b'], [T`\beta^{true}`, 'bt'], [T`\sigma^{true}`, 'st'], [T`\tau`, 'tau'], [T`\Omega`, 'Om'], ['R_i', 'Ri'], [T`\sigma_T^2`, 'sT'], [T`\sigma_{T-1}^2`, 'sT1'], ['R_{T-1}^2', 'R1']],
    terms: [['clearing member', 'Bank through which orders reach the clearing house.'], ['stop-loss', 'Order to close a position at a given loss.'], ['secondary market', 'Market for existing fund stakes.'], ['anchoring', 'Clinging to an earlier number.'], ['spread margin', 'Reduced deposit for offsetting positions.'], ['repo line', 'Agreement to borrow against securities at any time.']],
  });
})();
