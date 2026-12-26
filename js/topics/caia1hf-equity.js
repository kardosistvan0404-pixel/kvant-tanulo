/* CAIA Level I · Hedge Funds · Equity Hedge Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, mean, sdev, F, P, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1), s2 = sp(n2);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const br = (x, d = 0) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function vizLS(root) {
    const f = frame(root, 'Where does the return come from?', 'Long and short positions as a share of capital, with alpha on both sides. Riskless rate 2%, beta of each share 1.');
    const L = slider(f.ctr, { label: 'Long', min: 0, max: 2, step: 0.05, value: 1.1, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Short', min: 0, max: 2, step: 0.05, value: 0.6, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Return of the market', min: -0.4, max: 0.4, step: 0.01, value: -0.15, format: h0 }, upd);
    const a = slider(f.ctr, { label: 'Alpha of long positions', min: -0.1, max: 0.1, step: 0.005, value: 0.03, format: h1 }, upd);
    const b = slider(f.ctr, { label: 'Alpha of short positions', min: -0.1, max: 0.1, step: 0.005, value: 0.04, format: h1 }, upd);
    function upd() {
      const net = L.value - S.value, B = net * (m.value - 0.02), al = L.value * a.value + S.value * b.value, R = 0.02 + B + al, ty = net > 0.15 ? 'long/short with net long exposure' : net < -0.15 ? 'short bias' : 'close to market neutral';
      f.plot.innerHTML = bars([['Riskless rate', 0.02, MUTED], ['Market (beta)', B, C2], ['Stock selection (alpha)', al, C3], ['Total', R, C1]].map(([t, v, c]) => ({ label: t, ...mid(v, 60), color: c, text: h1(v) })));
      f.out.innerHTML = `<span>Net exposure: <b>${h0(net)}</b>, gross: <b>${p0(L.value + S.value)}</b></span><span>Type: <b>${ty}</b></span><span>Return: <b>${h1(R)}</b></span>`;
      explain(f.calc, [
        ['Beta of the fund:', T`${F(L.value, 2)} - ${F(S.value, 2)} = ${F(net, 2)}`],
        ['Market part:', T`${br(net, 0).replace(T`\%`, T`\%`)}\cdot(${P(m.value, 0)} - 2\%) = ${P(B, 1)}`],
        ['Alpha: a good short falls more (or rises less) than the market.', T`${F(L.value, 2)}\cdot ${br(a.value, 1)} + ${F(S.value, 2)}\cdot ${br(b.value, 1)} = ${P(al, 1)}`],
        ['Total:', T`2\% + ${br(B, 1)} + ${br(al, 1)} = ${P(R, 1)}`],
        ['A short position need not fall to be useful: it only has to do worse than the long ones.', null],
      ]);
    }
    upd();
  }

  function vizPair(root) {
    const f = frame(root, 'Pairs trading', 'Two related shares; the spread of their prices returns to zero in general. We open when it is wide, close when it returns to zero.');
    const k = slider(f.ctr, { label: 'Speed of return', min: 0, max: 0.3, step: 0.01, value: 0.08, format: n2 }, upd);
    const z = slider(f.ctr, { label: 'Opening threshold (standard deviations)', min: 1, max: 3, step: 0.1, value: 1.8, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Cost per round trip', min: 0, max: 2, step: 0.1, value: 0.3, format: n1 }, upd);
    let seed = 4; button(f, 'Another pair', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), s = [0]; for (let t = 1; t <= 250; t++) s.push(s[t - 1] * (1 - k.value) + normal(R));
      const sd = k.value > 0.005 ? 1 / Math.sqrt(1 - (1 - k.value) ** 2) : 8, U = z.value * sd; let pos = 0, e = 0, G = 0, n = 0; const O = [], X = [];
      s.forEach((x, t) => { if (!pos && Math.abs(x) > U) { pos = -Math.sign(x); e = x; O.push([t, x]); } else if (pos && x * pos >= 0) { G += pos * (x - e) - c.value; n++; pos = 0; X.push([t, x]); } });
      const op = pos ? pos * (s[250] - e) : 0, M = Math.max(U * 1.15, ...s.map(Math.abs)) * 1.05;
      draw(f.plot, { height: 230, x: { domain: [0, 250], label: 'Day', format: n0 }, y: { domain: [-M, M], label: 'Spread', format: n0 }, legend: [{ label: 'spread', color: C1 }, { label: 'open', color: C2 }, { label: 'close', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: U, color: C4, dash: true }, { type: 'hline', value: -U, color: C4, dash: true }, { type: 'line', data: s.map((x, t) => [t, x]), color: C1, width: 2 }, { type: 'points', data: O, color: C2, r: 5 }, { type: 'points', data: X, color: C3, r: 5 }] });
      f.out.innerHTML = `<span>Closed trades: <b>${n}</b>, result <b>${s1(G)}</b></span>${pos ? `<span>Open position: <b>${s1(op)}</b></span>` : ''}`;
      explain(f.calc, [
        ['Standard deviation of the spread:', k.value > 0.005 ? T`\frac{1}{\sqrt{1 - ${F(1 - k.value, 2)}^2}} = ${F(sd, 2)}` : T`\text{does not exist; 8 is used}`],
        ['Threshold:', T`${F(z.value, 1)}\cdot ${F(sd, 2)} = ${F(U, 2)}`],
        ['If the spread is above it, we sell the first share and buy the second; below it, the reverse.', null],
        ['Set the speed to zero: the two companies have separated for ever, and we wait in vain. The key question: has a large seller moved the price (<b>providing liquidity</b> is worth it), or news?', null],
      ]);
    }
    upd();
  }

  function vizSUE(root) {
    const f = frame(root, 'Standardised unexpected earnings', 'Earnings per share compared with the analysts’ consensus, in units of the past forecast errors.');
    const a = slider(f.ctr, { label: 'Actual earnings per share', min: 0.5, max: 2, step: 0.01, value: 1.32, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Consensus', min: 0.5, max: 2, step: 0.01, value: 1.2, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation of past errors', min: 0.02, max: 0.3, step: 0.01, value: 0.06, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Drift per unit of SUE in 60 days', min: 0, max: 0.02, step: 0.001, value: 0.008, format: p1 }, upd);
    function upd() {
      const q = (a.value - c.value) / s.value, j = 0.015 * Math.max(-5, Math.min(5, q)), g = d.value * Math.max(-5, Math.min(5, q)), X = linspace(-20, 60, 80), y = t => (t < 0 ? 0.15 * j * (t + 20) / 20 : j + g * (1 - Math.exp(-t / 25))), ys = X.map(y);
      draw(f.plot, { height: 210, x: { domain: [-20, 60], label: 'Days relative to the announcement', format: n0 }, y: { domain: [Math.min(...ys, -0.02) * 1.15, Math.max(...ys, 0.02) * 1.15], label: 'Abnormal return (stylised)', format: h0 }, series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'vline', value: 0, color: C4, dash: true }, { type: 'line', data: X.map((t, i) => [t, ys[i]]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>SUE: <b>${s2(q)}</b></span><span>Signal: <b>${q > 1 ? 'long' : q < -1 ? 'short' : 'none'}</b></span><span>Drift still to come: <b>${h1(g * (1 - Math.exp(-60 / 25)))}</b></span>`;
      explain(f.calc, [
        ['SUE:', T`\frac{${F(a.value, 2)} - ${F(c.value, 2)}}{${F(s.value, 2)}} = ${F(q, 2)}`],
        ['In an efficient market the price would jump at once, and stay there. Observed: after the jump it drifts on in the same direction for weeks: <b>post-earnings-announcement drift</b>. (For the drawing, values beyond 5 are cut.)', null],
      ]);
    }
    upd();
  }

  function vizAcc(root) {
    const f = frame(root, 'Profit or cash? Accruals', 'Changes in a year (million). Net income 60, average total assets 800.');
    const a = slider(f.ctr, { label: 'Increase in current assets', min: -50, max: 150, step: 5, value: 80, format: s1 }, upd);
    const c = slider(f.ctr, { label: 'of which cash', min: -50, max: 80, step: 5, value: 10, format: s1 }, upd);
    const l = slider(f.ctr, { label: 'Increase in current liabilities', min: -50, max: 100, step: 5, value: 30, format: s1 }, upd);
    const b = slider(f.ctr, { label: 'of which short-term debt', min: -40, max: 60, step: 5, value: 15, format: s1 }, upd);
    const d = slider(f.ctr, { label: 'Depreciation and amortisation', min: 0, max: 60, step: 5, value: 20, format: n0 }, upd);
    function upd() {
      const A = a.value - c.value - (l.value - b.value) - d.value, cf = 60 - A;
      f.plot.innerHTML = bars([['Net income', 60, C1], ['Accruals', A, C2], ['Cash behind it', cf, C3]].map(([t, v, k]) => ({ label: t, ...mid(v, 0.25), color: k, text: s1(v) })));
      f.out.innerHTML = `<span>Accruals / assets: <b>${h1(A / 800)}</b></span><span>Signal: <b>${A / 800 > 0.03 ? 'short candidate' : A / 800 < -0.03 ? 'long candidate' : 'neutral'}</b></span>`;
      const w = x => (x < 0 ? `(${F(x, 0)})` : F(x, 0));
      explain(f.calc, [
        ['Accruals:', T`(${w(a.value)} - ${w(c.value)}) - (${w(l.value)} - ${w(b.value)}) - ${d.value} = ${F(A, 0)}`],
        ['Cash flow behind the net income:', T`60 - ${w(A)} = ${F(cf, 0)}`],
        ['Large accruals: customers have not paid yet, stocks are growing. Investors look at profit, although the accrual part is less lasting; companies with large accruals later tend to disappoint.', null],
      ]);
    }
    upd();
  }

  const ST = [['Alfa', 0.9, 0.7, -0.5], ['Beta', -0.6, 1.2, 0.8], ['Gamma', 1.4, -0.3, 0.6], ['Delta', -1.1, -0.9, 0.2], ['Epsilon', 0.2, -1.3, -1.2], ['Zeta', -0.8, 0.6, 0.1]];
  function vizScore(root) {
    const f = frame(root, 'Several anomalies, one signal', 'Standardised scores of six fictitious companies by three factors. Set the weights.');
    const a = slider(f.ctr, { label: 'Value', min: 0, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Momentum', min: 0, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Low accruals', min: 0, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const t = a.value + b.value + c.value || 1, R = ST.map(s => [...s, (a.value * s[1] + b.value * s[2] + c.value * s[3]) / t]).sort((x, y) => y[4] - x[4]);
      f.plot.innerHTML = table(['Company', 'Value', 'Momentum', 'Low accruals', 'Score', 'Position'], R.map((s, i) => [s[0], s1(s[1]), s1(s[2]), s1(s[3]), '<b>' + s2(s[4]) + '</b>', i < 2 ? 'long' : i > 3 ? 'short' : '–']), [0, 1]);
      f.out.innerHTML = `<span>Long: <b>${R[0][0]}, ${R[1][0]}</b></span><span>Short: <b>${R[4][0]}, ${R[5][0]}</b></span>`;
      explain(f.calc, [
        [`Score of ${R[0][0]}:`, T`\frac{${F(a.value, 2)}\cdot(${F(R[0][1], 1)}) + ${F(b.value, 2)}\cdot(${F(R[0][2], 1)}) + ${F(c.value, 2)}\cdot(${F(R[0][3], 1)})}{${F(t, 2)}} = ${F(R[0][4], 2)}`],
        ['Value and momentum often contradict each other (their correlation is negative). This is an advantage: together they give a steadier result than either of them alone.', null],
      ]);
    }
    upd();
  }

  function vizLaw(root) {
    const f = frame(root, 'Fundamental law: skill times opportunities', 'Information ratio ≈ information coefficient × √breadth.');
    const i = slider(f.ctr, { label: 'Information coefficient (skill)', min: 0, max: 0.2, step: 0.005, value: 0.05, format: n3 }, upd);
    const b = slider(f.ctr, { label: 'Breadth: independent bets a year', min: 1, max: 500, step: 1, value: 100, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Short selling multiplies breadth by', min: 1, max: 4, step: 0.25, value: 2, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Tracking error', min: 0.01, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const g = n => i.value * Math.sqrt(n), I = g(b.value), J = g(b.value * x.value), X = linspace(0, 500, 60);
      draw(f.plot, { height: 210, x: { domain: [0, 500], label: 'Breadth', format: n0 }, y: { domain: [0, Math.max(0.2, g(500 * x.value) * 1.05)], label: 'Information ratio', format: n1 }, legend: [{ label: 'long only', color: C1 }, { label: 'with short selling', color: C3 }], series: [{ type: 'line', data: X.map(n => [n, g(n)]), color: C1, width: 3 }, { type: 'line', data: X.map(n => [n, g(n * x.value)]), color: C3, width: 3 }, { type: 'points', data: [[b.value, I]], color: C1, r: 7 }, { type: 'points', data: [[b.value, J]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Long only: <b>${n2(I)}</b></span><span>With short selling: <b>${n2(J)}</b></span><span>Expected alpha: <b>${p1(I * s.value)}</b> and <b>${p1(J * s.value)}</b></span>`;
      explain(f.calc, [
        ['Long only:', T`${F(i.value, 3)}\cdot\sqrt{${b.value}} = ${F(I, 2)}`],
        ['With short selling:', T`${F(i.value, 3)}\cdot\sqrt{${F(b.value * x.value, 0)}} = ${F(J, 2)}`],
        ['Expected alpha:', T`${F(J, 2)}\cdot ${P(s.value, 1)} = ${P(J * s.value, 1)}`],
        ['A stock picker who is right only slightly more often than a coin can be excellent, if there are many <b>independent</b> bets. A hundred positions in one industry are not a hundred bets.', null],
      ]);
    }
    upd();
  }
  const n3 = x => x.toFixed(3);

  function vizShort(root) {
    const f = frame(root, 'What is a fund with negative expected return good for?', 'Long-only fund: beta 1, alpha 2%. Short-bias fund: negative beta. Riskless rate 2%, market premium 6%.');
    const b = slider(f.ctr, { label: 'Beta of the short-bias fund', min: -2, max: -0.2, step: 0.1, value: -1, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Its alpha', min: -0.03, max: 0.06, step: 0.005, value: 0.02, format: h1 }, upd);
    const w = slider(f.ctr, { label: 'Its weight', min: 0, max: 0.8, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const l = 0.02 + 0.06 + 0.02, s = 0.02 + b.value * 0.06 + a.value, B = (1 - w.value) + w.value * b.value, A = (1 - w.value) * 0.02 + w.value * a.value, R = 0.02 + B * 0.06 + A;
      f.plot.innerHTML = bars([['Long-only fund', l, C1], ['Short-bias fund', s, C2], ['Mix', R, C3], ['Mix: alpha', A, C4]].map(([t, v, c]) => ({ label: t, ...mid(v, 300), color: c, text: h1(v) })));
      f.out.innerHTML = `<span>Beta of the mix: <b>${n2(B)}</b></span><span>Expected return: <b>${h1(R)}</b></span><span>Alpha: <b>${h1(A)}</b></span>`;
      explain(f.calc, [
        ['Short-bias fund by itself:', T`2\% + (${F(b.value, 1)})\cdot 6\% + ${br(a.value, 1)} = ${P(s, 1)}`],
        ['Beta of the mix:', T`${F(1 - w.value, 2)}\cdot 1 + ${F(w.value, 2)}\cdot(${F(b.value, 1)}) = ${F(B, 2)}`],
        ['Return of the mix:', T`${F(1 - w.value, 2)}\cdot ${P(l, 1)} + ${F(w.value, 2)}\cdot(${P(s, 1)}) = ${P(R, 1)}`],
        ['Do not judge it by its absolute return but by what it earns compared with its beta. A negative-beta fund with positive alpha is valuable even with a negative expected return.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which source of profit?', '', [
    ['Buys the blocks of an index fund forced to sell at a discount, and sells them slowly.', 0, '', 'Compensation for providing liquidity.'],
    ['Sells short companies with high accruals.', 1, '', 'Exploits an accounting anomaly.'],
    ['Buys small companies with a high book-to-market ratio, long only.', 2, '', 'Rather a risk premium for exposure to factors than alpha.'],
    ['Buys after a supplier’s good news the share of its customer, which has not reacted yet.', 1, '', 'Asynchronous reaction to news.'],
    ['Buys after large price falls without news, holds for a few days.', 0, '', 'Offsets a temporary imbalance of orders.'],
    ['Holds high-dividend shares, equal in risk to the market, because these have earned more for decades.', 2, '', 'Factor exposure.'],
  ], ['Providing liquidity', 'Informational inefficiency', 'Factor exposure (beta)']);

  KT.chapter({
    id: 'caia1hf/equity', level: 'C1',
    kicker: 'CAIA Level I · Hedge Funds',
    title: 'Equity Hedge Funds',
    lead: 'The oldest and most common hedge fund strategy: long the good shares, short the bad ones. The three main types differ in how much market risk they keep. We look at where alpha may come from, go through the known anomalies, and ask why arbitrage does not make them disappear.',
    tex: T`R = r_f + \htmlClass{c-beta}{(L - S)}(R_m - r_f) + \htmlClass{c-prem}{L\alpha_L + S\alpha_S}`,
    legend: [['c-beta', 'net exposure'], ['c-prem', 'alpha on both sides']],
    story: [
      ['eq-src', '<path d="M60 8 V56 M20 20 H100" stroke="currentColor" stroke-width="4"/><path d="M8 20 L20 46 H32 L32 20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M88 20 L88 40 H112 L100 20" fill="none" stroke="currentColor" stroke-width="4"/>', 'Sources of return', 'Liquidity, inefficiency, factors'],
      ['eq-anom', '<path d="M6 46 H46 V24 C64 18 90 12 114 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M46 6 V58" stroke="currentColor" stroke-width="3" stroke-dasharray="5 5"/>', 'Anomalies', 'Accruals, momentum, surprises, issuance'],
      ['eq-build', '<path d="M6 40 C22 14 34 14 48 32 S80 54 114 20" fill="none" stroke="currentColor" stroke-width="4"/><path d="M6 24 C22 44 36 44 50 30 S86 14 114 30" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Building portfolios', 'Scores, pairs, breadth'],
      ['eq-types', '<rect x="8" y="10" width="44" height="22" fill="var(--hero-accent)"/><rect x="8" y="36" width="26" height="22" fill="currentColor"/><rect x="66" y="10" width="34" height="22" fill="var(--hero-accent)"/><rect x="66" y="36" width="34" height="22" fill="currentColor"/>', 'Three types', 'Long/short, neutral, short bias'],
    ],
    secs: [
      ['eq-theory', 'Theory', 'Theory: two sides of selection', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Net exposure</b><p>Long minus short, as a share of capital.</p></div>
<div><b>Gross exposure</b><p>Long plus short: the true size of bets.</p></div>
<div><b>Alpha</b><p>Return above the compensation for risk.</p></div>
<div><b>Anomaly</b><p>A pattern that an efficient market should not have.</p></div>
<div><b>Accrual</b><p>Profit recorded, but not yet received in cash.</p></div>
<div><b>Short interest</b><p>Share of a company’s stock sold short.</p></div>
<div><b>Breadth</b><p>Number of independent decisions in a year.</p></div>
<div><b>Crowded trade</b><p>Many funds hold the same position.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the mid-1980s Gerry Bamberger, a young programmer at Morgan Stanley, noticed that when the trading desk sold a large block of one share, its price moved away from those of its peers, and later returned. He bought the one and sold the other: this was the birth of pairs trading and later of “statistical arbitrage”. The group was subsequently led by Nunzio Tartaglia, a physicist with an unusual career, who said that human nature does not like to buy what is falling and sell what is rising. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>At a horse race someone bets not on how fast horses will run in the rain, but that the bay will be ahead of the grey. The weather drops out; only knowledge of horses counts. <b>The equity hedge fund does the same: long the better, short the worse. It has to decide how much of the weather (the market) to keep.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Alpha exists.</b> Before costs, trading in shares is a zero-sum game relative to the market: somebody has to lose.</p>
<p><b>2. The risk model is right.</b> Every test of market efficiency also tests the model used to measure risk (joint hypothesis).</p>
<p><b>3. Shares can be borrowed.</b> For small companies or during bans, they cannot.</p>
<p><b>4. Positions differ from those of others.</b> In August 2007 they did not.</p>
</div>`],
      ['eq-src', 'Sources', 'Sources of return', T`
<viz ls>
<viz src>
<ol><li><b>Providing liquidity:</b> an impatient seller pushes the price down; whoever buys then receives a premium. The market maker earns the bid–ask spread; the fund rather the temporary deviation. Danger: the seller may know something.</li>
<li><b>Informational inefficiency:</b> there is less competition in short selling, so more overvaluation remains; news reaches related shares with delay (asynchronous trading); investors <b>overreact</b> or <b>underreact</b>. High <b>short interest</b> is on average followed by weak returns.</li>
<li><b>Factors:</b> small companies, value, momentum. Is this alpha, or compensation for risk? If it is a systematic exposure, it is beta, and can be bought more cheaply.</li></ol>`],
      ['eq-anom', 'Anomalies', 'Market anomalies', T`
<p><b>Is it really an anomaly?</b> A test of efficiency is a <b>joint hypothesis</b>: efficiency and the model. If the model leaves out a risk factor, a return that is in fact fair will look abnormal. And will it persist? More weight should be given to patterns that also have a sensible explanation.</p>
<viz acc>
<viz sue>
<table class="t"><tr><th>Anomaly</th><th>What do we buy, what do we sell?</th><th>Possible explanation</th></tr>
<tr><td>Accruals</td><td>low / high accruals</td><td>investors look only at profit</td></tr>
<tr><td>Price momentum</td><td>winners / losers of the last 6–12 months</td><td>information spreads slowly, large buyers purchase gradually</td></tr>
<tr><td>Earnings surprise</td><td>high / low SUE</td><td>analysts underestimate that surprises repeat</td></tr>
<tr><td>Net share issuance</td><td>repurchasing / issuing companies</td><td>managers issue when shares are expensive</td></tr>
<tr><td>Insider trading (legal, reported)</td><td>purchases by insiders are informative</td><td>they buy only for profit, but sell for many reasons</td></tr></table>`],
      ['eq-build', 'Building', 'From signals to a portfolio', T`
<viz score>
<viz pair>
<div class="fgrid"><div class="fcard"><span class="flabel">Fundamental law of active management</span>$$IR = IC\cdot\sqrt{BR}$$</div><div class="fcard"><span class="flabel">Standardised surprise</span>$$SUE = \frac{EPS - \text{consensus}}{\sigma(\text{past errors})}$$</div></div>
<viz law>
<h3>Why does arbitrage not eliminate anomalies?</h3>
<p><b>Limits to arbitrage:</b> losing periods may be long (value managers were ruined between 1998 and early 2000, just before they would have been proved right); small shares have no room for large funds; short selling is costly or forbidden, shares may be recalled; trading costs; and career risk: investors withdraw their money.</p>`],
      ['eq-types', 'Three types', 'Three types of funds', T`
<deal types>
<table class="t"><tr><th></th><th>Long/short</th><th>Market neutral</th><th>Short bias</th></tr>
<tr><td>Typical net exposure</td><td>+20% to +70%</td><td>near 0</td><td>negative</td></tr>
<tr><td>Volatility compared with shares</td><td>about a half</td><td>about a fifth</td><td>similar</td></tr>
<tr><td>Expected return</td><td>partly beta</td><td>cash + alpha</td><td>often negative</td></tr>
<tr><td>Skewness</td><td>around zero, fat tails</td><td>around zero, fat tails</td><td>positive</td></tr>
<tr><td>Main danger</td><td>falling market, sector bet</td><td>crowded trades, wrong model</td><td>rising market, short squeeze</td></tr></table>
<viz sb>
<p><b>Styles of long/short:</b> <i>fundamental</i> (visits to companies, detailed analysis) or <i>quantitative</i> (factor models); broad, or concentrated in a sector (<b>sector funds</b>). A beta of 1 may hide two enormous bets: long 150% miners and short 50% banks has the beta of the market, but not its risk.</p>
<p><b>Market neutral in three steps:</b> (1) screen: liquid, borrowable shares; (2) rank: attractive long and short candidates; (3) optimise: zero beta, and possibly neutrality by sector, size, value and currency. <b>Neutrality may have several meanings:</b> dollar, beta, variance, or tail neutral. The first does not ensure the others.</p>
<p><b>August 2007:</b> a large fund liquidated its positions; similar models held the same shares, so all of them lost at the same time while the index hardly moved. See also: <a href="#/caia1hf/relval">Relative Value Hedge Funds</a>, <a href="#/caia1in/measures">Measures of Risk and Performance</a>.</p>`],
      ['eq-prac', 'In practice', 'How is it done in practice? A week in a market-neutral fund', T`
<ol class="steps">
<li><b>Sunday night: data</b><span class="who">data team</span><p>Financial statements, prices, estimates of 2,400 companies; corrections of errors.</p></li>
<li><b>Monday 6:00 Scores</b><p>Six signals with weights updated each quarter. Top and bottom 150 names.</p></li>
<li><b>Can we borrow?</b><span class="who">prime broker</span><p>19 of the short candidates are unavailable or cost over 5% a year: they drop out.</p></li>
<li><b>Optimisation</b><span class="who">portfolio manager</span><p>Gross 300%, net 0, beta between ±0.03, no sector over ±2%, trading cost at most 12 basis points.</p></li>
<li><b>Execution</b><span class="who">traders</span><p>At most 8% of the daily volume of a share.</p></li>
<li><b>Wednesday: alarm</b><p>Three of the short positions rise by 12% without news. Another fund closing? Short interest is checked; gross is reduced to 240%.</p></li>
<li><b>Friday: attribution</b><span class="who">risk manager</span><p>Return +0.31%: momentum +0.4, value −0.15, sectors 0.02, costs −0.05, rest stock-specific.</p></li>
<li><b>Research</b><p>The accrual signal has been weakening for three years: is it worn out? They test it on new markets.</p></li>
</ol>`],
    ],
    deals: {
      types: { w: 740, h: 170, aria: 'Net exposure of the types of equity hedge funds', nodes: { S: { x: 100, y: 65, label: 'Short bias', sub: 'net −50%', kind: 'bank', w: 140 }, N: { x: 370, y: 65, label: 'Market neutral', sub: 'net 0%', kind: 'me', w: 150 }, L: { x: 640, y: 65, label: 'Long/short', sub: 'net +50%', kind: 'mkt', w: 140 } }, edges: [{ from: 'N', to: 'S', label: 'more shorts', color: 'c2' }, { from: 'N', to: 'L', label: 'more longs', color: 'c1' }], caption: 'The difference is the net exposure; the way of stock selection may be the same.' },
    },
    viz: { ls: vizLS, src: vizCase, acc: vizAcc, sue: vizSUE, score: vizScore, pair: vizPair, law: vizLaw, sb: vizShort },
    qa: [
      ['Compare the systematic risk of the three main types of equity hedge funds.', 'Equity long/short funds usually hold more long than short positions, so they have positive but below-one beta. Market-neutral funds balance both sides so that beta is close to zero, and often neutralise sectors and factors, too. Short-bias funds hold mainly short positions, so beta is negative; they lose in rising markets and are useful for hedging.', ['positive', 'zero', 'negative']],
      ['Why is a test of market efficiency a joint hypothesis test?', 'Whether returns are abnormal can only be decided by comparison with expected returns given by a model of risk, e.g. the CAPM. Rejection may therefore mean either that the market is inefficient, or that the model is misspecified, e.g. it omits a risk factor. The two cannot be separated by the test alone.', ['efficiency and model', 'misspecification', 'omitted factor']],
      ['Explain the accrual and the net share issuance anomalies.', 'Companies whose profit contains large accruals, i.e. exceeds their cash flow, later tend to disappoint, because this part of profit is less persistent, while investors price it as if it were lasting. Companies issuing shares tend to underperform, repurchasing ones to outperform, presumably because managers issue when they regard their shares as expensive and buy back when cheap.', ['profit vs cash', 'less persistent', 'signal of management']],
      ['How does pairs trading work, and how is it linked to providing liquidity?', 'We look for two shares with similar systematic risk whose spread historically reverts to its mean. If it widens abnormally, we buy the underperformer, sell the outperformer, and close at convergence. Often a large order has moved one price: by taking the other side, the pairs trader provides liquidity and earns compensation. If the divergence was caused by news, the spread does not return.', ['similar risk', 'mean reversion', 'order imbalance vs news']],
      ['What does the fundamental law of active management say about short selling?', 'The information ratio approximately equals the information coefficient, i.e. skill, multiplied by the square root of breadth, the number of independent bets. Short selling increases breadth, since negative opinions can also be fully used, so with unchanged skill it improves the information ratio. The precondition is that the additional bets are independent.', ['IC times root of breadth', 'negative views', 'independent']],
    ],
    probs: [
      ['Long/short', 'Fund with 130% long (beta 1.1) and 70% short (beta 0.9). Riskless rate 3%, market −8%. Alpha of long positions 2%, of short ones 3%. Beta and return?', [
        ['Beta', T`$$1.3\cdot 1.1 - 0.7\cdot 0.9 = 0.80$$`],
        ['Market part', T`$$0.80\cdot(-8\% - 3\%) = -8.8\%$$`],
        ['Alpha', T`$$1.3\cdot 2\% + 0.7\cdot 3\% = 4.7\%$$`],
        ['Return', T`$$3\% - 8.8\% + 4.7\% = -1.1\%$$`]]],
      ['SUE', 'Actual earnings per share 0.84, consensus 0.90, standard deviation of past errors 0.04. SUE and position?', [
        ['SUE', T`$$(0.84 - 0.90)/0.04 = -1.5$$`],
        ['Position', 'Short: by the drift anomaly the price goes on falling on average.']]],
      ['Accruals', 'Current assets +120 (cash +25), current liabilities +50 (short-term debt +20), depreciation 30, net income 90. Accruals and cash flow?', [
        ['Accruals', T`$$(120 - 25) - (50 - 20) - 30 = 35$$`],
        ['Cash behind the profit', T`$$90 - 35 = 55$$`]]],
      ['Breadth', 'A manager’s information coefficient is 0.06, making 64 independent decisions a year. Information ratio? How many decisions are needed for 0.75?', [
        ['Now', T`$$0.06\cdot\sqrt{64} = 0.48$$`],
        ['Needed', T`$$(0.75/0.06)^2 = 156.25 \approx 157$$`]]],
      ['Short-bias fund in a portfolio', 'Riskless rate 3%, market premium 5%. Fund A: beta 0.9, alpha 1%. Fund B: beta −1.2, alpha 3%. What weights give zero beta, and what is the expected return?', [
        ['Weight of B', T`$$0.9(1-w) - 1.2w = 0\ \Rightarrow\ w = 0.9/2.1 = 42.9\%$$`],
        ['Alpha', T`$$57.1\%\cdot 1\% + 42.9\%\cdot 3\% = 1.86\%$$`],
        ['Return', T`$$3\% + 1.86\% = 4.86\%$$ although B alone is expected to earn $3 - 6 + 3 = 0\%$.`]]],
    ],
    mcq: [
      ['Long 120%, short 90%. Net and gross exposure:', ['30% and 210%', '210% and 30%', '120% and 90%', '30% and 120%'], 0, 'Net exposure subtracts, gross exposure adds: 120 − 90 = 30 and 120 + 90 = 210.'],
      ['Which type usually has negative beta?', ['short bias', 'market neutral', 'long/short', 'sector fund'], 0, 'It is mostly sold short and thus gains when the market falls. Market-neutral funds aim at a beta near zero.'],
      ['Rejecting market efficiency by means of the CAPM may be due to:', ['inefficiency or a misspecified model', 'only inefficiency', 'only a small sample', 'a zero riskless rate'], 0, 'Every test examines the market and the model at the same time. An apparent excess return may simply be the reward for a risk the CAPM does not contain.'],
      ['According to the accrual anomaly, which one should be sold short?', ['high profit, low cash flow', 'low profit, high cash flow', 'profit equal to cash flow', 'high depreciation'], 0, 'Profits not supported by cash are less lasting. The market notices this late, so such shares later disappoint.'],
      ['EPS 2.10, consensus 2.00, standard deviation of errors 0.05. SUE:', ['2.0', '0.1', '0.05', '−2.0'], 0, 'Surprise divided by the standard deviation of errors: (2.10 − 2.00)/0.05 = 2.0.'],
      ['Which insider transaction is more informative?', ['open-market purchase by the CEO', 'sale by the CEO before retirement', 'receiving options', 'sale to pay tax'], 0, 'A sale may have many private reasons, whereas somebody who buys with their own money expects a rise.'],
      ['A company issuing many new shares, on average:', ['underperforms later', 'outperforms later', 'has the same return', 'is delisted'], 0, 'Management prefers to issue shares when they are dear. Buybacks show the opposite pattern.'],
      ['Pairs trading: the spread is abnormally wide. What to do?', ['buy the laggard, short the winner', 'buy the winner, short the laggard', 'buy both', 'short both'], 0, 'One bets that the spread will narrow: the one that fell behind should catch up, the one that ran ahead should fall back.'],
      ['IC doubles, breadth falls to a quarter. The information ratio:', ['does not change', 'doubles', 'halves', 'quadruples'], 0, '2 · √(1/4) = 1.'],
      ['Which is a limit to arbitrage?', ['shares cannot be borrowed for shorting', 'high liquidity', 'low trading costs', 'long investment horizon of clients'], 0, 'Without borrowed shares an overpriced share cannot be corrected. Low costs and patient clients would make arbitrage easier.'],
      ['What did market-neutral quantitative funds suffer from in August 2007?', ['simultaneous closing of crowded trades', 'a crash of the index', 'rising interest rates', 'fraud'], 0, 'Many funds held the same positions. When one had to sell, prices moved against all the others, although the index hardly changed.'],
      ['Dollar-neutral portfolio: long shares with beta 1.3, short shares with beta 0.8. Its beta is:', ['positive', 'zero', 'negative', 'impossible to tell'], 0, 'Equal amounts, but the long side reacts more strongly to the market: for each unit 1.3 − 0.8 = 0.5. Dollar-neutral does not mean beta-neutral.'],
    ],
    sum: {
      formulas: [['return', T`$r_f + \beta(R_m - r_f) + L\alpha_L + S\alpha_S$`, T`$\beta = L\beta_L - S\beta_S$`], ['accruals', T`$(\Delta CA - \Delta Cash) - (\Delta CL - \Delta STD) - D\&A$`, ''], ['SUE', T`$(EPS - \text{consensus})/\sigma$`, ''], ['fundamental law', T`$IR = IC\sqrt{BR}$`, 'independent bets']],
      mistakes: [['Beta zero = no risk.', 'Factor and sector bets, crowded trades.'], ['A short is good if it falls.', 'It is good if it does worse than the market.'], ['Every factor premium is alpha.', 'It may be compensation for risk.'], ['Known anomaly = easy money.', 'There are limits to arbitrage.']],
      terms: [['market maker', 'quotes both buying and selling prices'], ['asynchronous trading', 'news reaches related shares at different times'], ['drift after announcement', 'price movement continuing after earnings news'], ['pairs trading', 'long and short of two similar shares'], ['sector fund', 'long/short fund concentrating on one industry'], ['speculation', 'taking abnormal risk for abnormal expected return']],
      goals: [['Sources of return', '<a href="#eq-src">Part 1</a>, P1'], ['Anomalies', '<a href="#eq-anom">Part 2</a>, T2–T3, P2–P3'], ['Implementation', '<a href="#eq-build">Part 3</a>, T4–T5, P4'], ['Types of funds', '<a href="#eq-types">Part 4</a>, T1, P5']],
      note: 'Previous: <a href="#/caia1hf/relval">Relative Value Hedge Funds</a>. Next: <a href="#/caia1hf/funds">Funds of Hedge Funds</a>.',
    },
    defs: { rf: ['Riskless rate', ''], L: ['Long exposure', 'As a share of capital.'], S: ['Short exposure', 'As a share of capital, a positive number.'], Rm: ['Market return', ''], aL: ['Alpha of long positions', ''], aS: ['Alpha of short positions', 'Positive if the shares sold do worse than the market.'], b: ['Beta', ''], IR: ['Information ratio', 'Alpha divided by its volatility.'], IC: ['Information coefficient', 'Correlation between forecasts and outcomes.'], BR: ['Breadth', 'Number of independent bets a year.'], SUE: ['Standardised unexpected earnings', ''], EPS: ['Earnings per share', ''] },
    symbols: [['r_f', 'rf'], ['L', 'L'], ['S', 'S'], ['R_m', 'Rm'], ['\\alpha_L', 'aL'], ['\\alpha_S', 'aS'], ['\\beta', 'b'], ['IR', 'IR'], ['IC', 'IC'], ['BR', 'BR'], ['SUE', 'SUE'], ['EPS', 'EPS']],
    terms: [['book-to-market ratio', 'Book value divided by market value of equity.'], ['short squeeze', 'Rapid price rise as short sellers are forced to buy.'], ['prime broker', 'Bank that lends money and securities to the fund.'], ['bid–ask spread', 'Difference between the selling and the buying price.'], ['tracking error', 'Volatility of the difference from the benchmark.'], ['consensus', 'Average of analysts’ estimates.']],
  });
})();
