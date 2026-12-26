/* FRM Part I · Valuation and Risk Models · Interest Rates
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const curve = (a, b) => t => a + b * (1 - Math.exp(-t / 3)); // continuous-like spot, semiannual
  function vizComp(root) {
    const f = frame(root, 'Compounding frequency', '100 invested for a number of years.');
    const r = slider(f.ctr, { label: 'Rate', min: 0.01, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const v = [1, 2, 4, 12].map(m => 100 * (1 + r.value / m) ** (m * t.value)), e = 100 * Math.exp(r.value * t.value), k = 100 / (e * 1.15);
      f.plot.innerHTML = bars([...v.map((x, i) => ({ label: ['annual', 'semiannual', 'quarterly', 'monthly'][i], w: x * k, color: i === 1 ? C1 : MUTED, text: n2(x) })), { label: 'continuous', w: e * k, color: C2, text: n2(e) }]);
      const q = 4 * ((1 + r.value / 2) ** 0.5 - 1);
      f.out.innerHTML = `<span>Semiannual ${p1(r.value)} = <b>${p2((1 + r.value / 2) ** 2 - 1)}</b> annual = <b>${p2(q)}</b> quarterly</span>`;
      explain(f.calc, [
        ['Final value, semiannual:', T`100\left(1 + \frac{${F(r.value, 3)}}{2}\right)^{${F(2 * t.value, 0)}} = ${F(v[1], 2)}`],
        ['Equivalent rate:', T`\left(1 + \frac{r_{m_1}}{m_1}\right)^{m_1} = \left(1 + \frac{r_{m_2}}{m_2}\right)^{m_2}`],
      ]);
    }
    upd();
  }

  function vizCur(root) {
    const f = frame(root, 'Spot, forward and par rates', 'Semiannual compounding. Shape the spot curve.');
    const a = slider(f.ctr, { label: 'Short rate', min: 0.005, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Slope (long − short)', min: -0.04, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const T0 = slider(f.ctr, { label: 'Maturity considered', min: 0.5, max: 10, step: 0.5, value: 5, format: n1 }, upd);
    function upd() {
      const s = curve(Math.max(a.value, 0.002 - Math.min(0, b.value)), b.value), N = 20, D = Array.from({ length: N + 1 }, (_, i) => (1 + s(i / 2) / 2) ** -i), X = Array.from({ length: N }, (_, i) => (i + 1) / 2), Fw = X.map((t, i) => 2 * (D[i] / D[i + 1] - 1)); let A = 0; const Pr = X.map((t, i) => { A += D[i + 1]; return 2 * (1 - D[i + 1]) / A; }), k = 2 * T0.value, all = [...X.map(s), ...Fw, ...Pr];
      draw(f.plot, { height: 230, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [Math.min(...all) - 0.004, Math.max(...all) + 0.004], label: 'Rate', format: p1 }, legend: [{ label: 'forward', color: C2 }, { label: 'spot', color: C1 }, { label: 'par', color: C4 }], series: [{ type: 'line', data: X.map((t, i) => [t, Fw[i]]), color: C2, width: 2.6 }, { type: 'line', data: X.map(t => [t, s(t)]), color: C1, width: 3 }, { type: 'line', data: X.map((t, i) => [t, Pr[i]]), color: C4, width: 2.6 }, { type: 'vline', value: T0.value, color: MUTED }] });
      const sp = s(T0.value), an = D.slice(1, k + 1).reduce((x, y) => x + y, 0);
      f.out.innerHTML = `<span>Spot: <b>${p2(sp)}</b></span><span>Forward (${n1(T0.value - 0.5)} to ${n1(T0.value)}): <b>${p2(Fw[k - 1])}</b></span><span>Par rate: <b>${p2(Pr[k - 1])}</b></span>`;
      explain(f.calc, [
        ['Discount factor:', T`d(${F(T0.value, 1)}) = \left(1 + \frac{${F(sp, 5)}}{2}\right)^{-${F(k, 0)}} = ${F(D[k], 5)}`],
        ['Forward rate:', T`2\left(\frac{d(${F(T0.value - 0.5, 1)})}{d(${F(T0.value, 1)})} - 1\right) = 2\left(\frac{${F(D[k - 1], 5)}}{${F(D[k], 5)}} - 1\right) = ${P(Fw[k - 1], 2)}`],
        ['Par rate, A = sum of the discount factors:', T`\frac{2(1 - d(T))}{A(T)} = \frac{2(1 - ${F(D[k], 5)})}{${F(an, 4)}} = ${P(Pr[k - 1], 2)}`],
      ]);
    }
    upd();
  }

  function vizMat(root) {
    const f = frame(root, 'Longer or shorter: which bond is dearer?', 'Bonds with the same coupon but different maturity, valued on the same curve.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0.01, max: 0.09, step: 0.0025, value: 0.045, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Short rate', min: 0.005, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Slope', min: -0.03, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    function upd() {
      const s = curve(Math.max(a.value, 0.002 - Math.min(0, b.value)), b.value), N = 20, D = Array.from({ length: N + 1 }, (_, i) => (1 + s(i / 2) / 2) ** -i); let A = 0; const Y = [[0, 100]]; for (let i = 1; i <= N; i++) { A += D[i]; Y.push([i / 2, 50 * c.value * A + 100 * D[i]]); } const fw = Array.from({ length: N }, (_, i) => 2 * (D[i] / D[i + 1] - 1)), k = fw.findIndex((x, i) => i && (x - c.value) * (fw[0] - c.value) < 0);
      const V = Y.map(z => z[1]);
      draw(f.plot, { height: 190, x: { domain: [0, 10], label: 'Maturity (years)', format: n0 }, y: { domain: [Math.min(...V) - 1, Math.max(...V) + 1], label: 'Price', format: n0 }, series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>${k > 0 ? `Forward rate crosses the coupon at about <b>${n1((k + 1) / 2)} years</b>: there the price turns` : fw[0] < c.value ? 'All forward rates below the coupon: <b>price rises with maturity</b>' : 'All forward rates above the coupon: <b>price falls with maturity</b>'}</span>`;
      explain(f.calc, [
        ['Extending by half a year adds the coupon for this period and postpones the principal. This is good if the coupon is above the forward rate of the period, bad otherwise.', T`P(T+0.5) - P(T) = 100\,d(T+0.5)\cdot\frac{c - f}{2}`],
      ]);
    }
    upd();
  }

  function vizStp(root) {
    const f = frame(root, 'Trading on a steeper or flatter curve', 'Two-year and ten-year bond at par with the current yields; DV01-neutral position with 100 million in the ten-year.');
    let st = true; button(f, 'Steepener', () => { st = true; upd(); }); button(f, 'Flattener', () => { st = false; upd(); });
    const x = slider(f.ctr, { label: 'Two-year yield changes by (bp)', min: -100, max: 100, step: 5, value: -20, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Ten-year yield changes by (bp)', min: -100, max: 100, step: 5, value: 25, format: n0 }, upd);
    function upd() {
      const pv = (c, n, r) => { let s = 0; for (let i = 1; i <= 2 * n; i++) s += 50 * c / (1 + r / 2) ** i; return s + 100 / (1 + r / 2) ** (2 * n); }, dv = (c, n) => (pv(c, n, c - 0.0001) - pv(c, n, c + 0.0001)) / 2, a = dv(0.035, 2), b = dv(0.042, 10), N = 100 * b / a, g = st ? 1 : -1, A = g * N * (pv(0.035, 2, 0.035 + x.value / 1e4) - 100) / 100, B = -g * (pv(0.042, 10, 0.042 + y.value / 1e4) - 100), sl = y.value - x.value;
      f.plot.innerHTML = table(['', 'Position (million)', 'Result (million)'], [['Two-year', s0(g * N), s2(A)], ['Ten-year', s0(-g * 100), s2(B)], ['Together', '', s2(A + B)]], [2]);
      f.out.innerHTML = `<span>Curve becomes <b>${sl > 0 ? 'steeper' : sl < 0 ? 'flatter' : 'neither steeper nor flatter'}</b> by ${n0(Math.abs(sl))} bp</span><span>Result: <b>${s2(A + B)} million</b></span>`;
      explain(f.calc, [
        ['Two-year amount with the same DV01:', T`100\cdot\frac{${F(b, 5)}}{${F(a, 5)}} = ${F(N, 0)}`],
        ['The trade bets only on the difference between the two yields; a parallel shift has almost no effect. Steepener: buy short, sell long. Flattener: the reverse.', null],
        ['Bull and bear say whether yields fall or rise: a <b>bull steepener</b> means that short rates fall more than long ones.', null],
      ]);
    }
    upd();
  }

  function vizSwap(root) {
    const f = frame(root, 'Swap rates are par rates', 'Swap rates quoted (semiannual, fixed against the overnight reference rate). Discount factors follow step by step.');
    const S = [0.030, 0.033, 0.0355, 0.0375].map((v, i) => slider(f.ctr, { label: `${(i + 1) / 2} years`, min: 0.005, max: 0.08, step: 0.0005, value: v, format: p2 }, upd));
    function upd() {
      const D = []; S.forEach(s => D.push((1 - s.value / 2 * D.reduce((a, b) => a + b, 0)) / (1 + s.value / 2)));
      const z = D.map((d, i) => 2 * (d ** (-1 / (i + 1)) - 1)), fw = D.map((d, i) => 2 * ((i ? D[i - 1] : 1) / d - 1));
      f.plot.innerHTML = table(['Years', 'Swap (par) rate', 'Discount factor', 'Spot rate', 'Forward rate'], D.map((d, i) => [n1((i + 1) / 2), p2(S[i].value), n4(d), p2(z[i]), p2(fw[i])]));
      f.out.innerHTML = `<span>${fw.some(x => x < 0) ? '<b>A forward rate is negative: check the inputs</b>' : `Two-year spot rate: <b>${p2(z[3])}</b>`}</span>`;
      explain(f.calc, [
        ['Fixed leg with notional is worth 100, so:', T`1 = \frac{s}{2}\left(d_1 + \dots + d_n\right) + d_n`],
        ['Last factor:', T`d_4 = \frac{1 - ${F(S[3].value / 2, 5)}(${D.slice(0, 3).map(d => F(d, 4)).join(' + ')})}{1 + ${F(S[3].value / 2, 5)}} = ${F(D[3], 5)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1vrm/rates', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 10',
    title: 'Interest Rates',
    lead: 'The same bond market can be described in three languages: spot rates, forward rates and par rates. They contain the same information, but each answers a different question: what does money cost until year five, what does it cost in year five, and what coupon would be fair?',
    tex: T`d(t) = \frac{1}{\left(1 + \frac{\htmlClass{c-beta}{r(t)}}{2}\right)^{2t}}\qquad 1 + \frac{\htmlClass{c-prem}{f}}{2} = \frac{d(t-0.5)}{d(t)}`,
    legend: [['c-beta', 'spot rate until t'], ['c-prem', 'forward rate for the last half-year']],
    story: [
      ['sr-comp', '<path d="M12 54 V46 H30 V38 H48 V28 H66 V18 H84 V8 H106" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 54 C50 48 84 30 106 4" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Compounding', 'How frequently is interest added?'],
      ['sr-sfp', '<path d="M12 50 C36 26 70 16 108 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 50 C36 34 70 26 108 22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 50 C36 38 70 32 108 30" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="7 4"/>', 'Spot, forward and par', 'Three languages'],
      ['sr-shape', '<path d="M12 44 H108" stroke="currentColor" stroke-width="4"/><path d="M12 54 C40 40 70 20 108 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M98 34 V22 M92 28 L98 21 L104 28" stroke="currentColor" stroke-width="4" fill="none"/>', 'Curve shapes', 'Steeper or flatter'],
      ['sr-swap', '<path d="M14 24 H98 M88 14 L99 24 L88 34" stroke="currentColor" stroke-width="5" fill="none"/><path d="M106 44 H22 M32 34 L21 44 L32 54" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Swap rates', 'The market’s par rates'],
    ],
    secs: [
      ['sr-theory', '0. Theory', 'Three languages for one market', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Spot rate r(t)</b><p>Rate for money lent today until t.</p></div>
<div><b>Forward rate</b><p>Rate fixed today for a future period.</p></div>
<div><b>Par rate</b><p>Coupon at which a bond costs 100.</p></div>
<div><b>Swap rate</b><p>Fixed rate of a swap worth zero.</p></div>
<div><b>Term structure</b><p>Rates as a function of maturity.</p></div>
<div><b>Steepening</b><p>Difference between long and short rates grows.</p></div>
<div><b>Flattening</b><p>The difference shrinks.</p></div>
<div><b>Annuity factor A(T)</b><p>Sum of the discount factors on payment dates.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Forward rates were described by Irving Fisher as early as 1896. For traders the curve became a subject of its own when Salomon Brothers published monthly tables of spot and forward rates in the 1980s. In August 2019 the ten-year Treasury yield fell below the two-year yield; a recession followed within a year, though its trigger was a virus. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: average and marginal</h3>
<p>The spot rate is something like an average of forward rates up to that date. If the next forward rate is higher than the average so far, the average rises. Therefore with rising curves the forward curve lies above the spot curve, and the par curve slightly below it.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Rates are quoted semiannually</b> in this chapter, as in the US bond market. Without a statement of frequency a rate is meaningless.</p>
<p><b>2. Forward rates are not forecasts.</b> They are break-even rates.</p>
<p><b>3. Swap discounting:</b> today overnight reference rates are used for floating payments and for discounting. With that the floating leg is worth 100.</p>
</div>`],
      ['sr-comp', '1. Compounding', 'How frequently is interest added?', T`
<viz vizComp>`],
      ['sr-sfp', '2. Spot, forward and par', 'Three languages', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Spot rate from the discount factor</span>$$r(t) = 2\left[d(t)^{-\frac{1}{2t}} - 1\right]$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Forward from spot rates</span>$$\left(1+\tfrac{r(t)}{2}\right)^{2t}\!\!\left(1+\tfrac f2\right) = \left(1+\tfrac{r(t+0.5)}{2}\right)^{2t+1}$$</div><div class="fcard"><span class="flabel">Par rate</span>$$p(T) = \frac{2\,[1 - d(T)]}{A(T)}$$</div></div>
<viz vizCur>
<table class="t"><thead><tr><th>Curve</th><th>Order</th></tr></thead><tbody>
<tr><td>Rising</td><td>forward &gt; spot &gt; par</td></tr>
<tr><td>Flat</td><td>all equal</td></tr>
<tr><td>Falling</td><td>forward &lt; spot &lt; par</td></tr>
</tbody></table>
<viz vizMat>`],
      ['sr-shape', '3. Curve shapes', 'Steeper or flatter', T`
<viz vizStp>
<table class="t"><thead><tr><th></th><th>Rates fall (bull)</th><th>Rates rise (bear)</th></tr></thead><tbody>
<tr><td>Steeper</td><td>short ones fall more</td><td>long ones rise more</td></tr>
<tr><td>Flatter</td><td>long ones fall more</td><td>short ones rise more</td></tr>
</tbody></table>`],
      ['sr-swap', '4. Swap rates', 'The market’s par rates', T`
<viz vizSwap>
<p>Why swap rates instead of government bonds? They exist for many round maturities, there is no shortage of a certain issue, and no tax advantage. The structure of swaps: <a href="#/frm1fmp/swaps">Swaps</a>. The bootstrap with continuous rates: <a href="#/frm1fmp/rates">Properties of interest rates</a>.</p>`],
      ['sr-prac', 'In practice', 'A treasurer decides on maturity', T`
<ol class="steps">
<li><b>State the need</b><span class="who">treasurer</span><p>50 million for five years.</p></li>
<li><b>Look at the curve</b><span class="who">treasurer</span><p>One year 3.2%, five years 4.4%.</p></li>
<li><b>Calculate forwards</b><span class="who">analyst</span><p>One-year rate in four years: 5.4%.</p></li>
<li><b>Ask the right question</b><span class="who">treasurer</span><p>Not “is 4.4% dear?”, but “will short rates rise above the forwards?”</p></li>
<li><b>Compare with one’s own view</b><span class="who">economist</span><p>Expected peak 4.5%: floating would be cheaper on average.</p></li>
<li><b>Look at the risk</b><span class="who">chief financial officer</span><p>Each additional percentage point costs 0.5 million a year.</p></li>
<li><b>Mix</b><span class="who">chief financial officer</span><p>60% fixed, 40% floating.</p></li>
<li><b>Compare each year</b><span class="who">treasurer</span><p>Actual short rates against the forwards of the time.</p></li>
</ol>`],
    ],
    viz: { vizComp, vizCur, vizMat, vizStp, vizSwap },
    qa: [
      ['Define spot, forward and par rate and explain their relationship.', 'The spot rate is the rate for a loan from today to t with a single repayment. The forward rate applies to a future period and is determined by two spot rates. The par rate is the coupon with which a bond is worth its principal. With a rising curve the forward rate lies above the spot rate and this above the par rate, because the spot rate averages forward rates and the par rate gives weight to earlier spot rates.', ['until t / in the period / coupon', 'average and marginal', 'order depends on slope']],
      ['How can discount factors be derived from swap rates?', 'The fixed side of a swap, including the notional, is worth par at the swap rate, since the floating side is as well. Therefore swap rates are par rates. From the shortest maturity one obtains the first discount factor, inserts it in the equation for the next one, and so on. Spot and forward rates then follow.', ['fixed leg = 100', 'par rate', 'bootstrap']],
      ['What influence does maturity have on the price of a bond with a given coupon?', 'If one extends the maturity by a period, the holder receives the coupon for it but gets the principal later. The price rises if the coupon exceeds the forward rate for this period, and falls if it is below. With a flat curve this means: bonds above par become dearer with maturity, those below par cheaper.', ['coupon versus forward rate', 'rises if higher', 'flat curve special case']],
      ['Explain steepening and flattening and a corresponding trade.', 'The curve steepens if the difference between long and short rates grows, and flattens if it shrinks; both are possible with rising or falling rates. Whoever expects a steeper curve buys short bonds and sells long ones with the same DV01, so that a parallel shift has no effect. For flattening the positions are reversed.', ['difference long − short', 'equal DV01', 'buy short, sell long']],
      ['Why does compounding frequency matter for bond pricing and comparison?', 'The same quoted rate gives a higher final value with more frequent compounding. Rates can only be compared after conversion to the same frequency. US bonds are quoted semiannually, many European ones annually; 6% semiannually corresponds to 6.09% annually. Discounting with the wrong frequency leads to wrong prices, with an error growing with maturity.', ['quoted versus effective', 'convert', 'market conventions']],
    ],
    probs: [
      ['Conversion (2 points)', '6% semiannual. Equivalent annual and quarterly rate?', [
        ['Annual', T`$$1.03^2 - 1 = 6.09\%$$`],
        ['Quarterly', T`$$4(1.03^{0.5} - 1) = 5.956\%$$`]]],
      ['Spot and forward (4 points)', 'd(1) = 0.9610, d(1.5) = 0.9390 (semiannual). Spot rates and forward rate from 1 to 1.5?', [
        ['r(1)', T`$$2(0.9610^{-1/2} - 1) = 4.018\%$$`],
        ['r(1.5)', T`$$2(0.9390^{-1/3} - 1) = 4.240\%$$`],
        ['Forward', T`$$2\left(\tfrac{0.9610}{0.9390} - 1\right) = 4.686\%$$`]]],
      ['Par rate (3 points)', 'd(0.5) = 0.982, d(1) = 0.961, d(1.5) = 0.939. Par rate for 1.5 years? Price of a 6% bond?', [
        ['Par rate', T`$$\frac{2(1 - 0.939)}{2.882} = 4.233\%$$`],
        ['Price', T`$$3\cdot 2.882 + 93.9 = 102.546$$`]]],
      ['Swap bootstrap (4 points)', 'Semiannual swap rates: 0.5 years 3.0%, 1 year 3.3%, 1.5 years 3.55%. Discount factors?', [
        ['d₁', T`$$1/1.015 = 0.98522$$`],
        ['d₂', T`$$\frac{1 - 0.0165\cdot 0.98522}{1.0165} = 0.96778$$`],
        ['d₃', T`$$\frac{1 - 0.01775\cdot 1.95300}{1.01775} = 0.94850$$`]]],
      ['Steepener (3 points)', 'DV01 per 100: two-year 0.0191, ten-year 0.0810. Sold: 100 million ten-year. Purchase of two-year? Result if the two-year yield falls by 20 bp and the ten-year rises by 25 bp (first order)?', [
        ['Amount', T`$$100\cdot\tfrac{0.0810}{0.0191} = 424\ \text{million}$$`],
        ['Result', T`$$81{,}000\cdot 20 + 81{,}000\cdot 25 = 3.645\ \text{million}$$`]]],
    ],
    mcq: [
      ['The spot curve is rising. Which order is right?', ['forward > spot > par', 'par > spot > forward', 'spot > forward > par', 'all equal'], 0, 'The marginal rate is above the average, and the par rate also gives weight to the lower short rates.'],
      ['r(1) = 4%, r(1.5) = 4.4%, semiannual. Forward rate from 1 to 1.5 is about:', ['5.2%', '4.2%', '4.4%', '4.8%'], 0, 'Approximately 3 · 4.4 − 2 · 4.0 = 5.2, since three half-years consist of two at 4.0% and one at the forward rate.'],
      ['A bond with a coupon equal to the par rate costs:', ['100', 'more than 100', 'less than 100', 'depends on the forward rate only'], 0, 'This is the definition of the par rate.'],
      ['5% continuous compared with 5% semiannual compounding, invested for ten years:', ['gives a higher final value', 'gives a lower one', 'the same', 'depends on principal'], 0, 'Interest is added to capital at every moment, so interest on interest begins earlier.'],
      ['Which development is a bear flattener?', ['short rates rise more than long ones', 'long rates rise more than short ones', 'short rates fall more', 'long rates fall more'], 0, 'Bear: prices fall because yields rise. Flattener: the difference shrinks.'],
      ['Whoever expects a steepening of the curve:', ['buys short and sells long bonds, DV01-neutral', 'buys long and sells short bonds', 'buys only long bonds', 'sells only short bonds'], 0, 'If long yields rise relative to short ones, the sold long bonds lose more value.'],
      ['Swap rates can be interpreted as:', ['par rates', 'spot rates', 'forward rates', 'dividend yields'], 0, 'The fixed rate is chosen in such a way that the fixed side is worth par.'],
      ['Extending the maturity of a bond by half a year increases its price if:', ['the coupon is above the forward rate of this period', 'the coupon is below it', 'the curve rises', 'the price is below 100'], 0, 'For this half-year one receives more than the market demands.'],
      ['d(2) = 0.90. Two-year spot rate, semiannual:', ['5.34%', '5.27%', '5.00%', '10.00%'], 0, '2 · (0.90^(−1/4) − 1) = 5.338%. The figure 5.27% is the continuously compounded rate, −ln(0.9)/2.'],
      ['Flat curve at 5%. A 7% bond compared with one of the same coupon and shorter maturity is:', ['dearer', 'cheaper', 'equal', 'worthless'], 0, 'Each additional period brings a coupon two percentage points above the market.'],
      ['The forward rate from year 1 to 2 is:', ['the rate that makes rolling over one-year loans break even with a two-year loan', 'a reliable forecast', 'the average of the one-year and two-year spot rates', 'the two-year swap rate'], 0, 'If the future one-year rate is exactly that high, both ways lead to the same final value.'],
      ['Swap rates are often preferred to government yields as a curve because they:', ['exist for many maturities without distortion by single issues', 'are always lower', 'contain no conventions', 'are set by the state'], 0, 'With bonds scarcity, taxes and futures deliverability influence individual prices.'],
    ],
    sum: {
      formulas: [['spot', T`$r=2(d^{-1/2t}-1)$`, 'semiannual'], ['forward', T`$2(\tfrac{d(t-0.5)}{d(t)}-1)$`, ''], ['par', T`$\tfrac{2(1-d(T))}{A(T)}$`, 'A: sum of factors'], ['conversion', T`$(1+\tfrac{r_1}{m_1})^{m_1}=(1+\tfrac{r_2}{m_2})^{m_2}$`, '']],
      mistakes: [['Forward rate = forecast.', 'Break-even rate.'], ['Comparing rates with different frequency.', 'Convert first.'], ['Longer = cheaper.', 'Depends on coupon and forward rate.'], ['Steepener with equal amounts.', 'With equal DV01.']],
      terms: [['bull / bear', 'yields fall / rise'], ['inversion', 'short rates above long ones'], ['annuity factor', 'sum of discount factors'], ['break-even', 'point without gain or loss'], ['bootstrap', 'step-by-step derivation']],
      goals: [['Compounding frequencies', '<a href="#sr-comp">Part 1</a>, T5, P1'], ['Spot, forward, par, maturity effect', '<a href="#sr-sfp">Part 2</a>, T1, T3, P2, P3'], ['Flattening, steepening, trades', '<a href="#sr-shape">Part 3</a>, T4, P5'], ['Swaps define par rates', '<a href="#sr-swap">Part 4</a>, T2, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/discounting">Pricing Conventions, Discounting and Arbitrage</a>. Next: <a href="#/frm1vrm/yields">Bond Yields and Return Calculations</a>.',
    },
    defs: { r: ['Spot rate', 'Semiannual compounding.'], f: ['Forward rate', 'For half a year.'], d: ['Discount factor', ''], p: ['Par rate', ''], A: ['Annuity factor', 'Sum of the discount factors on the payment dates.'], T: ['Maturity', ''] },
    symbols: [['r(t)', 'r'], ['f', 'f'], ['d(t)', 'd'], ['p(T)', 'p'], ['A(T)', 'A']],
    terms: [['DV01', 'Price change for one basis point.'], ['effective', 'Actual yearly interest including compounding.'], ['notional', 'Amount on which swap payments are calculated.']],
  });
})();
