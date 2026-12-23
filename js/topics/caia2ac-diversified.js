/* CAIA Level II · Accessing Alternatives · Diversified Access to Hedge Funds (chapter 27)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normInv, normPdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizDiv(root) {
    const f = frame(root, 'How much does diversification bring?', 'Portfolio of equally weighted funds, all with the same volatility and pairwise correlation.');
    const n = slider(f.ctr, { label: 'Number of funds', min: 1, max: 50, step: 1, value: 12, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of one fund', min: 0.03, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Pairwise correlation', min: 0, max: 0.9, step: 0.05, value: 0.35, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Return above cash', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const V = (k, q) => s.value * Math.sqrt(1 / k + (1 - 1 / k) * q), v = V(n.value, c.value), X = linspace(1, 50, 49), cr = Math.min(0.95, c.value + 0.4);
      draw(f.plot, { height: 200, x: { domain: [1, 50], label: 'Number of funds', format: n0 }, y: { domain: [0, s.value * 1.08], label: 'Volatility', format: p0 }, legend: [{ label: 'normal times', color: C1 }, { label: 'crisis: correlation higher by 0.4', color: C2 }], series: [{ type: 'line', data: X.map(k => [k, V(k, c.value)]), color: C1, width: 3 }, { type: 'line', data: X.map(k => [k, V(k, cr)]), color: C2, width: 2.4, dash: true }, { type: 'points', data: [[n.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Volatility: <b>${p1(v)}</b></span><span>Floor with any number of funds: <b>${p1(s.value * Math.sqrt(c.value))}</b></span><span>Sharpe ratio: <b>${n2(r.value / v)}</b> instead of ${n2(r.value / s.value)}</span>`;
      explain(f.calc, [
        ['Volatility of the portfolio:', T`${P(s.value, 0)}\cdot\sqrt{\tfrac{1}{${n.value}} + \left(1 - \tfrac{1}{${n.value}}\right)\cdot ${F(c.value, 2)}} = ${P(v, 2)}`],
        ['Most of the effect is reached with 10 to 15 funds. After that each additional fund brings mainly additional work and brings the portfolio closer to an expensive index. In a crisis correlations rise, and the floor with them.', null],
      ]);
    }
    upd();
  }

  function vizSel(root) {
    const f = frame(root, 'Does selection pay for the second layer of fees?', 'Funds differ in their return; the fund of funds predicts it with limited accuracy and picks the best-ranked ones.');
    const d = slider(f.ctr, { label: 'Dispersion between funds (standard deviation per year)', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Accuracy of the forecast (correlation with the result)', min: 0, max: 0.6, step: 0.02, value: 0.14, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'Share of funds chosen', min: 0.05, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Additional fees of the fund of funds', min: 0, max: 0.03, step: 0.001, value: 0.014, format: p1 }, upd);
    function upd() {
      const z = q.value < 1 ? normInv(1 - q.value) : -8, mi = q.value < 1 ? normPdf(z) / q.value : 0, g = k.value * d.value * mi, X = linspace(0, 0.6, 30);
      draw(f.plot, { height: 190, x: { domain: [0, 0.6], label: 'Accuracy of the forecast', format: n1 }, y: { domain: [-0.005, Math.max(0.02, 0.6 * d.value * mi, c.value) * 1.1], label: 'Gain from selection per year', format: p1 }, series: [{ type: 'hline', value: c.value, color: C2, dash: true }, { type: 'line', data: X.map(x => [x, x * d.value * mi]), color: C1, width: 3 }, { type: 'points', data: [[k.value, g]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Gain from selection: <b>${p2(g)}</b></span><span>After the additional fees (dashed): <b>${h2(g - c.value)}</b></span><span>Accuracy needed: <b>${d.value * mi > 0 ? n2(c.value / (d.value * mi)) : 'not attainable'}</b></span>`;
      explain(f.calc, [
        [`The best ${p0(q.value)} of a normal distribution lie on average ${n2(mi)} standard deviations above the mean:`, T`${F(k.value, 2)}\cdot ${P(d.value, 1)}\cdot ${F(mi, 2)} = ${P(g, 2)}`],
        ['If all funds were equal, selection would be worthless. The larger the differences, the more a little accuracy brings. Avoiding frauds and collapses by operational due diligence cuts off the left tail and is often worth more than finding stars.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'Netting risk: paying for the winner, too', 'Half the capital in each of two funds or teams; returns after management fee.');
    const a = slider(f.ctr, { label: 'Result of A', min: -0.3, max: 0.4, step: 0.01, value: 0.2, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Result of B', min: -0.3, max: 0.4, step: 0.01, value: -0.14, format: h0 }, upd);
    const i = slider(f.ctr, { label: 'Performance fee', min: 0, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Fund of funds: performance fee on top', min: 0, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const g = (a.value + b.value) / 2, fe = i.value * (Math.max(0, a.value) + Math.max(0, b.value)) / 2, x = g - fe, y = x - l.value * Math.max(0, x), fm = i.value * Math.max(0, g), z = g - fm;
      f.plot.innerHTML = table(['', 'Fund of funds', 'Multi-strategy fund'], [['Result before performance fee', h2(g), h2(g)], ['Fees to the managers', h2(-fe), h2(-fm)], ['Fee on top', h2(y - x), '–'], ['Net', h2(y), h2(z)]], [3]);
      f.out.innerHTML = `<span>Disadvantage through netting: <b>${p2(fe - fm)}</b></span>${g > 0 ? `<span>Fees of the managers in % of the gain: <b>${p0(fe / g)}</b> instead of ${p0(i.value)}</span>` : `<span>${fe > 0 ? 'Loss overall, and still a performance fee' : 'No performance fee'}</span>`}`;
      explain(f.calc, [
        ['Separate funds: each gain is charged individually, losses are not refunded:', T`${P(i.value, 0)}\cdot\frac{${P(Math.max(0, a.value), 0)} + ${P(Math.max(0, b.value), 0)}}{2} = ${P(fe, 2)}`],
        ['One fund: only the netted result counts:', T`${P(i.value, 0)}\cdot ${P(Math.max(0, g), 1)} = ${P(fm, 2)}`],
        ['The netting risk does not vanish within a multi-strategy fund: the winning team wants its bonus. There the manager bears it, or passes the costs on to investors (pass-through fees).', null],
      ]);
    }
    upd();
  }

  function vizW(root) {
    const f = frame(root, 'Three simple weightings', 'Four strategies with common pairwise correlation 0.3.');
    const N = ['Equity long/short', 'Merger arbitrage', 'Global macro', 'Distressed'], A = [0.46, 0.09, 0.27, 0.18];
    const S = [0.09, 0.04, 0.06, 0.08].map((v, i) => slider(f.ctr, { label: `Volatility: ${N[i]}`, min: 0.02, max: 0.2, step: 0.01, value: v, format: p0 }, upd));
    const t = slider(f.ctr, { label: 'Method (1 equal, 2 assets, 3 inverse volatility)', min: 1, max: 3, step: 1, value: 3, format: v => ['equal', 'by assets', 'inverse volatility'][v - 1] }, upd);
    function upd() {
      const s = S.map(q => q.value), iv = s.map(v => 1 / v), su = iv.reduce((a, b) => a + b, 0), W = [[0.25, 0.25, 0.25, 0.25], A, iv.map(v => v / su)], w = W[t.value - 1], cv = (i, j) => s[i] * s[j] * (i === j ? 1 : 0.3), mr = u => u.map((v, i) => v * u.reduce((q, x, j) => q + x * cv(i, j), 0)), rc = mr(w), va = rc.reduce((a, b) => a + b, 0), vv = W.map(u => Math.sqrt(mr(u).reduce((a, b) => a + b, 0)));
      f.plot.innerHTML = table(['Strategy', 'Volatility', 'Weight', 'Share of the risk'], N.map((l, i) => [l, p0(s[i]), p1(w[i]), p0(rc[i] / va)]), []);
      f.out.innerHTML = `<span>Volatility: <b>${p2(Math.sqrt(va))}</b></span><span>equal ${p2(vv[0])} · by assets ${p2(vv[1])} · inverse ${p2(vv[2])}</span>`;
      explain(f.calc, [
        ['Inverse volatility, first strategy:', T`w_1 = \frac{1/${F(s[0], 2)}}{${iv.map(v => F(v, 1)).join(' + ')}} = ${P(W[2][0], 1)}`],
        ['With equal correlations the inverse weighting gives each strategy the same share of the risk: a simple form of risk parity. Equal weighting leaves the risk to the wildest strategy, weighting by assets to the most popular one.', null],
      ]);
    }
    upd();
  }

  function vizMvo(root) {
    const f = frame(root, 'Optimiser as error maximiser', 'Highest Sharpe ratio from three strategies. A and B are similar (volatility 6%), C differs (volatility 8%, correlation 0.2). B: 3.0%, C: 3.0% above cash.');
    const m = slider(f.ctr, { label: 'Expected return of A above cash', min: 0.015, max: 0.045, step: 0.0025, value: 0.035, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Correlation between A and B', min: 0.3, max: 0.95, step: 0.05, value: 0.85, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Upper limit per strategy', min: 0.35, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const s = [0.06, 0.06, 0.08], C = [[1, c.value, 0.2], [c.value, 1, 0.2], [0.2, 0.2, 1]].map((r, i) => r.map((v, j) => v * s[i] * s[j])), e = [m.value, 0.03, 0.03];
      const det = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]), z = [0, 1, 2].map(j => det(C.map((r, i) => r.map((v, q) => q === j ? e[i] : v)))), sz = z[0] + z[1] + z[2], u = z.map(v => v / sz);
      const sh = w => (w[0] * e[0] + w[1] * e[1] + w[2] * e[2]) / Math.sqrt(w.reduce((a, x, i) => a + x * w.reduce((b, y, j) => b + y * C[i][j], 0), 0)); let best = [1 / 3, 1 / 3, 1 / 3], bs = -9; const K = Math.round(k.value * 100); for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const q = 100 - i - j; if (q < 0 || q > K) continue; const w = [i / 100, j / 100, q / 100], v = sh(w); if (v > bs) { bs = v; best = w; } } const eq = [1 / 3, 1 / 3, 1 / 3];
      f.plot.innerHTML = table(['Weights', 'A', 'B', 'C', 'Sharpe ratio (if the inputs were right)'], [['Unconstrained', ...u.map(v => h0(v)), n2(sh(u))], [`Between 0 and ${p0(k.value)}`, ...best.map(v => p0(v)), n2(bs)], ['Equal weights', '33%', '33%', '33%', n2(sh(eq))]], [0]);
      f.out.innerHTML = `<span>What the optimiser promises beyond equal weights: <b>${s2(sh(u) - sh(eq))}</b></span>`;
      explain(f.calc, [
        ['Unconstrained solution:', T`w \propto \Sigma^{-1}\mu`],
        [`Move the return of A by one step of 0.25 percentage points: no one can estimate it that precisely, but the weights of A and B change violently. The larger their correlation, the worse. The advantage promised over equal weights is small: ${s2(sh(u) - sh(eq))}. Limits cost little and prevent the worst.`, null],
      ]);
    }
    upd();
  }

  function vizPick(root) {
    const f = frame(root, 'Why does an investable index look so good in retrospect?', '200 funds, all without skill; the index provider includes those with the best three-year track record.');
    const k = slider(f.ctr, { label: 'Number of funds in the index', min: 5, max: 200, step: 5, value: 40, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the funds’ specific return', min: 0.02, max: 0.15, step: 0.01, value: 0.07, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Best funds that refuse to join', min: 0, max: 0.2, step: 0.01, value: 0, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Sample', min: 1, max: 30, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const R = rng(80 + s.value), D = Array.from({ length: 200 }, () => [0.05 + v.value / Math.sqrt(3) * normal(R), 0.05 + v.value / Math.sqrt(3) * normal(R)]), o = [...D].sort((x, y) => y[0] - x[0]), q = Math.min(Math.round(a.value * 200), 200 - k.value), I = o.slice(q, q + k.value), rest = o.filter(x => !I.includes(x)), p = mean(I.map(x => x[0])), l = mean(I.map(x => x[1])), lo = Math.min(...D.map(x => Math.min(...x))) - 0.01, hi = Math.max(...D.map(x => Math.max(...x))) + 0.01;
      draw(f.plot, { height: 210, x: { domain: [lo, hi], label: 'Three years before launch (per year)', format: h0 }, y: { domain: [lo, hi], label: 'Three years after', format: h0 }, legend: [{ label: 'in the index', color: C2 }, { label: 'others', color: C1 }], series: [{ type: 'hline', value: 0.05, color: MUTED }, { type: 'vline', value: 0.05, color: MUTED }, ...(rest.length ? [{ type: 'points', data: rest, color: C1, r: 3 }] : []), { type: 'points', data: I, color: C2, r: 4 }] });
      f.out.innerHTML = `<span>Brochure (pro forma): <b>${h1(p)}</b> a year</span><span>After launch: <b>${h1(l)}</b></span><span>All funds: 5%</span>`;
      explain(f.calc, [
        ['Chance selected in advance does not repeat itself:', T`${P(p, 1)}\ \text{before}\ \longrightarrow\ ${P(l, 1)}\ \text{after launch}`],
        ['No fund here has any skill, and still the back-calculated index beats the average. In reality adverse selection is added: the best funds are closed or do not need the index; those that join accept daily liquidity and tight limits.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'Redemptions in a liquid alternative fund', 'Assets 100. Redemptions are first met from liquid positions; limit for illiquid assets 15%.');
    const i = slider(f.ctr, { label: 'Illiquid share at the start', min: 0, max: 0.15, step: 0.01, value: 0.13, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Redemptions per week (of current assets)', min: 0, max: 0.2, step: 0.01, value: 0.07, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Discount in a forced sale', min: 0, max: 0.4, step: 0.02, value: 0.15, format: p0 }, upd);
    function upd() {
      const S = [], Q = []; let A = 100; for (let t = 0; t <= 10; t++) { S.push([t, 100 * i.value / A]); Q.push(A); A *= 1 - r.value; } const tl = S.findIndex(x => x[1] > 0.15), E = Q[10], ill = 100 * i.value, need = Math.max(0, ill - 0.15 * E), cost = need * d.value;
      draw(f.plot, { height: 190, x: { domain: [0, 10], label: 'Week', format: n0 }, y: { domain: [0, Math.max(0.2, ...S.map(x => x[1])) * 1.08], label: 'Illiquid share', format: p0 }, series: [{ type: 'hline', value: 0.15, color: C2, dash: true }, { type: 'line', data: S, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Limit exceeded: <b>${tl < 0 ? 'not within 10 weeks' : tl === 0 ? 'at the start' : 'week ' + tl}</b></span><span>Assets after 10 weeks: <b>${n1(E)}</b></span><span>Loss for those who remain: <b>${p1(cost / E)}</b></span>`;
      explain(f.calc, [
        ['Illiquid share after 10 weeks without selling:', T`\frac{${F(ill, 1)}}{${F(E, 1)}} = ${P(ill / E, 1)}`],
        ['To return to 15% a forced sale is needed:', T`${F(need, 1)}\cdot ${P(d.value, 0)} = ${F(cost, 2)}`],
        ['Whoever leaves first receives the full value, whoever stays bears the cost. This creates an incentive to run. A daily promise on assets needing months does not fit.', null],
      ]);
    }
    upd();
  }

  const vizAcc = root => caseLab(root, 'Which access fits?', 'Direct, fund of funds, multi-strategy, alternative mutual fund or index product?', [
    ['Pension fund with 20 billion, its own team of five, wants control over every contract.', 0, '', 'Size carries the fixed costs, no second layer of fees.'],
    ['Foundation with 60 million, no specialists, wants 30 funds and due diligence done by others.', 1, '', 'Sourcing, due diligence, monitoring are delegated.'],
    ['Investor wants rapid shifts between strategies and netting of fees, and accepts the risk of a single house.', 2, '', 'Capital moves within one firm.'],
    ['Private saver with 15,000, needs daily access.', 3, '', 'No minimum wealth, regulated framework.'],
    ['Investor wants the average return of the industry at low cost and does not believe in selection.', 4, '', 'Investable index or replication.'],
  ], ['Direct', 'Fund of funds', 'Multi-strategy fund', 'Alternative mutual fund', 'Index product']);

  const vizVal = root => caseLab(root, 'Where does the added value come from?', 'Strategic allocation, tactical allocation or fund selection?', [
    ['Long-term weight of macro and trend is 40%, twice that of the average fund of funds.', 0, '', 'Lasting deviation from the neutral portfolio.'],
    ['Within merger arbitrage the chosen three funds beat the strategy index by 2%.', 2, '', 'Funds against their strategy.'],
    ['In October convertible arbitrage was reduced from 12% to 4%, in April raised again.', 1, '', 'Temporary deviation.'],
    ['One of 28 managers turned out to be a fraud; the fund of funds had rejected him.', 2, '', 'Avoiding a loss is selection, too.'],
    ['During the crisis the permanently lower weight of equity strategies helped.', 0, '', 'In stress the strategic weights brought the most.'],
  ], ['Strategic allocation', 'Tactical allocation', 'Fund selection']);

  KT.chapter({
    id: 'caia2ac/diversified', level: 'C2',
    kicker: 'CAIA Level II · Accessing Alternatives · Chapter 27',
    title: 'Diversified Access to Hedge Funds',
    lead: 'Thousands of hedge funds, large differences between them, and hardly anyone able to examine more than a few dozen. This chapter compares the ways to a diversified portfolio: on your own, through a fund of funds, a multi-strategy house, an index product, or a fund with daily liquidity.',
    tex: T`w_i = \frac{\htmlClass{c-prem}{1/\sigma_i}}{\sum_j \htmlClass{c-beta}{1/\sigma_j}}`,
    legend: [['c-prem', 'calm strategies receive more'], ['c-beta', 'so that the sum is 100%']],
    story: [
      ['df-fof', '<circle cx="20" cy="14" r="7" fill="currentColor"/><circle cx="20" cy="33" r="7" fill="currentColor"/><circle cx="20" cy="52" r="7" fill="currentColor"/><path d="M28 14 L62 32 M28 33 H62 M28 52 L62 34" stroke="currentColor" stroke-width="2.5"/><rect x="64" y="20" width="40" height="26" rx="4" fill="var(--hero-accent)"/>', 'Funds of funds', 'Five services, one fee'],
      ['df-port', '<rect x="12" y="38" width="18" height="18" fill="currentColor"/><rect x="36" y="22" width="18" height="34" fill="currentColor" opacity=".7"/><rect x="60" y="30" width="18" height="26" fill="var(--hero-accent)"/><rect x="84" y="12" width="18" height="44" fill="currentColor" opacity=".45"/>', 'Portfolio building', 'How to weight?'],
      ['df-idx', '<path d="M10 50 L32 40 L50 44 L70 24 L88 28 L110 10" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 54 L32 50 L50 52 L70 42 L88 44 L110 34" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="6 3"/>', 'Investable indices', 'Brochure and reality'],
      ['df-amf', '<rect x="16" y="14" width="88" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M16 38 C34 30 48 46 66 38 S92 32 104 38 V54 H16 Z" fill="var(--hero-accent)"/>', 'Alternative mutual funds', 'Daily liquidity'],
    ],
    secs: [
      ['df-theory', 'Theory', 'Theory: three ways to the crowd', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Direct approach</b><p>The investor chooses single funds.</p></div>
<div><b>Delegated approach</b><p>A fund of funds chooses for the investor.</p></div>
<div><b>Indexed approach</b><p>A product follows a hedge fund index.</p></div>
<div><b>Multi-strategy fund</b><p>Many teams and strategies within one fund.</p></div>
<div><b>Netting risk</b><p>Performance fees on winners despite losses elsewhere.</p></div>
<div><b>Strategic weight</b><p>Long-term share of a strategy.</p></div>
<div><b>Investable index</b><p>Contains only funds in which one can actually invest.</p></div>
<div><b>Liquid alternative</b><p>Hedge fund strategy in a mutual fund or exchange-traded fund.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 2007 Warren Buffett publicly bet that a simple index fund on large American shares would beat a selection of hedge funds over ten years, after all costs. One firm accepted and named five funds of funds with holdings in more than 200 hedge funds. At the end of 2017 the index fund had gained 126%, the five funds on average 36%. The loser remarked that the period started with expensive shares and very low interest followed: bad luck was involved. Buffett answered that the arithmetic of fees was the cause, not luck. Both arguments appear in this chapter. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: diversification is cheap to obtain but not free</h3>
<p>A basket of hedge funds has much lower risk than any single fund and far lower market exposure than shares. The question is who assembles it, what they charge, and whether they choose better than chance.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The past says something about the future.</b> With average returns that is doubtful, with volatility and correlation somewhat less.</p>
<p><b>2. Data are representative.</b> Reporting is voluntary; the indices contain biases.</p>
<p><b>3. Correlations remain.</b> In crises they rise.</p>
<p><b>4. Due diligence is done.</b> Whoever delegates must examine the delegate.</p>
</div>
<h3>What do two decades of data show?</h3>
<table class="t"><tr><th>Observation (1998 to 2018, twelve strategies)</th><th>Interpretation</th></tr>
<tr><td>Average returns fell from period to period: about 9%, 4.5%, 3%</td><td>lower interest, more capital, less dispersion between shares</td></tr>
<tr><td>The decline does not follow the share market</td><td>shares did worst in the middle period, hedge funds in the last</td></tr>
<tr><td>Total return 5 to 6% a year, below that of shares</td><td>but with much lower risk</td></tr>
<tr><td>One strategy: half the volatility, a third of the beta of shares</td><td>similar Sharpe ratio</td></tr>
<tr><td>All strategies together: a third of the volatility, a sixth of the beta</td><td>better Sharpe ratio: diversification between strategies</td></tr></table>
<p>Whether low returns are permanent is open. In an “efficiently inefficient” market capital leaves after lean years, and opportunities for the remaining funds increase.</p>`],
      ['df-fof', 'Funds of funds', 'Funds of funds: what do they do, and is it worth it?', T`
<viz div>
<table class="t"><tr><th>Approach</th><th>For</th><th>Against</th></tr>
<tr><td>Direct</td><td>no second layer of fees; control and transparency; consultants help inexpensively</td><td>needs staff, large minimum amounts, access</td></tr>
<tr><td>Delegated</td><td>five services from one source, small minimum amount</td><td>additional fees, netting risk</td></tr>
<tr><td>Indexed</td><td>cheap, simple</td><td>only average, limited range of funds</td></tr></table>
<h4>Five services of a fund of funds</h4>
<ol>
<li><b>Finding managers</b>, including access to closed funds.</li>
<li><b>Due diligence</b>, investment and operational: per fund often 75 to 100 hours.</li>
<li><b>Choosing strategies and funds.</b></li>
<li><b>Building the portfolio:</b> weights by strategy and fund.</li>
<li><b>Monitoring and risk management:</b> aggregated exposures, leverage, liquidity.</li></ol>
<p>Studies show economies of scale: large funds of funds did better after fees than small ones, among other things because they can pay for thorough operational due diligence.</p>
<viz sel>
<h4>Four types</h4>
<table class="t"><tr><th>Type</th><th>Number of funds</th><th>Purpose</th></tr>
<tr><td>Diversified</td><td>30–50, many strategies</td><td>low volatility</td></tr>
<tr><td>Concentrated</td><td>5–10</td><td>higher return through selection</td></tr>
<tr><td>Single strategy</td><td>5–15</td><td>one strategy without risk of one manager</td></tr>
<tr><td>Tactical</td><td>5–10</td><td>a temporary opportunity, e.g. credit in 2009</td></tr></table>
<h4>Why are the data on funds of funds more honest?</h4>
<p>A failed fund stays in the history of the fund of funds that owned it, whether it reports or not. Hence hardly any <b>survivorship</b> or <b>selection bias</b> concerning the underlying funds, no <b>instant history</b> (a new fund counts only from the day of purchase), and fewer funds of funds die. Their average return is therefore a better estimate of what investors really receive. A small bias remains, since funds of funds also report voluntarily.</p>
<h4>Fund of funds or multi-strategy fund?</h4>
<viz net>
<table class="t"><tr><th></th><th>Fund of funds</th><th>Multi-strategy fund</th></tr>
<tr><td>Fees</td><td>two layers, no netting</td><td>one layer, netting (unless passed through)</td></tr>
<tr><td>Choice</td><td>whole universe (open architecture)</td><td>own teams</td></tr>
<tr><td>Leverage</td><td>at the top level; no liability between funds</td><td>within one entity; one team’s loss reaches all</td></tr>
<tr><td>Change of allocation</td><td>months (notice periods)</td><td>days</td></tr>
<tr><td>Operational risk</td><td>spread over many firms</td><td>concentrated in one</td></tr>
<tr><td>Transparency</td><td>names and weights usually known</td><td>usually only strategy weights</td></tr></table>
<h4>Do they add value?</h4>
<viz val>
<p>A study of 184 funds of funds (2000–2009) split the value added against a neutral portfolio: <b>strategic allocation</b> helped in both regimes, most in stress, when more than three quarters gained by it. <b>Tactical allocation</b> brought little. <b>Fund selection</b> was double-edged: over 90% gained by it in normal times, less than half in stress. In general funds of funds have low volatility and small drawdowns, but average returns not much more than half of those of hedge fund indices, and a somewhat lower information ratio: a large part of the added value goes into fees.</p>`],
      ['df-port', 'Portfolio building', 'Building the portfolio', T`
<div class="fcard"><span class="flabel">Volatility weighting</span>$$w_i = \frac{1/\sigma_i}{\sum_{j=1}^{N} 1/\sigma_j}$$</div>
<viz w>
<table class="t"><tr><th>Method</th><th>Advantage</th><th>Weakness</th></tr>
<tr><td>By assets</td><td>simple, similar to a market index</td><td>follows the crowd into strategies whose alpha is shrinking; data incomplete; classification blurred</td></tr>
<tr><td>Equal (1/N)</td><td>objective, hard to beat; rebalances away from recent winners</td><td>ignores risk and correlation</td></tr>
<tr><td>Inverse volatility</td><td>similar risk contributions</td><td>ignores correlation; depends on the window; penalises upward deviations, too (remedy: semivolatility)</td></tr>
<tr><td>Mean–variance</td><td>uses all information</td><td>exaggerates estimation errors</td></tr>
<tr><td>With limits</td><td>more diversified and practicable</td><td>limits are arbitrary</td></tr>
<tr><td>With higher moments</td><td>takes account of skewness and kurtosis</td><td>even more to estimate; hedge with volatility derivatives costs money</td></tr>
<tr><td>Personal bias</td><td>uses experience</td><td>one bad memory excludes a strategy for years</td></tr></table>
<viz mvo>
<p>In practice the methods are combined: a quantitative starting point, limits per strategy and per fund, then judgement. Managers are searched for with numerical screens, for example along two axes: attractiveness in terms of mean and variance, and rank within a flexible peer group. Technique in detail: <a href="#/caia2mod/mv">Mean-Variance and Its Extensions</a>.</p>`],
      ['df-idx', 'Investable indices', 'Investable hedge fund indices', T`
<p>The first ones appeared at the beginning of the 2000s. The provider faces a <b>trade-off</b>: many funds make the index representative, few make it manageable. Conditions for inclusion: track record, minimum assets, open to new money, no lockup, frequent valuation, transparency, sufficient capacity.</p>
<viz pick>
<p><b>Three criticisms:</b></p>
<ul>
<li><b>Adverse selection:</b> those who accept the conditions are not a random sample; top funds need no index.</li>
<li><b>Selection by track record:</b> the back-calculated history looks good, the future is ordinary.</li>
<li><b>Differing construction:</b> choice, weights and rebalancing rules lead to large differences between providers.</li></ul>
<p>Result: investable indices have generally returned less than their non-investable siblings. A cheaper route to the same beta is replication: <a href="#/caia2ac/replication">Hedge Fund Replication</a>.</p>`],
      ['df-amf', 'Alternative mutual funds', 'Alternative mutual funds and exchange-traded funds', T`
<table class="t"><tr><th>Advantages for the manager</th><th>Advantages for the investor</th><th>Risks</th></tr>
<tr><td>access to a far larger pool of capital</td><td>transparency, daily liquidity, supervision</td><td>liquidity: sudden redemptions</td></tr>
<tr><td>broader base of investors, less dependence on a few</td><td>no minimum wealth</td><td>leverage hidden in futures and leveraged funds</td></tr>
<tr><td>registration already required, so few additional duties</td><td>lower fees; in the US no asymmetric performance fee</td><td>better trades may go to the hedge fund paying performance fees</td></tr></table>
<viz liq>
<p>US rules limit illiquid assets to 15% and borrowing to about a third; European UCITS funds may charge performance fees. The restrictions cost return: an alternative mutual fund is a relative of the hedge fund, not a twin.</p>
<p><b>Exchange-traded versions</b> offer three more advantages: trading during the day, daily disclosure of holdings, and tax efficiency through redemption in kind (the fund hands over appreciated securities rather than selling them). The best-known products of this kind replicate a fund-of-funds index with other exchange-traded funds.</p>
<viz acc>`],
      ['df-prac', 'In practice', 'How is it done in practice? From fund of funds to direct', T`
<ol class="steps">
<li><b>Start</b><span class="who">university endowment, 900 million</span><p>10% hedge funds through two funds of funds; total costs of the second layer 1.3 million a year.</p></li>
<li><b>Look-through</b><span class="who">consultant</span><p>71 funds underneath, 9 held twice. Beta 0.31, alpha after fees 0.2%.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>One fund of funds stays for niche managers (40%), the rest will be built directly.</p></li>
<li><b>Risk budget</b><p>Volatility target 4.5%; inverse volatility as starting point, at most 25% per strategy and 8% per fund.</p></li>
<li><b>Selection</b><p>From 340 names to 45 by numerical screen, to 14 after meetings, to 11 after operational due diligence.</p></li>
<li><b>Implementation</b><p>Four tranches over 14 months, as notice periods permit.</p></li>
<li><b>Monitoring</b><p>Monthly exposures, twice-yearly visits, one fund terminated after its risk manager left.</p></li>
<li><b>After three years</b><p>Net return 0.9 points higher; of these 0.7 points are saved fees. The committee attributes little to selection.</p></li>
</ol>`],
    ],
    viz: { div: vizDiv, sel: vizSel, net: vizNet, w: vizW, mvo: vizMvo, pick: vizPick, liq: vizLiq, val: vizVal, acc: vizAcc },
    qa: [
      ['Compare the direct, delegated and indexed approaches to hedge fund investing.', 'Direct: the investor selects single funds, saves the second fee layer and has control, but needs staff, minimum amounts and access. Delegated: a fund of funds provides sourcing, due diligence, selection, construction and monitoring for an additional fee. Indexed: a product follows an investable or replicated index; cheap and simple, but limited to the average and to the range of willing funds.', ['costs and control', 'five services', 'average return']],
      ['Explain netting risk and why it favours a multi-strategy fund.', 'In a fund of funds each manager charges a performance fee on their own gain, irrespective of losses elsewhere; so the investor pays such fees even if the total result is zero. In a multi-strategy fund the fee is based on the netted result. The advantage disappears if the manager passes the bonuses of the teams on to investors.', ['fee per manager', 'netted base', 'pass-through']],
      ['Why do returns of funds of funds give a more realistic picture of the industry than hedge fund databases?', 'They contain the actual experience with all funds held, including those which failed or stopped reporting: hardly any survivorship and selection bias. A newly bought fund counts only from its purchase, so no instant-history bias. And funds of funds have lower mortality themselves. They are net of a second fee layer, however.', ['survivorship, selection', 'instant history', 'net of fees']],
      ['Discuss strengths and weaknesses of three weighting methods.', 'By assets: simple, but follows inflows into strategies with falling alpha, and data are unreliable. Equal: objective and robust, but ignores differences in volatility and correlation. Inverse volatility: balances risk contributions, exactly so with equal correlations, but uses historical volatility and ignores correlations. Optimisation uses more information, but amplifies estimation errors.', ['assets', 'equal', 'inverse volatility']],
      ['What are the main benefits and risks of alternative mutual funds?', 'Benefits: transparency, daily liquidity, supervision, no minimum wealth, lower fees. Risks: redemptions may force sales of less liquid positions; leverage may be embedded in derivatives or leveraged funds and is not visible in borrowing; and a manager running a hedge fund side by side has an incentive to allocate better trades there.', ['three benefits', 'three risks', 'fit of liquidity']],
    ],
    probs: [
      ['Inverse volatility (4 points)', 'Three strategies have volatilities of 4%, 8% and 16%; all correlations 0.3. Weights by inverse volatility? Volatility of the portfolio?', [
        ['Inverses', T`$$25 + 12.5 + 6.25 = 43.75$$`],
        ['Weights', T`$$57.1\%,\quad 28.6\%,\quad 14.3\%$$`],
        ['Each contributes', T`$$w_i\sigma_i = 2.286\%$$`],
        ['Volatility', T`$$2.286\%\cdot\sqrt{3 + 6\cdot 0.3} = 5.01\%$$`]]],
      ['Netting (4 points)', 'Two managers with equal capital earn +24% and −12% after management fees; performance fee 20%. The fund of funds charges 1% and then 10%. Net result, compared with a multi-strategy fund with the same teams and 20%?', [
        ['Managers', T`$$\tfrac12(24 - 4.8) + \tfrac12(-12) = 3.6\%$$`],
        ['Fund of funds', T`$$3.6 - 1 = 2.6;\quad 2.6 - 0.26 = 2.34\%$$`],
        ['Multi-strategy', T`$$6\% - 0.2\cdot 6\% = 4.8\%$$`],
        ['Difference', T`$$2.46\ \text{points}$$`]]],
      ['Number of funds (3 points)', 'Funds with volatility 7% and correlation 0.4. Volatility with 10 funds? With infinitely many? Assessment?', [
        ['10 funds', T`$$7\%\cdot\sqrt{0.1 + 0.9\cdot 0.4} = 4.75\%$$`],
        ['Limit', T`$$7\%\cdot\sqrt{0.4} = 4.43\%$$`],
        ['Assessment', 'Ten funds already reach 88% of the possible reduction.']]],
      ['Liquid alternatives (4 points)', 'A fund with 500 million has 14% illiquid assets. Investors withdraw 35%, paid from liquid assets. New illiquid share? What must be sold to return to 15%, and what does it cost at a discount of 12%?', [
        ['Share', T`$$70/325 = 21.5\%$$`],
        ['Sale', T`$$70 - 0.15\cdot 325 = 21.25\ \text{million}$$`],
        ['Cost', T`$$0.12\cdot 21.25 = 2.55\ \text{million}\ (0.78\%)$$`]]],
      ['Direct or delegated? (4 points)', 'An investor wants 300 million in hedge funds. Own team, consultant and data cost 2.5 million a year. A fund of funds charges 1% and 5% of the net gain after this fee; expected return after the managers’ fees 6%. Costs? From what size is the direct way cheaper?', [
        ['Fund of funds', T`$$1\% + 5\%\cdot(6\% - 1\%) = 1.25\% = 3.75\ \text{million}$$`],
        ['Direct', T`$$2.5/300 = 0.83\%$$`],
        ['Threshold', T`$$2.5/1.25\% = 200\ \text{million}$$`],
        ['Reservation', 'Holds only if the own team selects equally well.']]],
    ],
    vignette: '<p><b>Case.</b> The Kestrel Foundation considers 80 million for hedge funds; it has two investment employees. <b>Option 1:</b> fund of funds Lindqvist, 36 funds, fees 1% and 5%. In the past year manager X (weight 50%) earned +18%, the others −10% in total, both after management fees, performance fee 20%. <b>Option 2:</b> a multi-strategy fund with the same results per team. <b>Option 3:</b> an investable index whose back-calculated history shows 11% a year; since launch it has earned 4%.</p><p>Strategy volatilities at Lindqvist: equity 10%, macro 5%, arbitrage 4%. The chief investment officer, Priya Novak, says: “We weight by assets, that is what everybody does. And convertible arbitrage is out of the question, after what happened to us in 2008.”</p>',
    mcq: [
      ['Which consideration speaks most against direct investment for Kestrel?', ['size and staff do not carry the fixed effort', 'fund of funds have no fees', 'direct investment is illegal', 'consultants are unavailable'], 0, 'Selecting and monitoring dozens of funds requires a team. Two employees cannot do this alongside other work.'],
      ['Lindqvist belongs to the type:', ['diversified', 'concentrated', 'single strategy', 'tactical'], 0, '30 to 50 funds.'],
      ['Result of Option 1 after performance fees of the managers, before Lindqvist’s fees:', ['2.2%', '4.0%', '3.2%', '0.4%'], 0, '½ · (18 − 3.6) − ½ · 10.'],
      ['Result of Option 2 after a 20% performance fee:', ['3.2%', '2.2%', '4.0%', '14.4%'], 0, '4% · 0.8.'],
      ['The difference is due to:', ['netting risk', 'survivorship bias', 'adverse selection', 'embedded leverage'], 0, 'In the fund of funds manager X receives a performance fee although the total result is much lower. In the multi-strategy fund losses are deducted first.'],
      ['Which statement speaks for Option 1 against Option 2?', ['a loss of one manager does not reach the others', 'capital is shifted within days', 'only one layer of fees', 'full netting of fees'], 0, 'No cross-liability.'],
      ['The most plausible explanation for 11% before and 4% after launch:', ['funds were chosen by their past results', 'the index is not investable', 'fees were too low', 'the fund managers cheated'], 0, 'Whoever puts together an index afterwards takes the winners of the past. After launch chance no longer helps.'],
      ['Inverse volatility weight of equity:', ['18.2%', '33.3%', '10.0%', '52.6%'], 0, '10 / (10 + 20 + 25).'],
      ['A problem of Novak’s weighting by assets:', ['capital flows into strategies whose alpha is already falling', 'it requires correlations', 'it favours small strategies', 'it needs expected returns'], 0, 'The largest strategies are those that have attracted most money, and with it the opportunities have become scarcer.'],
      ['Novak’s remark on convertible arbitrage is an example of:', ['personal allocation bias', 'constrained optimisation', 'instant history', 'risk parity'], 0, 'One bad experience is a single observation. It determines the opinion more strongly than data on risk and return.'],
      ['According to the study of value added in stress the most reliable source was:', ['strategic allocation', 'tactical allocation', 'fund selection', 'leverage'], 0, 'In a crisis it mattered which strategies had been chosen from the outset. Changes came too late or cost money.'],
      ['If Kestrel chose a liquid alternative mutual fund, its largest risk would be:', ['redemptions meeting less liquid holdings', 'a ten-year lockup', 'capital calls', 'missing supervision'], 0, 'Investors may leave any day. If many do so, liquid holdings are sold first and what remains is illiquid.'],
    ],
    sum: {
      formulas: [['inverse volatility', T`$w_i = \dfrac{1/\sigma_i}{\sum_j 1/\sigma_j}$`, ''], ['equal funds', T`$\sigma_P = \sigma\sqrt{\tfrac1N + (1 - \tfrac1N)\rho}$`, T`limit $\sigma\sqrt\rho$`], ['optimal weights', T`$w \propto \Sigma^{-1}\mu$`, 'sensitive to errors'], ['netting', 'fee on Σ of gains instead of net gain', ''], ['value of selection', 'accuracy · dispersion · advantage of the chosen', '']],
      mistakes: [['More funds = always better.', 'Little effect beyond 15.'], ['Total zero = no performance fee.', 'Winners charge anyway.'], ['Back-calculated index = expectation.', 'Selected in retrospect.'], ['Liquid shell = liquid assets.', 'Compare both sides.']],
      terms: [['open architecture', 'choice among all managers'], ['headline risk', 'damage to reputation through news'], ['cross-collateralisation', 'one position is liable for another’s loss'], ['UCITS', 'European rules for retail funds'], ['redemption in kind', 'payment in securities'], ['pro forma', 'back-calculated']],
      goals: [['Funds of funds', '<a href="#df-fof">Part 1</a>, T1–T3, P2–P3, P5'], ['Portfolio building', '<a href="#df-port">Part 2</a>, T4, P1'], ['Investable indices', '<a href="#df-idx">Part 3</a>'], ['Alternative mutual funds', '<a href="#df-amf">Part 4</a>, T5, P4']],
      note: 'This chapter is based on the 4th edition; according to the available lists it may be missing or shortened in the 2027 curriculum. Previous: <a href="#/caia2ac/replication">Hedge Fund Replication</a>. Next: <a href="#/caia2ac/recom">Access to Real Estate and Commodities</a>. Basics: <a href="#/caia1hf/funds">Funds of Hedge Funds</a>.',
    },
    defs: { wi: ['Weight of strategy i', ''], si: ['Volatility of strategy i', ''], sj: ['Volatility of strategy j', ''], N: ['Number of funds or strategies', ''], sp: ['Volatility of the portfolio', ''], s: ['Volatility of one fund', ''], rho: ['Pairwise correlation', ''], w: ['Vector of weights', ''], Si: ['Covariance matrix', ''], mu: ['Expected returns above cash', ''] },
    symbols: [['w_i', 'wi'], [T`\sigma_i`, 'si'], [T`\sigma_j`, 'sj'], ['N', 'N'], [T`\sigma_P`, 'sp'], [T`\sigma`, 's'], [T`\rho`, 'rho'], ['w', 'w'], [T`\Sigma^{-1}`, 'Si'], [T`\Sigma`, 'Si'], [T`\mu`, 'mu']],
    terms: [['due diligence', 'Thorough examination before an investment.'], ['drawdown', 'Loss from the highest value so far.'], ['information ratio', 'Excess return over the benchmark per unit of its variation.'], ['semivolatility', 'Volatility counting only downward deviations.'], ['risk parity', 'Each part contributes the same risk.'], ['notice period', 'Time between giving notice and redemption.'], ['peer group', 'Funds with a similar strategy.']],
  });
})();
