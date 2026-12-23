/* FRM Part I · Financial Markets and Products · Properties of Interest Rates
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizRef(root) {
    const f = frame(root, 'SOFR: compounding overnight rates', 'Five business days, the fourth of which (Friday) counts for three calendar days.');
    const a = [0.0530, 0.0532, 0.0531, 0.0534, 0.0530], d = [1, 1, 1, 3, 1], s = slider(f.ctr, { label: 'Rate on Friday', min: 0.03, max: 0.08, step: 0.0005, value: 0.0534, format: p2 }, upd);
    function upd() {
      const r = a.map((x, i) => i === 3 ? s.value : x), g = r.reduce((m, x, i) => m * (1 + x * d[i] / 360), 1), n = 7, R = (g - 1) * 360 / n, av = r.reduce((m, x, i) => m + x * d[i], 0) / n;
      f.plot.innerHTML = table(['Day', 'Overnight rate', 'Calendar days', 'Growth factor'], r.map((x, i) => [['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Monday'][i], p2(x), n0(d[i]), n4(1 + x * d[i] / 360) + '…']));
      f.out.innerHTML = `<span>Compounded rate: <b>${(R * 100).toFixed(4)}%</b></span><span>Simple average: <b>${(av * 100).toFixed(4)}%</b></span>`;
      explain(f.calc, [
        ['Compounding:', T`\left[\prod(1 + r_i\,d_i/360) - 1\right]\cdot\frac{360}{7} = ${F(R * 100, 4)}\%`],
        ['The rate is known only at the end of the period (backward-looking), LIBOR was known at the beginning. SOFR is secured by Treasuries and contains practically no credit risk; LIBOR contained that of banks and was higher.', null],
      ]);
    }
    upd();
  }

  function vizComp(root) {
    const f = frame(root, 'The same interest in different languages', '100 for one year.');
    const r = slider(f.ctr, { label: 'Quoted rate', min: 0.01, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Compounding m times a year', min: 1, max: 12, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const c = m.value * Math.log(1 + r.value / m.value);
      f.plot.innerHTML = table(['Compounding', 'Value of 100 after a year', 'Equivalent rate'], [1, 2, 4, 12, 365].map(k => [({ 1: 'annual', 2: 'semiannual', 4: 'quarterly', 12: 'monthly', 365: 'daily' })[k], n4(100 * (1 + r.value / k) ** k), p2(k * (Math.exp(c / k) - 1))]).concat([['continuous', n4(100 * Math.exp(r.value)), p2(c)]]));
      f.out.innerHTML = `<span>${p1(r.value)} with ${m.value}× compounding = <b>${(c * 100).toFixed(3)}%</b> continuous</span>`;
      explain(f.calc, [
        ['Conversion:', T`R_c = m\ln\left(1 + \frac{R_m}{m}\right) = ${F(m.value, 0)}\ln\left(1 + \frac{${F(r.value, 3)}}{${F(m.value, 0)}}\right) = ${P(c, 3)}`],
        ['Back:', T`R_m = m\left(e^{R_c/m} - 1\right)`],
        ['Middle column: same quoted figure, more frequent compounding. Right column: rates that are all equivalent to your choice.', null],
      ]);
    }
    upd();
  }

  function vizBoot(root) {
    const f = frame(root, 'Bootstrap: from prices to the zero curve', 'Principal 100, coupons semiannual, rates continuous.');
    const a = slider(f.ctr, { label: '6-month bill (no coupon)', min: 95, max: 99.5, step: 0.05, value: 98, format: n2 }, upd);
    const b = slider(f.ctr, { label: '1-year bill (no coupon)', min: 91, max: 99, step: 0.05, value: 95.6, format: n2 }, upd);
    const c = slider(f.ctr, { label: '1.5-year bond, coupon 5%', min: 95, max: 104, step: 0.05, value: 100.2, format: n2 }, upd);
    const e = slider(f.ctr, { label: '2-year bond, coupon 6%', min: 95, max: 106, step: 0.05, value: 102, format: n2 }, upd);
    function upd() {
      const D = [a.value / 100, b.value / 100]; D.push((c.value - 2.5 * (D[0] + D[1])) / 102.5); D.push((e.value - 3 * (D[0] + D[1] + D[2])) / 103);
      const z = D.map((x, i) => -Math.log(x) / ((i + 1) / 2)), fw = z.map((x, i) => i ? (x * (i + 1) - z[i - 1] * i) : x), all = [...z, ...fw], par = 2 * 100 * (1 - D[3]) / (D[0] + D[1] + D[2] + D[3]);
      draw(f.plot, { height: 200, x: { domain: [0.4, 2.1], label: 'Years', format: n1 }, y: { domain: [Math.min(...all) - 0.005, Math.max(...all) + 0.005], label: 'Rate (continuous)', format: p1 }, legend: [{ label: 'zero rates', color: C1 }, { label: 'forward rates for the half-year before', color: C2 }], series: [{ type: 'line', data: z.map((x, i) => [(i + 1) / 2, x]), color: C1, width: 3 }, { type: 'points', data: z.map((x, i) => [(i + 1) / 2, x]), color: C1, r: 6 }, { type: 'points', data: fw.map((x, i) => [(i + 1) / 2, x]), color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Zero rates: <b>${z.map(p2).join(', ')}</b></span><span>Two-year par yield: <b>${p2(par / 100)}</b> (semiannual)</span>`;
      explain(f.calc, [
        ['6 months:', T`z_{0.5} = -\frac{\ln ${F(D[0], 4)}}{0.5} = ${PP(z[0], 2)}`],
        ['1.5 years, subtract the known coupons first:', T`d_{1.5} = \frac{${F(c.value, 2)} - 2.5(${F(D[0], 4)} + ${F(D[1], 4)})}{102.5} = ${F(D[2], 4)} \Rightarrow z = ${PP(z[2], 2)}`],
        ['Forward rate from 1.5 to 2 years:', T`\frac{${PP(z[3], 2)}\cdot 2 - ${PP(z[2], 2)}\cdot 1.5}{0.5} = ${PP(fw[3], 2)}`],
        ['If the zero curve rises, forward rates lie above it; if it falls, below.', null],
      ]);
    }
    upd();
  }

  function vizFra(root) {
    const f = frame(root, 'Forward rate agreement', 'You will receive a fixed rate on 100 million for three months, starting in one year.');
    const k = slider(f.ctr, { label: 'Fixed rate agreed', min: 0.02, max: 0.08, step: 0.0005, value: 0.055, format: p2 }, upd);
    const w = slider(f.ctr, { label: 'Forward rate now', min: 0.02, max: 0.08, step: 0.0005, value: 0.05, format: p2 }, upd);
    const z = slider(f.ctr, { label: 'Zero rate for 1.25 years (continuous)', min: 0.01, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    function upd() {
      const at = 1e8 * (k.value - w.value) * 0.25, v = at * Math.exp(-1.25 * z.value), m = 700000;
      f.plot.innerHTML = bars([{ label: 'Payment at the end', w: Math.abs(at) / 15000, color: at >= 0 ? C1 : C2, text: s0(at) }, { label: 'Value today', w: Math.abs(v) / 15000, color: at >= 0 ? C1 : C2, text: s0(v) }]);
      f.out.innerHTML = `<span>Value for the receiver of fixed: <b>${s0(v)}</b></span><span>For the payer: <b>${s0(-v)}</b></span>`;
      explain(f.calc, [
        ['Assume that the forward rate will come true:', T`100\ \text{million}\cdot(${P(k.value, 2)} - ${P(w.value, 2)})\cdot 0.25 = ${F(at, 0)}`],
        ['Discount from the end of the period:', T`${F(at, 0)}\cdot e^{-${F(z.value, 4)}\cdot 1.25} = ${F(v, 0)}`],
        ['At conclusion the fixed rate equals the forward rate and the value is zero.', null],
      ]);
    }
    upd();
  }

  function vizDur(root) {
    const f = frame(root, 'Duration and convexity', 'Bond with annual coupons, principal 100, yield compounded annually.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Yield', min: 0.01, max: 0.12, step: 0.0025, value: 0.05, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Yield change', min: -0.03, max: 0.03, step: 0.001, value: 0.02, format: p1 }, upd);
    function upd() {
      const pv = u => { let s = 0; for (let t = 1; t <= n.value; t++) s += (100 * c.value + (t === n.value ? 100 : 0)) / (1 + u) ** t; return s; }, B = pv(y.value); let D = 0, C = 0;
      for (let t = 1; t <= n.value; t++) { const x = (100 * c.value + (t === n.value ? 100 : 0)) / (1 + y.value) ** t / B; D += t * x; C += t * (t + 1) * x / (1 + y.value) ** 2; }
      const M = D / (1 + y.value), g = u => B * (1 - M * (u - y.value)), q = u => g(u) + B * C / 2 * (u - y.value) ** 2, hh = Math.max(h.value, 0.002 - y.value), u = y.value + hh, X = linspace(Math.max(0.001, y.value - 0.03), y.value + 0.03, 40), Y = X.flatMap(x => [pv(x), g(x)]);
      draw(f.plot, { height: 210, x: { domain: [X[0], X[40]], label: 'Yield', format: p1 }, y: { domain: [Math.min(...Y) * 0.97, Math.max(...Y) * 1.03], label: 'Price', format: n0 }, legend: [{ label: 'exact', color: C1 }, { label: 'duration only', color: C2 }, { label: 'with convexity', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, pv(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C2, width: 2, dash: true }, { type: 'line', data: X.map(x => [x, q(x)]), color: C4, width: 2, dash: true }, { type: 'points', data: [[u, pv(u)]], color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Macaulay: <b>${n2(D)}</b></span><span>Modified: <b>${n2(M)}</b></span><span>Convexity: <b>${n1(C)}</b></span><span>Dollar duration: <b>${n0(M * B)}</b></span><span>Exact change: <b>${s2(pv(u) - B)}</b></span>`;
      explain(f.calc, [
        ['Duration:', T`-D^*\,\Delta y\,B = -${F(M, 2)}\cdot ${FP(hh, 3)}\cdot ${F(B, 2)} = ${F(-M * hh * B, 2)}`],
        ['Convexity:', T`\tfrac12 C(\Delta y)^2 B = \tfrac12\cdot ${F(C, 1)}\cdot ${F(hh * hh, 6)}\cdot ${F(B, 2)} = ${F(C / 2 * hh * hh * B, 2)}`],
        ['Together:', T`${F((-M * hh + C / 2 * hh * hh) * B, 2)}\quad(\text{exact: } ${F(pv(u) - B, 2)})`],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which theory is speaking?', 'Theories of the term structure.', [
    ['“Forward rates are what the market expects future short rates to be.”', 0, 'Part 4', ''], ['“Pension funds buy long, banks short; the two markets hardly touch each other.”', 1, 'Part 4', ''], ['“Savers prefer short investments, borrowers long loans; therefore long rates are usually higher.”', 2, 'Part 4', ''], ['A rising curve although nobody expects rising rates.', 2, 'Part 4', ''], ['A falling curve means expected falling rates, nothing else.', 0, 'Part 4', ''], ['A law compels insurers to buy 30-year bonds; only their yield falls.', 1, 'Part 4', ''],
  ], ['Expectations', 'Market segmentation', 'Liquidity preference']);

  KT.chapter({
    id: 'frm1fmp/rates', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 16',
    title: 'Properties of Interest Rates',
    lead: 'There is no such thing as “the” interest rate. It depends on who borrows, for how long, with which collateral, and how often interest is added. This chapter puts order into the rates, builds the zero curve from bond prices, and measures how strongly a bond reacts to it.',
    tex: T`\frac{\Delta B}{B} \approx -\htmlClass{c-beta}{D}\,\Delta y + \tfrac12\,\htmlClass{c-prem}{C}\,(\Delta y)^2`,
    legend: [['c-beta', 'duration: the slope'], ['c-prem', 'convexity: the curvature']],
    story: [
      ['rt-ref', '<rect x="12" y="12" width="96" height="40" fill="none" stroke="currentColor" stroke-width="5"/><text x="60" y="41" font-size="22" text-anchor="middle" fill="var(--hero-accent)" font-weight="700">SOFR</text>', 'Reference rates', 'From LIBOR to SOFR'],
      ['rt-zero', '<path d="M12 52 C34 24 70 16 108 14" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><circle cx="24" cy="38" r="5" fill="currentColor"/><circle cx="50" cy="22" r="5" fill="currentColor"/><circle cx="80" cy="16" r="5" fill="currentColor"/>', 'Zero curve', 'Built step by step'],
      ['rt-dur', '<path d="M14 8 C30 36 62 50 108 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M14 22 L90 58" stroke="var(--hero-accent)" stroke-width="5"/>', 'Duration and convexity', 'Line and curve'],
      ['rt-term', '<path d="M12 46 C40 36 70 26 108 20" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 32 H108" stroke="currentColor" stroke-width="4"/><path d="M12 18 C40 28 70 40 108 46" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Term structure theories', 'Why the curve rises'],
    ],
    secs: [
      ['rt-theory', '0. Theory', 'Money over time', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Zero rate (spot rate)</b><p>Rate for money invested until T with a single repayment.</p></div>
<div><b>Forward rate</b><p>Rate for a future period, already implied in today’s curve.</p></div>
<div><b>Bond yield</b><p>Single rate at which the bond’s payments give its price.</p></div>
<div><b>Par yield</b><p>Coupon at which the bond is worth its principal.</p></div>
<div><b>Repo rate</b><p>Rate of a loan secured by securities.</p></div>
<div><b>Risk-free rate</b><p>Rate used for valuing derivatives.</p></div>
<div><b>Duration</b><p>Relative price change per unit of yield change.</p></div>
<div><b>Convexity</b><p>Curvature of the price–yield relation.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>A Greek banker, Minos Zombanakis, needed a reference rate for a loan to the Shah of Iran in 1969 and asked several banks in London for their costs: the forerunner of LIBOR. In 2012 it turned out that banks had reported false figures in order to profit from derivatives; fines of billions followed. The last dollar panel ended in June 2023. SOFR rests on actual transactions of more than a trillion dollars a day. <span class="small">(Extra background, not exam material. The scandal in detail: <a href="#/frm1fd/disasters">Financial Disasters</a>.)</span></p>
<h3>The key idea: every payment gets its own rate</h3>
<p>A bond is a bundle of single payments, and each has to be discounted at the zero rate of its date. The yield is only an average of these and is convenient for quotation, but not a price for time.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The curve moves in parallel.</b> Duration is only valid then; more on this in <a href="#/cfa1fi/curverisk">Curve-based risk</a>.</p>
<p><b>2. Changes are small.</b> For larger ones convexity is needed.</p>
<p><b>3. Payments are fixed.</b> For callable bonds effective duration is used.</p>
</div>`],
      ['rt-ref', '1. Reference rates', 'From LIBOR to SOFR', T`
<table class="t"><thead><tr><th>Rate</th><th>Who borrows</th><th>Peculiarity</th></tr></thead><tbody>
<tr><td>Treasury rate</td><td>state in its own currency</td><td>artificially low: tax advantages, no capital required of banks</td></tr>
<tr><td>LIBOR</td><td>AA-rated banks, unsecured</td><td>based on estimates, credit risk included, discontinued</td></tr>
<tr><td>Federal funds, SONIA, €STR</td><td>banks overnight, unsecured</td><td>from transactions</td></tr>
<tr><td>SOFR</td><td>overnight repo with Treasuries</td><td>from transactions, practically no credit risk</td></tr>
<tr><td>Repo rate</td><td>dealer against securities</td><td>slightly below the unsecured rate</td></tr>
</tbody></table>
<p>For valuing derivatives, overnight reference rates and the swaps on them (OIS) serve as the risk-free rate today, not Treasury rates.</p>
<viz vizRef>
<viz vizComp>`],
      ['rt-zero', '2. Zero curve', 'Built step by step', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Bond price</span>$$B = \sum_i c_i\,e^{-z_i t_i}$$</div><div class="fcard"><span class="flabel">Forward rate</span>$$R_F = \frac{R_2T_2 - R_1T_1}{T_2 - T_1}$$</div><div class="fcard"><span class="flabel">Par yield (m payments a year)</span>$$c = \frac{(100 - 100d)\,m}{A}$$</div></div>
<p>Here $d$ is the present value of 1 at maturity and $A$ the present value of 1 on each coupon date.</p>
<viz vizBoot>
<viz vizFra>
<p>Payment at the beginning of the period instead of the end: the same amount, discounted at the realised rate.</p>`],
      ['rt-dur', '3. Duration and convexity', 'Line and curve', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Macaulay duration</span>$$D = \sum_i t_i\,\frac{c_ie^{-yt_i}}{B}$$</div><div class="fcard"><span class="flabel">Modified (m times compounded)</span>$$D^* = \frac{D}{1 + y/m}$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Dollar duration</span>$$D_{abs} = D^*B,\quad \Delta B = -D_{abs}\,\Delta y$$</div><div class="fcard"><span class="flabel">Convexity (continuous)</span>$$C = \frac{1}{B}\sum_i c_i\,t_i^2\,e^{-yt_i}$$</div></div>
<viz vizDur>
<p>With continuous compounding Macaulay and modified duration coincide. The duration of a portfolio is the average weighted with market values.</p>`],
      ['rt-term', '4. Term structure theories', 'Why the curve rises', T`
<table class="t"><thead><tr><th>Theory</th><th>Forward rate</th><th>Weakness</th></tr></thead><tbody>
<tr><td>Expectations</td><td>= expected future spot rate</td><td>curve would have to fall just as frequently as rise</td></tr>
<tr><td>Market segmentation</td><td>supply and demand in each maturity separately</td><td>large investors do switch if one maturity is cheap</td></tr>
<tr><td>Liquidity preference</td><td>&gt; expected future spot rate</td><td>fits best with a curve that mostly rises</td></tr>
</tbody></table>
<viz vizCase>
<p>Banks lend long and borrow short. In order to match maturities they raise long rates and thereby bring about liquidity preference themselves. If rates rise nevertheless, net interest income falls, see <a href="#/frm1fmp/banks">Banks</a>.</p>`],
      ['rt-prac', 'In practice', 'A curve for the morning valuation', T`
<ol class="steps">
<li><b>Select instruments</b><span class="who">market data</span><p>Overnight rate, SOFR futures up to two years, swaps up to 30 years.</p></li>
<li><b>Remove outliers</b><span class="who">market data</span><p>Prices older than ten minutes are deleted.</p></li>
<li><b>Bootstrap</b><span class="who">quant</span><p>Discount factor by discount factor, from short to long.</p></li>
<li><b>Interpolate</b><span class="who">quant</span><p>Between the nodes; check that forward rates do not jump.</p></li>
<li><b>Test</b><span class="who">risk control</span><p>All input instruments must have a value of zero with the curve.</p></li>
<li><b>Revalue the book</b><span class="who">systems</span><p>Swaps, bonds, FRAs, options.</p></li>
<li><b>Shift</b><span class="who">risk control</span><p>+1 basis point: DV01 per maturity.</p></li>
<li><b>Freeze</b><span class="who">finance</span><p>Curve is archived for audit.</p></li>
</ol>`],
    ],
    viz: { vizRef, vizComp, vizBoot, vizFra, vizDur, vizCase },
    qa: [
      ['Why was LIBOR replaced, and how do the new reference rates differ?', 'LIBOR rested on estimates of a few banks, transactions had become rare, and it had been manipulated. The new rates are overnight rates from actual transactions; SOFR comes from repos secured by Treasuries. They contain practically no bank credit risk, and rates for longer periods result from daily compounding, so they are only known at the end.', ['estimates, manipulation', 'transactions, overnight', 'compounded, backward-looking']],
      ['Describe the bootstrap method.', 'One begins with short instruments without coupons, whose price directly gives the zero rate. For the next bond all coupons before maturity are discounted with zero rates already known and subtracted from the price; the rest is the present value of the last payment, from which the next zero rate follows. Between the points one interpolates.', ['start with no coupon', 'subtract known present values', 'interpolate']],
      ['How is a forward rate agreement valued?', 'One assumes that the current forward rate for the period will be realised, calculates the payment from the difference to the agreed rate on the notional, and discounts it from the end of the period with the risk-free rate. For the receiver of fixed the value is positive if the agreed rate is above the forward rate. At conclusion it is zero.', ['forward rate comes true', 'difference × notional × period', 'discount']],
      ['Explain duration and convexity and the limits of their use.', 'Duration is the weighted average time of payments and at the same time, modified, the percentage price change per unit of yield change. Since the price curve is convex, duration underestimates the price after changes in either direction; the convexity term corrects this. Both assume parallel shifts, small to medium changes and fixed payments.', ['average time, sensitivity', 'curvature', 'parallel, fixed payments']],
      ['Compare the three theories of the term structure.', 'According to expectations theory forward rates equal expected future spot rates. Segmentation theory sees separate markets for each maturity with their own supply and demand. Liquidity preference states that lenders prefer short and borrowers long maturities, so that forward rates lie above expected spot rates. This best explains why curves mostly rise.', ['forward = expected', 'separate markets', 'premium for length']],
    ],
    probs: [
      ['Compounding (2 points)', 'A bank quotes 8% with quarterly compounding. Continuous rate and equivalent annual rate?', [
        ['Continuous', T`$$4\ln 1.02 = 7.921\%$$`],
        ['Annual', T`$$1.02^4 - 1 = 8.243\%$$`]]],
      ['Bootstrap (4 points)', 'Prices: six-month zero 98, one-year zero 95.6, 1.5-year bond with 5% semiannual coupon 100.2. Zero rates (continuous)?', [
        ['6 months', T`$$-2\ln 0.98 = 4.04\%$$`],
        ['1 year', T`$$-\ln 0.956 = 4.50\%$$`],
        ['1.5 years', T`$$d = \frac{100.2 - 2.5\cdot 1.936}{102.5} = 0.9303;\quad z = 4.81\%$$`]]],
      ['Forward and FRA (4 points)', 'Zero rates 4% for one year and 4.2% for 1.25 years (continuous). Forward rate? Value of an FRA receiving 5.5% (quarterly) on 100 million?', [
        ['Forward, continuous', T`$$\frac{4.2\cdot 1.25 - 4.0}{0.25} = 5.0\%$$`],
        ['Quarterly', T`$$4(e^{0.0125}-1) = 5.031\%$$`],
        ['Value', T`$$25\text{m}\cdot 0.469\%\cdot e^{-0.0525} = 111{,}200$$`]]],
      ['Duration (4 points)', 'Three-year bond, coupon 6% annual, yield 6% annually compounded, price 100. Macaulay and modified duration; price change at +0.5%?', [
        ['Macaulay', T`$$\frac{1\cdot 5.660 + 2\cdot 5.340 + 3\cdot 89.000}{100} = 2.833$$`],
        ['Modified', T`$$2.833/1.06 = 2.673$$`],
        ['Change', T`$$-2.673\cdot 0.5\% = -1.34\%$$`]]],
      ['Convexity (3 points)', 'Portfolio: value 50 million, modified duration 7, convexity 70. Yields rise by 1%. Change?', [
        ['Duration', T`$$-7\%$$`],
        ['Convexity', T`$$\tfrac12\cdot 70\cdot 0.0001 = 0.35\%$$`],
        ['Change', T`$$-6.65\% = -3.325\ \text{million}$$`]]],
    ],
    mcq: [
      ['SOFR is based on:', ['overnight repos secured by Treasuries', 'estimates of banks', 'three-month unsecured loans', 'the prime rate'], 0, 'It is calculated from real, secured transactions. Estimates were the weakness of LIBOR.'],
      ['For derivatives valuation the Treasury rate is not used as the risk-free rate because:', ['it is artificially low for tax and regulatory reasons', 'Treasuries are risky', 'it does not exist for one year', 'it is higher than SOFR'], 0, 'Banks need no capital for Treasuries, and interest is exempt from state taxes. Both raise prices and lower yields.'],
      ['10% with semiannual compounding corresponds, compounded continuously, to:', ['9.76%', '10.25%', '10.00%', '9.53%'], 0, '2 · ln(1.05) = 9.758%. The rate 9.53% would be the equivalent of 10% compounded annually.'],
      ['Zero rates: one year 3%, two years 4%, continuous. Forward rate for the second year:', ['5%', '3.5%', '4%', '7%'], 0, '(4% · 2 − 3% · 1) / 1. The two-year rate is the average of the first and the second year.'],
      ['The zero curve rises. Then for every maturity:', ['forward rate > zero rate > par yield', 'par yield > zero rate > forward rate', 'all are equal', 'zero rate > forward rate'], 0, 'The marginal rate pulls the average upwards. Coupon bonds mix in the lower short rates.'],
      ['Duration of a zero-coupon bond with five years (Macaulay):', ['5', 'less than 5', 'more than 5', '0'], 0, 'There is only one payment, and it takes place after five years.'],
      ['Duration alone predicts, with a large rise in yields, a price that is:', ['too low', 'too high', 'exact', 'negative'], 0, 'The straight line lies below the curved price line on both sides. Convexity corrects this upwards.'],
      ['The receiver of the fixed rate in an FRA gains if:', ['interest rates fall below the agreed rate', 'interest rates rise', 'rates remain at the forward rate', 'volatility rises'], 0, 'One receives more than one would get in the market.'],
      ['Which theory best explains that yield curves usually rise?', ['liquidity preference', 'pure expectations', 'market segmentation', 'efficient markets'], 0, 'Longer maturities bear a premium even when no change in rates is expected.'],
      ['Portfolio: 40% with duration 3, 60% with duration 8. Portfolio duration:', ['6.0', '5.5', '11.0', '4.4'], 0, '0.4 · 3 + 0.6 · 8 = 6.0, weighted with market values.'],
      ['Dollar duration is:', ['modified duration × price', 'duration ÷ price', 'price × yield', 'duration × time'], 0, 'It gives the change in currency units instead of percent, and is defined even if the value is zero, as with swaps.'],
      ['A repo rate is usually slightly below the unsecured rate because:', ['the lender holds securities as collateral', 'the state guarantees it', 'maturities are longer', 'repos are illegal for banks'], 0, 'If the borrower fails, the lender sells the securities. Less risk, less interest.'],
    ],
    sum: {
      formulas: [['conversion', T`$R_c = m\ln(1+\tfrac{R_m}{m})$`, ''], ['forward', T`$\tfrac{R_2T_2-R_1T_1}{T_2-T_1}$`, 'continuous rates'], ['FRA', T`$L(R_K-R_F)\tau\,e^{-RT}$`, 'receiver of fixed'], ['price change', T`$-D^*\Delta y+\tfrac12C\Delta y^2$`, 'relative']],
      mistakes: [['Yield = zero rate.', 'The yield is an average.'], ['Discount an FRA from the beginning.', 'From the end of the period.'], ['Macaulay = modified.', 'Only with continuous compounding.'], ['Forward rate = forecast.', 'Contains a premium.']],
      terms: [['OIS', 'swap on overnight rates'], ['par yield', 'coupon with a price of 100'], ['bootstrap', 'step-by-step construction of the curve'], ['SOFR', 'secured overnight rate in dollars'], ['dollar duration', 'price change in currency']],
      goals: [['Treasury, LIBOR, SOFR, repo, risk-free rate, compounding', '<a href="#rt-ref">Part 1</a>, T1, P1'], ['Bond price, zero rates, bootstrap, forward rates, FRA', '<a href="#rt-zero">Part 2</a>, T2, T3, P2, P3'], ['Durations, dollar duration, convexity', '<a href="#rt-dur">Part 3</a>, T4, P4, P5'], ['Theories of the term structure', '<a href="#rt-term">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/exotics">Exotic Options</a>. Next: <a href="#/frm1fmp/corporate">Corporate Bonds</a>.',
    },
    defs: { B: ['Bond price', ''], D: ['Duration (Macaulay)', ''], Ds: ['Modified duration', ''], Dd: ['Dollar duration', 'Price change in currency per unit of yield change.'], C: ['Convexity', ''], y: ['Bond yield', ''], z: ['Zero rate', ''], c: ['Payment, or coupon', ''], RF: ['Forward rate', ''], RK: ['Rate agreed in the FRA', ''], Rc: ['Rate with continuous compounding', ''], Rm: ['Rate with m compoundings a year', ''], m: ['Compoundings a year', ''], d: ['Discount factor at maturity', ''], A: ['Present value of 1 on each coupon date', ''], L: ['Notional', ''] },
    symbols: [['B', 'B'], ['D', 'D'], ['D^*', 'Ds'], ['D_{abs}', 'Dd'], ['C', 'C'], ['y', 'y'], ['z_i', 'z'], ['c_i', 'c'], ['R_F', 'RF'], ['R_K', 'RK'], ['R_c', 'Rc'], ['R_m', 'Rm'], ['m', 'm'], ['d', 'd'], ['A', 'A'], ['L', 'L']],
    terms: [['DV01', 'Price change for one basis point.'], ['basis point', 'One hundredth of a percentage point.'], ['net interest income', 'Interest earned minus interest paid by a bank.']],
  });
})();
