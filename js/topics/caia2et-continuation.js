/* CAIA Level II · Emerging Topics · Continuation Funds (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizSell(root) {
    const f = frame(root, 'Sell or roll over?', 'An investor’s share is worth 180 at the transaction price.');
    const g = slider(f.ctr, { label: 'Gross growth of the company a year', min: -0.1, max: 0.35, step: 0.005, value: 0.15, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Return elsewhere if sold', min: 0, max: 0.2, step: 0.005, value: 0.09, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'New management fee, % of the entry price', min: 0, max: 0.02, step: 0.0025, value: 0.01, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'New share of profit', min: 0, max: 0.3, step: 0.025, value: 0.15, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years until the next exit', min: 2, max: 8, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const fee = 180 * m.value * n.value, roll = x => { const V = 180 * (1 + x) ** n.value - fee; return V - c.value * Math.max(0, V - 180); }, S = 180 * (1 + r.value) ** n.value, X = linspace(-0.1, 0.35, 60), need = c.value < 1 ? ((S > 180 ? 180 + (S - 180) / (1 - c.value) : S) + fee) / 180 : 1, be = need ** (1 / n.value) - 1;
      draw(f.plot, { height: 210, x: { domain: [-0.1, 0.35], label: 'Growth of the company', format: p0 }, y: { domain: [Math.min(S, roll(-0.1)) * 0.95, Math.max(S, roll(0.35)) * 1.03], label: 'Final amount', format: n0 }, legend: [{ label: 'roll over', color: C1 }, { label: 'sell', color: C2 }], series: [{ type: 'hline', value: S, color: C2 }, { type: 'line', data: X.map(x => [x, roll(x)]), color: C1, width: 3 }, { type: 'points', data: [[g.value, roll(g.value)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Sell: <b>${n1(S)}</b></span><span>Roll over: <b>${n1(roll(g.value))}</b></span><span>Break-even growth: <b>${p1(be)}</b> a year</span>`;
      explain(f.calc, [
        ['Sell:', T`180\cdot ${F(1 + r.value, 3)}^{${n.value}} = ${F(S, 1)}`],
        ['Roll over, before the profit share:', T`180\cdot ${F(1 + g.value, 3)}^{${n.value}} - ${F(fee, 1)} = ${F(180 * (1 + g.value) ** n.value - fee, 1)}`],
        ['After the profit share:', T`${F(roll(g.value), 1)}`],
        ['The company must grow considerably faster than the alternative investment, because a second round of fees is due. Moreover a single company is riskier than the alternative; a break-even alone is therefore not enough. The hurdle rate is neglected.', null],
      ]);
    }
    upd();
  }

  function vizPrice(root) {
    const f = frame(root, 'Who benefits from which price?', 'Purchased for 80; the true value is 210. Half of the investors sell, half roll over. The old share of profit is 20%.');
    const p = slider(f.ctr, { label: 'Transaction price', min: 120, max: 280, step: 5, value: 195, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'New share of profit', min: 0, max: 0.25, step: 0.05, value: 0.15, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Value at the later exit', min: 100, max: 500, step: 10, value: 330, format: n0 }, upd);
    function upd() {
      const lp = q => 80 + 0.8 * (q - 80), sell = (lp(p.value) - lp(210)) / 2, c0 = 0.2 * (p.value - 80), c1 = k.value * Math.max(0, v.value - p.value), buy = 210 - p.value;
      f.plot.innerHTML = table(['Party', 'Effect of this price'], [['Selling investors, compared with the true value', s1(sell)], ['Buyers of the whole company, advantage at entry', s1(buy)], ['Manager: share of profit now', n1(c0)], ['Manager: share of profit later', n1(c1)], ['Manager in total, without new fees', n1(c0 + c1)]], [0]);
      f.out.innerHTML = `<span>If the price falls by 10, the manager loses <b>2.0</b> now and gains <b>${n1(10 * k.value)}</b> later</span>`;
      explain(f.calc, [
        ['Share of profit now:', T`20\%\cdot(${p.value} - 80) = ${F(c0, 1)}`],
        ['Later:', T`${P(k.value, 0)}\cdot\max(0,\ ${v.value} - ${p.value}) = ${F(c1, 1)}`],
        ['The manager is seller and buyer at once. The effects on the profit share almost cancel, which means: the manager’s own interest in a high price is weak. If in addition the buyers are important future customers, the scales tip towards a low price, at the expense of those who sell.', null],
      ]);
    }
    upd();
  }

  function vizGp(root) {
    const f = frame(root, 'The manager’s calculation', 'Company bought for 80, price now 200 (million).');
    const v = slider(f.ctr, { label: 'Value in four years', min: 100, max: 500, step: 10, value: 320, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'New management fee', min: 0, max: 0.02, step: 0.0025, value: 0.01, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'New share of profit', min: 0, max: 0.25, step: 0.05, value: 0.15, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Share of the 24 reinvested', min: 0, max: 1, step: 0.1, value: 0.5, format: p0 }, upd);
    function upd() {
      const inv = 24 * s.value, fee = 200 * m.value * 4, car = k.value * Math.max(0, v.value - 200 - fee), own = inv * v.value / 200, tot = 24 - inv + own + fee + car, m2 = Math.max(24, tot);
      f.plot.innerHTML = bars([{ label: 'Sale to a third party', off: 0, w: 100 * 24 / m2, color: MUTED, text: '24.0' }, { label: 'Kept in cash', off: 0, w: 100 * (24 - inv) / m2, color: C4, text: n1(24 - inv) }, { label: 'Value of the reinvestment', off: 100 * (24 - inv) / m2, w: 100 * own / m2, color: C1, text: n1(own) }, { label: 'New fees', off: 100 * (24 - inv + own) / m2, w: 100 * fee / m2, color: C2, text: n1(fee) }, { label: 'New share of profit', off: 100 * (24 - inv + own + fee) / m2, w: 100 * car / m2, color: C5 || C2, text: n1(car) }]);
      f.out.innerHTML = `<span>Continuation fund in total: <b>${n1(tot)}</b> against 24.0</span><span>Of which independent of success: <b>${n1(24 - inv + fee)}</b></span>`;
      explain(f.calc, [
        ['Present share of profit:', T`20\%\cdot(200 - 80) = 24`],
        ['New share of profit:', T`${P(k.value, 0)}\cdot\max(0, ${v.value} - 200 - ${F(fee, 0)}) = ${F(car, 1)}`],
        ['If the manager reinvests nothing, a continuation is worth at least as much as a sale even if the company fails. Only reinvestment creates something to lose. Therefore this figure is the most important one in the whole prospectus.', null],
      ]);
    }
    upd();
  }

  function vizAuc(root) {
    const f = frame(root, 'What does competition bring?', 'True value 210. Every bidder estimates it with an error, demands a margin and bids; the highest bid wins.');
    const n = slider(f.ctr, { label: 'Number of bidders', min: 1, max: 15, step: 1, value: 2, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Estimation error', min: 0.02, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Margin demanded', min: 0, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const R = rng(1201), A = []; for (let k = 1; k <= 15; k++) { let s = 0; for (let i = 0; i < 1500; i++) { let b = 0; for (let j = 0; j < k; j++) b = Math.max(b, 210 * (1 + e.value * normal(R)) * (1 - m.value)); s += b; } A.push([k, s / 1500]); }
      const x = A[n.value - 1][1];
      draw(f.plot, { height: 200, x: { domain: [1, 15], label: 'Bidders', format: n0 }, y: { domain: [Math.min(200, ...A.map(a => a[1])) * 0.96, Math.max(215, ...A.map(a => a[1])) * 1.03], label: 'Average price', format: n0 }, series: [{ type: 'hline', value: 210, color: MUTED }, { type: 'line', data: A, color: C1, width: 3 }, { type: 'points', data: [[n.value, x]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Average price: <b>${n0(x)}</b> (${h1(x / 210 - 1)} compared with the true value)</span><span>One more bidder: <b>${n.value < 15 ? s1(A[n.value][1] - x) : '0'}</b></span>`;
      explain(f.calc, [
        ['A single bidder on average:', T`210\cdot(1 - ${F(m.value, 2)}) = ${F(210 * (1 - m.value), 0)}`],
        ['The first additional bidders bring the most. With one buyer chosen by the manager, the selling investors bear the entire margin. An independent opinion on price is no substitute: it usually gives a broad range, and the actual price only has to lie within it.', null],
      ]);
    }
    upd();
  }

  function vizAlign(root) {
    const f = frame(root, 'What does the manager lose if things go wrong?', 'Transaction of 200; earned profit share of 24. New share of profit 15%.');
    const s = slider(f.ctr, { label: 'Share of the 24 reinvested', min: 0, max: 1, step: 0.1, value: 0.2, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Final value of the company', min: 0, max: 500, step: 10, value: 120, format: n0 }, upd);
    function upd() {
      const G = (x, q) => 24 * q * (x / 200 - 1) + 0.15 * Math.max(0, x - 200), X = linspace(0, 500, 50);
      draw(f.plot, { height: 210, x: { domain: [0, 500], label: 'Final value of the company', format: n0 }, y: { domain: [-28, 85], label: 'Gain or loss of the manager', format: n0 }, legend: [{ label: 'as chosen', color: C1 }, { label: 'nothing reinvested', color: C2 }, { label: 'everything reinvested', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, G(x, 0)]), color: C2, width: 2, dash: true }, { type: 'line', data: X.map(x => [x, G(x, 1)]), color: C4, width: 2, dash: true }, { type: 'line', data: X.map(x => [x, G(x, s.value)]), color: C1, width: 3 }, { type: 'points', data: [[v.value, G(v.value, s.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Result of the manager: <b>${s1(G(v.value, s.value))}</b></span><span>Result of the investors per 100: <b>${s0(v.value / 2 - 100)}</b> (before costs)</span>`;
      explain(f.calc, [
        ['Reinvested money:', T`24\cdot ${P(s.value, 0)}\cdot\left(\frac{${v.value}}{200} - 1\right) = ${F(24 * s.value * (v.value / 200 - 1), 1)}`],
        ['Without reinvestment the position is a free option: gains above, nothing below. Then a risky strategy is attractive to the manager even if it is bad for everyone else. It is therefore important whether really the earned share is reinvested, or a loan or waived fee is counted instead.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'Who decides well in ten days?', 'A thousand investors with different knowledge must judge whether the price is too low. In doubt they sell.');
    const d = slider(f.ctr, { label: 'Working days for the decision', min: 5, max: 40, step: 1, value: 10, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Analyst days available per investor on average', min: 2, max: 40, step: 1, value: 8, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Price below the true value', min: 0, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const R = rng(77); let roll = 0; for (let i = 0; i < 1000; i++) { const cap = a.value * Math.exp(0.8 * normal(R)), w = Math.min(cap, d.value), err = 0.35 / Math.sqrt(w), est = g.value + err * normal(R); if (est > 0.03 + 1.0 * err) roll++; }
      const sell = 1 - roll / 1000;
      f.plot.innerHTML = bars([{ label: 'Sell', off: 0, w: 100 * sell, color: C2, text: p0(sell) }, { label: 'Roll over', off: 0, w: 100 * (1 - sell), color: C1, text: p0(1 - sell) }]);
      f.out.innerHTML = `<span>Loss of the sellers: <b>${p0(g.value)}</b> of the value</span><span>Loss of all investors together: <b>${p1(sell * g.value)}</b></span>`;
      explain(f.calc, [
        ['Uncertainty of an estimate after w working days (assumption):', T`\frac{35\%}{\sqrt w},\ \text{after } ${d.value}:\ ${P(0.35 / Math.sqrt(d.value), 0)}`],
        ['In practice 80% to 90% of investors sell. This does not prove that the price is good. Whoever lacks time and staff cannot justify remaining, for that would be a new investment decision; selling needs no justification. The buyers, however, have had months.', null],
      ]);
    }
    upd();
  }

  function vizNav(root) {
    const f = frame(root, 'Price in relation to which value?', 'The price is compared with the reported net asset value of the last quarters.');
    const g = slider(f.ctr, { label: 'Quarterly growth of the true value', min: -0.05, max: 0.1, step: 0.005, value: 0.04, format: h1 }, upd);
    const l = slider(f.ctr, { label: 'Reported value lags by (quarters)', min: 0, max: 4, step: 1, value: 2, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Additional caution of the manager in the last two quarters', min: 0, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const X = Array.from({ length: 9 }, (_, i) => i - 8), V = t => 210 * (1 + g.value) ** t, N = t => V(t - l.value) * (t >= -1 ? 1 - c.value : 1), all = [...X.map(V), ...X.map(N)];
      draw(f.plot, { height: 200, x: { domain: [-8, 0], label: 'Quarters before the transaction', format: n0 }, y: { domain: [Math.min(...all) * 0.95, Math.max(...all) * 1.05], label: 'Value', format: n0 }, legend: [{ label: 'true value', color: MUTED }, { label: 'reported', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, V(t)]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: X.map(t => [t, N(t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Reported today: <b>${n0(N(0))}</b></span><span>“100% of net asset value” is thus only <b>${p0(N(0) / V(0))}</b> of the true value</span>`;
      explain(f.calc, [
        ['True:', T`210`],
        ['Reported:', T`\frac{210}{${F(1 + g.value, 3)}^{${l.value}}}\cdot(1 - ${F(c.value, 2)}) = ${F(N(0), 0)}`],
        ['The seller also supplies the yardstick by which the price is judged. Hence ask for the course of the valuation over at least four quarters, and why growth became slower shortly before the transaction.', null],
      ]);
    }
    upd();
  }

  function vizOne(root) {
    const f = frame(root, 'One company or several?', 'Distribution of the multiple after four years, 3,000 simulations.');
    const n = slider(f.ctr, { label: 'Companies in the continuation fund', min: 1, max: 12, step: 1, value: 1, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of a single company a year', min: 0.15, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.9, step: 0.1, value: 0.3, format: n1 }, upd);
    function upd() {
      const R = rng(55), A = []; for (let i = 0; i < 3000; i++) { const m = normal(R); let u = 0; for (let k = 0; k < n.value; k++) u += Math.exp((0.14 - s.value ** 2 / 2) * 4 + s.value * 2 * (Math.sqrt(r.value) * m + Math.sqrt(1 - r.value) * normal(R))); A.push(u / n.value); }
      const h = Array(30).fill(0); A.forEach(a => h[Math.min(29, Math.floor(a / 0.2))]++); const S = [...A].sort((a, b) => a - b);
      draw(f.plot, { height: 180, x: { domain: [0, 6], label: 'Multiple', format: n0 }, y: { domain: [0, Math.max(...h) / 3000 * 1.1], label: 'Share', format: p0 }, series: [{ type: 'line', data: h.map((c, i) => [0.1 + 0.2 * i, c / 3000]), color: C1, width: 3 }, { type: 'vline', value: 1, color: C2 }] });
      f.out.innerHTML = `<span>Loss: <b>${p0(A.filter(a => a < 1).length / 3000)}</b> of cases</span><span>Median: <b>${n2(S[1500])}</b></span><span>Average: <b>${n2(mean(A))}</b></span><span>Worst 5%: below <b>${n2(S[150])}</b></span>`;
      explain(f.calc, [
        ['The average is the same regardless of the number of companies; the probability of a loss is not. In the old fund the company was one of twelve. Whoever rolls over holds it alone, usually as a much larger share in the portfolio than before.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Good practice or warning sign?', 'Assess each statement from a prospectus.', [
    ['The manager reinvests the entire profit share after taxes.', 0, 'Part 3', ''],
    ['The lead buyer has promised 100 million to the manager’s next fund.', 1, 'Part 3', 'Stapling: the price may contain a favour.'],
    ['Investors receive the same data room as the buyers.', 0, 'Part 3', ''],
    ['Decision period of eight working days over the turn of the year.', 1, 'Part 3', ''],
    ['The price was determined by the manager; the opinion on its fairness was paid for depending on success.', 1, 'Part 3', ''],
    ['The advisory committee was consulted before a buyer was sought.', 0, 'Part 3', ''],
    ['Costs of the failed transaction are borne by the old fund alone.', 1, 'Part 3', ''],
  ], ['Good practice', 'Warning sign']);

  KT.chapter({
    id: 'caia2et/continuation', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'Continuation Funds',
    lead: 'A fund expires, but its best company is still growing. So the manager sells it, to a new fund that is also theirs. Everyone may benefit: some get cash, others remain on board. But the manager sits on both sides of the table, and that is where this chapter begins.',
    tex: T`\text{roll if } \htmlClass{c-beta}{g_{net}} > \htmlClass{c-prem}{r_{elsewhere}} + \text{risk}`,
    legend: [['c-beta', 'after the new fees'], ['c-prem', 'alternative']],
    story: [
      ['cv-str', '<rect x="8" y="14" width="40" height="36" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><rect x="72" y="14" width="40" height="36" rx="5" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><rect x="20" y="25" width="15" height="15" fill="currentColor"/><path d="M40 32 H84 M76 25 L84 32 L76 39" stroke="currentColor" stroke-width="4" fill="none"/>', 'Structure', 'From the old fund to the new'],
      ['cv-con', '<path d="M60 10 V54 M24 20 H96 M24 20 L14 42 H34 Z M96 20 L86 42 H106 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="12" r="8" fill="var(--hero-accent)"/>', 'Conflict of interest', 'Seller and buyer at once'],
      ['cv-pri', '<path d="M60 8 V30 M60 30 L24 54 M60 30 L96 54" stroke="currentColor" stroke-width="5" fill="none"/><circle cx="24" cy="54" r="7" fill="currentColor"/><circle cx="96" cy="54" r="7" fill="var(--hero-accent)"/>', 'Price and choices', 'Sell or roll over'],
      ['cv-evi', '<path d="M12 54 H108" stroke="currentColor" stroke-width="4"/><rect x="26" y="36" width="20" height="16" fill="currentColor" opacity=".5"/><rect x="54" y="26" width="20" height="26" fill="currentColor" opacity=".75"/><rect x="82" y="8" width="20" height="44" fill="var(--hero-accent)"/>', 'Evidence', 'A market in rapid growth'],
    ],
    secs: [
      ['cv-theory', '0. Theory', 'Why does anyone sell to themselves?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Secondary market</b><p>Market in which existing fund shares or companies held by funds are sold.</p></div>
<div><b>LP-led transaction</b><p>An investor sells its fund share.</p></div>
<div><b>GP-led transaction</b><p>The manager starts a transaction with assets of its own fund.</p></div>
<div><b>Continuation fund</b><p>New fund of the same manager that buys one or several companies from the old one.</p></div>
<div><b>Rollover</b><p>The investor exchanges the old share for one in the new fund.</p></div>
<div><b>Advisory committee (LPAC)</b><p>Representatives of the investors who deal with conflicts of interest.</p></div>
<div><b>Fairness opinion</b><p>Statement by an independent expert on whether the price lies in a reasonable range.</p></div>
<div><b>Stapling</b><p>The buyer simultaneously promises money for the manager’s next fund.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first secondary buyers appeared in the 1980s and bought shares from investors who needed money. For a long time a transaction started by the manager was regarded as an admission of failure: a “zombie fund” with unsaleable leftovers. Around 2020 this was reversed: managers began to transfer their <b>best</b> companies, because the pandemic had closed the exits and nobody wanted to sell the winners at a low price. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: separating the calendar from the company</h3>
<p>A fund runs for ten years because contracts need an end, not because companies are finished after ten years. The continuation fund separates the two: whoever wants money is paid, whoever is patient remains. So far, so sensible.</p>
<p>The difficulty is information. In a normal sale George Akerlof’s suspicion protects the buyer: “Why is the seller, who knows more, selling?” Here the manager stays on board. This <b>reassures the buyer</b>, but should <b>worry the seller</b>: if the best-informed person wants to stay, the price is perhaps too low.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Investors have a real choice.</b> This requires time, data and staff. Small institutions often lack all three.</p>
<p><b>2. The last net asset value is a fair starting point.</b> It is determined by the manager, who also initiates the transaction.</p>
<p><b>3. The manager is needed for further growth.</b> If any other owner could do it as well, an ordinary sale would be cleaner.</p>
<p><b>4. Reinvested money is really at risk.</b> Only then does the manager share losses as well.</p>
</div>`],
      ['cv-str', '1. Structure', 'From the old fund to the new', T`
<deal cv>
<h3>Procedure</h3>
<ol>
<li>The manager selects the company and hires an adviser.</li>
<li>The manager informs the advisory committee and discloses the conflicts.</li>
<li>Bids are solicited; a <b>lead buyer</b> determines price and conditions.</li>
<li>An independent expert gives an opinion on the price.</li>
<li>All investors receive the documents; the election period begins.</li>
<li>Each investor chooses: sell or roll over.</li>
<li>Closing: the new fund buys the company, the old one pays out.</li>
</ol>
<table class="t"><thead><tr><th>Party</th><th>Advantage</th><th>Disadvantage</th></tr></thead><tbody>
<tr><td><b>Selling investor</b></td><td>cash now</td><td>may be giving away growth</td></tr>
<tr><td><b>Remaining investor</b></td><td>keeps a good company</td><td>new fees, single risk, longer tie-up</td></tr>
<tr><td><b>New investor</b></td><td>known company, known manager, short J-curve</td><td>concentration, less information than the manager</td></tr>
<tr><td><b>Manager</b></td><td>profit share, new fees, more time</td><td>reputation if it goes wrong</td></tr>
</tbody></table>
<viz vizOne>
<p>There are other ways out too: extending the old fund, a loan on fund assets, partial sale, stock market launch. A continuation fund should be compared with them, not only with an immediate sale. Exits are the subject of <a href="#/caia1pe/exit">Private Equity: Exits</a>.</p>`],
      ['cv-con', '2. Conflict of interest', 'Seller and buyer at once', T`
<table class="t"><thead><tr><th>Interest of the manager</th><th>Pushes the price</th></tr></thead><tbody>
<tr><td>profit share on the old fund</td><td>up</td></tr>
<tr><td>new profit share starts at the transaction price</td><td>down</td></tr>
<tr><td>new management fee based on the price</td><td>up</td></tr>
<tr><td>goodwill of buyers who are to invest in the next fund</td><td>down</td></tr>
<tr><td>quick, certain transaction</td><td>down</td></tr>
</tbody></table>
<viz vizPrice>
<viz vizGp>
<viz vizAlign>
<p>A halved fee rate is not always a halved fee: 2% on a cost of 80 is 1.6; 1% on a price of 200 is 2.0. <b>Always calculate in currency.</b></p>`],
      ['cv-pri', '3. Price and choices', 'Sell or roll over?', T`
<viz vizSell>
<h3>How is the price determined?</h3>
<viz vizAuc>
<viz vizNav>
<h3>The choice under time pressure</h3>
<viz vizTime>
<h3>Guidance by the investors’ association</h3>
<p>The Institutional Limited Partners Association (ILPA) published guidance in May 2023 and replaced it in autumn 2026. According to published summaries the most important points are:</p>
<table class="t"><thead><tr><th>Element</th><th>2023</th><th>2026</th></tr></thead><tbody>
<tr><td>Time for the election</td><td>at least 30 calendar or 20 working days</td><td>at least 20 full working days</td></tr>
<tr><td>Advisory committee</td><td>waives the conflict</td><td>judges its disclosure and handling; meeting with 10 working days’ notice</td></tr>
<tr><td>Price</td><td>competition, fairness opinion</td><td>targeted procedure also possible, if justified</td></tr>
<tr><td>Remaining on old terms (status quo option)</td><td>should be offered</td><td>largely dropped; modelled comparison instead</td></tr>
<tr><td>Profit share</td><td>manager should reinvest it</td><td>considerable part after taxes</td></tr>
</tbody></table>
<p>For the examination: the article in the curriculum may rest on the earlier version. Know the principles, not only the number of days.</p>
<viz vizCase>`],
      ['cv-evi', '4. Evidence', 'A market in rapid growth', T`
<table class="t"><thead><tr><th>Figure</th><th>Value</th><th>Meaning</th></tr></thead><tbody>
<tr><td>Secondary market 2025</td><td>about 226 billion US dollars</td><td>record; more than double that of a few years earlier</td></tr>
<tr><td>of which led by managers</td><td>about 47%</td><td>no longer an exception</td></tr>
<tr><td>First half of 2026</td><td>about 121 billion, 65 of them led by managers</td><td>of these about 86% continuation funds</td></tr>
<tr><td>Investors who sell</td><td>83% to 92%, depending on the source</td><td>says something about time and capacity, not about the price alone</td></tr>
</tbody></table>
<p>(Figures from publications by advisers and the CFA Institute; advisers earn money from such transactions.)</p>
<h3>What do we know about returns?</h3>
<p>Not much yet. Most continuation funds are younger than five years, their values are reported by the managers, and early sales are more frequent for successful companies. Early results looking good are therefore to be expected in <b>every</b> case. Three cautious statements are possible:</p>
<ul>
<li>Losses seem to have been rarer so far than in ordinary buyout funds, as good companies were chosen.</li>
<li>Dispersion within single-company funds is large.</li>
<li>Whether the sellers received a fair price can only be judged when the companies are finally sold.</li>
</ul>
<h3>Consequences for the entire portfolio</h3>
<p>Continuation funds lengthen actual holding periods. Whoever plans distributions using old data therefore expects money too soon (<a href="#/caia2et/tarevisited">Takahashi and Alexander Revisited</a>). And an apparent distribution that is immediately rolled over is not one.</p>`],
      ['cv-prac', 'In practice', 'Twenty working days in the life of an investor', T`
<ol class="steps">
<li><b>Day 1: Register</b><span class="who">analyst</span><p>Deadline, share, present value, contact at the manager. Is anyone from our side on the advisory committee?</p></li>
<li><b>Day 2 to 4: Why now?</b><span class="who">analyst</span><p>Compare with alternatives: extension, sale, stock market launch. Which was examined, and why rejected?</p></li>
<li><b>Day 4 to 8: Price</b><span class="who">valuation team</span><p>Reported values of eight quarters, own multiple, number of bidders, opinion and who paid for it.</p></li>
<li><b>Day 8 to 11: Terms</b><span class="who">lawyer</span><p>Fees in currency, profit share, reinvestment, stapling, cost allocation, term.</p></li>
<li><b>Day 11 to 14: Calculation</b><span class="who">analyst</span><p>Break-even growth and three scenarios; compare with one’s own plan for the company.</p></li>
<li><b>Day 14 to 16: Portfolio</b><span class="who">chief investment officer</span><p>Do we need the money? How large would the single risk be? Partial sale possible?</p></li>
<li><b>Day 17 to 18: Decision</b><span class="who">committee</span><p>In writing with reasons, also in the case of a sale. “No time” is not a reason but a fault of organisation.</p></li>
<li><b>Afterwards</b><span class="who">archive</span><p>Record the later exit price. After ten transactions you know which manager is fair.</p></li>
</ol>`],
    ],
    deals: {
      cv: { w: 740, h: 270, aria: 'Continuation fund', nodes: { L: { x: 95, y: 65, label: 'Old investors', sub: 'sell or roll over', kind: 'me', w: 150 }, O: { x: 380, y: 65, label: 'Old fund', kind: 'bank', w: 120 }, N: { x: 380, y: 205, label: 'Continuation fund', sub: 'same manager', kind: 'bank', w: 160 }, S: { x: 645, y: 205, label: 'Secondary buyers', sub: 'new money', kind: 'mkt', w: 150 }, G: { x: 645, y: 65, label: 'Manager', sub: 'on both sides', kind: 'mkt', w: 130 } }, edges: [{ from: 'O', to: 'L', label: 'cash', color: 'c1' }, { from: 'O', to: 'N', label: 'company', color: 'c4', lane: 1 }, { from: 'N', to: 'O', label: 'price', color: 'c1', lane: 1 }, { from: 'S', to: 'N', label: 'capital', color: 'c1' }, { from: 'L', to: 'N', label: 'rollover', color: 'c5', dash: true }, { from: 'G', to: 'O', label: 'manages', color: 'c2' }], caption: 'The manager sells on behalf of the upper fund and buys on behalf of the lower one.' },
    },
    viz: { vizOne, vizPrice, vizGp, vizAlign, vizSell, vizAuc, vizNav, vizTime, vizCase },
    qa: [
      ['Name three conditions under which you would accept a continuation fund as an investor.', 'A price found in genuine competition, or a justified targeted procedure with an independent opinion. Reinvestment of a considerable part of the profit share by the manager, so that losses are borne as well. Sufficient time and the same information as the buyers. In addition, promises for the next fund should be absent or fully disclosed.', ['price finding', 'reinvestment', 'time and information']],
      ['When does a continuation fund benefit all parties?', 'If the company really needs more time and capital, the price arose in competition and the manager leaves considerable own money at risk. Investors in need of cash are paid, patient ones keep their share, new investors buy a known company with a short J-curve, and the manager can complete the plan.', ['need for time', 'fair price', 'aligned interests']],
      ['Why does the manager’s remaining on board reassure buyers but worry sellers?', 'The manager knows most about the company. If they stay and reinvest, they consider the price favourable from a buyer’s viewpoint. For buyers this is a positive signal about quality. For sellers it is the opposite: the best-informed person prefers to hold the company at this price rather than to sell.', ['information advantage', 'signal of quality', 'signal about the price']],
      ['Why do most investors sell, and what does this say about the price?', 'Little time, few analysts, need for liquidity and the fact that rolling over is a new investment decision needing approval make selling the easy way. The high selling rate is therefore no proof of an attractive price. It may even be an advantage for informed buyers.', ['capacity', 'default', 'no proof']],
      ['How do the fees of a continuation fund affect the decision to roll over?', 'A new management fee, often on the higher transaction price, and a new share of profit are due. The company must therefore grow faster than the alternative investment; the break-even should be calculated in currency. In addition there is the concentrated risk of a single company, for which further compensation is needed.', ['new basis', 'break-even', 'single risk']],
    ],
    probs: [
      ['Sell or roll over (5 points)', 'Share worth 180. Sale and reinvestment at 9% for four years. Rollover: 1% fee a year on 180 (deducted at the end), 15% of profit, company growth of 15%. Final amounts? Break-even growth?', [
        ['Sale', T`$$180\cdot 1.09^4 = 254.1$$`],
        ['Rollover before the profit share', T`$$180\cdot 1.15^4 - 7.2 = 307.6$$`],
        ['After the profit share', T`$$307.6 - 0.15\cdot 127.6 = 288.5$$`],
        ['Break-even', T`$$\frac{180 + 74.1/0.85 + 7.2}{180} = 1.524\ \Rightarrow\ 11.1\%\ \text{a year}$$`]]],
      ['Manager’s calculation (4 points)', 'Purchase price 80, transaction at 200, 20% share of profit. Continuation: 1% fee on 200, 15% of profit, value of 320 in four years; half of the present profit share is reinvested. Compare with a sale to third parties.', [
        ['Now', T`$$0.2\cdot 120 = 24$$`],
        ['New fees and profit share', T`$$8 + 0.15\cdot 112 = 24.8$$`],
        ['Reinvested', T`$$12\cdot 320/200 = 19.2$$`],
        ['Total', T`$$12 + 19.2 + 24.8 = 56\ \text{against } 24$$`]]],
      ['Price (3 points)', 'The company is worth 210 but is transferred at 195. Purchase price 80, 20% share of profit. How much do the investors as a whole lose if everyone sells? How much does the manager lose now?', [
        ['Investors', T`$$0.8\cdot 15 = 12$$`],
        ['Manager', T`$$0.2\cdot 15 = 3$$`],
        ['Interpretation', 'The new profit share brings back 2.25 of these 3, with a rate of 15%.']]],
      ['Fee basis (2 points)', 'The old fund charges 2% on a cost of 80, the new one 1.25% on 200. Fee in currency?', [
        ['Old', T`$$1.6$$`],
        ['New', T`$$2.5\ \Rightarrow\ +56\%$$`]]],
      ['Valuation (3 points)', 'The true value of 210 has been growing at 4% a quarter; the reported value lags two quarters behind and was additionally reduced by 5%. Reported value? What does “price at 102% of net asset value” mean?', [
        ['Reported', T`$$210/1.04^2\cdot 0.95 = 184.4$$`],
        ['Price', T`$$1.02\cdot 184.4 = 188.1$$`],
        ['Relative to the true value', T`$$89.6\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> <b>Kestrel Capital</b> wants to transfer its laboratory chain from Fund IV (term ending in 8 months) into a continuation fund. Cost 60, price 180 million, equal to 101% of the last net asset value. That value has not changed for three quarters, although EBITDA rose by 14%. Kestrel’s share of profit in Fund IV is 20%.</p><p>A single buyer was approached: a secondary fund that has also promised 75 million to Kestrel’s Fund VI. The fairness opinion gives a range of 170 to 225 million. The new fund charges 1.25% on 180 million and 15% of profit; Kestrel reinvests 6 million. The election period is 12 working days.</p><p>The pension fund <b>Norwick</b> has a share worth 9 million after costs. If it sells, it expects 8% a year elsewhere.</p>',
    mcq: [
      ['Kestrel’s share of profit from the transaction (hurdle fulfilled):', ['24 million', '36 million', '12 million', '18 million'], 0, '20% · 120.'],
      ['Which part of it is reinvested?', ['25%', '100%', '50%', '6%'], 0, '6 / 24.'],
      ['The yearly management fee of the new fund:', ['2.25 million', '0.75 million', '1.80 million', '1.25 million'], 0, '1.25% · 180.'],
      ['Compared with 2% on the cost in the old fund, this is:', ['higher by about 88%', 'lower', 'exactly the same', 'higher by 10%'], 0, '2.25 against 1.20.'],
      ['The unchanged net asset value over three quarters is:', ['a reason to doubt the yardstick “101%”', 'proof of a fair price', 'irrelevant for sellers', 'an advantage for sellers'], 0, 'If EBITDA rose by 14%, the value should have changed. 101% of a stale value may be far below the true one.'],
      ['The buyer’s promise for Fund VI is called:', ['stapling', 'rollover', 'clawback', 'status quo option'], 0, 'The purchase is linked to a commitment to the next fund. This mixes two different interests.'],
      ['It could tempt Kestrel to:', ['accept a lower price', 'demand a higher price', 'waive all fees', 'pay out sellers twice'], 0, 'Kestrel gains from the 75 million commitment, the sellers bear the disadvantage of a low price.'],
      ['The fairness opinion says about the price:', ['only that it lies in a broad range, near the lower end', 'that it is the best possible', 'that several bidders competed', 'that it equals the true value'], 0, 'Such an opinion says “not unfair”, not “best”. 180 lies in the lowest quarter of the range of 170 to 225.'],
      ['The election period of 12 working days is:', ['shorter than recommended by the investors’ association', 'as recommended', 'longer than usual', 'irrelevant for small investors'], 0, 'At least 20 working days.'],
      ['Norwick’s 9 million, if sold, will be after four years:', ['12.2 million', '11.9 million', '9.7 million', '13.2 million'], 0, '9 · 1.08⁴.'],
      ['If the company grows at 8% a year, for Norwick it is better to:', ['sell, because of the new fees and the single risk', 'roll over', 'both are the same', 'cannot be calculated'], 0, 'After a fee of 1.25% and 15% carry less than 8% remains, for the risk of a single company. Elsewhere the same 8% is obtained diversified.'],
      ['The most useful demand of the advisory committee:', ['further bidders, longer period and higher reinvestment', 'a lower price', 'a faster closing', 'confidentiality towards the investors'], 0, 'Competition reveals the price, time permits an examination, and one’s own money shows whether the manager believes in the company.'],
    ],
    sum: {
      formulas: [['sell', T`$W(1 + r)^n$`, ''], ['roll over', T`$V - c\,\max(0, V - W),\ V = W(1+g)^n - \text{fees}$`, ''], ['fee', 'rate × basis', 'compare in currency'], ['effect of the price on the manager', 'old rate now − new rate later', 'without fees and goodwill']],
      mistakes: [['90% sell, so the price is good.', 'Time and capacity.'], ['Fairness opinion = market price.', 'Only a range.'], ['Half the rate = half the fee.', 'The basis has risen.'], ['The manager stays, so I can sell calmly.', 'For sellers this is a warning.']],
      terms: [['GP-led', 'transaction started by the manager'], ['rollover', 'exchange into the new fund'], ['LPAC', 'advisory committee of the investors'], ['stapling', 'link with a promise for the next fund'], ['lead buyer', 'negotiates price and terms'], ['status quo option', 'remaining on the old conditions'], ['zombie fund', 'expired fund that merely earns fees']],
      goals: [['Structure', '<a href="#cv-str">Part 1</a>, T2'], ['Conflict of interest', '<a href="#cv-con">Part 2</a>, T3, P2–P4'], ['Price and choices', '<a href="#cv-pri">Part 3</a>, T1, T5, P1, P5'], ['Evidence', '<a href="#cv-evi">Part 4</a>, T4']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2et/valuepe">Value Creation in Private Equity</a>. Next: <a href="#/caia2et/size">Size, Scope and Speed</a>.',
    },
    defs: { W: ['Value of the share at the transaction price', ''], V: ['Value after management fees', ''], r: ['Return elsewhere', ''], n: ['Years', ''], g: ['Gross growth a year', ''], c: ['New share of profit', ''], gn: ['Growth after all costs', ''], re: ['Return of the alternative', ''], w: ['Working days', ''] },
    symbols: [['W', 'W'], ['V', 'V'], ['r', 'r'], ['n', 'n'], ['g', 'g'], ['c', 'c'], ['g_{net}', 'gn'], [T`r_{elsewhere}`, 're'], ['w', 'w']],
    terms: [['J-curve', 'Typical course of a fund: first losses through fees, later gains.'], ['net asset value', 'Value of all assets minus liabilities, as reported.'], ['data room', 'Collection of documents for examining a company.'], ['hurdle', 'Minimum return for investors before the manager shares in the profit.'], ['secondary buyers', 'Funds specialised in buying existing shares.'], ['election period', 'Time in which each investor chooses.']],
  });
})();
