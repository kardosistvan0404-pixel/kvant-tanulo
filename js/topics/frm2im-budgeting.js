/* FRM Part II · Risk Management and Investment Management · VaR and Risk Budgeting in Investment Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTyp(root) {
    caseLab(root, 'Which risk of the pension fund?', 'Six terms that are often confused.', [
      ['Manager A deviates from the share index by 4 points.', 0, 'Active management risk', 'Against the benchmark of the mandate.'],
      ['Shares fall by 30%; the fund holds 60% as decided by the board.', 1, 'Policy-mix risk', 'Follows from strategic allocation; the largest part.'],
      ['Interest rates fall; liabilities rise faster than assets.', 2, 'Funding (surplus) risk', 'Difference between assets and liabilities.'],
      ['The company must pay additional contributions during a recession.', 3, 'Sponsor risk', 'Cash flow and economic risk of the company.'],
    ], ['Active management', 'Policy mix', 'Funding', 'Sponsor']);
  }

  function vizSur(root) {
    const f = frame(root, 'Funding risk', 'Pension fund, one year. Assets: shares 60%, bonds the rest. Liabilities fall with rising rates.');
    const A = slider(f.ctr, { label: 'Assets (million)', min: 50, max: 200, step: 5, value: 100, format: n0 }, upd);
    const L = slider(f.ctr, { label: 'Liabilities (million)', min: 50, max: 200, step: 5, value: 90, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Share weight', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Duration of bonds', min: 0, max: 20, step: 1, value: 5, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Duration of liabilities', min: 0, max: 20, step: 1, value: 14, format: n0 }, upd);
    function upd() {
      const sr = 0.01, ss = 0.17, eA = A.value * (0.07 * w.value + 0.04 * (1 - w.value)), eL = L.value * 0.04, m = eA - eL, x = A.value * w.value * ss, y = (A.value * (1 - w.value) * d.value - L.value * l.value) * sr, sA = Math.sqrt(x * x + (A.value * (1 - w.value) * d.value * sr) ** 2), s = Math.sqrt(x * x + y * y), S = A.value - L.value, pr = normCdf((0 - S - m) / Math.max(s, 1e-6));
      f.plot.innerHTML = bars([{ label: 'Volatility of assets', off: 0, w: Math.min(100, 100 * sA / 40), color: C1, text: n1(sA) }, { label: 'Volatility of surplus', off: 0, w: Math.min(100, 100 * s / 40), color: C2, text: n1(s) }, { label: 'Probability of deficit', off: 0, w: 100 * pr, color: C4, text: p0(pr) }]);
      f.out.innerHTML = `<span>Surplus today <b>${s0(S)}</b></span><span>Surplus at risk (99%, vs expected) <b>${n1(2.326 * s)}</b></span><span>Worst case: ${s1(S + m - 2.326 * s)}</span>`;
      explain(f.calc, [['Interest rate part:', T`(${F(A.value * (1 - w.value), 0)}\cdot ${d.value} - ${L.value}\cdot ${l.value})\cdot 1\% = ${F(y, 1)}`], ['Both together:', T`\sqrt{${F(x, 1)}^2 + ${F(Math.abs(y), 1)}^2} = ${F(s, 1)}`], ['Share volatility of 17%, rates 1 point; both uncorrelated. A fund entirely in cash has no asset risk and nevertheless a large funding risk.', null]]);
    }
    upd();
  }

  function vizBud(root) {
    const f = frame(root, 'Risk budget across asset classes', 'Fund of 1,000 million, target volatility 10%, 95%. Classes: shares 15%, bonds 7%, alternatives 12%.');
    const a = slider(f.ctr, { label: 'Shares', min: 0, max: 1, step: 0.01, value: 0.5, format: p0 }, upd), b = slider(f.ctr, { label: 'Bonds', min: 0, max: 1, step: 0.01, value: 0.35, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of all pairs', min: -0.2, max: 1, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const w = [a.value, b.value, 1 - a.value - b.value], s = [0.15, 0.07, 0.12], V = w.map((x, i) => 1.645 * 1000 * Math.abs(x) * s[i]); let t = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) t += w[i] * w[j] * s[i] * s[j] * (i === j ? 1 : r.value); const P0 = 1645 * Math.sqrt(Math.max(0, t)), S = V.reduce((x, y) => x + y, 0), m = Math.max(...V, 1);
      f.plot.innerHTML = bars(['Shares', 'Bonds', 'Alternatives'].map((n, i) => ({ label: `${n} ${n0(1000 * w[i]).replace('-', '−')} million`, off: 0, w: 100 * V[i] / m, color: [C1, C4, C2][i], text: `VaR ${n1(V[i])}` })));
      f.out.innerHTML = `<span>Sum of budgets <b>${n0(S)}</b></span><span>VaR of the fund <b>${n0(P0)}</b> against a budget of 165</span><span>${P0 > 165 ? '<b>Exceeded</b>' : 'Within'}</span>`;
      explain(f.calc, [['Shares:', T`1.645\cdot ${F(1000 * w[0], 0)}\cdot 15\% = ${F(V[0], 1)}`], ['Budgets may together exceed the total: diversification pays the difference of ' + n0(S - P0) + '.', null]]);
    }
    upd();
  }

  function vizMan(root) {
    const f = frame(root, 'Risk budget across active managers', 'Total tracking error of 4% to be distributed; managers are independent of each other.');
    const S = [['Manager 1', 0.6, 0.06], ['Manager 2', 0.4, 0.05], ['Manager 3', 0.2, 0.04]], x = S.map(s => slider(f.ctr, { label: `${s[0]}: information ratio`, min: 0, max: 1.5, step: 0.05, value: s[1], format: n2 }, upd)), T0 = slider(f.ctr, { label: 'Total tracking error', min: 0.005, max: 0.06, step: 0.0025, value: 0.04, format: p2 }, upd);
    function upd() {
      const I = x.map(s => s.value), P0 = Math.sqrt(I.reduce((a, b) => a + b * b, 0)), w = I.map((q, i) => P0 > 0 ? q * T0.value / (P0 * S[i][2]) : 0), c = 1 - w.reduce((a, b) => a + b, 0);
      f.plot.innerHTML = table(['', 'IR', 'Tracking error', 'Weight', 'Risk contributed', 'Expected excess return'], S.map((s, i) => [s[0], n2(I[i]), p1(s[2]), p0(w[i]), p2(w[i] * s[2]), p2(w[i] * s[2] * I[i])]).concat([['Index fund (or leverage)', '–', '0', p0(c).replace('-', '−'), '0', '0'], ['Total', n2(P0), p1(P0 > 0 ? T0.value : 0), '100%', '', p2(P0 * (P0 > 0 ? T0.value : 0))]]), [4]);
      f.out.innerHTML = `<span>Combined IR <b>${n2(P0)}</b></span><span>Excess return <b>${p2(P0 * T0.value)}</b></span>`;
      explain(f.calc, [['', T`IR_P = \sqrt{${I.map(q => F(q, 2) + '^2').join(' + ')}} = ${F(P0, 2)}`], P0 > 0 ? ['Manager 1:', T`w_1 = \frac{${F(I[0], 2)}}{${F(P0, 2)}}\cdot\frac{${P(T0.value, 2)}}{6\%} = ${P(w[0], 0)}`] : ['Without skill everything goes into the index fund.', null]]);
    }
    upd();
  }

  function vizMon(root) {
    caseLab(root, 'VaR of a manager jumps. Why?', 'What should be done?', [
      ['The manager doubled one position.', 0, 'Manager takes more risk', 'Talk; check against the mandate and limit.'],
      ['Three managers independently bought the same telecom shares.', 1, 'Different managers, same bets', 'Visible only at the level of the whole fund.'],
      ['Volatility of all markets has doubled; positions are unchanged.', 2, 'More volatile markets', 'Decide whether to accept or reduce; forced sales at the bottom are dangerous.'],
      ['A custodian’s data feed was wrong.', 3, 'Data error', 'Always examine first.'],
    ], ['Manager', 'Same bets', 'Market', 'Data']);
  }

  KT.chapter({
    id: 'frm2im/budgeting', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 6',
    title: 'VaR and Risk Budgeting in Investment Management',
    lead: 'A teachers’ pension fund with 60 billion asked in the 1990s: what may we lose in the worst of 100 years? The answer was 20 billion, and the board was not shocked but relieved. For the first time there was a number that could be divided: so much for shares, so much for bonds, so much for managers. Risk had become a budget, like money.',
    tex: T`\htmlClass{c-prem}{\text{risk budget}} = \alpha\cdot\htmlClass{c-beta}{\sigma_P}\cdot W`,
    legend: [['c-prem', 'maximum VaR'], ['c-beta', 'target volatility']],
    story: [
      ['bu-typ', '<rect x="14" y="10" width="92" height="44" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 10 V54 M14 32 H106" stroke="currentColor" stroke-width="4"/><rect x="62" y="34" width="42" height="18" fill="var(--hero-accent)"/>', 'Risk types', 'Absolute, relative, funding'],
      ['bu-hf', '<path d="M12 50 C30 50 34 20 52 20 C70 20 66 44 84 44 C96 44 100 30 108 14" fill="none" stroke="currentColor" stroke-width="6"/><path d="M20 10 L36 26 M36 10 L20 26" stroke="var(--hero-accent)" stroke-width="6"/>', 'Hedge funds', 'Old prices, little insight'],
      ['bu-bud', '<circle cx="60" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 32 V7 A25 25 0 0 1 83 42 Z" fill="var(--hero-accent)"/>', 'Budgets', 'Distribute risk, not money'],
      ['bu-gui', '<path d="M24 6 H82 L98 20 V58 H24 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 28 H84 M36 38 H84 M36 48 H64" stroke="var(--hero-accent)" stroke-width="5"/>', 'Guidelines', 'One measure for all'],
    ],
    secs: [
      ['bu-theory', '0. Theory', 'Sell side and buy side', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Buy side</b><p>Investors: pension funds, insurers, funds.</p></div>
<div><b>Policy mix</b><p>Long-term allocation decided by the board.</p></div>
<div><b>Tracking error</b><p>Volatility of deviation from the benchmark.</p></div>
<div><b>Surplus</b><p>Assets minus liabilities.</p></div>
<div><b>Risk budgeting</b><p>Distributing a total risk to classes, managers and positions.</p></div>
<div><b>Custodian</b><p>Bank keeping the securities.</p></div>
<div><b>Position-based risk</b><p>Calculated from today’s holdings, not past returns.</p></div>
<div><b>Style drift</b><p>Manager gradually leaves the agreed style.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1994 and 1995 US public funds lost money through interest rate derivatives nobody on the board had known about: Orange County 1.6 billion, Wisconsin’s investment board 95 million. The latter sum was small, the embarrassment great. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: risk is the scarce resource</h3>
<p>Money can be moved from class to class. What limits you is how much loss you can bear. So you distribute this first, and only then the euros.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risk can be forecast.</b> Volatilities and correlations are approximately stable for the horizon.</p>
<p><b>2. Active risks are nearly independent.</b> If managers buy the same thing, the calculation collapses.</p>
<p><b>3. Skill is known.</b> Information ratios are estimates with huge errors.</p>
</div>
<table class="t"><thead><tr><th></th><th>Trading (sell side)</th><th>Investment (buy side)</th></tr></thead><tbody>
<tr><td>Horizon</td><td>days</td><td>months, years</td></tr>
<tr><td>Turnover</td><td>fast</td><td>slow</td></tr>
<tr><td>Leverage</td><td>high</td><td>low</td></tr>
<tr><td>Risk measures</td><td>VaR, stress tests</td><td>asset allocation, tracking error</td></tr>
<tr><td>Controls</td><td>position limits, VaR limits, stop-loss</td><td>diversification, benchmarks, guidelines</td></tr>
</tbody></table>`],
      ['bu-typ', '1. Risk types', 'Absolute, relative, funding', T`
<viz vizTyp>
<p>The investment process of large investors has two stages: a consultant and the board determine the policy mix, then managers are selected for each class. VaR covers both: policy mix usually accounts for over 90% of the risk of a large pension fund.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Absolute</span>$$VaR = \alpha\,\sigma_P\,W$$</div>
<div class="fcard"><span class="flabel">Relative</span>$$VaR = \alpha\,\omega\,W$$</div>
<div class="fcard"><span class="flabel">Funding</span>$$\Delta S = \Delta A-\Delta L$$</div>
<div class="fcard"><span class="flabel">Return on surplus</span>$$R_S=R_A-R_L\frac{L}{A}$$</div>
</div>
<viz vizSur>
<p>Immunisation (investing with the duration of liabilities) minimises funding risk, but gives up additional return. Sponsor risk: changes in contributions (cash flow risk) and in economic earnings of the company as a whole (economic risk): an airline should not hold airline shares in its pension fund.</p>
<p>Policy-mix VaR and active VaR do not add up to total VaR: they are nearly uncorrelated.</p>`],
      ['bu-hf', '2. Hedge funds', 'Old prices, little insight', T`
<table class="t"><thead><tr><th>Problem</th><th>Consequence for risk measurement</th></tr></thead><tbody>
<tr><td>Leverage, high turnover</td><td>resemble trading desks: position-based VaR would be necessary</td></tr>
<tr><td>Illiquid holdings with stale prices</td><td>volatility and correlation with shares understated; correction by adding betas on delayed market returns or √T with autocorrelation</td></tr>
<tr><td>Lack of transparency</td><td>no positions, sometimes on a delayed or aggregated basis</td></tr>
<tr><td>Nonlinear strategies</td><td>rare large losses</td></tr>
</tbody></table>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Volatility for two periods with autocorrelation ρ</span>$$\sigma_{2} = \sigma_1\sqrt{2(1+\rho)}$$</div></div>
<p>A solution to transparency: independent service companies receive the positions and pass on risk figures only. More: <a href="#/frm2im/hedgefunds">Hedge funds</a>.</p>`],
      ['bu-bud', '3. Budgets', 'Distribute risk, not money', T`
<h3>Step 1: classes</h3>
<viz vizBud>
<h3>Step 2: managers</h3>
<viz vizMan>
<div class="fgrid">
<div class="fcard"><span class="flabel">Optimal weights</span>$$x_i\,\omega_i = \frac{IR_i}{IR_P}\,\omega_P$$</div>
<div class="fcard"><span class="flabel">Combined</span>$$IR_P = \sqrt{\textstyle\sum_i IR_i^2}$$</div>
</div>
<p>Weight is proportional to information ratio and inversely to tracking error. The remainder goes to the index fund (tracking error zero).</p>
<deal dealBud>`],
      ['bu-gui', '4. Guidelines', 'One measure for all', T`
<viz vizMon>
<p>Uses of VaR on the buy side:</p>
<ol><li><b>Compliance</b>: centralised at the custodian; discovers unauthorised trades (rogue traders) as well as gradual changes.</li><li><b>Monitoring</b>: looking forward, based on today’s holdings; market bubble or manager?</li><li><b>Designing guidelines</b>: replaces lists of prohibited instruments, which are evaded by structured products, with a limit on risk: “tracking error at most 4%”.</li><li><b>Investment process</b>: marginal risk of new positions; comparison of proposals.</li></ol>
<p>Weaknesses: VaR does not say how bad things get beyond it; liquidity and credit risks have to be added; and in a crisis everybody with the same limit sells at once.</p>
<p>Who does it? Large funds themselves; others through global custodians, who hold all positions anyway.</p>`],
      ['bu-prac', 'In practice', 'A pension fund’s risk budget', T`
<ol class="steps">
<li><b>Tolerance</b><span class="who">board</span><p>Surplus loss of at most 12% of assets in one of 20 years.</p></li>
<li><b>Policy mix</b><span class="who">consultant</span><p>Uses 11% of it.</p></li>
<li><b>Active</b><span class="who">board</span><p>Tracking error of 1.5% in total: hardly raises the sum.</p></li>
<li><b>Managers</b><span class="who">CIO</span><p>Three with estimated IR of 0.6, 0.4, 0.2.</p></li>
<li><b>Shrink</b><span class="who">quant</span><p>IR halved because of estimation error.</p></li>
<li><b>Mandates</b><span class="who">legal</span><p>Tracking error and VaR limits instead of a list of prohibitions.</p></li>
<li><b>Daily</b><span class="who">custodian</span><p>Position-based VaR for each and in total.</p></li>
<li><b>Quarterly</b><span class="who">board</span><p>Used, not used: is there still a reason for the manager who hardly deviates?</p></li>
</ol>`],
    ],
    deals: { dealBud: { w: 740, h: 270, aria: 'Risk budget from the board to managers', nodes: { B: { x: 105, y: 135, label: 'Board', sub: 'total risk', kind: 'bank', w: 130 }, P: { x: 330, y: 60, label: 'Policy mix', sub: 'over 90% of risk', kind: 'me', w: 150 }, A: { x: 330, y: 210, label: 'Active risk', sub: 'tracking error 1.5%', kind: 'me', w: 160 }, C: { x: 620, y: 40, label: 'Index funds', kind: 'mkt', w: 140 }, M: { x: 620, y: 150, label: 'Manager 1, 2, 3', sub: 'by information ratio', kind: 'mkt', w: 170 }, G: { x: 620, y: 230, label: 'Tactical changes', kind: 'mkt', w: 150 } }, edges: [{ from: 'B', to: 'P', label: '', color: 'c1' }, { from: 'B', to: 'A', label: '', color: 'c2' }, { from: 'P', to: 'C', label: '', color: 'c1' }, { from: 'A', to: 'M', label: '', color: 'c2' }, { from: 'A', to: 'G', label: '', color: 'c2' }], caption: 'Since both parts are nearly uncorrelated, active risk adds little to the total: √(11² + 1.5²) = 11.1.' } },
    viz: { vizTyp, vizSur, vizBud, vizMan, vizMon },
    qa: [
      ['Define risk budgeting and describe the process.', 'Risk budgeting determines the total risk an investor can bear, distributes it to asset classes, managers and positions, and monitors its use. It starts from tolerance expressed as VaR or volatility, converts it by means of class risks and correlations into weights, and allocates active risk to managers according to their information ratios.', ['total', 'classes', 'managers', 'monitoring']],
      ['How do horizon, turnover and leverage influence risk management?', 'Banks’ trading books have short horizons, high turnover and leverage; so daily, position-based VaR and stop-loss limits are necessary. Traditional investors have long horizons, low turnover and little leverage and rely on allocation, benchmarks and tracking error. Hedge funds resemble banks. The more active and leveraged, the more forward-looking measures are needed.', ['comparison', 'conclusion']],
      ['Distinguish absolute, relative, policy-mix, active, funding and sponsor risk.', 'Absolute risk is loss in money; relative risk loss against a benchmark. Policy-mix risk stems from strategic allocation, active risk from managers’ deviations. Funding risk is a decline in surplus of assets over liabilities. Sponsor risk is the effect on the company’s contributions and overall earnings.', ['six terms']],
      ['What are the challenges with hedge funds?', 'Leverage, rapid turnover and nonlinear strategies require position data that funds rarely provide. Illiquid holdings lead to stale prices, so volatility and betas are understated, and must be corrected for autocorrelation. Independent risk aggregators can report risk without revealing positions.', ['transparency', 'illiquidity', 'correction']],
      ['How can VaR improve monitoring and guidelines?', 'It is forward-looking and comparable across classes; it reveals increases due to managers, common bets or markets, and helps detect unauthorised positions. Guidelines based on risk limits are more robust than lists of instruments, which can be evaded. Marginal and component VaR support decisions. Its limits have to be supplemented by stress tests.', ['causes of change', 'limits instead of lists', 'supplement']],
    ],
    probs: [
      ['Risk budget (3 points)', 'Fund of 1,000 million, target volatility 10%, 95%. Budget? Individual VaR with shares 500 (15%), bonds 350 (7%), alternatives 150 (12%)? Sum?', [
        ['Budget', T`$$164.5$$`],
        ['VaRs', T`$$123.4;\ 40.3;\ 29.6$$`],
        ['Sum', T`$$193.3$$`]]],
      ['Managers (4 points)', 'IR 0.6, 0.4, 0.2; tracking errors 6, 5, 4%; total 4%. Combined IR, weights, excess return?', [
        ['IR', T`$$\sqrt{0.56} = 0.748$$`],
        ['Weights', T`$$53\%;\ 43\%;\ 27\%$$`],
        ['Index', T`$$-23\%:\ \text{leverage necessary, or a lower target}$$`],
        ['Excess return', T`$$2.99\%$$`]]],
      ['Surplus (3 points)', 'Assets 100, liabilities 90; expected returns 7 and 4%; surplus volatility 14.5. Expected surplus and 99% worst case?', [
        ['Expected', T`$$107 - 93.6 = 13.4$$`],
        ['Worst case', T`$$13.4 - 33.7 = -20.3$$`]]],
      ['Autocorrelation (3 points)', 'Hedge fund: monthly volatility 2%, autocorrelation 0.3. Two-month volatility? Without correction?', [
        ['Corrected', T`$$2\%\sqrt{2.6} = 3.22\%$$`],
        ['Uncorrected', T`$$2.83\%$$`]]],
      ['Total risk (2 points)', 'Policy mix volatility 11%, active 1.5%, uncorrelated. Total? With correlation 0.5?', [
        ['0', T`$$11.10\%$$`],
        ['0.5', T`$$\sqrt{121 + 2.25 + 16.5} = 11.82\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Pension fund Marten: assets 800 million, liabilities 760 (duration 15), 55% shares, 45% bonds with duration of 4. Three share managers each have tracking errors of 5%; the custodian finds that all are overweight in the same ten technology shares. The guideline prohibits “derivatives”; one manager therefore holds structured notes with leverage. A hedge fund reports a volatility of 5% and autocorrelation of 0.5.</p>',
    mcq: [
      ['Case: the largest hidden risk is:', ['funding risk through the duration gap between assets and liabilities', 'exchange rates', 'custody', 'fees'], 0, 'Bonds 360 × 4 versus liabilities 760 × 15.'],
      ['Case: if rates fall by one point, the surplus changes by about:', ['−100 million', '+100 million', '−14 million', '0'], 0, '+14.4 on bonds, +114 on liabilities.'],
      ['Case: the managers’ common overweight means:', ['their active risks are correlated and add up', 'better diversification', 'no active risk', 'higher information ratio'], 0, 'With independence, three times a third would give 2.9%; with equal bets 5%.'],
      ['Case: which guideline would have prevented the notes?', ['Limit on VaR or tracking error', 'Longer list of prohibited names', 'Ban on hedge funds', 'Quarterly report'], 0, 'Risk limits capture substance, not form.'],
      ['Case: the hedge fund’s annualised risk is probably:', ['higher than reported', 'lower', 'exactly 5%', 'zero'], 0, 'Positive autocorrelation indicates smoothed prices.'],
      ['Policy-mix risk stems from:', ['strategic asset allocation', 'individual managers’ share selection', 'settlement errors', 'contributions of the sponsor'], 0, 'It makes up most of the total.'],
      ['Optimal weight of an active manager rises with:', ['information ratio, and falls with tracking error', 'tracking error only', 'fee', 'age'], 0, 'x·ω is proportional to IR.'],
      ['Two independent managers with IR 0.3 and 0.4 together achieve:', ['0.5', '0.7', '0.35', '0.12'], 0, 'Root of the sum of squares.'],
      ['Sum of individual risk budgets of classes is usually:', ['higher than the total budget, because of diversification', 'equal', 'lower', 'zero'], 0, 'Only with perfect correlation would it be equal.'],
      ['Position-based risk measures compared with historical tracking error:', ['react immediately to changes in the portfolio', 'are always lower', 'need no data', 'apply only to bonds'], 0, 'Past returns describe the portfolio of yesterday.'],
      ['Sponsor risk is increased if the fund:', ['invests in the industry of its own company', 'holds long bonds', 'uses index funds', 'has a surplus'], 0, 'Losses then coincide with weak earnings of the sponsor.'],
      ['An investor with cash only and long-dated liabilities has:', ['no asset risk but high funding risk', 'no risk', 'high absolute risk', 'high active risk only'], 0, 'If rates fall, liabilities rise without a counterpart.'],
    ],
    sum: {
      formulas: [['budget', T`$\alpha\sigma_PW$`, ''], ['surplus', T`$\Delta S=\Delta A-\Delta L$`, ''], ['managers', T`$x_i\omega_i=\frac{IR_i}{IR_P}\omega_P$`, ''], ['combined IR', T`$\sqrt{\sum IR_i^2}$`, 'independent']],
      mistakes: [['Assets safe = fund safe.', 'Liabilities.'], ['Budgets add up.', 'Diversification.'], ['Prohibited = prevented.', 'Structured products.'], ['Three managers = diversified.', 'Same bets?']],
      terms: [['consultant', 'adviser to institutional investors'], ['rogue trader', 'trader exceeding authority'], ['defined benefit', 'pension promised in amount'], ['stale prices', 'outdated prices'], ['immunisation', 'matching durations']],
      goals: [['Process, impact of horizon', '<a href="#bu-theory">Theory</a>, T1, T2'], ['Hedge funds', '<a href="#bu-hf">Part 2</a>, T4, P4'], ['Risk types', '<a href="#bu-typ">Part 1</a>, T3, P3, P5'], ['Budgets', '<a href="#bu-bud">Part 3</a>, P1, P2'], ['Compliance, guidelines', '<a href="#bu-gui">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2im/analytical">Portfolio Risk: Analytical Methods</a>. Next: <a href="#/frm2im/monitoring">Risk Monitoring and Performance Measurement</a>.',
    },
    defs: { a: ['Standard deviations for the confidence level', ''], s: ['Volatility of the fund', ''], W: ['Value of the fund', ''], o: ['Tracking error', ''], S: ['Surplus: assets minus liabilities', ''], A: ['Assets', ''], L: ['Liabilities', ''], R: ['Return on surplus, assets or liabilities', ''], x: ['Weight of manager i', ''], I: ['Information ratio', ''], r: ['Autocorrelation', ''] },
    symbols: [['\\omega_i', 'o'], ['\\omega_P', 'o'], ['\\omega', 'o'], ['IR_i', 'I'], ['IR_P', 'I'], ['\\sigma_P', 's'], ['\\sigma_{2}', 's'], ['\\sigma_1', 's'], ['\\Delta S', 'S'], ['\\Delta A', 'A'], ['\\Delta L', 'L'], ['R_S', 'R'], ['R_A', 'R'], ['R_L', 'R'], ['x_i', 'x'], ['\\alpha', 'a'], ['\\rho', 'r'], ['W', 'W'], ['A', 'A'], ['L', 'L']],
    terms: [['stop-loss', 'Order to close a position after a given loss.'], ['structured notes', 'Bonds with built-in derivatives.'], ['benchmark', 'Portfolio used for comparison.']],
  });
})();
