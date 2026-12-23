/* CAIA Level II · Institutional Investors · Foundations and the Endowment Model
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function vizRule(root) {
    const f = frame(root, 'Three spending rules on the same market', 'Endowment of 1,000; long-term rate 4.5%; thirty years in money of the day.');
    const v = slider(f.ctr, { label: 'Volatility of the portfolio', min: 0.02, max: 0.25, step: 0.01, value: 0.13, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Smoothing: weight of last year’s spending', min: 0, max: 0.95, step: 0.05, value: 0.8, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Expected return', min: 0.03, max: 0.11, step: 0.005, value: 0.075, format: p1 }, upd);
    let seed = 6; button(f, 'New market', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), z = Array.from({ length: 30 }, () => m.value + v.value * normal(R)), run = kind => { let A = 1000, last = 45; const h = [1000], S = []; for (let t = 0; t < 30; t++) { const s = kind === 0 ? 0.045 * A : kind === 1 ? 0.045 * mean(h.slice(-3)) : k.value * last * 1.025 + (1 - k.value) * 0.045 * A; S.push([t + 1, s]); last = s; A = Math.max(1, (A - s) * (1 + Math.max(-0.6, z[t]))); h.push(A); } return [S, A]; }, Q = [0, 1, 2].map(run), all = Q.flatMap(q => q[0].map(d => d[1])), ch = q => sdev(q[0].slice(1).map((d, i) => d[1] / q[0][i][1] - 1));
      draw(f.plot, { height: 210, x: { domain: [1, 30], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...all) * 1.08], label: 'Yearly spending', format: n0 }, legend: [{ label: '4.5% of the value', color: C2 }, { label: 'three-year average', color: C4 }, { label: 'smoothed rule', color: C1 }], series: Q.map((q, i) => ({ type: 'line', data: q[0], color: [C2, C4, C1][i], width: 2.6 })) });
      f.out.innerHTML = `<span>Yearly fluctuation of spending: <b>${p1(ch(Q[0]))}</b> / <b>${p1(ch(Q[1]))}</b> / <b>${p1(ch(Q[2]))}</b></span>`;
      explain(f.calc, [
        ['First year with the smoothed rule (inflation 2.5%):', T`${F(k.value, 2)}\cdot 45\cdot 1.025 + ${F(1 - k.value, 2)}\cdot 4.5\%\cdot 1000 = ${F(k.value * 46.125 + (1 - k.value) * 45, 1)}`],
        ['The smoother the spending, the more the assets must absorb: after a crash the smoothed rule spends too much for some years. Stability for the university is paid for by risk of the endowment.', null],
      ]);
    }
    upd();
  }

  function vizPerp(root) {
    const f = frame(root, 'Will it be enough for the grandchildren?', '400 simulated histories; the endowment’s value after inflation. Starting value 100.');
    const m = slider(f.ctr, { label: 'Expected real return', min: 0, max: 0.1, step: 0.005, value: 0.055, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0.02, max: 0.25, step: 0.01, value: 0.13, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Spending rate', min: 0, max: 0.09, step: 0.0025, value: 0.05, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Donations (share of assets)', min: 0, max: 0.04, step: 0.0025, value: 0, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Years', min: 5, max: 60, step: 5, value: 50, format: n0 }, upd);
    function upd() {
      const R = rng(4), N = h.value, L = [100], q = [[], [], []], W = Array(400).fill(100), low = Array(400).fill(false), pts = [[[0, 100]], [[0, 100]], [[0, 100]]];
      for (let t = 1; t <= N; t++) { for (let i = 0; i < 400; i++) { W[i] = Math.max(0.01, W[i] * (1 + g.value - s.value) * Math.exp(Math.log(1 + m.value) - v.value ** 2 / 2 + v.value * normal(R))); if (W[i] < 50) low[i] = true; } const o = W.slice().sort((a, b) => a - b);[20, 200, 380].forEach((k, j) => pts[j].push([t, o[k]])); }
      const pr = W.filter(x => x < 50).length / 400, ev = low.filter(Boolean).length / 400, hi = Math.min(600, Math.max(150, ...pts[2].map(d => d[1])));
      draw(f.plot, { height: 210, x: { domain: [0, N], label: 'Year', format: n0 }, y: { domain: [0, hi], label: 'Real value', format: n0 }, series: [{ type: 'hline', value: 100, color: MUTED, dash: true }, { type: 'hline', value: 50, color: C2, dash: true }].concat(pts.map((d, j) => ({ type: 'line', data: d.map(([a, b]) => [a, Math.min(hi, b)]), color: [C4, C1, C4][j], width: j === 1 ? 3 : 2 }))) });
      f.out.innerHTML = `<span>Below half at the end: <b>${p0(pr)}</b></span><span>Below half at some time: <b>${p0(ev)}</b></span>`;
      explain(f.calc, [
        ['Growth of the typical (median) path:', T`\ln(1 + ${F(m.value, 3)}) - \frac{${F(v.value, 2)}^2}{2} + \ln(1 - ${F(s.value, 4)} + ${F(g.value, 4)}) = ${P(Math.log(1 + m.value) - v.value ** 2 / 2 + Math.log(1 + g.value - s.value), 2)}`],
        ['The middle line is the median, the outer ones the 5% and 95% paths. Volatility reduces the median even if the average return is unchanged.', null],
        ['An average real return equal to spending is not sufficient: half a percentage point less spending is worth decades.', null],
      ]);
    }
    upd();
  }

  function vizAttr(root) {
    const f = frame(root, 'Allocation, timing, selection', 'Two classes; target 60% / 40%. Benchmarks: equities 9%, private assets 13%.');
    const w = slider(f.ctr, { label: 'Actual weight of private assets', min: 0, max: 0.8, step: 0.01, value: 0.44, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Our return on equities', min: -0.05, max: 0.2, step: 0.005, value: 0.095, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Our return on private assets', min: -0.05, max: 0.3, step: 0.005, value: 0.17, format: p1 }, upd);
    function upd() {
      const pol = 0.6 * 0.09 + 0.4 * 0.13, tim = (w.value - 0.4) * (0.13 - 0.09), sel = (1 - w.value) * (a.value - 0.09) + w.value * (b.value - 0.13), t = pol + tim + sel, z = 25, k = 450;
      f.plot.innerHTML = bars([['Strategic allocation', pol, C1], ['Timing', tim, C4], ['Selection', sel, C3], ['Total', t, C5]].map(([l, v, c]) => ({ label: l, off: v < 0 ? Math.max(0, z + v * k) : z, w: Math.min(v < 0 ? z : 75, Math.abs(v) * k), color: c, text: h2(v) })));
      f.out.innerHTML = `<span>Total: <b>${p2(t)}</b>, of which above policy: <b>${h2(tim + sel)}</b></span>`;
      explain(f.calc, [
        ['Policy:', T`0.6\cdot 9\% + 0.4\cdot 13\% = ${P(pol, 1)}`],
        ['Timing:', T`(${F(w.value, 2)} - 0.40)\cdot(13\% - 9\%) = ${P(tim, 2)}`],
        ['Selection:', T`${F(1 - w.value, 2)}\cdot ${br(a.value - 0.09)} + ${F(w.value, 2)}\cdot ${br(b.value - 0.13)} = ${P(sel, 2)}`],
        ['With pension funds allocation explained over 90% of the fluctuation over time. In the advantage of top endowments, by contrast, selection dominates: this is why copying weights is not enough.', null],
      ]);
    }
    upd();
  }

  function vizDisp(root) {
    const f = frame(root, 'What is a good manager worth?', 'Assumed distance between the first and third quartile of managers, and our skill in finding the better half.');
    const s = slider(f.ctr, { label: 'Skill: share of good choices (50% = chance)', min: 0.2, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Weight of private equity and venture', min: 0, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    const D = [['Bonds', 0.005], ['Large equities', 0.02], ['Hedge funds', 0.07], ['Private equity', 0.13], ['Venture capital', 0.2]];
    function upd() {
      const e = d => (2 * s.value - 1) * d / 2, tot = g.value * (e(0.13) + e(0.2)) / 2 + (1 - g.value) * e(0.02), z = 45, k = 480;
      f.plot.innerHTML = bars(D.map(([l, d], i) => { const v = e(d); return { label: l, off: v < 0 ? Math.max(0, z + v * k) : z, w: Math.min(v < 0 ? z : 55, Math.abs(v) * k), color: [C3, C1, C5, C4, C2][i], text: h2(v) }; }));
      f.out.innerHTML = `<span>Effect on the total portfolio: <b>${h2(tot)}</b> a year</span>`;
      explain(f.calc, [
        ['In private equity: advantage = (2 · skill − 1) · half of the distance:', T`(2\cdot ${F(s.value, 2)} - 1)\cdot \frac{13\%}{2} = ${P(e(0.13), 2)}`],
        ['Below 50% selection does harm. Where managers hardly differ, buy the index; where they differ much, spend your time. But latecomers cannot get into the best closed funds: then the skill slider for them is not at 70%.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'Anatomy of a liquidity crisis', 'Endowment of 1,000. In the crisis listed assets fall, distributions stop, capital calls continue.');
    const p = slider(f.ctr, { label: 'Private assets', min: 0, max: 0.8, step: 0.05, value: 0.5, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Bonds and cash', min: 0, max: 0.2, step: 0.01, value: 0.04, format: p0 }, upd);
    const u = slider(f.ctr, { label: 'Uncalled commitments (share of assets)', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Fall of listed shares', min: 0, max: 0.6, step: 0.05, value: 0.4, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Yearly spending', min: 0.02, max: 0.07, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const pr = 1000 * p.value, cash = 1000 * c.value, li = 1000 - pr - cash, call = 1000 * u.value * 0.35, sp0 = 1000 * s.value, need = sp0 + call, li2 = li * (1 - e.value), pr2 = pr * 0.8 + call, sell = Math.max(0, need - cash), li3 = Math.max(0, li2 - sell), gap = Math.max(0, sell - li2), tot = li3 + pr2 + Math.max(0, cash - need), k = 0.2;
      f.plot.innerHTML = bars([['Need: spending + calls', need, C2], ['Bonds, cash', cash, C3], ['Listed shares after the fall', li2, C1], ['of which must be sold', Math.min(sell, li2), C4]].map(([l, v, q]) => ({ label: l, off: 0, w: Math.min(100, v / 6), color: q, text: n0(v) })));
      f.out.innerHTML = `<span>Private share after a year: <b>${p0(pr2 / tot)}</b></span><span>${gap > 0 ? '<b>Shortage: ' + n0(gap) + '</b>: borrowing or a secondary sale' : sell > 0 ? 'Shares sold at the bottom: <b>' + n0(sell) + '</b>' : 'No forced sale'}</span>`;
      explain(f.calc, [
        ['Need in a year (35% of commitments are called):', T`${F(sp0, 0)} + 0.35\cdot ${F(1000 * u.value, 0)} = ${F(need, 0)}`],
        ['Share of private assets (reported −20%, plus calls):', T`\frac{0.8\cdot ${F(pr, 0)} + ${F(call, 0)}}{${F(tot, 0)}} = ${P(pr2 / tot, 0)}`],
        ['Cash and bonds of 6–14% of assets avoid most liquidity crises according to a study; the leading endowments held around zero in 2008, and some borrowed at the worst time.', null],
      ]);
    }
    upd();
  }

  function vizInf(root) {
    const f = frame(root, 'Inflation beta of the portfolio', 'Assumed response to one point of unexpected inflation: shares −2.4; long bonds −3.1; bills +0.3; commodities +6; inflation-linked +0.8.');
    const a = slider(f.ctr, { label: 'Shares', min: 0, max: 100, step: 5, value: 60, format: v => n0(v) + '%' }, upd);
    const b = slider(f.ctr, { label: 'Long bonds', min: 0, max: 100, step: 5, value: 40, format: v => n0(v) + '%' }, upd);
    const c = slider(f.ctr, { label: 'Commodities', min: 0, max: 40, step: 5, value: 0, format: v => n0(v) + '%' }, upd);
    const d = slider(f.ctr, { label: 'Inflation-linked bonds', min: 0, max: 60, step: 5, value: 0, format: v => n0(v) + '%' }, upd);
    function upd() {
      const t = a.value + b.value + c.value + d.value, B = [-2.4, -3.1, 6, 0.8], W = [a, b, c, d].map(x => t ? x.value / t : 0), q = W.map((x, i) => x * B[i]), s = q.reduce((x, y) => x + y, 0), z = 50;
      f.plot.innerHTML = bars([['Shares', q[0], C1], ['Long bonds', q[1], C3], ['Commodities', q[2], C4], ['Inflation-linked', q[3], C5], ['Portfolio', s, C2]].map(([l, v, k]) => ({ label: l, off: v < 0 ? Math.max(0, z + v * 15) : z, w: Math.min(50, Math.abs(v) * 15), color: k, text: s1(v) })));
      f.out.innerHTML = t ? `<span>If inflation is 2 points higher than expected: <b>${h1(2 * s / 100)}</b></span>` : '<span>Choose a portfolio.</span>';
      explain(f.calc, [
        ['Weighted average:', T`\footnotesize ${F(W[0], 2)}\cdot(-2.4) + ${F(W[1], 2)}\cdot(-3.1) + ${F(W[2], 2)}\cdot 6 + ${F(W[3], 2)}\cdot 0.8 = ${F(s, 2)}`],
        t !== 100 ? [`The weights add up to ${n0(t)}%; proportions are used.`, null] : ['The conventional 60/40 is a bet on low inflation, whereas the costs of a university rise faster than consumer prices.', null],
      ]);
    }
    upd();
  }

  function vizTail(root) {
    const f = frame(root, 'Tail hedges compared', 'Shares worth 100; one year. Premiums (assumed): put 90: 4.0; put 75: 1.4; call 112: 3.0.');
    let k = 1; const N = ['no hedge', 'put', 'put spread', 'collar', '10% into bills'], g = [x => 0, x => Math.max(90 - x, 0) - 4, x => Math.max(90 - x, 0) - Math.max(75 - x, 0) - 2.6, x => Math.max(90 - x, 0) - Math.max(x - 112, 0) - 1, x => -(x - 100) * 0.1 + 0.3];
    const m = slider(f.ctr, { label: 'Shares at the end of the year', min: 40, max: 140, step: 1, value: 65, format: n0 }, upd);
    N.forEach((n, i) => button(f, n[0].toUpperCase() + n.slice(1), () => { k = i; upd(); }));
    function upd() {
      const X = linspace(40, 140, 101), h = x => x + g[k](x);
      draw(f.plot, { height: 210, x: { domain: [40, 140], label: 'Shares at the end', format: n0 }, y: { domain: [38, 142], label: 'Total value', format: n0 }, series: [{ type: 'line', data: [[40, 40], [140, 140]], color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => [x, h(x)]), color: C1, width: 3 }, { type: 'points', data: [[m.value, h(m.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Selected: <b>${N[k]}</b></span><span>Value: <b>${n1(h(m.value))}</b> instead of ${n0(m.value)}</span>`;
      const t = { 0: ['The endowment bears the entire fall.', null], 1: ['Put:', T`${m.value} + \max(90 - ${m.value}, 0) - 4 = ${F(h(m.value), 1)}`], 2: ['Bought at 90, sold at 75, net premium 2.6:', T`${m.value} + ${F(Math.max(90 - m.value, 0), 0)} - ${F(Math.max(75 - m.value, 0), 0)} - 2.6 = ${F(h(m.value), 1)}`], 3: ['Put 90 bought, call 112 sold, net premium 1:', T`${m.value} + ${F(Math.max(90 - m.value, 0), 0)} - ${F(Math.max(m.value - 112, 0), 0)} - 1 = ${F(h(m.value), 1)}`], 4: ['A tenth of the shares exchanged for bills at 3%:', T`0.9\cdot ${m.value} + 10\cdot 1.03 = ${F(0.9 * m.value + 10.3, 1)}`] };
      explain(f.calc, [t[k], ['The put spread helps only down to 75: in the most extreme fall it stops protecting. The collar is cheap, but costs the best years. In a crisis a put also brings money when it is most needed.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2in/endowment', level: 'C2',
    kicker: 'CAIA Level II · Institutional Investors',
    title: 'Foundations and the Endowment Model',
    lead: 'Everybody wanted to copy Yale: more than half in alternatives, almost no bonds, returns nobody else had. Then came 2008, and those with patience for centuries ran out of cash in weeks. What was the advantage, what can be learned from it, and what was simply not for sale?',
    tex: T`\Delta V = \text{gifts} - \htmlClass{c-beta}{\text{spending}} + \htmlClass{c-prem}{\text{net return}}`,
    legend: [['c-beta', 'for today’s students'], ['c-prem', 'for those to come']],
    story: [
      ['en-spend', '<path d="M10 52 H110" stroke="currentColor" stroke-width="4"/><path d="M10 40 L26 20 L42 44 L58 14 L74 36 L90 12 L110 26" fill="none" stroke="currentColor" stroke-width="3" opacity=".6"/><path d="M10 36 Q60 32 110 24" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Spending rule', 'Justice between generations'],
      ['en-perf', '<path d="M14 54 V44 M34 54 V38 M54 54 V32 M74 54 V22 M94 54 V8" stroke="var(--hero-accent)" stroke-width="12"/>', 'Outperformance', 'Six explanations'],
      ['en-liq', '<path d="M60 6 Q88 38 60 58 Q32 38 60 6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M46 44 Q60 50 74 44 Q68 57 60 58 Q52 57 46 44" fill="var(--hero-accent)"/>', 'Liquidity', 'Calls and cash'],
      ['en-tail', '<path d="M8 14 H52 L78 54 H112" fill="none" stroke="currentColor" stroke-width="4"/><path d="M52 14 L70 34 H112" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Tail risk', 'And its price'],
    ],
    secs: [
      ['en-theory', 'Theory', 'Theory: money that must never run out', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Endowment</b><p>Permanent pool of capital of an institution (university, hospital, museum).</p></div>
<div><b>Foundation</b><p>Grant-making organisation financed by donations; often with a limited life.</p></div>
<div><b>Corpus</b><p>The principal to be preserved, in real terms.</p></div>
<div><b>Spending rate</b><p>Yearly spending as a share of assets.</p></div>
<div><b>Intergenerational equity</b><p>Neither present nor future beneficiaries are favoured.</p></div>
<div><b>Endowment model</b><p>High weight of equity-like and alternative assets, few bonds, best managers.</p></div>
<div><b>Capital call</b><p>A fund demands money committed earlier.</p></div>
<div><b>Tail risk</b><p>Danger of a rare, very large loss.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1985 Yale invited David Swensen, a 31-year-old former doctoral student with no experience of managing money, at a salary 80% below what he had earned on Wall Street. The fund was then three quarters in American shares and bonds. Swensen was the pupil of James Tobin and thought through what follows from the fact that a university does not die: it can bear what others have to flee. In his book he then advised private individuals to do the opposite of what he did himself: buy cheap index funds, since they will not get into the same funds as Yale. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: justice between generations</h3>
<p>Tobin’s definition: the trustees of an endowment are the guardians of the future against the claims of the present. If the probability of preserving the real value is 25%, today’s generation lives at the expense of tomorrow’s; if 75% or higher, today’s students are being short-changed. About <b>50%</b> would be neutral.</p>
<div class="fcard"><span class="flabel">Return target</span>$$\text{return needed} = \text{spending rate} + \text{inflation of own costs} + \text{fees}$$</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The horizon is unlimited.</b> That of the assets is; that of patience and cash is not.</p>
<p><b>2. Illiquidity earns a premium.</b> Estimates vary widely (2–6%), and it shrinks as others arrive.</p>
<p><b>3. We have access to the best managers.</b> True for a few old, well-connected institutions.</p>
<p><b>4. Own costs rise like consumer prices.</b> Higher education consists mainly of salaries: it usually rises faster.</p>
</div>`],
      ['en-spend', 'Spending', 'Who are they, and how much do they spend?', T`
<table class="t"><tr><th>Type of foundation (USA)</th><th>Source</th><th>Spending</th></tr>
<tr><td>Operating</td><td>one donor, often a company</td><td>own programmes; most similar to an endowment</td></tr>
<tr><td>Community</td><td>many donors of a region</td><td>local grants; no minimum by law</td></tr>
<tr><td>Corporate</td><td>company and employees</td><td>where the company operates</td></tr>
<tr><td>Independent (private)</td><td>one person or family, often shares of one company</td><td>at least 5% of assets each year</td></tr></table>
<p>Those which can collect donations have a better chance of living for ever. For those endowed with a single share <b>concentration</b> is the first risk to deal with.</p>
<viz rule>
<table class="t"><tr><th>Rule</th><th>Advantage</th><th>Drawback</th></tr>
<tr><td>Fixed share of the present value</td><td>can never run out</td><td>budget jumps with the market</td></tr>
<tr><td>Fixed amount</td><td>certain for the budget</td><td>may consume the corpus</td></tr>
<tr><td>Share of a 3–5 year average</td><td>calmer</td><td>delay; an old peak falls out suddenly</td></tr>
<tr><td>Smoothed: 80% of last year’s spending (indexed) + 20% of rate × value</td><td>calmest, adapts slowly</td><td>overspends for years after a crash</td></tr></table>
<viz perp>`],
      ['en-perf', 'Outperformance', 'Why did the great ones perform better?', T`
<p>In the American survey of 2018 endowments above 1 billion held 58% in alternatives and only a tenth in bonds and cash; the smallest ones 11% in alternatives.</p>
<ol>
<li><b>Aggressive asset allocation:</b> equity orientation, few bonds.</li>
<li><b>Superior manager selection.</b></li>
<li><b>First-mover advantage:</b> early entry, with access to funds now closed.</li>
<li><b>Network effect:</b> alumni among managers, information, invitations.</li>
<li><b>Acceptance of liquidity risk:</b> unlimited horizon, premium.</li>
<li><b>Sophisticated staff and board.</b></li></ol>
<viz attr>
<viz disp>
<p><b>Can it be copied?</b> The weights yes, access hardly. For a smaller institution: outsourced CIO or a good fund of funds; cheap index products where managers hardly differ; and no illiquid assets merely because Yale has them.</p>`],
      ['en-liq', 'Liquidity', 'Spending, inflation, liquidity', T`
<viz inf>
<viz liq>
<p><b>What happened in 2008–2009?</b> Listed assets fell, distributions from private funds stopped, calls continued, hedge funds put up gates, and universities needed the money as donations fell too. Some issued bonds, others sold fund shares at a discount of 30–50%. Afterwards: larger liquid reserves, fewer open commitments, less leverage.</p>
<p><b>Ordering by liquidity:</b> tier 1: short-term bonds and cash for the needs of the coming years; tier 2: listed shares and liquid alternatives; tier 3: private assets. The longer the horizon of the need, the lower the tier that may serve it. See <a href="#/caia2rm/liquidity">Liquidity and Funding Risks</a>.</p>`],
      ['en-tail', 'Tail risk', 'Rebalancing, tactics and tail risk', T`
<p><b>Rebalancing</b> needs liquidity too: selling what has risen, buying what has fallen. Illiquid parts cannot be rebalanced, so liquid ones must be adjusted around them, by calendar or by ranges. <b>Tactical allocation</b> deliberately deviates on the basis of valuation, macroeconomic data or momentum; its size should be limited (±5–10%), since it often fails.</p>
<viz tail>
<table class="t"><tr><th>Method</th><th>Price</th><th>Certainty</th></tr>
<tr><td>More cash and government bonds</td><td>lower expected return</td><td>high</td></tr>
<tr><td>Bought puts</td><td>considerable yearly premium</td><td>contractual</td></tr>
<tr><td>Put spread</td><td>30–70% cheaper</td><td>ends at the lower strike</td></tr>
<tr><td>Collar</td><td>cheap or free</td><td>contractual, but gains are capped</td></tr>
<tr><td>Managed futures, macro, long volatility funds</td><td>even positive on average</td><td>not guaranteed</td></tr>
<tr><td>High-quality instead of corporate bonds</td><td>lower yield</td><td>mostly works (not in an inflation crisis)</td></tr></table>
<p>What happens when nobody has protected themselves: <a href="#/caia2rm/tail">Cases in Tail Risk</a>.</p>`],
      ['en-prac', 'In practice', 'How is it done in practice? A college reconsiders the model', T`
<ol class="steps">
<li><b>Starting point</b><span class="who">college, 320 million</span><p>Copying the big ones: 48% alternatives through 31 funds, of which 9 are top half.</p></li>
<li><b>Honest attribution</b><span class="who">new CIO</span><p>Ten years: allocation +0.9%, selection −1.1%, fees higher by 0.7%.</p></li>
<li><b>Spending</b><p>5.25% of the present value: replaced by the smoothed rule at 4.6%, over three years.</p></li>
<li><b>Simulation for the board</b><p>Probability of losing half of the real value in 50 years: 41% → 24%.</p></li>
<li><b>Liquidity test</b><p>Shares −40%, calls 35%, no distributions: money for 7 months. Target: 24 months.</p></li>
<li><b>Simplification</b><p>31 funds → 12; bonds and shares in index funds; commitments of 5% a year at most.</p></li>
<li><b>Tail</b><p>8% in managed futures and 6% more in government bonds instead of options.</p></li>
<li><b>Expectation</b><p>In the letter to alumni: “We do not intend to beat Yale. We intend to exist in 200 years.”</p></li>
</ol>`],
    ],
    viz: { rule: vizRule, perp: vizPerp, attr: vizAttr, disp: vizDisp, liq: vizLiq, inf: vizInf, tail: vizTail },
    qa: [
      ['What is intergenerational equity, and what does it imply for the spending rate?', 'It requires that neither present nor future beneficiaries be favoured: the endowment’s real value should be preserved with about 50% probability. A lower probability means overspending today, a much higher one excessive thrift. The rate should therefore be close to the expected real return after costs, reduced for volatility.', ['neither generation favoured', 'about 50%', 'real return, volatility']],
      ['Name the attributes that explain the success of large endowments, and say which can be copied.', 'Aggressive allocation, manager selection, first-mover advantage, network, acceptance of liquidity risk, skilled staff and board. Allocation can be copied; access to closed top funds, early entry and networks cannot; staff can partly be bought through an outsourced CIO. As most of the advantage came from selection, copying the weights alone does not bring the result.', ['six attributes', 'weights can be copied', 'selection was decisive']],
      ['Compare a fixed-percentage spending rule with the smoothed rule.', 'With a fixed percentage of current value the budget fluctuates with the market but the corpus can never run out. The smoothed rule takes most of last year’s spending and adjusts by a small part of the current value: the budget is calm, but after a crash too much is spent for years, so the risk passes to the endowment.', ['budget fluctuates', 'calm budget', 'risk to the corpus']],
      ['Why did endowments with an unlimited horizon run into difficulties in 2008?', 'Their assets were long-term but their payments were not: spending, capital calls, margin and collateral. Distributions stopped, gates went up, hardly any cash or bonds were held, some had leverage. They had to sell shares at the bottom, borrow, or sell fund stakes at a discount.', ['calls continue', 'distributions stop', 'no liquid reserve']],
      ['Compare a put and a put spread as tail hedges.', 'A put protects below its strike without limit, at a considerable premium. In a spread a put with a lower strike is sold, which makes it 30–70% cheaper, but protection ends there: in the most extreme fall, the true tail, losses are again borne in full.', ['full protection, expensive', 'cheaper', 'ends at the lower strike']],
    ],
    probs: [
      ['Smoothed rule (3 points)', 'Last year’s spending 9.0 million, inflation 3%, long-term rate 4.5%, present value 170 million (last year 200). Spending by the rule 80/20 with indexation, and by the simple rule?', [
        ['Smoothed', T`$$0.8\cdot 9.0\cdot 1.03 + 0.2\cdot 4.5\%\cdot 170 = 7.416 + 1.53 = 8.95$$`],
        ['Simple', T`$$4.5\%\cdot 170 = 7.65$$`],
        ['Rate actually spent', T`$$8.95/170 = 5.3\%$$`]]],
      ['Return target (3 points)', 'Spending 4.8%, higher education inflation 3.2%, consumer prices 2.2%, fees 0.9%, donations 1% of assets. What return is needed to preserve the real value?', [
        ['Need', T`$$4.8 + 3.2 + 0.9 - 1.0 = 7.9\%$$`],
        ['Remark', 'With consumer prices it would be 6.9%: the real purchasing power for a university would shrink by 1% a year.']]],
      ['Attribution (4 points)', 'Target 50% shares, 50% alternatives; actual 45/55. Benchmarks 6% and 10%; own returns 6.4% and 11.5%. Split the total return.', [
        ['Policy', T`$$0.5\cdot 6 + 0.5\cdot 10 = 8\%$$`],
        ['Timing', T`$$0.05\cdot(10 - 6) = 0.20\%$$`],
        ['Selection', T`$$0.45\cdot 0.4 + 0.55\cdot 1.5 = 1.005\%$$`],
        ['Total', T`$$9.2\%\ (= 0.45\cdot 6.4 + 0.55\cdot 11.5)$$`]]],
      ['Liquidity (4 points)', 'Endowment 600: private 330, listed shares 240, cash and bonds 30. Commitments not yet called: 150. Crisis: shares −45%, 40% of commitments called, spending 30, no distributions. How much must be sold? Private share afterwards at −15% valuation?', [
        ['Need', T`$$30 + 60 = 90;\quad 90 - 30 = 60\ \text{from shares}$$`],
        ['Shares', T`$$240\cdot 0.55 - 60 = 72$$`],
        ['Private', T`$$330\cdot 0.85 + 60 = 340.5$$`],
        ['Share', T`$$340.5/412.5 = 83\%$$`]]],
      ['Hedge (3 points)', 'Shares of 100. Put 90 costs 5, put 70 brings 1.5. Value at 60 with the put and with the spread? At 80?', [
        ['At 60', T`$$\text{put: } 60 + 30 - 5 = 85;\quad \text{spread: } 60 + 30 - 10 - 3.5 = 76.5$$`],
        ['At 80', T`$$\text{put: } 85;\quad \text{spread: } 86.5$$`],
        ['Meaning', 'In a moderate fall the spread is better; in an extreme one the put.']]],
    ],
    vignette: '<p><b>Case.</b> Hollins College’s endowment is 400 million: 55% private assets, 41% listed shares, 4% cash. Commitments not yet called: 120 million. It spends 5% of the present value each year; expected return 7.5%, volatility 14%, inflation of its costs 3.5%.</p><p>President Rosalind Achterberg would like to raise spending to 6% after two excellent years. The investment committee’s chair wants “the Yale portfolio” by next year. Analyst Teodor Blix points out that over ten years selection of managers contributed −0.6% a year, and that in a crisis shares might fall by 40% while 40% of commitments are called and distributions stop.</p>',
    mcq: [
      ['Expected real return minus spending at present:', ['−1.0%', '+4.0%', '+1.0%', '−3.5%'], 0, '7.5 − 3.5 − 5.'],
      ['Raising spending to 6% would mainly harm:', ['future generations', 'present students', 'the private equity managers', 'the state'], 0, 'What is spent today does not earn anything later. With an expected return of 7.5% and cost inflation of 3.5%, 6% is more than can be sustained.'],
      ['Cash need in the crisis year (spending 20 million):', ['68 million', '48 million', '20 million', '140 million'], 0, '20 + 40% · 120.'],
      ['Value of listed shares after the fall:', ['98 million', '164 million', '66 million', '120 million'], 0, '164 · 0.6 = 98.4.'],
      ['After using cash, shares to be sold:', ['52 million', '68 million', '16 million', '98 million'], 0, '68 − 16: more than half of the shares, at the bottom.'],
      ['The best answer to the chair’s proposal:', ['the weights can be copied, access and selection skill cannot', 'it is right, since allocation explains everything', 'alternatives are forbidden for colleges', 'Yale holds only bonds'], 0, 'Yale’s results come mainly from selecting managers and long-standing relationships. Whoever copies only the weights gets average funds at high fees.'],
      ['Blix’s −0.6% suggests:', ['index funds or an outsourced CIO', 'more managers', 'more leverage', 'a higher spending rate'], 0, 'If selection costs return on average, one should do without it or give it to somebody who does it better.'],
      ['According to Tobin the trustees:', ['guard the future against the claims of the present', 'maximise this year’s spending', 'must hold government bonds', 'follow other universities'], 0, 'Trustees are to preserve the same possibilities for future generations as the present one has. Neither may be favoured.'],
      ['Which rule gives the most stable budget?', ['mostly last year’s spending plus a small part of the current value', '5% of the present value', '5% of the previous day’s value', 'all income'], 0, 'As with Yale’s rule, last year’s budget dominates. A percentage of the current value passes on every movement of the market.'],
      ['Dispersion between managers is typically largest in:', ['venture capital', 'government bonds', 'large listed shares', 'money market funds'], 0, 'A few funds find the great successes. With government bonds almost everyone holds the same thing.'],
      ['The conventional 60/40 portfolio reacts to unexpected inflation:', ['negatively', 'positively', 'not at all', 'only through bills'], 0, 'Higher interest rates depress both shares and bonds. Neither part protects against surprising inflation.'],
      ['A put spread as a tail hedge fails:', ['in the most extreme falls', 'in moderate falls', 'when shares rise', 'when volatility rises'], 0, 'The sold put with the lower strike ends the protection. Below it, losses continue.'],
    ],
    sum: {
      formulas: [['return target', 'spending + own inflation + fees − donations', ''], ['smoothed rule', T`$0.8\,S_{t-1}(1+\pi)+0.2\,s\,V$`, ''], ['timing', T`$(w-w^*)(b_1-b_2)$`, 'two classes'], ['selection', T`$\sum w_i(r_i-b_i)$`, '']],
      mistakes: [['Expected real return = spending is enough.', 'Volatility lowers the median.'], ['Copying weights = copying results.', 'Selection and access.'], ['Unlimited horizon = no liquidity risk.', 'Payments are due today.'], ['Consumer prices for a university.', 'Its own costs rise faster.']],
      terms: [['HEPI', 'price index of higher education'], ['gate', 'limit on redemptions of a fund'], ['alumni', 'former students'], ['quartile', 'a quarter of the ranking'], ['collar', 'put bought, call sold'], ['secondary sale', 'selling a stake in a fund']],
      goals: [['Spending rule', '<a href="#en-spend">Part 1</a>, T1, T3, P1–P2'], ['Outperformance', '<a href="#en-perf">Part 2</a>, T2, P3'], ['Liquidity', '<a href="#en-liq">Part 3</a>, T4, P4'], ['Tail risk', '<a href="#en-tail">Part 4</a>, T5, P5']],
      note: 'Survey data: NACUBO 2018, as used in the 4th edition of the textbook; newer figures differ. Previous: <a href="#/caia2in/ips">Asset Owners and Investment Policies</a>. Next: <a href="#/caia2in/pension">Pension Fund Portfolio Management</a>.',
    },
    defs: { V: ['Value of the endowment', ''], S: ['Last year’s spending', ''], pi: ['Inflation', ''], s: ['Long-term spending rate', ''], w: ['Actual weight', ''], ws: ['Target weight', ''], b1: ['Benchmark return of the overweighted class', ''], b2: ['Benchmark return of the other class', ''], wi: ['Weight of class i', ''], ri: ['Own return in class i', ''], bi: ['Benchmark return of class i', ''] },
    symbols: [['V', 'V'], ['S_{t-1}', 'S'], [T`\pi`, 'pi'], ['s', 's'], ['w', 'w'], ['w^*', 'ws'], ['b_1', 'b1'], ['b_2', 'b2'], ['w_i', 'wi'], ['r_i', 'ri'], ['b_i', 'bi']],
    terms: [['quartile', 'One of four equal parts of the ranking.'], ['gates', 'Limits on withdrawals from a fund.'], ['distributions', 'Payments of a fund to its investors.'], ['median', 'The middle one in the ranking.'], ['fund of funds', 'Fund investing in other funds.'], ['margin', 'Security deposited for derivatives or loans.'], ['strike', 'Price at which an option may be exercised.']],
  });
})();
