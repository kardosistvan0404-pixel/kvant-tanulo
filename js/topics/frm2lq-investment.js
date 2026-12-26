/* FRM Part II · Liquidity and Treasury Risk · The Investment Function
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const px = (c, y, n) => { let s = 0; for (let t = 1; t <= n; t++) s += c / (1 + y) ** t; return s + 100 / (1 + y) ** n; };
  const irr = g => { let a = -0.9, b = 1; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; } return (a + b) / 2; };

  function vizIns(root) {
    caseLab(root, 'Which instrument fits?', 'Money market or capital market security for a bank?', [
      ['Highest safety, needed in two months, may be pledged', 0, 'Treasury bill', 'Discount security, original maturity up to one year.'],
      ['Income free of federal tax, issued by a town', 1, 'Municipal bond', 'Attractive only for investors with a sufficiently high tax rate.'],
      ['Trade financing accepted by a bank', 2, 'Banker’s acceptance', 'Guaranteed by the accepting bank; traded at a discount.'],
      ['Higher yield than government bonds, but repaid early if rates fall', 3, 'Mortgage-backed security', 'Prepayment risk.'],
      ['Overnight lending of excess reserves to another bank', 4, 'Federal funds', 'Not a security, but the most liquid use of money.'],
    ], ['Treasury bill', 'Municipal bond', 'Banker’s acceptance', 'Mortgage-backed', 'Federal funds']);
  }

  function vizYld(root) {
    const f = frame(root, 'Yield to maturity or holding period yield?', 'Bond with a face value of 100, annual coupon.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 10, step: 0.25, value: 4, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Purchase price', min: 80, max: 120, step: 0.5, value: 96, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Remaining maturity (years)', min: 2, max: 15, step: 1, value: 6, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Sale after (years)', min: 1, max: 14, step: 1, value: 2, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Sale price', min: 70, max: 130, step: 0.5, value: 99, format: n1 }, upd);
    function upd() {
      const H = Math.min(h.value, n.value), Q = H === n.value ? 100 : q.value, y = irr(r => px(c.value, r, n.value) - p.value), k = irr(r => { let s = 0; for (let t = 1; t <= H; t++) s += c.value / (1 + r) ** t; return s + Q / (1 + r) ** H - p.value; }), m = Math.max(Math.abs(y), Math.abs(k), 0.01);
      f.plot.innerHTML = bars([{ label: 'Yield to maturity', off: 0, w: Math.max(0, 90 * y / m), color: C1, text: h2(y) }, { label: `Holding period, ${H} years`, off: 0, w: Math.max(0, 90 * k / m), color: C2, text: h2(k) }]);
      f.out.innerHTML = `<span>YTM <b>${h2(y)}</b></span><span>HPY <b>${h2(k)}</b></span>`;
      explain(f.calc, [['Holding period yield solves:', T`${F(p.value, 1)} = \sum_{t=1}^{${H}}\frac{${F(c.value, 2)}}{(1+y)^t} + \frac{${F(Q, 1)}}{(1+y)^{${H}}}`], ['Banks seldom hold until maturity; what counts is what they receive until they need the money.', null]]);
    }
    upd();
  }

  function vizTax(root) {
    const f = frame(root, 'Taxable or tax-free?', 'Comparison after tax for a bank.');
    const g = slider(f.ctr, { label: 'Yield of the taxable corporate bond', min: 0.01, max: 0.1, step: 0.001, value: 0.052, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Yield of the tax-free municipal bond', min: 0.005, max: 0.08, step: 0.001, value: 0.039, format: p1 }, upd);
    const t0 = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.5, step: 0.01, value: 0.21, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Funding cost for the purchase', min: 0, max: 0.07, step: 0.001, value: 0.032, format: p1 }, upd);
    function upd() {
      const a = g.value * (1 - t0.value), eq = m.value / (1 - t0.value), be = 1 - m.value / g.value, adv = 0.8 * d.value * t0.value, net = m.value - d.value + adv, x = Math.max(a, m.value) * 1.1;
      f.plot.innerHTML = bars([{ label: 'Corporate bond after tax', off: 0, w: 100 * a / x, color: C1, text: p2(a) }, { label: 'Municipal bond', off: 0, w: 100 * m.value / x, color: C2, text: p2(m.value) }]);
      f.out.innerHTML = `<span>Tax-equivalent yield: <b>${p2(eq)}</b></span><span>Break-even tax rate: <b>${be > 0 ? p0(be) : 'municipal always better'}</b></span><span>Net after funding, bank-qualified: <b>${h2(net)}</b></span>`;
      explain(f.calc, [['Tax-equivalent yield:', T`\frac{${P(m.value, 1)}}{1 - ${F(t0.value, 2)}} = ${P(eq, 2)}`], ['Bank-qualified (small issuer): 80% of the funding cost remains deductible.', T`${P(m.value, 1)} - ${P(d.value, 1)} + 0.8\cdot ${P(d.value, 1)}\cdot ${F(t0.value, 2)} = ${P(net, 2)}`], ['When the US lowered the corporate rate from 35 to 21% in 2018, banks sold many municipal bonds.', null]]);
    }
    upd();
  }

  function vizMat(root) {
    const f = frame(root, 'Maturity strategies', 'Portfolio of 100. Yield curve rises from 3% (1 year) to 4.5% (10 years).');
    let k = 0; const N = ['Ladder', 'Front-end load', 'Back-end load', 'Barbell']; N.forEach((x, i) => button(f, x, () => { k = i; upd(); }));
    const y = slider(f.ctr, { label: 'Parallel change in rates (points)', min: -3, max: 3, step: 0.25, value: 1.5, format: s2 }, upd);
    const W = [Array(10).fill(10), [40, 40, 20, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 20, 40, 40], [25, 15, 10, 0, 0, 0, 0, 10, 15, 25]], C0 = i => 3 + 1.5 * i / 9;
    const val = j => { let V = 0, I = 0; W[j].forEach((w, i) => { const c = C0(i), r = (c + y.value) / 100; V += w * px(c, r, i + 1) / 100; I += w * c / 100; }); return [V, I, W[j][0] + W[j][1]]; };
    function upd() {
      const A = N.map((_, j) => val(j));
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      f.plot.querySelector('.a').innerHTML = bars(W[k].map((w, i) => ({ label: `${i + 1} years`, off: 0, w: 2 * w, color: C1, text: n0(w) })));
      f.plot.querySelector('.b').innerHTML = table(['Strategy', 'Income per year', 'Change in value', 'Due within 2 years'], N.map((x, j) => [x, n2(A[j][1]), s1(A[j][0] - 100), n0(A[j][2])]), [k]);
      f.out.innerHTML = `<span><b>${N[k]}</b>: ${['simple, stable income, always something falling due', 'liquidity; avoids price losses, earns little', 'income; relies on borrowing for liquidity', 'income at one end, liquidity at the other'][k]}</span>`;
      explain(f.calc, [['Fifth strategy: rate expectations. Shorten if rates are expected to rise, lengthen if they are expected to fall. Greatest gains, greatest errors.', null]]);
    }
    upd();
  }

  function vizDur(root) {
    const f = frame(root, 'Duration equal to the holding period', 'Annual coupon bond bought at par; rates change once immediately after purchase. Value at the end of the holding period.');
    const c = slider(f.ctr, { label: 'Coupon = initial yield (%)', min: 1, max: 10, step: 0.5, value: 5, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Maturity (years)', min: 2, max: 20, step: 1, value: 6, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Money needed in (years)', min: 1, max: 15, step: 0.25, value: 5.25, format: n2 }, upd);
    function upd() {
      const g = y => px(c.value, y, n.value) * (1 + y) ** h.value, y0 = c.value / 100, X = linspace(Math.max(0.001, y0 - 0.03), y0 + 0.03, 40), D = (() => { let s = 0; for (let t = 1; t <= n.value; t++) s += t * c.value / (1 + y0) ** t; return (s + n.value * 100 / (1 + y0) ** n.value) / 100; })(), V = X.map(x => [x, 100 * (g(x) / g(y0) - 1)]), m = Math.max(...V.map(v => Math.abs(v[1])), 0.3) * 1.15;
      draw(f.plot, { height: 180, x: { domain: [X[0], X[X.length - 1]], label: 'Rate after purchase', format: p1 }, y: { domain: [-m, m], label: 'Deviation from plan (%)', format: s1 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: y0, color: MUTED }, { type: 'line', data: V, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Duration: <b>${n2(D)}</b> years</span><span>${Math.abs(D - h.value) < 0.15 ? '<b>Immunised</b>' : D > h.value ? 'Too long: rising rates hurt' : 'Too short: falling rates hurt'}</span>`;
      explain(f.calc, [['Macaulay duration:', T`D = \frac{1}{100}\left(\sum_{t=1}^{${n.value}}\frac{t\cdot ${F(c.value, 1)}}{(1 + ${F(y0, 3)})^t} + \frac{${n.value}\cdot 100}{(1 + ${F(y0, 3)})^{${n.value}}}\right) = ${F(D, 2)}`], ['Higher rates: lower price, but higher income from reinvested coupons. At D the two effects cancel out. Coupons are treated as reinvested at the new rate, also for a holding period longer than maturity.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/investment', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 4',
    title: 'The Investment Function',
    lead: 'Loans are the business of a bank, its bonds are the rest: that is how it was long seen. But this rest, about a quarter of the balance sheet, must provide safety, liquidity, income, collateral and tax savings at the same time. In 2021 many banks bought ten-year bonds at 1.5% because deposits flowed in and nothing else was available. In 2023 it turned out that the harmless rest could bring down the entire bank.',
    tex: T`\text{TEY} = \frac{\htmlClass{c-beta}{y_{\text{tax-free}}}}{1-\htmlClass{c-prem}{t}}`,
    legend: [['c-beta', 'yield of the tax-free bond'], ['c-prem', 'tax rate of the bank']],
    story: [
      ['iv-ins', '<rect x="14" y="14" width="42" height="28" fill="none" stroke="currentColor" stroke-width="5"/><rect x="64" y="24" width="42" height="28" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Instruments', 'Money and capital market'],
      ['iv-cho', '<path d="M60 10 V56 M24 20 H96" stroke="currentColor" stroke-width="6"/><circle cx="24" cy="36" r="11" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="96" cy="36" r="11" fill="var(--hero-accent)"/>', 'Choice of security', 'Return, tax, eight risks'],
      ['iv-mat', '<path d="M40 6 V60 M80 6 V60 M40 18 H80 M40 32 H80 M40 46 H80" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="18" r="5" fill="var(--hero-accent)"/>', 'Maturity strategies', 'Ladder, barbell and others'],
      ['iv-dur', '<path d="M12 46 H108" stroke="currentColor" stroke-width="5"/><path d="M52 60 L60 46 L68 60 Z" fill="var(--hero-accent)"/><rect x="20" y="36" width="8" height="10" fill="currentColor"/><rect x="44" y="36" width="8" height="10" fill="currentColor"/><rect x="88" y="14" width="14" height="32" fill="currentColor"/>', 'Duration', 'When does the bond hit the date?'],
    ],
    secs: [
      ['iv-theory', '0. Theory', 'What is a bond portfolio for?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Investment securities</b><p>Bonds and notes held by a bank besides loans.</p></div>
<div><b>Money market</b><p>Original maturity up to one year.</p></div>
<div><b>Capital market</b><p>Longer than one year.</p></div>
<div><b>Yield to maturity (YTM)</b><p>Rate equating price and all payments if held to the end.</p></div>
<div><b>Holding period yield (HPY)</b><p>The same with the actual sale price and date.</p></div>
<div><b>Pledging</b><p>Securities as collateral for public deposits, repos or the central bank.</p></div>
<div><b>Municipal bond</b><p>US state or local government bond, usually free of federal tax.</p></div>
<div><b>Available for sale, held to maturity</b><p>Accounting classes: fair value against cost.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>According to the “real bills” theory of the 18th century, a bank should finance only self-liquidating trade bills. Bonds were regarded as speculation. The world wars filled banks’ balance sheets with government debt, and since then they have been regarded as the safest thing there is. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a shock absorber</h3>
<p>If loan demand is weak, the bank buys bonds; if it is strong, it sells them. The portfolio stabilises income, offsets credit risk, diversifies regionally, provides liquidity and collateral, reduces taxes and permits quick changes.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Bonds can be sold when needed.</b> Yes, but at today’s price; losses then appear.</p>
<p><b>2. Loan demand and rates.</b> Both rise in a boom: the bank sells bonds precisely when they are worth less.</p>
<p><b>3. One move in rates.</b> Immunisation holds for small parallel shifts right after purchase.</p>
</div>`],
      ['iv-ins', '1. Instruments', 'Money and capital market', T`
<viz vizIns>
<table class="t"><thead><tr><th>Instrument</th><th>Advantage</th><th>Disadvantage</th></tr></thead><tbody>
<tr><td>Treasury bills</td><td>safe, very liquid, accepted as collateral</td><td>low return, taxable</td></tr>
<tr><td>Short Treasury notes and bonds</td><td>safe, somewhat higher yield</td><td>more price risk</td></tr>
<tr><td>Agency securities</td><td>almost as safe, higher yield</td><td>somewhat less liquid</td></tr>
<tr><td>Certificates of deposit</td><td>insured up to 250,000, higher yield</td><td>limited resale</td></tr>
<tr><td>Eurocurrency deposits</td><td>higher yield</td><td>volatile rates, no insurance</td></tr>
<tr><td>Banker’s acceptances</td><td>low credit risk through bank guarantee</td><td>rare, odd amounts</td></tr>
<tr><td>Commercial paper</td><td>short, good issuers</td><td>thin secondary market</td></tr>
<tr><td>Municipal notes and bonds</td><td>tax-free, local support</td><td>illiquid, call risk</td></tr>
<tr><td>Corporate notes and bonds</td><td>higher yield, long fixed rate</td><td>credit risk, limited market</td></tr>
<tr><td>Asset-backed: pass-throughs, CMOs, bonds secured by loans</td><td>higher yield, collateral</td><td>prepayment, complexity</td></tr>
<tr><td>Structured notes, strips</td><td>tailor-made; strips have no reinvestment risk</td><td>high price risk, complex</td></tr>
</tbody></table>
<p>In US banks government-guaranteed mortgage securities and Treasuries dominate.</p>`],
      ['iv-cho', '2. Choice of security', 'Return, tax, eight risks', T`
<viz vizYld>
<h3>Tax</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Tax-equivalent yield</span>$$\frac{y_{\text{tax-free}}}{1-t}$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Bank-qualified, net after funding</span>$$y - i + 0.8\cdot i\cdot t$$</div></div>
<viz vizTax>
<p><b>Tax swap:</b> sell securities at a loss to reduce taxable profit and replace them by higher-yielding ones. <b>Portfolio shifting:</b> realise losses in years with high loan income, gains in weak years.</p>
<table class="t"><thead><tr><th>Risk</th><th>What to observe</th></tr></thead><tbody>
<tr><td>Interest rate</td><td>price falls when rates rise</td></tr>
<tr><td>Credit</td><td>ratings; regulators limit speculative grade</td></tr>
<tr><td>Business</td><td>weak regional economy: buy bonds from elsewhere</td></tr>
<tr><td>Liquidity</td><td>breadth and depth of the market</td></tr>
<tr><td>Call</td><td>repaid when rates are low</td></tr>
<tr><td>Prepayment</td><td>mortgages refinanced or defaulted</td></tr>
<tr><td>Inflation</td><td>purchasing power; inflation-linked bonds</td></tr>
<tr><td>Pledging requirements</td><td>pledged securities cannot be sold</td></tr>
</tbody></table>`],
      ['iv-mat', '3. Maturity strategies', 'Ladder, barbell and others', T`
<viz vizMat>
<deal dealMat>
<table class="t"><thead><tr><th>Strategy</th><th>Rule</th><th>For whom</th></tr></thead><tbody>
<tr><td>Ladder (spaced maturity)</td><td>equal amounts up to a maximum maturity</td><td>small banks: little knowledge needed</td></tr>
<tr><td>Front-end load</td><td>only short</td><td>liquidity in the first place</td></tr>
<tr><td>Back-end load</td><td>only long</td><td>income; borrows in the money market when in need</td></tr>
<tr><td>Barbell</td><td>short and long, little in between</td><td>both goals</td></tr>
<tr><td>Rate expectations</td><td>changes with the forecast</td><td>active, risky, high transaction costs</td></tr>
</tbody></table>
<p>Regulators consider it speculative if trades happen before every expected movement in rates.</p>`],
      ['iv-dur', '4. Duration', 'When does the bond hit the date?', T`
<p><b>Yield curve</b> as a tool: indicates market expectations; reveals over- and underpriced securities (above the curve = cheap); shows the reward for longer maturity. <b>Riding the curve:</b> if it rises steeply, buy longer and sell before maturity at the lower yield. Risk: curve moves up in the meantime.</p>
<viz vizDur>
<p>But the curve does not say when cash flows arrive; duration does. Immunisation: duration = holding period.</p>
<p>Basics: <a href="#/frm1vrm/duration">Duration (Part I)</a>, <a href="#/cfa1fi/duration">CFA: Duration</a>; for the entire bank: <a href="#/frm2lq/alm">Changing interest rates</a>.</p>`],
      ['iv-prac', 'In practice', 'Investing 500 million of new deposits', T`
<ol class="steps">
<li><b>Ask</b><span class="who">treasury</span><p>How long will these deposits stay? History: 40% leave within two years.</p></li>
<li><b>Demand</b><span class="who">credit</span><p>New loans of 180 million are expected.</p></li>
<li><b>Pledge</b><span class="who">operations</span><p>City deposits require 90 million of collateral.</p></li>
<li><b>Limits</b><span class="who">risk</span><p>Duration at most 3; +2 points may cost at most 5% of equity.</p></li>
<li><b>Compare</b><span class="who">portfolio manager</span><p>Treasuries 3.4%, mortgage securities 4.3%, municipal bonds 3.6% (equivalent 4.6%).</p></li>
<li><b>Buy</b><span class="who">portfolio manager</span><p>Ladder of one to five years, 120 of mortgage securities.</p></li>
<li><b>Classify</b><span class="who">accounting</span><p>80% available for sale.</p></li>
<li><b>Review</b><span class="who">committee</span><p>Monthly: market value, not just income.</p></li>
</ol>`],
    ],
    deals: { dealMat: { w: 740, h: 180, aria: 'Securities as a buffer between deposits and loans', nodes: { D: { x: 110, y: 80, label: 'Deposits', sub: 'come and go', kind: 'mkt', w: 140 }, S: { x: 370, y: 80, label: 'Securities', sub: 'the shock absorber', kind: 'me', w: 160 }, L: { x: 630, y: 80, label: 'Loans', sub: 'when demanded', kind: 'mkt', w: 140 } }, edges: [{ from: 'D', to: 'S', label: '', color: 'c1', both: true }, { from: 'S', to: 'L', label: '', color: 'c1', both: true }], caption: 'Surplus money becomes bonds; if loans or withdrawals need money, bonds are sold.' } },
    viz: { vizIns, vizYld, vizTax, vizMat, vizDur },
    qa: [
      ['Compare money market and capital market instruments for banks.', 'Money market instruments mature within a year: Treasury bills, short notes, agency paper, certificates of deposit, Eurocurrency deposits, acceptances, commercial paper, municipal notes. They offer safety and liquidity at lower yields. Capital market instruments such as Treasury notes and bonds, municipal and corporate bonds and asset-backed securities offer higher expected return at higher price, credit, call or prepayment risk and partly lower liquidity.', ['up to a year', 'safety vs yield', 'examples']],
      ['Which factors influence the choice of investment securities?', 'Expected return (YTM or HPY), tax exposure including deductibility of funding costs, interest rate, credit, business, liquidity, call, prepayment and inflation risk, and pledging requirements. The bank compares after-tax, risk-adjusted returns with its needs for liquidity and collateral.', ['return', 'tax', 'risks', 'pledging']],
      ['Describe the maturity strategies.', 'The ladder spreads equal amounts over all maturities up to a limit and needs little expertise. Front-end loading stays short and provides liquidity; back-end loading stays long and maximises income, relying on borrowing for liquidity. The barbell combines both ends. The rate expectations approach shifts maturities according to forecasts and is the most aggressive.', ['ladder', 'front, back', 'barbell', 'rate expectations']],
      ['How are the yield curve and duration used?', 'The curve contains expectations, shows relative value and the trade-off between risk and yield, and permits riding down a steep curve. It does not take account of the timing of cash flows. Duration does and measures price sensitivity; if duration equals the planned holding period, price and reinvestment effects offset each other and the return is immunised.', ['curve: expectations, value, riding', 'duration', 'immunisation']],
      ['What is a tax swap, and what are its pros and cons?', 'A bank sells securities below cost to reduce taxable income in a year with strong profits and buys securities with a higher yield, possibly tax-free. It gains taxes saved and higher future income, against an immediate accounting loss and transaction costs. Swaps make sense if the bank is in the full tax bracket and has a need to shift maturities.', ['loss realised', 'tax saving', 'higher yield later']],
    ],
    probs: [
      ['Tax-equivalent yield (3 points)', 'Municipal bond 3.9%, corporate bond 5.2%, tax rate 21%. Which one? Break-even tax rate?', [
        ['Equivalent', T`$$3.9/0.79 = 4.94\%$$`],
        ['Choice', T`$$5.2\cdot 0.79 = 4.11\% \gt 3.9\%:\ \text{corporate}$$`],
        ['Break-even', T`$$1 - 3.9/5.2 = 25\%$$`]]],
      ['Bank-qualified bond (3 points)', 'Yield 4%, funding 3.2%, tax 21%. Net after-tax return?', [
        ['Tax saving', T`$$0.8\cdot 3.2\cdot 0.21 = 0.54\%$$`],
        ['Net', T`$$4.0 - 3.2 + 0.54 = 1.34\%$$`]]],
      ['Holding period (3 points)', 'Bought at 96, coupon 4 annually, sold after two years at 99. HPY (approximately)?', [
        ['Rough', T`$$\frac{4 + 1.5}{97.5} = 5.6\%$$`],
        ['Check at 5.67%', T`$$\frac{4}{1.0567} + \frac{103}{1.0567^2} = 96.0$$`]]],
      ['Tax swap (3 points)', 'Sale of 10 million of bonds (coupon 3%) at 9.6; purchase of 9.6 million at 4%. Tax 21%, all interest taxable. Effect today and annually?', [
        ['Loss', T`$$0.4;\ \text{tax saved}\ 0.084$$`],
        ['Annually', T`$$384 - 300 = +84\ \text{thousand},\ \text{after tax}\ 66$$`],
        ['Payback', T`$$(400 - 84)/66 = 4.8\ \text{years}$$`]]],
      ['Portfolio loss (3 points)', 'Bank with equity of 8% of assets; bonds 40% of assets with duration 5.5. Rates +3.5 points. Hidden loss relative to equity (without convexity)?', [
        ['Bonds', T`$$-19.3\%$$`],
        ['Relative to assets', T`$$-7.7\%$$`],
        ['Relative to equity', T`$$96\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Tallis (equity 1.0 billion) received 6 billion of new corporate deposits in 2021 and bought ten-year mortgage securities at 1.6%. Duration was 4 at that time; when rates rose, prepayments stopped and it became 6.5. Rates rose by 3 points. 90% of the securities are held to maturity. A portfolio manager proposes tax-free municipal bonds at 3.6% instead of taxable ones at 4.4%; tax rate 21%.</p>',
    mcq: [
      ['Case: the hidden loss, calculated with duration 6.5, is about:', ['1.2 billion, more than equity', '0.2 billion', '6 billion', '0.7 billion'], 0, '6 × 6.5 × 3% = 1.17 billion.'],
      ['Case: the lengthening of duration is called:', ['extension risk', 'call risk', 'credit risk', 'pledging'], 0, 'The other side of prepayment risk.'],
      ['Case: “held to maturity” means that the loss:', ['does not appear in the balance sheet but exists economically', 'does not exist', 'is refunded by the state', 'raises equity'], 0, 'If securities have to be sold, it becomes visible all at once.'],
      ['Case: the municipal bonds compared with the taxable ones are:', ['better: 4.56% tax-equivalent', 'worse: 3.6 against 4.4%', 'the same', 'better only from 40% tax'], 0, '3.6/0.79; break-even tax rate 18%.'],
      ['Treasury bills are characterised by:', ['maturity up to one year, sale at a discount, high liquidity', 'quarterly coupons', 'high credit risk', 'tax-free interest at federal level'], 0, 'They bear no coupon.'],
      ['The holding period yield differs from the yield to maturity by:', ['using actual sale price and date', 'ignoring coupons', 'including taxes', 'assuming a call'], 0, 'Banks often sell before maturity.'],
      ['The barbell strategy means:', ['investment in short and long maturities, little in between', 'equal amounts at all maturities', 'only short ones', 'only one bond'], 0, 'Liquidity from the short end, income from the long.'],
      ['The back-end load strategy relies for liquidity on:', ['borrowing in the money market', 'short-term bonds', 'cash', 'municipal notes'], 0, 'Its own bonds are long and would have to be sold at a loss.'],
      ['Riding the yield curve is profitable if:', ['the curve is steeply rising and does not move up', 'it is flat', 'it is falling', 'rates rise quickly'], 0, 'With time the bond moves to the lower yields of shorter maturities.'],
      ['Immunisation of a single bond requires:', ['duration equal to the holding period', 'maturity equal to the holding period', 'a zero coupon', 'constant rates'], 0, 'Then price and reinvestment effects cancel out. Equal maturity suffices only for zero-coupon bonds.'],
      ['Pledging requirements influence choice because:', ['pledged securities are not available as a liquidity reserve', 'they raise yields', 'they concern shares only', 'they reduce taxes'], 0, 'Public deposits above insurance limits must be secured.'],
      ['Call risk harms investors because issuers repay:', ['when rates have fallen and reinvestment earns less', 'when rates have risen', 'in case of default', 'never'], 0, 'The bank loses the good coupon.'],
    ],
    sum: {
      formulas: [['tax-equivalent', T`$y/(1-t)$`, ''], ['bank-qualified', T`$y-i+0.8\,i\,t$`, 'after funding'], ['break-even', T`$t^*=1-y_{\text{free}}/y_{\text{taxed}}$`, ''], ['immunisation', T`$D=\text{holding period}$`, '']],
      mistakes: [['Compare gross yields.', 'After tax.'], ['Held to maturity = no risk.', 'Hidden loss.'], ['Government bond = safe.', 'Interest rate risk.'], ['Maturity = duration.', 'Only without coupon.']],
      terms: [['pass-through', 'passes on mortgage payments'], ['CMO', 'mortgage payments divided into tranches'], ['strips', 'separated coupons and principal'], ['agency', 'state-sponsored issuer'], ['tax swap', 'realising losses to save tax']],
      goals: [['Instruments', '<a href="#iv-ins">Part 1</a>, T1'], ['Factors of choice', '<a href="#iv-cho">Part 2</a>, T2, T5, P1–P4'], ['Maturity strategies', '<a href="#iv-mat">Part 3</a>, T3'], ['Curve and duration', '<a href="#iv-dur">Part 4</a>, T4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/indicators">Early Warning Indicators</a>. Next: <a href="#/frm2lq/reserves">Liquidity and Reserve Management</a>.',
    },
    defs: { y: ['Yield', ''], t: ['Tax rate', ''], i: ['Funding cost', ''], D: ['Macaulay duration', ''] },
    symbols: [[T`y_{\text{tax-free}}`, 'y'], [T`y_{\text{free}}`, 'y'], [T`y_{\text{taxed}}`, 'y'], ['t^*', 't'], ['D', 'D'], ['y', 'y'], ['i', 'i'], ['t', 't']],
    terms: [['equity', 'Assets minus debt.'], ['reserves', 'Balances of banks at the central bank.'], ['convexity', 'Curvature of the relation between price and yield.']],
  });
})();
