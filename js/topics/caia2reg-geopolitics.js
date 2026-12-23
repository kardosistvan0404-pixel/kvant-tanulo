/* CAIA Level II · Ethics, Regulation, ESG · Geopolitics (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const bp = (x, d = 0) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function vizBayes(root) {
    const f = frame(root, 'How much is a piece of news worth?', 'Hypothesis: war within a year. The news counts according to how much more likely it is before a war than in peace.');
    const p = slider(f.ctr, { label: 'Initial probability', min: 0.01, max: 0.9, step: 0.01, value: 0.1, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Probability of the news before a war', min: 0.01, max: 1, step: 0.01, value: 0.6, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Probability of the news in peace', min: 0.01, max: 1, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const o = p.value / (1 - p.value), l = a.value / b.value, q = o * l / (1 + o * l), X = linspace(0.01, 0.99, 60);
      draw(f.plot, { height: 210, x: { domain: [0, 1], label: 'Initial probability', format: p0 }, y: { domain: [0, 1.02], label: 'Probability after the news', format: p0 }, series: [{ type: 'line', data: [[0, 0], [1, 1]], color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => { const z = x / (1 - x) * l; return [x, z / (1 + z)]; }), color: C1, width: 3 }, { type: 'points', data: [[p.value, q]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Diagnosticity (ratio): <b>${n2(l)}</b></span><span>New probability: <b>${p0(q)}</b></span><span>${l > 3 || l < 1 / 3 ? 'Strong signal' : 'Rather noise'}</span>`;
      explain(f.calc, [
        ['Initial odds:', T`\frac{${F(p.value, 2)}}{${F(1 - p.value, 2)}} = ${F(o, 3)}`],
        ['Likelihood ratio:', T`\frac{${F(a.value, 2)}}{${F(b.value, 2)}} = ${F(l, 2)}`],
        ['New odds and probability:', T`${F(o, 3)}\cdot ${F(l, 2)} = ${F(o * l, 3)};\quad \frac{${F(o * l, 3)}}{1 + ${F(o * l, 3)}} = ${P(q, 0)}`],
        ['Set 80% and 60% (a threatening speech): it is loud, but hardly changes anything, since politicians also threaten in peace.', null],
      ]);
    }
    upd();
  }

  function vizScen(root) {
    const f = frame(root, 'Scenarios and political risk insurance', 'Infrastructure in an emerging country, base return 12%.');
    const a = slider(f.ctr, { label: 'Probability of sanctions (return 0%)', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Probability of expropriation', min: 0, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Loss in case of expropriation', min: 0.2, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Insurance premium per year', min: 0, max: 0.06, step: 0.0025, value: 0.01, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Insured part of the loss', min: 0, max: 1, step: 0.05, value: 0.85, format: p0 }, upd);
    function upd() {
      const p = 1 - a.value - b.value, u = p * 0.12 - b.value * l.value, g = p * 0.12 - b.value * l.value * (1 - k.value), i = g - c.value, w = -l.value * (1 - k.value) - c.value;
      const M = Math.max(l.value, 0.12), bar = x => x < 0 ? { off: 60 + 58 * x / M, w: -58 * x / M } : { off: 60, w: 38 * x / 0.12 };
      f.plot.innerHTML = bars([['Expected, uninsured', u, C1], ['Expected, insured', i, C3], ['Worst case, uninsured', -l.value, C2], ['Worst case, insured', w, C4]].map(([x, v, q]) => ({ label: x, ...bar(v), color: q, text: h1(v) })));
      f.out.innerHTML = `<span>Expected return: <b>${p1(u)}</b> → with insurance <b>${p1(i)}</b></span><span>Highest premium worth paying: <b>${p2(g - u)}</b></span>`;
      explain(f.calc, [
        ['Uninsured:', T`${F(p, 2)}\cdot 12\% + ${F(a.value, 2)}\cdot 0\% - ${F(b.value, 2)}\cdot ${P(l.value, 0)} = ${P(u, 1)}`],
        ['Insured, before the premium:', T`${F(p, 2)}\cdot 12\% - ${F(b.value, 2)}\cdot ${P(l.value * (1 - k.value), 1)} = ${P(g, 2)}`],
        ['Highest premium in expected value:', T`${P(g, 2)} - ${bp(u, 2)} = ${P(g - u, 2)}`],
        ['A risk-averse investor would pay even more, since the worst case also becomes milder. In a competitive market the premium is close to this limit. (The scales of gain and loss differ in the figure.)', null],
      ]);
    }
    upd();
  }

  function vizDecay(root) {
    const f = frame(root, 'Who can exploit the panic?', 'After an event the price falls, then half of the remaining gap closes in every half-life.');
    const d = slider(f.ctr, { label: 'First fall', min: 0.02, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Half-life (weeks)', min: 1, max: 52, step: 1, value: 6, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Permanent part of the loss', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'We can act after … weeks', min: 0, max: 40, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const v = x => 1 - d.value * (p.value + (1 - p.value) * 0.5 ** (x / h.value)), X = linspace(0, 52, 100), g = (1 - d.value * p.value) / v(t.value) - 1, g26 = (1 - d.value * p.value) / v(26) - 1;
      draw(f.plot, { height: 200, x: { domain: [-6, 52], label: 'Weeks after the event', format: n0 }, y: { domain: [1 - d.value * 1.15, 1.02], label: 'Price', format: p0 }, series: [{ type: 'hline', value: 1 - d.value * p.value, color: MUTED, dash: true }, { type: 'line', data: [[-6, 1], [-0.01, 1], [0, 1 - d.value]].concat(X.slice(1).map(x => [x, v(x)])), color: C1, width: 3 }, { type: 'points', data: [[t.value, v(t.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Gain left if we buy now: <b>${p1(g)}</b></span><span>If we can act only after half a year: <b>${p1(g26)}</b></span>`;
      explain(f.calc, [
        ['Price at our purchase:', T`1 - ${F(d.value, 2)}\left[${F(p.value, 2)} + ${F(1 - p.value, 2)}\cdot 0.5^{${t.value}/${h.value}}\right] = ${F(v(t.value), 3)}`],
        ['Up to the permanent level:', T`\frac{${F(1 - d.value * p.value, 3)}}{${F(v(t.value), 3)}} - 1 = ${P(g, 1)}`],
        ['The illiquid investor misses the rebound, but bears the permanent part. For them the long-term trend is what matters: jurisdiction, supply chain, exit.', null],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'Where are we really exposed?', 'A portfolio of 100 by registered office and by revenue. A bloc is cut off by sanctions.');
    const d = slider(f.ctr, { label: 'Holdings registered in the bloc', min: 0, max: 0.4, step: 0.01, value: 0.04, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Revenue of the others from the bloc', min: 0, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Of the others’ inputs, irreplaceable from the bloc', min: 0, max: 0.4, step: 0.01, value: 0.08, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Operating leverage (loss of profit / loss of revenue)', min: 1, max: 5, step: 0.5, value: 2.5, format: n1 }, upd);
    function upd() {
      const A = d.value, B = (1 - d.value) * Math.min(1, r.value * m.value), C = (1 - d.value) * Math.min(1 - Math.min(1, r.value * m.value), s.value * m.value), t = A + B + C;
      f.plot.innerHTML = bars([['By registered office', A, MUTED], ['Through revenue', B, C1], ['Through suppliers', C, C4], ['Total loss', t, C2]].map(([x, v, k]) => ({ label: x, off: 0, w: Math.min(100, 100 * v), color: k, text: p1(v) })));
      f.out.innerHTML = `<span>Usual report: <b>${p0(A)}</b> exposure</span><span>Loss in the scenario: <b>${p0(t)}</b></span>`;
      explain(f.calc, [
        ['Direct holdings (total loss):', T`${P(A, 0)}`],
        ['Lost revenue:', T`${F(1 - d.value, 2)}\cdot ${P(r.value, 0)}\cdot ${F(m.value, 1)} = ${P(B, 1)}`],
        ['Missing inputs:', T`${F(1 - d.value, 2)}\cdot ${P(s.value, 0)}\cdot ${F(m.value, 1)} = ${P(C, 1)}`],
        ['A table by country of registration hides most of the exposure. (Strong simplification: companies adapt in time.)', null],
      ]);
    }
    upd();
  }

  function vizCreep(root) {
    const f = frame(root, 'Creeping expropriation', 'Concession with 20 years left, yearly income 10. Nobody takes it away; the rules just get a little worse each year.');
    const x = slider(f.ctr, { label: 'Yearly reduction of income by tax, price cap, permits', min: 0, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.04, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'For comparison: expropriation without compensation in year', min: 1, max: 20, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const pv = g => { let s = 0; for (let t = 1; t <= 20; t++) s += g(t) / (1 + r.value) ** t; return s; }, A = pv(() => 10), B = pv(t => 10 * (1 - x.value) ** (t - 1)), C = pv(t => t < y.value ? 10 : 0);
      draw(f.plot, { height: 190, x: { domain: [1, 20], label: 'Year', format: n0 }, y: { domain: [0, 10.8], label: 'Income', format: n0 }, legend: [{ label: 'creeping', color: C2 }, { label: 'open', color: C4 }], series: [{ type: 'line', data: Array.from({ length: 20 }, (_, i) => [i + 1, 10 * (1 - x.value) ** i]), color: C2, width: 3 }, { type: 'line', data: [[1, 10], [y.value, 10], [y.value, 0], [20, 0]], color: C4, dash: true, width: 2 }] });
      f.out.innerHTML = `<span>Value: <b>${n1(A)}</b> → creeping <b>${n1(B)}</b> (${h0(B / A - 1)}), open <b>${n1(C)}</b> (${h0(C / A - 1)})</span>`;
      explain(f.calc, [
        ['Undisturbed:', T`\sum_{t=1}^{20}\frac{10}{${F(1 + r.value, 2)}^t} = ${F(A, 1)}`],
        ['Creeping:', T`\sum_{t=1}^{20}\frac{10\cdot ${F(1 - x.value, 2)}^{t-1}}{${F(1 + r.value, 2)}^t} = ${F(B, 1)}`],
        ['The loss may be the same as with an open seizure, but there is no single moment at which one could sue or draw on the insurance. The policy must therefore define it.', null],
      ]);
    }
    upd();
  }

  const vizSys = root => caseLab(root, 'Which international order?', '', [
    ['One state enforces the rules of trade and safeguards the sea routes; inflation is low.', 0, '', 'Unipolar: hegemonic stability.'],
    ['Two blocs with separate technologies, payment systems and supply chains.', 1, '', 'Bipolar.'],
    ['Six powers of similar strength make deals case by case; returns are volatile.', 2, '', 'Multipolar: greatest uncertainty.'],
    ['Allies trade among themselves, hardly at all with the other side.', 1, '', 'Bipolar: divided economy.'],
    ['Nobody wants to pay for keeping the common rules.', 2, '', 'Free riding among equals.'],
  ], ['Unipolar', 'Bipolar', 'Multipolar']);

  const vizCon = root => caseLab(root, 'Constraint or preference?', 'What can a politician do, and what do they want?', [
    ['The country imports 90% of its gas through one pipeline.', 0, '', 'Material constraint: geography.'],
    ['The president said in an interview that they would “never give in”.', 1, '', 'Preference, words: cheap.'],
    ['Foreign currency reserves cover two months of imports.', 0, '', 'Economic constraint.'],
    ['The constitution requires a two-thirds majority; the government has 51%.', 0, '', 'Political, legal constraint.'],
    ['Biographers describe the prime minister as impulsive.', 1, '', 'Personality: a weak predictor.'],
    ['Elections in seven months, inflation of 9%.', 0, '', 'Constraint: a tariff would raise prices.'],
  ], ['Constraint', 'Preference']);

  KT.chapter({
    id: 'caia2reg/geopolitics', level: 'C2',
    kicker: 'CAIA Level II · Ethics, Regulation, ESG · New chapter',
    title: 'Geopolitics',
    lead: 'Most news about foreign policy is loud and worthless; a few pieces change everything. We learn to weigh news with Bayes’ rule, to look at what politicians can do rather than what they say, and to calculate what expropriation, sanctions and insurance mean for an investor who cannot sell.',
    tex: T`\frac{P(H|E)}{P(\bar H|E)} = \frac{P(H)}{P(\bar H)}\cdot\htmlClass{c-beta}{\frac{P(E|H)}{P(E|\bar H)}}`,
    legend: [['c-beta', 'diagnosticity of the news']],
    story: [
      ['gp-src', '<circle cx="60" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="4"/><path d="M34 32 H86 M60 6 Q42 32 60 58 Q78 32 60 6" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Sources of risk', 'Orders, regimes, constraints'],
      ['gp-scen', '<path d="M10 32 H40 M40 32 L104 10 M40 32 H104 M40 32 L104 54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="40" cy="32" r="8" fill="var(--hero-accent)"/>', 'Scenarios', 'Bayes and probabilities'],
      ['gp-eff', '<path d="M8 18 H44 L58 48 L78 30 L112 22" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M8 56 H112" stroke="currentColor" stroke-width="4"/>', 'Effect on assets', 'Shock and recovery'],
      ['gp-port', '<path d="M60 6 L104 18 V34 Q104 50 60 60 Q16 50 16 34 V18 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 18 V48 M44 32 H76" stroke="var(--hero-accent)" stroke-width="6"/>', 'Portfolio response', 'Exposure, insurance, structure'],
    ],
    secs: [
      ['gp-theory', 'Theory', 'Theory: how does politics get into prices?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Hegemon</b><p>State that sets and enforces international rules.</p></div>
<div><b>Jurisdictional risk</b><p>Legal protection of the investment depends on a state.</p></div>
<div><b>Expropriation</b><p>The state takes property; the <b>creeping</b> version worsens the rules bit by bit.</p></div>
<div><b>Sanction</b><p>Ban on trade or finance for political reasons.</p></div>
<div><b>Diagnostic data</b><p>News much more likely under one explanation than under another.</p></div>
<div><b>Constraint</b><p>What limits a decision-maker, whatever they want.</p></div>
<div><b>Geopolitical alpha</b><p>Gain from recognising mispriced political risk.</p></div>
<div><b>Geopolitical beta</b><p>Effect of long trends on growth, inflation, returns.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1950s the American intelligence historian Sherman Kent noticed that the word “serious possibility” in a report on an invasion of Yugoslavia had been understood by the analysts who signed it as anything from 20% to 80%. He suggested assigning numbers to words, and was told he wanted to turn analysis into a betting shop. “I’d rather be a bookie than a poet”, he replied. Half a century later the forecasting tournaments of Philip Tetlock showed that those who give numbers, and update them in small steps, are more accurate than famous experts. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three channels</h3>
<table class="t"><tr><th>Channel</th><th>Example</th><th>How does the market price it?</th></tr>
<tr><td>Cash flow</td><td>tariff, sanction, supply chain</td><td>quickly</td></tr>
<tr><td>Discount rate</td><td>higher risk premium</td><td>quickly, sometimes exaggerating</td></tr>
<tr><td>Property right</td><td>expropriation, capital controls</td><td>poorly: rare events</td></tr></table>
<p>Listed investors watch the first two. For a holder of a port, a mine or a power plant <b>the third one decides</b>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Actors remain within their constraints.</b> Mostly true; but leaders may misjudge them: this is the source of the great surprises.</p>
<p><b>2. Probabilities are subjective.</b> What matters is not the exact number but how sensitive the decision is to it.</p>
<p><b>3. Past shocks are a guide.</b> Most of them faded quickly; a few redrew the map.</p>
<p><b>4. Contracts can be enforced.</b> Against a state only by international arbitration, over many years.</p>
</div>`],
      ['gp-src', 'Sources', 'Sources of risk', T`
<viz sys>
<table class="t"><tr><th>International order</th><th>Characteristic</th><th>Macroeconomic effect</th></tr>
<tr><td>Unipolar</td><td>a hegemon provides the rules, a public good</td><td>most stable, lowest inflation</td></tr>
<tr><td>Bipolar</td><td>two blocs</td><td>divided economy, less globalisation; faster growth possible in the short run (arms, duplicated capacity)</td></tr>
<tr><td>Multipolar</td><td>several states of similar strength</td><td>greatest uncertainty and volatility; more trade survives than in a bipolar order</td></tr></table>
<table class="t"><tr><th>Domestic policy</th><th>Inflation</th><th>Growth</th><th>Essence</th></tr>
<tr><td>Laissez-faire</td><td>lowest</td><td>highest in the long run</td><td>little intervention</td></tr>
<tr><td>Dirigisme</td><td>medium</td><td>medium</td><td>strong state in trade and industry</td></tr>
<tr><td>Populism</td><td>highest</td><td>nominal growth in the short run, lowest in the long run</td><td>immediate results at the expense of efficiency</td></tr></table>
<h3>The constraint framework</h3>
<viz con>
<p>Not what politicians <b>want</b> but what they <b>can do</b>. Intentions change cheaply and are hard to observe; constraints (geography, economy, armed forces, constitution, calendar) change slowly and are visible. <b>Typical errors:</b> extrapolating in a straight line; thinking in yes or no; superficial historical parallels. <b>Better:</b> expect reversion to the average, second and third-order effects, and that scarcity creates innovation.</p>`],
      ['gp-scen', 'Scenarios', 'Scenarios and the weight of news', T`
<viz bayes>
<div class="fgrid"><div class="fcard"><span class="flabel">Updating by odds</span>$$\frac{P(H|E)}{P(\bar H|E)} = \frac{P(H)}{P(\bar H)}\cdot\frac{P(E|H)}{P(E|\bar H)}$$</div><div class="fcard"><span class="flabel">Expected return over scenarios</span>$$E[r] = \sum_s p_s\,r_s$$</div></div>
<viz scen>
<p><b>Building scenarios:</b> 1. a question with a deadline (“sanctions on the port by 2028?”) → 2. constraints and drivers → 3. three or four consistent stories, not just good/bad → 4. probabilities in numbers → 5. effect on cash flow, exit, currency → 6. signposts: which observation would change the probability? → 7. decision that is acceptable in all of them.</p>`],
      ['gp-eff', 'Effects', 'Effect on assets', T`
<table class="t"><tr><th>Event (IMF, 2025)</th><th>Average effect</th></tr>
<tr><td>large global geopolitical event</td><td>equities around −3%, in some cases around −9%</td></tr>
<tr><td>international military conflict, companies of emerging countries</td><td>around −5% monthly return</td></tr>
<tr><td>main trading partner in a conflict</td><td>up to −2.5 percentage points</td></tr>
<tr><td>sovereign credit spread</td><td>advanced: +40, emerging: +180 basis points</td></tr></table>
<viz decay>
<p><b>Alpha:</b> the market over- or underprices the risk, and we recognise it; short-lived. In 2022 the prices of oil and wheat returned to their previous level within about half a year. <b>Beta:</b> long trends (blocs, armament, bringing production home) affect growth and inflation, and thus expected returns over the entire holding period.</p>
<viz creep>`],
      ['gp-port', 'Portfolio response', 'Portfolio response', T`
<viz exp>
<table class="t"><tr><th>Tool</th><th>What does it protect from?</th><th>Limit</th></tr>
<tr><td>Diversification by blocs</td><td>loss of one region</td><td>correlations rise in a global crisis</td></tr>
<tr><td>Structure through a country with an investment treaty</td><td>expropriation: arbitration</td><td>years, enforcement</td></tr>
<tr><td>Political risk insurance (MIGA, private)</td><td>expropriation, transfer ban, war</td><td>price, definitions, limits</td></tr>
<tr><td>Local partner, development bank as co-investor</td><td>deters interference</td><td>partner risk</td></tr>
<tr><td>Local currency debt</td><td>devaluation; the state’s own banks suffer too</td><td>higher interest</td></tr>
<tr><td>Liquid hedges (currency, oil, gold, options)</td><td>short shock</td><td>basis risk, cost of carry</td></tr></table>
<p><b>Questions for private investments:</b> Under which law is the asset? Who can take it, and what would it cost them? What if the supplier or the customer is on the other side? Who will be allowed to buy it from us in ten years? Can the money be transferred out?</p>
<p>Basics: <a href="#/cfa1econ/geopolitics">Geopolitics (CFA)</a>. Next to it: <a href="#/caia2vc/crossborder">Cross-Border Investing</a>.</p>`],
      ['gp-prac', 'In practice', 'How is it done in practice? Offer for a container terminal', T`
<ol class="steps">
<li><b>The deal</b><span class="who">infrastructure fund</span><p>40% of a terminal on the Black Sea, 180 million, 25-year concession, base return 14%.</p></li>
<li><b>Constraints</b><span class="who">analyst</span><p>The state needs revenue in foreign currency (port: 6% of the budget); reserves for 3.5 months; elections in two years.</p></li>
<li><b>Scenarios</b><p>Calm 60% (14%), tariff war 25% (6%), conflict 10% (−25%), creeping expropriation 5% (−8%): expected 7.0%.</p></li>
<li><b>Signposts</b><p>Insurance premiums of ships, renewal of the transit agreement, amendments to the concession act.</p></li>
<li><b>Structure</b><p>Holding company in a country with an investment treaty; the European development bank takes 15%.</p></li>
<li><b>Insurance</b><p>1.1% a year for 80% of the invested amount: war, expropriation, transfer. “Creeping” is defined: income loss of 30% by state measures.</p></li>
<li><b>Price</b><p>Required return 11% instead of 9%: offer 150 million instead of 180.</p></li>
<li><b>Follow-up</b><p>Quarterly update of probabilities, in small steps, in writing. After a year: conflict 10% → 7%.</p></li>
</ol>`],
    ],
    viz: { sys: vizSys, con: vizCon, bayes: vizBayes, scen: vizScen, decay: vizDecay, creep: vizCreep, exp: vizExp },
    qa: [
      ['Why is short-term geopolitical fear rather an opportunity, and the long-term trend rather a risk for an illiquid investor?', 'The premium of short-term fear often disappears within weeks; a liquid investor can exploit it, an illiquid one cannot act in time. A long trend (formation of blocs, sanctions, rules on local ownership) takes effect within the holding period and also affects the exit.', ['premium fades', 'cannot act', 'holding period, exit']],
      ['Apply the constraint framework to a threatened trade war.', 'First I list the constraints: dependence on imports, inflation, election calendar, legal authority, the partner’s possible response. If the tariff causes a rapid price increase before an election, a permanently high tariff is less likely, whatever the politician says. Diagnostic data are the actual decree and the list of exemptions, not the statement.', ['constraints', 'what they can do', 'diagnostic data']],
      ['Compare the macroeconomic effects of unipolar, bipolar and multipolar orders.', 'Unipolar: a hegemon provides common rules; the most stable, lowest inflation. Bipolar: two blocs, divided economy, less globalisation, possibly faster growth in the short run. Multipolar: several similar powers, greatest uncertainty and volatility, though more trade survives than between two hostile blocs.', ['stability', 'divided economy', 'volatility']],
      ['What is creeping expropriation, and how can it be treated in a contract?', 'Property formally remains, but taxes, price caps or permits gradually deprive it of its value. As there is no single act, it is hard to sue or claim insurance. Contracts should define it (for instance a loss of income above a threshold by state measures), include a stabilisation clause, international arbitration, and insurance with the same definition.', ['gradual loss', 'definition', 'arbitration, insurance']],
      ['When is a piece of news diagnostic? Give an example of each kind.', 'If it is much more likely under one hypothesis than under the other. Calling up reservists and moving field hospitals is rare in peace, common before war: strong signal. A threatening speech is common in both: its likelihood ratio is close to one, so it hardly changes the probability.', ['likelihood ratio', 'strong example', 'weak example']],
    ],
    probs: [
      ['Weight of news (4 points)', 'Initial probability of a transfer ban 15%. The central bank introduces a reporting duty: probability 70% if a ban is being prepared, 20% otherwise. New probability?', [
        ['Odds', T`$$0.15/0.85 = 0.176$$`],
        ['Ratio', T`$$0.70/0.20 = 3.5$$`],
        ['Result', T`$$0.618/(1 + 0.618) = 38\%$$`]]],
      ['Insurance (4 points)', 'Returns: 11% (80%), 2% (14%), −70% (6%). Insurance covers 90% of the last loss for 2% a year. Expected return with and without? Highest acceptable premium?', [
        ['Without', T`$$8.8 + 0.28 - 4.2 = 4.88\%$$`],
        ['Insured, before premium', T`$$8.8 + 0.28 - 0.42 = 8.66\%$$`],
        ['With premium', T`$$8.66 - 2 = 6.66\%$$`],
        ['Limit', T`$$8.66 - 4.88 = 3.78\%$$`]]],
      ['Offer price (3 points)', 'A concession pays 12 million a year for 20 years. Value at 9% and at 13%? What does the difference express?', [
        ['9%', T`$$12\cdot 9.129 = 109.5$$`],
        ['13%', T`$$12\cdot 7.025 = 84.3$$`],
        ['Difference', 'The price of political risk if treated through the discount rate; clearer to put it into scenarios of cash flows.']]],
      ['Hidden exposure (3 points)', 'Report: “2% of our portfolio is in country X.” The other companies earn 20% of their revenue there; operating leverage 2. Estimate the loss if X is cut off.', [
        ['Direct', T`$$2\%$$`],
        ['Through revenue', T`$$98\%\cdot 20\%\cdot 2 = 39\%$$`],
        ['Total', T`$$\approx 41\%$$`],
        ['Conclusion', 'Exposure must be measured by revenue and suppliers.']]],
      ['Recommend (4 points)', 'A closed-end infrastructure fund (12 years) and a global macro hedge fund both react to an escalation. Recommend a step for each and justify.', [
        ['Hedge fund', 'Buys the oversold assets or sells the risk premium if the event is not diagnostic of lasting change: liquid, short horizon.'],
        ['Infrastructure', 'Reviews scenarios, insurance, covenants, exit; cannot sell, so protects itself through structure.'],
        ['Reason', 'The premium fades within the hedge fund’s horizon; the trend acts within the infrastructure fund’s.']]],
    ],
    vignette: '<p><b>Case.</b> Meridian Grid Fund (10 years, closed-end) considers buying 49% of a power transmission company in Azmara, an emerging country, for 200 million. Analyst Ferelith Oduya’s scenarios: stability 70%, 13%; price cap 20%, 3%; expropriation 10%, −50%. Insurance for 1.5% a year would cover 80% of the expropriation loss.</p><p>In the morning the energy minister says: “Foreigners have earned enough.” Similar statements were made in four of the last five years; before earlier nationalisations they were made every time. In the afternoon the parliament’s committee adopts a draft that would allow property to be taken over without compensation: earlier such drafts reached this stage before nationalisations in 50% of cases, otherwise in 5%.</p>',
    mcq: [
      ['Expected return without insurance:', ['4.7%', '13.0%', '9.7%', '−5.0%'], 0, '9.1 + 0.6 − 5.0.'],
      ['Expected return with insurance:', ['7.2%', '8.7%', '3.2%', '4.7%'], 0, '9.1 + 0.6 − 1.0 − 1.5.'],
      ['The highest premium worth paying in expected value:', ['4.0%', '1.5%', '8.7%', '10.0%'], 0, '80% · 50% · 10%.'],
      ['Likelihood ratio of the minister’s statement:', ['1.25', '5', '10', '0.8'], 0, '100% / 80%.'],
      ['The statement is therefore:', ['hardly diagnostic', 'decisive', 'proof of peace', 'a constraint'], 0, 'It occurs in 80% of normal years too. A sign is only useful if it is much rarer without the event, as with the draft (50% against 5%).'],
      ['Likelihood ratio of the committee’s draft:', ['10', '0.1', '1.25', '45'], 0, '50% / 5%.'],
      ['Probability of expropriation after the draft alone (from 10%):', ['about 53%', 'about 20%', 'about 100%', 'about 12%'], 0, 'Odds 0.111 · 10 = 1.11.'],
      ['A price cap tightened year by year is an example of:', ['creeping expropriation', 'hegemonic stability', 'geopolitical alpha', 'laissez-faire'], 0, 'Ownership remains formally, but the value is taken away step by step. Contracts and insurance often do not cover this.'],
      ['As a closed-end fund, Meridian should focus on:', ['long-term trends, structure and exit', 'buying the dip within days', 'daily news', 'selling the stake tomorrow'], 0, 'It cannot react for ten years. Protection must therefore be built into contract, partners and possibilities of exit from the beginning.'],
      ['The constraint framework would ask first:', ['can the state operate and finance the grid without foreign capital?', 'is the minister sincere?', 'what does the press write?', 'who is more popular?'], 0, 'What a government wants is less important than what it can do. Limits are more stable than words.'],
      ['Which order is characterised by the greatest uncertainty?', ['multipolar', 'unipolar', 'bipolar', 'hegemonic'], 0, 'Several powers form changing alliances, and nobody guarantees the rules.'],
      ['Populism typically pursues:', ['short-term nominal growth at the expense of long-term efficiency', 'the lowest inflation', 'the smallest state', 'free trade'], 0, 'Money is distributed today, the costs come later as inflation, debt and departing investors.'],
    ],
    sum: {
      formulas: [['news', T`$\text{odds}\cdot\frac{P(E|H)}{P(E|\bar H)}$`, 'ratio ≈ 1: noise'], ['scenarios', T`$E[r]=\sum p_s r_s$`, ''], ['insurance limit', 'probability · covered loss', 'in expected value'], ['exposure', 'registered office + revenue + suppliers', '']],
      mistakes: [['Loud = important.', 'Compare how likely it is in peace.'], ['The leader’s character decides.', 'Constraints do.'], ['Registered office = exposure.', 'Look at revenue and inputs.'], ['Every panic is an opportunity.', 'Only for those who can act, and if it is not lasting.']],
      terms: [['arbitration', 'settling a dispute outside state courts'], ['stabilisation clause', 'later laws do not worsen the contract'], ['transfer ban', 'money may not leave the country'], ['MIGA', 'the World Bank Group’s guarantee agency'], ['friend-shoring', 'moving production to allied countries'], ['signpost', 'observation that signals a scenario']],
      goals: [['Sources of risk', '<a href="#gp-src">Part 1</a>, T2–T3'], ['Scenarios', '<a href="#gp-scen">Part 2</a>, T5, P1–P2'], ['Effect on assets', '<a href="#gp-eff">Part 3</a>, T1, T4, P3'], ['Portfolio response', '<a href="#gp-port">Part 4</a>, P4–P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources (among them the IMF’s Global Financial Stability Report, April 2025) and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2reg/sustain">Sustainability in Practice</a>. Next: <a href="#/caia2mod/rates">Modeling Overview and Interest Rate Models</a>.',
    },
    defs: { H: ['Hypothesis', 'E.g. war within a year.'], Hb: ['The hypothesis is false', ''], E: ['The news observed', ''], ps: ['Probability of scenario s', ''], rs: ['Return in scenario s', ''], r: ['Return', ''] },
    symbols: [['H', 'H'], [T`\bar H`, 'Hb'], ['E', 'E'], ['p_s', 'ps'], ['r_s', 'rs'], ['r', 'r']],
    terms: [['likelihood ratio', 'How many times more likely the news is under one hypothesis than under the other.'], ['cost of carry', 'Cost of holding a position over time.'], ['basis risk', 'The hedge does not move exactly with the exposure.'], ['public good', 'Everybody benefits, nobody can be excluded.'], ['arbitration', 'Settling a dispute outside state courts.'], ['concession', 'Right granted by the state to operate something for a period.']],
  });
})();
