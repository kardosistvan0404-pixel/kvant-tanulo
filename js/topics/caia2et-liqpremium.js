/* CAIA Level II · Emerging Topics · The Liquidity Premium (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizHold(root) {
    const f = frame(root, 'The longer, the cheaper', 'Which additional return compensates for the cost of selling?');
    const c = slider(f.ctr, { label: 'Discount on the sale', min: 0.01, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Holding period (years)', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Premium paid by the market', min: 0, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    function upd() {
      const N = x => (1 - c.value) ** (-1 / x) - 1, X = linspace(1, 20, 60), be = Math.log(1 / (1 - c.value)) / Math.log(1 + m.value);
      draw(f.plot, { height: 200, x: { domain: [1, 20], label: 'Holding period in years', format: n0 }, y: { domain: [0, Math.min(0.2, N(1)) * 1.05], label: 'Required premium a year', format: p0 }, legend: [{ label: 'required', color: C1 }, { label: 'market', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, Math.min(N(x), Math.min(0.2, N(1)) * 1.05)]), color: C1, width: 3 }, { type: 'hline', value: m.value, color: C4 }, { type: 'points', data: [[h.value, Math.min(N(h.value), Math.min(0.2, N(1)) * 1.05)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Required: <b>${p2(N(h.value))}</b> a year</span><span>Surplus at the market premium: <b>${h2(m.value - N(h.value))}</b></span><span>Worthwhile from <b>${isFinite(be) ? n1(be) : '∞'}</b> years</span>`;
      explain(f.calc, [
        ['Exact:', T`(1 - ${F(c.value, 2)})^{-1/${h.value}} - 1 = ${P(N(h.value), 2)}`],
        ['Rule of thumb:', T`\frac{c}{h} = \frac{${P(c.value, 0)}}{${h.value}} = ${P(c.value / h.value, 2)}`],
        ['The same asset is a bargain for one investor and a losing deal for another. What matters is not how long someone <b>wants</b> to wait, but how long they <b>can</b> wait in the worst case.', null],
      ]);
    }
    upd();
  }

  function vizCli(root) {
    const f = frame(root, 'Too many patient investors', 'Investors with holding periods of 15, 5 and 1 years; the last buyer needed determines the premium.');
    const L = slider(f.ctr, { label: 'Share of capital with a 15-year horizon', min: 0.05, max: 0.8, step: 0.05, value: 0.2, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Share of illiquid assets in the market', min: 0.05, max: 0.9, step: 0.05, value: 0.35, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Selling cost', min: 0.02, max: 0.2, step: 0.01, value: 0.09, format: p0 }, upd);
    function upd() {
      const M = (1 - L.value) * 0.5, e = 1e-9, h = S.value <= L.value + e ? 15 : S.value <= L.value + M + e ? 5 : 1, pm = c.value / h, X = [[0, c.value / 15], [L.value, c.value / 15], [L.value, c.value / 5], [L.value + M, c.value / 5], [L.value + M, c.value], [1, c.value]];
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Share of capital, most patient first', format: p0 }, y: { domain: [0, c.value * 1.1], label: 'Required premium', format: p1 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'vline', value: S.value, color: C2 }, { type: 'points', data: [[S.value, pm]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Premium in the market: <b>${p2(pm)}</b></span><span>Surplus of the most patient: <b>${p2(pm - c.value / 15)}</b></span><span>Marginal buyer: horizon of <b>${h}</b> ${h === 1 ? 'year' : 'years'}</span>`;
      explain(f.calc, [
        ['Premium:', T`\frac{${P(c.value, 0)}}{${h}} = ${P(pm, 2)}`],
        ['As long as impatient investors must also be persuaded to buy, the patient ones earn a gift. If more and more pension funds and endowments adopt the same idea, the gift disappears: then the premium only covers their own costs. This is the most important argument against extrapolating the premiums of the 1990s.', null],
      ]);
    }
    upd();
  }

  function vizLong(root) {
    const f = frame(root, 'What is the right to sell worth?', 'Upper limit of the discount according to Longstaff: for an investor with perfect timing.');
    const v = slider(f.ctr, { label: 'Volatility', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Lock-up (years)', min: 0.5, max: 10, step: 0.5, value: 5, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'Own timing skill (0: none, 100%: perfect)', min: 0, max: 1, step: 0.05, value: 0.1, format: p0 }, upd);
    function upd() {
      const U = T0 => { const x = v.value ** 2 * T0; return (2 + x / 2) * normCdf(Math.sqrt(x) / 2) + Math.sqrt(x / (2 * Math.PI)) * Math.exp(-x / 8) - 1; }, X = linspace(0.01, 10, 60), u = U(t.value);
      draw(f.plot, { height: 200, x: { domain: [0, 10], label: 'Lock-up in years', format: n0 }, y: { domain: [0, U(10) * 1.05], label: 'Discount', format: p0 }, legend: [{ label: 'upper limit', color: C2 }, { label: 'own skill', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, U(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, k.value * U(x)]), color: C1, width: 3 }, { type: 'points', data: [[t.value, u]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Upper limit: <b>${p1(u)}</b></span><span>With own skill: <b>${p1(k.value * u)}</b>, about <b>${p2(k.value * u < 1 ? (1 - k.value * u) ** (-1 / t.value) - 1 : 0)}</b> a year</span>`;
      explain(f.calc, [
        ['With s² = σ²T:', T`s^2 = ${F(v.value, 2)}^2\cdot ${F(t.value, 1)} = ${F(v.value ** 2 * t.value, 3)}`],
        ['Upper limit:', T`\left(2 + \tfrac{s^2}{2}\right)N\left(\tfrac{s}{2}\right) + \tfrac{s}{\sqrt{2\pi}}e^{-s^2/8} - 1 = ${P(u, 1)}`],
        ['This is the value of a lookback option: sell at the highest price of the period. Nobody can do that. Whoever would never have traded anyway loses nothing through the lock-up. Reality lies between the two; scaling by skill is a simplification for illustration.', null],
      ]);
    }
    upd();
  }

  function vizAp(root) {
    const f = frame(root, 'Level and risk of liquidity', 'Components of the required return beyond the risk-free rate.');
    const c = slider(f.ctr, { label: 'Expected trading cost a year', min: 0, max: 0.03, step: 0.001, value: 0.006, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Market beta', min: 0, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Becomes illiquid together with the market', min: 0, max: 0.3, step: 0.01, value: 0.05, format: n2 }, upd);
    const y = slider(f.ctr, { label: 'Falls when the market becomes illiquid', min: 0, max: 0.5, step: 0.01, value: 0.15, format: n2 }, upd);
    const z = slider(f.ctr, { label: 'Becomes illiquid when the market falls', min: 0, max: 0.5, step: 0.01, value: 0.2, format: n2 }, upd);
    function upd() {
      const l = 0.045, W = [['Level: trading cost', c.value, C4], ['Market risk', l * b.value, MUTED], ['Illiquid together', l * x.value, C1], ['Falls in illiquid times', l * y.value, C1], ['Illiquid in falling markets', l * z.value, C2]], t = W.reduce((u, w) => u + w[1], 0) || 1e-9; let o = 0;
      f.plot.innerHTML = bars(W.map(w => { const r = { label: w[0], off: 100 * o / t, w: 100 * w[1] / t, color: w[2], text: p2(w[1]) }; o += w[1]; return r; }));
      const R = l * (x.value + y.value + z.value);
      f.out.innerHTML = `<span>Total: <b>${p2(t)}</b></span><span>Premium for the level: <b>${p2(c.value)}</b></span><span>Premium for liquidity risk: <b>${p2(R)}</b></span>`;
      explain(f.calc, [
        ['Liquidity risk (market premium of 4.5%):', T`4.5\%\cdot(${F(x.value, 2)} + ${F(y.value, 2)} + ${F(z.value, 2)}) = ${P(R, 2)}`],
        ['An asset that always costs 1% to sell is unpleasant but predictable. One that normally costs nothing and 20% in a crisis is dangerous. The betas are stated here with signs such that a higher value always means more risk.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'What is left of the premium?', 'Private loan compared with a similar traded one.');
    const g = slider(f.ctr, { label: 'Additional spread (gross)', min: 0, max: 0.06, step: 0.0025, value: 0.025, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Additional expected loss', min: 0, max: 0.03, step: 0.001, value: 0.004, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Additional fees', min: 0, max: 0.03, step: 0.001, value: 0.011, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Probability of a forced sale a year', min: 0, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Its discount × share sold', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const V = [g.value, -e.value, -k.value, -q.value * d.value], r = V.reduce((u, x) => u + x, 0), lo = Math.min(0, r, g.value - e.value - k.value), rg = Math.max(g.value - lo, 1e-9); let o = 0;
      f.plot.innerHTML = bars([...['Gross', 'Expected loss', 'Fees', 'Forced sales'].map((n, i) => { const a = o; o += V[i]; return { label: n, off: 100 * (Math.min(a, o) - lo) / rg, w: 100 * Math.abs(V[i]) / rg, color: i ? C2 : C1, text: h2(V[i]) }; }), { label: 'Remaining', off: 100 * (Math.min(0, r) - lo) / rg, w: 100 * Math.abs(r) / rg, color: r >= 0 ? C4 : C2, text: h2(r) }]);
      f.out.innerHTML = `<span>Remaining: <b>${h2(r)}</b> a year</span><span>Investor receives <b>${g.value > 0 ? p0(Math.max(0, r / g.value)) : '0%'}</b> of the gross premium</span>`;
      explain(f.calc, [
        ['Forced sales:', T`${P(q.value, 0)}\cdot ${P(d.value, 1)} = ${P(q.value * d.value, 2)}`],
        ['Remaining:', T`${P(g.value, 2)} - ${P(e.value, 2)} - ${P(k.value, 2)} - ${P(q.value * d.value, 2)} = ${P(r, 2)}`],
        ['Fees are certain, the premium is not. In addition leverage must be deducted: if the private fund borrows and the comparison does not, part of the difference is a reward for debt.', null],
      ]);
    }
    upd();
  }

  function vizSmo(root) {
    const f = frame(root, 'Premium or poor measurement?', 'Reported values are smoothed. Correction of volatility and Sharpe ratio.');
    const v = slider(f.ctr, { label: 'Reported volatility', min: 0.02, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Autocorrelation of reported returns', min: 0, max: 0.8, step: 0.05, value: 0.6, format: n2 }, upd);
    const x = slider(f.ctr, { label: 'Excess return over cash', min: 0.01, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const k = q => v.value * Math.sqrt((1 + q) / (1 - q)), X = linspace(0, 0.8, 50), t = k(r.value);
      draw(f.plot, { height: 190, x: { domain: [0, 0.8], label: 'Autocorrelation', format: n1 }, y: { domain: [0, k(0.8) * 1.05], label: 'True volatility', format: p0 }, series: [{ type: 'hline', value: v.value, color: MUTED }, { type: 'line', data: X.map(q => [q, k(q)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, t]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>True volatility: <b>${p1(t)}</b></span><span>Sharpe ratio: reported <b>${n2(x.value / v.value)}</b>, corrected <b>${n2(x.value / t)}</b></span>`;
      explain(f.calc, [
        ['Correction:', T`${P(v.value, 1)}\cdot\sqrt{\frac{1 + ${F(r.value, 2)}}{1 - ${F(r.value, 2)}}} = ${P(t, 1)}`],
        ['If one compares a private asset with a stock index using the reported volatility, almost everything looks like a premium. A part of the “liquidity premium” is therefore simply ordinary market risk that was not measured.', null],
      ]);
    }
    upd();
  }

  function vizBuy(root) {
    const f = frame(root, 'Being on the other side', 'Whoever has cash in a crisis buys fund shares at a discount.');
    const d = slider(f.ctr, { label: 'Discount at purchase', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Growth of the value a year', min: -0.1, max: 0.2, step: 0.005, value: 0.07, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Still hidden loss in the reported value', min: 0, max: 0.4, step: 0.01, value: 0.08, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years until the end', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const R = m => ((1 - l.value) * (1 + g.value) ** m / (1 - d.value)) ** (1 / m) - 1, X = linspace(1, 10, 40), y = X.map(R);
      draw(f.plot, { height: 190, x: { domain: [1, 10], label: 'Years until the end', format: n0 }, y: { domain: [Math.min(0, ...y) - 0.01, Math.max(0.05, ...y) * 1.05], label: 'Return a year', format: p0 }, legend: [{ label: 'buyer', color: C1 }, { label: 'without discount and loss', color: MUTED }], series: [{ type: 'hline', value: g.value, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, y[i]]), color: C1, width: 3 }, { type: 'points', data: [[n.value, R(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Return: <b>${p1(R(n.value))}</b> a year</span><span>Of which from the purchase: <b>${h1(R(n.value) - g.value)}</b></span>`;
      explain(f.calc, [
        ['Return:', T`\left(\frac{${F(1 - l.value, 2)}\cdot ${F(1 + g.value, 3)}^{${n.value}}}{${F(1 - d.value, 2)}}\right)^{1/${n.value}} - 1 = ${P(R(n.value), 1)}`],
        ['Part of the discount is no gift, but the correction of a value that is too high. The rest is the liquidity premium in its purest form: it is received by those who <b>provide</b> liquidity when others need it. To do so you need cash in a crisis, and not merely patience.', null],
      ]);
    }
    upd();
  }

  function vizCapa(root) {
    const f = frame(root, 'How much illiquidity can we bear?', 'Institution with assets of 1,000. Test: the worst two years.');
    const a = slider(f.ctr, { label: 'Share of illiquid assets', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Yearly payments, % of assets', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const u = slider(f.ctr, { label: 'Unfunded commitments, % of assets', min: 0, max: 0.5, step: 0.025, value: 0.15, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Fall of the liquid assets', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const liq = x => 1000 * (1 - x) * (1 - e.value), need = 2000 * s.value + 1000 * u.value * 0.7, rem = liq(a.value) - need, mx = Math.max(0, 1 - (need + 100) / (1000 * (1 - e.value)));
      f.plot.innerHTML = bars([{ label: 'Liquid after the fall', off: 0, w: liq(a.value) / 10, color: C1, text: n0(liq(a.value)) }, { label: 'Payments, two years', off: 0, w: 200 * s.value, color: C2, text: n0(2000 * s.value) }, { label: 'Capital calls (70%)', off: 200 * s.value, w: Math.max(0, 70 * u.value), color: C2, text: n0(700 * u.value) }, { label: 'Remaining', off: 0, w: Math.max(0, rem) / 10, color: rem >= 100 ? C4 : C2, text: s0(rem) }]);
      f.out.innerHTML = `<span>Remaining: <b>${s0(rem)}</b></span><span>${rem < 0 ? '<b>Forced sale</b>' : rem < 100 ? 'Reserve below 100: critical' : 'Bearable'}</span><span>Largest illiquid share with a reserve of 100: <b>${p0(mx)}</b></span>`;
      explain(f.calc, [
        ['Liquid:', T`1{,}000\cdot ${F(1 - a.value, 2)}\cdot ${F(1 - e.value, 2)} = ${F(liq(a.value), 0)}`],
        ['Needed:', T`2\cdot ${F(1000 * s.value, 0)} + 0.7\cdot ${F(1000 * u.value, 0)} = ${F(need, 0)}`],
        ['First the capacity, then the premium: whether it is 1% or 3% is irrelevant if the institution must sell in the crisis. Distributions from private assets are set to zero in the test. More on this: <a href="#/caia2rm/liquidity">Liquidity risk</a>.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'What is the additional return for?', 'Assign each case.', [
    ['A bond of the same issuer, the same term, but rarely traded, yields 0.3% more in calm times.', 0, 'Part 1', 'Level of trading cost.'],
    ['A fund that loses most when market liquidity dries up earns more on average.', 1, 'Part 1', ''],
    ['A private equity fund beats the index; its companies have twice the debt.', 2, 'Part 2', 'Leverage.'],
    ['Private loans to small firms yield more than bonds of large corporations.', 2, 'Part 2', 'Above all credit risk and size; not comparable.'],
    ['Property costs 7% to buy and sell, so owners demand more rent.', 0, 'Part 1', ''],
    ['Convertible bonds became unsaleable exactly when stocks collapsed; since then buyers have demanded more.', 1, 'Part 1', ''],
  ], ['Level of illiquidity', 'Liquidity risk', 'Another risk']);

  KT.chapter({
    id: 'caia2et/liqpremium', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'The Liquidity Premium',
    lead: '“We are patient, so we earn more.” Many institutions base half of their portfolio on this sentence. But is patience really rewarded, how much, and by whom? And what if all patient investors have the same idea at the same time?',
    tex: T`\text{premium} \approx \frac{\htmlClass{c-beta}{c}}{\htmlClass{c-prem}{h}} + \text{risk}`,
    legend: [['c-beta', 'cost of selling'], ['c-prem', 'years held']],
    story: [
      ['lp-the', '<path d="M34 8 H86 L64 32 L86 56 H34 L56 32 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 52 H76 L60 40 Z" fill="var(--hero-accent)"/>', 'Theory', 'Why should waiting be rewarded?'],
      ['lp-mea', '<path d="M10 44 H110 M20 44 V34 M35 44 V38 M50 44 V34 M65 44 V38 M80 44 V34 M95 44 V38" stroke="currentColor" stroke-width="4"/><path d="M50 26 H80 M50 20 V32 M80 20 V32" stroke="var(--hero-accent)" stroke-width="4"/>', 'Measurement', 'Premium or something else?'],
      ['lp-pri', '<rect x="30" y="26" width="60" height="32" rx="5" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 26 V18 A16 14 0 0 1 76 18 V26" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="42" r="6" fill="var(--hero-accent)"/>', 'Private assets', 'What is left after fees?'],
      ['lp-all', '<path d="M60 32 L60 6 A26 26 0 0 1 84 42 Z" fill="var(--hero-accent)"/><circle cx="60" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 32 V6 M60 32 L84 42" stroke="currentColor" stroke-width="4"/>', 'Allocation', 'Who should collect it?'],
    ],
    secs: [
      ['lp-theory', '0. Theory', 'Who pays whom for what?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Liquidity</b><p>Ability to sell a large amount quickly without giving much away.</p></div>
<div><b>Tightness</b><p>Small difference between bid and ask price.</p></div>
<div><b>Depth</b><p>Large quantities are possible without moving the price.</p></div>
<div><b>Resilience</b><p>After a large trade the price quickly returns.</p></div>
<div><b>Level of illiquidity</b><p>Selling costs money on average.</p></div>
<div><b>Liquidity risk</b><p>Selling becomes expensive precisely when everything falls.</p></div>
<div><b>Forced sale</b><p>The investor cannot wait and must accept any price.</p></div>
<div><b>Discount</b><p>Reduction of the price for an immediate sale.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1986 Yakov Amihud and Haim Mendelson showed that stocks with wider bid-ask spreads had earned more. David Swensen turned this into an investment style at Yale: an endowment that lives for ever should leave liquidity to those who need it. In autumn 2008 many of his imitators discovered that they needed it after all, and sold fund shares at half their value. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: four explanations, four predictions</h3>
<table class="t"><thead><tr><th>Explanation</th><th>Reward for</th><th>Prediction</th></tr></thead><tbody>
<tr><td><b>Cost</b> (Amihud, Mendelson)</td><td>average selling cost</td><td>premium falls when there is much long-term money</td></tr>
<tr><td><b>Risk</b> (Pástor, Stambaugh; Acharya, Pedersen)</td><td>losses in illiquid times</td><td>premium jumps after crises</td></tr>
<tr><td><b>Option</b> (Longstaff)</td><td>giving up the right to sell</td><td>higher with higher volatility</td></tr>
<tr><td><b>Preference for smoothness</b></td><td>nothing: investors <b>pay</b> for not seeing prices</td><td>premium may be zero or negative</td></tr>
</tbody></table>
<p>All four probably contain some truth. This is why there is no single number for “the” liquidity premium.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The compared assets differ in liquidity only.</b> Almost never true: usually also in size, credit quality and debt.</p>
<p><b>2. Patience is real.</b> Not the intention counts, but the cash flow in the worst year.</p>
<p><b>3. The premium reaches the investor.</b> Fees may leave it with the manager.</p>
<p><b>4. The past continues.</b> Between 1990 and 2020 money for private markets multiplied. More patient money means a smaller premium.</p>
</div>`],
      ['lp-the', '1. Theory', 'Why should waiting be rewarded?', T`
<h3>Cost divided by time</h3>
<viz vizHold>
<h3>Too many patient investors</h3>
<viz vizCli>
<h3>Level and risk are two different things</h3>
<viz vizAp>
<div class="fgrid"><div class="fcard"><span class="flabel">Cost approach</span>$$\text{premium} = (1-c)^{-1/h} - 1 \approx \frac{c}{h}$$</div><div class="fcard"><span class="flabel">Liquidity-adjusted CAPM</span>$$\small E(r) - r_f = E(c) + \lambda(\beta_1 + \beta_2 + \beta_3 + \beta_4)$$</div></div>
<p>β₁: market risk; β₂: becomes illiquid together with the market; β₃: falls in illiquid times; β₄: becomes illiquid in falling markets.</p>
<h3>The right to sell as an option</h3>
<viz vizLong>
<viz vizCase>`],
      ['lp-mea', '2. Measurement', 'Premium or something else?', T`
<table class="t"><thead><tr><th>Method</th><th>Advantage</th><th>Weakness</th></tr></thead><tbody>
<tr><td>compare similar liquid and illiquid securities</td><td>direct</td><td>twins are rare</td></tr>
<tr><td>PME with a suitable index</td><td>uses actual cash flows</td><td>risk may differ</td></tr>
<tr><td>factor model with a liquidity factor</td><td>separates sources of return</td><td>smoothed values distort the coefficients</td></tr>
<tr><td>secondary market discount</td><td>price really paid</td><td>only for those who happen to sell; reported value may be wrong</td></tr>
</tbody></table>
<viz vizSmo>
<h3>A well-known estimate</h3>
<p>Francesco Franzoni, Eric Nowak and Ludovic Phalippou examined thousands of private equity investments. Their results in short:</p>
<ul>
<li>Private equity suffers when market liquidity dries up; the premium for this is about <b>3% a year</b>.</li>
<li>If this risk is taken into account together with the other factors, the remaining alpha is <b>about zero</b>.</li>
<li>So the 3% are a reward for a <b>risk</b>, not a gift for patience. Whoever receives them has suffered in the crisis.</li>
</ul>`],
      ['lp-pri', '3. Private assets', 'What is left after fees?', T`
<viz vizNet>
<table class="t"><thead><tr><th>Reason why the premium does not arrive</th><th>Mechanism</th></tr></thead><tbody>
<tr><td>Excess demand</td><td>much long-term money bids prices up</td></tr>
<tr><td>Price of smoothness</td><td>investors enjoy not seeing any fluctuations</td></tr>
<tr><td>Fees</td><td>the manager keeps the premium</td></tr>
<tr><td>Mismeasurement</td><td>leverage, small companies and credit risk are mistaken for it</td></tr>
<tr><td>Wrong owner</td><td>whoever must sell in a crisis pays the premium instead of receiving it</td></tr>
</tbody></table>
<h3>Providing liquidity instead of doing without it</h3>
<viz vizBuy>
<p>Private credit is treated in <a href="#/caia1pd/credit">Private Credit</a>, the liquidity of private equity in <a href="#/caia2rm/peliq">Liquidity of Private Equity</a>.</p>`],
      ['lp-all', '4. Allocation', 'Who should collect it?', T`
<viz vizCapa>
<table class="t"><thead><tr><th>Investor</th><th>Suitable owner?</th><th>Reason</th></tr></thead><tbody>
<tr><td>young sovereign wealth fund without withdrawals</td><td>very well</td><td>no payments, long horizon</td></tr>
<tr><td>endowment covering 40% of a university’s budget</td><td>partly</td><td>withdrawals continue in a crisis, donations fall</td></tr>
<tr><td>closed pension fund with many pensioners</td><td>little</td><td>assets shrink, payments are fixed</td></tr>
<tr><td>fund with daily redemptions</td><td>hardly</td><td>first come, first served: danger of a run</td></tr>
<tr><td>leveraged investor</td><td>hardly</td><td>lenders demand collateral in the crisis</td></tr>
</tbody></table>
<h3>Three rules</h3>
<ol>
<li><b>Capacity first:</b> determine the bearable share from the worst year.</li>
<li><b>Net premium next:</b> after losses, fees, leverage and expected forced sales.</li>
<li><b>Then the choice of time:</b> commit steadily, and keep a reserve for buying when others must sell.</li>
</ol>`],
      ['lp-prac', 'In practice', 'Examining the argument “liquidity premium”', T`
<ol class="steps">
<li><b>Ask for the number</b><span class="who">committee</span><p>How large is the premium supposed to be, before or after fees, and compared with what?</p></li>
<li><b>Look for the twin</b><span class="who">analyst</span><p>The most similar liquid alternative with equal credit quality, size and leverage.</p></li>
<li><b>Deduct</b><span class="who">analyst</span><p>Expected loss, fees, costs of hedging, leverage effect.</p></li>
<li><b>Desmooth</b><span class="who">risk</span><p>Correct volatility and correlation before calculating a Sharpe ratio.</p></li>
<li><b>Stress test</b><span class="who">risk</span><p>Two years without distributions, continuing calls, falling markets, collateral.</p></li>
<li><b>Limit</b><span class="who">board</span><p>Maximum for illiquid assets <b>including</b> unfunded commitments.</p></li>
<li><b>Plan for purchases</b><span class="who">CIO</span><p>At what discount may we buy on the secondary market, and with which money?</p></li>
<li><b>Review</b><span class="who">committee</span><p>Every year: did we receive the premium, measured against the twin?</p></li>
</ol>`],
    ],
    viz: { vizHold, vizCli, vizAp, vizLong, vizCase, vizSmo, vizNet, vizBuy, vizCapa },
    qa: [
      ['“Private markets automatically pay a liquidity premium of 3%.” Evaluate the statement.', 'It is exaggerated. A well-known estimate does put the premium for liquidity risk in private equity at about 3% a year, but this is a reward for losses in illiquid times and not a free gift; no significant alpha remained. The premium varies over time, falls with the inflow of long-term money, may be used up by fees, and reaches only those who do not have to sell in a crisis.', ['reward for risk', 'varies', 'fees', 'staying power']],
      ['How would you decide how many illiquid assets a fund may hold?', 'Start with the worst plausible period: payments, capital calls and collateral, without distributions and at fallen prices. Liquid assets must cover this plus a reserve. Whatever exceeds it may be illiquid. Only then examine whether the expected premium is sufficient after losses, fees and leverage.', ['stress first', 'reserve', 'net premium second']],
      ['Distinguish the premium for the level of illiquidity from the premium for liquidity risk.', 'The first compensates for the average cost of selling and can be estimated by cost divided by holding period; it is spread over time for long-term investors. The second compensates for the fact that liquidity disappears precisely when markets fall. Patience does not eliminate it, since the asset also loses value then. An asset may have a high level but little risk, and vice versa.', ['average cost', 'co-movement in crises', 'patience helps only with the first']],
      ['Why can the liquidity premium be negative?', 'If many investors value rarely updated, smooth prices because they conceal fluctuations and simplify reporting, they are willing to pay more. In addition very much long-term money may seek the same assets. Prices rise, and the expected return falls below that of a comparable liquid investment, above all after fees.', ['smoothness is valued', 'excess demand', 'fees']],
      ['Explain the clientele effect.', 'Investors with a long horizon distribute selling costs over many years and demand a lower premium. They therefore naturally hold illiquid assets, short-term investors the liquid ones. The premium is determined by the last buyer needed. If patient money suffices for the entire supply, only its small required premium remains; if less patient investors are needed, the patient ones receive a surplus.', ['horizon', 'marginal buyer', 'surplus disappears']],
    ],
    probs: [
      ['Required premium (3 points)', 'Selling discount of 10%. Required yearly premium for 5 and for 12 years? Compare with the rule of thumb for 5 years.', [
        ['5 years', T`$$0.9^{-1/5} - 1 = 2.13\%$$`],
        ['12 years', T`$$0.9^{-1/12} - 1 = 0.88\%$$`],
        ['Rule of thumb', T`$$10\%/5 = 2.0\%$$`]]],
      ['Net premium (3 points)', 'Private loan 6.5%, similar liquid loan 4.0% spread. Additional expected loss 0.4%, additional fees 1.1%. Every ten years on average 25% of the position must be sold at a discount of 12%. What is left?', [
        ['Gross', T`$$2.5\%$$`],
        ['Forced sales', T`$$0.1\cdot 0.25\cdot 12\% = 0.3\%$$`],
        ['Net', T`$$2.5 - 0.4 - 1.1 - 0.3 = 0.7\%$$`]]],
      ['Smoothed values (3 points)', 'Reported volatility 7%, autocorrelation 0.6, excess return 5%. True volatility and Sharpe ratio?', [
        ['Factor', T`$$\sqrt{1.6/0.4} = 2$$`],
        ['Volatility', T`$$14\%$$`],
        ['Sharpe ratio', T`$$0.71 \to 0.36$$`]]],
      ['Buying at a discount (3 points)', 'Discount of 20%, hidden loss of 8%, growth of 7% a year, four years. Return? What part comes from the purchase?', [
        ['Ratio', T`$$\frac{0.92\cdot 1.07^4}{0.8} = 1.507$$`],
        ['Return', T`$$1.507^{1/4} - 1 = 10.8\%$$`],
        ['From the purchase', T`$$+3.8\%\ \text{a year}$$`]]],
      ['Capacity (4 points)', 'Assets 1,000; 40% illiquid; payments of 5% a year; unfunded commitments of 150, of which 70% are called within two years; liquid assets fall by 30%. What is left after two years? Largest illiquid share if 100 are to remain?', [
        ['Liquid', T`$$600\cdot 0.7 = 420$$`],
        ['Need', T`$$100 + 105 = 205$$`],
        ['Remaining', T`$$215$$`],
        ['Maximum', T`$$1 - \frac{305}{700} = 56\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> The foundation <b>Larkspur</b> (800 million) wants to increase illiquid assets from 30% to 60%. Argument in the proposal: “As a perpetual investor we receive a liquidity premium of 3% a year. In addition private equity has a volatility of only 9% and a Sharpe ratio of 0.8.” The autocorrelation of reported returns is 0.5.</p><p>Larkspur pays out 6% of assets a year. With the new target unfunded commitments would be 200 million, of which three quarters could be called within two years. In the stress test liquid assets fall by 35%, and there are no distributions.</p><p>The proposed private loan fund yields 2.8% more than comparable traded loans; additional expected loss is 0.6%, additional fees are 1.4%.</p>',
    mcq: [
      ['What is the 3% estimate from the literature a reward for?', ['risk that values fall when market liquidity disappears', 'patience without risk', 'the manager’s skill', 'inflation'], 0, 'Liquidity risk is systematic: when nobody buys, illiquid assets fall most, and this at the worst time. This is what the premium pays for.'],
      ['True volatility of private equity after correction:', ['15.6%', '9.0%', '13.5%', '18.0%'], 0, '9% · √3.'],
      ['The corrected Sharpe ratio:', ['0.46', '0.80', '0.40', '1.39'], 0, '7.2% / 15.6%.'],
      ['Net premium of the loan fund before forced sales:', ['0.8%', '2.8%', '2.2%', '1.4%'], 0, '2.8 − 0.6 − 1.4.'],
      ['Liquid assets after the stress with 60% illiquid:', ['208 million', '320 million', '312 million', '112 million'], 0, '320 · 0.65.'],
      ['Need for cash within two years:', ['246 million', '96 million', '150 million', '296 million'], 0, '96 + 150.'],
      ['Conclusion about the 60% target:', ['Larkspur would have to sell illiquid assets at a discount', 'the target is bearable without change', 'the premium covers the gap', 'the reserve would be 100 million'], 0, '208 − 246 = −38.'],
      ['The argument “perpetual investor” is insufficient because:', ['yearly payments and calls limit actual patience', 'foundations always have a short life', 'perpetual investors demand a higher premium', 'illiquidity affects only banks'], 0, 'The foundation may live for ever, but has to pay 6% every year and meet calls. In the stress test this money comes from a shrinking liquid part.'],
      ['If the selling discount is 15% and the holding period is ten years, the required premium is about:', ['1.6%', '15%', '0.15%', '3.0%'], 0, '0.85^(−0.1) − 1.'],
      ['More and more long-term money in private markets should, all else equal:', ['reduce the premium', 'increase the premium', 'leave it at 3%', 'eliminate the risk'], 0, 'Whoever can wait bids prices up. Less is left for those who come later.'],
      ['According to Longstaff the value of being able to sell is highest for:', ['an investor with perfect timing and a volatile asset', 'an investor who never trades', 'an asset without volatility', 'very short lock-ups'], 0, 'His upper bound measures what is lost by not being able to sell at the peak. The more the price fluctuates, the greater this loss may be.'],
      ['How could Larkspur earn a liquidity premium in a crisis?', ['by keeping a reserve and buying fund shares at a discount', 'by selling as quickly as possible', 'by borrowing against illiquid assets', 'by reporting values less often'], 0, 'The premium is earned by whoever provides liquidity when others need it. For this one must have money at that time.'],
    ],
    sum: {
      formulas: [['required premium', T`$(1-c)^{-1/h} - 1 \approx c/h$`, ''], ['liquidity-adjusted CAPM', T`$E(c) + \lambda\sum\beta_i$`, 'level + risks'], ['net premium', 'gross − expected loss − fees − leverage − forced sales', ''], ['true volatility', T`$\sigma\sqrt{(1+\rho)/(1-\rho)}$`, ''], ['purchase at a discount', T`$\left(\dfrac{(1-l)(1+g)^n}{1-d}\right)^{1/n} - 1$`, '']],
      mistakes: [['Illiquid = more return.', 'Only possibly, and not for everybody.'], ['Patience is a matter of attitude.', 'It is a matter of cash flows.'], ['Low volatility = low risk.', 'Smoothed.'], ['Level = risk of liquidity.', 'Two different premiums.']],
      terms: [['tightness, depth, resilience', 'three dimensions of liquidity'], ['clientele effect', 'patient investors hold illiquid assets'], ['forced sale', 'sale without a choice'], ['lookback option', 'right to sell at the highest price'], ['smoothing', 'reported values fluctuate too little'], ['secondary discount', 'price below the reported value']],
      goals: [['Theory', '<a href="#lp-the">Part 1</a>, T3, T5, P1'], ['Measurement', '<a href="#lp-mea">Part 2</a>, P3'], ['Private assets', '<a href="#lp-pri">Part 3</a>, T1, T4, P2, P4'], ['Allocation', '<a href="#lp-all">Part 4</a>, T2, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2et/cio">The First 100 Days of a CIO</a>. Next: <a href="#/caia2et/quantum">Quantum Computing for Investors</a>.',
    },
    defs: { c: ['Selling cost', 'as a share of the price'], h: ['Holding period in years', ''], Er: ['Expected return', ''], rf: ['Risk-free rate', ''], Ec: ['Expected trading cost', ''], l: ['Market premium', ''], b1: ['Market beta', ''], b2: ['Asset becomes illiquid together with the market', ''], b3: ['Asset falls when the market becomes illiquid', ''], b4: ['Asset becomes illiquid when the market falls', ''], s: ['Reported volatility', ''], r: ['Autocorrelation', ''], ll: ['Hidden loss', ''], g: ['Growth a year', ''], n: ['Years', ''], d: ['Discount', ''] },
    symbols: [['E(r)', 'Er'], ['r_f', 'rf'], ['E(c)', 'Ec'], ['c', 'c'], ['h', 'h'], [T`\lambda`, 'l'], [T`\beta_1`, 'b1'], [T`\beta_2`, 'b2'], [T`\beta_3`, 'b3'], [T`\beta_4`, 'b4'], [T`\sigma`, 's'], [T`\rho`, 'r'], ['l', 'll'], ['g', 'g'], ['n', 'n'], ['d', 'd']],
    terms: [['alpha', 'Return that is not explained by risks.'], ['PME', 'Fund compared with stocks bought and sold on the same dates.'], ['unfunded commitments', 'Promised money that has not yet been called.'], ['collateral', 'Security for a debt or derivative.'], ['run', 'Many investors want to withdraw at the same time.'], ['bid-ask spreads', 'Differences between selling and buying prices.']],
  });
})();
