/* CFA Level I 2027 · Equities · Module 1: Equity Instrument Features
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, table, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, sdev, mean } = KT.tools;

  function vizResid(root) {
    const f = frame(root, 'Who gains if the company takes more risk?', 'The company owes 100. Its assets are worth 100 today, and will either rise or fall by the same amount in a year, with equal chances. The owners choose the size of the risk.');
    const s = slider(f.ctr, { label: 'Size of the risk, ±', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    const D = slider(f.ctr, { label: 'Debt', min: 20, max: 140, step: 5, value: 100, format: n0 }, upd);
    function upd() {
      const u = 100 + s.value, d = 100 - s.value, d0 = D.value, e = v => Math.max(0, v - d0), c = v => Math.min(v, d0), E = (e(u) + e(d)) / 2, C = (c(u) + c(d)) / 2;
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 200], label: 'Value of the assets in a year', format: n0 }, y: { domain: [0, 200], label: 'What the party receives', format: n0 }, legend: [{ label: 'lender', color: C4 }, { label: 'shareholders', color: C1 }], series: [{ type: 'line', data: [[0, 0], [d0, d0], [200, d0]], color: C4, width: 3 }, { type: 'line', data: [[0, 0], [d0, 0], [200, 200 - d0]], color: C1, width: 3 }, { type: 'vline', value: u, color: MUTED }, ...(s.value ? [{ type: 'vline', value: d, color: MUTED }] : []), { type: 'points', data: [[u, e(u)], [d, e(d)]], color: C1, r: 6 }, { type: 'points', data: [[u, c(u)], [d, c(d)]], color: C4, r: 6 }] });
      f.out.innerHTML = `<span>Expected value for shareholders: <b>${n1(E)}</b></span><span>For the lender: <b>${n1(C)}</b></span><span>Together: <b>${n0(E + C)}</b>, always the same</span>`;
      explain(f.calc, [
        ['Shareholders get what is left, but never less than nothing:', T`\tfrac{1}{2}\max(${n0(u)} - ${d0},\,0) + \tfrac{1}{2}\max(${n0(d)} - ${d0},\,0) = ${F(E, 1)}`],
        ['The lender gets at most the debt:', T`\tfrac{1}{2}\min(${n0(u)},\,${d0}) + \tfrac{1}{2}\min(${n0(d)},\,${d0}) = ${F(C, 1)}`],
        ['The size of the cake has not changed, only its division. This is why loan contracts forbid certain risks: they are called covenants.', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Convertible preference share: bond or share?', 'It can be exchanged for ordinary shares at any time. Below it is supported by its fixed dividend, above it rises together with the share.');
    const p = slider(f.ctr, { label: 'Price of the ordinary share', min: 5, max: 50, step: 1, value: 28, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Conversion ratio', min: 2, max: 6, step: 1, value: 4, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Its value without conversion', min: 60, max: 110, step: 5, value: 95, format: n0 }, upd);
    function upd() {
      const s = 0.35, N = x => 0.5 * (1 + erf(x / Math.SQRT2)), V = q => { const c = q * k.value, d1 = (Math.log(c / b.value) + s * s / 2) / s; return b.value + c * N(d1) - b.value * N(d1 - s); };
      const cv = p.value * k.value, v = V(p.value), fl = Math.max(cv, b.value), top = Math.max(150, 50 * k.value);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [5, 50], label: 'Price of the ordinary share', format: n0 }, y: { domain: [0, top * 1.05], label: 'Value of one preference share', format: n0 }, legend: [{ label: 'market price (model)', color: C1 }, { label: 'conversion value', color: C3 }, { label: 'value as a fixed-dividend share', color: C4 }], series: [{ type: 'hline', value: b.value, color: C4 }, { type: 'line', data: [[5, 5 * k.value], [50, 50 * k.value]], color: C3, width: 2, dash: '6 4' }, { type: 'line', data: linspace(5, 50, 90).map(q => [q, V(q)]), color: C1, width: 3 }, { type: 'points', data: [[p.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Conversion value: <b>${n0(cv)}</b></span><span>Market price: <b>${n1(v)}</b></span><span>Conversion premium: <b>${p1((v - cv) / cv)}</b></span><span>${cv > b.value * 1.15 ? 'behaves like a share' : cv < b.value * 0.75 ? 'behaves like a bond' : 'half and half'}</span>`;
      explain(f.calc, [
        ['Conversion value:', T`${k.value}\cdot ${p.value} = ${cv}`],
        ['It can never be worth less than the better of its two sides:', T`\max(${cv},\ ${b.value}) = ${fl}`],
        ['The price is above this, because the choice can still be made later:', T`${F(v, 1)} = ${fl} + ${F(v - fl, 1)}`],
        ['Premium over the conversion value:', T`\frac{${F(v, 1)} - ${cv}}{${cv}} = ${P((v - cv) / cv, 1)}`],
      ]);
    }
    upd();
  }
  const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };

  function vizExit(root) {
    const f = frame(root, 'Selling the startup: who gets how much?', 'A fund invested 20 million in convertible preference shares. At the sale it may choose: either it asks for its money back first, or it converts and shares proportionally.');
    const x = slider(f.ctr, { label: 'Sale price, million', min: 0, max: 200, step: 5, value: 50, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Share of the fund after conversion', min: 0.1, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Liquidation preference, times', min: 1, max: 3, step: 0.5, value: 1, format: n1 }, upd);
    function upd() {
      const L = 20 * m.value, fund = v => Math.max(Math.min(v, L), w.value * v), a = fund(x.value), be = L / w.value;
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 200], label: 'Sale price, million', format: n0 }, y: { domain: [0, 180], label: 'Received, million', format: n0 }, legend: [{ label: 'fund', color: C1 }, { label: 'founders', color: C2 }], series: [{ type: 'line', data: linspace(0, 200, 200).map(v => [v, fund(v)]), color: C1, width: 3 }, { type: 'line', data: linspace(0, 200, 200).map(v => [v, v - fund(v)]), color: C2, width: 3 }, ...(be <= 200 ? [{ type: 'vline', value: be, color: C4 }] : []), { type: 'points', data: [[x.value, a]], color: C1, r: 7 }, { type: 'points', data: [[x.value, x.value - a]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Fund: <b>${n1(a)}</b></span><span>Founders: <b>${n1(x.value - a)}</b></span><span>The fund ${x.value > be ? '<b>converts</b>' : '<b>asks for its money</b>'}; limit: ${n0(be)} million</span>`;
      explain(f.calc, [
        ['First choice: the preference:', T`\min(${x.value},\ ${F(m.value, 1)}\cdot 20) = ${F(Math.min(x.value, L), 1)}`],
        ['Second choice: conversion:', T`${P(w.value, 0)}\cdot ${x.value} = ${F(w.value * x.value, 1)}`],
        ['It takes the larger one. The two are equal here:', T`\frac{${F(L, 0)}}{${F(w.value, 2)}} = ${F(be, 0)}\ \text{million}`],
        [`So a stake of ${p0(w.value)} does not mean ${p0(w.value)} of a small sale price. This is why newspaper valuations of startups are usually too high.`, null],
      ]);
    }
    upd();
  }

  function vizSmooth(root) {
    const f = frame(root, 'Is a private company really so calm?', 'Two identical companies, one listed, the other not. The value of the private one is estimated by an expert, who relies on the previous estimate too.');
    const a = slider(f.ctr, { label: 'Weight of the previous estimate', min: 0, max: 0.9, step: 0.05, value: 0.7, format: p0 }, upd);
    const g = rng(12), R = Array.from({ length: 40 }, () => 0.02 + 0.1 * normal(g));
    function upd() {
      const r = []; R.forEach((v, i) => r.push(i ? a.value * r[i - 1] + (1 - a.value) * v : v)); const cum = z => { let v = 100; return [[0, 100], ...z.map((x, i) => [i + 1, v *= 1 + x])]; };
      const A = cum(R), B = cum(r), s1 = sdev(R), s2 = sdev(r), hi = Math.max(...A.map(z => z[1]), ...B.map(z => z[1]));
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 40], label: 'Quarter', format: n0 }, y: { domain: [40, hi * 1.06], label: 'Value', format: n0 }, legend: [{ label: 'market price', color: C1 }, { label: 'expert’s estimate', color: C2 }], series: [{ type: 'line', data: A, color: C1, width: 2.4 }, { type: 'line', data: B, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Quarterly volatility of the listed one: <b>${p1(s1)}</b></span><span>Of the private one: <b>${p1(s2)}</b></span><span>Risk seems to be <b>${p0(1 - s2 / s1)}</b> smaller</span>`;
      explain(f.calc, [
        ['How does the expert estimate the change?', T`r^{est}_t = ${F(a.value, 2)}\cdot r^{est}_{t-1} + ${F(1 - a.value, 2)}\cdot r^{true}_t`],
        ['Theoretical reduction of the volatility over a long time:', T`\sqrt{\frac{1 - ${F(a.value, 2)}}{1 + ${F(a.value, 2)}}} = ${F(Math.sqrt((1 - a.value) / (1 + a.value)), 2)}`],
        ['The company has not become safer, only the picture of it is blurred. The falls also arrive later in the books.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq27/features',
    kicker: 'CFA Level I 2027 · Equities · Module 1',
    title: 'Equity Instrument Features',
    lead: 'A shareholder does not lend money, and nobody promises them anything. They get what is left when everybody else has been paid: employees, suppliers, the bank, the tax office. Why would anyone accept the last place in the queue? In this module we look at what exactly a share is, how many kinds there are, and what changes if it is not listed on an exchange.',
    tex: T`\htmlClass{c-beta}{\text{shareholder}} = \max(V - D,\,0),\qquad\htmlClass{c-prem}{\text{lender}} = \min(V, D)`,
    legend: [['c-beta', 'what is left'], ['c-prem', 'what was promised']],
    story: [
      ['ft-resid', '<path d="M10 54 H112 M10 54 V8" stroke="currentColor" stroke-width="3" fill="none"/><path d="M10 54 L52 30 H110" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="5 4"/><path d="M10 53 H52 L106 10" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'The remainder', 'Last in the queue'],
      ['ft-pref', '<path d="M20 54 V28 H44 V54 M48 54 V14 H72 V54 M76 54 V38 H100 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 2 V10" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="60" cy="26" r="6" fill="var(--hero-accent)"/>', 'Preference', 'Between a bond and a share'],
      ['ft-conv', '<rect x="12" y="18" width="34" height="28" fill="none" stroke="currentColor" stroke-width="3"/><path d="M54 26 H74 M68 20 L75 26 L68 32 M74 42 H54 M60 36 L53 42 L60 48" stroke="var(--hero-accent)" stroke-width="3" fill="none"/><circle cx="96" cy="32" r="15" fill="none" stroke="currentColor" stroke-width="3"/>', 'Conversion', 'The right to change your mind'],
      ['ft-priv', '<rect x="30" y="26" width="60" height="30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M42 26 V18 A18 14 0 0 1 78 18 V26" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="40" r="5" fill="var(--hero-accent)"/>', 'Private', 'No price, no rush'],
    ],
    secs: [
      ['ft-theory', 'Theory', 'Theory: why is the last place worth anything?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Share</b><p>A part of the ownership of a company.</p></div>
<div><b>Residual claim</b><p>The owner’s claim on what is left after everyone else.</p></div>
<div><b>Limited liability</b><p>At most the invested money can be lost.</p></div>
<div><b>Par value</b><p>A legal number in the articles of association. It has nothing to do with the market price.</p></div>
<div><b>Authorized shares</b><p>The most the company may issue.</p></div>
<div><b>Issued, outstanding</b><p>Sold so far; and of these, held by investors, that is without treasury shares.</p></div>
<div><b>Dividend</b><p>Not an obligation, but a decision of the company.</p></div>
<div><b>Liquidation</b><p>The company stops, its assets are sold, and the money is distributed in order.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1602 the <b>Dutch East India Company</b> needed so much money for its ships that it opened its books to everybody: maids and merchants alike could subscribe in Amsterdam. Those who wanted out before the end did not get their money back, but were allowed to sell their part to someone else. This small rule created the permanent company and the stock exchange at the same time. Limited liability became general much later, in the 19th century: until then an owner could lose their house as well. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a share is a call option</h3>
<p>If the assets are worth less than the debt, the owners walk away, and lose only their investment. If they are worth more, every euro above the debt belongs to them. Unlimited upside, limited downside: this is exactly the payoff of a call option on the assets of the company.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The order of priority is respected in a liquidation.</b> In a reorganization the parties may agree otherwise.</p>
<p><b>2. Liability is limited</b> to fully paid shares. With shares bought on credit one can lose more than the money invested.</p>
<p><b>3. The preference dividend is not a legal debt.</b> Skipping it is not a default, but often gives voting rights to the holders.</p>
<p><b>4. The estimated value of a private company is honest.</b> Even then it is smoother than reality, so its risk seems too low.</p>
</div>`],
      ['ft-resid', 'The remainder', 'Ordinary shares and the residual claim', T`
<table class="t"><tr><th>Right of the ordinary shareholder</th><th>What does it mean?</th></tr>
<tr><td>Dividend</td><td>if the company decides to pay, and the preference shareholders have been paid</td></tr>
<tr><td>Vote</td><td>directors, auditor, important transactions</td></tr>
<tr><td>Remainder</td><td>last in the order of a liquidation</td></tr>
<tr><td>Pre-emptive right</td><td>in some countries: first right to buy new shares, against dilution</td></tr></table>
<viz resid>
<div class="fgrid"><div class="fcard"><span class="flabel">Shares securing one seat with cumulative voting</span>$$N = \frac{S}{H + 1} + 1$$</div></div>
<p>$S$ is the number of all shares, $H$ the number of seats; the fraction is rounded down. In <b>statutory</b> voting every share has one vote for each seat, so a majority takes every seat. In <b>cumulative</b> voting all votes can be given to one candidate: this helps the minority. The idea: if the others spread their votes over $H$ candidates, with this many we are always among the first $H$.</p>`],
      ['ft-pref', 'Preference', 'Preference shares and their built-in rights', T`
<p>It stands between a bond and a share: fixed dividend, priority over ordinary shares, usually no vote, but a skipped payment is not a default.</p>
<table class="t"><tr><th>Built-in right</th><th>What does it mean?</th><th>Good for</th><th>Effect on the price</th></tr>
<tr><td>Cumulative</td><td>skipped dividends must be paid later, before ordinary ones</td><td>investor</td><td>increases</td></tr>
<tr><td>Participating</td><td>shares in the profit above a level</td><td>investor</td><td>increases</td></tr>
<tr><td>Convertible</td><td>can be exchanged for ordinary shares</td><td>investor</td><td>increases</td></tr>
<tr><td>Putable</td><td>can be sold back to the company</td><td>investor</td><td>increases</td></tr>
<tr><td>Callable</td><td>the company can buy it back</td><td>issuer</td><td>decreases</td></tr></table>
<deal order>
<div class="box key"><p><b>Risk from low to high:</b> putable, cumulative preference share → non-cumulative preference share → callable → ordinary share. Expected return rises in the same direction.</p></div>`],
      ['ft-conv', 'Conversion', 'The convertible preference share', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Conversion value</span>$$\footnotesize\text{ratio}\times\text{share price}$$</div>
<div class="fcard"><span class="flabel">Conversion premium</span>$$\footnotesize\text{price} - \text{conversion value}$$</div>
</div>
<viz conv>
<p>The premium is the price of waiting: the holder receives a steadier dividend and downside protection, and still has the possibility of a rise. The more the share rises, the more useless the protection is, so the premium disappears.</p>`],
      ['ft-priv', 'Private', 'Public or private?', T`
<table class="t"><tr><th></th><th>Public</th><th>Private</th></tr>
<tr><td>Price</td><td>continuous</td><td>rare transactions, estimates</td></tr>
<tr><td>Information</td><td>mandatory, plentiful</td><td>little, by agreement</td></tr>
<tr><td>Liquidity</td><td>high</td><td>low, held for years</td></tr>
<tr><td>Owners</td><td>dispersed</td><td>few, with strong influence</td></tr>
<tr><td>Horizon</td><td>pressure of quarterly results</td><td>can be longer</td></tr></table>
<table class="t"><tr><th>Type of private equity</th><th>Into what?</th></tr>
<tr><td>Venture capital</td><td>young companies, often before profit</td></tr>
<tr><td>Growth equity</td><td>proven companies, for expansion</td></tr>
<tr><td>Buyout</td><td>mature companies, with much debt (LBO)</td></tr>
<tr><td>PIPE</td><td>private investment in a listed company</td></tr></table>
<p>Ways of exit: sale to a company in the industry, stock exchange listing, sale to another fund, or write-off.</p>
<viz exit>
<viz smooth>`],
      ['ft-prac', 'In practice', 'How is it done in practice? A brewery needs 10 million', T`
<ol class="steps">
<li><b>Situation</b><span class="who">finance director</span><p>The family owns 100%, bank debt is already high. They need money for a new line, but do not want to lose control.</p></li>
<li><b>Bank loan</b><p>Cheapest, interest reduces the tax, but one bad summer, and they are in breach of the contract.</p></li>
<li><b>Ordinary shares</b><p>No obligation, but an investor would ask for 35% and two seats.</p></li>
<li><b>Preference shares</b><span class="who">adviser</span><p>7%, cumulative, without votes, callable after five years, convertible at a price 25% above today’s value.</p></li>
<li><b>Bargaining</b><p>The investor asks for a put right in the seventh year. The family in return asks for 6.5%.</p></li>
<li><b>Result</b><p>In a bad year the dividend can be postponed, control stays, and if the business does very well, the investor converts, and nobody has to repay anything.</p></li>
</ol>`],
    ],
    deals: {
      order: { w: 720, h: 300, aria: 'Order of payments in a liquidation', nodes: { V: { x: 100, y: 150, label: 'Assets sold', sub: '130 million', kind: 'me', w: 150 }, S: { x: 390, y: 35, label: '1. Secured lenders', sub: 'due: 70', kind: 'bank', w: 170 }, U: { x: 390, y: 112, label: '2. Other creditors', sub: 'due: 40', kind: 'bank', w: 170 }, P: { x: 390, y: 189, label: '3. Preference shares', sub: 'due: 30', kind: 'mkt', w: 170 }, O: { x: 390, y: 266, label: '4. Ordinary shares', sub: 'the remainder', kind: 'mkt', w: 170 } }, edges: [{ from: 'V', to: 'S', label: '70', color: 'c1' }, { from: 'V', to: 'U', label: '40', color: 'c1' }, { from: 'V', to: 'P', label: '20', color: 'c4' }, { from: 'V', to: 'O', label: '0', color: 'c2', dash: true }], caption: 'Of 130 million the preference shareholders receive only 20 of their 30, and ordinary shareholders nothing.' },
    },
    viz: { resid: vizResid, conv: vizConv, exit: vizExit, smooth: vizSmooth },
    qa: [
      ['Why does a company issue preference shares instead of bonds, if dividends do not reduce its tax?', 'Because postponing the dividend is not a default, so it is more flexible in a bad year. It does not increase the compulsory debt service, rating agencies may treat it partly as equity, and it does not change the voting proportions. The company gives up the tax advantage for flexibility.', ['no default', 'treated partly as equity', 'votes unchanged', 'price: lost tax shield']],
      ['Why can a share be regarded as a call option?', 'At the maturity of the debt the shareholders receive max(V − D, 0): the assets minus the debt, but at least zero. This is the payoff of a call on the assets with a strike price equal to the debt. It follows that a rise in risk may benefit shareholders at the expense of the lender, even if the value of the company does not change, therefore lenders set covenants.', ['max(V − D, 0)', 'strike = debt', 'risk shifting', 'covenants']],
      ['How do cumulative and statutory voting affect minority shareholders?', 'In statutory voting votes are cast separately for each seat, so a majority can elect every director. In cumulative voting all votes may be concentrated on one candidate, so with S/(H + 1) + 1 shares a seat is guaranteed. With nine seats a little more than 10% is enough instead of 50%.', ['separate votes: majority takes all', 'concentrated votes', 'S/(H+1) + 1']],
      ['Why does a private equity investor require a higher return?', 'Because the investment cannot be sold for years, there is little information, the portfolio is concentrated, and the value is only an estimate. In a buyout debt also increases risk. Reported volatility is low because of smoothed valuations, but this is not lower risk.', ['illiquidity', 'little information', 'concentration', 'smoothed values']],
      ['Which preference share is worth more: callable or putable? Why?', 'The putable one, if everything else is the same. The put right belongs to the investor, who can return the share when its price falls. The call right belongs to the issuer, who uses it when financing becomes cheaper, exactly when the share would be the most valuable to the investor. The callable one therefore pays a higher dividend.', ['who holds the right?', 'put: investor', 'call: issuer', 'higher dividend as compensation']],
    ],
    probs: [
      ['Residual value', 'The debt is 100. The assets will be worth 60 or 160 with equal chances. Expected value for the shareholders and the lender?', [
        ['Shareholders', T`$$\tfrac{1}{2}\cdot 0 + \tfrac{1}{2}\cdot 60 = 30$$`],
        ['Lender', T`$$\tfrac{1}{2}\cdot 60 + \tfrac{1}{2}\cdot 100 = 80$$`],
        ['Check', T`$$30 + 80 = 110 = \tfrac{1}{2}(60 + 160)$$`]]],
      ['Cumulative voting', '1,000,000 shares, 9 seats. How many shares guarantee one seat? And with statutory voting?', [
        ['Cumulative', T`$$\frac{1{,}000{,}000}{10} + 1 = 100{,}001$$`],
        ['Statutory', T`$$500{,}001$$`]]],
      ['Unpaid dividends', 'Cumulative preference share, par value 100, 6%, 50,000 shares. Two years were skipped. In the third year the company distributes 1.5 million. How much do ordinary shareholders get?', [
        ['Due per share', T`$$6 + 2\cdot 6 = 18$$`],
        ['In total', T`$$18\cdot 50{,}000 = 900{,}000$$`],
        ['Ordinary shares', T`$$1{,}500{,}000 - 900{,}000 = 600{,}000$$`]]],
      ['Convertible', 'Conversion ratio 4, share price 28, price of the preference share 120. Conversion value and premium? At what share price would they be equal?', [
        ['Conversion value', T`$$4\cdot 28 = 112$$`],
        ['Premium', T`$$\frac{120 - 112}{112} = 7.1\%$$`],
        ['Equality', T`$$\frac{120}{4} = 30$$`]]],
      ['Participating', 'Base dividend 5, plus half of the ordinary dividend above 2. The ordinary dividend is 3.2. How much is paid?', [
        ['Extra', T`$$0.5\cdot(3.2 - 2) = 0.6$$`],
        ['Total', T`$$5.6$$`]]],
      ['Sale of a startup', 'A fund invested 20 million with a 1x non-participating preference, convertible into 25%. What does it get at a price of 50 and of 120 million?', [
        ['50 million', T`$$\max(20,\ 12.5) = 20$$ That is 40% of the price.`],
        ['120 million', T`$$\max(20,\ 30) = 30$$ It converts.`],
        ['Limit', T`$$20/0.25 = 80\ \text{million}$$`]]],
    ],
    mcq: [
      ['Who benefits from a call right?', ['Investor', 'Issuer', 'Both'], 1, 'It can refinance more cheaply.'],
      ['Conversion ratio 5, share price 22. Conversion value:', ['4.4', '27', '110'], 2, '5 · 22.'],
      ['Who is the last in a liquidation?', ['Bondholders', 'Preference shareholders', 'Ordinary shareholders'], 2, 'Residual claim.'],
      ['600,000 shares, 5 seats, cumulative voting. A seat is guaranteed by:', ['100,001', '120,001', '300,001'], 0, '600,000/6 + 1.'],
      ['The greatest possible loss with fully paid shares bought from own money:', ['unlimited', 'the invested amount', 'the par value'], 1, 'Limited liability.'],
      ['A skipped dividend on a non-cumulative preference share:', ['must be paid later', 'is lost', 'means default'], 1, 'Only the cumulative one is paid later.'],
      ['Which one pays the lowest dividend, everything else being equal?', ['Callable', 'Putable', 'Without a built-in option'], 1, 'The investor pays for the right.'],
      ['PIPE means:', ['private investment in a listed company', 'buyout with debt', 'an exchange-traded fund'], 0, 'Private Investment in Public Equity.'],
      ['Riskier projects of a heavily indebted company may transfer value:', ['from shareholders to lenders', 'from lenders to shareholders', 'from employees to the state'], 1, 'Option-like payoff.'],
      ['Treasury shares are:', ['issued, but not outstanding', 'outstanding, but not issued', 'government bonds'], 0, 'Repurchased by the company.'],
      ['The reported volatility of private equity is low because of:', ['safe companies', 'smoothed valuations', 'daily trading'], 1, 'Estimates lag behind.'],
      ['Typical buyout target:', ['mature company with stable cash flow', 'startup without revenue', 'listed bank'], 0, 'The debt has to be served.'],
    ],
    sum: {
      formulas: [['what shareholders get', T`$\max(V - D, 0)$`, 'a call on the assets'], ['securing a seat', T`$\dfrac{S}{H + 1} + 1$`, 'cumulative voting, round down'], ['conversion value', T`$\text{ratio}\cdot P$`, ''], ['conversion premium', T`$\dfrac{\text{price} - \text{conversion value}}{\text{conversion value}}$`, ''], ['cumulative dividend due', T`$(1 + \text{years skipped})\cdot D_p$`, 'before ordinary dividends']],
      mistakes: [['Par value = market price.', 'Only a legal number.'], ['Treating a skipped preference dividend as default.', 'It is not.'], ['Valuing a startup by the last round times all shares.', 'Preferences divide the price differently.'], ['Taking low reported volatility for low risk.', 'The valuations are smoothed.']],
      terms: [['residual claim', 'right to what is left'], ['cumulative', 'skipped dividends accumulate'], ['participating', 'shares in higher profit'], ['conversion ratio', 'ordinary shares received for one preference share'], ['venture capital', 'financing young companies'], ['leveraged buyout', 'purchase of a company with much debt']],
      goals: [['Basic types and features of shares', '<a href="#ft-resid">Part 1</a>, <a href="#ft-pref">Part 2</a>, <a href="#ft-conv">Part 3</a>, T1–T3, T5, P1–P5'], ['Public and private equity', '<a href="#ft-priv">Part 4</a>, T4, P6']],
      note: '<b>Which year is your exam?</b> This is a rebuilt module from <b>2027</b>. Its 2026 counterpart: <a href="#/cfa1eq/securities">Overview of Equity Securities</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { V: ['Value of the company’s assets', ''], D: ['Debt', ''], N: ['Shares needed', ''], S: ['Number of all shares', ''], H: ['Number of seats', ''], P: ['Share price', ''], Dp: ['Preference dividend', 'For one year.'] },
    symbols: [['V', 'V'], [/(?<![A-Za-z\\])D_p/, 'Dp'], [/(?<![A-Za-z\\])D(?![A-Za-z_])/, 'D'], ['N', 'N'], ['S', 'S'], ['H', 'H'], [/(?<![A-Za-z\\])P(?![A-Za-z(])/, 'P']],
    terms: [['covenant', 'A condition in a loan contract that restricts the company.'], ['treasury shares', 'Own shares bought back by the company.'], ['dilution', 'The share of old owners falls because of new shares.'], ['write-off', 'The investment is recognised as worthless.'], ['reorganization', 'Agreement with creditors so that the company can continue.'], ['non-participating', 'It may take its preference or convert, but not both.']],
  });
})();
