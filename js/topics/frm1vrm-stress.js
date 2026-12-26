/* FRM Part I · Valuation and Risk Models · Stress Testing
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSc(root) {
    const f = frame(root, 'One scenario, the whole bank', 'Fictitious bank, equity (CET1) 60 billion, risk-weighted assets 500 billion. Three-year scenario.');
    const u = slider(f.ctr, { label: 'Rise in unemployment (points)', min: 0, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Fall in house prices', min: 0, max: 0.4, step: 0.02, value: 0.2, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Fall in share prices', min: 0, max: 0.6, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Dividends stopped (0 = no, 1 = yes)', min: 0, max: 1, step: 1, value: 0, format: x => x ? 'yes' : 'no' }, upd);
    function upd() {
      const cr = 3 + 3.2 * u.value + 40 * h.value * h.value * 2 + 0.6 * u.value * h.value * 10, m = 12 * s.value + 6 * s.value * s.value, inc = 24 - 1.6 * u.value, div = d.value ? 0 : 6, E = 60 - cr - m + inc - div, rwa = 500 * (1 + 0.012 * u.value + 0.15 * s.value * 0.5), q = E / rwa;
      f.plot.innerHTML = table(['', 'Billion'], [['CET1 at the start', '60.0'], ['Income before losses', s1(inc)], ['Loan losses', s1(-cr)], ['Trading losses', s1(-m)], ['Dividends', s1(-div)], ['CET1 at the end', n1(E)], ['Risk-weighted assets', n0(rwa)]], [5]);
      f.out.innerHTML = `<span>Ratio: from <b>12.0%</b> to <b>${p1(q)}</b></span><span><b>${q >= 0.07 ? 'Above minimum and buffer (7%)' : q >= 0.045 ? 'Buffer attacked: limits on dividends' : 'Below the minimum of 4.5%: failed'}</b></span>`;
      explain(f.calc, [
        ['Capital:', T`60 ${inc >= 0 ? '+' : ''} ${F(inc, 1)} - ${F(cr, 1)} - ${F(m, 1)} - ${F(div, 1)} = ${F(E, 1)}`],
        ['Ratio:', T`\frac{${F(E, 1)}}{${F(rwa, 0)}} = ${PP(q, 1)}`],
        ['Note the interaction: loan losses rise more than proportionally if unemployment and house prices deteriorate together. (Invented coefficients.)', null],
      ]);
    }
    upd();
  }

  function vizSv(root) {
    const f = frame(root, 'Stressed VaR: a different window', 'Volatility over 12 years; VaR of today’s portfolio with data of a 250-day window.');
    const w = slider(f.ctr, { label: 'Window ends in year', min: 1, max: 12, step: 0.1, value: 12, format: n1 }, upd);
    const v = t => 0.008 + 0.022 * Math.exp(-(((t - 4.2) / 0.55) ** 2)) + 0.012 * Math.exp(-(((t - 9) / 0.3) ** 2)), av = e => Math.sqrt(mean(linspace(e - 1, e, 40).map(x => v(x) ** 2)));
    function upd() {
      const X = linspace(0, 12, 200), G = linspace(1, 12, 111).map(e => [e, 2.326 * 100 * av(e)]), b = G.reduce((x, y) => y[1] > x[1] ? y : x), a = 2.326 * 100 * av(w.value), n = G[110][1];
      draw(f.plot, { height: 200, x: { domain: [0, 12], label: 'Year', format: n0 }, y: { domain: [0, 0.034], label: 'Daily volatility', format: p1 }, series: [band(linspace(w.value - 1, w.value, 10), () => 0, () => 0.034, C1), { type: 'line', data: X.map(t => [t, v(t)]), color: C1, width: 3 }, { type: 'vline', value: b[0], color: C2 }] });
      f.out.innerHTML = `<span>VaR 99% with your window: <b>${n2(a)} million</b></span><span>With the most recent data: <b>${n2(n)}</b></span><span>Stressed VaR (worst window ends at ${n1(b[0])}): <b>${n2(b[1])}</b></span>`;
      explain(f.calc, [
        ['Portfolio of 100 million:', T`2.326\cdot 100\cdot ${P(av(w.value), 2)} = ${F(a, 2)}`],
        ['One looks for the window that would have been worst for <b>today’s</b> portfolio. It need not be 2008: whoever holds other positions has another worst year.', null],
        ['Backtesting stressed measures makes no sense: they are not supposed to describe the next day.', null],
      ]);
    }
    upd();
  }

  function vizRev(root) {
    const f = frame(root, 'Reverse stress test: which path leads to failure?', 'Loss = 3.5 × rise in unemployment + 60 × fall in share prices (billion). The bank fails at a certain loss.');
    const c = slider(f.ctr, { label: 'Loss that means failure (billion)', min: 10, max: 60, step: 1, value: 38, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of the two factors', min: 0, max: 0.9, step: 0.1, value: 0.5, format: n1 }, upd);
    function upd() {
      const su = 2, ss = 0.2, a = 3.5 * su, b = 60 * ss, V = a * a + b * b + 2 * r.value * a * b, U = c.value / V * (a + r.value * b) * su, S = c.value / V * (b + r.value * a) * ss, k = c.value / Math.sqrt(V);
      draw(f.plot, { height: 230, x: { domain: [0, 12], label: 'Rise in unemployment (points)', format: n0 }, y: { domain: [0, 1], label: 'Fall in share prices', format: p0 }, series: [{ type: 'line', data: linspace(0, 12, 60).map(x => [x, (c.value - 3.5 * x) / 60]).filter(z => z[1] >= 0 && z[1] <= 1), color: C2, width: 3 }, { type: 'points', data: [[Math.min(12, U), Math.min(1, S)]], color: C1, r: 8 }] });
      f.out.innerHTML = `<span>Most likely path to failure: unemployment <b>+${n1(U)} points</b>, shares <b>−${p0(S)}</b></span><span>Distance: <b>${n2(k)}</b> standard deviations</span>`;
      explain(f.calc, [
        ['All points on the line lead to failure:', T`3.5\,\Delta u + 60\,\Delta s = ${F(c.value, 0)}`],
        ['Among them the one that is closest to normality is chosen (standard deviations 2 points and 20%).', null],
        ['Loss volatility:', T`\sqrt{${F(a, 0)}^2 + ${F(b, 0)}^2 + 2\cdot ${F(r.value, 1)}\cdot ${F(a, 0)}\cdot ${F(b, 0)}} = ${F(Math.sqrt(V), 2)}`],
        ['Ordinary stress test: scenario → loss. Reverse: failure → scenario.', null],
      ]);
    }
    upd();
  }

  function vizMix(root) {
    const f = frame(root, 'Combining VaR and stress scenarios', 'Largest losses from historical simulation (500 days, probability 0.2% each), plus one stress scenario with a probability of your choice.');
    const p = slider(f.ctr, { label: 'Probability of the stress scenario', min: 0, max: 0.02, step: 0.001, value: 0.005, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss in it (million)', min: 5, max: 60, step: 1, value: 30, format: n0 }, upd);
    const H = [18.4, 15.9, 13.1, 12.2, 11.4, 10.8, 10.1, 9.7, 9.2, 8.9];
    function upd() {
      const L = [...H.map((x, i) => [x, 0.002 * (1 - p.value), `Day ${i + 1}`]), [l.value, p.value, 'Stress']].sort((a, b) => b[0] - a[0]); let c = 0, v = null; const R = L.map(x => { c += x[1]; if (v === null && c > 0.01 - 1e-12) v = x[0]; return [x[2], n1(x[0]), p2(x[1]), p2(c)]; });
      f.plot.innerHTML = table(['Scenario', 'Loss', 'Probability', 'Cumulative'], R.slice(0, 8), [L.findIndex(x => x[0] === v)]);
      f.out.innerHTML = `<span>VaR 99% with the stress scenario: <b>${n1(v)} million</b></span><span>without: <b>11.4 million</b></span>`;
      explain(f.calc, [
        ['Historical scenarios share the remaining probability:', T`\frac{1 - ${F(p.value, 3)}}{500} = ${P((1 - p.value) / 500, 3)}`],
        ['Sort, add up from the worst downwards until 1% is reached.', null],
        ['In this way stress tests influence limits and capital. The probability is subjective, and that is precisely the difficult part.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Who is responsible?', 'Governance of stress testing.', [
    ['Approves the framework and asks critical questions about results.', 0, 'Part 4', ''], ['Sets up the programme, allocates staff, reports weaknesses.', 1, 'Part 4', ''], ['Checks independently whether the process works as described.', 2, 'Part 4', ''], ['Checks assumptions and data of a model before use.', 3, 'Part 4', ''], ['Decides to raise capital because of the result.', 0, 'Part 4', 'On the proposal of senior management.'], ['Ensures that all departments use the same scenario.', 1, 'Part 4', ''],
  ], ['Board of directors', 'Senior management', 'Internal audit', 'Validation / independent review']);

  KT.chapter({
    id: 'frm1vrm/stress', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 8',
    title: 'Stress Testing',
    lead: 'VaR asks what happens on 99 out of 100 days. A stress test asks the question of a child: “And what if?” What if house prices fall by a quarter, the largest customer fails, nobody lends money any more? The answer needs less mathematics than imagination, and above all somebody who draws conclusions.',
    tex: T`\frac{\htmlClass{c-beta}{CET1_0 + \text{income} - \text{losses}}}{\htmlClass{c-prem}{RWA_{stress}}} \ge 4.5\%`,
    legend: [['c-beta', 'capital after the storm'], ['c-prem', 'risk-weighted assets, which rise as well']],
    story: [
      ['se-sc', '<path d="M12 40 C30 20 44 52 62 30 C76 14 84 48 108 24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M70 4 L58 26 H72 L60 48" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Scenarios', 'What if?'],
      ['se-sv', '<path d="M10 50 H30 L36 14 L44 50 L50 8 L58 50 L64 26 L70 50 H110" fill="none" stroke="currentColor" stroke-width="4"/><rect x="30" y="4" width="42" height="52" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Stressed VaR and ES', 'The worst window'],
      ['se-rev', '<path d="M106 32 H30 M44 18 L28 32 L44 46" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 10 V54" stroke="currentColor" stroke-width="6"/>', 'Reverse stress tests', 'Starting from the end'],
      ['se-gov', '<circle cx="60" cy="14" r="9" fill="var(--hero-accent)"/><path d="M60 24 V34 M24 34 H96 M24 34 V42 M60 34 V42 M96 34 V42" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="50" r="8" fill="currentColor"/><circle cx="60" cy="50" r="8" fill="currentColor"/><circle cx="96" cy="50" r="8" fill="currentColor"/>', 'Governance', 'Who asks, who checks, who acts'],
    ],
    secs: [
      ['se-theory', '0. Theory', 'Thinking the unlikely through', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Stress test</b><p>Effect of an extreme but plausible event on the institution.</p></div>
<div><b>Scenario</b><p>Coherent set of changes in many variables.</p></div>
<div><b>Sensitivity analysis</b><p>Change of a single variable.</p></div>
<div><b>Core variables</b><p>GDP, unemployment, interest rates, share and house prices.</p></div>
<div><b>Peripheral variables</b><p>All others, derived from the core ones.</p></div>
<div><b>CET1</b><p>Common equity: the best capital.</p></div>
<div><b>Knock-on effect</b><p>Reaction of others that amplifies the shock.</p></div>
<div><b>Reverse stress test</b><p>Search for scenarios that lead to failure.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Before 2007 stress tests at many banks were exercises in a specialist department; UBS and Citigroup had underestimated subprime, and results that seemed too bad were considered unrealistic. In May 2009 the US authorities published the results of 19 large banks with exact capital gaps: 75 billion had to be raised, and confidence returned. Since then stress tests have been the most important instrument of supervision. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: severity instead of probability</h3>
<table class="t"><thead><tr><th></th><th>VaR / ES</th><th>Stress test</th></tr></thead><tbody>
<tr><td>Looks</td><td>backwards</td><td>forwards</td></tr>
<tr><td>Scenarios</td><td>thousands, statistical</td><td>few, with a story</td></tr>
<tr><td>Horizon</td><td>days, or a year</td><td>often several years</td></tr>
<tr><td>Result</td><td>loss with probability</td><td>loss without, or with a subjective, probability</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The story is consistent.</b> Recession with rising rates and rising house prices does not fit together.</p>
<p><b>2. Correlations of the crisis apply,</b> not the average ones.</p>
<p><b>3. The bank reacts realistically.</b> Selling assets in a crisis at normal prices is wishful thinking.</p>
</div>`],
      ['se-sc', '1. Scenarios', 'What if?', T`
<table class="t"><thead><tr><th>Way to scenarios</th><th>Example</th><th>For and against</th></tr></thead><tbody>
<tr><td>Historical</td><td>October 1987, 2008, March 2020</td><td>believable; never returns in the same form</td></tr>
<tr><td>Stressing key variables</td><td>shares −25%, volatility doubles</td><td>simple; combinations are missing</td></tr>
<tr><td>Ad hoc, from management</td><td>war, cyber attack, pandemic</td><td>looks forward; depends on imagination</td></tr>
<tr><td>Regulatory</td><td>CCAR, DFAST, EBA</td><td>comparable; the same for all</td></tr>
</tbody></table>
<viz vizSc>
<p>From core to peripheral variables one gets with regressions; but relations from calm times must be corrected. <b>Knock-on effects:</b> if all banks lend less, the recession deepens; if one fails, others lose. Models for the whole institution are difficult because credit, market, operational and liquidity risk use different horizons and data.</p>`],
      ['se-sv', '2. Stressed VaR and ES', 'The worst window', T`
<viz vizSv>
<table class="t"><thead><tr><th></th><th>Advantage</th><th>Disadvantage</th></tr></thead><tbody>
<tr><td>Stressed VaR / ES</td><td>capital does not depend on whether recent years were calm; reacts to the current portfolio</td><td>only as bad as the worst year in history; no story; cannot be backtested</td></tr>
</tbody></table>
<p>Basel 2.5 (2011) required VaR + stressed VaR at 99%; since the fundamental review of the trading book, stressed ES at 97.5% applies.</p>
<viz vizMix>`],
      ['se-rev', '3. Reverse stress tests', 'Starting from the end', T`
<viz vizRev>
<table class="t"><thead><tr><th>Regulatory test</th><th>For whom</th><th>What</th></tr></thead><tbody>
<tr><td>CCAR (USA)</td><td>large banks</td><td>scenarios of the Federal Reserve over nine quarters; the capital plan including dividends must hold; result determines the stress capital buffer</td></tr>
<tr><td>DFAST (USA)</td><td>wider group</td><td>similar, with a standard assumption on dividends</td></tr>
<tr><td>EBA (EU), Bank of England</td><td>large banks</td><td>baseline and adverse scenario over three to five years</td></tr>
</tbody></table>
<p>Example: a bank with 38 billion of capital to absorb losses asks which combination of recession and stock market crash would use it up. If the answer sounds plausible, action is needed.</p>`],
      ['se-gov', '4. Governance', 'Who asks, who checks, who acts', T`
<viz vizCase>
<table class="t"><thead><tr><th>Element</th><th>Content</th></tr></thead><tbody>
<tr><td>Policies and procedures</td><td>written: purpose, frequency, roles, documentation, how results are used; comprehensible for third parties</td></tr>
<tr><td>Validation</td><td>independent of the developers: conceptual soundness, data, comparison with other models, sensitivity to assumptions; also of external models</td></tr>
<tr><td>Independent review</td><td>covers the whole process, not only the formulas</td></tr>
<tr><td>Internal audit</td><td>examines whether all this really happens; does not do it itself</td></tr>
</tbody></table>
<h3>Basel principles for stress testing (2018)</h3>
<ol>
<li>Clear and formally adopted objectives.</li>
<li>Effective governance.</li>
<li>Used as a risk management tool and to inform decisions.</li>
<li>Captures material risks and applies sufficiently severe stress.</li>
<li>Adequate resources and organisation.</li>
<li>Accurate and sufficiently granular data and robust IT.</li>
<li>Models and methods fit for purpose.</li>
<li>Models, results and framework are challenged and regularly reviewed.</li>
<li>Practices and findings are communicated within and across jurisdictions.</li>
</ol>`],
      ['se-prac', 'In practice', 'From the scenario to the decision', T`
<ol class="steps">
<li><b>Collect worries</b><span class="who">chief risk officer</span><p>Interviews with department heads: what keeps you awake?</p></li>
<li><b>Write the story</b><span class="who">economist</span><p>“Energy price shock, stagflation, real estate correction”, eight core variables, twelve quarters.</p></li>
<li><b>Derive the rest</b><span class="who">quant</span><p>Regressions for 60 peripheral variables, corrected by experts.</p></li>
<li><b>Calculate</b><span class="who">departments</span><p>Loans, trading, interest income, liquidity, operational losses.</p></li>
<li><b>Bring together</b><span class="who">finance</span><p>Balance sheet, profit and loss, capital ratio per quarter.</p></li>
<li><b>Question</b><span class="who">independent review</span><p>Would new loans really be granted to that extent?</p></li>
<li><b>Discuss</b><span class="who">board</span><p>Lowest ratio 6.8%: too close to the limit.</p></li>
<li><b>Act</b><span class="who">board</span><p>Limit on commercial property loans lowered, dividend cut by a third.</p></li>
</ol>`],
    ],
    viz: { vizSc, vizSv, vizMix, vizRev, vizCase },
    qa: [
      ['Why do banks need stress tests in addition to VaR?', 'VaR relies on historical data and says nothing about extreme cases beyond its percentile. Stress tests look forward, can contain events that never happened, cover longer horizons and the whole institution, and tell a story that management understands. They show weaknesses and enable preparations: capital, limits, emergency plans. In return they are subjective and give no clear probability.', ['forward-looking', 'whole bank, story', 'subjective']],
      ['Compare stressed VaR/ES with the traditional measures.', 'Calculation is the same, but the changes in market variables come from a one-year period that would have been particularly bad for the current portfolio, instead of the most recent years. Hence capital does not fall in calm times. The disadvantage is that only past stress is considered, and that results cannot be checked by backtesting.', ['crisis window', 'no procyclicality', 'not testable']],
      ['Explain reverse stress testing and its value.', 'One starts from the result, for example failure of the bank, and looks for scenarios that would cause it, then judges their plausibility. This avoids the convenient choice of harmless scenarios and reveals hidden vulnerabilities and concentrations. Mathematically one looks for the most probable point on the failure boundary; in practice a preselection by experts is necessary because there are many variables.', ['from result to cause', 'hidden weaknesses', 'plausibility']],
      ['Describe the responsibilities of board, senior management and internal audit.', 'The board bears the final responsibility, approves the framework, must understand results and question them. Senior management establishes the programme, ensures resources, coordination and documentation, and reports to the board including weaknesses. Internal audit independently evaluates the entire process: qualifications, documentation, validation, implementation. It does not carry out stress tests itself.', ['approve, question', 'implement, report', 'independent check']],
      ['What difficulties arise when building enterprise-wide stress tests?', 'Few core variables must be translated into many peripheral ones although relations change in crises. Losses from loans, trading and operations have different horizons and models. Income, new business and countermeasures must be projected realistically, and knock-on effects through the behaviour of other banks included. In addition, data from different systems have to be brought together.', ['core to peripheral', 'different models and horizons', 'knock-on effects']],
    ],
    probs: [
      ['Capital ratio (4 points)', 'CET1 60, RWA 500 (billion). Scenario over three years: income before losses 18, loan losses 24, trading losses 6, dividends 6; RWA rise by 8%. Ratio before and after?', [
        ['Before', T`$$12.0\%$$`],
        ['Capital', T`$$60 + 18 - 24 - 6 - 6 = 42$$`],
        ['RWA', T`$$540$$`],
        ['Ratio', T`$$7.8\%$$`]]],
      ['Without dividends (2 points)', 'The same, but dividends are stopped. How much does this contribute?', [
        ['Ratio', T`$$48/540 = 8.9\%:\ +1.1\ \text{points}$$`]]],
      ['Integrating a scenario (4 points)', 'Historical losses (500 days): 18.4, 15.9, 13.1, 12.2, 11.4, 10.8. A stress scenario with a loss of 30 receives a probability of 0.5%. VaR 99%?', [
        ['Weight per day', T`$$0.995/500 = 0.199\%$$`],
        ['Cumulative', T`$$30: 0.5;\ 18.4: 0.699;\ 15.9: 0.898;\ 13.1: 1.097\%$$`],
        ['VaR', '13.1 instead of 11.4.']]],
      ['Reverse stress test (3 points)', 'Loss = 3.5 · Δu + 60 · Δs, failure at 38. Unemployment rises by 5 points: what fall in share prices leads to failure? And without a rise?', [
        ['With', T`$$\frac{38 - 17.5}{60} = 34.2\%$$`],
        ['Without', T`$$63.3\%$$`],
        ['Conclusion', 'The combination is the danger.']]],
      ['Stressed VaR (2 points)', 'VaR on current data 4 million, stressed VaR 11 million, both with a multiplier of 3 (Basel 2.5, ignoring averages). Charge?', [
        ['Charge', T`$$3\cdot 4 + 3\cdot 11 = 45\ \text{million}$$`]]],
    ],
    mcq: [
      ['A stress test differs from VaR mainly in that it:', ['looks at extreme scenarios that need not have a historical model', 'always gives a probability', 'covers only one day', 'uses only the normal distribution'], 0, 'It looks forward and asks about consequences. Probability remains open or is estimated subjectively.'],
      ['Reverse stress testing begins with:', ['the failure of the institution', 'a historical crisis', 'the current VaR', 'the scenario of the supervisor'], 0, 'From there one works backwards to the circumstances that would lead to it.'],
      ['Stressed VaR uses:', ['a one-year period of significant stress for the current portfolio', 'the last month', 'tomorrow’s forecast', 'the portfolio of 2008'], 0, 'Positions are today’s; only market changes come from the crisis.'],
      ['Which is a core variable in a macroeconomic scenario?', ['unemployment rate', 'the spread of a single issuer', 'card fraud in one city', 'the price of a specific option'], 0, 'Core variables are few and drive many others; the single spread would be derived from them.'],
      ['Responsibility for the stress testing framework ultimately lies with:', ['the board of directors', 'internal audit', 'the model developers', 'the regulator'], 0, 'Tasks may be delegated, responsibility may not.'],
      ['Internal audit should:', ['independently assess the stress testing process', 'carry out the stress tests', 'choose the scenarios', 'approve dividends'], 0, 'Whoever does the work cannot check it independently.'],
      ['Backtesting of stressed ES is not meaningful because:', ['it does not aim to describe current market conditions', 'data are secret', 'ES can never be calculated', 'it is always zero'], 0, 'It deliberately supposes a crisis; that losses are usually smaller is no proof of a mistake.'],
      ['A knock-on effect is:', ['a reduction in lending by all banks that deepens the recession', 'a decline in one variable only', 'a calculation error', 'a type of insurance'], 0, 'The reactions of institutions to the first shock cause a second one.'],
      ['Under CCAR the Federal Reserve examines whether:', ['capital plans hold even under stress', 'profits are maximal', 'VaR is exceeded', 'all loans are secured'], 0, 'This includes intended dividends and share buybacks.'],
      ['A historical scenario is moderate in its effect today. It is sensible to:', ['scale it up', 'delete it', 'declare the bank safe', 'use it only for shares'], 0, 'For instance one doubles all changes of a small crisis. However, relations need not be proportional.'],
      ['A scenario with a severe recession in which house prices rise strongly violates the requirement of:', ['consistency', 'severity', 'documentation', 'confidentiality'], 0, 'A story whose parts do not fit leads to meaningless results.'],
      ['If a stress scenario is given a probability of 1.2%, larger than 1 − 99%, and has the greatest loss, VaR at 99% becomes:', ['the loss of the stress scenario', 'unchanged', 'zero', 'the average'], 0, 'It alone already exceeds the 1% tail. The choice of the subjective probability therefore decides everything.'],
    ],
    sum: {
      formulas: [['ratio', T`$\frac{CET1_0+\text{income}-\text{losses}-\text{div.}}{RWA_{stress}}$`, ''], ['integration', T`$\frac{1-p}{n}$`, 'weight per historical day'], ['Basel 2.5', T`$k\,VaR+k_s\,sVaR$`, 'today: stressed ES'], ['reverse', 'failure → scenario', 'most probable path']],
      mistakes: [['Severe = improbable = unimportant.', 'Precisely that was the mistake of 2007.'], ['Keep RWA constant.', 'They rise under stress.'], ['Stress each department separately.', 'One scenario for all.'], ['A test without consequences.', 'It must influence decisions.']],
      terms: [['CCAR', 'annual capital test of the Fed'], ['peripheral variable', 'derived from core variables'], ['stress capital buffer', 'capital add-on from the stress test'], ['granular', 'finely divided'], ['effective challenge', 'critical questioning by independent experts']],
      goals: [['Rationale, scenarios, model building', '<a href="#se-sc">Part 1</a>, T1, T5, P1, P2'], ['Stressed VaR and ES, relation to other measures', '<a href="#se-sv">Part 2</a>, T2, P3, P5'], ['Reverse and regulatory stress testing', '<a href="#se-rev">Part 3</a>, T3, P4'], ['Governance, validation, Basel principles', '<a href="#se-gov">Part 4</a>, T4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/operational">Operational Risk</a>. Next: <a href="#/frm1vrm/discounting">Pricing Conventions, Discounting and Arbitrage</a>.',
    },
    defs: { CET1: ['Common equity tier 1 capital', ''], RWA: ['Risk-weighted assets', ''], p: ['Probability of the stress scenario', ''], n: ['Number of historical scenarios', ''] },
    symbols: [['CET1_0', 'CET1'], ['RWA_{stress}', 'RWA'], ['p', 'p'], ['n', 'n']],
    terms: [['EBA', 'European Banking Authority.'], ['stagflation', 'Stagnating economy with high inflation.'], ['jurisdictions', 'Areas with their own law and supervision.']],
  });
})();
