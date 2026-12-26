/* FRM Part II · Operational Risk and Resilience · Solvency, Liquidity and Other Regulation After the Crisis
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function viz25(root) {
    const f = frame(root, 'Basel 2.5: stressed VaR', 'Market risk capital before and after 2011 (millions).');
    const v = slider(f.ctr, { label: 'Average VaR of 60 days', min: 5, max: 100, step: 1, value: 20, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Average stressed VaR', min: 5, max: 200, step: 1, value: 55, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Multiplier', min: 3, max: 4, step: 0.05, value: 3, format: n2 }, upd);
    const i = slider(f.ctr, { label: 'Incremental risk charge', min: 0, max: 200, step: 5, value: 60, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Comprehensive risk (correlation products)', min: 0, max: 200, step: 5, value: 25, format: n0 }, upd);
    function upd() {
      const a = m.value * v.value, S = Math.max(s.value, v.value), b = m.value * S, K = a + b + i.value + c.value, mx = K;
      f.plot.innerHTML = bars([{ label: 'VaR (1996)', off: 0, w: 100 * a / mx, color: MUTED, text: n0(a) }, { label: '+ stressed VaR', off: 100 * a / mx, w: 100 * b / mx, color: C2, text: n0(b) }, { label: '+ incremental risk', off: 100 * (a + b) / mx, w: 100 * i.value / mx, color: C1, text: n0(i.value) }, { label: '+ comprehensive risk', off: 100 * (a + b + i.value) / mx, w: 100 * c.value / mx, color: C4, text: n0(c.value) }]);
      f.out.innerHTML = `<span>Total <b>${n0(K)}</b> = ${n1(K / a)} times the old charge</span>${s.value < v.value ? '<span><b>Stressed VaR below VaR: then today is the stress period, and VaR is used</b></span>' : ''}`;
      explain(f.calc, [['With last-day values below the multiplied averages:', T`${F(m.value, 2)}\cdot ${v.value} + ${F(m.value, 2)}\cdot ${S} + ${i.value} + ${c.value} = ${F(K, 0)}`], ['Since stressed VaR is at least as high as VaR, the first two components alone at least double the charge.', null]]);
    }
    upd();
  }

  function vizBuf(root) {
    const f = frame(root, 'How much capital does the bank need, and may it pay dividends?', 'CET1 requirement as a percentage of risk-weighted assets.');
    const g = slider(f.ctr, { label: 'G-SIB surcharge', min: 0, max: 0.035, step: 0.005, value: 0.015, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Countercyclical buffer', min: 0, max: 0.025, step: 0.0025, value: 0.01, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'CET1 ratio of the bank', min: 0.03, max: 0.14, step: 0.001, value: 0.075, format: p1 }, upd);
    function upd() {
      const B = 0.025 + g.value + y.value, R = 0.045 + B, x = (c.value - 0.045) / B, k = c.value < 0.045 ? null : x >= 1 ? 0 : x > 0.75 ? 0.4 : x > 0.5 ? 0.6 : x > 0.25 ? 0.8 : 1, W = x0 => 100 * x0 / 0.15;
      f.plot.innerHTML = bars([{ label: 'Minimum', off: 0, w: W(0.045), color: C2, text: '4.5%' }, { label: '+ conservation', off: W(0.045), w: W(0.025), color: C1, text: '2.5%' }, { label: '+ systemic', off: W(0.07), w: W(g.value), color: C4, text: p1(g.value) }, { label: '+ countercyclical', off: W(0.07 + g.value), w: W(y.value), color: MUTED, text: p2(y.value) }, { label: 'Bank', off: 0, w: W(c.value), color: C1, text: p1(c.value) }]);
      f.out.innerHTML = `<span>Requirement: <b>${p2(R)}</b></span><span>${k === null ? '<b>Below the minimum: supervisor intervenes</b>' : k === 0 ? 'No restriction' : `<b>At least ${p0(k)} of profit must be retained</b>`}</span>`;
      explain(f.calc, [['Share of the buffer that is filled:', T`\frac{${P(c.value, 1)} - 4.5\%}{${P(B, 2)}} = ${P(Math.max(0, Math.min(1, x)), 0)}`], ['Quarters of the buffer: first (lowest) 100% retention, then 80, 60 and 40%. The buffer may be used, unlike the minimum; the price is restraint on dividends and bonuses.', null]]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Which requirement binds?', 'Tier 1 capital: 8.5% of RWA (6% + 2.5%) or 3% of the leverage exposure.');
    const e = slider(f.ctr, { label: 'Leverage exposure (billion)', min: 100, max: 2000, step: 10, value: 1000, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Average risk weight (RWA / exposure)', min: 0.05, max: 0.9, step: 0.01, value: 0.3, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Leverage ratio requirement', min: 0.03, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    function upd() {
      const a = 0.085 * d.value * e.value, b = l.value * e.value, x = l.value / 0.085;
      draw(f.plot, { height: 180, x: { domain: [0, 0.9], label: 'Average risk weight', format: p0 }, y: { domain: [0, 0.08 * e.value], label: 'Tier 1 capital required', format: n0 }, legend: [{ label: 'risk-based', color: C1 }, { label: 'leverage', color: C2 }], series: [{ type: 'line', data: [[0, 0], [0.9, 0.0765 * e.value]], color: C1, width: 3 }, { type: 'hline', value: b, color: C2 }, { type: 'points', data: [[d.value, Math.max(a, b)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Risk-based <b>${n1(a)}</b>, leverage <b>${n1(b)}</b></span><span><b>${a >= b ? 'Risk-based' : 'Leverage ratio'}</b> binds</span>`;
      explain(f.calc, [['Break-even risk weight:', T`\frac{${P(l.value, 2)}}{8.5\%} = ${P(x, 0)}`], ['Below it, for example for mortgage banks and dealers in government bonds, the simple rule is stricter. It protects against risk weights that are too low, but if it binds permanently it rewards risky assets.', null]]);
    }
    upd();
  }

  function vizLcr(root) {
    const f = frame(root, 'Liquidity coverage ratio', 'Will the liquid assets last for 30 days of stress? Amounts in billions.');
    const h = slider(f.ctr, { label: 'Level 1: cash, central bank, best government bonds', min: 0, max: 100, step: 1, value: 40, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Level 2 (market value, 15% haircut)', min: 0, max: 100, step: 1, value: 40, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Stable retail deposits (5% run-off)', min: 0, max: 600, step: 10, value: 300, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Unsecured from financial institutions (100%)', min: 0, max: 100, step: 1, value: 45, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Inflows from loans due (50%)', min: 0, max: 200, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const l2 = Math.min(0.85 * a.value, 2 / 3 * h.value), H = h.value + l2, o = 0.05 * s.value + u.value, q = Math.min(0.5 * i.value, 0.75 * o), N = Math.max(o - q, 0.01), r = H / N, m = Math.max(H, o, 1);
      f.plot.innerHTML = bars([{ label: 'Liquid assets', off: 0, w: 100 * H / m, color: C1, text: n1(H) }, { label: 'Outflows', off: 0, w: 100 * o / m, color: C2, text: n1(o) }, { label: 'Inflows (at most 75%)', off: 0, w: 100 * q / m, color: MUTED, text: n1(q) }]);
      f.out.innerHTML = `<span>LCR = <b>${N < 0.02 ? 'no outflows' : p0(r)}</b> ${r >= 1 ? '(fulfilled)' : '<b>(below 100%)</b>'}</span>${0.85 * a.value > 2 / 3 * h.value ? '<span>Level 2 limited to 40% of the total</span>' : ''}`;
      explain(f.calc, [['', T`\frac{${h.value} + ${F(l2, 1)}}{0.05\cdot ${s.value} + ${u.value} - ${F(q, 1)}} = \frac{${F(H, 1)}}{${F(N, 1)}}`], ['Silicon Valley Bank lost a quarter of its deposits in one day in March 2023: assumed rates of 5 to 40% in 30 days are no upper limit.', null]]);
    }
    upd();
  }

  function vizNsf(root) {
    const f = frame(root, 'Net stable funding ratio', 'Is what is tied up for a long time funded for a long time? Total assets 100.');
    const k = slider(f.ctr, { label: 'Capital and funding over 1 year (100%)', min: 5, max: 60, step: 1, value: 20, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Retail deposits (90 to 95%)', min: 0, max: 40, step: 1, value: 40, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loans to companies over 1 year (85%)', min: 0, max: 60, step: 1, value: 45, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Government bonds (5%)', min: 0, max: 40, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const rest = 100 - k.value - d.value, A = k.value + 0.92 * d.value, o = 100 - l.value - g.value, R = 0.85 * l.value + 0.05 * g.value + 0.5 * o, r = A / R;
      f.plot.innerHTML = bars([{ label: 'Available stable funding', off: 0, w: A, color: C1, text: n1(A) }, { label: 'Required stable funding', off: 0, w: R, color: C2, text: n1(R) }]);
      f.out.innerHTML = `<span>NSFR = <b>${p0(r)}</b></span><span>Remaining short-term funding from financial institutions: ${n0(rest)} (0%)</span>`;
      explain(f.calc, [['Remaining assets are loans up to one year (50%):', T`\frac{${k.value} + 0.92\cdot ${d.value}}{0.85\cdot ${l.value} + 0.05\cdot ${g.value} + 0.5\cdot ${o}} = ${P(r, 0)}`]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/basel3', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 22',
    title: 'Solvency, Liquidity and Other Regulation After the Crisis',
    lead: 'On Sunday, 14 September 2008, Lehman Brothers had a tier 1 ratio of 11%, almost three times the required level. On Monday it was insolvent. No reform after that could simply say “more of the same”. It had to ask: what counts as capital? What if risk weights are wrong? What if the bank is solvent and nobody lends it money the next morning? Basel III answers each question with its own ratio.',
    tex: T`\frac{\htmlClass{c-beta}{CET1}}{\htmlClass{c-prem}{RWA}} \ge 4.5\% + 2.5\% + \text{G-SIB} + CCyB`,
    legend: [['c-beta', 'shares and retained profit only'], ['c-prem', 'risk-weighted assets']],
    story: [
      ['b3-two', '<path d="M12 50 H34 V36 H56 V24 H78 V10 H108" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 58 H108" stroke="currentColor" stroke-width="4"/>', 'Basel 2.5', 'First aid for trading books'],
      ['b3-buf', '<rect x="30" y="38" width="60" height="18" fill="currentColor"/><rect x="30" y="24" width="60" height="11" fill="var(--hero-accent)"/><rect x="30" y="10" width="60" height="11" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Capital buffers', 'Minimum plus something to use'],
      ['b3-lev', '<path d="M12 46 L108 22" stroke="currentColor" stroke-width="7"/><path d="M48 58 L58 36 L68 58 Z" fill="var(--hero-accent)"/>', 'Leverage', 'The brake without risk weights'],
      ['b3-liq', '<path d="M60 6 C76 26 84 34 84 42 A24 18 0 0 1 36 42 C36 34 44 26 60 6 Z" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 60 H108" stroke="currentColor" stroke-width="5"/>', 'LCR and NSFR', '30 days, one year'],
    ],
    secs: [
      ['b3-theory', '0. Theory', 'What went wrong?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>CET1</b><p>Common equity tier 1: shares, retained earnings, reserves, after deductions.</p></div>
<div><b>Additional tier 1 (AT1)</b><p>Perpetual instruments with conversion or write-down, callable after five years at the earliest.</p></div>
<div><b>Tier 2</b><p>Subordinated debt of at least five years, certain reserves.</p></div>
<div><b>Going concern, gone concern</b><p>Capital that absorbs losses while the bank lives (tier 1) or after its failure (tier 2).</p></div>
<div><b>G-SIB</b><p>Global systemically important bank.</p></div>
<div><b>Buffer</b><p>Capital above the minimum that may be used in bad times.</p></div>
<div><b>HQLA</b><p>High-quality liquid assets.</p></div>
<div><b>CoCo</b><p>Contingent convertible bond: becomes equity or is written off when a trigger is reached.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Buffers follow Joseph in Egypt: seven fat years for seven lean ones. Spain had tried this with dynamic provisions from 2000; it helped but could not cover the collapse of a housing bubble. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: several nets instead of one</h3>
<p>Every ratio can be deceived. Risk weights by models, leverage by risky assets, LCR by day 31. Together they are much more difficult to fool.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Buffers are used.</b> In 2020 many banks preferred not to fall below them for fear of the market’s reaction.</p>
<p><b>2. The next crisis resembles the last.</b> Run-off rates come from 2008; digital bank runs are faster.</p>
<p><b>3. Losses in failure are borne by creditors.</b> States must dare to allow it: Credit Suisse, 2023.</p>
</div>`],
      ['b3-two', '1. Basel 2.5', 'First aid for trading books', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Market risk since the end of 2011</span>$$\max(VaR_{t-1},\,m_c\overline{VaR}) + \max(SVaR_{t-1},\,m_s\overline{SVaR}) + SRC + IRC + CRC$$</div></div>
<viz viz25>
<table class="t"><thead><tr><th>Element</th><th>Content</th></tr></thead><tbody>
<tr><td>Stressed VaR</td><td>10 days, 99%, calibrated to a year of stress (mostly 2008)</td></tr>
<tr><td>Incremental risk charge (IRC)</td><td>default and migration of bonds in the trading book; one year, 99.9%, constant level of risk, liquidity horizon at least three months</td></tr>
<tr><td>Comprehensive risk charge (CRC)</td><td>correlation-dependent products (index tranches, nth-to-default); replaces specific risk and IRC; with a model at least 8% of the standardised charge</td></tr>
<tr><td>Other securitisations</td><td>as in the banking book; re-securitisations much higher</td></tr>
</tbody></table>
<p>Reason: banks had moved credit risks into the trading book, where they needed less capital. Successor: <a href="#/frm2mr/frtb">Fundamental Review of the Trading Book</a>.</p>`],
      ['b3-buf', '2. Capital buffers', 'Minimum plus something to use', T`
<table class="t"><thead><tr><th>In % of RWA</th><th>CET1</th><th>Tier 1</th><th>Total</th></tr></thead><tbody>
<tr><td>Minimum</td><td>4.5</td><td>6.0</td><td>8.0</td></tr>
<tr><td>With conservation buffer 2.5</td><td>7.0</td><td>8.5</td><td>10.5</td></tr>
<tr><td>Plus countercyclical buffer 0 to 2.5</td><td colspan="3">set nationally, in credit booms</td></tr>
<tr><td>Plus G-SIB 1.0 to 3.5</td><td colspan="3">by size, interconnectedness, substitutability, complexity, cross-border activity</td></tr>
</tbody></table>
<viz vizBuf>
<h3>Total loss-absorbing capacity (TLAC)</h3>
<p>G-SIBs need capital and convertible debt of 18% of RWA and 6.75% of the leverage exposure, so that they can be wound up without taxpayers.</p>
<h3>Contingent convertible bonds</h3>
<deal dealCoc>
<p>Banks issue them because interest is usually tax deductible, they do not dilute until triggered, and they count as AT1 if the trigger is at least 5.125% CET1 and they are perpetual. Investors receive higher interest. Risk: triggers based on book values react late; a share price trigger could cause a spiral. In March 2023 Credit Suisse’s AT1 bonds of 16 billion francs were written down to zero.</p>`],
      ['b3-lev', '3. Leverage', 'The brake without risk weights', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Leverage ratio</span>$$\frac{\text{tier 1}}{\text{total exposure}} \ge 3\%$$</div></div>
<viz vizLev>
<p>Exposure: balance sheet, derivatives, securities financing, off-balance-sheet positions with conversion factors. For G-SIBs an additional half of their surcharge since 2023. The US demanded more from large banks (supplementary leverage ratio) and lowered the extra requirement in 2026 to half the surcharge.</p>
<h3>Counterparty and concentration</h3>
<ul><li><b>CVA charge:</b> two thirds of counterparty losses in the crisis came from changes in value, not from defaults.</li><li><b>Large exposures:</b> at most 25% of tier 1 to one counterparty, 15% between G-SIBs.</li></ul>`],
      ['b3-liq', '4. LCR and NSFR', '30 days, one year', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Liquidity coverage ratio</span>$$\frac{HQLA}{\text{net outflows, 30 days}} \ge 100\%$$</div><div class="fcard"><span class="flabel">Net stable funding ratio</span>$$\frac{\text{available stable funding}}{\text{required stable funding}} \ge 100\%$$</div></div>
<viz vizLcr>
<viz vizNsf>
<p>In depth: <a href="#/frm2lq/liquidity">Liquidity risk</a> and the following chapters.</p>
<h3>Laws after the crisis</h3>
<table class="t"><thead><tr><th>Law</th><th>Content</th></tr></thead><tbody>
<tr><td>US: Dodd-Frank, 2010</td><td>Financial Stability Oversight Council; orderly liquidation and living wills; annual stress tests; Volcker rule against proprietary trading; central clearing of swaps; 5% retention for securitisations; Consumer Financial Protection Bureau</td></tr>
<tr><td>EU</td><td>CRD IV and CRR (Basel III); BRRD (recovery, resolution, bail-in); EMIR (derivatives); banking union with ECB supervision</td></tr>
<tr><td>UK</td><td>ring-fencing of retail banks since 2019</td></tr>
</tbody></table>
<p>Next: <a href="#/frm2or/reforms">The reforms of 2017</a>.</p>`],
      ['b3-prac', 'In practice', 'Quarterly capital planning of a G-SIB', T`
<ol class="steps">
<li><b>Requirement</b><span class="who">finance</span><p>4.5 + 2.5 + 1.5 + 0.6 (average of country buffers) = 9.1%.</p></li>
<li><b>Pillar 2</b><span class="who">supervisor</span><p>1.1% extra for interest rate risk.</p></li>
<li><b>Own cushion</b><span class="who">board</span><p>1.5% above: target 11.7%.</p></li>
<li><b>Actual</b><span class="who">finance</span><p>12.3%.</p></li>
<li><b>Leverage</b><span class="who">finance</span><p>4.4% against 3.75%.</p></li>
<li><b>Liquidity</b><span class="who">treasury</span><p>LCR 134%, NSFR 116%.</p></li>
<li><b>Scarcest</b><span class="who">CFO</span><p>Leverage at the end of the quarter: repo business reduced.</p></li>
<li><b>Publish</b><span class="who">finance</span><p>All ratios in the Pillar 3 report.</p></li>
</ol>`],
    ],
    deals: { dealCoc: { w: 740, h: 180, aria: 'How a contingent convertible bond works', nodes: { I: { x: 110, y: 80, label: 'Investor', sub: 'receives 8%', kind: 'mkt', w: 140 }, B: { x: 370, y: 80, label: 'Bank', sub: 'CET1 above 5.125%', kind: 'bank', w: 170 }, S: { x: 630, y: 80, label: 'Equity', sub: 'if CET1 falls below', kind: 'me', w: 170 } }, edges: [{ from: 'I', to: 'B', label: '', color: 'c1' }, { from: 'B', to: 'S', label: '', color: 'c2', dash: true }], caption: 'Debt in good times, equity in bad ones. The conversion costs the bank no cash and removes the obligation to pay interest.' } },
    viz: { viz25, vizBuf, vizLev, vizLcr, vizNsf },
    qa: [
      ['Which changes did Basel 2.5 introduce for market risk?', 'It added a stressed VaR calibrated to a period of stress, so that capital does not collapse in calm times and at least doubles; an incremental risk charge for default and migration at 99.9% over one year with liquidity horizons of at least three months; and a comprehensive risk charge for correlation products. Other securitisations were treated as in the banking book.', ['stressed VaR', 'IRC', 'CRC']],
      ['How did Basel III change capital and its buffers?', 'It narrowed CET1 to common shares and retained earnings after deductions, abolished tier 3 and required 4.5% CET1, 6% tier 1 and 8% total. A capital conservation buffer of 2.5%, a countercyclical buffer up to 2.5% and a G-SIB surcharge of 1 to 3.5%, all in CET1, come on top. Using the buffers restricts dividends and bonuses in stages from 40 to 100% retention.', ['quality', 'minimum ratios', 'three buffers']],
      ['Why is there a leverage ratio, and what is its weakness?', 'Risk weights had proved unreliable and manipulable, and markets looked at simple ratios. Tier 1 of at least 3% of total exposure is a backstop. As it treats all assets alike it creates an incentive to hold risky assets if it binds, and penalises low-risk activities such as repo and market making in government bonds.', ['backstop', 'model-independent', 'incentive']],
      ['Explain LCR and NSFR.', 'LCR requires high-quality liquid assets at least equal to net cash outflows in a 30-day stress scenario; level 2 assets are limited to 40%, inflows to 75% of outflows. NSFR requires available stable funding at least equal to required stable funding over one year, with weights by maturity and stability of funding and liquidity of assets. The first ensures short-term resilience, the second a sustainable structure.', ['30 days', 'HQLA', 'one year, structure']],
      ['How do CoCos work and why are they issued?', 'They pay interest like bonds but are converted into shares or written down when the CET1 ratio falls below a trigger or the supervisor declares non-viability. For banks they count as additional tier 1, interest may be deductible, and in a crisis they provide equity without new investors. Investors bear loss before failure and receive higher yields. Triggers may be late or create destabilising expectations.', ['trigger', 'AT1', 'automatic recapitalisation']],
    ],
    probs: [
      ['Basel 2.5 (3 points)', 'VaR yesterday 22, average 20; stressed VaR yesterday 60, average 55; multipliers 3; IRC 60, CRC 25. Charge?', [
        ['VaR', T`$$\max(22, 60) = 60$$`],
        ['Stressed', T`$$\max(60, 165) = 165$$`],
        ['Total', T`$$310$$`]]],
      ['Buffer (3 points)', 'G-SIB 1.5%, countercyclical 1%, CET1 7.5%. Requirement? Minimum retention?', [
        ['Requirement', T`$$4.5 + 2.5 + 1.5 + 1.0 = 9.5\%$$`],
        ['Filled', T`$$3.0/5.0 = 60\%:\ \text{third quarter}$$`],
        ['Retention', T`$$60\%$$`]]],
      ['Capital components (3 points)', 'Common shares 30, retained earnings 25, goodwill 8, CoCo 6, subordinated debt 10, RWA 500 (billions). Ratios?', [
        ['CET1', T`$$47/500 = 9.4\%$$`],
        ['Tier 1', T`$$53/500 = 10.6\%$$`],
        ['Total', T`$$63/500 = 12.6\%$$`]]],
      ['LCR (3 points)', 'Level 1: 40; level 2: 40 (haircut 15%). Outflows 60, inflows 20. LCR?', [
        ['Limit for level 2', T`$$\min(34,\ \tfrac{2}{3}\cdot 40) = 26.7$$`],
        ['LCR', T`$$66.7/40 = 167\%$$`]]],
      ['Leverage (2 points)', 'Exposure 1,000, RWA 300. Tier 1 requirement 8.5% of RWA or 3% of exposure? Which binds, and from which density?', [
        ['Values', T`$$25.5;\quad 30$$`],
        ['Result', T`$$\text{leverage; risk-based from}\ 35\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Aurum: RWA 400 billion, leverage exposure 1,500 billion. CET1 34, CoCos 8, tier 2 12 billion. G-SIB surcharge 1%, countercyclical buffer 0.5%. HQLA 180, outflows in 30 days 260, inflows 90 billion. The board wants to pay 70% of profits as dividends.</p>',
    mcq: [
      ['Case: CET1 ratio and requirement are:', ['8.5% and 8.5%: just fulfilled', '10.5% and 8.5%', '8.5% and 7%', '13.5% and 10.5%'], 0, '34/400, and 4.5 + 2.5 + 1 + 0.5.'],
      ['Case: the leverage ratio is:', ['2.8%, below the minimum of 3%', '3.6%', '10.5%', '2.3%, tier 1 excluding CoCos'], 0, 'Tier 1 includes CoCos: 42/1,500.'],
      ['Case: the LCR is:', ['106%', '69%', '200%', '51%'], 0, '180/(260 − 90); the limit on inflows (195) is not reached.'],
      ['Case: which requirement forces Aurum to act first?', ['Leverage ratio', 'LCR', 'CET1 ratio', 'Total capital'], 0, 'Only it is violated; an example of the backstop with a density of 27%.'],
      ['Stressed VaR was introduced because:', ['VaR from calm data falls just when risks build up', 'VaR was too high', 'credit risk was missing in the banking book', 'it is easier to calculate'], 0, 'It is calibrated to a fixed stress period.'],
      ['The incremental risk charge covers:', ['default and migration risk in the trading book', 'operational losses', 'changes in interest rates', 'liquidity of deposits'], 0, 'At 99.9% over a year, like the banking book.'],
      ['Which counts as CET1?', ['Retained earnings', 'Contingent convertible bonds', 'Subordinated debt', 'Goodwill'], 0, 'Goodwill is deducted, CoCos are AT1.'],
      ['The countercyclical buffer is intended to:', ['rise in credit booms and be released in downturns', 'be constant', 'apply only to G-SIBs', 'replace the minimum'], 0, 'It dampens the credit cycle and creates reserves.'],
      ['If a bank falls into the lowest quarter of the conservation buffer, it must:', ['retain 100% of its profits', 'close', 'retain 40%', 'issue CoCos'], 0, 'The restriction decreases to 40% in the highest quarter.'],
      ['Level 2 assets in the LCR are limited to:', ['40% of the total', '15%', '75%', 'no limit'], 0, 'Level 2B additionally to 15%; 75% is the limit on inflows.'],
      ['The NSFR primarily prevents:', ['funding long-term illiquid assets with very short-term money', 'default of borrowers', 'fraud', 'low interest rates'], 0, 'It is a structural ratio with a horizon of one year.'],
      ['Which reform prohibits US banks from most proprietary trading?', ['Volcker rule', 'EMIR', 'BRRD', 'Solvency II'], 0, 'Part of the Dodd-Frank Act of 2010.'],
    ],
    sum: {
      formulas: [['Basel 2.5', T`$VaR+SVaR+SRC+IRC+CRC$`, 'each max(last, m × average)'], ['CET1', '4.5 + 2.5 + CCyB + G-SIB', '% of RWA'], ['leverage', T`$\text{tier 1}/\text{exposure}\ge3\%$`, ''], ['LCR', T`$HQLA/(\text{out}-\min(\text{in},0.75\,\text{out}))$`, '30 days'], ['NSFR', 'ASF / RSF', 'one year']],
      mistakes: [['CoCo is CET1.', 'AT1.'], ['Buffer = minimum.', 'May be used.'], ['LCR and NSFR are the same.', '30 days against a year.'], ['Leverage ignores derivatives.', 'Included.']],
      terms: [['CCyB', 'countercyclical buffer'], ['TLAC', 'total loss-absorbing capacity'], ['bail-in', 'creditors bear losses'], ['living will', 'plan for a bank’s orderly end'], ['density', 'RWA / exposure']],
      goals: [['Basel 2.5', '<a href="#b3-two">Part 1</a>, T1, P1'], ['Capital, buffers, CoCos', '<a href="#b3-buf">Part 2</a>, T2, T5, P2, P3'], ['Leverage', '<a href="#b3-lev">Part 3</a>, T3, P5'], ['LCR, NSFR, laws', '<a href="#b3-liq">Part 4</a>, T4, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/basel">Capital Regulation Before the Global Financial Crisis</a>. Next: <a href="#/frm2or/reforms">Basel III: Finalising Post-Crisis Reforms</a>.',
    },
    defs: { C: ['Common equity tier 1', ''], R: ['Risk-weighted assets', ''], y: ['Countercyclical capital buffer, 0 to 2.5%', ''], V: ['10-day VaR at 99%', ''], S: ['Stressed VaR', ''], m: ['Multiplier, at least 3', ''], H: ['High-quality liquid assets', ''], I: ['Incremental risk charge', ''], K: ['Comprehensive risk charge', ''], X: ['Specific risk charge', ''] },
    symbols: [['CET1', 'C'], ['RWA', 'R'], ['CCyB', 'y'], [T`SVaR_{t-1}`, 'S'], ['SVaR', 'S'], [T`VaR_{t-1}`, 'V'], ['VaR', 'V'], ['m_c', 'm'], ['m_s', 'm'], ['HQLA', 'H'], ['IRC', 'I'], ['CRC', 'K'], ['SRC', 'X']],
    terms: [['re-securitisations', 'Securitisations of securitisation tranches.'], ['ring-fencing', 'Legal separation of retail from investment banking.'], ['proprietary trading', 'Trading for the bank’s own account.']],
  });
})();
