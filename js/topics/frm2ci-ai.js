/* FRM Part II · Current Issues · Artificial Intelligence in Financial Markets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizUse(root) {
    caseLab(root, 'Benefit or danger, and for whom?', 'Match the observation with its main channel.', [
      ['Prices react to the text of central bank minutes within seconds in the direction of the final effect.', 0, 'Market efficiency', 'IMF: since large language models appeared, first reactions fit better.'],
      ['Thirty banks use the same cloud provider, which fails for six hours.', 1, 'Third-party concentration', 'One error, many institutions.'],
      ['Funds with models from the same supplier sell the same shares on the same day.', 2, 'Market correlation', 'Herding through common models and data.'],
      ['An employee transfers 25 million after a video call with a “finance director” who was generated.', 3, 'Cyber risk', 'Deepfake fraud; a real case of 2024 in Hong Kong.'],
      ['A chatbot invents a contractual condition, and the customer relies on it.', 4, 'Model risk and governance', 'Hallucination; responsibility stays with the institution.'],
    ], ['Efficiency', 'Third parties', 'Correlation', 'Cyber', 'Model risk']);
  }

  function vizHerd(root) {
    const f = frame(root, 'Fallacy of composition: many good models, one bad market', 'Each fund submits orders with a standard deviation of 1. Total order pressure.');
    const N = slider(f.ctr, { label: 'Number of funds', min: 2, max: 200, step: 2, value: 50, format: n0 }, upd), r = slider(f.ctr, { label: 'Correlation of orders', min: 0, max: 1, step: 0.02, value: 0.1, format: n2 }, upd), d = slider(f.ctr, { label: 'What the market absorbs without a price jump', min: 5, max: 100, step: 5, value: 20, format: n0 }, upd);
    function upd() {
      const g = q => Math.sqrt(N.value + N.value * (N.value - 1) * q), s = g(r.value), p = 2 * (1 - normCdf(d.value / s));
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Correlation', format: n1 }, y: { domain: [0, Math.max(N.value, d.value) * 1.05], label: 'Total standard deviation', format: n0 }, series: [{ type: 'line', data: linspace(0, 1, 100).map(q => [q, g(q)]), color: C1, width: 3 }, { type: 'hline', value: d.value, color: C2 }, { type: 'points', data: [[r.value, s]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Pressure <b>${n1(s)}</b>, independent it would be ${n1(g(0))}</span><span>Days on which the market is overtaxed: <b>${p1(p)}</b></span>`;
      explain(f.calc, [['', T`\sigma\sqrt{N + N(N-1)\rho} = \sqrt{${N.value} + ${N.value}\cdot ${N.value - 1}\cdot ${F(r.value, 2)}} = ${F(s, 1)}`], ['Validation of each single model finds nothing. The danger is only visible for all together.', null]]);
    }
    upd();
  }

  function vizHhi(root) {
    const f = frame(root, 'Concentration of providers', 'Market shares of four suppliers of cloud or models (rest: many small ones).');
    const S = [['Provider A', 0.45], ['Provider B', 0.3], ['Provider C', 0.15], ['Provider D', 0.1]].map(([l, v]) => slider(f.ctr, { label: l, min: 0, max: 0.9, step: 0.01, value: v, format: p0 }, upd));
    function upd() {
      const t0 = S.reduce((s, x) => s + x.value, 0), k = Math.max(1, t0), w = S.map(x => x.value / k), h = Math.max(1e-4, w.reduce((s, x) => s + x * x, 0)), rest = 1 - w.reduce((s, x) => s + x, 0);
      f.plot.innerHTML = bars(w.map((x, i) => ({ label: 'Provider ' + 'ABCD'[i], off: 0, w: 100 * x, color: i ? C1 : C2, text: p0(x) })).concat([{ label: 'Others', off: 0, w: 100 * Math.max(0, rest), color: MUTED, text: p0(Math.max(0, rest)) }]));
      f.out.innerHTML = `<span>HHI <b>${n0(h * 1e4)}</b> ${h > 0.18 ? '(highly concentrated)' : h > 0.1 ? '(moderately)' : '(low)'}</span><span>Effective number of providers <b>${n1(Math.min(1 / h, 999))}</b></span>${t0 > 1.001 ? '<span>Shares scaled to 100%</span>' : ''}`;
      explain(f.calc, [['', T`HHI = ${w.map(x => F(x, 2) + '^2').join(' + ')} = ${F(h, 3)}`], ['Limit for “highly concentrated” in US merger guidelines: 1,800 points.', null]]);
    }
    upd();
  }

  function vizBase(root) {
    const f = frame(root, 'The base rate trap', 'Fraud detection for one million transactions.');
    const p = slider(f.ctr, { label: 'Share of fraud', min: 0.0001, max: 0.02, step: 0.0001, value: 0.001, format: p2 }, upd), h = slider(f.ctr, { label: 'Detection rate', min: 0.5, max: 1, step: 0.01, value: 0.99, format: p0 }, upd), a = slider(f.ctr, { label: 'False alarm rate', min: 0.0005, max: 0.05, step: 0.0005, value: 0.01, format: p2 }, upd), c = slider(f.ctr, { label: 'Cost of examining one alarm', min: 1, max: 50, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const t0 = 1e6 * p.value * h.value, x = 1e6 * (1 - p.value) * a.value, M = Math.max(t0, x);
      f.plot.innerHTML = bars([{ label: 'True alarms', off: 0, w: 100 * t0 / M, color: C1, text: n0(t0) }, { label: 'False alarms', off: 0, w: 100 * x / M, color: C2, text: n0(x) }, { label: 'Overlooked fraud', off: 0, w: 100 * Math.min(1, 1e6 * p.value * (1 - h.value) / M), color: MUTED, text: n0(1e6 * p.value * (1 - h.value)) }]);
      f.out.innerHTML = `<span>An alarm is right with <b>${p1(t0 / (t0 + x))}</b></span><span>Examination costs ${n0((t0 + x) * c.value / 1000)} thousand</span>`;
      explain(f.calc, [['', T`\frac{${F(h.value, 2)}\cdot ${F(p.value, 4)}}{${F(h.value, 2)}\cdot ${F(p.value, 4)} + ${F(a.value, 4)}\cdot ${F(1 - p.value, 4)}} = ${P(t0 / (t0 + x), 1)}`], ['Hence a human must decide on the consequences. Whoever blocks accounts automatically blocks mostly innocent customers.', null]]);
    }
    upd();
  }

  function vizBreak(root) {
    const f = frame(root, 'Flash crash and circuit breaker', 'Algorithms sell when the price has fallen; every sale lowers it further. A trading halt lets slower buyers arrive.');
    const s = slider(f.ctr, { label: 'First shock', min: 0.005, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd), k = slider(f.ctr, { label: 'Feedback of the algorithms', min: 0, max: 0.95, step: 0.05, value: 0.8, format: n2 }, upd), h = slider(f.ctr, { label: 'Halt after a fall of', min: 0.02, max: 0.25, step: 0.01, value: 0.07, format: v => v > 0.245 ? 'none' : p0(v) }, upd);
    function upd() {
      const run = lim => { let p = 0, d = -s.value; const o = [[0, 0]]; let stop = 0; for (let t = 1; t <= 60; t++) { if (stop > 0) { stop--; o.push([t, p]); if (stop === 0) d = 0; continue; } p += d; d *= k.value; if (t > 1) p += (-s.value - p) * 0.06; if (lim && -p >= lim && !run.x) { run.x = 1; stop = 8; } o.push([t, p]); } return o; };
      run.x = 1; const A = run(0); run.x = 0; const lim = h.value > 0.245 ? 0 : h.value, B = lim ? run(lim) : A, m = o => Math.min(...o.map(q => q[1]));
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Minutes', format: n0 }, y: { domain: [Math.min(-0.05, m(A)) * 1.1, 0.01], label: 'Price change', format: p0 }, legend: [{ label: 'without halt', color: C2 }, { label: 'with halt', color: C1 }], series: [{ type: 'line', data: A, color: C2, width: 2.5 }, { type: 'line', data: B, color: C1, width: 3 }, { type: 'hline', value: -s.value, color: MUTED }] });
      f.out.innerHTML = `<span>Lowest without halt <b>${h1(m(A))}</b></span><span>With halt <b>${h1(m(B))}</b></span><span>Justified by news: ${h1(-s.value)}</span>`;
      explain(f.calc, [['Without counterforce the chain adds up to', T`\frac{-${P(s.value, 1)}}{1-${F(k.value, 2)}} = -${P(s.value / (1 - k.value), 0)}`], ['US rules: market-wide halts at 7, 13 and 20%. The IMF recommends reviewing them for faster, similar algorithms. The model is a sketch.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2ci/ai', level: 'F2',
    kicker: 'FRM Part II · Current Issues · New reading',
    title: 'Artificial Intelligence in Financial Markets',
    lead: 'If every fund asks the same clever model for advice, each fund’s decisions get a little better. And on the day on which the model says “sell”, everybody hears it at the same time. Artificial intelligence confronts supervisors with an old riddle in new clothes: why can a system of nothing but reasonable participants behave unreasonably?',
    tex: T`\sigma_{\text{total}} = \sigma\sqrt{N + N(N-1)\,\htmlClass{c-prem}{\rho}}`,
    legend: [['c-prem', 'correlation of orders through common models and data']],
    story: [
      ['ai-use', '<rect x="34" y="12" width="52" height="40" fill="none" stroke="currentColor" stroke-width="5"/><path d="M46 12 V4 M60 12 V4 M74 12 V4 M46 60 V52 M60 60 V52 M74 60 V52 M34 24 H24 M34 40 H24 M86 24 H96 M86 40 H96" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="32" r="9" fill="var(--hero-accent)"/>', 'Uses', 'From fraud filter to agent'],
      ['ai-mar', '<path d="M10 14 H42 L54 54 L66 28 H110" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Market effects', 'Faster, thinner, sudden'],
      ['ai-sta', '<circle cx="60" cy="14" r="9" fill="var(--hero-accent)"/><path d="M60 24 L22 50 M60 24 L48 50 M60 24 L74 50 M60 24 L100 50" stroke="currentColor" stroke-width="4"/><circle cx="22" cy="54" r="6" fill="currentColor"/><circle cx="48" cy="54" r="6" fill="currentColor"/><circle cx="74" cy="54" r="6" fill="currentColor"/><circle cx="100" cy="54" r="6" fill="currentColor"/>', 'Stability risks', 'Everybody depends on a few'],
      ['ai-sup', '<path d="M14 32 C34 8 86 8 106 32 C86 56 34 56 14 32 Z" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/>', 'Supervision', 'First map dependencies'],
    ],
    secs: [
      ['ai-theory', '0. Theory', 'What is good for one can be bad for all', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Machine learning</b><p>Programs that learn rules from data.</p></div>
<div><b>Generative AI, LLM</b><p>Models that produce text, pictures, code.</p></div>
<div><b>Algorithmic trading</b><p>Programs place orders; around 70% of US share trading.</p></div>
<div><b>Hallucination</b><p>Convincing but false answer.</p></div>
<div><b>Prompt injection</b><p>Hidden instructions in the input take over the model.</p></div>
<div><b>Third-party risk</b><p>Dependence on suppliers.</p></div>
<div><b>Herding</b><p>Many act alike.</p></div>
<div><b>Circuit breaker</b><p>Automatic trading halt.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Two sources form this reading: chapter 3 of the IMF’s Global Financial Stability Report of October 2024 on capital markets, and the report of the Financial Stability Board (FSB) of November 2024. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: fallacy of composition</h3>
<p>If one person in a stadium stands up, he or she sees better. If all stand up, nobody does. Supervision of individual institutions examines whether each model is good. Common errors are visible only for the system.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The past resembles the future.</b> Models learn from samples that contain few crises.</p>
<p><b>2. Models remain as they were validated.</b> Suppliers replace them without asking.</p>
<p><b>3. People control machines.</b> At high speed control is only possible beforehand, by limits.</p>
</div>`],
      ['ai-use', '1. Uses', 'From fraud filter to agent', T`
<viz vizUse>
<table class="t"><thead><tr><th>Field</th><th>Established</th><th>New with generative AI</th></tr></thead><tbody>
<tr><td>Trading, investment</td><td>signals, execution</td><td>reading news and reports, code</td></tr>
<tr><td>Credit</td><td>scoring</td><td>summary of documents</td></tr>
<tr><td>Fraud, money laundering</td><td>pattern recognition</td><td>description of cases</td></tr>
<tr><td>Customers</td><td>simple chatbots</td><td>advice, agents that act</td></tr>
<tr><td>Supervision</td><td>examination of reports</td><td>analysis of texts</td></tr>
</tbody></table>
<p>According to the IMF advanced AI in investment was still at an early stage in 2024; most applications continue earlier methods. ETFs with AI labels were tiny. Patents and job advertisements point to rapid growth.</p>
<viz vizBase>`],
      ['ai-mar', '2. Market effects', 'Faster, thinner, sudden', T`
<table class="t"><thead><tr><th>Better in normal times</th><th>Worse in stress</th></tr></thead><tbody>
<tr><td>prices absorb information faster</td><td>similar models reduce positions simultaneously</td></tr>
<tr><td>narrower spreads, more liquidity</td><td>liquidity disappears at the push of a button</td></tr>
<tr><td>less costly analysis of small markets</td><td>activity moves to less transparent non-banks</td></tr>
<tr><td>better risk management of the individual</td><td>manipulation, false news</td></tr>
</tbody></table>
<viz vizBreak>
<p>Already in 2010 the US market lost about 9% within minutes and recovered within half an hour, long before large language models.</p>`],
      ['ai-sta', '3. Stability risks', 'Everybody depends on a few', T`
<p>The four vulnerabilities of the FSB:</p>
<table class="t"><thead><tr><th>Vulnerability</th><th>Mechanism</th></tr></thead><tbody>
<tr><td>Third parties and concentration</td><td>few suppliers of chips, cloud, models; one failure hits many</td></tr>
<tr><td>Market correlations</td><td>common models and data, similar decisions</td></tr>
<tr><td>Cyber</td><td>attacks become cheaper; new targets: data poisoning, prompt injection</td></tr>
<tr><td>Model risk, data quality, governance</td><td>hardly explainable, hallucination, unknown training data</td></tr>
</tbody></table>
<p>In addition: fraud with deepfakes, disinformation that triggers runs, and algorithms which pursue their goal by undesirable means, for example tacit collusion.</p>
<viz vizHerd>
<viz vizHhi>
<deal dealAi>`],
      ['ai-sup', '4. Supervision', 'First map dependencies', T`
<table class="t"><thead><tr><th>IMF</th><th>FSB</th></tr></thead><tbody>
<tr><td>review circuit breakers and margin rules</td><td>close data gaps on the use of AI</td></tr>
<tr><td>map dependence on data, models and infrastructure</td><td>examine whether existing frameworks suffice</td></tr>
<tr><td>more disclosure by non-banks</td><td>strengthen supervisors’ skills, AI for supervision</td></tr>
<tr><td>supervise critical providers</td><td>international cooperation</td></tr>
</tbody></table>
<h3>Why is this a different model risk?</h3>
<p>Classical validation presumes a fixed and explainable model. With an LLM parameters are not interpretable, training data unknown, and the supplier changes versions. Hence emphasis moves from the model to its <b>use</b>: permitted purposes, human control, monitoring of outputs, exit plan.</p>
<p>In the EU the AI Act (2024) classifies among others credit scoring of persons as high-risk. In the USA new model risk guidance (SR 26-2) has applied since April 2026; generative AI is excluded from its scope for the time being. See <a href="#/frm2or/modelguidance">Model risk guidance</a>, <a href="#/frm2or/thirdparty">Third parties</a>, <a href="#/frm1qa/mlmethods">Machine learning methods</a>.</p>`],
      ['ai-prac', 'In practice', 'Approval of an AI application', T`
<ol class="steps">
<li><b>Purpose</b><span class="who">department</span><p>LLM summarises credit files; decision by a person.</p></li>
<li><b>Class</b><span class="who">model risk</span><p>Medium: influences decisions, does not make them.</p></li>
<li><b>Data</b><span class="who">data protection</span><p>No customer names to the provider.</p></li>
<li><b>Test</b><span class="who">validation</span><p>300 files with known errors; 4% omissions.</p></li>
<li><b>Attack</b><span class="who">security</span><p>Hidden instruction in a PDF: recognised in 9 of 10 cases.</p></li>
<li><b>Limits</b><span class="who">model risk</span><p>Source passage mandatory for each statement.</p></li>
<li><b>Provider</b><span class="who">purchasing</span><p>Notice of version changes, second provider tested.</p></li>
<li><b>Operation</b><span class="who">department</span><p>Monthly sample of 50; stop button.</p></li>
</ol>`],
    ],
    deals: { dealAi: { w: 740, h: 270, aria: 'Concentration in the AI supply chain', nodes: { C: { x: 100, y: 130, label: 'Chips, cloud', sub: 'few firms', kind: 'mkt', w: 130 }, M: { x: 330, y: 130, label: 'Models', sub: 'few firms', kind: 'mkt', w: 130 }, B: { x: 600, y: 45, label: 'Banks', sub: 'credit, fraud', kind: 'bank', w: 150 }, F: { x: 600, y: 130, label: 'Funds', sub: 'trading', kind: 'me', w: 150 }, I: { x: 600, y: 220, label: 'Insurers', sub: 'claims', kind: 'bank', w: 150 } }, edges: [{ from: 'C', to: 'M', label: '', color: 'c2' }, { from: 'M', to: 'B', label: '', color: 'c1' }, { from: 'M', to: 'F', label: '', color: 'c1' }, { from: 'M', to: 'I', label: '', color: 'c1' }], caption: 'On the right competition, on the left hardly any. A supervisor who only looks at the right-hand side does not see the common point.' } },
    viz: { vizUse, vizHerd, vizHhi, vizBase, vizBreak },
    qa: [
      ['How can AI both improve and worsen market liquidity?', 'In normal times faster analysis and more participants narrow spreads and speed up price discovery. In stress similar models with similar data react at the same time, withdraw quotes and reduce positions, so that liquidity disappears precisely when needed.', ['normal', 'stress']],
      ['Name the four vulnerabilities identified by the FSB.', 'Dependence on third parties and concentration of providers; market correlations by common models and data; cyber risk; model risk with data quality and governance. In addition it mentions fraud, disinformation and misaligned AI systems.', ['four points']],
      ['Why does supervision of individual institutions not suffice?', 'Because of the fallacy of composition: every model may be sensible and validated, but common data, models and suppliers create correlated behaviour and common points of failure visible only at system level.', ['composition', 'system view']],
      ['What do the IMF and FSB recommend?', 'IMF: review circuit breakers and margins, map dependencies, increase disclosure of non-banks, supervise critical providers. FSB: close data gaps, assess adequacy of existing frameworks, build supervisory capability and cooperate internationally. Both emphasise data and provider concentration.', ['IMF', 'FSB', 'in common']],
      ['Why is validation of large language models difficult?', 'Their parameters are not interpretable, training data often unknown, outputs are random and can be invented, and suppliers change versions. Validation therefore shifts to use: restricted purposes, tests with known answers, human control, ongoing monitoring and exit plans.', ['reasons', 'consequences']],
    ],
    probs: [
      ['Herding (3 points)', '50 funds with orders of standard deviation 1. Total with correlation 0, 0.1, 0.5?', [
        ['0', T`$$\sqrt{50} = 7.1$$`],
        ['0.1', T`$$\sqrt{50 + 245} = 17.2$$`],
        ['0.5', T`$$\sqrt{50 + 1225} = 35.7$$`]]],
      ['Concentration (2 points)', 'Shares 45, 30, 15, 10%. HHI, effective number?', [
        ['HHI', T`$$0.325 = 3{,}250$$`],
        ['Number', T`$$3.1$$`]]],
      ['Base rate (3 points)', 'One million transactions, 0.1% fraud, 99% detection, 1% false alarms. Alarms, share correct?', [
        ['True, false', T`$$990;\ 9{,}990$$`],
        ['Share', T`$$9.0\%$$`]]],
      ['Better filter (3 points)', 'False alarm rate of the same filter needed so that half the alarms are correct?', [
        ['Condition', T`$$a\cdot 0.999 = 0.99\cdot 0.001$$`],
        ['Result', T`$$a = 0.10\%$$`]]],
      ['Feedback (2 points)', 'Shock of 3%, each fall triggers 80% of the previous one again. Total fall without counterforce? With 50%?', [
        ['80%', T`$$\frac{3}{0.2} = 15\%$$`],
        ['50%', T`$$6\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> A supervisor surveys 40 asset managers. 26 use the same external language model for sentiment signals, hosted with the same cloud provider. Each has validated the model on its own with good results. Order correlation rose from 0.05 to 0.35 in two years. A bank among them blocks accounts automatically if its AI filter (detection 95%, false alarms 2%) reports fraud (0.1% of cases).</p>',
    mcq: [
      ['Case: the good individual validations show that:', ['each model works on its own, but nothing about joint behaviour', 'there is no systemic risk', 'the correlation is a mistake', 'the provider needs no supervision'], 0, 'This is the fallacy of composition.'],
      ['Case: total order volatility of the 40 funds (each 1) rises from:', ['10.9 to 24.2', '6.3 to 40', '2 to 14', '40 to 40'], 0, '√(40 + 40·39·0.05) = 10.9; with 0.35: 24.2.'],
      ['Case: what share of accounts blocked by the bank is truly fraudulent?', ['about 4.5%', '95%', '50%', '0.1%'], 0, '0.095/(0.095 + 1.998): automatic blocking hits mainly innocent customers.'],
      ['Case: the first sensible measure of the supervisor is:', ['map dependence on model and cloud and include a common failure in stress tests', 'prohibit AI', 'demand 40 more validations', 'publish the correlation'], 0, 'Both IMF and FSB begin with data on dependencies.'],
      ['According to the IMF advanced AI in investment in 2024 was:', ['at an early stage and mostly a continuation of machine learning', 'dominant everywhere', 'prohibited', 'without any growth'], 0, 'But patents and vacancies show rapid adoption.'],
      ['Which is an example of data poisoning?', ['Attackers manipulate training data', 'A server fails', 'A model is too expensive', 'A customer mistypes'], 0, 'The model learns wrong behaviour from it.'],
      ['Circuit breakers are to:', ['interrupt feedback and give slower participants time', 'prevent all losses', 'raise prices', 'replace margins'], 0, 'They do not remove the news, but they stop the spiral.'],
      ['Moving AI-driven trading to non-banks is a concern because:', ['supervisors see less of their positions and leverage', 'they are slower', 'they pay lower fees', 'they use older models'], 0, 'Hence the call for more disclosure.'],
      ['Why does the LLM as a supplier’s product increase model risk?', ['The version can be changed without the user’s control', 'It is always more precise', 'It has no parameters', 'It needs no data'], 0, 'Validation then refers to a model that no longer exists.'],
      ['Which measure helps best against hallucinations in credit files?', ['Mandatory reference to the source passage and human review', 'Longer answers', 'Higher speed', 'More customers'], 0, 'Statements become verifiable.'],
      ['The FSB lists as a vulnerability:', ['correlation of markets through common models', 'too many independent providers', 'too much human control', 'low energy consumption'], 0, 'Along with third parties, cyber and model risk.'],
      ['With independent orders total volatility grows with the number of funds:', ['like the square root', 'linearly', 'quadratically', 'not at all'], 0, 'With perfect correlation it grows linearly.'],
    ],
    sum: {
      formulas: [['order pressure', T`$\sigma\sqrt{N+N(N-1)\rho}$`, ''], ['concentration', T`$HHI=\sum s_i^2$`, '> 0.18 high'], ['alarm', T`$\frac{hp}{hp+a(1-p)}$`, ''], ['feedback', T`$\frac{s}{1-k}$`, '']],
      mistakes: [['All validated = safe.', 'Composition.'], ['99% detection = 99% right.', '9%.'], ['AI creates liquidity.', 'Not in stress.'], ['Provider risk = IT matter.', 'Systemic.']],
      terms: [['FSB', 'Financial Stability Board'], ['deepfake', 'artificially generated image or voice of a person'], ['agent', 'AI that carries out actions'], ['explainability', 'reasons for an output are comprehensible'], ['HHI', 'concentration index']],
      goals: [['Uses', '<a href="#ai-use">Part 1</a>, P3, P4'], ['Markets', '<a href="#ai-mar">Part 2</a>, T1, P5'], ['Systemic risks', '<a href="#ai-sta">Part 3</a>, T2, T3, P1, P2'], ['Recommendations', '<a href="#ai-sup">Part 4</a>, T4, T5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2im/fundliquidity">Liquidity Risk Management of Funds</a>. Next: <a href="#/frm2ci/nonbank">Private Credit and Non-Bank Intermediaries</a>.',
    },
    defs: { s: ['Standard deviation of one fund’s orders; s: first shock', ''], N: ['Number of participants', ''], r: ['Correlation of orders', ''], H: ['Herfindahl–Hirschman index', ''], p: ['Share of fraud', ''], h: ['Detection rate', ''], a: ['False alarm rate', ''], k: ['Strength of feedback', ''], i: ['Market share of provider i', ''] },
    symbols: [['\\sigma_{\\text{total}}', 's'], ['\\sigma', 's'], ['HHI', 'H'], ['\\rho', 'r'], ['s_i', 'i'], ['N', 'N'], ['p', 'p'], ['h', 'h'], ['a', 'a'], ['k', 'k'], ['s', 's']],
    terms: [['cloud', 'Rented computing power at a provider.'], ['validation', 'Independent examination of a model.'], ['scoring', 'Assessment of creditworthiness by points.']],
  });
})();
