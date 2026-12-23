/* CAIA Level I · Introduction and Tools · Foundations of Financial Economics
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s2 = sp(n2), yr = v => n1(v) + ' years';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  const vizForm = root => caseLab(root, 'Which form of efficiency does it contradict?', 'If the described profit is lasting and exceeds the reward for risk.', [
    ['A fund earns extra returns only by buying shares which have risen for twelve months.', 0, '', 'It uses only past prices, so already the weak form fails (and with it the stronger ones).'],
    ['An analyst earns extra returns from published annual reports, months after publication.', 1, '', 'Public information beyond past prices: the semistrong form.'],
    ['A director earns on their company’s shares before the results are announced.', 2, '', 'Private information: only the strong form is contradicted. Besides, it is illegal.'],
    ['A fund earned 22% in one year with high leverage.', 3, '', 'High risk may bring high return; and one year is not lasting.'],
    ['The day after a bond has been downgraded publicly, its price keeps falling predictably for weeks.', 1, '', 'Slow reaction to public news.'],
    ['Prices change unpredictably from day to day.', 3, '', 'Unpredictability is consistent with efficiency (though it does not prove it).'],
  ], ['Weak', 'Semistrong', 'Only the strong', 'None of them']);

  function vizIneff(root) {
    const f = frame(root, 'Efficiently inefficient markets', 'The more investors analyse, the less mispricing is left for one of them. Analysis costs money.');
    const g = slider(f.ctr, { label: 'Gain of the first analyst', min: 0.01, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Cost of analysis', min: 0.0025, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Competition', min: 1, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const q = x => g.value * Math.exp(-k.value * x), e = Math.min(1, Math.max(0, Math.log(g.value / c.value) / k.value)), X = linspace(0, 1, 60);
      draw(f.plot, { height: 210, x: { domain: [0, 1], label: 'Share of capital that analyses', format: p0 }, y: { domain: [0, Math.max(g.value, c.value) * 1.08], label: 'Yearly gain from mispricing', format: p1 }, legend: [{ label: 'gain before cost', color: C1 }, { label: 'cost of analysis', color: C2 }], series: [{ type: 'hline', value: c.value, color: C2 }, { type: 'line', data: X.map(x => [x, q(x)]), color: C1, width: 3 }, { type: 'points', data: [[e, q(e)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>In equilibrium <b>${p0(e)}</b> of capital is active</span><span>Remaining mispricing: <b>${p1(q(e))}</b></span>`;
      explain(f.calc, [
        ['Gain when a share x of capital analyses:', T`${F(g.value, 3)}\cdot e^{-${F(k.value, 1)}x}`],
        ['In equilibrium it just covers the cost:', T`x = \frac{\ln(${F(g.value, 3)}/${F(c.value, 4)})}{${F(k.value, 1)}} = ${F(Math.log(g.value / c.value) / k.value, 2)}`],
        ['If nobody analysed, it would be worth it; if everybody did, it would not. A market cannot be perfectly efficient, because then nobody would pay for making it so. Where analysis is expensive (private equity), more mispricing remains.', null],
      ]);
    }
    upd();
  }

  function vizFisher(root) {
    const f = frame(root, 'What must be paid to preserve purchasing power, with tax?', 'All rates continuously compounded.');
    const i = slider(f.ctr, { label: 'Real rate after tax', min: -0.01, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Expected inflation', min: -0.01, max: 0.12, step: 0.0025, value: 0.035, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate on nominal interest', min: 0, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const r0 = i.value + p.value, r = r0 / (1 - t.value), tax = r * t.value;
      f.plot.innerHTML = bars([['Real rate', i.value, C1], ['Inflation', p.value, C2], ['Tax', tax, C5], ['Nominal rate', r, C4]].map(([a, v, c]) => ({ label: a, ...mid(v, 250), color: c, text: h2(v) })));
      f.out.innerHTML = `<span>Without tax: <b>${p2(r0)}</b></span><span>With tax: <b>${p2(r)}</b></span>`;
      explain(f.calc, [
        ['Fisher:', T`r = i + \pi = ${P(i.value, 2)} + ${P(p.value, 2)} = ${P(r0, 2)}`],
        ['With tax:', T`r = \frac{i + \pi}{1 - T} = \frac{${P(r0, 2)}}{${F(1 - t.value, 2)}} = ${P(r, 2)}`],
        ['Tax is also paid on that part of interest which merely replaces the loss from inflation. So one percentage point more inflation requires more than one point of extra interest.', null],
      ]);
    }
    upd();
  }

  function vizBoot(root) {
    const f = frame(root, 'Spot rate from a coupon bond: bootstrapping', 'Six-month zero-coupon bond and a twelve-month bond with semiannual coupons; both have a face value of 100.');
    const a = slider(f.ctr, { label: 'Price of the 6-month bond', min: 94, max: 99.5, step: 0.1, value: 98.2, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Price of the 12-month bond', min: 97, max: 104, step: 0.1, value: 100.6, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Yearly coupon', min: 0, max: 8, step: 0.5, value: 5, format: n1 }, upd);
    function upd() {
      const B1 = a.value / 100, h = c.value / 2, B2 = (b.value - h * B1) / (100 + h), r1 = -Math.log(B1) / 0.5, r2 = -Math.log(B2), s2a = 1 / B2 - 1, s2s = 2 * (B2 ** -0.5 - 1), fw = 2 * r2 - r1;
      f.plot.innerHTML = table(['Period', 'Discount factor', 'Annual', 'Semiannual', 'Continuous'], [['6 months', n3(B1).slice(0, 6), h2(B1 ** -2 - 1), h2(2 * (1 / B1 - 1)), h2(r1)], ['12 months', n3(B2), h2(s2a), h2(s2s), h2(r2)]]);
      f.out.innerHTML = `<span>Implied forward rate, months 6–12: <b>${h2(fw / 1)}</b> (continuous)</span>${fw < 0 ? '<span>These two prices would imply a <b>negative</b> forward rate</span>' : ''}`;
      explain(f.calc, [
        ['Value of the first coupon:', T`${F(h, 2)}\cdot ${F(B1, 3)} = ${F(h * B1, 2)}`],
        ['The rest of the price belongs to the last payment:', T`B(1) = \frac{${F(b.value, 1)} - ${F(h * B1, 2)}}{${F(100 + h, 2)}} = ${F(B2, 4)}`],
        ['One-year spot rate, continuous:', T`-\ln ${F(B2, 4)} = ${P(r2, 2)}`],
        ['Forward rate:', T`\frac{r_T T - r_t t}{T - t} = \frac{${P(r2, 2)}\cdot 1 - ${P(r1, 2)}\cdot 0.5}{0.5} = ${P(fw, 2)}`],
      ]);
    }
    upd();
  }

  function vizCurve(root) {
    const f = frame(root, 'Spot and forward curve: three theories, one picture', 'Continuous spot rates. The dashed line: the expected future short rate if there is a liquidity premium.');
    const s = slider(f.ctr, { label: 'Short rate', min: 0, max: 0.08, step: 0.0025, value: 0.025, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Long rate', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Premium in forward rates, per year of maturity', min: 0, max: 0.003, step: 0.0005, value: 0.001, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Maturity', min: 1, max: 15, step: 1, value: 5, format: v => n0(v) + ' years' }, upd);
    function upd() {
      const r = x => l.value + (s.value - l.value) * (x < 1e-6 ? 1 : (1 - Math.exp(-x / 4)) / (x / 4)), g = x => l.value + (s.value - l.value) * Math.exp(-x / 4), X = linspace(0, 15, 75), fw = r(t.value + 1) * (t.value + 1) - r(t.value) * t.value;
      const Y = X.map(x => [x, g(x) - q.value * x]);
      draw(f.plot, { height: 220, x: { domain: [0, 15], label: 'Years', format: n0 }, y: { domain: [Math.min(0, ...Y.map(v => v[1])) - 0.003, Math.max(s.value, l.value) + 0.01], label: 'Rate', format: p1 }, legend: [{ label: 'spot', color: C1 }, { label: 'forward', color: C4 }, { label: 'expected short rate', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, r(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C4, width: 3 }, { type: 'line', data: Y, color: C2, dash: true, width: 2 }, { type: 'vline', value: t.value, color: MUTED }] });
      f.out.innerHTML = `<span>${n0(t.value)}-year spot: <b>${p2(r(t.value))}</b></span><span>Forward for year ${n0(t.value + 1)}: <b>${p2(fw)}</b></span><span>${l.value > s.value ? 'Rising curve: forward above spot' : l.value < s.value ? 'Falling curve: forward below spot' : 'Flat curve: the two agree'}</span>`;
      explain(f.calc, [
        ['Forward rate for one year:', T`F(${t.value}, ${t.value + 1}) = ${t.value + 1}\cdot ${P(r(t.value + 1), 3)} - ${t.value}\cdot ${P(r(t.value), 3)} = ${P(fw, 2)}`],
        ['Pure expectations: forward = expected future rate (premium 0).', null],
        ['Liquidity preference: forward is higher than the expected rate, increasingly with maturity. A rising curve therefore does not necessarily predict rising rates.', null],
        ['Market segmentation: the premium may be of any sign at each maturity, depending on who borrows and who lends there.', null],
      ]);
    }
    upd();
  }

  function vizBin(root) {
    const f = frame(root, 'Pricing without knowing the probability', 'A share costs 50 and will be worth one of two values in a year. We value a call option with a strike price of 50.');
    const u = slider(f.ctr, { label: 'Higher value', min: 55, max: 90, step: 1, value: 65, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Lower value', min: 20, max: 48, step: 1, value: 40, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'True probability of the rise', min: 0.05, max: 0.95, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const cu = u.value - 50, D = cu / (u.value - d.value), q = (50 * (1 + r.value) - d.value) / (u.value - d.value), c = q * cu / (1 + r.value), B = D * d.value / (1 + r.value), Es = p.value * u.value + (1 - p.value) * d.value;
      f.plot.innerHTML = table(['', 'Rise', 'Fall'], [['Share', n0(u.value), n0(d.value)], ['Call option', n0(cu), '0'], [`${n2(D)} shares − loan`, n2(D * u.value - B * (1 + r.value)), n2(Math.abs(D * d.value - B * (1 + r.value)))]]);
      f.out.innerHTML = `<span>Price of the option: <b>${n2(c)}</b></span><span>Expected return of the share: ${h1(Es / 50 - 1)}, of the option: <b>${h1(p.value * cu / c - 1)}</b></span>`;
      explain(f.calc, [
        ['Shares needed for replication:', T`\frac{${cu} - 0}{${u.value} - ${d.value}} = ${F(D, 3)}`],
        ['Loan:', T`\frac{${F(D, 3)}\cdot ${d.value}}{${F(1 + r.value, 3)}} = ${F(B, 2)}`],
        ['Price = cost of the replicating portfolio:', T`${F(D, 3)}\cdot 50 - ${F(B, 2)} = ${F(c, 2)}`],
        ['The same with the risk-neutral probability:', T`q = \frac{50\cdot ${F(1 + r.value, 3)} - ${d.value}}{${u.value} - ${d.value}} = ${F(q, 3)},\quad \frac{${F(q, 3)}\cdot ${cu}}{${F(1 + r.value, 3)}} = ${F(c, 2)}`],
        ['Move the true probability: the price does not change. It is already contained in the price of the share.', null],
      ]);
    }
    upd();
  }

  function vizDur(root) {
    const f = frame(root, 'Protecting a future payment: immunisation', 'Two zero-coupon bonds, of 3 and 12 years; yield 4% (continuous). Rates jump at once, then stay there. Value at the horizon.');
    const w = slider(f.ctr, { label: 'Weight of the 3-year bond', min: 0, max: 1, step: 0.05, value: 0.55, format: p0 }, upd);
    const H = slider(f.ctr, { label: 'Horizon', min: 3, max: 12, step: 0.5, value: 7.5, format: yr }, upd);
    const s = slider(f.ctr, { label: 'Shift of rates', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: h2 }, upd);
    function upd() {
      const D = w.value * 3 + (1 - w.value) * 12, g = x => 100 * (w.value * Math.exp(-3 * x) + (1 - w.value) * Math.exp(-12 * x)) * Math.exp((0.04 + x) * H.value), g0 = g(0), X = linspace(-0.03, 0.03, 60), Y = X.map(x => [x, g(x) / g0 - 1]), ys = Y.map(q => q[1]);
      draw(f.plot, { height: 200, x: { domain: [-0.03, 0.03], label: 'Shift of rates', format: p0 }, y: { domain: [Math.min(-0.02, ...ys) * 1.05, Math.max(0.05, ...ys) * 1.05], label: 'Value at the horizon, change', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[s.value, g(s.value) / g0 - 1]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Duration: <b>${n2(D)}</b>, horizon <b>${n1(H.value)}</b></span><span>${Math.abs(D - H.value) < 0.05 ? '<b>Immunised</b>: small shifts do no harm' : D > H.value ? 'Too long: a <b>rise</b> of rates hurts' : 'Too short: a <b>fall</b> of rates hurts'}</span><span>Now: ${h1(g(s.value) / g0 - 1)}</span>`;
      explain(f.calc, [
        ['Duration of the portfolio:', T`${F(w.value, 2)}\cdot 3 + ${F(1 - w.value, 2)}\cdot 12 = ${F(D, 2)}`],
        ['Weight needed for this horizon:', T`w = \frac{12 - ${F(H.value, 1)}}{12 - 3} = ${P((12 - H.value) / 9, 0)}`],
        ['Two effects: the price falls, reinvestment improves. They cancel out if duration = horizon.', null],
        ['The curve bends upwards: this is convexity, helpful in a parallel shift. If the curve twists, it may cause a loss.', null],
      ]);
    }
    upd();
  }

  function vizLs(root) {
    const f = frame(root, 'A long-short hedge drifts apart', 'Long 100 with duration 5, short a zero-coupon bond so that together they are zero today. No trading after that.');
    const d = slider(f.ctr, { label: 'Maturity of the short bond', min: 2.5, max: 20, step: 0.5, value: 10, format: yr }, upd);
    const t = slider(f.ctr, { label: 'Time elapsed', min: 0, max: 2.5, step: 0.25, value: 1, format: v => n2(v) + ' years' }, upd);
    function upd() {
      const V = 500 / d.value, net = x => 100 * (5 - x) - V * (d.value - x), X = linspace(0, 2.5, 30), Y = X.map(x => [x, net(x)]), m = Math.max(40, ...Y.map(q => Math.abs(q[1]))) * 1.1;
      draw(f.plot, { height: 190, x: { domain: [0, 2.5], label: 'Years', format: n1 }, y: { domain: [-m, m], label: 'Value · duration, net', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[t.value, net(t.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Short position: <b>${n0(V)}</b></span><span>Net exposure now: <b>${sp(n0)(net(t.value))}</b></span><span>Effect of a 1% rise in rates: <b>${sp(n2)(-net(t.value) / 100)}</b></span>`;
      explain(f.calc, [
        ['Size of the short position today:', T`V\cdot ${F(d.value, 1)} = 100\cdot 5 \;\Rightarrow\; V = ${F(V, 1)}`],
        [`After ${n2(t.value)} years every duration is shorter by the same amount:`, T`100\cdot ${F(5 - t.value, 2)} - ${F(V, 1)}\cdot ${F(d.value - t.value, 2)} = ${F(net(t.value), 1)}`],
        ['It stays hedged only if the two sides are of equal value: here with a five-year short bond. Otherwise the hedge must be adjusted regularly.', null],
      ]);
    }
    upd();
  }

  function vizCapm(root) {
    const f = frame(root, 'Expected return and what really happened', 'Riskless rate 2%, expected market return 8%.');
    const b = slider(f.ctr, { label: 'Beta', min: -0.5, max: 2, step: 0.05, value: 0.7, format: s2 }, upd);
    const m = slider(f.ctr, { label: 'Realised market return', min: -0.4, max: 0.4, step: 0.01, value: -0.12, format: h0 }, upd);
    const r = slider(f.ctr, { label: 'Realised return of the fund', min: -0.4, max: 0.4, step: 0.01, value: -0.05, format: h0 }, upd);
    function upd() {
      const E = 0.02 + b.value * 0.06, x = 0.02 + b.value * (m.value - 0.02), e = r.value - x, u = b.value * (m.value - 0.08);
      f.plot.innerHTML = bars([['Expected return', E, C4], ['Market surprise', u, C1], ['Idiosyncratic', e, C3], ['Realised return', r.value, C5]].map(([a, v, c]) => ({ label: a, ...mid(v, 120), color: c, text: h1(v) })));
      f.out.innerHTML = `<span>By the ex post model: <b>${h1(x)}</b></span><span>Idiosyncratic part: <b>${h1(e)}</b></span>`;
      explain(f.calc, [
        ['Ex ante:', T`E(R) = 2\% + ${F(b.value, 2)}\cdot(8\% - 2\%) = ${P(E, 1)}`],
        ['Ex post, with the realised market return:', T`2\% + ${F(b.value, 2)}\cdot(${P(m.value, 0)} - 2\%) = ${P(x, 1)}`],
        ['What is left:', T`\varepsilon = ${P(r.value, 0)} - (${P(x, 1)}) = ${P(e, 1)}`],
        ['Its expected value is zero. Was it skill or luck? One period does not tell; see the chapters on alpha.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1in/econ', level: 'C1',
    kicker: 'CAIA Level I · Introduction and Tools',
    title: 'Foundations of Financial Economics',
    lead: 'How right are prices, what is the price of time, and what follows from the fact that there is no free lunch? Four tools which every later chapter uses: market efficiency, the term structure, arbitrage-free pricing with duration, and the single-factor model.',
    tex: T`E(R_i) = R_f + \htmlClass{c-beta}{\beta_i}\htmlClass{c-prem}{[E(R_m) - R_f]}`,
    legend: [['c-beta', 'quantity of risk'], ['c-prem', 'its price']],
    story: [
      ['fe-eff', '<path d="M8 40 L26 26 L40 36 L56 18 L74 32 L92 14 L112 22" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 34 H112" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="8 6"/>', 'Market efficiency', 'How much is in the price already?'],
      ['fe-rate', '<path d="M8 54 C30 26 60 16 112 12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 54 C26 14 60 8 112 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Price of time', 'Fisher, spot, forward'],
      ['fe-arb', '<path d="M12 32 L60 12 L60 52 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 12 L108 6 M60 12 L108 28 M60 52 L108 38 M60 52 L108 58" stroke="var(--hero-accent)" stroke-width="4"/>', 'No free lunch', 'Binomial model, duration'],
      ['fe-capm', '<path d="M12 56 V8 M12 56 H112" stroke="currentColor" stroke-width="4"/><path d="M12 46 L108 12" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="62" cy="18" r="6" fill="currentColor"/>', 'Asset pricing', 'Ex ante and ex post'],
    ],
    secs: [
      ['fe-theory', 'Theory', 'Theory: three questions about every price', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Informational efficiency</b><p>Price reflects available information.</p></div>
<div><b>Spot rate</b><p>Interest from today to one future date.</p></div>
<div><b>Forward rate</b><p>Interest between two future dates, fixed today.</p></div>
<div><b>Arbitrage</b><p>Riskless profit from a mispricing.</p></div>
<div><b>Risk-neutral valuation</b><p>Valuing as if nobody asked for a risk premium.</p></div>
<div><b>Duration</b><p>Sensitivity of price to interest rates, in years.</p></div>
<div><b>Immunisation</b><p>Protection of a value against interest rate moves.</p></div>
<div><b>Systematic risk</b><p>Common risk that does not disappear by diversification.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The three forms of efficiency were made known by <b>Eugene Fama</b>’s 1970 survey. In 1980 <b>Sanford Grossman</b> and <b>Joseph Stiglitz</b> pointed out the paradox: if prices contained everything, nobody would pay for information, and so prices could not contain it. The term “efficiently inefficient” was popularised by <b>Lasse Heje Pedersen</b>’s 2015 book. Fama and <b>Robert Shiller</b>, the critic of efficiency, received the Nobel Memorial Prize in the same year, 2013. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Every price answers three questions: <b>how much is time worth</b> (rates), <b>how much is risk worth</b> (asset pricing), and <b>what follows from other prices</b> (no arbitrage). The last one is the strongest, since it requires no assumption about people’s taste for risk.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Trading is cheap and short selling possible.</b> Without this, mispricing may persist. With private assets it does.</p>
<p><b>2. The term structure shifts in parallel, a little, at once.</b> Duration is exact only then.</p>
<p><b>3. Only market risk is rewarded.</b> If it were true, there would be no need for a separate category of alternatives.</p>
<p><b>4. Models are only used to compare.</b> Perfect efficiency is like a plumb line: no wall is perfectly vertical, but without it we would not know how crooked it is.</p>
</div>`],
      ['fe-eff', 'Efficiency', 'Informational efficiency', T`
<table class="t"><tr><th>Form</th><th>What does price contain?</th><th>What cannot earn extra return?</th></tr>
<tr><td>Weak</td><td>past prices and volumes</td><td>technical analysis</td></tr>
<tr><td>Semistrong</td><td>+ every public item of information</td><td>fundamental analysis</td></tr>
<tr><td>Strong</td><td>+ private information</td><td>even insider trading</td></tr></table>
<viz form>
<p>“Efficient” does not mean that prices never fluctuate, nor that nobody earns much. It means that <b>without additional risk</b> one cannot expect additional return from known information. The random walk is a frequent companion, but neither a necessary nor a sufficient condition.</p>
<viz ineff>
<h3>Six factors</h3>
<table class="t"><tr><th>Factor</th><th>Through what?</th><th>Private equity?</th></tr>
<tr><td>1. Value of the asset</td><td rowspan="4">competition, liquidity</td><td>large, but few can buy</td></tr>
<tr><td>2. Frequency of trading</td><td>very low</td></tr><tr><td>3. Low trading frictions</td><td>high cost</td></tr><tr><td>4. Few legal restrictions</td><td>no short selling</td></tr>
<tr><td>5. Access to information</td><td rowspan="2">better analysis</td><td>not public</td></tr><tr><td>6. Certainty of valuation</td><td>low</td></tr></table>
<p>In alternatives the fifth and sixth are the weakest points. That is why there is room for skill, and also why it is easy to pay too much.</p>`],
      ['fe-rate', 'Rates', 'The price of time: rates and term structure', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Zero-coupon bond</span>$$\small B(t) = e^{-r_t t}$$</div><div class="fcard"><span class="flabel">Compounded m times</span>$$\small B(t) = \left(1 + \frac{r}{m}\right)^{-mt}$$</div><div class="fcard"><span class="flabel">Fisher, with tax</span>$$r = \frac{i + \pi}{1 - T}$$</div></div>
<viz fisher>
<h3>Spot rates from coupon bonds</h3>
<p>The yield to maturity of a coupon bond is a mixture of several spot rates, so it is not “the” rate of its maturity. <b>Bootstrapping</b> proceeds step by step: from the known short rate we value the first coupons, and the rest of the price gives the next discount factor.</p>
<viz boot>
<h3>Forward rates and three theories</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Implied forward rate (continuous)</span>$$F(t, T) = \frac{r_T T - r_t t}{T - t}$$</div></div>
<viz curve>
<table class="t"><tr><th>Theory</th><th>What does it claim?</th><th>What follows for the investor?</th></tr>
<tr><td>Pure expectations</td><td>expected return is the same at every maturity</td><td>choose according to need</td></tr>
<tr><td>Liquidity preference</td><td>longer = riskier = higher expected return</td><td>lend long if you can bear it, borrow short</td></tr>
<tr><td>Market segmentation (preferred habitat)</td><td>premium depends on the borrowers and lenders of that range</td><td>look for the maturity with the highest premium</td></tr></table>
<p>More detail: <a href="#/cfa1fi/curves">The Term Structure of Interest Rates</a>.</p>`],
      ['fe-arb', 'Arbitrage, duration', 'Arbitrage-free models and duration', T`
<deal replicate>
<p>An <b>arbitrage-free model</b> values an asset from the prices of others. <b>Relative pricing</b>: it does not ask whether the share is worth 50, only what follows from it.</p>
<viz bin>
<p>In a <b>binomial tree</b> many such steps follow one another, which makes it possible to handle dividends, calls and early exercise. If the tree has n steps and moves recombine, it has n + 1 final nodes.</p>
<h3>Duration: single-factor model of bonds</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Definition</span>$$D = -\frac{1}{P_0}\frac{\partial P_0}{\partial y}$$</div><div class="fcard"><span class="flabel">Fixed coupons</span>$$\small D = \sum_t t\cdot\frac{C(t)e^{-yt}}{P_0}$$</div><div class="fcard"><span class="flabel">Compounded m times</span>$$D_{mod} = \frac{D}{1 + y/m}$$</div></div>
<p>Three interpretations: elasticity, average time of cash flows, and the maturity of the zero-coupon bond with the same risk. For a <b>floating-rate</b> bond only the first and the third are usable: it may run for ten years, its duration still hardly exceeds the time until the next reset.</p>
<viz dur>
<viz ls>`],
      ['fe-capm', 'Asset pricing', 'Single-factor asset pricing', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Ex ante</span>$$\small E(R_i) = R_f + \beta_i[E(R_m) - R_f]$$</div><div class="fcard"><span class="flabel">Ex post</span>$$\small R_{it} - R_f = \beta_i(R_{mt} - R_f) + \varepsilon_{it}$$</div><div class="fcard"><span class="flabel">Decomposition of risk</span>$$\sigma_i^2 = \beta_i^2\sigma_m^2 + \sigma_\varepsilon^2$$</div></div>
<viz capm>
<table class="t"><tr><th></th><th>Ex ante</th><th>Ex post</th></tr>
<tr><td>What does it describe?</td><td>expected returns</td><td>realised returns</td></tr>
<tr><td>Idiosyncratic part</td><td>none, since its expected value is zero</td><td>appears, unrelated to the market</td></tr>
<tr><td>What is it good for?</td><td>required return</td><td>performance, risk</td></tr></table>
<p><b>What does CAPM say about alternatives?</b> That every risky asset, including alternatives, should be held in proportion to its market value, and only beta is rewarded. The justification of this whole field is therefore that its assumptions do not hold: not everything is traded, short selling is limited, there are costs and taxes, and horizons differ. This leads to <b>multifactor</b> models: <a href="#/caia2mod/multifactor">Multi-Factor Models</a>. Basics: <a href="#/cfa1pm/risk2">Portfolio Risk and Return: Part II</a>.</p>`],
      ['fe-prac', 'In practice', 'How is it done in practice? Protecting a promised payment', T`
<ol class="steps">
<li><b>Task</b><span class="who">foundation</span><p>In 6 years 20 million is needed for a building. The money is already there: 16 million.</p></li>
<li><b>Curve</b><span class="who">analyst</span><p>Bootstrapping from government bonds: 6-year spot rate 3.9% (continuous).</p></li>
<li><b>Is it enough?</b><p>20 · exp(−0.039 · 6) = 15.8 million: yes, barely.</p></li>
<li><b>Simplest solution</b><p>A 6-year zero-coupon bond. Not available in this size.</p></li>
<li><b>Two bonds</b><p>Duration 3 and 8: weights 40% and 60%, duration 6.0.</p></li>
<li><b>Stress test</b><span class="who">risk</span><p>Parallel ±1%: result between 0% and +0.4%. With a twist of the curve: −0.8%.</p></li>
<li><b>Maintenance</b><p>Rebalancing every half year and after each coupon.</p></li>
<li><b>Temptation</b><p>“Private credit would pay 9%.” It does, but it does not fall due on that day.</p></li>
</ol>`],
    ],
    deals: {
      replicate: { w: 740, h: 230, aria: 'Replication and arbitrage', nodes: { A: { x: 110, y: 110, label: 'Option', sub: 'price: ?', kind: 'mkt', w: 130 }, B: { x: 375, y: 110, label: 'Same payoff', sub: 'in every state', kind: 'me', w: 140 }, C: { x: 635, y: 110, label: 'Shares − loan', sub: 'price known', kind: 'bank', w: 150 } }, edges: [{ from: 'A', to: 'B', label: 'pays', color: 'c1' }, { from: 'C', to: 'B', label: 'pays', color: 'c1' }], caption: 'Two things which pay the same in every state must cost the same. Otherwise we would sell the more expensive one and buy the cheaper.' },
    },
    viz: { form: vizForm, ineff: vizIneff, fisher: vizFisher, boot: vizBoot, curve: vizCurve, bin: vizBin, dur: vizDur, ls: vizLs, capm: vizCapm },
    qa: [
      ['What do the three forms of informational efficiency mean, and what does each say about trading strategies?', 'Weak: prices contain past prices and volumes, so technical analysis brings no extra return. Semistrong: every public item of information, so fundamental analysis does not either. Strong: private information as well. The sets are cumulative. The statement is always about risk-adjusted, consistent extra return.', ['past prices', 'public', 'private, cumulative']],
      ['Why can a market not be perfectly efficient?', 'Because analysis costs money. If price already contained everything, it would not be worth paying for information, and without analysts price could not contain it. In equilibrium just as much mispricing remains as covers the costs of the best analysts: the market is efficiently inefficient. Where information is more expensive, more remains.', ['cost of information', 'paradox', 'equilibrium inefficiency']],
      ['How do the three theories of the term structure differ in their interpretation of a rising curve?', 'By pure expectations the market expects rising short rates. By liquidity preference the curve may rise even with unchanged expectations, because longer bonds have to pay a premium. By market segmentation, supply and demand at each maturity decide, so the shape says little about expectations.', ['expected rise', 'premium for length', 'supply and demand']],
      ['Why does the true probability of a rise not matter in the binomial option model?', 'The option can be replicated by shares and a loan, so its price equals the cost of the replicating portfolio. The probability has already influenced the share price; given that, it is not needed again. We may value as if everybody were risk neutral: this is a computing method, not an assumption about people.', ['replication', 'contained in the share price', 'computing method']],
      ['What is the difference between the ex ante and the ex post form of the CAPM?', 'The ex ante form gives the expected return from beta and the expected premium, without an idiosyncratic term. The ex post form decomposes the realised return into the riskless rate, the effect of the realised market return and an idiosyncratic part, whose expected value is zero and which is not correlated with the market.', ['expected', 'realised', 'idiosyncratic with zero expectation']],
    ],
    probs: [
      ['Price of time', 'A zero-coupon bond with a face value of 1000 and 4 years to maturity costs 850. Its rate with annual and with continuous compounding?', [
        ['Annual', T`$$\left(\frac{1000}{850}\right)^{1/4} - 1 = 4.15\%$$`],
        ['Continuous', T`$$-\frac{\ln 0.85}{4} = 4.06\%$$`],
        ['Check', T`$$\ln 1.0415 = 4.06\%$$`]]],
      ['Bootstrapping', 'A 6-month zero-coupon bond costs 98.5; a 12-month bond with a yearly coupon of 4 (semiannual payments) costs 100.2. Face value 100. One-year spot rate, continuous?', [
        ['First coupon', T`$$2\cdot 0.985 = 1.97$$`],
        ['Discount factor', T`$$\frac{100.2 - 1.97}{102} = 0.9630$$`],
        ['Spot rate', T`$$-\ln 0.9630 = 3.77\%$$`]]],
      ['Forward rate', 'Continuous spot rates: 2 years 3.0%, 7 years 4.2%. Forward rate from year 2 to year 7?', [
        ['Formula', T`$$\frac{7\cdot 4.2\% - 2\cdot 3.0\%}{5}$$`],
        ['Result', T`$$\frac{29.4\% - 6.0\%}{5} = 4.68\%$$`],
        ['Meaning', 'Higher than both spot rates, because the curve is rising.']]],
      ['Hedging with duration', 'A bond portfolio of 80 million has a duration of 6.5. How large a short position in a 4-year zero-coupon bond reduces the total to a duration of 5 (measured on the 80 million)?', [
        ['Target', T`$$80\cdot 6.5 - V\cdot 4 = 80\cdot 5$$`],
        ['Size', T`$$V = \frac{120}{4} = 30\ \text{million}$$`],
        ['Remark', 'The proceeds are held in cash, with a duration of zero.']]],
      ['CAPM ex post', 'Riskless rate 3%, realised market return 15%, beta 0.8, realised return 11%. Idiosyncratic return? If market volatility is 20% and the total volatility of the asset 25%, what is the idiosyncratic volatility?', [
        ['Model', T`$$3\% + 0.8\cdot(15\% - 3\%) = 12.6\%$$`],
        ['Idiosyncratic', T`$$11\% - 12.6\% = -1.6\%$$`],
        ['Volatility', T`$$\sqrt{0.25^2 - 0.8^2\cdot 0.20^2} = 19.2\%$$`]]],
    ],
    mcq: [
      ['In a semistrong efficient market which one may still bring extra return?', ['private information', 'annual reports', 'past prices', 'press releases'], 0, 'Everything public is already in the price, past prices included. Only what nobody else knows could still help.'],
      ['Which statement about market efficiency is correct?', ['higher expected return requires higher risk', 'nobody can earn a high return', 'prices do not change', 'all investors hold the same view'], 0, 'High returns are possible, but only as compensation for risk. Prices change constantly with new information.'],
      ['Which factor generally reduces efficiency?', ['a ban on short selling', 'frequent trading', 'low costs', 'compulsory disclosure'], 0, 'Pessimists then cannot express their opinion, so overvaluations last longer.'],
      ['Real rate 2%, expected inflation 3%, no tax. Nominal rate (continuous):', ['5%', '1%', '6%', '1.5%'], 0, 'Fisher.'],
      ['The same with a tax rate of 20%:', ['6.25%', '5%', '4%', '6%'], 0, '5%/0.8.'],
      ['3-year spot 5%, 1-year spot 3% (continuous). Forward from year 1 to 3:', ['6%', '4%', '5%', '8%'], 0, '(15 − 3)/2.'],
      ['By which theory is the forward rate the unbiased forecast of the future spot rate?', ['pure expectations', 'liquidity preference', 'market segmentation', 'none of them'], 0, 'Without a premium the forward rate is just the expected rate. By liquidity preference it would be too high.'],
      ['A share at 100 will be worth 120 or 90; riskless rate 0%. Risk-neutral probability of the rise:', ['1/3', '1/2', '2/3', '1/5'], 0, '(100 − 90)/30.'],
      ['Duration of a 9-year zero-coupon bond (continuous compounding):', ['9', '4.5', 'less than 1', '18'], 0, 'All money comes on a single day, so the average time is the maturity itself.'],
      ['A 10-year floating-rate bond reset every half year has a duration of about:', ['at most half a year', '10', '5', '20'], 0, 'At every reset the price returns to par, so only the time until the next reset counts.'],
      ['Half of a portfolio has duration 2, the other half 10. Duration of the whole:', ['6', '12', '5', '20'], 0, 'Weighted average.'],
      ['In the ex post CAPM the expected value of the idiosyncratic return is:', ['zero', 'the market premium', 'beta', 'the riskless rate'], 0, 'It is what neither the riskless rate nor the market explains, by definition a chance deviation around zero.'],
    ],
    sum: {
      formulas: [['discount factor', T`$B(t) = e^{-r_t t}$`, 'continuous'], ['Fisher with tax', T`$r = \frac{i + \pi}{1 - T}$`, 'T: tax rate'], ['forward rate', T`$\frac{r_T T - r_t t}{T - t}$`, 'here T: later date'], ['risk-neutral probability', T`$q = \frac{P_0(1 + r) - P_d}{P_u - P_d}$`, ''], ['CAPM', T`$R_f + \beta(E(R_m) - R_f)$`, ''], ['decomposition of risk', T`$\beta^2\sigma_m^2 + \sigma_\varepsilon^2$`, '']],
      mistakes: [['Efficient = random walk.', 'Neither follows from the other.'], ['Yield to maturity = spot rate.', 'Only for zero-coupon bonds.'], ['Rising curve = rising rates.', 'It may just be a premium.'], ['Once hedged, always hedged.', 'A long-short pair drifts apart.']],
      terms: [['plumb line', 'ideal by which reality is measured'], ['preferred habitat', 'maturity favoured by an investor group'], ['parallel shift', 'every rate changes by the same amount'], ['convexity', 'curvature of the price-yield line'], ['cross-section', 'many assets at one time'], ['time series', 'one asset at many times']],
      goals: [['Efficiency', '<a href="#fe-eff">Part 1</a>, T1–T2'], ['Rates, theories, forwards', '<a href="#fe-rate">Part 2</a>, T3, P1–P3'], ['Arbitrage-free models, duration', '<a href="#fe-arb">Part 3</a>, T4, P4'], ['Single-factor pricing', '<a href="#fe-capm">Part 4</a>, T5, P5']],
      note: 'Belongs to the introductory topic of CAIA Level I. According to the announced changes, single-factor bond models get a larger role from 2027; duration in the third part prepares for that. Previous: <a href="#/caia1in/stats">Statistical Foundations</a>. Next: <a href="#/caia1in/derivatives">Derivatives and Risk-Neutral Valuation</a>.',
    },
    defs: { B: ['Discount factor', 'Price of one unit paid at time t.'], r: ['Interest rate', ''], rt: ['Spot rate for the earlier date', ''], rT: ['Spot rate for the later date', ''], i: ['Real rate', 'After tax.'], pi: ['Expected inflation', ''], F: ['Forward rate', 'Between t and T.'], D: ['Duration', ''], Dm: ['Modified duration', ''], P0: ['Price today', ''], y: ['Yield to maturity', ''], m: ['Compounding periods a year', ''], beta: ['Beta', 'Sensitivity to the market.'], Rf: ['Riskless rate', ''], ERi: ['Expected return of the asset', ''], ERm: ['Expected market return', ''], e: ['Idiosyncratic return', ''], se: ['Idiosyncratic variance', ''], sm: ['Variance of the market', ''], q: ['Risk-neutral probability', ''], w: ['Weight', ''] },
    symbols: [['B(t)', 'B'], ['r', 'r'], ['r_t', 'rt'], ['r_T', 'rT'], ['i', 'i'], ['\\pi', 'pi'], ['F(t, T)', 'F'], ['D', 'D'], ['D_{mod}', 'Dm'], ['P_0', 'P0'], ['y', 'y'], ['m', 'm'], ['\\beta', 'beta'], ['\\beta_i', 'beta'], ['R_f', 'Rf'], ['E(R_i)', 'ERi'], ['E(R_m)', 'ERm'], ['\\varepsilon', 'e'], ['\\varepsilon_{it}', 'e'], ['\\sigma_\\varepsilon^2', 'se'], ['\\sigma_m^2', 'sm'], ['q', 'q'], ['w', 'w']],
    terms: [['call option', 'Right to buy at a fixed price.'], ['strike price', 'The fixed price in an option.'], ['reset', 'The date on which the floating coupon is set again.'], ['technical analysis', 'Forecasting from past prices and volumes.'], ['elasticity', 'Relative reaction of one quantity to another.'], ['yield to maturity', 'The single rate that discounts all cash flows to the price.']],
  });
})();
