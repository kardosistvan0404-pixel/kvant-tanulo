/* CFA Level I · Equity Investments · Reading 39: Market Organization and Structure
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table, linspace } = KT.tools;

  function vizLev(root) {
    const f = frame(root, 'Buying on margin: gains and losses under a magnifying glass', 'You buy shares worth 10,000 and hold them for a year. Dividends are 2% of the purchase price. The broker lends the part you do not have.');
    const m = slider(f.ctr, { label: 'Initial margin (own money)', min: 0.3, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Price change in a year', min: -0.5, max: 0.5, step: 0.01, value: 0.12, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Interest on the loan', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Commission, each way', min: 0, max: 0.01, step: 0.0005, value: 0.001, format: q => KT.tools.p2(q) }, upd);
    function upd() {
      const R = x => { const E = 10000 * m.value, L = 10000 - E, cb = 10000 * c.value, cs = 10000 * (1 + x) * c.value; return (10000 * x + 200 - L * i.value - cb - cs) / (E + cb); };
      const E = 10000 * m.value, L = 10000 - E, cb = 10000 * c.value, cs = 10000 * (1 + g.value) * c.value, xs = linspace(-0.5, 0.5, 60), r = R(g.value), gain = 10000 * g.value + 200 - L * i.value - cb - cs;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [-0.5, 0.5], label: 'Price change', format: p0 }, y: { domain: [-2, 1.8], label: 'Return on own money', format: p0 }, legend: [{ label: 'On margin', color: C4 }, { label: 'Without a loan', color: MUTED }], series: [{ type: 'hline', value: 0 }, { type: 'hline', value: -1, color: C2 }, { type: 'line', data: xs.map(x => [x, x + 0.02]), color: MUTED, width: 2, dash: '6 4' }, { type: 'line', data: xs.map(x => [x, R(x)]), color: C4, width: 3 }, { type: 'points', data: [[g.value, r]], color: C1, r: 8 }] });
      f.out.innerHTML = `<span>Leverage: <b>${n2(1 / m.value)}</b></span><span>Return on own money: <b>${p1(r)}</b></span><span>Return of the share: <b>${p1(g.value + 0.02)}</b></span>`;
      explain(f.calc, [
        ['Own money and loan:', T`10\,000\cdot ${F(m.value)} = ${F(E, 0)},\qquad 10\,000 - ${F(E, 0)} = ${F(L, 0)}`],
        ['Leverage ratio:', T`\frac{1}{${F(m.value)}} = ${F(1 / m.value)}`],
        ['Price gain + dividend − interest − the two commissions:', T`${F(10000 * g.value, 0)} + 200 - ${F(L * i.value, 0)} - ${F(cb + cs, 1)} = ${F(gain, 1)}`],
        ['Divided by what we have paid in ourselves:', T`\frac{${F(gain, 1)}}{${F(E, 0)} + ${F(cb, 0)}} = ${P(r, 1)}`],
        [r < -1 ? 'Below the red line we owe the broker more than we have invested.' : 'The result is less than leverage × share return, because the loan and trading cost money.', null],
      ]);
    }
    upd();
  }

  function vizCall(root) {
    const f = frame(root, 'When does the telephone ring? The margin call', 'The share was bought, or sold short, at 40. The curve shows our own money as a percentage of the position’s value.');
    const d = slider(f.ctr, { label: 'Position', min: 0, max: 1, step: 1, value: 0, format: q => ['long (bought)', 'short (sold)'][q] }, upd);
    const m = slider(f.ctr, { label: 'Initial margin', min: 0.3, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Maintenance margin', min: 0.1, max: 0.3, step: 0.01, value: 0.25, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Price now', min: 10, max: 75, step: 0.5, value: 33, format: n1 }, upd);
    function upd() {
      const s = d.value === 1, eq = x => s ? 40 * (1 + m.value) - x : x - 40 * (1 - m.value), pc = s ? 40 * (1 + m.value) / (1 + k.value) : 40 * (1 - m.value) / (1 - k.value), xs = linspace(10, 75, 140), e = eq(p.value), q = e / p.value, call = s ? p.value > pc : p.value < pc;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [10, 75], label: 'Share price', format: an }, y: { domain: [-0.5, 1.5], label: 'Own money / value', format: p0 }, series: [{ type: 'hline', value: 0 }, { type: 'hline', value: k.value, color: C2 }, { type: 'vline', value: pc, color: C2 }, { type: 'line', data: xs.map(x => [x, eq(x) / x]).filter(z => z[1] > -0.5 && z[1] < 1.5), color: C1, width: 3 }, { type: 'points', data: q > -0.5 && q < 1.5 ? [[p.value, q]] : [], color: call ? C2 : C3, r: 8 }] });
      f.out.innerHTML = `<span>Margin call price: <b>${n2(pc)}</b></span><span>Own money now: <b>${p0(q)}</b></span><span>${call ? '<b>Margin call:</b> pay in, or the broker closes the position' : 'No margin call'}</span>`;
      explain(f.calc, s ? [
        ['At the start the broker holds the sale proceeds and our deposit:', T`40 + 40\cdot ${F(m.value)} = ${F(40 * (1 + m.value))}`],
        ['The share has to be bought back, so our own money is:', T`${F(40 * (1 + m.value))} - ${F(p.value, 1)} = ${F(e)},\qquad \frac{${F(e)}}{${F(p.value, 1)}} = ${P(q, 0)}`],
        ['The price at which exactly the maintenance margin remains:', T`P = 40\cdot\frac{1 + ${F(m.value)}}{1 + ${F(k.value)}} = ${F(pc)}`],
        ['For a short position the rise is dangerous, and there is no upper limit to it.', null],
      ] : [
        ['Loan per share:', T`40\cdot(1 - ${F(m.value)}) = ${F(40 * (1 - m.value))}`],
        ['Own money now:', T`${F(p.value, 1)} - ${F(40 * (1 - m.value))} = ${F(e)},\qquad \frac{${F(e)}}{${F(p.value, 1)}} = ${P(q, 0)}`],
        ['Margin call price:', T`P = 40\cdot\frac{1 - ${F(m.value)}}{1 - ${F(k.value)}} = ${F(pc)}`],
        ['Here a fall is dangerous. The loan does not shrink together with the price.', null],
      ]);
    }
    upd();
  }

  function vizBook(root) {
    const f = frame(root, 'The order book: a large order eats its way upwards', 'Sellers are waiting at four prices, buyers below them. You send a buy order. Pink: what you have bought from (bought / available).');
    const q = slider(f.ctr, { label: 'Quantity to buy', min: 100, max: 2000, step: 100, value: 900, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Limit price', min: 19.8, max: 21, step: 0.1, value: 21, format: v => v > 20.95 ? 'none (market order)' : n2(v) }, upd);
    const A = [[20.8, 800], [20.4, 400], [20.2, 500], [20.1, 300]], B = [[20, 400], [19.9, 600], [19.7, 900]];
    function upd() {
      let left = q.value, cost = 0; const U = {}, lim = l.value > 20.95 ? 99 : l.value + 1e-6;
      [...A].reverse().forEach(([p, n]) => { const u = p <= lim ? Math.min(n, left) : 0; U[p] = u; left -= u; cost += u * p; });
      const done = q.value - left, avg = done ? cost / done : 0, k = 0.1;
      f.plot.innerHTML = bars([...A.map(([p, n]) => ({ label: `Ask ${n2(p)}`, w: n * k, color: U[p] ? C2 : C4, text: U[p] ? `${n0(U[p])} / ${n}` : `${n}` })), ...B.map(([p, n]) => ({ label: `Bid ${n2(p)}`, w: n * k, color: C3, text: String(n) }))]);
      const mk = l.value > 20.95 ? 'market order' : l.value > 20.15 ? 'marketable limit order (partly or wholly executed at once)' : l.value > 20.05 ? 'limit at the best ask, takes the market' : l.value > 19.95 ? 'limit at the best bid, makes the market' : 'behind the market';
      f.out.innerHTML = `<span>Bought: <b>${n0(done)}</b> of ${n0(q.value)}</span><span>Average price: <b>${done ? n2(avg) : 'none'}</b></span><span>${mk}</span>`;
      const E = Object.entries(U).filter(z => z[1]).sort((a, b) => a[0] - b[0]);
      explain(f.calc, done ? [
        ['We always start with the cheapest seller:', T`${E.map(z => `${z[1]}\\cdot ${F(+z[0])}`).join(' + ')} = ${F(cost, 0)}`],
        ['Average price:', T`\frac{${F(cost, 0)}}{${done}} = ${F(avg, 3)}`],
        ['Price concession compared with the middle of the spread (20.05), for the whole quantity:', T`(${F(avg, 3)} - 20.05)\cdot ${done} = ${F((avg - 20.05) * done, 0)}`],
        [left ? `${n0(left)} shares have not been bought. With a limit they wait in the book, with a market order there are no more sellers here.` : 'The whole order has been filled. The price of speed is the worse average price.', null],
      ] : [['No seller asks for so little. The order waits in the book as a standing limit order, and may never be executed.', null]]);
    }
    upd();
  }

  function vizAuc(root) {
    const f = frame(root, 'Call auction: one price at which the most changes hands', 'All orders are collected until 9 o’clock, then executed at a single price. Choose a price, and look at how much would be traded.');
    const p = slider(f.ctr, { label: 'Trial price', min: 17, max: 23, step: 1, value: 19, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Extra buy order at any price', min: 0, max: 800, step: 50, value: 0, format: n0 }, upd);
    const bu = [[22, 200], [21, 300], [20, 400], [19, 500], [18, 300]], se = [[18, 300], [19, 200], [20, 300], [21, 400], [22, 500]];
    function upd() {
      const D = z => x.value + bu.filter(o => o[0] >= z).reduce((a, o) => a + o[1], 0), S = z => se.filter(o => o[0] <= z).reduce((a, o) => a + o[1], 0), Z = [17, 18, 19, 20, 21, 22, 23], V = Z.map(z => Math.min(D(z), S(z))), best = Z[V.indexOf(Math.max(...V))], z = p.value;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [17, 23], label: 'Price', format: an, ticks: Z }, y: { domain: [0, 2600], label: 'Shares', format: an }, legend: [{ label: 'Buyers at this price', color: C3 }, { label: 'Sellers at this price', color: C2 }, { label: 'Traded', color: C4 }], series: [{ type: 'line', data: Z.map(a => [a, D(a)]), color: C3, width: 3 }, { type: 'line', data: Z.map(a => [a, S(a)]), color: C2, width: 3 }, { type: 'line', data: Z.map((a, i) => [a, V[i]]), color: C4, width: 3, dash: '6 4' }, { type: 'vline', value: z, color: C1 }, { type: 'points', data: [[z, Math.min(D(z), S(z))]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Traded at ${z}: <b>${n0(Math.min(D(z), S(z)))}</b></span><span>Opening price: <b>${best}</b>, with ${n0(Math.max(...V))} shares</span>`;
      explain(f.calc, [
        ['Buyers who would pay at least this much:', T`D(${z}) = ${D(z)}`],
        ['Sellers satisfied with this price:', T`S(${z}) = ${S(z)}`],
        ['The smaller one is traded:', T`\min(${D(z)};\ ${S(z)}) = ${Math.min(D(z), S(z))}`],
        ['Uniform pricing rule: the price with the greatest volume applies to everyone, even to those who would have given more.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq/markets',
    kicker: 'CFA Level I · Equity Investments · Reading 39',
    title: 'Market Organization and Structure',
    lead: 'When you press “buy” on your telephone, a broker, an exchange, a market maker, a clearinghouse and a custodian all start working within a second. This chapter goes through the machinery: who stands between buyer and seller, what each of them is paid for, and how the same order can be executed well or badly.',
    tex: T`P_{\text{call}} = P_0\cdot\frac{1 - \htmlClass{c-beta}{\text{initial margin}}}{1 - \htmlClass{c-prem}{\text{maintenance margin}}}`,
    legend: [['c-beta', 'own money at the start'], ['c-prem', 'the least that must remain']],
    story: [
      ['mk-sys', '<circle cx="24" cy="32" r="12" fill="currentColor"/><circle cx="96" cy="32" r="12" fill="var(--hero-accent)"/><path d="M40 26 H80 M80 38 H40" stroke="currentColor" stroke-width="3"/><path d="M74 20 L82 26 L74 32 M46 32 L38 38 L46 44" fill="none" stroke="currentColor" stroke-width="3"/>', 'The system', 'What is it for?'],
      ['mk-int', '<rect x="46" y="16" width="28" height="32" rx="5" fill="var(--hero-accent)"/><path d="M8 32 H42 M78 32 H112" stroke="currentColor" stroke-width="4"/><circle cx="10" cy="32" r="6" fill="currentColor"/><circle cx="110" cy="32" r="6" fill="currentColor"/>', 'Intermediaries', 'Who stands in between?'],
      ['mk-pos', '<path d="M14 52 L50 24 L70 38 L106 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M14 34 L50 30 L70 33 L106 28" fill="none" stroke="currentColor" stroke-width="3"/>', 'Positions', 'Long, short, on margin'],
      ['mk-ord', '<path d="M12 14 H52 M12 24 H44 M12 34 H34" stroke="currentColor" stroke-width="6"/><path d="M68 34 H108 M76 44 H108 M86 54 H108" stroke="var(--hero-accent)" stroke-width="6"/>', 'Orders, markets', 'How does a price arise?'],
    ],
    secs: [
      ['mk-theory', 'Theory', 'Theory: why do we need markets at all?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Liquidity</b><p>How quickly it can be sold without a price concession.</p></div>
<div><b>Bid and ask</b><p>The dealer buys at the bid, sells at the ask. The difference is the spread.</p></div>
<div><b>Broker</b><p>Looks for a counterparty for you. Does not take the paper itself.</p></div>
<div><b>Dealer</b><p>Buys and sells for own account, from own inventory.</p></div>
<div><b>Long and short</b><p>Long gains from a rise, short from a fall.</p></div>
<div><b>Margin</b><p>Own money deposited beside the loan or the borrowed share.</p></div>
<div><b>Primary market</b><p>The company sells newly issued paper, and receives the money.</p></div>
<div><b>Secondary market</b><p>Investors trade among themselves. The company receives nothing.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1602 the Dutch East India Company accepted money from anyone, but did not want to pay it back before the end of the voyages. Those who needed money earlier could only sell their share to someone else, on a bridge in Amsterdam. This is how the first stock exchange came into being, and soon the first short sellers and the first ban on short selling. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: every intermediary solves one kind of distrust or mismatch</h3>
<p>The saver wants to have the money at any time, the company needs it for twenty years. You want to sell now, the buyer comes tomorrow. You do not know the other party, and cannot tell whether they will pay. For each of these problems there is an institution, and its fee is the price of the solution. If you know which problem it solves, you do not have to memorize the definitions.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The counterparty performs.</b> This is ensured by the clearinghouse and margin. Without them everyone would trade only with acquaintances.</p>
<p><b>2. Prices contain information.</b> If trading is expensive or information is lacking, capital goes to the wrong place.</p>
<p><b>3. The order does not move the price.</b> True for a hundred shares, not for a million. Hence hidden and iceberg orders.</p>
<p><b>4. The share can be borrowed.</b> Short selling works only then, and the lender may ask for it back at any time.</p>
</div>`],
      ['mk-sys', 'The financial system', 'Functions of the system, assets and markets', T`
<ol class="steps">
<li><b>It lets everyone reach their aim</b><p>saving, borrowing, issuing equity, managing risk, exchanging assets, using information.</p></li>
<li><b>It determines returns</b><p>The equilibrium interest rate is where total saving equals total borrowing. Higher rate: more savers, fewer borrowers.</p></li>
<li><b>It allocates capital</b><p>Money goes to the most productive use, if investors are well informed.</p></li>
</ol>
<h3>Who trades and why?</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Investor</span><p>Expects a fair return for risk and for waiting.</p></div>
<div class="fcard"><span class="flabel">Hedger</span><p>Already has a risk, and wants to get rid of it. A baker who fixes the price of flour.</p></div>
<div class="fcard"><span class="flabel">Information-motivated trader</span><p>Believes to know more than the market, and expects extra return for it.</p></div>
</div>
<table class="t"><tr><th>Classification of markets</th><th>One side</th><th>Other side</th></tr>
<tr><td>By delivery</td><td><b>spot</b>: immediate</td><td><b>forward, futures, options</b>: later</td></tr>
<tr><td>By seller</td><td><b>primary</b>: the issuer</td><td><b>secondary</b>: another investor</td></tr>
<tr><td>By maturity</td><td><b>money market</b>: debt up to one year</td><td><b>capital market</b>: longer debt and equity</td></tr>
<tr><td>By asset</td><td><b>traditional</b>: shares, bonds</td><td><b>alternative</b>: hedge funds, commodities, real estate, collectibles</td></tr>
<tr><td>By access</td><td><b>public</b>: listed, supervised</td><td><b>private</b>: illiquid, less regulated</td></tr></table>
<h3>What is traded?</h3>
<table class="t"><tr><th>Asset</th><th>Main types</th></tr>
<tr><td><b>Fixed income</b></td><td>bonds (long), notes (medium), commercial paper, treasury bills, certificates of deposit, repurchase agreements, convertible debt</td></tr>
<tr><td><b>Equity</b></td><td>common shares (last in line), preference shares (fixed dividend, earlier in line), warrants (right to buy new shares)</td></tr>
<tr><td><b>Pooled vehicles</b></td><td>open-end funds (the fund itself buys back), closed-end funds (traded on the exchange), ETFs and ETNs, asset-backed securities with tranches, hedge funds</td></tr>
<tr><td><b>Currencies</b></td><td>among them reserve currencies: dollar, euro, and to a lesser extent pound, yen, Swiss franc</td></tr>
<tr><td><b>Contracts</b></td><td>forwards (individual), futures (standardized, on an exchange), swaps (series of exchanges), options (a right, not an obligation), insurance, credit default swaps</td></tr>
<tr><td><b>Commodities</b></td><td>metals, agricultural goods, energy, emission credits</td></tr>
<tr><td><b>Real assets</b></td><td>real estate, machines; directly, or indirectly through REITs and partnerships</td></tr></table>`],
      ['mk-int', 'Intermediaries', 'Intermediaries and what they are paid for', T`
<deal chain>
<table class="t"><tr><th>Intermediary</th><th>Which problem does it solve?</th><th>What does it live on?</th></tr>
<tr><td><b>Broker</b></td><td>finds a counterparty; the <b>block broker</b> hides large orders</td><td>commission</td></tr>
<tr><td><b>Dealer (market maker)</b></td><td>buyer and seller do not arrive at the same time</td><td>spread</td></tr>
<tr><td><b>Investment bank</b></td><td>issuing securities, mergers and acquisitions</td><td>fee</td></tr>
<tr><td><b>Exchange</b></td><td>meeting place, rules, disclosure requirements</td><td>fees, data</td></tr>
<tr><td><b>Alternative trading system</b></td><td>trading without regulatory function; <b>dark pool</b>: does not show the orders</td><td>fees</td></tr>
<tr><td><b>Securitizer</b></td><td>many small illiquid loans become one tradable paper, divided into tranches by risk</td><td>fee, cheaper funding</td></tr>
<tr><td><b>Bank and other depository institution</b></td><td>short deposits become long loans, with credit assessment and diversification</td><td>difference in interest</td></tr>
<tr><td><b>Insurance company</b></td><td>pools independent risks; handles moral hazard, adverse selection and fraud</td><td>premium</td></tr>
<tr><td><b>Arbitrageur</b></td><td>the same thing costs different amounts in two places</td><td>price difference</td></tr>
<tr><td><b>Clearinghouse</b></td><td>counterparty risk: guarantees settlement, checks margins, limits members’ net orders</td><td>fees</td></tr>
<tr><td><b>Custodian</b></td><td>keeps securities safely, separately from the broker’s own</td><td>fees</td></tr></table>
<div class="box warn"><p><b>Conflict of interest:</b> a <b>broker-dealer</b> as a broker should look for the best price for you, as a dealer it earns on a worse price. That is why clients give instructions on how the order should be executed.</p></div>
<p><b>Primary dealer:</b> trades directly with the central bank. <b>Prime broker:</b> lends to hedge funds, and lends them shares.</p>`],
      ['mk-pos', 'Positions, leverage', 'Long, short and leveraged positions', T`
<div class="compare">
<div><b>Long</b><p>I own it, or have the right or obligation to buy it. Loss is at most the price paid, gain unlimited.</p></div>
<div><b>Short</b><p>I have sold what I borrowed, or have to deliver it. Gain is at most 100%, loss is unlimited.</p></div>
</div>
<table class="t"><tr><th>Contract</th><th>Gains if the price of the underlying…</th></tr>
<tr><td>long call</td><td>rises</td></tr><tr><td>short call</td><td>does not rise</td></tr><tr><td>long put</td><td>falls</td></tr><tr><td>short put</td><td>does not fall</td></tr>
<tr><td>swap, currency contract</td><td>each party is long one side and short the other</td></tr></table>
<p><b>Rule for hedging:</b> do in the futures market now what you will do later in the real one. The farmer will sell wheat, so sells futures.</p>
<h3>Short sale step by step</h3>
<deal short>
<p>While the position is open, the short seller <b>pays the dividends</b> to the lender (payment in lieu), the proceeds stay with the broker as collateral, and part of the interest on them may be returned (<b>short rebate rate</b>, for large clients). If the share is hard to borrow, the rebate may be small or negative.</p>
<h3>Buying on margin</h3>
<viz lev>
$$\text{leverage ratio} = \frac{\text{value of position}}{\text{own money}} = \frac{1}{\text{initial margin}}$$
<viz call>
<details class="derive"><summary>Where does the margin call formula come from?</summary>
<p>The loan per share is $P_0(1 - IM)$ and does not change. Our own money is $P - P_0(1 - IM)$. The call comes when this is exactly the share $MM$ of the value:</p>
$$P - P_0(1 - IM) = MM\cdot P\quad\Rightarrow\quad P(1 - MM) = P_0(1 - IM)$$
<p>Dividing by $1 - MM$ gives the formula at the top of the page.</p></details>`],
      ['mk-ord', 'Orders', 'Three questions for every order: how, when, and how is it settled?', T`
<viz book>
<div class="fgrid">
<div class="fcard"><span class="flabel">Execution: how?</span><p><b>Market order</b>: at once, at any price. <b>Limit order</b>: only at this price or better. <b>All-or-nothing</b>. <b>Hidden</b>: only the broker sees the size. <b>Iceberg</b>: only a part is shown.</p></div>
<div class="fcard"><span class="flabel">Validity: when?</span><p><b>Day order</b>; <b>good-till-cancelled</b>; <b>immediate-or-cancel</b> (fill-or-kill); <b>good-on-close</b> and good-on-open; <b>stop order</b>.</p></div>
<div class="fcard"><span class="flabel">Clearing: how is it settled?</span><p>Who settles it, and whether a sale is long or short. Usually a standing instruction.</p></div>
</div>
<table class="t"><tr><th>Limit buy order (best bid 20.00, best ask 20.10)</th><th>Its name</th></tr>
<tr><td>20.30</td><td>marketable, aggressively priced</td></tr><tr><td>20.05</td><td>makes a new market, inside the market</td></tr><tr><td>20.00</td><td>makes the market</td></tr><tr><td>19.90</td><td>behind the market</td></tr><tr><td>17.00</td><td>far from the market</td></tr></table>
<h3>Stop orders</h3>
<p>Asleep until the price touches the stop price, then it becomes a <b>market order</b>.</p>
<div class="compare">
<div><b>Stop-sell, below the current price</b><p>Limits the loss of a long position. Bought at 50, stop at 45. In a crash it may be executed much lower, even at 41.</p></div>
<div><b>Stop-buy, above the current price</b><p>Limits the loss of a short position, or enters only if the market has already begun to confirm our opinion.</p></div>
</div>
<div class="box warn"><p>Stop orders strengthen the direction in which the market is already moving. In a sudden fall they set off one another like dominoes.</p></div>`],
      ['mk-mar', 'Issuance and markets', 'How are securities issued, and how are they traded?', T`
<h3>The primary market</h3>
<table class="t"><tr><th>Method</th><th>What happens?</th></tr>
<tr><td><b>IPO</b></td><td>first public issue. A later one is a <b>seasoned (secondary) offering</b></td></tr>
<tr><td><b>Underwritten offering</b></td><td>the bank buys the whole issue, so the risk is the bank’s</td></tr>
<tr><td><b>Best efforts</b></td><td>the bank only sells, what is left is the issuer’s problem</td></tr>
<tr><td><b>Book building</b></td><td>collecting indications of interest. Accelerated version if it is urgent</td></tr>
<tr><td><b>Private placement</b></td><td>only to qualified investors: less disclosure, lower costs, but lower price because of illiquidity</td></tr>
<tr><td><b>Shelf registration</b></td><td>one registration, then sale in parts, when the market is good</td></tr>
<tr><td><b>Dividend reinvestment plan</b></td><td>new shares instead of dividend, at a small discount</td></tr>
<tr><td><b>Rights offering</b></td><td>existing shareholders may buy at a discount. Those who do not are diluted</td></tr></table>
<p><b>Why are IPOs usually underpriced?</b> The bank should ask for a high price for the issuer, but as underwriter it prefers a low one, so that everything is sold and its good clients gain. The issuer also fears the bad news of a price falling on the first day.</p>
<p><b>Why is the secondary market important to the company if it gets no money from it?</b> Because nobody would buy a new share that cannot be sold later. A liquid secondary market means a lower cost of capital.</p>
<h3>The secondary market</h3>
<viz auc>
<table class="t"><tr><th>Market type</th><th>How is there a trade?</th><th>Typical</th></tr>
<tr><td><b>Quote-driven (dealer, OTC)</b></td><td>we trade with the dealer at the dealer’s price</td><td>bonds, currencies</td></tr>
<tr><td><b>Order-driven</b></td><td>rules match the orders: price first, then display and time</td><td>shares on an exchange</td></tr>
<tr><td><b>Brokered</b></td><td>the broker seeks a partner</td><td>real estate, works of art, large blocks</td></tr></table>
<div class="compare">
<div><b>Call market</b><p>Trading only at given times, but everyone is present. Used for opening prices, and after a trading halt.</p></div>
<div><b>Continuous market</b><p>Trading at any time while the market is open.</p></div>
</div>
<p><b>Pricing rules:</b> <i>uniform</i>: one price for all, with the greatest volume. <i>Discriminatory</i>: the limit price of the order that arrived first. <i>Derivative</i>: the middle price taken from another market, used by crossing networks.</p>
<p><b>Transparency:</b> pre-trade (quotes and orders visible) and post-trade (prices and sizes visible). Investors like it, dealers less so, because in an opaque market the spread is larger.</p>`],
      ['mk-reg', 'Good functioning', 'What makes the system work well, and why is it regulated?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Complete markets</span><p>Everyone finds a suitable instrument for saving, borrowing, hedging.</p></div>
<div class="fcard"><span class="flabel">Operationally efficient</span><p>Trading is cheap: small commission, spread and price impact.</p></div>
<div class="fcard"><span class="flabel">Informationally efficient</span><p>Prices quickly reflect everything about value.</p></div>
<div class="fcard"><span class="flabel">Allocationally efficient</span><p>Capital goes to the most productive use. Follows from the previous ones.</p></div>
</div>
<table class="t"><tr><th>Problem</th><th>Answer of regulation</th></tr>
<tr><td>fraud, theft</td><td>protect unsophisticated investors, minimum standards of competence</td></tr>
<tr><td>insider trading</td><td>prohibition, otherwise others leave the market</td></tr>
<tr><td>expensive information</td><td>common accounting rules, compulsory disclosure</td></tr>
<tr><td>unpaid obligations</td><td>minimum capital, especially for insurers and pension funds</td></tr></table>
<p>Rules are made by the state and by <b>self-regulating organizations</b> (exchanges, clearinghouses, dealer associations).</p>
<h3>In practice: selling 400,000 shares without anyone noticing</h3>
<ol class="steps">
<li><b>Decision</b><span class="who">pension fund manager</span><p>The share trades 1 million a day. The order is 40% of this.</p></li>
<li><b>Plan</b><span class="who">trader</span><p>With a market order the price would fall by about 3%. This would cost 240,000 on a position of 8 million.</p></li>
<li><b>Dark pool</b><span class="who">trader</span><p>90,000 shares at the middle price. Nobody sees it.</p></li>
<li><b>Iceberg orders</b><span class="who">five days</span><p>2,000 visible at a time, 210,000 altogether.</p></li>
<li><b>Block broker</b><span class="who">telephone</span><p>100,000 to an insurance company, 0.4% below the market.</p></li>
<li><b>Settlement</b><span class="who">clearinghouse, custodian</span><p>Paper against money, two business days later or sooner.</p></li>
<li><b>Evaluation</b><span class="who">next Monday</span><p>Total cost 0.35%, that is 28,000. The difference was made by patience.</p></li>
</ol>`],
    ],
    deals: {
      chain: { w: 720, h: 300, aria: 'What happens after a buy order', nodes: { Y: { x: 80, y: 60, label: 'You', sub: 'buy 100', kind: 'me', w: 110 }, B: { x: 270, y: 60, label: 'Broker', sub: 'passes on the order', kind: 'bank', w: 150 }, X: { x: 480, y: 60, label: 'Exchange', sub: 'matches', kind: 'bank', w: 120 }, S: { x: 650, y: 60, label: 'Seller', sub: 'or a dealer', w: 110 }, C: { x: 480, y: 210, label: 'Clearinghouse', sub: 'guarantees both sides', kind: 'bank', w: 170 }, K: { x: 160, y: 210, label: 'Custodian', sub: 'keeps the shares', kind: 'bank', w: 150 } },
        edges: [{ from: 'Y', to: 'B', label: 'order', color: 'c1' }, { from: 'B', to: 'X', label: 'order', color: 'c1' }, { from: 'S', to: 'X', label: '', color: 'c1' }, { from: 'X', to: 'C', label: 'trade', color: 'c5' }, { from: 'C', to: 'K', label: '100 shares', color: 'c4' }, { from: 'K', to: 'Y', label: 'ownership', color: 'c4' }],
        caption: 'The seller may be on the other side of the world, and you will never know who it was. You need not know either, because the clearinghouse stands behind the trade.' },
      short: { w: 720, h: 250, aria: 'The steps of a short sale', nodes: { S: { x: 360, y: 70, label: 'You (short seller)', sub: 'expect a fall', kind: 'me', w: 160 }, L: { x: 75, y: 70, label: 'Lender', sub: 'long-term holder', w: 130 }, M: { x: 645, y: 70, label: 'Market', sub: 'buyers, sellers', kind: 'mkt', w: 130 }, B: { x: 360, y: 205, label: 'Broker', sub: 'keeps proceeds + margin', kind: 'bank', w: 190 } },
        edges: [{ from: 'L', to: 'S', label: '1. borrowed', color: 'c1', lane: 1 }, { from: 'S', to: 'M', label: '2. sold at 60', color: 'c4', lane: 1 }, { from: 'M', to: 'S', label: '3. bought at 48', color: 'c3', lane: 1 }, { from: 'S', to: 'L', label: '4. returned', sub: '+ dividends', color: 'c1', dash: true, lane: 1 }, { from: 'S', to: 'B', label: 'collateral', color: 'c5' }],
        caption: 'Sold at 60, bought back at 48, in the meantime a dividend of 1 was paid to the lender: the gain is 60 − 48 − 1 = 11 per share, before fees. If the price had risen to 90, the loss would have been 31.' },
    },
    viz: { lev: vizLev, call: vizCall, book: vizBook, auc: vizAuc },
    qa: [
      ['What are the three main functions of the financial system?', 'First, it lets participants reach their aims: they save, borrow, raise equity, manage risks, exchange assets and use their information. Second, it determines the rate of return at which total saving equals total demand for borrowing. Third, it allocates capital to its most productive uses, because informed investors compare the expected return and risk of different projects. All three work better if markets are liquid, trading is cheap, information is available and contracts are enforced.', ['achieve purposes', 'determine returns', 'allocate capital', 'conditions']],
      ['What is the difference between brokers, dealers and arbitrageurs?', 'A broker seeks a counterparty for the client and gets a commission, without taking a position. A dealer trades from own inventory and earns the spread, thereby linking buyers and sellers who arrive at different times. An arbitrageur links buyers and sellers in different markets: buys where it is cheaper, sells where it is dearer. A firm acting as both broker and dealer has a conflict of interest, since the client’s good price reduces its profit.', ['commission', 'inventory and spread', 'different markets', 'conflict']],
      ['When would you use a market order and when a limit order?', 'A market order is right if speed matters, for example if I have information not yet in the price, and the share is liquid. Its disadvantage is that the price is uncertain, especially if the order is large compared with trading. A limit order protects against a bad price, but may not be executed, and then I miss the rise. So the one is certain about execution, the other about price. For illiquid shares I practically always use a limit.', ['certainty of execution', 'certainty of price', 'liquidity', 'missed trade']],
      ['Describe the mechanism and risks of a short sale.', 'The investor borrows the share through a broker, sells it, and later buys it back in order to return it. The gain is the fall in price, minus dividends paid to the lender and fees. The proceeds and additional margin remain with the broker as collateral. The greatest gain is 100%, while the loss is unlimited. A further risk is a margin call if the price rises, and that the lender may demand the share back at a bad time.', ['borrow, sell, buy back', 'pays dividends', 'collateral', 'unlimited loss']],
      ['How does the secondary market support the primary one?', 'It provides liquidity and information on prices. Whoever buys newly issued shares knows that they can be sold quickly, near the market price, so accepts a lower return. The price seen in the market also helps in pricing new issues. A company whose shares are liquid can raise capital more cheaply. Without a secondary market investors would demand a discount, as can be seen in private placements.', ['liquidity', 'price information', 'lower cost of capital']],
      ['Compare quote-driven, order-driven and brokered markets.', 'In a quote-driven market clients trade with dealers at the dealers’ prices; most bonds and currencies are traded like this. In an order-driven market rules match the orders of anonymous traders, by price, display and time; exchanges are such. In a brokered market a broker looks for a partner for unique or illiquid assets, such as real estate or large blocks, which dealers do not keep in stock. The more standardized and the more actively traded the asset, the better an order-driven market works.', ['dealer', 'matching rules', 'broker for unique assets', 'examples']],
    ],
    probs: [
      ['Return on a margin purchase', 'You buy 500 shares at 80 with an initial margin of 40%. A year later you sell them at 88. Dividend 1.50 per share, loan interest 5%, commission 20 at both ends. What is the leverage ratio and the return?', [
        ['Leverage', T`$$\frac{1}{0.4} = 2.5$$`],
        ['Own money and loan', T`$$40\,000\cdot 0.4 = 16\,000,\qquad 24\,000$$`],
        ['Gain', T`$$4000 + 750 - 1200 - 40 = 3510$$`],
        ['Return', T`$$\frac{3510}{16\,020} = 21.9\%$$`],
        ['Compare', T`$$2.5\cdot(10\% + 1.875\%) = 29.7\%$$ The difference is interest and commission.`]]],
      ['Margin call price', 'You buy at 60 with an initial margin of 45%; the maintenance margin is 25%. At what price is there a margin call? And if you had sold short with the same percentages?', [
        ['Long', T`$$60\cdot\frac{1 - 0.45}{1 - 0.25} = 44.00$$`],
        ['Check', T`$$\text{loan } 33,\quad 44 - 33 = 11,\quad \frac{11}{44} = 25\%$$`],
        ['Short', T`$$60\cdot\frac{1 + 0.45}{1 + 0.25} = 69.60$$`]]],
      ['Short sale', '200 shares sold short at 75, initial margin 50%. Half a year later you buy them back at 63. Two dividends of 0.60 were paid. What is the gain, and how much is it compared with your deposit?', [
        ['Price gain', T`$$200\cdot(75 - 63) = 2400$$`],
        ['Dividends paid', T`$$200\cdot 1.20 = 240$$`],
        ['Gain', T`$$2160$$`],
        ['On the deposit', T`$$\frac{2160}{0.5\cdot 15\,000} = 28.8\%$$`]]],
      ['Executing a large order', 'Asks: 50.00 × 400, 50.20 × 600, 50.50 × 1,000. You buy 1,500 with a market order. The best bid is 49.90. What is the average price and the total concession compared with the mid price?', [
        ['Cost', T`$$400\cdot 50 + 600\cdot 50.20 + 500\cdot 50.50 = 75\,370$$`],
        ['Average', T`$$\frac{75\,370}{1500} = 50.247$$`],
        ['Mid price', T`$$\frac{49.90 + 50.00}{2} = 49.95$$`],
        ['Concession', T`$$1500\cdot(50.247 - 49.95) = 445$$`]]],
      ['Call auction', 'Buy orders: 300 at 12, 200 at 11, 400 at 10. Sell orders: 250 at 10, 300 at 11, 400 at 12. What is the uniform price and the volume?', [
        ['At 10', T`$$\min(900;\ 250) = 250$$`],
        ['At 11', T`$$\min(500;\ 550) = 500$$`],
        ['At 12', T`$$\min(300;\ 950) = 300$$`],
        ['Result', 'The price is 11, and 500 shares change hands. Those who would have paid 12 also pay only 11.']]],
    ],
    mcq: [
      ['Who trades from own inventory and earns the spread?', ['Broker', 'Dealer', 'Clearinghouse'], 1, 'A broker only looks for a partner.'],
      ['A trading venue without regulatory function where orders are not shown is a:', ['dark pool', 'primary dealer', 'custodian'], 0, 'It is one kind of alternative trading system.'],
      ['Initial margin of 40% means a leverage ratio of:', ['1.67', '2.0', '2.5'], 2, T`$1/0.4 = 2.5$.`],
      ['Bought at 50, initial margin 60%, maintenance margin 20%. The margin call price:', ['25.00', '30.00', '37.50'], 0, T`$50\cdot 0.4/0.8 = 25$.`],
      ['The maximum loss of a short seller is:', ['the initial margin', 'the selling price', 'unlimited'], 2, 'The price can rise without limit.'],
      ['Best bid 30.00, best ask 30.20. A limit buy order at 30.10:', ['is behind the market', 'makes a new market', 'is executed immediately'], 1, 'It is inside the spread.'],
      ['Someone holds a share worth 70 and wants to limit the loss. The suitable order:', ['limit sell at 63', 'stop-sell at 63', 'stop-buy at 77'], 1, 'A limit sell at 63 would be executed immediately.'],
      ['A good-till-cancelled instruction is a(n):', ['execution instruction', 'validity instruction', 'clearing instruction'], 1, 'It tells until when.'],
      ['In an underwritten offering the unsold part belongs to:', ['the issuer', 'the investment bank', 'the exchange'], 1, 'With best efforts it would remain with the issuer.'],
      ['Which market type fits real estate best?', ['Quote-driven', 'Order-driven', 'Brokered'], 2, 'Unique and rarely traded.'],
      ['Under uniform pricing the price is the one at which:', ['volume is the greatest', 'the first order arrived', 'the spread is zero in another market'], 0, 'This is typical of call markets.'],
      ['Low trading costs are a sign of:', ['informational efficiency', 'operational efficiency', 'allocational efficiency'], 1, 'It helps the other two as well.'],
    ],
    sum: {
      formulas: [
        ['leverage ratio', T`$\dfrac{1}{\text{initial margin}}$`, 'at the moment of purchase'],
        ['margin call, long', T`$P_0\dfrac{1 - IM}{1 - MM}$`, 'a fall is dangerous'],
        ['margin call, short', T`$P_0\dfrac{1 + IM}{1 + MM}$`, 'a rise is dangerous'],
        ['return on margin', T`$\dfrac{\text{gain} + \text{dividend} - \text{interest} - \text{costs}}{\text{own money} + \text{purchase commission}}$`, 'subtract everything'],
        ['spread', T`$\text{ask} - \text{bid}$`, 'you always get the worse one'],
      ],
      mistakes: [['“A stop order guarantees the price.”', 'It only becomes a market order.'], ['“The company gets money when its shares are traded.”', 'Only in the primary market.'], ['Forgetting interest in the return on margin.', 'The loan costs money.'], ['Believing that the short seller receives the dividend.', 'The short seller pays it.'], ['“Secondary issue is trade on the secondary market.”', 'It is a new issue by a company already listed.']],
      terms: [['spread', 'distance of ask and bid'], ['margin', 'own money deposited'], ['margin call', 'request for more money'], ['iceberg order', 'only its top is visible'], ['underwriting', 'the bank buys the issue'], ['rights offering', 'discounted new shares for existing shareholders'], ['tranche', 'slice by risk'], ['self-regulating organization', 'regulates its own members']],
      goals: [['Functions of the financial system', '<a href="#mk-sys">Part 1</a>, T1'], ['Classification and types of assets and markets', '<a href="#mk-sys">Part 1</a>'], ['Intermediaries and their services', '<a href="#mk-int">Part 2</a>, T2'], ['Positions, leverage, margin transactions', '<a href="#mk-pos">Part 3</a>, T4, P1, P2, P3'], ['Execution, validity, clearing instructions; market and limit orders', '<a href="#mk-ord">Part 4</a>, T3, P4'], ['Primary and secondary markets', '<a href="#mk-mar">Part 5</a>, T5'], ['Quote-driven, order-driven, brokered markets', '<a href="#mk-mar">Part 5</a>, T6, P5'], ['Well-functioning system, objectives of regulation', '<a href="#mk-reg">Part 6</a>']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. In 2027 the Equity topic of Level I has been rebuilt; market structure has its own new module, which gets a separate chapter.',
    },
    defs: { IM: ['Initial margin', 'Own money at the start as a share of the position.'], MM: ['Maintenance margin', 'The least own share that must remain.'], P0: ['Starting price', ''] },
    symbols: [['P_0', 'P0'], ['IM', 'IM'], ['MM', 'MM']],
    terms: [['counterparty', 'The other party to the transaction.'], ['repurchase agreements', 'Sale with an obligation to buy back: in fact a loan against security.'], ['moral hazard', 'Whoever is insured is less careful.'], ['adverse selection', 'Those insure themselves who are the most at risk.'], ['price impact', 'By how much our own order moves the price.'], ['REITs', 'Companies investing in real estate, whose shares are traded.'], ['diluted', 'Their share of the company becomes smaller.'], ['credit default swaps', 'Insurance against the default of an issuer.'], ['crossing networks', 'Systems that match large orders at given times at the mid price.'], ['warrants', 'Rights issued by the company to buy new shares at a fixed price.']],
  });
})();
