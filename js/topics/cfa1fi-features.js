/* CFA Level I · Fixed Income · Readings 47–48: Bond Features, Cash Flows and Types
   Follows the objectives of the 2026 readings. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, linspace } = KT.tools;
  // stacked vertical bars: rows = [[x, [v1, v2, …]], …]
  const stack = (rows, colors, w) => rows.flatMap(([x, vs]) => { let b = 0; return vs.map((v, i) => { const s = { type: 'segment', from: [x, b], to: [x, b + v], width: w, color: colors[i] }; b += v; return s; }).filter(s => s.to[1] - s.from[1] > 1e-9); });
  const pv = (c, y, n, fv = 100) => { let s = fv / (1 + y) ** n; for (let t = 1; t <= n; t++) s += c / (1 + y) ** t; return s; };

  function vizAm(root) {
    const f = frame(root, 'Three ways to repay 1,000', 'The bond lasts six years and pays once a year. How is the principal repaid?');
    const m = slider(f.ctr, { label: 'Structure', min: 0, max: 2, step: 1, value: 2, format: q => ['bullet', 'partially amortizing', 'fully amortizing'][q] }, upd);
    const c = slider(f.ctr, { label: 'Interest rate', min: 0.02, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Balloon (partial only)', min: 100, max: 800, step: 50, value: 400, format: n0 }, upd);
    function upd() {
      const N = 6, i = c.value, B = [1000, b.value, 0][m.value], v = (1 + i) ** -N, A = (1000 - B * v) * i / (1 - v), rows = []; let bal = 1000, tot = 0;
      for (let t = 1; t <= N; t++) { const I = bal * i, R = A - I; bal -= R; const last = t === N ? B : 0; rows.push([t, [I, Math.max(0, R), last]]); tot += I; }
      const hi = Math.max(...rows.map(r => r[1][0] + r[1][1] + r[1][2])) * 1.12;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0.4, 6.6], label: 'Year', format: n0, ticks: [1, 2, 3, 4, 5, 6] }, y: { domain: [0, hi], label: 'Payment', format: an }, legend: [{ label: 'Interest', color: C1 }, { label: 'Principal in the installment', color: C3 }, { label: 'Principal at the end', color: C4 }], series: stack(rows, [C1, C3, C4], 34) });
      f.out.innerHTML = `<span>Regular payment: <b>${n2(A)}</b></span><span>Last payment: <b>${n2(A + B)}</b></span><span>Total interest: <b>${n2(tot)}</b></span>`;
      explain(f.calc, [
        ['The regular payment covers interest and also the part of the principal that is not left for the end:', T`A = \frac{1000 - \dfrac{${B}}{${F(1 + i, 3)}^{6}}}{\dfrac{1 - ${F(1 + i, 3)}^{-6}}{${F(i, 3)}}} = ${F(A)}`],
        ['First year: interest is due on the whole 1,000, the rest reduces the debt.', T`1000\cdot ${F(i, 3)} = ${F(1000 * i)},\qquad ${F(A)} - ${F(1000 * i)} = ${F(A - 1000 * i)}`],
        ['Second year: interest is due only on what is left.', T`(1000 - ${F(A - 1000 * i)})\cdot ${F(i, 3)} = ${F((1000 - A + 1000 * i) * i)}`],
        [['With a bullet bond nothing is repaid until the end: this is the greatest credit risk for the lender, but the most money stays with the borrower.', 'The balloon at the end is the principal still outstanding. It has to be refinanced or saved up.', 'Every payment is equal, but inside it interest melts away and repayment grows.'][m.value], null],
      ]);
    }
    upd();
  }

  function vizCoup(root) {
    const names = ['fixed 5%', 'floater: MRR + 1%', 'step-up', 'deferred', 'payment-in-kind', 'zero-coupon'];
    const f = frame(root, 'What do the different coupons pay?', 'Par value 100, six years, annual payments. The reference rate (MRR) starts at 3% and changes evenly every year.');
    const k = slider(f.ctr, { label: 'Type of coupon', min: 0, max: 5, step: 1, value: 1, format: q => names[q] }, upd);
    const s = slider(f.ctr, { label: 'Change in MRR per year', min: -0.005, max: 0.015, step: 0.0025, value: 0.0075, format: p2 }, upd);
    function upd() {
      const N = 6, mrr = t => Math.max(0, 0.03 + s.value * (t - 1)), r = [], txt = []; let end = 100;
      for (let t = 1; t <= N; t++) r.push([5, 100 * (mrr(t) + 0.01), t <= 2 ? 4 : t <= 4 ? 5 : 6, t <= 2 ? 0 : 8, 0, 0][k.value]);
      if (k.value === 4) end = 100 * 1.07 ** N;
      const rows = r.map((x, i) => [i + 1, [x]]), hi = Math.max(12, Math.max(...r) * 1.2);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0.4, 6.6], label: 'Year', format: n0, ticks: [1, 2, 3, 4, 5, 6] }, y: { domain: [0, hi], label: 'Coupon per 100 of par', format: an }, legend: [{ label: 'Coupon in cash', color: C1 }, { label: 'Reference rate', color: C4 }], series: [...stack(rows, [C1], 34), { type: 'line', data: r.map((x, i) => [i + 1, 100 * mrr(i + 1)]), color: C4, width: 2.5, dash: '6 4' }] });
      f.out.innerHTML = `<span>Coupons together: <b>${n2(r.reduce((a, x) => a + x, 0))}</b></span><span>Repaid at the end: <b>${n2(end)}</b></span>`;
      explain(f.calc, [
        [['Fixed: the same amount every year, whatever happens on the market.', 'Floater: the coupon of the third year follows the reference rate known at that time, plus the fixed margin.', 'Step-up: the timetable of increases is written in the contract in advance: 4%, then 5%, then 6%.', 'Deferred: for two years nothing, then higher coupons. Good for a project that brings no revenue yet.', 'PIK: the 7% interest is paid with more bonds, so the debt keeps growing.', 'Zero-coupon: only the par value comes at the end. The investor pays much less than 100 today.'][k.value], [T`100\cdot 5\% = 5`, T`100\cdot(${P(mrr(3), 2)} + 1\%) = ${F(r[2])}`, null, null, T`100\cdot 1.07^6 = ${F(100 * 1.07 ** 6)}`, T`\frac{100}{1.05^6} = ${F(100 / 1.05 ** 6)}\ \text{(at a yield of 5\%)}`][k.value]],
        [['If market yields rise, the investor is left with the old 5%.', 'The investor is protected against rising rates, the issuer against falling ones.', 'A partial protection against rising rates.', 'It is usually sold below par, because the missing coupons have to be made up for.', 'Typical of heavily indebted issuers, who are short of cash. Investors ask for a higher yield.', 'There is nothing to reinvest, so there is no reinvestment risk.'][k.value], null],
      ]);
    }
    upd();
  }

  function vizInf(root) {
    const f = frame(root, 'Protection against inflation', 'Par value 1,000, coupon 3% a year, five years. Compare an ordinary bond with the two kinds of inflation-linked bonds.');
    const g = slider(f.ctr, { label: 'Inflation per year', min: -0.03, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Type', min: 0, max: 2, step: 1, value: 2, format: q => ['ordinary', 'interest-indexed', 'capital-indexed'][q] }, upd);
    function upd() {
      const N = 5, i = g.value, L = t => (1 + i) ** t, r = [];
      for (let t = 1; t <= N; t++) r.push([[30, 1000], [1000 * Math.max(0, 0.03 + i), 1000], [30 * L(t), 1000 * Math.max(1, L(N))]][k.value]);
      const cum = r.map((x, j) => x[0] / L(j + 1)), end = r[4][1], hi = Math.max(60, Math.max(...r.map(x => x[0])) * 1.2);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0.4, 5.6], label: 'Year', format: n0, ticks: [1, 2, 3, 4, 5] }, y: { domain: [0, hi], label: 'Coupon', format: an }, legend: [{ label: 'Coupon in money', color: C1 }, { label: 'What it is worth in today’s money', color: C4 }], series: [...stack(r.map((x, j) => [j + 1 - 0.14, [x[0]]]), [C1], 24), ...stack(cum.map((x, j) => [j + 1 + 0.14, [x]]), [C4], 24)] });
      f.out.innerHTML = `<span>Principal at maturity: <b>${n2(end)}</b></span><span>Its purchasing power: <b>${n2(end / L(5))}</b></span>`;
      explain(f.calc, [
        [['The coupon and the principal are fixed.', 'The coupon rate is raised by inflation, the principal is not.', 'The principal grows with inflation. The coupon is 3% of the grown principal.'][k.value], [T`1000\cdot 3\% = 30`, T`1000\cdot(3\% ${i < 0 ? '-' : '+'} ${P(Math.abs(i), 1)}) = ${F(r[0][0])}`, T`1000\cdot ${F(1 + i, 3)} = ${F(1000 * L(1))},\qquad ${F(1000 * L(1))}\cdot 3\% = ${F(r[0][0])}`][k.value]],
        ['Purchasing power of the principal after five years:', T`\frac{${F(end)}}{${F(1 + i, 3)}^5} = ${F(end / L(5))}`],
        [k.value === 2 ? (i < 0 ? 'With deflation the investor gets the larger of the indexed and the original principal, so at least 1,000.' : 'Both the coupon and the principal keep their value: 3% is a real interest rate here.') : k.value === 1 ? 'Only the coupon is protected. The principal loses value like that of an ordinary bond.' : 'Neither is protected: the investor bears all the risk of inflation.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Who uses the option?', 'A 6% annual coupon bond has reached the day on which it can be called or put; ten years are left. The call price is 102, the put price is 100.');
    const y = slider(f.ctr, { label: 'Market yield today', min: 0.02, max: 0.11, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const X = linspace(0.02, 0.11, 100), S = x => pv(6, x, 10), v = S(y.value), c = Math.min(v, 102), p = Math.max(v, 100);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0.02, 0.11], label: 'Market yield', format: p0 }, y: { domain: [60, 140], label: 'Value on that day', format: an }, legend: [{ label: 'Straight bond', color: MUTED }, { label: 'Callable', color: C2 }, { label: 'Putable', color: C3 }], series: [{ type: 'line', data: X.map(x => [x, Math.min(S(x), 102)]), color: C2, width: 3.5 }, { type: 'line', data: X.map(x => [x, Math.max(S(x), 100)]), color: C3, width: 3.5 }, { type: 'line', data: X.map(x => [x, S(x)]), color: MUTED, width: 2.5, dash: '6 4' }, { type: 'vline', value: y.value, color: C4 }, { type: 'points', data: [[y.value, v]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Straight: <b>${n2(v)}</b></span><span>Callable: <b>${n2(c)}</b></span><span>Putable: <b>${n2(p)}</b></span>`;
      explain(f.calc, [
        ['The straight bond is worth the present value of its cash flows:', T`\sum_{t=1}^{10}\frac{6}{${F(1 + y.value, 4)}^t} + \frac{100}{${F(1 + y.value, 4)}^{10}} = ${F(v)}`],
        [v > 102 ? 'The issuer calls the bond: it can borrow more cheaply elsewhere, and pays only 102.' : 'The issuer does not call: 102 would be more than what the bond is worth.', T`\min(${F(v)};\ 102) = ${F(c)}`],
        [v < 100 ? 'The holder puts the bond: gets 100 for something worth less.' : 'The holder keeps the bond: it is worth more than 100.', T`\max(${F(v)};\ 100) = ${F(p)}`],
        ['The callable bond has a lid on its price, the putable bond has a floor under it. This is what the investor pays less, or more, for at issue.', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Convertible bond: debt or share?', 'Par value 1,000. The holder may exchange the bond for shares at the conversion price.');
    const s = slider(f.ctr, { label: 'Share price', min: 10, max: 80, step: 1, value: 48, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Conversion price', min: 25, max: 60, step: 5, value: 40, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Value as a straight bond', min: 700, max: 1000, step: 25, value: 900, format: n0 }, upd);
    function upd() {
      const R = 1000 / k.value, cv = R * s.value, lo = Math.max(cv, b.value), be = b.value / R;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [10, 80], label: 'Share price', format: n0 }, y: { domain: [0, 2400], label: 'Value per bond', format: an }, legend: [{ label: 'Conversion value', color: C1 }, { label: 'Straight bond', color: MUTED }, { label: 'At least this much', color: C3 }], series: [{ type: 'line', data: [[10, 10 * R], [Math.min(80, 2400 / R), Math.min(2400, 80 * R)]], color: C1, width: 2.5, dash: '6 4' }, { type: 'hline', value: b.value, color: MUTED }, { type: 'line', data: [[10, Math.max(b.value, 10 * R)], [Math.max(10, be), Math.max(b.value, 10 * R)], [Math.min(80, 2400 / R), Math.min(2400, 80 * R)]], color: C3, width: 4 }, { type: 'points', data: [[s.value, Math.min(2400, lo)]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Conversion ratio: <b>${n2(R)}</b></span><span>Conversion value: <b>${n0(cv)}</b></span><span>${cv > b.value ? 'Worth more as shares' : 'Worth more as a bond'}</span>`;
      explain(f.calc, [
        ['How many shares is one bond worth?', T`\frac{1000}{${k.value}} = ${F(R)}`],
        ['The market value of these shares:', T`${F(R)}\cdot ${s.value} = ${F(cv)}`],
        ['The bond is worth at least the larger of the two:', T`\max(${F(cv, 0)};\ ${b.value}) = ${F(lo, 0)}`],
        ['In exchange for this right the holder accepts a lower coupon. In reality the price is even higher than the green line, because the share may still rise.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/features',
    kicker: 'CFA Level I · Fixed Income · Readings 47–48',
    title: 'Bond Features, Cash Flows and Types',
    lead: 'A bond is a promise cut into pieces: whoever buys it lends money, and in return gets a timetable of payments. But the promises are of many kinds. Is the money repaid at once or gradually? Is the interest fixed, or does it follow the market? Who may change their mind on the way, and what is the borrower forbidden to do? This chapter teaches how to read a bond.',
    story: [
      ['ft-feat', '<rect x="22" y="8" width="76" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M34 22 H70 M34 32 H86" stroke="currentColor" stroke-width="3"/><circle cx="82" cy="45" r="6" fill="var(--hero-accent)"/>', 'The promise', 'Issuer, maturity, par, coupon'],
      ['ft-ind', '<path d="M34 8 H78 L90 20 V56 H34 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 30 L50 36 L60 24" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M46 42 L58 52 M58 42 L46 52" stroke="currentColor" stroke-width="3"/>', 'The contract', 'What is required, what is forbidden?'],
      ['ft-cf', '<path d="M18 56 V40 M38 56 V40 M58 56 V40 M78 56 V40" stroke="currentColor" stroke-width="9"/><path d="M100 56 V10" stroke="var(--hero-accent)" stroke-width="9"/>', 'The payments', 'Bullet, installments, coupons'],
      ['ft-opt', '<path d="M16 32 H48 M48 32 L80 14 M48 32 L80 50" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="92" cy="12" r="8" fill="var(--hero-accent)"/><circle cx="92" cy="52" r="8" fill="none" stroke="currentColor" stroke-width="3"/>', 'The options', 'Who may change the plan?'],
    ],
    secs: [
      ['ft-theory', 'Theory', 'Theory: a loan that can be sold', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Bond</b><p>A standardized, tradable debt. A loan, by contrast, is a private agreement that is usually not traded.</p></div>
<div><b>Par (face) value</b><p>The principal: the amount that has to be repaid.</p></div>
<div><b>Coupon</b><p>Regular interest, in percent of par value per year.</p></div>
<div><b>Tenor</b><p>How much time is left until the last payment.</p></div>
<div><b>Yield</b><p>The return the bond offers at its current price.</p></div>
<div><b>Basis point (bp)</b><p>One hundredth of a percent: 0.01%.</p></div>
<div><b>Indenture</b><p>The legal contract of the bond.</p></div>
<div><b>Collateral</b><p>Property that the lender may take if the borrower does not pay.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 12th century <b>Venice</b> forced its wealthy citizens to lend money to the state for its wars. Those who needed cash earlier sold their claim to somebody else, and so the bond market was born. The word coupon comes from French: old bonds were large printed sheets, and the holder cut off a small piece (couper = to cut) for each interest payment. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: price and yield are two sides of one thing</h3>
<p>The payments of a fixed-rate bond do not change after issue. If investors want a higher return, there is only one way to get it: to <b>pay less today</b>. Therefore when yields rise, prices fall, and vice versa. This one sentence runs through all of fixed income.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Yield curve</span><p>Yields of one issuer’s bonds plotted against maturity. Usually it slopes upwards (normal): a longer time means more uncertainty. Sometimes downwards: inverted.</p></div>
<div class="fcard"><span class="flabel">Benchmark</span><p>Government bonds usually carry the lowest credit risk of a country, so others are measured against them.</p></div>
<div class="fcard"><span class="flabel">Spread</span><p>What a riskier issuer pays above the benchmark. Company 6.2%, government 4.7% for the same maturity: the spread is 1.5%, that is 150 basis points.</p></div>
</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The promised payments arrive.</b> We calculate with promised cash flows here. What happens if they do not come is the subject of the chapters on credit risk.</p>
<p><b>2. Contracts are enforced.</b> A covenant is worth as much as the court that enforces it.</p>
<p><b>3. Both sides act rationally.</b> The issuer calls the bond if this is cheaper for it, and the holder puts it if this pays more.</p>
<p><b>4. A bondholder has no vote.</b> A shareholder can influence the company at the general meeting. A creditor can only do so through the contract, therefore the contract has to be good.</p>
</div>`],
      ['ft-feat', 'Features', 'The features of a bond', T`
<table class="t"><tr><th>Feature</th><th>Question</th><th>What to know</th></tr>
<tr><td><b>Issuer</b></td><td>who owes the money?</td><td>governments, local governments, quasi-government entities (for example a state railway), supranational institutions (for example the International Monetary Fund), companies, special purpose entities</td></tr>
<tr><td><b>Maturity</b></td><td>until when?</td><td>original maturity of one year or less: <b>money market</b> security; longer: <b>capital market</b> security; none: <b>perpetual</b> bond</td></tr>
<tr><td><b>Par value</b></td><td>how much is repaid?</td><td>at once at maturity, or gradually</td></tr>
<tr><td><b>Coupon</b></td><td>how much interest, how often?</td><td>annual, semiannual, quarterly or monthly; fixed, floating or zero</td></tr>
<tr><td><b>Seniority</b></td><td>who comes first in a bankruptcy?</td><td>all debt precedes shareholders; <b>senior</b> debt precedes <b>junior</b> (subordinated) debt</td></tr>
<tr><td><b>Contingency provisions</b></td><td>may the plan change?</td><td>embedded options: call, put, conversion</td></tr></table>
<div class="fgrid">
<div class="fcard"><span class="flabel">Coupon of one payment</span>$$\frac{\text{par}\cdot\text{coupon rate}}{\text{payments per year}}$$<p>1,000 par, 4.6%, semiannual: 23 every half year.</p></div>
<div class="fcard"><span class="flabel">Floating-rate note</span>$$\text{MRR} + \text{fixed margin}$$<p>MRR: market reference rate. The margin is given in basis points.</p></div>
<div class="fcard"><span class="flabel">Zero-coupon bond</span><p>Also called a pure discount bond. No interest on the way: it is sold cheaply, and the difference is the interest.</p></div>
</div>`],
      ['ft-ind', 'Indenture', 'The bond indenture: sources of repayment and covenants', T`
<deal parties>
<h3>Where does the money for repayment come from?</h3>
<table class="t"><tr><th>Bond</th><th>Source of repayment</th></tr>
<tr><td>Sovereign (national government)</td><td>taxes, and in some countries the ability to create money</td></tr>
<tr><td>Local government</td><td>local taxes, or revenues of a project, for example of a toll road</td></tr>
<tr><td>Corporate, <b>unsecured</b></td><td>operating cash flow only; a general claim on the company</td></tr>
<tr><td>Corporate, <b>secured</b></td><td>operating cash flow, plus a lien (legal claim) on certain assets if it does not pay</td></tr>
<tr><td>Asset-backed</td><td>cash flows of the pool of loans or receivables</td></tr></table>
<h3>Covenants: do’s and don’ts</h3>
<div class="compare">
<div><b>Affirmative covenants: what the issuer must do</b><p>Provide financial reports on time; use the money for the purpose stated; pay taxes and comply with the law; redeem the bond at a premium if the company is taken over. <br><b>Cross-default:</b> if it defaults on any other debt, this bond also counts as defaulted. <br><b>Pari passu:</b> this bond ranks equally with its other senior debts.</p></div>
<div><b>Negative covenants: what the issuer must not do</b><p>Sell and lease back assets; pledge the same collateral twice; issue new debt that ranks ahead of this one (<b>negative pledge</b>); borrow more, buy back shares or pay dividends beyond a limit. <br><b>Incurrence test:</b> it may do this only if, for example, debt/EBITDA stays below 3.5.</p></div>
</div>
<div class="box key"><p>How to tell them apart: an affirmative covenant is usually administrative and costs little. A negative covenant restricts decisions of the management, and thus protects creditors. If it is too strict, though, the company cannot seize good opportunities either, and that is bad for creditors as well.</p></div>`],
      ['ft-cf', 'Principal and coupon', 'Payment structures', T`
<h3>How is the principal repaid?</h3>
<viz am>
<table class="t"><tr><th>Structure</th><th>Principal</th><th>Credit risk for the lender</th></tr>
<tr><td><b>Bullet</b></td><td>all at maturity</td><td>highest</td></tr>
<tr><td><b>Partially amortizing</b></td><td>partly on the way, the rest at the end as a <b>balloon payment</b></td><td>medium</td></tr>
<tr><td><b>Fully amortizing</b></td><td>in equal installments (car loan, home loan)</td><td>lowest</td></tr>
<tr><td><b>Sinking fund</b></td><td>the issuer must retire a certain part of the issue every year, often by drawing lots</td><td>lower; but if yields have fallen, the money comes back at the worst time</td></tr>
<tr><td><b>Waterfall</b></td><td>for asset-backed securities: first the senior tranche gets the principal, then the junior ones; interest is paid to all</td><td>depends on the tranche</td></tr></table>
<h3>How is interest paid?</h3>
<viz coup>
<table class="t"><tr><th>Coupon</th><th>How does it work?</th><th>For whom is it good?</th></tr>
<tr><td><b>Floating-rate note (FRN)</b></td><td>MRR + margin, usually quarterly</td><td>investors who fear rising rates</td></tr>
<tr><td><b>Step-up</b></td><td>rises according to a timetable</td><td>partial protection against rising rates</td></tr>
<tr><td><b>Leveraged loan</b></td><td>MRR + margin; the margin rises if, for example, debt/EBITDA exceeds a limit</td><td>compensates for growing risk</td></tr>
<tr><td><b>Credit-linked</b></td><td>the coupon rises if the rating falls, and falls if it improves</td><td>the same with the rating</td></tr>
<tr><td><b>Payment-in-kind (PIK)</b></td><td>the issuer pays interest with more bonds</td><td>issuers short of cash; higher yield</td></tr>
<tr><td><b>Green bond with step-up</b></td><td>the coupon rises if an environmental target is missed</td><td>an incentive for the issuer</td></tr>
<tr><td><b>Deferred</b></td><td>first coupon only after some time</td><td>large projects without revenue yet</td></tr>
<tr><td><b>Zero-coupon</b></td><td>nothing until the end</td><td>those who do not want to reinvest</td></tr></table>
<h3>Index-linked bonds</h3>
<viz inf>
<p>With <b>interest-indexed</b> bonds only the coupon follows inflation; with <b>capital-indexed</b> ones the principal does, and through it the coupon as well. The latter is more common, for example the US Treasury’s TIPS. At maturity TIPS pay the larger of the indexed and the original principal.</p>`],
      ['ft-opt', 'Options', 'Contingency provisions: call, put, conversion', T`
<viz opt>
<deal call>
<table class="t"><tr><th>Bond</th><th>Whose right?</th><th>When is it used?</th><th>Compared with a straight bond</th></tr>
<tr><td><b>Callable</b></td><td>issuer</td><td>yields fell, or its credit quality improved: it refinances more cheaply</td><td>lower price, higher yield</td></tr>
<tr><td><b>Putable</b></td><td>investor</td><td>yields rose, or the issuer got worse</td><td>higher price, lower yield</td></tr>
<tr><td><b>Convertible</b></td><td>investor</td><td>the share price rose</td><td>higher price, lower yield</td></tr></table>
<div class="fgrid">
<div class="fcard"><span class="flabel">Callable</span>$$\small V_{\text{callable}} = V_{\text{straight}} - V_{\text{call}}$$<p>The investor sold a right.</p></div>
<div class="fcard"><span class="flabel">Putable</span>$$\small V_{\text{putable}} = V_{\text{straight}} + V_{\text{put}}$$<p>The investor bought a right.</p></div>
<div class="fcard"><span class="flabel">Call risk</span><p>The holder does not know when the money comes back, and gets it exactly when it can only be reinvested at a lower yield.</p></div>
</div>
<h3>Convertible bonds</h3>
<viz conv>
<div class="fgrid">
<div class="fcard"><span class="flabel">Conversion ratio</span>$$\frac{\text{par value}}{\text{conversion price}}$$</div>
<div class="fcard"><span class="flabel">Conversion value</span>$$\text{ratio}\cdot\text{share price}$$</div>
<div class="fcard"><span class="flabel">Warrant</span><p>A separate right to buy shares at a fixed price, attached to a straight bond. Unlike conversion, it can be detached and sold.</p></div>
</div>
<div class="box warn"><p><b>Contingent convertible (CoCo):</b> it becomes a share <b>automatically</b> if a trigger is hit, for example if the capital of the bank falls below a set level. Nobody chooses it. Debt turns into equity just when the bank needs it, and just when its shares are worth little.</p></div>`],
      ['ft-law', 'Law and tax', 'Legal, regulatory and tax considerations', T`
<deal map>
<table class="t"><tr><th>Name</th><th>What is it?</th><th>Example</th></tr>
<tr><td><b>Domestic bond</b></td><td>domestic issuer, domestic market, domestic currency</td><td>a Polish company issues in zloty in Warsaw</td></tr>
<tr><td><b>Foreign bond</b></td><td>foreign issuer in the market and currency of another country</td><td>a Brazilian company issues in yen in Tokyo</td></tr>
<tr><td><b>Eurobond</b></td><td>issued outside the jurisdiction of any one country, in any currency; less regulation</td><td>an Indian company issues dollar bonds outside the USA and India: a Eurodollar bond</td></tr>
<tr><td><b>Global bond</b></td><td>traded on the Eurobond market and on at least one domestic market</td><td>World Bank issues</td></tr>
<tr><td><b>Sukuk</b></td><td>complies with Islamic law: no interest; payments count as rent on an underlying asset</td><td>issues in Malaysia</td></tr></table>
<div class="box warn"><p><b>Attention:</b> a Eurobond is not necessarily in euros and is not necessarily European. The prefix gives the currency: Euroyen bond = in yen, traded outside Japan.</p></div>
<p>Eurobonds used to be <b>bearer bonds</b>: whoever held them was the owner. Today almost all bonds are <b>registered</b>. What best explains differences of yields between markets is the <b>currency</b> of the bond, because its yield follows the interest rates of that currency.</p>
<h3>Taxes</h3>
<table class="t"><tr><th>Income</th><th>How is it usually taxed?</th></tr>
<tr><td>Coupon</td><td>as ordinary income, like wages</td></tr>
<tr><td>Gain or loss on sale</td><td>as a capital gain, often at a lower rate, and even lower if it was held for long</td></tr>
<tr><td>Bonds of US municipalities</td><td>interest is mostly exempt from federal tax, and often from tax in the issuer’s state</td></tr>
<tr><td><b>Original issue discount (OID)</b></td><td>the discount counts as interest and is taxed little by little every year, although no cash arrives</td></tr>
<tr><td>Bond issued at a premium</td><td>in some countries part of the premium may be deducted every year</td></tr></table>`],
      ['ft-prac', 'In practice', 'How is it done in practice? Reading a term sheet', T`
<p>An analyst at a fund gets a two-page summary of a new issue: “Northwind Ports, 7-year senior unsecured, 5.75% semiannual, NC3, put at 101 on change of control”. This is how she reads it.</p>
<ol class="steps">
<li><b>Who pays and from what?</b><span class="who">analyst</span><p>A port operator. Unsecured, so only operating cash flow stands behind it. She looks up who has secured loans: they come first.</p></li>
<li><b>Cash flows</b><span class="who">system</span><p>28.75 per 1,000 every half year, 1,000 at the end: bullet.</p></li>
<li><b>NC3</b><span class="who">analyst</span><p>“Non-call 3”: not callable for three years, then yes. So the real maturity may be anything between three and seven years. She compares its yield with that of a callable bond, not of a straight one.</p></li>
<li><b>Change-of-control put</b><span class="who">lawyer</span><p>If the company is sold, she may give the bond back at 101. This protects against a buyer who would load it with debt.</p></li>
<li><b>Covenants</b><span class="who">lawyer</span><p>New debt only if debt/EBITDA is at most 4.0. It is 3.1 now, so there is still room for a lot of borrowing: she notes this as a weakness.</p></li>
<li><b>Law and tax</b><span class="who">back office</span><p>English law, registered, Eurobond, in euros. The coupon arrives without tax deducted.</p></li>
<li><b>Decision</b><span class="who">portfolio manager</span><p>Buys, but half the usual amount, because of the call option and the loose debt limit.</p></li>
</ol>`],
    ],
    deals: {
      parties: { w: 720, h: 250, aria: 'Parties to a bond issue', nodes: { I: { x: 110, y: 60, label: 'Issuer', sub: 'borrows', kind: 'me', w: 130 }, B: { x: 610, y: 60, label: 'Bondholders', sub: 'lend', kind: 'mkt', w: 140 }, T: { x: 360, y: 190, label: 'Trustee', sub: 'represents bondholders', kind: 'bank', w: 170 } }, edges: [{ from: 'B', to: 'I', label: 'principal', color: 'c1', lane: 1 }, { from: 'I', to: 'B', label: 'coupons and repayment', color: 'c3', lane: 1 }, { from: 'I', to: 'T', label: 'reports, collateral', color: 'c4', dash: true }, { from: 'T', to: 'B', label: 'enforces the contract', color: 'muted', dash: true }], caption: 'The indenture stands between the issuer and many thousands of bondholders. The trustee checks on behalf of all of them whether the issuer keeps to it.' },
      call: { type: 'cf', n: 5, ticks: ['issue', 'year 3', 'year 5', 'year 7', 'year 9', 'year 12'], rowH: 74, left: 120, right: 60, aria: 'Call schedule of a 12-year bond', rows: [{ name: 'Call price', sub: '12-year 6%', flows: [{ t: 1, v: 103, text: '103', color: 'c2' }, { t: 2, v: 102, text: '102', color: 'c2' }, { t: 3, v: 101, text: '101', color: 'c2' }, { t: 4, v: 100, text: '100', color: 'c2' }, { t: 5, v: 100, text: 'maturity: 100', color: 'c3' }] }], caption: 'Example of a call schedule. In the first three years the holder has call protection. Then the issuer may redeem, first at 103, later at less and less.' },
      map: { w: 720, h: 260, aria: 'Domestic, foreign and Eurobond', nodes: { P: { x: 110, y: 130, label: 'Polish company', sub: 'issuer', kind: 'me', w: 150 }, W: { x: 590, y: 45, label: 'Warsaw, zloty', sub: 'domestic bond', kind: 'mkt', w: 180 }, N: { x: 590, y: 130, label: 'New York, dollar', sub: 'foreign bond', kind: 'mkt', w: 180 }, L: { x: 590, y: 215, label: 'International, dollar', sub: 'Eurobond (Eurodollar)', kind: 'mkt', w: 190 } }, edges: [{ from: 'P', to: 'W', label: 'under Polish rules', color: 'c1' }, { from: 'P', to: 'N', label: 'under US rules', color: 'c2' }, { from: 'P', to: 'L', label: 'under no national rules', color: 'c4' }], caption: 'The same company, three markets. The question is always: in whose country and under whose rules is the bond traded?' },
    },
    viz: { am: vizAm, coup: vizCoup, inf: vizInf, opt: vizOpt, conv: vizConv },
    qa: [
      ['Explain the difference between affirmative and negative covenants, and give two examples of each.', 'Affirmative covenants state what the issuer must do, for example deliver financial reports on time, or use the proceeds for the stated purpose. Cross-default and pari passu clauses also belong here. Negative covenants state what it must not do, for example issue debt ranking ahead of the bond, or pay dividends above a limit. The latter protect creditors more, but also cost the issuer more, because they restrict its decisions. Covenants that are too strict may harm the company, and so its creditors too.', ['must do / must not do', 'examples', 'protection of creditors', 'cost of strictness']],
      ['Compare bullet and amortizing structures from the investor’s point of view.', 'With a bullet structure the whole principal is due at maturity, so credit risk remains large to the end, and the issuer has to refinance a large amount at once. With an amortizing structure the principal returns gradually, thus credit risk falls. In exchange the investor has to reinvest larger amounts on the way, which is bad if yields have fallen. A partially amortizing bond with a balloon payment lies between the two.', ['timing of principal', 'credit risk', 'reinvestment risk', 'balloon']],
      ['Who benefits from a call provision, and how does this appear in the price?', 'The issuer. If yields fall or its credit quality improves, it can redeem the bond at the call price and borrow more cheaply. For the investor this means call risk: the money comes back when it can be reinvested only at lower yields, and the price cannot rise much above the call price. Therefore a callable bond is worth less than an identical straight bond, by the value of the call option, and it offers a higher yield.', ['issuer’s right', 'refinancing', 'price ceiling', 'higher yield']],
      ['How does a capital-indexed bond protect against inflation, and why is an interest-indexed one weaker?', 'With a capital-indexed bond the principal is raised by inflation, and the fixed coupon rate is applied to the raised principal. So both coupons and repayment keep their purchasing power, and the coupon rate can be regarded as a real rate. With an interest-indexed bond only the coupon is adjusted; the principal stays at its original amount, so its purchasing power falls during the term. The longer the term, the greater the difference.', ['principal indexed', 'coupon follows', 'real rate', 'principal unprotected']],
      ['What is the difference between a convertible bond and a CoCo?', 'With a convertible the holder decides: if the share price rises, they exchange the bond for shares; this is a valuable right, therefore the yield is lower. With a contingent convertible the exchange happens automatically if a trigger occurs, typically if the bank’s capital falls below a limit. This is not a right but a risk for the holder, since it takes effect in bad times. In exchange a CoCo offers a higher yield.', ['holder’s choice', 'automatic trigger', 'lower vs higher yield', 'bank capital']],
      ['What is a Eurobond, and how does it differ from a foreign bond?', 'A Eurobond is issued outside the jurisdiction of any one country, and may be in any currency. It is less regulated, and is named after its currency, for example Eurodollar bond. A foreign bond is issued by a foreign borrower in the domestic market of another country, in the currency and under the rules of that country. A Eurobond that is also traded on at least one domestic market is called a global bond.', ['no single jurisdiction', 'any currency', 'foreign bond: local rules', 'global bond']],
    ],
    probs: [
      ['Amortizing bond', 'A 4-year bond with par value 1,000 pays 7% a year and is fully amortizing. What is the annual payment? How much of the second payment is interest?', [
        ['Payment', T`$$A = \frac{1000\cdot 0.07}{1 - 1.07^{-4}} = 295.23$$`],
        ['First year', T`$$\text{interest } 70.00,\quad \text{principal } 225.23,\quad \text{left } 774.77$$`],
        ['Second year', T`$$774.77\cdot 0.07 = 54.23$$`],
        ['Interpretation', 'The payment is constant, but the share of interest fell from 70 to 54.']]],
      ['With a balloon', 'The same bond, but 300 of the principal remains for the end. What is the regular payment, and what is the last one?', [
        ['Present value of the balloon', T`$$\frac{300}{1.07^4} = 228.87$$`],
        ['Regular payment', T`$$\frac{(1000 - 228.87)\cdot 0.07}{1 - 1.07^{-4}} = 227.66$$`],
        ['Last payment', T`$$227.66 + 300 = 527.66$$`]]],
      ['Floater', 'An FRN with par value 1 million pays MRR + 140 basis points every quarter. MRR for the coming quarter is 3.2%. How much is the coupon?', [
        ['Annual rate', T`$$3.2\% + 1.4\% = 4.6\%$$`],
        ['Quarterly amount', T`$$1{,}000{,}000\cdot\frac{0.046}{4} = 11{,}500$$`],
        ['Note', 'The next coupon is set again at the start of the next quarter.']]],
      ['Inflation-linked bond', 'A capital-indexed bond has par value 1,000 and pays a coupon of 2.4% semiannually. Inflation is 1.5% in the first half year and 0.8% in the second. How much are the two coupons?', [
        ['Principal after half a year', T`$$1000\cdot 1.015 = 1015.00$$`],
        ['First coupon', T`$$1015.00\cdot 1.2\% = 12.18$$`],
        ['Principal after a year', T`$$1015.00\cdot 1.008 = 1023.12$$`],
        ['Second coupon', T`$$1023.12\cdot 1.2\% = 12.28$$`]]],
      ['Convertible', 'Par value 1,000, conversion price 62.50, share price 71, price of the bond 1,210. Is it worth converting today?', [
        ['Conversion ratio', T`$$\frac{1000}{62.50} = 16$$`],
        ['Conversion value', T`$$16\cdot 71 = 1136$$`],
        ['Decision', 'No. It could be sold as a bond for 1,210, which is 74 more. The difference is the price of the protection the bond offers if the share falls.']]],
      ['Is it worth calling?', 'A company has 80 million of bonds with a coupon of 7%, callable at 103. It could issue new ones at 5.2%. How much interest does it save a year, and what is the premium of the call?', [
        ['New amount needed', T`$$80\cdot 1.03 = 82.4\ \text{million}$$`],
        ['Annual interest before and after', T`$$80\cdot 7\% = 5.60,\qquad 82.4\cdot 5.2\% = 4.28$$`],
        ['Saving', T`$$5.60 - 4.28 = 1.32\ \text{million a year}$$`],
        ['Interpretation', 'The extra 2.4 million of debt is recovered in about two years of saved interest, so if a few years are left, it is worth calling.']]],
    ],
    mcq: [
      ['A security with an original maturity of nine months belongs to the:', ['capital market', 'money market', 'perpetual bonds'], 1, 'One year or less.'],
      ['Yields rise. The price of a fixed-rate bond:', ['rises', 'falls', 'does not change'], 1, 'The payments are fixed, so only a lower price gives a higher yield.'],
      ['The clause that this bond counts as defaulted if the issuer defaults on another debt is called:', ['pari passu', 'negative pledge', 'cross-default'], 2, 'It is an affirmative covenant.'],
      ['Which is a negative covenant?', ['Quarterly reports to bondholders', 'Limit on dividends if debt/EBITDA is above 3', 'Use of proceeds for the project stated'], 1, 'It restricts an action.'],
      ['With a fully amortizing bond, as time passes the interest part of the payment:', ['rises', 'falls', 'is constant'], 1, 'Interest is due on a smaller and smaller balance.'],
      ['Which payment structure has the highest credit risk, other things being equal?', ['Bullet', 'Sinking fund', 'Fully amortizing'], 0, 'The whole principal is outstanding to the end.'],
      ['An investor who expects rising rates will prefer:', ['a floating-rate note', 'a zero-coupon bond', 'a fixed coupon bond'], 0, 'Its coupon follows the market.'],
      ['The coupon rate of TIPS is 2%, semiannual, par 1,000. After six months with 1% inflation the coupon is:', ['10.00', '10.10', '20.20'], 1, T`$1010\cdot 1\%$.`],
      ['Compared with an identical straight bond, the yield of a putable bond is:', ['lower', 'the same', 'higher'], 0, 'The investor pays for the right.'],
      ['Par value 1,000, conversion price 25, share price 30. Conversion value:', ['750', '1,000', '1,200'], 2, T`$40\cdot 30$.`],
      ['A Japanese company issues pound sterling bonds outside Japan and the United Kingdom. This is a:', ['foreign bond', 'Eurobond', 'domestic bond'], 1, 'Eurosterling.'],
      ['The increase in value of an original issue discount bond towards par is typically taxed as:', ['capital gain at maturity', 'interest income year by year', 'tax-free income'], 1, 'Even though no cash arrives.'],
    ],
    sum: {
      formulas: [
        ['one coupon payment', T`$\text{par}\cdot c/m$`, 'm: payments per year'],
        ['fully amortizing', T`$A = \dfrac{\text{par}\cdot r}{1 - (1+r)^{-N}}$`, 'interest first, the rest is principal'],
        ['balloon', T`$\text{par} - PV(\text{balloon})$`, 'only this part is amortized'],
        ['floater', T`$\text{MRR} + \text{margin}$`, 'divide by the number of payments'],
        ['capital-indexed', T`$\text{par}\cdot(1+\pi)\cdot c/m$`, 'principal first, then coupon'],
        ['conversion ratio and value', T`$\text{par}/\text{conversion price},\ \times\ \text{share price}$`, ''],
        ['callable, putable', T`$V_{\text{straight}} - V_{\text{call}},\ V_{\text{straight}} + V_{\text{put}}$`, ''],
      ],
      mistakes: [['Thinking a Eurobond is in euros.', 'Outside the jurisdiction of one country, in any currency.'], ['Thinking the call option belongs to the investor.', 'It is the issuer’s right, therefore the yield is higher.'], ['Calculating the coupon of an indexed bond on the original par.', 'First adjust the principal.'], ['Treating a CoCo as a convertible.', 'It converts automatically, in bad times.'], ['Thinking sinking funds only have advantages.', 'Lower credit risk, but more reinvestment risk.']],
      terms: [['tenor', 'time left to maturity'], ['indenture', 'the contract of the bond'], ['covenant', 'a duty or prohibition in the contract'], ['lien', 'legal claim on an asset'], ['bullet / balloon', 'whole / remaining principal at the end'], ['call protection', 'period in which the bond cannot be called'], ['warrant', 'detachable right to buy shares'], ['OID', 'bond issued well below par']],
      goals: [['Features of a fixed-income security', '<a href="#ft-feat">Part 1</a>'], ['Contents of the indenture; affirmative and negative covenants', '<a href="#ft-ind">Part 2</a>, T1'], ['Cash flow structures', '<a href="#ft-cf">Part 3</a>, T2, T4, P1 to P4'], ['Contingency provisions: for the issuer or for the investor', '<a href="#ft-opt">Part 4</a>, T3, T5, P5, P6'], ['Legal, regulatory and tax considerations', '<a href="#ft-law">Part 5</a>, T6']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { MRR: ['Market reference rate', 'Short-term interest rate of the market, for example SOFR.'], A: ['Regular payment', 'Interest and repayment together.'], Vc: ['Value of the callable bond', ''], Vs: ['Value of the straight bond', 'The same bond without the option.'], Vp: ['Value of the putable bond', ''], Vo: ['Value of the option', ''], pi: ['Inflation of the period', ''], c: ['Coupon rate per year', ''], m: ['Payments per year', ''], r: ['Interest rate per period', ''], N: ['Number of payments', ''] },
    symbols: [[T`\text{MRR}`, 'MRR'], [T`V_{\text{callable}}`, 'Vc'], [T`V_{\text{straight}}`, 'Vs'], [T`V_{\text{putable}}`, 'Vp'], [T`V_{\text{call}}`, 'Vo'], [T`V_{\text{put}}`, 'Vo'], [T`\pi`, 'pi'], ['A', 'A'], ['N', 'N'], ['c/m', 'c'], ['r', 'r']],
    terms: [['special purpose entities', 'Companies founded only to buy a pool of assets and issue securities against it.'], ['EBITDA', 'Earnings before interest, taxes, depreciation and amortization.'], ['reinvest', 'To invest again the money received on the way.'], ['refinances', 'Takes a new debt to repay the old one.'], ['drawing lots', 'Chance decides whose bond is repaid.'], ['tranche', 'A slice of an issue with its own place in the order of payments.'], ['toll road', 'A road whose users pay.'], ['deflation', 'A falling price level.']],
  });
})();
