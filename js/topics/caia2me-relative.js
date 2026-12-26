/* CAIA Level II · Methods for Alternatives · Relative Value Methods (chapter 24)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));
  const corr = (a, b) => { const x = mean(a), y = mean(b); let u = 0, v = 0, w = 0; a.forEach((q, i) => { u += (q - x) * (b[i] - y); v += (q - x) ** 2; w += (b[i] - y) ** 2; }); return v * w > 0 ? u / Math.sqrt(v * w) : 0; };

  function vizCoint(root) {
    const f = frame(root, 'Correlated or cointegrated?', 'Two shares over 250 days. The tie between prices and the similarity of daily moves are two different things.');
    const k = slider(f.ctr, { label: 'Strength of the tie (daily correction of the spread)', min: 0, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation of daily shocks', min: 0, max: 0.95, step: 0.05, value: 0.2, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Path number', min: 1, max: 30, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const R = rng(40 + s.value), a = [0], b = [0]; for (let i = 0; i < 250; i++) { const x = normal(R), y = c.value * x + Math.sqrt(1 - c.value ** 2) * normal(R), sp_ = a[i] - b[i]; a.push(a[i] - k.value * sp_ / 2 + 0.012 * x); b.push(b[i] + k.value * sp_ / 2 + 0.012 * y); }
      const A = a.map(x => 100 * Math.exp(x)), B = b.map(x => 100 * Math.exp(x)), al = A.concat(B), da = a.slice(1).map((x, i) => x - a[i]), db = b.slice(1).map((x, i) => x - b[i]), sprd = a.map((x, i) => x - b[i]), rg = Math.max(...sprd) - Math.min(...sprd);
      draw(f.plot, { height: 200, x: { domain: [0, 250], label: 'Day', format: n0 }, y: { domain: [Math.min(...al) - 2, Math.max(...al) + 2], label: 'Price', format: n0 }, legend: [{ label: 'share A', color: C1 }, { label: 'share B', color: C2 }], series: [{ type: 'line', data: A.map((y, i) => [i, y]), color: C1, width: 2.4 }, { type: 'line', data: B.map((y, i) => [i, y]), color: C2, width: 2.4 }] });
      f.out.innerHTML = `<span>Measured correlation of returns: <b>${n2(corr(da, db))}</b></span><span>Range of the spread: <b>${p0(rg)}</b></span><span>${k.value >= 0.03 ? 'Spread returns: suitable for a pair' : 'Spread wanders: a pair trade is a gamble'}</span>`;
      explain(f.calc, [
        ['Cointegrated if a combination of log prices is stationary:', T`\ln p_t - a\,\ln s_t = \text{stationary}`],
        [k.value > 0 ? 'Half of a deviation disappears in about:' : 'Without a tie the spread never has to return.', k.value > 0 ? T`\frac{\ln 0.5}{\ln(1 - ${F(k.value, 2)})} = ${F(Math.log(0.5) / Math.log(1 - k.value), 1)}\ \text{days}` : null],
        ['Set the tie to 0 and correlation to 0.95: daily moves are nearly equal, and still the shares slowly drift apart. Then set the tie to 10% and correlation to 0: hardly any similarity from day to day, but prices keep meeting.', null],
      ]);
    }
    upd();
  }

  function vizPair(root) {
    const f = frame(root, 'A pairs trade over one year', 'Spread of log prices; entry at a threshold in standard deviations, exit at the mean. Each trade: 100 long and 100 short.');
    const e = slider(f.ctr, { label: 'Entry threshold (standard deviations)', min: 0.5, max: 3, step: 0.25, value: 1.75, format: n2 }, upd);
    const st = slider(f.ctr, { label: 'Stop-loss at', min: 2, max: 6, step: 0.25, value: 5, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Cost per trade (four transactions)', min: 0, max: 0.02, step: 0.001, value: 0.003, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Break in the relation on day 150 (standard deviations)', min: 0, max: 6, step: 0.5, value: 0, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Path number', min: 1, max: 30, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const R = rng(70 + s.value), z = [0]; for (let i = 0; i < 250; i++) z.push(0.93 * z[i] + Math.sqrt(1 - 0.93 ** 2) * normal(R)); const Z = z.map((x, i) => x + (i >= 150 ? b.value : 0)), sd = 0.03; let pos = 0, en = 0, pl = 0, n = 0, blk = false; const M = [], X = [];
      Z.forEach((x, i) => { if (!pos) { if (blk && Math.abs(x) < 0.5) blk = false; if (!blk && Math.abs(x) >= e.value && Math.abs(x) < st.value) { pos = x > 0 ? -1 : 1; en = x; M.push([i, x]); } } else if (pos * x >= 0 || Math.abs(x) >= st.value) { pl += pos * (x - en) * sd - c.value; n++; if (Math.abs(x) >= st.value) blk = true; pos = 0; X.push([i, x]); } }); const open = pos ? pos * (Z[250] - en) * sd - c.value : 0, al = Z.concat([-e.value, e.value]);
      draw(f.plot, { height: 210, x: { domain: [0, 250], label: 'Day', format: n0 }, y: { domain: [Math.min(...al) - 0.4, Math.max(...al) + 0.4], label: 'Spread (standard deviations)', format: n0 }, legend: [{ label: 'entry', color: C2 }, { label: 'exit', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: e.value, color: C2, dash: true }, { type: 'hline', value: -e.value, color: C2, dash: true }, { type: 'line', data: Z.map((y, i) => [i, y]), color: C1, width: 2 }, ...(M.length ? [{ type: 'points', data: M, color: C2, r: 6 }] : []), ...(X.length ? [{ type: 'points', data: X, color: C3, r: 6 }] : [])] });
      f.out.innerHTML = `<span>Closed trades: <b>${n}</b></span><span>Result: <b>${h1(pl)}</b> of the long side</span>${pos ? `<span>Open position: <b>${h1(open)}</b></span>` : ''}`;
      explain(f.calc, [
        ['Gain of a trade from entry to mean (one standard deviation = 3%):', T`${F(e.value, 2)}\cdot 3\% - ${P(c.value, 1)} = ${P(e.value * sd - c.value, 1)}`],
        ['A low threshold gives many small gains, eaten up by costs; a high one few trades. With a break in the relation (takeover, new product) the spread never returns: this is what the stop-loss is for, even if it closes some good trades, too.', null],
      ]);
    }
    upd();
  }

  function vizCal(root) {
    const f = frame(root, 'Calendar spread', 'Bull spread: long the near contract, short the distant one. 5 contracts of 1,000 barrels.');
    const a = slider(f.ctr, { label: 'Near contract at the start', min: 40, max: 100, step: 0.5, value: 70, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Distant contract at the start', min: 40, max: 100, step: 0.5, value: 73, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'General price change', min: -20, max: 20, step: 0.5, value: -6, format: s1 }, upd);
    const y = slider(f.ctr, { label: 'Additional change of the near contract', min: -8, max: 8, step: 0.25, value: 2, format: s2 }, upd);
    const t = slider(f.ctr, { label: 'Position (1: bull, 2: bear)', min: 1, max: 2, step: 1, value: 1, format: v => (v === 1 ? 'bull' : 'bear') }, upd);
    function upd() {
      const k = t.value === 1 ? 1 : -1, pa = k * (x.value + y.value), pb = -k * x.value, s_ = pa + pb;
      f.plot.innerHTML = table(['Contract', 'Position', 'Start', 'End', 'Gain per barrel'], [['Near', k > 0 ? 'long' : 'short', n2(a.value), n2(a.value + x.value + y.value), s2(pa)], ['Distant', k > 0 ? 'short' : 'long', n2(b.value), n2(b.value + x.value), s2(pb)], ['Spread near − distant', '', s2(a.value - b.value), s2(a.value - b.value + y.value), s2(s_)]], [2]);
      f.out.innerHTML = `<span>Start: <b>${a.value < b.value ? 'contango' : a.value > b.value ? 'backwardation' : 'flat curve'}</b></span><span>Result: <b>${s0(s_ * 5000)}</b></span>`;
      explain(f.calc, [
        ['Only the change in the spread counts:', T`${pr(s_, 2)}\cdot 1{,}000\cdot 5 = ${F(s_ * 5000, 0)}`],
        ['The general price change drops out. The bull spread gains when the near contract becomes scarcer, e.g. in a hard winter; the bear spread when supplies are plentiful. Hence spreads in natural gas resemble a bet on the weather.', null],
      ]);
    }
    upd();
  }

  function vizCrack(root) {
    const f = frame(root, 'Refinery margin: crack spread 3:2:1', '3 barrels of crude oil give 2 barrels of petrol and 1 of heating oil; 42 gallons per barrel.');
    const c = slider(f.ctr, { label: 'Crude oil per barrel', min: 40, max: 120, step: 1, value: 75, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Petrol per gallon', min: 1, max: 4, step: 0.05, value: 2.3, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Heating oil per gallon', min: 1, max: 4, step: 0.05, value: 2.5, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Processing cost per barrel', min: 0, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const out = 2 * 42 * g.value + 42 * h.value, m = (out - 3 * c.value) / 3;
      f.plot.innerHTML = bars([['3 barrels of crude', 3 * c.value, C2], ['2 barrels of petrol', 84 * g.value, C1], ['1 barrel of heating oil', 42 * h.value, C4]].map(([l, v, q]) => ({ label: l, off: 0, w: v / 5.6, color: q, text: n0(v) })));
      f.out.innerHTML = `<span>Crack spread: <b>${n2(m)}</b> per barrel</span><span>After cost: <b>${s2(m - k.value)}</b></span><span>${m > k.value ? 'Refinery locks it in: long crude, short products' : 'Better to run at low capacity: products become scarcer'}</span>`;
      explain(f.calc, [
        ['Per barrel of crude:', T`\frac{2\cdot 42\cdot ${F(g.value, 2)} + 42\cdot ${F(h.value, 2)} - 3\cdot ${c.value}}{3} = ${F(m, 2)}`],
        ['The physical process gives the spread an anchor: if the margin is too low, refineries produce less, and product prices rise; if it is high, everyone produces. Similarly for soya beans: beans, meal, oil (crush spread).', null],
      ]);
    }
    upd();
  }

  function vizCarry(root) {
    const f = frame(root, 'Carry trade', 'Borrow in the cheap currency, invest in the high-interest one.');
    const l = slider(f.ctr, { label: 'Interest in the funding currency', min: 0, max: 0.05, step: 0.0025, value: 0.005, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Interest in the target currency', min: 0, max: 0.12, step: 0.0025, value: 0.055, format: p2 }, upd);
    const x = slider(f.ctr, { label: 'Target currency changes by', min: -0.3, max: 0.15, step: 0.01, value: -0.02, format: h0 }, upd);
    const v = slider(f.ctr, { label: 'Leverage (position / capital)', min: 1, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const r = (1 + h.value) * (1 + x.value) - 1 - l.value, be = (1 + l.value) / (1 + h.value) - 1, X = linspace(-0.3, 0.15, 40), y = X.map(q => v.value * ((1 + h.value) * (1 + q) - 1 - l.value));
      draw(f.plot, { height: 190, x: { domain: [-0.3, 0.15], label: 'Change of the target currency', format: h0 }, y: { domain: [Math.min(...y) - 0.05, Math.max(...y) + 0.05], label: 'Result on capital', format: h0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((q, i) => [q, y[i]]), color: C1, width: 3 }, { type: 'vline', value: be, color: C3 }, { type: 'points', data: [[x.value, v.value * r]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Result on capital: <b>${h1(v.value * r)}</b> a year</span><span>Break-even: <b>${h1(be)}</b></span><span>Total loss at about <b>${h0(Math.max(-1, (1 + l.value - 1 / v.value) / (1 + h.value) - 1))}</b></span>`;
      explain(f.calc, [
        ['Without leverage:', T`${F(1 + h.value, 4)}\cdot ${F(1 + x.value, 2)} - ${F(1 + l.value, 4)} = ${P(r, 2)}`],
        ['Forward rate by covered interest parity:', T`\frac{F}{S} = \frac{${F(1 + l.value, 4)}}{${F(1 + h.value, 4)}} = 1 ${be < 0 ? '-' : '+'} ${P(Math.abs(be), 2)}`],
        ['Whoever hedges with a forward contract earns exactly nothing extra. The carry trade is the open bet that the currency will fall less than the forward rate suggests. Usually it works, occasionally it falls apart in days: a return profile like sold insurance.', null],
      ]);
    }
    upd();
  }

  function vizNeu(root) {
    const f = frame(root, 'How neutral is the portfolio?', 'Long energy shares, short technology shares; capital 100.');
    const L = slider(f.ctr, { label: 'Long (energy)', min: 0, max: 200, step: 5, value: 100, format: n0 }, upd);
    const S = slider(f.ctr, { label: 'Short (technology)', min: 0, max: 200, step: 5, value: 100, format: n0 }, upd);
    const bl = slider(f.ctr, { label: 'Beta of the long side', min: 0.4, max: 1.8, step: 0.05, value: 0.8, format: n2 }, upd);
    const bs = slider(f.ctr, { label: 'Beta of the short side', min: 0.4, max: 1.8, step: 0.05, value: 1.3, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'Market', min: -0.3, max: 0.3, step: 0.01, value: 0.1, format: h0 }, upd);
    function upd() {
      const mon = L.value - S.value, be = L.value * bl.value - S.value * bs.value, r = be * m.value / 100, ok = Math.abs(be) < 3;
      f.plot.innerHTML = table(['Kind of neutrality', 'Measure', 'Value', 'Neutral?'], [['Monetary', 'long − short', s0(mon), Math.abs(mon) < 1 ? 'yes' : 'no'], ['Beta', 'beta-weighted difference', s0(be), ok ? 'yes' : 'no'], ['Sector', 'energy / technology', `${s0(L.value)} / ${s0(-S.value)}`, L.value + S.value === 0 ? 'yes' : 'no']], [1]);
      f.out.innerHTML = `<span>Result through the market: <b>${h1(r)}</b></span><span>Short side needed for beta neutrality: <b>${n0(L.value * bl.value / bs.value)}</b></span>`;
      explain(f.calc, [
        ['Net beta:', T`\frac{${L.value}\cdot ${F(bl.value, 2)} - ${S.value}\cdot ${F(bs.value, 2)}}{100} = ${F(be / 100, 2)}`],
        ['Equal amounts are not enough if betas differ. And even with beta zero the bet “energy against technology” remains: a fall in oil prices hits the portfolio, whatever the market does.', null],
      ]);
    }
    upd();
  }

  const vizRisk = root => caseLab(root, 'What went wrong?', 'Which risk of a pairs trade is it?', [
    ['One of the two firms receives a takeover bid at +45%: the one we had sold short.', 0, '', 'Corporate event: the relation ends.'],
    ['The lender of the shares demands them back in the middle of a price rally.', 1, '', 'Forced purchase at a poor moment.'],
    ['The spread is where it was, but others act slowly, and our investors lose patience.', 2, '', 'Nobody knows when others will join in.'],
    ['Euphoric small investors drive the already expensive share up by a further 20%.', 3, '', 'Price moves further from value.'],
    ['The bank raises margin requirements; positions must be halved.', 4, '', 'Leverage and maturity mismatch.'],
    ['Since the reorganisation the old parameters are no longer valid.', 5, '', 'Estimated relations are not laws of nature.'],
  ], ['Corporate event', 'Short sale', 'Synchronisation', 'Noise traders', 'Financing', 'Model']);

  KT.chapter({
    id: 'caia2me/relative', level: 'C2',
    kicker: 'CAIA Level II · Methods for Alternatives · Chapter 24',
    title: 'Relative Value Methods',
    lead: 'Two dogs on one leash: each runs where it likes, but the distance stays limited. Relative value trading bets on the leash. The art is to recognise which pairs really have one, and to survive until it tightens.',
    tex: T`\htmlClass{c-beta}{\ln p_t} - a\,\htmlClass{c-beta}{\ln s_t} = \htmlClass{c-prem}{\text{spread}}`,
    legend: [['c-beta', 'two prices, each wandering'], ['c-prem', 'the difference, which returns']],
    story: [
      ['rl-pair', '<path d="M8 40 L30 22 L50 34 L72 14 L94 26 L112 12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 48 L30 38 L50 40 L72 32 L94 34 L112 20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Pairs of shares', 'Cointegration'],
      ['rl-com', '<rect x="14" y="20" width="20" height="36" fill="currentColor"/><path d="M42 38 H62 M56 32 L64 38 L56 44" stroke="currentColor" stroke-width="3" fill="none"/><rect x="72" y="12" width="16" height="44" fill="var(--hero-accent)"/><rect x="92" y="28" width="16" height="28" fill="var(--hero-accent)" opacity=".6"/>', 'Commodity spreads', 'Time, place, process'],
      ['rl-cur', '<path d="M12 48 H52" stroke="currentColor" stroke-width="6"/><path d="M68 18 H108" stroke="var(--hero-accent)" stroke-width="6"/><path d="M52 48 L68 18" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 4"/>', 'Rates and currencies', 'Carry trade'],
      ['rl-neu', '<path d="M60 10 V54 M24 20 H96" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="34" r="12" fill="var(--hero-accent)"/><circle cx="96" cy="34" r="12" fill="currentColor"/>', 'Neutral portfolios', 'Neutral to what?'],
    ],
    secs: [
      ['rl-theory', 'Theory', 'Theory: betting on the difference', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Pure arbitrage</b><p>Gain practically without risk or capital.</p></div>
<div><b>Risk arbitrage</b><p>Relative value with remaining risks.</p></div>
<div><b>Spread</b><p>Difference (or ratio) of two prices or rates.</p></div>
<div><b>Convergence</b><p>Return of the spread to normal.</p></div>
<div><b>Stationary</b><p>Mean and variance do not change over time.</p></div>
<div><b>Cointegration</b><p>A combination of two wandering series is stationary.</p></div>
<div><b>Carry</b><p>Return if nothing changes.</p></div>
<div><b>Market neutral</b><p>Low exposure to the market as a whole.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the mid-1980s Morgan Stanley hired Nunzio Tartaglia, an astrophysicist who had also spent years with the Jesuits. He gathered physicists, mathematicians and computer scientists, and had the machine look for shares moving in pairs, ignoring the names of the firms. In 1987 the group is said to have earned 50 million; two years later it was dissolved after losses. Several members took the idea with them; the group is considered the origin of statistical arbitrage. Asked why it worked, Tartaglia said: human beings do not like to trade against nature, which wants them to buy when prices rise. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the leash must have an economic reason</h3>
<p>A spread returns if something draws it back: the same owner structure, the same raw material, a refinery, storage, an exchange right. Without a reason similarity in the past is just coincidence. And even with one there are <b>limits to arbitrage</b>: capital, leverage, patience of investors.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The relation holds in the future.</b> Takeovers, new technology, politics end it.</p>
<p><b>2. The position can be held.</b> Requires credit, borrowed shares, patient investors.</p>
<p><b>3. Trading costs are smaller than the deviation.</b> Four transactions per pair.</p>
<p><b>4. Others will also act.</b> Without them nothing converges.</p>
</div>`],
      ['rl-pair', 'Pairs of shares', 'Pairs of shares', T`
<p><b>Almost pure arbitrage:</b> different riskless rates for borrowing and lending; share + put − call against a loan (put–call parity); the same share on two exchanges. <b>Already risky:</b> a holding company worth less than its stake in the subsidiary: the gap can widen, borrowed shares can be recalled.</p>
<p><b>Four steps:</b> (1) find candidates; (2) wait for divergence beyond a threshold; (3) construct and size the position; (4) exit by rules set in advance: convergence, time limit, or stop-loss.</p>
<div class="fcard"><span class="flabel">Cointegration</span>$$\ln p_t - a\,\ln s_t = \text{stationary}$$</div>
<viz coint>
<viz pair>
<p><b>What is the empirical evidence?</b> A well-known study (Gatev, Goetzmann, Rouwenhorst) found up to 11% a year above Treasury bills, before costs that were later estimated more carefully, with little systematic risk; since the 1990s returns have fallen. Pairs diverging after <i>firm-specific news</i> converge less; those diverging through liquidity shortage converge faster. Pairs traders are <b>contrarians</b>: they buy what has fallen the most, thereby supplying liquidity, and are paid for it.</p>`],
      ['rl-com', 'Commodity spreads', 'Commodity spreads', T`
<table class="t"><tr><th>Spread</th><th>What is compared?</th><th>What draws it back?</th></tr>
<tr><td>Calendar (time)</td><td>two delivery dates</td><td>storage, seasons</td></tr>
<tr><td>Processing: crack, crush</td><td>raw material and products</td><td>capacity utilisation of processors</td></tr>
<tr><td>Substitution</td><td>two interchangeable goods</td><td>consumers or producers switch, slowly</td></tr>
<tr><td>Quality</td><td>two grades</td><td>blending, replacement</td></tr>
<tr><td>Location</td><td>two places</td><td>transport</td></tr></table>
<viz cal>
<viz crack>
<p><b>Who is on the other side?</b> Processors hedge: long input, short output later. Speculators provide liquidity and take over the risk; exchanges demand less margin for genuine hedges.</p>
<div class="fcard"><span class="flabel">Substitution statistic</span>$$z_t = \frac{x_t - \overline{x}_{100}}{s_{100}},\qquad x_t = \text{ratio of log prices}$$</div>
<p>Enter e.g. below −2.75: the product in the numerator is cheap, so buy it and sell the one in the denominator; exit at 0. The thresholds are obtained by optimisation on the past, so they are vulnerable to chance. Substitution spreads are riskier than processing ones, since switching from oil to gas takes years.</p>
<p><b>With physical commodities:</b> <i>storage strategies</i> (buy spot, sell forward, rent a tank) and <i>transportation strategies</i> (buy here, ship there). They need knowledge, equipment, and carry credit and operational risks.</p>`],
      ['rl-cur', 'Rates and currencies', 'Interest rates and currencies', T`
<div class="fcard"><span class="flabel">Covered interest rate parity</span>$$(1 + r_{D})\,\frac{F}{S_0} = 1 + r_{F}$$</div>
<p>$S_0$ and $F$: units of foreign currency for one domestic unit, spot and forward. Hedged, both investments bring the same; a higher interest rate is offset by a forward discount.</p>
<viz carry>
<p><b>Three risks of the carry trade:</b> funding becomes more expensive; the funding currency appreciates; the target investment brings less than expected. In an efficient market the expected gain would be compensation for systematic risk only. Empirically carry trades have earned money on average, with rare severe losses, preferably at the same time as shares.</p>
<p>Carry trades also exist within one currency (short maturities finance long ones) and in volatility. On derivatives for this: <a href="#/cfa1der/swaps">Swaps</a>.</p>`],
      ['rl-neu', 'Neutral portfolios', 'Neutral to what? Risks of a portfolio of pairs', T`
<viz neu>
<p><b>Beta zero is not independence.</b> If $Y = X^2$, the two are uncorrelated, but completely dependent. Portfolios with options may have beta zero and still collapse in each large move.</p>
<viz risk>
<table class="t"><tr><th>Risk</th><th>Diversifiable?</th></tr>
<tr><td>Noise traders, single events</td><td>largely</td></tr>
<tr><td>Takeover waves, fundamental changes of a sector</td><td>partly</td></tr>
<tr><td>Synchronisation, liquidity, financing, short sale</td><td>hardly: hit all pairs at once</td></tr>
<tr><td>Model</td><td>hardly: the same error in all pairs</td></tr></table>
<p><b>Should a perfectly neutral strategy earn anything?</b> In an efficient market only the riskless rate. Whatever exceeds it is either skill, or payment for supplied liquidity and hidden risks. In August 2007 many neutral share funds lost large sums within days while the market hardly moved: they held the same pairs and all reduced leverage at once.</p>`],
      ['rl-prac', 'In practice', 'How is it done in practice? One pair, 63 days', T`
<ol class="steps">
<li><b>Search</b><span class="who">computer</span><p>1,800 shares, 21 sectors, 74,000 pairs: 212 pass the cointegration test.</p></li>
<li><b>Reason</b><span class="who">analyst</span><p>Only those with a comprehensible link remain: 58. Two toll road operators are among them.</p></li>
<li><b>Signal</b><p>Spread at −2.3 standard deviations. No news; a large fund had to sell.</p></li>
<li><b>Size</b><p>Long 4.0 million, short 3.4 million (betas 0.72 and 0.85); 0.4% of capital at risk.</p></li>
<li><b>Borrowed shares</b><span class="who">trader</span><p>Fee 0.6%, recall risk low; lender confirms 30 days.</p></li>
<li><b>Day 18</b><p>−3.1. Rule: no addition, stop at −4.</p></li>
<li><b>Day 63</b><p>Spread at −0.2, closed: +5.1% on the long side, after costs 4.3%.</p></li>
<li><b>Overall</b><p>Of 40 pairs in the quarter 26 gain, 14 lose; contribution of the market 0.1%.</p></li>
</ol>`],
    ],
    viz: { coint: vizCoint, pair: vizPair, cal: vizCal, crack: vizCrack, carry: vizCarry, neu: vizNeu, risk: vizRisk },
    qa: [
      ['Explain the difference between correlation and cointegration, and why pairs trading needs the latter.', 'Correlation measures how similar short-term returns are; cointegration states that a combination of price levels is stationary, i.e. that deviations return. Two shares can be highly correlated and slowly drift apart, or be weakly correlated and stay tied. As a pairs trade earns from the return of the spread, it needs cointegration.', ['returns vs levels', 'stationary spread', 'examples']],
      ['Describe the four steps of a pairs-trading strategy.', 'Identify candidates by statistical or fundamental analysis; monitor for divergence beyond a threshold; construct the portfolio: long the relatively cheap, short the expensive one, sized for neutrality; and exit by rules mostly set in advance: convergence, time limit, or maximum loss.', ['candidates', 'threshold', 'size, exit']],
      ['Name and explain three types of commodity spread.', 'Calendar spreads compare delivery dates and depend on storage and seasons. Processing spreads compare a raw material with its products, such as crude oil and petrol (crack) or soya beans, meal and oil (crush), and represent processing margins. Substitution, quality and location spreads compare interchangeable goods, grades and places.', ['calendar', 'crack, crush', 'substitution, location']],
      ['State covered interest rate parity, and explain the risks of a carry trade.', 'The return on a domestic investment equals the hedged return on a foreign one: (1 + r_D)·F/S₀ = 1 + r_F. The carry trade leaves the currency unhedged. It loses if the funding currency appreciates by more than the interest difference, if funding becomes more expensive, or if the investment disappoints. Losses are rare, large, and typically occur in crises.', ['parity', 'unhedged', 'crash risk']],
      ['Distinguish monetary, beta and sector neutrality. Is a beta-neutral portfolio free from market risk?', 'Monetary: long and short amounts are equal. Beta: beta-weighted exposures are equal. Sector: exposures are balanced within each industry. A beta-neutral portfolio is only linearly uncorrelated with the market: nonlinear exposures, sectors, credit, liquidity and changes in beta remain.', ['three definitions', 'linear only', 'remaining risks']],
    ],
    probs: [
      ['Calendar spread (3 points)', 'A trader sells July at 62.40 and buys December at 66.10 (4 contracts of 1,000). Later: July 58.20, December 63.05. Name of the position, result?', [
        ['Name', 'Bear calendar spread: short near, long distant.'],
        ['Parts', T`$$62.40 - 58.20 = +4.20;\quad 63.05 - 66.10 = -3.05$$`],
        ['Total', T`$$1.15\cdot 1{,}000\cdot 4 = 4{,}600$$`],
        ['Check', T`$$\text{contango from } 3.70 \text{ to } 4.85:\ +1.15$$`]]],
      ['Crack spread (3 points)', 'Crude 82; petrol 2.55 and heating oil 2.70 per gallon. 3:2:1 margin per barrel? What does it become if crude rises by 6 and products by 0.10 each?', [
        ['Now', T`$$\frac{84\cdot 2.55 + 42\cdot 2.70 - 246}{3} = \frac{81.6}{3} = 27.20$$`],
        ['After', T`$$27.20 + 4.20 - 6 = 25.40$$`]]],
      ['Interest parity (3 points)', 'Domestic rate 5%, foreign 2%, spot 1.20 foreign units per domestic unit. Forward rate? What would an arbitrageur do at 1.185?', [
        ['F', T`$$1.20\cdot\frac{1.02}{1.05} = 1.1657$$`],
        ['At 1.185', T`$$1.05\cdot 1.185/1.20 = 1.0369 \gt 1.02$$`],
        ['Trade', 'Borrow foreign currency, change it spot, invest at home, sell the domestic currency forward: 1.69% without risk.']]],
      ['Holding company (3 points)', 'H owns 60% of the shares of T. Both have 50 million shares; H trades at 38, T at 70. Implicit value of H’s other business? Trade per 100 H shares? Main risk?', [
        ['Value', T`$$38 - 0.6\cdot 70 = -4\ \text{per share}$$`],
        ['Trade', 'Buy 100 H, sell 60 T short: receive 4,200, pay 3,800.'],
        ['Risk', 'The gap may widen; T shares recalled; H has debts or taxes explaining the discount.']]],
      ['Neutrality (3 points)', 'Long 80 with beta 1.25; what short amount with beta 0.9 is beta neutral? Is this portfolio monetary neutral? Result if the market falls by 10%, long side +1% and short side −0.5% specific return?', [
        ['Short', T`$$80\cdot 1.25/0.9 = 111.1$$`],
        ['Monetary', T`$$80 - 111.1 = -31.1:\ \text{no}$$`],
        ['Result', T`$$80\cdot(-11.5\%) + 111.1\cdot 9.5\% = -9.2 + 10.56 = +1.36$$`]]],
    ],
    vignette: '<p><b>Case.</b> Thornbury Relative Value runs three books. <b>Shares:</b> two brewers whose daily returns have a correlation of 0.35; the difference of their log prices has a constant mean and a standard deviation of 4%; now it is 10% above the mean (A expensive). Entry at 2, stop at 4 standard deviations. Long and short 10 million each; betas 0.7 (B) and 1.0 (A).</p><p><b>Commodities:</b> manager Yusuf Brandt is long June and short November natural gas, 20 contracts of 10,000 units; the near contract rises by 0.12, the distant one by 0.05. <b>Currencies:</b> borrowing at 1%, investing at 6.5%, unhedged, leverage 5. A trainee asks: “Why not hedge the currency and keep the 5.5%?”</p>',
    mcq: [
      ['Are the brewers suitable as a pair despite a correlation of 0.35?', ['yes, as the spread is stationary', 'no, correlation must exceed 0.8', 'only if betas are equal', 'only in a rising market'], 0, 'What matters is that the difference keeps returning to its mean. Daily correlation says nothing about this.'],
      ['Signal at present:', ['2.5 standard deviations: enter', '0.4 standard deviations: wait', '4 standard deviations: stop', 'no signal'], 0, '10% / 4%.'],
      ['The position:', ['long B, short A', 'long A, short B', 'long both', 'short both'], 0, 'The spread is 10/4 = 2.5 deviations wide, thus above the entry threshold. The expensive share is sold and the cheap one bought.'],
      ['The position is:', ['monetary neutral, but not beta neutral', 'beta neutral, but not monetary neutral', 'both', 'neither'], 0, 'Both sides are 10 million, but the beta is 0.7 − 1.0 = −0.3 for each unit. If the market rises, the position loses.'],
      ['Net beta exposure:', ['−3 million', '+3 million', '0', '−17 million'], 0, '10 · 0.7 − 10 · 1.0.'],
      ['Brandt’s position is a:', ['bull calendar spread', 'bear calendar spread', 'crack spread', 'location spread'], 0, 'It gains if the near contract rises faster than the distant one, typically with scarcity: here 20 · 10,000 · 0.07 = 14,000.'],
      ['His result:', ['+14,000', '+24,000', '−14,000', '+34,000'], 0, '(0.12 − 0.05) · 10,000 · 20.'],
      ['Yearly carry on capital with unchanged exchange rates:', ['27.5%', '5.5%', '32.5%', '6.5%'], 0, '5 · 5.5%.'],
      ['Break-even change of the target currency:', ['about −5.2%', '−1.0%', '−6.5%', '0%'], 0, '1.01 / 1.065 − 1.'],
      ['Answer to the trainee:', ['the forward discount would absorb the 5.5%', 'hedging is prohibited', 'the hedge would double the return', 'it would reduce only the leverage'], 0, 'Covered interest parity.'],
      ['Which risk hits all pairs at the same time?', ['withdrawal of financing', 'a takeover bid for one brewer', 'a noise trader in one share', 'a new product'], 0, 'If banks call in loans, many funds have to close the same positions. Spreads then widen everywhere, as in August 2007.'],
      ['The study on pairs trading suggests that spreads arising from firm-specific news:', ['converge less', 'converge faster', 'do not exist', 'are riskless'], 0, 'News on one firm changes its value permanently. Temporary shortages of liquidity, on the other hand, disappear again.'],
    ],
    sum: {
      formulas: [['cointegration', T`$\ln p_t - a\ln s_t$ stationary`, ''], ['calendar spread', 'change in spread · size · number', ''], ['crack 3:2:1', '(2·42·petrol + 42·heating oil − 3·crude)/3', 'per barrel'], ['covered parity', T`$(1+r_D)F/S_0 = 1+r_F$`, ''], ['beta neutrality', T`$L\beta_L = S\beta_S$`, '']],
      mistakes: [['High correlation = good pair.', 'Cointegration.'], ['Equal amounts = neutral.', 'Look at betas, sectors.'], ['Carry = riskless interest.', 'The currency is open.'], ['Arbitrage has no risk.', 'It may diverge further.']],
      terms: [['crush spread', 'soya beans against meal and oil'], ['short squeeze', 'forced repurchases drive the price up'], ['contrarian', 'acts against the recent movement'], ['funding currency', 'currency in which one borrows'], ['basis', 'difference between spot and futures price'], ['stop-loss', 'limit at which a loss is realised']],
      goals: [['Pairs of shares', '<a href="#rl-pair">Part 1</a>, T1–T2, P4'], ['Commodity spreads', '<a href="#rl-com">Part 2</a>, T3, P1–P2'], ['Rates and currencies', '<a href="#rl-cur">Part 3</a>, T4, P3'], ['Neutral portfolios', '<a href="#rl-neu">Part 4</a>, T5, P5']],
      note: 'Previous: <a href="#/caia2me/multivariate">Multivariate Empirical Methods</a>. Next: <a href="#/caia2me/reval">Valuing Private Real Estate</a>.',
    },
    defs: { p: ['Price of the first share', ''], s: ['Price of the second share', ''], a: ['Constant relating the two', ''], z: ['Test statistic', 'deviation in standard deviations'], x: ['Ratio of log prices', ''], xb: ['100-day average of the ratio', ''], sd: ['100-day standard deviation', ''], rD: ['Domestic interest rate', ''], rF: ['Foreign interest rate', ''], F: ['Forward exchange rate', 'foreign units per domestic unit'], S0: ['Spot exchange rate', 'foreign units per domestic unit'], bL: ['Beta of the long side', ''], bS: ['Beta of the short side', ''] },
    symbols: [['p_t', 'p'], ['s_t', 's'], ['a', 'a'], ['z_t', 'z'], ['x_t', 'x'], [T`\overline{x}_{100}`, 'xb'], ['s_{100}', 'sd'], ['r_{D}', 'rD'], ['r_D', 'rD'], ['r_{F}', 'rF'], ['r_F', 'rF'], ['F', 'F'], ['S_0', 'S0'], [T`\beta_L`, 'bL'], [T`\beta_S`, 'bS']],
    terms: [['contango', 'Distant futures are more expensive than near ones.'], ['backwardation', 'Near futures are more expensive than distant ones.'], ['put–call parity', 'Relation between the prices of a call, a put and the share.'], ['short sale', 'Sale of borrowed securities.'], ['margin', 'Security deposit.'], ['market neutral', 'With low exposure to the market.'], ['log prices', 'Natural logarithms of prices.']],
  });
})();
