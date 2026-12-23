/* CAIA Level II · Due Diligence, Manager Selection · Investment Process Due Diligence (chapter 33)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, mols, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizCost(root) {
    const f = frame(root, 'When does an examination pay?', 'Cost of due diligence against the losses it prevents.');
    const h = slider(f.ctr, { label: 'Hours of work', min: 20, max: 200, step: 5, value: 90, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Cost per hour, travel and lawyers included', min: 200, max: 1200, step: 50, value: 750, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Planned investment (million)', min: 1, max: 60, step: 1, value: 10, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Yearly probability of failure avoided', min: 0.001, max: 0.02, step: 0.001, value: 0.006, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Holding period (years)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const c = h.value * w.value / 1e6, b = x => 0.6 * d.value * y.value * x, be = c / (0.6 * d.value * y.value), X = linspace(0, 60, 60);
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Investment in millions', format: n0 }, y: { domain: [0, Math.max(b(60), c) * 1.08], label: 'Million', format: n2 }, legend: [{ label: 'loss avoided', color: C1 }, { label: 'cost of the examination', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, b(x)]), color: C1, width: 3 }, { type: 'hline', value: c, color: C2 }, { type: 'vline', value: a.value, color: MUTED }] });
      f.out.innerHTML = `<span>Cost: <b>${n0(c * 1e6)}</b> = ${p2(c / a.value)} of the investment</span><span>Expected loss avoided: <b>${n0(b(a.value) * 1e6)}</b></span><span>Pays from <b>${n1(be)}</b> million</span>`;
      explain(f.calc, [
        ['Cost:', T`${h.value}\cdot ${w.value} = ${F(h.value * w.value, 0)}`],
        ['Benefit, if a failure costs 60% of the capital:', T`0.6\cdot ${P(d.value, 1)}\cdot ${y.value}\cdot ${a.value}\ \text{million} = ${F(b(a.value) * 1e6, 0)}`],
        ['The effort is almost the same for a small and a large investment. This is why small investors share the work, hire a consultant or invest in few funds, and why very small allocations to complicated funds hardly ever make sense.', null],
      ]);
    }
    upd();
  }

  const vizWhy = root => caseLab(root, 'Drift, error or fraud?', 'Why does the actual strategy differ from the stated one?', [
    ['A fund for small companies has doubled in size and now holds mostly large ones, as described in its letters.', 0, '', 'Gradual change of the strategy, disclosed or not.'],
    ['A trader enters 100,000 instead of 10,000 shares; the position limit is exceeded for a day.', 1, '', 'Unintended.'],
    ['The manager reports option positions with a counterparty that knows nothing of them.', 2, '', 'Deliberate deception.'],
    ['After two weak years an arbitrage fund takes directional bets on interest rates.', 0, '', 'Drift away from the area of competence.'],
    ['An outdated currency table causes the hedge to be sold twice.', 1, '', 'Faulty process.'],
    ['Losing trades are moved to a separate account that does not appear in the report.', 2, '', 'Concealment is fraud, however small the loss.'],
  ], ['Style drift', 'Operational error', 'Fraud']);

  function vizDrift(root) {
    const f = frame(root, 'How fast does one notice style drift?', 'Exposure to the stock market estimated from the last months of returns. The true exposure jumps in month 48.');
    const a = slider(f.ctr, { label: 'Exposure before', min: 0, max: 1, step: 0.1, value: 0.2, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Exposure afterwards', min: 0, max: 1.5, step: 0.1, value: 0.8, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Window of the estimate (months)', min: 6, max: 36, step: 3, value: 24, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Sample', min: 1, max: 20, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const R = rng(300 + s.value), N = 96, m = [], r = []; for (let i = 0; i < N; i++) { m.push(0.006 + 0.045 * normal(R)); r.push(0.003 + (i < 48 ? a.value : b.value) * m[i] + 0.015 * normal(R)); }
      const E = []; for (let i = w.value; i <= N; i++) { const x = m.slice(i - w.value, i), y = r.slice(i - w.value, i), mx = mean(x), my = mean(y); let u = 0, v = 0; x.forEach((q, j) => { u += (q - mx) * (y[j] - my); v += (q - mx) ** 2; }); E.push([i, u / v]); }
      const mid = (a.value + b.value) / 2, up = b.value > a.value, hit = E.find(e => e[0] > 48 && (up ? e[1] > mid : e[1] < mid)), lo = Math.min(0, ...E.map(e => e[1])) - 0.1, hi = Math.max(a.value, b.value, ...E.map(e => e[1])) + 0.15;
      draw(f.plot, { height: 210, x: { domain: [0, 96], label: 'Month', format: n0 }, y: { domain: [lo, hi], label: 'Exposure', format: n1 }, legend: [{ label: 'true exposure', color: MUTED }, { label: 'estimate', color: C1 }], series: [{ type: 'line', data: [[0, a.value], [48, a.value], [48, b.value], [96, b.value]], color: MUTED, dash: true, width: 2.2 }, { type: 'line', data: E, color: C1, width: 3 }] });
      f.out.innerHTML = a.value === b.value ? '<span>No change to be detected</span>' : `<span>Estimate passes the midpoint after <b>${hit ? n0(hit[0] - 48) : 'more than 48'}</b> months</span><span>Last estimate: <b>${n2(E[E.length - 1][1])}</b></span>`;
      explain(f.calc, [
        ['Regression slope over the window:', T`\hat\beta_t = \frac{\operatorname{Cov}(r, r_M)}{\operatorname{Var}(r_M)},\qquad \text{window } ${w.value}\text{ months}`],
        ['A short window reacts quickly but jumps about; a long one is calm and late. From returns alone, drift shows up only after about half a window. Someone who can see the positions notices on the same day. This is the value of transparency.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Capacity of a strategy', 'Alpha before trading costs is constant; the price impact of the fund’s own orders grows with the square root of its size.');
    const a = slider(f.ctr, { label: 'Alpha before price impact', min: 0.01, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Impact at 1 billion (a year)', min: 0.005, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Current size (billion)', min: 0.1, max: 8, step: 0.1, value: 1.8, format: n1 }, upd);
    function upd() {
      const g = x => a.value - c.value * Math.sqrt(x), pf = x => 1000 * x * g(x), opt = (2 * a.value / (3 * c.value)) ** 2, z = (a.value / c.value) ** 2, xm = Math.max(3, Math.min(8, z * 1.25), s.value * 1.1), X = linspace(0.02, xm, 80), Y = X.map(pf);
      draw(f.plot, { height: 210, x: { domain: [0, xm], label: 'Size in billions', format: n1 }, y: { domain: [Math.min(0, ...Y), Math.max(...Y) * 1.12 + 1], label: 'Yearly value added, million', format: n0 }, legend: [{ label: 'alpha · size', color: C1 }, { label: 'size today', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[s.value, pf(s.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Alpha at today’s size: <b>${h2(g(s.value))}</b></span><span>Most value added at <b>${n2(opt)}</b> billion</span><span>Alpha used up at <b>${n2(z)}</b> billion</span>`;
      explain(f.calc, [
        ['Alpha after impact:', T`${P(a.value, 1)} - ${P(c.value, 1)}\cdot\sqrt{${F(s.value, 1)}} = ${P(g(s.value), 2)}`],
        ['Greatest value added:', T`S^* = \left(\frac{2\alpha}{3c}\right)^2 = ${F(opt, 2)};\qquad \text{alpha zero at } \left(\frac{\alpha}{c}\right)^2 = ${F(z, 2)}`],
        ['The return on capital always falls with size. The manager, however, earns fees on size and is tempted to grow past the best point. Questions to ask: At what size will you close? What happened to costs when you last doubled?', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Leverage and the probability of large losses', 'Same assets, different leverage. Normal distribution, expected return zero.');
    const v = slider(f.ctr, { label: 'Volatility of the assets', min: 0.02, max: 0.25, step: 0.01, value: 0.08, format: p0 }, upd);
    const L = slider(f.ctr, { label: 'Leverage (assets / equity)', min: 1, max: 12, step: 0.5, value: 2.5, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'Loss of equity of at least', min: 0.05, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const q = l => normCdf(-k.value / (l * v.value)), X = linspace(1, 12, 80), e = x => (x < 1e-4 ? '&lt; 0.01%' : p2(x)), rt = q(L.value) / q(1);
      draw(f.plot, { height: 200, x: { domain: [1, 12], label: 'Leverage', format: n0 }, y: { domain: [0, Math.max(q(12) * 1.1, 0.01)], label: 'Probability', format: p0 }, legend: [{ label: 'probability of the loss', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, q(x)]), color: C2, width: 3 }, { type: 'points', data: [[1, q(1)], [L.value, q(L.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Without leverage: <b>${e(q(1))}</b></span><span>With leverage ${n1(L.value)}: <b>${e(q(L.value))}</b></span><span>Ratio: <b>${rt > 1e5 ? 'more than 100,000' : n1(rt)}</b> times</span>`;
      explain(f.calc, [
        ['Unleveraged: distance in standard deviations', T`z = \frac{${P(k.value, 0)}}{${P(v.value, 0)}} = ${F(k.value / v.value, 2)}`],
        ['Leveraged: the assets need to fall by much less', T`z = \frac{${P(k.value, 0)}}{${F(L.value, 1)}\cdot ${P(v.value, 0)}} = ${F(k.value / v.value / L.value, 2)}`],
        ['Volatility rises in proportion to leverage, but the probability of a large loss rises far more than in proportion. With fat tails and forced sales reality is worse still.', null],
      ]);
    }
    upd();
  }

  function vizVol(root) {
    const f = frame(root, 'Short volatility: a wonderful record until the day', 'Every month a small gain, rarely a big loss. What does the track record show?');
    const g = slider(f.ctr, { label: 'Gain in a normal month', min: 0.005, max: 0.02, step: 0.001, value: 0.01, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Monthly probability of a crash', min: 0.005, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss in the crash', min: 0.05, max: 0.8, step: 0.05, value: 0.35, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Length of the record (months)', min: 12, max: 120, step: 6, value: 36, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Sample', min: 1, max: 30, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const R = rng(700 + s.value), W = [[0, 100]]; let v = 100, c = 0; for (let i = 1; i <= m.value; i++) { const hit = R() < q.value; if (hit) c++; v *= hit ? 1 - l.value : 1 + g.value + 0.002 * normal(R); W.push([i, v]); }
      const e = (1 - q.value) * g.value - q.value * l.value, ok = (1 - q.value) ** m.value, vs = W.map(x => x[1]);
      draw(f.plot, { height: 200, x: { domain: [0, m.value], label: 'Month', format: n0 }, y: { domain: [Math.min(...vs) * 0.95, Math.max(...vs) * 1.05], label: 'Wealth', format: n0 }, series: [{ type: 'line', data: W, color: c ? C2 : C1, width: 3 }] });
      f.out.innerHTML = `<span>Crashes in this record: <b>${c}</b></span><span>Probability of a spotless record: <b>${p0(ok)}</b></span><span>True expected return a month: <b>${h2(e)}</b></span>`;
      explain(f.calc, [
        ['Expected return:', T`${F(1 - q.value, 3)}\cdot ${P(g.value, 1)} - ${F(q.value, 3)}\cdot ${P(l.value, 0)} = ${P(e, 2)}`],
        ['No crash in the whole period:', T`(1 - ${F(q.value, 3)})^{${m.value}} = ${P(ok, 0)}`],
        ['The record without a crash shows a high return, tiny volatility and a splendid Sharpe ratio. Only the positions reveal that options have been sold. Ask: Which options and volatility derivatives are open? What does the fund lose if the market falls 20% and volatility doubles?', null],
      ]);
    }
    upd();
  }

  function vizCrowd(root) {
    const f = frame(root, 'Crowding: when all leave together', 'Several funds hold the same position with borrowed money and restore their leverage after a loss.');
    const n = slider(f.ctr, { label: 'Number of funds in the trade', min: 1, max: 30, step: 1, value: 12, format: n0 }, upd);
    const L = slider(f.ctr, { label: 'Leverage of each fund', min: 1, max: 10, step: 0.5, value: 5, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'First price drop', min: 0.005, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Price impact per fund’s position sold', min: 0.0005, max: 0.01, step: 0.0005, value: 0.004, format: p2 }, upd);
    function upd() {
      const W = [[0, 100]]; let p = 1, d = s.value, E = 1, A = L.value, dead = false; const rows = [];
      for (let i = 1; i <= 10; i++) { p *= 1 - d; const loss = A * d; A -= loss; E -= loss; if (E <= 0.02) { dead = true; W.push([i, 100 * p]); rows.push([i, p1(-d), 'capital gone', 'everything']); break; } const sell = Math.max(0, A - L.value * E); rows.push([i, p1(-d), n2(E), n2(sell)]); W.push([i, 100 * p]); A -= sell; d = Math.min(0.6, k.value * n.value * sell); if (d < 1e-5) break; }
      while (W.length < 11) W.push([W.length, W[W.length - 1][1]]);
      draw(f.plot, { height: 190, x: { domain: [0, 10], label: 'Round of sales', format: n0 }, y: { domain: [Math.min(90, ...W.map(x => x[1])) * 0.98, 101], label: 'Price', format: n0 }, series: [{ type: 'hline', value: 100 * (1 - s.value), color: MUTED }, { type: 'line', data: W, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>First drop: <b>${p1(s.value)}</b></span><span>Drop in the end: <b>${p1(1 - W[10][1] / 100)}</b></span><span>Capital of each fund: <b>${dead ? 'wiped out' : p0(E) + ' left'}</b></span>`;
      const a0 = L.value * (1 - s.value), e0 = 1 - L.value * s.value;
      explain(f.calc, [
        ['After the first drop each fund has equity of', T`1 - ${F(L.value, 1)}\cdot ${F(s.value, 3)} = ${F(e0, 3)}`],
        ['To restore the leverage it must sell', T`${F(a0, 3)} - ${F(L.value, 1)}\cdot ${F(e0, 3)} = ${F(a0 - L.value * e0, 3)}`],
        ['Sales press on the price, the price forces the next sales. No fund alone has done anything wrong: the risk lies in the others. So due diligence asks not only what the fund holds, but who else holds it.', null],
      ]);
    }
    upd();
  }

  function vizMark(root) {
    const f = frame(root, 'Valued at bid, middle or offer?', 'A fund holds a long and a short position in thinly traded securities, plus cash.');
    const s = slider(f.ctr, { label: 'Bid-offer spread in % of the middle price', min: 0.002, max: 0.2, step: 0.002, value: 0.06, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Long position (million, at the middle)', min: 0, max: 300, step: 10, value: 180, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Short position (million, at the middle)', min: 0, max: 300, step: 10, value: 120, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Net asset value at the middle (million)', min: 40, max: 300, step: 10, value: 100, format: n0 }, upd);
    function upd() {
      const c = s.value / 2 * (l.value + h.value), lo = e.value - c, hi = e.value + c;
      f.plot.innerHTML = table(['Method', 'Long at', 'Short at', 'Net asset value'], [['Conservative', 'bid', 'offer', n1(lo)], ['Middle', 'middle', 'middle', n1(e.value)], ['Generous', 'offer', 'bid', n1(hi)]], [0]);
      f.out.innerHTML = `<span>Range: <b>${n1(lo)} to ${n1(hi)}</b> million</span><span>Switching from conservative to generous looks like a return of <b>${lo > 0 ? h1(hi / lo - 1) : 'n/a'}</b></span>`;
      explain(f.calc, [
        ['Deviation from the middle:', T`\tfrac12\cdot ${P(s.value, 1)}\cdot(${l.value} + ${h.value}) = ${F(c, 1)}\ \text{million}`],
        ['The conservative method shows what would be received if the positions were closed today: sell the long position at the bid, buy back the short one at the offer. Whichever method is written down, it must be applied every month. A change of method in a bad month is a warning sign.', null],
      ]);
    }
    upd();
  }

  const vizLvl = root => caseLab(root, 'Level 1, 2 or 3?', 'Which level of the fair value hierarchy applies?', [
    ['A listed share traded every second.', 0, '', 'Quoted price of the identical instrument in an active market.'],
    ['An interest rate swap valued with observable swap rates.', 1, '', 'Observable inputs, but no quoted price for the very same contract.'],
    ['An unlisted company valued with a manager’s cash flow model.', 2, '', 'Decisive inputs are not observable.'],
    ['A corporate bond valued from prices of similar bonds.', 1, '', ''],
    ['A loan to an insolvent firm, valued by the expected recovery.', 2, '', 'The recovery is an estimate.'],
    ['A stock index future on a large exchange.', 0, '', ''],
  ], ['Level 1', 'Level 2', 'Level 3']);

  function vizBias(root) {
    const f = frame(root, 'The bias ratio: are small losses missing?', 'A manager with freedom in valuation “corrects” some small losses to just above zero.');
    const q = slider(f.ctr, { label: 'Share of small losses turned into small gains', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Months', min: 36, max: 240, step: 12, value: 120, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Sample', min: 1, max: 20, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const R = rng(80 + s.value), v0 = 0.02, A = Array.from({ length: m.value }, () => 0.005 + v0 * normal(R)), B = A.map(x => { const u = R(), z = R(); return x < 0 && x > -v0 && u < q.value ? 0.004 * z : x; }), br0 = X => { const d = sdev(X), up = X.filter(x => x >= 0 && x <= d).length, dn = X.filter(x => x < 0 && x >= -d).length; return [up, dn, up / (1 + dn)]; }, a = br0(A), b = br0(B), cut = linspace(-0.06, 0.07, 26), H = X => cut.slice(0, -1).map((c, i) => X.filter(x => x >= c && x < cut[i + 1]).length), hb = H(B), ha = H(A), st = h => { const o = []; h.forEach((c, i) => { o.push([cut[i], c], [cut[i + 1], c]); }); return o; };
      draw(f.plot, { height: 200, x: { domain: [-0.06, 0.07], label: 'Monthly return', format: p0 }, y: { domain: [0, Math.max(...ha, ...hb) * 1.1], label: 'Months', format: n0 }, legend: [{ label: 'true', color: MUTED }, { label: 'reported', color: C1 }], series: [{ type: 'area', data: st(hb), base: 0, color: C1 }, { type: 'line', data: st(hb), color: C1, width: 2 }, { type: 'line', data: st(ha), color: MUTED, width: 2, dash: true }, { type: 'vline', value: 0, color: C2 }] });
      f.out.innerHTML = `<span>Bias ratio, true: <b>${n2(a[2])}</b></span><span>Reported: <b>${n2(b[2])}</b></span>`;
      explain(f.calc, [
        ['Months between zero and plus one standard deviation, divided by one plus the months between minus one standard deviation and zero:', T`\text{BR} = \frac{${b[0]}}{1 + ${b[1]}} = ${F(b[2], 2)}`],
        ['For honest symmetrical returns the ratio is somewhat above 1. A gap just left of zero drives it up. High values also arise innocently, for example with interest income and illiquid loans: the measure points at a question, it proves nothing.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2dd/process', level: 'C2',
    kicker: 'CAIA Level II · Due Diligence, Manager Selection · Chapter 33',
    title: 'Investment Process Due Diligence',
    lead: 'A fund has shown fine returns for five years. How did they come about: from skill, from hidden leverage, from sold crash insurance or from generous valuation? This chapter examines the way from idea to position: is the fund doing what it says, and what risks does it take on the way?',
    tex: T`P(\text{loss}) = \Phi\!\left(-\dfrac{\ell}{\htmlClass{c-beta}{L}\,\htmlClass{c-prem}{\sigma_A}}\right)`,
    legend: [['c-beta', 'leverage'], ['c-prem', 'risk of the assets']],
    story: [
      ['ip-strat', '<path d="M12 50 H108 M12 50 V8" stroke="currentColor" stroke-width="3" fill="none"/><path d="M14 44 L50 34 L104 30" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/><path d="M14 44 L50 34 L104 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Strategy', 'Stated and actual'],
      ['ip-impl', '<rect x="8" y="22" width="26" height="20" rx="4" fill="currentColor"/><rect x="47" y="22" width="26" height="20" rx="4" fill="currentColor" opacity=".6"/><rect x="86" y="22" width="26" height="20" rx="4" fill="var(--hero-accent)"/><path d="M34 32 H47 M73 32 H86" stroke="currentColor" stroke-width="4"/>', 'Implementation', 'From idea to position'],
      ['ip-risk', '<path d="M10 20 H70 L78 56 L110 48" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="78" cy="56" r="6" fill="var(--hero-accent)"/>', 'Portfolio risk', 'What lies hidden'],
      ['ip-warn', '<path d="M60 6 L104 56 H16 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 24 V40" stroke="var(--hero-accent)" stroke-width="7"/><circle cx="60" cy="49" r="4" fill="var(--hero-accent)"/>', 'Warning signs', 'Valuation and returns'],
    ],
    secs: [
      ['ip-theory', '0. Theory', 'Trust, but look at it', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Due diligence</b><p>The careful examination before an investment that a sensible person would carry out, and its repetition afterwards.</p></div>
<div><b>Investment process</b><p>Everything between idea and position: research, decision, size of position, purchase, supervision.</p></div>
<div><b>Investment mandate</b><p>What the fund may do: markets, instruments, leverage, limits.</p></div>
<div><b>Style drift</b><p>The gradual departure of the actual strategy from the stated one.</p></div>
<div><b>Front office</b><p>The people who take investment decisions, as opposed to processing (middle and back office).</p></div>
<div><b>Capacity</b><p>The amount of money a strategy can take before returns suffer.</p></div>
<div><b>Black box</b><p>A computer model whose rules outsiders do not know.</p></div>
<div><b>Short volatility</b><p>Positions that earn while markets are calm and lose heavily when they are not, such as sold options.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Whoever buys a share finds a prospectus, analysts, a stock exchange and an auditor. Whoever invests in a private fund often finds a few pages of text and a friendly manager. The law assumes that professional investors can look after themselves. After the crisis of 2008, in which several funds turned out to be something entirely different from what they claimed, supervisory authorities looked more closely at how professional investors examine funds. In 2014 the American SEC published a <b>Risk Alert</b> about this: advisers must have a reasonable basis for believing that a fund <b>suits the client</b> and that the manager <b>follows the disclosed strategy</b>. Industry bodies such as the Standards Board for Alternative Investments and AIMA offer questionnaires that serve as a common starting point.</p>
<p>A study of hedge funds by Brown, Fraser and Liang estimated the effort for one thorough examination at 75 to 100 hours and 50,000 to 100,000 dollars. Their second finding is more interesting: <b>avoiding bad funds is itself a source of excess return</b>. <span class="small">(Extra background, not exam material.)</span></p>
<viz vizCost>
<h3>The key idea: three layers, three different kinds of questions</h3>
<table class="t"><thead><tr><th>Activity</th><th>Question</th><th>People</th><th>Chapter</th></tr></thead><tbody>
<tr><td><b>Investment</b></td><td>How are decisions made and what risks result?</td><td>front office</td><td>this one</td></tr>
<tr><td><b>Operations</b></td><td>Are trades, cash and values processed correctly?</td><td>middle and back office</td><td><a href="#/caia2dd/operations">34</a></td></tr>
<tr><td><b>Business</b></td><td>Is the company sound, are the terms fair?</td><td>management, legal department</td><td><a href="#/caia2dd/terms">35</a></td></tr>
</tbody></table>
<p>The boundaries follow the people, not the topics: valuation, for instance, appears in all three. Investors do the work with their <b>own staff</b>, with <b>external consultants</b> or with a mixture. Own staff knows the institution’s goals; consultants have seen hundreds of funds. Neither relieves the board of its responsibility.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. A track record does not explain itself.</b> We assume that the same series of returns may stem from very different sources. If returns alone sufficed, statistics would replace due diligence; but most collapses could not be foreseen from past returns.</p>
<p><b>2. Risk taken on the way counts even if nothing happened.</b> A fund that sold crash insurance for five years without a crash has taken the risk nevertheless. We judge decisions by what was known when they were taken, not by their outcome.</p>
<p><b>3. People respond to incentives.</b> Fees on size and on profits, and one’s own reputation, tempt managers to grow, to smooth and to change their risk. We assume no ill will, only that nobody should be left alone with such a temptation.</p>
<p><b>4. A checklist is a beginning.</b> Lists prevent questions from being forgotten. They do not notice an answer that fits the question but not the other answers. The person examining must combine, visit and contradict.</p>
</div>`],
      ['ip-strat', '1. Strategy', 'Is the fund doing what it says?', T`
<h3>Three strategies in one fund</h3>
<deal three>
<p>The <b>stated</b> strategy is what the presentation says. The <b>permitted</b> strategy is what the documents allow, usually much more. The <b>actual</b> strategy is in the portfolio. If the permitted area is very wide, the investor has practically no contractual protection when the actual one changes. So one compares all three with each other.</p>
<h3>The mandate: what must be written down</h3>
<table class="t"><thead><tr><th>Subject</th><th>Questions</th></tr></thead><tbody>
<tr><td><b>Markets</b></td><td>Which countries, sectors, company sizes? Only listed securities?</td></tr>
<tr><td><b>Instruments</b></td><td>Which securities and derivatives, and for what: hedging or betting?</td></tr>
<tr><td><b>Leverage</b></td><td>How is it measured, what is the maximum, what is usual?</td></tr>
<tr><td><b>Limits</b></td><td>Largest single position, sector, country, counterparty?</td></tr>
<tr><td><b>Advantage</b></td><td>Why should this fund know or be able to do something others cannot? Where do the ideas come from?</td></tr>
<tr><td><b>Capacity</b></td><td>At what size does the fund close?</td></tr>
<tr><td><b>Key persons</b></td><td>On whose judgement does everything depend? What if this person leaves?</td></tr>
</tbody></table>
<h3>Why the actual strategy departs from the stated one</h3>
<viz vizWhy>
<p>Style drift is the most frequent reason and need not be bad. Good managers develop. But the investor has assigned the fund to a place in the overall portfolio. If an “arbitrage fund” secretly becomes a stock fund, the institution holds more stocks than decided and pays high fees for them. A particular warning sign is <b>leverage rising</b> while the opportunities in the strategy shrink: the manager then tries to preserve the accustomed return with borrowed money.</p>
<viz vizDrift>
<h3>Capacity: success as an enemy</h3>
<p>A strategy that yields 15% on 100 million may yield nothing on 5 billion. Larger orders move the price against the fund (<b>market impact</b>), and good ideas run out.</p>
<viz vizCap>
<div class="fgrid"><div class="fcard"><span class="flabel">Alpha after price impact</span>$$\alpha_{net}(S) = \alpha - c\sqrt{S}$$</div><div class="fcard"><span class="flabel">Size with the most value added</span>$$S^* = \left(\frac{2\alpha}{3c}\right)^2$$</div></div>
<p>The square root is a common rule of thumb for price impact, not a law. The conclusion does not depend on it: beyond a certain size every additional million destroys value for those already invested. See also <a href="#/caia2dd/manager">fund size and the manager’s interest</a>.</p>`],
      ['ip-impl', '2. Implementation', 'From the idea to the position', T`
<h3>Where things can go wrong</h3>
<deal chain>
<p><b>Investment process risk</b> is the danger that a sound strategy is carried out badly: a careless order, a forgotten hedge, a limit nobody monitors. It is specific to the fund, so it brings no premium, and it can be diversified. Unfortunately it tends to strike when markets are in turmoil, when many orders, many margin calls and tired people meet.</p>
<h3>Judgement or model?</h3>
<table class="t"><thead><tr><th></th><th>Discretionary</th><th>Quantitative</th></tr></thead><tbody>
<tr><td>Decision</td><td>people</td><td>rules in a computer</td></tr>
<tr><td>Depends on</td><td>a few heads</td><td>data, model, programmers</td></tr>
<tr><td>Typical failure</td><td>overconfidence, clinging to losses</td><td>overfitting, change of regime, programming error</td></tr>
<tr><td>Questions</td><td>Who may contradict? When is a position closed?</td><td>Who may change the model? How is it tested? Who switches it off?</td></tr>
</tbody></table>
<p>With a <b>black box</b> no manager reveals the source code. That is legitimate. But the investor must understand its <b>structure</b>: what data go in, which inefficiency it exploits, over what horizon, how many models run, how a change is approved and documented, and what happens in case of losses. These questions can be answered without giving away the secret. A manager who refuses them has something else to hide, or does not know the answers. More about testing in <a href="#/cfa2pm/backtest">Backtesting</a>.</p>
<h3>Where are the assets?</h3>
<deal custody>
<p>The most important question of all is simple: <b>do the assets exist, and who holds them?</b> In a fund they belong to the fund and lie with a custodian or prime broker. In a <b>managed account</b> they belong to the investor, who gives the manager only the right to trade. This brings:</p>
<ul><li>segregation from the assets of other investors,</li><li>daily insight into positions,</li><li>influence on leverage and instruments,</li><li>the possibility to stop at any time.</li></ul>
<p>In return the investor bears the effort of setting up and supervising, may be drawn into liabilities, and not every manager offers it. For a fund the second best is <b>position-level information directly from the custodian or administrator</b>, not from the manager. One also asks for the current portfolio and the current amount of cash.</p>
<h3>Aggregators: a compromise on transparency</h3>
<p>Many managers do not like to show positions to investors for fear of imitators. An independent <b>portfolio information aggregator</b> receives the positions, keeps them confidential and passes on only combined risk figures: total exposure to stocks, sectors, interest rates, leverage.</p>
<table class="t"><thead><tr><th>Advantage</th><th>Disadvantage</th></tr></thead><tbody>
<tr><td>managers are more willing to supply data</td><td>details, such as a doubtful single position, remain invisible</td></tr>
<tr><td>figures from many funds can be added up</td><td>cost, and standard risk factors may not fit unusual strategies</td></tr>
<tr><td>data checked by a third party</td><td>false sense of security: aggregated data are only as good as the positions supplied</td></tr>
</tbody></table>`],
      ['ip-risk', '3. Portfolio risk', 'Which risks does the track record not show?', T`
<h3>Three questions for every risk review</h3>
<ol class="steps">
<li><b>Which risks does the strategy contain?</b><p>Kind and extent. A long/short fund has the risks of short selling, a credit fund those of default and liquidity.</p></li>
<li><b>Which risks are measured, supervised and controlled?</b><p>And even more important: which are not?</p></li>
<li><b>How and with which measures?</b><p>Volatility, semivariance, <a href="#/cfa2pm/var">value at risk</a>, scenarios; historical data or simulation. What happens when a limit is exceeded, and when did it last happen?</p></li>
</ol>
<p><b>Market risk</b> here means every loss caused by changing prices. It becomes dangerous above all through its <b>combination</b> with other risks: a price drop triggers margin calls (liquidity), these force sales at poor prices, and a disguised valuation comes to light. The whole is greater than the sum of its parts (<b>synergistic risk effect</b>).</p>
<h3>The chief risk officer</h3>
<p>The <b>CRO</b> supervises measurement and limits, including leverage where the contract sets none, and the largest permitted position. The CRO must not be the same person as the chief investment officer, and must not report only to that person. In small houses the head of finance often takes over the task. That is acceptable, as long as this person takes no investment decisions.</p>
<h3>Leverage</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Leverage and return on equity</span>$$r_E \approx L\,r_A,\qquad \sigma_E = L\,\sigma_A$$</div><div class="fcard"><span class="flabel">Probability of losing at least ℓ</span>$$\Phi\!\left(-\frac{\ell}{L\,\sigma_A}\right)$$</div></div>
<viz vizLev>
<p>So the documents should contain a <b>binding upper limit</b>. If a manager has none, ask for the history of leverage and for a side agreement. Leverage also belongs to the regular questions after investing. Leverage hidden in derivatives must be included: a future with a margin of 5% is leverage of 20.</p>
<h3>Crowding</h3>
<viz vizCrowd>
<h3>Three risks that call for special attention</h3>
<table class="t"><thead><tr><th>Risk</th><th>Why attractive or overlooked</th><th>What to ask</th></tr></thead><tbody>
<tr><td><b>Short volatility</b></td><td>brings frequent small gains and a fine record; hidden in complicated derivatives</td><td>Which options are sold uncovered? Loss in a stress scenario?</td></tr>
<tr><td><b>Counterparty</b></td><td>over-the-counter contracts are only as good as the other side; it fails precisely in a crisis</td><td>Which counterparties, what amount, what collateral?</td></tr>
<tr><td><b>Short selling</b></td><td>loss without upper limit; borrowed securities may be recalled</td><td>Limits per position? Behaviour in a squeeze? Cost of borrowing?</td></tr>
</tbody></table>
<viz vizVol>
<h3>Money coming in and going out</h3>
<p><b>Inflows</b> may be a burden: cash waits to be invested, trading costs are borne by all, and capacity is used up. <b>Outflows</b> force sales; the liquid items go first, and those who stay are left with the rest. Ask who bears the costs of entries and exits, and how much of the fund belongs to the five largest investors.</p>`],
      ['ip-warn', '4. Warning signs', 'Valuation, manipulated returns, red flags', T`
<h3>Whoever trades must not value</h3>
<p>With listed shares the price is a fact. With convertible bonds, loans or unlisted firms it is an opinion, and it determines the manager’s fee. The rule is therefore: <b>traders do not price their own positions</b>. Four things can be done with a “creative” valuation:</p>
<ol>
<li><b>Hide or postpone losses</b>, hoping that they will be made good.</li>
<li><b>Smooth returns</b>, so that the risk seems small.</li>
<li><b>Control risk</b> to suit one’s own fee: after a good first half lock in the gain, after a bad one bet everything. An own investment of a substantial part of the manager’s wealth, say above 30%, dampens this.</li>
<li><b>Inflate values</b> in order to earn higher fees or attract new investors, at the expense of those who enter at too high a price.</li>
</ol>
<h3>Bid, offer and the painted tape</h3>
<viz vizMark>
<p><b>Painting the tape</b> means buying a security that one already owns at the end of the month so that a high price is recorded. In a thinly traded share a small order suffices to revalue a large position. It is manipulation and prohibited.</p>
<h3>Market price or model?</h3>
<viz vizLvl>
<p>Level 3 values are not suspicious in themselves; entire asset classes consist of them. But they need a procedure. Good practice, also in the IPEV guidelines for private equity:</p>
<ul>
<li>methods laid down <b>in advance</b> and in writing,</li>
<li>valuation by someone <b>without an interest</b> in the result,</li>
<li>inputs documented and comprehensible,</li>
<li>regular review by an <b>independent</b> third party,</li>
<li>for items traded over the counter several quotes from dealers.</li>
</ul>
<h3>Statistical traces</h3>
<table class="t"><thead><tr><th>Measure</th><th>Suspicion</th><th>Innocent explanation</th></tr></thead><tbody>
<tr><td><b>Bias ratio</b></td><td>small losses are missing</td><td>steady interest income</td></tr>
<tr><td><b>Autocorrelation</b></td><td>returns are smoothed</td><td>illiquid assets, rare prices (<a href="#/caia2ac/listed">smoothing</a>)</td></tr>
<tr><td><b>Skewness</b></td><td>hidden sale of crash insurance</td><td>openly pursued strategy such as merger arbitrage</td></tr>
<tr><td><b>Factor analysis</b></td><td>returns do not fit the stated strategy</td><td>unsuitable factors</td></tr>
</tbody></table>
<viz vizBias>
<h3>Red flags mentioned by examiners</h3>
<table class="t"><thead><tr><th>In the investment process</th><th>In risk management</th></tr></thead><tbody>
<tr><td>the manager refuses insight</td><td>risk positions concentrated in a few items or not monitored</td></tr>
<tr><td>returns do not fit the strategy</td><td>staff with too little knowledge of what is being traded</td></tr>
<tr><td>no comprehensible research process</td><td>strategy has moved away from the original one</td></tr>
<tr><td>no control, no separation of duties</td><td>description needlessly complicated or opaque</td></tr>
</tbody></table>
<p>A red flag has three possible consequences: <b>examine further</b>, <b>demand a change</b>, or <b>decline</b>. Ignoring it in view of good returns is not among them.</p>`],
      ['ip-prac', 'In practice', 'How an investment process is examined', T`
<ol class="steps">
<li><b>Establish the purpose</b><span class="who">institution, day 1</span><p>Which gap in the portfolio should the fund fill? Without this question even a good fund cannot be judged.</p></li>
<li><b>Send the questionnaire</b><span class="who">analyst</span><p>An industry standard form plus ten own questions on this strategy. Compare the answers with the documents, not only with each other.</p></li>
<li><b>Dissect the returns</b><span class="who">analyst, week 2</span><p>Factor exposure, rolling estimates, autocorrelation, bias ratio, behaviour in bad months. The result is a list of questions, not a verdict.</p></li>
<li><b>Visit and follow three trades</b><span class="who">two people on site</span><p>A winner, a loser and one chosen by the investor: Who had the idea? What was written down? How was the size determined? When and why was it closed?</p></li>
<li><b>Talk to the risk officer alone</b><span class="who">without the portfolio manager</span><p>“When did you last force a position to be closed?” Whoever cannot recall an instance has no power.</p></li>
<li><b>Confirm holdings</b><span class="who">custodian, administrator</span><p>Obtain positions, cash and leverage directly from the third party. Ask for the share of Level 3 assets and how it has developed.</p></li>
<li><b>Stress the portfolio</b><span class="who">risk team</span><p>Stocks down 20%, volatility doubled, spreads up, financing withdrawn: all at once.</p></li>
<li><b>Write it down and continue</b><span class="who">committee; then quarterly</span><p>Memo with strengths, weaknesses, conditions. Afterwards compare actual and stated strategy every quarter. Continue with the <a href="#/caia2dd/operations">operational examination</a>.</p></li>
</ol>`],
    ],
    deals: {
      three: { w: 740, h: 170, aria: 'Stated, permitted and actual strategy', nodes: { S: { x: 110, y: 70, label: 'Stated', sub: 'presentation', kind: 'bank', w: 150 }, A: { x: 370, y: 70, label: 'Actual', sub: 'positions', kind: 'me', w: 150 }, P: { x: 630, y: 70, label: 'Permitted', sub: 'documents', kind: 'mkt', w: 150 } }, edges: [{ from: 'S', to: 'A', label: 'drift?', color: 'c2' }, { from: 'P', to: 'A', label: 'breach?', color: 'c4' }], caption: 'Drift is a departure from what was said, a breach a departure from what is allowed. With wide documents there can be great drift without any breach.' },
      chain: { w: 740, h: 170, aria: 'Steps of the investment process', nodes: { I: { x: 75, y: 70, label: 'Idea', sub: 'research', kind: 'me', w: 105 }, D: { x: 270, y: 70, label: 'Decision', sub: 'size', kind: 'me', w: 105 }, O: { x: 470, y: 70, label: 'Order', sub: 'trading desk', kind: 'bank', w: 105 }, M: { x: 665, y: 70, label: 'Position', sub: 'limits, exit', kind: 'mkt', w: 110 } }, edges: [{ from: 'I', to: 'D', label: 'discussion', color: 'c1' }, { from: 'D', to: 'O', label: 'instruction', color: 'c1' }, { from: 'O', to: 'M', label: 'trade', color: 'c1' }], caption: 'For each arrow ask: who does it, who checks it, where is it written down?' },
      custody: { w: 740, h: 270, aria: 'Fund and managed account', nodes: { I: { x: 100, y: 65, label: 'Investor', kind: 'me', w: 130 }, F: { x: 370, y: 65, label: 'Fund', sub: 'owns the assets', kind: 'bank', w: 150 }, M: { x: 640, y: 65, label: 'Manager', sub: 'right to trade', kind: 'mkt', w: 140 }, C: { x: 370, y: 205, label: 'Custodian', sub: 'holds the assets', kind: 'bank', w: 150 } }, edges: [{ from: 'I', to: 'F', label: 'units', color: 'c1' }, { from: 'M', to: 'F', label: 'decides', color: 'c4' }, { from: 'F', to: 'C', label: 'deposits', color: 'c1' }, { from: 'C', to: 'I', label: 'confirms holdings', color: 'c2', dash: true }], caption: 'The dashed arrow is the valuable one: information that does not pass through the manager. In a managed account the investor takes the place of the fund.' },
    },
    viz: { vizCost, vizWhy, vizDrift, vizCap, vizLev, vizVol, vizCrowd, vizMark, vizLvl, vizBias },
    qa: [
      ['Distinguish stated, permitted and actual strategy, and give three reasons why the actual one departs from the stated one.', 'The stated strategy is described in the presentation, the permitted one results from the documents, the actual one from the portfolio. Reasons for departure are style drift (a gradual, often deliberate change), operational errors (an unintended departure through mistakes), and fraud (deliberate deception). Wide documents allow drift without any breach of contract, so the investor must compare all three.', ['three strategies', 'drift, error, fraud', 'wide documents']],
      ['Why does leverage of 3 not merely triple the probability of a large loss?', 'Volatility triples, so a given loss corresponds to only a third of the standard deviations. Since the tails of the normal distribution fall off very quickly, the probability increases by much more: a loss at three standard deviations without leverage has a probability of 0.135%, at one standard deviation 15.9%, more than 100 times as much.', ['distance in σ', 'tails', 'more than proportional']],
      ['Why is short volatility risk attractive to managers and difficult for investors to detect?', 'It generates frequent small profits and rare large losses. For years the record shows high returns with low volatility, on which the manager earns performance fees; the loss falls on the investors. It is hard to detect because the statistics of past returns contain no crash and because the positions are hidden in complex derivatives. Only position data and stress scenarios help.', ['small gains, rare losses', 'asymmetrical fee', 'positions, scenarios']],
      ['Name four problems that arise when traders value their own positions, and three remedies.', 'Losses can be concealed or delayed, returns smoothed, risk varied to suit the fee, and values inflated. Remedies: written methods laid down in advance; valuation by disinterested persons with documented inputs; and regular review by an independent party. In addition a substantial own investment by the manager aligns interests.', ['conceal, smooth, vary, inflate', 'ex ante rules', 'independence']],
      ['What must an investor learn about a “black box”, and what may the manager keep secret?', 'The manager may keep the exact rules and the source code secret. The investor must understand the structure: type of data, inefficiency exploited, horizon, number and independence of models, risk control. The governance is just as important: who may change the model, how changes are tested and documented, and who may switch it off.', ['structure, not code', 'governance', 'changes']],
    ],
    probs: [
      ['Leverage (4 points)', 'Assets with volatility of 8% a year, expected return zero. Probability of losing 20% or more of equity without leverage and with leverage of 2.5? By what factor does it increase?', [
        ['Without leverage', T`$$z = 20/8 = 2.5:\ \Phi(-2.5) = 0.62\%$$`],
        ['With leverage', T`$$z = 20/(2.5\cdot 8) = 1.0:\ \Phi(-1) = 15.9\%$$`],
        ['Factor', T`$$15.87/0.62 = 25.6$$`],
        ['Interpretation', '2.5 times the volatility, more than 25 times the probability.']]],
      ['Marking (4 points)', 'Long 200,000 units (bid 19.40, offer 20.60), short 100,000 units (bid 40.00, offer 41.50), cash 8.00 million. Net asset value conservatively and generously?', [
        ['Conservative', T`$$8.00 + 0.2\cdot 19.40 - 0.1\cdot 41.50 = 7.73$$`],
        ['Generous', T`$$8.00 + 0.2\cdot 20.60 - 0.1\cdot 40.00 = 8.12$$`],
        ['Difference', T`$$0.39/7.73 = 5.0\%$$`],
        ['Interpretation', 'A switch of method creates a “return” of 5% without any trade.']]],
      ['Capacity (4 points)', 'Alpha before price impact 6%; impact 4% times the square root of size in billions. At which size is the value added greatest, how much is it, and when is alpha used up?', [
        ['Value added', T`$$V(S) = S\,(0.06 - 0.04\sqrt S)$$`],
        ['Maximum', T`$$0.06 - 0.06\sqrt S = 0\ \Rightarrow\ S = 1$$`],
        ['Amount', T`$$1\ \text{billion}\cdot 2\% = 20\ \text{million}$$`],
        ['Alpha zero', T`$$\sqrt S = 1.5\ \Rightarrow\ S = 2.25\ \text{billion}$$`]]],
      ['Short volatility (4 points)', 'A fund gains 1% a month with a probability of 97% and loses 35% with 3%. Expected monthly return? Probability of three years without a crash?', [
        ['Expected return', T`$$0.97\cdot 1\% - 0.03\cdot 35\% = -0.08\%$$`],
        ['Spotless record', T`$$0.97^{36} = 33.4\%$$`],
        ['Interpretation', 'One such fund in three shows 12% a year and hardly any risk, although it is a losing bet even before fees.']]],
      ['Cost of the examination (4 points)', 'Effort 70,000. It reduces the yearly probability of failure from 1.5% to 0.9%; a failure costs 60%. Holding period 5 years. Does it pay for an investment of 5 million (undiscounted)? From what amount?', [
        ['Yearly benefit', T`$$0.006\cdot 0.6 = 0.36\%\ \Rightarrow\ 18{,}000$$`],
        ['Over five years', T`$$90{,}000 \gt 70{,}000$$`],
        ['Break-even', T`$$\frac{70{,}000}{5\cdot 0.0036} = 3.9\ \text{million}$$`],
        ['Interpretation', 'Below that share the effort or refrain.']]],
    ],
    vignette: '<p><b>Case.</b> The Tamarind Foundation examines the <b>Marlow Relative Value Fund</b> (900 million). The presentation says: “market-neutral convertible arbitrage, leverage at most 3”. The documents permit “all securities and derivatives” and name no limit on leverage. The foundation’s analyst, Ikaika Reyes, finds:</p><p>Leverage is 5 today; the assets have a volatility of 5% a year. Estimated exposure to the stock market has risen from 0.1 to 0.6 within two years. 32% of the assets are Level 3, against 12% two years ago; prices for them come from the trader responsible. In the last 60 months 28 returns lay between zero and plus one standard deviation, six between minus one standard deviation and zero. The founder, Lorcan Vey, is head of investment and of risk control in one. The portfolio contains sold, uncovered index put options. Vey remarks: “We do not talk about positions; look at our Sharpe ratio of 2.3.”</p>',
    mcq: [
      ['The leverage of 5 is in relation to the presentation and the documents:', ['a departure from the stated, but not the permitted strategy', 'a breach of the documents', 'in accordance with both', 'an operational error'], 0, 'The documents name no limit.'],
      ['Probability of losing at least 15% of equity in a year at a leverage of 3 (mean zero, normal distribution):', ['15.9%', '2.3%', '0.14%', '27.4%'], 0, '15 / (3 · 5) = 1 standard deviation.'],
      ['The same at a leverage of 5:', ['27.4%', '15.9%', '30.9%', '5.0%'], 0, '15 / 25 = 0.6 standard deviations.'],
      ['The risen exposure to the stock market is best described as:', ['style drift', 'painting the tape', 'capacity', 'passive breach'], 0, 'The fund claims to be neutral, but follows the market more and more. This happened gradually, without investors being told.'],
      ['The bias ratio of the fund is:', ['4.0', '4.7', '0.25', '1.2'], 0, '28 / (1 + 6).'],
      ['What does this value suggest?', ['small losses may have been valued away', 'fraud is proven', 'the returns are normally distributed', 'the fund has no risk'], 0, 'Of the returns near zero, 28 are positive and only six negative. In a normal distribution both numbers would be similar. It is a sign, not proof.'],
      ['The most serious defect in valuation is that:', ['the trader supplies the prices of his own positions', 'Level 3 assets exist', 'the fund uses models', 'several dealers are asked'], 0, 'Whoever is rewarded by the result determines it here personally. Level 3 and models are permissible if someone independent checks them.'],
      ['The organisational position of Vey violates the principle that:', ['investment decisions and risk control are separate', 'founders may not invest', 'the head of finance must be a lawyer', 'there must be two administrators'], 0, 'The person who takes risks should not be the one who limits them. Otherwise nobody stops them.'],
      ['The sold put options explain above all:', ['the high Sharpe ratio before a crash', 'the low leverage', 'the lower share of Level 3', 'the market neutrality'], 0, 'The premiums come in evenly and volatility is low until the market crashes. The ratio does not show this danger.'],
      ['Which information would be the most valuable to Reyes?', ['positions directly from the custodian', 'a longer presentation', 'references chosen by the manager', 'a further year of returns'], 0, 'They come from an independent party and show what the fund really holds. All others come from the manager itself.'],
      ['An independent aggregator would offer Tamarind:', ['combined risk figures, but not every single position', 'the source code', 'a guarantee against losses', 'control over the trades'], 0, 'Several funds deliver data to it confidentially. The investor sees total exposures, and the managers’ positions remain secret.'],
      ['The most sensible reaction to these findings:', ['decline, or invest only after binding changes', 'invest because of the Sharpe ratio', 'invest half without conditions', 'wait for the next audit'], 0, 'Leverage, valuation and separation of tasks are fundamental defects. A high ratio cannot compensate for them.'],
    ],
    sum: {
      formulas: [['leveraged loss', T`$\Phi\!\left(-\dfrac{\ell}{L\sigma_A}\right)$`, 'mean zero, normal'], ['capacity', T`$S^* = \left(\dfrac{2\alpha}{3c}\right)^2$`, 'impact c√S'], ['bias ratio', T`$\dfrac{n[0,\sigma]}{1 + n[-\sigma,0)}$`, 'counts of returns'], ['spotless record', T`$(1-q)^m$`, 'm months without a crash'], ['conservative marking', 'long at bid, short at offer', '']],
      mistakes: [['High Sharpe ratio = low risk.', 'Perhaps sold options or smoothed prices.'], ['No breach, no drift.', 'Wide documents permit almost everything.'], ['Leverage 3 = three times the danger.', 'Large losses become over a hundred times more probable.'], ['Statistical suspicion = proof.', 'A reason to ask.'], ['CIO may also be CRO.', 'Never the same person.']],
      terms: [['style drift', 'gradual departure from the stated strategy'], ['painting the tape', 'trades meant to record a desired price'], ['managed account', 'investor keeps ownership, manager trades'], ['aggregator', 'third party that combines positions into risk figures'], ['Level 3', 'valuation with unobservable inputs'], ['CRO', 'chief risk officer']],
      goals: [['Strategy', '<a href="#ip-strat">Part 1</a>, T1, P3'], ['Implementation', '<a href="#ip-impl">Part 2</a>, T5, P5'], ['Portfolio risk', '<a href="#ip-risk">Part 3</a>, T2–T3, P1, P4'], ['Warning signs', '<a href="#ip-warn">Part 4</a>, T4, P2']],
      note: 'Previous: <a href="#/caia2dd/manager">Selection of a Fund Manager</a>. Next: <a href="#/caia2dd/operations">Operational Due Diligence</a>.',
    },
    defs: { L: ['Leverage', 'assets divided by equity'], sA: ['Volatility of the assets', ''], sE: ['Volatility of the equity', ''], l: ['Loss threshold', 'loss of equity considered'], rE: ['Return on equity', ''], rA: ['Return on the assets', ''], Phi: ['Cumulative normal distribution', ''], S: ['Size of the fund', 'in billions'], So: ['Size with the most value added', ''], al: ['Alpha before price impact', ''], c: ['Price impact', 'at a size of one'], an: ['Alpha after price impact', ''], b: ['Estimated exposure to the market', ''], V: ['Value added', ''], z: ['Distance in standard deviations', ''], q: ['Monthly probability of a crash', ''], m: ['Number of months', ''] },
    symbols: [['L', 'L'], [T`\sigma_A`, 'sA'], [T`\sigma_E`, 'sE'], [T`\ell`, 'l'], ['r_E', 'rE'], ['r_A', 'rA'], [T`\Phi`, 'Phi'], ['S', 'S'], [T`\alpha`, 'al'], ['c', 'c'], [T`\alpha_{net}`, 'an'], ['V', 'V'], ['z', 'z'], ['q', 'q'], ['m', 'm']],
    terms: [['Sharpe ratio', 'Return above the riskless rate per unit of volatility.'], ['autocorrelation', 'Correlation of a series with its own past.'], ['prime broker', 'Bank that finances and processes the trades of a hedge fund.'], ['custodian', 'Institution that holds the assets.'], ['administrator', 'Independent company that keeps the fund’s books and calculates its value.'], ['margin call', 'Demand to deposit additional collateral.'], ['semivariance', 'Variance counting only downward deviations.'], ['convertible arbitrage', 'Buying convertible bonds and selling the share short.'], ['overfitting', 'A model adapted to chance patterns of the past.']],
  });
})();
