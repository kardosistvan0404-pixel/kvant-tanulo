/* CFA Level III · Portfolio Construction · Asset Allocation to Alternative Investments
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, normPdf, normCdf, normInv } = KT.tools;

  const vizRole = root => caseLab(root, 'Which role does it play in the portfolio?', 'Growth, income, diversification or safety: choose the most typical one.', [
    ['Venture capital fund.', 0, '', 'High expected return for risk and illiquidity.'],
    ['Fully let office buildings with long leases (core real estate).', 1, '', 'Steady rent.'],
    ['Direct lending to medium-sized companies.', 1, '', 'Regular interest, but with default risk.'],
    ['Gold at the time of market panic.', 3, '', 'Safe haven, though its long-run return is uncertain.'],
    ['Market-neutral share fund.', 2, '', 'Hardly depends on the market.'],
    ['Buyout fund.', 0, '', ''],
    ['Commodity futures against an inflation shock.', 2, '', 'They rise when shares and bonds both suffer.'],
    ['Government bonds in a recession.', 3, '', 'Not an alternative, but the benchmark for all of them.'],
  ], ['Growth', 'Income', 'Diversification', 'Safety']);

  function vizMit(root) {
    const f = frame(root, 'What should stand beside the shares?', '70% shares (expected return 6.5%, volatility 17%). For the other 30% we compare two candidates.');
    const t = slider(f.ctr, { label: 'Required return', min: 0.02, max: 0.09, step: 0.0025, value: 0.06, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of shares and government bonds', min: -0.6, max: 0.6, step: 0.1, value: -0.3, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Horizon, years', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const mk = (m, s, c) => { const M = 0.7 * 0.065 + 0.3 * m, V = (0.7 * 0.17) ** 2 + (0.3 * s) ** 2 + 2 * c * 0.7 * 0.3 * 0.17 * s; return { M, S: Math.sqrt(V), G: M - V / 2 }; };
      const B = mk(0.024, 0.06, r.value), H = mk(0.095, 0.26, 0.8), pr = (x, T) => 1 - normCdf((t.value - x.G) * Math.sqrt(T) / x.S), X = linspace(1, 20, 38);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [1, 20], label: 'Years', format: n0 }, y: { domain: [0, 1], label: 'Probability of reaching it', format: p0 }, legend: [{ label: '30% government bonds', color: C1 }, { label: '30% private equity', color: C2 }], series: [{ type: 'hline', value: 0.5, color: MUTED }, { type: 'line', data: X.map(x => [x, pr(B, x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, pr(H, x)]), color: C2, width: 3 }, { type: 'vline', value: h.value, color: C3 }] });
      f.out.innerHTML = `<span>Volatility: with bonds <b>${p1(B.S)}</b>, with private equity <b>${p1(H.S)}</b></span><span>Probability after ${h.value} years: <b>${p0(pr(B, h.value))}</b> and <b>${p0(pr(H, h.value))}</b></span>`;
      explain(f.calc, [
        ['With bonds, expected return and volatility:', T`${P(B.M, 2)},\qquad ${P(B.S, 2)}`],
        ['Geometric return is lower than the arithmetic one:', T`${P(B.M, 2)} - \frac{1}{2}\cdot ${F(B.S, 4)}^2 = ${P(B.G, 2)}`],
        ['Probability of reaching the target:', T`1 - \Phi\!\left(\frac{(${P(t.value, 2)} - ${P(B.G, 2)})\sqrt{${h.value}}}{${P(B.S, 2)}}\right) = ${P(pr(B, h.value), 0)}`],
        ['For the short horizon bonds are the better shock absorber. For the long horizon the danger is a different one: that we do not reach the target.', null],
        ['Move the correlation to positive (inflation shock): the protection from bonds fades.', null],
      ]);
    }
    upd();
  }

  function vizFac(root) {
    const f = frame(root, 'Same labels, different risk', 'Both portfolios: 40% shares, 25% bonds, 15% hedge funds, 10% private equity, 10% real assets.');
    const b = slider(f.ctr, { label: 'Share sensitivity of the bonds (0: government, 0.4: high-yield)', min: -0.1, max: 0.5, step: 0.05, value: 0.35, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Of the hedge funds (0: neutral, 0.6: long/short)', min: -0.2, max: 0.8, step: 0.05, value: 0.5, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Of the private equity (1.1: buyout, 1.8: venture)', min: 0.8, max: 2, step: 0.1, value: 1.7, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Of the real assets (0.1: farmland, 0.7: listed)', min: 0, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    function upd() {
      const W = [0.4, 0.25, 0.15, 0.1, 0.1], N = ['Shares', 'Bonds', 'Hedge funds', 'Private equity', 'Real assets'], A = [1, -0.05, 0.05, 1.1, 0.1], B = [1, b.value, h.value, p.value, r.value], s = v => W.reduce((u, w, i) => u + w * v[i], 0), a = s(A), c = s(B);
      f.plot.innerHTML = table(['', 'Weight', 'Cautious', 'Your version'], N.map((n, i) => [n, p0(W[i]), n2(W[i] * A[i]), n2(W[i] * B[i])]).concat([['<b>Share beta</b>', '', `<b>${n2(a)}</b>`, `<b>${n2(c)}</b>`]]));
      f.out.innerHTML = `<span>If shares fall by 30%: <b>${p1(-0.3 * a)}</b> against <b>${p1(-0.3 * c)}</b></span>`;
      explain(f.calc, [
        ['Beta of your version:', T`${W.map((w, i) => T`${F(w, 2)}\cdot ${B[i] < 0 ? `(${F(B[i], 2)})` : F(B[i], 2)}`).join('+')} = ${F(c, 2)}`],
        ['A committee looking only at the labels sees the same portfolio. The factor view shows how much of it is in fact share risk.', null],
      ]);
    }
    upd();
  }

  function vizSmo(root) {
    const f = frame(root, 'Appraisal hides risk', 'The reported return is partly last period’s: serial correlation gives it away.');
    const s = slider(f.ctr, { label: 'Reported volatility', min: 0.02, max: 0.3, step: 0.01, value: 0.09, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Serial correlation of reported returns', min: 0, max: 0.8, step: 0.05, value: 0.6, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'Expected return above risk-free', min: 0.01, max: 0.1, step: 0.005, value: 0.045, format: p1 }, upd);
    function upd() {
      const k = Math.sqrt((1 + q.value) / (1 - q.value)), v = s.value * k, w = x => m.value / (4 * x * x), M = Math.max(v, 0.01);
      f.plot.innerHTML = bars([{ label: 'Reported volatility', w: s.value / M * 100, color: MUTED, text: p1(s.value) }, { label: 'Unsmoothed', w: v / M * 100, color: C2, text: p1(v) }]) + table(['', 'Reported', 'Unsmoothed'], [['Sharpe ratio', n2(m.value / s.value), n2(m.value / v)], ['Best weight (risk aversion 4)', p0(w(s.value)), p0(w(v))]]);
      f.out.innerHTML = `<span>True risk is <b>${n1(k)} times</b> the reported one</span>`;
      explain(f.calc, [
        ['Unsmoothed return from the reported ones:', T`R_t = \frac{R^{obs}_t - ${F(q.value, 2)}\,R^{obs}_{t-1}}{1 - ${F(q.value, 2)}}`],
        ['Volatility from this:', T`${P(s.value, 0)}\cdot\sqrt{\frac{1 + ${F(q.value, 2)}}{1 - ${F(q.value, 2)}}} = ${P(v, 1)}`],
        ['This is why an optimiser fed with reported data puts everything in private assets.', null],
      ]);
    }
    upd();
  }

  function vizReg(root) {
    const f = frame(root, 'Two market moods, one fat-tailed distribution', 'Quiet: mean 2% a quarter. Turbulent: other mean and volatility. The mixture is no longer normal.');
    const w = slider(f.ctr, { label: 'Share of turbulent quarters', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Mean in turbulence', min: -0.1, max: 0.02, step: 0.01, value: -0.04, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility in turbulence', min: 0.04, max: 0.2, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const a = 0.02, s = 0.04, p = w.value, M = (1 - p) * a + p * m.value, c = (x, y) => (1 - p) * x + p * y, d1 = a - M, d2 = m.value - M, V = c(s * s + d1 * d1, v.value ** 2 + d2 * d2), S = Math.sqrt(V), sk = c(3 * d1 * s * s + d1 ** 3, 3 * d2 * v.value ** 2 + d2 ** 3) / S ** 3, ku = c(3 * s ** 4 + 6 * d1 * d1 * s * s + d1 ** 4, 3 * v.value ** 4 + 6 * d2 * d2 * v.value ** 2 + d2 ** 4) / S ** 4 - 3, cdf = x => c(normCdf((x - a) / s), normCdf((x - m.value) / v.value));
      let lo = -1, hi = 0.5; for (let i = 0; i < 50; i++) { const z = (lo + hi) / 2; if (cdf(z) < 0.05) lo = z; else hi = z; }
      const Q = lo, es = c(a * normCdf((Q - a) / s) - s * normPdf((Q - a) / s), m.value * normCdf((Q - m.value) / v.value) - v.value * normPdf((Q - m.value) / v.value)) / 0.05, qn = M - 1.645 * S, en = M - 2.063 * S, X = linspace(-0.35, 0.3, 200), pdf = x => c(normPdf((x - a) / s) / s, normPdf((x - m.value) / v.value) / v.value);
      draw(f.plot, { height: 220, x: { domain: [-0.35, 0.3], label: 'Quarterly return', format: p0 }, y: { domain: [0, Math.max(...X.map(pdf), normPdf(0) / S) * 1.08], label: 'Density', format: n0 }, legend: [{ label: 'mixture', color: C2 }, { label: 'normal, same mean and volatility', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, normPdf((x - M) / S) / S]), color: C1, width: 2 }, { type: 'line', data: X.map(x => [x, pdf(x)]), color: C2, width: 3 }, { type: 'vline', value: Q, color: C2 }] });
      f.out.innerHTML = `<span>Skewness: <b>${n2(sk)}</b></span><span>Excess kurtosis: <b>${n2(ku)}</b></span><span>95% CVaR: <b>${p1(es)}</b> (normal: ${p1(en)})</span>`;
      explain(f.calc, [
        ['Mean of the mixture:', T`${F(1 - p, 2)}\cdot 2\% + ${F(p, 2)}\cdot(${P(m.value, 0)}) = ${P(M, 2)}`],
        ['5% quantile (VaR) of the mixture and of the normal:', T`${P(Q, 1)},\qquad ${P(qn, 1)}`],
        ['CVaR is the average beyond it:', T`${P(es, 1)}\quad(\text{normal: }${P(en, 1)})`],
        ['A simulation draws the mood first, then the return. Mean–CVaR optimisation chooses less of strategies with a long left tail.', null],
      ]);
    }
    upd();
  }

  const ta = (C, rc, g, L, dist) => { let nav = 0, un = C; const o = []; for (let t = 1; t <= L; t++) { const c = t === 1 ? 0.25 * C : un * rc, gr = nav * (1 + g), d = gr * dist(t); un -= c; nav = gr - d + c; o.push({ t, c, d, nav, un }); } return o; };
  const D0 = t => t <= 2 ? 0 : t === 3 ? 0.1 : t === 4 ? 0.2 : t === 5 ? 0.3 : t === 12 ? 1 : 0.5;
  function vizPac(root) {
    const f = frame(root, 'Cash flows of one fund: calls, distributions, value', 'Commitment 100, term 12 years. 25% is called in the first year, then a fixed share of what remains.');
    const r = slider(f.ctr, { label: 'Share of remaining commitment called each year', min: 0.2, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Growth of the investments a year', min: -0.05, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const o = ta(100, r.value, g.value, 12, D0), mx = o.reduce((a, b) => b.nav > a.nav ? b : a); let cum = 0, low = 0; const net = o.map(x => { cum += x.d - x.c; low = Math.min(low, cum); return [x.t, cum]; });
      draw(f.plot, { height: 240, x: { domain: [1, 12], label: 'Year', format: n0 }, y: { domain: [Math.min(low, 0) * 1.1, Math.max(100, mx.nav, cum) * 1.08], label: 'Amount', format: n0 }, legend: [{ label: 'value of the investment', color: C1 }, { label: 'cumulative net cash', color: C3 }, { label: 'not yet called', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: o.map(x => [x.t, x.nav]), color: C1, width: 3 }, { type: 'line', data: net, color: C3, width: 3 }, { type: 'line', data: o.map(x => [x.t, x.un]), color: MUTED, width: 2 }] });
      f.out.innerHTML = `<span>Largest value: <b>${n1(mx.nav)}</b> in year ${mx.t}</span><span>Deepest net cash position: <b>${n1(low)}</b></span><span>At the end: <b>${n1(cum)}</b></span>`;
      explain(f.calc, [
        ['Calls: 25 in year 1, then', T`(100 - 25)\cdot ${F(r.value, 2)} = ${F(o[1].c, 1)}`],
        ['Value at the end of year 2:', T`25\cdot ${F(1 + g.value, 2)} + ${F(o[1].c, 1)} = ${F(o[1].nav, 1)}`],
        ['In year 3 we get 10% of the grown value:', T`0.1\cdot ${F(o[1].nav, 1)}\cdot ${F(1 + g.value, 2)} = ${F(o[2].d, 1)}`],
        ['Then 20%, 30% and 50% a year, and all in year 12.', null],
        [`Of the commitment of 100, never more than ${n0(-low)} is really out: distributions partly pay for later calls.`, null],
      ]);
    }
    upd();
  }

  function vizProg(root) {
    const f = frame(root, 'How much should we commit every year?', 'The portfolio is 1,000, growing at 5% a year. The aim is that private equity should be 15% of it.');
    const c = slider(f.ctr, { label: 'New commitment in the first year (grows at 5%)', min: 0, max: 100, step: 2, value: 48, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Growth of the private investments', min: 0, max: 0.2, step: 0.01, value: 0.12, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Fall of the rest of the portfolio in year 8', min: 0, max: 0.5, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const o = ta(1, 0.4, g.value, 12, D0), R = [], U = []; for (let t = 1; t <= 15; t++) { let n = 0, u = 0; for (let v = 1; v <= t; v++) { const k = t - v; if (k < 12) { n += o[k].nav * c.value * 1.05 ** (v - 1); u += o[k].un * c.value * 1.05 ** (v - 1); } } let W = 1000 * 1.05 ** t; if (t >= 8) W -= (W - n) * s.value; R.push([t, n / W]); U.push(u); }
      const hit = R.find(x => x[1] >= 0.15), end = R[14][1];
      draw(f.plot, { height: 230, x: { domain: [1, 15], label: 'Year', format: n0 }, y: { domain: [0, Math.max(0.3, ...R.map(x => x[1] * 1.1))], label: 'Share', format: p0 }, series: [{ type: 'hline', value: 0.15, color: C3 }, { type: 'line', data: R, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>${hit ? `15% is reached in year <b>${hit[0]}</b>` : '15% is not reached in 15 years'}</span><span>In year 15: <b>${p1(end)}</b></span>`;
      explain(f.calc, [
        [`Commitments in the first three years:`, T`${n0(c.value)},\ ${n1(c.value * 1.05)},\ ${n1(c.value * 1.05 ** 2)}`],
        [`At the end of year 8 the share is ${p1(R[7][1])}, and ${n0(U[7])} is still to be called.`, null],
        [s.value > 0 ? 'Denominator effect: private values react late, so when shares fall their share jumps, although nobody bought any.' : 'It takes years to build up the allocation. Until then the rest has to be invested elsewhere, for example in listed shares.', null],
      ]);
    }
    upd();
  }

  const vizSuit = root => caseLab(root, 'Is the programme suitable for this investor?', '', [
    ['A family with money needed for a house in 6 years wants a buyout fund.', 1, '', 'Horizon below 15 years: private funds should be avoided.'],
    ['A large foundation with its own staff, good governance and a perpetual horizon.', 0, '', 'All the main conditions are met.'],
    ['Fund with 30 million and two generalist analysts wants 15 direct private equity commitments.', 1, '', 'Neither size nor expertise is enough. A fund of funds or an adviser is better.'],
    ['Committee that requires the price of every position every day.', 1, '', 'Private funds report quarterly, late, and rarely position by position.'],
    ['Pension plan of 5 billion hires a specialist adviser and starts with 2% a year.', 0, '', 'Gradual, with outside help.'],
    ['Client who sells every fund after a bad quarter.', 1, '', 'Entry and exit are slow, and the penalty is large.'],
  ], ['Suitable', 'Not suitable']);

  const vizMon = root => caseLab(root, 'What is the danger sign?', '', [
    ['The founder with the best results has announced their departure.', 0, ''],
    ['The small company fund now buys large companies, because it has ten times as much money.', 1, '', 'Too much money pushes the manager out of the strategy.'],
    ['The manager has withdrawn their own money from the fund.', 2, ''],
    ['The auditor resigned, and the new one is unknown.', 3, '', 'Ask why.'],
    ['80% of the fund’s money comes from one client, who tends to leave after losses.', 4, '', 'Forced sale at the expense of those who stay.'],
    ['The macro fund quietly built up private loans.', 1, '', 'And its redemption terms no longer fit the assets.'],
  ], ['Key person', 'Style drift', 'Alignment of interests', 'Service providers', 'Client profile']);

  KT.chapter({
    id: 'cfa3pc/alts', level: 'III',
    kicker: 'CFA Level III · Portfolio Construction',
    title: 'Asset Allocation to Alternative Investments',
    lead: 'Alternatives look perfect on paper: high return, low volatility, low correlation. Half of it is true. The other half comes from valuations that are late, from distributions that are not normal, and from money that cannot be withdrawn for twelve years. Here we learn to tell the two halves apart.',
    tex: T`R_t = \frac{\htmlClass{c-beta}{R^{obs}_t} - \htmlClass{c-prem}{\rho\,R^{obs}_{t-1}}}{1 - \rho}`,
    legend: [['c-beta', 'reported return'], ['c-prem', 'the part carried over from last period']],
    story: [
      ['al-role', '<path d="M20 52 V26 H40 V52 Z M50 52 V14 H70 V52 Z" fill="currentColor"/><path d="M80 52 V34 L90 24 L100 34 V52 Z" fill="var(--hero-accent)"/><path d="M12 54 H110" stroke="currentColor" stroke-width="2"/>', 'Roles', 'Beside shares: what for?'],
      ['al-lens', '<circle cx="50" cy="30" r="20" fill="none" stroke="currentColor" stroke-width="4"/><path d="M65 44 L84 58" stroke="currentColor" stroke-width="6"/><path d="M40 38 V30 M50 38 V22 M60 38 V27" stroke="var(--hero-accent)" stroke-width="5"/>', 'Labels or factors', 'And practical conditions'],
      ['al-model', '<path d="M10 52 C30 52 38 12 56 12 C74 12 82 52 110 52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 46 C24 44 32 46 38 52" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Modelling', 'Smoothing, fat tails'],
      ['al-liq', '<path d="M10 32 H110" stroke="currentColor" stroke-width="2"/><path d="M12 32 C30 64 50 60 66 32 C80 8 94 8 108 8" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Liquidity, monitoring', 'Commitments, J-curve'],
    ],
    secs: [
      ['al-theory', 'Theory', 'Theory: what do alternatives add?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Alternative investment</b><p>Anything beside listed shares, bonds and cash: private equity and credit, real assets, hedge funds.</p></div>
<div><b>General and limited partner</b><p>The manager with full liability; the investors who only provide money.</p></div>
<div><b>Commitment, capital call</b><p>Promise of an amount; request to pay a part of it.</p></div>
<div><b>Appraisal-based price</b><p>An estimate, not a trade. It follows the market late.</p></div>
<div><b>Serial correlation</b><p>Correlation of returns with their own previous value.</p></div>
<div><b>CVaR</b><p>Average return in the worst cases, beyond the VaR.</p></div>
<div><b>Risk factor</b><p>Common source of return: shares, credit, duration, inflation, liquidity.</p></div>
<div><b>J-curve</b><p>Negative return at first, later rising above zero.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1985 <b>David Swensen</b> took over the endowment of Yale University, almost entirely in American shares, bonds and cash. In two decades it moved mostly to alternatives, and its results became famous; many copied the weights, but not the team or the access. In 2008 it turned out what illiquidity means: large foundations borrowed money to pay their capital calls. In 2001 it was two colleagues from Yale, <b>Dean Takahashi</b> and <b>Seth Alexander</b>, who described the simple cash flow model used in this chapter. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Do not ask only “how much return and how much volatility?”, but: which role, which risk factors, how true is the data, and will there be cash when it is called?</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Average return can be obtained.</b> There is no index fund for private equity. Results differ widely between managers, and the best are often closed.</p>
<p><b>2. The data are representative.</b> Funds that report are the successful ones; reported volatility is too low.</p>
<p><b>3. We are always fully invested.</b> Private funds need years to call and return money.</p>
<p><b>4. The horizon is long.</b> For private funds at least 15 years.</p>
</div>`],
      ['al-role', 'Roles', 'The role of alternatives, and comparison with bonds', T`
<table class="t"><tr><th></th><th>Growth</th><th>Income</th><th>Diversification</th><th>Safety</th></tr>
<tr><td>Private equity</td><td>strong</td><td></td><td>moderate</td><td></td></tr>
<tr><td>Private credit</td><td></td><td>strong</td><td>moderate</td><td></td></tr>
<tr><td>Real estate, infrastructure</td><td>moderate</td><td>strong</td><td>moderate</td><td></td></tr>
<tr><td>Timber, farmland</td><td>moderate</td><td>moderate</td><td>strong</td><td></td></tr>
<tr><td>Commodities, gold</td><td></td><td></td><td>strong</td><td>gold: strong</td></tr>
<tr><td>Hedge funds</td><td>long/short</td><td></td><td>strong: arbitrage, macro</td><td></td></tr>
<tr><td>Government bonds</td><td></td><td>moderate</td><td>strong</td><td>strong</td></tr></table>
<viz role>
<viz mit>
<div class="box"><b>Bonds or alternatives beside shares?</b> On a short horizon, when volatility is the danger, bonds. On a long horizon, when falling short of the target is the danger, alternatives with a higher expected return. And the negative correlation of bonds with shares belongs to times of low inflation.</div>`],
      ['al-lens', 'Labels or factors', 'Asset classes, risk factors, practical conditions', T`
<table class="t"><tr><th></th><th>Traditional (labels)</th><th>Risk-based (factors)</th></tr>
<tr><td>Grouping</td><td>liquidity; behaviour in economic states (growth, inflation, crisis)</td><td>sensitivity to shares, size, value, liquidity, duration, inflation, credit, currency</td></tr>
<tr><td>Advantage</td><td>easy to explain; fits mandates and liquidity planning</td><td>common language for everything; shows hidden concentration</td></tr>
<tr><td>Weakness</td><td>overestimates diversification, hides the real source of risk</td><td>sensitivities change with the sample; choice of factors is subjective; hard to turn into mandates</td></tr></table>
<viz fac>
<h3>What has to be settled before investing?</h3>
<table class="t"><tr><th>Question</th><th>What to look at?</th></tr>
<tr><td>Risk</td><td>volatility is not enough: short selling has unlimited loss, others behave like options</td></tr>
<tr><td>Expected return</td><td>building blocks: risk-free + factor premiums + alpha − fees</td></tr>
<tr><td>Vehicle</td><td>see below</td></tr>
<tr><td>Liquidity</td><td>lock-up, redemption dates and gates; do they fit the assets and the leverage?</td></tr>
<tr><td>Costs</td><td>fee on commitment, performance fee, plus administration, audit, broken deals</td></tr>
<tr><td>Tax</td><td>delayed reports, special rules by asset and investor</td></tr>
<tr><td>Own staff or outside?</td><td>size, expertise, access, control</td></tr></table>
<deal gp>
<table class="t"><tr><th>Vehicle</th><th>For</th><th>Against</th></tr>
<tr><td>Limited partnership</td><td>expert, limited liability, manager’s own money in it</td><td>large minimum, no control</td></tr>
<tr><td>Fund of funds</td><td>diversification, access for small investors</td><td>second layer of fees, less transparency</td></tr>
<tr><td>Separately managed account, fund of one</td><td>tailored terms, lower fee</td><td>only for large sums; weaker alignment with the manager’s money</td></tr>
<tr><td>Open-ended “liquid alternatives”</td><td>frequent redemption, small amounts</td><td>limits on leverage and illiquid assets; weaker version of the strategy</td></tr></table>
<h3>Suitability</h3>
<viz suit>`],
      ['al-model', 'Modelling', 'Approaches to allocation', T`
<table class="t"><tr><th>Approach</th><th>Good for</th></tr>
<tr><td>Monte Carlo simulation</td><td>non-normal returns, long horizons, spending; probability of missing the goal</td></tr>
<tr><td>Optimisation (mean–variance with limits, mean–CVaR)</td><td>choice among many combinations; tail risk with CVaR</td></tr>
<tr><td>Risk factor-based</td><td>first the risk budget by factors, then the assets that deliver it</td></tr></table>
<viz smo>
<viz reg>
<p><b>Mean–variance without limits</b> goes to extremes: bonds and cash at low risk, private equity at high risk. Limits help, but a limit is an opinion, too. The same factor exposure can be reached by very different portfolios: with public assets only, or with private ones, with a higher expected return and less liquidity.</p>
<table class="t"><tr><th>Investor</th><th>Suitable approach</th></tr>
<tr><td>Private person new to investing</td><td>simple mean–variance and a simulation of outcomes: easy to understand</td></tr>
<tr><td>Expert committee afraid of permanent loss</td><td>mean–CVaR</td></tr>
<tr><td>Large fund with its own team, seeking integrated risk management</td><td>factor-based</td></tr></table>`],
      ['al-liq', 'Liquidity, monitoring', 'Liquidity planning and monitoring', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Call</span>$$\footnotesize C_t = RC_t\,(CC - PIC_{t-1})$$</div>
<div class="fcard"><span class="flabel">Distribution</span>$$\footnotesize D_t = RD_t\,NAV_{t-1}(1+G)$$</div>
<div class="fcard"><span class="flabel">Value</span>$$\footnotesize\begin{aligned}NAV_t ={}& NAV_{t-1}(1+G)\\ & + C_t - D_t\end{aligned}$$</div>
</div>
<viz pac>
<viz prog>
<h3>Stress and preparation</h3>
<ul>
<li>In a crisis calls may speed up and distributions stop, while the liquid part shrinks.</li>
<li>Hedge funds may use gates and side pockets: redemption is not guaranteed.</li>
<li>Rebalancing with liquid assets only, wide bands for illiquid ones.</li>
<li>Test: enough cash for calls and spending for two years if nothing comes back?</li>
</ul>
<h3>Monitoring</h3>
<p><b>Measure:</b> against the goal of the programme, not only against a benchmark. Custom indexes and peer groups are both imperfect (survivorship, different vintages). For private funds look at the internal rate of return together with the multiple; the former depends on timing. Late prices also distort beta and the Sharpe ratio.</p>
<viz mon>`],
      ['al-prac', 'In practice', 'How is it done in practice? Starting a programme', T`
<ol class="steps">
<li><b>Goal</b><span class="who">committee</span><p>“Raise expected return by half a point, with no more than 20% illiquid.”</p></li>
<li><b>Governance</b><p>Who decides, who may approve a commitment, what reports are required.</p></li>
<li><b>Expected data</b><span class="who">analyst</span><p>Returns with building blocks, unsmoothed volatilities, net of fees.</p></li>
<li><b>Allocation</b><p>Three candidates: probability of the goal, one-year CVaR, factors.</p></li>
<li><b>Commitment plan</b><p>40 a year for eight years; one bad year is not skipped, so that vintages are spread.</p></li>
<li><b>Interim solution</b><p>Uncalled money in listed shares and short bonds, by the time of the call.</p></li>
<li><b>Selection of managers</b><p>Investment and operational due diligence separately.</p></li>
<li><b>Monitoring</b><p>Quarterly cash plan, yearly review of the thesis behind the investment.</p></li>
</ol>`],
    ],
    deals: {
      gp: { w: 740, h: 300, aria: 'Structure of a private fund', nodes: { L: { x: 100, y: 60, label: 'Investors', sub: 'limited partners', kind: 'me', w: 140 }, G: { x: 640, y: 60, label: 'Manager', sub: 'general partner', kind: 'bank', w: 140 }, F: { x: 370, y: 60, label: 'Fund', sub: 'partnership', kind: 'mkt', w: 130 }, C: { x: 370, y: 225, label: 'Companies', sub: 'investments', kind: 'mkt', w: 130 } }, edges: [{ from: 'L', to: 'F', label: 'calls', color: 'c1', lane: 1 }, { from: 'F', to: 'L', label: 'distributions', color: 'c3', lane: 1 }, { from: 'G', to: 'F', label: 'decisions', color: 'c4', lane: 1 }, { from: 'F', to: 'G', label: 'fees', color: 'c2', lane: 1 }, { from: 'F', to: 'C', label: 'capital', color: 'c1', lane: 1 }, { from: 'C', to: 'F', label: 'exits', color: 'c3', lane: 1 }], caption: 'The liability of investors is limited to what they have committed. That much, however, they have to pay when called, or they may lose their share.' },
    },
    viz: { role: vizRole, mit: vizMit, fac: vizFac, suit: vizSuit, smo: vizSmo, reg: vizReg, pac: vizPac, prog: vizProg, mon: vizMon },
    qa: [
      ['Compare bonds and alternatives as protection for a share portfolio.', 'On a short horizon government bonds reduce volatility better, because their correlation with shares has been negative, although it may turn positive if inflation is the main shock. On a long horizon the risk is missing the return goal, and there low-yielding bonds do not help: alternatives with higher expected return raise the probability of success.', ['short: volatility, bonds', 'long: shortfall, alternatives', 'correlation may turn']],
      ['What are the advantages and limits of the risk-based approach?', 'It describes every asset with the same factors, so common risks between public and private investments become visible, and risk can be managed in one framework. Its limits: sensitivities depend on the sample and change, the choice of factors is subjective, and factor targets are difficult to translate into mandates.', ['common risks', 'unstable sensitivities', 'implementation']],
      ['Why is mean–variance optimisation dangerous with alternatives?', 'Reported volatility is too low due to appraisal, and the standard deviation does not show negative skewness and fat tails. The optimiser therefore overweights private assets. Remedies are unsmoothed returns, limits, CVaR optimisation and simulation.', ['smoothed data', 'tails', 'overweight']],
      ['Why does a 100 million commitment not mean 100 million invested?', 'Capital is called over several years, and early investments start to pay back before the last call. So the invested value stays below the commitment. To reach a target weight one has to commit regularly, often more than the target, and hold liquid assets for uncalled amounts.', ['calls over years', 'early distributions', 'regular commitments']],
      ['What has to be monitored after investing?', 'Whether the original thesis still holds, performance against the goals of the programme, and the manager: key people, own money in the fund, style drift, risk management, client turnover and profile, and changes of service providers. Since leaving is difficult, warning signs must be noticed early.', ['thesis and goal', 'manager and staff', 'clients, providers']],
    ],
    probs: [
      ['Unsmooth the return (4 points)', 'Reported quarterly returns: 1.2% in the first quarter and 2.0% in the second. Serial correlation 0.6. Reported yearly volatility 7%.', [
        ['Second quarter', T`$$\frac{2.0 - 0.6\cdot 1.2}{0.4} = 3.2\%$$`],
        ['Volatility', T`$$7\%\cdot\sqrt{1.6/0.4} = 14\%$$`]]],
      ['Calculate the cash flows (5 points)', 'Commitment 80 million. 25% is called in year 1, and 50% of the rest in years 2 and 3. Growth 10%. Distribution in year 3: 10% of the grown value. What is the value at the end of year 3?', [
        ['Calls', T`$$20,\quad 30,\quad 15$$`],
        ['Year 2', T`$$20\cdot 1.1 + 30 = 52$$`],
        ['Year 3 distribution', T`$$0.1\cdot 52\cdot 1.1 = 5.72$$`],
        ['Value', T`$$57.2 - 5.72 + 15 = 66.48$$`]]],
      ['Probability of success (3 points)', 'A portfolio has an arithmetic expected return of 7% and volatility of 14%. The required return is 6%. Is the probability above 50% in the long run?', [
        ['Geometric return', T`$$7 - 0.5\cdot 0.14^2\cdot 100 = 6.02\%$$`],
        ['Verdict', 'Just about: it is slightly above the target, so it slightly exceeds 50%, and hardly grows with time.']]],
      ['Recommend an approach (4 points)', 'A foundation with a sophisticated committee has 25% in hedge funds with negative skewness. The main fear is permanent loss. Which optimisation do you recommend, and why?', [
        ['Recommendation', 'Mean–CVaR optimisation.'],
        ['Reason 1', 'It measures the left tail, which volatility does not show.'],
        ['Reason 2', 'The committee can understand the more complex measure.']]],
      ['Evaluate the two labels (4 points)', 'Portfolio: 50% shares (beta 1), 30% “bonds” that are high-yield (0.4), 20% “hedge funds” long/short (0.5). Calculate the beta, and the loss for a 25% fall in shares.', [
        ['Beta', T`$$0.5 + 0.12 + 0.10 = 0.72$$`],
        ['Loss', T`$$0.72\cdot 25 = 18\%$$`],
        ['Conclusion', 'Half in shares by label, almost three quarters by risk.']]],
    ],
    vignette: '<p><b>Case.</b> Yusra Lindholm is starting an alternative programme for a foundation of 600 million. Spending is 4% a year, inflation 2%. The committee has expert members; its main fear is a permanent loss of capital. The present portfolio is 65% shares and 35% government bonds.</p><p>The reported volatility of the private real estate index is 6%, with a serial correlation of 0.8. An optimiser suggests 55% in it. Another proposal contains 25% “bonds”, all high-yield.</p><p>Yusra commits 40 million to a buyout fund: 25% is called in year 1, then half of the remainder each year. Growth is 12%, and no distribution is made in the first two years. The foundation wants private equity to be 12% of the portfolio in eight years.</p><p>In a hedge fund held for five years, the founder has sold their own share, and a new client with ten times the previous assets has arrived.</p>',
    mcq: [
      ['The nominal return needed to keep the real value of the foundation is about:', ['6%', '4%', '2%'], 0, 'Spending plus inflation.'],
      ['On a one-year horizon the best way to reduce the volatility of the portfolio is:', ['government bonds', 'private equity', 'long/short share funds'], 0, 'Over a year only government bonds have a reliably low or negative correlation with shares. Private equity merely looks calm.'],
      ['When would the protection from government bonds be weakest?', ['in an inflation shock', 'in a growth shock', 'in a flight to quality'], 0, 'Rising inflation harms shares and bonds at the same time, as in 2022. In a growth shock or panic, by contrast, bonds rise.'],
      ['The unsmoothed volatility of real estate:', ['18%', '10.8%', '6%'], 0, '6·√(1.8/0.2).'],
      ['The reason for the 55% suggestion is mainly:', ['understated risk', 'high transaction costs', 'too low expected return'], 0, 'With a serial correlation of 0.8 the reported 6% is far too low. The optimiser takes the smoothed figure at face value.'],
      ['What does the traditional classification hide in the other proposal?', ['the share and credit risk of the bonds', 'the liquidity of the bonds', 'the currency'], 0, 'High-yield bonds fall along with shares in a recession. The name “bond” suggests a protection that is not there; a risk factor view reveals it.'],
      ['For the committee the best approach is:', ['mean–CVaR optimisation', 'mean–variance without limits', 'equal weights'], 0, 'CVaR directly measures the average loss in the worst cases, which is what the committee is afraid of. Variance also penalises gains.'],
      ['The call in year 2:', ['15 million', '20 million', '10 million'], 0, '30·0.5.'],
      ['The value at the end of year 2:', ['26.2 million', '25.0 million', '28.0 million'], 0, '10·1.12 + 15.'],
      ['To reach 12% in eight years, the foundation has to:', ['make new commitments every year', 'commit 72 million once', 'wait for the best year'], 0, 'A single commitment is never fully invested, and it is paid back.'],
      ['The sale by the founder is a sign of a problem with:', ['alignment of interests', 'service providers', 'valuation'], 0, 'Whoever no longer has money of their own in the fund loses less if things go wrong.'],
      ['The danger of the new large client is primarily:', ['style drift or worse deployment', 'a lower management fee for all', 'more transparency'], 0, 'Ten times the money can hardly be placed in the same small opportunities. The manager moves to larger, less familiar markets.'],
    ],
    sum: {
      formulas: [['unsmoothed return', T`$R_t = \frac{R^{obs}_t - \rho R^{obs}_{t-1}}{1-\rho}$`, ''], ['unsmoothed volatility', T`$\sigma_{obs}\sqrt{\frac{1+\rho}{1-\rho}}$`, ''], ['call', T`$RC_t(CC - PIC_{t-1})$`, ''], ['distribution', T`$RD_t\,NAV_{t-1}(1+G)$`, ''], ['value', T`$NAV_{t-1}(1+G) + C_t - D_t$`, ''], ['geometric return', T`$\approx \mu - \sigma^2/2$`, '']],
      mistakes: [['Low reported volatility = low risk.', 'Appraisal smooths it.'], ['Bonds are always the safer choice.', 'Not for a long-term return goal.'], ['Commitment = investment.', 'Calls take years.'], ['More asset classes = diversification.', 'Only if the factors differ.']],
      terms: [['lock-up', 'period without redemption'], ['gate', 'limit on redemptions at one time'], ['side pocket', 'separated illiquid assets'], ['vintage year', 'year when the fund starts to invest'], ['denominator effect', 'weight rises because the rest falls'], ['fund of one', 'fund for a single investor']],
      goals: [['Roles, comparison with bonds', '<a href="#al-role">Part 1</a>, T1, P3'], ['Traditional and risk-based approach, considerations, suitability', '<a href="#al-lens">Part 2</a>, T2, P5'], ['Approaches to asset allocation', '<a href="#al-model">Part 3</a>, T3, P1, P4'], ['Liquidity planning, monitoring', '<a href="#al-liq">Part 4</a>, T4–T5, P2']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pc/fixed">Overview of Fixed-Income Portfolio Management</a>. Next: <a href="#/cfa3pc/wealth">An Overview of Private Wealth Management</a>.',
    },
    defs: { R: ['True (unsmoothed) return', 't: period.'], O: ['Reported return', 'Based on appraisal.'], r: ['Serial correlation', 'Between consecutive reported returns.'], C: ['Capital call', ''], RC: ['Rate of contribution', 'Share of the remaining commitment.'], CC: ['Capital commitment', ''], P: ['Capital paid in so far', ''], D: ['Distribution', ''], RD: ['Rate of distribution', ''], N: ['Net asset value', ''], G: ['Growth rate', ''], s: ['Volatility', 'obs: reported.'], m: ['Arithmetic expected return', ''] , F: ['Normal distribution function', '']},
    symbols: [['R_t', 'R'], ['R^{obs}_t', 'O'], ['R^{obs}_{t-1}', 'O'], [T`\rho`, 'r'], ['C_t', 'C'], ['RC_t', 'RC'], ['CC', 'CC'], ['PIC_{t-1}', 'P'], ['D_t', 'D'], ['RD_t', 'RD'], ['NAV_t', 'N'], ['NAV_{t-1}', 'N'], ['G', 'G'], [T`\sigma_{obs}`, 's'], [T`\sigma^2`, 's'], [T`\mu`, 'm'], [T`\Phi`, 'F']],
    terms: [['long/short', 'Buys some shares and sells others short.'], ['high-yield', 'Below investment grade.'], ['optimiser', 'Program that calculates the best weights.'], ['skewness', 'Asymmetry of a distribution.'], ['survivorship', 'Only funds still alive are in the data.'], ['risk budget', 'Division of total risk among sources.']],
  });
})();
