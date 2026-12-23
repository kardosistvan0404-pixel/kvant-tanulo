/* CFA Level I · Alternative Investments · Reading 77: Alternative Investment Performance and Returns
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace, root: solve, rng, normal, button, sdev, mean } = KT.tools;

  function vizJ(root) {
    const f = frame(root, 'J-curve of a fund', 'Commitment 100. It is called evenly over the first years, the investments are sold evenly in the last ones.');
    const c = slider(f.ctr, { label: 'Years of capital calls', min: 1, max: 5, step: 1, value: 4, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of investments', min: -0.05, max: 0.35, step: 0.01, value: 0.18, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Management fee (on 100)', min: 0, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const N = 10, call = 100 / c.value, fee = 100 * e.value; let nav = 0, cum = 0, inv = 0, dist = 0; const cf = [], C = [[0, 0]], sold = [6, 7, 8, 9, 10];
      for (let t = 1; t <= N; t++) { const inn = t <= c.value ? call : 0; nav = nav * (1 + g.value) + Math.max(0, inn - (t <= c.value ? fee : 0)); let out = 0; if (t > 5) { out = nav / (N - t + 1); nav -= out; out = Math.max(0, out - fee); } else if (t > c.value) nav = Math.max(0, nav - fee); inv += inn; dist += out; cum += out - inn; cf.push(out - inn); C.push([t, cum]); }
      const npv = r => cf.reduce((s, x, i) => s + x / (1 + r) ** (i + 1), 0), irr = dist > 0.5 ? solve(npv, -0.6, 1) : NaN, mo = dist / inv, lo = Math.min(...C.map(x => x[1])), hi = Math.max(...C.map(x => x[1]));
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 10.3], label: 'Year', format: n0 }, y: { domain: [lo - 12, Math.max(20, hi) + 12], label: 'Cumulative cash flow of the investor', format: n0 }, legend: [{ label: 'cumulative', color: C1 }, { label: 'cash flow of the year', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, ...cf.map((x, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, x], color: x < 0 ? C2 : C3, width: 14 })), { type: 'line', data: C, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>IRR: <b>${isFinite(irr) ? p1(irr) : 'n/a'}</b></span><span>Multiple (MOIC): <b>${n2(mo)}×</b></span><span>Deepest point: <b>${n0(lo)}</b></span>`;
      explain(f.calc, [
        ['Capital paid in, and money received back:', T`${F(inv, 0)}\qquad\text{and}\qquad ${F(dist, 1)}`],
        ['Multiple of invested capital. It does not care about time:', T`\frac{${F(dist, 1)}}{${F(inv, 0)}} = ${F(mo)}`],
        ['IRR: the rate at which the present value of all cash flows is zero.', isFinite(irr) ? T`\sum_t\frac{CF_t}{(1 + ${P(irr, 1)})^t} = 0` : null],
        ['At first money only goes out, for investments and fees, so the curve goes down. The profit comes at the end. This is the J shape.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Leverage: magnifying glass in both directions', 'Own money: 100.');
    const b = slider(f.ctr, { label: 'Borrowed', min: 0, max: 400, step: 10, value: 150, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Interest on the loan', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Return on investments', min: -0.2, max: 0.3, step: 0.005, value: 0.08, format: p1 }, upd);
    function upd() {
      const L = x => x + b.value / 100 * (x - i.value), X = [-0.2, 0.3], lo = Math.min(L(-0.2), -0.2), hi = Math.max(L(0.3), 0.3);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-0.2, 0.3], label: 'Return on investments', format: p0 }, y: { domain: [lo * 1.08, hi * 1.08], label: 'Return on own money', format: p0 }, legend: [{ label: 'without leverage', color: MUTED }, { label: 'with leverage', color: C1 }, { label: 'interest on the loan', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: i.value, color: C4 }, { type: 'line', data: X.map(x => [x, x]), color: MUTED, width: 2.5, dash: '5 4' }, { type: 'line', data: X.map(x => [x, L(x)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, L(r.value)]], color: C1, r: 8 }] });
      f.out.innerHTML = `<span>Leveraged return: <b>${p1(L(r.value))}</b></span><span>${r.value > i.value ? 'Leverage helps' : r.value < i.value ? 'Leverage hurts' : 'Leverage does not matter'}</span>`;
      explain(f.calc, [
        ['Result on the total amount, minus interest:', T`${P(r.value, 1)}\cdot ${100 + b.value} - ${P(i.value, 1)}\cdot ${b.value} = ${F(100 * L(r.value))}`],
        ['With the formula:', T`r_L = r + \frac{V_B}{V_0}(r - r_B) = ${P(r.value, 1)} + \frac{${b.value}}{100}\cdot(${P(r.value, 1)} - ${P(i.value, 1)}) = ${P(L(r.value), 1)}`],
        ['The two lines cross each other where the return on investments is equal to the interest on the loan.', null],
      ]);
    }
    upd();
  }

  function vizFee(root) {
    const f = frame(root, 'From gross to net return', 'Assets at the beginning: 100 (million). Choose the terms: this is how exam questions differ from each other.');
    const g = slider(f.ctr, { label: 'Value at the end, before fees', min: 80, max: 150, step: 1, value: 118, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Management fee', min: 0, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    const mb = slider(f.ctr, { label: 'Based on', min: 0, max: 1, step: 1, value: 1, format: x => ['beginning value', 'ending value'][x] }, upd);
    const p = slider(f.ctr, { label: 'Performance fee', min: 0, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Performance fee calculated', min: 0, max: 1, step: 1, value: 0, format: x => ['independently', 'net of management fee'][x] }, upd);
    const h = slider(f.ctr, { label: 'Hard hurdle', min: 0, max: 0.1, step: 0.01, value: 0, format: p0 }, upd);
    function upd() {
      const MF = m.value * (mb.value ? g.value : 100), base = g.value - 100 - (w.value ? MF : 0) - 100 * h.value, PF = p.value * Math.max(0, base), net = g.value - MF - PF, G = g.value - 100, k = 80 / Math.max(Math.abs(G), 5);
      f.plot.innerHTML = bars(G > 0 ? [{ label: 'Gain before fees', w: G * k, color: C1, text: n2(G) }, { label: 'Management fee', off: Math.max(0, (G - MF)) * k, w: Math.min(G, MF) * k, color: C2, text: n2(MF) }, { label: 'Performance fee', off: Math.max(0, G - MF - PF) * k, w: PF * k, color: C4, text: n2(PF) }, { label: 'Left for investors', w: Math.max(0, net - 100) * k, color: C3, text: n2(net - 100) }] : [{ label: 'Loss before fees', w: -G * k * 0.9, color: C2, text: n2(G) }, { label: 'Management fee', w: MF * k * 0.9, color: C2, text: n2(MF) }]);
      f.out.innerHTML = `<span>Gross return: <b>${p1(G / 100)}</b></span><span>Net return: <b>${p2(net / 100 - 1)}</b></span><span>Total fee: <b>${n2(MF + PF)}</b></span>`;
      explain(f.calc, [
        ['Management fee:', T`${P(m.value, 2)}\cdot ${mb.value ? g.value : 100} = ${F(MF)}`],
        ['Basis of the performance fee:', T`${g.value} - 100${w.value ? ` - ${F(MF)}` : ''}${h.value > 0 ? ` - ${P(h.value, 0)}\\cdot 100` : ''} = ${F(base)}`],
        [base > 0 ? 'Performance fee:' : 'There is no gain above the limit, so there is no performance fee.', base > 0 ? T`${P(p.value, 0)}\cdot ${F(base)} = ${F(PF)}` : null],
        ['Net return:', T`\frac{${g.value} - ${F(MF)} - ${F(PF)}}{100} - 1 = ${P(net / 100 - 1, 2)}`],
      ]);
    }
    upd();
  }

  function vizSmooth(root) {
    const f = frame(root, 'Smoothed valuations', 'The true value of a property portfolio follows shares partly. The appraiser changes the price only gradually.');
    const a = slider(f.ctr, { label: 'Part of the news recognized in a quarter', min: 0.1, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    let seed = 5; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), g = () => normal(R), N = 60, s = [], t = [], m = []; let v = 100, q = 100; const V = [[0, 100]], Q = [[0, 100]]; let prev = 0.02;
      for (let i = 1; i <= N; i++) { const z = g(), rs = 0.02 + 0.08 * z, rt = 0.02 + 0.06 * (0.8 * z + 0.6 * g()); prev = a.value * rt + (1 - a.value) * prev; s.push(rs); t.push(rt); m.push(prev); v *= 1 + rt; q *= 1 + prev; V.push([i / 4, v]); Q.push([i / 4, q]); }
      const cor = (x, y) => { const mx = mean(x), my = mean(y); return x.reduce((c, xi, i) => c + (xi - mx) * (y[i] - my), 0) / ((x.length - 1) * sdev(x) * sdev(y)); }, all = [...V, ...Q].map(x => x[1]);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 15], label: 'Year', format: n0 }, y: { domain: [Math.min(...all) - 10, Math.max(...all) + 10], label: 'Value', format: n0 }, legend: [{ label: 'true value', color: MUTED }, { label: 'reported value', color: C1 }], series: [{ type: 'line', data: V, color: MUTED, width: 2 }, { type: 'line', data: Q, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Volatility, true: <b>${p1(2 * sdev(t))}</b>, reported: <b>${p1(2 * sdev(m))}</b></span><span>Correlation with shares, true: <b>${n2(cor(s, t))}</b>, reported: <b>${n2(cor(s, m))}</b></span>`;
      explain(f.calc, [
        ['Reported return of a quarter:', T`${F(a.value)}\cdot r_{\text{true}} + ${F(1 - a.value)}\cdot r_{\text{reported, previous}}`],
        ['Annual volatility from the quarterly one:', T`${P(sdev(m), 1)}\cdot\sqrt{4} = ${P(2 * sdev(m), 1)}`],
        [a.value > 0.95 ? 'The valuation is up to date: there is no distortion.' : 'The reported value looks calmer, and hardly seems to move with shares. Neither is true: only the measurement is slow.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1alt/performance',
    kicker: 'CFA Level I · Alternative Investments · Reading 77',
    title: 'Performance and Returns of Alternative Investments',
    lead: 'The fund earned 18%. How much did you earn? Perhaps 12. The rest went to fees. And was it really 18%, if nobody has bought anything similar for years, so the value is only an estimate? And how much of it came from borrowed money? In this world a return figure is worth something only if we know how it was calculated. This chapter teaches you to take it apart.',
    tex: T`r_{net} = \frac{V_1 - \text{fees}}{V_0} - 1`,
    legend: [['c-beta', 'gross value at the end'], ['c-prem', 'management and performance fees']],
    story: [
      ['ap-j', '<path d="M12 24 C24 50 38 56 50 46 C66 32 82 16 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 26 H108" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 4"/>', 'Cash flows', 'J-curve, IRR, MOIC'],
      ['ap-lev', '<path d="M12 50 H108" stroke="currentColor" stroke-width="3"/><path d="M60 50 L52 58 H68 Z" fill="currentColor"/><path d="M14 44 L106 20" stroke="var(--hero-accent)" stroke-width="5"/>', 'Leverage', 'Gain and loss magnified'],
      ['ap-val', '<path d="M10 40 L24 22 L38 46 L54 18 L70 40 L86 14 L108 30" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M10 36 C36 32 70 30 108 24" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Valuation', 'Calmer than reality'],
      ['ap-fee', '<circle cx="60" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 V10 A22 22 0 0 1 81 38 Z" fill="var(--hero-accent)"/>', 'Fees', 'What is left for you?'],
    ],
    secs: [
      ['ap-theory', 'Theory', 'Theory: what lies behind the return?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Capital call</b><p>The manager asks for a part of the promised capital.</p></div>
<div><b>J-curve</b><p>First negative, later positive returns over the life of a fund.</p></div>
<div><b>IRR</b><p>Internal rate of return: takes the timing of cash flows into account.</p></div>
<div><b>MOIC</b><p>Multiple of invested capital: how many times the money came back.</p></div>
<div><b>Fair value hierarchy</b><p>Three levels: how reliable is the price?</p></div>
<div><b>Lockup period</b><p>Time during which the money cannot be withdrawn.</p></div>
<div><b>Gate</b><p>Temporary limit on withdrawals.</p></div>
<div><b>Vintage year</b><p>Year of the first investment of the fund.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Alfred Winslow Jones</b>, a sociologist and journalist, started the first hedge fund in 1949. He took 20% of the profit, following, as he said, the example of Phoenician sea captains, who kept a fifth of the profit of a successful voyage. He did not ask for a management fee, because he thought that a manager should not get rich merely from collecting money. Later managers kept the 20%, and added 2%. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: four adjustments</h3>
<p>Before comparing two alternative investments, we have to ask four questions. <b>When</b> did the money flow? <b>How much</b> of the return came from leverage? <b>Who</b> says what the assets are worth? And <b>what is left</b> after fees? Without these a high return tells us nothing.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Reported values are fair.</b> For illiquid assets they are estimates, often lagging. Therefore risk seems smaller.</p>
<p><b>2. IRR assumes reinvestment at the IRR.</b> An early success may therefore produce an IRR that the investor can never achieve on the entire money.</p>
<p><b>3. The database contains every fund.</b> It does not: unsuccessful ones disappear or do not report.</p>
<p><b>4. Fee terms are as stated in the question.</b> There is no universal rule. What is not written there must not be assumed.</p>
</div>`],
      ['ap-j', 'Cash flows', 'Timing of cash flows', T`
<ol class="steps">
<li><b>Capital commitment</b><p>The manager is looking for investments, calls capital. Money goes out, fees run: negative return.</p></li>
<li><b>Capital deployment</b><p>Companies are bought and transformed. The return is typically still negative.</p></li>
<li><b>Capital distribution</b><p>Investments bring income, and are sold. The return turns positive, and speeds up.</p></li>
</ol>
<viz j>
<div class="compare">
<div><b>IRR</b><p>The best measure, since the manager decides when money moves. Its weakness: assumptions on the financing rate and the reinvestment rate.</p></div>
<div><b>MOIC</b><p>(Money returned + value of the remaining assets) divided by the money paid in. Simple, but says the same for 2× in two years and in ten.</p></div>
</div>`],
      ['ap-lev', 'Leverage', 'Effect of leverage', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Return with leverage</span>$$r_L = \frac{r(V_0 + V_B) - r_B V_B}{V_0} = r + \frac{V_B}{V_0}(r - r_B)$$</div></div>
<viz lev>
<p>Hedge funds obtain leverage from a <b>prime broker</b> (margin loan) or through <b>derivatives</b>. Why? Because many strategies live on tiny mispricings, from which only leverage makes a noticeable return.</p>
<div class="box warn"><p><b>The danger is not only the larger loss.</b> If the value of own capital falls below a limit, there is a margin call: the fund has to sell at the worst moment, and with this it pushes prices even lower. The lender may also withdraw the credit line.</p></div>`],
      ['ap-val', 'Valuation', 'Valuation and distorted data', T`
<table class="t"><tr><th>Level</th><th>From what does the price come?</th><th>Example</th></tr>
<tr><td><b>1</b></td><td>quoted price in an active market</td><td>listed share</td></tr>
<tr><td><b>2</b></td><td>no quote, but calculated from observable data</td><td>most OTC derivatives</td></tr>
<tr><td><b>3</b></td><td>unobservable inputs, own estimates</td><td>private company, property</td></tr></table>
<viz smooth>
<p>With level 3 assets the value often remains near the purchase price for years. Reported returns therefore seem <b>higher, less risky and less correlated</b> with shares than they really are.</p>
<h3>Biases in indexes</h3>
<table class="t"><tr><th>Bias</th><th>What happens?</th><th>Effect</th></tr>
<tr><td><b>Survivorship</b></td><td>failed funds are missing</td><td>return too high, risk too low</td></tr>
<tr><td><b>Backfill</b></td><td>a fund joins the index only if it was successful, and its past is also included</td><td>return too high</td></tr></table>
<p>Since each fund is at a different point of its life, it is best to compare those of the same <b>vintage year</b>.</p>`],
      ['ap-fee', 'Fees', 'Returns before and after fees', T`
<viz fee>
<div class="fgrid">
<div class="fcard"><span class="flabel">Simple case (independent, on ending value)</span>$$\small \text{fees} = m V_1 + p\cdot\max(0;\ V_1 - V_0)$$</div>
<div class="fcard"><span class="flabel">Performance fee net of the management fee</span>$$\small \text{fees} = mV_1 + p\cdot\max(0;\ V_1 - V_0 - mV_1)$$</div>
</div>
<h3>What else may be in the agreement?</h3>
<table class="t"><tr><th>Term</th><th>Meaning</th></tr>
<tr><td>Hurdle, high-water mark, waterfall</td><td>see the previous chapter</td></tr>
<tr><td><b>Lockup</b></td><td>no withdrawal at first (hard), or only for a fee (soft)</td></tr>
<tr><td><b>Notice period</b></td><td>30–90 days between request and payment</td></tr>
<tr><td><b>Redemption fee</b></td><td>covers the costs of selling assets</td></tr>
<tr><td><b>Gate</b></td><td>limits redemptions temporarily</td></tr>
<tr><td><b>Founders class shares</b></td><td>better terms for the first investors</td></tr>
<tr><td><b>Either-or fee</b></td><td>the larger one of the management fee and the performance fee, not both</td></tr></table>
<p>Whoever brings more money, or accepts a longer lockup, can obtain a lower fee. So two investors in the same fund may have <b>different net returns</b>.</p>
<h3>Fund of funds: fees on fees</h3>
<deal fof>`],
      ['ap-prac', 'In practice', 'How is it done in practice? Two years of a hedge fund', T`
<p>“Cormorant Fund” starts with 200 million. Management fee 2% on the value at the beginning of the year; performance fee 20%, net of the management fee, with a high-water mark, no hurdle.</p>
<ol class="steps">
<li><b>Year 1: 230 before fees</b><p>Management fee: $2\%\cdot 200 = 4$. Gain after it: $230 - 4 - 200 = 26$. Performance fee: $5.2$. Left: $220.8$. <b>Net return: 10.4%</b> (gross: 15%).</p></li>
<li><b>High-water mark</b><p>Now 220.8.</p></li>
<li><b>Year 2: 218 before fees</b><p>Management fee: $2\%\cdot 220.8 = 4.416$. Value: $213.584$. This is below 220.8, so there is no performance fee. <b>Net return: −3.3%</b> (gross: −1.3%).</p></li>
<li><b>Year 3: 245 before fees</b><p>Management fee: $4.272$. Value: $240.728$. Above the mark: $19.928$. Performance fee: $3.986$. Left: $236.743$. <b>Net return: 10.8%</b> (gross: 14.7%).</p></li>
<li><b>Three years in total</b><span class="who">investor</span><p>200 became 236.7: 5.8% a year. Fees taken: 21.9 million, that is more than a third of the gross gain.</p></li>
</ol>`],
    ],
    deals: {
      fof: { w: 720, h: 240, aria: 'Fees of a fund of funds', nodes: { I: { x: 95, y: 110, label: 'Investor', sub: 'pays both', kind: 'me', w: 130 }, F: { x: 350, y: 110, label: 'Fund of funds', sub: '1% + 10%', kind: 'bank', w: 150 }, A: { x: 620, y: 40, label: 'Fund A', sub: '2% + 20%', kind: 'mkt', w: 130 }, B: { x: 620, y: 110, label: 'Fund B', sub: '2% + 20%', kind: 'mkt', w: 130 }, C: { x: 620, y: 180, label: 'Fund C', sub: '1.5% + 15%', kind: 'mkt', w: 130 } }, edges: [{ from: 'I', to: 'F', label: 'capital', color: 'c1' }, { from: 'F', to: 'A', color: 'c1' }, { from: 'F', to: 'B', color: 'c1' }, { from: 'F', to: 'C', color: 'c1' }], caption: 'We pay for selection and diversification with a second layer of fees. Moreover, successful funds charge a performance fee even if the losses of others eat up the entire gain.' },
    },
    viz: { j: vizJ, lev: vizLev, fee: vizFee, smooth: vizSmooth },
    qa: [
      ['Explain the J-curve effect.', 'In the capital commitment phase the manager calls capital, pays costs and fees, so returns are negative. In the deployment phase companies are being transformed, and returns usually remain negative. In the distribution phase investments bring income and are sold, so returns turn positive and accelerate. If we draw the cumulative return against time, it resembles the letter J. Consequently a young fund must not be judged by its current return.', ['three phases', 'early costs', 'late distributions', 'judging young funds']],
      ['Compare IRR and MOIC as performance measures.', 'IRR takes the timing and size of cash flows into account, and is appropriate because the manager controls these. Its weakness is the assumption that cash flows are reinvested at the IRR. MOIC divides the money returned and the remaining value by the money paid in. It is simple and intuitive, but ignores time: doubling the money in three years and in ten gives the same figure. The two are best used together.', ['timing', 'manager controls cash flows', 'reinvestment assumption', 'MOIC ignores time']],
      ['Why may the risk of alternative investments be understated?', 'Because most of their assets are level 3: there is no market price, only an estimate that changes slowly and often stays near cost. So volatility and correlation with shares seem lower than in reality. Indexes are further distorted by survivorship bias, since failed funds are missing, and by backfill bias, since only successful funds enter with their past. These raise reported returns and lower reported risk.', ['level 3 valuations', 'smoothing', 'survivorship bias', 'backfill bias']],
      ['What is the effect of leverage on the return of a hedge fund?', 'If the return on investments is higher than the interest on the loan, leverage raises the return on own capital, if it is lower, it reduces it. The effect is proportional to the ratio of borrowed to own money. Beside a larger loss there is a danger of margin calls and of the withdrawal of credit, which may force the fund to sell at bad prices and thus increase the loss.', ['r minus rB', 'both directions', 'margin calls', 'forced sales']],
      ['How do lockups, notice periods and gates protect the fund and its investors?', 'If many investors want their money at once, the manager has to sell illiquid assets quickly at bad prices, which hurts those who stay. The lockup excludes withdrawals in the initial period, the notice period leaves time for orderly sales, and a gate limits withdrawals temporarily. The price for the investor is lower liquidity, which they can partly have compensated by lower fees.', ['orderly sales', 'protect remaining investors', 'liquidity cost', 'negotiable']],
    ],
    probs: [
      ['Fees and net return', 'A fund starts with 150 million, and has 174 million at the end of the year before fees. Management fee 1.5% on the ending value, performance fee 20%. How much is the net return if the performance fee is (a) independent, (b) net of the management fee?', [
        ['Management fee', T`$$1.5\%\cdot 174 = 2.61$$`],
        ['(a) Performance fee', T`$$20\%\cdot(174 - 150) = 4.80$$`],
        ['(a) Net return', T`$$\frac{174 - 2.61 - 4.80}{150} - 1 = 11.06\%$$`],
        ['(b) Performance fee', T`$$20\%\cdot(174 - 2.61 - 150) = 4.278$$`],
        ['(b) Net return', T`$$\frac{174 - 2.61 - 4.278}{150} - 1 = 11.41\%$$`]]],
      ['Hard hurdle', 'Assets 80 at the beginning, 92 at the end. Management fee 2% on the beginning value, performance fee 20% net of the management fee, 5% hard hurdle on the beginning value. Net return?', [
        ['Management fee', T`$$2\%\cdot 80 = 1.6$$`],
        ['Gain above the hurdle', T`$$92 - 1.6 - 80 - 5\%\cdot 80 = 6.4$$`],
        ['Performance fee', T`$$20\%\cdot 6.4 = 1.28$$`],
        ['Net return', T`$$\frac{92 - 1.6 - 1.28}{80} - 1 = 11.4\%$$`]]],
      ['Leverage', 'A fund of 60 million borrows 90 million at 6%, and invests everything. How much is the return if the investments yield (a) 9%, (b) 2%?', [
        ['(a)', T`$$9\% + \frac{90}{60}\cdot(9\% - 6\%) = 13.5\%$$`],
        ['(b)', T`$$2\% + \frac{90}{60}\cdot(2\% - 6\%) = -4\%$$`]]],
      ['Fund of funds', 'You invest 30 million in a fund of funds with a “1 and 10” fee, calculated independently on year-end values. Fund A: 18 grew to 21, fund B: 12 fell to 11 (net of their own fees). How much is your return?', [
        ['Value before the upper layer of fees', T`$$21 + 11 = 32$$`],
        ['Fees', T`$$1\%\cdot 32 + 10\%\cdot(32 - 30) = 0.32 + 0.20 = 0.52$$`],
        ['Return', T`$$\frac{32 - 0.52}{30} - 1 = 4.93\%$$`]]],
      ['IRR or MOIC?', 'Fund P: pays in 100, gets back 160 in 3 years. Fund Q: pays in 100, gets back 200 in 7 years. How much are the MOICs and the IRRs?', [
        ['MOIC', T`$$P: 1.6,\qquad Q: 2.0$$`],
        ['IRR', T`$$P: 1.6^{1/3} - 1 = 17.0\%,\qquad Q: 2^{1/7} - 1 = 10.4\%$$`],
        ['Conclusion', 'The two rank them differently. If money can be reinvested at a good rate after three years, P is better.']]],
    ],
    mcq: [
      ['Returns in the capital commitment phase are typically:', ['negative', 'the highest', 'zero'], 0, 'Costs and fees, no income yet.'],
      ['The most appropriate measure of the performance of a private equity fund:', ['time-weighted return', 'IRR', 'dividend yield'], 1, 'The manager controls cash flows.'],
      ['MOIC ignores:', ['the size of cash flows', 'the timing of cash flows', 'remaining assets'], 1, 'This is its main weakness.'],
      ['Own money 50, borrowed 100 at 4%, investments yield 7%. Leveraged return:', ['9%', '13%', '21%'], 1, '7% + 2·3%.'],
      ['A private company valued on the basis of the manager’s own forecast:', ['level 1', 'level 2', 'level 3'], 2, 'Unobservable inputs.'],
      ['Infrequent revaluation of assets makes reported volatility:', ['too low', 'too high', 'accurate'], 0, 'Smoothing.'],
      ['Survivorship bias in a hedge fund index:', ['understates returns', 'overstates returns', 'has no effect on risk'], 1, 'Failed funds are missing.'],
      ['Which one gives the manager time to sell assets in an orderly way?', ['Notice period', 'High-water mark', 'Hurdle rate'], 0, 'Usually 30–90 days.'],
      ['Value 100 → 120, management fee 2% on the ending value, performance fee 20%, independent. Net return:', ['13.6%', '14.0%', '16.0%'], 0, '120 − 2.4 − 4 = 113.6.'],
      ['Founders class shares usually offer:', ['voting rights', 'lower fees or better liquidity', 'a guaranteed return'], 1, 'As a reward for early investors.'],
      ['Under an either-or fee the investor pays:', ['the sum of the two fees', 'the larger one of the two', 'the smaller one of the two'], 1, 'Not both.'],
      ['The best peer group for a private equity fund:', ['funds of the same vintage year', 'all funds that exist now', 'the share index'], 0, 'They are at the same stage, in the same business cycle.'],
    ],
    sum: {
      formulas: [
        ['leveraged return', T`$r_L = r + \dfrac{V_B}{V_0}(r - r_B)$`, ''],
        ['MOIC', T`$\dfrac{\text{returned} + \text{remaining value}}{\text{paid in}}$`, ''],
        ['fees, independent', T`$mV_1 + p\max(0;\ V_1 - V_0)$`, T`$m$ on the ending value`],
        ['fees, net', T`$mV_1 + p\max(0;\ V_1 - V_0 - mV_1)$`, ''],
        ['net return', T`$\dfrac{V_1 - \text{fees}}{V_0} - 1$`, ''],
      ],
      mistakes: [['Assuming a hurdle or a high-water mark that is not mentioned.', 'Only what is stated applies.'], ['Calculating the management fee on the wrong value.', 'Check: beginning or ending?'], ['Judging a two-year-old private equity fund by its IRR.', 'It is still at the bottom of the J-curve.'], ['Believing in low reported volatility.', 'Smoothed valuations.'], ['Forgetting the second layer of fees in a fund of funds.', 'It comes on top of those of the funds.']],
      terms: [['J-curve', 'negative at first, positive later'], ['MOIC', 'multiple of invested capital'], ['prime broker', 'bank that lends to hedge funds'], ['lockup', 'initial period without withdrawal'], ['gate', 'temporary limit on redemptions'], ['vintage year', 'year of the first investment'], ['backfill bias', 'adding a good past afterwards']],
      goals: [['Performance appraisal of alternative investments', '<a href="#ap-j">Part 1</a>, <a href="#ap-lev">Part 2</a>, <a href="#ap-val">Part 3</a>, T1–T4, P3, P5'], ['Returns before and after fees', '<a href="#ap-fee">Part 4</a>, T5, P1, P2, P4']],
      note: '<b>Which year is your exam?</b> The Alternative Investments readings are the same in 2026 and 2027.',
    },
    defs: { V0: ['Value at the beginning', 'Own capital of the fund.'], V1: ['Value at the end, before fees', ''], VB: ['Borrowed amount', ''], rB: ['Interest rate on the loan', ''], rL: ['Return on own capital with leverage', ''], rn: ['Net return', 'What the investor really earns.'], CF: ['Cash flow in year t', ''] },
    symbols: [['V_0', 'V0'], ['V_1', 'V1'], ['V_B', 'VB'], ['r_B', 'rB'], ['r_L', 'rL'], ['r_{net}', 'rn'], ['CF_t', 'CF']],
    terms: [['margin call', 'Demand for additional collateral.'], ['mispricings', 'Prices that differ from the true value.'], ['redemptions', 'Withdrawals by investors.'], ['time-weighted', 'Not influenced by when money flows in or out.'], ['level 3', 'Valued with unobservable inputs.']],
  });
})();
