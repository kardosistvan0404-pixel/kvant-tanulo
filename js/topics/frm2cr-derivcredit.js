/* FRM Part II · Credit Risk · Credit Risk in Derivatives
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), qn = p => { let a = -9, b = 9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (N(m) < p) a = m; else b = m; } return (a + b) / 2; };
  function vizCva(root) {
    const f = frame(root, 'CVA and DVA in three periods', 'Present value of the average exposure, in million; annual periods.');
    const L = slider(f.ctr, { label: 'Hazard rate of the counterparty', min: 0, max: 0.2, step: 0.0025, value: 0.02, format: p2 }, upd);
    const B = slider(f.ctr, { label: 'Own hazard rate', min: 0, max: 0.2, step: 0.0025, value: 0.01, format: p2 }, upd);
    const R = slider(f.ctr, { label: 'Recovery (both)', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const V = [1.8, 2.4, 1.5].map((v, i) => slider(f.ctr, { label: `Average claim on the counterparty, year ${i + 1}`, min: 0, max: 10, step: 0.1, value: v, format: n1 }, upd));
    const U = slider(f.ctr, { label: 'Average claim of the counterparty on us (each year)', min: 0, max: 10, step: 0.1, value: 1.2, format: n1 }, upd);
    function upd() {
      const q = (l, i) => Math.exp(-l * i) - Math.exp(-l * (i + 1)), C = V.map((v, i) => (1 - R.value) * q(L.value, i) * v.value), D = V.map((_, i) => (1 - R.value) * q(B.value, i) * U.value), c = C.reduce((a, x) => a + x, 0), d = D.reduce((a, x) => a + x, 0);
      f.plot.innerHTML = table(['Year', 'Default prob.', 'Exposure', 'CVA part', 'DVA part'], C.map((x, i) => [String(i + 1), p2(q(L.value, i)), n1(V[i].value), n4(x), n4(D[i])]));
      f.out.innerHTML = `<span>CVA: <b>${n0(c * 1e6)}</b></span><span>DVA: <b>${n0(d * 1e6)}</b></span><span>Value of the trade changes by <b>${s0((d - c) * 1e6)}</b></span>`;
      explain(f.calc, [
        ['First year:', T`(1 - ${F(R.value, 2)})\cdot ${P(q(L.value, 0), 3)}\cdot ${F(V[0].value, 1)} = ${F(C[0], 4)}`],
        ['Value:', T`f = f_{nd} - CVA + DVA`],
        ['Raise your own hazard rate: DVA grows, a “gain” from getting worse. Banks showed billions of this in 2008 and 2011. It is not recognised in regulatory capital.', null],
      ]);
    }
    upd();
  }

  function vizTri(root) {
    const f = frame(root, 'The downgrade trigger as a spiral', 'A company sold protection without collateral. After a downgrade everybody demands collateral at once.');
    const E = slider(f.ctr, { label: 'Negative value of all contracts (billion)', min: 0, max: 60, step: 1, value: 25, format: n0 }, upd);
    const C = slider(f.ctr, { label: 'Liquid assets (billion)', min: 0, max: 60, step: 1, value: 14, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Collateral demanded per notch (share)', min: 0, max: 0.5, step: 0.05, value: 0.25, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Losses grow by further notch', min: 0, max: 0.4, step: 0.05, value: 0.1, format: p0 }, upd);
    function upd() {
      let c = C.value, e = E.value, paid = 0, fail = 0; const R = []; for (let k = 1; k <= 4; k++) { if (k > 1) e *= 1 + s.value; const need = Math.max(0, e * Math.min(1, g.value * k) - paid), ok = need <= c + 1e-9; if (ok) { c -= need; paid += need; } else if (!fail) fail = k; R.push([`${k}`, n1(e), n1(need), ok ? n1(c) : 'insufficient']); if (!ok) break; }
      f.plot.innerHTML = table(['Notches downgraded', 'Negative value', 'Collateral demanded now', 'Cash remaining'], R, [R.length - 1]);
      f.out.innerHTML = `<span>${fail ? `<b>Payment default after ${fail} ${fail > 1 ? 'notches' : 'notch'}</b>` : 'Four downgrades survived'}</span><span>Collateral posted: <b>${n1(paid)} billion</b></span>`;
      explain(f.calc, [['A single trigger protects the single counterparty. If all have one, they turn a credit problem into a liquidity crisis, and the demand for collateral itself causes the next downgrade. This happened to AIG in September 2008.', null]]);
    }
    upd();
  }

  function vizCop(root) {
    const f = frame(root, 'One-factor Gaussian copula', 'Conditional default probability depending on the economy.');
    const q = slider(f.ctr, { label: 'Cumulative PD up to the horizon', min: 0.005, max: 0.3, step: 0.005, value: 0.05, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation ρ', min: 0, max: 0.9, step: 0.05, value: 0.25, format: n2 }, upd);
    const z = slider(f.ctr, { label: 'State of the economy F', min: -3, max: 3, step: 0.1, value: -2.3, format: s1 }, upd);
    function upd() {
      const g = F0 => N((qn(q.value) - Math.sqrt(r.value) * F0) / Math.sqrt(1 - r.value)), X = linspace(-3, 3, 80);
      draw(f.plot, { height: 200, x: { domain: [-3, 3], label: 'Economy F (negative = bad)', format: n0 }, y: { domain: [0, Math.min(1, Math.max(g(-3) * 1.05, 0.05))], label: 'Default probability given F', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'hline', value: q.value, color: MUTED }, { type: 'points', data: [[z.value, g(z.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Given F: <b>${p1(g(z.value))}</b></span><span>In a normal year (F = 0): <b>${p1(g(0))}</b></span><span>Average: ${p1(q.value)}</span>`;
      explain(f.calc, [
        ['Formula:', T`N\!\left(\frac{${F(qn(q.value), 3)} - ${F(Math.sqrt(r.value), 3)}\cdot ${FP(z.value, 1)}}{${F(Math.sqrt(1 - r.value), 3)}}\right) = ${P(g(z.value), 1)}`],
        ['A typical year has fewer defaults than average, a rare bad one many more. Given F all defaults are independent: this makes the model computable.', null],
      ]);
    }
    upd();
  }

  function vizJoi(root) {
    const f = frame(root, 'Two companies: joint default', 'How often do both fail within the horizon?');
    const a = slider(f.ctr, { label: 'PD of company A', min: 0.005, max: 0.3, step: 0.005, value: 0.05, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'PD of company B', min: 0.005, max: 0.3, step: 0.005, value: 0.05, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Copula correlation', min: 0, max: 0.95, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const J = rr => { const s = Math.sqrt(rr), t = Math.sqrt(1 - rr), x = qn(a.value), y = qn(b.value); let o = 0; for (let i = 0; i < 200; i++) { const F0 = -6 + 12 * (i + 0.5) / 200; o += phi(F0) * 0.06 * N((x - s * F0) / t) * N((y - s * F0) / t); } return o; }, X = linspace(0, 0.95, 38), j = J(r.value), mn = Math.min(a.value, b.value), dc = (j - a.value * b.value) / Math.sqrt(a.value * (1 - a.value) * b.value * (1 - b.value));
      draw(f.plot, { height: 180, x: { domain: [0, 1], label: 'Copula correlation', format: n1 }, y: { domain: [0, mn * 1.05], label: 'Joint default probability', format: p1 }, series: [{ type: 'line', data: X.map(x => [x, J(x)]), color: C1, width: 3 }, { type: 'hline', value: a.value * b.value, color: MUTED }, { type: 'points', data: [[r.value, j]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Both: <b>${p2(j)}</b>, independent ${p2(a.value * b.value)}</span><span>Correlation of default events: <b>${n3(dc)}</b></span>`;
      explain(f.calc, [
        ['Correlation of the events themselves:', T`\frac{${F(j, 5)} - ${F(a.value * b.value, 5)}}{\sqrt{${F(a.value, 3)}\cdot ${F(1 - a.value, 3)}\cdot ${F(b.value, 3)}\cdot ${F(1 - b.value, 3)}}} = ${F(dc, 3)}`],
        ['It is much smaller than the copula correlation: never confuse the two numbers.', null],
      ]);
    }
    upd();
  }

  function vizWwr(root) {
    const f = frame(root, 'Wrong-way risk in figures', 'Exposure in one year, normal with mean zero; it depends on the credit quality of the counterparty.');
    const w = slider(f.ctr, { label: 'Dependence (+ wrong way, − right way)', min: -0.9, max: 0.9, step: 0.05, value: 0.5, format: s2 }, upd);
    const p = slider(f.ctr, { label: 'PD', min: 0.005, max: 0.2, step: 0.005, value: 0.03, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation of the value (million)', min: 1, max: 50, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const c = qn(p.value), G = d => { const t = Math.sqrt(1 - d * d); let o = 0, h = (c + 8) / 300; for (let i = 0; i < 300; i++) { const x = -8 + h * (i + 0.5), m = -d * x; o += phi(x) * h * (m * N(m / t) + t * phi(m / t)); } return s.value * o / p.value; }, e = s.value * phi(0), g = G(w.value), X = linspace(-0.9, 0.9, 40);
      draw(f.plot, { height: 180, x: { domain: [-0.9, 0.9], label: 'Dependence', format: n1 }, y: { domain: [0, G(0.9) * 1.05], label: 'Exposure on default', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, G(x)]), color: C1, width: 3 }, { type: 'hline', value: e, color: MUTED }, { type: 'points', data: [[w.value, g]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Average exposure: <b>${n1(e)}</b>, on default: <b>${n1(g)}</b></span><span>CVA is wrong by a factor of <b>${n1(g / e)}</b> with independence</span>`;
      explain(f.calc, [['Independent:', T`0.399\cdot ${F(s.value, 0)} = ${F(e, 2)}`], ['Conditional on default:', T`E[\max(V,0)\mid\text{default}] = ${F(g, 2)}`], ['Simple practice: multiply exposure by a factor alpha; Basel uses 1.4, banks with own models at least 1.2.', null]]);
    }
    upd();
  }

  function vizCase(root) {
    caseLab(root, 'Right way or wrong way?', 'You are the bank. How are your claim and the partner’s quality related?', [
      ['You buy a put on shares of company X from company X itself.', 0, 'Wrong way (specific)', 'It pays when X is failing.'],
      ['An oil producer sells oil forward to you; the price rises.', 1, 'Right way', 'You have a claim when the producer is earning well.'],
      ['An airline has bought oil forward from you; the price falls.', 1, 'Right way', 'You have a claim when fuel is cheap for the airline.'],
      ['You buy protection on banks from another bank in the same country.', 0, 'Wrong way', 'When banks fail, so does the seller.'],
      ['A bank from an emerging market owes you dollars and receives its own currency.', 0, 'Wrong way', 'If the currency collapses your claim rises and the bank gets into difficulty.'],
      ['A speculative fund with many equal positions sold options to you.', 0, 'Wrong way', 'It has losses on all positions at the same time.'],
    ], ['Wrong-way risk', 'Right-way risk']);
  }

  KT.chapter({
    id: 'frm2cr/derivcredit', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Credit Risk in Derivatives',
    lead: 'With a loan one knows how much is at stake. With a swap one does not: today it may be worth nothing, and in a year ten million. This chapter prices the uncertainty of default into derivatives, shows how defaults come together, and what happens when exposure grows precisely when the partner weakens.',
    tex: T`CVA = \sum_i (1-R)\,\htmlClass{c-beta}{q_i}\,\htmlClass{c-prem}{v_i},\qquad f = f_{nd} - CVA + DVA`,
    legend: [['c-beta', 'risk-neutral default probability of the period'], ['c-prem', 'present value of expected exposure']],
    story: [
      ['dc-cva', '<path d="M10 44 C30 10 60 10 110 44 Z" fill="var(--hero-accent)"/><path d="M10 48 C40 60 80 60 110 48" fill="none" stroke="currentColor" stroke-width="5"/>', 'CVA and DVA', 'A price for two dangers'],
      ['dc-mit', '<path d="M60 6 L100 18 V34 C100 48 78 56 60 60 C42 56 20 48 20 34 V18 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 32 L56 44 L80 20" stroke="var(--hero-accent)" stroke-width="7" fill="none"/>', 'Mitigation', 'Netting, collateral, triggers'],
      ['dc-cor', '<circle cx="46" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="74" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 15 A22 22 0 0 1 60 49 A22 22 0 0 1 60 15" fill="var(--hero-accent)"/>', 'Default correlation', 'Failing together'],
      ['dc-wwr', '<path d="M12 52 L104 12" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 12 L104 52" stroke="currentColor" stroke-width="6"/><path d="M92 44 L106 53 L92 58 Z" fill="currentColor"/>', 'Wrong-way risk', 'More at stake, worse partner'],
    ],
    secs: [
      ['dc-theory', '0. Theory', 'An uncertain claim', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>f with index nd</b><p>Value of the derivative if nobody could default.</p></div>
<div><b>CVA</b><p>Deduction for possible default of the partner.</p></div>
<div><b>DVA</b><p>Addition for possible own default: the partner’s CVA.</p></div>
<div><b>CSA</b><p>Annex to the master agreement governing collateral.</p></div>
<div><b>Downgrade trigger</b><p>Right to collateral or termination after a downgrade.</p></div>
<div><b>Default correlation</b><p>Tendency to fail at about the same time.</p></div>
<div><b>Copula</b><p>Joins times to default via normal variables.</p></div>
<div><b>Conditional independence</b><p>With known F, defaults are independent.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The Gaussian copula for defaults was published by David X. Li in 2000. He had transferred it from actuarial science: widows and widowers tend to die soon after their partner. In 2009 a magazine called his formula “the recipe for disaster”; Li himself had warned of misuse as early as 2005. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: LGD times PD times exposure, period by period</h3>
<p>On default we lose <em>(1 − R) · max(V, 0)</em>. If default and exposure are independent, the average of the product separates into the product of averages. This one condition makes CVA simple and is the first thing to be examined.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Independence of exposure and default.</b> Violated by wrong-way risk.</p>
<p><b>2. Risk-neutral default probabilities.</b> CVA is a price, so they come from spreads, not from history.</p>
<p><b>3. One factor and a constant correlation.</b> Joint extremes are underestimated.</p>
</div>`],
      ['dc-cva', '1. CVA and DVA', 'A price for two dangers', T`
<viz vizCva>
<table class="t"><thead><tr><th>Simple case</th><th>Result</th></tr></thead><tbody>
<tr><td>Bought option without collateral (always positive value)</td><td>value · e<sup>−(yield spread)·T</sup>: discount at the partner’s yield</td></tr>
<tr><td>New trade with an existing partner</td><td>incremental CVA: difference of CVA with and without; may be negative</td></tr>
<tr><td>DVA</td><td>rises when own quality falls; not in regulatory capital</td></tr>
</tbody></table>
<p>In depth, with BCVA and xVA: <a href="#/frm2cr/cva">CVA</a>.</p>`],
      ['dc-mit', '2. Mitigation', 'Netting, collateral, triggers', T`
<table class="t"><thead><tr><th>Instrument</th><th>Effect</th><th>Side effect</th></tr></thead><tbody>
<tr><td>Netting</td><td>one net claim</td><td>needs legal certainty</td></tr>
<tr><td>Collateral (CSA)</td><td>remaining: movement during the margin period of risk</td><td>needs liquidity</td></tr>
<tr><td>Downgrade trigger</td><td>protects the individual</td><td>dangerous when everybody has one</td></tr>
<tr><td>Central clearing</td><td>multilateral netting, default fund</td><td>concentration on one institution</td></tr>
</tbody></table>
<viz vizTri>`],
      ['dc-cor', '3. Default correlation', 'Failing together', T`
<table class="t"><thead><tr><th></th><th>Reduced form</th><th>Structural</th></tr></thead><tbody>
<tr><td>Dependence</td><td>hazard rates move together</td><td>asset values are correlated</td></tr>
<tr><td>Correlation achievable</td><td>low: even with equal hazard rates timing remains random</td><td>any</td></tr>
<tr><td>Calculation</td><td>fast, fits spreads</td><td>slow</td></tr>
</tbody></table>
<viz vizCop>
<viz vizJoi>`],
      ['dc-wwr', '4. Wrong-way risk', 'More at stake, worse partner', T`
<viz vizCase>
<viz vizWwr>
<p>Credit VaR uses the same copula with actual probabilities: <a href="#/frm2cr/creditvar">Credit VaR</a>.</p>`],
      ['dc-prac', 'In practice', 'A new swap goes through the CVA desk', T`
<ol class="steps">
<li><b>Request</b><span class="who">sales</span><p>Seven-year swap with a chemicals company, no collateral.</p></li>
<li><b>Existing trades</b><span class="who">CVA desk</span><p>Two swaps in the opposite direction, netting agreement valid.</p></li>
<li><b>Simulate exposure</b><span class="who">system</span><p>5,000 paths with and without the new swap.</p></li>
<li><b>Default curve</b><span class="who">CVA desk</span><p>No CDS: curve of BBB chemicals.</p></li>
<li><b>Incremental CVA</b><span class="who">CVA desk</span><p>−12,000: the new swap reduces exposure.</p></li>
<li><b>Check wrong-way risk</b><span class="who">credit risk</span><p>Interest rate and chemicals: weak.</p></li>
<li><b>Quote</b><span class="who">sales</span><p>Better price than competitors.</p></li>
<li><b>Hedge</b><span class="who">CVA desk</span><p>Index CDS for the spread, swaps for rates.</p></li>
</ol>`],
    ],
    viz: { vizCva, vizTri, vizCop, vizJoi, vizCase, vizWwr },
    qa: [
      ['Explain how CVA adjusts the value of a derivative.', 'CVA is the expected loss from default of the counterparty, computed with risk-neutral probabilities: for each period loss rate times default probability times present value of expected positive exposure. It is deducted from the default-free value. DVA is the mirror image for one’s own default and is added. Under netting CVA is calculated for the whole portfolio, not trade by trade.', ['sum over periods', 'risk-neutral', 'portfolio level']],
      ['Why is DVA disputed?', 'It rises when one’s own credit quality falls, which leads to a gain in a crisis. This profit could only be realised in one’s own bankruptcy or by buying back at a low price. It is symmetrical in accounting, since it is the partner’s CVA, but it does not absorb losses. Regulators therefore deduct it from capital.', ['gain from deterioration', 'cannot be realised', 'deducted from capital']],
      ['How can downgrade triggers increase risk?', 'A trigger gives a partner collateral when quality falls. If many contracts contain one, all demand cash at the same moment, just when the company can raise none. This causes further downgrades and more demands. Credit risk turns into liquidity risk, as with AIG in 2008. Protection works for the individual, not for all together.', ['simultaneous', 'spiral', 'liquidity']],
      ['Compare reduced-form and structural models of default correlation.', 'In reduced-form models hazard rates are correlated processes. They are simple and fit market spreads, but give only low correlation, because the moment of default remains random even with identical hazard rates. In structural models correlated asset values cross thresholds; correlation can be high, but simulation is slow. The Gaussian copula is a practical compromise.', ['hazard rates', 'asset values', 'attainable correlation']],
      ['Describe the one-factor Gaussian copula and its advantage.', 'Each company’s time to default is mapped percentile by percentile to a normal variable, which is composed of a common factor and an individual part. Given the factor, defaults are independent, and the conditional probability follows from a formula. One then only has to average over a single variable. The weakness is the lack of tail dependence.', ['percentile mapping', 'conditional independence', 'thin joint tail']],
    ],
    probs: [
      ['CVA (4 points)', 'Hazard rate 2%, R = 40%; present value of expected exposure 1.8, 2.4, 1.5 million in years 1 to 3. CVA?', [
        ['Probabilities', T`$$1.980\%,\ 1.941\%,\ 1.902\%$$`],
        ['Parts', T`$$0.0214 + 0.0280 + 0.0171$$`],
        ['CVA', T`$$66{,}500$$`]]],
      ['Conditional probability (3 points)', 'Cumulative PD 5%, ρ = 0.25. Default probability with F = −2.326 and with F = 0? N⁻¹(0.05) = −1.645.', [
        ['Bad', T`$$N\!\left(\frac{-1.645 + 1.163}{0.866}\right) = N(-0.557) = 28.9\%$$`],
        ['Normal', T`$$N(-1.900) = 2.9\%$$`]]],
      ['Netting (2 points)', 'Values +10, −6, +3 million. Exposure without and with netting? Change in CVA with the same PD?', [
        ['Without', T`$$13$$`],
        ['With', T`$$7:\ 46\%\ \text{less}$$`]]],
      ['Bought option (2 points)', 'A two-year option is worth 5.00 without default risk. The seller’s bonds yield 1.5 points more than the risk-free rate. Value?', [
        ['Value', T`$$5\,e^{-0.015\cdot 2} = 4.85$$`]]],
      ['Correlation of events (3 points)', 'Two companies with a PD of 5% each, joint default probability 0.7%. Default correlation?', [
        ['Numerator', T`$$0.0070 - 0.0025 = 0.0045$$`],
        ['Correlation', T`$$\frac{0.0045}{0.05\cdot 0.95} = 0.095$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Zirkon has three swaps with shipping company Meridian: values +12, −5 and +2 million, netting agreement valid, no collateral. Meridian’s hazard rate from spreads is 6%, the historical default rate of its rating 2%. The bank also bought put options on shipping shares from Meridian. Zirkon’s own spread widened by 200 bp this year and the accounts show a DVA gain of 40 million.</p>',
    mcq: [
      ['Case: exposure on the three swaps is:', ['9 million', '14 million', '12 million', '19 million'], 0, '12 − 5 + 2, since netting is enforceable.'],
      ['Case: for CVA one uses:', ['the 6% derived from spreads', 'the 2% from history', 'the average, 4%', 'zero, because of netting'], 0, 'CVA is a price and must be consistent with market prices.'],
      ['Case: the puts on shipping shares are:', ['an example of wrong-way risk', 'right-way risk', 'without counterparty risk', 'a hedge of Meridian’s default'], 0, 'They pay when the industry, and thus Meridian, is in trouble.'],
      ['Case: the DVA gain of 40 million:', ['arises from the bank’s own deterioration and does not count as regulatory capital', 'is cash received', 'shows the improvement of Meridian', 'reduces the bank’s spread'], 0, 'It could only be realised if the bank itself failed.'],
      ['The formula CVA = Σ(1−R)·q·v requires that:', ['default and exposure are independent', 'the exposure is constant', 'recovery is zero', 'collateral has been posted'], 0, 'Otherwise the expectation of the product cannot be split up.'],
      ['The incremental CVA of a new trade may be negative if:', ['it runs opposite to existing trades with the same partner', 'the partner is a state', 'the trade is long', 'DVA is zero'], 0, 'With netting it then lowers total exposure.'],
      ['In a reduced-form model the attainable default correlation is low because:', ['the time of default stays random even when hazard rates move together', 'hazard rates are always constant', 'assets are not correlated', 'it has only one factor'], 0, 'Structural models can achieve higher correlation.'],
      ['Given the factor F in a one-factor copula, defaults are:', ['independent', 'perfectly correlated', 'impossible', 'certain'], 0, 'This makes the distribution of the number of defaults a simple binomial one.'],
      ['In a year with F = 0, conditional PD with ρ > 0 compared with the average PD is:', ['lower', 'equal', 'higher', 'always zero'], 0, 'The average is raised by rare very bad years.'],
      ['Bought options without collateral are valued by:', ['discounting at the seller’s higher yield', 'adding DVA', 'ignoring default', 'doubling the premium'], 0, 'As the value is always positive, the option behaves like a zero-coupon bond of the seller.'],
      ['The correlation between default events compared with the copula correlation is usually:', ['much smaller', 'equal', 'larger', 'negative'], 0, 'With PD 5% and copula correlation 0.3 it is around 0.09.'],
      ['With wrong-way risk ignored, CVA is:', ['underestimated', 'overestimated', 'correct', 'negative'], 0, 'On default exposure is higher than on average.'],
    ],
    sum: {
      formulas: [['CVA', T`$\sum(1-R)q_iv_i$`, ''], ['value', T`$f_{nd}-CVA+DVA$`, ''], ['copula', T`$N\left(\tfrac{N^{-1}(Q)-\sqrt\rho F}{\sqrt{1-\rho}}\right)$`, ''], ['event correlation', T`$\tfrac{P_{AB}-P_AP_B}{\sqrt{P_A(1-P_A)P_B(1-P_B)}}$`, '']],
      mistakes: [['Historical PD in CVA.', 'Risk-neutral.'], ['CVA per trade with netting.', 'Per partner.'], ['Copula correlation = default correlation.', 'Much larger.'], ['DVA is capital.', 'Deducted.']],
      terms: [['CSA', 'credit support annex'], ['BCVA', 'CVA and DVA together'], ['MPoR', 'margin period of risk'], ['alpha', 'multiplier for wrong-way risk'], ['incremental', 'change due to a new trade']],
      goals: [['CVA, DVA', '<a href="#dc-cva">Part 1</a>, T1, T2, P1, P4'], ['Mitigation', '<a href="#dc-mit">Part 2</a>, T3, P3'], ['Default correlation, copula', '<a href="#dc-cor">Part 3</a>, T4, T5, P2, P5'], ['Wrong-way risk', '<a href="#dc-wwr">Part 4</a>']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/creditvar">Credit Value at Risk</a>. Next: <a href="#/frm2cr/creditderiv">Credit Derivatives</a>.',
    },
    defs: { CVA: ['Credit valuation adjustment', ''], DVA: ['Debit valuation adjustment', ''], R: ['Recovery rate', ''], q: ['Default probability in period i', ''], v: ['Present value of expected exposure in period i', ''], f: ['Value with default risk', ''], fnd: ['Value without default risk', ''], F: ['Common factor', ''], rho: ['Copula correlation', ''], Q: ['Cumulative default probability', ''] },
    symbols: [['CVA', 'CVA'], ['DVA', 'DVA'], ['R', 'R'], ['q_i', 'q'], ['v_i', 'v'], ['f', 'f'], [T`f_{nd}`, 'fnd'], ['F', 'F'], [T`\rho`, 'rho'], ['Q', 'Q']],
    terms: [['notch', 'Rating step.'], ['hazard rate', 'Conditional default probability per unit of time.'], ['margin period of risk', 'Time from the last margin payment to closing out.']],
  });
})();
