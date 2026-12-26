/* FRM Part I · Financial Markets and Products · Insurance Companies and Pension Plans
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  // Gompertz–Makeham-szerű halandóság (saját paraméterek)
  const qx = (x, s = 1) => Math.min(1, s * (0.0004 + 0.0000215 * Math.exp(0.0985 * x)));
  function vizMort(root) {
    const f = frame(root, 'From a mortality table to a premium', 'Invented but realistic mortality. Term life insurance: sum insured paid at the middle of the year of death, premiums at the beginning of each year.');
    const x = slider(f.ctr, { label: 'Age', min: 25, max: 80, step: 1, value: 60, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Term (years)', min: 1, max: 20, step: 1, value: 3, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate (annual compounding)', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const S = slider(f.ctr, { label: 'Sum insured (thousand)', min: 100, max: 1000, step: 50, value: 500, format: n0 }, upd);
    function upd() {
      let l = 1, A = 0, B = 0; const R = [], pts = []; for (let t = 0; t < n.value; t++) { const q = qx(x.value + t), dA = l * (1 + r.value) ** -t, dB = l * q * (1 + r.value) ** -(t + 0.5); if (t < 3) R.push([x.value + t, p3(l), p3(q), p3(l * q), n4(dA), n4(dB)]); A += dA; B += dB; l *= 1 - q; } const pr = S.value * 1000 * B / A; for (let a = 25; a <= 100; a++) pts.push([a, Math.log10(qx(a))]);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>'; draw(f.plot.querySelector('.a'), { height: 180, x: { domain: [25, 100], label: 'Age', format: n0 }, y: { domain: [-4, 0], label: 'Probability of death within a year', format: v => ({ '-4': '0.01%', '-3': '0.1%', '-2': '1%', '-1': '10%', 0: '100%' })[v] ?? '' }, series: [{ type: 'line', data: pts, color: C1, width: 3 }, { type: 'points', data: [[x.value, Math.log10(qx(x.value))]], color: C2, r: 7 }] });
      f.plot.querySelector('.b').innerHTML = table(['Age', 'Still alive', 'Dies within the year', 'Dies in this year', 'Value of 1 premium', 'Value of 1 payout'], R, []);
      f.out.innerHTML = `<span>Break-even premium: <b>${n0(pr)}</b> a year</span><span>Level premium against pure risk in the last year: <b>${n0(S.value * 1000 * qx(x.value + n.value - 1))}</b></span>`;
      explain(f.calc, [
        ['Present value of the payouts:', T`${n0(S.value * 1000).replace(',', '{,}')}\cdot ${F(B, 5)} = ${F(S.value * 1000 * B, 0)}`],
        ['Present value of a premium of 1 a year:', T`${F(A, 4)}`],
        ['Break-even premium:', T`\frac{${F(S.value * 1000 * B, 0)}}{${F(A, 4)}} = ${F(pr, 0)}`],
        ['With long terms the customer pays more than the risk at the beginning and less at the end: the surplus is invested. Costs and profit are added to the premium.', null],
      ]);
    }
    upd();
  }
  const p3 = v => (100 * v).toFixed(3) + '%';

  function vizLong(root) {
    const f = frame(root, 'Mortality against longevity risk', 'A life insurer with two portfolios: term insurance (pays on death) and annuities (pays while alive). Customers aged 65.');
    const m = slider(f.ctr, { label: 'Change in mortality', min: -0.4, max: 0.4, step: 0.05, value: -0.2, format: h0 }, upd);
    const w = slider(f.ctr, { label: 'Share of annuities', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const v = s => { let l = 1, a = 0, d = 0; for (let t = 0; t < 45; t++) { const q = qx(65 + t, s); a += l * 1.03 ** -t; if (t < 15) d += l * q * 1.03 ** -(t + 0.5); l *= 1 - q; } return [a, d]; }, b = v(1), c = v(1 + m.value), da = -(c[0] / b[0] - 1), dt = -(c[1] / b[1] - 1), sum = w.value * da + (1 - w.value) * dt, k = 100 / 0.9, bar = (l, x, col) => ({ label: l, off: 50 + Math.min(0, x) * k, w: Math.abs(x) * k, color: x < 0 ? C2 : col, text: h1(x) });
      f.plot.innerHTML = bars([bar('Term insurance', dt, C1), bar('Annuities', da, C1), bar('Total', sum, C4)]);
      f.out.innerHTML = `<span>Life expectancy at 65: <b>${n1([...Array(45)].reduce((u, _, t) => { u.l *= t ? 1 - qx(64 + t, 1 + m.value) : 1; u.s += u.l; return u; }, { l: 1, s: 0 }).s - 0.5)}</b> years</span><span>Gain or loss relative to the reserves: <b>${h1(sum)}</b></span>`;
      explain(f.calc, [
        ['Annuities: present value of 1 a year', T`${F(b[0], 2)} \to ${F(c[0], 2)}\quad(${P(c[0] / b[0] - 1, 1)})`],
        ['Term insurance: present value of 1 paid on death within 15 years', T`${F(b[1], 3)} \to ${F(c[1], 3)}\quad(${P(c[1] / b[1] - 1, 1)})`],
        ['The two risks partly offset one another: a natural hedge, imperfect because the customers differ. What remains can be reinsured or passed on with longevity bonds and swaps.', null],
      ]);
    }
    upd();
  }

  function vizRatio(root) {
    const f = frame(root, 'Ratios of a property and casualty insurer', 'In percent of premiums earned.');
    const l = slider(f.ctr, { label: 'Loss ratio', min: 0.4, max: 1.2, step: 0.01, value: 0.72, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Expense ratio', min: 0.1, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Dividends to policyholders', min: 0, max: 0.05, step: 0.005, value: 0.01, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Investment income', min: 0, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const c = l.value + e.value, cd = c + d.value, o = cd - i.value, k = 60;
      f.plot.innerHTML = bars([{ label: 'Loss ratio', w: k * l.value, color: C2, text: p1(l.value) }, { label: '+ expense ratio', off: k * l.value, w: k * e.value, color: MUTED, text: p1(e.value) }, { label: '= combined ratio', w: k * c, color: C1, text: p1(c) }, { label: '+ dividends', off: k * c, w: k * d.value, color: MUTED, text: p1(d.value) }, { label: '− investment income', off: k * o, w: k * i.value, color: C4, text: p1(i.value) }, { label: '= operating ratio', w: k * o, color: o < 1 ? C1 : C2, text: p1(o) }]);
      f.out.innerHTML = `<span>Underwriting: <b>${c < 1 ? 'profit' : 'loss'}</b></span><span>Overall: <b>${o < 1 ? 'profit' : 'loss'}</b> of <b>${p1(Math.abs(1 - o))}</b> of premiums</span>`;
      explain(f.calc, [
        ['Combined ratio:', T`${P(l.value, 0)} + ${P(e.value, 0)} = ${P(c, 0)}`],
        ['After dividends:', T`${P(cd, 1)}`],
        ['Operating ratio:', T`${P(cd, 1)} - ${P(i.value, 1)} = ${P(o, 1)}`],
        ['Premiums are received long before claims are paid; many insurers earn only through investing this money (the “float”).', null],
      ]);
    }
    upd();
  }

  function vizCat(root) {
    const f = frame(root, 'Why catastrophes are different', '10,000 policies with an expected loss of 100 each. Independent (car) or partly common (hurricane).');
    const c = slider(f.ctr, { label: 'Share of loss from common events', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Annual probability of the event', min: 0.01, max: 0.2, step: 0.01, value: 0.04, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Reinsurance covers losses above (million)', min: 1, max: 30, step: 0.5, value: 5, format: n1 }, upd);
    function upd() {
      const R = rng(19), Y = Array.from({ length: 60 }, () => (1 - c.value) * (1 + 0.03 * normal(R)) + (R() < p.value ? c.value / p.value * (0.5 + R()) : 0)), top = Math.max(3, Math.min(30, Math.max(...Y) * 1.08)), net = Y.map(y => Math.min(y, r.value));
      draw(f.plot, { height: 220, x: { domain: [0, 61], label: 'Year', format: n0 }, y: { domain: [0, top], label: 'Total loss (million)', format: n0 }, legend: [{ label: 'loss', color: C1 }, { label: 'paid by the reinsurer', color: C2 }], series: Y.flatMap((y, i) => [{ type: 'line', data: [[i + 1, 0], [i + 1, Math.min(y, r.value, top)]], color: C1, width: 5 }].concat(y > r.value ? [{ type: 'line', data: [[i + 1, r.value], [i + 1, Math.min(top, y)]], color: C2, width: 5 }] : [])) });
      f.out.innerHTML = `<span>Average: <b>${n2(mean(Y))}</b></span><span>Worst year: <b>${n1(Math.max(...Y))}</b>, after reinsurance <b>${n1(Math.max(...net))}</b></span>`;
      explain(f.calc, [
        ['Loss in an event year (on average):', T`${F(1 - c.value, 2)} + \frac{${F(c.value, 2)}}{${F(p.value, 2)}} = ${F(1 - c.value + c.value / p.value, 1)}\ \text{million}`],
        ['The expected loss is always 1 million. Independent risks average out across customers, common ones do not. Catastrophe risk is passed on to reinsurers or, through CAT bonds, to investors.', null],
      ]);
    }
    upd();
  }

  function vizPens(root) {
    const f = frame(root, 'Defined benefit: how much must be saved?', 'Pension with inflation adjustment; everything in real terms. Pension = a share of the final salary.');
    const w = slider(f.ctr, { label: 'Years of work', min: 20, max: 45, step: 1, value: 40, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Years in retirement', min: 10, max: 35, step: 1, value: 20, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Real return', min: 0, max: 0.05, step: 0.005, value: 0.01, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Pension as share of the salary', min: 0.3, max: 0.9, step: 0.05, value: 0.7, format: p0 }, upd);
    function upd() {
      const A = (n, x) => (x < 1e-9 ? n : (1 - (1 + x) ** -n) / x), g = (n, x) => (x < 1e-9 ? n : ((1 + x) ** n - 1) / x), c = x => b.value * A(l.value, x) / g(w.value, x), X = linspace(0, 0.05, 50);
      draw(f.plot, { height: 210, x: { domain: [0, 0.05], label: 'Real return', format: p0 }, y: { domain: [0, Math.min(1.5, c(0)) * 1.05], label: 'Necessary contribution (share of salary)', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, Math.min(1.5, c(x))]), color: C1, width: 3 }, { type: 'points', data: [[r.value, Math.min(1.5, c(r.value))]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Necessary contribution: <b>${p1(c(r.value))}</b> of salary every year</span><span>One additional year of life costs <b>${p1(b.value * A(l.value + 1, r.value) / g(w.value, r.value) - c(r.value))}</b></span>`;
      explain(f.calc, [
        ['Value of the pensions at retirement:', T`${F(b.value, 2)}\cdot ${F(A(l.value, r.value), 2)} = ${F(b.value * A(l.value, r.value), 2)}\ \text{salaries}`],
        ['Accumulated from 1 per year of work:', T`${F(g(w.value, r.value), 2)}`],
        ['Contribution:', T`\frac{${F(b.value * A(l.value, r.value), 2)}}{${F(g(w.value, r.value), 2)}} = ${P(c(r.value), 1)}`],
        ['Actual contributions are often around 10 to 15%. The difference is made up by the hope of higher returns on shares, or by the sponsor.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Moral hazard or adverse selection?', 'Before the contract or because of it?', [
    ['A driver parks in unsafe streets because the car is insured.', 0, 'Part 3', ''],
    ['People with a family history of illness buy life insurance especially often.', 1, 'Part 3', ''],
    ['A bank with insured deposits grants riskier loans.', 0, 'Part 3', ''],
    ['A uniform motor premium attracts above all poor drivers.', 1, 'Part 3', ''],
    ['With health insurance people see the doctor more often.', 0, 'Part 3', ''],
    ['Fifty questions about health before the contract is signed are a remedy for …', 1, 'Part 3', ''],
  ], ['Moral hazard', 'Adverse selection']);

  KT.chapter({
    id: 'frm1fmp/insurance', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 2',
    title: 'Insurance Companies and Pension Plans',
    lead: 'Banks fear that customers do not pay; insurers fear that they have to pay. Life insurers bet on when people die, casualty insurers on what goes wrong, pension funds on how long we live. Behind it all is a table with probabilities and the hope that not everything happens at once.',
    tex: T`\text{premium} = \frac{\htmlClass{c-beta}{PV(\text{payouts})}}{\htmlClass{c-prem}{PV(\text{1 per year while alive})}}`,
    legend: [['c-beta', 'sum insured · probability of death, discounted'], ['c-prem', 'probability of survival, discounted']],
    story: [
      ['is-mort', '<path d="M10 8 H60 C84 8 96 30 110 56" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 56 H110" stroke="currentColor" stroke-width="3"/><circle cx="82" cy="20" r="6" fill="var(--hero-accent)"/>', 'Mortality tables', 'Calculating with life and death'],
      ['is-pc', '<path d="M22 34 L60 8 L98 34" fill="none" stroke="currentColor" stroke-width="6"/><rect x="32" y="32" width="56" height="26" fill="none" stroke="currentColor" stroke-width="5"/><path d="M62 28 L52 42 H66 L56 58" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Property and casualty', 'Fire, storm, liability'],
      ['is-mh', '<circle cx="40" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="80" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M34 26 h2 M44 26 h2 M34 40 q6 5 12 0" stroke="currentColor" stroke-width="4" fill="none"/>', 'Moral hazard', 'Who buys, and how they behave'],
      ['is-pen', '<path d="M10 54 L60 12" stroke="currentColor" stroke-width="5"/><path d="M60 12 L110 54" stroke="var(--hero-accent)" stroke-width="5"/><path d="M60 12 V54" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Pension plans', 'Saving up and using up'],
    ],
    secs: [
      ['is-theory', '0. Theory', 'Sharing risks', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Premium</b><p>Regular price of the insurance cover.</p></div>
<div><b>Policyholder</b><p>The insured customer.</p></div>
<div><b>Mortality table</b><p>For each age: probability of dying within a year.</p></div>
<div><b>Annuity contract</b><p>Lump sum today, income for life.</p></div>
<div><b>Longevity risk</b><p>People live longer than calculated.</p></div>
<div><b>Reinsurance</b><p>Insurance for insurers.</p></div>
<div><b>Defined benefit</b><p>The pension is promised; the employer bears the risk.</p></div>
<div><b>Defined contribution</b><p>The contribution is fixed; the employee bears the risk.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Edmond Halley, known for the comet, calculated the first modern mortality table in 1693 from the church registers of Breslau. In London, ship owners and capitalists met in Edward Lloyd’s coffee house from about 1688; whoever wrote his name under the contract was an “underwriter”. In 1744 two Scottish ministers founded the first life fund based on probability calculus, for widows of clergymen. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the law of large numbers as a business</h3>
<p>Nobody knows whether house number 12 will burn down, but among 100,000 houses the number of fires is almost certain. The insurer sells certainty and needs only a small margin, as long as the risks are independent. Where they are not (hurricane, earthquake, pandemic, longer lives), it needs capital or reinsurance.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risks are independent.</b> True for car accidents, false for hurricanes.</p>
<p><b>2. The table is up to date.</b> Life expectancy has risen for decades; whoever uses old tables for annuities makes losses.</p>
<p><b>3. Customers tell the truth.</b> Otherwise the bad risks collect.</p>
<p><b>4. Interest rates remain adequate.</b> Contracts run for decades; a guaranteed 4% was cheap in 1990 and ruinous in 2015.</p>
</div>`],
      ['is-mort', '1. Mortality tables', 'Calculating with life and death', T`
<table class="t"><thead><tr><th>Type of life insurance</th><th>Characteristics</th></tr></thead><tbody>
<tr><td>Term life</td><td>pays only on death within the term; cheap</td></tr>
<tr><td>Whole life (permanent)</td><td>pays in any case at some time; early premiums build up a surplus, tax advantages</td></tr>
<tr><td>Variable life</td><td>customer chooses investments; payout depends on them, usually with a minimum</td></tr>
<tr><td>Universal life</td><td>premium flexible within limits</td></tr>
<tr><td>Endowment</td><td>pays at the end of the term or on earlier death</td></tr>
<tr><td>Group life</td><td>for all employees of a company</td></tr>
</tbody></table>
<viz vizMort>
<viz vizLong>`],
      ['is-pc', '2. Property and casualty', 'Fire, storm, liability', T`
<p>Contracts usually run for one year; premiums can be adjusted. Property insurance covers one’s own things, casualty insurance claims by others. <b>Long-tail</b> risks such as asbestos appear only decades later.</p>
<viz vizRatio>
<viz vizCat>
<p>A <b>CAT bond</b> pays a high coupon; if the catastrophe occurs, investors lose interest or principal. It correlates hardly at all with the share market.</p>`],
      ['is-mh', '3. Moral hazard', 'Who buys, and how they behave', T`
<table class="t"><thead><tr><th></th><th>Moral hazard</th><th>Adverse selection</th></tr></thead><tbody>
<tr><td>When</td><td>after the contract</td><td>before the contract</td></tr>
<tr><td>What happens</td><td>behaviour becomes riskier because insurance exists</td><td>bad risks buy more often than good ones</td></tr>
<tr><td>Remedies</td><td>deductible, co-insurance, limit on payout</td><td>health questions, driving record, price according to risk</td></tr>
</tbody></table>
<viz vizCase>
<h3>Capital and supervision</h3>
<ul>
<li><b>Life insurers:</b> mostly long-term liabilities (policy reserves), invested in long-term corporate bonds; risk of interest rates and longevity.</li>
<li><b>Property and casualty:</b> claims are hard to predict, so more equity relative to the balance sheet and liquid bonds with short terms.</li>
<li>In the EU <b>Solvency II</b> applies: minimum and solvency capital (99.5% VaR over a year). In the USA insurers are supervised by the individual states, and there is no permanent fund as with banks: if an insurer fails, the others pay into a guaranty system.</li>
</ul>`],
      ['is-pen', '4. Pension plans', 'Saving up and using up', T`
<viz vizPens>
<table class="t"><thead><tr><th></th><th>Defined benefit</th><th>Defined contribution</th></tr></thead><tbody>
<tr><td>Promised</td><td>pension by formula (years, final salary)</td><td>only the contribution</td></tr>
<tr><td>Risk of returns and longevity</td><td>employer</td><td>employee</td></tr>
<tr><td>Accounts</td><td>one common pot</td><td>one account per employee</td></tr>
<tr><td>Trend</td><td>falling</td><td>growing</td></tr>
</tbody></table>
<p>From the investor’s point of view: <a href="#/caia2in/pension">Pension Fund Portfolio Management</a> and <a href="#/cfa3pc/institutional">Institutional Investors</a>.</p>`],
      ['is-prac', 'In practice', 'Calculating a new motor tariff', T`
<ol class="steps">
<li><b>Collect claims</b><span class="who">actuary</span><p>Frequency and size by age, region, car.</p></li>
<li><b>Expected loss</b><span class="who">actuary</span><p>Frequency times average amount; future repair prices included.</p></li>
<li><b>Differentiate</b><span class="who">actuary, legal</span><p>By permitted characteristics only.</p></li>
<li><b>Deductible</b><span class="who">product</span><p>300 euros keep small claims and carelessness away.</p></li>
<li><b>Add costs</b><span class="who">controlling</span><p>Sales, administration, claims settlement: about 30%.</p></li>
<li><b>Reinsurance</b><span class="who">risk</span><p>Hail over a big city is a common event.</p></li>
<li><b>Test</b><span class="who">actuary</span><p>Combined ratio in a normal and in a bad year.</p></li>
<li><b>Observe</b><span class="who">quarterly</span><p>Who joins, who leaves? If the good customers leave, the price is wrong.</p></li>
</ol>`],
    ],
    viz: { vizMort, vizLong, vizRatio, vizCat, vizCase, vizPens },
    qa: [
      ['How is the break-even premium of a term life insurance calculated?', 'From the mortality table take the probability of survival until the beginning of each year and of dying within it. The present value of the payouts is the sum insured times the probabilities of death, discounted to the middle of the year. The present value of the premiums is the sum of the discounted survival probabilities, as only living customers pay. The premium is the ratio of the two; costs and profit are added.', ['probabilities', 'two present values', 'ratio']],
      ['Distinguish between mortality and longevity risk and explain possible hedges.', 'Mortality risk: people die earlier than expected, for example because of an epidemic, which burdens life insurance. Longevity risk: they live longer, which burdens annuities and pensions. An insurer with both businesses has a natural hedge. In addition risks can be passed to reinsurers or transferred to the capital market with longevity or mortality bonds and swaps.', ['earlier: life insurance', 'longer: annuities', 'natural hedge, derivatives']],
      ['Explain loss ratio, expense ratio, combined ratio and operating ratio.', 'Loss ratio: claims in relation to premiums earned. Expense ratio: costs of acquisition and administration in relation to premiums. Their sum is the combined ratio; below 100% the underwriting is profitable. If dividends to policyholders are added and investment income is deducted, one obtains the operating ratio, which shows overall profitability. A combined ratio of over 100% can be offset by investment income.', ['claims, costs', 'below 100%', 'investment income']],
      ['Distinguish moral hazard from adverse selection and name countermeasures.', 'Moral hazard is a change in behaviour because of the insurance: greater carelessness or more claims. Countermeasures: deductibles, co-insurance, payout limits. Adverse selection arises because customers know their risk better than the insurer: at a uniform price it is mainly bad risks that insure. Countermeasures: gathering information before the contract and setting prices according to risk.', ['behaviour after', 'selection before', 'deductible / information']],
      ['Compare defined benefit and defined contribution plans.', 'With a defined benefit plan the employer promises a pension by formula and bears investment, interest rate and longevity risk; a shortfall burdens the company. With a defined contribution plan only the contribution is fixed; the pension depends on the returns, and the employee bears the risk. In a defined benefit plan all contributions go into one pot, in the other each person has an account. The trend is away from promises.', ['formula, risk of employer', 'contribution, risk of employee', 'pot / account']],
    ],
    probs: [
      ['Premium (4 points)', 'Two-year term insurance, 100,000. Probability of death 1.0% in the first and 1.1% in the second year. Interest rate 4% (annual), payout mid-year, premiums at the beginning. Break-even premium?', [
        ['Payouts', T`$$1000\cdot 1.04^{-0.5} + 99{,}000\cdot 0.011\cdot 1.04^{-1.5} = 980.6 + 1026.8 = 2007.4$$`],
        ['Premiums', T`$$1 + 0.99/1.04 = 1.9519$$`],
        ['Premium', T`$$2007.4/1.9519 = 1{,}028$$`]]],
      ['Ratios (2 points)', 'Premiums 500, claims 370, costs 145, dividends 5, investment income 30. Combined and operating ratio?', [
        ['Combined', T`$$74\% + 29\% = 103\%$$`],
        ['Operating', T`$$103 + 1 - 6 = 98\%:\ \text{profitable overall}$$`]]],
      ['Contributions (3 points)', '45 years of work, 18 years of retirement, real return 0%, pension 70% of salary. Contribution? What if people live 5 years longer?', [
        ['Basis', T`$$0.7\cdot 18/45 = 28\%$$`],
        ['Longer', T`$$0.7\cdot 23/45 = 35.8\%$$`]]],
      ['Deductible (2 points)', 'Claims: 60% of 200, 30% of 1,000, 10% of 6,000 euros. Expected payment per claim without and with a deductible of 300?', [
        ['Without', T`$$120 + 300 + 600 = 1{,}020$$`],
        ['With', T`$$0 + 210 + 570 = 780:\ -24\%,\ \text{and 60\% fewer cases}$$`]]],
      ['Survival (2 points)', 'P(death at 70) = 2.3%, at 71 = 2.5%. Probability that a 70-year-old dies in the second year?', [
        ['Survival', T`$$0.977$$`],
        ['Result', T`$$0.977\cdot 0.025 = 2.44\%$$`]]],
    ],
    mcq: [
      ['Which contract pays with certainty at some point?', ['whole life insurance', 'term life insurance', 'motor insurance', 'CAT bond'], 0, 'Everybody dies at some time. With term insurance the period may expire without payment.'],
      ['Longevity risk mainly burdens the seller of:', ['annuities', 'term life insurance', 'fire insurance', 'motor insurance'], 0, 'Whoever lives longer receives payments for longer. With term life insurance a long life is an advantage for the insurer.'],
      ['Loss ratio 68%, expense ratio 27%. The combined ratio is:', ['95%', '41%', '5%', '105%'], 0, '68% + 27% = 95%. Below 100% the insurance business itself earns money.'],
      ['A deductible primarily reduces:', ['moral hazard', 'longevity risk', 'interest rate risk', 'the expense ratio to zero'], 0, 'Whoever pays part of the damage takes more care. Small claims also disappear.'],
      ['Medical examinations before taking out life insurance reduce:', ['adverse selection', 'moral hazard', 'catastrophe risk', 'investment risk'], 0, 'Those who know they are ill would like insurance most. The examination puts both sides on the same level of knowledge.'],
      ['In a defined contribution plan, investment risk is borne by:', ['the employee', 'the employer', 'the state', 'the insurer'], 0, 'The contribution is fixed, the pension is not. With defined benefits it is the other way round.'],
      ['CAT bonds are attractive to investors because:', ['their returns hardly correlate with the share market', 'they are risk-free', 'they have no coupon', 'they rise after catastrophes'], 0, 'Whether a hurricane comes does not depend on the economy. The capital may nevertheless be lost.'],
      ['Compared with life insurers, property and casualty insurers hold:', ['more equity, because claims are less predictable', 'less equity', 'only long-term bonds', 'no reinsurance'], 0, 'A hurricane may cost a multiple of the normal year. Mortality, by contrast, is quite stable.'],
      ['Mortality 10% higher than expected. A company with term insurance and annuities:', ['loses on the first and gains on the second', 'loses on both', 'gains on both', 'is not affected'], 0, 'More must be paid on deaths, but fewer annuities. The two businesses hedge each other in part.'],
      ['Solvency II requires capital for losses up to a one-year confidence level of:', ['99.5%', '95%', '99.96%', '90%'], 0, 'The insurer should fail at most once in 200 years.'],
      ['How does the guaranty system of US insurers differ from that of banks?', ['There is no permanent fund; surviving insurers contribute afterwards.', 'It covers unlimited amounts.', 'It is run by the central bank.', 'It covers shareholders.'], 0, 'Banks pay regularly into a fund. With insurers, the healthy ones are only asked when one has failed.'],
      ['Surplus premiums arise in the early years of whole life insurance because:', ['the level premium exceeds the current risk of death', 'the insured never dies', 'interest rates fall', 'costs are negative'], 0, 'Young people pay more than their risk costs. The surplus is invested and later covers the higher risk of old age.'],
    ],
    sum: {
      formulas: [['premium', T`$\frac{S\sum {}_tp_x\,q_{x+t}\,v^{t+0.5}}{\sum {}_tp_x\,v^t}$`, 'payout mid-year'], ['combined ratio', T`$\text{loss} + \text{expense}$`, 'below 100%: underwriting profit'], ['operating ratio', T`$\text{combined} + \text{dividends} - \text{investment income}$`, ''], ['pension contribution', T`$b\,A(l)/s(w)$`, 'real terms']],
      mistakes: [['The premium is sum times average mortality.', 'Discount and consider who still pays.'], ['Combined ratio over 100% = overall loss.', 'Investment income may compensate.'], ['Moral hazard is dishonesty before the contract.', 'That is adverse selection.'], ['The mortality of the second year applies to all.', 'Only to the survivors of the first.']],
      terms: [['term / whole life', 'limited / for life'], ['annuity', 'income until death'], ['long-tail', 'claims that appear years later'], ['CAT bond', 'investors bear catastrophe risk'], ['Solvency II', 'EU capital rules for insurers']],
      goals: [['Categories of insurers, ratios', '<a href="#is-pc">Part 2</a>, T3, P2'], ['Mortality tables, premiums, types of life insurance', '<a href="#is-mort">Part 1</a>, T1, P1, P5'], ['Mortality and longevity risk', 'Part 1, T2'], ['Moral hazard, adverse selection, capital, guaranty', '<a href="#is-mh">Part 3</a>, T4, P4'], ['Pension plans', '<a href="#is-pen">Part 4</a>, T5, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/banks">Banks</a>. Next: <a href="#/frm1fmp/funds">Fund Management</a>.',
    },
    defs: { S: ['Sum insured', ''], q: ['Probability of dying within a year at this age', ''], p: ['Probability of still being alive after t years', ''], v: ['Discount factor for one year', ''], b: ['Pension as share of salary', ''] },
    symbols: [['S', 'S'], ['q_{x+t}', 'q'], ['{}_tp_x', 'p'], ['v^t', 'v'], ['b', 'b']],
    terms: [['actuary', 'Mathematician who calculates insurance and pensions.'], ['deductible', 'Part of a loss that the insured bears.'], ['co-insurance', 'The insurer reimburses only a percentage of the loss.'], ['underwriting', 'Checking and accepting risks.']],
  });
})();
