/* CAIA Level II · Emerging Topics · Cash for Calls: Managing Liquidity for Illiquid Investments (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizDrag(root) {
    const f = frame(root, 'The fund shows 16%. What does the investor earn?', 'Commitment of 100; on average only part of it is at work in the fund.');
    const w = slider(f.ctr, { label: 'On average at work, % of the commitment', min: 0.2, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Return of the fund on called money', min: 0, max: 0.25, step: 0.005, value: 0.16, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Return on the waiting money', min: 0, max: 0.1, step: 0.0025, value: 0.03, format: p2 }, upd);
    const o = slider(f.ctr, { label: 'Commitments per 100 set aside', min: 100, max: 180, step: 5, value: 100, format: n0 }, upd);
    function upd() {
      const a = Math.min(1, w.value * o.value / 100), R = a * r.value + (1 - a) * c.value, m = Math.max(r.value, 0.01);
      f.plot.innerHTML = bars([{ label: 'Fund (IRR)', off: 0, w: 100 * r.value / m, color: MUTED, text: p1(r.value) }, { label: 'From the fund', off: 0, w: 100 * a * r.value / m, color: C1, text: p1(a * r.value) }, { label: 'From waiting money', off: 100 * a * r.value / m, w: 100 * (1 - a) * c.value / m, color: C4, text: p1((1 - a) * c.value) }]);
      f.out.innerHTML = `<span>Investor’s total return: <b>${p1(R)}</b></span><span>Cash drag: <b>${n1(100 * (r.value - R))}</b> points</span><span>Money at work: <b>${p0(a)}</b></span>`;
      explain(f.calc, [
        ['Total return:', T`${F(a, 2)}\cdot ${P(r.value, 1)} + ${F(1 - a, 2)}\cdot ${P(c.value, 2)} = ${P(R, 1)}`],
        ['The fund manager is judged by the time after the call. The waiting time before and after is the investor’s problem. There are three levers: let waiting money earn more, commit more than 100, or call faster.', null],
      ]);
    }
    upd();
  }

  function simCalls(N, seed, rho, fast) {
    const R = rng(seed), base = [0.28, 0.27, 0.2, 0.15, 0.1], out = [];
    for (let i = 0; i < N; i++) { const mk = Array.from({ length: 5 }, () => normal(R)), sp0 = Math.exp(0.35 * normal(R)) * fast; let un = 1; const c = []; for (let t = 0; t < 5; t++) { let q = t === 4 ? un : Math.min(un, base[t] * sp0 * Math.exp(0.35 * (-rho * mk[t] + Math.sqrt(1 - rho * rho) * normal(R)))); c.push(q); un -= q; } out.push({ mk, c }); }
    return out;
  }
  const SPLIT = { cash: () => [1, 0, 0], pme: () => [0, 0, 1], avg: t => (t < 1 ? [1, 0, 0] : t < 3 ? [0, 1, 0] : [0, 0, 1]) };
  function run(S, mode, pMu, pSd) {
    /* buckets by expected time of use; conservative: buckets shifted earlier */
    const base = [0.28, 0.27, 0.2, 0.15, 0.1], w = mode === 'cons' ? [0.48, 0.42, 0.1] : base.reduce((u, b, t) => { SPLIT[mode](t).forEach((x, k) => (u[k] += b * x)); return u; }, [0, 0, 0]);
    let ex = 0, sh = 0, ns = 0; for (const s of S) { const B = [100 * w[0], 100 * w[1], 100 * w[2]]; let miss = 0, disc = 1; for (let t = 0; t < 5; t++) { B[0] *= 1.03; B[1] *= 1.04 + 0.015 * s.mk[t] * 0.3; B[2] *= Math.max(0.4, 1 + pMu + pSd * s.mk[t]); let need = 100 * s.c[t]; for (let k = 0; k < 3; k++) { const u = Math.min(B[k], need); B[k] -= u; need -= u; } miss += need; } const left = B[0] + B[1] + B[2]; ex += left - miss; if (miss > 1e-6) { sh += miss; ns++; } }
    return { ex: ex / S.length, es: ns ? sh / ns : 0, p: ns / S.length, u: sh / S.length };
  }

  function vizTier(root) {
    const f = frame(root, 'Four homes for uncalled money', 'Commitment of 100, called over five years; 2,000 simulated courses.');
    const m = slider(f.ctr, { label: 'Expected return on stocks', min: 0.02, max: 0.12, step: 0.005, value: 0.08, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of stocks', min: 0.05, max: 0.35, step: 0.01, value: 0.17, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Calls accelerate when stocks fall (correlation)', min: 0, max: 0.9, step: 0.1, value: 0.4, format: n1 }, upd);
    function upd() {
      const S = simCalls(2000, 21, r.value, 1), N = [['Cash only', 'cash'], ['Conservative tiers', 'cons'], ['Average tiers', 'avg'], ['Stocks only (PME)', 'pme']], X = N.map(([, k]) => run(S, k, m.value, s.value));
      f.plot.innerHTML = table(['Strategy', 'Average surplus at the end', 'Probability of a gap', 'Average gap, if there is one'], N.map(([l], i) => [l, s1(X[i].ex), p0(X[i].p), n1(X[i].es)]), [2]);
      f.out.innerHTML = `<span>Average tiers compared with stocks only: surplus <b>${s1(X[2].ex - X[3].ex)}</b>, average gap <b>${X[3].es > 0 ? h0(X[2].es / X[3].es - 1) : 'n/a'}</b></span>`;
      explain(f.calc, [
        ['Average tiers: the first year’s calls in cash (28), years 2 and 3 in short bonds (47), the rest in stocks (25). Conservative tiers assume faster calls: 48, 42 and 10.', null],
        ['The largest part of the risk lies in calls that are due soon: a fall in stocks can no longer be waited out. For money needed only in the fourth year, stocks have time to recover. Tiering gives up part of the additional return and removes most of the gap. All figures depend on the assumptions chosen here; the surplus is the total over five years.', null],
      ]);
    }
    upd();
  }

  function vizEs(root) {
    const f = frame(root, 'Two figures for the same gap', 'Five equally probable scenarios for the value of the reserve; 100 are still to be called.');
    const S = [94, 118, 87, 131, 76].map((v, i) => slider(f.ctr, { label: `Scenario ${i + 1}`, min: 50, max: 150, step: 1, value: v, format: n0 }, () => upd()));
    function upd() {
      if (!S || S.length < 5) return; const V = S.map(s => s.value), G = V.map(v => Math.max(0, 100 - v)), k = G.filter(g => g > 0).length, tot = G.reduce((a, b) => a + b, 0);
      f.plot.innerHTML = bars(V.map((v, i) => ({ label: `Scenario ${i + 1}`, off: 0, w: 100 * v / 150, color: v < 100 ? C2 : C1, text: v < 100 ? `${n0(v)}, gap ${n0(G[i])}` : n0(v) })));
      f.out.innerHTML = `<span>Probability of a gap: <b>${p0(k / 5)}</b></span><span>Average gap, if there is one: <b>${k ? n1(tot / k) : '0'}</b></span><span>Average over all scenarios: <b>${n1(tot / 5)}</b></span>`;
      explain(f.calc, [
        ...(k ? [['Conditional:', T`\frac{${G.filter(g => g > 0).join(' + ')}}{${k}} = ${F(tot / k, 1)}`], ['Unconditional:', T`\frac{${tot}}{5} = ${F(tot / 5, 1)} = ${P(k / 5, 0)}\cdot ${F(tot / k, 1)}`]] : []),
        ['The conditional figure tells how bad a gap becomes, the unconditional one also how often it occurs. A strategy may improve one and worsen the other. So always state which one is meant.', null],
      ]);
    }
    upd();
  }

  function vizLayers(root) {
    const f = frame(root, 'Build your own tiers', 'Expected calls: how much in the first year, how much in years 2 and 3, the rest later. Commitment 100.');
    const a = slider(f.ctr, { label: 'Calls in the first year', min: 0, max: 60, step: 5, value: 25, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Calls in years 2 and 3', min: 0, max: 40, step: 5, value: 40, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Return on ultra-short bonds', min: 0, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    const z = slider(f.ctr, { label: 'Return on stocks', min: 0.02, max: 0.12, step: 0.005, value: 0.075, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Crash in stocks', min: 0, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    function upd() {
      const e = 100 - a.value - b.value, R = (a.value * y.value + b.value * (y.value + 0.01) + e * z.value) / 100, L = e * c.value;
      f.plot.innerHTML = bars([{ label: 'Tier 1: ultra-short bonds', off: 0, w: a.value, color: C1, text: n0(a.value) }, { label: 'Tier 2: short bonds', off: a.value, w: b.value, color: C4, text: n0(b.value) }, { label: 'Tier 3: stocks', off: a.value + b.value, w: e, color: C2, text: n0(e) }]);
      f.out.innerHTML = `<span>Expected return: <b>${p2(R)}</b> (cash only ${p2(y.value)}, stocks only ${p1(z.value)})</span><span>Loss in the crash: <b>${n1(L)}</b> instead of ${n0(100 * c.value)}</span><span>Calls covered without selling stocks: <b>${n0(a.value + b.value)}</b></span>`;
      explain(f.calc, [
        ['Return:', T`${F(a.value / 100, 2)}\cdot ${P(y.value, 2)} + ${F(b.value / 100, 2)}\cdot ${P(y.value + 0.01, 2)} + ${F(e / 100, 2)}\cdot ${P(z.value, 1)} = ${P(R, 2)}`],
        ['Crash:', T`${e}\cdot ${P(c.value, 0)} = ${F(L, 1)}`],
        ['Every year the tiers move forward: what was in the third tier comes into the second. Refill after good years for stocks, not after bad ones.', null],
      ]);
    }
    upd();
  }

  function vizCorr(root) {
    const f = frame(root, 'Everything goes wrong at the same time', 'Falling stocks, faster calls and missing distributions in one year.');
    const s = slider(f.ctr, { label: 'Fall in stocks', min: 0, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Calls, multiple of the plan', min: 0.3, max: 2, step: 0.1, value: 1.3, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Distributions, share of the plan', min: 0, max: 1.5, step: 0.05, value: 0.25, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Share of the reserve in stocks', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    function upd() {
      const R0 = 60, R = R0 * (w.value * (1 - s.value) + (1 - w.value) * 1.03), call = 50 * c.value, dist = 40 * d.value, end = R + dist - call, rows = [['Reserve at the start', '60.0', '60.0'], ['Change in value', s1(R0 * (w.value * 0.08 + (1 - w.value) * 0.03)), s1(R - R0)], ['Distributions', '+40.0', s1(dist)], ['Calls', '−50.0', s1(-call)], ['Reserve at the end', n1(R0 * (1 + w.value * 0.08 + (1 - w.value) * 0.03) - 10), s1(end)]];
      f.plot.innerHTML = table(['Million', 'Plan', 'Crisis year'], rows, [4]);
      f.out.innerHTML = `<span>${end < 0 ? `<b>Gap of ${n1(-end)} million</b>` : `Left over: <b>${n1(end)}</b> million`}</span><span>Undrawn commitments remain in addition</span>`;
      explain(f.calc, [
        ['Reserve after the crash:', T`60\cdot(${F(w.value, 2)}\cdot ${F(1 - s.value, 2)} + ${F(1 - w.value, 2)}\cdot 1.03) = ${F(R, 1)}`],
        ['End:', T`${F(R, 1)} + ${F(dist, 1)} - ${F(call, 1)} = ${F(end, 1)}`],
        ['The three risks are not independent: in a crisis exits stop first, and good managers call money because prices are low. The planned “self-financing” of a mature programme therefore fails exactly when stocks have fallen.', null],
      ]);
    }
    upd();
  }

  function vizOver(root) {
    const f = frame(root, 'Overcommitment: more at work, less in reserve', 'Resources of 100. The share called at the peak fluctuates around 65% of commitments.');
    const o = slider(f.ctr, { label: 'Commitments', min: 100, max: 220, step: 5, value: 140, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Uncertainty of the peak share (points)', min: 0.02, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Return of the funds', min: 0.05, max: 0.2, step: 0.005, value: 0.14, format: p1 }, upd);
    function upd() {
      const q = O => 1 - normCdf((100 / O - 0.65) / s.value), w = O => Math.min(1, 0.5 * O / 100), R = O => w(O) * r.value + (1 - w(O)) * 0.03, X = linspace(100, 220, 60);
      draw(f.plot, { height: 200, x: { domain: [100, 220], label: 'Commitments per 100 of resources', format: n0 }, y: { domain: [0, 1], label: 'Probability that money is missing', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, q(x)]), color: C2, width: 3 }, { type: 'points', data: [[o.value, q(o.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Return on resources: <b>${p1(R(o.value))}</b> instead of ${p1(R(100))}</span><span>Probability of a lack of money at the peak: <b>${p1(q(o.value))}</b></span>`;
      explain(f.calc, [
        ['Return:', T`${F(w(o.value), 2)}\cdot ${P(r.value, 1)} + ${F(1 - w(o.value), 2)}\cdot 3\% = ${P(R(o.value), 1)}`],
        ['Resources suffice up to a peak share of:', T`\frac{100}{${o.value}} = ${P(100 / o.value, 0)}`],
        ['The increase in return is linear, the danger is not: for a long time almost nothing happens, then the curve rises steeply. Several managers and vintages make the peak share more predictable and move the curve to the right.', null],
      ]);
    }
    upd();
  }

  function vizMgr(root) {
    const f = frame(root, 'More managers, smoother calls', 'Total quarterly calls of an investor with the same commitment, spread over several funds.');
    const n = slider(f.ctr, { label: 'Number of funds', min: 1, max: 40, step: 1, value: 5, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of a call per quarter and fund', min: 0.1, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Share of a common cause', min: 0, max: 0.8, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const R = rng(500 + n.value), Y = Array.from({ length: 24 }, () => { const u = R(); let s = 0; for (let i = 0; i < n.value; i++) if ((R() < q.value ? u : R()) < p.value) s += 100 / n.value / 24 / p.value * (0.5 + R()); return s; }), avg = 100 / 24, mx = Math.max(...Y, avg * 1.2), peak = Math.max(...Y);
      draw(f.plot, { height: 190, x: { domain: [0, 25], label: 'Quarter', format: n0 }, y: { domain: [0, mx * 1.08], label: 'Called, % of commitments', format: n0 }, series: [...Y.map((y, i) => ({ type: 'line', data: [[i + 1, 0], [i + 1, y]], color: C1, width: 9 })), { type: 'hline', value: avg, color: C2 }] });
      f.out.innerHTML = `<span>Average: <b>${n1(avg)}</b> a quarter</span><span>Largest quarter: <b>${n1(peak)}</b> = ${n1(peak / avg)} times the average</span><span>Quarters without a call: <b>${Y.filter(y => y === 0).length}</b></span>`;
      explain(f.calc, [
        ['A single fund calls in large, irregular amounts. With many funds coincidences offset each other, and the reserve for one quarter can be smaller. A common cause, such as favourable prices after a crash, is not reduced by any number of managers. More managers also mean more supervision and fees.', null],
      ]);
    }
    upd();
  }

  function vizLine(root) {
    const f = frame(root, 'Subscription line: calls later, but larger', 'The fund first pays purchases with bank credit. 100 invested evenly over 8 quarters, sold after 6 years.');
    const d = slider(f.ctr, { label: 'Quarters until the credit is repaid', min: 0, max: 8, step: 1, value: 4, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Multiple of the investments', min: 1, max: 3, step: 0.1, value: 1.8, format: n1 }, upd);
    const i = slider(f.ctr, { label: 'Interest on the credit', min: 0, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const Q = 24, cf = D => { const c = Array(Q + 9).fill(0); for (let k = 0; k < 8; k++) { const when = D === 0 ? k : Math.min(Q - 1, Math.ceil((k + 1) / D) * D); c[when] -= 12.5 * (1 + i.value / 4) ** (when - k); } c[Q] += 100 * m.value; return c; }, irr = c => { let lo = -0.3, hi = 1; const N = y => c.reduce((u, x, t) => u + x / (1 + y) ** t, 0); for (let k = 0; k < 70; k++) { const z = (lo + hi) / 2; if (N(z) > 0) lo = z; else hi = z; } return (1 + lo) ** 4 - 1; }, A = cf(0), B = cf(d.value), paid = c => -c.reduce((u, x) => u + Math.min(0, x), 0), mx = Math.max(...B.map(x => -x), 13);
      draw(f.plot, { height: 190, x: { domain: [-1, 17], label: 'Quarter', format: n0 }, y: { domain: [0, mx * 1.1], label: 'Call', format: n0 }, legend: [{ label: 'without a line', color: MUTED }, { label: 'with a line', color: C1 }], series: [...A.slice(0, 17).map((x, t) => ({ type: 'line', data: [[t - 0.2, 0], [t - 0.2, Math.max(0, -x)]], color: MUTED, width: 6 })), ...B.slice(0, 17).map((x, t) => ({ type: 'line', data: [[t + 0.2, 0], [t + 0.2, Math.max(0, -x)]], color: C1, width: 6 }))] });
      f.out.innerHTML = `<span>IRR: <b>${p1(irr(A))}</b> → <b>${p1(irr(B))}</b></span><span>Multiple: <b>${n2(100 * m.value / paid(A))}</b> → <b>${n2(100 * m.value / paid(B))}</b></span><span>Largest single call: <b>${n0(Math.max(...B.map(x => -x)))}</b> instead of 13</span>`;
      explain(f.calc, [
        ['Interest makes the multiple smaller:', T`\frac{${F(100 * m.value, 0)}}{${F(paid(B), 1)}} = ${F(100 * m.value / paid(B), 2)}`],
        ['The IRR rises because the clock starts later. For the investor the reserve becomes harder to plan: for a long time no call, then a large one, possibly in a crisis when the bank cancels the credit. Undrawn commitments must therefore be seen including the amounts already spent on credit.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Into which tier?', 'Uncalled money of a foundation; choose the most suitable place.', [
    ['A call notice has arrived; payment in ten days.', 0, 'Part 2', ''],
    ['Expected call in about two years, amount quite certain.', 1, 'Part 2', ''],
    ['Commitment to a fund that will only start investing in four years.', 2, 'Part 2', ''],
    ['The fund has bought three companies on its credit line; the line expires in five months.', 0, 'Part 2', 'Economically already called.'],
    ['Reserve for follow-on investments, probably never needed.', 2, 'Part 2', ''],
    ['Payment of the buyout fund expected in 18 months.', 1, 'Part 2', ''],
  ], ['Tier 1: ultra-short', 'Tier 2: short bonds', 'Tier 3: stocks or similar']);

  KT.chapter({
    id: 'caia2et/cashcalls', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'Cash for Calls: Managing Liquidity for Illiquid Investments',
    lead: 'Whoever commits 100 million to a private equity fund does not hand over 100 million. The fund calls the money when it pleases, with ten days’ notice. Where should it wait until then? In cash it earns nothing, in stocks it may be gone on the very day it is needed. This chapter looks for the middle way.',
    tex: T`R = \htmlClass{c-prem}{w}\,R_{PE} + (1 - w)\,\htmlClass{c-beta}{R_{wait}}`,
    legend: [['c-prem', 'share at work'], ['c-beta', 'return on waiting money']],
    story: [
      ['cc-unf', '<rect x="16" y="12" width="88" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><rect x="20" y="16" width="38" height="32" fill="currentColor" opacity=".7"/><path d="M70 32 H96" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="7 5"/>', 'Uncalled commitments', 'A liability without a date'],
      ['cc-where', '<rect x="20" y="40" width="80" height="14" fill="currentColor"/><rect x="20" y="24" width="80" height="14" fill="currentColor" opacity=".55"/><rect x="20" y="8" width="80" height="14" fill="var(--hero-accent)"/>', 'Where to keep it', 'Tiers by time of use'],
      ['cc-cost', '<path d="M12 14 H108" stroke="currentColor" stroke-width="4" stroke-dasharray="8 5"/><path d="M12 14 C40 16 70 34 108 50" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Cost of cash', 'Drag and its remedies'],
      ['cc-stress', '<path d="M10 16 L38 22 L56 50 L72 40 L110 44" fill="none" stroke="currentColor" stroke-width="5"/><path d="M56 50 V10" stroke="var(--hero-accent)" stroke-width="5"/>', 'Stress', 'Everything at once'],
    ],
    secs: [
      ['cc-theory', '0. Theory', 'Asset-liability management in miniature', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Commitment</b><p>Binding promise to pay up to a certain amount to a fund.</p></div>
<div><b>Uncalled (unfunded) commitment</b><p>The part not yet demanded: a liability of uncertain amount and date.</p></div>
<div><b>Cash drag</b><p>Loss of return because waiting money earns little.</p></div>
<div><b>Public market equivalent (PME) strategy</b><p>Waiting money is invested in listed stocks with similar risk.</p></div>
<div><b>Expected shortfall (here)</b><p>Average gap between reserve and uncalled capital in the cases in which there is a gap.</p></div>
<div><b>Tiering</b><p>Dividing the reserve by expected time of use.</p></div>
<div><b>Overcommitment</b><p>Promising more than is available.</p></div>
<div><b>Subscription line</b><p>Bank credit of the fund, secured by the investors’ commitments.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Insurers and pension funds have matched assets to the dates of their payments since Frank Redington’s article on immunisation in 1952. Private equity investors long ignored this: uncalled commitments did not appear in many balance sheets at all. In the autumn of 2008 this came to light. Some large American endowments had promised billions, distributions stopped, stocks had halved, and they had to borrow money or sell fund shares at steep discounts. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a commitment is a debt</h3>
<p>So the question is not “What is the best investment for our cash?” but <b>“Which asset fits this debt?”</b> A debt due in ten days requires cash. A debt due in four years may be backed by stocks. Only its uncertain date makes it difficult.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The rhythm of calls can be estimated from the past.</b> Subscription lines have changed it: calls come later and in larger pieces.</p>
<p><b>2. Short bonds can also be sold in a crisis.</b> Certain for government bonds, uncertain for weaker issuers. In March 2020 even good commercial paper was hard to sell for some days.</p>
<p><b>3. Missing money cannot simply be procured.</b> With an undrawn credit line, a gap would be expensive but not a disaster. Banks, however, tend to cut lines in the same crisis.</p>
<p><b>4. Default is not an option.</b> The contracts provide for harsh penalties: interest, loss of a large part of the share, exclusion. And the reputation is gone.</p>
</div>`],
      ['cc-unf', '1. Uncalled commitments', 'A liability without a date', T`
<deal flow>
<table class="t"><thead><tr><th>Property</th><th>Consequence</th></tr></thead><tbody>
<tr><td>amount bounded by the commitment</td><td>worst case known</td></tr>
<tr><td>date chosen by the manager, about 10 days’ notice</td><td>part must be available at once</td></tr>
<tr><td>distributions are uncertain</td><td>self-financing is not guaranteed</td></tr>
<tr><td>some distributions may be recalled</td><td>part of the money received remains tied</td></tr>
<tr><td>usually 5% to 10% are never called</td><td>small natural reserve</td></tr>
</tbody></table>
<h3>How is a gap measured?</h3>
<viz vizEs>
<viz vizMgr>
<viz vizLine>`],
      ['cc-where', '2. Where to keep it', 'Tiers by time of use', T`
<table class="t"><thead><tr><th>Strategy</th><th>Waiting money in</th><th>Return</th><th>Danger</th></tr></thead><tbody>
<tr><td><b>Ultra-conservative</b></td><td>cash</td><td>lowest</td><td>practically none</td></tr>
<tr><td><b>Conservative tiering</b></td><td>tiers according to the fastest calls (such as the fastest 10% of cases)</td><td>medium</td><td>low</td></tr>
<tr><td><b>Average tiering</b></td><td>tiers according to expected calls</td><td>slightly below stocks only</td><td>noticeably lower than stocks only</td></tr>
<tr><td><b>Stocks only (PME)</b></td><td>listed stocks</td><td>highest</td><td>highest</td></tr>
</tbody></table>
<viz vizTier>
<p>In a publication by PIMCO the average tiering reached an expected surplus of 1.98% instead of 2.18% with stocks only: <b>20 basis points</b> less, but an expected gap smaller by about <b>40%</b>; conservative tiering reduced it by about 55%. The exact figures depend on their data; the pattern also appears in the simulation above.</p>
<h3>Three tiers</h3>
<ol>
<li><b>Calls within one year:</b> ultra-short bonds, money market.</li>
<li><b>Years 2 and 3:</b> short bonds of good quality.</li>
<li><b>Later:</b> listed stocks or whatever resembles the later investment.</li>
</ol>
<viz vizLayers>
<viz vizCase>`],
      ['cc-cost', '3. Cost of cash', 'Whose return is it?', T`
<viz vizDrag>
<p>The manager’s IRR begins with the call. For the investor, however, the money was tied up as soon as the contract was signed. Honest reporting therefore shows the return on the <b>entire commitment</b> as well, including the money waiting. PIMCO estimates that cash drag may consume up to a third of a target IRR of 15%.</p>
<h3>Four remedies</h3>
<table class="t"><thead><tr><th>Remedy</th><th>Effect</th><th>Price</th></tr></thead><tbody>
<tr><td><b>Tiering</b></td><td>higher return on waiting money</td><td>moderate market risk</td></tr>
<tr><td><b>Overcommitment</b></td><td>larger share at work</td><td>risk of a gap grows non-linearly</td></tr>
<tr><td><b>Several managers and vintages</b></td><td>smoother calls, distributions pay calls</td><td>more effort, average results</td></tr>
<tr><td><b>Secondaries, evergreen funds, co-investments</b></td><td>money works immediately</td><td>price, fees, selection</td></tr>
</tbody></table>
<viz vizOver>
<p>How overcommitment fits into a multi-year plan is shown in <a href="#/caia2rm/pacing">Commitment Pacing</a>; why one line is not enough for the plan, in <a href="#/caia2et/tarevisited">Takahashi and Alexander Revisited</a>.</p>`],
      ['cc-stress', '4. Stress', 'Everything at once', T`
<viz vizCorr>
<h3>Why do the risks occur together?</h3>
<ul>
<li>Stocks fall: <b>the reserve shrinks</b>.</li>
<li>The market for company sales and stock market launches closes: <b>distributions stop</b>.</li>
<li>Good managers buy cheaply or support their companies: <b>calls continue or rise</b>.</li>
<li>Banks cancel subscription lines: <b>calls come all at once</b>.</li>
<li>The share of private equity in the total portfolio rises automatically (<b>denominator effect</b>), and new commitments become impossible.</li>
</ul>
<h3>Order of the sources of money</h3>
<ol><li>tiers 1 and 2</li><li>distributions received</li><li>committed credit line</li><li>sale of liquid bonds and stocks from the main portfolio</li><li>sale of fund shares on the secondary market, with a discount</li><li>never: default</li></ol>
<p>Liquidity across the entire portfolio is discussed in <a href="#/caia2rm/liquidity">Liquidity</a>.</p>`],
      ['cc-prac', 'In practice', 'A family office organises its calls', T`
<ol class="steps">
<li><b>List</b><span class="who">controller</span><p>All commitments: amount, uncalled, investment period, credit line drawn, amounts that may be recalled.</p></li>
<li><b>Forecast</b><span class="who">analyst</span><p>Calls by quarter: median and fastest 10%. Ask the managers; they usually know the next two quarters.</p></li>
<li><b>Set the aim</b><span class="who">family council</span><p>For example: calls of three years can be paid even after a 40% fall in stocks without any distribution.</p></li>
<li><b>Fill the tiers</b><span class="who">portfolio manager</span><p>Tier 1 for 12 months of the fastest case, tier 2 for the next two years, the rest in stocks.</p></li>
<li><b>Currency</b><span class="who">treasury</span><p>Hold tier 1 in the currency of the commitment, otherwise the exchange rate decides.</p></li>
<li><b>Credit line</b><span class="who">bank</span><p>Conclude it while the sun is shining; committed, not cancellable at any time.</p></li>
<li><b>Routine</b><span class="who">operations, each call</span><p>Verify the bank details by telephone: forged call notices are a popular fraud. Pay on time.</p></li>
<li><b>Review</b><span class="who">quarterly</span><p>Move the tiers forward, compare actual calls with the forecast, repeat the stress test.</p></li>
</ol>`],
    ],
    deals: {
      flow: { w: 740, h: 270, aria: 'Capital calls and reserve', nodes: { I: { x: 100, y: 65, label: 'Investor', sub: 'reserve in tiers', kind: 'me', w: 140 }, F: { x: 380, y: 65, label: 'Fund', kind: 'bank', w: 120 }, C: { x: 640, y: 65, label: 'Companies', kind: 'mkt', w: 130 }, B: { x: 380, y: 205, label: 'Bank', sub: 'subscription line', kind: 'bank', w: 150 } }, edges: [{ from: 'I', to: 'F', label: 'calls', color: 'c1', lane: 1 }, { from: 'F', to: 'I', label: 'distributions', color: 'c2', lane: 1, dash: true }, { from: 'F', to: 'C', label: 'purchase, sale', color: 'c4', both: true }, { from: 'B', to: 'F', label: 'credit in advance', color: 'c5', both: true }], caption: 'The investor controls neither of the two upper arrows. The credit line moves calls in time but does not remove them.' },
    },
    viz: { vizEs, vizMgr, vizLine, vizTier, vizLayers, vizCase, vizDrag, vizOver, vizCorr },
    qa: [
      ['Why does a long-term investor not keep all uncalled money in stocks?', 'Because the liability is not long-term: a call is due within about ten days, and default entails severe penalties. A fall in the stock market, missing distributions and forced sales may coincide. Tiering retains most of the additional return for money needed later and considerably reduces the gap for calls due soon.', ['short notice', 'risks coincide', 'tiering']],
      ['Why does the manager’s IRR not reflect the investor’s true return?', 'The IRR measures from the call to the repayment. The investor must keep the money available before the call and reinvest amounts returned. The return on the total amount set aside is therefore lower, often by a third or more. It is shown by a return based on the entire commitment, including the return on waiting money.', ['from call to repayment', 'waiting money', 'entire commitment']],
      ['Distinguish the conditional and unconditional gap.', 'The conditional gap is the average only over scenarios in which money is missing and shows how severe such a case is. The unconditional one also includes the scenarios without a gap, counted as zero; it equals the probability of a gap times the conditional gap. A strategy may cause rarer but larger gaps, so both figures should be reported.', ['severity', 'times probability', 'state which']],
      ['How does a subscription line affect the investor’s liquidity planning?', 'The fund pays its purchases on credit and calls later in larger amounts. The IRR rises, the multiple falls because of interest. For the investor calls become less frequent but larger, and in a crisis they may all come at once if the bank cancels the credit. Amounts already spent on credit must therefore be treated like calls due soon.', ['later and larger', 'IRR up, multiple down', 'crisis risk']],
      ['Explain the advantages and limits of overcommitment.', 'Since commitments are never entirely at work at the same time, promises above the available resources raise the share at work and reduce cash drag. The limit is the uncertain peak of capital called: the probability of a gap rises slowly at first, then sharply. Spreading over managers and vintages as well as a credit line permit more overcommitment, but common crises remain.', ['more at work', 'non-linear risk', 'diversification']],
    ],
    probs: [
      ['Investor’s return (4 points)', 'Commitment of 100, on average 50 at work at 16%. Waiting money at 3%. Total return? With tiers and 5% on waiting money? With 140 of commitments (70 at work) and 3%?', [
        ['Base', T`$$0.5\cdot 16 + 0.5\cdot 3 = 9.5\%$$`],
        ['Tiers', T`$$8 + 2.5 = 10.5\%$$`],
        ['Overcommitment', T`$$0.7\cdot 16 + 0.3\cdot 3 = 12.1\%$$`],
        ['Interpretation', 'Overcommitment brings more, but uses up the reserve.']]],
      ['Expected gap (3 points)', 'Uncalled capital 100, reserve in five equally probable scenarios: 94, 118, 87, 131, 76. Probability of a gap, conditional and unconditional average?', [
        ['Probability', T`$$3/5 = 60\%$$`],
        ['Conditional', T`$$(6 + 13 + 24)/3 = 14.3$$`],
        ['Unconditional', T`$$43/5 = 8.6$$`]]],
      ['Tiers (4 points)', 'Expected calls 25 in the first year, 40 in years 2 and 3, 35 later. Returns 3%, 4%, 7.5%. Expected return? Loss in a stock market fall of 35%, compared with stocks only?', [
        ['Return', T`$$0.25\cdot 3 + 0.40\cdot 4 + 0.35\cdot 7.5 = 4.98\%$$`],
        ['Loss', T`$$35\cdot 0.35 = 12.3\ \text{instead of } 35$$`],
        ['Interpretation', 'The money for three years of calls is untouched.']]],
      ['Crisis year (4 points)', 'Reserve of 60, of which 70% in stocks and the rest at 3%. Plan: calls 50, distributions 40. In a crisis stocks fall 35%, calls rise to 65, distributions fall to 10. Reserve at the end? What if everything had been at 3%?', [
        ['Reserve', T`$$60\cdot(0.7\cdot 0.65 + 0.3\cdot 1.03) = 45.8$$`],
        ['End', T`$$45.8 + 10 - 65 = -9.2$$`],
        ['Everything at 3%', T`$$61.8 + 10 - 65 = +6.8$$`]]],
      ['Overcommitment (3 points)', 'Resources of 100, commitments of 140. The share called at the peak averages 65% with a standard deviation of 10 points. Probability of a gap?', [
        ['Limit', T`$$100/140 = 71.4\%$$`],
        ['Quantile', T`$$z = (71.4 - 65)/10 = 0.64$$`],
        ['Probability', T`$$1 - \Phi(0.64) = 26\%$$`],
        ['Interpretation', 'Too much without a credit line or distributions from older funds.']]],
    ],
    vignette: '<p><b>Case.</b> The <b>Brindle Foundation</b> has uncalled commitments of 80 million to seven funds. Expected calls: 24 in the first year, 32 in years 2 and 3, 24 later. According to the managers the fastest 10% of cases would be 40 in the first year. At two funds a total of 9 million has already been invested through subscription lines that expire in six months.</p><p>The reserve is 80 million, entirely in a stock index (expected return 8%). Money market paper brings 3%, short bonds 4%. The treasurer, Ottoline Drax, argues: “We are eternal. Stocks always recover. And our funds have shown an IRR of 17%.”</p><p>On average only 45% of commitments are at work.</p>',
    mcq: [
      ['With average tiering the reserve would contain in stocks:', ['24 million', '80 million', '32 million', '56 million'], 0, 'Only calls after the third year.'],
      ['Its expected return would be:', ['4.9%', '8.0%', '3.0%', '5.0%'], 0, '(24 · 3 + 32 · 4 + 24 · 8) / 80.'],
      ['With a stock market fall of 40% the present reserve loses:', ['32 million', '9.6 million', '12.8 million', '80 million'], 0, '80 · 40%.'],
      ['With average tiering the loss would be:', ['9.6 million', '32 million', '0', '22.4 million'], 0, '24 · 40%.'],
      ['The 9 million on credit lines should be treated:', ['like calls due within the first year', 'as if they did not exist', 'like calls in year 5', 'as distributions'], 0, 'The lines expire in six months, and then investors have to repay them. For the planning of liquidity they are postponed calls, not avoided ones.'],
      ['With conservative tiering the first tier should contain at least:', ['40 million', '24 million', '9 million', '80 million'], 0, 'The fastest 10% of cases.'],
      ['The main error in “We are eternal”:', ['the foundation is, but the next call is due in ten days', 'foundations may not buy stocks', 'stocks never recover', 'commitments are not binding'], 0, 'Eternity does not help if shares have fallen by 40% and the money is due next week. The horizon of the reserve is the date of the call.'],
      ['The return on resources, with 45% at work at 17% and waiting money at 3%, is:', ['9.3%', '17.0%', '7.7%', '10.0%'], 0, '0.45 · 17 + 0.55 · 3.'],
      ['The difference from the IRR arises because:', ['waiting money is not counted in the IRR', 'the IRR is after taxes', 'fees are missing', 'the funds report incorrectly'], 0, 'The IRR counts only from the call to the distribution. On average more than half of the commitment earns only the return on the reserve.'],
      ['Which event would typically NOT accompany a stock market crash?', ['higher distributions from buyout funds', 'cancellation of credit lines', 'faster calls by some managers', 'a higher private equity share in the portfolio'], 0, 'Exits practically come to a standstill in a crash, so distributions fall. This is exactly when calls and lost credit lines hurt most.'],
      ['Spreading commitments over more managers does not protect against:', ['crises that affect all funds at once', 'irregular calls of a single fund', 'fraud at a single fund', 'the departure of a single team'], 0, 'Diversification removes only what concerns individual funds. A crisis affects all managers simultaneously.'],
      ['The last resort before default would be:', ['sale of fund shares on the secondary market', 'waiting for a recovery', 'new commitments', 'raising the IRR'], 0, 'The share is sold at a discount, but this is better than losing it through default. Waiting would not produce money in time.'],
    ],
    sum: {
      formulas: [['investor’s return', T`$w\,R_{PE} + (1 - w)R_{wait}$`, 'w: share at work'], ['conditional gap', T`$\dfrac{\sum \max(0, U - V)}{\text{number of gaps}}$`, ''], ['unconditional gap', 'probability × conditional gap', ''], ['limit of overcommitment', T`$\text{peak share} \le \dfrac{\text{resources}}{\text{commitments}}$`, '']],
      mistakes: [['Uncalled = not mine to worry about.', 'It is a debt.'], ['IRR 17% = I earn 17%.', 'Only on called money.'], ['Distributions pay for the calls.', 'Not in a crisis.'], ['Credit line of the fund = more liquidity for me.', 'Only later and larger calls.']],
      terms: [['cash drag', 'loss of return through waiting money'], ['tiering', 'reserve divided by time of use'], ['PME strategy', 'waiting money in listed stocks'], ['subscription line', 'credit of the fund secured by commitments'], ['denominator effect', 'share of illiquid assets rises when stocks fall'], ['recallable distribution', 'may be demanded again']],
      goals: [['Uncalled commitments', '<a href="#cc-unf">Part 1</a>, T3–T4, P2'], ['Where to keep it', '<a href="#cc-where">Part 2</a>, T1, P3'], ['Cost of cash', '<a href="#cc-cost">Part 3</a>, T2, T5, P1, P5'], ['Stress', '<a href="#cc-stress">Part 4</a>, P4']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2et/longterm">Performance of Long-Term Investors</a>. Next: <a href="#/caia2et/direct">Direct Value Creation by Pension Funds</a>.',
    },
    defs: { R: ['Return on all resources', ''], w: ['Share at work', ''], RP: ['Return of the funds on called money', ''], RW: ['Return on waiting money', ''], U: ['Uncalled commitments', ''], V: ['Value of the reserve', ''], z: ['Quantile', ''], Ph: ['Cumulative normal distribution', ''] },
    symbols: [['R', 'R'], ['w', 'w'], ['R_{PE}', 'RP'], ['R_{wait}', 'RW'], ['U', 'U'], ['V', 'V'], ['z', 'z'], [T`\Phi`, 'Ph']],
    terms: [['basis points', 'Hundredths of a percentage point.'], ['vintages', 'Years in which funds begin to invest.'], ['evergreen funds', 'Funds without a fixed end, with regular entry and exit.'], ['secondary market', 'Market in which existing fund shares are sold.'], ['co-investments', 'Direct participation beside a fund in a single company.'], ['commercial paper', 'Short-term debt of companies.'], ['money market', 'Market for very short-term, safe debt.']],
  });
})();
