/* CFA Level III pathway · Portfolio Management · Index-Based Equity Strategies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h2 = sp(p2);

  function vizWeight(root) {
    const f = frame(root, 'The same six shares, five indexes', 'Which rule gives whom how much weight?');
    const m = slider(f.ctr, { label: 'Weighting', min: 0, max: 4, step: 1, value: 0, format: v => ['market value', 'equal', 'dividends', 'inverse volatility', 'momentum tilt'][v] }, upd);
    const a = slider(f.ctr, { label: 'Market value of Atlas, billion', min: 50, max: 900, step: 10, value: 480, format: n0 }, upd);
    const N = ['Atlas', 'Birch', 'Cobalt', 'Dune', 'Ember', 'Flint'], cap = [0, 200, 120, 90, 60, 50], dv = [3, 7, 5, 4, 2.4, 2.6], vo = [0.24, 0.16, 0.2, 0.3, 0.36, 0.26], mo = [1.5, 0.7, 1, 1.2, 0.8, 0.6];
    function upd() {
      const C = cap.map((x, i) => i ? x : a.value), R = [C, C.map(() => 1), dv, vo.map(v => 1 / v), C.map((x, i) => x * mo[i])][m.value], S = R.reduce((x, y) => x + y, 0), W = R.map(x => x / S), H = W.reduce((x, w) => x + w * w, 0), SC = C.reduce((x, y) => x + y, 0), as = W.reduce((x, w, i) => x + Math.abs(w - C[i] / SC), 0) / 2;
      f.plot.innerHTML = bars(N.map((n, i) => ({ label: n, off: 0, w: W[i] * 100, color: i ? C1 : C3, text: p1(W[i]) })));
      f.out.innerHTML = `<span>Effective number of shares: <b>${n1(1 / H)}</b> of 6</span><span>Difference from the market-value index (active share): <b>${p0(as)}</b></span>`;
      explain(f.calc, [
        ['Weight of Atlas:', T`${F(W[0] * 100, 1)}\%`],
        ['Concentration (sum of squared weights):', T`H = \sum w_i^2 = ${F(H, 3)}`],
        ['Effective number:', T`\frac{1}{H} = ${F(1 / H, 1)}`],
        ['The market-value index needs no trading when prices change; all others have to be rebalanced again and again.', null],
      ]);
    }
    upd();
  }

  const vizFac = root => caseLab(root, 'Return, risk or diversification?', 'Factor strategies by goal', [
    ['Overweights shares with high dividend yields.', 0, ''],
    ['Weights are inverse to volatility.', 1, ''],
    ['Every company gets the same weight.', 2, '', 'Reduces the concentration of large companies.'],
    ['Weights by sales, book value and cash flow.', 0, '', 'Fundamental weighting: automatically a value tilt.'],
    ['Portfolio of the smallest variance, with sector limits.', 1, ''],
    ['Maximises the ratio of average volatility to portfolio volatility.', 2, ''],
    ['Buys last year’s winners.', 0, ''],
  ], ['Return oriented', 'Risk oriented', 'Diversification oriented']);

  function vizRep(root) {
    const f = frame(root, 'How many shares should be held?', 'An index of 1,500 companies. Fewer shares: sampling error. More: expensive, illiquid small companies.');
    const n = slider(f.ctr, { label: 'Number of shares held', min: 50, max: 1500, step: 50, value: 400, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Diversity of the shares', min: 0.02, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Cost of the smallest shares', min: 0, max: 0.006, step: 0.0005, value: 0.003, format: p2 }, upd);
    function upd() {
      const s = x => v.value * Math.sqrt((1 / x) * (1 - x / 1500)) * 1.3, k = x => c.value * (x / 1500) ** 2, g = x => Math.sqrt(s(x) ** 2 + k(x) ** 2), X = linspace(50, 1500, 145), b = X.reduce((a, x) => g(x) < g(a) ? x : a, 50);
      draw(f.plot, { height: 220, x: { domain: [50, 1500], label: 'Shares held', format: n0 }, y: { domain: [0, Math.max(g(50), 0.004) * 1.1], label: 'Tracking error', format: p2 }, legend: [{ label: 'sampling', color: C2 }, { label: 'trading', color: C3 }, { label: 'total', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, s(x)]), color: C2, width: 2, dash: '5 4' }, { type: 'line', data: X.map(x => [x, k(x)]), color: C3, width: 2, dash: '5 4' }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, g(n.value)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Tracking error: <b>${p2(g(n.value))}</b></span><span>Smallest at about <b>${n0(Math.round(b / 10) * 10)}</b> shares: <b>${p2(g(b))}</b></span>`;
      explain(f.calc, [
        ['Illustrative model. Error of sampling falls with the square root of the number of shares:', T`${P(s(n.value), 3)}`],
        ['Effect of trading costs grows:', T`${P(k(n.value), 3)}`],
        ['Together:', T`\sqrt{${F(s(n.value) * 100, 3)}^2 + ${F(k(n.value) * 100, 3)}^2} = ${P(g(n.value), 2)}`],
        ['With large, liquid shares the bottom of the curve is at the right edge: there full replication is best.', null],
      ]);
    }
    upd();
  }

  const vizMeth = root => caseLab(root, 'Which method of replication?', '', [
    ['Index of 40 large, liquid companies.', 0, ''],
    ['Index of 3,000 companies, the lower half thinly traded; the manager has no risk model.', 1, '', 'Cells by size, sector, country.'],
    ['Same index, with a good risk model and a computer; correlations matter.', 2, '', 'Explicitly minimises tracking error.'],
    ['The 500 largest fully, the rest by sample.', 3, ''],
    ['The danger: relationships of the past are used, and they may change.', 2, ''],
    ['The danger: characteristics match, but correlation between cells is not seen.', 1, ''],
  ], ['Full replication', 'Stratified sampling', 'Optimisation', 'Blended']);

  function vizTe(root) {
    const f = frame(root, 'Why does the fund lag behind the index?', 'One year of an index fund. What adds, what takes?');
    const r = slider(f.ctr, { label: 'Index return', min: -0.3, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Average cash', min: 0, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Cash covered by futures', min: 0, max: 1, step: 0.1, value: 0, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Fee and trading costs', min: 0, max: 0.006, step: 0.0001, value: 0.0018, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Income from lending securities', min: 0, max: 0.003, step: 0.0001, value: 0.0005, format: p2 }, upd);
    function upd() {
      const d = -c.value * (1 - q.value) * (r.value - 0.03), t = d - k.value + l.value, b = x => ({ off: x < 0 ? 50 + x * 2500 : 50, w: Math.min(50, Math.abs(x) * 2500), text: h2(x) });
      f.plot.innerHTML = bars([{ label: 'Cash', color: C2, ...b(d) }, { label: 'Costs', color: C2, ...b(-k.value) }, { label: 'Lending', color: C1, ...b(l.value) }, { label: 'Together', color: C3, ...b(t) }].map(z => ({ ...z, off: Math.max(0, z.off) })));
      f.out.innerHTML = `<span>Return of the fund: <b>${p2(r.value + t)}</b></span><span>Difference from the index: <b>${h2(t)}</b></span>`;
      explain(f.calc, [
        ['Cash drag (interest on cash 3%):', T`-${P(c.value, 2)}\cdot(1 - ${F(q.value, 1)})\cdot(${P(r.value, 0)} - 3\%) = ${P(d, 3)}`],
        ['Costs and lending:', T`-${P(k.value, 2)} + ${P(l.value, 2)} = ${P(l.value - k.value, 2)}`],
        ['Together:', T`${P(t, 2)}`],
        ['In a falling market cash helps. It is still not a virtue: the task is to follow the index.', null],
      ]);
    }
    upd();
  }

  function vizVeh(root) {
    const f = frame(root, 'ETF, mutual fund or futures?', 'Cost of index exposure for an institution, by holding period.');
    const y = slider(f.ctr, { label: 'Holding period, years', min: 0.1, max: 6, step: 0.1, value: 1.5, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'ETF: buying and selling together', min: 0, max: 0.004, step: 0.0001, value: 0.0008, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Futures: cost of rolling a year', min: -0.002, max: 0.006, step: 0.0005, value: 0.002, format: p2 }, upd);
    function upd() {
      const A = [t => e.value + 0.0007 * t, t => 0.0014 * t, t => 0.0001 + r.value * t], N = ['ETF', 'mutual fund', 'futures'], col = [C1, C2, C3], v = A.map(g => g(y.value)), X = linspace(0, 6, 40);
      draw(f.plot, { height: 210, x: { domain: [0, 6], label: 'Years', format: n0 }, y: { domain: [Math.min(0, A[2](6)) * 1.1, Math.max(...A.map(g => g(6))) * 1.1], label: 'Total cost', format: p1 }, legend: N.map((l, i) => ({ label: l, color: col[i] })), series: A.map((g, i) => ({ type: 'line', data: X.map(t => [t, g(t)]), color: col[i], width: 3 })).concat([{ type: 'vline', value: y.value, color: MUTED }]) });
      f.out.innerHTML = N.map((l, i) => `<span>${l}: <b>${p2(v[i])}</b></span>`).join('') + `<span>Cheapest: <b>${N[v.indexOf(Math.min(...v))]}</b></span>`;
      explain(f.calc, [
        ['ETF: trading once + yearly fee of 0.07%:', T`${P(e.value, 2)} + ${F(y.value, 1)}\cdot 0.07\% = ${P(v[0], 2)}`],
        ['Mutual fund: no trading cost, fee of 0.14% (illustrative):', T`${F(y.value, 1)}\cdot 0.14\% = ${P(v[1], 2)}`],
        ['Futures: 0.01% + rolling:', T`0.01\% + ${F(y.value, 1)}\cdot ${PP(r.value, 2)} = ${P(v[2], 2)}`],
        ['For short, changing exposures futures are natural; for long ones funds or an own portfolio.', null],
      ]);
    }
    upd();
  }

  function vizRec(root) {
    const f = frame(root, 'Change of the index: the cost nobody sees', 'A share enters the index. The announcement comes days before, and others buy ahead of index funds.');
    const j = slider(f.ctr, { label: 'Price rise until inclusion', min: 0, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Part of the rise lost later', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Yearly turnover of the index through changes', min: 0, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const top = 100 * (1 + j.value), end = top - 100 * j.value * b.value, X = [[-10, 100], [0, top], [30, end]], c = w.value * (top - end) / top;
      draw(f.plot, { height: 200, x: { domain: [-10, 30], label: 'Days from inclusion', format: n0 }, y: { domain: [96, 118], label: 'Price', format: n0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'vline', value: 0, color: C3 }, { type: 'points', data: [[0, top]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Funds buy at: <b>${n1(top)}</b></span><span>Hidden yearly cost for investors: <b>${p2(c)}</b></span><span>Tracking error from it: <b>zero</b></span>`;
      explain(f.calc, [
        ['Price at inclusion, and a month later:', T`100\cdot(1 + ${F(j.value, 3)}) = ${F(top, 1)},\quad ${F(top, 1)} - ${F(b.value, 2)}\cdot ${F(100 * j.value, 1)} = ${F(end, 1)}`],
        ['Loss, multiplied by turnover:', T`${F(w.value, 2)}\cdot\frac{${F(top, 1)} - ${F(end, 1)}}{${F(top, 1)}} = ${P(c, 2)}`],
        ['The index suffers from it as well, so it does not appear in tracking error. Remedies: buffer zones, change in several steps (packeting), trading over more days, reserved lists.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3pm/index', level: 'III',
    kicker: 'CFA Level III pathway · Portfolio Management',
    title: 'Index-Based Equity Strategies',
    lead: 'Following an index sounds like the simplest job in the world. Then come dividends, new members, small companies nobody sells, and a cash inflow at four in the afternoon. This chapter shows which index to follow, how, and where the missing hundredths of a percent go.',
    tex: T`TE = \sqrt{\frac{\sum_t (\htmlClass{c-beta}{R_{P,t} - R_{B,t}} - \htmlClass{c-prem}{\bar d})^2}{n-1}}`,
    legend: [['c-beta', 'difference in a period'], ['c-prem', 'its average']],
    story: [
      ['ix-fac', '<rect x="14" y="14" width="14" height="42" fill="currentColor"/><rect x="34" y="30" width="14" height="26" fill="currentColor"/><rect x="54" y="38" width="14" height="18" fill="currentColor"/><rect x="74" y="26" width="14" height="30" fill="var(--hero-accent)"/><rect x="94" y="26" width="14" height="30" fill="var(--hero-accent)"/>', 'Which index?', 'Market value or factor'],
      ['ix-veh', '<rect x="10" y="22" width="40" height="22" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M54 32 H78 M70 24 L80 32 L70 40" stroke="var(--hero-accent)" stroke-width="4" fill="none"/><rect x="84" y="22" width="26" height="22" rx="4" fill="currentColor"/>', 'With what?', 'Fund, futures, own portfolio'],
      ['ix-rep', '<g fill="currentColor"><circle cx="24" cy="16" r="5"/><circle cx="42" cy="16" r="5"/><circle cx="60" cy="16" r="5"/><circle cx="24" cy="34" r="5"/><circle cx="42" cy="34" r="5"/><circle cx="60" cy="34" r="5"/></g><g fill="var(--hero-accent)"><circle cx="90" cy="16" r="5"/><circle cx="102" cy="34" r="5"/></g><path d="M12 50 H108" stroke="currentColor" stroke-width="3"/>', 'Replication', 'All, sample, optimum'],
      ['ix-te', '<path d="M10 48 L40 34 L70 26 L108 10" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 52 L40 39 L70 32 L108 17" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Difference', 'Causes, control, income'],
    ],
    secs: [
      ['ix-theory', 'Theory', 'Theory: why follow, and what?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Index-based strategy</b><p>Aim: return of a chosen index with small difference.</p></div>
<div><b>Factor-based (smart beta)</b><p>Rules instead of opinion, but not market-value weights.</p></div>
<div><b>Reconstitution</b><p>Members of the index are exchanged.</p></div>
<div><b>Rebalancing</b><p>Weights return to the target.</p></div>
<div><b>Tracking error</b><p>Standard deviation of the difference in returns.</p></div>
<div><b>Cash drag</b><p>Return missed because of uninvested cash.</p></div>
<div><b>Stratified sampling</b><p>Selection from groups by characteristics.</p></div>
<div><b>Program trade</b><p>One order with a whole basket of shares.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1976 <b>John Bogle</b> collected 11 million dollars for the first index fund open to everybody, instead of the planned 150 million. The press called it “Bogle’s folly”. The money was not even enough to buy all 500 shares, so the fund had to begin with sampling. The basis was given by <b>William Sharpe</b>’s simple arithmetic: before costs, active managers together hold the market; after costs the average one must be below it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Three decisions follow each other: <b>which index</b> (this gives nearly all risk and return), <b>through what vehicle</b>, and <b>how exactly</b>. Costs grow with exactness; the art is to stop at the right point.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The index is investable.</b> If a third of its members can hardly be traded, following it is theory.</p>
<p><b>2. Rules are public and stable.</b> This is why it is cheap, and why others can trade ahead of it.</p>
<p><b>3. Past correlations continue.</b> Optimisation is built on them.</p>
<p><b>4. Factor premiums exist in the future, too.</b> If everybody follows them, they may disappear.</p>
</div>`],
      ['ix-fac', 'Which index?', 'Market value or factors?', T`
<viz weight>
<table class="t"><tr><th></th><th>Market value</th><th>Factor-based</th></tr>
<tr><td>Idea</td><td>the market itself</td><td>exposure to rewarded factors</td></tr>
<tr><td>Turnover, cost</td><td>smallest</td><td>higher, but below active</td></tr>
<tr><td>Risk</td><td>concentration in the largest and dearest</td><td>factor goes out of favour, crowding</td></tr>
<tr><td>Who decides?</td><td>the market</td><td>somebody chose the factor: an <b>active decision</b></td></tr>
<tr><td>Benchmark</td><td>its own index</td><td>often two: factor index and market</td></tr></table>
<viz fac>
<p><b>Five factors</b> of the best-known model: market, size, value, profitability, investment; momentum is often added. The return of a share is explained by its exposure to them.</p>`],
      ['ix-veh', 'With what?', 'Pooled funds, derivatives, own portfolio', T`
<deal etf>
<table class="t"><tr><th>Vehicle</th><th>For</th><th>Against</th></tr>
<tr><td>Mutual fund</td><td>simple, no trading cost for the investor, small amounts</td><td>once a day; others’ redemptions may cause tax</td></tr>
<tr><td>ETF</td><td>all day, tax-efficient (exchange in kind), can be sold short</td><td>commission, spread; some are illiquid</td></tr>
<tr><td>Futures, swaps</td><td>quick, cheap, little capital, leverage</td><td>rolling, position limits, margin; no contract on every index; basis risk</td></tr>
<tr><td>Separately managed</td><td>own rules, exclusions, taxes</td><td>data, systems, staff: only for large amounts</td></tr></table>
<p><b>Overlays:</b> completion (adjusts beta to that of the index), rebalancing (derivatives until the change of the index is traded), currency.</p>
<viz veh>`],
      ['ix-rep', 'Replication', 'Full replication, stratified sampling, optimisation', T`
<viz rep>
<viz meth>
<div class="compare">
<div class="card"><h4>Stratified sampling</h4><p>Cells must be mutually exclusive and cover the whole index. More criteria: smaller error, more shares. It assumes that shares in a cell behave alike.</p></div>
<div class="card"><h4>Optimisation</h4><p>Takes covariances into account, usually smaller error with the same number of shares. Built on the past; has to be repeated; the result may not be mean-variance efficient.</p></div>
</div>
<viz rec>`],
      ['ix-te', 'Difference', 'Tracking error, its control, sources of return', T`
<table class="t"><tr><th>Cause</th><th>What helps?</th></tr>
<tr><td>fee, commission, spread</td><td>fewer trades, crossing between own funds, futures</td></tr>
<tr><td>sampling</td><td>more shares, better model</td></tr>
<tr><td>cash (dividends, inflows)</td><td>equitise with futures</td></tr>
<tr><td>intraday trading: index uses closing prices</td><td>trade at the closing auction</td></tr>
<tr><td>taxes on dividends, currency times</td><td>suitable index variant, agreement on exchange rate time</td></tr></table>
<viz te>
<h3>Sources of return and risk</h3>
<ul>
<li><b>Attribution</b> is also useful here: it shows which share or cell caused the difference.</li>
<li><b>Securities lending:</b> income for shares lent to short sellers against collateral of more than 100%. Risks: the borrower does not return it, and the investment of cash collateral.</li>
<li><b>Voting:</b> an index fund cannot sell a badly run company, so voting is its only tool. This is a duty towards investors.</li>
</ul>
<div class="note">Average difference and tracking error are not the same. A fund that lags by exactly 0.02% every month has a tracking error of zero, though it is behind by 0.24% a year.</div>`],
      ['ix-prac', 'In practice', 'How is it done in practice? One day of an index fund', T`
<ol class="steps">
<li><b>Morning file</b><span class="who">index provider</span><p>Weights, corporate actions, changes: one member leaves on Friday.</p></li>
<li><b>Holdings</b><p>Fund against index: differences above 0.02 percentage points.</p></li>
<li><b>Cash</b><p>18 million arrived, 4 million dividends: 220 futures bought at once.</p></li>
<li><b>Basket</b><span class="who">trader</span><p>900 shares as a program trade, at closing prices.</p></li>
<li><b>Futures out</b><p>Sold in the same closing auction.</p></li>
<li><b>Lending</b><p>Two small companies are in demand: 4% a year; 80% goes to the fund.</p></li>
<li><b>Voting</b><p>Three meetings this week: analysis, decision, record.</p></li>
<li><b>Next morning</b><p>Difference from the index: +0.003%, explained to three decimals.</p></li>
</ol>`],
    ],
    deals: {
      etf: { w: 740, h: 180, aria: 'Creation of ETF shares in kind', nodes: { F: { x: 110, y: 75, label: 'ETF', sub: 'fund', kind: 'bank', w: 130 }, A: { x: 370, y: 75, label: 'Dealer', sub: 'authorised', kind: 'me', w: 130 }, M: { x: 630, y: 75, label: 'Exchange', sub: 'investors', kind: 'mkt', w: 130 } }, edges: [{ from: 'A', to: 'F', label: 'basket', color: 'c1', lane: 1 }, { from: 'F', to: 'A', label: 'ETF units', color: 'c3', lane: 1 }, { from: 'A', to: 'M', label: 'ETF units', color: 'c2', lane: 1 }, { from: 'M', to: 'A', label: 'cash', color: 'c4', lane: 1 }], caption: 'The fund exchanges shares for units, so it does not have to sell anything: no taxable gain. Arbitrage by dealers keeps the price near net asset value.' },
    },
    viz: { weight: vizWeight, fac: vizFac, veh: vizVeh, rep: vizRep, meth: vizMeth, rec: vizRec, te: vizTe },
    qa: [
      ['Is factor-based investing active or passive?', 'Its implementation is passive: rules, transparency, low cost. But the choice of factor, weights and timing is a decision that differs from the market, so in its result it is active. It is therefore worth measuring against two benchmarks: its own factor index and the market index.', ['rules', 'choice is a decision', 'two benchmarks']],
      ['Compare the three methods of replication.', 'Full replication holds everything: smallest error for liquid indexes, but expensive for small companies. Stratified sampling chooses from cells by characteristics: cheaper, simple, but does not see correlation. Optimisation minimises error with a risk model, but it is built on past data, and has to be repeated.', ['full: liquid', 'cells: simple', 'optimum: model']],
      ['Why does tracking error first fall and then rise with the number of shares?', 'At first each share reduces the error of sampling. Then smaller and less liquid ones follow, whose trading costs grow faster than their benefit. So the total error has a minimum before full replication if the index contains many illiquid companies.', ['sampling error falls', 'costs rise', 'minimum']],
      ['What can an index fund manager add to return?', 'Income from lending securities, good timing of trades around index changes, low costs, the use of futures for cash, and active voting that improves companies. None of them may endanger the main goal: small difference from the index.', ['lending', 'cheap trading', 'voting']],
      ['Why does front-running of index changes not appear in tracking error?', 'Because the index itself takes in the new share at the raised price, and suffers the later fall as well. The fund follows it exactly, so the difference is zero, yet the investor loses. It can be reduced by index rules (buffer zones, several steps) or by accepting a small tracking error.', ['index suffers, too', 'zero error, real loss', 'buffers, flexibility']],
    ],
    probs: [
      ['Calculate tracking error and average difference (4 points)', 'Quarterly differences (fund − index): −0.03, −0.01, −0.05, +0.01%. Average, tracking error (annual)?', [
        ['Average', T`$$-0.08/4 = -0.02\%$$`],
        ['Deviations', T`$$-0.01,\ 0.01,\ -0.03,\ 0.03$$`],
        ['Quarterly', T`$$\sqrt{\frac{0.0001+0.0001+0.0009+0.0009}{3}} = 0.0258\%$$`],
        ['Annual', T`$$0.0258\cdot\sqrt 4 = 0.052\%$$`]]],
      ['Cash drag (3 points)', 'A 900 million fund held 2% cash on average, interest 3.5%; the index rose by 14%. How much did it cost? How many futures of 150,000 would have covered it?', [
        ['Drag', T`$$0.02\cdot(14\% - 3.5\%) = 0.21\%$$`],
        ['Amount', T`$$0.0021\cdot 900 = 1.89\ \text{million}$$`],
        ['Futures', T`$$\frac{18\,000\,000}{150\,000} = 120$$`]]],
      ['Effective number of shares (3 points)', 'Weights: 40, 20, 20, 10, 10%. Concentration, effective number? What is it with equal weights?', [
        ['H', T`$$0.16+0.04+0.04+0.01+0.01 = 0.26$$`],
        ['Effective', T`$$1/0.26 = 3.8$$`],
        ['Equal', '5.']]],
      ['Recommend a method and justify (4 points)', 'A fund wants to follow an emerging small-company index of 1,900 members with 70 million. It has access to a risk model whose data are three years old.', [
        ['Method', 'Stratified sampling (country, sector, size).'],
        ['Why not full?', 'On average 37 thousand per share: costs and illiquidity would be too high.'],
        ['Why not optimisation?', 'Relations of emerging small companies change fast; the model is outdated.']]],
      ['Choose a vehicle (4 points)', 'Pension fund, 250 million, needs index exposure for six weeks, until the chosen manager starts. Which one and why? Name a risk.', [
        ['Tool', 'Index futures.'],
        ['Why?', 'Quick, cheap to enter and leave, cash remains available for margin and transfer.'],
        ['Risk', 'Margin calls, rolling if the start is late, basis risk.']]],
    ],
    vignette: '<p><b>Case.</b> Solveig Rautio is responsible for index strategies at Fjordline Asset Management. Fund A follows a national index of 50 large companies. Fund B follows a global index of 2,800 companies, of which 900 are thinly traded. Fund C follows a low-volatility index.</p><p>In the year fund A returned 9.88%, its index 10.00%. Average cash was 1%, interest on it 3%. Fee and costs: 0.10%. Lending brought 0.05%. Fund B is held by a young colleague by full replication; its tracking error is higher than that of a competitor holding 1,500 shares.</p><p>A client asks why fund C lagged behind the market by 7% last year: “it is a passive fund!” Another client, a taxable investor, hesitates between an ETF and a mutual fund on the same index. Rautio also considers voting: “we hold everything anyway, so there is no reason to spend on it.”</p>',
    mcq: [
      ['The most suitable method for fund A:', ['full replication', 'stratified sampling', 'optimisation'], 0, 'Fifty large, liquid shares can all be bought cheaply in their exact weights. This gives the smallest tracking error.'],
      ['Cash drag of fund A:', ['0.07%', '0.10%', '0.03%'], 0, '1% · (10 − 3).'],
      ['Cash, costs and lending together explain a difference of:', ['−0.12%', '−0.17%', '−0.22%'], 0, '−0.07 − 0.10 + 0.05: the whole difference.'],
      ['Higher tracking error of fund B is most probably caused by:', ['trading costs of illiquid shares', 'too few shares', 'lending income'], 0, 'Up to a certain number, more shares help. Beyond that, trading costs of illiquid ones exceed the gain in accuracy.'],
      ['Rautio should change fund B to:', ['a blend: large ones fully, small ones by sample', 'holding only the 50 largest', 'more frequent trading'], 0, 'Large companies determine most of the return and are cheap to trade; for the many small ones a sample with the same characteristics is enough.'],
      ['Fund C is:', ['risk-oriented factor strategy', 'return-oriented factor strategy', 'closet indexing'], 0, 'It aims at lower fluctuation, not primarily at a higher return.'],
      ['The best answer to fund C’s client:', ['following is passive, but choosing the index was an active decision', 'the manager traded badly', 'a passive fund can never lag'], 0, 'The fund faithfully follows its index. The choice of a low-volatility index instead of the market was an active decision, and in a strong year it lags.'],
      ['For the taxable client the ETF is attractive because:', ['units are exchanged in kind, so fewer taxable gains arise', 'it pays no dividend', 'it has no trading cost'], 0, 'When units are redeemed, the fund hands over shares instead of selling them. Remaining investors therefore owe hardly any tax.'],
      ['Rautio’s view on voting is:', ['mistaken: voting is a duty, and the only tool, as shares cannot be sold', 'right: index funds must not vote', 'right if clients do not ask'], 0, 'An index fund cannot sell a badly managed company as long as it remains in the index. Voting is its only means of influence.'],
      ['Which would reduce the cash drag of fund A?', ['buying index futures', 'lending more shares', 'more sampling'], 0, 'Cash of 1% is thereby exposed to the index as well, while it remains available for payments.'],
      ['A fund lagging by exactly 0.01% each month has a tracking error of:', ['zero', '0.12%', '0.01%'], 0, 'Tracking error is a standard deviation. A constant difference does not fluctuate; the lag appears in the tracking difference.'],
      ['Compared to stratified sampling, optimisation:', ['takes covariances into account', 'does not need historical data', 'never needs to be repeated'], 0, 'It minimises expected tracking error by using relationships among shares. It needs historical data and must be repeated as they change.'],
    ],
    sum: {
      formulas: [['tracking error', T`$\sqrt{\frac{\sum(d_t - \bar d)^2}{n-1}}$`, T`$d_t = R_{P,t} - R_{B,t}$`], ['concentration', T`$H = \sum w_i^2$`, ''], ['effective number', T`$1/H$`, ''], ['cash drag', T`$c\,(R_B - r)$`, 'c: cash weight'], ['inverse volatility', T`$w_i = \frac{1/\sigma_i}{\sum_j 1/\sigma_j}$`, ''], ['diversification ratio', T`$\frac{\sum w_i\sigma_i}{\sigma_P}$`, 'to be maximised']],
      mistakes: [['Factor funds are passive.', 'Their choice is an active decision.'], ['More shares always reduce the error.', 'Not when illiquid.'], ['Tracking error = lag.', 'Dispersion, not average.'], ['Index funds have nothing to do.', 'Cash, changes, lending, voting.']],
      terms: [['smart beta', 'rule-based strategy with other than market-value weights'], ['buffering', 'zone around the limit, within which membership does not change'], ['packeting', 'moving between indexes in parts'], ['completion overlay', 'derivatives that restore the index’s risk'], ['authorised participant', 'dealer who creates and redeems ETF units'], ['closing auction', 'trade at the official closing price']],
      goals: [['Factor-based versus market-value indexing', '<a href="#ix-fac">Part 1</a>, T1, P3'], ['Approaches: funds, derivatives, own portfolio', '<a href="#ix-veh">Part 2</a>, P5'], ['Full replication, sampling, optimisation', '<a href="#ix-rep">Part 3</a>, T2–T3, P4'], ['Tracking error, sources of return and risk', '<a href="#ix-te">Part 4</a>, T4–T5, P1–P2']],
      note: 'The same in 2026 and in 2027. Core background: <a href="#/cfa3pc/equity">Overview of Equity Portfolio Management</a>. Next: <a href="#/cfa3pm/active">Active Equity Investing: Strategies</a>.',
    },
    defs: { T: ['Tracking error', ''], R: ['Return', 'P: fund, B: index.'], d: ['Difference from the index', 'With a bar: average.'], n: ['Number of periods', ''], w: ['Weight', ''], H: ['Concentration', ''], c: ['Weight of cash', ''], r: ['Interest on cash', ''], s: ['Volatility', ''] },
    symbols: [['TE', 'T'], ['R_{P,t}', 'R'], ['R_{B,t}', 'R'], ['R_B', 'R'], [T`\bar d`, 'd'], ['d_t', 'd'], ['n', 'n'], ['w_i', 'w'], ['w_i^2', 'w'], ['H', 'H'], ['c', 'c'], ['r', 'r'], [T`\sigma_i`, 's'], [T`\sigma_j`, 's'], [T`\sigma_P`, 's']],
    terms: [['basis risk', 'Hedge and position move differently.'], ['net asset value', 'Value of assets per unit of the fund.'], ['Overlays', 'Derivative layer above physical assets.', 'overlay'], ['equitise', 'Make cash behave as shares by futures.'], ['mean-variance efficient', 'Smallest risk for the given expected return.'], ['collateral', 'Security for a loan.'], ['spread', 'Difference of bid and ask.']],
  });
})();
