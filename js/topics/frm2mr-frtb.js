/* FRM Part II · Market Risk · Fundamental Review of the Trading Book
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const LH = [10, 20, 40, 60, 120];
  function vizEsVar(root) {
    const f = frame(root, 'ES 97.5% against VaR 99%', 'Ten-day losses. For a normal distribution both measures give almost the same number; for heavy tails they do not.');
    const nu = slider(f.ctr, { label: 'Degrees of freedom of the t distribution (30 ≈ normal)', min: 3, max: 30, step: 1, value: 4, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Standard deviation (million)', min: 1, max: 50, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const c = v.value / Math.sqrt(nu.value / (nu.value - 2)), q = tInv(0.99, nu.value), a = tInv(0.975, nu.value), es = tPdf(a, nu.value) * (nu.value + a * a) / (nu.value - 1) / 0.025, X = linspace(0, 6 * v.value, 80);
      draw(f.plot, { height: 200, x: { domain: [0, 6 * v.value], label: 'Loss (million)', format: n0 }, y: { domain: [0, tPdf(0, nu.value) / c * 1.05], label: 'Density', format: n2 }, legend: [{ label: 'VaR 99%', color: C4 }, { label: 'ES 97.5%', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, tPdf(x / c, nu.value) / c]), color: C1, width: 3 }, { type: 'vline', value: q * c, color: C4 }, { type: 'vline', value: es * c, color: C2 }] });
      f.out.innerHTML = `<span>t distribution: VaR 99% <b>${n2(q * c)}</b>, ES 97.5% <b>${n2(es * c)}</b> (${h1(es / q - 1)})</span><span>Normal: VaR ${n2(2.3263 * v.value)}, ES ${n2(2.3378 * v.value)}</span>`;
      explain(f.calc, [
        ['Normal distribution:', T`VaR_{99} = 2.326\sigma,\quad ES_{97.5} = \frac{\varphi(1.960)}{0.025}\sigma = 2.338\sigma`],
        ['So regulators could change the measure without raising the level for well-behaved portfolios. With heavy tails or written options, however, ES demands more.', null],
      ]);
    }
    upd();
  }

  function vizLh(root) {
    const f = frame(root, 'ES with liquidity horizons', 'Ten-day ES in millions: for all factors, and with only those factors shocked whose liquidity horizon is at least 20, 40, 60, 120 days.');
    const A = [12, 9, 6, 4, 2].map((v, i) => slider(f.ctr, { label: i ? `Factors with horizon ≥ ${LH[i]} days` : 'All factors', min: 0, max: 30, step: 0.5, value: v, format: n1 }, upd));
    function upd() {
      const t = A.map((a, i) => (a.value * Math.sqrt((LH[i] - (i ? LH[i - 1] : 0)) / 10)) ** 2), E = Math.sqrt(t.reduce((a, b) => a + b, 0));
      f.plot.innerHTML = table(['Step', 'ES 10 days', 'Additional days', 'Factor', 'Squared contribution'], A.map((a, i) => [`j = ${i + 1}: horizon ≥ ${LH[i]}`, n1(a.value), n0(LH[i] - (i ? LH[i - 1] : 0)), n3(Math.sqrt((LH[i] - (i ? LH[i - 1] : 0)) / 10)), n1(t[i])]));
      f.out.innerHTML = `<span>ES with liquidity horizons: <b>${n2(E)} million</b></span><span>Ten days only: ${n1(A[0].value)}</span><span>All with 120 days would be: ${n1(A[0].value * Math.sqrt(12))}</span>`;
      explain(f.calc, [
        ['Cascade:', T`ES = \sqrt{\sum_j\left(ES_j\sqrt{\frac{LH_j - LH_{j-1}}{10}}\right)^2}`],
        ['Here:', T`\sqrt{${t.map(x => F(x, 1)).join(' + ')}} = ${F(E, 2)}`],
        ['Everything fluctuates in the first 10 days. Then the most liquid positions have been closed, and only the rest continue to fluctuate.', null],
      ]);
    }
    upd();
  }

  function vizStr(root) {
    const f = frame(root, 'Calibrating to the stress period', 'For the full set of factors, long histories are often lacking. So one calculates with a reduced set and scales up.');
    const a = slider(f.ctr, { label: 'Reduced set, stress period', min: 5, max: 80, step: 1, value: 42, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Reduced set, last 12 months', min: 2, max: 60, step: 1, value: 15, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Full set, last 12 months', min: 2, max: 60, step: 1, value: 18, format: n0 }, upd);
    function upd() {
      const q = Math.max(1, c.value / b.value), ok = b.value / c.value, E = a.value * q;
      f.plot.innerHTML = bars([{ label: 'Reduced, stress', off: 0, w: a.value, color: MUTED, text: n0(a.value) }, { label: 'Reduced, current', off: 0, w: b.value, color: MUTED, text: n0(b.value) }, { label: 'Full, current', off: 0, w: c.value, color: C1, text: n0(c.value) }, { label: 'Stressed ES', off: 0, w: Math.min(100, E), color: C2, text: n1(E) }]);
      f.out.innerHTML = `<span>Stressed ES: <b>${n1(E)} million</b></span><span>Reduced set covers <b>${p0(ok)}</b> of the full ES: ${ok >= 0.75 ? 'permitted (at least 75%)' : '<b>not permitted</b>'}</span>`;
      explain(f.calc, [
        ['Ratio of full and reduced set, at least 1:', T`ES = ES_{R,S}\cdot\max\left(\frac{ES_{F,C}}{ES_{R,C}},\ 1\right) = ${F(a.value, 0)}\cdot ${F(q, 3)} = ${F(E, 1)}`],
        ['The stress period is the worst 12 months since 2007 for this portfolio.', null],
      ]);
    }
    upd();
  }

  function vizBook(root) {
    caseLab(root, 'Trading book or banking book?', 'Assign the instrument.', [
      ['A 10-year loan to a car supplier that the bank intends to hold to maturity.', 1, 'Banking book', 'It is held to collect interest and repayment, not to be traded.'],
      ['Government bonds that the market-making desk has bought from customers and wants to sell on this week.', 0, 'Trading book', 'Intended for short-term resale.'],
      ['A CDS bought to hedge the car supplier loan.', 1, 'Banking book (hedge)', 'It serves the loan. Recognition as a hedge has its own rules; an internal transfer of risk to the trading book needs an external hedge.'],
      ['Shares listed on an exchange held for quick price gains.', 0, 'Trading book', 'Listed shares are presumed to belong in the trading book.'],
      ['Shares in an unlisted start-up company.', 1, 'Banking book', 'Without a market price it cannot be valued daily and sold at any time.'],
      ['After a slump in prices a bank wants to move bonds from the trading to the banking book to save capital.', 2, 'Not allowed', 'Reclassification only in exceptional cases with approval, and any capital benefit is not permitted: a difference remains as an additional charge.'],
    ], ['Trading book', 'Banking book', 'Not allowed']);
  }

  function vizDesk(root) {
    const f = frame(root, 'May this desk use its internal model?', 'Test of one trading desk over 12 months (version of the 2016 standard).');
    const a = slider(f.ctr, { label: 'Exceptions of the one-day VaR 99%', min: 0, max: 25, step: 1, value: 8, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Exceptions of the one-day VaR 97.5%', min: 0, max: 45, step: 1, value: 19, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Mean of unexplained P&L / std of hypothetical P&L', min: -0.25, max: 0.25, step: 0.01, value: 0.04, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Variance of unexplained / variance of hypothetical P&L', min: 0, max: 0.5, step: 0.01, value: 0.14, format: n2 }, upd);
    function upd() {
      const T0 = [['Exceptions at 99%: at most 12', a.value <= 12, n0(a.value)], ['Exceptions at 97.5%: at most 30', b.value <= 30, n0(b.value)], ['Mean ratio between −10% and +10%', Math.abs(m.value) <= 0.1, (m.value < 0 ? '−' : '') + p0(Math.abs(m.value))], ['Variance ratio at most 20%', v.value <= 0.2, p0(v.value)]], ok = T0.every(t => t[1]);
      f.plot.innerHTML = table(['Condition', 'Value', 'Result'], T0.map(t => [t[0], t[2], t[1] ? 'met' : '<b>not met</b>']));
      f.out.innerHTML = `<span>${ok ? 'Internal model permitted for this desk' : '<b>The desk calculates with the standardised approach</b>'}</span><span>Expected exceptions in 250 days: 2.5 and 6.3</span>`;
      explain(f.calc, [
        ['Unexplained P&L: difference between the result calculated by the pricing systems of the front office and the one that the factors of the risk model explain. A big difference means that the risk model lacks important factors.', null],
        ['The 2016 version counted breaches of the ratios per month (four in 12 months lead to failure). The final version of 2019 replaced both ratios with a rank correlation and a distribution test, see the chapter on the final rules.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Putting the internal model charge together', 'Expected shortfall with and without diversification between risk classes (million).');
    const E = [30, 22, 12, 18, 9].map((v, i) => slider(f.ctr, { label: ['Interest rates', 'Credit spreads', 'Currencies', 'Equities', 'Commodities'][i], min: 0, max: 60, step: 1, value: v, format: n0 }, upd));
    const r = slider(f.ctr, { label: 'Average correlation in the bank’s model', min: 0, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Exceptions of the whole bank', min: 0, max: 12, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const x = E.map(e => e.value), S = Math.max(0.001, x.reduce((a, b) => a + b, 0)), D = Math.sqrt(x.reduce((a, b, i) => a + x.reduce((c, d, j) => c + (i === j ? 1 : r.value) * b * d, 0), 0)), I = 0.5 * D + 0.5 * S, mc = 1.5 + (n.value <= 4 ? 0 : n.value >= 10 ? 0.5 : [0.2, 0.26, 0.33, 0.38, 0.42][n.value - 5]);
      f.plot.innerHTML = bars([{ label: 'Sum without diversification', off: 0, w: 100, color: MUTED, text: n1(S) }, { label: 'Fully diversified', off: 0, w: 100 * D / S, color: C1, text: n1(D) }, { label: 'Recognised: average', off: 0, w: 100 * I / S, color: C2, text: n1(I) }]);
      f.out.innerHTML = `<span>Multiplier: <b>${n2(mc)}</b></span><span>Charge: <b>${n1(mc * I)} million</b> + default risk + non-modellable factors</span>`;
      explain(f.calc, [
        ['Half of the diversification between classes is recognised:', T`IMCC = 0.5\cdot ${F(D, 1)} + 0.5\cdot ${F(S, 1)} = ${F(I, 1)}`],
        ['Reason: in a crisis correlations between classes change, and a bank should not rely on them.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/frtb', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 16',
    title: 'Fundamental Review of the Trading Book',
    lead: 'After 2008 regulators had patched the market risk rules hastily: Basel 2.5 simply placed one charge on top of another. The fundamental review asked afresh: which risk measure, which horizon, which positions belong in the trading book, and when may a bank trust its own model? This chapter explains the reasons and the design; the final version follows separately.',
    tex: T`ES = \sqrt{\sum_{j}\left(\htmlClass{c-beta}{ES_j}\sqrt{\frac{\htmlClass{c-prem}{LH_j - LH_{j-1}}}{10}}\right)^{2}}`,
    legend: [['c-beta', 'ten-day ES of the factors not yet liquidated'], ['c-prem', 'additional days to the next horizon']],
    story: [
      ['fb-es', '<path d="M10 54 C36 54 42 12 60 12 C78 12 84 54 110 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M86 54 V40 C94 50 102 53 110 54 Z" fill="var(--hero-accent)"/>', 'ES instead of VaR', 'Look into the tail'],
      ['fb-lh', '<rect x="10" y="12" width="20" height="8" fill="var(--hero-accent)"/><rect x="10" y="26" width="38" height="8" fill="currentColor"/><rect x="10" y="40" width="98" height="8" fill="currentColor"/>', 'Liquidity horizons', '10 to 120 days'],
      ['fb-books', '<rect x="12" y="12" width="40" height="42" rx="4" fill="var(--hero-accent)"/><rect x="68" y="12" width="40" height="42" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 6 V60" stroke="currentColor" stroke-width="4" stroke-dasharray="5 4"/>', 'Two books', 'A firm boundary'],
      ['fb-bt', '<path d="M10 40 H110" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="28" r="4" fill="currentColor"/><circle cx="42" cy="34" r="4" fill="currentColor"/><circle cx="60" cy="24" r="4" fill="currentColor"/><circle cx="78" cy="52" r="6" fill="var(--hero-accent)"/><circle cx="96" cy="30" r="4" fill="currentColor"/>', 'Backtesting', 'Desk by desk'],
    ],
    secs: [
      ['fb-theory', '0. Theory', 'Why a new framework?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>FRTB</b><p>Fundamental review of the trading book.</p></div>
<div><b>Trading book</b><p>Positions intended for resale, valued daily.</p></div>
<div><b>Banking book</b><p>Loans and holdings kept to maturity.</p></div>
<div><b>Regulatory arbitrage</b><p>Choosing the book with the lower capital charge.</p></div>
<div><b>Liquidity horizon</b><p>Time needed to close or hedge a position in stress without moving prices.</p></div>
<div><b>Trading desk</b><p>Group of traders with a strategy and risk limits; approval is given per desk.</p></div>
<div><b>Default risk charge</b><p>Separate capital for sudden defaults.</p></div>
<div><b>Non-modellable factor</b><p>Risk factor with too few observable prices.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 2007 and 2008 many banks lost several times their trading book capital, above all with securitisations that lay in the trading book because it was cheaper. The Basel Committee published its first consultation in 2012, a standard in January 2016 and the final version in January 2019. <span class="small">(Extra background, not exam material.)</span></p>
<table class="t"><thead><tr><th></th><th>1996 amendment</th><th>Basel 2.5</th><th>FRTB</th></tr></thead><tbody>
<tr><td>Measure</td><td>VaR 99%</td><td>VaR + stressed VaR</td><td>stressed ES 97.5%</td></tr>
<tr><td>Horizon</td><td>10 days</td><td>10 days; one year for credit</td><td>10 to 120 days by factor</td></tr>
<tr><td>Approval</td><td>whole bank</td><td>whole bank</td><td>per desk</td></tr>
<tr><td>Standardised approach</td><td>simple</td><td>simple</td><td>based on sensitivities, always calculated</td></tr>
</tbody></table>
<h3>The key idea: each weakness gets a repair</h3>
<p>VaR ignores the tail: ES. A calm period: stress calibration. All positions closed in ten days: liquidity horizons. Unclear boundary: strict rules. One approval for everything: one per desk.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Past stress is a sensible yardstick.</b> The next crisis may affect other factors.</p>
<p><b>2. The square root scaling in the cascade</b> assumes independent changes in successive periods.</p>
<p><b>3. Horizons are set by the regulator,</b> not according to the bank’s actual position.</p>
</div>`],
      ['fb-es', '1. ES instead of VaR', 'Look into the tail', T`
<viz vizEsVar>
<viz vizStr>`],
      ['fb-lh', '2. Liquidity horizons', '10 to 120 days', T`
<table class="t"><thead><tr><th>Horizon</th><th>Examples</th></tr></thead><tbody>
<tr><td>10 days</td><td>interest rates of main currencies, main currency pairs, shares of large companies</td></tr>
<tr><td>20 days</td><td>other interest rates and currencies, shares of small companies, volatility of large shares, energy, gold</td></tr>
<tr><td>40 days</td><td>credit spreads of companies with investment grade</td></tr>
<tr><td>60 days</td><td>high-yield spreads, interest rate volatility, volatility of small shares</td></tr>
<tr><td>120 days</td><td>credit spread volatility, structured credit, other</td></tr>
</tbody></table>
<viz vizLh>
<viz vizCap>`],
      ['fb-books', '3. Two books', 'A firm boundary', T`
<viz vizBook>
<ul><li>The bank must be <b>able</b> to trade the position and manage its risk on a desk; intention alone is no longer enough.</li><li>Switches later are possible only in exceptional cases, and never reduce capital.</li></ul>
<h3>Credit risk in the trading book</h3>
<p>Two components: <b>credit spread risk</b> goes into the ES, <b>jump-to-default risk</b> into a separate default charge (VaR 99.9%, one year). For <b>securitisations</b> internal models are not allowed at all: the standardised approach must be used, because models failed there.</p>`],
      ['fb-bt', '4. Backtesting', 'Desk by desk', T`
<p>ES itself is hard to backtest, see <a href="#/frm2mr/backtesting">Backtesting</a>. Therefore one tests the one-day VaR at 99% and 97.5%, for the bank as a whole and for each desk, with current data (not stressed).</p>
<viz vizDesk>
<p>The rules in the form that is now in force: <a href="#/frm2mr/frtbfinal">FRTB: final version</a>.</p>`],
      ['fb-prac', 'In practice', 'A bank prepares a credit desk', T`
<ol class="steps">
<li><b>Define the desk</b><span class="who">head of trading</span><p>Strategy, limits, responsible person, 120 positions.</p></li>
<li><b>List the risk factors</b><span class="who">risk methodology</span><p>1,400, of which 260 have few prices.</p></li>
<li><b>Assign horizons</b><span class="who">risk methodology</span><p>40 days investment grade, 60 high yield.</p></li>
<li><b>Find the stress period</b><span class="who">risk</span><p>March 2008 to February 2009.</p></li>
<li><b>Calculate the cascade</b><span class="who">system</span><p>From 12 (10 days) to 21 million.</p></li>
<li><b>Test for a year</b><span class="who">validation</span><p>9 and 21 exceptions; P&L attribution fails.</p></li>
<li><b>Look for the reason</b><span class="who">risk methodology</span><p>Basis between CDS and bonds missing.</p></li>
<li><b>Decide</b><span class="who">CRO</span><p>Improve the model or standardised approach: +35% capital.</p></li>
</ol>`],
    ],
    viz: { vizEsVar, vizStr, vizLh, vizCap, vizBook, vizDesk },
    qa: [
      ['Why did the Basel Committee replace VaR with expected shortfall?', 'VaR at 99% says nothing about how large losses are beyond this limit, so banks could take on tail risks without additional capital. ES at 97.5% averages the worst 2.5% and is subadditive. For normal distributions both measures are almost the same; for heavy tails ES is higher. In addition it is calibrated to a stress period.', ['losses beyond VaR', 'subadditive', 'similar for normal']],
      ['Explain the liquidity horizons and the calculation with cascades.', 'Each risk factor is assigned to a horizon of 10, 20, 40, 60 or 120 days, depending on how long it takes in stress to close the position. One calculates a ten-day ES with all factors shocked, then with only those with at least 20 days, and so on. Each is scaled by the root of the additional days divided by ten, and the squares are added.', ['five horizons', 'nested ES', 'root of the sum of squares']],
      ['How does the new framework separate the trading and banking books?', 'The trading book requires that the bank is able to trade the position and manages its risk on a trading desk. There are lists of instruments presumed to belong to either book. Subsequent switches are allowed only in extraordinary circumstances with approval, and any resulting capital benefit is offset by a surcharge. This limits regulatory arbitrage.', ['ability to trade', 'lists', 'no benefit from switching']],
      ['How is credit risk treated in the trading book?', 'Credit spread risk is part of the ES with horizons of 40, 60 or 120 days. The risk of a sudden default is captured by a separate default risk charge with a VaR of 99.9% over one year. Securitisations may not be calculated with an internal model; the standardised approach applies to them.', ['spread in ES', 'default separately, 99.9%', 'securitisations standardised']],
      ['What must a desk demonstrate to use the internal model?', 'It must pass backtesting: not more than 12 exceptions of the 99% VaR and 30 of the 97.5% VaR in 12 months. In addition the P&L attribution test must show that the risk model explains the actual results of the front office’s valuation. If a desk fails, it calculates capital with the standardised approach.', ['12 and 30', 'P&L attribution', 'otherwise standardised']],
    ],
    probs: [
      ['Two measures (2 points)', 'Normally distributed ten-day P&L, σ = 25 million. VaR 99% and ES 97.5%?', [
        ['VaR', T`$$2.326\cdot 25 = 58.2$$`],
        ['ES', T`$$2.338\cdot 25 = 58.4$$`]]],
      ['Cascade (4 points)', 'Ten-day ES: all 12; ≥ 20 days 9; ≥ 40 days 6; ≥ 60 days 4; 120 days 2 (million). ES?', [
        ['Factors', T`$$\sqrt1,\ \sqrt1,\ \sqrt2,\ \sqrt2,\ \sqrt6$$`],
        ['Squares', T`$$144 + 81 + 72 + 32 + 24 = 353$$`],
        ['ES', T`$$18.8\ \text{million}$$`]]],
      ['Stress calibration (2 points)', 'Reduced set: 42 (stress), 15 (current). Full set: 18 (current). ES? Is the reduced set sufficient?', [
        ['ES', T`$$42\cdot\tfrac{18}{15} = 50.4$$`],
        ['Coverage', T`$$15/18 = 83\% \ge 75\%$$`]]],
      ['Diversification (2 points)', 'ES of classes: 30, 22, 12, 18, 9; fully diversified 52. Recognised amount? Charge with multiplier 1.5?', [
        ['Sum', T`$$91$$`],
        ['Recognised', T`$$0.5\cdot 52 + 0.5\cdot 91 = 71.5$$`],
        ['Charge', T`$$107.3$$`]]],
      ['Horizons (2 points)', 'A desk holds shares of large companies, investment-grade bonds and options on interest rates. Horizons?', [
        ['Shares', '10 days.'],
        ['Investment grade spreads', '40 days.'],
        ['Interest rate volatility', '60 days.']]],
    ],
    vignette: '<p><b>Case.</b> Bank Lund has an equity desk (10-day ES 8 million, all factors with a horizon of 10 days) and a high-yield desk: 10-day ES of all factors 10 million, of factors with at least 20 and at least 40 days 9 million each, at least 60 days 9 million, 120 days 0. The high-yield desk had 10 exceptions at 99% and 33 at 97.5% last year. Treasury proposes reclassifying loss-making bonds of the desk to the banking book.</p>',
    mcq: [
      ['Case: ES with liquidity horizons of the high-yield desk is about:', ['22.5 million', '10.0 million', '24.5 million', '37.0 million'], 0, '√(100 + 81·1 + 81·2 + 81·2) = √505 = 22.5. The figure 24.5 would result if all factors had 60 days.'],
      ['Case: ES of the equity desk with horizons is:', ['8 million', '16 million', '27.7 million', '0'], 0, 'All factors are liquid within ten days, so nothing is added.'],
      ['Case: the high-yield desk may use its internal model:', ['no, because of 33 exceptions at 97.5%', 'yes, because 10 is below 12', 'yes, because only the bank as a whole counts', 'no, because 10 exceptions at 99% are too many'], 0, 'Both conditions must be met: at most 12 and at most 30.'],
      ['Case: the treasury’s proposal is:', ['not permitted as a means of saving capital', 'permitted at any time', 'permitted at year-end', 'necessary'], 0, 'Reclassification requires exceptional circumstances and approval, and a capital benefit is neutralised.'],
      ['The Committee chose 97.5% for ES because:', ['this corresponds for normal distributions to about VaR 99%', 'it is easier to backtest', 'more data are needed', 'it lowers capital by half'], 0, '2.338σ compared with 2.326σ: the level is kept, the view into the tail is added.'],
      ['Which instruments may not be calculated with the internal model?', ['Securitisations', 'Government bonds', 'Currency forwards', 'Listed shares'], 0, 'The models failed there particularly in 2007 and 2008.'],
      ['The default risk charge uses:', ['VaR 99.9% over one year', 'ES 97.5% over ten days', 'VaR 95% over a day', 'no quantile'], 0, 'This corresponds to the treatment of credit risk in the banking book.'],
      ['The liquidity horizon of a credit spread of a high-yield bond is:', ['60 days', '10 days', '20 days', '250 days'], 0, 'Investment grade has 40 days; structured credit 120.'],
      ['The P&L attribution test compares:', ['results according to the risk model with those of the front office’s valuation', 'two banks', 'ES with VaR', 'actual P&L with the budget'], 0, 'A gap shows missing risk factors or simplified valuations.'],
      ['Only half of the diversification between risk classes is recognised because:', ['correlations are unreliable in a crisis', 'the calculation would be too long', 'classes are always perfectly correlated', 'VaR is not subadditive'], 0, 'The amount is the average of the fully diversified and the added figures.'],
      ['A reduced set of factors is permitted for stress calibration if it explains at least:', ['75% of the full ES', '50%', '99%', '25%'], 0, 'Many factors lack data back to 2007. The remainder is considered by scaling.'],
      ['Backtesting in the framework is based on VaR and not on ES since:', ['the number of exceptions can be counted easily', 'ES is always zero', 'VaR is the capital measure', 'ES contains no losses'], 0, 'For ES one would have to judge sizes of rare losses, with very little data.'],
    ],
    sum: {
      formulas: [['cascade', T`$\sqrt{\sum_j ES_j^2\tfrac{LH_j-LH_{j-1}}{10}}$`, 'ES with 10 days'], ['stress', T`$ES_{R,S}\tfrac{ES_{F,C}}{ES_{R,C}}$`, 'ratio at least 1'], ['diversification', T`$0.5D+0.5S$`, ''], ['desk test', '≤ 12 (99%), ≤ 30 (97.5%)', '12 months']],
      mistakes: [['Scale each ES by √(LH/10).', 'Only the additional days.'], ['ES 99%.', '97.5%.'], ['Approval for the whole bank.', 'Per desk.'], ['Default risk in the ES.', 'Separate charge.']],
      terms: [['CRO', 'chief risk officer'], ['front office', 'trading and its systems'], ['stressed VaR', 'VaR with data from a crisis period'], ['jump to default', 'sudden default'], ['multiplier', 'factor on the result of the model']],
      goals: [['Changes and reasons, ES', '<a href="#fb-es">Part 1</a>, T1, P1, P3'], ['Liquidity horizons', '<a href="#fb-lh">Part 2</a>, T2, P2, P4, P5'], ['Books, credit risk, securitisations', '<a href="#fb-books">Part 3</a>, T3, T4'], ['Backtesting, P&L attribution', '<a href="#fb-bt">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/smile">Volatility Smiles</a>. Next: <a href="#/frm2mr/varvalidation">Validating VaR Models</a>.',
    },
    defs: { E: ['ES of step j', 'Ten days, only factors with horizon at least LHⱼ shocked.'], L: ['Liquidity horizon of step j', '10, 20, 40, 60, 120 days.'], RS: ['ES of the reduced set in the stress period', ''], FC: ['ES of the full set, last 12 months', ''], RC: ['ES of the reduced set, last 12 months', ''], I: ['Capital for modellable factors', ''], V: ['Value at risk', ''] },
    symbols: [['ES_j', 'E'], ['LH_j', 'L'], ['LH_{j-1}', 'L'], ['ES_{R,S}', 'RS'], ['ES_{F,C}', 'FC'], ['ES_{R,C}', 'RC'], ['IMCC', 'I'], ['VaR_{99}', 'V']],
    terms: [['Basel 2.5', 'Interim package of 2009 for market risk.'], ['subadditive', 'The risk of the sum does not exceed the sum of risks.'], ['investment grade', 'Rating of at least BBB−.']],
  });
})();
