/* CAIA Level II · Risk and Risk Management · Benchmarking and Performance Attribution
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));
  const irr = c => { const f = r => c.reduce((a, x, t) => a + x / (1 + r) ** t, 0); let a = -0.95, b = 2; if (f(a) * f(b) > 0) return NaN; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; };

  const vizBai = root => caseLab(root, 'Which requirement is violated?', 'Each benchmark has one obvious fault.', [
    ['“The average of similar funds”, published six weeks after the end of the quarter.', 1, '', 'Before the period nobody can know or buy it: not investable, not known in advance.'],
    ['“World shares” for a manager of Japanese small companies.', 0, '', 'Does not match the style.'],
    ['At the end of the year the manager chooses the index from three.', 2, '', 'Not specified in advance.'],
    ['An index in which 40% of the bonds have had no price for months.', 3, '', 'Return cannot be measured reliably.'],
    ['The manager says: “I have never agreed to this index.”', 4, '', 'Not owned (accountable).'],
    ['An index of family-owned castles.', 1, '', 'It cannot be held as an alternative.'],
  ], ['Appropriate', 'Investable', 'Specified in advance', 'Measurable', 'Owned by the manager']);

  function vizOne(root) {
    const f = frame(root, 'One factor: what was market, what was the manager?', 'One year; riskless rate 2%.');
    const r = slider(f.ctr, { label: 'Return of the fund', min: -0.2, max: 0.3, step: 0.005, value: 0.12, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Return of the benchmark', min: -0.3, max: 0.3, step: 0.005, value: 0.1, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Beta', min: -0.5, max: 2, step: 0.05, value: 1.4, format: n2 }, upd);
    function upd() {
      const s = b.value * (m.value - 0.02), a = r.value - 0.02 - s, z = 45, k = 100;
      f.plot.innerHTML = bars([['Riskless rate', 0.02, MUTED], ['Market risk', s, C1], ['Specific (alpha + luck)', a, a >= 0 ? C3 : C2], ['Fund', r.value, C5]].map(([l, v, c]) => ({ label: l, off: v < 0 ? Math.max(0, z + v * k) : z, w: Math.min(45, Math.abs(v) * k), color: c, text: h1(v) })));
      f.out.innerHTML = `<span>Simple comparison: <b>${h1(r.value - m.value)}</b></span><span>Risk-adjusted: <b>${h1(a)}</b></span>`;
      explain(f.calc, [
        ['Systematic part:', T`${F(b.value, 2)}\cdot(${P(m.value, 1)} - 2\%) = ${P(s, 1)}`],
        ['Specific part:', T`${P(r.value, 1)} - 2\% - ${br(s)} = ${P(a, 1)}`],
        ['Benchmarking alone deducts the index as if beta were one. Attribution asks how much of the difference is explained by a different exposure. One year of course says little about skill: the remainder also contains luck.', null],
      ]);
    }
    upd();
  }

  function vizOmit(root) {
    const f = frame(root, 'Alpha that was only a missing factor', 'True alpha of the fund −1%. Premiums (a year): market 5%, size 2%, value 3%, momentum 5%.');
    const a = slider(f.ctr, { label: 'Exposure to size', min: -0.5, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Exposure to value', min: -0.5, max: 1, step: 0.05, value: 0.3, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Exposure to momentum', min: -0.5, max: 1, step: 0.05, value: 0.25, format: n2 }, upd);
    const g = slider(f.ctr, { label: 'Were these factors good in the period? (multiple of premium)', min: -1.5, max: 2, step: 0.25, value: 1, format: n2 }, upd);
    function upd() {
      const v = [a.value * 0.02, b.value * 0.03, c.value * 0.05].map(x => x * g.value), t = v.reduce((x, y) => x + y, 0), one = -0.01 + t, z = 45, k = 420;
      f.plot.innerHTML = bars([['Size', v[0], C5], ['Value', v[1], C4], ['Momentum', v[2], C3], ['Alpha, one factor', one, C2], ['Alpha, four factors', -0.01, C1]].map(([l, x, q]) => ({ label: l, off: x < 0 ? Math.max(0, z + x * k) : z, w: Math.min(48, Math.abs(x) * k), color: q, text: h2(x) })));
      f.out.innerHTML = `<span>Bias of the one-factor alpha: <b>${h2(t)}</b></span>`;
      explain(f.calc, [
        ['Omitted factors:', T`${F(a.value, 2)}\cdot ${br(0.02 * g.value, 1)} + ${F(b.value, 2)}\cdot ${br(0.03 * g.value, 1)} + ${F(c.value, 2)}\cdot ${br(0.05 * g.value, 1)} = ${P(t, 2)}`],
        ['One-factor alpha:', T`-1\% + ${br(t, 2)} = ${P(one, 2)}`],
        ['If the omitted factors did well, a fund with positive exposure is overestimated; if badly, underestimated. (Simplified: the factors are uncorrelated with the market.)', null],
      ]);
    }
    upd();
  }

  function vizCom(root) {
    const f = frame(root, 'Two commodity indices, one market', 'Energy, metals, agriculture; one year.');
    const w = slider(f.ctr, { label: 'Energy weight of the index', min: 0.2, max: 0.7, step: 0.01, value: 0.63, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Spot return of energy', min: -0.5, max: 0.6, step: 0.05, value: -0.25, format: h0 }, upd);
    const o = slider(f.ctr, { label: 'Spot return of the rest', min: -0.3, max: 0.4, step: 0.05, value: 0.05, format: h0 }, upd);
    const r = slider(f.ctr, { label: 'Roll yield', min: -0.15, max: 0.1, step: 0.01, value: -0.06, format: h0 }, upd);
    const c = slider(f.ctr, { label: 'Interest on collateral', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const I = x => x * e.value + (1 - x) * o.value, A = [w.value, 0.3], z = 50, k = 85;
      f.plot.innerHTML = bars([['Chosen: spot', I(A[0]), C1], ['excess return', I(A[0]) + r.value, C4], ['total return', I(A[0]) + r.value + c.value, C3], ['30% energy: spot', I(0.3), C1], ['excess return', I(0.3) + r.value, C4], ['total return', I(0.3) + r.value + c.value, C3]].map(([l, x, q]) => ({ label: l, off: x < 0 ? Math.max(0, z + x * k) : z, w: Math.min(50, Math.abs(x) * k), color: q, text: h1(x) })));
      f.out.innerHTML = `<span>Difference due to weights alone: <b>${h1(I(A[0]) - I(0.3))}</b></span>`;
      explain(f.calc, [
        ['Spot:', T`${F(w.value, 2)}\cdot ${br(e.value, 0)} + ${F(1 - w.value, 2)}\cdot ${br(o.value, 0)} = ${P(I(w.value), 1)}`],
        ['Excess and total return:', T`${br(I(w.value))} + ${br(r.value, 0)} = ${P(I(w.value) + r.value, 1)};\quad {}+ ${P(c.value, 1)} = ${P(I(w.value) + r.value + c.value, 1)}`],
        ['A production-weighted index is mainly an energy index. “The commodity market” does not exist: the choice of index is itself an investment decision. (Approximation: parts are added.)', null],
      ]);
    }
    upd();
  }

  function vizCta(root) {
    const f = frame(root, 'Trend follower or trend index?', 'Attribution of a CTA’s return: beta to a simple trend-following index and the rest.');
    const r = slider(f.ctr, { label: 'Yearly excess return of the CTA', min: -0.05, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Beta to the trend index', min: 0, max: 2, step: 0.05, value: 1.1, format: n2 }, upd);
    const i = slider(f.ctr, { label: 'Excess return of the trend index', min: -0.08, max: 0.12, step: 0.005, value: 0.03, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Cost of a product tracking the index', min: 0, max: 0.02, step: 0.001, value: 0.006, format: p1 }, upd);
    function upd() {
      const s = b.value * i.value, a = r.value - s, z = 35, k = 250;
      f.plot.innerHTML = bars([['Return of the CTA', r.value, C5], ['Explained by the index', s, C1], ['Rest', a, a >= 0 ? C3 : C2]].map(([l, x, q]) => ({ label: l, off: x < 0 ? Math.max(0, z + x * k) : z, w: Math.min(55, Math.abs(x) * k), color: q, text: h1(x) })));
      f.out.innerHTML = `<span>Advantage over the cheap product (same beta): <b>${h1(r.value - (s - b.value * c.value))}</b></span><span>Share explained: <b>${r.value > 0 ? p0(s / r.value) : '–'}</b></span>`;
      explain(f.calc, [
        ['Explained:', T`${F(b.value, 2)}\cdot ${br(i.value)} = ${P(s, 1)}`],
        ['Rest:', T`${br(r.value)} - ${br(s)} = ${P(a, 1)}`],
        ['In studies less than half of the excess return of trend followers was due to exposure to such an index. For discretionary managers the beta is near zero: for them the group of peers remains.', null],
      ]);
    }
    upd();
  }

  function vizPme(root) {
    const f = frame(root, 'The public market equivalent (Long–Nickels)', 'Fund: calls 100, 60, 40 in years 0–2; distributions in years 5–7, final value in year 8.');
    const d = slider(f.ctr, { label: 'Distribution in each of years 5, 6, 7', min: 0, max: 150, step: 5, value: 60, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Net asset value in year 8', min: 0, max: 400, step: 10, value: 180, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Market in years 1–4 (a year)', min: -0.2, max: 0.25, step: 0.01, value: 0.04, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Market in years 5–8 (a year)', min: -0.2, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const cf = [-100, -60, -40, 0, 0, d.value, d.value, d.value], q = []; let W = 0; cf.forEach((c, t) => { W = W * (t === 0 ? 1 : 1 + (t <= 4 ? a.value : b.value)) - c; q.push(W); }); W *= 1 + b.value;
      const i = irr([...cf, v.value]), j = irr([...cf, W]);
      f.plot.innerHTML = table(['Year', '0', '1', '2', '3', '4', '5', '6', '7', '8'], [['Fund'].concat(cf.map(n0), [n0(v.value)]), ['Same money in the index'].concat(q.map(n0), [n0(W)])], [1]);
      f.out.innerHTML = `<span>IRR of the fund: <b>${isFinite(i) ? p1(i) : 'none'}</b></span><span>IRR of the index with the same payments: <b>${isFinite(j) ? p1(j) : 'does not exist (balance negative)'}</b></span>${isFinite(i) && isFinite(j) ? `<span>Difference: <b>${h1(i - j)}</b></span>` : ''}`;
      explain(f.calc, [
        ['Year 1 in the index:', T`100\cdot ${F(1 + a.value, 2)} + 60 = ${F(q[1], 1)}`],
        ['Year 8:', T`${F(q[7], 1)}\cdot ${F(1 + b.value, 2)} = ${F(W, 1)}\quad\text{against } ${v.value}`],
        [W < 0 ? 'The index would have run out of money before the end: the fund was far better, but the method yields no IRR.' : v.value > W ? 'The fund has more left than the index would: it beat the market.' : 'The index would have left more: the fund did not beat the market, however good its IRR looks.', null],
      ]);
    }
    upd();
  }

  function vizQua(root) {
    const f = frame(root, 'Why does everyone belong to the top quartile?', '200 funds. Each may choose the most favourable of several comparisons (vintage, region, size, database, date, measure).');
    const k = slider(f.ctr, { label: 'Number of comparisons to choose from', min: 1, max: 12, step: 1, value: 5, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Similarity of the comparisons (correlation)', min: 0, max: 0.95, step: 0.05, value: 0.6, format: n2 }, upd);
    let seed = 1; button(f, 'New funds', () => { seed++; upd(); });
    function upd() {
      const run = K => { const R = rng(seed), t = 0.6745; let h = 0; for (let i = 0; i < 200; i++) { const z = normal(R); let ok = false; for (let j = 0; j < 12; j++) { const x = Math.sqrt(c.value) * z + Math.sqrt(1 - c.value) * normal(R); if (j < K && x > t) ok = true; } if (ok) h++; } return h / 200; }, D = Array.from({ length: 12 }, (_, i) => [i + 1, run(i + 1)]);
      draw(f.plot, { height: 190, x: { domain: [1, 12], label: 'Number of comparisons', format: n0 }, y: { domain: [0, 1], label: '“Top quartile”', format: p0 }, series: [{ type: 'hline', value: 0.25, color: MUTED, dash: true }, { type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: [D[k.value - 1]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Funds that can call themselves top quartile: <b>${p0(D[k.value - 1][1])}</b></span>`;
      explain(f.calc, [
        ['With independent comparisons it would be:', T`1 - 0.75^{${k.value}} = ${P(1 - 0.75 ** k.value, 0)}`],
        ['Therefore always ask: top quartile of which group, by which measure, at which date, according to which database, and what is its rank by net multiple?', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'What return should real estate promise?', 'Risk premium approach: ten-year government bond + spread for the style.');
    const r = slider(f.ctr, { label: 'Ten-year government bond', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Spread of core property', min: 0.005, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Additional premium: value-added', min: 0, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    const o = slider(f.ctr, { label: 'Further premium: opportunistic', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Net operating income of a house of 40 million (million)', min: 1, max: 5, step: 0.1, value: 2.1, format: n1 }, upd);
    function upd() {
      const a = r.value + s.value, b = a + v.value, d = b + o.value, cap = c.value / 40;
      f.plot.innerHTML = bars([['Core', a, C3], ['Value-added', b, C4], ['Opportunistic', d, C2], ['Cap rate of the house', cap, C1]].map(([l, x, q]) => ({ label: l, off: 0, w: Math.min(100, x * 380), color: q, text: p1(x) })));
      f.out.innerHTML = `<span>Cap rate spread of the house: <b>${h2(cap - r.value)}</b></span><span>${cap >= a ? 'Sufficient for core' : `Rent growth needed: <b>${p1(a - cap)}</b> a year`}</span>`;
      explain(f.calc, [
        ['Cap rate:', T`\frac{${F(c.value, 1)}}{40} = ${P(cap, 2)}`],
        ['Core requirement:', T`${P(r.value, 2)} + ${P(s.value, 2)} = ${P(a, 2)}`],
        ['The cap rate equals the expected return only if value does not change and no renovation is needed. For riskier styles observed cap rates say little (a half-empty house has a low income today), so premiums on top of core are used.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2rm/benchmark', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management',
    title: 'Benchmarking and Performance Attribution',
    lead: '“We earned 12%.” Compared with what? The answer decides whether it was good, whether we pay a performance fee, and whether we find skill where there was only a rising market. With alternatives the choice of benchmark is often more important than the return itself.',
    tex: T`R - R_f = \htmlClass{c-prem}{\alpha} + \htmlClass{c-beta}{\beta\,(R_b - R_f)} + e`,
    legend: [['c-prem', 'what the manager added'], ['c-beta', 'what the market brought']],
    story: [
      ['bm-fac', '<path d="M12 54 L108 12" stroke="currentColor" stroke-width="4"/><circle cx="34" cy="36" r="5" fill="var(--hero-accent)"/><circle cx="54" cy="28" r="5" fill="var(--hero-accent)"/><circle cx="70" cy="34" r="5" fill="var(--hero-accent)"/><circle cx="88" cy="14" r="5" fill="var(--hero-accent)"/>', 'One factor and many', 'What is alpha?'],
      ['bm-fut', '<rect x="16" y="14" width="22" height="42" fill="var(--hero-accent)"/><rect x="48" y="30" width="22" height="26" fill="currentColor"/><rect x="80" y="40" width="22" height="16" fill="currentColor" opacity=".5"/>', 'Futures and commodities', 'Weights and rolling'],
      ['bm-pe', '<path d="M10 32 H110" stroke="currentColor" stroke-width="3"/><path d="M20 32 V52 M36 32 V46" stroke="currentColor" stroke-width="7"/><path d="M68 32 V20 M84 32 V14 M100 32 V8" stroke="var(--hero-accent)" stroke-width="7"/>', 'Private equity', 'PME and peers'],
      ['bm-re', '<path d="M22 56 V26 L60 8 L98 26 V56 Z" fill="none" stroke="currentColor" stroke-width="4"/><rect x="50" y="34" width="20" height="22" fill="var(--hero-accent)"/>', 'Real estate', 'Cap rate and premium'],
    ],
    secs: [
      ['bm-theory', 'Theory', 'Theory: compared with what?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Benchmark</b><p>Investment or rate with which we compare a result.</p></div>
<div><b>Active return</b><p>Return − benchmark return.</p></div>
<div><b>Attribution</b><p>Dividing the return into causes.</p></div>
<div><b>Peer group</b><p>Comparable funds; their results serve as a measure.</p></div>
<div><b>Style index</b><p>Index made of funds with a similar strategy.</p></div>
<div><b>Hurdle rate</b><p>Fixed or floating minimum return.</p></div>
<div><b>Alpha</b><p>Return not explained by risk factors.</p></div>
<div><b>Specification error</b><p>The model lacks an important factor or uses the wrong one.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Until the 1960s banks simply reported how much clients’ assets had grown, including deposits. In 1968 the American Bank Administration Institute recommended measuring returns independently of deposits and withdrawals. In the same year Michael Jensen published his study of 115 mutual funds: after adjusting for market risk they did on average about 1% worse a year than the market. The word “alpha” in this sense comes from his equation. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: benchmarking is a norm, attribution an explanation</h3>
<p>The benchmark says beforehand what the return <i>should</i> be like; attribution explains afterwards why it differed. Both are only as good as the model behind them. If the model lacks a factor, its effect appears in alpha, and we pay a performance fee for something an index fund could deliver.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The benchmark has the same risks.</b> Otherwise the difference reflects risk, not skill.</p>
<p><b>2. Betas are constant.</b> With hedge funds they often change: see <a href="#/caia2me/multivariate">multivariate methods</a>.</p>
<p><b>3. Returns are measured honestly.</b> Smoothed values lower beta and raise alpha.</p>
<p><b>4. The comparison was fixed beforehand.</b> A comparison chosen afterwards always flatters.</p>
</div>`],
      ['bm-fac', 'One factor and many', 'From one factor to many', T`
<h3>The seven Bailey criteria</h3>
<p>A good benchmark is <b>unambiguous</b> (names and weights known), <b>investable</b>, <b>measurable</b>, <b>appropriate</b> to the style, <b>reflective of current opinions</b> (the manager has a view on its components), <b>specified in advance</b>, and <b>owned</b> (the manager accepts it).</p>
<viz bai>
<viz one>
<div class="fgrid"><div class="fcard"><span class="flabel">One factor</span>$$R_t - R_f = \alpha + \beta\,(R_{b,t} - R_f) + e_t$$</div>
<div class="fcard"><span class="flabel">Several factors</span>$$R_t - R_f = \alpha + \sum_k \beta_k F_{k,t} + e_t$$</div></div>
<viz omit>
<h3>Why is one factor not sufficient for alternatives?</h3>
<ol><li><b>Several periods:</b> investment opportunities change (rates, spreads), and hedging these changes also has a price.</li>
<li><b>Returns are not normal:</b> investors demand compensation for skewness and fat tails.</li>
<li><b>Illiquidity</b>, taxes, indivisibility obstruct perfect diversification.</li>
<li><b>Own assets and liabilities</b> of investors: “bad times” do not mean the same for everyone.</li></ol>
<p><b>Liquid alternatives:</b> they publish daily prices, but mixed and changing exposures make it difficult to find an appropriate benchmark. Cash as a benchmark gives the wrong impression that the fund is almost riskless; a peer group is mostly just measurable, and fulfils few of the other criteria.</p>`],
      ['bm-fut', 'Futures and commodities', 'Commodities and managed futures', T`
<h3>Four decisions in a commodity index</h3>
<table class="t"><tr><th>Question</th><th>Options</th></tr>
<tr><td>Fixed value or fixed quantity?</td><td>constant weights with continual rebalancing, or a constant basket</td></tr>
<tr><td>Weighting (the most important)</td><td>world production (S&amp;P GSCI: energy around 60%), liquidity and production with caps (Bloomberg: about 30%), open interest</td></tr>
<tr><td>Which return?</td><td>excess return (spot + roll) or total return (+ interest on collateral)</td></tr>
<tr><td>Rolling</td><td>where on the curve, when, how</td></tr></table>
<viz com>
<p><b>Three generations:</b> first: long only, nearest contract, much energy. Second: spread along the curve to reduce the roll cost. Third: active selection, also short.</p>
<h3>Managed futures (CTAs)</h3>
<table class="t"><tr><th>Benchmark</th><th>Assessment</th></tr>
<tr><td>Long-only futures index</td><td>unsuitable: CTAs are as often short as long</td></tr>
<tr><td>Peer group</td><td>best for discretionary CTAs; not investable, survivorship bias</td></tr>
<tr><td>Algorithmic trend index (such as the MLM index)</td><td>good for trend followers, transparent and investable</td></tr></table>
<viz cta>`],
      ['bm-pe', 'Private equity', 'Private equity: listed index, PME, peers', T`
<table class="t"><tr><th>Approach</th><th>Problem</th></tr>
<tr><td>Listed private equity firms</td><td>shares of <i>managers</i>, driven by fee income; behave like small-cap shares</td></tr>
<tr><td>Public index + premium</td><td>ignores the timing of payments</td></tr>
<tr><td><b>Public market equivalent (PME)</b></td><td>same payments in an index; depends on the choice of index; no IRR if the balance turns negative</td></tr>
<tr><td>Peer group by vintage</td><td>not investable; small groups; databases differ</td></tr></table>
<viz pme>
<p><b>The steps:</b> (1) IRR of the fund; (2) each call is paid into the index, each distribution taken out of it, and the final balance replaces the fund’s net asset value; (3) IRR of this series; (4) difference. Other variants (Kaplan–Schoar, PME+, direct alpha): <a href="#/caia2ac/listed">Private versus Listed Assets</a>.</p>
<viz qua>`],
      ['bm-re', 'Real estate', 'Benchmarks for real estate', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Cap rate</span>$$\text{cap rate} = \frac{NOI}{V}$$</div>
<div class="fcard"><span class="flabel">Risk premium approach</span>$$E[R_i] = R_f + \text{premium}_i$$</div></div>
<viz cap>
<table class="t"><tr><th></th><th>Core</th><th>Value-added, opportunistic</th></tr>
<tr><td>Cap rates observed</td><td>good starting point</td><td>misleading: today’s income is untypical</td></tr>
<tr><td>Premium over government bonds</td><td>usually 2–3% over ten-year bonds</td><td>core + additional premium</td></tr>
<tr><td>Fixed target</td><td>rarely</td><td>often: “at least 12%”</td></tr></table>
<p>The premium approach adapts to interest rates and inflation: at the same premium it yields a higher target when rates are high. It uses the ten-year bond, since houses are held for long. The best-known return index of American core property (NPI) is based on appraisals; on its smoothing see <a href="#/caia2me/reval">Valuing Private Real Estate</a>.</p>`],
      ['bm-prac', 'In practice', 'How is it done in practice? A foundation revises its reports', T`
<ol class="steps">
<li><b>The report</b><span class="who">adviser</span><p>“18 out of 20 managers beat their benchmarks.” The foundation as a whole lags behind its target by 1.2%.</p></li>
<li><b>How is that possible?</b><span class="who">new analyst</span><p>Eleven managers chose their own benchmark; seven of them are measured against cash.</p></li>
<li><b>Regressions</b><p>Five years monthly, market, size, value, momentum, credit, trend. Average alpha: from +2.4% to −0.3%.</p></li>
<li><b>Three real finds</b><p>Three managers have alpha of 2–4% also with all factors; two are among the least talked about.</p></li>
<li><b>Private equity</b><p>“Top quartile”: with one database and net multiple it is the second quartile. PME difference: +1.1%.</p></li>
<li><b>New rules</b><p>Benchmark in the contract, seven criteria ticked off, no change without the committee’s approval.</p></li>
<li><b>Fees</b><p>Four hedge funds with a performance fee over cash: two accept a beta-adjusted hurdle, two leave.</p></li>
<li><b>Result</b><p>Next report: “9 out of 18.” Less pleasant and more useful.</p></li>
</ol>`],
    ],
    viz: { bai: vizBai, one: vizOne, omit: vizOmit, com: vizCom, cta: vizCta, pme: vizPme, qua: vizQua, cap: vizCap },
    qa: [
      ['Distinguish benchmarking and performance attribution.', 'Benchmarking is normative: it states beforehand which return is to be expected, and the active return is the difference from it. Attribution is explanatory: afterwards it divides the return into factor exposures and a remainder. The first is simpler and also serves for planning; the second shows whether a difference came from risk or perhaps from skill.', ['norm, beforehand', 'explanation, afterwards', 'risk or skill']],
      ['What happens if a systematic factor is omitted from the attribution?', 'Its effect goes into the intercept. If the factor earned a positive premium in the period and the fund had positive exposure, alpha is overestimated; with a negative premium or exposure underestimated. A fund with exposure to small, cheap, rising shares can thus have a positive one-factor and a negative multi-factor alpha.', ['effect in alpha', 'direction of the bias', 'example']],
      ['Give four reasons why the CAPM is insufficient for alternative investments.', 'Investors plan for several periods, in which opportunities change; returns are skewed with fat tails; illiquidity, taxes, and indivisibility hinder diversification and are themselves priced; and investors have specific assets and liabilities, so “bad times” differ among them. Each may justify further factors.', ['several periods', 'non-normality', 'illiquidity', 'own assets, liabilities']],
      ['Explain the logic of the public market equivalent method.', 'It asks what would have become of the same payments in a public index. Calls buy units of the index, distributions sell them; what is left at the end replaces the fund’s final value. The IRR of this series is comparable with that of the fund, as timing is identical. If the fund’s final value exceeds the index balance, the fund did better.', ['same payments', 'balance in the index', 'two IRRs']],
      ['Why may far more than a quarter of funds claim to be “top quartile”?', 'The peer group, vintage definition, region, size class, database, date and measure (IRR, multiple, gross or net) can all be chosen, and each fund picks the combination in which it looks best. Figures from the middle of the fund’s life are also uncertain. The investor should prescribe one definition for all.', ['freedom of choice', 'interim values', 'uniform definition']],
    ],
    probs: [
      ['One factor (3 points)', 'Fund 15%, benchmark 11%, riskless rate 3%, beta 1.6. Active return, systematic and specific part?', [
        ['Active return', T`$$15 - 11 = +4\%$$`],
        ['Systematic', T`$$1.6\cdot(11 - 3) = 12.8\%$$`],
        ['Specific', T`$$15 - 3 - 12.8 = -0.8\%$$`],
        ['Meaning', 'The entire advantage came from higher risk.']]],
      ['Several factors (3 points)', 'Excess return 9%. Betas: market 0.7, size 0.5, value 0.2. Factor returns: 6%, 4%, −2%. Alpha with the market only and with all three?', [
        ['One', T`$$9 - 4.2 = 4.8\%$$`],
        ['Three', T`$$9 - (4.2 + 2.0 - 0.4) = 3.2\%$$`]]],
      ['PME (4 points)', 'Calls: 100 at the start, 50 after one year. Value after four years: 240. Index: −10%, then +8% each in the following three years. Final balance in the index? IRRs? (Check: fund 13.6%, index 4.5%.)', [
        ['Year 1', T`$$100\cdot 0.9 + 50 = 140$$`],
        ['Year 4', T`$$140\cdot 1.08^3 = 176.4$$`],
        ['Fund', T`$$-100 - \frac{50}{1.136} + \frac{240}{1.136^4} \approx 0:\ 13.6\%$$`],
        ['Index', T`$$-100 - \frac{50}{1.045} + \frac{176.4}{1.045^4} \approx 0:\ 4.5\%$$`]]],
      ['Real estate (3 points)', 'House: 24 million, net operating income 1.32 million. Ten-year bond 3.25%; usual core spread 2.5%. Cap rate, spread? Growth of rents and value needed?', [
        ['Cap rate', T`$$1.32/24 = 5.5\%$$`],
        ['Spread', T`$$5.5 - 3.25 = 2.25\%$$`],
        ['Growth', T`$$5.75 - 5.5 = 0.25\%\ \text{a year}$$`]]],
      ['Commodity index (3 points)', 'Energy −20%, others +10%. Index A: 60% energy; B: 30%. Roll −4%, interest 2.5%. Excess and total return of both?', [
        ['Spot', T`$$A: -12 + 4 = -8\%;\quad B: -6 + 7 = +1\%$$`],
        ['Excess', T`$$-12\%;\quad -3\%$$`],
        ['Total', T`$$-9.5\%;\quad -0.5\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> The Aldermoor Endowment evaluates three managers. <b>Corvane Long/Short</b>: return 13%, beta 0.9 to world shares, which rose by 12%; riskless rate 3%. Its contract states: benchmark = three-month bills. A regression with four factors shows considerable exposure to small and cheap shares and an alpha of −1.5%.</p><p><b>Trellis Futures</b> is a discretionary commodity trader without a fixed system. <b>Ostrava Partners III</b>, a buyout fund, calls itself “top quartile”: IRR 16%. With the same payments world shares would have yielded an IRR of 14.5%.</p>',
    mcq: [
      ['Corvane’s return above its contractual benchmark:', ['10%', '1%', '13%', '4%'], 0, '13 − 3.'],
      ['Its specific return with one factor:', ['1.9%', '10.0%', '−1.5%', '4.9%'], 0, '13 − 3 − 0.9 · 9.'],
      ['Why is the four-factor alpha lower?', ['size and value did well, and the fund had positive exposure to them', 'the fund has no beta', 'more factors always reduce alpha to zero', 'the riskless rate was omitted'], 0, 'Part of the return was a premium for these factors. This would have been available more cheaply through index funds.'],
      ['Which Bailey criterion do bills violate for Corvane?', ['appropriateness', 'investability', 'measurability', 'unambiguity'], 0, 'A fund with a beta of 0.9 moves with the share market. Bills are measurable and investable, but do not suit its style.'],
      ['The best benchmark for Trellis:', ['a group of discretionary commodity managers', 'a trend-following index', 'a long-only commodity index', 'world shares'], 0, 'Only those who work similarly allow a comparison. Trend followers use rules, and the index only buys.'],
      ['Ostrava’s advantage by the PME method:', ['+1.5%', '+16%', '−1.5%', '+14.5%'], 0, '16% − 14.5% = 1.5%: the same payments in world shares would have brought almost as much.'],
      ['On “top quartile” the endowment should ask first:', ['in which group, by which measure and at what date', 'for a discount', 'for the managers’ CVs', 'for the beta to bills'], 0, 'Depending on year, strategy, measure and reporting date, surprisingly many funds are in the best quarter.'],
      ['A listed private equity index would be inappropriate for Ostrava, because it:', ['contains shares of management firms', 'is not measurable', 'has no price', 'is too smooth'], 0, 'Shares such as those of Blackstone depend on fees and the stock market, not only on the companies in the funds.'],
      ['In a commodity index the most influential decision is:', ['the weights of the sectors', 'the date of publication', 'the currency of the prospectus', 'the number of employees'], 0, 'Whether energy has a weight of 20 or 70% changes the result more than any other rule.'],
      ['Total return − excess return of a futures index =', ['interest on collateral', 'roll yield', 'spot return', 'management fee'], 0, 'The buyer of a futures deposits the money as collateral and receives interest on it. Excess return consists of spot and roll return.'],
      ['The cap rate understates or overstates expected return, as it ignores:', ['changes of value and capital expenditure', 'net operating income', 'the price of the property', 'rents'], 0, 'It shows only the first year’s income. A building may gain or lose value and needs money for repairs.'],
      ['The target for opportunistic real estate is best derived from:', ['core return plus an additional premium', 'its present cap rate', 'the yield on bills', 'the return of the best year'], 0, 'It carries more risk than core and must bring correspondingly more. The present cap rate is low simply because the building is still empty.'],
    ],
    sum: {
      formulas: [['specific return', T`$R-R_f-\beta(R_b-R_f)$`, ''], ['total return of futures', 'spot + roll + collateral', ''], ['cap rate', '$NOI/V$', ''], ['premium approach', '$R_f$ + premium', ''], ['several choices', T`$1-0.75^k$`, 'top quartile, independent']],
      mistakes: [['Return above cash = alpha.', 'Only if there is no beta.'], ['Positive one-factor alpha = skill.', 'Check further factors.'], ['High IRR = beat the market.', 'PME.'], ['Commodity indices are alike.', 'Weights and rolling differ widely.']],
      terms: [['MLM index', 'simple trend-following index of futures'], ['open interest', 'number of outstanding contracts'], ['cohort', 'group of funds of similar age and type'], ['NPI', 'American index of core property'], ['net operating income', 'rent less running costs, before financing'], ['intercept', 'constant of a regression']],
      goals: [['One factor and many', '<a href="#bm-fac">Part 1</a>, T1–T3, P1–P2'], ['Futures and commodities', '<a href="#bm-fut">Part 2</a>, P5'], ['Private equity', '<a href="#bm-pe">Part 3</a>, T4–T5, P3'], ['Real estate', '<a href="#bm-re">Part 4</a>, P4']],
      note: 'See also: <a href="#/caia2rm/benchapp">Choosing a Benchmark in Practice</a>. Previous: <a href="#/caia2rm/tail">Cases in Tail Risk</a>. Next: <a href="#/caia2rm/liquidity">Liquidity and Funding Risks</a>.',
    },
    defs: { R: ['Return of the fund', ''], Rf: ['Riskless rate', ''], Rb: ['Return of the benchmark', ''], al: ['Alpha', 'return not explained by the factors'], be: ['Beta', 'sensitivity to the benchmark'], bk: ['Sensitivity to factor k', ''], Fk: ['Return of factor k', ''], e: ['Unexplained part', ''], V: ['Value of the property', ''], NOI: ['Net operating income', ''], Ri: ['Return of asset i', ''], k: ['Number of comparisons', ''] },
    symbols: [['R', 'R'], ['R_t', 'R'], ['R_f', 'Rf'], ['R_b', 'Rb'], ['R_{b,t}', 'Rb'], [T`\alpha`, 'al'], [T`\beta`, 'be'], [T`\beta_k`, 'bk'], ['F_{k,t}', 'Fk'], ['e', 'e'], ['e_t', 'e'], ['V', 'V'], ['NOI', 'NOI'], ['R_i', 'Ri']],
    terms: [['CTAs', 'Commodity trading advisors: managers trading futures.'], ['roll yield', 'Return from replacing an expiring contract with a later one.'], ['collateral', 'Security deposited for a loan or derivative.'], ['vintage', 'Year in which a private fund starts investing.'], ['peer group', 'Comparable funds.'], ['discretionary', 'Decided by a person, not by a fixed system.'], ['survivorship bias', 'Failed funds are missing from the data.'], ['skewness', 'Asymmetry of a distribution.']],
  });
})();
