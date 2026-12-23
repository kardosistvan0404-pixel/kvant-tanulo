/* FRM Part II · Credit Risk · Understanding the Securitisation of Subprime Credit
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const pmt = (B, r, n) => B * r / 12 / (1 - (1 + r / 12) ** -n), bal = (B, r, n, k) => { const p = pmt(B, r, n); return B * (1 + r / 12) ** k - p * ((1 + r / 12) ** k - 1) / (r / 12); };
  function vizFri(root) {
    caseLab(root, 'Which friction is this?', 'Between whom does the problem lie?', [
      ['A broker sells an elderly couple a loan with a low starting rate without mentioning that the instalment will rise by 40% in two years.', 0, '1. Borrower and originator', 'Predatory lending: the borrower does not understand the product.'],
      ['The lender passes on loans with invented incomes to the investment bank.', 1, '2. Originator and arranger', 'Borrower and lender may both deceive the arranger. Warranties to buy back help only if the lender has capital.'],
      ['The investment bank puts the worse loans into the securitisation and keeps the better ones.', 2, '3. Arranger and third parties', 'Adverse selection: the seller knows more than warehouse lender, agency and asset manager.'],
      ['A homeowner in trouble stops repairing the roof and paying house insurance.', 3, '4. Servicer and borrower', 'Moral hazard: the borrower no longer benefits from effort. Escrow accounts for tax and insurance help.'],
      ['The company collecting payments delays foreclosure because it earns fees meanwhile.', 4, '5. Servicer and third parties', 'Moral hazard: its interest differs from that of investors.'],
      ['A fund manager buys whatever AAA tranche yields the most, without research; the clients do not notice.', 5, '6. Asset manager and investor', 'Principal-agent: guidelines refer to ratings only and not to the type of asset.'],
      ['Models of the agency had never seen a nationwide fall in house prices.', 6, '7. Investor and rating agency', 'Model error; the agency is paid by the arranger.'],
    ], ['Borrower and originator', 'Originator and arranger', 'Arranger and third parties', 'Servicer and borrower', 'Servicer and third parties', 'Asset manager and investor', 'Investor and rating agency']);
  }

  function vizArm(root) {
    const f = frame(root, 'The 2/28 loan: what happens after two years?', 'Loan over 30 years: fixed for two years, then index plus margin, adjusted every six months.');
    const B = slider(f.ctr, { label: 'Loan', min: 50000, max: 500000, step: 10000, value: 200000, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Starting rate', min: 0.03, max: 0.1, step: 0.0025, value: 0.0775, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Index (interbank rate) after two years', min: 0, max: 0.08, step: 0.0025, value: 0.0525, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Margin', min: 0.02, max: 0.08, step: 0.0025, value: 0.06, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Maximum rise per half-year', min: 0.005, max: 0.05, step: 0.005, value: 0.015, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Monthly income', min: 1500, max: 12000, step: 100, value: 3600, format: n0 }, upd);
    function upd() {
      const P0 = pmt(B.value, r.value, 360), tgt = i.value + m.value, S = []; let b = B.value, R = r.value, p = P0; for (let k = 1; k <= 60; k++) { if (k >= 25 && (k - 25) % 6 === 0) { R = tgt > R ? Math.min(tgt, R + c.value) : Math.max(tgt, R - c.value); p = pmt(b, R, 361 - k); } S.push([k / 12, p]); b = b * (1 + R / 12) - p; }
      const mx = Math.max(...S.map(s => s[1])), last = S[59][1];
      draw(f.plot, { height: 200, x: { domain: [0, 5], label: 'Years', format: n0 }, y: { domain: [0, Math.max(mx, y.value * 0.5) * 1.1], label: 'Monthly instalment', format: n0 }, legend: [{ label: 'instalment', color: C2 }, { label: '40% of income', color: MUTED }], series: [{ type: 'line', data: S.flatMap(([t, v], k) => [[t - 1 / 12, v], [t, v]]), color: C2, width: 3 }, { type: 'hline', value: 0.4 * y.value, color: MUTED }] });
      f.out.innerHTML = `<span>Instalment: <b>${n0(P0)}</b> → <b>${n0(last)}</b> (${h0(last / P0 - 1)})</span><span>Share of income: <b>${p0(P0 / y.value)}</b> → <b>${p0(last / y.value)}</b></span>`;
      explain(f.calc, [
        ['Instalment at the beginning:', T`${F(B.value, 0)}\cdot\frac{${F(r.value, 4)}/12}{1 - (1 + ${F(r.value, 4)}/12)^{-360}} = ${F(P0, 0)}`],
        ['New rate after all adjustments:', T`${P(i.value, 2)} + ${P(m.value, 2)} = ${P(tgt, 2)}`],
        ['The loan was not designed to be kept for 30 years but to be refinanced after two. This only worked as long as house prices rose.', null],
      ]);
    }
    upd();
  }

  function vizRef(root) {
    const f = frame(root, 'Refinancing depends on the house price', 'Loan taken out with little own money.');
    const l = slider(f.ctr, { label: 'Loan to value at the beginning (including second mortgage)', min: 0.6, max: 1, step: 0.01, value: 0.95, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Change in house prices per year', min: -0.15, max: 0.15, step: 0.01, value: 0.08, format: h0 }, upd);
    const x = slider(f.ctr, { label: 'Highest loan to value a new lender accepts', min: 0.6, max: 1, step: 0.01, value: 0.95, format: p0 }, upd);
    function upd() {
      const X = linspace(0, 5, 40), L = t => l.value * (1 - 0.008 * t) / (1 + g.value) ** t, q = L(2), k = 1.03 * q; // 3% fees added
      draw(f.plot, { height: 190, x: { domain: [0, 5], label: 'Years', format: n0 }, y: { domain: [Math.min(0.4, L(5) * 0.95), Math.max(1.1, L(5) * 1.05)], label: 'Loan / value of the house', format: p0 }, series: [{ type: 'line', data: X.map(t => [t, L(t)]), color: C1, width: 3 }, { type: 'hline', value: 1, color: C2 }, { type: 'hline', value: x.value, color: MUTED }, { type: 'points', data: [[2, q]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>After two years: loan to value <b>${p0(q)}</b></span><span>${k <= x.value ? 'Refinancing <b>possible</b>' : q > 1 ? '<b>Underwater</b>: house worth less than the loan' : 'Refinancing <b>not possible</b>'}</span>`;
      explain(f.calc, [
        ['Loan to value after two years:', T`\frac{${F(l.value, 2)}\cdot 0.984}{(1 ${g.value < 0 ? '-' : '+'} ${F(Math.abs(g.value), 2)})^2} = ${F(q, 3)}`],
        ['Together with 3% costs it must be below the new lender’s limit:', T`${F(k, 3)}\ ${k <= x.value ? T`\le` : T`\gt`}\ ${F(x.value, 2)}`],
        ['Rising prices hid the weakness of the loans for years: whoever could not pay sold at a profit. In 2006 all of this ended at the same time everywhere.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Protection of a subprime deal', 'Pool of 1,000 million. Share of tranches typical of 2006 (own figures).');
    const d = slider(f.ctr, { label: 'Loans in foreclosure over the term', min: 0, max: 0.7, step: 0.01, value: 0.1, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Loss severity', min: 0.1, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Excess spread per year', min: 0, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const y = slider(f.ctr, { label: 'Average life of the loans (years)', min: 1, max: 6, step: 0.5, value: 2.5, format: n1 }, upd);
    function upd() {
      const L = 1000 * d.value * l.value, ES = 1000 * x.value * y.value * (1 - d.value / 2) * 0.8, C = [['Excess spread', ES], ['Overcollateralisation (1.5%)', 15], ['BB and equity (3%)', 30], ['BBB (5%)', 50], ['A and AA (12.5%)', 125], ['AAA (78%)', 780]]; let r = L; const R = C.map(([n, s]) => { const u = Math.min(r, s); r -= u; return [n, s, u]; });
      f.plot.innerHTML = bars(R.map((c, i) => ({ label: c[0], off: 0, w: c[1] > 0 ? 100 * c[2] / c[1] : 0, color: C2, text: `${n0(c[2])} of ${n0(c[1])} million lost` })));
      const h = R.filter(c => c[2] > 0.5).pop();
      f.out.innerHTML = `<span>Pool loss: <b>${n0(L)} million</b> (${p1(L / 1000)})</span><span>Highest layer hit: <b>${h ? h[0] : 'none'}</b></span>`;
      explain(f.calc, [
        ['Losses:', T`1000\cdot ${F(d.value, 2)}\cdot ${F(l.value, 2)} = ${F(L, 0)}`],
        ['Excess spread disappears faster if good borrowers repay early and expensive ones default. Rises in the index reduced it further: loans were fixed for two years, notes floating.', null],
        ['Shifting interest: AAA receives all early repayments of principal in the first three years; afterwards money may be released to lower classes if triggers are met.', null],
      ]);
    }
    upd();
  }

  function vizTtc(root) {
    const f = frame(root, 'Through-the-cycle rating amplifies the cycle', 'Protection demanded for AAA depending on house price growth.');
    const g = slider(f.ctr, { label: 'House price growth at present', min: -0.1, max: 0.15, step: 0.01, value: 0.1, format: h0 }, upd);
    const s = slider(f.ctr, { label: 'How strongly agencies react', min: 0, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const q = k => Math.min(0.6, Math.max(0.05, 0.2 - 1.2 * k * s.value)), X = linspace(-0.1, 0.15, 60), e = q(g.value), sup = 1 / e;
      draw(f.plot, { height: 190, x: { domain: [-0.1, 0.15], label: 'House price growth', format: h0 }, y: { domain: [0, 0.5], label: 'Protection demanded for AAA', format: p0 }, series: [{ type: 'line', data: X.map(k => [k, Math.min(0.5, q(k))]), color: C1, width: 3 }, { type: 'points', data: [[g.value, Math.min(0.5, e)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Protection: <b>${p0(e)}</b></span><span>Loans financed by one unit of risk capital: <b>${n1(sup)}</b></span>`;
      explain(f.calc, [
        ['Loans per unit of risk capital:', T`\frac{1}{${F(e, 2)}} = ${F(sup, 1)}`],
        ['In order for ratings to remain stable through the cycle, protection for new deals must be raised when the economy weakens. In a boom less is needed: more loans, higher prices, still less protection. In a slump the reverse.', null],
        ['With corporate ratings this does not happen in the same way, since the company can react itself; a pool is fixed.', null],
      ]);
    }
    upd();
  }

  function vizCor(root) {
    const f = frame(root, 'Same rating, different behaviour', 'Share of rated securities that default in a year, depending on the economy. Average equal.');
    const p = slider(f.ctr, { label: 'Average default probability', min: 0.001, max: 0.05, step: 0.001, value: 0.01, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'State of the economy (standard deviations)', min: -3, max: 3, step: 0.1, value: -2, format: s1 }, upd);
    function upd() {
      let a = -8, b = 8; for (let i = 0; i < 60; i++) { const q = (a + b) / 2; if (normCdf(q) < p.value) a = q; else b = q; } const g = (x, r) => normCdf((a - Math.sqrt(r) * x) / Math.sqrt(1 - r)), X = linspace(-3, 3, 60);
      draw(f.plot, { height: 200, x: { domain: [-3, 3], label: 'Economy', format: n0 }, y: { domain: [0, Math.min(1, g(-3, 0.7) * 1.05)], label: 'Defaults', format: p0 }, legend: [{ label: 'corporate bonds (ρ = 0.15)', color: C1 }, { label: 'mortgage tranches (ρ = 0.7)', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, g(x, 0.15)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, g(x, 0.7)]), color: C2, width: 3 }, { type: 'vline', value: m.value, color: MUTED }] });
      f.out.innerHTML = `<span>Now: companies <b>${p1(g(m.value, 0.15))}</b>, tranches <b>${p1(g(m.value, 0.7))}</b></span>`;
      explain(f.calc, [['In a pool company-specific luck averages out: what remains is the economy. A tranche therefore almost never defaults, and then together with all the others. The letter AAA hides this difference.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/subprime', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 18',
    title: 'Understanding the Securitisation of Subprime Credit',
    lead: 'Between a family in California and a pension fund in Norway there were seven intermediaries in 2006. Each knew more than the next, and each was paid for passing things on. This chapter follows a subprime loan through the chain, looks for the places where care was lost, and asks why AAA did not mean what everyone thought.',
    tex: T`\text{protection} = \htmlClass{c-beta}{\text{subordination}} + \text{overcollateralisation} + \htmlClass{c-prem}{\text{excess spread}}`,
    legend: [['c-beta', 'other investors lose first'], ['c-prem', 'interest surplus: disappears if loans are repaid']],
    story: [
      ['sm-fri', '<g fill="currentColor"><circle cx="12" cy="32" r="6"/><circle cx="28" cy="32" r="6"/><circle cx="44" cy="32" r="6"/><circle cx="76" cy="32" r="6"/><circle cx="92" cy="32" r="6"/><circle cx="108" cy="32" r="6"/></g><circle cx="60" cy="32" r="8" fill="var(--hero-accent)"/><path d="M12 32 H108" stroke="currentColor" stroke-width="3"/>', 'Seven frictions', 'Who knows more than whom?'],
      ['sm-pred', '<path d="M18 54 V30 L42 12 L66 30 V54 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M74 46 H86 V34 H98 V20 H110" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Predatory lending', 'Loans that harm'],
      ['sm-rat', '<text x="60" y="36" font-size="26" text-anchor="middle" fill="currentColor" font-weight="700">AAA</text><path d="M20 48 C40 42 52 58 70 48 S96 46 104 52" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Rating', 'Same letters, other meaning'],
      ['sm-deal', '<rect x="28" y="6" width="64" height="34" fill="currentColor"/><rect x="28" y="42" width="64" height="8" fill="currentColor" opacity=".5"/><rect x="28" y="52" width="64" height="6" fill="var(--hero-accent)"/>', 'Deal structure', 'Where losses go'],
    ],
    secs: [
      ['sm-theory', '0. Theory', 'A long chain', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Subprime</b><p>Borrowers with weak credit history: FICO under about 660, earlier arrears, high debt service.</p></div>
<div><b>Alt-A, jumbo</b><p>Good history but missing proof; amounts above the agencies’ limit.</p></div>
<div><b>Hybrid ARM</b><p>Fixed first, then variable: 2/28 or 3/27.</p></div>
<div><b>Arranger</b><p>Bank that buys loans, sets up the trust and sells.</p></div>
<div><b>Warehouse lender</b><p>Finances loans until they are sold.</p></div>
<div><b>Representations and warranties</b><p>Promise to take back faulty loans.</p></div>
<div><b>Adverse selection</b><p>The better informed sell the worse goods.</p></div>
<div><b>Moral hazard</b><p>Lack of care because others bear the loss.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Subprime loans became possible in the US when interest limits were abolished in 1980. In 2001 they were about 9% of new mortgages, in 2006 over 20%, and three quarters of them were securitised. In early 2007 the first large lender, New Century, filed for bankruptcy. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: information is lost at each hand-over</h3>
<p>Every sale is a place where someone knows more than the next person. In good chains reputation, retention, warranties and examination prevent abuse. When business was at its best, all of these were neglected at once.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. House prices do not fall nationwide.</b> True of the data since the Second World War, wrong in 2007.</p>
<p><b>2. Borrowers can refinance after two years.</b> Only with rising prices.</p>
<p><b>3. A rating means the same for all products.</b></p>
</div>`],
      ['sm-fri', '1. Seven frictions', 'Who knows more than whom?', T`
<deal dealCh>
<viz vizFri>
<table class="t"><thead><tr><th>Friction</th><th>Remedy</th><th>Why did it fail?</th></tr></thead><tbody>
<tr><td>1 Borrower / originator</td><td>consumer protection laws</td><td>products too complex, brokers unregulated</td></tr>
<tr><td>2 Originator / arranger</td><td>examination, warranties</td><td>lenders without capital to take loans back</td></tr>
<tr><td>3 Arranger / third parties</td><td>reputation, own stake, haircuts on warehouse lines</td><td>own stake sold on, much liquidity in search of returns</td></tr>
<tr><td>4 Servicer / borrower</td><td>escrow accounts, forbearance</td><td>house without equity</td></tr>
<tr><td>5 Servicer / third parties</td><td>rating of servicers, master servicer</td><td>overload</td></tr>
<tr><td>6 Asset manager / investor</td><td>investment guidelines, research</td><td>guidelines knew only ratings, not product types</td></tr>
<tr><td>7 Investor / agency</td><td>reputation, published criteria</td><td>errors in models, paid by the arranger</td></tr>
</tbody></table>
<p>The main causes of the subprime collapse lie in 1, 2, 3, 6 and 7. The chain: complex products; managers chasing returns without research; arrangers who could sell anyway, so did not check; lenders who noticed this; and agencies that gave everything a stamp.</p>`],
      ['sm-pred', '2. Predatory lending', 'Loans that harm', T`
<table class="t"><thead><tr><th>Predatory lending</th><th>Predatory borrowing</th></tr></thead><tbody>
<tr><td>loan makes the borrower worse off than no loan: hidden costs, steering to dearer products, refinancing without benefit</td><td>borrower deceives the lender: false income, own use pretended, false valuations</td></tr>
<tr><td>victim: borrower</td><td>victim: arranger and investor</td></tr>
</tbody></table>
<viz vizArm>
<viz vizRef>`],
      ['sm-rat', '3. Rating', 'Same letters, other meaning', T`
<table class="t"><thead><tr><th></th><th>Corporate rating</th><th>ABS rating</th></tr></thead><tbody>
<tr><td>Basis</td><td>analyst’s judgement, individual risk</td><td>quantitative model, systematic risk</td></tr>
<tr><td>Forecast</td><td>company adapts, may raise capital</td><td>pool is fixed; depends on forecasts of the economy</td></tr>
<tr><td>Dependence</td><td>much idiosyncratic risk</td><td>almost only common factors: losses together</td></tr>
<tr><td>History</td><td>ninety years</td><td>few years, all favourable</td></tr>
<tr><td>Same average, but</td><td>defaults spread over years</td><td>clustered; larger downgrades</td></tr>
</tbody></table>
<viz vizCor>
<viz vizTtc>`],
      ['sm-deal', '4. Deal structure', 'Where losses go', T`
<viz vizCap>
<ul><li><b>Subordination:</b> AAA about 80%, below it six to ten mezzanine classes, equity.</li><li><b>Overcollateralisation:</b> loans exceed bonds by 1 to 3%, target restored with excess spread.</li><li><b>Excess spread:</b> 2 to 3% a year initially: first line of defence.</li><li><b>Shifting interest:</b> early principal goes first to senior; after 36 months step-down if tests are passed.</li><li><b>Triggers:</b> on high arrears no release to junior classes.</li></ul>
<p>In general: <a href="#/frm2cr/structured">Structured credit risk</a>, <a href="#/frm2cr/securitisation">Securitisation</a>, course of the crisis: <a href="#/frm1fd/crisis">The credit crisis (Part I)</a>.</p>`],
      ['sm-prac', 'In practice', 'What an investor should check today', T`
<ol class="steps">
<li><b>Look at the chain</b><span class="who">fund analyst</span><p>Who granted the loans, who earns by volume?</p></li>
<li><b>Demand retention</b><span class="who">fund analyst</span><p>Originator keeps at least 5%, unhedged.</p></li>
<li><b>Examine a sample</b><span class="who">external firm</span><p>300 files: income confirmed in 94%.</p></li>
<li><b>Analyse layers</b><span class="who">fund analyst</span><p>Low score, high LTV and no proof together: risk layering.</p></li>
<li><b>Own model</b><span class="who">quantitative analyst</span><p>House prices −25% everywhere.</p></li>
<li><b>Read triggers</b><span class="who">lawyer</span><p>When does money go to junior classes?</p></li>
<li><b>Compare the spread</b><span class="who">portfolio manager</span><p>Why does this AAA pay 40 bp more than others?</p></li>
<li><b>Monitor</b><span class="who">fund analyst</span><p>Arrears after 60 days by month of origination.</p></li>
</ol>`],
    ],
    deals: { dealCh: { w: 740, h: 300, aria: 'Chain of a subprime securitisation', nodes: { B: { x: 85, y: 75, label: 'Borrower', sub: '', kind: 'mkt', w: 120 }, O: { x: 280, y: 75, label: 'Originator', sub: 'and broker', kind: 'bank', w: 120 }, A: { x: 470, y: 75, label: 'Arranger', sub: 'and trust', kind: 'me', w: 120 }, M: { x: 655, y: 75, label: 'Asset manager', sub: '', kind: 'bank', w: 130 }, S: { x: 280, y: 235, label: 'Servicer', sub: '', kind: 'bank', w: 120 }, R: { x: 470, y: 235, label: 'Rating agency', sub: '', kind: 'mkt', w: 130 }, I: { x: 655, y: 235, label: 'Investor', sub: '', kind: 'mkt', w: 120 } }, edges: [{ from: 'B', to: 'O', label: '1', color: 'c2' }, { from: 'O', to: 'A', label: '2', color: 'c2' }, { from: 'A', to: 'M', label: '3', color: 'c2' }, { from: 'B', to: 'S', label: '4', color: 'c3' }, { from: 'S', to: 'A', label: '5', color: 'c3' }, { from: 'M', to: 'I', label: '6', color: 'c2' }, { from: 'R', to: 'I', label: '7', color: 'c2' }], caption: 'The numbers denote the frictions in the table. At each arrow one side knows more than the other or bears no consequences.' } },
    viz: { vizFri, vizArm, vizRef, vizCor, vizTtc, vizCap },
    qa: [
      ['Describe the seven frictions in subprime securitisation.', 'Between borrower and originator: predatory lending. Between originator and arranger: predatory borrowing and lending. Between arranger and warehouse lender, agency and asset manager: adverse selection. Between servicer and borrower: moral hazard. Between servicer and third parties: moral hazard. Between asset manager and investor: principal-agent problem. Between investor and rating agency: model errors and conflicts of interest.', ['information advantage', 'moral hazard', 'principal-agent']],
      ['Which frictions contributed most to the crisis and how did they work together?', 'Products were too complex for many borrowers. Asset managers bought by rating without research, since guidelines did not distinguish structured products from corporate bonds. As demand was assured, arrangers had little reason to examine lenders, and these lowered their standards. The agencies assigned high ratings using faulty models, which kept the system running.', ['1, 6, 3, 2, 7', 'no research', 'standards fell']],
      ['Distinguish predatory lending and predatory borrowing.', 'Predatory lending is the granting of loans that make the borrower worse off, for example through concealed costs, unnecessary refinancing or steering to more expensive products. Predatory borrowing is deception by the borrower, such as invented incomes, often tolerated or encouraged by the broker. In the first case the borrower is the victim, in the second the arranger and the investors.', ['borrower harmed', 'lender deceived']],
      ['How do ABS ratings differ from corporate ratings?', 'ABS ratings rely on models and forecasts of the economy, since the pool is fixed and cannot react. Individual risk is diversified, so systematic risk dominates and defaults are clustered. Corporate ratings are based on analysts’ judgement of individual companies. The same letter may reflect the same average expected loss, but with quite different variability over time.', ['model versus judgement', 'systematic risk', 'clustered']],
      ['How can through-the-cycle ratings of ABS amplify the housing cycle?', 'To keep ratings of securities stable, the protection demanded for new deals must depend on the economic situation. In a boom expected losses are low, so less protection is demanded, which makes lending cheaper, increases supply and raises prices. In a slump protection is raised, credit becomes scarce and prices fall further. So the rating method itself is procyclical.', ['protection varies', 'boom: cheaper credit', 'slump: scarce credit']],
    ],
    probs: [
      ['Reset of the instalment (4 points)', 'Loan 200,000 over 30 years, two years at 7.75%, then 11.25%. Instalment before and after (remaining debt 196,600; 336 months)?', [
        ['Before', T`$$\frac{200000\cdot 0.006458}{1 - 1.006458^{-360}} = 1{,}433$$`],
        ['After', T`$$\frac{196600\cdot 0.009375}{1 - 1.009375^{-336}} = 1{,}927$$`],
        ['Increase', T`$$+34\%$$`]]],
      ['Refinancing (3 points)', 'Loan to value 95%, after two years 1.6% repaid. Prices +8% a year or −5% a year. New loan to value?', [
        ['+8%', T`$$0.935/1.1664 = 80\%:\ \text{possible}$$`],
        ['−5%', T`$$0.935/0.9025 = 104\%:\ \text{underwater}$$`]]],
      ['Losses in the structure (3 points)', 'Pool 1,000 million, 25% foreclosures, loss 50%. Excess spread collects 40 million, overcollateralisation 15, BB and equity 30, BBB 50, A and AA 125. Who loses?', [
        ['Loss', T`$$125\ \text{million}$$`],
        ['Absorbed', T`$$40 + 15 + 30 = 85$$`],
        ['BBB', 'Loses the remaining 40 of 50 million; A and higher unharmed.']]],
      ['Warehouse line (2 points)', 'An arranger funds 500 million of loans with 485 million from a warehouse lender. Loans fall by 5%. Equity left?', [
        ['Value', T`$$475 \lt 485$$`],
        ['Meaning', 'The haircut of 3% is used up; margin call that the lender cannot meet.']]],
      ['Procyclicality (2 points)', 'Protection for AAA falls from 25% to 10% in a boom. Volume of loans possible with 10 billion of risk capital?', [
        ['25%', T`$$40\ \text{billion}$$`],
        ['10%', T`$$100\ \text{billion}$$`]]],
    ],
    vignette: '<p><b>Case.</b> In 2006 pension fund Nordsee instructed its manager to buy “only AAA”. The manager bought AAA tranches of subprime deals with a yield 30 bp above corporate bonds of the same rating, without informing the fund. The pool: average FICO 625, 45% without proof of income, combined LTV 96%, 80% hybrid 2/28 loans. The originator had promised to take back faulty loans, but had equity of 20 million with 8 billion of loans sold. In 2007 house prices stopped rising.</p>',
    mcq: [
      ['Case: the relation between fund and manager is an example of:', ['principal-agent problem (friction 6)', 'predatory lending', 'moral hazard of the servicer', 'warehouse risk'], 0, 'The guideline named only ratings, so the manager could take additional risk unnoticed.'],
      ['Case: the promise of the originator is:', ['practically worthless because of insufficient capital', 'full protection', 'better than overcollateralisation', 'forbidden'], 0, '20 million against 8 billion: 0.25%.'],
      ['Case: the end of rising prices leads to defaults since:', ['borrowers can no longer refinance before the instalment rises', 'the index falls', 'loans become due at once', 'FICO scores are abolished'], 0, 'With an LTV of 96% there is no equity.'],
      ['Case: the additional yield of 30 bp indicates that:', ['the market saw more risk than the rating expressed', 'the tranche was cheaper by mistake', 'AAA is always equal', 'the tranche was guaranteed by the state'], 0, 'The same letters do not mean the same systematic risk.'],
      ['A 2/28 loan is:', ['fixed for two years, then variable for 28 years', 'fixed for 28 years, then variable for two', 'a loan with 2.8% interest', 'a loan with two borrowers'], 0, 'The instalment typically rises considerably after two years.'],
      ['Predatory borrowing is:', ['deception by the borrower, for example false income', 'excessive interest demanded by the lender', 'borrowing against shares', 'early repayment'], 0, 'The victims are arranger and investors.'],
      ['The first protection against losses in a subprime deal is:', ['excess spread', 'the AAA tranche', 'the mezzanine class', 'the servicer’s capital'], 0, 'Only afterwards overcollateralisation and the lowest classes follow.'],
      ['The arranger’s information advantage over the asset manager leads to:', ['adverse selection', 'diversification', 'lower returns for the arranger', 'more transparency'], 0, 'It can sell the bad loans and keep the good ones.'],
      ['Compared with corporate ratings, ABS ratings depend more on:', ['systematic risk and forecasts of the economy', 'the management’s strategy', 'idiosyncratic risk', 'accounting rules'], 0, 'In a pool individual risks cancel out.'],
      ['The interest rate mismatch in many subprime deals was:', ['loans fixed for two years against floating notes', 'fixed notes against floating loans', 'different currencies', 'zero interest on notes'], 0, 'When short rates rose from 2004 on, excess spread shrank.'],
      ['Servicers may act against investors’ interests when:', ['their fees grow with the duration of arrears', 'they foreclose at the best time', 'they are paid by results', 'they inform on time'], 0, 'Costs of delay are borne by investors.'],
      ['Procyclical ratings of securitisations mean that:', ['in a boom less protection is demanded', 'ratings never change', 'protection is constant', 'in a slump more loans are granted'], 0, 'This increases lending and house prices in the boom and reverses it in the slump.'],
    ],
    sum: {
      formulas: [['instalment', T`$\tfrac{B\,r/12}{1-(1+r/12)^{-n}}$`, ''], ['loan to value after t years', T`$\tfrac{L}{V(1+g)^t}$`, ''], ['protection', 'excess spread + overcollateralisation + subordination', ''], ['loans per risk capital', '1 / protection', '']],
      mistakes: [['All seven frictions were equally important.', '1, 2, 3, 6, 7.'], ['AAA = AAA.', 'Different systematic risk.'], ['Warranties protect.', 'Only with capital behind them.'], ['Predatory borrowing harms the borrower.', 'It harms the investor.']],
      terms: [['FICO', 'US credit score (300 to 850)'], ['escrow', 'account from which tax and insurance are paid'], ['step-down', 'release of protection after 36 months'], ['risk layering', 'several weaknesses in one loan'], ['foreclosure', 'forced sale of the house']],
      goals: [['Process and frictions', '<a href="#sm-fri">Part 1</a>, T1, T2, P4'], ['Predatory lending and borrowing', '<a href="#sm-pred">Part 2</a>, T3, P1, P2'], ['Corporate and ABS rating, cycle', '<a href="#sm-rat">Part 3</a>, T4, T5, P5'], ['Features of subprime MBS', '<a href="#sm-deal">Part 4</a>, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/securitisation">An Introduction to Securitisation</a>. Next: <a href="#/frm2cr/fundamentals">Fundamentals of Credit Risk</a>.',
    },
    defs: { B: ['Loan amount', ''], r: ['Annual interest rate', ''], n: ['Number of months', ''], L: ['Remaining loan', ''], V: ['Value of the house', ''], g: ['House price growth', ''] },
    symbols: [],
    terms: [['Principal-agent', 'The agent has interests of their own.'], ['procyclical', 'Reinforcing the economic cycle.'], ['haircuts', 'Difference between value and loan granted against it.']],
  });
})();
