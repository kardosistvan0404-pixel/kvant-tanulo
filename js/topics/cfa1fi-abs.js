/* CFA Level I · Fixed Income · Readings 63–64: Securitization; Asset-Backed Security Features
   Follows the objectives of the 2026 readings. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace } = KT.tools;

  const TR = [['Senior A', 350, 0.01], ['Mezzanine B', 100, 0.025], ['Equity C', 50, null]];
  function vizFall(root) {
    const f = frame(root, 'Who bears the losses of the pool?', 'Loans of 500 (million). Tranches: A 350, B 100, C 50. Losses climb from the bottom up.');
    const l = slider(f.ctr, { label: 'Loss of the pool', min: 0, max: 300, step: 5, value: 80, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Market reference rate', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    function upd() {
      const c = Math.min(50, l.value), b = Math.min(100, l.value - c), a = l.value - c - b, L = [a, b, c];
      f.plot.innerHTML = bars(TR.map(([n, v], i) => ({ label: `${n} (${v})`, w: 88 * (v - L[i]) / v, color: [C3, C4, C2][i], text: `${n0(v - L[i])} left` })));
      const cb = (100 - b) * (m.value + 0.025);
      f.out.innerHTML = `<span>Coupon of B: <b>${n2(cb)}</b></span><span>Coupon of A: <b>${n2((350 - a) * (m.value + 0.01))}</b></span>`;
      explain(f.calc, [
        ['Tranche C is the first to bear the loss, at most its own 50:', T`\min(50;\ ${l.value}) = ${c}`],
        ['What is above it falls on B, at most 100:', T`\min(100;\ ${l.value} - ${c}) = ${b}`],
        ['A is touched only above 150:', T`${l.value} - ${c} - ${b} = ${a}`],
        ['The coupon is paid on the remaining principal. Tranche B pays MRR + 250 basis points:', T`(100 - ${b})\cdot(${P(m.value, 2)} + 2.50\%) = ${F(cb)}`],
        [a > 0 ? 'Even the senior tranche is damaged: the protection has been used up.' : `The senior tranche can bear a further ${150 - l.value} without any loss.`, null],
      ]);
    }
    upd();
  }

  function vizExc(root) {
    const f = frame(root, 'Three kinds of protection inside the deal', 'The issued securities are 400. Larger pool, excess interest, and subordination together.');
    const p = slider(f.ctr, { label: 'Value of the pool', min: 400, max: 480, step: 5, value: 430, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest on the loans', min: 0.03, max: 0.12, step: 0.005, value: 0.07, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Coupon and fees of the securities', min: 0.02, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    const j = slider(f.ctr, { label: 'Junior tranche', min: 0, max: 100, step: 10, value: 40, format: n0 }, upd);
    function upd() {
      const oc = p.value - 400, ex = p.value * r.value - 400 * c.value, e3 = Math.max(0, 3 * ex), tot = oc + e3 + j.value, k = 88 / Math.max(tot, 60);
      let o = 0; const R = [['Overcollateralization', oc, C1], ['Excess spread in 3 years', e3, C4], ['Junior tranche', j.value, C2]].map(([n, v, col]) => { const x = o; o += v * k; return { label: n, off: x, w: v * k, color: col, text: n1(v) }; });
      f.plot.innerHTML = bars([...R, { label: 'Senior protected up to', w: tot * k, color: C3, text: n1(tot) }]);
      f.out.innerHTML = `<span>Senior bears no loss up to <b>${p1(tot / p.value)}</b> of the pool</span>`;
      explain(f.calc, [
        ['Overcollateralization: more loans than securities.', T`${p.value} - 400 = ${oc}`],
        ['Excess spread in one year: interest received minus coupons and fees paid.', T`${p.value}\cdot ${P(r.value, 1)} - 400\cdot ${P(c.value, 1)} = ${F(ex, 1)}`],
        [ex > 0 ? 'If it is collected for three years (simplified, without changes in the pool):' : 'There is no surplus, so it gives no protection.', ex > 0 ? T`3\cdot ${F(ex, 1)} = ${F(e3, 1)}` : null],
        ['Together with the junior tranche:', T`${oc} + ${F(e3, 1)} + ${j.value} = ${F(tot, 1)}`],
      ]);
    }
    upd();
  }

  function vizCard(root) {
    const f = frame(root, 'Credit card ABS: revolving, then amortization', 'Pool 100. In the revolving period repayments are spent on new receivables.');
    const n = slider(f.ctr, { label: 'Revolving period (months)', min: 6, max: 36, step: 1, value: 18, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Monthly repayment rate', min: 0.03, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Early amortization triggered', min: 0, max: 1, step: 1, value: 0, format: x => ['no', 'in month 8'][x] }, upd);
    function upd() {
      const end = e.value ? Math.min(8, n.value) : n.value, X = linspace(0, 60, 121), B = t => t <= end ? 100 : 100 * (1 - q.value) ** (t - end), h = end + Math.log(0.5) / Math.log(1 - q.value);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 60], label: 'Month', format: n0, ticks: [0, 12, 24, 36, 48, 60] }, y: { domain: [0, 112], label: 'Principal owed to investors', format: n0 }, legend: [{ label: 'principal', color: C1 }, { label: 'end of the revolving period', color: C4 }], series: [{ type: 'area', data: X.map(t => [t, B(t)]), base: 0, color: C1 }, { type: 'line', data: X.map(t => [t, B(t)]), color: C1, width: 3 }, { type: 'vline', value: end, color: C4 }] });
      f.out.innerHTML = `<span>First principal payment: <b>month ${end + 1}</b></span><span>Half repaid: <b>month ${Math.ceil(h)}</b></span>`;
      explain(f.calc, [
        ['Principal repaid by card holders in the first month:', T`100\cdot ${P(q.value, 0)} = ${F(100 * q.value, 0)}`],
        [`Up to month ${end} this is used to buy new receivables, so investors receive only interest and fees.`, null],
        ['Afterwards it goes to investors. Principal six months later:', T`100\cdot (1 - ${F(q.value)})^{6} = ${F(100 * (1 - q.value) ** 6, 1)}`],
        [e.value && n.value > 8 ? 'The quality of the pool has fallen below a limit, therefore repayment starts sooner. This protects investors: their money is not lent again to weak borrowers.' : 'Card debt has no repayment schedule, so the speed depends on the card holders.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/abs',
    kicker: 'CFA Level I · Fixed Income · Readings 63–64',
    title: 'Securitization and Asset-Backed Securities',
    lead: 'A bank has lent money for ten thousand cars. The loans will be repaid slowly, but it would like to lend again now. So it sells the loans to a company created for this purpose, which issues bonds from them. The buyers of the bonds own a small slice of ten thousand car loans. This chapter shows who does what, why everybody is better off, and how a safe bond can be made of risky loans.',
    story: [
      ['ab-proc', '<path d="M8 16 H28 V26 H8 Z M8 32 H28 V42 H8 Z M36 16 H56 V26 H36 Z M36 32 H56 V42 H36 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M62 30 H78" stroke="var(--hero-accent)" stroke-width="4"/><path d="M84 12 H112 V48 H84 Z" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Process', 'Loans become bonds'],
      ['ab-cov', '<path d="M60 6 L96 18 V34 Q92 52 60 60 Q28 52 24 34 V18 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M46 32 L56 42 L76 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Covered bonds', 'Two claims at once'],
      ['ab-enh', '<path d="M18 10 H60 V24 H76 V38 H92 V52 H108" fill="none" stroke="currentColor" stroke-width="3"/><path d="M38 14 V20 M68 28 V34 M84 42 V48" stroke="var(--hero-accent)" stroke-width="5"/>', 'Protection', 'Waterfall'],
      ['ab-type', '<rect x="10" y="14" width="44" height="30" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 24 H54" stroke="var(--hero-accent)" stroke-width="6"/><path d="M68 48 L78 18 H112 L102 48 Z M73 33 H107 M90 18 L84 48" fill="none" stroke="currentColor" stroke-width="3"/>', 'Types', 'Cards, solar, CLO'],
    ],
    secs: [
      ['ab-theory', 'Theory', 'Theory: slicing the risk', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Securitization</b><p>Loans are pooled, and securities are issued that are paid from them.</p></div>
<div><b>ABS</b><p>Asset-backed security. Its special case with mortgages is the MBS.</p></div>
<div><b>Collateral (pool)</b><p>The loans whose payments serve the securities.</p></div>
<div><b>SPE</b><p>Special purpose entity: a company created only to own the pool and issue the securities.</p></div>
<div><b>Tranche</b><p>French for “slice”: a class of securities with its own rank or maturity.</p></div>
<div><b>Waterfall</b><p>Order in which cash flows down from senior to junior classes.</p></div>
<div><b>Servicer</b><p>Collects the instalments and deals with late payers.</p></div>
<div><b>Credit enhancement</b><p>Everything that protects investors against losses in the pool.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1997 <b>David Bowie</b> sold bonds worth 55 million dollars that were paid from the royalties of his albums recorded before 1990. An insurer bought all of them. The singer got money at once, instead of waiting ten years, and the insurer got a 7.9% coupon. In the meantime music sharing on the internet appeared, record sales fell, and the rating of the bonds sank almost to junk, but every payment arrived on time. This is the entire idea in a nutshell: <i>anything that pays in the future can be sold today.</i> <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: separation, then slicing</h3>
<p>First the loans are <b>separated</b> from the lender. If the bank goes bankrupt, its creditors cannot touch them. Therefore the bond can have a better rating than the bank itself. Then the cash flow is <b>sliced</b>: the lowest slice bears the first losses, so the top one becomes safe.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. True sale.</b> The pool really belongs to the SPE. If a court regarded it as a loan with collateral, protection against the bankruptcy of the seller would be lost.</p>
<p><b>2. Borrowers do not default together.</b> Ten thousand car loans average out. In a deep recession, or if house prices fall in the whole country, they do not.</p>
<p><b>3. The seller selects fairly.</b> It knows the loans better than the buyers. Therefore it often has to keep a part of the risk.</p>
<p><b>4. The pool can be analysed.</b> Thousands of loans can be assessed only with statistics. If these come from good years, they are too optimistic.</p>
</div>`],
      ['ab-proc', 'Process', 'Benefits, process and parties', T`
<deal flow>
<table class="t"><tr><th>Party</th><th>Role</th></tr>
<tr><td><b>Originator, seller (depositor)</b></td><td>grants the loans, and sells them to the SPE</td></tr>
<tr><td><b>SPE (issuer, trust)</b></td><td>buys the pool, issues the ABS; legally separate, <b>bankruptcy remote</b></td></tr>
<tr><td><b>Servicer</b></td><td>collects payments, manages late ones, repossesses collateral. Often the originator itself</td></tr>
<tr><td><b>Trustee</b></td><td>safeguards assets, distributes cash, informs investors</td></tr>
<tr><td><b>Others</b></td><td>underwriter, lawyers, accountants, rating agencies, guarantors</td></tr></table>
<p>Two documents are important. The <b>purchase agreement</b> between seller and SPE contains what the seller states about the loans. The <b>prospectus</b> describes the order of payments, fees and protections.</p>
<h3>Why is it good, and what can go wrong?</h3>
<table class="t"><tr><th>For whom?</th><th>Benefit</th><th>Risk</th></tr>
<tr><td><b>Originator</b></td><td>new money for new loans, fee income, less capital needed, access to more investors, often cheaper funding</td><td>if the securities cannot be sold, it is left with the loans</td></tr>
<tr><td><b>Investors</b></td><td>access to loans they could not grant themselves; choice of risk and maturity; more liquid than loans</td><td>uncertain timing (early or late repayment), defaults in the pool, complicated structure</td></tr>
<tr><td><b>Economy</b></td><td>more credit at lower prices, more liquidity, risk spread over many hands</td><td>looser lending: whoever sells the loan at once cares less about its repayment. Contagion, as in 2007–2009</td></tr></table>`],
      ['ab-cov', 'Covered bonds', 'Covered bonds: the older relative', T`
<p>A <b>covered bond</b> is issued by the bank itself. The loans stay in its balance sheet, but they are set aside in a <b>cover pool</b>. If the bank fails, the pool serves the owners of the covered bonds. If it is not enough, they can claim the difference from other assets of the bank: this is <b>dual recourse</b>.</p>
<deal cover>
<table class="t"><tr><th></th><th>Covered bond</th><th>ABS</th></tr>
<tr><td>Issuer</td><td>the bank</td><td>SPE</td></tr>
<tr><td>Where are the loans?</td><td>in the balance sheet of the bank</td><td>sold</td></tr>
<tr><td>Capital requirement of the bank</td><td>does not fall</td><td>falls</td></tr>
<tr><td>What backs it?</td><td>pool <b>and</b> bank</td><td>pool only</td></tr>
<tr><td>The pool</td><td>is dynamic: bad and prepaid loans have to be replaced; upper limit on loan-to-value; more loans than bonds</td><td>usually given</td></tr>
<tr><td>Tranches</td><td>usually none</td><td>several</td></tr>
<tr><td>Yield</td><td>lower, because it is safer</td><td>higher</td></tr></table>
<h3>What if the bank does not pay on time?</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Hard-bullet</span><p>Default at once, and payments are accelerated.</p></div>
<div class="fcard"><span class="flabel">Soft-bullet</span><p>Maturity is extended, usually by up to a year.</p></div>
<div class="fcard"><span class="flabel">Conditional pass-through</span><p>After maturity it turns into a pass-through: owners receive what the pool pays, when it pays.</p></div>
</div>`],
      ['ab-enh', 'Protection', 'Credit enhancement: how does it become safe?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Overcollateralization</span><p>The pool is larger than the issued securities.</p></div>
<div class="fcard"><span class="flabel">Excess spread</span><p>Loans pay more interest than the coupons and fees. The surplus covers losses.</p></div>
<div class="fcard"><span class="flabel">Subordination (credit tranching)</span><p>Junior classes absorb losses first.</p></div>
</div>
<viz exc>
<viz fall>
<div class="box key"><p>The total risk of the pool does <b>not</b> disappear, it is only distributed. The equity tranche concentrates it. For this reason it often stays with the originator, or is sold at a very high yield.</p></div>`],
      ['ab-type', 'Types', 'Card, solar and other ABS; collateralized debt obligations', T`
<div class="compare">
<div><b>Amortizing pool</b><p>Car loan, mortgage. Principal arrives month by month according to a schedule, and it goes to the investors.</p></div>
<div><b>Nonamortizing pool</b><p>Credit card. There is no schedule. Therefore a <b>revolving (lockout) period</b> is needed.</p></div>
</div>
<viz card>
<h3>Solar ABS</h3>
<ul>
<li>Pool: loans to homeowners for solar panels. Collateral: the panels, or a junior mortgage on the house.</li>
<li>Borrowers usually have good credit history, and save on electricity. Popular with ESG investors.</li>
<li>In the <b>pre-funding period</b> the trust may go on buying loans after issuance, so the pool becomes larger and more diverse.</li>
<li>A young asset class: we have not seen yet how it behaves in a long recession.</li>
</ul>
<h3>Collateralized debt obligations (CDO)</h3>
<p>The pool consists of debt securities or company loans, and a <b>collateral manager</b> buys and sells in it. With bonds it is a <b>CBO</b>, with leveraged bank loans a <b>CLO</b>. There is no static cash flow that would repay investors by itself: the manager has to earn what the tranches are due.</p>
<deal clo>
<table class="t"><tr><th>CLO type</th><th>What are investors paid from?</th></tr>
<tr><td><b>Cash flow CLO</b></td><td>interest and principal of the pool</td></tr>
<tr><td><b>Market value CLO</b></td><td>trading of the pool, its market value</td></tr>
<tr><td><b>Synthetic CLO</b></td><td>it does not own the loans; takes over their risk with credit derivatives</td></tr></table>
<p>The contract contains <b>tests</b>: coverage (is the collateral enough?), diversification, limits on weak loans and on a single issuer. If a test fails, cash is taken away from the lower tranches, and used to repay the senior one until the test is met again.</p>`],
      ['ab-prac', 'In practice', 'How is it done in practice? Car loans become bonds', T`
<p>“Linden Motor Finance” has lent 510 million euros for cars at an average of 7.2%. It would like to use the money again.</p>
<ol class="steps">
<li><b>Selection</b><span class="who">originator</span><p>21,000 loans, average remaining maturity 41 months, no late payment.</p></li>
<li><b>Sale</b><span class="who">seller → SPE</span><p>“Linden Auto Trust 1” buys them. Lawyers confirm that it is a true sale.</p></li>
<li><b>Structure</b><span class="who">bank</span><p>Securities of 490: A 400, B 60, C 30. The surplus of 20 is overcollateralization.</p></li>
<li><b>Rating</b><span class="who">agency</span><p>Expected loss of the pool 2.5% = 13. In a severe scenario 11% = 56. A is protected up to 110 (20 + 60 + 30), so it can be AAA.</p></li>
<li><b>Sale to investors</b><p>A at 3.9%, B at 5.4%. C is kept by Linden, so its own money is at stake too.</p></li>
<li><b>Monthly work</b><span class="who">servicer</span><p>Linden still collects the instalments for a yearly fee of 1%. Drivers notice nothing.</p></li>
<li><b>Distribution</b><span class="who">trustee</span><p>Fees, then the interest of A, B, then principal of A, and so on. A report every month.</p></li>
<li><b>Result</b><p>Linden receives 460 at once, and can finance 19,000 new cars.</p></li>
</ol>`],
    ],
    deals: {
      flow: { w: 720, h: 300, aria: 'Parties of a securitization', nodes: { B: { x: 90, y: 60, label: 'Borrowers', sub: 'instalments', kind: 'mkt', w: 130 }, O: { x: 360, y: 60, label: 'Originator', sub: 'and servicer', kind: 'bank', w: 140 }, S: { x: 360, y: 230, label: 'SPE (trust)', sub: 'owns the pool', kind: 'me', w: 140 }, I: { x: 630, y: 230, label: 'Investors', sub: 'buy the ABS', kind: 'mkt', w: 130 }, T: { x: 90, y: 230, label: 'Trustee', sub: 'watches over it', kind: 'bank', w: 130 } }, edges: [{ from: 'B', to: 'O', label: 'instalments', color: 'c3' }, { from: 'O', to: 'S', label: 'loans', color: 'c1', lane: 1 }, { from: 'S', to: 'O', label: 'price', color: 'c4', lane: 1 }, { from: 'I', to: 'S', label: 'money', color: 'c4', lane: 1 }, { from: 'S', to: 'I', label: 'ABS', color: 'c1', lane: 1 }, { from: 'T', to: 'S', label: 'control', color: 'muted', dash: true }], caption: 'At the start loans go to the SPE, and money to the originator. Later the servicer forwards the instalments to the SPE, which pays the investors.' },
      cover: { w: 720, h: 230, aria: 'Dual recourse of a covered bond', nodes: { I: { x: 100, y: 110, label: 'Investor', sub: 'covered bond', kind: 'me', w: 130 }, P: { x: 560, y: 45, label: 'Cover pool', sub: 'mortgages set aside', kind: 'bank', w: 160 }, B: { x: 560, y: 175, label: 'The bank itself', sub: 'all other assets', kind: 'bank', w: 160 } }, edges: [{ from: 'I', to: 'P', label: '1. claim on the pool', color: 'c3' }, { from: 'I', to: 'B', label: '2. claim on the rest', color: 'c4', dash: true }], caption: 'Dual recourse: if the pool is not enough, the bank still owes the remainder.' },
      clo: { w: 720, h: 270, aria: 'Structure of a CLO', nodes: { L: { x: 105, y: 125, label: 'Pool of loans', sub: '150 companies', kind: 'mkt', w: 140 }, S: { x: 365, y: 125, label: 'CLO', sub: 'SPE', kind: 'me', w: 120 }, M: { x: 365, y: 235, label: 'Collateral manager', sub: 'buys and sells', kind: 'bank', w: 170 }, A: { x: 630, y: 40, label: 'Senior', sub: 'first', kind: 'bank', w: 120 }, B: { x: 630, y: 125, label: 'Mezzanine', sub: 'second', kind: 'bank', w: 120 }, C: { x: 630, y: 210, label: 'Equity', sub: 'what is left', kind: 'bank', w: 120 } }, edges: [{ from: 'L', to: 'S', label: 'interest', color: 'c3' }, { from: 'S', to: 'A', label: '1.', color: 'c3' }, { from: 'S', to: 'B', label: '2.', color: 'c4' }, { from: 'S', to: 'C', label: '3.', color: 'c2' }, { from: 'M', to: 'S', color: 'muted', dash: true }], caption: 'The manager is needed because the pool changes. The equity tranche wins if the loans pay well more than the tranches above it cost.' },
    },
    viz: { fall: vizFall, exc: vizExc, card: vizCard },
    qa: [
      ['Describe the securitization process and the roles of the parties.', 'The originator grants loans, then sells a pool of them to a special purpose entity. The SPE pays for them by issuing asset-backed securities to investors, so it is the issuer. The servicer, often the originator itself, collects the payments, handles delinquencies and repossesses collateral. The trustee safeguards the assets, distributes the cash and informs investors. The purchase agreement regulates the sale, and the prospectus describes the structure and the order of payments.', ['originator', 'SPE', 'servicer', 'trustee', 'documents']],
      ['Why can an ABS be rated higher than the company whose loans back it?', 'Because the loans are sold to an SPE that is legally separate and bankruptcy remote. If the originator goes bankrupt, its creditors have no claim on the pool. So the quality of the securities depends on the pool and the structure, not on the originator. Subordination, overcollateralization and excess spread protect the senior tranche further.', ['true sale', 'bankruptcy remote', 'pool quality', 'credit enhancement']],
      ['Compare covered bonds with asset-backed securities.', 'A covered bond is issued by the bank, and the loans stay on its balance sheet in a segregated cover pool, so there is no capital relief. Investors have dual recourse: to the pool and to the bank. The pool is dynamic, non-performing and prepaid loans must be replaced, and there is usually one class only. With an ABS the loans are sold to an SPE, investors have a claim only on the pool, and there are several tranches. Because of the stronger protection covered bonds usually yield less.', ['on balance sheet', 'dual recourse', 'replacement of assets', 'lower yield']],
      ['Explain the forms of internal credit enhancement.', 'Overcollateralization means that the value of the pool is higher than that of the issued securities. Excess spread is the difference between interest received from the loans and the coupons and fees paid, which can absorb losses. Subordination creates classes: the equity tranche bears the first losses, then the mezzanine, and the senior one only at the end. All of them redistribute or cushion credit risk, but none of them removes the risk of the pool itself.', ['overcollateralization', 'excess spread', 'subordination', 'no elimination']],
      ['Why does a credit card ABS have a revolving period, and what is early amortization?', 'Card debt is nonamortizing: holders repay as they wish, often quickly. If repayments were passed on immediately, investors would get their money back within months. Therefore during the revolving period principal repayments are used to buy new receivables, and investors receive only interest and fees. Afterwards principal is passed through. If the quality of the pool deteriorates, the early amortization provision starts repayment at once, which protects investors.', ['nonamortizing', 'revolving period', 'amortization period', 'early trigger']],
      ['What is a CLO, and how does it differ from an ordinary ABS?', 'A collateralized loan obligation is a type of CDO whose pool consists of leveraged bank loans to companies. An important difference is the collateral manager, who trades the pool actively so that it generates enough cash for the tranches. In an ordinary ABS the pool is usually given. Its forms are cash flow, market value and synthetic CLOs. Tests of coverage, diversification and quality limit the manager, and if one fails, cash is diverted to the senior tranche.', ['pool of loans', 'collateral manager', 'three forms', 'tests']],
    ],
    probs: [
      ['Waterfall', 'Pool 300 (million): A 240 (MRR + 0.9%), B 40 (MRR + 2.4%), C 20. MRR is 3.6%. The pool loses 32. How much principal is left in each tranche, and how much is the yearly coupon of B before and after?', [
        ['C', T`$$\min(20;\ 32) = 20\ \Rightarrow\ 0$$`],
        ['B', T`$$32 - 20 = 12\ \Rightarrow\ 40 - 12 = 28$$`],
        ['A', T`$$240\ \text{(no loss)}$$`],
        ['Coupon of B', T`$$40\cdot 6.0\% = 2.40\quad\rightarrow\quad 28\cdot 6.0\% = 1.68$$`]]],
      ['Loss until the senior tranche', 'Pool 620, securities: senior 480, mezzanine 80, equity 40. How large a loss (in %) can the pool have before senior loses anything? Do not count excess spread.', [
        ['Overcollateralization', T`$$620 - (480 + 80 + 40) = 20$$`],
        ['Protection', T`$$20 + 40 + 80 = 140$$`],
        ['In percent of the pool', T`$$\frac{140}{620} = 22.6\%$$`]]],
      ['Excess spread', 'Average pool 450, interest 8.2%; securities 430 with an average coupon of 4.6%; servicing and other fees 1.1% of the pool. Annual losses are 2.0% of the pool. Does excess spread cover them?', [
        ['Interest received', T`$$450\cdot 8.2\% = 36.9$$`],
        ['Paid out', T`$$430\cdot 4.6\% + 450\cdot 1.1\% = 19.78 + 4.95 = 24.73$$`],
        ['Surplus', T`$$36.9 - 24.73 = 12.17$$`],
        ['Loss', T`$$450\cdot 2\% = 9.0\ \lt\ 12.17$$ It does, and 3.17 is left for the equity tranche.`]]],
      ['Covered bond', 'A bank fails. Covered bonds 200, cover pool sold for 188. Other assets 300, other senior unsecured claims 588. How much do the owners of the covered bonds get?', [
        ['From the pool', T`$$188$$`],
        ['Remaining claim, pari passu with the unsecured ones', T`$$200 - 188 = 12,\qquad \frac{300}{588 + 12} = 50\%$$`],
        ['In total', T`$$188 + 6 = 194\quad(97\%)$$`]]],
    ],
    mcq: [
      ['In a securitization the issuer of the securities is:', ['the originator', 'the special purpose entity', 'the servicer'], 1, 'The originator only sells the loans.'],
      ['Who collects loan payments and repossesses collateral?', ['Servicer', 'Trustee', 'Underwriter'], 0, 'Often it is the originator itself.'],
      ['The bankruptcy of the originator normally:', ['gives its creditors access to the pool', 'does not affect the claim on the pool', 'automatically accelerates the ABS'], 1, 'The SPE is bankruptcy remote.'],
      ['A benefit of securitization for the bank:', ['regulatory capital is released', 'it keeps all the interest', 'it has to keep the loans'], 0, 'The loans leave its balance sheet.'],
      ['Which one has dual recourse?', ['ABS', 'Covered bond', 'CLO'], 1, 'Pool and issuer.'],
      ['A soft-bullet covered bond that is not repaid on time:', ['defaults immediately', 'has its maturity extended', 'becomes equity'], 1, 'Typically by up to a year.'],
      ['Pool 210, issued securities 200. This is:', ['excess spread', 'overcollateralization', 'subordination'], 1, 'Surplus of 10.'],
      ['Which tranche bears losses first?', ['Senior', 'Mezzanine', 'Equity'], 2, 'It is at the bottom of the waterfall.'],
      ['During the revolving period of a card ABS investors receive:', ['interest and fees only', 'principal only', 'nothing'], 0, 'Principal is reinvested in new receivables.'],
      ['Early amortization starts when:', ['the credit quality of the pool deteriorates', 'interest rates fall', 'the revolving period ends normally'], 0, 'It protects the investors.'],
      ['A CDO backed by leveraged bank loans is called:', ['CBO', 'CLO', 'CMO'], 1, 'L stands for loan.'],
      ['Which party is typical of a CDO, but not of a card ABS?', ['Trustee', 'Collateral manager', 'Servicer'], 1, 'The manager trades the pool.'],
    ],
    sum: {
      formulas: [
        ['overcollateralization', T`$\text{pool} - \text{issued securities}$`, ''],
        ['excess spread', T`$\text{interest on the pool} - \text{coupons} - \text{fees}$`, 'per year'],
        ['loss of a tranche', T`$\min(\text{size};\ \max(0;\ L - \text{everything below it}))$`, T`$L$: loss of the pool`],
        ['coupon after a loss', T`$(\text{principal} - \text{loss})\cdot(MRR + \text{spread})$`, ''],
      ],
      mistakes: [['Thinking the originator is the issuer of an ABS.', 'It is the SPE. With covered bonds it is the bank.'], ['Saying subordination reduces the risk of the pool.', 'It only redistributes it.'], ['Forgetting that the coupon also falls after a loss of principal.', 'It is paid on the remaining principal.'], ['Mixing up servicer and trustee.', 'One collects, the other one guards and distributes.'], ['Expecting principal in the revolving period.', 'Only interest and fees.']],
      terms: [['SPE', 'special purpose entity, the issuer'], ['tranche', 'slice of the deal'], ['dual recourse', 'claim on the pool and the bank'], ['waterfall', 'order of payments'], ['lockout / revolving', 'principal is reinvested'], ['pre-funding', 'the trust buys further loans after issuance'], ['CDO / CBO / CLO', 'pool of debt / bonds / loans']],
      goals: [['Benefits of securitization', '<a href="#ab-proc">Part 1</a>'], ['Process, parties and their roles', '<a href="#ab-proc">Part 1</a>, T1, T2'], ['Covered bonds', '<a href="#ab-cov">Part 2</a>, T3, P4'], ['Credit enhancement', '<a href="#ab-enh">Part 3</a>, T4, P1, P2, P3'], ['Non-mortgage ABS', '<a href="#ab-type">Part 4</a>, T5'], ['CDOs', '<a href="#ab-type">Part 4</a>, T6']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { MRR: ['Market reference rate', 'The interbank or risk-free rate to which floating coupons are linked.'] },
    symbols: [['MRR', 'MRR']],
    terms: [['receivables', 'Money owed by customers.'], ['delinquencies', 'Late payments.'], ['delinquency', 'Late payment.'], ['underwriter', 'The bank that organizes the sale of the securities.'], ['leveraged bank loans', 'Loans to companies with much debt and a weak rating.'], ['leveraged bank loan', ''], ['credit derivatives', 'Contracts that pay if a borrower defaults.'], ['capital relief', 'The bank has to hold less capital.'], ['mezzanine', 'Middle tranche.'], ['royalties', 'Payment after the use of a work.'], ['loan-to-value', 'Loan divided by the value of the property.'], ['segregated', 'Kept separately.'], ['true sale', 'The asset really changes owner, it is not only pledged.']].filter(t => t[1]),
  });
})();
