/* CFA Level II · Alternative Investments · Listed Real Estate Securities (2027 reading)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  const vizChoose = root => caseLab(root, 'Which vehicle fits?', 'Choose the most suitable form.', [
    ['A saver has 5,000 euros and may need them in six months.', 0, '', 'Listed REIT: small amount, daily liquidity.'],
    ['A sovereign fund with a horizon of 30 years wants to decide on rebuilding itself.', 1, '', 'Direct ownership: control, illiquidity premium.'],
    ['A company wants to develop and sell flats, and reinvest all profits.', 2, '', 'REOC: no distribution rule.'],
    ['The owner of an office tower wants to exchange it for a diversified stake without paying tax now.', 3, '', 'UPREIT: receives units of the operating partnership, tax is deferred.'],
    ['An investor expects falling interest rates and wants leverage on the interest margin.', 4, '', 'Mortgage REIT, with corresponding risk.'],
  ], ['Listed equity REIT', 'Direct ownership', 'REOC', 'UPREIT units', 'Mortgage REIT']);

  function vizImpl(root) {
    const f = frame(root, 'What cap rate is hidden in the share price?', 'Cash NOI 150 million, other assets 70, debt 1,100 million, 50 million shares.');
    const p = slider(f.ctr, { label: 'Share price', min: 15, max: 50, step: 0.5, value: 26, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Cap rate in private sales', min: 0.045, max: 0.085, step: 0.0025, value: 0.06, format: p2 }, upd);
    function upd() {
      const nav = (150 / c.value + 70 - 1100) / 50, im = 150 / (p.value * 50 + 1100 - 70), X = linspace(0.045, 0.085, 40), g = x => (150 / x - 1030) / 50;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0.045, 0.085], label: 'Cap rate', format: p1 }, y: { domain: [10, 50], label: 'NAV per share', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, g(x)]).filter(z => z[1] >= 10 && z[1] <= 50), color: C1, width: 3 }, { type: 'hline', value: p.value, color: C4 }, { type: 'points', data: [[c.value, Math.min(50, nav)]], color: C3, r: 7 }, { type: 'points', data: [[Math.max(0.045, Math.min(0.085, im)), p.value]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>NAV per share: <b>${n1(nav)}</b></span><span>Price: <b>${p1(p.value / nav - 1)}</b></span><span>Implied cap rate: <b>${p2(im)}</b></span>`;
      explain(f.calc, [
        ['Net asset value with the cap rate of the private market:', T`\frac{\frac{150}{${P(c.value, 2)}} + 70 - 1\,100}{50} = ${F(nav, 1)}`],
        ['Backwards: value of the buildings which the share price assumes.', T`${F(p.value, 1)}\cdot 50 + 1\,100 - 70 = ${F(p.value * 50 + 1030, 0)}`],
        ['Implied cap rate:', T`\frac{150}{${F(p.value * 50 + 1030, 0)}} = ${P(im, 2)}`],
        [im > c.value ? 'The exchange values the buildings lower than private buyers do.' : 'The exchange pays more than private buyers: for management and growth.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Why is NAV so sensitive?', 'Buildings worth 1,000 at a cap rate of 6%. How much does NAV change if the cap rate moves?');
    const d = slider(f.ctr, { label: 'Debt / value of buildings', min: 0, max: 0.75, step: 0.05, value: 0.45, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'New cap rate', min: 0.045, max: 0.08, step: 0.0025, value: 0.065, format: p2 }, upd);
    function upd() {
      const V = 60 / c.value, a = V / 1000 - 1, E0 = 1000 * (1 - d.value), E = V - 1000 * d.value, b = E / E0 - 1, M = Math.max(Math.abs(a), Math.abs(b), 0.01), z = (l, x) => ({ label: l, off: x < 0 ? 50 - Math.abs(x) / M * 50 : 50, w: Math.abs(x) / M * 50, color: x < 0 ? C2 : C3, text: p1(x) });
      f.plot.innerHTML = bars([z('Buildings', a), z('NAV', b)]);
      f.out.innerHTML = `<span>Buildings: <b>${n0(V)}</b></span><span>NAV: from ${n0(E0)} to <b>${n0(E)}</b></span><span>Multiplier: <b>${n2(1 / (1 - d.value))}</b></span>`;
      explain(f.calc, [
        ['Value of the buildings:', T`\frac{60}{${P(c.value, 2)}} - 1\,000 = ${F(V - 1000, 0)}\ (${P(a, 1)})`],
        ['The debt does not change, so the whole difference falls on the shareholders:', T`\frac{${F(V - 1000, 0)}}{${F(E0, 0)}} = ${P(b, 1)}`],
      ]);
    }
    upd();
  }

  function vizIssue(root) {
    const f = frame(root, 'Issue new shares, or buy back?', 'NAV 1,470 million, 50 million shares: 29.40 per share.');
    const p = slider(f.ctr, { label: 'Share price', min: 18, max: 42, step: 0.5, value: 33, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'New shares (negative: buyback), million', min: -15, max: 25, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const x = (1470 + n.value * p.value) / (50 + n.value), X = linspace(-15, 25, 40);
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [-15, 25], label: 'New shares, million', format: n0 }, y: { domain: [22, 36], label: 'NAV per share', format: n0 }, series: [{ type: 'hline', value: 29.4, color: MUTED }, { type: 'line', data: X.map(k => [k, (1470 + k * p.value) / (50 + k)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, x]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>New NAV per share: <b>${n2(x)}</b> (${FP(x - 29.4, 2)})</span><span>${Math.abs(x - 29.4) < 0.005 ? 'No effect' : x > 29.4 ? 'Good for present shareholders' : 'Bad for present shareholders'}</span>`;
      explain(f.calc, [
        [n.value >= 0 ? 'The money received is added to the assets:' : 'The money spent is subtracted:', T`\frac{1\,470 ${n.value < 0 ? '-' : '+'} ${Math.abs(n.value)}\cdot ${F(p.value, 1)}}{50 ${n.value < 0 ? '-' : '+'} ${Math.abs(n.value)}} = ${F(x, 2)}`],
        ['Above NAV: issue shares. Below NAV: sell buildings and buy back shares.', null],
      ]);
    }
    upd();
  }

  function vizRev(root) {
    const f = frame(root, 'Rents that will be adjusted to the market', 'Rent income 100 million. Leases expire gradually.');
    const c = slider(f.ctr, { label: 'Contract rent per m²', min: 14, max: 32, step: 1, value: 20, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Market rent per m²', min: 14, max: 32, step: 1, value: 24, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Leases expiring each year', min: 0.05, max: 0.5, step: 0.05, value: 0.25, format: p0 }, upd);
    function upd() {
      const g = m.value / c.value - 1, X = [0, 1, 2, 3, 4, 5, 6], Y = X.map(t => 100 * (1 + g * Math.min(1, s.value * t)));
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, 6], label: 'Years', format: n0 }, y: { domain: [40, 240], label: 'Rent income', format: n0 }, series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: X.map((t, i) => [t, Y[i]]), color: g >= 0 ? C3 : C2, width: 3 }, { type: 'points', data: X.map((t, i) => [t, Y[i]]), color: C4, r: 5 }] });
      f.out.innerHTML = `<span>Difference from the market: <b>${p1(g)}</b></span><span>Growth next year: <b>${p1(g * s.value)}</b></span><span>${g >= 0 ? 'Hidden growth' : 'Hidden loss'}</span>`;
      explain(f.calc, [
        ['Growth of the leases which expire:', T`\frac{${m.value}}{${c.value}} - 1 = ${P(g, 1)}`],
        ['Effect on total rent in one year, with unchanged occupancy:', T`${P(s.value, 0)}\cdot ${PP(g, 1)} = ${P(g * s.value, 1)}`],
      ]);
    }
    upd();
  }

  function vizCover(root) {
    const f = frame(root, 'Growth, payout and value: AFFO in a multi-stage model', 'AFFO per share 1.80 today.');
    const g = slider(f.ctr, { label: 'Growth in 3 years', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Growth afterwards', min: 0, max: 0.05, step: 0.0025, value: 0.03, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.07, max: 0.12, step: 0.0025, value: 0.09, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Paid out', min: 0.6, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const A = [1, 2, 3].map(i => 1.8 * (1 + g.value) ** i * q.value), t = A[2] * (1 + h.value) / (r.value - h.value), pv = A.reduce((s, a, i) => s + a / (1 + r.value) ** (i + 1), 0), b = t / (1 + r.value) ** 3, V = pv + b;
      f.plot.innerHTML = bars([{ label: 'First three years', w: pv / V * 100, color: C1, text: n2(pv) }, { label: 'Terminal value', w: b / V * 100, color: C4, text: n2(b) }]);
      f.out.innerHTML = `<span>Value: <b>${n2(V)}</b></span><span>P/AFFO that follows from it: <b>${n1(V / (1.8 * (1 + g.value)))}</b></span>`;
      explain(f.calc, [
        ['Payments of three years:', T`${A.map(a => F(a, 3)).join(';\\ ')}`],
        ['Terminal value:', T`\frac{${F(A[2], 3)}\cdot(1 + ${P(h.value, 2)})}{${P(r.value, 2)} - ${P(h.value, 2)}} = ${F(t, 2)}`],
        ['Present values together:', T`${F(pv, 2)} + ${F(b, 2)} = ${F(V, 2)}`],
        [q.value < 1 ? 'What is retained is not lost, but it must appear in higher growth, or else the model undervalues the share.' : 'With full payout growth must be financed from new shares and debt.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2alt/relisted', level: 'II',
    kicker: 'CFA Level II · Alternative Investments · 2027 reading',
    title: 'Listed Real Estate Securities',
    lead: 'The buildings are worth 29, the share costs 26. Is it a bargain, or does the exchange know something? A listed property company has two prices, one on the exchange and one in the property market. This chapter is about the gap between the two: where it comes from, what the company can do with it, and what is hidden in it.',
    tex: T`\text{implied cap rate} = \frac{\htmlClass{c-beta}{NOI}}{\htmlClass{c-prem}{\text{market cap} + \text{debt} - \text{other assets}}}`,
    legend: [['c-beta', 'cash income of the next year'], ['c-prem', 'value which the share price gives the buildings']],
    story: [
      ['rl-str', '<circle cx="60" cy="14" r="9" fill="var(--hero-accent)"/><path d="M60 24 V34 M26 34 H94 M26 34 V42 M94 34 V42" stroke="currentColor" stroke-width="3" fill="none"/><rect x="12" y="42" width="28" height="14" fill="currentColor" opacity=".7"/><rect x="80" y="42" width="28" height="14" fill="currentColor" opacity=".7"/>', 'Structures', 'REIT, REOC, UPREIT'],
      ['rl-nav', '<path d="M14 24 H106" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><path d="M14 44 C36 50 48 12 66 34 S92 46 106 20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Price and NAV', 'Implied cap rate'],
      ['rl-grow', '<path d="M16 52 L40 52 V42 H62 V30 H84 V18 H104" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M16 18 H104" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/>', 'Growth', 'Issues, reversion'],
      ['rl-val', '<path d="M18 54 L60 14 L102 54" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="14" r="7" fill="var(--hero-accent)"/><path d="M38 36 H82" stroke="var(--hero-accent)" stroke-width="4"/>', 'Valuation', 'Reconciling the results'],
    ],
    secs: [
      ['rl-theory', 'Theory', 'Theory: two markets, two prices', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>NAV</b><p>Market value of assets minus liabilities.</p></div>
<div><b>Premium, discount</b><p>The share price above or below NAV.</p></div>
<div><b>Implied cap rate</b><p>The cap rate that follows from the share price.</p></div>
<div><b>UPREIT</b><p>REIT that holds its buildings through an operating partnership.</p></div>
<div><b>REOC</b><p>Real estate operating company: no distribution rule, but taxed.</p></div>
<div><b>Reversion</b><p>Return of the contract rent to the market level.</p></div>
<div><b>Same-store growth</b><p>Growth of NOI of buildings already owned a year ago.</p></div>
<div><b>AFFO</b><p>Cash-like earnings after maintenance.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1992 <b>Taubman Centers</b> went to the stock exchange with a new structure. Families who had owned buildings for decades had not been willing to sell to REITs, because of the tax on the gains. In the new structure they received not money but units of a partnership, and paid tax only when these were exchanged. This is the UPREIT, and most large American REITs have been built this way since. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The company can move between its two markets. If the exchange pays more than the property market, it issues shares and buys buildings. If it pays less, it sells buildings and buys back shares. Both raise the value of a share, without a single new tenant.</p>
<deal arb>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. NAV is an estimate.</b> A quarter point in the cap rate moves it by five to eight percent.</p>
<p><b>2. Book value of debt ≈ market value.</b> After a rise in interest rates old cheap loans have a value, and NAV is higher than calculated.</p>
<p><b>3. Management uses the gap in the interest of shareholders.</b> Not self-evident: larger companies mean higher salaries.</p>
<p><b>4. This is a 2027 reading.</b> We built the chapter from the official learning outcomes and general professional knowledge.</p>
</div>`],
      ['rl-str', 'Structures', 'Structures and choosing among them', T`
<table class="t"><tr><th></th><th>Equity REIT</th><th>Mortgage REIT</th><th>REOC</th></tr>
<tr><td>Income</td><td>rent</td><td>interest margin</td><td>rent, development, sales</td></tr>
<tr><td>Tax in the company</td><td>practically none</td><td>practically none</td><td>yes</td></tr>
<tr><td>Payout</td><td>high, prescribed</td><td>high, prescribed</td><td>free</td></tr>
<tr><td>Main risk</td><td>vacancy, interest rates</td><td>financing, prepayment, default</td><td>development, leverage</td></tr></table>
<deal upreit>
<viz choose>
<div class="compare"><div><h4>Listed</h4><p>Daily liquidity, small amounts, diversification, strict disclosure. Moves with the stock market, no control, dividends taxed at once.</p></div><div><h4>Direct</h4><p>Control, tax timing, illiquidity premium, seemingly calm. Large amounts, months for a sale, concentrated risk.</p></div></div>`],
      ['rl-nav', 'Price and NAV', 'NAV, premium and implied cap rate', T`
<viz impl>
<table class="t"><tr><th>Reasons for a premium</th><th>Reasons for a discount</th></tr>
<tr><td>good management, value-adding development</td><td>poor governance, high overhead</td></tr>
<tr><td>cheap access to capital</td><td>high debt, maturities soon</td></tr>
<tr><td>rents far below the market</td><td>falling property prices which appraisals do not show yet</td></tr>
<tr><td>special sector that is hard to buy privately</td><td>small company, illiquid share</td></tr></table>
<viz lev>
<p><b>Why does arbitrage not close the gap?</b> One would have to buy the whole company and sell its buildings: slow, expensive, taxed. And NAV itself is uncertain.</p>`],
      ['rl-grow', 'Growth', 'Growth: new shares, rent reversion, same-store', T`
<viz issue>
<viz rev>
<h3>Where may growth of AFFO come from?</h3>
<table class="t"><tr><th>Source</th><th>Needs capital?</th></tr>
<tr><td>Indexation of rents, reversion</td><td>no</td></tr>
<tr><td>Higher occupancy</td><td>little</td></tr>
<tr><td>Development</td><td>yes, and time</td></tr>
<tr><td>Acquisitions</td><td>yes: only worth it if the yield of the building exceeds the cost of capital</td></tr></table>
<h3>Due diligence for a listed company</h3>
<p>Occupancy and lease expiry, difference between market and contract rent, share of the largest tenants, same-store growth, cost of new leases, debt ratio and maturities, management.</p>`],
      ['rl-val', 'Valuation', 'Valuation: multiples, DCF, and reconciling them', T`
<viz cover>
<table class="t"><tr><th>If the result…</th><th>Possible explanation</th></tr>
<tr><td>multiple value ≫ NAV</td><td>growth expected, or the whole group is expensive</td></tr>
<tr><td>NAV ≫ multiple value</td><td>land and projects without income; high overhead; too low cap rate</td></tr>
<tr><td>DCF differs from both</td><td>check long-run growth and required return first</td></tr></table>
<div class="box key"><b>FFO, AFFO in one line.</b> FFO = earnings + depreciation − gains on sale. AFFO = FFO − non-cash rent − maintenance and leasing costs. In detail: <a href="#/cfa2alt/reits">Publicly Traded Real Estate Securities</a>.</div>`],
      ['rl-prac', 'In practice', 'How is it done in practice? A REIT at a discount', T`
<ol class="steps">
<li><b>State of affairs</b><span class="who">board</span><p>Shopping centre REIT: NAV 32, price 23, a discount of 28%. Implied cap rate 8.1%, private sales 6.8%.</p></li>
<li><b>Shareholder letter</b><span class="who">activist fund</span><p>“Sell the three best centres and buy back shares!”</p></li>
<li><b>Calculation</b><span class="who">chief financial officer</span><p>Sale for 400 million: 200 to debt, 200 for 8.7 million shares at 23.</p></li>
<li><b>Effect</b><p>100 million shares, NAV 3,200. Afterwards (3,200 − 200)/91.3 = 32.9.</p></li>
<li><b>Counter-argument</b><p>The weaker centres remain, and AFFO per share falls by 2%.</p></li>
<li><b>Decision</b><p>Two centres are sold, one of them weak. The dividend stays.</p></li>
<li><b>One year later</b><p>Price 27, discount 18%. Half of it because the sales proved that the appraisals were real.</p></li>
</ol>`],
    ],
    deals: {
      arb: { w: 740, h: 130, aria: 'Between the stock exchange and the property market', nodes: { A: { x: 370, y: 60, label: 'Property company', sub: 'chooses the better price', kind: 'me', w: 185 }, B: { x: 100, y: 60, label: 'Stock exchange', sub: 'price of the share', kind: 'bank', w: 150 }, C: { x: 640, y: 60, label: 'Property market', sub: 'price of buildings', kind: 'mkt', w: 150 } }, edges: [{ from: 'A', to: 'B', label: 'new shares', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: 'money', color: 'c3', lane: 1 }, { from: 'A', to: 'C', label: 'money', color: 'c3', lane: 1 }, { from: 'C', to: 'A', label: 'buildings', color: 'c4', lane: 1 }], caption: 'With a premium it moves in the direction of the arrows. With a discount in the opposite direction: buildings are sold, shares bought back.' },
      upreit: { w: 740, h: 200, aria: 'UPREIT structure', nodes: { A: { x: 110, y: 50, label: 'REIT', sub: 'listed', kind: 'me', w: 130 }, B: { x: 400, y: 50, label: 'Operating partnership', sub: 'owns the buildings', kind: 'bank', w: 190 }, C: { x: 400, y: 155, label: 'Former owners', sub: 'no tax at the exchange', kind: 'mkt', w: 185 }, D: { x: 660, y: 50, label: 'Buildings', sub: 'rent', kind: 'mkt', w: 120 } }, edges: [{ from: 'A', to: 'B', label: 'controls', color: 'c1' }, { from: 'B', to: 'D', label: 'owns', color: 'c4' }, { from: 'C', to: 'B', label: 'building', color: 'c4', lane: 1 }, { from: 'B', to: 'C', label: 'units', color: 'c3', lane: 1 }], caption: 'The former owner receives units for the building. Tax is due only when the units are exchanged for shares or money.' },
    },
    viz: { choose: vizChoose, impl: vizImpl, lev: vizLev, issue: vizIssue, rev: vizRev, cover: vizCover },
    qa: [
      ['Why can the price of a REIT share differ from its NAV for a long time?', 'NAV is an estimate with an uncertain cap rate. For arbitrage one would have to acquire the company and sell its buildings, which is slow, expensive and taxed. A premium may reflect good management, value-adding development and cheap capital, a discount poor governance, high debt or a property market which is already falling. The exchange often reacts sooner than appraisals do.', ['uncertain cap rate', 'costly arbitrage', 'exchange moves first']],
      ['When does the issue of new shares increase NAV per share?', 'When the issue price is above NAV per share: more money comes in for each new share than an old one owns. Below NAV it dilutes. That is why REITs grow by acquisition in periods of premium, and in periods of discount sell properties and buy back shares.', ['above NAV: accretive', 'below NAV: dilutive', 'buyback']],
      ['What is an UPREIT, and why was it created?', 'The REIT does not own its buildings directly but through an operating partnership which it controls. Owners who contribute their buildings receive units in the partnership instead of money, so their capital gains tax is deferred. This makes it easier for the REIT to acquire properties.', ['operating partnership', 'units', 'tax deferral']],
      ['What does the implied cap rate show?', 'It divides next year’s cash NOI by the value of the buildings which follows from the share price: market capitalization plus debt minus other assets. If it is higher than cap rates in private transactions, the exchange values the buildings lower. It allows comparison of companies without our own estimate of the cap rate.', ['market value of the buildings', 'comparison with private sales', 'premium or discount']],
      ['What should be examined during due diligence of a listed property company?', 'Occupancy and lease expiry schedule, contract rents compared with market rents, concentration of tenants, same-store NOI growth, cost of maintenance and new leases, leverage, maturity of debts, and quality and incentives of management.', ['leases and reversion', 'debt', 'management']],
    ],
    probs: [
      ['Implied cap rate', 'Cash NOI 84 million, price 18, 60 million shares, debt 500, other assets 80 million. Private sales take place at 6%. Implied cap rate, NAV per share, discount?', [
        ['Value of the buildings in the price', T`$$18\cdot 60 + 500 - 80 = 1\,500$$`],
        ['Implied cap rate', T`$$84/1\,500 = 5.6\%$$`],
        ['NAV', T`$$\frac{84/0.06 + 80 - 500}{60} = \frac{980}{60} = 16.33$$`],
        ['Result', T`Price is $10.2\%$ above NAV: a premium.`]]],
      ['Issue', 'NAV 900 million, 45 million shares (20 each). 9 million new shares at 23, or at 17?', [
        ['At 23', T`$$\frac{900 + 207}{54} = 20.50$$`],
        ['At 17', T`$$\frac{900 + 153}{54} = 19.50$$`]]],
      ['Reversion', 'Contract rent 27, market 24. In the next year 20% of the leases expire. Effect on rent?', [
        ['Difference', T`$$24/27 - 1 = -11.1\%$$`],
        ['Effect', T`$$0.20\cdot(-11.1\%) = -2.2\%$$`]]],
      ['Leverage of NAV', 'Buildings 1,000 at a cap rate of 5.5%, debt 400. The cap rate rises to 6%. Change of NAV?', [
        ['New value', T`$$55/0.06 = 916.7$$`],
        ['NAV', T`$$600 \rightarrow 516.7:\ -13.9\%$$ although the buildings fell by only $8.3\%$.`]]],
      ['Multi-stage model', 'AFFO per share 2.40, all paid out; growth 5% for two years, 2.5% afterwards; r = 8.5%.', [
        ['Payments', T`$$2.52;\quad 2.646$$`],
        ['Terminal value', T`$$\frac{2.646\cdot 1.025}{0.06} = 45.20$$`],
        ['Value', T`$$\frac{2.52}{1.085} + \frac{2.646 + 45.20}{1.085^2} = 2.32 + 40.64 = 42.97$$`]]],
    ],
    vignette: '<p><b>Case.</b> Ilkay Moreau examines Northgate Properties, a listed REIT. Cash NOI of the next year 130 million, debt 900 million, other assets 50 million, 70 million shares, price 15. Comparable buildings were sold at a cap rate of 6.5%. The contract rent is 25, the market rent 30 per m²; 15% of the leases expire next year. The company’s president wants to issue 10 million shares at the present price to buy a building. An owner of a tower would join if tax did not have to be paid now.</p>',
    mcq: [
      ['NAV per share:', ['16.43', '15.71', '28.57'], 0, '(2,000 + 50 − 900)/70.'],
      ['Implied cap rate:', ['6.84%', '6.50%', '7.22%'], 0, '130/(1,050 + 850).'],
      ['The share is traded:', ['at a discount of about 9%', 'at a premium of about 9%', 'at NAV'], 0, '15/16.43.'],
      ['NAV per share after the issue:', ['16.25', '16.43', '16.61'], 0, '(1,150 + 150)/80.'],
      ['Thus the issue is, for the present shareholders:', ['dilutive', 'accretive', 'neutral'], 0, 'NAV per share is (130/0.065 + 50 − 900)/70 = 16.4. Whoever issues shares at 15 sells assets below their value, to the disadvantage of existing shareholders.'],
      ['Effect of lease expiry on rent next year:', ['+3.0%', '+20.0%', '+0.75%'], 0, '0.15·20%.'],
      ['The owner of the tower should be offered:', ['units of an UPREIT', 'cash', 'a mortgage'], 0, 'Contributing the building to the operating partnership in exchange for units defers the tax. A sale for cash would make it due immediately.'],
      ['A rise in cap rates affects the NAV of a REIT with high debt:', ['more strongly', 'less strongly', 'not at all'], 0, 'Debt does not fall with the value of the buildings. The whole loss is borne by the smaller equity, so its percentage change is greater.'],
      ['An implied cap rate above that of private sales means that the exchange values the buildings:', ['higher', 'lower', 'equally'], 1, 'Cap rate = NOI/value. A higher rate for the same NOI means a lower value.'],
      ['Which growth needs no new capital?', ['reversion of rents to the market level', 'acquisitions', 'development'], 0, 'When old leases expire below the market level, new ones bring more rent for the same buildings. Acquisitions and development must be financed.'],
      ['If a company is traded far below NAV, it increases value per share most surely by:', ['selling buildings and buying back shares', 'issuing shares', 'buying buildings with new shares'], 0, 'Selling at the full market value and buying back shares below that value is a gain per remaining share. Issuing shares at such a price would do the opposite.'],
      ['Same-store growth excludes:', ['the effect of acquisitions', 'rent increases', 'changes in occupancy'], 0, 'It compares only buildings held in both periods, so that one can see how the existing portfolio is developing.'],
    ],
    sum: {
      formulas: [['implied cap rate', T`$\dfrac{NOI}{\text{market cap} + \text{debt} - \text{other assets}}$`, 'cash NOI, next year'], ['effect of an issue', T`$\dfrac{NAV + nP}{N + n}$`, 'grows if P > NAV per share'], ['reversion', T`$\left(\dfrac{\text{market rent}}{\text{contract rent}} - 1\right)\cdot \text{share expiring}$`, 'one year'], ['leverage of NAV', T`$\dfrac{\Delta V/V}{1 - \text{debt}/V}$`, 'debt fixed'], ['value', 'three years of AFFO + terminal value', 'check payout and growth together']],
      mistakes: [['A discount is always a bargain.', 'It may also be a forecast.'], ['Issuing below NAV raises value.', 'It dilutes.'], ['Comparing NAV with old appraisals.', 'Fresh cap rates.'], ['High growth and full payout together.', 'Somebody has to finance it.']],
      terms: [['accretive', 'raises the per-share value'], ['dilutive', 'lowers it'], ['UPREIT', 'umbrella partnership REIT'], ['reversion', 'return to the market rent'], ['same-store', 'without acquisitions'], ['market capitalization', 'price × number of shares']],
      goals: [['Types of listed securities', '<a href="#rl-str">Part 1</a>, T3'], ['NAVPS', '<a href="#rl-nav">Part 2</a>, T1, T4, P1, P4'], ['FFO, AFFO', '<a href="#rl-val">Part 4</a>, <a href="#/cfa2alt/reits">REIT chapter</a>'], ['Valuation', '<a href="#rl-val">Part 4</a>, P5'], ['Advantages, disadvantages, due diligence', '<a href="#rl-grow">Part 3</a>, T2, T5, P2–P3']],
      note: 'New reading in the 2027 list. The 2026 version: <a href="#/cfa2alt/reits">Publicly Traded Real Estate Securities</a>. Previous: <a href="#/cfa2alt/retypes">Types of Real Estate Investment</a>. Next: <a href="#/cfa2alt/hedge">Hedge Fund Strategies</a>.',
    },
    defs: { N: ['Net operating income', 'Cash rent collected minus operating costs, next year.'], A: ['Net asset value', ''], P: ['Issue price of a share', ''], n: ['Number of new shares', 'Negative for a buyback.'], m: ['Number of old shares', ''], V: ['Value of the buildings', ''] },
    symbols: [['NOI', 'N'], ['NAV', 'A'], ['nP', 'P'], ['V', 'V']],
    terms: [['cap rate', 'Net operating income of the next year divided by value.'], ['overhead', 'Costs of running the company itself.'], ['activist fund', 'Shareholder who publicly demands changes.'], ['governance', 'How a company is directed and controlled.'], ['prepayment', 'Early repayment of loans.'], ['occupancy', 'Share of the area that is let.']],
  });
})();
