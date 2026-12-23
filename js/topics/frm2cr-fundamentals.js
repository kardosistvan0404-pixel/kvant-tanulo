/* FRM Part II · Credit Risk · Fundamentals of Credit Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSta(root) {
    caseLab(root, 'Insolvent, in default, bankrupt?', 'Which is the best description?', [
      ['A retailer’s debts exceed its assets by 40 million. It pays all invoices punctually.', 0, 'Insolvent (balance sheet), not in default', 'As long as someone lends, it can go on for years.'],
      ['A profitable builder misses an interest payment because a customer pays late. The grace period has passed.', 1, 'In default, not insolvent', 'A lack of cash is enough for default.'],
      ['A court has appointed a trustee who oversees reorganisation while business continues.', 2, 'Bankruptcy proceedings', 'In the US this is Chapter 11; liquidation would be Chapter 7.'],
      ['Leverage exceeds the limit agreed in the loan contract; all payments have been made.', 3, 'Technical default', 'The lender may demand repayment or renegotiate; it is usually waived for a fee.'],
      ['A state announces that it will not repay its foreign bonds although it has reserves.', 1, 'In default, not insolvent', 'Unwillingness to pay: with states a political decision.'],
      ['Interest is five days late; the contract allows thirty days.', 4, 'None of these', 'Within the grace period there is no default, but it is a warning.'],
    ], ['Insolvent only', 'In default only', 'Bankruptcy', 'Technical default', 'None of these']);
  }

  function vizTyp(root) {
    const f = frame(root, 'How much is at stake?', 'Choose a transaction.');
    const D = { 'Bank loan': [['Loan drawn', 100, 80], ['Collateral, realistic', 100, 30]], 'Credit line': [['Drawn', 100, 40], ['Undrawn', 100, 60]], 'Trade receivable': [['Invoices open', 100, 25], ['Insured share', 100, 40]], 'Prepayment': [['Paid in advance', 100, 30], ['Work already received', 100, 5]], 'Deposit at a bank': [['Deposit (thousand)', 1000, 400], ['Guaranteed (thousand)', 1000, 100]], 'Repo (we lend money)': [['Money lent', 200, 100], ['Value of the bonds now', 200, 95]], 'Swap': [['Value for us', 100, 6], ['Margin received', 100, 2]], 'Lease': [['Remaining instalments', 100, 50], ['Value of the equipment taken back', 100, 28]] };
    let k = 'Credit line'; Object.keys(D).forEach(n => button(f, n, () => { k = n; build(); }));
    const box = document.createElement('div'); f.ctr.appendChild(box); let g = [];
    function build() { box.innerHTML = ''; g = D[k].map(([l, m, v]) => slider(box, { label: l, min: 0, max: m, step: m / 200, value: v, format: n1 }, upd)); upd(); }
    function upd() {
      if (g.length < 2) return; const [a, b] = g.map(x => x.value), E = { 'Bank loan': a, 'Credit line': a + 0.6 * b, 'Trade receivable': a, 'Prepayment': Math.max(0, a - b), 'Deposit at a bank': Math.max(0, a - b), 'Repo (we lend money)': Math.max(0, a - b), 'Swap': Math.max(0, a - b), 'Lease': Math.max(0, a - b) }[k], L = { 'Bank loan': Math.max(0, a - b), 'Credit line': E * 0.6, 'Trade receivable': a * (1 - b / 100) * 0.8 }[k] ?? E * 0.6, m = Math.max(a, b, E, 1e-6);
      f.plot.innerHTML = bars([[D[k][0][0], a, MUTED], [D[k][1][0], b, C4], ['Exposure', E, C1], ['Loss (estimate)', L, C2]].map(x => ({ label: x[0], off: 0, w: 100 * x[1] / m, color: x[2], text: n1(x[1]) })));
      f.out.innerHTML = `<span>Exposure: <b>${n1(E)}</b></span><span>Estimated loss on default: <b>${n1(L)}</b></span>`;
      explain(f.calc, [[{ 'Bank loan': 'The whole loan is exposed; collateral reduces the loss, not the exposure.', 'Credit line': 'Whoever gets into difficulty draws the rest first: here 60% of it is assumed.', 'Trade receivable': 'Credit without interest; suppliers often lose the most (80% assumed on the uninsured part).', 'Prepayment': 'The buyer is the creditor: goods are missing, the money is gone.', 'Deposit at a bank': 'Above the guaranteed limit a depositor is a creditor of the bank.', 'Repo (we lend money)': 'A secured loan: exposed only if the bonds are worth less than the money lent.', 'Swap': 'Replacement cost, never the notional. May change sides.', 'Lease': 'The lessor owns the equipment, so it is recovered quickly.' }[k], null]]);
    }
    build();
  }

  function vizAsy(root) {
    const f = frame(root, 'The lender’s lopsided bet', 'How many good loans pay for one bad one?');
    const m = slider(f.ctr, { label: 'Net margin per year', min: 0.0025, max: 0.08, step: 0.0025, value: 0.02, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Loss given default', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'PD per year', min: 0, max: 0.1, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const n = l.value / m.value, e = (1 - p.value) * m.value - p.value * l.value;
      f.plot.innerHTML = bars([{ label: 'Best case', off: 100 * l.value / (l.value + m.value), w: 100 * m.value / (l.value + m.value), color: C1, text: `+${p2(m.value)}` }, { label: 'Default', off: 0, w: 100 * l.value / (l.value + m.value), color: C2, text: `−${p0(l.value)}` }]);
      f.out.innerHTML = `<span>One default uses up the margin of <b>${n0(n)}</b> good loans</span><span>Average result: <b>${h2(e)}</b></span><span>PD at which nothing is left: <b>${p2(m.value / (m.value + l.value))}</b></span>`;
      explain(f.calc, [
        ['Good loans per default:', T`\frac{${P(l.value, 0)}}{${P(m.value, 2)}} = ${F(n, 1)}`],
        ['Average:', T`${F(1 - p.value, 4)}\cdot ${P(m.value, 2)} - ${F(p.value, 4)}\cdot ${P(l.value, 0)} = ${P(e, 2)}`],
        ['A share can multiply, a loan never. Therefore diversification is worth more for a lender: on the upside there is nothing to lose by it.', null],
      ]);
    }
    upd();
  }

  function vizCum(root) {
    const f = frame(root, 'Several years: conditional and cumulative', 'Default probability in each year, given survival until then.');
    const S = [0.02, 0.03, 0.04, 0.04, 0.03].map((v, i) => slider(f.ctr, { label: `Year ${i + 1}`, min: 0, max: 0.2, step: 0.005, value: v, format: p1 }, upd));
    function upd() {
      let q = 1; const R = S.map((s, i) => { const m = q * s.value; q -= m; return [String(i + 1), p1(s.value), p2(m), p2(1 - q), p2(q)]; }), c = 1 - q, a = 1 - q ** 0.2;
      f.plot.innerHTML = table(['Year', 'Conditional', 'Marginal', 'Cumulative', 'Survival'], R);
      f.out.innerHTML = `<span>Five years: <b>${p2(c)}</b></span><span>Simple sum: ${p2(S.reduce((x, s) => x + s.value, 0))}</span><span>Constant annual rate: <b>${p2(a)}</b></span>`;
      explain(f.calc, [
        ['Marginal = conditional × survival until then:', T`${F(S[2].value, 3)}\cdot ${F((1 - S[0].value) * (1 - S[1].value), 4)} = ${F(S[2].value * (1 - S[0].value) * (1 - S[1].value), 4)}\ \text{(year 3)}`],
        ['Cumulative:', T`1 - ${S.map(s => F(1 - s.value, 3)).join(T`\cdot `)} = ${F(c, 4)}`],
        ['Expected losses are computed with marginal probabilities: a debtor can only fail once.', null],
      ]);
    }
    upd();
  }

  function vizWhy(root) {
    const f = frame(root, 'Two shocks for a bank', 'Loans 1,000 million, equity 80, net income before losses 15.');
    const u = slider(f.ctr, { label: 'Loss rate of the year', min: 0, max: 0.12, step: 0.0025, value: 0.01, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Largest single loan (million)', min: 1, max: 150, step: 1, value: 10, format: n0 }, upd);
    let d = false; button(f, 'Largest borrower defaults: yes / no', () => { d = !d; upd(); });
    function upd() {
      const L = 1000 * u.value + (d ? c.value * 0.6 : 0), P0 = 15 - L, E = 80 + P0, m = Math.max(80, Math.abs(P0), L);
      f.plot.innerHTML = bars([['Equity at the beginning', 80, MUTED], ['Losses', L, C2], ['Equity at the end', Math.max(0, E), C1]].map(x => ({ label: x[0], off: 0, w: 100 * x[1] / m, color: x[2], text: n1(x[1]) })));
      f.out.innerHTML = `<span>Return on equity: <b>${h1(P0 / 80)}</b></span><span>${E <= 0 ? '<b>Equity used up: the bank has failed</b>' : E < 60 ? 'Below the required 6%: new capital necessary' : 'Survives'}</span>`;
      explain(f.calc, [['Result:', T`15 - ${F(L, 1)} = ${F(P0, 1)}`], ['Survival, profitability, return on capital: the three reasons for managing credit risk, in this order.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/fundamentals', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Fundamentals of Credit Risk',
    lead: 'A power station pays a supplier in advance, a grandmother has more in her account than the guarantee covers, an airline leases an aircraft. None of them thinks of themselves as a lender. All of them bear credit risk. This chapter sorts the terms and shows the three numbers everything can be traced back to.',
    tex: T`EL = PD\cdot \htmlClass{c-beta}{LGD}\cdot EAD,\qquad PD_n = 1 - (1 - \htmlClass{c-prem}{PD_1})^n`,
    legend: [['c-beta', 'how much is lost'], ['c-prem', 'per year']],
    story: [
      ['fu-def', '<rect x="24" y="8" width="72" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 24 H84 M36 34 H70" stroke="currentColor" stroke-width="4"/><path d="M66 50 L92 26 M66 26 L92 50" stroke="var(--hero-accent)" stroke-width="6"/>', 'Definition', 'Not as agreed'],
      ['fu-typ', '<circle cx="60" cy="32" r="9" fill="var(--hero-accent)"/><path d="M60 32 L18 12 M60 32 L18 52 M60 32 L102 12 M60 32 L102 52 M60 32 H12 M60 32 H108" stroke="currentColor" stroke-width="4"/>', 'Exposure types', 'Seven ways to become a creditor'],
      ['fu-who', '<path d="M12 54 V30 L28 18 L44 30 V54 Z" fill="currentColor"/><rect x="52" y="14" width="20" height="40" fill="currentColor"/><circle cx="96" cy="24" r="9" fill="var(--hero-accent)"/><path d="M82 54 C82 38 110 38 110 54 Z" fill="var(--hero-accent)"/>', 'Who is exposed', 'Not only banks'],
      ['fu-why', '<path d="M60 8 V54 M22 20 H98" stroke="currentColor" stroke-width="5"/><path d="M10 40 L22 20 L34 40 Z" fill="var(--hero-accent)"/><path d="M86 34 L98 20 L110 34 Z" fill="currentColor"/>', 'Why manage it', 'Little up, much down'],
    ],
    secs: [
      ['fu-theory', '0. Theory', 'Three numbers', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Exposure</b><p>Amount that could be lost.</p></div>
<div><b>PD, LGD, EAD</b><p>How likely, what share, on what amount.</p></div>
<div><b>Insolvency</b><p>State: debts above assets, or unable to pay when due.</p></div>
<div><b>Default</b><p>Breach of contract, usually after a grace period.</p></div>
<div><b>Bankruptcy</b><p>Court proceedings: liquidation or reorganisation.</p></div>
<div><b>Contingent claim</b><p>Arises only when an event occurs (insurance, guarantee).</p></div>
<div><b>Replacement cost</b><p>Price of concluding a lost contract anew.</p></div>
<div><b>Repo</b><p>Loan against securities, legally a sale with repurchase.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The word bankrupt comes from the Italian <em>banca rotta</em>, broken bench: a money changer who could not pay had his table smashed. In many countries debtors were put in prison until the nineteenth century, which made repayment even less likely. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a good name is not enough</h3>
<p>A first-class debtor with a huge unsecured loan may be more dangerous than a weak one with a small secured loan. Only the product of the three numbers allows a comparison.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Constant default probability per year</b> in the simple formula. In fact it changes with age and economy.</p>
<p><b>2. PD, LGD and EAD are independent.</b> In a crisis all three rise.</p>
<p><b>3. Late payment is harmless.</b> It is not: waiting costs funding.</p>
</div>`],
      ['fu-def', '1. Definition', 'Not as agreed', T`
<p>Credit risk is the possibility of loss because a counterparty does not perform as agreed: it <b>cannot</b> pay, does not <b>want</b> to pay (dispute, state), or pays <b>late</b>.</p>
<viz vizSta>
<viz vizCum>`],
      ['fu-typ', '2. Exposure types', 'Seven ways to become a creditor', T`
<viz vizTyp>
<table class="t"><thead><tr><th>Transaction</th><th>Creditor</th><th>Special feature</th></tr></thead><tbody>
<tr><td>Loan, bond, credit line</td><td>lender</td><td>undrawn part may be drawn</td></tr>
<tr><td>Lease</td><td>lessor</td><td>gets the object back</td></tr>
<tr><td>Receivable</td><td>supplier</td><td>unsecured, short</td></tr>
<tr><td>Prepayment</td><td>buyer</td><td>goods missing</td></tr>
<tr><td>Deposit</td><td>saver, company</td><td>guarantee up to a limit</td></tr>
<tr><td>Contingent claim</td><td>insured person, pensioner</td><td>exposure is unknown until the event</td></tr>
<tr><td>Derivative</td><td>either side</td><td>replacement cost</td></tr>
</tbody></table>`],
      ['fu-who', '3. Who is exposed', 'Not only banks', T`
<table class="t"><thead><tr><th>Who</th><th>Through what</th></tr></thead><tbody>
<tr><td>Banks</td><td>loans, lines, derivatives, interbank market</td></tr>
<tr><td>Asset managers, hedge funds</td><td>bonds, prime brokers</td></tr>
<tr><td>Insurers</td><td>bonds; claims against reinsurers for decades</td></tr>
<tr><td>Pension funds</td><td>bonds; claim against the sponsoring company</td></tr>
<tr><td>Companies</td><td>customers, prepayments, bank balances</td></tr>
<tr><td>Individuals</td><td>deposits, pensions, prepaid travel</td></tr>
</tbody></table>
<deal dealAll>`],
      ['fu-why', '4. Why manage it', 'Little up, much down', T`
<viz vizAsy>
<viz vizWhy>
<ul><li><b>Survival:</b> most bank failures have credit losses as their cause.</li><li><b>Profitability:</b> expected loss belongs in the price.</li><li><b>Return on capital:</b> unexpected loss ties up capital.</li></ul>
<p>Unexpected loss in depth: <a href="#/frm2cr/capital">Expected and unexpected loss</a>. Decision process: <a href="#/frm2cr/decision">The credit decision</a>.</p>`],
      ['fu-prac', 'In practice', 'A company takes stock of its credit risk', T`
<ol class="steps">
<li><b>List all claims</b><span class="who">treasurer</span><p>Customers 64, prepayments 9, bank balances 38, swaps 3 million.</p></li>
<li><b>Group by partner</b><span class="who">accounting</span><p>One bank appears in three lists: 24 million.</p></li>
<li><b>Rate</b><span class="who">credit manager</span><p>Bureau data for 900 customers.</p></li>
<li><b>Estimate loss</b><span class="who">credit manager</span><p>Unsecured suppliers’ claims: LGD 80%.</p></li>
<li><b>Calculate</b><span class="who">treasurer</span><p>Expected loss 0.7 million a year.</p></li>
<li><b>Set limits</b><span class="who">board</span><p>Highest 15 million per bank.</p></li>
<li><b>Reduce</b><span class="who">treasurer</span><p>Credit insurance for exports, guarantee for prepayments.</p></li>
<li><b>Monitor</b><span class="who">credit manager</span><p>List of claims over 60 days every Friday.</p></li>
</ol>`],
    ],
    deals: { dealAll: { w: 740, h: 280, aria: 'Credit risks of an industrial company', nodes: { U: { x: 370, y: 140, label: 'Company', sub: 'creditor four times over', kind: 'me', w: 170 }, K: { x: 100, y: 65, label: 'Customers', sub: 'pay in 60 days', kind: 'mkt', w: 140 }, L: { x: 100, y: 220, label: 'Supplier', sub: 'paid in advance', kind: 'mkt', w: 140 }, B: { x: 640, y: 65, label: 'Bank', sub: 'deposits', kind: 'bank', w: 140 }, D: { x: 640, y: 220, label: 'Swap partner', sub: 'positive value', kind: 'bank', w: 140 } }, edges: [{ from: 'K', to: 'U', label: 'owe 64', color: 'c2' }, { from: 'L', to: 'U', label: 'owes goods 9', color: 'c2' }, { from: 'B', to: 'U', label: 'owes 38', color: 'c2' }, { from: 'D', to: 'U', label: 'owes 3', color: 'c2' }], caption: 'Every arrow is a promise that could be broken. The company grants more credit than it would think.' } },
    viz: { vizSta, vizCum, vizTyp, vizAsy, vizWhy },
    qa: [
      ['Distinguish insolvency, default and bankruptcy.', 'Insolvency is an economic condition: liabilities exceed assets, or debts cannot be paid when due. Default is a contractual event: a missed payment after the grace period or breach of a covenant. Bankruptcy is a legal procedure under court supervision, leading to liquidation or reorganisation. They need not coincide: an insolvent company may pay for years, a solvent one may default for lack of cash.', ['condition', 'contract', 'court']],
      ['Which transactions create credit risk?', 'Lending, leasing, trade receivables, prepayments, deposits above the guaranteed amount, contingent claims such as insurance or pensions, and derivatives. In a repo the lender of money is at risk if the collateral falls below the claim. With derivatives the exposure is the replacement cost, not the notional, and can be on either side.', ['loan to derivative', 'replacement cost', 'repo secured']],
      ['Why is the lender’s payoff called asymmetric, and what follows?', 'At best the lender receives principal and interest, at worst it loses the principal. The upside is limited, the downside deep, so the distribution is skewed. It follows that standard deviation says little, tails matter, a single failure uses up the profit of many good loans, and diversification is particularly valuable.', ['limited upside', 'skewed', 'diversify']],
      ['Which three reasons are there for managing credit risk actively?', 'First survival: large or concentrated credit losses are the most frequent cause of bank failures. Second profitability: expected losses reduce income and have to be included in the price. Third return on capital: unexpected losses tie up capital, so better selection and diversification raise return on equity.', ['survival', 'price', 'capital']],
      ['Explain the difference between conditional, marginal and cumulative default probability.', 'The conditional probability refers to a year given survival until its beginning. The marginal one is the probability, seen from today, of default in this very year: conditional probability times survival. The cumulative one is the sum of the marginal ones up to a point in time, or one minus the product of annual survival rates.', ['given survival', 'seen from today', 'sum']],
    ],
    probs: [
      ['Expected and unexpected loss (3 points)', 'Exposure 5 million, PD 2%, LGD 55%. Expected loss, standard deviation of the loss (fixed LGD), PD for three years?', [
        ['EL', T`$$55{,}000$$`],
        ['Standard deviation', T`$$5\text{m}\cdot 0.55\sqrt{0.02\cdot 0.98} = 385{,}000$$`],
        ['Three years', T`$$1 - 0.98^3 = 5.88\%$$`]]],
      ['Interest rate (2 points)', 'PD 3%, LGD 60%, risk-free 4%, one year. Lowest interest rate?', [
        ['Rate', T`$$\frac{1.04}{1 - 0.018} - 1 = 5.91\%$$`]]],
      ['Different years (3 points)', 'Conditional PDs 2%, 3%, 4%. Cumulative PD? Marginal PD in year 3?', [
        ['Cumulative', T`$$1 - 0.98\cdot 0.97\cdot 0.96 = 8.74\%$$`],
        ['Marginal', T`$$0.98\cdot 0.97\cdot 0.04 = 3.80\%$$`]]],
      ['Good loans per failure (2 points)', 'Margin 2%, loss 60%. How many good loans compensate for one failure? From what PD is the business a loss?', [
        ['Number', T`$$30$$`],
        ['PD', T`$$\frac{0.02}{0.62} = 3.2\%$$`]]],
      ['Credit line (2 points)', 'Line 100 million, 40 drawn. On default 60% of the rest is drawn, LGD 60%, PD 1%. EAD, EL?', [
        ['EAD', T`$$40 + 36 = 76$$`],
        ['EL', T`$$0.01\cdot 0.6\cdot 76 = 0.456\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Shipyard Tamsen has negative equity, but pays punctually thanks to a state credit. Ferry company Solair has paid Tamsen 60 million in advance for two ships. Airline Avia has a fuel swap worth +8 million to it with Tamsen’s bank. Tamsen’s loan agreement demands a coverage of 1.2; it is 1.05. PD is estimated at 8% a year, LGD of the prepayment at 90%.</p>',
    mcq: [
      ['Case: Tamsen is:', ['insolvent on its balance sheet and in technical default, but not in payment default', 'bankrupt', 'sound', 'in payment default'], 0, 'Negative equity and a covenant breach, while all payments are made.'],
      ['Case: with its prepayment the customer:', ['is a creditor of the shipyard', 'owes the shipyard money', 'has no credit risk', 'has market risk only'], 0, 'If the yard fails, the money is lost and nothing has been delivered.'],
      ['Case: expected loss on the prepayment over one year is:', ['4.3 million', '4.8 million', '54 million', '0.43 million'], 0, '60 · 8% · 90%.'],
      ['Case: exposure from the fuel swap is:', ['8 million', 'the notional', 'zero', '−8 million'], 0, 'It is the replacement cost as the value is positive for Avia.'],
      ['Default without insolvency occurs when:', ['a solvent company lacks cash at the due date', 'debts exceed assets', 'a court liquidates the company', 'the share price falls'], 0, 'Liquidity and solvency are different things.'],
      ['In a repo the party lending money loses if:', ['the borrower fails and the bonds are worth less than the claim', 'the borrower fails, in any case', 'bond prices rise', 'the repo is short'], 0, 'It is a secured loan with double protection.'],
      ['Who bears credit risk from a purchased and paid option?', ['Only the buyer', 'Only the seller', 'Both', 'Nobody'], 0, 'After receiving the premium the seller has nothing more to claim.'],
      ['PD 1% per year constant. PD over ten years:', ['9.56%', '10%', '1%', '0.1%'], 0, '1 − 0.99^10; the simple sum counts survivors twice.'],
      ['The distribution of a lender’s result is:', ['skewed, with a limited gain and large possible losses', 'symmetric', 'skewed with unlimited gain', 'uniform'], 0, 'This is why quantiles matter more than standard deviation.'],
      ['Delayed payment without final loss is:', ['also a loss, because the money has to be funded meanwhile', 'irrelevant', 'bankruptcy', 'an advantage'], 0, 'Besides, it is often the first sign of difficulties.'],
      ['Undrawn credit lines are:', ['part of exposure, as they are often drawn before default', 'without risk', 'liabilities of the customer', 'market risk'], 0, 'This is considered when estimating exposure at default.'],
      ['Which reason for managing credit risk comes first?', ['Survival of the institution', 'Lower taxes', 'Higher volume', 'More staff'], 0, 'Profitability and return on capital presuppose survival.'],
    ],
    sum: {
      formulas: [['EL', T`$PD\cdot LGD\cdot EAD$`, ''], ['n years', T`$1-(1-PD_1)^n$`, 'constant PD'], ['marginal', T`$d_t\prod_{s\lt t}(1-d_s)$`, ''], ['standard deviation', T`$EAD\cdot LGD\sqrt{PD(1-PD)}$`, 'one loan']],
      mistakes: [['Adding annual PDs.', 'Multiply survival rates.'], ['Insolvency = default.', 'State versus event.'], ['Only banks bear credit risk.', 'Everyone who waits for something.'], ['Notional of a swap at risk.', 'Replacement cost.']],
      terms: [['grace period', 'time for making up a missed payment'], ['Chapter 7, 11', 'US liquidation, reorganisation'], ['reinsurer', 'insurer of insurers'], ['prime broker', 'bank serving hedge funds'], ['waiver', 'lender gives up a right']],
      goals: [['Definition, default, insolvency', '<a href="#fu-def">Part 1</a>, T1, T5, P1, P3'], ['Types of exposure', '<a href="#fu-typ">Part 2</a>, T2, P5'], ['Who bears it', '<a href="#fu-who">Part 3</a>'], ['Reasons, asymmetry', '<a href="#fu-why">Part 4</a>, T3, T4, P2, P4']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/subprime">Understanding the Securitisation of Subprime Credit</a>. Next: <a href="#/frm2cr/governance">Governance of Credit Risk</a>.',
    },
    defs: { EL: ['Expected loss', ''], PD: ['Probability of default', ''], LGD: ['Loss given default', ''], EAD: ['Exposure at default', ''], d: ['Conditional default probability in year t', ''], PD1: ['Annual default probability', ''] },
    symbols: [['EL', 'EL'], ['PD', 'PD'], ['PD_1', 'PD1'], ['PD_n', 'PD'], ['LGD', 'LGD'], ['EAD', 'EAD'], ['d_t', 'd']],
    terms: [['notional', 'Amount on which payments of a derivative are based.'], ['covenant', 'Condition in a loan agreement.'], ['reorganisation', 'Continuing the company with reduced debts.']],
  });
})();
