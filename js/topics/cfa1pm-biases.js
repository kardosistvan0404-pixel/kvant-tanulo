/* CFA Level I · Portfolio Management · Reading 87: The Behavioral Biases of Individuals
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace, rng, normal, button } = KT.tools;

  function vizValue(root) {
    const f = frame(root, 'A loss hurts more', 'The value function of Kahneman and Tversky: how good or bad does a change feel? (Extra background: the formula is not exam material.)');
    const l = slider(f.ctr, { label: 'Loss aversion', min: 1, max: 4, step: 0.05, value: 2.25, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Sensitivity', min: 0.4, max: 1, step: 0.02, value: 0.88, format: n2 }, upd);
    const x = slider(f.ctr, { label: 'Amount', min: 5, max: 100, step: 5, value: 50, format: n0 }, upd);
    function upd() {
      const v = z => z >= 0 ? z ** a.value : -l.value * (-z) ** a.value, X = linspace(-100, 100, 201), lo = Math.min(v(-100), -20), hi = Math.max(v(100), 20), G = 0.5 * v(x.value) + 0.5 * v(-x.value);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [-100, 100], label: 'Gain or loss compared with the reference point', format: n0 }, y: { domain: [lo * 1.08, hi * 1.25], label: 'Felt value', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'line', data: X.filter(z => z <= 0).map(z => [z, v(z)]), color: C2, width: 3 }, { type: 'line', data: X.filter(z => z >= 0).map(z => [z, v(z)]), color: C3, width: 3 }, { type: 'points', data: [[x.value, v(x.value)]], color: C3, r: 7 }, { type: 'points', data: [[-x.value, v(-x.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Joy of +${x.value}: <b>${n1(v(x.value))}</b></span><span>Pain of −${x.value}: <b>${n1(v(-x.value))}</b></span><span>Coin toss for ±${x.value}: <b>${n1(G)}</b> → ${G < -1e-9 ? 'refused' : 'indifferent'}</span>`;
      explain(f.calc, [
        ['Gain:', T`${x.value}^{${F(a.value)}} = ${F(v(x.value), 1)}`],
        ['Loss of the same amount, multiplied by the loss aversion:', T`-${F(l.value)}\cdot ${x.value}^{${F(a.value)}} = ${F(v(-x.value), 1)}`],
        ['Expected money of a fair coin toss is zero, but its felt value:', T`\tfrac12\cdot ${F(v(x.value), 1)} + \tfrac12\cdot(${F(v(-x.value), 1)}) = ${F(G, 1)}`],
        ['On the side of losses the curve bends the other way: whoever is in a loss would rather gamble than accept a certain loss.', null],
      ]);
    }
    upd();
  }

  function vizBase(root) {
    const f = frame(root, 'Base rate neglect', 'A test is said to recognize skilled fund managers. A manager has passed it. Are they really skilled? 1,000 managers.');
    const b = slider(f.ctr, { label: 'Truly skilled managers', min: 0.01, max: 0.5, step: 0.01, value: 0.05, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Skilled ones who pass', min: 0.5, max: 1, step: 0.01, value: 0.9, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Unskilled ones who pass by luck', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const g = 1000 * b.value, u = 1000 - g, a = g * h.value, c = u * e.value, p = a / (a + c), k = 85 / Math.max(a + c, 1);
      f.plot.innerHTML = bars([{ label: 'Skilled, passed', w: a * k, color: C3, text: n0(a) }, { label: 'Lucky, passed', off: a * k, w: c * k, color: C2, text: n0(c) }]);
      f.out.innerHTML = `<span>Probability that a manager who passed is skilled: <b>${p0(p)}</b></span>`;
      explain(f.calc, [
        ['Skilled ones who passed:', T`1000\cdot ${P(b.value, 0)}\cdot ${P(h.value, 0)} = ${F(a, 0)}`],
        ['Unskilled ones who passed by luck:', T`1000\cdot ${P(1 - b.value, 0)}\cdot ${P(e.value, 0)} = ${F(c, 0)}`],
        ['Of all who passed, the skilled ones:', T`\frac{${F(a, 0)}}{${F(a, 0)} + ${F(c, 0)}} = ${P(p, 0)}`],
        [`Most people answer “about ${p0(h.value)}”. They forget how rare skill is: this is the base rate.`, null],
      ]);
    }
    upd();
  }

  function vizCons(root) {
    const f = frame(root, 'Slow or fast to change your mind?', 'An analyst estimates earnings per share. The true value has jumped from 2.0 to 3.0, each quarter brings a noisy figure.');
    const w = slider(f.ctr, { label: 'Weight given to new information', min: 0.05, max: 1, step: 0.05, value: 0.15, format: p0 }, upd);
    let seed = 8; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), D = [], E = [[0, 2]]; let e = 2; for (let t = 1; t <= 16; t++) { const tr = t < 5 ? 2 : 3, d = tr + 0.25 * normal(R); D.push([t, d]); e = (1 - w.value) * e + w.value * d; E.push([t, e]); }
      const q = E.find(p => p[0] >= 5 && p[1] >= 2.75);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 16], label: 'Quarter', format: n0 }, y: { domain: [1.2, 3.9], label: 'Earnings per share', format: n1 }, legend: [{ label: 'true level', color: MUTED }, { label: 'reported figures', color: C4 }, { label: 'estimate of the analyst', color: C1 }], series: [{ type: 'line', data: [[0, 2], [4.5, 2], [4.5, 3], [16, 3]], color: MUTED, width: 2, dash: '5 4' }, { type: 'points', data: D, color: C4, r: 4 }, { type: 'line', data: E, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Estimate at the end: <b>${n2(e)}</b></span><span>${q ? `Reaches 2.75 in quarter <b>${q[0]}</b>` : '<b>Never</b> reaches 2.75 within the period'}</span>`;
      explain(f.calc, [
        ['New estimate in each quarter:', T`${F(1 - w.value)}\cdot\text{old estimate} + ${F(w.value)}\cdot\text{new figure}`],
        ['In the last quarter:', T`${F(1 - w.value)}\cdot ${F(E[15][1])} + ${F(w.value)}\cdot ${F(D[15][1])} = ${F(e)}`],
        [w.value < 0.25 ? 'Too small a weight: conservatism bias. The analyst holds on to the old world for years.' : w.value > 0.75 ? 'Too large a weight: every single figure shakes the estimate. This is sample-size neglect.' : 'Something like this is sensible: it follows the change, but does not jump at every noise.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1pm/biases',
    kicker: 'CFA Level I · Portfolio Management · Reading 87',
    title: 'The Behavioral Biases of Individuals',
    lead: 'We sell our winners too early, and hold on to our losers for too long. We believe a good story more than statistics, and afterwards we “knew it all along”. These are not accidental blunders: almost everyone makes them, in the same direction. Whoever knows them has a chance of not falling into the trap, or at least of building a railing around it.',
    story: [
      ['pb-two', '<circle cx="36" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="84" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M28 28 H44 M28 36 H40" stroke="currentColor" stroke-width="3"/><path d="M84 42 L75 33 A5 5 0 0 1 84 26 A5 5 0 0 1 93 33 Z" fill="var(--hero-accent)"/>', 'Two kinds', 'Thought or feeling'],
      ['pb-cog', '<path d="M20 46 C10 20 44 6 58 18 C80 6 108 22 96 42 C92 56 30 58 20 46 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M40 34 L52 24 L64 38 L80 26" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Cognitive errors', 'Nine traps of thinking'],
      ['pb-emo', '<path d="M14 52 C40 50 56 46 60 32" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 C68 24 84 18 106 14" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Emotional biases', 'Six kinds of feelings'],
      ['pb-mkt', '<path d="M12 50 C40 48 52 34 66 12 C72 6 78 10 80 24 C84 44 96 48 108 48" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'In the market', 'Bubbles and anomalies'],
    ],
    secs: [
      ['pb-theory', 'Theory', 'Theory: systematic, not accidental', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Behavioural finance</b><p>Studies how people really decide.</p></div>
<div><b>Bias</b><p>Systematic error, always in the same direction.</p></div>
<div><b>Cognitive error</b><p>Faulty reasoning, statistics or memory.</p></div>
<div><b>Emotional bias</b><p>Comes from feelings, impulses.</p></div>
<div><b>Belief perseverance</b><p>We stick to what we have believed so far.</p></div>
<div><b>Cognitive dissonance</b><p>Discomfort when new information contradicts our belief.</p></div>
<div><b>Reference point</b><p>What we compare with when we speak of gain or loss.</p></div>
<div><b>Base rate</b><p>How common is something in the whole population?</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1960s <b>Daniel Kahneman</b> was teaching flight instructors in the Israeli air force that praise works better than punishment. One of them protested: “If I praise a pilot, his next flight is worse, if I shout at him, it is better!” Kahneman realized that this would happen even if the instructor said nothing. An exceptionally good flight is followed by a more average one, and so is an exceptionally bad one. The instructor saw a cause where there was only chance. With his friend <b>Amos Tversky</b> he then collected such errors for decades, and received the Nobel Prize in economics in 2002 as a psychologist. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: thinking can be corrected, feeling can be managed</h3>
<p>This is the practical difference between the two groups. A cognitive error may be reduced by <b>information, training, checklists</b>. An emotional bias is difficult to overcome, so it often has to be <b>accommodated</b>: we adapt the portfolio or the rules to it. If a bias has both sides, it is worth starting with the cognitive one.</p>
<h3>Assumptions of traditional finance, and what experience shows</h3>
<div class="assume">
<p><b>1. People process all information rationally.</b> In reality there is neither time nor capacity for it: we use rules of thumb.</p>
<p><b>2. Errors are random, and cancel out.</b> They do not: they are widespread and point in one direction, so they may appear in prices.</p>
<p><b>3. Preferences do not depend on wording.</b> They do. The same offer sounds different as a gain and as a loss.</p>
<p><b>4. Whoever knows better will correct the prices.</b> Not always: short selling in a rising bubble may ruin the one who is right.</p>
</div>`],
      ['pb-two', 'Two kinds', 'Cognitive errors and emotional biases', T`
<table class="t"><tr><th></th><th>Cognitive error</th><th>Emotional bias</th></tr>
<tr><td>Source</td><td>faulty logic, statistics, memory</td><td>feelings, impulse, intuition</td></tr>
<tr><td>Conscious?</td><td>can be made so</td><td>hardly</td></tr>
<tr><td>What helps?</td><td>data, education, asking good questions</td><td>rules, automation, adaptation</td></tr>
<tr><td>Subgroups</td><td><b>belief perseverance</b> (5), <b>information processing</b> (4)</td><td>6 kinds</td></tr></table>
<div class="box key"><p>A quick test: if somebody changes their mind after a good explanation, it was cognitive. If they say “I know, but still…”, it is emotional.</p></div>`],
      ['pb-cog', 'Belief', 'Cognitive errors I: belief perseverance', T`
<table class="t"><tr><th>Bias</th><th>What is it?</th><th>Consequence</th><th>Remedy</th></tr>
<tr><td><b>Conservatism</b></td><td>gives too little weight to new information, sticks to the first forecast</td><td>reacts slowly, holds too long</td><td>ask: what would I think if I saw this for the first time?</td></tr>
<tr><td><b>Confirmation</b></td><td>looks for what supports the belief, ignores the rest</td><td>one-sided picture, too large position</td><td>look for counterarguments on purpose</td></tr>
<tr><td><b>Representativeness</b></td><td>classifies by similarity. <i>Base-rate neglect</i>: forgets how rare it is. <i>Sample-size neglect</i>: concludes from few data</td><td>buys the fund of the last three years’ winner</td><td>statistics, longer sample</td></tr>
<tr><td><b>Illusion of control</b></td><td>believes they can influence what they cannot</td><td>too much of the employer’s shares, too much trading</td><td>keep a record of decisions</td></tr>
<tr><td><b>Hindsight</b></td><td>“I knew it all along”</td><td>overestimates own forecasting ability, judges others unfairly</td><td>write down the forecast in advance</td></tr></table>
<viz cons>
<viz base>`],
      ['pb-proc', 'Processing', 'Cognitive errors II: information processing', T`
<table class="t"><tr><th>Bias</th><th>What is it?</th><th>Example</th></tr>
<tr><td><b>Anchoring and adjustment</b></td><td>starts from a number, and moves away from it too little</td><td>“It was 100, now it is 60, so it is cheap.”</td></tr>
<tr><td><b>Mental accounting</b></td><td>keeps money in separate drawers according to its source or purpose</td><td>gambles with a bonus, but keeps an inheritance in a deposit</td></tr>
<tr><td><b>Framing</b></td><td>the answer depends on the wording</td><td>“90% survive” or “10% die”</td></tr>
<tr><td><b>Availability</b></td><td>considers more likely what is easier to recall</td><td>buys an advertised fund; after a crash sees a crash everywhere</td></tr></table>
<h3>Framing: the same offer twice</h3>
<div class="compare">
<div><b>First version</b><p>You have 1,000. Choose: +500 for certain, or a coin toss: +1,000 or 0. Most people take the <b>certain</b> one.</p></div>
<div><b>Second version</b><p>You have 2,000. Choose: −500 for certain, or a coin toss: −1,000 or 0. Most people take the <b>gamble</b>.</p></div>
</div>
<p>In the end both offer the same: 1,500 for certain, or 1,000 or 2,000 with equal chance. Only the frame differs: gain or loss. Risk tolerance questionnaires must also be worded with this in mind.</p>`],
      ['pb-emo', 'Emotion', 'Emotional biases', T`
<viz value>
<table class="t"><tr><th>Bias</th><th>What is it?</th><th>Consequence</th><th>What to do?</th></tr>
<tr><td><b>Loss aversion</b></td><td>a loss hurts about twice as much as a gain pleases</td><td>sells winners early, holds losers (<b>disposition effect</b>), takes risks to break even</td><td>“would I buy it today?”</td></tr>
<tr><td><b>Overconfidence</b></td><td>overestimates own knowledge. <i>Prediction</i>: too narrow range. <i>Certainty</i>: too high probability. With <i>self-attribution</i>: success is mine, failure is bad luck</td><td>much trading, little diversification</td><td>measure your own past</td></tr>
<tr><td><b>Self-control</b></td><td>present pleasure comes before future goals (hyperbolic discounting)</td><td>too little saving, then too much risk to catch up</td><td>automatic saving, budget</td></tr>
<tr><td><b>Status quo</b></td><td>leaves everything as it is</td><td>outdated portfolio</td><td>good default choice: automatic enrolment with opt-out</td></tr>
<tr><td><b>Endowment</b></td><td>what is ours is worth more to us</td><td>keeps inherited shares</td><td>“would you buy it for new money?”</td></tr>
<tr><td><b>Regret aversion</b></td><td>does nothing for fear of a mistake, or follows the <b>herd</b></td><td>too cautious or trendy portfolio</td><td>show the price of inaction</td></tr></table>
<div class="box warn"><p><b>Risk aversion is not loss aversion.</b> A risk-averse person chooses the safer of two equal expected returns, both in gains and in losses. A loss-averse person <i>takes</i> risk in order to avoid a loss.</p></div>
<div class="box warn"><p><b>Easily confused pairs.</b> Status quo: laziness, comfort. Regret aversion: fear. Endowment: attachment to the object. All three end in the same way: nothing happens.</p></div>`],
      ['pb-mkt', 'In the market', 'What do we see of this in the markets?', T`
<h3>Bubbles and crashes</h3>
<ol class="steps">
<li><b>Good results</b><p>Self-attribution: “I am clever.” Overconfidence, much trading.</p></li>
<li><b>Rise</b><p>Confirmation bias: warnings are ignored. Hindsight: “it was obvious”.</p></li>
<li><b>Peak</b><p>Fear of regret: even sceptics stay in, not to be left out.</p></li>
<li><b>First fall</b><p>Anchoring: the peak seems to be the true price, so “buying opportunity”.</p></li>
<li><b>Crash</b><p>Loss aversion: they hold on until they cannot any longer, then sell all at once.</p></li>
</ol>
<p>Part of the behaviour may be rational: a manager who leaves the bubble too early loses their clients. So behavioural finance does not give a full explanation, only a part of it.</p>
<h3>Value and growth</h3>
<p>Value shares have brought more in the long run than growth shares. One explanation: they carry more risk (Fama and French). The other is the <b>halo effect</b>: a good company is taken for a good share, and growth shares are overpaid.</p>
<h3>Home bias</h3>
<p>Investors hold too many domestic shares. The reason may be familiarity, or the belief that they know more about them. The price: less diversification.</p>`],
      ['pb-prac', 'In practice', 'How is it done in practice? An adviser listens', T`
<p>Conversation with a client, Mr. Varga, who is 58, and has 400 thousand euros.</p>
<ol class="steps">
<li><b>“I will sell this mining share as soon as it gets back to 40.”</b><span class="who">client</span><p>He bought it at 40, now it costs 22. Loss aversion, with the purchase price as an anchor. Question: “If you had 22 euros in cash, would you buy this?”</p></li>
<li><b>“My father left me the bank shares.”</b><p>Endowment. 35% of the wealth in one bank. Emotional, so she does not argue: suggests keeping a hundred as a memory, and selling the rest over two years.</p></li>
<li><b>“The money for the grandchildren is in a separate deposit.”</b><p>Mental accounting. Harmless as a tool, but harmful if the horizon of 15 years earns 1%.</p></li>
<li><b>“I knew in 2008 that there would be a crash.”</b><p>Hindsight. The account statement shows purchases from September 2008. She shows it to him politely.</p></li>
<li><b>Rules</b><span class="who">adviser</span><p>Written IPS, rebalancing on fixed days, at most 5% in one share.</p></li>
<li><b>Result</b><p>Not a perfect portfolio, but one that he will not leave in panic. This is worth more.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { value: vizValue, base: vizBase, cons: vizCons },
    qa: [
      ['Compare cognitive errors and emotional biases.', 'Cognitive errors come from faulty reasoning: misunderstanding statistics, errors of information processing or memory. They can be reduced by better information, education and awareness. Emotional biases come from feelings, impulses or intuition, so they are more difficult to correct, and often have to be accommodated. A bias may contain both; then it is more successful to address the cognitive part.', ['faulty reasoning', 'correctable', 'feelings', 'accommodate']],
      ['Describe the belief perseverance biases.', 'Conservatism: underweighting new information. Confirmation: seeking supporting, and ignoring contradictory evidence. Representativeness: classifying by similarity, neglecting base rates or sample size. Illusion of control: believing one can influence uncontrollable outcomes. Hindsight: seeing past events as predictable. All of them preserve an existing belief, and lead to slow or one-sided reactions.', ['conservatism', 'confirmation', 'representativeness', 'control, hindsight']],
      ['What are the information-processing biases? Give an example of each.', 'Anchoring: estimating fair value on the basis of the former price. Mental accounting: treating a bonus differently from salary. Framing: deciding differently if the same outcome is described as a loss instead of a gain. Availability: judging the probability of an event by how easily examples come to mind, for example choosing a widely advertised fund.', ['anchoring', 'mental accounting', 'framing', 'availability']],
      ['What is the difference between risk aversion and loss aversion?', 'A risk-averse investor prefers the less risky one of two investments with the same expected return. A loss-averse investor feels more pain from a loss than joy from an equal gain, measured from a reference point. Therefore in the area of gains they avoid risk, but in the area of losses they seek it, hoping to break even. The consequence is that they sell winners too early and hold losers too long.', ['same expected return', 'reference point', 'risk seeking in losses', 'disposition effect']],
      ['Compare status quo, endowment and regret-aversion bias.', 'All may result in inaction. In status quo bias the person stays with the present state out of comfort or inertia. In endowment bias they value an asset more simply because they own it, often with sentimental attachment. In regret aversion they fear that an active decision will prove wrong, and feel errors of commission more strongly than errors of omission; herding is a form of it.', ['inertia', 'ownership', 'fear of error', 'herding']],
      ['How may behavioural biases contribute to bubbles?', 'Overconfidence and self-attribution, fed by a rising market, lead to overtrading and little diversification. Confirmation bias leads to ignoring warnings, hindsight strengthens self-confidence. Fear of regret keeps even sceptics in the market. After the peak, anchoring makes people take former prices as realistic, so they buy too early. But part of the behaviour can also be explained rationally, for example by the career risk of managers.', ['overconfidence', 'confirmation', 'regret, herding', 'anchoring after the peak']],
    ],
    probs: [
      ['Recognize it', 'Which bias is shown? (a) “I bought it at 80, I will not sell below that.” (b) “I will only read analyses of those who also like this share.” (c) “I have won three times, I have a feel for it.” (d) “I should review my pension fund, but it has been good so far.”', [
        ['(a)', 'Loss aversion, with the purchase price as an anchor.'],
        ['(b)', 'Confirmation bias.'],
        ['(c)', 'Representativeness (sample-size neglect) and overconfidence.'],
        ['(d)', 'Status quo bias.']]],
      ['Base rate', '2% of companies commit accounting fraud. A model marks 80% of fraudsters, but also 10% of honest ones. A company has been marked. What is the probability that it is a fraudster?', [
        ['Of 1,000 companies', T`$$20\cdot 80\% = 16\ \text{fraudsters},\qquad 980\cdot 10\% = 98\ \text{honest ones}$$`],
        ['Probability', T`$$\frac{16}{16 + 98} = 14\%$$`],
        ['Error', 'Whoever answers 80% neglected the base rate.']]],
      ['Is it skill?', '1,024 managers without any skill, each beats the index in a year with 50% probability. How many will beat it five years in a row? What does it teach?', [
        ['Expected number', T`$$1024\cdot 0.5^5 = 32$$`],
        ['Lesson', 'The newspapers will write about the 32 “geniuses”. A sample of five years proves little: sample-size neglect. Those who disappeared are not mentioned at all: survivorship bias.']]],
      ['Loss aversion in numbers', 'Somebody feels a loss 2.25 times as strongly as a gain (linearly). How much do they have to be offered for heads if they lose 100 for tails?', [
        ['Condition', T`$$0.5\cdot x - 0.5\cdot 2.25\cdot 100 = 0$$`],
        ['Solution', T`$$x = 225$$`],
        ['In investing', 'They refuse bets with a clearly positive expected value, so their portfolio will be too cautious.']]],
    ],
    mcq: [
      ['Which type of bias is easier to correct?', ['Cognitive', 'Emotional', 'Both equally'], 0, 'With information and training.'],
      ['An analyst does not change the forecast in spite of important new data:', ['conservatism', 'availability', 'framing'], 0, 'Underweights new information.'],
      ['An investor judges a fund by three good years. This is:', ['sample-size neglect', 'mental accounting', 'endowment bias'], 0, 'A form of representativeness.'],
      ['Which one belongs to information-processing biases?', ['Hindsight', 'Anchoring', 'Confirmation'], 1, 'The other two are belief perseverance.'],
      ['Someone takes high risks with a lottery prize, but not with their salary:', ['mental accounting', 'status quo', 'illusion of control'], 0, 'Separate drawers for money.'],
      ['Holding losing shares in the hope of breaking even is typical of:', ['risk aversion', 'loss aversion', 'conservatism'], 1, 'They take risk to avoid a loss.'],
      ['Too narrow forecast ranges indicate:', ['prediction overconfidence', 'regret aversion', 'availability'], 0, 'Underestimates uncertainty.'],
      ['Automatic enrolment in a pension plan with opt-out makes use of:', ['status quo bias', 'hindsight bias', 'framing bias only'], 0, 'People stay where they are placed.'],
      ['“Would you buy this today with new money?” helps mainly against:', ['endowment bias', 'availability bias', 'self-control bias'], 0, 'It separates value from ownership.'],
      ['Herding is a form of:', ['regret aversion', 'illusion of control', 'anchoring'], 0, 'If everyone is wrong, it hurts less.'],
      ['Taking a good company for a good investment:', ['home bias', 'halo effect', 'hindsight'], 1, 'May explain the overpricing of growth shares.'],
      ['Employees holding too many shares of their employer show:', ['illusion of control', 'conservatism', 'self-control bias'], 0, 'They feel they can influence the outcome.'],
    ],
    sum: {
      formulas: [
        ['base rate (Bayes)', T`$\dfrac{b\,h}{b\,h + (1 - b)\,e}$`, 'rate, hits, false alarms'],
        ['value function', T`$v(x) = x^{a}$, for a loss $-\lambda(-x)^{a}$`, 'extra background'],
      ],
      mistakes: [['Confusing risk aversion and loss aversion.', 'The latter also takes risks.'], ['Taking overconfidence for a cognitive error.', 'In this classification it is emotional, although it has both sides.'], ['Confusing conservatism and status quo.', 'The first is about beliefs, the second about actions.'], ['Confusing anchoring and conservatism.', 'Anchoring sticks to a number.']],
      terms: [['cognitive dissonance', 'tension from contradicting information'], ['base-rate neglect', 'forgetting how rare something is'], ['self-attribution', 'success is mine, failure is not'], ['hyperbolic discounting', 'now is worth much more than later'], ['disposition effect', 'selling winners, holding losers'], ['halo effect', 'one good feature colours everything'], ['home bias', 'too many domestic assets'], ['errors of commission / omission', 'by acting / by not acting']],
      goals: [['Cognitive errors versus emotional biases', '<a href="#pb-two">Part 1</a>, T1'], ['Common biases and their consequences', '<a href="#pb-cog">Part 2</a>, <a href="#pb-proc">Part 3</a>, <a href="#pb-emo">Part 4</a>, T2–T5, P1–P4'], ['Biases and market characteristics', '<a href="#pb-mkt">Part 5</a>, T6']],
      note: '<b>Which year is your exam?</b> The Portfolio Management readings are the same in 2026 and 2027.',
    },
    defs: { b: ['Base rate', 'Frequency in the whole population.'], h: ['Hit rate', ''], e: ['False alarm rate', ''], l: ['Loss aversion', 'How many times stronger a loss feels than a gain.'], x: ['Gain or loss', 'Compared with the reference point.'] },
    symbols: [[/\\lambda/, 'l']],
    terms: [['short selling', 'Selling borrowed securities in the hope of a fall.'], ['growth shares', 'Shares with high valuation and fast growth.'], ['Value shares', 'Shares that are cheap compared with profit or book value.'], ['rules of thumb', 'Simple rules instead of thorough consideration.'], ['breaking even', 'Getting back exactly the money invested.'], ['break even', 'Get back exactly the money invested.']],
  });
})();
