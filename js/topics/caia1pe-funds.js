/* CAIA Level I · Private Equity · Private Equity Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, mean, sdev, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const irr = cf => { let a = -0.95, b = 5; const v = r => cf.reduce((s, x, t) => s + x / (1 + r) ** t, 0); if (v(a) * v(b) > 0) return NaN; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (v(a) * v(m) <= 0) b = m; else a = m; } return (a + b) / 2; };

  function vizJ(root) {
    const f = frame(root, 'Life of a fund: calls, distributions, J-curve', 'Commitment 100 million. Capital is called over the first years, distributions come later; management fee 2% of the commitment for 5 years, then of what remains invested.');
    const m = slider(f.ctr, { label: 'Multiple reached by investments', min: 0.5, max: 4, step: 0.1, value: 2.2, format: v => n1(v) + '×' }, upd);
    const h = slider(f.ctr, { label: 'Average holding period (years)', min: 3, max: 8, step: 1, value: 5, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Investment period (years)', min: 2, max: 6, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const N = 14, cf = Array(N + 1).fill(0), I = 90 / k.value; let fee = 0;
      for (let y = 0; y < k.value; y++) { cf[y] -= I; cf[y + h.value] += I * m.value; }
      for (let y = 0; y < 10; y++) { let left = 0; for (let j = 0; j < k.value; j++) if (y >= j && y < j + h.value) left += I; const x = 0.02 * (y < 5 ? 100 : left); cf[y] -= x; fee += x; }
      let c = 0; const C = cf.map((x, t) => { c += x; return [t, c]; }), lo = Math.min(...C.map(q => q[1])), r = irr(cf);
      draw(f.plot, { height: 230, x: { domain: [0, N], label: 'Year', format: n0 }, y: { domain: [lo * 1.1, Math.max(20, ...C.map(q => q[1])) * 1.1], label: 'Cumulative cash flow (million)', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: C, color: C1, width: 3 }, { type: 'points', data: C, color: C1, r: 3 }] });
      const back = C.find(q => q[0] > 0 && q[1] >= 0);
      f.out.innerHTML = `<span>Deepest point: <b>${n0(lo)} million</b></span><span>Recovered: <b>${back ? 'year ' + back[0] : 'never'}</b></span><span>IRR before carried interest: <b>${isNaN(r) ? 'not defined' : h1(r)}</b></span><span>Fees: ${n1(fee)}</span>`;
      explain(f.calc, [
        ['Investments a year (90 million in total):', T`90/${k.value} = ${F(I, 1)}\text{ million}`],
        ['Distribution from each, after the holding period:', T`${F(I, 1)}\cdot ${F(m.value, 1)} = ${F(I * m.value, 1)}`],
        ['Result at the end:', T`90\cdot ${F(m.value, 1)} - 90 - ${F(fee, 1)} = ${F(c, 1)}`],
        ['The accounting J-curve has the same shape for another reason: fees and failures are booked immediately, gains only at the sale.', null],
      ]);
    }
    upd();
  }

  const wf = (I, S, h, t, cu, c) => { let x = S; const a = Math.min(x, I); x -= a; const p = Math.min(x, I * ((1 + h) ** t - 1)); x -= p; const need = cu > c ? p * c / (cu - c) * cu : 0, tot = cu > c ? p * c / (cu - c) : 0; const cz = Math.min(x, tot); x -= cz; return { cap: a, pref: p, cg: cz * cu, cl: cz * (1 - cu), rg: x * c, rl: x * (1 - c) }; };
  function vizWF(root) {
    const f = frame(root, 'The distribution waterfall', 'One investment of 100 million, sold in one amount. Preferred return compounded yearly, carried interest 20%.');
    const S = slider(f.ctr, { label: 'Proceeds (million)', min: 0, max: 300, step: 5, value: 180, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Preferred return', min: 0, max: 0.12, step: 0.01, value: 0.08, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 1, max: 8, step: 1, value: 4, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Catch-up', min: 0, max: 1, step: 0.25, value: 1, format: p0 }, upd);
    function upd() {
      const g = s => { const w = wf(100, s, h.value, t.value, c.value, 0.2); return w.cg + w.rg; }, w = wf(100, S.value, h.value, t.value, c.value, 0.2), G = w.cg + w.rg, L = S.value - G, X = linspace(0, 300, 150);
      draw(f.plot, { height: 200, x: { domain: [0, 300], label: 'Proceeds (million)', format: n0 }, y: { domain: [0, 44], label: 'Carried interest (million)', format: n0 }, legend: [{ label: 'carried interest', color: C1 }, { label: '20% of total profit', color: MUTED }], series: [{ type: 'line', data: [[0, 0], [100, 0], [300, 40]], color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(s => [s, g(s)]), color: C1, width: 3 }, { type: 'points', data: [[S.value, G]], color: C3, r: 7 }] });
      f.plot.insertAdjacentHTML('beforeend', table(['Step', 'Investors (LP)', 'Manager (GP)'], [['1. Capital returned', n1(w.cap), '0.0'], ['2. Preferred return', n1(w.pref), '0.0'], ['3. Catch-up', n1(w.cl), n1(w.cg)], ['4. 80/20 split', n1(w.rl), n1(w.rg)], ['<b>Total</b>', '<b>' + n1(L) + '</b>', '<b>' + n1(G) + '</b>']], [4]));
      f.out.innerHTML = `<span>GP’s share of the profit: <b>${S.value > 100 ? p1(G / (S.value - 100)) : 'no profit'}</b></span>`;
      explain(f.calc, [
        ['Preferred return due:', T`100\cdot(${F(1 + h.value, 2)}^{${t.value}} - 1) = ${F(100 * ((1 + h.value) ** t.value - 1), 1)}`],
        c.value > 0.2 ? ['Full catch-up amount for the GP:', T`${F(w.pref, 1)}\cdot\frac{0.20\cdot ${F(c.value, 2)}}{${F(c.value, 2)} - 0.20} = ${F(w.pref * 0.2 * c.value / (c.value - 0.2), 2)}\quad\text{(received: } ${F(w.cg, 2)})`] : ['Without catch-up the preferred return is a “hard” hurdle: the GP gets a share only of the profit above it.', null],
        ['Remainder:', T`${F(w.rl + w.rg, 1)}\ \to\ ${F(w.rl, 1)}\ \text{LP},\ ${F(w.rg, 1)}\ \text{GP}`],
        ['With full catch-up, in a good outcome the GP gets exactly 20% of the whole profit: then the preferred return only affects the order and timing.', null],
      ]);
    }
    upd();
  }

  function vizIRR(root) {
    const f = frame(root, 'IRR or multiple?', 'Two exits of the same 10 million investment. The preferred return is based on IRR, so it favours fast sales.');
    const a = slider(f.ctr, { label: 'Fast: yearly IRR', min: 0.05, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Fast: months', min: 1, max: 24, step: 1, value: 4, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Slow: yearly IRR', min: 0.02, max: 0.4, step: 0.01, value: 0.14, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Slow: years', min: 2, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const A = (1 + a.value) ** (s.value / 12), B = (1 + b.value) ** t.value;
      f.plot.innerHTML = bars([['Fast: IRR', a.value, C1], ['Slow: IRR', b.value, C4]].map(([x, v, c]) => ({ label: x, off: 0, w: 90 * v, color: c, text: p0(v) }))) + bars([['Fast: gain', 10 * (A - 1), C1], ['Slow: gain', 10 * (B - 1), C4]].map(([x, v, c]) => ({ label: x, off: 0, w: Math.min(100, v * 5), color: c, text: n2(v) + ' m' })));
      f.out.innerHTML = `<span>Multiples: <b>${n2(A)}×</b> and <b>${n2(B)}×</b></span><span>More money: <b>${A > B ? 'the fast one' : 'the slow one'}</b></span>`;
      explain(f.calc, [
        ['Fast:', T`${F(1 + a.value, 2)}^{${s.value}/12} = ${F(A, 2)}`],
        ['Slow:', T`${F(1 + b.value, 2)}^{${t.value}} = ${F(B, 2)}`],
        ['The investor lives on money, not on a percentage: what matters is also what they can do with money returned early. Both measures are needed.', null],
      ]);
    }
    upd();
  }

  function vizSub(root) {
    const f = frame(root, 'Subscription line: a higher IRR out of nothing', 'The fund buys for 100 million, sells after 5 years. It calls capital from investors only later, financing the beginning with a loan.');
    const S = slider(f.ctr, { label: 'Selling price (million)', min: 100, max: 300, step: 5, value: 170, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Capital call delayed by (years)', min: 0, max: 3, step: 0.25, value: 1, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Interest on the credit line', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const C = 100 * (1 + r.value) ** d.value, A = (S.value / 100) ** (1 / 5) - 1, B = (S.value / C) ** (1 / (5 - d.value)) - 1;
      f.plot.innerHTML = bars([['IRR without a line', A, C4], ['IRR with a line', B, C1]].map(([x, v, c]) => ({ label: x, ...mid(v, 120), color: c, text: h1(v) }))) + bars([['Profit without a line', S.value - 100, C4], ['Profit with a line', S.value - C, C1]].map(([x, v, c]) => ({ label: x, ...mid(v, 0.25), color: c, text: s1(v) })));
      f.out.innerHTML = `<span>IRR: <b>${h1(B - A)}</b></span><span>Profit: <b>${s1(100 - C)} million</b></span>`;
      explain(f.calc, [
        ['Without a line:', T`(${S.value}/100)^{1/5} - 1 = ${P(A, 1)}`],
        ['Amount called later, with interest:', T`100\cdot ${F(1 + r.value, 3)}^{${F(d.value, 2)}} = ${F(C, 1)}`],
        ['With a line:', T`(${S.value}/${F(C, 1)})^{1/${F(5 - d.value, 2)}} - 1 = ${P(B, 1)}`],
        ['IRR rises while the profit falls. For comparison ask for IRR calculated without the credit line, too.', null],
      ]);
    }
    upd();
  }

  function vizCEF(root) {
    const f = frame(root, 'Listed fund: net asset value and price', 'Buyer of a closed-end fund (such as a BDC): the return depends also on the change in premium or discount.');
    const a = slider(f.ctr, { label: 'Premium at purchase', min: -0.4, max: 0.3, step: 0.01, value: 0.05, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Premium at sale', min: -0.5, max: 0.3, step: 0.01, value: -0.15, format: h0 }, upd);
    const g = slider(f.ctr, { label: 'Change in net asset value', min: -0.4, max: 0.4, step: 0.01, value: -0.05, format: h0 }, upd);
    const d = slider(f.ctr, { label: 'Dividend / net asset value', min: 0, max: 0.12, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const p = 20 * (1 + a.value), N = 20 * (1 + g.value), q = N * (1 + b.value), D = 20 * d.value, R = (q + D) / p - 1, V = (N + D) / 20 - 1;
      f.plot.innerHTML = bars([['Return on net asset value', V, C4], ['Return on price', R, C1]].map(([x, v, c]) => ({ label: x, ...mid(v, 80), color: c, text: h1(v) })));
      f.out.innerHTML = `<span>Price: <b>${n2(p)} → ${n2(q)}</b></span><span>Effect of the premium: <b>${h1(R - V)}</b></span>`;
      explain(f.calc, [
        ['Premium:', T`\frac{\text{price}}{NAV} - 1`],
        ['Purchase price:', T`20\cdot(1 ${a.value < 0 ? '-' : '+'} ${F(Math.abs(a.value), 2)}) = ${F(p, 2)}`],
        ['Selling price:', T`20\cdot ${F(1 + g.value, 2)}\cdot(1 ${b.value < 0 ? '-' : '+'} ${F(Math.abs(b.value), 2)}) = ${F(q, 2)}`],
        ['Return:', T`\frac{${F(q, 2)} + ${F(D, 2)}}{${F(p, 2)}} - 1 = ${P(R, 1)}`],
        ['In a crisis net asset value falls and the discount widens as well: a double loss for those who have to sell.', null],
      ]);
    }
    upd();
  }

  function vizTox(root) {
    const f = frame(root, 'Toxic PIPE: the death spiral', 'A company with 10 million shares raises 20 million through a convertible with a floating price: always 20% below the current share price. Total value of the company does not change by itself.');
    const S = slider(f.ctr, { label: 'Share price now', min: 4, max: 20, step: 0.5, value: 10, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Price falls to', min: 0.5, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Discount of conversion', min: 0, max: 0.4, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const g = p => 20 / (p * (1 - c.value)), X = linspace(0.5, 20, 78), sh = q => q / (10 + q), fix = 20 / (S.value * (1 - c.value));
      draw(f.plot, { height: 210, x: { domain: [0.5, 20], label: 'Share price at conversion', format: n0 }, y: { domain: [0, 1], label: 'Stake of the new investors', format: p0 }, legend: [{ label: 'floating price (toxic)', color: C2 }, { label: 'fixed price (traditional)', color: C3 }], series: [{ type: 'hline', value: sh(fix), color: C3 }, { type: 'line', data: X.map(p => [p, sh(g(p))]), color: C2, width: 3 }, { type: 'points', data: [[x.value, sh(g(x.value))]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>New shares: <b>${n1(g(x.value))} million</b></span><span>Stake of the new investors: <b>${p0(sh(g(x.value)))}</b></span><span>With a fixed price: ${p0(sh(fix))}</span>`;
      explain(f.calc, [
        ['Floating conversion price:', T`${F(1 - c.value, 2)}\cdot ${F(x.value, 1)} = ${F(x.value * (1 - c.value), 2)}`],
        ['New shares:', T`\frac{20}{${F(x.value * (1 - c.value), 2)}} = ${F(g(x.value), 2)}\text{ million}`],
        ['Stake:', T`\frac{${F(g(x.value), 2)}}{10 + ${F(g(x.value), 2)}} = ${P(sh(g(x.value)), 0)}`],
        ['The lower the price, the more shares; dilution lowers the price further. Investors are even interested in the fall (they may sell short). This is why it is a last resort only.', null],
      ]);
    }
    upd();
  }

  const vizRoute = root => caseLab(root, 'Which route?', '', [
    ['A small foundation wants 15 funds with 5 million.', 0, '', 'A fund of funds diversifies even small amounts.'],
    ['A large pension fund signs a commitment of 50 million to a buyout fund.', 1, '', 'Limited partner in a fund.'],
    ['The manager offers its investor an extra 20 million stake in one company, without carried interest.', 2, '', 'Co-investment on preferential terms.'],
    ['A sovereign wealth fund’s own team buys an airport without a manager.', 3, '', 'Direct investment.'],
    ['A private person buys shares of a BDC through a stockbroker.', 4, '', 'Private equity in public form.'],
    ['An investor buys another LP’s seven-year-old stake at 88% of net asset value.', 5, '', 'Secondary market.'],
  ], ['Fund of funds', 'Fund', 'Co-investment', 'Direct', 'Listed vehicle', 'Secondary']);

  KT.chapter({
    id: 'caia1pe/funds', level: 'C1',
    kicker: 'CAIA Level I · Private Equity',
    title: 'Private Equity Funds',
    lead: 'Most investors do not buy companies but sign a promise: when the manager calls, we pay. We go through the ten-year life of a fund, divide the profit step by step along the waterfall, and look at the ways in which private equity appears on the stock exchange.',
    tex: T`\text{GP catch-up} = \text{pref}\cdot\frac{\htmlClass{c-prem}{c}}{1 - \htmlClass{c-prem}{c}}`,
    legend: [['c-prem', 'carried interest, usually 20%']],
    story: [
      ['pf-life', '<path d="M6 24 C20 60 44 60 62 32 S98 8 114 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M6 24 H114" stroke="currentColor" stroke-width="3"/>', 'Partners and stages', 'Who is who, life of a fund'],
      ['pf-terms', '<path d="M10 10 H40 V26 H64 V42 H88 V58 H112" fill="none" stroke="currentColor" stroke-width="5"/><path d="M40 10 V26 M64 26 V42 M88 42 V58" stroke="var(--hero-accent)" stroke-width="6"/>', 'Fees and terms', 'Waterfall, clawback, key person'],
      ['pf-public', '<path d="M8 54 L30 40 L50 46 L74 22 L112 12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 48 L30 20 L50 40 L74 34 L112 28" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'In public vehicles', 'BDC, PIPE, listed managers'],
      ['pf-sec', '<path d="M14 24 H92 L78 10 M106 42 H28 L42 56" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Funds of funds, secondary market', 'Diversification and early exit'],
    ],
    secs: [
      ['pf-theory', 'Theory', 'Theory: a partnership for ten years', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>General partner (GP)</b><p>Manages the fund and decides on investments.</p></div>
<div><b>Limited partner (LP)</b><p>Investor; its liability is limited to its commitment.</p></div>
<div><b>Commitment</b><p>Promised amount, not yet paid.</p></div>
<div><b>Capital call (drawdown)</b><p>The manager asks for a part of the commitment.</p></div>
<div><b>Vintage year</b><p>Year of the first drawdown or start.</p></div>
<div><b>Carried interest</b><p>Manager’s share of the profit, usually 20%.</p></div>
<div><b>Preferred return (hurdle)</b><p>Minimum return due to investors first.</p></div>
<div><b>Dry powder</b><p>Committed but not yet invested money.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Carried interest is said to have originated in long-distance trade: captains of ships and Italian merchants of the 11th to 13th centuries were given a share of the profit on goods “carried” with the money of others. The Venetian <i>commenda</i> was a partnership for one voyage: one party gave the money, the other sailed; at the end they settled the accounts, and divided the profit, often three quarters to one quarter. Today’s fund is the same with a ten-year voyage. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>We put a captain in charge of our money for ten years, and we cannot call the ship back. So everything depends on the contract written in the harbour: when do they get their share, what happens if the first load is profitable and the second sinks, and who takes the wheel if the captain leaves? <b>The terms of a private equity fund are not legal decoration but the only tool for steering.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Investors can always pay.</b> A missed call has severe penalties; liquidity must be planned.</p>
<p><b>2. Net asset value is a reasonable estimate.</b> It is appraised by the manager, with delay.</p>
<p><b>3. The manager will want another fund.</b> Reputation disciplines better than the courts.</p>
<p><b>4. Good managers can be accessed.</b> The best funds are oversubscribed; the poor ones welcome everybody (adverse selection).</p>
</div>`],
      ['pf-life', 'Partners, stages', 'Partners, stages and risks', T`
<deal lev>
<p>Three levels are called “private equity”: the <b>firm</b> (manager), its <b>funds</b>, and the <b>portfolio companies</b>. A fund usually holds 10 to 30 companies, lives for about ten years, and can be prolonged by one to three.</p>
<p><b>Five functions of a fund:</b> pooling capital · screening and selecting · financing · control and coaching · organising exits.</p>
<p><b>Five stages:</b> (1) fundraising; (2) sourcing investments; (3) investing; (4) operations and management; (5) windup and liquidation. The manager raises a new fund every three to five years.</p>
<viz j>
<viz route>
<p><b>Four risks (for LPs):</b> <i>market</i> (value), <i>liquidity</i> (small secondary market), <i>commitment or funding</i> (calls come at an unknown time), <i>realisation</i> (the invested capital is not recovered at the end).</p>
<p><b>Relationship of GP and LP in three phases:</b> <i>entry and establish</i> (hard to raise the first fund) → <i>build and harvest</i> (loyal investors, growing funds) → <i>decline, exit or transition</i> (wealthy partners, too large a fund, generational change). Past performance of a team says more here than in listed markets, though this persistence has weakened.</p>
<p><b>Venture or buyout fund?</b> Three differences: launching new companies vs using existing assets; backing entrepreneurs vs working with experienced managers; minority or shared control vs a majority. Buyout funds are less risky: mature companies, less specialisation, easier exit. Investors in venture capital expect 4 to 8 percentage points above shares, for business risk, liquidity risk, and undiversified (idiosyncratic) risk.</p>`],
      ['pf-terms', 'Terms', 'Fees and terms', T`
<viz wf>
<div class="fgrid"><div class="fcard"><span class="flabel">Catch-up (full, 100%)</span>$$\text{pref}\cdot\frac{c}{1-c}$$</div><div class="fcard"><span class="flabel">Premium of a listed fund</span>$$\frac{\text{price}}{NAV} - 1$$</div></div>
<ul><li><b>Management fee:</b> 1.5–2.5% of <i>committed</i> capital in the investment period, afterwards of <i>invested</i> capital. In buyouts additional fees: transaction, monitoring, directors’, break-up fees; investors now usually demand that these be offset against the management fee.</li>
<li><b>Fund-as-a-whole</b> (European) or <b>deal-by-deal</b> (American) carry: the first is better for investors.</li>
<li><b>Clawback:</b> carried interest received in excess must be repaid at the end. An <b>escrow</b> account makes it safer.</li></ul>
<viz irr>
<viz sub>
<h3>Incentives gone wrong</h3>
<p>If the preferred return is out of reach, the manager’s option is far out of the money: desperate risk-taking or loss of interest may follow. A too large fund makes the fixed fee the main income: 1.5% on 10 billion is 150 million a year. Counterweights: the GP’s own money (<b>hurt money</b>, usually at least 1% of the fund, but a considerable part of their wealth), and future funds.</p>
<table class="t"><tr><th>Clause</th><th>What does it allow?</th></tr>
<tr><td>Key person</td><td>investment is suspended if named partners leave</td></tr>
<tr><td>Bad leaver</td><td>removal of the GP for cause, by simple majority, without compensation</td></tr>
<tr><td>Good leaver</td><td>termination without cause, by a qualified majority (usually above 75%), with 6–12 months’ fee</td></tr>
<tr><td>Covenants</td><td>limits per company (e.g. 20–25%), on borrowing, co-investment, new funds</td></tr></table>
<h3>How do private equity and hedge funds differ?</h3>
<p>Private equity: no fee on unrealised gains, usually with a hurdle and clawback, capital called gradually, no redemption. Hedge funds: yearly or quarterly incentive fee on net asset value, high-water mark, all of the money paid at the beginning, periodic redemption.</p>`],
      ['pf-public', 'Public forms', 'Private equity in public vehicles', T`
<p><b>Business development company (BDC):</b> listed closed-end fund in the US that invests at least 70% in smaller, mainly private companies, and offers them managerial help. It pays no corporate tax if it distributes at least 90% of its income. Return may be close to that of small shares: when private equity is priced by the market every day, its diversification seems much smaller.</p>
<viz cef>
<p><b>PIPE</b> (private investment in public equity): a listed company sells shares privately, quickly, usually at a discount. Types: private or registered common shares, convertible preferred or debt, equity line of credit.</p>
<viz tox>
<table class="t"><tr><th></th><th>Traditional PIPE</th><th>Structured (toxic) PIPE</th></tr>
<tr><td>Conversion price</td><td>fixed</td><td>floating, falls with the share price</td></tr>
<tr><td>Risk of price fall borne by</td><td>the investor</td><td>existing shareholders</td></tr>
<tr><td>Who issues it?</td><td>also sound companies</td><td>companies in distress</td></tr></table>
<p><b>Listed managers:</b> some private equity firms are themselves on the exchange: buying their share gives a share of the <i>fees</i>, not of the funds’ return. Listing gives capital and liquidity, but a disciplined, concentrated private ownership may be lost.</p>
<h3>Private or public?</h3>
<p>For private ownership: concentrated owners, long horizon, strong incentives, less regulation. For listing: liquidity, price as information, publicity, investor protection. Neither is better in general; it depends on the company and its stage.</p>`],
      ['pf-sec', 'Funds of funds, secondaries', 'Funds of funds and the secondary market', T`
<table class="t"><tr><th>For funds of funds</th><th>Against</th></tr>
<tr><td>diversification by manager, vintage, region · access to closed funds · expertise, network · scaling for both small and huge investors · learning</td><td>second layer of fees · loss of control and information · slower investment</td></tr></table>
<p>Single funds may lose everything; with 15–20 funds the chance of a total loss is minimal, but so is that of a tenfold gain. Own team or fund of funds? The same break-even calculation applies as for <a href="#/caia1hf/funds">hedge funds</a>.</p>
<h3>Secondary market</h3>
<p>The LP sells its stake to another investor before the end of the fund. <b>Seller’s motives:</b> liquidity need, rebalancing (<i>denominator effect</i>), regulation, fewer managers. <b>Buyer’s advantages:</b> discount, known portfolio (no <b>blind pool</b>), shorter time and a shallower J-curve. The price is given as a percentage of net asset value; with it, undrawn commitments are also taken over. The discount widens sharply in crises.</p>
<viz sec>
<p>Details at Level II: <a href="#/caia2ac/private">Access to Private Equity</a>. Related: <a href="#/cfa3mp/equity">Private Equity (CFA III)</a>.</p>`],
      ['pf-prac', 'In practice', 'How is it done in practice? Ten years of an LP', T`
<ol class="steps">
<li><b>Year 0: due diligence</b><span class="who">insurer’s team</span><p>Third fund of a mid-market buyout manager; earlier multiples 2.4× and 2.1×. References from 11 former CEOs.</p></li>
<li><b>Negotiation</b><span class="who">lawyer</span><p>Fee 2% → 1.75%, transaction fees fully offset, whole-fund carry, two key persons.</p></li>
<li><b>Commitment</b><p>40 million. The money stays in a share index and short bonds until it is called.</p></li>
<li><b>Years 1–4: calls</b><span class="who">treasurer</span><p>17 calls with 10 days’ notice each, 36 million altogether.</p></li>
<li><b>Year 3: worry</b><p>Net asset value is 91% of the paid amount. The board is nervous; the J-curve had been shown to it in advance.</p></li>
<li><b>Year 5: key person</b><p>One partner leaves; investments are suspended for four months until the LPs accept the successor.</p></li>
<li><b>Years 5–9: exits</b><p>9 companies sold, 2 written off. Distributions 81 million. 3 million of carry returned under the clawback.</p></li>
<li><b>Year 10: end</b><p>The last company goes into a continuation fund. Net 2.25×, IRR 15%. Meanwhile they have already committed to funds 4 and 5.</p></li>
</ol>`],
    ],
    deals: {
      lev: { w: 740, h: 270, aria: 'Structure of a private equity fund', nodes: { L: { x: 95, y: 60, label: 'Investors', sub: 'limited partners', kind: 'mkt', w: 150 }, G: { x: 95, y: 200, label: 'PE firm', sub: 'general partner', kind: 'bank', w: 150 }, F: { x: 380, y: 130, label: 'Fund', sub: 'limited partnership', kind: 'me', w: 160 }, C: { x: 650, y: 130, label: '10–30 companies', sub: 'portfolio', kind: 'mkt', w: 160 } }, edges: [{ from: 'L', to: 'F', label: 'on call: 99%', color: 'c1' }, { from: 'G', to: 'F', label: '1% + control', color: 'c4' }, { from: 'F', to: 'C', label: 'purchase', color: 'c1', lane: 1 }, { from: 'C', to: 'F', label: 'exit', color: 'c3', lane: 1 }], caption: 'The proceeds go back along the waterfall: first to the investors, then with the carried interest to the manager.' },
    },
    viz: {
      j: vizJ, route: vizRoute, wf: vizWF, irr: vizIRR, sub: vizSub, cef: vizCEF, tox: vizTox,
      sec: function (root) {
        const f = frame(root, 'Return of a secondary buyer', 'Net asset value of the stake 10 million. It will be paid out in one amount.');
        const p = slider(f.ctr, { label: 'Price / net asset value', min: 0.5, max: 1.1, step: 0.01, value: 0.85, format: p0 }, upd);
        const g = slider(f.ctr, { label: 'Yearly growth of net asset value', min: -0.1, max: 0.25, step: 0.01, value: 0.08, format: h0 }, upd);
        const t = slider(f.ctr, { label: 'Years until payment', min: 1, max: 6, step: 1, value: 3, format: n0 }, upd);
        function upd() {
          const V = 10 * (1 + g.value) ** t.value, r = (V / (10 * p.value)) ** (1 / t.value) - 1, y = u => (1 + g.value) / p.value ** (1 / u) - 1, X = linspace(1, 6, 50), ys = X.map(y);
          draw(f.plot, { height: 200, x: { domain: [1, 6], label: 'Years until payment', format: n0 }, y: { domain: [Math.min(0, ...ys, g.value) - 0.02, Math.max(...ys, g.value, 0.02) + 0.03], label: 'Yearly return of the buyer', format: h0 }, legend: [{ label: 'buyer', color: C1 }, { label: 'growth of net asset value', color: MUTED }], series: [{ type: 'hline', value: g.value, color: MUTED, dash: true }, { type: 'line', data: X.map((x, i) => [x, ys[i]]), color: C1, width: 3 }, { type: 'points', data: [[t.value, r]], color: C3, r: 7 }] });
          f.out.innerHTML = `<span>Paid: <b>${n2(10 * p.value)}</b>, received: <b>${n2(V)}</b></span><span>Yearly return: <b>${h1(r)}</b></span>`;
          explain(f.calc, [
            ['Payment:', T`10\cdot ${F(1 + g.value, 2)}^{${t.value}} = ${F(V, 2)}`],
            ['Yearly return:', T`\left(\frac{${F(V, 2)}}{${F(10 * p.value, 2)}}\right)^{1/${t.value}} - 1 = ${P(r, 1)}`],
            ['A discount is worth more the sooner the money arrives. It increases IRR greatly, the multiple less.', null],
          ]);
        }
        upd();
      },
    },
    qa: [
      ['Describe the five stages in the life of a venture capital fund and the J-curve.', 'Fundraising, sourcing investments, investing, operations and management, and windup with liquidation. In the first years there are fees and drawdowns, failures are written off at once, but gains are not recognised until the sale, so interim returns and cumulative cash flows are negative. With the exits they turn positive: this gives the shape of a J.', ['five stages', 'fees and early losses', 'late gains']],
      ['What are the catch-up and the clawback for?', 'After the capital and the preferred return have been paid, catch-up directs all (or most) of the distributions to the manager until it has received the agreed share, e.g. 20%, of the whole profit. Clawback obliges the manager at the end of the fund to return carried interest received in excess, for example when early successes are followed by losses.', ['agreed share of whole profit', 'repayment of excess']],
      ['Why may a high preferred return harm investors?', 'Carried interest is like a call option. If the threshold becomes unattainable, the option is far out of the money: the manager may lose interest and turn to a new fund, or may take excessive risk because only an extreme success would bring a share. Also, an IRR-based hurdle encourages early sales, even at the expense of the multiple.', ['option out of the money', 'risk-taking or neglect', 'early exits']],
      ['Compare traditional and structured (toxic) PIPE.', 'In a traditional PIPE the investor buys shares at a fixed price or converts at a fixed price, so it bears the risk of price declines. In a structured one the conversion price moves with the share price: the lower the price, the more shares the investor receives. Dilution pushes the price even lower, a “death spiral”, and control may also pass to the new investor.', ['fixed vs floating', 'dilution', 'spiral']],
      ['When is a fund of funds a sensible choice in private equity?', 'For investors with small amounts, little experience or no contacts: it provides diversification over managers and vintages, access to oversubscribed funds, due diligence and a learning opportunity. Its price is another layer of fees and less control. For large, experienced investors an own team is usually cheaper.', ['diversification', 'access', 'learning', 'second fee']],
    ],
    probs: [
      ['Management fee', 'Fund of 300 million, 2% on commitments for 5 years, then on invested capital, which is 200, 140, 90, 50 and 20 million in years 6 to 10. Total fees?', [
        ['Years 1–5', T`$$5\cdot 6 = 30$$`],
        ['Years 6–10', T`$$2\%\cdot(200+140+90+50+20) = 10$$`],
        ['Total', T`$$40\text{ million} = 13.3\%\text{ of the commitment}$$`]]],
      ['Waterfall', '150 million invested, sold for 240 million after 3 years. 7% simple preferred return, full catch-up, 80/20. Who gets how much?', [
        ['Capital and preferred', T`$$150 + 150\cdot 7\%\cdot 3 = 150 + 31.5$$`],
        ['Catch-up', T`$$31.5\cdot 0.2/0.8 = 7.875$$`],
        ['Remainder', T`$$240 - 189.375 = 50.625\ \to\ 40.5\text{ LP},\ 10.125\text{ GP}$$`],
        ['Total', T`$$LP = 222,\quad GP = 18 = 20\%\cdot 90$$`]]],
      ['Without catch-up', 'The same, but without catch-up (hard hurdle).', [
        ['Remaining after preferred', T`$$240 - 181.5 = 58.5$$`],
        ['GP', T`$$20\%\cdot 58.5 = 11.7$$`],
        ['LP', T`$$240 - 11.7 = 228.3$$`]]],
      ['Clawback', 'Deal-by-deal carry of 20%, without hurdle. First company: profit 60 million, second: loss 25 million. How much carry was paid, how much is due, how much must be returned?', [
        ['Paid', T`$$20\%\cdot 60 = 12$$`],
        ['Due', T`$$20\%\cdot(60 - 25) = 7$$`],
        ['To be returned', T`$$5\text{ million}$$`]]],
      ['Closed-end fund', 'A BDC has a net asset value of 16 and a premium of 6%. A year later net asset value is 15, discount 8%, dividend 1.40. Returns on net asset value and on price?', [
        ['Prices', T`$$16\cdot 1.06 = 16.96,\quad 15\cdot 0.92 = 13.80$$`],
        ['On net asset value', T`$$(15 + 1.40)/16 - 1 = +2.5\%$$`],
        ['On price', T`$$(13.80 + 1.40)/16.96 - 1 = -10.4\%$$`]]],
    ],
    mcq: [
      ['During the investment period the management fee is usually based on:', ['committed capital', 'invested capital', 'net asset value', 'realised profit'], 0, 'The work of searching and negotiating takes place before money is invested. Later the basis is often reduced to invested capital.'],
      ['Preferred return 24 million, full catch-up, 20% carry. Catch-up amount:', ['6.0 million', '4.8 million', '24 million', '1.2 million'], 0, '24 · 0.2/0.8.'],
      ['The liability of a limited partner is limited to:', ['its commitment', 'its whole wealth', 'the debts of the companies', 'the carried interest'], 0, 'Limited partners can lose no more than promised, as long as they do not take part in management.'],
      ['Vintage year is:', ['the year of first drawdown or start', 'the year of the last exit', 'the average holding period', 'the year of founding of the manager'], 0, 'Funds of the same year experienced the same market and are therefore compared with each other.'],
      ['Which carry arrangement is the most favourable to investors?', ['fund-as-a-whole with preferred return', 'deal-by-deal without clawback', 'deal-by-deal without hurdle', 'yearly on unrealised gains'], 0, 'Carry is due only when all contributions of the whole fund plus the preferred return have been paid back. With deal-by-deal it may come too early.'],
      ['Subscription credit lines generally:', ['raise IRR and lower the multiple slightly', 'raise both substantially', 'lower IRR', 'have no effect on either'], 0, 'Capital is called later, so the period is shorter. The interest reduces the profit in euros.'],
      ['Good-leaver clause:', ['termination without cause with a qualified majority', 'removal for fraud', 'bonus of departing employees', 'departure of an LP'], 0, 'The manager has done nothing wrong, but a large majority may still part from them, usually with compensation. Fraud would be a bad-leaver case.'],
      ['BDCs are structured as:', ['closed-end funds, mostly listed', 'open-end funds with daily redemption', 'hedge funds', 'limited partnerships only'], 0, 'Their number of shares is fixed, and investors sell on the exchange. Therefore they can hold illiquid loans.'],
      ['Net asset value 25, price 21. Discount:', ['16%', '19%', '4%', '84%'], 0, '21/25 − 1.'],
      ['Death spiral is caused by:', ['floating conversion price', 'fixed conversion price', 'high dividends', 'a clawback'], 0, 'If the share price falls, conversion brings ever more new shares, which push the price down further.'],
      ['An advantage of a secondary purchase is not:', ['certain profit', 'visible portfolio', 'shorter holding period', 'shallower J-curve'], 0, 'One sees the portfolio and waits less, but the price may still have been too high.'],
      ['Why are buyout funds less risky than venture funds?', ['mature companies with cash flow', 'no leverage', 'shorter documents', 'guaranteed exits'], 0, 'Mature companies rarely fail completely, whereas with young companies this is normal. Leverage, on the other hand, is a risk of buyouts.'],
    ],
    sum: {
      formulas: [['order of distributions', 'capital → preferred → catch-up → 80/20', ''], ['full catch-up', T`$\text{pref}\cdot c/(1-c)$`, T`$c = 20\%$: a quarter of pref`], ['premium', T`$\text{price}/NAV - 1$`, 'negative: discount'], ['secondary buyer', T`$(1+g)/p^{1/T} - 1$`, 'p: price / NAV']],
      mistakes: [['Commitment = invested money.', 'It is called gradually, perhaps never fully.'], ['Negative return in year 3 = bad fund.', 'J-curve.'], ['High IRR = much money.', 'Look at the multiple, too.'], ['Listed private equity diversifies as much as unlisted.', 'It moves with small shares.']],
      terms: [['blind pool', 'investor does not know the future companies at signing'], ['club deal', 'several funds buy a company together'], ['co-investment', 'direct stake beside the fund'], ['hurt money', 'the manager’s own money in the fund'], ['in-kind distribution', 'distribution of shares instead of cash'], ['escrow', 'account blocked as security']],
      goals: [['Structure, life cycle', '<a href="#pf-life">Part 1</a>, T1'], ['Fees, terms', '<a href="#pf-terms">Part 2</a>, T2–T3, P1–P4'], ['BDC, PIPE', '<a href="#pf-public">Part 3</a>, T4, P5'], ['Funds of funds, secondaries', '<a href="#pf-sec">Part 4</a>, T5']],
      note: 'Previous: <a href="#/caia1pe/assets">Private Equity Assets</a>. Next: <a href="#/caia1pe/venture">Venture and Growth Capital</a>.',
    },
    defs: { c: ['Carried interest rate', 'Usually 20%.'], NAV: ['Net asset value', ''], g: ['Yearly growth of net asset value', ''], p: ['Price as a share of net asset value', ''] },
    symbols: [['c', 'c'], ['NAV', 'NAV'], ['g', 'g'], ['p', 'p']],
    terms: [['covenants', 'Conditions in the contract that must be kept.'], ['denominator effect', 'When listed assets fall, the share of private equity in the portfolio rises by itself.'], ['continuation fund', 'New fund by the same manager to hold a company longer.'], ['adverse selection', 'The worse ones are those who are available.'], ['dilution', 'Smaller share per owner because of new shares.'], ['closed-end fund', 'Fixed number of shares traded on an exchange; no redemption.']],
  });
})();
