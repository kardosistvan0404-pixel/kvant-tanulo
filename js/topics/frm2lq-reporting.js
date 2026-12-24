/* FRM Part II · Liquidity and Treasury Risk · Liquidity Risk Reporting and Stress Testing
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizRep(root) {
    caseLab(root, 'Which report answers the question?', 'Seven standard reports.', [
      ['Can customers’ loans be financed by customers’ deposits?', 0, 'Deposit tracker', 'Loan-to-deposit ratio and its development.'],
      ['How much more is due in the next month than is coming in?', 1, 'Funding maturity gap report', 'By time buckets, also cumulated.'],
      ['How dependent are we on our five largest depositors?', 2, 'Funding concentration report', 'Limit, for example, 10% each.'],
      ['How much could customers draw tomorrow?', 3, 'Undrawn commitment report', 'By company and trend.'],
      ['Are we paying more than others for six-month money?', 4, 'Wholesale pricing and volume report', 'One’s own funding curve against peers.'],
    ], ['Deposit tracker', 'Maturity gap', 'Concentration', 'Undrawn commitments', 'Wholesale pricing']);
  }

  function vizLtd(root) {
    const f = frame(root, 'Deposit tracker', 'Loan-to-deposit ratio (LTD). Target 90%.');
    const l = slider(f.ctr, { label: 'Customer loans (million)', min: 100, max: 2000, step: 10, value: 940, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Customer deposits (million)', min: 100, max: 2000, step: 10, value: 1000, format: n0 }, upd);
    const t0 = slider(f.ctr, { label: 'Target', min: 0.6, max: 1.2, step: 0.01, value: 0.9, format: p0 }, upd);
    function upd() {
      const r = l.value / d.value, T1 = [0.8, 0.85, 0.9, 0.95, 1].map(x => [p0(x), s0(l.value / x - d.value), s0(x * d.value - l.value)]), k = [0.8, 0.85, 0.9, 0.95, 1].findIndex(x => Math.abs(x - t0.value) < 0.001);
      f.plot.innerHTML = table(['LTD target', 'Change in deposits needed', 'or change in loans'], T1, k >= 0 ? [k] : []);
      f.out.innerHTML = `<span>LTD today: <b>${p1(r)}</b></span><span>To reach ${p0(t0.value)}: deposits <b>${s0(l.value / t0.value - d.value)}</b> or loans <b>${s0(t0.value * d.value - l.value)}</b></span>`;
      explain(f.calc, [['', T`\frac{${l.value}}{${d.value}} = ${P(r, 1)};\qquad \frac{${l.value}}{${F(t0.value, 2)}} - ${d.value} = ${F(l.value / t0.value - d.value, 0)}`], ['The ratio says nothing about maturity and quality: 80% with internet deposits may be more dangerous than 105% with loyal savers.', null]]);
    }
    upd();
  }

  function vizGap(root) {
    const f = frame(root, 'Maturity gap report', 'Millions by time bucket. Limits for the cumulative gap: −30% of total funding within one week, −40% within a month.');
    const B = ['Next day', '1 week', '1 month', '3 months', '6 months', '1 year'], s = slider(f.ctr, { label: 'Short-term interbank borrowing', min: 0, max: 600, step: 10, value: 240, format: n0 }, upd), q = slider(f.ctr, { label: 'Shift of deposits from “next day” to “1 year” (behaviour)', min: 0, max: 1, step: 0.05, value: 0.8, format: p0 }, upd), a = slider(f.ctr, { label: 'Marketable securities treated as due the next day', min: 0, max: 400, step: 10, value: 150, format: n0 }, upd);
    function upd() {
      const I = [80 + a.value, 60, 110, 150, 140, 180], O = [500 * (1 - q.value) + 0.4 * s.value, 0.4 * s.value + 30, 0.2 * s.value + 60, 120, 90, 60 + 500 * q.value], tot = 500 + s.value + 360, G = I.map((x, i) => x - O[i]); let c = 0; const C = G.map(x => c += x), w = C[1] / tot, m = C[2] / tot;
      f.plot.innerHTML = table(['', ...B], [['Inflows', ...I.map(n0)], ['Outflows', ...O.map(n0)], ['Gap', ...G.map(s0)], ['Cumulative', ...C.map(s0)], ['% of funding', ...C.map(x => h0(x / tot))]], [3]);
      f.out.innerHTML = `<span>One week: <b>${h1(w)}</b> ${w < -0.3 ? '<b>(limit violated)</b>' : '(within the limit)'}</span><span>One month: <b>${h1(m)}</b> ${m < -0.4 ? '<b>(limit violated)</b>' : '(within the limit)'}</span>`;
      explain(f.calc, [['', T`\frac{${F(C[1], 0)}}{${F(tot, 0)}} = ${P(w, 1)}`], ['Move the second slider to 0: contractually all sight deposits are due tomorrow. The assumption about behaviour is the most important number of the report, and it should be stated on it.', null]]);
    }
    upd();
  }

  function vizCon(root) {
    const f = frame(root, 'Concentration', 'Ten largest depositors of a bank with total funding of 4,000 million.');
    const x = slider(f.ctr, { label: 'Largest depositor (million)', min: 20, max: 900, step: 10, value: 420, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Next one each smaller by', min: 0, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Buffer (million)', min: 0, max: 2000, step: 20, value: 700, format: n0 }, upd);
    function upd() {
      const V = Array.from({ length: 10 }, (_, i) => x.value * (1 - g.value) ** i), S = V.reduce((a, c) => a + c, 0), H = V.reduce((a, c) => a + (c / 4000) ** 2, 0); let c = 0, k = 0; for (const v of V) { c += v; if (c <= b.value) k++; else break; }
      f.plot.innerHTML = bars(V.slice(0, 6).map((v, i) => ({ label: `Depositor ${i + 1}`, off: 0, w: 100 * v / V[0], color: v > 400 ? C2 : C1, text: `${n0(v)} (${p1(v / 4000)})` })));
      f.out.innerHTML = `<span>Ten largest: <b>${p0(S / 4000)}</b> of funding</span><span>Above the limit of 10%: ${V.filter(v => v > 400).length}</span><span>The buffer covers departure of the <b>${k}</b> largest</span>`;
      explain(f.calc, [['Contribution to the Herfindahl index:', T`\sum_i w_i^2 = ${F(H, 4)}`], ['The report should name the reason why somebody is above the limit, and until when. “Good relationship” is no reason: in a crisis large depositors must protect themselves.', null]]);
    }
    upd();
  }

  function vizSur(root) {
    const f = frame(root, 'Reading a stress test report: cash flow survival', 'Liquidity in millions; scenarios can be switched on together.');
    const on = [true, false, false, false], N = ['Retail deposits −5%', 'Corporate deposits −35%', 'Interbank not renewed', 'Haircut on securities 10%']; N.forEach((x, i) => button(f, x, () => { on[i] = !on[i]; upd(); }));
    const b = slider(f.ctr, { label: 'Marketable securities', min: 100, max: 1500, step: 50, value: 700, format: n0 }, upd);
    const T0 = [0, 1, 3, 7, 14, 30, 60, 90];
    function upd() {
      const g = t => { const e = 1 - Math.exp(-t / 10); let L = 120 + b.value * (on[3] ? 0.9 : 1) - 1.2 * t; if (on[0]) L -= 2400 * 0.05 * e; if (on[1]) L -= 900 * 0.35 * e; if (on[2]) L -= 400 * Math.min(1, t / 30); return L; }, X = linspace(0, 90, 90).map(t => [t, g(t)]), k = X.find(x => x[1] < 0);
      draw(f.plot, { height: 190, x: { domain: [0, 90], label: 'Days', format: n0 }, y: { domain: [Math.min(-50, ...X.map(x => x[1])), 120 + b.value + 40], label: 'Available liquidity', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: T0.map(t => [t, g(t)]), color: C2, r: 4 }] });
      f.out.innerHTML = `<span>Active: ${N.filter((_, i) => on[i]).join(', ') || 'none'}</span><span>${k ? `<b>Survives ${Math.floor(k[0])} days</b>` : 'Survives 90 days'}, on day 30: <b>${n0(g(30))}</b></span>`;
      explain(f.calc, [['Day 30:', T`120 + ${F(b.value * (on[3] ? 0.9 : 1), 0)} - 36 - ${F((on[0] ? 114 : 0) + (on[1] ? 299.3 : 0) + (on[2] ? 400 : 0), 0)} \approx ${F(g(30), 0)}`], ['Three questions for the reader: Which assumption hurts most? When does the curve turn? What is not included?', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/reporting', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 10',
    title: 'Liquidity Risk Reporting and Stress Testing',
    lead: 'The liquidity report of a large bank had 120 pages and arrived on the 14th of the following month. The board praised its completeness. When depositors began to leave, nobody could say how much had been withdrawn since yesterday. A good report is short, early and ends with a sentence that starts: “Therefore we propose …”.',
    tex: T`LTD = \frac{\htmlClass{c-prem}{\text{customer loans}}}{\htmlClass{c-beta}{\text{customer deposits}}}`,
    legend: [['c-prem', 'to be financed'], ['c-beta', 'finances itself']],
    story: [
      ['rp-rep', '<rect x="30" y="6" width="60" height="52" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 46 V34 M56 46 V24 M70 46 V30 M80 46 V18" stroke="var(--hero-accent)" stroke-width="6"/>', 'Reports', 'Seven standard ones'],
      ['rp-goo', '<path d="M20 34 L44 56 L100 10" fill="none" stroke="var(--hero-accent)" stroke-width="8"/>', 'Good practice', 'Short, early, with a conclusion'],
      ['rp-rea', '<circle cx="50" cy="28" r="20" fill="none" stroke="currentColor" stroke-width="6"/><path d="M66 42 L92 60" stroke="var(--hero-accent)" stroke-width="8"/>', 'Reading a report', 'What is it really saying?'],
      ['rp-str', '<path d="M12 12 C40 14 50 40 108 54" fill="none" stroke="currentColor" stroke-width="6"/><path d="M12 42 H108" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="7 5"/>', 'Stress results', 'How many days?'],
    ],
    secs: [
      ['rp-theory', '0. Theory', 'Numbers for decisions', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>MI</b><p>Management information: reports for decision-making.</p></div>
<div><b>Loan-to-deposit ratio (LTD)</b><p>Customer loans divided by customer deposits.</p></div>
<div><b>Time bucket</b><p>Period in which cash flows are grouped.</p></div>
<div><b>Maturity mismatch</b><p>Inflows minus outflows in a period.</p></div>
<div><b>Cumulative gap</b><p>Sum of mismatches up to a date.</p></div>
<div><b>Undrawn commitment</b><p>Granted but unused credit.</p></div>
<div><b>BAU</b><p>Business as usual, normal operation.</p></div>
<div><b>ALCO</b><p>Asset liability committee: recipient of most reports.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>After 2008 supervisors asked large banks for their liquidity position. Some needed a week for the answer. The British supervisor then required daily reports in standard format, electronically, even in quiet times, so that the lines would work in a crisis. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the same facts, three distances</h3>
<p>The trader needs today, treasury this month, the board the direction. One source of data, three levels of detail. Whoever compiles separate figures for each will spend the crisis finding out which are correct.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Behaviour of deposits.</b> Contractually due tomorrow, in reality in years. Show both views.</p>
<p><b>2. Securities can be sold tomorrow.</b> Therefore many reports put them in the first bucket; with what haircut?</p>
<p><b>3. The end of the month is typical.</b> Balance sheets are made up for the reporting date; hence averages and peaks.</p>
</div>`],
      ['rp-rep', '1. Reports', 'Seven standard ones', T`
<viz vizRep>
<table class="t"><thead><tr><th>Report</th><th>Contents</th><th>Frequency</th></tr></thead><tbody>
<tr><td>Deposit tracker</td><td>deposits, loans, LTD, forecast, change needed to reach targets</td><td>weekly, monthly</td></tr>
<tr><td>Daily liquidity report</td><td>cash flows by bucket, liquid securities, ratios</td><td>daily</td></tr>
<tr><td>Funding maturity gap report</td><td>mismatch per bucket and cumulative, by currency</td><td>weekly</td></tr>
<tr><td>Funding concentration report</td><td>largest depositors in percent of funding, by country</td><td>monthly</td></tr>
<tr><td>Undrawn commitment report</td><td>off-balance-sheet lines, trend</td><td>weekly</td></tr>
<tr><td>Liability profile</td><td>shares of kinds of funding</td><td>monthly</td></tr>
<tr><td>Wholesale pricing and volume</td><td>amounts and rates by maturity, compared with peers</td><td>daily, weekly</td></tr>
</tbody></table>
<viz vizLtd>`],
      ['rp-goo', '2. Good practice', 'Short, early, with a conclusion', T`
<ul><li>one page for the board, with traffic lights and comment;</li><li>explanation of all material changes since the last report and of breached limits;</li><li>clear, consistent definitions; assumptions stated on the report;</li><li>group, company and currency;</li><li>early, even if 98% accurate instead of 100% late;</li><li>automated, from one source; reconciled to the ledger;</li><li>frequency can be raised at once: under stress from weekly to daily and intraday;</li><li>qualitative supplement: rumours, refused trades, customers’ questions.</li></ul>
<deal dealLev>
<h3>Reports to supervisors</h3>
<p>Example from the British regime after 2009: daily flows, weekly mismatch, in normal times weekly, in stress daily. Today in the EU: LCR and NSFR, additional monitoring metrics (maturity ladder, concentration, prices, renewal) monthly. In the US the largest banks report over 70 types of flows daily (FR 2052a).</p>`],
      ['rp-rea', '3. Reading a report', 'What is it really saying?', T`
<viz vizGap>
<viz vizCon>
<h3>Checklist</h3>
<ol><li>Date of data? Who has checked it?</li><li>What has changed, and why?</li><li>Which assumption is the most important?</li><li>Largest single dependency?</li><li>What cannot be seen: other companies, currencies, intraday, collateral?</li><li>Consequence?</li></ol>`],
      ['rp-str', '4. Stress results', 'How many days?', T`
<viz vizSur>
<table class="t"><thead><tr><th>Typical single shocks</th><th>What they examine</th></tr></thead><tbody>
<tr><td>customer deposits −5 or −10%, replaced overnight</td><td>dependence on savers</td></tr>
<tr><td>corporate deposits −35%</td><td>large customers</td></tr>
<tr><td>deposits of correspondent banks −50%, other banks −100%</td><td>wholesale funding</td></tr>
<tr><td>loss of the credit line from the parent</td><td>independence</td></tr>
<tr><td>currency swaps not available</td><td>dollar needs</td></tr>
<tr><td>undrawn lines 10 to 40% used</td><td>commitments</td></tr>
<tr><td>combination</td><td>survival</td></tr>
</tbody></table>
<p>The report states for each case the ratio before and after, the limit, and the horizon of survival. For the board one page with: scenarios, result, trend, measures proposed. Methods: <a href="#/frm2lq/stresstest">Liquidity stress testing</a>; if the limit is broken: <a href="#/frm2lq/cfp">Contingency funding</a>.</p>`],
      ['rp-prac', 'In practice', 'The one-page report', T`
<ol class="steps">
<li><b>Heading</b><span class="who">treasury</span><p>“Position good; dollars tighter. Decision required: point 3.”</p></li>
<li><b>Four numbers</b><span class="who">treasury</span><p>LCR 138%, LTD 94%, survival 61 days, ten largest depositors 24%.</p></li>
<li><b>Arrows</b><span class="who">treasury</span><p>Against last week and last quarter.</p></li>
<li><b>Point 1</b><span class="who">treasury</span><p>Deposits −0.8% because of tax payments, as every year.</p></li>
<li><b>Point 2</b><span class="who">risk</span><p>One depositor at 11%: exceeds the limit until 15 March.</p></li>
<li><b>Point 3</b><span class="who">treasury</span><p>Proposal: dollar funding of 500 million for one year at 4.6%.</p></li>
<li><b>Graph</b><span class="who">risk</span><p>Survival curve, combined scenario.</p></li>
<li><b>Appendix</b><span class="who">all</span><p>Details for those who want to ask.</p></li>
</ol>`],
    ],
    deals: { dealLev: { w: 740, h: 180, aria: 'Three levels of reporting', nodes: { D: { x: 110, y: 80, label: 'One database', sub: 'contracts, daily', kind: 'me', w: 150 }, T: { x: 310, y: 80, label: 'Treasury', sub: '60 pages, daily', kind: 'me', w: 140 }, A: { x: 490, y: 80, label: 'ALCO', sub: '5 pages, weekly', kind: 'bank', w: 140 }, B: { x: 660, y: 80, label: 'Board', sub: 'one page', kind: 'bank', w: 120 } }, edges: [{ from: 'D', to: 'T', label: '', color: 'c1' }, { from: 'T', to: 'A', label: '', color: 'c1' }, { from: 'A', to: 'B', label: '', color: 'c1' }], caption: 'Condensed from left to right, never recalculated.' } },
    viz: { vizRep, vizLtd, vizGap, vizCon, vizSur },
    qa: [
      ['Which reports show a bank’s liquidity position?', 'Deposit tracker with loan-to-deposit ratio, daily liquidity report, funding maturity gap report, funding source concentration report, undrawn commitment report, liability profile, and wholesale pricing and volume report, plus a summary with qualitative comment. Each answers a different question on self-financing, timing, dependency, contingent outflows, structure or cost.', ['at least five', 'question each']],
      ['What are best practices for liquidity reporting?', 'Reports should be timely, concise, consistent, automated from one source, state assumptions, show trends and limit breaches with explanations, cover group, entity and currency, be adapted to the audience, and lead to recommendations. Frequency must be increasable in stress. Accuracy is important, but a slightly inaccurate daily figure is better than a perfect late one.', ['concise, timely', 'assumptions', 'action']],
      ['How is a maturity gap report interpreted?', 'It assigns inflows and outflows to time buckets and shows the net and cumulative gap, commonly in percent of total funding, against limits. Negative short-term gaps are normal for banks and must be coverable by buffer and renewal. Interpretation depends on assumptions for sight deposits, marketable securities and commitments.', ['buckets', 'cumulative vs limit', 'behaviour']],
      ['How is a stress test reported and interpreted?', 'For single shocks and their combination, the report shows ratios and cumulative cash before and after, the survival horizon and limit breaches; assumptions are listed. The reader identifies the shock with the greatest effect, the date on which cash is used up, and measures. For management a one-page summary suffices.', ['single and combined', 'survival horizon', 'summary']],
      ['Why should concentration be reported separately?', 'Large depositors can cause outflows out of all proportion to averages, are usually uninsured, professional and informed. Reports show each one’s share, country and product against limits, and require explanation of exceptions. They reveal dependence that LCR or LTD totals hide.', ['uninsured, fast', 'limits', 'hidden in totals']],
    ],
    probs: [
      ['Loan-to-deposit ratio (3 points)', 'Loans 940, deposits 1,000. LTD? Change in deposits for 90%? Change in loans?', [
        ['LTD', T`$$94\%$$`],
        ['Deposits', T`$$940/0.9 - 1000 = +44.4$$`],
        ['Loans', T`$$900 - 940 = -40$$`]]],
      ['Cumulative gap (3 points)', 'Gaps: next day −40, one week −66, one month +2, three months +30. Funding 1,100. Cumulative in % after one week and one month? Limit −10% for a week?', [
        ['One week', T`$$-106/1100 = -9.6\%:\ \text{fulfilled}$$`],
        ['One month', T`$$-104/1100 = -9.5\%$$`]]],
      ['Concentration (2 points)', 'Largest depositors 420, 273, 177 (of 4,000). Share of the three? Covered by a buffer of 700?', [
        ['Share', T`$$870/4000 = 21.8\%$$`],
        ['Buffer', T`$$\text{covers two}\ (693)$$`]]],
      ['Survival (3 points)', 'Liquidity 820, normal consumption 1.2 a day. Corporate deposits 900 fall by 35%·(1 − e^(−t/10)); interbank 400 expires evenly over 30 days. Day 30?', [
        ['Corporate', T`$$315\cdot 0.950 = 299$$`],
        ['Rest', T`$$820 - 36 - 299 - 400 = 85$$`]]],
      ['Undrawn commitments (2 points)', 'Lines 2,000 million, used 35%. In stress use of 60%. Additional outflow? Share of a buffer of 900?', [
        ['Outflow', T`$$500$$`],
        ['Share', T`$$56\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> The monthly report of Bank Sorrel shows: LTD 82%, LCR 121%, green lights everywhere. Footnote on page 47: “Sight deposits are assumed to be stable for five years.” Page 63: a state fund holds 14% of deposits (limit 10%, exceeded for eleven months, “approved verbally”). Undrawn lines rose from 1.1 to 2.4 billion in half a year; this is not commented on. The report is ready on the 18th of the following month.</p>',
    mcq: [
      ['Case: which information should have been on page one?', ['The state fund with 14% and the doubled commitments', 'The colour scheme', 'LTD only', 'Number of accounts'], 0, 'Limit breaches and material changes belong in the summary.'],
      ['Case: the assumption in the footnote affects:', ['the entire maturity gap report', 'only the LTD ratio', 'nothing', 'the tax return'], 0, 'With contractual maturities the short-term gap would be much larger.'],
      ['Case: the low LTD of 82%:', ['does not prove safety, since a large part depends on one depositor', 'proves liquidity', 'is above target', 'means more loans than deposits'], 0, 'The ratio does not reflect stability of deposits.'],
      ['Case: the date of completion violates the principle of:', ['timeliness', 'materiality', 'consistency', 'confidentiality'], 0, 'In a crisis 18 days are eternity.'],
      ['The deposit tracker mainly monitors:', ['whether customer deposits finance customer loans', 'collateral', 'intraday payments', 'derivatives'], 0, 'It also shows how much growth is needed for a target.'],
      ['A negative cumulative gap in short buckets is for banks:', ['normal, but it must stay within limits and be coverable', 'prohibited', 'a sign of fraud', 'impossible'], 0, 'It is the consequence of maturity transformation.'],
      ['Rising wholesale rates relative to peers indicate:', ['growing doubts about the bank’s own creditworthiness', 'general monetary policy', 'falling loan demand', 'better liquidity'], 0, 'General movements would affect all.'],
      ['Undrawn commitments are important because:', ['they may be drawn at the same time as deposits leave', 'they are assets', 'they pay high interest', 'they count as capital'], 0, 'In March 2020 companies drew hundreds of billions within weeks.'],
      ['Under stress, the frequency of reporting should:', ['increase, prepared beforehand', 'fall in order to reduce work', 'stay the same', 'depend on the auditors'], 0, 'Only those who practise in quiet times can do so.'],
      ['A cash flow survival report shows:', ['on which day available liquidity is used up in a scenario', 'the probability of default', 'the profit of the bank', 'employees’ availability'], 0, 'It is the primary output of the stress test.'],
      ['Which addition makes a report useful to the board?', ['Explanation and proposal for a decision', 'More decimal places', 'All individual contracts', 'A glossary of 30 pages'], 0, 'Management information should lead to action.'],
      ['Marketable securities are often shown in the shortest bucket because:', ['they can be sold or repoed quickly, regardless of their maturity', 'they mature tomorrow', 'they are cash', 'the law says so'], 0, 'The report must then take account of haircuts and pledging.'],
    ],
    sum: {
      formulas: [['LTD', T`$\text{loans}/\text{deposits}$`, ''], ['deposits needed', T`$L/z-D$`, 'target z'], ['cumulative gap', T`$\sum_{s\le t}(in_s-out_s)/\text{funding}$`, 'against the limit'], ['survival', 'first day with liquidity below 0', '']],
      mistakes: [['Long = good.', 'One page.'], ['Exact = useful.', 'In time.'], ['LTD low = safe.', 'Who deposits?'], ['Contract only.', 'Both views.']],
      terms: [['peer', 'comparable bank'], ['reconciled', 'agreed with accounts'], ['FR 2052a', 'US daily liquidity report'], ['traffic lights', 'green, amber, red'], ['sight deposits', 'payable at any time']],
      goals: [['Types of reports', '<a href="#rp-rep">Part 1</a>, T1, P1'], ['Best practice', '<a href="#rp-goo">Part 2</a>, T2'], ['Interpretation', '<a href="#rp-rea">Part 3</a>, T3, T5, P2, P3'], ['Stress test report', '<a href="#rp-str">Part 4</a>, T4, P4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/stresstest">Liquidity Stress Testing</a>. Next: <a href="#/frm2lq/cfp">Contingency Funding Planning</a>.',
    },
    defs: { T: ['Loan-to-deposit ratio', ''], L: ['Customer loans', ''], D: ['Customer deposits', ''], z: ['Target for the ratio', ''], w: ['Share of a depositor in total funding', ''], i: ['Inflow in a period', ''], o: ['Outflow in a period', ''] },
    symbols: [['LTD', 'T'], ['in_s', 'i'], ['out_s', 'o'], ['w_i', 'w'], ['L', 'L'], ['D', 'D'], ['z', 'z']],
    terms: [['Herfindahl index', 'Sum of squared shares: measure of concentration.'], ['repoed', 'Lent against cash with an agreement to repurchase.'], ['correspondent banks', 'Banks holding accounts for other banks.']],
  });
})();
