/* CFA Level III pathway · Private Wealth · Working with the Wealthy
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), g1 = sp(n1), mln = v => n0(v) + ' million', ml1 = v => n1(v) + ' million';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  const vizFiber = root => caseLab(root, 'Which goal of the family lies behind the decision?', 'The five goals of the FIBER scale.', [
    ['The family refuses a high offer, because the buyer would hold 51%.', 0, ''],
    ['The grandchildren wear the company’s logo on their school bags with pride.', 1, ''],
    ['The firm has sponsored the town’s football club for 40 years, although it brings no customers.', 2, ''],
    ['The unprofitable first shop stays open, because grandfather started there.', 3, ''],
    ['Every summer the grandchildren work in the plant, so that the business can be handed on to them.', 4, ''],
    ['A capable outside director is not appointed, because every key post belongs to the family.', 0, ''],
  ], ['Family control', 'Identification', 'Binding social ties', 'Emotional attachment', 'Renewal of family bonds']);

  function vizSew(root) {
    const f = frame(root, 'At what price would the family sell?', 'Independent valuation of the company: 60 million. Non-financial goals raise the price asked.');
    const c = slider(f.ctr, { label: 'Importance of control and legacy', min: 0, max: 10, step: 1, value: 6, format: v => n0(v) + ' / 10' }, upd);
    const e = slider(f.ctr, { label: 'Endowment effect', min: 0, max: 0.4, step: 0.05, value: 0.15, format: p0 }, upd);
    const o = slider(f.ctr, { label: 'Best offer', min: 40, max: 120, step: 1, value: 72, format: mln }, upd);
    const j = slider(f.ctr, { label: 'Name and jobs guaranteed by the buyer', min: 0, max: 1, step: 0.1, value: 0, format: p0 }, upd);
    function upd() {
      const S = c.value * 0.04 * 60, S2 = S * (1 - 0.6 * j.value), B = 60 * e.value, A = 60 + S2 + B, k = 100 / 120;
      f.plot.innerHTML = bars([{ label: 'Valuation', off: 0, w: 60 * k, color: C1, text: '60.0' }, { label: 'Emotional and social value', off: 60 * k, w: S2 * k, color: C4, text: g1(S2) }, { label: 'Overvaluation of what is ours', off: (60 + S2) * k, w: B * k, color: C2, text: g1(B) }, { label: 'Offer', off: 0, w: o.value * k, color: o.value >= A ? C3 : MUTED, text: n1(o.value) }]);
      f.out.innerHTML = `<span>Lowest acceptable price: <b>${n1(A)} million</b></span><span><b>${o.value >= A ? 'they sell' : 'they do not sell'}</b></span>`;
      explain(f.calc, [
        ['Emotional and social value (4% for every point, reduced by up to 60% by guarantees):', T`${c.value}\cdot 4\%\cdot 60\cdot(1 - 0.6\cdot ${F(j.value, 1)}) = ${F(S2, 1)}`],
        ['Endowment effect:', T`${P(e.value, 0)}\cdot 60 = ${F(B, 1)}`],
        ['Price asked:', T`60 + ${F(S2, 1)} + ${F(B, 1)} = ${F(A, 1)}`],
        ['The first is a genuine value of the family, and has to be respected. The second is a bias, and an independent valuation helps against it. A buyer who keeps the name may pay less.', null],
      ]);
    }
    upd();
  }

  function vizHof(root) {
    const f = frame(root, 'Hofstede’s six dimensions: how should we talk to the client?', 'Set the client’s culture (0–100). The recommendations are starting points, not certainties: the individual is always more important than the average.');
    const D = [['Power distance', 70, 'Address the head of the family first; ask separately what others think.', 'Invite everybody to the same table.'], ['Individualism', 30, 'Personal goals and results.', 'Goals of the family and community; common decision.'], ['Masculinity', 45, 'Emphasise performance and success.', 'Emphasise care, quality of life, cooperation.'], ['Uncertainty avoidance', 75, 'Detailed documents, rules, lower risk.', 'Flexible plan, more room for risk.'], ['Long-term orientation', 80, 'Plan for generations.', 'Show quick, visible results.'], ['Indulgence', 25, 'Budget for enjoyment, travel, gifts.', 'Modest lifestyle; do not push spending or visible luxury.']];
    const S = D.map(d => slider(f.ctr, { label: d[0], min: 0, max: 100, step: 5, value: d[1], format: n0 }, upd));
    function upd() {
      f.plot.innerHTML = bars(D.map((d, i) => ({ label: d[0], off: 0, w: S[i].value, color: S[i].value > 60 ? C1 : S[i].value < 40 ? C4 : MUTED, text: S[i].value > 60 ? 'high' : S[i].value < 40 ? 'low' : 'medium' })));
      const K = D.map((d, i) => [d, S[i].value]).filter(x => x[1] > 60 || x[1] < 40);
      f.out.innerHTML = `<span>Marked features: <b>${K.length}</b></span>`;
      explain(f.calc, K.length ? K.map(([d, v]) => [`<b>${d[0]}: ${v > 60 ? 'high' : 'low'}.</b> ${v > 60 ? d[2] : d[3]}`, null]) : [['No dimension stands out: ask, do not assume.', null]]);
    }
    upd();
  }

  const vizBias = root => caseLab(root, 'Which bias speaks?', '', [
    ['“I bought it at 80. I will not sell until it is back there.”', 0, '', '', ['Anchoring', 'Availability', 'Confirmation']],
    ['“After last month’s plane crash I certainly will not buy airline shares.”', 1, '', '', ['Anchoring', 'Availability', 'Endowment']],
    ['“I always knew that the market would fall.”', 2, '', '', ['Framing', 'Loss aversion', 'Hindsight']],
    ['“This fund has a 90% chance of success” sounds better than “it fails in one case out of ten”.', 0, '', '', ['Framing', 'Hindsight', 'Self-interest']],
    ['“My father’s vineyard is worth twice as much as the appraiser says.”', 2, '', '', ['Availability', 'Confirmation', 'Endowment']],
    ['Reads only analyses which support the purchase.', 1, '', '', ['Anchoring', 'Confirmation', 'Hindsight']],
    ['Sells winners at once, keeps losers for years.', 2, '', '', ['Framing', 'Availability', 'Disposition effect']],
  ], ['', '', '']);

  function vizPt(root) {
    const f = frame(root, 'Loss aversion: why do we refuse a good bet?', 'A coin toss: you win or lose with equal probability.');
    const g = slider(f.ctr, { label: 'Gain', min: 0, max: 200, step: 5, value: 150, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loss', min: 0, max: 200, step: 5, value: 100, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'A loss hurts', min: 1, max: 3, step: 0.05, value: 2.25, format: v => n2(v) + '× as much' }, upd);
    function upd() {
      const v = x => x >= 0 ? x ** 0.88 : -a.value * (-x) ** 0.88, V = (v(g.value) + v(-l.value)) / 2, X = linspace(-200, 200, 160), need = l.value * a.value ** (1 / 0.88);
      draw(f.plot, { height: 210, x: { domain: [-200, 200], label: 'Gain or loss', format: n0 }, y: { domain: [v(-200) * 1.05, 120], label: 'Felt value', format: n0 }, series: [{ type: 'vline', value: 0, color: MUTED }, { type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, v(x)]), color: C1, width: 3 }, { type: 'points', data: [[g.value, v(g.value)]], color: C3, r: 6 }, { type: 'points', data: [[-l.value, v(-l.value)]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Expected money: <b>${g1((g.value - l.value) / 2)}</b></span><span>Felt value: <b>${g1(V)}</b></span><span><b>${V > 0 ? 'accepts' : 'refuses'}</b></span><span>Gain needed for acceptance: <b>${n0(need)}</b></span>`;
      explain(f.calc, [
        ['Felt value of the gain and of the loss:', T`${g.value}^{0.88} = ${F(v(g.value), 1)};\qquad -${F(a.value, 2)}\cdot ${l.value}^{0.88} = ${F(v(-l.value), 1)}`],
        ['Average:', T`\frac{${F(v(g.value), 1)} - ${F(-v(-l.value), 1)}}{2} = ${F(V, 1)}`],
        ['Someone who looks at the portfolio daily sees a loss nearly every second day. Less frequent, goal-based reports hurt less and lead to better decisions.', null],
      ]);
    }
    upd();
  }

  const vizStage = root => caseLab(root, 'Which stage of wealth identity?', '', [
    ['Lottery winner: two cars, holiday for twenty friends, in six weeks.', 0, ''],
    ['Heir: “Old friends behave differently with me. I am beginning to see that money changes things.”', 1, ''],
    ['“I am a doctor, a mother, and also rich. It is a part of me, but not the main one.”', 2, ''],
    ['The family gives according to a plan, works because it likes to, and prepares its children for responsibility.', 3, ''],
    ['Founder a month after the sale of the company: excitement, disbelief, impulsive investments.', 0, ''],
  ], ['Honeymoon', 'Wealth acceptance', 'Identity consolidation', 'Balance']);

  const vizScript = root => caseLab(root, 'Which money script?', 'Unconscious beliefs from childhood.', [
    ['“Rich people are greedy. I am almost ashamed of the inheritance.”', 0, '', 'Avoidance: does not open letters from the bank, gives it away.'],
    ['“If I had just another million, everything would be in order.”', 1, ''],
    ['“A person is worth as much as they own.” Buys the newest car.', 2, '', 'Status: overspending, showing off.'],
    ['“We do not talk about money. One must always save for hard times.”', 3, '', 'Vigilance: healthy saving, but may be unable to enjoy it.'],
    ['Works 80 hours a week in the belief that money will solve the family’s problems.', 1, ''],
  ], ['Avoidance', 'Worship', 'Status', 'Vigilance']);

  function vizGen(root) {
    const f = frame(root, 'Will the wealth last to the third generation?', 'Wealth today: 40 million, one family. A generation is 30 years. Real values.');
    const r = slider(f.ctr, { label: 'Real return after tax and costs', min: 0, max: 0.06, step: 0.0025, value: 0.035, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Spending', min: 0, max: 0.08, step: 0.0025, value: 0.04, format: v => p2(v) + ' of wealth' }, upd);
    const k = slider(f.ctr, { label: 'Children per family', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Estate tax', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const g = ((1 + r.value) * (1 - s.value)) ** 30, G = [0, 1, 2].map(i => { const W = 40 * (g * (1 - t.value)) ** i, H = k.value ** i; return [i, W, H, W / H]; }), M = Math.max(...G.map(x => x[3]));
      f.plot.innerHTML = table(['Generation', 'Wealth of the family, million', 'Families', 'Per family, million'], G.map(x => [['Founder', 'Children', 'Grandchildren'][x[0]], n1(x[1]), n0(x[2]), n2(x[3])])) + bars(G.map(x => ({ label: ['Founder', 'Children', 'Grandchildren'][x[0]], off: 0, w: x[3] / M * 100, color: [C1, C4, C5][x[0]], text: n2(x[3]) + ' m' })));
      const need = 1 - (1 / ((1 - t.value) / k.value)) ** (1 / 30) / (1 + r.value);
      f.out.innerHTML = `<span>Per family of grandchildren: <b>${n2(G[2][3])} million</b>, ${p0(G[2][3] / 40)} of the founder’s</span><span>Spending at which each family remains as rich: <b>${need > 0 ? p2(need) : 'impossible, not even with zero spending'}</b></span>`;
      explain(f.calc, [
        ['Growth within a generation:', T`\big(${F(1 + r.value, 4)}\cdot ${F(1 - s.value, 4)}\big)^{30} = ${F(g, 3)}`],
        ['One generation later, per family:', T`\frac{40\cdot ${F(g, 3)}\cdot(1 - ${F(t.value, 2)})}{${k.value}} = ${F(G[1][3], 2)}`],
        ['“The first generation creates it, the second maintains it, the third spends it”: often not wastefulness, only division, tax and time.', null],
      ]);
    }
    upd();
  }

  function vizFo(root) {
    const f = frame(root, 'What kind of family office is worth it?', 'Yearly cost, million. Single-family office: 2.2 million fixed + 0.10%. Virtual: 0.45 million + 0.35%. Multi-family: 0.60%, at least 0.15 million.');
    const w = slider(f.ctr, { label: 'Wealth of the family', min: 10, max: 1200, step: 10, value: 150, format: mln }, upd);
    const p = slider(f.ctr, { label: 'Value of privacy and tailoring in an own office', min: 0, max: 1.5, step: 0.1, value: 0, format: v => n1(v) + ' million a year' }, upd);
    const C = [['Single-family office', x => 2.2 + 0.001 * x, C1], ['Virtual family office', x => 0.45 + 0.0035 * x, C4], ['Multi-family office', x => Math.max(0.15, 0.006 * x), C5]];
    function upd() {
      const c = C.map((k, i) => k[1](w.value) - (i === 0 ? p.value : 0)), b = c.indexOf(Math.min(...c)), X = linspace(10, 1200, 80);
      draw(f.plot, { height: 210, x: { domain: [10, 1200], label: 'Wealth, million', format: n0 }, y: { domain: [0, 7.5], label: 'Yearly cost, million', format: n1 }, legend: C.map(k => ({ label: k[0], color: k[2] })), series: [{ type: 'vline', value: w.value, color: MUTED }, ...C.map((k, i) => ({ type: 'line', data: X.map(x => [x, Math.max(0, k[1](x) - (i === 0 ? p.value : 0))]), color: k[2], width: 2.5 }))] });
      f.out.innerHTML = C.map((k, i) => `<span>${k[0]}: <b>${n2(k[1](w.value))}</b> (${p2(k[1](w.value) / w.value)})</span>`).join('') + `<span>Best: <b>${C[b][0]}</b></span>`;
      explain(f.calc, [
        ['Single:', T`2.2 + 0.10\%\cdot ${w.value} = ${F(C[0][1](w.value), 2)}`],
        ['Virtual:', T`0.45 + 0.35\%\cdot ${w.value} = ${F(C[1][1](w.value), 2)}`],
        ['Multi-family:', T`\max(0.15;\ 0.60\%\cdot ${w.value}) = ${F(C[2][1](w.value), 2)}`],
        ['An own office has large fixed costs, so it is worth it only for very large wealth, unless privacy is worth more to the family than money.', null],
      ]);
    }
    upd();
  }

  const vizGov = root => caseLab(root, 'Which tool of governance does the family need?', '', [
    ['They want to put down in a few sentences what they believe in.', 0, ''],
    ['Written rules are needed: who may work in the company, how shares can be sold, how disputes are settled.', 1, ''],
    ['Forty relatives cannot decide together; they elect seven representatives.', 2, ''],
    ['They also want to hear the opinion of outsiders about strategy.', 3, ''],
    ['They want to organise their donations, with roles for the young.', 4, ''],
    ['Strict confidentiality within the family, yet representation of all branches.', 2, '', 'The advisory board would let in outsiders.'],
  ], ['Mission statement', 'Family constitution', 'Family council', 'Family advisory board', 'Family foundation']);

  KT.chapter({
    id: 'cfa3pw/wealthy', level: 'III',
    kicker: 'CFA Level III pathway · Private Wealth',
    title: 'Working with the Wealthy',
    lead: 'A family does not sell its loss-making first shop, an heir is ashamed of the inheritance, brothers do not speak. Here numbers are only half of the job. This chapter gives a language for the other half: culture, bias, trust, and rules for deciding together.',
    tex: T`v(x) = \begin{cases}\htmlClass{c-beta}{x^{a}} & x \ge 0\\ \htmlClass{c-prem}{-\lambda(-x)^{a}} & x \lt 0\end{cases}`,
    legend: [['c-beta', 'joy of a gain'], ['c-prem', 'pain of a loss']],
    story: [
      ['ww-dyn', '<circle cx="36" cy="18" r="9" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="84" cy="18" r="9" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="48" r="9" fill="var(--hero-accent)"/><path d="M36 28 V34 H84 V28 M60 34 V39" fill="none" stroke="currentColor" stroke-width="4"/>', 'Family and human dynamics', 'Goals, culture, biases, identity'],
      ['ww-skill', '<path d="M14 10 H72 V38 H40 L26 50 V38 H14 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M82 24 H106 V50 H96 V60 L84 50 H58" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Skills of the adviser', 'Segments, trust, values, questions'],
      ['ww-uhnw', '<path d="M18 56 V26 L60 8 L102 26 V56 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M36 56 V34 M52 56 V34 M68 56 V34 M84 56 V34" stroke="var(--hero-accent)" stroke-width="4"/>', 'Ultra-wealthy clients', 'Family offices, ten domains'],
      ['ww-gov', '<rect x="26" y="8" width="68" height="48" fill="none" stroke="currentColor" stroke-width="4"/><path d="M36 20 H84 M36 30 H84 M36 40 H64" stroke="currentColor" stroke-width="3"/><path d="M70 48 L78 40 L88 50" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Family governance', 'Constitution, council, foundation'],
    ],
    secs: [
      ['ww-theory', 'Theory', 'Theory: money is about relationships, too', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Socioemotional wealth</b><p>Non-financial value of a family business to the family.</p></div>
<div><b>FIBER</b><p>Five goals: control, identification, social ties, emotions, renewal of bonds.</p></div>
<div><b>Wealth identity</b><p>How wealth fits into a person’s image of themselves.</p></div>
<div><b>Money script</b><p>Unconscious belief about money from childhood.</p></div>
<div><b>Acquirer / inheritor</b><p>Made the wealth / received it.</p></div>
<div><b>Head trust / heart trust</b><p>Based on evidence of competence / on emotional bond.</p></div>
<div><b>Fiduciary duty</b><p>The client’s interest comes before one’s own.</p></div>
<div><b>Family governance</b><p>Structures and rules for common decisions.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Daniel Kahneman</b> and <b>Amos Tversky</b> described in 1979 with simple questions how people really decide on risk; Kahneman received the Nobel Prize for it in 2002. <b>Geert Hofstede</b> discovered the dimensions of culture in the questionnaires of IBM employees from dozens of countries. The question of family firms was raised by <b>Luis Gómez-Mejía</b> and co-authors: Spanish olive oil mills accepted higher risk of failure rather than join a cooperative and lose control. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The best plan is worthless if the family does not carry it out. A decision which looks irrational financially is often rational if we know what else is at stake: name, control, peace in the family. The adviser’s first task is therefore to listen, the second to separate <b>values</b> (to be respected) from <b>biases</b> (to be handled).</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Models describe averages.</b> A Finnish or a Brazilian client is first of all a person.</p>
<p><b>2. The client says what they think.</b> Often they say what is expected of them.</p>
<p><b>3. The family is a unit.</b> It has members with different goals; the client is not always the one who speaks.</p>
<p><b>4. The adviser is free of bias.</b> No one is; checklists and a second opinion help.</p>
</div>`],
      ['ww-dyn', 'Family dynamics', 'Family and human dynamics', T`
<viz fiber>
<viz sew>
<h3>Culture</h3>
<table class="t"><tr><th>Dimension</th><th>High</th><th>Low</th></tr>
<tr><td>Power distance</td><td>inequality accepted, one person decides</td><td>equal voices</td></tr>
<tr><td>Individualism</td><td>I</td><td>we</td></tr>
<tr><td>Masculinity (Hofstede’s term)</td><td>success, competition</td><td>care, quality of life</td></tr>
<tr><td>Uncertainty avoidance</td><td>rules, little risk</td><td>flexibility</td></tr>
<tr><td>Long-term orientation</td><td>future, saving</td><td>present, tradition</td></tr>
<tr><td>Indulgence</td><td>free enjoyment</td><td>restraint</td></tr></table>
<viz hof>
<h3>Behavioural biases</h3>
<p>Traditional finance assumes stable preferences and cool logic. In reality we use rules of thumb and feelings, and are influenced by supposedly irrelevant factors.</p>
<viz bias>
<viz pt>
<h3>Wealth identity</h3>
<p>It depends on <b>personality</b>, <b>age</b> (later is harder), <b>family experience</b> and <b>culture</b>. Four stages: honeymoon, acceptance, consolidation, balance.</p>
<viz stage>
<viz script>
<p><b>Entrepreneurs</b> are, by research, outgoing, disciplined, open to new things, less agreeable, and emotionally stable. A portfolio is boring to them; the control which they are used to in their company is missing.</p>`],
      ['ww-skill', 'Adviser’s skills', 'Skills: segmenting, winning trust, communicating, teaching', T`
<table class="t"><tr><th>Segmentation by</th><th>Useful for</th><th>Limit</th></tr>
<tr><td>Assets</td><td>range of services</td><td>says nothing about goals</td></tr>
<tr><td>Generation (boomers, X, Y, Z)</td><td>life events: retirement, inheritance</td><td>stereotypes</td></tr>
<tr><td>Source of wealth</td><td>entrepreneur, executive, heir, sudden wealth</td><td>often mixed</td></tr></table>
<p><b>Acquirer’s dilemma:</b> pressure and change of life brought by wealth. <b>Inheritor’s dilemma:</b> living up to the legacy, with parental control, distrust of others, anxiety, and the question whether to work at all.</p>
<h3>Seven principles of fiduciary care</h3>
<p>Integrity, objectivity, competence, fairness, confidentiality, professionalism, diligence.</p>
<h3>Trust</h3>
<p><b>Head trust</b> (cognition-based) is built on proof: accurate reports, promises kept. <b>Heart trust</b> (affect-based) on feeling. By research the most important factor in every age and wealth group is <b>empathy</b>.</p>
<h3>Values cards</h3>
<p>The client sorts dozens of values (security, freedom, family, creativity...) by importance. Dangers: <b>overload</b> (too many cards), <b>social desirability</b> (we choose what sounds good), <b>polysemy</b> (one word, several meanings). So always ask: “What does this mean to you?”</p>
<h3>Nine methods of conversation</h3>
<table class="t"><tr><th>Method</th><th>Example</th></tr>
<tr><td>Listening, open questions, summary</td><td>“Tell me more about it.”</td></tr>
<tr><td>Rating scale</td><td>“How important is it on a scale of 1–10?”</td></tr>
<tr><td>“What if” questions</td><td>“What if you retired tomorrow?”</td></tr>
<tr><td>Past, present, future</td><td>“Where did you learn about money?”</td></tr>
<tr><td>Strengths, former successes</td><td>“How did you solve it last time?”</td></tr>
<tr><td>Involving others</td><td>“What would your daughter say?”</td></tr>
<tr><td>Impact of change</td><td>sale of company, children leaving home</td></tr>
<tr><td>Common ground</td><td>“On what do you all agree?”</td></tr>
<tr><td>Priorities</td><td>“What must be done this month?”</td></tr></table>
<p><b>Teaching:</b> short, repeated lessons in the family’s language; for the young, a small own portfolio and a role in donations.</p>`],
      ['ww-uhnw', 'Ultra-wealthy', 'The ultra-wealthy and family offices', T`
<p><b>Five distinguishing features:</b> they resemble institutions more than private clients; their situation is more complex (companies, trusts, countries); their horizon spans generations; privacy and security are more important; they need cooperation of more specialists.</p>
<viz gen>
<table class="t"><tr><th>Family office</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Embedded (in the company)</td><td>convenient, taxation of company and family together</td><td>only business assets, not holistic; confidentiality, mixed costs</td></tr>
<tr><td>Virtual</td><td>small staff, lower cost, whole family’s interests</td><td>outsourced experts are harder to integrate</td></tr>
<tr><td>Classic single-family</td><td>full control, privacy</td><td>high fixed cost</td></tr>
<tr><td>Multi-family</td><td>economies of scale, collective experience</td><td>less personal; profit goal of its own</td></tr>
<tr><td>Professional (institution behind it)</td><td>range of services of a bank</td><td>conflict of interest with own products</td></tr></table>
<viz fo>
<h3>Ten domains of family wealth</h3>
<p>Investment; estate and law; philanthropy; risk management (home, art, cyber, security); governance; leadership and transition; education of the young; family dynamics; health and well-being; relationship with advisers.</p>
<p><b>How do they choose an adviser?</b> Empathy, objectivity, expertise, privacy, creativity with collaboration, confidence; and almost always by personal recommendation.</p>`],
      ['ww-gov', 'Governance', 'A lasting framework for common decisions', T`
<p><b>Principles:</b> competent decision makers, objective decisions, cooperation of generations, trust and integrity, transparency, independent oversight, fairness (also to those not present and not yet born).</p>
<deal gov>
<viz gov>
<h3>How is a family constitution born?</h3>
<ol class="steps">
<li><b>Input</b><p>Everyone tells how decisions are made today.</p></li>
<li><b>Engagement</b><p>Open information, so that everybody feels it is their own.</p></li>
<li><b>Strengths and weaknesses</b><p>Written summary of the present, informal way.</p></li>
<li><b>Family meeting</b><p>Discussion and agreement on the direction.</p></li>
<li><b>Commitment</b><p>All take part in writing it, and sign it.</p></li>
</ol>
<p>The constitution is a <b>living document</b>: it has to be reviewed every few years and at every major event (marriage, death, sale of the company). It usually does not bind legally, so what matters in law has to be written into shareholders’ agreements, wills and trust deeds, too.</p>`],
      ['ww-prac', 'In practice', 'How is it done in practice? A family with a hotel chain', T`
<ol class="steps">
<li><b>First call</b><span class="who">founder, aged 71</span><p>“My daughter wants to sell, my son wants to build. Tell me who is right.”</p></li>
<li><b>Separate talks</b><span class="who">adviser</span><p>Half an hour with each; common: they are afraid to talk about father’s health.</p></li>
<li><b>Values</b><p>Twelve cards instead of eighty; independence and hospitality are in everybody’s top three.</p></li>
<li><b>Facts</b><span class="who">independent expert</span><p>Company worth 85 million; the founder thought 130 (endowment effect).</p></li>
<li><b>Options</b><p>Sale, minority investor, separation of property and operation.</p></li>
<li><b>Decision</b><p>30% goes to an investor; the son runs the company, the daughter receives the money and a seat on the council.</p></li>
<li><b>Structure</b><p>Virtual family office, council of five, constitution in eight months.</p></li>
<li><b>Review</b><p>Every second year, and when a grandchild turns 25.</p></li>
</ol>`],
    ],
    deals: {
      gov: { w: 740, h: 330, aria: 'Structures of family governance', nodes: { F: { x: 370, y: 45, label: 'Whole family', sub: 'mission, constitution', kind: 'me', w: 180 }, C: { x: 370, y: 165, label: 'Family council', sub: 'representatives', kind: 'me', w: 160 }, A: { x: 105, y: 165, label: 'Advisory board', sub: 'with outsiders', kind: 'mkt', w: 150 }, O: { x: 640, y: 80, label: 'Family office', kind: 'bank', w: 140 }, D: { x: 640, y: 250, label: 'Foundation', kind: 'bank', w: 130 } }, edges: [{ from: 'F', to: 'C', label: 'elects', color: 'c1' }, { from: 'A', to: 'C', label: 'advice', color: 'c4' }, { from: 'C', to: 'O', label: 'direction', color: 'c3' }, { from: 'C', to: 'D', label: 'goals, roles', color: 'c5' }], caption: 'The constitution describes who decides what, and how a dispute is settled. The office carries it out.' },
    },
    viz: { fiber: vizFiber, sew: vizSew, hof: vizHof, bias: vizBias, pt: vizPt, stage: vizStage, script: vizScript, gen: vizGen, fo: vizFo, gov: vizGov },
    qa: [
      ['What is socioemotional wealth, and what are the five elements of the FIBER scale?', 'It is the non-financial value which a family draws from owning a business. The five elements: family control, identification with the firm, binding social ties, emotional attachment, and renewal of family bonds through succession. This explains why a family may accept a lower profit or refuse a good offer.', ['non-financial value', 'five elements', 'decisions beyond profit']],
      ['Distinguish loss aversion from risk aversion, and explain the disposition effect.', 'Risk aversion means that a certain amount is preferred to an uncertain one with the same expectation. Loss aversion is measured from a reference point: a loss hurts about twice as much as an equal gain pleases. Therefore people sell winners too early to make sure of joy, and hold losers too long in order not to face the loss.', ['reference point', 'loss > gain', 'winners sold, losers kept']],
      ['How can an adviser build trust?', 'Competence and reliability build cognition-based trust: precise reports, promises kept, transparent fees. Attention, listening and shared values build affect-based trust. By research empathy matters most in every group. Trust grows slowly and is lost at once, for example by a hidden commission.', ['head trust', 'heart trust', 'empathy']],
      ['Compare the forms of family office.', 'An embedded office works within the company: convenient, but handles mostly business assets. A virtual office is a small separate organisation with outsourced experts: cheaper and holistic. A multi-family office serves several families with economies of scale and experience, but is less personal and has its own profit goal. The choice depends on wealth, complexity and need for privacy.', ['embedded', 'virtual', 'multi-family']],
      ['How does a family create lasting governance?', 'First every member tells how decisions are made today; strengths and weaknesses are summarised in writing; at a family meeting they agree on a direction; then all take part in writing the constitution. It names the mission, council, advisory board, rules of the company, and settlement of disputes. It has to be reviewed regularly.', ['input of all', 'written summary, meeting', 'common writing, review']],
    ],
    probs: [
      ['Prospect value (3 points)', 'v(x) = x^0.88 for gains, −2.25·(−x)^0.88 for losses. A client may win 300 or lose 150 with equal probability. Expected money? Do they accept?', [
        ['Money', T`$$(300 - 150)/2 = +75$$`],
        ['Felt value', T`$$\frac{151.3 - 2.25\cdot 82.2}{2} = \frac{151.3 - 185.0}{2} = -16.8$$`],
        ['Decision', 'They refuse a favourable bet. If the same decision is shown as one of twenty in a portfolio, they may accept.']]],
      ['Wealth across generations (4 points)', '30 million; real return 3%, spending 2.5% of wealth, 30 years, two children, no tax. How much per child in 30 years? What if they have four?', [
        ['Growth', T`$$(1.03\cdot 0.975)^{30} = 1.136$$`],
        ['Two children', T`$$30\cdot 1.136/2 = 17.0\ \text{million}$$`],
        ['Four', T`$$8.5\ \text{million}$$`]]],
      ['Identify (5 points)', 'A client: “I inherited the forest from my uncle; I would not sell it for twice its price. Anyway, last year I said that prices would rise. My brother-in-law’s fund went bankrupt, so funds are dangerous.” Name three biases and a treatment for each.', [
        ['Endowment', 'Independent valuation; question: would you buy it today at this price?'],
        ['Hindsight', 'Written record of forecasts.'],
        ['Availability', 'Data on many funds instead of one story.']]],
      ['Choose an office (4 points)', 'A family owns a company worth 45 million and 25 million in other assets; the finance director also does the family’s taxes. They want privacy, the whole picture, and low costs. Recommend with two reasons.', [
        ['Recommendation', 'Virtual family office.'],
        ['Reason 1', 'It covers all assets, not only the company, unlike the present embedded solution.'],
        ['Reason 2', 'Small own staff with outsourced experts: a classic single office would be too expensive for 70 million.']]],
      ['Governance (4 points)', 'Three branches, 24 members, frequent arguments over dividends, young members feel left out. Recommend two structures and describe the first two steps.', [
        ['Family council', 'Two representatives from each branch and one from the young.'],
        ['Constitution', 'Dividend policy, employment, sale of shares, settlement of disputes.'],
        ['Steps', 'Interviews with everybody; written summary of strengths and weaknesses for a family meeting.']]],
    ],
    vignette: '<p><b>Case.</b> The <b>Aldana</b> family owns a shipping company worth 90 million and has 60 million of other assets in three countries. The founder, <b>Ramiro</b> (74), decides everything alone; his daughter <b>Ines</b> would like written rules. Ramiro refused an offer of 110 million because the buyer would have taken a majority: “This company is our name.” He says the company is worth 150 million “because I built it”.</p><p>Their nephew <b>Teo</b> inherited 5 million two months ago; he has since bought two boats and invited his friends for a trip. The family’s taxes are handled by the company’s finance department. They would like to preserve complete confidentiality.</p><p>Their adviser <b>Mira</b> begins with values cards: 80 cards, one hour.</p>',
    mcq: [
      ['Refusing the offer because of the majority reflects first of all:', ['family control', 'binding social ties', 'renewal of family bonds'], 0, 'The first element of FIBER.'],
      ['“This company is our name” expresses:', ['identification', 'power distance', 'disposition effect'], 0, 'The company is part of the family’s identity, a type of socioemotional wealth. This also explains why a good offer was refused.'],
      ['Ramiro’s valuation of 150 million is best explained by:', ['the endowment effect', 'availability', 'framing'], 0, 'What one owns and has built oneself seems to be worth more than what others would pay.'],
      ['Ramiro’s way of deciding indicates:', ['high power distance', 'low power distance', 'high indulgence'], 0, 'Unequal power is accepted as natural. With low power distance decisions would be discussed together.'],
      ['Ines’s wish for written rules indicates:', ['higher uncertainty avoidance', 'lower uncertainty avoidance', 'short-term orientation'], 0, 'Clear rules reduce uncertainty about what will happen later.'],
      ['Teo’s stage of wealth identity:', ['honeymoon', 'acceptance', 'consolidation'], 0, 'Shortly after receiving the money, euphoria and spending dominate. Consolidation and acceptance come much later.'],
      ['The family’s present solution for taxes resembles:', ['an embedded family office', 'a virtual family office', 'a multi-family office'], 0, 'The company’s employees also look after private affairs. This is cheap, but mixes interests and reduces confidentiality.'],
      ['Which would fit their other assets in three countries, with moderate costs?', ['a virtual family office', 'the present solution', 'execution-only brokerage'], 0, 'A small core coordinates external specialists. A complete office of their own would hardly pay with 60 million.'],
      ['The main danger of Mira’s 80 cards in an hour:', ['overload', 'churning', 'loss aversion'], 0, 'Too many choices in too little time tire people, and the results become arbitrary.'],
      ['For common decisions with full confidentiality Mira should recommend a:', ['family council', 'family advisory board', 'public foundation'], 0, 'The advisory board has outside members.'],
      ['The factor most important for building trust, by research:', ['empathy', 'low fees', 'number of qualifications'], 0, 'Clients want to feel understood. Fees and qualifications are regarded as a prerequisite, but do not create the bond.'],
      ['The family constitution should be written:', ['with the active participation of every member', 'by Ramiro alone', 'only by the lawyer'], 0, 'People keep rules they have helped to formulate. If they were only presented by the founder or lawyer, they would hardly be followed later.'],
    ],
    sum: {
      formulas: [['value function', T`$v(x) = x^a,\ -\lambda(-x)^a$`, 'typically a = 0.88, λ = 2.25'], ['wealth per family after a generation', T`$\frac{W(1 + r)^n(1 - s)^n(1 - t)}{k}$`, 'k children'], ['price asked by the family', 'valuation + socioemotional value + endowment effect', 'the last one is a bias']],
      mistakes: [['Every irrational-looking decision is a bias.', 'It may be a value of the family.'], ['Culture determines the client.', 'It is only a starting point for questions.'], ['The constitution is a legal document.', 'It has to be transferred into contracts.'], ['Multi-family office = cheapest service with the same privacy.', 'Less personal, and more people know.']],
      terms: [['heuristic', 'rule of thumb'], ['polysemy', 'a word with several meanings'], ['succession', 'handing over of leadership and ownership'], ['cohort', 'group born in the same period'], ['holistic', 'looking at the whole'], ['fiduciary', 'person obliged to put the client’s interest first']],
      goals: [['Family and human dynamics', '<a href="#ww-dyn">Part 1</a>, T1–T2, P1, P3'], ['Skills: profiling, communicating, educating', '<a href="#ww-skill">Part 2</a>, T3'], ['Features of ultra-wealthy clients', '<a href="#ww-uhnw">Part 3</a>, T4, P2, P4'], ['Framework for joint decisions', '<a href="#ww-gov">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pw/industry">The Private Wealth Management Industry</a>. Next: <a href="#/cfa3pw/planning">Wealth Planning</a>.',
    },
    defs: { v: ['Felt value', 'Value function of prospect theory.'], x: ['Gain or loss from the reference point', ''], a: ['Diminishing sensitivity', 'Below 1: the second 100 pleases or hurts less than the first.'], l: ['Coefficient of loss aversion', 'A loss hurts λ times as much as an equal gain pleases.'], W: ['Wealth at the start', ''], r: ['Real return', ''], s: ['Spending rate', ''], t: ['Estate tax rate', ''], n: ['Years', ''], k: ['Number of children', ''] },
    symbols: [['v', 'v'], ['x', 'x'], ['a', 'a'], ['\\lambda', 'l'], ['W', 'W'], ['r', 'r'], ['s', 's'], ['t', 't'], ['n', 'n'], ['k', 'k']],
    terms: [['rules of thumb', 'Heuristics: quick, but not always right.'], ['boomers', 'Born between about 1946 and 1964.'], ['trusts', 'Legal arrangements: a trustee manages assets for beneficiaries.'], ['holistic', 'Looking at the whole situation.'], ['minority investor', 'Owner with less than half of the votes.'], ['trust deeds', 'Documents which create a trust.'], ['cooperative', 'Company owned jointly by its members.']],
  });
})();
