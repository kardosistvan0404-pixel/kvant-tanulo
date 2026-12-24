/* FRM Part II · Risk Management and Investment Management · Portfolio Construction
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizRef(root) {
    const f = frame(root, 'Refining alphas', 'Six shares, raw analyst alphas in percent. Which steps are applied?');
    const on = [true, true, false, false], N = ['Scale', 'Trim outliers', 'Benchmark-neutral', 'Industry-neutral']; N.forEach((x, i) => button(f, x, () => { on[i] = !on[i]; upd(); }));
    const c = slider(f.ctr, { label: 'Information coefficient IC', min: 0.01, max: 0.2, step: 0.01, value: 0.08, format: n2 }, upd);
    const S = [['Alpha', 'Tech', 0.30, 1.2, 0.25, 6], ['Bravo', 'Tech', 0.28, 1.1, 0.20, 3], ['Cargo', 'Industry', 0.22, 1.0, 0.15, -1], ['Delta', 'Industry', 0.24, 0.9, 0.15, 1.5], ['Echo', 'Utility', 0.15, 0.6, 0.15, 14], ['Foxtrot', 'Utility', 0.16, 0.7, 0.10, -2]];
    function upd() {
      let a = S.map(x => x[5]); if (on[1]) { const m = [...a].map(Math.abs).sort((p, q) => p - q), z = (m[2] + m[3]) / 2; a = a.map(x => Math.max(-3 * z, Math.min(3 * z, x))); }
      if (on[0]) { const z = Math.sqrt(a.reduce((s, x, i) => s + (x / (100 * S[i][2])) ** 2, 0) / 6); a = a.map(x => x * c.value / z); }
      if (on[3]) ['Tech', 'Industry', 'Utility'].forEach(g => { const I = S.map((x, i) => i).filter(i => S[i][1] === g), w = I.reduce((s, i) => s + S[i][4], 0), m = I.reduce((s, i) => s + S[i][4] * a[i], 0) / w; I.forEach(i => a[i] -= m); });
      if (on[2]) { const m = S.reduce((s, x, i) => s + x[4] * a[i], 0), b = S.reduce((s, x) => s + x[4] * x[3], 0); a = a.map((x, i) => x - S[i][3] * m / b); }
      const M = Math.max(...a.map(Math.abs), 0.01), ab = S.reduce((s, x, i) => s + x[4] * a[i], 0);
      f.plot.innerHTML = bars(S.map((x, i) => ({ label: `${x[0]} (${x[1]})`, off: a[i] >= 0 ? 50 : 50 - 50 * Math.abs(a[i]) / M, w: 50 * Math.abs(a[i]) / M, color: a[i] >= 0 ? C1 : C2, text: `${s2(a[i])}%, raw ${s1(x[5])}` })));
      f.out.innerHTML = `<span>Alpha of the benchmark: <b>${s2(ab)}%</b></span><span>Steps: ${N.filter((_, i) => on[i]).join(', ') || 'none'}</span>`;
      explain(f.calc, [['Order of magnitude to be expected:', T`\alpha \sim \sigma\cdot IC\cdot score:\quad 25\%\cdot ${F(c.value, 2)}\cdot 1 = ${F(25 * c.value, 1)}\%`], ['Raw alpha of 14% for a utility with a volatility of 15% is not a forecast but a data error or a wish.', null]]);
    }
    upd();
  }

  function vizBand(root) {
    const f = frame(root, 'No-trade region', 'When is it worth trading a share?');
    const a = slider(f.ctr, { label: 'Alpha of the share', min: -0.05, max: 0.05, step: 0.001, value: 0.02, format: h1 }, upd);
    const s = slider(f.ctr, { label: 'Active risk already caused (2λ·MCAR·active risk)', min: -0.05, max: 0.05, step: 0.001, value: 0.012, format: h1 }, upd);
    const p = slider(f.ctr, { label: 'Purchase cost', min: 0, max: 0.03, step: 0.0005, value: 0.005, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Selling cost', min: 0, max: 0.03, step: 0.0005, value: 0.0075, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Horizon of the alpha (years)', min: 0.25, max: 3, step: 0.25, value: 1, format: n2 }, upd);
    function upd() {
      const m = a.value - s.value, P0 = p.value / h.value, Q = q.value / h.value, L = Math.max(0.06, 1.2 * Math.max(P0, Q));
      draw(f.plot, { height: 130, x: { domain: [-L, L], label: 'Marginal contribution to value added', format: p0 }, y: { domain: [0, 1], label: '', format: () => '' }, series: [{ type: 'area', data: [[-Q, 1], [P0, 1]], color: MUTED }, { type: 'vline', value: P0 }, { type: 'vline', value: -Q }, { type: 'points', data: [[Math.max(-L, Math.min(L, m)), 0.5]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Marginal value added <b>${h2(m)}</b></span><span>${m > P0 ? '<b>Buy</b>' : m < -Q ? '<b>Sell</b>' : '<b>Hold</b>: trading costs more than it brings'}</span>`;
      explain(f.calc, [['Region:', T`-${P(Q, 2)} \le \alpha_n - 2\lambda_A\,\psi_p\,MCAR_n \le ${P(P0, 2)}`], ['', T`${P(a.value, 1)} - ${FP(s.value * 100, 1)}\% = ${P(m, 2)}`], ['The longer the alpha lasts, the more easily costs are recovered: cost is distributed over the horizon.', null]]);
    }
    upd();
  }

  function vizTec(root) {
    const f = frame(root, 'Four techniques compared', 'Simulation: 60 shares in 6 sectors, noisy alphas, 24 periods. IR achieved after the event.');
    const c = slider(f.ctr, { label: 'Skill (IC)', min: 0, max: 0.4, step: 0.02, value: 0.14, format: n2 }, upd), e = slider(f.ctr, { label: 'Error in risk estimates', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd); let sd = 11; button(f, 'New simulation', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), n = 60, G = Array.from({ length: n }, (_, i) => i % 6), sv = Array.from({ length: n }, () => 0.05 + 0.06 * R()), bw = Array.from({ length: n }, () => 0.3 + R() * 1.7), B = bw.reduce((a, b) => a + b, 0), b = bw.map(x => x / B), se = sv.map(x => x * Math.exp(e.value * normal(R)));
      const out = [[], [], [], []]; for (let t = 0; t < 24; t++) { const fs = Array.from({ length: 6 }, () => 0.035 * normal(R)), z = Array.from({ length: n }, () => normal(R)), r = z.map((x, i) => fs[G[i]] + sv[i] * (c.value * x + Math.sqrt(1 - c.value ** 2) * normal(R))), a = z.map((x, i) => x * sv[i]);
        const top = (I, k) => [...I].sort((p, q) => a[q] - a[p]).slice(0, k), all = b.map((_, i) => i), W = [[], [], [], []];
        const s1a = new Set(top(all, 18)); W[0] = all.map(i => (s1a.has(i) ? 1 / 18 : 0) - b[i]);
        const st = Array(n).fill(0); for (let g = 0; g < 6; g++) { const I = all.filter(i => G[i] === g), w = I.reduce((x, i) => x + b[i], 0); top(I, 3).forEach(i => st[i] = w / 3); } W[1] = st.map((x, i) => x - b[i]);
        const lp = Array(n).fill(0); for (let g = 0; g < 6; g++) { const I = all.filter(i => G[i] === g), o = [...I].sort((p, q) => a[q] - a[p]); let w = I.reduce((x, i) => x + b[i], 0); for (const i of o) { const m = Math.min(w, 3.2 * b[i]); lp[i] = m; w -= m; if (w <= 1e-9) break; } } W[2] = lp.map((x, i) => x - b[i]);
        const q = a.map((x, i) => x / se[i] ** 2), qn = q.slice(); for (let g = 0; g < 6; g++) { const I = all.filter(i => G[i] === g), m = I.reduce((x, i) => x + q[i], 0) / I.length; I.forEach(i => qn[i] = q[i] - m); } const sc = 0.55 / qn.reduce((x, y) => x + Math.abs(y), 0); W[3] = qn.map((x, i) => Math.max(-b[i], x * sc * 2)); const mm = W[3].reduce((x, y) => x + y, 0) / n; W[3] = W[3].map(x => x - mm);
        W.forEach((w, k) => out[k].push(w.reduce((x, y, i) => x + y * r[i], 0))); }
      const I = out.map(x => mean(x) / sdev(x) * Math.sqrt(4)), M = Math.max(0.3, ...I.map(Math.abs));
      f.plot.innerHTML = bars(['Screen', 'Stratification', 'Linear program', 'Quadratic program'].map((x, i) => ({ label: x, off: I[i] >= 0 ? 0 : 0, w: Math.max(0, 100 * I[i] / M), color: i === 3 ? C2 : C1, text: s2(I[i]) })));
      f.out.innerHTML = `<span>Active risk a year: ${out.map(x => p1(sdev(x) * 2)).join(' / ')}</span>`;
      explain(f.calc, [['Simplified versions of the four techniques: sectors as the only common factor; the LP limits weights to 3.2 times the benchmark weight; the QP weights alpha by estimated specific risk. Quarterly periods, six years: chance is still large, so press “New simulation” several times.', null]]);
    }
    upd();
  }

  function vizDis(root) {
    const f = frame(root, 'Dispersion among accounts of one manager', 'Same strategy, different portfolios. Tracking error ψ between accounts and expected range of returns.');
    const n = slider(f.ctr, { label: 'Number of accounts', min: 2, max: 500, step: 1, value: 50, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Tracking error between accounts', min: 0.0025, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const inv = q => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (normCdf(m) < q) a = m; else b = m; } return a; }, g = N => 2 * inv(0.5 ** (1 / N)) * s.value;
      draw(f.plot, { height: 180, x: { domain: [2, 500], label: 'Accounts', format: n0 }, y: { domain: [0, g(500) * 1.1], label: 'Expected range (best – worst)', format: p0 }, series: [{ type: 'line', data: linspace(2, 500, 120).map(N => [N, g(N)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, g(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Expected dispersion <b>${p1(g(n.value))}</b></span>`;
      explain(f.calc, [['', T`D = 2\,\Phi^{-1}\!\left(0.5^{1/${n.value}}\right)\psi = 2\cdot ${F(g(n.value) / 2 / s.value, 2)}\cdot ${P(s.value, 2)} = ${P(g(n.value), 1)}`], ['Dispersion is not a sin in itself: abolishing it completely may cost more in transactions than it is worth.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/construction', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 4',
    title: 'Portfolio Construction',
    lead: 'The analyst has an excellent idea. The portfolio manager puts it into the optimiser; the optimiser places 40% of the money into one utility because somebody mistyped a number. Portfolio construction is the craft between idea and order. A bad one can ruin even brilliant research; a good one cannot replace it.',
    tex: T`\max_h\ \htmlClass{c-beta}{\alpha_P} - \htmlClass{c-prem}{\lambda_A\,\psi_P^2} - TC`,
    legend: [['c-beta', 'expected active return'], ['c-prem', 'penalty for active risk']],
    story: [
      ['pc-ref', '<path d="M16 10 H104 L72 34 V56 L48 48 V34 Z" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="24" r="6" fill="var(--hero-accent)"/>', 'Refining alphas', 'From wish to forecast'],
      ['pc-tra', '<path d="M10 32 H42 M78 32 H110" stroke="currentColor" stroke-width="6"/><rect x="42" y="14" width="36" height="36" fill="var(--hero-accent)" opacity=".5"/><path d="M42 10 V54 M78 10 V54" stroke="currentColor" stroke-width="5"/>', 'Transaction costs', 'The region in which you do nothing'],
      ['pc-tec', '<path d="M18 12 H44 V28 H18 Z M52 12 H78 V28 H52 Z M18 36 H44 V52 H18 Z" fill="none" stroke="currentColor" stroke-width="5"/><rect x="52" y="36" width="26" height="16" fill="var(--hero-accent)"/>', 'Techniques', 'Four of them'],
      ['pc-dis', '<path d="M12 32 C40 32 60 12 108 10 M12 32 C40 32 60 26 108 26 M12 32 C40 32 60 40 108 42 M12 32 C40 32 60 52 108 56" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="12" cy="32" r="6" fill="var(--hero-accent)"/>', 'Dispersion', 'Same manager, different results'],
    ],
    secs: [
      ['pc-theory', '0. Theory', 'Inputs and process', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Alpha (forecast)</b><p>Expected return above the benchmark.</p></div>
<div><b>Active risk ψ</b><p>Volatility of the deviation from the benchmark.</p></div>
<div><b>Risk aversion λ</b><p>Price of one unit of active variance.</p></div>
<div><b>Information coefficient</b><p>Correlation of forecast and result.</p></div>
<div><b>Neutralisation</b><p>Removing undesired bets from alphas.</p></div>
<div><b>MCVA</b><p>Marginal contribution to value added.</p></div>
<div><b>Turnover</b><p>Share of the portfolio traded in a year.</p></div>
<div><b>Dispersion</b><p>Range of results of equal mandates.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Grinold and Kahn developed portfolio construction at the risk model company BARRA. Their book from 1995 is the reason why whole generations of quants speak of IC, IR and “scale your alphas”. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: constraints are hidden alphas</h3>
<p>Every portfolio with constraints could be obtained without them by changing the alphas suitably. So it is more honest to adjust the alphas openly than to tie the optimiser until it does what one wanted anyway.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Inputs are noisy.</b> Alpha, covariances, costs: all are estimates. Optimisers love errors.</p>
<p><b>2. Active risk is unpleasant, no matter whether it comes from up or down.</b> Mean-variance logic.</p>
<p><b>3. Alpha lasts for a certain time.</b> Costs occur today, gains later: the horizon decides.</p>
</div>`],
      ['pc-ref', '1. Refining alphas', 'From wish to forecast', T`
<p>Inputs of the construction: current portfolio, alphas, covariances, transaction cost, active risk aversion. Only the first is known exactly.</p>
<viz vizRef>
<div class="fgrid">
<div class="fcard"><span class="flabel">Scale</span>$$\alpha = \sigma\cdot IC\cdot score$$</div>
<div class="fcard"><span class="flabel">Benchmark-neutral</span>$$\alpha_n^{BN} = \alpha_n - \beta_n\,\alpha_B$$</div>
</div>
<table class="t"><thead><tr><th>Step</th><th>What and why</th></tr></thead><tbody>
<tr><td>Scale</td><td>volatility of alphas must correspond to IC × volatility; otherwise too large or small bets</td></tr>
<tr><td>Trim</td><td>examine values above three times the scale: doubtful data to 0, others to the limit</td></tr>
<tr><td>Neutralise: benchmark</td><td>benchmark alpha 0: no accidental market timing</td></tr>
<tr><td>Neutralise: cash</td><td>portfolio without active cash position</td></tr>
<tr><td>Neutralise: risk factors</td><td>industry or size: only bets one has information on</td></tr>
</tbody></table>
<p>Order matters: benchmark- and cash-neutral at the same time is possible, one after the other may destroy the first property.</p>`],
      ['pc-tra', '2. Transaction costs', 'The region in which you do nothing', T`
<p>Costs do more than reduce returns: they demand more accurate alphas (error is no longer symmetrical) and force the choice of a horizon. A share rising 4% within six months can use the cost of 0.75 twice a year; one that needs two years must bear it once.</p>
<viz vizBand>
<div class="fgrid">
<div class="fcard"><span class="flabel">Marginal value added</span>$$MCVA_n = \alpha_n - 2\lambda_A\,\psi\,MCAR_n$$</div>
<div class="fcard"><span class="flabel">Do not trade if</span>$$-SC_n \le MCVA_n \le PC_n$$</div>
</div>
<h3>Practical details</h3>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Risk aversion from target risk</span>$$\lambda_A = \frac{IR}{2\,\psi^*}$$</div></div>
<ul><li>Not “how risk-averse are you?”, but “what active risk do you want?”: with IR 0.5 and 5% active risk, λ = 0.5/(2·5) = 0.05 (in per cent units).</li><li>Aversion to specific and to common factor risk may be set separately: specific risk creates dispersion and depends on single analysts.</li><li>Coverage: shares in the benchmark without alpha receive one from others in the same industry; shares outside the benchmark with alpha get weight zero.</li><li>Revision frequency: the more uncertain alpha, the less often should one trade; transaction cost analysis decides better than a calendar.</li></ul>`],
      ['pc-tec', '3. Techniques', 'Four of them', T`
<viz vizTec>
<table class="t"><thead><tr><th>Technique</th><th>How</th><th>Strength</th><th>Weakness</th></tr></thead><tbody>
<tr><td>Screen</td><td>best N shares, equal or value weighted</td><td>simple, robust, transparent</td><td>ignores alpha differences within groups; hardly any risk control</td></tr>
<tr><td>Stratification</td><td>screen per category (sector, size)</td><td>risk control by categories</td><td>depends on choice of categories; sector alphas lost</td></tr>
<tr><td>Linear programming</td><td>maximises alpha subject to limits</td><td>many characteristics, cost in the objective</td><td>risk only through distance; corner solutions, unclear number of shares</td></tr>
<tr><td>Quadratic programming</td><td>maximises alpha minus risk minus cost</td><td>uses all information</td><td>500 shares need 500 volatilities and 124,750 correlations; errors in them</td></tr>
</tbody></table>
<p>In Muller’s test over years with artificial alphas quadratic programming had the highest average IR of all, though not in every period. Mean-variance also has critics (tail risks, options): for active equity risk without short positions it is usually sufficient, since it is close to normal.</p>
<deal dealCon>`],
      ['pc-dis', '4. Dispersion', 'Same manager, different results', T`
<viz vizDis>
<table class="t"><thead><tr><th>Cause</th><th>Example</th><th>Remedy</th></tr></thead><tbody>
<tr><td>Client-driven</td><td>“no tobacco”, own benchmark, cash flows</td><td>unavoidable</td></tr>
<tr><td>Manager-driven, no reason</td><td>different optimisation dates, neglect</td><td>treat all equally at the same time</td></tr>
<tr><td>Separate accounts</td><td>different betas and factor exposures</td><td>control betas and factors: removes the largest part</td></tr>
<tr><td>Transition because of transaction costs</td><td>new account is started with today’s ideal; old one keeps former purchases</td><td>optimal: dispersion converges over time, not forced to 0</td></tr>
</tbody></table>
<p>Managers trading in all accounts to abolish dispersion charge customers’ money for their own appearance. The expected range rises with the number of accounts and tracking error.</p>
<p>More: <a href="#/cfa3pm/construct">CFA: constructing active portfolios</a>.</p>`],
      ['pc-prac', 'In practice', 'From alpha to order', T`
<ol class="steps">
<li><b>Raw alphas</b><span class="who">analysts</span><p>412 shares, from −9 to +22%.</p></li>
<li><b>Examine</b><span class="who">quant</span><p>Seven above three times the scale: four data errors.</p></li>
<li><b>Scale</b><span class="who">quant</span><p>IC of 0.04: typical alpha of 1.0% at 25% volatility.</p></li>
<li><b>Neutralise</b><span class="who">manager</span><p>Benchmark, industry, size.</p></li>
<li><b>Risk aversion</b><span class="who">manager</span><p>Target active risk of 4%.</p></li>
<li><b>Optimise</b><span class="who">quant</span><p>With cost and at most 2% per share as active position.</p></li>
<li><b>Look</b><span class="who">manager</span><p>Do the ten largest trades make sense?</p></li>
<li><b>Trade</b><span class="who">trader</span><p>Turnover 6% this month; the same for all 38 accounts.</p></li>
</ol>`],
    ],
    deals: { dealCon: { w: 740, h: 180, aria: 'Steps of portfolio construction', nodes: { A: { x: 90, y: 80, label: 'Raw alphas', sub: 'analysts', kind: 'mkt', w: 120 }, R: { x: 260, y: 80, label: 'Refine', sub: 'scale, trim, neutral', kind: 'me', w: 150 }, O: { x: 455, y: 80, label: 'Optimise', sub: 'risk, cost', kind: 'me', w: 130 }, P: { x: 640, y: 80, label: 'Trade', sub: 'only outside the region', kind: 'bank', w: 170 } }, edges: [{ from: 'A', to: 'R', label: '', color: 'c1' }, { from: 'R', to: 'O', label: '', color: 'c1' }, { from: 'O', to: 'P', label: '', color: 'c1' }], caption: 'Errors on the left are enlarged on the right. So most effort goes into the second box.' } },
    viz: { vizRef, vizBand, vizTec, vizDis },
    qa: [
      ['Which inputs does portfolio construction need, and how reliable are they?', 'Current portfolio, alphas, covariance estimates, transaction cost estimates and active risk aversion. Only the current portfolio is known almost exactly; alphas may be biased and wrongly scaled, covariances and costs are estimated with errors. Construction must therefore be robust.', ['five inputs', 'errors']],
      ['How and why are alphas refined?', 'Alphas are scaled to volatility times IC times score, outliers trimmed, and undesired bets removed by neutralisation against benchmark, cash or risk factors. This corresponds to constraints, but is more transparent, and prevents error-driven or incidental positions.', ['scale', 'trim', 'neutralise']],
      ['How do transaction costs affect rebalancing?', 'They create a no-trade region: a share is bought only if its marginal contribution to value added exceeds purchase cost, sold only if below minus selling cost. Costs need amortisation over the alpha’s horizon, so that short-lived alphas justify trades only if large. Uncertain alphas argue for less frequent revision.', ['region', 'amortisation', 'horizon']],
      ['Compare the four construction techniques.', 'Screens are simple and robust but ignore much information and risk. Stratification controls risk through categories. Linear programming treats many characteristics and costs, but measures risk crudely. Quadratic programming considers alpha, risk and cost together, needs many covariance estimates, and achieved the best ex post information ratios on average.', ['each: strength, weakness', 'evidence']],
      ['What is dispersion, and how can it be handled?', 'It is the difference in returns of accounts with the same mandate. It arises from client restrictions, separate treatment and different histories with transaction costs. Managers can control betas and factor exposures and treat accounts simultaneously; complete elimination would cause unnecessary trading. It grows with number of accounts and tracking error.', ['causes', 'remedies', 'formula']],
    ],
    probs: [
      ['Scale of alphas (2 points)', 'Volatility 30%, IC 0.05, score +2. Alpha? What would be the limit for trimming with three times the typical scale (score 1)?', [
        ['Alpha', T`$$30\cdot 0.05\cdot 2 = 3.0\%$$`],
        ['Limit', T`$$3\cdot 1.5 = 4.5\%$$`]]],
      ['Neutralisation (3 points)', 'Two shares: benchmark weights 60/40, alphas 2% and −1%, betas 1.1 and 0.85. Benchmark alpha and neutral alphas?', [
        ['Benchmark', T`$$1.2 - 0.4 = 0.8\%$$`],
        ['Neutral', T`$$2 - 1.1\cdot 0.8 = 1.12\%;\ -1 - 0.85\cdot 0.8 = -1.68\%$$`],
        ['Check', T`$$0.6\cdot 1.12 - 0.4\cdot 1.68 = 0$$`]]],
      ['No-trade region (3 points)', 'Alpha 2.0%, 2λψ·MCAR = 1.2%; purchase cost 0.5%, selling cost 0.75%, horizon one year. Buy? With a horizon of six months?', [
        ['MCVA', T`$$0.8\%$$`],
        ['One year', T`$$0.8 > 0.5:\ \text{buy}$$`],
        ['Half', T`$$0.5/0.5 = 1.0\% > 0.8:\ \text{hold}$$`]]],
      ['Risk aversion (2 points)', 'IR 0.5, desired active risk 5% (per cent units). λ? With 2%?', [
        ['5%', T`$$0.05$$`],
        ['2%', T`$$0.125$$`]]],
      ['Dispersion (3 points)', '50 accounts, tracking error 2% between them, factor 2.21 for Φ⁻¹(0.5^(1/50)). Range? If tracking error is halved?', [
        ['Range', T`$$2\cdot 2.21\cdot 2\% = 8.8\%$$`],
        ['Half', T`$$4.4\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Manager Petrel supplies alphas between −4 and +18%; the largest belongs to a bank with volatility of 20%. IC is estimated at 0.05. The optimiser with 47 constraints (maximum weights, industries, countries) produces a portfolio close to the index. Transaction costs are 0.6% per purchase or sale; the alphas last four months on average. Petrel’s 80 accounts are optimised one after another over three weeks.</p>',
    mcq: [
      ['Case: a plausible alpha for the bank with a score of +2 is:', ['2%', '18%', '10%', '0.2%'], 0, '20% × 0.05 × 2.'],
      ['Case: the 47 constraints:', ['act like hidden changes of the alphas and make them largely useless', 'improve every alpha', 'lower transaction costs to 0', 'are necessary for quadratic programming'], 0, 'Better to refine the alphas and remove constraints.'],
      ['Case: annualised purchase cost over the horizon is:', ['1.8%', '0.6%', '0.2%', '2.4%'], 0, '0.6% × 12 / 4: costs weigh more with short horizons.'],
      ['Case: successive optimisation over three weeks causes:', ['unnecessary dispersion', 'lower risk', 'benchmark neutrality', 'higher IC'], 0, 'Accounts are treated with different information and prices.'],
      ['Benchmark-neutral alphas prevent:', ['unintended market timing', 'any active risk', 'transaction costs', 'dispersion entirely'], 0, 'The benchmark’s alpha is then zero.'],
      ['Which technique needs a complete covariance matrix?', ['Quadratic programming', 'Screen', 'Stratification', 'Linear programming'], 0, 'That is its strength and its weakness.'],
      ['A weakness of screens is:', ['hardly any control of risk', 'high complexity', 'too many covariances', 'negative weights'], 0, 'If the best shares all belong to one industry, the portfolio does too.'],
      ['Active risk aversion can sensibly be derived from:', ['information ratio and target active risk', 'age of the client', 'interest rate', 'number of shares'], 0, 'λ = IR / (2ψ).'],
      ['A share is held if its marginal contribution to value added:', ['lies between minus selling cost and purchase cost', 'is exactly zero only', 'exceeds purchase cost', 'is below minus selling cost'], 0, 'Within the region trading costs more than it yields.'],
      ['Shares with alpha but not in the benchmark are treated as having:', ['a benchmark weight of zero', 'an alpha of zero', 'infinite risk', 'the average weight'], 0, 'So they can be purchased as active positions.'],
      ['Expected dispersion rises with:', ['number of accounts and tracking error between them', 'IC', 'benchmark return', 'fees'], 0, 'More draws give a wider range.'],
      ['More frequent revision of the portfolio makes sense if:', ['alphas are precise and costs are low', 'alphas are uncertain', 'costs are high', 'dispersion is zero'], 0, 'Otherwise one trades on noise.'],
    ],
    sum: {
      formulas: [['alpha', T`$\sigma\cdot IC\cdot score$`, ''], ['neutral', T`$\alpha_n-\beta_n\alpha_B$`, ''], ['no-trade region', T`$-SC\le \alpha_n-2\lambda\psi MCAR_n\le PC$`, ''], ['risk aversion', T`$\lambda=IR/(2\psi^*)$`, ''], ['dispersion', T`$2\Phi^{-1}(0.5^{1/N})\psi$`, '']],
      mistakes: [['More constraints = better.', 'Hidden alphas.'], ['Rebalance every month.', 'If worthwhile.'], ['Dispersion must be 0.', 'Costs money.'], ['Optimiser is always best.', 'Only with good inputs.']],
      terms: [['score', 'standardised forecast'], ['MCAR', 'marginal contribution to active risk'], ['corner solution', 'extreme weights'], ['half-life of alpha', 'time until half has disappeared'], ['tilt', 'slight overweight in one characteristic']],
      goals: [['Inputs, refining', '<a href="#pc-ref">Part 1</a>, T1, T2, P1, P2'], ['Transaction costs', '<a href="#pc-tra">Part 2</a>, T3, P3, P4'], ['Techniques', '<a href="#pc-tec">Part 3</a>, T4'], ['Dispersion', '<a href="#pc-dis">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2im/alpha">Alpha and the Low-Risk Anomaly</a>. Next: <a href="#/frm2im/analytical">Portfolio Risk: Analytical Methods</a>.',
    },
    defs: { a: ['Expected active return', ''], l: ['Active risk aversion', ''], p: ['Active risk; ψ*: target', ''], T: ['Transaction cost', ''], s: ['Volatility', ''], C: ['Information coefficient', ''], S: ['Standardised forecast', ''], b: ['Beta of share n', ''], M: ['Marginal contribution to value added', ''], m: ['Marginal contribution to active risk', ''], c: ['Selling cost (SC), purchase cost (PC)', ''], I: ['Information ratio', ''], N: ['Number of accounts', ''], h: ['Holdings', ''] },
    symbols: [['\\alpha_P', 'a'], ['\\alpha_n^{BN}', 'a'], ['\\alpha_n', 'a'], ['\\alpha_B', 'a'], ['\\alpha', 'a'], ['\\lambda_A', 'l'], ['\\lambda', 'l'], ['\\psi_P^2', 'p'], ['\\psi^*', 'p'], ['\\psi', 'p'], ['MCVA_n', 'M'], ['MCAR_n', 'm'], ['MCAR', 'm'], ['SC_n', 'c'], ['PC_n', 'c'], ['TC', 'T'], ['IC', 'C'], ['IR', 'I'], ['score', 'S'], ['\\beta_n', 'b'], ['\\sigma', 's'], ['N', 'N'], ['h', 'h']],
    terms: [['optimiser', 'Program that searches for the best weights.'], ['benchmark', 'Portfolio used for comparison.'], ['covariances', 'Measure of common movement of returns.']],
  });
})();
