/* FRM Part II · Risk Management and Investment Management · Predicting Fraud by Investment Managers
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizRoc(root) {
    const f = frame(root, 'How many frauds are found, at what price?', '10,000 advisers, 2% commit fraud in the period. Scores normally distributed; fraudsters score higher.');
    const d = slider(f.ctr, { label: 'Power of disclosures (distance in standard deviations)', min: 0, max: 3, step: 0.05, value: 1.1, format: n2 }, upd), a = slider(f.ctr, { label: 'False alarms allowed (share of honest advisers)', min: 0.005, max: 0.5, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const z = q => tInv(q, 1e5), t = x => 1 - normCdf(z(1 - x) - d.value), h = t(a.value), F0 = 200 * h, N = 9800 * a.value;
      draw(f.plot, { height: 210, x: { domain: [0, 1], label: 'False positive rate', format: p0 }, y: { domain: [0, 1], label: 'Frauds found', format: p0 }, series: [{ type: 'line', data: linspace(0.002, 0.998, 150).map(x => [x, t(x)]), color: C1, width: 3 }, { type: 'line', data: [[0, 0], [1, 1]], color: MUTED, width: 2 }, { type: 'points', data: [[a.value, h]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Found: <b>${n0(F0)}</b> of 200 (${p0(h)})</span><span>False alarms: <b>${n0(N)}</b></span><span>Of those flagged, fraudulent: <b>${p0(F0 / (F0 + N))}</b></span>`;
      explain(f.calc, [['', T`\frac{200\cdot ${F(h, 2)}}{200\cdot ${F(h, 2)} + 9800\cdot ${F(a.value, 3)}} = ${P(F0 / (F0 + N), 0)}\ \text{against}\ 2\%\ \text{at random}`], ['An alarm is a reason for examination, not a judgement. For an investor who can choose among thousands, false alarms cost little.', null]]);
    }
    upd();
  }

  function vizRisk(root) {
    const f = frame(root, 'A score from disclosures', 'Illustrative weights; base probability 1% a year. Tick by moving the sliders to 1.');
    const D = [['Past legal or regulatory violations', 1.1], ['Pays for referral of customers', 0.45], ['Has an interest in customers’ transactions', 0.4], ['Holds customers’ money itself (custody)', 0.35], ['Employees also work for a broker', 0.35], ['Many customers are funds or agents', 0.3]], S = D.map((x, i) => slider(f.ctr, { label: x[0], min: 0, max: 1, step: 1, value: i === 0 || i === 2 ? 1 : 0, format: v => v ? 'yes' : 'no' }, upd));
    function upd() {
      const b = Math.log(0.01 / 0.99), x = D.map((q, i) => q[1] * S[i].value), s = b + x.reduce((p, q) => p + q, 0), p = 1 / (1 + Math.exp(-s));
      f.plot.innerHTML = bars(D.map((q, i) => ({ label: q[0], off: 0, w: 100 * x[i] / 1.1, color: i === 0 ? C2 : C1, text: x[i] ? `×${n2(Math.exp(x[i]))}` : '–' })));
      f.out.innerHTML = `<span>Estimated probability a year <b>${p1(p)}</b></span><span>Relative to the base: ${n1(p / 0.01)}-fold</span><span>In ten years: ${p0(1 - (1 - p) ** 10)}</span>`;
      explain(f.calc, [['', T`p = \frac{1}{1+e^{-(${F(b, 2)} + ${F(s - b, 2)})}} = ${P(p, 2)}`], ['In the study past violations of firm and staff were the strongest indicator. The weights here are invented for illustration.', null]]);
    }
    upd();
  }

  function vizCv(root) {
    const f = frame(root, 'Within the sample or outside?', 'Rare events, many variables: the model learns noise.');
    const k = slider(f.ctr, { label: 'Number of useless variables', min: 0, max: 60, step: 5, value: 30, format: n0 }, upd), n = slider(f.ctr, { label: 'Observations', min: 60, max: 600, step: 60, value: 120, format: n0 }, upd); let sd = 2; button(f, 'New data', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), gen = N => { const X = [], y = []; for (let i = 0; i < N; i++) { const r = Array.from({ length: 1 + k.value }, () => normal(R)); X.push(r); y.push(0.35 * r[0] + normal(R)); } return [X, y]; }, [X, y] = gen(n.value), m = mols(X, y), [U, w] = gen(2000), pr = U.map(r => r.reduce((s, x, i) => s + x * m.b[i + 1], m.b[0])), a = mean(w), so = 1 - w.reduce((s, x, i) => s + (x - pr[i]) ** 2, 0) / w.reduce((s, x) => s + (x - a) ** 2, 0), M = Math.max(m.r2, 0.12);
      f.plot.innerHTML = bars([{ label: 'R² within the sample', off: 0, w: 100 * m.r2 / M, color: C1, text: p0(m.r2) }, { label: 'R² with new data', off: 0, w: 100 * Math.max(0, so) / M, color: C2, text: p0(so).replace('-', '−') }, { label: 'Truth', off: 0, w: 100 * 0.109 / M, color: MUTED, text: '11%' }]);
      f.out.innerHTML = `<span>${so < 0 ? '<b>Worse than no model</b>' : `Outside the sample ${p0(so)} remain`}</span>`;
      explain(f.calc, [['K-fold cross-validation: divide the data into K parts, estimate with K − 1, forecast the remaining one; repeat K times.', T`R^2_{\text{out}} = 1 - \frac{\sum(y-\hat y)^2}{\sum(y-\bar y)^2} = ${P(so, 0)}`], ['The study tested in this way and also by forecasting subsequent years: the quality remained almost unchanged.', null]]);
    }
    upd();
  }

  function vizCost(root) {
    const f = frame(root, 'What does the investor receive for the risk?', 'Expected loss by fraud against a compensation. Portfolio of 100.');
    const p = slider(f.ctr, { label: 'Probability of fraud a year', min: 0, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd), l = slider(f.ctr, { label: 'Share of assets lost', min: 0.05, max: 1, step: 0.05, value: 0.4, format: p0 }, upd), a = slider(f.ctr, { label: 'Additional return or lower fees', min: 0, max: 0.03, step: 0.0005, value: 0, format: p2 }, upd), t0 = slider(f.ctr, { label: 'Years', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const e = p.value * l.value, g = 0.05 + a.value, A = 100 * 1.05 ** t0.value, B = 100 * ((1 + g) * (1 - e)) ** t0.value;
      f.plot.innerHTML = bars([{ label: 'Honest adviser', off: 0, w: 100 * A / Math.max(A, B), color: C1, text: n0(A) }, { label: 'Suspicious adviser, expected', off: 0, w: 100 * B / Math.max(A, B), color: C2, text: n0(B) }]);
      f.out.innerHTML = `<span>Expected loss a year <b>${p2(e)}</b></span><span>Compensation in the study: <b>none found</b></span><span>Probability of at least one fraud: ${p0(1 - (1 - p.value) ** t0.value)}</span>`;
      explain(f.calc, [['', T`${P(p.value, 2)}\cdot ${P(l.value, 0)} = ${P(e, 2)}\ \text{a year necessary as compensation}`], ['Whoever carries a risk without reward does so by accident: investors do not notice it. It also cannot be diversified by performance analysis.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/fraud', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 11',
    title: 'Predicting Fraud by Investment Managers',
    lead: 'Every adviser in the USA has to fill in a form: do you have a criminal record, conflicts of interest, custody of your customers’ money? One would think no fraudster is so stupid as to answer honestly. And yet two economists found that with these forms, publicly available and almost unread, about 30% of future frauds could have been predicted.',
    tex: T`P(\text{fraud}\mid\htmlClass{c-prem}{\text{alarm}}) = \frac{\htmlClass{c-beta}{h}\,p}{h\,p + a\,(1-p)}`,
    legend: [['c-beta', 'share of frauds detected'], ['c-prem', 'model’s warning; a: false alarm rate']],
    story: [
      ['fr-dis', '<path d="M28 6 H92 V58 H28 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M38 18 H82 M38 30 H82 M38 42 H64" stroke="currentColor" stroke-width="4"/><circle cx="78" cy="46" r="8" fill="var(--hero-accent)"/>', 'Disclosures', 'Form ADV'],
      ['fr-pre', '<path d="M14 56 C18 20 44 12 106 10" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M14 56 L106 10" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/>', 'Prediction', '5% false alarms, 30% hits'],
      ['fr-cos', '<path d="M20 20 H100 M60 10 V54 M44 54 H76" stroke="currentColor" stroke-width="6"/><path d="M12 36 L20 20 L28 36 Z" fill="currentColor"/><path d="M88 46 L100 20 L112 46 Z" fill="var(--hero-accent)"/>', 'Costs', 'Risk without reward'],
      ['fr-lim', '<rect x="26" y="26" width="68" height="30" fill="none" stroke="currentColor" stroke-width="6"/><path d="M42 26 V16 Q60 0 78 16 V26" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Limits', 'Data behind barriers'],
    ],
    secs: [
      ['fr-theory', '0. Theory', 'Signs before the crime', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Investment adviser</b><p>Firm that manages money or advises for a fee.</p></div>
<div><b>Form ADV</b><p>Compulsory disclosure to the SEC, updated yearly.</p></div>
<div><b>Conflict of interest</b><p>Advantage of the adviser conflicts with that of the customer.</p></div>
<div><b>Custody</b><p>Holding customers’ money.</p></div>
<div><b>Soft dollars</b><p>Services paid by customers’ commissions.</p></div>
<div><b>False positive</b><p>Alarm for an honest firm.</p></div>
<div><b>Cross-validation</b><p>Test with data not used in estimation.</p></div>
<div><b>Logit, probit</b><p>Regression for yes/no variables.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Dimmock and Gerken published “Predicting fraud by investment managers” in 2012, after Madoff. They collected all forms from 2001 to 2006, about 54,000 yearly statements of 13,900 firms, and compared them with later convictions for fraud. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: opportunity and past</h3>
<p>Fraud needs opportunity and a low threshold. Both leave traces in harmless-looking statements: who holds the money, who is paid for bringing customers, who has been in trouble before.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Statements are true.</b> False ones are punishable; omitted ones make forecasts worse, not wrong.</p>
<p><b>2. Discovered fraud represents all fraud.</b> Undetected cases are missing: the actual rate is higher.</p>
<p><b>3. Patterns persist.</b> If everyone uses the model, fraudsters adapt.</p>
</div>`],
      ['fr-dis', '1. Disclosures', 'Form ADV', T`
<table class="t"><thead><tr><th>Information</th><th>Relation to fraud</th><th>Reason</th></tr></thead><tbody>
<tr><td>Past violations of regulations, civil or criminal cases of firm and staff</td><td><b>strongly positive</b></td><td>habits persist</td></tr>
<tr><td>Payment for referral of customers</td><td>positive</td><td>incentive to recommend regardless of quality</td></tr>
<tr><td>Interest in customers’ transactions</td><td>positive</td><td>opportunity for self-dealing</td></tr>
<tr><td>Staff also representatives of a broker</td><td>positive for employee fraud</td><td>commissions, less monitoring</td></tr>
<tr><td>Customers are agents (pension funds, funds)</td><td>positive</td><td>agents monitor with other people’s money</td></tr>
<tr><td>Custody by the firm</td><td>uncertain in the study, plausible</td><td>opportunity</td></tr>
<tr><td>Size</td><td>positive</td><td>more staff, more cases</td></tr>
<tr><td>Majority owned by employees, own compliance officer</td><td>weak</td><td>often only form</td></tr>
</tbody></table>
<viz vizRisk>`],
      ['fr-pre', '2. Prediction', '5% false alarms, 30% hits', T`
<viz vizRoc>
<table class="t"><thead><tr><th>False alarms allowed</th><th>Frauds detected in the study, approximately</th></tr></thead><tbody>
<tr><td>1%</td><td>one seventh</td></tr>
<tr><td>5%</td><td>30%</td></tr>
<tr><td>10%</td><td>40% and more</td></tr>
</tbody></table>
<viz vizCv>
<p>Further results: predictions of <b>beginning</b> frauds work, not only of those already running. Fraud by the whole firm can be predicted better by conflicts, fraud by single staff members by other variables. Past violations alone, the only thing the public search made easy to see, are worth less than the model with all variables.</p>`],
      ['fr-cos', '3. Costs', 'Risk without reward', T`
<viz vizCost>
<p>Do firms with a high predicted fraud risk at least offer better returns or lower fees? The study found <b>neither</b>. Consequences:</p>
<ul><li>investors are not compensated: avoiding such firms costs nothing;</li><li>they evidently do not notice the risk, though the data were public;</li><li>fraud harms honest firms too: after large cases, investors withdraw everywhere.</li></ul>
<p>Asset managers cost their customers billions each year by fraud, private investors in small sums, institutions in large ones.</p>`],
      ['fr-lim', '4. Limits', 'Data behind barriers', T`
<deal dealFr>
<h3>Barriers when the study was made</h3>
<ul><li>only the current form of each firm could be seen, one by one;</li><li>historical forms and forms of firms that no longer exist were not accessible;</li><li>so nobody could estimate a model; researchers needed special access.</li></ul>
<h3>Proposals</h3>
<ul><li>complete history for download, machine-readable, at low cost;</li><li>keep records of dissolved firms;</li><li>more careful check of statements by the supervisor.</li></ul>
<p class="small">Today the SEC publishes data sets of ADV forms for download, so that part of these proposals has been carried out. The exam text describes the situation at that time.</p>
<p>What remains: false alarms, adaptation, honest firms with old violations, and the fact that 70% are not found. The model selects where to look; the actual examination is called <a href="#/frm2im/duediligence">due diligence</a>. Rare events and classification: <a href="#/frm1qa/mlprediction">Machine learning and prediction</a>.</p>`],
      ['fr-prac', 'In practice', 'Pre-selection by a pension fund', T`
<ol class="steps">
<li><b>List</b><span class="who">analyst</span><p>420 advisers with a suitable strategy.</p></li>
<li><b>Data</b><span class="who">analyst</span><p>All ADV forms of the last ten years.</p></li>
<li><b>Score</b><span class="who">quant</span><p>Logit with violations, conflicts, customers.</p></li>
<li><b>Limit</b><span class="who">committee</span><p>The worst 10% drop out without discussion.</p></li>
<li><b>Changes</b><span class="who">analyst</span><p>Who changed answers from “yes” to “no”?</p></li>
<li><b>Examination</b><span class="who">operations</span><p>Twelve visits, own background checks.</p></li>
<li><b>Monitoring</b><span class="who">quant</span><p>New forms every quarter; jump in the score = call.</p></li>
<li><b>Honesty</b><span class="who">committee</span><p>Minutes: “score is not proof”.</p></li>
</ol>`],
    ],
    deals: { dealFr: { w: 740, h: 180, aria: 'From disclosure to examination', nodes: { A: { x: 95, y: 80, label: 'Advisers', sub: 'fill in the form', kind: 'mkt', w: 140 }, S: { x: 280, y: 80, label: 'Supervisor', sub: 'collects', kind: 'bank', w: 130 }, M: { x: 465, y: 80, label: 'Model', sub: 'score', kind: 'me', w: 130 }, I: { x: 650, y: 80, label: 'Investor', sub: 'examines or avoids', kind: 'me', w: 140 } }, edges: [{ from: 'A', to: 'S', label: '', color: 'c1' }, { from: 'S', to: 'M', label: '', color: 'c2' }, { from: 'M', to: 'I', label: '', color: 'c1' }], caption: 'The arrow in the middle was the weak point: data existed, but not in a form with which models could be estimated.' } },
    viz: { vizRoc, vizRisk, vizCv, vizCost },
    qa: [
      ['How useful are Form ADV disclosures for predicting fraud?', 'Past legal and regulatory violations, conflicts of interest such as referral fees or interest in customers’ transactions, and the kind of customers significantly predict later fraud. At a false alarm rate of 5% a model finds about 30% of cases; results hold in cross-validation and for later years. They are useful for pre-selection, not as proof.', ['variables', '30% at 5%', 'out of sample']],
      ['Why was out-of-sample testing necessary?', 'Fraud is rare and there are many variables, so a model can describe random patterns of the sample. K-fold cross-validation and forecasts for later years use data not employed for the estimate; the stable results show genuine predictive power.', ['overfitting', 'method']],
      ['Are investors compensated for fraud risk?', 'No. Firms with a high predicted risk had neither higher risk-adjusted returns nor lower fees. Investors could therefore avoid them without cost; evidently the publicly available information was not used.', ['no compensation', 'consequence']],
      ['Which barriers and costs limit use of disclosures?', 'At that time only current forms could be viewed individually, historical data and those of dissolved firms were unavailable, so models could not be estimated. Processing takes effort and specialist knowledge, and false alarms cause cost. Investors with little money lack both.', ['access', 'processing', 'false alarms']],
      ['How could investors’ ability to detect fraud be improved?', 'By making complete historical data freely downloadable and machine-readable, retaining data of vanished firms, better checking of statements, and by investors combining statistical pre-selection with background checks, independent confirmation of assets and operational due diligence.', ['data access', 'verification', 'combination']],
    ],
    probs: [
      ['Bayes (3 points)', '2% fraudsters, 30% found, 5% false alarms. Probability of fraud given an alarm? Given no alarm?', [
        ['Alarm', T`$$\frac{0.006}{0.006 + 0.049} = 10.9\%$$`],
        ['No alarm', T`$$\frac{0.014}{0.014 + 0.931} = 1.5\%$$`]]],
      ['Numbers (2 points)', '10,000 firms: how many alarms, how many justified?', [
        ['Alarms', T`$$60 + 490 = 550$$`],
        ['Justified', T`$$60$$`]]],
      ['Expected loss (3 points)', 'Probability 2% a year, loss 40%. Necessary compensation? 100 over ten years at 5% with and without?', [
        ['Compensation', T`$$0.8\%$$`],
        ['Values', T`$$162.9;\quad 100\,(1.05\cdot 0.992)^{10} = 150.3$$`]]],
      ['Logit (3 points)', 'Base 1%; violation 1.1, interest in transactions 0.4. Probability?', [
        ['Log-odds', T`$$-4.595 + 1.5 = -3.095$$`],
        ['Probability', T`$$\frac{1}{1 + e^{3.095}} = 4.3\%$$`]]],
      ['Benefit of exclusion (3 points)', 'Excluding the flagged 5.5% lowers average fraud risk from 2% to 1.5%. Fund of 500 million, loss rate 40%. Saving a year?', [
        ['Before', T`$$500\cdot 0.02\cdot 0.4 = 4.0$$`],
        ['After', T`$$3.0$$`],
        ['Saving', T`$$1\ \text{million a year}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Two advisers with the same strategy and average returns are compared. Adviser Finch: two settled regulatory cases, pays agents for referral, trades with customers from its own holdings, 80% institutional customers. Adviser Robin: no disclosures, customers’ money with an independent bank. Fees are equal. The model (5% false alarms) flags Finch.</p>',
    mcq: [
      ['Case: the best decision is:', ['prefer Robin, since the risk of Finch is not rewarded', 'choose Finch because of more experience with regulators', 'report Finch to the police', 'halve both amounts'], 0, 'Equal return and fees mean that additional risk brings nothing.'],
      ['Case: with 2% fraudsters and 30% detection, Finch is fraudulent with a probability of about:', ['11%', '95%', '30%', '2%'], 0, 'Bayes: 0.6/(0.6 + 4.9).'],
      ['Case: the strongest indicator for Finch is:', ['past violations', 'institutional customers', 'equal returns', 'the strategy'], 0, 'Past misconduct had the greatest effect in the study.'],
      ['Case: absence of an alarm for Robin means:', ['a somewhat lower probability, not safety', 'proof of honesty', 'no due diligence is needed', 'higher returns'], 0, 'About 70% of cases are not found by the model.'],
      ['Which finding speaks for real predictive power?', ['Stable quality in cross-validation and later years', 'High R² within the sample', 'Number of variables', 'Large firms file more pages'], 0, 'Only data not used in the estimate can test the forecast.'],
      ['Referral fees increase fraud risk because:', ['recommendations no longer depend on quality', 'they are illegal', 'they lower assets', 'they raise returns'], 0, 'They replace the control of a disinterested adviser.'],
      ['The study found that predicted fraud risk was associated with:', ['no higher returns or lower fees', 'higher alpha', 'lower fees', 'higher volatility only'], 0, 'Investors carry it without compensation.'],
      ['Which barrier did the authors regard as especially important?', ['Lack of access to historical forms', 'Too short a form', 'Foreign language', 'Fees for reading a single form'], 0, 'Without history no model can be estimated.'],
      ['A rising limit for false alarms:', ['finds more frauds and flags more honest firms', 'finds fewer frauds', 'does not change detection', 'raises the base rate'], 0, 'This is movement along the ROC curve.'],
      ['False alarms are relatively cheap for an investor because:', ['there are many alternative advisers', 'they are always right', 'fees fall', 'fraud is frequent'], 0, 'The next adviser is hardly worse.'],
      ['Undetected fraud in the sample leads to:', ['underestimated fraud rates', 'overestimated fraud rates', 'no effect', 'higher detection'], 0, 'Undiscovered fraudsters count as honest.'],
      ['The model should serve as:', ['pre-selection before individual examination', 'substitute for due diligence', 'evidence in court', 'measure of alpha'], 0, 'It directs scarce attention.'],
    ],
    sum: {
      formulas: [['alarm', T`$\frac{hp}{hp+a(1-p)}$`, 'Bayes'], ['logit', T`$p=\frac{1}{1+e^{-s}}$`, ''], ['necessary compensation', T`$p\cdot L$`, '']],
      mistakes: [['Alarm = guilty.', '11%.'], ['Fraudsters do not disclose.', 'They often do.'], ['Risk is rewarded.', 'Not here.'], ['In-sample quality suffices.', 'Outside the sample.']],
      terms: [['SEC', 'US securities regulator'], ['ROC curve', 'hits against false alarms'], ['self-dealing', 'trades with one’s own customers for one’s own benefit'], ['chief compliance officer', 'person responsible for observing rules'], ['K-fold', 'test in K parts']],
      goals: [['Disclosures', '<a href="#fr-dis">Part 1</a>, T1, P4'], ['Quality of prediction', '<a href="#fr-pre">Part 2</a>, T2, P1, P2'], ['Compensation', '<a href="#fr-cos">Part 3</a>, T3, P3, P5'], ['Barriers, improvements', '<a href="#fr-lim">Part 4</a>, T4, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2im/duediligence">Performing Due Diligence on Managers and Funds</a>. Next: <a href="#/frm2im/hfstrategies">Hedge Fund Investment Strategies</a>.',
    },
    defs: { p: ['Share or probability of fraud', ''], h: ['Hit rate: share of frauds detected', ''], a: ['False alarm rate', ''], s: ['Score (log-odds)', ''], L: ['Loss in case of fraud', ''], R: ['Out-of-sample quality of the forecast', ''] },
    symbols: [['p', 'p'], ['h', 'h'], ['a', 'a'], ['s', 's'], ['L', 'L'], ['R^2_{\\text{out}}', 'R']],
    terms: [['commissions', 'Payments per trade or sale.'], ['due diligence', 'Examination before and during an investment.'], ['log-odds', 'Logarithm of p/(1 − p).']],
  });
})();
