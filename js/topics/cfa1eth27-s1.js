/* CFA 2027 · Ethics · Standard I: Professionalism
   Follows the published 2027 learning outcomes. All cases and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, caseLab, table, bars, F, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace, rng, normal, normCdf, mean } = KT.tools;

  function vizGift(root) {
    const f = frame(root, 'How large is a gift?', 'Set the value, who gives it, and what we do with it. The scale shows where the zone of refusal begins. There is no official amount in the Standards; the borders here are only an illustration of the reasoning.');
    const G = ['issuer we cover', 'broker', 'client, for past work', 'client, if we beat the target'], S = ['nothing', 'disclose it', 'ask for written consent'];
    const v = slider(f.ctr, { label: 'Value of the gift, euros', min: 0, max: 3000, step: 10, value: 400, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'From', min: 0, max: 3, step: 1, value: 0, format: k => G[k] }, upd);
    const s = slider(f.ctr, { label: 'We', min: 0, max: 2, step: 1, value: 1, format: k => S[k] }, upd);
    function upd() {
      const L = [100, 100, 100, 0][w.value], third = w.value < 2, small = v.value <= L;
      let t, c, why;
      if (v.value === 0) { t = 'No gift, no question'; c = C3; why = 'Nothing has to be done.'; }
      else if (third) { if (small) { t = 'Acceptable'; c = C3; why = 'A token item or a working lunch does not reasonably influence judgement. The policy of the firm may still ask for registration.'; } else { t = 'Refuse it: I(B)'; c = C2; why = 'Disclosure does not help: the gift may reasonably be expected to compromise independence.'; } }
      else if (w.value === 2) { if (s.value >= 1 || small) { t = 'Acceptable'; c = C3; why = 'A client’s gift for past work is less dangerous, but has to be disclosed to the employer, if possible in advance.'; } else { t = 'Violation: I(B)'; c = C2; why = 'The employer has to know, so that it can judge whether the client gets preferential treatment.'; } }
      else if (s.value === 2) { t = 'Possible with consent: IV(B)'; c = C3; why = 'Compensation depending on future results needs the written consent of all parties in advance.'; } else { t = 'Violation: IV(B)'; c = C2; why = 'Disclosure is not enough: written consent of all parties is required in advance.'; }
      f.plot.innerHTML = bars([{ label: 'Value', w: v.value / 30, color: c, text: n0(v.value) }, { label: 'Token gift, for example', w: 100 / 30, color: MUTED, text: '100' }]);
      f.out.innerHTML = `<span>Verdict: <b>${t}</b></span>`;
      explain(f.calc, [
        ['Who gives it? The more our judgement affects the giver, the more dangerous it is. An issuer or a broker lives on our decision, a client on the result.', null],
        ['For what? For the past it is thanks, for the future it is an incentive.', null],
        [why, null],
      ]);
    }
    upd();
  }

  function vizBench(root) {
    const f = frame(root, 'Choosing the benchmark afterwards', 'A manager has no skill at all. At the end of the year they may choose the index they compare themselves with. How much “outperformance” can be produced in this way?');
    const n = slider(f.ctr, { label: 'Number of indexes to choose from', min: 1, max: 20, step: 1, value: 6, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Typical deviation from an index in a year', min: 0.01, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    let seed = 3; button(f, 'Another year', () => { seed++; upd(); });
    const E = Array.from({ length: 20 }, (_, i) => { const R = rng(77 + i); let t = 0; for (let k = 0; k < 4000; k++) { let m = -9; for (let j = 0; j <= i; j++) m = Math.max(m, normal(R)); t += m; } return t / 4000; });
    function upd() {
      const R = rng(seed * 31), X = Array.from({ length: n.value }, () => s.value * normal(R)), b = Math.max(...X), e = E[n.value - 1] * s.value, M = Math.max(0.05, ...X.map(Math.abs)) * 1.1;
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [0.3, n.value + 0.7], label: 'Index', format: n0, ticks: X.map((_, i) => i + 1) }, y: { domain: [-M, M], label: 'Return above the index', format: KT.tools.ap }, series: [{ type: 'hline', value: 0, color: MUTED }, ...X.map((x, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, x], color: x === b ? C3 : C1, width: Math.min(30, 300 / n.value) }))] });
      f.out.innerHTML = `<span>In the brochure: <b>“we beat the index by ${p1(b)}”</b></span><span>Honest average: <b>${p1(mean(X))}</b></span><span>Expected best of ${n.value}: <b>+${p1(e)}</b></span>`;
      explain(f.calc, [
        ['Every deviation is pure chance, on average zero. We show the largest one in the brochure:', T`${P(b, 1)}`],
        ['The expected value of the largest of several random numbers, in units of the typical deviation:', T`${F(E[n.value - 1], 2)}\cdot ${P(s.value, 1)} = ${P(e, 1)}`],
        ['Each index may be a real one, and the number may be true. It still misleads, because the reader does not know how many we tried. The benchmark has to be fixed in advance: I(C), III(D).', null],
      ]);
    }
    upd();
  }

  function vizSure(root) {
    const f = frame(root, 'How certain is “certain”?', 'An adviser says: “In the long run shares always bring more than the bank.” What is the chance that they are wrong? Shares: 7% a year on average, deposit: 3%.');
    const t = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 10, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of shares', min: 0.08, max: 0.35, step: 0.01, value: 0.18, format: p0 }, upd);
    function upd() {
      const m = Math.log(1.07) - s.value ** 2 / 2 - Math.log(1.03), y = x => normCdf(-m * Math.sqrt(x) / s.value), G = linspace(1, 40, 80), q = y(t.value);
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [1, 40], label: 'Years', format: n0, ticks: [1, 10, 20, 30, 40] }, y: { domain: [0, 1], label: 'Chance that the bank wins', format: p0 }, series: [{ type: 'line', data: G.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'points', data: [[t.value, q]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>The bank brings more in <b>${p0(q)}</b> of cases</span><span>This is about 1 client in <b>${n0(1 / q)}</b></span>`;
      explain(f.calc, [
        ['Average yearly advantage in logarithmic terms:', T`\ln 1.07 - \frac{${F(s.value, 2)}^2}{2} - \ln 1.03 = ${F(m, 4)}`],
        ['Chance of falling behind in this many years:', T`N\!\left(-\frac{${F(m, 4)}\cdot\sqrt{${t.value}}}{${F(s.value, 2)}}\right) = ${P(q, 1)}`],
        ['The risk falls with time, but never becomes zero. “Certain” is therefore a violation, “likely, according to these assumptions” is information.', null],
      ]);
    }
    upd();
  }

  const O = ['Violation', 'No violation'];
  const vizCases = root => caseLab(root, 'Standard I: ten new cases', 'Decide, then read the reason.', [
    ['Joel’s name appears on a prospectus he knows contains an outdated balance sheet. He writes to his boss, gets no answer, and leaves his name on it.', 0, 'I(A).', 'Reporting it is only the first step. If nothing changes, he has to dissociate.'],
    ['In country A selling before the results is allowed for employees, in country B, where the client lives, it is not. The adviser lives in A, and trades according to A.', 0, 'I(A).', 'The stricter one of the laws that apply has to be followed.'],
    ['A mining company invites analysts. The nearest airport is 500 km away. They share a small plane and sleep in the workers’ hostel. The report mentions this.', 1, 'I(B).', 'Justified by the circumstances, modest, disclosed.'],
    ['The same company adds two days in a seaside hotel “to get to know each other”.', 0, 'I(B).', 'This is no longer needed for the work.'],
    ['A bank does not allow negative opinions on its client. The analyst publishes only facts on the company, without a recommendation, and it is put on the restricted list.', 1, 'I(B).', 'This is the recommended solution.'],
    ['An analyst quotes a study known only from the summary in a third report, and names the original as the source.', 0, 'I(C).', 'Either read the original, or name the intermediary as well.'],
    ['A chatbot drafts the market letter. The adviser sends it out without reading it; one number in it is invented.', 0, 'I(C), V(A).', 'Whoever publishes it is responsible for it, whoever or whatever wrote it. (Our own evaluation.)'],
    ['An employee charges a private taxi to the firm, 18 euros. “Nobody is hurt by it.”', 0, 'I(D).', 'Small, but dishonest, in connection with work.'],
    ['An adviser went bankrupt because a business of their own failed in the pandemic. They were honest with everyone.', 1, 'I(D).', 'Personal bankruptcy is not misconduct in itself. It would be if caused by fraud.'],
    ['An adviser recommends a property fund, but does not know what happens to it if a third of the offices are empty. “The prospectus is good.”', 0, 'I(E), V(A).', 'Lacks knowledge that is basic for the role.'],
  ], O);

  KT.chapter({
    id: 'cfa1eth27/s1',
    kicker: 'CFA 2027 · All levels · Ethics · Standard I',
    title: 'Standard I: Professionalism',
    lead: 'The first Standard is about ourselves: what we know, who we listen to, what we say and how we behave. Its five rules answer one question: can someone who has never met us believe us? In this module we go through them one by one, with the reason behind each rule, because whoever knows the reason can also decide a case that is in no book.',
    story: [
      ['s1-law', '<path d="M60 8 V50 M40 56 H80" stroke="currentColor" stroke-width="4"/><path d="M26 18 H94" stroke="currentColor" stroke-width="3"/><path d="M14 38 L26 18 L38 38 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M82 46 L94 18 L106 46 Z" fill="var(--hero-accent)"/>', 'I(A) Law', 'The stricter rule'],
      ['s1-ind', '<rect x="34" y="24" width="52" height="32" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 24 V56 M34 36 H86" stroke="var(--hero-accent)" stroke-width="4"/><path d="M60 24 C46 24 40 8 52 8 C60 8 60 24 60 24 C60 24 60 8 68 8 C80 8 74 24 60 24" fill="none" stroke="currentColor" stroke-width="3"/>', 'I(B) Independence', 'Gifts and pressure'],
      ['s1-true', '<path d="M14 10 H106 V44 H66 L52 58 V44 H14 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M40 20 L78 36 M78 20 L40 36" stroke="var(--hero-accent)" stroke-width="4"/>', 'I(C), I(D) Honesty', 'What we say and do'],
      ['s1-comp', '<path d="M14 24 L60 8 L106 24 L60 40 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M34 32 V48 C46 58 74 58 86 48 V32" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'I(E) Competence', 'Do I understand it?'],
    ],
    secs: [
      ['s1-theory', 'Theory', 'Theory: professionalism is what remains when nobody watches', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Applicable law</b><p>Law of the country where the member works, the client lives or the transaction takes place.</p></div>
<div><b>Dissociation</b><p>Clearly ending participation, not only showing displeasure.</p></div>
<div><b>Independence</b><p>Nobody else’s interest writes the conclusion.</p></div>
<div><b>Objectivity</b><p>The facts lead to the conclusion, not the other way round.</p></div>
<div><b>Misrepresentation</b><p>False statement, or an omission that gives a false picture.</p></div>
<div><b>Plagiarism</b><p>Presenting someone else’s work as our own.</p></div>
<div><b>Misconduct</b><p>Act that damages professional reputation, integrity or competence.</p></div>
<div><b>Competence</b><p>Knowledge, skills and abilities needed for the role.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The word <i>profession</i> comes from the Latin <i>profiteri</i>: to declare publicly. In the Middle Ages doctors, lawyers and priests took a public oath, because their clients could not check their knowledge. The oath was a promise: if you do not understand what I am doing, you may still trust me. Standard I is the modern version of this oath. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: five promises</h3>
<deal five>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Nobody is expected to be a lawyer.</b> We have to know the rules of our own activity, and ask if in doubt.</p>
<p><b>2. A gift influences even if we do not notice it.</b> This is why the measure is what may <i>reasonably be expected</i>, not what we feel.</p>
<p><b>3. The reader believes what they read.</b> A true sentence is misleading too, if it suggests a false picture.</p>
<p><b>4. Knowledge becomes outdated.</b> A diploma of ten years ago does not prove today’s competence.</p>
</div>`],
      ['s1-law', 'I(A) Law', 'I(A) Knowledge of the law', T`
<p><b>Why does it exist?</b> The credibility of a profession cannot depend on which country we are sitting in.</p>
<table class="t"><tr><th>Local law</th><th>Standard</th><th>To be followed</th></tr>
<tr><td>no rule</td><td>forbids</td><td>Standard</td></tr>
<tr><td>more lenient</td><td>forbids</td><td>Standard</td></tr>
<tr><td>stricter</td><td>allows</td><td>local law</td></tr></table>
<h3>If somebody else breaks the law</h3>
<ol class="steps">
<li><b>Clarify the facts</b><p>Suspicion is not yet knowledge. If necessary, ask a lawyer.</p></li>
<li><b>Superior or compliance</b><p>In writing, so that there is a trace.</p></li>
<li><b>If it goes on: dissociate</b><p>Remove your name, ask for another task, in the extreme case resign.</p></li>
<li><b>Document it</b></li>
</ol>
<p>The Standard generally does not require reporting to the authorities, but the law may. Inaction together with continued cooperation may be interpreted as participation.</p>`],
      ['s1-ind', 'I(B) Independence', 'I(B) Independence and objectivity', T`
<p><b>Why does it exist?</b> The value of a recommendation is that the analyst really thinks so.</p>
<table class="t"><tr><th>Situation</th><th>Allowed?</th></tr>
<tr><td>coffee, modest lunch from an issuer</td><td>yes</td></tr>
<tr><td>luxury weekend at the issuer’s expense</td><td>no</td></tr>
<tr><td>site visit paid by the own firm</td><td>yes, this is the best</td></tr>
<tr><td>chartered plane, because there is no scheduled flight</td><td>possibly, if modest and disclosed</td></tr>
<tr><td>issuer pays for research, flat fee, disclosed</td><td>yes</td></tr>
<tr><td>issuer pays, the fee depends on the recommendation</td><td>no</td></tr></table>
<p><b>Sources of pressure:</b> issuer (travel, access), own investment bank, buy-side client, those who order a credit rating, performance fee, fund managers choosing outside managers.</p>
<viz gift>
<p><b>Recommended procedures:</b> restricted list, limits on gifts, separation of research and banking, prior approval of own trades, written policy.</p>`],
      ['s1-true', 'I(C), I(D) Honesty', 'I(C) Misrepresentation and I(D) Misconduct', T`
<h3>I(C) Misrepresentation</h3>
<p><b>Why does it exist?</b> The client cannot check our statements.</p>
<ul>
<li><b>Guarantee:</b> “this government bond pays its face value at maturity, if the issuer performs” is a fact. “The equity fund will surely bring profit” is a violation.</li>
<li><b>Selected results</b>, benchmark changed afterwards, silence about an outside manager, false qualification.</li>
<li><b>Plagiarism:</b> text, chart, model, idea without a source. Recognised statistical data need no citation. Research of the <b>employer</b> may be used even after the colleague has left, but we may not claim to have written it alone.</li>
<li><b>Artificial intelligence:</b> we are responsible for what it writes, and for what we say about our own AI abilities.</li>
</ul>
<viz bench>
<viz sure>
<h3>I(D) Misconduct</h3>
<p><b>Why does it exist?</b> The reputation of the profession is common property. The rule concerns <b>professional</b> integrity, trustworthiness and competence: fraud, theft and deceit always belong here. Private matters and acts of conscience usually do not.</p>`],
      ['s1-comp', 'I(E) Competence', 'I(E) Competence', T`
<p><b>Why does it exist?</b> Roles change quickly: digital assets, artificial intelligence, sustainability. <b>Knowledge + skill + ability</b>, measured to the role. There is no required number of hours, and a bad result is no proof.</p>
<ol class="steps">
<li><b>What is the task?</b></li>
<li><b>What should one know for it?</b></li>
<li><b>Was the gap filled before taking it on?</b><p>With learning, an experienced colleague or by handing over a part.</p></li>
</ol>
<div class="compare">
<div><h4>Complies</h4><p>A bond trader is moved to options. For three months works next to an experienced colleague, and completes a course.</p></div>
<div><h4>Violates</h4><p>An excellent analyst becomes head of a team, does not notice the mistakes of the others, and refuses management training.</p></div>
</div>
<h3>Pairs that are easy to confuse</h3>
<table class="t"><tr><th>Pair</th><th>What decides?</th></tr>
<tr><td>I(C) or V(B)?</td><td>False statement: I(C). Incomplete information on process, cost or risk: V(B).</td></tr>
<tr><td>I(E) or V(A)?</td><td>Not suited for the role: I(E). Suited, but did not look into it: V(A).</td></tr>
<tr><td>I(B) or VI(A)?</td><td>Yielded to pressure: I(B). The conflict exists, and was not handled: VI(A).</td></tr></table>
<viz cases>`],
      ['s1-prac', 'In practice', 'How is it done in practice? An invitation arrives', T`
<ol class="steps">
<li><b>Monday</b><span class="who">vineyard company</span><p>Invites analysts for three days: factory visit, tasting, balloon flight, everything paid.</p></li>
<li><b>Analyst</b><p>Looks at the policy: site visits yes, at our own expense.</p></li>
<li><b>Answer</b><p>“Thank you, I will come for the factory visit on the first day. We pay for my train and room.”</p></li>
<li><b>On site</b><p>Tasting during the tour: accepted. A case of wine for the journey home: politely returned.</p></li>
<li><b>Record</b><p>One line in the gift register: “tasting, approx. 20 euros”.</p></li>
<li><b>Report</b><p>“We visited the plant on 14 May at our own expense.” Recommendation: sell.</p></li>
<li><b>Later</b><p>The company does not invite them next year. The report is quoted the most often of all.</p></li>
</ol>`],
    ],
    deals: {
      five: { w: 740, h: 300, aria: 'Five promises of Standard I', nodes: { M: { x: 370, y: 140, label: 'The professional', sub: 'member or candidate', kind: 'me', w: 170 }, A: { x: 110, y: 50, label: 'Law', sub: 'I follow the stricter rule', kind: 'bank', w: 180 }, B: { x: 110, y: 230, label: 'Independence', sub: 'my opinion is my own', kind: 'bank', w: 180 }, C: { x: 630, y: 50, label: 'Truth', sub: 'I do not mislead', kind: 'bank', w: 180 }, E: { x: 630, y: 230, label: 'Competence', sub: 'I understand what I do', kind: 'bank', w: 180 } }, edges: [{ from: 'M', to: 'A', label: 'I(A)', color: 'c1' }, { from: 'M', to: 'B', label: 'I(B)', color: 'c4' }, { from: 'M', to: 'C', label: 'I(C)', color: 'c2' }, { from: 'M', to: 'E', label: 'I(E)', color: 'c3' }], caption: 'The fifth, I(D), stands behind all of them: I do nothing that would make the others incredible.' },
    },
    viz: { gift: vizGift, bench: vizBench, sure: vizSure, cases: vizCases },
    qa: [
      ['Why is it not enough to disclose that the issuer paid for the trip?', 'Disclosure helps the reader to doubt, but does not restore the independence of the analyst. The Standard forbids benefits that may reasonably be expected to influence judgement. For a modest, justified cost disclosure may be enough, but not for a benefit of high value: that has to be refused.', ['disclosure ≠ independence', 'reasonable expectation', 'refuse high value']],
      ['What does dissociation mean, and when is it needed?', 'Clearly ending participation in a violation: removing one’s name, refusing the task, asking for another one, and in the last case resigning. It is needed if we know about the violation, and it has not stopped after reporting it. A verbal objection with continued cooperation is not dissociation.', ['after reporting', 'remove name, refuse task', 'objection is not enough']],
      ['Can a true sentence be misrepresentation?', 'Yes, if it gives a false overall picture. “Our fund has beaten its index in five years” may be true, but misleading if the index was chosen afterwards or the losing funds were closed. The measure is what a reasonable reader understands from it, and what they would need to know in order to judge it.', ['overall picture', 'selection', 'what the reader understands']],
      ['Which private acts belong under I(D)?', 'Those that reflect on professional honesty, trustworthiness or competence: fraud, theft, deceit, even in private life, or abuse of alcohol affecting work. Personal bankruptcy, a protest out of conviction or a private quarrel usually do not. The Standard may not be used to settle personal disputes.', ['professional integrity', 'fraud always', 'not for personal disputes']],
      ['What does the Standard on competence require of someone changing fields?', 'To compare the knowledge needed for the new role with their own, and fill the gap before they take on independent responsibility. This can be done by learning, supervision or sharing the task. There is no prescribed number of hours, and an unsuccessful investment is no proof of incompetence in itself.', ['fill the gap before', 'learning or supervision', 'result is no proof']],
    ],
    probs: [
      ['Three countries', 'An adviser works in A (no rule on gifts), the client lives in B (gifts above 50 euros are forbidden), the transaction takes place in C (gifts above 200 euros have to be reported). The client offers a gift of 120 euros.', [
        ['Applicable laws', 'A, B and C may all apply.'],
        ['Standard', 'I(B): disclosure to the employer.'],
        ['Decision', 'The strictest is B: it may not be accepted.']]],
      ['Six indexes', 'A manager without skill deviates from an index typically by 4% a year. They choose the best of six independent indexes afterwards. The expected value of the largest of six standard normal numbers is 1.27.', [
        ['Expected “outperformance”', T`$$1.27\cdot 4\% = 5.1\%$$`],
        ['Standards', 'I(C) and III(D).'],
        ['Procedure', 'Benchmark fixed in advance in writing; reasons for every change.']]],
      ['The predecessor’s model', 'Mira takes over a model from a colleague who has left. She updates the data, and writes: “based on our firm’s model”. In the interview she says: “I developed this model.”', [
        ['Report', 'Correct: the model belongs to the firm.'],
        ['Interview', 'Violation of I(C): false statement about authorship.']]],
      ['The rating', 'A rating agency is paid by the issuer. The issuer hints: with a weaker rating they will go elsewhere. What should the analyst and the firm do?', [
        ['Analyst', 'Does not take it into account, reports it, documents it.'],
        ['Firm', 'Separates sales from analysis, the fee does not depend on the result, publishes who paid.'],
        ['Standard', 'I(B).']]],
      ['Overlapping cases', 'A new adviser recommends an inverse leveraged fund for ten years. They do not know that because of daily rebalancing it is not suitable for this. Which Standards?', [
        ['I(E)', 'Does not know the product they recommend.'],
        ['V(A)', 'Has not examined it.'],
        ['III(C)', 'Not suitable for the client’s horizon.'],
        ['Most direct?', 'If the question is about the knowledge of the adviser: I(E); if about the client: III(C).']]],
    ],
    mcq: [
      ['The analyst’s name remains on a report they know to be false. Most directly:', ['I(D)', 'I(A)', 'III(E)'], 1, 'Knowing participation. I(C) also arises.'],
      ['“In ten years we have never lost money” is true, but the losing fund was closed. This is:', ['not a violation', 'I(C)', 'IV(A)'], 1, 'Selected, misleading picture; III(D) as well.'],
      ['Which is not needed for I(E)?', ['the necessary skill', '20 hours of training a year', 'up-to-date knowledge'], 1, 'No number of hours is prescribed.'],
      ['Local law is stricter than the Standard. To be followed:', ['the Standard', 'the law', 'the practice of the firm'], 1, 'Standard I(A) requires following the stricter of the rules. Here that is the law; if the Standard were stricter, the Standard would apply.'],
      ['The best way of visiting an issuer’s factory:', ['the issuer pays', 'the own firm pays', 'a broker pays'], 1, 'No dependence arises.'],
      ['Client’s expensive gift for last year’s work:', ['forbidden in every case', 'to be disclosed to the employer', 'nothing to do'], 1, 'Gifts from clients for past work are less dangerous than those from people who want something from us, but the employer must know about them, since they might lead to favouring one client.'],
      ['Which needs no citation?', ['a competitor’s chart', 'official inflation data', 'an idea from a conference'], 1, 'Recognised statistical source.'],
      ['The Standard on misconduct is violated by:', ['arrest at a peaceful protest', 'a falsified expense account', 'a divorce'], 1, 'Dishonesty at work.'],
      ['Issuer-paid research is acceptable if:', ['the fee is flat and disclosed', 'the fee depends on the price', 'it is not disclosed'], 0, 'A flat fee does not depend on the conclusion, and disclosure lets the reader judge the relationship. A fee linked to the price would reward a favourable opinion.'],
      ['After reporting a violation nothing changes. Next step:', ['wait', 'dissociate', 'write about it on social media'], 1, 'Whoever remains involved shares in the violation. Dissociation can mean being taken off the task, removing one’s name or, in the extreme, resigning.'],
      ['“The government bond pays its face value at maturity if the state is solvent.” This is:', ['a forbidden guarantee', 'a factual description', 'plagiarism'], 1, 'The Standard forbids promising a certain return on risky investments. Explaining the terms of an instrument, including the condition of solvency, is not misrepresentation.'],
      ['The analyst understands the product, but had no time to look at the prospectus. This is:', ['I(E)', 'V(A)', 'VII(B)'], 1, 'Knowledge is there, work is missing.'],
    ],
    sum: {
      formTitle: 'Which rule when?',
      formHead: ['Question', 'What to do', 'Rule'],
      formulas: [['Several laws apply', 'Follow the strictest', 'I(A)'], ['Violation noticed', 'Clarify, report, dissociate, document', 'I(A)'], ['Gift of an issuer', 'Token yes, valuable no', 'I(B)'], ['Someone else’s work', 'Name the source', 'I(C)'], ['Dishonest act', 'Do not do it, however small', 'I(D)'], ['New role or product', 'Learn before, not after', 'I(E)']],
      mistakes: [['“I have reported it, so I am fine.”', 'If it goes on, dissociation is needed.'], ['Expensive trip + disclosure = all right.', 'It has to be refused.'], ['Bad result = incompetence.', 'It proves nothing in itself.'], ['Company research = my work.', 'It is the firm’s, and not mine alone.']],
      terms: [['knowledge of the law', 'the stricter rule applies'], ['independence and objectivity', 'own, fact-based opinion'], ['misrepresentation', 'false statement or misleading omission'], ['misconduct', 'dishonesty or lack of trustworthiness at work'], ['competence', 'knowledge, skills, abilities for the role'], ['dissociate', 'clearly end participation']],
      goals: [['Applying the Standard to cases', '<a href="#s1-comp">Case collection</a>, P1–P5'], ['Recommending procedures', '<a href="#s1-ind">Part 2</a>, <a href="#s1-prac">In practice</a>, P2, P4'], ['Complying and violating conduct', 'Parts 1–4, T1–T5']],
      note: '<b>Which year is your exam?</b> A separate module for each Standard from <b>2027</b>, at all levels. The 2026 counterpart: <a href="#/cfa1eth/guide1">Guidance for Standards I to III</a>. Next: <a href="#/cfa1eth27/s2">Standard II</a>. All cases are our own; the judgements follow the public handbook.',
    },
    defs: {},
    symbols: [],
    terms: [['restricted list', 'Companies on which the firm may not publish an opinion or trade.'], ['prospectus', 'Official description of a security for investors.'], ['inverse leveraged fund', 'A fund that moves daily by a multiple of the index in the opposite direction.'], ['daily rebalancing', 'Leverage is reset every day, so the long-term return differs from the multiple of the index.'], ['token item', 'Object of negligible value, such as a pen.'], ['gift register', 'List of gifts received, kept by compliance.']],
  });
})();
