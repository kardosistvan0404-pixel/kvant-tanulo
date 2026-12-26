/* CFA Level I · Fixed Income · Readings 53–54: Yield and Yield Spread Measures for Fixed-Rate Bonds and Floating-Rate Instruments
   Follows the objectives of the 2026 readings. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, an, bars, table, linspace, root: solve } = KT.tools;
  const pv = (c, y, n, fv = 100) => { let s = fv / (1 + y) ** n; for (let t = 1; t <= n; t++) s += c / (1 + y) ** t; return s; };
  const irr = (p, c, n, fv = 100) => solve(y => pv(c, y, n, fv) - p, -0.5, 2);
  const bp = v => `${Math.round(v * 1e4)} bp`;

  function vizPer(root) {
    const PER = [1, 2, 4, 12], NM = ['annual (1)', 'semiannual (2)', 'quarterly (4)', 'monthly (12)'];
    const f = frame(root, 'The same yield in four languages', 'A yield is quoted with a given periodicity. What does it correspond to with another one?');
    const y = slider(f.ctr, { label: 'Quoted yield', min: 0.01, max: 0.15, step: 0.0025, value: 0.06, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Its periodicity', min: 0, max: 3, step: 1, value: 1, format: q => NM[q] }, upd);
    const k = slider(f.ctr, { label: 'Convert to', min: 0, max: 3, step: 1, value: 2, format: q => NM[q] }, upd);
    function upd() {
      const a = PER[m.value], b = PER[k.value], e = (1 + y.value / a) ** a - 1, c = q => q * ((1 + e) ** (1 / q) - 1), kk = 88 / e;
      f.plot.innerHTML = bars(PER.map((q, i) => ({ label: NM[i], w: c(q) * kk, color: i === m.value ? C4 : i === k.value ? C3 : MUTED, text: p2(c(q)) })));
      f.out.innerHTML = `<span>Effective annual yield: <b>${p2(e)}</b></span><span>Converted: <b>${p2(c(b))}</b></span>`;
      explain(f.calc, [
        ['Yield of one period:', T`\frac{${P(y.value, 2)}}{${a}} = ${P(y.value / a, 4)}`],
        ['Effective annual yield:', T`${F(1 + y.value / a, 6)}^{${a}} - 1 = ${P(e, 3)}`],
        [`Yield of one period with a periodicity of ${b}:`, T`${F(1 + e, 6)}^{1/${b}} - 1 = ${P(c(b) / b, 4)}`],
        ['Times the number of periods:', T`${b}\cdot ${P(c(b) / b, 4)} = ${P(c(b), 3)}`],
        ['Rule: the more often interest is compounded, the lower the stated rate that gives the same effective yield.', null],
      ]);
    }
    upd();
  }

  function vizMeas(root) {
    const f = frame(root, 'Three yields for one price', 'Annual coupon. Current yield, simple yield and yield to maturity take different things into account.');
    const p = slider(f.ctr, { label: 'Flat price', min: 75, max: 125, step: 0.5, value: 92.5, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 20, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const C = 100 * c.value, cy = C / p.value, am = (100 - p.value) / n.value, sy = (C + am) / p.value, y = irr(p.value, C, n.value), mx = Math.max(0.04, cy, sy, y, c.value), k = 84 / mx, b = (l, v, col) => ({ label: l, w: Math.max(0, v) * k, color: col, text: p2(v) });
      f.plot.innerHTML = bars([b('Coupon rate', c.value, MUTED), b('Current yield', cy, C1), b('Simple yield', sy, C5), b('Yield to maturity', y, C3)]);
      f.out.innerHTML = `<span>${p.value < 100 ? 'Discount' : p.value > 100 ? 'Premium' : 'At par'}: <b>${n2(Math.abs(100 - p.value))}</b></span><span>YTM: <b>${p2(y)}</b></span>`;
      explain(f.calc, [
        ['Current yield: only the coupon counts.', T`\frac{${F(C)}}{${F(p.value)}} = ${P(cy, 2)}`],
        ['Simple yield: the discount or premium is spread evenly over the years.', T`\frac{${F(C)} + \frac{100 - ${F(p.value)}}{${n.value}}}{${F(p.value)}} = \frac{${F(C)} ${am < 0 ? '-' : '+'} ${F(Math.abs(am), 3)}}{${F(p.value)}} = ${P(sy, 2)}`],
        ['Yield to maturity: also reckons with the time value of money.', T`\sum\frac{${F(C)}}{(1+y)^t} + \frac{100}{(1+y)^{${n.value}}} = ${F(p.value)}\ \Rightarrow\ y = ${P(y, 2)}`],
        [y < 0 ? 'The yield is negative: we paid more than we shall ever get back.' : p.value < 100 ? 'At a discount: coupon rate < current yield < YTM.' : p.value > 100 ? 'At a premium the order is reversed: coupon rate > current yield > YTM.' : 'At par they are all equal.', null],
      ]);
    }
    upd();
  }

  function vizYtw(root) {
    const f = frame(root, 'Yield to worst', 'A 7-year 6.5% semiannual bond, callable at 103 after three years and at 101 after five years.');
    const p = slider(f.ctr, { label: 'Price', min: 92, max: 112, step: 0.5, value: 104, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0.03, max: 0.1, step: 0.005, value: 0.065, format: p1 }, upd);
    function upd() {
      const C = 50 * c.value, R = [['Yield to maturity (7 years, 100)', 14, 100], ['Yield to first call (3 years, 103)', 6, 103], ['Yield to second call (5 years, 101)', 10, 101]].map(r => [...r, 2 * irr(p.value, C, r[1], r[2])]), w = Math.min(...R.map(r => r[3])), i = R.findIndex(r => r[3] === w), k = 84 / Math.max(...R.map(r => r[3]));
      f.plot.innerHTML = bars(R.map((r, j) => ({ label: r[0], w: r[3] * k, color: j === i ? C2 : C1, text: p2(r[3]) })));
      f.out.innerHTML = `<span>Yield to worst: <b>${p2(w)}</b></span><span>It occurs if: <b>${['it is not called', 'called after 3 years', 'called after 5 years'][i]}</b></span>`;
      explain(f.calc, [
        ...R.map(r => [r[0] + ':', T`N = ${r[1]},\ PMT = ${F(C, 3)},\ FV = ${r[2]},\ PV = -${F(p.value)}\ \Rightarrow\ 2\cdot ${P(r[3] / 2, 3)} = ${P(r[3], 2)}`]),
        ['The lowest is the yield to worst. The issuer will presumably do what is best for it, and this is usually the worst for us.', null],
      ]);
    }
    upd();
  }

  function vizZ(root) {
    const f = frame(root, 'G-spread and Z-spread', 'A 5-year 5% annual corporate bond. The government spot curve starts at 3%, and rises or falls evenly.');
    const s = slider(f.ctr, { label: 'Slope of the curve per year', min: -0.005, max: 0.015, step: 0.0025, value: 0.005, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Price of the corporate bond', min: 80, max: 102, step: 0.5, value: 93, format: n1 }, upd);
    const o = slider(f.ctr, { label: 'Value of the call option', min: 0, max: 0.01, step: 0.001, value: 0.003, format: bp }, upd);
    function upd() {
      const S = t => 0.03 + s.value * (t - 1), T5 = [1, 2, 3, 4, 5], V = (c, z) => T5.reduce((a, t) => a + c / (1 + S(t) + z) ** t, 0) + 100 / (1 + S(5) + z) ** 5;
      const gc = (100 - 100 / (1 + S(5)) ** 5) / T5.reduce((a, t) => a + 1 / (1 + S(t)) ** t, 0) / 100, y = irr(p.value, 5, 5), G = y - gc, Z = solve(z => V(5, z) - p.value, -0.05, 0.3);
      const X = linspace(1, 5, 40), lo = Math.min(S(1), S(5)) - 0.005, hi = Math.max(S(1), S(5)) + Math.max(Z, 0) + 0.01;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0.8, 5.2], label: 'Maturity (years)', format: n0, ticks: T5 }, y: { domain: [lo, hi], label: 'Rate', format: p1 }, legend: [{ label: 'Government spot rates', color: C1 }, { label: 'Spot rates + Z', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, S(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, S(x) + Z]), color: C4, width: 3 }, ...T5.map(t => ({ type: 'segment', from: [t, S(t)], to: [t, S(t) + Z], color: MUTED, width: 1.5 })), { type: 'hline', value: y, color: C2 }] });
      f.out.innerHTML = `<span>G-spread: <b>${bp(G)}</b></span><span>Z-spread: <b>${bp(Z)}</b></span><span>OAS, if callable: <b>${bp(Z - o.value)}</b></span>`;
      explain(f.calc, [
        ['G-spread: difference between two yields to maturity. (The government yield is that of a par bond.)', T`${P(y, 2)} - ${P(gc, 2)} = ${P(G, 2)}`],
        ['Z-spread: the same amount is added to every government spot rate until the price comes out.', T`\sum_{t=1}^{5}\frac{5}{(1 + S_t + Z)^t} + \frac{100}{(1 + S_5 + Z)^5} = ${F(p.value)}`],
        ['Found by trial:', T`Z = ${P(Z, 3)}`],
        ['If the bond is callable, part of the spread is the price of the option:', T`OAS = ${P(Z, 2)} - ${P(o.value, 2)} = ${P(Z - o.value, 2)}`],
        [Math.abs(G - Z) < 0.0002 ? 'The two hardly differ: with a flat curve, or with payments mostly at the end, the G-spread is a good approximation.' : 'The steeper the curve, the more the two differ. The Z-spread is more accurate.', null],
      ]);
    }
    upd();
  }

  function vizFrn(root) {
    const f = frame(root, 'Floater: what we get and what we want', 'Quarterly payments, valued on a reset date.');
    const m = slider(f.ctr, { label: 'MRR', min: 0, max: 0.08, step: 0.002, value: 0.034, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Quoted margin', min: 0, max: 0.04, step: 0.001, value: 0.016, format: bp }, upd);
    const d = slider(f.ctr, { label: 'Discount margin', min: 0, max: 0.06, step: 0.001, value: 0.021, format: bp }, upd);
    const n = slider(f.ctr, { label: 'Years left', min: 1, max: 10, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const V = (dm, mr = m.value) => pv(100 * (mr + q.value) / 4, (mr + dm) / 4, 4 * n.value), v = V(d.value), X = linspace(0, 0.06, 60);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 0.06], label: 'Discount margin', format: p0 }, y: { domain: [70, 130], label: 'Price', format: an }, series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: X.map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'vline', value: q.value, color: C3 }, { type: 'points', data: [[d.value, v]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Price: <b>${n2(v)}</b></span><span>If MRR were 1 point higher: <b>${n2(V(d.value, m.value + 0.01))}</b></span>`;
      explain(f.calc, [
        ['Coupon per quarter:', T`\frac{${P(m.value, 1)} + ${P(q.value, 1)}}{4}\cdot 100 = ${F(25 * (m.value + q.value), 3)}`],
        ['Discount rate per quarter:', T`\frac{${P(m.value, 1)} + ${P(d.value, 1)}}{4} = ${P((m.value + d.value) / 4, 3)}`],
        [`N = ${4 * n.value}:`, T`V = ${F(v)}`],
        [d.value > q.value + 1e-9 ? 'Investors require a higher margin than what the bond pays (green line), so its price is below par. For example the issuer has been downgraded.' : d.value < q.value - 1e-9 ? 'The bond pays a higher margin than required, so its price is above par.' : 'The two margins are equal, so the price is par, whatever the MRR is.', null],
        ['Note how little a change in MRR matters: the coupon moves together with the discount rate.', null],
      ]);
    }
    upd();
  }

  function vizMm(root) {
    const f = frame(root, 'Money market yields: the same paper, five numbers', 'A discount security, for example a Treasury bill, with a face value of 100.');
    const d = slider(f.ctr, { label: 'Quoted discount yield', min: 0.002, max: 0.1, step: 0.002, value: 0.036, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Days to maturity', min: 10, max: 360, step: 10, value: 150, format: n0 }, upd);
    function upd() {
      const D = d.value * t.value / 360, V = 1 - D, h = 1 / V - 1, a = h * 360 / t.value, b = h * 365 / t.value, e = (1 + h) ** (365 / t.value) - 1, s = 2 * ((1 + e) ** 0.5 - 1), k = 84 / Math.max(a, b, e, s);
      f.plot.innerHTML = bars([['Discount yield, 360', d.value, C2], ['Add-on yield, 360', a, C1], ['Add-on yield, 365 (bond equivalent)', b, C3], ['Semiannual bond basis', s, C5], ['Effective annual yield', e, C4]].map(r => ({ label: r[0], w: r[1] * k, color: r[2], text: p2(r[1]) })));
      f.out.innerHTML = `<span>Price: <b>${n3(100 * V)}</b></span><span>Return until maturity: <b>${p2(h)}</b></span>`;
      explain(f.calc, [
        ['Actual discount and price:', T`${P(d.value, 1)}\cdot\frac{${t.value}}{360} = ${P(D, 3)},\qquad V = 100\cdot(1 - ${F(D, 5)}) = ${F(100 * V, 3)}`],
        ['Holding period yield: interest on what we actually paid.', T`\frac{100}{${F(100 * V, 3)}} - 1 = ${P(h, 3)}`],
        ['Bond equivalent yield:', T`${P(h, 3)}\cdot\frac{365}{${t.value}} = ${P(b, 3)}`],
        ['Effective annual yield:', T`${F(1 + h, 6)}^{365/${t.value}} - 1 = ${P(e, 3)}`],
        ['On a semiannual bond basis:', T`2\cdot\left(${F(1 + e, 6)}^{1/2} - 1\right) = ${P(s, 3)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/yields',
    kicker: 'CFA Level I · Fixed Income · Readings 53–54',
    title: 'Yield and Spread Measures for Fixed- and Floating-Rate Instruments',
    lead: 'One bond, one price, and yet ten different “yields”: stated, effective, current, simple, to call, to worst, discount, add-on. None of them is wrong, they only answer different questions. This chapter puts them in order, then goes one step further: what part of the yield is the time value of money, and what part is payment for risk?',
    tex: T`V = \sum_{t=1}^{N}\frac{C}{(1 + \htmlClass{c-beta}{S_t} + \htmlClass{c-prem}{Z})^t} + \frac{FV}{(1 + \htmlClass{c-beta}{S_N} + \htmlClass{c-prem}{Z})^N}`,
    legend: [['c-beta', 'benchmark rates'], ['c-prem', 'the spread for the risk']],
    story: [
      ['yl-per', '<path d="M14 50 H42 V38 H70 V24 H98 V10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="98" cy="10" r="6" fill="var(--hero-accent)"/>', 'Periodicity', 'How often is it compounded?'],
      ['yl-meas', '<path d="M22 56 V34 M44 56 V26 M66 56 V20 M88 56 V14" stroke="currentColor" stroke-width="10"/><path d="M12 30 L104 6" stroke="var(--hero-accent)" stroke-width="3"/>', 'Yield measures', 'Current, simple, to worst'],
      ['yl-spr', '<path d="M12 50 C40 40 70 34 108 30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 30 C40 20 70 14 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M60 36 V18" stroke="currentColor" stroke-width="2"/>', 'Spreads', 'G, I, Z and OAS'],
      ['yl-mm', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 V14 M60 32 L74 40" stroke="var(--hero-accent)" stroke-width="4"/>', 'Short term', 'Floaters and money market'],
    ],
    secs: [
      ['yl-theory', 'Theory', 'Theory: a yield is always an answer to a question', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Periodicity</b><p>How many times a year interest is compounded in the quoted yield.</p></div>
<div><b>Effective annual yield</b><p>What we really earn in a year, with interest on interest.</p></div>
<div><b>Semiannual bond basis</b><p>Quoted with a periodicity of 2. The usual form on the US market.</p></div>
<div><b>Benchmark</b><p>A reference yield, usually of a government bond or a swap.</p></div>
<div><b>Spread</b><p>Extra yield above the benchmark, in basis points.</p></div>
<div><b>Spot rate</b><p>Yield of a single payment due at a given date.</p></div>
<div><b>MRR</b><p>Market reference rate: the basis of floating coupons.</p></div>
<div><b>Holding period yield</b><p>Return over the actual days, not annualized.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Before calculators, dealers used thick “yield books”: tables from which the yield could be looked up for coupon, maturity and price. The first best-known one, that of <b>Joseph Price</b>, appeared in the USA in 1843. Since computing was expensive, simple approximations were also used, for example current yield and simple yield. They have survived, therefore we have to know them. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: yield = benchmark + spread</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Benchmark: macro factors</span><p>Expected real interest rate, expected inflation. It moves every bond.</p></div>
<div class="fcard"><span class="flabel">Spread: micro factors</span><p>Credit risk, liquidity, taxes, embedded option. It moves this bond only, or its sector.</p></div>
</div>
<p>If the yield of our bond rose from 5.8% to 6.1% and the spread did not change, then the whole market moved. If the spread rose too, then something has happened to this issuer or its bond.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Only like can be compared with like.</b> A monthly 6% is more than an annual 6%. Conversion comes before comparison.</p>
<p><b>2. The benchmark is truly riskless and liquid.</b> Therefore on-the-run government bonds are used.</p>
<p><b>3. One spread fits every maturity.</b> With the Z-spread we add the same number to each rate, although in reality credit risk may differ with time.</p>
<p><b>4. For floaters the present MRR stays.</b> The simple valuation assumes this. It is not true, but the error is small, because coupon and discount rate move together.</p>
</div>`],
      ['yl-per', 'Periodicity', 'Annual yield with different compounding', T`
<viz per>
$$1 + y_{\text{eff}} = \left(1 + \frac{y_m}{m}\right)^m = \left(1 + \frac{y_n}{n}\right)^n$$
<table class="t"><tr><th>Name</th><th>What does it assume?</th></tr>
<tr><td><b>Street convention</b></td><td>coupons arrive exactly on the dates in the contract, even if it is a Sunday</td></tr>
<tr><td><b>True yield</b></td><td>counts with actual business days. The money comes a little later, so it is lower by a few basis points</td></tr></table>`],
      ['yl-meas', 'Yield measures', 'Current yield, simple yield, yield to worst', T`
<viz meas>
<div class="fgrid">
<div class="fcard"><span class="flabel">Current (running, income) yield</span>$$\frac{\text{annual coupon}}{\text{flat price}}$$<p>Ignores gain or loss up to par, and reinvestment.</p></div>
<div class="fcard"><span class="flabel">Simple yield</span>$$\frac{\text{coupon} + \frac{100 - V}{\text{years}}}{\text{flat price}}$$<p>With a premium the second term is negative.</p></div>
</div>
<h3>Callable bonds</h3>
<viz ytw>
<p>For every possible call date and price there is a <b>yield to call</b>. The <b>yield to worst</b> is the lowest among them and YTM.</p>
<div class="box key"><p><b>Option-adjusted price</b> = price of the callable bond + value of the call. This is what the bond would cost without the option. The <b>option-adjusted yield</b> is calculated from it, and is therefore <b>lower</b> than the yield of the callable bond. The words “option-adjusted” always mean: with the option taken out.</p></div>`],
      ['yl-spr', 'Spreads', 'Spread measures: G, I, Z, OAS', T`
<table class="t"><tr><th>Spread</th><th>Compared with</th><th>What to know</th></tr>
<tr><td><b>G-spread</b></td><td>yield of a government bond of the same maturity</td><td>if there is none, interpolate</td></tr>
<tr><td><b>I-spread</b></td><td>swap rate of the same currency and maturity</td><td>common for euro bonds; extra return over the interbank market</td></tr>
<tr><td><b>Z-spread</b></td><td>the whole spot curve</td><td>the same number is added to every spot rate</td></tr>
<tr><td><b>OAS</b></td><td>spot curve, without the option</td><td>Z-spread − value of the option (for callable bonds)</td></tr></table>
<viz z>
<div class="fgrid">
<div class="fcard"><span class="flabel">Option-adjusted spread</span>$$OAS = Z - \text{option value}$$<p>Callable: OAS &lt; Z. For a putable bond the option belongs to the investor, so there OAS &gt; Z.</p></div>
<div class="fcard"><span class="flabel">What does the OAS pay for?</span><p>Credit risk, liquidity, taxes. It can be compared between bonds with and without options.</p></div>
</div>
<div class="box warn"><p><b>Trap:</b> a high Z-spread of a callable bond is not necessarily a bargain. Perhaps the option takes away most of it.</p></div>`],
      ['yl-frn', 'Floaters', 'Floating-rate notes: quoted margin and discount margin', T`
<deal frn>
<table class="t"><tr><th>Name</th><th>What is it?</th><th>When does it change?</th></tr>
<tr><td><b>Quoted margin (QM)</b></td><td>what the bond pays above MRR</td><td>never: it is in the contract</td></tr>
<tr><td><b>Required or discount margin (DM)</b></td><td>what investors ask for today above MRR</td><td>with credit quality, liquidity, taxation</td></tr></table>
<viz frn>
<div class="fgrid">
<div class="fcard"><span class="flabel">DM = QM</span><p>Price is par on reset dates.</p></div>
<div class="fcard"><span class="flabel">DM &gt; QM</span><p>Below par. The credit quality has worsened.</p></div>
<div class="fcard"><span class="flabel">DM &lt; QM</span><p>Above par. The credit quality has improved.</p></div>
</div>
$$V = \sum_{t=1}^{N}\frac{\frac{MRR + QM}{m}\cdot 100}{\left(1 + \frac{MRR + DM}{m}\right)^t} + \frac{100}{\left(1 + \frac{MRR + DM}{m}\right)^N}$$
<p>Interest is paid <b>in arrears</b>: the rate is set at the start of the period, and paid at its end. The price of a floater is therefore much more stable than that of a fixed-rate bond: only a change in the margin moves it to any great extent. If the issuer is safer than the banks behind the MRR, the margin may even be negative.</p>`],
      ['yl-mm', 'Money market', 'Money market yields', T`
<div class="compare">
<div><b>Discount yield (DR)</b><p>Interest in percent of the <b>face value</b>, on a 360-day year.</p>$$DR = \frac{FV - V}{FV}\cdot\frac{360}{\text{days}}$$<p>Treasury bills, commercial paper.</p></div>
<div><b>Add-on yield (AOR)</b><p>Interest in percent of the <b>amount paid</b>, on a 360- or 365-day year.</p>$$AOR = \frac{FV - V}{V}\cdot\frac{\text{year}}{\text{days}}$$<p>Certificates of deposit, repo, MRR.</p></div>
</div>
<viz mm>
<ol class="steps">
<li><b>From any quote to the price</b><p>Discount: V = FV · (1 − DR · days/360). Add-on: FV = V · (1 + AOR · days/year).</p></li>
<li><b>From the price to the holding period yield</b><p>HPY = FV/V − 1. This is the common denominator.</p></li>
<li><b>From HPY to whatever is needed</b><p>Bond equivalent: × 365/days. Effective: (1 + HPY)^(365/days) − 1. Semiannual basis: 2 · (√(1 + effective) − 1).</p></li>
</ol>
<div class="box warn"><p><b>Bond equivalent yield (BEY)</b> on the money market: add-on yield with 365 days. The discount yield always <b>understates</b> the real return: it divides by the face value instead of the smaller price, and has a shorter year.</p></div>`],
      ['yl-prac', 'In practice', 'How is it done in practice? Choosing between three offers', T`
<p>A corporate treasurer invests 10 million for 150 days. Three offers: a Treasury bill at a discount yield of 3.60%; a certificate of deposit at an add-on yield of 3.68% on 360 days; commercial paper at a discount yield of 3.72%.</p>
<ol class="steps">
<li><b>Do not compare the quotes</b><span class="who">treasurer</span><p>Two are discount yields, one is an add-on yield.</p></li>
<li><b>Convert to bond equivalent yield</b><span class="who">spreadsheet</span><p>Bill: 3.706%. CD: 3.68% · 365/360 = 3.731%. Commercial paper: discount 1.55%, HPY 1.5744%, BEY 3.831%.</p></li>
<li><b>What is the extra for?</b><span class="who">treasurer</span><p>The CD pays 2.5 basis points more than the bill: 1,000 euros in 150 days. The bank may fail, the state hardly.</p></li>
<li><b>Liquidity</b><p>The bill can be sold any time. The paper hardly at all.</p></li>
<li><b>Decision</b><span class="who">by the policy</span><p>70% bill, 30% commercial paper of the best rating.</p></li>
</ol>`],
    ],
    deals: {
      frn: { type: 'cf', n: 4, ticks: ['0', '1', '2', '3', '4'], rowH: 72, left: 160, right: 80, aria: 'Payments of a floating-rate note', rows: [{ name: 'Holder of the FRN', sub: 'quarterly payments', flows: [{ t: 0, v: -100, text: 'pays 100' }, { t: 1, v: 1, text: 'MRR₀ + QM' }, { t: 2, v: 1, text: 'MRR₁ + QM' }, { t: 3, v: 1, text: 'MRR₂ + QM' }, { t: 4, v: 100, text: 'MRR₃ + QM + 100' }] }], caption: 'The coupon paid at time 1 was set at time 0, that paid at time 2 at time 1, and so on. The margin QM is the same every time.' },
    },
    viz: { per: vizPer, meas: vizMeas, ytw: vizYtw, z: vizZ, frn: vizFrn, mm: vizMm },
    qa: [
      ['Why does a yield have to be converted before comparison, and how is this done?', 'The stated YTM depends on how often the bond pays. A yield of 6% with semiannual payments is 6.09% effectively, while with annual payments it is exactly 6%. For conversion we first calculate the effective annual yield from the periodic one, then go back to the desired periodicity. For the same effective yield the stated rate is lower the more often interest is compounded. This applies to money market yields too, where the base (price or face value) and the length of the year also differ.', ['periodicity', 'effective yield', 'convert back', 'money market bases']],
      ['Compare current yield, simple yield and yield to maturity.', 'Current yield divides the annual coupon by the price, so it ignores the gain or loss up to par and reinvestment. Simple yield also adds the evenly distributed discount, or subtracts the premium, but not the time value of money. YTM is the internal rate of return of all payments, so it is the most complete, but assumes that we hold the bond to maturity and reinvest at the same yield. For a discount bond the current yield is lower than the YTM, for a premium bond higher.', ['coupon only', 'straight-line amortization', 'internal rate of return', 'order at discount and premium']],
      ['What is the difference between G-spread, I-spread and Z-spread?', 'The G-spread is the YTM of the bond minus the yield of a government bond of the same maturity, by interpolation if needed. The I-spread uses the swap rate instead. Both compare single yields, so they do not take the shape of the curve into account. The Z-spread is the constant amount which, added to each benchmark spot rate, gives the market price. It is more accurate, especially with a steep curve and a bond that amortizes.', ['government yield', 'swap rate', 'added to every spot rate', 'shape of the curve']],
      ['What does the option-adjusted spread show, and why is it lower for callable bonds than the Z-spread?', 'The OAS is the spread the bond would have without the embedded option. The Z-spread of a callable bond contains not only compensation for credit and liquidity risk but also for the call risk. If we subtract the value of the option expressed in basis points, the OAS remains. In this way bonds with and without options can be compared. For a putable bond the relation is the other way round, because there the option is valuable for the investor.', ['option removed', 'Z minus option value', 'comparability', 'putable: opposite']],
      ['Why does a floating-rate note trade away from par?', 'On reset dates the price is par as long as the discount margin equals the quoted margin. The quoted margin is fixed at issue, while the discount margin shows what investors require now. If the credit quality of the issuer worsens or liquidity falls, the discount margin rises, the margin paid is too little, and the price falls below par. If it improves, the price rises above par. A change of the reference rate itself hardly matters, because the coupon follows it.', ['quoted margin fixed', 'discount margin moves', 'credit quality', 'MRR hardly matters']],
      ['Why does a discount yield understate the return?', 'For two reasons. It compares interest with the face value, although the investor paid less, that is the price. And it reckons with a year of 360 days instead of 365. If we convert it to an add-on yield on 365 days, that is a bond equivalent yield, we always get a larger number. The difference grows with the level of interest rates and with the days to maturity.', ['face value vs price', '360 days', 'bond equivalent yield', 'larger with longer term']],
    ],
    probs: [
      ['Conversion of periodicity', 'A semiannual bond is quoted at 6%. What yield does this correspond to with annual, quarterly and monthly compounding?', [
        ['Effective', T`$$1.03^2 - 1 = 6.09\%$$`],
        ['Quarterly', T`$$4\cdot(1.03^{1/2} - 1) = 5.956\%$$`],
        ['Monthly', T`$$12\cdot(1.03^{1/6} - 1) = 5.926\%$$`],
        ['Interpretation', 'All four are the same return. The more compounding, the lower the stated number.']]],
      ['Current and simple yield', 'A 6-year 5% annual bond costs 92.5. Calculate the current yield, the simple yield and the YTM.', [
        ['Current', T`$$\frac{5}{92.5} = 5.41\%$$`],
        ['Simple', T`$$\frac{5 + 7.5/6}{92.5} = \frac{6.25}{92.5} = 6.76\%$$`],
        ['YTM', T`$$N = 6,\ PMT = 5,\ FV = 100,\ PV = -92.5\ \Rightarrow\ 6.55\%$$`]]],
      ['Yield to worst', 'A 7-year 6.5% semiannual bond costs 104. Callable after 3 years at 103, after 5 years at 101. What is the yield to worst?', [
        ['YTM', T`$$N = 14,\ FV = 100:\quad 2\cdot 2.898\% = 5.80\%$$`],
        ['First call', T`$$N = 6,\ FV = 103:\quad 2\cdot 2.976\% = 5.95\%$$`],
        ['Second call', T`$$N = 10,\ FV = 101:\quad 2\cdot 2.872\% = 5.74\%$$`],
        ['Yield to worst', T`The lowest: $5.74\%$, if it is called after five years.`]]],
      ['G-spread', 'An 8-year 5.5% annual bond costs 97.2. Government yields: 5 years 2.8%, 10 years 3.6%. How much is the G-spread?', [
        ['YTM of the bond', T`$$N = 8,\ PMT = 5.5,\ FV = 100,\ PV = -97.2\ \Rightarrow\ 5.95\%$$`],
        ['8-year government yield', T`$$2.8\% + \frac{3}{5}\cdot 0.8\% = 3.28\%$$`],
        ['G-spread', T`$$5.95\% - 3.28\% = 2.67\% = 267\ \text{bp}$$`]]],
      ['Checking a Z-spread', 'Government spot rates: 3.0%, 3.4%, 3.7%. A 3-year 5% annual corporate bond costs 98.57. Is the Z-spread 150, 185 or 220 basis points?', [
        ['Try the middle one', T`$$\frac{5}{1.0485} + \frac{5}{1.0525^2} + \frac{105}{1.0555^3}$$`],
        ['Sum', T`$$4.769 + 4.514 + 89.292 = 98.57$$`],
        ['Result', 'It matches: 185 basis points. If the sum had been higher than the price, a larger spread would have been needed.']]],
      ['Floater', 'A 3-year FRN pays quarterly MRR + 160 basis points. MRR is 3.4%, and investors now require a margin of 210. Price?', [
        ['Coupon', T`$$\frac{3.4\% + 1.6\%}{4} = 1.25\%$$`],
        ['Discount rate', T`$$\frac{3.4\% + 2.1\%}{4} = 1.375\%$$`],
        ['Price', T`$$N = 12,\ PMT = 1.25,\ FV = 100,\ I/Y = 1.375\ \Rightarrow\ 98.63$$`]]],
      ['Treasury bill', 'A 150-day bill is quoted at a discount yield of 3.6%. Price (per 100), bond equivalent yield, effective annual yield?', [
        ['Price', T`$$100\cdot\left(1 - 0.036\cdot\frac{150}{360}\right) = 98.50$$`],
        ['Holding period yield', T`$$\frac{100}{98.50} - 1 = 1.5228\%$$`],
        ['Bond equivalent yield', T`$$1.5228\%\cdot\frac{365}{150} = 3.706\%$$`],
        ['Effective', T`$$1.015228^{365/150} - 1 = 3.746\%$$`]]],
    ],
    mcq: [
      ['A bond with quarterly payments is quoted at 8%. Its effective annual yield is:', ['8.00%', '8.16%', '8.24%'], 2, T`$1.02^4 - 1$.`],
      ['A semiannual yield of 5% converted to a quarterly basis will be:', ['lower', 'the same', 'higher'], 0, 'More compounding, lower stated rate.'],
      ['A 5% bond costs 80. Its current yield is:', ['4.00%', '5.00%', '6.25%'], 2, '5/80.'],
      ['For a bond at a discount:', ['current yield < YTM', 'current yield = YTM', 'current yield > YTM'], 0, 'Current yield does not count the gain up to par.'],
      ['The true yield compared with the street convention yield is usually:', ['slightly lower', 'the same', 'slightly higher'], 0, 'Weekends and holidays delay payments.'],
      ['YTM 5.2%, yield to first call 4.9%, to second call 5.4%. Yield to worst:', ['4.9%', '5.2%', '5.4%'], 0, 'The lowest.'],
      ['The YTM of our bond rose by 40 basis points and its G-spread did not change. The cause is probably:', ['a downgrade of the issuer', 'a rise in government yields', 'worse liquidity of the bond'], 1, 'A macro factor moved the benchmark.'],
      ['The spread measured against the swap rate is the:', ['G-spread', 'I-spread', 'Z-spread'], 1, 'Interpolated spread.'],
      ['Callable bond, Z-spread 210, option value 75 basis points. OAS:', ['135', '210', '285'], 0, 'The option is taken out.'],
      ['The quoted margin of an FRN is 120, the discount margin 90 basis points. Its price:', ['is below par', 'is par', 'is above par'], 2, 'It pays more than required.'],
      ['A 90-day bill with a discount yield of 4%. Price per 100:', ['96.00', '99.00', '99.01'], 1, T`$100(1 - 0.04\cdot 90/360)$.`],
      ['A 180-day deposit has an add-on yield of 3% on a 360-day year. Its bond equivalent yield is:', ['2.96%', '3.00%', '3.04%'], 2, T`$3\%\cdot 365/360$.`],
    ],
    sum: {
      formulas: [
        ['effective annual yield', T`$(1 + y_m/m)^m - 1$`, ''],
        ['conversion of periodicity', T`$n\left[(1+y_m/m)^{m/n} - 1\right]$`, 'through the effective yield'],
        ['current yield', T`$\text{annual coupon}/\text{flat price}$`, 'annual coupon even if semiannual'],
        ['simple yield', T`$\dfrac{\text{coupon} + (100-V)/\text{years}}{V}$`, 'negative amortization with a premium'],
        ['yield to worst', T`$\min(YTM,\ \text{yields to call})$`, 'FV = call price'],
        ['OAS', T`$Z - \text{option value}$`, 'for callable bonds'],
        ['floater', T`coupon $\dfrac{MRR+QM}{m}$, rate $\dfrac{MRR+DM}{m}$`, ''],
        ['discount yield', T`$V = FV\left(1 - DR\cdot\dfrac{\text{days}}{360}\right)$`, 'base: face value'],
        ['bond equivalent yield', T`$HPY\cdot\dfrac{365}{\text{days}}$`, 'base: price'],
      ],
      mistakes: [['Comparing quotes with different periodicities.', 'Effective yield first.'], ['Entering 100 as FV when calculating yield to call.', 'The call price.'], ['Thinking “option-adjusted” includes the option.', 'It takes it out.'], ['Discounting a floater with the quoted margin.', 'Coupon: QM. Discounting: DM.'], ['Taking the discount yield for the true return.', 'It is always lower.']],
      terms: [['periodicity', 'number of compounding periods per year'], ['street convention / true yield', 'contract dates / actual business days'], ['yield to worst', 'the lowest of the possible yields'], ['G-, I-, Z-spread', 'over government, swap, spot curve'], ['OAS', 'spread without the option'], ['QM / DM', 'margin paid / margin required'], ['BEY', 'add-on yield, 365 days'], ['in arrears', 'paid at the end of the period']],
      goals: [['Annual yield with different compounding', '<a href="#yl-per">Part 1</a>, T1, P1'], ['Yield measures of fixed-rate bonds', '<a href="#yl-meas">Part 2</a>, T2, P2, P3'], ['Spread measures', '<a href="#yl-spr">Part 3</a>, T3, T4, P4, P5'], ['Spread measures of floating-rate instruments', '<a href="#yl-frn">Part 4</a>, T5, P6'], ['Yield measures of money market instruments', '<a href="#yl-mm">Part 5</a>, T6, P7']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { y: ['Yield', ''], ye: ['Effective annual yield', ''], ym: ['Stated annual yield, compounded m times', ''], yn: ['Stated annual yield, compounded n times', ''], S: ['Benchmark spot rate', 'For the time in the subscript.'], Z: ['Z-spread', 'The same for every payment.'], OAS: ['Option-adjusted spread', ''], MRR: ['Market reference rate', ''], QM: ['Quoted margin', 'Paid by the bond, fixed.'], DM: ['Discount margin', 'Required by investors today.'], DR: ['Discount yield', 'On face value, 360 days.'], AOR: ['Add-on yield', 'On the amount paid.'], HPY: ['Holding period yield', 'Not annualized.'], V: ['Price', ''], FV: ['Face value', ''], C: ['Coupon of one period', ''] },
    symbols: [[T`y_{\text{eff}}`, 'ye'], ['y_m', 'ym'], ['y_n', 'yn'], [/(?<![A-Za-z\\])S_[tN1-9]/, 'S'], ['OAS', 'OAS'], ['MRR', 'MRR'], ['QM', 'QM'], ['DM', 'DM'], ['DR', 'DR'], ['AOR', 'AOR'], ['HPY', 'HPY'], ['FV', 'FV'], ['Z', 'Z'], ['V', 'V'], ['C', 'C'], ['y', 'y']],
    terms: [['swap rate', 'The fixed rate that is exchanged for the floating reference rate in an interest rate swap.'], ['on-the-run', 'The most recently issued government bond of its maturity.'], ['reset dates', 'The days on which the new coupon is set.'], ['basis points', 'Hundredths of a percent.'], ['internal rate of return', 'The rate at which the net present value is zero.'], ['certificate of deposit', 'A bank deposit in the form of a security.'], ['commercial paper', 'Short-term unsecured paper of large companies.'], ['downgraded', 'Its credit rating was lowered.']],
  });
})();
