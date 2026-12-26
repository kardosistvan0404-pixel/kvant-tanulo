/* FRM Part II · Operational Risk and Resilience · Integrated Risk Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizErm(root) {
    caseLab(root, 'Which part of the ERM framework?', 'Governance, culture, appetite, or capital and stress testing?', [
      ['The chief risk officer reports directly to the board.', 0, 'Governance', 'Who decides, who controls, who reports?'],
      ['Employees raise a problem although it endangers their bonus.', 1, 'Culture', 'What happens when nobody is watching.'],
      ['“Capital shall always exceed the regulatory minimum by at least 3 percentage points.”', 2, 'Appetite', 'Limit for the entire firm.'],
      ['The effect of a recession on all risk types together is calculated.', 3, 'Capital and stress testing', 'The part typical of the financial sector.'],
      ['Sales managers who conceal problems are promoted.', 1, 'Culture', 'Incentives tell more than any mission statement.'],
      ['Compliance may veto a new product.', 0, 'Governance', 'Decision rights.'],
    ], ['Governance', 'Culture', 'Appetite', 'Capital and stress testing']);
  }

  function vizCap(root) {
    const f = frame(root, 'Economic capital: which rating, which quantile?', 'Total loss distribution with heavy tail (mean 300, own example).');
    const r = slider(f.ctr, { label: 'Target default probability (basis points)', min: 1, max: 100, step: 1, value: 3, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'σ of the logarithm', min: 0.2, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    function upd() {
      const q = 1 - r.value / 10000, mu = Math.log(300) - s.value ** 2 / 2; let a = 0, b = 6; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (normCdf(c) < q) a = c; else b = c; } const Qx = Math.exp(mu + s.value * a), hi = Math.max(1500, Qx * 1.05), X = linspace(1, hi, 200), g = x => Math.exp(-((Math.log(x) - mu) ** 2) / 2 / s.value ** 2) / x, m = Math.max(...X.map(g));
      draw(f.plot, { height: 180, x: { domain: [0, hi], label: 'Annual loss (million)', format: n0 }, y: { domain: [0, m * 1.05], label: 'Density', format: () => '' }, series: [{ type: 'area', data: X.map(x => [x, g(x)]), color: C1 }, { type: 'vline', value: 300, color: MUTED }, { type: 'vline', value: Qx, color: C2 }] });
      f.out.innerHTML = `<span>Confidence level <b>${(100 * q).toFixed(2)}%</b></span><span>Quantile ${n0(Qx)}, less expected 300: economic capital <b>${n0(Qx - 300)} million</b></span>`;
      explain(f.calc, [['A target rating determines the permitted probability of default: AA roughly 3 basis points, AAA about 1, A about 5 to 10, BBB about 20 to 30.', T`${F(Qx, 0)} - 300 = ${F(Qx - 300, 0)}`]]);
    }
    upd();
  }

  function vizDiv(root) {
    const f = frame(root, 'Adding up capital across risks', 'Credit 500, market 200, operational 150.');
    const a = slider(f.ctr, { label: 'Correlation credit and market', min: -0.2, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Correlation of operational with the others', min: -0.2, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    const o = slider(f.ctr, { label: 'Operational risk capital', min: 0, max: 500, step: 10, value: 150, format: n0 }, upd);
    function upd() {
      const C = 500, M = 200, O = o.value, t = Math.sqrt(C * C + M * M + O * O + 2 * a.value * C * M + 2 * b.value * O * (C + M)), w = Math.sqrt(C * C + M * M + 2 * a.value * C * M), S = C + M + O;
      f.plot.innerHTML = bars([{ label: 'Credit', off: 0, w: 100 * C / S, color: C1, text: '500' }, { label: 'Market', off: 100 * C / S, w: 100 * M / S, color: C4, text: '200' }, { label: 'Operational', off: 100 * (C + M) / S, w: 100 * O / S, color: C2, text: n0(O) }, { label: 'Together', off: 0, w: 100 * t / S, color: MUTED, text: n0(t) }]);
      f.out.innerHTML = `<span>Sum ${n0(S)}, together <b>${n0(t)}</b>: diversification <b>${p0(1 - t / S)}</b></span><span>Operational risk adds only <b>${n0(t - w)}</b>${O > 0 ? ` instead of ${n0(O)}` : ''}</span>`;
      explain(f.calc, [['Variance-covariance formula:', T`\sqrt{500^2 + 200^2 + ${O}^2 + 2\cdot ${FP(a.value, 2)}\cdot 500\cdot 200 + 2\cdot ${FP(b.value, 2)}\cdot ${O}\cdot 700} = ${F(t, 0)}`], ['In crises correlations rise: after 2008 fines and lawsuits followed credit losses. Do not rely on this gift.', null]]);
    }
    upd();
  }

  function vizTyp2(root) {
    caseLab(root, 'Which type of stress test?', 'From parameter to story.', [
      ['The probability of default is doubled, everything else unchanged.', 0, 'Parameter / sensitivity', 'Quantitative, one input, no story.'],
      ['Recession: unemployment 10%, house prices −30%, effect on all portfolios.', 1, 'Macroeconomic', 'Common scenario for the whole bank.'],
      ['Which events would bring the bank below its minimum capital?', 2, 'Reverse stress test', 'Start from the result and look for the cause.'],
      ['Flood destroys the head office while the supplier is on strike.', 3, 'Operational scenario', 'Qualitative story with an estimated impact.'],
      ['Supervisor prescribes the same scenario for all major banks.', 1, 'Macroeconomic', 'Top-down, comparable across banks.'],
    ], ['Parameter / sensitivity', 'Macroeconomic', 'Reverse', 'Operational scenario']);
  }

  function vizReg(root) {
    const f = frame(root, 'Operational losses and the economy: is there a relation?', '40 quarters: log loss against unemployment. Simulated.');
    const b = slider(f.ctr, { label: 'True effect of unemployment', min: 0, max: 0.4, step: 0.02, value: 0.08, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Noise', min: 0.1, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const u = slider(f.ctr, { label: 'Unemployment in the stress scenario', min: 5, max: 15, step: 0.5, value: 10, format: v => n1(v) + '%' }, upd);
    function upd() {
      const R = rng(12), X = Array.from({ length: 40 }, () => 4 + 4 * R()), Y = X.map(x => 2 + b.value * x + s.value * normal(R)), mx = mean(X), my = mean(Y), sx = X.reduce((a, x) => a + (x - mx) ** 2, 0), h = X.reduce((a, x, i) => a + (x - mx) * (Y[i] - my), 0) / sx, c = my - h * mx, se = Math.sqrt(X.reduce((a, x, i) => a + (Y[i] - c - h * x) ** 2, 0) / 38), t = h / (se / Math.sqrt(sx)), pr = Math.exp(c + h * u.value + se * se / 2), bs = Math.exp(c + h * mx + se * se / 2), fe = se * Math.sqrt(1 + 1 / 40 + (u.value - mx) ** 2 / sx), lo = Math.exp(c + h * u.value - 2 * fe), hi = Math.exp(c + h * u.value + 2 * fe), y0 = Math.min(...Y, c + h * 15) - 0.5, y1 = Math.max(...Y, c + h * 15) + 0.5;
      draw(f.plot, { height: 180, x: { domain: [3, 15], label: 'Unemployment (%)', format: n0 }, y: { domain: [y0, y1], label: 'Log of loss', format: n0 }, series: [{ type: 'points', data: X.map((x, i) => [x, Y[i]]), color: C1, r: 3 }, { type: 'line', data: [[3, c + 3 * h], [15, c + 15 * h]], color: C2, width: 3 }, { type: 'vline', value: u.value, color: MUTED }] });
      f.out.innerHTML = `<span>Estimated effect ${s2(h)}, t = <b>${n1(t)}</b>${Math.abs(t) < 2 ? ': not significant' : ''}</span><span>Stress loss <b>${n0(pr)}</b> against ${n0(bs)} normally; 95% range ${n0(lo)} to ${n0(hi)}</span>`;
      explain(f.calc, [['Operational losses depend only weakly on the economy, occur with delay and are dominated by single cases. In addition the scenario lies outside observed data (4 to 8%). Regression alone is therefore not enough: add scenarios and legal estimates.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/integrated', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 7',
    title: 'Integrated Risk Management',
    lead: 'Risks do not respect organisational charts. A credit crisis brings lawsuits, a cyberattack drains liquidity, a scandal raises the cost of funding. Whoever manages each risk separately sees every tree and not the fire. Integrated risk management joins them, through common rules, through capital as a common currency and through scenarios that spare nobody.',
    tex: T`\htmlClass{c-beta}{C_{total}} = \sqrt{\sum_i\sum_j \htmlClass{c-prem}{\rho_{ij}}\,C_i C_j} \;\le\; \sum_i C_i`,
    legend: [['c-beta', 'capital for everything together'], ['c-prem', 'correlation between risk types']],
    story: [
      ['ig-erm', '<circle cx="46" cy="26" r="18" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="74" cy="26" r="18" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="44" r="16" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'ERM', 'Governance, culture, appetite'],
      ['ig-cap', '<path d="M10 54 C20 54 24 12 38 12 C54 12 60 50 110 53" fill="none" stroke="currentColor" stroke-width="5"/><path d="M38 12 V56" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/><path d="M90 22 V56" stroke="var(--hero-accent)" stroke-width="6"/>', 'Capital', 'Required and own estimate'],
      ['ig-str', '<path d="M12 16 L40 22 L58 50 L78 40 L108 26" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 56 H108" stroke="currentColor" stroke-width="4"/>', 'Stress testing', 'What if everything comes at once?'],
      ['ig-res', '<path d="M60 8 V56 M20 20 C40 20 40 44 60 44 C80 44 80 20 100 20" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="44" r="8" fill="var(--hero-accent)"/>', 'Resilience', 'Financial and operational'],
    ],
    secs: [
      ['ig-theory', '0. Theory', 'The whole and its parts', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>ERM</b><p>Enterprise risk management: integrated view of all risks related to strategy.</p></div>
<div><b>Regulatory capital</b><p>Minimum by formula (Pillar 1) plus supervisory add-ons (Pillar 2).</p></div>
<div><b>Economic capital</b><p>Own estimate of capital for unexpected losses at a chosen confidence.</p></div>
<div><b>RAROC</b><p>Risk-adjusted return on capital.</p></div>
<div><b>Diversification</b><p>Within a type of risk (intra) and between types (inter).</p></div>
<div><b>Stress test</b><p>Effect of severe but plausible conditions.</p></div>
<div><b>Through the cycle</b><p>Capital: average conditions.</p></div>
<div><b>Point in time</b><p>Stress test: a specific situation.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1993 James Lam became the first “chief risk officer” at GE Capital. He was to be responsible for credit, market and operational risk; the title was invented because there was none. Ten years later most large banks had one. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a common currency</h3>
<p>Limits in different units cannot be compared. Capital can: every risk is translated into the money needed for a bad year. Stress tests complement it: they do not ask how much for the 99.9% year but what happens if exactly this occurs.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Correlations are known and stable.</b> They rise in crises.</p>
<p><b>2. All risks can be put into figures.</b> Reputation and strategy hardly.</p>
<p><b>3. Integrated figures are used.</b> Otherwise ERM is a department that produces reports.</p>
</div>`],
      ['ig-erm', '1. ERM', 'Governance, culture, appetite', T`
<viz vizErm>
<table class="t"><thead><tr><th>Element</th><th>At the level of the firm</th></tr></thead><tbody>
<tr><td>Governance</td><td>three lines for all risks; CRO with access to the board; clear owners</td></tr>
<tr><td>Culture</td><td>values, incentives, dealing with bad news</td></tr>
<tr><td>Appetite</td><td>few overarching statements, broken down into limits</td></tr>
</tbody></table>
<h3>Does it help? Evidence</h3>
<p>Ellul and Yerramilli (2013) built an index of the strength of risk management in 72 US bank holding companies: is there a CRO, is the CRO an executive, among the five best paid, how experienced and active is the risk committee? Banks with a higher index before the crisis had lower tail risk, fewer bad loans and better returns in 2007 to 2008.</p>
<h3>Counter-example</h3>
<p>Commonwealth Bank of Australia, 2018: profitable for years, then money laundering, overcharged customers, record fine. The inquiry found that success had dulled the senses: unclear responsibility, slow escalation, a framework better on paper than in practice, bonuses unaffected by failures.</p>`],
      ['ig-cap', '2. Capital', 'Required and own estimate', T`
<h3>Regulation in four steps</h3>
<p>1988 credit risk, 8%; 1996 market risk; 2004 operational risk and three pillars; from 2010 more and better capital, liquidity, leverage. In detail: <a href="#/frm2or/basel">Basel I and II</a>, <a href="#/frm2or/basel3">Basel III</a>.</p>
<viz vizCap>
<viz vizDiv>
<p>Uses of economic capital: allocation to business lines, pricing, limits, performance through <a href="#/frm2or/raroc">RAROC</a>. For operational risk RAROC is rarely used because income cannot be assigned to it.</p>`],
      ['ig-str', '3. Stress testing', 'What if everything comes at once?', T`
<viz vizTyp2>
<h3>Principles (Basel 2018, abridged)</h3>
<p>Clear objectives; governance; use in decisions; all material risks and sufficient severity; resources; accurate data; suitable models; challenge and review; communication within and between countries.</p>
<table class="t"><thead><tr><th></th><th>Capital model</th><th>Stress test</th></tr></thead><tbody>
<tr><td>Question</td><td>what is needed for a bad year?</td><td>what happens if ...?</td></tr>
<tr><td>Horizon</td><td>one year, through the cycle</td><td>9 quarters or 3 years, point in time</td></tr>
<tr><td>Probability</td><td>given (99.9%)</td><td>usually none</td></tr>
<tr><td>Communication</td><td>abstract</td><td>a story everybody understands</td></tr>
</tbody></table>
<h3>Operational risk in stress tests</h3>
<viz vizReg>
<p>Usual combination: regression for recurring losses, scenarios for rare events, legal estimates for lawsuits, expert judgement with documentation and challenge.</p>`],
      ['ig-res', '4. Resilience', 'Financial and operational', T`
<deal dealChn>
<table class="t"><thead><tr><th>Resilience</th><th>Buffer</th><th>Test</th></tr></thead><tbody>
<tr><td>Financial</td><td>capital, liquidity</td><td>macroeconomic stress test</td></tr>
<tr><td>Operational</td><td>substitutes, back-ups, trained people</td><td>failure of a service against its tolerance</td></tr>
</tbody></table>
<p>Neither replaces the other: capital does not restore a data centre, and a data centre does not fill a hole in the balance sheet. They meet in liquidity: whoever cannot pay for two days for technical reasons is regarded as insolvent by customers.</p>`],
      ['ig-prac', 'In practice', 'A combined scenario', T`
<ol class="steps">
<li><b>Choose</b><span class="who">board risk committee</span><p>Recession plus cyberattack on a payment provider.</p></li>
<li><b>Write the story</b><span class="who">economists, IT</span><p>Nine quarters, unemployment 9%, five days of outage.</p></li>
<li><b>Calculate credit</b><span class="who">credit risk</span><p>Losses 420 million.</p></li>
<li><b>Calculate market</b><span class="who">market risk</span><p>90 million.</p></li>
<li><b>Estimate operational</b><span class="who">operational risk</span><p>Compensation 60, customers leaving 45 million.</p></li>
<li><b>Interactions</b><span class="who">treasury</span><p>Deposits −12%, funding 0.8 points more expensive.</p></li>
<li><b>Challenge</b><span class="who">validation</span><p>Were five days assumed because ten would be embarrassing?</p></li>
<li><b>Decide</b><span class="who">board</span><p>Second provider; dividend proposal reduced.</p></li>
</ol>`],
    ],
    deals: { dealChn: { w: 740, h: 270, aria: 'Contagion between risk types', nodes: { O: { x: 100, y: 65, label: 'Operational', sub: 'cyberattack', kind: 'me', w: 140 }, R: { x: 370, y: 65, label: 'Reputation', sub: 'trust lost', kind: 'mkt', w: 140 }, L: { x: 640, y: 65, label: 'Liquidity', sub: 'deposits leave', kind: 'bank', w: 140 }, M: { x: 640, y: 210, label: 'Market', sub: 'forced sales', kind: 'bank', w: 140 }, S: { x: 370, y: 210, label: 'Solvency', sub: 'losses realised', kind: 'mkt', w: 140 } }, edges: [{ from: 'O', to: 'R', label: '', color: 'c2' }, { from: 'R', to: 'L', label: '', color: 'c2' }, { from: 'L', to: 'M', label: '', color: 'c2' }, { from: 'M', to: 'S', label: '', color: 'c2' }], caption: 'Each department sees only its box. ERM sees the arrows.' } },
    viz: { vizErm, vizCap, vizDiv, vizTyp2, vizReg },
    qa: [
      ['What is the role of governance, appetite and culture in ERM?', 'Governance defines roles, decision rights and reporting lines, usually through three lines and a CRO. Appetite states which risks and how much are accepted, broken down into limits. Culture determines whether both work in daily life. Together they set priorities and direct the cycle of identification, assessment, mitigation and monitoring for all risk types.', ['roles', 'limits', 'behaviour']],
      ['Distinguish regulatory and economic capital.', 'Regulatory capital is a prescribed minimum, calculated by uniform rules for all banks and supplemented in Pillar 2. Economic capital is the bank’s own estimate of what it needs for unexpected losses across all risks at a confidence level derived from its target rating, including diversification. The first ensures comparability, the second serves internal management.', ['prescribed minimum', 'own estimate, target rating', 'diversification']],
      ['What does an effective stress-testing framework need?', 'Clear objectives, governance with board involvement, use in decisions, coverage of all material risks, scenarios of sufficient severity, reliable data and systems, suitable models, independent challenge and communication. After 2008, integration of risk types, reverse tests and the combination of quantitative and qualitative methods were emphasised.', ['objectives, governance', 'severity, coverage', 'challenge, use']],
      ['Which difficulties arise when operational risk is stress tested?', 'Losses depend only weakly and with delay on macroeconomic variables, there are few data, single events dominate, and legal costs result from the past. Regressions have low explanatory power and are applied outside the observed range. Therefore models are combined with scenarios, lawyers’ estimates and expert judgement, documented and challenged.', ['weak relation', 'few data', 'combine with scenarios']],
      ['How do financial and operational resilience belong together?', 'Financial resilience means enough capital and liquidity to absorb losses; operational resilience means continuing critical services despite disruptions. An operational event may cause outflow of deposits and hence financial distress, and financial distress reduces investments in operations. Integrated scenarios should thus include both.', ['absorb losses', 'maintain services', 'interactions']],
    ],
    probs: [
      ['Aggregation (3 points)', 'Capital: credit 500, market 200, operational 150. Correlations: credit and market 0.5; operational with each 0.2. Total and diversification benefit?', [
        ['Radicand', T`$$250{,}000 + 40{,}000 + 22{,}500 + 100{,}000 + 42{,}000 = 454{,}500$$`],
        ['Total', T`$$674.2;\quad 1 - 674.2/850 = 20.7\%$$`]]],
      ['Marginal contribution (2 points)', 'Capital without operational risk with the same data? How much does it add?', [
        ['Without', T`$$\sqrt{390{,}000} = 624.5$$`],
        ['Contribution', T`$$49.7\ \text{instead of}\ 150$$`]]],
      ['Economic capital (3 points)', 'Losses are lognormal with σ = 0.5 and mean 300. 99.97% quantile (z = 3.432)?', [
        ['μ', T`$$\ln 300 - 0.125 = 5.579$$`],
        ['Quantile', T`$$e^{5.579 + 1.716} = 1{,}473$$`],
        ['Capital', T`$$1{,}173$$`]]],
      ['RAROC (2 points)', 'Income 60, costs 25, expected losses 10, tax 20%, economic capital 160. RAROC? Hurdle rate 12%?', [
        ['After tax', T`$$25\cdot 0.8 = 20$$`],
        ['RAROC', T`$$12.5\% \gt 12\%$$`]]],
      ['Reverse stress test (2 points)', 'CET1 capital 9.0 billion, risk-weighted assets 75 billion, minimum 7%. Which loss (with constant assets) leads to a breach?', [
        ['Buffer', T`$$9.0 - 5.25 = 3.75\ \text{billion}$$`],
        ['Next question', 'Which combination of events could cost this much?']]],
    ],
    vignette: '<p><b>Case.</b> Bank Lumen reports capital requirements of 800 (credit), 300 (market) and 260 (operational) and simply adds them. Its CRO reports to the head of trading. The stress test includes a recession, but operational losses are assumed to remain unchanged because a regression on GDP had t = 0.7. The capital target corresponds to an AA rating.</p>',
    mcq: [
      ['Case: adding the three amounts assumes:', ['perfect correlation between risk types', 'independence', 'negative correlation', 'no operational risk'], 0, 'Independence would give the square root of the sum of squares: 893.'],
      ['Case: the CRO’s reporting line violates:', ['independence of risk governance', 'the capital formula', 'the third pillar', 'diversification'], 0, 'The CRO needs direct access to the board, not to a risk taker.'],
      ['Case: the treatment of operational losses is:', ['inappropriate: no significant regression does not mean no loss under stress', 'correct', 'required by Basel', 'too conservative'], 0, 'Scenarios and legal estimates should be added.'],
      ['Case: AA corresponds to a confidence level of about:', ['99.97%', '95%', '99.0%', '90%'], 0, 'Default probability about 3 basis points a year.'],
      ['Economic capital covers:', ['unexpected losses at a chosen confidence level', 'expected losses only', 'every conceivable loss', 'only regulatory risk'], 0, 'Expected losses are covered by prices and provisions.'],
      ['A reverse stress test starts with:', ['an outcome such as failure of the bank', 'the most probable scenario', 'last year’s losses', 'one parameter'], 0, 'It then searches for events leading there and reveals blind spots.'],
      ['Compared with economic capital, stress tests are:', ['point in time and conditional on a scenario', 'through the cycle', 'always more probable', 'free from judgement'], 0, 'Usually no probability is assigned to them.'],
      ['Strong risk management before 2007 was associated in studies with:', ['lower tail risk in the crisis', 'higher losses', 'no difference', 'larger trading portfolios'], 0, 'The index measured the position of the CRO and quality of the risk committee.'],
      ['Operational risk contributes little to total economic capital mainly because of:', ['its low correlation with the other risks', 'its thin tail', 'missing regulation', 'insurance'], 0, 'But in crises correlation rises, for example through lawsuits.'],
      ['The Basel principles on stress testing demand among other things:', ['use of results in business decisions', 'one uniform model for all', 'publication of all scenarios', 'only quantitative methods'], 0, 'Tests that change nothing miss their purpose.'],
      ['RAROC is rarely used for operational risk because:', ['income can hardly be assigned to it', 'it is prohibited', 'capital is zero', 'it has no expected losses'], 0, 'It is a by-product and not an activity.'],
      ['“Risk culture” is best described as:', ['behaviour when nobody is watching', 'number of policies', 'size of the risk department', 'result of the stress test'], 0, 'Incentives and example shape it more than documents.'],
    ],
    sum: {
      formulas: [['total capital', T`$\sqrt{\sum\sum\rho_{ij}C_iC_j}$`, ''], ['diversification', T`$1-C_{total}/\sum C_i$`, ''], ['economic capital', 'quantile − expected loss', ''], ['reverse test', 'capital − minimum · RWA', 'loss that can be borne']],
      mistakes: [['Adding up = neutral.', 'Correlation of 1.'], ['Not significant = no effect.', 'Little data.'], ['Capital replaces resilience.', 'Both.'], ['Stress test = forecast.', 'What if.']],
      terms: [['CRO', 'chief risk officer'], ['CCAR', 'US capital analysis and review'], ['intra-risk', 'within one type of risk'], ['inter-risk', 'between types of risk'], ['ICAAP', 'internal capital assessment']],
      goals: [['ERM framework', '<a href="#ig-erm">Part 1</a>, T1'], ['Regulatory and economic capital', '<a href="#ig-cap">Part 2</a>, T2, P1 to P4'], ['Stress testing, operational models', '<a href="#ig-str">Part 3</a>, T3, T4, P5'], ['Resilience', '<a href="#ig-res">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/reporting">Risk Reporting</a>. Next: <a href="#/frm2or/cyber">Cyber-Resilience: Range of Practices</a>.',
    },
    defs: { C: ['Capital for a type of risk', ''], Ct: ['Capital for all risks together', ''], rho: ['Correlation between risk types', ''] },
    symbols: [['C_i', 'C'], ['C_{total}', 'Ct'], [T`\rho_{ij}`, 'rho']],
    terms: [['risk-weighted assets', 'Assets weighted by risk: basis for minimum capital.'], ['severe but plausible', 'Extreme, but could really happen.'], ['hurdle rate', 'Minimum required return.']],
  });
})();
