/* FRM Part II · Risk Management and Investment Management · Investing in Private Markets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const CF = [-40, -35, -15, 10, 25, 45, 60];
  const irr = c => { let lo = -0.95, hi = 3; const v = r => c.reduce((s, x, i) => s + x / (1 + r) ** i, 0); for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (v(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; };

  function vizPer(root) {
    const f = frame(root, 'IRR, multiples, PME', 'Fund: calls 40, 35, 15 (years 0 to 2); distributions 10, 25, 45, 60 (years 3 to 6).');
    const n = slider(f.ctr, { label: 'Residual value in year 6', min: 0, max: 100, step: 5, value: 20, format: n0 }, upd), g = slider(f.ctr, { label: 'Annual return of the share index', min: -0.05, max: 0.25, step: 0.005, value: 0.055, format: h1 }, upd), d = slider(f.ctr, { label: 'Scale of distributions', min: 0.2, max: 2, step: 0.05, value: 1, format: p0 }, upd), c = slider(f.ctr, { label: 'Credit line delays the first call by', min: 0, max: 1, step: 1, value: 0, format: v => v ? 'one year' : 'no' }, upd);
    function upd() {
      let x = CF.map((v, i) => v > 0 ? v * d.value : v); if (c.value) { x = [0, -75 - 40 * 0.05, -15].concat(x.slice(3)); }
      const y = x.slice(); y[6] += n.value; const z = x.slice(); let s = 0; const J = z.map((v, i) => [i, s += v]), C = -x.filter(v => v < 0).reduce((p, q) => p + q, 0), D = x.filter(v => v > 0).reduce((p, q) => p + q, 0), I = i => (1 + g.value) ** (6 - i), pme = (x.reduce((p, v, i) => p + (v > 0 ? v * I(i) : 0), 0) + n.value) / -x.reduce((p, v, i) => p + (v < 0 ? v * I(i) : 0), 0), yy = c.value ? y.slice(1) : y;
      draw(f.plot, { height: 180, x: { domain: [0, 6], label: 'Year', format: n0 }, y: { domain: [-100, Math.max(60, J[6][1] * 1.1)], label: 'Cumulative cash flow', format: n0 }, series: [{ type: 'line', data: J, color: C1, width: 3 }, { type: 'points', data: J, color: C1, r: 4 }, { type: 'hline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>IRR <b>${h1(irr(yy))}</b></span><span>DPI ${n2(D / C)}</span><span>RVPI ${n2(n.value / C)}</span><span>TVPI <b>${n2((D + n.value) / C)}</b></span><span>PME <b>${n2(pme)}</b></span>`;
      explain(f.calc, [['', T`TVPI = \frac{${F(D, 0)} + ${n.value}}{${F(C, 0)}} = ${F((D + n.value) / C, 2)};\quad PME = ${F(pme, 2)}\ ${pme > 1 ? '> 1:\\ \\text{better than shares}' : '\\le 1:\\ \\text{not better than shares}'}`], [c.value ? 'The credit line raises the IRR although the multiple falls (5% interest). Therefore always look at both.' : 'The curve below zero is the J-curve: fees and early write-offs first, exits later.', null]]);
    }
    upd();
  }

  function vizCar(root) {
    const f = frame(root, 'Waterfall of distributions', 'Investment of 100 for five years; hurdle 8%, carried interest 20%.');
    const p = slider(f.ctr, { label: 'Total profit', min: 0, max: 200, step: 5, value: 100, format: n0 }, upd), h = slider(f.ctr, { label: 'Hurdle rate', min: 0, max: 0.12, step: 0.01, value: 0.08, format: p0 }, upd), k = slider(f.ctr, { label: 'Catch-up of the manager', min: 0.2, max: 1, step: 0.1, value: 1, format: p0 }, upd);
    function upd() {
      const H = 100 * ((1 + h.value) ** 5 - 1), a = Math.min(p.value, H), r = p.value - a, full = k.value > 0.2 ? 0.2 * a / (k.value - 0.2) : 0, b = Math.min(r, full), g1 = k.value > 0.2 ? b * k.value : 0, rest = r - b, gp = g1 + 0.2 * rest, lp = p.value - gp, w = x => p.value > 0 ? 100 * x / p.value : 0;
      f.plot.innerHTML = bars([{ label: '1. Hurdle: investors', off: 0, w: w(a), color: C1, text: n1(a) }, { label: '2. Catch-up: manager', off: w(a), w: w(g1), color: C2, text: n1(g1) }, { label: '3. Rest: investors 80%', off: w(a + b), w: w(0.8 * rest), color: C1, text: n1(0.8 * rest) }, { label: '3. Rest: manager 20%', off: w(a + b + 0.8 * rest), w: w(0.2 * rest), color: C2, text: n1(0.2 * rest) }]);
      f.out.innerHTML = `<span>Manager <b>${n1(gp)}</b> (${p.value > 0 ? p1(gp / p.value) : '–'} of profit)</span><span>Investors ${n1(lp)}</span>`;
      explain(f.calc, [['', T`H = 100\,(${F(1 + h.value, 2)}^5 - 1) = ${F(H, 1)};\quad \text{catch-up} = ${F(g1, 1)}`], ['With full catch-up and enough profit the hurdle disappears: the manager receives 20% of everything. Without catch-up only of the part above it.', null]]);
    }
    upd();
  }

  function vizPlan(root) {
    const f = frame(root, 'Commit 100, how much is invested?', 'Simple model of Takahashi and Alexander: yearly calls from the remainder, growth, distributions.');
    const g = slider(f.ctr, { label: 'Growth a year', min: -0.05, max: 0.25, step: 0.01, value: 0.12, format: h0 }, upd), c = slider(f.ctr, { label: 'Calls (share of the remainder a year)', min: 0.1, max: 0.7, step: 0.05, value: 0.35, format: p0 }, upd), n = slider(f.ctr, { label: 'New commitment every year', min: 0, max: 60, step: 5, value: 0, format: n0 }, upd);
    function upd() {
      const one = (() => { let r = 1, v = 0; const o = []; for (let t = 1; t <= 14; t++) { const k = r * c.value; r -= k; v *= 1 + g.value; const d = v * Math.min(1, Math.max(0, (t - 2) * 0.1)); v = v - d + k; o.push([k, d, v]); } return o; })(), V = [[0, 0]], Z = [[0, 0]]; let cum = 0;
      for (let t = 1; t <= 14; t++) { let v = 100 * one[t - 1][2], z = 100 * (one[t - 1][1] - one[t - 1][0]); for (let j = 1; j < t; j++) { v += n.value * one[t - 1 - j][2]; z += n.value * (one[t - 1 - j][1] - one[t - 1 - j][0]); } V.push([t, v]); Z.push([t, cum += z]); }
      const m = Math.max(...V.map(v => v[1]));
      draw(f.plot, { height: 200, x: { domain: [0, 14], label: 'Year', format: n0 }, y: { domain: [Math.min(-20, ...Z.map(z => z[1])) * 1.05, Math.max(120, m, ...Z.map(z => z[1])) * 1.05], label: 'Units', format: n0 }, legend: [{ label: 'invested value', color: C1 }, { label: 'cumulative cash flow', color: C2 }], series: [{ type: 'line', data: V, color: C1, width: 3 }, { type: 'line', data: Z, color: C2, width: 2.5 }, { type: 'hline', value: 100, color: MUTED }] });
      f.out.innerHTML = `<span>Highest invested value <b>${n0(m)}</b></span><span>Deepest cash position ${n0(Math.min(...Z.map(z => z[1]))).replace('-', '−')}</span>`;
      explain(f.calc, [['Value next year:', T`V_{t+1} = V_t(1+g) - D_{t+1} + C_{t+1}`], ['One single commitment hardly ever brings the money to work. To hold 100 one has to overcommit and commit anew every year. In a crisis calls continue and distributions dry up.', null]]);
    }
    upd();
  }

  function vizGel(root) {
    const f = frame(root, 'Remove the smoothing (Geltner)', 'Reported volatility and correlation of private equity.');
    const s = slider(f.ctr, { label: 'Reported volatility', min: 0.03, max: 0.2, step: 0.005, value: 0.09, format: p1 }, upd), a = slider(f.ctr, { label: 'Autocorrelation', min: 0, max: 0.85, step: 0.05, value: 0.45, format: n2 }, upd), c = slider(f.ctr, { label: 'Reported correlation with shares', min: 0, max: 0.8, step: 0.05, value: 0.4, format: n2 }, upd), r = slider(f.ctr, { label: 'Reported return', min: 0.02, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd);
    function upd() {
      const k = Math.sqrt((1 + a.value) / (1 - a.value)), v = s.value * k, q = Math.min(1, c.value * k);
      f.plot.innerHTML = table(['', 'Reported', 'Unsmoothed'], [['Volatility', p1(s.value), `<b>${p1(v)}</b>`], ['Sharpe ratio (risk-free 3%)', n2((r.value - 0.03) / s.value).replace('-', '−'), `<b>${n2((r.value - 0.03) / v).replace('-', '−')}</b>`], ['Correlation with shares', n2(c.value), `<b>${n2(q)}</b>`], ['Beta (shares 16%)', n2(c.value * s.value / 0.16), `<b>${n2(q * v / 0.16)}</b>`]], []);
      f.out.innerHTML = `<span>Factor <b>${n2(k)}</b></span><span>Example: last quarter +3%, now −2%: true ${h1((-0.02 - a.value * 0.03) / (1 - a.value))}</span>`;
      explain(f.calc, [['', T`\sigma = ${P(s.value, 1)}\sqrt{\frac{1+${F(a.value, 2)}}{1-${F(a.value, 2)}}} = ${P(v, 1)}`], ['Same factor for the correlation, if shares themselves are not smoothed (upper limit 1).', null]]);
    }
    upd();
  }

  function vizDen(root) {
    const f = frame(root, 'Denominator effect', 'Portfolio: 300 in listed securities, 120 private. Limit 30%.');
    const x = slider(f.ctr, { label: 'Listed securities fall by', min: 0, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd), y = slider(f.ctr, { label: 'Reported private value falls by', min: 0, max: 0.6, step: 0.01, value: 0, format: p0 }, upd), c = slider(f.ctr, { label: 'Capital calls still paid', min: 0, max: 60, step: 5, value: 0, format: n0 }, upd);
    function upd() {
      const L = 300 * (1 - x.value) - c.value, Q = 120 * (1 - y.value) + c.value, w = Q / (L + Q), s = Math.max(0, Q - 0.3 * (L + Q));
      f.plot.innerHTML = bars([{ label: 'Before', off: 0, w: 28.6, color: MUTED, text: '28.6%' }, { label: 'After', off: 0, w: 100 * w, color: w > 0.3 ? C2 : C1, text: p1(w) }]);
      f.out.innerHTML = `<span>Private share <b>${p1(w)}</b></span><span>${w > 0.3 ? `<b>Limit exceeded</b>, ${n0(s)} would have to be sold; at a discount of 20% cost ${n1(0.2 * s)}` : 'Within the limit'}</span>`;
      explain(f.calc, [['', T`\frac{${F(Q, 0)}}{${F(L, 0)} + ${F(Q, 0)}} = ${P(w, 1)}`], ['Nothing was bought. Sensible: ranges instead of fixed limits.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/privatemarkets', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · New reading',
    title: 'Investing in Private Markets',
    lead: 'In a share fund you pay in today, know tomorrow what you have, and leave the day after. In a private equity fund you promise money today, pay over five years when somebody rings, receive it back over ten, and until then get a quarterly letter with an estimate. Return, risk and even the question “how much have I invested?” need different tools here.',
    tex: T`PME = \frac{\sum \htmlClass{c-beta}{D_t}\,\frac{I_T}{I_t} + NAV_T}{\sum \htmlClass{c-prem}{C_t}\,\frac{I_T}{I_t}}`,
    legend: [['c-beta', 'distributions'], ['c-prem', 'capital calls; I: share index']],
    story: [
      ['pm-str', '<path d="M12 54 H36 V40 H60 V26 H84 V12 H108" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="96" cy="8" r="6" fill="var(--hero-accent)"/>', 'Strategies', 'Ways in'],
      ['pm-cas', '<path d="M10 24 C24 24 28 54 46 54 C68 54 74 10 110 8" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M10 24 H110" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/>', 'Cash flows', 'The J-curve'],
      ['pm-val', '<path d="M18 48 L40 40 L62 44 L84 28 L106 24" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M18 40 L30 54 L44 20 L58 56 L72 22 L86 46 L106 10" fill="none" stroke="currentColor" stroke-width="3"/>', 'Valuation', 'Smooth on paper'],
      ['pm-ris', '<path d="M16 16 H104 V56 H16 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M16 38 H104" stroke="currentColor" stroke-width="4"/><rect x="60" y="38" width="44" height="18" fill="var(--hero-accent)"/>', 'Risk', 'Without buying, over the limit'],
    ],
    secs: [
      ['pm-theory', '0. Theory', 'Promised money', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Commitment</b><p>Promise to provide money on demand.</p></div>
<div><b>Capital call</b><p>The manager demands part of it.</p></div>
<div><b>IRR</b><p>Rate at which all cash flows have present value zero.</p></div>
<div><b>DPI, RVPI, TVPI</b><p>Paid out, remaining, total value per unit paid in.</p></div>
<div><b>PME</b><p>Comparison with the same cash flows in a share index.</p></div>
<div><b>Carried interest</b><p>Manager’s share of profits.</p></div>
<div><b>Vintage</b><p>Year in which a fund starts.</p></div>
<div><b>Co-investment</b><p>Direct participation beside the fund.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Whaling expeditions in 19th century New Bedford were financed like today’s funds: agents collected money, captains received a share of the profit (carry), ships sailed for three years, and a third brought losses. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: cash flow decides, not price</h3>
<p>There is no market price; what counts is when money goes and comes. That is why the measures are based on cash flows, and why liquidity planning is part of the investment.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Reported values are approximately correct.</b> They are estimates of the manager, delayed and smoothed.</p>
<p><b>2. Calls can be paid.</b> Whoever does not pay loses the shares paid for so far.</p>
<p><b>3. Access to good managers.</b> The difference between the best and worst quarter is ten percentage points or more.</p>
</div>`],
      ['pm-str', '1. Strategies', 'Ways in', T`
<table class="t"><thead><tr><th>Form</th><th>Control</th><th>Diversification</th><th>Costs</th></tr></thead><tbody>
<tr><td>Direct investment</td><td>greatest</td><td>least</td><td>own team</td></tr>
<tr><td>Co-investment</td><td>low, manager leads</td><td>single deal</td><td>low fees</td></tr>
<tr><td>Fund</td><td>none</td><td>10 to 20 companies</td><td>2 and 20</td></tr>
<tr><td>Fund of funds</td><td>none</td><td>greatest</td><td>two layers</td></tr>
<tr><td>Managed account</td><td>negotiable</td><td>individual</td><td>large amounts</td></tr>
<tr><td>Secondary purchase</td><td>none</td><td>good</td><td>price with a discount</td></tr>
</tbody></table>
<p><b>Co-investment:</b> lower fees, targeted, learning; but concentrated, decision in weeks, and adverse selection: why is the manager looking for partners for precisely this deal?</p>
<p>Strategies: buyout, growth, venture capital, private debt, real estate, infrastructure. Detailed: <a href="#/caia1pe/assets">CAIA: private equity</a>, <a href="#/cfa3mp/structures">CFA: private markets</a>.</p>
<h3>Fees</h3>
<viz vizCar>
<p>European waterfall: based on the whole fund. American: deal by deal, therefore a clawback is necessary. Management fee during the investment period on the commitment, not on money invested.</p>`],
      ['pm-cas', '2. Cash flows', 'The J-curve', T`
<viz vizPer>
<div class="fgrid">
<div class="fcard"><span class="flabel">Multiples</span>$$TVPI = DPI + RVPI$$</div>
<div class="fcard"><span class="flabel">IRR</span>$$\sum_t\frac{CF_t}{(1+IRR)^t}=0$$</div>
</div>
<table class="t"><thead><tr><th>Measure</th><th>Strength</th><th>Weakness</th></tr></thead><tbody>
<tr><td>IRR</td><td>considers time</td><td>improved by early exits and credit lines; no risk</td></tr>
<tr><td>TVPI</td><td>simple</td><td>no time; includes estimates</td></tr>
<tr><td>DPI</td><td>real money</td><td>says nothing at the beginning</td></tr>
<tr><td>PME</td><td>opportunity cost</td><td>depends on the index</td></tr>
</tbody></table>
<viz vizPlan>
<deal dealPm>`],
      ['pm-val', '3. Valuation', 'Smooth on paper', T`
<viz vizGel>
<div class="fgrid">
<div class="fcard"><span class="flabel">Unsmoothing</span>$$r_t=\frac{r^{obs}_t-a\,r^{obs}_{t-1}}{1-a}$$</div>
<div class="fcard"><span class="flabel">Volatility</span>$$\sigma=\sigma^{obs}\sqrt{\frac{1+a}{1-a}}$$</div>
</div>
<p>Valuation methods: multiples of comparable listed companies, discounted cash flows, last financing round. All leave discretion; before a new fund is raised, values tend to be friendlier.</p>
<p><b>Illiquidity premium?</b> Theory says yes. Measured, the difference between managers is so large that access matters more than the average of the asset class; and since about 2006 the average US buyout fund has hardly beaten the share index.</p>`],
      ['pm-ris', '4. Risk', 'Without buying, over the limit', T`
<viz vizDen>
<table class="t"><thead><tr><th>Risk</th><th>What to do</th></tr></thead><tbody>
<tr><td>Funding: call at a bad time</td><td>liquidity reserve, line of credit, model of cash flows</td></tr>
<tr><td>Market, leverage of the companies</td><td>unsmoothed beta, stress tests</td></tr>
<tr><td>Manager selection</td><td>due diligence, several managers</td></tr>
<tr><td>Timing</td><td>commit every year (vintage diversification)</td></tr>
<tr><td>Valuation</td><td>compare exit prices with last reports</td></tr>
<tr><td>Agency</td><td>European waterfall, own money, advisory board</td></tr>
<tr><td>Exit</td><td>secondary market, usually with a discount</td></tr>
</tbody></table>
<p>Pacing models: <a href="#/caia2rm/pacing">CAIA: pacing</a>, <a href="#/caia2rm/peliq">liquidity</a>, <a href="#/caia2rm/pepf">portfolio</a>. Illiquidity: <a href="#/frm2lq/illiquid">Illiquid assets</a>.</p>`],
      ['pm-prac', 'In practice', 'A programme over ten years', T`
<ol class="steps">
<li><b>Target</b><span class="who">CIO</span><p>15% of 2 billion = 300 million invested.</p></li>
<li><b>Model</b><span class="who">analyst</span><p>Yearly 75 million; target reached in year 6.</p></li>
<li><b>Liquidity</b><span class="who">treasury</span><p>Worst year: calls 70, distributions 10.</p></li>
<li><b>Managers</b><span class="who">team</span><p>Three a year; reference calls with former employees.</p></li>
<li><b>Terms</b><span class="who">lawyer</span><p>European waterfall, 8% hurdle, credit line up to 6 months.</p></li>
<li><b>Co-investments</b><span class="who">team</span><p>At most 20% of the programme, own analysis.</p></li>
<li><b>Reports</b><span class="who">risk</span><p>PME, DPI, IRR with and without credit line.</p></li>
<li><b>Range</b><span class="who">committee</span><p>10 to 20% instead of exactly 15%.</p></li>
</ol>`],
    ],
    deals: { dealPm: { w: 740, h: 270, aria: 'Cash flows of a private equity fund', nodes: { L: { x: 95, y: 130, label: 'Investors', sub: 'commitment 100', kind: 'mkt', w: 140 }, F: { x: 370, y: 130, label: 'Fund', sub: '10 years', kind: 'me', w: 130 }, C: { x: 645, y: 60, label: 'Companies', sub: '10 to 20', kind: 'mkt', w: 130 }, G: { x: 645, y: 210, label: 'Manager', sub: '2% and 20%', kind: 'bank', w: 130 } }, edges: [{ from: 'L', to: 'F', label: 'calls 90', color: 'c1', lane: -26 }, { from: 'F', to: 'L', label: 'distributions 140', color: 'c3', lane: -26 }, { from: 'F', to: 'C', label: 'purchase, sale', color: 'c1', both: true }, { from: 'F', to: 'G', label: 'fees, carry', color: 'c2' }], caption: 'Money that has been promised but not yet called belongs to the investor’s risk, although it appears on no fund report.' } },
    viz: { vizPer, vizCar, vizPlan, vizGel, vizDen },
    qa: [
      ['Why does IRR not suffice as a measure?', 'It implicitly assumes reinvestment at the IRR, is dominated by early cash flows, can be raised by credit lines and quick sales, and says nothing about the amount earned or about risk. TVPI and DPI, and PME as comparison with the share market, are necessary in addition.', ['reinvestment', 'manipulable', 'supplements']],
      ['What causes the J-curve?', 'In the first years fees on the commitment and write-offs of poor investments are due, while successful companies are sold only later. Cumulative cash flow is therefore first negative and then rises. Secondary purchases shorten it.', ['fees', 'write-offs', 'late exits']],
      ['Explain hurdle, catch-up and carried interest.', 'Investors first receive capital back, then the hurdle return. In the catch-up phase the manager receives all or most of further profits until reaching 20% of total profit. After that profits are divided 80/20. With full catch-up and high profits the hurdle has no lasting effect.', ['order', 'catch-up effect']],
      ['Why are volatility and correlation of private assets understated?', 'Values are determined rarely and with reference to previous ones; reported returns are a mixture of present and past returns. This lowers volatility and correlation with listed markets. Unsmoothing with autocorrelation gives higher, more realistic values.', ['smoothing', 'correction']],
      ['What are the opportunities and dangers of co-investment?', 'Lower fees, choice of exposure, faster deployment and learning from the manager. Dangers: concentration in single deals, short time for decisions, necessary expertise, and adverse selection if managers offer deals that are too large or expensive.', ['benefits', 'risks']],
    ],
    probs: [
      ['Measures (4 points)', 'Calls 40, 35, 15; distributions 10, 25, 45, 60; residual value 20. DPI, RVPI, TVPI? Check: IRR 13.7%?', [
        ['DPI', T`$$140/90 = 1.56$$`],
        ['RVPI, TVPI', T`$$0.22;\ 1.78$$`],
        ['Check', T`$$-40 - \tfrac{35}{1.137} - \tfrac{15}{1.293} + \tfrac{10}{1.470} + \tfrac{25}{1.671} + \tfrac{45}{1.900} + \tfrac{80}{2.161} \approx 0$$`]]],
      ['Waterfall (4 points)', '100 for five years, hurdle 8%, full catch-up, carry 20%. Profit 100 and 50: manager’s share?', [
        ['Hurdle', T`$$46.9$$`],
        ['Profit 100', T`$$11.7 + 0.2\cdot 41.3 = 20.0$$`],
        ['Profit 50', T`$$3.1\ (6.1\%)$$`]]],
      ['Unsmoothing (3 points)', 'Volatility 9%, autocorrelation 0.45. True volatility? Quarter: −2% after +3%?', [
        ['Volatility', T`$$9\%\sqrt{1.45/0.55} = 14.6\%$$`],
        ['Quarter', T`$$\frac{-2 - 0.45\cdot 3}{0.55} = -6.1\%$$`]]],
      ['Fund of funds (3 points)', 'Gross 18%; 2% and 20% without hurdle; above it 1% and 10%. Net? Loss through fees?', [
        ['Funds', T`$$(18-2)\cdot 0.8 = 12.8\%$$`],
        ['Fund of funds', T`$$(12.8-1)\cdot 0.9 = 10.6\%$$`],
        ['Fees', T`$$7.4\ \text{percentage points}$$`]]],
      ['Denominator effect (2 points)', '300 listed, 120 private; listed −25%. New share?', [
        ['Calculation', T`$$\frac{120}{225 + 120} = 34.8\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Foundation Otter: assets 1,000 million, of which 250 private, and additionally 220 of uncalled commitments. Yearly spending 45. Cash and bonds 150. In a crisis shares (600) fall by 35%; the private values are reported unchanged; 90 are called, 5 distributed. A manager shows an IRR of 24%, TVPI 1.35, and DPI 0.3 after six years, with a credit line that bridges calls for twelve months.</p>',
    mcq: [
      ['Case: private share after the crisis, before calls and spending:', ['31.6%', '25%', '38.5%', '22%'], 0, '250/(150 + 390 + 250).'],
      ['Case: cash requirement in this year:', ['130', '45', '90', '310'], 0, '90 calls minus 5 distributions plus 45 spending.'],
      ['Case: the manager’s figures suggest:', ['IRR embellished by the credit line, low actual multiple', 'excellent performance', 'high distributions', 'low valuation'], 0, 'TVPI 1.35 after six years with only 0.3 paid out.'],
      ['Case: the most sensible first step in planning is:', ['model calls and distributions under stress and limit commitments', 'sell all private holdings with a discount', 'ignore uncalled commitments', 'raise spending'], 0, 'Uncalled commitments are claims on liquidity.'],
      ['TVPI is:', ['DPI plus RVPI', 'DPI minus RVPI', 'IRR times years', 'residual value over commitment'], 0, 'Total value per unit paid in.'],
      ['PME of 1.15 means:', ['the fund’s investors have 15% more than with the same cash flows in the index', '15% annual return', '15% carry', 'a loss of 15%'], 0, 'It is a ratio of final values.'],
      ['With full catch-up and high profit the manager receives:', ['20% of total profit', '20% of profit above the hurdle only', '8%', '100%'], 0, 'The catch-up compensates for the hurdle.'],
      ['An American waterfall requires especially:', ['a clawback', 'a higher hurdle', 'no fees', 'daily valuation'], 0, 'Early gains may be followed by later losses.'],
      ['Adverse selection in co-investment means:', ['managers may offer particularly large or expensive deals', 'investors choose the best deals', 'fees rise', 'the fund closes'], 0, 'One should ask why partners are sought.'],
      ['The denominator effect arises because:', ['listed values fall while private values react later', 'private values fall first', 'commitments expire', 'fees rise'], 0, 'The share rises without purchase.'],
      ['Why does one overcommit?', ['Because calls and distributions overlap and the commitment is never fully invested', 'To reduce fees', 'Because it is prescribed', 'To avoid the J-curve'], 0, 'The value peaks below the commitment in a typical fund.'],
      ['Vintage diversification reduces:', ['dependence on the market phase at purchase and sale', 'management fees', 'all manager risk', 'the number of funds'], 0, 'Commitments are spread over years.'],
    ],
    sum: {
      formulas: [['multiples', T`$TVPI=DPI+RVPI$`, ''], ['PME', T`$\frac{\sum D\,I_T/I_t+NAV}{\sum C\,I_T/I_t}$`, '> 1: better than shares'], ['volatility', T`$\sigma^{obs}\sqrt{\frac{1+a}{1-a}}$`, ''], ['catch-up', T`$H\cdot\frac{0.2}{0.8}$`, 'full catch-up']],
      mistakes: [['High IRR = much money.', 'Look at the multiple.'], ['Commitment = investment.', 'Never quite.'], ['Correlation 0.4.', 'Smoothed.'], ['Hurdle protects.', 'Catch-up.']],
      terms: [['GP, LP', 'manager, investors'], ['dry powder', 'uncalled commitments'], ['secondary market', 'trade in fund interests'], ['subscription line', 'credit line secured by commitments'], ['write-off', 'reduction in book value']],
      goals: [['Ways in, fees', '<a href="#pm-str">Part 1</a>, T3, T5, P2, P4'], ['Performance, cash flows', '<a href="#pm-cas">Part 2</a>, T1, T2, P1'], ['Valuation', '<a href="#pm-val">Part 3</a>, T4, P3'], ['Risk', '<a href="#pm-ris">Part 4</a>, P5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2im/privatecredit">The Rise and Risks of Private Credit</a>. Next: <a href="#/frm2im/distress">Distress: Symptoms and Remedies</a>.',
    },
    defs: { D: ['Distribution in period t', ''], C: ['Capital call in period t', ''], I: ['Level of the share index', ''], N: ['Residual value', ''], P: ['Public market equivalent', ''], R: ['Internal rate of return', ''], F: ['Cash flow in period t', ''], V: ['Value of the investment', ''], g: ['Growth rate', ''], a: ['Autocorrelation of reported returns', ''], s: ['Volatility (obs: reported)', ''], r: ['Return (obs: reported)', ''], H: ['Hurdle profit', ''], d: ['Paid out per unit paid in', ''], v: ['Residual value per unit paid in', ''], t: ['Total value per unit paid in', ''] },
    symbols: [['PME', 'P'], ['TVPI', 't'], ['DPI', 'd'], ['RVPI', 'v'], ['NAV_T', 'N'], ['NAV', 'N'], ['IRR', 'R'], ['CF_t', 'F'], ['D_t', 'D'], ['C_t', 'C'], ['I_T', 'I'], ['I_t', 'I'], ['V_t', 'V'], ['\\sigma^{obs}', 's'], ['\\sigma', 's'], ['r_t', 'r'], ['H', 'H'], ['a', 'a'], ['g', 'g']],
    terms: [['clawback', 'Repayment of excess carried interest.'], ['write-offs', 'Reductions of book values.'], ['adverse selection', 'One is offered mainly the worse deals.']],
  });
})();
