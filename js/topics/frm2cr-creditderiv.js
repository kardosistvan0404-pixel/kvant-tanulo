/* FRM Part II · Credit Risk · Credit Derivatives
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), qn = p => { let a = -9, b = 9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (N(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const cds = (l, R, r, n) => { let A = 0, B = 0, C = 0; const rows = []; for (let i = 1; i <= n; i++) { const V = Math.exp(-l * i), q = Math.exp(-l * (i - 1)) - V, d = Math.exp(-r * i), m = Math.exp(-r * (i - 0.5)); A += V * d; B += 0.5 * q * m; C += (1 - R) * q * m; rows.push([i, V, q, V * d, 0.5 * q * m, (1 - R) * q * m]); } return { A, B, C, D: A + B, s: C / (A + B), rows }; };
  const pmf = (n, q) => { if (q > 0.5) return pmf(n, 1 - q).reverse(); const o = []; let x = (1 - q) ** n; for (let k = 0; k <= n; k++) { o.push(x); x *= (n - k) / (k + 1) * q / (1 - q); } return o; };
  const FG = Array.from({ length: 40 }, (_, i) => -5 + 0.25 * (i + 0.5));
  const cdo = (l, rho, R, TR) => { const r = 0.03, n = 125, st = 0.5, K = 10, E = TR.map(() => [1]); const pr = TR.map(([a, b]) => Array.from({ length: n + 1 }, (_, k) => { const L = k * (1 - R) / n; return Math.max(0, Math.min(1, (b - L) / (b - a))); })); for (let j = 1; j <= K; j++) { const c = qn(1 - Math.exp(-l * j * st)), e = TR.map(() => 0); FG.forEach(F0 => { const P0 = pmf(n, Math.min(1 - 1e-12, Math.max(1e-14, N((c - Math.sqrt(rho) * F0) / Math.sqrt(1 - rho))))), w = phi(F0) * 0.25; TR.forEach((_, t) => { let s = 0; for (let k = 0; k <= n; k++) s += P0[k] * pr[t][k]; e[t] += w * s; }); }); e.forEach((x, t) => E[t].push(x)); } return E.map(e => { let A = 0, B = 0, C = 0; for (let j = 1; j <= K; j++) { const m = Math.exp(-r * (j - 0.5) * st); A += st * e[j] * Math.exp(-r * j * st); B += 0.5 * st * (e[j - 1] - e[j]) * m; C += (e[j - 1] - e[j]) * m; } return [C / (A + B), 1 - e[K]]; }); };
  const TR0 = [[0, 0.03], [0.03, 0.07], [0.07, 0.1], [0.1, 0.15], [0.15, 0.3]], TN = ['0 to 3%', '3 to 7%', '7 to 10%', '10 to 15%', '15 to 30%'];

  function vizCds(root) {
    const f = frame(root, 'Valuing a CDS step by step', 'Annual payments, default in the middle of the year.');
    const l = slider(f.ctr, { label: 'Hazard rate', min: 0.001, max: 0.2, step: 0.001, value: 0.025, format: p1 }, upd);
    const R = slider(f.ctr, { label: 'Recovery', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Term (years)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Spread at which we bought protection earlier (bp)', min: 0, max: 1000, step: 10, value: 150, format: n0 }, upd);
    function upd() {
      const c = cds(l.value, R.value, r.value, n.value), v = c.C - k.value / 1e4 * c.D;
      f.plot.innerHTML = table(['Year', 'Survival', 'Default in the year', 'PV premium', 'PV accrued', 'PV compensation'], c.rows.map(x => [String(x[0]), ...x.slice(1).map(n4)]));
      f.out.innerHTML = `<span>Fair spread: <b>${n1(c.s * 1e4)} bp</b></span><span>Risky annuity: <b>${n3(c.D)}</b></span><span>Value of our contract: <b>${h2(v)}</b> of notional</span>`;
      explain(f.calc, [
        ['Sums:', T`\text{premium} = ${F(c.A, 4)}\,s,\quad\text{accrued} = ${F(c.B, 4)}\,s,\quad\text{compensation} = ${F(c.C, 5)}`],
        ['Fair spread:', T`s = \frac{${F(c.C, 5)}}{${F(c.D, 4)}} = ${F(c.s * 1e4, 1)}\ \text{bp}\quad\left(\lambda(1-R) = ${F(l.value * (1 - R.value) * 1e4, 0)}\right)`],
        ['Old contract at another spread:', T`${F(c.C, 5)} - ${F(k.value / 1e4, 4)}\cdot ${F(c.D, 4)} = ${P(v, 2)}`],
      ]);
    }
    upd();
  }

  function vizIdx(root) {
    const f = frame(root, 'Fixed coupon and upfront payment', 'Index with 125 companies, notional in million.');
    const s = slider(f.ctr, { label: 'Market spread (bp)', min: 10, max: 1000, step: 5, value: 145, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Fixed coupon (bp)', min: 100, max: 500, step: 400, value: 100, format: n0 }, upd);
    const D = slider(f.ctr, { label: 'Risky annuity (duration)', min: 1, max: 8, step: 0.1, value: 4.3, format: n1 }, upd);
    const K = slider(f.ctr, { label: 'Notional', min: 5, max: 500, step: 5, value: 50, format: n0 }, upd);
    const s9 = slider(f.ctr, { label: 'Spread later (bp)', min: 10, max: 1000, step: 5, value: 180, format: n0 }, upd);
    function upd() {
      const pr = 100 - 100 * D.value * (s.value - c.value) / 1e4, U = K.value * 1e6 * (100 - pr) / 100, G = D.value * (s9.value - s.value) / 1e4 * K.value * 1e6, X = linspace(10, 1000, 50);
      draw(f.plot, { height: 180, x: { domain: [0, 1000], label: 'Spread later (bp)', format: n0 }, y: { domain: [Math.min(-1, D.value * (10 - s.value) / 1e4 * K.value) * 1.05, D.value * (1000 - s.value) / 1e4 * K.value * 1.05 + 0.1], label: 'Gain of the buyer (million)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, D.value * (x - s.value) / 1e4 * K.value]), color: C1, width: 3 }, { type: 'hline', value: 0, color: MUTED }, { type: 'points', data: [[s9.value, G / 1e6]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Price: <b>${n3(pr)}</b></span><span>${U >= 0 ? 'Buyer of protection pays' : 'Buyer of protection receives'} <b>${n0(Math.abs(U))}</b> upfront</span><span>Later gain: <b>${s0(G)}</b></span>`;
      explain(f.calc, [
        ['Price:', T`100 - 100\cdot ${F(D.value, 1)}\cdot(${F(s.value / 1e4, 4)} - ${F(c.value / 1e4, 4)}) = ${F(pr, 3)}`],
        ['Gain from widening, without any default:', T`${F(D.value, 1)}\cdot ${FP((s9.value - s.value) / 1e4, 4)}\cdot ${F(K.value, 0)}\ \text{m} = ${F(G, 0)}`],
        ['The approximation treats the annuity as constant; with large changes it falls.', null],
      ]);
    }
    upd();
  }

  function vizBas(root) {
    const f = frame(root, 'Baskets: first or nth to default', 'Equal companies, five years.');
    const m = slider(f.ctr, { label: 'Number of companies', min: 2, max: 20, step: 1, value: 5, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Hazard rate', min: 0.002, max: 0.1, step: 0.001, value: 0.015, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.95, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const p = 1 - Math.exp(-5 * l.value), g = rr => { const c = qn(p), o = [0, 0, 0, 0]; FG.forEach(F0 => { const P0 = pmf(m.value, N((c - Math.sqrt(rr) * F0) / Math.sqrt(1 - rr))), w = phi(F0) * 0.25; let a = 0; [1, 2, 3].forEach(k => { a += P0[k - 1] || 0; o[k] += w * Math.max(0, 1 - a); }); }); return o; }, X = linspace(0, 0.95, 19).map(x => [x, g(x)]), A = g(r.value);
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Correlation', format: n1 }, y: { domain: [0, Math.max(...X.map(x => x[1][1])) * 1.08], label: 'Probability within 5 years', format: p0 }, legend: [{ label: 'at least one', color: C1 }, { label: 'at least two', color: C4 }, { label: 'at least three', color: C2 }], series: [[1, C1], [2, C4], [3, C2]].map(([k, c]) => ({ type: 'line', data: X.map(x => [x[0], x[1][k]]), color: c, width: 3 })).concat([{ type: 'vline', value: r.value, color: MUTED }]) });
      f.out.innerHTML = `<span>First: <b>${p1(A[1])}</b></span><span>Second: <b>${p1(A[2])}</b></span><span>Single name: ${p1(p)}</span>`;
      explain(f.calc, [
        ['Independent, at least one:', T`1 - (1 - ${F(p, 4)})^{${m.value}} = ${P(1 - (1 - p) ** m.value, 1)}`],
        ['With perfect correlation the basket behaves like a single company: every kind of protection would cost the same. Hence protection against the first default becomes cheaper with correlation, that against the last dearer.', null],
      ]);
    }
    upd();
  }

  function vizCdo(root) {
    const f = frame(root, 'Tranche spreads of a synthetic CDO', '125 companies, five years, interest 3%, half-yearly payments.');
    const l = slider(f.ctr, { label: 'Hazard rate', min: 0.002, max: 0.05, step: 0.001, value: 0.01, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0.05, max: 0.8, step: 0.05, value: 0.15, format: n2 }, upd);
    const R = slider(f.ctr, { label: 'Recovery', min: 0, max: 0.7, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Example: number of defaults', min: 0, max: 60, step: 1, value: 8, format: n0 }, upd);
    function upd() {
      const X = cdo(l.value, r.value, R.value, TR0), L = d.value * (1 - R.value) / 125;
      f.plot.innerHTML = table(['Tranche', 'Fair spread (bp)', 'Expected loss', `Loss with ${d.value} defaults`], X.map((x, i) => [TN[i], n1(x[0] * 1e4), p1(x[1]), p0(Math.min(1, Math.max(0, (L - TR0[i][0]) / (TR0[i][1] - TR0[i][0]))))]));
      f.out.innerHTML = `<span>Loss of the portfolio: <b>${p2(L)}</b></span><span>Equity <b>${n0(X[0][0] * 1e4)} bp</b>, top tranche <b>${n1(X[4][0] * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['Loss with the chosen number of defaults:', T`\frac{${d.value}\cdot ${F(1 - R.value, 2)}}{125} = ${P(L, 2)}`],
        ['Spread per tranche: compensation / (premium + accrued):', T`s = \frac{C}{A + B}`],
        ['Expected tranche amount: with given factor F binomially distributed, then averaged over F. Move the correlation: equity becomes cheaper, senior dearer.', null],
      ]);
    }
    upd();
  }

  function vizImp(root) {
    const f = frame(root, 'Implied correlation: one, two or no solution', 'Which correlation reproduces the market spread?');
    let k = 1; TN.forEach((t, i) => button(f, t, () => { k = i; upd(); }));
    const s = slider(f.ctr, { label: 'Market spread, as a multiple of the model spread at 0.15', min: 0.3, max: 2, step: 0.01, value: 0.97, format: n2 }, upd);
    const X = linspace(0.02, 0.9, 30), G = X.map(x => cdo(0.01, x, 0.4, TR0).map(y => y[0] * 1e4)), B0 = cdo(0.01, 0.15, 0.4, TR0).map(y => y[0] * 1e4);
    function upd() {
      const m = B0[k] * s.value, Y = G.map(g => g[k]), Z = []; for (let i = 1; i < Y.length; i++) if ((Y[i - 1] - m) * (Y[i] - m) < 0) Z.push(X[i - 1] + (X[i] - X[i - 1]) * (m - Y[i - 1]) / (Y[i] - Y[i - 1])); const mx = Math.max(...Y, m);
      draw(f.plot, { height: 200, x: { domain: [0, 0.92], label: 'Correlation', format: n1 }, y: { domain: [0, mx * 1.08], label: 'Spread (bp)', format: n0 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'hline', value: m, color: C2 }, { type: 'points', data: Z.map(z => [z, m]), color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Market: <b>${n1(m)} bp</b></span><span>Implied correlation: <b>${Z.length ? Z.map(n2).join(' or ') : 'no solution'}</b></span>`;
      explain(f.calc, [['Compound correlation: the value that reproduces the spread of one tranche. For the 3 to 7% tranche the curve first rises and then falls: two solutions or none are possible.', null], ['Base correlation avoids this: it refers to tranches from 0 to X, whose expected loss falls steadily with correlation. Values between them may be interpolated, though this may allow arbitrage.', null], ['If the model were right, all tranches would have the same implied correlation. The market shows a “smile” or skew instead.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/creditderiv', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Credit Derivatives',
    lead: 'A CDS separates two things that had always been sold together: the money and the risk. With this one could trade credit risk without owning a bond, bundle it, cut it into slices and argue about a number nobody can observe: correlation. This chapter values each step and shows where in 2007 the calculation broke down.',
    tex: T`\htmlClass{c-prem}{s} = \frac{(1-R)\sum q_i\,d_{i-\frac12}}{\sum\left(\htmlClass{c-beta}{V_i}\,d_i + \tfrac12 q_i\,d_{i-\frac12}\right)}`,
    legend: [['c-prem', 'fair spread'], ['c-beta', 'premium is only paid while the company survives']],
    story: [
      ['cd-cds', '<circle cx="24" cy="32" r="14" fill="currentColor"/><circle cx="96" cy="32" r="14" fill="var(--hero-accent)"/><path d="M40 26 H80 M80 38 H40" stroke="currentColor" stroke-width="5"/>', 'CDS valuation', 'Premium against compensation'],
      ['cd-idx', '<g fill="currentColor"><rect x="20" y="10" width="10" height="10"/><rect x="36" y="10" width="10" height="10"/><rect x="52" y="10" width="10" height="10"/><rect x="20" y="26" width="10" height="10"/><rect x="36" y="26" width="10" height="10"/><rect x="52" y="26" width="10" height="10"/><rect x="20" y="42" width="10" height="10"/><rect x="36" y="42" width="10" height="10"/><rect x="52" y="42" width="10" height="10"/></g><path d="M70 31 H102 M92 21 L104 31 L92 41" stroke="var(--hero-accent)" stroke-width="6" fill="none"/>', 'Indices', '125 names in one trade'],
      ['cd-cdo', '<rect x="34" y="6" width="52" height="24" fill="currentColor"/><rect x="34" y="32" width="52" height="12" fill="currentColor" opacity=".5"/><rect x="34" y="46" width="52" height="12" fill="var(--hero-accent)"/>', 'CDOs', 'Slices of loss'],
      ['cd-imp', '<path d="M12 14 C30 54 80 54 108 14" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 56 H110" stroke="currentColor" stroke-width="4"/>', 'Implied correlation', 'The smile of the market'],
    ],
    secs: [
      ['cd-theory', '0. Theory', 'Separating money from risk', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Buyer of protection</b><p>Pays the spread, receives compensation on default.</p></div>
<div><b>Reference entity</b><p>Company whose default matters; it is not a party.</p></div>
<div><b>Accrued premium</b><p>Part of the spread up to the time of default.</p></div>
<div><b>Risky annuity</b><p>Present value of 1 a year as long as the company survives.</p></div>
<div><b>CDX, iTraxx</b><p>Indices of 125 investment grade names each, renewed every six months.</p></div>
<div><b>Synthetic CDO</b><p>Portfolio of CDS whose losses are borne by tranches.</p></div>
<div><b>Attachment and detachment point</b><p>From and to which portfolio loss a tranche is liable.</p></div>
<div><b>Total return swap</b><p>Exchange of the whole return on a bond for interest plus spread.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1994 a team at J.P. Morgan was looking for a way of lending billions to Exxon without tying up capital: the European development bank took over the risk in exchange for a fee. In 1997 the same team bundled the risk of 307 companies and called it BISTRO: the first synthetic CDO. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: corporate bond = safe bond + sold CDS</h3>
<p>Whoever sells protection bears the same credit risk as the holder of a bond, but needs no money for it. And whoever buys protection without owning a bond bets against the company, which had hardly been possible before.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risk-neutral hazard rate, independent of interest rates.</b></p>
<p><b>2. Same recovery for calibration and valuation.</b> Then its level hardly matters for a CDS. For binary CDS it matters a lot.</p>
<p><b>3. One correlation for all pairs.</b> The market contradicts this with every tranche price.</p>
</div>`],
      ['cd-cds', '1. CDS valuation', 'Premium against compensation', T`
<viz vizCds>
<table class="t"><thead><tr><th>Variant</th><th>Feature</th></tr></thead><tbody>
<tr><td>Binary CDS</td><td>pays a fixed amount; spread = normal spread / (1 − R): with both one can read the market’s recovery</td></tr>
<tr><td>Forward CDS, CDS option</td><td>ends without payment if the company defaults before the start</td></tr>
<tr><td>Total return swap</td><td>passes on price changes as well, and is a form of funding; spread depends on the receiver’s credit quality</td></tr>
</tbody></table>
<deal dealTrs>
<p>Counterparty risk: with wrong-way risk (seller and reference entity fail together) protection is worth least when it is needed. Exposure jumps at the moment of default, so daily margin helps less.</p>`],
      ['cd-idx', '2. Indices', '125 names in one trade', T`
<viz vizIdx>
<p>If a company of the index defaults, protection for it is settled (1/125 of notional), and the rest continues. Index spread and the average of single spreads differ slightly.</p>`],
      ['cd-cdo', '3. CDOs', 'Slices of loss', T`
<viz vizBas>
<viz vizCdo>
<h3>Cash and synthetic</h3>
<p>Cash CDO: bonds are bought. Synthetic: CDS are sold, and money is invested safely if at all. Single-tranche trading: standard tranches are traded without a portfolio ever existing.</p>
<p>Failure in 2007: too low PDs, too low correlation, and in CDOs of CDOs mezzanine pieces that all failed together: like a far out-of-the-money put on the economy, nearly always no loss, but a total one in the bad year. See <a href="#/frm2cr/structured">Structured credit risk</a>.</p>`],
      ['cd-imp', '4. Implied correlation', 'The smile of the market', T`
<viz vizImp>
<h3>Other models</h3>
<ul><li>different hazard rates and correlations per company;</li><li>other copulas: Student t, Clayton, double t (more joint extremes);</li><li>random factor loadings: correlation rises in bad times;</li><li>implied copula: distribution of hazard rates fitted to market prices;</li><li>dynamic models: development of losses over time.</li></ul>`],
      ['cd-prac', 'In practice', 'Hedging a credit portfolio with an index', T`
<ol class="steps">
<li><b>Measure risk</b><span class="who">portfolio manager</span><p>Bonds for 80 million, spread duration 4.6.</p></li>
<li><b>Sensitivity</b><span class="who">portfolio manager</span><p>36,800 per basis point.</p></li>
<li><b>Choose the index</b><span class="who">portfolio manager</span><p>iTraxx Europe, current series, five years, annuity 4.4.</p></li>
<li><b>Hedge ratio</b><span class="who">analyst</span><p>Own bonds move 1.1 times as much: 92 million.</p></li>
<li><b>Trade</b><span class="who">trader</span><p>Coupon 100, market 72 bp: receives 1.13 million upfront.</p></li>
<li><b>Clear</b><span class="who">operations</span><p>Clearing house, initial margin 1.6 million.</p></li>
<li><b>Monitor the basis</b><span class="who">risk analyst</span><p>Bonds widened by 30, index by 22 bp.</p></li>
<li><b>Roll</b><span class="who">trader</span><p>Into the new series in March and September.</p></li>
</ol>`],
    ],
    deals: { dealTrs: { w: 740, h: 180, aria: 'Total return swap', nodes: { B: { x: 95, y: 80, label: 'Bond', sub: 'owned by the payer', kind: 'mkt', w: 140 }, P: { x: 370, y: 80, label: 'Payer (bank)', sub: 'keeps the bond', kind: 'bank', w: 150 }, R: { x: 650, y: 80, label: 'Receiver (fund)', sub: 'bears all risks', kind: 'me', w: 150 } }, edges: [{ from: 'B', to: 'P', label: 'coupon', color: 'c1' }, { from: 'P', to: 'R', label: 'total return', color: 'c1', lane: 1 }, { from: 'R', to: 'P', label: 'rate + spread', color: 'c4', lane: 1 }], caption: 'Economically the fund has bought the bond on credit. If its price falls, the fund pays the difference to the bank.' } },
    viz: { vizCds, vizIdx, vizBas, vizCdo, vizImp },
    qa: [
      ['How is the fair spread of a CDS determined?', 'The present value of payments by the buyer is set equal to the expected compensation. The buyer pays the spread while the company survives, plus the accrued part on default. Compensation is loss rate times default probability in each period, discounted. The fair spread is compensation divided by the risky annuity; approximately hazard rate times loss rate.', ['premium + accrued', 'compensation', 'λ(1−R)']],
      ['Why does recovery hardly influence the value of a normal CDS, but strongly that of a binary one?', 'Default probabilities are derived from observed spreads. A higher assumed recovery yields a higher default probability and a lower loss, which cancel out. With a binary CDS compensation is fixed, so only the default probability matters, and this depends on assumed recovery. The ratio of both spreads therefore shows the market’s recovery expectation.', ['two effects cancel', 'binary: only PD', 'ratio = 1 − R']],
      ['How does correlation affect the tranches of a CDO?', 'It leaves the expected loss of the portfolio unchanged but redistributes it. With higher correlation there are more years without any default, which benefits the equity tranche, and more years with very many, which harms senior tranches. Mezzanine tranches first lose and then gain. The seller of protection on equity is thus long correlation.', ['total unchanged', 'equity gains', 'senior loses']],
      ['Distinguish compound and base correlation.', 'Compound correlation is the value that reproduces the market spread of a single tranche. For mezzanine tranches there may be two solutions or none. Base correlation refers to tranches from zero up to a detachment point; it is usually unique and allows interpolation to non-standard tranches, although interpolated prices may contain arbitrage. Both show a skew, so the model is not right.', ['single tranche', 'from zero', 'uniqueness']],
      ['What is a total return swap and how does it differ from a CDS?', 'The payer passes on the entire return on a bond, including coupons and price changes, and receives a reference rate plus a spread. The receiver thus bears credit and market risk without buying the bond: a form of funding. A CDS pays only on a credit event. The spread in the total return swap depends on the receiver’s credit quality.', ['all price changes', 'funding', 'credit event only']],
    ],
    probs: [
      ['CDS spread (4 points)', 'Hazard rate 2.5%, R = 40%, five years: present value of premiums 4.250·s, accrued 0.057·s (together 4.307·s), expected compensation 0.06557. Fair spread? Value of protection bought earlier at 150 bp?', [
        ['Spread', T`$$0.06557/4.307 = 152.2\ \text{bp}$$`],
        ['Value', T`$$0.06557 - 0.0150\cdot 4.307 = 0.096\%\ \text{of notional}$$`]]],
      ['Upfront payment (3 points)', 'Spread 145 bp, coupon 100 bp, annuity 4.3, notional 50 million. Price and payment? Gain when the spread rises to 180 bp?', [
        ['Price', T`$$100 - 430\cdot 0.0045 = 98.065$$`],
        ['Payment', T`$$967{,}500$$`],
        ['Gain', T`$$4.3\cdot 0.0035\cdot 50\text{m} = 752{,}500$$`]]],
      ['Binary CDS (2 points)', 'Normal spread 145 bp, R = 40%. Spread of the binary CDS? What recovery is implied if it trades at 207 bp?', [
        ['Spread', T`$$145/0.6 = 242\ \text{bp}$$`],
        ['Recovery', T`$$1 - 145/207 = 30\%$$`]]],
      ['Basket (3 points)', 'Five companies, hazard rate 1.5%, five years. At least one default if independent? With perfect correlation?', [
        ['Independent', T`$$1 - e^{-5\cdot 0.075} = 31.3\%$$`],
        ['Perfect', T`$$1 - e^{-0.075} = 7.2\%$$`]]],
      ['Tranche loss (2 points)', '125 equal names, R = 40%, eight defaults. Loss of the portfolio, the 0 to 3% and the 3 to 7% tranche?', [
        ['Portfolio', T`$$\frac{8\cdot 0.6}{125} = 3.84\%$$`],
        ['Equity', T`$$100\%$$`],
        ['3 to 7%', T`$$\frac{0.84}{4} = 21\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Hedge fund Corvina sold protection on the equity tranche (0 to 3%) of a CDX index and bought protection on the 3 to 7% tranche. It also bought protection for 40 million on retailer Lumen at 320 bp; now the spread is 500 bp, with a risky annuity of 3.9. A binary CDS on Lumen costs 800 bp. In a crisis correlation rises sharply without changes in average spreads.</p>',
    mcq: [
      ['Case: gain on the Lumen CDS is about:', ['2.8 million', '7.2 million', '0.72 million', '24 million'], 0, '3.9 · 0.018 · 40 million.'],
      ['Case: the market’s recovery expectation for Lumen is:', ['37.5%', '62.5%', '40%', '60%'], 0, '1 − 500/800.'],
      ['Case: the rise in correlation affects the sold equity protection:', ['favourably, because total survival becomes more likely', 'unfavourably', 'not at all', 'only at maturity'], 0, 'The fund bears equity risk and is long correlation.'],
      ['Case: the implied correlation of the 3 to 7% tranche may be ambiguous because:', ['its spread first rises and then falls with correlation', 'it has no spread', 'it contains 125 names', 'recovery is uncertain'], 0, 'The same spread can be reproduced by two correlations.'],
      ['The fair spread with hazard rate 3% and recovery 40% is approximately:', ['180 bp', '300 bp', '120 bp', '500 bp'], 0, 'λ(1 − R).'],
      ['If the market spread is above the fixed coupon, at the start:', ['the buyer of protection pays an upfront amount', 'the seller pays', 'nothing is paid', 'the coupon is adjusted'], 0, 'The buyer pays too low a coupon later and compensates for this in advance.'],
      ['Protection against the first default in a basket becomes cheaper when:', ['correlation rises', 'correlation falls', 'names are added', 'hazard rates rise'], 0, 'Defaults then cluster and the probability that none occurs increases.'],
      ['Corporate bond minus risk-free bond corresponds economically to:', ['a sold CDS', 'a bought CDS', 'an interest rate swap', 'a share'], 0, 'The holder bears the credit risk and is paid for it.'],
      ['The receiver of a total return swap:', ['bears market and credit risk of the bond without buying it', 'only bears default risk', 'is the legal owner', 'receives a fixed rate'], 0, 'This makes it a form of leveraged funding.'],
      ['Base correlation refers to:', ['tranches from 0 up to a detachment point', 'a single mezzanine tranche', 'correlation in the base year', 'two companies'], 0, 'Therefore the solution is generally unique.'],
      ['An index company defaults with a recovery of 35%. Buyer of protection on 125 million of index notional receives:', ['650,000', '1,000,000', '350,000', '81.25 million'], 0, '125 million / 125 · 65%.'],
      ['What did the failure of AAA tranches of CDOs of mezzanine ABS show?', ['Mezzanine pieces had a very high joint dependence', 'Recovery was too high', 'CDS do not work', 'Equity tranches were safer'], 0, 'They were all exposed to the same nationwide housing factor.'],
    ],
    sum: {
      formulas: [['fair spread', 'compensation / risky annuity', T`$\approx\lambda(1-R)$`], ['price of index', T`$100-100D(s-c)$`, ''], ['gain', T`$D\cdot\Delta s\cdot\text{notional}$`, 'buyer of protection'], ['tranche loss', T`$\tfrac{L-a}{b-a}$`, 'between 0 and 1']],
      mistakes: [['Profit on CDS needs a default.', 'Widening is enough.'], ['Correlation changes portfolio EL.', 'Only distribution.'], ['Binary spread independent of R.', 'Divide by 1 − R.'], ['TRS = CDS.', 'All price changes.']],
      terms: [['series', 'version of an index, new every six months'], ['CDO²', 'CDO of CDO tranches'], ['long correlation', 'gains if correlation rises'], ['skew', 'implied correlation differing by tranche'], ['single tranche trading', 'trading tranches without a portfolio']],
      goals: [['CDS valuation, variants, TRS', '<a href="#cd-cds">Part 1</a>, T1, T2, T5, P1, P3'], ['Indices, fixed coupon', '<a href="#cd-idx">Part 2</a>, P2'], ['Baskets, synthetic CDO', '<a href="#cd-cdo">Part 3</a>, T3, P4, P5'], ['Implied correlation, alternatives', '<a href="#cd-imp">Part 4</a>, T4']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/derivcredit">Credit Risk in Derivatives</a>. Next: <a href="#/frm2cr/derivatives2">Derivatives and Counterparty Risk</a>.',
    },
    defs: { s: ['CDS spread', ''], R: ['Recovery rate', ''], q: ['Default probability in year i', ''], d: ['Discount factor', ''], V: ['Survival probability up to year i', ''], A: ['Present value of premiums per unit of spread', ''], B: ['Present value of accrued premiums', ''], C: ['Present value of expected losses', ''], l: ['Hazard rate', ''], D: ['Risky annuity', 'Also called CDS duration.'] },
    symbols: [['s', 's'], ['R', 'R'], ['q_i', 'q'], ['d_i', 'd'], ['V_i', 'V'], ['A', 'A'], ['B', 'B'], ['C', 'C'], [T`\lambda`, 'l'], ['D', 'D']],
    terms: [['mezzanine', 'Middle tranches.'], ['investment grade', 'Rated BBB− or better.'], ['arbitrage', 'Riskless profit without own money.']],
  });
})();
