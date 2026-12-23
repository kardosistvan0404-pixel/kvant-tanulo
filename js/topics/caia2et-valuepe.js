/* CAIA Level II · Emerging Topics · Value Creation in Private Equity (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function wf(rows) { let u = 0; const S = rows.map(([l, v, c]) => { const a = u; u += v; return { l, a: Math.min(a, u), v, c }; }), lo = Math.min(0, ...S.map(s => s.a)), hi = Math.max(1, ...S.map(s => s.a + Math.abs(s.v))), k = 100 / (hi - lo); return bars([...S.map(s => ({ label: s.l, off: (s.a - lo) * k, w: Math.abs(s.v) * k, color: s.v < 0 ? C2 : s.c, text: s0(s.v) })), { label: 'Gain in equity', off: (Math.min(0, u) - lo) * k, w: Math.abs(u) * k, color: C3, text: s0(u) }]); }

  function vizBridge(root) {
    const f = frame(root, 'The value bridge', 'Purchase: EBITDA 40, multiple 8, net debt 180 (million).');
    const e = slider(f.ctr, { label: 'EBITDA at exit', min: 15, max: 100, step: 1, value: 62, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Multiple at exit', min: 4, max: 14, step: 0.25, value: 9, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Net debt at exit', min: 0, max: 300, step: 5, value: 110, format: n0 }, upd);
    function upd() {
      const E0 = 40 * 8 - 180, E1 = Math.max(0, e.value * m.value - d.value), a = (e.value - 40) * 8, b = (m.value - 8) * 40, x = (e.value - 40) * (m.value - 8), c = 180 - d.value, G = a + b + x + c;
      f.plot.innerHTML = wf([['EBITDA growth', a, C1], ['Higher multiple', b, C4], ['Both together', x, MUTED], ['Debt repaid', c, C5 || C4]]);
      f.out.innerHTML = `<span>Equity: ${n0(E0)} → <b>${n0(E1)}</b></span><span>Multiple of money: <b>${n2(E1 / E0)}</b></span>${G > 0 ? `<span>Share of EBITDA growth: <b>${p0(a / G)}</b></span>` : ''}`;
      explain(f.calc, [
        ['EBITDA growth:', T`(${e.value} - 40)\cdot 8 = ${F(a, 0)}`],
        ['Multiple:', T`(${F(m.value, 2)} - 8)\cdot 40 = ${F(b, 0)}`],
        ['Cross term:', T`(${e.value} - 40)(${F(m.value, 2)} - 8) = ${F(x, 0)}`],
        ['Debt:', T`180 - ${d.value} = ${F(c, 0)}`],
        ['The bridge is bookkeeping: it divides the gain completely but does not say who caused it. An industry boom appears in the first bar as well.', null],
      ]);
    }
    upd();
  }

  function vizCross(root) {
    const f = frame(root, 'Same data, three press releases', 'The cross term belongs to neither cause alone. Three common ways to allocate it. Purchase at 40 × 8.');
    const e = slider(f.ctr, { label: 'EBITDA at exit', min: 41, max: 100, step: 1, value: 70, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Multiple at exit', min: 8.25, max: 14, step: 0.25, value: 10, format: n2 }, upd);
    function upd() {
      const a = (e.value - 40) * 8, b = (m.value - 8) * 40, x = (e.value - 40) * (m.value - 8), G = a + b + x, r = (l, q) => [l, n0(a + q * x), n0(b + (1 - q) * x), p0((a + q * x) / G)];
      f.plot.innerHTML = table(['Allocation of the cross term', 'EBITDA growth', 'Multiple', 'Share “operational”'], [r('Entirely to growth', 1), r('Half each', 0.5), r('In proportion to size', a / (a + b)), r('Entirely to the multiple', 0)], [0]);
      f.out.innerHTML = `<span>Cross term: <b>${n0(x)}</b> of ${n0(G)}</span><span>Range of “operational value creation”: <b>${p0(a / G)}</b> to <b>${p0((a + x) / G)}</b></span>`;
      explain(f.calc, [
        ['Total increase of enterprise value:', T`${e.value}\cdot ${F(m.value, 2)} - 40\cdot 8 = ${F(G, 0)}`],
        ['Every allocation is correct arithmetically. Therefore before comparing two managers always ask which method was used, and do your own calculation from the raw figures.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'How much of the return is debt?', 'Return on equity compared with that of the unlevered company.');
    const u = slider(f.ctr, { label: 'Return of the whole company a year', min: -0.05, max: 0.25, step: 0.005, value: 0.12, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Debt, share of the purchase price', min: 0, max: 0.8, step: 0.05, value: 0.55, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Interest', min: 0.02, max: 0.14, step: 0.005, value: 0.075, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Holding period (years)', min: 2, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const R = x => { const V = (1 + x) ** n.value, D = l.value * (1 + i.value) ** n.value, E = Math.max(0, V - D) / (1 - l.value); return E > 0 ? E ** (1 / n.value) - 1 : -1; }, X = linspace(-0.05, 0.25, 90), r = R(u.value), y = X.map(x => Math.max(-0.6, R(x)));
      draw(f.plot, { height: 210, x: { domain: [-0.05, 0.25], label: 'Return of the company', format: p0 }, y: { domain: [Math.min(...y) - 0.02, Math.max(...y) + 0.02], label: 'Return on equity', format: p0 }, legend: [{ label: 'with debt', color: C1 }, { label: 'without', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, x]), color: MUTED, dash: true }, { type: 'line', data: X.map((x, k) => [x, y[k]]), color: C1, width: 3 }, { type: 'points', data: [[u.value, Math.max(-0.6, r)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Return on equity: <b>${r <= -0.999 ? 'total loss' : p1(r)}</b></span><span>Due to debt: <b>${r <= -0.999 ? 'n/a' : h1(r - u.value)}</b></span><span>Debt helps only above <b>${p1(i.value)}</b></span>`;
      explain(f.calc, [
        ['Company:', T`100\cdot(1 + ${pr(u.value, 3)})^{${n.value}} = ${F(100 * (1 + u.value) ** n.value, 1)}`],
        ['Debt with interest:', T`${F(100 * l.value, 0)}\cdot ${F(1 + i.value, 3)}^{${n.value}} = ${F(100 * l.value * (1 + i.value) ** n.value, 1)}`],
        ['Rule of thumb for one year:', T`r_E = r_U + (r_U - i)\frac{D}{E} = ${P(u.value + (u.value - i.value) * l.value / (1 - l.value), 1)}`],
        ['Leverage creates no value, it distributes it differently: more return, more risk. An investor could borrow personally. Interest is assumed to accumulate here.', null],
      ]);
    }
    upd();
  }

  function vizMargin(root) {
    const f = frame(root, 'Growth or margin?', 'EBITDA = revenue × margin. At purchase: revenue 250, margin 16%.');
    const g = slider(f.ctr, { label: 'Organic growth of revenue a year', min: -0.05, max: 0.2, step: 0.005, value: 0.05, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Revenue acquired', min: 0, max: 200, step: 5, value: 40, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Margin at exit', min: 0.08, max: 0.3, step: 0.005, value: 0.19, format: p1 }, upd);
    function upd() {
      const org = 250 * (1 + g.value) ** 5, S = org + a.value, E = S * m.value, x1 = (org - 250) * 0.16, x2 = a.value * 0.16, x3 = (m.value - 0.16) * 250, x4 = (S - 250) * (m.value - 0.16);
      f.plot.innerHTML = wf([['Organic growth', x1, C1], ['Acquisitions', x2, C4], ['Margin', x3, C5 || C1], ['Growth × margin', x4, MUTED]]).replace('Gain in equity', 'Increase of EBITDA');
      f.out.innerHTML = `<span>Revenue after 5 years: <b>${n0(S)}</b></span><span>EBITDA: 40 → <b>${n1(E)}</b></span><span>Without acquisitions and at the old margin: ${n1(org * 0.16)}</span>`;
      explain(f.calc, [
        ['Organic:', T`(250\cdot ${F(1 + g.value, 3)}^5 - 250)\cdot 16\% = ${F(x1, 1)}`],
        ['Acquired:', T`${a.value}\cdot 16\% = ${F(x2, 1)}`],
        ['Margin:', T`(${P(m.value, 1)} - 16\%)\cdot 250 = ${F(x3, 1)}`],
        ['Acquired EBITDA has cost money: its purchase price must be compared with it, otherwise shopping looks like growth. A margin raised by cutting research or maintenance looks excellent until the exit, and is a burden for the next owner.', null],
      ]);
    }
    upd();
  }

  function vizCtrl(root) {
    const f = frame(root, 'Good purchase or good management?', 'Growth of EBITDA over the holding period, compared with similar companies that were not bought.');
    const a = slider(f.ctr, { label: 'Growth of the companies bought', min: -0.2, max: 1.5, step: 0.05, value: 0.55, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Growth of the comparison group', min: -0.2, max: 1.2, step: 0.05, value: 0.3, format: h0 }, upd);
    const c = slider(f.ctr, { label: 'Already growing faster before the purchase (over the same length)', min: -0.1, max: 0.4, step: 0.05, value: 0.1, format: h0 }, upd);
    function upd() {
      const eff = a.value - b.value - c.value, x = [0, 1], hi = 100 * (1 + Math.max(a.value, b.value + c.value, 0)), lo = 100 * (1 + Math.min(a.value, b.value, b.value + c.value, 0));
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'From purchase to exit', format: p0 }, y: { domain: [lo - 5, hi + 8], label: 'EBITDA (purchase = 100)', format: n0 }, legend: [{ label: 'bought', color: C1 }, { label: 'expected without the owner', color: C4 }, { label: 'comparison group', color: MUTED }], series: [{ type: 'line', data: [[0, 100], [1, 100 * (1 + b.value)]], color: MUTED, width: 2.4 }, { type: 'line', data: [[0, 100], [1, 100 * (1 + b.value + c.value)]], color: C4, dash: true, width: 2.4 }, { type: 'line', data: [[0, 100], [1, 100 * (1 + a.value)]], color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Industry: <b>${h0(b.value)}</b></span><span>Selection: <b>${h0(c.value)}</b></span><span>Management: <b>${h0(eff)}</b></span>${a.value > 0 ? `<span>= ${p0(eff / a.value)} of the growth</span>` : ''}`;
      explain(f.calc, [
        ['Effect of the owner:', T`${P(a.value, 0)} - ${br(b.value, 0)} - ${br(c.value, 0)} = ${P(eff, 0)}`],
        ['Selection is a skill as well, and it earns money for investors. But it is a different one: whoever merely buys good companies has no use for thirty operating specialists. And if competition for good companies grows, this source dries up.', null],
      ]);
    }
    upd();
  }

  function vizPlan(root) {
    const f = frame(root, 'How long should the to-do list be?', 'Initiatives sorted by value; the more run simultaneously, the fewer are completed.');
    const n = slider(f.ctr, { label: 'Initiatives in the plan', min: 1, max: 20, step: 1, value: 12, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Capacity: initiatives that can be handled well', min: 1, max: 12, step: 0.5, value: 4.5, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Cost per initiative started', min: 0, max: 5, step: 0.25, value: 1, format: n2 }, upd);
    function upd() {
      const val = i => 12 * 0.85 ** (i - 1), q = N => 0.9 / (1 + (N / (1.6 * k.value)) ** 3), G = N => { let s = 0; for (let i = 1; i <= N; i++) s += val(i); return s * q(N) - c.value * N; }, X = Array.from({ length: 20 }, (_, i) => i + 1), Y = X.map(G), b = X[Y.indexOf(Math.max(...Y))];
      draw(f.plot, { height: 200, x: { domain: [1, 20], label: 'Initiatives in the plan', format: n0 }, y: { domain: [Math.min(0, ...Y) * 1.1, Math.max(...Y, 1) * 1.1], label: 'Value created (million)', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'vline', value: b, color: C4 }, { type: 'points', data: [[n.value, G(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Completed: <b>${p0(q(n.value))}</b> of ${n.value}</span><span>Value: <b>${n1(G(n.value))}</b> million</span><span>Best length: <b>${b}</b> with ${n1(G(b))} million</span>`;
      explain(f.calc, [
        ['Completed on average:', T`${n.value}\cdot ${P(q(n.value), 0)} = ${F(n.value * q(n.value), 1)}`],
        ['The attention of management is the scarce resource. A long list impresses the investment committee but fragments the work. In the study on which this chapter is based, plans contained about 4.5 initiatives on average, and returns were associated with those carried out, not with those planned. The curve itself is a model for illustration.', null],
      ]);
    }
    upd();
  }

  function vizCash(root) {
    const f = frame(root, 'Cash hidden in the warehouse', 'Company with revenue of 360 million, cost of goods 240 million.');
    const a = slider(f.ctr, { label: 'Customers pay after (days)', min: 15, max: 90, step: 1, value: 45, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Goods lie in stock (days)', min: 10, max: 120, step: 1, value: 60, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Suppliers are paid after (days)', min: 10, max: 90, step: 1, value: 40, format: n0 }, upd);
    function upd() {
      const W = (x, y, z) => 360 * x / 360 + 240 * y / 360 - 240 * z / 360, w0 = W(62, 80, 30), w1 = W(a.value, b.value, c.value), fr = w0 - w1;
      f.plot.innerHTML = table(['Million', 'At purchase', 'Now'], [['Receivables', n1(62), n1(a.value)], ['Inventory', n1(240 * 80 / 360), n1(240 * b.value / 360)], ['Payables', n1(-240 * 30 / 360), n1(-240 * c.value / 360)], ['Working capital', n1(w0), n1(w1)]], [3]);
      f.out.innerHTML = `<span>Cash ${fr >= 0 ? 'released' : 'tied up'}: <b>${n1(Math.abs(fr))}</b> million</span><span>Cash conversion cycle: 112 → <b>${n0(a.value + b.value - c.value)}</b> days</span>`;
      explain(f.calc, [
        ['Now:', T`\frac{360\cdot ${a.value} + 240\cdot ${b.value} - 240\cdot ${c.value}}{360} = ${F(w1, 1)}`],
        ['The money released repays debt at once, without a single additional sale. It can be done only once, however, and a supplier squeezed too hard raises prices.', null],
      ]);
    }
    upd();
  }

  function vizAlpha(root) {
    const f = frame(root, 'What remains as alpha?', 'Compare the buyout with listed companies of the same industry, brought to the same debt level.');
    const r = slider(f.ctr, { label: 'Gross return of the buyout a year', min: 0, max: 0.4, step: 0.005, value: 0.22, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Return of listed peers a year', min: -0.05, max: 0.25, step: 0.005, value: 0.1, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Debt to equity of the buyout', min: 0, max: 3, step: 0.1, value: 1.2, format: n1 }, upd);
    const f2 = slider(f.ctr, { label: 'Fees and share of profit', min: 0, max: 0.1, step: 0.005, value: 0.055, format: p1 }, upd);
    function upd() {
      const un = (s.value + 0.4 * 0.05) / 1.4, le = un + (un - 0.07) * d.value, al = r.value - le, m = 1.05 * Math.max(r.value, s.value, le, 0.01), w = x => Math.max(0, 100 * x / m);
      f.plot.innerHTML = bars([{ label: 'Buyout, gross', off: 0, w: w(r.value), color: C1, text: p1(r.value) }, { label: 'Listed peers', off: 0, w: w(s.value), color: MUTED, text: p1(s.value) }, { label: 'Peers with the same debt', off: 0, w: w(le), color: C4, text: p1(le) }]);
      f.out.innerHTML = `<span>Alpha, gross: <b>${h1(al)}</b></span><span>Alpha for investors after fees: <b>${h1(al - f2.value)}</b></span>`;
      explain(f.calc, [
        ['Peers without debt (debt to equity 0.4 at 5%):', T`\frac{${P(s.value, 1)} + 0.4\cdot 5\%}{1.4} = ${P(un, 1)}`],
        ['With the buyout’s debt at 7%:', T`${P(un, 1)} + (${P(un, 1)} - 7\%)\cdot ${F(d.value, 1)} = ${P(le, 1)}`],
        ['Alpha:', T`${P(r.value, 1)} - ${br(le, 1)} = ${P(al, 1)}`],
        ['Three layers are to be removed before talking about skill: the industry, the debt, and the fees. If unlevered peers earned less than the interest rate, debt even lowers the comparison.', null],
      ]);
    }
    upd();
  }

  const vizStrat = root => caseLab(root, 'Five groups of measures', 'To which strategy does the initiative belong?', [
    ['Purchase of a competitor in the neighbouring country', 1, 'Part 3', 'Revenue growth.'],
    ['A new chief financial officer and two independent directors', 2, 'Part 3', ''],
    ['Automatic warehouse and new IT system', 0, 'Part 3', ''],
    ['Conversion of expensive short-term loans into a long-term bond', 3, 'Part 3', ''],
    ['Reminding customers earlier, reducing stocks', 4, 'Part 3', ''],
    ['Higher prices for the best-selling products', 1, 'Part 3', ''],
    ['Share package for the fifteen most important managers', 3, 'Part 3', 'Incentives belong to the financial group in the study.'],
  ], ['Operations', 'Revenue', 'Governance', 'Financial', 'Cash management']);

  KT.chapter({
    id: 'caia2et/valuepe', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'Value Creation in Private Equity',
    lead: 'Every private equity firm claims to improve companies. The brochure says “operational value creation”, the return says 22%. But how much of it was debt, how much a favourable market, how much a good purchase, and how much work? This chapter takes the return apart and shows what the data say about it.',
    tex: T`\Delta E = \htmlClass{c-beta}{\Delta EBITDA\cdot m_0} + \htmlClass{c-prem}{\Delta m\cdot EBITDA_0} + \dots`,
    legend: [['c-beta', 'growth'], ['c-prem', 'multiple']],
    story: [
      ['vc-dec', '<rect x="12" y="38" width="20" height="18" fill="currentColor"/><rect x="38" y="24" width="20" height="16" fill="currentColor" opacity=".7"/><rect x="64" y="14" width="20" height="12" fill="currentColor" opacity=".45"/><rect x="90" y="8" width="20" height="48" fill="var(--hero-accent)"/>', 'Decomposition', 'The value bridge'],
      ['vc-lev', '<path d="M60 40 L48 56 H72 Z" fill="currentColor"/><path d="M12 48 L108 18" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="34" r="8" fill="var(--hero-accent)"/>', 'Leverage', 'Return from debt'],
      ['vc-gro', '<path d="M12 52 L36 44 L60 34 L84 20 L108 8" fill="none" stroke="currentColor" stroke-width="5"/><path d="M96 8 H108 V20" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Growth and margin', 'What owners actually do'],
      ['vc-alp', '<path d="M14 50 L106 36" stroke="currentColor" stroke-width="4" stroke-dasharray="8 5"/><path d="M14 50 L106 12" stroke="var(--hero-accent)" stroke-width="5"/>', 'Alpha', 'Selection or management?'],
    ],
    secs: [
      ['vc-theory', '0. Theory', 'What does an owner do that others do not?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>EBITDA</b><p>Earnings before interest, taxes, depreciation and amortisation.</p></div>
<div><b>Enterprise value (EV)</b><p>Value of the whole company, for equity and debt together.</p></div>
<div><b>Multiple</b><p>Enterprise value divided by EBITDA.</p></div>
<div><b>Multiple of money (MOIC)</b><p>Amount returned divided by amount invested.</p></div>
<div><b>Value creation plan</b><p>List of measures drawn up at the time of purchase.</p></div>
<div><b>Value bridge</b><p>Division of the gain in equity into its components.</p></div>
<div><b>Operating partner</b><p>Experienced manager who helps the portfolio companies on behalf of the owner.</p></div>
<div><b>Control group</b><p>Similar companies that were not bought.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1989 Michael Jensen predicted the “eclipse of the public corporation”: in listed firms with widely spread ownership managers squander free cash flow, whereas concentrated owners, debt and large management stakes discipline them. The buyouts of the 1980s mainly relied on debt and cost cutting. When everybody could borrow, that advantage disappeared, and firms began to employ former industry managers. Steven Kaplan and Per Strömberg later distinguished three kinds of engineering: <b>financial, governance and operational</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a plan can be copied, execution cannot</h3>
<p>Every consultant can write a list of sensible measures. If lists alone created value, competition would immediately drive it into the purchase price. What remains is what others <b>cannot do as well</b>: putting them into practice, with experienced people, in the right order. Exactly this appears in the data.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The plans were documented honestly.</b> An investment proposal wants to convince; the progress report is written by the manager. Both tend to be favourable.</p>
<p><b>2. The multiple reflects the market.</b> Partly it may also be the manager’s merit: more predictable earnings and better reporting deserve a higher price.</p>
<p><b>3. The comparison group is really comparable.</b> Companies that are bought differ in ways not to be found in any database.</p>
<p><b>4. Exits are representative.</b> Good companies are sold sooner. An analysis that looks only at completed deals is too optimistic.</p>
</div>`],
      ['vc-dec', '1. Decomposition', 'The value bridge', T`
<p>Equity is EBITDA times multiple minus net debt. Its change can therefore be divided:</p>
<div class="fcard"><span class="flabel">Value bridge</span>$$\small \Delta E = \Delta EBITDA\cdot m_0 + \Delta m\cdot EBITDA_0 + \Delta EBITDA\cdot\Delta m - \Delta ND$$</div>
<viz vizBridge>
<h3>The cross term</h3>
<viz vizCross>
<p>Three warnings when reading such bridges:</p>
<ol>
<li><b>Bookkeeping is not causality.</b> A rising tide lifts all boats.</li>
<li><b>Debt repayment is not a separate source.</b> The money comes from the company’s cash flow.</li>
<li><b>Averages deceive.</b> A few very successful deals dominate; ask for the median and the losses.</li>
</ol>`],
      ['vc-lev', '2. Leverage', 'Return without improvement', T`
<viz vizLev>
<div class="fgrid"><div class="fcard"><span class="flabel">Return on equity, one year</span>$$r_E = r_U + (r_U - i)\,\frac DE$$</div></div>
<p>A study by Brown and Yi of 2,937 completed buyouts in developed markets found an average multiple of money of 2.66 and attributed about <b>47%</b> of the value created to leverage. About <b>53%</b> was attributable to the managers. Over the years the share of leverage has fallen and that of revenue growth has risen.</p>
<p>Whoever pays 20% of the profit for leverage pays dearly for something cheap. Therefore a good report shows the return <b>with and without debt</b>. The mechanics of a buyout are in <a href="#/caia1pe/buyout">Private Equity: Buyouts</a>.</p>`],
      ['vc-gro', '3. Growth and margin', 'What owners actually do', T`
<viz vizMargin>
<h3>Data from emerging markets</h3>
<p>The study on which this chapter is based examined 1,580 transactions by 171 funds in emerging markets between 1992 and 2017, using confidential investment proposals and quarterly reports. It distinguishes 23 measures in five strategies:</p>
<table class="t"><thead><tr><th>Strategy</th><th>Share of deals</th><th>Examples</th></tr></thead><tbody>
<tr><td><b>Operations</b></td><td>84%</td><td>equipment, IT, cost, distribution</td></tr>
<tr><td><b>Revenue</b></td><td>74%</td><td>acquisitions, new markets, prices</td></tr>
<tr><td><b>Governance</b></td><td>48%</td><td>new management, board</td></tr>
<tr><td><b>Financial</b></td><td>35%</td><td>capital structure, incentives</td></tr>
<tr><td><b>Cash management</b></td><td>14%</td><td>receivables, inventories</td></tr>
</tbody></table>
<viz vizStrat>
<h3>Results</h3>
<ul>
<li><b>Execution counts, not the plan.</b> No single strategy is associated with higher returns; carrying out the plan is, above all in growth, buyout and secondary deals.</li>
<li>On average a plan contains about 4.5 measures; the benefit of very detailed plans declines.</li>
<li>The scarce resource is experienced <b>operating partners</b>. Execution is better if the portfolio consists of similar companies.</li>
<li>Returns move together with growth of revenue, EBITDA, employment and capital intensity; most changes persist after the exit.</li>
<li>A later version of the study is more cautious: part of the return comes from <b>selection</b> of companies that were good from the outset, and financial engineering did not increase returns.</li>
</ul>
<viz vizPlan>
<viz vizCash>`],
      ['vc-alp', '4. Alpha', 'Selection or management?', T`
<viz vizCtrl>
<viz vizAlpha>
<h3>Why do studies differ?</h3>
<table class="t"><thead><tr><th></th><th>Emerging markets study</th><th>Brown and Yi</th></tr></thead><tbody>
<tr><td>Market</td><td>emerging, many minority stakes</td><td>developed, control</td></tr>
<tr><td>Leverage</td><td>low, hardly available</td><td>high, almost half of the value</td></tr>
<tr><td>Method</td><td>plans and execution measured</td><td>gain divided arithmetically</td></tr>
<tr><td>Main statement</td><td>execution and selection</td><td>leverage plus growing revenue contribution</td></tr>
</tbody></table>
<p>The two do not contradict each other: they answer different questions about different companies.</p>
<h3>Questions for a manager</h3>
<ol>
<li>How was the cross term allocated? What was the organic growth without acquisitions?</li>
<li>How much did comparable companies grow?</li>
<li>May I see the original plan and the actual state for <b>all</b> deals, also those not yet sold?</li>
<li>Who on your team carried out the measures, and is that person still with you?</li>
<li>How did the companies develop after your exit?</li>
</ol>`],
      ['vc-prac', 'In practice', 'The first 100 days of a new owner', T`
<ol class="steps">
<li><b>Before the purchase</b><span class="who">deal team and operating partner</span><p>Three to five measures with an estimated value, cost and person responsible. The operating partner has a vote, not only advice.</p></li>
<li><b>Day 1 to 30</b><span class="who">new board</span><p>Secure cash, talk to key employees and customers. Weekly liquidity plan.</p></li>
<li><b>Day 30 to 60</b><span class="who">management</span><p>Check the assumptions of the purchase. Which measure no longer makes sense? Delete it.</p></li>
<li><b>Day 60 to 100</b><span class="who">board and management</span><p>Final plan, incentives, one page of key figures.</p></li>
<li><b>Execution</b><span class="who">responsible persons</span><p>One major measure at a time per area; monthly review: done, late, dropped.</p></li>
<li><b>Yearly review</b><span class="who">owner</span><p>Value bridge with a comparison group: what was us, what was the market?</p></li>
<li><b>Preparing the exit</b><span class="who">12 to 18 months before</span><p>Show buyers what remains to be done. Whoever has cut everything to the bone gets a lower multiple.</p></li>
<li><b>Lessons</b><span class="who">entire firm</span><p>Plan against reality for each deal, archived and accessible for the next team.</p></li>
</ol>`],
    ],
    viz: { vizBridge, vizCross, vizLev, vizMargin, vizStrat, vizPlan, vizCash, vizCtrl, vizAlpha },
    qa: [
      ['A manager claims that 60% of the return is operational value creation. What do you ask?', 'How was the cross term allocated? How much of the growth came from acquisitions instead of organic growth, and what did they cost? How much did comparable companies grow over the same period? What did the plan at the time of purchase say, and what was carried out? Did the improvements last after the exit, and are all deals included, not only those sold?', ['cross term', 'organic vs acquired', 'control group', 'plan vs execution']],
      ['Why can a plan that is too detailed harm returns?', 'Management attention is scarce. Many parallel measures fragment resources, delay execution and make it impossible to see what worked. A few measures in order of priority, each with a person responsible, are more often completed, and according to the study it is completion that is associated with returns.', ['scarce attention', 'priorities', 'completion']],
      ['Explain why a value bridge does not prove causality.', 'It divides the increase in equity completely into growth, multiple and debt, but shows only what changed, not why. An industry upswing raises EBITDA and multiples without the owner’s contribution. A causal statement requires a comparison with what would have happened otherwise, for example with similar companies not bought and with their earlier trend.', ['arithmetical division', 'industry', 'counterfactual']],
      ['What is the difference between selection and management, and why does it matter to investors?', 'Selection means recognising good companies and buying them at a fair price; management means making them better. Both earn money, but they rest on different skills and are of different durability. If selection dominates, competition for deals and loss of the sourcing person are the main risks; if management dominates, it is the capacity of the operating team.', ['two skills', 'durability', 'different risks']],
      ['Why do results from emerging and developed markets differ?', 'In emerging markets debt financing is less available and many investments are minority stakes, so growth and execution dominate. In developed markets buyouts with control and high debt are common, and leverage explains almost half of the value created. The methods also differ: one study observes plans and measures, the other divides gains arithmetically.', ['availability of debt', 'control', 'method']],
    ],
    probs: [
      ['Value bridge (5 points)', 'EBITDA rises from 40 to 62, the multiple from 8 to 9, net debt falls from 180 to 110. Equity at purchase and exit, multiple of money, all components with shares?', [
        ['Equity', T`$$320 - 180 = 140;\quad 558 - 110 = 448;\quad \text{MOIC} = 3.2$$`],
        ['EBITDA growth', T`$$22\cdot 8 = 176\ (57\%)$$`],
        ['Multiple', T`$$1\cdot 40 = 40\ (13\%)$$`],
        ['Cross term', T`$$22\cdot 1 = 22\ (7\%)$$`],
        ['Debt', T`$$70\ (23\%);\ \text{total } 308$$`]]],
      ['Selection (4 points)', 'EBITDA of the companies bought grew 55%, that of the comparison group 30%. Before the purchase they had already grown faster by 10 points over the same length of time. Effect of management? Which part of the 176 from the previous problem is attributable to it, if its growth of 55% is divided in the same way?', [
        ['Management', T`$$55 - 30 - 10 = 15\ \text{points}$$`],
        ['Share', T`$$15/55 = 27\%$$`],
        ['Amount', T`$$176\cdot 0.27 = 48\ \text{million}$$`]]],
      ['Leverage (4 points)', 'A company returns 12% a year for five years, 55% debt at 7.5% (interest accumulates). Return on equity? Part due to leverage?', [
        ['Company', T`$$100\cdot 1.12^5 = 176.2$$`],
        ['Debt', T`$$55\cdot 1.075^5 = 79.0$$`],
        ['Equity', T`$$97.3/45 = 2.16\ \Rightarrow\ 2.16^{1/5} - 1 = 16.7\%$$`],
        ['Leverage', T`$$16.7 - 12 = 4.7\ \text{points}$$`]]],
      ['Working capital (3 points)', 'Revenue 360, cost of goods 240 million (360 days). Customers pay after 62, then 45 days; stock 80, then 60 days; suppliers 30, then 40 days. Cash released?', [
        ['Before', T`$$62 + 53.3 - 20 = 95.3$$`],
        ['After', T`$$45 + 40 - 26.7 = 58.3$$`],
        ['Released', T`$$37\ \text{million}$$`]]],
      ['Alpha (4 points)', 'Buyout 22% gross. Listed peers 10% with debt to equity of 0.4 at 5%. The buyout has debt to equity of 1.2 at 7%. Gross alpha? After 5.5 points of fees?', [
        ['Peers unlevered', T`$$(10 + 0.4\cdot 5)/1.4 = 8.57\%$$`],
        ['With the same debt', T`$$8.57 + 1.57\cdot 1.2 = 10.5\%$$`],
        ['Gross alpha', T`$$22 - 10.5 = 11.5\ \text{points}$$`],
        ['Net', T`$$11.5 - 5.5 = 6.0\ \text{points}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Investor Leopold Anscombe examines the presentation of <b>Fernhill Partners</b>. Example deal: logistics company, bought with EBITDA of 30 at a multiple of 7 and net debt of 120; sold after five years with EBITDA of 54, a multiple of 9 and net debt of 100 (million). Fernhill: “75% of value was created operationally.”</p><p>In the appendix: 9 of the 24 million of EBITDA growth came from two acquisitions, which were financed with 60 million of new debt. Listed logistics companies increased their EBITDA by 35% over the same period, and their multiples rose from 8 to 10. The original plan contained 14 measures, of which 5 were completed. Fernhill shows 6 completed deals; 11 are still in the portfolio.</p>',
    mcq: [
      ['Equity at purchase and at exit:', ['90 and 386 million', '210 and 486 million', '90 and 486 million', '120 and 386 million'], 0, '30 · 7 − 120; 54 · 9 − 100.'],
      ['Multiple of money:', ['4.3', '3.2', '1.8', '2.3'], 0, '386 / 90.'],
      ['Contribution of EBITDA growth without the cross term:', ['168 million', '216 million', '48 million', '60 million'], 0, '24 · 7.'],
      ['Contribution of the multiple without the cross term:', ['60 million', '108 million', '48 million', '20 million'], 0, '2 · 30.'],
      ['Fernhill obtains about 75% operational share by:', ['assigning the entire cross term to growth', 'assigning it to the multiple', 'leaving out growth', 'including the acquisitions as debt'], 0, '(168 + 48) / 296 = 73%.'],
      ['Without the cross term the share of growth would be:', ['57%', '73%', '75%', '40%'], 0, '168 / 296.'],
      ['Organic growth of EBITDA:', ['50%', '80%', '30%', '35%'], 0, '15 / 30.'],
      ['Organic growth beyond the listed peers:', ['15 points', '45 points', '50 points', '0 points'], 0, '50 − 35.'],
      ['The rise in the multiple can be explained mainly by:', ['the market, since peers rose by the same two points', 'Fernhill’s plan', 'the repayment of debt', 'the number of measures'], 0, 'Listed competitors were also valued two points higher, without Fernhill. This part would have been available through the stock exchange as well.'],
      ['5 of 14 measures completed suggests, according to the study, that:', ['a shorter, prioritised plan would have been better', 'more measures would have been better', 'execution does not matter', 'the plan was perfectly executed'], 0, 'Too many simultaneous projects tie up management. Few important measures, carried out completely, worked better.'],
      ['The selection of 6 completed deals probably makes the track record look:', ['too good', 'too bad', 'exactly right', 'irrelevant'], 0, 'Good companies are sold first.'],
      ['Which document should Anscombe request first?', ['plan and actual state of all 17 deals', 'a longer brochure', 'the logo of the logistics company', 'only the best deal in detail'], 0, 'A single example has been selected by the seller. Only all deals, with plan and result, show whether it is the rule.'],
    ],
    sum: {
      formulas: [['value bridge', T`$\Delta EBITDA\,m_0 + \Delta m\,EBITDA_0 + \Delta EBITDA\,\Delta m - \Delta ND$`, ''], ['leverage', T`$r_E = r_U + (r_U - i)\dfrac DE$`, 'one year'], ['management effect', 'growth − comparison group − earlier lead', ''], ['working capital', 'receivables + inventory − payables', '']],
      mistakes: [['Bridge = proof of skill.', 'Only arithmetic.'], ['Debt repaid = value created.', 'Comes from cash flow.'], ['The longer the plan, the better.', 'Completion counts.'], ['Growth = organic growth.', 'Deduct acquisitions.']],
      terms: [['MOIC', 'money returned divided by money invested'], ['cross term', 'effect of growth and multiple together'], ['operating partner', 'specialist who works with portfolio companies'], ['buy-and-build', 'growth through a series of acquisitions'], ['track record', 'results of earlier deals'], ['counterfactual', 'what would have happened otherwise']],
      goals: [['Decomposition', '<a href="#vc-dec">Part 1</a>, T3, P1'], ['Leverage', '<a href="#vc-lev">Part 2</a>, P3'], ['Growth and margin', '<a href="#vc-gro">Part 3</a>, T2, P4'], ['Alpha', '<a href="#vc-alp">Part 4</a>, T1, T4–T5, P2, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2et/direct">Direct Value Creation by Pension Funds</a>. Next: <a href="#/caia2et/continuation">Continuation Funds</a>.',
    },
    defs: { dE: ['Gain in equity', ''], dB: ['Change in EBITDA', ''], B0: ['EBITDA at purchase', ''], m0: ['Multiple at purchase', ''], dm: ['Change in the multiple', ''], dN: ['Change in net debt', ''], rE: ['Return on equity', ''], rU: ['Return of the unlevered company', ''], i: ['Interest rate', ''], D: ['Debt', ''], E: ['Equity', ''] },
    symbols: [[T`\Delta E`, 'dE'], [T`\Delta EBITDA`, 'dB'], ['EBITDA_0', 'B0'], ['m_0', 'm0'], [T`\Delta m`, 'dm'], [T`\Delta ND`, 'dN'], ['r_E', 'rE'], ['r_U', 'rU'], ['i', 'i'], ['D', 'D'], ['E', 'E']],
    terms: [['minority stakes', 'Shares below 50%, without control.'], ['free cash flow', 'Cash left after necessary investments.'], ['secondary deals', 'Purchases of a company from another private equity firm.'], ['capital intensity', 'Fixed assets per employee or unit of revenue.'], ['organic growth', 'Growth without acquisitions.'], ['net debt', 'Debt minus cash.'], ['cash conversion cycle', 'Days from paying suppliers until customers pay.']],
  });
})();
