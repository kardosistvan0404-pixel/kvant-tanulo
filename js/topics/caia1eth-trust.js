/* CAIA Level I · Ethical Principles · 1. Professionalism and Fiduciary Duty (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normCdf, normPdf, mean, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1);
  const br = (x, d = 0) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizFee(root) {
    const f = frame(root, 'What does a “suitable” product cost?', 'Two funds with the same gross return. The adviser receives a commission for the more expensive one.');
    const r = slider(f.ctr, { label: 'Gross return', min: 0.02, max: 0.12, step: 0.005, value: 0.07, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Fee of the recommended fund', min: 0.002, max: 0.03, step: 0.001, value: 0.015, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Fee of the cheaper fund', min: 0.001, max: 0.02, step: 0.001, value: 0.005, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const A = (t => 1000 * (1 + r.value - a.value) ** t), B = (t => 1000 * (1 + r.value - b.value) ** t), X = linspace(0, n.value, 40), va = A(n.value), vb = B(n.value);
      draw(f.plot, { height: 200, x: { domain: [0, n.value], label: 'Years', format: n0 }, y: { domain: [Math.min(1000, va, vb) * 0.9, Math.max(va, vb, 1100) * 1.03], label: 'Value of 1,000', format: n0 }, legend: [{ label: 'recommended', color: C2 }, { label: 'cheaper', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, A(t)]), color: C2, width: 3 }, { type: 'line', data: X.map(t => [t, B(t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Difference at the end: <b>${n0(vb - va)}</b> (${p0((vb - va) / 1000)} of the original amount)</span>`;
      explain(f.calc, [
        ['Recommended:', T`1000\cdot(1 + ${P(r.value, 1)} - ${P(a.value, 1)})^{${n.value}} = ${F(va, 0)}`],
        ['Cheaper:', T`1000\cdot(1 + ${P(r.value, 1)} - ${P(b.value, 1)})^{${n.value}} = ${F(vb, 0)}`],
        ['The recommended fund may meet the suitability standard. The duty of loyalty is violated all the same if the reason for the choice is the commission.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Performance fee: whose risk is it?', 'Fund of 100. The manager may choose a bold strategy with two equally likely results, or a safe one.');
    const s = slider(f.ctr, { label: 'Safe strategy: gain', min: 0, max: 15, step: 1, value: 8, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Bold: gain if it succeeds', min: 0, max: 60, step: 1, value: 40, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Bold: loss if it fails', min: 0, max: 60, step: 1, value: 30, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Performance fee', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Manager’s own money in the fund', min: 0, max: 50, step: 1, value: 0, format: n0 }, upd);
    function upd() {
      const o = c.value / 100, out = x => 1 - o, fee = x => g.value * Math.max(x, 0) * (1 - o), man = x => fee(x) + o * x, inv = x => (1 - o) * x - fee(x);
      const ms = man(s.value), mb = (man(u.value) + man(-d.value)) / 2, is = inv(s.value), ib = (inv(u.value) + inv(-d.value)) / 2, M = Math.max(10, ...[ms, mb, is, ib].map(Math.abs)), bar = x => x < 0 ? { off: 50 + 48 * x / M, w: -48 * x / M } : { off: 50, w: 48 * x / M };
      f.plot.innerHTML = bars([['Manager, safe', ms, C4], ['Manager, bold', mb, C4], ['Investors, safe', is, C1], ['Investors, bold', ib, C1]].map(([l, x, k]) => ({ label: l, ...bar(x), color: k, text: s1(x) })));
      f.out.innerHTML = `<span>The manager prefers: <b>${mb > ms ? 'bold' : 'safe'}</b></span><span>The investors: <b>${ib > is ? 'bold' : 'safe'}</b></span><span>${(mb > ms) === (ib > is) ? 'Interests coincide' : '<b>Conflict</b>'}</span>`;
      explain(f.calc, [
        ['Expected gross result of the bold strategy:', T`\frac{${u.value} - ${d.value}}{2} = ${F((u.value - d.value) / 2, 1)}`],
        ['Expected fee with the bold strategy (no fee in case of loss):', T`\tfrac12\cdot ${P(g.value, 0)}\cdot ${u.value}\cdot ${F(1 - o, 2)} = ${F(fee(u.value) / 2, 2)}`],
        ['Expected fee with the safe one:', T`${P(g.value, 0)}\cdot ${s.value}\cdot ${F(1 - o, 2)} = ${F(fee(s.value), 2)}`],
        ['The fee is a call option on the fund, so its value grows with risk. The manager’s own money restores the symmetry: from what amount does the conflict disappear?', null],
      ]);
    }
    upd();
  }

  function vizLuck(root) {
    const f = frame(root, 'Why should we not judge by the result?', 'A careful manager with skill and a careless one without it: who has the better record after some years?');
    const a = slider(f.ctr, { label: 'Yearly advantage of the careful one', min: 0, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the difference', min: 0.02, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years observed', min: 1, max: 40, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const pr = t => 1 - normCdf(a.value * Math.sqrt(t) / s.value), X = linspace(0.5, 40, 80), v = pr(n.value), need = a.value > 0 ? (1.645 * s.value / a.value) ** 2 : Infinity;
      draw(f.plot, { height: 200, x: { domain: [0, 40], label: 'Years observed', format: n0 }, y: { domain: [0, 0.55], label: 'Probability', format: p0 }, series: [{ type: 'line', data: X.map(t => [t, pr(t)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>The careless one is ahead with a probability of <b>${p0(v)}</b></span><span>For 95% certainty: <b>${isFinite(need) ? n0(need) + ' years' : 'never'}</b></span>`;
      explain(f.calc, [
        ['Advantage measured in standard deviations:', T`\frac{${P(a.value, 1)}\cdot\sqrt{${n.value}}}{${P(s.value, 0)}} = ${F(a.value * Math.sqrt(n.value) / s.value, 2)}`],
        ['Probability that chance hides it:', T`1 - \Phi(${F(a.value * Math.sqrt(n.value) / s.value, 2)}) = ${P(v, 0)}`],
        ['A result says little within a few years. The duty of care is therefore measured on the documented process, on the basis of what was known at the time.', null],
      ]);
    }
    upd();
  }

  function vizGen(root) {
    const f = frame(root, 'Impartiality: retirees and the young', 'A pension fund with assets of 100. The retirees receive a fixed benefit first, the young what remains in 20 years.');
    const w = slider(f.ctr, { label: 'Share of equities', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Benefits per year', min: 2, max: 9, step: 0.25, value: 5, format: n2 }, upd);
    let Z = null;
    function upd() {
      if (!Z) { const R = rng(41); Z = Array.from({ length: 800 }, () => Array.from({ length: 20 }, () => normal(R))); }
      const sim = q => { let fail = 0, L = []; Z.forEach(z => { let v = 100, bad = false; for (let t = 0; t < 20; t++) { v = v * Math.max(0.1, 1 + 0.02 + 0.045 * q + (0.03 + 0.14 * q) * z[t]) - b.value; if (v <= 0) { bad = true; v = 0; break; } } if (bad) fail++; L.push(v); }); L.sort((x, y) => x - y); return [fail / 800, L[400]]; };
      const X = linspace(0, 1, 10), S = X.map(sim), c = sim(w.value), mx = Math.max(...S.map(q => q[1]), 10);
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Share of equities', format: p0 }, y: { domain: [0, 1.02], label: 'Relative scale', format: p0 }, legend: [{ label: 'risk that benefits run out', color: C2 }, { label: 'what remains for the young (100% = ' + n0(mx) + ')', color: C1 }], series: [{ type: 'line', data: X.map((x, i) => [x, S[i][0]]), color: C2, width: 3 }, { type: 'line', data: X.map((x, i) => [x, S[i][1] / mx]), color: C1, width: 3 }, { type: 'vline', value: w.value, color: MUTED, dash: true }] });
      f.out.innerHTML = `<span>Benefits run out: <b>${p1(c[0])}</b></span><span>Median remaining after 20 years: <b>${n0(c[1])}</b></span>`;
      explain(f.calc, [
        ['Expected return with the chosen share:', T`2\% + 4.5\%\cdot ${F(w.value, 2)} = ${P(0.02 + 0.045 * w.value, 1)}`],
        ['Volatility (simplified):', T`3\% + 14\%\cdot ${F(w.value, 2)} = ${P(0.03 + 0.14 * w.value, 1)}`],
        ['800 simulated futures: in how many of them did the money run out, and what remains in the middle one? (simulated)', T`${P(c[0], 1)},\quad ${F(c[1], 0)}`],
        ['No choice is best for both. Impartiality does not mean equal treatment in everything, but that both interests were weighed, in writing.', null],
      ]);
    }
    upd();
  }

  const vizDuty = root => caseLab(root, 'Which duty is violated?', '', [
    ['The adviser recommends the bank’s own fund, although a cheaper equivalent is on the list.', 0, '', 'Loyalty: own interest first.'],
    ['The trustee signed the purchase of a private fund after reading its brochure.', 1, '', 'Care: no due diligence.'],
    ['70% of the pension fund is in the shares of the sponsoring company.', 2, '', 'Diversification: avoidable risk.'],
    ['To please current retirees, the board raises benefits that only the young will have to finance.', 3, '', 'Impartiality between beneficiaries.'],
    ['The manager gives the better half of an allocation to the account paying a performance fee.', 0, '', 'Loyalty: fair treatment of clients.'],
    ['The model’s results were not checked, and the committee’s minutes give no reason for the decision.', 1, '', 'Care: undocumented process.'],
    ['The fund holds twelve funds, but all of them lend to the same industry.', 2, '', 'Many names are not diversification.'],
  ], ['Loyalty', 'Care', 'Diversification', 'Impartiality']);

  const vizLayer = root => caseLab(root, 'Which purpose of the industry?', '', [
    ['Growth of society’s wealth and well-being.', 0, '', 'Fundamental.'],
    ['Savings reach the factory that needs capital.', 1, '', 'Intrinsic: allocation of capital.'],
    ['A teacher’s pension is invested and protected.', 2, '', 'Core: wealth and risk management for savers.'],
    ['A good salary and career for analysts.', 3, '', 'Collateral: only as a by-product.'],
    ['A company collects more assets so that bonuses can be higher, although the strategy has no more capacity.', 3, '', 'The collateral purpose overtook the core one.'],
  ], ['Fundamental', 'Intrinsic', 'Core', 'Collateral']);

  KT.chapter({
    id: 'caia1eth/trust', level: 'C1',
    kicker: 'CAIA Level I · Ethical Principles · New chapter',
    title: 'Professionalism and Fiduciary Duty',
    lead: 'Why is a precise contract not enough between investor and manager? What more does a fiduciary owe than a seller? We calculate the price of a “suitable” recommendation, show why a performance fee invites risk, and learn to judge the process, not the result.',
    tex: T`\text{act as the beneficiary would ask, if they knew } \htmlClass{c-beta}{\text{all that you know}}`,
    legend: [['c-beta', 'information asymmetry, the source of the duty']],
    story: [
      ['ft-care', '<path d="M60 6 L104 18 V34 Q104 50 60 60 Q16 50 16 34 V18 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M40 32 L54 45 L82 20" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Loyalty and care', 'Four duties of a fiduciary'],
      ['ft-conf', '<path d="M14 32 H50 M106 32 H70" stroke="currentColor" stroke-width="6"/><path d="M40 20 L52 32 L40 44 M80 20 L68 32 L80 44" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Conflicts of interest', 'Fee as an option'],
      ['ft-code', '<rect x="32" y="6" width="56" height="52" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 20 H76 M44 32 H76 M44 44 H64" stroke="var(--hero-accent)" stroke-width="5"/>', 'Purpose and profession', 'What is the industry for?'],
      ['ft-case', '<path d="M60 8 V54 M24 18 H96 M24 18 L12 40 H36 Z M96 18 L84 40 H108 Z M44 56 H76" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="12" r="5" fill="var(--hero-accent)"/>', 'Practice cases', 'How to judge a case'],
    ],
    secs: [
      ['ft-theory', 'Theory', 'Theory: why trust needs a duty', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Principal and agent</b><p>The principal (investor) entrusts the decision; the agent (manager) knows more and has own interests.</p></div>
<div><b>Information asymmetry</b><p>One party knows something the other does not see.</p></div>
<div><b>Moral hazard</b><p>After the contract the agent behaves differently because nobody sees it.</p></div>
<div><b>Adverse selection</b><p>Before the contract, inferior quality applies with a greater chance.</p></div>
<div><b>Fiduciary duty</b><p>Legal obligation to follow the beneficiary’s interest.</p></div>
<div><b>Asset owner</b><p>Institution that manages wealth for beneficiaries: pension fund, foundation.</p></div>
<div><b>Stewardship</b><p>Responsible exercise of ownership.</p></div>
<div><b>Profession</b><p>Expertise + public interest + self-regulation.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Knights leaving for the crusades transferred their land to a friend, to be managed for the family. Under the law the friend became the owner, and sometimes failed to return it. The Lord Chancellor’s court then ruled by conscience: whoever received property for another’s benefit may not use it for themselves. This is the origin of the trust. In 1830 a judge in Boston (Harvard College v. Amory) added the standard of care: a trustee should act like people of prudence managing their own affairs, “considering the probable income as well as the probable safety of the capital”. Not the result but the conduct is to be judged. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>If the investor could see everything, a precise contract would be enough. But the contract is <b>incomplete</b>: not every situation can be described in advance, and actions cannot be observed. Fiduciary duty fills this gap with a general standard: <b>act as the beneficiary would ask, if they knew all that you know.</b> Incentive fees alone do not solve it, since they share the profit but not the loss.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The interests of beneficiaries can be identified.</b> In a pension fund retirees want safety, the young want growth. If interests differ, impartiality decides.</p>
<p><b>2. Care can be measured on the process.</b> Otherwise every loss would be a breach. Therefore decisions are documented with the data known at the time.</p>
<p><b>3. Disclosure helps.</b> Only if the client understands it and can act on it.</p>
<p><b>4. The law sets the minimum.</b> It differs between countries and changes with time; the duty of a professional is broader.</p>
</div>`],
      ['ft-care', 'Loyalty, care', 'Duties of loyalty and care', T`
<deal chain>
<table class="t"><tr><th>Duty</th><th>What does it require?</th><th>Typical violation</th></tr>
<tr><td><b>Loyalty</b></td><td>the client’s interest comes first</td><td>own product instead of a better one</td></tr>
<tr><td><b>Prudence and care</b></td><td>professional, documented procedure</td><td>investment without due diligence</td></tr>
<tr><td><b>Diversification</b></td><td>reducing avoidable risk</td><td>excessive concentration</td></tr>
<tr><td><b>Impartiality</b></td><td>fair treatment of all beneficiaries</td><td>favouring today’s retirees over the young</td></tr></table>
<viz duty>
<viz fee>
<table class="t"><tr><th></th><th>Suitability</th><th>Fiduciary standard</th></tr>
<tr><td>Question</td><td>Does the product fit the client?</td><td>Is it in the client’s best interest?</td></tr>
<tr><td>More expensive, but suitable</td><td>acceptable</td><td>not acceptable without a reason</td></tr>
<tr><td>Conflict of interest</td><td>often disclosure is enough</td><td>avoid; if not possible, disclose and manage</td></tr></table>
<viz gen>`],
      ['ft-conf', 'Conflicts', 'Conflicts of interest', T`
<viz opt>
<p>With the starting numbers the bold strategy is worth 2.5 times as much to the manager, whereas the investors expect 5.4 less. Hence risk budget, high-water mark, clawback, and above all the <b>manager’s own investment</b>.</p>
<table class="t"><tr><th>Conflict</th><th>Handling</th></tr>
<tr><td>firm – client: commission, own product</td><td>avoid, pass on the commission, disclose</td></tr>
<tr><td>client – client: allocation of scarce opportunities</td><td>written allocation rule, before the trade</td></tr>
<tr><td>employee – client: private trading</td><td>permission, blackout period, reporting</td></tr>
<tr><td>valuation – fee: own assets valued by the manager</td><td>independent valuer</td></tr>
<tr><td>gifts, donations (pay-to-play)</td><td>limit, ban, register</td></tr></table>
<p><b>Order of steps:</b> recognise → avoid → if this is not possible, disclose in plain language → manage (rule, separation, independent control) → record. Disclosure does not absolve from a conflict that could have been avoided.</p>`],
      ['ft-code', 'Purpose', 'Purpose, profession and values', T`
<viz layer>
<table class="t"><tr><th>Purpose of the investment industry</th><th>Content</th></tr>
<tr><td><b>Fundamental</b></td><td>increase of society’s wealth and well-being</td></tr>
<tr><td><b>Intrinsic</b></td><td>getting capital to where it is needed</td></tr>
<tr><td><b>Core</b></td><td>wealth and risk management for end savers</td></tr>
<tr><td><b>Collateral</b></td><td>jobs, opportunity and income for those in the industry</td></tr></table>
<p>The order is the point: the collateral purpose may not overtake the others. An organisation living on fees is tempted to do exactly that.</p>
<p><b>Asset owners</b> work in a fiduciary role with delegated responsibility, have a sponsoring organisation, a legal and social mandate, and future payments tied to a mission; they pair a <b>governance budget</b> (time, expertise, decision-making capacity) with a <b>risk budget</b>. <b>Value creation</b> has two sources: wealth and risk management, and stewardship. Sustainability (in the Brundtland sense): meeting today’s needs without preventing future generations from meeting theirs.</p>
<table class="t"><tr><th>Five values of a genuine fiduciary</th><th></th></tr>
<tr><td>1</td><td>ethical and professional conduct</td></tr>
<tr><td>2</td><td>partnership</td></tr>
<tr><td>3</td><td>client first</td></tr>
<tr><td>4</td><td>transparency, fairness, accountability</td></tr>
<tr><td>5</td><td>public responsibility</td></tr></table>
<p><b>Trust = credibility + good communication + competence.</b> Culture works through three channels: common values (less uncertainty), attention directed to what matters, better communication inside and outside.</p>`],
      ['ft-case', 'Cases', 'Judging a case', T`
<viz luck>
<p><b>Frame for an answer:</b></p>
<ol>
<li>Who are the parties, and who is the beneficiary?</li>
<li>Which duty is concerned: loyalty, care, diversification, impartiality?</li>
<li>Which fact violates or meets it? Quote it.</li>
<li>What should have been done?</li>
<li>How can it be prevented next time?</li>
</ol>
<div class="assume">
<p><b>Case A: the good result.</b> A trustee invests a third of a foundation’s money in a friend’s start-up without due diligence. It triples. <i>Judgement:</i> breach of care, diversification and possibly loyalty. The profit does not remedy it.</p>
<p><b>Case B: the bad result.</b> After four months of due diligence and in accordance with its policy, a pension fund commits 2% to a fund that loses half its value. <i>Judgement:</i> no breach. The risk was known, documented, limited.</p>
<p><b>Case C: the discount.</b> Because of a large total, the manager receives a fee rebate from a fund and keeps it. The contract mentions this on page 48. <i>Judgement:</i> disclosure formally happened, but not in an understandable way; loyalty requires that the rebate benefit the clients.</p>
<p><b>Case D: the silent committee.</b> A member of the investment committee does not understand the strategy, but votes yes. <i>Judgement:</i> care requires asking, or using an expert; ignorance is no excuse.</p>
</div>
<p>Related CFA material: <a href="#/cfa1eth/apply">Ethics application</a>, <a href="#/cfa1eth27/code">Code of ethics (2027)</a>.</p>`],
      ['ft-prac', 'In practice', 'How is it done in practice? A conflict before the committee', T`
<ol class="steps">
<li><b>The situation</b><span class="who">investment officer</span><p>A pension fund selects a private credit manager. The officer’s sibling works at one of the three finalists.</p></li>
<li><b>Recognition</b><p>The situation itself must be reported, whether or not the officer is influenced.</p></li>
<li><b>Avoidance</b><span class="who">compliance</span><p>The officer withdraws from the selection; a colleague takes over, files are locked.</p></li>
<li><b>Criteria in advance</b><p>Weights set before opening the offers: team 30, process 25, fee 20, risk 15, reporting 10.</p></li>
<li><b>Due diligence</b><p>Six weeks; references also from those who left; independent operational review.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>The relative’s firm comes second by 3 points. Minutes record scores, arguments, the dissenting opinion.</p></li>
<li><b>Disclosure</b><p>The conflict and its handling appear in the annual report to members.</p></li>
<li><b>Lesson</b><p>From now on every tender begins with a declaration of interests.</p></li>
</ol>`],
    ],
    deals: { chain: { w: 740, h: 270, aria: 'Chain of trust from the saver to the company', nodes: { S: { x: 95, y: 65, label: 'Beneficiary', sub: 'saver, retiree', kind: 'me', w: 130 }, O: { x: 370, y: 65, label: 'Asset owner', sub: 'pension fund', kind: 'bank', w: 140 }, M: { x: 645, y: 65, label: 'Manager', sub: 'chooses investments', kind: 'mkt', w: 140 }, A: { x: 370, y: 200, label: 'Adviser', sub: 'consultant, valuer', kind: 'mkt', w: 140 } }, edges: [{ from: 'S', to: 'O', label: 'money, trust', color: 'c1', lane: 1 }, { from: 'O', to: 'S', label: 'loyalty, care', color: 'c3', lane: 1 }, { from: 'O', to: 'M', label: 'mandate', color: 'c1', lane: 1 }, { from: 'M', to: 'O', label: 'reports', color: 'c3', lane: 1 }, { from: 'A', to: 'O', label: 'advice', color: 'c4', dash: true }], caption: 'Each arrow to the right delegates a decision; responsibility for selection and supervision remains with the one who delegates.' } },
    viz: { duty: vizDuty, fee: vizFee, gen: vizGen, opt: vizOpt, layer: vizLayer, luck: vizLuck },
    qa: [
      ['What is the difference between suitability and the fiduciary standard?', 'Suitability requires that the product fit the client. The fiduciary standard is stricter: the client’s interest must be put before one’s own, and conflicts of interest must be avoided or disclosed and managed. A more expensive but suitable product may meet the first but not the second.', ['fits the client', 'best interest', 'conflicts']],
      ['Why is care judged by the process rather than the result?', 'Chance has a large part in returns: a good decision can end in a loss, a bad one in a profit. Punishing the outcome would make trustees avoid all risk, which harms beneficiaries. A documented process shows whether the decision was reasonable on the information then available.', ['role of chance', 'avoiding all risk', 'documentation']],
      ['Why is a performance fee not enough to align interests?', 'It is asymmetric: the manager shares profits but not losses. Its payoff resembles a call option, whose value increases with volatility, so on its own it encourages risk-taking. A substantial own investment, a risk budget, a high-water mark and clawback are needed as well.', ['asymmetry', 'call option', 'own investment']],
      ['Describe the four layers of the purpose of the investment industry.', 'Fundamental: increasing the wealth and well-being of society. Intrinsic: allocating capital to where it is needed. Core: managing wealth and risk for end savers. Collateral: jobs and income for those working in the industry. The last can only follow from fulfilling the others and must not displace them.', ['fundamental', 'intrinsic', 'core', 'collateral']],
      ['Does disclosure resolve a conflict of interest?', 'Not by itself. First the conflict should be avoided; if that is impossible, it must be disclosed clearly and in time, and managed by rules, separation and independent control. The client must understand its significance and be able to act; fine print does not meet this.', ['avoid first', 'understandable', 'manage and record']],
    ],
    probs: [
      ['Fee as a question of loyalty', 'Gross return 6%, amount 500,000, 25 years. Fees 1.6% and 0.4%. Difference in final value?', [
        ['Expensive', T`$$500{,}000\cdot 1.044^{25} = 1{,}467{,}000$$`],
        ['Cheap', T`$$500{,}000\cdot 1.056^{25} = 1{,}952{,}000$$`],
        ['Difference', T`$$485{,}000:\ 97\%\ \text{of the original amount}$$`]]],
      ['Incentive to take risk', 'Performance fee 20%. Safe result +8; bold +40 or −30 with equal chances. Expected fee and expected net result of investors in each case?', [
        ['Safe', T`$$\text{fee } 1.6;\ \text{investors } 6.4$$`],
        ['Bold, fee', T`$$0.5\cdot 0.2\cdot 40 = 4.0$$`],
        ['Bold, investors', T`$$5 - 4 = 1.0$$`]]],
      ['Own investment', 'In the previous problem the manager owns a share c of the fund, and pays no fee on it. From what c does the manager prefer the safe strategy?', [
        ['Safe', T`$$1.6(1 - c) + 8c$$`],
        ['Bold', T`$$4.0(1 - c) + 5c$$`],
        ['Equality', T`$$3c = 2.4(1 - c)\ \Rightarrow\ c = 44\%$$`],
        ['Meaning', 'such a fee needs a very large own stake or a separate risk limit']]],
      ['Pro rata allocation', 'A manager receives 300,000 shares of a sought-after issue. Orders: A 450,000, B 250,000, C 50,000. Allocation?', [
        ['Ratio', T`$$300/750 = 40\%$$`],
        ['Shares', T`$$A = 180{,}000,\ B = 100{,}000,\ C = 20{,}000$$`]]],
      ['How long until skill shows?', 'Advantage 1.5% a year, volatility of the difference 6%. After how many years is the t-value of the average equal to 2?', [
        ['Condition', T`$$\frac{1.5\cdot\sqrt{N}}{6} = 2$$`],
        ['Years', T`$$N = 8^2 = 64$$`]]],
    ],
    mcq: [
      ['Fiduciary duty is needed mainly because:', ['contracts are incomplete and actions cannot be fully observed', 'investors dislike contracts', 'returns are guaranteed', 'fees are prohibited'], 0, 'No contract foresees every situation and the client cannot look over the adviser’s shoulder. The duty fills this gap.'],
      ['The duty of loyalty means:', ['the client’s interest precedes one’s own', 'staying with the same employer', 'avoiding all losses', 'keeping the same portfolio'], 0, 'Loyalty concerns the interest of the client. It neither forbids changing jobs nor guarantees results.'],
      ['An adviser recommends a suitable but more expensive in-house fund because of commission. Violated:', ['loyalty', 'diversification', 'impartiality', 'nothing under a fiduciary standard'], 0, '“Suitable” is not enough for a fiduciary; the best option for the client is required. The commission influenced the recommendation.'],
      ['Behaviour changing after the contract because it cannot be observed is:', ['moral hazard', 'adverse selection', 'stewardship', 'self-regulation'], 0, 'Hidden behaviour after the contract is moral hazard. Hidden characteristics before the contract are adverse selection.'],
      ['Weighing the interests of retirees against young members concerns:', ['impartiality', 'confidentiality', 'loyalty to the sponsor', 'liquidity'], 0, 'Several groups of beneficiaries have different interests, and none may be favoured without a reason.'],
      ['The core purpose of the investment industry:', ['wealth and risk management for end savers', 'income for employees', 'maximising assets under management', 'trading volume'], 0, 'Savings are to be increased and risks managed. Volume and assets are means or side effects.'],
      ['The payoff of a performance fee without loss sharing resembles:', ['a call option', 'a bond', 'a short put', 'a forward'], 0, 'The manager takes part in gains but not in losses, so more risk may pay for them.'],
      ['A documented, careful decision ends in a loss. This is:', ['not in itself a breach of duty', 'always a breach of care', 'a breach of loyalty', 'a criminal offence'], 0, 'Care is measured by the process at the time of the decision. Losses occur with good decisions too.'],
      ['Correct first step when a conflict of interest is recognised:', ['avoid it if possible', 'disclose it a year later', 'ignore it if harmless', 'ask for a higher fee'], 0, 'The order is: avoid, then manage, then disclose. A higher fee would only worsen the problem.'],
      ['A profession differs from a business in:', ['public interest and self-regulation', 'making a profit', 'having clients', 'advertising'], 0, 'Every business has clients and wants to earn. A profession in addition serves the public and imposes standards on itself.'],
      ['The governance budget of an asset owner means:', ['time, expertise and decision-making capacity', 'salaries of the board only', 'expected return', 'the tracking error limit'], 0, 'It limits which strategies one can sensibly use. Complex investments with little time and knowledge are a typical mistake.'],
      ['Which best restores the symmetry of interests in a fund?', ['substantial own investment by the manager', 'a higher performance fee', 'less frequent reports', 'a longer brochure'], 0, 'Whoever loses their own money behaves more like the investors. A higher performance fee would increase the asymmetry.'],
    ],
    sum: {
      formulas: [['trust', 'credibility + communication + competence', ''], ['profession', 'expertise + public interest + self-regulation', ''], ['conflict', 'recognise → avoid → disclose → manage → record', ''], ['fee', T`$k\cdot\max(\text{gain}, 0)$`, 'call option']],
      mistakes: [['Loss = breach of duty.', 'The process counts.'], ['Disclosed = resolved.', 'First avoid, then manage.'], ['Suitable = best interest.', 'The fiduciary standard is stricter.'], ['Lawful = ethical.', 'Law is the minimum.']],
      terms: [['beneficiary', 'person for whose benefit wealth is managed'], ['trustee', 'person who manages property for others'], ['pay-to-play', 'payment for being given a mandate'], ['clawback', 'return of fees already paid'], ['delegation', 'transferring a task, not the responsibility'], ['prudent', 'careful as an expert would be']],
      goals: [['Duty of loyalty and care', '<a href="#ft-care">Part 1</a>, T1–T2, P1'], ['Conflicts of interest', '<a href="#ft-conf">Part 2</a>, T3, T5, P2–P4'], ['Codes and standards', '<a href="#ft-code">Part 3</a>, T4'], ['Practice cases', '<a href="#ft-case">Part 4</a>, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from the published learning objectives, public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia1da/crypto">Allocating to Crypto Assets</a>. Next: <a href="#/caia1eth/principles">The Eight CAIA Principles</a>.',
    },
    defs: { k: ['Performance fee rate', ''], c: ['Manager’s own share in the fund', ''], N: ['Number of years', ''] },
    symbols: [['k', 'k'], ['c', 'c'], ['N', 'N']],
    terms: [['high-water mark', 'Performance fee only above the previous highest value.'], ['blackout period', 'Time in which private trading is forbidden.'], ['due diligence', 'Thorough examination before a decision.'], ['self-regulation', 'The profession sets and enforces its own rules.'], ['governance budget', 'Time, expertise and decision-making capacity available.'], ['mandate', 'Assignment to manage money under given conditions.']],
  });
})();
