/* CFA Level I 2027 · Equities · Module 4: Sources of Equity Returns
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, bars, table, F, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizThree(root) {
    const f = frame(root, 'What remains of the multiple in the long run?', 'The return of a share has three sources. A change of the P/E happens once, dividends and growth arrive every year.');
    const d = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.07, step: 0.005, value: 0.03, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'EPS growth a year', min: -0.03, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'P/E at the end (now 15)', min: 8, max: 30, step: 0.5, value: 11, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 30, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const me = N => (m.value / 15) ** (1 / N) - 1, tot = N => (1 + g.value) * (1 + me(N)) - 1 + d.value, G = linspace(1, 30, 120), a = me(n.value), t = tot(n.value);
      const top = Math.min(1.2, Math.max(0.2, ...G.map(tot))), lo = Math.max(-0.6, Math.min(-0.05, ...G.map(tot)));
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [1, 30], label: 'Holding period, years', format: n0, ticks: [1, 5, 10, 15, 20, 25, 30] }, y: { domain: [lo * 1.05, top * 1.05], label: 'Return a year', format: p0 }, legend: [{ label: 'total return', color: C1 }, { label: 'dividend + growth only', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: d.value + g.value, color: C3 }, { type: 'line', data: G.map(N => [N, tot(N)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, t]], color: C2, r: 7 }] });
      const k = 100 * 0.45 / Math.max(0.25, Math.abs(a), g.value);
      f.plot.insertAdjacentHTML('beforeend', bars([['Dividend', d.value, C3], ['EPS growth', g.value, C1], ['Change of the multiple', a, C4]].map(([l, v, c]) => ({ label: l, off: 50 + Math.min(0, v) * k, w: Math.abs(v) * k, color: c, text: p1(v) }))));
      f.out.innerHTML = `<span>Total return: <b>${p1(t)}</b> a year</span><span>Effect of the multiple a year: <b>${p1(a)}</b></span>`;
      explain(f.calc, [
        ['Yearly effect of the change of the multiple:', T`\left(\frac{${F(m.value, 1)}}{15}\right)^{1/${n.value}} - 1 = ${P(a, 2)}`],
        ['Return from the price: earnings and the multiple are multiplied:', T`(1 ${g.value < 0 ? '-' : '+'} ${F(Math.abs(g.value), 3)})(1 ${a < 0 ? '-' : '+'} ${F(Math.abs(a), 4)}) - 1 = ${P((1 + g.value) * (1 + a) - 1, 2)}`],
        ['The dividend is added:', T`${PP((1 + g.value) * (1 + a) - 1, 2)} + ${P(d.value, 1)} = ${P(t, 2)}`],
        ['Over one year the mood of the market decides, over thirty years the company.', null],
      ]);
    }
    upd();
  }

  function vizEps(root) {
    const f = frame(root, 'When does a buyback increase EPS?', 'Profit 100, 50 shares, price 40, so EPS is 2.00 and P/E is 20. The company buys back shares from a loan.');
    const r = slider(f.ctr, { label: 'Interest rate of the loan', min: 0.01, max: 0.12, step: 0.0025, value: 0.04, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.4, step: 0.05, value: 0.25, format: p0 }, upd);
    const L = slider(f.ctr, { label: 'Amount of the loan', min: 0, max: 1000, step: 50, value: 200, format: n0 }, upd);
    function upd() {
      const at = r.value * (1 - t.value), e = b => (100 - b * at) / (50 - b / 40), v = e(L.value), G = linspace(0, 1000, 60);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 1000], label: 'Loan spent on the buyback', format: n0 }, y: { domain: [Math.min(1.2, ...G.map(e)) * 0.98, Math.max(2.6, ...G.map(e)) * 1.02], label: 'EPS', format: n2 }, legend: [{ label: 'EPS after the buyback', color: C1 }, { label: 'without it', color: MUTED }], series: [{ type: 'hline', value: 2, color: MUTED }, { type: 'line', data: G.map(b => [b, e(b)]), color: at < 0.05 ? C1 : C2, width: 3 }, { type: 'points', data: [[L.value, v]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>EPS: <b>${n2(v)}</b> (${v >= 2 ? '+' : '−'}${p1(Math.abs(v / 2 - 1))})</span><span>After-tax cost of the loan: <b>${p2(at)}</b>, earnings yield: <b>5.00%</b></span><span>Interest coverage: <b>${L.value ? n1(100 / (1 - t.value) / (L.value * r.value)) + ' times' : 'no loan'}</b></span>`;
      explain(f.calc, [
        ['After-tax interest of the loan:', T`${F(L.value, 0)}\cdot ${P(r.value, 2)}\cdot(1 - ${F(t.value, 2)}) = ${F(L.value * at)}`],
        ['Shares bought back:', T`\frac{${F(L.value, 0)}}{40} = ${F(L.value / 40, 2)}`],
        ['New EPS:', T`\frac{100 - ${F(L.value * at)}}{50 - ${F(L.value / 40, 2)}} = ${F(v, 3)}`],
        ['The rule: EPS rises if the after-tax cost of the loan is below the earnings yield E/P = 2/40 = 5%. This is arithmetic, not value creation: meanwhile the company has more debt, and its share has become riskier.', null],
      ]);
    }
    upd();
  }

  function vizFair(root) {
    const f = frame(root, 'Who gains if the company buys back at the wrong price?', 'The share is really worth 100. There are 100 shares, the company spends money on a buyback. Some owners sell, others stay.');
    const p = slider(f.ctr, { label: 'Price of the buyback', min: 50, max: 180, step: 5, value: 130, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Amount spent', min: 0, max: 4000, step: 250, value: 2000, format: n0 }, upd);
    function upd() {
      const V = (q, b) => (10000 - b) / (100 - b / q), v = V(p.value, s.value), k = s.value / p.value, gs = k * (p.value - 100), G = linspace(50, 180, 100);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [50, 180], label: 'Price paid by the company', format: n0 }, y: { domain: [50, 170], label: 'True value of a remaining share', format: n0 }, legend: [{ label: 'value for those who stay', color: C1 }, { label: 'original value', color: MUTED }], series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: G.map(q => [q, V(q, s.value)]).filter(z => z[1] > 0 && z[1] < 175), color: C1, width: 3 }, ...(v < 175 && v > 0 ? [{ type: 'points', data: [[p.value, v]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Value of a share for those who stay: <b>${n1(v)}</b></span><span>The sellers together ${gs >= 0 ? 'gain' : 'lose'}: <b>${n0(Math.abs(gs))}</b></span><span>Those who stay ${gs > 0 ? 'lose' : 'gain'}: <b>${n0(Math.abs(gs))}</b></span>`;
      explain(f.calc, [
        ['Number of shares bought back:', T`\frac{${F(s.value, 0)}}{${p.value}} = ${F(k, 2)}`],
        ['Value of the company after spending the money, divided among the remaining shares:', T`\frac{10{,}000 - ${F(s.value, 0)}}{100 - ${F(k, 2)}} = ${F(v, 2)}`],
        ['The sellers receive this much more or less than the true value:', T`${F(k, 2)}\cdot(${p.value} - 100) = ${F(gs, 0)}`],
        ['A buyback creates no value on its own, but moves it. Good for those who stay only if the company buys below the true value.', null],
      ]);
    }
    upd();
  }

  function vizReinv(root) {
    const f = frame(root, 'The dividend that seemed small', 'We invest 100. The price rises by a certain percentage every year, and the share also pays a dividend. Do we spend it or reinvest it?');
    const g = slider(f.ctr, { label: 'Price growth a year', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.07, step: 0.005, value: 0.035, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Tax on dividends', min: 0, max: 0.4, step: 0.05, value: 0.15, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 5, max: 40, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const net = d.value * (1 - t.value), a = y => 100 * (1 + g.value) ** y, b = y => 100 * ((1 + g.value) * (1 + net)) ** y, G = linspace(0, n.value, 80), A = a(n.value), B = b(n.value);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, n.value], label: 'Years', format: n0 }, y: { domain: [0, Math.max(200, B) * 1.05], label: 'Wealth', format: n0 }, legend: [{ label: 'total return, reinvested', color: C1 }, { label: 'price only', color: C4 }], series: [{ type: 'line', data: G.map(y => [y, b(y)]), color: C1, width: 3 }, { type: 'line', data: G.map(y => [y, a(y)]), color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Price only: <b>${n0(A)}</b></span><span>With reinvested dividends: <b>${n0(B)}</b></span><span>Part of the final gain due to dividends: <b>${B > 100 ? p0((B - A) / (B - 100)) : '0%'}</b></span>`;
      explain(f.calc, [
        ['Dividend after tax:', T`${P(d.value, 1)}\cdot(1 - ${F(t.value, 2)}) = ${P(net, 2)}`],
        ['Growth of the price and growth of the number of shares are multiplied every year:', T`${F(1 + g.value, 3)}\cdot ${F(1 + net, 5)} - 1 = ${P((1 + g.value) * (1 + net) - 1, 2)}`],
        ['At the end:', T`100\cdot ${F((1 + g.value) * (1 + net), 5)}^{${n.value}} = ${F(B, 1)}`],
      ]);
    }
    upd();
  }

  function vizDates(root) {
    caseLab(root, 'Who receives the dividend?', 'Settlement takes one working day (T+1). The record date is Wednesday, which is also the ex-dividend date. The payment date is three weeks later.', [
      ['You buy the share on Tuesday.', 0, 'You receive it.', 'The trade settles on Wednesday, so on the record date you are already in the register. Tuesday is the last day with the dividend.', ['I receive it', 'I do not']],
      ['You buy the share on Wednesday morning, before the opening auction.', 1, 'You do not.', 'Wednesday is the ex-date: from now on the share trades without the dividend. The dividend goes to the seller, and you pay a correspondingly lower price.', ['I receive it', 'I do not']],
      ['You bought it a year ago, and sell it on Wednesday.', 0, 'You receive it.', 'You sold without the dividend, so the dividend remains yours.', ['I receive it', 'I do not']],
      ['You bought it a year ago, and sell it on Tuesday.', 1, 'You do not.', 'The buyer gets it, but has paid for it: the price on Tuesday still contained the dividend.', ['I receive it', 'I do not']],
      ['You own it on the record date, and sell it before the payment date.', 0, 'You receive it.', 'The payment date is only a technical date, the right was fixed on the record date.', ['I receive it', 'I do not']],
      ['The same share, but on a market with T+2 settlement. When is the ex-date?', 0, 'One working day before the record date.', 'A purchase on Tuesday would settle only on Thursday, so Tuesday is already the ex-date.', ['Tuesday', 'Wednesday']],
    ]);
  }

  KT.chapter({
    id: 'cfa1eq27/sources',
    kicker: 'CFA Level I 2027 · Equities · Module 4',
    title: 'Sources of Equity Returns',
    lead: 'A share can make you richer in only three ways: the company pays you, it earns more, or the market is willing to pay more for the same profit. The first two come from the company, the third from the mood of others. In this module we separate them, and find out whether a dividend, a buyback or a split really gives us anything.',
    tex: T`1 + R_{price} = (1 + \htmlClass{c-beta}{g_{EPS}})(1 + \htmlClass{c-prem}{\Delta P/E}),\qquad R\approx\text{dividend yield} + R_{price}`,
    legend: [['c-beta', 'the company earns more'], ['c-prem', 'the market pays more for it']],
    story: [
      ['sr-three', '<rect x="30" y="38" width="60" height="16" fill="none" stroke="currentColor" stroke-width="3"/><rect x="30" y="20" width="60" height="16" fill="currentColor" opacity=".5"/><rect x="30" y="6" width="60" height="12" fill="var(--hero-accent)"/>', 'Three sources', 'Dividend, growth, mood'],
      ['sr-pay', '<circle cx="34" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M56 24 H80 M74 18 L81 24 L74 30" stroke="var(--hero-accent)" stroke-width="4" fill="none"/><path d="M80 42 H56 M62 36 L55 42 L62 48" stroke="currentColor" stroke-width="3" fill="none"/><path d="M92 14 V50 M104 14 V50" stroke="currentColor" stroke-width="3"/>', 'Payout', 'Dividend or buyback?'],
      ['sr-eps', '<path d="M10 54 H112" stroke="currentColor" stroke-width="3"/><path d="M14 40 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/><path d="M14 40 L104 14" stroke="var(--hero-accent)" stroke-width="4"/><path d="M14 40 L104 50" stroke="currentColor" stroke-width="3"/>', 'EPS', 'Growth or make-up?'],
      ['sr-date', '<rect x="22" y="12" width="76" height="44" fill="none" stroke="currentColor" stroke-width="3"/><path d="M22 24 H98 M40 6 V16 M80 6 V16" stroke="currentColor" stroke-width="3"/><rect x="54" y="32" width="14" height="14" fill="var(--hero-accent)"/>', 'Dates', 'Until when should you buy?'],
    ],
    secs: [
      ['sr-theory', 'Theory', 'Theory: where does the money come from?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Dividend</b><p>The company pays money to its owners.</p></div>
<div><b>Buyback</b><p>The company buys its own shares.</p></div>
<div><b>Share split</b><p>More pieces, same total value.</p></div>
<div><b>EPS</b><p>Earnings per share.</p></div>
<div><b>P/E</b><p>How many years’ profit the market pays for the share.</p></div>
<div><b>Earnings yield</b><p>E/P, the inverse of the P/E.</p></div>
<div><b>Payout ratio</b><p>Dividend divided by earnings.</p></div>
<div><b>Ex-dividend date</b><p>From this day on the share trades without the dividend.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1961 <b>Merton Miller</b> and <b>Franco Modigliani</b> outraged the financial world with the claim that dividends do not matter. If the investment plan of the company is given, the dividend paid today is simply missing from the value of the company: the owner has moved money from one pocket to the other. Miller later explained it with a pizza: it does not become more if it is cut into eight slices instead of four. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: value comes from the business, not from the form of payment</h3>
<p>Payout only creates value if it changes something: tax, information, or the possibility that the management wastes the money.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Total return assumes immediate and free reinvestment.</b> With taxes the investor gets less.</p>
<p><b>2. Irrelevance assumes an unchanged investment plan.</b> If the company gives up a good project for the sake of the dividend, it destroys value.</p>
<p><b>3. The price of the buyback is close to the true value.</b> Above it the sellers gain at the expense of those who stay.</p>
<p><b>4. EPS is comparable over time.</b> After a split earlier data have to be adjusted.</p>
</div>`],
      ['sr-three', 'Three sources', 'Three sources of the return', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Decomposition</span>$$\footnotesize R\approx\frac{D}{P} + g_{EPS} + \Delta(P/E)$$</div><div class="fcard"><span class="flabel">Chaining several periods</span>$$1 + R = \prod_t\frac{P_t + D_t}{P_{t-1}}$$</div></div>
<details class="derive"><summary>Where does it come from?</summary><p>The price is the product of the multiple and earnings: $P = (P/E)\cdot E$. So the ratio of the new and the old price is $(1 + g_{EPS})(1 + \Delta(P/E))$. For small changes the product of the two can be neglected, and the return is the sum of the growth rates plus the dividend yield.</p></details>
<viz three>
<viz reinv>`],
      ['sr-pay', 'Payout', 'Dividend, buyback, split', T`
<table class="t"><tr><th></th><th>Dividend</th><th>Buyback</th></tr>
<tr><td>Flexibility</td><td>cutting it is a bad signal</td><td>easy to stop</td></tr>
<tr><td>Who receives it?</td><td>everybody</td><td>those who sell</td></tr>
<tr><td>Tax</td><td>immediately</td><td>at sale, on the gain</td></tr>
<tr><td>Danger</td><td>commitment even in a bad year</td><td>the company buys at too high a price</td></tr></table>
<p><b>Methods of buyback:</b> open market; fixed-price tender offer; Dutch auction, where owners say at what price they would sell; direct agreement with a large owner.</p>
<p><b>Reasons why payout matters after all:</b> tax; <b>signalling</b>: raising a dividend is a commitment; <b>agency cost</b>: it takes money out of the hands of managers inclined to waste.</p>
<viz fair>
<h3>Split and stock dividend</h3>
<p>Two for one: twice as many shares, half the price, half the EPS. P/E, dividend yield and the value of the company are unchanged. It is done for a lower price per share, and as a signal of confidence. A <b>reverse split</b> is usually made to reach the minimum price of the exchange, so it often indicates trouble.</p>`],
      ['sr-eps', 'EPS', 'EPS and book value after a buyback', T`
<div class="box key"><p>EPS rises if the <b>after-tax</b> cost of financing is lower than the <b>earnings yield</b>: $r_D(1 - t)\lt E/P$. Book value per share rises if the company buys <b>below</b> book value per share, and falls if above.</p></div>
<viz eps>
<p>Reason: a share bought back was a kind of “liability” with a return of $E/P$, and it is replaced by a loan with a cost of $r_D(1 - t)$. The cheaper one is a gain for EPS, but not for free: with higher debt the required return also rises, and a lower P/E becomes justified.</p>
<div class="box warn"><p>If the bonus of the management depends on EPS, a buyback is a tempting way of increasing it without selling a single product more.</p></div>`],
      ['sr-date', 'Dates', 'Four dates and one question', T`
<ol class="steps">
<li><b>Declaration date</b><p>The company announces the amount and the dates.</p></li>
<li><b>Ex-dividend date</b><p>The first day when the share trades without the dividend. The price falls by about the dividend, usually slightly less because of taxes.</p></li>
<li><b>Record date</b><p>Those who are in the register on this day receive it.</p></li>
<li><b>Payment date</b><p>The money arrives.</p></li>
</ol>
<p>Where settlement takes one day (in the United States since 28 May 2024), the ex-date usually coincides with the record date. Where it takes two days, it is one working day earlier.</p>
<viz dates>`],
      ['sr-prac', 'In practice', 'How is it done in practice? The board discusses 500 million', T`
<ol class="steps">
<li><b>Question</b><span class="who">chair</span><p>“We have 500 million that we do not need. Dividend, buyback, or shall we keep it?”</p></li>
<li><b>First the projects</b><span class="who">finance director</span><p>Is there an investment with a return above the cost of capital? One is found for 120 million, this comes first.</p></li>
<li><b>Buyback?</b><p>P/E is 28, so the earnings yield is 3.6%, the after-tax cost of a loan would be 3.4%. EPS would hardly rise, and according to internal estimates the share is not cheap.</p></li>
<li><b>Ordinary dividend?</b><p>If raised, it must be kept up in the next recession as well.</p></li>
<li><b>Decision</b><p>A one-off special dividend of 300 million, 80 million stays as reserve.</p></li>
<li><b>Announcement</b><span class="who">investor relations</span><p>The word “special” is emphasised, so that nobody expects it next year. On the ex-date the share falls by 1.8%, exactly the dividend.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { three: vizThree, reinv: vizReinv, fair: vizFair, eps: vizEps, dates: vizDates },
    qa: [
      ['The CEO calls the growth of EPS after a buyback value creation. Do you agree?', 'Not on its own. EPS rises mechanically if the after-tax cost of financing is below the earnings yield. Meanwhile leverage and the risk of the shareholders also grow, so a lower P/E is justified. Real value is created if the company buys below its true value, or returns money that it would have spent badly. It should also be checked whether the bonus of the management depends on EPS.', ['mechanical effect', 'higher leverage, lower P/E', 'price below value', 'bonus']],
      ['Why does the source of return matter to a long-term investor?', 'The change of the multiple is a one-off effect, whose yearly contribution disappears over a long period, and it may even reverse. Dividends and earnings growth can continue for decades. If the past return came mostly from a rising multiple, it should not be projected into the future.', ['multiple: one-off', 'dividend and growth last', 'do not extrapolate']],
      ['When does the form of payout make no difference?', 'In a perfect market, with no taxes, trading costs or information asymmetry, and with a given investment plan. The value of the company falls by exactly the money paid out, so the wealth of the owner is unchanged, whether it is a dividend or a buyback at a fair price. In reality taxes, signalling and agency costs make a difference.', ['Miller–Modigliani', 'given investments', 'taxes, signalling, agency costs']],
      ['What does a share split change?', 'It changes the number of shares, the price, EPS and the dividend per share, in the same proportion. It does not change P/E, dividend yield, market capitalization or the share of an owner. A small price increase after the announcement can be explained by the signal of confidence and by better liquidity. Past data must be adjusted.', ['per-share figures', 'P/E, yield, value unchanged', 'signal, liquidity']],
      ['A buyback takes place at a price above the true value. Who gains, and who loses?', 'The sellers receive more than their shares are worth, so they gain. Those who stay lose exactly this amount, because too much money has left the company for each share cancelled. It is a transfer of wealth between the two groups. Below the true value the direction is reversed.', ['sellers gain', 'remaining owners lose', 'transfer, not creation']],
    ],
    probs: [
      ['Decomposition', 'EPS rises from 4.00 to 4.40, P/E falls from 15 to 14.25, dividend yield 3%. Total return?', [
        ['Growth and multiple', T`$$+10\%\quad\text{and}\quad -5\%$$`],
        ['Price', T`$$1.10\cdot 0.95 - 1 = 4.5\%$$`],
        ['Total', T`$$4.5\% + 3\% = 7.5\%$$`]]],
      ['Reinvestment', 'Bought at 40. First year: dividend 1.0, price 44. Second year: dividend 1.2, price 46. Total return with reinvestment, and per year?', [
        ['Chaining', T`$$\frac{45}{40}\cdot\frac{47.2}{44} - 1 = 20.68\%$$`],
        ['Per year', T`$$\sqrt{1.2068} - 1 = 9.86\%$$`],
        ['Without reinvestment', T`$$\frac{46 + 2.2}{40} - 1 = 20.5\%$$`]]],
      ['Buyback from a loan', 'Profit 100, 50 shares, price 40. A loan of 200 is spent on a buyback. EPS, if the after-tax cost is 3%, 5% and 6%?', [
        ['Shares', T`$$50 - \frac{200}{40} = 45$$`],
        ['3%', T`$$\frac{94}{45} = 2.09$$ It rises.`],
        ['5%', T`$$\frac{90}{45} = 2.00$$ The limit, because $E/P = 5\%$.`],
        ['6%', T`$$\frac{88}{45} = 1.96$$ It falls.`]]],
      ['Dividend or buyback?', '100 shares at 100; assets: 1,000 in cash, 9,000 business. What does the owner of a share have after a dividend of 10, and after a buyback of 1,000 at 100?', [
        ['Dividend', T`$$\frac{9{,}000}{100} + 10 = 100$$`],
        ['Buyback', T`$$\frac{9{,}000}{90} = 100$$`],
        ['Conclusion', 'The wealth is the same in both cases.']]],
      ['Split', 'Bought at 90, then a three-for-one split. Now the price is 34, and there was a dividend of 0.50 after the split. Return?', [
        ['Adjusted purchase price', T`$$\frac{90}{3} = 30$$`],
        ['Return', T`$$\frac{34 + 0.50}{30} - 1 = 15.0\%$$`]]],
      ['Ex-date', 'Price 50, dividend 1. On the ex-date it opens at 47.50. How much is explained by the dividend, and how much is other news?', [
        ['Total change', T`$$\frac{47.5}{50} - 1 = -5\%$$`],
        ['Dividend', T`$$-\frac{1}{50} = -2\%$$`],
        ['Other news', T`$$-3\%$$`]]],
    ],
    mcq: [
      ['E/P = 6%, after-tax cost of the loan 4%. After the buyback EPS:', ['rises', 'falls', 'does not change'], 0, '4% < 6%.'],
      ['After a two-for-one split the P/E:', ['is halved', 'doubles', 'does not change'], 2, 'Price and EPS are halved together.'],
      ['Somebody who buys on the ex-date:', ['does not get the dividend', 'gets half of it', 'gets the dividend'], 0, 'It already trades without it.'],
      ['P/E = 25, after-tax loan cost 4.5%. After the buyback EPS:', ['rises', 'falls', 'does not change'], 1, 'E/P = 4% < 4.5%.'],
      ['Book value per share 20, market price 15. After a buyback book value per share:', ['rises', 'falls', 'does not change'], 0, 'Bought below book value.'],
      ['Which source of return cannot last forever?', ['Dividend', 'Earnings growth', 'Growing multiple'], 2, 'P/E cannot grow without limit.'],
      ['EPS +8%, P/E −10%. Return from the price:', ['−2.0%', '−2.8%', '+18%'], 1, '1.08 · 0.90 − 1.'],
      ['Cutting a regular dividend is usually:', ['a good signal', 'a bad signal', 'without effect'], 1, 'Therefore managers do it reluctantly.'],
      ['A reverse split is typically made because:', ['the price is too low', 'the price is too high', 'there is too much cash'], 0, 'Minimum price of the exchange.'],
      ['T+1 settlement, record date Friday. Last day of purchase with the dividend:', ['Wednesday', 'Thursday', 'Friday'], 1, 'It settles on Friday.'],
      ['The company buys back below the true value. Those who stay:', ['gain', 'lose', 'are not affected'], 0, 'Value is transferred to them from the sellers.'],
      ['In a perfect market with given investments the payout policy:', ['raises value', 'lowers value', 'does not affect value'], 2, 'Miller–Modigliani.'],
    ],
    sum: {
      formulas: [['return from three sources', T`$\frac{D}{P} + g_{EPS} + \Delta(P/E)$`, 'approximately'], ['return from the price exactly', T`$(1 + g_{EPS})(1 + \Delta(P/E)) - 1$`, ''], ['several years', T`$\prod\frac{P_t + D_t}{P_{t-1}} - 1$`, 'adjusted for splits'], ['does EPS rise?', T`$r_D(1 - t)\lt E/P$`, 'after-tax cost'], ['EPS after a buyback', T`$\dfrac{NI - L\,r_D(1 - t)}{n - L/P}$`, 'loan L']],
      mistakes: [['Forgetting the tax on interest.', 'Compare the after-tax cost with E/P.'], ['Calculating return without adjusting for the split.', 'Divide the old price by the ratio.'], ['Regarding EPS growth as value.', 'Risk has also grown.'], ['Buying on the record date for the dividend.', 'It is late.']],
      terms: [['multiple expansion', 'rising P/E'], ['earnings yield', 'E/P'], ['tender offer', 'offer to buy at a fixed price'], ['Dutch auction', 'sellers name their prices'], ['special dividend', 'a one-off payment'], ['signalling', 'an action that carries information']],
      goals: [['Dividend, buyback, split', '<a href="#sr-pay">Part 2</a>, <a href="#sr-eps">Part 3</a>, T1, T3–T5, P3–P5'], ['Dates of the dividend', '<a href="#sr-date">Part 4</a>, P6'], ['Price return and total return', '<a href="#sr-three">Part 1</a>, T2, P1–P2']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. In 2026 parts of it are in <a href="#/cfa1eq/valuation">Equity Valuation: Concepts and Basic Tools</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { R: ['Return', ''], D: ['Dividend', ''], P: ['Price of the share', ''], g: ['Growth of earnings per share', ''], pe: ['Change of the P/E', 'In percent.'], E: ['Earnings per share', ''], rD: ['Interest rate of the loan', ''], t: ['Tax rate', ''], NI: ['Net income', ''], L: ['Amount of the loan', ''], n: ['Number of shares', ''] },
    symbols: [['g_{EPS}', 'g'], [/\\Delta\(P\/E\)|\\Delta P\/E/, 'pe'], ['r_D', 'rD'], [/(?<![A-Za-z\\])NI/, 'NI'], [/(?<![A-Za-z\\])D_t/, 'D'], [/(?<![A-Za-z\\])P_(t|\{t-1\})/, 'P'], ['L', 'L'], ['R', 'R']],
    terms: [['interest coverage', 'Operating profit divided by interest: how many times it covers it.'], ['stock dividend', 'New shares instead of money: practically a small split.'], ['settlement', 'The actual exchange of the security and the money after the trade.'], ['information asymmetry', 'The managers know more about the company than investors.'], ['investor relations', 'The department keeping contact with investors.']],
  });
})();
