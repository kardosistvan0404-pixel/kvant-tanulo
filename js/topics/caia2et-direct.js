/* CAIA Level II · Emerging Topics · Direct Value Creation and Capture by Pension Funds (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));
  const net = (g, m, c) => { const a = g - m; return a - c * Math.max(0, a); };

  function vizChain(root) {
    const f = frame(root, 'Who keeps how much of the value?', 'A project creates 100 of value above its cost. It is passed on to the pension fund in several steps.');
    const a = slider(f.ctr, { label: 'Kept by the entrepreneur or developer', min: 0, max: 0.7, step: 0.05, value: 0.4, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Kept by early investors, of the rest', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Kept by the fund manager, of the rest', min: 0, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    function upd() {
      const x = 100 * a.value, r1 = 100 - x, y = r1 * b.value, r2 = r1 - y, z = r2 * c.value, w = r2 - z;
      f.plot.innerHTML = bars([{ label: 'Developer', off: 0, w: x, color: MUTED, text: n0(x) }, { label: 'Early investor', off: x, w: y, color: C4, text: n0(y) }, { label: 'Fund manager', off: x + y, w: z, color: C2, text: n0(z) }, { label: 'Pension fund', off: x + y + z, w, color: C1, text: n0(w) }]);
      f.out.innerHTML = `<span>At the end of the chain: <b>${n0(w)}</b></span><span>With co-investment, without the manager’s share: <b>${n0(r2)}</b></span><span>As developer itself: <b>100</b>, with all the risk</span>`;
      explain(f.calc, [
        ['Pension fund:', T`100\cdot(1 - ${F(a.value, 2)})(1 - ${F(b.value, 2)})(1 - ${F(c.value, 2)}) = ${F(w, 0)}`],
        ['Every step upwards brings a larger share, but also tasks that a buyer of fund shares never has: permits, construction, staff, angry neighbours. The question is not whether the value is there, but whether the pension fund can do the work of those it leaves out.', null],
      ]);
    }
    upd();
  }

  function vizSize(root) {
    const f = frame(root, 'From what size does an own team pay?', 'Yearly cost depending on the volume invested.');
    const k = slider(f.ctr, { label: 'Fixed cost of the own team (million a year)', min: 2, max: 60, step: 1, value: 18, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Total cost of external management', min: 0.004, max: 0.04, step: 0.001, value: 0.019, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Variable cost of the own team', min: 0, max: 0.01, step: 0.0005, value: 0.003, format: p2 }, upd);
    const x = slider(f.ctr, { label: 'Volume (million)', min: 100, max: 5000, step: 100, value: 1800, format: n0 }, upd);
    function upd() {
      const V = e.value > v.value ? k.value / (e.value - v.value) : Infinity, X = linspace(0, 5000, 40), E = x.value * e.value, I = k.value + x.value * v.value;
      draw(f.plot, { height: 200, x: { domain: [0, 5000], label: 'Volume (million)', format: n0 }, y: { domain: [0, Math.max(5000 * e.value, k.value + 5000 * v.value) * 1.05], label: 'Cost a year (million)', format: n0 }, legend: [{ label: 'external', color: C2 }, { label: 'own team', color: C1 }], series: [{ type: 'line', data: X.map(q => [q, q * e.value]), color: C2, width: 3 }, { type: 'line', data: X.map(q => [q, k.value + q * v.value]), color: C1, width: 3 }, ...(V < 5000 ? [{ type: 'vline', value: V, color: MUTED }] : [])] });
      f.out.innerHTML = `<span>Threshold: <b>${V < Infinity ? n0(V) : 'none'}</b> million</span><span>With ${n0(x.value)} million: external <b>${n1(E)}</b>, own team <b>${n1(I)}</b> million</span><span>${I < E ? 'Own team cheaper' : 'External cheaper'} by <b>${n1(Math.abs(E - I))}</b></span>`;
      explain(f.calc, [
        ...(V < Infinity ? [['Threshold:', T`V^* = \frac{${k.value}}{${F(e.value, 4)} - ${F(v.value, 4)}} = ${F(V, 0)}\ \text{million}`]] : []),
        ['External cost grows with assets, that of an own team is largely fixed. The calculation says nothing about quality: if the own team selects only one point a year worse, the saving is usually gone.', null],
      ]);
    }
    upd();
  }

  function vizBe(root) {
    const f = frame(root, 'How much worse may the own team be?', 'Net return externally (management fee and share of profit) and internally (cost only).');
    const g = slider(f.ctr, { label: 'Gross return of the external manager', min: 0, max: 0.25, step: 0.005, value: 0.13, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Management fee', min: 0, max: 0.025, step: 0.0025, value: 0.015, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Share of profit', min: 0, max: 0.3, step: 0.05, value: 0.2, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Internal cost', min: 0, max: 0.02, step: 0.0005, value: 0.006, format: p2 }, upd);
    function upd() {
      const N = x => net(x, m.value, c.value), be = N(g.value) + i.value, X = linspace(0, 0.25, 50);
      draw(f.plot, { height: 200, x: { domain: [0, 0.25], label: 'Gross return', format: p0 }, y: { domain: [-0.03, 0.25], label: 'Net return', format: p0 }, legend: [{ label: 'external', color: C2 }, { label: 'internal', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, N(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, x - i.value]), color: C1, width: 3 }, { type: 'points', data: [[g.value, N(g.value)]], color: C2, r: 7 }, { type: 'points', data: [[Math.max(0, be), N(g.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>External net: <b>${p1(N(g.value))}</b></span><span>The own team needs gross: <b>${p1(be)}</b></span><span>Permissible shortfall: <b>${n1(100 * (g.value - be))}</b> points</span>`;
      explain(f.calc, [
        ['External:', T`(${P(g.value, 1)} - ${P(m.value, 2)})\cdot(1 - ${F(c.value, 2)}) = ${P(N(g.value), 1)}`],
        ['Break-even:', T`${P(N(g.value), 1)} + ${P(i.value, 2)} = ${P(be, 1)}`],
        ['The higher the gross return, the greater the advantage, because the share of profit disappears. This margin is not a gift but a budget: it must also pay for mistakes, vacancies and projects given up.', null],
      ]);
    }
    upd();
  }

  function vizConc(root) {
    const f = frame(root, 'One platform goes wrong', 'Effect on the funded ratio of the entire pension fund.');
    const w = slider(f.ctr, { label: 'Share of the platform in assets', min: 0.01, max: 0.25, step: 0.01, value: 0.08, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Loss of value', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Funded ratio before', min: 0.8, max: 1.3, step: 0.01, value: 1.03, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Share kept (rest with partners)', min: 0.2, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const A = r.value * (1 - w.value * l.value * q.value), X = linspace(0, 1, 30), y = v => r.value * (1 - w.value * v * q.value);
      draw(f.plot, { height: 180, x: { domain: [0, 1], label: 'Loss of value of the platform', format: p0 }, y: { domain: [Math.min(0.98, y(1)) - 0.02, Math.max(1.02, r.value) + 0.02], label: 'Funded ratio', format: p0 }, series: [{ type: 'hline', value: 1, color: C2 }, { type: 'line', data: X.map(v => [v, y(v)]), color: C1, width: 3 }, { type: 'points', data: [[l.value, A]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Funded ratio: <b>${p1(A)}</b></span><span>Loss of total assets: <b>${p1(w.value * l.value * q.value)}</b></span><span>${A < 1 ? 'Now <b>underfunded</b>' : 'Still fully funded'}</span>`;
      explain(f.calc, [
        ['Loss:', T`${P(w.value, 0)}\cdot ${P(l.value, 0)}\cdot ${P(q.value, 0)} = ${P(w.value * l.value * q.value, 1)}`],
        ['Funded ratio:', T`${P(r.value, 0)}\cdot(1 - ${F(w.value * l.value * q.value, 3)}) = ${P(A, 1)}`],
        ['A fund share of the same amount would contain fifteen companies, the platform is a single one. Partners reduce concentration and bring know-how, but want a say.', null],
      ]);
    }
    upd();
  }

  function vizDev(root) {
    const f = frame(root, 'Build instead of buy', 'The pension fund develops an infrastructure project itself instead of buying it when completed.');
    const y = slider(f.ctr, { label: 'Yearly income on cost', min: 0.03, max: 0.14, step: 0.0025, value: 0.08, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Income demanded by buyers of completed projects', min: 0.03, max: 0.12, step: 0.0025, value: 0.055, format: p2 }, upd);
    const o = slider(f.ctr, { label: 'Cost overrun', min: 0, max: 1, step: 0.05, value: 0.15, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of completion', min: 0.3, max: 1, step: 0.05, value: 0.85, format: p0 }, upd);
    function upd() {
      const cost = 100 * (1 + o.value), inc = 100 * y.value, val = inc / c.value, g = val - cost, ev = p.value * g - (1 - p.value) * 25;
      f.plot.innerHTML = bars([{ label: 'Cost', off: 0, w: 100 * cost / Math.max(val, cost), color: C2, text: n0(cost) }, { label: 'Value when completed', off: 0, w: 100 * val / Math.max(val, cost), color: C1, text: n0(val) }]);
      f.out.innerHTML = `<span>Gain if completed: <b>${s0(g)}</b></span><span>Expected value (25 lost if abandoned): <b>${s0(ev)}</b></span><span>Income on actual cost: <b>${p1(inc / cost)}</b></span>`;
      explain(f.calc, [
        ['Value:', T`\frac{${F(inc, 2)}}{${P(c.value, 2)}} = ${F(val, 0)}`],
        ['Expected:', T`${P(p.value, 0)}\cdot ${pr(g, 0)} - ${P(1 - p.value, 0)}\cdot 25 = ${F(ev, 0)}`],
        ['The difference between income on cost and income demanded on the market is the developer’s profit. It is not a gift but the wage for permits, construction and time. Large projects exceed their budget as a rule rather than as an exception; a calculation without overrun is a wish.', null],
      ]);
    }
    upd();
  }

  function vizCo(root) {
    const f = frame(root, 'Co-investment: cheaper, but the same choice?', 'Compare the fund’s average deal with what is offered to co-investors.');
    const s = slider(f.ctr, { label: 'Share of co-investments in the programme', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Gross return of the fund’s deals', min: 0.05, max: 0.25, step: 0.005, value: 0.15, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Offered deals are worse by (points)', min: -0.02, max: 0.08, step: 0.0025, value: 0.01, format: h2 }, upd);
    function upd() {
      const A = net(g.value, 0.02, 0.2), B = g.value - a.value - 0.005, R = (1 - s.value) * A + s.value * B, X = linspace(0, 1, 20), lo = Math.min(A, B), hi = Math.max(A, B);
      draw(f.plot, { height: 180, x: { domain: [0, 1], label: 'Share of co-investments', format: p0 }, y: { domain: [lo - 0.01, hi + 0.01], label: 'Net return of the programme', format: p1 }, series: [{ type: 'line', data: X.map(x => [x, (1 - x) * A + x * B]), color: C1, width: 3 }, { type: 'points', data: [[s.value, R]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Fund net: <b>${p1(A)}</b></span><span>Co-investment net: <b>${p1(B)}</b></span><span>Programme: <b>${p1(R)}</b></span><span>Break-even of the selection effect: <b>${n1(100 * (g.value - 0.005 - A))}</b> points</span>`;
      explain(f.calc, [
        ['Fund, 2 and 20:', T`(${P(g.value, 1)} - 2\%)\cdot 0.8 = ${P(A, 1)}`],
        ['Co-investment, own cost 0.5%:', T`${P(g.value, 1)} - ${br(a.value, 2)} - 0.5\% = ${P(B, 1)}`],
        ['Managers offer co-investments mainly for very large deals, often late in the cycle. Deals might therefore be worse on average. The fee advantage leaves a margin; it is used up if one says yes too often because of time pressure.', null],
      ]);
    }
    upd();
  }

  function vizPlat(root) {
    const f = frame(root, 'Platform with other people’s money', 'The pension fund owns a lender that also manages capital of third parties.');
    const E = slider(f.ctr, { label: 'Own equity (billion)', min: 1, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Return on own loans, after financing', min: 0.04, max: 0.18, step: 0.005, value: 0.1, format: p1 }, upd);
    const X = slider(f.ctr, { label: 'Capital of third parties (billion)', min: 0, max: 60, step: 2, value: 24, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Fee surplus on third-party capital', min: 0, max: 0.015, step: 0.0005, value: 0.005, format: p2 }, upd);
    function upd() {
      const a = E.value * r.value * 1000, b = X.value * m.value * 1000, R = (a + b) / E.value / 1000;
      f.plot.innerHTML = bars([{ label: 'Own loans', off: 0, w: 100 * a / (a + b || 1), color: C1, text: n0(a) + ' million' }, { label: 'Fees from third parties', off: 100 * a / (a + b || 1), w: 100 * b / (a + b || 1), color: C4, text: n0(b) + ' million' }]);
      f.out.innerHTML = `<span>Return on own equity: <b>${p1(R)}</b> instead of ${p1(r.value)}</span><span>Contribution of third parties: <b>${n1(100 * (R - r.value))}</b> points</span>`;
      explain(f.calc, [
        ['Return:', T`\frac{${F(a, 0)} + ${F(b, 0)}}{${F(E.value * 1000, 0)}} = ${P(R, 1)}`],
        ['Here the pension fund changes sides: it no longer pays fees but receives them. At the same time a new conflict arises: who gets the best loans, the pensioners or the paying customers?', null],
      ]);
    }
    upd();
  }

  function vizLearn(root) {
    const f = frame(root, 'The first years cost money', 'Cumulative advantage of an own team over external management (million).');
    const v = slider(f.ctr, { label: 'Final volume (million)', min: 500, max: 8000, step: 250, value: 3000, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Years until the volume is reached', min: 1, max: 12, step: 1, value: 6, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Shortfall in quality in the first year (points)', min: 0, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      let u = 0; const D = [[0, 0]]; for (let y = 1; y <= 15; y++) { const V = v.value * Math.min(1, y / t.value); u += V * (0.019 - 0.003) - 18 - V * l.value * 0.7 ** (y - 1); D.push([y, u]); } const z = D.map(p => p[1]), be = D.find(p => p[0] > 0 && p[1] > 0);
      draw(f.plot, { height: 190, x: { domain: [0, 15], label: 'Year', format: n0 }, y: { domain: [Math.min(0, ...z) * 1.1 - 1, Math.max(0, ...z) * 1.1 + 1], label: 'Million', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: D, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Lowest point: <b>${n0(Math.min(...z))}</b> million</span><span>${be ? `Total positive from year <b>${be[0]}</b>` : '<b>Not worthwhile within 15 years</b>'}</span><span>After 15 years: <b>${s0(z[15])}</b></span>`;
      explain(f.calc, [
        ['Each year: saving 1.6% of volume, minus 18 million of fixed cost, minus learning cost, which fall by 30% a year.', null],
        ['The board that approves such a project will probably no longer be in office when it pays. Hence clear agreements about interim aims are needed; otherwise the team is dissolved in the third year, and only the cost remains.', null],
      ]);
    }
    upd();
  }

  const vizChan = root => caseLab(root, 'Which channel creates the value?', 'Four ways to create value by direct ownership.', [
    ['By buying three port terminals the fund can negotiate jointly with shipping companies.', 0, 'Part 1', ''],
    ['The fund takes over its property manager and saves the fee.', 1, 'Part 1', ''],
    ['A city participates because the railway reduces traffic and creates jobs.', 2, 'Part 1', ''],
    ['Knowledge from the fund’s own shopping centres helps judge listed retail companies.', 3, 'Part 1', ''],
    ['A development company of its own replaces the general contractor.', 1, 'Part 1', ''],
    ['Former cane fields: local residents obtain water, jobs and food production.', 2, 'Part 1', ''],
  ], ['Scale in a strategic market', 'Vertical integration', 'Alignment of stakeholders', 'Internal synergy']);

  const vizFit = root => caseLab(root, 'Do it yourself, share, or delegate?', 'Fund with 60 billion and an infrastructure team of 25.', [
    ['Toll road in the home country, 2 billion, concession of 50 years', 0, 'Part 3', 'Large, long, stable: strength of the fund.'],
    ['Seed financing of 60 young firms with 2 million each', 2, 'Part 3', 'Many small, fast decisions; needs a network.'],
    ['A fund partner offers a share of 300 million in a data centre', 1, 'Part 3', 'Co-investment.'],
    ['Distressed debt in a country without own staff', 2, 'Part 3', ''],
    ['Portfolio of leased offices in the capital, own team present', 0, 'Part 3', ''],
    ['A wind farm jointly with an experienced operator', 1, 'Part 3', ''],
  ], ['Own platform or direct', 'Co-investment, partnership', 'External manager']);

  KT.chapter({
    id: 'caia2et/direct', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'Direct Value Creation and Capture by Pension Funds',
    lead: 'The usual pension fund buys shares in funds that buy shares in companies. Some, above all in Canada, asked themselves what happens to the money in between, and started to run railways, farms and lenders themselves. This chapter shows when that pays, what it requires, and why it is not suitable for everyone.',
    tex: T`V^* = \frac{\htmlClass{c-beta}{\text{fixed cost}}}{\htmlClass{c-prem}{\text{fee saved}}}`,
    legend: [['c-beta', 'own team'], ['c-prem', 'external minus variable cost']],
    story: [
      ['dv-co', '<circle cx="18" cy="32" r="10" fill="currentColor" opacity=".4"/><circle cx="48" cy="32" r="10" fill="currentColor" opacity=".6"/><circle cx="78" cy="32" r="10" fill="currentColor" opacity=".8"/><circle cx="106" cy="32" r="10" fill="var(--hero-accent)"/><path d="M28 32 H38 M58 32 H68 M88 32 H96" stroke="currentColor" stroke-width="4"/>', 'Direct and co-investment', 'Up the value chain'],
      ['dv-cost', '<path d="M12 56 L108 10" stroke="currentColor" stroke-width="5"/><path d="M12 36 L108 26" stroke="var(--hero-accent)" stroke-width="5"/>', 'Costs', 'Make or buy'],
      ['dv-cap', '<circle cx="60" cy="16" r="9" fill="var(--hero-accent)"/><circle cx="28" cy="46" r="9" fill="currentColor"/><circle cx="60" cy="46" r="9" fill="currentColor"/><circle cx="92" cy="46" r="9" fill="currentColor"/><path d="M60 25 V37 M54 23 L34 39 M66 23 L86 39" stroke="currentColor" stroke-width="4"/>', 'Capabilities', 'Governance, people, size'],
      ['dv-ev', '<path d="M12 54 H108" stroke="currentColor" stroke-width="4"/><rect x="24" y="32" width="18" height="20" fill="currentColor" opacity=".5"/><rect x="52" y="24" width="18" height="28" fill="currentColor" opacity=".75"/><rect x="80" y="12" width="18" height="40" fill="var(--hero-accent)"/>', 'Evidence', 'Five cases and a study'],
    ],
    secs: [
      ['dv-theory', '0. Theory', 'Why does anyone buy through an intermediary?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Value chain</b><p>Sequence of steps from the idea to the final investor.</p></div>
<div><b>Value creation and value capture</b><p>First: making something worth more. Second: keeping the surplus.</p></div>
<div><b>Direct investment</b><p>The pension fund itself owns the asset or company.</p></div>
<div><b>Co-investment</b><p>Participation beside a fund manager in a single deal, at lower cost.</p></div>
<div><b>Platform</b><p>Operating company owned by the fund that itself buys and manages assets.</p></div>
<div><b>Vertical integration</b><p>Taking over an upstream or downstream step.</p></div>
<div><b>Agency cost</b><p>Loss caused by different interests of principal and agent.</p></div>
<div><b>Canadian model</b><p>Independent governance, large own teams, a high share of private assets, competitive pay.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1937 Ronald Coase asked why there are companies at all, if markets are so efficient. His answer: using a market costs something as well, namely searching, negotiating and supervising. If this is more expensive than organising it oneself, one does it oneself. Oliver Williamson developed this further; both received the Nobel Prize. Peter Drucker predicted in 1976 that pension funds would become the main owners of the economy. The Ontario Teachers’ Pension Plan, founded in its present form in 1990, was the first to put it into practice on a large scale. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: value arises at the beginning of the chain</h3>
<viz vizChain>
<p>Most of the surplus is created by whoever has the idea, obtains permits and builds. Whoever only buys the finished, stable asset competes with everyone else who wants stable income. The pension fund stands at the end of the chain, although it brings the patience and capital that make the beginning possible.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The own team is good enough.</b> If selection is weaker, the fee saved is lost. The break-even must therefore always be calculated.</p>
<p><b>2. Governance is independent of politics.</b> Without it investments are made where there are votes to be won. This is the condition most often forgotten when copying the model.</p>
<p><b>3. The fund is large enough.</b> Fixed cost and concentration can only be borne above a certain size.</p>
<p><b>4. The fund can also stop.</b> One’s own project is harder to end than an external mandate, since one’s own colleagues work on it.</p>
</div>`],
      ['dv-co', '1. Direct and co-investment', 'Up the value chain', T`
<deal ways>
<table class="t"><thead><tr><th>Form</th><th>Fee</th><th>Control</th><th>Own effort</th></tr></thead><tbody>
<tr><td>Fund</td><td>high (such as 2 and 20)</td><td>hardly any</td><td>selection and supervision</td></tr>
<tr><td>Co-investment</td><td>low or none</td><td>little</td><td>quick decision on individual deals</td></tr>
<tr><td>Partnership with an operator</td><td>negotiated</td><td>shared</td><td>board seat, knowledge of the sector</td></tr>
<tr><td>Direct investment</td><td>own cost only</td><td>full</td><td>entire investment team</td></tr>
<tr><td>Platform</td><td>own cost; may even earn fees</td><td>full</td><td>operating company with its own board</td></tr>
</tbody></table>
<h3>Four channels of value creation</h3>
<ol><li><b>Scale</b> in a strategic market.</li><li><b>Vertical integration</b>, in order to save fees and margins.</li><li><b>Alignment of stakeholders</b>: state, residents, employees.</li><li><b>Internal synergy</b>: knowledge, talent and contacts across asset classes.</li></ol>
<viz vizChan>
<viz vizDev>
<viz vizPlat>`],
      ['dv-cost', '2. Costs', 'Make or buy', T`
<viz vizBe>
<viz vizSize>
<div class="fgrid"><div class="fcard"><span class="flabel">Threshold size</span>$$V^* = \frac{K}{c_{ext} - c_{int}}$$</div><div class="fcard"><span class="flabel">Break-even of the own team</span>$$g^* = (g - m)(1 - p) + c$$</div></div>
<viz vizCo>
<viz vizLearn>
<p>The internal costs include more than salaries: systems, lawyers, abandoned projects, reputation, and the attention of the board. In total cost comparisons they are easily forgotten; see <a href="#/caia2et/longterm">Performance of Long-Term Investors</a>.</p>`],
      ['dv-cap', '3. Capabilities', 'What must a fund be able to do?', T`
<table class="t"><thead><tr><th>Natural advantage</th><th>Where it counts</th></tr></thead><tbody>
<tr><td>patient capital, liabilities over decades</td><td>infrastructure, land, forests</td></tr>
<tr><td>liabilities linked to inflation</td><td>regulated tariffs, rents</td></tr>
<tr><td>size and good credit rating</td><td>large single transactions</td></tr>
<tr><td>public trust</td><td>projects needing the consent of residents and states</td></tr>
</tbody></table>
<table class="t"><thead><tr><th>Natural disadvantage</th><th>Consequence</th></tr></thead><tbody>
<tr><td>pay below that of private firms</td><td>best people leave after training</td></tr>
<tr><td>slow decisions</td><td>unsuitable for venture capital</td></tr>
<tr><td>public scrutiny</td><td>each failure is on the front page</td></tr>
<tr><td>political influence</td><td>wrong projects, projects that cannot be stopped</td></tr>
</tbody></table>
<viz vizFit>
<h3>Risks and remedies</h3>
<viz vizConc>
<table class="t"><thead><tr><th>Risk</th><th>Remedy</th></tr></thead><tbody>
<tr><td>Concentration, reputation</td><td>co-owners, separate legal entity, limit per project</td></tr>
<tr><td>Operation, construction</td><td>experienced operator, fixed-price contracts</td></tr>
<tr><td>Political interference</td><td>long-term agreements, benefit for the community</td></tr>
<tr><td>Weak supervision</td><td>platform with an independent board, distance from daily business</td></tr>
<tr><td>Valuation</td><td>external appraisers, as nobody supplies a price</td></tr>
</tbody></table>`],
      ['dv-ev', '4. Evidence', 'Five cases and a study', T`
<table class="t"><thead><tr><th>Fund</th><th>Investment</th><th>What it shows</th></tr></thead><tbody>
<tr><td><b>Ontario Teachers’</b></td><td>Cadillac Fairview, property company, taken over entirely around 2000 for about 6 billion Canadian dollars, then roughly 10% of assets</td><td>income linked to inflation with an own operator; high concentration deliberately accepted</td></tr>
<tr><td><b>PSP Investments</b></td><td>Mahi Pono, about 41,000 acres of former sugar cane land on Maui, 2018</td><td>land use only succeeds with local acceptance</td></tr>
<tr><td><b>CDPQ</b></td><td>REM, automated light railway in Montréal, developed by its own subsidiary; about half of the original cost financed by the fund</td><td>pension fund as developer; aim of 8% to 9%, with considerable construction risk</td></tr>
<tr><td><b>CPP Investments</b></td><td>Antares, lender to medium-sized firms, bought in 2015 for 12 billion US dollars</td><td>platform that also manages third-party money</td></tr>
<tr><td><b>UPP</b></td><td>co-investments and few partnerships</td><td>way for a smaller fund</td></tr>
</tbody></table>
<h3>Do companies benefit?</h3>
<p>A study of Danish firms from 2003 to 2019 found that ownership by pension funds was associated with productivity higher by about <b>3% to 3.5%</b>, more strongly in unlisted and small firms. Four explanations are proposed: more capital, long-term commitment, active ownership, and a signal to other investors.</p>
<p>How should this be read? <b>Associated</b> does not automatically mean caused: pension funds may prefer to buy firms that are already good. A comparison of the same firms before and after entry reduces this problem without eliminating it. And the examples in the table are known because they were large and mostly successful; failures are less often written about.</p>`],
      ['dv-prac', 'In practice', 'A medium-sized fund goes direct, step by step', T`
<ol class="steps">
<li><b>Governance first</b><span class="who">board</span><p>Independent members with experience; clear limits of authority; pay rules. Without this, stop here.</p></li>
<li><b>Choose one area</b><span class="who">chief investment officer</span><p>Where does the fund have an advantage: region, sector, relationship? One area, not five.</p></li>
<li><b>Calculate</b><span class="who">finance</span><p>Threshold size, break-even, cost of the first five years, worst case for the funded ratio.</p></li>
<li><b>Learn beside partners</b><span class="who">team of 3 to 5, years 1 to 3</span><p>Co-investments with a right to information; own analysis of each deal, also of those declined.</p></li>
<li><b>Build a team</b><span class="who">human resources</span><p>Experienced heads from outside, young people from inside; share in long-term success.</p></li>
<li><b>First lead role</b><span class="who">years 4 to 6</span><p>Jointly with an operator; not more than 2% of assets per project.</p></li>
<li><b>Platform</b><span class="who">from about year 7</span><p>Separate company with an independent board, when several similar assets exist.</p></li>
<li><b>Review</b><span class="who">external, every three years</span><p>Net result compared with what a fund would have achieved. Be ready to close the team.</p></li>
</ol>`],
    ],
    deals: {
      ways: { w: 740, h: 270, aria: 'Three ways to a project', nodes: { P: { x: 95, y: 135, label: 'Pension fund', kind: 'me', w: 130 }, G: { x: 370, y: 65, label: 'Fund manager', sub: 'fees', kind: 'bank', w: 140 }, S: { x: 370, y: 205, label: 'Own platform', sub: 'own board', kind: 'me', w: 140 }, A: { x: 640, y: 135, label: 'Project', sub: 'railway, farm, lender', kind: 'mkt', w: 160 } }, edges: [{ from: 'P', to: 'G', label: 'fund share', color: 'c2' }, { from: 'G', to: 'A', label: 'invests', color: 'c2' }, { from: 'P', to: 'A', label: 'co-investment', color: 'c4' }, { from: 'P', to: 'S', label: 'equity', color: 'c1' }, { from: 'S', to: 'A', label: 'owns, operates', color: 'c1' }], caption: 'Above: convenient and expensive. Middle: cheaper, but the manager chooses. Below: full control and full responsibility.' },
    },
    viz: { vizChain, vizChan, vizDev, vizPlat, vizBe, vizSize, vizCo, vizLearn, vizFit, vizConc },
    qa: [
      ['Should a fund with 5 billion follow the example of the large Canadian funds?', 'Probably not with a complete platform. It lacks the size to bear fixed cost, and a single transaction would take up too large a share. More realistic are co-investments, a few deep partnerships and medium-sized deals that large funds overlook. This reduces fees, keeps concentration bearable and builds knowledge for later.', ['fixed cost', 'concentration', 'co-investment']],
      ['Why does direct infrastructure suit a pension fund better than direct venture capital?', 'Infrastructure offers large amounts, a long horizon and income linked to inflation, which match the liabilities; size is an advantage. Venture capital requires many small, fast decisions, a network among founders and great tolerance for total losses. A large, slow and publicly observed organisation is at a disadvantage there.', ['match with liabilities', 'size', 'speed and network']],
      ['Name four channels through which direct ownership creates value, each with an example.', 'Scale in a strategic market, such as several terminals with joint bargaining power. Vertical integration, such as an own property operator instead of an external one. Alignment of stakeholders, such as a railway supported by city and residents. Internal synergy, such as using knowledge from own shopping centres when selecting shares.', ['scale', 'integration', 'stakeholders', 'synergy']],
      ['Which conditions of the Canadian model are most often overlooked?', 'Independence of the board from politics, pay close to the market, and sufficient size. Observers see the investments and the saved fees but not the governance that made them possible. If the model is copied without these conditions, politically desired projects, a weak team and excessive concentration are to be expected.', ['independence', 'pay', 'size']],
      ['How reliable is the evidence that pension funds make firms more productive?', 'The Danish study finds an association of around 3% to 3.5%. It could partly reflect selection, if pension funds choose good firms. Comparisons within the same firm over time and with similar firms reduce this problem. Case studies suffer in addition from selection of successful examples. The result is plausible, but not a guarantee for an individual fund.', ['association', 'selection', 'successful cases']],
    ],
    probs: [
      ['Break-even (3 points)', 'External manager: 13% gross, 1.5% and 20%. Internal cost 0.6%. External net return? Which gross return does the own team need? Permissible shortfall?', [
        ['External', T`$$(13 - 1.5)\cdot 0.8 = 9.2\%$$`],
        ['Own team', T`$$9.2 + 0.6 = 9.8\%$$`],
        ['Shortfall', T`$$13 - 9.8 = 3.2\ \text{points}$$`]]],
      ['Threshold (3 points)', 'Own team: 18 million fixed, 0.3% variable. External total cost 1.9%. Threshold? Saving with a volume of 3 billion?', [
        ['Threshold', T`$$\frac{18}{0.016} = 1{,}125\ \text{million}$$`],
        ['Saving', T`$$57 - (18 + 9) = 30\ \text{million a year}$$`]]],
      ['Concentration (3 points)', 'A platform amounts to 8% of assets and loses half its value. The funded ratio was 103%. New ratio? What if partners held 40%?', [
        ['Alone', T`$$103\%\cdot(1 - 0.04) = 98.9\%$$`],
        ['With partners', T`$$103\%\cdot(1 - 0.024) = 100.5\%$$`]]],
      ['Development (4 points)', 'Planned cost 100, yearly income 8. Buyers of completed projects demand 5.5%. Cost overrun 15%, probability of completion 85%, loss of 25 if abandoned. Value, gain, expected value?', [
        ['Value', T`$$8/0.055 = 145$$`],
        ['Gain', T`$$145 - 115 = 30$$`],
        ['Expected', T`$$0.85\cdot 30.5 - 0.15\cdot 25 = 22$$`],
        ['Interpretation', 'With an overrun of 45% nothing would be left even if completed.']]],
      ['Platform (3 points)', 'Own equity 4 billion at 10%; 24 billion of third-party capital with a fee surplus of 0.5%. Return on own equity?', [
        ['Own', T`$$400\ \text{million}$$`],
        ['Fees', T`$$120\ \text{million}$$`],
        ['Return', T`$$520/4{,}000 = 13\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> The <b>Lakeshore Teachers’ Plan</b> manages 9 billion, funded ratio 101%. Its infrastructure share of 900 million is invested through external funds: gross return 11%, fee 1.5% and 20% of profit. Director Philippa Ostrowski proposes an own team: 12 million of fixed cost a year, 0.25% variable cost.</p><p>First project: participation in a desalination plant of 700 million, of which Lakeshore alone would hold the entire equity of 450 million. The regional government, which appoints four of nine board members, strongly supports the project. An experienced operator would be willing to take over 50% of the equity. A maximum salary of 180,000 applies to all employees; comparable specialists earn more than twice that.</p>',
    mcq: [
      ['Net return of the external funds:', ['7.6%', '9.5%', '8.8%', '7.3%'], 0, '(11 − 1.5) · 0.8.'],
      ['Total external cost in relation to volume:', ['3.4%', '1.5%', '1.9%', '20%'], 0, '11 − 7.6.'],
      ['Threshold size of the own team:', ['about 380 million', 'about 800 million', 'about 3,500 million', 'about 120 million'], 0, '12 / (0.034 − 0.0025).'],
      ['The calculation of the threshold neglects above all:', ['whether the team achieves the same gross return', 'the management fee', 'variable cost', 'the volume'], 0, 'The threshold compares costs only. If the own team earns even one point less, the saving is gone.'],
      ['The desalination plant alone would make up what share of assets?', ['5.0%', '7.8%', '0.5%', '10.0%'], 0, '450 / 9,000.'],
      ['If its equity loses 60%, the funded ratio falls to about:', ['98.0%', '95.9%', '100.4%', '41.0%'], 0, '101% · (1 − 0.05 · 0.6).'],
      ['With the operator’s participation the ratio would be:', ['99.5%', '98.0%', '101.0%', '96.5%'], 0, '101% · (1 − 0.015).'],
      ['The largest governance problem is:', ['the government’s influence on the board', 'the number of nine members', 'the operator’s experience', 'the funded ratio above 100%'], 0, 'Four of nine members are appointed by somebody who wants this project. The decision might then follow politics instead of the interests of the members.'],
      ['The maximum salary probably leads to:', ['difficulties in attracting and keeping specialists', 'a higher gross return', 'a lower threshold without disadvantages', 'greater independence'], 0, 'Whoever can earn twice as much elsewhere does not come or leaves after training. Low salaries are often the most expensive saving.'],
      ['The operator’s participation brings mainly:', ['expertise and less concentration', 'higher fees', 'loss of all control', 'exemption from permits'], 0, 'The operator knows how to run such a plant, and its own money shows confidence. The fund bears only half of the single risk.'],
      ['As a first step a fund like Lakeshore should rather:', ['make co-investments and learn beside partners', 'build the plant alone', 'found five platforms', 'invest directly in start-ups'], 0, 'One learns the business with small amounts and an experienced partner. A single plant as a first project would put 5% of the plan at risk.'],
      ['Which fact argues in favour of infrastructure as the direct area?', ['long-term income linked to inflation matches the pensions', 'infrastructure has no risks', 'prices are set daily', 'it requires no specialists'], 0, 'Pensions last decades and often rise with prices, just as regulated income does.'],
    ],
    sum: {
      formulas: [['threshold size', T`$V^* = \dfrac{K}{c_{ext} - c_{int}}$`, ''], ['break-even gross return', T`$(g - m)(1 - p) + c$`, ''], ['funded ratio after a loss', T`$FR\,(1 - w\,\ell)$`, ''], ['value when completed', 'income / required yield', 'minus actual cost']],
      mistakes: [['Fees saved = return gained.', 'Only with equal selection.'], ['What works in Canada works everywhere.', 'Governance first.'], ['Co-investments are free.', 'Selection and time pressure.'], ['One platform = one fund.', 'A single asset.']],
      terms: [['value capture', 'keeping the surplus created'], ['platform', 'operating company owned by the investor'], ['vertical integration', 'taking over a neighbouring step in the chain'], ['make or buy', 'do it yourself or have it done'], ['stakeholder', 'anyone affected by a project'], ['yield on cost', 'income divided by construction cost']],
      goals: [['Direct and co-investment', '<a href="#dv-co">Part 1</a>, T3, P4–P5'], ['Costs', '<a href="#dv-cost">Part 2</a>, P1–P2'], ['Capabilities', '<a href="#dv-cap">Part 3</a>, T1–T2, T4, P3'], ['Evidence', '<a href="#dv-ev">Part 4</a>, T5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2et/cashcalls">Cash for Calls</a>. Next: <a href="#/caia2et/valuepe">Value Creation in Private Equity</a>.',
    },
    defs: { V: ['Threshold volume', ''], K: ['Fixed cost of the own team', ''], ce: ['Total external cost', 'share of volume'], ci: ['Variable internal cost', 'share of volume'], gs: ['Required gross return', 'of the own team'], g: ['Gross return of the external manager', ''], m: ['Management fee', ''], p: ['Share of profit', ''], c: ['Internal cost', ''], FR: ['Funded ratio', ''], w: ['Share in assets', ''], l: ['Loss of value', ''] },
    symbols: [['V^*', 'V'], ['K', 'K'], ['c_{ext}', 'ce'], ['c_{int}', 'ci'], ['g^*', 'gs'], ['g', 'g'], ['m', 'm'], ['p', 'p'], ['c', 'c'], ['FR', 'FR'], ['w', 'w'], [T`\ell`, 'l']],
    terms: [['funded ratio', 'Assets divided by the present value of liabilities.'], ['concession', 'Right granted by the state to operate a facility for a certain time.'], ['stakeholders', 'All those affected by a project.'], ['cost overrun', 'Cost beyond the budget.'], ['productivity', 'Output per unit of input.'], ['fixed-price contracts', 'Contracts in which the builder bears additional cost.']],
  });
})();
