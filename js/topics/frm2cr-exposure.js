/* FRM Part II · Credit Risk · Future Value and Exposure
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), EE = (m, s) => s < 1e-9 ? Math.max(m, 0) : m * N(m / s) + s * phi(m / s);
  const zq = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (N(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const sn = x => (x < 0 ? '−' : '') + n1(Math.abs(x));
  function vizMet(root) {
    const f = frame(root, 'All metrics at one future date', 'Value of the portfolio normally distributed.');
    const m = slider(f.ctr, { label: 'Expected future value', min: -10, max: 10, step: 0.5, value: 2, format: sn }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation', min: 0.5, max: 12, step: 0.5, value: 6, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Confidence level of PFE', min: 0.9, max: 0.995, step: 0.005, value: 0.95, format: p1 }, upd);
    function upd() {
      const M = m.value, S = s.value, z = zq(c.value), pfe = M + z * S, e = EE(M, S), n = EE(-M, S), X = linspace(M - 3.5 * S, M + 3.5 * S, 90), d = x => phi((x - M) / S) / S;
      draw(f.plot, { height: 210, x: { domain: [M - 3.5 * S, M + 3.5 * S], label: 'Future value', format: x => sn(x) }, y: { domain: [0, d(M) * 1.1], label: 'Density', format: n2 }, legend: [{ label: 'positive: we may lose', color: C1 }, { label: 'negative: the other side may', color: C4 }, { label: 'PFE', color: C2 }], series: [{ type: 'area', data: X.filter(x => x <= 0).map(x => [x, d(x)]), color: C4 }, { type: 'area', data: X.filter(x => x >= 0).map(x => [x, d(x)]), color: C1 }, ...(pfe < M + 3.5 * S ? [{ type: 'vline', value: pfe, color: C2 }] : [])].filter(q => q.type !== 'area' || q.data.length > 1) });
      f.out.innerHTML = `<span>EE: <b>${n2(e)}</b></span><span>NEE: <b>−${n2(n)}</b></span><span>PFE: <b>${sn(Math.max(0, pfe))}</b></span>`;
      explain(f.calc, [
        ['Expected exposure (only positive values count, the rest as zero):', T`\mu N(\mu/\sigma) + \sigma\varphi(\mu/\sigma) = ${F(M, 1)}\cdot ${F(N(M / S), 3)} + ${F(S, 1)}\cdot ${F(phi(M / S), 3)} = ${F(e, 2)}`],
        ['Check: positive minus negative = expected value:', T`${F(e, 2)} - ${F(n, 2)} = ${F(M, 1)}`],
        ['Potential future exposure:', T`${F(M, 1)} + ${F(z, 3)}\cdot ${F(S, 1)} = ${F(pfe, 1)}`],
      ]);
    }
    upd();
  }

  function vizProf(root) {
    const f = frame(root, 'Exposure profiles of different contracts', 'Expected exposure as a percentage of notional.');
    let k = 'Interest rate swap'; const L = ['Loan', 'FX forward', 'Interest rate swap', 'Cross-currency swap', 'Long option', 'Swap with unequal payment dates'];
    L.forEach(n => button(f, n, () => { k = n; upd(); }));
    const T0 = slider(f.ctr, { label: 'Maturity in years', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility (relative to usual)', min: 0.3, max: 2.5, step: 0.1, value: 1, format: n1 }, upd);
    const z = 1.645;
    function upd() {
      const t1 = T0.value, V = v.value, X = linspace(0, t1, 160), G = { 'Loan': [t => 100, t => 0], 'FX forward': [t => 0, t => 10 * V * Math.sqrt(t)], 'Interest rate swap': [t => 0, t => 0.9 * V * Math.sqrt(t) * (t1 - t)], 'Cross-currency swap': [t => 0, t => Math.sqrt((10 * V) ** 2 * t + (0.9 * V * (t1 - t)) ** 2 * t)], 'Long option': [t => 6 * V * Math.sqrt(t1 / 5), t => 6 * V * Math.sqrt(t)], 'Swap with unequal payment dates': [t => (Math.floor(t + 1e-9) < t1 ? -1.2 * (t - Math.floor(t + 1e-9)) * 1 + 0.6 : 0) - 0.6, t => 0.9 * V * Math.sqrt(t) * (t1 - t)] }, g = G[k], ee = t => k === 'Loan' ? 100 : k === 'Long option' ? 6 * V * Math.sqrt(t1 / 5) : EE(g[0](t), g[1](t)), pf = t => k === 'Loan' ? 100 : k === 'Long option' ? g[0](t) * Math.exp(1.1 * Math.sqrt(t / t1)) : Math.max(0, g[0](t) + z * g[1](t)), Y = X.map(t => [t, ee(t)]), W = X.map(t => [t, pf(t)]), mx = Math.max(...W.map(p => p[1]), 0.1), epe = mean(Y.map(p => p[1])); let run = 0; const eff = mean(Y.map(p => (run = Math.max(run, p[1]))));
      draw(f.plot, { height: 210, x: { domain: [0, t1], label: 'Years', format: n0 }, y: { domain: [0, mx * 1.08], label: '% of notional', format: n0 }, legend: [{ label: 'EE', color: C1 }, { label: 'PFE 95%', color: C2 }, { label: 'EPE (average)', color: C4 }], series: [{ type: 'line', data: Y, color: C1, width: 3 }, { type: 'line', data: W, color: C2, width: 2 }, { type: 'hline', value: epe, color: C4 }] });
      const pk = W.reduce((a, b) => (b[1] > a[1] ? b : a));
      f.out.innerHTML = `<span>EPE: <b>${n2(epe)}%</b></span><span>Effective EPE: <b>${n2(eff)}%</b></span><span>Highest PFE: <b>${n1(pk[1])}%</b> after ${n1(pk[0])} years</span>`;
      explain(f.calc, [[{ 'Loan': 'Notional is lent: constant and high.', 'FX forward': 'Uncertainty grows with √t, and everything is exchanged only at the end: the maximum is at maturity.', 'Interest rate swap': 'Two effects: uncertainty grows (√t), remaining payments decrease (T − t). The maximum of √t·(T − t) lies at T/3.', 'Cross-currency swap': 'The sum of FX forward and interest rate swap, dominated by the exchange of principal at the end.', 'Long option': 'Premium paid in advance: value always positive, exposure rises with possible gains until exercise.', 'Swap with unequal payment dates': 'We pay yearly but receive quarterly here (or vice versa): saw teeth between payments, since one side pays in advance.' }[k], null], ['Effective EPE: the profile may never fall in the averaging (regulatory, because expiring contracts are renewed).', null]]);
    }
    upd();
  }

  function vizPath(root) {
    const f = frame(root, 'From paths to profile', 'Simulated values of a payer swap, notional 100, ten years.');
    let sd = 1; button(f, 'New paths', () => { sd++; upd(); });
    const dr = slider(f.ctr, { label: 'Drift: rates are expected to rise per year (bp)', min: -40, max: 40, step: 5, value: 0, format: s0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of rates (bp a year)', min: 20, max: 200, step: 10, value: 90, format: n0 }, upd);
    function upd() {
      const R = rng(sd * 13), n = 40, A = []; for (let p = 0; p < 400; p++) { let r = 0; const Z = [[0, 0]]; for (let i = 1; i <= n; i++) { r += dr.value / 1e4 * 10 / n + v.value / 1e4 * Math.sqrt(10 / n) * normal(R); const t = i * 10 / n; Z.push([t, 100 * r * (10 - t) * 0.9]); } A.push(Z); }
      const E = [], P = [], Q = []; for (let i = 0; i <= n; i++) { const x = A.map(z => z[i][1]).sort((a, b) => a - b), t = i * 10 / n; E.push([t, mean(x.map(y => Math.max(y, 0)))]); Q.push([t, mean(x.map(y => Math.min(y, 0)))]); P.push([t, Math.max(0, x[380])]); } const m = Math.max(...P.map(p => p[1]), 5) * 1.35;
      draw(f.plot, { height: 230, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [-m, m], label: 'Value', format: n0 }, legend: [{ label: 'EE', color: C1 }, { label: 'NEE', color: C4 }, { label: 'PFE 95%', color: C2 }], series: [...A.slice(0, 25).map(z => ({ type: 'line', data: z.map(p => [p[0], Math.max(-m, Math.min(m, p[1]))]), color: MUTED, width: 0.7 })), { type: 'line', data: E, color: C1, width: 3 }, { type: 'line', data: Q, color: C4, width: 3 }, { type: 'line', data: P, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>EPE: <b>${n2(mean(E.map(e => e[1])))}</b></span><span>ENE: <b>−${n2(-mean(Q.map(e => e[1])))}</b></span><span>Maximum PFE: <b>${n1(Math.max(...P.map(p => p[1])))}</b></span>`;
      explain(f.calc, [['At each date: average of the positive values = EE, of the negative ones = NEE, 95th percentile = PFE. Average over time = EPE and ENE.', null], ['Drift matters, in contrast to market VaR for one day: with a rising yield curve the payer of the fixed rate pays more at first and receives more later; its EE is higher than its NEE.', null]]);
    }
    upd();
  }

  function vizAgg(root) {
    const f = frame(root, 'Two contracts in one netting set', 'Both with mean 0; EE of the sum.');
    const a = slider(f.ctr, { label: 'Standard deviation of contract 1', min: 1, max: 12, step: 0.5, value: 6, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Standard deviation of contract 2', min: 1, max: 12, step: 0.5, value: 4, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0, format: s2 }, upd);
    function upd() {
      const g = c => 0.39894 * Math.sqrt(Math.max(0, a.value ** 2 + b.value ** 2 + 2 * c * a.value * b.value)), X = linspace(-1, 1, 60), S = 0.39894 * (a.value + b.value);
      draw(f.plot, { height: 180, x: { domain: [-1, 1], label: 'Correlation', format: s1 }, y: { domain: [0, S * 1.1], label: 'EE', format: n1 }, legend: [{ label: 'with netting', color: C1 }, { label: 'without', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'hline', value: S, color: MUTED }, { type: 'points', data: [[r.value, g(r.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>EE with netting: <b>${n2(g(r.value))}</b> instead of ${n2(S)}</span><span>Saved: <b>${p0(1 - g(r.value) / S)}</b></span>`;
      explain(f.calc, [['Sum:', T`0.399\sqrt{${F(a.value, 1)}^2 + ${F(b.value, 1)}^2 + 2\cdot ${F(r.value, 2)}\cdot ${F(a.value * b.value, 1)}} = ${F(g(r.value), 2)}`]]);
    }
    upd();
  }

  function vizCol(root) {
    const f = frame(root, 'Effect of margin on the profile', 'Swap, volatility 10 million a year at first, ten years.');
    const K = slider(f.ctr, { label: 'Threshold plus minimum transfer (million)', min: 0, max: 30, step: 0.5, value: 5, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Margin period of risk (days)', min: 1, max: 40, step: 1, value: 10, format: n0 }, upd);
    const I = slider(f.ctr, { label: 'Initial margin (million)', min: 0, max: 10, step: 0.5, value: 0, format: n1 }, upd);
    function upd() {
      const q = linspace(-5, 5, 240), w = 10 / 240, X = linspace(0, 10, 50), g = t => { const S = 10 * Math.sqrt(t) * (10 - t) / 10, s = 10 * Math.sqrt(d.value / 250) * (10 - t) / 10; if (S < 1e-9) return [0, 0]; let e = 0; q.forEach(z => { const V = z * S, C = Math.max(V - K.value, 0) - Math.max(-V - K.value, 0) + I.value; e += phi(z) * EE(V - C, s) * w; }); return [EE(0, S), Math.min(e, 99)]; }, Y = X.map(t => [t, ...g(t)]), a = mean(Y.map(y => y[1])), b = mean(Y.map(y => y[2]));
      draw(f.plot, { height: 200, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [0, 5.2], label: 'EE (million)', format: n0 }, legend: [{ label: 'without margin', color: MUTED }, { label: 'with margin', color: C1 }], series: [{ type: 'line', data: Y.map(y => [y[0], y[1]]), color: MUTED, width: 2 }, { type: 'line', data: Y.map(y => [y[0], y[2]]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>EPE without: <b>${n2(a)}</b>, with margin: <b>${n2(b)}</b> million</span><span>Reduced by <b>${p0(1 - b / a)}</b></span>`;
      explain(f.calc, [
        ['With zero threshold only the movement during the period of risk remains, roughly:', T`\frac{EE_{\text{with}}}{EE_{\text{without}}}\approx\sqrt{\frac{\tau}{t}}`],
        ['The higher the threshold, the closer to the profile without margin. Initial margin pushes the remainder towards zero.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/exposure', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 12',
    title: 'Future Value and Exposure',
    lead: 'How much will somebody owe us in seven years’ time? Nobody knows, but one can say how much on average and how much at worst with 95% certainty. These curves over time, exposure profiles, are the raw material for limits, capital and CVA. Each product has its own typical shape.',
    tex: T`EE(t) = \htmlClass{c-beta}{E[\max(V_t, 0)]},\qquad EPE = \frac1T\int_0^T \htmlClass{c-prem}{EE(t)}\,dt`,
    legend: [['c-beta', 'negative values count as zero'], ['c-prem', 'average over time']],
    story: [
      ['xp-met', '<path d="M8 54 C30 52 38 10 60 10 C82 10 90 52 112 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 54 V10 C82 10 90 52 112 54 Z" fill="var(--hero-accent)" opacity=".8"/>', 'Exposure metrics', 'Average and extreme'],
      ['xp-prof', '<path d="M10 54 C24 14 44 10 62 20 C84 32 100 46 110 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 54 C40 34 74 20 110 12" fill="none" stroke="currentColor" stroke-width="5"/>', 'Profiles', 'Hump or rise'],
      ['xp-net', '<path d="M10 14 H50 M10 28 H38 M10 42 H56" stroke="currentColor" stroke-width="7"/><path d="M70 28 H92" stroke="var(--hero-accent)" stroke-width="9"/>', 'Netting effect', 'Together less than alone'],
      ['xp-marg', '<path d="M10 54 C24 14 44 10 62 20 C84 32 100 46 110 54" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="6 4"/><path d="M10 54 C20 44 50 42 70 45 C90 48 104 52 110 54" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Margin effect', 'The rest of ten days'],
    ],
    secs: [
      ['xp-theory', '0. Theory', 'The future value of a contract', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>EFV</b><p>Expected future value, may be negative.</p></div>
<div><b>EE</b><p>Expected exposure: average of positive values, with negative ones counted as zero.</p></div>
<div><b>NEE</b><p>Negative expected exposure: the same from the counterparty’s point of view.</p></div>
<div><b>PFE</b><p>Potential future exposure: exceeded only with a small probability.</p></div>
<div><b>EPE, ENE</b><p>EE and NEE averaged over time.</p></div>
<div><b>Effective EPE</b><p>Average of the non-decreasing EE; for capital.</p></div>
<div><b>Maximum PFE</b><p>Highest value of PFE over the whole term.</p></div>
<div><b>Funding exposure</b><p>Value that must be funded although nobody fails.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1980s supervisors added a fixed percentage of the notional to the current value: 0.5% for interest rates, 5% for currencies. Banks soon simulated their entire portfolios instead. Today’s standardised approach (SA-CCR) is again a refined add-on. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: like VaR, but different</h3>
<table class="t"><thead><tr><th></th><th>Market VaR</th><th>PFE</th></tr></thead><tbody>
<tr><td>Horizon</td><td>days</td><td>years: drift, ageing of contracts, payments</td></tr>
<tr><td>Side</td><td>loss</td><td>gain (then the other owes us)</td></tr>
<tr><td>Contracts</td><td>all</td><td>per netting set</td></tr>
<tr><td>Mitigants</td><td>none</td><td>netting, margin, termination rights</td></tr>
<tr><td>Purpose</td><td>risk measurement</td><td>limits and pricing: risk-neutral for CVA</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The portfolio is not renewed.</b> In fact expiring contracts are replaced, hence “effective” EPE.</p>
<p><b>2. Normally distributed values</b> in the formulas here; options and jumps require simulation.</p>
<p><b>3. Market data behave the same if the counterparty fails.</b> When a large bank or state fails, prices jump.</p>
</div>`],
      ['xp-met', '1. Exposure metrics', 'Average and extreme', T`
<viz vizMet>
<viz vizPath>`],
      ['xp-prof', '2. Profiles', 'Hump or rise', T`
<viz vizProf>
<ul><li><b>Exercise:</b> an option on a swap has the profile of an option until exercise, afterwards that of a swap; with physical settlement exposure continues.</li><li><b>CDS:</b> as protection buyer, exposure rises slowly, but may jump to LGD times notional if the reference fails.</li><li><b>Payment frequency:</b> receiving less often than paying increases exposure, and vice versa.</li></ul>`],
      ['xp-net', '3. Netting effect', 'Together less than alone', T`
<viz vizAgg>
<p>In addition to correlation the structure matters: a contract with a negative future value offsets another. See <a href="#/frm2cr/netting">Netting</a>.</p>`],
      ['xp-marg', '4. Margin effect', 'The rest of ten days', T`
<viz vizCol>
<table class="t"><thead><tr><th></th><th>Credit exposure</th><th>Funding exposure</th></tr></thead><tbody>
<tr><td>When?</td><td>only if the counterparty fails</td><td>always</td></tr>
<tr><td>Netting</td><td>per counterparty</td><td>across the entire bank</td></tr>
<tr><td>Margin period of risk</td><td>counts</td><td>does not count: no default assumed</td></tr>
<tr><td>Segregated margin received</td><td>reduces it</td><td>does not help: may not be used</td></tr>
<tr><td>Margin received, reusable</td><td>reduces it</td><td>reduces it</td></tr>
<tr><td>Initial margin posted</td><td>creates exposure if not segregated</td><td>must be funded</td></tr>
</tbody></table>
<p>From exposure to price: <a href="#/frm2cr/cva">CVA</a>.</p>`],
      ['xp-prac', 'In practice', 'Exposure simulation overnight', T`
<ol class="steps">
<li><b>Load contracts</b><span class="who">system</span><p>1.2 million contracts, 9,000 netting sets.</p></li>
<li><b>Simulate risk factors</b><span class="who">system</span><p>5,000 paths, 100 dates up to 50 years.</p></li>
<li><b>Value</b><span class="who">system</span><p>Every contract on each path: approximations necessary.</p></li>
<li><b>Net</b><span class="who">system</span><p>Per legal agreement.</p></li>
<li><b>Apply margin</b><span class="who">system</span><p>Threshold, ten days.</p></li>
<li><b>Read the metrics</b><span class="who">risk controller</span><p>PFE for limits, EE for CVA, effective EPE for capital.</p></li>
<li><b>Compare with limits</b><span class="who">credit risk</span><p>Three breaches: call the traders.</p></li>
<li><b>Backtest</b><span class="who">model validation</span><p>Forecasts of a year ago against today’s values.</p></li>
</ol>`],
    ],
    viz: { vizMet, vizPath, vizProf, vizAgg, vizCol },
    qa: [
      ['Define EE, PFE, EPE and effective EPE.', 'EE at a date is the expected value of max(V, 0). PFE is the quantile of exposure at a confidence level, comparable to VaR but on the gain side. EPE is the average of EE over time. For effective EPE one first makes the EE non-decreasing, that is one uses the running maximum, and then averages; it accounts for the renewal of short-term contracts and is used for regulatory capital.', ['E[max(V,0)]', 'quantile', 'time average', 'running maximum']],
      ['Compare PFE and VaR.', 'Both are quantiles. VaR measures losses over a few days, PFE gains over years. With PFE drift, ageing of contracts, payments and exercise must be considered, as well as netting sets and margin. PFE exists as a profile over many dates. For pricing, risk-neutral distributions are used; for limits, historical ones.', ['gains, not losses', 'long horizon', 'netting, margin']],
      ['Describe typical exposure profiles.', 'A loan has a constant exposure of the notional. FX forwards rise with the root of time until maturity. Interest rate swaps are hump-shaped because increasing uncertainty meets decreasing remaining payments; the maximum is at about one third of the term. Cross-currency swaps combine both and are dominated by the final exchange. Long options have rising exposure, since the premium was paid in advance.', ['√t', 'hump', 'final exchange']],
      ['How does margin affect exposure?', 'With perfect margin only changes in value during the margin period of risk would remain, so EE falls roughly to the root of period of risk divided by horizon. Threshold and minimum transfer amounts leave part of the exposure uncovered. Initial margin reduces the remainder further, close to zero. Posted margin that is not segregated creates new exposure.', ['period of risk', 'threshold', 'initial margin']],
      ['Distinguish credit exposure and funding exposure.', 'Credit exposure matters only on default and is calculated per netting set, including the margin period of risk. Funding exposure exists as long as the contract lives, since positive value not covered by margin has to be funded; it can be considered over the whole bank. Segregated margin received reduces credit but not funding exposure.', ['default versus always', 'segregation', 'whole bank']],
    ],
    probs: [
      ['Discrete scenarios (3 points)', 'Values in five equally likely scenarios: +40, +10, 0, −10, −30. EFV, EE, NEE, PFE 80% (the fourth value from below)?', [
        ['EFV', T`$$10/5 = 2$$`],
        ['EE, NEE', T`$$50/5 = 10,\quad -40/5 = -8$$`],
        ['PFE', T`$$10$$`]]],
      ['Normal distribution (3 points)', 'Mean 2, standard deviation 6. EE and PFE 95%? (N(0.333) = 0.6306, φ = 0.3774)', [
        ['EE', T`$$2\cdot 0.6306 + 6\cdot 0.3774 = 3.53$$`],
        ['PFE', T`$$2 + 1.645\cdot 6 = 11.9$$`]]],
      ['EPE and effective EPE (3 points)', 'EE at the ends of four quarters: 4, 7, 5, 6. EPE and effective EPE?', [
        ['EPE', T`$$22/4 = 5.5$$`],
        ['Effective', T`$$(4 + 7 + 7 + 7)/4 = 6.25$$`]]],
      ['Swap (3 points)', 'Exposure proportional to √t (T − t), ten years. When is the maximum? With σ = 0.9% · √t · (T − t) of notional: maximum PFE 95% per 100?', [
        ['Date', T`$$\frac{T - t}{2\sqrt t} = \sqrt t \Rightarrow t = T/3 = 3.33$$`],
        ['PFE', T`$$1.645\cdot 0.9\cdot 1.826\cdot 6.667 = 18.0$$`]]],
      ['Margin (2 points)', 'By how much is exposure reduced after one year by margin without threshold with a period of risk of ten days (250 days)?', [
        ['Ratio', T`$$\sqrt{10/250} = 20\%:\ \text{by } 80\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> A bank has with an unmargined customer a ten-year payer swap (EE peaks after 3.3 years at 4.4 million) and a five-year forward purchase of dollars. The risk controller reports quarterly EE for the first year of 1.0, 2.2, 1.8 and 2.4 million. The bank considers a CSA with zero threshold and a margin period of risk of ten days. The yield curve is steeply rising.</p>',
    mcq: [
      ['Case: EPE of the first year is:', ['1.85 million', '2.4 million', '7.4 million', '2.0 million'], 0, 'Average of the four values.'],
      ['Case: effective EPE of the first year is:', ['1.95 million', '1.85 million', '2.4 million', '2.2 million'], 0, '(1.0 + 2.2 + 2.2 + 2.4)/4.'],
      ['Case: because of the rising yield curve the payer swap’s EE is, compared with its NEE:', ['higher in absolute terms', 'lower', 'equal', 'zero'], 0, 'The bank pays more than it receives at first and expects to receive more later, so the expected future value is positive.'],
      ['Case: after introduction of the CSA the exposure after 3.3 years falls to about:', ['11% of its previous value', '50%', 'zero', '80%'], 0, '√(10 days / 833 days) = 0.11.'],
      ['The exposure of an FX forward is highest:', ['at maturity', 'after one third of the term', 'at the beginning', 'halfway'], 0, 'Uncertainty grows and all payments are at the end.'],
      ['The exposure of an interest rate swap is hump-shaped since:', ['growing uncertainty meets fewer and fewer remaining payments', 'principal is exchanged', 'interest rates fall', 'margin is posted'], 0, 'At the beginning the value is zero, at the end there is nothing left to pay.'],
      ['Compared with VaR, PFE:', ['considers gains and a long horizon', 'considers losses over one day', 'is always smaller', 'needs no confidence level'], 0, 'We can only lose against a counterparty what we have won.'],
      ['EE is always:', ['at least as high as the expected future value', 'negative', 'higher than PFE at 95%', 'equal to the notional'], 0, 'Negative values are replaced by zero, which raises the average.'],
      ['Two contracts with correlation −1 and equal standard deviations in a netting set have an EE of:', ['zero', 'twice that of a single contract', 'that of a single contract', 'infinite'], 0, 'With means of zero the values offset each other entirely.'],
      ['A swap in which we pay quarterly and receive yearly has, compared with equal payment dates:', ['higher exposure', 'lower exposure', 'the same exposure', 'no exposure'], 0, 'We pay in advance and wait for the payment of the other side.'],
      ['Segregated initial margin received:', ['reduces credit exposure, but not funding exposure', 'reduces both', 'reduces neither', 'raises credit exposure'], 0, 'It is available on default, but may not be used for funding.'],
      ['Effective EPE is used in regulation because:', ['short-term contracts are usually replaced when they expire', 'it is lower than EPE', 'it avoids simulation', 'it includes DVA'], 0, 'Without this, exposure would appear to fall merely because contracts expire.'],
    ],
    sum: {
      formulas: [['EE', T`$\mu N(\mu/\sigma)+\sigma\varphi(\mu/\sigma)$`, 'normal'], ['PFE', T`$\mu+z_\alpha\sigma$`, ''], ['swap', T`$\sigma(t)\propto\sqrt t\,(T-t)$`, 'max. at T/3'], ['margined', T`$\approx\sqrt{\tau/t}$ of the unmargined`, 'threshold 0']],
      mistakes: [['EE = average of positive values only.', 'Average over all, with zeros.'], ['PFE is a loss.', 'Our gain that the other owes.'], ['Margin: exposure zero.', 'Period of risk, threshold.'], ['EE − NEE sign.', 'EE + NEE (negative) = EFV.']],
      terms: [['drift', 'expected change over time'], ['payer swap', 'pays fixed, receives floating'], ['SA-CCR', 'regulatory standardised approach'], ['netting set', 'contracts that may be offset'], ['ageing', 'contracts become shorter as time passes']],
      goals: [['Metrics, comparison with VaR', '<a href="#xp-met">Part 1</a>, T1, T2, P1, P2, P3'], ['Profiles, payments, exercise', '<a href="#xp-prof">Part 2</a>, T3, P4'], ['Aggregation', '<a href="#xp-net">Part 3</a>'], ['Margin, funding exposure', '<a href="#xp-marg">Part 4</a>, T4, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/margin">Margin and Settlement</a>. Next: <a href="#/frm2cr/cva">CVA</a>.',
    },
    defs: { EE: ['Expected exposure', ''], EPE: ['Expected positive exposure', 'Time average of EE.'], V: ['Future value of the contracts', ''], T: ['Maturity', ''], t: ['Date', ''], mu: ['Expected future value', ''], s: ['Standard deviation of the value', ''], N: ['Standard normal distribution function', ''], phi: ['Standard normal density', ''], tau: ['Margin period of risk', ''] },
    symbols: [['EE', 'EE'], ['EPE', 'EPE'], ['V_t', 'V'], ['T', 'T'], ['t', 't'], [T`\mu`, 'mu'], [T`\sigma`, 's'], ['N', 'N'], [T`\varphi`, 'phi'], [T`\tau`, 'tau']],
    terms: [['notional', 'Amount on which payments are based.'], ['risk-neutral', 'Based on market prices instead of history.'], ['backtest', 'Comparison of forecasts with what happened.']],
  });
})();
