/* FRM Part II · Liquidity and Treasury Risk · Liquidity Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);


  function vizCost(root) {
    const f = frame(root, 'What does it cost to sell?', 'Two positions: government bonds (tight spread) and small-company shares (wide spread).');
    const a = slider(f.ctr, { label: 'Bonds: mid-market value (million)', min: 0, max: 500, step: 10, value: 200, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Shares: mid-market value (million)', min: 0, max: 500, step: 10, value: 50, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Shares: average proportional spread', min: 0.002, max: 0.1, step: 0.002, value: 0.02, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of spreads (multiple of the average)', min: 0, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.995, step: 0.005, value: 0.99, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Market VaR of the position', min: 1, max: 60, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const l = tInv(c.value, 100000), sb = 0.0004, N = 0.5 * (sb * a.value + s.value * b.value), S = N * (1 + l * v.value), m = Math.max(w.value + S, 1);
      f.plot.innerHTML = bars([{ label: 'VaR', off: 0, w: 100 * w.value / m, color: MUTED, text: n1(w.value) }, { label: '+ normal cost', off: 100 * w.value / m, w: 100 * N / m, color: C1, text: n2(N) }, { label: '+ stressed cost', off: 100 * w.value / m, w: 100 * S / m, color: C2, text: n2(S) }]);
      f.out.innerHTML = `<span>Liquidity-adjusted VaR: <b>${n2(w.value + N)}</b></span><span>stressed <b>${n2(w.value + S)}</b></span>`;
      explain(f.calc, [['Half the spread is lost at each sale:', T`\tfrac12(0.0004\cdot ${a.value} + ${F(s.value, 3)}\cdot ${b.value}) = ${F(N, 2)}`], ['In stress the spread is higher by λ standard deviations:', T`${F(N, 2)}\,(1 + ${F(l, 2)}\cdot ${F(v.value, 1)}) = ${F(S, 2)}`]]);
    }
    upd();
  }

  function vizUnw(root) {
    const f = frame(root, 'Sell quickly or slowly?', 'Position of 100 million units, five days. Spread per unit: p(q) = 0.1 + 0.05·exp(0.03q) for q million a day.');
    const c = slider(f.ctr, { label: 'Confidence level (caution about price risk)', min: 0.5, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Daily price volatility per unit', min: 0.01, max: 0.5, step: 0.01, value: 0.1, format: n2 }, upd);
    function upd() {
      const l = c.value <= 0.5 ? 0 : tInv(c.value, 100000), p = q => 0.1 + 0.05 * Math.exp(0.03 * q), cost = q => q.reduce((a, x) => a + 0.5 * x * p(x), 0), risk = q => { let x = 100, v = 0; q.forEach(y => { x -= y; v += x * x; }); return s.value * Math.sqrt(Math.max(0, v)); }, g = q => cost(q) + l * risk(q);
      const q = [20, 20, 20, 20, 20]; for (let r = 0; r < 25; r++) for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const T0 = q[i] + q[j]; let a = 0, b = T0; for (let k = 0; k < 28; k++) { const x = a + (b - a) / 3, y = b - (b - a) / 3, qa = q.slice(), qb = q.slice(); qa[i] = x; qa[j] = T0 - x; qb[i] = y; qb[j] = T0 - y; if (g(qa) < g(qb)) b = y; else a = x; } q[i] = (a + b) / 2; q[j] = T0 - q[i]; }
      f.plot.innerHTML = bars(q.map((x, i) => ({ label: `Day ${i + 1}`, off: 0, w: x, color: C1, text: n1(x) })));
      f.out.innerHTML = `<span>Cost of spreads <b>${n1(cost(q))}</b> (evenly: ${n1(cost([20, 20, 20, 20, 20]))}; at once: ${n1(cost([100]))})</span><span>Standard deviation of price risk ${n1(risk(q))}</span>`;
      explain(f.calc, [['Minimised:', T`\lambda\sqrt{\sum_{i}\sigma^2x_i^2} + \sum_i\tfrac12 q_i\,p(q_i),\quad \lambda = ${F(l, 2)}`], ['x is what is left at the end of the day. With 50% only expected cost counts: an equal amount every day. The more cautious, the more on the first day.', null]]);
    }
    upd();
  }

  function vizCase(root) {
    caseLab(root, 'Solvent, but without cash', 'Three classic cases and one modern one.', [
      ['Mortgages financed in the money market; in August 2007 nobody extends.', 0, 'Northern Rock', 'Three quarters of the funding came from wholesale markets.'],
      ['Gold rises by a quarter in a few days; hedges require 270 million dollars at once, the gold is still in the ground.', 1, 'Ashanti Goldfields, 1999', 'The hedge was right economically, its cash flows were not.'],
      ['Fixed-price oil supply for ten years, hedged by rolling short futures contracts; falling prices demand margin.', 2, 'Metallgesellschaft, 1993', 'Closing the hedge cost 1.3 billion dollars.'],
      ['42 billion dollars leave in one day, ordered by telephone.', 3, 'Silicon Valley Bank, 2023', 'Large uninsured deposits and long bonds with hidden losses.'],
    ], ['Northern Rock', 'Ashanti', 'Metallgesellschaft', 'Silicon Valley Bank']);
  }

  function vizNsfr(root) {
    const f = frame(root, 'NSFR of a retail bank', 'Amounts in billions.');
    const d = slider(f.ctr, { label: 'Retail deposits, stable (95%)', min: 0, max: 100, step: 1, value: 40, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Wholesale from non-financial companies (50%)', min: 0, max: 100, step: 1, value: 40, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Capital and long-term debt (100%)', min: 2, max: 50, step: 1, value: 20, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Mortgages (65%)', min: 0, max: 100, step: 1, value: 20, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loans to small companies over one year (85%)', min: 5, max: 100, step: 1, value: 60, format: n0 }, upd);
    function upd() {
      const T0 = d.value + w.value + k.value, r = Math.max(0, T0 - m.value - l.value), A = 0.95 * d.value + 0.5 * w.value + k.value, R = 0.65 * m.value + 0.85 * l.value + 0.05 * r, x = Math.max(A, R);
      f.plot.innerHTML = bars([{ label: 'Available', off: 0, w: 100 * A / x, color: C1, text: n1(A) }, { label: 'Required', off: 0, w: 100 * R / x, color: C2, text: n1(R) }]);
      f.out.innerHTML = `<span>NSFR <b>${p0(A / R)}</b></span><span>Rest in government bonds: ${n0(r)}${T0 < m.value + l.value ? ' <b>(more loans than funds)</b>' : ''}</span>`;
      explain(f.calc, [['', T`\frac{0.95\cdot ${d.value} + 0.5\cdot ${w.value} + ${k.value}}{0.65\cdot ${m.value} + 0.85\cdot ${l.value} + 0.05\cdot ${F(r, 0)}} = ${P(A / R, 0)}`]]);
    }
    upd();
  }

  function vizHole(root) {
    const f = frame(root, 'Liquidity black hole', 'A shock pushes the price down by 3%. Value investors buy when it is cheap, trend followers and stop-loss orders sell when it falls.');
    const p = slider(f.ctr, { label: 'Share of positive feedback traders', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Leverage: strength of forced selling', min: 0.2, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const run = x => { const P1 = [100, 97]; for (let t = 2; t < 40; t++) { const a = P1[t - 1] - P1[t - 2], g = 100 - P1[t - 1], n = P1[t - 1] + 1.5 * x * e.value * a + 0.35 * (1 - x) * g; P1.push(Math.max(20, Math.min(140, n))); } return P1; }, A = run(p.value), B = run(0.2), m = Math.min(...A);
      draw(f.plot, { height: 190, x: { domain: [0, 39], label: 'Hours', format: n0 }, y: { domain: [Math.min(80, m - 3), 115], label: 'Price', format: n0 }, legend: [{ label: 'chosen market', color: C2 }, { label: '20% positive feedback', color: MUTED }], series: [{ type: 'line', data: B.map((x, i) => [i, x]), color: MUTED, width: 2 }, { type: 'line', data: A.map((x, i) => [i, x]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Lowest price: <b>${n0(m)}</b></span><span>${m < 85 ? '<b>Black hole: hardly anybody is left to buy</b>' : 'The market absorbs the shock'}</span>`;
      explain(f.calc, [['Own model: next price = price + feedback on the last movement + attraction to the fair value of 100.', T`P_{t+1} = P_t + 1.5\cdot ${F(p.value, 2)}\cdot ${F(e.value, 1)}\,(P_t - P_{t-1}) + 0.35\cdot ${F(1 - p.value, 2)}\,(100 - P_t)`]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/liquidity', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 1',
    title: 'Liquidity Risk',
    lead: 'On 14 September 2007 people queued in front of the branches of Northern Rock, for the first time since 1866 at a large British bank. Its mortgages were good, its capital sufficient. What was missing was somebody willing to lend it money until next week. Liquidity is like oxygen: nobody talks about it as long as it is there, and without it nothing else matters.',
    tex: T`LVaR = \htmlClass{c-beta}{VaR} + \sum_i \tfrac12\,\htmlClass{c-prem}{s_i}\,\alpha_i`,
    legend: [['c-beta', 'loss from market movements'], ['c-prem', 'spread: price of selling']],
    story: [
      ['lr-tra', '<path d="M12 18 H50 M70 46 H108" stroke="currentColor" stroke-width="6"/><path d="M60 14 V50 M52 22 L60 12 L68 22 M52 42 L60 52 L68 42" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Trading liquidity', 'What does selling cost?'],
      ['lr-fun', '<path d="M20 14 H100 L84 56 H36 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M30 36 H90" stroke="var(--hero-accent)" stroke-width="7"/>', 'Funding liquidity', 'Can one pay tomorrow?'],
      ['lr-bas', '<rect x="16" y="22" width="36" height="34" fill="none" stroke="currentColor" stroke-width="5"/><rect x="68" y="10" width="36" height="46" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Basel ratios', '30 days and one year'],
      ['lr-hol', '<circle cx="60" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="32" r="7" fill="var(--hero-accent)"/>', 'Black holes', 'When everyone sells'],
    ],
    secs: [
      ['lr-theory', '0. Theory', 'Liquidity is not solvency', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Solvent</b><p>Assets exceed liabilities.</p></div>
<div><b>Liquid</b><p>Payments can be made when due.</p></div>
<div><b>Trading liquidity</b><p>A position can be sold quickly without large loss.</p></div>
<div><b>Funding liquidity</b><p>Money can be obtained when needed.</p></div>
<div><b>Mid-market price</b><p>Halfway between bid and offer.</p></div>
<div><b>Bid-offer spread</b><p>Difference between selling and buying price.</p></div>
<div><b>Wholesale funding</b><p>Money from banks, funds, companies; leaves at the first doubt.</p></div>
<div><b>Lender of last resort</b><p>Central bank lending against collateral when nobody else does.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1866 the London discount house Overend, Gurney collapsed. Walter Bagehot wrote the rule that still applies: in a panic the central bank should lend freely, against good collateral, at a high rate. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: both liquidities feed each other</h3>
<p>Whoever obtains no money must sell; sales reduce prices; lower prices raise margin and frighten lenders; whoever then still needs money must sell even more.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Spread independent of the amount.</b> The simple formula holds for small positions only; large ones move the price.</p>
<p><b>2. Spreads rise at the same time.</b> The stressed formula adds all worst cases: conservative, but realistic for crises.</p>
<p><b>3. Assets can be sold at all.</b> In 2008 there was no price at all for many securitisations.</p>
</div>`],
      ['lr-tra', '1. Trading liquidity', 'What does selling cost?', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Proportional spread</span>$$s = \frac{\text{offer} - \text{bid}}{\text{mid}}$$</div><div class="fcard"><span class="flabel">Normal cost</span>$$\sum_i \tfrac12 s_i\alpha_i$$</div><div class="fcard"><span class="flabel">Stressed cost</span>$$\sum_i \tfrac12(\mu_i + \lambda\sigma_i)\alpha_i$$</div></div>
<viz vizCost>
<p>Spread depends on the kind of asset and on the amount: beyond a certain size only those buy who are offered a discount. Transparency helps: a market in which nobody knows what a product contains dries up first.</p>
<h3>Optimal unwinding</h3>
<viz vizUnw>
<h3>Other measures</h3>
<ul><li>trading volume per day;</li><li>Amihud: average of |daily return| / volume in currency: how much does a million move the price? Shares with a high value must offer higher returns.</li></ul>`],
      ['lr-fun', '2. Funding liquidity', 'Can one pay tomorrow?', T`
<viz vizCase>
<table class="t"><thead><tr><th>Source</th><th>In a crisis</th></tr></thead><tbody>
<tr><td>Cash, government bonds</td><td>reliable but earns little</td></tr>
<tr><td>Selling trading positions</td><td>expensive precisely when all are selling</td></tr>
<tr><td>Money market</td><td>dries up for the weak first</td></tr>
<tr><td>Retail deposits</td><td>more loyal, more so with deposit insurance; internet accounts less</td></tr>
<tr><td>Securitisation</td><td>stopped completely in 2007; commitments even brought assets back</td></tr>
<tr><td>Central bank</td><td>the last source; use may signal weakness</td></tr>
</tbody></table>
<deal dealAsh>
<p>Lesson from Ashanti and Metallgesellschaft: a hedge can balance profits and losses and still cause insolvency, if one side is settled daily and the other only in years. More: <a href="#/frm1fd/disasters">Financial disasters</a>.</p>`],
      ['lr-bas', '3. Basel ratios', '30 days and one year', T`
<p>LCR: high-quality liquid assets / net outflows in 30 days of stress, at least 100%. Assumed at the same time: downgrade by three notches, partial loss of deposits, complete loss of unsecured wholesale funding, higher haircuts, drawing on credit lines. NSFR: available / required stable funding, at least 100%. Calculators for both: <a href="#/frm2or/basel3">After the crisis</a>.</p>
<table class="t"><thead><tr><th>Available stable funding</th><th></th><th>Required stable funding</th><th></th></tr></thead><tbody>
<tr><td>capital, debt over 1 year</td><td>100%</td><td>cash, central bank reserves</td><td>0%</td></tr>
<tr><td>stable retail deposits</td><td>95%</td><td>best government bonds</td><td>5%</td></tr>
<tr><td>less stable retail deposits</td><td>90%</td><td>AA corporate bonds (level 2A)</td><td>15%</td></tr>
<tr><td>non-financial companies up to 1 year</td><td>50%</td><td>residential mortgages (low weight)</td><td>65%</td></tr>
<tr><td>financial institutions below 6 months</td><td>0%</td><td>other loans over 1 year</td><td>85%</td></tr>
<tr><td></td><td></td><td>everything else, such as equipment</td><td>100%</td></tr>
</tbody></table>
<viz vizNsfr>
<h3>Principles for sound liquidity risk management (BIS, 2008)</h3>
<p>17 principles, in groups: responsibility and risk tolerance (1–4: strategy, tolerance, prices including liquidity costs); measurement and management (5–12: process, currencies and companies, diversification, intraday, collateral, stress tests, contingency plan, buffer of unencumbered assets); disclosure (13); tasks of supervisors (14–17).</p>`],
      ['lr-hol', '4. Black holes', 'When everyone sells', T`
<viz vizHole>
<p>Negative feedback traders buy when prices fall and stabilise. Positive feedback traders sell when prices fall. Reasons:</p>
<ul><li><b>trend and breakout trading</b>;</li><li><b>stop-loss orders</b>;</li><li><b>dynamic hedging</b> of sold options: sell in falling markets, buy in rising ones;</li><li><b>options created synthetically</b>: portfolio insurance contributed to the crash of October 1987 (−20% in one day in the US);</li><li><b>margin calls</b>;</li><li><b>predatory trading</b>: others know who has to sell.</li></ul>
<h3>Leverage cycle and regulation</h3>
<p>In good times collateral rises, so do loans and prices; in bad times everything reverses. Uniform rules may also cause uniform behaviour: if all banks reduce the same position because of the same VaR, nobody is on the other side. Diversity of investors (long-term funds, insurers) is the best remedy.</p>`],
      ['lr-prac', 'In practice', 'A margin call at eight in the morning', T`
<ol class="steps">
<li><b>08:00</b><span class="who">treasury</span><p>Clearing house demands 310 million by 10:00.</p></li>
<li><b>08:05</b><span class="who">treasury</span><p>Balance at the central bank: 420, of which 250 are planned for payments.</p></li>
<li><b>08:20</b><span class="who">collateral desk</span><p>Government bonds of 200 can be repoed today.</p></li>
<li><b>09:30</b><span class="who">treasury</span><p>Paid.</p></li>
<li><b>10:30</b><span class="who">trading</span><p>What if the price moves on by the same amount?</p></li>
<li><b>11:00</b><span class="who">risk</span><p>Stress test: 900 million within three days.</p></li>
<li><b>14:00</b><span class="who">committee</span><p>Raise the buffer, reduce futures by a third, over five days.</p></li>
<li><b>Later</b><span class="who">risk</span><p>New limit: cash requirement of a 3-sigma day.</p></li>
</ol>`],
    ],
    deals: { dealAsh: { w: 740, h: 180, aria: 'Mismatch of cash flows in a hedge', nodes: { G: { x: 110, y: 80, label: 'Gold in the ground', sub: 'value rises, cash in years', kind: 'me', w: 190 }, A: { x: 375, y: 80, label: 'Gold producer', sub: 'hedged', kind: 'me', w: 140 }, H: { x: 640, y: 80, label: 'Hedge partners', sub: 'want margin today', kind: 'bank', w: 170 } }, edges: [{ from: 'G', to: 'A', label: '', color: 'c1', dash: true }, { from: 'A', to: 'H', label: 'cash', color: 'c2' }], caption: 'Gold price up: the profit on the left is real, but only the loss on the right is due today.' } },
    viz: { vizCost, vizUnw, vizCase, vizNsfr, vizHole },
    qa: [
      ['How is liquidity trading risk measured?', 'By the cost of liquidation, half the proportional bid-offer spread times the mid-market value, summed over positions. In stress, the mean spread plus lambda standard deviations is used. Adding this cost to VaR gives liquidity-adjusted VaR. For large positions the spread depends on the quantity, and the trader balances higher costs of fast selling against the price risk of slow selling.', ['half spread', 'stressed spread', 'LVaR', 'optimal unwinding']],
      ['What do Northern Rock, Ashanti and Metallgesellschaft teach?', 'All were solvent or economically hedged and failed for lack of cash. Northern Rock depended on short-term wholesale funding and securitisation; both stopped in 2007. Ashanti and Metallgesellschaft had hedges with immediate margin calls while the profits on the underlying positions would come only later. Liquidity needs of hedges must be planned like credit or market risk.', ['wholesale funding', 'margin calls', 'timing of cash flows']],
      ['Which liquidity requirements did Basel III introduce, and what do the BIS principles say?', 'LCR ensures survival of a 30-day stress with high-quality liquid assets; NSFR requires that stable funding covers assets according to their liquidity over a year. The 17 principles demand clear responsibility and risk tolerance, internal pricing of liquidity, diversified funding, intraday and collateral management, stress tests, a contingency plan, a cushion, disclosure and supervision.', ['LCR', 'NSFR', '17 principles']],
      ['What is a liquidity black hole?', 'A situation in which liquidity dries up because everybody wants to sell and nobody to buy. A fall in price causes positive feedback traders to sell, driving the price below fundamental value, until negative feedback traders come in. Causes include trend trading, stop-loss rules, dynamic hedging, synthetic options, margin calls and predatory trading, reinforced by leverage and uniform regulation.', ['one-sided market', 'positive feedback', 'causes']],
      ['How are funding liquidity and trading liquidity connected?', 'If funding becomes scarce, positions are sold; that widens spreads and reduces prices. Lower prices and higher volatility raise margins and haircuts, reduce collateral values and thus funding. Such spirals explain why illiquidity spreads in crises across institutions and markets.', ['forced sales', 'margins', 'spiral']],
    ],
    probs: [
      ['Cost of liquidation (3 points)', 'Bonds 200 million, spread 0.04%; shares 50 million, spread 2%. VaR 12. Normal cost and LVaR?', [
        ['Bonds', T`$$\tfrac12\cdot 0.0004\cdot 200 = 0.04$$`],
        ['Shares', T`$$\tfrac12\cdot 0.02\cdot 50 = 0.50$$`],
        ['LVaR', T`$$12.54$$`]]],
      ['Stressed cost (3 points)', 'As before; standard deviations of spreads equal to their averages; 99% (2.326). Stressed LVaR?', [
        ['Factor', T`$$1 + 2.326 = 3.326$$`],
        ['Cost', T`$$0.54\cdot 3.326 = 1.80$$`],
        ['LVaR', T`$$13.80$$`]]],
      ['Spread from prices (2 points)', 'Bid 49.40, offer 50.60; 400,000 shares. Proportional spread and cost?', [
        ['Spread', T`$$1.20/50 = 2.4\%$$`],
        ['Cost', T`$$\tfrac12\cdot 0.024\cdot 20\ \text{million} = 0.24\ \text{million}$$`]]],
      ['Unwinding (3 points)', '100 million units; p(q) = 0.1 + 0.05e^(0.03q). Cost all at once and with 20 a day?', [
        ['At once', T`$$\tfrac12\cdot 100\cdot (0.1 + 0.05\cdot 20.09) = 55.2$$`],
        ['Evenly', T`$$5\cdot\tfrac12\cdot 20\cdot (0.1 + 0.05\cdot 1.822) = 9.6$$`]]],
      ['NSFR (3 points)', 'Capital and long debt 20, stable retail deposits 40, wholesale companies 40; mortgages 20, loans to small companies 60, government bonds 20.', [
        ['Available', T`$$20 + 38 + 20 = 78$$`],
        ['Required', T`$$13 + 51 + 1 = 65$$`],
        ['Ratio', T`$$120\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Copper mine Kilimo sells its production of the next five years forward by futures. The price of copper is 9,000 dollars per tonne; futures cover 200,000 tonnes. In one week the price rises to 10,500. The company has 120 million in cash. Its bank, Finlay, funds itself to 70% with three-month paper, holds LCR assets of 9 billion against outflows of 20 and inflows of 12 billion.</p>',
    mcq: [
      ['Case: the mine must pay margin of:', ['300 million', '1,800 million', '30 million', 'nothing, as it owns copper'], 0, '1,500 × 200,000.'],
      ['Case: the situation of the mine is best described as:', ['economically hedged, but a funding liquidity problem', 'insolvency through speculation', 'a trading liquidity problem', 'no risk'], 0, 'As with Ashanti: the profit on the copper in the ground is not cash.'],
      ['Case: LCR of Bank Finlay:', ['113%', '45%', '75%', '180%'], 0, '9 / (20 − 12); inflows are below the limit of 15.'],
      ['Case: which historical case does Finlay’s funding resemble?', ['Northern Rock', 'Metallgesellschaft', 'Ashanti', 'Barings'], 0, 'Dependence on short-term wholesale money.'],
      ['Which statement is correct?', ['A solvent company may fail for lack of liquidity', 'Solvency implies liquidity', 'Liquidity implies solvency', 'Both are the same'], 0, 'Positive equity does not pay invoices.'],
      ['In the stressed cost of liquidation one uses:', ['mean spread plus λ standard deviations', 'the lowest spread', 'the whole spread instead of half', 'VaR times the spread'], 0, 'Adding over all positions assumes that spreads widen together.'],
      ['A trader who becomes more cautious about price risk will:', ['sell more at the beginning', 'sell the same amount daily', 'wait', 'sell everything on the last day'], 0, 'He accepts higher spread costs to reduce exposure sooner.'],
      ['Amihud’s measure is:', ['average absolute return divided by volume', 'volume divided by spread', 'bid minus offer', 'days until sale'], 0, 'High value: small amounts move the price strongly.'],
      ['The seller of options who hedges delta:', ['sells when prices fall and is a positive feedback trader', 'stabilises markets', 'does not trade', 'always buys'], 0, 'Likewise with creating a put synthetically.'],
      ['Which funding is given 0% in the NSFR?', ['Deposits of financial institutions below six months', 'Stable retail deposits', 'Bonds with two years', 'Capital'], 0, 'It leaves first in a crisis.'],
      ['Uniform regulation can increase liquidity risk because:', ['institutions react to shocks in the same way at the same time', 'it raises capital', 'it prohibits trading', 'it is secret'], 0, 'Diversity of behaviour creates counterparties.'],
      ['Which BIS principle concerns internal prices?', ['Liquidity costs, benefits and risks should be included in pricing and performance measurement', 'All loans must have the same rate', 'Deposits must be free', 'Prices must be published daily'], 0, 'See the chapter on liquidity transfer pricing.'],
    ],
    sum: {
      formulas: [['normal cost', T`$\sum\tfrac12 s_i\alpha_i$`, ''], ['stressed cost', T`$\sum\tfrac12(\mu_i+\lambda\sigma_i)\alpha_i$`, ''], ['LVaR', T`$VaR+\text{cost}$`, ''], ['LCR, NSFR', T`$\ge 100\%$`, '30 days, one year']],
      mistakes: [['Whole spread.', 'Half.'], ['Hedge = no cash need.', 'Margin.'], ['Capital protects against runs.', 'Only liquidity.'], ['Falling prices attract buyers always.', 'Feedback.']],
      terms: [['unencumbered', 'not pledged'], ['stop-loss', 'order to sell at a set price'], ['run-off', 'share of deposits withdrawn'], ['margin call', 'demand for collateral'], ['haircut', 'deduction from collateral value']],
      goals: [['Cost of liquidation, LVaR', '<a href="#lr-tra">Part 1</a>, T1, P1–P4'], ['Funding, cases', '<a href="#lr-fun">Part 2</a>, T2, T5'], ['Ratios, principles', '<a href="#lr-bas">Part 3</a>, T3, P5'], ['Black holes', '<a href="#lr-hol">Part 4</a>, T4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/sma">Basel III: The Operational Risk Standard</a>. Next: <a href="#/frm2lq/leverage">Liquidity and Leverage</a>.',
    },
    defs: { s: ['Proportional bid-offer spread', ''], a: ['Mid-market value of the position', ''], m: ['Mean of the spread', ''], S: ['Standard deviation (of the spread; of the price when unwinding)', ''], l: ['Quantile belonging to the confidence level', ''], V: ['Value at risk', ''], L: ['Liquidity-adjusted value at risk', ''], x: ['Position left at the end of the day', ''], q: ['Quantity sold per day', ''] },
    symbols: [['LVaR', 'L'], ['VaR', 'V'], ['s_i', 's'], [T`\alpha_i`, 'a'], [T`\mu_i`, 'm'], [T`\sigma_i`, 'S'], [T`\lambda`, 'l'], ['x_i', 'x'], ['q_i', 'q'], ['s', 's']],
    terms: [['repoed', 'Sold with an agreement to buy back: a secured loan.'], ['portfolio insurance', 'Selling futures in falling markets to imitate a put.'], ['clearing house', 'Central counterparty of futures.']],
  });
})();
