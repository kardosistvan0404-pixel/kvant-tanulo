/* CAIA Level II · Risk and Risk Management · Cases in Tail Risk
   All explanations, examples and questions are original; facts of the cases are public knowledge. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function vizLev(root) {
    const f = frame(root, 'Leverage: the more certain, the more dangerous', 'Return on equity as a function of leverage (assets / equity).');
    const a = slider(f.ctr, { label: 'Return on assets', min: -0.05, max: 0.1, step: 0.0025, value: 0.0575, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Cost of borrowing', min: 0, max: 0.1, step: 0.0025, value: 0.0525, format: p2 }, upd);
    const L = slider(f.ctr, { label: 'Leverage', min: 1, max: 35, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const g = l => l * a.value - (l - 1) * r.value, X = linspace(1, 35, 40), lo = Math.min(0, g(1), g(35)), hi = Math.max(0.05, g(1), g(35));
      draw(f.plot, { height: 190, x: { domain: [1, 35], label: 'Leverage', format: n0 }, y: { domain: [lo * 1.1, hi * 1.1], label: 'Return on equity', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(l => [l, g(l)]), color: C1, width: 3 }, { type: 'points', data: [[L.value, g(L.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Return on equity: <b>${h1(g(L.value))}</b></span><span>Fall of the assets which wipes out equity: <b>${p1(1 / L.value)}</b></span>`;
      explain(f.calc, [
        ['Return on equity:', T`${L.value}\cdot ${br(a.value, 2)} - ${L.value - 1}\cdot ${P(r.value, 2)} = ${P(g(L.value), 1)}`],
        ['Half a percent of margin becomes a decent return only with twenty-fold leverage. But then a fall in prices of 5% is the end, even if every bond is repaid in full at maturity.', null],
      ]);
    }
    upd();
  }

  function vizSpiral(root) {
    const f = frame(root, 'The spiral of forced sales', 'Equity 100. After a price shock the fund sells until it is back at the leverage permitted; its sales push prices further.');
    const L = slider(f.ctr, { label: 'Leverage at the start', min: 1, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'First price shock', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Market share of the position', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      let pos = 100 * L.value, eq = 100, sh = s.value, p = 1; const E = [[0, 100]], Q = [[0, 100]]; let out = 0;
      for (let i = 1; i <= 12; i++) { p *= 1 - sh; const loss = pos * sh; pos -= loss; eq -= loss; if (eq <= 0) { eq = 0; pos = 0; out = i; } const sell = Math.max(0, pos - eq * L.value); sh = pos > 0 ? Math.min(0.5, k.value * 0.6 * sell / (100 * L.value)) : 0; pos -= sell; E.push([i, eq]); Q.push([i, 100 * p]); if (out) { for (let j = i + 1; j <= 12; j++) { E.push([j, 0]); Q.push([j, 100 * p]); } break; } }
      draw(f.plot, { height: 200, x: { domain: [0, 12], label: 'Round of sales', format: n0 }, y: { domain: [0, 105], label: '', format: n0 }, legend: [{ label: 'equity of the fund', color: C1 }, { label: 'price', color: C2 }], series: [{ type: 'line', data: E, color: C1, width: 3 }, { type: 'line', data: Q, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Equity left: <b>${n0(E[12][1])}</b></span><span>Price: <b>100 → ${n0(Q[12][1])}</b></span>${out ? `<span><b>Collapse in round ${out}</b></span>` : ''}`;
      const l1 = 100 * L.value * s.value;
      explain(f.calc, [
        ['First loss:', T`100\cdot ${F(L.value, 1)}\cdot ${P(s.value, 0)} = ${F(l1, 0)}`],
        l1 < 100 ? ['To be sold to restore leverage:', T`(${F(100 * L.value, 0)} - ${F(l1, 0)}) - ${F(L.value, 1)}\cdot(100 - ${F(l1, 0)}) = ${F(l1 * (L.value - 1), 0)}`] : ['The first shock already exceeds equity.', null],
        ['With a small market share the matter ends after one round. With a large one the fund is its own enemy: everyone sees what it has to sell, and trades ahead of it.', null],
      ]);
    }
    upd();
  }

  function vizCalm(root) {
    const f = frame(root, 'Risk measured in quiet times', 'Daily returns: a calm period, then a crisis. The VaR limit is estimated from the past window.');
    const v = slider(f.ctr, { label: 'Crisis volatility / calm volatility', min: 1, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Window (days)', min: 20, max: 250, step: 10, value: 120, format: n0 }, upd);
    let seed = 3; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), r = Array.from({ length: 400 }, (_, i) => (i < 330 ? 0.006 : 0.006 * v.value) * normal(R)), V = [], B = []; let hit = 0, exp = 0;
      for (let t = 250; t < 400; t++) { const q = 2.326 * sdev(r.slice(t - w.value, t)); V.push([t - 250, -q]); if (r[t] < -q) { B.push([t - 250, r[t]]); hit++; } exp += 0.01; }
      const m = Math.max(...r.slice(250).map(Math.abs)) * 1.1;
      draw(f.plot, { height: 210, x: { domain: [0, 150], label: 'Day', format: n0 }, y: { domain: [-m, m], label: 'Return', format: p0 }, series: [{ type: 'line', data: r.slice(250).map((x, i) => [i, x]), color: MUTED, width: 1.5 }, { type: 'line', data: V, color: C1, width: 3 }, { type: 'points', data: B, color: C2, r: 5 }, { type: 'vline', value: 80, color: C4, dash: true }] });
      f.out.innerHTML = `<span>Days beyond the 99% VaR: <b>${hit}</b>, expected: ${n1(exp)}</span>`;
      const c = 2.326 * sdev(r.slice(330 - w.value, 330));
      explain(f.calc, [
        ['VaR on the eve of the crisis:', T`2.326\cdot ${P(sdev(r.slice(330 - w.value, 330)), 2)} = ${P(c, 2)}`],
        ['Loss that is “one day in a hundred” in the crisis:', T`2.326\cdot ${P(0.006 * v.value, 2)} = ${P(2.326 * 0.006 * v.value, 2)}`],
        ['The model has no error of calculation: it answers the question of what a bad day is like in calm times. Position size has to be decided by the other question.', null],
      ]);
    }
    upd();
  }

  function vizInv(root) {
    const f = frame(root, 'How an inverse product destroys itself', 'Inverse volatility product: gains 1% when volatility futures fall by 1%. At the close it must rebalance, and this moves the market.');
    const x = slider(f.ctr, { label: 'Rise of volatility futures during the day', min: 0, max: 0.9, step: 0.05, value: 0.35, format: p0 }, upd);
    const A = slider(f.ctr, { label: 'Size of such products (billion)', min: 0.2, max: 6, step: 0.2, value: 3, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'Price impact per billion bought', min: 0, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const buy = 2 * A.value * x.value, y = x.value + k.value * buy, nv = Math.max(0, 1 - y), X = linspace(0, 0.9, 60);
      draw(f.plot, { height: 190, x: { domain: [0, 0.9], label: 'Rise of the futures during the day', format: p0 }, y: { domain: [0, 100], label: 'Value of the product (100 before)', format: n0 }, legend: [{ label: 'without price impact', color: MUTED }, { label: 'with rebalancing', color: C1 }], series: [{ type: 'line', data: X.map(u => [u, 100 * (1 - u)]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(u => [u, 100 * Math.max(0, 1 - u - k.value * 2 * A.value * u)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, 100 * nv]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Futures to be bought at the close: <b>${n1(buy)} billion</b></span><span>Value after the close: <b>${n0(100 * nv)}</b></span>`;
      explain(f.calc, [
        ['Short position grew to (1 + x), it should be (1 − x):', T`${F(A.value, 1)}\cdot(1 + ${F(x.value, 2)}) - ${F(A.value, 1)}\cdot(1 - ${F(x.value, 2)}) = ${F(buy, 1)}`],
        ['Rise including its own purchases:', T`${P(x.value, 0)} + ${F(buy, 1)}\cdot ${P(k.value, 0)} = ${P(y, 0)}`],
        ['On 5 February 2018 the note known as XIV fell from about 100 to about 4 within a day, most of it after the close. Its prospectus had warned that the expected long-term value was zero.', null],
      ]);
    }
    upd();
  }

  function vizPonzi(root) {
    const f = frame(root, 'Life of a Ponzi scheme', 'No investment at all: withdrawals are paid from new deposits. First year’s deposits: 100.');
    const r = slider(f.ctr, { label: 'Return shown to investors', min: 0, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of new deposits', min: -0.3, max: 0.4, step: 0.01, value: 0.05, format: h0 }, upd);
    const w = slider(f.ctr, { label: 'Share withdrawn each year', min: 0.02, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      let C = 0, B = 0, d = 100, end = 0; const a = [[0, 0]], b = [[0, 0]]; for (let t = 1; t <= 40; t++) { const out = B * w.value; B = (B - out) * (1 + r.value) + d; C = C + d - out; d *= 1 + g.value; if (C < 0) { end = t; a.push([t, 0]); b.push([t, B]); break; } a.push([t, C]); b.push([t, B]); }
      const N = a.length - 1, hi = Math.max(...b.map(q => q[1])) * 1.08;
      draw(f.plot, { height: 200, x: { domain: [0, Math.max(5, N)], label: 'Year', format: n0 }, y: { domain: [0, hi], label: '', format: n0 }, legend: [{ label: 'wealth on the statements', color: C2 }, { label: 'cash actually there', color: C1 }], series: [{ type: 'line', data: b, color: C2, width: 3 }, { type: 'line', data: a, color: C1, width: 3 }] });
      f.out.innerHTML = end ? `<span>Collapse in year <b>${end}</b>; missing: <b>${n0(b[N][1])}</b></span>` : `<span>Still alive after 40 years; missing: <b>${n0(b[N][1] - a[N][1])}</b></span>`;
      explain(f.calc, [
        ['Second year: deposits less withdrawals', T`${F(100 * (1 + g.value), 0)} - ${P(w.value, 0)}\cdot 100 = ${F(100 * (1 + g.value) - 100 * w.value, 0)}`],
        ['A modest, steady return keeps withdrawals low, and so lengthens life: this is why Madoff showed not 40% but about 10%. The end came when investors needed cash in 2008. A demand for repayment is the only test such a scheme cannot pass.', null],
      ]);
    }
    upd();
  }

  function vizCollar(root) {
    const f = frame(root, 'Could the returns be true?', 'Shares + put 5% below + call 5% above, renewed monthly (put bought, call sold; net premium zero). Twelve years of simulated months.');
    const v = slider(f.ctr, { label: 'Volatility of shares', min: 0.08, max: 0.3, step: 0.01, value: 0.16, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Expected return of shares', min: 0, max: 0.15, step: 0.01, value: 0.09, format: p0 }, upd);
    let seed = 2; button(f, 'New history', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), Q = [], M = [], s = [100], c = [100], b = [100]; for (let t = 0; t < 144; t++) { const x = m.value / 12 + v.value / Math.sqrt(12) * normal(R), y = Math.max(-0.05, Math.min(0.05, x)), z = 0.0085 + 0.002 * normal(R); Q.push(x); M.push(y); s.push(s[t] * (1 + x)); c.push(c[t] * (1 + y)); b.push(b[t] * (1 + z)); }
      const hi = Math.max(...s, ...c, ...b) * 1.05, S = q => mean(q) / sdev(q) * Math.sqrt(12);
      draw(f.plot, { height: 210, x: { domain: [0, 144], label: 'Month', format: n0 }, y: { domain: [0, hi], label: 'Value', format: n0 }, legend: [{ label: 'shares', color: MUTED }, { label: 'collar, honestly', color: C1 }, { label: 'as shown to investors', color: C2 }], series: [[s, MUTED], [c, C1], [b, C2]].map(([d, k]) => ({ type: 'line', data: d.map((y, i) => [i, y]), color: k, width: 2.6 })) });
      f.out.innerHTML = `<span>Losing months of the collar: <b>${M.filter(x => x < 0).length}</b> of 144; as shown: hardly any</span><span>Return / risk: <b>${n1(S(M))}</b> versus about 14</span>`;
      explain(f.calc, [
        ['Volatility of the collar:', T`${P(sdev(M), 2)}\cdot\sqrt{12} = ${P(sdev(M) * Math.sqrt(12), 1)}`],
        ['The strategy limits large movements but does not remove small ones: a falling month remains a losing month. The straight line is thus impossible with this strategy, whoever manages it. Harry Markopolos needed a few hours for this conclusion, and nobody listened for eight years.', null],
      ]);
    }
    upd();
  }

  function vizMark(root) {
    const f = frame(root, 'Painting the tape', 'The fund holds 10 million restricted shares bought at 0.25. At month-end it buys a few freely traded ones at a high price.');
    const p = slider(f.ctr, { label: 'Price of the last trade', min: 0.25, max: 20, step: 0.25, value: 8, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Shares bought at this price', min: 100, max: 20000, step: 100, value: 2000, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Realistic price for the large holding', min: 0.05, max: 5, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const a = 10 * p.value, r = 10 * v.value, c = n.value * p.value / 1e6, fee = 0.02 * a + 0.2 * Math.max(0, a - 2.5), mx = Math.max(a, 2.5, fee, r);
      f.plot.innerHTML = bars([['Cost of the holding', 2.5, MUTED], ['Reported value', a, C2], ['Realistic value', r, C1], ['Fees on the reported value', fee, C4]].map(([l, x, k]) => ({ label: l, off: 0, w: x / mx * 82, color: k, text: n1(x) + ' m' })));
      f.out.innerHTML = `<span>Cost of the trick: <b>${n0(n.value * p.value)}</b></span><span>“Gain” created: <b>${n1(a - 2.5)} million</b></span>`;
      explain(f.calc, [
        ['Reported value:', T`10\ \text{m}\cdot ${F(p.value, 2)} = ${F(a, 1)}\ \text{m}`],
        ['Fees 2 and 20:', T`2\%\cdot ${F(a, 1)} + 20\%\cdot ${F(Math.max(0, a - 2.5), 1)} = ${F(fee, 2)}\ \text{m}`],
        ['A trade of a few thousand “proves” a value of tens of millions. Whoever earns the fee must not determine the price: valuation must be independent, and restricted shares have to be discounted.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'What was the root cause?', '', [
    ['31-fold leverage on AAA mortgage bonds; the banks demanded more margin.', 0, '', 'Carlyle Capital, March 2008: funding risk with leverage.'],
    ['New order software sent millions of wrong orders in 45 minutes.', 1, '', 'Knight Capital, August 2012: 460 million lost.'],
    ['The auditor’s firm had one client and belonged to the finance director.', 2, '', 'Bayou: invented audit.'],
    ['More than half of one month’s natural gas contracts were held by one fund.', 0, '', 'Amaranth, September 2006: concentration, 6.6 billion.'],
    ['Broker, custodian and manager were one and the same; returns formed a straight line.', 2, '', 'Madoff, December 2008.'],
    ['A large automatic sell order in futures met a thin market; the index fell by 6% in five minutes and recovered.', 1, '', 'Flash crash, 6 May 2010.'],
    ['The start-up’s blood tests were in fact mostly run on other firms’ machines.', 2, '', 'Theranos: founder convicted of fraud in 2022.'],
    ['Spreads widened after the Russian default instead of narrowing; leverage 25.', 0, '', 'LTCM, 1998.'],
  ], ['Market and leverage', 'Technology', 'Fraud']);

  KT.chapter({
    id: 'caia2rm/tail', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management',
    title: 'Cases in Tail Risk',
    lead: 'Nobel laureates, AAA bonds, a program update, and a man whom everyone trusted. Collapses look different each time, but underneath there are only a few patterns. Whoever knows them will not foresee every disaster, but will be missing from most of them.',
    tex: T`ROE = \htmlClass{c-prem}{L\cdot ROA} - \htmlClass{c-beta}{(L-1)\,r}`,
    legend: [['c-prem', 'what assets bring'], ['c-beta', 'what lenders demand']],
    story: [
      ['tl-mkt', '<path d="M8 14 L36 20 L56 16 L70 50 L112 56" fill="none" stroke="currentColor" stroke-width="5"/><path d="M62 10 L74 30 H66 L76 50" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Market losses', 'Leverage, concentration'],
      ['tl-tech', '<rect x="26" y="8" width="68" height="40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M34 34 H50 L56 16 L64 42 L70 28 H86" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M44 57 H76" stroke="currentColor" stroke-width="5"/>', 'Trading technology', 'Minutes are enough'],
      ['tl-fraud', '<path d="M12 50 L108 12" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 50 L30 46 L44 54 L62 34 L76 44 L108 26" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/>', 'Fraud', 'Too good to be true'],
      ['tl-less', '<rect x="30" y="6" width="60" height="52" fill="none" stroke="currentColor" stroke-width="4"/><path d="M40 20 L45 26 L54 14 M40 42 L45 48 L54 36" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M62 22 H82 M62 44 H82" stroke="currentColor" stroke-width="4"/>', 'Lessons', 'Warning signs'],
    ],
    secs: [
      ['tl-theory', 'Theory', 'Theory: why do funds die?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Tail risk</b><p>Rare event with a very large loss.</p></div>
<div><b>Leverage</b><p>Assets / equity.</p></div>
<div><b>Margin call</b><p>The lender demands more security after a price fall.</p></div>
<div><b>Prime broker</b><p>Bank that lends to the fund, holds its securities and settles its trades.</p></div>
<div><b>Crowded trade</b><p>Many investors hold the same position and want to leave at once.</p></div>
<div><b>Ponzi scheme</b><p>Old investors are paid from the deposits of new ones.</p></div>
<div><b>Affinity fraud</b><p>Fraud within one’s own community, built on trust.</p></div>
<div><b>Window dressing</b><p>Making the portfolio or its value look better for the reporting date.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Charles Ponzi promised 50% in 45 days in Boston in 1920, allegedly from trading international postal reply coupons. A journalist worked out that this would have needed 160 million coupons, whereas only 27,000 were in circulation in the whole world. The method of exposure has not changed since: not looking for secret documents, but calculating whether the thing is possible at all. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a loss is not the same as a collapse</h3>
<p>Taking risk means that there will be losses. A fund collapses when a loss <i>coincides</i> with something else: borrowed money that can be called in, a position too large to sell, or lies. Therefore two questions have to be asked about each strategy: how much can it lose, and <b>who can force it to close out at the worst time?</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The past is typical.</b> A model estimated in calm times considers a crisis impossible.</p>
<p><b>2. We can sell at the market price.</b> Not if we ourselves are the market.</p>
<p><b>3. Lenders are patient.</b> The best client becomes the first victim if security is lacking.</p>
<p><b>4. Documents are genuine.</b> A paper only proves something if it comes from someone independent.</p>
</div>`],
      ['tl-mkt', 'Market losses', 'Losses caused by markets', T`
<viz lev>
<table class="t"><tr><th>Case</th><th>Strategy</th><th>What happened?</th><th>Lesson</th></tr>
<tr><td><b>LTCM</b> (1998)</td><td>convergence of bond spreads, leverage over 25, much more with derivatives</td><td>after the Russian default all spreads widened; 5 billion shrank to 0.4; 14 banks took it over with 3.6 billion</td><td>right in the long run is of no use without staying power; each bank saw only its own share</td></tr>
<tr><td><b>Amaranth</b> (2006)</td><td>“multi-strategy”, in fact mostly winter against summer gas</td><td>6.6 billion lost, mostly in September; positions sold at a discount; prime broker withheld collateral</td><td>style drift, concentration, a star trader without supervision, a bonus without downside</td></tr>
<tr><td><b>Carlyle Capital</b> (2008)</td><td>AAA agency bonds with 31-fold leverage, financed with repo</td><td>670 million of equity gone within weeks</td><td>no security is immune to a liquidity crisis; long assets, overnight funding</td></tr>
<tr><td><b>XIV</b> (2018)</td><td>short volatility</td><td>−96% in a day</td><td>complex product; its own rebalancing moved the market</td></tr></table>
<viz spiral>
<viz calm>
<viz inv>
<p><b>Shrinking opportunities, growing leverage:</b> as more competitors arrive, the margin per trade falls. Some managers keep up the return by leverage and concentration. Behavioural biases add to this: <b>confirmation bias</b> (we seek what supports our view) and <b>anchoring</b> (we cling to earlier successes). The more trades an analyst examines, the more likely it is that the “best” one is just an error of estimation.</p>`],
      ['tl-tech', 'Trading technology', 'When the machine sells', T`
<table class="t"><tr><th>Event</th><th>What happened?</th><th>Explanation, consequence</th></tr>
<tr><td><b>Quant meltdown</b>, August 2007</td><td>market-neutral quantitative funds lost heavily within days while indices hardly moved</td><td><b>Unwind hypothesis</b> (Khandani and Lo): one large portfolio was closed in haste, and hit others with similar positions; crowded trade</td></tr>
<tr><td><b>Flash crash</b>, 6 May 2010</td><td>the Dow lost a further 600 points in 5 minutes and recovered them within 20</td><td>large automatic futures sale in a thin market, arbitrage passed it on; a British trader was later convicted of spoofing; circuit breakers for single shares</td></tr>
<tr><td><b>Knight Capital</b>, 1 August 2012</td><td>faulty orders for 45 minutes in about 150 shares</td><td>460 million lost; old code remained on one server; warnings ignored; sold to a competitor; first fine under the market access rule</td></tr></table>
<p><b>Spoofing:</b> placing large orders with no intention of executing them, to influence others. <b>Circuit breaker:</b> trading is halted automatically if prices move too much.</p>
<p>What must be asked: who may put a new program into operation, how it is tested, whether there is a limit on orders and losses <i>outside</i> the program, and who can switch it off within a minute.</p>`],
      ['tl-fraud', 'Fraud', 'Four frauds', T`
<table class="t"><tr><th>Case</th><th>How did it work?</th><th>What would have revealed it?</th></tr>
<tr><td><b>Bayou</b> (1996–2005)</td><td>losses concealed; own broker, invented auditing firm</td><td>a phone call to the auditor and to the previous employer: the founder’s career was embellished</td></tr>
<tr><td><b>Madoff</b> (–2008)</td><td>Ponzi scheme under the name of a collar strategy; statements showing about 65 billion</td><td>impossible smoothness; volume of options larger than the market; no independent custodian; tiny auditor</td></tr>
<tr><td><b>Lancer</b> (–2003)</td><td>valuation of illiquid small companies at prices of its own tiny month-end trades; reported 1.2 billion, about 70 million remained</td><td>the manager determined prices; auditor received only four of ten valuations requested, and accepted them</td></tr>
<tr><td><b>Theranos</b> (–2018)</td><td>blood test device that did not work; 700 million raised</td><td>no specialised venture fund among investors; no demonstration; famous board without medical expertise</td></tr></table>
<viz ponzi>
<viz collar>
<viz mark>
<p>In a private company short sellers are missing too: there is nobody who would earn from exposing it. If the money is recovered by a trustee, those who withdrew “profits” in time may have to pay them back.</p>`],
      ['tl-less', 'Lessons', 'What do they have in common?', T`
<viz case>
<ol>
<li><b>Leverage</b> turns a temporary loss into a final one. Ask about derivatives and off-balance items too.</li>
<li><b>Overconfidence:</b> prices can deviate for longer than we can hold out.</li>
<li><b>Models do not know what they have not seen:</b> stress tests and limits beside VaR.</li>
<li><b>Concentration and crowding:</b> what share of the market are we, and who else is here?</li>
<li><b>Funding:</b> maturity of loans, who may terminate, and at what haircut?</li>
<li><b>Independence:</b> separate administrator, custodian, auditor, valuation.</li>
<li><b>Returns too good or too smooth:</b> compare them with the strategy, not with the wish.</li>
<li><b>Authorities are not enough:</b> the SEC had received warnings about Madoff since 2000.</li></ol>
<p>How the examination is carried out: <a href="#/caia2dd/operations">Operational Due Diligence</a>. On systems: <a href="#/caia2rm/systems">Risk Measurement and Systems</a>.</p>`],
      ['tl-prac', 'In practice', 'How is it done in practice? An afternoon with a fund that pays 1% every month', T`
<ol class="steps">
<li><b>The offer</b><span class="who">pension fund analyst</span><p>“Volatility arbitrage”; 97 of 100 months positive; a friend of a trustee has been in it for years.</p></li>
<li><b>Is it possible?</b><p>Rebuilding the strategy from public option prices: about 70% positive months, volatility 6% instead of 1.1%.</p></li>
<li><b>Would it fit into the market?</b><p>With 2 billion they would need 40% of the daily volume of the options mentioned.</p></li>
<li><b>Who holds the securities?</b><p>“Our affiliated broker.” First red flag.</p></li>
<li><b>Auditor</b><p>Found on the register: two employees, address in a residential building. Second.</p></li>
<li><b>Questions</b><p>Why do they not lend to the fund themselves? Why is there no performance fee? The answer: “We are not dependent on you.”</p></li>
<li><b>Decision</b><p>Refusal, one page. The trustee is offended.</p></li>
<li><b>Nineteen months later</b><p>The fund suspends redemptions. The page is framed and hung up in the office.</p></li>
</ol>`],
    ],
    viz: { lev: vizLev, spiral: vizSpiral, calm: vizCalm, inv: vizInv, ponzi: vizPonzi, collar: vizCollar, mark: vizMark, case: vizCase },
    qa: [
      ['Why did LTCM fail although many of its trades would have turned out well in the end?', 'It relied on convergence with very high leverage. After the Russian default in August 1998 investors fled to safe and liquid assets, and spreads widened everywhere at the same time, contrary to models based on calm data. Losses reduced equity, lenders demanded security, and positions too large to be sold quickly could not be held until convergence.', ['leverage', 'flight to liquidity, correlation', 'no staying power']],
      ['Which warning signs were present at Amaranth?', 'A fund called multi-strategy had about half its risk in natural gas; positions made up a large part of the market; enormous leverage and swings of return; a star trader working far from headquarters whom risk control did not restrain; bonus without sharing losses; no concentration or stop-loss limits.', ['style drift', 'concentration', 'weak supervision']],
      ['Explain the unwind hypothesis.', 'Khandani and Lo explained the losses of quantitative market-neutral funds in August 2007 by the hasty closing of one or more large portfolios, probably to raise cash. Their trades moved the prices of shares held by many similar funds, whose losses forced further reductions. After the sales ended, prices partly recovered.', ['forced closing', 'similar positions', 'chain reaction']],
      ['How could an analyst have recognised Madoff’s fraud without inside information?', 'By comparing the stated strategy with its results: a collar has losing months when shares fall, but he showed practically none. The options needed exceeded the volume of the market. Management, brokerage and custody were in one hand, and the auditor was a tiny firm. The absence of usual fees was also strange.', ['strategy vs results', 'market capacity', 'no independent parties']],
      ['Why is valuation by the manager dangerous for illiquid assets?', 'There is no market price to contradict it, while the manager’s fees and reputation depend on it. With a tiny trade at a high price a huge holding can be revalued. New investors pay too much, leaving ones receive too much. Needed: independent valuation, written policy, discounts for restricted shares, an auditor who insists.', ['conflict of interest', 'tiny trades', 'independent valuation']],
    ],
    probs: [
      ['Return on equity (3 points)', 'Leverage 16, return on assets 5.2%, cost of borrowing 4.7%. Return on equity? And if the cost rises to 5.4%? What fall in assets destroys the equity?', [
        ['First', T`$$16\cdot 5.2 - 15\cdot 4.7 = 12.7\%$$`],
        ['Higher cost', T`$$83.2 - 81.0 = 2.2\%$$`],
        ['Fall', T`$$1/16 = 6.25\%$$`]]],
      ['Return on assets (2 points)', 'A fund with leverage 4 earned 17% on equity, paying 5% on loans. Return on assets?', [
        ['Rearranged', T`$$ROA = \frac{ROE + (L-1)r}{L} = \frac{17 + 15}{4} = 8\%$$`]]],
      ['Inverse product (3 points)', 'Products with a value of 2.4 billion follow the inverse daily movement of volatility futures. The futures rise by 40%. How much must be bought at the close? If each billion pushes prices up by another 12 points, what remains of 100?', [
        ['Purchase', T`$$2\cdot 2.4\cdot 0.4 = 1.92\ \text{billion}$$`],
        ['Total rise', T`$$40 + 1.92\cdot 12 = 63\%$$`],
        ['Remaining', T`$$100\cdot(1 - 0.63) = 37$$`]]],
      ['Revaluation (3 points)', 'A fund has 5 million restricted shares bought at 0.40. At month-end 3,000 free ones change hands at 6. Reported value? Fees at 2 and 20? How much did the trade cost?', [
        ['Value', T`$$5\cdot 6 = 30\ \text{million (cost 2)}$$`],
        ['Fees', T`$$0.6 + 0.2\cdot 28 = 6.2\ \text{million}$$`],
        ['Trade', T`$$3{,}000\cdot 6 = 18{,}000$$`]]],
      ['Evaluate (3 points)', 'A fund in agency bonds: leverage 28, loans renewed monthly with a haircut of 2%, “no credit risk”. Evaluate the risks and recommend two changes.', [
        ['Risks', 'A 1/28 = 3.6% fall wipes it out; the haircut may be raised at any time; long assets, short loans.'],
        ['Haircut', 'If it rises to 5%, equity of 5% is needed instead of 3.6%: forced sale without any loss.'],
        ['Changes', 'Leverage below 10; term funding with fixed haircuts; liquid reserve.']]],
    ],
    vignette: '<p><b>Case.</b> Quillfeather Capital describes itself as a diversified multi-strategy fund with 3 billion. In its latest letter: 55% of risk is in European gas; leverage is 9; returns of the past two years: 38% and 41%. The head of gas trading works from an island office; last year the risk manager’s objection was overruled “in view of his results”. Loans can be terminated by the prime broker within one day. VaR is calculated from 90 days, a period of unusually calm prices.</p><p>The second candidate, Larkspur Income, has shown between 0.7% and 0.9% every month for eleven years with “index options”. Its securities are held by its own subsidiary, and its auditor has one employee.</p>',
    mcq: [
      ['Quillfeather most resembles:', ['Amaranth', 'Bayou', 'Knight Capital', 'Theranos'], 0, 'As in 2006: a single trader in natural gas, successful years, high leverage and a risk control that was overruled.'],
      ['Larkspur most resembles:', ['Madoff', 'LTCM', 'XIV', 'the quant meltdown'], 0, 'Even returns every month, own custodian and tiny auditor were exactly the warning signs that were overlooked for years.'],
      ['Fall in the value of Quillfeather’s assets which destroys its equity:', ['about 11%', 'about 9%', 'about 55%', 'about 2%'], 0, '1 / 9.'],
      ['The description “diversified multi-strategy” is contradicted by:', ['55% of the risk in one market', 'assets of 3 billion', 'its prime broker', 'its two years of history'], 0, 'More than half of the risk depends on one price. The name describes what the fund would like to be.'],
      ['The problem with the VaR:', ['the period does not contain a stressed market', '90 days are too long', 'VaR overstates risk in calm times', 'gas has no volatility'], 0, '90 calm days do not know what gas can do. VaR is then low just before the storm.'],
      ['One-day termination by the prime broker is an example of:', ['funding risk', 'operational efficiency', 'credit enhancement', 'affinity fraud'], 0, 'If the loan disappears, positions must be sold, whatever their price. Many funds failed due to this and not their ideas.'],
      ['The best first step with Larkspur:', ['asking independent parties to confirm assets and returns', 'investing a small sum on trial', 'relying on its registration', 'asking other investors for their opinion'], 0, 'The assets either exist or they do not. A small sum would have been lost as well, and other investors know as little.'],
      ['Range of 0.7–0.9% every month suggests above all:', ['returns that do not match the strategy', 'excellent diversification', 'high leverage', 'low fees'], 0, 'Options fluctuate. If the result does not, either the strategy or the result is not real.'],
      ['A crowded trade is dangerous, because:', ['many want to leave at once through the same door', 'it needs no capital', 'it is always unprofitable', 'it is illegal'], 0, 'Everyone holds the same position and nobody is left to buy. The price then falls much further than any news would justify.'],
      ['Spoofing is:', ['placing orders without intending to execute them', 'copying a competitor’s program', 'valuing at month-end', 'lending of securities'], 0, 'The orders are to deceive others about supply or demand and are cancelled before execution. This is prohibited.'],
      ['In a scheme of Ponzi type the “profits” paid come from:', ['deposits of new investors', 'options', 'loans of the prime broker', 'interest on collateral'], 0, 'Nothing is earned. When fewer new investors come than money is demanded back, everything collapses.'],
      ['Which case shows that AAA bonds can also bring down a fund?', ['Carlyle Capital', 'Lancer', 'Knight Capital', 'Bayou'], 0, 'The bonds were safe, but financed with thirty times leverage. Small falls in price were enough in March 2008.'],
    ],
    sum: {
      formulas: [['return on equity', '$L\\cdot ROA-(L-1)r$', ''], ['return on assets', T`$\frac{ROE+(L-1)r}{L}$`, ''], ['fatal fall', '$1/L$', ''], ['rebalancing of an inverse product', '$2Ax$', 'purchase after a rise of x']],
      mistakes: [['High rating = safe with leverage.', 'Price falls and haircuts are enough.'], ['Audited = genuine.', 'Only if the auditor is.'], ['Star traders need no limits.', 'They need them most.'], ['The regulator would have noticed.', 'It often does not.']],
      terms: [['haircut', 'deduction from the value of collateral'], ['style drift', 'gradual departure from the declared strategy'], ['painting the tape', 'trades made to influence the recorded price'], ['clawback', 'recovery of payments made earlier'], ['stop-loss', 'closing a position at a fixed loss'], ['restricted shares', 'unregistered shares not freely saleable']],
      goals: [['Market losses', '<a href="#tl-mkt">Part 1</a>, T1–T2, P1–P3'], ['Trading technology', '<a href="#tl-tech">Part 2</a>, T3'], ['Fraud', '<a href="#tl-fraud">Part 3</a>, T4–T5, P4'], ['Lessons', '<a href="#tl-less">Part 4</a>, P5']],
      note: 'Previous: <a href="#/caia2in/family">The Family Office Model</a>. Next: <a href="#/caia2rm/benchmark">Benchmarking and Performance Attribution</a>.',
    },
    defs: { ROE: ['Return on equity', ''], ROA: ['Return on assets', 'before financing cost'], L: ['Leverage', 'assets / equity'], r: ['Cost of borrowing', ''], A: ['Size of the products', ''], x: ['Rise of the futures', ''] },
    symbols: [['ROE', 'ROE'], ['ROA', 'ROA'], ['L', 'L'], ['r', 'r'], ['A', 'A'], ['x', 'x']],
    terms: [['repo', 'Loan against securities, in the form of a sale with an agreement to repurchase.'], ['haircut', 'Deduction from the value of collateral when lending.'], ['style drift', 'Gradual departure from the declared strategy.'], ['circuit breakers', 'Automatic trading halts on large price moves.'], ['custodian', 'Institution holding the securities.'], ['collar', 'Put bought and call sold on shares held.'], ['short sellers', 'Those who earn when the price falls.'], ['stress tests', 'Calculation of losses in assumed extreme situations.']],
  });
})();
