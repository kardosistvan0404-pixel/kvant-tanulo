/* CFA Level III · Asset Allocation · Asset Allocation with Real-World Constraints
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, rng, normal, mean, sdev, tInv, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  const INV = [
    ['Bank', 'high', 'short', 'strict capital and liquidity rules', 'government and good corporate bonds, cash'],
    ['Life insurer', 'low to medium', 'long', 'limits by asset class, risk-based capital', 'long bonds, some property and private credit'],
    ['Non-life insurer', 'high, uncertain', 'short', 'limits by asset class', 'short bonds, few shares'],
    ['Pension fund, young members', 'low', 'long', 'funding rules, accounting', 'shares, alternatives, long bonds'],
    ['Pension fund, mostly pensioners', 'high', 'medium', 'funding rules, accounting', 'intermediate bonds, few shares'],
    ['Endowment, foundation', 'low, 3 to 6% payout', 'perpetual', 'few; payout rules, tax exemption', 'shares, alternatives'],
    ['Sovereign fund', 'low (stabilisation fund: high)', 'long', 'own rules, public opinion', 'shares, infrastructure, private equity'],
    ['Individual', 'varied', 'changes with age', 'taxes', 'by goals'],
  ];
  function vizInv(root) {
    const f = frame(root, 'Who is bound by what?', 'Choose an investor.');
    const s = slider(f.ctr, { label: 'Investor', min: 1, max: 8, step: 1, value: 4, format: v => INV[v - 1][0] }, upd);
    function upd() {
      const r = INV[s.value - 1];
      f.plot.innerHTML = table(['', r[0]], [['Liquidity needs', r[1]], ['Horizon', r[2]], ['Regulation', r[3]], ['Typical assets', r[4]]]);
      f.out.innerHTML = `<span>${r[0]}: liquidity needs <b>${r[1]}</b></span>`;
      explain(f.calc, [
        ['Typical features, with many exceptions. A foundation that finances urgent research may need plenty of cash; an endowment paying half of the budget of a university cannot take the risk that its horizon would permit.', null],
        ['Plan for crises as well: then payments rise, private funds call capital, and nothing can be sold.', null],
      ]);
    }
    upd();
  }

  const vizSize = root => caseLab(root, 'Too small or too large?', 'For which investors is the plan suitable?', [
    ['A fund of 8 million wants a 15% weight in direct private equity investments, from its own team of one.', 0, '', 'No diversification, no capacity to supervise. A fund of funds or a listed substitute is possible, at a higher cost.', ['Too small', 'Too large', 'Suitable']],
    ['A fund of 300 billion wants 5% in shares of small companies in one small country.', 1, '', '15 billion: larger than the free float. It would move prices against itself.', ['Too small', 'Too large', 'Suitable']],
    ['A fund of 15 billion builds its own infrastructure team.', 2, '', 'Costs per unit are low, the team can be paid, and deals are large enough.', ['Too small', 'Too large', 'Suitable']],
    ['A family with 3 million wants to buy a fund open to qualified investors only, minimum 5 million.', 0, '', 'It does not reach the minimum. Several families could pool their money.', ['Too small', 'Too large', 'Suitable']],
    ['A fund of 90 billion invests 10% through 60 hedge funds.', 1, '', 'Positions cancel each other out: an expensive index fund with double fees.', ['Too small', 'Too large', 'Suitable']],
    ['A foundation of 40 million uses index funds and one fund of funds.', 2, '', 'Simple, fits its capacity.', ['Too small', 'Too large', 'Suitable']],
  ], ['', '', '']);

  function vizPen(root) {
    const f = frame(root, 'Pension fund: cheap or safe?', 'Assets 90, liabilities 100, 15 years. Contributions fill the gap. 600 simulations.');
    const s = slider(f.ctr, { label: 'Share weight', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Return advantage of shares', min: 0, max: 0.06, step: 0.005, value: 0.035, format: p1 }, upd);
    const Z = (() => { const R = rng(8); return Array.from({ length: 600 }, () => Array.from({ length: 15 }, () => normal(R))); })();
    const run = (w, ex) => { const C = Z.map(z => { let a = 90, l = 100, pv = 0; z.forEach((q, t) => { a *= 1 + 0.03 + w * ex + w * 0.17 * q; l *= 1.03; if (a < 0.9 * l) { const c = 0.9 * l - a; pv += c / 1.03 ** (t + 1); a += c; } }); return pv + Math.max(0, l - a) / 1.03 ** 15; }).sort((x, y) => x - y); return [mean(C), C[570]]; };
    function upd() {
      const X = linspace(0, 1, 20), A = X.map(w => run(w, e.value)), c = run(s.value, e.value), hi = Math.max(...A.map(a => a[1]), 10) * 1.08;
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 1], label: 'Share weight', format: p0 }, y: { domain: [0, hi], label: 'Present value of contributions', format: n0 }, legend: [{ label: 'average', color: C1 }, { label: 'worst 5%', color: C2 }], series: [{ type: 'line', data: X.map((x, i) => [x, A[i][0]]), color: C1, width: 3 }, { type: 'line', data: X.map((x, i) => [x, A[i][1]]), color: C2, width: 3 }, { type: 'vline', value: s.value, color: C4 }] });
      f.out.innerHTML = `<span>Average contribution: <b>${n1(c[0])}</b></span><span>Worst 5%: <b>${n1(c[1])}</b></span>`;
      explain(f.calc, [
        ['Two quantities have to be weighed: the expected present value of contributions and the risk that they rise above a limit.', null],
        ['More shares raise expected return, so for a time the average falls. But low returns can force large payments just when the company itself is doing badly.', null],
        ['Rules in this example: if the funding ratio falls below 90%, it has to be filled up to 90% at once; after 15 years up to 100%.', null],
      ]);
    }
    upd();
  }

  function vizTax(root) {
    const f = frame(root, 'After-tax return and risk', 'Only what remains counts.');
    const r = slider(f.ctr, { label: 'Return before tax', min: 0.01, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Of it, income (interest, dividends)', min: 0, max: 1, step: 0.05, value: 0.25, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Tax on income', min: 0, max: 0.5, step: 0.01, value: 0.35, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Tax on gains', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility before tax', min: 0.02, max: 0.3, step: 0.01, value: 0.16, format: p0 }, upd);
    function upd() {
      const i = r.value * d.value, c = r.value - i, n = i * (1 - a.value) + c * (1 - g.value), sn = s.value * (1 - g.value), M = r.value;
      f.plot.innerHTML = bars([{ label: 'Income left', w: i * (1 - a.value) / M * 100, color: C4, text: p2(i * (1 - a.value)) }, { label: 'Gains left', off: i * (1 - a.value) / M * 100, w: c * (1 - g.value) / M * 100, color: C1, text: p2(c * (1 - g.value)) }, { label: 'Tax', off: n / M * 100, w: (r.value - n) / M * 100, color: C2, text: p2(r.value - n) }]);
      f.out.innerHTML = `<span>Return after tax: <b>${p2(n)}</b></span><span>Volatility after tax: <b>${p1(sn)}</b></span><span>Effective tax: ${p0(1 - n / r.value)}</span>`;
      explain(f.calc, [
        ['Return after tax:', T`${P(r.value, 1)}\cdot\left[${F(d.value, 2)}\cdot(1 - ${F(a.value, 2)}) + ${F(1 - d.value, 2)}\cdot(1 - ${F(g.value, 2)})\right] = ${P(n, 2)}`],
        ['Volatility after tax: the state shares in gains, and through deduction of losses in losses as well.', T`${P(s.value, 0)}\cdot(1 - ${F(g.value, 2)}) = ${P(sn, 1)}`],
        ['Correlations are not changed by tax. The optimiser should be given after-tax returns and volatilities.', null],
      ]);
    }
    upd();
  }

  function vizLoc(root) {
    const f = frame(root, 'Which asset in which account?', 'Half of the money is in a taxable account, half in a tax-deferred one (taxed only at withdrawal). 50% shares, 50% bonds, before tax.');
    const y = slider(f.ctr, { label: 'Bond yield', min: 0.01, max: 0.08, step: 0.005, value: 0.045, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Return on shares (all price gain)', min: 0.02, max: 0.12, step: 0.005, value: 0.07, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Tax on interest and withdrawal', min: 0, max: 0.5, step: 0.01, value: 0.4, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Tax on gains', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 25, format: n0 }, upd);
    function upd() {
      const N = n.value, sh = x => 100 * (1 + (x) ), gT = 100 * ((1 + s.value) ** N * (1 - g.value) + g.value), bT = 100 * (1 + y.value * (1 - a.value)) ** N, gD = 100 * (1 + s.value) ** N * (1 - a.value), bD = 100 * (1 + y.value) ** N * (1 - a.value), good = gT + bD, bad = bT + gD, M = Math.max(good, bad);
      f.plot.innerHTML = bars([{ label: 'Bonds in the deferred, shares in the taxable', w: good / M * 100, color: good >= bad ? C3 : C2, text: n0(good) }, { label: 'The other way round', w: bad / M * 100, color: good >= bad ? C2 : C3, text: n0(bad) }]);
      f.out.innerHTML = `<span>Difference after tax: <b>${n0(good - bad)}</b> on 200 invested</span>`;
      explain(f.calc, [
        ['Shares in the taxable account: tax is due only at the end, on the gain.', T`100\cdot\left[${F(1 + s.value, 3)}^{${N}}\cdot(1 - ${F(g.value, 2)}) + ${F(g.value, 2)}\right] = ${n0(gT)}`],
        ['Bonds in the deferred account: grow untaxed, everything is taxed at withdrawal.', T`100\cdot ${F(1 + y.value, 3)}^{${N}}\cdot(1 - ${F(a.value, 2)}) = ${n0(bD)}`],
        ['Bonds in the taxable account: interest is taxed every year.', T`100\cdot(1 + ${P(y.value, 1)}\cdot ${F(1 - a.value, 2)})^{${N}} = ${n0(bT)}`],
        ['Shares in the deferred account:', T`100\cdot ${F(1 + s.value, 3)}^{${N}}\cdot(1 - ${F(a.value, 2)}) = ${n0(gD)}`],
        ['Rule: what is taxed heavily every year belongs in the account that shelters it. Money for emergencies is an exception, as it must be available.', null],
      ]);
    }
    upd();
  }

  function vizVal(root) {
    const f = frame(root, 'What is the true allocation?', 'Shares: 400 thousand in the taxable account. Bonds: 600 thousand in the tax-deferred one.');
    const b = slider(f.ctr, { label: 'Purchase price of the shares, thousand', min: 50, max: 600, step: 10, value: 150, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Tax on gains', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Tax on withdrawal', min: 0, max: 0.5, step: 0.01, value: 0.35, format: p0 }, upd);
    function upd() {
      const S = 400 - (400 - b.value) * g.value, B = 600 * (1 - a.value), w = S / (S + B);
      f.plot.innerHTML = bars([{ label: 'Shares, before tax', w: 40, color: MUTED, text: '40%' }, { label: 'Shares, after tax', w: w * 100, color: C1, text: p1(w) }]);
      f.out.innerHTML = `<span>Shares after tax: <b>${n0(S)}</b></span><span>Bonds after tax: <b>${n0(B)}</b></span>`;
      explain(f.calc, [
        ['Shares: the embedded tax on the gain is deducted.', T`400 - (400 - ${b.value})\cdot ${F(g.value, 2)} = ${n0(S)}`],
        ['Deferred account: a part of it belongs to the tax office.', T`600\cdot(1 - ${F(a.value, 2)}) = ${n0(B)}`],
        ['True share weight:', T`\frac{${n0(S)}}{${n0(S)} + ${n0(B)}} = ${P(w, 1)}`],
        ['If the sale comes only later, the present value of the tax has to be deducted, not its full amount.', null],
      ]);
    }
    upd();
  }

  function vizBand(root) {
    const f = frame(root, 'Rebalancing corridor with tax', 'If tax takes part of the movement, a wider corridor represents the same risk.');
    const w = slider(f.ctr, { label: 'Target weight', min: 0.1, max: 0.8, step: 0.05, value: 0.5, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Corridor without tax, ±', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.5, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const x = c.value / (1 - t.value), lo = Math.max(0, w.value - x), hi = Math.min(1, w.value + x);
      f.plot.innerHTML = bars([{ label: 'Without tax', off: Math.max(0, w.value - c.value) * 100, w: (Math.min(1, w.value + c.value) - Math.max(0, w.value - c.value)) * 100, color: MUTED, text: `${p1(Math.max(0, w.value - c.value))} to ${p1(w.value + c.value)}` }, { label: 'With tax', off: lo * 100, w: (hi - lo) * 100, color: C1, text: `${p1(lo)} to ${p1(hi)}` }]);
      f.out.innerHTML = `<span>Corridor with tax: <b>±${p1(x)}</b></span>`;
      explain(f.calc, [
        ['Divide by (1 − tax):', T`\frac{${P(c.value, 0)}}{1 - ${F(t.value, 2)}} = ${P(x, 2)}`],
        ['Do not confuse: volatility is <i>multiplied</i> by (1 − t), the corridor is <i>divided</i> by it.', null],
      ]);
    }
    upd();
  }

  function vizTaa(root) {
    const f = frame(root, 'Has tactical allocation succeeded?', 'Excess return over the strategic allocation. Skill or luck?');
    const m = slider(f.ctr, { label: 'Average excess return a year', min: -0.02, max: 0.04, step: 0.001, value: 0.008, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the excess', min: 0.005, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 3, max: 40, step: 1, value: 10, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Extra costs and taxes a year', min: 0, max: 0.02, step: 0.001, value: 0.003, format: p1 }, upd);
    function upd() {
      const x = m.value - c.value, ir = x / s.value, t = ir * Math.sqrt(n.value), cr = tInv(0.975, n.value - 1), need = ir > 0 ? (2 / ir) ** 2 : Infinity, M = Math.max(cr, Math.abs(t)) * 1.05;
      f.plot.innerHTML = bars([{ label: 't statistic', w: Math.max(0, t) / M * 100, color: t > cr ? C3 : C4, text: n2(t) }, { label: 'Critical value (5%)', w: cr / M * 100, color: MUTED, text: n2(cr) }]);
      f.out.innerHTML = `<span>Information ratio after costs: <b>${n2(ir)}</b></span><span>${t > cr ? '<b>Significant</b>' : 'Not proven'}</span><span>Years needed: <b>${need < 1000 ? n0(need) : 'more than 1,000'}</b></span>`;
      explain(f.calc, [
        ['After costs:', T`${P(m.value, 1)} - ${P(c.value, 1)} = ${P(x, 1)}`],
        ['Information ratio and t statistic:', T`\frac{${P(x, 1)}}{${P(s.value, 1)}}\cdot\sqrt{${n.value}} = ${F(t, 2)}`],
        ['Another test: does the portfolio lie above or below the efficient frontier of the strategic classes? And attribution shows which decision brought the result.', null],
      ]);
    }
    upd();
  }

  function vizMom(root) {
    const f = frame(root, 'Moving averages: a systematic signal', 'If the short average crosses above the long one, we overweight.');
    const a = slider(f.ctr, { label: 'Short average, months', min: 1, max: 9, step: 1, value: 3, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Long average, months', min: 10, max: 24, step: 1, value: 12, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Persistence of trends', min: 0, max: 0.6, step: 0.05, value: 0.35, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Cost of a change', min: 0, max: 0.01, step: 0.001, value: 0.002, format: p1 }, upd);
    let seed = 7; button(f, 'New market', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), X = [100]; let e = 0; const r = [];
      for (let t = 0; t < 240; t++) { e = c.value * e + Math.sqrt(1 - c.value ** 2) * normal(R); r.push(0.005 + 0.04 * e); X.push(X[t] * (1 + r[t])); }
      const ma = (t, n) => { let s = 0; for (let i = 0; i < n; i++) s += X[t - i]; return s / n; }; let v = 100, pos = 0, ch = 0, B = 100; const V = [[24, 100]], H = [[24, 100]];
      for (let t = 24; t < 240; t++) { const w = ma(t, a.value) > ma(t, b.value) ? 1 : 0; if (w !== pos) { ch++; v *= 1 - k.value; pos = w; } v *= 1 + (pos ? 1.3 : 0.7) * r[t] + (pos ? -0.3 : 0.3) * 0.002; B *= 1 + r[t]; V.push([t + 1, v]); H.push([t + 1, B]); }
      const y = [...V, ...H].map(q => q[1]);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [24, 240], label: 'Month', format: n0 }, y: { domain: [0, Math.max(...y) * 1.05], label: 'Value', format: n0 }, legend: [{ label: 'strategic weight', color: MUTED }, { label: 'with the signal', color: C1 }], series: [{ type: 'line', data: H, color: MUTED, width: 2 }, { type: 'line', data: V, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>With the signal: <b>${n0(v)}</b></span><span>Without: <b>${n0(B)}</b></span><span>Changes: <b>${ch}</b></span>`;
      explain(f.calc, [
        ['Overweight: 130% of the class, underweight: 70%; the difference is borrowed or kept in cash.', null],
        ['Set persistence to zero, and press the button several times: the signal is then useless, only costs remain. Momentum works only if trends really continue.', null],
      ]);
    }
    upd();
  }

  const vizBias = root => caseLab(root, 'Which bias, and what helps?', 'Six distortions of asset allocation.', [
    ['After the shares fell by 15% the client wants to sell everything, though the goal is 20 years away.', 0, '', 'Goals-based sub-portfolios help: essential goals are safe, so the rest may fluctuate.', ['Loss aversion', 'Framing', 'Mental accounting']],
    ['A trustee, whose market call was successful last year, wants a tactical move every month.', 1, '', 'Remedy: start from the global market portfolio, formal approval for departures.', ['Availability', 'Illusion of control', 'Loss aversion']],
    ['The client keeps 30,000 “for a holiday” at 1%, while paying 14% on a credit card.', 2, '', 'Money has no label. Look at the whole balance sheet.', ['Framing', 'Recency', 'Mental accounting']],
    ['Technology shares rose for five years, so their target weight should be doubled.', 1, '', 'Remedy: strong governance, objective process, long-term expectations.', ['Mental accounting', 'Recency (representativeness)', 'Illusion of control']],
    ['Given volatility, the client chose plan A; shown the probability of running out of money, plan B.', 0, '', 'Remedy: show several measures: volatility, VaR, CVaR, shortfall probability.', ['Framing', 'Availability', 'Loss aversion']],
    ['80% of the shares are from the home market, “because I know those companies”.', 2, '', 'Familiarity, home bias. Remedy: start from global weights.', ['Loss aversion', 'Illusion of control', 'Availability']],
  ], ['', '', '']);

  KT.chapter({
    id: 'cfa3aa/constraints', level: 'III',
    kicker: 'CFA Level III · Asset Allocation',
    title: 'Asset Allocation with Real-World Constraints',
    lead: 'The optimiser suggests: 25% private equity, 30% bonds. But the client pays tax, needs money in three years, the law does not allow it, and is frightened. This chapter is about what happens between the ideal portfolio and the real one.',
    tex: T`r_{at} = r\left[\htmlClass{c-beta}{p_d(1 - t_d)} + \htmlClass{c-prem}{p_a(1 - t_{cg})}\right]`,
    legend: [['c-beta', 'income after tax'], ['c-prem', 'price gain after tax']],
    story: [
      ['rc-con', '<rect x="20" y="12" width="80" height="42" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="33" r="12" fill="var(--hero-accent)"/><path d="M34 12 V54 M86 12 V54" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'Constraints', 'Size, liquidity, time, rules'],
      ['rc-tax', '<circle cx="60" cy="32" r="22" fill="currentColor" opacity=".45"/><path d="M60 32 L60 10 A22 22 0 0 1 81 39 Z" fill="var(--hero-accent)"/>', 'Taxes', 'Return, risk, location'],
      ['rc-taa', '<path d="M12 34 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/><path d="M12 34 H34 V20 H56 V44 H78 V26 H108" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Changes', 'Strategic and tactical'],
      ['rc-bias', '<circle cx="60" cy="30" r="20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M52 24 C52 14 68 14 68 24 C68 30 60 30 60 37" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="60" cy="44" r="2.5" fill="var(--hero-accent)"/>', 'Behaviour', 'Six biases, their remedies'],
    ],
    secs: [
      ['rc-theory', 'Theory', 'Theory: why does reality differ from the optimum?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Constraint</b><p>Something outside return and risk that narrows the choice.</p></div>
<div><b>Economies of scale</b><p>Larger wealth, lower cost per unit, up to a point.</p></div>
<div><b>Illiquidity premium</b><p>Extra return for not being able to sell.</p></div>
<div><b>Taxable account</b><p>Tax every year on income, at sale on gains.</p></div>
<div><b>Tax-deferred account</b><p>Tax only at withdrawal.</p></div>
<div><b>Tax-exempt account</b><p>Tax before payment in, none afterwards.</p></div>
<div><b>Cost basis</b><p>Purchase price from which the gain is calculated.</p></div>
<div><b>Tactical allocation</b><p>Short-term departure from the strategic weights.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>From the 1980s <b>David Swensen</b> built up at the endowment of Yale University a portfolio with few listed shares and bonds and many private funds, with excellent results. Many copied it, without the size, the access and the patience. In autumn 2008 several universities, among them Harvard, had to borrow money, because private funds were calling capital, while the shares, which could be sold, had halved. The model was not bad: it did not suit their constraints. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Constraints are not a nuisance after the optimisation, but its input. Two investors with the same expectations and the same risk aversion hold different portfolios if one pays tax and the other does not.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Today’s rules remain.</b> Tax rates and investment limits change; plans made for decades should bear this.</p>
<p><b>2. Losses can be offset.</b> Only then does tax reduce risk symmetrically.</p>
<p><b>3. Short-term returns can be forecast.</b> Tactical allocation relies on this. It is much debated.</p>
<p><b>4. The client is patient.</b> If not, a theoretically worse, but bearable portfolio is better.</p>
</div>`],
      ['rc-con', 'Constraints', 'Size, liquidity, horizon, regulation', T`
<viz size>
<viz inv>
<h3>Horizon</h3>
<ul>
<li><b>Human capital</b> decreases with age, so the share weight of financial wealth usually falls.</li>
<li><b>The nature of liabilities changes:</b> a young pension fund holds long bonds and shares, a mature one intermediate and short bonds.</li>
<li><b>Priorities shift:</b> when essential goals are fulfilled, the remaining money may take more risk, even in old age.</li>
</ul>
<viz pen>
<div class="box key"><b>Regulation in one sentence each.</b> Insurer: capital requirement and limits by class, bonds dominate. Pension fund: funding, tax and accounting rules. Endowment: payout and tax exemption. Sovereign fund: own statute, pressure of public opinion.</div>`],
      ['rc-tax', 'Taxes', 'Taxes in allocation and rebalancing', T`
<viz tax>
<div class="fgrid">
<div class="fcard"><span class="flabel">Return after tax</span>$$\footnotesize r_{at} = p_d r(1 - t_d) + p_a r(1 - t_{cg})$$</div>
<div class="fcard"><span class="flabel">Volatility after tax</span>$$\sigma_{at} = \sigma(1 - t)$$</div>
<div class="fcard"><span class="flabel">Corridor after tax</span>$$c_{at} = \frac{c}{1 - t}$$</div>
</div>
<viz val>
<viz loc>
<viz band>
<h3>How can we rebalance with little tax?</h3>
<ol class="steps">
<li><b>In the tax-free accounts first</b><p>Trading there has no tax.</p></li>
<li><b>With new money</b><p>Contributions and dividends go to the underweight class.</p></li>
<li><b>By harvesting losses</b><p>A realised loss reduces the tax on gains.</p></li>
<li><b>Only then by selling at a profit</b><p>If possible, the papers with the highest cost basis.</p></li>
</ol>`],
      ['rc-taa', 'Changes', 'Changing the strategic allocation, tactical departures', T`
<table class="t"><tr><th>What has changed?</th><th>Example</th><th>Consequence</th></tr>
<tr><td>Goals</td><td>the sponsor firm closes its pension plan; the client marries</td><td>new strategic allocation</td></tr>
<tr><td>Constraints</td><td>smaller donations, new law, new liquidity need</td><td>new strategic allocation</td></tr>
<tr><td>Beliefs</td><td>long-term expected returns have changed lastingly</td><td>new strategic allocation</td></tr>
<tr><td>Short-term market view</td><td>shares seem expensive this year</td><td>tactical shift within the ranges</td></tr></table>
<p>The allocation should be reviewed yearly even without a reason. A glide path (planned change with age) is not tactical allocation: it was decided in advance.</p>
<viz taa>
<table class="t"><tr><th></th><th>Discretionary</th><th>Systematic</th></tr>
<tr><td>Basis</td><td>judgement on macro, valuation and sentiment data</td><td>rules: value and momentum signals</td></tr>
<tr><td>Examples of signals</td><td>credit spreads, P/E against its mean; margin borrowing, short interest, volatility index</td><td>dividend yield, Shiller earnings yield, interest rate difference of currencies, roll yield; trend of 12 months, moving averages</td></tr>
<tr><td>Weakness</td><td>depends on a person, hard to check</td><td>the pattern may disappear</td></tr></table>
<viz mom>`],
      ['rc-bias', 'Behaviour', 'Behavioural biases in asset allocation', T`
<viz bias>
<table class="t"><tr><th>Bias</th><th>How it shows</th><th>Remedy</th></tr>
<tr><td>Loss aversion</td><td>selling after a fall</td><td>goals-based plan, shortfall risk</td></tr>
<tr><td>Illusion of control</td><td>frequent trading, concentration, own forecasts</td><td>global portfolio as a base, formal review</td></tr>
<tr><td>Mental accounting</td><td>money in “drawers”</td><td>total balance sheet</td></tr>
<tr><td>Recency</td><td>chasing past winners</td><td>governance, objective process</td></tr>
<tr><td>Framing</td><td>decision depends on presentation</td><td>several risk measures together</td></tr>
<tr><td>Availability</td><td>vivid memories, familiar papers, comparison with other investors</td><td>global weights, long data</td></tr></table>
<div class="box key"><b>Goals-based is not mental accounting.</b> There the division is a tool: by priority, horizon and probability, looking at the whole. In mental accounting it is an accident.</div>
<p><b>Good governance</b> is the common remedy: responsibilities by skill, documented process for the policy statement and the allocation, regular reports against goals.</p>`],
      ['rc-prac', 'In practice', 'How is it done in practice? From the ideal to the real', T`
<ol class="steps">
<li><b>Ideal portfolio</b><span class="who">optimiser</span><p>40% shares, 25% bonds, 25% private equity, 10% property.</p></li>
<li><b>Size</b><span class="who">adviser</span><p>Wealth 6 million: private equity only through funds, at most 10%.</p></li>
<li><b>Liquidity</b><p>800 thousand needed in two years for a house: short bonds.</p></li>
<li><b>Tax</b><p>New calculation with after-tax returns: municipal instead of corporate bonds.</p></li>
<li><b>Location</b><p>Bonds and property funds into the pension account, shares into the taxable one.</p></li>
<li><b>Behaviour</b><p>In 2020 they sold at the bottom. Share weight 45% instead of 55%: one that they can bear.</p></li>
<li><b>Result</b><p>45% shares, 35% bonds, 10% private equity, 10% property. Not optimal on paper, but it will be kept.</p></li>
</ol>`],
    ],
    viz: { inv: vizInv, size: vizSize, pen: vizPen, tax: vizTax, val: vizVal, loc: vizLoc, band: vizBand, taa: vizTaa, mom: vizMom, bias: vizBias },
    qa: [
      ['How does the size of the portfolio affect asset allocation?', 'Small funds lack expertise, minimum amounts and diversification in complex classes, so they use pooled vehicles. Large ones have lower unit costs and better access to private markets. Very large ones, however, have limited capacity in small niches, where their trades move prices, and may be hindered by complex organisation.', ['minimum, expertise', 'economies of scale', 'capacity limit']],
      ['How should taxes be taken into account in optimisation?', 'After-tax expected returns and volatilities should be used; correlations do not change. Market values have to be adjusted for embedded tax. Assets taxed heavily every year should be placed in tax-advantaged accounts, and rebalancing corridors may be wider.', ['after-tax input', 'embedded tax', 'asset location']],
      ['When should the strategic asset allocation be changed?', 'If goals, constraints or long-term beliefs change significantly. A short-term market opinion is not a reason; that belongs to tactical allocation within permitted ranges. A yearly review is advisable even without a visible reason.', ['goals', 'constraints', 'beliefs']],
      ['Compare discretionary and systematic tactical allocation.', 'The discretionary form relies on the judgement of the manager, who weighs macroeconomic, valuation and sentiment indicators. The systematic form follows signals which have been persistent in the past, chiefly value and momentum. Both are measured against the strategic allocation, with information ratio, efficient frontier or attribution, and both carry additional costs and concentration.', ['judgement', 'signals', 'measured against SAA']],
      ['How does goals-based investing mitigate loss aversion?', 'Essential goals are assigned to a cautious sub-portfolio with a high probability of success. A fall in the aspirational sub-portfolio does not endanger these, so the client can bear it more easily and does not sell. Risk is expressed as shortfall probability, which is easier to understand than volatility.', ['priority', 'cautious sub-portfolio', 'shortfall']],
    ],
    probs: [
      ['Calculate after-tax inputs (4 points)', 'Share: return 9%, of it 2 points are dividends. Dividend tax 25%, capital gains tax 18%, volatility 20%. Corporate bond: 6% interest, taxed at 40%.', [
        ['Shares', T`$$2\cdot 0.75 + 7\cdot 0.82 = 7.24\%$$`],
        ['Volatility', T`$$20\%\cdot 0.82 = 16.4\%$$`],
        ['Bond', T`$$6\cdot 0.6 = 3.6\%$$`]]],
      ['Determine the corridor (3 points)', 'The corridor of a tax-exempt fund for shares is 60 ± 4%. What is the equivalent for an investor taxed at 20%?', [
        ['Width', T`$$4/0.8 = 5\%$$`],
        ['Corridor', '55 to 65%.'],
        ['Reason', 'After-tax volatility is lower, so the same departure in weight means less risk.']]],
      ['Recommend the location (4 points)', 'An investor has 500 thousand each in a taxable and a tax-deferred account, and wants half shares (low dividends, long holding) and half high-yield bonds. Recommend, and state one exception.', [
        ['Recommendation', 'High-yield bonds in the deferred account, shares in the taxable one.'],
        ['Reason', 'Interest would be taxed every year at the highest rate; the tax on share gains is lower and can be postponed.'],
        ['Exception', 'Reserves for the near future should stay in the taxable account, because withdrawal from the other may be penalised.']]],
      ['Evaluate the tactical allocation (4 points)', 'In 16 years the tactical portfolio returned on average 0.9% above the strategic one, with a tracking error of 2.4%. Extra costs, not yet deducted: 0.3%.', [
        ['After costs', T`$$0.9 - 0.3 = 0.6\%,\qquad IR = 0.25$$`],
        ['t statistic', T`$$0.25\cdot 4 = 1.0$$ not significant.`],
        ['Conclusion', 'Skill is not proven. For t = 2 it would have to last 64 years with the same information ratio.']]],
      ['Identify biases (4 points)', 'Oskar sold his shares in March 2020, but since then has bought only technology shares, “because they always rise”. He keeps his bonus separately in a savings account at 0.5%, though he has a loan at 9%.', [
        ['1.', 'Loss aversion: sale after the fall.'],
        ['2.', 'Recency: extrapolating recent returns.'],
        ['3.', 'Mental accounting: bonus separately, instead of repaying the loan.'],
        ['Remedy', 'A goals-based plan with an overview of the whole balance sheet, and rebalancing rules agreed in advance.']]],
    ],
    vignette: '<p><b>Case.</b> Femke Danso is adviser to three clients. The Orrin foundation has 25 million; its chairman read about the results of a large university, and wants 50% in direct private equity. The foundation gives 5% a year to a hospital, whose operation depends on this money.</p><p>Client Lucas is taxed at 40% on interest and 20% on gains. He has 300 thousand in shares in a taxable account (purchase price 100 thousand) and 400 thousand in bonds in a tax-deferred account. He is considering a corporate bond at 5% and a share fund with an expected return of 8%, all from price gains, and a volatility of 18%. His corridor without tax would be ±6%.</p><p>The third client, a pension fund, allows departures of ±5%. Its manager overweighted emerging shares last quarter, and proposes to raise the strategic target permanently, “because the momentum is strong”.</p>',
    mcq: [
      ['The main objection to the plan of the Orrin foundation:', ['size and liquidity', 'too short horizon', 'too low return'], 0, 'With 25 million the foundation neither gets access to the best funds nor can it afford the staff, and tied-up money endangers the yearly payment.'],
      ['The ability of the foundation to bear risk:', ['is reduced by the dependence of the hospital', 'is unlimited, as its horizon is perpetual', 'depends only on the chairman’s will'], 0, 'The hospital needs the 5% in bad years as well. An unlimited horizon helps only if payments could be reduced in between.'],
      ['After-tax return of the corporate bond for Lucas:', ['3.0%', '4.0%', '2.0%'], 0, 'Interest is taxed yearly at 40%: 5% · 0.6 = 3.0%.'],
      ['After-tax return and volatility of the share fund:', ['6.4% and 14.4%', '6.4% and 18%', '4.8% and 10.8%'], 0, 'Both times 0.8.'],
      ['The after-tax value of the shares in the taxable account:', ['260 thousand', '240 thousand', '300 thousand'], 0, '300 − 0.2·200.'],
      ['Lucas’s true (after-tax) share weight:', ['52%', '43%', '60%'], 0, '260/(260 + 240).'],
      ['Lucas’s after-tax corridor for shares:', ['±7.5%', '±4.8%', '±6%'], 0, '6/0.8.'],
      ['The corporate bond should be placed:', ['in the tax-deferred account', 'in the taxable account', 'in either, it makes no difference'], 0, 'Interest is taxed heavily, so protection helps most there. Shares benefit from the lower rate on gains and from deferral anyway.'],
      ['The overweighting of emerging shares is:', ['tactical allocation', 'strategic allocation', 'rebalancing'], 0, 'A temporary deviation from the strategic weights within permitted bounds in order to gain is tactical allocation.'],
      ['The proposal to raise the strategic target:', ['is unfounded, because short-term momentum does not change it', 'is well founded', 'is only possible with derivatives'], 0, 'The strategic target follows from objectives, constraints and long-term expectations. One good quarter changes none of these.'],
      ['The manager’s proposal is mostly influenced by:', ['recency bias', 'loss aversion', 'mental accounting'], 0, 'Recent results are extrapolated into the future and given too much weight.'],
      ['A systematic value signal for shares is:', ['Shiller’s earnings yield', 'the 12-month return', 'a crossing of moving averages'], 0, 'The other two are momentum.'],
    ],
    sum: {
      formulas: [['return after tax', T`$p_d r(1 - t_d) + p_a r(1 - t_{cg})$`, 'by source of the return'], ['volatility after tax', T`$\sigma(1 - t)$`, 'multiply'], ['corridor after tax', T`$c/(1 - t)$`, 'divide'], ['value after tax, gain', T`$V - t(V - B)$`, 'B: cost basis'], ['value after tax, deferred account', T`$V(1 - t)$`, ''], ['test of tactical allocation', T`$t = IR\sqrt{n}$`, '']],
      mistakes: [['Tax changes the correlation.', 'It does not.'], ['Endless horizon = maximum risk.', 'Not if others live on the money.'], ['A strong market is a reason to change the strategic weights.', 'Only goals, constraints, lasting beliefs.'], ['Shares into the deferred account, because their return is higher.', 'What is taxed most heavily belongs there.']],
      terms: [['asset location', 'which asset in which account'], ['tax loss harvesting', 'realising losses to offset gains'], ['short interest', 'number of shares sold short'], ['roll yield', 'return from the slope of the futures curve'], ['capital call', 'private fund asks for the promised money'], ['commingled vehicle', 'pooled fund of several investors']],
      goals: [['Size, liquidity, horizon, regulation', '<a href="#rc-con">Part 1</a>, T1'], ['Taxes in allocation and rebalancing', '<a href="#rc-tax">Part 2</a>, T2, P1–P3'], ['Revising the strategic allocation, tactical shifts', '<a href="#rc-taa">Part 3</a>, T3–T4, P4'], ['Behavioural biases', '<a href="#rc-bias">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3aa/principles">Principles of Asset Allocation</a>. Next: <a href="#/cfa3pc/equity">Overview of Equity Portfolio Management</a>. Biases in detail: <a href="#/cfa1pm/biases">The Behavioral Biases of Individuals</a>.',
    },
    defs: { R: ['Return after tax', ''], r: ['Return before tax', ''], pd: ['Share of income in the return', 'Dividends, interest.'], pa: ['Share of price gain in the return', ''], td: ['Tax on income', ''], tg: ['Tax on capital gains', ''], sa: ['Volatility after tax', ''], s: ['Volatility before tax', ''], t: ['Tax rate', ''], ca: ['Corridor after tax', ''], c: ['Corridor without tax', ''], V: ['Market value', ''], B: ['Cost basis', 'Purchase price.'] },
    symbols: [['r_{at}', 'R'], ['r', 'r'], ['p_d', 'pd'], ['p_a', 'pa'], ['t_d', 'td'], ['t_{cg}', 'tg'], [T`\sigma_{at}`, 'sa'], [T`\sigma`, 's'], ['t', 't'], ['c_{at}', 'ca'], ['c', 'c'], ['V', 'V'], ['B', 'B']],
    terms: [['glide path', 'Planned change of weights with age.'], ['funding ratio', 'Assets / liabilities.'], ['municipal', 'Issued by a city or region, often tax-free.'], ['tracking error', 'Volatility of the difference from the benchmark.'], ['free float', 'Shares that can actually be bought on the market.'], ['Shiller earnings yield', 'Average real earnings of ten years divided by the price.'], ['policy statement', 'Written goals and constraints of the investor.']],
  });
})();
