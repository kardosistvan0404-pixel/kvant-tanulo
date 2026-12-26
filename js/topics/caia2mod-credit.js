/* CAIA Level II · Models · Credit Risk Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, normCdf, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const mer = (A, K, s, t, r) => { const d = (Math.log(A / K) + (r + s * s / 2) * t) / (s * Math.sqrt(t)), d2 = d - s * Math.sqrt(t), E = A * normCdf(d) - K * Math.exp(-r * t) * normCdf(d2), D = A - E; return { d, d2, E, D, sp: Math.log(K / D) / t - r, pd: normCdf(-d2), put: K * Math.exp(-r * t) - D }; };

  function vizEL(root) {
    const f = frame(root, 'From exposure to expected loss', 'Loan of 60 million plus interest due at the end of the year.');
    const i = slider(f.ctr, { label: 'Interest due', min: 0, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Amount recovered later (million)', min: 0, max: 60, step: 1, value: 30, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Years until recovery', min: 0, max: 8, step: 0.5, value: 2, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0, max: 0.15, step: 0.01, value: 0.07, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of default', min: 0, max: 0.2, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const E = 60 * (1 + i.value), v = c.value / (1 + r.value) ** t.value, R = v / E, L = E - v;
      f.plot.innerHTML = bars([['Exposure (EAD)', E, MUTED], ['Recovered, present value', v, C3], ['Loss given default', L, C2], ['Expected loss', L * p.value, C1]].map(([x, q, k]) => ({ label: x, off: 0, w: 100 * q / 69, color: k, text: n2(q) })));
      f.out.innerHTML = `<span>Recovery rate: <b>${p1(R)}</b></span><span>Loss given default: <b>${n1(L)} million</b></span><span>Expected loss: <b>${n2(L * p.value)} million</b> (${p2(L * p.value / 60)} of the loan)</span>`;
      explain(f.calc, [
        ['Exposure at default:', T`60\cdot(1 + ${F(i.value, 3)}) = ${F(E, 2)}`],
        ['Present value of the recovery and its rate:', T`\frac{${c.value}}{${F(1 + r.value, 2)}^{${F(t.value, 1)}}} = ${F(v, 2)};\qquad RR = \frac{${F(v, 2)}}{${F(E, 2)}} = ${P(R, 1)}`],
        ['Loss given default:', T`${F(E, 2)}\cdot(1 - ${F(R, 3)}) = ${F(L, 2)}`],
        ['Expected loss:', T`${F(L, 2)}\cdot ${P(p.value, 1)} = ${F(L * p.value, 2)}`],
        ['A slow court process costs money as well: move the years from 2 to 6 and watch the recovery rate.', null],
      ]);
    }
    upd();
  }

  const vizAsym = root => caseLab(root, 'Adverse selection or moral hazard?', 'Before or after the contract?', [
    ['Only companies with hidden problems accept the high interest rate.', 0, '', 'Before the contract: hidden quality.'],
    ['After receiving the loan the owner switches to a much riskier business.', 1, '', 'After the contract: hidden action.'],
    ['A bank with insured deposits finances speculative projects.', 1, '', 'Others bear the loss.'],
    ['The lender demands collateral because it cannot judge the quality of the borrower.', 0, '', 'Protection against hidden quality (it also helps against the other).'],
    ['The contract forbids dividends above half of profit.', 1, '', 'Covenant against later actions.'],
  ], ['Adverse selection', 'Moral hazard']);

  function vizMer(root) {
    const f = frame(root, 'Merton: equity is a call option on the company', 'Zero-coupon debt; default only at maturity. Values in millions.');
    const A = slider(f.ctr, { label: 'Value of assets', min: 40, max: 250, step: 5, value: 120, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Face value of debt', min: 20, max: 200, step: 5, value: 80, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Asset volatility', min: 0.05, max: 0.7, step: 0.01, value: 0.25, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Maturity (years)', min: 0.5, max: 12, step: 0.5, value: 3, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const m = mer(A.value, K.value, s.value, t.value, r.value), X = linspace(5, 250, 80);
      draw(f.plot, { height: 210, x: { domain: [0, 250], label: 'Value of assets', format: n0 }, y: { domain: [0, 235], label: 'Value today', format: n0 }, legend: [{ label: 'equity', color: C1 }, { label: 'debt', color: C2 }], series: [{ type: 'vline', value: K.value, color: MUTED, dash: true }, { type: 'line', data: X.map(a => [a, mer(a, K.value, s.value, t.value, r.value).E]), color: C1, width: 3 }, { type: 'line', data: X.map(a => [a, mer(a, K.value, s.value, t.value, r.value).D]), color: C2, width: 3 }, { type: 'points', data: [[A.value, m.E], [A.value, m.D]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Equity: <b>${n1(m.E)}</b>, debt: <b>${n1(m.D)}</b></span><span>Credit spread: <b>${p2(m.sp)}</b></span><span>Probability of default (Q): <b>${p1(m.pd)}</b></span>`;
      explain(f.calc, [
        ['First step:', T`d = \frac{\ln(${A.value}/${K.value}) + (${F(r.value, 3)} + 0.5\cdot ${F(s.value, 2)}^2)\cdot ${F(t.value, 1)}}{${F(s.value, 2)}\sqrt{${F(t.value, 1)}}} = ${F(m.d, 3)}`],
        ['Equity as a call:', T`${A.value}\cdot ${F(normCdf(m.d), 3)} - ${K.value}\cdot e^{-${F(r.value * t.value, 3)}}\cdot ${F(normCdf(m.d2), 3)} = ${F(m.E, 1)}`],
        ['Debt is the rest; value of the put sold by lenders:', T`${A.value} - ${F(m.E, 1)} = ${F(m.D, 1)};\qquad ${F(K.value * Math.exp(-r.value * t.value), 1)} - ${F(m.D, 1)} = ${F(m.put, 1)}`],
        ['Spread:', T`\frac{1}{${F(t.value, 1)}}\ln\frac{${K.value}}{${F(m.D, 2)}} - ${P(r.value, 1)} = ${P(m.sp, 2)}`],
      ]);
    }
    upd();
  }

  function vizTs(root) {
    const f = frame(root, 'Term structure of credit spreads', 'Merton model, by maturity. Leverage: present value of the debt to assets.');
    const l = slider(f.ctr, { label: 'Leverage', min: 0.1, max: 1.1, step: 0.05, value: 0.6, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Asset volatility', min: 0.05, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.1, step: 0.01, value: 0.05, format: p0 }, upd);
    button(f, 'Safe company', () => { l.value = 0.2; upd(); });
    button(f, 'Almost insolvent', () => { l.value = 1; upd(); });
    function upd() {
      const X = linspace(0.1, 20, 100), g = (a, v) => X.map(t => [t, Math.max(0, mer(1, a, v, t, r.value).sp)]), D = g(l.value, s.value), mx = Math.max(...D.map(d => d[1]).slice(3)), pk = D.reduce((a, b) => b[1] > a[1] ? b : a);
      draw(f.plot, { height: 210, x: { domain: [0, 20], label: 'Maturity (years)', format: n0 }, y: { domain: [0, Math.max(0.005, mx * 1.15)], label: 'Credit spread', format: p1 }, series: [{ type: 'line', data: D.filter(d => d[1] <= mx * 1.15), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>1 year: <b>${p2(mer(1, l.value, s.value, 1, r.value).sp)}</b>, 5 years: <b>${p2(mer(1, l.value, s.value, 5, r.value).sp)}</b>, 15 years: <b>${p2(mer(1, l.value, s.value, 15, r.value).sp)}</b></span><span>Shape: <b>${pk[0] > 17 ? 'rising' : pk[0] < 0.5 ? 'falling' : 'humped, peak at ' + n1(pk[0]) + ' years'}</b></span>`;
      explain(f.calc, [
        ['Low leverage: a default is almost impossible soon, only over the years. The curve rises.', null],
        ['High leverage: danger is near, but whoever survives the first years has probably grown out of it. The curve is humped or falls.', null],
        ['A higher riskless rate means higher assumed growth of assets in the model, hence a lower probability of default and a lower spread. (Here leverage uses the face value of debt over today’s assets.)', null],
      ]);
    }
    upd();
  }

  function vizKmv(root) {
    const f = frame(root, 'KMV: hidden assets from visible shares', 'Equity value and its volatility are observed; asset value and volatility are solved for.');
    const E = slider(f.ctr, { label: 'Market value of equity', min: 5, max: 200, step: 5, value: 60, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Equity volatility', min: 0.1, max: 1, step: 0.01, value: 0.45, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Short-term debt', min: 0, max: 100, step: 5, value: 50, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Long-term debt', min: 0, max: 150, step: 5, value: 60, format: n0 }, upd);
    function upd() {
      const K = Math.max(5, a.value + 0.5 * b.value), r = 0.03; let A = E.value + K, sa = s.value * E.value / A;
      for (let i = 0; i < 300; i++) { const m = mer(A, K, sa, 1, r), N1 = normCdf(m.d), A2 = (E.value + K * Math.exp(-r) * normCdf(m.d2)) / N1; A = 0.5 * A + 0.5 * A2; sa = 0.5 * sa + 0.5 * s.value * E.value / (A * N1); }
      const dd = (A - K) / (A * sa), tab = [[0, 0.25], [1, 0.12], [2, 0.03], [3, 0.008], [4, 0.002], [5, 0.0007], [6, 0.0003], [40, 0.0001]]; let j = 0; while (j < 6 && dd > tab[j + 1][0]) j++; const u = Math.min(1, Math.max(0, (dd - tab[j][0]) / (tab[j + 1][0] - tab[j][0]))), edf = Math.exp(Math.log(tab[j][1]) * (1 - u) + Math.log(tab[j + 1][1]) * u);
      const M = 1.15 * (A * (1 + sa)), w = x => 100 * x / M;
      f.plot.innerHTML = bars([{ label: 'Asset value', off: 0, w: w(A), color: C1, text: n1(A) }, { label: 'Default trigger', off: 0, w: w(K), color: C2, text: n1(K) }, { label: 'One standard deviation', off: Math.max(0, w(A - A * sa)), w: Math.min(w(A), w(A * sa)), color: C4, text: n1(A * sa) }]);
      f.out.innerHTML = `<span>Asset volatility: <b>${p1(sa)}</b></span><span>Distance to default: <b>${n1(dd)}</b></span><span>Expected default frequency (illustrative table): <b>${edf < 0.001 ? p2(edf) : p1(edf)}</b></span>`;
      explain(f.calc, [
        ['Default trigger (common choice: short-term debt plus half of long-term):', T`${a.value} + 0.5\cdot ${b.value} = ${F(K, 1)}`],
        ['Two equations are solved together:', T`E = A\,N(d) - K e^{-r}N(d - \sigma_A),\qquad \sigma_E E = N(d)\,\sigma_A A`],
        ['Distance to default:', T`\frac{${F(A, 1)} - ${F(K, 1)}}{${F(A, 1)}\cdot ${F(sa, 3)}} = ${F(dd, 2)}`],
        ['The last step is empirical: what share of the companies with this distance defaulted within a year? A normal distribution would give far too small a number for distant defaults.', null],
      ]);
    }
    upd();
  }

  function vizRed(root) {
    const f = frame(root, 'Default intensity: survival like radioactive decay', 'Nothing is said about why the company fails, only how often.');
    const l = slider(f.ctr, { label: 'Default intensity λ (per year)', min: 0.005, max: 0.4, step: 0.005, value: 0.04, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Start of the period (year)', min: 0, max: 19, step: 1, value: 3, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Length of the period', min: 1, max: 10, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const S = t => Math.exp(-l.value * t), t1 = a.value, t2 = a.value + b.value, X = linspace(0, 30, 90);
      draw(f.plot, { height: 200, x: { domain: [0, 30], label: 'Year', format: n0 }, y: { domain: [0, 1.02], label: 'Probability of survival', format: p0 }, series: [{ type: 'area', data: linspace(t1, t2, 12).map(t => [t, S(t)]), base: 0, color: C2 }, { type: 'line', data: X.map(t => [t, S(t)]), color: C1, width: 3 }, { type: 'points', data: [[t1, S(t1)], [t2, S(t2)]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Expected time to default: <b>${n1(1 / l.value)} years</b></span><span>Default in the period, seen from today: <b>${p1(S(t1) - S(t2))}</b></span><span>If it has survived until then: <b>${p1(1 - S(b.value))}</b></span>`;
      explain(f.calc, [
        ['Survival until the start and until the end:', T`e^{-${F(l.value, 3)}\cdot ${t1}} = ${P(S(t1), 1)},\qquad e^{-${F(l.value, 3)}\cdot ${t2}} = ${P(S(t2), 1)}`],
        ['Unconditional: default within the period, seen from today:', T`${P(S(t1), 1)} - ${P(S(t2), 1)} = ${P(S(t1) - S(t2), 1)}`],
        ['Conditional on having survived until the start:', T`\frac{${P(S(t1) - S(t2), 1)}}{${P(S(t1), 1)}} = ${P(1 - S(b.value), 1)}`],
        ['The conditional probability is the same in every year: the exponential distribution has no memory. Shift the start and check it.', null],
      ]);
    }
    upd();
  }

  function vizPrice(root) {
    const f = frame(root, 'Price of a risky bond from the intensity', 'Zero-coupon bond with a face value of 100; recovery is paid at maturity.');
    const l = slider(f.ctr, { label: 'Default intensity (Q)', min: 0, max: 0.2, step: 0.005, value: 0.04, format: p1 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.95, step: 0.05, value: 0.4, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 15, step: 1, value: 3, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const S = Math.exp(-l.value * t.value), D = Math.exp(-r.value * t.value) * 100 * (R.value * (1 - S) + S), D0 = 100 * Math.exp(-(r.value + l.value) * t.value), sx = -Math.log(D / 100) / t.value - r.value, ap = l.value * (1 - R.value), X = linspace(0, 0.2, 40);
      draw(f.plot, { height: 200, x: { domain: [0, 0.2], label: 'Default intensity', format: p0 }, y: { domain: [0, 0.2], label: 'Credit spread', format: p0 }, legend: [{ label: 'exact', color: C1 }, { label: 'λ(1 − RR)', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, x * (1 - R.value)]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => { const q = Math.exp(-x * t.value); return [x, -Math.log(R.value * (1 - q) + q) / t.value]; }), color: C1, width: 3 }, { type: 'points', data: [[l.value, sx]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Price: <b>${n2(D)}</b> (without recovery ${n2(D0)})</span><span>Spread: <b>${p2(sx)}</b>, approximation: <b>${p2(ap)}</b></span>`;
      explain(f.calc, [
        ['Probability of survival:', T`e^{-${F(l.value, 3)}\cdot ${t.value}} = ${P(S, 1)}`],
        ['Expected payment:', T`100\cdot(${F(S, 3)} + ${F(R.value, 2)}\cdot ${F(1 - S, 3)}) = ${F(100 * (R.value * (1 - S) + S), 2)}`],
        ['Discounted at the riskless rate:', T`${F(100 * (R.value * (1 - S) + S), 2)}\cdot e^{-${F(r.value * t.value, 3)}} = ${F(D, 2)}`],
        ['Approximate spread:', T`${P(l.value, 1)}\cdot(1 - ${F(R.value, 2)}) = ${P(ap, 2)}`],
      ]);
    }
    upd();
  }

  function vizZ(root) {
    const f = frame(root, 'Altman’s Z-score', 'Five ratios, five weights. Each bar shows the contribution to the score.');
    const mk = (l, a, b, s, v, fm) => slider(f.ctr, { label: l, min: a, max: b, step: s, value: v, format: fm }, upd);
    const x1 = mk('Working capital / assets', -0.3, 0.5, 0.01, 0.1, p0), x2 = mk('Retained earnings / assets', -0.5, 0.7, 0.01, 0.15, p0), x3 = mk('EBIT / assets', -0.2, 0.3, 0.01, 0.08, p0), x4 = mk('Market value of equity / liabilities', 0, 4, 0.05, 0.9, n2), x5 = mk('Sales / assets', 0.1, 3, 0.05, 1.1, n2);
    function upd() {
      const X = [[x1, 1.2, 'Liquidity', C1], [x2, 1.4, 'Past profit', C3], [x3, 3.3, 'Profitability', C4], [x4, 0.6, 'Solvency', C5], [x5, 1, 'Turnover', C2]], Z = X.reduce((s, q) => s + q[0].value * q[1], 0);
      f.plot.innerHTML = bars(X.map(([q, w, l, c]) => { const v = q.value * w; return { label: l, off: v < 0 ? Math.max(0, 25 + v * 23) : 25, w: Math.min(75, Math.abs(v) * 23), color: c, text: n2(v) }; }));
      f.out.innerHTML = `<span>Z = <b>${n2(Z)}</b></span><span>${Z > 2.99 ? 'Above 2.99: non-default group' : Z < 1.81 ? 'Below 1.81: default group' : 'Between 1.81 and 2.99: zone of ignorance'}</span>`;
      const g = x => x < 0 ? `(${F(x, 2)})` : F(x, 2);
      explain(f.calc, [
        ['Weighted sum:', T`\small 1.2\cdot ${g(x1.value)} + 1.4\cdot ${g(x2.value)} + 3.3\cdot ${g(x3.value)} + 0.6\cdot ${g(x4.value)} + ${F(x5.value, 2)} = ${F(Z, 2)}`],
        ['Profitability has the largest weight per unit. The weights were estimated from listed American manufacturers of the 1940s to 1960s: for other industries and private companies there are other versions.', null],
      ]);
    }
    upd();
  }

  const vizApp = root => caseLab(root, 'Which approach?', '', [
    ['Default occurs when assets fall below liabilities.', 0, '', 'Causal story from the balance sheet: structural.'],
    ['Default arrives by surprise, with an intensity estimated from spreads.', 1, '', 'Exogenous default: reduced form.'],
    ['Ratios of failed and surviving companies are compared, and a score is formed.', 2, '', 'Empirical: Z-score.'],
    ['The equity is treated as a call option.', 0, '', 'Merton, KMV.'],
    ['Transition matrix between ratings, recovery at maturity.', 1, '', 'Jarrow–Lando–Turnbull.'],
    ['Used to price credit derivatives consistently with the market.', 1, '', 'Reduced form fits prices easily.'],
  ], ['Structural', 'Reduced form', 'Empirical']);

  KT.chapter({
    id: 'caia2mod/credit', level: 'C2',
    kicker: 'CAIA Level II · Models and Allocation',
    title: 'Credit Risk Models',
    lead: 'Three ways of asking when a debtor will fail. The structural approach looks into the balance sheet, the reduced form counts events without asking why, and the empirical one compares the patient with earlier ones. We start with the bookkeeping of loss and end with a score.',
    tex: T`E[L] = EAD\cdot(1 - \htmlClass{c-beta}{RR})\cdot\htmlClass{c-prem}{PD}`,
    legend: [['c-beta', 'recovery rate'], ['c-prem', 'probability of default']],
    story: [
      ['cr-el', '<rect x="10" y="10" width="100" height="14" fill="currentColor"/><rect x="10" y="28" width="58" height="12" fill="currentColor" opacity=".6"/><rect x="10" y="44" width="14" height="12" fill="var(--hero-accent)"/>', 'Expected loss', 'EAD, RR, PD'],
      ['cr-st', '<path d="M12 52 H54 L108 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M54 6 V58" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Merton and KMV', 'Equity as an option'],
      ['cr-rf', '<path d="M10 8 Q34 48 112 54" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 58 H112" stroke="currentColor" stroke-width="4"/>', 'Reduced form', 'Default intensity'],
      ['cr-z', '<path d="M30 12 H90 L30 52 H90" fill="none" stroke="var(--hero-accent)" stroke-width="9"/>', 'Z-score', 'Lessons of the past'],
    ],
    secs: [
      ['cr-theory', 'Theory', 'Theory: what is credit risk?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Credit event</b><p>Bankruptcy, missed payment, downgrade, restructuring, state measure.</p></div>
<div><b>EAD</b><p>Exposure at default: principal and interest due.</p></div>
<div><b>LGD</b><p>Loss given default, here as an amount.</p></div>
<div><b>Recovery rate</b><p>Present value of what is recovered as a share of EAD.</p></div>
<div><b>PD</b><p>Probability of default in a period.</p></div>
<div><b>Credit spread</b><p>Yield above the riskless one.</p></div>
<div><b>Default trigger</b><p>Asset value at which the company fails.</p></div>
<div><b>Default intensity</b><p>Probability of default per unit of time, given survival so far.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1968 Edward Altman, a young doctoral graduate, compared 33 bankrupt manufacturers with 33 healthy ones and tried to find the combination of ratios that would best separate them. Bankers smiled at the five-term formula, then started using it. In 1970 George Akerlof’s article on used cars, rejected by three journals (one considered it trivial), explained why lenders cannot simply raise interest to compensate for risk: at a high rate only the “lemons” remain. Four years later Robert Merton saw that the owners of an indebted company actually hold an option. The three approaches of this chapter were born within six years. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three approaches</h3>
<table class="t"><tr><th></th><th>Structural</th><th>Reduced form</th><th>Empirical</th></tr>
<tr><td>Why does default happen?</td><td>assets fall below debt</td><td>not asked: random, exogenous</td><td>too complex; let data speak</td></tr>
<tr><td>Input</td><td>assets, debt, volatility</td><td>spreads, ratings, recovery</td><td>financial ratios</td></tr>
<tr><td>Output</td><td>spread, PD, distance</td><td>intensity, price</td><td>score, ranking</td></tr>
<tr><td>Example</td><td>Merton, KMV</td><td>Jarrow–Turnbull, Duffie–Singleton</td><td>Altman’s Z</td></tr></table>
<viz app>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Merton: simple capital structure, one zero-coupon debt.</b> In reality there are several layers, coupons, covenants, and default may occur at any time.</p>
<p><b>2. Merton: assets are observable and move smoothly.</b> They are not observable; and smooth movement makes default within weeks almost impossible, so short-term spreads come out far too low.</p>
<p><b>3. Reduced form: intensity is known.</b> It must be calibrated to prices; if it comes from spreads, it is a Q measure.</p>
<p><b>4. Empirical: the future resembles the sample.</b> New industry, new accounting, new results.</p>
</div>`],
      ['cr-el', 'Expected loss', 'Expected loss and the borrower’s knowledge', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Recovery rate</span>$$RR = \frac{PV(\text{recovered})}{EAD}$$</div><div class="fcard"><span class="flabel">Loss given default (amount)</span>$$LGD = EAD\,(1 - RR)$$</div><div class="fcard"><span class="flabel">Expected loss</span>$$E[L] = LGD\cdot PD$$</div><div class="fcard"><span class="flabel">PD from an observed spread (approximately)</span>$$PD \approx \frac{s}{1 - RR}$$</div></div>
<viz el>
<h3>Asymmetric information</h3>
<p><b>Adverse selection</b> comes before the contract: the borrower knows its quality better, and higher interest attracts the worse ones. Remedies: credit history, collateral, limits on size. <b>Moral hazard</b> comes after it: the borrower takes more risk with other people’s money. Remedies: covenants, monitoring, own contribution.</p>
<viz asym>`],
      ['cr-st', 'Structural', 'Structural models: Merton and KMV', T`
<div class="fgrid"><div class="fcard"><span class="flabel">At maturity</span>$$\small E_T = \max(A_T - K, 0),\ D_T = \min(A_T, K)$$</div><div class="fcard"><span class="flabel">Equity today</span>$$\footnotesize E = A\,N(d) - K e^{-r\tau}N(d - \sigma_A\sqrt\tau)$$</div><div class="fcard"><span class="flabel">Risky debt</span>$$\small D = K e^{-r\tau} - Put = K e^{-(r + s)\tau}$$</div><div class="fcard"><span class="flabel">Probability of default (Q)</span>$$1 - N(d - \sigma_A\sqrt\tau)$$</div></div>
<viz mer>
<viz ts>
<table class="t"><tr><th>If this rises …</th><th>cumulative PD</th><th>credit spread</th></tr>
<tr><td>maturity</td><td>rises</td><td>rises, or first rises and then falls (with high leverage)</td></tr>
<tr><td>asset volatility</td><td>rises</td><td>rises</td></tr>
<tr><td>leverage</td><td>rises</td><td>rises</td></tr>
<tr><td>riskless rate</td><td>falls</td><td>falls (because assets are assumed to grow faster)</td></tr></table>
<h3>KMV: making it usable</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Distance to default</span>$$DD = \frac{A - K}{A\,\sigma_A}$$</div><div class="fcard"><span class="flabel">Expected default frequency</span>$$\small EDF = \frac{\text{defaulted within a year with this } DD}{\text{all companies with this } DD}$$</div></div>
<viz kmv>`],
      ['cr-rf', 'Reduced form', 'Reduced-form models', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Survival until t; expected time</span>$$p(t) = e^{-\lambda t},\qquad E[\text{time}] = \frac{1}{\lambda}$$</div><div class="fcard"><span class="flabel">Default between t and s, seen from today</span>$$e^{-\lambda t} - e^{-\lambda s}$$</div><div class="fcard"><span class="flabel">Price without recovery</span>$$D = K e^{-(r + \lambda)T}$$</div><div class="fcard"><span class="flabel">With recovery (approximately)</span>$$D \approx K e^{-(r + \lambda(1 - RR))T}$$</div></div>
<viz red>
<viz price>
<table class="t"><tr><th>Model</th><th>Recovery</th><th>Particular feature</th></tr>
<tr><td>Jarrow–Turnbull (1995)</td><td>paid at maturity, whenever default occurs</td><td>two states: alive, defaulted</td></tr>
<tr><td>Jarrow–Lando–Turnbull (1997)</td><td>same</td><td>rating classes and transitions between them</td></tr>
<tr><td>Duffie–Singleton</td><td>at default, a fraction of the market value just before it</td><td>spread = λ(1 − RR); intensity may depend on the economy</td></tr></table>
<p><b>P or Q?</b> Intensity derived from prices contains a risk premium and is higher than the actual frequency. See <a href="#/caia2mod/rates">P and Q measures</a>.</p>`],
      ['cr-z', 'Z-score', 'Empirical models: the Z-score', T`
<div class="fcard"><span class="flabel">Altman’s Z (listed manufacturers)</span>$$\small Z = 1.2X_1 + 1.4X_2 + 3.3X_3 + 0.6X_4 + 1.0X_5$$</div>
<viz z>
<table class="t"><tr><th></th><th>Ratio</th><th>What does it show?</th></tr>
<tr><td>X₁</td><td>working capital / total assets</td><td>liquidity; persistent losses shrink current assets</td></tr>
<tr><td>X₂</td><td>retained earnings / total assets</td><td>profit accumulated over the lifetime; low for young firms, and they do fail more often</td></tr>
<tr><td>X₃</td><td>EBIT / total assets</td><td>earning power of assets, independent of tax and leverage</td></tr>
<tr><td>X₄</td><td>market value of equity / book value of liabilities</td><td>how far assets may fall before insolvency</td></tr>
<tr><td>X₅</td><td>sales / total assets</td><td>ability to generate revenue</td></tr></table>
<p><b>Reading:</b> above 2.99 non-default group; below 1.81 default group; between them the “zone of ignorance”. The number itself has no natural unit: it serves for ranking.</p>
<p>Default swaps, tranches: <a href="#/cfa2fi/cds">CDS</a>, <a href="#/caia1sp/cdo">CDOs</a>. Merton at Level I: <a href="#/caia1sp/credit">Credit Risk and Credit Derivatives</a>.</p>`],
      ['cr-prac', 'In practice', 'How is it done in practice? Three opinions on one loan', T`
<ol class="steps">
<li><b>Application</b><span class="who">lending fund</span><p>A packaging manufacturer, listed on a small exchange, asks for 45 million for four years.</p></li>
<li><b>Score</b><span class="who">junior analyst</span><p>Z = 2.1: zone of ignorance. Weakest element: working capital.</p></li>
<li><b>Market’s opinion</b><p>From the share price: assets 210, trigger 120, volatility 22%: distance 1.9; the database shows a frequency of 2.4%.</p></li>
<li><b>Peers’ spreads</b><p>390 basis points at 45% recovery: intensity 7.1% (Q). About three times the statistical frequency: the rest is premium.</p></li>
<li><b>Expected loss</b><p>Collateral: machinery and a building, sale in 18 months; recovery 58%. Expected loss 45 × 42% × 2.4% = 0.45 million a year.</p></li>
<li><b>Price</b><p>Spread 420 bp; covers 100 bp expected loss, 80 bp costs, leaves 240 bp for risk.</p></li>
<li><b>Conditions</b><p>Against moral hazard: debt/EBITDA below 3.5, no dividend while Z is below 2, monthly report.</p></li>
<li><b>Follow-up</b><p>Distance to default is recalculated weekly: it warned in the case of two earlier debtors five months before the accounts did.</p></li>
</ol>`],
    ],
    viz: { app: vizApp, el: vizEL, asym: vizAsym, mer: vizMer, ts: vizTs, kmv: vizKmv, red: vizRed, price: vizPrice, z: vizZ },
    qa: [
      ['Compare the three approaches to modelling credit risk.', 'Structural models derive default from the relation of asset value to debt; they explain, but their inputs are unobservable. Reduced-form models treat default as an exogenous random event with an intensity calibrated to prices; easy to fit, but silent on causes. Empirical models use historical data on failed and surviving companies and produce a score; practical, but dependent on the sample and only a ranking.', ['structural: assets and debt', 'reduced: intensity', 'empirical: score']],
      ['Which options do shareholders and lenders hold in the Merton model?', 'Shareholders hold a call on the assets with the face value of debt as strike. Lenders hold riskless debt and have sold a put on the assets with the same strike. The value of the put is the price of credit risk, and it determines the spread. This is why higher asset volatility benefits shareholders at the expense of lenders.', ['call', 'short put', 'volatility: conflict']],
      ['What does KMV add to the Merton model?', 'It estimates asset value and volatility, which are not observable, from the value and volatility of equity by solving two equations. It uses a default trigger reflecting short and long-term debt instead of the full face value. Finally it converts the distance to default into a probability by an empirical database, not by the normal distribution.', ['two equations', 'trigger', 'empirical EDF']],
      ['Why does the credit spread curve rise for a strong company and may fall for a weak one?', 'A strong company is unlikely to fail soon; only time can bring its assets near the trigger. A highly leveraged one is in danger now, but if it survives the first years, its assets have probably grown and further default is less likely. So its spreads peak early and then decline.', ['time increases danger', 'survivors are stronger', 'hump']],
      ['Distinguish adverse selection from moral hazard in lending and give a remedy for each.', 'Adverse selection: before the contract, since borrowers know their quality better, and unattractive terms drive away the good ones; remedy: screening, collateral. Moral hazard: after the contract the borrower takes more risk since the lender bears part of the loss; remedy: covenants, monitoring, the owner’s own contribution.', ['before: hidden quality', 'after: hidden action', 'remedies']],
    ],
    probs: [
      ['Expected loss (4 points)', 'Principal 200 million, interest due 12 million. In case of default 90 million would be recovered after 2 years; discount rate 8%, PD 2%. Calculate EAD, RR, LGD and expected loss.', [
        ['EAD', T`$$212$$`],
        ['Recovery', T`$$90/1.08^2 = 77.16;\quad RR = 36.4\%$$`],
        ['LGD', T`$$212 - 77.16 = 134.84$$`],
        ['Expected loss', T`$$134.84\cdot 2\% = 2.70\ \text{million}$$`]]],
      ['Merton (5 points)', 'Assets 200, debt 120 due in 2 years, asset volatility 30%, riskless rate 4%. Calculate equity, debt and spread. (N(1.605) = 0.946; N(1.180) = 0.881)', [
        ['d', T`$$\frac{\ln(200/120) + (0.04 + 0.045)\cdot 2}{0.3\sqrt 2} = 1.605$$`],
        ['Equity', T`$$200\cdot 0.946 - 120e^{-0.08}\cdot 0.881 \approx 91.5$$`],
        ['Debt', T`$$200 - 91.5 = 108.5$$`],
        ['Spread', T`$$\tfrac12\ln(120/108.46) - 4\% = 1.06\%$$`],
        ['PD (Q)', T`$$1 - 0.881 = 11.9\%$$`]]],
      ['Distance and frequency (3 points)', 'Assets 300 million, trigger 210 million, volatility 15%. Of 640 companies with the same distance 16 defaulted within a year. Calculate DD and EDF.', [
        ['DD', T`$$\frac{300 - 210}{300\cdot 0.15} = 2.0$$`],
        ['EDF', T`$$16/640 = 2.5\%$$`]]],
      ['Intensity (4 points)', 'Company X: λ = 4%. Probability of survival for 3 years, and of default in year 4 seen from today? Company Y defaults within 4 years with a probability of 10%: its intensity?', [
        ['Survival', T`$$e^{-0.12} = 88.7\%$$`],
        ['Year 4', T`$$e^{-0.12} - e^{-0.16} = 3.5\%$$`],
        ['Y', T`$$-\ln(0.9)/4 = 2.63\%$$`]]],
      ['Z-score (3 points)', 'X₁ = 5%, X₂ = 10%, X₃ = 6%, X₄ = 0.5, X₅ = 0.8. Calculate Z and interpret it.', [
        ['Terms', T`$$0.06 + 0.14 + 0.198 + 0.30 + 0.80$$`],
        ['Z', T`$$1.50$$`],
        ['Reading', 'Below 1.81: similar to the companies that failed.']]],
    ],
    vignette: '<p><b>Case.</b> Distressed debt fund Calder Row examines Vexley Ceramics. Market value of assets (estimated): 250 million, default trigger 190 million, asset volatility 12%. In the fund’s database 45 of 900 companies with the same distance to default failed within a year.</p><p>Vexley’s one-year zero-coupon note trades at a spread of 6%; expected recovery is 40%. The riskless rate is 3%. The analyst’s Z-score is 2.05. After the last loan Vexley’s owner used the money to buy a cryptocurrency mining company.</p>',
    mcq: [
      ['Distance to default:', ['2.0', '1.3', '0.24', '5.0'], 0, '60 / (250 · 12%).'],
      ['Expected default frequency:', ['5.0%', '2.0%', '10.0%', '12.0%'], 0, '45 / 900.'],
      ['Risk-neutral default intensity from the spread (approximately):', ['10%', '6%', '15%', '3.6%'], 0, '6% / (1 − 0.4).'],
      ['The intensity exceeds the frequency mainly because:', ['it contains a risk premium', 'the recovery rate is zero', 'the trigger is too low', 'Z is above 2'], 0, '6% spread divided by a loss of 60% gives 10%, twice the historical 5%. Investors demand a reward for bearing the risk.'],
      ['Expected loss for a year on an exposure of 20 million, by the database frequency:', ['0.6 million', '1.0 million', '1.2 million', '0.4 million'], 0, '20 · 60% · 5%.'],
      ['Reading of the Z-score:', ['zone of ignorance', 'default group', 'non-default group', 'default within a year is certain'], 0, '2.05 lies between 1.81 and 2.99. In this range the model has made errors in both directions.'],
      ['The purchase of the mining company is an example of:', ['moral hazard', 'adverse selection', 'reduced-form default', 'a rating transition'], 0, 'The behaviour changed after the loan had been paid out. Adverse selection would mean that Calder had overlooked a risk beforehand.'],
      ['In the Merton model higher asset volatility:', ['raises equity value at the lenders’ expense', 'raises both equity and debt', 'lowers the spread', 'has no effect'], 0, 'Equity is a call on the assets. What shareholders gain in option value, lenders lose.'],
      ['In KMV, distance is translated into probability by:', ['an empirical database', 'the normal distribution only', 'the Z-score', 'the recovery rate'], 0, 'It looks at how many companies with the same distance actually failed. A normal distribution would underestimate this at a great distance.'],
      ['A weakness of the Merton model:', ['too low spreads at short maturities', 'it ignores leverage', 'it needs no volatility', 'default is exogenous'], 0, 'Assets move in the model without jumps, so nobody can be surprised by default tomorrow. The market nevertheless demands a spread.'],
      ['An expected time to default of 25 years corresponds to an intensity of:', ['4%', '25%', '2.5%', '0.4%'], 0, 'The expected time to the first event is 1/λ, so λ = 1/25 = 4%.'],
      ['In the Merton model a rise of the riskless rate:', ['lowers the default probability and spread', 'raises both', 'raises only the spread', 'changes the face value of debt'], 0, 'Under Q, assets grow at the riskless rate. The faster they grow, the more rarely they end below the debt.'],
    ],
    sum: {
      formulas: [['expected loss', T`$EAD(1-RR)PD$`, ''], ['distance', T`$\frac{A-K}{A\sigma_A}$`, ''], ['survival', T`$e^{-\lambda t}$`, ''], ['spread', T`$s\approx\lambda(1-RR)$`, ''], ['Z', '1.2 · 1.4 · 3.3 · 0.6 · 1.0', '1.81 and 2.99']],
      mistakes: [['Recovery without discounting.', 'Its present value counts.'], ['N(d) in the probability of default.', T`$1-N(d-\sigma_A\sqrt\tau)$.`], ['Unconditional and conditional probability mixed up.', 'Divide by survival so far.'], ['Spread ÷ (1 − RR) = actual frequency.', 'It is a Q measure.']],
      terms: [['covenant', 'condition in a loan contract'], ['collateral', 'asset pledged as security'], ['downgrade', 'lowering of a rating'], ['working capital', 'current assets − current liabilities'], ['retained earnings', 'profit left in the company'], ['transition matrix', 'probabilities of moving between ratings']],
      goals: [['Expected loss', '<a href="#cr-el">Part 1</a>, T5, P1'], ['Merton and KMV', '<a href="#cr-st">Part 2</a>, T2–T4, P2–P3'], ['Reduced form', '<a href="#cr-rf">Part 3</a>, P4'], ['Z-score', '<a href="#cr-z">Part 4</a>, P5']],
      note: 'Previous: <a href="#/caia2mod/rates">Modeling Overview and Interest Rate Models</a>. Next: <a href="#/caia2mod/multifactor">Multi-Factor Equity Pricing Models</a>. Related: <a href="#/cfa2fi/credit">Credit Analysis Models (CFA)</a>.',
    },
    defs: { EAD: ['Exposure at default', ''], RR: ['Recovery rate', ''], PD: ['Probability of default', ''], LGD: ['Loss given default', 'Here an amount.'], L: ['Loss', ''], A: ['Value of the company’s assets', ''], AT: ['Asset value at maturity', ''], K: ['Face value of debt (default trigger)', ''], E: ['Value of equity', ''], ET: ['Equity at maturity', ''], D: ['Value of risky debt', ''], DT: ['Payment on the debt at maturity', ''], d: ['Auxiliary quantity of the Black–Scholes formula', ''], N: ['Cumulative normal distribution', ''], tau: ['Time to maturity', ''], sA: ['Asset volatility', ''], sE: ['Equity volatility', ''], s: ['Credit spread', ''], r: ['Riskless rate', ''], lam: ['Default intensity', ''], t: ['Time', ''], T: ['Maturity', ''], DD: ['Distance to default', 'In standard deviations.'], EDF: ['Expected default frequency', ''], Z: ['Altman’s score', ''], X1: ['Working capital / assets', ''], X2: ['Retained earnings / assets', ''], X3: ['EBIT / assets', ''], X4: ['Market value of equity / liabilities', ''], X5: ['Sales / assets', ''] },
    symbols: [['EAD', 'EAD'], ['RR', 'RR'], ['PD', 'PD'], ['LGD', 'LGD'], ['L', 'L'], ['A', 'A'], ['A_T', 'AT'], ['K', 'K'], ['E', 'E'], ['E_T', 'ET'], ['D', 'D'], ['D_T', 'DT'], ['d', 'd'], ['N', 'N'], [T`\tau`, 'tau'], [T`\sigma_A`, 'sA'], [T`\sigma_E`, 'sE'], ['s', 's'], ['r', 'r'], [T`\lambda`, 'lam'], ['t', 't'], ['T', 'T'], ['DD', 'DD'], ['EDF', 'EDF'], ['Z', 'Z'], ['X_1', 'X1'], ['X_2', 'X2'], ['X_3', 'X3'], ['X_4', 'X4'], ['X_5', 'X5']],
    terms: [['covenants', 'Conditions in a loan contract.'], ['collateral', 'Asset pledged as security.'], ['working capital', 'Current assets minus current liabilities.'], ['retained earnings', 'Profit left in the company.'], ['exogenous', 'Coming from outside, not explained by the model.'], ['basis points', 'Hundredths of a percentage point.'], ['leverage', 'Debt relative to assets.']],
  });
})();
