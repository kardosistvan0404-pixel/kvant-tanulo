/* FRM Part II · Risk Management and Investment Management · Factor Theory
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizFood(root) {
    caseLab(root, 'Which factor is behind it?', 'Assets are meals, factors are nutrients.', [
      ['High-yield bonds fall together with shares in a recession.', 0, 'Growth', 'The issuer’s ability to pay depends on the economy.'],
      ['Long government bonds lose while prices of goods rise.', 1, 'Inflation', 'Fixed payments lose purchasing power.'],
      ['A hedge fund selling options earns steadily, then loses 40% in October 2008.', 2, 'Volatility', 'Hidden in many strategies.'],
      ['Shares of a pharmaceutical company fall because a drug fails.', 3, 'No factor: idiosyncratic', 'Can be diversified away and is not rewarded.'],
      ['Emerging-market bonds fall because of a change of government in one country and fear of expropriation.', 4, 'Political risk', 'Increasingly also in industrial countries.'],
    ], ['Growth', 'Inflation', 'Volatility', 'Idiosyncratic', 'Political']);
  }

  function vizCapm(root) {
    const f = frame(root, 'Market premium and risk aversion', 'CAPM: market premium = average risk aversion × market variance.');
    const g = slider(f.ctr, { label: 'Average risk aversion γ', min: 0.5, max: 8, step: 0.1, value: 2.5, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Market volatility', min: 0.05, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Beta of the asset', min: -0.5, max: 2.5, step: 0.05, value: 1.3, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const m = g.value * s.value ** 2, e = r.value + b.value * m, x = z => r.value + z * m;
      draw(f.plot, { height: 190, x: { domain: [-0.5, 2.5], label: 'Beta', format: n1 }, y: { domain: [Math.min(0, x(-0.5)) - 0.005, x(2.5) + 0.01], label: 'Expected return', format: p0 }, series: [{ type: 'line', data: [[-0.5, x(-0.5)], [2.5, x(2.5)]], color: C1, width: 3 }, { type: 'points', data: [[1, x(1)]], color: MUTED, r: 6 }, { type: 'points', data: [[b.value, e]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Market premium <b>${p1(m)}</b></span><span>Expected return of the asset <b>${p1(e).replace('-', '−')}</b></span>`;
      explain(f.calc, [['', T`\gamma\sigma_m^2 = ${F(g.value, 1)}\cdot ${F(s.value, 2)}^2 = ${P(m, 2)}`], ['', T`${P(r.value, 1)} + ${FP(b.value, 2)}\cdot ${P(m, 2)} = ${P(e, 2)}`], ['If volatility doubles, the premium quadruples: therefore prices fall today, so that expected return can rise tomorrow. Negative beta: insurance, for which one pays.', null]]);
    }
    upd();
  }

  function vizSdf(root) {
    const f = frame(root, 'Pricing with the discount factor m', 'Two assets with the same expected payment of 1. Three states; m is high in bad times.');
    const q = slider(f.ctr, { label: 'Probability of the crisis', min: 0.02, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'm in the crisis', min: 1, max: 4, step: 0.05, value: 2, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'm in the boom', min: 0.3, max: 1, step: 0.05, value: 0.7, format: n2 }, upd);
    function upd() {
      const p = [q.value, 0.45, 0.55 - q.value], M = [m.value, 0.95, v.value], A = [0.5, 1, 1.5], B = [1.6, 1, 0.7], E = X => p.reduce((a, x, i) => a + x * X[i], 0), n = X => X.map(x => x / E(X)), a1 = n(A), b1 = n(B), P0 = X => p.reduce((s, x, i) => s + x * M[i] * X[i], 0), R = E(M), pa = P0(a1), pb = P0(b1);
      f.plot.innerHTML = table(['State', 'Probability', 'm', 'Share', 'Insurance'], ['Crisis', 'Normal', 'Boom'].map((x, i) => [x, p0(p[i]), n2(M[i]), n2(a1[i]), n2(b1[i])]).concat([['Price today', '', n3(R), `<b>${n3(pa)}</b>`, `<b>${n3(pb)}</b>`], ['Expected return', '', `r = ${p1(1 / R - 1)}`.replace('-', '−'), h1(1 / pa - 1), h1(1 / pb - 1)]]), [3]);
      f.out.innerHTML = `<span>Same expected payment, price difference <b>${n3(pb - pa)}</b></span><span>Premium of the share over the risk-free rate <b>${h1(1 / pa - 1 / R)}</b></span>`;
      explain(f.calc, [['', T`P = E[m\,X] = ${p.map((x, i) => `${F(x, 2)}\\cdot ${F(M[i], 2)}\\cdot ${F(a1[i], 2)}`).join(' + ')} = ${F(pa, 3)}`], ['Set m to equal values in all states: then only the expected value counts, and both prices are the same.', null]]);
    }
    upd();
  }

  function vizDiv(root) {
    const f = frame(root, 'What remains after diversification?', 'N shares with the same volatility of 35% and common factor share.');
    const N = slider(f.ctr, { label: 'Number of shares', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.9, step: 0.05, value: 0.25, format: n2 }, upd);
    function upd() {
      const g = n => 0.35 * Math.sqrt(1 / n + (1 - 1 / n) * c.value), X = linspace(1, 100, 99).map(n => [n, g(n)]), z = 0.35 * Math.sqrt(c.value);
      draw(f.plot, { height: 180, x: { domain: [1, 100], label: 'Number of shares', format: n0 }, y: { domain: [0, 0.37], label: 'Volatility', format: p0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'hline', value: z, color: C2 }, { type: 'points', data: [[N.value, g(N.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Volatility <b>${p1(g(N.value))}</b></span><span>Not diversifiable: ${p1(z)}</span><span>Share of the factor in variance: <b>${p0((z / g(N.value)) ** 2)}</b></span>`;
      explain(f.calc, [['', T`35\%\sqrt{\tfrac{1}{${N.value}} + \left(1-\tfrac{1}{${N.value}}\right)${F(c.value, 2)}} = ${P(g(N.value), 1)}`], ['Only the lower part is paid for: anyone can get rid of the upper one free of charge.', null]]);
    }
    upd();
  }

  function vizEff(root) {
    const f = frame(root, 'Nearly efficient: Grossman and Stiglitz', 'Prices can only be right if somebody earns something from correcting them.');
    const c = slider(f.ctr, { label: 'Cost of information per investor', min: 0.01, max: 0.3, step: 0.01, value: 0.08, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Value of information if nobody else has it', min: 0.1, max: 2, step: 0.05, value: 1, format: n2 }, upd);
    function upd() {
      const g = x => v.value * Math.exp(-6 * x), x = c.value >= v.value ? 0 : Math.min(1, Math.log(v.value / c.value) / 6);
      draw(f.plot, { height: 180, x: { domain: [0, 1], label: 'Share of informed investors', format: p0 }, y: { domain: [0, v.value * 1.05], label: 'Gain from information', format: n1 }, series: [{ type: 'line', data: linspace(0, 1, 60).map(z => [z, g(z)]), color: C1, width: 3 }, { type: 'hline', value: c.value, color: C2 }, { type: 'points', data: [[x, g(x)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Equilibrium: <b>${p0(x)}</b> are informed</span><span>Remaining mispricing <b>${n2(g(x))}</b>${x < 1 ? ' = cost of information' : ''}</span>`;
      explain(f.calc, [['Own simple curve:', T`${F(v.value, 2)}\,e^{-6x} = ${F(c.value, 2)} \Rightarrow x = ${P(x, 0)}`], ['Were prices perfectly right, nobody would research; if nobody researched, they would be wrong. Where information is expensive (small companies, private markets), more remains.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/factortheory', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 1',
    title: 'Factor Theory',
    lead: 'In 2008 an endowment held shares, property, corporate bonds, hedge funds and commodities: beautifully diversified across eleven asset classes. All fell together. The labels on the tins had been different; the contents were the same. Factor theory reads the nutrition information instead of the label.',
    tex: T`E(r_i) - r_f = \htmlClass{c-beta}{\beta_{i}}\,\htmlClass{c-prem}{\lambda}`,
    legend: [['c-beta', 'exposure to the factor'], ['c-prem', 'price of the factor risk']],
    story: [
      ['ft-fac', '<circle cx="30" cy="20" r="10" fill="var(--hero-accent)"/><circle cx="30" cy="46" r="10" fill="currentColor"/><path d="M42 20 H80 M42 46 H80 M42 24 L80 44" stroke="currentColor" stroke-width="4"/><rect x="82" y="10" width="26" height="18" fill="none" stroke="currentColor" stroke-width="5"/><rect x="82" y="36" width="26" height="18" fill="none" stroke="currentColor" stroke-width="5"/>', 'Factors', 'Nutrients, not meals'],
      ['ft-cap', '<path d="M12 54 H108 M14 56 V8" stroke="currentColor" stroke-width="5"/><path d="M14 44 L104 12" stroke="var(--hero-accent)" stroke-width="7"/><circle cx="56" cy="29" r="6" fill="currentColor"/>', 'CAPM lessons', 'Six of them, still valid'],
      ['ft-ker', '<path d="M12 12 C40 14 60 40 108 52" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 56 H108" stroke="currentColor" stroke-width="5"/>', 'Pricing kernel', 'An index of bad times'],
      ['ft-eff', '<path d="M12 32 L28 24 L44 38 L60 28 L76 36 L92 26 L108 34" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="28" r="7" fill="var(--hero-accent)"/>', 'Efficiency', 'Nearly efficient'],
    ],
    secs: [
      ['ft-theory', '0. Theory', 'Three ideas', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Factor</b><p>Common driver of returns of many assets.</p></div>
<div><b>Factor exposure</b><p>Strength of the reaction to it (beta).</p></div>
<div><b>Factor risk premium</b><p>Average reward for bearing it.</p></div>
<div><b>Bad times</b><p>Periods in which an extra euro is particularly valuable.</p></div>
<div><b>Mean-variance efficient (MVE)</b><p>Portfolio with the highest Sharpe ratio.</p></div>
<div><b>Stochastic discount factor m</b><p>Random factor that prices all payments.</p></div>
<div><b>Idiosyncratic risk</b><p>Concerns one asset only.</p></div>
<div><b>Efficient market</b><p>Prices reflect available information.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Andrew Ang and two co-authors examined the Norwegian sovereign wealth fund in 2009. Result: 70% of all active returns, and almost all of the losses in 2008, were explained by a handful of well-known factors. The parliament had wanted to know who was to blame. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: one is paid for losses in bad times</h3>
<p>A risk brings a premium not because it is large but because it hurts at the wrong moment. Whoever holds assets that fall when jobs are lost is paid; whoever holds insurance pays.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Investors dislike bad times.</b> But bad times are not the same for everyone: for a pension fund, falling interest rates; for a commodity exporter, falling prices.</p>
<p><b>2. Diversification is possible free of charge.</b> Otherwise individual risks would be rewarded too.</p>
<p><b>3. No arbitrage.</b> Then an m exists; and that is all needed for the general theory.</p>
</div>`],
      ['ft-fac', '1. Factors', 'Nutrients, not meals', T`
<viz vizFood>
<table class="t"><thead><tr><th>Idea</th><th>Food</th><th>Investment</th></tr></thead><tbody>
<tr><td>Factors matter, not assets</td><td>we need protein, not steak</td><td>growth, inflation, volatility behind the asset classes</td></tr>
<tr><td>Assets are bundles of factors</td><td>rice contains carbohydrates, some protein</td><td>corporate bond = interest + credit + volatility + liquidity</td></tr>
<tr><td>Everyone needs a different mix</td><td>athlete, child</td><td>an investor with a safe job can bear more growth risk</td></tr>
</tbody></table>
<p>Some assets are factors themselves (shares, government bonds), others only contain them (hedge funds, private equity).</p>`],
      ['ft-cap', '2. CAPM lessons', 'Six of them, still valid', T`
<viz vizCapm>
<div class="fgrid">
<div class="fcard"><span class="flabel">Market premium</span>$$E(r_m)-r_f = \bar\gamma\,\sigma_m^2$$</div>
<div class="fcard"><span class="flabel">Asset</span>$$E(r_i)-r_f = \beta_i\,(E(r_m)-r_f)$$</div>
</div>
<ol><li><b>Hold the factor, not the single asset</b>: diversification removes individual risk.</li><li><b>Everybody has a personal optimal quantity</b> of factor risk.</li><li><b>The average investor holds the market</b>: whoever deviates needs a counterpart.</li><li><b>The factor premium has an economic reason</b>: risk aversion and variance.</li><li><b>Risk is factor exposure</b>: beta, not own volatility.</li><li><b>Assets paying in bad times have low premiums</b>: they are attractive.</li></ol>
<viz vizDiv>
<h3>Where the CAPM fails</h3>
<table class="t"><thead><tr><th>Assumption</th><th>Reality</th></tr></thead><tbody>
<tr><td>only financial wealth</td><td>wages, houses, companies</td></tr>
<tr><td>mean-variance preferences</td><td>losses hurt more than gains please; skewness counts</td></tr>
<tr><td>one period</td><td>long horizons, rebalancing</td></tr>
<tr><td>equal expectations</td><td>disagreement, especially with short-selling limits: overpricing</td></tr>
<tr><td>no taxes or costs</td><td>both matter, above all in illiquid markets</td></tr>
<tr><td>price takers</td><td>large investors move prices</td></tr>
<tr><td>free information</td><td>costly and unequal</td></tr>
</tbody></table>
<p>Basics: <a href="#/frm1fd/mpt">Portfolio theory and CAPM</a>, <a href="#/frm1fd/apt">APT</a>.</p>`],
      ['ft-ker', '3. Pricing kernel', 'An index of bad times', T`
<viz vizSdf>
<div class="fgrid">
<div class="fcard"><span class="flabel">Price</span>$$P_i = E[m\,X_i]$$</div>
<div class="fcard"><span class="flabel">Return</span>$$1 = E[m(1+r_i)]$$</div>
<div class="fcard" style="grid-column:1/-1"><span class="flabel">Premium</span>$$E(r_i)-r_f = \frac{\operatorname{cov}(r_i,m)}{\operatorname{var}(m)}\left(-\frac{\operatorname{var}(m)}{E(m)}\right) = \beta_{i,m}\,\lambda_m$$</div>
</div>
<p>m is high in bad times. An asset paying then has a high covariance with m, a high price and a low expected return. The CAPM is the special case $m = a + b\,r_m$ with b &lt; 0; multifactor models take several factors: $m = a + b_1f_1 + \dots + b_Kf_K$.</p>
<table class="t"><thead><tr><th></th><th>CAPM</th><th>Multifactor models</th></tr></thead><tbody>
<tr><td>Bad times</td><td>low market return</td><td>several kinds: recession, inflation, illiquidity</td></tr>
<tr><td>Diversification</td><td>removes individual risk</td><td>the same, over several factors</td></tr>
<tr><td>Average investor</td><td>holds the market</td><td>holds the market too; factor investors deviate</td></tr>
<tr><td>Exposure</td><td>one beta</td><td>one beta per factor</td></tr>
<tr><td>Low premium</td><td>assets paying when the market falls</td><td>assets paying in any kind of bad times</td></tr>
</tbody></table>
<deal dealFac>`],
      ['ft-eff', '4. Efficiency', 'Nearly efficient', T`
<viz vizEff>
<p>The efficient market hypothesis has been replaced by “nearly efficient”: inefficiencies are where information is costly, trading difficult or investors make systematic errors.</p>
<table class="t"><thead><tr><th>Reason for deviations</th><th>Explanation</th><th>Consequence</th></tr></thead><tbody>
<tr><td>Rational</td><td>loss in bad times: a premium for risk</td><td>lasts, but must be endured</td></tr>
<tr><td>Behavioural</td><td>over- and underreaction, with limits to arbitrage</td><td>lasts as long as the barriers do</td></tr>
</tbody></table>
<p>Question for every investor: am I average? Do I bear this risk better than others? If not, someone else is the better holder.</p>
<p>Next: <a href="#/frm2im/factors">Factors</a>, <a href="#/frm2im/alpha">Alpha</a>. See also <a href="#/cfa2pm/factors">CFA: multifactor models</a>.</p>`],
      ['ft-prac', 'In practice', 'A fund reads the nutrition label', T`
<ol class="steps">
<li><b>List</b><span class="who">risk</span><p>Eleven asset classes, monthly returns of 15 years.</p></li>
<li><b>Factors</b><span class="who">risk</span><p>Growth (shares), real interest rates, inflation, credit, volatility, liquidity.</p></li>
<li><b>Regression</b><span class="who">quant</span><p>Exposures for each class; illiquid ones unsmoothed.</p></li>
<li><b>Sum up</b><span class="who">risk</span><p>84% of variance is growth, although shares are only 45%.</p></li>
<li><b>Own bad times</b><span class="who">board</span><p>Contributions fall in recessions: growth risk hurts twice.</p></li>
<li><b>Target</b><span class="who">board</span><p>Growth share at most 70%.</p></li>
<li><b>Convert</b><span class="who">CIO</span><p>Fewer high-yield bonds, more inflation-linked ones.</p></li>
<li><b>Agree</b><span class="who">board</span><p>In writing: what loss in 2008 would be borne?</p></li>
</ol>`],
    ],
    deals: { dealFac: { w: 740, h: 270, aria: 'Assets as bundles of factors', nodes: { G: { x: 100, y: 45, label: 'Growth', kind: 'mkt', w: 130 }, I: { x: 100, y: 135, label: 'Inflation, rates', kind: 'mkt', w: 150 }, V: { x: 100, y: 225, label: 'Volatility', kind: 'mkt', w: 130 }, S: { x: 390, y: 45, label: 'Shares', kind: 'me', w: 150 }, B: { x: 390, y: 135, label: 'Corporate bonds', kind: 'me', w: 160 }, H: { x: 390, y: 225, label: 'Hedge funds', kind: 'me', w: 150 }, P: { x: 645, y: 135, label: 'Portfolio', sub: 'three factors', kind: 'bank', w: 140 } }, edges: [{ from: 'G', to: 'S', label: '', color: 'c1' }, { from: 'G', to: 'B', label: '', color: 'c1' }, { from: 'I', to: 'B', label: '', color: 'c3' }, { from: 'V', to: 'H', label: '', color: 'c2' }, { from: 'V', to: 'S', label: '', color: 'c2' }, { from: 'S', to: 'P', label: '', color: 'muted' }, { from: 'B', to: 'P', label: '', color: 'muted' }, { from: 'H', to: 'P', label: '', color: 'muted' }], caption: 'Three names in the middle, the same causes on the left.' } },
    viz: { vizFood, vizCapm, vizDiv, vizSdf, vizEff },
    qa: [
      ['Explain the theory of factor risk premiums.', 'Assets are bundles of factors. Factor risks define different kinds of bad times, in which investors value extra wealth highly. Assets exposed to losses in such times must offer higher expected returns; those paying off in bad times have low or negative premiums. Different investors need different exposures according to their own bad times.', ['factors, not assets', 'bad times', 'different investors']],
      ['Which lessons does the CAPM teach?', 'Hold the factor rather than single assets; each investor has an optimal exposure to factor risk; the average investor holds the market; the factor premium reflects risk aversion and variance; an asset’s risk is measured by its factor exposure; assets paying off in bad times have low premiums.', ['at least five', 'examples']],
      ['Why does the CAPM fail empirically?', 'Its assumptions are unrealistic: investors have nonfinancial wealth, are not mean-variance optimisers, have long horizons and different beliefs, face taxes and costs, influence prices and do not have free information. So market beta alone does not explain expected returns; more factors are necessary.', ['assumptions', 'consequence']],
      ['What is a stochastic discount factor, and how does it relate to the CAPM?', 'It is a random variable m with price P = E[mX], high in bad and low in good times. Assets with high covariance with m have low expected returns. In the CAPM m is linear in the market return; multifactor models include several factors. The approach only needs absence of arbitrage.', ['P = E[mX]', 'covariance', 'special case']],
      ['Are markets efficient?', 'Prices cannot be perfectly efficient, since nobody would then pay for information (Grossman and Stiglitz). They are nearly efficient: rewards go to those who gather information or bear risks. Deviations can be due to rational risk premiums or to behavioural errors combined with limits to arbitrage, more in illiquid and costly markets.', ['paradox', 'rational vs behavioural', 'where']],
    ],
    probs: [
      ['Market premium (3 points)', 'Risk aversion 2.5, volatility 15%. Premium? With volatility of 30%? Expected return for beta 1.3, risk-free 3% (first case)?', [
        ['First', T`$$2.5\cdot 0.0225 = 5.6\%$$`],
        ['Second', T`$$22.5\%$$`],
        ['Asset', T`$$3 + 1.3\cdot 5.625 = 10.3\%$$`]]],
      ['Pricing with m (4 points)', 'Two states of equal probability: m = 1.3 and 0.6. Share pays 0.8 / 1.4, insurance 1.4 / 0.8. Prices, risk-free rate, expected returns?', [
        ['Share', T`$$0.5\,(1.04 + 0.84) = 0.94$$`],
        ['Insurance', T`$$0.5\,(1.82 + 0.48) = 1.15$$`],
        ['Risk-free', T`$$1/0.95 - 1 = 5.3\%$$`],
        ['Returns', T`$$1.1/0.94 - 1 = 17.0\%;\quad 1.1/1.15 - 1 = -4.3\%$$`]]],
      ['Diversification (2 points)', '20 shares, volatility 35%, correlation 0.25. Volatility? Limit with many shares?', [
        ['20', T`$$35\%\sqrt{0.05 + 0.95\cdot 0.25} = 18.8\%$$`],
        ['Limit', T`$$17.5\%$$`]]],
      ['Two factors (3 points)', 'Premiums: growth 4%, inflation −1%. Bond: 0.3 and −1.2 exposures. Risk-free 2%. Expected return?', [
        ['Result', T`$$2 + 1.2 + 1.2 = 4.4\%$$`]]],
      ['Personal allocation (3 points)', 'Investor with risk aversion 5, market premium 5.6%, volatility 15%. Optimal market share? With average aversion 2.5?', [
        ['Formula', T`$$w = \frac{E(r_m)-r_f}{\gamma\sigma^2}$$`],
        ['γ = 5', T`$$50\%$$`],
        ['γ = 2.5', T`$$100\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> The pension fund of a car manufacturer holds 30% shares, 15% high-yield bonds, 15% private equity, 10% hedge funds selling volatility and 30% government bonds. The consultant praises “diversification across five classes”. The company’s contributions fall in recessions. Expected market premium 5%, volatility 16%, risk-free 3%.</p>',
    mcq: [
      ['Case: from the factor point of view the fund has:', ['70% in assets that suffer from weak growth', 'five independent risks', 'only inflation risk', 'no idiosyncratic risk at all'], 0, 'Shares, high yield, private equity and short volatility fall together in recessions.'],
      ['Case: compared with the average investor the fund should hold:', ['less growth risk, since its own bad times coincide', 'more, because it lives for ever', 'the same', 'only car shares'], 0, 'Contributions fall precisely when shares fall.'],
      ['Case: implied risk aversion of the average investor:', ['about 2.0', '0.31', '5.0', '12.8'], 0, '0.05 / 0.0256 = 1.95.'],
      ['Case: private equity with beta 1.6 has an expected return according to the CAPM of:', ['11%', '8%', '5%', '16%'], 0, '3 + 1.6 × 5.'],
      ['An asset that pays off in bad times has, according to factor theory:', ['a low risk premium', 'a high risk premium', 'the same premium as the market', 'no price'], 0, 'It is attractive and hence expensive.'],
      ['Which risk is not rewarded according to the CAPM?', ['Idiosyncratic risk', 'Market risk', 'High beta', 'Covariance with the market'], 0, 'It can be diversified away.'],
      ['The stochastic discount factor is highest:', ['in bad times', 'in booms', 'at the average', 'when volatility is zero'], 0, 'An additional euro is then most valuable.'],
      ['In the CAPM m is:', ['a linear function of the market return', 'constant', 'equal to beta', 'independent of the market'], 0, 'With negative slope.'],
      ['If expected market volatility rises, then in CAPM logic:', ['prices fall now and expected returns rise', 'expected returns fall', 'nothing happens', 'beta becomes zero'], 0, 'The premium must rise with variance.'],
      ['The Grossman–Stiglitz paradox says:', ['perfectly efficient prices cannot exist if information is costly', 'markets are always efficient', 'information is free', 'arbitrage is prohibited'], 0, 'Nobody would search for information any more.'],
      ['Multifactor models differ from the CAPM in that:', ['bad times are defined by several factors', 'diversification is useless', 'exposures do not matter', 'idiosyncratic risk is rewarded'], 0, 'The basic logic otherwise remains the same.'],
      ['A behavioural explanation for a premium requires in addition:', ['limits to arbitrage that keep others from eliminating it', 'high interest rates', 'a normal distribution', 'state regulation'], 0, 'Otherwise rational investors would trade it away.'],
    ],
    sum: {
      formulas: [['market premium', T`$\bar\gamma\sigma_m^2$`, ''], ['price', T`$P=E[mX]$`, 'm high in bad times'], ['beta pricing', T`$E(r_i)-r_f=\sum_k\beta_{ik}E(f_k)$`, ''], ['personal share', T`$\frac{E(r_m)-r_f}{\gamma\sigma_m^2}$`, '']],
      mistakes: [['Many classes = diversified.', 'Factors.'], ['Risk = volatility.', 'Exposure in bad times.'], ['Insurance should earn money.', 'It costs.'], ['Premium for everyone.', 'The average holds the market.']],
      terms: [['CML', 'capital market line'], ['MVE portfolio', 'highest Sharpe ratio'], ['pricing kernel', 'another name for m'], ['EMH', 'efficient market hypothesis'], ['no-arbitrage', 'no profit without risk or money']],
      goals: [['Factors, premiums', '<a href="#ft-fac">Part 1</a>, T1, P4'], ['CAPM and failures', '<a href="#ft-cap">Part 2</a>, T2, T3, P1, P3, P5'], ['Stochastic discount factor', '<a href="#ft-ker">Part 3</a>, T4, P2'], ['Efficiency', '<a href="#ft-eff">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/illiquid">Illiquid Assets</a>. Next: <a href="#/frm2im/factors">Factors</a>.',
    },
    defs: { r: ['Return of asset i', ''], m: ['Return of the market', ''], f: ['Risk-free rate', ''], b: ['Beta: exposure', ''], l: ['Premium per unit of exposure', ''], g: ['Risk aversion', ''], s: ['Volatility of the market', ''], M: ['Stochastic discount factor', ''], X: ['Payment', ''], P: ['Price', ''], F: ['Factor k', ''] },
    symbols: [['r_m', 'm'], ['r_f', 'f'], ['r_i', 'r'], ['\\beta_{i,m}', 'b'], ['\\beta_{i}', 'b'], ['\\beta_i', 'b'], ['\\beta_{ik}', 'b'], ['\\lambda_m', 'l'], ['\\lambda', 'l'], ['\\bar\\gamma', 'g'], ['\\gamma', 'g'], ['\\sigma_m', 's'], ['P_i', 'P'], ['X_i', 'X'], ['f_k', 'F'], ['X', 'X'], ['P', 'P'], ['m', 'M']],
    terms: [['high-yield bonds', 'Bonds of issuers with low ratings.'], ['Sharpe ratio', 'Excess return divided by volatility.'], ['endowment', 'Assets of a foundation or university.']],
  });
})();
