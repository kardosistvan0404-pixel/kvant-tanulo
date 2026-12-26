/* CFA Level I · Quantitative Methods · Reading 4: Probability Trees and Conditional Expectations
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, table } = KT.tools;

  function vizEv(root) {
    const f = frame(root, 'Expected value and variance from a probability model', 'Three possible earnings per share. The probability of the middle case is whatever the other two leave over.');
    const a = slider(f.ctr, { label: 'Probability of 3.00 (good)', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Probability of 1.50 (bad)', min: 0, max: 0.5, step: 0.05, value: 0.3, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Middle case', min: 1.5, max: 3, step: 0.05, value: 2.4, format: n2 }, upd);
    function upd() {
      const p = [a.value, 1 - a.value - c.value, c.value], x = [3, m.value, 1.5], E = p.reduce((s, q, i) => s + q * x[i], 0), V = p.reduce((s, q, i) => s + q * (x[i] - E) ** 2, 0), S = Math.sqrt(Math.max(V, 0));
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [1.2, 3.3], label: 'Earnings per share', format: n1, ticks: 8 }, y: { domain: [0, 1.05], label: 'Probability', format: ap },
        legend: [{ label: 'Outcomes', color: C1, point: true }, { label: 'Expected value', color: C2 }, { label: 'One standard deviation each side', color: C4 }],
        series: [...x.map((v, i) => ({ type: 'segment', from: [v, 0], to: [v, p[i]], color: C1, width: 8 })), { type: 'points', data: x.map((v, i) => [v, p[i]]), color: C1, r: 6, name: 'Outcome' }, { type: 'vline', value: E, color: C2, width: 2.5, dash: '0' }, { type: 'segment', from: [E - S, 0.02], to: [E + S, 0.02], color: C4, width: 4 }] });
      f.out.innerHTML = `<span>Expected value: <b>${n3(E)}</b></span><span>Variance: <b>${KT.tools.n4(V)}</b></span><span>Standard deviation: <b>${n3(S)}</b></span>`;
      explain(f.calc, [
        ['Weight each outcome by its probability and add:', T`E(X) = ${p.map((q, i) => T`${F(q)}\cdot ${F(x[i])}`).join(' + ')} = ${F(E, 3)}`],
        ['Weight the squared distances from the expected value in the same way:', T`\sigma^2 = ${p.map((q, i) => T`${F(q)}\cdot (${F(x[i])} - ${F(E, 3)})^2`).join(' + ')} = ${F(V, 4)}`],
        ['The square root brings back the original units:', T`\sigma = \sqrt{${F(V, 4)}} = ${F(S, 3)}`],
        [`${x.some(v => Math.abs(v - E) < 1e-9) ? '' : 'The expected value itself is not one of the possible outcomes. '}It is the average we would get if the same year could be repeated many times.`, null],
      ]);
    }
    upd();
  }

  function vizTree(root) {
    const f = frame(root, 'A tree you can bend', 'First branch: do interest rates fall? Second branch: are sales strong? The last column is the earnings per share of each case.');
    const a = slider(f.ctr, { label: 'P(rates fall)', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'P(strong sales | rates fall)', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'P(strong sales | rates do not fall)', min: 0, max: 1, step: 0.05, value: 0.25, format: p0 }, upd);
    const X = [4, 3.2, 3, 2];
    function upd() {
      const pa = a.value, pb = b.value, pc = c.value, j = [pa * pb, pa * (1 - pb), (1 - pa) * pc, (1 - pa) * (1 - pc)], E1 = pb * 4 + (1 - pb) * 3.2, E2 = pc * 3 + (1 - pc) * 2, E = pa * E1 + (1 - pa) * E2;
      f.plot.innerHTML = '';
      const d = document.createElement('div'); d.className = 'deal'; f.plot.appendChild(d);
      KTPlot.deal(d, { _id: 'tr', w: 760, h: 300, aria: 'Probability tree',
        nodes: { O: { x: 70, y: 150, label: 'Start', sub: `E = ${n3(E)}`, w: 116 }, A: { x: 330, y: 80, label: 'Rates fall', sub: `E = ${n2(E1)}`, kind: 'me', w: 140 }, B: { x: 330, y: 220, label: 'They do not', sub: `E = ${n2(E2)}`, kind: 'mkt', w: 140 }, ...Object.fromEntries(X.map((x, i) => ['N' + i, { x: 655, y: 40 + i * 73, label: `EPS ${n2(x)}`, sub: `probability ${p1(j[i])}`, w: 180, h: 52 }])) },
        edges: [{ from: 'O', to: 'A', label: p0(pa), color: 'c3', side: -1 }, { from: 'O', to: 'B', label: p0(1 - pa), color: 'c2' }, { from: 'A', to: 'N0', label: p0(pb), color: 'c3', side: -1 }, { from: 'A', to: 'N1', label: p0(1 - pb), color: 'c2' }, { from: 'B', to: 'N2', label: p0(pc), color: 'c3', side: -1 }, { from: 'B', to: 'N3', label: p0(1 - pc), color: 'c2' }] });
      const w = [E1 - E, E2 - E], v1 = pb * (4 - E1) ** 2 + (1 - pb) * (3.2 - E1) ** 2, v2 = pc * (3 - E2) ** 2 + (1 - pc) * (2 - E2) ** 2, Vt = j.reduce((s, q, i) => s + q * (X[i] - E) ** 2, 0);
      f.out.innerHTML = `<span>Expected EPS: <b>${n3(E)}</b></span><span>Standard deviation today: <b>${n3(Math.sqrt(Vt))}</b></span><span>after we learn about rates: <b>${n3(Math.sqrt(v1))}</b> or <b>${n3(Math.sqrt(v2))}</b></span>`;
      explain(f.calc, [
        ['Multiply along a path to get the probability of its end. The first path:', T`${F(pa)}\cdot ${F(pb)} = ${F(j[0], 4)}`],
        ['The conditional expectations at the two middle nodes:', T`${F(pb)}\cdot 4 + ${F(1 - pb)}\cdot 3.2 = ${F(E1)}, \qquad ${F(pc)}\cdot 3 + ${F(1 - pc)}\cdot 2 = ${F(E2)}`],
        ['The total probability rule for expected values, working from right to left:', T`E = ${F(pa)}\cdot ${F(E1)} + ${F(1 - pa)}\cdot ${F(E2)} = ${F(E, 3)}`],
        ['The same result with the four joint probabilities:', T`${j.map((q, i) => T`${F(q, 3)}\cdot ${F(X[i], 1)}`).join(' + ')} = ${F(E, 3)}`],
        ['Once the news about interest rates arrives, we stand at one of the middle nodes: the expected value jumps, and on average the uncertainty that is left is smaller.', null],
      ]);
    }
    upd();
  }

  function vizBayes(root) {
    const f = frame(root, 'One thousand companies and one alarm', 'Each square is a company. The model raises an alarm for some that will default and, by mistake, for some that will not.');
    const d = slider(f.ctr, { label: 'Default rate', min: 0.005, max: 0.3, step: 0.005, value: 0.02, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Alarm if it will default', min: 0.5, max: 1, step: 0.01, value: 0.85, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'False alarm', min: 0, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const D = d.value, S = s.value, Q = q.value, tp = D * S, fp = (1 - D) * Q, post = tp / (tp + fp), n = [tp, D - tp, fp].map(x => Math.round(x * 1000)), col = [C2, C5, C4, 'var(--surface-2)'];
      const cells = []; n.forEach((k, i) => { for (let z = 0; z < k; z++) cells.push(col[i]); }); while (cells.length < 1000) cells.push(col[3]);
      f.plot.innerHTML = `<div class="legend"><span><i class="pt" style="background:${C2}"></i>Default, alarm: ${n[0]}</span><span><i class="pt" style="background:${C5}"></i>Default, no alarm: ${n[1]}</span><span><i class="pt" style="background:${C4}"></i>Healthy, alarm: ${n[2]}</span><span><i class="pt" style="background:var(--text-secondary)"></i>Healthy, no alarm: ${1000 - n[0] - n[1] - n[2]}</span></div>
        <div aria-hidden="true" style="display:grid;grid-template-columns:repeat(50,minmax(0,1fr));gap:2px;margin:10px 0">${cells.map(x => `<i style="aspect-ratio:1;border-radius:2px;background:${x}"></i>`).join('')}</div>`;
      f.out.innerHTML = `<span>Before the alarm: <b>${p1(D)}</b></span><span>After the alarm: <b>${p1(post)}</b></span><span>With no alarm: <b>${p2((D - tp) / (1 - tp - fp))}</b></span>`;
      explain(f.calc, [
        ['Alarms from companies that will default:', T`${F(D, 3)}\cdot ${F(S)} = ${F(tp, 4)}`],
        ['False alarms from the many healthy companies:', T`${F(1 - D, 3)}\cdot ${F(Q)} = ${F(fp, 4)}`],
        ['The updated probability is the share of true alarms among all alarms:', T`P(\text{default}\mid\text{alarm}) = \frac{${F(tp, 4)}}{${F(tp, 4)} + ${F(fp, 4)}} = ${P(post, 1)}`],
        [Q === 0 ? 'Without false alarms every alarm is right.' : post < 0.5 ? `Even after an alarm, most of the companies are healthy: there are ${n1((1 - D) / D)} healthy companies for every one that defaults, so a small error rate among them produces many false alarms.` : 'With a high default rate or few false alarms, the alarm becomes convincing.', null],
      ]);
    }
    upd();
  }

  function vizSeq(root) {
    const f = frame(root, 'How quickly should news change our mind?', 'An analyst follows a manager. A skilled manager beats the benchmark in 60% of the quarters, an unskilled one in 50%.');
    const pr = slider(f.ctr, { label: 'Prior belief in skill', min: 0.02, max: 0.9, step: 0.02, value: 0.1, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Success rate if skilled', min: 0.52, max: 0.8, step: 0.01, value: 0.6, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Wins in a row', min: 0, max: 20, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const post = k => { const a = pr.value * h.value ** k, b = (1 - pr.value) * 0.5 ** k; return a / (a + b); }, k = w.value, a = pr.value * h.value ** k, b = (1 - pr.value) * 0.5 ** k;
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [0, 20.5], label: 'Winning quarters in a row', format: an, ticks: 10 }, y: { domain: [0, 1], label: 'Probability of skill', format: ap },
        series: [{ type: 'hline', value: pr.value }, { type: 'line', data: linspace(0, 20, 20).map(x => [x, post(x)]), color: C1, width: 3, name: 'Updated belief' }, { type: 'points', data: [[k, post(k)]], color: C2, r: 7, name: 'Now' }] });
      const need = Array.from({ length: 200 }, (_, i) => i).find(i => post(i) > 0.5);
      f.out.innerHTML = `<span>Belief after ${k} win${k === 1 ? '' : 's'}: <b>${p1(post(k))}</b></span><span>Wins needed to pass 50%: <b>${need === undefined ? 'more than 200' : need}</b></span>`;
      explain(f.calc, [
        ['Probability of being skilled <b>and</b> winning this often:', T`${F(pr.value)}\cdot ${F(h.value)}^{${k}} = ${F(a, 5)}`],
        ['Probability of being unskilled and winning this often by luck:', T`${F(1 - pr.value)}\cdot 0.5^{${k}} = ${F(b, 5)}`],
        ['Bayes’ formula:', T`\frac{${F(a, 5)}}{${F(a, 5)} + ${F(b, 5)}} = ${P(post(k), 1)}`],
        ['Yesterday’s updated probability is today’s prior, so updating quarter by quarter gives the same answer as updating once. If skill shows only weakly in the results, many observations are needed.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1/trees',
    kicker: 'CFA Level I · Quantitative Methods · Reading 4',
    title: 'Probability Trees and Conditional Expectations',
    lead: 'Nobody knows next year’s earnings, but we can list the possibilities, give each a probability, and draw them as a tree. When news arrives, we do not start again: we move along the tree. And when a signal arrives that may be wrong, Bayes’ formula tells us how far it should change our mind.',
    tex: T`P(\htmlClass{c-beta}{E}\mid \htmlClass{c-prem}{I}) = \frac{P(\htmlClass{c-prem}{I}\mid \htmlClass{c-beta}{E})}{P(\htmlClass{c-prem}{I})}\,P(\htmlClass{c-beta}{E})`,
    legend: [['c-beta', 'the event we care about'], ['c-prem', 'the new information']],
    story: [
      ['tr-ev', '<rect x="14" y="36" width="20" height="20" rx="3" fill="currentColor"/><rect x="50" y="12" width="20" height="44" rx="3" fill="currentColor"/><rect x="86" y="28" width="20" height="28" rx="3" fill="currentColor"/><path d="M58 4 V62" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="5 4"/>', 'Expected value', 'Weighted by probability'],
      ['tr-tree', '<path d="M10 32 L50 14 L104 6 M50 14 L104 24 M10 32 L50 50 L104 40 M50 50 L104 58" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="10" cy="32" r="6" fill="var(--hero-accent)"/>', 'Tree', 'Case by case'],
      ['tr-bayes', '<rect x="10" y="10" width="100" height="44" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="14" y="14" width="14" height="36" fill="var(--hero-accent)"/><rect x="32" y="14" width="26" height="36" fill="currentColor" opacity=".6"/>', 'Bayes', 'Learning from a signal'],
      ['tr-prac', '<path d="M8 54 C40 52 50 14 112 10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="58" cy="30" r="6" fill="var(--hero-accent)"/>', 'Practice', 'Updating step by step'],
    ],
    secs: [
      ['tr-theory', 'Theory', 'Theory: how do we calculate with what we do not know?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Random variable</b><p>A quantity whose value is still uncertain: next year’s earnings, the return of a share, the number of defaults in a portfolio.</p></div>
<div><b>Event</b><p>One outcome or a group of outcomes, such as “earnings above 2 euros”.</p></div>
<div><b>Unconditional probability</b><i>P(A), prior or marginal probability</i><p>How likely A is when we know nothing more.</p></div>
<div><b>Conditional probability</b><i>P(A | B)</i><p>How likely A is if we already know that B has happened. Read the line as “given”.</p></div>
<div><b>Joint probability</b><i>P(AB)</i><p>The probability that both happen. In a tree this belongs to a complete path.</p></div>
<div><b>Independent events</b><p>Knowing one does not change the probability of the other: $P(A\mid B) = P(A)$.</p></div>
<div><b>Mutually exclusive and exhaustive</b><p>The cases cannot happen together, and one of them must happen. Only then do their probabilities add up to 1.</p></div>
<div><b>Prior and posterior</b><p>Our probability before and after new information. The posterior of today becomes the prior of tomorrow.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The expected value was born from gambling: in 1654 <b>Blaise Pascal</b> and <b>Pierre de Fermat</b> exchanged letters about how to divide the stakes of an interrupted game fairly. The reverse question, how to learn about causes from observed results, was answered by the English minister <b>Thomas Bayes</b>. The essay was published in 1763, two years after Bayes’s death, and <b>Pierre-Simon Laplace</b> turned it into a general method. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: multiply along the path, add across the paths</h3>
<p>Almost everything here follows from two rules.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Multiplication rule</span>$$P(AB) = P(A\mid B)\,P(B)$$<p class="small">Along one path: first B happens, then A given B.</p></div>
<div class="fcard"><span class="flabel">Total probability rule</span>$$P(A) = P(A\mid B)P(B) + P(A\mid B^c)P(B^c)$$<p class="small">Across the paths: A can happen with B or without it.</p></div>
</div>
<p>$B^c$ (the complement) means that B does not happen.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. We have listed every case.</b> A tree with only “good” and “normal” is wrong from the start, however carefully we calculate. The events nobody thought of are exactly those missing from the drawing.</p>
<p><b>2. The probabilities are estimates.</b> Some come from data (default rates), some from judgement (an election). The formula treats them alike, so it is worth checking how sensitive the result is.</p>
<p><b>3. Conditional probabilities are not reversible.</b> The chance of an alarm given a default is not the chance of a default given an alarm. Confusing the two is the most common mistake in this topic, and it has a name: the inverse fallacy.</p>
<p><b>4. The expected value ignores risk.</b> Two investments can have the same expected value and very different dispersion. That is why the variance always stands next to it.</p>
</div>`],
      ['tr-ev', 'Expected value', 'Expected value and variance', T`
<p>In the previous chapter we described the past with observations. Here we look forward: there are no observations yet, only possible outcomes with probabilities. So we weight by <b>probability</b> instead of dividing by $n$.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Expected value</span>$$E(X) = \sum_{i} P(x_i)\,x_i$$</div>
<div class="fcard"><span class="flabel">Variance</span>$$\sigma^2 = \sum_i P(x_i)\,[x_i - E(X)]^2$$</div>
</div>
<p>An analyst gives three scenarios for earnings per share (EPS):</p>
<table class="t"><tr><th>Scenario</th><th>Probability</th><th>EPS</th><th>Probability × EPS</th><th>Squared deviation</th><th>Weighted</th></tr>
<tr><td>good</td><td>0.20</td><td>3.00</td><td>0.60</td><td>0.5625</td><td>0.1125</td></tr>
<tr><td>normal</td><td>0.50</td><td>2.40</td><td>1.20</td><td>0.0225</td><td>0.0113</td></tr>
<tr><td>bad</td><td>0.30</td><td>1.50</td><td>0.45</td><td>0.5625</td><td>0.1688</td></tr>
<tr><td><b>Sum</b></td><td>1.00</td><td></td><td><b>2.25</b></td><td></td><td><b>0.2925</b></td></tr></table>
<p>The expected EPS is 2.25 and the standard deviation is $\sqrt{0.2925} = 0.54$.</p>
<viz ev>
<div class="box warn"><p><b>No n − 1 here.</b> We divide by $n-1$ when we estimate a variance from a <b>sample</b>. A probability model already describes the whole distribution, so there is nothing to correct.</p></div>`],
      ['tr-tree', 'Probability tree', 'Drawing the problem as a tree', T`
<p>Where do the probabilities of the scenarios come from? Usually from a chain of simpler questions. Will interest rates fall? If they do, will sales be strong? It is much easier to give an opinion on each small step than on the final result at once.</p>
<deal tree>
<ol class="steps">
<li><b>First branch</b><p>Rates fall with a probability of 40%, so they do not fall with 60%. These are unconditional probabilities.</p></li>
<li><b>Second branch</b><p>The probability of strong sales <i>depends</i> on the first branch: 70% if rates fall, only 25% if they do not. These are conditional probabilities. At every node the branches add up to 1.</p></li>
<li><b>Joint probabilities</b><p>Multiply along the path. For example $0.4\cdot 0.7 = 0.28$. The four ends together give $0.28 + 0.12 + 0.15 + 0.45 = 1$.</p></li>
<li><b>Expected value</b>$$0.28\cdot 4 + 0.12\cdot 3.2 + 0.15\cdot 3 + 0.45\cdot 2 = 2.854$$</li>
</ol>
<h3>Conditional expectation: what do we expect if we already know?</h3>
<p>The <b>conditional expected value</b> $E(X\mid S)$ is the expected value inside one branch. If rates fall, $E = 0.7\cdot 4 + 0.3\cdot 3.2 = 3.76$. If they do not, $E = 0.25\cdot 3 + 0.75\cdot 2 = 2.25$. The two together give back the unconditional value:</p>
<div class="fcard wide"><span class="flabel">Total probability rule for expected value</span>$$E(X) = E(X\mid S)P(S) + E(X\mid S^c)P(S^c)$$$$0.4\cdot 3.76 + 0.6\cdot 2.25 = 2.854$$</div>
<p>This is how forecasts live in practice. Today the analyst publishes 2.85. On the day the central bank cuts rates, the forecast becomes 3.76 at once, not because the analyst made a mistake before, but because one branch of the tree has fallen away.</p>
<viz tree>
<details class="derive"><summary>What happens to the uncertainty? (variance split into two parts)</summary>
<p>The total variance has two sources: we do not know which branch we will be on, and even on a branch we do not know the outcome.</p>
$$\sigma^2(X) = \underbrace{E\big[\sigma^2(X\mid S)\big]}_{\text{left after the news}} + \underbrace{\sigma^2\big[E(X\mid S)\big]}_{\text{removed by the news}}$$
<p>With our numbers the conditional variances are 0.1344 and 0.1875, and their weighted average is $0.4\cdot 0.1344 + 0.6\cdot 0.1875 = 0.166$. The conditional expected values vary by $0.4\cdot 0.906^2 + 0.6\cdot 0.604^2 = 0.547$. Together 0.713, a standard deviation of 0.845.</p>
<p>So 77% of the uncertainty comes from the interest rate decision. It tells the analyst where to spend time.</p></details>`],
      ['tr-bayes', 'Bayes’ formula', 'Bayes’ formula: turning the tree around', T`
<p>In a tree we go from cause to effect: <i>if</i> a company is going to default, how likely is it that our model raises an alarm? In real life we stand at the other end. The alarm has sounded, and we ask how likely a default is now.</p>
<div class="fcard wide"><span class="flabel">Bayes’ formula</span>$$P(E\mid I) = \frac{P(I\mid E)}{P(I)}\cdot P(E)$$<p class="small">updated probability = (probability of the information given the event / unconditional probability of the information) × prior probability</p></div>
<details class="derive"><summary>Derivation in two lines</summary>
<p>The joint probability can be written in two ways, depending on which event we start from:</p>
$$P(EI) = P(I\mid E)\,P(E) = P(E\mid I)\,P(I)$$
<p>Divide the last equality by $P(I)$, and we have the formula. $P(I)$ comes from the total probability rule: $P(I) = P(I\mid E)P(E) + P(I\mid E^c)P(E^c)$.</p></details>
<h3>Example: an early warning model</h3>
<p>Two percent of the companies in a loan portfolio default within a year. The model raises an alarm for 85% of those that will default, but by mistake also for 10% of the healthy ones. An alarm comes in. How worried should we be?</p>
<ol class="steps">
<li><b>Prior</b>$$P(D) = 0.02, \qquad P(D^c) = 0.98$$</li>
<li><b>Probability of an alarm, over both paths</b>$$P(I) = 0.85\cdot 0.02 + 0.10\cdot 0.98 = 0.017 + 0.098 = 0.115$$</li>
<li><b>Update</b>$$P(D\mid I) = \frac{0.017}{0.115} = 14.8\%$$</li>
</ol>
<p>Many people say 85%. The right answer is about 15%, because there are 49 healthy companies for every one that defaults, and even a small error rate among them produces many false alarms. The alarm is still valuable: it raised the probability more than seven times.</p>
<viz bayes>
<div class="box key"><p><b>A quick method without the formula:</b> imagine 1000 companies. 20 will default, 17 of them with an alarm. 980 are healthy, 98 of them with an alarm. So 17 of 115 alarms are real: 14.8%.</p></div>
<h3>More than two cases</h3>
<p>The formula works the same way with three or more. An analyst expects earnings above, in line with, or below the forecast with probabilities 0.45, 0.30 and 0.25. A company that beats the forecast announces an expansion with a probability of 75%, in line 20%, below 5%. Now an expansion is announced:</p>
<table class="t"><tr><th>Case</th><th>Prior</th><th>P(announcement | case)</th><th>Joint</th><th>Updated</th></tr>
<tr><td>above</td><td>0.45</td><td>0.75</td><td>0.3375</td><td><b>82.3%</b></td></tr>
<tr><td>in line</td><td>0.30</td><td>0.20</td><td>0.0600</td><td><b>14.6%</b></td></tr>
<tr><td>below</td><td>0.25</td><td>0.05</td><td>0.0125</td><td><b>3.0%</b></td></tr>
<tr><td>Sum</td><td>1.00</td><td></td><td>0.4100</td><td>100%</td></tr></table>
<p>If all prior probabilities are equal, they cancel, and only the conditional probabilities decide. Statisticians call these <b>diffuse priors</b>: we start without an opinion.</p>`],
      ['tr-prac', 'In practice', 'How is it used in practice?', T`
<ol class="steps">
<li><b>Find the question that matters most</b><span class="who">analyst</span><p>Which single piece of news would change the forecast most? It becomes the first branch.</p></li>
<li><b>Write down the prior before the news</b><span class="who">analyst</span><p>Afterwards everybody remembers having expected it. A written prior keeps us honest.</p></li>
<li><b>Ask both conditional questions</b><span class="who">analyst</span><p>How likely is this news if I am right? And how likely is it if I am <b>wrong</b>? News that is equally likely in both cases teaches us nothing.</p></li>
<li><b>Update, and note the new number</b><span class="who">analyst</span><p>The posterior is the prior for the next piece of news.</p></li>
<li><b>Translate it into a decision</b><span class="who">portfolio manager</span><p>A 15% default probability may already be enough to ask for more collateral, although a default is still unlikely.</p></li>
</ol>
<viz seq>
<div class="compare">
<div><b>Overreaction</b><p>Forgetting the prior: a single good quarter and “the manager is a genius”. This is base rate neglect.</p></div>
<div><b>Underreaction</b><p>Holding on to the prior in spite of repeated news. This is conservatism, another well-known bias of analysts.</p></div>
</div>
<p>Bayes’ formula is the yardstick between the two. It tells us how far a reasonable person should move.</p>`],
    ],
    deals: {
      tree: { w: 760, h: 300, aria: 'Probability tree for earnings per share', nodes: { O: { x: 70, y: 150, label: 'Start', w: 100 }, A: { x: 330, y: 80, label: 'Rates fall', kind: 'me', w: 140 }, B: { x: 330, y: 220, label: 'They do not', kind: 'mkt', w: 140 }, N0: { x: 655, y: 40, label: 'Strong sales: 4.00', sub: '0.4 · 0.7 = 0.28', w: 180, h: 52 }, N1: { x: 655, y: 113, label: 'Weak sales: 3.20', sub: '0.4 · 0.3 = 0.12', w: 180, h: 52 }, N2: { x: 655, y: 186, label: 'Strong sales: 3.00', sub: '0.6 · 0.25 = 0.15', w: 180, h: 52 }, N3: { x: 655, y: 259, label: 'Weak sales: 2.00', sub: '0.6 · 0.75 = 0.45', w: 180, h: 52 } },
        edges: [{ from: 'O', to: 'A', label: '40%', color: 'c3', side: -1 }, { from: 'O', to: 'B', label: '60%', color: 'c2' }, { from: 'A', to: 'N0', label: '70%', color: 'c3', side: -1 }, { from: 'A', to: 'N1', label: '30%', color: 'c2' }, { from: 'B', to: 'N2', label: '25%', color: 'c3', side: -1 }, { from: 'B', to: 'N3', label: '75%', color: 'c2' }],
        caption: 'Percentages on the arrows are conditional on the box where the arrow starts. The boxes on the right show the joint probability of the whole path.' },
    },
    viz: { ev: vizEv, tree: vizTree, bayes: vizBayes, seq: vizSeq },
    qa: [
      ['Why does the variance of a probability model not use n − 1?', T`Because there is no sample. The $n-1$ correction is needed when the mean is estimated from the same data as the variance, which makes the squared distances too small on average. In a probability model we do not estimate: we assume the complete list of outcomes and their probabilities. The expected value is then the true mean of the model, and the variance is the probability-weighted average of the squared distances from it. The uncertainty is elsewhere: whether the probabilities themselves are right. The formula cannot tell us that.`, ['no sample, no estimation', 'complete distribution', 'weights are probabilities', 'model risk remains']],
      ['Explain the difference between unconditional, conditional and joint probability with one example.', T`Take defaults and recessions. The <b>unconditional</b> probability of default, say 3%, is what we say knowing nothing about the economy. The <b>conditional</b> probability $P(D\mid R)$, say 8%, assumes that a recession has come. The <b>joint</b> probability is that both happen: with a 20% chance of recession $0.08\cdot 0.20 = 1.6\%$. They are linked by the multiplication rule $P(DR) = P(D\mid R)P(R)$. If the conditional and unconditional probabilities were equal, default and recession would be independent.`, ['three definitions', 'multiplication rule', 'numbers', 'independence']],
      ['What is a conditional expected value, and why do analysts use it?', T`It is the expected value of a variable assuming that a certain event has happened, $E(X\mid S)$. Analysts use it because their forecasts depend on scenarios: the earnings of a steel maker are different with and without a tariff. Writing down both conditional forecasts in advance has two advantages. When the news arrives, the revised forecast is ready immediately. And the weighted average of the conditional values must equal the published forecast, $E(X) = \sum E(X\mid S_i)P(S_i)$, which checks that the opinions are consistent.`, ['definition', 'scenario thinking', 'fast revision', 'consistency check']],
      ['What does Bayes’ formula do? Explain it without a formula.', 'It tells us how much new information should change our opinion. We start with a probability from before the news. Then we ask how much more likely this news is if our event is true than it is in general. If the news is twice as likely when the event is true, the probability doubles. If it is equally likely in both cases, nothing changes. The result mixes what we knew before with what we have just seen. Its weakness is that it needs a starting opinion, and two people with different starting points may still disagree after the same news, though less and less as the evidence grows.', ['prior and new information', 'ratio of likelihoods', 'uninformative news', 'dependence on the prior']],
      ['A test finds 90% of fraud cases and wrongly flags 5% of honest ones. Someone says: “If it flags a company, there is a 90% chance of fraud.” What is wrong?', T`The statement confuses $P(\text{flag}\mid\text{fraud}) = 90\%$ with $P(\text{fraud}\mid\text{flag})$. The second depends on how common fraud is. If 1% of companies commit fraud, then $0.90\cdot 0.01 = 0.9\%$ of all companies are rightly flagged and $0.05\cdot 0.99 = 4.95\%$ wrongly. Only $0.9/5.85 = 15\%$ of the flagged companies are guilty. The mistake is called <b>base rate neglect</b> or the inverse fallacy. The flag is still useful, since it raises the probability from 1% to 15%, but it is a reason to look closer and not a proof.`, ['two different conditional probabilities', 'base rate', 'calculation', 'use as a filter']],
      ['What are the main weaknesses of probability trees as a decision tool?', 'First, a tree contains only the scenarios we have thought of. Second, the probabilities are often subjective, and a precise-looking result hides this. Third, reality moves continuously, while a tree has a few separate outcomes. Fourth, with many steps the number of paths grows quickly and the tree becomes unreadable. Still, the tree forces us to state our assumptions, shows which of them matters, and makes revision easy. A good habit is to change the most doubtful probability by ten points and see whether the decision changes.', ['missing scenarios', 'subjective probabilities', 'discrete outcomes', 'sensitivity check']],
    ],
    probs: [
      ['Expected return and risk', 'A share returns 24% in a boom (probability 0.25), 10% in a normal year (0.55) and −15% in a recession (0.20). Find the expected return and the standard deviation.', [
        ['Expected return', T`$$0.25\cdot 24 + 0.55\cdot 10 + 0.20\cdot(-15) = 6 + 5.5 - 3 = 8.5\%$$`],
        ['Variance', T`$$0.25\cdot 15.5^2 + 0.55\cdot 1.5^2 + 0.20\cdot 23.5^2$$$$= 60.06 + 1.24 + 110.45 = 171.75$$`],
        ['Standard deviation', T`$$\sqrt{171.75} = 13.1\%$$`],
        ['Interpretation', 'Almost two thirds of the variance comes from the recession, although its probability is only 20%.']]],
      ['Tree and conditional expectation', 'A drug receives approval with a probability of 60%. With approval the company’s share will be worth 90 with a probability of 0.8 and 70 with 0.2. Without approval it will be worth 40 (0.5) or 24 (0.5). What is the expected value today, and what does it become after the decision?', [
        ['Conditional expected values', T`$$0.8\cdot 90 + 0.2\cdot 70 = 86$$$$0.5\cdot 40 + 0.5\cdot 24 = 32$$`],
        ['Unconditional', T`$$0.6\cdot 86 + 0.4\cdot 32 = 64.4$$`],
        ['After the decision', T`$$\text{approved: } \frac{86}{64.4} - 1 = +33.5\%$$$$\text{rejected: } \frac{32}{64.4} - 1 = -50.3\%$$`],
        ['Interpretation', 'Before the decision the price should be near 64 (ignoring discounting and a risk premium), a value the share will never have afterwards. This is why biotech shares jump on approval days.']]],
      ['Bayes with two cases', 'An analyst gives a 40% chance that a company beats its forecast. Companies that beat it raise their dividend in 65% of cases, the others in 15%. The dividend is raised. What is the updated probability?', [
        ['Unconditional probability of a raise', T`$$0.65\cdot 0.40 + 0.15\cdot 0.60 = 0.26 + 0.09 = 0.35$$`],
        ['Update', T`$$P(\text{beat}\mid\text{raise}) = \frac{0.26}{0.35} = 74.3\%$$`],
        ['And if the dividend is not raised?', T`$$\frac{0.35\cdot 0.40}{1 - 0.35} = \frac{0.14}{0.65} = 21.5\%$$`],
        ['Check', T`<p>The two posteriors, weighted by their probabilities, give back the prior: $0.35\cdot 74.3 + 0.65\cdot 21.5 = 40\%$. News can move our opinion either way, but on average it cannot.</p>`]]],
      ['Bayes with three cases', 'A central bank will raise (0.3), hold (0.5) or cut (0.2) its rate. The probability of a certain warning in the governor’s speech is 0.8 before a raise, 0.3 before a hold and 0.1 before a cut. The warning is heard. What are the updated probabilities?', [
        ['Joint probabilities', T`$$0.3\cdot 0.8 = 0.24, \quad 0.5\cdot 0.3 = 0.15, \quad 0.2\cdot 0.1 = 0.02$$`],
        ['Probability of the warning', T`$$0.24 + 0.15 + 0.02 = 0.41$$`],
        ['Updated', T`$$\frac{0.24}{0.41} = 58.5\%, \quad \frac{0.15}{0.41} = 36.6\%, \quad \frac{0.02}{0.41} = 4.9\%$$`],
        ['Interpretation', 'A raise is now the most likely outcome, but not certain. More than one third of such warnings are followed by no change.']]],
      ['Two signals', 'In the early warning example (prior 2%, alarm 85% and 10%) a second, independent model with the same error rates also raises an alarm. What is the probability of default now?', [
        ['New prior', 'The posterior after the first alarm: 14.78%.'],
        ['Update again', T`$$\frac{0.85\cdot 0.1478}{0.85\cdot 0.1478 + 0.10\cdot 0.8522} = \frac{0.1256}{0.2109} = 59.6\%$$`],
        ['Interpretation', 'Two agreeing signals raise the probability from 2% to 60%. The condition is that the two models are really independent. If both use the same balance sheet data, they make the same mistakes together, and the second alarm is worth much less.']]],
    ],
    mcq: [
      ['A project pays 100 with a probability of 0.3, 60 with 0.5 and 0 with 0.2. Its expected value is:', ['53.3', '60.0', '65.0'], 1, T`$30 + 30 + 0 = 60$. The 53.3 is the simple average without probabilities.`],
      ['For a probability model of returns, the variance is calculated by:', ['dividing the sum of squared deviations by n', 'dividing the sum of squared deviations by n − 1', 'weighting squared deviations by probability'], 2, 'There are no observations, so there is no n to divide by.'],
      ['P(A) = 0.5, P(B | A) = 0.4, P(B | Aᶜ) = 0.1. P(B) equals:', ['0.20', '0.25', '0.50'], 1, T`$0.4\cdot 0.5 + 0.1\cdot 0.5 = 0.25$.`],
      ['In a probability tree, the probabilities at the ends of the paths are:', ['conditional probabilities', 'joint probabilities', 'prior probabilities'], 1, 'They are the products along the path, so they belong to all the events of the path together.'],
      ['Expected EPS is 5 if a merger is approved (probability 0.7) and 3 if not. After the merger is rejected, the expected EPS is:', ['3.0', '4.0', '4.4'], 0, 'Only the branch “rejected” remains. The 4.4 was the unconditional value before the decision.'],
      ['Events A and B are independent, P(A) = 0.6 and P(B) = 0.5. P(A | B) is:', ['0.30', '0.50', '0.60'], 2, 'Independence means that knowing B does not change the probability of A.'],
      ['The prior probability of a recession is 20%. An indicator turns red in 90% of recessions and in 30% of other years. After a red signal, the probability of a recession is closest to:', ['43%', '60%', '90%'], 0, T`$0.18/(0.18 + 0.24) = 42.9\%$.`],
      ['New information is equally likely whether the event happens or not. The posterior probability is:', ['equal to the prior', 'higher than the prior', '50%'], 0, 'The ratio in Bayes’ formula is 1, so nothing changes.'],
      ['If the prior probabilities of all cases are equal, the updated probabilities depend on:', ['only the conditional probabilities of the information', 'only the priors', 'neither'], 0, 'Equal priors cancel from the numerator and the denominator.'],
      ['A test detects 95% of problem loans. To find the probability that a flagged loan is a problem loan, we also need:', ['only the false alarm rate', 'only the share of problem loans', 'both the false alarm rate and the share of problem loans'], 2, 'The denominator of Bayes’ formula contains both.'],
      ['The expected value of a random variable:', ['is the most likely outcome', 'may be a value that can never occur', 'is at least as large as the median'], 1, 'The expected number on a die is 3.5.'],
      ['News that a competitor failed raises the expected sales of a company from 100 to 130. Before the news, the expected sales of 100 were:', ['a mistake', 'an unconditional expectation', 'a posterior expectation'], 1, 'It was the weighted average over both branches, right for the information available then.'],
    ],
    sum: {
      formulas: [
        ['scenarios with probabilities', T`$\sum P(x_i)x_i$`, 'do the probabilities add up to 1?'],
        ['risk of a probability model', T`$\sum P(x_i)[x_i - E(X)]^2$`, 'no n − 1; take the root for the standard deviation'],
        ['“and”: both happen', T`$P(A\mid B)P(B)$`, 'if independent, simply P(A)P(B)'],
        ['the probability of an effect with several causes', T`$P(A\mid B)P(B) + P(A\mid B^c)P(B^c)$`, 'the cases must cover everything'],
        ['forecast before the news', T`$\sum E(X\mid S_i)P(S_i)$`, 'after the news only one term remains'],
        ['“given that the signal appeared”', T`$\frac{P(I\mid E)P(E)}{P(I)}$`, 'one path on top, all paths below'],
      ],
      mistakes: [['“85% detection means 85% certainty.”', 'The base rate decides too. Always calculate the share of true alarms among all alarms.'], ['“The branches of the whole tree add up to 1.”', 'At each node the branches add up to 1, and so do the ends of the paths.'], ['“After the news we average the two branches.”', 'After the news we stand on one branch.'], ['“Bayes’ denominator is P(I | E).”', 'It is the unconditional P(I), over all paths.']],
      terms: [['expected value', 'average of the outcomes weighted by probability'], ['conditional probability', 'probability given that something else has happened'], ['joint probability', 'probability that two events both happen'], ['total probability rule', 'adds up an event over all the ways it can happen'], ['conditional expected value', 'expected value inside one branch of the tree'], ['prior probability', 'our probability before the new information'], ['posterior probability', 'the updated probability after it'], ['base rate', 'how common the event is in general'], ['diffuse priors', 'equal starting probabilities']],
      goals: [['Calculate expected values, variances and standard deviations and use them in investment problems', '<a href="#tr-ev">Part 1</a>, T1, P1'], ['Write an investment problem as a probability tree and explain conditional expectations', '<a href="#tr-tree">Part 2</a>, T2, T3, T6, P2'], ['Calculate and interpret an updated probability with Bayes’ formula', '<a href="#tr-bayes">Part 3</a>, <a href="#tr-prac">Part 4</a>, T4, T5, P3 to P5']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. The rebuilt 2027 Quantitative Methods list has no separate module with this title, but expected values, conditional thinking and Bayes’ formula are used throughout the programme.',
    },
    defs: { EX: ['Expected value of X', 'The probability-weighted average of the outcomes.'], EXS: ['Conditional expected value', 'The expected value of X if the scenario S happens.'], PEI: ['Updated (posterior) probability', 'Probability of the event after the information has arrived.'], PIE: ['Probability of the information given the event', 'How often we see this signal when the event is true.'], PI: ['Unconditional probability of the information', 'How often we see this signal in total, over all cases.'], PE: ['Prior probability', 'Probability of the event before the information.'], s2: ['Variance (σ²)', 'Probability-weighted average of squared distances from the expected value.'], AB: ['Conditional probability', 'The probability of A if B has happened.'], J: ['Joint probability', 'The probability that A and B both happen.'], pxi: ['Probability of an outcome', 'The probability of the value with the number in the subscript.'], sg: ['Standard deviation (σ)', 'Square root of the variance.'] },
    symbols: [[T`E(X\mid S)`, 'EXS'], ['E(X)', 'EX'], [T`P(E\mid I)`, 'PEI'], [T`P(I\mid E)`, 'PIE'], ['P(I)', 'PI'], ['P(E)', 'PE'], [T`\sigma^2`, 's2'], [T`P(A\mid B)`, 'AB'], ['P(AB)', 'J'], ['P(x_i)', 'pxi'], [T`\sigma`, 'sg']],
    terms: [['earnings per share', 'Earnings per share (EPS)', 'Profit available to common shareholders divided by the number of shares.'], ['unconditional probabilit', 'Unconditional probability', 'The probability of an event when nothing more is known.'], ['conditional probabilit', 'Conditional probability', 'The probability of an event given that another has happened.'], ['joint probabilit', 'Joint probability', 'The probability that two events both happen.'], ['base rate neglect', 'Forgetting how common an event is in general when judging a signal.'], ['base rate', 'How common the event is before any signal.'], ['posterior', 'The updated probability after new information.'], ['prior', 'The probability before the new information.'], ['standard deviation', 'The square root of the variance: a typical distance from the expected value.'], ['inverse fallacy', 'Confusing the probability of A given B with the probability of B given A.'], ['false alarm', 'A signal although the event does not happen.'], ['collateral', 'An asset pledged by the borrower that the lender may sell if the loan is not repaid.'], ['independent', 'Independent events', 'Knowing one does not change the probability of the other.']],
  });
})();
