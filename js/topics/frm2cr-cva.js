/* FRM Part II · Credit Risk · CVA
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const prof = (T0, v) => t => 0.399 * v * Math.sqrt(t) * (T0 - t); // EE of a swap, % of notional
  const cvaf = (g, s, L, T0, r = 0.03, m = 4) => { let c = 0, an = 0; const n = T0 * m, h = s / L; for (let i = 1; i <= n; i++) { const a = (i - 1) / m, b = i / m, D = Math.exp(-r * (a + b) / 2); c += L * (g(a) + g(b)) / 2 * D * (Math.exp(-h * a) - Math.exp(-h * b)); an += Math.exp(-r * b) / m; } return [c, an]; };
  function vizCva(root) {
    const f = frame(root, 'Calculating CVA', 'Interest rate swap, notional 100 million, discounting at 3%.');
    const s = slider(f.ctr, { label: 'CDS spread of the counterparty (bp)', min: 10, max: 2000, step: 10, value: 250, format: n0 }, upd);
    const L = slider(f.ctr, { label: 'Loss given default (assumed)', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const T0 = slider(f.ctr, { label: 'Maturity in years', min: 1, max: 15, step: 1, value: 5, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of rates (bp a year)', min: 20, max: 200, step: 10, value: 90, format: n0 }, upd);
    function upd() {
      const t = T0.value, g = prof(t, v.value / 100), [c, an] = cvaf(g, s.value / 1e4, L.value, t), h = s.value / 1e4 / L.value, X = linspace(0, t, 60), epe = mean(X.map(g)), rows = [];
      for (let i = 1; i <= Math.min(t, 5); i++) { const e = g(i - 0.5), p = Math.exp(-h * (i - 1)) - Math.exp(-h * i), D = Math.exp(-0.03 * (i - 0.5)); rows.push([String(i), n2(e), n4(D), p2(p), n0(e * D * p * L.value * 1e3)]); }
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 150, x: { domain: [0, t], label: 'Years', format: n0 }, y: { domain: [0, Math.max(...X.map(g)) * 1.1], label: 'EE (million)', format: n1 }, series: [{ type: 'area', data: X.map(x => [x, g(x)]), color: C1 }] });
      f.plot.querySelector('.b').innerHTML = table(['Year', 'EE (mid-year)', 'Discount factor', 'Default in the year', 'CVA (thousand)'], rows);
      f.out.innerHTML = `<span>CVA: <b>${n0(c * 1e3)} thousand</b></span><span>As a running spread: <b>${n2(c / 100 / an * 1e4)} bp</b> a year</span><span>Rule of thumb EPE · spread: ${n2(epe * s.value / 100)} bp</span>`;
      explain(f.calc, [
        ['For each period: loss given default × exposure × discount factor × probability of default in it. (Table yearly, the total quarterly.)', T`CVA = LGD\sum_i EE(t_i)\,DF(t_i)\,PD(t_{i-1},t_i) = ${F(c * 1e3, 0)}`],
        ['Default probability from the spread:', T`PD(0,t) = 1 - e^{-s\,t/LGD};\quad s/LGD = ${F(s.value / 1e4, 4)}/${F(L.value, 2)} = ${P(h, 2)}`],
        ['As an annual premium: divide by the annuity factor.', T`\frac{${F(c, 3)}}{100\cdot ${F(an, 2)}} = ${F(c / 100 / an * 1e4, 2)}\ \text{bp}`],
      ]);
    }
    upd();
  }

  function vizSen(root) {
    const f = frame(root, 'CVA, spread and recovery', 'Five-year swap, notional 100 million.');
    const L = slider(f.ctr, { label: 'LGD assumed when calculating default probabilities', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const La = slider(f.ctr, { label: 'LGD really expected for the derivative claim', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'CDS spread (bp)', min: 10, max: 5000, step: 10, value: 250, format: n0 }, upd);
    function upd() {
      const g = prof(5, 0.9), c = x => cvaf(g, x / 1e4, L.value, 5)[0] * La.value / L.value * 1e3, X = linspace(0, 5000, 50), mx = Math.max(...X.map(c));
      draw(f.plot, { height: 190, x: { domain: [0, 5000], label: 'CDS spread (bp)', format: n0 }, y: { domain: [0, mx * 1.1], label: 'CVA (thousand)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, c(x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, c(s.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>CVA: <b>${n0(c(s.value))} thousand</b></span><span>per additional bp: <b>${n2(c(s.value + 1) - c(s.value))}</b></span>`;
      explain(f.calc, [
        ['If both LGDs are equal they almost cancel out: a lower LGD means a higher default probability with the same spread.', T`CVA\approx EPE\cdot s\cdot T\ \text{(contains no LGD)}`],
        ['If the claim has a better rank than the bonds underlying the CDS, the ratio of the two LGDs remains:', T`${F(La.value, 2)}/${F(L.value, 2)} = ${F(La.value / L.value, 2)}`],
        ['With a very high spread the curve flattens: default soon, at a time when exposure is still small.', null],
      ]);
    }
    upd();
  }

  function vizBcva(root) {
    const f = frame(root, 'Bilateral: CVA and DVA', 'Five-year swap, 100 million, LGD 60% on both sides.');
    const a = slider(f.ctr, { label: 'Spread of the counterparty (bp)', min: 0, max: 1500, step: 10, value: 250, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Own spread (bp)', min: 0, max: 1500, step: 10, value: 100, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Drift: NEE relative to EE', min: 0.2, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const g = prof(5, 0.9), n = 20; let c = 0, d = 0, cu = 0, du = 0; const hc = a.value / 1e4 / 0.6, ho = b.value / 1e4 / 0.6; for (let i = 1; i <= n; i++) { const x = (i - 1) / 4, y = i / 4, e = (g(x) + g(y)) / 2 * Math.exp(-0.03 * (x + y) / 2) * 0.6, pc = Math.exp(-hc * x) - Math.exp(-hc * y), po = Math.exp(-ho * x) - Math.exp(-ho * y); cu += e * pc; du += e * m.value * po; c += e * pc * Math.exp(-ho * x); d += e * m.value * po * Math.exp(-hc * x); }
      const w = Math.max(cu, du, 1e-6), an = cvaf(g, 0.01, 0.6, 5)[1], B = -c + d;
      f.plot.innerHTML = bars([{ label: 'CVA unilateral', off: 0, w: 100 * cu / w, color: MUTED, text: n0(cu * 1e3) }, { label: 'CVA (we survive)', off: 0, w: 100 * c / w, color: C2, text: n0(c * 1e3) }, { label: 'DVA unilateral', off: 0, w: 100 * du / w, color: MUTED, text: n0(du * 1e3) }, { label: 'DVA (other survives)', off: 0, w: 100 * d / w, color: C1, text: n0(d * 1e3) }]);
      f.out.innerHTML = `<span>BCVA: <b>${s0(B * 1e3)} thousand</b></span><span>as a spread: <b>${s2(B / 100 / an * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['From our point of view: the counterparty’s default is a cost, ours a benefit.', T`BCVA = -CVA + DVA = -${F(c * 1e3, 0)} + ${F(d * 1e3, 0)} = ${F(B * 1e3, 0)}`],
        ['As a spread, with average exposures:', T`\approx -EPE\cdot s_C + ENE\cdot s_P`],
        ['Strange consequence: if our own credit quality deteriorates, we make a profit on paper. Accounting (IFRS 13) demands DVA; for regulatory capital it is deducted. Many traders regard it as a funding benefit instead.', null],
      ]);
    }
    upd();
  }

  function vizInc(root) {
    const f = frame(root, 'Incremental CVA', 'An additional swap with an existing customer (spread 250 bp, five years).');
    const a = slider(f.ctr, { label: 'Existing portfolio: size (volatility)', min: 0, max: 5, step: 0.1, value: 2, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'New swap: size', min: 0.1, max: 3, step: 0.1, value: 0.9, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of values', min: -1, max: 1, step: 0.05, value: 0.2, format: s2 }, upd);
    function upd() {
      const C = v => cvaf(prof(5, v), 0.025, 0.6, 5)[0] * 1e3, tot = Math.sqrt(Math.max(0, a.value ** 2 + b.value ** 2 + 2 * r.value * a.value * b.value)), A = C(a.value), B = C(b.value), S = C(tot), inc = S - A, mar = tot > 1e-9 ? S * (b.value ** 2 + r.value * a.value * b.value) / tot ** 2 : 0, m = Math.max(A + B, S, 1);
      f.plot.innerHTML = bars([{ label: 'Existing portfolio', off: 0, w: 100 * A / m, color: MUTED, text: n0(A) }, { label: 'New swap alone', off: 0, w: 100 * B / m, color: C4, text: n0(B) }, { label: 'Together', off: 0, w: 100 * S / m, color: C1, text: n0(S) }]);
      f.out.innerHTML = `<span>Incremental CVA: <b>${s0(inc)} thousand</b></span><span>Marginal CVA (share in total): <b>${s0(mar)}</b></span><span>Alone: ${n0(B)}</span>`;
      explain(f.calc, [
        ['Incremental: difference with and without the new contract. This is the price for the customer:', T`${F(S, 0)} - ${F(A, 0)} = ${F(inc, 0)}`],
        ['Marginal: distributes the total among contracts afterwards so that the shares add up; does not depend on their order.', T`CVA\cdot\frac{\sigma_i^2 + \rho\sigma_i\sigma_j}{\sigma^2} = ${F(mar, 0)}`],
        ['With negative correlation a new contract may have negative incremental CVA: the customer deserves a better price.', null],
      ]);
    }
    upd();
  }

  function vizWwr(root) {
    const f = frame(root, 'Wrong-way risk: correlation of value and default', 'Value and default driven by two correlated normal variables.');
    const r = slider(f.ctr, { label: 'Correlation (positive = wrong way)', min: -0.9, max: 0.9, step: 0.05, value: 0.4, format: s2 }, upd);
    const p = slider(f.ctr, { label: 'Default probability', min: 0.002, max: 0.2, step: 0.002, value: 0.02, format: p1 }, upd);
    function upd() {
      let k = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (k + b) / 2; if (N(m) < p.value) k = m; else b = m; } const EE = (m, s) => s < 1e-9 ? Math.max(0, m) : m * N(m / s) + s * phi(m / s), g = rr => { let s = 0; const n = 200, lo = k - 5; for (let i = 0; i < n; i++) { const x = lo + 5 * (i + 0.5) / n; s += phi(x) * EE(-rr * x * 6, 6 * Math.sqrt(1 - rr * rr)) * 5 / n; } return s / p.value; }, X = linspace(-0.9, 0.9, 40), e = g(r.value), e0 = 6 * 0.39894;
      draw(f.plot, { height: 200, x: { domain: [-0.9, 0.9], label: 'Correlation', format: s1 }, y: { domain: [0, g(0.9) * 1.05], label: 'EE given default (million)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'hline', value: e0, color: MUTED }, { type: 'points', data: [[r.value, e]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>EE given default: <b>${n2(e)}</b> instead of ${n2(e0)} million</span><span>Factor for CVA: <b>${n2(e / e0)}</b></span>`;
      explain(f.calc, [
        ['With wrong-way risk the exposure <em>conditional on default</em> replaces the ordinary one:', T`CVA = LGD\sum EE(t_i\,|\,\tau = t_i)\,DF\,PD`],
        ['The better the counterparty, the greater the effect: if such a company fails, something extreme must have happened.', null],
      ]);
    }
    upd();
  }

  function vizLab(root) {
    caseLab(root, 'Wrong way or right way?', 'Always from the bank’s point of view.', [
      ['The bank bought a put on shares of the counterparty from this counterparty.', 0, 'Wrong-way (specific)', 'The put becomes valuable exactly when the seller fails.'],
      ['An airline hedges against rising fuel prices with the bank; the bank gains when oil falls.', 1, 'Right-way', 'Falling oil prices help the airline: when the bank has claims, the airline is healthy.'],
      ['An oil producer sells oil forward to the bank; the bank gains when oil rises.', 1, 'Right-way', 'High oil prices strengthen the producer when it owes money.'],
      ['The bank receives dollars from a bank in an emerging country against local currency.', 0, 'Wrong-way', 'On a crisis of that country the currency falls, the claim rises and the partner weakens.'],
      ['Protection bought on a country’s bonds from a bank in the same country.', 0, 'Wrong-way', 'State and domestic banks usually get into difficulty together.'],
      ['A company posts its own bonds as margin.', 0, 'Wrong-way (collateral)', 'On default the collateral is worth as little as the claim.'],
      ['The bank receives fixed from a cyclical company; the bank gains when rates fall.', 0, 'Wrong-way (general)', 'Rates tend to fall in recessions when more companies fail.'],
    ], ['Wrong-way', 'Right-way']);
  }

  KT.chapter({
    id: 'frm2cr/cva', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 13',
    title: 'CVA',
    lead: 'What does it cost that the other side might not pay? A single number, the credit value adjustment, answers this question. It combines exposure, default probability and loss given default, can be converted into basis points, and can become dangerously wrong when these quantities move together.',
    tex: T`CVA = LGD\sum_i \htmlClass{c-beta}{EE(t_i)}\,DF(t_i)\,\htmlClass{c-prem}{PD(t_{i-1},t_i)}`,
    legend: [['c-beta', 'what would be lost'], ['c-prem', 'how likely in this period']],
    story: [
      ['va-cva', '<path d="M10 54 C24 14 44 10 62 20 C84 32 100 46 110 54 Z" fill="currentColor" opacity=".6"/><path d="M24 54 V22 M42 54 V14 M60 54 V20 M78 54 V31 M96 54 V45" stroke="var(--hero-accent)" stroke-width="5"/>', 'CVA formula', 'Period after period'],
      ['va-dva', '<path d="M60 10 V56 M24 18 H96" stroke="currentColor" stroke-width="5"/><path d="M12 38 L24 18 L36 38 Z" fill="currentColor"/><path d="M84 38 L96 18 L108 38 Z" fill="var(--hero-accent)"/>', 'DVA', 'We may fail as well'],
      ['va-inc', '<rect x="14" y="24" width="50" height="30" fill="currentColor"/><rect x="66" y="38" width="20" height="16" fill="var(--hero-accent)"/><path d="M98 32 V56 M86 20 H110" stroke="currentColor" stroke-width="0"/><path d="M76 14 V30 M68 22 H84" stroke="var(--hero-accent)" stroke-width="5"/>', 'Incremental CVA', 'The price of one more contract'],
      ['va-wwr', '<path d="M12 50 L104 14" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 54 C40 50 74 40 104 24" stroke="currentColor" stroke-width="5" fill="none"/><path d="M92 8 L108 12 L100 26" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Wrong-way risk', 'Two evils at once'],
    ],
    secs: [
      ['va-theory', '0. Theory', 'Price of a possible default', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>CVA</b><p>Present value of the expected loss from default of the counterparty.</p></div>
<div><b>DVA</b><p>The same from the counterparty’s point of view: our default.</p></div>
<div><b>UCVA</b><p>Unilateral: we ourselves cannot fail.</p></div>
<div><b>BCVA</b><p>Bilateral: both may fail; who comes first counts.</p></div>
<div><b>Running spread</b><p>CVA converted into an annual premium.</p></div>
<div><b>Incremental, marginal</b><p>Additional cost of a new contract; share of an existing one.</p></div>
<div><b>Wrong-way risk</b><p>Exposure is high just when default is likely.</p></div>
<div><b>Right-way risk</b><p>The opposite.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first formulas for swaps date from 1994 (Sorensen and Bollier): counterparty risk of a swap is a series of options on swaps. For ten years only a few banks used them. In 2006 accounting standards demanded fair value including credit risk, and in 2011 Basel III added a capital charge for fluctuations of CVA. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: separate, then multiply</h3>
<p>If exposure and default are independent, both can be calculated by different departments and multiplied period by period. This is the reason for the popularity of the formula, and at the same time its weakness.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. No wrong-way risk.</b> Otherwise EE has to be calculated given default.</p>
<p><b>2. Default probabilities are risk-neutral</b>, from CDS or a comparable group. For most customers there is no CDS: the mapping is an estimate.</p>
<p><b>3. Contracts are closed out at risk-free value.</b> In practice the close-out amount may contain the survivor’s CVA itself.</p>
</div>
<p>Pricing is difficult since the claim depends on future values, on the netting set and margin agreement, and thus not on the contract alone: the same swap has a different price for every customer.</p>`],
      ['va-cva', '1. CVA formula', 'Period after period', T`
<viz vizCva>
<viz vizSen>
<h3>Netting and margin</h3>
<p>Both enter via EE: netting through the sum of values per netting set, margin through threshold and margin period of risk (see <a href="#/frm2cr/exposure">Exposure</a>). Netting cannot increase CVA. With zero threshold and ten days CVA typically falls to a fifth or less; initial margin brings it close to zero.</p>`],
      ['va-dva', '2. DVA', 'We may fail as well', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">DVA</span>$$DVA = LGD_P\sum_i NEE(t_i)\,DF(t_i)\,PD_P(t_{i-1},t_i)$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">As a spread</span>$$BCVA\approx -EPE\cdot s_C + ENE\cdot s_P$$</div></div>
<viz vizBcva>
<p>With DVA both sides can agree on a price: what is a cost to one is a benefit to the other. Without DVA two weak parties could not trade with each other.</p>`],
      ['va-inc', '3. Incremental CVA', 'The price of one more contract', T`
<viz vizInc>`],
      ['va-wwr', '4. Wrong-way risk', 'Two evils at once', T`
<viz vizLab>
<viz vizWwr>
<table class="t"><thead><tr><th>Method</th><th>Idea</th><th>Assessment</th></tr></thead><tbody>
<tr><td>Hazard rate</td><td>default intensity correlated with market factors</td><td>easy, but effect is usually too weak</td></tr>
<tr><td>Structural</td><td>value and time of default linked by a copula</td><td>simple; correlation hard to interpret</td></tr>
<tr><td>Parametric</td><td>hazard rate as a function of exposure, calibrated to history or scenarios</td><td>intuitive, few data</td></tr>
<tr><td>Jump</td><td>market jumps on default, for example devaluation of the currency when a state fails</td><td>best for specific wrong-way risk with currencies</td></tr>
</tbody></table>
<h3>Collateral and central counterparties</h3>
<ul><li>Margin helps against gradual wrong-way risk because it follows the value, but not against jumps on default.</li><li>Collateral itself may be wrong-way: a bank’s own bonds, or bonds of its home state.</li><li>CCPs usually do not take the credit quality of the member into account in the margin: members with wrong-way positions bring risks into the default fund that the others bear.</li></ul>`],
      ['va-prac', 'In practice', 'The CVA desk quotes a price', T`
<ol class="steps">
<li><b>Receive the enquiry</b><span class="who">sales</span><p>Five-year swap, 100 million, customer rated BBB−.</p></li>
<li><b>Map the spread</b><span class="who">CVA desk</span><p>No CDS: average of region, sector, rating: 250 bp.</p></li>
<li><b>Simulate exposure</b><span class="who">system</span><p>With and without the new swap.</p></li>
<li><b>Calculate the difference</b><span class="who">system</span><p>114 thousand incremental CVA (first contract with this customer).</p></li>
<li><b>Convert</b><span class="who">CVA desk</span><p>2.5 bp a year on the fixed rate.</p></li>
<li><b>Check wrong-way risk</b><span class="who">risk controller</span><p>Customer cyclical: factor 1.2.</p></li>
<li><b>Hedge</b><span class="who">CVA desk</span><p>Rates with swaps and swaptions, credit with an index CDS.</p></li>
<li><b>Revalue daily</b><span class="who">CVA desk</span><p>Spread +10 bp: loss of 4 thousand.</p></li>
</ol>`],
    ],
    viz: { vizCva, vizSen, vizBcva, vizInc, vizLab, vizWwr },
    qa: [
      ['Define CVA and explain the formula.', 'CVA is the difference between the risk-free value of a portfolio and its value with the possibility of the counterparty’s default. Without wrong-way risk it is the loss given default times the sum over all periods of discounted expected exposure and default probability in that period. Default probabilities come from CDS spreads. It is a price at which counterparty risk can be hedged.', ['risk-free − risky value', 'EE · DF · PD', 'risk-neutral']],
      ['How do spread and recovery influence CVA?', 'CVA rises with the spread, almost proportionally for small spreads, later more slowly because an early default meets a small exposure. Recovery has little influence when the same value is used for deriving default probabilities and for the loss, as both effects compensate. If the derivative claim ranks differently from the bonds, the ratio of the two LGDs matters.', ['nearly proportional', 'recovery cancels', 'ratio of LGDs']],
      ['Explain DVA and BCVA and the controversy.', 'DVA is the expected gain from one’s own default because negative values would not be paid in full. BCVA combines minus CVA and DVA, each weighted with the survival of the other. It makes symmetrical prices possible. Controversial is that a worsening of one’s own credit quality leads to profit that can hardly be realised, except by defaulting. Regulators exclude DVA from capital.', ['own default', 'symmetrical price', 'profit from deterioration']],
      ['Distinguish incremental and marginal CVA.', 'Incremental CVA is the change in CVA when a new contract is added, taking netting into account; it is used for pricing new business and depends on the order. Marginal CVA divides the total among all contracts so that the parts add up, and is used for analysis and allocation. Because of netting both can be much smaller than stand-alone CVA or even negative.', ['difference', 'allocation', 'negative possible']],
      ['What is wrong-way risk and how can it be modelled?', 'It is an unfavourable dependence between exposure and credit quality of the counterparty. General wrong-way risk stems from macroeconomic relations, specific one from the structure of the trade. One replaces EE by exposure conditional on default. Methods: correlated hazard rates, structural copula, parametric relation between intensity and exposure, and jumps on default. The effect is hard to estimate because history offers few cases.', ['conditional exposure', 'general, specific', 'four methods']],
    ],
    probs: [
      ['CVA with two periods (4 points)', 'EE year 1: 3 million, year 2: 4 million; discount factors 0.98 and 0.95; spread 300 bp, LGD 60%. CVA?', [
        ['Hazard rate', T`$$0.03/0.6 = 5\%$$`],
        ['PD', T`$$1 - e^{-0.05} = 4.88\%;\quad e^{-0.05} - e^{-0.10} = 4.64\%$$`],
        ['CVA', T`$$0.6\,(3\cdot 0.98\cdot 0.0488 + 4\cdot 0.95\cdot 0.0464) = 0.192\ \text{million}$$`]]],
      ['Running spread (2 points)', 'CVA 0.192 million, notional 100 million, annuity factor 1.93. Spread? Approximation with EPE of 3.5%?', [
        ['Exact', T`$$\frac{0.192}{100\cdot 1.93} = 9.9\ \text{bp}$$`],
        ['Approximation', T`$$3.5\%\cdot 300 = 10.5\ \text{bp}$$`]]],
      ['BCVA (3 points)', 'EPE 3.5%, ENE 5%, own spread 100 bp, counterparty 300 bp. BCVA as a spread for us? For the counterparty?', [
        ['We', T`$$-3.5\%\cdot 300 + 5\%\cdot 100 = -5.5\ \text{bp}$$`],
        ['Counterparty', '+5.5 bp: symmetrical. We charge 5.5 bp.']]],
      ['Incremental CVA (3 points)', 'CVA of a netting set is proportional to its standard deviation. Portfolio 2, new swap 0.9, correlation 0.2; CVA per unit 127 thousand. Alone and incremental?', [
        ['Alone', T`$$0.9\cdot 127 = 114$$`],
        ['Together', T`$$\sqrt{4 + 0.81 + 0.72} = 2.352$$`],
        ['Incremental', T`$$0.352\cdot 127 = 45\ \text{thousand}$$`]]],
      ['Wrong-way risk with a devaluation (2 points)', 'Forward: we receive 100 million dollars from a state’s bank against local currency at the current rate. On default of the state the currency loses 40% of its value. Exposure on default?', [
        ['Value', T`$$100 - 100\cdot 0.6 = 40\ \text{million dollars}$$`],
        ['Comparison', 'The normal EE would be a few million: a jump model is needed.']]],
    ],
    vignette: '<p><b>Case.</b> Bank Rana calculates CVA for a five-year swap with the shipbuilder Kvist: EPE 2.0% of the notional of 200 million, spread 400 bp, LGD 60%. Rana’s own spread is 120 bp, ENE 2.5%. Kvist offers its own bonds as margin. A second trade is a CDS on Kvist’s largest customer, bought by Rana from Kvist’s parent company. Finally Kvist proposes an additional swap in the opposite direction.</p>',
    mcq: [
      ['Case: CVA of the swap as an approximate running spread is:', ['8 bp', '3 bp', '400 bp', '80 bp'], 0, '2% · 400 bp.'],
      ['Case: BCVA from Rana’s point of view is about:', ['−5 bp', '+5 bp', '−8 bp', '−11 bp'], 0, '−8 + 2.5% · 120 = −5 bp.'],
      ['Case: Kvist’s own bonds as margin are:', ['wrong-way collateral of little value', 'better than cash', 'right-way risk', 'the same as an initial margin in cash'], 0, 'On Kvist’s default both the claim and the bonds lose value.'],
      ['Case: the additional swap in the opposite direction has:', ['negative incremental CVA', 'the same CVA as the first', 'twice the CVA', 'no effect on netting'], 0, 'It offsets the existing exposure, so the customer can get a better price than the market.'],
      ['CVA is defined as:', ['risk-free value minus value including counterparty default risk', 'notional times spread', 'value at risk of exposure', 'the margin held'], 0, 'It is the market price of counterparty risk.'],
      ['When the recovery rate is changed in the same way in all places with the spread unchanged, CVA:', ['hardly changes', 'doubles', 'falls to zero', 'changes proportionally'], 0, 'Higher recovery means a higher implied default probability: both offset.'],
      ['If a bank’s own credit spread widens, its DVA:', ['rises and produces an accounting profit', 'falls', 'remains the same', 'becomes a loss'], 0, 'The bank’s obligations are worth less to its counterparties.'],
      ['Marginal CVA serves to:', ['allocate the total to individual contracts', 'price a new contract', 'measure wrong-way risk', 'calculate the margin'], 0, 'For a new contract incremental CVA is relevant.'],
      ['Which is an example of right-way risk for a bank?', ['An oil producer has sold oil forward to the bank', 'A put on the seller’s own shares', 'CDS on a state bought from a domestic bank', 'Receiving dollars from an emerging market bank'], 0, 'The bank gains when oil rises, which is also good for the producer.'],
      ['Which approach suits specific wrong-way risk with foreign exchange best?', ['A jump (devaluation) on default', 'Independent simulation', 'Constant hazard rate', 'Doubling the recovery'], 0, 'Default of a state is usually accompanied by a sudden fall in the currency.'],
      ['Margin protects least against wrong-way risk:', ['when the value jumps at the moment of default', 'when the value changes slowly', 'when calls are made daily', 'when cash is posted'], 0, 'There is no time to call for margin.'],
      ['Central counterparties are exposed to wrong-way risk since:', ['initial margin usually does not depend on the member’s credit quality or its connection with the position', 'they do not use margin', 'they trade for their own account', 'members cannot default'], 0, 'A bank selling protection on similar banks is an example.'],
    ],
    sum: {
      formulas: [['CVA', T`$LGD\sum EE\cdot DF\cdot PD$`, 'no wrong-way risk'], ['as a spread', T`$\approx EPE\cdot s$`, ''], ['BCVA', T`$\approx -EPE\,s_C+ENE\,s_P$`, 'our view'], ['PD', T`$1-e^{-s t/LGD}$`, 'from CDS']],
      mistakes: [['Higher recovery halves CVA.', 'Default probability rises in return.'], ['Stand-alone CVA as a price.', 'Incremental with netting.'], ['Actual default frequencies.', 'Risk-neutral from spreads.'], ['EE unconditional with wrong-way risk.', 'Conditional on default.']],
      terms: [['annuity factor', 'present value of one unit a year'], ['IFRS 13', 'accounting standard on fair value'], ['netting set', 'contracts that may be offset'], ['devaluation', 'sudden fall of a currency'], ['mapping', 'assigning a comparable spread']],
      goals: [['CVA, spread, sensitivity, netting, margin', '<a href="#va-cva">Part 1</a>, T1, T2, P1, P2'], ['DVA, BCVA', '<a href="#va-dva">Part 2</a>, T3, P3'], ['Incremental and marginal', '<a href="#va-inc">Part 3</a>, T4, P4'], ['Wrong-way risk, collateral, CCPs, models', '<a href="#va-wwr">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/exposure">Future Value and Exposure</a>. Next: <a href="#/frm2cr/cpstress">Stress Testing Counterparty Exposures</a>.',
    },
    defs: { CVA: ['Credit value adjustment', ''], DVA: ['Debt value adjustment', ''], B: ['Bilateral CVA', ''], LGD: ['Loss given default', ''], EE: ['Expected exposure', ''], NEE: ['Negative expected exposure', ''], EPE: ['Average of EE', ''], ENE: ['Average of NEE', ''], DF: ['Discount factor', ''], PD: ['Probability of default in the period', ''], s: ['Credit spread', 'C: counterparty, P: own.'], tau: ['Time of default', ''] },
    symbols: [['CVA', 'CVA'], ['DVA', 'DVA'], ['BCVA', 'B'], ['LGD', 'LGD'], ['LGD_P', 'LGD'], ['EE', 'EE'], ['NEE', 'NEE'], ['EPE', 'EPE'], ['ENE', 'ENE'], ['DF', 'DF'], ['PD', 'PD'], ['PD_P', 'PD'], ['s', 's'], ['s_C', 's'], ['s_P', 's'], [T`\tau`, 'tau']],
    terms: [['CDS', 'Insurance contract against default.'], ['default fund', 'Common reserve of the members of a central counterparty.'], ['swaptions', 'Options on interest rate swaps.']],
  });
})();
