/* CFA Level II · Corporate Issuers · ESG Considerations in Investment Analysis
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizPyr(root) {
    const f = frame(root, 'Rule everything with a little money', 'A family controls a holding, which controls another, and so on. In each company it needs a majority of votes.');
    const s = slider(f.ctr, { label: 'Stake at each level', min: 0.2, max: 1, step: 0.01, value: 0.51, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Number of levels', min: 1, max: 6, step: 1, value: 3, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Votes per share of the family (others: 1)', min: 1, max: 20, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const cf = s.value ** n.value, v = s.value * d.value / (s.value * d.value + 1 - s.value);
      f.plot.innerHTML = bars([{ label: 'Votes in each company', w: v * 100, color: C1, text: p0(v) }, ...Array.from({ length: n.value }, (_, k) => ({ label: `Share of profit, level ${k + 1}`, w: s.value ** (k + 1) * 100, color: C2, text: p1(s.value ** (k + 1)) }))]);
      f.out.innerHTML = `<span>Control: <b>${v > 0.5 ? 'full' : 'not certain'}</b></span><span>Own money in the lowest company: <b>${p1(cf)}</b></span><span>If 100 is taken out of the lowest company into a private one, the family loses <b>${n1(100 * cf)}</b> and gains <b>100</b></span>`;
      explain(f.calc, [
        ['Economic interest in the lowest company:', T`${F(s.value, 2)}^{${n.value}} = ${P(cf, 1)}`],
        ['Votes with the given share class:', T`\frac{${F(s.value, 2)}\cdot ${d.value}}{${F(s.value, 2)}\cdot ${d.value} + ${F(1 - s.value, 2)}} = ${P(v, 0)}`],
        ['The gap between votes and economic interest is the danger: whoever decides bears only a small part of the consequences.', T`${P(v, 0)} - ${P(cf, 1)} = ${P(v - cf, 1)}`],
      ]);
    }
    upd();
  }

  const OO = ['Principal–agent (managers against owners)', 'Principal–principal (large against small owners)'];
  const vizOwn = root => caseLab(root, 'Whose interests collide?', 'The structure of ownership decides which conflict is typical.', [
    ['No shareholder has more than 3%. The chief executive has been buying companies for years, and value falls.', 0, '', 'Dispersed ownership, weak supervision.'],
    ['The founder has 60%, and rents his own building to the company at twice the market price.', 1, '', 'Concentrated ownership: tunnelling.'],
    ['A family holds 15% of capital, but 55% of votes through a special share class.', 1, '', 'Dispersed capital, concentrated votes.'],
    ['Pension funds together hold 70%, but none of them attends the general meeting.', 0, '', 'Without active owners managers decide.'],
    ['Three partners hold each other’s shares (cross-shareholding), nobody can dismiss their managers.', 0, '', 'Horizontal ownership protects management.'],
    ['The state holds 51%, and orders the energy company to sell below cost.', 1, '', 'The large owner has another purpose, small owners pay.'],
  ], OO);

  const OM = ['Material', 'Not material'];
  const vizMat = root => caseLab(root, 'Is it material for this company?', 'A factor is material if it can affect the business, results or securities of the company. The industry and the horizon decide.', [
    ['Data protection at a social media company', 0, '', 'Core of the business: fines, users leaving.'],
    ['Water use at an accounting firm', 1, '', 'Offices use little water.'],
    ['Water use at a mine in a dry area', 0, '', 'Without water there is no production.'],
    ['Methane emission at a bank’s head office', 1, '', 'Negligible. The emissions of its borrowers may be material, however.'],
    ['Accident rate at a construction company', 0, '', 'Stoppages, compensation, tenders lost.'],
    ['Age of coal power stations, if the investor holds a bond maturing in one year', 1, '', 'Closing is due in 2035. For a 30-year bond or a share it would be material.'],
  ], OM);

  function vizVal(root) {
    const f = frame(root, 'From an ESG factor to a value', 'A chemical company: revenue 1,000, operating margin 14%, yearly investment 40, 100 million shares, debt 300. Free cash flow grows by 2% for ever.');
    const r = slider(f.ctr, { label: 'Change in revenue (boycott or new demand)', min: -0.1, max: 0.1, step: 0.005, value: -0.02, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Carbon price, extra cost a year', min: 0, max: 60, step: 2, value: 16, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Extra environmental investment a year', min: 0, max: 30, step: 1, value: 6, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Risk premium in the cost of capital', min: -0.01, max: 0.02, step: 0.001, value: 0.003, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Assets to be written off (stranded)', min: 0, max: 200, step: 10, value: 0, format: n0 }, upd);
    function upd() {
      const base = (140 * 0.75 - 40) * 1.02 / 0.06, e0 = (base - 300) / 100, op = 1000 * (1 + r.value) * 0.14 - c.value, fc = op * 0.75 - 40 - i.value, W = 0.08 + w.value, v = fc * 1.02 / (W - 0.02), e1 = (v - 300) / 100, step = (a, b) => b - a;
      const s1 = ((140 * (1 + r.value)) * 0.75 - 40) * 1.02 / 0.06, s2 = ((140 * (1 + r.value) - c.value) * 0.75 - 40) * 1.02 / 0.06, s3 = fc * 1.02 / 0.06;
      const z = x => Math.max(0, Math.min(100, x / 14 * 100));
      f.plot.innerHTML = bars([{ label: 'Value per share before', w: z(e0), color: MUTED, text: n2(e0) }, { label: 'after revenue', w: z((s1 - 300) / 100), color: C1, text: n2((s1 - 300) / 100) }, { label: 'and costs', w: z((s2 - 300) / 100), color: C4, text: n2((s2 - 300) / 100) }, { label: 'and investment', w: z((s3 - 300) / 100), color: C3, text: n2((s3 - 300) / 100) }, { label: 'and cost of capital', w: z(e1), color: C2, text: n2(e1) }]);
      f.out.innerHTML = `<span>Value per share: <b>${n2(e0)} → ${n2(e1)}</b> (${p0(e1 / e0 - 1)})</span><span>${m.value ? `Book equity falls by <b>${n0(m.value)}</b>; debt/assets rises, but cash flow is already in the value` : ''}</span>`;
      explain(f.calc, [
        ['Operating profit after revenue and carbon costs:', T`1000\cdot ${F(1 + r.value, 3)}\cdot 14\% - ${c.value} = ${F(op, 1)}`],
        ['Free cash flow (tax 25%):', T`${F(op, 1)}\cdot 0.75 - 40 - ${i.value} = ${F(fc, 1)}`],
        ['Value of the company:', T`\frac{${F(fc, 1)}\cdot 1.02}{${P(W, 1)} - 2\%} = ${F(v, 0)}`],
        ['Per share:', T`\frac{${F(v, 0)} - 300}{100} = ${F(e1, 2)}`],
        ['The same risk must not be counted twice: if the carbon price is already in the cash flow, the discount rate should not contain it too.', null],
      ]);
    }
    upd();
  }

  function vizBond(root) {
    const f = frame(root, 'What does a bondholder see?', 'Bond price 100, coupon equal to yield 5%. ESG risk makes investors ask for a higher spread. A shareholder may also gain from ESG, a bondholder mostly just lose.');
    const s = slider(f.ctr, { label: 'Change in credit spread (basis points)', min: -30, max: 200, step: 5, value: 50, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Maturity, years', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const y = 0.05 + s.value / 10000, pr = N => 5 * (1 - (1 + y) ** -N) / y + 100 * (1 + y) ** -N, X = linspace(1, 30, 30), Y = X.map(N => [N, pr(N)]), all = Y.map(z => z[1]).concat(100);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [1, 30], label: 'Maturity, years', format: n0 }, y: { domain: [Math.min(...all) - 1, Math.max(...all) + 1], label: 'Price', format: n0 }, series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[n.value, pr(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>New price: <b>${n2(pr(n.value))}</b></span><span>${s.value >= 0 ? 'Loss' : 'Gain'}: <b>${p1(Math.abs(pr(n.value) / 100 - 1))}</b></span>`;
      explain(f.calc, [
        ['New yield:', T`5\% + ${P(s.value / 10000, 2)} = ${P(y, 2)}`],
        ['Price:', T`5\cdot\frac{1 - ${F(1 + y, 4)}^{-${n.value}}}{${F(y, 4)}} + \frac{100}{${F(1 + y, 4)}^{${n.value}}} = ${F(pr(n.value), 2)}`],
        ['The same factor hardly affects a one-year bond, but does affect a thirty-year one: materiality depends on the horizon.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2corp/esg', level: 'II',
    kicker: 'CFA Level II · Corporate Issuers',
    title: 'ESG Considerations in Investment Analysis',
    lead: 'Who really decides at a company, and whose money does the decision cost? What happens to a coal power station, if carbon becomes expensive? These questions were long dealt with only in footnotes, although they decide billions. This chapter shows how to turn “soft” factors into hard numbers: revenue, cost, discount rate, value.',
    tex: T`V = \frac{\htmlClass{c-beta}{FCF(\text{revenue, cost, investment})}}{\htmlClass{c-prem}{WACC} - g}`,
    legend: [['c-beta', 'ESG in the cash flow'], ['c-prem', 'or in the discount rate, but not in both']],
    story: [
      ['es-own', '<rect x="48" y="6" width="24" height="14" fill="var(--hero-accent)"/><rect x="22" y="28" width="24" height="12" fill="currentColor"/><rect x="74" y="28" width="24" height="12" fill="currentColor"/><rect x="8" y="48" width="20" height="10" fill="currentColor"/><rect x="38" y="48" width="20" height="10" fill="currentColor"/><rect x="66" y="48" width="20" height="10" fill="currentColor"/><rect x="92" y="48" width="20" height="10" fill="currentColor"/>', 'Ownership', 'Votes and money'],
      ['es-gov', '<path d="M18 54 H102 M26 54 V26 M48 54 V26 M72 54 V26 M94 54 V26 M16 24 L60 6 L104 24 Z" fill="none" stroke="currentColor" stroke-width="3"/>', 'Governance', 'Board, pay, votes'],
      ['es-find', '<circle cx="52" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="4"/><path d="M65 41 L88 58" stroke="var(--hero-accent)" stroke-width="6"/><path d="M52 38 C44 30 46 20 58 18 C60 28 58 34 52 38 Z" fill="var(--hero-accent)"/>', 'Finding the factors', 'What is material?'],
      ['es-val', '<path d="M16 52 L44 34 L62 42 L104 12" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="104" cy="12" r="7" fill="var(--hero-accent)"/>', 'Into the value', 'Cash flow, discount rate'],
    ],
    secs: [
      ['es-theory', 'Theory', 'Theory: who decides, and who pays?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>ESG</b><p>Environmental, social and governance factors.</p></div>
<div><b>Dispersed ownership</b><p>Many shareholders, none of whom can control the company.</p></div>
<div><b>Concentrated ownership</b><p>One person or group can control it.</p></div>
<div><b>Dual-class shares</b><p>One class has more votes than the other.</p></div>
<div><b>Principal–agent problem</b><p>Conflict between owners and managers.</p></div>
<div><b>Principal–principal problem</b><p>Conflict between large and small owners.</p></div>
<div><b>Materiality</b><p>The factor can affect performance, operation or securities.</p></div>
<div><b>Stranded asset</b><p>Loses its value before the end of its life, for example because of regulation.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1932 <b>Berle and Means</b> found that in almost half of the 200 largest American companies shareholders no longer had a say: ownership had separated from control. In 2004 the United Nations asked twenty large financial institutions what they thought of such questions, and the report they made introduced the abbreviation ESG. Its title is also its program: <i>Who Cares Wins</i>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: not morality, but risk and opportunity</h3>
<p>In this chapter ESG is not a question of what is right. It is a question of whether we have left something out of the valuation. A poor board, a poisoned river or a badly treated workforce sooner or later appears in the figures. Whoever sees it sooner pays a better price.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The data are comparable.</b> Hardly: disclosure is mostly voluntary, and every company measures differently.</p>
<p><b>2. The effect can be estimated.</b> A fine can, a loss of reputation less so. Scenarios help.</p>
<p><b>3. The market has not priced it yet.</b> If it has, the correction counts it twice.</p>
<p><b>4. The horizon is long enough.</b> Many ESG factors only strike in ten years.</p>
</div>`],
      ['es-own', 'Ownership', 'Ownership structures', T`
<viz pyr>
<deal pyr>
<table class="t"><tr><th>Capital</th><th>Votes</th><th>Who is in control?</th><th>Typical conflict</th></tr>
<tr><td>dispersed</td><td>dispersed</td><td>managers</td><td>principal–agent</td></tr>
<tr><td>concentrated</td><td>concentrated</td><td>controlling shareholder</td><td>principal–principal</td></tr>
<tr><td>dispersed</td><td>concentrated (dual class, pyramid)</td><td>controlling minority</td><td>principal–principal, strong</td></tr>
<tr><td>concentrated</td><td>dispersed (voting caps)</td><td>managers, state</td><td>principal–agent</td></tr></table>
<viz own>
<p><b>Who are the owners?</b> Banks (especially in Europe and Asia), families, the state, institutional investors, a group of companies, private equity, foreign investors, managers and directors. The interests of each are different: the family thinks in generations, private equity in five years, the state sometimes in votes.</p>`],
      ['es-gov', 'Governance', 'Evaluating governance', T`
<table class="t"><tr><th>What to look at?</th><th>Good sign</th><th>Warning sign</th></tr>
<tr><td><b>Structure of the board</b></td><td>one-tier with a majority of independent members, or two-tier with a real supervisory board</td><td>the chief executive is also the chair (CEO duality), and there is no lead independent director</td></tr>
<tr><td><b>Independence</b></td><td>independent audit, pay and nomination committees</td><td>former managers, friends, suppliers</td></tr>
<tr><td><b>Committees</b></td><td>also risk, sustainability (for banks usually compulsory)</td><td>missing or meeting once a year</td></tr>
<tr><td><b>Skills and experience</b></td><td>diverse, relevant; includes environmental or social knowledge if material</td><td>terms over ten years, all with the same background</td></tr>
<tr><td><b>Composition</b></td><td>suitable size, diversity</td><td>too large, or a closed circle</td></tr>
<tr><td><b>Pay of managers</b></td><td>long-term, linked to value creation, can be reclaimed (clawback)</td><td>only fixed, or only linked to revenue or size; unrelated to the results of competitors</td></tr>
<tr><td><b>Say on pay</b></td><td>vote of the general meeting: binding or advisory; the company reacts</td><td>30% against, and nothing happens</td></tr>
<tr><td><b>Voting rights</b></td><td>one share, one vote</td><td>dual class, straight voting for a controlling owner</td></tr></table>`],
      ['es-find', 'Finding the factors', 'Which factors matter?', T`
<viz mat>
<table class="t"><tr><th>Approach</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td><b>Own (proprietary) method</b></td><td>tailored to the company, may give an advantage</td><td>needs a lot of work</td></tr>
<tr><td><b>Data providers</b></td><td>quick, comparable scores</td><td>providers often contradict each other; it is not visible what is behind the score</td></tr>
<tr><td><b>Industry organisations</b></td><td>lists of material factors by industry (for example SASB, now with the ISSB)</td><td>general</td></tr></table>
<h3>Bonds and shares</h3>
<div class="compare">
<div><h4>Bond analyst</h4><p>Mostly downside: default, spread widening. The factor should be material before maturity. A green bond differs from an ordinary one in the use of proceeds, not in its credit risk.</p></div>
<div><h4>Share analyst</h4><p>Both directions: also opportunity, such as a new product or lower costs. The horizon is long.</p></div>
</div>
<viz bond>`],
      ['es-val', 'Into the value', 'From the factor to the value', T`
<viz val>
<table class="t"><tr><th>Where does it go?</th><th>Example</th></tr>
<tr><td><b>Revenue</b></td><td>customers leaving, new green products, state orders</td></tr>
<tr><td><b>Costs, margin</b></td><td>carbon price, fines, insurance, staff turnover</td></tr>
<tr><td><b>Investment</b></td><td>filters, water treatment, safety</td></tr>
<tr><td><b>Balance sheet</b></td><td>impairment of stranded assets, environmental provisions</td></tr>
<tr><td><b>Discount rate</b></td><td>risk premium or discount; for weak governance or an uncertain future</td></tr>
<tr><td><b>Scenarios</b></td><td>if the outcome is a matter of yes or no, such as a lawsuit or permit</td></tr></table>
<div class="box warn"><b>Double counting:</b> a factor goes either into the cash flow or into the discount rate. If it can be estimated, the cash flow is better, because then everyone can see what we assumed.</div>`],
      ['es-prac', 'In practice', 'How is it done in practice? The dam', T`
<ol class="steps">
<li><b>Starting point</b><span class="who">mining analyst</span><p>Iron ore company, cheap: 5 times cash flow. Competitors 6.5.</p></li>
<li><b>Material factors</b><p>Water, safety, tailings dams. Governance: a family has 31% of capital and 62% of votes.</p></li>
<li><b>Question to the company</b><p>How many dams of the old type are there? Seventeen. Six are above villages.</p></li>
<li><b>Scenario</b><p>A yearly probability of 1% for a failure at each; damage about 5 billion. Expected loss: 300 million a year.</p></li>
<li><b>Prevention</b><p>Emptying the six dams: 900 million over four years. Not in the company’s plan.</p></li>
<li><b>Valuation</b><p>With the investment included, value per share falls by 11%. A premium of 1% for governance: another 14%.</p></li>
<li><b>Result</b><p>The share is not cheap. The fund writes a letter to the board: it will buy when the emptying starts.</p></li>
</ol>`],
    ],
    deals: {
      pyr: { w: 740, h: 175, aria: 'Pyramid ownership', nodes: { F: { x: 90, y: 60, label: 'Family', sub: 'decides', kind: 'me', w: 120 }, A: { x: 280, y: 60, label: 'Holding A', sub: '51% of profit', kind: 'mkt', w: 145 }, B: { x: 470, y: 60, label: 'Holding B', sub: '26% of profit', kind: 'mkt', w: 145 }, C: { x: 655, y: 60, label: 'Factory', sub: '13% of profit', kind: 'bank', w: 135 } }, edges: [{ from: 'F', to: 'A', label: '51%', color: 'c1' }, { from: 'A', to: 'B', label: '51%', color: 'c1' }, { from: 'B', to: 'C', label: '51%', color: 'c1' }], caption: 'Vertical (pyramid) ownership: full control of the factory with 13% of the money. Horizontal ownership: companies hold each other’s shares.' },
    },
    viz: { pyr: vizPyr, own: vizOwn, mat: vizMat, bond: vizBond, val: vizVal },
    qa: [
      ['What are the types of ownership structures, and what conflicts are typical of them?', 'With dispersed ownership no shareholder has control, therefore the conflict between owners and managers (principal–agent) is typical. With concentrated ownership the controlling shareholder can supervise managers, but may use power against the minority (principal–principal). Dual-class shares and pyramid structures separate votes from economic interest, which strengthens the latter problem. In horizontal ownership companies hold each other’s shares.', ['dispersed, concentrated', 'two kinds of conflict', 'votes separated from money']],
      ['Which governance factors should be evaluated?', 'Structure of the board (one-tier or two-tier) and CEO duality; independence of members; committees such as audit, pay, nomination, risk; skills, experience, term; diversity and size; the pay of managers, its relation to long-term value creation, say-on-pay votes; and shareholders’ rights, including voting arrangements.', ['board and duality', 'independence, committees', 'pay, voting']],
      ['How are the material ESG factors of a company identified?', 'With a proprietary method based on company reports and research, with data of ESG providers, or with the lists of industry organisations. Materiality depends on the industry and the investor’s horizon. The difficulty is that disclosure is mostly voluntary and inconsistent, and providers use different methods, so their scores may differ.', ['three approaches', 'industry and horizon', 'inconsistent data']],
      ['How does the ESG analysis of bonds differ from that of shares?', 'For bonds downside risk is the main question: whether the factor may cause default or spread widening before maturity; the upside is limited. For shares both risks and opportunities matter, over a long horizon. Therefore the same factor may be immaterial for a short bond and important for a share.', ['downside', 'both directions', 'maturity']],
      ['How are ESG factors integrated into valuation?', 'By adjusting the forecast: revenue, costs, margins, investment; the balance sheet, for example through impairment of stranded assets; or the discount rate or credit spread. For uncertain events scenarios are used. Important is that the same effect should not be counted twice, both in cash flow and in the discount rate.', ['statements', 'discount rate, spread', 'no double counting']],
    ],
    probs: [
      ['Pyramid', 'A family has 60% in holding A, which has 55% in B, which has 51% in C. Economic interest in C? Who decides there?', [
        ['Calculation', T`$$0.60\cdot 0.55\cdot 0.51 = 16.8\%$$`],
        ['Control', 'The family has a majority at every level, so it decides.'],
        ['Temptation', T`Whoever takes 10 million out of C loses only $1.68$ million of their own.`]]],
      ['Dual class', '100 million A shares (1 vote) and 20 million B shares (10 votes). The founder has all B shares and 5 million A shares. Votes and capital?', [
        ['Votes', T`$$\frac{205}{300} = 68.3\%$$`],
        ['Capital', T`$$\frac{25}{120} = 20.8\%$$`]]],
      ['Carbon price', 'A cement company emits 2 million tonnes, 40% of which is covered by free permits. The price of carbon rises from 30 to 70 euros. Half of the extra cost can be passed on. Effect on operating profit?', [
        ['To be paid', T`$$2\cdot 0.6 = 1.2\ \text{million tonnes}$$`],
        ['Extra cost', T`$$1.2\cdot 40 = 48\ \text{million}$$`],
        ['Effect', T`$$-24\ \text{million euros a year}$$`]]],
      ['Value correction', 'Free cash flow next year 80, WACC 8%, growth 2.5%. ESG: cash flow −6, and WACC +0.4 points for governance. New value?', [
        ['Before', T`$$\frac{80}{0.055} = 1455$$`],
        ['After', T`$$\frac{74}{0.059} = 1254$$`],
        ['Change', T`$$-13.8\%$$ Of this cash flow −7.5%.`]]],
      ['Lawsuit in scenarios', 'With a probability of 30% a fine of 400 million will be paid in two years, with 20% 1,000 million, otherwise nothing. Discount rate 7%, 250 million shares. Effect per share?', [
        ['Expected', T`$$0.3\cdot 400 + 0.2\cdot 1000 = 320$$`],
        ['Present value', T`$$\frac{320}{1.07^2} = 279.5$$`],
        ['Per share', T`$$1.12$$`]]],
    ],
    vignette: '<p><b>Case.</b> Hana Sato examines Kestrel Mining. The Orlov family owns 24% of capital, but 58% of votes through class B shares. The chief executive, Pavel Orlov, is also the chair of the board; 4 of 11 members are independent. The company operates in a dry region and plans a water treatment plant for 120 million. Hana’s base model: free cash flow next year 200 million, WACC 9%, growth 1%, debt 500 million, 100 million shares. She estimates that because of water costs free cash flow will be 12 million lower every year, and adds 0.5 percentage points to the WACC because of governance.</p>',
    mcq: [
      ['Kestrel’s ownership structure is best described as:', ['dispersed capital, concentrated votes', 'dispersed capital and votes', 'concentrated capital and votes'], 0, 'Three quarters of the capital are with others, but the family decides with 58% of votes. The dual share classes separate ownership from control.'],
      ['The typical conflict here:', ['principal–agent', 'principal–principal', 'between bondholders'], 1, 'Family against minority.'],
      ['Pavel Orlov’s double position is called:', ['CEO duality', 'dual-class board', 'interlocking directorship'], 0, 'When one person holds the offices of chief executive and chair, the board is headed by the person it should supervise.'],
      ['Base value per share:', ['20.0', '25.0', '17.2'], 0, '200/0.08 = 2500; 2000/100.'],
      ['Value per share with both corrections:', ['17.1', '18.5', '15.8'], 0, '188/0.085 = 2212; (2212 − 500)/100.'],
      ['The factor most material for the operation:', ['water', 'data protection', 'packaging'], 0, 'Mining needs a great deal of water, and the region is dry. Data protection and packaging hardly affect the cash flows of a mine.'],
      ['If the water cost had been put into the WACC as well, this would be:', ['double counting', 'more prudent and correct', 'required'], 0, 'The cost has already been deducted from the cash flows. A higher discount rate for the same reason would reduce the value a second time.'],
      ['For a holder of a one-year bond of Kestrel, the water treatment plant due in 2032 is:', ['more material than for a shareholder', 'less material', 'equally material'], 1, 'Horizon.'],
      ['ESG analysis for bonds focuses mainly on:', ['upside', 'downside risk', 'voting rights'], 1, 'A bondholder receives at most interest and principal, so good surprises bring little and bad ones a great deal.'],
      ['A weakness of ESG scores of data providers:', ['they are always the same', 'methods differ and are hard to see through', 'they only cover bonds'], 1, 'Each provider chooses different topics, weights and data. The correlation between their scores is far lower than between credit ratings.'],
      ['A two-tier board means:', ['a management board and a supervisory board', 'two chairs', 'two share classes'], 0, 'One board manages the company and the other supervises it, as in Germany. In a one-tier board inside and outside directors sit together.'],
      ['A stranded asset would first appear in the statements as:', ['revenue', 'an impairment', 'a dividend'], 1, 'If an asset can no longer earn its book value, for example because of new environmental rules, it must be written down.'],
    ],
    sum: {
      formTitle: 'Where does the factor go?',
      formHead: ['Factor', 'Place in the model', 'Remark'],
      formulas: [['certain or estimable cost', 'income statement', 'carbon price, fines'], ['equipment required', 'investment', 'reduces free cash flow'], ['asset losing its use', 'balance sheet: impairment', 'stranded asset'], ['weak governance', 'discount rate', 'if it cannot be estimated otherwise'], ['yes or no event', 'scenarios', 'lawsuit, permit'], ['economic interest in a pyramid', 'product of stakes', 'votes stay with the top']],
      mistakes: [['ESG = ethics.', 'Here: risk and opportunity.'], ['Concentrated ownership solves everything.', 'Creates another conflict.'], ['Every factor is material.', 'Depends on industry and horizon.'], ['Correct both cash flow and discount rate.', 'Double counting.']],
      terms: [['materiality', 'may affect performance or securities'], ['CEO duality', 'chief executive = chair'], ['pyramid', 'chain of controlled companies'], ['dual class', 'different votes per share'], ['say on pay', 'vote on executive pay'], ['stranded asset', 'worthless before the end of its life']],
      goals: [['Ownership structures and conflicts', '<a href="#es-own">Part 1</a>, T1, P1–P2'], ['Evaluation of governance', '<a href="#es-gov">Part 2</a>, T2'], ['Identification of ESG factors', '<a href="#es-find">Part 3</a>, T3–T4'], ['Integration into analysis', '<a href="#es-val">Part 4</a>, T5, P3–P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2corp/payout">Dividends and Share Repurchases</a>, next: <a href="#/cfa2corp/costcapital">Cost of Capital: Advanced Topics</a>.',
    },
    defs: { V: ['Value of the company', ''], F: ['Free cash flow', ''], W: ['Weighted average cost of capital', ''], g: ['Long-term growth', ''] },
    symbols: [['V', 'V'], ['FCF', 'F'], ['WACC', 'W'], ['g', 'g']],
    terms: [['WACC', 'Weighted average cost of capital.'], ['clawback', 'Bonus may be taken back later.'], ['spread', 'Yield above that of a risk-free bond.'], ['lead independent director', 'Head of the independent members, a counterweight to the chair.'], ['straight voting', 'One vote per share for each seat; the majority wins every seat.'], ['private equity', 'Funds that buy whole companies.'], ['tailings', 'Waste sludge of ore processing.']],
  });
})();
