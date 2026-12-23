/* CAIA Level II · Risk and Risk Management · Commitment Pacing and Cash Flows (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1), s0 = sp(n0);
  // Takahashi–Alexander: g may be a number or a list of yearly growth rates
  const ta = (CC, L, B, g, rc, Y = 0) => { let pic = 0, nav = 0; const o = []; for (let t = 1; t <= L; t++) { const G = Array.isArray(g) ? g[t - 1] : g, c = rc[Math.min(t - 1, rc.length - 1)] * (CC - pic), gr = nav * (1 + G), d = Math.max(Y, (t / L) ** B) * gr; pic += c; nav = gr + c - d; o.push({ t, c, d, nav, pic }); } return o; };
  const RC = [0.25, 1 / 3, 0.5];

  function vizTa(root) {
    const f = frame(root, 'The Takahashi–Alexander model', 'One commitment of 100. Bars of the table: calls, distributions, net asset value by year.');
    const r = slider(f.ctr, { label: 'Call rate in year 1', min: 0.05, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    const r2 = slider(f.ctr, { label: 'Call rate from year 3', min: 0.1, max: 0.8, step: 0.05, value: 0.5, format: p0 }, upd);
    const L = slider(f.ctr, { label: 'Life (years)', min: 8, max: 16, step: 1, value: 12, format: n0 }, upd);
    const B = slider(f.ctr, { label: 'Bow: how late distributions come', min: 0.5, max: 5, step: 0.25, value: 2.5, format: n2 }, upd);
    const G = slider(f.ctr, { label: 'Growth of value a year', min: -0.05, max: 0.25, step: 0.01, value: 0.13, format: p0 }, upd);
    function upd() {
      const o = ta(100, L.value, B.value, G.value, [r.value, (r.value + r2.value) / 2, r2.value]), pk = o.reduce((a, b) => b.nav > a.nav ? b : a), D = o.reduce((s, x) => s + x.d, 0), I = o[o.length - 1].pic; let c = 0, lo = 0; o.forEach(x => { c += x.d - x.c; lo = Math.min(lo, c); });
      const mx = Math.max(...o.map(x => Math.max(x.nav, x.d)));
      draw(f.plot, { height: 210, x: { domain: [0, L.value], label: 'Year', format: n0 }, y: { domain: [0, mx * 1.08], label: '% of the commitment', format: n0 }, legend: [{ label: 'net asset value', color: C1 }, { label: 'calls', color: C2 }, { label: 'distributions', color: C3 }], series: [{ type: 'area', data: [[0, 0]].concat(o.map(x => [x.t, x.nav])), color: C1, base: 0 }, { type: 'line', data: o.map(x => [x.t, x.c]), color: C2, width: 3 }, { type: 'line', data: o.map(x => [x.t, x.d]), color: C3, width: 3 }] });
      f.out.innerHTML = `<span>TVPI: <b>${n2(D / I)}</b>, IRR: <b>${p0(G.value)}</b></span><span>Highest value: <b>${n0(pk.nav)}</b> in year ${pk.t}</span><span>Largest cumulative outflow: <b>${n0(-lo)}</b></span>`;
      const x = o[1], y = o[0];
      explain(f.calc, [
        ['Year 2, call:', T`${F((r.value + r2.value) / 2, 3)}\cdot(100 - ${F(y.pic, 1)}) = ${F(x.c, 1)}`],
        ['Year 2, distribution:', T`\left(\tfrac{2}{${L.value}}\right)^{${F(B.value, 2)}}\cdot ${F(y.nav, 1)}\cdot ${F(1 + G.value, 2)} = ${F(x.d, 2)}`],
        ['Year 2, value:', T`${F(y.nav * (1 + G.value), 1)} + ${F(x.c, 1)} - ${F(x.d, 2)} = ${F(x.nav, 1)}`],
        ['The IRR always equals the growth rate, whatever the bow, as every unit inside grows at the same rate. The bow influences only how long the money stays: the multiple and the peak.', null],
      ]);
    }
    upd();
  }

  function vizSteady(root) {
    const f = frame(root, 'From commitments to a target', 'New programme with the same commitment every year (growing with total assets, if set).');
    const c = slider(f.ctr, { label: 'First yearly commitment (million)', min: 5, max: 80, step: 1, value: 30, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of commitments', min: 0, max: 0.1, step: 0.01, value: 0, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Target value (million, growing likewise)', min: 50, max: 400, step: 10, value: 200, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Stop commitments in year (25: never)', min: 3, max: 25, step: 1, value: 25, format: n0 }, upd);
    function upd() {
      const u = ta(1, 12, 2.5, 0.13, RC), N = 25, V = [], W = []; for (let y = 1; y <= N; y++) { let v = 0, w = 0; for (let k = Math.max(1, y - 11); k <= y; k++) { if (k >= s.value && s.value < 25) continue; const cm = c.value * (1 + g.value) ** (k - 1), a = u[y - k]; v += cm * a.nav; w += cm * (a.d - a.c); } V.push([y, v]); W.push([y, w]); }
      const Tt = V.map(([y]) => [y, t.value * (1 + g.value) ** (y - 1)]), M = u.reduce((q, x) => q + x.nav / (1 + g.value) ** (x.t - 1), 0), r = V.findIndex((v, i) => v[1] >= 0.95 * Tt[i][1]), se = W.findIndex(x => x[1] > 0);
      const all = V.concat(Tt).map(d => d[1]), lo = Math.min(0, ...W.map(d => d[1]));
      draw(f.plot, { height: 210, x: { domain: [1, 25], label: 'Year of the programme', format: n0 }, y: { domain: [lo * 1.1, Math.max(...all) * 1.06], label: 'Million', format: n0 }, legend: [{ label: 'net asset value', color: C1 }, { label: 'target', color: MUTED }, { label: 'net cash flow', color: C3 }], series: [{ type: 'line', data: Tt, color: MUTED, width: 2, dash: true }, { type: 'line', data: V, color: C1, width: 3 }, { type: 'line', data: W, color: C3, width: 2.6 }] });
      f.out.innerHTML = `<span>Multiplier: <b>${n2(M)}</b></span><span>Commitment needed: <b>${n1(t.value / M)}</b> a year</span><span>${r >= 0 ? `Target reached (95%) in year <b>${r + 1}</b>` : 'Target not reached in 25 years'}</span><span>Self-funding from year <b>${se + 1}</b></span>`;
      explain(f.calc, [
        ['Steady state: sum of the value curve per unit committed:', T`M = \sum_k \frac{n_k}{(1+g)^{k-1}} = ${F(M, 2)}`],
        ['Necessary commitment:', T`c = \frac{${t.value}}{${F(M, 2)}} = ${F(t.value / M, 1)}`],
        ['At first it goes slowly: even in year 5 only about a half is reached. Whoever becomes impatient and doubles the commitments overshoots years later. After a stop the value falls only years later, and then for a long time.', null],
      ]);
    }
    upd();
  }

  function vizMc(root) {
    const f = frame(root, 'With chance: growth varies from year to year', 'One commitment of 100, 3,000 paths; band 5–95%.');
    const m = slider(f.ctr, { label: 'Average growth', min: 0, max: 0.2, step: 0.01, value: 0.13, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Yearly volatility of growth', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const R = rng(55), N = 3000, nv = Array.from({ length: 12 }, () => []), tv = []; for (let i = 0; i < N; i++) { const g = Array.from({ length: 12 }, () => Math.max(-0.95, m.value + s.value * normal(R))), o = ta(100, 12, 2.5, g, RC); o.forEach((x, t) => nv[t].push(x.nav)); tv.push(o.reduce((q, x) => q + x.d, 0) / o[11].pic); }
      const q = (a, p) => a.sort((x, y) => x - y)[Math.min(N - 1, Math.floor(p * N))], lo = nv.map((a, t) => [t + 1, q(a, 0.05)]), md = nv.map((a, t) => [t + 1, q(a, 0.5)]), hi = nv.map((a, t) => [t + 1, q(a, 0.95)]);
      draw(f.plot, { height: 200, x: { domain: [1, 12], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...hi.map(d => d[1])) * 1.06], label: 'Net asset value', format: n0 }, legend: [{ label: 'median', color: C1 }, { label: '5% and 95%', color: C4 }], series: [{ type: 'line', data: hi, color: C4, width: 2 }, { type: 'line', data: md, color: C1, width: 3 }, { type: 'line', data: lo, color: C4, width: 2 }] });
      f.out.innerHTML = `<span>TVPI 5% / median / 95%: <b>${n2(q(tv, 0.05))} / ${n2(q(tv, 0.5))} / ${n2(q(tv, 0.95))}</b></span><span>Loss of capital: <b>${p0(tv.filter(x => x < 1).length / N)}</b></span><span>Value in year 5: <b>${n0(lo[4][1])}–${n0(hi[4][1])}</b></span>`;
      explain(f.calc, [
        ['The original model gives a single path:', T`TVPI = ${F(ta(100, 12, 2.5, m.value, RC).reduce((a, x) => a + x.d, 0) / ta(100, 12, 2.5, m.value, RC)[11].pic, 2)}`],
        ['Decision-makers care about the edge, not the middle: with which probability will cash run out? Real models also let calls and distributions move with the market, as in a crisis it is mainly distributions that disappear.', null],
      ]);
    }
    upd();
  }

  function vizStress(root) {
    const f = frame(root, 'Stress test of a mature programme', 'Commitments of 30 a year for more than twelve years; liquid assets; yearly spending of the investor.');
    const q = slider(f.ctr, { label: 'Liquid assets', min: 50, max: 600, step: 10, value: 250, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Yearly spending', min: 0, max: 80, step: 5, value: 30, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Fall in liquid assets', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Distributions fall by', min: 0, max: 1, step: 0.05, value: 0.75, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Calls rise by', min: 0, max: 0.8, step: 0.05, value: 0.25, format: p0 }, upd);
    function upd() {
      const u = ta(30, 12, 2.5, 0.13, RC), C = u.reduce((s, y) => s + y.c, 0), D = u.reduce((s, y) => s + y.d, 0), H = [], B = []; let l = q.value * (1 - x.value), b = q.value; H.push([0, l]); B.push([0, b]);
      for (let y = 1; y <= 4; y++) { l += (y <= 2 ? D * (1 - d.value) - C * (1 + a.value) : D * 0.7 - C) - e.value; b += D - C - e.value; H.push([y, l]); B.push([y, b]); }
      const all = H.concat(B).map(z => z[1]), k0 = q.value / (C + e.value), k1 = q.value * (1 - x.value) / (C * (1 + a.value) + e.value);
      draw(f.plot, { height: 190, x: { domain: [0, 4], label: 'Year after the shock', format: n0 }, y: { domain: [Math.min(0, ...all) - 5, Math.max(...all) * 1.06], label: 'Liquid assets', format: n0 }, legend: [{ label: 'plan', color: MUTED }, { label: 'stress', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: B, color: MUTED, width: 2.4, dash: true }, { type: 'line', data: H, color: C2, width: 3 }] });
      const z = H.findIndex(v => v[1] < 0);
      f.out.innerHTML = `<span>Coverage: <b>${n1(k0)}</b> → under stress <b>${n1(k1)}</b> years</span><span>${z >= 0 ? `Money runs out in year <b>${z}</b>` : 'Money is sufficient for four years'}</span>`;
      explain(f.calc, [
        ['Liquidity coverage under stress:', T`\frac{${F(q.value * (1 - x.value), 0)}}{${F(C * (1 + a.value), 1)} + ${e.value}} = ${F(k1, 1)}`],
        ['Year 1:', T`${F(D * (1 - d.value), 1)} - ${F(C * (1 + a.value), 1)} - ${e.value} = ${F(H[1][1] - H[0][1], 1)}`],
        ['In the plan the programme brings in more than it calls. In stress the sign changes, and precisely then the liquid assets are also lower: three misfortunes with one cause.', null],
      ]);
    }
    upd();
  }

  function vizOver(root) {
    const f = frame(root, 'How far may one overcommit?', 'Steady programme of 12 years: outstanding undrawn commitments, value and resources.');
    const t = slider(f.ctr, { label: 'Target value of private funds', min: 50, max: 300, step: 10, value: 100, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Peak value of a fund / commitment', min: 0.5, max: 1.2, step: 0.05, value: 0.8, format: p0 }, upd);
    const u = slider(f.ctr, { label: 'Undrawn part of all commitments', min: 0.1, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Available reserve', min: 0, max: 150, step: 5, value: 30, format: n0 }, upd);
    function upd() {
      const c = t.value / p.value, d = c * u.value;
      f.plot.innerHTML = bars([['Target value', t.value, C1], ['Commitments needed', c, C4], ['of which undrawn', d, C2], ['Reserve', r.value, C3]].map(([l, x, k]) => ({ label: l, off: 0, w: x * 0.11, color: k, text: n0(x) })));
      f.out.innerHTML = `<span>Overcommitment: <b>${p0(c / t.value)}</b></span><span>${d > r.value ? `If distributions stop, <b>${n0(d - r.value)}</b> would be missing` : 'Reserve covers all undrawn commitments'}</span>`;
      explain(f.calc, [
        ['Commitments:', T`\frac{${t.value}}{${F(p.value, 2)}} = ${F(c, 0)}`],
        ['In the worst case all undrawn commitments are called:', T`${F(u.value, 2)}\cdot ${F(c, 0)} = ${F(d, 0)}`],
        ['Overcommitment does not reduce risk but exchanges one for the other: less danger that money lies idle, more danger that too much is called at once.', null],
      ]);
    }
    upd();
  }

  function vizReact(root) {
    const f = frame(root, 'The helmsman who corrects too much', 'Each year the investor adjusts commitments to the gap from the target. Target 200; there is a delay of years between the two.');
    const k = slider(f.ctr, { label: 'Strength of the reaction to the gap', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Does the forecast count in what is already committed?', min: 0, max: 1, step: 0.25, value: 0, format: p0 }, upd);
    function upd() {
      const un = ta(1, 12, 2.5, 0.13, RC).map(x => x.nav), M = un.reduce((a, b) => a + b, 0), base = 200 / M, C = [], V = []; const nav = y => { let v = 0; for (let j = Math.max(0, y - 11); j <= y; j++) v += (C[j] || 0) * un[y - j]; return v; };
      for (let y = 0; y < 35; y++) { const now = y ? nav(y - 1) : 0; C[y] = 0; const fut = nav(y + 4) + base * (un[0] + un[1] + un[2] + un[3] + un[4]), g = (1 - w.value) * (200 - now) + w.value * (200 - fut); C[y] = Math.max(0, base + k.value * g / 2); V.push([y + 1, nav(y)]); }
      const all = V.map(d => d[1]), mx = Math.max(...all);
      draw(f.plot, { height: 200, x: { domain: [1, 35], label: 'Year', format: n0 }, y: { domain: [0, mx * 1.06], label: 'Million', format: n0 }, legend: [{ label: 'net asset value', color: C1 }, { label: 'yearly commitment', color: C2 }], series: [{ type: 'hline', value: 200, color: MUTED, dash: true }, { type: 'line', data: V, color: C1, width: 3 }, { type: 'line', data: C.slice(0, 35).map((c, i) => [i + 1, Math.min(mx, c)]), color: C2, width: 2.4 }] });
      f.out.innerHTML = `<span>Highest value: <b>${n0(mx)}</b> instead of 200</span><span>Commitments between <b>${n0(Math.min(...C))}</b> and <b>${n0(Math.max(...C))}</b></span>`;
      explain(f.calc, [
        ['Steady commitment:', T`\frac{200}{${F(M, 2)}} = ${F(base, 1)}`],
        ['Whoever reacts to today’s gap counts as missing what has long been promised. The value overshoots, commitments are stopped, a vintage gap follows, and everything begins again. With the forecast (right on the second slider) the swing disappears.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2rm/pacing', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management · New chapter',
    title: 'Commitment Pacing and Cash Flows',
    lead: 'Turn a stiff shower tap: nothing happens. Turn more: still nothing. Then it becomes boiling hot. Investors in private funds have the same tap, only the pipe is five years long. This chapter shows the simple model with which one can turn it calmly.',
    tex: T`c = \frac{\htmlClass{c-beta}{\text{target value}}}{\htmlClass{c-prem}{\sum_k n_k}}`,
    legend: [['c-beta', 'where we want to be'], ['c-prem', 'value generated per unit committed']],
    story: [
      ['pa-ta', '<path d="M8 56 Q40 4 62 14 T112 56" fill="none" stroke="currentColor" stroke-width="5"/><path d="M8 34 Q24 34 40 48 T84 56" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Takahashi–Alexander', 'Six inputs'],
      ['pa-ste', '<path d="M8 56 Q36 14 64 14 H112" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M8 14 H112" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>', 'Steady state', 'How much each year?'],
      ['pa-str', '<path d="M8 14 H40 L56 48 L72 40 L112 24" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M8 56 H112" stroke="currentColor" stroke-width="3"/>', 'Stress', 'Will the money last?'],
      ['pa-ovr', '<rect x="20" y="30" width="56" height="26" fill="currentColor"/><rect x="20" y="10" width="80" height="14" fill="var(--hero-accent)"/>', 'Overcommitment', 'And overreaction'],
    ],
    secs: [
      ['pa-theory', 'Theory', 'Theory: control with a delay', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Commitment</b><p>Promise to pay when called.</p></div>
<div><b>Call rate</b><p>Share of the undrawn commitment called in a year.</p></div>
<div><b>Dry powder</b><p>Commitments not yet called.</p></div>
<div><b>Bow</b><p>Parameter for how late distributions come.</p></div>
<div><b>Growth rate</b><p>Yearly growth of net asset value.</p></div>
<div><b>J-curve</b><p>Cumulative cash flow: first negative, then positive.</p></div>
<div><b>Commitment pacing</b><p>Plan for how much to commit in which year.</p></div>
<div><b>Liquidity coverage</b><p>Liquid assets / (calls + spending of a year).</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1990s Yale’s endowment had more and more private funds, and nobody could tell the committee how much would be called next year. Dean Takahashi and Seth Alexander, both of the investment office, wrote down the simplest rules that produced a realistic curve. The paper is only a few pages long and appeared in 2001; it apologises almost for its simplicity. A quarter of a century later most large investors’ planning still starts with it, or with a refined version. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: plan the promise, not the position</h3>
<p>On the exchange a weight can be set with one order. With private funds the investor decides only the <i>promise</i>; exposure results years later. One therefore needs a model that converts promises into future values and payments, and a rule that does not overreact to today’s gap.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Growth is constant.</b> In fact cyclical, and low exactly when distributions stop.</p>
<p><b>2. Call rates are known.</b> But the manager has the option to choose the moment.</p>
<p><b>3. Vintages resemble each other.</b> They do not: for this reason they are spread.</p>
<p><b>4. Averages are enough.</b> For the target yes, for cash no: risk lies at the edge.</p>
</div>`],
      ['pa-ta', 'The model', 'The Takahashi–Alexander model', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Calls</span>$$C_t = RC_t\,(CC - PIC_{t-1})$$</div>
<div class="fcard"><span class="flabel">Distribution rate</span>$$RD_t = \max\left[Y,\ \left(\tfrac{t}{L}\right)^B\right]$$</div>
<div class="fcard"><span class="flabel">Distributions</span>$$D_t = RD_t\,NAV_{t-1}(1+G)$$</div>
</div>
<div class="fcard"><span class="flabel">Net asset value</span>$$NAV_t = NAV_{t-1}(1+G) + C_t - D_t$$</div>
<p>Six inputs: commitment, call rates, life, bow, growth, and minimum yield (for property or infrastructure with regular income; zero for venture).</p>
<viz ta>
<p><b>What one can see from the formulas:</b> calls are a share of the remainder, so they are high at the beginning and slowly die away. In the last year the distribution rate is 1, so everything is paid out. And the IRR is necessarily equal to the growth rate.</p>
<p><b>Strengths:</b> few inputs, understandable, easily adapted to actual data. <b>Weaknesses:</b> deterministic; no connection with the market; the parameters must be estimated. An evaluation with data of recent decades: <a href="#/caia2et/tarevisited">Takahashi–Alexander Revisited</a>.</p>
<viz mc>`],
      ['pa-ste', 'Steady state', 'Steady state: how much each year?', T`
<div class="fcard"><span class="flabel">Yearly commitment</span>$$c = \frac{NAV^*}{\sum_k n_k\,(1+g)^{-(k-1)}}$$</div>
<p>$n_k$ is the value in year $k$ per unit committed, $g$ the growth of the entire portfolio. With growing assets older vintages are smaller, so the divisor is lower and more has to be committed.</p>
<viz ste>
<p><b>While building up</b> there are three ways of getting there faster: secondary purchases (older vintages at once), funds of funds, and co-investments. Doubling commitments is the most dangerous one.</p>
<viz react>`],
      ['pa-str', 'Stress', 'Stress tests', T`
<div class="fcard"><span class="flabel">Liquidity coverage</span>$$\text{coverage} = \frac{\text{liquid assets}}{\text{calls} + \text{spending}}$$</div>
<viz stress>
<p>Three questions for each plan: What if there are no distributions for two years? What if liquid assets fall by 30%? What if calls accelerate? And then all three together, since they have the same cause.</p>
<p>What happened in 2008–2009? Distributions fell by half to three quarters; calls slowed down as well, but less, and only later. Endowments with much private equity had to borrow or sell stakes at 40–60% discounts.</p>`],
      ['pa-ovr', 'Overcommitment', 'Overcommitment', T`
<viz over>
<p>As not all money is in the funds at the same time, commitments may exceed the target. Definition by resources, sources of money, and consequences of default are treated in <a href="#/caia2rm/peliq">Private Equity Liquidity Management</a>. Here we add the rules for pacing:</p>
<ul>
<li>Overcommitment only on the basis of a cash flow model, never as a rule of thumb alone.</li>
<li>Limit undrawn commitments relative to liquid assets (e.g. at most 50%).</li>
<li>Spread evenly over vintages; better a smaller commitment every year than a large one every third.</li>
<li>With a <a href="#/caia2rm/rebalance">denominator effect</a>: reduce, do not stop.</li></ul>`],
      ['pa-prac', 'In practice', 'How is it done in practice? The yearly plan', T`
<ol class="steps">
<li><b>January: actual data</b><span class="who">analyst</span><p>41 funds: value 610, undrawn 390, total assets 3,100.</p></li>
<li><b>Calibration</b><p>Call rates and bow per strategy from own history; buyout pays out earlier than venture.</p></li>
<li><b>Projection</b><p>Without new commitments the share of 19.7% rises to 21% in two years, and falls to 11% in seven.</p></li>
<li><b>Solving for the target</b><p>20% with assets growing by 4%: 128 a year.</p></li>
<li><b>Range</b><p>Simulation: share between 15% and 26% in 90% of cases. The permitted range is set accordingly.</p></li>
<li><b>Stress</b><p>Two years without distributions, liquid assets −30%: coverage falls from 4.1 to 2.0.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>125, spread over seven to nine funds; at most 35 in one strategy.</p></li>
<li><b>Autumn</b><p>Markets fall, share 23%. The plan is reduced to 110, not to zero.</p></li>
</ol>`],
    ],
    viz: { ta: vizTa, ste: vizSteady, mc: vizMc, stress: vizStress, over: vizOver, react: vizReact },
    qa: [
      ['Describe the inputs and logic of the Takahashi–Alexander model.', 'Inputs: commitment, yearly call rates, life of the fund, bow, growth rate, minimum yield. Calls are a rate times the undrawn commitment. Value grows at a constant rate; the distribution rate is (t/L) to the power of the bow, but at least the yield. New value = old value with growth + calls − distributions. The result is a deterministic path.', ['six inputs', 'rate × remainder', '(t/L)^B']],
      ['Why does the IRR equal the growth rate in the model, and what does the bow change?', 'Every unit in the fund grows at the same rate until it is paid out, and all value is paid out by the end; discounting at this rate gives zero net present value. A higher bow delays distributions: value peaks higher, and the multiple rises, because money works longer, but the IRR does not change.', ['same growth', 'bow: timing', 'multiple']],
      ['How is the yearly commitment for a target derived in the steady state?', 'Add up the values per unit committed over all ages of the fund: this is the multiplier of a programme with equal yearly commitments. The target divided by the multiplier gives the commitment. If assets grow, older vintages count for less, so that the multiplier falls and the commitment rises.', ['sum of the curve', 'target / multiplier', 'growth']],
      ['Private equity is at 26% instead of 20%, as share prices have fallen. Should new commitments be stopped?', 'Usually not completely. The deviation results from the denominator effect, and values will follow. Stopping creates a vintage gap and misses the years after a crisis, which were often good. Better: a wide range, moderately reduced commitments, stress test. If liquidity coverage is not sufficient, a secondary sale.', ['denominator', 'vintage gap', 'coverage decides']],
      ['Why does overcommitment not reduce risk but transform it?', 'It reduces the danger that exposure stays below the target and money lies idle. It increases the danger that more is called than is available, above all when distributions stop. The balance is set by coverage and stress tests, not by a fixed ratio.', ['idle money', 'calls without cash', 'stress test']],
    ],
    probs: [
      ['Model by hand (5 points)', 'Commitment 100; call rates 30%, 40%, 50%; life 10; bow 2; growth 10%; no yield. Years 1 to 3?', [
        ['Year 1', T`$$C = 30;\quad D = 0;\quad NAV = 30$$`],
        ['Year 2', T`$$C = 0.4\cdot 70 = 28;\quad D = 0.04\cdot 33 = 1.32;\quad NAV = 59.68$$`],
        ['Year 3', T`$$C = 0.5\cdot 42 = 21;\quad D = 0.09\cdot 65.65 = 5.91;\quad NAV = 80.74$$`]]],
      ['Steady state (3 points)', 'Sum of the value curve 6.78 per unit; with 5% growth 5.53. Target 200. Yearly commitment in both cases?', [
        ['Without growth', T`$$200/6.78 = 29.5$$`],
        ['With 5%', T`$$200/5.53 = 36.2$$`]]],
      ['Coverage (3 points)', 'Liquid assets 150, calls 40, spending 20. Stress: assets −30%, calls 60. Coverage before and after? Do two such years fit, with no distributions?', [
        ['Before', T`$$150/60 = 2.5$$`],
        ['Stress', T`$$105/80 = 1.31$$`],
        ['Two years', T`$$160 \gt 105:\ \text{no}$$`]]],
      ['Distribution rate (3 points)', 'Life 12. Distribution rate in year 6 with bow 1.5, 2.5 and 4? Property with a yield of 6%, in year 2 with bow 2.5?', [
        ['Year 6', T`$$0.5^{1.5} = 35\%;\quad 0.5^{2.5} = 18\%;\quad 0.5^4 = 6\%$$`],
        ['Property', T`$$\max(6\%,\ (2/12)^{2.5} = 1.1\%) = 6\%$$`]]],
      ['Recommend (3 points)', 'A young programme has reached 4% of a 10% target after four years. The CIO wants to triple commitments. Recommend.', [
        ['Projection', 'First calculate what already promised commitments will produce: perhaps 7–8% in three years.'],
        ['Danger', 'Tripling leads to overshooting after five to seven years, and to concentration in few vintages.'],
        ['Instead', 'Moderate increase, secondaries and co-investments; meanwhile hold listed shares.']]],
    ],
    vignette: '<p><b>Case.</b> The Norrland Endowment has assets of 800 million, 120 million of which are in private funds; the target is 20%. Analyst Saoirse Lindqvist uses the Takahashi–Alexander model: call rates 25%, 33.3%, 50%; life 12, bow 2.5, growth 13%. The sum of the value curve is 6.78 without growth and 5.53 with 5% growth. Assets are expected to grow by 5% a year.</p><p>CIO Per Aldous wants to commit 80 million a year “until we are there”. Liquid assets are 500 million, yearly spending 36 million, calls 44 million, distributions 40 million. Stress scenario: liquid assets −30%, no distributions, calls +25%.</p>',
    mcq: [
      ['Target value today:', ['160 million', '120 million', '200 million', '40 million'], 0, '20% of 800.'],
      ['Yearly commitment in the steady state with 5% growth:', ['28.9 million', '23.6 million', '32.0 million', '80.0 million'], 0, '160 / 5.53.'],
      ['Aldous’s proposal would in the long term lead to a value of about (growth 5%, in today’s relation):', ['442 million', '160 million', '542 million', '80 million'], 0, '80 · 5.53.'],
      ['Call in year 2 on a commitment of 10 million:', ['2.5 million', '3.3 million', '5.0 million', '1.7 million'], 0, '1/3 of the remaining 7.5.'],
      ['Distribution rate in year 6:', ['18%', '50%', '35%', '6%'], 0, '0.5 to the power of 2.5.'],
      ['IRR of a fund in the model:', ['13%', '2.5%', '18%', 'depends on the bow'], 0, 'In the model, value grows at the assumed rate and distributions come from it. The growth rate is therefore the IRR.'],
      ['With a bow of 1.5 instead of 2.5 the TVPI:', ['falls, as money is returned earlier', 'rises', 'is unchanged', 'becomes negative'], 0, 'Less money remains invested and works for a shorter time. The IRR remains 13%.'],
      ['Liquidity coverage today:', ['6.3', '4.2', '11.4', '12.5'], 0, '500 / 80.'],
      ['Under stress:', ['3.8', '6.3', '4.4', '2.0'], 0, '350 / (55 + 36).'],
      ['The model’s most important simplification for a liquidity test:', ['it gives one path without connection to the market', 'it has too many inputs', 'it ignores commitments', 'it needs daily prices'], 0, 'Calls and distributions follow fixed rates. In a crisis distributions stop and calls continue, but the model does not know this.'],
      ['The fastest way to more exposure without later overshooting:', ['secondary purchases', 'tripled commitments', 'waiting', 'a higher bow'], 0, 'They are invested already, so exposure exists at once. Tripled commitments would all grow together later and overshoot.'],
      ['After a stop in commitments the net asset value:', ['begins to fall only years later', 'falls at once', 'rises forever', 'stays constant'], 0, 'Commitments of earlier years are still being called and values still grow. Whoever brakes sees the effect only after years.'],
    ],
    sum: {
      formulas: [['calls', T`$C_t = RC_t(CC - PIC_{t-1})$`, ''], ['distribution rate', T`$\max[Y,(t/L)^B]$`, ''], ['value', T`$NAV_{t-1}(1+G)+C_t-D_t$`, ''], ['commitment', T`$NAV^*/\sum n_k(1+g)^{-(k-1)}$`, 'steady state'], ['coverage', 'liquid / (calls + spending)', '']],
      mistakes: [['Reaction to today’s gap.', 'Project what has been promised.'], ['Higher bow = higher IRR.', 'Only a higher multiple.'], ['The average path as a liquidity test.', 'Stress and simulation.'], ['Stopping after a crash.', 'Vintage gap.']],
      terms: [['paid-in capital (PIC)', 'sum of calls so far'], ['calibration', 'fitting parameters to data'], ['secondaries', 'purchase of existing stakes'], ['co-investment', 'direct investment alongside a fund'], ['vintage gap', 'years without commitments'], ['self-funding', 'distributions cover calls']],
      goals: [['Takahashi–Alexander', '<a href="#pa-ta">Part 1</a>, T1–T2, P1, P4'], ['Steady state', '<a href="#pa-ste">Part 2</a>, T3, P2, P5'], ['Stress', '<a href="#pa-str">Part 3</a>, T4, P3'], ['Overcommitment', '<a href="#pa-ovr">Part 4</a>, T5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources (among them the original paper of 2001) and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2rm/benchapp">Choosing a Benchmark in Practice</a>. Next subject: <a href="#/caia2me/trees">Valuation Using Trees</a>.',
    },
    defs: { C: ['Capital called in year t', ''], RC: ['Call rate in year t', ''], CC: ['Commitment', ''], PIC: ['Paid-in capital up to the previous year', ''], RD: ['Distribution rate in year t', ''], Y: ['Minimum yield', ''], L: ['Life of the fund', ''], B: ['Bow', ''], G: ['Yearly growth of value', ''], D: ['Distribution in year t', ''], N: ['Net asset value at the end of year t', ''], N1: ['Net asset value at the end of the previous year', ''], Ns: ['Target value', ''], nk: ['Value in year k per unit committed', ''], g: ['Growth of the entire portfolio', ''], c: ['Yearly commitment', ''], k: ['Age of the fund in years', ''] },
    symbols: [['C_t', 'C'], ['RC_t', 'RC'], ['CC', 'CC'], ['PIC_{t-1}', 'PIC'], ['RD_t', 'RD'], ['Y', 'Y'], ['L', 'L'], ['B', 'B'], ['G', 'G'], ['D_t', 'D'], ['NAV_t', 'N'], ['NAV_{t-1}', 'N1'], ['NAV^*', 'Ns'], ['n_k', 'nk'], ['g', 'g'], ['c', 'c'], ['k', 'k']],
    terms: [['TVPI', 'Value and distributions divided by money paid in.'], ['IRR', 'Internal rate of return.'], ['funds of funds', 'Funds that invest in other funds.'], ['co-investments', 'Direct investments alongside a fund.'], ['vintages', 'Years in which funds start investing.'], ['deterministic', 'Without chance: one input gives one result.']],
  });
})();
