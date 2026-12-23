/* FRM Part II · Market Risk · Correlation Basics
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf;
  function vizVar(root) {
    const f = frame(root, 'Correlation and the VaR of the trading book', 'Two positions of 100 million; volatilities 1.5% and 1.0% a day; ten-day 99% VaR.');
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0.3, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Second position (million; negative = short)', min: -200, max: 200, step: 10, value: 100, format: n0 }, upd);
    function upd() {
      const g = p => { const a = 1.5, b = w.value * 0.01; return 2.326 * Math.sqrt(10) * Math.sqrt(Math.max(0, a * a + b * b + 2 * p * a * b)); }, X = linspace(-1, 1, 60), Y = X.map(g);
      draw(f.plot, { height: 200, x: { domain: [-1, 1], label: 'Correlation', format: n1 }, y: { domain: [0, Math.max(...Y) * 1.08], label: 'VaR (million)', format: n0 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[r.value, g(r.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>VaR: <b>${n2(g(r.value))} million</b></span><span>With correlation 1: <b>${n2(g(1))}</b></span><span>Capital at three times VaR: <b>${n1(3 * g(r.value))}</b></span>`;
      explain(f.calc, [
        ['Daily standard deviation:', T`\sqrt{1.5^2 + ${FP(w.value / 100, 2)}^2 + 2\cdot ${FP(r.value, 2)}\cdot 1.5\cdot ${FP(w.value / 100, 2)}} = ${F(g(r.value) / 2.326 / Math.sqrt(10), 3)}`],
        ['VaR:', T`2.326\sqrt{10}\cdot ${F(g(r.value) / 2.326 / Math.sqrt(10), 3)} = ${F(g(r.value), 2)}`],
        [w.value < 0 ? 'Long–short position: here a falling correlation is the danger.' : 'Both long: a rising correlation is the danger.', null],
      ]);
    }
    upd();
  }

  function vizMul(root) {
    const f = frame(root, 'Options on two assets', 'Both assets at 100, volatilities 25% and 30%, no dividends, one year.');
    let k = 'Exchange option'; ['Exchange option', 'Better of two', 'Worse of two'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const r = slider(f.ctr, { label: 'Correlation', min: -0.95, max: 0.99, step: 0.02, value: 0.4, format: n2 }, upd);
    const s1x = slider(f.ctr, { label: 'Volatility asset 1', min: 0.1, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const s2x = slider(f.ctr, { label: 'Volatility asset 2', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const ex = p => { const s = Math.sqrt(Math.max(1e-8, s1x.value ** 2 + s2x.value ** 2 - 2 * p * s1x.value * s2x.value)); return [100 * (2 * N(s / 2) - 1), s]; }, g = p => k === 'Exchange option' ? ex(p)[0] : k === 'Better of two' ? 100 + ex(p)[0] : 100 - ex(p)[0], X = linspace(-0.95, 0.99, 60), Y = X.map(g), [v, s] = ex(r.value);
      draw(f.plot, { height: 190, x: { domain: [-1, 1], label: 'Correlation', format: n1 }, y: { domain: [Math.min(...Y) - 1, Math.max(...Y) + 1], label: 'Price', format: n0 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[r.value, g(r.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Price: <b>${n2(g(r.value))}</b></span><span><b>${k === 'Worse of two' ? 'Rises with correlation' : 'Falls with rising correlation'}</b></span>`;
      explain(f.calc, [
        ['Volatility of the ratio of both prices:', T`\sigma_E = \sqrt{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2} = ${P(s, 1)}`],
        ['Exchange option (Margrabe), equal prices:', T`S[2N(\sigma_E\sqrt T/2) - 1] = 100\,[2N(${F(s / 2, 4)}) - 1] = ${F(v, 2)}`],
        [{ 'Exchange option': 'Payoff max(0, S₂ − S₁): it needs prices that move apart.', 'Better of two': 'Payoff max(S₁, S₂) = S₁ + exchange option.', 'Worse of two': 'Payoff min(S₁, S₂) = S₁ − exchange option. With low correlation one of the two is probably low.' }[k], null],
      ]);
    }
    upd();
  }

  function vizQuanto(root) {
    const f = frame(root, 'Quanto option', 'Call on a Japanese index, paid out in dollars at a fixed exchange rate of 0.01. Index 30,000, K = 30,000, one year; r (USD) 4%, r (JPY) 0.5%, dividend 1.5%, index volatility 20%.');
    const r = slider(f.ctr, { label: 'Correlation of the index with the value of the yen', min: -0.9, max: 0.9, step: 0.05, value: -0.4, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the exchange rate', min: 0, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const g = p => { const F0 = 30000 * Math.exp(0.005 - 0.015 - p * 0.2 * v.value), a = (Math.log(F0 / 30000) + 0.02) / 0.2; return [0.01 * Math.exp(-0.04) * (F0 * N(a) - 30000 * N(a - 0.2)), F0]; }, X = linspace(-0.9, 0.9, 50), Y = X.map(x => g(x)[0]);
      draw(f.plot, { height: 180, x: { domain: [-1, 1], label: 'Correlation', format: n1 }, y: { domain: [Math.min(...Y) - 1, Math.max(...Y) + 1], label: 'Price (dollars)', format: n0 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[r.value, g(r.value)[0]]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Quanto call: <b>${n2(g(r.value)[0])} dollars</b></span><span>With correlation 0: <b>${n2(g(0)[0])}</b></span>`;
      explain(f.calc, [
        ['Expected index, adjusted for correlation:', T`30{,}000\,e^{r_{JPY} - q - \rho\sigma_S\sigma_X} = 30{,}000\,e^{0.005 - 0.015 ${r.value * v.value > 0 ? '-' : '+'} ${F(Math.abs(r.value * 0.2 * v.value), 4)}} = ${F(g(r.value)[1], 0)}`],
        ['The bank hedging it holds Japanese shares and a varying amount of yen. If the index rises when the yen falls (negative correlation), hedging is costly: the option is dearer.', null],
      ]);
    }
    upd();
  }

  function vizSwap(root) {
    const f = frame(root, 'Correlation swap', 'Three shares; notional 10 million; the buyer pays the fixed correlation and receives the realised one.');
    const k = slider(f.ctr, { label: 'Fixed correlation', min: 0, max: 0.8, step: 0.01, value: 0.35, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Realised ρ₁₂', min: -0.5, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Realised ρ₁₃', min: -0.5, max: 1, step: 0.05, value: 0.3, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Realised ρ₂₃', min: -0.5, max: 1, step: 0.05, value: 0.45, format: n2 }, upd);
    function upd() {
      const m = (a.value + b.value + c.value) / 3, pay = 10 * (m - k.value), X = linspace(-0.2, 1, 40);
      draw(f.plot, { height: 180, x: { domain: [-0.2, 1], label: 'Realised average correlation', format: n1 }, y: { domain: [-10, 10], label: 'Payment to the buyer (million)', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, 10 * (x - k.value)]), color: C1, width: 3 }, { type: 'points', data: [[Math.max(-0.2, m), pay]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Realised average: <b>${n3(m)}</b></span><span>Payment to the buyer: <b>${s2(pay)} million</b></span>`;
      explain(f.calc, [
        ['Average of all pairs:', T`\rho_{real} = \frac{2}{n^2 - n}\sum_{i\gt j}\rho_{ij} = \frac{2}{6}(${F(a.value, 2)} + ${FP(b.value, 2)} + ${FP(c.value, 2)}) = ${F(m, 3)}`],
        ['Payment:', T`N(\rho_{real} - \rho_{fixed}) = 10\,(${F(m, 3)} - ${F(k.value, 2)}) = ${F(pay, 2)}`],
        ['The buyer is protected against the scenario of a crisis: all shares fall together, and correlation rises. Alternatives: buy index options and sell options on the individual shares; buy an index variance swap and sell single ones.', null],
      ]);
    }
    upd();
  }

  function vizCon(root) {
    const f = frame(root, 'Concentration and joint default', 'Lending 100 million, default probability of each borrower 5%, no recovery.');
    const n = slider(f.ctr, { label: 'Number of borrowers', min: 1, max: 100, step: 1, value: 10, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Asset correlation', min: 0, max: 0.9, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const c = -1.645, m = n.value, Z = linspace(-5, 5, 200), D = Array(m + 1).fill(0); let W = 0; Z.forEach(z => { const w = Math.exp(-z * z / 2), p = N((c - Math.sqrt(r.value) * z) / Math.sqrt(1 - r.value)); W += w; const q = Math.min(1 - 1e-12, Math.max(1e-300, p)); let lg = m * Math.log(1 - q); for (let k = 0; k <= m; k++) { D[k] += w * Math.exp(lg); lg += Math.log((m - k) / (k + 1)) + Math.log(q / (1 - q)); } }); const P0 = D.map(x => x / W); let s = 0, V = 0; for (let k = 0; k <= m; k++) { s += P0[k]; if (s >= 0.99) { V = k; break; } } const sd = Math.sqrt(P0.reduce((a, p, k) => a + p * (k / m * 100 - 5) ** 2, 0)), all = P0[m];
      draw(f.plot, { height: 190, x: { domain: [-1, 101], label: 'Loss (million)', format: n0 }, y: { domain: [0, Math.min(1, Math.max(...P0) * 1.1)], label: 'Probability', format: p0 }, series: P0.map((p, k) => ({ type: 'line', data: [[100 * k / m, 0], [100 * k / m, p]], color: C1, width: m > 40 ? 3 : 8 })).concat([{ type: 'vline', value: 100 * V / m, color: C2 }]) });
      f.out.innerHTML = `<span>Concentration ratio: <b>${n2(1 / m)}</b></span><span>Expected loss: <b>5.0</b></span><span>Standard deviation: <b>${n1(sd)}</b></span><span>99% VaR: <b>${n0(100 * V / m)} million</b></span><span>All default: <b>${all < 5e-5 ? 'below 0.01%' : p2(all)}</b></span>`;
      explain(f.calc, [
        ['For two borrowers with default correlation ρ:', T`P(A\cap B) = \rho\sqrt{p_A(1-p_A)p_B(1-p_B)} + p_Ap_B`],
        ['The expected loss never depends on correlation or number; the danger of a large loss does. Lower concentration only helps as long as correlation is low.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/corrbasics', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 7',
    title: 'Correlation Basics',
    lead: 'Prices, interest rates, volatilities: traders have watched them for a long time. That correlation is also a risk of its own became clear in 2008, when everything that had never fallen together suddenly did. This chapter shows where correlation is hidden, how it can be traded, and why it belongs to every other type of risk.',
    tex: T`\sigma_P^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2\,\htmlClass{c-beta}{\rho}\,w_1w_2\sigma_1\sigma_2\qquad N(\htmlClass{c-prem}{\rho_{real}} - \rho_{fixed})`,
    legend: [['c-beta', 'correlation inside the portfolio'], ['c-prem', 'realised correlation: payoff of the swap']],
    story: [
      ['cb-risk', '<circle cx="42" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="78" cy="32" r="22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Correlation risk', 'Where it is hidden'],
      ['cb-opt', '<path d="M10 48 L30 34 L48 40 L70 20 L92 26 L110 8" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 30 L30 38 L48 28 L70 42 L92 40 L110 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Multi-asset options', 'Apart or together?'],
      ['cb-swap', '<path d="M14 24 H98 M88 14 L99 24 L88 34" stroke="currentColor" stroke-width="5" fill="none"/><path d="M106 44 H22 M32 34 L21 44 L32 54" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Correlation swaps', 'Trading correlation'],
      ['cb-con', '<path d="M60 8 V22 M20 56 V44 M60 56 V44 M100 56 V44 M20 44 H100 M60 22 V44" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="12" r="9" fill="var(--hero-accent)"/>', 'Concentration', 'Links to other risks'],
    ],
    secs: [
      ['cb-theory', '0. Theory', 'The risk that things move together', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Correlation risk</b><p>Loss from an unfavourable change in correlation.</p></div>
<div><b>Wrong-way risk</b><p>Exposure grows exactly when the counterparty weakens.</p></div>
<div><b>Quanto option</b><p>Foreign underlying, paid at a fixed exchange rate.</p></div>
<div><b>Exchange option</b><p>Right to exchange one asset for another.</p></div>
<div><b>Correlation swap</b><p>Fixed against realised correlation.</p></div>
<div><b>Concentration ratio</b><p>1 divided by the number of equal borrowers.</p></div>
<div><b>Systemic risk</b><p>Collapse of the financial system as a whole.</p></div>
<div><b>Migration</b><p>Change of a credit rating.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In May 2005 General Motors and Ford were downgraded to junk. Hedge funds that had bought risky and sold less risky tranches of the same credit portfolios suffered losses on both sides, since the correlation between names fell unexpectedly. It was a harmless prologue: from 2007 correlation rose, and with it even the safest tranches lost. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: correlation is a price driver like any other</h3>
<p>Whoever sells a “worst of” certificate, insures several loans or only holds a diversified portfolio has a position in correlation, whether or not they know it. One can calculate its sensitivity and limit it, just like that to volatility.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. One number is enough for dependence.</b> Only true for elliptical distributions such as the normal one.</p>
<p><b>2. Correlations are constant.</b> In reality they rise in crises, see <a href="#/frm2mr/corrempirical">Empirical properties of correlation</a>.</p>
<p><b>3. Correlation can be hedged.</b> The instruments are few and expensive.</p>
</div>`],
      ['cb-risk', '1. Correlation risk', 'Where it is hidden', T`
<table class="t"><thead><tr><th>Area</th><th>Example</th><th>Danger</th></tr></thead><tbody>
<tr><td>Investment</td><td>diversified portfolio</td><td>correlation rises: less protection</td></tr>
<tr><td>Trading</td><td>pairs trade: long A, short B</td><td>correlation falls</td></tr>
<tr><td>Risk management</td><td>VaR capital charge</td><td>correlation matrix from calm years</td></tr>
<tr><td>Credit default swap</td><td>protection bought on a Spanish bond from a Spanish bank</td><td>wrong-way risk: both fail together</td></tr>
<tr><td>Regulation</td><td>capital for loans</td><td>correlation assumed too low</td></tr>
</tbody></table>
<deal dealWwr>
<viz vizVar>
<h3>The crisis of 2007–2009</h3>
<ul>
<li>House prices, believed to be only loosely related across US regions, fell everywhere at once.</li>
<li>Models with a single low correlation number gave senior tranches of mortgage securities the best rating.</li>
<li>Correlations between shares and between asset classes rose sharply; VaR multiplied.</li>
<li>Default correlation concerned the sellers of protection as well: AIG insured hundreds of billions of similar risks.</li>
</ul>`],
      ['cb-opt', '2. Multi-asset options', 'Apart or together?', T`
<viz vizMul>
<viz vizQuanto>
<table class="t"><thead><tr><th>Option</th><th>Payoff</th><th>Higher correlation</th></tr></thead><tbody>
<tr><td>Better of two</td><td>max(S₁, S₂)</td><td>cheaper</td></tr>
<tr><td>Worse of two</td><td>min(S₁, S₂)</td><td>dearer</td></tr>
<tr><td>Exchange, spread call</td><td>max(0, S₂ − S₁ − K)</td><td>cheaper</td></tr>
<tr><td>Basket call</td><td>max(0, average − K)</td><td>dearer</td></tr>
<tr><td>Call on the maximum with K</td><td>max(0, max(S₁, S₂) − K)</td><td>cheaper</td></tr>
</tbody></table>`],
      ['cb-swap', '3. Correlation swaps', 'Trading correlation', T`
<deal dealCs>
<viz vizSwap>`],
      ['cb-con', '4. Concentration', 'Links to other risks', T`
<viz vizCon>
<table class="t"><thead><tr><th>Risk type</th><th>Role of correlation</th></tr></thead><tbody>
<tr><td>Market risk</td><td>enters directly in portfolio variance and VaR</td></tr>
<tr><td>Credit risk</td><td>joint defaults and rating changes; within an industry higher than between industries; default risk rises with maturity for good ratings, for weak ones the first years are most dangerous</td></tr>
<tr><td>Systemic risk</td><td>in a crash all share correlations rise: common factor dominates</td></tr>
<tr><td>Concentration risk</td><td>many borrowers only help with low correlation; both must be considered together</td></tr>
</tbody></table>`],
      ['cb-prac', 'In practice', 'Correlation limits of a structured products desk', T`
<ol class="steps">
<li><b>Take stock</b><span class="who">risk control</span><p>90 million in “worst of three” certificates sold to private clients.</p></li>
<li><b>Calculate sensitivity</b><span class="who">quant</span><p>If all correlations fall by 1 point, the desk gains or loses 140,000.</p></li>
<li><b>Name the direction</b><span class="who">trader</span><p>Clients sold the worst-of put: the bank is long this option and thus short correlation.</p></li>
<li><b>Look for the opposite side</b><span class="who">trader</span><p>Correlation swap with a hedge fund; basket options.</p></li>
<li><b>Set a limit</b><span class="who">risk manager</span><p>1 million per 10 points.</p></li>
<li><b>Stress</b><span class="who">risk control</span><p>All correlations to 0.9 as in March 2020.</p></li>
<li><b>Set aside reserves</b><span class="who">product control</span><p>Because correlation prices are uncertain.</p></li>
<li><b>Report</b><span class="who">risk manager</span><p>Correlation as a risk type of its own.</p></li>
</ol>`],
    ],
    deals: {
      dealWwr: { w: 740, h: 170, aria: 'Wrong-way risk with a credit default swap', nodes: { E: { x: 95, y: 80, label: 'Issuer', sub: 'Spanish state', kind: 'mkt', w: 130 }, I: { x: 370, y: 80, label: 'Investor', sub: 'owns the bond', kind: 'me', w: 130 }, B: { x: 645, y: 80, label: 'Protection seller', sub: 'Spanish bank', kind: 'bank', w: 150 } }, edges: [{ from: 'E', to: 'I', label: 'coupons', color: 'c1' }, { from: 'I', to: 'B', label: 'premium', color: 'c2', lane: 1 }, { from: 'B', to: 'I', label: 'payment at default', color: 'c3', lane: 1 }], caption: 'If the state fails, the bank probably fails too. The higher the correlation, the less the protection is worth, though it is needed precisely then.' },
      dealCs: { w: 740, h: 170, aria: 'Correlation swap', nodes: { A: { x: 130, y: 80, label: 'Buyer', sub: 'long correlation', kind: 'me', w: 160 }, B: { x: 600, y: 80, label: 'Seller', sub: 'short correlation', kind: 'bank', w: 160 } }, edges: [{ from: 'A', to: 'B', label: 'N × fixed correlation', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'N × realised correlation', color: 'c1', lane: 1 }], caption: 'A single payment of the difference takes place at the end.' },
    },
    viz: { vizVar, vizMul, vizQuanto, vizSwap, vizCon },
    qa: [
      ['Define correlation risk and name areas in which it occurs.', 'It is the risk of financial loss due to unfavourable movements in the correlation between two or more variables. It appears in portfolio diversification, pairs trades, multi-asset and quanto options, tranches of credit portfolios, credit default swaps with wrong-way risk, VaR and capital calculations. Depending on the position a rise or a fall is unfavourable.', ['loss from changed correlation', 'investment, trading, credit, regulation', 'both directions']],
      ['How did correlation contribute to the crisis of 2007–2009?', 'Securitised mortgages were rated under the assumption of low default correlation between regions. When house prices fell everywhere, defaults occurred together and reached senior tranches that had been considered safe. At the same time correlations between and within asset classes rose, so that diversification failed and VaR limits were broken, which triggered further sales.', ['assumption too low', 'senior tranches', 'diversification failed']],
      ['How does correlation affect the prices of multi-asset options?', 'Options that profit when prices move apart, such as exchange, spread or better-of options, become cheaper with rising correlation. Basket options and worse-of options become dearer. In a quanto call, a negative correlation between underlying and the foreign currency increases the price, since hedging becomes more costly.', ['apart: falls', 'basket, worse-of: rises', 'quanto']],
      ['Describe the structure, payoff and uses of a correlation swap.', 'Two parties exchange a fixed correlation for the average realised pairwise correlation of a group of assets, multiplied by a notional. The buyer gains if the realised correlation is higher. It serves as a hedge for diversified portfolios, which suffer when correlations rise in a crisis, and for dealers who are exposed through structured products.', ['N(ρ_real − ρ_fixed)', 'average of all pairs', 'protection in crises']],
      ['Relate correlation risk to systemic and concentration risk.', 'Concentration risk arises when lending is spread over few borrowers or similar ones. Adding borrowers reduces it only if defaults are weakly correlated. Systemic risk means that the entire system falls together: then correlations rise towards one, and diversified portfolios behave like concentrated ones.', ['number and similarity', 'low correlation required', 'crisis: towards one']],
    ],
    probs: [
      ['VaR (3 points)', '100 million each in A (daily volatility 1.5%) and B (1.0%). Ten-day 99% VaR with ρ = 0.3 and ρ = 0.8?', [
        ['ρ = 0.3', T`$$\sqrt{2.25 + 1 + 0.9} = 2.037;\quad \cdot 7.356 = 14.98$$`],
        ['ρ = 0.8', T`$$\sqrt{2.25 + 1 + 2.4} = 2.377;\quad 17.48$$`],
        ['Increase', T`$$+17\%$$`]]],
      ['Correlation swap (3 points)', 'Four shares; realised pairwise correlations 0.5, 0.6, 0.4, 0.7, 0.3, 0.5; fixed 0.40; notional 20 million. Payment?', [
        ['Average', T`$$3.0/6 = 0.5$$`],
        ['Payment', T`$$20\cdot 0.10 = 2.0\ \text{million to the buyer}$$`]]],
      ['Exchange option (3 points)', 'Two assets at 100; volatilities 25% and 30%; ρ = 0.4; one year. Price? With ρ = 0.9 (σ_E = 13.2%)?', [
        ['σ_E', T`$$\sqrt{0.0625 + 0.09 - 0.06} = 30.4\%$$`],
        ['Price', T`$$100[2N(0.1521) - 1] = 12.1$$`],
        ['ρ = 0.9', T`$$100[2N(0.0661) - 1] = 5.3$$`]]],
      ['Joint default (3 points)', 'Two companies with default probabilities 4% and 6%. Joint default if independent? With default correlation 0.25?', [
        ['Independent', T`$$0.24\%$$`],
        ['Correlated', T`$$0.25\sqrt{0.04\cdot 0.96\cdot 0.06\cdot 0.94} + 0.0024 = 1.40\%$$`]]],
      ['Quanto (2 points)', 'Index volatility 20%, exchange rate volatility 12%, correlation of index and foreign currency −0.4. By how much does the expected index in the quanto world change for a year?', [
        ['Adjustment', T`$$-\rho\sigma_S\sigma_X = +0.96\%$$`],
        ['Effect', 'Higher forward price, call dearer, put cheaper.']]],
    ],
    vignette: '<p><b>Case.</b> Fund manager Lindqvist holds 200 million in 40 European shares and fears a crisis in which “everything falls together”. A dealer offers a correlation swap on the 40 shares with a fixed correlation of 0.42 and a notional of 15 million. Average realised correlation in recent years was 0.35; in crises it reached 0.75. In addition the fund owns credit protection on a bank, bought from a broker in the same country.</p>',
    mcq: [
      ['Case: to protect the portfolio Lindqvist should:', ['buy the correlation swap', 'sell the correlation swap', 'sell index options', 'buy worst-of certificates'], 0, 'In a crisis the realised correlation rises, and the buyer receives the difference.'],
      ['Case: payment to the buyer if realised correlation is 0.75:', ['4.95 million', '11.25 million', '6.30 million', '−4.95 million'], 0, '15 · (0.75 − 0.42).'],
      ['Case: why does the dealer demand 0.42 although the average was 0.35?', ['premium for the risk of rising correlation in crises', 'calculation error', 'interest rate', 'because correlation cannot fall'], 0, 'As with volatility, implied correlation is usually higher than realised correlation: sellers want to be paid for bearing crisis risk.'],
      ['Case: the credit protection purchased from a broker in the same country involves:', ['wrong-way risk', 'interest rate risk', 'quanto risk', 'no counterparty risk'], 0, 'The broker is weakest precisely when the bank defaults.'],
      ['An option on the better of two assets becomes dearer if correlation:', ['falls', 'rises', 'is constant', 'is one'], 0, 'With prices that move apart, the better one lies higher.'],
      ['Price of a basket call with rising correlation of its components:', ['rises', 'falls', 'remains the same', 'becomes zero'], 0, 'The volatility of the basket rises, since fluctuations cancel each other out less.'],
      ['Number of pairwise correlations for 40 shares:', ['780', '1,600', '40', '800'], 0, '40 · 39 / 2.'],
      ['For a pairs trade (long A, short B), the danger is:', ['a fall in correlation', 'a rise in correlation', 'constant correlation', 'none'], 0, 'If the two move apart, the short position no longer protects.'],
      ['The expected loss of a loan portfolio depends on default correlation:', ['not at all', 'strongly, rising', 'strongly, falling', 'only with few borrowers'], 0, 'Expected values add regardless of dependence. Variance and tail do depend on it.'],
      ['Default probabilities 2% each, default correlation 1. Joint default probability:', ['2%', '0.04%', '4%', '100%'], 0, 'They then always default together. Independence would give 0.04%.'],
      ['Before 2007, ratings of senior mortgage tranches were too good mainly because:', ['default correlation was assumed too low', 'interest rates were too low', 'the loans were too short', 'recovery was assumed to be zero'], 0, 'Senior tranches only suffer with many simultaneous defaults, thus with high correlation.'],
      ['Which statement about concentration risk is correct?', ['adding borrowers helps little if they are highly correlated', 'the number of borrowers is all that matters', 'correlation is unimportant', 'it only exists in trading books'], 0, 'With correlation of one, 100 borrowers behave like one.'],
    ],
    sum: {
      formulas: [['VaR', T`$z\sqrt t\sqrt{\sum\sum\rho_{ij}x_ix_j\sigma_i\sigma_j}$`, ''], ['correlation swap', T`$N(\rho_{real}-\rho_{fixed})$`, 'buyer'], ['realised', T`$\tfrac{2}{n^2-n}\sum_{i>j}\rho_{ij}$`, ''], ['joint default', T`$\rho\sqrt{p_A(1-p_A)p_B(1-p_B)}+p_Ap_B$`, '']],
      mistakes: [['Rising correlation is always bad.', 'Not for pairs trades or worse-of holders.'], ['Expected loss rises with correlation.', 'Only the tail.'], ['Averaging including the ones on the diagonal.', 'Only pairs.'], ['Protection = no more risk.', 'Wrong-way risk.']],
      terms: [['implied correlation', 'contained in option prices'], ['dispersion trade', 'selling index and buying single options, or reverse'], ['tranche', 'layer of losses in a portfolio'], ['pairs trade', 'long one share, short a similar one'], ['Margrabe', 'formula for exchange options']],
      goals: [['Correlation risk, areas, crisis', '<a href="#cb-risk">Part 1</a>, T1, T2, P1'], ['Quanto and multi-asset options', '<a href="#cb-opt">Part 2</a>, T3, P3, P5'], ['Correlation swap', '<a href="#cb-swap">Part 3</a>, T4, P2'], ['Market, credit, systemic, concentration risk', '<a href="#cb-con">Part 4</a>, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/messages">Messages From the Academic Literature</a>. Next: <a href="#/frm2mr/corrempirical">Empirical Properties of Correlation</a>.',
    },
    defs: { rho: ['Correlation', ''], w: ['Position or weight', ''], s: ['Volatility', ''], N: ['Notional of the swap', 'In option formulas: normal distribution function.'], real: ['Realised average correlation', ''], fix: ['Fixed correlation', ''], n: ['Number of assets', ''], p: ['Default probability', ''] },
    symbols: [[T`\rho`, 'rho'], ['w_1', 'w'], [T`\sigma_1`, 's'], [T`\rho_{real}`, 'real'], [T`\rho_{fixed}`, 'fix'], [T`\sigma_P`, 's']],
    terms: [['credit default swap', 'Insurance against the default of a borrower.'], ['variance swap', 'Contract on realised against fixed variance.'], ['elliptical', 'Family of distributions including normal and t.']],
  });
})();
