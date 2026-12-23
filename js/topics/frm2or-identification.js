/* FRM Part II · Operational Risk and Resilience · Risk Identification
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizExp(root) {
    const f = frame(root, 'Exposure meets vulnerability', 'Rate each area from 0 to 10.');
    const D = [['One supplier for cloud services', 8, 7], ['Key customer: 30% of revenue', 9, 3], ['Old payment system', 6, 9], ['New product line', 3, 6], ['Branch network', 4, 2]];
    const S = D.map(d => [slider(f.ctr, { label: `${d[0]}: exposure`, min: 0, max: 10, step: 1, value: d[1], format: n0 }, upd), slider(f.ctr, { label: `${d[0]}: vulnerability`, min: 0, max: 10, step: 1, value: d[2], format: n0 }, upd)]);
    function upd() {
      const X = S.map((s, i) => [D[i][0], s[0].value, s[1].value, s[0].value * s[1].value]).sort((a, b) => b[3] - a[3]);
      f.plot.innerHTML = bars(X.map(x => ({ label: x[0], off: 0, w: x[3], color: x[3] >= 45 ? C2 : x[3] >= 20 ? C4 : C1, text: `${x[1]} · ${x[2]} = ${x[3]}` })));
      f.out.innerHTML = `<span>First priority: <b>${X[0][0]}</b></span>`;
      explain(f.calc, [['Exposure alone is no reason for alarm, nor is vulnerability alone. Dangerous is a weak spot where a lot depends on it.', T`${X[0][1]}\cdot ${X[0][2]} = ${X[0][3]}`]]);
    }
    upd();
  }

  function vizCei(root) {
    caseLab(root, 'Cause, event or impact?', 'In a risk register “risk of ... due to ... caused by ...” must not be mixed up.', [
      ['Lack of staff in the back office', 0, 'Cause', 'Nothing has happened yet.'],
      ['Customer data are published on the internet', 1, 'Event', 'The moment at which risk materialises.'],
      ['Fine from the data protection authority', 2, 'Impact', 'Consequence of the event.'],
      ['Reputational damage', 2, 'Impact', 'Often listed as a risk, but as a rule a consequence.'],
      ['Outdated software', 0, 'Cause', 'A vulnerability or risk driver.'],
      ['Payment made twice', 1, 'Event', 'It can be counted and assessed.'],
      ['“Digitalisation”', 3, 'Theme, not a risk', 'Ask: what exactly could happen?'],
    ], ['Cause', 'Event (risk)', 'Impact', 'Only a theme']);
  }

  function vizDom(root) {
    const f = frame(root, 'Domino effect', 'A chain of risks: probability that the next stone falls if the previous one has fallen.');
    const D = [['Labour market: vacancies in IT', 0.4], ['Project is delayed', 0.5], ['System failure', 0.3], ['Business interruption', 0.6], ['Reputational damage', 0.5]], S = D.map((d, i) => slider(f.ctr, { label: i ? `${d[0]} (if previous)` : d[0], min: 0, max: 1, step: 0.05, value: d[1], format: p0 }, upd));
    const h = slider(f.ctr, { label: 'Halve one link: number', min: 0, max: 5, step: 1, value: 0, format: v => v ? String(v) : 'none' }, upd);
    function upd() {
      let q = 1; const v = S.map((s, i) => s.value * (h.value === i + 1 ? 0.5 : 1)), R = v.map((x, i) => { q *= x; return [D[i][0], q]; });
      f.plot.innerHTML = bars(R.map(x => ({ label: x[0], off: 0, w: 100 * x[1], color: C2, text: p1(x[1]) })));
      f.out.innerHTML = `<span>End of the chain: <b>${p2(q)}</b></span>`;
      explain(f.calc, [['Product of the links:', T`${v.map(x => F(x, 2)).join(T`\cdot `)} = ${F(q, 4)}`], ['For the last stone it does not matter which link is halved. But early links lower all later ones and often feed several chains: treat causes, not symptoms.', null]]);
    }
    upd();
  }

  function vizFrq(root) {
    const f = frame(root, 'How often? Learning from others', 'Frequency of a rare scenario from external data, adjusted for similarity.');
    const n = slider(f.ctr, { label: 'Comparable banks', min: 5, max: 300, step: 5, value: 100, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Years observed', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Cases', min: 0, max: 20, step: 1, value: 1, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Our situation compared with peers (factor)', min: 0.25, max: 4, step: 0.25, value: 1, format: n2 }, upd);
    function upd() {
      const p = k.value / (n.value * y.value), q = Math.min(1, p * a.value), up = Math.min(1, (k.value + 1.96 ** 2 / 2 + 1.96 * Math.sqrt(k.value + 1.96 ** 2 / 4)) / (n.value * y.value)), m = Math.max(up, q, 1e-6);
      f.plot.innerHTML = bars([{ label: 'Observed', off: 0, w: 100 * p / m, color: MUTED, text: p2(p) }, { label: 'Adjusted', off: 0, w: 100 * q / m, color: C1, text: p2(q) }, { label: 'Upper limit (97.5%)', off: 0, w: 100 * up / m, color: C2, text: p2(up) }]);
      f.out.innerHTML = `<span>Estimate: <b>${q > 0 ? `once in ${n0(1 / q)} years` : 'never seen'}</b></span>`;
      explain(f.calc, [['Bank-years as denominator:', T`\frac{${k.value}}{${n.value}\cdot ${y.value}} = ${P(p, 2)}`], ['With zero cases one must not conclude zero probability: the upper limit shows what is still compatible with the data.', null]]);
    }
    upd();
  }

  function vizBia(root) {
    caseLab(root, 'Biases in a scenario workshop', 'Which distortion is at work?', [
      ['After the pandemic it appears in every register; the year before in none.', 0, 'Recency (myopia)', 'Recent events are overestimated.'],
      ['Of 15 scenarios 13 concern earthquakes, terror and storms.', 1, 'Excessive focus on external causes', 'Yet the biggest losses in banks came from inside.'],
      ['The head of the division speaks first; afterwards everybody agrees.', 2, 'Group pressure', 'Remedy: silent voting, write first and speak afterwards.'],
      ['The moderator says “Let us assume 10 million” and all answers are close to it.', 3, 'Anchoring', 'Ask for ranges without mentioning a number.'],
      ['The IT manager says such a failure is out of the question here.', 4, 'Overconfidence', 'Ask: what would have to happen for it to occur after all?'],
    ], ['Recency', 'External causes only', 'Group pressure', 'Anchoring', 'Overconfidence']);
  }

  function vizTax(root) {
    const f = frame(root, 'Three levels of the Basel taxonomy', 'Choose a type.');
    const D = { 'Internal fraud': [['Unauthorised activity', 'concealed trades, wrong valuation on purpose'], ['Theft and fraud', 'embezzlement, bribery, insider trading for the account of others']], 'External fraud': [['Theft and fraud', 'robbery, forged documents'], ['System security', 'hacking, theft of data']], 'Employment': [['Employee relations', 'pay, dismissal'], ['Safe environment', 'accidents, health rules'], ['Diversity and discrimination', 'all kinds of discrimination']], 'Clients, products': [['Suitability, disclosure, fiduciary duty', 'mis-selling, breach of privacy'], ['Improper business or market practices', 'manipulation, money laundering'], ['Product flaws', 'design errors, model errors'], ['Selection, sponsorship, exposure', 'client limits exceeded'], ['Advisory activities', 'disputes about advice']], 'Physical assets': [['Disasters and other events', 'earthquake, vandalism, terrorism']], 'Disruption': [['Systems', 'hardware, software, telecommunications, power']], 'Execution': [['Transaction capture, execution', 'input errors, missed deadlines'], ['Monitoring and reporting', 'wrong reports'], ['Customer intake and documentation', 'missing consent'], ['Customer account management', 'unauthorised access given, wrong entries'], ['Trade counterparties', 'disputes'], ['Vendors and suppliers', 'outsourcing disputes']] };
    let k = 'Clients, products'; Object.keys(D).forEach(n => button(f, n, () => { k = n; upd(); }));
    function upd() {
      f.plot.innerHTML = table(['Level 2', 'Level 3 (examples)'], D[k]);
      f.out.innerHTML = `<span>${k}: <b>${D[k].length}</b> categories at level 2</span><span>All types: ${Object.values(D).reduce((a, x) => a + x.length, 0)}</span>`;
      explain(f.calc, [['Good categories are complete, do not overlap and are of similar size. Cyber, third parties and conduct are missing as separate types: many banks therefore use their own taxonomy and map it to Basel for reporting.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/identification', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 3',
    title: 'Risk Identification',
    lead: 'The most dangerous risks are those nobody has on their list. How does one draw up a list of things that have never happened? By looking from above and from below, by forcing oneself to name the unpleasant, and by choosing words so precisely that everybody means the same thing.',
    tex: T`\text{risk of}\ \text{impact}\ \text{due to}\ \htmlClass{c-beta}{\text{event}}\ \text{caused by}\ \htmlClass{c-prem}{\text{cause}}`,
    legend: [['c-beta', 'can be counted'], ['c-prem', 'can be treated']],
    story: [
      ['id-top', '<path d="M60 10 V44 M44 30 L60 48 L76 30" stroke="var(--hero-accent)" stroke-width="8" fill="none"/><path d="M14 56 H106 M30 8 H90" stroke="currentColor" stroke-width="5"/>', 'Top-down', 'What endangers our goals?'],
      ['id-bot', '<path d="M60 54 V20 M44 34 L60 16 L76 34" stroke="var(--hero-accent)" stroke-width="8" fill="none"/><path d="M14 58 H106" stroke="currentColor" stroke-width="5"/>', 'Bottom-up', 'What goes wrong in daily work?'],
      ['id-sce', '<path d="M12 50 C30 44 40 52 56 40 M56 40 L104 10 M56 40 L108 34 M56 40 L104 56" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="56" cy="40" r="7" fill="var(--hero-accent)"/>', 'Scenario analysis', 'What if ...?'],
      ['id-tax', '<rect x="46" y="6" width="28" height="12" fill="var(--hero-accent)"/><path d="M60 18 V26 M26 34 V26 H94 V34" stroke="currentColor" stroke-width="4" fill="none"/><g fill="currentColor"><rect x="12" y="34" width="28" height="10"/><rect x="80" y="34" width="28" height="10"/><rect x="12" y="48" width="12" height="8"/><rect x="28" y="48" width="12" height="8"/><rect x="80" y="48" width="12" height="8"/><rect x="96" y="48" width="12" height="8"/></g>', 'Taxonomies', 'Everything in its drawer'],
    ],
    secs: [
      ['id-theory', '0. Theory', 'Listing the unknown', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Top-down</b><p>Managers ask about threats to objectives.</p></div>
<div><b>Bottom-up</b><p>Teams examine their processes.</p></div>
<div><b>Exposure</b><p>What much depends on: customers, systems, suppliers.</p></div>
<div><b>Vulnerability</b><p>Weakest link.</p></div>
<div><b>Risk wheel</b><p>Circle of topics as inspiration for connections.</p></div>
<div><b>Horizon scanning</b><p>Search for emerging risks, e.g. by PESTLE.</p></div>
<div><b>Risk register</b><p>List of all risks with owners.</p></div>
<div><b>Scenario</b><p>Short story of a severe but plausible event.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Herman Kahn wrote scenarios of nuclear war for the US Air Force in the 1950s and borrowed the word from film. Shell applied the method to oil in the early 1970s and was better prepared than its competitors for the oil shock of 1973. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two directions, one picture</h3>
<p>From above one sees what threatens the strategy but not that the back-up tape is never tested. From below one sees the tape, but not that the business model is becoming obsolete. Only both together are complete.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Participants say what they know.</b> Not in front of the boss: hence anonymous methods.</p>
<p><b>2. The past contains hints.</b> True surprises are not among them: general resilience helps against those.</p>
<p><b>3. The words mean the same for all.</b> This is what a taxonomy is for.</p>
</div>`],
      ['id-top', '1. Top-down', 'What endangers our goals?', T`
<p>Two to four times a year with the executive committee; more frequently in young, fast-growing or technological businesses. Result: a short ranked list.</p>
<viz vizExp>
<viz vizDom>
<h3>Emerging risks: PESTLE</h3>
<p>Political, economic, social, technological, legal, environmental. Sources: Global Risks Report of the World Economic Forum, surveys by trade journals and ORX. But a general list does not replace the question of what it means for one’s own firm.</p>`],
      ['id-bot', '2. Bottom-up', 'What goes wrong in daily work?', T`
<table class="t"><thead><tr><th>Tool</th><th>How it works</th></tr></thead><tbody>
<tr><td>Process mapping</td><td>draw the steps; at each: what can go wrong, what control exists?</td></tr>
<tr><td>Event and loss data</td><td>own, near misses, losses of others</td></tr>
<tr><td>Interviews</td><td>experienced employees, new ones, those leaving</td></tr>
<tr><td>Risk and control self-assessment</td><td>see <a href="#/frm2or/measurement">next chapter</a></td></tr>
<tr><td>Audit reports, complaints, IT tickets</td><td>already existing sources</td></tr>
</tbody></table>
<viz vizCei>
<deal dealTwo>`],
      ['id-sce', '3. Scenario analysis', 'What if ...?', T`
<h3>Steps</h3>
<ol><li><b>Prepare:</b> scope, documents (loss data, assessments, audit), participants: senior, from several areas, possibly external.</li><li><b>Generate:</b> 20 to 30 ideas for a medium-sized firm; silent voting.</li><li><b>Select:</b> merge the same effects, drop the insignificant: about 15; large banks up to 50.</li><li><b>Assess:</b> frequency and severity, with evidence.</li><li><b>Validate:</b> independent check, comparison with industry lists <em>afterwards</em>.</li><li><b>Use:</b> controls, continuity plans, capital.</li></ol>
<viz vizBia>
<viz vizFrq>
<p>Regulators demand repeatability: another team should arrive at similar results.</p>`],
      ['id-tax', '4. Taxonomies', 'Everything in its drawer', T`
<viz vizTax>
<h3>Four connected taxonomies</h3>
<table class="t"><thead><tr><th>Of</th><th>Example</th></tr></thead><tbody>
<tr><td>Causes</td><td>people, processes, systems, external</td></tr>
<tr><td>Events</td><td>Basel levels 1 to 3 or own</td></tr>
<tr><td>Impacts</td><td>financial, customers, regulation, reputation, continuity</td></tr>
<tr><td>Controls</td><td>preventive, detective, corrective, directive</td></tr>
</tbody></table>
<p>Other industries: hazards (HAZOP in chemistry), critical control points (HACCP in food), SWOT in strategy.</p>`],
      ['id-prac', 'In practice', 'A workshop with silent voting', T`
<ol class="steps">
<li><b>Invite</b><span class="who">moderator from risk management</span><p>Nine people, five departments, two hours.</p></li>
<li><b>Warm up</b><span class="who">moderator</span><p>Which incident did you narrowly escape last year?</p></li>
<li><b>Write silently</b><span class="who">participants</span><p>Three concerns each, ten minutes.</p></li>
<li><b>Collect</b><span class="who">moderator</span><p>27 cards; 16 different ones.</p></li>
<li><b>Discuss</b><span class="who">everyone</span><p>One by one; the head speaks last.</p></li>
<li><b>Formulate</b><span class="who">moderator</span><p>Cause, event, impact for each.</p></li>
<li><b>Rank</b><span class="who">participants</span><p>Five points each, secretly.</p></li>
<li><b>Hand over</b><span class="who">moderator</span><p>Six scenarios for assessment, each with an owner.</p></li>
</ol>`],
    ],
    deals: { dealTwo: { w: 740, h: 270, aria: 'Top-down and bottom-up risk identification', nodes: { B: { x: 110, y: 65, label: 'Executive board', sub: 'threats to the strategy', kind: 'mkt', w: 170 }, T: { x: 110, y: 210, label: 'Teams', sub: 'errors in processes', kind: 'bank', w: 170 }, R: { x: 400, y: 135, label: 'Risk register', sub: 'one language', kind: 'me', w: 150 }, S: { x: 645, y: 135, label: 'Scenarios', sub: 'the 15 worst', kind: 'bank', w: 140 } }, edges: [{ from: 'B', to: 'R', label: '10 risks', color: 'c1' }, { from: 'T', to: 'R', label: '240 risks', color: 'c4' }, { from: 'R', to: 'S', label: '', color: 'c2' }], caption: 'A gap is informative: a risk seen only above or only below should be discussed.' } },
    viz: { vizExp, vizDom, vizCei, vizBia, vizFrq, vizTax },
    qa: [
      ['Compare top-down and bottom-up risk identification.', 'Top-down starts with strategic objectives; managers identify a few major threats several times a year. Bottom-up examines processes in business units, usually with self-assessments, and yields many detailed risks. The first misses details, the second the big picture and external changes. They are consolidated in a risk register, and gaps between them are themselves informative.', ['objectives', 'processes', 'complementary']],
      ['Describe best practices for scenario analysis.', 'Preparation with loss data, assessments and audit results; participants with experience from several areas, a neutral moderator; generation of many ideas without influence, for example silent voting; selection of severe but plausible scenarios; structured estimate of frequency and severity with evidence; independent challenge; documentation so that results can be repeated. Industry lists only for comparison afterwards.', ['preparation', 'silent voting', 'evidence, repeatability']],
      ['Which biases occur in scenario workshops and how can they be reduced?', 'Recency bias overestimates recent events; focus on external causes diverts attention from internal failures; group pressure and dominant participants distort opinion; anchoring ties estimates to the first number; overconfidence denies weaknesses. Remedies are silent voting, external experts, data, asking for ranges, and independent review.', ['recency', 'external focus', 'anchoring', 'silent voting']],
      ['Why should cause, event and impact be distinguished?', 'Only events can be counted and assigned a probability. Causes are where one can take action, impacts determine severity. If “reputational damage” or “digitalisation” is entered as a risk, it cannot be assessed or controlled. One event often has several causes and several impacts, which a clear structure makes visible.', ['count events', 'treat causes', 'measure impacts']],
      ['Describe the three levels of the Basel taxonomy and its limits.', 'Level 1 consists of seven event types, level 2 of about twenty categories, level 3 of examples. It allows comparable reporting and data exchange. Its limits: it was created around 2000, so cyber risk, third parties, conduct and models are scattered; some categories are very large. Many banks thus use their own taxonomy and map it to Basel.', ['7 / 20 / examples', 'comparable', 'outdated, mapping']],
    ],
    probs: [
      ['Frequency from peers (3 points)', 'One of 100 comparable banks was affected in five years. Annual probability? Our bank is judged to be twice as exposed. Probability within ten years?', [
        ['Peers', T`$$1/500 = 0.2\%$$`],
        ['Own', T`$$0.4\%$$`],
        ['Ten years', T`$$1 - 0.996^{10} = 3.9\%$$`]]],
      ['Chain (2 points)', 'Vacancies 40%; delay if vacancies 50%; system failure if delay 30%; interruption 60%; reputational damage 50%. Probability of the complete chain? If vacancies are halved?', [
        ['Chain', T`$$0.4\cdot 0.5\cdot 0.3\cdot 0.6\cdot 0.5 = 1.8\%$$`],
        ['Halved', T`$$0.9\%$$`]]],
      ['Priorities (2 points)', 'Exposure and vulnerability: supplier 8 and 7; key customer 9 and 3; old system 6 and 9. Order?', [
        ['Products', T`$$56;\ 27;\ 54$$`],
        ['Order', 'Supplier, old system, key customer.']]],
      ['Formulate (3 points)', 'Rewrite as cause, event, impact: “New data protection law is a risk for us.”', [
        ['Cause', 'Implementation starts too late; old systems cannot delete data.'],
        ['Event', 'Customer data are stored longer than permitted.'],
        ['Impact', 'Fine of up to 4% of revenue, complaints, repairs.']]],
      ['Nothing observed (2 points)', 'No case at 60 banks in five years. Upper limit for the annual probability by the rule of three (95%)?', [
        ['Rule', T`$$3/n = 3/300 = 1\%$$`],
        ['Meaning', 'Zero cases are compatible with up to once in a hundred years.']]],
    ],
    vignette: '<p><b>Case.</b> Insurer Aldona holds its first scenario workshop. The CEO opens with: “Our biggest risk is a cyberattack, about 20 million, I think.” Of twelve scenarios collected ten concern external events. The register contains entries such as “reputation”, “Brexit” and “payment released twice”. According to the industry database six of 150 insurers had a serious data leak in eight years.</p>',
    mcq: [
      ['Case: the CEO’s opening mainly causes:', ['anchoring and group pressure', 'recency bias', 'better data', 'diversification'], 0, 'Topic and amount have been set before anybody else has spoken.'],
      ['Case: which entry is properly formulated as an event?', ['“Payment released twice”', '“Reputation”', '“Brexit”', 'None'], 0, 'Reputation is an impact, Brexit a theme.'],
      ['Case: annual probability of a data leak from the database:', ['0.5%', '4%', '0.04%', '75%'], 0, '6/(150 · 8).'],
      ['Case: the predominance of external scenarios is:', ['a typical bias, as large losses have mostly come from inside', 'desirable', 'prescribed by regulators', 'unavoidable'], 0, 'Rogue trading, mis-selling and IT faults were internal.'],
      ['Which method prevents one participant from dominating?', ['Silent voting in writing', 'Discussion led by the most senior person', 'Shorter sessions', 'Sending round the industry list first'], 0, 'Everyone contributes before opinions are known.'],
      ['Top-down identification typically takes place:', ['two to four times a year with top management', 'daily in the back office', 'only after losses', 'every ten years'], 0, 'More frequently in fast-changing businesses.'],
      ['A combination of high exposure and high vulnerability means:', ['highest priority', 'no need for action', 'only insurance is possible', 'a low score'], 0, 'Much depends on a weak link.'],
      ['PESTLE helps in:', ['searching for emerging risks in the environment', 'calculating capital', 'classifying losses', 'measuring controls'], 0, 'It lists six areas of change.'],
      ['Comparison with an industry list of scenarios should take place:', ['after one’s own scenarios have been generated', 'before', 'never', 'instead of a workshop'], 0, 'Otherwise the list would restrict imagination.'],
      ['The most frequent bias after a major public event is:', ['overestimating the same event for the future', 'underestimating it', 'forgetting it immediately', 'anchoring on zero'], 0, 'A few years later it is often forgotten again.'],
      ['Why do many banks have their own taxonomy besides the Basel one?', ['New risks such as cyber or third parties are scattered in Basel’s types', 'Basel’s is secret', 'It is prohibited internally', 'It has no levels'], 0, 'For external reporting it is mapped.'],
      ['The most effective place to interrupt a chain of risks is usually:', ['an early cause that feeds several chains', 'the last impact', 'any impact', 'reputation'], 0, 'Treating causes prevents several consequences at once.'],
    ],
    sum: {
      formulas: [['frequency', 'cases / (firms · years)', ''], ['chain', 'product of conditional probabilities', ''], ['priority', 'exposure · vulnerability', ''], ['rule of three', '3 / n', 'zero cases, 95%']],
      mistakes: [['Reputation as a risk.', 'Impact.'], ['Industry list first.', 'Afterwards.'], ['Never happened = impossible.', 'Upper limit.'], ['Only top-down.', 'Both directions.']],
      terms: [['PESTLE', 'political, economic, social, technological, legal, environmental'], ['HAZOP', 'hazard and operability study'], ['risk driver', 'factor that makes an event more probable'], ['mapping', 'assigning to another taxonomy'], ['silent voting', 'writing before speaking']],
      goals: [['Top-down and bottom-up tools', '<a href="#id-top">Parts 1</a> and <a href="#id-bot">2</a>, T1, P2, P3'], ['Scenario analysis', '<a href="#id-sce">Part 3</a>, T2, T3, P1, P5'], ['Taxonomies', '<a href="#id-tax">Part 4</a>, T4, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/governance">Risk Governance</a>. Next: <a href="#/frm2or/measurement">Risk Measurement and Assessment</a>.',
    },
    defs: {},
    symbols: [],
    terms: [['near misses', 'Errors that caused no loss by luck.'], ['risk register', 'List of all identified risks.'], ['capital', 'Own funds that absorb losses.']],
  });
})();
