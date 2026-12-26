/* CFA Level I 2027 · Quantitative Methods · Module 4: The Time Value of Money in Finance
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, root: solve } = KT.tools;
  const bond = (c, y, n) => { let s = 0; for (let t = 1; t <= n; t++) s += c / (1 + y) ** t; return s + 100 / (1 + y) ** n; };

  function vizPieces(root) {
    const f = frame(root, 'Where does the price of a bond come from?', 'Each column is one payment. The filled part is what it is worth today.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 10, step: 0.5, value: 5, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Required return', min: 0, max: 0.15, step: 0.005, value: 0.04, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 12, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const N = n.value, X = Array.from({ length: N }, (_, i) => i + 1), CF = X.map(t => c.value + (t === N ? 100 : 0)), PV = CF.map((v, i) => v / (1 + y.value) ** (i + 1)), S = PV.reduce((a, b) => a + b, 0);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0.3, N + 0.7], label: 'Year', format: n0, ticks: X }, y: { domain: [0, 100 + c.value + 6], label: 'Amount', format: n0 }, legend: [{ label: 'paid in the future', color: MUTED }, { label: 'worth today', color: C1 }], series: [...X.map((t, i) => ({ type: 'segment', from: [t, 0], to: [t, CF[i]], color: MUTED, width: 16 })), ...X.map((t, i) => ({ type: 'segment', from: [t, 0], to: [t, PV[i]], color: C1, width: 10 }))] });
      f.out.innerHTML = `<span>Price: <b>${n2(S)}</b></span><span>${Math.abs(S - 100) < 0.005 ? 'at par' : S > 100 ? 'above par' : 'below par'}</span><span>Share of the last payment: <b>${p0(PV[N - 1] / S)}</b></span>`;
      explain(f.calc, [
        ['Value of each payment today:', T`${PV.slice(0, 3).map((v, i) => T`\frac{${F(CF[i], 1)}}{${F(1 + y.value, 3)}^{${i + 1}}} = ${F(v)}`).join(T`,\quad `)}${N > 3 ? T`,\ \dots` : ''}`],
        ['The price is their sum, because amounts brought to the same date may be added:', T`P = ${F(S)}`],
        [c.value / 100 > y.value ? 'The coupon is higher than the required return, so buyers are willing to pay more than 100.' : c.value / 100 < y.value ? 'The coupon is lower than the required return, so the bond can only be sold below 100.' : 'The coupon equals the required return, so the price is exactly 100.', null],
      ]);
    }
    upd();
  }

  function vizImply(root) {
    const f = frame(root, 'What does the share price assume?', 'We do not calculate a value, but turn the question round: what dividend growth is needed to justify the present price?');
    const p = slider(f.ctr, { label: 'Share price', min: 20, max: 200, step: 5, value: 80, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Next dividend', min: 0.5, max: 6, step: 0.1, value: 2, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.05, max: 0.14, step: 0.005, value: 0.08, format: p1 }, upd);
    function upd() {
      const g = r.value - d.value / p.value, G = q => r.value - d.value / q;
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [20, 200], label: 'Share price', format: n0 }, y: { domain: [-0.08, 0.14], label: 'Implied growth', format: p0 }, legend: [{ label: 'implied growth', color: C1 }, { label: 'growth of a mature economy, about 4%', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: 0.04, color: C4 }, { type: 'line', data: linspace(20, 200, 180).map(q => [q, G(q)]).filter(z => z[1] > -0.08), color: C1, width: 3 }, ...(g > -0.08 ? [{ type: 'points', data: [[p.value, g]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Implied growth forever: <b>${p2(g)}</b></span><span>Dividend in 30 years: <b>${n1(d.value * (1 + g) ** 29)}</b> instead of ${n1(d.value)}</span><span>${g > 0.04 ? 'Faster than the economy, forever: <b>doubtful</b>' : 'Not impossible'}</span>`;
      explain(f.calc, [
        ['From the growing perpetuity formula, solved for growth:', T`P = \frac{D_1}{r - g}\ \Rightarrow\ g = r - \frac{D_1}{P}`],
        ['With the numbers:', T`${P(r.value, 1)} - \frac{${F(d.value, 1)}}{${p.value}} = ${P(g, 2)}`],
        ['No company can grow faster than the economy forever, because in the end it would become larger than the economy itself. Therefore the implied growth is a sober test of the price.', null],
      ]);
    }
    upd();
  }

  function vizFwd(root) {
    const f = frame(root, 'Forward exchange rate: what if the bank quotes another price?', 'One euro costs 1.10 dollars today. We start with borrowed money, and look at the profit in one year for 1 million euros.');
    const a = slider(f.ctr, { label: 'Dollar interest rate', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Euro interest rate', min: 0, max: 0.08, step: 0.0025, value: 0.025, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Quoted forward rate', min: 1, max: 1.2, step: 0.002, value: 1.14, format: n3 }, upd);
    function upd() {
      const S = 1.1, Fw = S * (1 + a.value) / (1 + b.value), hi = q.value > Fw, diff = Math.abs(q.value - Fw), flat = diff < 0.001;
      const G = 1e6 * (1 + b.value) * diff;
      f.plot.innerHTML = table(['Step', 'What do we do?', 'Amount'], hi || flat ? [
        ['Today', 'borrow dollars', n0(1.1e6)], ['Today', 'exchange for euros, and deposit them', '1,000,000 euros'], ['Today', `sell euros forward at ${n3(q.value)}`, `${n0(1e6 * (1 + b.value))} euros`],
        ['In a year', 'receive dollars from the forward', n0(1e6 * (1 + b.value) * q.value)], ['In a year', 'repay the loan', '−' + n0(1.1e6 * (1 + a.value))]] : [
        ['Today', 'borrow euros', '1,000,000 euros'], ['Today', 'exchange for dollars, and deposit them', n0(1.1e6)], ['Today', `buy euros forward at ${n3(q.value)}`, `${n0(1e6 * (1 + b.value))} euros`],
        ['In a year', 'dollars from the deposit', n0(1.1e6 * (1 + a.value))], ['In a year', 'pay for the euros of the loan', '−' + n0(1e6 * (1 + b.value) * q.value)]]);
      f.out.innerHTML = `<span>Arbitrage-free forward rate: <b>${n3(Fw)}</b></span><span>Riskless profit: <b>${flat ? 'practically none' : n0(G) + ' dollars'}</b></span>`;
      explain(f.calc, [
        ['The two ways of holding dollars for a year must bring the same result:', T`F = S\cdot\frac{1 + r_{USD}}{1 + r_{EUR}} = 1.10\cdot\frac{${F(1 + a.value, 4)}}{${F(1 + b.value, 4)}} = ${F(Fw, 4)}`],
        ['Difference of the quoted rate, on the euros due in a year:', T`${F(1e6 * (1 + b.value), 0)}\cdot |${F(q.value, 3)} - ${F(Fw, 4)}| = ${F(G, 0)}`],
        [flat ? 'At this price nobody can earn without risk.' : 'Many would do it at once, and their orders would push the price back to the arbitrage-free one within moments.', null],
      ]);
    }
    upd();
  }

  function vizRep(root) {
    const f = frame(root, 'Building an option from shares and a loan', 'The share costs 40 today, and will have one of two prices in a year. The interest rate is 3%.');
    const u = slider(f.ctr, { label: 'Price if it rises', min: 41, max: 60, step: 1, value: 48, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Price if it falls', min: 20, max: 39, step: 1, value: 34, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Strike price', min: 30, max: 50, step: 1, value: 42, format: n0 }, upd);
    function upd() {
      const cu = Math.max(u.value - k.value, 0), cd = Math.max(d.value - k.value, 0), h = (cu - cd) / (u.value - d.value), owe = h * d.value - cd, B = owe / 1.03, c = h * 40 - B, okArb = u.value > 41.2 && d.value < 41.2;
      f.plot.innerHTML = table(['', 'Today', `Share at ${u.value}`, `Share at ${d.value}`], [[`${n3(h)} share`, n2(h * 40), n2(h * u.value), n2(h * d.value)], ['Loan', '−' + n2(B), '−' + n2(owe), '−' + n2(owe)], ['<b>Package</b>', `<b>${n2(c)}</b>`, `<b>${n2(h * u.value - owe)}</b>`, `<b>${n2(h * d.value - owe)}</b>`], ['Payoff of the option', '?', n2(cu), n2(cd)]], [2]);
      f.out.innerHTML = `<span>Price of the option: <b>${n2(c)}</b></span><span>${okArb ? 'The probability of a rise was not needed.' : 'The share is better or worse than the loan in both cases: such a market could not exist.'}</span>`;
      explain(f.calc, [
        ['How many shares? As many as make the difference between the two outcomes equal to that of the option:', T`h = \frac{${F(cu, 0)} - ${F(cd, 0)}}{${u.value} - ${d.value}} = ${F(h, 4)}`],
        ['How large a loan? So that in the bad case exactly the payoff of the option should remain:', T`\frac{${F(h, 4)}\cdot ${d.value} - ${F(cd, 0)}}{1.03} = ${F(B, 3)}`],
        ['Cost of the package, which is the price of the option:', T`${F(h, 4)}\cdot 40 - ${F(B, 3)} = ${F(c)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1q27/tvm',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 4',
    title: 'The Time Value of Money in Finance',
    lead: 'How much is a bond worth? And a share that never expires? What does the bank mean when it promises an exchange rate for next year? There is only one formula behind all of these: future money brought back to today. In this module we use it forwards, backwards, and then for finding prices that leave nobody a free lunch.',
    tex: T`\htmlClass{c-beta}{PV} = \sum_{t=1}^{n}\frac{\htmlClass{c-prem}{CF_t}}{(1 + r)^t}`,
    legend: [['c-beta', 'value today'], ['c-prem', 'payment in the future']],
    story: [
      ['tm-one', '<path d="M12 54 H110" stroke="currentColor" stroke-width="3"/><path d="M36 54 V40 M60 54 V40 M84 54 V40 M104 54 V12" stroke="currentColor" stroke-width="5"/><path d="M100 10 C70 -2 34 6 16 38 M10 26 L15 40 L28 34" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'One formula', 'Bond, share, loan'],
      ['tm-back', '<path d="M96 14 A40 26 0 1 0 104 40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M84 12 L98 14 L94 28" fill="none" stroke="currentColor" stroke-width="4"/><text x="60" y="40" text-anchor="middle" font-size="24" fill="var(--hero-accent)" font-weight="700">r?</text>', 'Backwards', 'What does the price assume?'],
      ['tm-add', '<rect x="10" y="22" width="28" height="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 33 H56 M50 27 V39" stroke="currentColor" stroke-width="3"/><rect x="62" y="22" width="18" height="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M86 29 H98 M86 37 H98" stroke="currentColor" stroke-width="3"/><rect x="102" y="12" width="10" height="42" fill="var(--hero-accent)"/>', 'Additivity', 'Two ways, one result'],
      ['tm-opt', '<circle cx="16" cy="32" r="6" fill="currentColor"/><path d="M22 30 L56 14 M22 34 L56 50" stroke="currentColor" stroke-width="3"/><circle cx="62" cy="12" r="6" fill="var(--hero-accent)"/><circle cx="62" cy="52" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M78 32 H92 M85 25 V39" stroke="currentColor" stroke-width="3"/><rect x="98" y="24" width="14" height="16" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Replication', 'Option from parts'],
    ],
    secs: [
      ['tm-theory', 'Theory', 'Theory: why is tomorrow’s money worth less?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Present value</b><p>The amount I would accept today instead of the future money.</p></div>
<div><b>Discounting</b><p>Bringing future money back to today.</p></div>
<div><b>Yield to maturity</b><p>The single rate at which the payments of a bond are worth exactly its price.</p></div>
<div><b>Perpetuity</b><p>A payment that never ends.</p></div>
<div><b>Annuity</b><p>Equal payments for a fixed number of periods.</p></div>
<div><b>Cash flow additivity</b><p>The value of a package is the sum of the values of its parts.</p></div>
<div><b>Arbitrage</b><p>Certain profit without risk and without own money.</p></div>
<div><b>Replication</b><p>Producing the same payments from other instruments.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1671 the Dutch statesman <b>Johan de Witt</b> had to raise money for a war against the French. The state sold life annuities, but nobody knew how much to ask for them. De Witt, who was also a mathematician, multiplied each future payment by the probability that the buyer would still be alive, discounted it, and added everything up. The result: the state was selling them far too cheaply. The merchants did not believe him, and went on selling. Today every insurance company calculates in his way. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: bring everything to the same date</h3>
<p>Euros of 2030 cannot be added to euros of 2026, just as metres cannot be added to kilograms. But if we bring all of them to the same date, they can be added, subtracted and compared. Every section of this chapter is a consequence of this.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The yield is only earned if…</b> we hold the bond until maturity, it does not default, and coupons can be reinvested at the same yield. If rates fall, the actual return will be lower.</p>
<p><b>2. Growth is constant forever.</b> A good approximation for a mature company, a bad one for a startup. It is only usable if $r > g$.</p>
<p><b>3. We can lend and borrow at the same rate, at no cost.</b> In reality there is a spread, so there is not a single arbitrage-free price, but a narrow band.</p>
<p><b>4. Promises are kept.</b> Arbitrage is only riskless if the other party also pays.</p>
</div>`],
      ['tm-one', 'One formula', 'One formula, many shapes', T`
<table class="t"><tr><th>What is it?</th><th>Formula</th><th>When?</th></tr>
<tr><td>Zero-coupon bond</td><td>$\dfrac{FV}{(1 + r)^n}$</td><td>one payment</td></tr>
<tr><td>Coupon bond</td><td>$\sum\dfrac{C}{(1 + r)^t} + \dfrac{FV}{(1 + r)^n}$</td><td>interest and face value</td></tr>
<tr><td>Perpetuity, preference share</td><td>$\dfrac{C}{r}$</td><td>the same amount forever</td></tr>
<tr><td>Growing dividend</td><td>$\dfrac{D_1}{r - g}$</td><td>constant growth, $r > g$</td></tr>
<tr><td>Loan instalment (annuity)</td><td>$A = \dfrac{r\,PV}{1 - (1 + r)^{-n}}$</td><td>equal instalments</td></tr></table>
<viz pieces>
<details class="derive"><summary>Where does $C/r$ come from?</summary><p>Write down the value of the perpetuity: $PV = \frac{C}{1 + r} + \frac{C}{(1 + r)^2} + \dots$ Multiply it by $(1 + r)$, and subtract the original. Everything drops out except the first term: $r\,PV = C$. Growth works in the same way, only the multiplier is $\frac{1 + r}{1 + g}$, and the result is $\frac{D_1}{r - g}$.</p></details>
<h3>Two-stage growth</h3>
<p>If a company grows fast for a few years, and then slowly, the first dividends are discounted one by one, and at the end of the fast stage we calculate the value of the rest with the growing perpetuity. This <b>terminal value</b> is also discounted.</p>`],
      ['tm-back', 'Backwards', 'Backwards: what does the price assume?', T`
<p>In the market we see the price, not the return. So the formula is mostly used the other way round.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Return implied by a share price</span>$$r = \frac{D_1}{P} + g$$</div>
<div class="fcard"><span class="flabel">Implied growth</span>$$g = r - \frac{D_1}{P}$$</div>
</div>
<p>In the case of a bond the yield cannot be expressed directly, only found by trial and error: this is what the calculator does.</p>
<viz imply>
<div class="box key"><p>The question of the analyst is not “how much is it worth?”, but “<b>is what the price assumes believable?</b>”.</p></div>
<h3>The price–earnings ratio is the same formula</h3>
<p>If we divide both sides by next year’s earnings: $\frac{P}{E_1} = \frac{D_1/E_1}{r - g}$. So a high ratio may mean three things: large payout, low required return, or high expected growth.</p>`],
      ['tm-add', 'Additivity', 'Additivity: two ways must lead to the same result', T`
<p>If two strategies promise exactly the same payments, their price must be the same. Otherwise we would sell the expensive one and buy the cheap one. This gives prices for which no forecast is needed.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Forward interest rate</span>$$\footnotesize (1 + s_2)^2 = (1 + s_1)(1 + f)$$</div>
<div class="fcard"><span class="flabel">Forward exchange rate</span>$$\footnotesize F = S\,\frac{1 + r_h}{1 + r_f}$$</div>
</div>
<deal two>
<p>$s_1$ and $s_2$ are the yearly rates for one and two years, $f$ is the one-year rate one year from now. $S$ and $F$ show the price of one unit of foreign currency in our own, $r_h$ is the domestic, $r_f$ the foreign interest rate.</p>
<viz fwd>
<div class="box warn"><p>The forward rate is <b>not a forecast</b>. The currency with the higher interest rate is cheaper in the forward market not because it is expected to weaken, but because otherwise there would be a free lunch.</p></div>`],
      ['tm-opt', 'Replication', 'Replication: an option from shares and a loan', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Number of shares</span>$$h = \frac{c_u - c_d}{S_u - S_d}$$</div>
<div class="fcard"><span class="flabel">Price of the option</span>$$\footnotesize c = hS_0 - \frac{hS_d - c_d}{1 + r}$$</div>
</div>
<viz rep>
<p>Why is the probability of a rise missing? If somebody thinks that a rise is more likely, they would push up the <i>share price</i> today, and through that it would affect the option. For a given share price the price of the option already follows from the replication.</p>`],
      ['tm-prac', 'In practice', 'How is it done in practice? An exporter sells next year’s dollars', T`
<p>A Slovenian machine factory will receive 2 million dollars in a year. The finance director wants to know now how many euros it will be.</p>
<ol class="steps">
<li><b>Asks the bank</b><span class="who">finance director</span><p>One euro costs 1.10 dollars today, one-year forward rate 1.121.</p></li>
<li><b>Checks it</b><p>Dollar rate 4.5%, euro rate 2.5%: $1.10\cdot 1.045/1.025 = 1.1215$. The quotation is close to the arbitrage-free price.</p></li>
<li><b>Compares it with today’s rate</b><p>The owner is indignant: “Today we would get 1.818 million, the bank offers 1.784!” This is not the bank’s greed: the factory would earn less interest on euros than on dollars.</p></li>
<li><b>Decision</b><p>They sell 75% forward. The rest stays open, because the order may be reduced.</p></li>
<li><b>The bank</b><span class="who">trader</span><p>Does not bet either: borrows dollars, exchanges them, and deposits the euros. In a year the factory’s dollars repay the loan.</p></li>
<li><b>Result</b><p>1.338 million euros are certain, whatever happens to the dollar.</p></li>
</ol>`],
    ],
    deals: {
      two: { type: 'cf', n: 2, ticks: ['today', 'year 1', 'year 2'], rowH: 84, left: 190, right: 110, aria: 'Two ways of investing for two years', rows: [{ name: 'Two years at once', sub: '4% a year', flows: [{ t: 0, v: -100, text: '−100', color: 'c2' }, { t: 2, v: 108, text: '108.16', color: 'c3' }] }, { name: 'One year, then again', sub: '3%, then 5.01% agreed today', flows: [{ t: 0, v: -100, text: '−100', color: 'c2' }, { t: 1, v: 20, text: '103 → 103', color: 'c4' }, { t: 2, v: 108, text: '108.16', color: 'c3' }] }], caption: 'The forward rate is the one that makes the two rows end in the same amount: 1.0816/1.03 − 1 = 5.01%.' },
    },
    viz: { pieces: vizPieces, imply: vizImply, fwd: vizFwd, rep: vizRep },
    qa: [
      ['Why is the probability of a price rise missing from the price of an option?', 'Because the option can be reproduced exactly from shares and a loan. The package pays the same as the option in both cases, so their prices must be equal, otherwise there is arbitrage. If somebody considers the rise more probable, it affects the share price today, and reaches the option through that. With a given share price no further opinion is needed.', ['replication', 'same payoff, same price', 'share price contains opinions']],
      ['What does cash flow additivity mean, and what is it used for?', 'Amounts brought to the same date can be added, so the value of a package is the sum of the values of its parts. Hence two strategies with the same cash flows must have the same price. This gives the forward interest rate from spot rates, the forward exchange rate from two interest rates, and the price of an option from a share and a loan.', ['same date', 'sum of parts', 'forward rate', 'forward exchange rate, option']],
      ['Is the forward exchange rate a forecast?', 'No. It follows from arbitrage: holding domestic money for a year must bring the same as exchanging it, investing it abroad and exchanging it back at a rate fixed today. The currency with the higher interest rate is therefore cheaper forward. The actual future rate may be anything.', ['no-arbitrage', 'interest differential', 'not an expectation']],
      ['When does an investor really earn the yield to maturity?', 'If they hold the bond until maturity, every payment is made in full and on time, and the coupons are reinvested at the same yield. If rates fall, the reinvested coupons earn less, so the realized return will be lower. For a zero-coupon bond held until maturity there is no reinvestment problem.', ['held to maturity', 'no default', 'reinvestment', 'zero-coupon exception']],
      ['How can the constant growth formula be used without a valuation?', 'We solve it for growth, and ask what growth the present price assumes. If the implied growth is higher than the long-run growth of the economy, then the price is only justified if the required return is lower or the dividend is higher. The analyst thus examines the credibility of the assumption, and does not have to pretend to know the exact value.', ['implied growth', 'comparison with the economy', 'credibility']],
    ],
    probs: [
      ['Price of a bond', '3 years, 5% coupon, 4% required return. Price?', [
        ['Payments', T`$$\frac{5}{1.04} + \frac{5}{1.0816} + \frac{105}{1.124864}$$`],
        ['Result', T`$$4.81 + 4.62 + 93.34 = 102.78$$ (from unrounded figures)`],
        ['Check', 'The coupon is higher than the required return, so the price has to be above 100.']]],
      ['Loan instalment', 'Loan of 200,000 for 20 years at 6% a year, monthly instalments. How much is the instalment, and how much of the first one is interest?', [
        ['Monthly data', T`$$r = 0.5\%,\quad n = 240$$`],
        ['Instalment', T`$$A = \frac{0.005\cdot 200{,}000}{1 - 1.005^{-240}} = 1{,}432.86$$`],
        ['First interest', T`$$0.5\%\cdot 200{,}000 = 1{,}000$$ Only 432.86 reduces the debt.`]]],
      ['Two-stage dividend', 'The last dividend was 2. It grows by 10% for two years, then by 3% forever. Required return 8%. What is the share worth?', [
        ['Dividends', T`$$D_1 = 2.20,\quad D_2 = 2.42,\quad D_3 = 2.42\cdot 1.03 = 2.4926$$`],
        ['Terminal value at the end of year 2', T`$$\frac{2.4926}{0.08 - 0.03} = 49.85$$`],
        ['Value today', T`$$\frac{2.20}{1.08} + \frac{2.42 + 49.85}{1.08^2} = 2.04 + 44.81 = 46.85$$`]]],
      ['Forward rates', 'One-year rate 3%, two-year rate 4% a year. What is the one-year rate a year from now? The euro costs 1.10 dollars, dollar rate 4.5%, euro rate 2.5%: what is the one-year forward exchange rate?', [
        ['Interest rate', T`$$\frac{1.04^2}{1.03} - 1 = 5.01\%$$`],
        ['Exchange rate', T`$$1.10\cdot\frac{1.045}{1.025} = 1.1215$$`]]],
      ['Option', 'Share price 40, in a year 48 or 34. Strike 42, interest rate 3%. Price of the call?', [
        ['Payoffs', T`$$6\ \text{or}\ 0$$`],
        ['Shares', T`$$h = \frac{6}{14} = 0.4286$$`],
        ['Loan', T`$$\frac{0.4286\cdot 34}{1.03} = 14.147$$`],
        ['Price', T`$$17.143 - 14.147 = 3.00$$`],
        ['Check', T`$$0.4286\cdot 48 - 14.571 = 6,\qquad 0.4286\cdot 34 - 14.571 = 0$$`]]],
    ],
    mcq: [
      ['Yields rise. The price of a bond:', ['falls', 'does not change', 'rises'], 0, 'Heavier discounting.'],
      ['One-year rate 4%, two-year rate 4%. The forward rate:', ['3%', '4%', '8%'], 1, 'A flat curve.'],
      ['The domestic interest rate is higher than the foreign one. The forward price of the foreign currency is:', ['the same as spot', 'higher than spot', 'lower than spot'], 1, 'F = S(1 + domestic)/(1 + foreign).'],
      ['Preference share, dividend 6, required return 8%. Its value:', ['48', '75', '133'], 1, '6/0.08.'],
      ['Price 80, next dividend 2, required return 7%. Implied growth:', ['2.5%', '4.5%', '9.5%'], 1, '7% − 2/80.'],
      ['The constant growth formula can be used if:', ['r > g', 'r = g', 'r < g'], 0, 'Otherwise the sum would be infinite.'],
      ['The coupon is lower than the yield. The price is:', ['above par', 'below par', 'equal to par'], 1, 'The buyer is compensated by a lower price.'],
      ['10-year zero-coupon bond, 100 face value, 5% yield:', ['50.00', '61.39', '95.24'], 1, '100/1.05^10.'],
      ['Ways with the same cash flows must have the same price because of:', ['no-arbitrage', 'investors’ risk aversion', 'regulation'], 0, 'Law of one price.'],
      ['What is NOT needed for replicating the option?', ['The probability of a rise', 'The two possible prices', 'The interest rate'], 0, 'It is already in the share price.'],
      ['The realized return of a coupon bond held to maturity is lower than its yield if:', ['reinvestment rates fall', 'reinvestment rates rise', 'its price falls temporarily'], 0, 'Coupons earn less.'],
      ['Growth rises, everything else is unchanged. The P/E ratio:', ['falls', 'rises', 'does not change'], 1, 'The denominator r − g decreases.'],
    ],
    sum: {
      formulas: [['one payment in the future', T`$FV/(1 + r)^n$`, 'periods and rate must match'], ['the same forever', T`$C/r$`, 'first payment in one period'], ['dividend growing forever', T`$D_1/(r - g)$`, 'next year’s dividend'], ['equal instalments', T`$\dfrac{r\,PV}{1 - (1 + r)^{-n}}$`, 'monthly rate for months'], ['rate starting later', T`$\dfrac{(1 + s_2)^2}{1 + s_1} - 1$`, ''], ['forward exchange rate', T`$S\dfrac{1 + r_h}{1 + r_f}$`, 'S: domestic per foreign']],
      mistakes: [['Using D₀ instead of D₁.', 'The formula needs the next dividend.'], ['Taking the forward rate for a forecast.', 'It follows from arbitrage.'], ['Swapping the two interest rates.', 'The rate of the price currency is in the numerator.'], ['Forgetting to discount the terminal value.', 'It belongs to the end of the fast stage.']],
      terms: [['yield to maturity', 'single rate implied by the bond’s price'], ['perpetuity', 'payment forever'], ['terminal value', 'value of everything after a certain date'], ['cash flow additivity', 'values at the same date can be added'], ['forward rate', 'rate agreed today for a later period'], ['hedge ratio', 'number of shares in the replication']],
      goals: [['Present value of bonds and shares', '<a href="#tm-one">Part 1</a>, P1–P3'], ['Implied return and growth', '<a href="#tm-back">Part 2</a>, T5'], ['Additivity, no-arbitrage prices', '<a href="#tm-add">Part 3</a>, <a href="#tm-opt">Part 4</a>, T1–T3, P4–P5']],
      note: '<b>Which year is your exam?</b> The learning outcomes of this module are the same in 2026 and 2027. The 2026 version of the chapter: <a href="#/cfa1/tvm">The Time Value of Money in Finance</a>. Here the emphasis is on using the formula backwards and on arbitrage.',
    },
    defs: { pv: ['Present value', ''], cf: ['Payment at time t', ''], r: ['Required return', 'Rate per period.'], C: ['Coupon', 'Regular payment.'], fv: ['Face value', ''], D1: ['Next dividend', 'One year from now.'], g: ['Growth rate', 'Constant forever.'], n: ['Number of periods', ''], A: ['Instalment', ''], P: ['Price', ''], s: ['Spot rate', 'Yearly rate from today for one or two years.'], f: ['Forward interest rate', ''], F: ['Forward exchange rate', ''], S: ['Spot exchange rate', 'Price of one unit of foreign currency.'], rh: ['Domestic interest rate', ''], rf: ['Foreign interest rate', ''], h: ['Hedge ratio', 'Number of shares per option.'], cu: ['Payoff of the option', 'If the price rises or falls.'], su: ['Future share price', 'If it rises or falls.'], c: ['Price of the option', ''] },
    symbols: [[/(?<![A-Za-z\\])PV/, 'pv'], [/CF_t/, 'cf'], [/(?<![A-Za-z\\])FV/, 'fv'], ['D_1', 'D1'], [/(?<![A-Za-z\\])s_[12]/, 's'], ['r_h', 'rh'], ['r_f', 'rf'], [/c_[ud]/, 'cu'], [/S_[ud]/, 'su'], ['C', 'C'], ['g', 'g'], ['h', 'h'], ['A', 'A']],
    terms: [['free lunch', 'Profit without risk and without own money.'], ['spread', 'The difference between two prices or rates.'], ['terminal value', 'Value of everything after a certain date.'], ['face value', 'The amount repaid at maturity.'], ['payout', 'The part of profit paid as dividend.']],
  });
})();
