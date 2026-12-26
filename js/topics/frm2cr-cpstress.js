/* FRM Part II · Credit Risk · Stress Testing Counterparty Exposures
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const sm = x => (x < 0 ? '−' : '') + n1(Math.abs(x));
  function vizCur(root) {
    const f = frame(root, 'Stressing current exposure', 'Five largest counterparties, values in million. Choose a scenario.');
    const D = [['Bank Alta', 60, 55, [40, -10, 5]], ['Hedge fund Brig', 12, 14, [85, 5, -8]], ['Insurer Cedro', 95, 0, [-30, 70, 10]], ['Airline Duna', 8, 0, [5, 2, 60]], ['Energy firm Esk', -20, 0, [2, 5, -90]]], S = ['Shares −25%', 'Rates +200 bp', 'Oil −40%'];
    let k = 0; S.forEach((s, i) => button(f, s, () => { k = i; upd(); }));
    const m = slider(f.ctr, { label: 'Severity of the scenario', min: 0, max: 2, step: 0.1, value: 1, format: p0 }, upd);
    function upd() {
      const R = D.map(([n, v, c, d]) => { const v1 = v + d[k] * m.value; return [n, v, c, Math.max(0, v - c), v1, Math.max(0, v1 - c)]; }).sort((a, b) => b[5] - a[5]);
      f.plot.innerHTML = table(['Counterparty', 'Value', 'Margin', 'Current exposure', 'Value in the scenario', 'Stressed exposure'], R.map(r => [r[0], sm(r[1]), n0(r[2]), n1(r[3]), sm(r[4]), n1(r[5])]), [0]);
      const a = R.reduce((s, r) => s + r[3], 0), b = R.reduce((s, r) => s + r[5], 0);
      f.out.innerHTML = `<span>Sum: <b>${n1(a)}</b> → <b>${n1(b)} million</b></span><span>Most dangerous: <b>${R[0][0]}</b></span>`;
      explain(f.calc, [['Stressed exposure = max(value in the scenario − margin held before, 0). It is assumed that margin can no longer be collected.', T`\max(${F(R[0][4], 0)} - ${F(R[0][2], 0)}, 0) = ${F(R[0][5], 1)}`], ['Advantage: simple, concrete. Weaknesses: the sum says nothing meaningful because credit quality is missing (a claim against an AAA insurer counts the same as one against a B fund), and there is no information about wrong-way risk.', null]]);
    }
    upd();
  }

  function vizEl(root) {
    const f = frame(root, 'Stressed expected loss', 'Loan portfolio and derivatives portfolio (million). Regulatory factor α = 1.4 for derivatives.');
    const p = slider(f.ctr, { label: 'Default probabilities multiplied by', min: 1, max: 6, step: 0.1, value: 2.5, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'LGD plus percentage points', min: 0, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'EPE multiplied by', min: 0.5, max: 4, step: 0.1, value: 1.8, format: n1 }, upd);
    function upd() {
      const D = [['Loans: industry', 800, 0.01, 0.45, 0], ['Loans: property', 500, 0.02, 0.35, 0], ['Derivatives: banks', 60, 0.004, 0.6, 1], ['Derivatives: funds', 25, 0.03, 0.6, 1]], R = D.map(([n, E, pd, lg, d]) => { const a = d ? 1.4 : 1, x = pd * lg * E * a, y = Math.min(1, pd * p.value) * Math.min(1, lg + l.value) * E * a * (d ? e.value : 1); return [n, E, x, y]; }), sum = (i, a, b) => R.slice(a, b).reduce((s, r) => s + r[i], 0);
      f.plot.innerHTML = table(['', 'EAD or EPE', 'EL', 'Stressed EL', 'Stress loss'], [...R.map(r => [r[0], n0(r[1]), n2(r[2]), n2(r[3]), n2(r[3] - r[2])]), ['Total', '', n2(sum(2, 0, 4)), n2(sum(3, 0, 4)), n2(sum(3, 0, 4) - sum(2, 0, 4))]], [4]);
      f.out.innerHTML = `<span>Stress loss: loans <b>${n2(sum(3, 0, 2) - sum(2, 0, 2))}</b>, derivatives <b>${n2(sum(3, 2, 4) - sum(2, 2, 4))}</b> million</span>`;
      const d = D[3];
      explain(f.calc, [
        ['Loans:', T`EL = \sum PD\cdot LGD\cdot EAD`],
        ['Derivatives (here: funds):', T`EL = PD\cdot LGD\cdot\alpha\cdot EPE = ${F(d[2], 3)}\cdot ${F(d[3], 1)}\cdot 1.4\cdot 25 = ${F(R[3][2], 2)}`],
        ['Stressed:', T`${F(Math.min(1, d[2] * p.value), 3)}\cdot ${F(Math.min(1, d[3] + l.value), 2)}\cdot 1.4\cdot ${F(25 * e.value, 1)} = ${F(R[3][3], 2)}`],
        ['With loans EAD is almost fixed; with derivatives market scenarios change EPE as well. The scenario must therefore move credit and market variables consistently.', null],
      ]);
    }
    upd();
  }

  const cv = (epe, s, L, t) => { let c = 0; const h = s / 1e4 / L; for (let i = 1; i <= t * 4; i++) c += L * epe * Math.exp(-0.03 * (i - 0.5) / 4) * (Math.exp(-h * (i - 1) / 4) - Math.exp(-h * i / 4)); return c; };
  function vizCva(root) {
    const f = frame(root, 'Stressed CVA', 'Three counterparties, five years, LGD 60%.');
    const m = slider(f.ctr, { label: 'Credit spreads multiplied by', min: 1, max: 5, step: 0.1, value: 2, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Exposure multiplied by', min: 0.5, max: 3, step: 0.1, value: 1.4, format: n1 }, upd);
    const o = slider(f.ctr, { label: 'Own spread multiplied by', min: 1, max: 5, step: 0.1, value: 2, format: n1 }, upd);
    function upd() {
      const D = [['Bank Alta', 30, 90, 25], ['Hedge fund Brig', 10, 500, 6], ['Airline Duna', 14, 350, 20]], R = D.map(([n, E, s, ne]) => [n, cv(E, s, 0.6, 5), cv(E, s * m.value, 0.6, 5), cv(E * e.value, s * m.value, 0.6, 5), cv(ne, 80, 0.6, 5), cv(ne / Math.max(1, e.value), 80 * o.value, 0.6, 5)]), S = i => R.reduce((a, r) => a + r[i], 0), L = S(3) - S(1), DL = S(5) - S(4);
      f.plot.innerHTML = table(['Million', 'CVA', 'Spreads only', 'Spreads and exposure', 'DVA', 'DVA stressed'], [...R.map(r => [r[0], ...r.slice(1).map(n2)]), ['Sum', ...[1, 2, 3, 4, 5].map(i => n2(S(i)))]], [3]);
      f.out.innerHTML = `<span>Stress loss on CVA: <b>${n2(L)} million</b></span><span>Change in DVA: <b>${s2(DL)}</b></span><span>BCVA loss: <b>${n2(L - DL)}</b></span>`;
      explain(f.calc, [
        ['For each counterparty:', T`CVA^s = LGD\sum EE^s(t_i)\,DF\,PD^s(t_{i-1},t_i)`],
        ['Stress loss:', T`\sum CVA^s - \sum CVA = ${F(S(3), 2)} - ${F(S(1), 2)} = ${F(L, 2)}`],
        ['DVA reduces the loss: in a general crisis one’s own spread also widens. Whether one may count on this “profit” is doubtful, and it cannot be paid out.', null],
      ]);
    }
    upd();
  }

  function vizAgg(root) {
    const f = frame(root, 'Everything together: what does the scenario cost?', 'Shares −25%, spreads doubled. Trading book and counterparties (million).');
    const t = slider(f.ctr, { label: 'Result of the trading book', min: -100, max: 100, step: 5, value: 40, format: s0 }, upd);
    const c = slider(f.ctr, { label: 'Loss on CVA', min: 0, max: 60, step: 1, value: 14, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Share of CVA hedged', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Share of the trading gain owed by one weak counterparty', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'It defaults in the scenario with probability', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const cv0 = -c.value * (1 - h.value), d = -Math.max(0, t.value) * g.value * p.value * 0.6, T0 = t.value + cv0 + d, L = [['Trading book', t.value, t.value < 0 ? C2 : C1], ['CVA after hedges', cv0, C2], ['Expected default loss on gains', d, C2], ['Total', T0, C4]], m = Math.max(...L.map(x => Math.abs(x[1])), 1);
      f.plot.innerHTML = bars(L.map(x => ({ label: x[0], off: x[1] < 0 ? 50 + 50 * x[1] / m : 50, w: 50 * Math.abs(x[1]) / m, color: x[2], text: s1(x[1]) })));
      f.out.innerHTML = `<span>Total: <b>${s1(T0)} million</b></span><span>Market risk alone would show ${s1(t.value)}</span>`;
      explain(f.calc, [
        ['Default of the counterparty that owes the gain (LGD 60%):', T`${F(Math.max(0, t.value), 0)}\cdot ${F(g.value, 2)}\cdot ${F(p.value, 2)}\cdot 0.6 = ${F(-d, 1)}`],
        ['A gain from a crisis scenario only exists if the loser pays: this is precisely what the stress test has to uncover.', null],
      ]);
    }
    upd();
  }

  function vizPit(root) {
    caseLab(root, 'Find the pitfall', 'What is wrong with this stress test?', [
      ['The bank stresses its 500 counterparties under a share price crash but nobody compares the results with the stress test of the trading book.', 0, 'Not aggregated', 'Gains in the trading book may be claims against exactly these counterparties.'],
      ['For each counterparty the change in value is calculated as delta times price change, for a fall of 40%.', 1, 'Linear sensitivities', 'With large movements gamma and the max(·, 0) make exposure highly non-linear.'],
      ['A stressed current exposure of 80 million is added to EPE-based expected loss of 2 million.', 2, 'Incompatible measures', 'One is a claim on default today, the other an average loss over a year.'],
      ['Exposure is stressed with rates +2%, default probabilities are left at their through-the-cycle average.', 3, 'Credit and market inconsistent', 'The scenario must affect both, or the dependence, wrong-way risk, is overlooked.'],
      ['The report adds stressed exposures to 40 counterparties without ratings.', 2, 'Incompatible measures', 'Amounts against AAA and CCC counterparties are not comparable; expected loss or CVA would be additive.'],
      ['The effect of a volatility shock on the option portfolio with a hedge fund is derived from yesterday’s delta.', 1, 'Linear sensitivities', 'Delta does not contain volatility at all; a full revaluation is needed.'],
    ], ['Not aggregated with market risk', 'Linear approximation', 'Incompatible measures added', 'Credit and market inconsistent']);
  }

  KT.chapter({
    id: 'frm2cr/cpstress', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 14',
    title: 'Stress Testing Counterparty Exposures',
    lead: 'A stress test for shares gives one number. For counterparty risk it yields thousands: for every counterparty, every date, and twice, because the risk has two faces. Seen as credit risk, somebody defaults. Seen as market risk, everybody becomes a little less trustworthy at the same time. Both hurt.',
    tex: T`\text{loss} = \sum_n\big(\htmlClass{c-prem}{CVA^{s}_n} - \htmlClass{c-beta}{CVA_n}\big)`,
    legend: [['c-beta', 'today'], ['c-prem', 'with stressed spreads and exposures']],
    story: [
      ['cp-cur', '<path d="M16 54 V38 M36 54 V28 M56 54 V44 M76 54 V34 M96 54 V48" stroke="currentColor" stroke-width="11"/><path d="M36 28 V8" stroke="var(--hero-accent)" stroke-width="11"/>', 'Current exposure', 'What if, today?'],
      ['cp-el', '<path d="M10 54 C18 8 32 8 46 32 C60 50 84 53 110 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M46 54 V32" stroke="var(--hero-accent)" stroke-width="6"/>', 'Stressed expected loss', 'As with loans'],
      ['cp-cva', '<path d="M10 44 L28 40 L44 42 L58 14 L72 22 L88 10 L110 18" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 54 H110" stroke="currentColor" stroke-width="4"/>', 'Stressed CVA', 'Losses without default'],
      ['cp-pit', '<path d="M8 22 H40 M80 22 H112" stroke="currentColor" stroke-width="6"/><path d="M40 22 V54 H80 V22" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="14" r="7" fill="var(--hero-accent)"/>', 'Pitfalls', 'Where tests go wrong'],
    ],
    secs: [
      ['cp-theory', '0. Theory', 'One risk, two faces', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Current exposure</b><p>max(market value, 0): replacement cost today.</p></div>
<div><b>Peak exposure</b><p>High quantile at a future date.</p></div>
<div><b>Expected exposure EE</b><p>Average at a future date.</p></div>
<div><b>EPE</b><p>Average of EE over time.</p></div>
<div><b>α</b><p>Factor (1.4 by regulation) for dependence and concentration.</p></div>
<div><b>Stress loss</b><p>Stressed minus normal value.</p></div>
<div><b>Risk as credit risk</b><p>Hold until default, allow for loss.</p></div>
<div><b>Risk as market risk</b><p>Value and hedge every day (CVA).</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>After the near-collapse of the hedge fund LTCM in 1998 a group of large banks demanded better stress tests of counterparty risk; they repeated this in 2005, and regulators in 2011. In March 2021 the fund Archegos cost several banks more than ten billion dollars: its positions had been examined individually, not the fund’s total position at all banks. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: ask twice</h3>
<table class="t"><thead><tr><th></th><th>As credit risk</th><th>As market risk</th></tr></thead><tbody>
<tr><td>Question</td><td>What if the counterparty fails?</td><td>What if its spread widens?</td></tr>
<tr><td>Measure</td><td>current exposure, EPE, expected loss</td><td>CVA, VaR of CVA</td></tr>
<tr><td>Management</td><td>limits, margin, at conclusion of the trade</td><td>dynamic hedging</td></tr>
<tr><td>Blind spot</td><td>value fluctuations of CVA</td><td>sudden default that cannot be hedged</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Scenarios are instantaneous.</b> Margin payments and position changes during the crisis are not considered.</p>
<p><b>2. Exposure and default are treated as independent in the formula.</b> The scenario must supply the dependence.</p>
<p><b>3. Historical relations between factors remain.</b> Precisely in a crisis they break.</p>
</div>`],
      ['cp-cur', '1. Current exposure', 'What if, today?', T`
<viz vizCur>`],
      ['cp-el', '2. Stressed expected loss', 'As with loans', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Loans</span>$$EL = \sum_i p_i\,ead_i\,lgd_i$$</div><div class="fcard"><span class="flabel">Derivatives</span>$$EL = \sum_i p_i\,(\alpha\,epe_i)\,lgd_i$$</div><div class="fcard"><span class="flabel">Stress loss</span>$$SL = EL^s - EL$$</div></div>
<viz vizEl>
<p>Advantage: expected losses can be added over all counterparties and to those of the loan book. What should be stressed? Default probabilities through macroeconomic models; EPE through instantaneous changes in market variables before the simulation.</p>`],
      ['cp-cva', '3. Stressed CVA', 'Losses without default', T`
<viz vizCva>
<viz vizAgg>
<p>Formula of CVA: <a href="#/frm2cr/cva">CVA</a>. With DVA one adds that the counterparty has not failed before: BCVA depends on both spreads, and the stress must decide about the joint movement.</p>`],
      ['cp-pit', '4. Pitfalls', 'Where tests go wrong', T`
<viz vizPit>
<ul><li>Not aggregating counterparty stress with loan and trading book.</li><li>Using delta sensitivities although exposure is non-linear: particularly at the money, max(·, 0) has a kink.</li><li>Relying on one view only (credit or market).</li><li>Too many results: thousands of numbers without a summary help nobody.</li></ul>
<p>General rules: <a href="#/frm1vrm/stress">Stress testing (Part I)</a>.</p>`],
      ['cp-prac', 'In practice', 'Quarterly counterparty stress test', T`
<ol class="steps">
<li><b>Choose scenarios</b><span class="who">risk committee</span><p>Shares −25%; rates +200 bp; oil −40%; a large bank fails.</p></li>
<li><b>Translate</b><span class="who">economists</span><p>Spreads by rating and sector, volatility, currencies.</p></li>
<li><b>Revalue fully</b><span class="who">system</span><p>All netting sets, no approximation.</p></li>
<li><b>Current exposure</b><span class="who">risk controller</span><p>List of the twenty largest increases.</p></li>
<li><b>Expected loss and CVA</b><span class="who">system</span><p>Both measures per counterparty and in total.</p></li>
<li><b>Look for wrong-way risk</b><span class="who">credit analyst</span><p>Fund with 85 million more exposure is rated B.</p></li>
<li><b>Combine with trading</b><span class="who">risk controller</span><p>Gain of 40 becomes 24 million.</p></li>
<li><b>Act</b><span class="who">risk committee</span><p>Higher initial margin for the fund, lower limit.</p></li>
</ol>`],
    ],
    viz: { vizCur, vizEl, vizCva, vizAgg, vizPit },
    qa: [
      ['Explain the treatment of counterparty risk as credit risk and as market risk.', 'As credit risk one considers the loss on default, sets limits and takes margin when concluding trades, and holds capital similar to loans. As market risk one values the risk as CVA, which changes daily with spreads and market prices and can be hedged dynamically. Each view alone is blind: the first to value fluctuations, the second to sudden default. Banks need both.', ['default versus valuation', 'limits versus hedging', 'both']],
      ['How does one stress current exposure, and what are the weaknesses?', 'One revalues each counterparty’s portfolio in the scenario, deducts margin and lists the largest exposures. The method is simple and shows where problems could arise. Weaknesses: exposures cannot be added in a meaningful way because credit quality is missing; wrong-way risk is not visible directly; only today is considered, not the development of exposure.', ['revaluation', 'no credit quality', 'not additive']],
      ['Describe a stress test of expected loss for loans and derivatives.', 'For loans expected loss is the sum of default probability, exposure at default and loss given default; the default probabilities and LGDs are stressed. For derivatives exposure at default is α times EPE, which also depends on market variables. The stress loss is stressed minus unstressed expected loss. Results for both books can be added.', ['PD, LGD', 'α · EPE', 'difference']],
      ['How is CVA stressed and which role does DVA play?', 'One inserts stressed spreads and stressed exposure profiles into the CVA formula and sums the differences over all counterparties. With bilateral CVA one’s own default is considered; in a crisis one’s own spread rises, DVA increases and reduces the loss. This benefit is hard to realise, and regulators do not recognise it, so the result should be shown with and without DVA.', ['stressed spreads and EE', 'sum of differences', 'DVA as an offset']],
      ['Name common pitfalls.', 'Counterparty stress is not combined with loan and trading book stress, so gains against failing counterparties are counted. Linear sensitivities are used though exposure is non-linear. Measures that cannot be added are added. Credit and market variables are not stressed consistently. Finally so many results are produced that the important ones are overlooked.', ['no aggregation', 'delta', 'inconsistency']],
    ],
    probs: [
      ['Current exposure (2 points)', 'Fund: value 12 million, margin 14 million. In the scenario the value rises by 85. Stressed exposure without further margin?', [
        ['Exposure', T`$$12 + 85 - 14 = 83\ \text{million}$$`]]],
      ['Stressed expected loss of loans (3 points)', 'Loans: 800 million, PD 1%, LGD 45%; 500 million, PD 2%, LGD 35%. Stress: PD times 2.5, LGD +10 points. Stress loss?', [
        ['EL', T`$$3.60 + 3.50 = 7.10$$`],
        ['Stressed', T`$$800\cdot 0.025\cdot 0.55 + 500\cdot 0.05\cdot 0.45 = 11.00 + 11.25 = 22.25$$`],
        ['Loss', T`$$15.15\ \text{million}$$`]]],
      ['Derivatives (3 points)', 'EPE 25 million, PD 3%, LGD 60%, α = 1.4. Stress: PD times 2.5, LGD +10 points, EPE times 1.8. EL and stress loss?', [
        ['EL', T`$$0.03\cdot 0.6\cdot 35 = 0.63$$`],
        ['Stressed', T`$$0.075\cdot 0.7\cdot 1.4\cdot 45 = 3.31$$`],
        ['Loss', T`$$2.68\ \text{million}$$`]]],
      ['CVA (2 points)', 'EPE 14 million, five years, spread 350 bp. Approximation of CVA (undiscounted)? With doubled spread and EPE times 1.4?', [
        ['CVA', T`$$14\cdot 0.035\cdot 5 = 2.45$$`],
        ['Stressed', T`$$19.6\cdot 0.07\cdot 5 = 6.86;\quad \text{loss } 4.4\ \text{(rough)}$$`]]],
      ['Aggregation (2 points)', 'In a crash the trading book gains 40 million; half of it is owed by a fund that fails with probability 20% (LGD 60%). CVA loss after hedging 9.8. Total?', [
        ['Default', T`$$20\cdot 0.2\cdot 0.6 = 2.4$$`],
        ['Total', T`$$40 - 9.8 - 2.4 = 27.8\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Lomnica tests a crash in shares of 25%. The trading book reports a gain of 60 million, of which 45 million from puts bought from fund Vetra. Vetra has posted 10 million in margin. The credit department separately reports a stressed current exposure to all counterparties of 210 million “in total”. The exposure to Vetra was calculated from delta. Bank Lomnica’s own spread would also double.</p>',
    mcq: [
      ['Case: the gain of 60 million is doubtful because:', ['most of it is owed by a fund that probably suffers heavily itself in this scenario', 'puts do not gain in a crash', 'gains are taxed', 'margin is deducted twice'], 0, 'This is wrong-way risk which appears only when both reports are combined.'],
      ['Case: the total of 210 million is of little use since:', ['exposures to counterparties of differing quality are added', 'it is too small', 'current exposure can be negative', 'it contains DVA'], 0, 'Expected loss or CVA would weight them by credit quality.'],
      ['Case: calculating the exposure to Vetra from delta leads to:', ['an underestimate, as a bought put gains more than delta indicates', 'an overestimate', 'the exact result', 'a negative exposure'], 0, 'Gamma of the put is positive.'],
      ['Case: the doubling of Lomnica’s own spread:', ['raises DVA and reduces the BCVA loss on paper', 'reduces DVA', 'raises CVA', 'raises exposure to Vetra'], 0, 'The effect should be shown separately as it cannot be realised easily.'],
      ['Expected positive exposure is:', ['the average of expected exposure over time', 'the highest value of a contract', 'the current market value', 'the 99th percentile'], 0, 'The percentile is called peak exposure.'],
      ['For expected loss of derivatives, exposure at default is taken as:', ['α · EPE', 'notional', 'current exposure', 'CVA'], 0, 'With α = 1.4 or a bank’s own estimate of at least 1.2.'],
      ['A PD stress alone for derivatives neglects that:', ['market movements change exposure at the same time', 'LGD is zero', 'loans exist', 'EPE is constant'], 0, 'With loans EAD hardly depends on the scenario, with derivatives it does.'],
      ['Treating counterparty risk only as credit risk, a bank overlooks:', ['fluctuations in value of CVA', 'defaults', 'limits', 'margin'], 0, 'In the crisis these valuation losses were greater than losses from defaults.'],
      ['The number of results in counterparty stress tests is large because:', ['every counterparty, the total, several measures and both views must be examined', 'there are many share prices', 'margin is paid daily', 'the regulator demands 1,000 scenarios'], 0, 'A summary with clear priorities is therefore part of the task.'],
      ['Stress loss on CVA is:', ['the sum of stressed CVA minus the sum of current CVA', 'stressed CVA alone', 'CVA times α', 'DVA minus CVA'], 0, 'Current CVA has already been taken into account in the balance sheet.'],
      ['Which measures can sensibly be added across counterparties?', ['Expected loss and CVA', 'Current exposure', 'Peak exposure', 'Notional'], 0, 'They are weighted by default probability and thus expressed in expected money.'],
      ['An advantage of stressing current exposure is:', ['that it is simple and points directly to problem counterparties', 'that it includes default probabilities', 'that it considers the future', 'that it needs no revaluation'], 0, 'It is a good start, but should be followed by further measures.'],
    ],
    sum: {
      formulas: [['current exposure', T`$\max(V,0)$`, ''], ['EL loans', T`$\sum p\cdot ead\cdot lgd$`, ''], ['EL derivatives', T`$\sum p\cdot\alpha\,epe\cdot lgd$`, 'α = 1.4'], ['stress loss CVA', T`$\sum(CVA^s-CVA)$`, '']],
      mistakes: [['Crash gains taken at face value.', 'Who owes them?'], ['Delta for large movements.', 'Full revaluation.'], ['Only one view.', 'Credit and market.'], ['Sum of current exposures.', 'No credit quality.']],
      terms: [['peak exposure', 'high quantile'], ['aggregation', 'combining results'], ['Archegos', 'family office that failed in 2021'], ['idiosyncratic default', 'of a single company'], ['VaR of CVA', 'quantile of value changes of CVA']],
      goals: [['Exposure measures, two views', '<a href="#cp-cur">Part 1</a>, T1, T2, P1'], ['Stressed expected loss', '<a href="#cp-el">Part 2</a>, T3, P2, P3'], ['Stressed CVA, DVA', '<a href="#cp-cva">Part 3</a>, T4, P4, P5'], ['Pitfalls', '<a href="#cp-pit">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/cva">CVA</a>. Next: <a href="#/frm2cr/scoring">Credit Scoring and Retail Credit Risk</a>.',
    },
    defs: { CVA: ['Credit value adjustment', 'n: counterparty, s: stressed.'], EL: ['Expected loss', ''], SL: ['Stress loss', ''], p: ['Default probability', ''], ead: ['Exposure at default', ''], epe: ['Expected positive exposure', ''], lgd: ['Loss given default', ''], a: ['Factor alpha', '1.4 by regulation.'] },
    symbols: [['CVA_n', 'CVA'], ['CVA', 'CVA'], ['EL', 'EL'], ['SL', 'SL'], ['p_i', 'p'], ['ead_i', 'ead'], ['epe_i', 'epe'], ['lgd_i', 'lgd'], [T`\alpha`, 'a']],
    terms: [['netting set', 'Contracts that may be offset legally.'], ['wrong-way risk', 'Exposure rises when the counterparty weakens.'], ['delta', 'Change in value per unit of price change.']],
  });
})();
