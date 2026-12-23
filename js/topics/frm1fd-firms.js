/* FRM Part I · Foundations of Risk Management · How Do Firms Manage Financial Risk?
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizHedge(root) {
    const f = frame(root, 'Fix the price or insure it?', 'A cable maker needs 1,000 tonnes of copper in six months. Forward price 9,000 a tonne; the planned sales bring 10.0 million before the purchase of copper.');
    const h = slider(f.ctr, { label: 'Share hedged', min: 0, max: 1, step: 0.1, value: 0.8, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Option premium per tonne', min: 0, max: 800, step: 20, value: 400, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Copper price in six months', min: 5000, max: 14000, step: 250, value: 11500, format: n0 }, upd);
    function upd() {
      const U = x => 10 - x / 1000, Fw = x => 10 - ((1 - h.value) * x + h.value * 9000) / 1000, O = x => 10 - ((1 - h.value) * x + h.value * (Math.min(x, 9000) + c.value)) / 1000, X = linspace(5000, 14000, 60);
      draw(f.plot, { height: 220, x: { domain: [5000, 14000], label: 'Copper price', format: n0 }, y: { domain: [-4.5, 5.5], label: 'Margin (million)', format: n0 }, legend: [{ label: 'no hedge', color: MUTED }, { label: 'forward', color: C1 }, { label: 'call option', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, U(x)]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: X.map(x => [x, Fw(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, O(x)]), color: C2, width: 3 }, { type: 'vline', value: s.value, color: C4 }] });
      f.out.innerHTML = `<span>No hedge: <b>${s2(U(s.value))}</b></span><span>Forward: <b>${s2(Fw(s.value))}</b></span><span>Option: <b>${s2(O(s.value))}</b> million</span>`;
      explain(f.calc, [
        ['Without a hedge:', T`10 - 1{,}000\cdot ${F(s.value, 0)}/10^6 = ${F(U(s.value), 2)}`],
        ['With the forward:', T`10 - \frac{${F(1 - h.value, 1)}\cdot ${F(s.value, 0)} + ${F(h.value, 1)}\cdot 9{,}000}{1{,}000} = ${F(Fw(s.value), 2)}`],
        ['With the option:', T`10 - \frac{${F(1 - h.value, 1)}\cdot ${F(s.value, 0)} + ${F(h.value, 1)}\cdot(\min(${F(s.value, 0)},\ 9{,}000) + ${c.value})}{1{,}000} = ${F(O(s.value), 2)}`],
        ['The forward removes good and bad surprises; the option only bad ones, for a premium. The forward is “free” at the start, but if copper falls, competitors who did not hedge can sell more cheaply.', null],
      ]);
    }
    upd();
  }

  function vizDist(root) {
    const f = frame(root, 'Why hedging can create value', 'Firm value fluctuates around 100 (million). If it falls below the debt, costs of financial distress arise.');
    const D = slider(f.ctr, { label: 'Debt', min: 10, max: 90, step: 5, value: 60, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility without a hedge', min: 0.05, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Volatility with a hedge', min: 0.05, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Cost of distress', min: 0, max: 40, step: 2, value: 20, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of the hedge', min: 0, max: 5, step: 0.25, value: 0.5, format: n2 }, upd);
    function upd() {
      const Q = s => normCdf((D.value - 100) / (100 * s)), a = Q(v.value), b = Q(w.value), g = (a - b) * k.value - c.value, N = s => x => normPdf((x - 100) / (100 * s)) / (100 * s), X = linspace(-20, 220, 100);
      draw(f.plot, { height: 210, x: { domain: [-20, 220], label: 'Firm value', format: n0 }, y: { domain: [0, Math.max(N(v.value)(100), N(w.value)(100)) * 1.08], label: 'Density', format: n3 }, legend: [{ label: 'without a hedge', color: C2 }, { label: 'with a hedge', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, N(v.value)(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, N(w.value)(x)]), color: C1, width: 3 }, { type: 'vline', value: D.value, color: MUTED }] });
      f.out.innerHTML = `<span>Probability of distress: <b>${p1(a)}</b> → <b>${p1(b)}</b></span><span>Value of hedging: <b>${s2(g)}</b> million</span>`;
      explain(f.calc, [
        ['Without a hedge:', T`N\left(\frac{${D.value} - 100}{${F(100 * v.value, 0)}}\right) = ${P(a, 1)}`],
        ['Benefit less cost:', T`(${P(a, 1)} - ${P(b, 1)})\cdot ${k.value} - ${F(c.value, 2)} = ${F(g, 2)}`],
        ['The average firm value does not rise through hedging. What falls is the expected cost of lawyers, emergency sales and lost customers. With little debt or without distress costs the argument disappears.', null],
      ]);
    }
    upd();
  }

  function vizTax(root) {
    const f = frame(root, 'Taxes reward steady profits', 'Profit is either high or low, with equal probability. Losses bring no tax refund.');
    const m = slider(f.ctr, { label: 'Average profit', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Fluctuation up and down', min: 0, max: 150, step: 5, value: 90, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const X = x => t.value * Math.max(0, x), a = m.value + d.value, b = m.value - d.value, E = (X(a) + X(b)) / 2, S = X(m.value), Z = linspace(-150, 250, 60);
      draw(f.plot, { height: 190, x: { domain: [-150, 250], label: 'Profit before tax', format: n0 }, y: { domain: [-2, Math.max(10, t.value * 250) * 1.05], label: 'Tax', format: n0 }, series: [{ type: 'line', data: Z.map(z => [z, X(z)]), color: C1, width: 3 }, { type: 'line', data: [[b, X(b)], [a, X(a)]], color: C2, dash: true, width: 2.4 }, { type: 'points', data: [[m.value, E]], color: C2, r: 7 }, { type: 'points', data: [[m.value, S]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Average tax without a hedge: <b>${n1(E)}</b></span><span>With a stable profit: <b>${n1(S)}</b></span><span>Saved: <b>${n1(E - S)}</b> a year</span>`;
      explain(f.calc, [
        ['Fluctuating:', T`\frac{${F(X(a), 1)} + ${F(X(b), 1)}}{2} = ${F(E, 1)}`],
        ['Stable:', T`${F(t.value, 2)}\cdot ${m.value} = ${F(S, 1)}`],
        ['The effect arises only if profit can become negative (or the tax rate rises with profit). In many countries losses may be carried forward, which makes the advantage smaller.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'First net, then hedge', 'Expected payments of a group in US dollars (million).');
    const a = slider(f.ctr, { label: 'Export income', min: 0, max: 100, step: 5, value: 70, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Purchases of raw materials', min: 0, max: 100, step: 5, value: 45, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Interest and repayment of dollar debt', min: 0, max: 60, step: 5, value: 10, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Cost of hedging per unit', min: 0, max: 0.03, step: 0.001, value: 0.008, format: p1 }, upd);
    function upd() {
      const g = a.value + b.value + c.value, n = a.value - b.value - c.value, m = Math.max(g, 1);
      f.plot.innerHTML = bars([{ label: 'Income', w: 100 * a.value / m, color: C1, text: `+${a.value}` }, { label: 'Raw materials', w: 100 * b.value / m, color: C2, text: `−${b.value}` }, { label: 'Debt service', w: 100 * c.value / m, color: C2, text: `−${c.value}` }, { label: 'Net exposure', w: 100 * Math.abs(n) / m, color: C4, text: s0(n) }]);
      f.out.innerHTML = `<span>If each unit hedges alone: volume <b>${n0(g)}</b>, cost <b>${n2(g * s.value)}</b></span><span>Centrally: <b>${n0(Math.abs(n))}</b>, cost <b>${n2(Math.abs(n) * s.value)}</b></span>`;
      explain(f.calc, [
        ['Net:', T`${a.value} - ${b.value} - ${c.value} = ${n}`],
        ['Saved:', T`(${g} - ${Math.abs(n)})\cdot ${P(s.value, 1)} = ${F((g - Math.abs(n)) * s.value, 2)}\ \text{million}`],
        ['Debt in the currency of one’s income is a natural hedge: if the dollar falls, income shrinks, but so does the debt. Prerequisite for netting is a complete map of all exposures, including probable but not yet agreed ones.', null],
      ]);
    }
    upd();
  }

  function vizMargin(root) {
    const f = frame(root, 'A good hedge that ruins the firm', 'A supplier has promised oil for years at a fixed price and hedges with short-term futures. The price falls.');
    const q = slider(f.ctr, { label: 'Volume (million barrels)', min: 10, max: 160, step: 10, value: 100, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Price fall per month', min: 0, max: 2, step: 0.1, value: 0.7, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Loss on each rollover (contango)', min: 0, max: 0.6, step: 0.05, value: 0.2, format: n2 }, upd);
    const L = slider(f.ctr, { label: 'Credit lines (million)', min: 50, max: 1500, step: 50, value: 500, format: n0 }, upd);
    function upd() {
      const X = Array.from({ length: 13 }, (_, i) => i), M = t => q.value * t * (d.value + r.value), G = t => q.value * t * d.value, fail = X.find(t => M(t) > L.value);
      draw(f.plot, { height: 210, x: { domain: [0, 12], label: 'Month', format: n0 }, y: { domain: [0, Math.max(M(12), L.value, 1) * 1.05], label: 'Million', format: n0 }, legend: [{ label: 'cash paid to the exchange', color: C2 }, { label: 'gain on customer contracts (paid much later)', color: C1 }, { label: 'credit lines', color: MUTED }], series: [{ type: 'line', data: X.map(t => [t, M(t)]), color: C2, width: 3 }, { type: 'line', data: X.map(t => [t, G(t)]), color: C1, width: 3 }, { type: 'hline', value: L.value, color: MUTED }] });
      f.out.innerHTML = `<span>Cash needed after a year: <b>${n0(M(12))}</b> million</span><span>${fail === undefined ? 'The credit lines are sufficient' : `Money runs out in month <b>${fail}</b>`}</span>`;
      explain(f.calc, [
        ['Payments after 12 months:', T`${q.value}\cdot 12\cdot(${F(d.value, 1)} + ${F(r.value, 2)}) = ${F(M(12), 0)}`],
        ['The gain on the customer contracts is real but arrives over years, while futures losses are due every day. If management then loses its nerve and closes the futures, the firm loses twice: the losses are final, and the customer contracts are unhedged when prices rise again. This is roughly what happened to the American subsidiary of Metallgesellschaft in 1993.', null],
      ]);
    }
    upd();
  }

  function vizMix(root) {
    const f = frame(root, 'Fixed or variable interest?', 'Debt of 400 million; fixed rate 5%. Operating profit reacts to the economy, and so do interest rates.');
    const x = slider(f.ctr, { label: 'Share at a variable rate', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation between profit and interest rate', min: -0.9, max: 0.9, step: 0.1, value: 0.5, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the interest rate (points)', min: 0.005, max: 0.03, step: 0.0025, value: 0.015, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Volatility of operating profit (million)', min: 1, max: 20, step: 1, value: 8, format: n0 }, upd);
    function upd() {
      const V = y => { const i = 400 * y * s.value; return Math.sqrt(Math.max(0, e.value ** 2 + i * i - 2 * r.value * e.value * i)); }, X = linspace(0, 1, 40), best = Math.max(0, Math.min(1, r.value * e.value / (400 * s.value)));
      draw(f.plot, { height: 190, x: { domain: [0, 1], label: 'Variable share', format: p0 }, y: { domain: [0, Math.max(...X.map(V)) * 1.08], label: 'Volatility of the result (million)', format: n0 }, series: [{ type: 'line', data: X.map(y => [y, V(y)]), color: C1, width: 3 }, { type: 'vline', value: best, color: C4 }, { type: 'points', data: [[x.value, V(x.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Volatility: <b>${n2(V(x.value))}</b> million</span><span>Least risk with <b>${p0(best)}</b> variable debt</span>`;
      explain(f.calc, [
        ['Volatility of the interest cost:', T`400\cdot ${F(x.value, 2)}\cdot ${P(s.value, 2)} = ${F(400 * x.value * s.value, 2)}`],
        ['Together with profit:', T`\sqrt{${e.value}^2 + ${F(400 * x.value * s.value, 2)}^2 - 2\cdot ${F(r.value, 1)}\cdot ${e.value}\cdot ${F(400 * x.value * s.value, 2)}} = ${F(V(x.value), 2)}`],
        ['A cyclical firm benefits from some variable debt: in a recession profit falls, but the interest rate usually falls as well. “Everything fixed” is therefore not automatically the safest solution.', null],
      ]);
    }
    upd();
  }

  function vizApp(root) {
    const f = frame(root, 'Capacity, appetite, profile', 'Losses in a severe year (million).');
    const c = slider(f.ctr, { label: 'Capacity: loss that would break the firm', min: 100, max: 500, step: 10, value: 300, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Appetite: loss the board accepts', min: 20, max: 500, step: 10, value: 160, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Present risk profile', min: 10, max: 500, step: 10, value: 110, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Early warning at % of appetite', min: 0.5, max: 0.95, step: 0.05, value: 0.8, format: p0 }, upd);
    function upd() {
      const m = Math.max(c.value, a.value, p.value), st = a.value >= c.value ? 'Appetite reaches capacity: the limit protects nobody' : p.value > a.value ? 'Limit breached: reduce or ask the board' : p.value > t.value * a.value ? 'Early warning: explain the trend' : 'Within appetite';
      f.plot.innerHTML = bars([{ label: 'Capacity', w: 100 * c.value / m, color: MUTED, text: n0(c.value) }, { label: 'Appetite', w: 100 * a.value / m, color: C1, text: n0(a.value) }, { label: 'Warning level', w: 100 * t.value * a.value / m, color: C4, text: n0(t.value * a.value) }, { label: 'Profile', w: 100 * p.value / m, color: p.value > a.value ? C2 : C5, text: n0(p.value) }]);
      f.out.innerHTML = `<span><b>${st}</b></span><span>Room for new business: <b>${n0(Math.max(0, a.value - p.value))}</b></span>`;
      explain(f.calc, [
        ['Safety distance between appetite and capacity:', T`${c.value} - ${a.value} = ${c.value - a.value}`],
        ['A risk profile far below appetite is also worth discussing: the firm bears less risk than its owners want and perhaps earns too little.', null],
      ]);
    }
    upd();
  }

  const vizLim = root => caseLab(root, 'Which limit has been reached?', 'Assign each message to the right type of limit.', [
    ['“The position has lost 3 million since the beginning of the month and must be closed.”', 0, 'Part 3', ''],
    ['“We may hold at most 200 million nominal in this market.”', 1, 'Part 3', 'Simple, but ignores how risky the unit is.'],
    ['“If rates rise by one basis point, the desk may lose at most 50,000.”', 2, 'Part 3', ''],
    ['“The 99% daily loss of the whole trading floor must stay under 12 million.”', 3, 'Part 3', ''],
    ['“Delta of the option book: at most ±10,000 shares.”', 2, 'Part 3', ''],
    ['“Not more than 5% of the portfolio with one borrower.”', 1, 'Part 3', 'Concentration limit, a form of volume limit.'],
  ], ['Stop-loss', 'Volume or concentration', 'Sensitivity', 'VaR']);

  const vizFail = root => caseLab(root, 'What went wrong?', 'Find the main weakness of each hedging programme.', [
    ['A hospital swaps its low fixed rate for a structured rate that is lower for two years and explodes afterwards.', 0, 'Part 4', 'Improves the look of the present.'],
    ['The treasurer hedges Brent with the board believing that no cash payments are possible before maturity.', 1, 'Part 4', ''],
    ['The hedge was calculated for sales of 100 million, but only 60 were sold.', 2, 'Part 4', ''],
    ['A purchasing manager doubles the hedge because “prices will rise anyway”.', 0, 'Part 4', ''],
    ['Losses on futures appear in the newspapers; nobody mentions the offsetting gain on inventories.', 1, 'Part 4', ''],
    ['Two subsidiaries hedge opposite currency flows, each with a bank.', 2, 'Part 4', 'Mapping: netting was overlooked.'],
  ], ['Speculation in disguise', 'Communication', 'Mapping the exposure']);

  KT.chapter({
    id: 'frm1fd/firms', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 2',
    title: 'How Do Firms Manage Financial Risk?',
    lead: 'A chocolate maker does not want to speculate on cocoa. But it does so every day it does nothing. Which risks should a firm bear itself, which should it hand over, and do its shareholders want this at all? A road map in five steps, with a hedge that was right and still led to disaster.',
    tex: T`\text{value of hedging} = \htmlClass{c-beta}{\Delta P\cdot K_{distress} + \Delta T} - \htmlClass{c-prem}{C}`,
    legend: [['c-beta', 'less distress, less tax'], ['c-prem', 'cost of the hedge']],
    story: [
      ['fi-app', '<rect x="12" y="40" width="96" height="12" rx="3" fill="currentColor" opacity=".35"/><rect x="12" y="40" width="62" height="12" rx="3" fill="currentColor"/><path d="M74 10 V56" stroke="var(--hero-accent)" stroke-width="5"/><path d="M74 12 L94 18 L74 25" fill="var(--hero-accent)"/>', 'Risk appetite', 'How much do we want?'],
      ['fi-why', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M50 25 C50 14 71 14 71 26 C71 34 60 34 60 41" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="60" cy="49" r="3" fill="var(--hero-accent)"/>', 'Why hedge?', 'Arguments for and against'],
      ['fi-how', '<path d="M10 44 L34 22 L56 38 L82 12 L110 30" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 34 H110" stroke="var(--hero-accent)" stroke-width="6"/>', 'Strategies', 'Net, fix, insure, limit'],
      ['fi-fail', '<path d="M60 6 L108 56 H12 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 22 V40" stroke="var(--hero-accent)" stroke-width="6"/><circle cx="60" cy="48" r="3.5" fill="var(--hero-accent)"/>', 'What can go wrong', 'Right hedge, wrong ending'],
    ],
    secs: [
      ['fi-theory', '0. Theory', 'A road map in five steps', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Hedging</b><p>Taking a position that gains when the business loses.</p></div>
<div><b>Risk capacity</b><p>Largest loss the firm would survive.</p></div>
<div><b>Risk appetite</b><p>Loss and kinds of risk it is willing to bear; less than capacity.</p></div>
<div><b>Risk profile</b><p>The risk it actually bears at present.</p></div>
<div><b>Natural hedge</b><p>Income and expenses that offset each other without any contract.</p></div>
<div><b>Forward, future</b><p>Fixes the price today for later. Futures are exchange-traded and settled daily.</p></div>
<div><b>Option</b><p>Right without obligation, for a premium.</p></div>
<div><b>Swap</b><p>Exchange of payment streams, for example variable for fixed interest.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Until 1971 exchange rates were fixed and interest rates calm: a finance director did not need a risk department. When the Bretton Woods system collapsed and oil prices quadrupled in 1973, need and tool arose in the same year: Black and Scholes published their formula, and the Chicago options exchange opened. Finance theory, however, posed an awkward question: in a perfect market shareholders can hedge for themselves. Why should the firm do it for them? <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the answer lies in the frictions</h3>
<p>Franco Modigliani and Merton Miller showed that in a world without taxes, bankruptcy costs and information differences, financing does not change the value of a firm. The same applies to hedging. The conclusion is not “hedging is useless”, but <b>if hedging creates value, then through one of these frictions</b>. Whoever cannot name the friction should not hedge.</p>
<table class="t"><thead><tr><th>Step</th><th>Question</th></tr></thead><tbody>
<tr><td><b>1. Goal and appetite</b></td><td>What do we want to protect: profit, cash, value? How much loss is acceptable?</td></tr>
<tr><td><b>2. Map</b></td><td>Which exposures do we have, by amount, currency and date?</td></tr>
<tr><td><b>3. Express in operational terms</b></td><td>Which limits and ratios follow from this?</td></tr>
<tr><td><b>4. Implement</b></td><td>Net, insure, forward, swap, or change the business?</td></tr>
<tr><td><b>5. Re-examine</b></td><td>Have business, markets or appetite changed?</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The exposure is known.</b> Planned sales are uncertain. If they fail to appear, the hedge becomes a speculative position.</p>
<p><b>2. Hedge and exposure move alike.</b> Otherwise basis risk remains, see <a href="#/frm1fmp/hedging">Using Futures for Hedging</a>.</p>
<p><b>3. The firm can wait.</b> A hedge that pays off in ten years helps only if daily payments can be made until then.</p>
<p><b>4. Everyone understands the purpose.</b> A hedge loses money in half of all cases, because the business gains then. Whoever does not know this dismisses the treasurer at the wrong moment.</p>
</div>`],
      ['fi-app', '1. Risk appetite', 'How much do we want?', T`
<p>A risk appetite statement consists of two parts: a <b>sentence</b> approved by the board (“We bear raw material risk only within the budget year”) and the <b>mechanisms</b> that link it with everyday business: policies, limits, reports, bonuses.</p>
<viz vizApp>
<table class="t"><thead><tr><th>Good statement</th><th>Empty statement</th></tr></thead><tbody>
<tr><td>“A fall of the dollar by 10% may cost at most 15 million of profit.”</td><td>“We have a moderate appetite for currency risk.”</td></tr>
<tr><td>“We hedge 80% of agreed and 50% of probable purchases for the next twelve months.”</td><td>“We hedge if it makes sense.”</td></tr>
</tbody></table>
<p>Not all risks are to be treated alike: a software firm may have great appetite for product risk and none at all for currency risk. This is logical as long as somebody writes down the reason.</p>`],
      ['fi-why', '2. Why hedge?', 'Arguments for and against', T`
<table class="t"><thead><tr><th>Against</th><th>For</th></tr></thead><tbody>
<tr><td>shareholders can diversify themselves</td><td>bankruptcy and distress cost real money, which nobody can diversify away</td></tr>
<tr><td>hedging is a zero-sum game before costs, a loss after them</td><td>steady profits may lower taxes</td></tr>
<tr><td>distracts management from the business</td><td>planning becomes possible: investments are not cancelled because of a bad currency year</td></tr>
<tr><td>competitors who do not hedge gain when prices fall</td><td>customers and suppliers want fixed prices; lenders reward stability</td></tr>
<tr><td>derivatives bring new risks: basis, liquidity, legal, human</td><td>managers and employees cannot diversify their jobs</td></tr>
</tbody></table>
<viz vizDist>
<viz vizTax>
<p>Research has not produced a clear verdict on whether hedging raises market value; results differ by industry. In gold mining, for example, many shareholders <b>want</b> the gold price risk: that is why they bought the share.</p>`],
      ['fi-how', '3. Strategies', 'Net, fix, insure, limit', T`
<h3>First the map</h3>
<viz vizNet>
<h3>Then the instrument</h3>
<viz vizHedge>
<table class="t"><thead><tr><th>Instrument</th><th>Strength</th><th>Weakness</th></tr></thead><tbody>
<tr><td>Forward (over the counter)</td><td>tailor-made</td><td>counterparty may default; difficult to close</td></tr>
<tr><td>Future (exchange)</td><td>liquid, hardly any default risk</td><td>standardised; daily cash settlement</td></tr>
<tr><td>Option</td><td>keeps the good side</td><td>premium</td></tr>
<tr><td>Swap</td><td>covers many years</td><td>value may become large; counterparty risk</td></tr>
<tr><td>Insurance</td><td>suitable for events such as fire or liability</td><td>exclusions, disputes, premium above expected loss</td></tr>
<tr><td>Changing the business</td><td>acts permanently: buy where you sell</td><td>slow, expensive to reverse</td></tr>
</tbody></table>
<h3>Interest rate risk</h3>
<viz vizMix>
<h3>Limits</h3>
<viz vizLim>
<p>A stop-loss acts afterwards; sensitivities act beforehand but do not see large jumps; VaR covers everything in one number, but only under its assumptions. Hence several limits are used side by side. Static hedges are entered into once and kept; dynamic ones must be adjusted constantly, which costs money and fails in jumps.</p>`],
      ['fi-fail', '4. What can go wrong', 'Right hedge, wrong ending', T`
<viz vizMargin>
<viz vizFail>
<h3>Operational risks can be hedged too</h3>
<p>Operational risk is a matter of processes: second supplier, backup system, training, separation of duties. Insurance covers part of what remains. Airlines show how far a firm may go: Delta Air Lines bought its own refinery in 2012 in order to hedge the price difference between crude oil and jet fuel, and thereby acquired a completely different business with its own risks.</p>
<h3>Four questions about culture</h3>
<ul>
<li>Can every executive say in one sentence what the firm hedges and why?</li>
<li>Is the hedge judged together with the hedged item, or alone?</li>
<li>Who may enter into contracts, and who confirms them independently?</li>
<li>What happens to a person who reports a breached limit?</li>
</ul>`],
      ['fi-prac', 'In practice', 'A medium-sized firm sets up a hedging programme', T`
<ol class="steps">
<li><b>Board meeting</b><span class="who">board</span><p>What is protected: next year’s cash flow, not the share price. Maximum loss in figures.</p></li>
<li><b>Map</b><span class="who">treasury, sales, purchasing</span><p>Payments of the next 18 months by currency, amount, date and certainty.</p></li>
<li><b>Netting</b><span class="who">treasury</span><p>What offsets each other within the group? Can we invoice in our own currency?</p></li>
<li><b>Policy</b><span class="who">treasury, risk</span><p>Hedge ratios falling with time, for example 90%, 60%, 30%; permitted instruments; prohibited: sold options.</p></li>
<li><b>Stress test</b><span class="who">risk</span><p>What does the hedge cost in cash if prices move by 30% in the “favourable” direction?</p></li>
<li><b>Separation</b><span class="who">organisation</span><p>One person concludes, another confirms, a third records.</p></li>
<li><b>Report</b><span class="who">treasury</span><p>Always hedge and hedged item in one table.</p></li>
<li><b>Yearly review</b><span class="who">audit</span><p>Has the programme reached its goal? The question is not whether it earned money.</p></li>
</ol>`],
    ],
    viz: { vizApp, vizDist, vizTax, vizNet, vizHedge, vizMix, vizLim, vizMargin, vizFail },
    qa: [
      ['Present the theoretical argument against corporate hedging and two reasons why it does not hold in practice.', 'In perfect markets shareholders can diversify or hedge for themselves, so they pay nothing extra for a hedge by the firm; after costs it even destroys value. In reality markets have frictions. First, financial distress causes real costs, and hedging lowers their probability. Second, with progressive taxes or limited use of losses, steadier profits reduce average tax. Better planning, credit conditions and undiversified employees are further reasons.', ['Modigliani–Miller', 'distress costs', 'taxes']],
      ['Distinguish risk capacity, risk appetite and risk profile.', 'Capacity is the largest loss the firm could absorb without failing. Appetite is the amount and type of risk the board is willing to accept to reach its goals, clearly below capacity. The profile is the risk currently borne. If the profile exceeds appetite, risk must be reduced or the board must decide anew; if it lies far below, the firm may be missing opportunities.', ['maximum', 'willingness', 'actual state']],
      ['Why can a hedge that is correct in economic terms still lead to ruin?', 'Hedge and hedged item may have different payment dates. Futures losses are settled in cash daily, whereas gains on long-term customer contracts arrive only over years. If the firm cannot finance these payments, or management closes the hedge in panic, temporary losses become final and the original exposure is open again. Liquidity must therefore be part of the hedging plan.', ['different timing', 'margin payments', 'closing at the wrong moment']],
      ['When would you choose an option instead of a forward for hedging?', 'If the exposure itself is uncertain, for example in a tender that may be lost, because an option can simply expire. Or if competitors do not hedge and the firm wants to benefit from favourable prices. Or if the balance sheet does not permit unlimited payments. The disadvantage is the premium, which is payable immediately and certain.', ['uncertain exposure', 'keep the good side', 'premium']],
      ['What is a natural hedge? Give an example with its limits.', 'Income and expenses that depend on the same risk factor offset each other without a contract. An exporter with dollar income borrows in dollars: if the dollar falls, income and debt service fall together. Limits: amounts and dates rarely match exactly, the business may change, and moving production for this reason alone is expensive and slow.', ['offsetting flows', 'debt in the income currency', 'imperfect match']],
    ],
    probs: [
      ['Forward or option (4 points)', '1,000 tonnes of copper are needed; 80% is hedged. Forward at 9,000; call with a strike of 9,000 costs 400 per tonne. Total cost at a price of 11,500 and of 7,000?', [
        ['Forward at 11,500', T`$$200\cdot 11{,}500 + 800\cdot 9{,}000 = 9.50\ \text{million}$$`],
        ['Option at 11,500', T`$$2.30 + 800\cdot 9{,}400 = 9.82$$`],
        ['Forward at 7,000', T`$$1.40 + 7.20 = 8.60$$`],
        ['Option at 7,000', T`$$1.40 + 800\cdot 7{,}400 = 7.32$$`]]],
      ['Distress costs (3 points)', 'Firm value 100, debt 60; volatility 35% without and 20% with a hedge (normal distribution). Costs of distress 20, cost of the hedge 0.5. Value of the hedge?', [
        ['Without', T`$$N(-40/35) = N(-1.14) = 12.7\%$$`],
        ['With', T`$$N(-40/20) = N(-2) = 2.3\%$$`],
        ['Value', T`$$(0.127 - 0.023)\cdot 20 - 0.5 = 1.58$$`]]],
      ['Taxes (3 points)', 'Profit is 130 or −50 with equal probability; tax 25%, no refund for losses. Average tax? With a stable profit of 40?', [
        ['Fluctuating', T`$$0.5\cdot 32.5 + 0 = 16.25$$`],
        ['Stable', T`$$10$$`],
        ['Saved', T`$$6.25\ \text{a year}$$`]]],
      ['Netting (2 points)', 'Dollar income 70, purchases 45, debt service 10. Hedging costs 0.8% of volume. Cost if units hedge separately, and centrally?', [
        ['Separately', T`$$125\cdot 0.8\% = 1.0$$`],
        ['Centrally', T`$$15\cdot 0.8\% = 0.12$$`]]],
      ['Cash drain (3 points)', 'A long futures position of 100 million barrels; the price falls by 0.70 a month and each rollover costs 0.20. Credit lines 500 million. When does money run out? Is the hedge wrong?', [
        ['Monthly payment', T`$$100\cdot 0.9 = 90\ \text{million}$$`],
        ['Duration', T`$$500/90 = 5.6\ \Rightarrow\ \text{in the sixth month}$$`],
        ['Assessment', 'The price part of the loss is offset by the gain on delivery contracts, but only over years. The rollover loss is real. The hedge is too large for the liquidity available.']]],
    ],
    mcq: [
      ['Which statement about risk appetite is correct?', ['It should lie below risk capacity.', 'It equals the largest loss the firm can survive.', 'It is set by the traders.', 'It is the risk currently borne.'], 0, 'Capacity is the limit of survival. Whoever wants to use it to the full has no buffer for surprises.'],
      ['In a perfect market without frictions hedging by the firm:', ['does not change firm value', 'always raises firm value', 'always lowers taxes', 'eliminates systematic risk for society'], 0, 'Shareholders could do the same themselves at the same price (Modigliani–Miller). Hedging pays only because of frictions such as taxes or bankruptcy costs.'],
      ['Hedging creates the most value for a firm with:', ['high debt and high costs of financial distress', 'no debt and constant tax rates', 'fully diversified owners and no planning needs', 'very low volatility of cash flows'], 0, 'The closer the abyss, the more a smaller fluctuation is worth. Without debt hardly anything threatens the firm.'],
      ['An exporter with dollar income takes up a dollar loan. This is:', ['a natural hedge', 'a speculative position', 'basis risk', 'a stop-loss'], 0, 'The interest and repayment are paid with dollars that come in anyway. No derivative is needed.'],
      ['A tender will bring dollar income only if it is won. The most suitable hedge is:', ['buying a put option on the dollar', 'selling the dollar forward for the full amount', 'selling a call option on the dollar', 'a long dollar future'], 0, 'If the tender is lost, the option simply expires.'],
      ['The daily settlement of futures causes:', ['funding liquidity risk for the hedger', 'higher counterparty risk than a forward', 'elimination of basis risk', 'a premium to be paid at the start'], 0, 'Losses are due immediately in cash, whereas the gain on the hedged business comes later.'],
      ['Income of 90 million euros, expenditure of 60 million euros at the same date: a US firm should hedge:', ['30 million', '150 million', '90 million', '60 million'], 0, 'Only the net amount is exposed: 90 − 60 = 30. The rest offsets itself.'],
      ['A stop-loss limit mainly suffers from:', ['acting only after the loss has occurred', 'being impossible to calculate', 'ignoring realised losses', 'requiring correlations'], 0, 'It reports what has already gone. A limit on VaR or sensitivity acts beforehand.'],
      ['The central lesson of the Metallgesellschaft case for hedgers is:', ['cash flows of hedge and exposure may arise at different times', 'futures are always unsuitable', 'options are always cheaper', 'credit risk was underestimated'], 0, 'The hedge was sensible in value, but nobody had planned for the cash needed in between.'],
      ['A tax rate of 30%, no refund for losses, profit of 100 or −20 with equal probability. Hedging the average saves on average:', ['3', '30', '12', '0'], 0, '15 against 12.'],
      ['A cyclical firm has some variable-rate debt because:', ['interest rates tend to fall when its profit falls', 'variable rates are always lower', 'it eliminates refinancing risk', 'fixed rates cannot be hedged'], 0, 'In a recession central banks lower rates, so interest costs fall together with profit. This is a natural hedge.'],
      ['Which sentence is an operational expression of risk appetite?', ['“A rise of rates by one point may cost at most 5 million.”', '“We are cautious.”', '“Risk is part of our business.”', '“Losses are to be avoided.”'], 0, 'It states a figure that can be checked and converted into limits. The other sentences permit everything.'],
    ],
    sum: {
      formulas: [['value of hedging', T`$\Delta P\cdot K + \Delta T - C$`, 'less distress and tax minus cost'], ['net exposure', 'income − expenses in a currency', 'before hedging'], ['forward', T`$h F + (1-h)S$`, 'price paid'], ['call option', T`$h(\min(S, K) + c) + (1-h)S$`, 'good side kept']],
      mistakes: [['Doing nothing = no risk.', 'It is a bet on the present price.'], ['The hedge lost money, so it was wrong.', 'Judge it together with the exposure.'], ['Appetite = capacity.', 'A safety distance is needed.'], ['A sold option is a hedge.', 'It brings a premium and unlimited risk.']],
      terms: [['risk capacity', 'survivable loss'], ['natural hedge', 'offsetting income and expenses'], ['static / dynamic hedge', 'once / constantly adjusted'], ['stop-loss', 'close after a given loss'], ['rollover', 'replacing an expiring contract'], ['financial distress', 'difficulty in paying debts']],
      goals: [['Compare risk management strategies', '<a href="#fi-how">Part 3</a>, T4, P1'], ['Risk appetite and decisions', '<a href="#fi-app">Part 1</a>, T2'], ['Hedging operational and financial risks', 'Parts 3 and 4, P4'], ['Risk limits and derivatives', '<a href="#fi-how">Part 3</a>'], ['Advantages, disadvantages and challenges of hedging', 'Parts 2 and 4, T1, T3, P2, P3, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/blocks">The Building Blocks of Risk Management</a>. Next: <a href="#/frm1fd/governance">The Governance of Risk Management</a>.',
    },
    defs: { DP: ['Reduction of the probability of distress', ''], K: ['Costs of financial distress', 'in the option formula: strike price'], DT: ['Tax saved', ''], C: ['Cost of the hedge', ''], h: ['Hedged share', ''], F: ['Forward price', ''], S: ['Later market price', ''], c: ['Option premium', ''] },
    symbols: [[T`\Delta P`, 'DP'], ['K_{distress}', 'K'], ['K', 'K'], [T`\Delta T`, 'DT'], ['C', 'C'], ['h', 'h'], ['F', 'F'], ['S', 'S'], ['c', 'c']],
    terms: [['basis risk', 'Hedge and exposure do not move in exactly the same way.'], ['contango', 'Futures prices above the spot price; rolling a long position costs money.'], ['basis point', 'One hundredth of a percentage point.'], ['over the counter', 'Agreed directly between two parties, not on an exchange.'], ['tender', 'Competition of bidders for a contract.']],
  });
})();
