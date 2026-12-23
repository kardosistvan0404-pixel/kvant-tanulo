/* CFA Level III · Derivatives · Options Strategies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, table, caseLab, F, P, FP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, normCdf, normPdf } = KT.tools;
  /* Black–Scholes–Merton without dividends */
  function bs(S, K, t, v, r = 0.02) {
    if (t <= 1e-9) return { c: Math.max(0, S - K), p: Math.max(0, K - S), dc: S > K ? 1 : 0, dp: S < K ? -1 : 0, g: 0, th: 0, ve: 0 };
    const q = v * Math.sqrt(t), d1 = (Math.log(S / K) + (r + v * v / 2) * t) / q, d2 = d1 - q, D = Math.exp(-r * t), c = S * normCdf(d1) - K * D * normCdf(d2);
    return { c, p: c - S + K * D, dc: normCdf(d1), dp: normCdf(d1) - 1, g: normPdf(d1) / (S * q), th: (-S * normPdf(d1) * v / (2 * Math.sqrt(t)) - r * K * D * normCdf(d2)) / 365, ve: S * normPdf(d1) * Math.sqrt(t) / 100 };
  }
  const V0 = 0.3, T0 = 0.25;
  const val = (legs, S, t, v) => legs.reduce((a, l) => a + l.n * (l.k === 's' ? S : bs(S, l.X, t, v)[l.k]), 0);
  const del = (legs, S, t, v) => legs.reduce((a, l) => a + l.n * (l.k === 's' ? 1 : bs(S, l.X, t, v)[l.k === 'c' ? 'dc' : 'dp']), 0);
  const signed = (x, d = 2) => FP(x, d), hs = KT.tools.sp(n2);

  const STR = [
    ['Synthetic forward', (a, b) => [{ n: 1, k: 'c', X: 100 }, { n: -1, k: 'p', X: 100 }], 'Long call + short put with the same strike: behaves like a forward.'],
    ['Covered call', (a, b) => [{ n: 1, k: 's' }, { n: -1, k: 'c', X: b }], 'We give up the upside above the strike for premium income.'],
    ['Protective put', (a, b) => [{ n: 1, k: 's' }, { n: 1, k: 'p', X: a }], 'Insurance: loss is limited, the upside is reduced only by the premium.'],
    ['Collar', (a, b) => [{ n: 1, k: 's' }, { n: 1, k: 'p', X: a }, { n: -1, k: 'c', X: b }], 'The sold call finances the put: both tails are cut off.'],
    ['Bull call spread', (a, b) => [{ n: 1, k: 'c', X: a }, { n: -1, k: 'c', X: b }], 'Moderate rise expected; both gain and loss are limited.'],
    ['Bear put spread', (a, b) => [{ n: 1, k: 'p', X: b }, { n: -1, k: 'p', X: a }], 'Moderate fall expected.'],
    ['Long straddle', () => [{ n: 1, k: 'c', X: 100 }, { n: 1, k: 'p', X: 100 }], 'A large move, in either direction.'],
    ['Short straddle', () => [{ n: -1, k: 'c', X: 100 }, { n: -1, k: 'p', X: 100 }], 'Calm market expected; unlimited loss.'],
    ['Cash-secured put', a => [{ n: -1, k: 'p', X: a }], 'We are paid for being ready to buy lower.'],
  ];
  const legName = l => (l.n > 0 ? 'long ' : 'short ') + (l.k === 's' ? 'share' : (l.k === 'c' ? 'call ' : 'put ') + l.X);

  function vizBuild(root) {
    const f = frame(root, 'Nine strategies on one stage', 'Share price today: 100. Options for 3 months, volatility 30%, interest 2%.');
    const s = slider(f.ctr, { label: 'Strategy', min: 0, max: STR.length - 1, step: 1, value: 1, format: v => STR[v][0] }, upd);
    const a = slider(f.ctr, { label: 'Lower strike', min: 80, max: 100, step: 1, value: 95, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Upper strike', min: 100, max: 120, step: 1, value: 107, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Months until expiry (dashed curve)', min: 0.25, max: 3, step: 0.25, value: 1.5, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Share price', min: 60, max: 140, step: 1, value: 112, format: n0 }, upd);
    function upd() {
      const q = STR[s.value], L = q[1](a.value, b.value), c0 = val(L, 100, T0, V0), prof = x => val(L, x, 0, V0) - c0, X = linspace(60, 140, 160), Y = X.map(prof), lo = Math.min(...Y), hi = Math.max(...Y), be = [];
      for (let i = 1; i < X.length; i++) if (Y[i - 1] * Y[i] < 0) be.push(X[i - 1] + (X[i] - X[i - 1]) * Y[i - 1] / (Y[i - 1] - Y[i]));
      draw(f.plot, { height: 240, x: { domain: [60, 140], label: 'Share price', format: n0 }, y: { domain: [Math.min(lo, -5) - 3, Math.max(hi, 5) + 3], label: 'Profit', format: n0 }, legend: [{ label: 'at expiry', color: C1 }, { label: 'before', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, val(L, x, t.value / 12, V0) - c0]), color: C3, width: 2, dash: '5 4' }, { type: 'points', data: [[e.value, prof(e.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span><b>${q[0]}.</b> ${q[2]}</span><span>Profit at expiry: <b>${hs(prof(e.value))}</b></span><span>Break-even: <b>${be.map(x => F(x, 2)).join(' and ') || '–'}</b></span>`;
      explain(f.calc, [
        ['Legs: ' + L.map(l => legName(l) + (l.k === 's' ? '' : ' (premium ' + F(bs(100, l.X, T0, V0)[l.k], 2) + ')')).join(', ') + '. Net cost:', T`${L.map((l, i) => (l.n > 0 ? (i ? '+' : '') : '-') + F(l.k === 's' ? 100 : bs(100, l.X, T0, V0)[l.k], 2)).join(' ')} = ${F(c0, 2)}`],
        [`Value at expiry with ${e.value}:`, T`${L.map((l, i) => (l.n > 0 ? (i ? '+' : '') : '-') + F(l.k === 's' ? e.value : bs(e.value, l.X, 0, V0)[l.k], 0)).join(' ')} = ${F(val(L, e.value, 0, V0), 2)}`],
        ['Profit = value − net cost (the financing cost of the premium is neglected):', T`${F(val(L, e.value, 0, V0), 2)} - ${c0 < 0 ? '(' + F(c0, 2) + ')' : F(c0, 2)} = ${signed(prof(e.value))}`],
      ]);
    }
    upd();
  }

  function vizGreeks(root) {
    const f = frame(root, 'Delta, gamma, theta, vega', 'Call and put with a strike of 100.');
    const S = slider(f.ctr, { label: 'Share price', min: 70, max: 130, step: 1, value: 100, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Days until expiry', min: 5, max: 360, step: 5, value: 90, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const g = bs(S.value, 100, t.value / 365, v.value), X = linspace(70, 130, 120), y = x => bs(x, 100, t.value / 365, v.value);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [70, 130], label: 'Share price', format: n0 }, y: { domain: [-1, 1], label: 'Delta', format: n1 }, legend: [{ label: 'call delta', color: C1 }, { label: 'put delta', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, y(x).dc]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, y(x).dp]), color: C2, width: 3 }, { type: 'vline', value: S.value, color: C3 }] });
      f.out.innerHTML = `<span>Call <b>${F(g.c, 2)}</b>, put <b>${F(g.p, 2)}</b></span><span>Delta: <b>${F(g.dc, 2)} / ${F(g.dp, 2)}</b></span><span>Gamma: <b>${F(g.g, 3)}</b></span><span>Vega (1 point): <b>${F(g.ve, 3)}</b></span><span>Theta of the call (a day): <b>${F(g.th, 3)}</b></span>`;
      const n = bs(S.value + 2, 100, t.value / 365, v.value);
      explain(f.calc, [
        ['The share rises by 2. With delta alone, the call rises by:', T`${F(g.dc, 3)}\cdot 2 = ${F(2 * g.dc, 2)}`],
        ['With gamma, too:', T`${F(2 * g.dc, 2)} + \frac{1}{2}\cdot ${F(g.g, 4)}\cdot 2^2 = ${F(2 * g.dc + 2 * g.g, 2)}`],
        ['Really:', T`${F(n.c, 2)} - ${F(g.c, 2)} = ${F(n.c - g.c, 2)}`],
        ['Volatility rises by 5 points, approximately:', T`5\cdot ${F(g.ve, 3)} = ${F(5 * g.ve, 2)}`],
        ['Gamma and theta are largest near the strike shortly before expiry.', null],
      ]);
    }
    upd();
  }

  function vizDelta(root) {
    const f = frame(root, 'The same delta in three ways', 'A thousand shares, today’s price 100. How much equity exposure is left?');
    const k = slider(f.ctr, { label: 'Put strike', min: 80, max: 110, step: 1, value: 95, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Call strike', min: 90, max: 120, step: 1, value: 105, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Price changes to', min: 70, max: 130, step: 1, value: 90, format: n0 }, upd);
    function upd() {
      const PP = [{ n: 1, k: 's' }, { n: 1, k: 'p', X: k.value }], CC = [{ n: 1, k: 's' }, { n: -1, k: 'c', X: c.value }], dp = del(PP, 100, T0, V0), dc = del(CC, 100, T0, V0), X = linspace(70, 130, 100);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [70, 130], label: 'Share price', format: n0 }, y: { domain: [0, 1.05], label: 'Delta of the position', format: n1 }, legend: [{ label: 'share + put', color: C1 }, { label: 'share − call', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, del(PP, x, T0, V0)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, del(CC, x, T0, V0)]), color: C2, width: 3 }, { type: 'vline', value: s.value, color: C3 }] });
      f.out.innerHTML = `<span>Protective put today: <b>${F(dp, 2)}</b></span><span>Covered call today: <b>${F(dc, 2)}</b></span><span>At ${s.value}: <b>${F(del(PP, s.value, T0, V0), 2)}</b> and <b>${F(del(CC, s.value, T0, V0), 2)}</b></span>`;
      explain(f.calc, [
        ['Share + put:', T`1 + (${F(dp - 1, 2)}) = ${F(dp, 2)}`],
        ['The same with forwards: sell forward this many of 1,000 shares:', T`1000\cdot(1 - ${F(dp, 2)}) = ${F(1000 * (1 - dp), 0)}`],
        ['Share − call:', T`1 - ${F(1 - dc, 2)} = ${F(dc, 2)}`],
        ['Equal delta means equal behaviour only for a small move today. If the price falls, the protective put becomes more defensive by itself, and the covered call does the opposite; the delta of the forward version stays.', null],
      ]);
    }
    upd();
  }

  function vizCal(root) {
    const f = frame(root, 'Calendar spread: selling time', 'We sell a 1-month call and buy a 4-month call. Value on the expiry of the near one.');
    const k = slider(f.ctr, { label: 'Common strike', min: 90, max: 115, step: 1, value: 102, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility a month later', min: 0.15, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Share price then', min: 70, max: 130, step: 1, value: 101, format: n0 }, upd);
    function upd() {
      const n = bs(100, k.value, 1 / 12, V0).c, l = bs(100, k.value, 4 / 12, V0).c, c0 = l - n, g = x => bs(x, k.value, 3 / 12, v.value).c - Math.max(0, x - k.value) - c0, X = linspace(70, 130, 120);
      draw(f.plot, { height: 220, x: { domain: [70, 130], label: 'Share price a month later', format: n0 }, y: { domain: [Math.min(-5, ...X.map(g)), Math.max(5, ...X.map(g)) + 0.5], label: 'Profit', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, g(s.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Initial cost: <b>${F(c0, 2)}</b></span><span>Profit: <b>${hs(g(s.value))}</b></span>`;
      explain(f.calc, [
        ['Cost: long premium − short premium:', T`${F(l, 2)} - ${F(n, 2)} = ${F(c0, 2)}`],
        ['A month later the remaining call is worth, and we pay out on the expired one:', T`${F(bs(s.value, k.value, 0.25, v.value).c, 2)} - ${F(Math.max(0, s.value - k.value), 2)} - ${F(c0, 2)} = ${signed(g(s.value))}`],
        ['Near the strike the short-dated one decays faster: that is our profit. A large move is bad, a rise in volatility good. The short calendar spread is the reverse.', null],
      ]);
    }
    upd();
  }

  function vizStrad(root) {
    const f = frame(root, 'Straddle: how large a move is needed?', 'Three-month at-the-money call and put, price 100.');
    const v = slider(f.ctr, { label: 'Implied volatility at purchase', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Implied volatility after the news', min: 0.1, max: 0.6, step: 0.01, value: 0.38, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Expected move by expiry', min: 0, max: 0.3, step: 0.01, value: 0.14, format: p0 }, upd);
    function upd() {
      const A = bs(100, 100, T0, v.value), B = bs(100, 100, T0, w.value), c = A.c + A.p, d = B.c + B.p, X = linspace(60, 140, 120);
      draw(f.plot, { height: 220, x: { domain: [60, 140], label: 'Share price at expiry', format: n0 }, y: { domain: [-26, 40], label: 'Profit', format: n0 }, legend: [{ label: 'bought before the news', color: C1 }, { label: 'after it', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, Math.abs(x - 100) - c]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, Math.abs(x - 100) - d]), color: C2, width: 3 }, { type: 'vline', value: 100 * (1 + e.value), color: C3 }, { type: 'vline', value: 100 * (1 - e.value), color: C3 }] });
      f.out.innerHTML = `<span>Price: <b>${F(c, 2)}</b> → <b>${F(d, 2)}</b></span><span>Profit with the expected move: <b>${hs(100 * e.value - c)}</b> → <b>${hs(100 * e.value - d)}</b></span>`;
      explain(f.calc, [
        ['Break-even points before the news:', T`100 \pm ${F(c, 2)}:\quad ${F(100 - c, 2)}\ \text{and}\ ${F(100 + c, 2)}`],
        ['Vega estimates the price change (two options):', T`2\cdot ${F(A.ve, 3)}\cdot (${F(100 * (w.value - v.value), 0)}) = ${F(2 * A.ve * 100 * (w.value - v.value), 2)}\quad(\text{really: }${F(d - c, 2)})`],
        ['It is not enough to expect a large move: it must be larger than the one already in the price.', null],
      ]);
    }
    upd();
  }

  function vizSkew(root) {
    const f = frame(root, 'Volatility smile, skew, and risk reversal', 'Implied volatility by strike for 3-month options. Price 100.');
    const k = slider(f.ctr, { label: 'Steepness of the skew', min: 0, max: 0.6, step: 0.05, value: 0.3, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'Curvature (smile)', min: 0, max: 2, step: 0.1, value: 0.6, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Usual difference of volatility (put 90 − call 110)', min: 0, max: 0.12, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const iv = x => { const m = Math.log(x / 100); return Math.max(0.08, 0.25 - k.value * m + q.value * m * m); }, a = iv(90), b = iv(110), X = linspace(75, 125, 80), P0 = bs(100, 90, T0, a), C0 = bs(100, 110, T0, b), d = C0.dc - P0.dp, gap = a - b;
      draw(f.plot, { height: 220, x: { domain: [75, 125], label: 'Strike', format: n0 }, y: { domain: [0.1, 0.52], label: 'Implied volatility', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, iv(x)]), color: C1, width: 3 }, { type: 'points', data: [[90, a]], color: C2, r: 7 }, { type: 'points', data: [[110, b]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Put 90: <b>${p1(a)}</b>, call 110: <b>${p1(b)}</b></span><span>Difference: <b>${p1(gap)}</b></span><span><b>${gap > h.value + 0.005 ? 'Long risk reversal' : gap < h.value - 0.005 ? 'Short risk reversal' : 'No trade'}</b></span>`;
      explain(f.calc, [
        ['Compared to usual:', T`${P(gap, 1)} - ${P(h.value, 1)} = ${P(gap - h.value, 1)}`],
        ['If puts are too expensive compared to calls: sell the put, buy the call (long risk reversal). Net premium:', T`${F(C0.c, 2)} - ${F(P0.p, 2)} = ${F(C0.c - P0.p, 2)}`],
        ['This would also be a bet on the share. Its delta:', T`${F(C0.dc, 2)} - (${F(P0.dp, 2)}) = ${F(d, 2)}`],
        [`So for options on 1,000 shares we sell ${n0(1000 * d)} shares: delta hedge. It has to be adjusted from time to time.`, null],
      ]);
    }
    upd();
  }

  const vizPick = root => caseLab(root, 'Which strategy suits it?', 'Goal and view first, tool second.', [
    ['I hold the share, need cash, and expect a slightly falling or flat price.', 0, ''],
    ['I would like to buy, but only 5% lower, and get paid for waiting.', 1, '', 'Risk: the price falls far below, or runs away.'],
    ['Selling is not possible because of tax; I am afraid of a fall and do not want to pay.', 2, ''],
    ['A court decision comes next week: the share leaps or crashes. Volatility is still cheap.', 3, ''],
    ['I expect a moderate rise and want to spend little.', 4, ''],
    ['I expect a calm month; my view of the longer term is positive.', 5, ''],
    ['A short-term shock threatens; I hold the share for the long term and want full upside.', 6, ''],
  ], ['Covered call', 'Short put', 'Zero-cost collar', 'Long straddle', 'Bull call spread', 'Calendar spread', 'Protective put']);

  KT.chapter({
    id: 'cfa3der/options', level: 'III',
    kicker: 'CFA Level III · Derivatives and Risk Management',
    title: 'Options Strategies',
    lead: 'Shares can only be bought or sold. Options can cut the distribution of returns to size: sell its right tail, insure its left one, bet on a large move or on none. Every strategy has a price; the question is whether we are paid for what we give up.',
    tex: T`\htmlClass{c-beta}{S_0} + \htmlClass{c-prem}{p_0} = c_0 + PV(X)`,
    legend: [['c-beta', 'share'], ['c-prem', 'insurance: put option']],
    story: [
      ['op-syn', '<path d="M12 50 L60 32 L108 8" stroke="currentColor" stroke-width="4" fill="none"/><path d="M12 32 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/><circle cx="60" cy="32" r="6" fill="var(--hero-accent)"/>', 'With the share', 'Synthetic, covered, protected'],
      ['op-spr', '<path d="M10 48 H42 L74 16 H110" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 32 H110" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'Spreads', 'Bull, bear, calendar'],
      ['op-vol', '<path d="M12 10 L60 50 L108 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 34 H110" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'Volatility', 'Straddle, skew, reversal'],
      ['op-pick', '<circle cx="24" cy="32" r="10" fill="currentColor"/><path d="M36 28 L72 12 M36 32 H72 M36 36 L72 52" stroke="currentColor" stroke-width="3"/><circle cx="86" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="86" cy="32" r="8" fill="var(--hero-accent)"/><circle cx="86" cy="52" r="7" fill="none" stroke="currentColor" stroke-width="3"/>', 'Choice', 'Goal, view, tool'],
    ],
    secs: [
      ['op-theory', 'Theory', 'Theory: what do we buy when we buy an option?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Call and put</b><p>Right to buy, and right to sell, at the strike.</p></div>
<div><b>Intrinsic and time value</b><p>What exercise is worth now, and what may still happen.</p></div>
<div><b>Delta</b><p>Change of the option for a rise of 1 in the share.</p></div>
<div><b>Gamma</b><p>Change of delta itself.</p></div>
<div><b>Theta</b><p>Change of value as time passes.</p></div>
<div><b>Vega</b><p>Change for one point of volatility.</p></div>
<div><b>Implied volatility</b><p>Volatility that gives the market price.</p></div>
<div><b>Covered</b><p>The share sold with the call is already in our hands.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1970s <b>Hayne Leland</b> and <b>Mark Rubinstein</b> sold “portfolio insurance”: protective puts imitated by continuous trading of futures. On 19 October 1987 everybody wanted to sell at the same time, and the American market fell by more than 20% in a day. Since then out-of-the-money puts have been dearer than the simple model says: this is the volatility skew. In the market the fear of that day is priced to this day. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>A strategy at expiry consists of straight lines: draw the value of each leg, add them up, and shift them by the net premium. Before expiry the Greeks tell how it behaves.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. European options, held until expiry.</b> With American ones the short leg may be exercised early.</p>
<p><b>2. No transaction costs, no margin.</b> Real spreads consist of two or three trades.</p>
<p><b>3. One volatility for all.</b> In reality it differs by strike and maturity.</p>
<p><b>4. The profit does not contain interest on the premium.</b> For short periods it is negligible.</p>
</div>`],
      ['op-syn', 'With the share', 'Synthetic positions, covered call, protective put, collar', T`
<viz build>
<table class="t"><tr><th>Position</th><th>Maximum gain</th><th>Maximum loss</th><th>Break-even</th></tr>
<tr><td>Covered call</td><td>$X - S_0 + c_0$</td><td>$S_0 - c_0$</td><td>$S_0 - c_0$</td></tr>
<tr><td>Protective put</td><td>unlimited</td><td>$S_0 - X + p_0$</td><td>$S_0 + p_0$</td></tr>
<tr><td>Zero-cost collar</td><td>$X_H - S_0$</td><td>$S_0 - X_L$</td><td>$S_0$</td></tr></table>
<p><b>Synthetic positions</b> follow from put-call parity:</p>
<table class="t"><tr><th>Goal</th><th>From what?</th></tr>
<tr><td>long forward</td><td>long call + short put, strike = forward price</td></tr>
<tr><td>short forward</td><td>short call + long put</td></tr>
<tr><td>long call</td><td>share + put − bond</td></tr>
<tr><td>long put</td><td>short share + call + bond</td></tr></table>
<p><b>Three reasons for a covered call:</b> income (strike above the price), selling at a better price (strike below or near), target price (strike = target). For a short share position the pair is: hedge with a <b>long call</b>, income with a <b>short put</b>.</p>
<viz greeks>
<viz delta>`],
      ['op-spr', 'Spreads', 'Bull, bear and calendar spreads', T`
<table class="t"><tr><th>Spread</th><th>With calls</th><th>With puts</th></tr>
<tr><td>Bull</td><td>buy low strike, sell high strike: <b>debit</b></td><td>buy low, sell high: <b>credit</b></td></tr>
<tr><td>Bear</td><td>sell low, buy high: <b>credit</b></td><td>sell low, buy high: <b>debit</b></td></tr></table>
<p>For a debit spread: maximum loss = net premium, maximum gain = $X_H - X_L$ − net premium. For a credit spread it is the other way round. Always the lower strike is bought in a bull spread, and sold in a bear spread.</p>
<deal legs>
<p>A spread may also be built in steps: whoever bought a call and has already gained can sell a higher one, and lock in part of the gain.</p>
<viz cal>
<div class="note">Theta is negative for a long option, and near the strike the shorter one loses faster. For options far from the strike the opposite may be true: there the short calendar spread may work.</div>`],
      ['op-vol', 'Volatility', 'Straddle, smile, skew, risk reversal', T`
<viz strad>
<p>A straddle at the money has a delta close to zero, a positive vega and gamma, and a negative theta: volatility has to rise faster than time passes. Selling a straddle is a bet on calm, with unlimited loss.</p>
<viz skew>
<table class="t"><tr><th>Shape</th><th>What does it say?</th></tr>
<tr><td>Smile</td><td>both far ends dearer</td></tr>
<tr><td>Skew</td><td>out-of-the-money puts dearer: demand for insurance</td></tr>
<tr><td>Skew becomes steeper, level jumps</td><td>fear, negative mood</td></tr>
<tr><td>Far calls unusually dear</td><td>optimism</td></tr>
<tr><td>Term structure in contango</td><td>calm now, longer maturities dearer: the usual state</td></tr>
<tr><td>Backwardation</td><td>stress now</td></tr></table>
<p>Strike and maturity together give the <b>implied volatility surface</b>. Monthly volatility from the annual one: divide by $\sqrt{12}$.</p>`],
      ['op-pick', 'Choice', 'Which strategy when?', T`
<viz pick>
<table class="t"><tr><th>View on price ↓ / volatility →</th><th>Falling</th><th>Unchanged</th><th>Rising</th></tr>
<tr><td>Bearish</td><td>short call</td><td>short call + long put</td><td>long put</td></tr>
<tr><td>Neutral</td><td>short straddle</td><td>calendar spread</td><td>long straddle</td></tr>
<tr><td>Bullish</td><td>short put</td><td>long call + short put</td><td>long call</td></tr></table>
<p><b>Changing the risk of a portfolio:</b> number of contracts = shares held ÷ multiplier. To reach a target delta: $N = \dfrac{\text{desired change of delta}}{\text{delta of the option}\cdot\text{multiplier}}$.</p>
<p>What to check before proposing: is the client allowed to use options? Can the lost upside be accepted? Is there a tax effect if the share is called away? How liquid is the option?</p>`],
      ['op-prac', 'In practice', 'How is it done in practice? Protecting a founder’s shares', T`
<ol class="steps">
<li><b>Situation</b><p>80,000 shares at 100, cost basis 6. Selling would trigger large tax; results are published in two months.</p></li>
<li><b>Goal</b><p>Loss of at most 8% in three months, without paying.</p></li>
<li><b>Tool</b><p>Collar: buy the 92 put for 2.80; which call gives 2.80?</p></li>
<li><b>Quotes</b><span class="who">two banks</span><p>Call with a strike of 112 for 2.75 and 2.85. Net: practically zero.</p></li>
<li><b>Outcome table</b><p>At 70: value 92. At 100: 100. At 130: 112.</p></li>
<li><b>Lawyer and tax adviser</b><p>Is it a sale for tax purposes? Is it allowed for an insider before results?</p></li>
<li><b>Contract</b><p>Over the counter, 80,000 shares, European, physical or cash settlement, collateral.</p></li>
<li><b>Before expiry</b><p>Decide in time: extend, let it expire, or deliver shares.</p></li>
</ol>`],
    ],
    deals: {
      legs: { w: 740, h: 170, aria: 'Bull call spread: two options with two strikes', nodes: { M: { x: 110, y: 75, label: 'Seller', sub: 'of the 100 call', kind: 'mkt', w: 140 }, I: { x: 370, y: 75, label: 'Investor', sub: 'moderate rise', kind: 'me', w: 140 }, B: { x: 630, y: 75, label: 'Buyer', sub: 'of the 110 call', kind: 'mkt', w: 140 } }, edges: [{ from: 'I', to: 'M', label: 'premium 6.2', color: 'c2', lane: 1 }, { from: 'M', to: 'I', label: 'max(S−100, 0)', color: 'c1', lane: 1 }, { from: 'B', to: 'I', label: 'premium 2.6', color: 'c3', lane: 1 }, { from: 'I', to: 'B', label: 'max(S−110, 0)', color: 'c4', lane: 1 }], caption: 'Net premium: 6.2 − 2.6 = 3.6: this is the largest loss. Largest gain: 10 − 3.6 = 6.4. Break-even: 103.6.' },
    },
    viz: { build: vizBuild, greeks: vizGreeks, delta: vizDelta, cal: vizCal, strad: vizStrad, skew: vizSkew, pick: vizPick },
    qa: [
      ['Compare the protective put, the covered call and the collar.', 'The protective put costs premium, limits the loss and leaves the upside; the covered call brings premium, limits the upside, and hardly protects against a fall. The collar joins them: the premium received pays for the put, so both tails are cut. The choice depends on how strong the fear of a fall is, and how much upside the client can give up.', ['insurance for premium', 'income for upside', 'both tails']],
      ['How can a synthetic forward be created, and what is it used for?', 'By buying a call and selling a put with the same strike and expiry; below or above the strike one of them always leads to buying at the strike. If the strike equals the forward price, the net premium is zero. A dealer who sold a forward can hedge with it, and it also shows arbitrage if prices differ.', ['call minus put', 'strike = forward price', 'hedge, arbitrage']],
      ['Why is a long straddle not simply a bet on a large move?', 'Because the expected move is already in the premium through implied volatility. The buyer gains at expiry only if the price moves more than both premiums together, or earlier if implied volatility rises enough to offset the time decay. If the news is already known, the straddle may be too expensive.', ['move in the price', 'both premiums', 'vega versus theta']],
      ['What does a volatility skew show, and how can its distortion be traded?', 'Out-of-the-money puts have higher implied volatility than calls, since investors pay for insurance. If the difference is unusually large and we expect it to shrink, we sell the put and buy the call (long risk reversal), and sell shares to make delta zero. The hedge has to be adjusted.', ['demand for puts', 'long risk reversal', 'delta hedge']],
      ['When does a calendar spread gain?', 'The long version sells the near and buys the far option. Near the strike the near one loses time value faster, so if the price stays calm until its expiry, we gain; a rise in volatility helps, too. A large move hurts, since both options become similar in value.', ['sell near, buy far', 'calm price', 'volatility helps']],
    ],
    probs: [
      ['Calculate the outcomes of a covered call (4 points)', 'Share 64; call with a strike of 68 sold for 1.9. Maximum gain, maximum loss, break-even, and profit at 72?', [
        ['Max. gain', T`$$68 - 64 + 1.9 = 5.9$$`],
        ['Max. loss, break-even', T`$$64 - 1.9 = 62.1$$`],
        ['At 72', 'The share is called away: 5.9.']]],
      ['Bear spread (4 points)', 'Put 50: 4.6; put 42: 1.4. Build a bear put spread. Cost, maximum gain, maximum loss, break-even, profit at 45?', [
        ['Build', 'Long put 50, short put 42.'],
        ['Cost = max. loss', T`$$4.6 - 1.4 = 3.2$$`],
        ['Max. gain', T`$$8 - 3.2 = 4.8$$`],
        ['Break-even', T`$$50 - 3.2 = 46.8$$`],
        ['At 45', T`$$5 - 3.2 = 1.8$$`]]],
      ['Recommend and justify (5 points)', 'Straddle at 80: call 4.1, put 3.9; vega together 0.31. An analyst expects a move of ±12%. Then implied volatility jumps by 9 points. Buy before? After?', [
        ['Before', T`$$\text{cost }8.0 = 10\%;\quad 12\% \gt 10\%\ \Rightarrow\ \text{yes}$$`],
        ['New price', T`$$8.0 + 9\cdot 0.31 = 10.79$$`],
        ['Needed move', T`$$10.79/80 = 13.5\%$$`],
        ['After', 'No: the expected 12% is not enough.']]],
      ['Delta of a position (4 points)', '6,000 shares, 40 contracts of long puts (multiplier 100, delta −0.35). What is the delta? How many contracts bring it to 3,000?', [
        ['Now', T`$$6000 - 4000\cdot 0.35 = 4600$$`],
        ['Needed', T`$$\frac{6000 - 3000}{0.35\cdot 100} = 85.7 \approx 86$$`],
        ['Remark', 'Valid only for small moves; must be adjusted.']]],
      ['Synthetic forward (3 points)', 'Share 120, no dividend, interest 3%, six months (annual compounding). Call and put with a strike of 121.79 each cost 9.4. A dealer sold a forward on 5,000 shares. How do they hedge, and what is the net premium?', [
        ['Forward price', T`$$120\cdot 1.03^{0.5} = 121.79$$`],
        ['Hedge', 'Buy calls and sell puts, each on 5,000 shares.'],
        ['Premium', T`$$9.4 - 9.4 = 0$$`]]],
    ],
    vignette: '<p><b>Case.</b> Ottoline Farquhar advises three clients about shares of Kestrel, today’s price 150, no dividend. Two-month options: call 150: 7.4; call 160: 3.5; put 150: 6.9; put 140: 3.0. Deltas: call 150: 0.54; call 160: 0.32; put 140: −0.27. Vega of the 150 call and put: 0.24 each.</p><p>Client A holds 10,000 shares with a very low tax basis, fears a fall, and does not want to pay a significant premium. Client B expects a moderate rise to about 160 and wants limited cost. Client C expects a strong move after a drug approval decision, but does not know in which direction.</p><p>The implied volatility of the 140 put is 36%, of the 160 call 27%; the usual difference is 5 points. A colleague proposes trading it.</p>',
    mcq: [
      ['The best strategy for client A:', ['collar with put 140 and call 160', 'covered call only', 'long straddle'], 0, 'The put at 140 limits the fall and the sold call at 160 pays for it: 3.5 received against 3.0 paid. The shares need not be sold, so no tax is due.'],
      ['Net premium of client A’s collar per share:', ['0.5 received', '0.5 paid', '6.5 paid'], 0, '3.5 − 3.0.'],
      ['Largest loss of client A per share with the collar:', ['9.5', '10.0', '10.5'], 0, '150 − 140 − 0.5.'],
      ['Client B’s bull call spread costs:', ['3.9', '7.4', '10.9'], 0, '7.4 − 3.5.'],
      ['Its maximum gain:', ['6.1', '10.0', '3.9'], 0, '10 − 3.9.'],
      ['Its break-even point:', ['153.9', '157.4', '156.1'], 0, 'The bull spread costs 7.4 − 3.5 = 3.9, which is added to the lower exercise price of 150.'],
      ['Client C’s straddle breaks even at:', ['135.7 and 164.3', '142.6 and 157.4', '143.1 and 156.9'], 0, '150 ± 14.3.'],
      ['Implied volatility falls by 6 points right after the purchase. The straddle’s price changes by about:', ['−2.9', '−1.4', '+2.9'], 0, '6 · 0.48.'],
      ['The colleague’s trade, if the difference returns to usual:', ['sell the put, buy the call', 'buy the put, sell the call', 'buy both'], 0, 'Long risk reversal.'],
      ['Delta of this trade per share:', ['0.59', '0.05', '−0.59'], 0, '0.32 + 0.27.'],
      ['To make it delta-neutral on 10,000 shares:', ['sell 5,900 shares', 'buy 5,900 shares', 'sell 3,200 shares'], 0, 'Selling the put (+0.27) and buying the call (+0.32) gives a delta of 0.59 per share, thus 5,900 shares for 10,000. The position is long, so shares are sold.'],
      ['A long calendar spread gains most if the price until the near expiry:', ['stays near the strike', 'doubles', 'falls by half'], 0, 'The near option sold then expires worthless, whereas the distant one still has its greatest time value at the strike.'],
    ],
    sum: {
      formulas: [['parity', T`$S_0 + p_0 = c_0 + PV(X)$`, ''], ['covered call', T`$\max = X - S_0 + c_0$`, 'break-even: S₀ − c₀'], ['protective put', T`$\text{loss} = S_0 - X + p_0$`, 'break-even: S₀ + p₀'], ['debit spread', T`$\max = X_H - X_L - \text{premium}$`, ''], ['straddle', T`$X \pm (c_0 + p_0)$`, 'break-even points'], ['price change', T`$\Delta c \approx \delta\,\Delta S + \frac{1}{2}\gamma(\Delta S)^2$`, '']],
      mistakes: [['The covered call protects.', 'Only with the premium received.'], ['Equal delta = equal position.', 'Gamma makes a difference with larger moves.'], ['A straddle always gains at a large move.', 'Only above the priced one.'], ['Bull spread is always a debit.', 'With puts it is a credit.']],
      terms: [['collar', 'long put and short call beside the share'], ['risk reversal', 'long call + short put (long version)'], ['volatility surface', 'implied volatility by strike and maturity'], ['debit spread', 'net premium is paid'], ['delta hedge', 'offsetting delta with the underlying'], ['cash-secured put', 'sold put, the purchase price is kept in cash']],
      goals: [['Synthetic, covered, protective, collar, delta', '<a href="#op-syn">Part 1</a>, T1–T2, P1, P4–P5'], ['Spreads and calendar spread', '<a href="#op-spr">Part 2</a>, T5, P2'], ['Straddle, smile, skew', '<a href="#op-vol">Part 3</a>, T3–T4, P3'], ['Choosing a strategy', '<a href="#op-pick">Part 4</a>, vignette']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3perf/gips">Overview of the GIPS Standards</a>. Next: <a href="#/cfa3der/swaps">Swaps, Forwards, and Futures Strategies</a>.',
    },
    defs: { S: ['Share price', '0: today.'], p: ['Put premium', ''], c: ['Call premium', ''], X: ['Strike', 'L: lower, H: higher.'], PV: ['Present value', ''], N: ['Number of contracts', ''], d: ['Delta', ''], g: ['Gamma', ''] },
    symbols: [['S_0', 'S'], ['p_0', 'p'], ['c_0', 'c'], ['X', 'X'], ['X_H', 'X'], ['X_L', 'X'], ['PV', 'PV'], ['N', 'N'], [T`\delta`, 'd'], [T`\gamma`, 'g']],
    terms: [['Greeks', 'Sensitivities of an option.'], ['contango', 'Longer maturities are dearer.'], ['Backwardation', 'Shorter maturities are dearer.'], ['time decay', 'Loss of time value.'], ['multiplier', 'Number of shares in one contract.'], ['margin', 'Collateral for a derivative.'], ['cost basis', 'Tax value of the purchase.']],
  });
})();
