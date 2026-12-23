/* CFA Level III · Asset Allocation · Overview of Asset Allocation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, normCdf } = KT.tools;

  function vizLife(root) {
    const f = frame(root, 'Economic balance sheet through life', 'Human capital: present value of future salaries. It shrinks with time, while savings grow.');
    const a = slider(f.ctr, { label: 'Age', min: 25, max: 70, step: 1, value: 30, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Salary, thousand a year', min: 20, max: 150, step: 5, value: 50, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Saving rate', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Bond-like part of human capital', min: 0, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Shares in the whole wealth', min: 0.1, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const H = x => x >= 65 ? 0 : w.value * (1 - 1.03 ** -(65 - x)) / 0.03, FC = []; let v = 10; for (let x = 25; x <= 70; x++) { FC.push([x, v]); v = v * 1.04 + (x < 65 ? w.value * s.value : -w.value * 0.4); }
      const fc = Math.max(0, FC[a.value - 25][1]), h = H(a.value), tot = fc + h, inH = h * (1 - b.value), want = e.value * tot, x = fc > 0 ? (want - inH) / fc : 0, xc = Math.max(0, Math.min(1, x)), hi = Math.max(H(25), ...FC.map(q => q[1])) * 1.05;
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [25, 70], label: 'Age', format: n0 }, y: { domain: [0, hi], label: 'Thousand', format: n0 }, legend: [{ label: 'human capital', color: C4 }, { label: 'financial wealth', color: C1 }], series: [{ type: 'line', data: linspace(25, 70, 90).map(q => [q, H(q)]), color: C4, width: 3 }, { type: 'line', data: FC.map(q => [q[0], Math.max(0, q[1])]), color: C1, width: 3 }, { type: 'vline', value: a.value, color: MUTED }] });
      f.out.innerHTML = `<span>Human capital: <b>${n0(h)}</b></span><span>Financial wealth: <b>${n0(fc)}</b></span><span>Shares within financial wealth: <b>${p0(xc)}</b>${x > 1 ? ' (would need more than 100%)' : x < 0 ? ' (too many even with zero)' : ''}</span>`;
      explain(f.calc, [
        ['Human capital, discounted at 3%, until 65:', T`${w.value}\cdot\frac{1 - 1.03^{-${Math.max(0, 65 - a.value)}}}{0.03} = ${n0(h)}`],
        ['Of this the share-like part:', T`${P(1 - b.value, 0)}\cdot ${n0(h)} = ${n0(inH)}`],
        ['Target for the whole wealth:', T`${P(e.value, 0)}\cdot ${n0(tot)} = ${n0(want)}`],
        ['The difference has to come from financial wealth:', T`\frac{${n0(want)} - ${n0(inH)}}{${n0(fc)}} = ${P(x, 0)}`],
        ['This is why target-date funds sell shares as we grow older. For a stockbroker, whose salary moves with the market, the opposite conclusion follows: fewer shares.', null],
      ]);
    }
    upd();
  }

  function vizLiab(root) {
    const f = frame(root, 'The same portfolio, two kinds of risk', 'Assets 105, pension liabilities 100, with a duration of 14. What happens if yields fall?');
    const b = slider(f.ctr, { label: 'Bonds in the portfolio', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const D = slider(f.ctr, { label: 'Duration of the bonds', min: 1, max: 25, step: 1, value: 6, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Change of yields', min: -0.02, max: 0.02, step: 0.0025, value: -0.01, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Return on shares', min: -0.4, max: 0.3, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const dA = 105 * (b.value * -D.value * d.value + (1 - b.value) * s.value), dL = 100 * -14 * d.value, A = 105 + dA, L = 100 + dL, sg = 0.16, sy = 0.009, vA = Math.sqrt(((1 - b.value) * sg) ** 2 + (b.value * D.value * sy) ** 2) * 105, vS = Math.sqrt(((1 - b.value) * sg * 105) ** 2 + ((105 * b.value * D.value - 1400) * sy) ** 2), M = Math.max(A, L, 1);
      f.plot.innerHTML = bars([{ label: 'Assets', w: Math.max(0, A) / M * 100, color: C1, text: n1(A) }, { label: 'Liabilities', w: Math.max(0, L) / M * 100, color: C2, text: n1(L) }]);
      f.out.innerHTML = `<span>Surplus: <b>${n1(A - L)}</b> (was 5.0)</span><span>Funded ratio: <b>${p0(A / L)}</b></span><span>Volatility of assets: ${n1(vA)}, of the surplus: <b>${n1(vS)}</b></span>`;
      explain(f.calc, [
        ['Change of assets:', T`105\cdot\left[${P(b.value, 0)}\cdot(-${D.value})\cdot(${P(d.value, 2)}) + ${P(1 - b.value, 0)}\cdot(${P(s.value, 0)})\right] = ${F(dA, 1)}`],
        ['Change of liabilities:', T`100\cdot(-14)\cdot(${P(d.value, 2)}) = ${F(dL, 1)}`],
        ['The asset-only investor calls cash and short bonds safe. For a pension fund they are risky, because they do not move with the liabilities. Look for the bond weight and duration with which the volatility of the surplus is smallest.', null],
      ]);
    }
    upd();
  }

  function vizGoals(root) {
    const f = frame(root, 'Goals-based: a portfolio for each goal', 'Three goals, three horizons, three certainties. Wealth: 2 million.');
    const p1s = slider(f.ctr, { label: 'Certainty of the livelihood (8 years, 700 thousand)', min: 0.5, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const p2s = slider(f.ctr, { label: 'Certainty of the holiday home (12 years, 500 thousand)', min: 0.5, max: 0.99, step: 0.01, value: 0.8, format: p0 }, upd);
    const p3s = slider(f.ctr, { label: 'Certainty of the donation (25 years, 1.5 million)', min: 0.5, max: 0.99, step: 0.01, value: 0.6, format: p0 }, upd);
    const PF = [['cautious', 0.032, 0.03], ['balanced', 0.05, 0.08], ['growth', 0.066, 0.13]];
    const zi = KT.tools.normInv;
    function upd() {
      const G = [['Livelihood', 700, 8, p1s.value], ['Holiday home', 500, 12, p2s.value], ['Donation', 1500, 25, p3s.value]].map(g => { const c = PF.map(q => [q[0], q[1] - zi(g[3]) * q[2] / Math.sqrt(g[2])]).sort((x, y) => y[1] - x[1])[0]; return [...g, c[0], c[1], g[1] / (1 + c[1]) ** g[2]]; }), tot = G.reduce((s, g) => s + g[6], 0);
      f.plot.innerHTML = table(['Goal', 'Amount', 'Certainty', 'Portfolio', 'Return achieved with this certainty', 'Money needed now'], G.map(g => [g[0], n0(g[1]), p0(g[3]), g[4], p1(g[5]), n0(g[6])]));
      f.out.innerHTML = `<span>Needed: <b>${n0(tot)} thousand</b></span><span>${tot <= 2000 ? `Surplus: <b>${n0(2000 - tot)}</b>` : `Missing: <b>${n0(tot - 2000)}</b>: a goal or a certainty has to be lowered`}</span>`;
      const g = G[0], q = PF.find(z => z[0] === g[4]);
      explain(f.calc, [
        ['For each goal we take the portfolio with the highest return achievable with the required certainty. For the livelihood:', T`${P(q[1], 1)} - ${F(zi(g[3]), 2)}\cdot\frac{${P(q[2], 0)}}{\sqrt{${g[2]}}} = ${P(g[5], 1)}`],
        ['Money needed:', T`\frac{${g[1]}}{${F(1 + g[5], 4)}^{${g[2]}}} = ${n0(g[6])}`],
        ['High certainty and short horizon lead to a cautious portfolio; for dreams we may take risk.', null],
      ]);
    }
    upd();
  }

  function vizGlobal(root) {
    const f = frame(root, 'Starting point: the global market portfolio', 'Approximate, rounded weights of the investable world. How far does home bias take us?');
    const h = slider(f.ctr, { label: 'Extra weight of home shares', min: 0, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Shares of all kinds, total', min: 0.1, max: 0.9, step: 0.05, value: 0.45, format: p0 }, upd);
    function upd() {
      const hs = Math.min(r.value, r.value * 0.02 + h.value), fs = r.value - hs, x = [['Home shares', hs, C2], ['Foreign shares', fs, C1], ['Bonds', (1 - r.value) * 0.8, C5], ['Property, private equity', (1 - r.value) * 0.2, C4]];
      f.plot.innerHTML = bars(x.map(([l, v, c]) => ({ label: l, w: v * 100, color: c, text: p0(v) })));
      f.out.innerHTML = `<span>Home shares within shares: <b>${p0(hs / r.value)}</b></span><span>In the world market the weight of this small country: <b>2%</b></span>`;
      explain(f.calc, [
        ['By market weight home shares would have only:', T`2\%\cdot ${P(r.value, 0)} = ${P(0.02 * r.value, 1)}`],
        ['Home bias has reasons (currency, taxes, familiarity), but much of it is a risk without reward: job, house and pension already depend on the home economy.', null],
        ['Advantages of the global portfolio: best diversified, mirrors the opinion of all investors. Disadvantage: property and private equity cannot be bought in proportion; listed funds are often used as substitutes.', null],
      ]);
    }
    upd();
  }

  const vizClass = root => caseLab(root, 'Is this a good asset class?', 'Five criteria: homogeneous, mutually exclusive, diversifying, together covering most of the investable world, able to absorb capital.', [
    ['“Shares and property funds of the world” as one class.', 0, '', 'Different drivers of risk and return under one name.', ['Not homogeneous', 'Not diversifying', 'Good']],
    ['Classes: “developed shares” and “European shares”.', 1, '', 'European shares belong to both.', ['Too illiquid', 'They overlap', 'Good']],
    ['Classes: “large growth shares” and “large value shares”, of the same country.', 0, '', 'Correlation is about 0.9. Useful as a sub-class, but not as a separate class in strategic allocation.', ['Not diversifying', 'They overlap', 'Good']],
    ['Classes: shares and cash only, for a pension fund with a global mandate.', 1, '', 'Bonds, property etc. are missing; the efficient frontier is lower.', ['They overlap', 'They do not cover the world', 'Good']],
    ['“Old violins” as a class for a fund of 50 billion.', 1, '', 'It cannot absorb a meaningful amount without moving prices.', ['Not diversifying', 'Too small and illiquid', 'Good']],
    ['Classes: global shares, global bonds, real assets, cash.', 2, '', 'Homogeneous, separate, diversifying, wide, liquid enough.', ['They overlap', 'Not homogeneous', 'Good']],
  ], ['', '', '']);

  function vizFactor(root) {
    const f = frame(root, 'Asset classes and the factors behind them', 'Two portfolios that look different may contain the same risk.');
    const L = ['Shares', 'High-yield bonds', 'Government bonds', 'Property'], B = { Growth: [1, 0.5, -0.1, 0.6], Rates: [0.1, 0.3, 1, 0.3], Inflation: [-0.1, -0.1, -0.6, 0.4], Liquidity: [0.2, 0.6, 0, 0.7] };
    const a = slider(f.ctr, { label: 'Shares', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'High-yield bonds', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Government bonds', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Property', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      let w = [a.value, b.value, c.value, d.value]; const s = w.reduce((x, y) => x + y, 0) || 1; w = w.map(x => x / s);
      const E = Object.entries(B).map(([k, v]) => [k, v.reduce((x, y, i) => x + y * w[i], 0)]);
      f.plot.innerHTML = bars(E.map(([k, v]) => ({ label: k, off: v < 0 ? 40 - Math.abs(v) * 40 : 40, w: Math.abs(v) * (v < 0 ? 40 : 60), color: v < 0 ? C2 : C1, text: n2(v) })));
      f.out.innerHTML = `<span>Weights after scaling to 100%: ${L.map((l, i) => `${l} <b>${p0(w[i])}</b>`).join(', ')}</span>`;
      explain(f.calc, [
        ['Exposure to growth: weights × sensitivities (illustrative values).', T`${w.map((x, i) => `${F(x, 2)}\\cdot ${B.Growth[i] < 0 ? `(${B.Growth[i]})` : B.Growth[i]}`).join(' + ')} = ${F(E[0][1], 2)}`],
        ['High-yield bonds and property bring growth risk too. Whoever thinks they have four classes may have one and a half.', null],
      ]);
    }
    upd();
  }

  function vizImpl(root) {
    const f = frame(root, 'Passive or active? Two separate decisions', 'One about the weights, the other within the asset classes.');
    const a = slider(f.ctr, { label: 'Allocation', min: 0, max: 1, step: 1, value: 0, format: v => v ? 'tactical' : 'fixed targets' }, upd);
    const b = slider(f.ctr, { label: 'Within the classes', min: 0, max: 1, step: 1, value: 1, format: v => v ? 'active managers' : 'index funds' }, upd);
    const ir = slider(f.ctr, { label: 'Expected information ratio after costs', min: -0.5, max: 0.6, step: 0.05, value: 0.2, format: n2 }, upd);
    const te = slider(f.ctr, { label: 'Active risk undertaken', min: 0, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const n = [['policy portfolio with index funds', 'cheapest, transparent; suits those without conviction or oversight capacity'], ['fixed weights, selected managers', 'the most common institutional solution'], ['index funds, changing weights', 'the active risk comes only from timing'], ['everything active', 'largest demand on skill, supervision, costs']][a.value * 2 + b.value], on = a.value + b.value > 0, x = on ? ir.value * te.value : 0;
      f.plot.innerHTML = table(['', 'Choice'], [['Allocation', a.value ? 'tactical shifts within ranges' : 'rebalancing to the targets'], ['Within classes', b.value ? 'active management' : 'indexing'], ['Name', `<b>${n[0]}</b>`], ['For whom', n[1]]]);
      f.out.innerHTML = `<span>Expected active return: <b>${p2(x)}</b></span><span>Active risk: <b>${p1(on ? te.value : 0)}</b></span>`;
      explain(f.calc, [
        ['Expected active return = information ratio × active risk.', on ? T`${F(ir.value, 2)}\cdot ${P(te.value, 1)} = ${P(x, 2)}` : T`0`],
        ['If the information ratio is negative after costs, the right amount of active risk is zero.', null],
        ['Questions before choosing: is there an investable index, do we believe in inefficiency, what does the policy statement allow, how large are costs and taxes?', null],
      ]);
    }
    upd();
  }

  function vizReb(root) {
    const f = frame(root, 'When should we rebalance?', 'Target 60% shares, 40% bonds. How far has the market carried us?');
    const s = slider(f.ctr, { label: 'Return on shares', min: -0.4, max: 0.6, step: 0.02, value: 0.24, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Return on bonds', min: -0.15, max: 0.15, step: 0.01, value: -0.02, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Corridor, ±', min: 0.01, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const x = 0.6 * (1 + s.value), y = 0.4 * (1 + b.value), w = x / (x + y), go = Math.abs(w - 0.6) > c.value + 1e-9, amt = (w - 0.6) * (x + y) * 100;
      f.plot.innerHTML = bars([{ label: 'Target, corridor', off: (0.6 - c.value) * 100, w: c.value * 200, color: MUTED, text: `${p0(0.6 - c.value)} to ${p0(0.6 + c.value)}` }, { label: 'Shares now', w: w * 100, color: go ? C2 : C3, text: p1(w) }]);
      f.out.innerHTML = go ? `<span>Outside: <b>${amt > 0 ? 'sell' : 'buy'} ${n1(Math.abs(amt))}</b> of shares for each 100 of starting wealth</span>` : '<span><b>Inside the corridor: nothing to do</b></span>';
      explain(f.calc, [
        ['New weight:', T`\frac{60\cdot ${F(1 + s.value, 2)}}{60\cdot ${F(1 + s.value, 2)} + 40\cdot ${F(1 + b.value, 2)}} = ${P(w, 1)}`],
        ['Back to 60%:', T`(${P(w, 1)} - 60\%)\cdot ${F((x + y) * 100, 1)} = ${F(amt, 1)}`],
        ['Rebalancing sells what has risen. Not in order to forecast, but to keep the risk undertaken. Without it the portfolio slowly turns into a share portfolio.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3aa/overview', level: 'III',
    kicker: 'CFA Level III · Asset Allocation',
    title: 'Overview of Asset Allocation',
    lead: 'What part should be in shares, and what in bonds? This one decision explains the greater part of the risk of a portfolio, more than the choice of individual papers. Before calculating, however, one has to know who decides, what the client really owns and owes, and what they want to achieve.',
    story: [
      ['ao-gov', '<circle cx="60" cy="14" r="8" fill="var(--hero-accent)"/><circle cx="26" cy="48" r="8" fill="currentColor"/><circle cx="60" cy="48" r="8" fill="currentColor"/><circle cx="94" cy="48" r="8" fill="currentColor"/><path d="M60 22 V40 M60 30 H26 V40 M60 30 H94 V40" fill="none" stroke="currentColor" stroke-width="3"/>', 'Governance', 'Who decides what?'],
      ['ao-bal', '<rect x="20" y="10" width="34" height="44" fill="var(--hero-accent)"/><rect x="66" y="10" width="34" height="28" fill="currentColor" opacity=".6"/><rect x="66" y="40" width="34" height="14" fill="currentColor"/>', 'Balance and approaches', 'Three ways of thinking'],
      ['ao-class', '<rect x="14" y="14" width="26" height="36" rx="4" fill="currentColor" opacity=".8"/><rect x="46" y="14" width="26" height="36" rx="4" fill="currentColor" opacity=".5"/><rect x="78" y="14" width="26" height="36" rx="4" fill="var(--hero-accent)"/>', 'Asset classes, factors', 'What do we divide between?'],
      ['ao-impl', '<path d="M12 32 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/><path d="M12 30 C28 12 40 14 48 32 S74 52 84 32 S100 20 108 30" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Implementation', 'Passive, active, rebalancing'],
    ],
    secs: [
      ['ao-theory', 'Theory', 'Theory: why is this the most important decision?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Asset allocation</b><p>Division of wealth between large groups of investments.</p></div>
<div><b>Strategic allocation</b><p>Long-term target weights, also called the policy portfolio.</p></div>
<div><b>Tactical allocation</b><p>Temporary departure from it.</p></div>
<div><b>Governance</b><p>Who decides, on what basis, and who checks.</p></div>
<div><b>Policy statement</b><p>Goals, constraints, responsibilities in writing.</p></div>
<div><b>Economic balance sheet</b><p>Financial assets plus what an accountant does not see: future salary, future contributions, planned spending.</p></div>
<div><b>Surplus</b><p>Assets minus the present value of liabilities.</p></div>
<div><b>Risk factor</b><p>A common cause behind returns: growth, rates, inflation.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1986 <b>Brinson, Hood and Beebower</b> examined American pension funds, and found that the policy portfolio explained more than 90% of the variation of returns over time. This is often misquoted: it does not say that 90% of the <i>return</i> comes from here. But it did turn attention from choosing shares to choosing weights. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The question is not “what is the best portfolio”, but “the best <b>for what</b>”. If there is only wealth, return per risk counts. If there are obligations, the difference between assets and liabilities. If there are life goals, the probability of reaching them.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The rules of decision survive a crisis.</b> If the committee sells at the bottom, the best plan is worth nothing.</p>
<p><b>2. Human capital can be valued.</b> Its discount rate and nature (more like a bond or a share) are estimates.</p>
<p><b>3. Asset classes are different from each other.</b> In a crisis correlations rise, and the common factors become visible.</p>
<p><b>4. Expected returns are inputs, not facts.</b> See the two previous chapters.</p>
</div>`],
      ['ao-gov', 'Governance', 'Governance: six elements', T`
<table class="t"><tr><th>Element</th><th>What does it contain?</th></tr>
<tr><td>1. Objectives</td><td>required return, risk undertaken, liquidity needs, in connection with cash flows</td></tr>
<tr><td>2. Rights and responsibilities</td><td>decisions go to those with knowledge, capacity and time</td></tr>
<tr><td>3. Policy statement</td><td>foundation document: goals, constraints, permitted assets</td></tr>
<tr><td>4. Strategic allocation</td><td>approval by the committee, rebalancing rules</td></tr>
<tr><td>5. Reporting</td><td>where are we, where should we be, how has management contributed</td></tr>
<tr><td>6. Audit</td><td>independent examination of governance</td></tr></table>
<deal gov>
<div class="box key"><b>What does good governance protect against?</b> Decision-reversal risk: abandoning the plan at the worst moment. It also creates durability: the plan survives a change of people.</div>`],
      ['ao-bal', 'Balance and approaches', 'Economic balance sheet and the three approaches', T`
<viz life>
<table class="t"><tr><th>Investor</th><th>Extended assets</th><th>Extended liabilities</th></tr>
<tr><td>Individual</td><td>human capital, expected pension, inheritance</td><td>planned spending, children’s education</td></tr>
<tr><td>Foundation, university</td><td>expected donations</td><td>planned payouts</td></tr>
<tr><td>Oil-producing state</td><td>oil under the ground</td><td>future budgets</td></tr></table>
<h3>Three approaches</h3>
<table class="t"><tr><th></th><th>Asset-only</th><th>Liability-relative</th><th>Goals-based</th></tr>
<tr><td>Aim</td><td>highest return per unit of risk</td><td>pay liabilities, invest the surplus</td><td>reach goals with a chosen probability</td></tr>
<tr><td>Risk</td><td>volatility, falls, departure from benchmark</td><td>volatility of the surplus, shortfall, contributions</td><td>probability of missing the goals</td></tr>
<tr><td>Method</td><td>mean and variance</td><td>surplus optimisation, hedging portfolio + the rest</td><td>a sub-portfolio for each goal</td></tr>
<tr><td>Who</td><td>sovereign funds, foundations, some individuals</td><td>banks, insurers, pension funds</td><td>individuals, families</td></tr></table>
<viz liab>
<viz goals>
<p><b>Liability or goal?</b> A liability is legally binding, numerous and statistically predictable. A goal is a wish; missing it is painful, but not illegal, and may change.</p>`],
      ['ao-class', 'Asset classes, factors', 'Asset classes, risk factors, strategic allocation', T`
<p>Three super-classes: <b>capital assets</b> (produce income: shares, bonds, property), <b>consumable or transformable assets</b> (grain, metal), <b>store of value</b> (currency, art).</p>
<viz cls>
<viz factor>
<h3>Steps of strategic allocation</h3>
<table class="t"><tr><th>Step</th><th>Question</th></tr>
<tr><td>1. Goals</td><td>What is the money for?</td></tr>
<tr><td>2. Risk tolerance</td><td>How large a loss can they, and are they willing to, bear?</td></tr>
<tr><td>3. Horizon</td><td>For the goal and for the risk?</td></tr>
<tr><td>4. Constraints</td><td>Tax, law, liquidity, values?</td></tr>
<tr><td>5. Approach</td><td>Which of the three?</td></tr>
<tr><td>6. Asset classes</td><td>What do we expect from them?</td></tr>
<tr><td>7. Candidates</td><td>Several possible allocations</td></tr>
<tr><td>8. Simulation</td><td>What happens in bad years?</td></tr>
<tr><td>9. Choice</td><td>Back to 7 if none fits</td></tr></table>
<div class="fcard"><span class="flabel">With one risky asset: how much of it?</span>$$w^{*} = \frac{1}{\lambda}\cdot\frac{\mu - r_f}{\sigma^2}$$</div>
<p>Example: excess return 5%, volatility 16%, risk aversion 4: 0.05/(4 · 0.0256) = 49% in shares.</p>
<viz glob>`],
      ['ao-impl', 'Implementation', 'Implementation: passive or active, rebalancing', T`
<viz impl>
<p><b>Risk budgeting</b> goes further: it distributes not money, but risk, total or active, between classes and managers. It is optimal if each unit of risk brings the same expected return at the margin.</p>
<viz reb>
<table class="t"><tr><th>The corridor should be wider if</th><th>Narrower if</th></tr>
<tr><td>trading is expensive</td><td>the asset is volatile</td></tr>
<tr><td>the client tolerates deviation better</td><td>the rest of the portfolio is volatile</td></tr>
<tr><td>the asset moves with the rest</td><td>we believe in return to the mean</td></tr>
<tr><td>we believe in momentum</td><td>futures can be used cheaply</td></tr></table>
<p><b>Calendar</b> rebalancing is simple, but does not look at the market between dates. <b>Percent-range</b> rebalancing reacts when needed, but has to be watched constantly.</p>`],
      ['ao-prac', 'In practice', 'How is it done in practice? A family sells its company', T`
<ol class="steps">
<li><b>First conversation</b><span class="who">adviser, family</span><p>12 million after tax. Parents 58, two children.</p></li>
<li><b>Goals</b><p>250 thousand a year to live on, a flat for each child in 6 years, a foundation “if it works out”.</p></li>
<li><b>Economic balance sheet</b><p>No salary any more: human capital zero. House, 1.5 million. State pension: worth 0.6 million.</p></li>
<li><b>Approach</b><p>Goals-based: three sub-portfolios, certainty 95%, 85%, 60%.</p></li>
<li><b>Allocation</b><p>Together 45% shares, 45% bonds, 10% other.</p></li>
<li><b>Governance</b><p>Policy statement of 6 pages. The son may not order a sale by telephone.</p></li>
<li><b>Implementation</b><p>Index funds, corridor ±5%, meeting every six months.</p></li>
<li><b>First crisis</b><p>Shares −25%. They do not sell, but buy, as the document says.</p></li>
</ol>`],
    ],
    deals: {
      gov: { w: 740, h: 205, aria: 'Who decides in a pension fund', nodes: { B: { x: 370, y: 38, label: 'Investment committee', sub: 'goals, strategic weights', kind: 'me', w: 210 }, S: { x: 130, y: 145, label: 'Own staff', sub: 'proposal, monitoring', kind: 'bank', w: 170 }, C: { x: 370, y: 145, label: 'Managers', sub: 'choice of securities', kind: 'bank', w: 170 }, A: { x: 610, y: 145, label: 'Auditor', sub: 'checks the whole', kind: 'mkt', w: 160 } }, edges: [{ from: 'B', to: 'S', label: 'delegates', color: 'c1' }, { from: 'B', to: 'C', label: 'mandate', color: 'c1' }, { from: 'A', to: 'B', label: 'reports', color: 'c4' }], caption: 'The committee does not choose shares, the manager does not choose goals. Everybody decides on what they understand best.' },
    },
    viz: { life: vizLife, liab: vizLiab, goals: vizGoals, glob: vizGlobal, cls: vizClass, factor: vizFactor, impl: vizImpl, reb: vizReb },
    qa: [
      ['What is an economic balance sheet, and why does it matter?', 'It contains, in addition to financial assets and liabilities, those that are not in accounts: human capital, expected pensions, planned spending. The allocation of financial wealth has to take their risk into account. A young person with a safe salary has a large bond-like asset, and so may hold more shares.', ['extended portfolio', 'human capital', 'effect on allocation']],
      ['Compare the three approaches to asset allocation.', 'Asset-only aims at the best return for risk, its measure is volatility. Liability-relative aims to fund obligations, its risk is the volatility of the surplus or a shortfall. Goals-based divides wealth into sub-portfolios with their own horizon and required probability, and its risk is that of not reaching the goals.', ['Sharpe ratio', 'surplus', 'sub-portfolios']],
      ['What are the criteria of a well-specified asset class?', 'Assets within it are homogeneous; classes are mutually exclusive; they are diversifying, so correlation with other classes is not too high; together they cover most of world investable wealth; and each can absorb a meaningful part of the portfolio without high trading costs.', ['homogeneous, exclusive', 'diversifying', 'coverage, capacity']],
      ['Why use risk factors instead of asset classes?', 'Asset classes contain overlapping sources of risk: high-yield bonds and shares both depend on growth. Factors show these overlaps, so diversification can be judged better. Their limitation is that many cannot be invested in directly, only with long and short positions or derivatives.', ['overlap', 'better diversification', 'not directly investable']],
      ['On what does the optimal rebalancing corridor depend?', 'Higher transaction costs, greater tolerance of deviation, and a higher correlation with the rest of the portfolio justify a wider corridor. Higher volatility of the asset or of the rest of the portfolio justifies a narrower one. Belief in momentum widens, in mean reversion narrows it.', ['costs wider', 'correlation wider', 'volatility narrower']],
    ],
    probs: [
      ['Determine the approach (6 points)', 'Determine and justify with one reason each the most suitable approach: A) the pension fund of a steel company; B) a sovereign fund without fixed payout; C) a couple preparing for retirement and their child’s wedding.', [
        ['A', 'Liability-relative: pensions are legal obligations, and their value moves with interest rates.'],
        ['B', 'Asset-only: there is no liability to be modelled; the task is return per unit of risk.'],
        ['C', 'Goals-based: goals with different horizons and importance.']]],
      ['Calculate (4 points)', 'Financial wealth 300, human capital 700, 80% bond-like and 20% share-like. The target for total wealth is 40% shares. What part of financial wealth should be in shares?', [
        ['Target', T`$$0.4\cdot 1000 = 400$$`],
        ['Already there', T`$$0.2\cdot 700 = 140$$`],
        ['To buy', T`$$(400 - 140)/300 = 87\%$$`],
        ['Interpretation', 'A high proportion, only because most of the wealth is a safe salary.']]],
      ['Calculate and recommend (4 points)', 'Excess return of shares 4.5%, volatility 18%, risk aversion 5. Optimal weight? The client has 45%. Recommend.', [
        ['Weight', T`$$\frac{0.045}{5\cdot 0.0324} = 27.8\%$$`],
        ['Recommendation', 'Reduce the share weight from 45% to about 28%, or establish whether the risk aversion was measured correctly.']]],
      ['Rebalancing (3 points)', 'Target 50/50, corridor ±4%. Shares +20%, bonds +2%. Wealth was 10 million. Calculate the action.', [
        ['Values', T`$$6.0\ \text{and}\ 5.1,\qquad 6.0/11.1 = 54.05\%$$`],
        ['Corridor', 'Above 54%: rebalance.'],
        ['Amount', T`$$6.0 - 5.55 = 0.45\ \text{million of shares to be sold}$$`]]],
      ['Critique (4 points)', 'A committee uses the classes “global shares”, “technology shares”, “corporate bonds”, and lets each manager decide their own benchmark. State two errors.', [
        ['1.', 'The classes are not mutually exclusive: technology shares are part of global shares. Moreover, government bonds and real assets are missing.'],
        ['2.', 'Benchmarks should be set by the committee in the policy statement; otherwise performance cannot be evaluated objectively.']]],
    ],
    vignette: '<p><b>Case.</b> The Halvorsen pension fund has assets of 420 million and liabilities of 400 million. The duration of assets is 5, that of liabilities 15. The investment committee meets four times a year, and decides on each share purchase itself; in the last crisis it sold all shares, and bought them back a year later.</p><p>The adviser, Ngozi Lindgren, also advises Pavel, who is 29. His financial wealth is 80 thousand, his human capital 1.2 million, and he works as a civil servant. His sister Dana, also 29, is a stockbroker, whose bonus depends on the market. Pavel wants a flat in 5 years with 90% certainty, and a boat in 20 years, if possible.</p><p>The fund’s classes: shares, government bonds, corporate bonds, property. Target for shares 50%, corridor 45 to 55%.</p>',
    mcq: [
      ['The most suitable approach for the fund:', ['liability-relative', 'asset-only', 'goals-based'], 0, 'The purpose of the fund is to pay pensions. What counts is therefore assets in relation to liabilities.'],
      ['If yields fall by 1 point, the surplus (by duration):', ['becomes negative, −19 million', 'grows to 41 million', 'stays 20 million'], 0, '+21 against +60.'],
      ['The behaviour of the committee in the crisis is an example of:', ['decision-reversal risk', 'survivorship bias', 'tactical allocation'], 0, 'The committee gave up its decision at the worst moment and bought back later. The fund’s ability to stick with a strategy is thus doubtful.'],
      ['Choosing individual shares should rather be done by:', ['managers', 'the committee', 'the auditor'], 0, 'By knowledge and time.'],
      ['Pavel’s human capital is mostly:', ['bond-like', 'share-like', 'zero'], 0, 'Safe salary.'],
      ['Compared with Pavel, Dana should hold in her financial wealth:', ['fewer shares', 'more shares', 'the same'], 0, 'Her income already depends on the market.'],
      ['For Pavel’s flat the suitable sub-portfolio is:', ['cautious', 'of high growth', 'the same as for the boat'], 0, 'Short horizon, high certainty.'],
      ['The risk measure of the fund’s approach:', ['volatility of the surplus', 'volatility of assets', 'departure from the share index'], 0, 'Surplus = assets − liabilities. Its fluctuations endanger the payment of pensions, even if assets alone fluctuate little.'],
      ['Shares have risen to 57%. The fund:', ['sells shares', 'buys shares', 'does nothing'], 0, '57% is above the upper limit of 55%, so shares are reduced towards the target.'],
      ['If trading in shares becomes more expensive, the corridor should be:', ['wider', 'narrower', 'abolished'], 0, 'If each trade costs more, one should trade less often, which a wider corridor achieves.'],
      ['Corporate bonds and shares have a common exposure to:', ['economic growth', 'nothing', 'only the exchange rate'], 0, 'In good times profits rise and defaults fall. Classes by name can therefore contain the same risk factor.'],
      ['The global market portfolio as a starting point is good because:', ['it is the most diversified', 'it has the highest return', 'it has no risk'], 0, 'It contains everything investors hold together, so a deviation from it has to be justified.'],
    ],
    sum: {
      formulas: [['shares in financial wealth', T`$\dfrac{\text{target}\cdot\text{total} - \text{share-like } HC}{\text{financial wealth}}$`, 'economic balance sheet'], ['weight of the risky asset', T`$\dfrac{\mu - r_f}{\lambda\sigma^2}$`, ''], ['surplus', 'assets − PV of liabilities', 'its volatility is the risk'], ['expected active return', 'IR · active risk', 'negative IR: index']],
      mistakes: [['Short bonds are safe for a pension fund.', 'Relative to liabilities they are risky.'], ['90% of return comes from allocation.', 'Of its variation over time.'], ['Young = many shares.', 'It depends on the nature of human capital.'], ['Rebalancing is a market forecast.', 'It keeps the risk.']],
      terms: [['policy portfolio', 'portfolio of strategic weights'], ['glide path', 'plan of falling share weight with age'], ['home bias', 'too much from the home market'], ['corridor', 'range around the target weight'], ['decision-reversal risk', 'abandoning the plan at the worst time'], ['risk budgeting', 'distribution of risk instead of money']],
      goals: [['Investment governance', '<a href="#ao-gov">Part 1</a>, P5'], ['Economic balance sheet, three approaches, their risks', '<a href="#ao-bal">Part 2</a>, T1–T2, P1–P2'], ['Asset classes, risk factors, recommending an allocation, global portfolio', '<a href="#ao-class">Part 3</a>, T3–T4, P3'], ['Passive and active implementation, rebalancing', '<a href="#ao-impl">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3aa/cme2">Capital Market Expectations, Part 2</a>. Next: <a href="#/cfa3aa/principles">Principles of Asset Allocation</a>.',
    },
    defs: { w: ['Optimal weight of the risky asset', ''], m: ['Expected return of the risky asset', ''], r: ['Riskless rate', ''], l: ['Risk aversion', 'Usually between 2 and 8.'], s: ['Volatility', 'Here squared: variance.'] },
    symbols: [['w^{*}', 'w'], [T`\mu`, 'm'], ['r_f', 'r'], [T`\lambda`, 'l'], [T`\sigma^2`, 's']],
    terms: [['Funded ratio', 'Assets divided by the present value of liabilities.'], ['target-date funds', 'Funds that lower their share weight as retirement approaches.'], ['hedging portfolio', 'Bonds that move together with the liabilities.'], ['Home bias', 'Holding too much of the home market.'], ['policy statement', 'Written goals and constraints of the investor.'], ['mutually exclusive', 'Each asset belongs to one class only.'], ['information ratio', 'Active return divided by active risk.']],
  });
})();
