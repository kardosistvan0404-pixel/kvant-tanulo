/* CAIA Level II · Methods for Alternatives · Valuing Private Real Estate (chapter 25; real estate topics of the 3rd edition merged)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));
  const irr = c => { let lo = -0.9, hi = 2; const f = r => c.reduce((s, x, i) => s + x / (1 + r) ** i, 0); for (let k = 0; k < 90; k++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; };

  function vizShield(root) {
    const f = frame(root, 'Depreciation as an interest-free loan', 'Building with a depreciable base of 100, straight line; at the end sold at least at the purchase price, so that depreciation is recaptured.');
    const n = slider(f.ctr, { label: 'Depreciation period (years)', min: 5, max: 40, step: 1, value: 25, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.5, step: 0.01, value: 0.35, format: p0 }, upd);
    const tr = slider(f.ctr, { label: 'Tax rate on recapture', min: 0, max: 0.5, step: 0.01, value: 0.35, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.01, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const d = 100 / n.value, a = (1 - (1 + r.value) ** -n.value) / r.value, pv = d * t.value * a, rc = 100 * tr.value / (1 + r.value) ** n.value, net = pv - rc, k = 1.4;
      f.plot.innerHTML = bars([['Tax saved, present value', pv, C3, 0], ['Recapture at the end, present value', rc, C2, 0], ['Net benefit', Math.max(0, net), C1, 0]].map(([l, x, c]) => ({ label: l, off: 0, w: x * k, color: c, text: n1(x) })));
      f.out.innerHTML = `<span>Net benefit: <b>${n1(net)}</b> per 100 of building value</span><span>Tax saved a year: ${n2(d * t.value)}</span>`;
      explain(f.calc, [
        ['Present value of the shield:', T`\frac{100}{${n.value}}\cdot ${F(t.value, 2)}\cdot ${F(a, 3)} = ${F(pv, 1)}`],
        ['Recapture:', T`\frac{100\cdot ${F(tr.value, 2)}}{(1 + ${F(r.value, 3)})^{${n.value}}} = ${F(rc, 1)}`],
        ['In total the same amount of tax is paid if both rates are equal; only later. The state lends the investor money without interest. With a loan the same benefit is obtained with less equity.', null],
      ]);
    }
    upd();
  }

  function vizDef(root) {
    const f = frame(root, 'Deferral of taxes', 'Growth taxed every year, or only on sale.');
    const r = slider(f.ctr, { label: 'Return before tax', min: 0.01, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.5, step: 0.01, value: 0.35, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Holding period (years)', min: 1, max: 50, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const y = r.value * (1 - t.value), d = N => (1 + ((1 + r.value) ** N - 1) * (1 - t.value)) ** (1 / N) - 1, X = linspace(1, 50, 49), e = d(n.value);
      draw(f.plot, { height: 190, x: { domain: [1, 50], label: 'Holding period', format: n0 }, y: { domain: [y * 0.95, r.value * 1.02], label: 'After-tax return', format: p1 }, legend: [{ label: 'tax at the end', color: C1 }, { label: 'tax every year', color: C2 }], series: [{ type: 'hline', value: r.value, color: MUTED, dash: true }, { type: 'hline', value: y, color: C2 }, { type: 'line', data: X.map(q => [q, d(q)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, e]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Every year: <b>${p2(y)}</b></span><span>Deferred: <b>${p2(e)}</b></span><span>Final value of 1: ${n2((1 + y) ** n.value)} or <b>${n2((1 + e) ** n.value)}</b></span>`;
      explain(f.calc, [
        ['Yearly taxation:', T`${P(r.value, 1)}\cdot(1 - ${F(t.value, 2)}) = ${P(y, 2)}`],
        ['Deferred:', T`\left[1 + (${F((1 + r.value) ** n.value, 3)} - 1)\cdot ${F(1 - t.value, 2)}\right]^{1/${n.value}} - 1 = ${P(e, 2)}`],
        ['The longer the period, the closer one comes to the return before tax: interest is earned on the tax not yet paid.', null],
      ]);
    }
    upd();
  }

  function vizPrin(root) {
    const f = frame(root, 'Four principles of depreciation', 'Property bought for 100, losing value by a fixed share a year, sold after some years. Cash flow = required return on value + loss of value.');
    const r = slider(f.ctr, { label: 'Return before tax', min: 0.02, max: 0.2, step: 0.01, value: 0.12, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'True loss of value a year', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Holding period', min: 2, max: 10, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const N = n.value, V = [100]; for (let i = 1; i <= N; i++) V.push(V[i - 1] * (1 - d.value));
      const run = (dep, exp) => { const c = [-100 + (exp ? 100 * t.value : 0)]; let bk = exp ? 0 : 100; for (let i = 1; i <= N; i++) { const cf = V[i - 1] * r.value + V[i - 1] - V[i], D = Math.min(bk, dep(i)); bk -= D; let x = cf - t.value * (cf - D); if (i === N) x += V[N] - t.value * (V[N] - bk); c.push(x); } return irr(c); };
      const L = [['No tax', r.value, MUTED], ['No depreciation', run(() => 0), C2], ['Equal to true loss of value', run(i => V[i - 1] - V[i]), C4], ['Accelerated (twice as fast)', run(i => 2 * (V[i - 1] - V[i])), C3], ['Expensed at once', run(() => 0, true), C1]];
      f.plot.innerHTML = bars(L.map(([l, x, c]) => ({ label: l, off: 0, w: Math.max(0, x) / r.value * 72, color: c, text: p2(x) })));
      f.out.innerHTML = `<span>Benchmark: return · (1 − tax) = <b>${p2(r.value * (1 - t.value))}</b></span><span>Effective tax rate with acceleration: <b>${p0(1 - L[3][1] / r.value)}</b></span>`;
      explain(f.calc, [
        ['Benchmark:', T`${P(r.value, 0)}\cdot(1 - ${F(t.value, 2)}) = ${P(r.value * (1 - t.value), 2)}`],
        ['1. Slower than reality: below it. 2. Exactly like reality: equal to it. 3. Faster: above it. 4. Whole price deductible at once: the return before tax, as the state participates with the same share in everything, in the purchase as in the income.', null],
      ]);
    }
    upd();
  }

  function vizRsm(root) {
    const f = frame(root, 'Repeat-sales index', 'Three properties sold twice within two years; returns as logarithms. The regression distributes them over the years.');
    const a = slider(f.ctr, { label: 'House A: both years, total', min: -0.2, max: 0.4, step: 0.01, value: 0.14, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'House B: only year 2', min: -0.2, max: 0.3, step: 0.01, value: 0.05, format: h0 }, upd);
    const c = slider(f.ctr, { label: 'House C: only year 1', min: -0.2, max: 0.3, step: 0.01, value: 0.12, format: h0 }, upd);
    function upd() {
      const p = a.value + c.value, q = a.value + b.value, r1 = (2 * p - q) / 3, r2 = (2 * q - p) / 3;
      f.plot.innerHTML = table(['Property', 'Dummy year 1', 'Dummy year 2', 'Observed', 'Explained by the index', 'Error'], [['A', '1', '1', h1(a.value), h1(r1 + r2), h1(a.value - r1 - r2)], ['B', '0', '1', h1(b.value), h1(r2), h1(b.value - r2)], ['C', '1', '0', h1(c.value), h1(r1), h1(c.value - r1)]]);
      f.out.innerHTML = `<span>Index year 1: <b>${h1(r1)}</b></span><span>Year 2: <b>${h1(r2)}</b></span><span>Level: 100 → ${n1(100 * Math.exp(r1))} → <b>${n1(100 * Math.exp(r1 + r2))}</b></span>`;
      explain(f.calc, [
        ['Least squares for the two unknowns:', T`2 r_1 + r_2 = ${F(p, 2)};\quad r_1 + 2 r_2 = ${F(q, 2)}`],
        ['Solution:', T`r_1 = ${P(r1, 1)};\quad r_2 = ${P(r2, 1)}`],
        ['No property needs to be sold each year: holding periods overlapping are enough. Each house is compared only with itself; differences in quality cancel out, unless it has been rebuilt.', null],
      ]);
    }
    upd();
  }

  function vizHed(root) {
    const f = frame(root, 'Hedonic pricing', 'Regression of log prices on characteristics; estimated from 340 office sales (invented).');
    const s = slider(f.ctr, { label: 'Area (m²)', min: 200, max: 3000, step: 50, value: 900, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Quality class (1 best – 5)', min: 1, max: 5, step: 1, value: 2, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Minutes to the station', min: 1, max: 30, step: 1, value: 8, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Year of sale (dummy: 2 = +4.5%, 3 = −3.0%)', min: 1, max: 3, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const D = [0, 0.045, 0.015][y.value - 1], L = 13.2 + 0.0009 * s.value - 0.11 * q.value - 0.012 * m.value + D, V = Math.exp(L) / 1e6;
      f.plot.innerHTML = table(['Characteristic', 'Coefficient', 'Value', 'Contribution to ln(price)'], [['Constant', '', '', '13.200'], ['Area', '0.0009', n0(s.value), n3(0.0009 * s.value)], ['Quality class', '−0.110', n0(q.value), n3(-0.11 * q.value)], ['Minutes', '−0.012', n0(m.value), n3(-0.012 * m.value)], ['Year', '', n0(y.value), n3(D)], ['Sum', '', '', n3(L)]], [5]);
      f.out.innerHTML = `<span>Estimated price: <b>${n2(V)} million</b></span><span>One class better: <b>${h1(Math.exp(0.11) - 1)}</b></span><span>100 m² more: <b>${h1(Math.exp(0.09) - 1)}</b></span>`;
      explain(f.calc, [
        ['Price:', T`e^{${F(L, 3)}} = ${F(V, 2)}\ \text{million}`],
        ['The characteristics are held constant; what the year dummies then show is the pure price change: that is the index. Every sale can be used, also a first one. If an important characteristic is missing (noise, contaminated soil), it distorts the rest.', null],
      ]);
    }
    upd();
  }

  function vizSel(root) {
    const f = frame(root, 'Who sells, and who waits?', '2,000 properties, true average change set by the slider. Owners with losses are less likely to sell.');
    const m = slider(f.ctr, { label: 'True average change', min: -0.25, max: 0.25, step: 0.01, value: -0.08, format: h0 }, upd);
    const s = slider(f.ctr, { label: 'Dispersion between properties', min: 0.02, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Probability of sale with a loss, relative to a gain', min: 0.05, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const Pg = 1 - normCdf(-m.value / s.value), ph = Math.exp(-0.5 * (m.value / s.value) ** 2) / Math.sqrt(2 * Math.PI), Eg = m.value * Pg + s.value * ph, El = m.value - Eg, ob = (Eg + w.value * El) / (Pg + w.value * (1 - Pg)), vol = 0.1 * (Pg + w.value * (1 - Pg));
      f.plot.innerHTML = bars([['True change', m.value, C1], ['Measured on sales', ob, C2]].map(([l, x, c]) => ({ label: l, off: x < 0 ? 36 - Math.abs(x) * 130 : 36, w: Math.abs(x) * 130, color: c, text: h1(x) })));
      f.out.innerHTML = `<span>Bias: <b>${h1(ob - m.value)}</b></span><span>Turnover: <b>${p1(vol)}</b> of the stock instead of 10%</span>`;
      explain(f.calc, [
        ['Share of properties with gains:', T`${P(Pg, 0)}`],
        ['Average of the properties sold:', T`\frac{${F(Eg, 4)} + ${F(w.value, 2)}\cdot(${F(El, 4)})}{${F(Pg, 3)} + ${F(w.value, 2)}\cdot ${F(1 - Pg, 3)}} = ${P(ob, 1)}`],
        ['In a downturn the index looks better than reality, and turnover collapses: volume is often the more honest signal. The bias changes over the cycle, so it does not cancel out in returns.', null],
      ]);
    }
    upd();
  }

  function vizNoise(root) {
    const f = frame(root, 'Noise or lag?', 'Appraiser using comparable sales of the past months. More months: more data, but older ones.');
    const e = slider(f.ctr, { label: 'Random error of a single sale', min: 0.02, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Comparable sales per month', min: 0.25, max: 6, step: 0.25, value: 1, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Market movement a month (volatility)', min: 0.002, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Months looked back', min: 1, max: 36, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const R = M => e.value / Math.sqrt(n.value * M), L = M => v.value * Math.sqrt(M / 3), S = M => Math.sqrt(R(M) ** 2 + L(M) ** 2), X = linspace(1, 36, 35), b = X.reduce((p, c) => S(c) < S(p) ? c : p), mx = Math.min(0.3, S(1) * 1.05);
      draw(f.plot, { height: 200, x: { domain: [1, 36], label: 'Months looked back', format: n0 }, y: { domain: [0, mx], label: 'Error', format: p0 }, legend: [{ label: 'random error', color: C2 }, { label: 'lag', color: C4 }, { label: 'total', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, Math.min(mx, R(x))]), color: C2, width: 2.2 }, { type: 'line', data: X.map(x => [x, Math.min(mx, L(x))]), color: C4, width: 2.2 }, { type: 'line', data: X.map(x => [x, Math.min(mx, S(x))]), color: C1, width: 3 }, { type: 'points', data: [[m.value, Math.min(mx, S(m.value))]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Total error: <b>${p1(S(m.value))}</b></span><span>Best period: <b>${n0(b)}</b> months (${p1(S(b))})</span>`;
      explain(f.calc, [
        ['Square root of n rule:', T`\frac{${P(e.value, 0)}}{\sqrt{${F(n.value * m.value, 1)}}} = ${P(R(m.value), 1)}`],
        ['Lag (average age of data):', T`${P(v.value, 1)}\cdot\sqrt{${m.value}/3} = ${P(L(m.value), 1)}`],
        ['Four times as many sales halve the random error, but one must look back four times as far. In a rarely traded segment a lag is therefore reasonable for the single value, and harmful for an index: this is how smoothing arises.', null],
      ]);
    }
    upd();
  }

  const vizMeth = root => caseLab(root, 'Which method?', '', [
    ['Index from flats which have changed hands at least twice.', 0, '', 'Pairs of sales of the same property.'],
    ['Regression with area, age, location, year.', 1, '', 'Price of characteristics.'],
    ['An expert values every building of the fund each quarter.', 2, '', 'No transactions needed.'],
    ['A second sale leads to a revision of index values for past years.', 0, '', 'New pairs change old estimates.'],
    ['The volatility shown is half of the true one.', 2, '', 'Smoothing.'],
    ['An important attribute, noise, was forgotten.', 1, '', 'Specification error.'],
  ], ['Repeat sales', 'Hedonic', 'Appraisal']);

  KT.chapter({
    id: 'caia2me/reval', level: 'C2',
    kicker: 'CAIA Level II · Methods for Alternatives · Chapter 25',
    title: 'Valuing Private Real Estate',
    lead: 'No two buildings are the same, and hardly any is sold this month. How do we still know what the market did? And why can two investors pay different prices for the same house, with both being right? The answers lie in the tax office, in regressions, and in the art of appraisal.',
    tex: T`\ln(\text{price}) = \htmlClass{c-beta}{a + \sum_k b_k X_k} + \htmlClass{c-prem}{\text{year}}`,
    legend: [['c-beta', 'what the building is'], ['c-prem', 'what the market did']],
    story: [
      ['rv-dep', '<path d="M22 56 V28 L60 8 L98 28 V56 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 44 H98 M22 34 H98" stroke="var(--hero-accent)" stroke-width="3"/>', 'Depreciation', 'A loan from the state'],
      ['rv-def', '<path d="M10 56 Q60 50 110 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 56 Q60 52 110 28" fill="none" stroke="currentColor" stroke-width="4"/>', 'Tax deferral', 'Time works for us'],
      ['rv-tra', '<path d="M14 48 H46 M40 42 L48 48 L40 54" stroke="currentColor" stroke-width="4" fill="none"/><path d="M52 34 L64 22 L76 34 V52 H52 Z" fill="var(--hero-accent)"/><path d="M82 20 H112 M106 14 L114 20 L106 26" stroke="currentColor" stroke-width="4" fill="none"/>', 'Transaction indices', 'Repeat sales, hedonic'],
      ['rv-app', '<path d="M8 40 L24 12 L40 50 L58 16 L74 52 L92 14 L112 38" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M8 34 Q36 28 60 34 T112 30" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Appraisal indices', 'Smooth and late'],
    ],
    secs: [
      ['rv-theory', 'Theory', 'Theory: value without a market price', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Depreciation</b><p>Spreading the cost of a building over years as a deductible expense.</p></div>
<div><b>Tax shield</b><p>Tax saved: depreciation × tax rate.</p></div>
<div><b>Recapture</b><p>Taxation on sale of the depreciation deducted.</p></div>
<div><b>Effective tax rate</b><p>Actual reduction of return through tax.</p></div>
<div><b>Repeat-sales method (RSM)</b><p>Index from properties sold at least twice.</p></div>
<div><b>Hedonic-pricing method (HPM)</b><p>Regression of price on characteristics.</p></div>
<div><b>Appraisal</b><p>Expert’s estimate of value.</p></div>
<div><b>Reservation price</b><p>Lowest price for the seller, highest for the buyer.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1928 the economist Frederick Waugh wanted to help vegetable growers near Boston. He went to the wholesale market, measured the green part of each bunch of asparagus, and compared it with the price: each additional inch of green was worth 38.5 cents per dozen bunches. Thus the price of a good had been split into prices of its characteristics. A decade later cars were treated in this way, then houses. For the index of repeat sales, too, there is a name: Case and Shiller made it popular in the 1980s, having become suspicious during the housing boom in Boston. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: like must be compared with like</h3>
<p>If this year villas are sold and last year small flats, the average price has risen, though no house has become more expensive. All index methods answer the question of how to eliminate the differences: by comparing a house with itself, by calculating the price of characteristics, or by asking an expert about always the same houses.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Properties sold are typical.</b> In downturns losers are kept.</p>
<p><b>2. The property has not changed.</b> Renovation looks like a price rise.</p>
<p><b>3. The tax shield can be used.</b> Only with sufficient taxable income.</p>
<p><b>4. Appraisers are independent.</b> They know the last value and what the client expects.</p>
</div>`],
      ['rv-dep', 'Depreciation', 'Depreciation', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Tax shield in year t</span>$$\text{shield}_t = Dep_t\cdot \tau_t$$</div>
<div class="fcard"><span class="flabel">Its present value</span>$$PV = \sum_{t=1}^{n}\frac{Dep_t\cdot\tau}{(1 + R_d)^t}$$</div></div>
<p>Buildings are depreciated for tax purposes, whether or not they lose value. Land is not. If the building is sold for more than its book value, depreciation is <b>recaptured</b>. The advantage: tax is paid later. The discount rate $R_d$ is somewhat above the riskless rate, as one can never be entirely sure of having enough profit to deduct from.</p>
<viz shield>
<viz prin>
<table class="t"><tr><th>Tax depreciation compared with true loss of value</th><th>After-tax return</th></tr>
<tr><td>none or slower</td><td>lower than r (1 − τ)</td></tr>
<tr><td>equal</td><td>exactly r (1 − τ)</td></tr>
<tr><td>faster (usual case)</td><td>higher than r (1 − τ)</td></tr>
<tr><td>entire price at once</td><td>equal to r: effective tax rate zero</td></tr></table>`],
      ['rv-def', 'Tax deferral', 'Tax deferral, and who should own what', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Taxed every year</span>$$r\,(1 - \tau)$$</div>
<div class="fcard"><span class="flabel">Taxed at the end</span>$$\left[1 + \left((1+r)^T - 1\right)(1-\tau)\right]^{1/T} - 1$$</div></div>
<viz def>
<p>Three advantages can be combined: depreciation, deferral of gains until sale, and <b>leverage</b>: interest is deductible, and the tax shield of the whole building accrues to a small amount of equity.</p>
<p><b>Different investors, different prices.</b> In the market prices adjust so that a tax-favoured asset brings less before tax. Therefore those with high tax rates should own what is favoured (buildings with high depreciation), and <a href="#/caia2in/pension">tax-free pension funds</a> and foundations what is highly taxed. For the latter the depreciation is worthless, but they pay for it in the price.</p>`],
      ['rv-tra', 'Transaction indices', 'Indices from transactions', T`
<viz rsm>
<div class="fcard"><span class="flabel">Hedonic regression</span>$$\ln(P) = a + b_1\,\text{size} + b_2\,\text{quality} + \dots + \sum_t c_t\,D_t$$</div>
<viz hed>
<table class="t"><tr><th></th><th>Repeat sales</th><th>Hedonic</th></tr>
<tr><td>Advantages</td><td>simple; no data on characteristics; compares like with like</td><td>uses all sales; adaptable; old index values stay unchanged</td></tr>
<tr><td>Disadvantages</td><td>small sample; revisions of the past; renovation and ageing ignored; selection bias</td><td>much data on characteristics; missing characteristics; selection bias</td></tr></table>
<viz sel>`],
      ['rv-app', 'Appraisal indices', 'Appraisals and noisy prices', T`
<table class="t"><tr><th>Approach</th><th>Idea</th><th>Suited to</th></tr>
<tr><td>Sales comparison</td><td>similar properties recently sold, adjusted</td><td>flats, standard offices</td></tr>
<tr><td>Cost</td><td>land + replacement cost − depreciation</td><td>new, unusual, public buildings</td></tr>
<tr><td>Income</td><td>discounted net operating income</td><td>rented commercial property</td></tr></table>
<p><b>Advantages</b> of appraisal indices: all buildings, every period. <b>Drawbacks:</b> subjective and backward-looking (“stale”); smoothed, so risk and correlation look too low; dependent on comparable data.</p>
<viz noise>
<p>Even a transaction price is noisy: buyers’ and sellers’ reservation prices differ, and the price within the overlapping range is decided by negotiation. It is distributed around the true value; an appraisal may additionally be <i>biased</i>.</p>
<p><b>Why do prices react with a delay?</b> Four reasons: old transactions in the index; appraisers adjusting cautiously; slowly selling types of property being overrepresented; and months between agreement and registration. Example: half the market rises by 25%, the other by 5%. If 80% of sales are from the second group, the index shows 9% instead of 15%.</p>
<p>How to recover true returns by <b>unsmoothing</b>: <a href="#/caia2rm/liquidity">Liquidity and Funding Risks</a>. On benchmarks: <a href="#/caia2rm/benchmark">Benchmarking Real Assets</a>.</p>
<viz meth>`],
      ['rv-prac', 'In practice', 'How is it done in practice? One office building, four values', T`
<ol class="steps">
<li><b>Object</b><span class="who">fund manager</span><p>Office building of 1999, 11,400 m², 88% let, net income 2.9 million.</p></li>
<li><b>Comparison</b><span class="who">appraiser</span><p>Five sales in 14 months; adjusted for age and location: 49.5 million.</p></li>
<li><b>Income</b><p>Ten years, discount rate 7.25%: 46.8 million.</p></li>
<li><b>Cost</b><p>54 million: only as an upper limit; nobody would build it like this today.</p></li>
<li><b>Hedonic check</b><span class="who">analyst</span><p>Model from 612 sales: 45.1 million ±14%.</p></li>
<li><b>Appraisal</b><p>48.0; last quarter it was 48.4. “Slightly weaker market”.</p></li>
<li><b>Two buyers</b><p>A family with a 45% tax rate bids 47.5, a foundation 45.0: depreciation is worth 2.6 million to the family.</p></li>
<li><b>Sale</b><p>46.9. Index: −3.1% in the quarter, in which the appraisal index showed −0.8%.</p></li>
</ol>`],
    ],
    viz: { shield: vizShield, prin: vizPrin, def: vizDef, rsm: vizRsm, hed: vizHed, sel: vizSel, noise: vizNoise, meth: vizMeth },
    qa: [
      ['Explain why depreciation resembles an interest-free loan.', 'Each year the investor saves tax on the depreciation deducted. On sale above book value the deducted amount is taxed (recapture). If tax rates are equal, the total tax is the same but paid later. The investor thus has money of the state without interest; the benefit is the difference of present values.', ['tax saved', 'recapture', 'time value']],
      ['State the four principles on depreciation and after-tax returns.', 'If tax depreciation is slower than the true loss of value, the after-tax return is less than r(1 − τ). If it is equal, exactly r(1 − τ): the effective equals the stated rate. If faster, it is higher. If the entire price can be deducted immediately, it equals the pre-tax return r.', ['slower', 'equal', 'faster, at once']],
      ['Compare the repeat-sales and the hedonic method.', 'Repeat sales uses only properties sold at least twice and compares each with itself: no characteristics needed, but few data, and past values are revised. Hedonic regression uses all sales and estimates prices of characteristics; it needs detailed data and suffers if important characteristics are missing. Both have selection bias.', ['pairs of sales', 'characteristics', 'common bias']],
      ['Which advantages and disadvantages do appraisal-based indices have?', 'Advantages: no shortage of data, since all properties can be valued each period. Disadvantages: subjective, backward-looking and partly stale values; smoothing leads to understated volatility and correlation; quality depends on comparable sales. The mean over long periods is hardly affected.', ['coverage', 'smoothing', 'comparables']],
      ['Describe the trade-off between random error and lag.', 'The random error falls with the square root of the number of comparable sales. In a thin market more data mean older data, so that the estimate lags behind the market. The optimal period is where the sum of both errors is smallest; it is longer in rarely traded markets, and shorter in volatile times.', ['square root of n', 'age of data', 'optimum']],
    ],
    probs: [
      ['Tax shield (4 points)', 'Depreciable base 6 million, 15 years straight line, tax rate 30%, discount rate 6%; sale at the end above cost, recapture at 30%. Net benefit?', [
        ['A year', T`$$0.4\cdot 0.3 = 0.12\ \text{million}$$`],
        ['Present value', T`$$0.12\cdot 9.712 = 1.165$$`],
        ['Recapture', T`$$6\cdot 0.3/1.06^{15} = 1.8/2.3966 = 0.751$$`],
        ['Net', T`$$0.414\ \text{million}$$`]]],
      ['Deferral (3 points)', 'r = 7%, tax rate 40%, 25 years. After-tax return with yearly and with deferred taxation?', [
        ['Yearly', '4.20%'],
        ['Final value', T`$$1.07^{25} = 5.427;\quad 1 + 4.427\cdot 0.6 = 3.656$$`],
        ['Deferred', T`$$3.656^{1/25} - 1 = 5.32\%$$`]]],
      ['Repeat sales (3 points)', 'House 1: bought at the beginning of year 1 for 300, sold at the end of year 2 for 336. House 2: bought at the beginning of year 2 for 500, sold at its end for 525. Index by year (simple returns)?', [
        ['Year 2', T`$$525/500 = 1.05$$`],
        ['Year 1', T`$$\frac{336/300}{1.05} = 1.0667:\ +6.7\%$$`]]],
      ['Hedonic model (3 points)', 'ln(price) = 11.5 + 0.0011·size − 0.08·class; size 1,200, class 3. Price? By how much more expensive is class 1?', [
        ['Log', T`$$11.5 + 1.32 - 0.24 = 12.58$$`],
        ['Price', T`$$e^{12.58} = 290{,}700$$`],
        ['Class 1', T`$$e^{0.16} - 1 = +17.4\%$$`]]],
      ['Number of comparables (2 points)', 'With 3 comparable sales the error is 9%. With 12? How far must one look back if there is one sale a month?', [
        ['Error', T`$$9\%\cdot\sqrt{3/12} = 4.5\%$$`],
        ['Period', '12 instead of 3 months: older data, more lag.']]],
    ],
    vignette: '<p><b>Case.</b> Investor Lucienne Abara (tax rate 40%) and the tax-exempt Wexford Foundation examine a building with a depreciable base of 20 million, to be written off over 20 years; discount rate 5%. After 20 years it is to be sold above cost; recapture is taxed at 40%. The pre-tax return is 10%; tax depreciation is faster than the true loss of value.</p><p>Analyst Kofi Reinholt builds an index. House X rose from 400 to 462 over two years; house Y from 250 to 262.5 in the second year. An alternative hedonic model is ln(price) = 10.8 + 0.002·size − 0.05·class. The appraisal index of the sector shows a volatility of 4%. In the present downturn hardly anyone with a loss sells.</p>',
    mcq: [
      ['Yearly tax shield for Abara:', ['0.4 million', '1.0 million', '8.0 million', '0.6 million'], 0, '20 / 20 · 40%.'],
      ['Its present value (annuity factor 12.462):', ['4.98 million', '8.00 million', '3.01 million', '12.46 million'], 0, 'Depreciation 1 million a year · 40% tax = 0.4 million; 0.4 · 12.462 = 4.98 million.'],
      ['Net benefit after recapture:', ['1.97 million', '4.98 million', '3.01 million', '0'], 0, '4.98 − 8/1.05²⁰ (3.02).'],
      ['Abara’s after-tax return is:', ['between 6% and 10%', 'exactly 6%', 'less than 6%', '10%'], 0, 'Accelerated depreciation.'],
      ['Value of the tax shield for the foundation:', ['0', '1.97 million', '4.98 million', 'more than for Abara'], 0, 'Whoever pays no tax cannot save any. The building is therefore worth more to a taxable investor.'],
      ['Index return for the second year by repeat sales:', ['5.0%', '15.5%', '7.5%', '10.0%'], 0, '262.5 / 250.'],
      ['For the first year:', ['10.0%', '5.0%', '15.5%', '7.75%'], 0, '1.155 / 1.05.'],
      ['Log price in the hedonic model for size 500 and class 2:', ['11.70', '11.80', '10.90', '12.70'], 0, '10.8 + 1.0 − 0.1.'],
      ['Compared with repeat sales, the hedonic method needs:', ['data on characteristics', 'at least two sales per house', 'no regression', 'appraisals'], 0, 'It explains the price by size, location and so on, so these must be known. In return each house needs to be sold only once.'],
      ['The true volatility of the sector is probably:', ['higher than 4%', '4%', 'lower than 4%', '0%'], 0, 'Appraisals are smoothed. After removing autocorrelation, the volatility is often two or three times as high.'],
      ['In the present downturn a transaction index probably shows:', ['too small a fall', 'too large a fall', 'exactly the right figure', 'nothing about prices'], 0, 'Only owners without losses sell, so the worst cases are missing. The index sees only the better part of the market.'],
      ['To halve the random error of a value estimate one needs:', ['four times as many sales', 'twice as many', 'eight times as many', 'half as many'], 0, 'The error falls with the root of the number: √4 = 2.'],
    ],
    sum: {
      formulas: [['tax shield', T`$Dep_t\cdot\tau$`, ''], ['deferred taxation', T`$[1+((1+r)^T-1)(1-\tau)]^{1/T}-1$`, ''], ['hedonic price', T`$e^{a+\sum b_kX_k}$`, ''], ['random error', T`$\sigma/\sqrt n$`, '']],
      mistakes: [['Depreciation = tax gift.', 'Mostly a deferral.'], ['Rising average price = rising prices.', 'Composition may have changed.'], ['Low volatility of property.', 'Smoothed appraisals.'], ['Same price for everybody.', 'Tax position matters.']],
      terms: [['straight-line depreciation', 'equal amount each year'], ['expensing', 'deducting the whole price at once'], ['stepped-up basis', 'tax value raised to market value on inheritance'], ['stale appraisal', 'outdated valuation'], ['net operating income', 'rent less operating costs'], ['specification error', 'model lacks an important variable']],
      goals: [['Depreciation', '<a href="#rv-dep">Part 1</a>, T1–T2, P1'], ['Tax deferral', '<a href="#rv-def">Part 2</a>, P2'], ['Transaction indices', '<a href="#rv-tra">Part 3</a>, T3, P3–P4'], ['Appraisal indices', '<a href="#rv-app">Part 4</a>, T4–T5, P5']],
      note: 'Contains also the material of the 3rd edition on smoothed real estate indices. Basics of property: <a href="#/caia1ra/property">Real Estate Equity</a>. Previous: <a href="#/caia2me/relative">Relative Value Methods</a>. Next subject: <a href="#/caia2ac/replication">Hedge Fund Replication</a>.',
    },
    defs: { Dep: ['Depreciation in year t', ''], tau: ['Tax rate', ''], Rd: ['Discount rate of the tax shield', ''], n: ['Number of years or observations', ''], r: ['Return before tax', ''], T: ['Holding period in years', ''], P: ['Price', ''], a: ['Constant', ''], b1: ['Coefficient of size', ''], b2: ['Coefficient of quality', ''], c: ['Effect of year t: index', ''], D: ['Dummy: 1 if sold in year t', ''], bk: ['Coefficient of characteristic k', ''], Xk: ['Characteristic k', ''], s: ['Random error of a single sale', ''], r1: ['Index return in year 1', ''], r2: ['Index return in year 2', ''] },
    symbols: [['Dep_t', 'Dep'], [T`\tau_t`, 'tau'], [T`\tau`, 'tau'], ['R_d', 'Rd'], ['n', 'n'], ['r', 'r'], ['T', 'T'], ['P', 'P'], ['a', 'a'], ['b_1', 'b1'], ['b_2', 'b2'], ['c_t', 'c'], ['D_t', 'D'], ['b_k', 'bk'], ['X_k', 'Xk'], [T`\sigma`, 's'], ['r_1', 'r1'], ['r_2', 'r2']],
    terms: [['book value', 'Purchase price less depreciation.'], ['net operating income', 'Rent less operating costs.'], ['selection bias', 'Distortion because the sample is not typical.'], ['leverage', 'Use of borrowed money.'], ['comparable sales', 'Recent sales of similar properties.'], ['replacement cost', 'Cost of building an equivalent property today.'], ['smoothed', 'With fluctuations reduced by delayed or averaged values.']],
  });
})();
