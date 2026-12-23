/* CAIA Level II · Volatility and Complexity · Crypto Assets: Investing and Trading (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, hist, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizBasis(root) {
    const f = frame(root, 'Cash and carry: buy spot, sell the future', 'One coin at 50,000 on the spot market, future expiring in 3 months. The margin lies on a different exchange.');
    const b = slider(f.ctr, { label: 'Futures price above spot', min: 0, max: 0.12, step: 0.0025, value: 0.02, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Leverage of the futures position', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Change of the coin before expiry', min: -0.6, max: 0.8, step: 0.02, value: 0.16, format: h0 }, upd);
    function upd() {
      const S = 50000, Fu = S * (1 + b.value), mg = Fu / l.value, P1 = S * (1 + m.value), spot = P1 - S, fut = Fu - P1, left = mg + fut, dead = left <= 0.005 * P1, up = (Fu + mg) / 1.005 / S - 1, gain = Fu - S, cap = S + mg;
      f.plot.innerHTML = table(['', 'Euros'], [['Spot leg, unrealised', s0(spot)], ['Futures leg if the price stays there', s0(fut)], ['Both together', s0(spot + fut)], ['Margin deposited', n0(mg)], ['Margin left', dead ? 'used up' : n0(left)]], [dead ? 4 : 2]);
      f.out.innerHTML = `<span>Carry a year: <b>${p1(b.value * 4)}</b></span><span>On the capital tied up: <b>${p1(gain / cap * 4)}</b></span><span>${dead ? '<b>Short leg liquidated:</b> without a top-up the hedge is gone' : 'Hedge intact'}</span><span>Limit of the rise: <b>${h0(up)}</b></span>`;
      explain(f.calc, [
        ['Carry a year:', T`\left(\frac{${F(Fu, 0)}}{50{,}000} - 1\right)\cdot\frac{1}{0.25} = ${P(b.value * 4, 1)}`],
        ['On the capital:', T`\frac{${F(gain, 0)}}{50{,}000 + ${F(mg, 0)}}\cdot 4 = ${P(gain / cap * 4, 1)}`],
        ['The total gain is certain at expiry, whatever the price does. But the gain of the spot leg lies elsewhere, or in a wallet, while the short leg needs money today. So the trade fails from lack of cash, not from being wrong.', null],
      ]);
    }
    upd();
  }

  function vizFund(root) {
    const f = frame(root, 'Funding: what does a leveraged bet cost per day?', 'Long position in a perpetual future at an unchanged price.');
    const r = slider(f.ctr, { label: 'Funding rate per 8 hours', min: -0.0005, max: 0.002, step: 0.00005, value: 0.0001, format: x => (x < 0 ? '−' : '') + (Math.abs(x) * 100).toFixed(3) + '%' }, upd);
    const l = slider(f.ctr, { label: 'Leverage', min: 1, max: 25, step: 1, value: 10, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Holding period (days)', min: 1, max: 180, step: 1, value: 60, format: n0 }, upd);
    function upd() {
      const c = x => l.value * r.value * 3 * x, X = linspace(0, 180, 60), ys = X.map(c), lo = Math.min(0, ...ys), hi = Math.max(0.02, ...ys);
      draw(f.plot, { height: 180, x: { domain: [0, 180], label: 'Days', format: n0 }, y: { domain: [lo * 1.1, Math.min(1.05, hi * 1.1)], label: 'Paid, % of own money', format: p0 }, series: [{ type: 'line', data: X.map((x, i) => [x, Math.min(1.05, ys[i])]), color: C2, width: 3 }, { type: 'points', data: [[d.value, Math.min(1.05, c(d.value))]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>A year, on the position: <b>${h1(r.value * 3 * 365)}</b></span><span>Paid after ${d.value} days: <b>${p1(c(d.value))}</b> of own money</span><span>${r.value > 0 ? 'Longs pay shorts' : r.value < 0 ? 'Shorts pay longs' : 'Nobody pays'}</span>`;
      explain(f.calc, [
        ['A year:', T`${P(r.value, 3)}\cdot 3\cdot 365 = ${P(r.value * 1095, 1)}`],
        ['Of own money:', T`${l.value}\cdot ${P(r.value, 3)}\cdot 3\cdot ${d.value} = ${P(c(d.value), 1)}`],
        ['The rate looks tiny because it is stated for eight hours. For the opposite side it is income: whoever holds the coin and sells the perpetual collects it, as long as it remains positive.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'At which price is a position closed by force?', 'Entry price 100.');
    const l = slider(f.ctr, { label: 'Leverage', min: 1.5, max: 50, step: 0.5, value: 8, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Maintenance margin', min: 0, max: 0.05, step: 0.0025, value: 0.005, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Daily volatility of the coin', min: 0.01, max: 0.1, step: 0.005, value: 0.035, format: p1 }, upd);
    function upd() {
      const L = x => 100 * (1 - 1 / x) / (1 - m.value), S = x => 100 * (1 + 1 / x) / (1 + m.value), X = linspace(1.5, 50, 120), dl = 1 - L(l.value) / 100;
      draw(f.plot, { height: 210, x: { domain: [1.5, 50], label: 'Leverage', format: n0 }, y: { domain: [30, 170], label: 'Liquidation price', format: n0 }, legend: [{ label: 'long', color: C2 }, { label: 'short', color: C4 }], series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: X.map(x => [x, L(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, S(x)]), color: C4, width: 3 }, { type: 'points', data: [[l.value, L(l.value)]], color: C2, r: 7 }, { type: 'points', data: [[l.value, S(l.value)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Long: <b>${n1(L(l.value))}</b> (fall of ${p1(dl)})</span><span>Short: <b>${n1(S(l.value))}</b> (rise of ${p1(S(l.value) / 100 - 1)})</span><span>The fall equals <b>${n1(dl / v.value)}</b> daily volatilities</span>`;
      explain(f.calc, [
        ['Long:', T`100\cdot\frac{1 - 1/${F(l.value, 1)}}{1 - ${F(m.value, 4)}} = ${F(L(l.value), 1)}`],
        ['Short:', T`100\cdot\frac{1 + 1/${F(l.value, 1)}}{1 + ${F(m.value, 4)}} = ${F(S(l.value), 1)}`],
        ['The market is open around the clock, also at three o’clock on a Sunday night, and nobody phones. An opinion that is right in the long term is useless if an ordinary fluctuation ends the position beforehand.', null],
      ]);
    }
    upd();
  }

  function vizSpiral(root) {
    const f = frame(root, 'Liquidation spiral', 'A fall forces positions to be sold, the sales deepen the fall.');
    const s = slider(f.ctr, { label: 'Initial fall', min: 0.01, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const o = slider(f.ctr, { label: 'Leveraged long positions, % of daily volume', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Average leverage', min: 2, max: 25, step: 1, value: 10, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Price effect of selling a full day’s volume', min: 0.05, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const G = d => 1 - Math.exp(-((d * l.value) ** 2) * 0.7), D = [s.value]; for (let i = 0; i < 14; i++) D.push(Math.min(0.95, s.value + k.value * o.value * G(D[i])));
      const end = D[14];
      draw(f.plot, { height: 190, x: { domain: [0, 14], label: 'Round', format: n0 }, y: { domain: [0, 105], label: 'Price', format: n0 }, series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: [[0, 100], ...D.slice(0, 14).map((d, i) => [i + 1, 100 * (1 - d)])], color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Initial fall: ${p0(s.value)}</span><span>Final fall: <b>${p1(end)}</b></span><span>Amplification: <b>${n1(end / s.value)}</b> times</span><span>Positions closed by force: <b>${p0(G(end))}</b></span>`;
      explain(f.calc, [
        ['Every round:', T`\text{fall} = ${P(s.value, 0)} + ${P(k.value, 0)}\cdot ${P(o.value, 0)}\cdot(\text{share liquidated})`],
        ['At the end:', T`${P(s.value, 0)} + ${P(k.value * o.value, 0)}\cdot ${P(G(end), 0)} = ${P(end, 1)}`],
        ['The model is simplified, but shows why extreme movements occur without extreme news. Watch how a small change of leverage turns a mild fall into a crash. Before taking a position look at the total open leverage of others, not only your own.', null],
      ]);
    }
    upd();
  }

  function vizLend(root) {
    const f = frame(root, 'Interest without a banker', 'A lending protocol sets rates by utilisation: the share of deposits lent out.');
    const u = slider(f.ctr, { label: 'Utilisation', min: 0, max: 1, step: 0.01, value: 0.7, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Target utilisation (kink)', min: 0.5, max: 0.95, step: 0.05, value: 0.8, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Borrowing rate at the kink', min: 0.01, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const B = x => (x <= k.value ? a.value * x / k.value : a.value + 0.6 * (x - k.value) / (1 - k.value)), S = x => B(x) * x * 0.9, X = linspace(0, 1, 120);
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Utilisation', format: p0 }, y: { domain: [0, (a.value + 0.6) * 1.05], label: 'Interest a year', format: p0 }, legend: [{ label: 'borrowers pay', color: C2 }, { label: 'depositors receive', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, B(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, S(x)]), color: C1, width: 3 }, { type: 'points', data: [[u.value, B(u.value)]], color: C2, r: 6 }, { type: 'points', data: [[u.value, S(u.value)]], color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Borrowers: <b>${p1(B(u.value))}</b></span><span>Depositors: <b>${p1(S(u.value))}</b></span><span>Can be withdrawn at once: <b>${p0(1 - u.value)}</b> of deposits</span>`;
      explain(f.calc, [
        ['Depositors:', T`${P(B(u.value), 1)}\cdot ${P(u.value, 0)}\cdot(1 - 10\%) = ${P(S(u.value), 1)}`],
        ['Beyond the kink interest leaps upwards, so that borrowers repay and depositors can withdraw. High interest is therefore a warning: at the moment it is hardly possible to get out.', null],
      ]);
    }
    upd();
  }

  function vizIl(root) {
    const f = frame(root, 'Providing liquidity: fees against divergence', 'Half coin, half stablecoin in an automated market maker of the type x · y = k.');
    const p = slider(f.ctr, { label: 'Price of the coin compared with the start', min: 0.1, max: 5, step: 0.05, value: 2, format: x => n2(x) + ' ×' }, upd);
    const c = slider(f.ctr, { label: 'Fees earned over the period', min: 0, max: 0.4, step: 0.01, value: 0.04, format: p0 }, upd);
    function upd() {
      const I = k => 2 * Math.sqrt(k) / (1 + k) - 1, X = linspace(0.1, 5, 120), H = k => (1 + k) / 2 - 1, q = Math.sqrt(p.value) * (1 + c.value) - 1;
      draw(f.plot, { height: 200, x: { domain: [0, 5], label: 'Price as a multiple of the start', format: n0 }, y: { domain: [-0.5, Math.max(0.1, c.value + 0.05)], label: 'Compared with simply holding', format: p0 }, legend: [{ label: 'without fees', color: C2 }, { label: 'with fees', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(k => [k, I(k)]), color: C2, width: 2.4, dash: true }, { type: 'line', data: X.map(k => [k, (1 + I(k)) * (1 + c.value) - 1]), color: C1, width: 3 }, { type: 'points', data: [[p.value, (1 + I(p.value)) * (1 + c.value) - 1]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Holding: <b>${h1(H(p.value))}</b></span><span>In the pool, with fees: <b>${h1(q)}</b></span><span>Divergence loss: <b>${p1(I(p.value))}</b></span>`;
      explain(f.calc, [
        ['Divergence loss:', T`\frac{2\sqrt{${F(p.value, 2)}}}{1 + ${F(p.value, 2)}} - 1 = ${P(I(p.value), 1)}`],
        ['The pool constantly sells what rises and buys what falls. It is thus short volatility: fees are the option premium, divergence is the claim. The loss is called “impermanent” because it disappears if the price returns; if it does not, it is permanent.', null],
      ]);
    }
    upd();
  }

  function vizYield(root) {
    const f = frame(root, 'A yield of 40%, but in what?', 'A project pays its depositors in newly issued tokens of its own.');
    const a = slider(f.ctr, { label: 'Advertised yearly yield, in own tokens', min: 0, max: 2, step: 0.05, value: 0.4, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Growth of token supply in the year', min: 0, max: 3, step: 0.05, value: 0.6, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Growth of the project’s total value', min: -0.8, max: 1, step: 0.05, value: 0, format: h0 }, upd);
    function upd() {
      const p = (1 + g.value) / (1 + e.value) - 1, R = (1 + a.value) * (1 + p) - 1, m = 1.1 * Math.max(a.value, Math.abs(p), Math.abs(R), 0.1), b = (l, v, c) => ({ label: l, off: v < 0 ? 50 + 50 * v / m : 50, w: 50 * Math.abs(v) / m, color: c, text: h0(v) });
      f.plot.innerHTML = bars([b('Advertised', a.value, MUTED), b('Token price', p, C2), b('Actual result', R, C1)]);
      f.out.innerHTML = `<span>Actual result, if the deposit itself is the token: <b>${h1(R)}</b></span><span>Without participating: <b>${h1(p)}</b></span>`;
      explain(f.calc, [
        ['Token price:', T`\frac{1 + ${pr(g.value, 2)}}{1 + ${F(e.value, 2)}} - 1 = ${P(p, 1)}`],
        ['Result:', T`(1 + ${F(a.value, 2)})\cdot ${F(1 + p, 3)} - 1 = ${P(R, 1)}`],
        ['A yield is only genuine if someone outside pays for it: a borrower interest, a trader fees. Newly printed tokens merely distribute value from those who do not take part to those who do.', null],
      ]);
    }
    upd();
  }

  function vizTrend(root) {
    const f = frame(root, 'Trend following on a restless market', 'Simulated coin over three years; the strategy is invested when the price is above its moving average.');
    const n = slider(f.ctr, { label: 'Length of the average (days)', min: 10, max: 200, step: 10, value: 60, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Yearly volatility', min: 0.3, max: 1.2, step: 0.05, value: 0.7, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost per switch', min: 0, max: 0.02, step: 0.001, value: 0.003, format: p1 }, upd);
    let seed = 7; button(f, 'New path', () => { seed++; upd(); });
    function upd() {
      const R = rng(9000 + seed), S = [100]; let mu = 0; const sd = v.value / Math.sqrt(365); for (let t = 1; t <= 1095; t++) { if (t % 90 === 1) mu = normal(R) * v.value * 0.6 / 365 * 1.6; S.push(S[t - 1] * Math.exp(mu + sd * normal(R))); }
      let W = 100, on = 0, sum = 0, sw = 0; const w = []; for (let t = 0; t <= 1095; t++) { if (t > 0 && on) W *= S[t] / S[t - 1]; sum += S[t]; if (t >= n.value) sum -= S[t - n.value]; const sig = t >= n.value && S[t] > sum / n.value ? 1 : 0; if (sig !== on) { W *= 1 - c.value; on = sig; sw++; } w.push(W); }
      const dd = Y => { let h = 0, m = 0; for (const y of Y) { h = Math.max(h, y); m = Math.max(m, 1 - y / h); } return m; }, th = Y => Y.map((y, t) => [t, y]).filter((_, t) => t % 7 === 0), mx = Math.max(...S, ...w);
      draw(f.plot, { height: 220, x: { domain: [0, 1095], label: 'Day', format: n0 }, y: { domain: [0, mx * 1.05], label: 'Value', format: n0 }, legend: [{ label: 'holding', color: MUTED }, { label: 'trend following', color: C1 }], series: [{ type: 'line', data: th(S), color: MUTED, width: 2 }, { type: 'line', data: th(w), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Holding: <b>${h0(S[1095] / 100 - 1)}</b>, largest loss from a peak ${p0(dd(S))}</span><span>Trend: <b>${h0(W / 100 - 1)}</b>, largest loss ${p0(dd(w))}</span><span>Switches: <b>${sw}</b></span>`;
      explain(f.calc, [
        ['Costs of switching:', T`1 - (1 - ${F(c.value, 3)})^{${sw}} = ${P(1 - (1 - c.value) ** sw, 1)}`],
        ['The rule exits during long falls and usually reduces the largest loss. The price is false signals in sideways markets, each with a small loss plus costs. This path contains trends by construction; whether real markets do is an open question. Try several paths before you believe in one.', null],
      ]);
    }
    upd();
  }

  function vizTok(root) {
    const f = frame(root, 'Tokens yet to come', 'Only part of all tokens is in circulation. What happens when the rest is released?');
    const p = slider(f.ctr, { label: 'Price today', min: 0.5, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'In circulation (million of 1,000 million)', min: 50, max: 1000, step: 10, value: 150, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Released next year (million)', min: 0, max: 950, step: 10, value: 200, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Growth in demand (market value)', min: -0.5, max: 3, step: 0.1, value: 0.5, format: h0 }, upd);
    function upd() {
      const rel = Math.min(u.value, 1000 - c.value), M = p.value * c.value, D = p.value * 1000, q = M * (1 + g.value) / (c.value + rel);
      f.plot.innerHTML = bars([{ label: 'Market value today', off: 0, w: 100 * M / D, color: C1, text: n0(M) + ' million' }, { label: 'Fully diluted value', off: 0, w: 100, color: MUTED, text: n0(D) + ' million' }]);
      f.out.innerHTML = `<span>Price in one year: <b>${n2(q)}</b> (${h0(q / p.value - 1)})</span><span>Growth needed for an unchanged price: <b>${h0(rel / c.value)}</b></span>`;
      explain(f.calc, [
        ['Price in one year:', T`\frac{${F(M, 0)}\cdot ${F(1 + g.value, 1)}}{${c.value} + ${rel}} = ${F(q, 2)}`],
        ['Two figures for the same project: the small one looks cheap, the large one counts what founders and early investors may still sell. The release calendar is public; ignoring it is the most frequent beginner’s mistake.', null],
      ]);
    }
    upd();
  }

  function vizWash(root) {
    const f = frame(root, 'Reported volume and genuine volume', 'How long does it take to sell a position without moving the market?');
    const v = slider(f.ctr, { label: 'Reported daily volume (million)', min: 5, max: 500, step: 5, value: 80, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Share of wash trades', min: 0, max: 0.95, step: 0.025, value: 0.775, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Position to be sold (million)', min: 1, max: 100, step: 1, value: 12, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Own share of volume', min: 0.01, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const g = v.value * (1 - w.value), a = q.value / (v.value * s.value), b = q.value / (g * s.value);
      f.plot.innerHTML = bars([{ label: 'Reported', off: 0, w: 100, color: MUTED, text: n1(v.value) }, { label: 'Genuine', off: 0, w: 100 * (1 - w.value), color: C1, text: n1(g) }]);
      f.out.innerHTML = `<span>Exit as planned: <b>${n1(a)}</b> days</span><span>Actually: <b>${n1(b)}</b> days</span><span>Allowed per day: ${n2(g * s.value)} instead of ${n2(v.value * s.value)} million</span>`;
      explain(f.calc, [
        ['Genuine:', T`${v.value}\cdot(1 - ${F(w.value, 3)}) = ${F(g, 1)}\ \text{million}`],
        ['Days:', T`\frac{${q.value}}{${F(g, 1)}\cdot ${P(s.value, 0)}} = ${F(b, 1)}`],
        ['A study of 29 exchanges (Cong, Li, Tang and Yang, data from 2019) estimated wash trades at more than 70% of volume on average on unregulated exchanges; regulated ones passed the statistical tests. Therefore measure liquidity by regulated markets and by the depth of the order book.', null],
      ]);
    }
    upd();
  }

  function vizBen(root) {
    const f = frame(root, 'First digits as a lie detector', 'Genuine trade sizes extend over several orders of magnitude; then small first digits are more frequent.');
    const n = slider(f.ctr, { label: 'Trades examined', min: 200, max: 5000, step: 100, value: 1500, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Share of invented trades', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const R = rng(77), K = Array(9).fill(0); for (let i = 0; i < n.value; i++) { let x = R() < w.value ? 1 + 9 * R() : Math.exp(2.3 * normal(R)); while (x < 1) x *= 10; while (x >= 10) x /= 10; K[Math.floor(x) - 1]++; }
      const B = K.map((_, i) => Math.log10(1 + 1 / (i + 1))), chi = K.reduce((u, k, i) => u + (k - n.value * B[i]) ** 2 / (n.value * B[i]), 0), z = (K[0] / n.value - B[0]) / Math.sqrt(B[0] * (1 - B[0]) / n.value);
      draw(f.plot, { height: 200, x: { domain: [0.5, 9.5], label: 'First digit of the trade size', format: n0 }, y: { domain: [0, 0.35], label: 'Share', format: p0 }, legend: [{ label: 'observed', color: C1 }, { label: 'Benford', color: C2 }], series: [...K.map((k, i) => ({ type: 'line', data: [[i + 1, 0], [i + 1, k / n.value]], color: C1, width: 14 })), { type: 'line', data: B.map((b, i) => [i + 1, b]), color: C2, width: 2.4 }, { type: 'points', data: B.map((b, i) => [i + 1, b]), color: C2, r: 4 }] });
      f.out.innerHTML = `<span>Share of ones: <b>${p1(K[0] / n.value)}</b> instead of 30.1%, z = <b>${s1(z)}</b></span><span>Chi-square: <b>${n1(chi)}</b> (limit 15.5)</span><span>${chi > 15.5 ? '<b>Suspicious</b>' : 'Inconspicuous'}</span>`;
      explain(f.calc, [
        ['Expected share of digit d:', T`\log_{10}\!\left(1 + \frac1d\right),\ \text{for } 1:\ 30.1\%`],
        ['Deviation of the ones:', T`z = \frac{${P(K[0] / n.value, 1)} - 30.1\%}{\sqrt{0.301\cdot 0.699/${n.value}}} = ${F(z, 1)}`],
        ['A conspicuous result is a suspicion, not proof: if a market usually trades in fixed lot sizes, honest trades also deviate. And a careful forger knows Benford’s law.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which form of manipulation?', 'Name the pattern.', [
    ['An exchange has two of its own accounts trade with each other all night long.', 0, 'Part 4', 'The trades happen, but without a change of owner.'],
    ['Large sell orders appear and vanish within milliseconds, before anyone can hit them.', 1, 'Part 4', 'Spoofing: false orders, not false trades.'],
    ['A chat group buys an unknown token at 8 p.m. sharp; the organisers sell at 8:03.', 2, 'Part 4', ''],
    ['The founders withdraw the entire counter-currency from the pool; the token can no longer be sold.', 3, 'Part 4', ''],
    ['A block producer places its own purchase before a customer’s large order and its sale after it.', 4, 'Part 4', 'Sandwich attack, a form of MEV.'],
    ['A new token shows daily volume twenty times its market value with only 60 users.', 0, 'Part 4', ''],
  ], ['Wash trading', 'Spoofing', 'Pump and dump', 'Rug pull', 'Front running (MEV)']);

  function vizStress(root) {
    const f = frame(root, 'Stress test of a crypto book', 'Portfolio of 100 million: coins, basis trades, stablecoin lending, cash at a bank.');
    const a = slider(f.ctr, { label: 'Coins held directly (million)', min: 0, max: 60, step: 5, value: 30, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Basis trades (million)', min: 0, max: 40, step: 5, value: 30, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Stablecoins lent (million)', min: 0, max: 40, step: 5, value: 20, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Share of coins and basis trades on the failing exchange', min: 0, max: 1, step: 0.05, value: 0.35, format: p0 }, upd);
    function upd() {
      const cash = Math.max(0, 100 - a.value - b.value - c.value), T0 = a.value + b.value + c.value + cash, s = [['Coins −50% in one week', a.value * 0.5, C1], ['Stablecoin falls to 0.88', c.value * 0.12, C4], ['Exchange fails, 30% is recovered', (a.value + b.value) * x.value * 0.7, C2]], all = a.value * 0.5 + c.value * 0.12 + (a.value * 0.5 + b.value) * x.value * 0.7, m = Math.max(all, 1);
      f.plot.innerHTML = bars([...s.map(q => ({ label: q[0], off: 0, w: 100 * q[1] / m, color: q[2], text: n1(q[1]) })), { label: 'All together', off: 0, w: 100 * all / m, color: C5 || C2, text: n1(all) }]);
      f.out.innerHTML = `<span>Portfolio: <b>${n0(T0)}</b> million, cash at the bank ${n0(cash)}</span><span>Combined loss: <b>${p0(all / T0)}</b></span>`;
      explain(f.calc, [
        ['Failure of the exchange alone:', T`(${a.value} + ${b.value})\cdot ${P(x.value, 0)}\cdot(1 - 30\%) = ${F(s[2][1], 1)}\ \text{million}`],
        ['The basis trade is “market neutral” and yet loses here: not through the price, but through the place where it is held. These events also occur together: in 2022 a price crash, the collapse of a stablecoin and the failure of a large exchange happened within one year.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2vc/crypto', level: 'C2',
    kicker: 'CAIA Level II · Volatility and Complexity · New chapter',
    title: 'Crypto Assets: Investing and Trading',
    lead: 'The question here is no longer whether crypto belongs in a portfolio but how professionals trade it: with futures that never expire, with interest that nobody pays, and on exchanges whose volume is partly invented. Whoever wants to earn here must first know who is on the other side.',
    tex: T`P_{liq} = P_0\,\frac{1 - \htmlClass{c-beta}{1/\ell}}{1 - \htmlClass{c-prem}{mm}}`,
    legend: [['c-beta', 'own money per unit'], ['c-prem', 'maintenance margin']],
    story: [
      ['ct-basis', '<path d="M12 48 C40 44 70 38 108 34" stroke="currentColor" stroke-width="5" fill="none"/><path d="M12 14 C40 20 74 28 108 34" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Spot, futures, basis', 'Two prices, one maturity'],
      ['ct-defi', '<circle cx="60" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="4"/><path d="M38 32 C48 20 54 20 60 32 S76 44 82 32" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'DeFi yields', 'Who pays the interest?'],
      ['ct-strat', '<path d="M10 50 L30 34 L44 42 L66 18 L82 28 L110 8" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 46 C50 42 80 28 110 18" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Trading strategies', 'Style and substance'],
      ['ct-risk', '<path d="M60 8 L108 56 H12 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 26 V40" stroke="var(--hero-accent)" stroke-width="6"/><circle cx="60" cy="49" r="3.5" fill="var(--hero-accent)"/>', 'Risk', 'Manipulation, custody, size'],
    ],
    secs: [
      ['ct-theory', '0. Theory', 'Why are there such large premiums here?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Spot market</b><p>Purchase with immediate delivery of the coin.</p></div>
<div><b>Basis</b><p>Futures price minus spot price.</p></div>
<div><b>Perpetual future</b><p>Futures contract without expiry, tied to the spot price by a funding payment.</p></div>
<div><b>Initial and maintenance margin</b><p>Collateral for opening, and the minimum for keeping a position.</p></div>
<div><b>Liquidation</b><p>The exchange closes the position automatically when margin runs out.</p></div>
<div><b>Stablecoin</b><p>Token intended to be worth one unit of a currency.</p></div>
<div><b>DeFi</b><p>Decentralised finance: lending, trading and derivatives through programs on a blockchain.</p></div>
<div><b>Tokenomics</b><p>Rules on supply, distribution and rights of a token.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Robert Shiller proposed futures without expiry as early as 1993, for assets such as houses and incomes that are hard to trade themselves. Nobody used them on a large scale until crypto exchanges adopted the idea in the 2010s; today perpetuals are the most traded instrument there. Regulated futures on bitcoin have existed in Chicago since December 2017. The basis trade itself is much older: grain merchants bought wheat, stored it and sold it forward. Only the warehouse has changed. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: every premium is a price for something</h3>
<table class="t"><thead><tr><th>Income</th><th>Who pays it?</th><th>For what?</th></tr></thead><tbody>
<tr><td>basis, funding</td><td>leveraged buyers</td><td>for lending balance sheet and bearing exchange risk</td></tr>
<tr><td>interest in DeFi</td><td>borrowers, mostly for more leverage</td><td>for liquidity and the risk of the program</td></tr>
<tr><td>trading fees in pools</td><td>traders</td><td>for bearing divergence losses</td></tr>
<tr><td>staking</td><td>all holders through new coins, and users through fees</td><td>for securing the network</td></tr>
<tr><td>own tokens as “yield”</td><td>later buyers</td><td>for nothing: redistribution</td></tr>
</tbody></table>
<p>If you do not know who pays a yield, you are probably paying it yourself. The basics of blockchains are in <a href="#/caia1da/ledger">Digital Assets and Ledgers</a>, the role in a portfolio in <a href="#/caia1da/crypto">Allocating to Crypto Assets</a>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Both legs of an arbitrage survive.</b> If an exchange fails or blocks withdrawals, only one leg remains, and the “riskless” trade becomes an open bet.</p>
<p><b>2. Arbitrage capital is available.</b> In fact many banks may not participate, and capital is needed in two places. Therefore the basis can remain large for months.</p>
<p><b>3. The programs do what they should.</b> A bug in the contract or a false price source is enough to empty a pool, irrevocably.</p>
<p><b>4. Reported data are correct.</b> Volume, number of users and market value are often stated by those who profit from high figures.</p>
</div>`],
      ['ct-basis', '1. Spot, futures, basis', 'The arbitrage of the crypto world', T`
<h3>The basis trade</h3>
<deal carry>
<div class="fgrid"><div class="fcard"><span class="flabel">Carry a year</span>$$\left(\frac{F}{S} - 1\right)\frac1T$$</div><div class="fcard"><span class="flabel">Fair futures price</span>$$F = S(1 + r)^T$$</div></div>
<viz vizBasis>
<p>A study by the Bank for International Settlements found an average carry of more than 10% a year, with peaks above 40%, far more than in other markets. Two causes: many small investors want leverage on rising prices, and <b>few arbitrageurs</b> can supply it. High carry was often followed by price crashes, because it reveals how much leverage is in the market.</p>
<h3>Perpetual futures</h3>
<p>Without expiry nothing would bind the futures price to spot. Therefore the two sides pay each other, usually every eight hours: if the perpetual is above spot, <b>longs pay shorts</b>, and vice versa. This attracts sellers until the gap narrows.</p>
<viz vizFund>
<h3>Liquidation price</h3>
<p>Someone who buys at $P_0$ with leverage $\ell$ puts in $P_0/\ell$. At price $P$ there remains $P_0/\ell + (P - P_0)$. Liquidation occurs once this equals the maintenance margin $mm\cdot P$:</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Long</span>$$P_{liq} = P_0\,\frac{1 - 1/\ell}{1 - mm}$$</div><div class="fcard"><span class="flabel">Short</span>$$P_{liq} = P_0\,\frac{1 + 1/\ell}{1 + mm}$$</div></div>
<viz vizLiq>
<viz vizSpiral>`],
      ['ct-defi', '2. DeFi yields', 'Four sources of return and one illusion', T`
<table class="t"><thead><tr><th>Activity</th><th>Source of income</th><th>Main risk</th></tr></thead><tbody>
<tr><td><b>Staking</b></td><td>new coins and fees</td><td>price of the coin, penalties (slashing), lock-up</td></tr>
<tr><td><b>Lending</b></td><td>interest from overcollateralised borrowers</td><td>program errors, liquidity at high utilisation, bad collateral</td></tr>
<tr><td><b>Providing liquidity</b></td><td>trading fees</td><td>divergence loss</td></tr>
<tr><td><b>Basis via protocols</b></td><td>funding payments</td><td>funding turns negative, exchange fails</td></tr>
<tr><td><b>Yield farming</b></td><td>additional tokens of the project</td><td>dilution and collapse of the token</td></tr>
</tbody></table>
<h3>Lending</h3>
<viz vizLend>
<h3>Automated market maker</h3>
<p>A pool contains two assets and keeps the product of their quantities constant, $x\cdot y = k$. Anyone may exchange against it for a fee, and anyone may contribute.</p>
<viz vizIl>
<h3>Printed yields</h3>
<viz vizYield>
<p>A comparison with reality helps: if riskless paper yields 4% and a stablecoin deposit 5%, then one point is the reward for program, stablecoin and exchange risk together. If 20% are offered, ask first who needs the money that urgently, then whether they exist.</p>`],
      ['ct-strat', '3. Trading strategies', 'What suits an institution?', T`
<table class="t"><thead><tr><th>Style</th><th>Idea</th><th>Suitable for institutions?</th></tr></thead><tbody>
<tr><td><b>Passive</b></td><td>hold the largest coins, rebalance</td><td>yes, with a small share</td></tr>
<tr><td><b>Trend following</b></td><td>rules based on prices</td><td>yes, with strict cost control</td></tr>
<tr><td><b>Market neutral, arbitrage</b></td><td>basis, funding, price differences between exchanges</td><td>yes, if exchange risk is limited</td></tr>
<tr><td><b>Fundamental</b></td><td>fees, users, token supply</td><td>partly; valuation is uncertain</td></tr>
<tr><td><b>Venture</b></td><td>early stage of projects and firms</td><td>yes, as venture capital</td></tr>
<tr><td><b>Airdrops, copying large wallets, narratives, new listings</b></td><td>be faster than the crowd</td><td>no: speculation, rarely scalable</td></tr>
</tbody></table>
<viz vizTrend>
<h3>What moves prices?</h3>
<ul>
<li><b>Factors of the crypto market itself:</b> overall market, size, momentum, as with stocks.</li>
<li><b>Economy:</b> US dollar, real interest rates, global liquidity. Coins have behaved mostly like very risky technology stocks, not like digital gold.</li>
<li><b>Politics and regulation:</b> bans, admission of funds, sanctions.</li>
</ul>
<h3>Tokenomics as due diligence</h3>
<viz vizTok>
<p>Checklist: Can the token be sold freely at all? May the owner change the contract or create new tokens? How much do the ten largest wallets hold? Has the code been audited, and by whom? Is the liquidity of the pool locked? Has the founder a past? <b>One bad answer suffices for exclusion.</b></p>`],
      ['ct-risk', '4. Risk', 'Manipulation, custody and size', T`
<h3>Market manipulation</h3>
<table class="t"><thead><tr><th>Method</th><th>How</th><th>Sign</th></tr></thead><tbody>
<tr><td><b>Wash trading</b></td><td>trading with oneself</td><td>volume too high in relation to users and order book, unnatural digits</td></tr>
<tr><td><b>Pump and dump</b></td><td>coordinated purchases, then sale to latecomers</td><td>sudden volume in tiny tokens</td></tr>
<tr><td><b>Spoofing</b></td><td>large orders without the intention of executing them</td><td>very high cancellation rate</td></tr>
<tr><td><b>Oracle manipulation</b></td><td>moving the price source of a protocol in a thin market</td><td>only one source, low liquidity</td></tr>
<tr><td><b>Front running, MEV</b></td><td>block producers arrange the order of transactions in their favour</td><td>execution systematically worse than displayed</td></tr>
<tr><td><b>Rug pull</b></td><td>developers withdraw liquidity</td><td>liquidity not locked, anonymous team</td></tr>
<tr><td><b>Insider listing</b></td><td>purchase before the announcement of a listing</td><td>wallet movements before the news</td></tr>
</tbody></table>
<viz vizCase>
<viz vizWash>
<viz vizBen>
<h3>Risk management</h3>
<table class="t"><thead><tr><th>Risk</th><th>Measure</th></tr></thead><tbody>
<tr><td>price</td><td>size by risk contribution, not by conviction; low leverage</td></tr>
<tr><td>margin</td><td>cash reserve on the exchange, automatic transfers, 24-hour monitoring</td></tr>
<tr><td>exchange and custodian</td><td>limit per place, separate custody, daily withdrawal of profits</td></tr>
<tr><td>stablecoin</td><td>several issuers, reserves examined, plan in case of a break of the peg</td></tr>
<tr><td>program</td><td>audited protocols with a long history, limits, waiting periods</td></tr>
<tr><td>law and tax</td><td>permitted instruments only, records of each transaction</td></tr>
</tbody></table>
<viz vizStress>`],
      ['ct-prac', 'In practice', 'How a fund sets up a basis trade', T`
<ol class="steps">
<li><b>Permission</b><span class="who">legal, investors</span><p>Does the mandate allow derivatives and direct custody? Otherwise only listed funds and regulated futures.</p></li>
<li><b>Choose places</b><span class="who">operational due diligence</span><p>At least two exchanges and an independent custodian; check licence, segregation, insurance, history.</p></li>
<li><b>Calculate</b><span class="who">trader</span><p>Carry minus trading fees, financing, custody, and minus a deduction for the probability of an exchange failure.</p></li>
<li><b>Size</b><span class="who">risk manager</span><p>The loss upon failure of a single exchange may not exceed 1% of the fund.</p></li>
<li><b>Execution</b><span class="who">trader, minutes</span><p>Both legs simultaneously and in portions. An open leg for ten minutes may cost the profit of a month.</p></li>
<li><b>Margin</b><span class="who">operations, around the clock</span><p>Leverage of the short leg at most three times; automatic top-up after a rise of 10%.</p></li>
<li><b>Monitoring</b><span class="who">risk manager</span><p>Funding rates, open interest, withdrawals from exchanges, stablecoin prices.</p></li>
<li><b>Exit</b><span class="who">trader</span><p>At expiry both legs disappear by themselves. Before that, close if the basis is almost zero: then no premium is left for the risk.</p></li>
</ol>`],
    ],
    deals: {
      carry: { w: 740, h: 270, aria: 'Basis trade', nodes: { F: { x: 110, y: 135, label: 'Fund', sub: 'market neutral', kind: 'me', w: 130 }, S: { x: 600, y: 65, label: 'Spot exchange', sub: 'coin goes to the custodian', kind: 'mkt', w: 190 }, D: { x: 600, y: 205, label: 'Derivatives exchange', sub: 'margin remains there', kind: 'bank', w: 190 } }, edges: [{ from: 'F', to: 'S', label: 'buys the coin', color: 'c1' }, { from: 'F', to: 'D', label: 'sells the future, posts margin', color: 'c2' }], notes: [], caption: 'If the price rises, profits arise at the top and margin calls at the bottom. The connection between them is the fund’s own cash.' },
    },
    viz: { vizBasis, vizFund, vizLiq, vizSpiral, vizLend, vizIl, vizYield, vizTrend, vizTok, vizWash, vizBen, vizCase, vizStress },
    qa: [
      ['Why is the crypto cash-and-carry trade not free of risk?', 'First, the two legs are in different places: if the price rises, the short leg demands margin although the position as a whole does not lose. Second, an exchange or custodian may fail, so that only one leg remains. Third, if one must close before expiry, the basis may just then be wider. The high carry is the price of these risks and of scarce arbitrage capital.', ['margin', 'counterparty', 'early closing']],
      ['Explain how the funding rate keeps the price of a perpetual future close to spot.', 'A perpetual has no expiry at which prices converge. Instead, one side pays the other at short intervals. If the perpetual is more expensive than spot, longs pay shorts. Holding longs becomes expensive and shorts attractive; arbitrageurs buy spot and sell the perpetual until the gap narrows. If the perpetual is cheaper, payments go in the opposite direction.', ['no expiry', 'longs pay shorts', 'incentive']],
      ['A protocol advertises a 60% yield. How do you examine it?', 'Ask for the source. Genuine sources are interest from borrowers, trading fees or funding. If the yield consists of newly issued own tokens, their price falls through dilution, and the real return is much lower or negative. Then examine whether divergence losses, program errors, lock-ups or an unsafe stablecoin are being compensated, and compare with the riskless rate.', ['source', 'dilution', 'risks compensated']],
      ['How does wash trading affect an institutional investor?', 'It overstates liquidity. The investor takes too large a position, underestimates the time needed for exit and gets poor execution. Therefore volume should be measured on regulated exchanges or adjusted statistically, position size tied to a small share of genuine volume, and order book depth in stress taken into account.', ['overstated liquidity', 'position size', 'regulated venues']],
      ['Describe the liquidation spiral and its consequence for the distribution of returns.', 'A fall in price exhausts the margin of leveraged positions; exchanges sell them automatically, which depresses the price further and triggers the next liquidations. Amplification depends on the volume of leverage and on market depth. Therefore extreme losses are more frequent than news would suggest: the distribution has fat tails.', ['forced sale', 'feedback', 'fat tails']],
    ],
    probs: [
      ['Basis trade (4 points)', 'Spot 50,000, future 51,000, three months, leverage 5 on the future. Carry a year? Return on capital tied up, annualised? The price rises to 58,000: how much margin is left?', [
        ['Carry', T`$$2\%\cdot 4 = 8\%$$`],
        ['Capital', T`$$50{,}000 + 10{,}200 = 60{,}200;\ \frac{1{,}000}{60{,}200}\cdot 4 = 6.6\%$$`],
        ['Margin', T`$$10{,}200 - 7{,}000 = 3{,}200$$`],
        ['Interpretation', '69% of the margin has been used up, although the trade earns exactly the planned amount.']]],
      ['Funding (3 points)', '0.01% per eight hours, leverage 10, 60 days. Yearly rate? Cost in percent of own money?', [
        ['A year', T`$$0.01\%\cdot 3\cdot 365 = 10.95\%$$`],
        ['Own money', T`$$10\cdot 0.01\%\cdot 180 = 18\%$$`]]],
      ['Liquidation (4 points)', 'Entry at 100, leverage 8, maintenance margin 0.5%. Liquidation price of a long and a short position?', [
        ['Long', T`$$100\cdot\frac{1 - 0.125}{0.995} = 87.9$$`],
        ['Short', T`$$100\cdot\frac{1 + 0.125}{1.005} = 111.9$$`],
        ['Interpretation', 'With 3.5% daily volatility both are within a few days’ range.']]],
      ['Providing liquidity (4 points)', 'Half coin, half stablecoin. The coin doubles. Return on holding, value of the pool without fees, divergence loss? How high must fees be to compensate?', [
        ['Holding', T`$$(1 + 2)/2 = 1.5\ \Rightarrow\ +50\%$$`],
        ['Pool', T`$$\sqrt2 = 1.414\ \Rightarrow\ +41.4\%$$`],
        ['Divergence', T`$$1.414/1.5 - 1 = -5.7\%$$`],
        ['Fees', T`$$1.5/1.414 - 1 = 6.1\%$$`]]],
      ['Genuine volume (3 points)', 'Reported daily volume 80 million, 77.5% wash trades. Position of 12 million, at most 5% of genuine volume a day. Days until exit, compared with the calculation based on reported volume?', [
        ['Genuine', T`$$80\cdot 0.225 = 18\ \text{million}$$`],
        ['Days', T`$$\frac{12}{0.9} = 13.3$$`],
        ['As reported', T`$$\frac{12}{4} = 3$$`]]],
    ],
    vignette: '<p><b>Case.</b> Fund of funds analyst Imogen Achterberg examines <b>Tidewater Digital</b>, a hedge fund with 200 million. Structure: 80 million basis trades (spot at 40,000 against futures at 41,200 with three months to expiry, futures leverage 10), 50 million stablecoins in a lending protocol with utilisation of 96% at an interest rate of 28%, 40 million in the token “Halcyon” (price 5, 100 million in circulation, 1,000 million in total, reported daily volume 60 million on an unregulated exchange), 30 million cash. All positions are held on a single exchange.</p><p>The manager writes: “Market neutral, monthly returns of 2%, no losses for 14 months. The lending protocol is as liquid as a bank account.”</p>',
    mcq: [
      ['The carry of the basis trade a year is:', ['12%', '3%', '10%', '30%'], 0, '3% · 4.'],
      ['With leverage of 10 the margin of the short leg is used up after a rise of the coin of about:', ['13%', '3%', '40%', '100%'], 0, '(41,200 + 4,120) / 40,000 − 1 = 13.3%, somewhat earlier because of the maintenance margin.'],
      ['The greatest risk of the entire fund is:', ['failure of the single exchange', 'a fall in the coin price', 'interest rate changes', 'staking penalties'], 0, 'If it fails, everything is gone at once: basis trades, token, loans and cash. All other risks concern only a part.'],
      ['The interest rate of 28% shows mainly that:', ['almost all deposits are lent out and withdrawal is hardly possible', 'the protocol is particularly safe', 'borrowers are of high quality', 'the stablecoin is gaining value'], 0, 'At 96% utilisation only 4% is available for withdrawals. The high rate is intended to attract money, not to reward quality.'],
      ['The fully diluted value of Halcyon is:', ['5,000 million', '500 million', '1,000 million', '50 million'], 0, '5 · 1,000 million.'],
      ['If 100 million tokens are released and demand stays the same, the price falls to about:', ['2.50', '4.50', '5.00', '0.50'], 0, '500 / 200.'],
      ['Assume 75% of volume is wash trading. With a 5% share of genuine volume the sale of Halcyon takes about:', ['53 trading days', '13 trading days', '3 trading days', '160 trading days'], 0, '40 / (60 · 0.25 · 0.05) = 53.3.'],
      ['Which statement on the manager’s description is most appropriate?', ['40 million in a token is not market neutral', 'The fund is entirely market neutral', 'Losses are impossible', 'Low volatility proves low risk'], 0, 'A fifth of the assets moves with an illiquid coin. Fourteen quiet months do not change this.'],
      ['If the perpetual trades below spot, usually:', ['shorts pay longs', 'longs pay shorts', 'the exchange pays both', 'nobody pays'], 0, 'The funding rate brings the price back: whoever pushes it down has to pay for this.'],
      ['A smooth series of returns without losses is typical of:', ['strategies that sell insurance against rare events', 'trend following', 'direct holding of coins', 'venture capital'], 0, 'Small premiums come in regularly until the event happens. Trend followers show the opposite: many small losses and rare large gains.'],
      ['As a first measure Achterberg should demand:', ['distribution over several exchanges and independent custody', 'higher leverage', 'more Halcyon', 'a lower management fee'], 0, 'The greatest danger is the concentration in one place. It can be removed without changing the strategy.'],
      ['Trade sizes on Halcyon’s exchange clearly deviate from Benford’s law. This is:', ['a reason for suspicion, not proof', 'proof of fraud', 'without meaning', 'a sign of high liquidity'], 0, 'Invented volume often deviates from natural distributions of digits, but there may also be harmless reasons. One should investigate further.'],
    ],
    sum: {
      formulas: [['carry', T`$(F/S - 1)/T$`, 'simple, a year'], ['liquidation long / short', T`$P_0\dfrac{1 \mp 1/\ell}{1 \mp mm}$`, ''], ['funding a year', 'rate per 8 hours × 1,095', 'on the position; times leverage on own money'], ['divergence loss', T`$\dfrac{2\sqrt k}{1 + k} - 1$`, 'k: price ratio'], ['fully diluted value', 'price × total supply', ''], ['Benford', T`$\log_{10}(1 + 1/d)$`, '']],
      mistakes: [['Basis = riskless.', 'Margin and exchange risk.'], ['High interest = good offer.', 'Sign of scarcity or dilution.'], ['Volume = liquidity.', 'Subtract invented trades.'], ['Market neutral = no loss.', 'The place of custody may fail.']],
      terms: [['perpetual', 'future without expiry'], ['open interest', 'sum of open contracts'], ['oracle', 'source that delivers prices to a program'], ['MEV', 'gain from arranging transactions in a block'], ['slashing', 'penalty for faulty validators'], ['rug pull', 'withdrawal of liquidity by the developers'], ['TVL', 'total value deposited in a protocol']],
      goals: [['Spot, futures, basis', '<a href="#ct-basis">Part 1</a>, T1–T2, P1–P3'], ['DeFi yields', '<a href="#ct-defi">Part 2</a>, T3, P4'], ['Trading strategies', '<a href="#ct-strat">Part 3</a>, T5'], ['Risk', '<a href="#ct-risk">Part 4</a>, T4, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2vc/crossborder">Cross-Border Real Estate</a>. Next: <a href="#/caia2et/web3">Web 3.0, Tokenisation and DeFi</a>.',
    },
    defs: { F: ['Futures price', ''], S: ['Spot price', ''], T: ['Time to expiry in years', ''], r: ['Riskless rate', ''], P0: ['Entry price', ''], P: ['Current price', ''], Pl: ['Liquidation price', ''], l: ['Leverage', ''], mm: ['Maintenance margin', 'share of the position value'], k: ['Constant of the pool', 'in the loss formula: price ratio'], x: ['Quantity of the first asset', ''], y: ['Quantity of the second asset', ''], d: ['First digit', '1 to 9'] },
    symbols: [['F', 'F'], ['S', 'S'], ['T', 'T'], ['r', 'r'], ['P_0', 'P0'], ['P', 'P'], ['P_{liq}', 'Pl'], [T`\ell`, 'l'], ['mm', 'mm'], ['k', 'k'], ['x', 'x'], ['y', 'y'], ['d', 'd']],
    terms: [['wash trades', 'Trades with oneself, without a real change of owner.'], ['open interest', 'Sum of all open contracts.'], ['stablecoin', 'Token intended to be worth one unit of a currency.'], ['staking', 'Locking coins in order to secure a network and earn rewards.'], ['airdrops', 'Free distribution of tokens to users.'], ['custodian', 'Independent party that holds the assets.'], ['order book', 'List of all open buy and sell orders.']],
  });
})();
