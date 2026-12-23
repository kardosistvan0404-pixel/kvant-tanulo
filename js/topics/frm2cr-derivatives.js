/* FRM Part II · Credit Risk · Credit Risks and Credit Derivatives
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, call = (V, X, r, s, t) => { if (V <= 0) return 0; const d = (Math.log(V / X) + (r + s * s / 2) * t) / s / Math.sqrt(t); return V * N(d) - X * Math.exp(-r * t) * N(d - s * Math.sqrt(t)); };
  function vizMer(root) {
    const f = frame(root, 'Equity and debt as options on the assets', 'Zero-coupon debt; default only at maturity.');
    const V = slider(f.ctr, { label: 'Value of the company', min: 40, max: 300, step: 5, value: 150, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of its value', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const t0 = slider(f.ctr, { label: 'Maturity of the debt (years)', min: 1, max: 15, step: 1, value: 5, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const X = 100, t = t0.value, S = call(V.value, X, r.value, s.value, t), D = V.value - S, sp = -Math.log(D / X) / t - r.value, d1 = (Math.log(V.value / X) + (r.value + s.value ** 2 / 2) * t) / s.value / Math.sqrt(t), d2 = d1 - s.value * Math.sqrt(t), G = linspace(10, 300, 60), PV = X * Math.exp(-r.value * t);
      draw(f.plot, { height: 210, x: { domain: [0, 300], label: 'Value of the company', format: n0 }, y: { domain: [0, 230], label: 'Value today', format: n0 }, legend: [{ label: 'equity (call)', color: C1 }, { label: 'debt', color: C4 }], series: [{ type: 'line', data: G.map(v => [v, call(v, X, r.value, s.value, t)]), color: C1, width: 3 }, { type: 'line', data: G.map(v => [v, v - call(v, X, r.value, s.value, t)]), color: C4, width: 3 }, { type: 'hline', value: PV, color: MUTED }, { type: 'points', data: [[V.value, S], [V.value, D]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Equity: <b>${n2(S)}</b></span><span>Debt (face value 100): <b>${n2(D)}</b></span><span>Credit spread: <b>${n0(sp * 1e4)} bp</b></span><span>Volatility of equity: <b>${p0(N(d1) * s.value * V.value / S)}</b></span>`;
      explain(f.calc, [
        ['Equity = call with the face value as exercise price:', T`S = ${F(V.value, 0)}\,N(${F(d1, 2)}) - 100\,e^{-${F(r.value * t, 2)}}N(${F(d2, 2)}) = ${F(S, 2)}`],
        ['Debt = the rest = safe debt minus a put:', T`D = ${F(V.value, 0)} - ${F(S, 2)} = ${F(D, 2)} = ${F(PV, 2)} - ${F(PV - D, 2)}`],
        ['Spread:', T`s = -\frac1{${t}}\ln\frac{${F(D, 2)}}{100} - ${P(r.value, 1)} = ${P(sp, 2)}`],
        ['Risk-neutral default probability:', T`N(-d_2) = ${P(N(-d2), 1)}`],
      ]);
    }
    upd();
  }

  function vizTerm(root) {
    const f = frame(root, 'Spread and maturity', 'Three companies: strong, medium, already over-indebted.');
    const s = slider(f.ctr, { label: 'Volatility of the company’s value', min: 0.1, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const X = linspace(0.5, 15, 58), g = (V, t) => (-Math.log((V - call(V, 100, r.value, s.value, t)) / 100) / t - r.value) * 1e4, L = [[200, C1, 'assets 200'], [130, C4, 'assets 130'], [90, C2, 'assets 90']];
      draw(f.plot, { height: 210, x: { domain: [0, 15], label: 'Maturity in years', format: n0 }, y: { domain: [0, 1500], label: 'Spread (bp)', format: n0 }, legend: L.map(l => ({ label: l[2], color: l[1] })), series: L.map(l => ({ type: 'line', data: X.map(t => [t, Math.max(0, g(l[0], t))]).filter(p => p[1] <= 1500), color: l[1], width: 3 })) });
      f.out.innerHTML = `<span>5 years: ${L.map(l => `<b>${n0(g(l[0], 5))}</b>`).join(' / ')} bp</span>`;
      explain(f.calc, [
        ['Strong company: the spread is almost zero for short maturities and rises, since things can only get worse.', null],
        ['Company with debts above its assets: the spread falls with maturity, because time gives hope of recovery.', null],
        ['A higher risk-free rate lowers the spread in this model: assets grow faster on average in the risk-neutral world.', null],
      ]);
    }
    upd();
  }

  function vizSub(root) {
    const f = frame(root, 'Senior and subordinated debt', 'Face value: senior 70, subordinated 30.');
    const V = slider(f.ctr, { label: 'Value of the company', min: 20, max: 250, step: 5, value: 150, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.05, max: 0.7, step: 0.01, value: 0.25, format: p0 }, upd);
    const t0 = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 15, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const r = 0.04, t = t0.value, a = v => call(v, 70, r, s.value, t), b = v => call(v, 100, r, s.value, t), G = linspace(5, 250, 60), v = V.value, up = (call(v, 70, r, s.value + 0.01, t) - call(v, 100, r, s.value + 0.01, t)) - (a(v) - b(v));
      draw(f.plot, { height: 210, x: { domain: [0, 250], label: 'Value of the company', format: n0 }, y: { domain: [0, 80], label: 'Value today', format: n0 }, legend: [{ label: 'senior', color: C1 }, { label: 'subordinated', color: C2 }, { label: 'equity (up to 80)', color: MUTED }], series: [{ type: 'line', data: G.map(x => [x, x - a(x)]), color: C1, width: 3 }, { type: 'line', data: G.map(x => [x, a(x) - b(x)]), color: C2, width: 3 }, { type: 'line', data: G.map(x => [x, b(x)]).filter(p => p[1] <= 80), color: MUTED, width: 3 }, { type: 'vline', value: v, color: C4 }] });
      f.out.innerHTML = `<span>Senior: <b>${n2(v - a(v))}</b></span><span>Subordinated: <b>${n2(a(v) - b(v))}</b></span><span>One point more volatility changes subordinated debt by <b>${s2(up)}</b></span>`;
      explain(f.calc, [
        ['Subordinated = call with exercise price 70 minus call with 100:', T`${F(a(v), 2)} - ${F(b(v), 2)} = ${F(a(v) - b(v), 2)}`],
        [up > 0 ? 'Here subordinated debt behaves like equity: it benefits from more risk, since it would hardly get anything otherwise.' : 'Here subordinated debt behaves like ordinary debt: more risk harms it.', null],
      ]);
    }
    upd();
  }

  function vizPlus(root) {
    const f = frame(root, 'CreditRisk+: number of defaults', 'Many loans; the average default rate fluctuates with the economy (gamma distributed).');
    const n = slider(f.ctr, { label: 'Expected number of defaults', min: 1, max: 40, step: 1, value: 10, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Fluctuation of the default rate (std / mean)', min: 0.05, max: 1.2, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const M = n.value, a = 1 / s.value ** 2, q = M / (M + a), po = [], nb = []; let x = Math.exp(-M), y = (1 - q) ** a; const K = Math.ceil(M + 5 * M * s.value + 10); for (let k = 0; k <= K; k++) { po.push([k, x]); nb.push([k, y]); x *= M / (k + 1); y *= (a + k) / (k + 1) * q; }
      const qf = d => { let c = 0; for (const [k, p] of d) { c += p; if (c >= 0.99) return k; } return K; };
      draw(f.plot, { height: 200, x: { domain: [0, K], label: 'Defaults', format: n0 }, y: { domain: [0, Math.max(...po.map(p => p[1]), ...nb.map(p => p[1])) * 1.1], label: 'Probability', format: p0 }, legend: [{ label: 'fixed rate (Poisson)', color: MUTED }, { label: 'fluctuating rate', color: C2 }], series: [{ type: 'line', data: po, color: MUTED, width: 2 }, { type: 'line', data: nb, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>99% quantile: fixed <b>${qf(po)}</b>, fluctuating <b>${qf(nb)}</b> defaults</span>`;
      explain(f.calc, [
        ['Independent defaults follow the Poisson distribution:', T`P(n) = \frac{e^{-${M}}\,${M}^n}{n!}`],
        ['If the rate itself is random, the variance rises:', T`\mathrm{Var} = ${M} + (${F(s.value, 2)}\cdot ${M})^2 = ${F(M + (s.value * M) ** 2, 1)}`],
        ['The common economy creates default correlation without anyone having to model it directly.', null],
      ]);
    }
    upd();
  }

  function vizProd(root) {
    const f = frame(root, 'Credit default swap or total return swap?', 'Bond of 10 million, coupon 6%, one year.');
    const p = slider(f.ctr, { label: 'Price of the bond after one year (% of face value)', min: 20, max: 110, step: 1, value: 92, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'CDS premium', min: 0.002, max: 0.08, step: 0.001, value: 0.018, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'TRS financing rate', min: 0, max: 0.08, step: 0.001, value: 0.042, format: p1 }, upd);
    let df = false; button(f, 'Default: yes / no', () => { df = !df; upd(); });
    function upd() {
      const B = df ? (p.value - 100) / 100 : 0.06 + (p.value - 100) / 100, cds = -c.value + (df ? (100 - p.value) / 100 : 0), trs = l.value - B;
      f.plot.innerHTML = table(['Million', 'Bond alone', 'Hedge', 'Bond + hedge'], [['CDS bought', h2(B * 10).replace('%', ''), '', ''], ['TRS: return paid away', '', '', '']].map((r, i) => { const k = i ? trs : cds, g = x => s2(x * 10); return [r[0], g(B), g(k), g(B + k)]; }));
      f.out.innerHTML = `<span>${df ? '<b>Default</b>: coupon lost, price = recovery' : 'No default: the price only reflects the market’s opinion'}</span>`;
      explain(f.calc, [
        ['CDS: pays only on default, the difference from face value.', df ? T`10\cdot(${F(1 - p.value / 100, 2)} - ${F(c.value, 3)}) = ${F(cds * 10, 2)}` : T`-10\cdot ${F(c.value, 3)} = ${F(cds * 10, 2)}`],
        ['TRS: the holder passes on the coupon and price change and receives the financing rate; hedged against default, spread and interest rate risk.', T`10\cdot(${F(l.value, 3)} - ${FP(B, 3)}) = ${F(trs * 10, 2)}`],
      ]);
    }
    upd();
  }

  function vizVul(root) {
    const f = frame(root, 'Credit risk of a derivative', 'Option bought from a bank that may default (vulnerable option), or a swap.');
    const v = slider(f.ctr, { label: 'Value without default risk', min: 1, max: 20, step: 0.5, value: 8, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Default probability of the seller', min: 0, max: 0.3, step: 0.005, value: 0.05, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss given default', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Exposure at default relative to the average', min: 0.3, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const loss = Math.min(1, p.value * l.value * w.value) * v.value;
      f.plot.innerHTML = bars([{ label: 'Without default risk', off: 0, w: 100 * v.value / 20, color: MUTED, text: n2(v.value) }, { label: 'With default risk', off: 0, w: 100 * (v.value - loss) / 20, color: C1, text: n2(v.value - loss) }]);
      f.out.innerHTML = `<span>Discount for credit risk: <b>${n3(loss)}</b></span><span>${w.value > 1 ? 'Wrong-way risk: the option is worth more precisely when the seller fails' : w.value < 1 ? 'Right-way risk' : 'Independent'}</span>`;
      explain(f.calc, [
        ['Vulnerable option:', T`c^* = ${F(v.value, 2)}\,(1 - ${F(p.value, 3)}\cdot ${F(l.value, 2)}\cdot ${F(w.value, 1)}) = ${F(v.value - loss, 3)}`],
        ['With an option only the buyer has credit risk. With a swap both sides do: its value may be positive for either. Principal of an interest rate swap is not exchanged, so exposure is much smaller than for a loan.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/derivatives', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 5',
    title: 'Credit Risks and Credit Derivatives',
    lead: 'Whoever owns shares of an indebted company holds an option: if things go well, everything above the debt is theirs; if not, they walk away. This idea from 1974 makes credit risk accessible to option theory. It explains spreads, the odd behaviour of subordinated debt, and why it became possible to trade default like any other risk.',
    tex: T`D = \htmlClass{c-beta}{F e^{-rT}} - \htmlClass{c-prem}{\text{put}(V, F)} = V - \text{call}(V, F)`,
    legend: [['c-beta', 'debt without default risk'], ['c-prem', 'right of the owners to walk away']],
    story: [
      ['cx-mer', '<path d="M12 54 H60 L106 12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 54 L60 22 H108" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Merton model', 'Shares are a call'],
      ['cx-sub', '<rect x="24" y="8" width="72" height="14" fill="currentColor"/><rect x="24" y="26" width="72" height="12" fill="var(--hero-accent)"/><rect x="24" y="42" width="72" height="14" fill="currentColor" opacity=".4"/>', 'Subordinated debt', 'Half debt, half equity'],
      ['cx-port', '<path d="M12 54 V40 M24 54 V22 M36 54 V12 M48 54 V18 M60 54 V28 M72 54 V38" stroke="currentColor" stroke-width="8"/><path d="M84 54 V46 M96 54 V49 M108 54 V51" stroke="var(--hero-accent)" stroke-width="8"/>', 'Portfolio models', 'Three commercial approaches'],
      ['cx-cds', '<rect x="8" y="20" width="34" height="24" rx="4" fill="currentColor"/><rect x="78" y="20" width="34" height="24" rx="4" fill="currentColor"/><path d="M44 26 H74 M68 20 L75 26 L68 32" stroke="var(--hero-accent)" stroke-width="4" fill="none"/><path d="M76 40 H46 M52 34 L45 40 L52 46" stroke="currentColor" stroke-width="4" fill="none"/>', 'Credit default swaps', 'Passing on default risk'],
    ],
    secs: [
      ['cx-theory', '0. Theory', 'The right to walk away', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Limited liability</b><p>Owners lose at most their stake.</p></div>
<div><b>Call, put</b><p>Right to buy or sell at a fixed price.</p></div>
<div><b>Face value F</b><p>Amount due at maturity.</p></div>
<div><b>Credit spread</b><p>Yield above the risk-free one.</p></div>
<div><b>Subordinated</b><p>Paid only after senior creditors have received everything.</p></div>
<div><b>Risk-neutral probability</b><p>Probability contained in prices, higher than the actual one.</p></div>
<div><b>Credit derivative</b><p>Contract whose payment depends on credit quality.</p></div>
<div><b>Vulnerable option</b><p>Option whose seller may default.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Black and Scholes already wrote in their article of 1973 that shares were options on the company; the title even mentions “corporate liabilities”. Merton worked this out in 1974. The first credit default swap was created in 1994 when J.P. Morgan wanted to pass on the risk of a credit line for Exxon without offending the customer by selling the loan. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a lender sells a put</h3>
<p>A lender to a risky company in effect does two things: lends safely, and sells the owners the right to hand over the company instead of repaying. The credit spread is the premium for this put.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Simple capital structure:</b> one zero-coupon debt. In reality there are many maturities, coupons and credit lines.</p>
<p><b>2. Default only at maturity</b> and without costs. Lawyers and lost customers easily consume 10 to 20% of value.</p>
<p><b>3. The company’s value is observable, tradable, and moves without jumps.</b> It is not; it has to be derived from the share price.</p>
<p><b>4. Strict order of rank.</b> In court proceedings owners and junior creditors often get something although senior ones suffer losses.</p>
</div>`],
      ['cx-mer', '1. Merton model', 'Shares are a call', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Equity</span>$$S = V N(d_1) - F e^{-r(T-t)}N(d_2),\quad d_1 = \frac{\ln\frac{V}{F e^{-r(T-t)}}}{\sigma\sqrt{T-t}} + \frac{\sigma\sqrt{T-t}}{2}$$</div><div class="fcard"><span class="flabel">Volatility of equity</span>$$\sigma_S = N(d_1)\frac{V}{S}\,\sigma$$</div><div class="fcard"><span class="flabel">Spread</span>$$-\frac{1}{T-t}\ln\frac{D}{F} - r$$</div></div>
<viz vizMer>
<viz vizTerm>
<h3>How does one find V and σ?</h3>
<p>Share price and share volatility are known: two equations for two unknowns, solved by trial. Alternatively, V can be replicated with a listed bond and share, if both exist.</p>
<p>With random interest rates the spread also depends on the correlation between the company’s value and rates; for the usual values the effect is small compared with that of V and σ.</p>`],
      ['cx-sub', '2. Subordinated debt', 'Half debt, half equity', T`
<viz vizSub>
<p>For the management this creates a temptation: shortly before bankruptcy, risky projects benefit owners and even subordinated creditors at the expense of the senior ones (asset substitution). Covenants are the answer.</p>`],
      ['cx-port', '3. Portfolio models', 'Three commercial approaches', T`
<table class="t"><thead><tr><th></th><th>CreditRisk+</th><th>CreditMetrics</th><th>KMV</th></tr></thead><tbody>
<tr><td>Origin</td><td>Credit Suisse</td><td>J.P. Morgan</td><td>KMV, now Moody’s</td></tr>
<tr><td>Losses from</td><td>default only</td><td>default and rating changes</td><td>default (and changes in expected default frequency)</td></tr>
<tr><td>Cause</td><td>none: default rate fluctuates</td><td>migration matrix plus correlation of asset returns</td><td>company’s value (Merton) with factor model</td></tr>
<tr><td>Calculation</td><td>formula</td><td>simulation</td><td>simulation or approximation</td></tr>
<tr><td>Default probability</td><td>per grade, given</td><td>per grade, averages</td><td>per company, from share price, daily</td></tr>
</tbody></table>
<viz vizPlus>
<p>In more depth: <a href="#/frm2cr/portfolio">Portfolio credit risk</a> and <a href="#/frm2cr/creditvar">Credit value at risk</a>.</p>`],
      ['cx-cds', '4. Credit default swaps', 'Passing on default risk', T`
<deal dealCds>
<deal dealTrs>
<viz vizProd>
<table class="t"><thead><tr><th>Instrument</th><th>Pays when</th></tr></thead><tbody>
<tr><td>Credit default put</td><td>default; premium in advance</td></tr>
<tr><td>CDS</td><td>default; periodic premium</td></tr>
<tr><td>Spread option</td><td>spread exceeds a limit</td></tr>
<tr><td>Total return swap</td><td>any change in value</td></tr>
<tr><td>Credit-linked note</td><td>bond whose repayment falls when a reference defaults</td></tr>
</tbody></table>
<h3>Default risk of derivatives themselves</h3>
<viz vizVul>
<p>Valuation of CDS: <a href="#/cfa2fi/cds">CDS (CFA)</a>. Counterparty risk: <a href="#/frm2cr/counterparty">Counterparty risk</a>.</p>`],
      ['cx-prac', 'In practice', 'Assessing a listed borrower with Merton', T`
<ol class="steps">
<li><b>Collect data</b><span class="who">analyst</span><p>Market capitalisation 72, share volatility 41%, debt 100.</p></li>
<li><b>Solve two equations</b><span class="who">system</span><p>V about 150, σ about 25%.</p></li>
<li><b>Calculate the spread</b><span class="who">system</span><p>108 bp for five years.</p></li>
<li><b>Compare with the market</b><span class="who">analyst</span><p>CDS at 140 bp: more, because of liquidity and risk premiums.</p></li>
<li><b>Look at the trend</b><span class="who">analyst</span><p>Distance to default falling for three months.</p></li>
<li><b>Discuss</b><span class="who">credit committee</span><p>Reduce the limit or hedge?</p></li>
<li><b>Buy protection</b><span class="who">trader</span><p>CDS on 10 million.</p></li>
<li><b>Record the new risk</b><span class="who">risk controller</span><p>The seller of protection might default too.</p></li>
</ol>`],
    ],
    deals: {
      dealCds: { w: 740, h: 250, aria: 'Credit default swap', nodes: { K: { x: 110, y: 70, label: 'Protection buyer', sub: 'holds the bond', kind: 'me', w: 160 }, V: { x: 620, y: 70, label: 'Protection seller', sub: 'takes default risk', kind: 'bank', w: 160 }, R: { x: 110, y: 200, label: 'Reference company', sub: 'not a party to the CDS', kind: 'mkt', w: 170 } }, edges: [{ from: 'K', to: 'V', label: 'premium each quarter', color: 'c1', lane: 1 }, { from: 'V', to: 'K', label: 'on default: face value − recovery', color: 'c2', lane: 1 }, { from: 'R', to: 'K', label: 'coupon', color: 'c4' }], caption: 'The bond stays with the buyer of protection, only the risk moves. The reference company need not know.' },
      dealTrs: { w: 740, h: 250, aria: 'Total return swap', nodes: { K: { x: 110, y: 70, label: 'Payer of return', sub: 'owns the bond', kind: 'me', w: 160 }, V: { x: 620, y: 70, label: 'Receiver of return', sub: 'as if it owned the bond', kind: 'bank', w: 160 }, R: { x: 110, y: 200, label: 'Bond', sub: '', kind: 'mkt', w: 130 } }, edges: [{ from: 'K', to: 'V', label: 'coupon + price gain', color: 'c1', lane: 1 }, { from: 'V', to: 'K', label: 'reference rate + margin + price loss', color: 'c2', lane: 1 }, { from: 'R', to: 'K', label: 'coupon', color: 'c4' }], caption: 'All of the bond’s risk moves, including spread and interest rate risk. For the receiver this is a purchase financed with borrowed money.' },
    },
    viz: { vizMer, vizTerm, vizSub, vizPlus, vizProd, vizVul },
    qa: [
      ['Explain the Merton model of debt.', 'At maturity the owners pay the debt if the company is worth more than its face value; otherwise they hand it over to the creditors. Equity thus is a call on the company with the face value as exercise price. The debt is the company’s value minus this call, or equivalently risk-free debt minus a put. The spread rises with leverage and volatility.', ['equity = call', 'debt = safe debt − put', 'leverage, volatility']],
      ['How do credit spreads depend on maturity and interest rates?', 'For strong companies the spread is close to zero for short maturities and increases with maturity. For companies with debts above their assets it decreases with maturity, since longer time gives a chance of recovery. In the Merton model a rise in the risk-free rate reduces the spread, because the present value of the debt falls relative to the company’s value.', ['rising for good', 'falling for bad', 'rates up: spread down']],
      ['Why does subordinated debt sometimes behave like equity?', 'Its value is the difference between two calls, with exercise prices of senior and total debt. If the company’s value is far below the senior claims, subordinated creditors get something only if value rises strongly, so they benefit from greater volatility and longer time, like shareholders. With a high company value they behave like ordinary creditors.', ['difference of two calls', 'in distress: likes volatility', 'otherwise debt']],
      ['Compare CreditRisk+, CreditMetrics and KMV.', 'CreditRisk+ models only default, with Poisson distributed numbers and a random default rate; it is solvable by formula. CreditMetrics uses rating migration and revalues every loan for each new rating; correlation is taken from asset returns. KMV derives default frequencies of each company from share prices with a Merton approach, so that they react quickly.', ['Poisson, only default', 'migration and values', 'Merton per company']],
      ['Distinguish CDS and total return swap.', 'In a CDS the buyer pays a premium and receives compensation on default only. In a total return swap the payer passes on the whole return, coupon and price changes, in exchange for a reference rate plus margin. The TRS also transfers interest rate and spread risk, not just default risk. In both cases counterparty risk arises.', ['default only', 'whole return', 'counterparty risk']],
    ],
    probs: [
      ['Merton (4 points)', 'V = 150, F = 100, r = 4%, σ = 25%, T = 5. d₁ = 1.363. Equity, debt, spread?', [
        ['d₂', T`$$1.363 - 0.559 = 0.804$$`],
        ['Equity', T`$$150\cdot 0.9135 - 81.87\cdot 0.7892 = 72.4$$`],
        ['Debt', T`$$77.6$$`],
        ['Spread', T`$$-\tfrac15\ln 0.776 - 0.04 = 1.08\%$$`]]],
      ['Default put (2 points)', 'The same company: value of the put that owners hold? Meaning?', [
        ['Put', T`$$81.87 - 77.59 = 4.28$$`],
        ['Meaning', 'Fair price of a guarantee for the whole debt.']]],
      ['Subordinated debt (3 points)', 'Calls on V: exercise price 70: 93.56; 100: 72.41. V = 150. Values of senior and subordinated debt (face 70 and 30)? Spread of the subordinated one (5 years, r = 4%)?', [
        ['Senior', T`$$150 - 93.56 = 56.44$$`],
        ['Subordinated', T`$$93.56 - 72.41 = 21.15$$`],
        ['Spread', T`$$-\tfrac15\ln\tfrac{21.15}{30} - 0.04 = 2.99\%$$`]]],
      ['CreditRisk+ (2 points)', '10 defaults expected, rate fluctuates by 60%. Standard deviation of defaults with fixed and with fluctuating rate?', [
        ['Fixed', T`$$\sqrt{10} = 3.2$$`],
        ['Fluctuating', T`$$\sqrt{10 + 36} = 6.8$$`]]],
      ['CDS (2 points)', 'Protection on 10 million for 1.8% a year. Default after two years, recovery 35%. Total payments of both sides?', [
        ['Premium', T`$$2\cdot 180{,}000 = 360{,}000$$`],
        ['Compensation', T`$$6.5\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Orlen Shipping has a value of 80 million, senior debt with a face value of 70 million and subordinated debt of 30 million, both due in five years. Volatility 25%, risk-free rate 4%. According to the model senior debt is worth 51.0, subordinated debt 12.1 and equity 16.9 million. Management considers switching to a much riskier line of business. A bank holding the senior debt considers buying a CDS from Bank Tamar, whose main borrowers are shipping companies.</p>',
    mcq: [
      ['Case: although assets are below total debt, equity is worth 16.9 million because:', ['the company’s value may rise above 100 by maturity', 'the accounts are wrong', 'equity is a put', 'senior debt is guaranteed'], 0, 'The option has time value although it would be worthless today.'],
      ['Case: the riskier line of business benefits mostly:', ['shareholders, at the expense of senior creditors', 'senior creditors', 'all equally', 'nobody'], 0, 'Volatility raises the value of the call; with an unchanged total value, somebody must lose.'],
      ['Case: the senior creditors could have prevented this by:', ['covenants restricting changes in business', 'a longer maturity', 'lower interest', 'giving up priority'], 0, 'Covenants limit the transfer of value from creditors to owners.'],
      ['Case: the problem with the CDS from Bank Tamar is:', ['wrong-way risk: it would probably be in trouble itself if shipping companies default', 'it transfers interest rate risk', 'it is a total return swap', 'premiums are paid in advance'], 0, 'Protection is worth least when it is needed.'],
      ['In the Merton model debt equals:', ['risk-free debt minus a put on the company', 'risk-free debt plus a put', 'a call on the company', 'equity plus a call'], 0, 'The creditor has sold the put to the owners.'],
      ['The credit spread of an investment-grade company in the Merton model:', ['rises with maturity, starting from nearly zero', 'falls with maturity', 'is independent of maturity', 'is highest for one day'], 0, 'With continuous movement a strong company can hardly default at short notice.'],
      ['Volatility of equity compared with volatility of the company:', ['is higher because of leverage', 'is lower', 'is equal', 'is zero'], 0, 'σ of equity = N(d₁) · V/S · σ, and N(d₁)·V exceeds S.'],
      ['Which model takes only defaults into account and explains no cause?', ['CreditRisk+', 'CreditMetrics', 'KMV', 'Merton'], 0, 'It works with default rates like an actuary.'],
      ['Which model revalues each bond for every possible future rating?', ['CreditMetrics', 'CreditRisk+', 'KMV', 'Black-Scholes'], 0, 'So losses from downgrades are included.'],
      ['A bank enters into a total return swap and pays the return on a bond it owns. It has got rid of:', ['default, spread and interest rate risk of the bond', 'only default risk', 'only interest rate risk', 'counterparty risk'], 0, 'It has acquired counterparty risk of the receiver in exchange.'],
      ['An option bought is worth 8. The seller has PD 5% and LGD 60%, independent of the option’s value. Value taking default into account:', ['7.76', '7.60', '8.24', '4.80'], 0, '8 · (1 − 0.03).'],
      ['With an interest rate swap, credit exposure is much smaller than with a loan of the same amount since:', ['only the net difference in interest is at stake, not the principal', 'swaps cannot default', 'the swap always has a negative value', 'principal is exchanged daily'], 0, 'The loss on default is the replacement cost if the value is positive.'],
    ],
    sum: {
      formulas: [['equity', T`$\text{call}(V,F)$`, ''], ['debt', T`$Fe^{-rT}-\text{put}$`, ''], ['subordinated', T`$\text{call}(V,F_S)-\text{call}(V,F_S+F_J)$`, ''], ['vulnerable option', T`$c\,(1-PD\cdot LGD)$`, 'independent']],
      mistakes: [['More volatility harms all creditors equally.', 'Subordinated debt may gain in distress.'], ['CDS hedges interest rate risk.', 'Only default (and spread) risk.'], ['Rates up, spread up in Merton.', 'Down.'], ['Principal of a swap at risk.', 'Only its positive value.']],
      terms: [['asset substitution', 'switch to riskier business at creditors’ expense'], ['reference company', 'whose default triggers the CDS'], ['credit-linked note', 'bond with embedded CDS'], ['recovery', 'what creditors still receive'], ['market capitalisation', 'share price × number of shares']],
      goals: [['Merton: value, spread, volatility', '<a href="#cx-mer">Part 1</a>, T1, T2, P1, P2'], ['Subordinated debt', '<a href="#cx-sub">Part 2</a>, T3, P3'], ['CreditRisk+, CreditMetrics, KMV', '<a href="#cx-port">Part 3</a>, T4, P4'], ['CDS, TRS, vulnerable derivatives', '<a href="#cx-cds">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/ratings">Rating Assignment Methodologies</a>. Next: <a href="#/frm2cr/spread">Spread Risk and Default Intensity Models</a>.',
    },
    defs: { V: ['Value of the company', 'All assets.'], S: ['Value of equity', ''], D: ['Value of debt', ''], F: ['Face value of debt', ''], r: ['Risk-free rate', ''], s: ['Volatility of the company’s value', ''], sS: ['Volatility of equity', ''], d1: ['Argument of the formula', ''], N: ['Standard normal distribution function', ''], T: ['Maturity', ''], c: ['Vulnerable option', 'Value including the seller’s default risk.'] },
    symbols: [['V', 'V'], ['S', 'S'], ['D', 'D'], ['F', 'F'], ['r', 'r'], [T`\sigma`, 's'], [T`\sigma_S`, 'sS'], ['d_1', 'd1'], ['d_2', 'd1'], ['N', 'N'], ['T', 'T'], ['c^*', 'c']],
    terms: [['covenants', 'Conditions in the loan contract that protect creditors.'], ['Poisson distribution', 'Distribution of the number of rare independent events.'], ['wrong-way risk', 'Exposure is high precisely when the counterparty is weak.']],
  });
})();
