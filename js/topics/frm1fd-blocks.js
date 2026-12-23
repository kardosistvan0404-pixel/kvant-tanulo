/* FRM Part I · Foundations of Risk Management · The Building Blocks of Risk Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizCell(root) {
    const f = frame(root, 'Expected and unexpected loss', 'A loan book of 1,000 million, loss given default 40%. Two thousand simulated years.');
    const n = slider(f.ctr, { label: 'Number of equal loans', min: 10, max: 500, step: 10, value: 200, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of default', min: 0.005, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Dependence on the common economy', min: 0, max: 0.4, step: 0.05, value: 0.15, format: p0 }, upd);
    function upd() {
      const R = rng(41), c = normInv(p.value), L = [];
      for (let i = 0; i < 2000; i++) { const M = normal(R), q = normCdf((c - Math.sqrt(r.value) * M) / Math.sqrt(1 - r.value)), m = n.value * q, s = Math.sqrt(m * (1 - q)); let k = 0; if (m > 12) k = Math.max(0, Math.round(m + s * normal(R))); else { let a = Math.exp(-m), u = R(), t = a; while (u > t && k < n.value) { k++; a *= m / k; t += a; } } L.push(400 * Math.min(1, k / n.value)); }
      L.sort((a, b) => a - b); const EL = 400 * p.value, q99 = L[1980], sd = sdev(L), top = Math.max(q99 * 1.4, EL * 3), B = 30, h = Array(B).fill(0); L.forEach(x => { if (x < top) h[Math.floor(x / top * B)]++; });
      draw(f.plot, { height: 210, x: { domain: [0, top], label: 'Loss of a year (million)', format: n0 }, y: { domain: [0, Math.max(...h) / 2000 * 1.1], label: 'Share of years', format: p0 }, legend: [{ label: 'expected loss', color: C4 }, { label: '99% of years stay below', color: C2 }], series: [{ type: 'area', data: h.map((y, i) => [(i + 0.5) * top / B, y / 2000]), color: C1 }, { type: 'vline', value: EL, color: C4 }, { type: 'vline', value: q99, color: C2 }] });
      f.out.innerHTML = `<span>Expected loss: <b>${n1(EL)}</b></span><span>Standard deviation: <b>${n1(sd)}</b></span><span>Unexpected loss up to 99%: <b>${n1(q99 - EL)}</b></span>`;
      explain(f.calc, [
        ['Expected loss, the same however many loans there are:', T`1{,}000\cdot ${P(p.value, 1)}\cdot 40\% = ${F(EL, 1)}`],
        ['Unexpected loss at the 99% level:', T`${F(q99, 1)} - ${F(EL, 1)} = ${F(q99 - EL, 1)}`],
        ['Set the dependence to zero and raise the number of loans: the hill becomes narrow, and loss is almost a cost item. Now raise the dependence: many loans no longer help, because they default together in the same bad year.', null],
      ]);
    }
    upd();
  }

  function vizTail(root) {
    const f = frame(root, 'What VaR does not say', 'Two trading books with the same 99% VaR. Beyond it, losses follow a tail of adjustable thickness.');
    const v = slider(f.ctr, { label: 'VaR at 99% (million)', min: 5, max: 50, step: 1, value: 20, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Tail index of book B (small: thick)', min: 1.5, max: 8, step: 0.5, value: 2.5, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'Probability examined', min: 0.0005, max: 0.01, step: 0.0005, value: 0.001, format: p2 }, upd);
    function upd() {
      const sg = v.value / 2.326, esA = sg * normPdf(2.326) / 0.01, esB = v.value * a.value / (a.value - 1), LA = -sg * normInv(q.value), LB = v.value * (0.01 / q.value) ** (1 / a.value), m = Math.max(esA, esB, LA, LB);
      f.plot.innerHTML = bars([{ label: 'A (normal): VaR 99%', w: 100 * v.value / m, color: MUTED, text: n1(v.value) }, { label: 'B (thick tail): VaR 99%', w: 100 * v.value / m, color: MUTED, text: n1(v.value) }, { label: 'A: expected shortfall', w: 100 * esA / m, color: C1, text: n1(esA) }, { label: 'B: expected shortfall', w: 100 * esB / m, color: C2, text: n1(esB) }, { label: `A: loss at ${p2(q.value)}`, w: 100 * LA / m, color: C1, text: n1(LA) }, { label: `B: loss at ${p2(q.value)}`, w: 100 * LB / m, color: C2, text: n1(LB) }]);
      f.out.innerHTML = `<span>Same VaR, but the average loss beyond it differs by a factor of <b>${n2(esB / esA)}</b></span>`;
      explain(f.calc, [
        ['Expected shortfall of A (normal distribution):', T`${F(sg, 2)}\cdot\frac{\varphi(2.326)}{0.01} = ${F(esA, 1)}`],
        ['Expected shortfall of B (power law):', T`${v.value}\cdot\frac{${F(a.value, 1)}}{${F(a.value, 1)} - 1} = ${F(esB, 1)}`],
        ['VaR says: on 99 of 100 days we lose less than this. It is silent about the hundredth day. Expected shortfall is the average of precisely these days.', null],
      ]);
    }
    upd();
  }

  function vizCycle(root) {
    const f = frame(root, 'When risk factors move together', 'Commercial property loans of 500 million. In a downturn defaults rise and collateral falls at the same time.');
    const pd = slider(f.ctr, { label: 'Default probability in normal times', min: 0.005, max: 0.05, step: 0.005, value: 0.02, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Downturn: default probability times', min: 1, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Loan-to-value ratio', min: 0.4, max: 1, step: 0.05, value: 0.9, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Fall in property prices', min: 0, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    function upd() {
      const lgd = x => Math.max(0, 1 - 0.9 * (1 - x) / c.value), A = [pd.value, lgd(0.1)], B = [Math.min(1, pd.value * k.value), lgd(d.value)], el = z => 500 * z[0] * z[1], naive = 500 * B[0] * A[1], m = Math.max(el(A), el(B), naive, 0.5);
      f.plot.innerHTML = bars([{ label: 'Normal year', w: 100 * el(A) / m, color: C1, text: n1(el(A)) }, { label: 'Downturn, only defaults rise', w: 100 * naive / m, color: C4, text: n1(naive) }, { label: 'Downturn, collateral falls too', w: 100 * el(B) / m, color: C2, text: n1(el(B)) }]);
      f.out.innerHTML = `<span>Loss given default: <b>${p0(A[1])}</b> → <b>${p0(B[1])}</b></span><span>Loss ignored by treating factors separately: <b>${n1(el(B) - naive)}</b> million</span>`;
      explain(f.calc, [
        ['Loss given default after the price fall, with 10% selling costs:', T`1 - \frac{0.9\cdot(1 - ${F(d.value, 2)})}{${F(c.value, 2)}} ${B[1] > 0 ? T`= ${P(B[1], 0)}` : T`\le 0\ \Rightarrow\ 0`}`],
        ['Loss in the downturn:', T`500\cdot ${P(B[0], 1)}\cdot ${P(B[1], 0)} = ${F(el(B), 1)}`],
        ['The three factors exposure, probability and severity are multiplied. If two of them get worse for the same reason, loss grows with the product. This is called wrong-way dependence. In normal times the sale of the collateral follows a fall of 10%.', null],
      ]);
    }
    upd();
  }

  function vizAgg(root) {
    const f = frame(root, 'Adding up risks', 'VaR of three units at the same confidence level (million).');
    const a = slider(f.ctr, { label: 'Market risk', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Credit risk', min: 0, max: 100, step: 5, value: 70, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Operational risk', min: 0, max: 100, step: 5, value: 30, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation between all pairs', min: 0, max: 1, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const X = [a.value, b.value, c.value], s = X.reduce((u, x) => u + x, 0), t = q => Math.sqrt((1 - q) * X.reduce((u, x) => u + x * x, 0) + q * s * s), Y = linspace(0, 1, 40), v = t(r.value);
      draw(f.plot, { height: 190, x: { domain: [0, 1], label: 'Correlation', format: n1 }, y: { domain: [0, Math.max(s, 10) * 1.08], label: 'Total VaR', format: n0 }, legend: [{ label: 'total', color: C1 }, { label: 'simple sum', color: MUTED }], series: [{ type: 'hline', value: s, color: MUTED }, { type: 'line', data: Y.map(q => [q, t(q)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Simple sum: <b>${n0(s)}</b></span><span>Aggregated: <b>${n1(v)}</b></span><span>Diversification benefit: <b>${n1(s - v)}</b></span>`;
      explain(f.calc, [
        ['Sum of squares and cross terms:', T`\sqrt{${X.map(x => x + '^2').join(' + ')} + 2\cdot ${F(r.value, 2)}\cdot(${X[0]}\cdot ${X[1]} + ${X[0]}\cdot ${X[2]} + ${X[1]}\cdot ${X[2]})} = ${F(v, 1)}`],
        ['The formula is exact for normal distributions only. Its input, correlation, is the weakest link: it is estimated in calm times and rises in crises. Then the benefit on which the firm has saved capital disappears.', null],
      ]);
    }
    upd();
  }

  function vizRaroc(root) {
    const f = frame(root, 'Is the reward worth the risk?', 'Risk-adjusted return on capital of a loan portfolio of 1,000 million.');
    const s = slider(f.ctr, { label: 'Income (interest margin and fees)', min: 0.005, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Expected loss', min: 0, max: 0.03, step: 0.001, value: 0.008, format: p1 }, upd);
    const o = slider(f.ctr, { label: 'Operating costs', min: 0, max: 0.02, step: 0.001, value: 0.007, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Economic capital', min: 0.02, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Cost of equity', min: 0.05, max: 0.2, step: 0.005, value: 0.11, format: p1 }, upd);
    function upd() {
      const net = (s.value - e.value - o.value) * 0.75, R = net / k.value, X = linspace(0.02, 0.15, 40), Y = X.map(x => net / x);
      draw(f.plot, { height: 190, x: { domain: [0.02, 0.15], label: 'Economic capital, % of the portfolio', format: p0 }, y: { domain: [Math.min(0, ...Y) * 1.05, Math.max(h.value, ...Y) * 1.05], label: 'RAROC', format: p0 }, legend: [{ label: 'RAROC', color: C1 }, { label: 'cost of equity', color: C2 }], series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'hline', value: h.value, color: C2 }, { type: 'points', data: [[k.value, R]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>RAROC: <b>${p1(R)}</b></span><span>${R > h.value ? 'Creates value' : 'Destroys value, even if it is profitable'}</span><span>Value added: <b>${s1(1000 * (net - h.value * k.value))}</b> million</span>`;
      explain(f.calc, [
        ['Income after expected loss, costs and 25% tax:', T`0.75\cdot(${F(1000 * s.value, 1)} - ${F(1000 * e.value, 1)} - ${F(1000 * o.value, 1)}) = ${F(1000 * net, 1)}`],
        ['RAROC:', T`\frac{${F(1000 * net, 1)}}{${F(1000 * k.value, 0)}} = ${P(R, 1)}`],
        ['Expected loss is deducted as a cost above the line; unexpected loss is covered by the capital below the line. Both would be missing in a comparison by profit alone.', null],
      ]);
    }
    upd();
  }

  function vizBonus(root) {
    const f = frame(root, 'Heads I win, tails you lose', 'A trader sells insurance against rare events: usually a small gain, seldom a disaster. Bonus: 10% of gains, no share in losses.');
    const g = slider(f.ctr, { label: 'Gain in a normal year (million)', min: 5, max: 50, step: 5, value: 20, format: n0 }, upd);
    const L = slider(f.ctr, { label: 'Loss in a bad year (million)', min: 50, max: 1000, step: 50, value: 400, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of a bad year', min: 0.01, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Bonus held back and forfeited in a bad year', min: 0, max: 1, step: 0.1, value: 0, format: p0 }, upd);
    function upd() {
      const firm = (1 - p.value) * g.value - p.value * L.value, surv = (1 - p.value) ** 5, trd = (1 - p.value) * 0.1 * g.value * (1 - d.value) + (1 - p.value) * 0.1 * g.value * d.value * surv;
      f.plot.innerHTML = table(['', 'Normal year', 'Bad year', 'Average a year'], [['Firm (before bonus)', s0(g.value), s0(-L.value), s1(firm)], ['Trader', s1(0.1 * g.value), d.value ? 'forfeits what was held back' : '0.0', s1(trd)]], [1]);
      f.out.innerHTML = `<span>Five good years in a row: <b>${p0(surv)}</b></span><span>${firm < 0 ? 'The firm loses on average, the trader gains' : 'Both gain on average'}</span>`;
      explain(f.calc, [
        ['Average for the firm:', T`${P(1 - p.value, 0)}\cdot ${g.value} - ${P(p.value, 0)}\cdot ${L.value} = ${F(firm, 1)}`],
        ['Average for the trader, with the retained part paid only if five years pass without disaster:', T`${F((1 - p.value) * 0.1 * g.value, 2)}\cdot(${F(1 - d.value, 1)} + ${F(d.value, 1)}\cdot ${F(surv, 2)}) = ${F(trd, 2)}`],
        ['With a probability of 8% the strategy looks brilliant for five years in two thirds of all cases. That is why risk managers must judge positions and not past profits, and why bonuses are deferred.', null],
      ]);
    }
    upd();
  }

  function vizBreak(root) {
    const f = frame(root, 'When the past no longer counts', 'Losses per year before and after a structural change in year 20.');
    const m = slider(f.ctr, { label: 'Average loss before', min: 1, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    const j = slider(f.ctr, { label: 'After the change: times', min: 1, max: 6, step: 0.5, value: 3, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Years used for the estimate', min: 3, max: 25, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const R = rng(9), Y = Array.from({ length: 27 }, (_, i) => [i + 1, (i < 20 ? m.value : m.value * j.value) * Math.exp(0.45 * normal(R) - 0.1)]), E = Y.slice(3).map((y, i) => { const a = Y.slice(Math.max(0, i + 3 - w.value), i + 3); return [y[0], mean(a.map(z => z[1]))]; }), last = E[E.length - 1][1], tr = m.value * j.value;
      draw(f.plot, { height: 200, x: { domain: [1, 27], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...Y.map(y => y[1])) * 1.08], label: 'Loss (million)', format: n0 }, legend: [{ label: 'loss', color: MUTED }, { label: 'estimate from the past', color: C1 }], series: [{ type: 'points', data: Y, color: MUTED, r: 4 }, { type: 'line', data: E, color: C1, width: 3 }, { type: 'vline', value: 20.5, color: C2 }] });
      f.out.innerHTML = `<span>Estimate in year 27: <b>${n1(last)}</b></span><span>True average now: <b>${n1(tr)}</b></span>`;
      explain(f.calc, [
        ['Years after the change contained in the estimate:', T`\frac{\min(6, ${w.value})}{${w.value}} = ${P(Math.min(6, w.value) / w.value, 0)}`],
        ['More data are not always better: a long window drags the old world along. A short one reacts but fluctuates. Neither warns in advance; only thinking about the cause of the change does. Example: when mortgage lenders stopped checking incomes, thirty years of loss data became worthless.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which type of risk?', 'Name the main risk in each event.', [
    ['A bond portfolio falls in value because interest rates rise.', 0, 'Part 2', ''],
    ['A currency counterparty collapses after we have paid, but before it pays.', 1, 'Part 2', 'Settlement risk, also called Herstatt risk.'],
    ['Depositors withdraw their money on hearing a rumour.', 2, 'Part 2', 'Funding liquidity.'],
    ['An employee enters an order with one zero too many.', 3, 'Part 2', ''],
    ['An airline’s fuel hedge with crude oil fails because the two prices drift apart.', 0, 'Part 2', 'Basis risk, a form of market risk.'],
    ['Nobody will buy a structured bond at any reasonable price.', 2, 'Part 2', 'Market (trading) liquidity.'],
    ['A bank must pay a fine because of deficient money-laundering controls.', 3, 'Part 2', 'Legal risk belongs to operational risk.'],
    ['A rating agency downgrades a borrower, and its bond loses value.', 1, 'Part 2', 'Downgrade risk.'],
  ], ['Market risk', 'Credit risk', 'Liquidity risk', 'Operational risk']);

  const vizResp = root => caseLab(root, 'Avoid, retain, reduce or transfer?', 'Which of the four responses is this?', [
    ['A brewery stops exporting to a country at war.', 0, 'Part 1', ''],
    ['A bank demands collateral for its derivatives.', 2, 'Part 1', 'Severity falls.'],
    ['A shipping company insures its cargo.', 3, 'Part 1', ''],
    ['A retailer accepts small thefts as a cost of business.', 1, 'Part 1', ''],
    ['A mine sells its copper forward.', 3, 'Part 1', 'Price risk passes to the counterparty.'],
    ['A bank introduces dual control for payments.', 2, 'Part 1', 'Frequency falls.'],
    ['A group founds its own captive insurer.', 1, 'Part 1', 'A form of self-insurance: the risk stays in the group.'],
  ], ['Avoid', 'Retain', 'Reduce', 'Transfer']);

  KT.chapter({
    id: 'frm1fd/blocks', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 1',
    title: 'The Building Blocks of Risk Management',
    lead: 'Banks do not fail because their formulas are too simple. They fail because somebody overlooked a risk, confused a cost with a danger, or was paid not to look. This chapter gathers the building blocks from which everything else in the FRM programme is assembled.',
    tex: T`\htmlClass{c-beta}{EL} = PD\cdot LGD\cdot EAD,\qquad \htmlClass{c-prem}{UL} = q_\alpha - EL`,
    legend: [['c-beta', 'a cost: put it in the price'], ['c-prem', 'a danger: put capital behind it']],
    story: [
      ['bl-proc', '<circle cx="60" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="26 9"/><path d="M52 32 L58 39 L70 24" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Risk process', 'Identify, measure, assess, act'],
      ['bl-types', '<rect x="12" y="10" width="42" height="18" rx="4" fill="currentColor"/><rect x="66" y="10" width="42" height="18" rx="4" fill="currentColor" opacity=".7"/><rect x="12" y="36" width="42" height="18" rx="4" fill="currentColor" opacity=".7"/><rect x="66" y="36" width="42" height="18" rx="4" fill="var(--hero-accent)"/>', 'Types of risk', 'Market, credit, liquidity, operational'],
      ['bl-loss', '<path d="M10 54 C24 54 28 12 44 12 C62 12 66 50 110 53" fill="none" stroke="currentColor" stroke-width="5"/><path d="M50 8 V56" stroke="currentColor" stroke-width="3"/><path d="M78 46 V56 M78 52 L108 54" stroke="var(--hero-accent)" stroke-width="6"/>', 'Expected and unexpected', 'Cost, danger and disaster'],
      ['bl-rew', '<path d="M60 10 V54 M26 20 H94 M26 20 L16 40 H36 Z M94 20 L84 40 H104 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="12" r="6" fill="var(--hero-accent)"/>', 'Risk and reward', 'And who is paid for looking away'],
    ],
    secs: [
      ['bl-theory', '0. Theory', 'What is risk?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Risk</b><p>The outcome may differ from what we expect, and this can hurt us.</p></div>
<div><b>Risk management</b><p>Choosing consciously which risks to bear and in what amount.</p></div>
<div><b>Exposure</b><p>The amount that is at stake.</p></div>
<div><b>Risk factor</b><p>A cause that moves the loss: an interest rate, a default, a human error.</p></div>
<div><b>Expected loss</b><p>The average loss over many years. A cost.</p></div>
<div><b>Unexpected loss</b><p>How far a bad year may exceed the average.</p></div>
<div><b>Value at risk (VaR)</b><p>Loss that is not exceeded with a given probability.</p></div>
<div><b>Economic capital</b><p>Own money held to survive unexpected loss.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Greek merchants borrowed money for a voyage that had to be repaid only if the ship returned: a loan and an insurance policy in one. In fourteenth-century Italy the two were separated for the first time. In 1921 Frank Knight distinguished <b>risk</b>, whose probabilities are known, from <b>uncertainty</b>, whose probabilities are not. In 1990 the head of J.P. Morgan, Dennis Weatherstone, demanded a single number about the risk of the whole bank on his desk every day at 4:15 p.m.; value at risk grew out of this wish. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three kinds of loss, three answers</h3>
<table class="t"><thead><tr><th>Loss</th><th>Meaning</th><th>Right answer</th></tr></thead><tbody>
<tr><td><b>Expected</b></td><td>average of many years</td><td>include it in the price, as a shop does with theft</td></tr>
<tr><td><b>Unexpected</b></td><td>bad years within the usual range</td><td>hold capital</td></tr>
<tr><td><b>Tail loss</b></td><td>very rare, very large, hard to measure</td><td>limits, stress tests, insurance, or do not do the business</td></tr>
</tbody></table>
<p>Risk management is not the opposite of taking risks. A car has brakes so that it can drive <b>faster</b>. Whoever controls risks well can bear more of those for which they are paid.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The future resembles the past.</b> All estimated probabilities rest on this. After a structural change it is no longer true.</p>
<p><b>2. We know the risk types.</b> The most expensive surprises come from risks that were on no list.</p>
<p><b>3. Dependence is known.</b> Capital savings from diversification stand or fall with a correlation that is highest in crises.</p>
<p><b>4. Those who measure are independent.</b> If the trader supplies the prices with which their own risk is measured, every number is worthless.</p>
</div>`],
      ['bl-proc', '1. Risk process', 'From discovery to decision', T`
<deal bl>
<ol>
<li><b>Identify:</b> workshops, interviews, checklists, loss records, visits to the front line. Which risks do we have at all?</li>
<li><b>Measure:</b> frequency, severity, dependence, as far as data permit.</li>
<li><b>Assess:</b> does it fit the risk appetite? Is the reward sufficient?</li>
<li><b>Act:</b> avoid, retain, reduce or transfer.</li>
<li><b>Monitor:</b> and start again, for the world changes.</li>
</ol>
<viz vizResp>
<h3>Known and unknown</h3>
<table class="t"><thead><tr><th></th><th>Meaning</th><th>Example</th><th>Tool</th></tr></thead><tbody>
<tr><td><b>Known and measurable</b></td><td>probabilities can be estimated</td><td>credit card losses</td><td>statistics, price, capital</td></tr>
<tr><td><b>Known, not measurable</b></td><td>we know it exists, but not how likely it is</td><td>a cyber attack on the payment system</td><td>scenarios, limits, reserves</td></tr>
<tr><td><b>Unknown</b></td><td>nobody thinks of it</td><td>negative oil prices before April 2020</td><td>buffers, simplicity, curiosity</td></tr>
</tbody></table>
<p>The most common mistake is to polish the first line because it is so nicely calculable, and to forget the other two. A second mistake is to give an invented number to something that cannot be measured.</p>`],
      ['bl-types', '2. Types of risk', 'A map with moving borders', T`
<table class="t"><thead><tr><th>Type</th><th>What happens?</th><th>Subtypes</th></tr></thead><tbody>
<tr><td><b>Market risk</b></td><td>prices and rates move</td><td>interest rate, equity, currency, commodity; general and specific; basis risk</td></tr>
<tr><td><b>Credit risk</b></td><td>somebody does not pay</td><td>default, bankruptcy, downgrade, settlement (Herstatt), counterparty</td></tr>
<tr><td><b>Liquidity risk</b></td><td>money or buyers are missing</td><td>funding liquidity; market (trading) liquidity</td></tr>
<tr><td><b>Operational risk</b></td><td>people, processes, systems or external events fail</td><td>fraud, error, cyber, legal; not business, strategic or reputational risk</td></tr>
<tr><td><b>Business and strategic risk</b></td><td>customers stay away, a big plan fails</td><td>demand, prices, competitors; large long-term decisions</td></tr>
<tr><td><b>Reputation risk</b></td><td>trust is lost</td><td>usually the consequence of another risk</td></tr>
</tbody></table>
<viz vizCase>
<h3>Risks turn into each other</h3>
<p>In 2007 and 2008 the chain ran like this: mortgages default (credit), securities based on them cannot be sold (market liquidity), short-term lenders withdraw (funding liquidity), assets must be sold at any price (market), other holders lose too, and trust disappears (reputation). Whoever measures each type in its own department sees none of this coming.</p>
<viz vizCycle>
<p>The individual types are treated in detail later: market risk in <a href="#/frm1vrm/measures">Measures of Financial Risk</a>, credit risk in <a href="#/frm1vrm/credit">Measuring Credit Risk</a>, operational risk in <a href="#/frm1vrm/operational">Operational Risk</a>.</p>`],
      ['bl-loss', '3. Expected and unexpected loss', 'Cost, danger and disaster', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Expected loss</span>$$EL = PD\cdot LGD\cdot EAD$$</div><div class="fcard"><span class="flabel">Unexpected loss</span>$$UL = q_\alpha - EL$$</div></div>
<p>PD: probability of default; LGD: share lost in a default; EAD: amount outstanding at default.</p>
<viz vizCell>
<h3>Value at risk and expected shortfall</h3>
<viz vizTail>
<h3>Adding up</h3>
<p>For a long time the total nominal amount of derivatives was reported: a number that is large, impressive and almost meaningless, since a hedged and an unhedged book may have the same nominal amount. Sensitivities such as delta or duration are better, but can only be added within one risk type. VaR makes different types comparable, at the price of assumptions.</p>
<viz vizAgg>
<h3>Structural change</h3>
<viz vizBreak>`],
      ['bl-rew', '4. Risk and reward', 'And who is paid for looking away', T`
<viz vizRaroc>
<div class="fgrid"><div class="fcard"><span class="flabel">RAROC</span>$$\frac{\text{income after costs, expected loss and tax}}{\text{economic capital}}$$</div></div>
<p>RAROC is used to compare businesses, to set prices, to decide on new products and to measure performance. In each case the yardstick is the cost of equity.</p>
<h3>Conflicts of interest</h3>
<viz vizBonus>
<p>The answer of modern institutions consists of three lines: the business <b>owns</b> its risks, an independent risk function <b>monitors</b> them, internal audit <b>examines</b> both. Lines can fail as well, if the second depends on the first for bonuses or information.</p>
<h3>Enterprise risk management</h3>
<p>If every department optimises its own risk, two may hedge the same thing twice or bet against each other. Enterprise risk management looks at the entire firm and links risk with strategy, capital and culture. Further reading: <a href="#/frm1fd/erm">Enterprise Risk Management</a>; an introduction from the investor’s viewpoint: <a href="#/cfa1pm/riskmgmt">Introduction to Risk Management</a>.</p>`],
      ['bl-prac', 'In practice', 'A new product comes to the committee', T`
<ol class="steps">
<li><b>Description</b><span class="who">business</span><p>What do we earn on, and who pays us for which risk?</p></li>
<li><b>Risk list</b><span class="who">business, risk</span><p>Go through all six types, including those that “obviously do not apply”.</p></li>
<li><b>Expected loss</b><span class="who">risk</span><p>Is it contained in the price? With which data was it estimated, and from which period?</p></li>
<li><b>Capital</b><span class="who">finance</span><p>Unexpected loss, contribution to the entire portfolio, RAROC compared with the cost of equity.</p></li>
<li><b>Tail</b><span class="who">risk</span><p>What must happen for us to lose ten times as much? Tell it as a story.</p></li>
<li><b>Exit</b><span class="who">treasury</span><p>How do we get out if the market dries up? Who finances the position meanwhile?</p></li>
<li><b>Incentives</b><span class="who">human resources, risk</span><p>When is the bonus paid, and when does the risk become visible?</p></li>
<li><b>Limits and approval</b><span class="who">committee</span><p>Start small, limit, review after six months.</p></li>
</ol>`],
    ],
    deals: {
      bl: { w: 740, h: 170, aria: 'Risk management process', nodes: { I: { x: 85, y: 70, label: 'Identify', sub: 'which risks?', kind: 'me', w: 120 }, M: { x: 275, y: 70, label: 'Measure', sub: 'how large?', kind: 'bank', w: 120 }, A: { x: 465, y: 70, label: 'Assess', sub: 'worth it?', kind: 'bank', w: 120 }, D: { x: 655, y: 70, label: 'Act', sub: 'four answers', kind: 'mkt', w: 120 } }, edges: [{ from: 'I', to: 'M', label: '', color: 'c1' }, { from: 'M', to: 'A', label: '', color: 'c1' }, { from: 'A', to: 'D', label: '', color: 'c1' }], caption: 'After acting, the process starts again: monitoring discovers new risks.' },
    },
    viz: { vizResp, vizCase, vizCycle, vizCell, vizTail, vizAgg, vizBreak, vizRaroc, vizBonus },
    qa: [
      ['Explain the difference between expected and unexpected loss, and how a bank deals with each.', 'Expected loss is the average loss over many years: probability of default times loss given default times exposure. It is a predictable cost and is recovered through the interest margin. Unexpected loss is the amount by which losses may exceed the average at a chosen confidence level. It cannot be priced away in a single year, so the bank holds economic capital for it. Diversification leaves expected loss unchanged but reduces unexpected loss, as long as borrowers do not default together.', ['average, a cost', 'deviation, capital', 'effect of diversification']],
      ['Why is risk management not the opposite of risk taking?', 'Without risk there is no return above the risk-free rate. Risk management chooses which risks fit the firm, whether they are sufficiently rewarded, and how much can be borne. Unrewarded risks are reduced or transferred, which frees capital for rewarded ones. Good control thus permits more business, not less.', ['conscious choice', 'reward', 'frees capacity']],
      ['Give an example of how one type of risk turns into another.', 'A trader enters a wrong order: operational risk. It creates a large unwanted position whose value changes: market risk. If the loss becomes known, lenders withdraw short-term money: funding liquidity risk. If assets must then be sold quickly at low prices, market liquidity risk is added, and finally reputation is damaged. Measuring each type separately overlooks this chain.', ['chain of causes', 'several types', 'silos overlook it']],
      ['Why can a long loss history be misleading?', 'A history describes the world in which it arose. If the structure changes, for example through new products, weaker lending standards or different incentives, probabilities and dependence change as well. More old data then make the estimate more precise but wrong. Additionally rare events may simply be missing from the sample. Reasoning about causes and scenarios must complement statistics.', ['structural change', 'precise but wrong', 'rare events missing']],
      ['How do conflicts of interest undermine risk management, and what helps?', 'Whoever shares in gains but not in losses likes risks that seldom become visible. In addition, those who understand a risk best may have the least interest in reporting it. Remedies are independent risk and audit functions with direct access to the board, independent prices, deferred bonuses that can be forfeited, and a culture in which reporting problems does not harm a career.', ['asymmetric reward', 'independence', 'deferral and culture']],
    ],
    probs: [
      ['Expected loss (2 points)', 'Portfolio of 800 million, probability of default 1.5%, loss given default 45%. Expected loss? Which minimum margin covers it?', [
        ['Loss', T`$$800\cdot 0.015\cdot 0.45 = 5.4\ \text{million}$$`],
        ['Margin', T`$$5.4/800 = 0.675\%$$`]]],
      ['Downturn (3 points)', 'Property loans of 500 million: default probability 2% and loss given default of 25% in normal times. In a downturn 8% default and loss given default rises to 45%. Compare the actual loss with a calculation in which only defaults rise.', [
        ['Normal', T`$$500\cdot 0.02\cdot 0.25 = 2.5$$`],
        ['Only defaults', T`$$500\cdot 0.08\cdot 0.25 = 10$$`],
        ['Both', T`$$500\cdot 0.08\cdot 0.45 = 18\ \Rightarrow\ \text{8 million overlooked}$$`]]],
      ['Aggregation (3 points)', 'VaR of market, credit and operational risk: 40, 70 and 30 million; all correlations 0.3. Total VaR and diversification benefit?', [
        ['Squares', T`$$40^2 + 70^2 + 30^2 = 7{,}400$$`],
        ['Cross terms', T`$$2\cdot 0.3\cdot(2{,}800 + 1{,}200 + 2{,}100) = 3{,}660$$`],
        ['Total', T`$$\sqrt{11{,}060} = 105.2;\quad \text{benefit } 140 - 105.2 = 34.8$$`]]],
      ['RAROC (3 points)', 'Loan portfolio of 1,000 million: income 25, costs 7, expected loss 8 million, tax 25%, economic capital 60 million, cost of equity 11%. RAROC and decision? What if expected loss is forgotten?', [
        ['RAROC', T`$$\frac{0.75\cdot(25 - 7 - 8)}{60} = 12.5\% \gt 11\%$$`],
        ['Decision', 'Creates value of 0.9 million a year.'],
        ['Without expected loss', T`$$\frac{0.75\cdot 18}{60} = 22.5\%:\ \text{far too attractive}$$`]]],
      ['Hidden risk (3 points)', 'A strategy gains 20 million in 92% of years and loses 400 million in the others. Average? Probability of five good years in a row? What does this mean for the assessment of the trader?', [
        ['Average', T`$$0.92\cdot 20 - 0.08\cdot 400 = -13.6\ \text{million}$$`],
        ['Five good years', T`$$0.92^5 = 65.9\%$$`],
        ['Meaning', 'In two out of three cases a losing strategy looks excellent for five years. Past profit alone is no evidence.']]],
    ],
    mcq: [
      ['A portfolio of 600 million has a default probability of 2% and a loss given default of 50%. The expected loss is:', ['6 million', '12 million', '3 million', '60 million'], 0, '600 · 0.02 · 0.5.'],
      ['Expected loss should primarily be covered by:', ['the price of the product', 'economic capital', 'insurance', 'emergency loans from the central bank'], 0, 'Capital is for unexpected loss.'],
      ['Doubling the number of independent, equally risky loans while keeping the portfolio amount constant changes:', ['unexpected loss, but not expected loss', 'expected loss, but not unexpected loss', 'both', 'neither'], 0, 'Expected loss adds up in proportion to the amount. With independent loans, however, the fluctuation falls with the root of their number.'],
      ['A foreign exchange bank closes after having received payment but before delivering its own currency. This is:', ['settlement (Herstatt) risk', 'basis risk', 'market liquidity risk', 'strategic risk'], 0, 'The bank paid and received nothing in return. This happened to partners of Bankhaus Herstatt in 1974.'],
      ['Which of these is excluded from the usual definition of operational risk?', ['strategic risk', 'legal risk', 'external events', 'system failure'], 0, 'Business, strategic and reputational risks are excluded.'],
      ['An airline hedges jet fuel with crude oil futures, and the usual price relation breaks down. The loss arises from:', ['basis risk', 'default risk', 'funding liquidity risk', 'legal risk'], 0, 'The hedge assumed that both prices move together. If their difference changes, a loss remains despite hedging.'],
      ['A captive insurer is an example of:', ['retaining risk', 'avoiding risk', 'reducing the frequency', 'transferring risk to the capital market'], 0, 'The group founds its own insurer and thus bears the losses itself, only in an organised way.'],
      ['The weekly 95% VaR is 8 million. This means:', ['in about one week out of twenty the loss exceeds 8 million', 'the largest possible loss is 8 million', 'the average loss is 8 million', 'the loss is 8 million in 95% of weeks'], 0, 'VaR is a threshold that is exceeded in 5% of weeks. It says nothing about how large the loss is then.'],
      ['Which statement about expected shortfall is correct?', ['It is the average loss in the cases beyond VaR.', 'It is always smaller than VaR at the same level.', 'It ignores the shape of the tail.', 'It equals the expected loss.'], 0, 'It averages everything beyond the threshold and therefore reacts to the shape of the tail. It is never below VaR.'],
      ['VaR figures of 30 and 40 million with zero correlation give an aggregated VaR of:', ['50 million', '70 million', '35 million', '10 million'], 0, '√(30² + 40²), under normality.'],
      ['RAROC is 9%, cost of equity 11%. The business:', ['earns money but destroys value', 'makes a loss', 'creates value', 'has no expected loss'], 0, 'The return is positive, but below what shareholders demand for the risk. Every unit of capital loses 2 points a year.'],
      ['Frank Knight’s “uncertainty” is best described as:', ['a danger whose probability cannot be measured', 'a known probability distribution', 'the standard deviation of returns', 'any risk with a large loss'], 0, 'Risk can be measured with probabilities. With uncertainty, not even the possible outcomes are known for sure.'],
    ],
    sum: {
      formulas: [['expected loss', T`$EL = PD\cdot LGD\cdot EAD$`, 'a cost'], ['unexpected loss', T`$UL = q_\alpha - EL$`, 'needs capital'], ['two VaRs', T`$\sqrt{V_1^2 + V_2^2 + 2\rho V_1V_2}$`, 'normal distributions only'], ['RAROC', 'risk-adjusted income / economic capital', 'compare with the cost of equity']],
      mistakes: [['Capital covers expected loss.', 'The price covers it.'], ['VaR is the largest loss.', 'It is a threshold that is sometimes exceeded.'], ['More data always help.', 'Not after a structural change.'], ['Reputation risk is operational risk.', 'It is excluded from the definition.']],
      terms: [['expected loss', 'average loss, a cost'], ['unexpected loss', 'deviation above the average'], ['tail risk', 'very rare, very large losses'], ['basis risk', 'hedge and position do not move alike'], ['Herstatt risk', 'default between two payments'], ['RAROC', 'risk-adjusted return on capital'], ['three lines', 'business, risk function, audit']],
      goals: [['Risk and risk management, the process', '<a href="#bl-theory">Part 0</a>, <a href="#bl-proc">Part 1</a>, T2'], ['Measuring risk, qualitative and quantitative tools', '<a href="#bl-loss">Part 3</a>, P3'], ['Key classes of risk', '<a href="#bl-types">Part 2</a>, T3'], ['Interaction and aggregation of risks', 'Parts 2 and 3, P2, P3'], ['Expected and unexpected loss', '<a href="#bl-loss">Part 3</a>, T1, P1'], ['Risk and reward, conflicts of interest', '<a href="#bl-rew">Part 4</a>, T5, P4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Next: <a href="#/frm1fd/firms">How Do Firms Manage Financial Risk?</a>.',
    },
    defs: { EL: ['Expected loss', ''], PD: ['Probability of default', ''], LGD: ['Loss given default', 'share of the exposure'], EAD: ['Exposure at default', ''], UL: ['Unexpected loss', ''], q: ['Quantile of the loss distribution', 'loss not exceeded with probability alpha'], V1: ['First VaR', ''], V2: ['Second VaR', ''], r: ['Correlation', ''] },
    symbols: [['EL', 'EL'], ['PD', 'PD'], ['LGD', 'LGD'], ['EAD', 'EAD'], ['UL', 'UL'], [T`q_\alpha`, 'q'], ['V_1', 'V1'], ['V_2', 'V2'], [T`\rho`, 'r']],
    terms: [['nominal amount', 'Contract size from which payments are calculated.'], ['collateral', 'Security that the lender may sell after a default.'], ['cost of equity', 'Return demanded by the owners.'], ['risk appetite', 'Amount and kinds of risk a firm is willing to bear.'], ['captive insurer', 'Insurance company founded by a group for its own risks.'], ['stress tests', 'Calculation of losses in invented extreme cases.']],
  });
})();
