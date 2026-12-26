/* FRM Part II · Current Issues · Geopolitical Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizIdx(root) {
    const f = frame(root, 'Measuring by newspapers', 'Index: share of articles about war, threats, terror (normal = 100). Illustrative series.');
    const h = slider(f.ctr, { label: 'Size of the event', min: 0, max: 500, step: 10, value: 250, format: n0 }, upd), d = slider(f.ctr, { label: 'Half-life of attention (months)', min: 1, max: 24, step: 1, value: 4, format: n0 }, upd), b = slider(f.ctr, { label: 'Permanent increase', min: 0, max: 100, step: 5, value: 20, format: n0 }, upd); let sd = 3; button(f, 'New noise', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), D = Array.from({ length: 73 }, (_, t) => [t - 24, 100 + 12 * normal(R) + (t >= 24 ? b.value + (h.value - b.value > 0 ? h.value - b.value : 0) * 0.5 ** ((t - 24) / d.value) : 0)]);
      draw(f.plot, { height: 190, x: { domain: [-24, 48], label: 'Months from the event', format: n0 }, y: { domain: [0, Math.max(200, ...D.map(q => q[1])) * 1.05], label: 'Index', format: n0 }, series: [{ type: 'line', data: D, color: C1, width: 2.5 }, { type: 'hline', value: 100, color: MUTED }] });
      const T0 = Math.max(h.value, b.value), k = T0 > 0 ? Math.max(0, d.value * Math.log2(Math.max(1, T0 - b.value) / Math.max(1, 0.1 * T0))) : 0;
      f.out.innerHTML = `<span>Peak about ${n0(100 + T0)}</span><span>After 12 months: ${n0(100 + b.value + Math.max(0, T0 - b.value) * 0.5 ** (12 / d.value))}</span><span>90% of the temporary part gone after ${n0(d.value * Math.log2(10))} months</span>`;
      explain(f.calc, [['', T`G_t = 100 + ${b.value} + ${F(Math.max(0, T0 - b.value), 0)}\cdot 0.5^{t/${d.value}}`], ['Attention fades faster than consequences: trade routes, defence expenditure and sanctions remain when the newspaper has changed the subject.', null]]);
    }
    upd();
  }

  function vizPx(root) {
    const f = frame(root, 'Two channels in one price', 'Share value as a perpetuity: expected cash flow and risk premium change.');
    const c = slider(f.ctr, { label: 'Permanent loss of cash flow', min: 0, max: 0.3, step: 0.005, value: 0.02, format: p1 }, upd), q = slider(f.ctr, { label: 'Rise in risk premium (basis points)', min: 0, max: 200, step: 5, value: 20, format: n0 }, upd), k = slider(f.ctr, { label: 'Months until the premium has halved', min: 1, max: 24, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const v = (cc, dq) => (1 - cc) * 0.05 / (0.05 + dq / 1e4 * 0.35), P0 = linspace(-3, 24, 81).map(t => [t, t < 0 ? 100 : 100 * v(c.value, q.value * 0.5 ** (t / k.value))]), z = 100 * v(c.value, q.value), e = 100 * (1 - c.value);
      draw(f.plot, { height: 190, x: { domain: [-3, 24], label: 'Months', format: n0 }, y: { domain: [Math.min(94, z - 2), 101], label: 'Price', format: n0 }, series: [{ type: 'line', data: P0, color: C1, width: 3 }, { type: 'hline', value: e, color: C2 }] });
      f.out.innerHTML = `<span>First reaction <b>${h1(z / 100 - 1)}</b></span><span>Permanent <b>${h1(-c.value)}</b></span><span>Returns when tension eases: ${p1((e - z) / 100)}</span>`;
      explain(f.calc, [['', T`P = \frac{(1-${F(c.value, 3)})\,D}{r-g+\Delta q}`], ['Dividend yield of 5%; 35% of the increased premium is treated as long-term. The market reacts faster than the economy, because the premium jumps immediately.', null]]);
    }
    upd();
  }

  function vizCds(root) {
    const f = frame(root, 'What does a CDS jump say?', 'IMF averages after a conflict: advanced economies about +40, emerging ones about +180 basis points.');
    const a = slider(f.ctr, { label: 'Increase in spread (basis points)', min: 0, max: 1000, step: 10, value: 180, format: n0 }, upd), r = slider(f.ctr, { label: 'Recovery', min: 0.1, max: 0.7, step: 0.05, value: 0.4, format: p0 }, upd), t0 = slider(f.ctr, { label: 'Years', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const g = s => 1 - Math.exp(-s / 1e4 / (1 - r.value) * t0.value);
      f.plot.innerHTML = bars([{ label: 'Advanced (+40)', off: 0, w: 100 * g(40), color: MUTED, text: p1(g(40)) }, { label: 'Emerging (+180)', off: 0, w: 100 * g(180), color: MUTED, text: p1(g(180)) }, { label: `Yours (+${n0(a.value)})`, off: 0, w: 100 * g(a.value), color: C2, text: p1(g(a.value)) }]);
      f.out.innerHTML = `<span>Additional default intensity <b>${p2(a.value / 1e4 / (1 - r.value))}</b> a year</span><span>Additional probability in ${t0.value} years: <b>${p1(g(a.value))}</b> (risk-neutral)</span>`;
      explain(f.calc, [['', T`\Delta\lambda = \frac{\Delta s}{1-R} = \frac{${P(a.value / 1e4, 2)}}{${F(1 - r.value, 2)}};\quad 1 - e^{-${F(a.value / 1e4 / (1 - r.value) * t0.value, 3)}} = ${P(g(a.value), 1)}`], ['Risk-neutral: contains the premium for fear. The actual probability is lower.', null]]);
    }
    upd();
  }

  function vizPort(root) {
    const f = frame(root, 'Portfolio in a geopolitical scenario', 'Weights: advanced shares, emerging shares, emerging bonds (spread duration 6).');
    const a = slider(f.ctr, { label: 'Advanced shares', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd), b = slider(f.ctr, { label: 'Emerging shares', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd), x = slider(f.ctr, { label: 'Severity (1 = IMF average)', min: 0.5, max: 8, step: 0.5, value: 1, format: n1 }, upd);
    function upd() {
      const B = Math.min(b.value, 1 - a.value), W = [a.value, B, 1 - a.value - B], S = [-0.03, -0.05, -0.072].map(s => s * x.value), C = W.map((w, i) => w * S[i]), t0 = C.reduce((p, q) => p + q, 0), M = Math.max(1e-9, ...C.map(c => -c));
      f.plot.innerHTML = bars(['Advanced shares', 'Emerging shares', 'Emerging bonds'].map((n, i) => ({ label: `${n} (${p0(W[i])})`, off: 0, w: 100 * -C[i] / M, color: [C1, C2, C4][i], text: h2(C[i]) })));
      f.out.innerHTML = `<span>Portfolio <b>${h2(t0)}</b></span><span>Bonds: ${p0(W[2])} of money, ${t0 < 0 ? p0(C[2] / t0) : '–'} of loss</span>`;
      explain(f.calc, [['', T`${F(W[0], 2)}\cdot(${P(S[0], 1)}) + ${F(W[1], 2)}\cdot(${P(S[1], 1)}) + ${F(W[2], 2)}\cdot(-6)\cdot ${P(0.012 * x.value, 1)} = ${P(t0, 2)}`], ['Averages conceal extremes: Russian securities could not be sold at any price in 2022. For this no factor suffices; set the position to zero.', null]]);
    }
    upd();
  }

  function vizCh(root) {
    caseLab(root, 'Which channel?', 'Economy, market sentiment or finance?', [
      ['Tariffs make parts from abroad more expensive; margins of carmakers fall.', 0, 'Economy', 'Trade and supply chain.'],
      ['Implied volatility doubles in two days, although no trade flow has changed yet.', 1, 'Market sentiment', 'Uncertainty and risk aversion.'],
      ['An international bank withdraws from three neighbouring countries as well.', 2, 'Finance', 'Common creditor.'],
      ['Foreign currency reserves of a central bank are frozen.', 2, 'Finance', 'Sanctions.'],
      ['Gas price quintuples because a pipeline is closed.', 0, 'Economy', 'Commodities and inflation.'],
    ], ['Economy', 'Sentiment', 'Finance']);
  }

  KT.chapter({
    id: 'frm2ci/geopolitical', level: 'F2',
    kicker: 'FRM Part II · Current Issues · New reading',
    title: 'Geopolitical Risk',
    lead: 'Wars rarely occur, are never alike, and announce themselves with contradictory newspaper articles. For a method that estimates from 500 days what will happen on the 501st this is the worst possible subject. Yet prices react every time, not arbitrarily but according to a pattern: moderately on average, severely for some, and longest where debts were high beforehand.',
    tex: T`\Delta\htmlClass{c-beta}{\lambda} = \frac{\Delta\htmlClass{c-prem}{s}}{1-R}`,
    legend: [['c-beta', 'default intensity of a state'], ['c-prem', 'CDS spread; R: recovery']],
    story: [
      ['ge-mea', '<path d="M22 8 H92 V56 H22 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M32 18 H82" stroke="var(--hero-accent)" stroke-width="7"/><path d="M32 32 H56 M32 42 H56 M64 32 H82 V46 H64 Z" fill="none" stroke="currentColor" stroke-width="4"/>', 'Measurement', 'Count words, read options'],
      ['ge-pri', '<path d="M10 16 H46 L56 48 L74 34 L108 24" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Asset prices', '3% on average, but'],
      ['ge-ban', '<path d="M24 54 H96 M34 54 V28 M52 54 V28 M70 54 V28 M88 54 V28" stroke="currentColor" stroke-width="6"/><path d="M20 24 L60 6 L100 24 Z" fill="var(--hero-accent)"/>', 'Banks', 'Less credit, more outflow'],
      ['ge-pre', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M44 32 L56 44 L78 22" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Preparation', 'Scenario instead of VaR'],
    ],
    secs: [
      ['ge-theory', '0. Theory', 'Uncertainty without probabilities', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Geopolitical risk</b><p>Danger from wars, terror and tensions between states.</p></div>
<div><b>Risk (Knight)</b><p>Probabilities are known.</p></div>
<div><b>Uncertainty (Knight)</b><p>They are not.</p></div>
<div><b>GPR index</b><p>Counts newspaper articles about the subject.</p></div>
<div><b>Sovereign risk premium</b><p>Additional interest or CDS spread of a state.</p></div>
<div><b>Spillover</b><p>Effect on countries not involved.</p></div>
<div><b>Sanctions</b><p>Prohibition of trade, payments, access to reserves.</p></div>
<div><b>Skew</b><p>Puts more expensive than calls: price of fear.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The reading is chapter 2 of the IMF’s Global Financial Stability Report of April 2025. The most frequently used index was developed by the Fed economists Caldara and Iacoviello, who evaluate ten newspapers back to 1900. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two channels with different speeds</h3>
<p>The <b>economy</b> (trade, supply, capital flight, destruction) works slowly and lasts. <b>Sentiment</b> (uncertainty, risk aversion) jumps at once and can disappear again. A price shows the sum of both.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Past events are instructive.</b> Averages of dozens of events hide a few catastrophic ones.</p>
<p><b>2. Markets remain open.</b> In 2022 the Moscow exchange was closed for almost a month.</p>
<p><b>3. Ownership is respected.</b> Sanctions and expropriation are not price risks, but yes/no risks.</p>
</div>`],
      ['ge-mea', '1. Measurement', 'Count words, read options', T`
<viz vizIdx>
<table class="t"><thead><tr><th>Measure</th><th>Strength</th><th>Weakness</th></tr></thead><tbody>
<tr><td>Newspaper index</td><td>long, by country</td><td>measures attention, English-language press</td></tr>
<tr><td>Trade policy uncertainty</td><td>specific</td><td>jumps with every announcement</td></tr>
<tr><td>Option prices (skew, tails)</td><td>looks ahead</td><td>contains risk premium</td></tr>
<tr><td>CDS, bond spreads</td><td>price for the state</td><td>illiquid</td></tr>
<tr><td>Expert ratings</td><td>context</td><td>slow, subjective</td></tr>
</tbody></table>
<p>IMF finding: option prices react before and during events; investors pay partly for protection beforehand. The time cannot be predicted from it.</p>`],
      ['ge-pri', '2. Asset prices', '3% on average, but', T`
<viz vizPx>
<table class="t"><thead><tr><th>IMF results (averages)</th><th></th></tr></thead><tbody>
<tr><td>Shares, major events</td><td>about −3% in the month; advanced countries less</td></tr>
<tr><td>Military conflicts, emerging markets</td><td>about −5%</td></tr>
<tr><td>Sovereign CDS spreads</td><td>advanced +40, emerging +180 basis points</td></tr>
<tr><td>Trading partners of the countries concerned</td><td>returns up to 2.5 percentage points lower</td></tr>
</tbody></table>
<p>The effect on states is stronger with high debt, low reserves and weak institutions.</p>
<viz vizCds>
<deal dealGe>`],
      ['ge-ban', '3. Banks', 'Less credit, more outflow', T`
<viz vizCh>
<p>Banks with exposure to countries affected reduce lending there and elsewhere; capital ratios fall by losses and higher risk weights. Investment funds experience outflows; bond funds with foreign assets more than others.</p>
<p><b>Vicious circle for emerging markets:</b> capital flight → devaluation → debt in foreign currency becomes heavier → credit risk rises → more capital flight. Countries with reserves and debt in their own currency escape it more easily.</p>
<h3>Operational side</h3>
<ul><li>cyber attacks accompany conflicts;</li><li>sanction lists change overnight: every payment has to be screened;</li><li>staff and data centres in the region;</li><li>assets that may neither be sold nor written off.</li></ul>`],
      ['ge-pre', '4. Preparation', 'Scenario instead of VaR', T`
<viz vizPort>
<ol><li>Choose a concrete event (blockade of a strait, sanctions against a large trading partner).</li><li>Define shocks for a few variables: energy, shares, currency, CDS.</li><li>Fill in the rest by conditional expectations: <a href="#/frm2im/scenarios">Market-driven scenarios</a>.</li><li>Examine separately: liquidity, frozen assets (value zero), counterparties, operations.</li><li>Second round: trading partners, second-round inflation, central bank.</li></ol>
<p><b>Recommendations of the IMF:</b> geopolitical scenarios in stress tests; sufficient capital and liquidity of banks; liquidity tools for funds; fiscal room and foreign currency reserves of states; deepening of capital markets in emerging economies. The ECB made this the subject of its 2026 thematic stress test, in reverse: each of 110 banks searched for the geopolitical event that would cost it 300 basis points of its CET1 ratio. The result of July 2026: meaningful scenarios, but often too optimistic countermeasures (sale of loans, new capital under stress), and too weak a connection between capital and liquidity.</p>
<p>Related: <a href="#/frm1vrm/country">Country risk</a>, <a href="#/cfa1econ/geopolitics">CFA: geopolitics</a>, <a href="#/caia2reg/geopolitics">CAIA: geopolitics</a>.</p>`],
      ['ge-prac', 'In practice', 'Exercise: strait closed', T`
<ol class="steps">
<li><b>Event</b><span class="who">risk committee</span><p>A strait carrying 20% of oil trade is closed for six weeks.</p></li>
<li><b>Shocks</b><span class="who">economist</span><p>Oil +70%, shares −15%, dollar +5%, emerging CDS +250.</p></li>
<li><b>Market risk</b><span class="who">risk</span><p>−3.1% of capital: acceptable.</p></li>
<li><b>Credit</b><span class="who">credit risk</span><p>Airlines, chemicals, two importing countries: watch list.</p></li>
<li><b>Liquidity</b><span class="who">treasury</span><p>Margin on oil hedges of customers: 900 million in three days.</p></li>
<li><b>Finding</b><span class="who">risk</span><p>Not loss, but margin is the problem.</p></li>
<li><b>Measure</b><span class="who">treasury</span><p>Line for margin payments; limits per customer.</p></li>
<li><b>Operations</b><span class="who">COO</span><p>Office in the region: substitute tested.</p></li>
</ol>`],
    ],
    deals: { dealGe: { w: 740, h: 270, aria: 'From event to portfolio', nodes: { E: { x: 95, y: 135, label: 'Event', sub: 'conflict, sanctions', kind: 'mkt', w: 150 }, R: { x: 350, y: 60, label: 'Economy', sub: 'slow, lasting', kind: 'bank', w: 140 }, S: { x: 350, y: 210, label: 'Sentiment', sub: 'fast, fading', kind: 'bank', w: 140 }, P: { x: 625, y: 60, label: 'Trading partners', sub: 'supply chain', kind: 'mkt', w: 150 }, M: { x: 625, y: 210, label: 'Your portfolio', sub: 'both at once', kind: 'me', w: 150 } }, edges: [{ from: 'E', to: 'R', label: '', color: 'c1' }, { from: 'E', to: 'S', label: '', color: 'c2' }, { from: 'R', to: 'P', label: '', color: 'c1' }, { from: 'S', to: 'M', label: '', color: 'c2' }, { from: 'P', to: 'M', label: '', color: 'c1' }], caption: 'Distance does not protect: whoever shares a supply chain or a creditor is a neighbour.' } },
    viz: { vizIdx, vizPx, vizCds, vizCh, vizPort },
    qa: [
      ['Through which channels does geopolitical risk affect financial stability?', 'The economic channel: disrupted trade and supply, capital flight, destruction, lower growth. The market channel: uncertainty and risk aversion, lower prices, higher premiums. Both hit banks and funds by losses, outflows and funding, which reduces credit and reinforces the downturn.', ['two channels', 'intermediaries']],
      ['What are the average effects found by the IMF?', 'Shares fall by around 3% on major events, about 5% in emerging markets in military conflicts; sovereign CDS spreads rise by about 40 basis points in advanced and 180 in emerging economies; countries trading with those involved also suffer. High debt, low reserves and weak institutions amplify.', ['shares', 'CDS', 'amplifiers', 'spillovers']],
      ['Why is VaR of little use here?', 'Events are rare and different; probabilities cannot be estimated (Knightian uncertainty); data windows contain few of them; and losses may be of a yes/no type, such as sanctions or closed markets. Scenarios and reverse stress tests are more suitable.', ['uncertainty', 'data', 'scenarios']],
      ['Why do option markets price part of the risk in advance?', 'Investors buy protection against falling prices, making puts more expensive (skew). They thereby show that the danger is known and what it costs, but neither the time nor the exact form.', ['skew', 'limits']],
      ['How should a geopolitical scenario be built into a stress test?', 'Select a concrete event, set shocks for key variables, derive the remaining ones conditionally, analyse liquidity, frozen assets, counterparties and operations separately, consider second-round effects, and decide on measures.', ['steps']],
    ],
    probs: [
      ['CDS (3 points)', 'Recovery 40%. Additional intensity with +40 and +180 bp? Additional five-year probability for 180?', [
        ['Intensity', T`$$0.67\%;\ 3.0\%$$`],
        ['Probability', T`$$1 - e^{-0.15} = 13.9\%$$`]]],
      ['Portfolio (3 points)', '70% advanced shares (−3%), 20% emerging (−5%), 10% emerging bonds (duration 6, +120 bp). Loss, share of bonds?', [
        ['Total', T`$$-2.1 - 1.0 - 0.72 = -3.82\%$$`],
        ['Bonds', T`$$19\%$$`]]],
      ['Two channels (3 points)', 'Price 100 = 5/5%. Cash flow permanently −2%, premium temporarily +10 bp. First reaction? After the premium has disappeared?', [
        ['First', T`$$\frac{4.9}{0.051} = 96.1$$`],
        ['Later', T`$$98.0$$`]]],
      ['Devaluation (3 points)', 'State debt 60% of GDP, half of it in dollars. Currency −30% (dollar 43% dearer). New ratio?', [
        ['Dollar part', T`$$30\cdot 1.43 = 42.9$$`],
        ['Together', T`$$72.9\%$$`]]],
      ['Yes/no risk (3 points)', '4% of the portfolio in a country; probability of a total freeze 3% a year. Expected loss? Loss if it occurs? What does VaR 95% show?', [
        ['Expected', T`$$0.12\%$$`],
        ['Loss', T`$$4\%$$`],
        ['VaR', 'Nothing: the event is beyond the 95% quantile. A limit on the position is necessary.']]],
    ],
    vignette: '<p><b>Case.</b> Fund Crane: 65% advanced shares, 25% emerging shares (of which country M: 6% of the fund), 10% emerging dollar bonds (spread duration 5). Tensions between M and its neighbour increase. Puts on M’s index have become 40% more expensive. M has debt of 75% of GDP, half in foreign currency, and low reserves. The VaR model (one year of data) shows no change.</p>',
    mcq: [
      ['Case: the VaR shows no change because:', ['the data window does not contain such an event', 'the risk does not exist', 'options are wrong', 'the fund is diversified'], 0, 'It looks backwards; option prices look ahead.'],
      ['Case: a conflict raising CDS spreads by 180 bp costs the fund through its dollar bonds about:', ['0.9%', '9%', '1.8%', '0.18%'], 0, '10% × 5 × 1.8%.'],
      ['Case: M is especially vulnerable because of:', ['high foreign currency debt and low reserves', 'expensive puts', 'neighbours', 'dollar bonds in the fund'], 0, 'Devaluation increases the debt burden: vicious circle.'],
      ['Case: which measure addresses the danger of a frozen market best?', ['Limit on the position in M', 'Lower VaR confidence', 'Longer data window', 'More emerging market shares'], 0, 'A yes/no risk is limited by size.'],
      ['Average share reaction to major geopolitical events according to the IMF:', ['about −3%', 'about −30%', 'about +3%', 'zero'], 0, 'With considerably stronger effects in emerging markets.'],
      ['Which effect fades fastest?', ['The jump in the risk premium', 'Trade fragmentation', 'Higher defence expenditure', 'Destroyed infrastructure'], 0, 'If tension eases, the premium returns.'],
      ['Knightian uncertainty means:', ['probabilities are unknown', 'volatility is high', 'outcomes are certain', 'risk is diversified'], 0, 'With risk in the narrower sense they are known.'],
      ['A newspaper-based index measures primarily:', ['attention paid to the danger', 'actual damage', 'default probability', 'trade volume'], 0, 'Attention can fall while consequences continue.'],
      ['Spillovers to countries not involved occur mainly through:', ['trade, common creditors and sentiment', 'only common borders', 'exchange opening hours', 'language'], 0, 'Distance is no protection.'],
      ['The IMF recommends to open-end funds:', ['liquidity management tools', 'daily gates', 'more leverage', 'abandoning foreign assets'], 0, 'Outflows rise in such events.'],
      ['A steep skew says:', ['investors pay much for protection against falls', 'the date of the event', 'that shares rise', 'that CDS are worthless'], 0, 'It shows price, not timing.'],
      ['A reverse stress test asks:', ['which event would bring us to a given loss', 'how large the average loss is', 'how last year went', 'what VaR is'], 0, 'It begins with the result.'],
    ],
    sum: {
      formulas: [['intensity', T`$\Delta\lambda=\frac{\Delta s}{1-R}$`, ''], ['probability', T`$1-e^{-\Delta\lambda T}$`, 'risk-neutral'], ['price', T`$P=\frac{D}{r-g+q}$`, 'cash flow and premium'], ['bond', T`$-D_s\,\Delta s$`, '']],
      mistakes: [['On average −3%: harmless.', 'Extremes.'], ['VaR unchanged = safe.', 'Looks back.'], ['Far away = safe.', 'Supply chain.'], ['Everything has a price.', 'Frozen.']],
      terms: [['fragmentation', 'division of the world into blocs'], ['safe haven', 'asset that rises in crises'], ['reserves', 'foreign currency held by the central bank'], ['second-round effect', 'consequences of consequences'], ['near-shoring', 'relocation of production to neighbouring countries']],
      goals: [['Measurement', '<a href="#ge-mea">Part 1</a>, T4'], ['Prices, states', '<a href="#ge-pri">Part 2</a>, T1, T2, P1, P3'], ['Banks, funds', '<a href="#ge-ban">Part 3</a>, P4'], ['Stress tests, policy', '<a href="#ge-pre">Part 4</a>, T3, T5, P2, P5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2ci/nonbank">Private Credit and Non-Bank Intermediaries</a>. Next: <a href="#/frm2ci/debt">Public Debt, Monetary and Fiscal Policy</a>.',
    },
    defs: { l: ['Default intensity (annual)', ''], s: ['CDS spread', ''], R: ['Recovery rate', ''], T: ['Time in years', ''], P: ['Price', ''], D: ['Cash flow (dividend) per year; with index s: spread duration', ''], r: ['Required return', ''], g: ['Growth rate', ''], q: ['Additional risk premium', ''], G: ['Index of geopolitical risk', ''] },
    symbols: [['\\Delta\\lambda', 'l'], ['\\lambda', 'l'], ['\\Delta s', 's'], ['\\Delta q', 'q'], ['D_s', 'D'], ['G_t', 'G'], ['R', 'R'], ['T', 'T'], ['P', 'P'], ['D', 'D'], ['r', 'r'], ['g', 'g'], ['q', 'q'], ['s', 's']],
    terms: [['basis points', 'Hundredths of a per cent.'], ['risk-neutral', 'Derived from prices, including a premium for risk.'], ['GDP', 'Yearly output of an economy.']],
  });
})();
