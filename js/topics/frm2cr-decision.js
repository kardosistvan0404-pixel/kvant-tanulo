/* FRM Part II · Credit Risk · The Credit Decision
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizEl(root) {
    const f = frame(root, 'Expected loss and the interest rate a loan needs', 'One-year loan.');
    const p = slider(f.ctr, { label: 'Probability of default PD', min: 0, max: 0.2, step: 0.0025, value: 0.02, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Loss given default LGD', min: 0, max: 1, step: 0.05, value: 0.45, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Exposure at default EAD (thousand)', min: 100, max: 5000, step: 100, value: 1000, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Funding and operating cost of the bank', min: 0, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const EL = p.value * l.value * e.value, y = (1 + r.value) / (1 - p.value * l.value) - 1;
      f.plot.innerHTML = bars([{ label: 'Repaid', off: 0, w: 100 * (1 - p.value), color: C1, text: `${p1(1 - p.value)}: principal and interest` }, { label: 'Default', off: 100 * (1 - p.value), w: 100 * p.value, color: C2, text: `${p1(p.value)}: ${n0(e.value * (1 - l.value))} recovered` }]);
      f.out.innerHTML = `<span>Expected loss: <b>${n1(EL)} thousand</b></span><span>Interest rate just covering cost and expected loss: <b>${p2(y)}</b></span>`;
      explain(f.calc, [
        ['Expected loss:', T`EL = PD\cdot LGD\cdot EAD = ${F(p.value, 4)}\cdot ${F(l.value, 2)}\cdot ${F(e.value, 0)} = ${F(EL, 1)}`],
        ['The successful loans must pay for the failed ones (loss on principal and interest):', T`(1+y)(1 - ${F(p.value, 4)}\cdot ${F(l.value, 2)}) = 1 + ${F(r.value, 4)} \Rightarrow y = ${P(y, 2)}`],
        ['The margin of a good loan is small: one failure uses up the profit of many. This is why lending is mainly about avoiding mistakes.', null],
      ]);
    }
    upd();
  }

  function vizWho(root) {
    const f = frame(root, 'Who borrows? Four kinds of analysis', 'Choose a type of borrower.');
    const D = {
      Consumer: ['many small loans, similar to each other', 'income, existing debts, payment history, stability of job', 'scoring model, automatic decision', 'low: cost per case decisive', 'unemployment, divorce, illness'],
      Corporation: ['few and larger, very different', 'cash flow, leverage, industry, management', 'analyst with annual accounts and meetings', 'high', 'cyclical slump, failed takeover'],
      'Financial institution': ['large, often short-term and unsecured', 'asset quality, capital, liquidity, confidence', 'CAMEL analysis, supervision, state support', 'high: accounts opaque', 'loss of confidence, run'],
      Sovereign: ['very large, no court can enforce payment', 'willingness and capacity: politics, debt, reserves', 'macroeconomics, political judgement', 'high', 'currency crisis, change of government'],
    };
    let k = 'Consumer';
    Object.keys(D).forEach(n => button(f, n, () => { k = n; upd(); }));
    function upd() {
      f.plot.innerHTML = table(['Question', k], ['Nature of the exposures', 'What counts most', 'Method', 'Cost per decision', 'Typical cause of default'].map((q, i) => [q, D[k][i]]));
      f.out.innerHTML = `<span>${{ Consumer: 'The law of large numbers helps: single defaults hardly matter.', Corporation: 'Accounts are the main source, but they show the past.', 'Financial institution': 'Cash flow analysis is of little help: borrowing and lending are the business itself.', Sovereign: 'A state that borrows in its own currency could always pay nominally; it may still not want to.' }[k]}</span>`;
      explain(f.calc, [['The four questions remain the same: borrower, environment, instrument, mitigants. Only the weights and tools change.', null]]);
    }
    upd();
  }

  function vizFour(root) {
    caseLab(root, 'Which element of credit risk is concerned?', 'Assign each finding to one of the four groups.', [
      ['The managing director already left suppliers unpaid at two previous companies although money was available.', 0, 'Obligor: willingness', 'He could pay but did not want to. This is a question of character, not of figures.'],
      ['The government is planning restrictions on converting money into foreign currency.', 1, 'Environment', 'Transfer risk: even a healthy borrower might not be able to pay in foreign currency.'],
      ['The loan is subordinated and runs for twelve years.', 2, 'Instrument', 'Rank and term belong to the obligation, not to the borrower.'],
      ['The parent company has signed a guarantee.', 3, 'Mitigant', 'Then the parent company must be examined with the same questions.'],
      ['Operating cash flow covers interest only 1.1 times.', 0, 'Obligor: capacity', 'There is hardly a buffer.'],
      ['Demand in the industry falls by 20% in each recession.', 1, 'Environment', 'It affects the default probability of all borrowers in the sector.'],
      ['Machines pledged are appraised at 3 million but could only be sold for 1 million at short notice.', 3, 'Mitigant', 'The value in an emergency counts, not the appraisal.'],
    ], ['Obligor', 'Environment', 'Instrument', 'Mitigants']);
  }

  function vizMit(root) {
    const f = frame(root, 'What do collateral and guarantees change?', 'Loan of 1,000.');
    const p = slider(f.ctr, { label: 'PD of the borrower', min: 0.005, max: 0.2, step: 0.005, value: 0.05, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Market value of the collateral', min: 0, max: 1500, step: 50, value: 700, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Discount in a forced sale', min: 0, max: 0.8, step: 0.05, value: 0.3, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'PD of a guarantor (20% = no real help)', min: 0.002, max: 0.2, step: 0.002, value: 0.2, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Default correlation of borrower and guarantor', min: 0, max: 0.5, step: 0.05, value: 0.1, format: n2 }, upd);
    function upd() {
      const C = Math.min(1000, v.value * (1 - h.value)), rest = 0.7, L0 = 0.7, L = (1000 - C) / 1000 * rest, j = Math.min(p.value, g.value, p.value * g.value + r.value * Math.sqrt(p.value * (1 - p.value) * g.value * (1 - g.value)));
      const E = [p.value * L0 * 1000, p.value * L * 1000, j * L0 * 1000, j * L * 1000], m = E[0];
      f.plot.innerHTML = bars(['Neither', 'Collateral', 'Guarantee', 'Both'].map((l, i) => ({ label: l, off: 0, w: 100 * E[i] / m, color: [MUTED, C1, C4, C2][i], text: n2(E[i]) })));
      f.out.innerHTML = `<span>LGD with collateral: <b>${p0(L)}</b> (without 70%)</span><span>Probability that both default: <b>${p2(j)}</b></span>`;
      explain(f.calc, [
        ['Collateral reduces the loss in default:', T`LGD = \frac{1000 - ${F(C, 0)}}{1000}\cdot 70\% = ${P(L, 0)}`],
        ['A guarantee reduces the probability of loss: both must default.', T`${F(p.value, 3)}\cdot ${F(g.value, 3)} + ${F(r.value, 2)}\sqrt{${F(p.value * (1 - p.value), 4)}\cdot ${F(g.value * (1 - g.value), 4)}} = ${F(j, 4)}`],
        ['A guarantee from a company in the same group is worth little: correlation is high precisely when it is needed.', null],
      ]);
    }
    upd();
  }

  function vizBank(root) {
    const f = frame(root, 'Insolvent, illiquid, failed', 'Bank with assets of 1,000 (of which cash 80) and deposits.');
    const l = slider(f.ctr, { label: 'Loss on loans', min: 0, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Depositors withdraw', min: 0, max: 0.6, step: 0.01, value: 0.15, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Discount in a quick sale of loans', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Capital at the beginning', min: 20, max: 150, step: 5, value: 80, format: n0 }, upd);
    function upd() {
      const D = 1000 - s.value, W = D * w.value, need = Math.max(0, W - 80), loans = 920 * (1 - l.value), sold = Math.min(loans, need / (1 - h.value)), short = need - sold * (1 - h.value), E0 = s.value - 920 * l.value, E1 = E0 - sold * h.value, st = E0 < 0 ? 'insolvent even without a run' : short > 0.01 ? 'failed: cannot pay out' : E1 < 0 ? 'made insolvent by fire sales' : need > 0 ? 'solvent, but must sell loans' : 'sound';
      f.plot.innerHTML = table(['', 'Before the withdrawal', 'After'], [['Cash', '80', n0(Math.max(0, 80 - W))], ['Loans', n0(loans), n0(loans - sold)], ['Deposits', n0(D), n0(D - W + short)], ['Equity', n1s(E0), n1s(E1)]], [4]);
      f.out.innerHTML = `<span>Status: <b>${st}</b></span>`;
      explain(f.calc, [
        ['Cash needed beyond the reserve:', T`${F(W, 0)} - 80 = ${F(W - 80, 0)}`],
        need > 0 ? ['Loans sold at a discount and the resulting loss:', T`${F(sold, 0)}\cdot ${P(h.value, 0)} = ${F(sold * h.value, 1)}`] : ['No sale necessary.', null],
        ['Insolvency: assets less than debts. Failure: closed by the authorities or unable to pay. An insolvent bank may stay open for years if depositors do not notice or trust the state; a solvent bank may fail within days.', null],
      ]);
    }
    const n1s = x => (x < 0 ? '−' : '') + n1(Math.abs(x));
    upd();
  }

  KT.chapter({
    id: 'frm2cr/decision', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 1',
    title: 'The Credit Decision',
    lead: 'Every loan begins with two questions: will they want to repay, and will they be able to? The village banker of the nineteenth century answered both by looking the customer in the eye. A modern bank uses numbers, but has not got rid of the two questions, nor of the third one: what happens if the answer was wrong?',
    tex: T`EL = \htmlClass{c-beta}{PD}\times \htmlClass{c-prem}{LGD}\times EAD`,
    legend: [['c-beta', 'willingness and capacity to pay'], ['c-prem', 'collateral, rank']],
    story: [
      ['cd-comp', '<rect x="12" y="10" width="42" height="20" rx="4" fill="var(--hero-accent)"/><rect x="66" y="10" width="42" height="20" rx="4" fill="currentColor"/><rect x="12" y="36" width="42" height="20" rx="4" fill="currentColor"/><rect x="66" y="36" width="42" height="20" rx="4" fill="currentColor"/>', 'Components of credit risk', 'Four questions'],
      ['cd-who', '<circle cx="24" cy="22" r="9" fill="var(--hero-accent)"/><path d="M10 54 C10 38 38 38 38 54 Z" fill="var(--hero-accent)"/><rect x="50" y="18" width="22" height="36" fill="currentColor"/><path d="M82 24 L98 10 L114 24 Z M84 28 H112 V54 H84 Z" fill="currentColor"/>', 'Who borrows', 'Person, company, bank, state'],
      ['cd-mit', '<path d="M60 6 L98 18 V34 C98 48 78 56 60 60 C42 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 32 L56 44 L78 20" stroke="var(--hero-accent)" stroke-width="6" fill="none"/>', 'Mitigants', 'The second line of defence'],
      ['cd-bank', '<path d="M22 24 L60 8 L98 24 Z" fill="currentColor"/><path d="M34 28 V50 M60 28 V50 M86 28 V50" stroke="currentColor" stroke-width="7"/><path d="M12 56 L52 50 L62 60 L108 52" stroke="var(--hero-accent)" stroke-width="6" fill="none"/>', 'Bank failure', 'Not the same as insolvency'],
    ],
    secs: [
      ['cd-theory', '0. Theory', 'Trust with interest', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Credit</b><p>Justified expectation that a promise to pay will be kept (from Latin credere, to believe).</p></div>
<div><b>Obligor</b><p>Whoever has to pay: borrower, issuer, counterparty.</p></div>
<div><b>Credit risk</b><p>Loss through default, deterioration, or lower recovery than expected.</p></div>
<div><b>Settlement risk</b><p>One’s own performance is made, the other’s is not.</p></div>
<div><b>PD, LGD, EAD</b><p>Probability, severity and amount.</p></div>
<div><b>Collateral</b><p>Asset the lender may sell on default.</p></div>
<div><b>Guarantee</b><p>Promise by a third party to pay.</p></div>
<div><b>Covenant</b><p>Condition in the contract, for instance a maximum leverage.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Clay tablets from Mesopotamia record loans of barley, with interest and pledges. Medieval pawnbrokers needed no credit analysis, only an idea of the value of the pledge. The analysis of accounts arose around 1900 in the United States, when banks for the first time lent large sums to companies whose owners they did not know. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a probability, not a yes or no</h3>
<p>Nobody knows whether a borrower will repay. The question is therefore: how likely is it that they will meet their obligations as agreed? The higher the uncertainty of this estimate itself, the more one asks for security.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Accounts present the situation honestly.</b> With fraud all ratios are worthless.</p>
<p><b>2. Creditors can enforce their rights.</b> Collateral is only as good as the court that hands it over.</p>
<p><b>3. PD and LGD are independent.</b> In a recession both rise together: more defaults, and lower prices for collateral.</p>
</div>`],
      ['cd-comp', '1. Components of credit risk', 'Four questions', T`
<h3>Four ways of losing</h3>
<ol><li><b>Default</b> on a financial obligation.</li><li><b>Increased probability</b> of default: the market value falls.</li><li><b>Higher severity</b> than expected: collateral worth less.</li><li><b>Settlement risk:</b> goods or money delivered, no payment received.</li></ol>
<viz vizFour>
<h3>From words to numbers</h3>
<table class="t"><thead><tr><th>Quantity</th><th>Question</th><th>Influenced by</th></tr></thead><tbody>
<tr><td>PD</td><td>How likely is default?</td><td>obligor, environment</td></tr>
<tr><td>LGD</td><td>What share is lost?</td><td>collateral, rank, law</td></tr>
<tr><td>EAD</td><td>How much is outstanding then?</td><td>type of loan, drawn credit lines</td></tr>
<tr><td>Time horizon</td><td>Until when?</td><td>maturity; usually calculated for one year</td></tr>
</tbody></table>
<viz vizEl>`],
      ['cd-who', '2. Who borrows', 'Person, company, bank, state', T`
<viz vizWho>
<table class="t"><thead><tr><th></th><th>Qualitative</th><th>Quantitative</th></tr></thead><tbody>
<tr><td>Subject</td><td>willingness to pay, management, strategy, competition</td><td>capacity: cash flow, leverage, coverage</td></tr>
<tr><td>Strength</td><td>captures what figures do not show, looks ahead</td><td>comparable, repeatable, cheap</td></tr>
<tr><td>Weakness</td><td>subjective; “name lending” by reputation</td><td>looks backward, depends on honest data</td></tr>
</tbody></table>
<p>Tools of company analysis: <a href="#/cfa1fi/credit">Credit analysis (CFA)</a> and <a href="#/frm1vrm/credit">Measuring credit risk</a>.</p>`],
      ['cd-mit', '3. Mitigants', 'The second line of defence', T`
<deal dealGu>
<viz vizMit>
<table class="t"><thead><tr><th>Mitigant</th><th>Works on</th><th>Danger</th></tr></thead><tbody>
<tr><td>Collateral</td><td>mainly LGD (and willingness: the borrower does not want to lose it)</td><td>falls in value in a crisis, difficult to realise</td></tr>
<tr><td>Guarantee</td><td>probability of loss</td><td>guarantor connected with the borrower</td></tr>
<tr><td>Covenants</td><td>PD: early warning, right to intervene</td><td>waived under pressure</td></tr>
<tr><td>Netting, margin, insurance</td><td>EAD or LGD</td><td>legal enforceability</td></tr>
</tbody></table>
<p>A bank relying only on collateral has a “pawnshop mentality”: it stops asking whether the business can earn the repayment.</p>`],
      ['cd-bank', '4. Bank failure', 'Not the same as insolvency', T`
<viz vizBank>
<p>More on this in <a href="#/frm2lq/liquidity">Liquidity risk</a>. Lessons from historical cases: <a href="#/frm1fd/disasters">Financial disasters</a>.</p>`],
      ['cd-prac', 'In practice', 'A loan application on the desk', T`
<ol class="steps">
<li><b>Understand the purpose</b><span class="who">relationship manager</span><p>Bakery chain wants 2 million for six branches.</p></li>
<li><b>Check the person</b><span class="who">relationship manager</span><p>Payment history, references, register of companies.</p></li>
<li><b>Analyse accounts</b><span class="who">credit analyst</span><p>Cash flow covers interest and repayment 1.6 times.</p></li>
<li><b>Look at the environment</b><span class="who">credit analyst</span><p>Energy costs, a new competitor.</p></li>
<li><b>Rate</b><span class="who">system and analyst</span><p>BB, PD 1.2%.</p></li>
<li><b>Structure the loan</b><span class="who">relationship manager</span><p>Seven years, repayments, equipment as collateral, covenant: coverage above 1.3.</p></li>
<li><b>Set the price</b><span class="who">relationship manager</span><p>Funding 3.6 + costs 0.8 + expected loss 0.5 + capital 0.9 = 5.8%.</p></li>
<li><b>Decide and monitor</b><span class="who">credit committee</span><p>Independent of sales; quarterly figures.</p></li>
</ol>`],
    ],
    deals: { dealGu: { w: 740, h: 270, aria: 'Loan with collateral and guarantee', nodes: { B: { x: 100, y: 65, label: 'Bank', sub: 'creditor', kind: 'bank', w: 140 }, K: { x: 630, y: 65, label: 'Borrower', sub: 'primary obligor', kind: 'me', w: 150 }, G: { x: 630, y: 215, label: 'Guarantor', sub: 'secondary obligor', kind: 'mkt', w: 150 } }, edges: [{ from: 'B', to: 'K', label: 'loan', color: 'c1', lane: 1 }, { from: 'K', to: 'B', label: 'interest, repayment, pledge', color: 'c2', lane: 1 }, { from: 'G', to: 'B', label: 'pays if the borrower does not', color: 'c4', dash: true }], caption: 'The analysis starts with the borrower. Collateral and guarantee are only used if the first source of repayment fails. The guarantor must be examined with the same two questions: willing and able?' } },
    viz: { vizFour, vizEl, vizWho, vizMit, vizBank },
    qa: [
      ['Define credit risk and give examples of how it arises.', 'Credit risk is the risk of loss because a counterparty does not meet its obligations or its ability to do so deteriorates. It arises from loans and bonds, but also from trade credit when a supplier delivers on account, from prepayments, derivatives and settlement when one side performs first. Besides default it includes a rising default probability and lower recovery than expected.', ['default or deterioration', 'loan, trade credit, derivatives', 'settlement']],
      ['What are the four components of credit risk evaluation?', 'First the obligor’s capacity and willingness to repay. Second the external environment, for example country risk, the economy and the industry. Third the characteristics of the instrument such as maturity, rank, currency and covenants. Fourth the quality and sufficiency of credit risk mitigants such as collateral and guarantees.', ['obligor', 'environment', 'instrument', 'mitigants']],
      ['Compare quantitative and qualitative techniques.', 'Quantitative techniques use financial data, ratios and models; they are objective, comparable and suited mainly to judging capacity. But they look backwards and depend on data quality. Qualitative techniques judge willingness, management, strategy and competitive position; they include information about the future but are subjective. Good practice combines both.', ['capacity by figures', 'willingness by judgement', 'combination']],
      ['How does credit analysis differ between consumers, companies, banks and states?', 'With consumers, amounts are small and numerous, so scoring models are used. For companies one analyses cash flows, leverage and industry individually. For banks, asset quality, capital, liquidity and the confidence of lenders matter more than cash flow. For sovereigns, willingness is as important as capacity, because creditors can hardly enforce their claims; politics and macroeconomics are examined.', ['scoring', 'cash flow', 'capital and confidence', 'political willingness']],
      ['Distinguish bank insolvency from bank failure.', 'A bank is insolvent if its liabilities exceed its assets. It fails if it can no longer meet its obligations or the authorities close it or merge it. A solvent bank may fail because of a run; an insolvent one may continue for a long time if it still has liquidity, reports its losses late or is supported by the state.', ['assets < debts', 'closed or unable to pay', 'either without the other']],
    ],
    probs: [
      ['Expected loss (2 points)', 'Credit line of 2 million, 60% drawn; on default a further half of the unused part is expected to be drawn. PD 1.5%, LGD 40%. EAD, EL?', [
        ['EAD', T`$$1.2 + 0.5\cdot 0.8 = 1.6\ \text{million}$$`],
        ['EL', T`$$0.015\cdot 0.40\cdot 1.6\text{m} = 9{,}600$$`]]],
      ['Interest rate (3 points)', 'Funding and operating costs 4.5%, PD 2%, LGD 45%. Lowest interest rate for one year? How many good loans with a margin of 0.5% does one default (loss 45%) cancel out?', [
        ['Rate', T`$$\frac{1.045}{1 - 0.009} - 1 = 5.45\%$$`],
        ['Loans', T`$$45/0.5 = 90$$`]]],
      ['Collateral (2 points)', 'Loan 1,000, collateral 700, discount in a forced sale 30%, of the unsecured rest 30% is recovered. LGD?', [
        ['Proceeds', T`$$490$$`],
        ['LGD', T`$$510\cdot 0.7/1000 = 35.7\%$$`]]],
      ['Guarantee (3 points)', 'PD borrower 5%, guarantor 2%, default correlation 0.1. Probability that both default? With independence?', [
        ['Joint', T`$$0.05\cdot 0.02 + 0.1\sqrt{0.0475\cdot 0.0196} = 0.0010 + 0.0031 = 0.41\%$$`],
        ['Independent', T`$$0.10\%:\ \text{a quarter of this}$$`]]],
      ['Bank run (3 points)', 'Assets 1,000 (cash 80), deposits 920. A quarter of deposits is withdrawn; loans can only be sold at a discount of 20%. Is the bank still solvent?', [
        ['Need', T`$$230 - 80 = 150$$`],
        ['Loans sold', T`$$150/0.8 = 187.5;\quad \text{loss } 37.5$$`],
        ['Equity', T`$$80 - 37.5 = 42.5:\ \text{solvent, but halved}$$`]]],
    ],
    vignette: '<p><b>Case.</b> A bank is to lend Aldana SA 10 million for five years. Interest coverage is 4 times, leverage moderate. The owner defaulted on a loan ten years ago although the company had liquid funds. The loan is guaranteed by a sister company of the same group and secured by a warehouse appraised at 8 million (forced sale: 5 million). The government of the country is considering limiting payments abroad. PD 2%, LGD 40%.</p>',
    mcq: [
      ['Case: the earlier default indicates doubts about:', ['willingness to pay', 'capacity to pay', 'the instrument', 'country risk'], 0, 'Money was available. Capacity looks good today with a coverage of 4.'],
      ['Case: the guarantee is of limited value because:', ['the guarantor belongs to the same group and will probably be in trouble at the same time', 'guarantees are never enforceable', 'it reduces the LGD', 'the warehouse is worth more'], 0, 'Default correlation is high within a group.'],
      ['Case: the planned payment restriction belongs to:', ['the external environment', 'the obligor', 'the mitigants', 'the characteristics of the loan'], 0, 'It is transfer risk: even a willing and solvent borrower might not be able to pay abroad.'],
      ['Case: expected loss in the first year is:', ['80,000', '200,000', '4 million', '400,000'], 0, '2% · 40% · 10 million.'],
      ['Which borrower is mostly judged by automatic scoring?', ['Consumer', 'Industrial group', 'Bank', 'State'], 0, 'The amounts are too small for individual analysis and the number is large enough for statistics.'],
      ['Collateral reduces mainly:', ['loss given default', 'exposure at default', 'the maturity', 'country risk'], 0, 'It may also strengthen willingness, but its main effect is on what is recovered.'],
      ['A supplier delivers with a payment term of 60 days. This is:', ['trade credit and thus credit risk', 'market risk', 'no risk', 'only liquidity risk of the buyer'], 0, 'Every transaction not settled immediately contains credit risk.'],
      ['A solvent bank may fail because:', ['depositors withdraw more than it can turn into money quickly', 'its equity is negative', 'its profits are too high', 'it holds too much cash'], 0, 'This is the difference between liquidity and solvency.'],
      ['Which is a weakness of purely quantitative credit analysis?', ['It is based on past data and does not capture willingness', 'It is too subjective', 'It cannot be repeated', 'It is more expensive than interviews'], 0, 'Figures describe capacity; character and the future require judgement.'],
      ['“Name lending” means:', ['granting loans on account of the borrower’s reputation without thorough analysis', 'publishing borrowers’ names', 'lending only to relatives', 'loans against patents'], 0, 'Reputation is second-hand information and may be out of date.'],
      ['In cash flow analysis, banks differ from industrial companies since:', ['taking and lending money is their actual business', 'they have no income', 'they do not publish accounts', 'they never default'], 0, 'Therefore asset quality, capital and liquidity are at the centre.'],
      ['Which event is a credit loss without default?', ['A bond falls in price because its issuer is downgraded', 'Interest is not paid', 'The issuer files for bankruptcy', 'A share pays no dividend'], 0, 'A deterioration in credit quality already reduces market value.'],
    ],
    sum: {
      formulas: [['expected loss', T`$PD\cdot LGD\cdot EAD$`, ''], ['break-even rate', T`$\tfrac{1+c}{1-PD\cdot LGD}-1$`, 'one year'], ['both default', T`$p_1p_2+\rho\sqrt{p_1(1-p_1)p_2(1-p_2)}$`, 'guarantee'], ['insolvent', 'assets < debts', 'failed: closed or unable to pay']],
      mistakes: [['Good collateral = good loan.', 'Repayment must come from the business.'], ['Insolvency = failure.', 'One is possible without the other.'], ['Only default is credit risk.', 'Also deterioration and severity.'], ['PD × LGD × original loan.', 'Exposure at default.']],
      terms: [['transfer risk', 'currency cannot be bought or sent abroad'], ['fire sale', 'sale at a heavy discount'], ['subordinated', 'paid after other creditors'], ['coverage', 'cash flow / interest and repayment'], ['relationship manager', 'bank’s contact for the customer']],
      goals: [['Definition, components, measures', '<a href="#cd-comp">Part 1</a>, T1, T2, P1, P2'], ['Types of borrowers, techniques', '<a href="#cd-who">Part 2</a>, T3, T4'], ['Mitigants', '<a href="#cd-mit">Part 3</a>, P3, P4'], ['Failure and insolvency', '<a href="#cd-bank">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/frtbfinal">FRTB: The Final Rules</a>. Next: <a href="#/frm2cr/analyst">The Credit Analyst</a>.',
    },
    defs: { EL: ['Expected loss', 'Average loss over the horizon.'], PD: ['Probability of default', 'Within the horizon, mostly one year.'], LGD: ['Loss given default', 'Share of the exposure lost.'], EAD: ['Exposure at default', 'Amount outstanding at that time.'], y: ['Interest rate needed', ''] },
    symbols: [['EL', 'EL'], ['PD', 'PD'], ['LGD', 'LGD'], ['EAD', 'EAD'], ['y', 'y']],
    terms: [['scoring model', 'Statistical points system for loan applications.'], ['leverage', 'Debt relative to equity or earnings.'], ['netting', 'Offsetting mutual claims.']],
  });
})();
