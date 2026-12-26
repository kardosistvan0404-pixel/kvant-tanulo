/* FRM Part I · Foundations of Risk Management · GARP Code of Conduct
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const vizPrinc = root => caseLab(root, 'Which area of the Code is concerned?', 'Choose the area that fits best.', [
    ['A risk manager accepts a holiday paid for by a software supplier that is bidding for an order.', 0, 'Part 1', 'Gifts that may compromise independence are prohibited.'],
    ['An analyst owns shares of a company whose credit rating she determines and tells nobody.', 1, 'Part 2', ''],
    ['In the lift, somebody mentions the name of a client facing insolvency.', 2, 'Part 2', ''],
    ['A model is no longer in line with common practice; the report does not say so.', 3, 'Part 3', 'Departures from accepted practices must be indicated.'],
    ['A consultant claims to have experience in energy markets, but has none.', 3, 'Part 3', 'Limits of one’s own knowledge must be disclosed.'],
    ['A former employee takes the client list to the new employer.', 2, 'Part 2', ''],
    ['The boss asks for “a slightly friendlier volatility”. The employee complies.', 0, 'Part 1', 'Independence of thought.'],
    ['The spouse of the head of risk works for the counterparty. This is disclosed to all affected parties.', 1, 'Part 2', 'Correct conduct: a conflict exists and has been disclosed.'],
  ], ['Integrity, independence', 'Conflict of interest', 'Confidentiality', 'Accepted practices']);

  const vizJudge = root => caseLab(root, 'Violation or not?', 'Judge the conduct according to the GARP Code.', [
    ['A member knows that a VaR model fails in crises, states this clearly in the report and proposes stress tests.', 0, 'Part 3', ''],
    ['A member writes: “With this model the bank cannot lose more than 10 million.”', 1, 'Part 3', 'Accuracy or certainty must not be overstated.'],
    ['“In my opinion spreads will rise” is written in the section “Opinion”.', 0, 'Part 3', 'Facts and opinions are separated.'],
    ['Local law permits something the Code prohibits. The member does it, referring to the law.', 1, 'Part 1', 'The stricter standard applies.'],
    ['Local law prohibits something the Code would allow. The member refrains from it.', 0, 'Part 1', ''],
    ['A candidate tells others about questions of the examination immediately afterwards.', 1, 'Part 1', 'Compromises the integrity of the examination.'],
    ['A member delegates a calculation, checks it and takes responsibility for the result.', 0, 'Part 3', ''],
    ['A member passes on a wrong report because “the figures came from another department”.', 1, 'Part 3', 'Ethical responsibility cannot be outsourced or delegated.'],
  ], ['No violation', 'Violation']);

  function vizPress(root) {
    const f = frame(root, 'How a small favour grows', 'A valuation is adjusted slightly every month so that the result “fits”. Each month true and reported value drift apart.');
    const a = slider(f.ctr, { label: 'Adjustment in the first month (million)', min: 0.1, max: 3, step: 0.1, value: 0.5, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Growth of the adjustment a month', min: 0, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Probability of discovery a month', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Months', min: 1, max: 36, step: 1, value: 18, format: n0 }, upd);
    function upd() {
      const S = n => (g.value ? a.value * ((1 + g.value) ** n - 1) / g.value : a.value * n), Q = n => 1 - (1 - d.value) ** n, X = linspace(0, 36, 36);
      draw(f.plot, { height: 210, x: { domain: [0, 36], label: 'Month', format: n0 }, y: { domain: [0, S(36) * 1.05], label: 'Hidden difference (million)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, S(x)]), color: C2, width: 3 }, { type: 'points', data: [[m.value, S(m.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Difference: <b>${n1(S(m.value))}</b> million</span><span>Discovered by then with a probability of <b>${p0(Q(m.value))}</b></span>`;
      explain(f.calc, [
        ['Sum of the adjustments:', g.value ? T`${F(a.value, 1)}\cdot\frac{(1 + ${F(g.value, 2)})^{${m.value}} - 1}{${F(g.value, 2)}} = ${F(S(m.value), 1)}` : T`${F(a.value, 1)}\cdot ${m.value} = ${F(S(m.value), 1)}`],
        ['Discovery:', T`1 - (1 - ${F(d.value, 2)})^{${m.value}} = ${P(Q(m.value), 0)}`],
        ['Hardly any scandal begins with a big decision. It begins with an exception “just this once”, which must then be covered up by a larger one. The cheapest moment to say no is the first.', null],
      ]);
    }
    upd();
  }

  function vizMsg(root) {
    const f = frame(root, 'Stating uncertainty honestly', 'VaR 99% estimated from historical data. The text depends on what you tell.');
    const v = slider(f.ctr, { label: 'Estimated VaR (million)', min: 5, max: 100, step: 1, value: 24, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Days of data', min: 100, max: 2500, step: 50, value: 500, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Share of prices from models', min: 0, max: 0.6, step: 0.05, value: 0.15, format: p0 }, upd);
    function upd() {
      const se = v.value / 2.326 * Math.sqrt(0.0099 / n.value) / normPdf(2.326), lo = v.value - 1.96 * se, hi = v.value + 1.96 * se, m = hi * 1.05;
      f.plot.innerHTML = bars([{ label: 'Lower limit', w: 100 * Math.max(0, lo) / m, color: MUTED, text: n1(lo) }, { label: 'Estimate', w: 100 * v.value / m, color: C1, text: n0(v.value) }, { label: 'Upper limit', w: 100 * hi / m, color: C2, text: n1(hi) }]);
      f.out.innerHTML = `<span>Dishonest: “VaR is ${n0(v.value)} million.”</span><span>Honest: <b>“About ${n0(v.value)} million, with 95% confidence between ${n0(lo)} and ${n0(hi)}; ${p0(k.value)} of the prices come from models.”</b></span>`;
      explain(f.calc, [
        ['Standard error of the quantile, normal distribution:', T`\frac{${v.value}}{2.326}\cdot\frac{\sqrt{0.01\cdot 0.99/${n.value}}}{\varphi(2.326)} = ${F(se, 2)}`],
        ['95% range:', T`${v.value}\pm 1.96\cdot ${F(se, 2)}`],
        ['The Code requires you not to overstate the accuracy or certainty of results. This is not a matter of style: whoever hears “24” decides differently from someone who hears “20 to 28”.', null],
      ]);
    }
    upd();
  }

  function vizConf(root) {
    const f = frame(root, 'Conflicts of interest: a step-by-step decision', 'Set the facts; the recommendation follows from the Code.');
    const q = [['Personal financial interest', 1], ['Family or friendship tie', 0], ['Gift or invitation above a trifling value', 0], ['Has it been disclosed to all affected parties?', 0], ['Would an informed outsider doubt your independence?', 1]];
    const S = q.map(x => slider(f.ctr, { label: x[0], min: 0, max: 1, step: 1, value: x[1], format: v => (v ? 'yes' : 'no') }, upd));
    function upd() {
      const [a, b, g, d, o] = S.map(s => s.value), c = a || b || g, r = !c && !o ? ['No conflict recognisable', 'Continue, keep an eye on it.'] : g ? ['Refuse or return the gift', 'Report it to compliance; a gift that could compromise independence may not be accepted, not even if disclosed.'] : !d ? ['Disclose fully, before continuing', 'To employer and clients, in plain language.'] : o ? ['Withdraw from this task', 'Disclosure alone does not remove the doubt.'] : ['Continue after disclosure', 'With the consent of those affected, documented.'];
      f.plot.innerHTML = table(['Question', 'Answer'], q.map((x, i) => [x[0], S[i].value ? 'yes' : 'no']), S.map((s, i) => (s.value ? i : -1)).filter(i => i >= 0));
      f.out.innerHTML = `<span><b>${r[0]}</b></span><span>${r[1]}</span>`;
      explain(f.calc, [
        ['Order of the examination: recognise, refuse what is incompatible, disclose, withdraw if necessary. The rule covers apparent conflicts too: what counts is how a fair, informed observer would see it.', null],
        ['The Code itself gives principles, not a decision tree. This one is our own summary for practice.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1fd/ethics', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 11',
    title: 'GARP Code of Conduct',
    lead: 'A risk manager sells nothing but their judgement. If it can be bought, bent or hushed up, it is worthless. The GARP Code of Conduct is only a few pages long. This chapter shows, with cases, what it demands and why the difficult situations are never those in which somebody offers a suitcase full of money.',
    tex: T`\text{trust} = \htmlClass{c-beta}{\text{competence}}\times\htmlClass{c-prem}{\text{integrity}}`,
    legend: [['c-beta', 'can be learned'], ['c-prem', 'if it is zero, so is the product']],
    story: [
      ['et-int', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 32 L56 42 L78 22" stroke="var(--hero-accent)" stroke-width="6" fill="none"/>', 'Integrity', 'Also when nobody is watching'],
      ['et-con', '<circle cx="42" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="78" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 22 V42" stroke="var(--hero-accent)" stroke-width="7"/>', 'Conflicts and secrets', 'Disclose or keep silent?'],
      ['et-pra', '<rect x="28" y="6" width="64" height="52" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><path d="M38 18 H82 M38 30 H82" stroke="currentColor" stroke-width="4"/><path d="M38 44 H62" stroke="var(--hero-accent)" stroke-width="6"/>', 'Accepted practices', 'Facts, opinions, limits'],
      ['et-vio', '<path d="M60 10 V34" stroke="var(--hero-accent)" stroke-width="8"/><circle cx="60" cy="48" r="5" fill="var(--hero-accent)"/><circle cx="60" cy="32" r="28" fill="none" stroke="currentColor" stroke-width="4"/>', 'Violations', 'Consequences'],
    ],
    secs: [
      ['et-theory', '0. Theory', 'Why does a profession need a code?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>GARP</b><p>Global Association of Risk Professionals; awards the FRM.</p></div>
<div><b>Code of Conduct</b><p>Rules for all members, holders of the title, candidates, and GARP’s own bodies and staff.</p></div>
<div><b>Principle</b><p>General guideline, for example integrity.</p></div>
<div><b>Rule of conduct</b><p>Concrete commandment derived from it.</p></div>
<div><b>Conflict of interest</b><p>A second interest could influence judgement, actually or apparently.</p></div>
<div><b>Confidentiality</b><p>Not passing on or using entrusted information.</p></div>
<div><b>Generally accepted practices</b><p>What competent people in the field currently consider right.</p></div>
<div><b>Compliance</b><p>Function that watches over adherence to laws and rules.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Professional codes exist where clients cannot judge quality themselves: the oath of Greek physicians is about 2,400 years old. The economist Kenneth Arrow explained in 1963 why medicine has ethics and greengrocers do not need a code: whoever knows more than their client must bind themselves so that the client can trust at all. Risk management is exactly such a profession: whether a VaR was calculated honestly is something the board normally cannot recognise. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: principles, rules, judgement</h3>
<deal ec>
<p>The Code says expressly that it cannot regulate everything. It goes beyond the letter of the law: many of the greatest harms arose from actions that were legal. And it recognises cultural differences, but if standards conflict, the member should always seek to apply the <b>higher</b> one.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Responsibility is personal.</b> It cannot be outsourced to the boss, the consultant or the model.</p>
<p><b>2. Those affected can only decide correctly if they know about conflicts.</b> That is why disclosure is so important.</p>
<p><b>3. Appearances count.</b> Trust is damaged even if judgement was not influenced.</p>
<p><b>4. Violations have consequences.</b> A code without sanctions is a brochure.</p>
</div>`],
      ['et-int', '1. Integrity', 'Professional integrity and ethical conduct', T`
<ul>
<li>Act professionally, honestly and with integrity towards employers, clients, the public and colleagues.</li>
<li>Exercise reasonable judgement and maintain independence of thought. Neither offer, ask for nor accept anything that could reasonably be expected to compromise independence.</li>
<li>Take reasonable precautions so that your services are not used for improper, fraudulent or illegal purposes.</li>
<li>Do not knowingly misrepresent analyses, recommendations or activities.</li>
<li>Do nothing that damages the reputation of the profession, or the integrity of the FRM title and its examinations.</li>
<li>Take cultural differences into account; in the event of a conflict apply the higher standard.</li>
</ul>
<viz vizPress>`],
      ['et-con', '2. Conflicts and secrets', 'Disclose or keep silent?', T`
<h3>Conflicts of interest</h3>
<p>Act fairly in all situations. Disclose actual <b>and potential</b> conflicts fully to all affected parties, as well as everything that might impair your independence and objectivity.</p>
<viz vizConf>
<h3>Confidentiality</h3>
<p>Confidential information may not be used for inappropriate purposes nor for personal advantage, and may be passed on only with prior consent. This also applies after changing employers, and to carelessness: conversations on trains, documents on printers, screens in coffee shops. Legal obligations to report remain unaffected.</p>
<viz vizPrinc>`],
      ['et-pra', '3. Accepted practices', 'Facts, opinions, limits', T`
<ul>
<li>Carry out work with care and independently of interested parties; collect, analyse and distribute risk information with the highest objectivity.</li>
<li>Know current generally accepted practices and clearly indicate <b>departures</b> from them.</li>
<li>Communications contain facts and no false information; <b>facts and opinions</b> are distinguished.</li>
<li>Understand the needs and complexity of the employer or client, and offer suitable services.</li>
<li>Do not overstate accuracy or certainty; disclose the limits of your own knowledge.</li>
<li>Comply with all applicable laws; never knowingly take part in violations.</li>
</ul>
<viz vizMsg>
<viz vizJudge>`],
      ['et-vio', '4. Violations', 'Consequences, and a comparison', T`
<p>All members should know the Code and follow it. If local requirements and the Code conflict, applicable law takes precedence where it prohibits something; where the law is more lenient, the stricter standard of the Code applies to the member.</p>
<p>Violations may, after a formal investigation, lead to temporary suspension or permanent exclusion from membership and to temporary or permanent withdrawal of the right to use the FRM title. In addition there may be consequences under labour and criminal law, and the loss of what can be regained only with difficulty: one’s good name.</p>
<table class="t"><thead><tr><th></th><th>GARP Code</th><th>CFA Institute Code and Standards</th></tr></thead><tbody>
<tr><td>Extent</td><td>a few pages, principles and rules</td><td>detailed handbook with many cases</td></tr>
<tr><td>Focus</td><td>risk management, honesty about models and uncertainty</td><td>clients, markets, investment recommendations</td></tr>
<tr><td>In common</td><td colspan="2">integrity, independence, disclosure of conflicts, confidentiality, stricter standard, facts versus opinions</td></tr>
</tbody></table>
<p>If you are preparing for both examinations: details and many further cases in <a href="#/cfa1eth/code">CFA Code and Standards</a> and <a href="#/cfa1eth/guide1">Guidance for Standards I–VII</a>.</p>
<h3>Five questions for difficult moments</h3>
<ol>
<li>Would I explain it to the person who bears the damage?</li>
<li>Would I do it if it were in the newspaper tomorrow?</li>
<li>Who is not in the room, though it concerns them?</li>
<li>Would I judge the same way if I received nothing for it?</li>
<li>If I say yes today: what will be asked of me next month?</li>
</ol>`],
      ['et-prac', 'In practice', '“Could you make the figure a little friendlier?”', T`
<ol class="steps">
<li><b>Listen</b><span class="who">you</span><p>The head of trading considers the volatility used “out of date”. Perhaps there is a professional argument. Ask for it.</p></li>
<li><b>Examine</b><span class="who">you</span><p>Compare alternatives. If the argument is good, change the model through the normal procedure, for all positions.</p></li>
<li><b>Separate</b><span class="who">you</span><p>If it is only a wish: say calmly that the figure stands and why.</p></li>
<li><b>Write down</b><span class="who">you</span><p>Date, conversation, reasons. Not as a threat but as memory.</p></li>
<li><b>Inform</b><span class="who">your superior</span><p>Early and factually. If they are the problem, the next level or compliance.</p></li>
<li><b>Offer</b><span class="who">you</span><p>Present the figure with its uncertainty and the alternative calculation: that is allowed and useful.</p></li>
<li><b>Channels</b><span class="who">compliance, whistle-blowing office</span><p>If pressure continues: official channels, then, if the law provides, the supervisor.</p></li>
<li><b>Leave</b><span class="who">you</span><p>If nothing changes, do not put your name to it. In the last resort leave.</p></li>
</ol>`],
    ],
    deals: {
      ec: { w: 740, h: 170, aria: 'From law to judgement', nodes: { L: { x: 85, y: 70, label: 'Law', sub: 'the minimum', kind: 'bank', w: 120 }, P: { x: 275, y: 70, label: 'Principles', sub: 'four areas', kind: 'me', w: 120 }, R: { x: 465, y: 70, label: 'Rules', sub: 'concrete duties', kind: 'me', w: 120 }, J: { x: 655, y: 70, label: 'Judgement', sub: 'your decision', kind: 'mkt', w: 120 } }, edges: [{ from: 'L', to: 'P', label: '', color: 'c1' }, { from: 'P', to: 'R', label: '', color: 'c1' }, { from: 'R', to: 'J', label: '', color: 'c1' }], caption: 'No step replaces the next one. In a conflict the higher standard applies.' },
    },
    viz: { vizPress, vizConf, vizPrinc, vizMsg, vizJudge },
    qa: [
      ['Name the main areas of the GARP Code and explain each in one sentence.', 'Professional integrity and ethical conduct: act honestly, competently and independently. Conflicts of interest: act fairly and disclose actual and potential conflicts fully. Confidentiality: do not misuse or pass on entrusted information. Fundamental responsibilities and best practices: comply with the law, bear responsibility yourself, know and follow accepted practices, indicate departures, separate facts from opinions and do not overstate certainty.', ['integrity', 'conflicts, confidentiality', 'responsibilities, practices']],
      ['How should a member act if local law and the Code differ?', 'If the law is stricter, the law applies. If the Code is stricter, the member follows the Code even though the law would permit more. In short: the higher standard. Local customs, for example with gifts, are to be taken into account, but they do not justify conduct that the Code prohibits or that gives an unethical impression.', ['higher standard', 'both directions', 'customs are no justification']],
      ['Why is disclosing a conflict not always sufficient?', 'Disclosure enables those affected to judge advice properly, but it does not remove the influence. If the interest is so strong that an informed outsider would doubt objectivity, one should withdraw from the task. Some advantages, such as gifts which could compromise independence, may not be accepted at all, even if they are disclosed.', ['transparency does not remove influence', 'withdraw', 'gifts']],
      ['What does the Code require with regard to models and uncertain results?', 'Accuracy and certainty must not be overstated; limits of the method and of one’s own expertise must be named. Departures from accepted practices must be indicated clearly. Facts and opinions must be distinguishable. In practice this means stating ranges, data basis, assumptions and known weaknesses together with the figure.', ['do not overstate', 'indicate departures', 'facts / opinions']],
      ['What consequences may a violation have?', 'After a formal investigation GARP may suspend or permanently exclude the member and temporarily or permanently withdraw the right to use the FRM title. Independently of that there may be measures by the employer, civil liability and criminal prosecution. Lost reputation often weighs most heavily in a profession based on trust.', ['suspension, exclusion', 'loss of the title', 'further consequences']],
    ],
    probs: [
      ['Case: the invitation (2 points)', 'A data provider invites the head of risk to a conference on an island, flight and hotel included, three weeks before the contract is due for renewal. What to do?', [
        ['Assessment', 'The advantage could reasonably be expected to impair independence, irrespective of intention.'],
        ['Action', 'Refuse, or let the employer pay for travel if the conference is useful. Report to compliance.']]],
      ['Case: the share (3 points)', 'An analyst determines internal ratings and owns shares worth 40,000 in a company to be rated. She thinks this does not influence her.', [
        ['Principle', 'What matters is the possibility and the appearance of influence, not her conviction.'],
        ['Action', 'Disclose fully before the work begins.'],
        ['Consequence', 'Another analyst should take over, or the shares be sold according to house rules.']]],
      ['Case: exact figure (3 points)', 'VaR is estimated at 24 million with 500 days of data; the standard error is 1.7 million. The board wants “one number”. How do you report?', [
        ['Range', T`$$24\pm 1.96\cdot 1.7 = [20.7;\ 27.3]$$`],
        ['Wording', '“About 24 million; the estimate is uncertain by roughly 3 million in both directions.”'],
        ['Reason', 'One number is allowed, false certainty is not.']]],
      ['Case: change of employer (2 points)', 'A quant takes along a model developed at the previous bank, “because I programmed it myself”.', [
        ['Assessment', 'The work belongs to the employer and contains confidential information.'],
        ['Action', 'Take along only general knowledge and experience, not files.']]],
      ['Case: spiral (2 points)', 'A valuation is adjusted by 0.5 million in the first month, and by 12% more each month. Hidden difference after 18 months?', [
        ['Sum', T`$$0.5\cdot\frac{1.12^{18} - 1}{0.12} = 27.9\ \text{million}$$`],
        ['Lesson', 'The first “no” would have cost half a million of embarrassment.']]],
    ],
    mcq: [
      ['A local custom permits expensive gifts between business partners. A GARP member should:', ['decline if the gift could compromise independence', 'accept because custom permits it', 'accept and give a gift of equal value', 'accept secretly'], 0, 'Where local custom and the Code differ, the stricter rule applies. An expensive gift creates at least the appearance of dependence.'],
      ['Who is subject to the GARP Code?', ['members, title holders and candidates', 'only holders of the FRM title', 'only employees of banks', 'only GARP’s management'], 0, 'Everyone who has undertaken to comply is subject to it, from registration for the exam on.'],
      ['A member recognises a potential conflict which has not yet had any effect. The Code requires:', ['full disclosure to those affected', 'nothing until damage occurs', 'only a private note', 'resignation'], 0, 'The mere possibility of influence is sufficient. The person affected should be able to judge it.'],
      ['A report contains a forecast. The member must:', ['make clear that it is an opinion', 'present it as a fact', 'omit it always', 'have it approved by GARP'], 0, 'Facts and opinions must be distinguishable. Forecasts are allowed and useful as long as they are recognisable as such.'],
      ['An outsourced provider delivers a faulty risk calculation. Responsibility towards the client lies with:', ['the member as well, since it cannot be delegated', 'the provider only', 'nobody, since it was outsourced', 'the auditor'], 0, 'Work can be outsourced, responsibility cannot. The member must check the provider’s results.'],
      ['Possible sanctions of GARP do NOT include:', ['a prison sentence', 'suspension of membership', 'permanent exclusion', 'withdrawal of the right to use the FRM title'], 0, 'GARP is a professional association and not a court. It may withdraw title and membership.'],
      ['A candidate posts remembered examination questions on the internet. This is:', ['a violation, because it compromises the integrity of the examination', 'permitted, because the examination is over', 'permitted if no names are given', 'only a copyright matter'], 0, 'Candidates have undertaken to keep the content confidential. Others would gain an unfair advantage.'],
      ['A member uses a non-standard method that suits the client’s portfolio better. The Code requires:', ['clear indication of the departure from accepted practice', 'abandoning the method', 'approval by a competitor', 'silence in order not to unsettle the client'], 0, 'Departures are permitted if they are sensible. The reader has to know about them in order to judge the result.'],
      ['Confidential information about a borrower helps with a private share purchase. The member:', ['must not use it', 'may use it if no one is harmed', 'may use it after leaving the bank', 'may use it after telling a colleague'], 0, 'It was entrusted for the work. Neither leaving nor telling others about it changes this.'],
      ['“Our model excludes losses above 5 million.” The statement violates mainly the duty:', ['not to overstate certainty', 'of confidentiality', 'to disclose gifts', 'to promote GARP'], 0, 'No model can exclude something with certainty. Results must be presented together with their limits.'],
      ['The boss demands that a limit breach be omitted from the report. The best first step:', ['refuse and inform the appropriate internal body', 'comply, since responsibility lies with the boss', 'resign without comment', 'inform the press'], 0, 'Loyalty to the employer does not include deception. Internal bodies must first be given the chance to act.'],
      ['Which statement describes the relation between ethics and law in the Code?', ['Ethical conduct goes beyond mere compliance with the law.', 'What is legal is always ethical.', 'The Code replaces the law.', 'Ethics apply only where there is no law.'], 0, 'The law is the minimum. Some things are legal and nevertheless harm clients or the reputation of the profession.'],
    ],
    sum: {
      formulas: [['conflict', 'recognise → refuse → disclose → withdraw', 'order of examination'], ['law and Code', 'the higher standard', 'in both directions'], ['report', 'fact | opinion | uncertainty', 'keep separate'], ['responsibility', 'personal', 'not delegable']],
      mistakes: [['It is legal, so it is ethical.', 'The Code demands more.'], ['Disclosure solves everything.', 'Sometimes one must withdraw or refuse.'], ['I was not influenced, so there is no conflict.', 'Potential and apparent ones count.'], ['The figures came from others.', 'You bear responsibility yourself.']],
      terms: [['GARP', 'Global Association of Risk Professionals'], ['actual / potential conflict', 'both must be disclosed'], ['accepted practices', 'current state of the art'], ['suspension', 'temporary exclusion'], ['whistle-blowing', 'reporting misconduct through official channels']],
      goals: [['Responsibility of members: integrity, conflicts, confidentiality', 'Parts 1 and 2, T1 to T3'], ['Generally accepted practices', '<a href="#et-pra">Part 3</a>, T4'], ['Consequences of violations', '<a href="#et-vio">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/crisis">Anatomy of the Great Financial Crisis</a>. Next: <a href="#/frm1qa/probability">Fundamentals of Probability</a>.',
    },
    defs: {},
    symbols: [],
    terms: [['standard error', 'Typical estimation error of a statistic.'], ['due diligence', 'Careful examination before a decision.'], ['internal ratings', 'Creditworthiness grades that a bank assigns itself.'], ['reputation', 'Image in the eyes of others.']],
  });
})();
