/* CAIA Level II · Methods for Alternatives · Directional Strategies and Methods (chapter 22)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function path(seed, trend, noise, ac, n = 60) { const R = rng(seed), o = [100]; let e = 0; for (let i = 0; i < n; i++) { e = ac * e + Math.sqrt(1 - ac * ac) * noise * normal(R); o.push(Math.max(5, o[i] + trend + e)); } return o; }

  function vizSnr(root) {
    const f = frame(root, 'Signal or noise?', 'Price path over the look-back period; signal-to-noise ratio = net move / sum of all moves.');
    const t = slider(f.ctr, { label: 'Trend per day (points)', min: -1, max: 1, step: 0.05, value: 0.3, format: s2 }, upd);
    const v = slider(f.ctr, { label: 'Noise per day (points)', min: 0.05, max: 3, step: 0.05, value: 0.8, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Look-back period (days)', min: 5, max: 60, step: 5, value: 40, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Path number', min: 1, max: 30, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const p = path(s.value, t.value, v.value, 0), a = p.slice(60 - n.value), net = Math.abs(a[a.length - 1] - a[0]), sum = a.slice(1).reduce((q, x, i) => q + Math.abs(x - a[i]), 0), snr = net / sum;
      draw(f.plot, { height: 190, x: { domain: [0, 60], label: 'Day', format: n0 }, y: { domain: [Math.min(...p) - 2, Math.max(...p) + 2], label: 'Price', format: n0 }, series: [{ type: 'line', data: p.map((y, i) => [i, y]), color: C1, width: 2.4 }, { type: 'line', data: [[60 - n.value, a[0]], [60, a[a.length - 1]]], color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Signal-to-noise ratio: <b>${n2(snr)}</b></span><span>${snr > 0.4 ? 'Clear trend' : snr > 0.2 ? 'Weak trend' : 'Mostly noise'}</span>`;
      explain(f.calc, [
        ['Ratio:', T`\frac{|P_t - P_{t-n}|}{\sum |P_{t-k} - P_{t-k-1}|} = \frac{${F(net, 1)}}{${F(sum, 1)}} = ${F(snr, 2)}`],
        ['1 means that each day went in the same direction; 0 that the price is back where it started. The direction does not matter, as trend followers can go short. The average over many markets is the market divergence index.', null],
      ]);
    }
    upd();
  }

  function vizMom(root) {
    const f = frame(root, 'Two kinds of momentum', 'Returns of six assets in the past twelve months; set two of them.');
    const a = slider(f.ctr, { label: 'Shares Europe', min: -0.3, max: 0.4, step: 0.01, value: 0.06, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Crude oil', min: -0.3, max: 0.4, step: 0.01, value: -0.12, format: h0 }, upd);
    const m = slider(f.ctr, { label: 'General market move (added to all)', min: -0.3, max: 0.3, step: 0.01, value: 0, format: h0 }, upd);
    function upd() {
      const D = [['Shares US', 0.14], ['Shares Europe', a.value], ['Bonds', 0.02], ['Gold', 0.09], ['Crude oil', b.value], ['Copper', -0.04]].map(([l, r]) => [l, r + m.value]), so = D.map(d => d[1]).sort((x, y) => y - x), cut = (so[2] + so[3]) / 2;
      f.plot.innerHTML = table(['Asset', 'Return', 'Time series (own past)', 'Cross-section (against the others)'], D.map(([l, r]) => [l, h0(r), r > 0 ? 'long' : r < 0 ? 'short' : '–', r > cut ? 'long' : r < cut ? 'short' : '–']), D.map(([l, r], i) => ((r > 0) !== (r > cut) ? i : -1)).filter(i => i >= 0));
      const L = D.filter(d => d[1] > 0).length, S = D.filter(d => d[1] < 0).length;
      f.out.innerHTML = `<span>Net position of time-series momentum: <b>${s1(L - S).replace('.0', '')}</b> of 6</span><span>Cross-section: <b>0</b>, always balanced</span>`;
      explain(f.calc, [
        ['Median of the six:', T`${P(cut, 1)}`],
        ['Highlighted: the two rules contradict each other. Time-series momentum can be long everywhere or short everywhere: a directional strategy. Cross-sectional momentum buys relative winners even if they have fallen: closer to relative value.', null],
      ]);
    }
    upd();
  }

  function vizRule(root) {
    const f = frame(root, 'When does following a trend pay?', 'Rule: long after a rise over the look-back period, short after a fall. Average of 120 simulated markets with 250 days.');
    const ac = slider(f.ctr, { label: 'Autocorrelation of daily returns', min: -0.3, max: 0.3, step: 0.02, value: 0.06, format: s2 }, upd);
    const n = slider(f.ctr, { label: 'Look-back period (days)', min: 1, max: 60, step: 1, value: 5, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cost per change of position', min: 0, max: 0.003, step: 0.0001, value: 0.0005, format: p2 }, upd);
    function upd() {
      const res = (A, N) => { let tot = 0, tr = 0; for (let q = 0; q < 120; q++) { const R = rng(500 + q), r = []; let e = 0; for (let i = 0; i < 320; i++) { e = A * e + Math.sqrt(1 - A * A) * 0.01 * normal(R); r.push(e); } let s = 0, pos = 0; for (let i = 0; i < 320; i++) { if (i >= 70) { const w = s > 0 ? 1 : -1; if (w !== pos) { tr += pos ? 2 : 1; tot -= c.value * (pos ? 2 : 1); pos = w; } tot += pos * r[i]; } s += r[i]; if (i >= N) s -= r[i - N]; } } return [tot / 120, tr / 120]; }, X = linspace(-0.3, 0.3, 12), D = X.map(x => [x, res(x, n.value)[0]]), me = res(ac.value, n.value), y = D.map(d => d[1]);
      draw(f.plot, { height: 190, x: { domain: [-0.3, 0.3], label: 'Autocorrelation', format: n1 }, y: { domain: [Math.min(...y, -0.05), Math.max(...y, 0.05)], label: 'Return a year', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: [[ac.value, me[0]]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Return: <b>${h1(me[0])}</b> a year</span><span>Position units traded: <b>${n0(me[1])}</b>, cost ${p1(me[1] * c.value)}</span>`;
      explain(f.calc, [
        ['Positive autocorrelation: moves continue, and the rule earns. Negative: moves are reversed, and one would have to bet the other way (counter-trend). At zero only costs remain:', T`${F(me[1], 0)}\cdot ${P(c.value, 2)} = ${P(me[1] * c.value, 1)}`],
        ['An autocorrelation of 0.05 is hardly visible in a chart, statistically hard to prove, and can still be worth a lot. This is why the discussion on trends never ends.', null],
      ]);
    }
    upd();
  }

  function vizEv(root) {
    const f = frame(root, 'From free cash flow to a share price', 'Company with 100 million shares; free cash flow grows at a constant rate.');
    const ni = slider(f.ctr, { label: 'Net income (million)', min: 50, max: 600, step: 10, value: 300, format: n0 }, upd);
    const inv = slider(f.ctr, { label: 'Investment in fixed and working capital', min: 0, max: 300, step: 10, value: 110, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Cost of capital', min: 0.07, max: 0.14, step: 0.0025, value: 0.09, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Growth', min: 0, max: 0.05, step: 0.0025, value: 0.03, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Market price of the share', min: 5, max: 90, step: 1, value: 38, format: n0 }, upd);
    function upd() {
      const fc = ni.value + 60 + 40 * 0.75 - inv.value, ev = Math.max(0, fc) * (1 + g.value) / (k.value - g.value), eq = ev + 150 - 800, v = Math.max(0, eq) / 100, D = [['Enterprise value', ev, C1], ['+ Cash', 150, C3], ['− Debt', 800, C2], ['Equity', Math.max(0, eq), C4]], mx = Math.max(ev, 800);
      f.plot.innerHTML = bars(D.map(([l, x, c]) => ({ label: l, off: 0, w: x / mx * 66, color: c, text: n0(x) })));
      f.out.innerHTML = `<span>Value per share: <b>${n1(v)}</b>, price ${n0(p.value)}</span><span>${v > p.value * 1.05 ? 'Long' : v < p.value * 0.95 ? 'Short' : 'No position'}: <b>${h0(v / p.value - 1)}</b></span>`;
      explain(f.calc, [
        ['Free cash flow to the firm (depreciation 60, interest 40, tax 25%):', T`${ni.value} + 60 + 40\cdot(1 - 0.25) - ${inv.value} = ${F(fc, 0)}`],
        ['Enterprise value:', T`\frac{${F(fc, 0)}\cdot ${F(1 + g.value, 4)}}{${F(k.value, 4)} - ${F(g.value, 4)}} = ${F(ev, 0)}`],
        ['Shift growth by half a point: the value of equity moves by far more than the usual distance between “cheap” and “expensive”. A fundamental position is above all an opinion on growth.', null],
      ]);
    }
    upd();
  }

  const vizBias = root => caseLab(root, 'Which bias?', '', [
    ['“It cost 80 last year; at 45 it must be cheap.”', 0, '', 'The old price serves as a reference point without justification.'],
    ['He reads only analyses that support his position.', 1, '', 'Contradictory evidence is played down.'],
    ['She sells winners quickly and keeps losers for years.', 2, '', 'Disposition effect: realising losses hurts.'],
    ['Three good quarters: “This is a growth company, like that famous one at the time.”', 3, '', 'A small sample is matched to a familiar pattern.'],
    ['90% of managers consider themselves above average.', 4, '', 'The consequence is too much trading.'],
    ['An analyst revises the forecast from 5.00 to 4.90, though data point to 4.20.', 0, '', 'Insufficient adjustment from the first figure.'],
  ], ['Anchoring', 'Confirmation', 'Loss aversion, disposition', 'Representativeness', 'Overconfidence']);

  function vizLim(root) {
    const f = frame(root, 'Being right is not enough: noise traders', 'Share worth 100, price 120. A fund sells short with borrowed strength; sentiment may push further.');
    const l = slider(f.ctr, { label: 'Short position / capital', min: 0.2, max: 3, step: 0.1, value: 1.5, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Monthly volatility of sentiment (points)', min: 1, max: 20, step: 1, value: 9, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Monthly correction of the mispricing', min: 0, max: 0.4, step: 0.02, value: 0.08, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Investors withdraw after a loss of', min: 0.1, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const R = rng(91), N = 1500, D = []; let out = 0, win = 0, tot = 0; for (let q = 0; q < N; q++) { let p = 120, dead = false, r = 0; const w = [[0, 120]]; for (let t = 1; t <= 24; t++) { p = Math.max(20, p - k.value * (p - 100) + s.value * normal(R)); w.push([t, p]); r = l.value * (120 - p) / 120; if (r < -d.value) { dead = true; r = -d.value; } if (dead) break; } if (q < 12) D.push([w, dead]); if (dead) out++; else if (r > 0) win++; tot += r; }
      const all = D.flatMap(x => x[0].map(z => z[1]));
      draw(f.plot, { height: 200, x: { domain: [0, 24], label: 'Month', format: n0 }, y: { domain: [Math.min(...all, 90) - 3, Math.max(...all, 125) + 3], label: 'Price', format: n0 }, series: [{ type: 'hline', value: 100, color: MUTED, dash: true }, ...D.map(x => ({ type: 'line', data: x[0], color: x[1] ? C2 : C3, width: 1.6 }))] });
      f.out.innerHTML = `<span>Forced out before the correction: <b>${p0(out / N)}</b></span><span>Gain after 24 months: <b>${p0(win / N)}</b></span><span>Average result: <b>${h1(tot / N)}</b></span>`;
      explain(f.calc, [
        ['Price at which investors withdraw:', T`120\cdot\left(1 + \frac{${F(d.value, 2)}}{${F(l.value, 1)}}\right) = ${F(120 * (1 + d.value / l.value), 0)}`],
        ['Red paths end there with a loss, though the analysis was right. Limits to arbitrage are the reason why mispricing may last: capital is withdrawn precisely when the opportunity is largest.', null],
      ]);
    }
    upd();
  }

  function vizCrash(root) {
    const f = frame(root, 'Momentum crash', 'After a market fall losers have a high beta. Momentum = winners minus losers; what happens in a sharp recovery?');
    const w = slider(f.ctr, { label: 'Beta of the winners', min: 0.3, max: 1.5, step: 0.05, value: 0.6, format: n2 }, upd);
    const l = slider(f.ctr, { label: 'Beta of the losers', min: 0.5, max: 3, step: 0.05, value: 1.8, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'Market in the next month', min: -0.2, max: 0.25, step: 0.01, value: 0.12, format: h0 }, upd);
    const a = slider(f.ctr, { label: 'Momentum premium a month', min: 0, max: 0.02, step: 0.001, value: 0.006, format: p1 }, upd);
    function upd() {
      const b = w.value - l.value, r = a.value + b * m.value, X = linspace(-0.2, 0.25, 40), y = X.map(x => a.value + b * x);
      draw(f.plot, { height: 190, x: { domain: [-0.2, 0.25], label: 'Market', format: h0 }, y: { domain: [Math.min(...y, r) - 0.02, Math.max(...y, r) + 0.02], label: 'Winners minus losers', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, y[i]]), color: C1, width: 3 }, { type: 'points', data: [[m.value, r]], color: r < 0 ? C2 : C3, r: 7 }] });
      f.out.innerHTML = `<span>Net beta: <b>${s2(b)}</b></span><span>Momentum: <b>${h1(r)}</b> in the month</span>`;
      explain(f.calc, [
        ['Result:', T`${P(a.value, 1)} + (${F(w.value, 2)} - ${F(l.value, 2)})\cdot ${br(m.value, 0)} = ${P(r, 1)}`],
        ['In calm times momentum has a beta around zero and earns steadily. After crashes it is unintentionally short in the market, just before a recovery: March to May 2009 cost the US factor more than several good years had brought. Managers therefore watch beta and reduce positions as volatility rises.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2me/directional', level: 'C2',
    kicker: 'CAIA Level II · Methods for Alternatives · Chapter 22',
    title: 'Directional Strategies and Methods',
    lead: 'Up or down? Some read it from the price chart, others from the balance sheet, still others from the mistakes of their fellow human beings or from factor tables. Four methods, one question: why should the market not know it already?',
    tex: T`SNR = \frac{\htmlClass{c-prem}{|\text{net move}|}}{\htmlClass{c-beta}{\sum |\text{daily moves}|}}`,
    legend: [['c-prem', 'signal'], ['c-beta', 'signal + noise']],
    story: [
      ['di-tec', '<path d="M8 52 L24 40 L34 46 L52 28 L62 34 L80 16 L90 22 L112 6" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 58 L112 14" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>', 'Technical', 'Momentum and divergence'],
      ['di-fun', '<rect x="16" y="30" width="18" height="26" fill="currentColor"/><rect x="42" y="18" width="18" height="38" fill="currentColor"/><rect x="68" y="8" width="18" height="48" fill="var(--hero-accent)"/><path d="M10 58 H112" stroke="currentColor" stroke-width="3"/>', 'Fundamental', 'Bottom-up and top-down'],
      ['di-beh', '<circle cx="60" cy="30" r="22" fill="none" stroke="currentColor" stroke-width="4"/><path d="M50 24 Q60 10 70 24 Q70 32 60 36 V42" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="60" cy="58" r="3.5" fill="var(--hero-accent)"/>', 'Behavioural', 'The errors of others'],
      ['di-fac', '<path d="M10 56 L40 42 L70 26 L92 10" fill="none" stroke="currentColor" stroke-width="5"/><path d="M92 10 L108 52" stroke="var(--hero-accent)" stroke-width="6"/>', 'Factors', 'Value, momentum, illiquidity'],
    ],
    secs: [
      ['di-theory', 'Theory', 'Theory: efficiently inefficient', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Directional strategy</b><p>Intentionally long or short in a market.</p></div>
<div><b>Trend, momentum</b><p>Moves tend to continue: positive autocorrelation.</p></div>
<div><b>Mean reversion</b><p>Moves tend to be reversed: negative autocorrelation.</p></div>
<div><b>Divergence</b><p>Prices move away from what a model expects.</p></div>
<div><b>Crisis alpha</b><p>Gains during persistent trends in a market crisis.</p></div>
<div><b>Systematic / discretionary</b><p>Rules or judgement make the decision.</p></div>
<div><b>Noise traders</b><p>Trade for reasons other than fundamental value.</p></div>
<div><b>Free cash flow to the firm (FCFF)</b><p>Cash available to all capital providers.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Charles Dow, co-founder of the Wall Street Journal, had to explain every day around 1900 why prices had moved. He compared the market with the sea: tides (trends over years), waves (weeks), ripples (days). To see whether the tide was rising one should put a stick in the sand at the highest point of each wave. After his death his editorials became “Dow theory”, the ancestor of technical analysis. For a century academics smiled at it, until in the 1990s they found momentum in the data themselves. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: almost, but not quite efficient</h3>
<p>If markets were perfectly efficient, nobody would pay for research, and prices would no longer contain information. If they were very inefficient, everyone would get rich. Reality lies between: markets are <b>efficiently inefficient</b>, just inefficient enough to reward the cost and risk of skilled managers. Every directional strategy must therefore answer: who is on the other side, and why do they accept losing?</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Technical:</b> patterns of the past are repeated. The more patterns are tried, the more coincidences.</p>
<p><b>2. Fundamental:</b> price returns to value, and in time.</p>
<p><b>3. Behavioural:</b> errors are systematic and do not cancel.</p>
<p><b>4. Factors:</b> premiums persist even when known.</p>
</div>`],
      ['di-tec', 'Technical', 'Technical strategies', T`
<p>All technical strategies answer the same question: will the move continue or be reversed? The tools are moving averages, breakouts, volume, open interest, market breadth, and charts. A <b>point and figure chart</b> ignores time: X for each step up, O for each step down, new column only after a reversal of a given size.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Signal-to-noise ratio</span>$$SNR_t = \frac{|P_t - P_{t-n}|}{\sum_{k=0}^{n-1}|P_{t-k} - P_{t-k-1}|}$$</div>
<div class="fcard"><span class="flabel">Market divergence index</span>$$MDI_t = \frac1M\sum_{i=1}^{M} SNR_t^{\,i}$$</div></div>
<viz snr>
<viz mom>
<viz rule>
<p><b>Machine learning</b> searches the same data for nonlinear patterns. Greater flexibility means greater danger of finding chance: tests on data not used for training are compulsory (<a href="#/cfa2q/ml">Machine Learning</a>).</p>
<p><b>Risks and crisis alpha.</b> In crises many must act at the same time (loss limits, margin, regulation), and trends arise in shares, bonds, currencies. Trend followers are liquid, adaptable, without a bias towards shares, and may gain then. They do not foresee the beginning of a crisis; and in sideways markets they lose a little again and again. More: <a href="#/caia1hf/macro">Macro and Managed Futures Funds</a>.</p>`],
      ['di-fun', 'Fundamental', 'Fundamental strategies', T`
<p>Discretionary managers have fewer and larger positions, as each is laborious.</p>
<table class="t"><tr><th></th><th>Bottom-up</th><th>Top-down</th></tr>
<tr><td>Starting point</td><td>single company</td><td>economy, politics, sectors</td></tr>
<tr><td>Tools</td><td>financial statements, visits, valuation</td><td>macro data, themes, central banks</td></tr>
<tr><td>Typical question</td><td>what is this share worth?</td><td>who suffers if oil doubles?</td></tr></table>
<div class="fgrid"><div class="fcard"><span class="flabel">Constant growth</span>$$V_0 = \frac{div_1}{k - g}$$</div>
<div class="fcard"><span class="flabel">Equity from enterprise value</span>$$\small V_E = EV + \text{cash} - \text{debt}$$</div></div>
<div class="fcard"><span class="flabel">Free cash flow to the firm</span>$$\small FCFF = \text{net income} + \text{noncash charges} + \text{interest}\,(1 - t) - \text{investment}$$</div>
<viz ev>
<p><b>Examination of a company:</b> business (competitive position), management (incentives, control), financials (e.g. DuPont: ROE = margin × turnover × leverage), valuation against peers. <b>From idea to position:</b> generate ideas → choose the best expression (shares, options, pair) → size by conviction → execute.</p>
<p><b>Three schools of macro managers:</b> <i>feedback-based</i> (markets are mostly rational, sometimes euphoric or panicky: look for these phases), <i>information-based</i> (collect small pieces of information before official statistics), <i>model-based</i> (find political mistakes and implied expectations that do not make sense).</p>
<p><b>Two risks:</b> <i>fundamental risk</i>: value itself changes; <i>noise traders</i>: price moves further away from value.</p>
<viz lim>`],
      ['di-beh', 'Behavioural', 'Behavioural strategies', T`
<p>Two foundations: <b>limits to arbitrage</b> (mispricing cannot always be removed), and <b>cognitive psychology</b> (errors are systematic).</p>
<viz bias>
<p><b>Measuring sentiment.</b> Baker and Wurgler combined several indicators: discount of closed-end funds, trading volume, number of IPOs and their first-day returns, share of equity in new issues, and the premium for dividend payers. High sentiment was followed by weak returns above all of small, young, volatile shares that are difficult to value. Newer approaches count words in social media.</p>
<p><b>Other sources of anomalies:</b> <i>market frictions</i> (costs, taxes, short-selling bans), and <i>agency problems</i>: managers follow their index or colleagues, in order not to lose their jobs; the errors of investors are institutionalised.</p>
<p>Explained in more detail: <a href="#/cfa1pm/biases">Behavioral Biases</a>.</p>`],
      ['di-fac', 'Factors', 'Factor-based directional strategies', T`
<table class="t"><tr><th>Factor</th><th>Idea</th><th>Danger</th></tr>
<tr><td>Value</td><td>high book-to-market, low P/E</td><td>“value traps”; long poor periods</td></tr>
<tr><td>Growth</td><td>rapidly rising sales and earnings</td><td>expectations already in the price</td></tr>
<tr><td>Momentum</td><td>winners of 6–12 months</td><td>crash after a turning point</td></tr>
<tr><td>Illiquidity</td><td>premium for tying up money</td><td>measurement: smoothed prices, selection</td></tr></table>
<p>The same factor can be used as relative value (long value, short growth) or directionally: a long-only manager shifting everything into value shares, or being long in momentum when it promises to work. Some managers mix by market view: more value (lower beta) before falls, more growth before rises.</p>
<viz crash>
<p>Whether illiquidity is really rewarded is examined in the chapter <a href="#/caia2ac/listed">Listed versus Unlisted</a>.</p>`],
      ['di-prac', 'In practice', 'How is it done in practice? One idea from beginning to end', T`
<ol class="steps">
<li><b>Idea</b><span class="who">analyst</span><p>Maker of heat pumps: price −58% in a year, orders recovering.</p></li>
<li><b>Who is on the other side?</b><p>Momentum funds and index funds that must sell after exclusion from an index: not better informed.</p></li>
<li><b>Business</b><p>Conversations with 14 installers: stocks have been reduced, new orders +20%.</p></li>
<li><b>Valuation</b><p>Three scenarios: 21 / 34 / 46; price 25.</p></li>
<li><b>Own biases</b><span class="who">colleague as opponent</span><p>“You are looking at 60 last year.” The old price is deleted from all slides.</p></li>
<li><b>Expression</b><p>Shares instead of options, as implied volatility is 65%; sector partly hedged.</p></li>
<li><b>Size and timing</b><p>1.5% now, 1.5% after the first month without a new low. Exit if orders fall.</p></li>
<li><b>Result</b><p>After seven months 33: half is sold. In the diary: “Right for the reason expected? Yes, orders. Not luck alone.”</p></li>
</ol>`],
    ],
    viz: { snr: vizSnr, mom: vizMom, rule: vizRule, ev: vizEv, lim: vizLim, bias: vizBias, crash: vizCrash },
    qa: [
      ['What does “efficiently inefficient” mean?', 'Markets are not so inefficient that everybody could earn extra returns, but inefficient enough to compensate skilled managers for the costs and risks of their work. Without this reward nobody would gather information, and prices would become inefficient again. Competition limits the size of opportunities.', ['reward for research', 'competition', 'equilibrium']],
      ['Distinguish time-series and cross-sectional momentum.', 'Time-series momentum looks at an asset’s own past: long after gains, short after losses; the entire portfolio can be net long or short, hence it is directional trend following. Cross-sectional momentum compares assets: long relative winners, short relative losers, so that the net position is about zero, even if all have fallen.', ['own past', 'ranking', 'net exposure']],
      ['Define signal-to-noise ratio and market divergence index, and interpret their values.', 'SNR is the absolute net price change over a period divided by the sum of absolute daily changes: 1 means pure trend, near 0 pure noise. The MDI is the average SNR of several markets; a high value indicates an environment with strong trends across markets, favourable for trend followers. Whether past values predict future ones is open.', ['net / sum', '0 to 1', 'average']],
      ['Describe the three schools of thought among global macro managers.', 'Feedback-based managers look for phases in which gains or losses have made people irrational. Information-based ones collect micro-level data to be ahead of official statistics. Model-based ones use economic models to discover policy mistakes or implausible expectations in prices.', ['feedback', 'information', 'model']],
      ['How do limits to arbitrage explain that mispricing persists?', 'Correcting mispricing requires capital and has risks: value may change, and noise traders may move the price still further away. As managers use other people’s money and leverage, they may be forced to close before the correction. Therefore arbitrageurs take only limited positions, and errors remain.', ['fundamental risk', 'noise traders', 'withdrawal of capital']],
    ],
    probs: [
      ['Signal-to-noise (3 points)', 'Closing prices: 80, 82, 81, 84, 83, 87. SNR? What if the last price were 80?', [
        ['Net', T`$$|87 - 80| = 7$$`],
        ['Sum', T`$$2 + 1 + 3 + 1 + 4 = 11\ \Rightarrow\ 0.64$$`],
        ['With 80', T`$$0/(2 + 1 + 3 + 1 + 3) = 0$$`]]],
      ['Market divergence index (2 points)', 'SNRs of five markets: 0.42, 0.18, 0.33, 0.09, 0.28. MDI? Where is the trend clearest?', [
        ['MDI', T`$$1.30/5 = 0.26$$`],
        ['Clearest', 'In the first, 0.42; the direction cannot be seen from the figure.']]],
      ['FCFF and value (5 points)', 'Net income 210, depreciation 50, interest 40, tax 25%, equipment 70, working capital +10. Growth 2.5%, cost of capital 8.5%; cash 60, debt 700; 120 million shares. Value per share?', [
        ['FCFF', T`$$210 + 50 + 30 - 70 - 10 = 210$$`],
        ['EV', T`$$\frac{210\cdot 1.025}{0.085 - 0.025} = 3{,}587.5$$`],
        ['Equity', T`$$3{,}587.5 + 60 - 700 = 2{,}947.5$$`],
        ['Per share', '24.6']]],
      ['DuPont (2 points)', 'Sales 900, net income 54, assets 1,200, book equity 400. ROE by components?', [
        ['Parts', T`$$6\%\cdot 0.75\cdot 3 = 13.5\%$$`],
        ['Meaning', 'Leverage of 3 is responsible for a large part.']]],
      ['Momentum after a crash (3 points)', 'Winners’ beta 0.7, losers’ beta 2.1. In the next month the market rises by 15%; premium 0.5%. Result? How many shares of index futures per 100 of long position would hedge it?', [
        ['Result', T`$$0.5 - 1.4\cdot 15 = -20.5\%$$`],
        ['Hedge', T`$$\text{net beta } -1.4:\ \text{buy futures for } 140$$`]]],
    ],
    vignette: '<p><b>Case.</b> Halcyon Macro employs three teams. The systematic team trades trends: prices of a contract over six days: 60, 61, 63, 62, 64, 66. Their list of the past twelve months: shares −8%, bonds +3%, gold +12%, oil −20%. The equity team values Dovrum plc: net income 120 million, depreciation 25, interest 20, tax 25%, investment 40; growth 3%, cost of capital 9%; cash 40, debt 500; 80 million shares, price 19.</p><p>Head of the equity team, Raphael Lindgren: “It was at 34 in spring. I have collected five studies confirming my view.” The macro team trades on the basis of truck movements and shop card payments ahead of official statistics. In spring 2009 a sister fund lost 40% with winners minus losers.</p>',
    mcq: [
      ['SNR of the contract over the period:', ['0.75', '0.60', '1.00', '0.13'], 0, '6 / (1 + 2 + 1 + 2 + 2) = 6/8.'],
      ['Time-series momentum is long in:', ['bonds and gold', 'gold only', 'all four', 'shares and bonds'], 0, 'Positive own returns.'],
      ['With cross-sectional momentum (top half) the position in shares is:', ['short', 'long', 'zero', 'depends on volatility'], 0, 'Third of four.'],
      ['FCFF of Dovrum:', ['120 million', '145 million', '165 million', '100 million'], 0, '120 + 25 + 15 − 40.'],
      ['Enterprise value (constant growth):', ['2,060 million', '2,000 million', '1,373 million', '1,600 million'], 0, '120 · 1.03 / 0.06.'],
      ['Value per share:', ['20.0', '25.8', '19.0', '26.3'], 0, '(2,060 + 40 − 500) / 80.'],
      ['Lindgren’s reference to 34 is:', ['anchoring', 'representativeness', 'crisis alpha', 'loss aversion'], 0, 'An old price has no significance for today’s value, but determines his judgement.'],
      ['The five confirming studies suggest:', ['confirmation bias', 'anchoring', 'momentum', 'arbitrage'], 0, 'Whoever looks for confirmation will find it. The question should be what speaks against the view.'],
      ['The macro team belongs to the school that is:', ['information-based', 'feedback-based', 'model-based', 'chart-based'], 0, 'It wants to know something before others do. The other schools react to prices or to models.'],
      ['The loss in spring 2009 was a momentum crash, since:', ['losers with high beta rose strongly in the recovery', 'winners had a high beta', 'the market fell', 'volatility was low'], 0, 'Losers were heavily indebted companies with a high beta. When the market turned, they shot up, and they had been sold short.'],
      ['According to the idea of efficiently inefficient markets, skilled managers earn on average:', ['enough to cover cost and risk', 'unlimited gains', 'nothing at all', 'the riskless rate only'], 0, 'If nothing could be earned, nobody would search for information. If too much could be earned, competitors would come.'],
      ['Trend followers in a crisis typically:', ['gain from persistent trends after it has begun', 'foresee its beginning', 'depend on credit', 'hold only shares'], 0, 'They need a trend and therefore are late at the beginning. If the crisis lasts for months, they are on the right side.'],
    ],
    sum: {
      formulas: [['signal-to-noise', T`$|P_t-P_{t-n}|/\sum|\Delta P|$`, '0 to 1'], ['MDI', 'average SNR of the markets', ''], ['FCFF', T`$NI + NCC + Int(1-t) - Inv$`, ''], ['equity', 'EV + cash − debt', ''], ['ROE', 'margin · turnover · leverage', 'DuPont']],
      mistakes: [['High SNR = rising price.', 'It has no direction.'], ['Trend followers foresee crises.', 'They react.'], ['Right analysis = gain.', 'Limits to arbitrage.'], ['Momentum is market neutral.', 'Not after crashes.']],
      terms: [['breakout', 'price leaves its previous range'], ['open interest', 'number of open contracts'], ['value trap', 'cheap share that stays cheap or fails'], ['disposition effect', 'sell winners early, losers late'], ['PEG ratio', 'P/E divided by earnings growth'], ['look-back period', 'time span of the data used']],
      goals: [['Technical', '<a href="#di-tec">Part 1</a>, T2–T3, P1–P2'], ['Fundamental', '<a href="#di-fun">Part 2</a>, T4–T5, P3–P4'], ['Behavioural', '<a href="#di-beh">Part 3</a>, T1'], ['Factors', '<a href="#di-fac">Part 4</a>, P5']],
      note: 'Previous: <a href="#/caia2me/trees">Valuation and Hedging with Binomial Trees</a>. Next: <a href="#/caia2me/multivariate">Multivariate Empirical Methods</a>.',
    },
    defs: { SNR: ['Signal-to-noise ratio', ''], P: ['Price at time t', ''], n: ['Look-back period', ''], M: ['Number of markets', ''], MDI: ['Market divergence index', ''], V: ['Value of the share', ''], div: ['Next dividend', ''], k: ['Discount rate', ''], g: ['Growth rate', ''], VE: ['Value of equity', ''], EV: ['Enterprise value', ''], FC: ['Free cash flow to the firm', ''], t: ['Tax rate', ''] },
    symbols: [['SNR_t', 'SNR'], ['SNR', 'SNR'], ['P_t', 'P'], ['P_{t-n}', 'P'], ['n', 'n'], ['M', 'M'], ['MDI_t', 'MDI'], ['V_0', 'V'], ['div_1', 'div'], ['g', 'g'], ['V_E', 'VE'], ['EV', 'EV'], ['FCFF', 'FC']],
    terms: [['IPO', 'First sale of shares on an exchange.'], ['closed-end funds', 'Funds with a fixed number of shares traded on an exchange.'], ['book-to-market', 'Book value of equity divided by market value.'], ['implied volatility', 'Volatility contained in option prices.'], ['moving averages', 'Averages of the most recent prices.'], ['long-only', 'Without short sales.'], ['margin', 'Security deposit.'], ['autocorrelation', 'Correlation of a series with its own past.']],
  });
})();
