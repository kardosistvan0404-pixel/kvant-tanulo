/* CAIA Level I · Real Assets · Natural Resources and Land
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normCdf, sdev, mean, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  /* perpetual exchange option (extra background): V and I lognormal */
  function perp(s, q, d) {
    const a = 0.5 - (q - d) / (s * s), g = a + Math.sqrt(a * a + 2 * q / (s * s));
    return { b: g, m: g / (g - 1) };
  }

  function vizMoney(root) {
    const f = frame(root, 'When should the mine be opened?', 'Perpetual option: price of the developed resource against its development cost. Values per 100 of cost. Continuous model, extra background.');
    const x = slider(f.ctr, { label: 'Benefit-to-cost ratio now', min: 0.2, max: 3, step: 0.05, value: 1.1, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the price', min: 0.05, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Volatility of the cost', min: 0, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of price and cost', min: -0.9, max: 0.9, step: 0.1, value: 0.3, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'Income lost by waiting (yearly)', min: 0.01, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const v2 = Math.max(s.value ** 2 + c.value ** 2 - 2 * r.value * s.value * c.value, 0.0004), sg = Math.sqrt(v2), o = perp(sg, 0.03, q.value), m = o.m;
      const V = z => z >= m ? z - 1 : (m - 1) * (z / m) ** o.b, hi = 3;
      draw(f.plot, { height: 240, x: { domain: [0, hi], label: 'Price of developed resource / cost of development', format: n1 }, y: { domain: [0, 205], label: 'Value per 100 of cost', format: n0 }, legend: [{ label: 'value of the right', color: C1 }, { label: 'develop now', color: C4 }], series: [{ type: 'line', data: [[0, 0], [1, 0], [hi, 100 * (hi - 1)]], color: C4, dash: true, width: 2.5 }, { type: 'line', data: linspace(0.001, hi, 120).map(z => [z, 100 * V(z)]), color: C1, width: 3 }, ...(m <= hi ? [{ type: 'vline', value: m, color: C3, label: 'develop from here' }] : []), { type: 'points', data: [[x.value, 100 * V(x.value)]], color: C2, r: 7 }] });
      const iv = Math.max(x.value - 1, 0) * 100, val = V(x.value) * 100;
      f.out.innerHTML = `<span>Value: <b>${n1(val)}</b> = intrinsic ${n1(iv)} + time value ${n1(val - iv)}</span><span>Threshold for development: <b>${n2(m)}</b></span><span><b>${x.value >= m ? 'Develop now' : x.value > 1 ? 'In the money, but wait' : 'Out of the money'}</b></span>`;
      explain(f.calc, [
        ['Volatility of the ratio of price and cost:', T`\sqrt{${F(s.value, 2)}^2 + ${F(c.value, 2)}^2 - 2\cdot(${F(r.value, 1)})\cdot ${F(s.value, 2)}\cdot ${F(c.value, 2)}} = ${P(sg, 1)}`],
        ['Intrinsic value, if we started today:', T`\max(${F(100 * x.value, 0)} - 100,\ 0) = ${F(iv, 1)}`],
        ['Time value is the difference between the two curves:', T`${F(val, 1)} - ${F(iv, 1)} = ${F(val - iv, 1)}`],
        ['It is worth developing only where time value is zero. More volatility or a lower correlation pushes the threshold to the right; more income lost by waiting pushes it to the left.', null],
      ]);
    }
    upd();
  }

  function vizWait(root) {
    const f = frame(root, 'Start today or wait a year?', 'Today’s profit is certain. In a year profit goes up or down by the same amount, and if negative, we do not have to start.');
    const a = slider(f.ctr, { label: 'Profit today (million)', min: 0, max: 200, step: 5, value: 40, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Possible change up or down', min: 0, max: 200, step: 5, value: 120, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const u = a.value + d.value, w = Math.max(a.value - d.value, 0), v = (u + w) / 2 / (1 + r.value), M = Math.max(u, 10);
      f.plot.innerHTML = bars([['Start today', a.value, C4], ['In a year, good state', u, C3], ['In a year, bad state', w, C2], ['Value of waiting today', v, C1]].map(([t, x, c]) => ({ label: t, off: 0, w: 100 * x / M, color: c, text: n1(x) })));
      f.out.innerHTML = `<span><b>${v > a.value ? 'Waiting is better' : v === a.value ? 'Equal' : 'Start today'}</b>, by ${n1(Math.abs(v - a.value))} million</span>`;
      explain(f.calc, [
        ['Bad state, with the right to do nothing:', T`\max(${a.value} - ${d.value},\ 0) = ${F(w, 0)}`],
        ['Value of waiting:', T`\frac{0.5\cdot ${F(u, 0)} + 0.5\cdot ${F(w, 0)}}{1 + ${F(r.value, 2)}} = ${F(v, 1)}`],
        ['The upside is ours in full, the downside is cut at zero. If even the bad state would be positive, waiting only costs time.', null],
      ]);
    }
    upd();
  }

  function vizBinom(root) {
    const f = frame(root, 'What is an empty building plot worth?', 'One period, riskless rate zero. Values in thousand euros. Finished comparable houses cost 200 today.');
    const u = slider(f.ctr, { label: 'House price in a good economy', min: 210, max: 400, step: 5, value: 290, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'House price in a bad economy', min: 80, max: 190, step: 5, value: 140, format: n0 }, upd);
    const cu = slider(f.ctr, { label: 'Building cost, good', min: 80, max: 300, step: 5, value: 200, format: n0 }, upd);
    const cd = slider(f.ctr, { label: 'Building cost, bad', min: 80, max: 300, step: 5, value: 155, format: n0 }, upd);
    function upd() {
      const p = (200 - d.value) / (u.value - d.value), a = Math.max(u.value - cu.value, 0), b = Math.max(d.value - cd.value, 0), v = p * a + (1 - p) * b, ec = p * cu.value + (1 - p) * cd.value, fx = p * Math.max(u.value - ec, 0) + (1 - p) * Math.max(d.value - ec, 0);
      f.plot.innerHTML = table(['State', 'Risk-neutral probability', 'House', 'Cost', 'Profit, or abandon'], [['Good economy', p1(p), n0(u.value), n0(cu.value), n0(a)], ['Bad economy', p1(1 - p), n0(d.value), n0(cd.value), b > 0 ? n0(b) : '0 (abandoned)'], ['<b>Value of the land</b>', '', '200', n1(ec), '<b>' + n1(v) + '</b>']]);
      f.out.innerHTML = `<span>Land value: <b>${n1(v)}</b></span><span>If the building cost were fixed at its expected ${n1(ec)}: <b>${n1(fx)}</b></span>`;
      explain(f.calc, [
        ['Probability from the price of finished houses:', T`200 = p\cdot ${u.value} + (1-p)\cdot ${d.value}\ \Rightarrow\ p = \frac{200 - ${d.value}}{${u.value} - ${d.value}} = ${P(p, 1)}`],
        ['Payoffs:', T`\max(${u.value} - ${cu.value}, 0) = ${a},\quad \max(${d.value} - ${cd.value}, 0) = ${b}`],
        ['Value of the land:', T`${F(p, 3)}\cdot ${a} + ${F(1 - p, 3)}\cdot ${b} = ${F(v, 1)}`],
        ['If costs move together with prices, the spread between them moves less, and the option is worth less. That is why a fixed building cost usually increases land value.', null],
      ]);
    }
    upd();
  }

  function vizNeg(root) {
    const f = frame(root, 'The index that forgets its best members', 'Land that has been developed leaves the database of undeveloped land.');
    const p = slider(f.ctr, { label: 'Share developed in the year', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Return if developed', min: -0.1, max: 0.6, step: 0.01, value: 0.3, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Return if not developed', min: -0.05, max: 0.15, step: 0.01, value: 0.03, format: h0 }, upd);
    function upd() {
      const t = p.value * a.value + (1 - p.value) * b.value;
      f.plot.innerHTML = bars([['Index (undeveloped only)', b.value, C2], ['All land', t, C1], ['Bias', b.value - t, C5]].map(([l, v, c]) => ({ label: l, ...mid(v, 200), color: c, text: h1(v) })));
      f.out.innerHTML = `<span>Survivorship bias: <b>${h1(b.value - t)}</b> ${b.value < t ? '(negative: the index understates)' : ''}</span>`;
      explain(f.calc, [
        ['Expected return of land:', T`E(R_l) = ${F(p.value, 2)}\cdot ${P(a.value, 0)} + ${F(1 - p.value, 2)}\cdot ${P(b.value, 0)} = ${P(t, 1)}`],
        ['Bias of the index:', T`${P(b.value, 1)} - ${P(t, 1)} = ${P(b.value - t, 1)}`],
        ['With funds the losers disappear, here the winners. The bias therefore has the opposite sign.', null],
      ]);
    }
    upd();
  }

  function vizTimber(root) {
    const f = frame(root, 'When to cut the forest?', 'Growth of the wood slows with age; the price is a chance. Volume 100·(1 − e^(−0.035·age))³, one harvest, land not counted.');
    const p = slider(f.ctr, { label: 'Expected yearly price change of wood', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: h1 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.035, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Age of the stand', min: 10, max: 80, step: 1, value: 30, format: v => n0(v) + ' years' }, upd);
    function upd() {
      const V = t => 100 * (1 - Math.exp(-0.035 * t)) ** 3, g = t => V(t + 1) / V(t) - 1, tot = t => (1 + g(t)) * (1 + p.value) - 1, X = linspace(10, 80, 70);
      let opt = 10; while (opt < 80 && tot(opt) > r.value) opt++;
      draw(f.plot, { height: 220, x: { domain: [10, 80], label: 'Age (years)', format: n0 }, y: { domain: [Math.min(0, p.value), 0.26], label: 'Growth of value in the next year', format: p0 }, legend: [{ label: 'growth of value', color: C1 }, { label: 'required return', color: C4 }], series: [{ type: 'hline', value: r.value, color: C4 }, { type: 'line', data: X.map(t => [t, tot(t)]), color: C1, width: 3 }, { type: 'points', data: [[a.value, tot(a.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Next year’s growth: <b>${p1(tot(a.value))}</b></span><span><b>${tot(a.value) > r.value ? 'Let it grow' : 'Harvest'}</b></span><span>Rotation in this model: about <b>${opt} years</b></span>`;
      explain(f.calc, [
        ['Volume now and in a year:', T`${F(V(a.value), 1)}\ \to\ ${F(V(a.value + 1), 1)}\quad(${P(g(a.value), 1)})`],
        ['With the price change:', T`(1 + ${F(g(a.value), 3)})(1 ${p.value < 0 ? '-' : '+'} ${F(Math.abs(p.value), 4)}) - 1 = ${P(tot(a.value), 1)}`],
        ['As long as it grows faster than the required return, waiting pays. If prices are temporarily low, harvest can be postponed: the trees keep growing on the stump. This is a timing option.', null],
      ]);
    }
    upd();
  }

  function vizFarm(root) {
    const f = frame(root, 'Farmland as an investment', '40 hectares at 25,000 euros each, leased to a farmer. Yearly amounts.');
    const n = slider(f.ctr, { label: 'Rent per hectare (euros)', min: 600, max: 2500, step: 50, value: 1500, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Taxes, insurance, other per hectare', min: 0, max: 600, step: 25, value: 300, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Share of debt', min: 0, max: 0.75, step: 0.05, value: 0.4, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Interest rate', min: 0.01, max: 0.1, step: 0.0025, value: 0.0425, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Cap rate required by the market', min: 0.02, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const A = 1e6, noi = 40 * (n.value - c.value), it = A * l.value * i.value, ni = noi - it, roe = ni / (A * (1 - l.value)), cap = noi / A, v = noi / k.value;
      f.plot.innerHTML = table(['', 'Euros'], [['Rent', n0(40 * n.value)], ['Taxes, insurance, other', '−' + n0(40 * c.value)], ['<b>Operating income</b>', '<b>' + n0(noi) + '</b>'], ['Interest', '−' + n0(it)], ['<b>Net income</b>', '<b>' + n0(ni) + '</b>']]);
      f.out.innerHTML = `<span>Cap rate: <b>${p2(cap)}</b></span><span>Return on equity: <b>${p2(roe)}</b></span><span>Value at the market cap rate: <b>${n0(v)}</b></span>`;
      explain(f.calc, [
        ['Cap rate = return on assets:', T`\frac{${F(noi, 0)}}{${F(A, 0)}} = ${P(cap, 2)}`],
        ['Return on equity:', T`\frac{${F(noi, 0)} - ${F(it, 0)}}{${F(A * (1 - l.value), 0)}} = ${P(roe, 2)}`],
        ['Value as a perpetuity:', T`\frac{${F(noi, 0)}}{${F(k.value, 4)}} = ${F(v, 0)}`],
        [cap > i.value ? 'The land yields more than the interest rate, so debt raises the return on equity.' : cap < i.value ? 'The land yields less than the interest rate, so debt lowers the current return on equity.' : 'Cap rate and interest are equal, so debt has no effect.', null],
      ]);
    }
    upd();
  }

  function vizMulti(root) {
    const f = frame(root, 'Two crops are better than one', 'Each year the more profitable crop is sown. Profit per hectare, normal distribution, 600 on average for the first crop.');
    const m = slider(f.ctr, { label: 'Average profit of the second crop', min: 0, max: 600, step: 25, value: 500, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of both profits', min: 25, max: 400, step: 25, value: 250, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.9, max: 0.9, step: 0.1, value: 0.2, format: n1 }, upd);
    function upd() {
      const th = s.value * Math.sqrt(2 * (1 - r.value)), d = (600 - m.value) / th, pdf = Math.exp(-d * d / 2) / Math.sqrt(2 * Math.PI), e = 600 * normCdf(d) + m.value * normCdf(-d) + th * pdf, o = e - 600;
      const fn = z => { const t = s.value * Math.sqrt(2 * (1 - z)), q = (600 - m.value) / t; return 600 * normCdf(q) + m.value * normCdf(-q) + t * Math.exp(-q * q / 2) / Math.sqrt(2 * Math.PI) - 600; };
      const X = linspace(-0.95, 0.95, 60);
      draw(f.plot, { height: 210, x: { domain: [-1, 1], label: 'Correlation of the two profits', format: n1 }, y: { domain: [0, Math.max(5, fn(-0.95) * 1.1)], label: 'Value of the choice (per hectare)', format: n0 }, series: [{ type: 'line', data: X.map(z => [z, fn(z)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, o]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Expected profit with choice: <b>${n0(e)}</b></span><span>Value of the choice: <b>${n0(o)}</b> a year</span><span>Second crop is chosen in <b>${p0(normCdf(-d))}</b> of years</span>`;
      explain(f.calc, [
        ['Volatility of the difference:', T`\theta = ${s.value}\cdot\sqrt{2(1 - (${F(r.value, 1)}))} = ${F(th, 0)}`],
        ['Distance of the averages:', T`\frac{600 - ${m.value}}{${F(th, 0)}} = ${F(d, 2)}`],
        ['Average of the better one:', T`600\cdot ${F(normCdf(d), 3)} + ${m.value}\cdot ${F(normCdf(-d), 3)} + ${F(th, 0)}\cdot ${F(pdf, 3)} = ${F(e, 0)}`],
        ['Choice is valuable if the uses are of similar profitability, volatile, and only loosely related.', null],
      ]);
    }
    upd();
  }

  function vizSmooth(root) {
    const f = frame(root, 'What appraisal does to the same asset', '60 quarters of simulated true returns (average 2%). The reported return is a mixture of the current and the previous true return.');
    const a = slider(f.ctr, { label: 'Weight of the current return (α)', min: 0.1, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'True quarterly volatility', min: 0.02, max: 0.15, step: 0.01, value: 0.08, format: p0 }, upd);
    let seed = 6; button(f, 'New random run', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), t = Array.from({ length: 61 }, () => 0.02 + s.value * normal(R)), z = t.slice(1), y = z.map((v, i) => a.value * v + (1 - a.value) * t[i]), cum = w => { let c = 100; return [[0, 100], ...w.map((v, i) => [i + 1, c *= 1 + v])]; }, A = cum(z), B = cum(y), dd = c => { let m = 0, d = 0; c.forEach(q => { m = Math.max(m, q[1]); d = Math.min(d, q[1] / m - 1); }); return d; }, ys = [...A, ...B].map(q => q[1]);
      const k = Math.sqrt(a.value ** 2 + (1 - a.value) ** 2);
      draw(f.plot, { height: 220, x: { domain: [0, 60], label: 'Quarters', format: n0 }, y: { domain: [Math.min(...ys) * 0.95, Math.max(...ys) * 1.05], label: 'Value', format: n0 }, legend: [{ label: 'true value', color: C1 }, { label: 'appraised', color: C4 }], series: [{ type: 'line', data: A, color: C1, width: 2 }, { type: 'line', data: B, color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Mean: ${p2(mean(z))} → <b>${p2(mean(y))}</b></span><span>Volatility: ${p1(sdev(z))} → <b>${p1(sdev(y))}</b></span><span>Largest fall: ${p0(dd(A))} → <b>${p0(dd(B))}</b></span>`;
      explain(f.calc, [
        ['Reported return, first quarter:', T`${F(a.value, 2)}\cdot(${P(z[0], 1)}) + ${F(1 - a.value, 2)}\cdot(${P(t[0], 1)}) = ${P(y[0], 1)}`],
        ['Difference of the averages comes only from the two ends:', T`\frac{1 - ${F(a.value, 2)}}{60}\cdot[${P(t[0], 1)} - (${P(z[59], 1)})] = ${P((1 - a.value) / 60 * (t[0] - z[59]), 3)}`],
        ['Theoretical ratio of volatilities:', T`\sqrt{${F(a.value, 2)}^2 + ${F(1 - a.value, 2)}^2} = ${F(k, 2)}`],
        ['The long-term average remains almost intact, risk visibly shrinks. Appraisal is therefore not a bad source for return, but is one for risk.', null],
      ]);
    }
    upd();
  }

  const vizMan = root => caseLab(root, 'Who smoothed it, and how?', 'Match the case to the method.', [
    ['The trader asks a friendly broker for a quotation for a rarely traded bond, and gets a pleasantly high one.', 0, '', 'Favourable mark: a biased outside indication.'],
    ['Of thirty forests, the manager has only those revalued this quarter from which they expect a rise.', 1, '', 'Selective appraisal: the timing and choice are the manager’s.'],
    ['The manager raises the volatility put into the valuation model of a bought, unlisted option.', 2, '', 'Model manipulation: a higher volatility gives a higher option value.'],
    ['In the last minute of the quarter, somebody buys a thinly traded share in which they are already heavily invested.', 3, '', 'Market manipulation: influencing the closing price.'],
    ['The appraiser does not dare to deviate much from last year’s value.', 4, '', 'Anchoring: not deliberate, still smoothing.'],
    ['The report is based on contracts that were signed eight months ago.', 4, '', 'Delay of data: nobody has done anything wrong.'],
  ], ['Favourable mark', 'Selective appraisal', 'Model manipulation', 'Market manipulation', 'Not deliberate']);

  KT.chapter({
    id: 'caia1ra/natural', level: 'C1',
    kicker: 'CAIA Level I · Real Assets',
    title: 'Natural Resources and Land',
    lead: 'An unopened mine, an empty plot and a forest have something in common: their owner decides when to act. That is why they are options. We value the right to wait, look at timber and farmland, and ask how much the fine, smooth return series of appraisals can be trusted.',
    tex: T`\text{value} = \htmlClass{c-beta}{\text{intrinsic}} + \htmlClass{c-prem}{\text{time value}}`,
    legend: [['c-beta', 'develop today'], ['c-prem', 'the right to wait']],
    story: [
      ['na-opt', '<path d="M8 54 H60 L108 14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 52 C50 50 76 34 108 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Resources as options', 'Exchange option, moneyness'],
      ['na-land', '<path d="M8 54 H112" stroke="currentColor" stroke-width="4"/><path d="M64 54 V32 L82 18 L100 32 V54" fill="none" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="5 4"/>', 'Undeveloped land', 'Binomial value, biased index'],
      ['na-farm', '<path d="M30 56 V40 M18 42 L30 10 L42 42 Z" fill="var(--hero-accent)" stroke="var(--hero-accent)" stroke-width="4"/><path d="M62 54 H112 M66 44 H108 M72 34 H102" stroke="currentColor" stroke-width="5"/>', 'Timber and farmland', 'Harvest timing, cap rate'],
      ['na-smooth', '<path d="M8 40 L24 20 L38 50 L54 14 L70 48 L86 12 L110 36" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 40 C40 30 70 34 110 24" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Smoothed returns', 'Appraisals, stale prices'],
    ],
    secs: [
      ['na-theory', 'Theory', 'Theory: the right to wait', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Real asset</b><p>Directly creates consumption: land, forest, ore, building.</p></div>
<div><b>Natural resource</b><p>Real asset with little or no human alteration.</p></div>
<div><b>Exchange option</b><p>Right to exchange one risky asset for another.</p></div>
<div><b>Perpetual option</b><p>American option without expiry.</p></div>
<div><b>Moneyness</b><p>Here: benefit of development divided by its cost.</p></div>
<div><b>Rotation</b><p>Time from planting to harvesting of timber.</p></div>
<div><b>Cap rate</b><p>Operating income divided by value.</p></div>
<div><b>Smoothing</b><p>Reported returns fluctuate less than true ones.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1985 the economist <b>Sheridan Titman</b> asked why valuable city-centre plots were used as car parks. His answer: the owner is not lazy but waits, because an empty plot contains the option of a building not yet known, while a finished building is one single, exercised choice. In the same year <b>Michael Brennan</b> and <b>Eduardo Schwartz</b> valued a copper mine that can be opened, closed and abandoned. This became the science of <i>real options</i>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>You have an apple tree. Today the apple would bring a profit of one euro. Tomorrow perhaps three, perhaps nothing, but if nothing, you do not have to pick it. Whoever picks today, throws away the chance of tomorrow. <b>It is therefore not enough that development is profitable: it must be so profitable that waiting is no longer worth anything.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The decision can be postponed.</b> If the lease expires or a competitor is quicker, waiting loses its value.</p>
<p><b>2. Development cannot be undone.</b> If it could be sold back at cost, we would not have to be careful.</p>
<p><b>3. Price and cost are both uncertain.</b> Their relation counts too, not only their volatility.</p>
<p><b>4. Reported values follow true ones only with a delay.</b> Therefore risk must be read with suspicion.</p>
</div>`],
      ['na-opt', 'Resources', 'Natural resources as exchange options', T`
<deal exch>
<p>Since both what we give and what we receive have fluctuating prices, a mine is not an ordinary call with a fixed strike but an <b>exchange option</b>. Its value grows with both volatilities and falls with their correlation.</p>
<viz money>
<h3>Why not immediately, if it is profitable?</h3>
<viz wait>
<ul>
<li><b>Low-hanging fruit principle:</b> first we develop what brings the most compared with its cost: rich ore, easy access, friendly authorities.</li>
<li><b>Risk of a deep-in-the-money resource:</b> almost only the price of the commodity.</li>
<li><b>Risk of an out-of-the-money resource:</b> also costs, interest rates, technology, regulation, as development is far away.</li>
<li><b>Pure play is rare:</b> mineral rights are often owned by the state or leased, and companies also extract, refine and trade. Partnerships owning mineral rights come closest, but their listed units move with the share market, too.</li>
</ul>`],
      ['na-land', 'Land', 'Undeveloped land', T`
<p><b>Land banking:</b> purchase of plots for later development or sale. Value also depends on how far the plot has come:</p>
<table class="t"><tr><th>Stage</th><th>What is ready?</th><th>What is missing?</th></tr>
<tr><td>Paper lot</td><td>zoning approval</td><td>streets, utilities</td></tr>
<tr><td>Blue top lot</td><td>rough grading, drainage, development fees due so far</td><td>final infrastructure</td></tr>
<tr><td>Finished lot</td><td>everything; construction can begin</td><td>building permit fee</td></tr></table>
<viz binom>
<p>The method: (1) from the price of finished houses we compute the <b>risk-neutral probability</b>; (2) with it we weight the payoffs of the land, where a loss is replaced by zero. It gives a value without having to know anybody’s true forecasts or risk aversion.</p>
<h3>Expected return and a reversed bias</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Expected return of land</span>$$E(R_l) = P_d\,E(R_d) + (1 - P_d)\,E(R_{nd})$$</div></div>
<viz neg>
<p>Land has no current income, has high carrying costs, and is as risky as a long option: large gains and long, dull years. Systematic risk is therefore higher than that of finished property.</p>`],
      ['na-farm', 'Timber, farmland', 'Timberland and farmland', T`
<viz timber>
<table class="t"><tr><th></th><th>Timberland</th><th>Farmland</th></tr>
<tr><td>Harvest</td><td>can be postponed by years</td><td>within a few weeks, every year</td></tr>
<tr><td>Income</td><td>rare, large</td><td>steady rent</td></tr>
<tr><td>Who manages it?</td><td>TIMO for institutions, or timber REIT</td><td>lessee farmer, cooperative, company</td></tr>
<tr><td>Advantages</td><td>diversification, timing option, some inflation protection</td><td>inflation protection, diversification, limited supply</td></tr>
<tr><td>Disadvantages</td><td>cyclical demand (housing), long horizon with technological and regulatory change, illiquidity</td><td>illiquidity and natural disasters, high transaction costs, agency and political risk</td></tr>
<tr><td>Listed access</td><td>companies, funds, REITs, lumber futures</td><td>agribusiness shares and funds, farmland REITs, crop futures</td></tr></table>
<p>Lumber or wheat futures give exposure to the <i>product</i>, not to the land: the two can diverge considerably.</p>
<viz farm>
<h3>Row crops, permanent crops, and the value of choice</h3>
<p><b>Row cropland</b> is sown every year (wheat, maize, cotton): flexible. <b>Permanent cropland</b> has vines and trees (grapes, nuts, apples): higher income, but tied for years.</p>
<viz multi>
<p>Demand is driven by population, wealth (more meat needs more feed) and biofuels; supply by yields, infrastructure and the cultivated area.</p>`],
      ['na-smooth', 'Smoothing', 'Can we believe an appraised price?', T`
<viz smooth>
<h3>Four sources of delay</h3>
<ul><li>Between agreement and closing of a deal months pass, and the price becomes public only afterwards.</li>
<li>The composition of transactions changes: at the beginning of a downturn mostly the good properties are sold.</li>
<li>Managers may choose when and what should be appraised.</li>
<li>Rents and maintenance contracts themselves follow the market late.</li></ul>
<viz manage>
<h3>Formulas for stale prices</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Reported return</span>$$r^*_{t} = \alpha r_{t} + (1-\alpha) r_{t-1}$$</div><div class="fcard"><span class="flabel">Average</span>$$u^* = u + \frac{1-\alpha}{T}(r_0 - r_T)$$</div><div class="fcard"><span class="flabel">Average of N periods</span>$$\sigma^* = \frac{\sigma}{\sqrt N}$$</div></div>
<p><b>Mean:</b> almost correct in a long sample. <b>Volatility and correlation:</b> underestimated, often strongly. In the financial crisis listed real estate shares lost more than two thirds of their value from early 2007, whereas the appraisal index began to fall noticeably only in the second half of 2008 and lost about a quarter.</p>
<h3>Which one is right?</h3>
<p>Perhaps market prices exaggerate, because they are also moved by the mood of the share market (<b>contagion</b>); perhaps appraisals hide what has happened. Fair value is defined as a price between parties under no pressure, so an appraiser <i>deliberately</i> ignores part of the panic. A careful analyst looks at both, and does not write the lower volatility into the optimiser.</p>
<p><b>Historical returns (2000–2018, quarterly):</b> timberland and farmland indices show low volatility, high Sharpe ratio, small drawdowns, and a strong autocorrelation at the fourth lag: they are typically revalued once a year. These are fingerprints of appraisal, not proofs of low risk.</p>
<p>See also: <a href="#/cfa1alt/resources">Natural Resources</a> at CFA Level I.</p>`],
      ['na-prac', 'In practice', 'How is it done in practice? Buying a forest', T`
<ol class="steps">
<li><b>Aim</b><span class="who">pension fund</span><p>80 million for 15 years, with low dependence on shares.</p></li>
<li><b>Manager</b><span class="who">TIMO</span><p>Offers a pine forest of 9,000 hectares in three age groups.</p></li>
<li><b>Measuring</b><span class="who">forester</span><p>Sampling on plots, checked by laser scanning from the air: 1.6 million cubic metres.</p></li>
<li><b>Value</b><p>Three sources: biological growth (about 60% of the expected return), price of wood, price of land.</p></li>
<li><b>Options</b><p>Postponed harvest; 300 hectares near the town may be sold as building plots; carbon credits.</p></li>
<li><b>Risks</b><p>Fire and storm: 0.3% of the stand a year, partly insured. A new sawmill 40 km away reduces transport costs.</p></li>
<li><b>Risk in the model</b><span class="who">risk manager</span><p>Appraised volatility 5%, corrected for smoothing 12%. The latter goes into the optimiser.</p></li>
<li><b>Contract</b><p>Fee on the basis of independent appraisal every year, with the appraiser changed every three years.</p></li>
</ol>`],
    ],
    deals: {
      exch: { w: 740, h: 170, aria: 'Development of a mineral right as an exchange', nodes: { A: { x: 120, y: 80, label: 'What we give', sub: 'right, fuel, machines, labour', kind: 'bank', w: 210 }, B: { x: 370, y: 80, label: 'Owner of the right', sub: 'decides when', kind: 'me', w: 150 }, C: { x: 625, y: 80, label: 'What we receive', sub: 'gold, oil, copper', kind: 'mkt', w: 180 } }, edges: [{ from: 'A', to: 'B', label: 'cost', color: 'c2' }, { from: 'B', to: 'C', label: 'extraction', color: 'c3' }], caption: 'Both sides have changing prices. The option is exercised by starting the extraction.' },
    },
    viz: { money: vizMoney, wait: vizWait, binom: vizBinom, neg: vizNeg, timber: vizTimber, farm: vizFarm, multi: vizMulti, smooth: vizSmooth, manage: vizMan },
    qa: [
      ['Why is a natural resource rather an exchange option than an ordinary call option? What determines its volatility?', 'Developing it means giving fuel, machinery, labour and the right itself for a commodity, and the prices of both sides are uncertain, so there is no fixed strike price. The relevant volatility depends on the volatility of what is received, the volatility of what is given, and their correlation. Higher correlation makes the difference less volatile and the option less valuable.', ['uncertain cost', 'two volatilities', 'correlation']],
      ['Why should an in-the-money development option not always be exercised?', 'Exercise gives intrinsic value, but gives up time value. While we wait, a favourable change is ours in full, whereas in the case of an unfavourable one we do not have to develop. It is worth exercising only when moneyness is so high that time value is zero, that is, waiting would cost more in lost income than what the flexibility is worth.', ['time value lost', 'asymmetry', 'threshold above 1']],
      ['Explain the negative survivorship bias of indices of undeveloped land.', 'The database contains land that is still undeveloped. Successful plots are developed and leave it, together with their high returns. What remains is typically land whose option did not become valuable, so the index understates the return of land investments. With funds the direction is the opposite, because there failures disappear.', ['winners leave', 'understated return', 'opposite of funds']],
      ['Compare timberland and farmland with regard to timing of the harvest, income and risk.', 'Timber can be left to grow for years if prices are low, which is a valuable timing option, but income is rare and the long horizon carries technological and regulatory risk. Farmland must be harvested yearly within a few weeks, gives a steady rent, and has a choice among crops. Both are illiquid; farmland run by others also carries agency risk and both carry political risk.', ['timing option', 'rent', 'agency and political risk']],
      ['How do stale prices affect the estimated mean, volatility and correlation?', 'The mean differs only by the partial weights of the first and last return, an error that disappears as the sample grows. Volatility is underestimated, because averaging of several periods dampens fluctuations: with N equal weights by the square root of N. Correlation with market-priced assets is underestimated, too, so diversification seems better than it is.', ['mean nearly correct', 'volatility down', 'correlation down']],
    ],
    probs: [
      ['Value of land', 'Finished houses cost 300 thousand today; in a year they cost 420 (good) or 240 (bad). Building cost is 330 or 270. Riskless rate zero. Value of the plot? And if the cost is fixed at its risk-neutral expected value?', [
        ['Probability', T`$$p = \frac{300 - 240}{420 - 240} = \tfrac13$$`],
        ['Value', T`$$\tfrac13\cdot(420 - 330) + \tfrac23\cdot 0 = 30$$`],
        ['Fixed cost', T`$$\tfrac13\cdot 330 + \tfrac23\cdot 270 = 290,\qquad \tfrac13\cdot(420 - 290) = 43.3$$`],
        ['Lesson', 'A lower correlation between cost and price increases the value of land.']]],
      ['Bias of an index', '12% of plots are developed in a year with a return of 40%; the rest earn 2%. Return on all land and the bias?', [
        ['All land', T`$$0.12\cdot 40\% + 0.88\cdot 2\% = 6.56\%$$`],
        ['Bias', T`$$2\% - 6.56\% = -4.56\%$$`]]],
      ['Farmland', '60 hectares at 20,000 euros; rent 1,100 per hectare; taxes and other costs 200 per hectare; 50% debt at 4%. Cap rate, return on equity, and value if the market demands 4%?', [
        ['Operating income', T`$$60\cdot(1100 - 200) = 54\,000$$`],
        ['Cap rate', T`$$54\,000/1\,200\,000 = 4.5\%$$`],
        ['Return on equity', T`$$\frac{54\,000 - 24\,000}{600\,000} = 5.0\%$$`],
        ['Value', T`$$54\,000/0.04 = 1\,350\,000$$`]]],
      ['Stale return', 'True quarterly returns are 6%, −8%, 3%. With a weight of 0.4 on the current one, what is reported for the second and third quarters?', [
        ['Second', T`$$0.4\cdot(-8\%) + 0.6\cdot 6\% = 0.4\%$$`],
        ['Third', T`$$0.4\cdot 3\% + 0.6\cdot(-8\%) = -3.6\%$$`],
        ['Lesson', 'The large fall appears later and halved.']]],
      ['How many periods?', 'An appraisal index shows a volatility of 7%, a market-price index of the same assets 14%. With equal weights, how many periods are averaged? What would it be with 12.1%?', [
        ['Formula', T`$$N = (\sigma/\sigma^*)^2 = (14/7)^2 = 4$$`],
        ['Second case', T`$$(12.1/7)^2 \approx 3$$`]]],
    ],
    mcq: [
      ['Compared with an ordinary call option, the strike price of a mineral right is:', ['uncertain, as development cost changes', 'zero', 'set by an exchange', 'equal to the riskless rate'], 0, 'Whoever opens the mine pays the costs of the day. With an ordinary option the strike is fixed in the contract.'],
      ['If the correlation between the price of a resource and its development cost rises, the value of the right:', ['falls', 'rises', 'does not change', 'becomes equal to its intrinsic value plus the cost'], 0, 'The spread is less volatile.'],
      ['A development option should be exercised when:', ['its time value is zero', 'it is at the money', 'its intrinsic value is zero', 'its volatility is greatest'], 0, 'As long as waiting is worth something, exercise throws this value away. It is only sensible deep in the money.'],
      ['Deposits that are cheapest to extract are developed first. This is the principle of:', ['low-hanging fruit', 'contagion', 'anchoring', 'rotation'], 0, 'Whatever is easiest to reach is used first. What remains is more expensive, so costs rise over time.'],
      ['A plot approved for development, but without streets and utilities:', ['paper lot', 'finished lot', 'blue top lot', 'permanent lot'], 0, 'It exists as a building plot only on paper. A finished lot has streets and connections, a blue top lot has been levelled.'],
      ['Finished houses: 100 today, 130 or 90 in a year; riskless rate 0. Risk-neutral probability of the good state:', ['25%', '33%', '50%', '75%'], 0, '(100 − 90) / (130 − 90).'],
      ['A price index of land that has remained undeveloped, compared with all land investments, typically:', ['understates returns', 'overstates returns', 'is unbiased', 'overstates volatility'], 0, 'Land whose price rose particularly strongly was developed and removed from the index. What is left are the weaker plots.'],
      ['An institution whose job is to manage forests for pension funds:', ['TIMO', 'MLP', 'GSE', 'ETF'], 0, 'Timber investment management organisations look for, buy and manage forests on behalf of institutions.'],
      ['Which is row cropland?', ['maize field', 'vineyard', 'apple orchard', 'walnut grove'], 0, 'Maize is sown and harvested anew every year. Vines and trees are permanent crops.'],
      ['Farmland earns 90,000 a year after operating expenses, and the market cap rate is 4.5%. Its value:', ['2.0 million', '4.05 million', '0.4 million', '1.35 million'], 0, '90,000 / 0.045.'],
      ['Reported returns are a simple average of the last four true returns. Reported volatility is:', ['half of the true one', 'a quarter of the true one', 'equal to the true one', 'twice the true one'], 0, 'Averaging n independent returns divides volatility by √n: √4 = 2.'],
      ['Raising the volatility input of an unlisted long option’s model so that a better result is reported is:', ['model manipulation', 'favourable mark', 'selective appraisal', 'market manipulation'], 0, 'A favourable mark would be a flattering price quoted by a friendly dealer. Here an input of the own model is changed.'],
    ],
    sum: {
      formulas: [['option value', 'intrinsic value + time value', ''], ['risk-neutral probability', T`$p = \frac{S - S_d}{S_u - S_d}$`, 'riskless rate zero'], ['return of land', T`$P_d E(R_d) + (1-P_d)E(R_{nd})$`, ''], ['cap rate', T`$\text{operating income}/\text{value}$`, 'before financing costs'], ['stale return', T`$r^*_t = \alpha r_t + (1-\alpha)r_{t-1}$`, ''], ['smoothed volatility', T`$\sigma/\sqrt N$`, 'equal weights, no autocorrelation']],
      mistakes: [['Profitable, so let us start today.', 'The time value of waiting must also be earned.'], ['Low volatility = low risk.', 'With appraised values it is mostly smoothing.'], ['Survivorship bias always overstates.', 'With undeveloped land it understates.'], ['Wheat futures = farmland.', 'Product and land may diverge.']],
      terms: [['pure play', 'vehicle with exposure only to the desired asset'], ['mineral rights', 'right to extract what is below the surface'], ['land banking', 'purchase of plots for later development'], ['anchoring', 'insisting on an earlier value'], ['agency risk', 'risk of the agent acting against the owner’s interest'], ['political risk', 'risk of changes in government policy'], ['contagion', 'spreading of market movements to other markets']],
      goals: [['Resources as options', '<a href="#na-opt">Part 1</a>, T1–T2'], ['Land: valuation, returns', '<a href="#na-land">Part 2</a>, T3, P1–P2'], ['Timber and farmland', '<a href="#na-farm">Part 3</a>, T4, P3'], ['Smoothing and stale prices', '<a href="#na-smooth">Part 4</a>, T5, P4–P5']],
      note: 'First chapter of the real assets topic of CAIA Level I. Previous: <a href="#/caia1in/alpha">Alpha, Beta, and Hypothesis Testing</a>. Next: <a href="#/caia1ra/commodities">Commodities</a>.',
    },
    defs: { El: ['Expected return of land', ''], Pd: ['Probability of development', ''], Ed: ['Expected return if developed', ''], En: ['Expected return if not developed', ''], rs: ['Reported (stale) return', ''], r: ['True return in the period', ''], r1: ['True return of the previous period', ''], al: ['Weight of the current true return', ''], us: ['Average of reported returns', ''], u: ['Average of true returns', ''], TT: ['Number of periods', ''], r0: ['True return before the first period', ''], rT: ['True return of the last period', ''], ss: ['Reported volatility', ''], s: ['True volatility', ''], N: ['Number of averaged periods', ''], p: ['Risk-neutral probability of the good state', ''], S: ['Present price', ''], Su: ['Price in the good state', ''], Sd: ['Price in the bad state', ''], th: ['Volatility of the difference of two profits', ''] },
    symbols: [['E(R_l)', 'El'], ['P_d', 'Pd'], ['E(R_d)', 'Ed'], ['E(R_{nd})', 'En'], ['r^*_{t}', 'rs'], ['r^*_t', 'rs'], ['r_{t}', 'r'], ['r_t', 'r'], ['r_{t-1}', 'r1'], ['\\alpha', 'al'], ['u^*', 'us'], ['u', 'u'], ['T', 'TT'], ['r_0', 'r0'], ['r_T', 'rT'], ['\\sigma^*', 'ss'], ['\\sigma', 's'], ['N', 'N'], ['p', 'p'], ['S', 'S'], ['S_u', 'Su'], ['S_d', 'Sd'], ['\\theta', 'th']],
    terms: [['TIMO', 'Timberland investment management organisation.'], ['intrinsic value', 'Value if exercised immediately, at least zero.'], ['risk-neutral probability', 'Probability that makes today’s price equal to the expected discounted value.'], ['autocorrelation', 'Relation of a series to its own past.'], ['carbon credits', 'Certificates for greenhouse gas not emitted or bound.'], ['REIT', 'Real estate investment trust: usually listed company distributing its rental income.']],
  });
})();
