/* CAIA Level I · Hedge Funds · Structure of the Hedge Fund Industry
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normPdf, normCdf, mean, sdev, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizFee(root) {
    const f = frame(root, 'What remains of the gain?', 'Starting value 200 million = high-water mark. Management fee on the starting value; the incentive fee applies to profit after management fee (and above a hard hurdle).');
    const g = slider(f.ctr, { label: 'Return before fees', min: -0.2, max: 0.5, step: 0.01, value: 0.15, format: h0 }, upd);
    const m = slider(f.ctr, { label: 'Management fee', min: 0, max: 0.03, step: 0.0025, value: 0.015, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Incentive fee', min: 0, max: 0.4, step: 0.025, value: 0.2, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Hard hurdle', min: 0, max: 0.1, step: 0.005, value: 0, format: p1 }, upd);
    function upd() {
      const G = 200 * (1 + g.value), M = 200 * m.value, b = G - M - 200 * (1 + h.value), I = i.value * Math.max(b, 0), N = G - M - I;
      f.plot.innerHTML = bars([['Before fees', G, C1], ['Management fee', M, C2], ['Incentive fee', I, C5], ['To investors', N, C3]].map(([t, v, c]) => ({ label: t, off: 0, w: Math.min(100, 100 * v / 300), color: c, text: n2(v) })));
      f.out.innerHTML = `<span>Net return: <b>${h1(N / 200 - 1)}</b></span><span>Fees: <b>${n2(M + I)} million</b>${G > 200 ? ' = ' + p0((M + I) / (G - 200)) + ' of the gain' : ', although it lost'}</span>`;
      explain(f.calc, [
        ['Management fee:', T`200\cdot ${P(m.value, 2)} = ${F(M, 2)}`],
        ['Basis of the incentive fee:', T`${F(G, 1)} - ${F(M, 2)} - 200\cdot ${F(1 + h.value, 3)} = ${F(b, 2)}`],
        ['Incentive fee:', T`${P(i.value, 1)}\cdot\max(${F(b, 2)}, 0) = ${F(I, 2)}`],
        ['Net value:', T`${F(G, 1)} - ${F(M, 2)} - ${F(I, 2)} = ${F(N, 2)}`],
        ['Backwards, without a hurdle: if the investors gained 24 with a fee of 20%, profit after management fee was 24 / 0.8 = 30, and the incentive fee 6.', null],
      ]);
    }
    upd();
  }

  function vizHWM(root) {
    const f = frame(root, 'High-water mark, year by year', 'Gross returns in five years; management fee 2%, incentive fee 20%. One year’s return can be changed.');
    const a = slider(f.ctr, { label: 'Return of year 2', min: -0.4, max: 0.3, step: 0.01, value: -0.15, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Return of year 3', min: -0.3, max: 0.4, step: 0.01, value: 0.12, format: h0 }, upd);
    const w = slider(f.ctr, { label: 'With high-water mark? (1 = yes)', min: 0, max: 1, step: 1, value: 1, format: v => v ? 'yes' : 'no' }, upd);
    function upd() {
      const R = [0.18, a.value, b.value, 0.14, 0.1]; let N = 100, H = 100, tot = 0; const rows = [], A = [[0, 100]], Hs = [[0, 100]];
      R.forEach((r, k) => { const s = N, G = N * (1 + r), M = s * 0.02, base = w.value ? Math.max(H, 0) : s, I = 0.2 * Math.max(G - M - base, 0); N = G - M - I; if (I > 0 || N > H) H = Math.max(H, N); tot += M + I; rows.push([k + 1, h0(r), n1(G), n1(M), n1(I), '<b>' + n1(N) + '</b>', n1(H)]); A.push([k + 1, N]); Hs.push([k + 1, H]); });
      const ys = [...A, ...Hs].map(q => q[1]);
      draw(f.plot, { height: 190, x: { domain: [0, 5], label: 'Year', format: n0 }, y: { domain: [Math.min(...ys) - 5, Math.max(...ys) + 5], label: 'Net asset value', format: n0 }, legend: [{ label: 'net asset value', color: C1 }, { label: 'high-water mark', color: C4 }], series: [{ type: 'line', data: Hs, color: C4, dash: true, width: 2.5 }, { type: 'line', data: A, color: C1, width: 3 }] });
      f.plot.insertAdjacentHTML('beforeend', table(['Year', 'Return', 'Before fees', 'Management', 'Incentive', 'NAV', 'HWM'], rows));
      f.out.innerHTML = `<span>Fees altogether: <b>${n1(tot)}</b></span><span>Final value: <b>${n1(N)}</b></span>`;
      explain(f.calc, [
        ['Year 1:', T`118 - 2 - 0.2\cdot(118 - 2 - 100) = 112.8`],
        [w.value ? 'In later years the incentive fee is due only on the part above the highest value on which a fee has been paid.' : 'Without a high-water mark the investors pay for the recovery of their own loss, too.', null],
        ['A deep fall takes the manager’s option far out of the money: no fee in sight for years. Then many simply close the fund, and start another with a fresh mark.', null],
      ]);
    }
    upd();
  }

  function vizAnn(root) {
    const f = frame(root, 'What is the stream of fees worth?', 'Constant return, nobody enters or leaves; discounted at the same return. Share of the present value of the fund that goes to the manager.');
    const r = slider(f.ctr, { label: 'Return before fees', min: 0.03, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Management fee', min: 0, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Incentive fee', min: 0, max: 0.3, step: 0.025, value: 0.2, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const net = r.value - m.value - i.value * Math.max(r.value - m.value, 0), s = t => 1 - ((1 + net) / (1 + r.value)) ** t, X = linspace(0, 30, 60);
      draw(f.plot, { height: 210, x: { domain: [0, 30], label: 'Years', format: n0 }, y: { domain: [0, Math.max(0.05, s(30) * 1.1)], label: 'Share of the manager', format: p0 }, series: [{ type: 'line', data: X.map(t => [t, s(t)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, s(n.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Net return of investors: <b>${p1(net)}</b></span><span>Present value of fees: <b>${p1(s(n.value))}</b> of the capital</span>`;
      explain(f.calc, [
        ['Net return:', T`${P(r.value, 0)} - ${P(m.value, 2)} - ${P(i.value, 1)}\cdot(${P(r.value, 0)} - ${P(m.value, 2)}) = ${P(net, 2)}`],
        ['Present value of what investors get back:', T`\left(\frac{${F(1 + net, 4)}}{${F(1 + r.value, 2)}}\right)^{${n.value}} = ${P(1 - s(n.value), 1)}`],
        ['The rest is the manager’s:', T`1 - ${F(1 - s(n.value), 3)} = ${P(s(n.value), 1)}`],
        ['Annuity view: the manager’s most valuable asset is <b>survival</b>. It argues for caution.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'The incentive fee is a call option', 'Fund of 500 million, incentive fee 20%, one year; interest zero. Value by Black–Scholes and by the at-the-money approximation.');
    const v = slider(f.ctr, { label: 'Volatility of the fund', min: 0.02, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'High-water mark / net asset value', min: 0.9, max: 1.6, step: 0.01, value: 1, format: n2 }, upd);
    const i = slider(f.ctr, { label: 'Incentive fee', min: 0.05, max: 0.3, step: 0.025, value: 0.2, format: p1 }, upd);
    function upd() {
      const bs = (s, k) => { const d = (-Math.log(k) + s * s / 2) / s; return 500 * i.value * (normCdf(d) - k * normCdf(d - s)); }, V = bs(v.value, h.value), ap = 0.4 * i.value * 500 * v.value, X = linspace(0.02, 0.4, 60), ys = X.map(s => bs(s, h.value));
      draw(f.plot, { height: 210, x: { domain: [0, 0.4], label: 'Volatility of the fund', format: p0 }, y: { domain: [0, Math.max(...ys, V, 5) * 1.08], label: 'Value of the fee option (million)', format: n0 }, series: [{ type: 'line', data: X.map((s, k) => [s, ys[k]]), color: C1, width: 3 }, { type: 'points', data: [[v.value, V]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Value of the option: <b>${n2(V)} million</b></span>${Math.abs(h.value - 1) < 0.005 ? `<span>Approximation: ${n2(ap)}</span>` : `<span>At the money it would be ${n2(ap)}</span>`}<span>If volatility doubles: <b>${h0(bs(2 * v.value, h.value) / Math.max(V, 1e-9) - 1).replace('+Infinity%', 'many times')}</b></span>`;
      explain(f.calc, [
        ['Payoff at year-end:', T`${P(i.value, 1)}\cdot\max(\text{NAV} - ${F(500 * h.value, 0)},\ 0)`],
        ['At-the-money approximation:', T`0.4\cdot ${F(i.value, 3)}\cdot 500\cdot ${F(v.value, 2)} = ${F(ap, 2)}`],
        [h.value > 1.05 ? 'The fund is under water: the option can be rescued almost only by higher volatility. This is where the temptation to gamble is the greatest.' : 'Near the mark, the value is proportional to volatility.', null],
        ['Option view: the fee rewards <b>volatility</b>, too, not only skill. What works against it: own money in the fund, reputation, and future fees.', null],
      ]);
    }
    upd();
  }

  const vizClass = root => caseLab(root, 'Which group?', 'Four main groups by the source of risk.', [
    ['Shares 100% long, 60% short: picks stocks, net exposure 40%.', 0, '', 'Equity: retains market risk.'],
    ['Buys the target after the announcement of a merger, sells the acquirer.', 1, '', 'Event-driven: sells insurance against the failure of the deal.'],
    ['Buys a convertible bond and sells the share short.', 2, '', 'Relative value: two related securities.'],
    ['Follows trends in 60 futures markets by a computer program.', 3, '', 'Macro and managed futures.'],
    ['Holds bonds of a company in bankruptcy proceedings.', 1, '', 'Distressed: event-driven.'],
    ['Permanently short in overvalued shares.', 0, '', 'Short bias: strongly negative beta, but it belongs to the equity group.'],
    ['Bets that the central bank will give up a fixed exchange rate.', 3, '', 'Global macro.'],
  ], ['Equity', 'Event-driven', 'Relative value', 'Macro, managed futures']);

  function vizShort(root) {
    const f = frame(root, 'Insurer’s returns', 'Each month a small premium; in a rare event a large loss. Leverage multiplies both.');
    const g = slider(f.ctr, { label: 'Monthly premium', min: 0.002, max: 0.015, step: 0.001, value: 0.007, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Monthly probability of an event', min: 0.002, max: 0.05, step: 0.002, value: 0.01, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss in an event', min: 0.02, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Leverage', min: 1, max: 5, step: 0.5, value: 1, format: v => n1(v) + '×' }, upd);
    let seed = 2; button(f, 'Another ten years', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed); let c = 100; const D = [[0, 100]]; let ev = 0; for (let t = 1; t <= 120; t++) { const e = R() < p.value; if (e) ev++; const r = k.value * (e ? -l.value : g.value + 0.004 * normal(R)); c = Math.max(c * (1 + r), 0.01); D.push([t / 12, c]); }
      const m = (1 - p.value) * g.value - p.value * l.value, d = g.value + l.value, v = Math.sqrt(p.value * (1 - p.value)) * d, sk = -(1 - 2 * p.value) / Math.sqrt(p.value * (1 - p.value)), ys = D.map(q => q[1]);
      draw(f.plot, { height: 200, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [Math.min(...ys) * 0.9, Math.max(...ys) * 1.08], label: 'Value', format: n0 }, series: [{ type: 'line', data: D, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Expected yearly return: <b>${h1(12 * m * k.value)}</b></span><span>Skewness: <b>${n1(sk)}</b></span><span>Events in this decade: <b>${ev}</b></span><span>Decade without an event: ${p0((1 - p.value) ** 120)}</span>`;
      explain(f.calc, [
        ['Expected monthly return:', T`${F(1 - p.value, 3)}\cdot ${P(g.value, 1)} - ${F(p.value, 3)}\cdot ${P(l.value, 0)} = ${P(m, 2)}`],
        ['Chance that nothing happens for ten years:', T`(1 - ${F(p.value, 3)})^{120} = ${P((1 - p.value) ** 120, 0)}`],
        ['Merger arbitrage and relative value historically had low volatility, but strongly negative skewness and high kurtosis. This is <b>short volatility</b>: it does not appear in the balance sheet, only in the event.', null],
      ]);
    }
    upd();
  }

  function vizBias(root) {
    const f = frame(root, 'From the published average to the investor’s return', 'Average return of a database is 10%. How much do we subtract for each bias? Ranges by literature: survivorship 2–5, backfill 1–5 points.');
    const a = slider(f.ctr, { label: 'Survivorship bias', min: 0, max: 0.05, step: 0.0025, value: 0.0275, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Backfill (instant history) bias', min: 0, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Liquidation bias', min: 0, max: 0.02, step: 0.0025, value: 0.005, format: p2 }, upd);
    function upd() {
      const x = 0.1 - a.value - b.value - c.value;
      f.plot.innerHTML = bars([['Database average', 0.1, C1], ['Survivorship', -a.value, C2], ['Backfill', -b.value, C2], ['Liquidation', -c.value, C2], ['What remains', x, C3]].map(([t, v, q]) => ({ label: t, ...mid(v, 450), color: q, text: h2(v) })));
      f.out.innerHTML = `<span>Corrected return: <b>${p2(x)}</b></span><span>In 10 years, 100 becomes <b>${n0(100 * (1 + x) ** 10)}</b> and not ${n0(100 * 1.1 ** 10)}</span>`;
      explain(f.calc, [
        ['Correction (simplified, by addition):', T`10\% - ${P(a.value, 2)} - ${P(b.value, 2)} - ${P(c.value, 2)} = ${P(x, 2)}`],
        ['Published indices are usually computed with those funds which were alive <b>at the time</b>, so survivorship bias is mainly in databases, and in indices constructed afterwards from them. Always ask how the average was made.', null],
      ]);
    }
    upd();
  }

  function vizIndex(root) {
    const f = frame(root, 'Equal or asset-weighted?', 'Three groups: 6 giants with 80% of assets, 34 medium ones with 18%, 60 small ones with 2%.');
    const a = slider(f.ctr, { label: 'Return of the giants', min: -0.2, max: 0.3, step: 0.01, value: 0.05, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Return of the medium ones', min: -0.2, max: 0.3, step: 0.01, value: 0.08, format: h0 }, upd);
    const c = slider(f.ctr, { label: 'Return of the small ones', min: -0.2, max: 0.3, step: 0.01, value: 0.12, format: h0 }, upd);
    const z = slider(f.ctr, { label: 'Share of small funds that do not report', min: 0, max: 0.9, step: 0.05, value: 0.3, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Return of the silent ones', min: -0.3, max: 0.2, step: 0.01, value: -0.08, format: h0 }, upd);
    function upd() {
      const sm = (1 - z.value) * c.value + z.value * x.value, ns = 60 * (1 - z.value), eq = (6 * a.value + 34 * b.value + ns * c.value) / (40 + ns), tr = (6 * a.value + 34 * b.value + 60 * sm) / 100, as = (0.8 * a.value + 0.18 * b.value + 0.02 * (1 - z.value) * c.value) / (0.98 + 0.02 * (1 - z.value));
      f.plot.innerHTML = bars([['Equal-weighted index', eq, C1], ['Asset-weighted index', as, C4], ['Average of all funds', tr, C2]].map(([t, v, q]) => ({ label: t, ...mid(v, 160), color: q, text: h1(v) })));
      f.out.innerHTML = `<span>Difference of the two indices: <b>${h1(eq - as)}</b></span><span>Selection bias of the equal-weighted one: <b>${h1(eq - tr)}</b></span>`;
      explain(f.calc, [
        ['Equal-weighted, of those reporting:', T`\frac{6\cdot(${P(a.value, 0)}) + 34\cdot(${P(b.value, 0)}) + ${F(ns, 0)}\cdot(${P(c.value, 0)})}{${F(40 + ns, 0)}} = ${P(eq, 1)}`],
        ['Asset-weighted: the giants decide', T`\approx 0.80\cdot(${P(a.value, 0)}) + 0.18\cdot(${P(b.value, 0)}) + \dots = ${P(as, 1)}`],
        ['Equal weighting shows a typical fund, asset weighting a typical <b>euro</b>. The index is not the market: reporting is voluntary, and the overlap among databases is small.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1hf/industry', level: 'C1',
    kicker: 'CAIA Level I · Hedge Funds',
    title: 'Structure of the Hedge Fund Industry',
    lead: 'What makes a fund a hedge fund, and what does its manager live on? We look at the fee from two sides, as an annuity and as an option, sort the strategies by the risk they sell insurance against, and see how many ways a hedge fund index can flatter.',
    tex: T`\text{fee} = \htmlClass{c-beta}{m}\cdot NAV + \htmlClass{c-prem}{i}\cdot\max(E - B,\ 0)`,
    legend: [['c-beta', 'management fee'], ['c-prem', 'incentive fee: a call option']],
    story: [
      ['hi-what', '<path d="M60 6 V58 M20 18 H100 M20 18 L8 40 H32 Z M100 18 L88 40 H112 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M42 58 H78" stroke="var(--hero-accent)" stroke-width="6"/>', 'What is a hedge fund?', 'Three elements, six freedoms'],
      ['hi-fee', '<path d="M8 50 H60 L108 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 56 H112" stroke="currentColor" stroke-width="4"/>', 'Fees and incentives', 'High-water mark, annuity, option'],
      ['hi-class', '<rect x="14" y="8" width="40" height="22" fill="currentColor"/><rect x="66" y="8" width="40" height="22" fill="var(--hero-accent)"/><rect x="14" y="36" width="40" height="22" fill="var(--hero-accent)"/><rect x="66" y="36" width="40" height="22" fill="currentColor"/>', 'Strategies and programme', 'Classification, short volatility'],
      ['hi-index', '<path d="M8 50 L30 36 L52 42 L76 22 L112 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 56 L30 46 L52 52 L76 40 L112 34" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/>', 'Indices and biases', 'What is missing from the average?'],
    ],
    secs: [
      ['hi-theory', 'Theory', 'Theory: freedom in return for a fee', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Hedge fund</b><p>Private investment pool with performance fee and free choice of tools.</p></div>
<div><b>2 and 20</b><p>2% of assets and 20% of profit as a fee.</p></div>
<div><b>High-water mark</b><p>Highest net asset value on which an incentive fee has been paid.</p></div>
<div><b>Hurdle rate</b><p>Return below which there is no incentive fee.</p></div>
<div><b>Safe harbor</b><p>Exemption from stricter rules under certain conditions.</p></div>
<div><b>Absolute return</b><p>Aim: positive in every market.</p></div>
<div><b>Short volatility</b><p>Loses when volatility jumps.</p></div>
<div><b>Backfill bias</b><p>The fund enters the database with its favourable past.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1949 the sociologist and journalist <b>Alfred Winslow Jones</b> bought undervalued shares and sold overvalued ones short, with leverage, for a fee of 20% of profit. He claimed that he took the 20% from the Phoenician captains, who kept a fifth of the profit of a successful voyage. A magazine article in 1966 made him famous, and within two years more than a hundred imitators sprang up; most of them forgot about the hedging, and disappeared in the fall of the early 1970s. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Someone looks after our garden in return for a fifth of the <i>growth</i> of the crop, but does not pay if everything dries up. This person will water it diligently, and will also try risky, exotic plants. <b>The incentive fee does two things at the same time: it brings the interests closer, and it gives an option away. The whole art is in the balance of the two.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The net asset value is true.</b> Fees are paid on it; with illiquid assets the manager has a say in it.</p>
<p><b>2. The investor understands the strategy.</b> Regulation is looser because it assumes sophisticated participants.</p>
<p><b>3. Volatility describes risk.</b> For strategies that sell insurance it does not.</p>
<p><b>4. The index represents the industry.</b> Reporting is voluntary, and many funds are closed.</p>
</div>`],
      ['hi-what', 'What is it?', 'What makes a hedge fund?', T`
<p><b>Three elements:</b> (1) privately organised in most countries; (2) usually has a performance-based fee; (3) can use tools that ordinary funds cannot, or only to a limited extent.</p>
<p><b>Six freedoms:</b> unlisted securities · leverage · derivatives · short selling · exotic, structured investments · more active and more dynamic trading.</p>
<table class="t"><tr><th></th><th>Mutual fund</th><th>Hedge fund</th></tr>
<tr><td>Who may enter?</td><td>anybody</td><td>accredited, qualified investors</td></tr>
<tr><td>Fee</td><td>on assets, restricted</td><td>negotiable, with incentive fee</td></tr>
<tr><td>Leverage, shorting</td><td>limited</td><td>hardly limited</td></tr>
<tr><td>Redemption</td><td>daily</td><td>monthly or quarterly, with notice and lock-up</td></tr>
<tr><td>Measured against</td><td>an index (relative return)</td><td>zero or cash (absolute return)</td></tr>
<tr><td>Disclosure</td><td>detailed, regulated</td><td>by agreement</td></tr></table>
<deal str>
<h3>The industry</h3>
<p>Assets grew fast until 2007. In 2008 and 2009 the industry shrank by about a quarter through losses and withdrawals together. Since then <b>consolidation</b> has been typical: well over 90% of assets are managed by firms above half a billion dollars, because institutional due diligence, compliance and technology are expensive. Mortality is high: a fund lives for a few years on average; large funds with low volatility live longer.</p>`],
      ['hi-fee', 'Fees', 'Fees: annuity and option', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Incentive fee</span>$$i\cdot\max(ENAV - BNAV,\ 0)$$</div><div class="fcard"><span class="flabel">At-the-money approximation</span>$$\approx 0.4\cdot i\cdot NAV\cdot\sigma$$</div></div>
<viz fee>
<viz hwm>
<viz ann>
<viz opt>
<table class="t"><tr><th></th><th>Annuity view</th><th>Option view</th></tr>
<tr><td>Horizon</td><td>many years</td><td>until the end of the year</td></tr>
<tr><td>What is valuable?</td><td>survival, growing assets</td><td>volatility</td></tr>
<tr><td>Effect on risk-taking</td><td>caution</td><td>courage, especially below the mark</td></tr></table>
<h3>Behaviour of managers</h3>
<ul><li>After good years they often take less risk; after a loss more, until closing the fund seems better.</li>
<li>Reported returns are higher in December, when fees are calculated, than in other months (<b>massaging returns</b>): a suspicious sign.</li>
<li><b>Co-investment</b> brings interests closer, but a manager with all their wealth in the fund may be too cautious.</li>
<li>The better contract is not the one that eliminates conflicts, but the one whose marginal benefit equals its marginal cost (<b>optimal contracting</b>).</li></ul>`],
      ['hi-class', 'Strategies', 'Strategies and the hedge fund programme', T`
<viz class>
<p><b>Single-manager</b> funds follow one strategy; <b>multistrategy</b> funds several, under one roof and with one layer of fees; <b>funds of funds</b> buy other funds, with a second layer of fees.</p>
<viz short>
<p><b>Convergent</b> strategies expect that prices return to normal; they earn in calm markets, and are short volatility. <b>Divergent</b> ones (trend following, macro) benefit from large movements. Long-Term Capital Management was convergent, with enormous leverage: in 1998, after Russia’s default, almost every “certain” spread widened at the same time.</p>
<h3>Setting up a programme</h3>
<ol><li><b>Why?</b> Higher return, lower risk, or both.</li><li><b>Parameters</b> for each manager and for the whole: return, volatility, drawdown, leverage, liquidity, length of track record, size.</li><li><b>Diversification</b> across strategies: crises often hit several of them simultaneously.</li><li><b>Opportunistic or absolute?</b> A sector fund should be measured against the index of its sector; it <i>expands</i> the investment opportunities rather than hedging.</li></ol>
<p>Three warnings about past performance: shocks spread among strategies; the future differs from the past; and databases are biased. The Sharpe ratio is also misleading if distribution is asymmetric.</p>
<p><b>Do they shake the markets?</b> Studies found few signs of it: the devaluation of the pound in 1992 is the best-known exception, whereas for the Asian crisis no proof was found. In August 2007, however, the forced simultaneous selling of similar quantitative funds clearly moved prices.</p>`],
      ['hi-index', 'Indices', 'Indices and their biases', T`
<viz index>
<viz bias>
<table class="t"><tr><th>Bias</th><th>Who is missing, or superfluous?</th></tr>
<tr><td>Survivorship</td><td>past returns of closed funds are missing</td></tr>
<tr><td>Selection</td><td>those who do not want to report (the bad, and the very good closed ones)</td></tr>
<tr><td>Backfill, instant history</td><td>past before entering the database is superfluous</td></tr>
<tr><td>Liquidation</td><td>last bad months of a dying fund are missing</td></tr></table>
<p><b>Further problems:</b> unknown size of the universe; small overlap among databases; strategies are classified differently by each provider; <b>style drift</b>; estimated monthly fees; different fees for different investors.</p>
<p><b>Investable index?</b> Funds with limited <b>capacity</b> are closed, so an investable index can only hold the open ones. Investable indices generally underperform non-investable ones.</p>
<p>See also: <a href="#/cfa1alt/hedge">Hedge Funds</a> at CFA Level I and <a href="#/cfa2alt/hedge">Hedge Fund Strategies</a> at Level II.</p>`],
      ['hi-prac', 'In practice', 'How is it done in practice? A foundation’s first hedge fund programme', T`
<ol class="steps">
<li><b>Question</b><span class="who">investment committee</span><p>Portfolio of 400 million, too dependent on shares. 40 million to hedge funds?</p></li>
<li><b>Aim</b><p>Cash + 4% a year, volatility below 7%, beta to shares below 0.25.</p></li>
<li><b>Data</b><span class="who">adviser</span><p>From database averages 3 points are deducted for biases: cash + 4% remains realistic only for the better half.</p></li>
<li><b>Mix</b><p>30% equity, 25% relative value, 15% event-driven, 30% macro and trend following.</p></li>
<li><b>Selection</b><p>From 120 names to 25 by numbers, then 8 after interviews and operational due diligence.</p></li>
<li><b>Fees</b><span class="who">negotiator</span><p>1.25 and 17.5 on average, with a hurdle at cash for relative value.</p></li>
<li><b>Limits</b><p>At most 15% of the programme with one manager; redeemable within 6 months for two thirds of it.</p></li>
<li><b>Monitoring</b><p>Monthly beta, drawdown and assets of each manager. A fund 12% under its high-water mark gets a special review.</p></li>
</ol>`],
    ],
    deals: {
      str: { w: 740, h: 260, aria: 'Structure of a hedge fund', nodes: { I: { x: 100, y: 130, label: 'Investors', sub: 'limited partners', kind: 'mkt', w: 150 }, F: { x: 370, y: 130, label: 'Hedge fund', sub: 'partnership', kind: 'me', w: 140 }, G: { x: 640, y: 50, label: 'Manager', sub: 'general partner', kind: 'bank', w: 150 }, B: { x: 640, y: 200, label: 'Prime broker', sub: 'loan, stock lending', kind: 'mkt', w: 160 } }, edges: [{ from: 'I', to: 'F', label: 'capital', color: 'c1', lane: 1 }, { from: 'F', to: 'I', label: 'net return', color: 'c3', lane: 1 }, { from: 'F', to: 'G', label: 'm + i', color: 'c2' }, { from: 'B', to: 'F', label: 'leverage', color: 'c4' }], caption: 'The manager also has its own money in the fund. The administrator (not drawn) calculates net asset value independently.' },
    },
    viz: { fee: vizFee, hwm: vizHWM, ann: vizAnn, opt: vizOpt, class: vizClass, short: vizShort, bias: vizBias, index: vizIndex },
    qa: [
      ['Compare the annuity view and the option view of hedge fund fees. What behaviour does each suggest?', 'By the annuity view the manager expects a long stream of fees on growing assets; its value depends on survival, so it argues for caution. By the option view the incentive fee is a one-year call on the profit, with the high-water mark as the strike price; its value grows with volatility, so it encourages risk, especially if the fund is below its mark. Both are present at the same time.', ['long stream', 'call option', 'survival vs volatility']],
      ['What is the high-water mark for, and what side effect may it have?', 'It prevents investors from paying twice for the same gain: after a loss there is no incentive fee until the previous highest fee-paying net asset value is exceeded. As a side effect, far below the mark the manager’s option is almost worthless, which may induce them to take excessive risk, or to close the fund and open a new one.', ['no double payment', 'risk-taking', 'closing the fund']],
      ['Why are event-driven and relative value strategies described as short volatility? Why is this risk hidden?', 'They collect small, regular premiums for bearing the risk of rare events: failed mergers, widening spreads. Their payoff resembles selling put options or insurance. In normal times they show low volatility and a high Sharpe ratio, and offsetting long and short positions do not show the danger in the balance sheet either; it appears in negative skewness and high kurtosis, and in crises.', ['small premiums', 'sold put', 'off-balance-sheet']],
      ['List four biases of hedge fund databases, with direction.', 'Survivorship bias: dead funds are omitted. Selection bias: reporting is voluntary. Backfill or instant history bias: earlier, favourable returns are added on entry. Liquidation bias: the last, bad returns of closing funds are missing. All generally overstate average returns, though selection bias may also work the other way when the best, closed funds do not report.', ['survivorship', 'selection', 'backfill', 'liquidation', 'overstate']],
      ['Give arguments for equal-weighted and for asset-weighted hedge fund indices.', 'Equal weighting is not dominated by a few giants or a fashionable strategy, and shows the experience of a typical fund. Asset weighting reflects where the money really is, including the market impact of large funds, and is comparable with capitalisation-weighted share indices. Empirically their correlation with traditional markets is similar.', ['typical fund', 'typical money', 'market impact']],
    ],
    probs: [
      ['Fees', 'Net asset value 300 million (also the high-water mark), before fees at year-end 345 million, fees 1.5 and 20, on starting assets. Fees and net return?', [
        ['Management fee', T`$$300\cdot 1.5\% = 4.5$$`],
        ['Incentive fee', T`$$20\%\cdot(345 - 4.5 - 300) = 8.1$$`],
        ['Net', T`$$345 - 4.5 - 8.1 = 332.4\ \Rightarrow\ +10.8\%$$`]]],
      ['Backwards', 'A fund began at 100 million and, after fees of 2 and 25, ended at 130 million. What was the value before fees?', [
        ['Profit after management fee', T`$$30/0.75 = 40$$`],
        ['Incentive fee', T`$$40\cdot 0.25 = 10$$`],
        ['Before fees', T`$$130 + 10 + 2 = 142$$`]]],
      ['High-water mark', 'HWM is 120, starting value 100, return before fees +30%, fees 2 and 20 (management fee on starting value). Final value? What would it be without HWM?', [
        ['After management fee', T`$$130 - 2 = 128$$`],
        ['Incentive fee', T`$$20\%\cdot(128 - 120) = 1.6\ \Rightarrow\ 126.4$$`],
        ['Without HWM', T`$$20\%\cdot 28 = 5.6\ \Rightarrow\ 122.4$$`]]],
      ['Value of the option', 'Fund of 800 million at its mark, incentive fee 17.5%. Approximate value of the one-year fee option with a volatility of 6% and of 15%?', [
        ['6%', T`$$0.4\cdot 0.175\cdot 800\cdot 0.06 = 3.36\text{ million}$$`],
        ['15%', T`$$0.4\cdot 0.175\cdot 800\cdot 0.15 = 8.4\text{ million}$$`],
        ['Lesson', 'Value is proportional to volatility, without any increase in skill.']]],
      ['Annuity', 'A fund earns 15% a year before fees, with fees 2 and 20, for 5 years. Net return of investors, and share of fees in present value?', [
        ['Net return', T`$$15\% - 2\% - 20\%\cdot 13\% = 10.4\%$$`],
        ['What investors keep', T`$$(1.104/1.15)^5 = 81.5\%$$`],
        ['Fees', T`$$18.5\%$$`]]],
    ],
    mcq: [
      ['Which one is not among the three defining elements of hedge funds?', ['guaranteed positive return', 'private organisation', 'performance-based fee', 'flexibility of tools'], 0, 'Nobody can guarantee a positive return. The aim is absolute return, but this is a goal, not a characteristic.'],
      ['NAV 50, HWM 50, before fees 60, fees 2 and 20 on starting assets. Incentive fee:', ['1.8', '2.0', '1.0', '3.0'], 0, '20% · (60 − 1 − 50).'],
      ['Below the high-water mark a manager:', ['receives management fee, but no incentive fee', 'receives neither', 'receives only incentive fee', 'must repay the management fee'], 0, 'The management fee depends on assets. The incentive fee is due only after former losses have been recovered.'],
      ['By the at-the-money approximation, if volatility triples, the value of the incentive fee option:', ['triples', 'grows ninefold', 'does not change', 'falls to a third'], 0, 'The approximation 0.4 · σ · √T · NAV is proportional to volatility.'],
      ['According to the annuity view the manager mostly wants:', ['to keep the fund operating for long', 'to maximise volatility', 'to close the fund every year', 'to reduce assets'], 0, 'Many years of fees are worth more than one lucky year. This speaks against too much risk, contrary to the option view.'],
      ['A disadvantage of a very large managerial co-investment:', ['excessive conservatism', 'too high volatility', 'higher management fee', 'loss of the high-water mark'], 0, 'If almost all private wealth lies in the fund, the manager avoids even sensible risks.'],
      ['Gross long 130%, gross short 90%. Net and gross exposure:', ['40% and 220%', '220% and 40%', '130% and 90%', '40% and 130%'], 0, 'Net 130 − 90 = 40, gross 130 + 90 = 220.'],
      ['Which strategy group is most typically long volatility (divergent)?', ['trend-following managed futures', 'merger arbitrage', 'convertible arbitrage', 'fixed-income arbitrage'], 0, 'Trends mean large movements in both directions, from which they profit. The arbitrage strategies are convergent and suffer from turbulence.'],
      ['A new fund enters a database with its two good previous years. This is:', ['backfill bias', 'liquidation bias', 'style drift', 'capacity'], 0, 'Only funds with good early years are reported at all, so the past in the database looks too good.'],
      ['What does a multistrategy fund usually have, unlike a fund of funds?', ['a single layer of fees', 'external managers', 'two layers of fees', 'no leverage'], 0, 'All teams belong to the same firm, so there is no second layer above external managers.'],
      ['Investable hedge fund indices, compared with non-investable ones, generally:', ['underperformed', 'outperformed', 'had equal returns', 'had no fees'], 0, 'Funds that are open to an index tend not to be the most sought-after, and easy tradability costs return.'],
      ['Higher average hedge fund returns in December may be a sign of:', ['managing returns before the fee calculation', 'seasonality of trends', 'survivorship bias', 'a higher hurdle rate'], 0, 'If gains are saved for or brought forward to the year-end, the incentive fee rises. The accumulation in one month is suspicious.'],
    ],
    sum: {
      formulas: [['incentive fee', T`$i\cdot\max(ENAV - BNAV, 0)$`, 'BNAV: starting value or HWM, the larger'], ['option value', T`$0.4\cdot i\cdot NAV\cdot\sigma$`, 'at the money, one year'], ['profit from net gain', T`$\text{net gain}/(1 - i)$`, 'no hurdle'], ['net, gross exposure', 'long − short; long + short', '']],
      mistakes: [['Hedge fund = hedged fund.', 'Many of them are not hedged at all.'], ['Low volatility = low risk.', 'Perhaps the event has not come yet.'], ['Fees only align interests.', 'They also give an option away.'], ['Index = industry.', 'Voluntary reporting and biases.']],
      terms: [['perverse incentive', 'incentive against the interest of the principal'], ['headline risk', 'loss of reputation through bad news'], ['hazard rate', 'share of funds disappearing at a given age'], ['style drift', 'departure from the declared strategy'], ['capacity', 'amount above which return falls'], ['clawback', 'repayment of earlier fees'], ['event risk', 'risk of a sudden, large event']],
      goals: [['Distinguishing features', '<a href="#hi-what">Part 1</a>'], ['Fees', '<a href="#hi-fee">Part 2</a>, T1–T2, P1–P5'], ['Classification, programme', '<a href="#hi-class">Part 3</a>, T3'], ['Indices, biases', '<a href="#hi-index">Part 4</a>, T4–T5']],
      note: 'First chapter of the hedge fund topic of CAIA Level I. Previous: <a href="#/caia1ra/infra">Infrastructure and Infrastructure Debt</a>. Next: <a href="#/caia1hf/macro">Macro and Managed Futures Funds</a>.',
    },
    defs: { m: ['Management fee rate', ''], i: ['Incentive fee rate', ''], NAV: ['Net asset value', ''], E: ['Value at the end of the period', ''], B: ['Starting value or high-water mark', ''], EN: ['Ending net asset value', ''], BN: ['Beginning net asset value or high-water mark', 'The larger of the two.'], s: ['Volatility of the fund', ''] },
    symbols: [['m', 'm'], ['i', 'i'], ['NAV', 'NAV'], ['E', 'E'], ['B', 'B'], ['ENAV', 'EN'], ['BNAV', 'BN'], ['\\sigma', 's']],
    terms: [['Sharpe ratio', 'Excess return divided by volatility.'], ['kurtosis', 'Frequency of extreme values.'], ['lock-up', 'Period in which the investment cannot be redeemed.'], ['notice', 'Announcement of redemption in advance.'], ['due diligence', 'Thorough examination before investing.'], ['drawdown', 'Fall from the previous peak.']],
  });
})();
