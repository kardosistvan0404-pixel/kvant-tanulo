/* CAIA Level I · Digital Assets · Allocating to Crypto Assets (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0);
  const br = (x, d = 0) => (x < 0 ? `(${P(x, d)})` : P(x, d));
  const cov = (s, r) => [[s[0] ** 2, r[0] * s[0] * s[1], r[1] * s[0] * s[2]], [r[0] * s[0] * s[1], s[1] ** 2, r[2] * s[1] * s[2]], [r[1] * s[0] * s[2], r[2] * s[1] * s[2], s[2] ** 2]];
  const port = (w, vol, rse) => { const V = cov([0.16, 0.06, vol], [0.1, rse, 0.05]), W = [0.6 * (1 - w), 0.4 * (1 - w), w], m = V.map(r => r.reduce((a, v, i) => a + v * W[i], 0)), v = W.reduce((a, x, i) => a + x * m[i], 0); return { vol: Math.sqrt(v), rc: W.map((x, i) => x * m[i] / v), m }; };
  const beta = (vol, rse) => { const a = port(0, vol, rse); return a.m[2] / a.vol ** 2; };

  function vizRC(root) {
    const f = frame(root, 'Weight in capital, weight in risk', 'Portfolio of 60% equities (volatility 16%) and 40% bonds (6%); bitcoin takes its place proportionally.');
    const w = slider(f.ctr, { label: 'Weight of bitcoin', min: 0, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of bitcoin', min: 0.25, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation with equities', min: -0.2, max: 0.9, step: 0.05, value: 0.4, format: n2 }, upd);
    function upd() {
      const X = linspace(0, 0.2, 40), a = port(w.value, v.value, r.value);
      draw(f.plot, { height: 200, x: { domain: [0, 0.2], label: 'Weight of bitcoin', format: p0 }, y: { domain: [Math.min(0, port(0.02, v.value, r.value).rc[2]) - 0.02, 1], label: 'Share of portfolio risk', format: p0 }, legend: [{ label: 'share of risk', color: C1 }, { label: 'share of capital', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, x]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => [x, port(x, v.value, r.value).rc[2]]), color: C1, width: 3 }, { type: 'points', data: [[w.value, a.rc[2]]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Volatility of the portfolio: <b>${p1(a.vol)}</b></span><span>Risk: equities ${p1(a.rc[0])}, bonds ${p1(a.rc[1])}, <b>bitcoin ${p1(a.rc[2])}</b></span>`;
      explain(f.calc, [
        ['Covariance of bitcoin with the portfolio:', T`(\Sigma w)_k = ${F(a.m[2], 5)}`],
        ['Variance of the portfolio:', T`${P(a.vol, 2)}^2 = ${F(a.vol ** 2, 5)}`],
        ['Share of risk:', T`\frac{${F(w.value, 3)}\cdot ${F(a.m[2], 5)}}{${F(a.vol ** 2, 5)}} = ${P(a.rc[2], 1)}`],
        ['With a small weight the share of risk is roughly weight × beta; as the weight grows, faster than that, because the portfolio’s own movement is increasingly that of bitcoin.', null],
      ]);
    }
    upd();
  }

  function vizBud(root) {
    const f = frame(root, 'From risk budget to weight', 'First decide how much of the risk may come from crypto; the weight follows.');
    const b = slider(f.ctr, { label: 'Risk budget', min: 0.01, max: 0.25, step: 0.01, value: 0.05, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of bitcoin', min: 0.25, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation with equities', min: 0, max: 0.9, step: 0.05, value: 0.4, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Excess return of the portfolio', min: 0.01, max: 0.07, step: 0.005, value: 0.035, format: p1 }, upd);
    function upd() {
      let lo = 0, hi = 1; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; port(m, v.value, r.value).rc[2] > b.value ? hi = m : lo = m; }
      const be = beta(v.value, r.value), X = [0, 0.2, 0.4, 0.6, 0.8].map(q => { let l = 0, h = 1; for (let i = 0; i < 50; i++) { const m = (l + h) / 2; port(m, v.value, q).rc[2] > b.value ? h = m : l = m; } return [q, l]; });
      f.plot.innerHTML = bars(X.map(([q, x]) => ({ label: `Correlation ${n1(q)}`, off: 0, w: Math.min(100, 1000 * x), color: MUTED, text: p1(x) })).concat([{ label: 'Chosen', off: 0, w: Math.min(100, 1000 * lo), color: C1, text: p1(lo) }]));
      f.out.innerHTML = `<span>Largest weight: <b>${p1(lo)}</b></span><span>Beta to the portfolio: <b>${n2(be)}</b></span><span>Excess return needed: <b>${p1(be * e.value)}</b></span>`;
      explain(f.calc, [
        ['Beta of bitcoin to the 60/40 portfolio:', T`\beta = \frac{\text{Cov}}{\sigma_p^2} = ${F(be, 2)}`],
        ['A small holding improves the Sharpe ratio only if its excess return is greater than:', T`${F(be, 2)}\cdot ${P(e.value, 1)} = ${P(be * e.value, 1)}`],
        ['Weight at which the share of risk equals the budget:', T`${P(b.value, 0)}\ \Rightarrow\ w = ${P(lo, 1)}`],
        ['So the question is not “can it earn much?” but “does it earn enough for its beta?”', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'Three valuations, three results', 'For a network with 19.8 million coins. All of them are rough comparisons, none is a cash flow.');
    const u = slider(f.ctr, { label: 'Active users (million)', min: 5, max: 200, step: 5, value: 50, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Share of gold replaced', min: 0.01, max: 0.5, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Electricity price (per kWh)', min: 0.03, max: 0.15, step: 0.005, value: 0.06, format: x => n2(x * 100) + ' cents' }, upd);
    const h = slider(f.ctr, { label: 'Energy per new coin (MWh)', min: 200, max: 1500, step: 50, value: 850, format: n0 }, upd);
    function upd() {
      const M = 0.36 * u.value ** 2 / 19.8 * 1000, G = 18000 * g.value / 19.8 * 1000, E = h.value * 1000 * c.value / 0.7, mx = Math.max(M, G, E);
      f.plot.innerHTML = bars([['Users (Metcalfe)', M, C1], ['Share of gold', G, C4], ['Cost of mining', E, C5]].map(([l, x, k]) => ({ label: l, off: 0, w: 100 * x / mx, color: k, text: n0(x) })));
      f.out.innerHTML = `<span>Ratio of the largest to the smallest: <b>${n1(mx / Math.min(M, G, E))}</b></span>`;
      explain(f.calc, [
        ['Metcalfe: value proportional to the square of the number of users (constant 0.36, fitted to the past, in billions):', T`\frac{0.36\cdot ${u.value}^2}{19.8\ \text{million}} = ${F(M, 0)}`],
        ['Gold: assumed 18,000 billion in total:', T`\frac{18{,}000\cdot ${P(g.value, 0)}}{19.8\ \text{million}} = ${F(G, 0)}`],
        ['Mining: electricity, which is about 70% of the cost:', T`\frac{${F(h.value * 1000, 0)}\cdot ${F(c.value, 3)}}{0.7} = ${F(E, 0)}`],
        ['The assumptions carry the result. The cost of mining follows the price rather than the other way round: at a higher price more miners compete.', null],
      ]);
    }
    upd();
  }

  function vizGeo(root) {
    let seed = 3;
    const f = frame(root, 'High average, disappointing result', '12 possible ten-year paths. The typical investor gets the geometric return, not the arithmetic one.');
    const m = slider(f.ctr, { label: 'Arithmetic expected return', min: 0, max: 0.6, step: 0.02, value: 0.3, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    button(f, 'New paths', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed * 17), g = m.value - s.value ** 2 / 2, S = []; let neg = 0;
      for (let k = 0; k < 12; k++) { let x = 0; const D = [[0, 0]]; for (let i = 1; i <= 120; i++) { x += g / 12 + s.value / Math.sqrt(12) * normal(R); D.push([i / 12, x / Math.LN10]); } if (x < 0) neg++; S.push({ type: 'line', data: D, color: x < 0 ? C2 : C1, width: 1.3 }); }
      const all = S.flatMap(q => q.data.map(d => d[1])), lo = Math.min(-0.5, ...all), hi = Math.max(0.5, ...all, 10 * g / Math.LN10);
      draw(f.plot, { height: 210, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [lo - 0.1, hi + 0.1], label: 'Value of 1 (log scale)', format: v => { const x = 10 ** v; return x >= 10 ? n0(x) : x >= 1 ? n1(x) : n2(x); } }, legend: [{ label: 'gain after ten years', color: C1 }, { label: 'loss', color: C2 }, { label: 'median', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED, dash: true }].concat(S, [{ type: 'line', data: [[0, 0], [10, 10 * g / Math.LN10]], color: C4, width: 3 }]) });
      f.out.innerHTML = `<span>Geometric (typical) growth: <b>${h1(g)}</b></span><span>Median value of 1: <b>${n2(Math.exp(10 * g))}</b>, mean: <b>${n2(Math.exp(10 * m.value))}</b></span><span>Paths ending with a loss: <b>${neg} of 12</b></span>`;
      explain(f.calc, [
        ['Volatility drag:', T`${P(m.value, 0)} - \frac{${F(s.value, 2)}^2}{2} = ${P(g, 1)}`],
        ['Median after ten years:', T`e^{10\cdot ${br(g, 1)}} = ${F(Math.exp(10 * g), 2)}`],
        ['A few huge winners make up the average. This is one reason for small weights and regular rebalancing: in a portfolio the drag is much smaller.', null],
      ]);
    }
    upd();
  }

  function vizDrift(root) {
    const f = frame(root, 'The position that grows by itself', 'What happens to the weight within a year, and how much must be sold?');
    const w = slider(f.ctr, { label: 'Target weight', min: 0.005, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Return of bitcoin', min: -1, max: 4, step: 0.1, value: 1.5, format: h0 }, upd);
    const r = slider(f.ctr, { label: 'Return of the rest', min: -0.3, max: 0.3, step: 0.01, value: 0.05, format: h0 }, upd);
    const k = slider(f.ctr, { label: 'Band around the target (±)', min: 0.0025, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const c = 100 * w.value * (1 + b.value), o = 100 * (1 - w.value) * (1 + r.value), t = c + o, x = c / t, out = Math.abs(x - w.value) > k.value, tr = w.value * t - c, a0 = port(w.value, 0.6, 0.4).rc[2], a1 = port(x, 0.6, 0.4).rc[2], q = Math.max(0.2, x * 1.1);
      f.plot.innerHTML = bars([['Weight at the start', w.value, C1], ['Weight after a year', x, C2], ['Share of risk at the start', a0, MUTED], ['Share of risk after a year', a1, C4]].map(([l, v, col]) => ({ label: l, off: 0, w: Math.min(100, 100 * v / Math.max(q, a1 * 1.05)), color: col, text: p1(v) })));
      f.out.innerHTML = `<span>${out ? `Outside the band: <b>${tr < 0 ? 'sell' : 'buy'} ${n2(Math.abs(tr))}</b>` : '<b>Within the band: no trade</b>'}</span><span>Effect of bitcoin on the portfolio: <b>${h1(w.value * b.value)}</b></span>`;
      explain(f.calc, [
        ['Values at the end (starting from 100):', T`${F(100 * w.value, 1)}\cdot ${F(1 + b.value, 1)} = ${F(c, 2)},\qquad ${F(100 - 100 * w.value, 1)}\cdot ${F(1 + r.value, 2)} = ${F(o, 2)}`],
        ['New weight:', T`\frac{${F(c, 2)}}{${F(t, 2)}} = ${P(x, 1)}`],
        ['Trade back to the target:', T`${F(w.value, 3)}\cdot ${F(t, 2)} - ${F(c, 2)} = ${F(tr, 2)}`],
        ['Try −100%: with a small weight even a total loss is bearable. The asymmetry is the strongest argument for a small position.', null],
      ]);
    }
    upd();
  }

  function vizAccess(root) {
    const f = frame(root, 'What does access cost?', 'Yearly cost of the same exposure in four ways.');
    const a = slider(f.ctr, { label: 'Amount (million)', min: 0.1, max: 100, step: 0.1, value: 5, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Fee of the exchange-traded product', min: 0.001, max: 0.025, step: 0.001, value: 0.003, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Futures premium over spot, per year', min: -0.05, max: 0.3, step: 0.01, value: 0.1, format: h0 }, upd);
    const i = slider(f.ctr, { label: 'Interest on the cash behind the futures', min: 0, max: 0.06, step: 0.005, value: 0.035, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Fixed cost of own custody (thousand)', min: 5, max: 300, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const L = [['Direct holding', c.value / 1000 / a.value + 0.001, C1], ['Exchange-traded product', e.value, C3], ['Futures', b.value - i.value + 0.001, C4], ['Private fund', 0.015 + 0.002, C5]];
      f.plot.innerHTML = bars(L.map(([l, v, k]) => ({ label: l, ...((v < 0) ? { off: Math.max(0, 20 + 400 * v), w: Math.min(20, -400 * v) } : { off: 20, w: Math.min(80, 400 * v) }), color: k, text: h1(v) })));
      const best = L.reduce((p, q) => q[1] < p[1] ? q : p);
      f.out.innerHTML = `<span>Cheapest now: <b>${best[0]}</b></span>`;
      explain(f.calc, [
        ['Direct: fixed cost and trading:', T`\frac{${F(c.value / 1000, 3)}}{${F(a.value, 1)}} + 0.1\% = ${P(L[0][1], 2)}`],
        ['Futures: premium lost on rolling, less the interest on the cash:', T`${P(b.value, 0)} - ${P(i.value, 1)} + 0.1\% = ${P(L[2][1], 1)}`],
        ['Private fund (assumed): 1.5% fee and 0.2% other costs, without performance fee.', null],
        ['Own custody pays only with a larger amount; futures are cheap only when the premium is small.', null],
      ]);
    }
    upd();
  }

  const vizRisk = root => caseLab(root, 'Which risk materialised?', '', [
    ['The exchange lent its clients’ coins to an affiliated trading firm, and went bankrupt.', 0, '', 'Counterparty and custody: assets were not segregated.'],
    ['The founder died, and only the founder knew the password to the wallet.', 1, '', 'Key management: single point of failure.'],
    ['A borrower manipulated the price on a small market, and the lending program accepted it as collateral value.', 2, '', 'Smart contract and oracle risk.'],
    ['The authority declared the token an unregistered security, and trading venues delisted it.', 3, '', 'Regulatory risk.'],
    ['A stablecoin held together by an algorithm lost its peg, and its sister coin fell to zero.', 4, '', 'Design of the token: no real reserves.'],
    ['The futures-based fund lagged behind the coin by 12% in a year.', 5, '', 'Rolling in contango: tracking risk.'],
  ], ['Counterparty', 'Key management', 'Smart contract', 'Regulation', 'Token design', 'Tracking']);

  KT.chapter({
    id: 'caia1da/crypto', level: 'C1',
    kicker: 'CAIA Level I · Digital Assets · New chapter',
    title: 'Allocating to Crypto Assets',
    lead: '“Only five per cent”, says the committee, but one sixth of the risk. Is it an asset class at all? How much is it worth without cash flows? We translate capital into risk, set a budget, compare ways of access, and prepare for the case when all of it is lost.',
    tex: T`E[r_k] - r_f \gt \htmlClass{c-beta}{\beta_{k,p}}\,\htmlClass{c-prem}{(E[r_p] - r_f)}`,
    legend: [['c-beta', 'beta to the portfolio'], ['c-prem', 'excess return of the portfolio']],
    story: [
      ['cr-role', '<path d="M60 34 V8 A26 26 0 1 1 34 34 Z" fill="currentColor"/><path d="M54 28 V4 A24 24 0 0 0 30 28 Z" fill="var(--hero-accent)"/>', 'Role in a portfolio', 'Little capital, a lot of risk'],
      ['cr-val', '<circle cx="60" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="4"/><path d="M50 24 A11 11 0 1 1 61 36 V42 M61 48 V53" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Valuation', 'Without cash flows'],
      ['cr-acc', '<path d="M10 56 V26 L36 12 L62 26 V56 Z" fill="currentColor"/><path d="M70 34 H108 M96 22 L108 34 L96 46" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Ways of access', 'Direct, fund, futures, shares'],
      ['cr-risk', '<rect x="34" y="28" width="52" height="30" rx="5" fill="currentColor"/><path d="M44 28 V18 A16 14 0 0 1 76 18 V28" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Custody and risk', 'Who holds the key?'],
    ],
    secs: [
      ['cr-theory', 'Theory', 'Theory: is it an asset class?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Crypto asset</b><p>Digital asset recorded on a distributed ledger.</p></div>
<div><b>Risk contribution</b><p>Share of an asset in the variance of the portfolio.</p></div>
<div><b>Risk budget</b><p>Upper limit on this share, set in advance.</p></div>
<div><b>Halving</b><p>Bitcoin’s block reward is cut in half about every four years; the supply ends at 21 million.</p></div>
<div><b>Staking</b><p>Reward for deposited coins in a proof-of-stake network.</p></div>
<div><b>Spot product</b><p>Fund that holds the coin itself.</p></div>
<div><b>Custodian</b><p>Institution that safeguards the keys.</p></div>
<div><b>Contango</b><p>Futures price above the spot price.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>On 22 May 2010 a programmer bought two pizzas for 10,000 bitcoins: the first known price in the real world. For a decade institutions considered it a curiosity. Then came regulated futures (2017), the first companies with bitcoin in their treasury (2020), the collapse of TerraUSD and the exchange FTX (2022), and spot funds in the United States (January 2024). With each step access improved, and the price became more similar to that of shares: what everybody holds is sold by everybody at the same time. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three tests and a condition</h3>
<p>An asset class has (1) its own risk premium, (2) different behaviour from other assets, (3) enough capacity. Crypto now largely meets the third; the second has deteriorated; the first is disputed, since there is no cash flow from which a premium could be derived. For the decision the marginal contribution matters: <b>a small position improves the portfolio if its excess return is greater than its beta to the portfolio times the portfolio’s excess return.</b></p>
<table class="t"><tr><th>View</th><th>Expected return</th></tr>
<tr><td>Adoption story</td><td>one-time revaluation, then a lower return</td></tr>
<tr><td>Digital gold</td><td>roughly inflation</td></tr>
<tr><td>Speculative instrument</td><td>zero or negative</td></tr></table>
<p>The strategic weight depends on the probability assigned to each view: this should be put in writing.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Correlation is constant.</b> In crises it increases. If it goes from 0.4 to 0.7, the risk share of a 2% position goes from 5.6% to 8.2%.</p>
<p><b>2. Volatility describes risk well.</b> With such fat tails the total loss must also be considered.</p>
<p><b>3. The past is a guide.</b> A few years, and each with a different set of owners.</p>
<p><b>4. We really own what we think we own.</b> This depends on the custodian, not on the chart.</p>
</div>`],
      ['cr-role', 'Role', 'Role in a portfolio', T`
<viz rc>
<div class="fgrid"><div class="fcard"><span class="flabel">Risk contribution</span>$$RC_i = \frac{w_i\,(\Sigma w)_i}{w^\top \Sigma w}$$</div><div class="fcard"><span class="flabel">Condition for a small position</span>$$E[r_k] - r_f \gt \beta_{k,p}\,(E[r_p] - r_f)$$</div></div>
<viz bud>
<table class="t"><tr><th>For</th><th>Against</th></tr>
<tr><td>diversification</td><td>correlation with equities increased from near zero to about 0.4–0.5</td></tr>
<tr><td>limited supply, “digital gold”</td><td>in large stock market declines it fell as much as shares or more</td></tr>
<tr><td>skewed return, open upwards</td><td>several declines of more than 50% within a few years</td></tr>
<tr><td>option on a technology</td><td>no cash flow, valuation is weak</td></tr></table>
<viz geo>`],
      ['cr-val', 'Valuation', 'Valuation without cash flows', T`
<viz net>
<table class="t"><tr><th>Approach</th><th>Idea</th><th>Weakness</th></tr>
<tr><td>Cost of production</td><td>price near the cost of mining</td><td>cost follows price</td></tr>
<tr><td>Network value (Metcalfe)</td><td>value ~ users²</td><td>who is a user? fitted afterwards</td></tr>
<tr><td>Stock-to-flow</td><td>scarcity: stock / new supply</td><td>ignores demand; failed out of sample</td></tr>
<tr><td>Comparison with gold</td><td>share of the value of gold</td><td>the share is an opinion</td></tr>
<tr><td>On-chain indicators</td><td>price relative to activity or cost of owners</td><td>many indicators, few cycles</td></tr>
<tr><td>Cash-flow-like valuation</td><td>fee income and staking yield of smart contract platforms</td><td>income fluctuates; reward may be mere dilution</td></tr></table>
<p><b>Staking yield is not automatically income.</b> If everyone is paid 5% in new coins, and supply grows by 5%, then nobody has become richer; only fees paid by users are real income: <i>real yield ≈ nominal reward − growth of supply</i>.</p>`],
      ['cr-acc', 'Access', 'Ways of access', T`
<table class="t"><tr><th>Way</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Direct holding</td><td>no intermediary, round the clock, staking possible</td><td>keys, custody, accounting</td></tr>
<tr><td>Spot exchange-traded product</td><td>familiar form, low fee</td><td>exchange hours, custodian behind it</td></tr>
<tr><td>Futures</td><td>capital-efficient, regulated exchange, short position</td><td>rolling cost, margin calls</td></tr>
<tr><td>Shares of crypto companies</td><td>simple</td><td>business risk, different beta</td></tr>
<tr><td>Venture capital, hedge fund</td><td>active selection, early tokens</td><td>fee, illiquidity, operational risk</td></tr></table>
<viz access>`],
      ['cr-risk', 'Custody, risk', 'Custody, rebalancing, risk', T`
<viz drift>
<viz risk>
<table class="t"><tr><th>Storage</th><th>Meaning</th><th>For what?</th></tr>
<tr><td>Hot wallet</td><td>connected to the internet</td><td>small amounts, trading</td></tr>
<tr><td>Cold wallet</td><td>offline</td><td>long-term holding</td></tr>
<tr><td>Multi-signature</td><td>e.g. 3 of 5 keys needed</td><td>institutions</td></tr>
<tr><td>Qualified custodian</td><td>licensed, segregated, insured to a limit</td><td>funds, pension funds</td></tr></table>
<p><b>Due diligence:</b> custodian and segregation · key management · limits of insurance · financial position of the trading venue · legal classification · tax · audited smart contracts · source of prices for valuation.</p>
<p>Background: <a href="#/caia1da/ledger">Distributed Ledger Technology</a>. Access and custody in detail at Level II: <a href="#/caia2vc/crypto">Crypto Access</a>.</p>`],
      ['cr-prac', 'In practice', 'How is it done in practice? A foundation’s first position', T`
<ol class="steps">
<li><b>The motion</b><span class="who">board member</span><p>“5% in bitcoin, it is only 5%.” Portfolio: 400 million, 60/40.</p></li>
<li><b>Translation into risk</b><span class="who">investment staff</span><p>5% of capital = 16% of risk; 1% = 2.6%.</p></li>
<li><b>Views in writing</b><p>Adoption 25% (return 25% a year), gold 45% (3%), failure 30% (−10%): expected 4.6%. Condition: riskless rate + 8.1%. Not met.</p></li>
<li><b>Discussion</b><p>Two members give adoption 45% (gold 35%, failure 20%): 10.3%. Still below 3% + 8.1% = 11.1%.</p></li>
<li><b>Decision</b><p>No strategic allocation, but an experimental budget of 1%, risk share at most 3%, to be reviewed after two years.</p></li>
<li><b>Form</b><p>Spot exchange-traded product, 0.25%; the foundation cannot manage keys.</p></li>
<li><b>Rules</b><p>Band 0.5–1.5%; no additional purchase after a decline without a new decision; exit if the custodian loses its licence.</p></li>
<li><b>First year</b><p>+70% and 1.6%: 0.6% sold. The rule, not the mood, decided.</p></li>
</ol>`],
    ],
    viz: { rc: vizRC, bud: vizBud, geo: vizGeo, net: vizNet, access: vizAccess, drift: vizDrift, risk: vizRisk },
    qa: [
      ['The board proposes 5% “because it is only 5%”. What do you reply?', 'The weight in capital is misleading. At a volatility of 60% a 5% position supplies about 16% of the portfolio’s risk. First a risk budget should be set, and the weight derived from it; a band, a custody arrangement and an exit condition belong to it.', ['16% of risk', 'budget first', 'band, custody, exit']],
      ['Why has the diversifying power of bitcoin decreased with institutional acceptance?', 'The same investors hold it as shares, respond to the same liquidity news, and reduce both in a crisis. Access has improved, correlation has increased. The diversification argument should therefore rest on recent and stress-period correlations, not on the average of the entire past.', ['common owners', 'liquidity', 'stress correlation']],
      ['Why can discounted cash flow not be applied to bitcoin, and what are the alternatives?', 'There is no contractual or expected cash flow to discount. Alternatives are the cost of production, network value, scarcity, comparison with gold and on-chain indicators. All of them have weak evidence, and are easy to fit afterwards. For smart contract platforms fee income allows a cash-flow-like estimate.', ['no cash flow', 'alternatives', 'fitted afterwards']],
      ['Compare direct holding, spot products and futures.', 'Direct holding has no intermediary and allows staking but demands key management and custody. Spot products fit into a securities account for a fee, but trade only in exchange hours and depend on a custodian. Futures are capital-efficient and allow short positions; in contango rolling costs a lot, and losses require margin.', ['keys', 'fee, hours', 'rolling, margin']],
      ['How should a staking yield be judged?', 'It must be compared with the growth of supply. Rewards paid in newly issued coins redistribute value from those who do not stake to those who do; only fees paid by users are income from outside. In addition, coins may be locked up and the deposit may be reduced as a punishment.', ['supply growth', 'fees = real income', 'lock-up, slashing']],
    ],
    probs: [
      ['Risk contribution', 'Portfolio volatility 10% before the purchase; crypto volatility 70%, correlation with the portfolio 0.35. Weight 3%. Portfolio volatility and share of risk after a proportional purchase?', [
        ['Own variances', T`$$(0.97\cdot 0.1)^2 = 0.009409;\quad (0.03\cdot 0.7)^2 = 0.000441$$`],
        ['Common part', T`$$2\cdot 0.97\cdot 0.03\cdot 0.35\cdot 0.1\cdot 0.7 = 0.001426$$`],
        ['Variance', T`$$0.009409 + 0.000441 + 0.001426 = 0.011276$$`],
        ['Volatility', T`$$\sqrt{0.011276} = 10.6\%$$`],
        ['Share of risk', T`$$\frac{0.000441 + 0.001426/2}{0.011276} = 10.2\%$$`]]],
      ['Required return', 'Correlation of the coin with the portfolio 0.4, volatilities 60% and 12%, excess return of the portfolio 4%, riskless rate 3%. Smallest expected return at which a small position is worth it?', [
        ['Beta', T`$$0.4\cdot 60/12 = 2.0$$`],
        ['Excess return', T`$$2.0\cdot 4\% = 8\%$$`],
        ['Expected return', T`$$3\% + 8\% = 11\%$$`]]],
      ['Drift', 'Initial weight 2%. Bitcoin +150%, the rest +5%. New weight, and how much must be sold (portfolio 100)?', [
        ['Values', T`$$2\cdot 2.5 = 5.0;\quad 98\cdot 1.05 = 102.9$$`],
        ['Weight', T`$$5.0/107.9 = 4.6\%$$`],
        ['Sale', T`$$5.0 - 0.02\cdot 107.9 = 2.84$$`]]],
      ['Volatility drag', 'Arithmetic expected return 40%, volatility 80%. Approximate geometric growth? And at a volatility of 50%?', [
        ['80%', T`$$0.40 - 0.64/2 = 8\%$$`],
        ['50%', T`$$0.40 - 0.25/2 = 27.5\%$$`]]],
      ['Futures or spot product', 'Futures premium 9% a year, interest on cash 4%, trading 0.1%; the spot product costs 0.4%. Which is cheaper for a year?', [
        ['Futures', T`$$9\% - 4\% + 0.1\% = 5.1\%$$`],
        ['Difference', T`$$5.1\% - 0.4\% = 4.7\%\ \text{in favour of the spot product}$$`],
        ['Break-even premium', T`$$4\% + 0.4\% - 0.1\% = 4.3\%$$`]]],
    ],
    mcq: [
      ['The size of a crypto position should mainly be determined by:', ['its share in the portfolio’s risk', 'its price per coin', 'last year’s return', 'the number of tokens available'], 0, 'Because of the high volatility a small weight already means a great deal of risk. The price per coin says nothing about value or risk.'],
      ['A position of 5% with a volatility of 60% in a 60/40 portfolio typically supplies:', ['clearly more than 5% of the risk', 'exactly 5% of the risk', 'less than 5% of the risk', 'no risk'], 0, 'Its volatility is several times that of the rest, so its contribution to risk is far above its weight.'],
      ['Discounted cash flow cannot be applied to bitcoin because:', ['it has no cash flow', 'its price is too high', 'it is traded round the clock', 'interest rates are unknown'], 0, 'Bitcoin pays neither interest nor dividends. A price can thus only be explained by use, scarcity or comparison.'],
      ['Metcalfe’s law relates the value of a network to:', ['the square of the number of users', 'the price of electricity', 'the age of the network', 'the number of forks'], 0, 'With n users approximately n² connections are possible, so the value grows faster than the number of users.'],
      ['In contango a rolling futures strategy:', ['lags behind the spot price', 'outperforms the spot price', 'equals the spot price', 'has no margin calls'], 0, 'One sells the expiring contract and buys a dearer one, whose price falls towards the spot price. This costs return each time.'],
      ['An advantage of spot exchange-traded products over direct holding:', ['no key management by the investor', 'trading round the clock', 'no fee', 'staking always included'], 0, 'A custodian holds the keys. In exchange there is a fee, and trading is limited to exchange hours.'],
      ['Arithmetic return 20%, volatility 60%. Approximate geometric growth:', ['2%', '20%', '−16%', '38%'], 0, '0.20 − 0.18.'],
      ['Institutional acceptance has tended to:', ['increase the correlation with equities', 'reduce the correlation to −1', 'eliminate volatility', 'create contractual cash flows'], 0, 'The same investors hold both and sell both in a crisis. Volatility and lack of cash flow remain.'],
      ['Keys kept offline are in:', ['a cold wallet', 'a hot wallet', 'an exchange account', 'an oracle'], 0, 'Without an internet connection, hackers cannot reach the keys. Hot wallets are connected and thus more convenient but more at risk.'],
      ['A staking reward of 6% with a supply growth of 6% means a real yield of about:', ['0%', '6%', '12%', '−6%'], 0, 'Whoever stakes keeps their share of the total supply, nothing more. Whoever does not is diluted.'],
      ['The most important lesson of the failure of FTX for investors:', ['segregation and custody must be checked', 'proof of work is unsafe', 'futures must be avoided', 'only small coins are risky'], 0, 'Client money had been mixed with that of an affiliated trading firm. The cause was missing segregation, not the technology.'],
      ['The strongest argument for a small position is:', ['the loss is limited to the weight, the gain is not', 'the return is guaranteed', 'the correlation is always zero', 'there is no volatility'], 0, 'At a weight of 2% at most 2% can be lost, while a multiplication of the price is noticeable. Neither return nor correlation is guaranteed.'],
    ],
    sum: {
      formulas: [['risk contribution', T`$w_i(\Sigma w)_i/(w^\top\Sigma w)$`, 'sum = 1'], ['condition', T`$E[r_k]-r_f \gt \beta_{k,p}(E[r_p]-r_f)$`, ''], ['drag', T`$g\approx\mu-\sigma^2/2$`, ''], ['cost of futures', 'premium − interest', ''], ['real staking yield', 'reward − growth of supply', '']],
      mistakes: [['It is only 5%.', 'One sixth of the risk.'], ['High average return = I will be rich.', 'The median may be a loss.'], ['The coins on the exchange are mine.', 'Perhaps only a claim against the exchange.'], ['Cost of mining is a floor for the price.', 'Cost adjusts to the price.']],
      terms: [['drift', 'change in weights due to price movements'], ['seed phrase', 'series of words from which the key can be restored'], ['on-chain', 'visible on the ledger'], ['depeg', 'stablecoin’s departure from its target'], ['stock-to-flow', 'existing stock / yearly new supply'], ['qualified custodian', 'licensed institution for safekeeping']],
      goals: [['Role in a portfolio', '<a href="#cr-role">Part 1</a>, T1–T2, P1–P2, P4'], ['Valuation', '<a href="#cr-val">Part 2</a>, T3, T5'], ['Ways of access', '<a href="#cr-acc">Part 3</a>, T4, P5'], ['Custody and risk', '<a href="#cr-risk">Part 4</a>, P3']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Volatilities, correlations and market sizes are illustrative and change quickly. Previous: <a href="#/caia1da/ledger">Distributed Ledger Technology</a>. Next: <a href="#/caia1eth/trust">Professionalism and Fiduciary Duty</a>.',
    },
    defs: { RC: ['Risk contribution', 'Share of the i-th asset in the variance.'], wi: ['Weight', ''], w: ['Vector of weights', ''], S: ['Covariance matrix', ''], rk: ['Return of the crypto asset', ''], rp: ['Return of the portfolio', ''], rf: ['Riskless rate', ''], b: ['Beta to the portfolio', 'Covariance / variance of the portfolio.'], g: ['Geometric growth', ''], mu: ['Arithmetic expected return', ''], s: ['Volatility', ''] },
    symbols: [['RC_i', 'RC'], ['w_i', 'wi'], ['w', 'w'], [T`\Sigma`, 'S'], ['r_k', 'rk'], ['r_p', 'rp'], ['r_f', 'rf'], [T`\beta_{k,p}`, 'b'], ['g', 'g'], [T`\mu`, 'mu'], [T`\sigma`, 's']],
    terms: [['margin calls', 'Demand for additional collateral after a loss.'], ['fat tails', 'Extreme movements are more frequent than in a normal distribution.'], ['segregation', 'Clients’ assets kept separately from the firm’s own.'], ['Sharpe ratio', 'Excess return per unit of volatility.'], ['dilution', 'Our share shrinks because new units are issued.'], ['band', 'Range within which we do not trade.']],
  });
})();
