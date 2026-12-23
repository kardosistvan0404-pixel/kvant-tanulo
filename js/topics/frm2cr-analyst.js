/* FRM Part II · Credit Risk · The Credit Analyst
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizRole(root) {
    const f = frame(root, 'Which analyst does what?', 'Choose a role.');
    const D = {
      'Rating agency': ['assigns published ratings', 'investors worldwide', 'weeks; visits to the company', '15 to 30 pages', 'fee paid by the issuer: conflict of interest'],
      'Counterparty analyst': ['sets limits for banks and brokers', 'trading and credit committee', 'one to two days, much public material', '3 to 10 pages', 'time pressure, many names'],
      'Corporate loan analyst': ['prepares lending decisions', 'credit committee', 'days, with access to management', '10 to 20 pages', 'pressure from sales'],
      'Fixed-income analyst': ['recommends buying or selling bonds', 'traders, investors', 'hours to days', 'short: price against risk', 'relative value counts, not only safety'],
      'Bank examiner': ['checks banks for the regulator', 'supervisory authority', 'weeks on site, access to all data', 'confidential report', 'must intervene early, but not cause a run'],
    };
    let k = 'Rating agency';
    Object.keys(D).forEach(n => button(f, n, () => { k = n; upd(); }));
    function upd() {
      f.plot.innerHTML = table(['', k], ['Task', 'For whom', 'Time per case', 'Result', 'Special difficulty'].map((q, i) => [q, D[k][i]]));
      f.out.innerHTML = `<span>${k === 'Fixed-income analyst' ? 'Aim: <b>selecting investments</b>' : 'Aim: <b>managing or limiting risk</b>'}</span>`;
      explain(f.calc, [['The same core question, different time and money. The value of better information must exceed its cost: with a deposit of 5 million for one night nobody writes 30 pages.', null]]);
    }
    upd();
  }

  function vizCost(root) {
    const f = frame(root, 'How much analysis is worthwhile?', 'More hours reduce the risk of a wrong decision, with diminishing returns.');
    const e = slider(f.ctr, { label: 'Exposure (million)', min: 0.01, max: 50, step: 0.01, value: 5, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Expected loss avoidable by analysis', min: 0.001, max: 0.03, step: 0.001, value: 0.006, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Cost per hour', min: 40, max: 300, step: 10, value: 120, format: n0 }, upd);
    function upd() {
      const V = e.value * 1e6 * p.value, h = Math.max(0, 8 * Math.log(V / 8 / c.value)), T0 = t => V * Math.exp(-t / 8) + c.value * t, X = linspace(0, Math.max(40, h * 1.8), 60), m = Math.max(T0(0), ...X.map(T0));
      draw(f.plot, { height: 190, x: { domain: [0, X[60]], label: 'Hours of analysis', format: n0 }, y: { domain: [0, m * 1.05], label: 'Cost', format: n0 }, legend: [{ label: 'work', color: MUTED }, { label: 'avoidable loss remaining', color: C4 }, { label: 'together', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, c.value * t]), color: MUTED, width: 2 }, { type: 'line', data: X.map(t => [t, V * Math.exp(-t / 8)]), color: C4, width: 2 }, { type: 'line', data: X.map(t => [t, T0(t)]), color: C1, width: 3 }, { type: 'points', data: [[h, T0(h)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Best effort: <b>${n1(h)} hours</b></span><span>${h < 0.2 ? 'Not worth human work: scoring' : h < 12 ? 'Short report' : 'Thorough analysis'}</span>`;
      explain(f.calc, [
        ['Illustrative model: every 8 hours the avoidable loss falls to 37%. The optimum is where one more hour saves exactly what it costs:', T`h^* = 8\ln\frac{${F(V, 0)}}{8\cdot ${F(c.value, 0)}} = ${F(h, 1)}`],
      ]);
    }
    upd();
  }

  function vizSkill(root) {
    caseLab(root, 'Quantitative, qualitative or research skill?', 'What is mainly needed here?', [
      ['Calculating how strongly the capital ratio falls if 5% of loans have to be written down.', 0, 'Quantitative', 'Ratios and scenario calculations from the accounts.'],
      ['Judging whether the new chief executive’s strategy of rapid growth abroad is plausible.', 1, 'Qualitative', 'No ratio answers this; it takes experience and a sense of business models.'],
      ['Finding out whether the bank had to change its auditor last year, and why.', 2, 'Research', 'Reading notes, press, stock exchange announcements.'],
      ['Recognising in the interview that management avoids questions about property loans.', 1, 'Qualitative', 'Interviews provide information in what is not said, too.'],
      ['Converting accounts according to two accounting standards to a common basis.', 0, 'Quantitative', 'Requires knowledge of accounting.'],
      ['Collecting comparable data of twelve similar banks.', 2, 'Research', 'Without a peer group a ratio says little.'],
    ], ['Quantitative', 'Qualitative', 'Research']);
  }

  function vizSrc(root) {
    const f = frame(root, 'Quality of sources', 'Sort by criterion (own rough assessment, 1 to 5).');
    const D = [['Audited annual report', 5, 2, 4], ['Quarterly figures (unaudited)', 3, 4, 3], ['Bond prospectus', 5, 2, 5], ['Rating agency report', 4, 3, 4], ['Financial press', 2, 5, 2], ['Company website, presentation', 2, 4, 2], ['Interview with management', 2, 5, 5], ['Regulatory filings', 5, 3, 4], ['Share price, CDS spread', 3, 5, 3], ['Rumours, social media', 1, 5, 1]];
    let k = 1; [['Reliability', 1], ['Timeliness', 2], ['Depth', 3]].forEach(([n, i]) => button(f, n, () => { k = i; upd(); }));
    function upd() {
      const S = [...D].sort((a, b) => b[k] - a[k]);
      f.plot.innerHTML = bars(S.map((r, i) => ({ label: r[0], off: 0, w: r[k] * 20, color: r[k] >= 4 ? C1 : r[k] === 3 ? C4 : MUTED, text: String(r[k]) })));
      f.out.innerHTML = `<span>No source leads in all three: <b>combine</b></span>`;
      explain(f.calc, [['Annual reports are reliable but up to 15 months old. Market prices react within seconds, but contain mood. An auditor’s qualified opinion or a change of auditor is a serious warning sign.', null]]);
    }
    upd();
  }

  function vizCamel(root) {
    const f = frame(root, 'CAMEL rating of a bank', '1 = strong, 5 = critical. Adjust the ratios.');
    const c = slider(f.ctr, { label: 'C: equity / risk-weighted assets', min: 0.02, max: 0.2, step: 0.005, value: 0.115, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'A: non-performing loans / loans', min: 0, max: 0.15, step: 0.005, value: 0.035, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'M: management (judgement, 1 to 5)', min: 1, max: 5, step: 1, value: 2, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'E: return on assets', min: -0.01, max: 0.02, step: 0.001, value: 0.007, format: h1 }, upd);
    const l = slider(f.ctr, { label: 'L: loans / deposits', min: 0.5, max: 1.6, step: 0.05, value: 0.95, format: p0 }, upd);
    function upd() {
      const g = (x, b) => { let s = 1; b.forEach(t => { if (x > t) s++; }); return s; }, S = [6 - g(c.value, [0.06, 0.08, 0.1, 0.13]), g(a.value, [0.01, 0.03, 0.06, 0.1]), m.value, 6 - g(e.value, [0, 0.003, 0.006, 0.012]), g(l.value, [0.75, 0.9, 1.05, 1.25])], w = [0.25, 0.25, 0.2, 0.15, 0.15], T0 = S.reduce((s, x, i) => s + x * w[i], 0), R = Math.max(Math.round(T0), Math.max(...S) - 1);
      f.plot.innerHTML = bars(['Capital adequacy', 'Asset quality', 'Management', 'Earnings', 'Liquidity'].map((n, i) => ({ label: n, off: 0, w: S[i] * 20, color: S[i] <= 2 ? C1 : S[i] === 3 ? C4 : C2, text: String(S[i]) })));
      f.out.innerHTML = `<span>Weighted: <b>${n2(T0)}</b></span><span>Overall mark: <b>${R}</b> (${['', 'sound', 'satisfactory', 'needs watching', 'serious weaknesses', 'close to failure'][R]})</span>`;
      explain(f.calc, [
        ['Own weights for illustration:', T`0.25\cdot ${S[0]} + 0.25\cdot ${S[1]} + 0.2\cdot ${S[2]} + 0.15\cdot ${S[3]} + 0.15\cdot ${S[4]} = ${F(T0, 2)}`],
        ['A single very bad mark pulls the overall one down: capital does not help if nobody lends to the bank tomorrow. Limits here are examples, not official thresholds.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/analyst', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 2',
    title: 'The Credit Analyst',
    lead: 'Four job advertisements, all with the title “credit analyst”, and four entirely different jobs. One assesses bicycle shops, the next one global banks, the third writes ratings for the whole world. What do they have in common, what must they be able to do, whom can they believe, and how do they look at a bank?',
    tex: T`\text{bank rating} \leftarrow \htmlClass{c-beta}{C + A}\ +\ \htmlClass{c-prem}{M}\ +\ \htmlClass{c-beta}{E + L}`,
    legend: [['c-beta', 'largely measurable from accounts'], ['c-prem', 'management: a question of judgement']],
    story: [
      ['ca-role', '<circle cx="24" cy="20" r="9" fill="var(--hero-accent)"/><circle cx="60" cy="20" r="9" fill="currentColor"/><circle cx="96" cy="20" r="9" fill="currentColor"/><path d="M10 54 C10 34 38 34 38 54 Z" fill="var(--hero-accent)"/><path d="M46 54 C46 34 74 34 74 54 Z M82 54 C82 34 110 34 110 54 Z" fill="currentColor"/>', 'Roles', 'One title, many jobs'],
      ['ca-skill', '<path d="M14 52 V30 M28 52 V18 M42 52 V38" stroke="currentColor" stroke-width="8"/><circle cx="84" cy="26" r="14" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M94 36 L108 52" stroke="var(--hero-accent)" stroke-width="7"/>', 'Skills', 'Figures, judgement, searching'],
      ['ca-info', '<rect x="14" y="10" width="34" height="44" rx="3" fill="none" stroke="currentColor" stroke-width="5"/><path d="M22 22 H40 M22 32 H40 M22 42 H34" stroke="currentColor" stroke-width="4"/><path d="M62 44 L76 26 L88 36 L108 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Information', 'Reliable or up to date?'],
      ['ca-camel', '<text x="60" y="42" font-size="28" text-anchor="middle" fill="currentColor" font-weight="700" letter-spacing="4">CAMEL</text><path d="M14 52 H106" stroke="var(--hero-accent)" stroke-width="6"/>', 'CAMEL', 'Five views of a bank'],
    ],
    secs: [
      ['ca-theory', '0. Theory', 'Collect, judge, recommend', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Counterparty</b><p>Other party to a financial contract, mostly a bank or a broker.</p></div>
<div><b>Exposure limit</b><p>Highest permitted amount per partner.</p></div>
<div><b>Buy side, sell side</b><p>Investors, and banks that sell to them.</p></div>
<div><b>Solicited rating</b><p>Ordered and paid for by the issuer.</p></div>
<div><b>Peer group</b><p>Comparable institutions.</p></div>
<div><b>Primary research</b><p>Own enquiries: visits, interviews.</p></div>
<div><b>Non-performing loan</b><p>Payment more than 90 days late.</p></div>
<div><b>CAMELS</b><p>With S for sensitivity to market risk, added in 1996.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>John Moody published his first ratings of railway bonds in 1909, sold to investors by subscription. Since the 1970s the issuers have paid, since photocopiers made subscriptions unprofitable. CAMEL was introduced by the US supervisory authorities in 1979 so that examiners judged all banks by the same pattern. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: information has a price</h3>
<p>Analysis reduces uncertainty but costs time. Therefore the depth depends on the amount, term and complexity of the exposure, not on what would be interesting to know.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The analyst is independent.</b> If sales or the client’s money influence them, the judgement is worthless.</p>
<p><b>2. Accounts are comparable.</b> Accounting rules, balance sheet dates and definitions differ.</p>
<p><b>3. The past helps to judge the future.</b> Precisely banks look excellent shortly before a crisis: high profits, few defaults.</p>
</div>`],
      ['ca-role', '1. Roles', 'One title, many jobs', T`
<viz vizRole>
<table class="t"><thead><tr><th>Classification by</th><th>Categories</th></tr></thead><tbody>
<tr><td>function</td><td>risk management (most) or selection of investments</td></tr>
<tr><td>type of borrower</td><td>consumer, corporate, financial institution, sovereign or municipal</td></tr>
<tr><td>employer</td><td>bank, investment fund, rating agency, regulator, company</td></tr>
</tbody></table>
<viz vizCost>`],
      ['ca-skill', '2. Skills', 'Figures, judgement, searching', T`
<viz vizSkill>
<p>In addition, product knowledge: whoever approves a limit for swaps must know what the exposure can become (see <a href="#/frm2cr/exposure">Exposure</a>). And the ability to say clearly in two sentences what matters.</p>`],
      ['ca-info', '3. Information', 'Reliable or up to date?', T`
<viz vizSrc>
<h3>What to look at in an annual report</h3>
<ul><li><b>Auditor’s opinion:</b> unqualified, qualified, adverse, or disclaimer.</li><li><b>Notes:</b> bad loans, contingent liabilities, related parties.</li><li><b>Changes in accounting methods.</b></li><li><b>Management report:</b> what is not mentioned?</li></ul>`],
      ['ca-camel', '4. CAMEL', 'Five views of a bank', T`
<table class="t"><thead><tr><th>Letter</th><th>Question</th><th>Typical ratios</th></tr></thead><tbody>
<tr><td>C apital adequacy</td><td>Buffer against losses?</td><td>equity / risk-weighted assets, leverage ratio</td></tr>
<tr><td>A sset quality</td><td>How good are the loans?</td><td>non-performing loans, provisions, concentrations</td></tr>
<tr><td>M anagement</td><td>Strategy, controls, experience?</td><td>hardly measurable; cost discipline, turnover of staff</td></tr>
<tr><td>E arnings</td><td>Lasting and from the core business?</td><td>return on assets, interest margin, cost / income</td></tr>
<tr><td>L iquidity</td><td>Can it pay tomorrow?</td><td>loans / deposits, share of wholesale funding</td></tr>
</tbody></table>
<viz vizCamel>
<p>The most difficult and often decisive letter for banks is <b>L</b>: a lack of liquidity kills within days, a lack of capital over years. Regulatory measures: <a href="#/frm2or/basel3">Basel III</a>.</p>`],
      ['ca-prac', 'In practice', 'A counterparty review in one day', T`
<ol class="steps">
<li><b>State the purpose</b><span class="who">trading</span><p>Limit of 50 million for repo with Nordvik Bank.</p></li>
<li><b>Gather material</b><span class="who">analyst</span><p>Annual report, three rating reports, CDS spread.</p></li>
<li><b>Enter figures</b><span class="who">assistant</span><p>Five years, ten competitors.</p></li>
<li><b>Work through CAMEL</b><span class="who">analyst</span><p>Strong capital, high share of wholesale funding.</p></li>
<li><b>Look for contradictions</b><span class="who">analyst</span><p>Ratings stable, CDS up 80 bp in a month: why?</p></li>
<li><b>Ask</b><span class="who">analyst</span><p>Call to investor relations: shipping loans.</p></li>
<li><b>Recommend</b><span class="who">analyst</span><p>30 million, secured, at most one month.</p></li>
<li><b>Decide and monitor</b><span class="who">credit committee</span><p>Review in six months or if CDS rises above 200 bp.</p></li>
</ol>`],
    ],
    viz: { vizRole, vizCost, vizSkill, vizSrc, vizCamel },
    qa: [
      ['Which skills does a bank credit analyst need?', 'Quantitative skills: understanding accounts, calculating ratios, knowing statistics and models. Qualitative skills: judging management, strategy, competition and the regulatory environment. Research skills: finding, checking and condensing information from many sources. In addition product knowledge and clear writing are needed.', ['accounts, statistics', 'judgement', 'research']],
      ['Compare the work of rating agency analysts and counterparty analysts.', 'Rating agency analysts cover few institutions, visit them, speak with management and write detailed published reports; time is limited less, since the issuer pays. Counterparty analysts cover many institutions with little time, rely on public material including agencies’ ratings, and assign internal ratings and limits, considering the type of transaction.', ['few versus many names', 'visit versus public data', 'published versus internal']],
      ['Assess the quality of different sources of information.', 'Audited annual reports, prospectuses and regulatory filings are reliable and detailed but not very recent. Quarterly figures are more recent, usually unaudited. Press and websites are up to date but may be incomplete or biased. Interviews give insight but management wants to appear in a good light. Market prices react at once, but also to mood. One should combine and compare sources.', ['reliability', 'timeliness', 'bias', 'combine']],
      ['Explain CAMEL.', 'It is a scheme for evaluating banks: capital adequacy as a loss buffer, asset quality, particularly bad loans and concentrations, management, earnings and their sustainability, and liquidity, that is the ability to meet payments at any time. Each element is marked, usually from 1 (best) to 5, and combined to an overall mark. An S for sensitivity to market risk was added later.', ['five elements', 'marks 1 to 5', 'S added']],
      ['Why does credit analysis for a rating differ in depth from that for a short-term deposit?', 'Analysis has costs that must be justified by the loss avoided. For small or short-term exposures the benefit of additional information is small, so ratings and short reports suffice. For large, long-term or complex exposures it is worth visiting and doing one’s own research. A published rating is used by many, so high costs are spread.', ['cost and benefit', 'size and term', 'many users']],
    ],
    probs: [
      ['CAMEL ratios (3 points)', 'Bank: equity 9 billion, risk-weighted assets 75 billion, total assets 150 billion, loans 95 billion of which 4.75 billion non-performing, deposits 100 billion, net income 0.9 billion. Ratios?', [
        ['Capital', T`$$9/75 = 12\%;\quad 9/150 = 6\%$$`],
        ['Asset quality', T`$$4.75/95 = 5\%$$`],
        ['Earnings, liquidity', T`$$0.9/150 = 0.6\%;\quad 95/100 = 95\%$$`]]],
      ['Texas ratio (2 points)', 'The same bank has loan loss provisions of 2.0 billion. Non-performing loans relative to equity plus provisions? Meaning?', [
        ['Ratio', T`$$4.75/(9 + 2) = 43\%$$`],
        ['Meaning', 'Above 100% bad loans would exceed the whole buffer.']]],
      ['Effort (3 points)', 'Avoidable loss 0.6% of the exposure, cost per hour 120, every 8 hours the avoidable loss falls to 37%. Best number of hours for 5 million and for 0.1 million?', [
        ['5 million', T`$$8\ln\frac{30{,}000}{960} = 27.5\ \text{h}$$`],
        ['0.1 million', T`$$600 \lt 960:\ \text{no manual analysis}$$`]]],
      ['Contradiction (2 points)', 'A bank is rated A by all agencies, its CDS spread corresponds to BB. Name two possible explanations.', [
        ['1', 'Agencies react slowly; the market already sees deterioration.'],
        ['2', 'The spread contains a premium for liquidity and mood; the whole sector may be affected. Compare with peers.']]],
      ['Overall mark (2 points)', 'Marks C 2, A 3, M 2, E 3, L 5, weights 25/25/20/15/15%. Weighted mark? Does it describe the situation?', [
        ['Mark', T`$$0.5 + 0.75 + 0.4 + 0.45 + 0.75 = 2.85$$`],
        ['Judgement', 'No: critical liquidity can lead to failure at once; the overall mark should be 4 or worse.']]],
    ],
    vignette: '<p><b>Case.</b> Analyst Okafor is to recommend a limit for Bank Meridian. Capital ratio 14%, non-performing loans 1.2% (stable for years), loans have grown by 30% a year, return on assets 1.6%, loans/deposits 140%; the gap is financed with three-month paper. The auditor was replaced in autumn. All agencies give A+. A colleague says: “With these figures CAMEL is excellent.”</p>',
    mcq: [
      ['Case: the weakest letter is:', ['L, because of short-term market funding of long-term loans', 'C, because of the capital ratio', 'E, because of low earnings', 'none'], 0, 'If the paper is not renewed, a large part of the funding is missing within three months.'],
      ['Case: the low share of bad loans is not very reassuring because:', ['with rapid growth most loans are too young to have defaulted', 'it is above the average', 'it was not audited', 'agencies do not consider it'], 0, 'The denominator grows faster than problems become visible.'],
      ['Case: the change of auditor should cause Okafor to:', ['research the reasons', 'ignore it', 'approve a higher limit', 'reject automatically'], 0, 'It may be harmless rotation or a warning sign of disagreement.'],
      ['Case: the agencies’ rating A+ is for Okafor:', ['one input among others', 'sufficient', 'worthless', 'legally binding'], 0, 'The bank must form its own judgement, particularly as agencies react slowly.'],
      ['Most credit analysts work in:', ['risk management at financial institutions', 'rating agencies', 'supervisory authorities', 'universities'], 0, 'Only a smaller group selects investments or works for agencies.'],
      ['Which group mainly deals with scoring models rather than individual cases?', ['Consumer credit analysts', 'Sovereign analysts', 'Bank analysts', 'Corporate analysts'], 0, 'Individual analysis would not be worthwhile for small amounts.'],
      ['Which source is usually the most reliable but not very recent?', ['Audited annual report', 'Newspaper article', 'Quarterly presentation', 'CDS spread'], 0, 'It is checked by an auditor and published only some months after the end of the year.'],
      ['The M in CAMEL is special because:', ['it can hardly be measured with ratios', 'it is the least important', 'it means market risk', 'only regulators assess it'], 0, 'Judging management requires experience, conversations and observing behaviour over time.'],
      ['A fixed-income analyst differs from a counterparty analyst in that:', ['they judge whether the price compensates for the risk', 'they ignore default', 'they only work for regulators', 'they set limits'], 0, 'A risky bond may be attractive if the spread is high enough.'],
      ['The S added to CAMEL stands for:', ['sensitivity to market risk', 'solvency', 'supervision', 'size'], 0, 'Above all the effect of interest rate changes.'],
      ['The business model “issuer pays” of rating agencies leads to:', ['a potential conflict of interest', 'lower fees for investors and no problems', 'unsolicited ratings', 'daily updates'], 0, 'The agency could be tempted to please its customer. Reputation is the counterweight.'],
      ['Interviews with management are useful, but the analyst must consider that:', ['management has an interest in a favourable picture', 'they are forbidden', 'they replace accounts', 'they contain only old information'], 0, 'Statements should be checked against data and those of others.'],
    ],
    sum: {
      formulas: [['capital ratio', 'equity / risk-weighted assets', 'C'], ['bad loans', 'non-performing loans / loans', 'A'], ['return on assets', 'net income / total assets', 'E'], ['loan-to-deposit ratio', 'loans / deposits', 'L']],
      mistakes: [['Agency rating instead of own analysis.', 'One input.'], ['Average of marks hides a critical one.', 'Weakest link.'], ['Low bad loans during growth = good.', 'Loans are young.'], ['More analysis is always better.', 'Cost against benefit.']],
      terms: [['CDS spread', 'price of default insurance'], ['prospectus', 'document for issuing securities'], ['wholesale funding', 'money from banks and markets'], ['provisions', 'reserves for bad loans'], ['qualified opinion', 'auditor’s reservation']],
      goals: [['Roles of analysts', '<a href="#ca-role">Part 1</a>, T2, T5, P3'], ['Skills', '<a href="#ca-skill">Part 2</a>, T1'], ['Sources of information', '<a href="#ca-info">Part 3</a>, T3, P4'], ['CAMEL', '<a href="#ca-camel">Part 4</a>, T4, P1, P2, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/decision">The Credit Decision</a>. Next: <a href="#/frm2cr/capital">Capital Structure in Banks</a>.',
    },
    defs: { h: ['Best number of hours', 'In the illustrative model.'], C: ['Capital adequacy', ''], A: ['Asset quality', ''], M: ['Management', ''], E: ['Earnings', ''], L: ['Liquidity', ''] },
    symbols: [['h^*', 'h'], ['M', 'M']],
    terms: [['risk-weighted assets', 'Assets multiplied by weights for their risk.'], ['repo', 'Secured short-term loan against securities.'], ['credit committee', 'Body that decides on loans and limits.']],
  });
})();
