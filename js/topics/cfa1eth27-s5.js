/* CFA 2027 · Ethics · Standard V: Investment Analysis, Recommendations, and Actions
   Follows the published 2027 learning outcomes. All cases and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, caseLab, table, bars, F, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace, rng, normal } = KT.tools;

  function vizFee(root) {
    const f = frame(root, 'What does a percentage point and a half cost?', 'Two investors put the same amount into the same portfolio. One pays the fee shown on the slider each year, the other nothing.');
    const c = slider(f.ctr, { label: 'Yearly fee', min: 0, max: 0.03, step: 0.001, value: 0.015, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Return before fees', min: 0.02, max: 0.1, step: 0.005, value: 0.07, format: p1 }, upd);
    function upd() {
      const a = t => 100 * (1 + r.value) ** t, b = t => 100 * (1 + r.value - c.value) ** t, G = linspace(0, n.value, 60), A = a(n.value), B = b(n.value), gain = A - 100;
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, n.value], label: 'Years', format: KT.tools.an }, y: { domain: [80, A * 1.05], label: 'Value of 100 thousand', format: n0 }, legend: [{ label: 'without a fee', color: C3 }, { label: 'with the fee', color: C1 }], series: [KT.tools.band(G, b, a, C2, 0.18), { type: 'line', data: G.map(t => [t, a(t)]), color: C3, width: 3 }, { type: 'line', data: G.map(t => [t, b(t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Without a fee: <b>${n1(A)}</b></span><span>With it: <b>${n1(B)}</b></span><span>The fee took: <b>${n1(A - B)}</b>, that is <b>${p0((A - B) / gain)}</b> of the gain</span>`;
      explain(f.calc, [
        ['Without a fee:', T`100\cdot ${F(1 + r.value, 3)}^{${n.value}} = ${F(A, 1)}`],
        ['With the fee (simplified: return minus fee):', T`100\cdot ${F(1 + r.value - c.value, 3)}^{${n.value}} = ${F(B, 1)}`],
        ['Part of the gain taken away:', T`\frac{${F(A - B, 1)}}{${F(gain, 1)}} = ${P((A - B) / gain, 0)}`],
        ['A small percentage of the assets is a large percentage of the gain. This is why the cost of services has been expressly part of V(B) since 2024.', null],
      ]);
    }
    upd();
  }

  function vizBack(root) {
    const f = frame(root, 'Which years did you test it on?', 'The strategy was good for a while, then stopped working. The yearly excess returns are on the chart. The analyst chooses the period of the backtest.');
    const a = slider(f.ctr, { label: 'Start of the test, year', min: 1, max: 20, step: 1, value: 1, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Length, years', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    const R = rng(21), D = Array.from({ length: 20 }, (_, i) => (i < 9 ? 0.045 : -0.02) + 0.035 * normal(R));
    function upd() {
      const s = a.value - 1, e = Math.min(20, s + l.value), X = D.slice(s, e), m = X.reduce((x, y) => x + y, 0) / X.length, M = D.reduce((x, y) => x + y, 0) / 20, b = Math.max(...D.map(Math.abs)) * 1.1;
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0.3, 20.7], label: 'Year', format: n0, ticks: [1, 5, 10, 15, 20] }, y: { domain: [-b, b], label: 'Excess return', format: KT.tools.ap }, series: [{ type: 'hline', value: 0, color: MUTED }, ...D.map((x, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, x], color: i >= s && i < e ? (x > 0 ? C3 : C2) : MUTED, width: 16 }))] });
      f.out.innerHTML = `<span>Average in the chosen period: <b>${p1(m)}</b> a year</span><span>In all twenty years: <b>${p1(M)}</b></span><span>Part of the data shown: <b>${p0(X.length / 20)}</b></span>`;
      explain(f.calc, [
        ['Years examined:', T`${s + 1}\ \text{to}\ ${e}`],
        ['Difference between the chosen period and the full one:', T`${P(m, 1)} - ${PP(M, 1)} = ${P(m - M, 1)}`],
        ['A test only on good years is not a reasonable basis: V(A). If the client is not told which years were left out, that is a separate mistake: V(B).', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'When does a strategy become too large?', 'A small-company strategy brings 4% above the market with a small amount. The larger the fund, the more it moves prices against itself.');
    const V = slider(f.ctr, { label: 'Size of the fund, million', min: 10, max: 2000, step: 10, value: 300, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Market impact at 100 million', min: 0.002, max: 0.02, step: 0.001, value: 0.008, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Fee', min: 0, max: 0.02, step: 0.001, value: 0.01, format: p1 }, upd);
    function upd() {
      const y = x => 0.04 - k.value * Math.sqrt(x / 100), G = linspace(10, 2000, 100), v = y(V.value), lim = 100 * ((0.04 - h.value) / k.value) ** 2;
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0, 2000], label: 'Size of the fund, million', format: n0 }, y: { domain: [Math.min(-0.02, y(2000)), 0.045], label: 'Excess return', format: KT.tools.ap }, legend: [{ label: 'before the fee', color: C1 }, { label: 'fee', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: h.value, color: C4 }, { type: 'line', data: G.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'points', data: [[V.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Before the fee: <b>${p1(v)}</b></span><span>Left for the client: <b>${p1(v - h.value)}</b></span><span>The client gets nothing above <b>${n0(lim)} million</b></span><span>Fee income: <b>${n1(V.value * h.value)} million</b></span>`;
      explain(f.calc, [
        ['Market impact grows with the square root of the size:', T`${P(k.value, 1)}\cdot\sqrt{\frac{${V.value}}{100}} = ${P(k.value * Math.sqrt(V.value / 100), 2)}`],
        ['Left for the client:', T`4\% - ${P(k.value * Math.sqrt(V.value / 100), 2)} - ${P(h.value, 1)} = ${P(v - h.value, 2)}`],
        ['The manager’s income grows with size even if the client’s result has long been gone. This is why capacity is a limit to be disclosed: V(B), and also a conflict: VI(A).', null],
      ]);
    }
    upd();
  }

  const FO = ['Fact', 'Opinion', 'Opinion disguised as a fact'];
  const vizFact = root => caseLab(root, 'Fact, opinion, or one disguised as the other?', 'A report is good if the reader can tell which sentence can be checked and which is the judgement of the author.', [
    ['“Revenue was 412 million last year, according to the audited report.”', 0, '', 'Can be checked, and the source is named.'],
    ['“Profit will grow by 12% next year.”', 2, 'V(B).', 'Better: “We expect growth of 12% if orders go on growing at the present pace.”'],
    ['“In our view the market underestimates service revenue.”', 1, '', 'Clearly marked as a judgement.'],
    ['“The mine holds 4 million tonnes of ore.”', 2, 'V(B).', 'Better: “The company estimates 4 million tonnes; our expert puts it between 3 and 5.”'],
    ['“The company has paid a dividend every year since 2009.”', 0, '', 'Can be checked.'],
    ['“The share is worth 52.”', 2, 'V(B).', 'The target price depends on assumptions: “with a required return of 9% our estimate is 52”.'],
    ['“We believe the new management will reduce debt faster than announced.”', 1, '', 'The words “we believe” do their job.'],
    ['“Our model proves that the price will rise.”', 2, 'V(B), I(C).', 'A model proves nothing about the future; it derives a consequence from assumptions.'],
  ], FO);

  const O = ['Violation', 'No violation'];
  const vizCases = root => caseLab(root, 'Standard V: twelve new cases', 'Decide, then read the reason.', [
    ['An analyst recommends a fresh IPO on the basis of the bank’s brochure, without own examination, because “we had to hurry”.', 0, 'V(A).', 'Haste is not a reasonable basis.'],
    ['Carefully examined biotechnology company; the trial fails, the share falls by 80%.', 1, 'V(A).', 'The process was good, the result was bad.'],
    ['An adviser makes a decision from a chatbot’s summary, without checking it.', 0, 'V(A).', 'The tool may help, the responsibility remains. (Our own evaluation.)'],
    ['A firm chooses an outside manager. It checks returns, but not the staff, the compliance system and the actual strategy.', 0, 'V(A).', 'For subadvisers more than returns has to be examined.'],
    ['A user of a quantitative model does not know every line of the code, but understands its main assumptions, limits, and when it fails.', 1, 'V(A).', 'This is required of the user; of the developer, more.'],
    ['The fees of the fund have become lower. The firm does not say so, “since it is good for them anyway”.', 0, 'V(B).', 'Changes in costs have to be communicated, whatever their direction.'],
    ['The portfolio manager leaves. The news is in a footnote of the quarterly letter.', 0, 'V(B).', 'A material change needs separate and quick information.'],
    ['A robo-adviser does not say that it prefers the firm’s own funds.', 0, 'V(B), VI(A).', 'Both the process and the conflict remained hidden.'],
    ['A two-line recommendation is sent, with a note that the detailed analysis is available on request.', 1, 'V(B).', 'Short form is allowed if background is available.'],
    ['All risks are listed on 80 pages, but the most important one is not emphasised anywhere.', 0, 'V(B).', 'The important factors have to be identified.'],
    ['At the new firm an analyst repeats an old recommendation from memory, without documents.', 0, 'V(C).', 'The supporting data have to be collected again.'],
    ['There is no legal rule on retention. The firm keeps its records for seven years.', 1, 'V(C).', 'This is the recommended minimum.'],
  ], O);

  KT.chapter({
    id: 'cfa1eth27/s5',
    kicker: 'CFA 2027 · All levels · Ethics · Standard V',
    title: 'Standard V: Investment Analysis, Recommendations, and Actions',
    lead: 'The client pays for work, not for luck. The fifth Standard is about the craft itself: did we look into it before speaking, did we say honestly how much we know and what it costs, and could we show all this years later. It is the Standard that touches an analyst’s ordinary day the most.',
    story: [
      ['s5-basis', '<path d="M20 56 V40 H100 V56 M32 40 V26 H88 V40 M46 26 V14 H74 V26" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 14 V4 L74 9 L60 12" fill="var(--hero-accent)" stroke="var(--hero-accent)" stroke-width="3"/>', 'V(A) Reasonable basis', 'What is the opinion built on?'],
      ['s5-tell', '<path d="M12 10 H76 V40 H40 L28 52 V40 H12 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 20 H64 M24 30 H50" stroke="currentColor" stroke-width="3"/><circle cx="96" cy="40" r="12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M96 33 V47 M91 40 H101" stroke="var(--hero-accent)" stroke-width="3"/>', 'V(B) What do we tell?', 'Costs, process, risks'],
      ['s5-fact', '<rect x="14" y="14" width="40" height="36" fill="none" stroke="currentColor" stroke-width="3"/><path d="M22 32 L31 41 L46 22" fill="none" stroke="currentColor" stroke-width="4"/><path d="M66 32 C66 10 106 10 106 32 C106 54 66 54 66 32 Z" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="6 5"/>', 'Fact and opinion', 'Can it be checked?'],
      ['s5-keep', '<path d="M18 18 H48 L56 26 H102 V54 H18 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M46 40 L56 48 L76 32" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'V(C) Records', 'Seven years later'],
    ],
    secs: [
      ['s5-theory', 'Theory', 'Theory: the client pays for work, not for luck', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Diligence</b><p>Careful work, suited to the task.</p></div>
<div><b>Reasonable and adequate basis</b><p>Verified work of sufficient depth behind the decision.</p></div>
<div><b>Secondary research</b><p>Made by somebody else within the firm.</p></div>
<div><b>Third-party research</b><p>Made by another firm.</p></div>
<div><b>Capacity</b><p>How much money a strategy can bear without spoiling its own return.</p></div>
<div><b>Backtest</b><p>Examining a strategy on past data.</p></div>
<div><b>Fact</b><p>Can be checked.</p></div>
<div><b>Opinion</b><p>Judgement, estimate, forecast.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1960s Benjamin Graham proposed that analysts should be licensed like doctors. Many protested: how could one judge someone whose profession is guessing? Graham’s answer became the basis of this Standard: a doctor does not promise recovery either, but it can be judged whether the examination was done properly. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: what should have been looked at?</h3>
<p>The measure is not whether the recommendation came true, but what information was <b>available</b> at the time of the decision, and what an average careful professional would have examined.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. “Reasonable” is measured to the careful average of the profession,</b> not to the best.</p>
<p><b>2. The knowledge of an institutional client does not reduce the duty to inform,</b> only shapes its form.</p>
<p><b>3. Too much information may also hide things.</b> Eighty pages of risks without emphasis do not inform.</p>
<p><b>4. Our own memory is not a record.</b> After years we remember what justifies us.</p>
</div>`],
      ['s5-basis', 'V(A) Reasonable basis', 'V(A) Diligence and reasonable basis', T`
<p><b>How much is enough?</b> It depends on the role, the product and the available data. A complicated product needs more. The questions:</p>
<table class="t"><tr><th>About what?</th><th>Question</th></tr>
<tr><td>Company, product</td><td>financial situation, market, fee, liquidity, worst case</td></tr>
<tr><td>Outside research</td><td>are the assumptions sensible, is the analysis rigorous, recent, independent?</td></tr>
<tr><td>Outside manager</td><td>code of ethics, compliance system, credibility of returns, actual strategy, staff</td></tr>
<tr><td>Model, developer</td><td>detailed knowledge, tests in negative scenarios too</td></tr>
<tr><td>Model, user</td><td>main assumptions, limits, when does it fail?</td></tr></table>
<viz back>
<p><b>Group report:</b> the name of a member with a minority opinion may remain if the process was well-founded and independent. If they think it was <b>not</b> well-founded, their name has to be removed.</p>`],
      ['s5-tell', 'V(B) What do we tell?', 'V(B) Communication with clients', T`
<ol class="steps">
<li><b>Nature and costs of the service</b><p>Since 2024. Management, performance, custody, brokerage, exit fees; fees of related and outside parties. A reasonable estimate is enough; the firm’s internal costs need not be given.</p></li>
<li><b>The process, and every material change in it</b><p>Promptly.</p></li>
<li><b>Significant limits and risks</b><p>Liquidity, capacity, leverage, model.</p></li>
<li><b>Factors important for the decision</b></li>
<li><b>Fact and opinion separately</b></li>
</ol>
<viz fee>
<viz cap>`],
      ['s5-fact', 'Fact and opinion', 'Fact and opinion', T`
<viz fact>
<div class="box key"><p>A good test: could the sentence be refuted today with a document? If yes, it is a fact (perhaps a false one). If only the future decides, then it is an opinion, and this has to be visible from the sentence.</p></div>`],
      ['s5-keep', 'V(C) Records', 'V(C) Record retention', T`
<p><b>Why does it exist?</b> It proves that the decision was well-founded, and protects the analyst as well.</p>
<table class="t"><tr><th>Question</th><th>Answer</th></tr>
<tr><td><b>What?</b></td><td>source data, model, notes, summary of telephone calls and e-mails, IPS, discussion of risks</td></tr>
<tr><td><b>For how long?</b></td><td>law → rule of the firm → if there is none, at least seven years are recommended</td></tr>
<tr><td><b>Whose is it?</b></td><td>the employer’s; when leaving, it can only be taken along with permission</td></tr></table>
<deal chain>
<viz cases>`],
      ['s5-prac', 'In practice', 'How is it done in practice? A recommendation is born', T`
<ol class="steps">
<li><b>Idea</b><span class="who">young analyst</span><p>“This lift manufacturer is cheap.”</p></li>
<li><b>Two weeks</b><p>Reports of five years, three competitors, a conversation with two building managers, a call with the company.</p></li>
<li><b>Contradictory data</b><p>In one country warranty costs have doubled. They do not leave it out, but look into it.</p></li>
<li><b>Challenge</b><span class="who">colleague</span><p>Has to argue against it for an hour. Finds that half of the growth comes from an acquisition.</p></li>
<li><b>Report</b><p>First page: what we expect, what we know, what would refute it. Second page: three scenarios.</p></li>
<li><b>File</b><p>Data with dates, version of the model, notes of the call.</p></li>
<li><b>Three years later</b><p>The share is 20% lower. A client complains. The file takes ten minutes to show, and the client says: “I see. You did tell me about this.”</p></li>
</ol>`],
    ],
    deals: {
      chain: { w: 740, h: 160, aria: 'From data to the client', nodes: { D: { x: 95, y: 60, label: 'Data', sub: 'source, date', kind: 'mkt', w: 130 }, A: { x: 280, y: 60, label: 'Analysis', sub: 'model, version', kind: 'bank', w: 130 }, R: { x: 465, y: 60, label: 'Report', sub: 'fact, opinion', kind: 'me', w: 130 }, C: { x: 645, y: 60, label: 'Client', sub: 'decides', kind: 'mkt', w: 130 } }, edges: [{ from: 'D', to: 'A', label: 'file', color: 'c1' }, { from: 'A', to: 'R', label: 'file', color: 'c1' }, { from: 'R', to: 'C', label: 'file', color: 'c1' }], caption: 'Every arrow should leave a trace: what we knew, when, and what we concluded from it.' },
    },
    viz: { back: vizBack, fee: vizFee, cap: vizCap, fact: vizFact, cases: vizCases },
    qa: [
      ['How does V(A) differ from I(E)?', 'V(A) examines a given decision: was there enough work behind it. I(E) examines the person: do they have the knowledge needed for the role. An expert may also make an unfounded decision if in a hurry. A beginner may make a well-founded one if they asked for help. Whoever does not understand the product, and therefore examines it badly, violates both.', ['decision vs person', 'expert in a hurry', 'both may be violated']],
      ['A recommendation based on careful work has lost 60%. Is there a violation?', 'Not in itself. The Standard judges the process: whether available information was examined with the depth suitable for the product and the role. If the risk of failure was known and communicated, the analyst complied. A bad result is, however, a good occasion to look at the documentation, because it shows whether the work really was careful.', ['process, not result', 'risk communicated', 'documentation']],
      ['How can outside research be used according to the rules?', 'It may be used if we have examined whether its assumptions are sensible, the analysis rigorous, recent and independent. The source has to be named, otherwise it is plagiarism. If the firm has a committee that regularly checks outside sources, the individual analyst may rely on this, but has to react to signs of a problem.', ['assumptions, rigour, date, independence', 'name the source', 'committee of the firm']],
      ['Why were costs included in the Standard?', 'Because fees are certain, while return is not, and over a long time a small yearly percentage takes away a large part of the gain. The client cannot make a good decision without knowing them. They must be given in a reasonably detailed and understandable form, and changes have to be communicated too, even favourable ones.', ['certain, long-term effect', 'understandable', 'changes too']],
      ['What does separating fact and opinion mean in practice?', 'The wording has to show what can be checked, and what is our estimate or forecast: “we expect”, “according to our estimate”, “in our view”. The assumptions of forecasts have to be stated. The result of a model is an opinion as well, because it depends on the assumptions. If the two are mixed, the reader attributes too much certainty to the forecast.', ['wording', 'state assumptions', 'model output is opinion']],
    ],
    probs: [
      ['Fee', '10 million, 7% before fees, 20 years. Final value with fees of 0%, 0.5% and 1.5%?', [
        ['0%', T`$$10\cdot 1.07^{20} = 38.7$$`],
        ['0.5%', T`$$10\cdot 1.065^{20} = 35.2$$`],
        ['1.5%', T`$$10\cdot 1.055^{20} = 29.2$$ Nearly 10 million disappears, a third of the gain.`]]],
      ['Weights of scenarios', 'A mortgage security brings 6.2% if house prices rise (60%), 4.8% if they stagnate (30%), −11% if they fall (10%). The report contains only the first two.', [
        ['Expected return', T`$$0.6\cdot 6.2 + 0.3\cdot 4.8 - 0.1\cdot 11 = 4.06\%$$`],
        ['V(A)', 'If the bad case was not even examined.'],
        ['V(B)', 'If it was examined, but not communicated.']]],
      ['Capacity', 'Excess return with a small amount 4%, market impact 0.8% at 100 million, growing with the square root of the size, fee 1%. At what size does nothing remain for the client?', [
        ['Equation', T`$$4\% - 0.8\%\cdot\sqrt{x/100} = 1\%$$`],
        ['Solution', T`$$x = 100\cdot 3.75^2 = 1406\text{ million}$$`],
        ['To be disclosed', 'Capacity is a significant limit; closing the fund to new money may be needed.']]],
      ['Group report', 'Four analysts recommend buying. The fifth, Nora, considers it too optimistic, but admits that the work was careful.', [
        ['Must her name be removed?', 'No, if the process was well-founded and independent.'],
        ['And if she thinks the data are false?', 'Then she must have it removed.'],
        ['Record', 'It is worth documenting her minority opinion.']]],
      ['Change of strategy', 'A small-company fund has grown too large, and also buys medium-sized companies. Which duties arise?', [
        ['V(B)', 'Prompt information on the change of the process and on the reason.'],
        ['III(C)', 'Does it still fit the mandate?'],
        ['VI(A)', 'The manager is interested in growth because of the fee: conflict.']]],
    ],
    mcq: [
      ['The fee schedule changes; it is cheaper for everyone. Information:', ['not needed', 'needed', 'only on request'], 1, 'Costs are a basic characteristic of the service, so every material change has to be communicated, including pleasant ones. Clients can then compare with other offers.'],
      ['An analyst does not agree with the group’s well-founded opinion. Their name:', ['has to be removed', 'may remain', 'they have to resign'], 1, 'If the opinion has a reasonable basis, disagreement is normal in a group. The dissent can be recorded internally.'],
      ['Record retention without a legal rule, recommended:', ['3 years', '5 years', '7 years'], 2, 'Where no law sets a period, CFA Institute recommends at least seven years.'],
      ['“Profit will be 15% higher next year.” This sentence is:', ['a fact', 'an opinion presented as a fact', 'plagiarism'], 1, 'Nobody can know next year’s profit. Standard V(B) requires clearly separating opinions and estimates from facts, for example by writing “we expect”.'],
      ['Which has to be examined with a subadviser?', ['only its returns', 'compliance, strategy, staff, returns', 'only its fee'], 1, 'Returns say little about how they were achieved. Due diligence covers the process, the people, controls and compliance as well.'],
      ['The user of a quantitative model has to know:', ['every line of the code', 'main assumptions and limits', 'nothing, the developer is responsible'], 1, 'One need not be able to program the model, but one must understand what it assumes, where it fails and how it was tested.'],
      ['Which is a significant limit to be disclosed?', ['capacity of the strategy', 'the manager’s birthday', 'the firm’s internal costs'], 0, 'If a strategy can only absorb a certain amount of money, larger inflows change results for the client. This is information relevant to the decision.'],
      ['Records of an analyst’s work belong to:', ['the analyst', 'the employer', 'the client'], 1, 'Files and models created at work are property of the employer; a copy may be taken only with permission.'],
      ['A short recommendation without background is allowed if:', ['it indicates that more is available', 'it is favourable', 'never'], 0, 'Brief communication is practical, for example a list of recommendations, provided clients are told that further information is available and where.'],
      ['The backtest covers only the good years. Most directly:', ['V(A)', 'VII(A)', 'IV(B)'], 0, 'Not an adequate basis.'],
      ['Yearly fee 1%, gross return 5%. What part of the return is taken away in the first year?', ['1%', '5%', '20%'], 2, '1/5.'],
      ['For institutional clients the duty to communicate:', ['does not apply', 'applies, its form may differ', 'only applies orally'], 1, 'Professional clients have the same right to know process, risks and changes. Only the length and depth of the communication may be adapted.'],
    ],
    sum: {
      formTitle: 'Which rule when?',
      formHead: ['Question', 'What to do', 'Rule'],
      formulas: [['Is it well-founded?', 'Examine it before the decision, bad case too', 'V(A)'], ['Outside research', 'Assumptions, rigour, date, independence', 'V(A)'], ['What does it cost?', 'Tell them at the start and at changes', 'V(B)'], ['Has the process changed?', 'Inform them promptly', 'V(B)'], ['Is it a forecast?', '“We expect”', 'V(B)'], ['Can it be proved in five years?', 'File with dates', 'V(C)']],
      mistakes: [['Bad result = no reasonable basis.', 'The process counts.'], ['Favourable change need not be communicated.', 'It does.'], ['Model output = fact.', 'It is an opinion.'], ['Taking the documents to the new firm.', 'They belong to the old one.']],
      terms: [['diligence and reasonable basis', 'careful, verified work'], ['communication with clients', 'cost, process, risk, important factors'], ['record retention', 'keeping support for decisions'], ['third-party research', 'made by another firm'], ['capacity', 'size limit of a strategy']],
      goals: [['Applying the Standard to cases', '<a href="#s5-keep">Case collection</a>, <a href="#s5-fact">Part 3</a>, P2–P5'], ['Recommending procedures', '<a href="#s5-basis">Part 1</a>, <a href="#s5-keep">Part 4</a>'], ['Complying and violating conduct', 'Parts 1–4, T1–T5, P1']],
      note: '<b>Which year is your exam?</b> A separate module from <b>2027</b>, at all levels. The 2026 counterpart: <a href="#/cfa1eth/guide2">Guidance for Standards IV to VII</a>. Next: <a href="#/cfa1eth27/s6">Standard VI</a>. All cases are our own; the judgements follow the public handbook.',
    },
    defs: {},
    symbols: [],
    terms: [['market impact', 'Our own trading moves the price against us.'], ['subadvisers', 'Outside managers entrusted with a part of the money.'], ['robo-adviser', 'Automatic adviser operating with an algorithm.'], ['custody', 'Safekeeping of securities.'], ['IPS', 'Investment policy statement.'], ['excess return', 'Return above that of the benchmark.']],
  });
})();
