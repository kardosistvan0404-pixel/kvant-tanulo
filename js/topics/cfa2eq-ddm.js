/* CFA Level II · Equity Valuation · Discounted Dividend Valuation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizG(root) {
    const f = frame(root, 'The Gordon model and its cliff', 'Next year’s dividend is 2.00. The value runs away when growth approaches the required return.');
    const r = slider(f.ctr, { label: 'Required return', min: 0.06, max: 0.14, step: 0.0025, value: 0.09, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Constant growth', min: -0.02, max: 0.05, step: 0.0025, value: 0.04, format: p2 }, upd);
    function upd() {
      const v = x => 2 / (r.value - x), V = v(g.value), X = linspace(-0.02, Math.min(0.12, r.value - 0.008), 80);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [-0.02, 0.12], label: 'Growth', format: p0 }, y: { domain: [0, 200], label: 'Value', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, Math.min(260, v(x))]), color: C1, width: 3 }, { type: 'vline', value: r.value, color: C2, label: 'r' }, { type: 'points', data: [[g.value, V]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Value: <b>${n2(V)}</b></span><span>Growth higher by 1 point: <b>${r.value - g.value > 0.0101 ? n2(v(g.value + 0.01)) : 'infinite'}</b></span><span>Half of the value comes after year <b>${n0(Math.log(2) / Math.log((1 + r.value) / (1 + g.value)))}</b></span>`;
      explain(f.calc, [
        ['Formula:', T`V_0 = \frac{D_1}{r - g} = \frac{2.00}{${P(r.value, 2)} - ${PP(g.value, 2)}} = ${F(V, 2)}`],
        ['Everything depends on the difference between the two rates:', T`r - g = ${P(r.value - g.value, 2)}`],
        ['The value also grows at g every year, so the return consists of dividend yield and growth.', T`\frac{2.00}{${F(V, 2)}} + ${PP(g.value, 2)} = ${P(r.value, 2)}`],
        ['Therefore growth above the nominal growth of the economy must never be put in for ever.', null],
      ]);
    }
    upd();
  }

  function vizPv(root) {
    const f = frame(root, 'How much of the price is hope?', 'Earnings per share 5.00 (next year), required return 10%. The company could also pay out everything without growing.');
    const b = slider(f.ctr, { label: 'Retention rate', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Return on new investment (ROE)', min: 0, max: 0.2, step: 0.005, value: 0.15, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Market price', min: 20, max: 200, step: 1, value: 72, format: n0 }, upd);
    function upd() {
      const g = b.value * e.value, ok = g < 0.0951, V = ok ? 5 * (1 - b.value) / (0.1 - g) : NaN, z = x => Math.max(0, Math.min(100, x / 160 * 100)), pg = V - 50;
      f.plot.innerHTML = bars([{ label: 'Without growth: E/r', w: z(50), color: C1, text: '50.0' }, { label: 'Growth opportunities (PVGO)', off: ok ? z(Math.min(50, V)) : z(50), w: ok ? z(Math.abs(pg)) : 100, color: !ok || pg >= 0 ? C3 : C2, text: ok ? n1(pg) : 'infinite' }, { label: 'Value', w: ok ? z(V) : 100, color: C4, text: ok ? n1(V) : 'infinite' }, { label: 'Market price', w: z(p.value), color: MUTED, text: n0(p.value) }]);
      f.out.innerHTML = `<span>Growth: <b>${p1(g)}</b></span><span>Justified leading P/E: <b>${ok ? n1(V / 5) : '–'}</b>, actual <b>${n1(p.value / 5)}</b></span><span>Share of growth in the market price: <b>${p0(1 - 50 / p.value)}</b></span>`;
      explain(f.calc, [
        ['If it pays out everything, and only maintains its assets:', T`\frac{E_1}{r} = \frac{5.00}{0.10} = 50`],
        ['With retention, growth and value:', ok ? T`g = ${P(b.value, 0)}\cdot ${P(e.value, 1)} = ${P(g, 1)},\qquad \frac{5.00\cdot ${F(1 - b.value, 2)}}{0.10 - ${F(g, 4)}} = ${F(V, 1)}` : T`g = ${P(g, 1)} \ge r`],
        ['The difference is the value of growth opportunities:', ok ? T`PVGO = ${F(V, 1)} - 50 = ${F(pg, 1)}` : null],
        [Math.abs(e.value - 0.1) < 1e-9 ? 'ROE equals the required return: growth is worth nothing, however fast it is.' : e.value < 0.1 ? 'ROE is below the required return: growth destroys value. They would do better to pay it out.' : 'ROE is above the required return: here it is worth growing.', null],
        ['What the market price says: this much of the price is a bet on future growth.', T`72 \to ${p.value}:\quad ${p.value} - 50 = ${F(p.value - 50, 0)}`],
      ].map((x, i) => i === 4 ? [x[0], T`${p.value} - 50 = ${F(p.value - 50, 0)}`] : x));
    }
    upd();
  }

  function vizMs(root) {
    const f = frame(root, 'Two stages and the H-model', 'The last dividend was 1.00. Fast growth first, then the long-run rate. How does the transition take place?');
    const g1 = slider(f.ctr, { label: 'Initial growth', min: 0, max: 0.35, step: 0.01, value: 0.18, format: p0 }, upd);
    const g2 = slider(f.ctr, { label: 'Long-run growth', min: 0, max: 0.05, step: 0.0025, value: 0.035, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Length of the first stage, years', min: 2, max: 16, step: 2, value: 8, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.07, max: 0.14, step: 0.0025, value: 0.1, format: p2 }, upd);
    function upd() {
      const N = n.value, A = [], B = []; let d = 1, e = 1, pv = 0, pe = 0;
      for (let t = 1; t <= 20; t++) { d *= 1 + (t <= N ? g1.value : g2.value); const gt = t <= N ? g1.value - (g1.value - g2.value) * (t - 0.5) / N : g2.value; e *= 1 + gt; A.push([t, d]); B.push([t, e]); if (t <= N) { pv += d / (1 + r.value) ** t; pe += e / (1 + r.value) ** t; } }
      const DN = A[N - 1][1], TV = DN * (1 + g2.value) / (r.value - g2.value), pt = TV / (1 + r.value) ** N, V = pv + pt, H = N / 2, a = (1 + g2.value) / (r.value - g2.value), h = H * (g1.value - g2.value) / (r.value - g2.value), VE = pe + B[N - 1][1] * (1 + g2.value) / (r.value - g2.value) / (1 + r.value) ** N;
      draw(f.plot, { height: 230, x: { domain: [0, 20], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...A.map(q => q[1])) * 1.05], label: 'Dividend', format: n1 }, legend: [{ label: 'two stages, sudden change', color: C2 }, { label: 'linear fading (H-model)', color: C1 }], series: [{ type: 'line', data: [[0, 1], ...A], color: C2, width: 3 }, { type: 'line', data: [[0, 1], ...B], color: C1, width: 3 }, { type: 'vline', value: N, color: MUTED }] });
      f.out.innerHTML = `<span>Two-stage value: <b>${n2(V)}</b> (terminal value ${p0(pt / V)})</span><span>H-model: <b>${n2(a + h)}</b></span><span>Fading calculated year by year: <b>${n2(VE)}</b></span>`;
      explain(f.calc, [
        ['Two stages: present value of the dividends of the first stage, year by year:', T`\sum_{t=1}^{${N}}\frac{1.00\cdot ${F(1 + g1.value, 2)}^t}{${F(1 + r.value, 4)}^t} = ${F(pv, 2)}`],
        ['Terminal value, then discounted:', T`\frac{${F(DN, 2)}\cdot ${F(1 + g2.value, 4)}}{${F(r.value - g2.value, 4)}} = ${F(TV, 1)}\ \to\ \frac{${F(TV, 1)}}{${F(1 + r.value, 4)}^{${N}}} = ${F(pt, 2)}`],
        ['H-model: the stable value plus the extra of fading growth; H is half of the transition time.', T`\frac{1.00\cdot ${F(1 + g2.value, 4)} + 1.00\cdot ${F(H, 0)}\cdot(${P(g1.value, 0)} - ${P(g2.value, 2)})}{${P(r.value - g2.value, 2)}} = ${F(a, 2)} + ${F(h, 2)} = ${F(a + h, 2)}`],
        ['The H-model is an approximation: good if the difference in growth is small and the transition is short.', T`${F(a + h, 2)}\ \text{instead of}\ ${F(VE, 2)}`],
      ]);
    }
    upd();
  }

  function vizImp(root) {
    const f = frame(root, 'What return is hidden in the price?', 'Last dividend 1.00. Growth now fades linearly to the long-run rate.');
    const p = slider(f.ctr, { label: 'Market price', min: 10, max: 80, step: 1, value: 30, format: n0 }, upd);
    const g1 = slider(f.ctr, { label: 'Growth now', min: 0, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const g2 = slider(f.ctr, { label: 'Long-run growth', min: 0, max: 0.06, step: 0.0025, value: 0.04, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'H (half of the transition), years', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const a = (1 + g2.value) / p.value, b = Math.max(0, h.value * (g1.value - g2.value)) / p.value, r = a + b + g2.value, z = x => Math.min(100, x / 0.25 * 100);
      f.plot.innerHTML = bars([{ label: 'Next dividend / price (without extra growth)', w: z(a), color: C1, text: p2(a) }, { label: 'Extra growth', off: z(a), w: z(b), color: C3, text: p2(b) }, { label: 'Long-run growth', off: z(a + b), w: z(g2.value), color: C4, text: p2(g2.value) }, { label: 'Expected return', w: z(r), color: C2, text: p2(r) }]);
      f.out.innerHTML = `<span>Expected return: <b>${p2(r)}</b></span><span>${r > 0.09 ? 'Above a required return of 9%: undervalued' : 'Below a required return of 9%: overvalued'}</span>`;
      explain(f.calc, [
        ['The H-model solved for r:', T`r = \frac{1.00}{${p.value}}\left[${F(1 + g2.value, 4)} + ${h.value}\cdot(${P(g1.value, 0)} - ${P(g2.value, 2)})\right] + ${P(g2.value, 2)} = ${P(a + Math.sign(g1.value - g2.value) * Math.abs(h.value * (g1.value - g2.value) / p.value) + g2.value, 2)}`],
        [g1.value < g2.value ? 'Here initial growth is below the long-run one: the extra is negative (the bars show it as 0).' : 'The higher the price, the lower the return: for the same dividends we pay more.', null],
        ['If the required return is given instead, growth can be asked: what must happen in the company for this price to be right?', null],
      ]);
    }
    upd();
  }

  function vizSgr(root) {
    const f = frame(root, 'How fast can it grow on its own?', 'Without new shares and with the same leverage: retention × ROE.');
    const m = slider(f.ctr, { label: 'Net profit margin', min: 0, max: 0.25, step: 0.005, value: 0.08, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Retention rate', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Asset turnover', min: 0.2, max: 3, step: 0.1, value: 1.2, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'Leverage (assets/equity)', min: 1, max: 4, step: 0.1, value: 1.8, format: n1 }, upd);
    function upd() {
      const roe = m.value * a.value * l.value, g = roe * b.value, z = x => Math.min(100, x / 0.5 * 100);
      f.plot.innerHTML = bars([{ label: 'Return on assets', w: z(m.value * a.value), color: MUTED, text: p1(m.value * a.value) }, { label: 'ROE (with leverage)', w: z(roe), color: C1, text: p1(roe) }, { label: 'Dividend part', w: z(roe - g), color: C4, text: p1(roe - g) }, { label: 'Sustainable growth', off: z(roe - g), w: z(g), color: C3, text: p1(g) }]);
      f.out.innerHTML = `<span>Sustainable growth: <b>${p1(g)}</b></span><span>${g > 0.05 ? 'More than any economy grows for ever: only for a time' : 'May be a long-run rate'}</span>`;
      explain(f.calc, [
        ['ROE by the DuPont formula:', T`${P(m.value, 1)}\cdot ${F(a.value, 1)}\cdot ${F(l.value, 1)} = ${P(roe, 1)}`],
        ['Sustainable growth (PRAT: profit margin, retention, asset turnover, financial leverage):', T`g = ${P(b.value, 0)}\cdot ${P(roe, 1)} = ${P(g, 1)}`],
        ['If a company promises faster growth than this, ask: from more debt, new shares or higher profitability?', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2eq/ddm', level: 'II',
    kicker: 'CFA Level II · Equity Valuation',
    title: 'Discounted Dividend Valuation',
    lead: 'What does a shareholder receive from a company? Dividends, and one day the price from someone who will also be buying dividends. The whole of share valuation can be derived from this one sentence. The rest is a question of how the dividends will grow: always the same, in two stages, fading slowly, or year by year in a spreadsheet.',
    tex: T`V_0 = \frac{\htmlClass{c-beta}{D_1}}{\htmlClass{c-prem}{r - g}}`,
    legend: [['c-beta', 'dividend of next year'], ['c-prem', 'the difference that decides everything']],
    story: [
      ['dd-gor', '<path d="M12 52 C60 50 84 40 98 8" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M104 6 V56" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Gordon model', 'Growth for ever'],
      ['dd-pvgo', '<rect x="20" y="26" width="34" height="28" fill="none" stroke="currentColor" stroke-width="3"/><path d="M70 54 V22 M70 34 C84 34 88 22 88 14 C76 14 70 22 70 34 M70 42 C58 42 54 30 54 24" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Growth opportunities', 'PVGO and P/E'],
      ['dd-multi', '<path d="M12 52 L48 14 L108 8" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M48 8 V56" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'Several stages', 'Two, three, H'],
      ['dd-ret', '<circle cx="50" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="4"/><path d="M64 42 L88 58" stroke="currentColor" stroke-width="5"/><path d="M42 34 L58 22" stroke="var(--hero-accent)" stroke-width="4"/>', 'Reading the price', 'Implied return, SGR'],
    ],
    secs: [
      ['dd-theory', 'Theory', 'Theory: a share is worth what it will pay', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Dividend</b><p>Profit distributed to shareholders.</p></div>
<div><b>Required return (r)</b><p>What we expect in exchange for the risk.</p></div>
<div><b>Growth (g)</b><p>Yearly rate at which dividends increase.</p></div>
<div><b>Retention rate (b)</b><p>Part of the profit that stays in the company.</p></div>
<div><b>Terminal value</b><p>Value of all dividends after the forecast period.</p></div>
<div><b>PVGO</b><p>Present value of growth opportunities.</p></div>
<div><b>Justified P/E</b><p>P/E that follows from fundamentals.</p></div>
<div><b>Sustainable growth</b><p>Growth from own profits, with unchanged leverage.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>John Burr Williams</b> was a stockbroker who, after the crash of 1929, enrolled at Harvard to understand what had happened. His thesis (1938) was called “The Theory of Investment Value”, and in it was a rhyme: a cow for her milk, a hen for her eggs, and a stock, by heck, for her dividends. In 1956 <b>Gordon and Shapiro</b> simplified the infinite sum to one fraction, and this has been called the Gordon model ever since. In 1984 <b>Fuller and Hsia</b> thought out the H-model, since growth in reality does not stop from one day to the next. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: selling does not matter</h3>
<p>“But I will sell in three years!” You will. For a price that the next owner pays for the later dividends. If we write this step by step, prices drop out, and only dividends remain:</p>
$$V_0 = \sum_{t=1}^{n}\frac{D_t}{(1+r)^t} + \frac{P_n}{(1+r)^n} = \sum_{t=1}^{\infty}\frac{D_t}{(1+r)^t}$$
<h3>Which cash flow should we discount?</h3>
<table class="t"><tr><th>Dividends</th><th>Free cash flow</th><th>Residual income</th></tr>
<tr><td>it pays regularly, in line with profit; minority view</td><td>it does not pay, or not in line with profit; control view</td><td>no dividend, free cash flow negative for long; good accounting</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Growth is constant for ever (Gordon).</b> And lower than the required return. Good for mature companies and for indices.</p>
<p><b>2. The dividend follows profit.</b> Otherwise it says nothing about the ability to earn.</p>
<p><b>3. The required return does not change.</b> In reality it falls as the company matures.</p>
<p><b>4. We are minority owners.</b> We cannot change the dividend policy.</p>
</div>`],
      ['dd-gor', 'Gordon model', 'The Gordon growth model', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Gordon model</span>$$\footnotesize V_0 = \frac{D_0(1 + g)}{r - g}$$</div>
<div class="fcard"><span class="flabel">Preferred share</span>$$\footnotesize V_0 = \frac{D}{r}$$<p>Fixed, for ever: g = 0.</p></div>
<div class="fcard"><span class="flabel">Return and growth in the price</span>$$\footnotesize \begin{aligned} r &= \tfrac{D_1}{P_0} + g\\ g &= \tfrac{P_0 r - D_0}{P_0 + D_0} \end{aligned}$$</div>
</div>
<viz g>
<div class="compare">
<div><h4>Strengths</h4><p>Simple, easy to communicate; good for mature companies and indices; gives the implied growth or return; a building block of other models. Buybacks can be included too, if total payout is used.</p></div>
<div><h4>Weaknesses</h4><p>Extremely sensitive to r − g; useless without a dividend; does not handle changing growth.</p></div>
</div>`],
      ['dd-pvgo', 'Growth opportunities', 'Value of growth and justified P/E', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Two parts of value</span>$$\footnotesize V_0 = \frac{E_1}{r} + PVGO$$</div>
<div class="fcard"><span class="flabel">Justified leading P/E</span>$$\footnotesize \frac{P_0}{E_1} = \frac{1 - b}{r - g}$$</div>
<div class="fcard"><span class="flabel">Justified trailing P/E</span>$$\footnotesize \frac{P_0}{E_0} = \frac{(1 - b)(1 + g)}{r - g}$$</div>
</div>
<viz pv>`],
      ['dd-multi', 'Several stages', 'Models of several stages', T`
<table class="t"><tr><th>Stage of the company</th><th>Growth</th><th>Dividend</th><th>ROE</th></tr>
<tr><td>Growth</td><td>high</td><td>little or none</td><td>above required return</td></tr>
<tr><td>Transition</td><td>slowing</td><td>rising</td><td>falling</td></tr>
<tr><td>Maturity</td><td>like the economy</td><td>stable, high</td><td>close to required return</td></tr></table>
<viz ms>
<div class="fcard"><span class="flabel">H-model</span>$$V_0 = \frac{D_0(1 + g_L)}{r - g_L} + \frac{D_0\,H\,(g_S - g_L)}{r - g_L}$$<p>H is half of the transition time.</p></div>
<p><b>Terminal value</b> can also come from a multiple: earnings in year n × P/E. <b>Three stages:</b> either three constant rates, or a constant one, linear decline, then a constant one again (the second and third together are an H-model at the end of the first stage). <b>Spreadsheet:</b> any path, year by year; in practice this is the most frequent.</p>`],
      ['dd-ret', 'Reading the price', 'What is in the price? Implied return and sustainable growth', T`
<viz imp>
<viz sgr>
<div class="box key">Model value above the price: undervalued. Same thing in terms of return: the expected return from the price is above the required one.</div>`],
      ['dd-prac', 'In practice', 'How is it done in practice? Valuing a water company', T`
<ol class="steps">
<li><b>Which model?</b><span class="who">analyst</span><p>Regulated, pays 70% of profit for 25 years. Dividend model, minority view.</p></li>
<li><b>Required return</b><p>3.5% + 0.7 · 5% = 7.0%.</p></li>
<li><b>First five years</b><p>The regulator allows investment: dividends grow by 6%.</p></li>
<li><b>After that</b><p>Retention 30% · ROE 9% = 2.7%. In line with inflation and population: 2.5%.</p></li>
<li><b>Value</b><p>Last dividend 1.20: 5.83 from the first five years, 26.0 from the terminal value. Total 31.9.</p></li>
<li><b>Table</b><p>r between 6.5 and 7.5%, g between 2 and 3%: from 26 to 40. This is what goes into the note, not 31.9.</p></li>
<li><b>Reverse</b><p>Price 29: implied expected return 7.5%. For this risk, good enough.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { g: vizG, pv: vizPv, ms: vizMs, imp: vizImp, sgr: vizSgr },
    qa: [
      ['When is the dividend discount model suitable?', 'When the company pays dividends, the dividend policy is stable and connected with profit, and the investor has a minority perspective, so cannot change the payout. If there is no dividend, or it does not reflect profitability, or the buyer obtains control, free cash flow is better. If free cash flow is negative for long, residual income.', ['pays, policy linked to earnings', 'minority', 'alternatives']],
      ['State the assumptions, strengths and weaknesses of the Gordon model.', 'Dividends grow at a constant rate for ever, the rate is lower than the required return, and the required return does not change. Strength: simple, suitable for mature companies and indices, and from it implied growth and return can be read. Weakness: very sensitive to the difference between r and g, unsuitable for companies without dividends or with changing growth.', ['constant g < r', 'simple, mature', 'sensitive']],
      ['What is PVGO, and when is it negative?', 'The part of value above what the company would be worth if it paid out all profit without growth (E1/r). It is positive if the return on new investment is above the required return; zero if equal; negative if the company invests at a lower return, in which case growth destroys value. High P/E usually reflects high PVGO.', ['V − E1/r', 'ROE vs r', 'P/E']],
      ['Explain the H-model.', 'Growth falls linearly from a high short-term rate to a long-term one, over 2H years. The value is the Gordon value with the long-term rate, plus D0·H·(gS − gL)/(r − gL). It is an approximation, good if the difference is not large and the period is not long. It can easily be solved for the required return.', ['linear decline', 'H = half-life', 'approximation']],
      ['What is the sustainable growth rate, and what drives it?', 'The rate at which earnings and dividends can grow without issuing equity and at unchanged leverage: retention rate times ROE. With the DuPont formula: profit margin × retention × asset turnover × leverage. Higher payout reduces it. In the long run no company can grow faster than the economy.', ['b × ROE', 'PRAT', 'limit: economy']],
    ],
    probs: [
      ['Gordon and implied growth', 'Last dividend 2.40, growth 4%, required return 9.5%. Price 40. Value? Implied growth?', [
        ['Value', T`$$\frac{2.40\cdot 1.04}{0.055} = 45.4$$ Undervalued.`],
        ['Implied growth', T`$$g = \frac{40\cdot 0.095 - 2.40}{40 + 2.40} = \frac{1.40}{42.4} = 3.3\%$$`]]],
      ['Growth opportunities', 'Price 90, expected earnings 6.00, required return 9%. How much of the price is growth? P/E without growth?', [
        ['Without growth', T`$$\frac{6.00}{0.09} = 66.7$$`],
        ['PVGO', T`$$90 - 66.7 = 23.3\ (26\%)$$`],
        ['P/E', T`$$\frac{1}{0.09} = 11.1\ \text{instead of } 15$$`]]],
      ['Two stages', 'Last dividend 1.50; 15% growth for 3 years, then 4%. Required return 10%. Value?', [
        ['Dividends', T`$$1.725;\ 1.984;\ 2.281$$`],
        ['Terminal value', T`$$\frac{2.281\cdot 1.04}{0.06} = 39.54$$`],
        ['Value', T`$$\frac{1.725}{1.1} + \frac{1.984}{1.21} + \frac{2.281 + 39.54}{1.331} = 1.57 + 1.64 + 31.42 = 34.6$$`]]],
      ['H-model', 'Last dividend 2.00; growth falls from 14% to 4% over 10 years; required return 11%. Value? At a price of 40, implied return?', [
        ['Value', T`$$\frac{2.00\cdot 1.04 + 2.00\cdot 5\cdot 0.10}{0.07} = \frac{2.08 + 1.00}{0.07} = 44.0$$`],
        ['Implied return', T`$$\frac{2.00}{40}\left[1.04 + 5\cdot 0.10\right] + 0.04 = 11.7\%$$`]]],
      ['Three stages', 'Last dividend 1.00. 2 years 20%, then over 6 years it falls linearly to 5%. Required return 12%. Value?', [
        ['Dividends', T`$$1.20;\ 1.44$$`],
        ['Value at the end of year 2 (H-model, H = 3)', T`$$\frac{1.44\cdot 1.05 + 1.44\cdot 3\cdot 0.15}{0.07} = \frac{1.512 + 0.648}{0.07} = 30.86$$`],
        ['Value', T`$$\frac{1.20}{1.12} + \frac{1.44 + 30.86}{1.2544} = 1.07 + 25.75 = 26.8$$`]]],
    ],
    vignette: '<p><b>Case.</b> Daniel Osei values two companies. <b>Harbour Gas</b> is a mature distributor: last dividend 3.00, payout ratio 60%, ROE 10%, required return 8%, price 72. <b>Voltis</b> makes batteries: last dividend 0.80; dividend growth will be 20% for 2 years, then 5% for ever; required return 11%, price 19. Voltis expects earnings per share of 1.60 next year. Daniel’s colleague suggests assuming for Voltis that growth falls linearly from 20% to 5% over 8 years instead.</p>',
    mcq: [
      ['Sustainable growth of Harbour Gas:', ['4%', '6%', '10%'], 0, '0.4·10%.'],
      ['Value of Harbour Gas:', ['75.0', '78.0', '72.0'], 1, '3.12/0.04.'],
      ['Its justified leading P/E:', ['15.0', '15.6', '9.0'], 0, '0.6/0.04.'],
      ['Implied return at a price of 72:', ['8.3%', '8.0%', '7.8%'], 0, '3.12/72 + 4%.'],
      ['Value of Voltis with two stages:', ['18.2', '16.4', '20.5'], 0, '0.96/1.11 + (1.152 + 20.16)/1.2321 = 18.2.'],
      ['By this, at a price of 19 Voltis is:', ['undervalued', 'overvalued', 'fairly valued'], 1, 'Dividends 0.96 and 1.152 plus a terminal value of 1.2096/(0.11 − 0.05) = 20.16, discounted at 11%, give about 18.2. The price of 19 is above this.'],
      ['Value of Voltis with the H-model:', ['22.0', '14.0', '30.0'], 0, '(0.84 + 0.8·4·0.15)/0.06.'],
      ['PVGO of Voltis at its market price:', ['4.5', '14.5', '−4.5'], 0, '19 − 1.60/0.11.'],
      ['If the ROE of Harbour Gas on new investment were 8%, a higher retention rate would:', ['increase its value', 'not change its value', 'decrease its value'], 1, 'ROE = r.'],
      ['Daniel would buy the whole of Harbour Gas for a client. The better model is:', ['free cash flow', 'dividend discount', 'Gordon'], 0, 'Whoever buys the whole company controls its cash and may change the dividend policy, so what counts is the cash available, not the dividend paid so far.'],
      ['If r falls from 8% to 7% with g = 4%, the value of Harbour Gas rises by:', ['one third', 'one eighth', '1%'], 0, '0.04/0.03.'],
      ['A preferred share pays 5 for ever, the required return is 6.25%. Value:', ['80', '31', '100'], 0, 'A constant dividend is a perpetuity: 5/0.0625 = 80.'],
    ],
    sum: {
      formulas: [['Gordon', T`$\dfrac{D_1}{r - g}$`, 'g < r, constant'], ['implied return', T`$\dfrac{D_1}{P_0} + g$`, ''], ['implied growth', T`$\dfrac{P_0 r - D_0}{P_0 + D_0}$`, ''], ['PVGO', T`$V_0 - \dfrac{E_1}{r}$`, 'positive if ROE > r'], ['justified P/E', T`$\dfrac{1-b}{r-g}$; trailing: $\cdot(1+g)$`, ''], ['H-model', T`$\dfrac{D_0(1+g_L) + D_0 H(g_S - g_L)}{r - g_L}$`, 'H: half of the transition'], ['return in the H-model', T`$\dfrac{D_0}{P_0}\left[(1+g_L) + H(g_S-g_L)\right] + g_L$`, ''], ['sustainable growth', T`$b\cdot ROE$`, 'PRAT']],
      mistakes: [['D0 in the numerator of Gordon.', 'D1 = D0(1 + g).'], ['H = whole transition.', 'Half of it.'], ['Terminal value not discounted.', 'By (1 + r)ⁿ.'], ['Growth always creates value.', 'Only if ROE > r.']],
      terms: [['terminal value', 'value after the forecast'], ['PVGO', 'value of growth opportunities'], ['leading, trailing P/E', 'with next or last year’s earnings'], ['payout ratio', '1 − retention'], ['supernormal growth', 'temporarily high growth'], ['PRAT', 'margin, retention, turnover, leverage']],
      goals: [['Which cash flow to discount', '<a href="#dd-theory">Theory</a>, T1'], ['Gordon, preferred shares, implied growth', '<a href="#dd-gor">Part 1</a>, T2, P1'], ['PVGO, justified P/E', '<a href="#dd-pvgo">Part 2</a>, T3, P2'], ['Multistage models, terminal value', '<a href="#dd-multi">Part 3</a>, T4, P3, P5'], ['Implied return, sustainable growth', '<a href="#dd-ret">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2eq/process">Applications and Processes</a>, next: <a href="#/cfa2eq/fcf">Free Cash Flow Valuation</a>.',
    },
    defs: { V: ['Intrinsic value', ''], D: ['Dividend', 'D₀: last, D₁: next.'], r: ['Required return', ''], g: ['Growth', 'L: long-run, S: initial, short-term.'], E: ['Earnings per share', ''], P: ['Price', ''], b: ['Retention rate', ''], H: ['Half of the transition time', ''], G: ['Present value of growth opportunities', ''], R: ['Return on equity', ''] },
    symbols: [['V_0', 'V'], ['D_0', 'D'], ['D_1', 'D'], ['D_t', 'D'], ['D', 'D'], ['r', 'r'], ['g_L', 'g'], ['g_S', 'g'], ['g', 'g'], [/E_[01]/, 'E'], [/P_[0n]/, 'P'], ['b', 'b'], ['H', 'H'], ['PVGO', 'G'], ['ROE', 'R']],
    terms: [['DuPont formula', 'ROE = margin × asset turnover × leverage.'], ['payout ratio', 'Dividend divided by earnings.'], ['minority view', 'Of an owner who has no say in decisions.'], ['control view', 'Of an owner who decides on dividends and investment.'], ['required return', 'The least we expect for the risk.'], ['Asset turnover', 'Sales divided by assets.']],
  });
})();
