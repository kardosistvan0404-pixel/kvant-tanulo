/* CFA Level I · Equity Investments · Reading 46: Equity Valuation: Concepts and Basic Tools
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table, linspace } = KT.tools;

  function vizGor(root) {
    const f = frame(root, 'The Gordon model: how sensitive is it to growth?', 'The dividend has just been paid. The curve shows the value of the share for different growth rates.');
    const d = slider(f.ctr, { label: 'Last dividend', min: 0.5, max: 5, step: 0.1, value: 2, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.06, max: 0.15, step: 0.0025, value: 0.09, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Growth of dividends', min: 0, max: 0.05, step: 0.0025, value: 0.04, format: p2 }, upd);
    function upd() {
      const V = x => d.value * (1 + x) / (r.value - x), v = V(g.value), v0 = d.value / r.value, up = V(Math.min(g.value + 0.005, r.value - 0.002)), X = linspace(0, r.value - 0.004, 120), hi = Math.max(60, Math.min(v * 2.2, 400));
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, r.value], label: 'Growth', format: p1 }, y: { domain: [0, hi], label: 'Value', format: an }, series: [{ type: 'vline', value: r.value, color: C2 }, { type: 'hline', value: v0, color: MUTED }, { type: 'line', data: X.map(x => [x, V(x)]).filter(q => q[1] <= hi), color: C1, width: 3 }, { type: 'points', data: [[g.value, v]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Value: <b>${n2(v)}</b></span><span>Of this due to growth: <b>${n2(v - v0)}</b> (${p0(1 - v0 / v)})</span><span>+0.5 point of growth: <b>+${p0(up / v - 1)}</b></span>`;
      explain(f.calc, [
        ['Next dividend:', T`D_1 = ${F(d.value)}\cdot ${F(1 + g.value, 4)} = ${F(d.value * (1 + g.value), 3)}`],
        ['Value:', T`V_0 = \frac{${F(d.value * (1 + g.value), 3)}}{${F(r.value, 4)} - ${F(g.value, 4)}} = ${F(v)}`],
        ['It would be worth this much without growth (grey line):', T`\frac{${F(d.value)}}{${F(r.value, 4)}} = ${F(v0)}`],
        ['As growth approaches the required return (pink line), value shoots up to infinity. This is not a miracle but a sign that the assumption is impossible.', null],
      ]);
    }
    upd();
  }

  function vizTwo(root) {
    const f = frame(root, 'Two-stage model', 'The last dividend was 1.00. First it grows quickly for a few years, then by 4% for ever.');
    const g = slider(f.ctr, { label: 'Growth in the first stage', min: -0.1, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Its length (years)', min: 1, max: 8, step: 1, value: 3, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.07, max: 0.15, step: 0.005, value: 0.1, format: p1 }, upd);
    function upd() {
      const N = n.value, D = [], pv = []; let s = 0; for (let t = 1; t <= N; t++) { D.push((1 + g.value) ** t); pv.push(D[t - 1] / (1 + r.value) ** t); s += pv[t - 1]; }
      const DL = D[N - 1] * 1.04, PN = DL / (r.value - 0.04), PV = PN / (1 + r.value) ** N, V = s + PV, k = 90 / V; let off = 0;
      f.plot.innerHTML = bars([...pv.map((x, i) => { const o = off; off += x * k; return { label: `Dividend of year ${i + 1}`, off: o, w: x * k, color: C1, text: n2(x) }; }), { label: 'Everything afterwards', off, w: PV * k, color: C4, text: n2(PV) }]);
      f.out.innerHTML = `<span>Value today: <b>${n2(V)}</b></span><span>Share of the terminal value: <b>${p0(PV / V)}</b></span>`;
      explain(f.calc, [
        ['Dividends of the first stage:', T`${D.slice(0, 4).map(x => F(x, 3)).join(';\\ ')}${N > 4 ? ';\\ \\dots' : ''}`],
        ['First dividend of the constant stage:', T`D_{${N + 1}} = ${F(D[N - 1], 3)}\cdot 1.04 = ${F(DL, 3)}`],
        [`Value at the end of year ${N}:`, T`P_{${N}} = \frac{${F(DL, 3)}}{${F(r.value, 3)} - 0.04} = ${F(PN)}`],
        ['Present value of dividends + of the terminal value:', T`${F(s)} + \frac{${F(PN)}}{${F(1 + r.value, 3)}^{${N}}} = ${F(s)} + ${F(PV)} = ${F(V)}`],
        ['Frequent mistake: discounting the terminal value by one year too many. The formula gives the value one year BEFORE the first dividend of the constant stage.', null],
      ]);
    }
    upd();
  }

  function vizPe(root) {
    const f = frame(root, 'What P/E is justified?', 'P/E from fundamentals. Growth here follows from retained earnings: g = (1 − payout) × ROE.');
    const p = slider(f.ctr, { label: 'Payout ratio', min: 0.2, max: 1, step: 0.02, value: 0.6, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'ROE', min: 0.04, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.07, max: 0.15, step: 0.005, value: 0.1, format: p1 }, upd);
    function upd() {
      const pe = (b, R) => { const g = (1 - b) * R; return g < r.value - 0.004 ? b / (r.value - g) : NaN; }, g = (1 - p.value) * q.value, X = linspace(0.2, 1, 80), v = pe(p.value, q.value);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0.2, 1], label: 'Payout ratio', format: p0 }, y: { domain: [0, 30], label: 'Justified leading P/E', format: an }, legend: [{ label: 'With the ROE set', color: C1 }, { label: 'If ROE = required return', color: MUTED }], series: [{ type: 'line', data: [[0.2, 1 / r.value], [1, 1 / r.value]], color: MUTED, width: 2.5, dash: '6 4' }, { type: 'line', data: X.map(x => [x, pe(x, q.value)]).filter(z => z[1] <= 30), color: C1, width: 3 }, ...(v <= 30 ? [{ type: 'points', data: [[p.value, v]], color: C4, r: 8 }] : [])] });
      f.out.innerHTML = `<span>Growth: <b>${p1(g)}</b></span><span>Justified P/E: <b>${isNaN(v) ? 'cannot be calculated, growth is too high' : n1(v)}</b></span>`;
      explain(f.calc, [
        ['Sustainable growth:', T`g = (1 - ${F(p.value)})\cdot ${P(q.value, 1)} = ${P(g, 2)}`],
        ['Justified leading P/E:', isNaN(v) ? T`g \approx r \text{ or } g \gt r` : T`\frac{D_1/E_1}{r - g} = \frac{${F(p.value)}}{${F(r.value, 3)} - ${F(g, 4)}} = ${F(v, 1)}`],
        [q.value > r.value + 1e-9 ? 'ROE is higher than the required return, so every retained euro creates value: a lower payout means a higher P/E.' : q.value < r.value - 1e-9 ? 'ROE is lower than the required return: here it would be better for shareholders to get the money.' : 'ROE equals the required return: payout does not matter, P/E is always 1/r.', null],
        ['So a higher dividend does not automatically mean a higher value. It reduces growth.', null],
      ]);
    }
    upd();
  }

  function vizEx(root) {
    const f = frame(root, 'Cash dividend, share buyback, split: who becomes richer?', 'The company has 10 million shares at a price of 50. It distributes the amount set, or only cuts up its shares.');
    const c = slider(f.ctr, { label: 'What does it do?', min: 0, max: 4, step: 1, value: 1, format: q => ['cash dividend', 'buyback at 50', 'stock dividend 20%', '3-for-1 split', '1-for-5 reverse split'][q] }, upd);
    const a = slider(f.ctr, { label: 'Amount distributed (million)', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const A = c.value < 2 ? a.value : 0, n = [10, 10 - A / 50, 12, 30, 2][c.value], V = 500 - A, P1 = V / n, own = c.value === 1 ? 100 : 100 * n / 10, cash = c.value === 0 ? 100 * A / 10 : 0, W = own * P1 + cash, k = 90 / 5000;
      f.plot.innerHTML = bars([{ label: 'Your wealth before', w: 5000 * k, color: MUTED, text: '5,000' }, { label: 'Your shares after', w: own * P1 * k, color: C1, text: n0(own * P1) }, { label: 'Your cash after', off: own * P1 * k, w: cash * k, color: C3, text: n0(cash) }]);
      f.out.innerHTML = `<span>Shares outstanding: <b>${n1(n)} million</b></span><span>New price: <b>${n2(P1)}</b></span><span>Your wealth: <b>${n0(W)}</b></span>`;
      explain(f.calc, [
        ['Value of the company afterwards (million):', T`500 - ${A} = ${V}`],
        ['Number of shares and price:', T`\frac{${V}}{${F(n, 1)}} = ${F(P1)}`],
        ['Your 100 shares, if you have not sold:', T`${F(own, 0)}\cdot ${F(P1)}${cash ? ` + ${F(cash, 0)}` : ''} = ${F(W, 0)}`],
        ['Wealth is the same in every case. Differences may arise only from taxes, signals and a buyback at a price that deviates from value.', null],
      ]);
    }
    upd();
  }

  function vizEv(root) {
    const f = frame(root, 'From EV/EBITDA to the value of a share', 'EBITDA 200 million. Similar companies are sold at the multiple set. There are 50 million shares.');
    const m = slider(f.ctr, { label: 'EV/EBITDA of peers', min: 3, max: 16, step: 0.5, value: 8, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Debt, market value', min: 0, max: 1500, step: 25, value: 500, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Preference shares', min: 0, max: 300, step: 25, value: 100, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cash and short-term investments', min: 0, max: 500, step: 25, value: 150, format: n0 }, upd);
    function upd() {
      const EV = 200 * m.value, E = EV - d.value - p.value + c.value, k = 90 / Math.max(EV + c.value, d.value + p.value), v = E / 50;
      f.plot.innerHTML = bars([{ label: 'Enterprise value', w: EV * k, color: C1, text: n0(EV) }, { label: '+ cash', off: EV * k, w: c.value * k, color: C3, text: n0(c.value) }, { label: '− debt', off: Math.max(0, EV + c.value - d.value) * k, w: Math.min(d.value, EV + c.value) * k, color: C2, text: n0(d.value) }, { label: '− preference', off: Math.max(0, E) * k, w: Math.min(p.value, Math.max(0, EV + c.value - d.value)) * k, color: C5, text: n0(p.value) }, { label: 'Common equity', w: Math.max(0, E) * k, color: C4, text: n0(E) }]);
      f.out.innerHTML = `<span>Value per share: <b>${E > 0 ? n2(v) : 'nothing left'}</b></span><span>If the multiple is one higher: <b>${n2((E + 200) / 50)}</b></span>`;
      explain(f.calc, [
        ['Enterprise value:', T`${F(m.value, 1)}\cdot 200 = ${F(EV, 0)}`],
        ['Common equity: we subtract what belongs to others, and add cash.', T`${F(EV, 0)} + ${c.value} - ${d.value} - ${p.value} = ${F(E, 0)}`],
        ['Per share:', T`\frac{${F(E, 0)}}{50} = ${F(v)}`],
        [E > 0 && E < 0.35 * EV ? 'With so much debt the value of the share is very sensitive to the multiple: this is leverage in valuation.' : 'EV/EBITDA can be used even if companies are financed differently.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq/valuation',
    kicker: 'CFA Level I · Equity Investments · Reading 46',
    title: 'Equity Valuation: Concepts and Basic Tools',
    lead: 'What is a share worth? There are three honest answers: as much as the money it will bring; as much as is paid for similar ones; or as much as what the company owns. The three rarely agree. This chapter presents all three methods, and tells which one you should believe, and when.',
    tex: T`V_0 = \frac{\htmlClass{c-prem}{D_1}}{\htmlClass{c-beta}{r - g}}`,
    legend: [['c-prem', 'next dividend'], ['c-beta', 'required return minus growth']],
    story: [
      ['va-div', '<rect x="12" y="16" width="40" height="32" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="32" r="7" fill="var(--hero-accent)"/><path d="M60 32 H86 M78 24 L86 32 L78 40" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="100" cy="32" r="10" fill="currentColor"/>', 'Payments', 'Dividends, splits, buybacks'],
      ['va-ddm', '<path d="M14 54 V44 M34 54 V38 M54 54 V31 M74 54 V23 M94 54 V14" stroke="currentColor" stroke-width="8"/><path d="M10 34 C40 28 70 18 104 6" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Present value', 'What will it bring?'],
      ['va-mult', '<rect x="10" y="26" width="28" height="30" fill="none" stroke="currentColor" stroke-width="3"/><rect x="46" y="18" width="28" height="38" fill="none" stroke="currentColor" stroke-width="3"/><rect x="82" y="10" width="28" height="46" fill="var(--hero-accent)"/>', 'Multiples', 'What do similar ones cost?'],
      ['va-asset', '<path d="M20 54 V26 L60 8 L100 26 V54 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M36 54 V34 M52 54 V34 M68 54 V34 M84 54 V34" stroke="var(--hero-accent)" stroke-width="5"/>', 'Assets', 'What does it own?'],
    ],
    secs: [
      ['va-theory', 'Theory', 'Theory: price is what you pay, value is what you get', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Intrinsic value</b><p>Our own estimate of what the share is worth.</p></div>
<div><b>Overvalued, undervalued</b><p>The price is above, or below, our estimate.</p></div>
<div><b>Required return</b><p>What we expect for this much risk. Notation: r (or k).</p></div>
<div><b>DDM</b><p>Dividend discount model: present value of future dividends.</p></div>
<div><b>FCFE</b><p>Free cash flow to equity: what could be paid out.</p></div>
<div><b>Multiple</b><p>Price divided by something: earnings, sales, book value, cash flow.</p></div>
<div><b>Enterprise value (EV)</b><p>Price of the whole company, together with its debt, without cash.</p></div>
<div><b>Payout ratio</b><p>The part of earnings paid as dividend. The rest is retained.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1938 <b>John Burr Williams</b> wrote in his dissertation at Harvard that a share is worth the present value of its future dividends, neither more nor less. In the years after the great crash this was a cold shower. <b>Myron Gordon</b> reduced it to a formula of one line in the 1950s, and it bears his name. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three kinds of questions</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Present value models</span><p>How much money will it bring me? Dividends or FCFE, discounted.</p></div>
<div class="fcard"><span class="flabel">Multiples</span><p>What is paid for similar ones? Price multiples or enterprise value multiples.</p></div>
<div class="fcard"><span class="flabel">Asset-based</span><p>How much would remain if everything were sold and the debts paid?</p></div>
</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The price sometimes deviates from value.</b> If never, valuation would be superfluous. If always, it would be useless.</p>
<p><b>2. The price returns to value in time.</b> Whoever is right but twenty years too early has not earned anything.</p>
<p><b>3. r is greater than g.</b> No company can grow faster than the economy for ever, otherwise it would become the economy itself.</p>
<p><b>4. The market price is a serious opinion.</b> If our estimate is far from it, we should first ask what we do not know.</p>
</div>`],
      ['va-dec', 'Buy or sell?', 'When should we act on the difference?', T`
<table class="t"><tr><th>Consideration</th><th>We are more willing to trade, if…</th></tr>
<tr><td>Size of the difference</td><td>it is large in percent. A few percent is within the margin of error</td></tr>
<tr><td>Confidence in the model</td><td>the type of model fits the company</td></tr>
<tr><td>Confidence in the inputs</td><td>value does not collapse from half a point less growth</td></tr>
<tr><td>Why is it mispriced?</td><td>there is an explanation, for example few analysts follow it</td></tr>
<tr><td>Return to value</td><td>it can be expected within our time horizon</td></tr></table>
<p>It is worth using several models with several sets of inputs, and stating a <b>range</b>.</p>`],
      ['va-div', 'Payments', 'Dividends, splits and share buybacks', T`
<viz pay>
<table class="t"><tr><th>Event</th><th>What happens?</th></tr>
<tr><td><b>Regular cash dividend</b></td><td>on schedule; its growth is a sign of stability</td></tr>
<tr><td><b>Special (extra) dividend</b></td><td>one-off, typical of cyclical companies in good years</td></tr>
<tr><td><b>Stock dividend</b></td><td>new shares instead of cash; each is worth less, equity is unchanged</td></tr>
<tr><td><b>Split</b></td><td>3-for-1: three times as many shares, a third of the price</td></tr>
<tr><td><b>Reverse split</b></td><td>fewer shares, higher price; often a sign of trouble</td></tr>
<tr><td><b>Share buyback</b></td><td>the company buys its own shares. Alternative to dividends; reasons: support of price, signal, offsetting employee options, taxes</td></tr></table>
<h3>The four dates of a dividend</h3>
<deal dates>
<div class="box key"><p>Whoever buys <b>on or after the ex-dividend date</b> does not get the dividend. That morning the price falls by about the dividend, so nobody gains from buying for one day.</p></div>`],
      ['va-ddm', 'Present value models', 'Dividend discount models and FCFE', T`
<h3>For one or a few years</h3>
$$V_0 = \frac{D_1}{1+r} + \dots + \frac{D_n + P_n}{(1+r)^n}$$
<p>And what does $P_n$ depend on? On the dividends after that. If we follow this thought, only dividends remain, up to infinity.</p>
<h3>Preference share: a constant dividend for ever</h3>
$$V_0 = \frac{D_p}{r}$$
<h3>Growing dividend: the Gordon model</h3>
<viz gor>
<details class="derive"><summary>Where does the formula come from?</summary>
<p>The dividends form a geometric series, in which each term is $q = \frac{1+g}{1+r}$ times the previous one:</p>
$$V_0 = D_0 q + D_0 q^2 + D_0 q^3 + \dots = D_0\,\frac{q}{1 - q}$$
<p>This sum is finite only if $q \lt 1$, that is $g \lt r$. Substituting $q$:</p>
$$V_0 = D_0\,\frac{\frac{1+g}{1+r}}{\frac{r-g}{1+r}} = \frac{D_0(1+g)}{r-g} = \frac{D_1}{r-g}$$</details>
<p><b>Assumptions:</b> dividends are the right measure; growth and required return are constant; $r \gt g$.</p>
<p><b>Growth</b> can be estimated from (1) the past, (2) the industry median, (3) the <b>sustainable growth rate</b>:</p>
$$g = \underbrace{(1 - \text{payout ratio})}_{\text{retention rate } b}\cdot \text{ROE}$$
<h3>Several stages</h3>
<viz two>
<table class="t"><tr><th>Model</th><th>For what kind of company?</th></tr>
<tr><td>Constant growth</td><td>stable, mature, non-cyclical, pays dividends</td></tr>
<tr><td>Two-stage</td><td>grows quickly (or shrinks) now, will later be stable</td></tr>
<tr><td>Three-stage</td><td>young: growth, transition, maturity</td></tr>
<tr><td>FCFE</td><td>pays no dividend, or its dividend does not reflect its capacity</td></tr></table>
<h3>Free cash flow to equity</h3>
$$\begin{aligned}FCFE &= \text{net income} + \text{depreciation} - \Delta\text{working capital}\\ &\quad - \text{capital expenditure} + \text{net borrowing}\end{aligned}$$
$$FCFE = CFO - \text{capital expenditure} + \text{net borrowing}$$
<h3>The required return</h3>
<p>By the CAPM: $r = R_f + \beta\,[E(R_m) - R_f]$. Or: yield on the company’s own bonds + a risk premium.</p>`],
      ['va-mult', 'Multiples', 'Price multiples and enterprise value', T`
<viz pe>
<div class="compare">
<div><b>From comparables</b><p>What multiple do similar companies have? By the law of one price similar assets should cost similar amounts. It takes over the errors of the market.</p></div>
<div><b>From fundamentals (justified)</b><p>What multiple follows from payout, growth and risk? Independent of the prices of others.</p></div>
</div>
$$\frac{P_0}{E_1} = \frac{D_1/E_1}{r - g}$$
<p>It is higher with higher payout, higher growth and lower required return, <i>other things being equal</i>. But higher payout means lower growth.</p>
<table class="t"><tr><th>Multiple</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td><b>P/E</b></td><td>best known, linked to long-term returns</td><td>meaningless with a loss; earnings are volatile and can be shaped. Leading: with next year’s earnings; trailing: with last year’s</td></tr>
<tr><td><b>P/CF</b></td><td>cash is harder to manipulate and more stable</td><td>several definitions</td></tr>
<tr><td><b>P/S</b></td><td>never negative; good for start-ups and companies in distress</td><td>says nothing about costs</td></tr>
<tr><td><b>P/B</b></td><td>positive even with a loss; good for banks</td><td>intangibles are missing; old book values</td></tr></table>
<h3>Enterprise value</h3>
<viz ev>
<p>$EV$ = market value of common and preference shares + market value of debt − cash and short-term investments. This is what the buyer of the whole company would pay. The denominator is EBITDA (or EBIT, sales), since these belong to <b>all</b> providers of capital. If the market value of debt is not known, it is estimated from bonds of similar maturity and rating.</p>
<p><b>EV/EBITDA is good</b> if companies have different leverage, different depreciation, or a negative net income. EBITDA is usually positive.</p>
<div class="box warn"><p><b>Attention:</b> price goes with what belongs to shareholders (earnings, book value). EV goes with what belongs to all (EBITDA, sales). P/EBITDA and EV/net income mix the two.</p></div>`],
      ['va-asset', 'Asset-based, comparison', 'Asset-based models, and which method when?', T`
<p>Equity = <b>fair</b> value of assets − fair value of liabilities (and preference shares). Not the book values: a plot of land bought in 1980 is worth many times as much.</p>
<div class="compare">
<div><b>Works well for</b><p>companies with mostly liquid, tangible assets; financial companies; natural resources; companies in liquidation; private companies. A good lower limit.</p></div>
<div><b>Does not work for</b><p>companies whose value is in people, brands, patents; or in high inflation, when book values say nothing.</p></div>
</div>
<table class="t"><tr><th>Method</th><th>For it</th><th>Against it</th></tr>
<tr><td><b>Present value</b></td><td>theoretically founded, widely accepted</td><td>inputs have to be estimated; very sensitive to r and g</td></tr>
<tr><td><b>Price multiples</b></td><td>simple, data available, link to returns</td><td>past data; comparables must be truly similar; the two kinds may contradict each other; sensitive for cyclical companies</td></tr>
<tr><td><b>EV multiples</b></td><td>independent of leverage; works with a loss</td><td>the market value of debt is often not known</td></tr>
<tr><td><b>Asset-based</b></td><td>lower limit, few assumptions about the future</td><td>fair values are hard to know; ignores going concern value</td></tr></table>`],
      ['va-prac', 'In practice', 'A family brewery three ways', T`
<p>The owners want to sell. 10 million shares, net income 24 million, dividend 1.20 per share, EBITDA 52 million, debt 110, cash 20.</p>
<ol class="steps">
<li><b>Gordon</b><span class="who">adviser</span><p>r = 9%, g = 3%: 1.20 · 1.03 / 0.06 = 20.6 per share.</p></li>
<li><b>P/E</b><span class="who">five listed breweries</span><p>Median 11 → 2.40 · 11 = 26.4. But those are larger and liquid: with a 20% discount 21.1.</p></li>
<li><b>EV/EBITDA</b><span class="who">three recent acquisitions</span><p>7.5 · 52 = 390; minus 110, plus 20 = 300 million: 30.0. This also contains a premium for control.</p></li>
<li><b>Assets</b><span class="who">expert</span><p>Real estate in the city centre, brewery, stocks, minus debts: 180 million, 18.0 per share.</p></li>
<li><b>What does the owner learn?</b><span class="who">one page</span><p>A financial investor will pay 20 to 21, a competitor up to 30, because it gets control. The land alone is worth 18: this is the bottom.</p></li>
<li><b>Decision</b><span class="who">family</span><p>They invite two large competitors to make an offer.</p></li>
</ol>`],
    ],
    deals: {
      dates: { type: 'cf', n: 4, ticks: ['1 March', '14 March', '15 March', '30 March', ''], rowH: 70, left: 120, right: 60, aria: 'Dates of a dividend payment', rows: [{ name: 'Dividend 0.80', sub: 'share 40.00', flows: [{ t: 0, v: 0, text: 'declaration', color: 'c1' }, { t: 1, v: 0, text: 'ex-date: ≈ 39.20', color: 'c4' }, { t: 2, v: 0, text: 'record date', color: 'c1' }, { t: 3, v: 0.8, text: 'payment: 0.80', color: 'c3' }] }], caption: 'Declaration: the board decides. Ex-dividend date: from now on the share is traded without the dividend. Record date: who is on the list of owners? Payment. In this example settlement takes two business days, so the ex-date is one day before the record date. With settlement in one day (as in the USA) the two fall on the same day.' },
    },
    viz: { gor: vizGor, two: vizTwo, pe: vizPe, pay: vizEx, ev: vizEv },
    qa: [
      ['What are the main categories of equity valuation models?', 'Present value models estimate value as the present value of future dividends or free cash flow to equity. Multiplier models compare the price or enterprise value with a fundamental such as earnings, sales, book value or EBITDA; the benchmark may come from comparables or from fundamentals. Asset-based models estimate equity as the fair value of assets minus liabilities. In practice several are used together, and a range of values is given.', ['DDM, FCFE', 'price and EV multiples', 'asset-based', 'use several']],
      ['What are the assumptions of the Gordon growth model, and when is it suitable?', 'It assumes that dividends measure the wealth of shareholders, that they grow at a constant rate for ever, that the required return is constant and exceeds the growth rate. So it suits mature, stable, non-cyclical companies paying dividends. It is not suitable for young, fast-growing ones or for those paying no dividend. Its result is very sensitive to the difference between required return and growth, therefore several inputs should be tried.', ['constant g and r', 'r greater than g', 'mature companies', 'sensitivity']],
      ['When would you use FCFE instead of dividends?', 'If the company pays no dividends, or pays considerably less or more than it could. Free cash flow to equity shows what is left after investment, working capital and debt service, that is the capacity to pay. It is also suitable if the investor could gain control, and thereby decide on dividends. Its disadvantage is that investment and net borrowing also have to be forecast, and it may be negative in a growth period.', ['no dividend', 'capacity to pay', 'control', 'more inputs']],
      ['What is the difference between multiples based on comparables and on fundamentals?', 'With comparables we examine what multiple the market assigns to similar companies. It is quick and reflects the present mood of the market, but if the whole group is overpriced, our estimate will be so too. A multiple from fundamentals follows from a present value model: for P/E the payout ratio divided by required return minus growth. It does not depend on the prices of others, but is sensitive to inputs. If the two differ, we have to find out whether the group or our assumptions are wrong.', ['market of peers', 'derived from DDM', 'errors inherited', 'sensitivity']],
      ['Why and when is EV/EBITDA better than P/E?', 'Enterprise value contains the claims of all providers of capital, and EBITDA is before interest, so the ratio is comparable between companies with different leverage. Since it is before depreciation, differences in depreciation policy do not disturb it either, and EBITDA is usually positive even with a net loss. Its disadvantage is that the market value of debt is often only an estimate, and EBITDA ignores capital expenditure, which is a serious omission for capital-intensive companies.', ['leverage-neutral', 'depreciation', 'negative earnings', 'market value of debt']],
      ['Why does a split or a stock dividend not change shareholders’ wealth?', 'Because the company’s assets and cash flows are unchanged, only the number of slices has. With twice as many shares each is worth half, and the shareholder owns twice as many. The same holds for a cash dividend: the price falls on the ex-dividend date by about the amount received. With a buyback at market price those who stay own a larger part of a smaller company. Effects on price can still arise through taxes, liquidity or because the announcement carries information.', ['same assets', 'price adjusts', 'ex-date', 'taxes and signals']],
    ],
    probs: [
      ['Gordon model', 'The dividend just paid was 1.80, growth 3.5%, required return 9.5%. What is the value? The price is 34. What if growth is only 2.5%?', [
        ['Value', T`$$\frac{1.80\cdot 1.035}{0.095 - 0.035} = 31.05$$`],
        ['At 2.5%', T`$$\frac{1.80\cdot 1.025}{0.070} = 26.36$$`],
        ['Growth implied by the price', T`$$34 = \frac{1.8(1+g)}{0.095 - g}\ \Rightarrow\ g = \frac{34\cdot 0.095 - 1.8}{34 + 1.8} = 4.0\%$$`],
        ['Interpretation', 'By our estimate the share is overvalued by about 10%. The market believes in growth higher by half a point. This is a small difference: it is not worth trading on it alone.']]],
      ['Two-stage model', 'Last dividend 2.00. It grows by 18% for two years, then by 5%. Required return 11%. What is the share worth?', [
        ['Dividends', T`$$D_1 = 2.36,\quad D_2 = 2.785,\quad D_3 = 2.924$$`],
        ['Terminal value', T`$$P_2 = \frac{2.924}{0.11 - 0.05} = 48.73$$`],
        ['Value', T`$$\frac{2.36}{1.11} + \frac{2.785 + 48.73}{1.11^2} = 2.13 + 41.81 = 43.94$$`]]],
      ['No dividend yet', 'A company pays its first dividend at the end of year 5. Earnings then will be 3.00 per share, payout ratio 40%. Growth afterwards 5%, required return 12%. What is it worth now?', [
        ['First dividend', T`$$D_5 = 3.00\cdot 0.4 = 1.20$$`],
        ['Value one year earlier', T`$$P_4 = \frac{1.20}{0.12 - 0.05} = 17.14$$`],
        ['Today', T`$$\frac{17.14}{1.12^4} = 10.89$$`]]],
      ['Justified P/E', 'ROE 14%, payout ratio 55%, required return 10%. The company’s leading P/E on the market is 18. Is it cheap or expensive?', [
        ['Growth', T`$$0.45\cdot 14\% = 6.3\%$$`],
        ['Justified P/E', T`$$\frac{0.55}{0.10 - 0.063} = 14.9$$`],
        ['Conclusion', 'Expensive by this. But growth of 6.3% for ever is already a bold assumption, so the true justified value is rather lower.']]],
      ['Enterprise value', 'Share price 24, 40 million shares; preference shares 60, market value of debt 420, cash 90 (million). EBITDA 165. Peers are at 6.5. What would the share be worth by this?', [
        ['Present EV', T`$$960 + 60 + 420 - 90 = 1350,\qquad \frac{1350}{165} = 8.2$$`],
        ['EV by peers', T`$$6.5\cdot 165 = 1072.5$$`],
        ['Per share', T`$$\frac{1072.5 - 420 - 60 + 90}{40} = \frac{682.5}{40} = 17.06$$`],
        ['Interpretation', 'A multiple lower by 21% means a share value lower by 29%, because debt does not shrink with it.']]],
      ['Preference share', 'Par value 80, dividend 6.5%, investors require 7.8%. What is it worth, and by how much does it fall if the requirement rises to 8.8%?', [
        ['Dividend', T`$$80\cdot 6.5\% = 5.20$$`],
        ['Value', T`$$\frac{5.20}{0.078} = 66.67$$`],
        ['After the rise', T`$$\frac{5.20}{0.088} = 59.09,\qquad -11.4\%$$`]]],
    ],
    mcq: [
      ['The estimated value is 52, the price 45. The share is:', ['overvalued', 'undervalued', 'fairly valued'], 1, 'It costs less than it is worth in our opinion.'],
      ['After a 2-for-1 split a shareholder’s wealth:', ['doubles', 'halves', 'does not change'], 2, 'Twice as many shares at half the price.'],
      ['Someone buys the share on the ex-dividend date. The dividend goes to:', ['the buyer', 'the seller', 'the broker'], 1, 'From that day the share is traded without the dividend.'],
      ['Dividend just paid 2.00, growth 4%, required return 10%. Value:', ['33.33', '34.67', '20.80'], 1, T`$2.08/0.06$.`],
      ['A preference share pays 4 a year, required return 8%. Value:', ['32', '50', '54'], 1, T`$4/0.08$.`],
      ['ROE 15%, payout ratio 40%. Sustainable growth:', ['6%', '9%', '15%'], 1, T`$0.6\cdot 15\%$.`],
      ['First dividend in year 4. The Gordon formula applied to it gives the value at the end of:', ['year 3', 'year 4', 'year 5'], 0, 'One year before the first dividend.'],
      ['Which model suits a young company growing by 30%, which pays a dividend?', ['Constant growth', 'Multistage', 'Preference share formula'], 1, 'Such growth cannot last.'],
      ['The justified leading P/E falls, other things being equal, if:', ['growth rises', 'required return rises', 'payout rises'], 1, 'It is in the denominator.'],
      ['Best suited for comparing companies with different leverage:', ['P/E', 'P/B', 'EV/EBITDA'], 2, 'Both parts belong to all providers of capital.'],
      ['When calculating enterprise value cash is:', ['added', 'subtracted', 'ignored'], 1, 'The buyer immediately gets it back.'],
      ['The asset-based model is the least suitable for:', ['a mining company', 'a software company', 'a company in liquidation'], 1, 'Its value is mostly not in the balance sheet.'],
    ],
    sum: {
      formulas: [
        ['Gordon model', T`$V_0 = \dfrac{D_1}{r-g} = \dfrac{D_0(1+g)}{r-g}$`, 'just paid: D₀; will pay: D₁'],
        ['preference share', T`$V_0 = \dfrac{D_p}{r}$`, 'growth is zero'],
        ['two-stage', T`$\sum\dfrac{D_t}{(1+r)^t} + \dfrac{P_n}{(1+r)^n}$`, T`$P_n = D_{n+1}/(r-g)$`],
        ['sustainable growth', T`$g = b\cdot ROE$`, 'b: retention rate'],
        ['justified leading P/E', T`$\dfrac{D_1/E_1}{r-g}$`, ''],
        ['FCFE', T`$CFO - \text{capex} + \text{net borrowing}$`, ''],
        ['enterprise value', T`$\text{equity} + \text{preference} + \text{debt} - \text{cash}$`, 'market values'],
      ],
      mistakes: [['Using D₀ in place of D₁.', 'Multiply by (1 + g) if it has already been paid.'], ['Discounting Pₙ by n + 1 years.', 'By n years.'], ['Using g close to r or above it.', 'Impossible in the long run.'], ['Forgetting to add cash back when going from EV to equity.', 'EV is without cash.'], ['Choosing comparables only because they are in the same industry.', 'Growth and risk must be similar too.']],
      terms: [['intrinsic value', 'our own estimate'], ['ex-dividend date', 'from now on without the dividend'], ['retention rate', '1 − payout ratio'], ['justified multiple', 'derived from fundamentals'], ['leading / trailing P/E', 'next / last year’s earnings'], ['enterprise value', 'price of the whole company'], ['going concern', 'the company goes on working']],
      goals: [['Over- or undervalued; categories of models', '<a href="#va-dec">Part 1</a>, T1'], ['Dividends, splits, buybacks, chronology', '<a href="#va-div">Part 2</a>, T6'], ['Present value models, FCFE', '<a href="#va-ddm">Part 3</a>, T3'], ['Preference shares', '<a href="#va-ddm">Part 3</a>, P6'], ['Gordon and two-stage models, when to use', '<a href="#va-ddm">Part 3</a>, T2, P1, P2, P3'], ['Price multiples, comparables', '<a href="#va-mult">Part 4</a>, T4, P4'], ['Enterprise value multiples', '<a href="#va-mult">Part 4</a>, T5, P5'], ['Asset-based models; advantages and disadvantages', '<a href="#va-asset">Part 5</a>']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. The Equity topic of 2027 has been rebuilt; its valuation modules are in separate chapters.',
    },
    defs: { V0: ['Value today', ''], D0: ['Dividend just paid', ''], D1: ['Next year’s dividend', ''], Dp: ['Preference dividend', ''], r: ['Required return on equity', ''], g: ['Constant growth rate', ''], P: ['Price at the end of the given year', ''], E1: ['Next year’s earnings per share', ''], EV: ['Enterprise value', ''], b: ['Retention rate', 'The part of earnings not paid out.'], FCFE: ['Free cash flow to equity', ''], CFO: ['Operating cash flow', ''] },
    symbols: [['FCFE', 'FCFE'], ['CFO', 'CFO'], ['V_0', 'V0'], ['D_0', 'D0'], ['D_1', 'D1'], ['D_p', 'Dp'], ['E_1', 'E1'], ['EV', 'EV'], [/(?<![A-Za-z\\])P_(?:\{\d+\}|[0-9n])/, 'P'], ['r', 'r'], ['g', 'g'], ['b', 'b']],
    terms: [['going concern', 'The company goes on operating, it is not broken up.'], ['premium for control', 'Whoever gets the majority pays more, because they can decide.'], ['settlement', 'Actual exchange of paper and money after the trade.'], ['liquidation', 'Winding up the company.'], ['employee options', 'Rights of employees to buy shares at a fixed price.'], ['net borrowing', 'New loans minus repayments.'], ['law of one price', 'The same thing should cost the same everywhere.'], ['beta', 'Sensitivity to the movement of the market.']],
  });
})();
