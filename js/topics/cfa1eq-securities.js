/* CFA Level I · Equity Investments · Reading 42: Overview of Equity Securities
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, ap, bars, table, linspace } = KT.tools;

  function vizVote(root) {
    const f = frame(root, 'Statutory or cumulative voting: does the minority get a seat?', 'The company has 1,000 votes. A minority shareholder votes for one own candidate, the majority for as many as are elected.');
    const m = slider(f.ctr, { label: 'Minority’s votes', min: 50, max: 490, step: 10, value: 220, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Seats to be filled', min: 2, max: 12, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const M = m.value, S = s.value, all = M * S, maj = (1000 - M) * S, per = maj / S, need = Math.floor(1000 / (S + 1)) + 1, seats = Math.min(S, Math.floor((M * (S + 1)) / 1000 - 1e-9)), k = 90 / Math.max(all, 1000 - M);
      f.plot.innerHTML = bars([{ label: 'Statutory: minority’s candidate', w: M * k, color: C2, text: n0(M) }, { label: 'Statutory: each majority candidate', w: (1000 - M) * k, color: MUTED, text: n0(1000 - M) }, { label: 'Cumulative: minority’s candidate', w: all * k, color: C3, text: n0(all) }, { label: 'Cumulative: each of the majority’s', w: per * k, color: MUTED, text: n0(per) }]);
      f.out.innerHTML = `<span>Seats of the minority, statutory: <b>0</b></span><span>Cumulative: <b>${seats}</b></span><span>Votes needed for one seat: <b>${need}</b></span>`;
      explain(f.calc, [
        ['Statutory: at most one vote per share for each candidate, so the majority wins every seat.', T`${M} < ${1000 - M}`],
        ['Cumulative: the minority puts all its votes on one person.', T`${M}\cdot ${S} = ${all}`],
        ['Votes certainly enough for one seat:', T`\frac{1000}{${S} + 1} + 1\ \to\ ${need}`],
        [seats ? `The minority can be sure of ${seats} seat${seats > 1 ? 's' : ''}, however the majority votes.` : 'This is not enough even for one seat.', null],
        ['The more seats there are, the easier it is for the minority.', null],
      ]);
    }
    upd();
  }

  function vizPref(root) {
    const f = frame(root, 'Who gets the dividend?', 'Preference shares: 100 par value, 1 million of them, 8% dividend. In the first two years the company paid nothing. In the third year it distributes the amount set.');
    const d = slider(f.ctr, { label: 'Distributed in year 3 (million)', min: 0, max: 60, step: 1, value: 30, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Preference share', min: 0, max: 2, step: 1, value: 1, format: q => ['non-cumulative', 'cumulative', 'participating (non-cumulative)'][q] }, upd);
    function upd() {
      const D = d.value, k = c.value, arr = k === 1 ? 16 : 0; let a = Math.min(D, arr), b = Math.min(D - a, 8), r = D - a - b, x = 0; if (k === 2 && r > 20) { x = (r - 20) * 0.25; r -= x; }
      f.plot.innerHTML = bars([{ label: 'Preference: arrears', w: a * 1.5, color: C5, text: n1(a) }, { label: 'Preference: this year', off: a * 1.5, w: b * 1.5, color: C1, text: n1(b) }, { label: 'Preference: participation', off: (a + b) * 1.5, w: x * 1.5, color: C4, text: n1(x) }, { label: 'Common shares', off: (a + b + x) * 1.5, w: r * 1.5, color: C3, text: n1(r) }]);
      f.out.innerHTML = `<span>Preference shareholders: <b>${n1(a + b + x)}</b></span><span>Common shareholders: <b>${n1(r)}</b></span>`;
      explain(f.calc, [
        ['Yearly preference dividend:', T`100\cdot 8\%\cdot 1 = 8\ \text{million}`],
        [k === 1 ? 'Arrears of two years, which must be paid first:' : 'What was missed in earlier years is lost:', k === 1 ? T`2\cdot 8 = 16` : null],
        ...(k === 2 ? [['In this contract: 25% of what is left above 20 million also belongs to the preference shareholders.', T`0.25\cdot\max(0;\ ${F(D - b, 0)} - 20) = ${F(x, 1)}`]] : []),
        ['Remains for common shareholders:', T`${D} - ${F(a + b + x, 1)} = ${F(r, 1)}`],
        [D < arr + 8 ? 'Common shareholders may not receive anything until the preference shareholders have got everything due to them.' : 'The preference shareholders have received everything due to them.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Callable and putable: who holds the option?', 'Value of a share in a year as a function of how much it would be worth without an option.');
    const c = slider(f.ctr, { label: 'Call price (the company may buy back)', min: 40, max: 80, step: 1, value: 56, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Put price (the investor may sell back)', min: 20, max: 60, step: 1, value: 44, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Value without an option', min: 20, max: 80, step: 1, value: 65, format: n0 }, upd);
    function upd() {
      const X = linspace(20, 80, 61), a = q => Math.min(q, c.value), b = q => Math.max(q, p.value), z = x.value;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [20, 80], label: 'Value without an option', format: an }, y: { domain: [15, 85], label: 'Value for the investor', format: an }, legend: [{ label: 'Putable', color: C3 }, { label: 'Ordinary', color: MUTED }, { label: 'Callable', color: C2 }], series: [{ type: 'line', data: X.map(q => [q, q]), color: MUTED, width: 2.5, dash: '6 4' }, { type: 'line', data: X.map(q => [q, b(q)]), color: C3, width: 3 }, { type: 'line', data: X.map(q => [q, a(q)]), color: C2, width: 3 }, { type: 'vline', value: z, color: C4 }, { type: 'points', data: [[z, a(z)]], color: C2, r: 7 }, { type: 'points', data: [[z, b(z)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Callable: <b>${n0(a(z))}</b></span><span>Ordinary: <b>${n0(z)}</b></span><span>Putable: <b>${n0(b(z))}</b></span>`;
      explain(f.calc, [
        ['Callable: the company calls it if it is worth more than the call price.', T`\min(${z};\ ${c.value}) = ${a(z)}`],
        ['Putable: the investor sells it back if it is worth less than the put price.', T`\max(${z};\ ${p.value}) = ${b(z)}`],
        ['The callable share has a ceiling, so it must offer a higher dividend. The putable one has a floor, and is therefore content with less.', null],
      ]);
    }
    upd();
  }

  function vizDr(root) {
    const f = frame(root, 'Depository receipt: a foreign share in local clothes', 'One receipt represents 5 shares of a Japanese company. The share costs 2,400 yen, one dollar is 150 yen.');
    const s = slider(f.ctr, { label: 'Change in share price in yen', min: -0.4, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Change in the value of the yen in dollars', min: -0.3, max: 0.3, step: 0.01, value: -0.12, format: p0 }, upd);
    function upd() {
      const a = 5 * 2400 / 150, b = a * (1 + s.value) * (1 + e.value), r = b / a - 1, k = 90 / 150;
      f.plot.innerHTML = bars([{ label: 'Receipt before', w: a * k, color: MUTED, text: n2(a) + ' USD' }, { label: 'With the share price only', w: a * (1 + s.value) * k, color: C1, text: n2(a * (1 + s.value)) }, { label: 'With the exchange rate too', w: b * k, color: C4, text: n2(b) }]);
      f.out.innerHTML = `<span>Return in dollars: <b>${p1(r)}</b></span><span>Return in yen: <b>${p1(s.value)}</b></span>`;
      explain(f.calc, [
        ['Starting price of the receipt:', T`\frac{5\cdot 2400}{150} = ${F(a)}\ \text{USD}`],
        ['Return for a dollar investor: the two factors are multiplied.', T`(1 + ${FP(s.value)})(1 + ${FP(e.value)}) - 1 = ${P(r, 1)}`],
        ['New price:', T`${F(a)}\cdot ${F(1 + r, 4)} = ${F(b)}`],
        ['The receipt is quoted in dollars, but this does not protect against exchange rate risk: it is still there, only hidden.', null],
      ]);
    }
    upd();
  }

  function vizRoe(root) {
    const f = frame(root, 'ROE, price-to-book ratio, and what the investor really earns', 'Book value of equity 400 million, 20 million shares. For simplicity growth is zero and all profit is paid out.');
    const n = slider(f.ctr, { label: 'Net income (million)', min: 10, max: 120, step: 2, value: 60, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.05, max: 0.16, step: 0.005, value: 0.1, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Market price of a share', min: 5, max: 80, step: 1, value: 36, format: n0 }, upd);
    function upd() {
      const roe = n.value / 400, eps = n.value / 20, v = eps / r.value, y = eps / p.value, pb = p.value / 20, k = 90 / Math.max(20, v, p.value);
      f.plot.innerHTML = bars([{ label: 'Book value per share', w: 20 * k, color: MUTED, text: '20.00' }, { label: 'Market price', w: p.value * k, color: C4, text: n2(p.value) }, { label: 'Value at the required return', w: v * k, color: C3, text: n2(v) }]);
      f.out.innerHTML = `<span>ROE: <b>${p1(roe)}</b></span><span>Return at this price: <b>${p1(y)}</b></span><span>P/B: <b>${n2(pb)}</b></span><span>${y > r.value + 1e-9 ? 'Attractive' : y < r.value - 1e-9 ? 'Too expensive' : 'Fairly priced'}</span>`;
      explain(f.calc, [
        ['ROE: return on book value.', T`\frac{${n.value}}{400} = ${P(roe, 1)}`],
        ['Earnings per share, and the return at today’s price:', T`\frac{${n.value}}{20} = ${F(eps)},\qquad \frac{${F(eps)}}{${p.value}} = ${P(y, 1)}`],
        ['Value if the investor requires this return:', T`\frac{${F(eps)}}{${F(r.value, 3)}} = ${F(v)}`],
        ['Price-to-book ratio:', T`\frac{${p.value}}{20} = ${F(pb)}`],
        ['A high ROE does not mean a high return for a new shareholder, because that shareholder buys at the market price, not at book value.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq/securities',
    kicker: 'CFA Level I · Equity Investments · Reading 42',
    title: 'Overview of Equity Securities',
    lead: 'A share is a slice of a company, but slices are not alike. One comes with voting rights, another with a guaranteed place in the queue, a third can be taken back by the company, and the fourth is really a receipt for a paper lying in a Tokyo vault. This chapter teaches you to read the small print, and to know how much each clause is worth.',
    tex: T`\text{return} = \frac{\htmlClass{c-beta}{P_1 - P_0} + \htmlClass{c-prem}{D}}{P_0}\ \ (+\ \text{exchange rate})`,
    legend: [['c-beta', 'change in price'], ['c-prem', 'dividend']],
    story: [
      ['es-type', '<rect x="14" y="10" width="38" height="46" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M22 22 H44 M22 32 H44 M22 42 H36" stroke="currentColor" stroke-width="3"/><rect x="66" y="10" width="38" height="46" rx="4" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><circle cx="85" cy="30" r="8" fill="var(--hero-accent)"/>', 'Types', 'Common and preference'],
      ['es-priv', '<rect x="14" y="24" width="40" height="32" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 24 L34 8 L54 24" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="88" cy="28" r="10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M80 34 H96 V54 H80 Z" fill="var(--hero-accent)"/>', 'Private equity', 'Without an exchange'],
      ['es-for', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M36 32 H84 M60 8 C44 22 44 42 60 56 M60 8 C76 22 76 42 60 56" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Abroad', 'Receipts and exchange rates'],
      ['es-val', '<path d="M60 10 V54 M30 20 H90" stroke="currentColor" stroke-width="3"/><path d="M18 40 A12 10 0 0 0 42 40 L30 20 Z" fill="currentColor"/><path d="M78 40 A12 10 0 0 0 102 40 L90 20 Z" fill="var(--hero-accent)"/>', 'Value', 'Book and market'],
    ],
    secs: [
      ['es-theory', 'Theory', 'Theory: last in the queue, but the rest is all theirs', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Common share</b><p>Ownership with voting rights and a claim on what is left over.</p></div>
<div><b>Preference share</b><p>Fixed dividend, earlier in the queue, usually without votes.</p></div>
<div><b>Residual claim</b><p>Belongs to the owners after everyone else has been paid.</p></div>
<div><b>Par value</b><p>The nominal amount on which the preference dividend is calculated.</p></div>
<div><b>Proxy</b><p>Authorization to vote on our behalf.</p></div>
<div><b>Depository receipt</b><p>Bank certificate of foreign shares, traded locally.</p></div>
<div><b>Book value</b><p>Assets minus liabilities in the balance sheet.</p></div>
<div><b>Cost of equity</b><p>The least return with which owners are content.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Until the 19th century a partner in a business risked all possessions, even the bed. With limited liability it became possible to invest in a company whose managers one had never met: the greatest loss is the price of the share. This is what made railways, and later practically every large enterprise, possible. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a place in the queue has a price</h3>
<p>The company’s money is distributed in a queue: first interest, then preference dividends, then common shareholders. Whoever stands further back gets a more uncertain but unlimited amount. Every special right (vote, earlier place, right to sell back) makes the share more valuable, so its owner has to be content with a <b>lower return</b>. Every right of the company (calling the share) makes it less valuable, so a <b>higher return</b> is due.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The rights on paper can be enforced.</b> A put option is worth nothing if the company has no money to buy back.</p>
<p><b>2. Managers act in the interest of owners.</b> If not, voting rights gain in value, which they otherwise hardly have.</p>
<p><b>3. Book value reflects something real.</b> For a software company the greatest asset is not in the balance sheet at all.</p>
<p><b>4. Capital can move across borders.</b> Where it cannot, the same risk may have different prices in two countries.</p>
</div>`],
      ['es-type', 'Types and rights', 'Common and preference shares, voting rights', T`
<viz pref>
<table class="t"><tr><th></th><th>Common share</th><th>Preference share</th></tr>
<tr><td><b>Dividend</b></td><td>not promised, may grow</td><td>fixed percentage of par, not a legal obligation</td></tr>
<tr><td><b>In liquidation</b></td><td>last</td><td>before common shares, up to par value</td></tr>
<tr><td><b>Vote</b></td><td>usually yes</td><td>usually no</td></tr>
<tr><td><b>Maturity</b></td><td>none</td><td>none, but often callable</td></tr>
<tr><td><b>Resembles</b></td><td>ownership</td><td>something between a share and a bond</td></tr></table>
<h3>Kinds of preference shares</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Cumulative</span><p>Missed dividends accumulate and must be made up before common ones.</p></div>
<div class="fcard"><span class="flabel">Non-cumulative</span><p>What has been missed is lost. But this year’s must be paid before common dividends.</p></div>
<div class="fcard"><span class="flabel">Participating</span><p>Extra dividend if profit exceeds a level, and may get more than par in liquidation. Common for small, risky companies.</p></div>
<div class="fcard"><span class="flabel">Convertible</span><p>Can be exchanged for common shares at a fixed ratio. Stable income + upside. Popular in venture capital.</p></div>
</div>
<h3>Callable and putable shares</h3>
<viz opt>
<h3>Voting</h3>
<viz vote>
<ul><li><b>Statutory voting:</b> one vote per share for each seat separately.</li><li><b>Cumulative voting:</b> votes may be concentrated on one candidate. Helps the minority.</li><li><b>Proxy:</b> whoever does not attend may authorize someone else. In a <b>proxy contest</b> an outside group collects authorizations against the management.</li><li><b>Several classes of shares:</b> for example class B has ten votes. The founder keeps control with 15% of the capital. Dividends and claims in liquidation may differ too.</li></ul>`],
      ['es-priv', 'Private equity', 'Public and private equity', T`
<table class="t"><tr><th>Compared with public equity, private equity has…</th><th>Consequence</th></tr>
<tr><td>no market</td><td>illiquid; the price is negotiated</td></tr>
<tr><td>less disclosure</td><td>lower reporting costs, but weaker control from outside</td></tr>
<tr><td>no quarterly pressure</td><td>management can think in the long term</td></tr>
<tr><td>greater potential return</td><td>if the company is later listed or sold well</td></tr></table>
<ol class="steps">
<li><b>Venture capital</b><span class="who">young companies</span><p>Seed, early, later (mezzanine) stage. Money is tied up for three to ten years, exit through an IPO or sale to another company.</p></li>
<li><b>Leveraged buyout (LBO)</b><span class="who">mature companies with stable cash flow</span><p>All the shares are bought, mostly from loans. If the buyers are the managers, it is a management buyout (MBO).</p></li>
<li><b>Private investment in public equity (PIPE)</b><span class="who">listed company needing money quickly</span><p>Sells shares privately, at a discount.</p></li>
</ol>`],
      ['es-for', 'Foreign shares', 'Investing in foreign equity', T`
<viz dr>
<deal adr>
<div class="compare">
<div><b>Direct purchase</b><p>On the foreign exchange, in foreign currency. Obstacles: exchange rate, illiquidity, different accounting and rules, own account and procedures.</p></div>
<div><b>Depository receipt</b><p>In local currency, on the local market, the bank deals with dividends and splits. The exchange rate risk remains.</p></div>
</div>
<table class="t"><tr><th>Form</th><th>Its essence</th></tr>
<tr><td><b>Sponsored DR</b></td><td>the company takes part in it; the investor has voting rights; more disclosure</td></tr>
<tr><td><b>Unsponsored DR</b></td><td>without the company; the bank holds the voting rights</td></tr>
<tr><td><b>GDR</b></td><td>issued outside the USA and the home country, usually in dollars; not subject to capital flow limits</td></tr>
<tr><td><b>ADR</b></td><td>traded in the USA in dollars. The underlying is the ADS, traded at home</td></tr>
<tr><td><b>GRS</b></td><td>the same share on several exchanges, in different currencies</td></tr>
<tr><td><b>BLDR</b></td><td>an ETF made up of depository receipts</td></tr></table>
<table class="t"><tr><th>ADR type</th><th>Where is it traded?</th><th>Can new capital be raised?</th><th>Requirements</th></tr>
<tr><td>Level I</td><td>over the counter</td><td>no</td><td>low</td></tr>
<tr><td>Level II</td><td>exchange</td><td>no</td><td>high</td></tr>
<tr><td>Level III</td><td>exchange</td><td>yes, publicly</td><td>high</td></tr>
<tr><td>Rule 144A</td><td>privately, among institutions</td><td>yes, privately</td><td>low</td></tr></table>
<p>For the company, listing abroad brings publicity, liquidity and often stricter transparency.</p>`],
      ['es-risk', 'Risk and return', 'Which share is riskier?', T`
<p>Return comes from three sources: price change, dividend, and for foreign shares the exchange rate. In the long run <b>reinvested dividends</b> make up the greater part of equity returns.</p>
<table class="t"><tr><th>Less risk (lower return)</th><th>More risk (higher return)</th><th>Why?</th></tr>
<tr><td>preference</td><td>common</td><td>known dividend, earlier claim</td></tr>
<tr><td>cumulative preference</td><td>non-cumulative preference</td><td>missed dividend is not lost</td></tr>
<tr><td>putable</td><td>ordinary</td><td>there is a floor</td></tr>
<tr><td>ordinary</td><td>callable</td><td>there is a ceiling</td></tr></table>
<p>The least risky of all: a putable, cumulative preference share. The riskiest: a callable common share.</p>
<h3>What does the company use equity for?</h3>
<ul><li>buying long-term assets, equipment, research, entering new markets,</li><li>as a <b>currency</b> for acquisitions,</li><li>incentive for employees,</li><li>meeting capital and liquidity requirements.</li></ul>`],
      ['es-val', 'Book and market', 'Book value, market value, ROE and the cost of equity', T`
<viz roe>
<div class="fgrid">
<div class="fcard"><span class="flabel">Book value</span><p>Looks back: everything the company has done so far, at accounting value.</p></div>
<div class="fcard"><span class="flabel">Market value</span><p>Looks forward: what investors expect of it.</p></div>
<div class="fcard"><span class="flabel">Price-to-book ratio</span><p>High: optimism, growth share. Low: value share, or trouble.</p></div>
</div>
$$\text{ROE} = \frac{\text{net income} - \text{preference dividends}}{\text{average (or opening) common equity}}$$
<p>With <b>average</b> equity if book value fluctuates or this is usual in the industry. With <b>opening</b> equity if it is stable and we look at several years.</p>
<div class="box warn"><p><b>A higher ROE is not always good news.</b> It also rises if equity falls faster than profit, or if the company buys back shares from a loan. The latter raises risk as well.</p></div>
<table class="t"><tr><th>Concept</th><th>Whose point of view?</th><th>Can it be observed?</th></tr>
<tr><td><b>ROE</b></td><td>accounting, past</td><td>yes</td></tr>
<tr><td><b>Cost of equity</b></td><td>of the company: the least return by which it can attract investors</td><td>only estimated: CAPM, dividend model</td></tr>
<tr><td><b>Required return</b></td><td>of the individual investor: may differ from person to person</td><td>no</td></tr></table>
<p>If the price falls while everything else is unchanged, the expected return <b>rises</b>. If the required return rises, value <b>falls</b>.</p>`],
      ['es-prac', 'In practice', 'What is behind an advertisement: “8% dividend, almost like a bond”', T`
<ol class="steps">
<li><b>The offer</b><span class="who">bank adviser</span><p>Preference share of a regional bank, par 25, dividend 8%, price 26.</p></li>
<li><b>True yield</b><span class="who">investor</span><p>The dividend is 2.00, so 2/26 = 7.7%.</p></li>
<li><b>Callable?</b><span class="who">prospectus, page 41</span><p>Yes: from next year, at 25. If interest rates fall, the bank calls it, and she loses 1 on the price.</p></li>
<li><b>Yield if called</b><span class="who">calculator</span><p>(2 + 25 − 26)/26 = 3.8% for one year.</p></li>
<li><b>Cumulative?</b><span class="who">prospectus, page 43</span><p>No: if the bank skips the dividend in a crisis, it is lost.</p></li>
<li><b>In the queue</b><span class="who">balance sheet</span><p>Behind depositors and all bondholders.</p></li>
<li><b>Comparison</b><span class="who">decision</span><p>The same bank’s subordinated bond yields 6.6%, and has a maturity. For 1.1 points more she would take three extra risks. She buys the bond.</p></li>
</ol>`],
    ],
    deals: {
      adr: { w: 720, h: 160, aria: 'How a depository receipt works', nodes: { C: { x: 82, y: 70, label: 'Japanese company', sub: 'shares in yen', w: 146 }, K: { x: 360, y: 70, label: 'Depository bank', sub: 'keeps the shares', kind: 'bank', w: 145 }, I: { x: 645, y: 70, label: 'US investor', sub: 'holds receipts', kind: 'me', w: 125 } },
        edges: [{ from: 'C', to: 'K', label: '5 shares', sub: 'dividend in yen', color: 'c1', lane: 1 }, { from: 'K', to: 'I', label: '1 receipt', sub: 'dividend in dollars', color: 'c4', lane: 1 }, { from: 'I', to: 'K', label: '80 USD', color: 'c3', lane: 1 }, { from: 'K', to: 'C', label: '12,000 yen', color: 'c3', lane: 1 }],
        caption: 'The bank exchanges the dividend and deducts its fee. For a sponsored receipt the company is a partner in this, and the investor may vote; for an unsponsored one the bank votes.' },
    },
    viz: { vote: vizVote, pref: vizPref, opt: vizOpt, dr: vizDr, roe: vizRoe },
    qa: [
      ['Compare common and preference shares.', 'Common shareholders are the owners of the residual: they get dividends if there are any, usually vote, and are last in liquidation. Their gain is unlimited. The dividend of a preference share is fixed, it is to be paid before common dividends, and in liquidation it has priority up to its par value; it usually has no votes. Similarly to common shares its dividend is not a legal obligation, and it has no maturity. Therefore its risk and expected return lie between those of bonds and common shares.', ['residual claim', 'fixed dividend', 'priority', 'votes', 'between debt and equity']],
      ['Explain how cumulative voting protects minority shareholders.', 'Under statutory voting each share gives one vote for each seat separately, so whoever has more than half of the votes fills all seats. Under cumulative voting the total number of votes equals shares times seats, and may be concentrated on one candidate. With five seats a little more than one sixth of the shares is sufficient for one certain seat. The more seats are to be filled at once, the smaller holding is enough.', ['statutory: majority takes all', 'concentrate votes', 'threshold 1/(seats+1)']],
      ['Why do callable shares offer a higher and putable shares a lower dividend?', 'A callable share may be bought back by the company at a fixed price, which it does if the market price is above that. So the investor’s gain has a ceiling, for which a higher dividend is due. A putable share may be sold back by the investor at a fixed price, so the loss has a floor. For this protection the investor accepts a lower dividend. Protection is only as strong as the company’s ability to pay.', ['ceiling', 'floor', 'who holds the option', 'compensation']],
      ['What are the ways of investing in foreign shares, and what remains of exchange rate risk?', 'The investor may buy directly on the foreign exchange, or indirectly through depository receipts, global registered shares or funds. Receipts are traded locally in local currency, and the bank handles dividends, so they are more convenient. But the value of the receipt is the value of the foreign share converted, so exchange rate risk is unchanged. Sponsored receipts give voting rights, unsponsored ones do not.', ['direct', 'depository receipts', 'currency risk remains', 'sponsored or not']],
      ['How do the book value and market value of equity differ?', 'Book value is the accounting value of assets minus liabilities, thus the result of past decisions. It increases with retained earnings. Market value is price times number of shares, and reflects expectations of future cash flows and risk. The two seldom agree; their ratio is the price-to-book ratio. A high value shows that investors expect the company to earn more than its cost of capital. Management can directly influence the former, the latter only through expectations.', ['past vs future', 'retained earnings', 'P/B ratio', 'expectations']],
      ['What is the relationship between ROE, cost of equity and required return?', 'ROE is an accounting figure: profit compared with book equity. The cost of equity is what the company has to offer in order to attract investors, estimated for example with the CAPM. Required return belongs to the individual investor. If ROE lasts above the cost of equity, the company creates value and its price is above book value. An investor buys if the return expected at the current price is above the own required return. This expected return depends on price, not on book value.', ['accounting', 'market minimum', 'individual', 'value creation']],
    ],
    probs: [
      ['Preference dividends', 'A company has 500,000 cumulative preference shares, par 60, dividend 5%. Dividends were skipped for two years. This year it distributes 6 million, common shares: 2 million. How much per common share?', [
        ['Yearly preference dividend', T`$$60\cdot 5\%\cdot 0.5 = 1.5\ \text{million}$$`],
        ['Arrears + this year', T`$$3\cdot 1.5 = 4.5$$`],
        ['Common', T`$$\frac{6 - 4.5}{2} = 0.75\ \text{per share}$$`],
        ['If non-cumulative', T`$$\frac{6 - 1.5}{2} = 2.25$$`]]],
      ['Cumulative voting', 'Nine seats are elected, there are 2 million shares. How many shares are certainly enough for one seat? And how many seats does an investor with 450,000 shares get for certain?', [
        ['For one seat', T`$$\frac{2\,000\,000}{9 + 1} + 1 = 200\,001$$`],
        ['Two seats', T`$$\frac{2\cdot 2\,000\,000}{10} + 1 = 400\,001 < 450\,000$$`],
        ['Three seats', T`$$600\,001 \gt 450\,000$$ So two seats are certain.`]]],
      ['Foreign share', 'A euro investor buys a British share at 8.00 pounds, when a pound is 1.15 euros. A year later the price is 8.80, dividend 0.24 pounds, the pound is 1.10 euros. What is the return in euros?', [
        ['Invested', T`$$8.00\cdot 1.15 = 9.20$$`],
        ['Final value', T`$$(8.80 + 0.24)\cdot 1.10 = 9.944$$`],
        ['Return', T`$$\frac{9.944}{9.20} - 1 = 8.1\%$$`],
        ['Decomposition', T`$$1.13\cdot\frac{1.10}{1.15} - 1 = 8.1\%$$ 13% in pounds, −4.3% on the exchange rate.`]]],
      ['ROE and price-to-book', 'Equity at the beginning of the year 320, at the end 360, net income 58, preference dividend 7, all preference equity 40 (unchanged and included). 15 million common shares, price 48. Calculate.', [
        ['Average common equity', T`$$\frac{(320 - 40) + (360 - 40)}{2} = 300$$`],
        ['ROE', T`$$\frac{58 - 7}{300} = 17.0\%$$`],
        ['Book value per share', T`$$\frac{320}{15} = 21.33$$`],
        ['Price-to-book', T`$$\frac{48}{21.33} = 2.25$$`]]],
    ],
    mcq: [
      ['Which has a residual claim on the company?', ['Bondholders', 'Preference shareholders', 'Common shareholders'], 2, 'Everything that is left belongs to them.'],
      ['Skipped dividends must be made up later for:', ['cumulative preference shares', 'non-cumulative preference shares', 'common shares'], 0, 'This is what “cumulative” means.'],
      ['Which voting method favours minority shareholders?', ['Statutory', 'Cumulative', 'Proxy'], 1, 'Votes can be concentrated.'],
      ['Which common share has the lowest risk, other things being equal?', ['Callable', 'Putable', 'Without an option'], 1, 'It has a floor.'],
      ['For a callable share the option belongs to:', ['the investor', 'the issuer', 'the bank'], 1, 'The company may buy it back.'],
      ['Typical of private equity compared with public equity:', ['more disclosure', 'greater liquidity', 'negotiated price'], 2, 'There is no market.'],
      ['A listed company in urgent need of money sells shares privately at a discount. This is a(n):', ['LBO', 'PIPE', 'MBO'], 1, 'Private investment in public equity.'],
      ['Who has the voting rights of an unsponsored depository receipt?', ['The holder', 'The depository bank', 'Nobody'], 1, 'With a sponsored one the investor.'],
      ['The holder of an ADR bears exchange rate risk:', ['yes', 'no, because it is quoted in dollars', 'only if it is unsponsored'], 0, 'The value depends on the home price converted.'],
      ['Which ADR can be used for a public capital increase in the USA?', ['Level I', 'Level II', 'Level III'], 2, 'With the highest requirements.'],
      ['The price-to-book ratio is above 1 if investors expect that:', ['the company earns more than its cost of equity', 'the company goes bankrupt', 'dividends stop'], 0, 'They pay for future value creation.'],
      ['A company buys back shares from a loan. ROE most likely:', ['falls', 'rises, together with risk', 'does not change'], 1, 'Equity decreases, leverage increases.'],
    ],
    sum: {
      formulas: [
        ['total return', T`$\dfrac{P_1 - P_0 + D}{P_0}$`, 'foreign: times the exchange rate factor'],
        ['ROE', T`$\dfrac{NI - \text{pref. dividend}}{\text{common equity}}$`, 'average or opening'],
        ['price-to-book', T`$\dfrac{\text{market value of equity}}{\text{book value of equity}}$`, 'also per share'],
        ['votes for one seat', T`$\dfrac{N}{\text{seats} + 1} + 1$`, 'with cumulative voting'],
        ['value of a receipt', T`$\text{shares per receipt}\cdot P\cdot \text{exchange rate}$`, 'the exchange rate remains'],
      ],
      mistakes: [['“The preference dividend is compulsory.”', 'It is not a legal obligation, but comes before common dividends.'], ['“Quoted in dollars, so no currency risk.”', 'It is there in the price.'], ['Leaving preference dividends in the numerator of ROE.', 'Subtract them.'], ['Believing that ROE is the investor’s return.', 'The investor buys at market price.'], ['Mixing up callable and putable.', 'Callable: the company’s right.']],
      terms: [['residual claim', 'claim on what is left'], ['par value', 'nominal value'], ['proxy contest', 'struggle for authorizations'], ['mezzanine stage', 'last stage before listing'], ['LBO', 'buyout from loans'], ['PIPE', 'private capital in a listed company'], ['depository receipt', 'certificate of a foreign share'], ['book value', 'accounting equity']],
      goals: [['Characteristics of types of equity securities', '<a href="#es-type">Part 1</a>, T1, T3, P1'], ['Voting rights, equity classes', '<a href="#es-type">Part 1</a>, T2, P2'], ['Public and private equity', '<a href="#es-priv">Part 2</a>'], ['Investing in non-domestic equity', '<a href="#es-for">Part 3</a>, T4, P3'], ['Risk and return of different types', '<a href="#es-risk">Part 4</a>'], ['Role of equity in financing', '<a href="#es-risk">Part 4</a>'], ['Market value and book value', '<a href="#es-val">Part 5</a>, T5, P4'], ['Cost of equity, ROE, required return', '<a href="#es-val">Part 5</a>, T6']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. The Equity topic of 2027 has been rebuilt; its new modules are in separate chapters.',
    },
    defs: { P0: ['Purchase price', ''], P1: ['Selling price', ''], D: ['Dividend', ''], NI: ['Net income', ''] },
    symbols: [['P_0', 'P0'], ['P_1', 'P1'], ['NI', 'NI'], ['D', 'D']],
    terms: [['liquidation', 'Winding up the company: its assets are sold and the money distributed.'], ['limited liability', 'Owners can lose only what they have paid in.'], ['subordinated bond', 'A bond that comes after other debts in the queue.'], ['value share', 'Cheap compared with its accounting data.'], ['growth share', 'Expensive because fast growth is expected.'], ['prospectus', 'Official description of the security.'], ['CAPM', 'Model estimating the return due for market risk.'], ['over the counter', 'Outside the exchange, through dealers.']],
  });
})();
