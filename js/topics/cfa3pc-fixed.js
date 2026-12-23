/* CFA Level III · Portfolio Construction · Overview of Fixed-Income Portfolio Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const price = (c, y, n) => { let s = 0; for (let t = 1; t <= n; t++) s += c / (1 + y) ** t; return s + 100 / (1 + y) ** n; };

  const vizMan = root => caseLab(root, 'Which kind of mandate?', 'Look at duration, tracking error and turnover against the benchmark.', [
    ['Duration 6.8 (benchmark 6.8), tracking error 0.04%, 5,000 bonds, turnover as the index.', 0, '', 'Replicates as closely as possible.', ['Pure indexing', 'Enhanced indexing', 'Active management']],
    ['Duration 6.7 (6.8), tracking error 0.35%, somewhat more corporate bonds, 600 bonds.', 1, '', 'The main risk factor is matched, only small departures in sector and quality.', ['Pure indexing', 'Enhanced indexing', 'Active management']],
    ['Duration 4.1 (6.8), 25% emerging countries, turnover three times the index.', 2, '', 'Large departure, among others in duration.', ['Pure indexing', 'Enhanced indexing', 'Active management']],
    ['Coupons and principal cover pension payments month by month.', 0, '', 'No reinvestment, no sale needed.', ['Cash flow matching', 'Duration matching', 'Pure indexing']],
    ['The duration and money duration of bonds equal those of the liabilities, cash flows do not.', 1, '', 'Immunisation: price and reinvestment effects offset each other.', ['Cash flow matching', 'Duration matching', 'Active management']],
  ], ['', '', '']);

  function vizDec(root) {
    const f = frame(root, 'What does the expected return of a bond consist of?', 'Coupon 3%, seven years, one-year horizon. Yield now 3.6%.');
    const s = slider(f.ctr, { label: 'Slope: yield of the 6-year bond is lower by', min: -0.005, max: 0.005, step: 0.0005, value: 0.0015, format: p2 }, upd);
    const y = slider(f.ctr, { label: 'Expected change of yields', min: -0.02, max: 0.02, step: 0.001, value: -0.003, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Expected change of the spread', min: -0.02, max: 0.02, step: 0.001, value: 0.001, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Expected credit loss', min: 0, max: 0.03, step: 0.001, value: 0.002, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Expected change of the currency', min: -0.05, max: 0.05, step: 0.005, value: 0, format: p1 }, upd);
    function upd() {
      const p = price(3, 0.036, 7), q = price(3, 0.036 - s.value, 6), cy = 3 / p, roll = q / p - 1, y6 = 0.036 - s.value, D = (q - price(3, y6 + 1e-4, 6)) / q / 1e-4, Cx = (price(3, y6 + 1e-3, 6) + price(3, y6 - 1e-3, 6) - 2 * q) / q / 1e-6, dy = -D * y.value + 0.5 * Cx * y.value ** 2, ds = -D * c.value + 0.5 * Cx * c.value ** 2, tot = cy + roll + dy + ds - l.value + x.value, A = [['Coupon income', cy], ['Rolldown', roll], ['Yield view', dy], ['Spread view', ds], ['Credit loss', -l.value], ['Currency', x.value], ['Expected return', tot]], M = Math.max(...A.map(a => Math.abs(a[1])), 0.01);
      f.plot.innerHTML = bars(A.map(([n, v], i) => ({ label: n, off: v < 0 ? 45 - Math.abs(v) / M * 45 : 45, w: Math.abs(v) / M * (v < 0 ? 45 : 55), color: i === 6 ? C1 : v < 0 ? C2 : C3, text: p2(v) })));
      f.out.innerHTML = `<span>Expected return: <b>${p2(tot)}</b></span><span>Rolling yield: <b>${p2(cy + roll)}</b></span>`;
      explain(f.calc, [
        ['Coupon income:', T`\frac{3}{${F(p, 2)}} = ${P(cy, 2)}`],
        ['Rolldown: price in a year on an unchanged curve, relative to today’s.', T`\frac{${F(q, 2)}}{${F(p, 2)}} - 1 = ${P(roll, 2)}`],
        ['Yield view with duration and convexity at the end of the horizon:', T`-${F(D, 2)}\cdot(${P(y.value, 1)}) + 0.5\cdot ${F(Cx, 1)}\cdot(${P(y.value, 1)})^2 = ${P(dy, 2)}`],
        ['Spread view in the same way, then expected loss and currency. The sum:', T`${P(tot, 2)}`],
        ['Approximation: it ignores tax, reinvestment is at the yield, and local richness of a bond is not included.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'What does it cost if a bond is hard to sell?', 'Bond dealers quote the spread in yield. Multiplied by duration it is a loss of price.');
    const b = slider(f.ctr, { label: 'Bid–ask spread in yield, basis points', min: 0.5, max: 60, step: 0.5, value: 12, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Duration', min: 1, max: 20, step: 0.5, value: 8, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Extra yield for illiquidity, basis points a year', min: 0, max: 200, step: 5, value: 45, format: n0 }, upd);
    function upd() {
      const c = b.value * d.value / 1e4, h = p.value > 0 ? c * 1e4 / p.value : Infinity, M = Math.max(c, p.value * 5 / 1e4, 1e-6);
      f.plot.innerHTML = bars([{ label: 'Cost of buying and selling', w: c / M * 100, color: C2, text: p2(c) }, ...[1, 3, 5].map(t => ({ label: `Extra yield, ${t} year${t > 1 ? 's' : ''}`, w: p.value * t / 1e4 / M * 100, color: C3, text: p2(p.value * t / 1e4) }))]);
      f.out.innerHTML = `<span>It pays if held for at least <b>${isFinite(h) ? n1(h) + ' years' : 'never'}</b></span>`;
      explain(f.calc, [
        ['Cost of a round trip:', T`${F(b.value / 1e4, 5)}\cdot ${F(d.value, 1)} = ${P(c, 2)}`],
        ['Break-even holding period:', p.value > 0 ? T`\frac{${P(c, 2)}}{${P(p.value / 1e4, 2)}} = ${F(h, 1)}\ \text{years}` : T`\infty`],
        ['So illiquid bonds suit those who hold them to the end. Active traders look for liquid ones, or use derivatives.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Leverage in a bond portfolio', 'Own capital 100.');
    const b = slider(f.ctr, { label: 'Borrowed', min: 0, max: 400, step: 10, value: 100, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Return on bonds', min: -0.1, max: 0.12, step: 0.005, value: 0.045, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Borrowing rate', min: 0, max: 0.08, step: 0.0025, value: 0.025, format: p2 }, upd);
    function upd() {
      const g = x => x + b.value / 100 * (x - r.value), v = g(i.value), X = [-0.1, 0.12], y = [...X.map(g), ...X], pad = 0.02;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: X, label: 'Return on bonds', format: p0 }, y: { domain: [Math.min(...y) - pad, Math.max(...y) + pad], label: 'Return on own capital', format: p0 }, legend: [{ label: 'without leverage', color: MUTED }, { label: 'with leverage', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, x]), color: MUTED, width: 2 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'vline', value: r.value, color: C2 }, { type: 'points', data: [[i.value, v]], color: C3, r: 7 }] });
      const wipe = b.value >= 0 ? -(100 - b.value * r.value) / (100 + b.value) : -1;
      f.out.innerHTML = `<span>Return on own capital: <b>${p2(v)}</b></span><span>Own capital is lost at a bond return of <b>${p1(wipe)}</b></span>`;
      explain(f.calc, [
        ['Leveraged return:', T`${P(i.value, 1)} + \frac{${b.value}}{100}\cdot(${P(i.value, 1)} - ${P(r.value, 2)}) = ${P(v, 2)}`],
        [i.value > r.value ? 'Bonds earn more than the loan costs, so leverage helps.' : 'Bonds earn less than the loan costs: leverage makes it worse.', null],
        ['The duration of own capital grows as well: with equal borrowing it is twice as large.', null],
      ]);
    }
    upd();
  }

  function vizRepo(root) {
    const f = frame(root, 'Repo: borrowing against a bond', 'We sell the bond, and buy it back later at a higher price.');
    const v = slider(f.ctr, { label: 'Market value of the bond, million', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Haircut', min: 0, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Repo rate', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Days', min: 1, max: 90, step: 1, value: 7, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Fall of the bond price meanwhile', min: 0, max: 0.2, step: 0.005, value: 0.01, format: p1 }, upd);
    function upd() {
      const L = v.value * (1 - h.value), I = L * 1e6 * r.value * d.value / 360, C = v.value * (1 - x.value) - L, lev = h.value > 0 ? 1 / h.value : Infinity;
      f.plot.innerHTML = bars([{ label: 'Loan', w: L / v.value * 100, color: C1, text: `${n2(L)} m` }, { label: 'Collateral after the fall', w: (1 - x.value) * 100, color: C >= 0 ? C3 : C2, text: `${n2(v.value * (1 - x.value))} m` }]);
      f.out.innerHTML = `<span>Interest: <b>${n0(I)}</b></span><span>${C >= 0 ? `The lender still has a reserve of ${n2(C)} million` : `<b>${n2(-C)} million</b> of the loan is not covered: more collateral is requested`}</span><span>Largest leverage: <b>${isFinite(lev) ? n0(lev) + ' times' : 'unlimited'}</b></span>`;
      explain(f.calc, [
        ['Loan after the haircut:', T`${v.value}\cdot(1 - ${F(h.value, 3)}) = ${F(L, 2)}\ \text{million}`],
        ['Interest:', T`${F(L, 2)}\cdot 10^6\cdot ${F(r.value, 4)}\cdot\frac{${d.value}}{360} = ${n0(I)}`],
        ['The repurchase price is the loan plus this interest. The haircut protects the lender, and limits leverage.', null],
      ]);
    }
    upd();
  }

  function vizFut(root) {
    const f = frame(root, 'Futures: large exposure for a small deposit', 'Bond futures, contract value 125 thousand.');
    const n = slider(f.ctr, { label: 'Number of contracts', min: 1, max: 200, step: 1, value: 40, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Margin for one contract', min: 1000, max: 10000, step: 250, value: 2500, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Change of the price', min: -0.05, max: 0.05, step: 0.0025, value: -0.01, format: p2 }, upd);
    function upd() {
      const N = n.value * 125e3, M = n.value * m.value, L = (N - M) / M, g = N * q.value;
      f.plot.innerHTML = bars([{ label: 'Exposure', w: 100, color: C1, text: n0(N) }, { label: 'Margin', w: M / N * 100, color: C4, text: n0(M) }]);
      f.out.innerHTML = `<span>Leverage: <b>${n1(L)}</b></span><span>Result: <b>${n0(g)}</b>, that is <b>${p0(g / M)}</b> of the margin</span>`;
      explain(f.calc, [
        ['Exposure:', T`${n.value}\cdot 125{,}000 = ${n0(N).replace(/,/g, '{,}')}`],
        ['Futures leverage = (exposure − margin)/margin:', T`\frac{${n0(N).replace(/,/g, '{,}')} - ${n0(M).replace(/,/g, '{,}')}}{${n0(M).replace(/,/g, '{,}')}} = ${F(L, 1)}`],
        ['Swaps work in the same way: receiving fixed is like a fixed-rate bond bought from a floating-rate loan.', null],
      ]);
    }
    upd();
  }

  const O = ['Type I', 'Type II', 'Type III', 'Type IV'];
  const vizTyp = root => caseLab(root, 'Four types of liability', 'I: amount and date known. II: amount known, date uncertain. III: date known, amount uncertain. IV: neither is known.', [
    ['Our own fixed-rate bond without options.', 0, '', 'Everything is known: Macaulay duration is enough.'],
    ['A term life insurance policy with a fixed sum.', 1, '', 'The sum is fixed, the date of death is not.'],
    ['Our own bond that we may call at par.', 1, '', 'The amount is given, but it may be repaid earlier. Effective duration is needed.'],
    ['Our own floating-rate bond.', 2, '', 'Dates are fixed, the interest is not.'],
    ['An inflation-linked bond.', 2, '', 'The amount depends on the price index.'],
    ['Damage insurance (house, car).', 3, '', 'We know neither when nor how much.'],
    ['Defined benefit pension promises.', 3, '', 'Depends on wages, length of service and length of life.'],
    ['Demand deposits of a bank.', 1, '', 'The sum is known, the client decides when to withdraw.'],
  ], O);

  function vizCfm(root) {
    const f = frame(root, 'Cash flow matching: from back to front', 'Liabilities in three years; bonds of 1, 2 and 3 years pay a yearly coupon.');
    const a = slider(f.ctr, { label: 'Liability in year 1', min: 0, max: 200, step: 5, value: 60, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Liability in year 2', min: 0, max: 200, step: 5, value: 80, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Liability in year 3', min: 0, max: 200, step: 5, value: 100, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Coupon of the bonds', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const L = [a.value, b.value, c.value], q = k.value, N3 = L[2] / (1 + q), N2 = (L[1] - N3 * q) / (1 + q), N1 = (L[0] - (N3 + N2) * q) / (1 + q), ok = N1 >= 0 && N2 >= 0;
      f.plot.innerHTML = table(['Bond', 'Face value', 'Year 1', 'Year 2', 'Year 3'], [['3 years', n2(N3), n2(N3 * q), n2(N3 * q), n2(N3 * (1 + q))], ['2 years', n2(N2), n2(N2 * q), n2(N2 * (1 + q)), ''], ['1 year', n2(N1), n2(N1 * (1 + q)), '', ''], ['<b>Together</b>', n2(N1 + N2 + N3), ...L.map(x => `<b>${n2(x)}</b>`)]]);
      f.out.innerHTML = ok ? `<span>Total face value: <b>${n2(N1 + N2 + N3)}</b></span>` : '<span>A negative amount appears: earlier coupons are more than needed. An exact match is not possible, the surplus has to be reinvested.</span>';
      explain(f.calc, [
        ['Start with the last one:', T`\frac{${L[2]}}{1 + ${F(q, 3)}} = ${F(N3, 2)}`],
        ['In year 2 its coupon already helps:', T`\frac{${L[1]} - ${F(N3 * q, 2)}}{${F(1 + q, 3)}} = ${F(N2, 2)}`],
        ['In year 1 both do:', T`\frac{${L[0]} - ${F((N3 + N2) * q, 2)}}{${F(1 + q, 3)}} = ${F(N1, 2)}`],
        ['Advantage: no interest rate risk, no rebalancing. Disadvantage: expensive, inflexible, and the desired maturities are not always available. In accounting it may allow debt to be removed from the balance sheet (defeasance).', null],
      ]);
    }
    upd();
  }

  function vizLad(root) {
    const f = frame(root, 'Ladder, barbell, bullet', 'Three portfolios of zero-coupon bonds, with the same duration of 5.5 years. Yield 4%.');
    const d = slider(f.ctr, { label: 'Parallel change of yields', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Steepening (long minus short)', min: -0.02, max: 0.02, step: 0.0025, value: 0, format: p2 }, upd);
    const A = { Ladder: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], Barbell: [1, 1, 1, 1, 1, 10, 10, 10, 10, 10], Bullet: [5, 5, 5, 5, 5, 6, 6, 6, 6, 6] };
    function upd() {
      const y = t => 0.04 + d.value + s.value * (t - 5.5) / 9, R = Object.entries(A).map(([n, t]) => [n, t.reduce((u, q) => u + (1.04 / (1 + y(q))) ** q, 0) / 10 - 1, t.reduce((u, q) => u + q * (q + 1), 0) / 10 / 1.04 ** 2, t.filter(q => q <= 1).length / 10]), M = Math.max(...R.map(r => Math.abs(r[1])), 1e-4);
      f.plot.innerHTML = bars(R.map((r, i) => ({ label: r[0], off: r[1] < 0 ? 50 - Math.abs(r[1]) / M * 50 : 50, w: Math.abs(r[1]) / M * 50, color: [C3, C2, C1][i], text: p2(r[1]) }))) + table(['', 'Convexity', 'Matures within a year'], R.map(r => [r[0], n1(r[2]), p0(r[3])]));
      f.out.innerHTML = `<span>Best now: <b>${R.reduce((a, b) => b[1] > a[1] + 1e-9 ? b : a)[0]}</b></span>`;
      explain(f.calc, [
        ['Value change by the approximation of duration, the same for all three (yield change ' + p2(d.value) + '):', T`-\frac{5.5}{1.04}\cdot(${P(d.value, 2)}) = ${P(-5.5 / 1.04 * d.value, 2)}`],
        ['The rest is convexity: the more spread out the payments, the more. The barbell gains most in a large parallel move, but suffers when the curve steepens.', null],
        ['The ladder is in the middle, and something always matures: cash without a sale, reinvestment spread over time.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3pc/fixed', level: 'III',
    kicker: 'CFA Level III · Portfolio Construction',
    title: 'Overview of Fixed-Income Portfolio Management',
    lead: 'Bonds are the quiet part of the portfolio, until somebody asks what they are for. For income? For a shock absorber? For paying pensions? The answer decides everything: the maturity, the credit quality, the leverage, and even what counts as risk.',
    tex: T`r_P = \htmlClass{c-beta}{r_I} + \htmlClass{c-prem}{\frac{V_B}{V_E}(r_I - r_B)}`,
    legend: [['c-beta', 'return on the bonds'], ['c-prem', 'effect of leverage: borrowed/own × (return − cost)']],
    story: [
      ['fx-role', '<path d="M20 54 V22 M42 54 V22 M64 54 V22 M86 54 V22" stroke="currentColor" stroke-width="6"/><path d="M100 54 V8" stroke="var(--hero-accent)" stroke-width="8"/><path d="M12 56 H110" stroke="currentColor" stroke-width="2"/>', 'Role and mandates', 'What for, and how?'],
      ['fx-ret', '<path d="M12 48 C34 26 62 16 108 12" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="84" cy="14" r="6" fill="currentColor"/><circle cx="54" cy="22" r="6" fill="var(--hero-accent)"/><path d="M78 24 L64 28" stroke="var(--hero-accent)" stroke-width="3"/>', 'Return and liquidity', 'Six components'],
      ['fx-lev', '<path d="M14 46 L106 22" stroke="currentColor" stroke-width="4"/><path d="M52 54 L60 34 L70 54 Z" fill="var(--hero-accent)"/><circle cx="98" cy="14" r="7" fill="currentColor"/>', 'Leverage and tax', 'Repo, futures, swaps'],
      ['fx-ldi', '<path d="M22 56 V8 M54 56 V8 M22 48 H54 M22 36 H54 M22 24 H54 M22 12 H54" stroke="var(--hero-accent)" stroke-width="4"/><path d="M72 50 H106 M72 36 H106 M72 22 H106" stroke="currentColor" stroke-width="4"/>', 'Liabilities and ladders', 'Matching, laddering'],
    ],
    secs: [
      ['fx-theory', 'Theory', 'Theory: what is a bond portfolio for?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Macaulay duration</b><p>Average time of the payments, in years.</p></div>
<div><b>Modified duration</b><p>Percent price change for a one-point yield change.</p></div>
<div><b>Effective duration</b><p>The same from model prices, for bonds with options.</p></div>
<div><b>Key rate duration</b><p>Sensitivity to one point of the curve.</p></div>
<div><b>Money duration, PVBP</b><p>Price change in money, for one basis point.</p></div>
<div><b>Convexity</b><p>The curvature: it makes gains larger and losses smaller than duration alone says.</p></div>
<div><b>Spread</b><p>Yield above the government bond.</p></div>
<div><b>Repo</b><p>Loan secured by a bond, in the form of sale and repurchase.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1938 <b>Frederick Macaulay</b> introduced duration, for historical statistics. In 1952 the British actuary <b>Frank Redington</b> used the same idea for a practical question: how should an insurer invest so that it can pay even if interest rates change? He called it immunisation. Since then bonds have had two worlds: one looks for return, the other for matching. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The bond portfolio has a mandate: either it has to match liabilities, or it has to produce total return against a benchmark. The same bond may be safe in one, and risky in the other.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Correlation with shares is low.</b> It holds in ordinary times for government bonds. High-yield bonds move with shares, and in an inflation shock government bonds do too.</p>
<p><b>2. Yield changes are small and parallel.</b> Portfolio duration, as an average of durations, is exact only in this case.</p>
<p><b>3. The bond can be sold.</b> Many bonds are not traded for weeks.</p>
<p><b>4. Leverage can be renewed.</b> A repo lasts for days, the bond for years.</p>
</div>`],
      ['fx-role', 'Role and mandates', 'The role of bonds, mandates, measures', T`
<table class="t"><tr><th>Role</th><th>Which bonds?</th></tr>
<tr><td>Diversification</td><td>government bonds against shares; different countries and sectors against each other</td></tr>
<tr><td>Regular cash flow</td><td>fixed-rate bonds; dates can be planned</td></tr>
<tr><td>Inflation protection</td><td>floating rate: coupon only; inflation-linked: coupon and principal</td></tr></table>
<table class="t"><tr><th></th><th>Pure indexing</th><th>Enhanced indexing</th><th>Active</th></tr>
<tr><td>Aim</td><td>return of the index</td><td>+0.2 to 0.3%</td><td>+0.5% or more</td></tr>
<tr><td>Duration</td><td>same</td><td>same</td><td>may depart a lot</td></tr>
<tr><td>Other factors</td><td>same</td><td>small departures</td><td>large departures</td></tr>
<tr><td>Turnover</td><td>as the index</td><td>a little more</td><td>high</td></tr></table>
<viz man>
<p><b>For portfolios</b> duration and convexity are averages weighted by market value. Adding convexity is not free: a lower yield is its price, worth paying if volatility will be larger than what the market expects.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Portfolio duration</span>$$D_P = \sum_j D_j\,\frac{MV_j}{MV}$$</div>
<div class="fcard"><span class="flabel">Zero-coupon bond</span>$$D = T,\qquad \text{convexity}\approx T^2$$</div>
</div>`],
      ['fx-ret', 'Return and liquidity', 'Components of return, liquidity', T`
<viz dec>
<div class="fcard"><span class="flabel">Expected return</span>$$\begin{aligned}E(R) \approx{}& \text{coupon} + \text{rolldown}\\ & + E(\Delta\text{yield}) + E(\Delta\text{spread})\\ & - E(\text{credit loss}) + E(\Delta\text{currency})\end{aligned}$$</div>
<viz liq>
<table class="t"><tr><th>More liquid</th><th>Less liquid</th></tr>
<tr><td>government, just issued (on the run)</td><td>older series (off the run)</td></tr>
<tr><td>good credit quality</td><td>weak credit quality</td></tr>
<tr><td>frequent issuer, large issue</td><td>rare issuer, small issue</td></tr>
<tr><td>simple bond, short maturity</td><td>with options, structured, long</td></tr></table>
<p><b>Consequences:</b> without trades the price is estimated from similar bonds (matrix pricing); those who hold to maturity collect the liquidity premium, those who trade avoid it; futures, swaps, credit derivatives and bond ETFs can replace illiquid bonds.</p>`],
      ['fx-lev', 'Leverage and tax', 'Leverage and taxation', T`
<viz lev>
<viz fut>
<viz repo>
<deal repo>
<table class="t"><tr><th></th><th>Repo</th><th>Securities lending</th></tr>
<tr><td>Main purpose</td><td>financing (or a particular bond)</td><td>short selling</td></tr>
<tr><td>Term</td><td>fixed, from one day</td><td>open, can be recalled at any time</td></tr>
<tr><td>Price</td><td>repo rate</td><td>fee, or interest on collateral minus rebate</td></tr>
<tr><td>Protection</td><td>haircut</td><td>collateral above 100%</td></tr></table>
<div class="fcard"><span class="flabel">Rebate rate to the borrower</span>$$\footnotesize \text{collateral earnings rate} - \text{lending rate}$$</div>
<p>For sought-after bonds the rebate may be negative.</p>
<div class="box warn"><b>Spiral.</b> Prices fall → leverage rises → lenders ask for more collateral → sale at any price → prices fall further. This is how leverage turns a small loss into a large one.</div>
<h3>Tax</h3>
<ul>
<li>Tax-exempt investors look only at expected return; taxable ones at what remains.</li>
<li>Interest is usually taxed more heavily than price gains, and its date cannot be chosen; that of a sale can.</li>
<li>Realise losses early, gains late (tax loss harvesting); keep turnover low.</li>
<li>Loss can usually be offset only against gains, and carried forward.</li>
<li>The form matters: in some countries a fund passes its gains through to investors every year, in others tax is due only when units are sold.</li>
</ul>`],
      ['fx-ldi', 'Liabilities and ladders', 'Liability-driven investing and laddered portfolios', T`
<viz typ>
<p><b>Liability-driven investing:</b> liabilities are given, and assets are fitted to them. The reverse, <b>asset-driven liabilities</b>, is when a leasing company chooses its debt to fit its contracts.</p>
<viz cfm>
<p><b>Duration matching</b> requires only that durations agree, and that the market value of assets covers the liabilities. It is cheaper and more flexible, but has to be rebalanced, and it is not perfect if the curve changes its shape. Details: <a href="#/cfa3pm/ldi">Liability-Driven and Index-Based Strategies</a>.</p>
<viz lad>
<table class="t"><tr><th>Advantages of a ladder</th><th>Disadvantages</th></tr>
<tr><td>price and reinvestment risk balance each other</td><td>costs of many small purchases</td></tr>
<tr><td>convexity higher than for a bullet</td><td>a fund may be better diversified by issuer</td></tr>
<tr><td>something always matures: liquidity</td><td>fund units can be sold more easily than single bonds</td></tr></table>`],
      ['fx-prac', 'In practice', 'How is it done in practice? A bond mandate', T`
<ol class="steps">
<li><b>Question</b><span class="who">committee</span><p>What is it for? “Shock absorber beside shares, and cash for two years of payments.”</p></li>
<li><b>Benchmark</b><p>Government and good corporate bonds, duration 6.</p></li>
<li><b>Ladder for the payments</b><p>8 bonds, one maturing every quarter.</p></li>
<li><b>The rest, enhanced index</b><span class="who">manager</span><p>Duration ±0.25, high-yield not allowed (it would move with shares).</p></li>
<li><b>Yearly expectation</b><p>3.4% coupon + 0.3% rolldown − 0.1% loss = 3.6%.</p></li>
<li><b>Leverage</b><p>Only futures, only to adjust duration.</p></li>
<li><b>Report</b><p>Duration, key rates, spread, liquidity: how much could be sold in five days?</p></li>
</ol>`],
    ],
    deals: {
      repo: { type: 'cf', n: 2, ticks: ['start', '', 'after 7 days'], rowH: 74, left: 150, right: 60, aria: 'Cash and bond flows of a repo', rows: [{ name: 'Fund', sub: 'borrows', flows: [{ t: 0, v: 1, text: '19.60 million cash', color: 'c3' }, { t: 2, v: -1, text: '19.60 m + interest', color: 'c2' }] }, { name: 'Bank', sub: 'lends', flows: [{ t: 0, v: 1, text: 'bond worth 20 m', color: 'c1' }, { t: 2, v: -1, text: 'returns the bond', color: 'c4' }] }], caption: 'Upward arrow: the party receives. Economically a loan, legally a sale and a repurchase.' },
    },
    viz: { man: vizMan, dec: vizDec, liq: vizLiq, lev: vizLev, fut: vizFut, repo: vizRepo, typ: vizTyp, cfm: vizCfm, lad: vizLad },
    qa: [
      ['What roles do bonds play in a portfolio?', 'They diversify, since good quality bonds have low correlation with shares; they provide regular, plannable cash flow; and in floating-rate or inflation-linked form they partly protect from inflation. The degree of diversification changes: in an inflation shock shares and bonds may fall together.', ['diversification', 'cash flow', 'inflation']],
      ['Explain the components of expected bond return.', 'Coupon income is the yearly coupon divided by the price. Rolldown is the price change on an unchanged curve; together they are the rolling yield. To these are added the effect of the expected change in yields and spreads by duration and convexity, minus expected credit losses, plus the expected currency change.', ['coupon + rolldown', 'yield and spread view', 'credit loss, currency']],
      ['How does liquidity affect bond portfolio management?', 'Illiquid bonds have wider bid–ask spreads and a higher yield, so they suit buy-and-hold investors. Prices are often estimated by matrix pricing. Managers may replace illiquid bonds with derivatives or ETFs, and high trading costs reduce the benefit of active management.', ['yield premium', 'matrix pricing', 'substitutes']],
      ['What are the risks of leverage in a bond portfolio?', 'Leverage increases losses if the return on assets falls below the cost of borrowing. Falling prices raise leverage, lenders call for collateral, and forced sales at low prices may follow. Short-term financing such as repo may be withdrawn exactly in a crisis.', ['magnified loss', 'forced sale', 'refinancing risk']],
      ['Compare cash flow matching with a laddered portfolio.', 'Cash flow matching chooses bonds whose payments exactly cover known liabilities; it needs no reinvestment, but is expensive and inflexible. A ladder spreads maturities evenly, without targeting particular liabilities; it balances price and reinvestment risk, gives liquidity and more convexity than a bullet.', ['exact payments', 'even maturities', 'liquidity, convexity']],
    ],
    probs: [
      ['Calculate the leveraged return (3 points)', 'Own capital 80 million, loan 120 million at 2%. Bonds return 3.5%. And if they return 1%?', [
        ['At 3.5%', T`$$3.5 + \frac{120}{80}\cdot(3.5 - 2) = 5.75\%$$`],
        ['At 1%', T`$$1 + 1.5\cdot(1 - 2) = -0.5\%$$`]]],
      ['Calculate the expected return (5 points)', 'Price 98.0, coupon 3.2, expected price in a year on an unchanged curve 98.5. Duration at the end of the horizon 5.0, convexity 30, expected yield change −0.25%. Expected credit loss 0.15%. Currency −0.8%.', [
        ['Coupon', T`$$3.2/98 = 3.27\%$$`],
        ['Rolldown', T`$$98.5/98 - 1 = 0.51\%$$`],
        ['Yield view', T`$$5\cdot 0.25\% + 0.5\cdot 30\cdot 0.0025^2 = 1.26\%$$`],
        ['Together', T`$$3.27 + 0.51 + 1.26 - 0.15 - 0.80 = 4.09\%$$`]]],
      ['Justify a sale (4 points)', '5 million cash is needed. Bond A: fair price, embedded gain 8%. Bond B: slightly undervalued, embedded loss 6%. Which is to be sold for a tax-exempt and which for a taxable fund?', [
        ['Tax-exempt', 'A: only valuation matters, B is worth keeping.'],
        ['Taxable', 'B: the realised loss reduces the tax on other gains, and the gain on A can be postponed.'],
        ['Condition', 'The tax advantage must exceed the undervaluation given up.']]],
      ['Cash flow matching (4 points)', 'Liabilities: 50 in a year, 70 in two years. Bonds with a coupon of 5%. Calculate the face values.', [
        ['2 years', T`$$70/1.05 = 66.67$$`],
        ['1 year', T`$$\frac{50 - 3.33}{1.05} = 44.44$$`],
        ['Check', T`$$44.44\cdot 1.05 + 3.33 = 50.0$$`]]],
      ['Cost of trading (2 points)', 'Bid–ask spread 25 basis points in yield, duration 9. Extra yield 60 basis points a year. How long does it have to be held?', [
        ['Cost', T`$$0.0025\cdot 9 = 2.25\%$$`],
        ['Time', T`$$2.25/0.60 = 3.75\ \text{years}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Rufus Oyelaran is responsible for the bonds of an insurer and a pension fund. Fund P has a duration of 7.1 against 7.0 for the benchmark, a tracking error of 0.3%, and slightly overweights corporate bonds. In fund Q own capital is 200 million, the repo loan 300 million at 3%; bonds are expected to return 4%.</p><p>Bond K: price 104, coupon 4.5; on an unchanged curve its price in a year will be 103.6. Duration then 4, convexity may be ignored; Rufus expects yields to fall by 0.3 points. Expected credit loss 0.2%.</p><p>A dealer quotes a structured bond with a duration of 6 with a bid–ask spread of 40 basis points. The liabilities of the insurer come from house insurance. For a private client Rufus is considering a ladder of 1 to 10 years.</p>',
    mcq: [
      ['The approach of fund P:', ['enhanced indexing', 'pure indexing', 'active management'], 0, 'A small tracking error, matched duration and slight deliberate deviations lie between exact replication and active management.'],
      ['The expected return of fund Q on own capital:', ['5.5%', '4.0%', '7.0%'], 0, '4 + 1.5·1.'],
      ['If bonds return only 2%, the return of fund Q:', ['0.5%', '2.0%', '3.5%'], 0, '2 + 1.5·(−1).'],
      ['The coupon income of bond K:', ['4.33%', '4.50%', '4.34% with rolldown'], 0, '4.5/104.'],
      ['The rolling yield of bond K:', ['3.94%', '4.33%', '4.71%'], 0, '4.33 − 0.38.'],
      ['The expected return of bond K:', ['4.94%', '5.14%', '3.74%'], 0, '3.94 + 1.2 − 0.2.'],
      ['The cost of buying and selling the structured bond:', ['2.4%', '0.4%', '24%'], 0, '0.0040·6.'],
      ['The liabilities of the insurer are of type:', ['IV', 'I', 'III'], 0, 'With house insurance neither the amount nor the date of claims is known. This is exactly Type IV.'],
      ['An advantage of the ladder over a bullet of the same duration:', ['higher convexity and regular maturities', 'higher yield in every case', 'no credit risk'], 0, 'Cash flows spread over many years have more convexity than a single one. Every year a part falls due and can be reinvested.'],
      ['Repo differs from securities lending in that:', ['its term is usually fixed', 'it has no collateral', 'its main purpose is short selling'], 0, 'A repo has an agreed date for buying back. A securities loan is usually open and can be recalled at any time; both have collateral.'],
      ['High-yield bonds next to shares:', ['diversify less than government bonds', 'diversify better', 'have no correlation with them'], 0, 'High-yield bonds suffer in a recession, like shares. Government bonds then typically rise.'],
      ['A taxable investor should in general realise:', ['losses early, gains late', 'gains early, losses late', 'neither ever'], 0, 'Losses realised early reduce tax immediately, and deferred gains continue working without tax.'],
    ],
    sum: {
      formulas: [['leveraged return', T`$r_I + \frac{V_B}{V_E}(r_I - r_B)$`, 'V: borrowed, own'], ['futures leverage', T`$\frac{\text{exposure} - \text{margin}}{\text{margin}}$`, ''], ['rolldown', T`$\frac{P_{1}}{P_0} - 1$`, 'on an unchanged curve'], ['yield view', T`$-D\,\Delta y + \frac{1}{2}C(\Delta y)^2$`, 'duration at the end of the horizon'], ['repo interest', T`$L\cdot r\cdot\frac{\text{days}}{360}$`, ''], ['trading cost', 'spread in yield · duration', '']],
      mistakes: [['Yield to maturity = expected return.', 'Rolldown, views and losses are missing from it.'], ['Rolling yield without price loss.', 'A bond above par falls.'], ['Same duration, same result.', 'Convexity and curve shape differ.'], ['Matching starts with the first payment.', 'With the last.']],
      terms: [['on the run', 'most recently issued'], ['matrix pricing', 'price estimated from similar bonds'], ['haircut', 'collateral above the loan'], ['defeasance', 'debt covered by dedicated assets'], ['rebate rate', 'part of the interest on collateral paid back to the borrower'], ['tri-party repo', 'with an agent who handles the collateral']],
      goals: [['Role of bonds, mandates, measures', '<a href="#fx-role">Part 1</a>, T1'], ['Liquidity, model of returns', '<a href="#fx-ret">Part 2</a>, T2–T3, P2, P5'], ['Leverage, taxation', '<a href="#fx-lev">Part 3</a>, T4, P1, P3'], ['Liability-driven investing, cash flow matching, ladders', '<a href="#fx-ldi">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pc/equity">Overview of Equity Portfolio Management</a>. Next: <a href="#/cfa3pc/alts">Asset Allocation to Alternative Investments</a>.',
    },
    defs: { p: ['Return on own capital', ''], i: ['Return on the bonds', ''], b: ['Borrowing rate', ''], VB: ['Borrowed money', ''], VE: ['Own capital', ''], D: ['Duration', 'j: one bond, P: portfolio.'], M: ['Market value', ''], T: ['Maturity', 'In years.'], E: ['Expected return', ''], P: ['Price', '0: today, 1: in a year on an unchanged curve.'], y: ['Change of yield', ''], C: ['Convexity', ''], L: ['Loan', ''] , r: ['Repo rate', '']},
    symbols: [['r_P', 'p'], ['r_I', 'i'], ['r_B', 'b'], ['V_B', 'VB'], ['V_E', 'VE'], ['D_P', 'D'], ['D_j', 'D'], ['D', 'D'], ['MV_j', 'M'], ['MV', 'M'], ['T', 'T'], ['T^2', 'T'], ['E(R)', 'E'], ['P_0', 'P'], ['P_{1}', 'P'], [T`\Delta y`, 'y'], ['C', 'C'], ['L', 'L'], ['r', 'r']],
    terms: [['bullet', 'Maturities concentrated around one date.'], ['barbell', 'Short and long bonds, nothing in between.'], ['bid–ask spread', 'Difference between the dealer’s selling and buying price.'], ['short selling', 'Selling borrowed securities.'], ['tracking error', 'Volatility of the difference from the benchmark.'], ['collateral', 'Security given for a loan.'], ['steepens', 'Long yields rise relative to short ones.'], ['basis points', 'Hundredths of a percent.']],
  });
})();
