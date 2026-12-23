/* CAIA Level II · Emerging Topics · Size, Scope and Speed in Private Capital (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normInv, mean, sdev, mols, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizMean(root) {
    const f = frame(root, 'Average or median?', 'Distribution of the PME of small and large funds: same median, different dispersion.');
    const m = slider(f.ctr, { label: 'Median of both groups', min: 0.7, max: 1.6, step: 0.05, value: 1.1, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Dispersion of small funds', min: 0.1, max: 1, step: 0.05, value: 0.7, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Dispersion of large funds', min: 0.1, max: 1, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const d = (x, s) => Math.exp(-((Math.log(x / m.value) / s) ** 2) / 2) / (x * s * Math.sqrt(2 * Math.PI)), X = linspace(0.02, 4, 200), Y = [...X.map(x => d(x, a.value)), ...X.map(x => d(x, b.value))], M = s => m.value * Math.exp(s * s / 2), lo = s => normCdf(Math.log(1 / m.value) / s), top = s => m.value * Math.exp(s * 1.2816);
      draw(f.plot, { height: 210, x: { domain: [0, 4], label: 'PME', format: n0 }, y: { domain: [0, Math.max(...Y) * 1.08], label: 'Density', format: n1 }, legend: [{ label: 'small', color: C1 }, { label: 'large', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, d(x, a.value)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, d(x, b.value)]), color: C2, width: 3 }, { type: 'vline', value: m.value, color: MUTED }] });
      f.out.innerHTML = `<span>Average: small <b>${n2(M(a.value))}</b>, large <b>${n2(M(b.value))}</b></span><span>Below 1: small <b>${p0(lo(a.value))}</b>, large <b>${p0(lo(b.value))}</b></span><span>Best tenth from: small <b>${n2(top(a.value))}</b>, large <b>${n2(top(b.value))}</b></span>`;
      explain(f.calc, [
        ['Average of a lognormal distribution:', T`${F(m.value, 2)}\cdot e^{${F(a.value, 2)}^2/2} = ${F(M(a.value), 2)},\quad ${F(m.value, 2)}\cdot e^{${F(b.value, 2)}^2/2} = ${F(M(b.value), 2)}`],
        ['The typical small fund is no better than the typical large one. The higher average comes from a few exceptional ones. It is of use only to those who gain access to them or who buy very many small funds.', null],
      ]);
    }
    upd();
  }

  function vizMany(root) {
    const f = frame(root, 'How many small funds are needed?', 'Every tenth small fund is exceptional (PME 4), the others are around 1.');
    const n = slider(f.ctr, { label: 'Number of funds in the portfolio', min: 1, max: 40, step: 1, value: 6, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Share of exceptional funds', min: 0.02, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Desired probability of having at least one', min: 0.5, max: 0.99, step: 0.01, value: 0.8, format: p0 }, upd);
    function upd() {
      const Q = N => 1 - (1 - p.value) ** N, need = Math.ceil(Math.log(1 - k.value) / Math.log(1 - p.value) - 1e-9), X = Array.from({ length: 40 }, (_, i) => i + 1);
      draw(f.plot, { height: 190, x: { domain: [1, 40], label: 'Funds', format: n0 }, y: { domain: [0, 1.02], label: 'At least one exceptional', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, Q(x)]), color: C1, width: 3 }, { type: 'hline', value: k.value, color: MUTED }, { type: 'points', data: [[n.value, Q(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>With ${n.value} funds: <b>${p0(Q(n.value))}</b></span><span>Needed for ${p0(k.value)}: <b>${need}</b> funds</span><span>Average PME: <b>${n2(4 * p.value + 1 * (1 - p.value))}</b></span>`;
      explain(f.calc, [
        ['Probability:', T`1 - (1 - ${F(p.value, 2)})^{${n.value}} = ${P(Q(n.value), 0)}`],
        ['Number:', T`n \ge \frac{\ln(1 - ${F(k.value, 2)})}{\ln(1 - ${F(p.value, 2)})} = ${F(Math.log(1 - k.value) / Math.log(1 - p.value), 1)}`],
        ['A programme with a handful of small funds thus often achieves the median, not the average. Whoever has no special access should calculate with the median, or use a fund of funds and deduct its fees.', null],
      ]);
    }
    upd();
  }

  function vizBg(root) {
    const f = frame(root, 'Why size ought to do harm', 'Model of decreasing returns: alpha falls with fund size.');
    const a = slider(f.ctr, { label: 'Alpha of the first million', min: 0.02, max: 0.2, step: 0.01, value: 0.12, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Loss of alpha per billion', min: 0.005, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Fees', min: 0.01, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Fund size (billion)', min: 0.1, max: 8, step: 0.1, value: 1.5, format: n1 }, upd);
    function upd() {
      const N = x => a.value - b.value * x - c.value, eq = Math.max(0, (a.value - c.value) / b.value), op = eq / 2, X = linspace(0, 8, 60), D = x => 1000 * x * N(x);
      draw(f.plot, { height: 200, x: { domain: [0, 8], label: 'Fund size (billion)', format: n0 }, y: { domain: [Math.min(-0.05, N(8)), Math.max(a.value - c.value, 0.01) * 1.1], label: 'Alpha of investors', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, N(x)]), color: C1, width: 3 }, ...(eq < 8 ? [{ type: 'vline', value: eq, color: C2 }] : []), { type: 'points', data: [[s.value, N(s.value)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Alpha for investors: <b>${h1(N(s.value))}</b> = <b>${s0(D(s.value))}</b> million a year</span><span>Largest sum for investors at <b>${n1(op)}</b> billion</span><span>Alpha used up at <b>${n1(eq)}</b> billion</span>`;
      explain(f.calc, [
        ['Alpha:', T`${P(a.value, 0)} - ${F(s.value, 1)}\cdot ${P(b.value, 1)} - ${P(c.value, 1)} = ${P(N(s.value), 1)}`],
        ['Zero point:', T`\frac{${P(a.value, 0)} - ${P(c.value, 1)}}{${P(b.value, 1)}} = ${F(eq, 1)}\ \text{billion}`],
        ['According to Berk and Green money flows to good managers until nothing is left for investors. In listed funds something similar is observed. In private markets managers limit fund size, and large funds buy other, larger companies. So the line may start higher and fall more gently for each manager.', null],
      ]);
    }
    upd();
  }

  function vizConf(root) {
    const f = frame(root, 'Size and skill mixed up', '400 funds. Size harms performance, but better managers receive more money.');
    const h = slider(f.ctr, { label: 'True harm of size (PME per doubling)', min: 0, max: 0.2, step: 0.01, value: 0.06, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'How strongly money follows skill', min: 0, max: 1.5, step: 0.1, value: 0.6, format: n1 }, upd);
    function upd() {
      const R = rng(912), sk = [], sz = [], y = []; for (let i = 0; i < 400; i++) { const q = normal(R), z = s.value * q + normal(R); sk.push(q); sz.push(z); y.push(1.2 + 0.15 * q - h.value * z + 0.3 * normal(R)); }
      const A = mols(sz.map(z => [z]), y), B = mols(sz.map((z, i) => [z, sk[i]]), y), x = [Math.min(...sz), Math.max(...sz)], my = mean(y), mz = mean(sz);
      draw(f.plot, { height: 220, x: { domain: x, label: 'Fund size (doublings compared with the average)', format: n0 }, y: { domain: [Math.min(...y) - 0.05, Math.max(...y) + 0.05], label: 'PME', format: n1 }, legend: [{ label: 'simple comparison', color: C2 }, { label: 'true effect', color: C1 }], series: [{ type: 'points', data: sz.map((z, i) => [z, y[i]]), color: MUTED, r: 2.5 }, { type: 'line', data: x.map(v => [v, my + A.b[1] * (v - mz)]), color: C2, width: 3 }, { type: 'line', data: x.map(v => [v, my - h.value * (v - mz)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Simple comparison: <b>${s2(A.b[1])}</b> per doubling (t = ${s1(A.t[1])})</span><span>With skill taken into account: <b>${s2(B.b[1])}</b> (t = ${s1(B.t[1])})</span><span>Truth: <b>${s2(-h.value)}</b></span>`;
      explain(f.calc, [
        ['Distortion of the simple comparison, approximately:', T`0.15\cdot\frac{${F(s.value, 1)}}{${F(s.value, 1)}^2 + 1} = +${F(0.15 * s.value / (s.value ** 2 + 1), 2)}`],
        ['The two effects may cancel almost completely: then the data show “no connection” although doubling any given fund would do harm. “No connection found” is therefore not the same as “every fund may double without consequences”. Skill cannot be observed in reality; here it is known only because the data are simulated.', null],
      ]);
    }
    upd();
  }

  function vizPme(root) {
    const f = frame(root, 'The yardstick: Kaplan–Schoar PME', 'Fund: calls 40, 40, 20 in years 0, 1, 2; distributions 50, 80, 60 in years 4, 6, 8.');
    const m = slider(f.ctr, { label: 'Return of the stock market in years 1 to 4', min: -0.1, max: 0.25, step: 0.01, value: 0.08, format: h0 }, upd);
    const q = slider(f.ctr, { label: 'Return in years 5 to 8', min: -0.1, max: 0.25, step: 0.01, value: 0.08, format: h0 }, upd);
    const k = slider(f.ctr, { label: 'Distributions, multiple of the plan', min: 0.3, max: 2, step: 0.05, value: 1, format: n2 }, upd);
    function upd() {
      const I = [1]; for (let t = 1; t <= 8; t++) I.push(I[t - 1] * (1 + (t <= 4 ? m.value : q.value))); const c = [[0, 40], [1, 40], [2, 20]], d = [[4, 50], [6, 80], [8, 60]].map(([t, x]) => [t, x * k.value]), pv = A => A.reduce((u, [t, x]) => u + x / I[t], 0), pme = pv(d) / pv(c), tv = d.reduce((u, x) => u + x[1], 0) / 100;
      f.plot.innerHTML = table(['Year', 'Call', 'Distribution', 'Index', 'Discounted by the index'], [...c.map(([t, x]) => [t, n0(x), '', n2(I[t]), n1(-x / I[t])]), ...d.map(([t, x]) => [t, '', n0(x), n2(I[t]), n1(x / I[t])])], []);
      f.out.innerHTML = `<span>PME: <b>${n2(pme)}</b></span><span>Multiple: <b>${n2(tv)}</b></span><span>${pme >= 1 ? 'Better than stocks' : 'Worse than stocks'}: ${h0(pme - 1)} final wealth</span>`;
      explain(f.calc, [
        ['PME:', T`\frac{${F(pv(d), 1)}}{${F(pv(c), 1)}} = ${F(pme, 2)}`],
        ['The same multiple may be excellent or poor, depending on what stocks achieved at the same time. A PME of 1.2 means: 20% more final wealth than an investment in the index with the same dates. It assumes that the fund has about the same market risk as the index.', null],
      ]);
    }
    upd();
  }

  function vizInc(root) {
    const f = frame(root, 'Why managers want to grow', 'Yearly fees and total share of profit for two fund sizes (million, over ten years).');
    const a = slider(f.ctr, { label: 'Small fund: size (million)', min: 100, max: 1000, step: 50, value: 400, format: n0 }, upd);
    const ma = slider(f.ctr, { label: 'Small fund: multiple', min: 1, max: 3, step: 0.05, value: 1.8, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Large fund: size (million)', min: 500, max: 8000, step: 250, value: 2500, format: n0 }, upd);
    const mb = slider(f.ctr, { label: 'Large fund: multiple', min: 1, max: 3, step: 0.05, value: 1.5, format: n2 }, upd);
    function upd() {
      const A = [a.value * 0.02 * 10, 0.2 * a.value * (ma.value - 1)], B = [b.value * 0.015 * 10, 0.2 * b.value * (mb.value - 1)], m = Math.max(A[0] + A[1], B[0] + B[1], 1);
      f.plot.innerHTML = bars([{ label: 'Small: fees', off: 0, w: 100 * A[0] / m, color: C2, text: n0(A[0]) }, { label: 'Small: profit share', off: 100 * A[0] / m, w: 100 * A[1] / m, color: C1, text: n0(A[1]) }, { label: 'Large: fees', off: 0, w: 100 * B[0] / m, color: C2, text: n0(B[0]) }, { label: 'Large: profit share', off: 100 * B[0] / m, w: 100 * B[1] / m, color: C1, text: n0(B[1]) }]);
      f.out.innerHTML = `<span>Total: <b>${n0(A[0] + A[1])}</b> against <b>${n0(B[0] + B[1])}</b> million</span><span>Independent of success: <b>${p0(A[0] / (A[0] + A[1]))}</b> against <b>${p0(B[0] / (B[0] + B[1]))}</b></span>`;
      explain(f.calc, [
        ['Small:', T`${a.value}\cdot 2\%\cdot 10 + 20\%\cdot ${a.value}\cdot ${F(ma.value - 1, 2)} = ${F(A[0] + A[1], 0)}`],
        ['Large:', T`${b.value}\cdot 1.5\%\cdot 10 + 20\%\cdot ${b.value}\cdot ${F(mb.value - 1, 2)} = ${F(B[0] + B[1], 0)}`],
        ['The manager earns more with worse performance. Therefore growth should be questioned even if on average it does no harm: which part of the income still depends on success? How much own money does the team put in?', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Is there enough team for the money?', 'Fund size, deal size and attention.');
    const s = slider(f.ctr, { label: 'Fund size (million)', min: 200, max: 10000, step: 100, value: 1600, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Partners', min: 2, max: 40, step: 1, value: 6, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Equity per deal (million)', min: 10, max: 500, step: 10, value: 100, format: n0 }, upd);
    function upd() {
      const N = s.value / d.value, k = N / p.value;
      f.plot.innerHTML = bars([{ label: 'Deals needed', off: 0, w: Math.min(100, 2 * N), color: C1, text: n1(N) }, { label: 'Deals per partner', off: 0, w: Math.min(100, 10 * k), color: k > 4 ? C2 : C4, text: n1(k) }]);
      f.out.innerHTML = `<span>${k > 4 ? '<b>Overloaded</b>: more than four companies per partner' : k < 1 ? 'Generously staffed' : 'Bearable'}</span><span>For three per partner the deal size would have to be <b>${n0(s.value / (3 * p.value))}</b> million</span>`;
      explain(f.calc, [
        ['Deals:', T`\frac{${s.value}}{${d.value}} = ${F(N, 1)}`],
        ['Per partner:', T`\frac{${F(N, 1)}}{${p.value}} = ${F(k, 1)}`],
        ['If a fund doubles, there are three ways: more deals per head (attention falls), more people (are they as good?), or larger deals (a different market with other competitors). Each has its own risk. The question to the manager is not “Why larger?” but “Which of the three?”. The limit of four is a rule of thumb.', null],
      ]);
    }
    upd();
  }

  function vizU(root) {
    const f = frame(root, 'Too fast and too slow', 'PME depending on the time between two funds, inverted U (coefficients invented for illustration).');
    const b = slider(f.ctr, { label: 'Linear coefficient', min: 0.02, max: 0.3, step: 0.01, value: 0.15, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Quadratic coefficient', min: 0.005, max: 0.05, step: 0.0025, value: 0.025, format: x => n3(-x) }, upd);
    const x = slider(f.ctr, { label: 'Years until the next fund', min: 0.5, max: 10, step: 0.25, value: 1.5, format: n2 }, upd);
    function upd() {
      const Y = v => 1.05 + b.value * v - c.value * v * v, X = linspace(0.5, 10, 60), pk = b.value / (2 * c.value), ys = X.map(Y);
      draw(f.plot, { height: 200, x: { domain: [0.5, 10], label: 'Years between two funds', format: n0 }, y: { domain: [Math.min(...ys) - 0.05, Math.max(...ys) + 0.05], label: 'PME', format: n1 }, series: [{ type: 'line', data: X.map((v, i) => [v, ys[i]]), color: C1, width: 3 }, ...(pk < 10 ? [{ type: 'vline', value: pk, color: MUTED }] : []), { type: 'points', data: [[x.value, Y(x.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>PME after ${n2(x.value)} years: <b>${n2(Y(x.value))}</b></span><span>Best interval: <b>${n1(pk)}</b> years with ${n2(Y(pk))}</span>`;
      explain(f.calc, [
        ['Peak:', T`\frac{b}{2c} = \frac{${F(b.value, 2)}}{2\cdot ${F(c.value, 4)}} = ${F(pk, 1)}\ \text{years}`],
        ['Very fast: money is invested hastily, or a good mood is exploited before results are visible. Very slow: investors hesitate, or the team is falling apart. The interval does not cause performance; it is a symptom, like a temperature.', null],
      ]);
    }
    upd();
  }

  function vizSurv(root) {
    const f = frame(root, 'Experience or selection?', '1,000 managers without any learning effect. Only those whose last fund did well can raise another.');
    const h = slider(f.ctr, { label: 'PME required for the next fund', min: 0.6, max: 1.5, step: 0.05, value: 1.05, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Dispersion of true skill', min: 0, max: 0.4, step: 0.02, value: 0.16, format: n2 }, upd);
    function upd() {
      const R = rng(31); let M = Array.from({ length: 1000 }, () => 1.1 + s.value * normal(R)); const out = []; for (let k = 1; k <= 6; k++) { if (M.length < 5) break; const res = M.map(q => q + 0.35 * normal(R)); out.push([k, mean(res), M.length]); M = M.filter((_, i) => res[i] >= h.value); }
      draw(f.plot, { height: 190, x: { domain: [1, 6], label: 'Number of the fund (I, II, III …)', format: n0 }, y: { domain: [Math.min(...out.map(o => o[1])) - 0.06, Math.max(...out.map(o => o[1])) + 0.06], label: 'Average PME', format: n2 }, series: [{ type: 'line', data: out.map(o => [o[0], o[1]]), color: C1, width: 3 }, { type: 'points', data: out.map(o => [o[0], o[1]]), color: C1, r: 5 }] });
      f.out.innerHTML = `<span>Managers left: ${out.map(o => o[2]).join(' → ')}</span><span>Fund I: <b>${n2(out[0][1])}</b>, fund ${out.length}: <b>${n2(out[out.length - 1][1])}</b></span>`;
      explain(f.calc, [
        ['Nobody learns anything in this model, and yet later funds do better on average: the weak ones no longer exist. The study’s finding that experience is positive may arise in the same way. For an investor this is still useful, for the sixth fund is indeed better; but not because work makes one better.', null],
        ['With a dispersion of skill of zero the line becomes flat: then past results contain no information.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Scale, scope or speed?', 'Which dimension is growing?', [
    ['Fund V has 3 billion, fund IV had 1.4 billion.', 0, '', ''],
    ['A buyout firm founds a credit and an infrastructure business.', 1, '', ''],
    ['The next fund is raised only 14 months after the previous one.', 2, '', ''],
    ['The total volume of the global buyout strategy doubles.', 0, '', 'Size of the strategy.'],
    ['Three quarters of the money were invested in the first year.', 2, '', ''],
    ['The same partners now also manage a real estate fund.', 1, '', 'Pay attention to their time.'],
  ], ['Scale', 'Scope', 'Speed']);

  KT.chapter({
    id: 'caia2et/size', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'Size, Scope and Speed in Private Capital',
    lead: '“They have become too big.” Hardly any sentence is heard more often in investment committees. But is it true? Data from more than ten thousand funds give a surprising answer, and along the way a lesson in averages, medians, and how to be deceived by a zero.',
    tex: T`PME = \frac{\htmlClass{c-beta}{\sum D_t/I_t}}{\htmlClass{c-prem}{\sum C_t/I_t}}`,
    legend: [['c-beta', 'distributions'], ['c-prem', 'calls']],
    story: [
      ['sz-scale', '<rect x="14" y="40" width="16" height="16" fill="currentColor" opacity=".5"/><rect x="38" y="28" width="28" height="28" fill="currentColor" opacity=".75"/><rect x="74" y="12" width="44" height="44" fill="var(--hero-accent)"/>', 'Scale', 'Larger and larger funds'],
      ['sz-scope', '<circle cx="60" cy="32" r="9" fill="var(--hero-accent)"/><circle cx="24" cy="14" r="7" fill="currentColor"/><circle cx="96" cy="14" r="7" fill="currentColor"/><circle cx="24" cy="50" r="7" fill="currentColor"/><circle cx="96" cy="50" r="7" fill="currentColor"/><path d="M53 27 L30 17 M67 27 L90 17 M53 37 L30 47 M67 37 L90 47" stroke="currentColor" stroke-width="3"/>', 'Scope', 'More and more strategies'],
      ['sz-speed', '<path d="M12 54 C36 4 84 4 108 54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="17" r="7" fill="var(--hero-accent)"/>', 'Speed', 'Fund after fund'],
      ['sz-evid', '<circle cx="24" cy="40" r="4" fill="currentColor"/><circle cx="40" cy="26" r="4" fill="currentColor"/><circle cx="54" cy="42" r="4" fill="currentColor"/><circle cx="70" cy="24" r="4" fill="currentColor"/><circle cx="86" cy="38" r="4" fill="currentColor"/><circle cx="102" cy="28" r="4" fill="currentColor"/><path d="M12 34 H110" stroke="var(--hero-accent)" stroke-width="4"/>', 'Evidence', 'What the data say'],
    ],
    secs: [
      ['sz-theory', '0. Theory', 'Does money spoil performance?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Scale</b><p>Size of a fund, a manager or an entire strategy.</p></div>
<div><b>Scope</b><p>Number of different strategies under one roof.</p></div>
<div><b>Speed</b><p>Time between two funds, or how fast a fund invests.</p></div>
<div><b>PME</b><p>Public market equivalent: fund compared with stocks bought and sold on the same dates. Above 1: better than stocks.</p></div>
<div><b>Decreasing returns to scale</b><p>Every additional million earns less than the previous one.</p></div>
<div><b>Median</b><p>The middle fund: half are better, half are worse.</p></div>
<div><b>Regression</b><p>Method to estimate the influence of several variables at the same time.</p></div>
<div><b>Confounding</b><p>A third variable influences both cause and result and distorts the comparison.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 2004 Jonathan Berk and Richard Green explained why good fund managers show no persistent excess returns: investors recognise skill and bring money until the additional return has been used up. One year later Steven Kaplan and Antoinette Schoar found the opposite in private equity: performance persisted from fund to fund. Since then the question has been whether private markets follow different rules. The study treated here uses 10,276 funds with commitments of 8.7 trillion US dollars, vintages 1994 to 2018. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: an expected effect that cannot be seen</h3>
<p>Theory says that size must do harm: good deals are scarce. The data show <b>hardly any</b> such effect. Both may be true, for size is not distributed at random:</p>
<ul>
<li>Better managers receive larger funds. Skill and size offset each other in the data.</li>
<li>Large funds buy in a different market: larger companies, fewer competitors.</li>
<li>Good managers limit the size themselves, before it does harm.</li>
</ul>
<viz vizBg>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. PME corrects properly for risk.</b> If large funds are less risky than small ones, an equal PME actually means better performance.</p>
<p><b>2. Values of young funds are final.</b> For vintages after about 2015 much of the result is still an estimate by the manager.</p>
<p><b>3. The database is complete.</b> Small, failed funds are most likely to be missing. That would make small funds look better than they are.</p>
<p><b>4. The past was as large as the present.</b> Funds of 20 billion were hardly known before 2006; for these sizes there are few data.</p>
</div>`],
      ['sz-scale', '1. Scale', 'Larger and larger funds', T`
<table class="t"><thead><tr><th>Question</th><th>Finding</th></tr></thead><tbody>
<tr><td>Does performance fall when an entire strategy grows?</td><td>no downward trend in any strategy</td></tr>
<tr><td>Are large funds worse?</td><td>lower <b>average</b>, but not a lower <b>median</b></td></tr>
<tr><td>Does growth from one fund to the next do harm?</td><td>no connection found</td></tr>
</tbody></table>
<p>Average PME in the smallest and largest quarter: venture capital 1.87 and 1.50, buyout 1.38 and 1.28.</p>
<h3>Why do average and median differ?</h3>
<viz vizMean>
<viz vizMany>
<h3>Interest of the manager</h3>
<viz vizInc>
<viz vizCap>`],
      ['sz-scope', '2. Scope', 'More and more strategies', T`
<viz vizCase>
<p>Many large managers now offer buyout, credit, infrastructure, real estate and secondaries. The study found <b>no reliable negative effect</b> of a manager’s total assets on fund performance.</p>
<table class="t"><thead><tr><th>For breadth</th><th>Against breadth</th></tr></thead><tbody>
<tr><td>shared knowledge of industries and companies</td><td>attention of the best people is divided</td></tr>
<tr><td>better terms with banks and advisers</td><td>conflicts: the firm lends to and owns the same company</td></tr>
<tr><td>stable income keeps the team together</td><td>income from fees instead of performance</td></tr>
<tr><td>data from many transactions</td><td>founders become administrators</td></tr>
</tbody></table>
<p>Whether the manager’s shares are themselves listed is an additional question: shareholders usually value steady fees more highly than fluctuating shares of profit. This shifts interest towards size.</p>`],
      ['sz-speed', '3. Speed', 'Fund after fund', T`
<p>The time until the next fund shows an <b>inverted U</b>: very fast and very slow managers were weaker.</p>
<viz vizU>
<table class="t"><thead><tr><th>Signal</th><th>Possible harmless explanation</th><th>Possible alarming explanation</th></tr></thead><tbody>
<tr><td>next fund after one year</td><td>exceptionally many good opportunities</td><td>money is invested hastily; exploits good mood</td></tr>
<tr><td>next fund after six years</td><td>patience in an expensive market</td><td>investors stay away, partners have left</td></tr>
<tr><td>entire fund invested in one year</td><td>purchase after a crash</td><td>no diversification over time</td></tr>
</tbody></table>
<h3>Experience</h3>
<p>The number of earlier funds was associated <b>positively</b> with performance, above all in buyout and venture capital. This may be learning, but also selection:</p>
<viz vizSurv>`],
      ['sz-evid', '4. Evidence', 'How to read a “no”', T`
<h3>The yardstick</h3>
<viz vizPme>
<div class="fgrid"><div class="fcard"><span class="flabel">Kaplan–Schoar PME</span>$$\frac{\sum_t D_t/I_t}{\sum_t C_t/I_t}$$</div></div>
<h3>Hidden effects</h3>
<viz vizConf>
<h3>What can we conclude?</h3>
<ul>
<li>Size, scope and speed are <b>not main drivers</b> of performance. The economic cycle, that is the vintage, matters more.</li>
<li>Growth alone is no reason to reject a fund.</li>
<li>The finding holds for the average of the funds that <b>actually</b> grew. It says nothing about what would happen if any fund were doubled at will.</li>
<li>Whoever can select small funds has more to gain and more to lose there.</li>
</ul>
<p>How to examine a manager is described in <a href="#/caia2dd/manager">Selection of a Fund Manager</a>.</p>`],
      ['sz-prac', 'In practice', 'A fund has doubled: what now?', T`
<ol class="steps">
<li><b>Notice the reflex</b><span class="who">committee</span><p>“Too big” is a hypothesis, not a finding. Write down what you fear in concrete terms.</p></li>
<li><b>Team</b><span class="who">analyst</span><p>Companies per partner in this fund and in the previous one; new partners; departures.</p></li>
<li><b>Market</b><span class="who">analyst</span><p>Median company size so far and planned. Has the team ever made deals of this size?</p></li>
<li><b>Performance by deal size</b><span class="who">analyst</span><p>Were the larger deals of earlier funds as good as the smaller ones?</p></li>
<li><b>Interest</b><span class="who">negotiation</span><p>Own contribution of the partners in percent and in currency; does the fee rate fall with size?</p></li>
<li><b>Speed</b><span class="who">analyst</span><p>How much of the last fund has been invested, how much of it actually realised?</p></li>
<li><b>Calculation with the median</b><span class="who">portfolio team</span><p>Do not base expectations for small funds on the average, unless we hold very many of them.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>With reasons that refer to this manager, and not to size in general.</p></li>
</ol>`],
    ],
    viz: { vizBg, vizMean, vizMany, vizInc, vizCap, vizCase, vizU, vizSurv, vizPme, vizConf },
    qa: [
      ['The committee wants to reject a fund because it is twice as large as its predecessor. What do you reply?', 'The study found no connection between growth from fund to fund and performance, so size alone is no reason for rejection. It should be examined, however, whether the team has grown with it, whether the same kind of deals is targeted, whether the strategy has changed, and how much own money the partners invest. The rejection should be based on this manager, not on a general rule.', ['no connection on average', 'team and market', 'own contribution']],
      ['Why may both very fast and very slow fundraising be a bad sign?', 'Very fast may mean that money is invested hastily or that a favourable mood is exploited before results are visible. Very slow may mean dissatisfied investors or a weakened team. A medium pace corresponds to the actual rhythm of investing. In both cases speed is a symptom and not the cause.', ['haste', 'dissatisfaction', 'symptom']],
      ['How can large funds have a lower average but the same median as small ones?', 'Returns of small funds are more widely dispersed and skewed to the right. A few exceptional successes raise their average, while the typical small fund is no better than the typical large one. The higher average can therefore only be obtained by investors with access to the best small funds or with a very large number of them.', ['skewness', 'outliers', 'access or number']],
      ['Why does “no connection between size and performance” not mean that any fund can be doubled without harm?', 'Size is not random. Better managers receive more money, so that the positive effect of skill and the negative effect of size may offset each other. In addition managers limit their funds before harm occurs. The data show only funds whose growth was considered bearable; the effect of an arbitrary doubling remains unknown.', ['confounding', 'offsetting', 'self-limitation']],
      ['Which explanations exist for the positive relationship between experience and performance?', 'Learning: teams improve in selection and management, build networks and systems. Selection: managers with weak results cannot raise another fund, so only the better ones reach fund IV or V. Data alone can hardly separate the two. For an investor the prediction may be useful in either case, but it does not justify expecting that a weak manager will improve with time.', ['learning', 'survival', 'prediction vs cause']],
    ],
    probs: [
      ['Average and median (3 points)', 'PME of five small funds: 0.6, 0.9, 1.1, 1.4, 3.5; of five large ones: 0.9, 1.0, 1.1, 1.2, 1.3. Average and median? What does an investor get who may select only one small fund at random, in four out of five cases?', [
        ['Small', T`$$7.5/5 = 1.50;\quad \text{median } 1.1$$`],
        ['Large', T`$$5.5/5 = 1.10;\quad \text{median } 1.1$$`],
        ['Four out of five', T`$$\text{at most } 1.4,\ \text{on average } 1.0$$`]]],
      ['Number of funds (3 points)', 'One small fund in ten is exceptional. How many funds are needed to hold at least one with 80% probability? What is the probability with six funds?', [
        ['Number', T`$$\frac{\ln 0.2}{\ln 0.9} = 15.3\ \Rightarrow\ 16$$`],
        ['Six', T`$$1 - 0.9^6 = 47\%$$`]]],
      ['Income of the manager (3 points)', 'Small fund: 400 million, 2% for ten years, 20% of profit, multiple 1.8. Large: 2,500 million, 1.5%, multiple 1.5. Total income?', [
        ['Small', T`$$80 + 0.2\cdot 320 = 144\ \text{million}$$`],
        ['Large', T`$$375 + 0.2\cdot 1{,}250 = 625\ \text{million}$$`],
        ['Interpretation', 'More than four times as much with weaker performance; 60% of it is certain.']]],
      ['PME (4 points)', 'Calls 40, 40, 20 in years 0, 1, 2; distributions 50, 80, 60 in years 4, 6, 8. The index rises 8% a year. PME?', [
        ['Calls', T`$$40 + 37.0 + 17.1 = 94.2$$`],
        ['Distributions', T`$$36.8 + 50.4 + 32.4 = 119.6$$`],
        ['PME', T`$$119.6/94.2 = 1.27$$`]]],
      ['Inverted U (3 points)', 'PME = 1.05 + 0.15x − 0.025x² (illustrative), x: years until the next fund. Best interval and PME? PME after 1.5 years?', [
        ['Peak', T`$$x = 0.15/0.05 = 3;\quad PME = 1.275$$`],
        ['1.5 years', T`$$1.05 + 0.225 - 0.056 = 1.22$$`]]],
    ],
    vignette: '<p><b>Case.</b> The foundation <b>Wexcombe</b> examines two offers. <b>Harrier VI</b>: buyout fund of 4.2 billion after 2.0 billion for fund V, 16 months after its closing; 9 partners as before; planned equity per deal 150 million, previously 100. Own contribution of the partners 1.5%. <b>Little Owl II</b>: venture capital fund of 120 million, first fund with a PME of 2.4 (of which 80% from one company).</p><p>A consultant presents a chart: “Small venture capital funds: average PME 1.87, large ones 1.50. Conclusion: Little Owl.” A board member replies: “Funds that double always get worse.” Wexcombe can invest in at most four venture capital funds and has no special contacts.</p>',
    mcq: [
      ['Harrier VI needs about how many deals?', ['28', '42', '20', '9'], 0, '4,200 / 150.'],
      ['Companies per partner compared with fund V:', ['3.1 instead of 2.2', '2.2 instead of 3.1', 'unchanged', '4.7 instead of 2.0'], 0, '28/9 against 20/9.'],
      ['The board member’s statement is, according to the study:', ['not supported: no connection with growth was found', 'confirmed in all strategies', 'valid only for the median', 'valid for venture capital only'], 0, 'The study found no reliable connection between growth and later performance, once strategy and quality are taken into account. “Always” is wrong in any case.'],
      ['Most noteworthy about Harrier’s speed is:', ['16 months is very fast; ask how fund V was invested', 'it is too slow', 'speed was unimportant in the study', 'fast fundraising proves quality'], 0, 'The money of fund V has been spent quickly. One should know whether discipline suffered or the opportunities really were good.'],
      ['Harrier’s partners contribute in currency:', ['63 million', '42 million', '15 million', '630 million'], 0, '1.5% · 4,200.'],
      ['The consultant’s conclusion is weak because:', ['the higher average comes from a few exceptional funds', 'small funds have a lower average', 'PME cannot be used for venture capital', 'the median of small funds is higher'], 0, 'The mean is pulled up by a few exceptional results. The typical small fund, the median, is not better.'],
      ['With four randomly selected funds and a 10% share of exceptional ones, the chance of at least one is:', ['34%', '40%', '10%', '66%'], 0, '1 − 0.9⁴.'],
      ['The first fund’s PME of 2.4 is a weak proof of skill because:', ['80% come from a single company', 'it is below 1', 'PME ignores the market', 'the fund was small'], 0, 'Without this one company, the result would be modest. One success cannot be distinguished from luck.'],
      ['If the exceptional company had returned nothing, the PME would have been about:', ['0.5', '1.9', '2.4', '1.2'], 0, '20% of 2.4.'],
      ['For Wexcombe’s planning of small venture funds the more suitable figure is:', ['the median', 'the average', 'the best tenth', 'the largest PME'], 0, 'With only four funds and without special access, one will probably get an ordinary one, not one of the rare stars.'],
      ['“No connection between size and performance” may arise because:', ['better managers receive more money', 'size is assigned at random', 'PME is always 1', 'all funds are equally large'], 0, 'Money flows to those who are good. The disadvantage of size and the advantage of skill may cancel each other in the data.'],
      ['Which question to Harrier is the most important?', ['Can the team make larger deals as well, and with what record?', 'Why is the fund not even larger?', 'What colour is the new logo?', 'What is the average size of all funds?'], 0, 'Deals of 150 million have different competitors and require different work than those of 100. The past only helps if it matches.'],
    ],
    sum: {
      formulas: [['PME', T`$\dfrac{\sum D_t/I_t}{\sum C_t/I_t}$`, 'above 1: better than stocks'], ['at least one', T`$1 - (1-p)^n$`, ''], ['number needed', T`$\ln(1-k)/\ln(1-p)$`, 'round up'], ['average of a lognormal distribution', T`$m\,e^{s^2/2}$`, 'm: median'], ['peak of the inverted U', T`$b/(2c)$`, '']],
      mistakes: [['Large = bad.', 'Lower average, same median.'], ['Small funds are better.', 'Only the exceptional ones.'], ['No connection = no effect.', 'Skill and size offset each other.'], ['Experience improves everybody.', 'The weak ones have disappeared.']],
      terms: [['scale', 'size'], ['scope', 'breadth of strategies'], ['speed', 'time between funds'], ['vintage', 'first investment year'], ['confounding', 'distortion by a third variable'], ['survivorship', 'only the successful remain visible']],
      goals: [['Scale', '<a href="#sz-scale">Part 1</a>, T1, T3, P1–P3'], ['Scope', '<a href="#sz-scope">Part 2</a>'], ['Speed', '<a href="#sz-speed">Part 3</a>, T2, T5, P5'], ['Evidence', '<a href="#sz-evid">Part 4</a>, T4, P4']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2et/continuation">Continuation Funds</a>. Next: <a href="#/caia2et/nlp">From ELIZA to ChatGPT</a>.',
    },
    defs: { PME: ['Public market equivalent', ''], D: ['Distribution at time t', ''], C: ['Call at time t', ''], I: ['Value of the stock index at time t', ''], p: ['Share of exceptional funds', ''], n: ['Number of funds', ''], k: ['Desired probability', ''], m: ['Median', ''], s: ['Dispersion', 'standard deviation of the logarithm'], b: ['Linear coefficient', ''], c: ['Quadratic coefficient', '(without sign)'] },
    symbols: [['PME', 'PME'], ['D_t', 'D'], ['C_t', 'C'], ['I_t', 'I'], ['p', 'p'], ['n', 'n'], ['k', 'k'], ['m', 'm'], ['s', 's'], ['b', 'b'], ['c', 'c']],
    terms: [['fund of funds', 'Fund that invests in other funds.'], ['own contribution', 'Money the managers themselves invest in the fund.'], ['outliers', 'Values far away from the others.'], ['skewed to the right', 'A few very large values pull the average upwards.'], ['persistent', 'Continuing from one period to the next.'], ['trillion', 'A thousand billion.']],
  });
})();
