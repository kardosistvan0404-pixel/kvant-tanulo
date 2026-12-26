/* FRM Part II · Risk Management and Investment Management · Factors
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizMac(root) {
    const f = frame(root, 'Asset classes in two kinds of times', 'Rounded average annual returns, US, long history (1952 to 2011, after Ang).');
    let k = 0; const N = ['Growth: recession / expansion', 'Inflation: high / low']; N.forEach((x, i) => button(f, x, () => { k = i; upd(); }));
    const D = [[['Large shares', 5.6, 12.4], ['Small shares', 7.8, 16.8], ['Government bonds', 12.3, 5.9], ['Corporate bonds', 12.6, 6.0], ['High yield', 7.4, 7.7]], [['Large shares', 8.0, 14.7], ['Small shares', 11.4, 19.2], ['Government bonds', 5.2, 8.6], ['Corporate bonds', 5.3, 8.8], ['High yield', 6.0, 9.2]]];
    function upd() {
      f.plot.innerHTML = bars(D[k].flatMap(d => [{ label: d[0] + (k ? ', high' : ', recession'), off: 0, w: d[1] * 5, color: C2, text: d[1].toFixed(1) + '%' }, { label: d[0] + (k ? ', low' : ', expansion'), off: 0, w: d[2] * 5, color: C1, text: d[2].toFixed(1) + '%' }]));
      f.out.innerHTML = k ? '<span>High inflation is bad for <b>all</b>: for bonds because of fixed payments, for shares because of the economy and discount rates</span>' : '<span>In recessions government bonds help; high-yield bonds behave more like shares</span>';
      explain(f.calc, [['A bond as insurance against recession has a price: it earns less in the long run. Values are approximate and only meant to show the pattern.', null]]);
    }
    upd();
  }

  function vizVol(root) {
    const f = frame(root, 'Leverage effect and flight', 'Simulation: daily returns with volatility that rises after losses.');
    const a = slider(f.ctr, { label: 'Reaction of volatility to losses', min: 0, max: 1, step: 0.05, value: 0.6, format: n2 }, upd); let sd = 4; button(f, 'New path', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd); let v = 0.18; const X = [], P0 = [[0, 100]], V = [[0, 18]]; let p = 100; for (let i = 1; i <= 500; i++) { const r = v / Math.sqrt(252) * normal(R) + 0.0003, w = Math.max(0.08, Math.min(0.9, v + 0.03 * (0.18 - v) - a.value * 1.2 * r + 0.004 * normal(R))); X.push([r, w - v]); v = w; p *= 1 + r; P0.push([i, p]); V.push([i, 100 * v]); }
      const c = (() => { const mx = mean(X.map(x => x[0])), my = mean(X.map(x => x[1])); return X.reduce((s, x) => s + (x[0] - mx) * (x[1] - my), 0) / X.length / sdev(X.map(x => x[0])) / sdev(X.map(x => x[1])); })();
      draw(f.plot, { height: 210, x: { domain: [0, 500], label: 'Day', format: n0 }, y: { domain: [0, Math.max(...P0.map(x => x[1])) * 1.05], label: 'Price; volatility in %', format: n0 }, legend: [{ label: 'price', color: C1 }, { label: 'volatility', color: C2 }], series: [{ type: 'line', data: P0, color: C1, width: 2 }, { type: 'line', data: V, color: C2, width: 2 }] });
      f.out.innerHTML = `<span>Correlation of returns and changes in volatility: <b>${s2(c)}</b></span><span>(observed with US shares and VIX: about −0.4 monthly, below −0.7 daily)</span>`;
      explain(f.calc, [['Two channels: falling prices raise the debt ratio and so the risk of shares; and higher expected volatility demands a higher premium, for which prices must fall today.', null]]);
    }
    upd();
  }

  function vizSell(root) {
    const f = frame(root, 'Selling volatility', 'Monthly premium, rare crash. 240 months.');
    const p = slider(f.ctr, { label: 'Monthly premium', min: 0, max: 0.03, step: 0.001, value: 0.012, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Loss in a crash', min: 0.05, max: 0.9, step: 0.05, value: 0.6, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Crash on average every … years', min: 3, max: 40, step: 1, value: 12, format: n0 }, upd); let sd = 2; button(f, 'New history', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd); let w = 1; const X = [[0, 1]], S = []; for (let i = 1; i <= 240; i++) { const r = R() < 1 / 12 / q.value ? -c.value : p.value + 0.012 * normal(R); S.push(r); w *= 1 + r; X.push([i / 12, w]); }
      const m = mean(S), s = sdev(S), k = mean(S.map(x => ((x - m) / s) ** 3));
      draw(f.plot, { height: 190, x: { domain: [0, 20], label: 'Years', format: n0 }, y: { domain: [0, Math.max(...X.map(x => x[1])) * 1.05], label: 'Wealth', format: n1 }, series: [{ type: 'line', data: X, color: C1, width: 2.5 }] });
      f.out.innerHTML = `<span>Average ${p1(12 * m).replace('-', '−')} a year</span><span>Sharpe ratio <b>${n2(m / s * Math.sqrt(12)).replace('-', '−')}</b></span><span>Skewness <b>${s1(k)}</b></span><span>Crashes: ${S.filter(x => x < -0.04).length}</span>`;
      explain(f.calc, [['Long-run expected value per month:', T`(1 - \tfrac{1}{${12 * q.value}})\cdot ${P(p.value, 1)} - \tfrac{1}{${12 * q.value}}\cdot ${P(c.value, 0)} = ${P((1 - 1 / 12 / q.value) * p.value - c.value / 12 / q.value, 2)}`], ['No free lunch: a premium for a risk that appears just when everything else falls. The Sharpe ratio before the crash looks superb.', null]]);
    }
    upd();
  }

  function vizFf(root) {
    const f = frame(root, 'Fama–French: expected return from exposures', 'Premiums a year: market 6%, SMB 2.5%, HML 4%, momentum 8%; risk-free 2%. Historical orders of magnitude, no forecasts.');
    const S = [['Market', 0, 2, 1.1, 6], ['Size (SMB)', -1, 1.5, 0.5, 2.5], ['Value (HML)', -1, 1.5, 0.6, 4], ['Momentum (WML)', -1, 1, -0.1, 8]].map(d => [d, slider(f.ctr, { label: d[0], min: d[1], max: d[2], step: 0.05, value: d[3], format: n2 }, upd)]);
    function upd() {
      const C = S.map(x => x[1].value * x[0][4]), s = 2 + C.reduce((a, b) => a + b, 0), m = Math.max(2, ...C.map(Math.abs));
      f.plot.innerHTML = bars(S.map((x, i) => ({ label: x[0][0], off: C[i] >= 0 ? 50 : 50 - 50 * Math.abs(C[i]) / m, w: 50 * Math.abs(C[i]) / m, color: C[i] >= 0 ? C1 : C2, text: s1(C[i]) + '%' })));
      f.out.innerHTML = `<span>Expected return <b>${n1(s).replace('-', '−')}%</b></span><span>This is a ${S[1][1].value > 0.1 ? 'small' : S[1][1].value < -0.1 ? 'large' : 'medium'}-cap ${S[2][1].value > 0.1 ? 'value' : S[2][1].value < -0.1 ? 'growth' : 'neutral'} portfolio</span>`;
      explain(f.calc, [['', T`2 + ${S.map(x => `${FP(x[1].value, 2)}\\cdot ${x[0][4]}`).join(' + ')} = ${F(s, 1)}\%`], ['A market beta of 1 means average. Exposures of 0 to SMB and HML mean: like the market.', null]]);
    }
    upd();
  }

  function vizVm(root) {
    const f = frame(root, 'Value and momentum', 'Price deviates from fair value; which strategy earns?');
    const a = slider(f.ctr, { label: 'Persistence of moves (momentum)', min: 0, max: 0.6, step: 0.05, value: 0.3, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Return to fair value', min: 0, max: 0.2, step: 0.01, value: 0.05, format: n2 }, upd); let sd = 5; button(f, 'New path', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd); let x = 0, d = 0, v = 0, m = 0; const X = [[0, 0]], V = [0], M = [0]; for (let i = 1; i <= 360; i++) { const n = a.value * d - b.value * x + 0.05 * normal(R), pv = -Math.sign(x), pm = Math.sign(d); v += pv * n; m += pm * n; V.push(v); M.push(m); d = n; x += n; X.push([i, x]); }
      draw(f.plot, { height: 210, x: { domain: [0, 360], label: 'Month', format: n0 }, y: { domain: [Math.min(...V, ...M, ...X.map(z => z[1])) - 0.05, Math.max(...V, ...M, ...X.map(z => z[1])) + 0.05], label: 'Deviation; cumulative gain', format: n1 }, legend: [{ label: 'deviation from fair value', color: MUTED }, { label: 'value strategy', color: C1 }, { label: 'momentum', color: C2 }], series: [{ type: 'line', data: X, color: MUTED, width: 1.2 }, { type: 'line', data: V.map((y, i) => [i, y]), color: C1, width: 2.5 }, { type: 'line', data: M.map((y, i) => [i, y]), color: C2, width: 2.5 }] });
      f.out.innerHTML = `<span>Value <b>${s1(V[360])}</b></span><span>Momentum <b>${s1(M[360])}</b></span>`;
      explain(f.calc, [['Value buys after falls (negative feedback, stabilising); momentum buys after rises (positive feedback, destabilising). Both can earn: momentum over months, value over years. Without persistence and return both earn nothing on average.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/factors', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 2',
    title: 'Factors',
    lead: 'In the 1990s value investors were laughed at. While internet shares doubled every year, they held cement works and railways. Many were dismissed in 1999. A year later they were right. Factor premiums are reliable in the long run, and cost you your job in the short. This is precisely why they exist.',
    tex: T`r_i - r_f = \alpha + \htmlClass{c-beta}{\beta}\,MKT + \htmlClass{c-prem}{s}\,SMB + \htmlClass{c-prem}{h}\,HML`,
    legend: [['c-beta', 'market exposure'], ['c-prem', 'exposure to size and value']],
    story: [
      ['fa-val', '<path d="M20 20 L60 8 L100 20 L60 32 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M20 20 V44 L60 58 L100 44 V20 M60 32 V58" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="80" cy="38" r="7" fill="var(--hero-accent)"/>', 'Value', 'Cheap for a reason?'],
      ['fa-mac', '<path d="M12 46 C28 46 32 14 48 14 C64 14 68 50 84 50 C96 50 100 30 108 26" fill="none" stroke="currentColor" stroke-width="6"/><path d="M12 32 H108" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="6 5"/>', 'Macro factors', 'Growth, inflation, volatility'],
      ['fa-vol', '<path d="M10 40 L24 36 L36 42 L48 34 L56 8 L64 54 L74 20 L84 44 L96 34 L110 38" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Volatility', 'The most expensive insurance'],
      ['fa-ffm', '<rect x="20" y="34" width="18" height="22" fill="currentColor"/><rect x="50" y="22" width="18" height="34" fill="currentColor"/><rect x="80" y="8" width="18" height="48" fill="var(--hero-accent)"/>', 'Fama–French', 'Factors one can trade'],
    ],
    secs: [
      ['fa-theory', '0. Theory', 'Two families of factors', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Fundamental factor</b><p>Economic quantity: growth, inflation, volatility.</p></div>
<div><b>Investment-style factor</b><p>Tradable portfolio: market, size, value, momentum.</p></div>
<div><b>Static factor</b><p>Held long only, such as the share market.</p></div>
<div><b>Dynamic factor</b><p>Long and short positions, constantly adjusted.</p></div>
<div><b>Value shares</b><p>Low price in relation to book value.</p></div>
<div><b>Growth shares</b><p>High price in relation to book value.</p></div>
<div><b>Momentum</b><p>Winners of the last months continue to win.</p></div>
<div><b>VIX</b><p>Index of implied volatility of US shares.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Graham and Dodd recommended buying cheap shares as early as 1934. Fama and French, of all people the defenders of efficient markets, turned it into a factor in 1993 and named it HML. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: surprises move prices</h3>
<p>Not the level of inflation counts but its change against expectations. What is expected is already in the price.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Premiums exist in the long run.</b> For individual factors ten or more bad years are possible.</p>
<p><b>2. The history is representative.</b> Many factors were found by searching: see data mining.</p>
<p><b>3. Tradable.</b> Short positions and turnover cost money.</p>
</div>`],
      ['fa-val', '1. Value', 'Cheap for a reason?', T`
<p>Value strategy: buy shares with a high ratio of book value to price, sell those with a low one. Over 50 years it earned several per cent a year, with losses in the late 1990s, 2007 to 2009, and from 2017 to 2020.</p>
<table class="t"><thead><tr><th>Explanation</th><th>Argument</th></tr></thead><tbody>
<tr><td>Rational</td><td>value companies have much fixed, inflexible capital: in recessions they cannot shrink; their beta rises just in bad times</td></tr>
<tr><td>Behavioural</td><td>investors extrapolate growth and overpay for it; loss aversion</td></tr>
</tbody></table>
<p>To the investor: not “is value good?”, but “can I bear losses in those bad times better than others?”</p>
<viz vizVm>
<table class="t"><thead><tr><th></th><th>Value</th><th>Momentum</th></tr></thead><tbody>
<tr><td>Buys</td><td>fallen, cheap</td><td>risen</td></tr>
<tr><td>Feedback</td><td>negative, stabilising</td><td>positive, can destabilise</td></tr>
<tr><td>Return</td><td>moderate</td><td>higher (historically 8% or more)</td></tr>
<tr><td>Risk</td><td>long dry periods</td><td>sudden crashes, for example spring 2009, when losers rebounded</td></tr>
<tr><td>Correlation</td><td colspan="2">negative with each other: they complement each other; both exist in many asset classes</td></tr>
</tbody></table>`],
      ['fa-mac', '2. Macro factors', 'Growth, inflation, volatility', T`
<viz vizMac>
<ul><li><b>Growth:</b> shares, especially small ones, lose in recessions; government bonds gain.</li><li><b>Inflation:</b> bad for shares and bonds. Shares are a claim on real assets, but a poor hedge.</li><li><b>Volatility:</b> see part 3.</li></ul>
<table class="t"><thead><tr><th>Further factors</th><th>Effect</th></tr></thead><tbody>
<tr><td>Productivity</td><td>five-year averages move with shares (real business cycle models)</td></tr>
<tr><td>Demographics</td><td>savers in middle age raise prices; ageing lowers returns, according to overlapping generations models</td></tr>
<tr><td>Political risk</td><td>formerly emerging markets, since the crisis everywhere</td></tr>
</tbody></table>
<deal dealFf>`],
      ['fa-vol', '3. Volatility', 'The most expensive insurance', T`
<viz vizVol>
<p>What helps against volatility risk?</p>
<ol><li><b>Fewer risky assets:</b> cash and bonds; but in 2008 bonds, except government bonds, also fell, and correlation of bond returns with VIX changes is only about 0.1.</li><li><b>Buying volatility protection:</b> put options or variance swaps. Costs dearly in the long run, as the premium is negative: everybody wants it.</li></ol>
<p>And the counterpart: who can bear it may <b>sell</b> volatility and earns a premium, at the price of rare, extreme losses.</p>
<viz vizSell>
<p>Rebalancing is also a (mild) sale of volatility: it buys what has fallen. Difficulties of volatility management: its premium changes over time and even in sign; high volatility does not reliably predict high returns; models are uncertain; and after a crash protection is most expensive.</p>`],
      ['fa-ffm', '4. Fama–French', 'Factors one can trade', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Three factors (plus momentum: Carhart)</span>$$E(r_i) = r_f + \beta_i E(MKT) + s_i E(SMB) + h_i E(HML)\ (+\,u_i E(WML))$$</div></div>
<viz vizFf>
<p>SMB = small minus big, HML = high minus low book-to-market, WML = winners minus losers. Each is long and short in equal amounts and needs no capital in theory. The size premium has been weak since the mid-1980s: either discovered and traded away, or due to data errors from the start. Value and momentum continued, but with less.</p>
<p>Later: profitability and investment (five factors, 2015), see <a href="#/cfa2pm/factors">CFA: multifactor models</a>.</p>
<p>Value works through all asset classes: bonds (roll-down, “riding the curve”), commodities, currencies (carry). Common to all: buy what has a high yield.</p>`],
      ['fa-prac', 'In practice', 'Adding a factor to a portfolio', T`
<ol class="steps">
<li><b>Why?</b><span class="who">board</span><p>Own bad times: rising interest rates? Not especially. Value fits.</p></li>
<li><b>Which definition?</b><span class="who">quant</span><p>Several measures of cheapness, sector-neutral.</p></li>
<li><b>Look back</b><span class="who">risk</span><p>Longest dry period: 13 years; largest fall 55% (long-short).</p></li>
<li><b>Cost</b><span class="who">trading</span><p>Turnover 40% a year, 0.25% cost.</p></li>
<li><b>Amount</b><span class="who">CIO</span><p>Tracking error of 1%.</p></li>
<li><b>Combine</b><span class="who">quant</span><p>With momentum: fall reduced to 30%.</p></li>
<li><b>In writing</b><span class="who">board</span><p>Will be kept for at least five years, even in case of loss.</p></li>
<li><b>Review</b><span class="who">risk</span><p>Exposure measured quarterly: do we still hold value?</p></li>
</ol>`],
    ],
    deals: { dealFf: { w: 740, h: 270, aria: 'Long-short factor portfolio', nodes: { L: { x: 120, y: 60, label: 'Buy value', sub: '100, cheap shares', kind: 'mkt', w: 160 }, S: { x: 120, y: 210, label: 'Sell growth', sub: '100, dear shares', kind: 'mkt', w: 160 }, F: { x: 400, y: 135, label: 'HML', sub: 'market exposure near 0', kind: 'me', w: 190 }, P: { x: 645, y: 135, label: 'Premium', sub: 'or years without', kind: 'bank', w: 140 } }, edges: [{ from: 'L', to: 'F', label: '+ return', color: 'c1' }, { from: 'S', to: 'F', label: '− return', color: 'c2' }, { from: 'F', to: 'P', label: '', color: 'c1' }], caption: 'The market move cancels out; what remains is the difference between cheap and expensive shares.' } },
    viz: { vizMac, vizVol, vizSell, vizFf, vizVm },
    qa: [
      ['What is value investing, and why may a value premium exist?', 'It buys shares with low prices relative to fundamentals and sells expensive ones. Rational explanation: value firms have inflexible capital and high adjustment costs, so they suffer in bad times, for which investors demand a premium. Behavioural explanation: investors extrapolate past growth and overpay for growth shares, and limits to arbitrage prevent correction.', ['definition', 'rational', 'behavioural']],
      ['How do growth, inflation and volatility affect asset returns?', 'In recessions shares and high-yield bonds do badly, government bonds well. High inflation hurts bonds and shares. Rising volatility coincides with falling share prices because of the leverage effect and higher required premiums; most strategies except government bonds and volatility purchases suffer. Investors receive premiums for bearing these risks.', ['growth', 'inflation', 'volatility']],
      ['Explain dynamic factors using the Fama–French model.', 'In addition to the market factor there are SMB, long small and short large companies, and HML, long value and short growth. They are rebalanced long-short portfolios and hence dynamic. Exposures s and h add to expected return. The average investor holds the market, so exposures of 0 on average.', ['SMB, HML', 'long-short', 'exposures']],
      ['Compare value and momentum.', 'Value buys losers that are cheap; momentum buys winners. Value is negative feedback and stabilising, momentum positive feedback with crash risk. Momentum had higher returns, but suffers sudden reversals; value has long periods of weakness. They are negatively correlated, so a combination has a better profile.', ['buying rule', 'feedback', 'risks']],
      ['How can volatility risk be mitigated, and what makes it difficult?', 'Investors reduce risky assets or buy protection with options or variance swaps. The former does not always work, as other assets also fall; the latter has a negative expected return, because demand for protection is high. The volatility premium varies, and protection is dearest after crises. Those able to bear losses can sell volatility.', ['two ways', 'cost', 'time-varying']],
    ],
    probs: [
      ['Fama–French return (2 points)', 'Exposures 1.1; 0.5; 0.6; momentum −0.1. Premiums 6; 2.5; 4; 8%; risk-free 2%. Expected return?', [
        ['Result', T`$$2 + 6.6 + 1.25 + 2.4 - 0.8 = 11.45\%$$`]]],
      ['Selling volatility (3 points)', 'Monthly premium 1.2%, crash −60% once in 144 months. Expected value per month? Break-even frequency?', [
        ['Expected', T`$$\tfrac{143}{144}\cdot 1.2 - \tfrac{60}{144} = 0.775\%$$`],
        ['Break-even', T`$$p = \frac{1.2}{61.2} = 1.96\%:\ \text{every 51 months}$$`]]],
      ['Leverage effect (3 points)', 'Company value 100, debt 40, volatility of assets 20%. Share volatility? After a fall in value to 70?', [
        ['Before', T`$$20\%\cdot\frac{100}{60} = 33\%$$`],
        ['After', T`$$20\%\cdot\frac{70}{30} = 47\%$$`]]],
      ['Combination (3 points)', 'Value: 4% premium, 12% volatility. Momentum: 8%, 16%. Correlation −0.3. 50/50: premium, volatility, ratio?', [
        ['Premium', T`$$6\%$$`],
        ['Volatility', T`$$\sqrt{36 + 64 - 2\cdot 0.3\cdot 6\cdot 8} = 8.4\%$$`],
        ['Ratio', T`$$0.71\ \text{versus } 0.33 \text{ and } 0.50$$`]]],
      ['HML return (2 points)', 'Value shares +3.2%, growth shares −1.1% in a month. HML? Contribution at h = 0.6?', [
        ['HML', T`$$4.3\%$$`],
        ['Contribution', T`$$2.6\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Foundation Clarion holds 60% shares, 40% government bonds. A manager offers fund “Steady Yield”: 14% a year for eight years, only seven negative months, no correlation with shares “worth mentioning”. The prospectus says: “We sell index options.” A second offer: a value portfolio (h = 0.7, s = 0.2, market 1.0), which has lagged the index by 3% a year for six years. The foundation fears inflation.</p>',
    mcq: [
      ['Case: Steady Yield’s return is most probably:', ['a premium for volatility risk with rare, extreme losses', 'skill without risk', 'a value premium', 'an inflation hedge'], 0, 'Eight quiet years do not contain the crash.'],
      ['Case: in a share market crash Steady Yield will:', ['lose heavily at the same time as the shares', 'gain', 'be unaffected', 'rise with inflation'], 0, 'The correlation appears only in bad times.'],
      ['Case: the value portfolio’s expected return over the index (HML 4%, SMB 2.5%):', ['3.3%', '−3.0%', '0.7%', '6.5%'], 0, '0.7 × 4 + 0.2 × 2.5.'],
      ['Case: does the present portfolio protect against inflation?', ['No, both shares and government bonds suffer from high inflation', 'Yes, because of the bonds', 'Yes, because of the shares', 'Completely'], 0, 'Better: inflation-linked bonds or real assets.'],
      ['In recessions, which class did best historically?', ['Government bonds', 'Small shares', 'High-yield bonds', 'Large shares'], 0, 'They act as insurance against weak growth.'],
      ['The leverage effect says:', ['falling share prices raise the debt ratio and thus share volatility', 'interest raises profits', 'funds must borrow', 'volatility lowers debt'], 0, 'One reason for the negative correlation.'],
      ['The long-run premium for those who buy volatility protection is:', ['negative', 'positive', 'zero', 'equal to the share premium'], 0, 'Protection is wanted, hence expensive.'],
      ['SMB is a portfolio that is:', ['long small and short large companies', 'long large and short small', 'long value', 'the market index'], 0, 'Its premium has been weak since the 1980s.'],
      ['Which strategy stabilises prices?', ['Value', 'Momentum', 'Stop-loss', 'Portfolio insurance'], 0, 'It buys after falls; the others sell.'],
      ['A momentum strategy crashed in spring 2009 because:', ['the losers of the crisis recovered explosively', 'winners rose further', 'interest rates rose', 'dividends were cut'], 0, 'It was short in exactly these shares.'],
      ['Real business cycle and overlapping generations models relate returns to:', ['productivity and demographics', 'accounting errors', 'weekdays', 'option volume'], 0, 'Slow-moving macro factors.'],
      ['Rebalancing resembles in its return profile:', ['a sale of volatility', 'a purchase of puts', 'momentum', 'cash'], 0, 'It buys in falling markets and gains if prices return.'],
    ],
    sum: {
      formulas: [['three-factor model', T`$r_f+\beta E(MKT)+sE(SMB)+hE(HML)$`, ''], ['HML', T`$r_{value}-r_{growth}$`, ''], ['share volatility', T`$\sigma_A\cdot A/E$`, 'leverage effect'], ['short volatility', T`$(1-p)a-pC$`, 'premium a, crash C']],
      mistakes: [['Shares protect against inflation.', 'Hardly.'], ['High Sharpe = good.', 'Skewness.'], ['Value always wins.', 'Decades of patience.'], ['Factor = manager skill.', 'Beta.']],
      terms: [['carry', 'return if prices stay the same'], ['variance swap', 'pays realised less agreed variance'], ['loss aversion', 'losses weigh more than gains'], ['data mining', 'searching until something fits'], ['book-to-market', 'book value divided by market value']],
      goals: [['Value', '<a href="#fa-val">Part 1</a>, T1, T4, P5'], ['Macro factors', '<a href="#fa-mac">Part 2</a>, T2'], ['Volatility', '<a href="#fa-vol">Part 3</a>, T5, P2, P3'], ['Dynamic factors', '<a href="#fa-ffm">Part 4</a>, T3, P1, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2im/factortheory">Factor Theory</a>. Next: <a href="#/frm2im/alpha">Alpha and the Low-Risk Anomaly</a>.',
    },
    defs: { r: ['Return of asset i', ''], f: ['Risk-free rate', ''], a: ['Alpha: unexplained return', ''], b: ['Market exposure', ''], s: ['Exposure to size', ''], h: ['Exposure to value', ''], u: ['Exposure to momentum', ''], M: ['Excess return of the market', ''], S: ['Small minus big', ''], H: ['High minus low', ''], W: ['Winners minus losers', ''] },
    symbols: [['MKT', 'M'], ['SMB', 'S'], ['HML', 'H'], ['WML', 'W'], ['r_i', 'r'], ['r_f', 'f'], ['\\alpha', 'a'], ['\\beta_i', 'b'], ['\\beta', 'b'], ['s_i', 's'], ['h_i', 'h'], ['u_i', 'u'], ['s', 's'], ['h', 'h']],
    terms: [['tracking error', 'Volatility of the difference from the benchmark.'], ['implied volatility', 'Volatility contained in option prices.'], ['put options', 'Rights to sell at a fixed price.']],
  });
})();
