/* FRM Part I · Quantitative Analysis · Fundamentals of Probability
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizVenn(root) {
    const f = frame(root, 'Two banks, four outcomes', 'Probability that a bank gets into difficulties within a year.');
    const a = slider(f.ctr, { label: 'Bank A: P(A)', min: 0.01, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Bank B: P(B)', min: 0.01, max: 0.5, step: 0.01, value: 0.08, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Dependence: 0 = independent, 1 = as strong as possible', min: 0, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    function upd() {
      const i = a.value * b.value, m = Math.min(a.value, b.value), ab = i + k.value * (m - i), un = a.value + b.value - ab;
      f.plot.innerHTML = table(['', 'B in difficulties', 'B healthy', 'Total'], [['A in difficulties', p2(ab), p2(a.value - ab), p2(a.value)], ['A healthy', p2(b.value - ab), p2(1 - un), p2(1 - a.value)], ['Total', p2(b.value), p2(1 - b.value), '100.00%']], []) + bars([{ label: 'P(A)', w: 100 * a.value / Math.max(a.value, ab / b.value), color: C1, text: p1(a.value) }, { label: 'P(A | B)', w: 100 * (ab / b.value) / Math.max(a.value, ab / b.value), color: C2, text: p1(ab / b.value) }]);
      f.out.innerHTML = `<span>Both: <b>${p2(ab)}</b></span><span>At least one: <b>${p2(un)}</b></span><span>${k.value ? 'If B is in trouble, A is more likely to be too' : 'Independent: news about B says nothing about A'}</span>`;
      explain(f.calc, [
        ['At least one of the two:', T`P(A\cup B) = ${P(a.value, 0)} + ${P(b.value, 0)} - ${P(ab, 2)} = ${P(un, 2)}`],
        ['Conditional probability:', T`P(A\mid B) = \frac{P(A\cap B)}{P(B)} = \frac{${P(ab, 2)}}{${P(b.value, 0)}} = ${P(ab / b.value, 1)}`],
        ['Compare with independence:', T`P(A)\cdot P(B) = ${P(i, 2)}`],
      ]);
    }
    upd();
  }

  function vizBayes(root) {
    const f = frame(root, 'Bayes: how much does an alarm tell us?', '10,000 companies. An early-warning model reports some of them.');
    const p = slider(f.ctr, { label: 'Companies that will default', min: 0.002, max: 0.2, step: 0.002, value: 0.02, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Alarm if the company will default', min: 0.5, max: 1, step: 0.01, value: 0.9, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'False alarm for healthy companies', min: 0, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const D = 1e4 * p.value, a = D * s.value, b = (1e4 - D) * q.value, post = a / (a + b), X = linspace(0.002, 0.2, 50);
      draw(f.plot, { height: 200, x: { domain: [0, 0.2], label: 'Default rate before the alarm (prior)', format: p0 }, y: { domain: [0, 1.02], label: 'Default probability after the alarm', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, x * s.value / (x * s.value + (1 - x) * q.value)]), color: C1, width: 3 }, { type: 'points', data: [[p.value, post]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Alarms: <b>${n0(a + b)}</b>, of which justified <b>${n0(a)}</b></span><span>P(default | alarm) = <b>${p1(post)}</b></span>`;
      explain(f.calc, [
        ['Justified alarms:', T`10{,}000\cdot ${P(p.value, 1)}\cdot ${P(s.value, 0)} = ${F(a, 0)}`],
        ['False alarms:', T`10{,}000\cdot ${P(1 - p.value, 1)}\cdot ${P(q.value, 0)} = ${F(b, 0)}`],
        ['Bayes’ rule:', T`P(D\mid A) = \frac{${F(a, 0)}}{${F(a, 0)} + ${F(b, 0)}} = ${P(post, 1)}`],
        ['A model with 90% accuracy is wrong with most of its alarms if defaults are rare: the many healthy companies produce more false alarms than the few bad ones produce true ones.', null],
      ]);
    }
    upd();
  }

  function vizSeq(root) {
    const f = frame(root, 'Learning in steps', 'Is the fund manager skilled? Skilled managers beat the market in 60% of years, others in 50%.');
    const p0x = slider(f.ctr, { label: 'Share of skilled managers', min: 0.01, max: 0.9, step: 0.01, value: 0.1, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Hit rate of the skilled', min: 0.51, max: 0.9, step: 0.01, value: 0.6, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years observed', min: 1, max: 40, step: 1, value: 10, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Share of good years', min: 0, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    function upd() {
      const pt = [p0x.value]; let o = p0x.value / (1 - p0x.value), c = 0; for (let i = 1; i <= n.value; i++) { const hit = Math.round(i * w.value) > c; if (hit) c++; o *= hit ? g.value / 0.5 : (1 - g.value) / 0.5; pt.push(o / (1 + o)); }
      const post = pt[n.value];
      draw(f.plot, { height: 200, x: { domain: [0, n.value], label: 'Year', format: n0 }, y: { domain: [0, 1.02], label: 'P(skilled)', format: p0 }, series: [{ type: 'line', data: pt.map((y, i) => [i, y]), color: C1, width: 3 }, { type: 'points', data: [[n.value, post]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>${c} good years out of ${n.value}</span><span>P(skilled) = <b>${p1(post)}</b></span>`;
      explain(f.calc, [
        ['Likelihood ratio of the data:', T`\left(\frac{${F(g.value, 2)}}{0.5}\right)^{${c}}\cdot\left(\frac{${F(1 - g.value, 2)}}{0.5}\right)^{${n.value - c}} = ${F((g.value / 0.5) ** c * ((1 - g.value) / 0.5) ** (n.value - c), 2)}`],
        ['Prior odds times ratio, turned back into a probability:', T`\frac{${F(p0x.value, 2)}}{${F(1 - p0x.value, 2)}}\cdot ${F((g.value / 0.5) ** c * ((1 - g.value) / 0.5) ** (n.value - c), 2)}\ \Rightarrow\ ${P(post, 1)}`],
        ['The result of one year is the starting point for the next. Even eight good years out of ten hardly convince a sceptic: skill and luck look very similar for a long time.', null],
      ]);
    }
    upd();
  }

  function vizCond(root) {
    const f = frame(root, 'Conditionally independent, yet dependent', 'Two borrowers. In a given state of the economy they default independently of one another.');
    const r = slider(f.ctr, { label: 'Probability of a recession', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Default probability in a recession', min: 0.01, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Default probability in a boom', min: 0.002, max: 0.2, step: 0.002, value: 0.01, format: p1 }, upd);
    function upd() {
      const m = r.value * a.value + (1 - r.value) * b.value, j = r.value * a.value ** 2 + (1 - r.value) * b.value ** 2;
      f.plot.innerHTML = table(['State', 'Probability', 'One defaults', 'Both default'], [['Recession', p0(r.value), p1(a.value), p2(a.value ** 2)], ['Boom', p0(1 - r.value), p1(b.value), p2(b.value ** 2)], ['Overall', '', p2(m), p2(j)], ['If they were independent', '', p2(m), p2(m * m)]], [2]);
      f.out.innerHTML = `<span>Joint default is <b>${n1(j / (m * m))}</b> times as likely as with independence</span>`;
      explain(f.calc, [
        ['Law of total probability:', T`${P(r.value, 0)}\cdot ${P(a.value, 0)} + ${P(1 - r.value, 0)}\cdot ${P(b.value, 1)} = ${P(m, 2)}`],
        ['Both default:', T`${P(r.value, 0)}\cdot ${P(a.value, 0)}^2 + ${P(1 - r.value, 0)}\cdot ${P(b.value, 1)}^2 = ${P(j, 2)}`],
        ['This is the basis of most credit portfolio models: the common factor creates dependence; if you know it, only independent bad luck remains.', null],
      ]);
    }
    upd();
  }

  function vizDice(root) {
    const f = frame(root, 'Events as sets', 'Two dice, 36 equally likely outcomes. Highlighted: the event selected.');
    const s = slider(f.ctr, { label: 'Event: the sum is at least', min: 2, max: 12, step: 1, value: 9, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Known: the first die shows at least', min: 1, max: 6, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      let e = 0, c = 0, b = 0; const rows = [1, 2, 3, 4, 5, 6].map(i => [`<b>${i}</b>`].concat([1, 2, 3, 4, 5, 6].map(j => { const A = i + j >= s.value, B = i >= d.value; if (A) e++; if (B) c++; if (A && B) b++; return `<span style="opacity:${B ? 1 : 0.3};font-weight:${A ? 700 : 400};color:${A ? 'var(--c1, inherit)' : 'inherit'}">${i + j}${A ? ' ●' : ''}</span>`; })));
      f.plot.innerHTML = table(['1st \\ 2nd', '1', '2', '3', '4', '5', '6'], rows, []);
      f.out.innerHTML = `<span>P(A) = <b>${e}/36 = ${p1(e / 36)}</b></span><span>P(A | B) = <b>${b}/${c} = ${p1(b / c)}</b></span>`;
      explain(f.calc, [
        ['Unconditional: favourable divided by possible outcomes:', T`\frac{${e}}{36} = ${P(e / 36, 1)}`],
        ['With knowledge about the first die only the bright rows count:', T`\frac{P(A\cap B)}{P(B)} = \frac{${b}/36}{${c}/36} = ${P(b / c, 1)}`],
        ['Conditioning means: strike out what is no longer possible, and rescale the rest to 100%.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Exclusive, independent or neither?', 'Classify each pair of events.', [
    ['“The bond is rated AAA” and “the bond is rated BB” (same agency, same moment).', 0, 'Part 1', ''],
    ['Two throws of a die: “first is a six” and “second is a six”.', 1, 'Part 3', ''],
    ['“Oil price rises” and “airline shares fall”.', 2, 'Part 3', ''],
    ['“Bank defaults this year” and “bank does not default this year”.', 0, 'Part 1', 'Complementary events are always exclusive.'],
    ['Default of a baker in Oslo and an earthquake in Chile.', 1, 'Part 3', 'Practically.'],
    ['Defaults of two suppliers of the same car maker.', 2, 'Part 3', 'Common cause.'],
  ], ['Mutually exclusive', 'Independent', 'Neither']);

  KT.chapter({
    id: 'frm1qa/probability', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 1',
    title: 'Fundamentals of Probability',
    lead: 'Every number in risk management is in the end a probability: of default, of a loss beyond VaR, of a false alarm. This chapter lays the foundation with sets, three axioms and one formula, that of Reverend Bayes, which tells us how to change our mind properly.',
    tex: T`P(A\mid B) = \frac{\htmlClass{c-beta}{P(B\mid A)}\,\htmlClass{c-prem}{P(A)}}{P(B)}`,
    legend: [['c-beta', 'what the evidence says'], ['c-prem', 'what we believed before']],
    story: [
      ['pr-ev', '<rect x="8" y="6" width="104" height="52" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="46" cy="32" r="18" fill="currentColor" opacity=".5"/><circle cx="72" cy="32" r="18" fill="var(--hero-accent)" opacity=".7"/>', 'Events', 'Sets with a probability'],
      ['pr-con', '<rect x="8" y="6" width="104" height="52" rx="5" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/><circle cx="66" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M66 10 A22 22 0 0 1 66 54 Z" fill="var(--hero-accent)"/>', 'Conditional probability', 'If I know B …'],
      ['pr-ind', '<circle cx="32" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="88" cy="32" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Independence', 'And the hidden common cause'],
      ['pr-bay', '<path d="M12 50 C30 50 30 24 44 24 S58 50 76 50" fill="none" stroke="currentColor" stroke-width="4"/><path d="M56 50 C72 50 72 8 84 8 S96 50 110 50" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Bayes’ rule', 'Changing one’s mind properly'],
    ],
    secs: [
      ['pr-theory', '0. Theory', 'What is a probability?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Sample space Ω</b><p>All possible outcomes of an experiment.</p></div>
<div><b>Event</b><p>A set of outcomes, for example “the sum is odd”.</p></div>
<div><b>Event space</b><p>All events to which we can assign a probability.</p></div>
<div><b>Union, intersection</b><p>A or B (or both); A and B.</p></div>
<div><b>Complement</b><p>Everything outside A.</p></div>
<div><b>Mutually exclusive</b><p>Cannot occur together.</p></div>
<div><b>Prior</b><p>Probability before new information.</p></div>
<div><b>Posterior</b><p>Probability after new information.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1654 a gambler asked Blaise Pascal how the stake of an interrupted game should be divided; Pascal and Fermat answered in letters and created probability theory. The clergyman Thomas Bayes left behind a paper on inverse conclusions, published in 1763 after his death. In 1933 Andrei Kolmogorov placed everything on three axioms. During the Second World War Alan Turing used Bayes’ rule to break the Enigma code. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: probability is the size of a set</h3>
<p>Imagine all possible futures as an area of size 1. An event is a part of it, its probability its size. Everything follows from this picture: what overlaps must not be counted twice; whoever learns that B has occurred cuts out B and enlarges it to 1.</p>
<h3>Two interpretations</h3>
<table class="t"><thead><tr><th></th><th>Frequentist</th><th>Bayesian</th></tr></thead><tbody>
<tr><td>Probability is</td><td>long-run relative frequency</td><td>degree of belief</td></tr>
<tr><td>“This bank defaults with 2%” means</td><td>of many such banks 2% default</td><td>that is how certain I am</td></tr>
<tr><td>New data</td><td>new estimate</td><td>prior is updated to posterior</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. All outcomes are known.</b> Whoever leaves an outcome out of the sample space gives it a probability of zero without noticing.</p>
<p><b>2. Independence must be justified.</b> It makes multiplication possible and is wrong most often when it matters.</p>
<p><b>3. The base rate is known.</b> Bayes’ rule with a wrong prior gives precise nonsense.</p>
<p><b>4. Probabilities remain constant.</b> True for dice; for banks only over short periods.</p>
</div>`],
      ['pr-ev', '1. Events', 'Sets with a probability', T`
<ol>
<li>Every event has a probability of at least zero: $P(A)\ge 0$.</li>
<li>Something certainly happens: $P(\Omega) = 1$.</li>
<li>Probabilities of mutually exclusive events add up: $P(A\cup B) = P(A) + P(B)$.</li>
</ol>
<div class="fgrid"><div class="fcard"><span class="flabel">Complement</span>$$P(A^c) = 1 - P(A)$$</div><div class="fcard"><span class="flabel">Union</span>$$P(A\cup B) = P(A) + P(B) - P(A\cap B)$$</div></div>
<viz vizDice>
<p>For a discrete probability function the probability of an event is the sum over its outcomes. Example: $P(X = x) = x/10$ for $x = 1,2,3,4$ is valid, since the values add up to 1; $P(X\ge 3) = 0.3 + 0.4 = 0.7$.</p>`],
      ['pr-con', '2. Conditional probability', 'If I know B …', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Definition</span>$$P(A\mid B) = \frac{P(A\cap B)}{P(B)}$$</div><div class="fcard"><span class="flabel">Total probability</span>$$P(A) = \sum_i P(A\mid B_i)P(B_i)$$</div></div>
<viz vizVenn>
<p>The <b>unconditional</b> probability of a bank failing is small. The probability <b>given that a large bank has already failed</b> is many times higher. Risk measures for crises are always conditional ones. For total probability the events $B_i$ must be mutually exclusive and cover everything.</p>`],
      ['pr-ind', '3. Independence', 'And the hidden common cause', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Independent</span>$$P(A\cap B) = P(A)P(B)$$</div><div class="fcard"><span class="flabel">Conditionally independent</span>$$P(A\cap B\mid C) = P(A\mid C)P(B\mid C)$$</div></div>
<p>Mutually exclusive events with positive probability are never independent: if one occurs, the other is impossible. And neither of the two properties, unconditional or conditional independence, implies the other.</p>
<viz vizCond>
<viz vizCase>`],
      ['pr-bay', '4. Bayes’ rule', 'Changing one’s mind properly', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Bayes’ rule</span>$$P(A\mid B) = \frac{P(B\mid A)\,P(A)}{P(B\mid A)\,P(A) + P(B\mid A^c)\,P(A^c)}$$</div></div>
<viz vizBayes>
<viz vizSeq>
<p>The most common error in thinking is called the <b>base rate fallacy</b>: people take $P(\text{alarm}\mid\text{default})$ for $P(\text{default}\mid\text{alarm})$. Working with 10,000 imagined cases protects against it. Further introductory material: <a href="#/cfa1/trees">Probability Trees and Conditional Expectations</a>.</p>`],
      ['pr-prac', 'In practice', 'Setting up an early-warning system', T`
<ol class="steps">
<li><b>Define the event</b><span class="who">credit risk</span><p>“Default within 12 months”, with a clear definition of default.</p></li>
<li><b>Base rate</b><span class="who">analyst</span><p>How many of 10,000 customers default in a normal and in a bad year?</p></li>
<li><b>Signals</b><span class="who">analyst</span><p>Late payment, falling account balance, negative news.</p></li>
<li><b>Measure hits</b><span class="who">quant</span><p>Alarm rate among later defaults and among healthy customers.</p></li>
<li><b>Bayes</b><span class="who">quant</span><p>How many alarms are justified? With 18% nobody will keep reading them for long.</p></li>
<li><b>Combine</b><span class="who">quant</span><p>A second signal raises certainty only if it is not merely the first one in other words.</p></li>
<li><b>Set the threshold</b><span class="who">credit risk</span><p>A missed default costs a hundred times as much as an unnecessary phone call.</p></li>
<li><b>Update</b><span class="who">annually</span><p>If the base rate changes, the meaning of every alarm changes.</p></li>
</ol>`],
    ],
    viz: { vizDice, vizVenn, vizCond, vizCase, vizBayes, vizSeq },
    qa: [
      ['State the three axioms of probability and derive the formula for the union of two events.', 'Probabilities are non-negative; the sample space has probability one; probabilities of mutually exclusive events add up. A or B can be split into A and the part of B outside A, which are exclusive. The part of B outside A has the probability P(B) minus P(A and B). Therefore P(A or B) = P(A) + P(B) − P(A and B).', ['three axioms', 'exclusive decomposition', 'subtract the intersection']],
      ['Explain the difference between mutually exclusive and independent events.', 'Mutually exclusive events cannot occur together, so their intersection has probability zero. Independent events do not influence each other: the intersection has the product of the probabilities. If both have positive probability, they cannot be both at once, because for exclusive events the occurrence of one makes the other impossible, that is, provides very strong information.', ['intersection zero', 'product', 'never both']],
      ['Why can two borrowers be conditionally independent and yet dependent?', 'Given the state of the economy, each default depends only on company-specific circumstances, so probabilities may be multiplied. If the state is unknown, one default is evidence of a recession and thereby raises the probability of the other. Overall joint defaults are more frequent than the product of the default probabilities. Credit portfolio models use this structure.', ['given the factor: product', 'factor unknown: information', 'credit models']],
      ['What is the base rate fallacy? Give a numerical example.', 'Confusing the probability of the alarm given a default with that of a default given an alarm, thereby ignoring how rare defaults are. With a default rate of 2%, a detection rate of 90% and false alarms of 8%, there are 180 true and 784 false alarms among 10,000 companies. Only about 19% of alarms are justified, although the model “recognises 90%”.', ['two directions', 'rare events', '19%']],
      ['What do frequentists and Bayesians understand by probability?', 'For frequentists it is the relative frequency in many repetitions; an event that can occur only once strictly speaking has none. For Bayesians it is a degree of belief which is revised with data according to Bayes’ rule. In risk management both occur: historical default rates are frequentist, expert judgement as a starting point for scarce data is Bayesian.', ['frequency', 'degree of belief', 'examples']],
    ],
    probs: [
      ['Two banks (3 points)', 'P(A) = 10%, P(B) = 8%, P(A and B) = 3.7%. P(A or B), P(A | B)? Independent?', [
        ['Union', T`$$10 + 8 - 3.7 = 14.3\%$$`],
        ['Conditional', T`$$3.7/8 = 46\%$$`],
        ['Independent?', T`$$0.10\cdot 0.08 = 0.8\% \ne 3.7\%:\ \text{no}$$`]]],
      ['Early warning (3 points)', 'Default rate 2%, alarm rate for defaults 90%, false alarms 8%. P(default | alarm)? And P(default | no alarm)?', [
        ['Alarm', T`$$\frac{0.018}{0.018 + 0.0784} = 18.7\%$$`],
        ['No alarm', T`$$\frac{0.002}{0.002 + 0.9016} = 0.22\%$$`]]],
      ['Total probability (3 points)', 'Recession with probability 20%: default probability 15%; otherwise 1%. Unconditional default probability? A default is observed: probability of a recession?', [
        ['Default', T`$$0.2\cdot 0.15 + 0.8\cdot 0.01 = 3.8\%$$`],
        ['Recession', T`$$0.03/0.038 = 78.9\%$$`]]],
      ['Joint default (2 points)', 'Continuation: two borrowers, conditionally independent. Probability that both default? Compared with independence?', [
        ['Both', T`$$0.2\cdot 0.15^2 + 0.8\cdot 0.01^2 = 0.458\%$$`],
        ['Independence', T`$$0.038^2 = 0.144\%:\ \text{3.2 times as large}$$`]]],
      ['Probability function (2 points)', 'P(X = x) = c·x for x = 1, …, 5. Find c and P(X ≥ 4).', [
        ['c', T`$$15c = 1\ \Rightarrow\ c = 1/15$$`],
        ['Event', T`$$9/15 = 60\%$$`]]],
    ],
    mcq: [
      ['P(A) = 0.4, P(B) = 0.5, independent. P(A or B) is:', ['0.70', '0.90', '0.20', '0.10'], 0, '0.4 + 0.5 − 0.2.'],
      ['Two events are mutually exclusive, each with probability 0.3. Then P(A | B) is:', ['0', '0.3', '0.09', '1'], 0, 'If B has occurred, A can no longer occur. Mutually exclusive events are therefore not independent.'],
      ['P(A and B) = 0.12, P(B) = 0.3. P(A | B) is:', ['0.40', '0.036', '0.42', '0.18'], 0, '0.12/0.3 = 0.40.'],
      ['Which statement is an axiom of probability?', ['The probability of the whole sample space is one.', 'All outcomes are equally likely.', 'Events are independent.', 'P(A | B) = P(B | A).'], 0, 'The three axioms: probabilities are not negative, the total is one, and those of exclusive events add up.'],
      ['A test recognises 95% of frauds and gives false alarms in 5% of honest cases. 1% of cases are fraud. P(fraud | alarm) is about:', ['16%', '95%', '50%', '5%'], 0, '0.0095/(0.0095 + 0.0495).'],
      ['Conditional independence given C means:', ['P(A and B | C) = P(A | C) · P(B | C)', 'P(A and B) = P(A) · P(B)', 'P(A | C) = P(A)', 'A and B are exclusive'], 0, 'Once C is known, B tells nothing more about A. Without C they may well be related, for example two defaults in a recession.'],
      ['Default rates: 1% in normal years (90%), 6% in bad years (10%). The unconditional rate is:', ['1.5%', '3.5%', '7.0%', '0.9%'], 0, '0.9% + 0.6%.'],
      ['Continuation: a borrower has defaulted. The probability that it was a bad year:', ['40%', '10%', '6%', '60%'], 0, '0.6/1.5.'],
      ['P(A) = 0.6. The probability of the complement is:', ['0.4', '0.6', '0.36', '1.6'], 0, '1 − 0.6 = 0.4: either A occurs or it does not.'],
      ['An event is best described as:', ['a set of outcomes', 'a single number', 'a random variable', 'a probability'], 0, '“Even number” when throwing a dice contains the outcomes 2, 4 and 6. A single outcome is also a set.'],
      ['If P(A | B) > P(A), then:', ['P(B | A) > P(B)', 'A and B are exclusive', 'A and B are independent', 'P(A) > P(B)'], 0, 'Dependence is symmetrical.'],
      ['Three independent loans, each with a default probability of 10%. Probability of at least one default:', ['27.1%', '30.0%', '0.1%', '72.9%'], 0, '1 − 0.9³.'],
    ],
    sum: {
      formulas: [['union', T`$P(A) + P(B) - P(A\cap B)$`, 'do not count twice'], ['conditional', T`$P(A\cap B)/P(B)$`, 'rescale to B'], ['total probability', T`$\sum P(A\mid B_i)P(B_i)$`, 'weighted average'], ['Bayes', T`$P(B\mid A)P(A)/P(B)$`, 'reverse the condition']],
      mistakes: [['P(A | B) = P(B | A).', 'Only if P(A) = P(B).'], ['Exclusive = independent.', 'Practically the opposite.'], ['Always multiply for “and”.', 'Only with independence.'], ['An accurate model means a reliable alarm.', 'Depends on the base rate.']],
      terms: [['sample space', 'all outcomes'], ['event space', 'all events with a probability'], ['prior / posterior', 'before / after the evidence'], ['base rate', 'frequency in the population'], ['conditional independence', 'independent once the factor is known']],
      goals: [['Event and event space, independent and exclusive events', 'Parts 1 and 3, T1, T2'], ['Conditional independence', '<a href="#pr-ind">Part 3</a>, T3, P4'], ['Discrete probability function', 'Part 1, P5'], ['Conditional probability', '<a href="#pr-con">Part 2</a>, P1, P3'], ['Bayes’ rule', '<a href="#pr-bay">Part 4</a>, T4, P2']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/ethics">GARP Code of Conduct</a>. Next: <a href="#/frm1qa/random">Random Variables</a>.',
    },
    defs: { PA: ['Probability of A', ''], PB: ['Probability of B', ''], PAB: ['Probability of A given B', ''], PBA: ['Probability of B given A', 'likelihood of the evidence'], Om: ['Sample space', 'all outcomes'] },
    symbols: [['P(A)', 'PA'], ['P(B)', 'PB'], [T`P(A\mid B)`, 'PAB'], [T`P(B\mid A)`, 'PBA'], [T`\Omega`, 'Om']],
    terms: [['likelihood ratio', 'How much more probable the data are under one hypothesis than under the other.'], ['odds', 'Probability divided by counter-probability.'], ['base rate fallacy', 'Ignoring how rare or frequent an event is overall.']],
  });
})();
