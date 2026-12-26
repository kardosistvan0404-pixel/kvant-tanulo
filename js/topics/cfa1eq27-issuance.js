/* CFA Level I 2027 · Equities · Module 3: Equity Issuance and Trading
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizCurse(root) {
    const f = frame(root, 'The winner’s curse at an IPO', 'Good companies rise by 30% on the first day, bad ones fall by 10%. The professionals know which is which, and only subscribe for the good ones. The small investor subscribes for all.');
    const g = slider(f.ctr, { label: 'Share of good IPOs', min: 0.1, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Demand of professionals for a good one (small investors: 1)', min: 0, max: 19, step: 1, value: 4, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Discount given on every issue', min: 0, max: 0.2, step: 0.01, value: 0, format: p0 }, upd);
    function upd() {
      const up = (x, k) => (1 + x) / (1 - k) - 1, al = q => 1 / (1 + q), E = (q, k) => { const a = g.value * al(q), b = 1 - g.value; return (a * up(0.3, k) + b * up(-0.1, k)) / (a + b); }, avg = g.value * up(0.3, c.value) + (1 - g.value) * up(-0.1, c.value), e = E(d.value, c.value);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 19], label: 'Demand of professionals for a good issue', format: n0, ticks: [0, 5, 10, 15] }, y: { domain: [-0.15, 0.5], label: 'Return on the first day', format: p0 }, legend: [{ label: 'average of all IPOs', color: C3 }, { label: 'what the small investor really gets', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: avg, color: C3 }, { type: 'line', data: linspace(0, 19, 80).map(q => [q, E(q, c.value)]), color: C2, width: 3 }, { type: 'points', data: [[d.value, e]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Average first-day return: <b>${p1(avg)}</b></span><span>Return of the small investor: <b>${p1(e)}</b></span><span>${e < 0 ? 'Not worth subscribing' : 'Worth subscribing'}</span>`;
      const a = al(d.value);
      explain(f.calc, [
        ['How much of the good shares does the small investor receive?', T`\frac{1}{1 + ${d.value}} = ${P(a, 0)}\ \text{of the amount ordered; of the bad ones all of it}`],
        ['First-day returns after the discount:', T`${PP(up(0.3, c.value), 1)}\ \text{and}\ ${PP(up(-0.1, c.value), 1)}`],
        ['Weighted by the amounts really received:', T`\frac{${F(g.value, 2)}\cdot ${F(a, 2)}\cdot ${PP(up(0.3, c.value), 1)} + ${F(1 - g.value, 2)}\cdot ${PP(up(-0.1, c.value), 1)}}{${F(g.value, 2)}\cdot ${F(a, 2)} + ${F(1 - g.value, 2)}} = ${P(e, 1)}`],
        ['If the issue wants small investors to come as well, everybody must be given a discount. This is one of the reasons why IPOs are cheap on average.', null],
      ]);
    }
    upd();
  }

  function vizRights(root) {
    const f = frame(root, 'Rights issue: three neighbours', 'The share costs 40. Everybody has 12 old shares, and gets a right to buy new ones at a discount. Anna exercises the rights, Ben sells them, Chris forgets about the letter.');
    const x = slider(f.ctr, { label: 'Subscription price', min: 10, max: 40, step: 1, value: 30, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Old shares needed for a new one', min: 1, max: 6, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const k = r.value, t = (k * 40 + x.value) / (k + 1), m = 12 / k, v = t - x.value, w = 480;
      const A = (12 + m) * t - m * x.value, B = 12 * t + m * v, C = 12 * t;
      f.plot.innerHTML = table(['', 'Shares', 'Value of shares', 'Cash', 'Total', 'Change'], [['Anna: exercises', n2(12 + m), n1((12 + m) * t), '−' + n1(m * x.value), n1(A), n1(A - w)], ['Ben: sells the rights', '12', n1(12 * t), '+' + n1(m * v), n1(B), n1(B - w)], ['Chris: does nothing', '12', n1(C), '0.0', n1(C), (C - w < -1e-9 ? '−' : '') + n1(Math.abs(C - w))]].map(z => { z[5] = z[5].replace('−0.0', '0.0'); return z; }), C < w - 1e-9 ? [2] : []) + bars([{ label: 'Old price', w: 100 * 40 / 45, color: MUTED, text: '40.00' }, { label: 'Price after the issue', w: 100 * t / 45, color: C1, text: n2(t) }, { label: 'Subscription price', w: 100 * x.value / 45, color: C4, text: n2(x.value) }]);
      f.out.innerHTML = `<span>Theoretical price after the issue: <b>${n2(t)}</b></span><span>Value of the rights for one new share: <b>${n2(v)}</b>, per old share <b>${n2(40 - t)}</b></span>`;
      explain(f.calc, [
        [`Of ${k} old and one new share the average value will be:`, T`\frac{${k}\cdot 40 + ${x.value}}{${k + 1}} = ${F(t)}`],
        ['The rights for one new share allow us to buy something worth this much at the subscription price:', T`${F(t)} - ${x.value} = ${F(v)}`],
        ['Loss of the one who forgets it:', T`12\cdot(40 - ${F(t)}) = ${F(12 * (40 - t))}`],
        ['The discount is not a gift, only a division: the price of the shares falls by exactly as much as the right is worth.', null],
      ]);
    }
    upd();
  }

  function vizTable(root) {
    const f = frame(root, 'Money left on the table', 'A company sells 10 million new shares at its stock exchange debut. The price at the end of the first day shows what they could have been sold for.');
    const p = slider(f.ctr, { label: 'Offer price', min: 10, max: 30, step: 0.5, value: 20, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'Closing price of the first day', min: 10, max: 40, step: 0.5, value: 26, format: n1 }, upd);
    const o = slider(f.ctr, { label: 'Shares kept by the old owners, million', min: 0, max: 90, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const L = 10 * (q.value - p.value), fee = 0.07 * 10 * p.value, M = 10 * Math.max(p.value, q.value) * 1.05;
      const own = o.value * q.value, fair = (o.value * q.value + 10 * q.value - 10 * p.value) / 1;
      f.plot.innerHTML = bars([{ label: 'Received by the company', w: 100 * (10 * p.value - fee) / M, color: C1, text: n1(10 * p.value - fee) }, { label: 'Fee of the banks, 7%', off: 100 * (10 * p.value - fee) / M, w: 100 * fee / M, color: C4, text: n1(fee) }, { label: L >= 0 ? 'Gain of the subscribers' : 'Loss of the subscribers', off: 100 * 10 * Math.min(p.value, q.value) / M, w: 100 * Math.abs(L) / M, color: L >= 0 ? C2 : MUTED, text: (L < 0 ? '−' : '') + n1(Math.abs(L)) }]);
      f.out.innerHTML = `<span>First-day return: <b>${p1(q.value / p.value - 1)}</b></span><span>Money left on the table: <b>${n1(Math.max(0, L))} million</b></span><span>${L > 0 ? `That is <b>${n1(L / fee)} times</b> the fee` : 'The issue was not cheap'}</span>`;
      explain(f.calc, [
        ['Return of the first day:', T`\frac{${F(q.value, 1)}}{${F(p.value, 1)}} - 1 = ${P(q.value / p.value - 1, 1)}`],
        ['The difference goes to the subscribers:', T`10\cdot(${F(q.value, 1)} - ${F(p.value, 1)}) = ${F(L, 1)}\ \text{million}`],
        ['The old owners share this burden in proportion to their holding in the enlarged company:', T`\frac{${o.value}}{${o.value} + 10}\cdot ${F(L, 1)} = ${F(o.value / (o.value + 10) * L, 1)}\ \text{million}`],
        ['The value of the shares they keep has also become visible, therefore they are often satisfied nevertheless:', T`${o.value}\cdot ${F(q.value, 1)} = ${F(own, 0)}\ \text{million}`],
      ]);
    }
    upd();
  }

  function vizExit(root) {
    const f = frame(root, 'How long does it take to get out?', 'A fund wants to sell its position. If it sells faster, it pushes the price down itself; if it sells more slowly, it is exposed to the market for longer.');
    const pos = slider(f.ctr, { label: 'Position, thousand shares', min: 100, max: 5000, step: 100, value: 500, format: n0 }, upd);
    const adv = slider(f.ctr, { label: 'Average daily volume, thousand', min: 100, max: 5000, step: 100, value: 2000, format: n0 }, upd);
    const pr = slider(f.ctr, { label: 'Our share of the volume', min: 0.02, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const sd = 0.02, D = q => pos.value / (adv.value * q), imp = q => 0.5 * sd * Math.sqrt(q), rk = q => sd * Math.sqrt(D(q) / 3), a = imp(pr.value), b = rk(pr.value), G = linspace(0.02, 0.5, 100), top = Math.max(rk(0.02), 0.03) * 1.05;
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0.02, 0.5], label: 'Our share of the daily volume', format: p0 }, y: { domain: [0, top], label: 'Cost and risk, % of the value', format: KT.tools.ap }, legend: [{ label: 'our effect on the price', color: C2 }, { label: 'risk while waiting (1 standard deviation)', color: C1 }], series: [{ type: 'line', data: G.map(q => [q, imp(q)]), color: C2, width: 3 }, { type: 'line', data: G.map(q => [q, rk(q)]), color: C1, width: 3 }, { type: 'points', data: [[pr.value, a]], color: C2, r: 6 }, { type: 'points', data: [[pr.value, b]], color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Time needed: <b>${n1(D(pr.value))}</b> days, that is <b>${Math.ceil(D(pr.value) - 1e-9)}</b> trading day${Math.ceil(D(pr.value) - 1e-9) === 1 ? '' : 's'}</span><span>If the volume halves: <b>${Math.ceil(2 * D(pr.value) - 1e-9)}</b></span>`;
      explain(f.calc, [
        ['Days needed:', T`\frac{${F(pos.value, 0)}}{${F(adv.value, 0)}\cdot ${F(pr.value, 2)}} = ${F(D(pr.value), 2)}`],
        ['A common rule of thumb for our effect on the price, with a daily volatility of 2%:', T`0.5\cdot 2\%\cdot\sqrt{${F(pr.value, 2)}} = ${P(a, 2)}`],
        ['Risk of the waiting; the position decreases evenly, therefore the division by three:', T`2\%\cdot\sqrt{\frac{${F(D(pr.value), 2)}}{3}} = ${P(b, 2)}`],
        ['In a crisis volume falls while volatility rises, so both curves jump upwards exactly when everyone wants to sell.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq27/issuance',
    kicker: 'CFA Level I 2027 · Equities · Module 3',
    title: 'Equity Issuance and Trading',
    lead: 'On its first day the share jumps by 30%, the founder rings the bell, everybody cheers. But who got the 30%? Not the company: it sold for less than it could have. In this module we follow the life of a share from its birth to the seller who cannot get rid of it.',
    tex: T`TERP = \frac{\htmlClass{c-beta}{N P} + \htmlClass{c-prem}{M X}}{N + M}`,
    legend: [['c-beta', 'old shares at the old price'], ['c-prem', 'new shares at the subscription price']],
    story: [
      ['is-prim', '<rect x="8" y="22" width="34" height="32" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 22 L25 8 L36 22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M50 30 H84 M78 24 L85 30 L78 36" stroke="var(--hero-accent)" stroke-width="4" fill="none"/><path d="M84 46 H52 M58 40 L51 46 L58 52" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="102" cy="38" r="11" fill="none" stroke="currentColor" stroke-width="3"/>', 'Issuance', 'Six ways to the public'],
      ['is-price', '<path d="M10 54 H112" stroke="currentColor" stroke-width="3"/><rect x="24" y="28" width="24" height="26" fill="none" stroke="currentColor" stroke-width="3"/><rect x="70" y="28" width="24" height="26" fill="none" stroke="currentColor" stroke-width="3"/><rect x="70" y="10" width="24" height="18" fill="var(--hero-accent)"/>', 'Pricing', 'Why is it cheap?'],
      ['is-trade', '<g stroke="currentColor" stroke-width="7"><path d="M14 14 H50"/><path d="M26 28 H50"/><path d="M36 42 H50"/></g><g stroke="var(--hero-accent)" stroke-width="7"><path d="M70 14 H82"/><path d="M70 28 H96"/><path d="M70 42 H110"/></g>', 'Trading', 'Venues, orders, costs'],
      ['is-liq', '<path d="M40 8 H80 M44 8 L56 30 L44 54 H76 L64 30 L76 8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M48 52 L60 40 L72 52 Z" fill="var(--hero-accent)"/>', 'Liquidity', 'How fast can we get out?'],
    ],
    secs: [
      ['is-theory', 'Theory', 'Theory: birth and second life', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Primary market</b><p>The company sells, and receives the money.</p></div>
<div><b>Secondary market</b><p>Investors trade with one another. The company gets nothing.</p></div>
<div><b>Underwriter</b><p>The investment bank that organises the issue, and often guarantees it.</p></div>
<div><b>Order book</b><p>The list of waiting limit orders to buy and to sell.</p></div>
<div><b>Mid price</b><p>Average of the best bid and the best ask.</p></div>
<div><b>Bid–ask spread</b><p>The difference between the two: the price of immediacy.</p></div>
<div><b>Free float</b><p>Shares that are really traded.</p></div>
<div><b>Average daily volume</b><p>How many shares are traded in a day.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1986 the economist <b>Kevin Rock</b> asked a simple question: if IPOs rise on average, why does not everybody get rich on them? His answer: because the good ones are oversubscribed, and we get only a few of them, while of the bad ones we get as many as we ordered. The average of <i>all</i> IPOs and the average of <i>my</i> IPOs are not the same. According to <b>Jay Ritter</b>, who has collected the data for decades, the average first-day return in the United States since 1980 has been just under 20%, with enormous differences between years. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the secondary market gives value to the primary</h3>
<p>Nobody would buy new shares if they could not be sold later. A liquid secondary market therefore directly lowers the cost of capital of companies, although they get no money from it.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The state of the order book is a snapshot.</b> The depth we see may disappear when our order arrives.</p>
<p><b>2. The exit time assumes normal volume.</b> In a crisis volume and price get worse at the same time.</p>
<p><b>3. The average first-day return is not a promise.</b> The distribution is skewed, and many IPOs fall.</p>
<p><b>4. In the calculation of rights the total value does not change.</b> In reality the market also judges what the company wants the money for.</p>
</div>`],
      ['is-prim', 'Issuance', 'Six ways to new shareholders', T`
<table class="t"><tr><th>Way</th><th>How does it work?</th><th>Who chooses it?</th></tr>
<tr><td><b>IPO</b></td><td>underwriter, due diligence, book building, pricing</td><td>who needs capital and publicity</td></tr>
<tr><td><b>Direct listing</b></td><td>existing shares, opening auction, traditionally without new money</td><td>who does not need capital</td></tr>
<tr><td><b>SPAC</b></td><td>a cash shell already listed merges with the company</td><td>who wants to be fast, with a negotiated price</td></tr>
<tr><td><b>Seasoned offering</b></td><td>new shares (dilutive) or shares of an old owner (not dilutive)</td><td>growth, or exit of an owner</td></tr>
<tr><td><b>Rights issue</b></td><td>old shareholders may buy at a discount</td><td>who wants to protect them from dilution</td></tr>
<tr><td><b>Private placement</b></td><td>a few qualified investors</td><td>who is in a hurry</td></tr></table>
<deal ipo>
<p><b>Book building:</b> the bank asks institutions how much they would buy at what price, and sets the price from this. <b>Firm commitment:</b> the bank buys the shares and carries the risk. <b>Best efforts:</b> it only sells what it can.</p>`],
      ['is-price', 'Pricing', 'Why is an IPO cheap, and who pays for it?', T`
<viz curse>
<viz money>
<h3>The rights issue</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Theoretical ex-rights price</span>$$TERP = \frac{NP + MX}{N + M}$$</div></div>
<p>$N$ is the number of old, $M$ of new shares, $P$ the price before the issue, $X$ the subscription price.</p>
<viz rights>`],
      ['is-trade', 'Trading', 'Venues, orders and the cost of trading', T`
<table class="t"><tr><th>Venue</th><th>How is the price made?</th></tr>
<tr><td><b>Order-driven exchange</b></td><td>order book: first by price, then by time</td></tr>
<tr><td><b>Dealer market</b></td><td>the dealer always quotes a bid and an ask</td></tr>
<tr><td><b>Alternative venue, dark pool</b></td><td>does not show the orders: good for large ones, but weakens price discovery</td></tr>
<tr><td><b>Auction</b></td><td>at opening and closing, a single price with the greatest volume</td></tr></table>
<table class="t"><tr><th>Order</th><th>What is certain?</th><th>What is not?</th></tr>
<tr><td>Market</td><td>execution</td><td>price</td></tr>
<tr><td>Limit</td><td>price, at worst</td><td>execution</td></tr>
<tr><td>Stop</td><td>is activated at a threshold</td><td>price of the execution</td></tr>
<tr><td>Iceberg</td><td>only a part is visible</td><td>speed</td></tr></table>
<div class="fgrid">
<div class="fcard"><span class="flabel">Relative spread</span>$$\frac{Ask - Bid}{Mid}$$</div>
<div class="fcard"><span class="flabel">Volume-weighted average price</span>$$VWAP = \frac{\sum P_i V_i}{\sum V_i}$$</div>
</div>
<div class="box key"><p>Total cost = commission + half spread + market impact + delay + what could not be executed. The spread covers the operating costs of the dealer, the risk of their inventory, and the losses against better-informed clients.</p></div>`],
      ['is-liq', 'Liquidity', 'Liquidity, and the role of indexes', T`
<div class="compare">
<div><b>Tightness</b><p>How small is the spread?</p></div>
<div><b>Depth</b><p>How much can be traded at the best price?</p></div>
<div><b>Resilience</b><p>How fast does the book refill?</p></div>
<div><b>Immediacy</b><p>How quickly can we trade?</p></div>
</div>
<div class="fgrid"><div class="fcard"><span class="flabel">Days to exit</span>$$\frac{\text{position}}{ADV\cdot\text{our share}}$$</div><div class="fcard"><span class="flabel">Turnover ratio</span>$$\frac{ADV}{\text{free float}}$$</div></div>
<viz exit>
<h3>Indexes in trading</h3>
<p>An index is a benchmark, a basis of products (ETF, futures), and a measure of the mood of the market. When a share enters an index, index followers have to buy it, and this may push its price up for a time. Construction and calculation are in <a href="#/cfa1q27/benchmark">Benchmarking Returns</a>.</p>`],
      ['is-prac', 'In practice', 'How is it done in practice? The two weeks before the bell', T`
<ol class="steps">
<li><b>Price range</b><span class="who">investment bank</span><p>A software company wants to sell 10 million shares, for 17 to 20 euros.</p></li>
<li><b>Roadshow</b><span class="who">CEO</span><p>Sixty meetings in nine days. Everyone asks: “Why are you selling now?”</p></li>
<li><b>Book</b><span class="who">syndicate desk</span><p>Orders for 85 million shares at 20 euros, for 60 million at 21. Orders of hedge funds are given less weight, because they often sell on the first day.</p></li>
<li><b>Pricing</b><p>The bank recommends 20. The finance director asks for 22, since the book is six times oversubscribed. They agree on 21.</p></li>
<li><b>Allocation</b><p>70% to long-term funds. The director asks for the list: do the bank’s favourite clients get too much?</p></li>
<li><b>Stabilization</b><p>If the price falls below 21, the bank buys; if there is great demand, it may sell 15% more (the greenshoe option).</p></li>
</ol>`],
    ],
    deals: {
      ipo: { w: 740, h: 230, aria: 'Money and shares at an IPO', nodes: { C: { x: 90, y: 60, label: 'Company', sub: 'issues new shares', kind: 'me', w: 150 }, U: { x: 370, y: 60, label: 'Underwriter', sub: 'firm commitment', kind: 'bank', w: 150 }, I: { x: 645, y: 60, label: 'Subscribers', sub: 'funds, individuals', kind: 'mkt', w: 150 }, S: { x: 645, y: 185, label: 'Later buyers', sub: 'secondary market', kind: 'mkt', w: 150 } }, edges: [{ from: 'C', to: 'U', label: '10 million shares', color: 'c1', lane: 1 }, { from: 'U', to: 'C', label: '186 million', color: 'c3', lane: 1 }, { from: 'U', to: 'I', label: 'shares at 20', color: 'c1', lane: 1 }, { from: 'I', to: 'U', label: '200 million', color: 'c3', lane: 1 }, { from: 'I', to: 'S', label: 'at 26', color: 'c4' }], caption: 'The company receives money only in the upper row. The bank keeps 14 million (7%). What happens below goes on among investors.' },
    },
    viz: { curse: vizCurse, money: vizTable, rights: vizRights, exit: vizExit },
    qa: [
      ['Why does a company accept leaving money on the table?', 'Because a failed issue is more expensive. The discount attracts uncertain investors, reduces the chance of lawsuits, creates a good mood for later issues, and the owners share the rise through the shares they keep. There is also a conflict of interest: the bank may give the cheap shares to its favourite clients, so the issuer must supervise pricing and allocation.', ['failed issue is worse', 'winner’s curse', 'remaining holding', 'conflict of interest']],
      ['Explain the winner’s curse at IPOs.', 'Informed investors subscribe only for good issues, which are therefore oversubscribed, and the uninformed get little of them. Of the bad ones they get everything. Their own average return is thus lower than the average of all issues. In order that they participate too, issues must be sold at a discount on average.', ['allocation depends on quality', 'own average below the average', 'discount needed']],
      ['When is a seasoned offering dilutive?', 'When the company issues new shares: the number of shares grows, so the share of old owners and, at first, earnings per share fall. If an old owner sells, the number of shares does not change, the money goes to the seller, so there is no dilution. Even then the news may be bad, because an insider is selling.', ['new shares: dilutive', 'old shares: not dilutive', 'who receives the money?']],
      ['What does the bid–ask spread compensate for?', 'Three things: the operating cost of the dealer, the risk of holding inventory whose price may change, and the loss suffered against better-informed traders. Therefore the spread is wide for small, volatile companies, or before important announcements, when it is more probable that somebody knows more.', ['operation', 'inventory risk', 'informed traders']],
      ['Why is the secondary market important for the company, if it receives no money from it?', 'It gives liquidity, so investors demand a lower return when buying new shares, and the cost of capital falls. It shows a price, which helps in later issues, in takeovers paid with shares and in rewarding employees. The price is also a continuous judgement of the management.', ['liquidity lowers the cost of capital', 'price discovery', 'later issues, pay, discipline']],
    ],
    probs: [
      ['Walking through the book', 'Sell orders: 300 at 50.05; 500 at 50.10; 400 at 50.20. Best bid 49.95. We buy 900 with a market order. Average price and cost compared with the mid price?', [
        ['Amount', T`$$300\cdot 50.05 + 500\cdot 50.10 + 100\cdot 50.20 = 45{,}085$$`],
        ['Average', T`$$\frac{45{,}085}{900} = 50.094$$`],
        ['Cost', T`$$\frac{50.094}{50.00} - 1 = 18.9\ \text{basis points}$$ Of this 10 is the half spread, 8.9 the market impact.`]]],
      ['Dilution', '100 million shares, profit 300 million. 20 million new shares are issued. Share of the old owners, EPS? How much extra profit is needed for the old EPS?', [
        ['Share', T`$$\frac{100}{120} = 83.3\%$$`],
        ['EPS', T`$$3.00\to\frac{300}{120} = 2.50$$`],
        ['Catching up', T`$$3.00\cdot 120 - 300 = 60\ \text{million}$$`]]],
      ['Underpricing', '10 million shares at 20, closing price 26. Proceeds, first-day return, money left on the table?', [
        ['Proceeds', T`$$200\ \text{million}$$ before fees`],
        ['Return', T`$$\frac{26}{20} - 1 = 30\%$$`],
        ['Left on the table', T`$$10\cdot 6 = 60\ \text{million}$$`]]],
      ['Rights issue', 'One new share at 30 for four old ones, price 40. TERP, value of the right? What happens to an owner of 4 shares who does nothing?', [
        ['TERP', T`$$\frac{4\cdot 40 + 30}{5} = 38$$`],
        ['Value of a right', T`$$40 - 38 = 2\ \text{per old share}$$`],
        ['Doing nothing', T`$$4\cdot 38 = 152,\ \text{a loss of } 8$$`],
        ['Exercising', T`$$5\cdot 38 - 30 = 160,\ \text{no loss}$$`]]],
      ['VWAP and spread', 'Trades: 200 at 20.10; 500 at 20.20; 300 at 20.05. VWAP? Bid 24.90, ask 25.10: relative spread of another share?', [
        ['VWAP', T`$$\frac{4{,}020 + 10{,}100 + 6{,}015}{1{,}000} = 20.135$$ A purchase at an average of 20.12 was good.`],
        ['Relative spread', T`$$\frac{0.20}{25.00} = 0.80\%$$`]]],
      ['Exit', 'Position 500,000, average daily volume 2 million, we may be at most 10% of it. How many days? And if the volume halves?', [
        ['Normally', T`$$\frac{500{,}000}{200{,}000} = 2.5\ \Rightarrow\ 3\ \text{days}$$`],
        ['Half the volume', T`$$5\ \text{days}$$`]]],
    ],
    mcq: [
      ['An old owner sells in a seasoned offering. This is:', ['half dilutive', 'dilutive', 'not dilutive'], 2, 'There are no new shares.'],
      ['Certain execution, uncertain price:', ['market order', 'iceberg order', 'limit order'], 0, 'Trades immediately.'],
      ['A large first-day return is for the issuer:', ['a gain', 'lost proceeds', 'neutral'], 1, 'It sold too cheaply.'],
      ['Who carries the risk with a firm commitment?', ['Issuer', 'Underwriter', 'Exchange'], 1, 'It buys the shares.'],
      ['Price 50, one new share at 35 for two old ones. TERP:', ['42.5', '45.0', '47.5'], 1, '(100 + 35)/3.'],
      ['A dark pool:', ['shows every order', 'does not show orders', 'is illegal'], 1, 'Useful for large orders.'],
      ['Two investors trade on the exchange. The company receives:', ['the price', 'a commission', 'nothing'], 2, 'Secondary market.'],
      ['Orders at the same price in an order-driven market are filled by:', ['time', 'size', 'the name of the investor'], 0, 'Price, then time priority.'],
      ['A direct listing traditionally means:', ['no new capital', 'the bank buys everything', 'a merger with a shell'], 0, 'Existing shares are listed.'],
      ['The spread is typically wider if:', ['there is much informed trading', 'the volume is large', 'the volatility is low'], 0, 'The dealer protects itself.'],
      ['The rights are ignored by a shareholder. Their wealth:', ['falls', 'rises', 'does not change'], 0, 'The price falls, and the right expires.'],
      ['Share enters an index. Usual short-term effect:', ['the price rises', 'the price falls', 'trading stops'], 0, 'Index funds must buy.'],
    ],
    sum: {
      formulas: [['price after a rights issue', T`$\dfrac{NP + MX}{N + M}$`, 'N old, M new'], ['value of a right (per old share)', T`$P - TERP$`, ''], ['money left on the table', T`$(P_{close} - P_{offer})\cdot n$`, ''], ['average price of the day', T`$\sum P_iV_i/\sum V_i$`, 'VWAP'], ['relative spread', T`$\dfrac{Ask - Bid}{Mid}$`, ''], ['days to exit', T`$\dfrac{\text{position}}{ADV\cdot\text{share}}$`, 'round up']],
      mistakes: [['Regarding the discount of a rights issue as a gift.', 'The price of the shares falls by as much.'], ['Calling every seasoned offering dilutive.', 'Only new shares dilute.'], ['Expecting the average IPO return for ourselves.', 'We get more of the bad ones.'], ['Calculating exit with peak volume.', 'It is needed in a crisis.']],
      terms: [['book building', 'collecting orders to set the price'], ['underpricing', 'offer price below the first market price'], ['rights issue', 'old shareholders may buy at a discount'], ['market impact', 'our order moves the price'], ['dark pool', 'venue without visible orders'], ['greenshoe', 'right to sell 15% more shares']],
      goals: [['Primary and secondary market', '<a href="#is-prim">Part 1</a>, <a href="#is-price">Part 2</a>, T1–T3, T5, P2–P4'], ['Trading venues', '<a href="#is-trade">Part 3</a>, T4, P1, P5'], ['Liquidity', '<a href="#is-liq">Part 4</a>, P6'], ['Role of indexes', '<a href="#is-liq">Part 4</a>']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. In 2026 the material is in <a href="#/cfa1eq/markets">Market Organization and Structure</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { terp: ['Theoretical ex-rights price', 'Price of the share after a rights issue.'], N: ['Number of old shares', ''], M: ['Number of new shares', ''], P: ['Price before the issue', ''], X: ['Subscription price', ''], ask: ['Best sell price', ''], bid: ['Best buy price', ''], mid: ['Mid price', 'Average of bid and ask.'], adv: ['Average daily volume', ''], Pi: ['Price of a trade', ''], Vi: ['Volume of a trade', ''], vw: ['Volume-weighted average price', ''] },
    symbols: [[/(?<![A-Za-z\\])TERP/, 'terp'], [/(?<![A-Za-z\\])VWAP/, 'vw'], [/(?<![A-Za-z\\])ADV/, 'adv'], [/(?<![A-Za-z\\])Ask/, 'ask'], [/(?<![A-Za-z\\])Bid/, 'bid'], [/(?<![A-Za-z\\])Mid/, 'mid'], ['P_i', 'Pi'], ['V_i', 'Vi'], [/(?<![A-Za-z\\])N(?=P| \+|\})/, 'N'], [/(?<![A-Za-z\\])M(?=X|\}|$)/, 'M'], [/(?<=M)X/, 'X']],
    terms: [['due diligence', 'Thorough examination of the company before the issue.'], ['roadshow', 'A series of meetings where managers introduce the company to investors.'], ['syndicate', 'A group of banks that jointly organise an issue.'], ['oversubscribed', 'More shares are ordered than are sold.'], ['price discovery', 'The process in which trading shows what a security is worth.'], ['basis points', 'One hundredth of a percentage point.'], ['ETF', 'A fund traded on the exchange like a share.']],
  });
})();
