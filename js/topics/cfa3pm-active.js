/* CFA Level III pathway · Portfolio Management · Active Equity Investing: Strategies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, rng, normal, mean, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2), hn = sp(n2);
  const corr = (x, y) => { const a = mean(x), b = mean(y); let s = 0, u = 0, v = 0; x.forEach((q, i) => { s += (q - a) * (y[i] - b); u += (q - a) ** 2; v += (y[i] - b) ** 2; }); return s / Math.sqrt(u * v); };
  const rank = x => { const o = [...x].sort((a, b) => a - b); return x.map(v => o.indexOf(v) + 1); };

  const vizFq = root => caseLab(root, 'Fundamental or quantitative?', 'What decides: judgment or a rule?', [
    ['Three analysts visit factories, and defend their ideas before the manager.', 0, ''],
    ['A model scores 4,000 shares every night; the optimiser sets the weights.', 1, ''],
    ['35 shares, weights by conviction.', 0, ''],
    ['600 small positions, each with a slightly better chance.', 1, ''],
    ['The greatest danger: the company was misjudged.', 0, '', 'Risk on the level of companies.'],
    ['The greatest danger: the factor does not work any more.', 1, '', 'Risk on the level of the portfolio.'],
    ['A filter for cheap shares, then detailed analysis and human decision.', 0, '', 'The filter is quantitative, but the decision is judgment.'],
  ], ['Fundamental', 'Quantitative']);

  const vizSub = root => caseLab(root, 'Which bottom-up style buys it?', '', [
    ['Price/book 0.6, losses, heavy debt; a possible bankruptcy is already in the price.', 0, ''],
    ['P/E 9, competitors 15, no visible reason.', 1, ''],
    ['Dividend yield 7%, growing slowly but surely.', 2, ''],
    ['P/E 18, expected growth 16%: PEG 1.1.', 3, ''],
    ['Everybody hates the sector after two bad years; the manager buys for this very reason.', 4, ''],
    ['A division will be separated and listed in autumn.', 5, ''],
    ['Good management, strong balance sheet, and price below intrinsic value.', 6, ''],
  ], ['Deep value', 'Relative value', 'Income', 'Growth at a reasonable price', 'Contrarian', 'Special situation', 'High-quality value']);

  function vizQuint(root) {
    const f = frame(root, 'Hedged portfolio: buy the best fifth, sell the worst', 'Shares are ranked by a factor, and put into five groups. Monthly returns.');
    const s = slider(f.ctr, { label: 'Strength of the factor', min: -0.01, max: 0.015, step: 0.001, value: 0.006, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Hump in the middle (non-linear)', min: 0, max: 0.015, step: 0.001, value: 0, format: p1 }, upd);
    function upd() {
      const R = [0, 1, 2, 3, 4].map(i => 0.007 + s.value * (2 - i) / 4 + h.value * [0, 0.6, 1, 0.6, 0][i]), ls = R[0] - R[4], b = R.indexOf(Math.max(...R));
      f.plot.innerHTML = bars(R.map((r, i) => ({ label: 'Group ' + (i + 1) + (i === 0 ? ' (best score)' : i === 4 ? ' (worst)' : ''), off: 20, w: Math.max(0.5, r * 2800), color: i === 0 ? C1 : i === 4 ? C2 : MUTED, text: p2(r) })));
      f.out.innerHTML = `<span>Factor return (1 − 5): <b>${h2(ls)}</b> a month</span><span>${b !== 0 && b !== 4 ? `<b>Group ${b + 1} was the best:</b> the hedged portfolio does not see it.` : ''}</span>`;
      explain(f.calc, [
        ['Long − short:', T`${P(R[0], 2)} - ${P(R[4], 2)} = ${P(ls, 2)}`],
        ['A manager who may not sell short only tilts towards group 1: group 1 against the average:', T`${P(R[0], 2)} - ${P(mean(R), 2)} = ${P(R[0] - mean(R), 2)}`],
        ['Limits: the middle is lost; the relation is not always linear; short selling is needed; the portfolio also contains other factors.', null],
      ]);
    }
    upd();
  }

  function vizIc(root) {
    const f = frame(root, 'Information coefficient: Pearson and rank', 'Ten shares: factor score at the start of the month and return after it. One share is an outlier.');
    const o = slider(f.ctr, { label: 'Return of the outlier', min: -0.1, max: 0.3, step: 0.01, value: 0.18, format: p0 }, upd);
    const X = [-1.6, -1.1, -0.8, -0.4, -0.1, 0.2, 0.5, 0.9, 1.2, 1.5], Y = [-0.021, -0.012, 0, -0.004, 0.006, 0.003, 0.012, 0.009, 0.022, 0.026];
    function upd() {
      const y = Y.map((v, i) => i === 1 ? o.value : v), p = corr(X, y), s = corr(rank(X), rank(y));
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [-2, 2], label: 'Factor score (standard deviations)', format: n1 }, y: { domain: [-0.12, 0.32], label: 'Return next month', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'points', data: X.map((x, i) => [x, y[i]]).filter((_, i) => i !== 1), color: C1, r: 6 }, { type: 'points', data: [[X[1], y[1]]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Pearson coefficient: <b>${n2(p)}</b></span><span>Rank (Spearman): <b>${n2(s)}</b></span>`;
      explain(f.calc, [
        ['Score: standardised distance from the average. For example earnings yield of 7%, average 5%, deviation 2.5%:', T`\frac{7 - 5}{2.5} = 0.8`],
        ['Pearson: correlation of scores and returns:', T`${F(p, 2)}`],
        ['Rank: correlation of the two orders. The outlier counts only as first or last:', T`${F(s, 2)}`],
        ['In reality a monthly value of 0.05 is already very strong; ten shares are much too few for a conclusion.', null],
      ]);
    }
    upd();
  }

  const vizBt = root => caseLab(root, 'What is wrong with the backtest?', '', [
    ['The model buys on 2 January using the profit for the year just ended.', 0, '', 'The report comes out only in March.'],
    ['Only companies existing today are in the database.', 1, '', 'Those that failed are missing.'],
    ['Of 800 ideas the best three are shown.', 2, ''],
    ['14% a year, turnover 900%, costs are not mentioned.', 3, ''],
    ['The strategy sells short tiny companies, whose shares nobody lends.', 4, ''],
    ['Everybody uses the same factor; in one week in August all want to get out.', 5, ''],
  ], ['Look-ahead bias', 'Survivorship bias', 'Data mining', 'Transaction costs', 'Not feasible', 'Crowding']);

  function vizActv(root) {
    const f = frame(root, 'Activist campaign: is it worth it?', 'Company worth 2 billion. The activist buys 6%, and wants a higher margin and the sale of an idle division.');
    const g = slider(f.ctr, { label: 'Rise in value if they win', min: 0, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of winning', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Fall if they lose', min: 0, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of the campaign, million', min: 0, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const s = 120, w = s * g.value - c.value, q = -s * l.value - c.value, e = p.value * w + (1 - p.value) * q, be = (s * l.value + c.value) / (s * (g.value + l.value) || 1);
      f.plot.innerHTML = table(['', 'Activist, million', 'Other shareholders, million'], [['Win', hn(w), hn(1880 * g.value)], ['Lose', hn(q), hn(-1880 * l.value)], ['Expected', hn(e), hn(1880 * (p.value * g.value - (1 - p.value) * l.value))]], [2]);
      f.out.innerHTML = `<span>Expected return on the stake: <b>${h1(e / s)}</b></span><span>Probability needed to break even: <b>${be > 1 ? 'impossible' : p0(be)}</b></span>`;
      explain(f.calc, [
        ['Stake:', T`0.06\cdot 2000 = 120\ \text{million}`],
        ['Expected gain:', T`${F(p.value, 2)}\cdot ${FP(w, 1)} + ${F(1 - p.value, 2)}\cdot ${FP(q, 1)} = ${F(e, 1)}`],
        ['94% of the benefit goes to others who paid nothing: therefore activists need large stakes, or leverage and derivatives.', null],
      ]);
    }
    upd();
  }

  function vizPairs(root) {
    const f = frame(root, 'Pairs trading: when the relation stretches', 'Logarithm of the ratio of two related prices, in standard deviations from its moving average (generated data).');
    const k = slider(f.ctr, { label: 'Signal threshold', min: 1, max: 3, step: 0.25, value: 2, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Strength of mean reversion', min: 0.02, max: 0.4, step: 0.02, value: 0.12, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'Data series', min: 1, max: 12, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const R = rng(q.value * 97 + 5), z = [0], sg = Math.sqrt(1 - (1 - r.value) ** 2) * 1.15; for (let i = 1; i <= 250; i++) z.push(z[i - 1] * (1 - r.value) + sg * normal(R));
      let pos = 0, en = 0, n = 0, g = 0; const ent = [], ex = []; z.forEach((v, i) => { if (!pos && Math.abs(v) > k.value) { pos = v > 0 ? -1 : 1; en = v; n++; ent.push([i, v]); } else if (pos && v * -pos <= 0) { g += pos * (v - en); pos = 0; ex.push([i, v]); } });
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 250], label: 'Trading day', format: n0 }, y: { domain: [-4.5, 4.5], label: 'Spread, deviations', format: n0 }, series: [{ type: 'hline', value: k.value, color: C2 }, { type: 'hline', value: -k.value, color: C2 }, { type: 'hline', value: 0, color: MUTED }, { type: 'line', data: z.map((v, i) => [i, v]), color: C1, width: 1.6 }, { type: 'points', data: ent, color: C3, r: 6 }, { type: 'points', data: ex, color: C4, r: 5 }] });
      f.out.innerHTML = `<span>Trades opened: <b>${n}</b></span><span>Gain of closed ones: <b>${hn(g)} deviations</b></span><span>${pos ? 'One is still open.' : ''}</span>`;
      explain(f.calc, [
        ['Spread:', T`z = \frac{\ln(P_A/P_B) - \text{average}}{\text{deviation}}`],
        ['Above the threshold (A is dear): sell A, buy B. Below: the opposite. Closing: when it returns to the average.', null],
        ['The danger: the relation did not stretch, but broke. Then it never returns, and the loss grows: a stop-loss is needed.', null],
      ]);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'Merger arbitrage', 'Cash offer. The target’s price is a little below the offer: what does the market expect?');
    const o = slider(f.ctr, { label: 'Offer', min: 50, max: 80, step: 0.5, value: 60, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Market price after the announcement', min: 40, max: 79, step: 0.25, value: 57, format: n2 }, upd);
    const l = slider(f.ctr, { label: 'Price if the deal fails', min: 20, max: 48, step: 0.5, value: 42, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Months until closing', min: 1, max: 18, step: 1, value: 6, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Own estimate of the probability', min: 0, max: 1, step: 0.01, value: 0.9, format: p0 }, upd);
    function upd() {
      const im = (p.value - l.value) / (o.value - l.value), g = o.value / p.value - 1, an = (1 + g) ** (12 / m.value) - 1, e = q.value * o.value + (1 - q.value) * l.value - p.value;
      f.plot.innerHTML = bars([{ label: 'Probability in the price', off: 0, w: Math.max(0, Math.min(1, im)) * 100, color: C1, text: p0(im) }, { label: 'Own estimate', off: 0, w: q.value * 100, color: C3, text: p0(q.value) }]);
      f.out.innerHTML = `<span>If it closes: <b>${h1(g)}</b>, annualised <b>${h1(an)}</b></span><span>If it fails: <b>${h1(l.value / p.value - 1)}</b></span><span>Expected gain per share: <b>${hn(e)}</b></span><span><b>${e > 0 ? 'Buy the target' : 'Do not buy'}</b></span>`;
      explain(f.calc, [
        ['Probability implied by the price (interest neglected):', T`\frac{${F(p.value, 2)} - ${F(l.value, 1)}}{${F(o.value, 1)} - ${F(l.value, 1)}} = ${P(im, 0)}`],
        ['Expected gain with our estimate:', T`${F(q.value, 2)}\cdot ${F(o.value, 1)} + ${F(1 - q.value, 2)}\cdot ${F(l.value, 1)} - ${F(p.value, 2)} = ${F(e, 2)}`],
        ['If the offer is in shares, the shares of the buyer are sold short at the same time, in the exchange ratio.', null],
      ]);
    }
    upd();
  }

  function vizTrap(root) {
    const f = frame(root, 'Growth trap: what growth is in the price?', 'Price falls although profit grows. Earnings per share now 2.00; P/E adjusts after a year.');
    const g = slider(f.ctr, { label: 'Growth expected by the market', min: 0.05, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Realised growth', min: -0.1, max: 0.4, step: 0.01, value: 0.17, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'PEG accepted by the market', min: 0.8, max: 2.5, step: 0.1, value: 1.4, format: n1 }, upd);
    function upd() {
      const pe = k.value * g.value * 100, p0v = 2 * pe, pe1 = Math.max(6, k.value * a.value * 100), p1v = 2 * (1 + a.value) * pe1, r = p1v / p0v - 1;
      f.plot.innerHTML = table(['', 'Now', 'A year later'], [['Earnings per share', '2.00', n2(2 * (1 + a.value))], ['P/E', n1(pe), n1(pe1)], ['Price', n1(p0v), n1(p1v)]], [2]);
      f.out.innerHTML = `<span>Return: <b>${h1(r)}</b></span><span>${r < 0 && a.value > 0 ? '<b>Growth trap:</b> the company grew, the investor lost.' : ''}</span>`;
      explain(f.calc, [
        ['P/E now = PEG · growth:', T`${F(k.value, 1)}\cdot ${F(g.value * 100, 0)} = ${F(pe, 1)}`],
        ['A year later the market expects only what it has just seen (at least 6):', T`${F(pe1, 1)}`],
        ['Return:', T`\frac{${F(2 * (1 + a.value), 2)}\cdot ${F(pe1, 1)}}{2.00\cdot ${F(pe, 1)}} - 1 = ${P(r, 1)}`],
        ['The value trap is its pair: a low P/E that is justified, since profit will fall further.', null],
      ]);
    }
    upd();
  }

  function vizBox(root) {
    const f = frame(root, 'Style box: where does the fund belong?', 'Five holdings. Value score and growth score between 0 and 100; net score = growth − value.');
    const w = slider(f.ctr, { label: 'Weight of the two large growth companies', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Share of small companies among the rest', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const L = [['Nimbus', 0, 12, 91, w.value / 2], ['Vectra', 0, 25, 84, w.value / 2], ['Old Harbour', 0, 88, 20, (1 - w.value) * (1 - m.value) * 0.6], ['Steadman', 1, 70, 38, (1 - w.value) * (1 - m.value) * 0.4], ['Lichen', 2, 76, 30, (1 - w.value) * m.value]], net = L.reduce((a, x) => a + x[4] * (x[3] - x[2]), 0), sz = L.reduce((a, x) => a + x[4] * x[1], 0), col = net < -20 ? 0 : net > 20 ? 2 : 1, row = sz < 0.5 ? 0 : sz < 1.3 ? 1 : 2;
      f.plot.innerHTML = table(['', 'Value', 'Blend', 'Growth'], ['Large', 'Mid', 'Small'].map((s, i) => [s, ...[0, 1, 2].map(j => i === row && j === col ? '<b style="color:var(--series-3)">● fund</b>' : '·')])) + table(['Holding', 'Value', 'Growth', 'Net', 'Weight'], L.map(x => [x[0], n0(x[2]), n0(x[3]), sp(n0)(x[3] - x[2]), p0(x[4])]));
      f.out.innerHTML = `<span>Net score of the fund: <b>${sp(n0)(net)}</b></span><span><b>${['Large', 'Mid', 'Small'][row]} ${['value', 'blend', 'growth'][col]}</b></span>`;
      explain(f.calc, [
        ['Net score = sum of weight · (growth − value):', T`\begin{aligned}&${L.slice(0, 3).map(x => T`${F(x[4], 2)}\cdot ${FP(x[3] - x[2], 0)}`).join(' + ')}\\ &+ ${L.slice(3).map(x => T`${F(x[4], 2)}\cdot ${FP(x[3] - x[2], 0)}`).join(' + ')} = ${F(net, 0)}\end{aligned}`],
        ['Below −20 value, above 20 growth, between them blend (our limits).', null],
        ['Two extreme opposites also give “blend”: the box shows the average, not the content.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3pm/active', level: 'III',
    kicker: 'CFA Level III pathway · Portfolio Management',
    title: 'Active Equity Investing: Strategies',
    lead: 'Two managers beat the market. One sat in the canteen of a factory, the other has never seen a factory, only four thousand rows of a table. This chapter sorts active strategies: where their return comes from, how they work, and where they usually fail.',
    tex: T`IC = \mathrm{corr}(\htmlClass{c-beta}{\text{score}_t},\ \htmlClass{c-prem}{R_{t+1}})`,
    legend: [['c-beta', 'what we thought'], ['c-prem', 'what happened after it']],
    story: [
      ['ac-app', '<circle cx="34" cy="28" r="16" fill="none" stroke="currentColor" stroke-width="4"/><path d="M46 40 L58 54" stroke="currentColor" stroke-width="5"/><g fill="var(--hero-accent)"><rect x="70" y="14" width="10" height="10"/><rect x="84" y="14" width="10" height="10"/><rect x="98" y="14" width="10" height="10"/><rect x="70" y="28" width="10" height="10"/><rect x="84" y="28" width="10" height="10"/><rect x="98" y="28" width="10" height="10"/></g>', 'Approaches', 'Fundamental, quantitative'],
      ['ac-fac', '<rect x="14" y="12" width="14" height="44" fill="var(--hero-accent)"/><rect x="34" y="20" width="14" height="36" fill="currentColor"/><rect x="54" y="28" width="14" height="28" fill="currentColor"/><rect x="74" y="34" width="14" height="22" fill="currentColor"/><rect x="94" y="42" width="14" height="14" fill="currentColor"/>', 'Factors', 'Ranking, coefficient, backtest'],
      ['ac-spec', '<path d="M12 40 C30 10 40 60 60 32 C80 4 90 54 108 26" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 14 H108 M12 50 H108" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 4"/>', 'Special strategies', 'Activist, pairs, mergers'],
      ['ac-style', '<g fill="none" stroke="currentColor" stroke-width="3"><rect x="34" y="8" width="16" height="16"/><rect x="52" y="8" width="16" height="16"/><rect x="70" y="8" width="16" height="16"/><rect x="34" y="26" width="16" height="16"/><rect x="52" y="26" width="16" height="16"/><rect x="70" y="26" width="16" height="16"/><rect x="34" y="44" width="16" height="16"/><rect x="52" y="44" width="16" height="16"/><rect x="70" y="44" width="16" height="16"/></g><rect x="70" y="8" width="16" height="16" fill="var(--hero-accent)"/>', 'Process and style', 'Traps, style box'],
    ],
    secs: [
      ['ac-theory', 'Theory', 'Theory: where does active return come from?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Fundamental</b><p>Judgment about the value of single companies.</p></div>
<div><b>Quantitative</b><p>Rules and models applied to many companies.</p></div>
<div><b>Bottom-up</b><p>From companies to the portfolio.</p></div>
<div><b>Top-down</b><p>From the economy and sectors to companies.</p></div>
<div><b>Factor</b><p>Characteristic connected with return.</p></div>
<div><b>Information coefficient</b><p>Correlation of forecast and later return.</p></div>
<div><b>Backtest</b><p>Trying the strategy on past data.</p></div>
<div><b>Style analysis</b><p>Is the manager really what they say?</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Benjamin Graham</b> taught in the 1930s to buy below intrinsic value, with a margin of safety; his most famous pupil is Warren Buffett. In the 1980s a team at Morgan Stanley led by <b>Nunzio Tartaglia</b>, with physicists and computer scientists, began to trade in pairs of shares. In August 2007 many quantitative funds with similar positions tried to reduce them at the same time: in three days losses came that according to the models should not happen in ten thousand years. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Every active strategy needs three things: a <b>source</b> of mispricing, a <b>reason</b> why others have not used it up, and a <b>trigger</b> that will correct the price. If one is missing, the position is only an opinion.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Prices sometimes differ from value.</b> But not always when we think so.</p>
<p><b>2. They return.</b> The question is when, and whether we can wait.</p>
<p><b>3. The past teaches something.</b> Quantitative strategies die if relations change.</p>
<p><b>4. Trading does not eat up the advantage.</b> Costs are part of the strategy.</p>
</div>`],
      ['ac-app', 'Approaches', 'Fundamental and quantitative, bottom-up and top-down', T`
<table class="t"><tr><th></th><th>Fundamental</th><th>Quantitative</th></tr>
<tr><td>Decision</td><td>judgment, experience</td><td>model, rule</td></tr>
<tr><td>Object</td><td>company: few shares, deeply</td><td>factor: many shares, shallowly</td></tr>
<tr><td>Data</td><td>reports, management, sector</td><td>large databases of the past</td></tr>
<tr><td>Weights</td><td>by conviction, within limits</td><td>by an optimiser</td></tr>
<tr><td>Rebalancing</td><td>continuously monitored, when needed</td><td>at fixed times, e.g. monthly</td></tr>
<tr><td>Main risk</td><td>misjudged company</td><td>factor does not work</td></tr></table>
<viz fq>
<viz sub>
<p><b>Top-down</b> managers decide on countries, sectors, volatility and themes, mostly with ETFs and derivatives. Themes can be structural (cloud services, clean energy) or short (outcome of a referendum). The two directions can also be combined: weights from above, companies from below.</p>`],
      ['ac-fac', 'Factors', 'Factor-based strategies and the quantitative process', T`
<viz quint>
<p>A <b>factor-mimicking portfolio</b> has an exposure of exactly one to the chosen factor and zero to others: theoretical, since it needs hundreds of long and short positions. A long-only manager <b>tilts</b> the index towards the factor.</p>
<table class="t"><tr><th>Factor</th><th>Example of a measure</th></tr>
<tr><td>Value</td><td>book value, earnings, cash flow over price</td></tr>
<tr><td>Momentum</td><td>return of the past year without the last month</td></tr>
<tr><td>Growth</td><td>growth of earnings, revision of estimates</td></tr>
<tr><td>Quality</td><td>profitability, small accruals, low debt</td></tr>
<tr><td>Unstructured data</td><td>satellite images, sentiment of news, supplier relations</td></tr></table>
<viz ic>
<viz bt>
<p><b>Factor timing:</b> factors also depend on the economy: value and small companies react differently to a surprise in interest rates than quality. The connection may be delayed, so it should be measured with later months, too.</p>`],
      ['ac-spec', 'Special strategies', 'Activist, statistical arbitrage, event-driven', T`
<viz actv>
<table class="t"><tr><th>Activist’s tools</th><th>Company’s defence</th></tr>
<tr><td>open letter, negotiation, proposal for the meeting</td><td>poison pill: others may buy cheaply, the activist’s stake is diluted</td></tr>
<tr><td>seats on the board, change of managers</td><td>staggered board: only a part is elected each year</td></tr>
<tr><td>dividend, buyback, sale of a division, proxy contest</td><td>multiple voting rights, friendly large shareholder</td></tr></table>
<p><b>Typical target:</b> slower growth than the market, falling price, weak corporate governance. On average the price rises at the announcement, and operations improve somewhat, while debt grows.</p>
<viz pairs>
<p><b>Market microstructure:</b> imbalance of the order book for milliseconds; for this quick systems are needed.</p>
<viz arb>
<deal merge>`],
      ['ac-style', 'Process and style', 'The fundamental process, traps, style analysis', T`
<ol>
<li>Define the thesis: where is the opportunity, and why does it exist?</li>
<li>Filter the universe.</li>
<li>Understand industry, competition, reports.</li>
<li>Forecast, and value with several methods.</li>
<li>Build the portfolio with the wanted risk.</li>
<li>Rebalance; rules for selling: target price, stop-loss, thesis failed.</li>
</ol>
<viz trap>
<table class="t"><tr><th>Bias</th><th>How does it hurt here?</th></tr>
<tr><td>confirmation</td><td>only looks for data supporting the purchase</td></tr>
<tr><td>loss aversion</td><td>does not sell the losing one</td></tr>
<tr><td>overconfidence, illusion of control</td><td>too few, too large positions</td></tr>
<tr><td>availability</td><td>buys what is in the news</td></tr></table>
<viz box>
<div class="compare">
<div class="card"><h4>Holdings-based</h4><p>From the present holdings: exact, can be explained position by position, shows change. Needs data; definitions differ.</p></div>
<div class="card"><h4>Returns-based</h4><p>Regression on style indexes: quick, also for derivatives and secret holdings. Shows the average of the past; needs a long series.</p></div>
</div>
<p>A manager’s own description is the third source. If it differs from the two calculations, that is the first question for the next meeting.</p>`],
      ['ac-prac', 'In practice', 'How is it done in practice? A new factor from idea to money', T`
<ol class="steps">
<li><b>Idea</b><span class="who">researcher</span><p>Companies whose suppliers are paid later and later will have problems.</p></li>
<li><b>Why does it exist?</b><p>The note is on page 80 of reports; few people read it.</p></li>
<li><b>Data</b><p>Twenty years, with companies that disappeared, and with the date of publication.</p></li>
<li><b>First test</b><p>Rank coefficient 0.031 a month; falls to 0.021 after sector adjustment.</p></li>
<li><b>Untouched period</b><p>The last five years: 0.018. Weaker, but alive.</p></li>
<li><b>Is it new?</b><p>Correlation with quality 0.35: gives additional information.</p></li>
<li><b>Costs</b><p>Monthly turnover 18%: updated only quarterly.</p></li>
<li><b>Small weight, live</b><p>5% of the model; reviewed after a year.</p></li>
</ol>`],
    ],
    deals: {
      merge: { w: 740, h: 180, aria: 'Merger arbitrage with an offer in shares', nodes: { T: { x: 110, y: 75, label: 'Target', sub: 'bought', kind: 'mkt', w: 130 }, A: { x: 370, y: 75, label: 'Arbitrageur', sub: 'bets on closing', kind: 'me', w: 150 }, B: { x: 630, y: 75, label: 'Bidder', sub: 'sold short', kind: 'mkt', w: 130 } }, edges: [{ from: 'A', to: 'T', label: 'buys at 57', color: 'c1' }, { from: 'A', to: 'B', label: 'sells short', color: 'c2' }], caption: 'At closing the target’s shares are exchanged for the bidder’s, and with these the short position is closed. Market risk is mostly gone, deal risk remains.' },
    },
    viz: { fq: vizFq, sub: vizSub, quint: vizQuint, ic: vizIc, bt: vizBt, actv: vizActv, pairs: vizPairs, arb: vizArb, trap: vizTrap, box: vizBox },
    qa: [
      ['Compare the risks of fundamental and quantitative strategies.', 'A fundamental manager holds few, large positions, so errors in judging a company hurt; human biases also belong here. A quantitative manager spreads over hundreds of positions; the risk is that the factor stops working, the backtest was misleading, or many hold the same positions and sell at once.', ['company risk, biases', 'model risk, crowding', 'number of positions']],
      ['What are the weaknesses of the hedged portfolio approach to factors?', 'It uses only the extreme groups, so the information of the middle is lost. It assumes a linear relation and that shorting is possible. Portfolios built on several, correlated factors are less diversified than they appear. The result also contains exposures to other factors, so it is not a pure factor return.', ['middle is lost', 'linearity, shorting', 'not pure']],
      ['Why is the rank information coefficient often preferred?', 'Because a few extreme returns can turn the Pearson coefficient round. The rank version only looks at the order of scores and returns, so an outlier counts as one place. It describes better what a manager needs: whether better-scored shares performed better on the whole.', ['outliers', 'order', 'what the manager needs']],
      ['What makes a company a target of activists, and how may it defend itself?', 'Weaker growth and share price than peers, poor governance, much cash or an idle division. The activist buys a stake, writes letters, demands board seats, and starts a proxy contest if needed. The company can defend itself with a poison pill or a staggered board, or best of all by better performance.', ['weak performance, governance', 'steps of the campaign', 'defences']],
      ['How do a value trap and a growth trap arise?', 'In a value trap the low multiple is justified: the business is shrinking, so the price falls further. In a growth trap the price already contains excellent growth; if it is only good, the multiple falls, and the investor loses though the company grows. Both are avoided by asking what is in the price and what will trigger revaluation.', ['cheap for a reason', 'growth already priced', 'trigger']],
    ],
    probs: [
      ['Calculate a factor score and factor return (4 points)', 'Earnings yields: average 5.5%, deviation 1.8%. Company K: 9.1%. Monthly returns of the five groups (best to worst): 1.3, 0.9, 0.8, 0.6, 0.4%. Score of K, return of the hedged portfolio, advantage of the long-only tilt to group 1?', [
        ['Score', T`$$\frac{9.1 - 5.5}{1.8} = 2.0$$`],
        ['Hedged', T`$$1.3 - 0.4 = 0.9\%$$`],
        ['Long only', T`$$1.3 - 0.8 = 0.5\%$$ (average of groups: 0.8)`]]],
      ['Merger arbitrage (5 points)', 'Offer: 0.5 share of the bidder (price 84) for one target share (price 39.5). If it fails, the target falls to 31. Four months. Which trade, gain if closed, implied probability?', [
        ['Trade', 'Buy one target share, sell half a bidder share short.'],
        ['Gain', T`$$42 - 39.5 = 2.5;\quad 2.5/39.5 = 6.3\%$$`],
        ['Probability', T`$$\frac{39.5 - 31}{42 - 31} = 77\%$$ (bidder’s price unchanged)`]]],
      ['Identify the strategy and justify (6 points)', '(a) Company with much cash, shrinking growth, weak board. (b) Two banks in the same country: their price ratio is 2.4 deviations from the average, without news. (c) Bond of a company trading at 35% because of expected restructuring.', [
        ['(a)', 'Activist: payout of cash, changes on the board.'],
        ['(b)', 'Pairs trading: sell the dear, buy the cheap one, waiting for return.'],
        ['(c)', 'Distressed debt investing: value from restructuring or liquidation.']]],
      ['Growth trap (4 points)', 'EPS 3.00, P/E 36, expected growth 24%. Realised growth 16%, P/E falls to 24. Return? At what P/E would the return be zero?', [
        ['Price now', T`$$108$$`],
        ['After a year', T`$$3.48\cdot 24 = 83.5;\quad -22.7\%$$`],
        ['Break-even', T`$$108/3.48 = 31.0$$`]]],
      ['Evaluate a backtest (4 points)', 'Pearson coefficient −0.01, rank coefficient +0.06, monthly, 25 years, 2,000 shares; the database contains only today’s index members. What do you conclude?', [
        ['Coefficients', 'Outliers distort Pearson; the rank value is strong.'],
        ['Database', 'Survivorship bias: companies that failed or fell out are missing, so the result may be overstated.'],
        ['Next step', 'Repeat with historical membership, then on an untouched period, after costs.']]],
    ],
    vignette: '<p><b>Case.</b> Zephyrine Adcock allocates money among three equity managers for a foundation.</p><p><b>Tarn</b> holds 40 companies, chosen by its analysts; it calls itself a “value” manager. Its holdings have a value score of 38 and a growth score of 74 on average. The returns-based analysis for five years shows 70% value and 30% growth. <b>Quillon</b> scores 3,500 companies monthly. In its presentation the rank information coefficient is 0.045, in the untouched period 0.004. Turnover is 400%. The accounting data are used from 31 December. <b>Marlowe</b> buys stakes of 5 to 9% in companies, and writes open letters to them.</p><p>Marlowe’s newest target has a staggered board. Quillon also proposes a pairs trade: two airlines’ log price ratio is 2.6 deviations above its average, because one of them has lost its licence for the most profitable route.</p>',
    mcq: [
      ['Tarn’s approach is:', ['fundamental, bottom-up', 'quantitative, bottom-up', 'fundamental, top-down'], 0, 'Analysts choose individual companies by judgement. Quillon’s scoring of thousands of companies would be the quantitative way.'],
      ['On the basis of present holdings Tarn is a:', ['growth manager', 'value manager', 'blend manager'], 0, 'Net score +36.'],
      ['The difference of the two style analyses most probably shows that:', ['style has changed recently', 'holdings-based analysis is wrong', 'Tarn uses derivatives'], 0, 'The regression shows the average of five years.'],
      ['Quillon’s most serious sign of data mining:', ['the coefficient nearly disappears in the untouched period', 'monthly scoring', 'the large number of companies'], 0, '0.045 in the period used for searching against 0.004 in untouched data: what was found was mainly noise.'],
      ['Using accounting data from 31 December is a:', ['look-ahead bias', 'survivorship bias', 'confirmation bias'], 0, 'Annual accounts are published only months after the balance sheet date. The simulation uses knowledge nobody had then.'],
      ['A turnover of 400% makes it necessary first of all to:', ['calculate results after trading costs', 'use fewer factors', 'hold fewer shares'], 0, 'The portfolio is replaced four times a year. Even small costs per trade may consume the entire gain.'],
      ['Marlowe is:', ['an activist investor', 'a statistical arbitrageur', 'a thematic investor'], 0, 'It buys significant stakes and publicly urges companies to change.'],
      ['Because of the staggered board Marlowe:', ['cannot replace the majority of the board at once', 'must not vote', 'gets diluted'], 0, 'Only part of the board is elected each year, so a majority takes at least two annual meetings.'],
      ['The most effective tool if negotiations fail:', ['proxy contest', 'selling short', 'complaint to the auditor'], 0, 'Shareholders are asked to vote for the activist’s own candidates. The threat alone often leads to a settlement.'],
      ['The proposed pairs trade is:', ['wrong: the relation has broken for a fundamental reason', 'right: the threshold of 2 is exceeded', 'right, but in the opposite direction'], 0, 'A pairs trade assumes that the relationship will return. The loss of the most profitable route has permanently changed the value of one airline.'],
      ['A share with P/E 30 and expected growth of 20% has a PEG of:', ['1.5', '0.67', '6.0'], 0, 'P/E divided by growth in percent: 30/20 = 1.5.'],
      ['The largest risk common to managers like Quillon:', ['crowding', 'insider trading', 'dilution'], 0, 'Many funds use similar signals and hold the same shares. If one of them has to sell, all are hit, as in August 2007.'],
    ],
    sum: {
      formulas: [['factor score', T`$z = \frac{x - \bar x}{s}$`, ''], ['factor return', T`$R_1 - R_5$`, 'best − worst group'], ['PEG', T`$\frac{P/E}{g}$`, 'g in %'], ['implied probability', T`$\frac{P - L}{O - L}$`, 'merger'], ['spread of a pair', T`$\ln\frac{P_A}{P_B}$`, 'signal: ±2 deviations'], ['net style score', T`$G - V$`, 'negative: value']],
      mistakes: [['Low P/E = cheap.', 'Perhaps a value trap.'], ['Good backtest = good strategy.', 'Look for the four biases first.'], ['A stretched pair always returns.', 'Not if something has changed.'], ['Blend means average companies.', 'Can be a mixture of extremes.']],
      terms: [['GARP', 'growth at a reasonable price'], ['proxy contest', 'fight for shareholders’ votes'], ['poison pill', 'right of others to buy cheaply, diluting the raider'], ['factor-mimicking portfolio', 'exposure of one to one factor, zero to others'], ['catalyst', 'event that corrects the price'], ['crowding', 'too many managers with the same positions']],
      goals: [['Fundamental and quantitative; bottom-up, top-down', '<a href="#ac-app">Part 1</a>, T1'], ['Factor-based strategies, quantitative process', '<a href="#ac-fac">Part 2</a>, T2–T3, P1, P5'], ['Activist, statistical arbitrage, event-driven', '<a href="#ac-spec">Part 3</a>, T4, P2–P3'], ['Fundamental process, pitfalls, style classification', '<a href="#ac-style">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pm/index">Index-Based Equity Strategies</a>. Next: <a href="#/cfa3pm/construct">Active Equity Investing: Portfolio Construction</a>.',
    },
    defs: { I: ['Information coefficient', 'Monthly 0.05 is already strong.'], R: ['Return', '1: best, 5: worst group.'], z: ['Factor score or spread', 'In standard deviations.'], x: ['Value of the factor', ''], s: ['Standard deviation', ''], P: ['Price', ''], g: ['Expected growth, %', ''], O: ['Offer', ''], L: ['Price if the deal fails', ''], G: ['Growth score', ''], V: ['Value score', ''] },
    symbols: [['IC', 'I'], ['R_{t+1}', 'R'], ['R_1', 'R'], ['R_5', 'R'], ['z', 'z'], ['x', 'x'], [T`\bar x`, 'x'], ['s', 's'], ['P', 'P'], ['P_A', 'P'], ['P_B', 'P'], ['g', 'g'], ['O', 'O'], ['L', 'L'], ['G', 'G'], ['V', 'V']],
    terms: [['intrinsic value', 'Value justified by the business.'], ['margin of safety', 'Difference between value and price.'], ['accruals', 'Profit without cash.'], ['stop-loss', 'Sale at a given loss.'], ['order book', 'List of waiting orders.'], ['optimiser', 'Program that finds the best weights.'], ['long-only', 'Without short selling.']],
  });
})();
