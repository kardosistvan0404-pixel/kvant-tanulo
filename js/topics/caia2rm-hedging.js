/* CAIA Level II · Risk and Risk Management · Hedging, Rebalancing and Monitoring
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const pr = (x, d = 2) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizBeta(root) {
    const f = frame(root, 'Changing beta without selling anything', 'Portfolio with illiquid funds; index futures with a beta of one.');
    const P0 = slider(f.ctr, { label: 'Portfolio (million)', min: 50, max: 1000, step: 25, value: 400, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Present beta', min: 0, max: 1.5, step: 0.05, value: 0.85, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Target beta', min: -0.2, max: 1.5, step: 0.05, value: 0.5, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Value of one contract (thousand)', min: 20, max: 300, step: 10, value: 100, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Market move', min: -0.4, max: 0.4, step: 0.05, value: -0.2, format: h0 }, upd);
    function upd() {
      const N = (t.value - b.value) * P0.value, a = P0.value * b.value * m.value, h = N * m.value, z = 50, k = 48 / Math.max(1, Math.abs(a), Math.abs(h));
      f.plot.innerHTML = bars([['Portfolio alone', a, C1], ['Futures', h, C4], ['Together', a + h, C3]].map(([l, v, q]) => ({ label: l, off: v < 0 ? z + v * k : z, w: Math.abs(v) * k, color: q, text: s1(v) })));
      f.out.innerHTML = `<span>Futures: <b>${N === 0 ? 'none' : (N > 0 ? 'buy ' : 'sell ') + n0(Math.abs(N)) + ' million'}</b> = ${n0(Math.abs(N) * 1000 / c.value)} contracts</span>`;
      explain(f.calc, [
        ['Futures needed:', T`F = (${F(t.value, 2)} - ${F(b.value, 2)})\cdot ${P0.value} = ${F(N, 0)}`],
        ['Result:', T`${pr(a, 1)} + ${pr(h, 1)} = ${F(a + h, 1)}\ \text{million}`],
        ['The funds keep working and producing alpha, only the market risk is altered. Cash for margin must be held, as in a rising market the short futures lose every day.', null],
      ]);
    }
    upd();
  }

  function vizPort(root) {
    const f = frame(root, 'Portable alpha', 'Portfolio of 300 million with index A as benchmark. Part goes into a fund that has alpha but exposure to index B.');
    const x = slider(f.ctr, { label: 'Amount in the alpha fund (million)', min: 0, max: 100, step: 5, value: 45, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Alpha of the fund', min: -0.03, max: 0.06, step: 0.005, value: 0.03, format: h1 }, upd);
    const b = slider(f.ctr, { label: 'Beta of the fund to B', min: 0, max: 1.5, step: 0.1, value: 0.6, format: n1 }, upd);
    const A = slider(f.ctr, { label: 'Return of index A', min: -0.3, max: 0.3, step: 0.02, value: 0.08, format: h0 }, upd);
    const B = slider(f.ctr, { label: 'Return of index B', min: -0.3, max: 0.3, step: 0.02, value: -0.1, format: h0 }, upd);
    function upd() {
      const c = (300 - x.value) * A.value, d = x.value * (b.value * B.value + a.value), g = x.value * A.value, h = -x.value * b.value * B.value, tot = c + d + g + h, bm = 300 * A.value;
      f.plot.innerHTML = table(['Item', 'Position (million)', 'Result'], [['Index A', n0(300 - x.value), s2(c)], ['Alpha fund', n0(x.value), s2(d)], ['Futures on A', s0(x.value), s2(g)], ['Futures on B', s1(-x.value * b.value), s2(h)], ['Total', '', s2(tot)], ['Benchmark: 300 in index A', '', s2(bm)]], [4]);
      f.out.innerHTML = `<span>Above the benchmark: <b>${s2(tot - bm)} million</b> = ${h2((tot - bm) / 300)}</span><span>Without futures it would be: <b>${s2(c + d - bm)}</b></span>`;
      explain(f.calc, [
        ['What remains is the alpha:', T`${x.value}\cdot ${P(a.value, 1)} = ${F(x.value * a.value, 2)}`],
        ['Market B has been hedged away and market A bought back: whatever the indices do, the excess is always the same. (Interest and costs are neglected; if beta was wrongly estimated, part of market B remains.)', null],
      ]);
    }
    upd();
  }

  function vizTree(root) {
    const f = frame(root, 'Delta hedge in a two-period tree', 'Share 80, moves ±8 each period with equal probability; zero interest. Call with strike 84.');
    const q = slider(f.ctr, { label: 'Price paid for the call', min: 0, max: 6, step: 0.25, value: 2, format: n2 }, upd);
    let k = 0; const N = ['up, up', 'up, down', 'down, up', 'down, down']; N.forEach((n, i) => button(f, n, () => { k = i; upd(); }));
    function upd() {
      const c = s => Math.max(s - 84, 0), cu = (c(96) + c(80)) / 2, cd = 0, c0 = (cu + cd) / 2, d0 = (cu - cd) / 16, du = (c(96) - c(80)) / 16, up = k < 2, s1_ = up ? 88 : 72, s2_ = [96, 80, 80, 64][k], d1 = up ? du : 0, g1 = -d0 * (s1_ - 80), g2 = -d1 * (s2_ - s1_), o = c(s2_) - q.value, tot = o + g1 + g2;
      f.plot.innerHTML = table(['Time', 'Share', 'Value of the call', 'Delta', 'Shares sold short', 'Gain on the short position'], [['0', '80', n2(c0), n2(d0), n2(d0), ''], ['1', n0(s1_), n2(up ? cu : cd), n2(d1), n2(d1), s2(g1)], ['2', n0(s2_), n2(c(s2_)), '', '', s2(g2)]]);
      f.out.innerHTML = `<span>Path: <b>${N[k]}</b></span><span>Total: <b>${s2(tot)}</b> (on every path the same)</span>`;
      explain(f.calc, [
        ['Fair price:', T`\tfrac14\cdot(96 - 84) = ${F(c0, 2)}`],
        ['Delta at the start and after a rise:', T`\frac{${F(cu, 0)} - 0}{88 - 72} = ${F(d0, 3)};\qquad \frac{12 - 0}{96 - 80} = ${F(du, 2)}`],
        ['Result on this path:', T`${F(c(s2_), 0)} - ${F(q.value, 2)} + ${pr(g1)} + ${pr(g2)} = ${F(tot, 2)}`],
        ['The hedged position does not care about the direction. It earns exactly as much as we paid too little: ' + n2(c0) + ' − ' + n2(q.value) + '.', null],
      ]);
    }
    upd();
  }

  function vizGam(root) {
    const f = frame(root, 'How often should we rehedge?', 'Long options, delta-neutral. Yearly gain from movement minus time decay, for different hedging intervals (stylised).');
    const v = slider(f.ctr, { label: 'Daily volatility realised', min: 0.004, max: 0.025, step: 0.001, value: 0.012, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Daily volatility implied in the price', min: 0.004, max: 0.025, step: 0.001, value: 0.012, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Autocorrelation of daily returns', min: -0.4, max: 0.4, step: 0.05, value: 0.2, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Rehedge every … days', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const VR = k => { let s = 1; for (let j = 1; j < k; j++) s += 2 * (1 - j / k) * a.value ** j; return s; }, g = k => 0.5 * 600 * 252 * (v.value ** 2 * VR(k) - i.value ** 2), D = Array.from({ length: 20 }, (_, j) => [j + 1, g(j + 1)]), lo = Math.min(0, ...D.map(d => d[1])), hi = Math.max(0, ...D.map(d => d[1]));
      draw(f.plot, { height: 190, x: { domain: [1, 20], label: 'Days between hedges', format: n0 }, y: { domain: [lo * 1.15 - 0.5, hi * 1.15 + 0.5], label: 'Expected yearly gain', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: [[h.value, g(h.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Expected gain: <b>${s1(g(h.value))}</b></span><span>${Math.abs(a.value) < 1e-9 ? 'Random walk: frequency does not matter on average' : a.value > 0 ? 'Trend: hedge rarely' : 'Mean reversion: hedge often'}</span>`;
      explain(f.calc, [
        [`Variance ratio over ${h.value} days:`, T`VR = ${F(VR(h.value), 2)}`],
        ['Gain:', T`\tfrac12\cdot 600\cdot 252\cdot\left(${F(v.value, 3)}^2\cdot ${F(VR(h.value), 2)} - ${F(i.value, 3)}^2\right) = ${F(g(h.value), 1)}`],
        ['The hedged option is a bet on volatility; the hedging frequency adds a second bet: on whether movements continue or return. The risk (spread of results) is also larger with rare hedging.', null],
      ]);
    }
    upd();
  }

  function vizReb(root) {
    const f = frame(root, 'Does rebalancing earn money?', 'One share of 100, ±10% in two periods. Rebalancing: after the first period back to exactly 100.');
    const q = slider(f.ctr, { label: 'Probability that the movement continues', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const p = [q.value / 2, 1 - q.value, q.value / 2], H = [21, -1, -19], R = [20, 0, -20], e = X => X.reduce((s, x, i) => s + x * p[i], 0), sd = X => Math.sqrt(X.reduce((s, x, i) => s + p[i] * (x - e(X)) ** 2, 0));
      f.plot.innerHTML = table(['Path', 'Probability', 'Buy and hold', 'Rebalanced'], [['up, up', p1(p[0]), '+21', '+20'], ['up, down or down, up', p1(p[1]), '−1', '0'], ['down, down', p1(p[2]), '−19', '−20'], ['Expected', '', s2(e(H)), s2(e(R))], ['Standard deviation', '', n1(sd(H)), n1(sd(R))]], [3]);
      f.out.innerHTML = `<span>Rebalancing on average: <b>${s2(e(R) - e(H))}</b></span><span>${Math.abs(q.value - 0.5) < 1e-9 ? 'Random walk: no difference on average' : q.value > 0.5 ? 'Trend: rebalancing costs' : 'Mean reversion: rebalancing earns'}</span>`;
      explain(f.calc, [
        ['Buy and hold:', T`${F(p[0], 3)}\cdot 21 - ${F(p[1], 2)}\cdot 1 - ${F(p[2], 3)}\cdot 19 = ${F(e(H), 2)}`],
        ['In a random walk rebalancing yields no extra expected value; what it changes is the distribution. Its “bonus” is therefore a hidden bet on mean reversion.', null],
      ]);
    }
    upd();
  }

  function vizGeo(root) {
    const f = frame(root, 'Average and typical result', 'Yearly return with the same arithmetic mean but different volatility; 20 years, starting at 100.');
    const m = slider(f.ctr, { label: 'Arithmetic mean', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Volatility after diversification', min: 0, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const g = v => m.value - v * v / 2, X = linspace(0, 20, 40), hi = Math.max(110, 100 * Math.exp(20 * Math.log(1 + m.value))) * 1.05;
      draw(f.plot, { height: 200, x: { domain: [0, 20], label: 'Year', format: n0 }, y: { domain: [0, hi], label: 'Value', format: n0 }, legend: [{ label: 'expected value (both)', color: MUTED }, { label: 'median, volatile', color: C2 }, { label: 'median, diversified', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, 100 * (1 + m.value) ** t]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(t => [t, 100 * (1 + g(s.value)) ** t]), color: C2, width: 3 }, { type: 'line', data: X.map(t => [t, 100 * (1 + g(r.value)) ** t]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>“Diversification return”: <b>${h2(g(r.value) - g(s.value))}</b> a year</span>`;
      explain(f.calc, [
        ['Geometric mean before and after:', T`${P(m.value, 1)} - \frac{${F(s.value, 2)}^2}{2} = ${P(g(s.value), 2)};\qquad ${P(m.value, 1)} - \frac{${F(r.value, 2)}^2}{2} = ${P(g(r.value), 2)}`],
        ['Less volatility raises the typical result, not the expected one: that stays at the arithmetic mean. The gain of the median is paid for by giving up the few extremely good paths.', null],
      ]);
    }
    upd();
  }

  const vizMon = root => caseLab(root, 'What can a limited partner do?', 'Choose the mildest instrument that suits the situation.', [
    ['The fund has found only half as many deals as planned; four years have passed.', 0, '', 'Negotiate a smaller fund or lower fee: the money lies idle.'],
    ['Partners are in open dispute, no decisions are taken, 75% of investors agree.', 1, '', 'Termination without cause, if the agreement allows it.'],
    ['Results are mediocre, communication poor, a new fund is being raised.', 2, '', 'No re-up: the signal the manager fears most.'],
    ['We need cash, the fund is good.', 3, '', 'Sale of the stake on the secondary market.'],
    ['The manager for Nordic companies buys a hotel in Brazil.', 0, '', 'First a talk about style drift through the advisory committee.'],
    ['A call falls due, and we no longer trust the fund.', 3, '', 'Default would cost the entire stake; selling is better.'],
  ], ['Renegotiate', 'Terminate the manager', 'No follow-on commitment', 'Sell the stake']);

  KT.chapter({
    id: 'caia2rm/hedging', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management',
    title: 'Hedging, Rebalancing and Monitoring',
    lead: 'What happens after we have bought? The market risk can be adjusted without selling a single fund. An option can be hedged so that its direction does not matter. Rebalancing is praised by many for a bonus which often does not exist. And funds that cannot be sold have to be watched closely.',
    tex: T`\beta_{new} = \htmlClass{c-beta}{\beta_{port}} + \htmlClass{c-prem}{\frac{F}{P}\,\beta_{fut}}`,
    legend: [['c-beta', 'what we have'], ['c-prem', 'adjustment with futures']],
    story: [
      ['hg-ab', '<rect x="12" y="20" width="40" height="36" fill="currentColor"/><rect x="68" y="34" width="40" height="22" fill="var(--hero-accent)"/><path d="M60 8 V56" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/>', 'Alpha and beta risk', 'Managed separately'],
      ['hg-opt', '<path d="M10 50 H56 L108 10" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><path d="M10 48 Q56 46 108 14" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Options and delta', 'Hedging a tree'],
      ['hg-reb', '<path d="M22 32 A28 22 0 0 1 90 18 M98 32 A28 22 0 0 1 30 46" fill="none" stroke="currentColor" stroke-width="5"/><path d="M80 8 L94 18 L80 28 Z M40 36 L26 46 L40 56 Z" fill="var(--hero-accent)"/>', 'Diversification return', 'Bonus or illusion?'],
      ['hg-mon', '<path d="M12 32 Q60 -8 108 32 Q60 72 12 32 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="32" r="11" fill="var(--hero-accent)"/>', 'Governance', 'Monitoring of funds'],
    ],
    secs: [
      ['hg-theory', 'Theory', 'Theory: after the purchase', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Hedging</b><p>Taking an offsetting position to remove a risk.</p></div>
<div><b>Portable alpha</b><p>Combining the alpha of one strategy with the market exposure of another.</p></div>
<div><b>Delta</b><p>Change of the option’s price for a change of 1 in the underlying.</p></div>
<div><b>Gamma</b><p>Change of delta.</p></div>
<div><b>Delta-neutral</b><p>Total delta is zero: small movements have no effect.</p></div>
<div><b>Rebalancing</b><p>Trading back to target weights.</p></div>
<div><b>Mean reversion, trend</b><p>Movements tend to return, or to continue.</p></div>
<div><b>Diversification return</b><p>Increase of the geometric mean owing to lower volatility.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Claude Shannon, father of information theory, described in a lecture in the 1960s how one can apparently earn money on a share that goes nowhere: keep half in the share, half in cash, and restore the ratio every day. Asked whether he used it himself, he said: no, the commissions would eat it up. “Shannon’s demon” works only if the share really keeps returning, and this is exactly the assumption one overlooks. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: every rule for trading is a bet</h3>
<p>If prices are a fair random walk, no rule for buying and selling creates expected value: neither rebalancing nor frequent hedging. They change the <i>distribution</i> of results. If a rule brings a gain on average, then the price has a pattern (trend or reversion), and the rule is a bet on its continuation.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Beta is known and stable.</b> A hedge based on a wrong beta leaves market risk in place, or creates it.</p>
<p><b>2. Trading is free.</b> Costs grow with the frequency of hedging and rebalancing.</p>
<p><b>3. Prices move in small steps.</b> With jumps a delta hedge comes too late.</p>
<p><b>4. We get information.</b> With private funds only as much as was contracted for.</p>
</div>`],
      ['hg-ab', 'Alpha and beta', 'Separating alpha and beta', T`
<p>Alpha is sought where it is most likely found, beta where it is cheapest. The market risk of the total is then set with futures or swaps. This is particularly useful if the portfolio contains funds that cannot be sold quickly.</p>
<div class="fcard"><span class="flabel">Futures needed for a target beta</span>$$F = \frac{\beta_{new} - \beta_{port}}{\beta_{fut}}\,P$$</div>
<viz beta>
<deal port>
<viz port>`],
      ['hg-opt', 'Options', 'Options: delta and gamma', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Put–call parity</span>$$S + p - c = K e^{-rT}$$</div>
<div class="fcard"><span class="flabel">Deltas</span>$$\small \Delta_c = N(d_1),\quad \Delta_p = N(d_1) - 1$$</div></div>
<table class="t"><tr><th></th><th>Share</th><th>Long call</th><th>Long put</th><th>Share + put − call</th></tr>
<tr><td>Delta</td><td>1</td><td>Δ</td><td>Δ − 1</td><td>0</td></tr>
<tr><td>Gamma</td><td>0</td><td>Γ</td><td>Γ</td><td>0</td></tr>
<tr><td>Vega</td><td>0</td><td>ν</td><td>ν</td><td>0</td></tr></table>
<p>For someone who hedges delta, call and put are therefore <b>the same</b>: both are long gamma and vega, and only differ in the number of shares used for the hedge. For someone who does not hedge, they are opposites.</p>
<viz tree>
<h3>Three observations</h3>
<ol><li>Delta hedging is not a bet on the direction of the price.</li>
<li>If the share is priced fairly, the share trades themselves have an expected gain of zero.</li>
<li>The hedged option is a bet on <b>volatility</b>: whether the share moves more than the option’s price implies.</li></ol>
<viz gam>
<p>Rehedging has the greatest effect near the strike and shortly before expiry, where gamma is large.</p>`],
      ['hg-reb', 'Rebalancing', 'Rebalancing and diversification return', T`
<viz reb>
<viz geo>
<div class="fcard"><span class="flabel">Geometric and arithmetic mean</span>$$R_C \approx \bar R - \frac{\sigma^2}{2}$$</div>
<table class="t"><tr><th>Statement</th><th>True?</th></tr>
<tr><td>Rebalancing raises the expected value.</td><td>only with mean reversion; with a trend it lowers it</td></tr>
<tr><td>Rebalancing raises the geometric mean.</td><td>often, by keeping volatility low</td></tr>
<tr><td>Diversification return is a risk-free bonus.</td><td>no: the expected value is unchanged, extreme gains are lost</td></tr>
<tr><td>Rebalancing always diversifies.</td><td>towards equal weights yes, but away from market weights</td></tr></table>
<p><b>With commodities</b> the effect is said to be the largest: high volatility, low correlation between sectors, and signs of mean reversion (high prices increase supply). <b>Warning:</b> continuous rebalancing puts money again and again into a component that may be on its way to zero, and prevents great winners from growing.</p>
<p>Calendars, bands and costs: <a href="#/caia2rm/rebalance">Rebalancing Strategies</a>.</p>`],
      ['hg-mon', 'Governance', 'Monitoring private funds', T`
<p>In the case of listed assets monitoring means mainly watching prices. In a fund that cannot be left for ten years it means tracking the <i>people</i>.</p>
<table class="t"><tr><th>Six activities</th><th>Example</th></tr>
<tr><td>Strategy planned and realised</td><td>stake sizes, countries, sectors</td></tr>
<tr><td>Financial data, valuations, exits</td><td>quarterly reports, reasons for revaluations</td></tr>
<tr><td>Market trends</td><td>credit terms, prices paid</td></tr>
<tr><td>Risk of investments and the portfolio</td><td>concentration across several funds</td></tr>
<tr><td>Performance against the benchmark</td><td>vintage year, PME</td></tr>
<tr><td>Legal and tax compliance</td><td>limits in the agreement, side letters</td></tr></table>
<p><b>When does monitoring pay?</b> If we can sell; if we can influence the management; if what we learn matters for other investments. If none is true, it is just an expensive hobby.</p>
<viz mon>
<p><b>Additional benefits:</b> better decision on the next fund (endowments that knew their managers well chose better among re-ups), knowledge of the market and co-investors, more precise cash flow forecasts. <b>Limits:</b> managers fear competitors, and that investors learn to invest directly.</p>`],
      ['hg-prac', 'In practice', 'How is it done in practice? An insurer before a stormy autumn', T`
<ol class="steps">
<li><b>Situation</b><span class="who">CIO</span><p>900 million, beta 0.62; half in funds with quarterly notice. The committee wants 0.40.</p></li>
<li><b>Calculation</b><span class="who">portfolio manager</span><p>−0.22 · 900 = −198 million in futures.</p></li>
<li><b>Which index?</b><p>60% world, 40% Europe, since the regression shows both.</p></li>
<li><b>Cash</b><p>Margin 13 million; a market rise of 15% would cost 30 million more. Reserve: 50.</p></li>
<li><b>After two months</b><p>Market −9%: funds report −3.1% (smoothed), futures +17.8 million. “A brilliant quarter”, says the press release.</p></li>
<li><b>Honest remark</b><span class="who">risk manager</span><p>The funds’ losses will arrive later. Do not count the gain twice.</p></li>
<li><b>Rebalancing</b><p>Gains from futures go into shares according to the range, not by feeling.</p></li>
<li><b>Monitoring</b><p>One fund has raised its largest stake to 19%: letter to the advisory committee.</p></li>
</ol>`],
    ],
    deals: {
      port: { w: 740, h: 270, aria: 'Portable alpha with two futures', nodes: { I: { x: 370, y: 130, label: 'Investor', sub: 'benchmark: index A', kind: 'me', w: 150 }, A: { x: 100, y: 65, label: 'Index A fund', sub: '255 million', kind: 'mkt', w: 140 }, H: { x: 640, y: 65, label: 'Alpha fund', sub: '45 million, beta to B', kind: 'bank', w: 150 }, FA: { x: 100, y: 200, label: 'Futures on A', sub: 'long 45', kind: 'mkt', w: 140 }, FB: { x: 640, y: 200, label: 'Futures on B', sub: 'short 27', kind: 'mkt', w: 140 } }, edges: [{ from: 'I', to: 'A', label: 'buys', color: 'c1' }, { from: 'I', to: 'H', label: 'buys', color: 'c3' }, { from: 'I', to: 'FA', label: 'restores beta', color: 'c4' }, { from: 'I', to: 'FB', label: 'removes beta', color: 'c2' }], caption: 'The two futures exchange the unwanted market B for the wanted market A. What remains of the fund is its alpha.' },
    },
    viz: { beta: vizBeta, port: vizPort, tree: vizTree, gam: vizGam, reb: vizReb, geo: vizGeo, mon: vizMon },
    qa: [
      ['What is portable alpha, and what is needed for it?', 'The alpha of a strategy is combined with the market exposure of the investor’s benchmark. The strategy’s own market risk is hedged with futures, and the desired one is acquired with futures. Needed: real alpha, a stable and known beta, liquid derivatives and cash for margins.', ['alpha + wanted beta', 'futures', 'known beta, liquidity']],
      ['Why do option traders say that calls and puts are the same?', 'By put–call parity a call minus a put equals a forward on the share, which has no gamma or vega. With the same strike and expiry both options thus have equal gamma and vega and differ only in delta, by exactly one. Whoever neutralises delta with shares holds the same position in both cases: a position in volatility.', ['parity', 'equal gamma, vega', 'delta differs by one']],
      ['How does the frequency of rehedging affect a delta-neutral position with long options?', 'In a random walk it does not affect the expected result, only its dispersion and the costs. If movements continue, rare hedging lets the gains grow; if prices return, frequent hedging secures gains before they vanish. The choice of frequency is a bet on autocorrelation.', ['random walk: neutral', 'trend: rare', 'reversion: often']],
      ['Does rebalancing enhance return?', 'It raises expected value only if prices revert to the mean, reduces it if they trend, and leaves it unchanged in a random walk. It may increase the geometric mean because volatility is lower: the typical result improves, the expected one does not. Rebalancing is justified above all by keeping risk at the target.', ['three cases', 'geometric vs expected', 'risk control']],
      ['Which means do limited partners have if they are dissatisfied with a fund?', 'Within governance: renegotiating fees or fund size, advisory committee, termination without cause with the required majority. Outside: no commitment to the next fund, sale on the secondary market, and as a last resort non-payment, which usually leads to loss of the stake. The threat to reputation is often the strongest instrument.', ['renegotiation, termination', 'no re-up, sale', 'default as last resort']],
    ],
    probs: [
      ['Beta (3 points)', 'Portfolio of 650 million, beta 0.7. Target 0.45, and later 1.0. Positions in index futures (beta 1)? Number of contracts at 125,000 each?', [
        ['0.45', T`$$-0.25\cdot 650 = -162.5\ \text{million} = 1{,}300\ \text{contracts short}$$`],
        ['1.0', T`$$+0.30\cdot 650 = 195\ \text{million} = 1{,}560\ \text{contracts long}$$`]]],
      ['Portable alpha (4 points)', '200 million, benchmark A. 30 million go into a fund with alpha of 2.5% and beta of 0.8 to B; the rest is in index A. Positions in futures? Result if A = −6%, B = +12%?', [
        ['Futures', T`$$A: +30;\quad B: -24\ \text{million}$$`],
        ['Fund', T`$$30\,(0.8\cdot 12\% + 2.5\%) = 3.63$$`],
        ['Rest', T`$$170\cdot(-6\%) = -10.2;\ 30\cdot(-6\%) = -1.8;\ -24\cdot 12\% = -2.88$$`],
        ['Total', T`$$-11.25 = -12 + 0.75$$`]]],
      ['Delta hedge (4 points)', 'Share 60, ±6 in each of two periods, zero interest. Call with strike 63. Fair price, deltas, gain at a purchase price of 1.80 on the path up, down?', [
        ['Price', T`$$\tfrac14\cdot 9 = 2.25$$`],
        ['Deltas', T`$$\frac{4.5}{12} = 0.375;\quad \frac{9}{12} = 0.75$$`],
        ['Path', T`$$-0.375\cdot 6 + 0.75\cdot 6 = +2.25;\quad \text{option } 0 - 1.80$$`],
        ['Gain', T`$$0.45 = 2.25 - 1.80$$`]]],
      ['Geometric mean (3 points)', 'A: +25% or −15%; B: +8% or +2%, each with probability of one half. Expected value and median-type result (one good, one bad year) of 100 after two years?', [
        ['Means', T`$$\text{both } 5\%:\ 100\cdot 1.05^2 = 110.25$$`],
        ['A', T`$$1.25\cdot 0.85 = 1.0625$$`],
        ['B', T`$$1.08\cdot 1.02 = 1.1016$$`],
        ['Meaning', 'Same expected value, but the typical result is better for B.']]],
      ['Evaluate (3 points)', '“Our commodity basket earns a rebalancing bonus of 3% a year without risk.” Evaluate.', [
        ['Source', 'Part is the difference between geometric and arithmetic mean: it does not raise expected value.'],
        ['Rest', 'Bet on mean reversion; it turned into a loss in trending years.'],
        ['Costs', 'Rolling and trading reduce it; risk is present: buying more and more of what is falling.']]],
    ],
    vignette: '<p><b>Case.</b> The Orlan Reinsurance portfolio (800 million) has an equity beta of 0.75; 45% is in funds with notice periods of up to two years. CIO Priya Vandermeer wants to lower beta to 0.45 within a day. Later she would like to invest 60 million in a fund of Asian small companies (alpha 2%, beta of 0.9 to an Asian index), while the benchmark remains the world index.</p><p>Analyst Joss Eberhardt bought delta-neutral options and hedges every hour, although the share has had strong trends. A colleague maintains that rebalancing “always yields extra return”.</p>',
    mcq: [
      ['Futures needed for the target beta:', ['short 240 million', 'long 240 million', 'short 360 million', 'short 600 million'], 0, '−0.30 · 800.'],
      ['The advantage of the solution with futures:', ['illiquid funds need not be sold', 'no cash is necessary', 'alpha increases', 'beta can no longer change'], 0, 'Selling futures lowers beta within minutes. Selling funds would take up to two years; margin nevertheless has to be paid.'],
      ['For the Asian fund, futures on the Asian index:', ['short 54 million', 'long 54 million', 'short 60 million', 'long 60 million'], 0, '60 · 0.9.'],
      ['Futures on the world index:', ['long 60 million', 'short 60 million', 'long 54 million', 'none'], 0, 'The Asian market is hedged with 54 million sold futures. 60 million of world futures restore the benchmark, so only the alpha is added.'],
      ['After this the expected advantage of the total over its benchmark is:', ['0.15%', '2.00%', '0.90%', '0.27%'], 0, '60 · 2% / 800.'],
      ['If the true beta of the Asian fund is 1.2 and the Asian index falls by 20%, there is an additional loss of:', ['3.6 million', '14.4 million', '10.8 million', '0'], 0, '60 · 0.3 · 20%.'],
      ['With strong trends Eberhardt should rather:', ['hedge less frequently', 'hedge every minute', 'sell the options short', 'not hold any shares for hedging'], 0, 'With every adjustment one sells after a rise or buys after a fall. In a trend waiting pays, since the position is allowed to run.'],
      ['A delta-neutral long option position gains when:', ['realised volatility exceeds what was paid for', 'the share rises slowly', 'nothing happens', 'interest rates are zero'], 0, 'Gamma gains arise from actual movement, time value costs the expected one. Slow rise or standstill only costs money.'],
      ['The colleague’s statement is true only if:', ['prices revert to the mean', 'prices trend', 'prices follow a random walk', 'correlations are one'], 0, 'It sells what has risen. If the price returns, this is a gain; if it continues to rise, one has sold too early.'],
      ['Delta of a put if N(d₁) = 0.62:', ['−0.38', '0.62', '−0.62', '0.38'], 0, '0.62 − 1.'],
      ['Which condition does NOT make monitoring more worthwhile?', ['the investment can neither be sold nor influenced', 'the stake can be sold', 'we sit on the advisory committee', 'a follow-on fund is coming'], 0, 'If nothing can be done, knowledge is of little use. In the other cases, information leads to a decision.'],
      ['The signal managers fear most from a reputable investor:', ['no commitment to the next fund', 'a question about the report', 'a site visit', 'a request for data'], 0, 'A manager lives from new funds. If a respected investor leaves, others ask why.'],
    ],
    sum: {
      formulas: [['futures for a target beta', T`$(\beta_{new}-\beta_{port})P/\beta_{fut}$`, ''], ['put–call parity', '$S+p-c=Ke^{-rT}$', ''], ['delta of a put', '$N(d_1)-1$', ''], ['hedge ratio in a tree', T`$(c_u-c_d)/(S_u-S_d)$`, ''], ['geometric mean', T`$\bar R-\sigma^2/2$`, 'approximation']],
      mistakes: [['Delta-neutral = riskless.', 'Gamma, vega, jumps remain.'], ['Rebalancing bonus is free.', 'Bet on reversion.'], ['Higher geometric mean = higher expected value.', 'No.'], ['Hedge gains and smoothed fund values can be added.', 'The losses arrive later.']],
      terms: [['re-up', 'commitment to the manager’s next fund'], ['advisory committee', 'body of selected investors of a fund'], ['straddle', 'call and put with the same strike'], ['variance ratio', 'variance over k days / k times the daily one'], ['style drift', 'departure from the declared strategy'], ['blind pool', 'fund whose investments are not yet known']],
      goals: [['Alpha and beta risk', '<a href="#hg-ab">Part 1</a>, T1, P1–P2'], ['Options and delta', '<a href="#hg-opt">Part 2</a>, T2–T3, P3'], ['Diversification return', '<a href="#hg-reb">Part 3</a>, T4, P4–P5'], ['Governance', '<a href="#hg-mon">Part 4</a>, T5']],
      note: 'Previous: <a href="#/caia2rm/liquidity">Liquidity and Funding Risks</a>. Next: <a href="#/caia2rm/systems">Risk Measurement and Systems</a>.',
    },
    defs: { bn: ['Target beta', ''], bp: ['Beta of the portfolio', ''], bf: ['Beta of the futures', 'mostly one'], F: ['Futures position', 'in money'], P: ['Value of the portfolio', ''], S: ['Share price', ''], p: ['Price of the put', ''], c: ['Price of the call', ''], K: ['Strike price', ''], r: ['Interest rate', ''], T: ['Time to expiry', ''], dc: ['Delta of the call', ''], dp: ['Delta of the put', ''], N: ['Cumulative normal distribution', ''], d1: ['Argument in the Black–Scholes formula', ''], RC: ['Geometric mean return', ''], Rb: ['Arithmetic mean return', ''], s2: ['Variance', ''] },
    symbols: [[T`\beta_{new}`, 'bn'], [T`\beta_{port}`, 'bp'], [T`\beta_{fut}`, 'bf'], ['F', 'F'], ['P', 'P'], ['S', 'S'], ['p', 'p'], ['c', 'c'], ['K', 'K'], ['r', 'r'], ['T', 'T'], [T`\Delta_c`, 'dc'], [T`\Delta_p`, 'dp'], ['N', 'N'], ['d_1', 'd1'], ['R_C', 'RC'], [T`\bar R`, 'Rb'], [T`\sigma^2`, 's2']],
    terms: [['re-ups', 'Commitments to a manager’s next fund.'], ['advisory committee', 'Representatives of investors who advise a fund and decide on conflicts of interest.'], ['side letters', 'Separate agreements of single investors with the fund.'], ['notice', 'Time between the request to redeem and payment.'], ['vega', 'Sensitivity of an option to volatility.'], ['margins', 'Deposits for derivatives.'], ['secondary market', 'Market for existing fund stakes.']],
  });
})();
