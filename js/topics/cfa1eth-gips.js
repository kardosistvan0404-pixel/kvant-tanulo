/* CFA Level I · Ethical and Professional Standards · Reading 92: Introduction to the Global Investment Performance Standards
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, table, F, P, PP, p0, p1, n0, C1, C2, C3, C4, MUTED } = KT.tools;

  function vizComp(root) {
    const f = frame(root, 'One strategy, four accounts, four different “results”', 'Accounts managed by the same strategy in one year. Account D was closed at the end of the year. Which number goes into the brochure?');
    const d = slider(f.ctr, { label: 'Return of account D', min: -0.3, max: 0.15, step: 0.01, value: -0.08, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Size of account B (million)', min: 5, max: 100, step: 5, value: 60, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Return of account B', min: -0.1, max: 0.2, step: 0.01, value: 0.04, format: p0 }, upd);
    function upd() {
      const R = [['A', 10, 0.12], ['B', w.value, b.value], ['C', 20, 0.07], ['D', 30, d.value]], V = R.reduce((s, r) => s + r[1], 0), aw = R.reduce((s, r) => s + r[1] * r[2], 0) / V, si = R.reduce((s, r) => s + r[2], 0) / 4, K = R.slice(0, 3), Vk = K.reduce((s, r) => s + r[1], 0), nk = K.reduce((s, r) => s + r[1] * r[2], 0) / Vk, best = Math.max(...R.map(r => r[2]));
      f.plot.innerHTML = table(['Account', 'Size at the start (million)', 'Weight', 'Return'], R.map(r => [r[0] + (r[0] === 'D' ? ' (closed)' : ''), n0(r[1]), p1(r[1] / V), p1(r[2])]).concat([['<b>Composite</b>', n0(V), '100%', `<b>${p1(aw)}</b>`]]), [4]);
      f.out.innerHTML = `<span>GIPS, asset-weighted: <b>${p1(aw)}</b></span><span>Simple average: ${p1(si)}</span><span>Without D: ${p1(nk)}</span><span>Best account: ${p1(best)}</span>`;
      explain(f.calc, [
        ['The composite return weights every account with its size at the start of the period:', T`\frac{10\cdot 12\% + ${n0(w.value)}\cdot ${PP(b.value, 0)} + 20\cdot 7\% + 30\cdot ${PP(d.value, 0)}}{${n0(V)}} = ${P(aw, 1)}`],
        ['The simple average gives the small account the same weight as the large one:', T`\frac{12\% + ${PP(b.value, 0)} + 7\% + ${PP(d.value, 0)}}{4} = ${P(si, 1)}`],
        ['If the closed account is “forgotten”:', T`\frac{10\cdot 12\% + ${n0(w.value)}\cdot ${PP(b.value, 0)} + 20\cdot 7\%}{${n0(Vk)}} = ${P(nk, 1)}`],
        ['Only the first is allowed as a composite return. The other three are not lies in themselves, but they show a more (or less) beautiful picture than reality.', null],
      ]);
    }
    upd();
  }

  function vizPeriod(root) {
    const f = frame(root, 'Which three years shall we show?', 'Yearly returns of a fund for twelve years. By choosing the period anything can be “proved”.');
    const Y = [0.18, 0.06, -0.12, 0.03, 0.09, -0.04, 0.15, 0.21, 0.12, -0.18, 0.02, 0.05], N = Y.length;
    const s = slider(f.ctr, { label: 'First year shown', min: 1, max: 12, step: 1, value: 7, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Length (years)', min: 1, max: 12, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const a = Math.min(s.value, N - k.value + 1), G = x => x.reduce((p, r) => p * (1 + r), 1), W = Y.slice(a - 1, a - 1 + k.value), g = G(W) ** (1 / k.value) - 1, all = G(Y) ** (1 / N) - 1;
      const idx = [[0, 100]]; Y.forEach((r, i) => idx.push([i + 1, idx[i][1] * (1 + r)]));
      const O = []; for (let i = 0; i + k.value <= N; i++) O.push(G(Y.slice(i, i + k.value)) ** (1 / k.value) - 1);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 12], label: 'End of year', format: n0 }, y: { domain: [80, 200], label: 'Value of 100 invested', format: n0 }, legend: [{ label: 'whole history', color: MUTED }, { label: 'period shown', color: C1 }], series: [{ type: 'line', data: idx, color: MUTED, width: 2 }, { type: 'line', data: idx.slice(a - 1, a + k.value), color: C1, width: 4 }, { type: 'points', data: [idx[a - 1], idx[a - 1 + k.value]], color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Years ${a} to ${a + k.value - 1}: <b>${p1(g)}</b> a year</span><span>All twelve years: <b>${p1(all)}</b></span><span>Best choice of this length: ${p1(Math.max(...O))}, worst: ${p1(Math.min(...O))}</span>`;
      explain(f.calc, [
        ['Value multiplied during the period shown:', T`${W.length <= 4 ? W.map(r => F(1 + r)).join(T`\cdot `) + ' = ' : ''}${F(G(W), 3)}`],
        ['Average per year (geometric):', T`${F(G(W), 3)}^{1/${k.value}} - 1 = ${P(g, 1)}`],
        ['The same for all twelve years:', T`${F(G(Y), 3)}^{1/12} - 1 = ${P(all, 1)}`],
        ['This is why GIPS prescribes a minimum length of history instead of a freely chosen one: at least five years at first (or since the start, if shorter), building up to ten.', null],
      ]);
    }
    upd();
  }

  const vizWho = root => caseLab(root, 'GIPS: allowed or not?', 'Decide whether the firm acts correctly.', [
    ['A fund manager complies with all requirements except one, and writes: “compliant with GIPS, except for…”.', 1, '', 'There is no partial compliance. All or nothing.'],
    ['Only the London office complies, although all offices appear before clients under the same name. The London office claims compliance.', 1, '', 'The definition of the firm has to follow how it appears to clients. Here it covers all offices.'],
    ['A software company writes: “We endorse the GIPS standards.”', 0, '', 'It may endorse them, but it could not claim compliance, since it does not manage assets.'],
    ['A client forbids the sale of any inherited share. The firm therefore classifies the account as nondiscretionary, and leaves it out of the composite.', 0, '', 'If the restriction prevents the strategy from being carried out, this is correct. The firm’s written definition of discretion has to be followed.'],
    ['At the end of the year the firm decides which composite the accounts should go into, on the basis of their results.', 1, '', 'It has to be decided in advance, according to the strategy, before the performance is known.'],
    ['Closed accounts stay in the history of the composite until they were closed.', 0, '', 'This is a requirement: otherwise only survivors would be seen.'],
    ['A firm asks its own internal audit department to verify it, and calls it “independent verification”.', 1, '', 'Verification has to be carried out by an independent third party.'],
    ['A firm has only its best composite verified, and advertises it as firm-wide verification.', 1, '', 'Verification always applies to the entire firm.'],
    ['A firm manages assets for others, but does not follow GIPS, and does not say it does.', 0, '', 'GIPS is voluntary. But the general rule of fair performance presentation still applies to members.'],
    ['A non-fee-paying account of the founder is put into the composite, and this is disclosed.', 0, '', 'All fee-paying discretionary accounts are compulsory. A non-fee-paying one may be included if it is disclosed.'],
  ], ['Correct', 'Not correct']);

  KT.chapter({
    id: 'cfa1eth/gips',
    kicker: 'CFA Level I · Ethics · Reading 92',
    title: 'Introduction to the Global Investment Performance Standards (GIPS)',
    lead: 'Two fund managers, both say “12% a year”. One shows their best account from its best three years, the other shows everything. How could a client know? GIPS is a common language of performance: whoever speaks it can be compared. This introduction shows why it was created, what a composite is, and what may be said under it.',
    story: [
      ['gi-why', '<path d="M10 54 H110" stroke="currentColor" stroke-width="3"/><g fill="none" stroke="currentColor" stroke-width="3"><rect x="18" y="38" width="12" height="16"/><rect x="38" y="30" width="12" height="24"/><rect x="78" y="42" width="12" height="12"/><rect x="96" y="34" width="12" height="20"/></g><rect x="58" y="10" width="12" height="44" fill="var(--hero-accent)"/>', 'Why?', 'The cherry-picked result'],
      ['gi-comp', '<circle cx="26" cy="20" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="26" cy="46" r="11" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="52" cy="32" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M62 32 H78 M72 26 L80 32 L72 38" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="98" cy="32" r="15" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Composite', 'All similar accounts together'],
      ['gi-fund', '<rect x="12" y="20" width="96" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 20 L60 4 L108 20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M34 30 V48 M60 30 V48 M86 30 V48" stroke="currentColor" stroke-width="4"/>', 'Fundamentals', 'Firm and discretion'],
      ['gi-verif', '<path d="M60 6 L94 16 V34 C94 48 78 56 60 60 C42 56 26 48 26 34 V16 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 32 L56 44 L78 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Verification', 'By an independent party'],
    ],
    secs: [
      ['gi-theory', 'Theory', 'Theory: comparing what is comparable', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>GIPS</b><p>Global Investment Performance Standards: voluntary worldwide standards for presenting performance.</p></div>
<div><b>Firm</b><p>The unit that appears before clients as an independent business.</p></div>
<div><b>Composite</b><p>All portfolios managed to the same strategy, together.</p></div>
<div><b>Discretionary</b><p>The manager can really carry out the strategy.</p></div>
<div><b>Pooled fund</b><p>Several investors’ money in one fund.</p></div>
<div><b>Time-weighted return</b><p>Removes the effect of deposits and withdrawals.</p></div>
<div><b>Money-weighted return</b><p>Includes the timing of cash flows (IRR).</p></div>
<div><b>Verification</b><p>An independent party examines the whole firm.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1980s every American fund manager calculated their results as they liked. A pension fund could receive ten offers, and each offer was “first place”. The profession first created its own national standards, then the work became international: the first GIPS standards were published in <b>1999</b>, and the present version applies from <b>2020</b>. There is an analogy with accounting: a balance sheet also says something only if every company prepares it by the same principles. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: not the result is regulated, but how it is shown</h3>
<p>GIPS does not say what a good return is. It says that everything must be shown that belongs together, calculated in the same way, and with the same information beside it.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Voluntary, but all or nothing.</b> Nobody is obliged to join. Whoever does has to comply with <i>all</i> requirements, for the <i>whole firm</i>. There is no “partly compliant”.</p>
<p><b>2. Good input data.</b> The most beautiful method is worthless if the assets are valued badly. Therefore assets have to be valued at fair value.</p>
<p><b>3. The grouping is decided before the result.</b> If we could choose afterwards which account goes where, the composite would mean nothing.</p>
<p><b>4. Compliance does not guarantee honesty in everything.</b> It is a strong sign, but a client still has to ask about strategy, risk and fees.</p>
</div>`],
      ['gi-why', 'Why?', 'Why was GIPS created, who may use it, and who benefits?', T`
<p>Three tricks with which a bad result can be made beautiful:</p>
<div class="compare">
<div><b>Representative account</b><p>The best portfolio is presented as if it were typical.</p></div>
<div><b>Survivorship</b><p>Closed accounts disappear from the history, although they left precisely because of bad results.</p></div>
<div><b>Convenient period</b><p>Only the good years are shown.</p></div>
</div>
<viz period>
<table class="t"><tr><th>Question</th><th>Answer</th></tr>
<tr><td>Who may claim compliance?</td><td>A <b>firm</b> that actually manages assets for others, for the whole firm. Asset owners may also comply, under their own part of the standards.</td></tr>
<tr><td>Who may not?</td><td>An individual, a single composite or fund, a software supplier, a consultant. They may at most <b>endorse</b> it.</td></tr>
<tr><td>Who benefits?</td><td><b>Clients, prospective clients</b>: comparable, complete data. <b>Firms</b>: trust, equal terms worldwide, better internal processes. <b>Regulators</b>: clearer picture.</td></tr></table>`],
      ['gi-comp', 'Composite', 'Composites: all similar accounts together', T`
<p>A composite is the <b>asset-weighted</b> combination of portfolios managed to the same strategy, objective or mandate. For example “European large companies” or “investment-grade domestic bonds”.</p>
<viz comp>
<div class="fgrid">
<div class="fcard"><span class="flabel">Composite return</span>$$\small R_C = \sum_i w_i R_i,\quad w_i = \frac{V_i}{\sum_j V_j}$$</div>
</div>
<p class="small">$V_i$ is the value of the account at the start of the period, $R_i$ is its return.</p>
<h3>What goes into it?</h3>
<deal sort>
<ul>
<li><b>All fee-paying, discretionary</b> portfolios have to be in at least one composite.</li>
<li>Both <b>current and closed</b> ones, the latter until they were closed.</li>
<li>The place of an account is decided <b>in advance</b>, before the result is known.</li>
<li>Pooled funds are also included if they fit the definition.</li>
<li>Simulated results must not be mixed with actual ones.</li>
</ul>`],
      ['gi-fund', 'Fundamentals', 'Fundamentals of compliance: firm and discretion', T`
<div class="compare">
<div><b>Definition of the firm</b><p>The corporation, subsidiary or division that is <b>held out to clients</b> as a distinct business. If offices in five cities work under the same name, all five belong to it. The recommendation: use the broadest meaningful definition.</p></div>
<div><b>Definition of discretion</b><p>If the client’s restriction prevents the manager from carrying out the strategy, the account is <b>nondiscretionary</b>, and is left out. The firm needs a written definition, applied consistently.</p></div>
</div>
<h3>The eight sections of the standards for firms</h3>
<table class="t"><tr><th>Section</th><th>What is it about?</th></tr>
<tr><td>1. Fundamentals of Compliance</td><td>definition of the firm, report to every prospective client, compliance with law, nothing false or misleading</td></tr>
<tr><td>2. Input Data and Calculation Methodology</td><td>uniform data and methods</td></tr>
<tr><td>3. Composite and Pooled Fund Maintenance</td><td>how to form and maintain composites</td></tr>
<tr><td>4–5. Composite reports</td><td>with <b>time-weighted</b> (4) and with <b>money-weighted</b> (5) returns</td></tr>
<tr><td>6–7. Pooled fund reports</td><td>with <b>time-weighted</b> (6) and with <b>money-weighted</b> (7) returns</td></tr>
<tr><td>8. GIPS Advertising Guidelines</td><td>only for advertisements that claim compliance</td></tr></table>
<div class="box key"><p>A <b>requirement</b> has to be fulfilled, a <b>recommendation</b> is best practice. Compliance needs all the requirements. If a disclosure is not applicable to the firm, nothing has to be written about it.</p></div>
<viz who>`],
      ['gi-verif', 'Verification', 'Independent verification', T`
<p>Verification is <b>recommended, not required</b>. But whoever has it done has to observe the rules:</p>
<table class="t"><tr><th>Question</th><th>Answer</th></tr>
<tr><td>Who does it?</td><td>an independent <b>third party</b>, not the firm itself</td></tr>
<tr><td>What does it cover?</td><td>the <b>entire firm</b>, not a single composite</td></tr>
<tr><td>What does it attest?</td><td>(1) composite construction complies with GIPS firm-wide; (2) policies and procedures for calculation and presentation are designed according to GIPS</td></tr>
<tr><td>What does it NOT attest?</td><td>that every single figure in a report is accurate, or that the strategy is good</td></tr>
<tr><td>What may the firm say?</td><td>for what period and by whom it has been verified, and that the report is available upon request</td></tr></table>
<div class="box warn"><p>Three concepts that are easily confused: <b>compliance</b> (the firm’s own claim), <b>verification</b> (an independent party has examined the entire firm), <b>performance examination</b> (additional testing of one composite).</p></div>`],
      ['gi-prac', 'In practice', 'How is it done in practice? A firm’s first year with GIPS', T`
<p>Brightwater manages 1.4 billion euros in 160 accounts, with offices in Vienna and Milan. Large pension funds only invite managers that comply with GIPS.</p>
<ol class="steps">
<li><b>Defining the firm</b><p>Both offices work as “Brightwater”, so both are included.</p></li>
<li><b>Defining discretion</b><span class="who">chief investment officer</span><p>In writing: if the client excludes more than 10% of the strategy, the account is nondiscretionary. This applies to 14 of 160 accounts.</p></li>
<li><b>Forming composites</b><p>Seven strategies, seven composites. The criteria are written down first, only then are the results calculated.</p></li>
<li><b>Collecting history</b><p>Five years back, with 38 closed accounts. This is the most work: two people for four months.</p></li>
<li><b>The unpleasant moment</b><p>The equity composite shows 7.9% instead of the 9.6% in the old brochure. The old one contained only current accounts.</p></li>
<li><b>Report and claim</b><p>Every prospective client receives the report. The claim of compliance is on it word for word as prescribed.</p></li>
<li><b>Verification</b><span class="who">audit firm</span><p>Not compulsory, but tenders give points for it.</p></li>
</ol>`],
    ],
    deals: {
      sort: { w: 760, h: 270, aria: 'Which accounts go into a composite', nodes: { A: { x: 100, y: 60, label: 'Account', sub: 'closed ones too', kind: 'mkt', w: 140 }, F: { x: 350, y: 60, label: 'Pays a fee?', sub: 'and discretionary?', kind: 'me', w: 160 }, C: { x: 630, y: 60, label: 'Composite', sub: 'by strategy, in advance', kind: 'bank', w: 190 }, N: { x: 350, y: 210, label: 'Stays out', sub: 'with a written reason', kind: 'mkt', w: 170 } }, edges: [{ from: 'A', to: 'F', color: 'c1' }, { from: 'F', to: 'C', label: 'both yes', color: 'c3' }, { from: 'F', to: 'N', label: 'not discretionary', color: 'c2' }], caption: 'A discretionary account that pays no fee may be included, but this has to be disclosed.' },
    },
    viz: { comp: vizComp, period: vizPeriod, who: vizWho },
    qa: [
      ['Why were the GIPS standards created, and who benefits from them?', 'Without common rules firms could choose the best account, leave out closed ones, or select a favourable period, so results could not be compared. GIPS prescribes uniform calculation and full presentation. Clients and prospective clients get comparable, complete information; firms gain trust and compete on equal terms; regulators get a clearer picture of risks and returns.', ['representative account', 'survivorship', 'period selection', 'clients, firms, regulators']],
      ['Who may claim compliance with GIPS, and how?', 'Only firms that manage assets, voluntarily, and on a firm-wide basis, if they fulfil all the requirements. Partial compliance, or compliance of a single composite or office, must not be claimed. Those who do not manage assets, such as software suppliers, may endorse the standards, but may not claim compliance.', ['asset managers', 'firm-wide', 'all requirements', 'endorse is not claim']],
      ['What is a composite, and why must accounts be assigned in advance?', 'A composite combines portfolios managed according to a similar strategy, objective or mandate, and its return is the asset-weighted average of theirs. It contains all fee-paying discretionary portfolios, including closed ones. If the assignment were made after the results are known, the firm could put the good ones together, and the composite would show skill where there is only selection.', ['similar strategy', 'asset-weighted', 'closed accounts too', 'before results are known']],
      ['Explain the definitions of the firm and of discretion.', 'The firm is the corporation, subsidiary or division held out to clients as a distinct business entity. It is recommended to use a broad definition, with all offices operating under the same name. Discretion means that the manager can carry out the intended strategy. If the client’s restrictions prevent this, the account is nondiscretionary, and is not included in a composite. The firm has to apply its written definition consistently.', ['held out to clients', 'broad definition', 'ability to implement', 'written, consistent']],
      ['What does independent verification attest, and what not?', 'An independent third party examines the entire firm. It attests whether the firm complied with the requirements of composite construction on a firm-wide basis, and whether its processes for calculating and presenting performance comply with GIPS. It does not guarantee the accuracy of a particular composite report, and it does not say that the strategy is good. Verification is recommended, not required.', ['third party', 'entire firm', 'two statements', 'voluntary']],
    ],
    probs: [
      ['Composite return', 'Three accounts at the start of the year: 20, 50 and 30 million euros. Returns: 10%, 4%, −2%. The third was closed on 31 December. What is the return of the composite? What would the “tricky” numbers be?', [
        ['Asset-weighted', T`$$\frac{20\cdot 10\% + 50\cdot 4\% + 30\cdot(-2\%)}{100} = 3.4\%$$`],
        ['Simple average', T`$$\frac{10\% + 4\% - 2\%}{3} = 4.0\%$$`],
        ['Without the closed one', T`$$\frac{20\cdot 10\% + 50\cdot 4\%}{70} = 5.7\%$$`],
        ['Lesson', 'The same year, the same accounts: 3.4, 4.0 or 5.7%. Only the first may be called a composite return.']]],
      ['Is it discretionary?', '(a) The client asks for no tobacco shares. In the strategy they make up 0.5%. (b) The client forbids the sale of a family share that makes up 45% of the portfolio. (c) Every trade has to be approved by the client in advance.', [
        ['(a)', 'The strategy can practically be carried out: usually discretionary.'],
        ['(b)', 'Almost half of the portfolio cannot be managed: nondiscretionary.'],
        ['(c)', 'The manager does not decide: nondiscretionary.'],
        ['Important', 'The decision has to be made according to the firm’s own written definition, in the same way for every client.']]],
      ['What is wrong with the advertisement?', '“Our Global Growth fund is GIPS compliant and has been verified. Our team has returned 14% a year since 2023.”', [
        ['Fund?', 'A firm may comply, a single fund may not.'],
        ['Verified?', 'Verification applies to the entire firm. By whom and for what period? This has to be stated.'],
        ['Period', 'Why from 2023? Chosen period.'],
        ['Team?', 'If the results come from a former employer or from a single account, this has to be stated.']]],
    ],
    mcq: [
      ['Compliance with GIPS is:', ['required by law', 'voluntary', 'compulsory for CFA charterholders’ firms'], 1, 'But whoever claims it has to comply with everything.'],
      ['Who may claim compliance?', ['A fund manager for the whole firm', 'A performance software supplier', 'A manager for their own composite'], 0, 'Only a firm that actually manages assets.'],
      ['A firm complies with all but one of the requirements. It may write:', ['“compliant with GIPS except for…”', '“partially compliant”', 'nothing about compliance'], 2, 'There is no partial compliance.'],
      ['A composite return is:', ['a simple average', 'an asset-weighted average', 'the median account'], 1, 'Weighted by value at the start of the period.'],
      ['What must be included in composites?', ['All fee-paying discretionary portfolios', 'Only current portfolios', 'Only the ten largest'], 0, 'Closed ones as well.'],
      ['When does a firm decide which composite an account belongs to?', ['At year-end, on the basis of the return', 'Before its performance is known', 'When the client asks'], 1, 'This prevents selection.'],
      ['Excluding closed accounts typically makes the result:', ['better', 'worse', 'more accurate'], 0, 'Survivorship bias.'],
      ['A firm works under the same name in three countries. The firm according to GIPS is:', ['the head office', 'all three offices', 'whichever it chooses'], 1, 'What it is held out to be to clients.'],
      ['An account is nondiscretionary if:', ['it is small', 'the client’s restrictions prevent the strategy from being carried out', 'it pays a lower fee'], 1, 'It is then not included in a composite.'],
      ['Verification must be performed by:', ['the compliance department', 'an independent third party', 'CFA Institute'], 1, 'And for the whole firm.'],
      ['Verification attests:', ['that every return figure is accurate', 'composite construction and processes firm-wide', 'the skill of the manager'], 1, 'It is not a guarantee for a particular report.'],
      ['The GIPS Advertising Guidelines apply:', ['to every advertisement of the firm', 'to advertisements that claim compliance', 'only to television'], 1, 'If GIPS is not mentioned, they do not apply.'],
    ],
    sum: {
      formulas: [['return of a composite', T`$R_C = \sum w_i R_i$`, 'weights from the value at the start of the period'], ['yearly average over several years', T`$\left(\prod (1 + R_t)\right)^{1/n} - 1$`, 'geometric, not arithmetic']],
      mistakes: [['Claiming compliance for a single fund.', 'It applies only to the whole firm.'], ['Taking verification for a requirement.', 'It is recommended.'], ['Leaving out closed accounts.', 'They stay in until the closing.'], ['Calling every restricted account nondiscretionary.', 'Only if the strategy cannot be carried out.']],
      terms: [['GIPS', 'voluntary standards of performance presentation'], ['composite', 'accounts with the same strategy together'], ['discretion', 'the manager can carry out the strategy'], ['verification', 'independent examination of the whole firm'], ['pooled fund', 'common fund of several investors'], ['endorse', 'support, without claiming compliance']],
      goals: [['Why GIPS was created, who may claim it, who benefits', '<a href="#gi-why">Part 1</a>, T1–T2'], ['Key concepts of the standards for firms', '<a href="#gi-fund">Part 3</a>'], ['Purpose of composites', '<a href="#gi-comp">Part 2</a>, T3, P1'], ['Fundamentals: firm, discretion', '<a href="#gi-fund">Part 3</a>, T4, P2'], ['Independent verification', '<a href="#gi-verif">Part 4</a>, T5, P3']],
      note: '<b>Which year is your exam?</b> At Level I this reading is on the exam only in <b>2026</b>. From 2027 GIPS is taught at Level III, in more detail.',
    },
    defs: { R: ['Return of the composite', 'Asset-weighted average.'], w: ['Weight of an account', 'Its share of the total value at the start.'], r: ['Return of an account', ''], V: ['Value of an account', 'At the start of the period.'] },
    symbols: [[/R_C/, 'R'], [/w_i/, 'w'], [/R_[it]/, 'r'], [/V_[ij]/, 'V']],
    terms: [['fair value', 'What it could be sold for in an orderly transaction.'], ['Asset owners', 'For example a pension fund managing its own wealth.'], ['endorse', 'Support it, without claiming compliance.'], ['Simulated results', 'Calculated afterwards, not achieved with real money.'], ['investment-grade', 'With a credit rating of BBB− or better.']],
  });
})();
