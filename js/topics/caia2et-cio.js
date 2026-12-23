/* CAIA Level II · Emerging Topics · The First 100 Days of a CIO (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizWait(root) {
    const f = frame(root, 'Act now or learn first?', 'A decision with uncertain benefit: replace a manager. Waiting costs something, but brings information.');
    const p = slider(f.ctr, { label: 'Probability that replacing is right', min: 0.05, max: 0.95, step: 0.05, value: 0.55, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Benefit if right (million)', min: 1, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'Damage if wrong (million)', min: 1, max: 20, step: 0.5, value: 5, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'Quality of the information after 60 days', min: 0.5, max: 1, step: 0.05, value: 0.85, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Cost of waiting (million)', min: 0, max: 5, step: 0.1, value: 0.4, format: n1 }, upd);
    function upd() {
      const now = x => Math.max(0, x * g.value - (1 - x) * l.value), wait = x => Math.max(0, x * q.value * g.value - (1 - x) * (1 - q.value) * l.value) + Math.max(0, x * (1 - q.value) * g.value - (1 - x) * q.value * l.value) - w.value, X = linspace(0, 1, 60), a = now(p.value), b = wait(p.value), ys = [...X.map(now), ...X.map(wait)];
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Probability that replacing is right', format: p0 }, y: { domain: [Math.min(...ys) - 0.3, Math.max(...ys) * 1.05], label: 'Expected value (million)', format: n0 }, legend: [{ label: 'decide now', color: C2 }, { label: 'learn first', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, now(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, wait(x)]), color: C1, width: 3 }, { type: 'vline', value: p.value, color: MUTED }] });
      f.out.innerHTML = `<span>Now: <b>${n2(a)}</b></span><span>Learn first: <b>${n2(b)}</b></span><span>${b > a ? 'Waiting' : 'Deciding immediately'} is better by <b>${n2(Math.abs(b - a))}</b> million</span>`;
      explain(f.calc, [
        ['Now:', T`\max(0,\ ${F(p.value, 2)}\cdot ${F(g.value, 1)} - ${F(1 - p.value, 2)}\cdot ${F(l.value, 1)}) = ${F(a, 2)}`],
        ['After a positive signal:', T`${F(p.value, 2)}\cdot ${F(q.value, 2)}\cdot ${F(g.value, 1)} - ${F(1 - p.value, 2)}\cdot ${F(1 - q.value, 2)}\cdot ${F(l.value, 1)} = ${F(p.value * q.value * g.value - (1 - p.value) * (1 - q.value) * l.value, 2)}`],
        ['Waiting is an option: it is worth most when you are undecided and the information is good. If the cost of waiting is high, as in the case of fraud or a liquidity gap, act immediately.', null],
      ]);
    }
    upd();
  }

  function vizDoc(root) {
    const f = frame(root, 'What must be known first?', 'Order of the inventory: damage if overlooked × urgency, per hour of work.');
    const D = [['Capital calls and cash', 9, 10, 6], ['Contracts with deadlines', 7, 9, 10], ['Investment policy and breaches', 9, 6, 8], ['Derivatives and collateral', 8, 8, 12], ['Fees and side letters', 6, 3, 20], ['Performance of every manager', 5, 2, 40]];
    const w = slider(f.ctr, { label: 'Weight of urgency', min: 0, max: 2, step: 0.25, value: 1, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Hours available in the first week', min: 5, max: 100, step: 5, value: 35, format: n0 }, upd);
    function upd() {
      const S = D.map(d => [...d, d[1] * d[2] ** w.value / d[3]]).sort((a, b) => b[4] - a[4]); let t = 0; const R = S.map(s => { t += s[3]; return [s[0], n0(s[1]), n0(s[2]), n0(s[3]), n1(s[4]), t <= h.value ? 'first week' : 'later']; });
      f.plot.innerHTML = table(['Subject', 'Damage', 'Urgency', 'Hours', 'Priority', 'When'], R, R.map((r, i) => (r[5] === 'first week' ? i : -1)).filter(i => i >= 0));
      f.out.innerHTML = `<span>Possible in the first week: <b>${R.filter(r => r[5] === 'first week').length}</b> of 6 subjects</span><span>All: <b>${n0(D.reduce((u, d) => u + d[3], 0))}</b> hours</span>`;
      explain(f.calc, [
        ['Priority of the first subject:', T`\frac{${S[0][1]}\cdot ${S[0][2]}^{${F(w.value, 2)}}}{${S[0][3]}} = ${F(S[0][4], 1)}`],
        ['The question everyone asks first, “How good are our managers?”, comes last: it takes the most time and hardly anything burns. Missed capital calls or deadlines, on the other hand, hurt within days. The points are illustrative judgements.', null],
      ]);
    }
    upd();
  }

  function vizFees(root) {
    const f = frame(root, 'Where are the costs?', 'Assets of 4 billion.');
    const a = slider(f.ctr, { label: 'Share of alternatives', min: 0, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Their total cost', min: 0.005, max: 0.04, step: 0.0025, value: 0.0225, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Cost of listed shares', min: 0, max: 0.01, step: 0.0005, value: 0.0015, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Cost of bonds', min: 0, max: 0.006, step: 0.0005, value: 0.001, format: p2 }, upd);
    function upd() {
      const W = [(1 - a.value) * 0.6, (1 - a.value) * 0.4, a.value], K = [s.value, b.value, c.value], N = ['Listed shares', 'Bonds', 'Alternatives'], t = W.reduce((u, w, i) => u + w * K[i], 0) || 1e-9;
      f.plot.innerHTML = bars(N.flatMap((n, i) => [{ label: `${n}: assets`, off: 0, w: 100 * W[i], color: MUTED, text: p0(W[i]) }, { label: `${n}: costs`, off: 0, w: 100 * W[i] * K[i] / t, color: i === 2 ? C2 : C1, text: p0(W[i] * K[i] / t) }]));
      f.out.innerHTML = `<span>Total cost: <b>${p2(t)}</b> = <b>${n1(4000 * t)}</b> million a year</span>`;
      explain(f.calc, [
        ['Weighted cost:', T`${W.map((w, i) => `${P(w, 0)}\\cdot ${P(K[i], 2)}`).join(' + ')} = ${P(t, 2)}`],
        ['A review of fees begins where the money goes, not where most managers are. High costs may be justified by performance; but this has to be shown, and it has to be shown first where they are highest.', null],
      ]);
    }
    upd();
  }

  function vizBand(root) {
    const f = frame(root, 'A limit has been breached', 'Policy: alternatives at most 25%. Assets of 4 billion.');
    const x = slider(f.ctr, { label: 'Actual share', min: 0.2, max: 0.4, step: 0.005, value: 0.28, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Growth of listed assets a year', min: -0.2, max: 0.2, step: 0.01, value: 0.05, format: h0 }, upd);
    const d = slider(f.ctr, { label: 'Net distributions from alternatives a year', min: -0.1, max: 0.25, step: 0.01, value: 0.08, format: h0 }, upd);
    const s = slider(f.ctr, { label: 'Discount on an immediate sale', min: 0, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      let A = 4000 * x.value, L = 4000 - A; const Y = [[0, x.value]]; let yr = x.value <= 0.25 ? 0 : null; for (let t = 1; t <= 6; t++) { const k = A * d.value; A = A * 1.06 - k; L = L * (1 + g.value) + k; Y.push([t, A / (A + L)]); if (yr === null && A / (A + L) <= 0.25) yr = t; }
      const ex = Math.max(0, 4000 * (x.value - 0.25));
      draw(f.plot, { height: 190, x: { domain: [0, 6], label: 'Years', format: n0 }, y: { domain: [Math.min(0.2, ...Y.map(y => y[1])) - 0.01, Math.max(0.3, ...Y.map(y => y[1])) + 0.01], label: 'Share of alternatives', format: p0 }, series: [{ type: 'hline', value: 0.25, color: C2 }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: Y, color: C1, r: 4 }] });
      f.out.innerHTML = `<span>Excess: <b>${n0(ex)}</b> million</span><span>Cost of an immediate sale: <b>${n1(ex * s.value)}</b> million</span><span>Without selling back within the limit: <b>${yr === null ? 'not within 6 years' : yr + (yr === 1 ? ' year' : ' years')}</b></span>`;
      explain(f.calc, [
        ['Excess:', T`4{,}000\cdot(${P(x.value, 1)} - 25\%) = ${F(4000 * (x.value - 0.25), 0)}`],
        ['The new chief investment officer did not cause the breach, but must report it on the day of discovery. For illiquid assets the answer is rarely a sale at any price, but: inform the board, obtain a temporary waiver, stop new commitments and present a path back. Growth of alternatives: 6% (assumption).', null],
      ]);
    }
    upd();
  }

  function vizAuth(root) {
    const f = frame(root, 'Who may decide what?', 'Decisions by size, assets of 4 billion.');
    const a = slider(f.ctr, { label: 'Officer decides alone up to (million)', min: 0, max: 100, step: 5, value: 25, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Investment committee up to (million)', min: 20, max: 400, step: 10, value: 100, format: n0 }, upd);
    function upd() {
      const R = rng(17), D = Array.from({ length: 60 }, () => 30 * Math.exp(1.0 * normal(R))), A = D.filter(x => x <= a.value), B = D.filter(x => x > a.value && x <= Math.max(a.value, b.value)), C = D.filter(x => x > Math.max(a.value, b.value)), S = X => X.reduce((u, x) => u + x, 0), tot = S(D), days = (A.length * 5 + B.length * 30 + C.length * 75) / 60;
      f.plot.innerHTML = table(['Level', 'Decisions a year', 'Share of the money', 'Duration'], [['Officer', n0(A.length), p0(S(A) / tot), '5 days'], ['Investment committee', n0(B.length), p0(S(B) / tot), '30 days'], ['Board', n0(C.length), p0(S(C) / tot), '75 days']], []);
      f.out.innerHTML = `<span>Average duration: <b>${n0(days)}</b> days</span><span>Largest decision without the board: <b>${p1(Math.max(a.value, b.value) / 4000)}</b> of assets</span>`;
      explain(f.calc, [
        ['Average duration:', T`\frac{${A.length}\cdot 5 + ${B.length}\cdot 30 + ${C.length}\cdot 75}{60} = ${F(days, 0)}`],
        ['Many small decisions contain little money, few large ones contain a lot. Good limits keep the board away from the small ones and make sure that it sees the large ones. The board should decide on policy; whoever lets it select managers obtains slow decisions and unclear responsibility.', null],
      ]);
    }
    upd();
  }

  function vizSwap(root) {
    const f = frame(root, 'Is it worth replacing a manager?', 'Mandate of 150 million.');
    const c = slider(f.ctr, { label: 'Cost of the change', min: 0.002, max: 0.03, step: 0.001, value: 0.012, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Improvement hoped for a year', min: 0, max: 0.02, step: 0.001, value: 0.006, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Probability that it occurs', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const E = g.value * p.value * 150, C = c.value * 150, t = E > 0 ? C / E : Infinity, X = linspace(0, 8, 40);
      draw(f.plot, { height: 190, x: { domain: [0, 8], label: 'Years', format: n0 }, y: { domain: [Math.min(-C * 1.1, -0.5), Math.max(8 * g.value * 150 - C, 1) * 1.05], label: 'Balance (million)', format: n0 }, legend: [{ label: 'as hoped', color: MUTED }, { label: 'expected', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, x * g.value * 150 - C]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: X.map(x => [x, x * E - C]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Cost: <b>${n2(C)}</b> million</span><span>Expected benefit: <b>${n2(E)}</b> a year</span><span>Paid back after <b>${isFinite(t) ? n1(t) : '∞'}</b> years</span>`;
      explain(f.calc, [
        ['Payback:', T`\frac{${F(C, 2)}}{${F(g.value * 150, 2)}\cdot ${F(p.value, 2)}} = ${isFinite(t) ? F(t, 1) : '\\infty'}`],
        ['Studies of pension funds have found that dismissed managers often did no worse afterwards than their successors. This is no argument for never replacing anyone, but for having a reason other than the last three years of performance.', null],
      ]);
    }
    upd();
  }

  function vizQuick(root) {
    const f = frame(root, 'Quick wins or slow projects?', 'Trust as an account: visible results pay in, conflicts withdraw.');
    const q = slider(f.ctr, { label: 'Quick wins in the first 30 days', min: 0, max: 6, step: 1, value: 3, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Day of the difficult decision', min: 5, max: 100, step: 5, value: 80, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Size of the difficult decision', min: 10, max: 60, step: 5, value: 35, format: n0 }, upd);
    function upd() {
      const Y = [], X = Array.from({ length: 101 }, (_, i) => i); let v = 20; const w = Array.from({ length: q.value }, (_, i) => Math.round(30 * (i + 1) / (q.value + 0.5)) || 1); X.forEach(t => { v += 0.25; if (w.includes(t)) v += 6; if (t === d.value) v -= s.value; Y.push([t, v]); });
      const mn = Math.min(...Y.map(y => y[1])), at = Y[d.value][1];
      draw(f.plot, { height: 200, x: { domain: [0, 100], label: 'Day', format: n0 }, y: { domain: [Math.min(-5, mn - 3), Math.max(...Y.map(y => y[1])) + 5], label: 'Trust (points)', format: n0 }, series: [{ type: 'hline', value: 0, color: C2 }, { type: 'line', data: Y, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>After the difficult decision: <b>${n0(at)}</b> points</span><span>${mn < 0 ? '<b>Overdrawn</b>: support is missing for everything that follows' : 'Covered'}</span>`;
      explain(f.calc, [
        ['Account:', T`20 + ${d.value + 1}\cdot 0.25 + ${w.filter(x => x <= d.value).length}\cdot 6 - ${s.value} = ${F(at, 1)}`],
        ['A thought model without measured numbers. What it shows is the order: the same decision is supported on day 80 and fails on day 10. A quick win is small, free of risk and visible: a clear monthly report, a dropped superfluous meeting, a reclaimed overcharged fee.', null],
      ]);
    }
    upd();
  }

  function vizPlan(root) {
    const f = frame(root, 'The plan for 100 days', 'Choose a phase.');
    const S = {
      'Before the start': [['Read', 'annual reports, minutes, policy, previous decisions'], ['Clarify', 'expectations with chair and chief executive, in writing'], ['Know yourself', 'feedback from former colleagues: what do I overlook?'], ['Result', '<b>shared expectation</b>']],
      'Days 1 to 30': [['Map', 'documents, contracts, deadlines, cash'], ['People', 'talk to every team member, adviser and committee chair'], ['Gaps', 'staff, systems, open positions'], ['Result', '<b>trust</b> and a few quick wins']],
      'Days 31 to 60': [['Policy', 'compare goals, risk limits, ranges with reality'], ['Process', 'who proposes, approves, carries out?'], ['Operations', 'valuation, custody, compliance, internal audit, cyber security'], ['Result', '<b>list of gaps</b> by urgency']],
      'Days 61 to 100': [['Managers', 'meetings, largest first'], ['Order', 'uniform handling of all enquiries from providers'], ['Board', 'first presentation'], ['Result', '<b>approved plan</b>']],
    }, K = Object.keys(S); let k = K[0];
    K.forEach(x => button(f, x, () => { k = x; upd(); }));
    function upd() {
      f.plot.innerHTML = table([k, ''], S[k], [3]);
      f.out.innerHTML = `<span>${{ 'Before the start': 'The cheapest hours of the whole period', 'Days 1 to 30': 'Listen first', 'Days 31 to 60': 'Then compare', 'Days 61 to 100': 'Then change' }[k]}</span>`;
      explain(f.calc, [['First the process, then individual managers; first listen, then change. In a crisis the order is reversed: liquidity first, inventory afterwards.', null]]);
    }
    upd();
  }

  function vizMeet(root) {
    const f = frame(root, 'Whom to meet first?', '40 managers, 4 billion. Two meetings a week.');
    const w = slider(f.ctr, { label: 'Weeks', min: 1, max: 20, step: 1, value: 6, format: n0 }, upd);
    const z = slider(f.ctr, { label: 'Concentration (0: all equal)', min: 0, max: 1.5, step: 0.1, value: 0.9, format: n1 }, upd);
    function upd() {
      const A = Array.from({ length: 40 }, (_, i) => (i + 1) ** -z.value), S = A.reduce((u, x) => u + x, 0), Y = [[0, 0]]; let c = 0; A.forEach((a, i) => { c += a / S; Y.push([i + 1, c]); }); const n = Math.min(40, 2 * w.value);
      draw(f.plot, { height: 200, x: { domain: [0, 40], label: 'Managers met', format: n0 }, y: { domain: [0, 1.02], label: 'Share of assets', format: p0 }, legend: [{ label: 'largest first', color: C1 }, { label: 'random order', color: MUTED }], series: [{ type: 'line', data: Y, color: C1, width: 3 }, { type: 'line', data: [[0, 0], [40, 1]], color: MUTED, dash: true, width: 2.4 }, { type: 'points', data: [Y[n]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>After ${w.value} weeks: <b>${n}</b> managers, <b>${p0(Y[n][1])}</b> of the assets</span><span>In random order: ${p0(n / 40)}</span>`;
      explain(f.calc, [['Every meeting costs the same time; the largest managers mean the most money, fees and risk. Exception: managers under suspicion or with a deadline are moved forward, regardless of their size.', null]]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Act immediately or later?', 'What does the new chief investment officer do in week two?', [
    ['The same person records payments and approves them.', 0, 'Part 2', 'Operational danger.'],
    ['A hedge fund has been behind its peers for two years.', 1, 'Part 3', 'First find out why it was selected.'],
    ['A capital call due in five days is not covered.', 0, 'Part 1', ''],
    ['An unusual currency position without documentation.', 1, 'Part 1', 'Could be a hedge. Ask first.'],
    ['Auditors report possibly falsified valuations at a manager.', 0, 'Part 1', ''],
    ['The strategic allocation appears out of date.', 1, 'Part 2', 'A matter for the board, after preparation.'],
  ], ['Immediately', 'First understand']);

  KT.chapter({
    id: 'caia2et/cio', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'The First 100 Days of a CIO',
    lead: 'A new chief investment officer inherits billions, forty managers and a filing cabinet. Everyone is waiting for the first bold decision. The most difficult skill in the first 100 days, however, is not making it yet. How do you take over a portfolio without breaking what you do not yet understand?',
    tex: T`\text{act now if } \htmlClass{c-beta}{\text{cost of delay}} > \htmlClass{c-prem}{\text{value of information}}`,
    legend: [['c-beta', 'what burns'], ['c-prem', 'what we may still learn']],
    story: [
      ['co-diag', '<circle cx="50" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="5"/><path d="M63 41 L82 58" stroke="currentColor" stroke-width="7"/><path d="M41 28 L48 35 L60 21" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Diagnosis', 'What is there, what burns?'],
      ['co-gov', '<rect x="46" y="6" width="28" height="14" rx="3" fill="var(--hero-accent)"/><rect x="12" y="42" width="28" height="14" rx="3" fill="currentColor"/><rect x="46" y="42" width="28" height="14" rx="3" fill="currentColor"/><rect x="80" y="42" width="28" height="14" rx="3" fill="currentColor"/><path d="M60 20 V42 M26 42 V31 H94 V42" stroke="currentColor" stroke-width="3" fill="none"/>', 'Governance', 'Who may decide what?'],
      ['co-quick', '<path d="M66 4 L40 36 H58 L50 60 L82 26 H62 Z" fill="var(--hero-accent)"/><path d="M12 20 H30 M8 34 H26 M14 48 H32" stroke="currentColor" stroke-width="4"/>', 'Quick wins', 'Small, visible, without risk'],
      ['co-plan', '<path d="M12 50 H108" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="50" r="6" fill="currentColor"/><circle cx="52" cy="50" r="6" fill="currentColor"/><circle cx="96" cy="50" r="8" fill="var(--hero-accent)"/><path d="M96 42 V12 L114 19 L96 26" fill="var(--hero-accent)" stroke="var(--hero-accent)" stroke-width="3"/>', 'Plan', 'From listening to changing'],
    ],
    secs: [
      ['co-theory', '0. Theory', 'Waiting is an option', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>CIO</b><p>Chief investment officer: responsible for investing the assets.</p></div>
<div><b>Investment policy</b><p>Written rule for goal, risk, ranges and powers.</p></div>
<div><b>Board</b><p>Supervises, decides on policy, bears final responsibility.</p></div>
<div><b>Investment committee</b><p>Decides on important investments within the policy.</p></div>
<div><b>Decision matrix</b><p>Table: who proposes, who approves, who carries out.</p></div>
<div><b>Quick win</b><p>Improvement with little risk that is quickly visible.</p></div>
<div><b>Side letter</b><p>Special agreement between an investor and a manager.</p></div>
<div><b>Segregation of duties</b><p>Nobody may alone initiate, approve and record a payment.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The measure of 100 days was made famous by Franklin D. Roosevelt, who had fifteen major laws passed in his first hundred days in 1933. For investment officers it is a dangerous model: Roosevelt had a banking crisis to solve, whereas a pension fund usually has none. The curriculum article reports the experience of a former chief investment officer; its main lesson is communication. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the fence in the field</h3>
<p>The writer G. K. Chesterton gave this advice: whoever finds a fence in the middle of a field and sees no purpose in it must not tear it down until they know why it was built. In an inherited portfolio there are many such fences: an odd derivative that hedges something, a weak manager who is contractually tied to a good one.</p>
<viz vizWait>
<p>The new officer knows less than everyone else but is under the greatest pressure to act. Action sends a signal (“something is happening”), but in investment it costs money.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. There is no crisis.</b> Otherwise the order is reversed: liquidity first, inventory afterwards.</p>
<p><b>2. The organisation cooperates.</b> After a departure in anger documents may be missing or incomplete.</p>
<p><b>3. The board grants time.</b> This must be agreed before the start, not on day 30.</p>
<p><b>4. Predecessors had reasons.</b> Not always good ones, but usually some. They are the cheapest source of information.</p>
</div>`],
      ['co-diag', '1. Diagnosis', 'What is there, what burns?', T`
<viz vizDoc>
<h3>Map of documents</h3>
<table class="t"><thead><tr><th>Subject</th><th>Question</th></tr></thead><tbody>
<tr><td>Liquidity</td><td>Which payments and capital calls are due in the next 90 days, and from what are they paid?</td></tr>
<tr><td>Contracts</td><td>Which notice periods and extensions expire soon?</td></tr>
<tr><td>Leverage</td><td>Which derivatives exist, and when must collateral be delivered?</td></tr>
<tr><td>Policy</td><td>Which limits are currently breached?</td></tr>
<tr><td>People</td><td>Who knows what is written nowhere?</td></tr>
</tbody></table>
<viz vizFees>
<viz vizCase>`],
      ['co-gov', '2. Governance', 'Who may decide what?', T`
<deal co>
<viz vizAuth>
<h3>Examining the investment policy</h3>
<ul>
<li>Is the goal measurable, and does it suit the liabilities?</li>
<li>Are risk limits stated in figures, and is it clear what happens after a breach?</li>
<li>Do ranges and benchmarks fit the actual portfolio?</li>
<li>Are illiquid assets, leverage and unfunded commitments covered?</li>
<li>Are powers, deputies and conflicts of interest regulated?</li>
</ul>
<viz vizBand>
<h3>Operations</h3>
<p>Valuation, custody, payments, reporting, compliance, internal audit, technology and cyber security, service providers, business continuity. A gap here is rarely visible in returns, until it destroys them. Related: <a href="#/caia2dd/operations">Operational Due Diligence</a> and <a href="#/caia2in/ips">Investment Policy of Institutions</a>.</p>`],
      ['co-quick', '3. Quick wins', 'Small, visible, without risk', T`
<viz vizQuick>
<table class="t"><thead><tr><th>Good quick win</th><th>Dangerous “quick win”</th></tr></thead><tbody>
<tr><td>a one-page monthly report</td><td>replacing the weakest manager</td></tr>
<tr><td>calendar of all deadlines and capital calls</td><td>new strategic allocation</td></tr>
<tr><td>reclaiming incorrectly calculated fees</td><td>dissolving a derivative nobody can explain</td></tr>
<tr><td>second signature for payments</td><td>replacing the entire team</td></tr>
</tbody></table>
<viz vizSwap>`],
      ['co-plan', '4. Plan', 'From listening to changing', T`
<viz vizPlan>
<viz vizMeet>
<h3>The first presentation to the board</h3>
<ol>
<li>Where do we stand? Portfolio and risk on one page.</li>
<li>Where do we deviate from the policy?</li>
<li>Which operational gaps exist, in order of urgency?</li>
<li>What do we propose, who is responsible, by when?</li>
<li>What do we not know yet, and when will we know it?</li>
</ol>
<p><b>No surprises:</b> the chair knows the contents beforehand. Major restructuring does not belong in the first presentation unless discussed in advance.</p>`],
      ['co-prac', 'In practice', 'Calendar of a new chief investment officer', T`
<ol class="steps">
<li><b>Four weeks before</b><span class="who">CIO, chair</span><p>One page: what is success after 100 days, after one year? What may I decide alone?</p></li>
<li><b>Day 1</b><span class="who">CIO</span><p>Meet the team. Say what will <b>not</b> change in the next 60 days.</p></li>
<li><b>Day 2 to 5</b><span class="who">CIO, operations</span><p>Cash for 90 days, capital calls, collateral, signing powers.</p></li>
<li><b>Day 6 to 30</b><span class="who">CIO</span><p>One hour with each person, same three questions: what works, what does not, what should I know?</p></li>
<li><b>Day 31 to 60</b><span class="who">team</span><p>Policy, process, fees, operations: compare target with reality; list of gaps with traffic lights.</p></li>
<li><b>Every two weeks</b><span class="who">CIO</span><p>Short written message to the chair, even if there is nothing new.</p></li>
<li><b>Day 61 to 90</b><span class="who">CIO, analysts</span><p>Meetings with managers, the largest first; plan for 12 months.</p></li>
<li><b>Day 100</b><span class="who">board</span><p>Approve the plan, set milestones, agree the next review.</p></li>
</ol>`],
    ],
    deals: {
      co: { w: 740, h: 270, aria: 'Roles in an institution', nodes: { B: { x: 95, y: 65, label: 'Board', sub: 'policy, supervision', kind: 'me', w: 145 }, I: { x: 380, y: 65, label: 'Committee', sub: 'large investments', kind: 'bank', w: 140 }, C: { x: 380, y: 205, label: 'CIO and team', sub: 'propose, implement', kind: 'bank', w: 150 }, M: { x: 645, y: 205, label: 'Managers', sub: 'invest', kind: 'mkt', w: 120 }, A: { x: 95, y: 205, label: 'Audit, risk', sub: 'independent', kind: 'mkt', w: 130 } }, edges: [{ from: 'B', to: 'I', label: 'powers', color: 'c1' }, { from: 'I', to: 'C', label: 'approval', color: 'c1', lane: 1 }, { from: 'C', to: 'I', label: 'proposal', color: 'c4', lane: 1 }, { from: 'C', to: 'M', label: 'mandates', color: 'c1' }, { from: 'A', to: 'B', label: 'reports directly', color: 'c2' }], caption: 'Audit and risk report directly to the board, bypassing those whom they supervise.' },
    },
    viz: { vizWait, vizDoc, vizFees, vizCase, vizAuth, vizBand, vizQuick, vizSwap, vizPlan, vizMeet },
    qa: [
      ['Describe the three most important steps of the first 30 days, and justify them.', 'A map of documents including cash, contracts and deadlines, because a missed capital call or notice period causes immediate damage. Conversations with board, team and advisers, because actual expectations and unwritten knowledge appear only there. A check for operational dangers, such as missing segregation of duties, since these cannot wait. Changes of managers or strategy are not among them.', ['deadlines and liquidity', 'conversations', 'operational dangers']],
      ['What should the first presentation to the board contain?', 'A short overview of portfolio and risk, deviations from the investment policy, operational gaps in order of urgency, proposals with a responsible person and date, and open questions with a date for the answer. The chair should know the contents in advance. A major restructuring should not appear without prior discussion.', ['state', 'gaps and deviations', 'proposals with dates', 'no surprises']],
      ['On day 10 the new officer wants to dismiss a weak hedge fund. Do you agree?', 'Usually not. The officer does not yet know the reason for the selection, the terms of notice, or the role in the portfolio, for example as protection. The change costs money, and past weak performance is a poor predictor. It is different if there is suspicion of fraud or an operational danger: then immediate action is required.', ['role unknown', 'costs', 'exception: fraud']],
      ['Why should audit and risk report directly to the board?', 'If they reported only to the officer whose decisions they check, unpleasant findings might be softened or withheld. The direct route protects their independence and gives the board a second source of information. For a new officer it is also a protection: inherited problems are recorded independently.', ['independence', 'second source', 'documenting inherited problems']],
      ['An inherited portfolio exceeds the limit for illiquid assets. What do you do?', 'Report the breach immediately and determine cause and size. An immediate sale at a high discount is rarely sensible. Rather ask the board for a temporary waiver, stop new commitments, model the return to the range under several scenarios, and examine whether the limit and the procedure after a breach are sensibly regulated in the policy.', ['report', 'waiver and path back', 'stop commitments']],
    ],
    probs: [
      ['Costs (3 points)', 'Assets of 4 billion: 45% shares at 0.15%, 30% bonds at 0.10%, 25% alternatives at 2.25%. Total cost, and share of alternatives in it?', [
        ['Weighted', T`$$0.0675\% + 0.03\% + 0.5625\% = 0.66\%$$`],
        ['Amount', T`$$26.4\ \text{million}$$`],
        ['Alternatives', T`$$0.5625/0.66 = 85\%$$`]]],
      ['Replacing a manager (3 points)', 'Mandate of 150 million, cost of the change 1.2%, hoped-for improvement of 0.6% a year with a probability of 60%. Payback?', [
        ['Cost', T`$$1.8\ \text{million}$$`],
        ['Expected benefit', T`$$0.9\cdot 0.6 = 0.54$$`],
        ['Payback', T`$$3.3\ \text{years (as hoped: } 2.0)$$`]]],
      ['Breached limit (4 points)', 'Alternatives: limit 25%, actual 28% of 4 billion. Excess? Cost of a sale at a discount of 12%? By how much must the other assets grow for the share to fall to 25% with unchanged alternatives?', [
        ['Excess', T`$$120\ \text{million}$$`],
        ['Discount', T`$$14.4\ \text{million}$$`],
        ['Required total', T`$$1{,}120/0.25 = 4{,}480$$`],
        ['Growth of the others', T`$$480/2{,}880 = 16.7\%$$`]]],
      ['Value of waiting (4 points)', 'Replacing is right with a probability of 55%: benefit 6, damage 5 million. In 60 days a signal with 85% quality arrives; waiting costs 0.4. Compare.', [
        ['Now', T`$$0.55\cdot 6 - 0.45\cdot 5 = 1.05$$`],
        ['Positive signal', T`$$0.55\cdot 0.85\cdot 6 - 0.45\cdot 0.15\cdot 5 = 2.47$$`],
        ['Negative signal', T`$$0.55\cdot 0.15\cdot 6 - 0.45\cdot 0.85\cdot 5 \lt 0\ \Rightarrow\ \text{do not replace: } 0$$`],
        ['Waiting', T`$$2.47 - 0.4 = 2.07 \gt 1.05$$`]]],
      ['Meetings (2 points)', 'The 12 largest of 40 managers hold 68% of the assets. Two meetings a week. How many weeks for 68%, how many for all?', [
        ["68%", T`$$6\ \text{weeks}$$`],
        ['All', T`$$20\ \text{weeks: more than 100 days}$$`]]],
    ],
    vignette: '<p><b>Case.</b> <b>Ines Falk</b> becomes chief investment officer of the university foundation <b>Marlowe</b> (3 billion). In week one she learns:</p><p>(1) Capital calls of 60 million are due in the next 30 days; 35 million are available in cash, the remainder is in shares that can be sold within three days. (2) Private equity amounts to 34%, the limit is 30%. (3) A single employee enters and approves payments. (4) A macro hedge fund with 90 million has lost 4% a year for three years; nobody knows why it was selected. (5) Costs: shares 50% of assets at 0.2%, bonds 16% at 0.1%, private equity 34% at 2.5%.</p><p>A board member urges: “Show strength, throw out the hedge fund by Friday.” The change would cost 1% of the mandate.</p>',
    mcq: [
      ['What does Falk do first?', ['provide 25 million for the capital calls', 'dismiss the hedge fund', 'design a new strategic allocation', 'meet all managers'], 0, 'Default on a call causes immediate damage.'],
      ['Item (3) is:', ['an operational danger that is eliminated immediately', 'a matter for day 90', 'usual for a foundation', 'relevant for returns only'], 0, 'Segregation of duties.'],
      ['Private equity exceeds the limit by:', ['120 million', '40 million', '1,020 million', '90 million'], 0, '4% · 3 billion.'],
      ['The suitable reaction to (2):', ['report, ask for a temporary waiver, present a path back', 'sell at any price', 'remain silent until the first presentation', 'raise the limit herself'], 0, 'Selling under pressure would bring discounts. The board has to know about the breach and decides on a temporary exception with a plan.'],
      ['Total cost of the foundation:', ['0.97%', '0.85%', '2.80%', '0.93%'], 0, '0.10 + 0.016 + 0.85.'],
      ['Share of private equity in the costs:', ['about 88%', '34%', 'about 50%', 'about 97%'], 0, '0.85 / 0.966.'],
      ['The hedge fund should:', ['first be examined for its role in the portfolio', 'be dismissed because of three weak years', 'be doubled', 'be ignored for good'], 0, 'Chesterton’s fence.'],
      ['Dismissing it would cost:', ['0.9 million', '9 million', '3.6 million', '0.09 million'], 0, '1% · 90.'],
      ['If instead the auditor reported falsified valuations at the hedge fund:', ['she would have to act immediately', 'the 60-day rule would apply', 'the board would not have to know', 'the fund would have to be increased'], 0, 'The time for getting to know everything applies to ordinary matters. With suspected fraud, investors’ money has to be protected at once.'],
      ['A suitable quick win would be:', ['a calendar of all capital calls and deadlines', 'replacing the team', 'selling all private equity', 'buying derivatives'], 0, 'It is quick, costs nothing and prevents a real danger, namely the shortage of the next 30 days.'],
      ['By how much would the other assets have to grow for private equity to fall to 30%?', ['about 20%', 'about 4%', 'about 13%', 'about 34%'], 0, '1,020 / 0.3 = 3,400; 400 / 1,980.'],
      ['The first presentation should contain:', ['deviations, gaps, proposals with dates and open questions', 'only successes', 'a surprise restructuring', 'criticism of the predecessor'], 0, 'The board needs an honest picture and concrete steps. Credibility arises because open questions are named too.'],
    ],
    sum: {
      formulas: [['act now', 'cost of delay > value of information', ''], ['payback of a change', T`$\dfrac{\text{cost}}{\text{improvement}\times\text{probability}}$`, 'in years'], ['breached limit', T`$A/L - 1$`, 'required growth of total assets'], ['weighted cost', T`$\sum w_i k_i$`, '']],
      mistakes: [['Quick action = leadership.', 'Often only a signal.'], ['Weak manager: out.', 'First find the role.'], ['Breaches of the predecessor are not my problem.', 'Report on the day of discovery.'], ['No news: no message.', 'Regular reports create trust.']],
      terms: [['CIO', 'chief investment officer'], ['policy', 'written investment rules'], ['quick win', 'small visible improvement'], ['waiver', 'temporary permission'], ['segregation of duties', 'four-eyes principle'], ['decision matrix', 'who proposes, approves, implements'], ['side letter', 'special agreement']],
      goals: [['Diagnosis', '<a href="#co-diag">Part 1</a>, T1, P1'], ['Governance', '<a href="#co-gov">Part 2</a>, T4, T5, P3'], ['Quick wins', '<a href="#co-quick">Part 3</a>, T3, P2, P4'], ['Plan', '<a href="#co-plan">Part 4</a>, T2, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2et/nlp">From ELIZA to ChatGPT</a>. Next: <a href="#/caia2et/liqpremium">The Liquidity Premium</a>.',
    },
    defs: { A: ['Alternatives', 'present value'], L: ['Limit × total assets', 'permitted amount'], w: ['Weight of an asset class', ''], k: ['Cost rate of an asset class', ''] },
    symbols: [['A', 'A'], ['L', 'L'], ['w_i', 'w'], ['k_i', 'k']],
    terms: [['capital call', 'Demand to pay in committed money.'], ['collateral', 'Security for a debt or derivative.'], ['benchmark', 'Yardstick for comparison.'], ['mandate', 'Contract to manage money according to given rules.'], ['notice period', 'Time between giving notice and the end of a contract.'], ['custody', 'Safekeeping of securities.']],
  });
})();
