/* FRM Part I · Financial Markets and Products · Mortgages and Mortgage-Backed Securities
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const pay = (A, r, n) => r === 0 ? A / n : A * r / (1 - (1 + r) ** -n);
  function vizAm(root) {
    const f = frame(root, 'Fixed-rate mortgage: who gets the instalment?', 'Constant monthly payment, interest compounded monthly.');
    const A = slider(f.ctr, { label: 'Loan', min: 50000, max: 600000, step: 10000, value: 300000, format: n0 }, upd);
    const R = slider(f.ctr, { label: 'Yearly rate', min: 0.02, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 10, max: 30, step: 5, value: 30, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Look at month', min: 1, max: 360, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const r = R.value / 12, N = n.value * 12, X = pay(A.value, r, N), bal = m => X * (1 - (1 + r) ** -(N - m)) / r, m = Math.min(k.value, N), i = bal(m - 1) * r, xs = linspace(0, N, 60);
      draw(f.plot, { height: 200, x: { domain: [0, N], label: 'Month', format: n0 }, y: { domain: [0, X * 1.15], label: 'Monthly payment', format: n0 }, legend: [{ label: 'interest', color: C2 }, { label: 'principal repaid', color: C1 }], series: [{ type: 'line', data: xs.map(x => [x, bal(x) * r]), color: C2, width: 3 }, { type: 'line', data: xs.map(x => [x, X - bal(x) * r]), color: C1, width: 3 }, { type: 'vline', value: m, color: MUTED }] });
      f.out.innerHTML = `<span>Payment: <b>${n2(X)}</b></span><span>Month ${n0(m)}: interest <b>${n2(i)}</b>, principal <b>${n2(X - i)}</b></span><span>Still owed: <b>${n0(bal(m))}</b></span><span>Interest in total: <b>${n0(X * N - A.value)}</b></span>`;
      explain(f.calc, [
        ['Monthly payment:', T`X = \frac{A\,r}{1 - (1+r)^{-n}} = \frac{${F(A.value, 0)}\cdot ${F(r, 6)}}{1 - ${F(1 + r, 6)}^{-${F(N, 0)}}} = ${F(X, 2)}`],
        [`Interest in month ${n0(m)}:`, T`${F(bal(m - 1), 2)}\cdot ${F(r, 6)} = ${F(i, 2)}`],
        ['Remaining debt = present value of the remaining instalments at the loan rate.', T`${F(X, 2)}\cdot\frac{1 - ${F(1 + r, 6)}^{-${F(N - m, 0)}}}{${F(r, 6)}} = ${F(bal(m), 0)}`],
      ]);
    }
    upd();
  }

  function vizPool(root) {
    const f = frame(root, 'Figures of a mortgage pool', 'Three groups of loans. Weights are the outstanding amounts.');
    const a = slider(f.ctr, { label: 'Loans with 4.0%, 340 months (million)', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Loans with 5.5%, 280 months (million)', min: 5, max: 100, step: 5, value: 50, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Loans with 7.0%, 200 months (million)', min: 0, max: 100, step: 5, value: 10, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'SMM (prepaid per month)', min: 0, max: 0.05, step: 0.0005, value: 0.005, format: p2 }, upd);
    function upd() {
      const w = [a.value, b.value, c.value], t = w[0] + w[1] + w[2], wac = (w[0] * 4 + w[1] * 5.5 + w[2] * 7) / t, wam = (w[0] * 340 + w[1] * 280 + w[2] * 200) / t, cpr = 1 - (1 - s.value) ** 12, r = wac / 1200, X = pay(t, r, wam), pr = X - t * r, pp = s.value * (t - pr);
      f.plot.innerHTML = table(['', 'Million'], [['Pool at the beginning', n2(t)], ['Interest paid by borrowers', n3(t * r)], ['Scheduled principal', n3(pr)], ['Prepayments', n3(pp)], ['Pool at the end', n2(t - pr - pp)], ['Interest to investors (WAC − 0.5% fees)', n3(t * (wac - 0.5) / 1200)]], [3]);
      f.out.innerHTML = `<span>WAC: <b>${n2(wac)}%</b></span><span>WAM: <b>${n0(wam)} months</b></span><span>CPR: <b>${p2(cpr)}</b></span><span>PSA (month 30 or later): <b>${n0(cpr / 0.06 * 100)}%</b></span>`;
      explain(f.calc, [
        ['WAC:', T`\frac{${F(w[0], 0)}\cdot 4 + ${F(w[1], 0)}\cdot 5.5 + ${F(w[2], 0)}\cdot 7}{${F(t, 0)}} = ${F(wac, 2)}\%`],
        ['CPR:', T`1 - (1 - ${F(s.value, 4)})^{12} = ${P(cpr, 2)}`],
        ['Prepayments refer to the debt after the scheduled repayment:', T`${F(s.value, 4)}\cdot(${F(t, 0)} - ${F(pr, 3)}) = ${F(pp, 3)}`],
      ]);
    }
    upd();
  }

  const cprf = i => 0.05 + 0.4 / (1 + Math.exp(-300 * (i - 0.01)));
  function flows(cpr) { let B = 100, out = []; const r = 0.055 / 12, sm = 1 - (1 - cpr) ** (1 / 12); for (let m = 1; m <= 360; m++) { const X = pay(B, r, 361 - m), p = X - B * r, q = sm * (B - p); out.push([B * 0.05 / 12, p + q]); B -= p + q; } return out; }
  function vizPrep(root) {
    const f = frame(root, 'Prepayment, IO and PO', 'Pool: borrowers pay 5.5%, investors receive 5%. Everybody refinances more frequently when market rates are lower.');
    const y = slider(f.ctr, { label: 'Current mortgage rate', min: 0.02, max: 0.09, step: 0.0025, value: 0.055, format: p2 }, upd);
    const tab = linspace(0.02, 0.09, 28).map(u => { const L = flows(cprf(0.055 - u)), d = 1 + (u - 0.01) / 12; let io = 0, po = 0; L.forEach((z, i) => { const q = d ** -(i + 1); io += z[0] * q; po += z[1] * q; }); return [u, io, po]; });
    function upd() {
      const c = cprf(0.055 - y.value), L = flows(c), d = 1 + (y.value - 0.01) / 12; let io = 0, po = 0, w = 0; L.forEach((z, i) => { const q = d ** -(i + 1); io += z[0] * q; po += z[1] * q; w += z[1] * (i + 1) / 1200; });
      draw(f.plot, { height: 220, x: { domain: [0.02, 0.09], label: 'Current mortgage rate', format: p0 }, y: { domain: [0, 125], label: 'Value per 100', format: n0 }, legend: [{ label: 'whole pool', color: C1 }, { label: 'PO', color: C4 }, { label: 'IO', color: C2 }], series: [{ type: 'line', data: tab.map(z => [z[0], z[1] + z[2]]), color: C1, width: 3 }, { type: 'line', data: tab.map(z => [z[0], z[2]]), color: C4, width: 2.6 }, { type: 'line', data: tab.map(z => [z[0], z[1]]), color: C2, width: 2.6 }, { type: 'vline', value: y.value, color: MUTED }] });
      f.out.innerHTML = `<span>CPR: <b>${p1(c)}</b></span><span>Average life: <b>${n1(w)} years</b></span><span>Pool <b>${n1(io + po)}</b> = IO <b>${n1(io)}</b> + PO <b>${n1(po)}</b></span>`;
      explain(f.calc, [
        ['Refinancing incentive:', T`5.5\% - ${P(y.value, 2)} = ${PP(0.055 - y.value, 2)} \Rightarrow CPR = ${P(c, 1)}`],
        ['If rates fall, the whole pool rises only a little (<b>negative convexity</b>), because money comes back exactly when it can only be reinvested poorly.', null],
        ['The PO gains strongly from falling rates, as repayment comes earlier. The IO loses, as interest ends: it is one of the few securities that gain when rates rise. (Simplified model with a made-up prepayment function.)', null],
      ]);
    }
    upd();
  }

  function vizOas(root) {
    const f = frame(root, 'Option-adjusted spread by Monte Carlo', '300 interest rate paths; prepayments depend on the rate on each path.');
    const px = slider(f.ctr, { label: 'Market price', min: 92, max: 106, step: 0.5, value: 99, format: n1 }, upd);
    const v = slider(f.ctr, { label: 'Fluctuation of rates a year', min: 0, max: 0.02, step: 0.002, value: 0.01, format: p1 }, calc);
    let P = [];
    function sim(sig) {
      const R = rng(4), out = [];
      for (let k = 0; k < 150; k++) { const e = Array.from({ length: 90 }, () => normal(R)); [1, -1].forEach(g => { let r = 0.04, B = 100, L = 0; const fl = []; for (let q = 0; q < 90; q++) { r = Math.max(0.0005, r + 0.1 * (0.04 - r) / 4 + sig * Math.sqrt(0.25) * g * e[q]); L += r / 4; const c = cprf(0.055 - (r + 0.015)), n = 90 - q, X = pay(B, 0.055 / 4, n), p = X - B * 0.055 / 4, s = (1 - (1 - c) ** 0.25) * (B - p); fl.push([(q + 1) / 4, (B * 0.0125 + p + s) * Math.exp(-L)]); B -= p + s; } out.push(fl); }); }
      return out;
    }
    const val = o => mean(P.map(fl => fl.reduce((m, z) => m + z[1] * Math.exp(-o * z[0]), 0)));
    function calc() { P = sim(v.value); const A = Array(90).fill(0); P.forEach(fl => fl.forEach((z, i) => { A[i] += z[1] / P.length; })); P = [A.map((x, i) => [(i + 1) / 4, x])]; upd(); }
    function upd() {
      let lo = -0.05, hi = 0.1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (val(m) > px.value) lo = m; else hi = m; } const o = (lo + hi) / 2, X = linspace(-0.02, 0.05, 30), Y = X.map(val);
      draw(f.plot, { height: 210, x: { domain: [-0.02, 0.05], label: 'Spread added to all rates', format: p0 }, y: { domain: [Math.min(...Y, 91), Math.max(...Y, 107)], label: 'Average present value', format: n0 }, series: [{ type: 'hline', value: px.value, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[o, px.value]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Model value without spread: <b>${n2(val(0))}</b></span><span>OAS: <b>${n0(o * 1e4)} basis points</b></span>`;
      explain(f.calc, [
        ['Average of present values over all paths', T`\frac{1}{M}\sum_{k=1}^{M}\sum_t \frac{CF_{t,k}}{e^{(\bar r_{t,k} + OAS)\,t}} = ${F(px.value, 1)} \Rightarrow OAS = ${F(o * 1e4, 0)}\text{ bp}`],
        ['The cost of the prepayment option has already been deducted, so the OAS shows what remains for liquidity, model and other risk. A high OAS may mean cheap, or a wrong prepayment model.', null],
      ]);
    }
    calc();
  }

  function vizRoll(root) {
    const f = frame(root, 'Dollar roll: lending a mortgage pool for a month', 'Sell for delivery this month, buy back a similar pool for delivery next month.');
    const a = slider(f.ctr, { label: 'Price this month', min: 98, max: 104, step: 0.05, value: 101.5, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Price drop to next month', min: 0, max: 0.8, step: 0.01, value: 0.3, format: n2 }, upd);
    const i = slider(f.ctr, { label: 'Interest on invested money', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const c = 5 / 12, I = a.value * i.value / 12, pp = 0.8 * (a.value - 100) / 100, v = d.value + I - c + pp, imp = (c - pp - d.value) / a.value * 12;
      f.plot.innerHTML = table(['Per 100 of principal', 'Rolling', 'Holding'], [['Price drop', s3(d.value), ''], ['Interest on sale proceeds', s3(I), ''], ['Coupon (5% / 12)', '', s3(c)], ['Repayment at par (0.8% of the pool)', '', s3(-pp)], ['Total', s3(d.value + I), s3(c - pp)]], [4]);
      f.out.innerHTML = `<span>Advantage of rolling: <b>${s3(v)}</b></span><span>Implied financing cost: <b>${p2(imp)}</b></span>`;
      explain(f.calc, [
        ['Implied financing rate:', T`\frac{${F(c, 3)} - ${FP(pp, 3)} - ${F(d.value, 2)}}{${F(a.value, 2)}}\cdot 12 = ${PP(imp, 2)}`],
        ['Unlike in a repo, one does not get the same pool back but a similar one, and coupon and repayments go to the partner in the meantime.', null],
      ]);
    }
    upd();
  }
  const s3 = x => (x < -0.0005 ? '−' : x > 0.0005 ? '+' : '') + Math.abs(x).toFixed(3);

  KT.chapter({
    id: 'frm1fmp/mbs', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 18',
    title: 'Mortgages and Mortgage-Backed Securities',
    lead: 'Whoever takes out a mortgage in the USA may repay it at any time without a penalty. For the borrower this is freedom, for the investor a sold option: money returns exactly when nobody needs it. All peculiarities of mortgage-backed securities follow from this one right.',
    tex: T`\htmlClass{c-beta}{CPR} = 1 - (1 - \htmlClass{c-prem}{SMM})^{12}`,
    legend: [['c-beta', 'prepayment rate per year'], ['c-prem', 'prepayment rate per month']],
    story: [
      ['mb-am', '<path d="M12 54 V20 L108 54 Z" fill="currentColor"/><path d="M12 12 H108" stroke="var(--hero-accent)" stroke-width="6"/>', 'Amortisation', 'Same payment, changing content'],
      ['mb-pool', '<path d="M10 30 V20 L22 11 L34 20 V30 Z M44 30 V20 L56 11 L68 20 V30 Z M78 30 V20 L90 11 L102 20 V30 Z" fill="currentColor"/><path d="M22 34 L50 46 M56 34 V44 M90 34 L62 46" stroke="currentColor" stroke-width="3"/><rect x="38" y="46" width="36" height="14" fill="var(--hero-accent)"/>', 'Pools', 'Thousands of loans, one security'],
      ['mb-prep', '<path d="M12 14 C40 16 60 24 108 54" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 8 C30 34 60 48 108 54" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="8 5"/>', 'Prepayment', 'The sold option'],
      ['mb-oas', '<path d="M12 32 C40 32 60 12 108 8 M12 32 C40 32 60 24 108 22 M12 32 C40 32 60 42 108 44 M12 32 C40 32 60 52 108 56" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 32 H108" stroke="var(--hero-accent)" stroke-width="5"/>', 'Option-adjusted spread', 'Average over many paths'],
    ],
    secs: [
      ['mb-theory', '0. Theory', 'A right that costs the investor money', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Amortisation</b><p>Repayment in instalments.</p></div>
<div><b>Prepayment</b><p>Repayment earlier than scheduled.</p></div>
<div><b>Pass-through</b><p>Security that passes on the payments of a pool, after fees.</p></div>
<div><b>Agency</b><p>Ginnie Mae (state guarantee), Fannie Mae and Freddie Mac.</p></div>
<div><b>WAC, WAM</b><p>Average rate and remaining life, weighted with amounts.</p></div>
<div><b>SMM, CPR</b><p>Share prepaid per month, per year.</p></div>
<div><b>CMO</b><p>Tranches that divide the prepayment risk.</p></div>
<div><b>OAS</b><p>Spread after deducting the value of the option.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Ginnie Mae guaranteed the first pass-through security in 1970. In 1983 Freddie Mac issued the first CMO with the help of Salomon Brothers and First Boston, since many investors did not want 30 years of uncertainty. In 1994, when interest rates rose surprisingly, prepayments collapsed, durations doubled, and David Askin’s fund, which was regarded as market neutral, lost 600 million dollars in a few weeks. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the borrower holds a call option</h3>
<p>Prepaying means buying back one’s own debt at par. This is worthwhile if interest rates have fallen. The investor has sold this option and receives a higher coupon in return. Unlike a professional option holder, borrowers do not exercise optimally: some move house, others do not bother.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The agency pays in the event of default.</b> For agency securities only prepayment risk remains; for private ones credit risk is added.</p>
<p><b>2. Borrowers behave as in the past.</b> New refinancing by telephone or app makes them faster than the model.</p>
<p><b>3. The pool is large.</b> With few loans, chance prevails over the average.</p>
</div>`],
      ['mb-am', '1. Amortisation', 'Same payment, changing content', T`
<table class="t"><thead><tr><th>Type</th><th>Feature</th></tr></thead><tbody>
<tr><td>Fixed rate (FRM)</td><td>15 or 30 years, usual in the USA</td></tr>
<tr><td>Variable rate (ARM)</td><td>rate is adjusted, frequently after some fixed years; caps limit the increase</td></tr>
<tr><td>Prime / subprime</td><td>good / weak creditworthiness (FICO score, loan-to-value, debt-to-income)</td></tr>
<tr><td>Conforming / jumbo</td><td>within / above the limits of the agencies</td></tr>
<tr><td>Non-recourse</td><td>in some states the borrower is only liable with the house</td></tr>
</tbody></table>
<viz vizAm>`],
      ['mb-pool', '2. Pools', 'Thousands of loans, one security', T`
<deal dealMbs>
<viz vizPool>
<table class="t"><thead><tr><th>Trading</th><th>What is agreed</th></tr></thead><tbody>
<tr><td>Specified pool</td><td>a certain pool with known features</td></tr>
<tr><td>TBA (to be announced)</td><td>only agency, maturity, coupon, price, amount and month; the seller names the pools two days before delivery and picks the cheapest</td></tr>
</tbody></table>
<viz vizRoll>
<p>Four reasons for a dollar roll below the financing rate: strong demand for delivery this month, expected prepayments, the cheapest-to-deliver option of the partner, and return of a similar, not identical pool.</p>`],
      ['mb-prep', '3. Prepayment', 'The sold option', T`
<table class="t"><thead><tr><th>Reason</th><th>Pattern</th></tr></thead><tbody>
<tr><td>Refinancing</td><td>S-curve: little if rates are higher, strong increase from about one point advantage, then a ceiling. After a first wave <b>burnout</b>: whoever remains reacts slowly</td></tr>
<tr><td>Turnover (sale of the house)</td><td>seasonal: more in summer; increases in the first 30 months (<b>seasoning</b>)</td></tr>
<tr><td>Default</td><td>the agency repays the principal, which looks like a prepayment to the investor</td></tr>
<tr><td>Curtailment</td><td>partial repayment, above all with old loans</td></tr>
</tbody></table>
<viz vizPrep>
<table class="t"><thead><tr><th>Agency product</th><th>Who bears prepayment risk?</th></tr></thead><tbody>
<tr><td>Pass-through</td><td>all equally</td></tr>
<tr><td>CMO, sequential tranches A, B, C</td><td>A first (short), C last (long)</td></tr>
<tr><td>PAC with support tranche</td><td>the PAC has a fixed schedule, the support tranche absorbs deviations</td></tr>
<tr><td>IO and PO</td><td>separated: interest or principal only</td></tr>
</tbody></table>
<p>The security structures are treated in detail in <a href="#/cfa1fi/mbs">Mortgage-backed securities</a>.</p>`],
      ['mb-oas', '4. Option-adjusted spread', 'Average over many paths', T`
<ol>
<li>Simulate risk-neutral paths of interest rates.</li>
<li>Calculate the prepayments on each path with the model, because they depend on the whole previous path (burnout).</li>
<li>Discount the payments with the rates of the path, and average.</li>
<li>Look for the constant spread that makes the average equal to the market price.</li>
</ol>
<viz vizOas>`],
      ['mb-prac', 'In practice', 'Buying a pool instead of TBA', T`
<ol class="steps">
<li><b>TBA as a yardstick</b><span class="who">trader</span><p>30 years, 5.5%: 100.25 for delivery next month.</p></li>
<li><b>Look for features</b><span class="who">analyst</span><p>Small loans: refinancing is less worthwhile because of fixed costs.</p></li>
<li><b>Estimate CPR</b><span class="who">quant</span><p>With rates −1%: pool 18%, TBA 35%.</p></li>
<li><b>Calculate OAS</b><span class="who">quant</span><p>How much more may the pool cost with the same OAS?</p></li>
<li><b>Pay up</b><span class="who">trader</span><p>Price 100.25 + 0.60.</p></li>
<li><b>Hedge</b><span class="who">risk manager</span><p>Treasury futures or swaps according to effective duration; adjust daily because of negative convexity.</p></li>
<li><b>Compare monthly</b><span class="who">analyst</span><p>Actual prepayments (factor on the fourth business day) versus model.</p></li>
<li><b>Stress</b><span class="who">risk manager</span><p>+2%: how long does the pool become?</p></li>
</ol>`],
    ],
    deals: { dealMbs: { w: 740, h: 270, aria: 'From the borrower to the investor', nodes: { B: { x: 85, y: 65, label: 'Borrowers', sub: 'pay 5.5%', kind: 'me', w: 125 }, S: { x: 280, y: 65, label: 'Servicer', sub: 'keeps 0.25%', kind: 'bank', w: 125 }, P: { x: 470, y: 65, label: 'Pool', sub: 'trust', kind: 'bank', w: 115 }, I: { x: 655, y: 65, label: 'Investors', sub: 'receive 5.0%', kind: 'mkt', w: 125 }, G: { x: 470, y: 205, label: 'Agency', sub: 'guarantee, 0.25%', kind: 'mkt', w: 150 } }, edges: [{ from: 'B', to: 'S', label: '', color: 'c1' }, { from: 'S', to: 'P', label: '', color: 'c1' }, { from: 'P', to: 'I', label: '', color: 'c1' }, { from: 'G', to: 'P', label: 'pays on default', color: 'c2', dash: true }], caption: 'Interest, scheduled principal and prepayments pass through the pool; fees explain the difference between WAC and coupon.' } },
    viz: { vizAm, vizPool, vizRoll, vizPrep, vizOas },
    qa: [
      ['How is the payment of a fixed-rate mortgage determined, and how does its composition change?', 'The payment is chosen such that the present value of all instalments at the loan rate equals the amount borrowed. Interest is charged on the outstanding debt, so at the beginning most of the payment is interest and at the end nearly all is principal. The remaining debt at any time is the present value of the remaining instalments at the loan rate.', ['annuity', 'interest first, principal later', 'remaining debt = present value']],
      ['Define WAC, WAM, SMM and CPR.', 'WAC is the average interest rate and WAM the average remaining life of the loans, both weighted with outstanding amounts. SMM is the share of the remaining principal, after scheduled repayments, that is prepaid in a month. CPR converts it to a year: 1 − (1 − SMM)^12.', ['weighted averages', 'monthly share', 'annualised']],
      ['What does a TBA trade agree on, and what is a dollar roll?', 'In a TBA trade only agency, maturity, coupon, price, amount and settlement month are fixed; the seller later chooses the pools and delivers the cheapest. In a dollar roll one sells a TBA for this month and at the same time buys one for next month. This is similar to a repo, but one gets back a different pool, and the partner keeps the payments of the month.', ['six features', 'cheapest to deliver', 'sell now, buy back later']],
      ['Explain the main causes of prepayments and the term burnout.', 'Refinancing after a fall in rates is the most important one and follows an S-curve. Then there are sales of houses, which depend on season and age of the loan, defaults, in which the guarantor repays, and voluntary partial repayments. Burnout means that after a wave of refinancing those borrowers remain who react slowly, so that another fall in rates causes fewer prepayments.', ['refinancing S-curve', 'turnover, default, curtailment', 'burnout']],
      ['How is a mortgage-backed security valued with Monte Carlo simulation, and what does the OAS express?', 'One simulates paths of interest rates, determines prepayments and payments on each path, discounts them with the rates of the path and averages. A tree is less suitable because prepayments depend on the path. The OAS is the spread added to all rates that makes the average equal to the market price: the additional return after the cost of the prepayment option, dependent on the model.', ['paths, prepayments, average', 'path-dependent', 'spread after option cost']],
    ],
    probs: [
      ['Mortgage payment (3 points)', '300,000 at 5% over 30 years. Monthly payment? Interest and principal in the first month?', [
        ['Payment', T`$$\frac{300{,}000\cdot 0.0041667}{1 - 1.0041667^{-360}} = 1{,}610.46$$`],
        ['Interest', T`$$1{,}250.00$$`],
        ['Principal', T`$$360.46$$`]]],
      ['Remaining debt (3 points)', 'The same loan after 20 years. Remaining debt?', [
        ['Present value of 120 instalments', T`$$1{,}610.46\cdot\frac{1 - 1.0041667^{-120}}{0.0041667} = 151{,}836$$`],
        ['Comment', 'After two thirds of the time half is still owed.']]],
      ['Prepayment (3 points)', 'SMM = 1%. CPR? Pool of 500 million with a scheduled repayment of 0.7 million: prepayment of the month?', [
        ['CPR', T`$$1 - 0.99^{12} = 11.36\%$$`],
        ['Prepayment', T`$$1\%\cdot 499.3 = 4.99\ \text{million}$$`]]],
      ['Pool (2 points)', 'Two loans: 200,000 at 4% with 340 months, 400,000 at 6% with 280 months. WAC and WAM?', [
        ['WAC', T`$$\tfrac13\cdot 4 + \tfrac23\cdot 6 = 5.33\%$$`],
        ['WAM', T`$$\tfrac13\cdot 340 + \tfrac23\cdot 280 = 300\ \text{months}$$`]]],
      ['Dollar roll (4 points)', 'Price this month 101.50, next month 101.20, coupon 5%, interest 4.5%, 0.8% of the pool repaid at par. Advantage of rolling per 100?', [
        ['Rolling', T`$$0.30 + 101.5\cdot\tfrac{0.045}{12} = 0.681$$`],
        ['Holding', T`$$0.417 - 0.008\cdot 1.5 = 0.405$$`],
        ['Advantage', T`$$0.276$$`]]],
    ],
    mcq: [
      ['In the first years of a fixed-rate mortgage the instalment consists mainly of:', ['interest', 'principal', 'fees', 'taxes'], 0, 'Interest is charged on the debt still outstanding, which is largest at the beginning.'],
      ['CPR of 6% corresponds to an SMM of about:', ['0.51%', '0.50%', '6%', '0.72%'], 0, '1 − 0.94^(1/12) = 0.514%. Dividing by 12 ignores that the pool shrinks each month.'],
      ['In a TBA trade the pools are:', ['named by the seller shortly before delivery', 'fixed at conclusion', 'chosen by the buyer', 'never delivered'], 0, 'This makes thousands of pools tradable as one product; the seller will deliver the least valuable ones.'],
      ['If interest rates fall, the price of a pass-through security:', ['rises less than that of a comparable bond without option', 'rises more strongly', 'falls', 'remains the same'], 0, 'Prepayments accelerate, and nobody pays much above 100 for debt that may be repaid at 100. This is negative convexity.'],
      ['An IO strip gains value when:', ['interest rates rise and prepayments slow down', 'interest rates fall', 'prepayments accelerate', 'borrowers default'], 0, 'Interest is only paid as long as the loan exists.'],
      ['Burnout describes that:', ['remaining borrowers react less to falling rates', 'the pool has been fully repaid', 'borrowers default', 'the servicer resigns'], 0, 'Those who react quickly are already gone after the first wave of refinancing.'],
      ['Monte Carlo is preferred to a binomial tree for mortgage securities because:', ['prepayments depend on the path of rates', 'it is always faster', 'trees do not permit interest rates', 'no model is needed'], 0, 'Whether many refinance now depends on whether rates were already this low earlier. A recombining tree has forgotten the path.'],
      ['Ginnie Mae securities differ from those of Fannie Mae in that they:', ['are explicitly guaranteed by the US government', 'have no prepayment risk', 'consist of subprime loans', 'are private'], 0, 'Fannie Mae and Freddie Mac give their own guarantee; since 2008 they have been under state control.'],
      ['The OAS is the spread that:', ['remains after considering the prepayment option', 'contains the option cost', 'is paid to the servicer', 'corresponds to the coupon'], 0, 'The option has already been taken into account in the simulated payments. The zero-volatility spread, in contrast, still contains its cost.'],
      ['In a CMO with sequential tranches, prepayments go first to:', ['the shortest tranche', 'the longest tranche', 'all equally', 'the agency'], 0, 'Only when it has been repaid does the next one receive principal. The long tranche is thereby protected against early repayment.'],
      ['A PO strip behaves like a:', ['zero-coupon bond with uncertain date', 'floating rate note', 'share', 'money market deposit'], 0, 'It is bought at a discount, and the sooner the principal comes, the higher the return.'],
      ['Turnover of houses as a reason for prepayment is highest:', ['in summer', 'in winter', 'on the first day of the loan', 'after a rise in rates'], 0, 'Families move during the school holidays. Prepayment models therefore contain a seasonal factor.'],
    ],
    sum: {
      formulas: [['payment', T`$X=\frac{Ar}{1-(1+r)^{-n}}$`, 'r and n monthly'], ['CPR', T`$1-(1-SMM)^{12}$`, ''], ['prepayment', T`$SMM\cdot(B-\text{scheduled})$`, ''], ['OAS', T`$\text{mean PV}(r+OAS)=P$`, 'over all paths']],
      mistakes: [['SMM = CPR / 12.', 'Compounding.'], ['Guaranteed = without risk.', 'Prepayment risk remains.'], ['Falling rates are always good.', 'Not for the IO.'], ['Prepayment on the whole pool.', 'After scheduled principal.']],
      terms: [['TBA', 'forward trade without naming the pools'], ['seasoning', 'increase of prepayments with age'], ['curtailment', 'partial prepayment'], ['PAC', 'tranche with fixed schedule'], ['PSA', '6% CPR from month 30']],
      goals: [['Mortgage types, payment, amortisation', '<a href="#mb-am">Part 1</a>, T1, P1, P2'], ['Pools, TBA, WAC, WAM, SMM, CPR, dollar roll', '<a href="#mb-pool">Part 2</a>, T2, T3, P3 to P5'], ['Prepayment model, agency products', '<a href="#mb-prep">Part 3</a>, T4'], ['Monte Carlo, OAS', '<a href="#mb-oas">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/corporate">Corporate Bonds</a>. Next: <a href="#/frm1fmp/ratefutures">Interest Rate Futures</a>.',
    },
    defs: { CPR: ['Conditional prepayment rate', 'Share prepaid per year.'], SMM: ['Single monthly mortality rate', 'Share prepaid per month.'], X: ['Monthly payment', ''], A: ['Amount borrowed', ''], r: ['Monthly interest rate', ''], n: ['Number of months', ''], B: ['Outstanding debt', ''], OAS: ['Option-adjusted spread', ''], P: ['Market price', ''], M: ['Number of paths', ''] },
    symbols: [['CPR', 'CPR'], ['SMM', 'SMM'], ['X', 'X'], ['A', 'A'], ['r', 'r'], ['n', 'n'], ['B', 'B'], ['OAS', 'OAS'], ['P', 'P'], ['M', 'M']],
    terms: [['FICO score', 'US credit score between 300 and 850.'], ['loan-to-value', 'Loan divided by the value of the house.'], ['servicer', 'Company that collects payments and reminds borrowers.']],
  });
})();
