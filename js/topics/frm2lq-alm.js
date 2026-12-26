/* FRM Part II · Liquidity and Treasury Risk · Risk Management for Changing Interest Rates
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizGap(root) {
    const f = frame(root, 'Interest-sensitive gap', 'Millions repricing within one year. Total earning assets 1,000.');
    const a = slider(f.ctr, { label: 'Interest-sensitive assets (ISA)', min: 0, max: 1000, step: 10, value: 420, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Interest-sensitive liabilities (ISL)', min: 0, max: 1000, step: 10, value: 560, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Change in rates', min: -0.04, max: 0.04, step: 0.0025, value: 0.02, format: h2 }, upd);
    const n0a = slider(f.ctr, { label: 'Net interest income today', min: 10, max: 60, step: 1, value: 32, format: n0 }, upd);
    function upd() {
      const G = a.value - l.value, x = G * d.value;
      f.plot.innerHTML = bars([{ label: 'ISA', off: 0, w: a.value / 10, color: C1, text: n0(a.value) }, { label: 'ISL', off: 0, w: l.value / 10, color: C2, text: n0(l.value) }, { label: 'Gap', off: Math.min(a.value, l.value) / 10, w: Math.abs(G) / 10, color: G >= 0 ? C1 : C2, text: s0(G) }]);
      f.out.innerHTML = `<span>${G > 0 ? 'Asset-sensitive' : G < 0 ? 'Liability-sensitive' : 'Matched'}</span><span>Change in net interest income <b>${s1(x)}</b></span><span>Net interest margin: ${p2(n0a.value / 1000)} → <b>${p2((n0a.value + x) / 1000).replace('-', '−')}</b></span>`;
      explain(f.calc, [['', T`(${a.value} - ${l.value})\cdot ${FP(d.value, 4)} = ${F(x, 1)}`], ['Relative gap and ratio:', T`${F(100 * G / 1000, 1)}\%${l.value > 0 ? T`,\qquad \frac{ISA}{ISL} = ${F(a.value / l.value, 2)}` : ''}`]]);
    }
    upd();
  }

  function vizBeta(root) {
    const f = frame(root, 'Weighted gap: not every rate moves equally', 'Reaction to a move of one point in Fed funds. Millions.');
    const D = [['Fed funds lent', 'A', 50, 1], ['Loans', 'A', 170, 1.6], ['Securities', 'A', 20, 1.3], ['Deposits', 'L', 160, 0.6], ['Money market loans', 'L', 100, 1.1]], S = [slider(f.ctr, { label: 'Reaction of loans', min: 0, max: 2, step: 0.05, value: 1.6, format: n2 }, upd), slider(f.ctr, { label: 'Reaction of deposits', min: 0, max: 1.5, step: 0.05, value: 0.6, format: n2 }, upd), slider(f.ctr, { label: 'Change in Fed funds', min: -0.04, max: 0.04, step: 0.0025, value: 0.02, format: h2 }, upd)];
    function upd() {
      const b = D.map((d, i) => i === 1 ? S[0].value : i === 3 ? S[1].value : d[3]), w = D.map((d, i) => d[2] * b[i]), g = (h, V) => D.reduce((s, d, i) => s + (d[1] === h ? V[i] : 0), 0), R = D.map(d => d[2]), G0 = g('A', R) - g('L', R), G1 = g('A', w) - g('L', w);
      f.plot.innerHTML = table(['Item', 'Amount', 'Reaction', 'Weighted'], D.map((d, i) => [d[0], (d[1] === 'L' ? '−' : '') + n0(d[2]), n2(b[i]), (d[1] === 'L' ? '−' : '') + n0(w[i])]).concat([['Gap', s0(G0), '', s0(G1)]]), [5]);
      f.out.innerHTML = `<span>Simple gap: ${s1(G0 * S[2].value)} million of income</span><span>Weighted gap: <b>${s1(G1 * S[2].value)}</b> million</span>${G0 * G1 < 0 ? '<span><b>The sign changes</b></span>' : ''}`;
      explain(f.calc, [['', T`${F(G0, 0)}\cdot ${FP(S[2].value, 4)} = ${F(G0 * S[2].value, 1)};\qquad ${F(G1, 0)}\cdot ${FP(S[2].value, 4)} = ${F(G1 * S[2].value, 1)}`], ['“Liability-sensitive” on paper, asset-sensitive in truth, because savings rates lag.', null]]);
    }
    upd();
  }

  function vizDur(root) {
    const f = frame(root, 'Leverage-adjusted duration gap', 'Change in the value of equity when all interest rates change.');
    const A = slider(f.ctr, { label: 'Assets (million)', min: 200, max: 2000, step: 50, value: 1000, format: n0 }, upd);
    const E = slider(f.ctr, { label: 'Equity ratio', min: 0.03, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Duration of assets', min: 0, max: 8, step: 0.1, value: 3.2, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'Duration of liabilities', min: 0, max: 8, step: 0.1, value: 2, format: n1 }, upd);
    const i = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Change', min: -0.04, max: 0.04, step: 0.0025, value: 0.02, format: h2 }, upd);
    function upd() {
      const L = A.value * (1 - E.value), G = a.value - l.value * (1 - E.value), g = x => -(a.value * A.value - l.value * L) * x / (1 + i.value), v = g(d.value), E0 = A.value * E.value, m = Math.max(Math.abs(g(-0.04)), E0) * 1.1;
      draw(f.plot, { height: 190, x: { domain: [-0.04, 0.04], label: 'Change in interest rates', format: h0 }, y: { domain: [-m, m], label: 'Change in equity', format: n0 }, series: [{ type: 'line', data: [[-0.04, g(-0.04)], [0.04, g(0.04)]], color: C1, width: 3 }, { type: 'hline', value: -E0, color: C2 }, { type: 'points', data: [[d.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Duration gap <b>${s2(G)}</b> years</span><span>Equity ${n0(E0)} → <b>${n1(E0 + v)}</b> (${h0(v / E0)})</span>`;
      explain(f.calc, [['', T`D_A - D_L\frac{L}{A} = ${F(a.value, 1)} - ${F(l.value, 1)}\cdot ${F(1 - E.value, 2)} = ${F(G, 2)}`], ['', T`\Delta E = -${F(G, 2)}\cdot ${A.value}\cdot\frac{${FP(d.value, 4)}}{${F(1 + i.value, 3)}} = ${F(v, 1)}`], ['Red line: equity is used up.', null]]);
    }
    upd();
  }

  function vizImm(root) {
    const f = frame(root, 'Closing the duration gap', 'Assets 1,000, liabilities 920, D_A = 3.2, D_L = 2.0. Which measure helps how much?');
    const x = slider(f.ctr, { label: 'Assets shifted from 5 into 1 year', min: 0, max: 500, step: 10, value: 100, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Deposits exchanged for 4-year bonds', min: 0, max: 400, step: 10, value: 100, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Pay-fixed swaps, 4 years (notional)', min: 0, max: 600, step: 10, value: 0, format: n0 }, upd);
    function upd() {
      const a = 3.2 - x.value * 4 / 1000, l = 2 + y.value * 3.5 / 920, G = a - 0.92 * l - s.value * 3.5 / 1000, v = -G * 1000 * 0.02 / 1.05;
      f.plot.innerHTML = bars([{ label: 'Gap at start', off: 0, w: 100, color: C2, text: '1.36' }, { label: 'Gap now', off: 0, w: Math.min(100, 100 * Math.abs(G) / 1.36), color: G >= 0 ? C1 : C4, text: s2(G) }]);
      f.out.innerHTML = `<span>Rates +2 points: equity <b>${s1(v)}</b> of 80</span><span>${Math.abs(G) < 0.05 ? '<b>Immunised</b>' : G > 0 ? 'Loses if rates rise' : 'Loses if rates fall'}</span>`;
      explain(f.calc, [['', T`(3.2 - ${F(x.value * 4 / 1000, 2)}) - 0.92\,(2 + ${F(y.value * 3.5 / 920, 2)}) - ${F(s.value * 3.5 / 1000, 2)} = ${F(G, 2)}`], ['Net duration of a swap assumed 3.5; deposits with a duration of 0.5. Closing the gap costs the income from maturity transformation.', null]]);
    }
    upd();
  }

  function vizLim(root) {
    caseLab(root, 'Which limitation shows up?', 'Observations of an ALM department.', [
      ['Prime loans rose at once, savings rates only after a year.', 0, 'Basis risk and lags', 'The gap assumes equal and simultaneous movements.'],
      ['Within the one-year bucket assets reprice in month 11, liabilities in month 1.', 1, 'Bucket choice', 'Annual gap zero, yet ten months of risk.'],
      ['Rates fall, customers repay mortgages.', 2, 'Embedded options', 'Durations change just when they are needed.'],
      ['Long rates rise by two points, short ones not at all.', 3, 'Non-parallel shift', 'Simple duration presumes parallel movements.'],
      ['Nobody knows the duration of sight deposits.', 4, 'Behaviour of accounts without maturity', 'The result of models with large uncertainty.'],
    ], ['Basis, lags', 'Buckets', 'Options', 'Curve shape', 'Behaviour']);
  }

  KT.chapter({
    id: 'frm2lq/alm', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 18',
    title: 'Risk Management for Changing Interest Rates',
    lead: 'A savings bank in 1980 lent for 30 years at 7% and paid depositors 5.5%. Three-six-three, they called it: borrow at three, lend at six, on the golf course by three. Then short-term rates rose to 15. The loans remained at 7%. Over a thousand institutions disappeared. In 2023 a large technology bank repeated the exercise with government bonds.',
    tex: T`\Delta E = -\left(\htmlClass{c-beta}{D_A} - \htmlClass{c-prem}{D_L}\tfrac{L}{A}\right) A\,\frac{\Delta i}{1+i}`,
    legend: [['c-beta', 'duration of assets'], ['c-prem', 'duration of liabilities']],
    story: [
      ['al-gap', '<rect x="20" y="14" width="30" height="42" fill="currentColor"/><rect x="68" y="6" width="30" height="50" fill="none" stroke="currentColor" stroke-width="5"/><path d="M50 14 H68" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="5 4"/>', 'Repricing gap', 'What changes first?'],
      ['al-dur', '<path d="M14 40 H106 M60 40 V56" stroke="currentColor" stroke-width="5"/><rect x="22" y="22" width="16" height="16" fill="currentColor"/><rect x="82" y="10" width="20" height="28" fill="var(--hero-accent)"/>', 'Duration gap', 'Value of equity'],
      ['al-nim', '<path d="M12 18 H108 M12 46 H108" stroke="currentColor" stroke-width="5"/><path d="M60 22 V42 M52 28 L60 20 L68 28 M52 36 L60 44 L68 36" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Net interest margin', 'Income of the bank'],
      ['al-lim', '<path d="M12 44 C40 44 60 20 108 20" fill="none" stroke="currentColor" stroke-width="6"/><path d="M12 54 C40 20 70 46 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Limits', 'Curves do not move in parallel'],
    ],
    secs: [
      ['al-theory', '0. Theory', 'Two goals, two tools', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Asset-liability management (ALM)</b><p>Joint control of both sides of the balance sheet.</p></div>
<div><b>Net interest margin (NIM)</b><p>Interest income minus expense, divided by earning assets.</p></div>
<div><b>Repriceable item</b><p>Its rate is reset within the period.</p></div>
<div><b>Interest-sensitive gap</b><p>Repriceable assets minus liabilities.</p></div>
<div><b>Duration</b><p>Value-weighted average time of payments.</p></div>
<div><b>Duration gap</b><p>Difference in durations, adjusted for leverage.</p></div>
<div><b>Immunisation</b><p>Structure in which equity value does not react to rates.</p></div>
<div><b>Net worth</b><p>Assets minus liabilities at market value.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Until the 1960s banks managed assets, because deposits simply came. Then they learned to buy liabilities (<a href="#/frm2lq/nondeposit">nondeposit funds</a>). After the interest rate shocks of 1979 to 1982 both were combined in one committee: ALCO. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: income and value</h3>
<p>The repricing gap protects next year’s income. The duration gap protects the value of equity today. A bank may be secure in one and at risk in the other.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. All rates move equally and at once.</b> In fact each product reacts differently.</p>
<p><b>2. The balance sheet stays the same.</b> But customers react to rates.</p>
<p><b>3. The change is small.</b> With large ones convexity matters.</p>
</div>`],
      ['al-gap', '1. Repricing gap', 'What changes first?', T`
<viz vizGap>
<div class="fgrid">
<div class="fcard"><span class="flabel">Gap and income</span>$$\Delta NII = (ISA-ISL)\,\Delta i$$</div>
<div class="fcard"><span class="flabel">Sensitivity ratio</span>$$ISR = \frac{ISA}{ISL}$$</div>
</div>
<table class="t"><thead><tr><th>Gap</th><th>Rates rise</th><th>Rates fall</th><th>If you want to take advantage</th></tr></thead><tbody>
<tr><td>positive (asset-sensitive)</td><td>margin rises</td><td>falls</td><td>when expecting rising rates</td></tr>
<tr><td>negative (liability-sensitive)</td><td>falls</td><td>rises</td><td>when expecting falling rates</td></tr>
<tr><td>zero</td><td colspan="2">protected as far as possible</td><td>without an opinion</td></tr>
</tbody></table>
<p>Four decisions: period for which the margin is to be managed; target for the margin; ways to raise it (forecasts or shifts of assets); volume of sensitive items. In practice computer tables with buckets: next day, 2–7 days, 8–30, 31–90, 91–360 days, over one year; also cumulative.</p>
<h3>Weighted gap</h3>
<viz vizBeta>`],
      ['al-dur', '2. Duration gap', 'Value of equity', T`
<viz vizDur>
<div class="fgrid">
<div class="fcard"><span class="flabel">Duration</span>$$D = \frac{\sum_t t\,CF_t(1+y)^{-t}}{P}$$</div>
<div class="fcard"><span class="flabel">Leverage-adjusted gap</span>$$DGAP = D_A - D_L\frac{L}{A}$$</div>
<div class="fcard" style="grid-column:1/-1"><span class="flabel">Net worth</span>$$\Delta E = -D_A\frac{\Delta i}{1+i}A + D_L\frac{\Delta i}{1+i}L$$</div>
</div>
<p>Since liabilities are smaller than assets, their duration has to be somewhat larger than that of assets for full protection.</p>
<viz vizImm>`],
      ['al-nim', '3. Net interest margin', 'Income of the bank', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Net interest margin</span>$$NIM = \frac{\text{interest income}-\text{interest expense}}{\text{earning assets}}$$</div></div>
<p>It depends on level of rates, their difference (yield curve), volume, mix and the bank’s own decisions.</p>
<deal dealAlm>
<h3>What determines interest rates?</h3>
<p>Market rate = risk-free real rate + inflation premium + premiums for default, liquidity, call, and maturity risk. A bank is a price taker and can only adapt its structure. Yields of loans and securities are compared through the yield to maturity; money market discounts (basis 360, face value) have to be converted:</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Bank discount rate</span>$$DR = \frac{100-P}{100}\cdot\frac{360}{n}$$</div>
<div class="fcard"><span class="flabel">YTM equivalent</span>$$\frac{100-P}{P}\cdot\frac{365}{n}$$</div>
</div>
<p>A normal (rising) yield curve rewards positive maturity gaps: borrow short, lend long. An inverted curve punishes them.</p>`],
      ['al-lim', '4. Limits', 'Curves do not move in parallel', T`
<viz vizLim>
<table class="t"><thead><tr><th></th><th>Repricing gap</th><th>Duration gap</th></tr></thead><tbody>
<tr><td>Protects</td><td>net interest income</td><td>value of equity</td></tr>
<tr><td>Ignores</td><td>value of long items, timing within the bucket, credit risk</td><td>convexity, curve shape, default</td></tr>
<tr><td>Difficult</td><td>different speeds of rates (basis risk)</td><td>items without maturity; matching costs</td></tr>
</tbody></table>
<p>Therefore banks today simulate income and value under many scenarios (IRRBB): six standard shocks of the Basel Committee, changed volumes and options. Outlier test: loss in economic value above 15% of Tier 1 capital. Silicon Valley Bank had removed a warning from its own model in 2022 by changing deposit assumptions.</p>
<p>Basics: <a href="#/frm1vrm/duration">Duration and convexity</a>, <a href="#/cfa1fi/duration">CFA: duration</a>. Hedging with futures and swaps: <a href="#/frm1fmp/ratefutures">Interest rate futures</a>.</p>`],
      ['al-prac', 'In practice', 'ALCO meeting', T`
<ol class="steps">
<li><b>Position</b><span class="who">ALM</span><p>One-year gap −140, weighted +35.</p></li>
<li><b>Income</b><span class="who">ALM</span><p>+1 point: +0.4 million; −1 point: −1.1 (floors on deposits).</p></li>
<li><b>Value</b><span class="who">risk</span><p>+2 points: −32% of equity value; limit 15%.</p></li>
<li><b>Why?</b><span class="who">risk</span><p>Fixed-rate mortgages have doubled in two years.</p></li>
<li><b>Options</b><span class="who">treasury</span><p>Swaps, sale of mortgages, longer bonds.</p></li>
<li><b>Price</b><span class="who">treasury</span><p>300 million swaps cost 1.9 million of annual income at the present curve.</p></li>
<li><b>Decision</b><span class="who">ALCO</span><p>200 million swaps now, sell new mortgages.</p></li>
<li><b>Check</b><span class="who">audit</span><p>Deposit model is validated by an independent party.</p></li>
</ol>`],
    ],
    deals: { dealAlm: { w: 740, h: 270, aria: 'Bank with interest rate swap', nodes: { D: { x: 105, y: 60, label: 'Depositors', sub: 'variable rate', kind: 'mkt', w: 140 }, B: { x: 370, y: 60, label: 'Bank', sub: 'duration gap', kind: 'me', w: 130 }, M: { x: 635, y: 60, label: 'Mortgages', sub: 'fixed, 20 years', kind: 'mkt', w: 140 }, S: { x: 370, y: 210, label: 'Swap dealer', sub: '4 years', kind: 'bank', w: 140 } }, edges: [{ from: 'B', to: 'D', label: 'variable', color: 'c2' }, { from: 'M', to: 'B', label: 'fixed', color: 'c1' }, { from: 'B', to: 'S', label: 'fixed / variable', color: 'c3', both: true }], caption: 'Paying fixed and receiving variable, the bank turns part of the fixed mortgage income into variable income that fits its deposits.' } },
    viz: { vizGap, vizBeta, vizDur, vizImm, vizLim },
    qa: [
      ['How does asset-liability management protect against interest rate risk?', 'It manages both sides of the balance sheet together, so that changes in interest rates affect income and expense or value of assets and liabilities equally. Tools are interest-sensitive gap management for net interest income, duration gap management for net worth, and derivatives such as swaps and futures. ALCO sets targets and limits.', ['both sides', 'two goals', 'instruments']],
      ['Explain interest-sensitive gap management.', 'For each period, repriceable assets and liabilities are compared. A positive gap raises net interest income if rates rise, a negative one if rates fall. Defensive management aims at zero gaps; aggressive management adapts the gap to the rate forecast. Weighted gaps take account of different reactions of rates.', ['ISA − ISL', 'direction', 'defensive vs aggressive']],
      ['Explain duration gap management.', 'The leverage-adjusted duration gap is asset duration minus liability duration times liabilities over assets. If it is positive, net worth falls when rates rise; if negative, it rises. A gap of zero immunises. It can be adjusted by shifting maturities or by swaps and futures.', ['formula', 'sign', 'immunise']],
      ['What are the limitations of both approaches?', 'The repricing gap ignores value effects, timing inside buckets and unequal movement of rates. Duration assumes parallel, small shifts, needs maturities for deposits without maturity and is distorted by prepayments and default. Closing gaps costs income. Hence scenarios and simulations complement them.', ['basis risk', 'parallel shift', 'options, behaviour']],
      ['Why can a bank with zero one-year gap still be exposed?', 'Assets and liabilities may reprice at different times within the year, their rates may react to different extents, and long-term items may lose value although income is unaffected in the first year. Options such as early repayment and withdrawal change positions with interest rates.', ['within bucket', 'different beta', 'value vs income']],
    ],
    probs: [
      ['Repricing gap (3 points)', 'ISA 420, ISL 560, earning assets 1,000, net interest income 32. Rates +2 points. Change, new margin, ratio?', [
        ['Change', T`$$-140\cdot 0.02 = -2.8$$`],
        ['Margin', T`$$2.92\%$$`],
        ['ISR', T`$$0.75$$`]]],
      ['Weighted gap (3 points)', 'Assets: 50 (1.0), 170 (1.6), 20 (1.3); liabilities: 160 (0.6), 100 (1.1). Simple and weighted gap? Effect of +2 points?', [
        ['Simple', T`$$240 - 260 = -20:\ -0.4$$`],
        ['Weighted', T`$$348 - 206 = +142:\ +2.8$$`]]],
      ['Duration gap (4 points)', 'Assets 1,000 (3.2 years), liabilities 920 (2.0), rate 5%, +2 points. Gap, change in equity, share?', [
        ['Gap', T`$$3.2 - 1.84 = 1.36$$`],
        ['Change', T`$$-1.36\cdot 1000\cdot\frac{0.02}{1.05} = -25.9$$`],
        ['Share', T`$$-32\%\ \text{of } 80$$`]]],
      ['Swap (3 points)', 'What notional of pay-fixed swaps with net duration of 3.5 closes the gap of 1.36 (assets 1,000)?', [
        ['Result', T`$$\frac{1360}{3.5} = 389$$`]]],
      ['Money market yields (2 points)', 'Treasury bill, 90 days, price 98.90. Discount rate and YTM equivalent?', [
        ['DR', T`$$1.10\%\cdot 4 = 4.40\%$$`],
        ['YTM', T`$$\frac{1.10}{98.90}\cdot\frac{365}{90} = 4.51\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Coast: assets 212 billion, of which 120 in bonds with a duration of 5.6 years, the rest with 1.0. Liabilities 196 billion, 90% sight deposits of companies. The bank’s model assigns a duration of 4 years to these deposits; actually they leave within months when rates rise. Interest rate now 2%. The one-year repricing gap is close to zero, because deposits are listed as “not interest-sensitive”.</p>',
    mcq: [
      ['Case: duration of assets is about:', ['3.6 years', '5.6 years', '1.0 year', '6.6 years'], 0, '(120 × 5.6 + 92 × 1.0) / 212.'],
      ['Case: with a true liability duration of 0.5 the leverage-adjusted gap is about:', ['3.1 years', '0 years', '−0.1 years', '5.1 years'], 0, '3.6 − 0.5 × 196/212 ≈ 3.14.'],
      ['Case: with rates +3 points equity (16 billion) loses about:', ['20 billion', '2 billion', '0.6 billion', '6 billion'], 0, '3.14 × 212 × 0.03 / 1.02 ≈ 19.6: more than all equity.'],
      ['Case: the bank’s error was mainly:', ['the assumed behaviour of deposits in both measures', 'too much equity', 'the yield of the bonds', 'a negative repricing gap by plan'], 0, 'The assumption made income and value look protected.'],
      ['A bank with a positive interest-sensitive gap gains when:', ['rates rise', 'rates fall', 'rates stay the same', 'the curve inverts'], 0, 'More assets than liabilities are repriced upwards.'],
      ['Which item is typically not repriceable in the short term?', ['Fixed-rate mortgage', 'Variable-rate loan', 'Fed funds', 'Money market deposit account'], 0, 'Its rate is fixed for years.'],
      ['The leverage adjustment L/A in the duration gap is needed because:', ['assets exceed liabilities in amount', 'debt is taxed', 'equity has a duration of zero', 'interest is paid semi-annually'], 0, 'Equal durations would still leave a gap in value.'],
      ['Immunisation of net worth requires:', ['duration gap of zero', 'repricing gap of zero in all buckets', 'equal amounts of assets and liabilities', 'only variable rates'], 0, 'Then value changes of assets and liabilities offset each other.'],
      ['The weighted gap may have another sign than the simple gap because:', ['rates of products react to different extents', 'amounts are wrong', 'duration is ignored', 'equity is included'], 0, 'Loans often react more strongly than savings.'],
      ['A normal yield curve and a positive maturity gap mean for a bank:', ['more income, and loss if rates rise', 'less income', 'no risk', 'negative duration'], 0, 'It is paid for maturity risk.'],
      ['The bank discount rate understates the yield because it:', ['uses face value and 360 days', 'uses 365 days', 'includes compounding', 'includes taxes'], 0, 'The investor pays less than face value.'],
      ['Which is a limitation of simple duration analysis?', ['It assumes small, parallel shifts', 'It ignores interest payments', 'It cannot be calculated for bonds', 'It only works for shares'], 0, 'Large shifts require convexity, others key rate durations.'],
    ],
    sum: {
      formulas: [['income', T`$\Delta NII=(ISA-ISL)\Delta i$`, ''], ['duration gap', T`$D_A-D_L\,L/A$`, ''], ['net worth', T`$\Delta E=-DGAP\cdot A\frac{\Delta i}{1+i}$`, ''], ['margin', T`$NIM=\frac{\text{income}-\text{expense}}{\text{earning assets}}$`, '']],
      mistakes: [['Gap 0 = no risk.', 'Income of one period only.'], [T`$D_A=D_L$ immunises.`, 'With L/A.'], ['Deposits do not react.', 'Until they do.'], ['Repricing = maturity.', 'Earlier of the two.']],
      terms: [['IRRBB', 'interest rate risk in the banking book'], ['pay-fixed swap', 'pays fixed, receives variable'], ['basis risk', 'different rates move differently'], ['thrifts', 'US savings institutions'], ['net worth', 'economic equity']],
      goals: [['ALM strategies', '<a href="#al-theory">Theory</a>, T1'], ['Interest-sensitive gap', '<a href="#al-gap">Part 1</a>, T2, P1, P2'], ['Duration gap', '<a href="#al-dur">Part 2</a>, T3, P3, P4'], ['Limitations', '<a href="#al-lim">Part 4</a>, T4, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/cip">Covered Interest Parity Lost</a>. Next: <a href="#/frm2lq/illiquid">Illiquid Assets</a>.',
    },
    defs: { N: ['Change in net interest income', ''], a: ['Interest-sensitive assets', ''], l: ['Interest-sensitive liabilities', ''], R: ['Interest sensitivity ratio', ''], M: ['Net interest margin', ''], G: ['Leverage-adjusted duration gap', ''], D: ['Duration of assets', ''], d: ['Duration of liabilities', ''], A: ['Assets', ''], L: ['Liabilities', ''], E: ['Change in equity value', ''], i: ['Interest rate; Δi: its change', ''], P: ['Price', ''], n: ['Days to maturity', ''], B: ['Bank discount rate', ''], c: ['Cash flow on date t', ''], y: ['Yield to maturity', ''] },
    symbols: [['\\Delta NII', 'N'], ['ISR', 'R'], ['ISA', 'a'], ['ISL', 'l'], ['NIM', 'M'], ['DGAP', 'G'], ['D_A', 'D'], ['D_L', 'd'], ['\\Delta E', 'E'], ['\\Delta i', 'i'], ['CF_t', 'c'], ['DR', 'B'], ['A', 'A'], ['L', 'L'], ['P', 'P'], ['i', 'i'], ['n', 'n'], ['y', 'y']],
    terms: [['convexity', 'Curvature of the price-yield relation.'], ['yield curve', 'Yields by maturity.'], ['prime loans', 'Loans at the rate for best customers.']],
  });
})();
