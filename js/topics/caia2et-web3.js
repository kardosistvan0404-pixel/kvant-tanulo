/* CAIA Level II · Emerging Topics · Web 3.0, Tokenisation and Decentralised Finance (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  const vizWeb = root => caseLab(root, 'Read, write, own', 'To which stage of the web does the example belong?', [
    ['A company’s homepage with opening hours and a telephone number.', 0, '', 'Only the owner writes.'],
    ['Users upload videos; the platform decides on visibility and advertising.', 1, '', 'Users write, the platform owns.'],
    ['A game sword is a token in the player’s wallet and may be sold outside the game.', 2, '', 'Ownership independent of the operator.'],
    ['Holders of a token vote on the fees of a trading protocol.', 2, '', ''],
    ['A social network closes an account, and ten years of contacts are lost.', 1, '', 'Data belong to the platform.'],
    ['An online encyclopaedia of the 1990s, written by the editorial staff.', 0, '', ''],
  ], ['Web 1.0: read', 'Web 2.0: read and write', 'Web 3.0: read, write, own']);

  function vizAmm(root) {
    const f = frame(root, 'Trading against a formula', 'Pool with 200 coins and 500,000 stablecoins: price 2,500. You buy coins.');
    const d = slider(f.ctr, { label: 'Coins bought', min: 0.5, max: 100, step: 0.5, value: 8, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Size of the pool, multiple', min: 0.25, max: 10, step: 0.25, value: 1, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Fee', min: 0, max: 0.01, step: 0.0005, value: 0.003, format: p2 }, upd);
    function upd() {
      const x = 200 * s.value, y = 500000 * s.value, k = x * y, q = Math.min(d.value, x * 0.9), pay = k / (x - q) - y, tot = pay / (1 - c.value), avg = tot / q, now = k / (x - q) ** 2, X = linspace(x * 0.35, x * 2, 90);
      draw(f.plot, { height: 220, x: { domain: [0, x * 2], label: 'Coins in the pool', format: n0 }, y: { domain: [0, k / (x * 0.35) / 1000 * 1.03], label: 'Stablecoins, thousand', format: n0 }, series: [{ type: 'line', data: X.map(a => [a, k / a / 1000]), color: C1, width: 3 }, { type: 'points', data: [[x, y / 1000]], color: MUTED, r: 7 }, ...(x - q > x * 0.35 ? [{ type: 'points', data: [[x - q, k / (x - q) / 1000]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = `<span>To pay: <b>${n0(tot)}</b></span><span>Average price: <b>${n0(avg)}</b> instead of 2,500 (${h1(avg / 2500 - 1)})</span><span>New price in the pool: <b>${n0(now)}</b></span>`;
      explain(f.calc, [
        ['Constant product:', T`${F(x, 0)}\cdot ${F(y, 0)} = ${F(k, 0)}`],
        ['Stablecoins after the trade:', T`\frac{${F(k, 0)}}{${F(x, 0)} - ${F(q, 1)}} = ${F(k / (x - q), 0)}`],
        ['With the fee:', T`\frac{${F(pay, 0)}}{1 - ${F(c.value, 4)}} = ${F(tot, 0)}`],
        ['No order book, no market maker: the ratio of reserves is the price. The larger the trade in relation to the pool, the worse the price (slippage). Thus the “size of the pool” is what depth is on a stock exchange.', null],
      ]);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'Who tells the pool the correct price?', 'The world price has moved, the pool (200 coins, 500,000 stablecoins) does not know it yet.');
    const p = slider(f.ctr, { label: 'World price of the coin', min: 1250, max: 5000, step: 50, value: 2900, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Fee', min: 0, max: 0.01, step: 0.0005, value: 0.003, format: p2 }, upd);
    function upd() {
      const x = 200, y = 5e5, k = x * y, up = p.value > 2500, P1 = up ? p.value * (1 - c.value) : p.value / (1 - c.value), act = up ? P1 > 2500 : P1 < 2500, x1 = act ? Math.sqrt(k / P1) : x, y1 = k / x1, g = !act ? 0 : up ? (x - x1) * p.value - (y1 - y) / (1 - c.value) : (y - y1) - (x1 - x) / (1 - c.value) * p.value, hold = x * p.value + y, pool = x1 * p.value + y1;
      f.plot.innerHTML = table(['', 'Before', 'After the arbitrage'], [['Coins in the pool', n1(x), n1(x1)], ['Stablecoins', n0(y), n0(y1)], ['Price in the pool', '2,500', n0(y1 / x1)], ['Profit of the arbitrageur', '', n0(Math.max(0, g))]], [3]);
      f.out.innerHTML = `<span>Depositors would have had by holding: <b>${n0(hold)}</b></span><span>In the pool: <b>${n0(pool)}</b></span><span>Difference: <b>${s0(pool - hold)}</b></span>`;
      explain(f.calc, [
        ['Trading takes place until the pool price, including the fee, meets the world price:', T`x_1 = \sqrt{\frac{k}{${F(P1, 0)}}} = ${F(x1, 1)}`],
        ['The arbitrageur keeps the pool honest and is paid by the depositors. Their loss compared with holding is the same amount seen from the other side. It is made up only if enough ordinary traders pay fees.', null],
      ]);
    }
    upd();
  }

  function vizLoan(root) {
    const f = frame(root, 'A loan without a credit check', '12 coins as collateral, each worth 2,500 at the start.');
    const b = slider(f.ctr, { label: 'Loan (stablecoins)', min: 2000, max: 24000, step: 500, value: 14000, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Liquidation threshold', min: 0.5, max: 0.95, step: 0.05, value: 0.8, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Price of the coin now', min: 500, max: 4000, step: 50, value: 1900, format: n0 }, upd);
    function upd() {
      const H = q => 12 * q * t.value / b.value, L = b.value / (12 * t.value), X = linspace(500, 4000, 60), liq = H(p.value) < 1;
      draw(f.plot, { height: 190, x: { domain: [500, 4000], label: 'Price of the coin', format: n0 }, y: { domain: [0, Math.min(6, H(4000)) * 1.05], label: 'Health factor', format: n1 }, series: [{ type: 'line', data: X.map(q => [q, Math.min(6, H(q))]), color: C1, width: 3 }, { type: 'hline', value: 1, color: C2 }, { type: 'points', data: [[p.value, Math.min(6, H(p.value))]], color: liq ? C2 : C4, r: 7 }] });
      f.out.innerHTML = `<span>Loan to value at the start: <b>${p0(b.value / 30000)}</b></span><span>Health factor now: <b>${n2(H(p.value))}</b></span><span>Liquidation below <b>${n0(L)}</b> (${h0(L / 2500 - 1)})</span><span>${liq ? '<b>Liquidated:</b> collateral is sold with a discount' : 'Position alive'}</span>`;
      explain(f.calc, [
        ['Health factor:', T`\frac{12\cdot ${F(p.value, 0)}\cdot ${F(t.value, 2)}}{${F(b.value, 0)}} = ${F(H(p.value), 2)}`],
        ['Liquidation price:', T`\frac{${F(b.value, 0)}}{12\cdot ${F(t.value, 2)}} = ${F(L, 0)}`],
        ['The protocol does not know who borrows and cannot sue. Collateral replaces trust. Whoever has nothing cannot borrow here: such loans enable leverage, not the foundation of a bakery.', null],
      ]);
    }
    upd();
  }

  function vizLoop(root) {
    const f = frame(root, 'Borrow, buy, deposit, borrow again', 'A saver deposits a coin with a staking yield, borrows against it and repeats.');
    const l = slider(f.ctr, { label: 'Loan to value per round', min: 0.1, max: 0.9, step: 0.05, value: 0.7, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Rounds', min: 0, max: 12, step: 1, value: 5, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Yield on the deposit', min: 0, max: 0.12, step: 0.005, value: 0.04, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Borrowing rate', min: 0, max: 0.15, step: 0.001, value: 0.028, format: p1 }, upd);
    function upd() {
      const A = N => (1 - l.value ** (N + 1)) / (1 - l.value), a = A(n.value), R = N => A(N) * y.value - (A(N) - 1) * c.value, X = Array.from({ length: 13 }, (_, i) => i), ys = X.map(R);
      draw(f.plot, { height: 180, x: { domain: [0, 12], label: 'Rounds', format: n0 }, y: { domain: [Math.min(0, ...ys) * 1.15, Math.max(0.01, ...ys) * 1.15], label: 'Return on own money', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, ys[i]]), color: C1, width: 3 }, { type: 'points', data: [[n.value, R(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Leverage: <b>${n2(a)}</b> times (limit ${n1(1 / (1 - l.value))})</span><span>Return: <b>${h1(R(n.value))}</b></span><span>With a borrowing rate 3 points higher: <b>${h1(a * y.value - (a - 1) * (c.value + 0.03))}</b></span>`;
      explain(f.calc, [
        ['Leverage:', T`1 + ${F(l.value, 2)} + \dots + ${F(l.value, 2)}^{${n.value}} = ${F(a, 2)}`],
        ['Return:', T`${F(a, 2)}\cdot ${P(y.value, 1)} - ${F(a - 1, 2)}\cdot ${P(c.value, 1)} = ${P(R(n.value), 1)}`],
        ['What is advertised as a “high-yield vault” is often exactly this. The deposited total appears several times in statistics, although the money was brought only once. If the borrowing rate rises above the yield, everybody wants to unwind at the same time.', null],
      ]);
    }
    upd();
  }

  function vizFlash(root) {
    const f = frame(root, 'Flash loan against a thin price source', 'A lending protocol reads the coin’s price from a single pool (true price 1.00) and lends 70% of the value. The attacker owns 1 million coins.');
    const k = slider(f.ctr, { label: 'Money in the pool on each side (million)', min: 0.5, max: 100, step: 0.5, value: 4, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Flash loan (million)', min: 0, max: 50, step: 0.5, value: 6, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Fee in the pool', min: 0, max: 0.01, step: 0.0005, value: 0.003, format: p2 }, upd);
    function upd() {
      const y = k.value + b.value * (1 - c.value), x = k.value * k.value / y, pp = y / x, got = k.value - x, loan = 0.7 * pp, back = y - k.value * k.value / (x + got * (1 - c.value)), cost = b.value - back, profit = loan - 1 - cost;
      f.plot.innerHTML = table(['Step within one transaction', 'Million'], [['1. Borrow without collateral', n1(b.value)], ['2. Buy coins in the pool, price rises to', n2(pp)], ['3. Pledge 1 million coins, borrow', n2(loan)], ['4. Sell the coins from step 2, loss through fees', n2(cost)], ['5. Repay the flash loan', n1(b.value)], ['Profit, after giving up the pledged coins (worth 1)', s2(profit)]], [5]);
      f.out.innerHTML = `<span>False price: <b>${n2(pp)}</b> instead of 1.00</span><span>${profit > 0 ? '<b>The attack pays</b>' : 'The attack does not pay'}</span>`;
      explain(f.calc, [
        ['Price after the purchase:', T`\left(\frac{${F(y, 2)}}{${F(k.value, 1)}}\right)^2 = ${F(pp, 2)}`],
        ['Loan:', T`70\%\cdot 1\cdot ${F(pp, 2)} = ${F(loan, 2)}\ \text{million}`],
        ['Everything takes place within a single transaction; if the last step fails, it is as if nothing had happened. The attacker therefore needs no capital, only an idea. Protection: average several sources, use prices averaged over time, accept only collateral with deep markets.', null],
      ]);
    }
    upd();
  }

  function vizRun(root) {
    const f = frame(root, 'Stabilised by a promise', 'Algorithmic stablecoin: each unit can be exchanged for new “sister tokens” worth 1.00. Stablecoins outstanding: 18 billion.');
    const m = slider(f.ctr, { label: 'Market value of the sister token (billion)', min: 2, max: 60, step: 1, value: 28, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Share of holders fleeing each day', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Sensitivity of the market value to sales', min: 0, max: 4, step: 0.25, value: 2, format: n2 }, upd);
    function upd() {
      let S = 18, M = m.value, N = 1; const A = [[0, 1]], B = [[0, 1]], N0 = [1]; let br2 = null; for (let t = 1; t <= 15; t++) { const q = r.value * S, pay = Math.min(q, M * 0.5); N *= 1 + pay / Math.max(1e-6, M - pay); M = Math.max(0.01, M - s.value * pay); S -= q; if (M < 0.5 * S && br2 === null) br2 = t; A.push([t, Math.min(1, M / Math.max(0.01, S))]); B.push([t, (M / N) / m.value]); N0.push(N); }
      draw(f.plot, { height: 200, x: { domain: [0, 15], label: 'Day', format: n0 }, y: { domain: [0, 1.1], label: 'Value (start = 1)', format: n1 }, legend: [{ label: 'backing per remaining stablecoin, at most 1', color: C1 }, { label: 'price of the sister token', color: C2 }], series: [{ type: 'line', data: A, color: C1, width: 3 }, { type: 'line', data: B, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Sister tokens in circulation: <b>${N > 1e5 ? 'more than 100,000' : n1(N)}</b> times</span><span>Backing at the end: <b>${n2(A[15][1])}</b></span><span>${br2 ? `Less than half backed from day <b>${br2}</b>` : 'Promise survives'}</span>`;
      explain(f.calc, [
        ['First day: exchanged and printed', T`${P(r.value, 0)}\cdot 18 = ${F(r.value * 18, 1)}\ \text{billion}`],
        ['The backing consists of confidence in the same project. Those who flee cause new tokens to be printed; their price falls; the next ones flee. In May 2022 TerraUSD and Luna collapsed in this way within a few days: tens of billions disappeared.', null],
        ['Compare a coin backed by treasury bills: withdrawals reduce assets and liabilities equally. The model is strongly simplified.', null],
      ]);
    }
    upd();
  }

  const vizStab = root => caseLab(root, 'Three kinds of stablecoins', 'What stands behind the value?', [
    ['The issuer holds treasury bills and bank deposits and redeems against dollars.', 0, '', 'Risk: issuer, custodian bank.'],
    ['For 100 units, coins worth 160 are locked in a smart contract.', 1, '', 'Risk: fall in the collateral.'],
    ['An algorithm increases and reduces supply by means of a second token.', 2, '', 'Risk: loss of confidence.'],
    ['Holders worry when the issuer’s bank gets into difficulties.', 0, '', 'It happened in March 2023.'],
    ['Anyone may check at any time on the blockchain whether the collateral is sufficient.', 1, '', ''],
    ['It needs the least capital and has failed most spectacularly.', 2, '', ''],
  ], ['Backed by money', 'Backed by crypto', 'Algorithmic']);

  const vizTok = root => caseLab(root, 'What right does the token carry?', 'Determine the type, and with it the method of valuation.', [
    ['Entitles to a quarterly share of the rent of a warehouse.', 2, '', 'Discounted cash flow.'],
    ['Required to pay for storage space in a network.', 1, '', 'Demand for the service.'],
    ['Used to buy goods and to settle debts, without an issuer.', 0, '', ''],
    ['One vote on the parameters of a lending protocol.', 3, '', 'Value of influence, perhaps a share of fees.'],
    ['Certificate of a unique digital picture.', 4, '', 'Collector’s value.'],
    ['Digital form of a corporate bond.', 2, '', ''],
  ], ['Payment', 'Utility', 'Security', 'Governance', 'Non-fungible (NFT)']);

  function vizGov(root) {
    const f = frame(root, 'Decentralised, but how decentralised?', '10,000 wallets hold voting tokens. How many are enough for a majority?');
    const a = slider(f.ctr, { label: 'Concentration of holdings', min: 0, max: 1.6, step: 0.05, value: 1, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Turnout among small holders (outside the top 100)', min: 0, max: 1, step: 0.01, value: 0.04, format: p0 }, upd);
    function upd() {
      const W = Array.from({ length: 10000 }, (_, i) => (i + 1) ** -a.value), S = W.reduce((u, w) => u + w, 0), top = W.slice(0, 100).reduce((u, w) => u + w, 0), votes = top + (S - top) * t.value, half = goal => { let u = 0; for (let i = 0; i < 100; i++) { u += W[i]; if (u > goal) return i + 1; } return 100 + Math.ceil((goal - u) / Math.max(1e-9, (S - top) * t.value / (9900 * t.value || 1))); };
      const all = (() => { let u = 0, i = 0; while (u <= S / 2) u += W[i++]; return i; })(), nw = half(votes / 2), cum = []; let u = 0; W.forEach((w, i) => { u += w; if (i % 100 === 99 || i < 100) cum.push([(i + 1) / 10000, u / S]); });
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Share of wallets (largest first)', format: p0 }, y: { domain: [0, 1.02], label: 'Share of tokens', format: p0 }, series: [{ type: 'line', data: [[0, 0], [1, 1]], color: MUTED, dash: true }, { type: 'line', data: [[0, 0], ...cum], color: C1, width: 3 }] });
      f.out.innerHTML = `<span>The largest 100 wallets own <b>${p0(top / S)}</b></span><span>Majority of all tokens: <b>${n0(all)}</b> wallets</span><span>Majority in an actual vote: <b>${n0(nw)}</b> wallets</span>`;
      explain(f.calc, [
        ['Votes cast:', T`${P(top / S, 0)} + ${P(t.value, 0)}\cdot ${P(1 - top / S, 0)} = ${P(votes / S, 0)}\ \text{of all tokens}`],
        ['If small holders do not vote, a handful of wallets decides, often founders, funds and exchanges. In addition votes may be borrowed overnight. “Decentralised” is therefore not a property but a measurement. Supervisors ask the same question: who can change something, and is thus responsible?', null],
      ]);
    }
    upd();
  }

  function vizStack(root) {
    const f = frame(root, 'Money Lego: each layer inherits the faults of the lower ones', 'Probability of getting through a year without a serious incident.');
    const n = slider(f.ctr, { label: 'Protocols built on top of each other', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Yearly probability of failure of each', min: 0.005, max: 0.15, step: 0.005, value: 0.03, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss in the event of failure', min: 0.1, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    function upd() {
      const S = N => (1 - p.value) ** N, X = Array.from({ length: 10 }, (_, i) => i + 1);
      draw(f.plot, { height: 180, x: { domain: [1, 10], label: 'Number of layers', format: n0 }, y: { domain: [Math.min(0.9, S(10)) * 0.95, 1], label: 'Year without incident', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, S(x)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, S(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Without incident: <b>${p1(S(n.value))}</b></span><span>Expected yearly loss: <b>${p1((1 - S(n.value)) * l.value)}</b></span>`;
      explain(f.calc, [
        ['Probability:', T`(1 - ${F(p.value, 3)})^{${n.value}} = ${P(S(n.value), 1)}`],
        ['Minimum additional yield:', T`(1 - ${F(S(n.value), 3)})\cdot ${P(l.value, 0)} = ${P((1 - S(n.value)) * l.value, 1)}`],
        ['The ability to assemble protocols freely (composability) is the great strength of DeFi and its greatest weakness. The calculation assumes independent faults; if all layers use the same price source or bridge, they fail together.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2et/web3', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'Web 3.0, Tokenisation and Decentralised Finance',
    lead: 'A bank without a building, an exchange without a trading floor, a loan without a signature. Decentralised finance replaces institutions with programs that anyone can read. This chapter shows how these programs work, which risks disappear, and which new ones take their place.',
    tex: T`\htmlClass{c-beta}{x}\cdot \htmlClass{c-prem}{y} = k`,
    legend: [['c-beta', 'coins in the pool'], ['c-prem', 'stablecoins in the pool']],
    story: [
      ['w3-web', '<circle cx="24" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="32" r="12" fill="currentColor" opacity=".6"/><circle cx="96" cy="32" r="12" fill="var(--hero-accent)"/>', 'Web 3.0 and tokens', 'Read, write, own'],
      ['w3-ex', '<path d="M16 10 C24 40 60 52 108 56" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="34" cy="36" r="6" fill="var(--hero-accent)"/><circle cx="64" cy="50" r="6" fill="var(--hero-accent)"/>', 'Exchange by formula', 'Automated market makers'],
      ['w3-lend', '<rect x="14" y="16" width="44" height="36" rx="4" fill="currentColor" opacity=".7"/><rect x="72" y="28" width="30" height="24" rx="4" fill="var(--hero-accent)"/>', 'Lending and stablecoins', 'Collateral instead of trust'],
      ['w3-risk', '<rect x="30" y="44" width="60" height="12" fill="currentColor"/><rect x="36" y="30" width="48" height="12" fill="currentColor" opacity=".7"/><rect x="44" y="16" width="32" height="12" fill="currentColor" opacity=".45"/><rect x="54" y="2" width="12" height="12" fill="var(--hero-accent)"/>', 'Risks and governance', 'Who is responsible?'],
    ],
    secs: [
      ['w3-theory', '0. Theory', 'What does a program do that a bank does not?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Smart contract</b><p>Program on a blockchain that executes itself as soon as its conditions are met.</p></div>
<div><b>Protocol</b><p>Open set of rules, implemented by smart contracts, that anyone may use.</p></div>
<div><b>Token</b><p>Digital unit on a blockchain that represents a right or value.</p></div>
<div><b>Tokenisation</b><p>Representing an existing asset, such as a bond or building, by tokens.</p></div>
<div><b>Liquidity pool</b><p>Common stock of two or more tokens against which anyone may trade.</p></div>
<div><b>Slippage</b><p>Deterioration of the price through one’s own order.</p></div>
<div><b>Overcollateralisation</b><p>The collateral is worth more than the loan.</p></div>
<div><b>Oracle</b><p>Service that brings information from the outside world, such as prices, into the blockchain.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Nick Szabo described “smart contracts” in the 1990s and compared them with a vending machine: whoever inserts a coin gets the drink, without a lawyer. It took two decades until such machines existed on a public network: Ethereum started in 2015. The summer of 2020 brought the first wave of decentralised finance, 2022 its first great crisis. The word <b>Web3</b> was coined by Ethereum co-founder Gavin Wood in 2014. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: replacing trust with verification</h3>
<table class="t"><thead><tr><th>Function</th><th>Traditional</th><th>Decentralised</th></tr></thead><tbody>
<tr><td>Means of payment</td><td>bank deposit</td><td>stablecoin</td></tr>
<tr><td>Trading</td><td>order book, market maker</td><td>automated market maker (AMM)</td></tr>
<tr><td>Loan</td><td>credit check, court</td><td>overcollateralised, automatic liquidation</td></tr>
<tr><td>Derivatives</td><td>clearing house</td><td>margin in a smart contract</td></tr>
<tr><td>Fund</td><td>manager</td><td>vault or aggregator with fixed rules</td></tr>
</tbody></table>
<p>The advantages: open around the clock and to everyone, transparent, instant settlement, and freely combinable. The price: errors are executed as faithfully as correct instructions, and there is no counter to complain at.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The code does what users expect.</b> A program knows no intention. If it has a gap, exploiting it is a crime at best, and the money is usually gone.</p>
<p><b>2. The price source is right.</b> Liquidations and loans depend on it. If it comes from a thin market, it can be moved.</p>
<p><b>3. Collateral can be sold at any time.</b> In a general crash everyone sells the same, and blocks are full precisely then.</p>
<p><b>4. Nobody controls the system.</b> In fact developers often hold emergency keys, a few wallets have the majority of votes, and most users enter via a handful of companies.</p>
</div>`],
      ['w3-web', '1. Web 3.0 and tokens', 'From reading to owning', T`
<viz vizWeb>
<table class="t"><thead><tr><th>Stage</th><th>Users can</th><th>Who owns the data?</th></tr></thead><tbody>
<tr><td><b>Web 1.0</b></td><td>read</td><td>owner of the site</td></tr>
<tr><td><b>Web 2.0</b></td><td>read and write</td><td>platform</td></tr>
<tr><td><b>Web 3.0</b></td><td>read, write and own</td><td>users, through wallet and token</td></tr>
</tbody></table>
<h3>Kinds of tokens</h3>
<viz vizTok>
<table class="t"><thead><tr><th>Type</th><th>Right</th><th>Basis of valuation</th></tr></thead><tbody>
<tr><td><b>Payment</b></td><td>exchange</td><td>demand as money</td></tr>
<tr><td><b>Utility</b></td><td>use of a service</td><td>demand for the service</td></tr>
<tr><td><b>Security</b></td><td>cash flow or ownership</td><td>discounted cash flow</td></tr>
<tr><td><b>Governance</b></td><td>vote</td><td>influence, perhaps a share of fees</td></tr>
<tr><td><b>Non-fungible</b></td><td>one unique item</td><td>collector’s value</td></tr>
</tbody></table>
<h3>Tokenisation of existing assets</h3>
<p>In principle any claim can be represented as a token: treasury bills, private credit, buildings, art. Three gains are hoped for: <b>small denominations</b>, <b>faster settlement</b> and <b>new forms of trading</b>. But the token is only as good as the legal link to the asset. If the register, the custodian or the court does not recognise it, one owns a file, not a house. And a small denomination alone does not create a buyer. Details, with calculation, are in <a href="#/caia2ac/token">Tokenisation of Real Assets</a>.</p>`],
      ['w3-ex', '2. Exchange by formula', 'Automated market makers', T`
<deal pool>
<div class="fgrid"><div class="fcard"><span class="flabel">Rule</span>$$x\cdot y = k$$</div><div class="fcard"><span class="flabel">Price of the coin</span>$$p = \frac{y}{x}$$</div><div class="fcard"><span class="flabel">Payment for $q$ coins, with fee $c$</span>$$\frac{1}{1 - c}\left(\frac{k}{x - q} - y\right)$$</div></div>
<viz vizAmm>
<h3>Why does the price follow the market?</h3>
<viz vizArb>
<p>The value of the pool grows only with the <b>square root</b> of the price, that of a simple holding linearly. The difference, the divergence or impermanent loss, is</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Price changes by the factor $\rho$</span>$$\frac{2\sqrt{\rho}}{1 + \rho} - 1 \le 0$$</div></div>
<p>The provider has thus sold volatility and receives fees as a premium. An interactive calculation is in <a href="#/caia2vc/crypto">Crypto Assets: Investing and Trading</a>; the related idea of variance swaps in <a href="#/caia2vc/products">Volatility, Correlation, Dispersion</a>.</p>`],
      ['w3-lend', '3. Lending and stablecoins', 'Collateral instead of trust', T`
<h3>Loans</h3>
<viz vizLoan>
<table class="t"><thead><tr><th></th><th>Bank loan</th><th>DeFi loan</th></tr></thead><tbody>
<tr><td>Examination</td><td>income, history</td><td>none</td></tr>
<tr><td>Collateral</td><td>often partial</td><td>more than 100%</td></tr>
<tr><td>In case of default</td><td>negotiation, court</td><td>automatic sale within seconds</td></tr>
<tr><td>Purpose</td><td>new investment, consumption</td><td>leverage, tax deferral, mobilising existing coins</td></tr>
<tr><td>Rate</td><td>by creditworthiness</td><td>by supply and demand of the pool</td></tr>
</tbody></table>
<viz vizLoop>
<h3>Stablecoins</h3>
<viz vizStab>
<viz vizRun>
<p>Stablecoins are the connection between crypto and the rest of the financial system. Issuers backed by money have become large buyers of short-term government bonds. A run on such an issuer would therefore also be felt outside. Their mechanics resemble <b>money market funds</b>, with the same weakness: whoever leaves first receives the full amount.</p>`],
      ['w3-risk', '4. Risks and governance', 'Who is responsible if nobody is responsible?', T`
<h3>Layers</h3>
<table class="t"><thead><tr><th>Layer</th><th>Task</th><th>Typical fault</th></tr></thead><tbody>
<tr><td>Settlement</td><td>blockchain records ownership</td><td>congestion, outage</td></tr>
<tr><td>Asset</td><td>coins and tokens</td><td>stablecoin loses its peg</td></tr>
<tr><td>Protocol</td><td>trading, lending, derivatives</td><td>bug, manipulated price source</td></tr>
<tr><td>Application</td><td>user interface</td><td>forged website, stolen key</td></tr>
<tr><td>Aggregation</td><td>finds best price or yield</td><td>inherits all lower faults</td></tr>
</tbody></table>
<viz vizStack>
<h3>Flash loans</h3>
<p>A <b>flash loan</b> is borrowed and repaid within the same transaction. Without repayment the entire transaction is void, so the lender risks nothing and requires no collateral. Useful for arbitrage and restructuring; dangerous in combination with a weak price source.</p>
<viz vizFlash>
<h3>Governance</h3>
<viz vizGov>
<h3>Regulation</h3>
<ul>
<li><b>Same activity, same risk, same rule:</b> supervisors look at the function, not at the technology.</li>
<li>The European Union has regulated crypto service providers and stablecoins since 2024 by the MiCA regulation; fully decentralised services remain largely outside.</li>
<li>The international association of securities regulators IOSCO points out that with tokenisation new technical dependencies are added to well-known risks, and that investors may be uncertain whether they own the asset or merely a claim.</li>
</ul>
<p>For an institution the intermediate conclusion is: the technology may be decentralised, but responsibility towards beneficiaries is not.</p>`],
      ['w3-prac', 'In practice', 'How an institution examines a protocol', T`
<ol class="steps">
<li><b>Purpose</b><span class="who">investment team</span><p>What does the protocol offer that a traditional product does not? Without an answer the examination ends here.</p></li>
<li><b>Source of income</b><span class="who">analyst</span><p>Fees and interest from outside, or tokens printed by the project itself?</p></li>
<li><b>Code</b><span class="who">external auditors</span><p>At least two independent audits, a reward programme for reported errors, and years without an incident.</p></li>
<li><b>Dependencies</b><span class="who">risk team</span><p>Draw the layers: which blockchain, bridge, stablecoin, price source? Where does everything depend on one point?</p></li>
<li><b>Control</b><span class="who">lawyers</span><p>Who may change the contracts? Is there a waiting period? How are votes distributed?</p></li>
<li><b>Law</b><span class="who">lawyers, compliance</span><p>Which entity is liable? Are counterparties identified, sanctions lists checked?</p></li>
<li><b>Limit</b><span class="who">risk manager</span><p>Total loss of the amount in one protocol must be bearable. Limits per protocol and per blockchain.</p></li>
<li><b>Operation</b><span class="who">operations</span><p>Several signatures for each payment, tested emergency plan, valuation with independent prices.</p></li>
</ol>`],
    ],
    deals: {
      pool: { w: 740, h: 270, aria: 'Automated market maker', nodes: { L: { x: 100, y: 65, label: 'Liquidity providers', sub: 'deposit both tokens', kind: 'me', w: 160 }, P: { x: 370, y: 135, label: 'Pool', sub: 'x · y = k', kind: 'bank', w: 130 }, T: { x: 640, y: 65, label: 'Traders', sub: 'pay the fee', kind: 'mkt', w: 130 }, A: { x: 640, y: 205, label: 'Arbitrageurs', sub: 'correct the price', kind: 'mkt', w: 140 } }, edges: [{ from: 'L', to: 'P', label: 'both tokens', color: 'c1' }, { from: 'T', to: 'P', label: 'exchange, fee', color: 'c4', both: true }, { from: 'A', to: 'P', label: 'exchange', color: 'c2', both: true }], caption: 'Fees flow to the providers, arbitrage gains flow away from them. The result depends on which is larger.' },
    },
    viz: { vizWeb, vizTok, vizAmm, vizArb, vizLoan, vizLoop, vizStab, vizRun, vizStack, vizFlash, vizGov },
    qa: [
      ['Does decentralised finance abolish intermediaries?', 'It transforms them. In place of the bank there are program code, price sources, holders of voting tokens, stablecoin issuers and operators of the user interface. Part of credit risk disappears because loans are overcollateralised. In return technical, oracle and governance risks appear, with weaker legal protection.', ['new intermediaries', 'less credit risk', 'technical and governance risk']],
      ['Compare a bank loan with a loan from a DeFi protocol.', 'The bank examines the borrower’s ability to pay, also lends with partial collateral, and can negotiate or sue. The protocol does not know the borrower, demands more collateral than the loan is worth, and sells it automatically when its value falls. The bank thus finances new investments, whereas the protocol mainly enables leverage and the mobilisation of existing assets.', ['credit check vs collateral', 'court vs liquidation', 'economic function']],
      ['Explain how an automated market maker sets prices and why it needs arbitrageurs.', 'The product of the two reserves is held constant; the price is the ratio of the reserves and changes with each trade. The pool does not know the world price. If it deviates, arbitrageurs trade until both agree apart from the fee. This keeps the price correct, but costs the liquidity providers the divergence loss, which fees are intended to compensate.', ['constant product', 'ratio of reserves', 'arbitrage at the providers’ expense']],
      ['Why is an algorithmic stablecoin prone to a run?', 'Its value rests on a sister token whose value in turn rests on confidence in the same project. In a flight new sister tokens are created, their price falls and the backing shrinks at the very moment when it is needed. As early leavers receive full value, fleeing is rational for each individual. The collapse of TerraUSD in 2022 followed this pattern.', ['endogenous collateral', 'dilution', 'first mover advantage']],
      ['What must be examined before relying on the word “decentralised”?', 'Who can change the contracts or stop them, how voting tokens are distributed and how high turnout is, on which blockchain, stablecoin, bridge and price source the protocol depends, and through which companies users gain access. Decentralisation is a matter of degree at every layer; the weakest layer determines the whole.', ['keys', 'votes', 'dependencies']],
    ],
    probs: [
      ['Swap (4 points)', 'Pool of 200 coins and 500,000 stablecoins, fee 0.3%. You buy 8 coins. Payment, average price, slippage including the fee?', [
        ['Constant', T`$$k = 200\cdot 500{,}000 = 100{,}000{,}000$$`],
        ['New reserve', T`$$100{,}000{,}000/192 = 520{,}833\ \Rightarrow\ 20{,}833$$`],
        ['With fee', T`$$20{,}833/0.997 = 20{,}896$$`],
        ['Average price', T`$$20{,}896/8 = 2{,}612\ \Rightarrow\ +4.5\%$$`]]],
      ['Loan (3 points)', '12 coins at 2,500, loan of 14,000, liquidation threshold 80%. Loan to value? Liquidation price? By how much may the price fall?', [
        ['Loan to value', T`$$14{,}000/30{,}000 = 47\%$$`],
        ['Liquidation price', T`$$\frac{14{,}000}{12\cdot 0.8} = 1{,}458$$`],
        ['Fall', T`$$1 - 1{,}458/2{,}500 = 41.7\%$$`]]],
      ['Loop (4 points)', 'Loan to value 70%, five rounds, yield 4%, borrowing rate 2.8%. Leverage and return on own money? At what borrowing rate does the loop no longer pay?', [
        ['Leverage', T`$$\frac{1 - 0.7^6}{0.3} = 2.94$$`],
        ['Return', T`$$2.94\cdot 4\% - 1.94\cdot 2.8\% = 6.3\%$$`],
        ['Limit', 'At 4%: then every additional round brings nothing.']]],
      ['Divergence (3 points)', 'The price of a coin rises 50%. Divergence loss? How large must fees be to compensate?', [
        ['Loss', T`$$\frac{2\sqrt{1.5}}{2.5} - 1 = -2.0\%$$`],
        ['Fees', T`$$\frac{1}{0.9798} - 1 = 2.1\%$$`]]],
      ['Layers (3 points)', 'Four protocols built on one another, each with a 3% probability of failure a year; loss in that case 80%. Probability of a year without incident? Minimum additional yield?', [
        ['Probability', T`$$0.97^4 = 88.5\%$$`],
        ['Expected loss', T`$$11.5\%\cdot 0.8 = 9.2\%$$`],
        ['Interpretation', 'A yield 5 points above the riskless rate is not generous here but too low.']]],
    ],
    vignette: '<p><b>Case.</b> The treasury of the family office <b>Oakrest</b> is offered the “Harbour Vault”: 11% a year on stablecoins. Analyst Benedikt Solano finds the following structure: the deposit is lent through a protocol with overcollateralisation; the receipt token is used in a second protocol as collateral at 75% loan to value, and the process is repeated four times. The basic yield is 5%, the borrowing rate at present 3%. The price of the receipt token comes from a single pool with 2 million on each side.</p><p>The vault’s contracts can be changed at any time by three developers with two signatures. Of the voting tokens 12 wallets hold 61%. The stablecoin used is “stabilised by an algorithm and a partner token”. Its issuer writes: “Backing of 140%, measured by the partner token’s market value.”</p>',
    mcq: [
      ['The leverage of the vault after four repetitions is about:', ['3.1', '4.0', '1.75', '5.0'], 0, '(1 − 0.75⁵) / 0.25 = 3.05.'],
      ['The return at present, before fees, is about:', ['9.1%', '5.0%', '11.0%', '15.3%'], 0, '3.05 · 5% − 2.05 · 3%.'],
      ['The rest up to the advertised 11% most probably comes from:', ['newly issued tokens or additional risk', 'the central bank', 'arbitrage without risk', 'rounding'], 0, 'Repeated lending yields, at 75%, about 5% plus three times the difference of 2%. The remainder is paid with new tokens or for an additional risk that is not named.'],
      ['If the borrowing rate rises to 6%, the return becomes about:', ['3.0%', '9.1%', '−6.0%', '5.0%'], 0, '15.25% − 12.3%.'],
      ['The greatest danger regarding the price source:', ['a flash loan can move the pool with only 2 million on each side', 'the price is updated too often', 'too many sources contradict each other', 'the source is regulated'], 0, 'Whoever borrows a large sum for one transaction can distort the price for a moment and empty the vault.'],
      ['The stablecoin belongs to the type:', ['algorithmic', 'backed by money', 'backed by overcollateralised foreign coins', 'central bank money'], 0, 'It is held up by rules and a partner token, not by money in the bank or independent collateral.'],
      ['The backing of 140% is of little value because:', ['the partner token falls as soon as the stablecoin is in doubt', 'it exceeds 100%', 'it is measured daily', 'stablecoins need no backing'], 0, 'The backing consists of trust in the same system. If one falls, the other one falls with it, as with Terra and Luna in 2022.'],
      ['The developers’ right to make changes means:', ['Oakrest must trust three people', 'the vault is fully decentralised', 'errors are impossible', 'the contracts are immutable'], 0, 'Two signatures are enough to replace the program or withdraw the money. The technology does not remove trust, it moves it.'],
      ['The word “decentralised” on the basis of voting tokens is:', ['doubtful, since 12 wallets have the majority', 'proved by the existence of tokens', 'irrelevant for responsibility', 'confirmed by overcollateralisation'], 0, 'Twelve wallets can decide everything, and some may belong to the same person.'],
      ['Which risk is comparatively small in this structure?', ['classic default of an uncollateralised borrower', 'program error', 'price source', 'stablecoin'], 0, 'Loans are overcollateralised and are liquidated automatically. The dangers lie in code, price feed and stablecoin.'],
      ['The money lent in such a structure serves mainly:', ['leverage of other market participants', 'new factories', 'housing construction', 'state budgets'], 0, 'Borrowers use the money to buy more crypto assets. When prices fall, all want to repay at the same time.'],
      ['Solano’s appropriate recommendation:', ['decline, or a sum whose total loss is bearable', 'invest the entire cash reserve', 'borrow in addition', 'rely on the first audit alone'], 0, 'Several independent weaknesses could each cost everything. Only money whose loss would not hurt belongs here.'],
    ],
    sum: {
      formulas: [['constant product', T`$x\cdot y = k$`, T`price $y/x$`], ['payment for q coins', T`$\left(\dfrac{k}{x-q} - y\right)\dfrac{1}{1-c}$`, ''], ['divergence loss', T`$\dfrac{2\sqrt\rho}{1+\rho} - 1$`, ''], ['health factor', T`$\dfrac{\text{collateral}\cdot\text{threshold}}{\text{loan}}$`, 'below 1: liquidation'], ['loop leverage', T`$\dfrac{1 - \lambda^{n+1}}{1 - \lambda}$`, T`limit $1/(1-\lambda)$`]],
      mistakes: [['Code is law, therefore safe.', 'Errors are executed too.'], ['Overcollateralised = riskless.', 'Price source and sale in a crash.'], ['Token = ownership.', 'Only with a legal link.'], ['Total value locked = money brought in.', 'Loops count it several times.']],
      terms: [['AMM', 'exchange by formula instead of an order book'], ['slippage', 'price deterioration through one’s own order'], ['flash loan', 'loan within one transaction'], ['composability', 'protocols can be combined freely'], ['governance token', 'right to vote on a protocol'], ['health factor', 'distance from liquidation']],
      goals: [['Web 3.0 and tokens', '<a href="#w3-web">Part 1</a>, T5'], ['Exchange by formula', '<a href="#w3-ex">Part 2</a>, T3, P1, P4'], ['Lending and stablecoins', '<a href="#w3-lend">Part 3</a>, T2, T4, P2–P3'], ['Risks and governance', '<a href="#w3-risk">Part 4</a>, T1, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2vc/crypto">Crypto Assets: Investing and Trading</a>. Next: <a href="#/caia2et/tarevisited">Takahashi and Alexander Revisited</a>.',
    },
    defs: { x: ['Reserve of coins', ''], y: ['Reserve of stablecoins', ''], k: ['Constant product', ''], p: ['Price', ''], q: ['Quantity bought', ''], c: ['Fee', ''], rh: ['Price ratio', 'new price divided by old'], l: ['Loan to value per round', ''], n: ['Number of rounds', ''], x1: ['Reserve after the arbitrage', ''] },
    symbols: [['x', 'x'], ['y', 'y'], ['k', 'k'], ['p', 'p'], ['q', 'q'], ['c', 'c'], [T`\rho`, 'rh'], [T`\lambda`, 'l'], ['n', 'n'], ['x_1', 'x1']],
    terms: [['smart contract', 'Program on a blockchain that executes itself.'], ['wallet', 'Program or device that holds the keys to tokens.'], ['stablecoin', 'Token intended to be worth one unit of a currency.'], ['bridge', 'Connection that transfers tokens between blockchains.'], ['staking', 'Locking coins to secure a network, against a reward.'], ['money market funds', 'Funds investing in very short-term safe debt.'], ['emergency keys', 'Access rights with which developers can stop or change a contract.']],
  });
})();
