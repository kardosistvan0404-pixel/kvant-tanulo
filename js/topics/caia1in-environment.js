/* CAIA Level I · Introduction and Tools · The Environment of Alternative Investments
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(n2), mult = v => n1(v) + '×', yr = v => n0(v) + ' years';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  const vizWho = root => caseLab(root, 'Who is speaking?', 'Buy side, sell side or outside service provider?', [
    ['“We invest for the pensions of 90,000 teachers, and choose managers for it.”', 0, '', 'Plan sponsor: an asset owner.'],
    ['“We finance the hedge fund’s positions, lend it securities, and settle its trades in one place.”', 2, '', 'Prime broker. It belongs to a dealer bank, but towards the fund it is a service provider.'],
    ['“We quote prices to clients and place new share issues.”', 1, '', 'Large dealer bank: market maker and underwriter.'],
    ['“We manage the wealth of a single family, and also run their art collection.”', 0, '', 'Family office.'],
    ['“We calculate the net asset value each month, independently of the manager.”', 2, '', 'Fund administrator. Independence protects investors from invented values.'],
    ['“We execute orders for commission, and publish research on shares.”', 1, '', 'Broker.'],
    ['“Oil revenues are invested for the generations after the oil has run out.”', 0, '', 'Sovereign wealth fund.'],
    ['“We advise a foundation, and make its investment decisions instead of a chief investment officer.”', 2, '', 'Consultant acting as an outsourced chief investment officer (OCIO).'],
  ], ['Buy side', 'Sell side', 'Service provider']);

  function vizMargin(root) {
    const f = frame(root, 'When does the prime broker call?', 'Own capital 100. The prime broker requires own capital of at least a given percentage of the position.');
    const l = slider(f.ctr, { label: 'Leverage (assets/capital)', min: 1.5, max: 8, step: 0.5, value: 4, format: mult }, upd);
    const m = slider(f.ctr, { label: 'Required ratio', min: 0.05, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Fall in the value of assets', min: 0, max: 0.4, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const A = 100 * l.value, D = A - 100, V = A * (1 - d.value), E = V - D, r = E / V, sell = E > 0 ? Math.max(0, V - E / m.value) : V, dc = 1 - D / ((1 - m.value) * A);
      const X = linspace(0, 0.4, 60), Y = X.map(x => { const v = A * (1 - x); return [x, Math.max(-0.1, (v - D) / v)]; }).filter(q => q[1] > -0.1);
      draw(f.plot, { height: 200, x: { domain: [0, 0.4], label: 'Fall in assets', format: p0 }, y: { domain: [-0.1, Math.max(0.7, 1 / l.value)], label: 'Own capital / position', format: p0 }, series: [{ type: 'hline', value: m.value, color: C2 }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: r > -0.1 ? [[d.value, r]] : [], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Capital: <b>${n0(E)}</b>, ratio <b>${E > 0 ? p1(r) : 'negative'}</b></span><span>${dc <= 0 ? 'The requirement is not met <b>even at the start</b>' : `Call after a fall of <b>${p1(dc)}</b>`}</span><span>${E <= 0 ? '<b>The capital is lost</b>' : sell > 0.5 ? `Without new money, <b>${n0(sell)}</b> has to be sold` : 'No call yet'}</span>`;
      explain(f.calc, [
        ['Position and debt:', T`A = ${F(l.value, 1)}\cdot 100 = ${F(A, 0)},\quad D = ${F(D, 0)}`],
        ['After the fall:', T`E = ${F(A, 0)}\cdot(1 - ${F(d.value, 2)}) - ${F(D, 0)} = ${F(E, 1)}`],
        E > 0 ? ['How much must be sold for the ratio to be met again?', T`${F(V, 0)} - \frac{${F(E, 1)}}{${F(m.value, 2)}} = ${F(V - E / m.value, 0)}`] : ['Below zero the loss passes on to the prime broker.', null],
        ['A forced sale lowers prices further, and that may trigger the next call. This is why the lender is also a risk factor.', null],
      ]);
    }
    upd();
  }

  function vizSma(root) {
    const f = frame(root, 'Whose cost is it if others leave?', 'A pooled fund of 100. Part of the investors redeem at net asset value; the fund has to sell at a discount.');
    const r = slider(f.ctr, { label: 'Share redeemed', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Discount on the sale', min: 0, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cash in the fund', min: 0, max: 0.5, step: 0.05, value: 0.05, format: p0 }, upd);
    function upd() {
      const need = Math.max(0, r.value - c.value) * 100, sold = Math.min((1 - c.value) * 100, need / (1 - d.value)), cost = sold - need < 0 ? 0 : sold - need, left = 100 - r.value * 100 - cost, per = left / ((1 - r.value) * 100);
      f.plot.innerHTML = bars([['Who left: received', 1, C3], ['Who stayed: value', per, C2], ['Separate account', 1, C4]].map(([t, v, col]) => ({ label: t, off: 0, w: v * 80, color: col, text: p1(v) })));
      f.out.innerHTML = `<span>Cost of the sale: <b>${n2(cost)}</b></span><span>Loss of those who stayed: <b>${p1(1 - per)}</b></span>`;
      explain(f.calc, [
        ['Cash needed beyond the reserve:', T`100\cdot(${F(r.value, 2)} - ${F(Math.min(c.value, r.value), 2)}) = ${F(need, 1)}`],
        ['Assets to be sold for it:', T`\frac{${F(need, 1)}}{1 - ${F(d.value, 2)}} = ${F(sold, 2)}`],
        ['The difference is borne by those who stayed:', T`\frac{${F(sold, 2)} - ${F(need, 1)}}{${F((1 - r.value) * 100, 0)}} = ${P(1 - per, 1)}`],
        ['In a separately managed account nobody else can leave. In return, with leverage the loss may exceed the capital paid in, because the investor is the direct owner.', null],
      ]);
    }
    upd();
  }

  const vizDoc = root => caseLab(root, 'Which document, which problem?', '', [
    ['Where do we find the formal description of the offer, the strategy and the risks?', 0, '', 'It has to comply with securities law; the investor reads it first.', ['Private placement memorandum', 'Subscription agreement', 'Management company agreement']],
    ['Which contract creates the partnership and sets the rights of partners?', 1, '', 'The LPA: investor protection and economic terms.', ['Subscription agreement', 'Limited partnership agreement', 'Memorandum']],
    ['In which document does the investor declare that they are suitable, and how much they undertake?', 2, '', 'Subscription agreement.', ['Limited partnership agreement', 'Memorandum', 'Subscription agreement']],
    ['Before signing, the weaker managers advertise the loudest, because they know they are weaker.', 0, '', 'Before the transaction: adverse selection.', ['Adverse selection', 'Moral hazard', 'Holdup problem']],
    ['After signing, the manager takes unnecessarily large risks, because others bear the loss.', 1, '', 'After the transaction: moral hazard.', ['Adverse selection', 'Moral hazard', 'Holdup problem']],
    ['An investor sits on the investment committee, and votes on every deal.', 2, '', 'Whoever takes part in management may lose the protection of limited liability.', ['This is the usual good practice', 'It is prohibited everywhere', 'Limited liability may be endangered']],
  ], ['', '', '']);

  function vizLiq(root) {
    const f = frame(root, 'Private fund or liquid version?', 'Same strategy: return before leverage, financing at 3%. The liquid version may borrow at most a third of its assets.');
    const a = slider(f.ctr, { label: 'Return of the strategy', min: -0.05, max: 0.15, step: 0.005, value: 0.065, format: h1 }, upd);
    const l = slider(f.ctr, { label: 'Leverage in the private fund', min: 1, max: 5, step: 0.1, value: 3, format: mult }, upd);
    const q = slider(f.ctr, { label: 'Loss of skill in the liquid version', min: 0, max: 0.03, step: 0.0025, value: 0.005, format: p2 }, upd);
    function upd() {
      const G = l.value * a.value - (l.value - 1) * 0.03, pre = G - 0.02, N = pre - Math.max(0, pre) * 0.2, L = Math.min(l.value, 1.5), g = L * (a.value - q.value) - (L - 1) * 0.03, n = g - 0.0125;
      f.plot.innerHTML = table(['', 'Private', 'Liquid'], [['Leverage', mult(l.value), mult(L)], ['Gross return', h1(G), h1(g)], ['Fees', p1(G - N) + ' (2% + 20%)', '1.3% (fixed)'], ['Net return', h1(N), h1(n)]]);
      f.out.innerHTML = `<span>Better for the investor: <b>${N > n ? 'private' : 'liquid'}</b>, by ${p1(Math.abs(N - n))}</span>`;
      explain(f.calc, [
        ['Private, gross:', T`${F(l.value, 1)}\cdot ${P(a.value, 1)} - ${F(l.value - 1, 1)}\cdot 3\% = ${P(G, 1)}`],
        ['After fees:', pre > 0 ? T`(${P(G, 1)} - 2\%)\cdot(1 - 0.2) = ${P(N, 1)}` : T`${P(G, 1)} - 2\% = ${P(N, 1)}`],
        ['Largest leverage of the liquid version, if debt is at most a third of total assets:', T`\frac{1}{1 - 1/3} = 1.5`],
        ['Three of the four differences (strategy, illiquidity, skill) favour the private fund; only fees favour the liquid one.', null],
      ]);
    }
    upd();
  }

  function vizTax(root) {
    const f = frame(root, 'The value of paying tax later', 'We invest 100. Tax either every year on the full return, or only at the end on the realised gain.');
    const r = slider(f.ctr, { label: 'Return', min: 0.01, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.5, step: 0.01, value: 0.28, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Horizon', min: 1, max: 40, step: 1, value: 20, format: yr }, upd);
    const e = slider(f.ctr, { label: 'Tax in the fund’s own country', min: 0, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const y = x => 100 * (1 + r.value * (1 - t.value)) ** x, d = x => { const g = (1 + r.value) ** x; return 100 * (1 + (g - 1) * (1 - t.value)); }, w = x => 100 * (1 + r.value * (1 - e.value) * (1 - t.value)) ** x, X = linspace(0, n.value, 60);
      draw(f.plot, { height: 210, x: { domain: [0, n.value], label: 'Years', format: n0 }, y: { domain: [90, d(n.value) * 1.05], label: 'Value after tax', format: n0 }, legend: [{ label: 'tax at sale', color: C3 }, { label: 'tax every year', color: C1 }, { label: 'taxed twice', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, d(x)]), color: C3, width: 3 }, { type: 'line', data: X.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, w(x)]), color: C2, width: 2 }] });
      f.out.innerHTML = `<span>At sale: <b>${n1(d(n.value))}</b></span><span>Every year: <b>${n1(y(n.value))}</b></span><span>Also in the fund’s country: <b>${n1(w(n.value))}</b></span>`;
      explain(f.calc, [
        ['Tax every year:', T`100\cdot(1 + ${F(r.value, 3)}\cdot ${F(1 - t.value, 2)})^{${n.value}} = ${F(y(n.value), 1)}`],
        ['Only at the end, on the gain:', T`100\cdot\left(1 + (${F(1 + r.value, 3)}^{${n.value}} - 1)\cdot ${F(1 - t.value, 2)}\right) = ${F(d(n.value), 1)}`],
        ['An offshore domicile without tax removes the red line, not the green or the blue one: the investor still pays at home. Its purpose is neutrality, not evasion.', null],
      ]);
    }
    upd();
  }

  function vizShort(root) {
    const f = frame(root, 'Anatomy of a short sale', 'One share sold short at 80, held for one year. Collateral: 102% of the price.');
    const p = slider(f.ctr, { label: 'Price at the end', min: 40, max: 160, step: 1, value: 74, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Dividend', min: 0, max: 6, step: 0.25, value: 1.5, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Rebate on collateral', min: -0.2, max: 0.05, step: 0.0025, value: 0.02, format: sp(p2) }, upd);
    function upd() {
      const c = 80 * 1.02, k = 80 - p.value, i = c * r.value, tot = k - d.value + i;
      f.plot.innerHTML = bars([['Change of price', k, k < 0 ? C2 : C3], ['Substitute dividend', -d.value, C2], ['Rebate', i, i < 0 ? C2 : C3], ['Total', tot, C4]].map(([t, v, col]) => ({ label: t, ...mid(v, 0.6), color: col, text: h2(v) })));
      f.out.innerHTML = `<span>Result: <b>${h2(tot)}</b></span><span>${r.value < 0 ? '<b>On special</b>: the borrower even pays interest' : r.value < 0.0125 ? 'Harder to borrow: low rebate' : 'General collateral'}</span><span>Loss has <b>no upper limit</b>, gain at most 80 on price</span>`;
      explain(f.calc, [
        ['Gain or loss on price:', T`80 - ${n0(p.value)} = ${F(k, 2)}`],
        ['Dividend to be paid to the lender:', T`-${F(d.value, 2)}`],
        ['Rebate:', T`80\cdot 1.02\cdot ${F(r.value * 100, 2)}\% = ${F(i, 2)}`],
        ['Total:', T`${F(k, 2)} - ${F(d.value, 2)} ${i < 0 ? '-' : '+'} ${F(Math.abs(i), 2)} = ${F(tot, 2)}`],
        ['The dividend is not really a cost if the price falls by the same amount on the ex-date; this is already included in the first line.', null],
      ]);
    }
    upd();
  }

  function vizSqueeze(root) {
    const f = frame(root, 'Short squeeze: how long do they have to buy?', 'All short sellers try to buy back at the same time, and that pushes the price up.');
    const s = slider(f.ctr, { label: 'Shares sold short', min: 1, max: 60, step: 1, value: 18, format: v => n0(v) + ' m' }, upd);
    const v = slider(f.ctr, { label: 'Daily turnover', min: 0.5, max: 20, step: 0.5, value: 3, format: x => n1(x) + ' m' }, upd);
    const x = slider(f.ctr, { label: 'They may be this part of turnover', min: 0.1, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Price rise per day of buying', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const cov = s.value / v.value, days = s.value / (v.value * x.value), D = Math.min(60, Math.ceil(days)), X = linspace(0, 60, 60), g = t => 100 * (1 + i.value) ** Math.min(t, days), Y = X.map(t => [t, g(t)]);
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Trading days', format: n0 }, y: { domain: [90, Math.max(120, g(60) * 1.05)], label: 'Price', format: n0 }, series: [{ type: 'line', data: Y, color: C2, width: 3 }, { type: 'vline', value: Math.min(60, days), color: MUTED }] });
      f.out.innerHTML = `<span>Days to cover: <b>${n1(cov)}</b></span><span>Really needed: <b>${n1(days)} days</b></span><span>Price at the end: <b>${n0(100 * (1 + i.value) ** days)}</b></span>`;
      explain(f.calc, [
        ['Short interest / daily turnover:', T`\frac{${n0(s.value)}}{${F(v.value, 1)}} = ${F(cov, 1)}`],
        ['If they are only part of turnover:', T`\frac{${n0(s.value)}}{${F(v.value, 1)}\cdot ${F(x.value, 2)}} = ${F(days, 1)}`],
        ['Price:', T`100\cdot ${F(1 + i.value, 3)}^{${F(days, 1)}} = ${F(100 * (1 + i.value) ** days, 0)}`],
        ['A crowded trade is dangerous even if the idea is right: everybody has to go out through the same door.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1in/environment', level: 'C1',
    kicker: 'CAIA Level I · Introduction and Tools',
    title: 'The Environment of Alternative Investments',
    lead: 'Who takes part, in what legal vessels, on which markets, and by what rules? We look at buyers, sellers and service providers, the limited partnership, liquid alternatives, taxation, and finally the short sale, step by step.',
    tex: T`\text{short} = \htmlClass{c-beta}{P_0 - P_1} - D + \htmlClass{c-prem}{r_{reb}C}`,
    legend: [['c-beta', 'gain on price'], ['c-prem', 'rebate on the collateral']],
    story: [
      ['en-who', '<circle cx="24" cy="24" r="9" fill="currentColor"/><circle cx="60" cy="24" r="9" fill="var(--hero-accent)"/><circle cx="96" cy="24" r="9" fill="currentColor"/><path d="M10 54 C10 38 38 38 38 54 M46 54 C46 38 74 38 74 54 M82 54 C82 38 110 38 110 54" fill="none" stroke="currentColor" stroke-width="4"/>', 'Participants', 'Buy side, sell side, service providers'],
      ['en-struct', '<path d="M60 6 V20 M28 36 V22 H92 V36" fill="none" stroke="currentColor" stroke-width="4"/><rect x="10" y="36" width="36" height="20" fill="none" stroke="currentColor" stroke-width="4"/><rect x="74" y="36" width="36" height="20" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Legal structures', 'LP, SPV, master-feeder'],
      ['en-market', '<path d="M8 50 L34 34 L58 42 L84 18 L112 10" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 58 H106" stroke="var(--hero-accent)" stroke-width="5"/>', 'Markets and liquid alternatives', 'What does retail access cost?'],
      ['en-short', '<path d="M8 12 L44 30 L70 22 L112 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 58 H112" stroke="currentColor" stroke-width="4"/>', 'Tax and short selling', 'Deferral, rebate, squeeze'],
    ],
    secs: [
      ['en-theory', 'Theory', 'Theory: why does the frame matter?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Buy side</b><p>Those who invest money: owners and their managers.</p></div>
<div><b>Sell side</b><p>Those who trade, issue and research for them.</p></div>
<div><b>General partner (GP)</b><p>Manages, with unlimited liability.</p></div>
<div><b>Limited partner (LP)</b><p>Contributes capital; can lose only that.</p></div>
<div><b>Prime broker</b><p>Finances, lends securities and settles for a fund.</p></div>
<div><b>Special purpose vehicle</b><p>Company created for one task, separate from others’ bankruptcy.</p></div>
<div><b>Rebate</b><p>Interest returned to the short seller on the collateral.</p></div>
<div><b>Systemic risk</b><p>Danger that one failure pulls down the economy.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Limited liability is an old invention: in the medieval Italian <i>commenda</i> one partner gave the money and stayed at home, the other sailed with the goods; if the ship was lost, the first lost only the capital given. It is the ancestor of today’s limited partnership. Short selling is just as old: around 1609 <b>Isaac Le Maire</b> and his partners in Amsterdam sold shares of the Dutch East India Company which they did not have, and in 1610 the first ban on short selling followed. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Alternatives live mostly outside the regulated public market. What the law does not arrange there <b>must be arranged by contract</b>: who decides, who bears the loss, who checks the values, when one may leave. The structure is therefore not a formality but part of the risk.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The investor is passive.</b> Limited liability protects only those who do not take part in management.</p>
<p><b>2. Service providers are independent.</b> Most of the great frauds had an administrator or auditor who was not.</p>
<p><b>3. Liquidity lasts.</b> The prime broker may raise its requirement exactly when capital is short.</p>
<p><b>4. Borrowed shares stay with us.</b> The lender may ask them back at any time.</p>
</div>`],
      ['en-who', 'Participants', 'Participants', T`
<deal map>
<viz who>
<table class="t"><tr><th>Buy side</th><th>What characterises it?</th></tr>
<tr><td>Plan sponsor</td><td>pension or health plan for employees; often outside managers</td></tr>
<tr><td>Foundation, endowment</td><td>charitable purpose, very long horizon</td></tr>
<tr><td>Family office</td><td>one or more very wealthy families</td></tr>
<tr><td>Sovereign wealth fund</td><td>state surplus for later generations or for stability</td></tr>
<tr><td>Private pools</td><td>hedge funds, private equity, funds of funds, managed futures</td></tr>
<tr><td>Public funds</td><td>US mutual funds (’40 Act), European UCITS</td></tr>
<tr><td>Master limited partnership</td><td>listed partnership, often energy infrastructure, taxed once</td></tr></table>
<h3>The most powerful service provider: the prime broker</h3>
<viz margin>
<p>Other service providers: <b>auditors</b> (yearly report, tax), <b>attorneys</b> (structure and documents), <b>administrators</b> (net asset value, investor register), <b>custodians and depositories</b> (safekeeping and settlement), <b>index providers</b>, <b>consultants</b>. With a consultant always ask who pays: a fee from recommended managers is a conflict of interest.</p>
<p><b>Inside a firm:</b> front office (decision and trading), middle office (risk, control), back office (settlement, accounting). Separation of the three is the simplest defence against abuse.</p>
<h3>Fund or separately managed account?</h3>
<viz sma>`],
      ['en-struct', 'Structures', 'Legal structures', T`
<deal lp>
<p>In reality the general partner is usually a limited liability company itself, and a third company gives the investment advice. The same people may work in all three; the point is to separate liabilities.</p>
<deal mf>
<p>In a <b>master-feeder</b> structure investors with different tax positions pay into different feeder funds, but the money is invested together. This ensures identical positions and tax neutrality.</p>
<table class="t"><tr><th>Structure</th><th>Purpose</th></tr>
<tr><td>Corporation</td><td>limited liability, profit distributed in proportion to shares</td></tr>
<tr><td>Limited liability company (LLC)</td><td>limited liability, flexible distribution</td></tr>
<tr><td>Limited partnership</td><td>active manager + passive investors, income taxed at investors</td></tr>
<tr><td>Bankruptcy-remote SPV</td><td>assets do not fall into the bankruptcy of the sponsor</td></tr></table>
<h3>Documents and conflicts</h3>
<viz doc>
<p><b>The LPA</b> contains investor protection (strategy limits, key persons, removal of the GP, advisory committee, co-investment) and economic terms (fees, carried interest, hurdle, distributions). In private equity a fund lasts 7–10 years with yearly extensions of at most about three years, during which the fee falls. The size of the fund should fit the strategy: neither too small for diversification nor so large that good deals run out.</p>
<p><b>Holdup problem:</b> parties do not cooperate because each fears giving bargaining power to the other. Answer: incentives through final wealth, not through yearly fees.</p>`],
      ['en-market', 'Markets', 'Markets, regulation, liquid alternatives', T`
<table class="t"><tr><th>Market</th><th>What happens there?</th></tr>
<tr><td>Primary</td><td>placement of new securities: issues, securitisation; also an exit for private equity</td></tr>
<tr><td>Secondary</td><td>trading of existing securities; <i>market makers</i> buy at the bid and sell at the ask</td></tr>
<tr><td>Third</td><td>listed shares traded outside the exchange, by dealers</td></tr>
<tr><td>Fourth</td><td>direct electronic trading, including dark pools</td></tr>
<tr><td>Private</td><td>negotiated deals; advantage: discretion and flexible terms; disadvantage: less information and protection</td></tr></table>
<p><b>Regulation</b> protects participants and the whole economy. For hedge funds it takes five forms: rules of establishment, of managers, of distribution, of operation, and taxes and fees. In the EU: <b>MiFID</b> (investment services), <b>UCITS</b> (retail funds), <b>AIFMD</b> (managers of alternative funds). Common vehicles: SICAV and SICAF in Luxembourg, ICAV in Ireland, exempted companies on the Cayman Islands. Details: <a href="#/caia2reg/regulation">Regulation and Compliance</a>.</p>
<h3>Liquid alternatives</h3>
<p>“Liquid” means here above all <b>retail access</b>. Five kinds: unconstrained clone, constrained clone, liquidity-based replication, skill-based replication, absolute return or diversified product.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">US mutual fund</span><p>Assets at least 300% of borrowing; at most 15% illiquid.</p></div><div class="fcard"><span class="flabel">UCITS</span><p>Stricter borrowing limit; at most 10% illiquid; diversification rule.</p></div></div>
<viz liquid>
<p>Four factors decide the difference in performance: permitted strategy, illiquidity, fees, skill. Studies generally find somewhat lower risk and somewhat lower return for the liquid versions.</p>`],
      ['en-short', 'Tax and shorts', 'Taxation and short selling', T`
<p>Tax may be levied on <b>income</b> (wages, interest, dividends, gains), on <b>wealth</b> (property, estate), and on <b>transactions</b> (stamp duty, financial transaction tax). Interest and dividends are typically taxed when received, gains when realised: this deferral is an advantage in itself.</p>
<viz tax>
<p><b>Withholding tax:</b> on dividends paid abroad the source country deducts tax; treaties reduce double taxation, and pension funds often may reclaim it.</p>
<h3>Short selling</h3>
<deal shortsale>
<div class="fgrid"><div class="fcard"><span class="flabel">Result of the short seller</span>$$P_0 - P_1 - D + r_{reb}\,C$$</div><div class="fcard"><span class="flabel">Collateral</span>$$C = 1.02\,P_0$$</div></div>
<viz short>
<viz squeeze>
<table class="t"><tr><th>Danger</th><th>What does it mean?</th></tr>
<tr><td>Special stock</td><td>hard to borrow, low or negative rebate</td></tr>
<tr><td>Crowded short</td><td>many similar positions at the same time</td></tr>
<tr><td>Buy-in</td><td>the broker ends the loan, the position must be closed</td></tr>
<tr><td>Short squeeze</td><td>forced purchases push up the price</td></tr></table>`],
      ['en-prac', 'In practice', 'How is it done in practice? Launching a small hedge fund', T`
<ol class="steps">
<li><b>Investors</b><span class="who">founders</span><p>60 million is promised: half by domestic taxable investors, half by foreign ones and pension funds.</p></li>
<li><b>Structure</b><span class="who">attorney</span><p>Master fund with a domestic partnership and an offshore company as feeders; separate companies for GP and adviser.</p></li>
<li><b>Documents</b><p>Memorandum, partnership agreement, subscription agreement, management company agreement.</p></li>
<li><b>Prime broker</b><span class="who">COO</span><p>Two are chosen, so that one alone cannot stop the fund; margin terms are fixed for 90 days.</p></li>
<li><b>Administrator and auditor</b><p>Independent; the administrator calculates net asset value monthly.</p></li>
<li><b>Registration</b><span class="who">compliance</span><p>Manager’s licence, rules of marketing by country.</p></li>
<li><b>Investors’ due diligence</b><p>They call the administrator directly, not through the manager.</p></li>
<li><b>Start</b><p>First short positions: only shares with stable lenders, at most 10% of short interest in any one.</p></li>
</ol>`],
    ],
    deals: {
      map: { w: 740, h: 300, aria: 'Participants around a fund', nodes: { I: { x: 100, y: 60, label: 'Buy side', sub: 'asset owner', kind: 'me', w: 130 }, F: { x: 370, y: 60, label: 'Fund', sub: 'manager', kind: 'bank', w: 130 }, S: { x: 640, y: 60, label: 'Sell side', sub: 'bank, broker', kind: 'mkt', w: 130 }, P: { x: 370, y: 230, label: 'Service providers', sub: 'administrator, auditor', kind: 'mkt', w: 180 } }, edges: [{ from: 'I', to: 'F', label: 'capital', color: 'c1' }, { from: 'F', to: 'S', label: 'orders', lane: 1, color: 'c4' }, { from: 'S', to: 'F', label: 'securities', lane: 1, color: 'c3' }, { from: 'P', to: 'F', label: 'control, valuation', color: 'c5' }], caption: 'The fund decides, but it neither holds nor values its assets alone: that is the task of independent service providers.' },
      lp: { w: 740, h: 290, aria: 'Limited partnership', nodes: { L: { x: 105, y: 60, label: 'Limited partners', sub: 'passive investors', kind: 'me', w: 150 }, F: { x: 400, y: 60, label: 'Partnership', sub: 'the fund', kind: 'bank', w: 130 }, A: { x: 650, y: 60, label: 'Investments', sub: 'companies, securities', kind: 'mkt', w: 150 }, G: { x: 400, y: 225, label: 'General partner', sub: 'manages, is liable', kind: 'bank', w: 150 } }, edges: [{ from: 'L', to: 'F', label: 'capital', lane: 1, color: 'c1' }, { from: 'F', to: 'L', label: 'profit share', lane: 1, color: 'c3' }, { from: 'F', to: 'A', label: 'invests', color: 'c4' }, { from: 'G', to: 'F', label: 'decisions', lane: 1, color: 'c5' }, { from: 'F', to: 'G', label: 'fee, carry', lane: 1, color: 'c2' }], caption: 'A partnership usually pays no tax itself: income passes through to the partners.' },
      mf: { w: 740, h: 290, aria: 'Master-feeder structure', nodes: { A: { x: 110, y: 60, label: 'Taxable at home', sub: 'investors', kind: 'me', w: 150 }, B: { x: 110, y: 220, label: 'Foreign, exempt', sub: 'investors', kind: 'me', w: 150 }, X: { x: 380, y: 60, label: 'Onshore feeder', sub: 'partnership', kind: 'bank', w: 140 }, Y: { x: 380, y: 220, label: 'Offshore feeder', sub: 'company', kind: 'bank', w: 140 }, M: { x: 650, y: 140, label: 'Master fund', sub: 'one portfolio', kind: 'mkt', w: 130 } }, edges: [{ from: 'A', to: 'X', label: 'capital', color: 'c1' }, { from: 'B', to: 'Y', label: 'capital', color: 'c1' }, { from: 'X', to: 'M', color: 'c4' }, { from: 'Y', to: 'M', color: 'c4' }], caption: 'Two entrances, one portfolio: the same trades and the same gross return for everyone.' },
      shortsale: { w: 740, h: 290, aria: 'Short sale', nodes: { L: { x: 100, y: 60, label: 'Lender', sub: 'owner of the share', kind: 'mkt', w: 140 }, S: { x: 400, y: 60, label: 'Short seller', sub: 'fund', kind: 'me', w: 130 }, B: { x: 655, y: 60, label: 'Buyer', sub: 'on the market', kind: 'mkt', w: 120 }, K: { x: 400, y: 225, label: 'Collateral', sub: '102% cash', kind: 'bank', w: 130 } }, edges: [{ from: 'L', to: 'S', label: 'share', lane: 1, color: 'c1' }, { from: 'S', to: 'L', label: 'dividend', lane: 1, color: 'c2' }, { from: 'S', to: 'B', label: 'sells', lane: 1, color: 'c1' }, { from: 'B', to: 'S', label: 'price', lane: 1, color: 'c3' }, { from: 'S', to: 'K', label: 'price + 2%', lane: 1, color: 'c4' }, { from: 'K', to: 'S', label: 'rebate', lane: 1, color: 'c3' }], caption: 'The proceeds do not reach the seller’s pocket: they serve as collateral. The real return on them is the rebate.' },
    },
    viz: { who: vizWho, margin: vizMargin, sma: vizSma, doc: vizDoc, liquid: vizLiq, tax: vizTax, short: vizShort, squeeze: vizSqueeze },
    qa: [
      ['Compare the roles of the prime broker, the administrator and the custodian.', 'The prime broker finances positions, lends securities, clears and settles trades, reports; it can call for margin. The administrator keeps the books, calculates net asset value and keeps the register of investors. The custodian holds the assets safely. Independence of the last two protects investors against false valuation and against assets which do not exist.', ['financing and lending', 'net asset value', 'safekeeping, independence']],
      ['What advantages and what danger does a separately managed account have compared with a fund?', 'The investor owns the assets directly, the strategy fits their needs (for example tax), positions are transparent, and withdrawals of others cause no loss. The danger: without a limited liability vehicle, losses on leverage and derivatives may exceed the capital paid in. For the manager it is also more laborious.', ['ownership, transparency', 'no dilution by others', 'loss beyond capital']],
      ['Distinguish adverse selection from moral hazard, with an example from private partnerships.', 'Adverse selection arises before the contract, from hidden quality: mainly weak managers accept unfavourable terms, or advertise aggressively. Moral hazard arises after it, from hidden action: the manager takes too much risk or works less. Against the first, due diligence helps; against the second, incentives, reporting and contractual limits.', ['before the contract', 'after the contract', 'due diligence, incentives']],
      ['Why does a liquid alternative fund often achieve less than the private fund with the same strategy?', 'It may borrow less, must be more diversified, and may hold only few illiquid assets, so it gives up part of the leverage and illiquidity premium. The best managers may be attracted to private funds by performance fees. Lower fees work in the opposite direction, and may turn the result around in weak years.', ['leverage, concentration, illiquidity', 'skill', 'lower fees']],
      ['What cash flows and risks does a short seller face besides the change of price?', 'They post the proceeds plus a margin as collateral, receive a rebate on it (low or negative if the share is hard to borrow), and pay a substitute dividend. Loss is unlimited; the lender may recall the share, the broker may close the position, and in a crowded trade a short squeeze may follow.', ['collateral, rebate', 'substitute dividend', 'recall, squeeze']],
    ],
    probs: [
      ['Short sale', 'A fund sells short 5,000 shares at 62, and buys them back after one year at 65. Dividend 0.80, collateral 102%, rebate 1.5%. Result?', [
        ['Price', T`$$62 - 65 = -3.00$$`],
        ['Dividend and rebate', T`$$-0.80 + 62\cdot 1.02\cdot 1.5\% = -0.80 + 0.949 = 0.149$$`],
        ['Total', T`$$5000\cdot(-3.00 + 0.149) = -14\,257$$`]]],
      ['Margin call', 'A fund with 50 million of capital holds assets of 200 million. The prime broker requires 20%. By how much may assets fall before a call?', [
        ['Debt', T`$$200 - 50 = 150$$`],
        ['Limit value', T`$$\frac{V - 150}{V} = 0.20 \;\Rightarrow\; V = \frac{150}{0.80} = 187.5$$`],
        ['Fall', T`$$1 - 187.5/200 = 6.25\%$$`]]],
      ['Leverage of a mutual fund', 'A fund has net assets of 90 million. How much may it borrow at most under the 300% rule? What is the leverage then?', [
        ['Rule', T`$$90 + B \ge 3B \;\Rightarrow\; B \le 45$$`],
        ['Leverage', T`$$\frac{90 + 45}{90} = 1.5$$`],
        ['Interpretation', 'Debt is at most a third of total assets, or half of net assets.']]],
      ['Tax deferral', 'We invest 200 for 15 years at 6%, with a 25% tax rate. What is the difference between yearly tax and tax at sale?', [
        ['Yearly', T`$$200\cdot(1 + 0.06\cdot 0.75)^{15} = 387.1$$`],
        ['At sale', T`$$200\cdot\left(1 + (1.06^{15} - 1)\cdot 0.75\right) = 409.5$$`],
        ['Difference', T`$$409.5 - 387.1 = 22.4$$`]]],
      ['Days to cover', 'Short interest in a share is 24 million, daily turnover 4 million. How many days are needed if short sellers may give at most 30% of turnover?', [
        ['Days to cover', T`$$24/4 = 6$$`],
        ['Realistic', T`$$\frac{24}{4\cdot 0.30} = 20$$`],
        ['Meaning', 'For four weeks buyers would be pushing the price up: the danger of a squeeze is high.']]],
    ],
    mcq: [
      ['Which of them belongs to the buy side?', ['a sovereign wealth fund', 'an underwriter', 'a retail broker', 'a market maker'], 0, 'It invests money and buys investments. The other three offer services in the sale of securities.'],
      ['Net asset value of a hedge fund should preferably be calculated by:', ['an independent administrator', 'the portfolio manager', 'the largest investor', 'the regulator'], 0, 'Whoever is paid by the value should not calculate it. The administrator has no interest in the result.'],
      ['In a limited partnership unlimited liability is borne by:', ['the general partner', 'the limited partners', 'the custodian', 'nobody'], 0, 'The general partner manages and is liable. Limited partners lose at most their contribution.'],
      ['Purpose of a bankruptcy-remote vehicle:', ['the sponsor’s bankruptcy should not reach the assets', 'avoiding every tax', 'increasing the yearly fee', 'becoming a listed company'], 0, 'Assets are legally separated, so creditors of the sponsor cannot reach them. Investors then judge only the quality of the assets.'],
      ['Why is a master-feeder structure used?', ['joint portfolio for investors taxed differently', 'to hide the investors', 'for higher leverage only', 'because UCITS require it'], 0, 'Taxable domestic investors use one feeder, foreign and tax-exempt ones another. The money is nevertheless managed together.'],
      ['Moral hazard:', ['arises after the contract has been concluded', 'arises before it', 'exists only with insurance companies', 'means a fraud that has been proved'], 0, 'Behaviour changes because the other side cannot observe it. Before the contract, the problem would be adverse selection.'],
      ['Which limits does a liquid alternative fund have to observe?', ['leverage, concentration, illiquid assets', 'only the number of investors', 'only the salary of managers', 'none'], 0, 'Daily redemption for private investors requires limits on debt, large single positions and assets that cannot be sold.'],
      ['Which factor favours the liquid version over the private fund?', ['lower fees', 'more leverage', 'illiquidity premium', 'freedom of concentration'], 0, 'Funds for the public usually charge no or lower incentive fees. Leverage and illiquidity are the strengths of the private form.'],
      ['The substitute dividend is paid by:', ['the short seller to the lender', 'the lender to the short seller', 'the company to the short seller', 'the buyer to the broker'], 0, 'The borrowed share has been sold, and the company pays its new owner. The short seller must replace what the lender loses.'],
      ['A share “on special” means for the short seller:', ['a low or negative rebate', 'a higher rebate than usual', 'exemption from collateral', 'a free loan'], 0, 'Shares in great demand are expensive to borrow. The lender passes on hardly any interest on the cash collateral, or even demands money.'],
      ['Short at 40, bought back at 35, dividend 1, rebate 0.60. Result:', ['+4.60', '+5.60', '+3.40', '−4.60'], 0, '5 − 1 + 0.60.'],
      ['An offshore master fund without corporate tax serves mainly:', ['tax neutrality', 'the evasion of investors’ tax at home', 'higher market return', 'the protection of the manager from audit'], 0, 'The fund itself should not add another layer of tax. Investors still pay the tax due in their own country.'],
    ],
    sum: {
      formulas: [['short sale', T`$P_0 - P_1 - D + r_{reb}C$`, 'C: collateral, about 102%'], ['margin limit', T`$V = \frac{\text{debt}}{1 - m}$`, 'm: required ratio'], ['days to cover', T`$\frac{\text{short interest}}{\text{daily turnover}}$`, ''], ['tax at sale', T`$1 + ((1+r)^n - 1)(1 - t)$`, 'per unit invested']],
      mistakes: [['The prime broker is part of the fund.', 'It is an outside firm with its own interests.'], ['The short seller may spend the proceeds.', 'They are collateral.'], ['Offshore = tax-free investor.', 'Tax is still due at home.'], ['Limited partners may manage without a consequence.', 'They may lose limited liability.']],
      terms: [['street name', 'the broker is registered as the owner on behalf of the client'], ['soft dollars', 'research paid for by commissions'], ['OCIO', 'outsourced chief investment officer'], ['LPAC', 'advisory committee of limited partners'], ['dark pool', 'trading venue without visible orders'], ['buy-in', 'compulsory closing of a short position']],
      goals: [['Participants', '<a href="#en-who">Part 1</a>, T1–T2, P2'], ['Structures and contracts', '<a href="#en-struct">Part 2</a>, T3'], ['Markets, regulation, liquid alternatives', '<a href="#en-market">Part 3</a>, T4, P3'], ['Tax and short selling', '<a href="#en-short">Part 4</a>, T5, P1, P4–P5']],
      note: 'Belongs to the introductory topic of CAIA Level I, in 2026 and 2027 alike. Rules and limits quoted here change; before a real decision look up the current ones. Previous: <a href="#/caia1in/what">What Is an Alternative Investment?</a> Next: <a href="#/caia1in/quant">Quantitative Foundations</a>.',
    },
    defs: { P0: ['Price at the short sale', ''], P1: ['Price at the buyback', ''], D: ['Dividend', 'Paid to the lender of the share.'], rb: ['Rebate rate', 'Interest on the collateral returned to the borrower.'], C: ['Collateral', ''], V: ['Value of assets', ''], m: ['Required capital ratio', ''], E: ['Own capital', ''], A: ['Assets', ''] },
    symbols: [['P_0', 'P0'], ['P_1', 'P1'], ['D', 'D'], ['r_{reb}', 'rb'], ['C', 'C'], ['V', 'V'], ['m', 'm'], ['E', 'E'], ['A', 'A']],
    terms: [['carried interest', 'The manager’s share of profit.'], ['hurdle', 'Minimum return before the manager shares in the profit.'], ['securitisation', 'Pooling assets and issuing securities on them.'], ['co-investment', 'Direct investment beside the fund, usually at a lower fee.'], ['net asset value', 'Value of assets minus debts, per share or in total.'], ['ex-date', 'First day on which the share trades without the dividend.']],
  });
})();
