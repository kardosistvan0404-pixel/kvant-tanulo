/* CAIA Level II · Accessing Alternatives · Tokenisation of Real Assets (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizYield(root) {
    const f = frame(root, 'From rent to token yield', 'Building of 10 million, 100,000 tokens of 100.');
    const y = slider(f.ctr, { label: 'Net income of the building', min: 0.02, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Yearly cost of company and platform', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const o = slider(f.ctr, { label: 'One-off cost of tokenisation', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Holding period (years)', min: 2, max: 15, step: 1, value: 7, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Price of the token', min: 60, max: 120, step: 1, value: 95, format: n0 }, upd);
    function upd() {
      const n = y.value - c.value, e = n - o.value / h.value, W = v => Math.max(0, v) / 0.11 * 100;
      f.plot.innerHTML = bars([['Net income', y.value, MUTED], ['After yearly costs', n, C1], ['After spreading the one-off cost', e, C2], ['Yield at the token price', n * 100 / p.value, C3]].map(([l, v, q]) => ({ label: l, off: 0, w: W(v), color: q, text: h2(v) })));
      f.out.innerHTML = `<span>Costs of the form: <b>${p2(y.value - e)}</b> a year</span><span>Discount to value: <b>${h0(p.value / 100 - 1)}</b></span>`;
      explain(f.calc, [
        ['After all costs:', T`${P(y.value, 2)} - ${P(c.value, 2)} - \frac{${P(o.value, 1)}}{${h.value}} = ${P(e, 2)}`],
        ['Yield at the market price:', T`\frac{${F(100 * n, 2)}}{${p.value}} = ${P(n * 100 / p.value, 2)}`],
        ['Tokenisation pays only if small pieces and tradability are worth more to the buyer than these costs. If the token trades below 100, buyers regain the costs through the price, at the expense of the issuer.', null],
      ]);
    }
    upd();
  }

  function vizDisc(root) {
    const f = frame(root, 'Buying below value', 'Token with a value of 100, yearly payment 4; at the end the building is sold and the discount disappears.');
    const p = slider(f.ctr, { label: 'Purchase price', min: 60, max: 115, step: 1, value: 92, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly change in property value', min: -0.05, max: 0.05, step: 0.005, value: 0, format: h1 }, upd);
    const c = slider(f.ctr, { label: 'Costs and taxes on the final sale', min: 0, max: 0.1, step: 0.01, value: 0, format: p0 }, upd);
    const irr = n => { const v = 100 * (1 + g.value) ** n * (1 - c.value); let a = -0.6, b = 2; for (let i = 0; i < 60; i++) { const r = (a + b) / 2; let s = -p.value; for (let t = 1; t <= n; t++) s += 4 / (1 + r) ** t; s += v / (1 + r) ** n; if (s > 0) a = r; else b = r; } return (a + b) / 2; };
    function upd() {
      const D = Array.from({ length: 10 }, (_, i) => [i + 1, irr(i + 1)]), Y = D.map(d => d[1]);
      draw(f.plot, { height: 190, x: { domain: [1, 10], label: 'Years until sale', format: n0 }, y: { domain: [Math.min(0, ...Y) - 0.01, Math.max(...Y) + 0.01], label: 'Return per year', format: p0 }, series: [{ type: 'hline', value: 4 / p.value, color: MUTED, dash: true }, { type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: [D[4]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Current yield: <b>${p2(4 / p.value)}</b></span><span>Sale after 5 years: <b>${h1(irr(5))}</b></span><span>After 10 years: <b>${h1(irr(10))}</b></span>`;
      explain(f.calc, [
        ['Five years:', T`${p.value} = \sum_{t=1}^{5}\frac{4}{(1 + r)^t} + \frac{${F(100 * (1 + g.value) ** 5 * (1 - c.value), 1)}}{(1 + r)^5}\ \Rightarrow\ r = ${P(irr(5), 2)}`],
        ['A discount is only worth something if there is a date at which the full value is paid. If nobody may force a sale, it can persist forever: exactly as with closed-end funds.', null],
      ]);
    }
    upd();
  }

  function vizTurn(root) {
    const f = frame(root, 'How long does it take to sell?', 'Token volume estimated from the turnover of all units.');
    const v = slider(f.ctr, { label: 'Value of the building (thousand)', min: 100, max: 20000, step: 100, value: 1000, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Turnover per year (1 = each unit once)', min: 0.1, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'Position to be sold (thousand)', min: 1, max: 500, step: 1, value: 50, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Own share of daily volume', min: 0.05, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const d = v.value * t.value / 365, n = q.value / (d * s.value), R = [['This token', t.value, n], ['Listed REIT, same size (turnover 2)', 2, q.value / (v.value * 2 / 365 * s.value)], ['Large REIT of 5 billion (turnover 2)', 2, q.value / (5e6 * 2 / 365 * s.value)]];
      f.plot.innerHTML = table(['', 'Turnover', 'Days until sold'], R.map(r => [r[0], n1(r[1]), r[2] < 0.1 ? 'minutes' : n0(Math.max(1, r[2]))]), [0]);
      f.out.innerHTML = `<span>Volume per day: <b>${n2(d)}</b> thousand</span><span>Duration: <b>${n0(Math.ceil(n))}</b> days</span>${q.value > v.value ? '<span>Position larger than the building!</span>' : ''}`;
      explain(f.calc, [
        ['Volume per day:', T`\frac{${F(v.value, 0)}\cdot ${F(t.value, 1)}}{365} = ${F(d, 2)}\ \text{thousand}`],
        ['Duration:', T`\frac{${q.value}}{${F(d, 2)}\cdot ${F(s.value, 2)}} = ${F(n, 0)}\ \text{days}`],
        ['For tokenised rental houses in US cities researchers found that the owner changes roughly once a year. Trading 24 hours a day is of no use if nobody is on the other side.', null],
      ]);
    }
    upd();
  }

  function vizSmall(root) {
    const f = frame(root, 'The real benefit: small pieces', 'An amount is spread over several buildings. Each has a specific risk of 14% and shares a market risk of 8%.');
    const w = slider(f.ctr, { label: 'Amount to invest (thousand)', min: 1, max: 1000, step: 1, value: 20, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Smallest piece (thousand)', min: 0.05, max: 100, step: 0.05, value: 0.1, format: n2 }, upd);
    const x = slider(f.ctr, { label: 'Buildings offered', min: 1, max: 100, step: 1, value: 40, format: n0 }, upd);
    function upd() {
      const n = Math.min(x.value, Math.floor(w.value / m.value)), V = k => Math.sqrt(0.08 ** 2 + 0.14 ** 2 / k), X = linspace(1, 100, 99);
      draw(f.plot, { height: 190, x: { domain: [1, 100], label: 'Number of buildings', format: n0 }, y: { domain: [0, 0.18], label: 'Volatility', format: p0 }, series: [{ type: 'hline', value: 0.08, color: MUTED, dash: true }, { type: 'line', data: X.map(k => [k, V(k)]), color: C1, width: 3 }, ...(n ? [{ type: 'points', data: [[n, V(n)]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = n ? `<span>Buildings possible: <b>${n}</b></span><span>Volatility: <b>${p1(V(n))}</b></span><span>With one: ${p1(V(1))}</span>` : '<span>The amount is not sufficient for a single piece</span>';
      explain(f.calc, [
        n ? ['Volatility:', T`\sqrt{8\%^2 + \frac{14\%^2}{${n}}} = ${P(V(n), 1)}`] : ['Minimum investment not reached.', null],
        ['Set the smallest piece to 100 thousand: a private saver owns no building or a single one. With tokens, 40 are possible. But one REIT share does the same: it already contains hundreds of buildings. The token’s real advantage is the choice: this street, that city.', null],
      ]);
    }
    upd();
  }

  function vizSettle(root) {
    const f = frame(root, 'Atomic settlement: safety costs cash', 'A trader buys and sells during the day. With settlement after two days only the difference is paid, with atomic settlement each trade at once.');
    const b = slider(f.ctr, { label: 'Purchases per day (million)', min: 10, max: 500, step: 10, value: 200, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Sales per day (million)', min: 10, max: 500, step: 10, value: 190, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Interest', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Daily probability of counterparty default', min: 0, max: 0.001, step: 0.00001, value: 0.00001, format: v => (v * 1e4).toFixed(1) + ' bp' }, upd);
    function upd() {
      const net = Math.abs(b.value - s.value), pk = b.value * 0.5, c1 = net * 2 * i.value / 365 * 1e6, r1 = 2 * (b.value + s.value) * p.value * 0.03 * 1e6, c2 = pk * i.value / 365 * 1e6;
      f.plot.innerHTML = table(['', 'After two days, netted', 'Atomic'], [['Cash needed (million)', n0(net), n0(pk)], ['Financing cost per day', n0(c1), n0(c2)], ['Expected loss from defaults per day', n0(r1), '0'], ['Total', n0(c1 + r1), n0(c2)]], [3]);
      f.out.innerHTML = `<span>Cheaper today: <b>${c1 + r1 < c2 ? 'netting' : 'atomic settlement'}</b></span>`;
      explain(f.calc, [
        ['Atomic (assumption: half of the purchases must be prefunded):', T`${F(pk, 0)}\ \text{million}\cdot\frac{${P(i.value, 1)}}{365} = ${F(c2, 0)}`],
        ['Two days of open trades, 3% price move at default:', T`2\cdot ${b.value + s.value}\ \text{million}\cdot ${F(p.value * 100, 3)}\%\cdot 3\% = ${F(r1, 0)}`],
        ['Atomic settlement (delivery and payment in one step, or not at all) removes the counterparty risk, but also netting. Where counterparties are sound, professionals often do not want it. It is useful where trust is lacking, or if the token must immediately serve as collateral.', null],
      ]);
    }
    upd();
  }

  function vizAmm(root) {
    const f = frame(root, 'Automated market maker', 'Pool with 1,000 house tokens and 100,000 stablecoins: the product of the two quantities stays constant.');
    const q = slider(f.ctr, { label: 'Tokens bought (negative: sold)', min: -500, max: 500, step: 10, value: 50, format: s0 }, upd);
    const k = slider(f.ctr, { label: 'Size of the pool (multiple)', min: 0.2, max: 10, step: 0.2, value: 1, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Later price of the token (multiple of today’s)', min: 0.2, max: 4, step: 0.1, value: 2, format: n1 }, upd);
    function upd() {
      const X = 1000 * k.value, Y = 1e5 * k.value, qq = Math.min(q.value, 0.9 * X), nx = X - qq, ny = X * Y / nx, pay = ny - Y, avg = qq ? pay / qq : 100, il = 2 * Math.sqrt(m.value) / (1 + m.value) - 1, D = linspace(-0.5 * X, 0.6 * X, 60);
      draw(f.plot, { height: 190, x: { domain: [-0.5 * X, 0.6 * X], label: 'Tokens bought', format: n0 }, y: { domain: [0, 620], label: 'New price', format: n0 }, series: [{ type: 'hline', value: 100, color: MUTED, dash: true }, { type: 'line', data: D.map(z => [z, Math.min(620, X * Y / (X - z) ** 2)]), color: C1, width: 3 }, ...(qq >= -0.5 * X && qq <= 0.6 * X ? [{ type: 'points', data: [[qq, Math.min(620, ny / nx)]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Average price: <b>${n2(avg)}</b></span><span>Slippage: <b>${p1(Math.abs(avg / 100 - 1))}</b></span><span>New price: <b>${n1(ny / nx)}</b></span><span>Liquidity providers against holding, at ${n1(m.value)}×: <b>${h1(il)}</b></span>`;
      explain(f.calc, [
        ['Constant product:', T`(${F(X, 0)} - ${pr(qq, 0)})\cdot y = ${F(X, 0)}\cdot ${F(Y, 0)}\ \Rightarrow\ y = ${F(ny, 0)}`],
        ['Loss of the liquidity provider compared with holding:', T`\frac{2\sqrt{${F(m.value, 1)}}}{1 + ${F(m.value, 1)}} - 1 = ${P(il, 1)}`],
        ['A small pool means that a modest order moves the price of a house by several percent, although nothing has happened to the house. The provider loses in every direction and demands fees for it.', null],
      ]);
    }
    upd();
  }

  const vizChain = root => caseLab(root, 'On the chain or outside?', 'Where does the decisive event take place?', [
    ['The tenant stops paying.', 1, '', 'The contract cannot collect rent.'],
    ['A transfer to an address not on the approved list is rejected.', 0, '', 'Rule in the smart contract.'],
    ['The land register names the company as owner.', 1, '', 'Public register, not the ledger.'],
    ['The payment is distributed to 254 holders within seconds.', 0, '', ''],
    ['The appraiser writes the new value into the system.', 2, '', 'Data come from outside: oracle.'],
    ['A court seizes the building of the insolvent company.', 1, '', 'Law beats code.'],
    ['The insurance reports fire damage, whereupon the contract suspends the payout.', 2, '', 'Event outside, reaction inside.'],
  ], ['On-chain', 'Off-chain', 'At the interface (oracle)']);

  const vizRisk = root => caseLab(root, 'Which obstacle?', 'Assign the problem.', [
    ['In insolvency the court recognises only the register of shareholders of the company.', 0, '', 'Token and right diverge.'],
    ['An error in the code allows tokens to be issued twice.', 1, '', 'Audit, limits, possibility to pause.'],
    ['The investor has lost the private key.', 2, '', 'Custodian or replacement procedure.'],
    ['The platform uses a ledger with which no other market is connected.', 3, '', 'Standards are missing.'],
    ['There are 12 sellers and no buyer.', 4, '', 'Form does not create demand.'],
    ['Sales in another state require another approval.', 0, '', 'Securities law depends on the country.'],
  ], ['Law and supervision', 'Smart contract', 'Custody of keys', 'Interoperability', 'Market depth']);

  KT.chapter({
    id: 'caia2ac/token', level: 'C2',
    kicker: 'CAIA Level II · Accessing Alternatives · New chapter',
    title: 'Tokenisation of Real Assets',
    lead: 'A house divided into ten thousand pieces, traded day and night, rent paid by the second. Technically this works. This chapter examines what a token really represents, which of the promises come true, and why a building does not become liquid just because its ownership is digital.',
    tex: T`\htmlClass{c-prem}{P_{\text{token}}} = \htmlClass{c-beta}{NAV}\cdot(1 - \text{discount})`,
    legend: [['c-prem', 'what the market pays'], ['c-beta', 'value of the building per token']],
    story: [
      ['tk-str', '<path d="M14 54 V24 L34 12 L54 24 V54 Z" fill="currentColor"/><path d="M60 34 H74" stroke="currentColor" stroke-width="3"/><circle cx="88" cy="20" r="7" fill="var(--hero-accent)"/><circle cx="104" cy="34" r="7" fill="var(--hero-accent)"/><circle cx="88" cy="48" r="7" fill="var(--hero-accent)"/>', 'Structure', 'What does the token represent?'],
      ['tk-ben', '<rect x="16" y="10" width="40" height="44" fill="currentColor"/><path d="M66 12 H76 V22 H66 Z M80 12 H90 V22 H80 Z M94 12 H104 V22 H94 Z M66 27 H76 V37 H66 Z M80 27 H90 V37 H80 Z M94 27 H104 V37 H94 Z M66 42 H76 V52 H66 Z M80 42 H90 V52 H80 Z" fill="var(--hero-accent)"/>', 'Benefits', 'Pieces, speed, rules'],
      ['tk-obs', '<path d="M10 32 H48" stroke="currentColor" stroke-width="4"/><rect x="52" y="8" width="14" height="48" fill="var(--hero-accent)"/><path d="M72 32 H110" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/>', 'Obstacles', 'Law, code, demand'],
      ['tk-val', '<path d="M10 22 H110" stroke="currentColor" stroke-width="4"/><path d="M10 44 C40 48 70 40 110 24" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M24 26 V42" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/>', 'Valuation', 'Price below value'],
    ],
    secs: [
      ['tk-theory', 'Theory', 'Theory: digital title, analogue house', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Token</b><p>Unit on a distributed ledger with a right attached.</p></div>
<div><b>Distributed ledger</b><p>Register kept jointly by many computers.</p></div>
<div><b>Smart contract</b><p>Program on the ledger that executes itself when conditions are met.</p></div>
<div><b>Special purpose vehicle</b><p>Company whose only purpose is to own the building.</p></div>
<div><b>Approved list</b><p>Addresses which may hold the token.</p></div>
<div><b>Oracle</b><p>Service bringing outside data onto the ledger.</p></div>
<div><b>Atomic settlement</b><p>Delivery and payment happen together or not at all.</p></div>
<div><b>Stablecoin</b><p>Token tied to a currency.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Dividing up buildings is old: in the 19th century business trusts in Massachusetts already pooled the money of many savers for office blocks, and REITs have done so on the exchange since the 1960s. The digital variant made headlines in 2018, when 18 million dollars’ worth of interests in the St. Regis hotel in Aspen, Colorado, were sold as “Aspen Coin”, reportedly after the owner had considered a conventional listing. In 2020 a Swiss company bought an office building in Zurich’s main shopping street, paying partly in tokens. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three causes of illiquidity, one of them cured</h3>
<table class="t"><tr><th>Why is property illiquid?</th><th>Does the token help?</th></tr>
<tr><td>Pieces are large</td><td>yes</td></tr>
<tr><td>Transfer is slow and expensive</td><td>partly: the interest moves fast, sale of the building does not</td></tr>
<tr><td>Quality is hard to judge</td><td>no: buyers still fear knowing less than the seller</td></tr></table>
<p>The third cause is decisive for the bid–ask spread. A market maker who does not know the building protects himself by a wide spread; with a diversified portfolio of buildings the fear is smaller.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Token and right coincide.</b> If the court follows a paper register, the token is merely a promise.</p>
<p><b>2. The appraised value is right.</b> Appraisals lag; the discount of a token is also a criticism of them.</p>
<p><b>3. There are buyers.</b> Continuous trading requires continuous interest.</p>
<p><b>4. Code and operator are reliable.</b> The ledger faithfully preserves wrong entries, too.</p>
</div>`],
      ['tk-str', 'Structure', 'Structure: who owns what?', T`
<deal spv>
<p><b>The token is usually not the building</b>, but a share or a claim on a company owning it. Dividing direct ownership would require an entry in the land register for each transfer. So legally the token is nearly always a <b>security</b>.</p>
<table class="t"><tr><th>Form</th><th>Right of the holder</th><th>Similar to</th></tr>
<tr><td>Equity token</td><td>profit and final proceeds, possibly votes</td><td>share, REIT</td></tr>
<tr><td>Debt token</td><td>interest and repayment, secured by the property</td><td>mortgage bond</td></tr>
<tr><td>Fund token</td><td>unit of a fund with several buildings</td><td>open-end fund</td></tr>
<tr><td>Usage token</td><td>use, e.g. nights in a holiday home</td><td>timeshare</td></tr></table>
<h4>Nine steps of an issue</h4>
<ol>
<li>Select the building and have it valued.</li>
<li>Set up the company and transfer the building (transfer tax!).</li>
<li>Legal classification of the token.</li>
<li>Prospectus or exemption; choose a distributor.</li>
<li>Write the smart contract and have it audited independently.</li>
<li>Identify customers; approved list.</li>
<li>Issue against payment.</li>
<li>Collect rent off-chain, distribute it on-chain.</li>
<li>Exit: sell the building, redeem and destroy tokens.</li></ol>
<viz chain>
<p>Foundations of ledgers and token types: <a href="#/caia1da/ledger">Distributed Ledger Technology</a>.</p>`],
      ['tk-ben', 'Benefits', 'Benefits: which promises come true?', T`
<viz small>
<table class="t"><tr><th>Promise</th><th>Reality</th></tr>
<tr><td>Lower minimum investment</td><td>true</td></tr>
<tr><td>Faster settlement</td><td>partly; many participants still use conventional systems</td></tr>
<tr><td>Liquidity</td><td>does not follow from the form</td></tr>
<tr><td>Lower costs</td><td>company, compliance and taxes remain; distribution and administration of many small holders become cheaper</td></tr>
<tr><td>Transparency</td><td>of token movements yes, of the building no</td></tr>
<tr><td>Programmability</td><td>real advantage: automatic payouts, transfer rules, use as collateral</td></tr>
<tr><td>Global access</td><td>technically yes, legally country by country</td></tr></table>
<viz settle>
<h4>Compared with a REIT</h4>
<table class="t"><tr><th></th><th>REIT</th><th>Tokenised building</th></tr>
<tr><td>Diversification</td><td>built in</td><td>do it yourself</td></tr>
<tr><td>Choice of single building</td><td>no</td><td>yes</td></tr>
<tr><td>Turnover</td><td>high</td><td>low</td></tr>
<tr><td>Legal protection</td><td>tested for decades</td><td>depends on structure and country</td></tr>
<tr><td>Payout</td><td>quarterly</td><td>up to daily, automatic</td></tr>
<tr><td>Tax privilege</td><td>yes</td><td>only if the vehicle fulfils the conditions</td></tr></table>`],
      ['tk-obs', 'Obstacles', 'Obstacles and real cases', T`
<h4>What have the first cases shown?</h4>
<table class="t"><tr><th>Case</th><th>Lesson</th></tr>
<tr><td>Hotel in Aspen (2018, about 18 million dollars)</td><td>Issue succeeded; little trading, a single asset</td></tr>
<tr><td>Rental houses in Detroit and other US cities (study of 58 houses)</td><td>On average some 250 owners each, small amounts; owners change about once a year, more often on decentralised exchanges; token prices follow the local house price index. In addition: maintenance and administration of cheap houses proved the real problem</td></tr>
<tr><td>Office building in Zurich (2020, over 100 million)</td><td>Token as part of the purchase price: possible, but remained an exception</td></tr></table>
<viz turn>
<viz amm>
<viz risk>
<p>The International Organization of Securities Commissions concluded in November 2025: gains in efficiency are uneven so far, and most risks are old acquaintances in a new form: legal uncertainty, operations, dependence on service providers. New is the link to the crypto market, whose shocks may reach tokenised assets.</p>`],
      ['tk-val', 'Valuation', 'Valuation: what is a token worth?', T`
<div class="fcard"><span class="flabel">Value and price</span>$$NAV = \frac{V_{\text{building}} - \text{debt} - \text{costs}}{\text{number of tokens}},\qquad \text{discount} = 1 - \frac{P_{\text{token}}}{NAV}$$</div>
<viz yield>
<viz disc>
<p><b>What influences the discount?</b></p>
<ul>
<li><b>Expected yearly costs</b> not contained in the appraisal: 1% a year for ever at a yield of 5% is worth a fifth of the value.</li>
<li><b>Illiquidity:</b> wide spreads, small volume.</li>
<li><b>Stale appraisals.</b></li>
<li><b>Exit rule:</b> a fixed date of sale draws the price to the value, a vote with high hurdles hardly does.</li>
<li><b>Legal and technical risk.</b></li></ul>
<p>So a “liquid” token gives back the illiquidity in the form of a discount: it does not abolish it, it shows it. The same phenomenon with listed vehicles: <a href="#/caia2ac/recom">Access to Real Estate and Commodities</a>. Technology and automated finance as a whole: <a href="#/caia2et/web3">Web3, Tokenisation and DeFi</a>.</p>`],
      ['tk-prac', 'In practice', 'How is it done in practice? An investor examines a tokenised logistics fund', T`
<ol class="steps">
<li><b>Offer</b><span class="who">platform</span><p>Fund with 14 warehouses, 180 million, tokens from 1,000; “liquid from the first day”.</p></li>
<li><b>Law</b><span class="who">lawyer</span><p>The token is a registered fund unit under Luxembourg law; the ledger is the register. Good.</p></li>
<li><b>Insolvency</b><p>Buildings in separate companies, custodian bank for the units. The platform’s bankruptcy does not affect ownership.</p></li>
<li><b>Technology</b><span class="who">external auditor</span><p>Contract audited twice; the operator can freeze and replace tokens. For an institution an advantage.</p></li>
<li><b>Liquidity</b><p>Actual volume of the last 90 days: 0.9 million, of which 60% bought by the platform itself.</p></li>
<li><b>Costs</b><p>1.15% a year, against 0.95% in the conventional class of the same manager.</p></li>
<li><b>Decision</b><span class="who">investor</span><p>5 million in the conventional class; 50,000 in tokens to gain experience with custody.</p></li>
<li><b>Follow-up</b><p>Review when tokens are accepted as collateral by at least two banks: only then would the form be worth 0.2 points.</p></li>
</ol>`],
    ],
    deals: {
      spv: { w: 740, h: 270, aria: 'Structure of a tokenised building', nodes: { B: { x: 95, y: 65, label: 'Building', sub: 'land register', kind: 'mkt', w: 130 }, S: { x: 370, y: 65, label: 'Company (SPV)', sub: 'owner', kind: 'me', w: 150 }, I: { x: 645, y: 65, label: 'Investors', sub: 'approved list', kind: 'mkt', w: 130 }, P: { x: 370, y: 205, label: 'Platform', sub: 'smart contract', kind: 'bank', w: 150 } }, edges: [{ from: 'B', to: 'S', label: 'rent', sub: 'off-chain', color: 'c3' }, { from: 'I', to: 'S', label: 'purchase price', color: 'c1' }, { from: 'S', to: 'P', label: 'share, income', color: 'c2' }, { from: 'P', to: 'I', label: 'tokens, payouts', color: 'c4', dash: true }], caption: 'Left of the company bricks and law, below and right of it code. The connection between the two is the legal agreement, not the technology.' },
    },
    viz: { chain: vizChain, small: vizSmall, settle: vizSettle, turn: vizTurn, amm: vizAmm, risk: vizRisk, yield: vizYield, disc: vizDisc },
    qa: [
      ['“Tokenisation makes property liquid.” Assess this statement.', 'Partly right. Small pieces and faster transfer reduce entry and settlement costs. But liquidity depends on buyers, information and market makers. Tokenised houses examined changed hands about once a year, far less than a listed REIT. The information problem remains. The form has changed, the asset has not.', ['size and speed', 'demand, information', 'evidence']],
      ['What does the holder of a property token usually own, and why is it structured that way?', 'A share in, or claim on, a company or fund owning the building. Direct ownership can hardly be divided and transferred, since each change would need an entry in the land register. The structure also separates the building from the platform’s insolvency. The token therefore is generally a security subject to supervision.', ['share of a vehicle', 'land register', 'security']],
      ['Which questions would you ask before purchasing a tokenised property?', 'What right does the token convey, and under which law? Is the building separated in insolvency? Who values it, and how often? Who manages keys and the approved list? What happens if the platform closes? What was the actual trading volume? What are total yearly costs? Is there an exit date?', ['law', 'operations', 'volume, costs, exit']],
      ['Compare tokenised buildings with REITs.', 'REITs offer diversification, high turnover, tested law and tax privileges. Tokens offer choice of individual buildings, very small pieces, automatic payouts and possible use as collateral, but low turnover, concentration in one asset and legal and technical risks. For pure property exposure the REIT is usually superior; the token is of interest where programmability or targeted choice counts.', ['REIT advantages', 'token advantages', 'judgement']],
      ['What is atomic settlement? Why is it not always welcome?', 'Delivery and payment take place in one indivisible step, so neither side can default after the other has paid. But each trade must be fully funded in advance; netting purchases against sales is no longer possible, which ties up capital. With sound counterparties this cost may exceed the reduction in risk.', ['delivery against payment', 'no counterparty risk', 'loss of netting']],
    ],
    probs: [
      ['Is it worth dividing up? (4 points)', 'Building of 10 million, net income 5%. One-off cost of tokenisation 3%, additional yearly cost 1%, holding period 7 years. Yield after costs? How much must tradability be worth to investors?', [
        ['One-off cost per year', T`$$3\%/7 = 0.43\%$$`],
        ['Yield', T`$$5\% - 1\% - 0.43\% = 3.57\%$$`],
        ['Needed benefit', T`$$1.43\%\ \text{a year}$$`]]],
      ['Discount (4 points)', 'NAV 100, yearly payment 4, price 92; the building is sold at NAV after five years. Current yield? Total return (trial: 5.5%, 6%)?', [
        ['Current yield', T`$$4/92 = 4.35\%$$`],
        ['At 5.5%', T`$$4\cdot 4.2703 + 100\cdot 0.7651 = 93.6$$`],
        ['At 6%', T`$$4\cdot 4.2124 + 100\cdot 0.7473 = 91.6$$`],
        ['Return', T`$$r\approx 5.9\%$$`]]],
      ['Volume (3 points)', 'House worth 1 million, turnover once a year. Daily volume? How many days’ entire volume corresponds to a position of 50,000? How long at a 20% share of volume?', [
        ['Volume', T`$$1{,}000{,}000/365 = 2{,}740$$`],
        ['Entire volume', T`$$50{,}000/2{,}740 = 18\ \text{days}$$`],
        ['At 20%', T`$$91\ \text{days}$$`]]],
      ['Automated market maker (4 points)', 'Pool: 1,000 tokens and 100,000 stablecoins. Someone buys 50 tokens. Payment, average price, slippage, new price?', [
        ['After the purchase', T`$$y = \frac{10^8}{950} = 105{,}263$$`],
        ['Payment', T`$$5{,}263;\quad 105.26\ \text{per token}$$`],
        ['Slippage', T`$$5.3\%$$`],
        ['New price', T`$$105{,}263/950 = 110.8$$`]]],
      ['Costs in the price (3 points)', 'A building yields 5%; the token bears additional costs of 1% a year for ever. What price, relative to the value of the building, gives investors 5% (no growth)? And with costs of 0.4%?', [
        ['1%', T`$$\frac{5 - 1}{0.05} = 80$$`],
        ['0.4%', T`$$\frac{5 - 0.4}{0.05} = 92$$`],
        ['Interpretation', 'Small yearly costs capitalise to large discounts.']]],
    ],
    vignette: '<p><b>Case.</b> Beatriz Lindgren of the family office Norrvik examines the token HARBOR. A company owns a warehouse worth 24 million with a loan of 4 million; 200,000 tokens exist. Yearly net income after interest is 1.1 million, of which 0.1 million goes to the platform. The token trades at 90 on a platform; volume in the last year: 6 million in total. The issuer’s brochure says: “By tokenisation the warehouse has become as liquid as a share.”</p><p>The token is a share of the company; however, the contract states that the paper register of the company takes precedence over the ledger. A sale of the warehouse requires 90% of votes. Norrvik wants to invest 1.8 million. On a decentralised exchange there is also a pool with 2,000 tokens and 180,000 stablecoins.</p>',
    mcq: [
      ['NAV per token:', ['100', '120', '90', '20'], 0, '(24 − 4) million / 200,000.'],
      ['Discount:', ['10%', '25%', '0%', '11%'], 0, '1 − 90/100.'],
      ['Current yield at the market price:', ['5.6%', '5.0%', '6.1%', '4.2%'], 0, '1.0 million / 200,000 = 5; 5/90.'],
      ['Norrvik’s position corresponds to which part of the yearly volume?', ['30%', '3%', '10%', '100%'], 0, '1.8 of 6 million.'],
      ['The statement in the brochure:', ['confuses transferability with liquidity', 'is right because of the ledger', 'is right as tokens are small', 'concerns only the loan'], 0, 'That a token can be transferred at any time does not mean that somebody wants to buy it at a fair price. Yearly turnover is only a third of the value.'],
      ['The clause on the paper register means that:', ['the token does not safely prove ownership', 'transfers are faster', 'the token is not a security', 'the building is insured'], 0, 'If the ledger and the paper register differ, paper wins. Whoever only holds the token may be left empty-handed.'],
      ['The 90% requirement has the effect that the discount:', ['may persist for a long time', 'vanishes within a year', 'becomes a premium', 'equals the costs'], 0, 'Nobody can enforce the full value of 24 million, since a few holders are enough to block a sale. There is no arbitrage.'],
      ['Someone buys 200 tokens from the pool. Average price:', ['100', '90', '111', '99'], 0, '2,000 · 180,000 / 1,800 = 200,000; 20,000 / 200.'],
      ['Which benefit of the token is most real for a small investor?', ['small minimum amount', 'elimination of property risk', 'guaranteed liquidity', 'exemption from tax'], 0, 'With small amounts one can take part in a warehouse. Risk, tax and saleability hardly change.'],
      ['Rent collection for HARBOR takes place:', ['off-chain', 'by the smart contract itself', 'through the oracle alone', 'on the decentralised exchange'], 0, 'Tenants pay by bank transfer to a company, and someone must confirm this to the ledger.'],
      ['Atomic settlement of the purchase would eliminate:', ['counterparty risk in settlement', 'valuation risk', 'the discount', 'the vacancy risk'], 0, 'Token and payment change hands simultaneously or not at all. Whether the price is appropriate remains open.'],
      ['Compared with a REIT, HARBOR lacks above all:', ['diversification and turnover', 'a building', 'income', 'a legal vehicle'], 0, 'A REIT owns many buildings and is traded heavily every day. HARBOR consists of a single warehouse.'],
    ],
    sum: {
      formulas: [['NAV per token', '(building − debt − costs) / number', ''], ['discount', T`$1 - P_{\text{token}}/NAV$`, ''], ['daily volume', 'value · turnover / 365', ''], ['constant product', T`$x\cdot y = k$`, ''], ['loss against holding', T`$\dfrac{2\sqrt m}{1 + m} - 1$`, 'm: price multiple']],
      mistakes: [['Token = building.', 'Usually a share in a company.'], ['Divisible = liquid.', 'Buyers are needed.'], ['Transparent ledger = transparent house.', 'Only the movements.'], ['Discount = bargain.', 'Without an exit date it may remain.']],
      terms: [['fractional ownership', 'ownership in small parts'], ['whitelist', 'approved list of addresses'], ['slippage', 'difference between expected and achieved price'], ['decentralised exchange', 'trading by smart contracts without an operator as intermediary'], ['burning', 'destroying tokens on redemption'], ['interoperability', 'systems can work together']],
      goals: [['Structure', '<a href="#tk-str">Part 1</a>, T2'], ['Benefits', '<a href="#tk-ben">Part 2</a>, T1, T4–T5'], ['Obstacles', '<a href="#tk-obs">Part 3</a>, T3, P3–P4'], ['Valuation', '<a href="#tk-val">Part 4</a>, P1–P2, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2ac/listed">Private versus Listed Assets</a>. Next subject: <a href="#/caia2dd/active">Active Management and New Investments</a>.',
    },
    defs: { P: ['Price of the token', ''], N: ['Net asset value per token', ''], V: ['Value of the building', ''], r: ['Return per year', ''], x: ['Quantity of tokens in the pool', ''], y: ['Quantity of stablecoins in the pool', ''], k: ['Constant product', ''], m: ['Later price as a multiple of the initial one', ''] },
    symbols: [[T`P_{\text{token}}`, 'P'], ['NAV', 'N'], [T`V_{\text{building}}`, 'V'], ['r', 'r'], ['x', 'x'], ['y', 'y'], ['k', 'k'], ['m', 'm']],
    terms: [['land register', 'Public register of ownership of property.'], ['market maker', 'Trader who continuously quotes buying and selling prices.'], ['netting', 'Offsetting mutual claims.'], ['prospectus', 'Legally required description of a security offered.'], ['private key', 'Secret number with which tokens are moved.'], ['custodian', 'Institution safekeeping assets for others.'], ['collateral', 'Asset pledged as security.']],
  });
})();
