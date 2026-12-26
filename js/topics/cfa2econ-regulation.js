/* CFA Level II · Economics · Economics of Regulation (supplementary: not in the 2026 and 2027 curricula)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace, band, normCdf } = KT.tools;

  function vizExt(root) {
    const f = frame(root, 'The bill paid by somebody else', 'A factory pollutes a river. The market only sees its own costs. How large a tax makes it pay the whole bill?');
    const d = slider(f.ctr, { label: 'Damage to others per unit', min: 0, max: 40, step: 1, value: 20, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Tax per unit', min: 0, max: 40, step: 1, value: 0, format: n0 }, upd);
    function upd() {
      const D = q => 100 - q, S = q => 20 + q, q0 = 40, qt = Math.max(0, (80 - t.value) / 2), qs = (80 - d.value) / 2, loss = (qt - qs) ** 2, lo = Math.min(qt, qs), hi = Math.max(qt, qs);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 60], label: 'Quantity', format: n0 }, y: { domain: [0, 120], label: 'Price, cost', format: n0 }, legend: [{ label: 'demand', color: C1 }, { label: 'own cost of the producer', color: C3 }, { label: 'cost of the whole society', color: C2 }], series: [...(hi - lo > 0.1 ? [KT.tools.band([lo, hi], q => Math.min(D(q), S(q) + d.value), q => Math.max(D(q), S(q) + d.value), C2, 0.3)] : []), { type: 'line', data: [0, 60].map(q => [q, D(q)]), color: C1, width: 3 }, { type: 'line', data: [0, 60].map(q => [q, S(q)]), color: C3, width: 3 }, { type: 'line', data: [0, 60].map(q => [q, S(q) + d.value]), color: C2, width: 3 }, { type: 'points', data: [[qt, D(qt)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Quantity on the market: <b>${n0(qt)}</b></span><span>Best for society: <b>${n0(qs)}</b></span><span>Loss of society: <b>${n0(loss)}</b></span><span>Tax revenue: <b>${n0(t.value * qt)}</b></span>`;
      explain(f.calc, [
        ['Demand: 100 − q. Own cost: 20 + q. With the tax the equilibrium:', T`100 - q = 20 + q + ${t.value}\ \Rightarrow\ q = ${F(qt, 1)}`],
        ['If damage is also counted:', T`100 - q = 20 + q + ${d.value}\ \Rightarrow\ q = ${F(qs, 1)}`],
        ['Loss: triangle between the two quantities.', T`\tfrac12\cdot ${FP(qt - qs, 1)}\cdot 2\cdot ${FP(qt - qs, 1)} = ${F(loss, 0)}`],
        ['The best tax is equal to the damage: this makes an external cost the producer’s own. Too high a tax also causes a loss, because useful production is lost.', null],
      ]);
    }
    upd();
  }

  function vizCB(root) {
    const f = frame(root, 'Is this rule worth it?', 'Yearly costs and benefits of a new reporting rule in millions, for ten years at 5%. Direct costs are easy to estimate, indirect ones are not.');
    const c = slider(f.ctr, { label: 'Direct yearly cost of companies', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Indirect cost (delays, fewer new products)', min: 0, max: 100, step: 5, value: 25, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Benefit for investors', min: 0, max: 200, step: 5, value: 80, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Of which benefit of the companies themselves', min: 0, max: 100, step: 5, value: 15, format: n0 }, upd);
    function upd() {
      const a = (1 - 1.05 ** -10) / 0.05, net = b.value - c.value - i.value, nb = c.value + i.value - p.value, M = Math.max(b.value, c.value + i.value, 1);
      f.plot.innerHTML = bars([{ label: 'Total benefit', w: b.value / M * 100, color: C3, text: n0(b.value) }, { label: 'Direct cost', w: c.value / M * 100, color: C2, text: n0(c.value) }, { label: 'Indirect cost', off: c.value / M * 100, w: i.value / M * 100, color: C4, text: n0(i.value) }, { label: 'Net burden of the companies', w: Math.max(0, nb) / M * 100, color: C1, text: n0(nb) }]);
      f.out.innerHTML = `<span>Net benefit of society: <b>${n0(net)}</b> a year, present value <b>${n0(net * a)}</b></span><span>${net > 0 ? 'Worth introducing' : 'Costs more than it brings'}</span>`;
      explain(f.calc, [
        ['Regulatory burden and net burden of the companies:', T`${c.value} + ${i.value} = ${c.value + i.value},\qquad ${c.value + i.value} - ${p.value} = ${nb}`],
        ['Net yearly benefit of society:', T`${b.value} - ${c.value + i.value} = ${net}`],
        ['Present value for ten years:', T`${net}\cdot\frac{1 - 1.05^{-10}}{0.05} = ${F(net * a, 0)}`],
        ['The indirect cost is only visible afterwards. A sunset clause therefore prescribes that the rule lapses after a few years unless a new analysis confirms it.', null],
      ]);
    }
    upd();
  }

  function vizRab(root) {
    const f = frame(root, 'Value of a regulated network', 'For an electricity grid the authority sets the permitted return on the asset base. What is the company worth compared with its assets, if we expect the rules to be reviewed?');
    const r = slider(f.ctr, { label: 'Permitted return', min: 0.02, max: 0.1, step: 0.0025, value: 0.06, format: p2 }, upd);
    const w = slider(f.ctr, { label: 'Cost of capital', min: 0.03, max: 0.09, step: 0.0025, value: 0.05, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years until the review', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const v = (R, N) => 100 * (1 + (R - w.value) * (1 - (1 + w.value) ** -N) / w.value), q = v(r.value, n.value), G = linspace(0.02, 0.1, 60);
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [0.02, 0.1], label: 'Permitted return', format: p0 }, y: { domain: [40, 180], label: 'Value (asset base = 100)', format: n0 }, legend: [{ label: 'until the review only', color: C1 }, { label: 'if it lasted for ever', color: MUTED }], series: [{ type: 'hline', value: 100, color: C4 }, { type: 'line', data: G.map(x => [x, 100 * x / w.value]).filter(z => z[1] >= 40 && z[1] <= 180), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: G.map(x => [x, v(x, n.value)]).filter(z => z[1] >= 40 && z[1] <= 180), color: C1, width: 3 }, { type: 'points', data: [[r.value, Math.max(40, Math.min(180, q))]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Value: <b>${n1(q)}</b></span><span>${r.value > w.value ? 'Premium above the assets' : r.value < w.value ? 'Discount below the assets' : 'Just the value of the assets'}</span><span>If the premium lasted for ever: <b>${n0(100 * r.value / w.value)}</b></span>`;
      explain(f.calc, [
        ['Extra return a year:', T`100\cdot(${P(r.value, 2)} - ${P(w.value, 2)}) = ${F(100 * (r.value - w.value), 2)}`],
        ['Present value until the review; afterwards we assume that the permitted return equals the cost of capital:', T`100 + ${FP(100 * (r.value - w.value), 2)}\cdot\frac{1 - ${F(1 + w.value, 4)}^{-${n.value}}}{${F(w.value, 4)}} = ${F(q, 1)}`],
        ['This is why a sentence of the regulator may move the share price more than a whole year’s results.', null],
      ]);
    }
    upd();
  }

  const O = ['Regulatory capture', 'Regulatory competition', 'Regulatory arbitrage', 'Informational friction'];
  const vizTerm = root => caseLab(root, 'What is going on here?', 'Choose the concept that fits best.', [
    ['A country lowers the capital requirement of funds so that they move there from the neighbouring one.', 1, '', 'Regulators compete for business.'],
    ['The head of the aviation authority came from an airline, and is expected to return there. The new safety rule was written by the lawyers of the airlines.', 0, '', 'The regulated influence the regulator.'],
    ['A bank calls a loan a “sale with a repurchase agreement”, because then less capital is required.', 2, '', 'Exploiting the difference between substance and wording.'],
    ['Those insured know their own habits, the insurer does not, so the price is wrong.', 3, '', 'Information asymmetry, adverse selection.'],
    ['Taxi companies demand a strict licence fee for everyone, themselves included.', 0, '', 'The fee keeps new competitors out: the industry benefits from the rule.'],
    ['A technology company registers its profit where the tax is 5%.', 2, '', 'Choice between jurisdictions.'],
    ['After deposit insurance the bank takes larger risks.', 3, '', 'Moral hazard: a consequence of information asymmetry.'],
  ], O);

  const O2 = ['Statute', 'Administrative regulation', 'Judicial law', 'Rule of a self-regulatory body'];
  const vizWho = root => caseLab(root, 'Who made the rule?', 'Classify the rule by its source.', [
    ['Parliament passes a law on competition.', 0, '', 'Law made by the legislature.'],
    ['The financial supervisor issues a decree on the reporting of funds.', 1, '', 'Rule of an authority or independent regulator.'],
    ['A court decides that a certain sales practice is misleading, and from then on others are judged by this too.', 2, '', 'Precedent.'],
    ['The association of brokers prescribes an exam for its members.', 3, '', 'If the state recognises it and gives it authority, it is a self-regulating organisation (SRO).'],
    ['The central bank sets a reserve requirement for banks.', 1, '', ''],
  ], O2);

  KT.chapter({
    id: 'cfa2econ/regulation', level: 'II',
    kicker: 'CFA Level II · Economics · Supplementary',
    title: 'Economics of Regulation',
    lead: 'A single paragraph may be worth more to a company than ten years of good management, or may ruin it overnight. This chapter asks when regulation is needed at all, who writes it and in whose interest, how its cost can be measured, and how an analyst builds it into the value of a company.',
    tex: T`\text{net burden} = \htmlClass{c-prem}{\text{cost of compliance}} - \htmlClass{c-beta}{\text{benefit for the regulated}}`,
    legend: [['c-prem', 'direct and indirect'], ['c-beta', 'for example fewer competitors, more trust']],
    story: [
      ['re-why', '<path d="M18 56 V30 L38 18 V30 L58 18 V30 L78 18 V56 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M88 14 C96 6 104 14 98 22 C108 22 110 34 100 36" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Why regulate?', 'The bill of others'],
      ['re-who', '<path d="M60 8 L104 24 H16 Z M24 28 V50 M46 28 V50 M74 28 V50 M96 28 V50 M14 54 H106" fill="none" stroke="currentColor" stroke-width="3"/>', 'Who makes the rules?', 'State, court, profession'],
      ['re-side', '<circle cx="42" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="74" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Side effects', 'Capture, competition, arbitrage'],
      ['re-cost', '<path d="M60 10 V54 M40 56 H80 M24 18 H96" stroke="currentColor" stroke-width="3"/><path d="M14 34 A10 10 0 0 0 34 34 Z" fill="currentColor"/><path d="M86 42 A10 10 0 0 0 106 42 Z" fill="var(--hero-accent)"/>', 'Costs and value', 'What is it worth?'],
    ],
    secs: [
      ['re-theory', 'Theory', 'Theory: when the market does not give the right answer', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Externality</b><p>An effect on others that is not included in the price.</p></div>
<div><b>Public good</b><p>Nobody can be excluded from it, and use by one does not reduce that of others: public safety.</p></div>
<div><b>Information asymmetry</b><p>One party knows more than the other.</p></div>
<div><b>Adverse selection</b><p>Those with a bad risk come first.</p></div>
<div><b>Moral hazard</b><p>Whoever is protected from the consequences becomes careless.</p></div>
<div><b>Prudential supervision</b><p>Supervision of institutions in order to protect the whole system.</p></div>
<div><b>Self-regulating organisation (SRO)</b><p>Professional body with authority given by the state.</p></div>
<div><b>Sunset clause</b><p>The rule lapses unless it is confirmed after a new analysis.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1920 <b>Arthur Pigou</b> wrote about locomotives whose sparks set the fields beside the railway on fire: the railway did not pay for this, so there were more trains than would have been right. His proposal, a tax as large as the damage, is behind today’s carbon taxes. In 1971 <b>George Stigler</b> asked an unpleasant question: why do industries often <i>ask</i> for regulation? His answer was that the rule protects them from new competitors. This is the theory of regulatory capture. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two failures, not one</h3>
<p>The market may fail: that is an argument for regulation. But the regulator may fail as well: it may know too little, may be influenced, or may cause more harm than good. The right question is not whether the market is perfect, but which one of the two imperfect solutions is better.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The damage can be measured.</b> The size of the tax depends on this; for climate damage estimates differ tenfold.</p>
<p><b>2. The regulator serves the public interest.</b> The theory of capture questions this.</p>
<p><b>3. Companies do not move away.</b> A strict rule may only relocate the harm.</p>
<p><b>4. The rule keeps up with the world.</b> New technologies are regularly years ahead of it.</p>
</div>`],
      ['re-why', 'Why regulate?', 'Why is regulation needed?', T`
<viz ext>
<table class="t"><tr><th>Area</th><th>Purpose</th><th>Example</th></tr>
<tr><td><b>Commerce</b></td><td>contracts can be enforced, ownership is safe</td><td>company law, bankruptcy law, data protection, intellectual property</td></tr>
<tr><td><b>Securities markets</b></td><td>investor protection, confidence, less agency conflict</td><td>disclosure, protection of small investors</td></tr>
<tr><td><b>Financial institutions</b></td><td>the collapse of one should not drag down the others</td><td>capital requirement, liquidity rules, deposit insurance</td></tr>
<tr><td><b>Competition (antitrust)</b></td><td>no abuse of a dominant position</td><td>blocking mergers; ban on price discrimination, bundling, exclusive dealing</td></tr></table>
<p>For large international mergers several authorities have to agree, and any one of them may say no. An analyst estimates the probability of this too.</p>`],
      ['re-who', 'Who makes the rules?', 'Who makes the rules?', T`
<viz who>
<deal chain>
<table class="t"><tr><th>Independent regulator</th><th>Not dependent on state funding, often lives on fees. Has authority from the state.</th></tr>
<tr><td><b>Self-regulating organisation (SRO)</b></td><td>Recognised by the state. <b>For:</b> expertise, flexibility, does not cost the state. <b>Against:</b> interested in protecting its members, therefore needs supervision. More common in common-law than in civil-law countries.</td></tr>
<tr><td><b>Self-regulatory body without authority</b></td><td>Represents and disciplines its members, but has no power given by the state.</td></tr>
<tr><td><b>Outside body</b></td><td>Not a regulator, but its rules are referred to: makers of accounting standards.</td></tr></table>`],
      ['re-side', 'Side effects', 'Side effects: capture, competition, arbitrage', T`
<viz term>
<h3>Tools of regulation</h3>
<table class="t"><tr><th>Tool</th><th>Example</th><th>When is it good?</th></tr>
<tr><td><b>Price mechanism</b></td><td>tax, subsidy, tradable emission permits</td><td>if it does not matter who reduces, only by how much in total</td></tr>
<tr><td><b>Restriction or obligation</b></td><td>ban on insider trading, compulsory capital</td><td>if any occurrence is harmful</td></tr>
<tr><td><b>Public good or financing</b></td><td>building roads, supporting research, loan guarantees</td><td>if private actors would do too little</td></tr></table>
<p>The effectiveness of a sanction depends on whom it hits. A fine on the company punishes the shareholders, who often were the victims themselves. Punishing the responsible managers deters more, but it is difficult to prove.</p>`],
      ['re-cost', 'Costs and value', 'Costs, benefits, and the value of a company', T`
<viz cb>
<viz rab>
<h3>What does the analyst look at?</h3>
<table class="t"><tr><th>Direction</th><th>Example</th></tr>
<tr><td><b>Revenue</b></td><td>price caps, feed-in tariffs for wind power, advertising ban</td></tr>
<tr><td><b>Cost</b></td><td>emission limits, more capital, compliance staff</td></tr>
<tr><td><b>Business risk</b></td><td>rule before an election: uncertain; long contract with the state: more certain</td></tr>
<tr><td><b>Competitors</b></td><td>for a large company a high fixed cost of compliance may be a protective moat</td></tr></table>`],
      ['re-prac', 'In practice', 'How is it done in practice? A draft bill arrives', T`
<ol class="steps">
<li><b>Monday</b><span class="who">news</span><p>Draft: the maximum interest rate on consumer loans would be 20%.</p></li>
<li><b>First look</b><span class="who">bank analyst</span><p>Company A lends 40% of its volume above 20%, company B 5%.</p></li>
<li><b>Probability</b><p>The coalition has a majority, but a similar proposal was watered down two years ago. 60% that it passes, in which case half probably at 25%.</p></li>
<li><b>Effect</b><p>With 20% the profit of A falls by 35%, with 25% by 12%.</p></li>
<li><b>Expected value</b><p>0.3 · 35 + 0.3 · 12 = 14%. The share fell by 22% in the morning.</p></li>
<li><b>Second look</b><p>Two small competitors will certainly leave the market. A may gain customers.</p></li>
<li><b>Note</b><p>“Fallen too much, but the vote is in March. We buy half of what we would like.”</p></li>
</ol>`],
    ],
    deals: {
      chain: { w: 740, h: 170, aria: 'Hierarchy of regulation', nodes: { P: { x: 95, y: 60, label: 'Legislature', sub: 'statutes', kind: 'bank', w: 140 }, R: { x: 290, y: 60, label: 'Regulator', sub: 'administrative rules', kind: 'me', w: 160 }, S: { x: 480, y: 60, label: 'SRO', sub: 'professional rules', kind: 'mkt', w: 145 }, C: { x: 660, y: 60, label: 'Companies', sub: 'compliance', kind: 'mkt', w: 130 } }, edges: [{ from: 'P', to: 'R', color: 'c1' }, { from: 'R', to: 'S', color: 'c1' }, { from: 'S', to: 'C', color: 'c1' }], caption: 'Authority comes from the left. Lobbying, and sometimes regulatory capture, goes in the opposite direction.' },
    },
    viz: { ext: vizExt, who: vizWho, term: vizTerm, cb: vizCB, rab: vizRab },
    qa: [
      ['Why may economic regulation be necessary?', 'Mostly for two reasons: informational frictions and externalities. If one party knows more, adverse selection and moral hazard arise, and the market may shrink or disappear. Externalities and public goods are not included in prices, so too much or too little is produced of them. Regulation tries to correct this, for example by disclosure requirements, taxes or supervision.', ['informational frictions', 'externalities, public goods', 'tools']],
      ['What does regulatory capture mean?', 'The regulated industry acquires influence over its regulator, therefore the rules in the end serve the interest of the industry, for example by keeping out new competitors. It may come from the regulator’s need for expertise from the industry, from the exchange of staff, or from the fact that the industry is more interested in the outcome than dispersed consumers. This is why companies sometimes ask for regulation themselves.', ['influence of the regulated', 'barriers to entry', 'concentrated interest']],
      ['Distinguish regulatory competition and regulatory arbitrage.', 'Regulatory competition takes place between regulators: jurisdictions compete with friendlier rules to attract business. Regulatory arbitrage is done by companies: they exploit the difference between the substance and the interpretation of a rule, or between the rules of two countries. The first may lead to a race to the bottom, against which international cooperation is needed.', ['between regulators', 'by companies', 'race to the bottom']],
      ['Why is the cost–benefit analysis of regulation difficult?', 'Direct costs, such as staff and systems, can be estimated relatively well in advance, but indirect ones, such as delays, innovation not carried out or a changed structure of the market, cannot. The benefits are often diffuse, for example a crisis that did not happen. Therefore it is worth revising them after introduction, which is ensured by a sunset clause.', ['indirect costs', 'diffuse benefit', 'sunset clause']],
      ['How does regulation affect the valuation of a company?', 'It may change revenue (price caps, support), costs (compliance, capital) and risk (uncertainty of rules). In regulated industries the permitted return on the asset base practically determines the value. The effect may also be favourable, if it raises the barriers to entry. The analyst estimates scenarios and their probabilities, and compares them with what is already in the price.', ['revenue, cost, risk', 'barriers to entry', 'scenarios with probabilities']],
    ],
    probs: [
      ['Optimal tax', 'Demand: P = 80 − Q, own marginal cost: 20 + 2Q, damage per unit: 15. Quantity without a tax, optimal quantity and tax?', [
        ['Market', T`$$80 - Q = 20 + 2Q\ \Rightarrow\ Q = 20$$`],
        ['Society', T`$$80 - Q = 35 + 2Q\ \Rightarrow\ Q = 15$$`],
        ['Tax', 'Equal to the damage: 15 per unit. The buyer pays 65 instead of 60, the producer keeps 50.']]],
      ['Net burden', 'The introduction of a rule costs an industry 120 million a year, of which 30 is offset by fewer frauds. Yearly benefit for investors: 70. Net burden, and is the rule worthwhile?', [
        ['Net burden of the industry', T`$$120 - 30 = 90$$`],
        ['Society', T`$$30 + 70 - 120 = -20$$ It costs more than it brings.`]]],
      ['Regulated network', 'Asset base 800, permitted return 7%, cost of capital 6%, review in 4 years, then permitted return = cost of capital. Value?', [
        ['Extra return', T`$$800\cdot 1\% = 8$$`],
        ['Present value', T`$$8\cdot\frac{1 - 1.06^{-4}}{0.06} = 27.7$$`],
        ['Value', T`$$827.7$$ A premium of 3.5%.`]]],
      ['Merger with authorities', 'A bidder offers 50, the share is at 42; without the merger it would be 35. What probability of approval is in the price, disregarding time? What if two authorities decide independently, each with 80%?', [
        ['In the price', T`$$\frac{42 - 35}{50 - 35} = 47\%$$`],
        ['Two authorities', T`$$0.8\cdot 0.8 = 64\%$$`],
        ['Value', T`$$35 + 0.64\cdot 15 = 44.6$$ If we are right, the share is cheap.`]]],
    ],
    vignette: '<p><b>Case.</b> The government of Veria introduces a new authority for pharmacies. Its chair used to run the largest pharmacy chain. The first draft limits the number of new shops. A small competitor moves its internet business to the neighbouring country, which reduced its licence fee for this purpose. According to an analysis the rule costs companies 25 million a year directly; the indirect cost is not known.</p>',
    mcq: [
      ['The draft limiting new shops is best explained by:', ['regulatory capture', 'moral hazard', 'an externality'], 0, 'Protects the existing ones.'],
      ['The reduction of the licence fee by the neighbour is:', ['regulatory competition', 'regulatory arbitrage', 'self-regulation'], 0, 'Between regulators.'],
      ['The competitor moving is an example of:', ['regulatory competition', 'regulatory arbitrage', 'adverse selection'], 1, 'Done by the company.'],
      ['A decree issued by the new authority is:', ['a statute', 'an administrative regulation', 'judicial law'], 1, 'Rules issued by an authority on the basis of a law are administrative regulations. Statutes come from parliament and judicial law from courts.'],
      ['Which should be proposed, because the indirect cost is not known?', ['a sunset clause', 'a higher licence fee', 'self-regulation'], 0, 'Re-examination later.'],
      ['Net regulatory burden equals:', ['cost of compliance minus the private benefit', 'total cost minus the benefit of society', 'fines paid'], 0, 'It takes the view of the company concerned: what compliance costs, less what the rule brings the company itself.'],
      ['Two justifications of regulation:', ['information asymmetry and externalities', 'high profits and low wages', 'inflation and unemployment'], 0, 'Markets fail when one side knows less or when third parties bear costs. Neither high profits nor inflation alone justifies a rule.'],
      ['An SRO differs from a simple professional association in that:', ['it has state recognition and authority', 'it has more members', 'it is not financed by its members'], 0, 'A self-regulatory organisation may set and enforce binding rules under supervision of the state. An ordinary association can only recommend.'],
      ['Best tool if it does not matter who reduces emissions, only the total:', ['a ban', 'tradable permits', 'public provision'], 1, 'Price mechanism.'],
      ['Bank capital requirements are mostly:', ['prudential supervision', 'antitrust regulation', 'dispute resolution'], 0, 'They are intended to keep individual institutions, and so the system, stable. Antitrust law protects competition.'],
      ['The permitted return of a network company is below its cost of capital. Its value compared with its asset base is:', ['higher', 'lower', 'equal'], 1, 'Investments earn less than they cost, so investors pay less than the asset base. A permitted return above the cost of capital would justify a premium.'],
      ['Authorities may block a merger mainly because:', ['of excessive concentration', 'of a high price', 'of foreign owners'], 0, 'Competition law is intended to prevent market power that would harm customers. The price of the deal is a matter for the parties.'],
    ],
    sum: {
      formTitle: 'Which concept, and when?',
      formHead: ['Situation', 'Concept', 'Consequence'],
      formulas: [['others pay the bill', 'externality', 'tax = damage'], ['the regulator serves the industry', 'capture', 'fewer competitors'], ['countries lure companies', 'regulatory competition', 'race to the bottom'], ['a loophole is exploited', 'regulatory arbitrage', 'substance and form differ'], ['cost not known in advance', 'sunset clause', 'new analysis later'], ['permitted return above the cost of capital', 'premium above the asset base', 'only until the review']],
      mistakes: [['Regulation is always bad for a company.', 'It may be a moat.'], ['SRO = outside body.', 'An SRO has authority.'], ['Net burden = total cost.', 'Minus the private benefit.'], ['Optimal pollution is zero.', 'Where the benefit equals the total cost.']],
      terms: [['statute', 'law passed by the legislature'], ['administrative regulation', 'rule of an authority'], ['judicial law', 'decisions of courts'], ['regulatory burden', 'cost of compliance'], ['prudential supervision', 'safety of the system'], ['antitrust', 'protection of competition']],
      goals: [['Rationale of regulation; commerce, finance, antitrust', '<a href="#re-why">Part 1</a>, T1, P1, P4'], ['Classification of rules and regulators; SROs', '<a href="#re-who">Part 2</a>'], ['Interdependence, tools', '<a href="#re-side">Part 3</a>, T2–T3'], ['Costs, benefits, effect on companies', '<a href="#re-cost">Part 4</a>, T4–T5, P2–P3']],
      note: '<b>Not in the 2026 and 2027 curricula.</b> It was in earlier editions, including the 2024 source book. We kept it because regulation appears in many other readings, for example in bank analysis and in ESG.',
    },
    defs: {},
    symbols: [],
    terms: [['marginal cost', 'Cost of one more unit.'], ['common-law', 'Legal system in which court precedents are binding, for example in England.'], ['civil-law', 'Legal system based on written codes.'], ['feed-in tariffs', 'Guaranteed price for renewable electricity.'], ['asset base', 'Value of assets recognised by the authority.'], ['cost of capital', 'Return expected by investors.'], ['moat', 'Lasting protection against competitors.']],
  });
})();
