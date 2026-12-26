/* FRM Part II · Market Risk · Messages From the Academic Literature
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizHor(root) {
    const f = frame(root, 'Does √10 lead from one day to ten?', 'True ten-day VaR against the rule VaR₁₀ = √10 · VaR₁.');
    let k = 'GARCH'; ['GARCH', 'Trending returns', 'Rare jumps'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const a = slider(f.ctr, { label: 'Volatility today against average (GARCH)', min: 0.5, max: 2.5, step: 0.1, value: 1.8, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Autocorrelation of daily returns (trend)', min: -0.3, max: 0.4, step: 0.05, value: 0.15, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Size of a jump (daily volatilities), once in 150 days', min: 0, max: 20, step: 1, value: 10, format: n0 }, upd);
    const jt = (n, J) => { const g = x => { let s = 0, p = Math.pow(1 - 1 / 150, n); for (let i = 0; i <= Math.min(4, n); i++) { s += p * (1 - normCdf((x - i * J) / Math.sqrt(n))); p *= (n - i) / (i + 1) / 149; } return s; }; let lo = 0, hi = 80; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (g(m) > 0.01) lo = m; else hi = m; } return (lo + hi) / 2; };
    function upd() {
      const X = Array.from({ length: 30 }, (_, i) => i + 1), g = n => { if (k === 'GARCH') { let s = 0; for (let i = 0; i < n; i++) s += 1 + 0.95 ** i * (a.value ** 2 - 1); return 2.326 * Math.sqrt(s); } if (k === 'Rare jumps') return jt(n, c.value); let s = n; for (let i = 1; i < n; i++) s += 2 * (n - i) * b.value ** i; return 2.326 * Math.sqrt(s); }, Y = X.map(g), S = X.map(x => Y[0] * Math.sqrt(x));
      draw(f.plot, { height: 200, x: { domain: [0, 30], label: 'Horizon (days)', format: n0 }, y: { domain: [0, Math.max(...Y, ...S) * 1.08], label: '99% VaR (in average daily volatilities)', format: n0 }, legend: [{ label: 'true', color: C1 }, { label: '√t rule', color: C2 }], series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'line', data: X.map((x, i) => [x, S[i]]), color: C2, width: 2, dash: true }, { type: 'vline', value: 10, color: MUTED }] });
      f.out.innerHTML = `<span>10 days: true <b>${n2(Y[9])}</b>, rule <b>${n2(S[9])}</b>, error <b>${h1(S[9] / Y[9] - 1)}</b></span>`;
      explain(f.calc, [
        ['Rule:', T`\sqrt{10}\cdot ${F(Y[0], 2)} = ${F(S[9], 2)}`],
        [{ GARCH: 'If volatility is above its average today, it will fall back: the rule overstates. If it is below, the rule understates.', 'Trending returns': 'Positive autocorrelation makes losses accumulate: the rule understates. With reversal it overstates.', 'Rare jumps': 'A one-day 99% VaR does not see jumps that occur once in 150 days. Over ten days their probability is about 6.5%: the rule can miss them entirely.' }[k], null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'Liquidity in VaR', 'Position of 100 million, daily volatility 1.5%, 99% VaR.');
    const s = slider(f.ctr, { label: 'Average bid–ask spread', min: 0, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the spread', min: 0, max: 0.03, step: 0.0025, value: 0.005, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Position in average daily volumes', min: 0, max: 5, step: 0.1, value: 1.5, format: n1 }, upd);
    function upd() {
      const V = 100 * 0.015 * 2.326, E = 50 * (s.value + 3 * v.value), I = 100 * 0.015 * 0.6 * Math.sqrt(q.value), k = 90 / (V + E + I);
      f.plot.innerHTML = bars([{ label: 'Price risk (usual VaR)', w: V * k, color: C1, text: n2(V) }, { label: 'Exogenous: spread', off: V * k, w: E * k, color: C2, text: n2(E) }, { label: 'Endogenous: own size', off: (V + E) * k, w: I * k, color: C4, text: n2(I) }, { label: 'Liquidity-adjusted VaR', w: (V + E + I) * k, color: MUTED, text: n2(V + E + I) }]);
      f.out.innerHTML = `<span>Surcharge for liquidity: <b>${p0((E + I) / V)}</b></span>`;
      explain(f.calc, [
        ['Exogenous: half the spread in a bad market, the same for all:', T`\tfrac12\cdot 100\,(\bar s + 3\tilde\sigma_s) = 50\,(${F(s.value, 4)} + 3\cdot ${F(v.value, 4)}) = ${F(E, 2)}`],
        ['Endogenous: own sales press the price; often a function of the root of the quantity:', T`100\cdot 0.6\cdot\sigma\sqrt{Q/V} = 100\cdot 0.6\cdot 0.015\sqrt{${F(q.value, 1)}} = ${F(I, 2)}`],
        ['Adding the two parts assumes that spreads are widest exactly when prices fall: in crises this is roughly right. Alternative: a longer horizon for illiquid positions.', null],
      ]);
    }
    upd();
  }

  function vizSub(root) {
    const f = frame(root, 'VaR may punish diversification', 'Two independent bonds, each with 50 million; loss of everything at default. 95% confidence.');
    const p = slider(f.ctr, { label: 'Default probability of each', min: 0.01, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    function upd() {
      const q = p.value, es = 100 * Math.min(1, q / 0.05), t2 = q * q, t1 = 2 * q * (1 - q), v1 = q > 0.05 ? 100 : 0, v2 = t2 > 0.05 ? 100 : t2 + t1 > 0.05 ? 50 : 0, e2 = (100 * t2 + 50 * Math.min(t1, 0.05 - t2)) / 0.05;
      f.plot.innerHTML = table(['Portfolio', 'VaR 95%', 'ES 95%'], [['100 million in one bond', n0(v1), n1(es)], ['50 + 50 million in two bonds', n0(v2), n1(e2)]], [1]);
      f.out.innerHTML = `<span>VaR: <b>${v2 > v1 ? 'diversified portfolio appears riskier' : 'no contradiction here'}</b></span><span>ES: <b>diversification reduces risk by ${p0(1 - e2 / es)}</b></span>`;
      explain(f.calc, [
        ['Probability that at least one of two defaults:', T`1 - (1 - ${F(q, 4)})^2 = ${P(t2 + t1, 2)}\ ${t2 + t1 > 0.05 ? T`\gt` : T`\le`}\ 5\%`],
        ['Each bond alone:', T`${P(q, 2)}\ ${q > 0.05 ? T`\gt` : T`\le`}\ 5\%`],
        ['VaR only asks whether an event is rarer than 5%; ES also counts how much is lost. ES is always subadditive.', null],
      ]);
    }
    upd();
  }

  function vizAgg(root) {
    const f = frame(root, 'Market and credit risk together', 'Bank lends 100 million in foreign currency to households with domestic income and refinances in the same foreign currency. A market risk department sees no risk; a credit department calculates at today’s exchange rate.');
    const s = slider(f.ctr, { label: 'Volatility of the exchange rate a year', min: 0.02, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Sensitivity of default to the exchange rate', min: 0, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const c = -2.326, PD = z => normCdf(c + b.value * s.value * z), X = linspace(-3, 4, 80), sep = 100 * 0.01 * 0.5, z = 3.09, all = 50 * PD(z), avg = 50 * normCdf(c / Math.sqrt(1 + (b.value * s.value) ** 2));
      draw(f.plot, { height: 200, x: { domain: [-3, 4], label: 'Rise of the foreign currency (standard deviations)', format: n0 }, y: { domain: [0, Math.max(2, 50 * PD(4) * 1.05)], label: 'Loss (million)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, 50 * PD(x)]), color: C1, width: 3 }, { type: 'hline', value: sep, color: C2 }, { type: 'vline', value: z, color: MUTED }] });
      f.out.innerHTML = `<span>Separately: market 0 + credit <b>${n2(sep)}</b></span><span>Together, 99.9%: <b>${n2(all)} million</b></span><span>Expected: <b>${n2(avg)}</b></span>`;
      explain(f.calc, [
        ['Default probability if the foreign currency rises by z standard deviations:', T`N(-2.326 + ${F(b.value, 1)}\cdot ${F(s.value, 2)}\,z);\quad z = 3.09:\ ${P(PD(z), 1)}`],
        ['Loss at default 50%:', T`100\cdot 0.5\cdot ${F(PD(z), 4)} = ${F(all, 2)}`],
        ['The sum of the separate figures is not an upper limit. This happened to foreign-currency borrowers in Hungary and Poland after 2008.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'VaR and leverage: the cycle', 'Bank with equity of 10 always holds as many assets as its VaR limit allows: VaR = equity.');
    const v = slider(f.ctr, { label: 'VaR per 100 of assets', min: 2, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Asset prices change by', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const A = 1000 / v.value, g = p.value, A1 = A * (1 + g), E1 = Math.max(0, 10 + A * g), A2 = 100 * E1 / v.value, X = linspace(2, 20, 60);
      draw(f.plot, { height: 180, x: { domain: [2, 20], label: 'VaR per 100 of assets (rises in crises)', format: n0 }, y: { domain: [0, 52], label: 'Leverage: assets / equity', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, 100 / x]), color: C1, width: 3 }, { type: 'points', data: [[v.value, 100 / v.value]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Leverage: <b>${n1(100 / v.value)}</b></span><span>After the price change: equity <b>${n2(E1)}</b>, assets <b>${n1(A1)}</b>, allowed <b>${n1(A2)}</b>: <b>${A2 > A1 + 0.05 ? `buys ${n1(A2 - A1)}` : A2 < A1 - 0.05 ? `sells ${n1(A1 - A2)}` : 'does nothing'}</b></span>`;
      explain(f.calc, [
        ['Limit:', T`VaR\cdot A = E \Rightarrow \frac{A}{E} = \frac{1}{VaR} = \frac{1}{${F(v.value / 100, 3)}} = ${F(100 / v.value, 1)}`],
        ['Purchases follow rising prices and sales follow falling ones; each reinforces the movement. In a boom VaR also falls, which permits even more leverage: leverage is procyclical.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/messages', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 6',
    title: 'Messages From the Academic Literature',
    lead: 'After the crisis of 2007–2009 the Basel Committee asked researchers what was known about the measurement of trading risks. The answers were sobering: horizons are arbitrary, liquidity is missing, VaR overlooks the tail, risks cannot simply be added. These insights lie behind the capital rules of today.',
    tex: T`\frac{A}{E} = \frac{1}{\htmlClass{c-beta}{VaR}}\qquad LVaR = VaR + \tfrac12P(\bar s + k\,\htmlClass{c-prem}{\tilde\sigma_s})`,
    legend: [['c-beta', 'VaR per unit of assets controls leverage'], ['c-prem', 'fluctuation of the bid–ask spread']],
    story: [
      ['lt-hor', '<path d="M12 54 H110" stroke="currentColor" stroke-width="4"/><path d="M12 54 C30 26 60 14 108 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 54 C34 40 66 34 108 32" fill="none" stroke="currentColor" stroke-width="5"/>', 'Horizon', 'One day, ten days, a year?'],
      ['lt-liq', '<path d="M60 6 C40 30 34 38 34 46 A26 14 0 0 0 86 46 C86 38 80 30 60 6 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 44 H78" stroke="var(--hero-accent)" stroke-width="6"/>', 'Liquidity', 'The cost of getting out'],
      ['lt-es', '<path d="M10 54 C40 54 44 10 60 10 C76 10 80 46 110 52" fill="none" stroke="currentColor" stroke-width="5"/><path d="M84 54 L84 42 C92 48 100 51 110 52 V54 Z" fill="var(--hero-accent)"/><path d="M84 8 V56" stroke="currentColor" stroke-width="3"/>', 'VaR and ES', 'What lies in the tail?'],
      ['lt-agg', '<circle cx="44" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="76" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Aggregation', 'More than the sum'],
    ],
    secs: [
      ['lt-theory', '0. Theory', 'What research says about trading risk', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Trading book</b><p>Positions intended for resale.</p></div>
<div><b>Exogenous liquidity</b><p>Market conditions, the same for everyone.</p></div>
<div><b>Endogenous liquidity</b><p>Price effect of one’s own trades.</p></div>
<div><b>Subadditive</b><p>The whole is never riskier than the sum of its parts.</p></div>
<div><b>Compartmentalised</b><p>Each risk type measured separately and then added.</p></div>
<div><b>Unified</b><p>All risk types in one model.</p></div>
<div><b>Top-down, bottom-up</b><p>Combining finished numbers, or modelling common factors.</p></div>
<div><b>Procyclical</b><p>Reinforces upswings and downswings.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 2009 the capital requirements for trading books were raised in haste (Basel 2.5), because banks had lost several times their trading capital. For the real reform the Committee had a working group review the academic literature; its report was published as Working Paper 19 in January 2011. In 2016 and 2019 much of it became the rules called FRTB. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a number for a purpose</h3>
<p>There is no “right” VaR. For the daily control of a trader, one day and quickly reacting volatility are suitable; for capital that must be sufficient through a crisis, a long horizon and stability are. Many disputes arise because one number has to serve both.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. √t scaling</b> needs independent, identically and normally distributed returns with mean zero.</p>
<p><b>2. Frozen positions over the horizon:</b> doubtful with ten days, unrealistic with a year.</p>
<p><b>3. Marks can be realised:</b> VaR values at mid prices, which nobody receives when selling.</p>
<p><b>4. The bank does not influence the market:</b> not true if all have the same limits.</p>
</div>`],
      ['lt-hor', '1. Horizon', 'One day, ten days, a year?', T`
<viz vizHor>
<table class="t"><thead><tr><th>Question</th><th>What the literature says</th></tr></thead><tbody>
<tr><td>Best horizon?</td><td>depends on position, liquidity and purpose; for capital rather long</td></tr>
<tr><td>√t rule?</td><td>biased: overstates with GARCH (at high volatility), understates with jumps</td></tr>
<tr><td>Changing volatility in VaR?</td><td>necessary for accuracy, loses importance with long horizons, makes capital unstable and procyclical</td></tr>
<tr><td>Backtesting?</td><td>one-day tests say little about ten-day VaR; low power; tests of the whole distribution are better</td></tr>
</tbody></table>`],
      ['lt-liq', '2. Liquidity', 'The cost of getting out', T`
<viz vizLiq>
<p>Details with an own chapter: <a href="#/frm2lq/liquidity">Liquidity risk</a>. FRTB took the other way: liquidity horizons from 10 to 120 days, see <a href="#/frm2mr/frtb">Fundamental Review of the Trading Book</a>.</p>`],
      ['lt-es', '3. VaR and ES', 'What lies in the tail?', T`
<viz vizSub>
<table class="t"><thead><tr><th></th><th>VaR</th><th>ES</th><th>Spectral measures</th></tr></thead><tbody>
<tr><td>Loss beyond the level</td><td>ignored</td><td>averaged</td><td>averaged with weights</td></tr>
<tr><td>Subadditive</td><td>not always</td><td>yes</td><td>yes</td></tr>
<tr><td>Backtesting</td><td>simple</td><td>more difficult, but possible</td><td>difficult</td></tr>
<tr><td>Incentive</td><td>to hide risks in the tail</td><td>less</td><td>less</td></tr>
<tr><td>Estimation error</td><td>smaller</td><td>greater with heavy tails (at the same level)</td><td>similar to ES</td></tr>
</tbody></table>
<p><b>Stress tests</b> are to be linked to the model instead of standing beside it: scenarios with probabilities, stressed parameters, reverse search for the worst plausible case.</p>`],
      ['lt-agg', '4. Aggregation', 'More than the sum', T`
<viz vizAgg>
<table class="t"><thead><tr><th>Approach</th><th>Method</th><th>Result of studies</th></tr></thead><tbody>
<tr><td>Top-down</td><td>loss distribution per risk type, combined by correlations or a copula</td><td>nearly always diversification: total below the sum</td></tr>
<tr><td>Bottom-up</td><td>common risk factors act on all positions at once</td><td>total sometimes above the sum: compounding</td></tr>
</tbody></table>
<viz vizLev>`],
      ['lt-prac', 'In practice', 'From research to a bank’s own rules', T`
<ol class="steps">
<li><b>Separate purposes</b><span class="who">chief risk officer</span><p>Limits: one-day VaR with exponential weights. Capital: ES in stress.</p></li>
<li><b>Horizon by position</b><span class="who">risk control</span><p>Currencies 10 days, high yield 60 days.</p></li>
<li><b>Charge for size</b><span class="who">risk control</span><p>Surcharge from 25% of daily volume.</p></li>
<li><b>Look for shared factors</b><span class="who">quant</span><p>Which borrowers suffer from the same exchange rates as our trading?</p></li>
<li><b>Test ES via VaR</b><span class="who">validation</span><p>If VaR at the same level is rejected, ES cannot be right either.</p></li>
<li><b>Use reverse tests</b><span class="who">risk manager</span><p>What would cost half of our capital?</p></li>
<li><b>Dampen the cycle</b><span class="who">board</span><p>Limits not raised automatically when VaR falls.</p></li>
<li><b>Review</b><span class="who">validation</span><p>Yearly, with new literature.</p></li>
</ol>`],
    ],
    viz: { vizHor, vizLiq, vizSub, vizAgg, vizLev },
    qa: [
      ['What does research say about the time horizon and √t scaling?', 'The appropriate horizon depends on the liquidity of the position and the purpose of the measurement. Scaling a one-day VaR with the root of time is only correct for independent, identically and normally distributed returns. With changing volatility it is often too high, with jumps too low. Moreover one-day backtests do not confirm a ten-day VaR.', ['by liquidity and purpose', 'iid normal', 'over / understatement']],
      ['Distinguish exogenous from endogenous liquidity risk and their integration in VaR.', 'Exogenous risk is given by the market, mainly by the bid–ask spread; one adds half of a pessimistic spread to VaR. Endogenous risk results from one’s own order size, which moves prices; it matters for large positions and all hedged options when many sell in the same direction. It is modelled by price impact functions or longer liquidation periods.', ['spread for all', 'own size', 'surcharge or horizon']],
      ['Compare VaR, expected shortfall and spectral risk measures.', 'VaR is easily understood and tested, but ignores the severity of losses beyond the level and may violate subadditivity. ES averages the tail and is coherent, but its estimate is less certain with heavy tails and its backtest more complicated. Spectral measures generalise ES with weights corresponding to risk aversion and are seldom used in practice.', ['VaR: not coherent', 'ES: average', 'spectral: weights']],
      ['Compare unified and compartmentalised risk measurement.', 'In the compartmentalised approach market, credit and operational risk are measured separately and added, which was thought to be conservative. The unified approach considers interactions. If risks interact, such as exchange rates and the solvency of foreign-currency borrowers, the joint risk can exceed the sum. Top-down studies tend to find diversification, bottom-up studies occasionally the opposite.', ['separate and add', 'interactions', 'sum not an upper limit']],
      ['Describe the relationship between leverage, asset value and VaR.', 'Banks that manage their balance sheets actively adjust assets so that VaR equals a fixed proportion of equity. Leverage is then the reciprocal of VaR per unit of assets. If asset prices rise and volatility falls, they buy more with borrowed money; if prices fall, they sell. Leverage is therefore high in booms, and the behaviour amplifies the financial cycle.', ['A/E = 1/VaR', 'buy when rising', 'procyclical']],
    ],
    probs: [
      ['Scaling (3 points)', 'One-day 99% VaR 4 million. Ten-day VaR by the rule? Daily returns have autocorrelation 0.2 (variance factor for ten days about 14.4 instead of 10). Corrected?', [
        ['Rule', T`$$4\sqrt{10} = 12.6\ \text{million}$$`],
        ['Corrected', T`$$4\sqrt{14.4} = 15.2\ \text{million}$$`]]],
      ['Liquidity-adjusted VaR (3 points)', 'Position 40 million, daily volatility 2%, 99%. Spread: average 1.2%, volatility 0.6%, factor 3. LVaR?', [
        ['VaR', T`$$40\cdot 0.02\cdot 2.326 = 1.861$$`],
        ['Spread', T`$$\tfrac12\cdot 40\,(0.012 + 0.018) = 0.600$$`],
        ['Sum', T`$$2.461\ \text{million}$$`]]],
      ['Subadditivity (4 points)', 'Two independent loans of 10 million each, default probability 3%, total loss. 95% VaR of one loan and of both? ES of one loan and of both?', [
        ['VaR', T`$$3\% \lt 5\%:\ 0;\quad 1 - 0.97^2 = 5.91\% \gt 5\%:\ 10$$`],
        ['ES of one', T`$$10\cdot\tfrac{3}{5} = 6$$`],
        ['ES of both', T`$$\frac{20\cdot 0.09\% + 10\cdot 4.91\%}{5\%} = 10.18 \lt 12$$`]]],
      ['Leverage (3 points)', 'Equity 10, VaR limit = equity, VaR 5% of assets. Assets, leverage? Prices rise by 2%: new equity, purchases?', [
        ['Assets', T`$$200;\quad 20$$`],
        ['Equity', T`$$14;\quad \text{allowed } 280$$`],
        ['Purchases', T`$$280 - 204 = 76$$`]]],
      ['Compounding (2 points)', 'Separate capital: market risk 30, credit risk 70. A joint model gives 118. What does this mean? Diversification effect?', [
        ['Effect', T`$$1 - \tfrac{118}{100} = -18\%$$`],
        ['Meaning', 'The risks reinforce each other; adding is not conservative.']]],
    ],
    vignette: '<p><b>Case.</b> Mediterra Bank measures market risk as one-day VaR times √10 and credit risk separately, and adds the two. It has granted housing loans in Swiss francs to customers with income in local currency, refinanced in francs. Its bond desk holds 30% of a corporate issue. In the calm last two years VaR has halved, and the desk has doubled its positions within the unchanged limit.</p>',
    mcq: [
      ['Case: which risk do the separate calculations for the franc loans overlook?', ['a rise of the franc increases defaults', 'the interest rate risk of the refinancing', 'operational errors', 'none'], 0, 'The market risk department sees matching currencies, the credit department constant exchange rates. The interaction belongs to nobody.'],
      ['Case: the 30% holding of an issue is above all an example of:', ['endogenous liquidity risk', 'exogenous liquidity risk', 'model risk', 'currency risk'], 0, 'One’s own sale would press the price. The market spread as such would be exogenous.'],
      ['Case: doubling positions after VaR has halved is an example of:', ['procyclical leverage', 'diversification', 'conservative behaviour', 'conditional coverage'], 0, 'Low volatility in the calm phase permits larger positions, which must be sold when volatility rises.'],
      ['Case: √10 scaling is likely to underestimate risk if:', ['prices may jump', 'volatility is currently far above average', 'returns tend to reverse', 'returns are normal and independent'], 0, 'A one-day VaR hardly contains rare jumps. High current volatility would tend to be overstated.'],
      ['ES at the same confidence level as VaR is:', ['at least as large as VaR', 'always smaller', 'equal', 'unrelated'], 0, 'It is the average of losses at least as large as VaR.'],
      ['Which statement about ES is correct?', ['it is subadditive', 'it is easier to backtest than VaR', 'it ignores the tail', 'its estimate is more certain with heavy tails'], 0, 'This is its main theoretical advantage. Backtesting is more demanding.'],
      ['Including rapidly reacting volatility in VaR for regulatory capital has the disadvantage:', ['capital requirements fluctuate and act procyclically', 'VaR becomes less accurate for one day', 'backtests always fail', 'it needs no data'], 0, 'For daily control it is desirable, for capital one wants stability. FRTB therefore uses a stressed period.'],
      ['Bottom-up approaches to risk aggregation:', ['model common risk factors for all positions together', 'add up finished VaR numbers', 'ignore interactions', 'use only correlations between departments'], 0, 'Combining finished numbers describes top-down approaches.'],
      ['The sum of separately calculated market and credit risk is:', ['not necessarily an upper limit', 'always conservative', 'always exactly right', 'always too low'], 0, 'Interactions can make the joint risk higher; without them the sum is on the safe side.'],
      ['A bank keeps VaR equal to equity. Volatility doubles. Leverage must:', ['halve', 'double', 'stay the same', 'fall by a quarter'], 0, 'A/E = 1/VaR per unit. This forces sales in an unfavourable market.'],
      ['Exogenous liquidity costs in a VaR surcharge are calculated from:', ['half the bid–ask spread in unfavourable conditions', 'the entire spread', 'one’s own order size', 'the duration'], 0, 'When selling one receives the bid price, half a spread below the mid price.'],
      ['Spectral risk measures differ from ES in that they:', ['weight larger losses more heavily according to risk aversion', 'are not coherent', 'consider only one quantile', 'ignore losses beyond VaR'], 0, 'ES is a special case with equal weights beyond the confidence level.'],
    ],
    sum: {
      formulas: [['√t', T`$VaR_T=\sqrt T\,VaR_1$`, 'iid normal only'], ['liquidity', T`$\tfrac12P(\bar s+k\tilde\sigma_s)$`, 'exogenous'], ['leverage', T`$A/E=1/VaR$`, 'active balance sheet'], ['subadditive', T`$\rho(X+Y)\le\rho(X)+\rho(Y)$`, 'ES yes, VaR not always']],
      mistakes: [['√10 is always conservative.', 'Jumps, trends.'], ['Adding risk types is always safe.', 'Compounding.'], ['Good one-day backtest = good ten-day VaR.', 'Not implied.'], ['ES cannot be tested.', 'There are tests; at least test VaR.']],
      terms: [['Basel 2.5', 'emergency rules of 2009: stressed VaR, IRC'], ['IRC', 'incremental risk charge for default and migration'], ['price impact', 'price change through one’s own orders'], ['macroprudential', 'concerning the system as a whole'], ['reverse stress test', 'looking for the scenario of a given loss']],
      goals: [['Horizon, volatility, backtesting', '<a href="#lt-hor">Part 1</a>, T1, P1'], ['Liquidity', '<a href="#lt-liq">Part 2</a>, T2, P2'], ['VaR, ES, others', '<a href="#lt-es">Part 3</a>, T3, P3'], ['Aggregation, leverage', '<a href="#lt-agg">Part 4</a>, T4, T5, P4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/mapping">VaR Mapping</a>. Next: <a href="#/frm2mr/corrbasics">Correlation Basics</a>.',
    },
    defs: { V: ['Value at risk', 'In the leverage formula per unit of assets.'], A: ['Assets', ''], E: ['Equity', ''], L: ['Liquidity-adjusted VaR', ''], P: ['Value of the position', ''], s: ['Average bid–ask spread', 'Relative to the mid price.'], ss: ['Volatility of the spread', ''], k: ['Factor for bad market conditions', ''], rho: ['Risk measure', ''] },
    symbols: [['VaR', 'V'], ['LVaR', 'L'], ['A', 'A'], ['E', 'E'], ['P', 'P'], [T`\bar s`, 's'], ['k', 'k']],
    terms: [['GARCH', 'Model with changing volatility that returns to an average.'], ['autocorrelation', 'Correlation of a series with its own past.'], ['copula', 'Function describing dependence.']],
  });
})();
