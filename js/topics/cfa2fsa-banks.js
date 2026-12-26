/* CFA Level II · Financial Statement Analysis · Analysis of Financial Institutions
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizCap(root) {
    const f = frame(root, 'How much capital does a loan need?', 'Balance sheet of a bank, in billions. Government bonds have a risk weight of 0%, mortgages 35%, corporate loans 100%.');
    const g = slider(f.ctr, { label: 'Government bonds', min: 0, max: 200, step: 10, value: 80, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Mortgages', min: 0, max: 400, step: 10, value: 200, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Corporate loans', min: 10, max: 400, step: 10, value: 150, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Common equity (CET1)', min: 2, max: 50, step: 1, value: 20, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loss on loans', min: 0, max: 0.1, step: 0.005, value: 0, format: p1 }, upd);
    function upd() {
      const loss = l.value * (m.value + c.value), rwa = (0.35 * m.value + c.value) * (1 - l.value), A = g.value + (m.value + c.value) * (1 - l.value), k = e.value - loss, r1 = k / rwa, r2 = (k + 3) / rwa, r3 = (k + 7) / rwa, z = v => Math.max(0, Math.min(100, v / 0.25 * 100)), ok = r1 >= 0.045 && r2 >= 0.06 && r3 >= 0.08;
      f.plot.innerHTML = bars([{ label: 'CET1 (minimum 4.5%)', w: z(r1), color: r1 >= 0.045 ? C3 : C2, text: p1(r1) }, { label: 'Tier 1 (minimum 6%)', w: z(r2), color: r2 >= 0.06 ? C3 : C2, text: p1(r2) }, { label: 'Total (minimum 8%)', w: z(r3), color: r3 >= 0.08 ? C3 : C2, text: p1(r3) }]);
      f.out.innerHTML = `<span>Risk-weighted assets: <b>${n1(rwa)}</b></span><span>Total assets: <b>${n0(A)}</b></span><span>Leverage: <b>${k + 3 > 0 ? n1(A / (k + 3)) + '×' : 'no capital left'}</b></span><span>${k <= 0 ? '<b>The bank has failed</b>' : ok ? 'Above the minimum' : '<b>Below the minimum: supervisory measures</b>'}</span>`;
      explain(f.calc, [
        ['Risk-weighted assets: every asset multiplied by its weight.', T`(0\%\cdot ${g.value} + 35\%\cdot ${m.value} + 100\%\cdot ${c.value})\cdot(1 - ${P(l.value, 1)}) = ${F(rwa, 1)}`],
        ['Common equity after the loss:', T`${e.value} - ${P(l.value, 1)}\cdot ${m.value + c.value} = ${F(k, 1)}`],
        ['CET1 ratio:', T`\frac{${F(k, 1)}}{${F(rwa, 1)}} = ${P(r1, 1)}`],
        ['Other Tier 1 capital is 3, Tier 2 capital 4 billion:', T`\frac{${F(k, 1)} + 3}{${F(rwa, 1)}} = ${P(r2, 1)},\qquad \frac{${F(k, 1)} + 7}{${F(rwa, 1)}} = ${P(r3, 1)}`],
        ['A loss of a few percent on loans may eat up the whole capital: this is why a bank is more fragile than a factory.', null],
      ]);
    }
    upd();
  }

  function vizProv(root) {
    const f = frame(root, 'Profit made from a drawer', 'Loans 1,000 million, profit before provisions 30. How much does the bank put aside? Management decides that, and the profit changes with it.');
    const n = slider(f.ctr, { label: 'Nonperforming loans', min: 5, max: 100, step: 5, value: 40, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Written off in the year (net)', min: 1, max: 60, step: 1, value: 15, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Provision in the year', min: 0, max: 60, step: 1, value: 10, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Opening allowance', min: 0, max: 80, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const c = a.value + p.value - w.value, r = [c / n.value, c / w.value, p.value / w.value];
      f.plot.innerHTML = table(['Ratio', 'Value', 'What does it tell?'], [['Allowance / nonperforming loans', n2(r[0]), r[0] < 0.7 ? 'thin cushion' : 'comfortable'], ['Allowance / net write-offs', n2(r[1]), `enough for ${n1(Math.max(0, r[1]))} such years`], ['Provision / net write-offs', n2(r[2]), r[2] < 1 ? 'the cushion is melting' : 'the cushion is growing']]);
      f.out.innerHTML = `<span>Reported profit: <b>${n0(30 - p.value)}</b></span><span>With a provision equal to write-offs: <b>${n0(30 - w.value)}</b></span><span>Closing allowance: <b>${n0(c)}</b>${c < 0 ? ' (impossible: more must be put aside)' : ''}</span>`;
      explain(f.calc, [
        ['The drawer: opening allowance + provision (expense) − write-offs.', T`${a.value} + ${p.value} - ${w.value} = ${c}`],
        ['Coverage of nonperforming loans:', T`\frac{${c}}{${n.value}} = ${F(r[0], 2)}`],
        ['Provision compared with real losses:', T`\frac{${p.value}}{${w.value}} = ${F(r[2], 2)}`],
        ['The numerator is always an estimate of management, the denominator is a fact. If the ratio falls while loans are deteriorating, the profit is borrowed from the future.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'Two questions about liquidity', 'Does the money last for a month of panic? And are long-term loans financed by lasting money?');
    const h = slider(f.ctr, { label: 'Highly liquid assets', min: 10, max: 200, step: 5, value: 70, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'One-month net outflow under stress', min: 10, max: 200, step: 5, value: 60, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Retail deposits', min: 0, max: 400, step: 10, value: 220, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Corporate deposits (within a year)', min: 0, max: 400, step: 10, value: 150, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Long-term corporate loans', min: 0, max: 400, step: 10, value: 250, format: n0 }, upd);
    function upd() {
      const lcr = h.value / o.value, asf = 40 + 0.95 * r.value + 0.5 * s.value, rsf = 0.05 * h.value + 0.85 * l.value + 0.65 * 60, ns = asf / rsf, z = v => Math.min(100, v / 2.5 * 100);
      f.plot.innerHTML = bars([{ label: 'LCR: one month', w: z(lcr), color: lcr >= 1 ? C3 : C2, text: p0(lcr) }, { label: 'NSFR: one year', w: z(ns), color: ns >= 1 ? C3 : C2, text: p0(ns) }, { label: 'Minimum', w: 40, color: MUTED, text: '100%' }]);
      f.out.innerHTML = `<span>${lcr >= 1 ? 'Survives the month' : '<b>Runs out of money within a month</b>'}</span><span>${ns >= 1 ? 'Funding is stable' : '<b>Too much long lending from short money</b>'}</span>`;
      explain(f.calc, [
        ['Liquidity coverage ratio:', T`LCR = \frac{${h.value}}{${o.value}} = ${P(lcr, 0)}`],
        ['Available stable funding: own capital (40) fully, stable retail deposits 95%, corporate deposits 50%.', T`40 + 95\%\cdot ${r.value} + 50\%\cdot ${s.value} = ${F(asf, 1)}`],
        ['Required stable funding: liquid assets 5%, long corporate loans 85%, mortgages (60) 65%.', T`5\%\cdot ${h.value} + 85\%\cdot ${l.value} + 65\%\cdot 60 = ${F(rsf, 1)}`],
        ['Net stable funding ratio:', T`NSFR = \frac{${F(asf, 1)}}{${F(rsf, 1)}} = ${P(ns, 0)}`],
        ['The factors reflect how quickly people run: small savers slowly (deposit insurance), a treasurer of a company in an hour.', null],
      ]);
    }
    upd();
  }

  function vizGap(root) {
    const f = frame(root, 'Interest rates rise: good or bad?', 'Interest-earning assets 1,000, interest-bearing liabilities 900. What matters is what is repriced within a year.');
    const a = slider(f.ctr, { label: 'Assets repriced within a year', min: 0, max: 1, step: 0.05, value: 0.35, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Liabilities repriced within a year', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Change in interest rates', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const g = 1000 * a.value - 900 * b.value, ni = 1000 * 0.05 - 900 * 0.025, X = linspace(-0.03, 0.03, 30), dn = g * d.value;
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [-0.03, 0.03], label: 'Change in interest rates', format: p0 }, y: { domain: [-15, 75], label: 'Net interest income', format: n0 }, series: [{ type: 'hline', value: ni, color: MUTED }, { type: 'line', data: X.map(x => [x, ni + g * x]), color: C1, width: 3 }, { type: 'points', data: [[d.value, ni + dn]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Net interest income: <b>${n1(ni + dn)}</b> (originally ${n1(ni)})</span><span>Repricing gap: <b>${n0(g)}</b></span><span>${g > 0 ? 'Gains from rising rates' : g < 0 ? 'Loses from rising rates' : 'Neutral'}</span>`;
      explain(f.calc, [
        ['Original net interest income (assets earn 5%, liabilities cost 2.5%):', T`1000\cdot 5\% - 900\cdot 2.5\% = ${F(ni, 1)}`],
        ['Repricing gap:', T`${P(a.value, 0)}\cdot 1000 - ${P(b.value, 0)}\cdot 900 = ${F(g, 0)}`],
        ['Effect in the first year:', T`${FP(g, 0)}\cdot ${PP(d.value, 2)} = ${F(dn, 1)}`],
        ['A usual bank borrows short and lends long: it lives on the difference, and is hurt when short rates rise quickly.', null],
      ]);
    }
    upd();
  }

  const O = ['Capital', 'Assets', 'Management', 'Earnings', 'Liquidity', 'Sensitivity'];
  const vizCam = root => caseLab(root, 'Which letter does the news belong to?', 'CAMELS: six windows on a bank.', [
    ['A third of last year’s profit came from trading, and half of the securities are in Level 3.', 3, '', 'Volatile source, subjective valuation: quality of earnings.'],
    ['70% of deposits come from forty companies.', 4, '', 'Concentrated funding: they may leave at once.'],
    ['The share of loans overdue for more than 90 days rose from 2% to 5%.', 1, '', 'Quality of assets.'],
    ['The board overruled the chief risk officer three times this year.', 2, '', 'Risk control.'],
    ['The CET1 ratio fell from 13% to 9% after the acquisition.', 0, '', ''],
    ['By its own disclosure a rise of 1 percentage point in rates reduces income by 12%.', 5, '', 'Sensitivity to market risk.'],
  ], O);

  function vizIns(root) {
    const f = frame(root, 'How does an insurer earn if it pays out more than it collects?', 'Property and casualty insurer, net premiums earned 1,000 million.');
    const l = slider(f.ctr, { label: 'Claims and claim handling', min: 400, max: 1000, step: 10, value: 680, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Underwriting expenses', min: 100, max: 500, step: 10, value: 350, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Net premiums written', min: 700, max: 1400, step: 20, value: 1100, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Dividends to policyholders', min: 0, max: 60, step: 5, value: 10, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Yield on invested premiums (1,500)', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const a = l.value / 1000, b = e.value / w.value, c = a + b, k = c + d.value / 1000, u = 1000 - l.value - e.value - d.value, inv = 1500 * i.value;
      f.plot.innerHTML = bars([{ label: 'Loss ratio', w: a / 1.6 * 100, color: C2, text: p1(a) }, { label: 'Expense ratio', off: a / 1.6 * 100, w: b / 1.6 * 100, color: C4, text: p1(b) }, { label: 'Combined ratio', w: Math.min(100, c / 1.6 * 100), color: C1, text: p1(c) }, { label: 'after policyholder dividends', w: Math.min(100, k / 1.6 * 100), color: C3, text: p1(k) }]);
      f.out.innerHTML = `<span>Result of insurance: <b>${n0(u)}</b></span><span>Investment income: <b>${n0(inv)}</b></span><span>Pre-tax profit: <b>${n0(u + inv)}</b></span>`;
      explain(f.calc, [
        ['Loss ratio: claims compared with premiums earned.', T`\frac{${l.value}}{1000} = ${P(a, 1)}`],
        ['Expense ratio: under statutory accounting compared with premiums written, since selling costs arise at signing. (US GAAP: premiums earned in both.)', T`\frac{${e.value}}{${w.value}} = ${P(b, 1)}`],
        ['Combined ratio, then with policyholder dividends:', T`${P(a, 1)} + ${P(b, 1)} = ${P(c, 1)},\qquad +\frac{${d.value}}{1000} = ${P(k, 1)}`],
        ['Result of insurance, all compared with premiums earned. (If premiums written are growing, the statutory expense ratio looks better than this.)', T`1000 - ${l.value} - ${e.value} - ${d.value} = ${u}`],
        ['Above 100% insurance itself loses money. But premiums arrive earlier than claims, and in the meantime they earn interest: this is the float.', T`1500\cdot ${P(i.value, 1)} = ${F(inv, 0)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2fsa/banks', level: 'II',
    kicker: 'CFA Level II · Financial Statement Analysis',
    title: 'Analysis of Financial Institutions',
    lead: 'At a factory debt is a problem, at a bank it is the raw material. It works with 5 to 10 units of own money for every 100, so if its loans turn out to be a few percent worse than it says, it no longer exists. Usual ratios do not work here. This chapter gives a new set: six letters for banks, and one ratio for insurers.',
    tex: T`\text{CET1 ratio} = \frac{\htmlClass{c-beta}{\text{common equity}}}{\htmlClass{c-prem}{\text{risk-weighted assets}}} \ge 4.5\%`,
    legend: [['c-beta', 'what can absorb losses'], ['c-prem', 'riskier asset, larger weight']],
    story: [
      ['ba-cap', '<path d="M60 8 L98 20 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V20 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M46 34 L56 44 L76 24" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Capital and assets', 'C and A: the cushion'],
      ['ba-earn', '<path d="M24 54 V34 M46 54 V22 M68 54 V40 M90 54 V14" stroke="currentColor" stroke-width="10"/><circle cx="90" cy="10" r="6" fill="var(--hero-accent)"/>', 'Management, earnings', 'M and E: who and from what?'],
      ['ba-liq', '<path d="M60 8 C74 26 84 34 84 44 A24 16 0 0 1 36 44 C36 34 46 26 60 8 Z" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Liquidity, rates', 'L and S: bank run'],
      ['ba-ins', '<path d="M60 10 C36 10 20 26 18 36 H102 C100 26 84 10 60 10 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 36 V52 C60 60 72 60 72 52" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Insurers', 'Combined ratio, float'],
    ],
    secs: [
      ['ba-theory', 'Theory', 'Theory: why is a bank different?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Systemic risk</b><p>The failure of one institution drags down others.</p></div>
<div><b>Risk-weighted assets (RWA)</b><p>Assets multiplied by a weight according to their risk.</p></div>
<div><b>Common Equity Tier 1 (CET1)</b><p>Best capital: shares, retained earnings, OCI, minus intangibles and deferred tax assets.</p></div>
<div><b>Nonperforming loan</b><p>The debtor is not paying (usually over 90 days).</p></div>
<div><b>Provision and allowance</b><p>Provision: expense of the year. Allowance: the reserve collected from it.</p></div>
<div><b>Net interest income</b><p>Interest received minus interest paid.</p></div>
<div><b>Float</b><p>Premiums already collected but not yet paid out as claims.</p></div>
<div><b>Underwriting</b><p>Assessing and taking on risks.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>On a Wednesday in June 1974 the German supervisor closed <b>Bankhaus Herstatt</b> in the afternoon. It had already received German marks from its partners, but New York was only just waking up, and nobody received the dollars in return. The damage led to the foundation of the <b>Basel Committee</b> by the central banks the same year. Its first capital rule appeared in 1988, and the third one came after 2008, when it turned out that capital is not enough if the bank runs out of cash. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: financial assets, thin capital, trust</h3>
<p>Three things distinguish a bank. Its assets are claims, whose value is an estimate. Its capital is thin, therefore a small error in this estimate is a matter of life and death. And its creditors may take away their money any day, therefore even a healthy bank dies if people stop believing in it.</p>
<deal bank>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risk weights are right.</b> Government bonds had 0%, and then came Greece. Weights are agreements, not measurements.</p>
<p><b>2. The allowance reflects expected losses.</b> It is the opinion of management; slowness is a warning sign.</p>
<p><b>3. Depositors behave as in the model.</b> In the age of telephones a run lasts for hours, not days.</p>
<p><b>4. Past claims show future ones.</b> For an insurer a new type of damage (asbestos, cyber) may upset everything.</p>
</div>
<p><b>Global bodies:</b> Basel Committee (bank capital and liquidity), Financial Stability Board, International Association of Deposit Insurers, International Association of Insurance Supervisors, IOSCO (securities markets). None of them makes laws; their recommendations are put into law by countries.</p>`],
      ['ba-cap', 'Capital and assets', 'C and A: capital adequacy and asset quality', T`
<viz cam>
<viz cap>
<table class="t"><tr><th>Layer</th><th>What is in it?</th><th>Minimum, % of RWA</th></tr>
<tr><td><b>CET1</b></td><td>common shares, premium, retained earnings, OCI − intangibles, deferred tax</td><td>4.5%</td></tr>
<tr><td><b>Other Tier 1</b></td><td>no maturity, payment is not compulsory: some preferred shares</td><td>6% together with CET1</td></tr>
<tr><td><b>Tier 2</b></td><td>subordinated debt with an original maturity over 5 years</td><td>8% in total</td></tr></table>
<viz prov>
<p><b>What else is in the balance sheet?</b> Reverse repurchase agreements: loans against securities, a low risk. Assets held for sale: part of discontinued operations. Securities: at amortised cost or fair value, by the category chosen. And beyond the balance sheet: unused credit lines, guarantees.</p>`],
      ['ba-earn', 'Management, earnings', 'M and E: management and earnings', T`
<div class="compare">
<div><h4>Good management</h4><p>Independent board, strong risk control, measured and monitored limits, pay not only linked to the share price, provisions following losses quickly.</p></div>
<div><h4>Good earnings</h4><p>Higher than the cost of capital, sustainable, from repeating sources, based on unbiased estimates.</p></div>
</div>
<table class="t"><tr><th>Source of income</th><th>Stability</th></tr>
<tr><td>net interest income</td><td>good; depends on the yield curve</td></tr>
<tr><td>fees and commissions</td><td>good</td></tr>
<tr><td>trading</td><td>weak: it varies the most</td></tr>
<tr><td>release of provisions</td><td>cannot be repeated</td></tr></table>
<table class="t"><tr><th>Fair value</th><th>From what?</th><th>How reliable?</th></tr>
<tr><td><b>Level 1</b></td><td>quoted price of the same asset</td><td>best</td></tr>
<tr><td><b>Level 2</b></td><td>observable, but indirect: price of a similar asset, interest rate, implied volatility</td><td>good</td></tr>
<tr><td><b>Level 3</b></td><td>own model with non-observable inputs</td><td>subjective</td></tr></table>`],
      ['ba-liq', 'Liquidity, rates', 'L and S: liquidity and sensitivity to market risk', T`
<viz liq>
<viz gap>
<p><b>Further signs of danger:</b> concentration of funding (few large depositors), maturity mismatch, dependence on daily interbank loans. Market risk is also measured by <b>value at risk</b>, see <a href="#/cfa2pm/var">Measuring and Managing Market Risk</a>.</p>
<h3>What CAMELS does not include</h3>
<table class="t"><tr><th>Factor</th><th>What to look for?</th></tr>
<tr><td><b>State support</b></td><td>the larger and more interconnected, the more likely; the healthier the system as a whole, the less likely</td></tr>
<tr><td><b>State ownership</b></td><td>confidence, but political lending</td></tr>
<tr><td><b>Mission</b></td><td>a local bank depends on its area: one oil price may ruin it</td></tr>
<tr><td><b>Culture</b></td><td>losses from a single strategy, corrected reports, pay based on the share price, slow provisions</td></tr>
<tr><td><b>General</b></td><td>competition, off-balance-sheet items, segments, currencies, risk factors in the report</td></tr></table>`],
      ['ba-ins', 'Insurers', 'Analysis of insurance companies', T`
<div class="compare">
<div><h4>Property and casualty (P&amp;C)</h4><p>Short contracts (often one year), lumpy claims that sometimes emerge slowly. Conservative, liquid investments.</p></div>
<div><h4>Life and health (L&amp;H)</h4><p>Contracts for decades, predictable claims. Larger float, stronger interest rate risk, riskier investments are possible.</p></div>
</div>
<viz ins>
<div class="fgrid">
<div class="fcard"><span class="flabel">Loss ratio</span>$$\footnotesize\frac{\text{claims + handling}}{\text{net premiums earned}}$$</div>
<div class="fcard"><span class="flabel">Expense ratio</span>$$\footnotesize\frac{\text{underwriting expense}}{\text{net premiums written}}$$</div>
<div class="fcard"><span class="flabel">Investment return</span>$$\footnotesize\frac{\text{investment income}}{\text{invested assets}}$$</div>
</div>
<p><b>Price cycle:</b> if the combined ratio of the industry is high, prices are low: soft market. Losses drive out the weaker ones, competition eases, prices rise: hard market, low ratio. High profits attract new capital, and it starts again.</p>
<p><b>Loss reserve:</b> if a company regularly has to raise it afterwards, it priced too optimistically and reported too much profit. If it reduces it, it was cautious.</p>
<table class="t"><tr><th>Life and health</th><th>What is it worth looking at?</th></tr>
<tr><td>Revenue</td><td>ratio of premiums, fees, investments; premiums are the most stable</td></tr>
<tr><td>Earnings</td><td>actuarial assumptions, capitalised acquisition costs, interest on the obligation</td></tr>
<tr><td>Ratios</td><td>benefits paid / (premiums written + deposits); commissions and expenses / (premiums written + deposits)</td></tr>
<tr><td>Liquidity</td><td>what if many people cancel at the same time? Adjusted investments against obligations</td></tr>
<tr><td>Capital</td><td>no global standard: Solvency II in the EU, NAIC risk-based capital in the USA</td></tr></table>`],
      ['ba-prac', 'In practice', 'How is it done in practice? The weekend of a bank', T`
<ol class="steps">
<li><b>February</b><span class="who">bank analyst</span><p>Regional bank, CET1 12%. Everybody is satisfied.</p></li>
<li><b>Note</b><p>Government bonds bought for 90 billion are worth 75. They are held to maturity, so the difference of 15 is not in the capital, only in a footnote. Capital: 16.</p></li>
<li><b>Deposits</b><p>93% are above the insured limit. A few hundred technology companies, which know each other.</p></li>
<li><b>Calculation</b><p>If a quarter of the money leaves, the bonds have to be sold. Then the loss becomes real, and the capital disappears.</p></li>
<li><b>Recommendation</b><p>“Sell.” Colleagues say: risk weight 0%, LCR above the limit.</p></li>
<li><b>March</b><p>The bank announces a capital increase. In one day 42 billion of withdrawals are requested.</p></li>
<li><b>Lesson</b><p>Each letter was acceptable alone. L and S together were fatal.</p></li>
</ol>
<p class="small">The story follows the events around a failed Californian bank in 2023, with rounded and simplified figures.</p>`],
    ],
    deals: {
      bank: { w: 740, h: 200, aria: 'How a bank works', nodes: { D: { x: 105, y: 50, label: 'Depositors', sub: 'may withdraw any day', kind: 'mkt', w: 165 }, B: { x: 370, y: 95, label: 'Bank', sub: 'thin own capital', kind: 'me', w: 150 }, C: { x: 635, y: 50, label: 'Borrowers', sub: 'pay back in 20 years', kind: 'bank', w: 165 }, S: { x: 105, y: 145, label: 'Shareholders', sub: 'bear losses first', kind: 'mkt', w: 165 } }, edges: [{ from: 'D', to: 'B', label: 'short', color: 'c1' }, { from: 'B', to: 'C', label: 'long', color: 'c3' }, { from: 'S', to: 'B', label: 'capital', color: 'c4' }], caption: 'It borrows short and lends long. That is its use to society, and also its weakness.' },
    },
    viz: { cam: vizCam, cap: vizCap, prov: vizProv, liq: vizLiq, gap: vizGap, ins: vizIns },
    qa: [
      ['What distinguishes financial institutions from other companies?', 'Their systemic importance: the failure of one may spread to others through interbank connections and loss of confidence, therefore they are strictly regulated and often have insured deposits. Their assets are mostly financial assets, which are exposed to credit, liquidity, market and interest rate risk, and are often measured at fair value. Their leverage is high, so small valuation errors matter a lot.', ['systemic importance', 'regulation', 'financial assets']],
      ['What does CAMELS mean?', 'Capital adequacy: capital against risk-weighted assets. Asset quality: credit risk, provisions, valuation of securities. Management: governance and risk control. Earnings: sustainable, above the cost of capital, based on unbiased estimates. Liquidity: LCR and NSFR, concentration of funding. Sensitivity to market risk: mainly the effect of interest rates on income and capital. Each gets a mark from 1 (best) to 5, and they are combined by judgement.', ['six elements', 'marks 1–5', 'judgement in weighting']],
      ['How can the adequacy of loan loss provisions be judged?', 'By comparing figures based on estimates with facts: allowance to nonperforming loans, allowance to net write-offs, provision to net write-offs. If these fall while the quality of loans is deteriorating, provisioning is probably too low, and the profit is overstated. The speed with which provisions follow actual losses is also informative.', ['estimate against fact', 'falling ratios', 'speed']],
      ['What is the difference between LCR and NSFR?', 'The liquidity coverage ratio compares highly liquid assets with the net outflow of a stressed one-month period: short-term survival. The net stable funding ratio compares the available stable funding with the required one, calculated with weights according to maturity and type: long-term structure. Both have a recommended minimum of 100%.', ['one month', 'structure of funding', '100%']],
      ['How can the profitability of a property and casualty insurer be measured?', 'With the combined ratio, which is the sum of the loss ratio and the expense ratio. The first measures the quality of risk taking, the second the efficiency of operation. Above 100% insurance itself loses money, which may be offset by the investment income on the float. The more comprehensive version also includes policyholder dividends. The change of loss reserves shows how conservative the estimates are.', ['loss ratio, expense ratio', '100%', 'float, reserves']],
    ],
    probs: [
      ['Capital ratios', 'Assets: cash 50 (0%), mortgages 300 (35%), corporate loans 200 (100%), consumer loans 100 (75%). CET1 18, other Tier 1 4, Tier 2 5. Ratios?', [
        ['RWA', T`$$0 + 105 + 200 + 75 = 380$$`],
        ['CET1', T`$$18/380 = 4.7\%$$`],
        ['Tier 1', T`$$22/380 = 5.8\%$$ Below the minimum of 6%.`],
        ['Total', T`$$27/380 = 7.1\%$$ Below 8%. At least 3.4 more capital is needed.`]]],
      ['Provisions', 'In two years: nonperforming loans 80 and 130; allowance 88 and 91; net write-offs 40 and 60; provision 42 and 63. What do the ratios say, and are the figures consistent?', [
        ['Allowance / nonperforming', T`$$1.10\ \to\ 0.70$$ Falling cover.`],
        ['Allowance / write-offs', T`$$2.20\ \to\ 1.52$$`],
        ['Provision / write-offs', T`$$1.05\ \to\ 1.05$$ Unchanged, but for growing problems it should have risen.`],
        ['Check of the allowance', T`$$88 + 63 - 60 = 91$$ The figures agree.`]]],
      ['LCR and NSFR', 'Liquid assets 90, one-month net outflow 100. Capital 60 (100%), retail deposits 300 (95%), corporate deposits 200 (50%). Required stable funding 420. Ratios? How much retail deposit should replace corporate deposit, to reach 110% NSFR?', [
        ['LCR', T`$$90/100 = 90\%$$ Below 100%.`],
        ['NSFR', T`$$\frac{60 + 285 + 100}{420} = 106\%$$`],
        ['Change', T`$$1.10\cdot 420 = 462,\qquad \frac{462 - 445}{0.45} = 38$$`]]],
      ['Interest rate risk', 'Within a year assets of 400 and liabilities of 550 are repriced. Rates rise by 1.5 percentage points. Effect on income? And if only 60% of the rise is passed on to depositors?', [
        ['Full', T`$$(400 - 550)\cdot 1.5\% = -2.25$$`],
        ['Partly', T`$$400\cdot 1.5\% - 550\cdot 0.9\% = +1.05$$ Laziness of depositors turns the sign round.`]]],
      ['Insurer', 'Claims 520, handling 60, underwriting expenses 260, premiums earned 800, written 850, dividends 12, investment income 70, invested assets 1,400. Ratios and profit?', [
        ['Loss ratio', T`$$580/800 = 72.5\%$$`],
        ['Expense ratio', T`$$260/850 = 30.6\%$$`],
        ['Combined, with dividends', T`$$103.1\%,\qquad 104.6\%$$`],
        ['Investment return, profit', T`$$5\%,\qquad 800 - 580 - 260 - 12 + 70 = 18$$`]]],
    ],
    vignette: '<p><b>Case.</b> Noor Hassan rates Corvin Bank. Data in billions:</p><table class="t"><tr><th></th><th>Last year</th><th>This year</th></tr><tr><td>Risk-weighted assets</td><td>400</td><td>460</td></tr><tr><td>CET1 capital</td><td>40</td><td>39.1</td></tr><tr><td>Other Tier 1</td><td>6</td><td>6</td></tr><tr><td>Tier 2</td><td>8</td><td>8</td></tr><tr><td>Nonperforming loans</td><td>10</td><td>16</td></tr><tr><td>Allowance for loan losses</td><td>9</td><td>10</td></tr><tr><td>Net write-offs</td><td>4</td><td>6</td></tr><tr><td>Highly liquid assets</td><td>66</td><td>57</td></tr><tr><td>Net outflow in 30 days (stress)</td><td>55</td><td>60</td></tr></table><p>The share of trading in the income rose from 10% to 30%.</p>',
    mcq: [
      ['CET1 ratio this year:', ['8.5%', '9.8%', '11.5%'], 0, '39.1/460.'],
      ['Total capital ratio this year compared with the minimum:', ['above', 'below', 'equal'], 0, '53.1/460 = 11.5% against 8%.'],
      ['Provision recognised this year:', ['1 billion', '6 billion', '7 billion'], 2, '9 + x − 6 = 10.'],
      ['Coverage of nonperforming loans:', ['improved', 'worsened from 0.90 to 0.63', 'did not change'], 1, '9/10 = 0.90 last year against 10/16 = 0.63 this year: problem loans grew faster than provisions.'],
      ['LCR this year:', ['95%, below the minimum', '105%, above the minimum', '120%'], 0, '57/60.'],
      ['The quality of earnings because of trading:', ['improved', 'worsened', 'does not depend on it'], 1, 'Most volatile source.'],
      ['Which is part of CET1?', ['subordinated debt', 'retained earnings', 'goodwill'], 1, 'Retained earnings bear losses at once and permanently. Subordinated debt belongs to Tier 2, and goodwill is deducted.'],
      ['A security whose price was calculated with implied volatility of quoted options is:', ['Level 1', 'Level 2', 'Level 3'], 1, 'Observable input.'],
      ['If liabilities are repriced earlier than assets, rising rates will:', ['raise net interest income', 'reduce net interest income', 'not affect it'], 1, 'Interest expenses then rise earlier than interest income, which squeezes the margin.'],
      ['State support is most likely for:', ['a small bank in a healthy system', 'a large, interconnected bank in a weak system', 'an insurer'], 1, 'The state intervenes if a failure would drag others down. The size and links of the bank and the weakness of the system make this more likely.'],
      ['An insurer has a combined ratio of 104% and is still profitable. This is due to:', ['investment income on the float', 'reinsurance', 'expense ratio below 30%'], 0, 'Premiums are received long before claims are paid. Investing this money may more than balance an underwriting loss of 4%.'],
      ['Compared with property insurers, life insurers have:', ['shorter contracts', 'higher interest rate risk', 'less predictable claims'], 1, 'Their liabilities extend over decades, and their value reacts strongly to the discount rate. Claims, on the other hand, are easier to predict.'],
    ],
    sum: {
      formulas: [['CET1, Tier 1, total', T`$\dfrac{\text{capital}}{RWA}$ ≥ 4.5%, 6%, 8%`, 'Basel III, without buffers'], ['LCR', T`$\dfrac{\text{highly liquid assets}}{\text{30-day net outflow}} \ge 100\%$`, 'one month'], ['NSFR', T`$\dfrac{\text{available stable funding}}{\text{required stable funding}} \ge 100\%$`, 'structure'], ['closing allowance', 'opening + provision − net write-offs', ''], ['effect of rates', T`(assets − liabilities repriced) · $\Delta r$`, 'first year'], ['combined ratio', 'loss ratio + expense ratio', 'under 100% is good']],
      mistakes: [['Capital / total assets.', 'Risk-weighted assets.'], ['High allowance = bad bank.', 'It may be cautious.'], ['Combined ratio above 100% = loss.', 'Only insurance; float still earns.'], ['Low combined ratio of the industry = soft market.', 'Hard market.']],
      terms: [['RWA', 'risk-weighted assets'], ['CET1', 'common equity tier 1'], ['CAMELS', 'six elements of bank analysis'], ['LCR, NSFR', 'liquidity ratios'], ['float', 'premiums not yet paid out'], ['loss reserve', 'estimate of claims not yet paid']],
      goals: [['Difference, global regulation', '<a href="#ba-theory">Theory</a>, T1'], ['CAMELS', '<a href="#ba-cap">Parts 1</a>–<a href="#ba-liq">3</a>, T2–T4, P1–P4'], ['Other factors', '<a href="#ba-liq">Part 3</a>'], ['Insurers', '<a href="#ba-ins">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2fsa/multinational">Multinational Operations</a>, next: <a href="#/cfa2fsa/quality">Quality of Financial Reports</a>.',
    },
    defs: { R: ['Risk-weighted assets', ''], L: ['Liquidity coverage ratio', ''], N: ['Net stable funding ratio', ''], r: ['Interest rate', ''] },
    symbols: [['RWA', 'R'], ['LCR', 'L'], ['NSFR', 'N'], [T`\Delta r`, 'r']],
    terms: [['subordinated debt', 'Paid only after the other creditors.'], ['Reverse repurchase agreements', 'Lending cash against securities, which are sold back later.'], ['implied volatility', 'Volatility calculated from option prices.'], ['OCI', 'Other comprehensive income.'], ['deferred tax assets', 'Future tax savings, only worth something if there is profit.'], ['reinsurance', 'Insurance of insurers.'], ['premiums earned', 'Part of the premium for the time already elapsed.'], ['premiums written', 'Premiums of the contracts signed in the period.']],
  });
})();
