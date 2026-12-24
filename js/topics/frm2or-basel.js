/* FRM Part II · Operational Risk and Resilience · Capital Regulation Before the Global Financial Crisis
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const qn = q => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (normCdf(c) < q) a = c; else b = c; } return a; };
  const rhoC = p => 0.12 * (1 + Math.exp(-50 * p)), dr = (p, r) => normCdf((qn(p) + Math.sqrt(r) * qn(0.999)) / Math.sqrt(1 - r));
  const bM = p => (0.11852 - 0.05478 * Math.log(p)) ** 2, MA = (p, M) => (1 + (M - 2.5) * bM(p)) / (1 - 1.5 * bM(p));

  function vizB1(root) {
    const f = frame(root, 'Basel I: four drawers for all borrowers', 'Assets in millions.');
    const g = slider(f.ctr, { label: 'Government bonds, OECD (0%)', min: 0, max: 1000, step: 10, value: 300, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Claims on OECD banks (20%)', min: 0, max: 1000, step: 10, value: 200, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Residential mortgages (50%)', min: 0, max: 1000, step: 10, value: 400, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Corporate and consumer loans (100%)', min: 0, max: 1000, step: 10, value: 500, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'Undrawn commitments over 1 year (factor 50%, 100%)', min: 0, max: 1000, step: 10, value: 200, format: n0 }, upd);
    function upd() {
      const P0 = [0, 0.2 * b.value, 0.5 * h.value, c.value, 0.5 * o.value], R = P0.reduce((a, x) => a + x, 0), m = Math.max(...P0, 1);
      f.plot.innerHTML = bars(['Governments', 'Banks', 'Mortgages', 'Companies', 'Commitments'].map((l, i) => ({ label: l, off: 0, w: 100 * P0[i] / m, color: i === 3 ? C2 : C1, text: n0(P0[i]) })));
      f.out.innerHTML = `<span>Risk-weighted assets: <b>${n0(R)}</b></span><span>Capital: <b>${n1(0.08 * R)}</b>, of which at least ${n1(0.04 * R)} tier 1</span>`;
      explain(f.calc, [['', T`0.2\cdot ${b.value} + 0.5\cdot ${h.value} + ${c.value} + 0.5\cdot ${o.value} = ${F(R, 0)};\quad 8\%:\ ${F(0.08 * R, 1)}`], ['A loan to the best company needs as much capital as one to a company close to bankruptcy. The consequence: banks sold the good ones and kept the bad (regulatory arbitrage).', null]]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'Derivatives: netting since 1995', 'Three contracts with the same counterparty; principal 100 each. Add-ons: interest rate 0.5%, currency 5%, shares 8% (remaining maturity 1 to 5 years).');
    const a = slider(f.ctr, { label: 'Value of the interest rate swap', min: -20, max: 20, step: 1, value: 6, format: s0 }, upd);
    const b = slider(f.ctr, { label: 'Value of the currency forward', min: -20, max: 20, step: 1, value: -4, format: s0 }, upd);
    const c = slider(f.ctr, { label: 'Value of the share option', min: 0, max: 20, step: 1, value: 3, format: s0 }, upd);
    function upd() {
      const V = [a.value, b.value, c.value], A = 0.5 + 5 + 8, G = V.reduce((s, x) => s + Math.max(0, x), 0), N = Math.max(0, V.reduce((s, x) => s + x, 0)), r = G > 0 ? N / G : 0, e1 = G + A, e2 = N + (0.4 + 0.6 * r) * A, m = Math.max(e1, 1);
      f.plot.innerHTML = bars([{ label: 'Without netting', off: 0, w: 100 * e1 / m, color: C2, text: n1(e1) }, { label: 'With netting', off: 0, w: 100 * e2 / m, color: C1, text: n1(e2) }]);
      f.out.innerHTML = `<span>Net replacement ratio: <b>${n2(r)}</b></span><span>Saving: <b>${p0(1 - e2 / e1)}</b></span>`;
      explain(f.calc, [['Without: sum of positive values plus add-ons.', T`${F(G, 0)} + ${F(A, 1)} = ${F(e1, 1)}`], ['With: net value, and add-ons reduced by at most 60%.', T`${F(N, 0)} + (0.4 + 0.6\cdot ${F(r, 2)})\cdot ${F(A, 1)} = ${F(e2, 1)}`]]);
    }
    upd();
  }

  function vizIrb(root) {
    const f = frame(root, 'The IRB formula', 'Capital for a corporate loan of 100 as a function of PD.');
    const p = slider(f.ctr, { label: 'PD', min: 0.0005, max: 0.2, step: 0.0005, value: 0.01, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.1, max: 0.9, step: 0.05, value: 0.45, format: p0 }, upd);
    const M = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 5, step: 0.5, value: 2.5, format: n1 }, upd);
    function upd() {
      const K = (x, m) => l.value * (dr(x, rhoC(x)) - x) * MA(x, m), X = linspace(0.0005, 0.2, 100), k = K(p.value, M.value), D = dr(p.value, rhoC(p.value));
      draw(f.plot, { height: 190, x: { domain: [0, 0.2], label: 'PD', format: p0 }, y: { domain: [0, Math.max(0.1, ...X.map(x => K(x, M.value))) * 1.05], label: 'Capital per 100', format: v => n0(v * 100) }, legend: [{ label: 'IRB', color: C1 }, { label: 'Basel I: 8', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, K(x, M.value)]), color: C1, width: 3 }, { type: 'hline', value: 0.08, color: MUTED }, { type: 'points', data: [[p.value, k]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Capital <b>${n2(100 * k)}</b>, RWA <b>${n0(1250 * k)}</b></span><span>Correlation ${n3(rhoC(p.value))}, default rate at 99.9%: ${p1(D)}, maturity factor ${n2(MA(p.value, M.value))}</span>`;
      explain(f.calc, [['Default rate in the worst year of a thousand:', T`\Phi\!\left(\frac{${F(qn(p.value), 3)} + \sqrt{${F(rhoC(p.value), 3)}}\cdot 3.090}{\sqrt{${F(1 - rhoC(p.value), 3)}}}\right) = ${P(D, 1)}`], ['Capital covers only the unexpected part:', T`${F(l.value, 2)}\cdot (${F(D, 4)} - ${F(p.value, 4)})\cdot ${F(MA(p.value, M.value), 3)} = ${P(k, 2)}`]]);
    }
    upd();
  }

  function vizMr(root) {
    const f = frame(root, 'Market risk under the amendment of 1996', '10-day VaR at 99%, last day against average of 60 days times multiplier.');
    const y = slider(f.ctr, { label: 'VaR yesterday (million)', min: 5, max: 200, step: 1, value: 40, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Average VaR of 60 days', min: 5, max: 100, step: 1, value: 30, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Exceedances in 250 days', min: 0, max: 12, step: 1, value: 3, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Specific risk charge', min: 0, max: 60, step: 1, value: 12, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Credit risk-weighted assets', min: 0, max: 5000, step: 50, value: 2000, format: n0 }, upd);
    function upd() {
      const m = 3 + (x.value < 5 ? 0 : x.value >= 10 ? 1 : [0.4, 0.5, 0.65, 0.75, 0.85][x.value - 5]), K = Math.max(y.value, m * a.value) + s.value;
      f.plot.innerHTML = bars([{ label: 'VaR yesterday', off: 0, w: 100 * y.value / 460, color: MUTED, text: n0(y.value) }, { label: `${n2(m)} × average`, off: 0, w: 100 * m * a.value / 460, color: C1, text: n0(m * a.value) }, { label: 'Plus specific risk', off: 0, w: 100 * K / 460, color: C2, text: n0(K) }]);
      f.out.innerHTML = `<span>Market risk capital <b>${n0(K)}</b> = RWA ${n0(12.5 * K)}</span><span>Total capital: <b>${n0(0.08 * c.value + K)}</b></span>`;
      explain(f.calc, [['', T`\max(${y.value},\ ${F(m, 2)}\cdot ${a.value}) + ${s.value} = ${F(K, 1)}`], ['Total:', T`0.08\,(${c.value} + 12.5\cdot ${F(K, 1)}) = ${F(0.08 * c.value + K, 0)}`]]);
    }
    upd();
  }

  function vizOp(root) {
    const f = frame(root, 'Operational risk under Basel II', 'Gross income per year in millions. Business lines: trading (18%), commercial banking (15%), retail (12%).');
    const t0 = slider(f.ctr, { label: 'Trading, last year', min: -200, max: 300, step: 10, value: -50, format: s0 }, upd);
    const c = slider(f.ctr, { label: 'Commercial banking (each year)', min: 0, max: 300, step: 10, value: 100, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Retail (each year)', min: 0, max: 300, step: 10, value: 150, format: n0 }, upd);
    function upd() {
      const Y = [100, 120, t0.value].map(t => [t, c.value, r.value]), g = Y.map(y => y[0] + y[1] + y[2]), pos = g.filter(x => x > 0), bia = pos.length ? 0.15 * pos.reduce((a, b) => a + b, 0) / pos.length : 0, k = Y.map(y => Math.max(0, 0.18 * y[0] + 0.15 * y[1] + 0.12 * y[2])), tsa = (k[0] + k[1] + k[2]) / 3, m = Math.max(bia, tsa, 1);
      f.plot.innerHTML = bars([{ label: 'Basic indicator (15%)', off: 0, w: 100 * bia / m, color: C1, text: n1(bia) }, { label: 'Standardised', off: 0, w: 100 * tsa / m, color: C2, text: n1(tsa) }]);
      f.out.innerHTML = `<span>Difference: <b>${n1(tsa - bia)}</b></span>`;
      explain(f.calc, [['Basic indicator: 15% of the average of positive years only (years with zero or less are omitted in numerator and denominator).', T`0.15\cdot \overline{GI}_{\gt 0} = ${F(bia, 1)}`], ['Standardised: weighted per year, negative years count as zero but remain in the denominator.', T`\frac{${F(k[0], 1)} + ${F(k[1], 1)} + ${F(k[2], 1)}}{3} = ${F(tsa, 1)}`], ['Third way: AMA, own model at 99.9% over one year. No longer permitted since Basel III.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/basel', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 21',
    title: 'Capital Regulation Before the Global Financial Crisis',
    lead: 'In 1974 the small Herstatt Bank in Cologne closed in the middle of the day, and payments across the Atlantic stopped. That is how the Basel Committee came into being. In 1988 it agreed on one page of risk weights. By 2004 this had become a theory book with a formula containing a normal distribution, a correlation and a logarithm. How did we get there, and why did it not help in 2008?',
    tex: T`K = LGD\cdot\left(\htmlClass{c-beta}{DR_{99.9}} - \htmlClass{c-prem}{PD}\right)\cdot MA`,
    legend: [['c-beta', 'default rate in the worst year of 1,000'], ['c-prem', 'expected, covered by price']],
    story: [
      ['bl-one', '<rect x="14" y="10" width="20" height="46" fill="none" stroke="currentColor" stroke-width="4"/><rect x="38" y="10" width="20" height="46" fill="none" stroke="currentColor" stroke-width="4"/><rect x="62" y="10" width="20" height="46" fill="none" stroke="currentColor" stroke-width="4"/><rect x="86" y="10" width="20" height="46" fill="var(--hero-accent)"/>', 'Basel I', '0, 20, 50, 100 percent'],
      ['bl-mar', '<path d="M12 34 L28 18 L42 44 L58 12 L74 50 L90 24 L108 38" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 56 H108" stroke="currentColor" stroke-width="5"/>', 'Market risk', 'Banks’ own models'],
      ['bl-two', '<path d="M26 56 V18 M60 56 V18 M94 56 V18" stroke="currentColor" stroke-width="12"/><path d="M12 12 H108" stroke="var(--hero-accent)" stroke-width="8"/>', 'Basel II', 'Three pillars'],
      ['bl-irb', '<path d="M12 54 C24 24 44 12 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 8 V56 H110" fill="none" stroke="currentColor" stroke-width="5"/>', 'IRB formula', 'Capital from PD and LGD'],
    ],
    secs: [
      ['bl-theory', '0. Theory', 'Why regulate capital at all?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>BCBS</b><p>Basel Committee on Banking Supervision: agrees on standards, countries make law of them.</p></div>
<div><b>Risk-weighted assets (RWA)</b><p>Assets multiplied by risk weights.</p></div>
<div><b>Tier 1</b><p>Core capital: shares, reserves, some preferred shares.</p></div>
<div><b>Tier 2</b><p>Supplementary: subordinated debt, general reserves.</p></div>
<div><b>Credit equivalent amount</b><p>Off-balance-sheet positions converted into a loan.</p></div>
<div><b>Netting</b><p>Positive and negative values with one counterparty are offset.</p></div>
<div><b>IRB</b><p>Internal ratings-based approach.</p></div>
<div><b>Three pillars</b><p>Minimum capital, supervisory review, market discipline.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Bank runs led to central banks as lenders of last resort, these and deposit insurance to moral hazard, and moral hazard to supervision. When Japanese banks with little capital conquered world markets in the 1980s, American and British supervisors demanded equal rules for all. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: capital in proportion to risk</h3>
<p>Before 1988 capital was at most compared with total assets, which made it attractive to hold risky ones. Risk weights were crude but a revolution: for the first time commitments and derivatives also counted.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Diversified bank.</b> Weights and formulas do not depend on the remaining portfolio; concentration is a matter for Pillar 2.</p>
<p><b>2. States do not default in their own currency.</b> Hence weight 0; Greece in 2012 showed limits.</p>
<p><b>3. Banks estimate honestly.</b> Whoever estimates a lower PD needs less capital.</p>
</div>`],
      ['bl-one', '1. Basel I', '0, 20, 50, 100 percent', T`
<viz vizB1>
<p>Two rules of 1988: capital at least 8% of RWA, half of it tier 1.</p>
<table class="t"><thead><tr><th>Off balance sheet</th><th>Conversion factor</th></tr></thead><tbody>
<tr><td>guarantees, acceptances</td><td>100%</td></tr>
<tr><td>commitments over one year, note issuance facilities</td><td>50%</td></tr>
<tr><td>documentary credits (trade)</td><td>20%</td></tr>
<tr><td>commitments up to one year</td><td>0%</td></tr>
</tbody></table>
<h3>Derivatives: current exposure method</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Credit equivalent</span>$$\max(V,0) + a\cdot L$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">With netting (1995)</span>$$\max\Big(\sum V_i, 0\Big) + (0.4 + 0.6\,NRR)\sum a_i L_i$$</div></div>
<table class="t"><thead><tr><th>Add-on factor a</th><th>Interest</th><th>Currency, gold</th><th>Shares</th><th>Precious metals</th><th>Other commodities</th></tr></thead><tbody>
<tr><td>up to 1 year</td><td>0%</td><td>1%</td><td>6%</td><td>7%</td><td>10%</td></tr>
<tr><td>1 to 5 years</td><td>0.5%</td><td>5%</td><td>8%</td><td>7%</td><td>12%</td></tr>
<tr><td>over 5 years</td><td>1.5%</td><td>7.5%</td><td>10%</td><td>8%</td><td>15%</td></tr>
</tbody></table>
<viz vizNet>`],
      ['bl-mar', '2. Market risk', 'Banks’ own models', T`
<p>Amendment of 1996 (in force from 1998): capital for trading positions as well as currencies and commodities of the whole bank. Standardised approach or, revolutionary, the bank’s own VaR.</p>
<viz vizMr>
<ul><li>10 days, 99%, at least one year of data; scaling of one-day VaR permitted;</li><li>multiplier at least 3, up to 4 according to back-testing (<a href="#/frm2mr/backtesting">Backtesting</a>);</li><li>specific risk of the issuer separately;</li><li>qualitative conditions: independent risk control, stress tests, use in daily management.</li></ul>`],
      ['bl-two', '3. Basel II', 'Three pillars', T`
<deal dealPil>
<h3>Three routes for credit risk</h3>
<table class="t"><thead><tr><th></th><th>PD</th><th>LGD</th><th>EAD</th><th>Maturity</th></tr></thead><tbody>
<tr><td>Standardised</td><td colspan="4">weights by external rating: corporates 20, 50, 100, 150%; unrated 100%; states 0 to 150%; retail 75%; mortgages 35%</td></tr>
<tr><td>Foundation IRB</td><td>bank</td><td>45% (75% subordinated)</td><td>rules</td><td>2.5 years</td></tr>
<tr><td>Advanced IRB</td><td>bank</td><td>bank</td><td>bank</td><td>bank</td></tr>
</tbody></table>
<p>For retail there is only one IRB version: the bank estimates PD, LGD, EAD; no maturity adjustment; correlation 15% for mortgages, 4% for revolving, 3 to 16% for others.</p>
<h3>Mitigation of credit risk</h3>
<p>Simple approach: weight of the collateral replaces that of the borrower (at least 20%). Comprehensive approach: increase the exposure, reduce the collateral, by haircuts. Guarantees: substitution of the guarantor, or since 2005 double default: multiply capital by 0.15 + 160·PD of the guarantor.</p>
<h3>Operational risk</h3>
<viz vizOp>`],
      ['bl-irb', '4. IRB formula', 'Capital from PD and LGD', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Default rate at 99.9%</span>$$DR_{99.9} = \Phi\!\left(\frac{\Phi^{-1}(PD) + \sqrt{\rho}\;\Phi^{-1}(0.999)}{\sqrt{1-\rho}}\right)$$</div><div class="fcard"><span class="flabel">Correlation (companies)</span>$$\rho = 0.12\,(1 + e^{-50\,PD})$$</div><div class="fcard"><span class="flabel">RWA</span>$$12.5\cdot EAD\cdot K$$</div><div class="fcard"><span class="flabel">Maturity factor</span>$$MA = \frac{1 + (M-2.5)\,b}{1 - 1.5\,b}$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">with</span>$$b = (0.11852 - 0.05478\ln PD)^2$$</div></div>
<viz vizIrb>
<table class="t"><thead><tr><th>PD</th><th>0.1%</th><th>0.5%</th><th>1%</th><th>1.5%</th><th>2%</th></tr></thead><tbody>
<tr><td>Correlation</td><td>0.234</td><td>0.213</td><td>0.193</td><td>0.177</td><td>0.164</td></tr>
<tr><td>Default rate at 99.9%</td><td>3.4%</td><td>9.8%</td><td>14.0%</td><td>16.9%</td><td>19.0%</td></tr>
</tbody></table>
<p>Why does correlation fall with PD? Weak companies fail for their own reasons, strong ones mainly in a general crisis. More on the model: <a href="#/frm2cr/creditvar">Credit VaR</a>.</p>
<h3>Insurance: Solvency II</h3>
<p>EU, since 2016, also with three pillars. <b>SCR</b>: solvency capital requirement, 99.5% over one year, standard formula or own model; falling below calls for a recovery plan. <b>MCR</b>: minimum, 25 to 45% of the SCR; falling below may cost the licence. Risks: underwriting (life, non-life, health), market, credit, operational.</p>
<p>Next: <a href="#/frm2or/basel3">After the crisis</a>.</p>`],
      ['bl-prac', 'In practice', 'Application for IRB approval', T`
<ol class="steps">
<li><b>Data</b><span class="who">credit</span><p>At least five years for PD, seven for LGD and EAD.</p></li>
<li><b>Rating system</b><span class="who">model team</span><p>At least seven grades for non-defaulted borrowers, one for default.</p></li>
<li><b>Estimate</b><span class="who">model team</span><p>Long-run averages; LGD for a downturn.</p></li>
<li><b>Validate</b><span class="who">validation</span><p>Discriminatory power, calibration.</p></li>
<li><b>Use</b><span class="who">bank</span><p>Three years in lending and limits before approval.</p></li>
<li><b>Compare</b><span class="who">finance</span><p>RWA −22% against the standardised approach.</p></li>
<li><b>Examine</b><span class="who">supervisor</span><p>112 questions; surcharge on LGD for shipping loans.</p></li>
<li><b>Report</b><span class="who">finance</span><p>Quarterly; Pillar 3 annually.</p></li>
</ol>`],
    ],
    deals: { dealPil: { w: 740, h: 180, aria: 'Three pillars of Basel II', nodes: { A: { x: 110, y: 80, label: 'Pillar 1', sub: 'minimum: credit, market, op', kind: 'me', w: 190 }, B: { x: 370, y: 80, label: 'Pillar 2', sub: 'review by the supervisor', kind: 'bank', w: 180 }, C: { x: 630, y: 80, label: 'Pillar 3', sub: 'disclosure', kind: 'mkt', w: 160 } }, edges: [], caption: 'Rules, judgement, market. Pillar 2 covers what Pillar 1 leaves out, for example interest rate risk in the banking book and concentration.' } },
    viz: { vizB1, vizNet, vizIrb, vizMr, vizOp },
    qa: [
      ['Why were the Basel accords introduced and revised?', 'Bank runs, cross-border failures such as Herstatt, and competition between countries with different capital standards led to common rules in 1988. Basel I covered credit risk with crude weights. Growth of derivatives and trading led to netting in 1995 and market risk capital in 1996. Regulatory arbitrage, lack of risk sensitivity and missing operational risk led to Basel II with three pillars.', ['international competition', 'derivatives, trading', 'arbitrage']],
      ['How are capital requirements calculated under Basel I?', 'Assets are multiplied by weights of 0, 20, 50 or 100% by type of borrower. Off-balance-sheet items are converted by credit conversion factors; derivatives count with positive market value plus an add-on. Total capital must be at least 8% of risk-weighted assets, at least half in tier 1. Since 1995 netting reduces exposure through the net replacement ratio.', ['weights', 'conversion', '8% and 4%']],
      ['Compare standardised, foundation and advanced IRB approaches.', 'Standardised weights depend on external ratings and type of borrower. In both IRB approaches capital follows from a one-factor model as LGD times the difference between the 99.9% default rate and PD, times a maturity factor. Under foundation the bank supplies only PD; under advanced also LGD, EAD and maturity. Retail uses its own estimates without a maturity adjustment.', ['external rating', 'PD only', 'all parameters']],
      ['Compare the approaches to operational risk in Basel II.', 'The basic indicator approach takes 15% of average positive gross income over three years. The standardised approach applies 12, 15 or 18% to eight business lines; negative years count as zero. The advanced measurement approach uses the bank’s own model for a one-year 99.9% loss based on internal and external data, scenarios and controls.', ['15%', '12/15/18%', '99.9% model']],
      ['Summarise Solvency II.', 'The EU framework for insurers has three pillars: quantitative requirements, supervision and governance, disclosure. The solvency capital requirement corresponds to a 99.5% one-year VaR, by standard formula or internal model; breaches require a plan. The minimum capital requirement is a lower absolute floor whose breach may lead to withdrawal of the licence. It covers underwriting, market, credit and operational risks.', ['three pillars', 'SCR 99.5%', 'MCR']],
    ],
    probs: [
      ['Basel I (3 points)', 'Governments 300, OECD banks 200, mortgages 400, companies 500, three-year undrawn commitments 200. RWA and capital?', [
        ['RWA', T`$$0 + 40 + 200 + 500 + 100 = 840$$`],
        ['Capital', T`$$67.2\ (\text{tier 1 at least}\ 33.6)$$`]]],
      ['Netting (4 points)', 'Values +6 (interest), −4 (currency), +3 (shares), principal 100 each, add-ons 0.5, 5, 8. Credit equivalent with and without netting? RWA for a bank (20%)?', [
        ['Without', T`$$9 + 13.5 = 22.5$$`],
        ['NRR', T`$$5/9 = 0.556$$`],
        ['With', T`$$5 + (0.4 + 0.333)\cdot 13.5 = 14.9$$`],
        ['RWA', T`$$2.98$$`]]],
      ['IRB (4 points)', 'Corporate loans 200 million, PD 1%, LGD 45%, M 2.5, DR 14.0%, maturity factor 1.26. RWA and capital?', [
        ['K', T`$$0.45\cdot (0.140 - 0.01)\cdot 1.26 = 7.37\%$$`],
        ['Capital', T`$$14.7$$`],
        ['RWA', T`$$184$$`]]],
      ['Market risk (2 points)', 'VaR yesterday 40, average 30, six exceedances (surcharge 0.5), specific risk 12. Capital?', [
        ['Result', T`$$\max(40,\ 3.5\cdot 30) + 12 = 117$$`]]],
      ['Double default (2 points)', 'Loan with K = 7.4%; guarantor with PD 0.1%. Capital with guarantee?', [
        ['Factor', T`$$0.15 + 160\cdot 0.001 = 0.31$$`],
        ['Capital', T`$$2.3\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> It is 2006. Bank Ister has 1,000 million of corporate loans: half to AA companies (PD 0.03%), half to B companies (PD 5%). Under Basel I both need 8%. It considers IRB: for AA it calculates 1.2%, for B 14%. It has gross income of 200, 240 and −30 in the past three years and an average trading VaR of 10 million.</p>',
    mcq: [
      ['Case: under Basel I the bank has an incentive to:', ['sell AA loans and keep B loans', 'sell B loans', 'grant no loans', 'hold more capital'], 0, 'Capital is identical, return on B loans is higher.'],
      ['Case: under IRB total capital for the loans is:', ['76 million', '80 million', '152 million', '40 million'], 0, '500 × 1.2% + 500 × 14% = 6 + 70.'],
      ['Case: capital for operational risk according to the basic indicator approach is:', ['33 million', '20.5 million', '30 million', '22 million'], 0, '15% of (200 + 240)/2; the negative year is left out entirely.'],
      ['Case: minimum market risk capital with four exceedances, without specific risk:', ['30 million', '10 million', '40 million', '34 million'], 0, 'Multiplier 3 up to four exceedances.'],
      ['Under Basel I, minimum total capital is:', ['8% of risk-weighted assets', '8% of total assets', '4.5% of risk-weighted assets', '99.9% VaR'], 0, 'At least half must be tier 1.'],
      ['In the IRB formula expected loss is deducted because:', ['it is to be covered by pricing and provisions', 'it is zero', 'it is covered by deposit insurance', 'it is included in tier 2'], 0, 'Capital is there for the unexpected.'],
      ['In foundation IRB the bank supplies:', ['PD', 'LGD', 'EAD', 'correlation'], 0, 'The supervisor sets the others.'],
      ['As PD rises, the prescribed asset correlation for companies:', ['falls from 0.24 towards 0.12', 'rises', 'is constant', 'becomes negative'], 0, 'Weak companies’ defaults are more idiosyncratic.'],
      ['The net replacement ratio is:', ['net exposure divided by the sum of positive values', 'sum of add-ons', 'share of netted contracts', 'always 0.4'], 0, 'It reduces add-ons to at least 40%.'],
      ['Interest rate risk in the banking book belongs under Basel II to:', ['Pillar 2', 'Pillar 1', 'Pillar 3', 'no pillar'], 0, 'No standard formula was considered suitable for all banks.'],
      ['In the standardised approach to operational risk a year with a negative total:', ['counts as zero but stays in the average', 'is left out', 'reduces the other years', 'doubles capital'], 0, 'In contrast to the basic indicator approach.'],
      ['SCR under Solvency II corresponds to:', ['99.5% VaR over one year', '99.9% VaR over ten days', '97.5% expected shortfall', '8% of premiums'], 0, 'The MCR lies between 25 and 45% of it.'],
    ],
    sum: {
      formulas: [['IRB capital', T`$LGD(DR_{99.9}-PD)MA$`, 'per unit of EAD'], ['netting', T`$\max(\Sigma V,0)+(0.4+0.6NRR)\Sigma aL$`, ''], ['market risk', T`$\max(VaR_{t-1},m_c\overline{VaR})+SRC$`, 'multiplier 3 to 4'], ['total', T`$0.08(RWA_{cr}+12.5K_{mr}+12.5K_{op})$`, '']],
      mistakes: [['Whole default rate.', 'Minus PD.'], ['Negative add-on.', 'max(V, 0).'], ['BIA: divide by 3 always.', 'Positive years only.'], ['Correlation rises with PD.', 'Falls.']],
      terms: [['G10', 'countries behind the first accord'], ['add-on', 'allowance for future exposure'], ['haircut', 'reduction in value of collateral'], ['regulatory arbitrage', 'structuring in order to save capital'], ['SRC', 'specific risk charge']],
      goals: [['Motives, Basel I', '<a href="#bl-one">Part 1</a>, T1, T2, P1, P2'], ['Market risk', '<a href="#bl-mar">Part 2</a>, P4'], ['Pillars, approaches, operational', '<a href="#bl-two">Part 3</a>, T3, T4, P5'], ['IRB formula, Solvency II', '<a href="#bl-irb">Part 4</a>, T5, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/planning">Capital Planning at Large Bank Holding Companies</a>. Next: <a href="#/frm2or/basel3">Solvency, Liquidity and Other Regulation After the Crisis</a>.',
    },
    defs: { K: ['Capital per unit of exposure', ''], DR: ['Default rate that is exceeded in only one of 1,000 years', ''], PD: ['One-year probability of default', ''], LGD: ['Loss given default', ''], EAD: ['Exposure at default', ''], MA: ['Maturity factor', ''], M: ['Effective maturity in years', ''], rho: ['Asset correlation', ''], b: ['Sensitivity to maturity', ''], NRR: ['Net replacement ratio', ''], V: ['Market value of a derivative', ''], a: ['Add-on factor', ''], L: ['Principal', ''] },
    symbols: [['DR_{99.9}', 'DR'], ['NRR', 'NRR'], ['LGD', 'LGD'], ['EAD', 'EAD'], ['PD', 'PD'], ['MA', 'MA'], [T`\rho`, 'rho'], ['V_i', 'V'], ['a_i', 'a'], ['L_i', 'L'], ['K', 'K'], ['M', 'M'], ['V', 'V'], ['a', 'a'], ['L', 'L'], ['b', 'b']],
    terms: [['Herstatt', 'German bank whose failure in 1974 gave settlement risk its name.'], ['moral hazard', 'Taking more risk because others bear the losses.'], ['subordinated', 'Repaid only after other debts.']],
  });
})();
