/* CAIA Level II · Emerging Topics · Quantum Computing for Investors (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));
  const dur = s => (s < 1e-3 ? `${n0(s * 1e6)} microseconds` : s < 1 ? `${n0(s * 1000)} milliseconds` : s < 120 ? `${n1(s)} seconds` : s < 7200 ? `${n0(s / 60)} minutes` : s < 172800 ? `${n1(s / 3600)} hours` : s < 6.3e7 ? `${n0(s / 86400)} days` : `${n0(s / 31557600)} years`);
  const big = x => (x < 1e6 ? n0(x) : x < 1e9 ? `${n1(x / 1e6)} million` : x < 1e12 ? `${n1(x / 1e9)} billion` : x < 1e15 ? `${n1(x / 1e12)} trillion` : `10 to the power of ${n0(Math.log10(x))}`);

  function vizQubit(root) {
    const f = frame(root, 'Measuring a qubit', 'Turn the qubit, then measure it repeatedly.');
    const a = slider(f.ctr, { label: 'Angle (0°: certainly 0, 90°: certainly 1)', min: 0, max: 90, step: 1, value: 50, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Number of measurements', min: 1, max: 1000, step: 1, value: 100, format: n0 }, upd);
    let sd = 5; button(f, 'Measure again', () => { sd++; upd(); });
    function upd() {
      const t = a.value * Math.PI / 180, A = Math.cos(t), B = Math.sin(t), p = B * B, R = rng(sd * 97), k = Array.from({ length: n.value }, () => (R() < p ? 1 : 0)).reduce((u, x) => u + x, 0);
      f.plot.innerHTML = bars([{ label: 'Probability of 0', off: 0, w: 100 * A * A, color: MUTED, text: p0(A * A) }, { label: 'Probability of 1', off: 0, w: 100 * p, color: C1, text: p0(p) }, { label: 'Measured: 1', off: 0, w: 100 * k / n.value, color: C2, text: p0(k / n.value) }]);
      f.out.innerHTML = `<span>${k} times 1, ${n.value - k} times 0</span><span>Expected: <b>${n0(p * n.value)}</b> times 1</span>`;
      explain(f.calc, [
        ['Amplitudes:', T`\alpha = ${F(A, 2)},\quad \beta = ${F(B, 2)}`],
        ['Probabilities are their squares:', T`\alpha^2 + \beta^2 = ${F(A * A, 2)} + ${F(B * B, 2)} = 1`],
        ['A single measurement gives only 0 or 1, and afterwards the original state is lost. To learn the probability, one must prepare and measure the qubit again and again. The result of a quantum computer is thus a sample and not a table with all answers.', null],
      ]);
    }
    upd();
  }

  function vizState(root) {
    const f = frame(root, 'Why ordinary computers cannot keep up', 'Memory needed to describe the state of n qubits completely.');
    const n = slider(f.ctr, { label: 'Number of qubits', min: 1, max: 100, step: 1, value: 40, format: n0 }, upd);
    function upd() {
      const L = x => x * Math.log10(2) + Math.log10(16), b = 10 ** L(n.value), nm = b < 1e3 ? `${n0(b)} bytes` : b < 1e6 ? `${n1(b / 1e3)} kilobytes` : b < 1e9 ? `${n1(b / 1e6)} megabytes` : b < 1e12 ? `${n1(b / 1e9)} gigabytes` : b < 1e15 ? `${n1(b / 1e12)} terabytes` : b < 1e18 ? `${n1(b / 1e15)} petabytes` : `${big(b / 1e18)} exabytes`;
      draw(f.plot, { height: 190, x: { domain: [1, 100], label: 'Qubits', format: n0 }, y: { domain: [0, 33], label: 'Bytes (number of digits)', format: n0 }, series: [{ type: 'line', data: [[1, L(1)], [100, L(100)]], color: C1, width: 3 }, { type: 'hline', value: 10.2, color: MUTED }, { type: 'hline', value: 16, color: C4 }, { type: 'points', data: [[n.value, L(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Numbers: <b>${big(2 ** n.value)}</b></span><span>Memory: <b>${nm}</b></span><span>${L(n.value) < 10.2 ? 'Fits into a laptop' : L(n.value) < 16 ? 'Needs a supercomputer' : 'No longer possible exactly'}</span>`;
      explain(f.calc, [
        ['Amplitudes:', T`2^{${n.value}} \approx 10^{${F(n.value * Math.log10(2), 1)}}`],
        ['Every additional qubit doubles the effort (16 bytes per number; lines: 16 gigabytes and 10 petabytes). But caution: size of the state does not mean computing power. A measurement of n qubits produces only n bits.', null],
      ]);
    }
    upd();
  }

  function vizGrover(root) {
    const f = frame(root, 'Amplifying the right answer', 'Grover search: one correct entry among N. Interference raises its probability step by step, up to a peak.');
    const n = slider(f.ctr, { label: 'Entries N', min: 4, max: 1000, step: 4, value: 100, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Steps', min: 0, max: 50, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const t = Math.asin(1 / Math.sqrt(n.value)), Q = x => Math.sin((2 * x + 1) * t) ** 2, X = Array.from({ length: 51 }, (_, i) => i), op = Math.max(0, Math.round(Math.PI / (4 * t) - 0.5));
      draw(f.plot, { height: 200, x: { domain: [0, 50], label: 'Steps', format: n0 }, y: { domain: [0, 1.03], label: 'Probability of the right answer', format: p0 }, legend: [{ label: 'quantum', color: C1 }, { label: 'trying one by one', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, Q(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, Math.min(1, x / n.value)]), color: MUTED, dash: true, width: 2.4 }, { type: 'points', data: [[k.value, Q(k.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>After ${k.value} steps: <b>${p0(Q(k.value))}</b></span><span>Best number of steps: <b>${op}</b></span><span>Classical on average: <b>${n0((n.value + 1) / 2)}</b> attempts</span>`;
      explain(f.calc, [
        ['Best number:', T`\approx\frac{\pi}{4}\sqrt{${n.value}} = ${F(Math.PI / 4 * Math.sqrt(n.value), 1)}`],
        ['With zero steps the machine “has” all answers simultaneously, and yet a measurement hits the right one only with probability 1/N. Only interference helps. And whoever continues for too long loses again: the probability falls after the peak.', null],
      ]);
    }
    upd();
  }

  function vizMc(root) {
    const f = frame(root, 'Fewer steps, but slower ones', 'Monte Carlo simulation: time until a given accuracy is reached.');
    const e = slider(f.ctr, { label: 'Accuracy: number of decimal places', min: 1, max: 7, step: 0.5, value: 3, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Classical: runs per second (power of ten)', min: 4, max: 12, step: 0.5, value: 6, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Quantum: queries per second (power of ten)', min: 0, max: 8, step: 0.5, value: 2, format: n1 }, upd);
    function upd() {
      const X = linspace(1, 7, 30), be = a.value - b.value, cl = 2 * e.value - a.value, qu = e.value - b.value, ys = [2 - a.value, 14 - a.value, 1 - b.value, 7 - b.value];
      draw(f.plot, { height: 210, x: { domain: [1, 7], label: 'Decimal places of accuracy', format: n0 }, y: { domain: [Math.min(...ys), Math.max(...ys)], label: 'Seconds (power of ten)', format: n0 }, legend: [{ label: 'classical', color: C2 }, { label: 'quantum', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, 2 * x - a.value]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, x - b.value]), color: C1, width: 3 }, ...(be > 1 && be < 7 ? [{ type: 'vline', value: be, color: MUTED }] : []), { type: 'points', data: [[e.value, cl]], color: C2, r: 6 }, { type: 'points', data: [[e.value, qu]], color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Classical: <b>${dur(10 ** cl)}</b></span><span>Quantum: <b>${dur(10 ** qu)}</b></span><span>Quantum wins from <b>${n1(Math.max(0, be))}</b> decimal places</span>`;
      explain(f.calc, [
        ['Classical runs:', T`1/\varepsilon^2 = 10^{${F(2 * e.value, 1)}}`],
        ['Quantum queries:', T`1/\varepsilon = 10^{${F(e.value, 1)}}`],
        ['Break-even:', T`\log_{10}\frac{10^{${F(a.value, 1)}}}{10^{${F(b.value, 1)}}} = ${F(be, 1)}\ \text{decimal places}`],
        ['The saving in steps is mathematically proven. But error-corrected operations are much slower, and classical runs can be distributed over thousands of processors. For a bank three to four places are sufficient. Constant factors are neglected.', null],
      ]);
    }
    upd();
  }

  function vizNoise(root) {
    const f = frame(root, 'Why today’s machines are not enough', 'Probability that a calculation finishes without any error.');
    const e = slider(f.ctr, { label: 'Error per operation (negative power of ten)', min: 2, max: 10, step: 0.25, value: 3, format: x => `1 in ${big(10 ** x)}` }, upd);
    const g = slider(f.ctr, { label: 'Number of operations (power of ten)', min: 1, max: 12, step: 0.25, value: 3.5, format: x => big(10 ** x) }, upd);
    function upd() {
      const Q = x => Math.exp(-(10 ** (x - e.value))), X = linspace(1, 12, 80), y = Q(g.value);
      draw(f.plot, { height: 190, x: { domain: [1, 12], label: 'Operations (power of ten)', format: n0 }, y: { domain: [0, 1.03], label: 'Without error', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, Q(x)]), color: C1, width: 3 }, { type: 'points', data: [[g.value, y]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Without error: <b>${p1(y)}</b></span><span>Half of all attempts still succeed with <b>${big(Math.LN2 * 10 ** e.value)}</b> operations</span>`;
      explain(f.calc, [
        ['Probability:', T`(1 - 10^{-${F(e.value, 2)}})^{10^{${F(g.value, 2)}}} \approx ${P(y, 1)}`],
        ['Good machines of today have about one error in 1,000 to 10,000 operations. Useful financial calculations and the breaking of keys require billions. This gap cannot be closed with better hardware alone; it needs error correction.', null],
      ]);
    }
    upd();
  }

  function vizEcc(root) {
    const f = frame(root, 'Many bad qubits make one good one', 'Error correction (surface code, rule of thumb). Threshold: 1% error per operation.');
    const p = slider(f.ctr, { label: 'Physical error rate', min: 0.0005, max: 0.012, step: 0.0005, value: 0.002, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Code distance d', min: 3, max: 41, step: 2, value: 15, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Logical qubits needed', min: 10, max: 2000, step: 10, value: 1000, format: n0 }, upd);
    function upd() {
      const E = x => Math.log10(0.1) + (x + 1) / 2 * Math.log10(p.value / 0.01), X = Array.from({ length: 20 }, (_, i) => 3 + 2 * i), q = 2 * d.value ** 2, ys = X.map(E);
      draw(f.plot, { height: 200, x: { domain: [3, 41], label: 'Code distance', format: n0 }, y: { domain: [Math.min(-2, ...ys), Math.max(0.5, ...ys)], label: 'Logical error (power of ten)', format: n0 }, series: [{ type: 'line', data: X.map((x, i) => [x, ys[i]]), color: C1, width: 3 }, { type: 'hline', value: -10, color: C4 }, { type: 'points', data: [[d.value, E(d.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Physical per logical qubit: <b>${n0(q)}</b></span><span>Entire machine: <b>${big(q * l.value)}</b> physical qubits</span><span>${p.value >= 0.01 ? '<b>Above the threshold: correction makes it worse</b>' : `Logical error: 1 in ${big(10 ** -E(d.value))}`}</span>`;
      explain(f.calc, [
        ['Logical error:', T`0.1\cdot\left(\frac{${P(p.value, 2)}}{1\%}\right)^{${(d.value + 1) / 2}} \approx 10^{${F(E(d.value), 1)}}`],
        ['Physical qubits:', T`2d^2 = 2\cdot ${d.value}^2 = ${F(q, 0)}`],
        ['Hence “we have 1,000 qubits” says little. The question is: how many <b>logical</b> ones? Below the threshold more qubits help, above it more qubits mean more errors.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'A better optimum of wrong numbers', 'Portfolio selection: gain through perfect optimisation compared with loss through estimation error.');
    const g = slider(f.ctr, { label: 'Gap of the classical solver to the optimum', min: 0, max: 0.02, step: 0.0005, value: 0.001, format: p2 }, upd);
    const y = slider(f.ctr, { label: 'Years of data for estimating returns', min: 2, max: 60, step: 1, value: 10, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Number of assets', min: 2, max: 50, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const L = Y => n.value / (2 * 5 * Y), X = linspace(2, 60, 60), l = L(y.value);
      draw(f.plot, { height: 200, x: { domain: [2, 60], label: 'Years of data', format: n0 }, y: { domain: [0, Math.max(L(2), g.value) * 1.05], label: 'Loss of utility a year', format: p0 }, legend: [{ label: 'estimation error', color: C2 }, { label: 'imperfect solver', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, L(x)]), color: C2, width: 3 }, { type: 'hline', value: g.value, color: C1 }, { type: 'points', data: [[y.value, l]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Loss through estimation error: <b>${p1(l)}</b> a year</span><span>Through the solver: <b>${p2(g.value)}</b></span><span>${l > g.value ? `Data matter <b>${g.value > 0 ? n0(l / g.value) + ' times' : 'incomparably'}</b> more` : 'Here the solver matters more'}</span>`;
      explain(f.calc, [
        ['Expected loss of an investor with risk aversion of 5 who optimises with estimated averages:', T`\frac{N}{2\cdot 5\cdot T} = \frac{${n.value}}{2\cdot 5\cdot ${y.value}} = ${P(l, 1)}`],
        ['Even a perfect quantum optimiser would find only the best portfolio for wrong inputs. Its benefit is more likely in problems with exact data and very many combinations: routes, settlement of payments, allocation of collateral.', null],
      ]);
    }
    upd();
  }

  function vizMosca(root) {
    const f = frame(root, 'Are we already too late?', 'Mosca’s rule: x + y > z means danger.');
    const x = slider(f.ctr, { label: 'x: data must stay secret (years)', min: 0, max: 40, step: 1, value: 15, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'y: time for the changeover (years)', min: 1, max: 15, step: 1, value: 6, format: n0 }, upd);
    const z = slider(f.ctr, { label: 'z: years until a machine can break keys', min: 3, max: 40, step: 1, value: 14, format: n0 }, upd);
    function upd() {
      const m = Math.max(x.value + y.value, z.value), gap = x.value + y.value - z.value;
      f.plot.innerHTML = bars([{ label: 'Changeover (y)', off: 0, w: 100 * y.value / m, color: C4, text: `${y.value}` }, { label: 'Secrecy (x)', off: 100 * y.value / m, w: 100 * x.value / m, color: C1, text: `${x.value}` }, { label: 'Until the attack (z)', off: 0, w: 100 * z.value / m, color: C2, text: `${z.value}` }]);
      f.out.innerHTML = `<span>${gap > 0 ? `<b>Danger:</b> data are readable for <b>${gap}</b> ${gap === 1 ? 'year' : 'years'} too long` : `In time: reserve of <b>${-gap}</b> years`}</span><span>The changeover should ${z.value - x.value - y.value < 0 ? `have begun <b>${gap}</b> ${gap === 1 ? 'year' : 'years'} ago` : `begin within <b>${-gap}</b> years`}</span>`;
      explain(f.calc, [
        ['Rule:', T`${x.value} + ${y.value} = ${x.value + y.value}\ ${gap > 0 ? '\\gt' : '\\le'}\ ${z.value}`],
        ['The last document encrypted by the old method is written on the day before the changeover ends and must remain secret for x more years. Attackers can record it today and read it later. For this reason the danger begins long before the machine exists.', null],
      ]);
    }
    upd();
  }

  function vizInv(root) {
    const f = frame(root, 'What if it takes ten years longer?', 'Investment in a quantum company: success, date and dilution.');
    const p = slider(f.ctr, { label: 'Probability of success', min: 0.02, max: 0.6, step: 0.01, value: 0.15, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Multiple if successful, before dilution', min: 5, max: 200, step: 5, value: 60, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Years until success', min: 3, max: 25, step: 1, value: 8, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Dilution by a financing round every two years', min: 0, max: 0.4, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const M = y => p.value * m.value * (1 - d.value) ** (y / 2), R = y => M(y) ** (1 / y) - 1, X = linspace(3, 25, 50), Y = X.map(R);
      draw(f.plot, { height: 190, x: { domain: [3, 25], label: 'Years until success', format: n0 }, y: { domain: [Math.min(0, ...Y) - 0.02, Math.max(0.1, ...Y) * 1.05], label: 'Expected return a year', format: p0 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'hline', value: 0.2, color: MUTED }, { type: 'points', data: [[t.value, R(t.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Expected multiple: <b>${n1(M(t.value))}</b></span><span>Return: <b>${p1(R(t.value))}</b> a year</span><span>Ten years later: <b>${p1(R(t.value + 10))}</b></span>`;
      explain(f.calc, [
        ['Expected multiple:', T`${F(p.value, 2)}\cdot ${m.value}\cdot ${F(1 - d.value, 2)}^{${F(t.value / 2, 1)}} = ${F(M(t.value), 2)}`],
        ['Being right about the technology is not enough: whoever is ten years early may be right and still lose money, since each additional round dilutes the share. A fund with a ten-year term cannot wait either. Line: 20% as a typical requirement for such risk.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Correct or a myth?', 'Assess each statement.', [
    ['A quantum computer tries all solutions simultaneously and reads out the best.', 1, 'Part 1', 'A measurement gives one result only.'],
    ['For searching, the speed-up is quadratic.', 0, 'Part 2', ''],
    ['Quantum computers will replace ordinary computers in offices.', 1, 'Part 2', 'They help with a few special tasks.'],
    ['Data stolen today can be decrypted later.', 0, 'Part 4', ''],
    ['A thousand physical qubits are a thousand reliable qubits.', 1, 'Part 2', ''],
    ['For optimisation with today’s machines no general advantage has been proven.', 0, 'Part 3', ''],
    ['New encryption methods against quantum attacks need a quantum computer.', 1, 'Part 4', 'They run on ordinary computers.'],
  ], ['Correct', 'Myth']);

  KT.chapter({
    id: 'caia2et/quantum', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'Quantum Computing for Investors',
    lead: 'It is supposed to optimise portfolios, price options and break every password. Little of it works today. Nevertheless there is one point where investors must act now, although the machine does not exist yet. This chapter separates what is proven, what is hoped for and what is urgent, without any previous knowledge of physics.',
    tex: T`\frac{1}{\htmlClass{c-prem}{\varepsilon^2}} \to \frac{1}{\htmlClass{c-beta}{\varepsilon}}`,
    legend: [['c-beta', 'quantum steps'], ['c-prem', 'classical steps']],
    story: [
      ['qc-qub', '<circle cx="60" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="4"/><ellipse cx="60" cy="32" rx="25" ry="8" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M60 32 L76 15" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="76" cy="15" r="5" fill="var(--hero-accent)"/>', 'Qubits', 'Between 0 and 1'],
      ['qc-spe', '<path d="M12 56 C40 54 70 40 84 6" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 56 L108 34" stroke="var(--hero-accent)" stroke-width="5"/>', 'Speed-up', 'Exponential, quadratic or none'],
      ['qc-opt', '<path d="M10 20 C24 60 34 60 44 34 C54 10 62 60 76 54 C90 48 96 14 110 12" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="72" cy="55" r="6" fill="var(--hero-accent)"/>', 'Optimisation and Monte Carlo', 'Promises for finance'],
      ['qc-sec', '<rect x="34" y="28" width="52" height="30" rx="5" fill="none" stroke="currentColor" stroke-width="5"/><path d="M46 28 V20 A14 14 0 0 1 74 20" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 36 V50" stroke="var(--hero-accent)" stroke-width="6"/>', 'Security', 'Collect today, read tomorrow'],
    ],
    secs: [
      ['qc-theory', '0. Theory', 'Where does the power come from?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Bit</b><p>0 or 1.</p></div>
<div><b>Qubit</b><p>A combination of 0 and 1 until it is measured; then it is one of the two.</p></div>
<div><b>Amplitude</b><p>Number (also negative or complex) whose square is a probability.</p></div>
<div><b>Superposition</b><p>State containing several possibilities at once.</p></div>
<div><b>Entanglement</b><p>Several qubits have a joint state that cannot be described individually.</p></div>
<div><b>Interference</b><p>Amplitudes amplify or cancel each other.</p></div>
<div><b>Decoherence</b><p>The environment destroys the sensitive state.</p></div>
<div><b>Quantum advantage</b><p>Better than the best known classical method for a specific task.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1981 the physicist Richard Feynman complained that nature could not be simulated with ordinary computers, since nature is quantum mechanical; so one should build a computer that is as well. It remained a curiosity until 1994, when Peter Shor showed that such a machine could factorise large numbers and thus break the encryption of the internet. Suddenly intelligence services were interested. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: making wrong answers cancel each other</h3>
<p>The state of n qubits is described by 2ⁿ numbers. This sounds like infinite computing power, but a measurement gives only <b>one</b> result. The trick of an algorithm is to steer amplitudes so that wrong answers cancel each other and right ones are amplified, like waves in water. Such a trick is known for a few tasks only.</p>
<table class="t"><thead><tr><th>Speed-up</th><th>Example</th><th>Meaning</th></tr></thead><tbody>
<tr><td><b>Exponential</b></td><td>factorising (Shor), simulation of molecules</td><td>impossible becomes possible</td></tr>
<tr><td><b>Quadratic</b></td><td>searching (Grover), Monte Carlo</td><td>N steps become √N; a slower machine may use this up</td></tr>
<tr><td><b>Unproven</b></td><td>optimisation (QAOA, VQE), machine learning</td><td>hope and research</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Error correction will succeed on a large scale.</b> An engineering question with an uncertain date.</p>
<p><b>2. Classical methods stand still.</b> They do not: several announced advantages were later caught up by better ordinary algorithms.</p>
<p><b>3. Data can be loaded quickly.</b> Loading a large table into a quantum state may take longer than the calculation saves.</p>
<p><b>4. Factorising is difficult for ordinary computers.</b> Today’s encryption rests on this; it has never been proven.</p>
</div>`],
      ['qc-qub', '1. Qubits', 'Between 0 and 1', T`
<viz vizQubit>
<div class="fgrid"><div class="fcard"><span class="flabel">Qubit</span>$$|\psi\rangle = \alpha|0\rangle + \beta|1\rangle,\quad |\alpha|^2 + |\beta|^2 = 1$$</div></div>
<viz vizState>
<h3>How are qubits built?</h3>
<table class="t"><thead><tr><th>Technology</th><th>Strength</th><th>Weakness</th></tr></thead><tbody>
<tr><td>superconducting circuits</td><td>fast</td><td>extreme cold, short lifetime of the state</td></tr>
<tr><td>trapped ions</td><td>very accurate</td><td>slow, difficult to enlarge</td></tr>
<tr><td>neutral atoms</td><td>many qubits</td><td>slow operations</td></tr>
<tr><td>photons</td><td>room temperature, transport</td><td>loss of particles</td></tr>
</tbody></table>
<p>For investors this means: nobody knows which technology will win. A single bet is a bet on physics <b>and</b> on the design.</p>
<viz vizCase>`],
      ['qc-spe', '2. Speed-up', 'Exponential, quadratic or none', T`
<viz vizGrover>
<h3>The enemy is called noise</h3>
<viz vizNoise>
<viz vizEcc>
<p>Today’s machines belong to the <b>NISQ</b> era: noisy, of medium size. A <b>fault-tolerant</b> machine with thousands of logical qubits does not yet exist. Estimates of the physical qubits needed to break an RSA key of 2,048 bits have fallen from about 20 million (2019) to less than one million (2025), thanks to better algorithms.</p>`],
      ['qc-opt', '3. Optimisation and Monte Carlo', 'Promises for finance', T`
<table class="t"><thead><tr><th>Algorithm</th><th>For what?</th><th>State</th></tr></thead><tbody>
<tr><td>VQE, QAOA</td><td>portfolio selection, combinatorial problems</td><td>hybrid of quantum and ordinary computer; advantage <b>not proven</b></td></tr>
<tr><td>Quantum Monte Carlo (amplitude estimation)</td><td>pricing, VaR</td><td>speed-up proven mathematically; needs a fault-tolerant machine</td></tr>
<tr><td>Quantum machine learning</td><td>classification, signs of fraud</td><td>loading the data is the bottleneck</td></tr>
<tr><td>Quantum annealing</td><td>optimisation with special hardware</td><td>available, but no general advantage shown</td></tr>
</tbody></table>
<viz vizMc>
<div class="fgrid"><div class="fcard"><span class="flabel">Classical</span>$$\varepsilon = \frac{\sigma}{\sqrt N}\ \Rightarrow\ N = \frac{\sigma^2}{\varepsilon^2}$$</div><div class="fcard"><span class="flabel">Quantum (order of magnitude)</span>$$\varepsilon \approx \frac{\sigma}{M}\ \Rightarrow\ M \approx \frac{\sigma}{\varepsilon}$$</div></div>
<viz vizOpt>
<h3>Investing in quantum companies</h3>
<viz vizInv>
<p>General rules for such investments: <a href="#/caia1pe/venture">Venture Capital</a>.</p>`],
      ['qc-sec', '4. Security', 'Collect today, read tomorrow', T`
<deal qc>
<table class="t"><thead><tr><th>Encryption</th><th>Used for</th><th>Danger</th></tr></thead><tbody>
<tr><td>RSA, elliptic curves</td><td>exchange of keys, signatures, websites, cryptocurrencies</td><td>broken by Shor’s algorithm</td></tr>
<tr><td>AES (symmetric)</td><td>stored data, connections</td><td>only weakened by Grover; a longer key is enough</td></tr>
<tr><td>new procedures (e.g. lattices)</td><td>replacement for RSA</td><td>no attack known, but younger and less tested</td></tr>
</tbody></table>
<viz vizMosca>
<p>In August 2024 the American standards institute NIST published the first three standards for encryption resistant to quantum computers. According to its transition plan (draft), RSA and elliptic curves of today’s usual strength are to be considered obsolete after 2030 and no longer permitted after 2035.</p>
<h3>Why digital assets are particularly affected</h3>
<p>Whoever derives the private key from the public one can dispose of the coins. Addresses whose public key is already visible on the blockchain are at risk first. A changeover requires the agreement of the whole network. Basics: <a href="#/caia2vc/crypto">Crypto assets</a>.</p>`],
      ['qc-prac', 'In practice', 'Two lists: what now, what later?', T`
<ol class="steps">
<li><b>Inventory of encryption</b><span class="who">IT security</span><p>Where are RSA and elliptic curves used? Also in purchased software and devices.</p></li>
<li><b>Lifetime of data</b><span class="who">data protection</span><p>Which data must remain secret for more than ten years? Pension, health and contract data first.</p></li>
<li><b>Plan by Mosca’s rule</b><span class="who">risk</span><p>x + y against several assumptions for z, not only against the most convenient one.</p></li>
<li><b>Suppliers</b><span class="who">purchasing</span><p>Require a changeover plan in new contracts; ask custodians and administrators.</p></li>
<li><b>Hybrid transition</b><span class="who">IT security</span><p>Old and new procedures side by side, until the new ones have proven themselves.</p></li>
<li><b>Due diligence for investments</b><span class="who">analyst</span><p>Does the portfolio company have an inventory? This will become a standard question.</p></li>
<li><b>Examine quantum offers</b><span class="who">quant team</span><p>Compared with the best classical method, with total running time and real data.</p></li>
<li><b>Observe</b><span class="who">research</span><p>Once a year: number of logical qubits, error rates, new algorithms.</p></li>
</ol>`],
    ],
    deals: {
      qc: { w: 740, h: 170, aria: 'Harvest now, decrypt later', nodes: { A: { x: 90, y: 70, label: 'Institution', sub: 'sends today', kind: 'me', w: 125 }, S: { x: 370, y: 70, label: 'Attacker', sub: 'stores for years', kind: 'mkt', w: 140 }, Q: { x: 645, y: 70, label: 'Quantum machine', sub: 'in the future', kind: 'bank', w: 150 } }, edges: [{ from: 'A', to: 'S', label: 'encrypted data', color: 'c1' }, { from: 'S', to: 'Q', label: 'old recordings', color: 'c2', lane: 1 }, { from: 'Q', to: 'S', label: 'plain text', color: 'c4', lane: 1 }], caption: 'The theft takes place today, the damage arises later. New encryption does not help data already recorded.' },
    },
    viz: { vizQubit, vizState, vizCase, vizGrover, vizNoise, vizEcc, vizMc, vizOpt, vizInv, vizMosca },
    qa: [
      ['A start-up promises “100 times faster” portfolio optimisation with quantum technology. How do you examine this?', 'Compared with what: the best classical solver or a weak one? Does the time include loading the data and repeated measurements? Was the test done on problems of realistic size and with real data? Is the solution better, or only found faster? Is estimation error in the inputs not greater than any improvement? Finally: does the company earn money even without a fault-tolerant machine?', ['fair comparison', 'total time', 'inputs', 'business without a breakthrough']],
      ['Why is the cyber risk of quantum computers more urgent than their benefit for investment?', 'The benefit requires a fault-tolerant machine; until then one can wait without losing much. The damage begins today: encrypted data can be recorded and read later. The changeover takes years and depends on suppliers. The cost of waiting is therefore asymmetric, as Mosca’s rule expresses.', ['collect today', 'long changeover', 'asymmetry']],
      ['Why is it wrong to say that a quantum computer tries all solutions simultaneously?', 'A superposition does contain all possibilities, but a measurement returns only one of them at random. Without further steps this is no better than guessing. An algorithm must use interference to amplify the right answers and cancel wrong ones. Such procedures are known for a few problems only, and often the gain is only quadratic.', ['one result per measurement', 'interference', 'few problems']],
      ['Distinguish exponential and quadratic speed-up and their economic meaning.', 'Exponential speed-up turns tasks that would take an ordinary computer millions of years into solvable ones, such as factorising large numbers. Quadratic speed-up reduces N steps to the square root of N. Since individual quantum operations are much slower and error correction is costly, the advantage appears only with very large problems. Most financial applications belong to the second group or are unproven.', ['impossible becomes possible', 'square root', 'slow operations']],
      ['Why does the number of qubits alone say little about the capability of a machine?', 'Physical qubits make errors. For a reliable logical qubit hundreds to thousands of physical ones are needed, depending on the error rate. Above a threshold additional qubits even make matters worse. Decisive are error rate, number of operations without error, connection between the qubits, speed, and ultimately the number of logical qubits.', ['physical vs logical', 'error rate and threshold', 'depth']],
    ],
    probs: [
      ['Measurement (2 points)', 'α = 0.8, β = 0.6. Probabilities? How often do you expect a 1 in 250 measurements?', [
        ['Squares', T`$$0.64,\ 0.36$$`],
        ['Expected', T`$$0.36\cdot 250 = 90$$`]]],
      ['State space (2 points)', 'How many amplitudes do 40 qubits have, and how much memory is needed with 16 bytes each? What about 50 qubits?', [
        ['40', T`$$2^{40} = 1.10\cdot 10^{12}\ \Rightarrow\ 17.6\ \text{terabytes}$$`],
        ['50', T`$$\times 1{,}024\ \Rightarrow\ 18\ \text{petabytes}$$`]]],
      ['Is it worth it? (4 points)', 'Classical: one million runs a second. Quantum: 100 queries a second. Time for an error of 0.1% and of 0.001% (standard deviation 1)? From what accuracy does the quantum computer win?', [
        ['0.1%', T`$$10^6\ \text{runs} = 1\ \text{s};\quad 10^3\ \text{queries} = 10\ \text{s}$$`],
        ['0.001%', T`$$10^{10} = 10{,}000\ \text{s};\quad 10^5 = 1{,}000\ \text{s}$$`],
        ['Break-even', T`$$\varepsilon = \frac{100}{10^6} = 0.01\%$$`]]],
      ['Mosca’s rule (3 points)', 'Pension data must stay secret for 15 years, the changeover takes 6 years, a dangerous machine is expected in 14 years. Evaluate. By how much must the changeover be shortened?', [
        ['Sum', T`$$15 + 6 = 21 \gt 14$$`],
        ['Gap', T`$$7\ \text{years}$$`],
        ['Shortening', 'Even an immediate changeover (y = 0) leaves a gap of one year. Data already sent cannot be saved; protect the most sensitive first.']]],
      ['Investment (3 points)', 'Success probability 15%, multiple 60, success in 8 years, 20% dilution every two years. Expected multiple and return? What if it takes 18 years?', [
        ['8 years', T`$$9\cdot 0.8^4 = 3.69;\quad 3.69^{1/8} - 1 = 17.7\%$$`],
        ['18 years', T`$$9\cdot 0.8^9 = 1.21;\quad 1.21^{1/18} - 1 = 1.1\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> The insurer <b>Halden</b> examines three topics. (A) The company <b>Qantara</b> sells software for portfolio optimisation on a machine with 400 physical qubits: “60 times faster than the standard method”. The comparison was made with a self-written classical program; loading the data was not counted. (B) For the calculation of VaR Halden now needs one million simulation runs, which take 2 seconds; a future quantum machine would need 1,000 queries of 5 milliseconds each.</p><p>(C) Health data of customers must remain confidential for 25 years. The changeover to new encryption would take 5 years. The security department estimates that a dangerous machine will exist in 12 to 20 years.</p><p>With an error rate of 0.1% the technology of Qantara would need about 450 physical qubits for each logical one.</p>',
    mcq: [
      ['How many logical qubits does Qantara’s machine provide?', ['less than one', '400', 'about 60', 'about 4'], 0, '400 / 450.'],
      ['The most serious flaw in the comparison under (A):', ['weak competitor and incomplete running time', 'too few customers', 'use of ordinary computers', 'the factor is not a power of two'], 0, 'A good classical solver would have been much faster, and loading the data is part of the work. The factor 60 is thus meaningless.'],
      ['Duration of the quantum calculation in (B):', ['5 seconds', '2 seconds', '0.5 seconds', '50 seconds'], 0, '1,000 · 0.005.'],
      ['At the present accuracy the quantum computer in (B) is:', ['slower, despite a thousandth of the steps', 'a thousand times faster', 'exactly as fast', 'faster by a factor of 2.5'], 0, '1,000 queries of 5 milliseconds take 5 seconds, the ordinary computer needs 2. Fewer steps are of no use if every step is slow.'],
      ['For ten times higher accuracy the times would be:', ['200 s classical and 50 s quantum', '20 s and 50 s', '200 s and 500 s', '2 s and 5 s'], 0, 'Factor 100 and factor 10.'],
      ['Mosca’s rule for (C) with a machine in 20 years:', ['30 > 20: already too late', '25 > 20, no action needed', '5 < 20: in time', '20 > 12: in time'], 0, '25 years of secrecy plus 5 years for the changeover are more than 20. Data recorded today could be read later.'],
      ['What should Halden do first in (C)?', ['make an inventory and switch the most sensitive data', 'wait until the machine exists', 'buy a quantum computer', 'delete all customer data'], 0, 'One has to know where which encryption is used. Data that must remain secret longest go first, since interception is taking place now.'],
      ['Which encryption is only weakened, not broken?', ['symmetric encryption such as AES', 'RSA', 'elliptic curves', 'all in the same way'], 0, 'Grover; a longer key helps.'],
      ['50 qubits are described by how many amplitudes?', ['about 10 to the power of 15', '50', '2,500', '100'], 0, '2⁵⁰.'],
      ['A measurement of these 50 qubits produces:', ['one result with 50 bits', 'all amplitudes', 'the best solution', '2⁵⁰ results'], 0, 'On measurement the superposition collapses. One obtains one string of zeros and ones; the many amplitudes themselves cannot be read.'],
      ['Why would even a perfect optimiser bring Halden little?', ['expected returns are only roughly known', 'portfolios have no optimum', 'optimisers need no data', 'the law forbids optimisation'], 0, 'The error in the estimated returns is much greater than the error of the optimiser. An exact solution of a wrong problem helps little.'],
      ['The speed-up of quantum Monte Carlo is:', ['quadratic', 'exponential', 'not proven', 'linear without limit'], 0, 'The error falls with 1/N instead of 1/√N. A thousand steps replace a million, but no more than that.'],
    ],
    sum: {
      formulas: [['qubit', T`$|\alpha|^2 + |\beta|^2 = 1$`, 'squares are probabilities'], ['state of n qubits', T`$2^n$`, 'amplitudes'], ['Monte Carlo', T`$1/\varepsilon^2 \to 1/\varepsilon$`, 'steps, not time'], ['Grover', T`$\approx\frac{\pi}{4}\sqrt N$`, 'steps'], ['Mosca', T`$x + y \gt z$`, 'danger']],
      mistakes: [['It tries everything at once.', 'One result per measurement.'], ['1,000 times fewer steps = 1,000 times faster.', 'Each step is slower.'], ['Many qubits = powerful.', 'Physical or logical?'], ['No machine yet, so no risk.', 'Data are collected today.']],
      terms: [['superposition', 'combination of states'], ['entanglement', 'joint state'], ['interference', 'amplify or cancel'], ['NISQ', 'today’s noisy machines'], ['fault-tolerant', 'with error correction'], ['Shor / Grover', 'factorise / search'], ['post-quantum encryption', 'resistant procedures for ordinary computers']],
      goals: [['Qubits', '<a href="#qc-qub">Part 1</a>, T3, P1, P2'], ['Speed-up', '<a href="#qc-spe">Part 2</a>, T4, T5'], ['Optimisation and Monte Carlo', '<a href="#qc-opt">Part 3</a>, T1, P3, P5'], ['Security', '<a href="#qc-sec">Part 4</a>, T2, P4']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2et/liqpremium">The Liquidity Premium</a>. This is the last CAIA chapter.',
    },
    defs: { psi: ['State of the qubit', ''], a: ['Amplitude of 0', ''], b: ['Amplitude of 1', ''], e: ['Error of the result', 'desired accuracy'], s: ['Standard deviation of one run', ''], N: ['Number of runs or entries', ''], M: ['Number of quantum queries', ''], d: ['Code distance', ''], n: ['Number of qubits', ''], x: ['Years the data must stay secret', ''], y: ['Years for the changeover', ''], z: ['Years until a dangerous machine', ''] },
    symbols: [[T`\psi`, 'psi'], [T`\alpha`, 'a'], [T`\beta`, 'b'], [T`\varepsilon`, 'e'], [T`\sigma`, 's'], ['N', 'N'], ['M', 'M'], ['d', 'd'], ['n', 'n'], ['x', 'x'], ['y', 'y'], ['z', 'z']],
    terms: [['factorise', 'Split a number into its prime factors.'], ['logical qubit', 'Reliable qubit formed from many physical ones.'], ['dilution', 'Reduction of one’s share when new shares are issued.'], ['VaR', 'Loss exceeded only with a small given probability.'], ['trapped ions', 'Electrically charged atoms held by fields.'], ['utility', 'Return after deducting a penalty for risk.']],
  });
})();
