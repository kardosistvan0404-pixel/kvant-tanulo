/* FRM Part II · Operational Risk and Resilience · Introduction to Operational Risk and Resilience
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const TY = ['Internal fraud', 'External fraud', 'Employment practices, workplace safety', 'Clients, products, business practices', 'Damage to physical assets', 'Business disruption, system failures', 'Execution, delivery, process management'];
  function vizTyp(root) {
    caseLab(root, 'Which Basel event type?', 'Classify by the event, not by its cause or consequence.', [
      ['A trader hides unauthorised positions worth billions.', 0, 'Internal fraud', 'Intentional and with an insider involved.'],
      ['Criminals withdraw money with copied cards.', 1, 'External fraud', 'Hacking and forged cheques belong here too.'],
      ['An employee wins a lawsuit for unfair dismissal.', 2, 'Employment practices', 'Discrimination and accidents at work too.'],
      ['Insurance was sold to customers who could never have made a claim.', 3, 'Clients, products, business practices', 'Includes most fines: the largest type by amount.'],
      ['A flood destroys an archive.', 4, 'Damage to physical assets', 'Natural disasters, terrorism, vandalism.'],
      ['Online banking is down for two days after a migration.', 5, 'Business disruption', 'Hardware, software, power, telecommunications.'],
      ['A payment is made to the wrong account and cannot be recovered.', 6, 'Execution, delivery, process management', 'Unintentional processing errors: frequent.'],
    ], TY);
  }

  function vizMix(root) {
    const f = frame(root, 'Frequency and severity are two different rankings', 'Own example figures for a universal bank: events a year and average loss.');
    const D = [[1.5, 900], [420, 14], [160, 45], [230, 210], [12, 120], [25, 160], [360, 60]];
    const S = [1, 3, 6].map(i => [i, slider(f.ctr, { label: `${TY[i].split(',')[0]}: events a year`, min: 0, max: 800, step: 10, value: D[i][0], format: n0 }, upd)]);
    let k = 0; button(f, 'By number', () => { k = 0; upd(); }); button(f, 'By amount', () => { k = 1; upd(); });
    function upd() {
      const X = D.map((d, i) => { const s = S.find(x => x[0] === i); const n = s ? s[1].value : d[0]; return [n, n * d[1]]; }), T0 = [0, 1].map(j => X.reduce((a, x) => a + x[j], 0)), m = Math.max(...X.map(x => x[k])), c = X[3][1] / T0[1];
      f.plot.innerHTML = bars(X.map((x, i) => ({ label: TY[i], off: 0, w: 100 * x[k] / m, color: k ? C2 : C1, text: p0(x[k] / T0[k]) })));
      f.out.innerHTML = `<span>Clients and products: <b>${p0(X[3][0] / T0[0])}</b> of events, <b>${p0(c)}</b> of losses</span><span>Total: <b>${n0(T0[1] / 1000)} million</b></span>`;
      explain(f.calc, [['External fraud: many small losses. Clients and products: few but expensive, since fines and compensation are counted there. In industry data client matters and processing errors together make up about four fifths of the amount.', T`230\cdot 210 = 48{,}300\ \text{thousand}\quad(\text{starting values})`]]);
    }
    upd();
  }

  function vizTai(root) {
    const f = frame(root, 'Heavy tail: the typical loss says nothing', '5,000 simulated losses (lognormal), median 5,000.');
    const s = slider(f.ctr, { label: 'Heaviness of the tail (σ of the logarithm)', min: 0.3, max: 3, step: 0.1, value: 2, format: n1 }, upd);
    function upd() {
      const R = rng(5), L = Array.from({ length: 5000 }, () => 5 * Math.exp(s.value * normal(R))).sort((a, b) => a - b), T0 = L.reduce((a, x) => a + x, 0), t1 = L.slice(4950).reduce((a, x) => a + x, 0) / T0, m = T0 / 5000, C = [[0, 0]]; let c = 0; L.forEach((x, i) => { c += x; if (i % 50 === 49) C.push([(i + 1) / 5000, c / T0]); });
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Share of events (smallest first)', format: p0 }, y: { domain: [0, 1.02], label: 'Share of total loss', format: p0 }, series: [{ type: 'line', data: [[0, 0], [1, 1]], color: MUTED, width: 2 }, { type: 'line', data: C, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Median <b>5,000</b>, average <b>${n0(m * 1000)}</b></span><span>The largest 1% cause <b>${p0(t1)}</b> of all losses</span><span>Largest loss: <b>${n0(L[4999] / 5)} times</b> the median</span>`;
      explain(f.calc, [['Theoretical average of a lognormal distribution:', T`5{,}000\cdot e^{\sigma^2/2} = 5{,}000\cdot e^{${F(s.value ** 2 / 2, 2)}} = ${F(5000 * Math.exp(s.value ** 2 / 2), 0)}`], ['A few extreme events determine the result: averages of the past are a poor guide.', null]]);
    }
    upd();
  }

  function vizBou(root) {
    caseLab(root, 'Boundary events: where does the loss belong?', 'Cause operational, consequence perhaps elsewhere.', [
      ['A loan defaults; the bank finds that collateral had been registered incorrectly.', 0, 'Credit risk', 'If the loss is already in credit risk-weighted assets it stays there, to avoid double counting.'],
      ['A dealer types “buy” instead of “sell” and loses 2 million when closing out.', 1, 'Operational risk', 'Losses related to market risk with operational causes count as operational for capital.'],
      ['A fund loses because share prices fell.', 2, 'Neither: market risk', 'No failure of processes, people or systems.'],
      ['The bank buys a competitor at far too high a price.', 3, 'Strategic risk', 'Excluded from the Basel definition; poor execution of a strategy, on the other hand, is operational.'],
      ['A court declares a contract unenforceable.', 1, 'Operational risk', 'Legal risk is explicitly included.'],
    ], ['Credit risk', 'Operational risk', 'Market risk', 'Strategic risk']);
  }

  function vizRes(root) {
    const f = frame(root, 'Resilience: within the impact tolerance?', 'Payment service fails. Harm to customers grows with time.');
    const t = slider(f.ctr, { label: 'Impact tolerance (hours)', min: 1, max: 72, step: 1, value: 24, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Detecting the fault (hours)', min: 0, max: 24, step: 1, value: 4, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Deciding and switching over (hours)', min: 0, max: 48, step: 1, value: 10, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Working off the backlog (hours)', min: 0, max: 48, step: 1, value: 14, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Substitute service: share of customers served', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const D = a.value + b.value, E = D + c.value, X = linspace(0, Math.max(72, E), 90), h = x => (1 - s.value) * (x < D ? 1 : x < E ? 1 - (x - D) / Math.max(1e-9, c.value) : 0);
      draw(f.plot, { height: 180, x: { domain: [0, Math.max(72, E)], label: 'Hours since the failure', format: n0 }, y: { domain: [0, 1.05], label: 'Customers without service', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, h(x)]), color: C2, width: 3 }, { type: 'vline', value: t.value, color: MUTED }] });
      f.out.innerHTML = `<span>Fully restored after <b>${n0(E)} hours</b></span><span>${E <= t.value ? 'Within tolerance' : `<b>${n0(E - t.value)} hours beyond tolerance</b>`}</span>`;
      explain(f.calc, [['Total time:', T`${a.value} + ${b.value} + ${c.value} = ${E}`], ['Traditional risk management asks: how do we prevent this? Resilience assumes it will happen and asks: how long can customers and the financial system bear it?', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/intro', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 1',
    title: 'Introduction to Operational Risk and Resilience',
    lead: 'A clerk types an extra zero, a server burns, a trader lies, a product is sold to the wrong people. None of this has to do with interest rates or borrowers, and nonetheless it has ruined banks. Operational risk is what goes wrong in doing business itself. It is as old as work, but as a discipline barely thirty years old.',
    tex: T`\text{operational risk} = \htmlClass{c-beta}{\text{processes, people, systems}} + \htmlClass{c-prem}{\text{external events}}`,
    legend: [['c-beta', 'inside: can be influenced'], ['c-prem', 'outside: be prepared']],
    story: [
      ['oi-frm', '<path d="M60 8 A24 24 0 0 1 84 32" fill="none" stroke="var(--hero-accent)" stroke-width="8"/><path d="M84 32 A24 24 0 0 1 60 56 A24 24 0 0 1 36 32 A24 24 0 0 1 60 8" fill="none" stroke="currentColor" stroke-width="8"/>', 'Framework', 'Four steps in a circle'],
      ['oi-evt', '<g fill="currentColor"><rect x="14" y="10" width="20" height="18"/><rect x="40" y="10" width="20" height="18"/><rect x="66" y="10" width="20" height="18"/><rect x="92" y="10" width="16" height="18"/><rect x="14" y="36" width="20" height="18"/><rect x="66" y="36" width="20" height="18"/></g><rect x="40" y="36" width="20" height="18" fill="var(--hero-accent)"/>', 'Event categories', 'Seven drawers'],
      ['oi-los', '<path d="M12 8 V54 H110" stroke="currentColor" stroke-width="4" fill="none"/><path d="M14 10 C22 46 40 52 108 52" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><circle cx="102" cy="44" r="5" fill="currentColor"/>', 'Loss characteristics', 'Many small, a few gigantic'],
      ['oi-res', '<path d="M10 20 H38 L48 50 L66 50 L82 20 H110" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 58 H110" stroke="currentColor" stroke-width="3"/>', 'Resilience', 'Falling and getting up'],
    ],
    secs: [
      ['oi-theory', '0. Theory', 'What can go wrong in doing business', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Operational risk (Basel)</b><p>Risk of loss from inadequate or failed internal processes, people and systems or from external events; including legal, excluding strategic and reputational risk.</p></div>
<div><b>ORM</b><p>Operational risk management; also “non-financial risk management”.</p></div>
<div><b>ERM</b><p>Enterprise risk management: all risks together.</p></div>
<div><b>Compliance risk</b><p>Violation of laws and rules.</p></div>
<div><b>Near miss</b><p>Error without loss, by luck.</p></div>
<div><b>Boundary event</b><p>Operational cause, loss in credit or market risk.</p></div>
<div><b>Operational resilience</b><p>Ability to deliver critical services through a disruption.</p></div>
<div><b>Impact tolerance</b><p>Longest tolerable disruption.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In February 1995 Barings, the bank that had financed the Napoleonic wars, collapsed through 28-year-old Nick Leeson in Singapore: he traded and at the same time booked his own trades. Regulators realised that no credit or market model would have shown this. In 2004 Basel II demanded capital for operational risk for the first time. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a risk without a reward</h3>
<p>For credit risk one receives a spread, for market risk a premium. Nobody pays for operational risk: it is a by-product. That is why one minimises it as long as avoidance is cheaper than the damage, and never eliminates it entirely.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The four causes can be separated.</b> In reality several usually work together.</p>
<p><b>2. Events are reported.</b> What nobody reports does not exist in the statistics.</p>
<p><b>3. The past resembles the future.</b> Operational risk changes with technology: cyber risk hardly existed in 2000.</p>
</div>`],
      ['oi-frm', '1. Framework', 'Four steps in a circle', T`
<deal dealCyc>
<table class="t"><thead><tr><th>Step</th><th>Question</th><th>Tools</th></tr></thead><tbody>
<tr><td>Identify</td><td>What can happen?</td><td>workshops, scenarios, taxonomy</td></tr>
<tr><td>Assess</td><td>How probable, how bad?</td><td>self-assessment, loss data, models</td></tr>
<tr><td>Mitigate</td><td>What do we do?</td><td>controls, insurance, exit</td></tr>
<tr><td>Monitor</td><td>Does it work?</td><td>indicators, reports, audit</td></tr>
</tbody></table>
<p>Around it: governance, risk appetite and culture. Models from other industries: ISO 31000 defines risk as “effect of uncertainty on objectives”; COSO links risk with strategy and performance.</p>
<h3>Value of operational risk management</h3>
<p>Not only capital and compliance: fewer major losses, steadier earnings, less repair work, better decisions on projects. Building in quality is cheaper than repairing.</p>`],
      ['oi-evt', '2. Event categories', 'Seven drawers', T`
<viz vizTyp>
<viz vizMix>
<table class="t"><thead><tr><th>Neighbouring risk</th><th>Relation</th></tr></thead><tbody>
<tr><td>Legal</td><td>included</td></tr>
<tr><td>Compliance</td><td>part of type 4; often its own department today</td></tr>
<tr><td>Reputational</td><td>excluded; usually a consequence, but managed along with it</td></tr>
<tr><td>Strategic</td><td>excluded; poor execution of a good strategy is operational</td></tr>
</tbody></table>`],
      ['oi-los', '3. Loss characteristics', 'Many small, a few gigantic', T`
<table class="t"><thead><tr><th>Characteristic</th><th>Consequence for management</th></tr></thead><tbody>
<tr><td>Heterogeneous</td><td>clean taxonomy; no single model</td></tr>
<tr><td>Idiosyncratic, diffuse</td><td>everybody is a risk manager; cannot be centralised</td></tr>
<tr><td>Heavy-tailed</td><td>scenarios as well as data</td></tr>
<tr><td>Interconnected</td><td>treat common causes</td></tr>
<tr><td>Dynamic</td><td>keep looking for new risks</td></tr>
</tbody></table>
<viz vizTai>
<viz vizBou>`],
      ['oi-res', '4. Resilience', 'Falling and getting up', T`
<h3>Elements of a resilience framework</h3>
<ol><li>Identify important business services (from the customer’s point of view).</li><li>Set impact tolerances.</li><li>Map the people, processes, technology, premises, information and suppliers behind them.</li><li>Test with severe but plausible scenarios.</li><li>Learn, invest in vulnerabilities.</li><li>Have a communication plan.</li></ol>
<viz vizRes>
<p>Basel’s principles of 2021: governance, operational risk management, business continuity and testing, mapping of dependencies, third parties, incident management, information technology and cyber security.</p>
<p>Introduction: <a href="#/frm1vrm/operational">Operational risk (Part I)</a>. Continued: <a href="#/frm2or/integrated">Integrated risk management</a>.</p>`],
      ['oi-prac', 'In practice', 'The first hundred days of an operational risk manager', T`
<ol class="steps">
<li><b>Listen</b><span class="who">risk manager</span><p>Thirty interviews: what keeps you awake at night?</p></li>
<li><b>Read losses</b><span class="who">risk manager</span><p>1,900 events in five years; 11 make up 70% of the amount.</p></li>
<li><b>Check the taxonomy</b><span class="who">risk manager</span><p>23% wrongly classified as “other”.</p></li>
<li><b>Name owners</b><span class="who">executive board</span><p>One person per top risk.</p></li>
<li><b>Choose services</b><span class="who">business units</span><p>Nine important ones, payments first.</p></li>
<li><b>Test a failure</b><span class="who">IT</span><p>Restored after 31 hours, tolerance 24.</p></li>
<li><b>Propose measures</b><span class="who">risk manager</span><p>Second data centre 4 million; expected harm avoided 1.5 a year.</p></li>
<li><b>Report</b><span class="who">risk manager</span><p>One page for the board: ten risks, three decisions.</p></li>
</ol>`],
    ],
    deals: { dealCyc: { w: 740, h: 180, aria: 'Risk management cycle', nodes: { I: { x: 95, y: 80, label: 'Identify', sub: 'what can happen?', kind: 'me', w: 130 }, A: { x: 280, y: 80, label: 'Assess', sub: 'how bad?', kind: 'bank', w: 120 }, M: { x: 465, y: 80, label: 'Mitigate', sub: 'what do we do?', kind: 'bank', w: 130 }, O: { x: 650, y: 80, label: 'Monitor', sub: 'does it work?', kind: 'mkt', w: 130 } }, edges: [{ from: 'I', to: 'A', label: '', color: 'c1' }, { from: 'A', to: 'M', label: '', color: 'c1' }, { from: 'M', to: 'O', label: '', color: 'c1' }], caption: 'After monitoring comes identification again: what was learned goes into the next round.' } },
    viz: { vizTyp, vizMix, vizTai, vizBou, vizRes },
    qa: [
      ['Describe the operational risk management framework.', 'It consists of four activities in a continuous cycle: identification, assessment, mitigation and monitoring with reporting. Each has its tools, such as workshops and scenarios, self-assessments and loss data, controls and insurance, indicators and reports. The frame is formed by governance, risk appetite and risk culture. Results of monitoring flow into the next identification.', ['four activities', 'tools', 'governance, appetite, culture']],
      ['Name the seven Basel event types with one example each.', 'Internal fraud: rogue trading. External fraud: hacking. Employment practices and workplace safety: discrimination. Clients, products and business practices: mis-selling. Damage to physical assets: earthquake. Business disruption and system failures: IT outage. Execution, delivery and process management: wrong payment. Clients, products and business practices dominates by amount because of fines.', ['seven types', 'examples', 'fines']],
      ['Which characteristics distinguish operational risk from market and credit risk?', 'It is heterogeneous, diffuse in all processes, idiosyncratic, heavily skewed with a few extreme losses, connected with other risks and changes over time. There is no risk premium for it. Therefore it cannot be hedged on a market or managed centrally, and measuring high percentiles is particularly uncertain.', ['heterogeneous', 'diffuse', 'heavy tail', 'dynamic']],
      ['What are boundary events and how are they treated?', 'They are losses with an operational cause that appear in another type of risk. Credit losses already included in credit risk-weighted assets remain there so that capital is not calculated twice. Losses related to market risk with an operational cause, such as wrong entries, are treated as operational losses. For management both should be recorded with their cause.', ['cause and consequence differ', 'credit stays', 'market counts as operational']],
      ['What is operational resilience and how does it differ from risk management?', 'It is the ability to keep providing critical services through disruptions. While risk management tries to lower probability and impact, resilience assumes that a disruption will occur. It starts with services important to customers, sets impact tolerances, maps dependencies, tests with severe but plausible scenarios and remedies weaknesses.', ['assume failure', 'important services', 'tolerance, mapping, testing']],
    ],
    probs: [
      ['Frequency and severity (2 points)', 'External fraud: 420 events averaging 14,000. Client matters: 230 averaging 210,000. Total losses and ratio?', [
        ['Totals', T`$$5.88\ \text{million};\quad 48.3\ \text{million}$$`],
        ['Ratio', T`$$8.2\ \text{times with about half as many events}$$`]]],
      ['Heavy tail (3 points)', 'Lognormal losses, median 5,000, σ = 2. Average? 99.9% quantile (z = 3.09)?', [
        ['Average', T`$$5{,}000\,e^{2} = 36{,}945$$`],
        ['Quantile', T`$$5{,}000\,e^{6.18} = 2.41\ \text{million}$$`]]],
      ['Expected loss (2 points)', 'Processing error rate 1 in 2,000; 1.2 million transactions a year; 6% of errors cause a loss, on average 850. Annual loss?', [
        ['Errors', T`$$600;\ \text{36 with a loss}$$`],
        ['Loss', T`$$30{,}600$$`]]],
      ['Resilience (2 points)', 'Tolerance 24 hours. Detection 4, switching 10, backlog 14 hours. Which reduction suffices?', [
        ['Total', T`$$28\ \text{hours}: 4\ \text{too many}$$`],
        ['Example', 'Automatic switching in 6 instead of 10 hours.']]],
      ['Benefit of a measure (3 points)', 'Second data centre: 0.9 million a year. It lowers the annual probability of a major outage from 8 to 2%; loss 18 million. Worthwhile on average?', [
        ['Benefit', T`$$0.06\cdot 18 = 1.08\ \text{million}$$`],
        ['Conclusion', 'Yes, by 0.18 million, not counting reputation.']]],
    ],
    vignette: '<p><b>Case.</b> Retail bank Marven recorded 3,000 events last year. Card fraud: 2,100 events averaging 900. One fine of 40 million for mis-selling investment funds. A data centre failed for 30 hours, though the impact tolerance for payments is 12 hours. A loan of 5 million could not be recovered because a mortgage had not been registered; the loss is included in credit risk-weighted assets.</p>',
    mcq: [
      ['Case: card fraud caused losses of:', ['1.89 million', '40 million', '18.9 million', '0.9 million'], 0, '2,100 · 900: by far the most events, a small share of the amount.'],
      ['Case: the fine belongs to:', ['clients, products and business practices', 'internal fraud', 'execution and process management', 'strategic risk'], 0, 'Mis-selling is a violation of duties to customers.'],
      ['Case: the outage shows primarily:', ['insufficient operational resilience', 'market risk', 'external fraud', 'good preparation'], 0, 'The service was restored 18 hours after its impact tolerance.'],
      ['Case: for regulatory purposes the loan loss is:', ['left in credit risk', 'counted in both', 'moved to operational risk', 'ignored'], 0, 'Otherwise the same loss would be covered by capital twice.'],
      ['The Basel definition of operational risk includes:', ['legal risk', 'strategic risk', 'reputational risk', 'credit risk'], 0, 'The other two are explicitly excluded, even though many banks manage them jointly.'],
      ['Which statement about operational losses is right?', ['The average is far above the median', 'They are normally distributed', 'All are of similar size', 'The average equals the median'], 0, 'A few extreme losses pull the average up.'],
      ['Operational risk is called diffuse because:', ['it arises in every process and with every employee', 'it only occurs in IT', 'it is not important', 'it can be traded'], 0, 'It is therefore managed on the spot, not centrally.'],
      ['Which event is an external fraud?', ['Ransomware attack by criminals', 'Theft by a cashier', 'Power failure', 'Wrong consultation of a client'], 0, 'Intention of outsiders is decisive.'],
      ['ISO 31000 defines risk as:', ['effect of uncertainty on objectives', 'standard deviation of losses', 'probability of default', 'sum of all errors'], 0, 'This also links it with strategy: what does not affect objectives is no risk.'],
      ['The first step in an operational resilience framework is:', ['identifying important business services', 'calculating capital', 'taking out insurance', 'dismissing suppliers'], 0, 'Tolerances, mapping and testing are based on this.'],
      ['An “impact tolerance” is:', ['the maximum tolerable disruption of a service', 'the expected loss', 'a limit for market risk', 'the insured amount'], 0, 'It is set from the point of view of customers and the financial system.'],
      ['Why is there no risk premium for operational risk?', ['It is a by-product of business for which nobody pays', 'It is too small', 'Regulators prohibit it', 'It is fully insurable'], 0, 'Therefore reduction pays off as long as it costs less than the damage avoided.'],
    ],
    sum: {
      formulas: [['expected loss', 'frequency · average loss', ''], ['lognormal mean', T`$\text{median}\cdot e^{\sigma^2/2}$`, ''], ['outage', 'detection + decision + backlog', 'against tolerance'], ['benefit of a control', 'change in probability · loss − cost', '']],
      mistakes: [['Classify by consequence.', 'By event.'], ['Reputational risk included.', 'Excluded by Basel.'], ['Most frequent = most expensive.', 'Separate rankings.'], ['Resilience = prevention.', 'Assumes failure.']],
      terms: [['rogue trading', 'unauthorised concealed trading'], ['mis-selling', 'selling unsuitable products'], ['ORX', 'consortium for exchanging loss data'], ['COSO', 'committee behind an ERM framework'], ['remediation', 'putting right and compensating']],
      goals: [['Framework', '<a href="#oi-frm">Part 1</a>, T1, P5'], ['Seven event types', '<a href="#oi-evt">Part 2</a>, T2, P1'], ['Characteristics, boundary events', '<a href="#oi-los">Part 3</a>, T3, T4, P2, P3'], ['Resilience', '<a href="#oi-res">Part 4</a>, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/ccp">Central Clearing</a>. Next: <a href="#/frm2or/governance">Risk Governance</a>.',
    },
    defs: { sig: ['Standard deviation of the logarithm of losses', ''] },
    symbols: [[T`\sigma`, 'sig']],
    terms: [['taxonomy', 'Ordered system of categories.'], ['risk-weighted assets', 'Basis for regulatory capital.'], ['severe but plausible', 'Extreme, but could really happen.']],
  });
})();
