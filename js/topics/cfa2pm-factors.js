/* CFA Level II · Portfolio Management · Using Multifactor Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const zb = (X, M) => bars(X.map(([l, x, c]) => ({ label: l, off: x < 0 ? 50 - Math.abs(x) / M * 50 : 50, w: Math.abs(x) / M * 50, color: c || (x < 0 ? C2 : C3), text: p2(x) })));

  function vizArb(root) {
    const f = frame(root, 'Arbitrage among three portfolios', 'One factor. Portfolio A: beta 0.8, expected return 7.2%. Portfolio B: beta 1.4, 9.6%. What about C?');
    const b = slider(f.ctr, { label: 'Beta of C', min: 0.5, max: 1.8, step: 0.05, value: 1.1, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Expected return of C', min: 0.05, max: 0.13, step: 0.001, value: 0.092, format: p1 }, upd);
    function upd() {
      const w = (1.4 - b.value) / 0.6, fair = 0.04 + 0.04 * b.value, g = r.value - fair;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 2], label: 'Beta', format: n1 }, y: { domain: [0.03, 0.14], label: 'Expected return', format: p0 }, series: [{ type: 'line', data: [[0, 0.04], [2, 0.12]], color: MUTED, width: 2 }, { type: 'points', data: [[0.8, 0.072], [1.4, 0.096]], color: C1, r: 7 }, { type: 'segment', from: [b.value, fair], to: [b.value, r.value], color: C2, width: 3 }, { type: 'points', data: [[b.value, r.value]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Equilibrium return at this beta: <b>${p2(fair)}</b></span><span>${Math.abs(g) < 0.0005 ? 'No arbitrage' : g > 0 ? `C is cheap: long C, short the mixture, riskless gain <b>${p2(g)}</b>` : `C is dear: short C, long the mixture, riskless gain <b>${p2(-g)}</b>`}</span>`;
      explain(f.calc, [
        ['From A and B the factor premium and the riskless rate follow:', T`\lambda = \frac{9.6\% - 7.2\%}{1.4 - 0.8} = 4\%,\qquad R_F = 7.2\% - 0.8\cdot 4\% = 4\%`],
        ['Mixture of A and B with the same beta as C:', T`w_A = \frac{1.4 - ${F(b.value, 2)}}{0.6} = ${F(w, 3)},\quad w_B = ${F(1 - w, 3)}`],
        ['Return of the mixture:', T`4\% + ${F(b.value, 2)}\cdot 4\% = ${P(fair, 2)}`],
        ['No money of our own, no factor risk, and yet a gain:', T`${P(r.value, 2)} - ${P(fair, 2)} = ${P(g, 2)}`],
      ]);
    }
    upd();
  }

  function vizCar(root) {
    const f = frame(root, 'Carhart model: what return do we expect?', 'Riskless rate 3%. Premiums: market 5%, size 2%, value 3%, momentum 4%.');
    const a = slider(f.ctr, { label: 'Market beta', min: 0, max: 2, step: 0.05, value: 1.05, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'SMB (small company)', min: -1, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'HML (value)', min: -1, max: 1, step: 0.05, value: -0.3, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'WML (momentum)', min: -1, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const X = [['Riskless rate', 0.03, MUTED], ['Market', a.value * 0.05], ['Size', b.value * 0.02], ['Value', c.value * 0.03], ['Momentum', d.value * 0.04]], t = X.reduce((s, x) => s + x[1], 0);
      f.plot.innerHTML = zb([...X, ['Expected return', t, C1]], Math.max(...X.map(x => Math.abs(x[1])), Math.abs(t)));
      f.out.innerHTML = `<span>Expected return: <b>${p2(t)}</b></span><span>CAPM alone would say: <b>${p2(0.03 + 0.05 * a.value)}</b></span><span>Style: <b>${b.value > 0.1 ? 'small' : b.value < -0.1 ? 'large' : 'mixed size'}, ${c.value > 0.1 ? 'value' : c.value < -0.1 ? 'growth' : 'neutral'}</b></span>`;
      explain(f.calc, [
        ['Sum of exposure × premium:', T`3\% + ${F(a.value, 2)}\cdot 5\% ${b.value < 0 ? '-' : '+'} ${F(Math.abs(b.value), 2)}\cdot 2\% ${c.value < 0 ? '-' : '+'} ${F(Math.abs(c.value), 2)}\cdot 3\% ${d.value < 0 ? '-' : '+'} ${F(Math.abs(d.value), 2)}\cdot 4\% = ${P(t, 2)}`],
        ['SMB = small minus big, HML = high minus low book-to-market, WML = winners minus losers.', null],
      ]);
    }
    upd();
  }

  function vizMacro(root) {
    const f = frame(root, 'Macroeconomic model: only surprises count', 'Expected return of the share 8%. Sensitivities: GDP 1.8, inflation −1.1.');
    const a = slider(f.ctr, { label: 'GDP growth expected', min: -0.02, max: 0.05, step: 0.005, value: 0.02, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'GDP growth, actual', min: -0.04, max: 0.07, step: 0.005, value: 0.035, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Inflation expected', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Inflation, actual', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'News of the company', min: -0.1, max: 0.1, step: 0.005, value: -0.01, format: p1 }, upd);
    function upd() {
      const s = b.value - a.value, i = d.value - c.value, X = [['Expected', 0.08, MUTED], ['GDP surprise', 1.8 * s], ['Inflation surprise', -1.1 * i], ['Company', e.value]], r = X.reduce((q, x) => q + x[1], 0);
      f.plot.innerHTML = zb([...X, ['Return', r, C1]], Math.max(...X.map(x => Math.abs(x[1])), Math.abs(r)));
      f.out.innerHTML = `<span>Return: <b>${p2(r)}</b></span>`;
      explain(f.calc, [
        ['Surprise = actual − expected:', T`F_{GDP} = ${P(s, 1)},\qquad F_{INF} = ${P(i, 1)}`],
        ['Return:', T`8\% + 1.8\cdot(${P(s, 1)}) - 1.1\cdot(${P(i, 1)}) ${e.value < 0 ? '-' : '+'} ${P(Math.abs(e.value), 1)} = ${P(r, 2)}`],
        ['3.5% growth is not good news if everybody expected 4%. What is expected is already in the price.', null],
      ]);
    }
    upd();
  }

  function vizAttr(root) {
    const f = frame(root, 'Return attribution: factor bets or selection?', 'Active return of the year; the portfolio’s exposures compared with the benchmark. Factor returns: market 6%, size −2%, value 4%.');
    const r = slider(f.ctr, { label: 'Active return', min: -0.05, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Active exposure, market', min: -0.5, max: 0.5, step: 0.05, value: 0.1, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Active exposure, size', min: -0.5, max: 0.5, step: 0.05, value: 0.25, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Active exposure, value', min: -0.5, max: 0.5, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const X = [['Market', a.value * 0.06], ['Size', b.value * -0.02], ['Value', c.value * 0.04]], t = X.reduce((s, x) => s + x[1], 0), s = r.value - t;
      f.plot.innerHTML = zb([...X, ['Factor return together', t, C4], ['Security selection', s, C1], ['Active return', r.value, MUTED]], Math.max(...X.map(x => Math.abs(x[1])), Math.abs(t), Math.abs(s), Math.abs(r.value), 0.001));
      f.out.innerHTML = `<span>Factors: <b>${p2(t)}</b></span><span>Selection: <b>${p2(s)}</b></span>`;
      explain(f.calc, [
        ['Factor return = Σ (portfolio exposure − benchmark exposure) × return of the factor:', T`${F(a.value, 2)}\cdot 6\% + ${F(b.value, 2)}\cdot(-2\%) + ${F(c.value, 2)}\cdot 4\% = ${P(t, 2)}`],
        ['What is left is security selection:', T`${P(r.value, 2)} - (${P(t, 2)}) = ${P(s, 2)}`],
        [s > 0.002 ? 'The manager picked shares well.' : s < -0.002 ? 'Selection caused a loss, factor bets hid it.' : 'Everything came from factor bets: a cheap factor fund could do the same.', null],
      ]);
    }
    upd();
  }

  function vizRisk(root) {
    const f = frame(root, 'Active risk: from factors or from single securities?', 'Active risk squared = active factor risk + active specific risk.');
    const a = slider(f.ctr, { label: 'Active risk (tracking error)', min: 0.01, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Share of factor risk', min: 0, max: 1, step: 0.05, value: 0.65, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Active return', min: -0.03, max: 0.06, step: 0.0025, value: 0.0175, format: p2 }, upd);
    function upd() {
      const v = (a.value * 100) ** 2, x = v * s.value, y = v - x;
      f.plot.innerHTML = bars([{ label: 'Active factor risk', w: s.value * 100, color: C4, text: n2(x) }, { label: 'Active specific risk', w: (1 - s.value) * 100, color: C1, text: n2(y) }]);
      f.out.innerHTML = `<span>Active risk squared: <b>${n2(v)}</b></span><span>Information ratio: <b>${n2(r.value / a.value)}</b></span><span>${s.value > 0.6 ? 'Style bets dominate' : s.value < 0.4 ? 'Stock picker' : 'Mixed'}</span>`;
      explain(f.calc, [
        ['Always with squares, in percent squared:', T`${F(a.value * 100, 1)}^2 = ${F(v, 2)} = ${F(x, 2)} + ${F(y, 2)}`],
        ['Specific risk as a standard deviation:', T`\sqrt{${F(y, 2)}} = ${F(Math.sqrt(y), 2)}\%`],
        ['Information ratio:', T`IR = \frac{${P(r.value, 2)}}{${P(a.value, 1)}} = ${F(r.value / a.value, 2)}`],
      ]);
    }
    upd();
  }

  function vizTrack(root) {
    const f = frame(root, 'A tracking portfolio from three portfolios', 'A: betas (1.0; 0.0). B: (0.6; 0.8). C: (1.4; −0.4). First factor market, second value. What weights produce the wanted exposures?');
    const x = slider(f.ctr, { label: 'Wanted market exposure', min: 0.6, max: 1.4, step: 0.05, value: 1, format: n2 }, upd);
    const y = slider(f.ctr, { label: 'Wanted value exposure', min: -0.6, max: 0.8, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      // a+b+c=1; a+.6b+1.4c=x; .8b-.4c=y  ->  -.4b+.4c = x-1
      const q = (x.value - 1) / 0.4, b = (y.value + 0.4 * q) / 0.4, c = b + q, a = 1 - b - c, M = Math.max(Math.abs(a), Math.abs(b), Math.abs(c), 0.01);
      f.plot.innerHTML = bars([['A', a], ['B', b], ['C', c]].map(([l, w]) => ({ label: 'Weight of ' + l, off: w < 0 ? 50 - Math.abs(w) / M * 50 : 50, w: Math.abs(w) / M * 50, color: w < 0 ? C2 : C1, text: p0(w) })));
      f.out.innerHTML = `<span>Weights: <b>${p0(a)}, ${p0(b)}, ${p0(c)}</b></span><span>${Math.min(a, b, c) < 0 ? 'Short selling is needed' : 'Without short selling'}</span>`;
      explain(f.calc, [
        ['Three equations, three unknowns:', T`\begin{aligned} w_A + w_B + w_C &= 1\\ w_A + 0.6w_B + 1.4w_C &= ${F(x.value, 2)}\\ 0.8w_B - 0.4w_C &= ${F(y.value, 2)}\end{aligned}`],
        ['Check of the market exposure:', T`${F(a, 3)} + 0.6\cdot(${F(b, 3)}) + 1.4\cdot(${F(c, 3)}) = ${F(a + 0.6 * b + 1.4 * c, 2)}`],
        ['Check of the value exposure:', T`0.8\cdot(${F(b, 3)}) - 0.4\cdot(${F(c, 3)}) = ${F(0.8 * b - 0.4 * c, 2)}`],
        ['If the target is (1; 0) or (0; 1), we speak of a factor portfolio: a pure bet on one factor.', null],
      ]);
    }
    upd();
  }

  const vizKind = root => caseLab(root, 'Which kind of factor model?', 'Macroeconomic, fundamental or statistical?', [
    ['Factors: unexpected change in industrial production and credit spreads.', 0, '', 'Macroeconomic: surprises of the economy.'],
    ['Exposures are standardised: how many standard deviations the P/E of the company is above the average.', 1, '', 'Fundamental: exposures from company data, factor returns from cross-sectional regression.'],
    ['The computer extracted five components from the covariance matrix; nobody knows what the third means.', 2, '', 'Statistical: principal components or factor analysis.'],
    ['Sensitivities are estimated from time series, separately for each share.', 0, '', 'Macroeconomic models are estimated so: the factor surprises are known, the betas are slopes.'],
    ['In this model the intercept is not the expected return but merely a regression constant.', 1, '', 'Fundamental: factor returns are not surprises, so their expected value is not zero.'],
  ], ['Macroeconomic', 'Fundamental', 'Statistical']);

  KT.chapter({
    id: 'cfa2pm/factors', level: 'II',
    kicker: 'CFA Level II · Portfolio Management',
    title: 'Using Multifactor Models',
    lead: 'The fund beat its benchmark by two percent. Is its manager talented, or did they simply hold cheap, small companies in a year when these did well? With a single beta we cannot tell. With several factors we can take apart both return and risk, and see what we pay for.',
    tex: T`E(R_p) = R_F + \htmlClass{c-beta}{\beta_{p,1}}\htmlClass{c-prem}{\lambda_1} + \dots + \htmlClass{c-beta}{\beta_{p,K}}\htmlClass{c-prem}{\lambda_K}`,
    legend: [['c-beta', 'sensitivities to the factors'], ['c-prem', 'premiums of the factors']],
    story: [
      ['mf-apt', '<path d="M14 54 V10 M14 54 H108" stroke="currentColor" stroke-width="3"/><path d="M18 48 L104 14" stroke="currentColor" stroke-width="3" opacity=".6"/><circle cx="60" cy="16" r="6" fill="var(--hero-accent)"/><path d="M60 22 V31" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="3 3"/>', 'APT and arbitrage', 'Return from sensitivities'],
      ['mf-type', '<circle cx="28" cy="20" r="10" fill="currentColor" opacity=".6"/><circle cx="60" cy="20" r="10" fill="var(--hero-accent)"/><circle cx="92" cy="20" r="10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M28 30 L60 52 M60 30 V52 M92 30 L60 52" stroke="currentColor" stroke-width="3"/>', 'Three kinds of models', 'Surprise, company data, statistics'],
      ['mf-attr', '<rect x="18" y="14" width="18" height="40" fill="currentColor" opacity=".5"/><rect x="50" y="14" width="18" height="24" fill="var(--hero-accent)"/><rect x="82" y="38" width="18" height="16" fill="currentColor"/>', 'Attribution', 'Return and risk'],
      ['mf-port', '<path d="M60 8 V56 M12 32 H108" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M60 32 L92 14" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="92" cy="14" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="32" r="5" fill="currentColor"/>', 'Portfolio construction', 'Tracking, factor portfolios'],
    ],
    secs: [
      ['mf-theory', 'Theory', 'Theory: many sources of risk', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Factor</b><p>Common source of return for many securities.</p></div>
<div><b>Sensitivity, beta</b><p>How strongly a portfolio reacts to a factor.</p></div>
<div><b>Factor premium</b><p>Expected reward per unit of sensitivity.</p></div>
<div><b>Specific risk</b><p>Risk of the single company; diversification removes it.</p></div>
<div><b>Active return</b><p>Portfolio return − benchmark return.</p></div>
<div><b>Active risk</b><p>Standard deviation of this; also tracking error.</p></div>
<div><b>Information ratio</b><p>Active return per active risk.</p></div>
<div><b>Factor portfolio</b><p>Sensitivity of 1 to one factor, 0 to the others.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1976 <b>Stephen Ross</b> asked: what follows if we assume only that there is no free lunch? Neither a market portfolio nor identical expectations are needed, only factors and arbitrage. He did not say what the factors are. In 1993 <b>Fama and French</b> gave two (size and value), in 1997 <b>Mark Carhart</b> a third (momentum), when he examined whether fund managers can really repeat their success. Mostly they cannot: what seemed skill was momentum. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Two well-diversified portfolios with the same sensitivities carry the same risk, so they must earn the same expected return. If not, we buy one and sell the other. This makes expected return a linear function of sensitivities.</p>
<deal arb>
<h3>Assumptions of APT, and why they matter</h3>
<div class="assume">
<p><b>1. Returns are described by a factor model.</b> If we leave out a factor, its effect appears as false alpha.</p>
<p><b>2. Enough assets, so specific risk can be diversified away.</b> For a single share the APT holds only approximately.</p>
<p><b>3. There is no arbitrage among well-diversified portfolios.</b> With costs and short-selling restrictions this is true only within a band.</p>
<p><b>4. What APT does not say:</b> how many and which factors there are. CAPM is a special case with one factor, the market.</p>
</div>`],
      ['mf-apt', 'APT and arbitrage', 'Arbitrage pricing theory', T`
<viz arb>
<div class="fcard"><span class="flabel">Carhart model</span>$$\footnotesize E(R) = R_F + \beta_1 RMRF + \beta_2 SMB + \beta_3 HML + \beta_4 WML$$</div>
<viz car>
<p>Without the last factor it is the Fama–French three-factor model. The CAPM is the case when only the first is left.</p>`],
      ['mf-type', 'Three kinds of models', 'Macroeconomic, fundamental, statistical', T`
<viz macro>
<viz kind>
<table class="t"><tr><th></th><th>Macroeconomic</th><th>Fundamental</th><th>Statistical</th></tr>
<tr><td>Factor</td><td>surprise in GDP, inflation, interest rate</td><td>return linked with P/E, size, growth</td><td>component calculated from returns</td></tr>
<tr><td>Sensitivity</td><td>slope of a time-series regression</td><td>standardised characteristic (number of standard deviations from the mean)</td><td>calculated</td></tr>
<tr><td>Intercept</td><td>expected return</td><td>regression constant</td><td>average return</td></tr>
<tr><td>Weakness</td><td>few data, late publication</td><td>many correlated features</td><td>difficult to interpret</td></tr></table>
<div class="fcard"><span class="flabel">Standardised sensitivity (fundamental model)</span>$$b_{i} = \frac{(P/E)_i - \overline{P/E}}{\sigma_{P/E}}$$</div>`],
      ['mf-attr', 'Attribution', 'Attribution of active return and active risk', T`
<viz attr>
<div class="fgrid">
<div class="fcard"><span class="flabel">Active return</span>$$\footnotesize \sum(\beta_{pk} - \beta_{bk})F_k + \text{selection}$$</div>
<div class="fcard"><span class="flabel">Active risk squared</span>$$\footnotesize \text{factor risk} + \sum w_i^{a\,2}\sigma^2_{\varepsilon i}$$</div>
<div class="fcard"><span class="flabel">Information ratio</span>$$IR = \frac{\bar R_p - \bar R_b}{s_{(R_p - R_b)}}$$</div>
</div>
<viz risk>
<table class="t"><tr><th>Manager</th><th>Factor risk</th><th>Specific risk</th><th>Reading</th></tr>
<tr><td>1</td><td>large</td><td>small</td><td>style or sector bets</td></tr>
<tr><td>2</td><td>small</td><td>large</td><td>stock picker</td></tr>
<tr><td>3</td><td>small</td><td>small</td><td>almost an index fund, possibly at an active price</td></tr></table>`],
      ['mf-port', 'Portfolio construction', 'Portfolio construction and strategic decisions', T`
<viz track>
<div class="compare"><div><h4>Passive</h4><p>Tracking portfolio: the same sensitivities as the index, with fewer securities.</p></div><div><h4>Active</h4><p>Factor portfolios long or short: a deliberate bet, everything else neutral. Rules-based (smart beta) strategies as well.</p></div></div>
<h3>Strategic use</h3>
<p>Who should bear which risk? Whoever has a comparative advantage in it. A university endowment has no short-term payments: it can bear illiquidity and business-cycle risk for a premium. A person whose salary depends on the same economy should hold fewer cyclical shares, even if the market premium is attractive. With only one beta these cannot be told apart.</p>`],
      ['mf-prac', 'In practice', 'How is it done in practice? A manager under examination', T`
<ol class="steps">
<li><b>Occasion</b><span class="who">pension fund</span><p>A manager beat the benchmark by 1.9% a year over five years, fee 0.75%. Extend the mandate?</p></li>
<li><b>Regression</b><span class="who">analyst</span><p>60 months, four factors. Betas: market 1.04, SMB 0.38, HML 0.05, WML 0.22. Alpha 0.1% a year, t = 0.2.</p></li>
<li><b>Attribution</b><p>1.8 of the 1.9% came from small companies and momentum.</p></li>
<li><b>Active risk</b><p>4.2%; 78% of its square is factor risk.</p></li>
<li><b>Conversation</b><span class="who">manager</span><p>“But these were deliberate decisions!” “Then why did they never change in five years?”</p></li>
<li><b>Alternative</b><p>A small-company and a momentum ETF for 0.18%.</p></li>
<li><b>Decision</b><p>Mandate ended; saving 0.57% a year on 200 million: 1.14 million.</p></li>
</ol>`],
    ],
    deals: {
      arb: { w: 740, h: 130, aria: 'Arbitrage in the factor model', nodes: { A: { x: 370, y: 60, label: 'Arbitrageur', sub: 'net beta 0', kind: 'me', w: 155 }, B: { x: 105, y: 60, label: 'Portfolio C', sub: 'beta 1.1, 9.2%', kind: 'mkt', w: 150 }, C: { x: 635, y: 60, label: 'Mixture of A and B', sub: 'beta 1.1, 8.4%', kind: 'mkt', w: 165 } }, edges: [{ from: 'A', to: 'B', label: 'buys', color: 'c3' }, { from: 'A', to: 'C', label: 'sells short', color: 'c2' }], caption: 'The factor risk cancels out, no own money is needed: 0.8% remains without risk.' },
    },
    viz: { arb: vizArb, car: vizCar, macro: vizMacro, kind: vizKind, attr: vizAttr, risk: vizRisk, track: vizTrack },
    qa: [
      ['What are the assumptions and the content of the APT?', 'Returns follow a factor model, there are enough assets for specific risk to be diversified away, and there is no arbitrage among well-diversified portfolios. From these it follows that expected return is the riskless rate plus the sum of sensitivities times factor premiums. The APT does not name the factors or their number.', ['three assumptions', 'linear relationship', 'factors not named']],
      ['Compare the three kinds of multifactor models.', 'In macroeconomic models factors are surprises in economic variables, and sensitivities are estimated from time series. In fundamental ones sensitivities are standardised company characteristics, and factor returns are estimated by cross-sectional regression. In statistical models both are extracted from returns; they fit well but are difficult to interpret.', ['surprises', 'company characteristics', 'principal components']],
      ['How is active return decomposed, and what is it good for?', 'Into factor return, that is the sum of active sensitivities times factor returns, and into security selection, the remainder. It shows whether the result comes from lasting style bets, which can be bought cheaply, or from skill in selection, for which an active fee may be justified.', ['factor return', 'selection', 'is the fee justified']],
      ['What does the ratio of active factor risk to active specific risk tell?', 'Active risk squared is the sum of the two. A high share of factor risk indicates style, sector or country bets, a high share of specific risk indicates a stock picker. If both are small, the portfolio is close to the index. It is also used to check whether the manager does what they promised.', ['squares add up', 'style bets or stock picking', 'control of the mandate']],
      ['What is the difference between a tracking portfolio and a factor portfolio?', 'A factor portfolio has a sensitivity of one to a single factor and zero to all others, thus it is a pure bet or hedge. A tracking portfolio has a prescribed set of sensitivities, typically those of the benchmark, and serves for imitating it or for expressing specific deviations.', ['1 and 0', 'prescribed set', 'bet, hedge, imitation']],
    ],
    probs: [
      ['Arbitrage', 'P: beta 0.5, 6.0%. Q: beta 1.5, 10.0%. S: beta 1.2, 8.2%. Arbitrage?', [
        ['Mixture with beta 1.2', T`$$w_P = \frac{1.5 - 1.2}{1} = 0.3,\ w_Q = 0.7$$`],
        ['Its return', T`$$0.3\cdot 6 + 0.7\cdot 10 = 8.8\%$$`],
        ['Strategy', T`Short S, long the mixture: $0.6\%$ without risk.`]]],
      ['Two factors', 'Riskless rate 2.5%, premiums 4% and 1.5%, betas 0.9 and −0.4. Expected return?', [
        ['Result', T`$$2.5 + 0.9\cdot 4 - 0.4\cdot 1.5 = 5.5\%$$`]]],
      ['Surprises', 'Expected return 9%, sensitivity to interest rate surprise −2.5, to GDP surprise 1.4. The interest rate was expected at 3%, became 3.6%; GDP 2.5% expected, 1.5% actual; company news +2%. Return?', [
        ['Surprises', T`$$+0.6\%;\quad -1.0\%$$`],
        ['Return', T`$$9 - 2.5\cdot 0.6 - 1.4\cdot 1.0 + 2 = 8.1\%$$`]]],
      ['Attribution', 'Active return 1.5%. Portfolio betas 1.10 and 0.60, benchmark 1.00 and 0.20; factor returns 5% and 3%. Selection?', [
        ['Factor return', T`$$0.10\cdot 5 + 0.40\cdot 3 = 1.7\%$$`],
        ['Selection', T`$$1.5 - 1.7 = -0.2\%$$ The success came entirely from factor bets.`]]],
      ['Active risk', 'Active risk 6%, active specific risk (variance) 9 in percent squared. Share of factor risk? With an active return of 2.1%, information ratio?', [
        ['Factor risk', T`$$36 - 9 = 27,\qquad 27/36 = 75\%$$`],
        ['Information ratio', T`$$2.1/6 = 0.35$$`]]],
    ],
    vignette: '<p><b>Case.</b> Oriel Vasquez-Lind evaluates two managers with a two-factor model (market and value). Riskless rate 3%, premiums 5% and 2%. Manager 1: market beta 1.1, value beta 0.5; active return 1.8%, active risk 4.0%, active specific risk 4 (in percent squared). Benchmark: 1.0 and 0.0. Factor returns in the examined year: market 7%, value 2%. Manager 2: active return 1.2%, active risk 2.0%, active specific risk 3.2. According to Oriel’s assistant “the APT assumes that every investor holds the market portfolio”.</p>',
    mcq: [
      ['Expected return of manager 1’s portfolio:', ['9.5%', '8.5%', '10.7%'], 0, '3 + 5.5 + 1.0.'],
      ['Factor return in the active return of manager 1:', ['1.7%', '0.7%', '1.0%'], 0, '0.1·7 + 0.5·2.'],
      ['Selection return of manager 1:', ['0.1%', '1.8%', '−0.1%'], 0, 'Factor return: 0.1 · 7 + 0.5 · 2 = 1.7%. Of the active return of 1.8%, 0.1% therefore remains for selection.'],
      ['Share of factor risk in active risk squared, manager 1:', ['75%', '25%', '50%'], 0, '(16 − 4)/16.'],
      ['Which manager is the stock picker?', ['1', '2', 'neither'], 1, 'Specific 3.2 of 4.0: 80%.'],
      ['Higher information ratio:', ['manager 1 (0.45)', 'manager 2 (0.60)', 'equal'], 1, '1.2/2.0 = 0.60 against 1.8/4.0 = 0.45.'],
      ['The statement of the assistant is:', ['right', 'wrong, this is an assumption of CAPM', 'wrong, APT names the factors'], 1, 'The APT merely requires that no arbitrage opportunities remain. It says nothing about what investors hold, nor does it name the factors.'],
      ['In a macroeconomic factor model factors are:', ['surprises', 'company characteristics', 'principal components'], 0, 'Only the unexpected part of growth or inflation moves prices, because the expected part is already included.'],
      ['The disadvantage of statistical models:', ['factors are hard to interpret', 'they need forecasts', 'they contain only one factor'], 0, 'Principal components are computed from returns only. They explain them well but have no economic name.'],
      ['A factor portfolio for inflation has sensitivities:', ['1 to inflation, 0 to others', '1 to all factors', 'equal to those of the benchmark'], 0, 'It reacts to one factor only and is neutral towards the rest, so it can be used for a targeted bet or hedge.'],
      ['HML is the return of:', ['small minus large companies', 'high minus low book-to-market', 'winners minus losers'], 1, 'High minus low: shares with a high book-to-market ratio (value) bought and those with a low one (growth) sold.'],
      ['If two well-diversified portfolios have the same betas but different expected returns:', ['there is an arbitrage opportunity', 'the one with higher return is riskier', 'the model has no solution'], 0, 'Buying one and selling the other cancels all factor risk, and specific risk is diversified away. A certain profit remains.'],
    ],
    sum: {
      formulas: [['APT', T`$E(R_p) = R_F + \sum\beta_{pk}\lambda_k$`, 'well-diversified'], ['Carhart', T`$R_F + \beta_1RMRF + \beta_2SMB + \beta_3HML + \beta_4WML$`, ''], ['macroeconomic model', T`$R_i = E(R_i) + \sum b_{ik}F_k + \varepsilon_i$`, 'F: surprise'], ['active return', T`$\sum(\beta_{pk} - \beta_{bk})F_k + \text{selection}$`, ''], ['active risk squared', 'factor risk + specific risk', 'in variances'], ['information ratio', 'active return / active risk', '']],
      mistakes: [['Actual value used instead of surprise.', 'Actual − expected.'], ['Active risks added without squaring.', 'Variances add up.'], ['APT needs the market portfolio.', 'That is CAPM.'], ['High active return = skill.', 'First deduct the factors.']],
      terms: [['APT', 'arbitrage pricing theory'], ['RMRF', 'market return above the riskless rate'], ['SMB', 'small minus big'], ['HML', 'high minus low book-to-market'], ['WML', 'winners minus losers'], ['tracking portfolio', 'with prescribed sensitivities']],
      goals: [['APT, arbitrage, expected return', '<a href="#mf-apt">Part 1</a>, T1, P1–P2'], ['Three kinds of models', '<a href="#mf-type">Part 2</a>, T2, P3'], ['Attribution, active risk, information ratio', '<a href="#mf-attr">Part 3</a>, T3–T4, P4–P5'], ['Uses, strategic decisions', '<a href="#mf-port">Part 4</a>, T5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2pm/etf">Exchange-Traded Funds</a>. Next: <a href="#/cfa2pm/var">Measuring and Managing Market Risk</a>.',
    },
    defs: { E: ['Expected return', ''], R: ['Riskless rate', ''], b: ['Sensitivity to the factor', 'p: portfolio, b: benchmark, k: number of the factor.'], l: ['Factor premium', 'Expected reward for a sensitivity of one.'], F: ['Factor', 'In a macroeconomic model a surprise, in attribution the return of the factor.'], w: ['Portfolio weight', ''], I: ['Information ratio', ''], M: ['Market return above the riskless rate', ''], S: ['Small minus big', ''], H: ['High minus low book-to-market', ''], W: ['Winners minus losers', ''] },
    symbols: [['E(R_p)', 'E'], ['E(R)', 'E'], ['R_F', 'R'], [T`\beta_{p,1}`, 'b'], [T`\beta_{p,K}`, 'b'], [T`\beta_{pk}`, 'b'], [T`\beta_{bk}`, 'b'], [T`\lambda_1`, 'l'], [T`\lambda_K`, 'l'], [T`\lambda_k`, 'l'], [T`\lambda`, 'l'], ['F_k', 'F'], ['w_A', 'w'], ['w_B', 'w'], ['w_C', 'w'], ['IR', 'I'], ['RMRF', 'M'], ['SMB', 'S'], ['HML', 'H'], ['WML', 'W']],
    terms: [['momentum', 'Recent winners continue to win for a while.'], ['benchmark', 'Index with which the result is compared.'], ['comparative advantage', 'Bearing something at a lower cost than others.'], ['mandate', 'Assignment to manage a portfolio.'], ['alpha', 'Return not explained by risk factors.'], ['t =', 'Test statistic: below about 2 the result may be chance.']],
  });
})();
