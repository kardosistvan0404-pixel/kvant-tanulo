/* CAIA Level II · Institutional Investors · Pension Fund Portfolio Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));
  const ann = (r, n, g = 0) => Math.abs(r - g) < 1e-9 ? n / (1 + r) : (1 - ((1 + g) / (1 + r)) ** n) / (r - g);

  const vizWho = root => caseLab(root, 'Who bears the risk?', '', [
    ['Shares fall by 30%; the promised pension does not change.', 0, '', 'Defined benefit: the employer has to pay in more.'],
    ['Shares fall by 30%; the employee’s account falls too.', 1, '', 'Defined contribution: investment risk is the employee’s.'],
    ['Those now working pay the pensions of those now retired; contributions are compulsory.', 2, '', 'State social security, typically pay-as-you-go.'],
    ['A retired person of 96 has used up their account.', 1, '', 'Longevity risk is also the employee’s in a defined contribution plan.'],
    ['Life expectancy rises by two years, and the plan’s liability by 6%.', 0, '', 'In a defined benefit plan longevity risk is the sponsor’s.'],
    ['The account is credited with 4% a year guaranteed by the employer, but is paid out as a sum.', 3, '', 'Cash balance plan: legally a defined benefit, looks like an account.'],
  ], ['Defined benefit', 'Defined contribution', 'Social security', 'Cash balance (hybrid)']);

  function vizShock(root) {
    const f = frame(root, 'Two blows at once', 'Assets 950, liabilities 1,000 at the start; first-order (duration) approximation.');
    const y = slider(f.ctr, { label: 'Change of the discount rate', min: -0.02, max: 0.02, step: 0.0025, value: -0.01, format: h2 }, upd);
    const e = slider(f.ctr, { label: 'Return on shares', min: -0.5, max: 0.4, step: 0.05, value: -0.2, format: h0 }, upd);
    const w = slider(f.ctr, { label: 'Weight of shares', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const dA = slider(f.ctr, { label: 'Duration of the bonds held', min: 0, max: 25, step: 1, value: 6, format: n0 }, upd);
    const dL = slider(f.ctr, { label: 'Duration of the liabilities', min: 5, max: 25, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const A = 950 * (1 + w.value * e.value - (1 - w.value) * dA.value * y.value), L = 1000 * (1 - dL.value * y.value);
      f.plot.innerHTML = bars([['Assets before', 950, C3], ['Assets after', A, C1], ['Liabilities before', 1000, MUTED], ['Liabilities after', L, C2]].map(([l, v, c]) => ({ label: l, off: 0, w: Math.min(100, Math.max(0, v / 17)), color: c, text: n0(v) })));
      f.out.innerHTML = `<span>Funded ratio: <b>95% → ${p0(A / L)}</b></span><span>Surplus: <b>−50 → ${s0(A - L)}</b></span>`;
      explain(f.calc, [
        ['Liabilities:', T`1000\,(1 - ${dL.value}\cdot ${br(y.value, 2)}) = ${F(L, 1)}`],
        ['Assets:', T`950\,(1 + ${F(w.value, 2)}\cdot ${br(e.value, 0)} - ${F(1 - w.value, 2)}\cdot ${dA.value}\cdot ${br(y.value, 2)}) = ${F(A, 1)}`],
        ['The perfect storm is a fall of shares with a fall of rates (2001–2002, 2008): assets shrink while liabilities swell. In 2022 the opposite happened: assets fell, but liabilities fell further.', null],
      ]);
    }
    upd();
  }

  function vizObl(root) {
    const f = frame(root, 'What does the firm owe to one employee?', 'Benefit: 1.5% of final salary per year of service, for 20 years after retirement at 65. Hired at 25; salary now 40.');
    const a = slider(f.ctr, { label: 'Age now', min: 26, max: 65, step: 1, value: 45, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Salary growth', min: 0, max: 0.07, step: 0.005, value: 0.03, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.01, max: 0.09, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const n = a.value - 25, m = 65 - a.value, d = ann(r.value, 20) / (1 + r.value) ** m, sal = 40 * (1 + g.value) ** m, abo = 0.015 * n * 40 * d, pbo = 0.015 * n * sal * d, tot = 0.015 * 40 * sal * d, mx = Math.max(tot, 1);
      f.plot.innerHTML = bars([['ABO: present service, present salary', abo, C1], ['PBO: present service, final salary', pbo, C4], ['With future service too', tot, C2]].map(([l, v, c]) => ({ label: l, off: 0, w: v / mx * 95, color: c, text: n0(v) })));
      f.out.innerHTML = `<span>PBO above ABO: <b>${abo > 0 ? h0(pbo / abo - 1) : '–'}</b></span>`;
      explain(f.calc, [
        ['Annuity for 20 years, discounted to today:', T`${F(ann(r.value, 20), 2)} / ${F(1 + r.value, 3)}^{${m}} = ${F(d, 3)}`],
        ['ABO:', T`0.015\cdot ${n}\cdot 40\cdot ${F(d, 3)} = ${F(abo, 1)}`],
        ['PBO (final salary ' + n1(sal) + '):', T`0.015\cdot ${n}\cdot ${F(sal, 1)}\cdot ${F(d, 3)} = ${F(pbo, 1)}`],
        ['The gap closes by retirement. Accounting rules count service up to now with the final salary in the PBO; the CAIA text also mentions projecting the years of service, which gives the third bar.', null],
      ]);
    }
    upd();
  }

  function vizMove(root) {
    const f = frame(root, 'What does changing jobs cost?', 'Working from 25 to 65; benefit 1.5% per year of service · last salary with the given employer; salary 20 at the start.');
    const k = slider(f.ctr, { label: 'Number of employers', min: 1, max: 10, step: 1, value: 3, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Salary growth', min: 0, max: 0.07, step: 0.005, value: 0.03, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Vesting period (years)', min: 0, max: 12, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const n = 40 / k.value, sal = t => 20 * (1 + g.value) ** t, one = 0.6 * sal(40), Q = Array.from({ length: k.value }, (_, i) => n >= v.value ? 0.015 * n * sal((i + 1) * n) : 0), t = Q.reduce((x, y) => x + y, 0);
      let off = 0; f.plot.innerHTML = bars([{ label: 'One employer', off: 0, w: 70, color: C1, text: n1(one) }].concat(Q.map((q, i) => { const o = off; off += q / one * 70; return { label: `Employer ${i + 1}`, off: o, w: q / one * 70, color: [C4, C3, C5][i % 3], text: n1(q) }; })));
      f.out.innerHTML = `<span>Yearly pension in total: <b>${n1(t)}</b> instead of ${n1(one)} (${h0(t / one - 1)})</span>`;
      explain(f.calc, [
        ['Career with one employer:', T`40\cdot 1.5\%\cdot ${F(sal(40), 1)} = ${F(one, 1)}`],
        [`First of ${k.value} employers (${n1(n)} years):`, n >= v.value ? T`${F(n, 1)}\cdot 1.5\%\cdot ${F(sal(n), 1)} = ${F(Q[0], 1)}` : T`${F(n, 1)} \lt ${v.value}\ \Rightarrow\ 0`],
        ['Earlier claims are stuck at the old salary. With shorter jobs than the vesting period nothing at all remains. A defined contribution account goes along.', null],
      ]);
    }
    upd();
  }

  function vizLdi(root) {
    const f = frame(root, 'Liability-driven investing', 'Liabilities 100, duration 15. The rest goes into growth assets with volatility of 16%; rate volatility 1%; correlation zero.');
    const A = slider(f.ctr, { label: 'Funded ratio', min: 0.6, max: 1.3, step: 0.05, value: 0.9, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Hedging portfolio (share of assets)', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Its duration (over 20 only with derivatives)', min: 5, max: 45, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const D = A.value * 100, h = x => D * x * d.value / 1500, sR = x => Math.sqrt((15 * (1 - h(x))) ** 2 + (D * (1 - x) * 0.16) ** 2), ex = x => D * (0.04 + (1 - x) * 0.035) - 4, X = linspace(0, 1, 50), Y = X.map(x => [x, sR(x)]);
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Hedging portfolio', format: p0 }, y: { domain: [Math.min(-2, ...X.map(ex)) - 0.5, Math.max(...Y.map(q => q[1])) * 1.1], label: '', format: n0 }, legend: [{ label: 'volatility of the surplus', color: C2 }, { label: 'expected growth of the surplus', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: Y, color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, ex(x)]), color: C3, width: 3 }, { type: 'points', data: [[w.value, sR(w.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Hedge ratio for rates: <b>${p0(h(w.value))}</b></span><span>Volatility of the surplus: <b>${n1(sR(w.value))}</b></span><span>Expected growth: <b>${s1(ex(w.value))}</b></span>`;
      explain(f.calc, [
        ['Hedge ratio:', T`\frac{${F(D * w.value, 1)}\cdot ${d.value}}{100\cdot 15} = ${P(h(w.value), 0)}`],
        ['Risk of rates and of growth assets:', T`\sqrt{(15\cdot ${F(1 - h(w.value), 2)})^2 + (${F(D * (1 - w.value), 1)}\cdot 0.16)^2} = ${F(sR(w.value), 1)}`],
        ['With swaps the same hedge needs less money, so more is left for growth. The price is leverage: when rates rise, collateral has to be posted. In September 2022 British funds had to sell long gilts for this, until the Bank of England stepped in.', null],
      ]);
    }
    upd();
  }

  function vizGlide(root) {
    const f = frame(root, 'Target-date fund and what it promises', 'Saving from 25 to 65; salary 30, rising by 2% (real terms); 300 simulated careers.');
    const c = slider(f.ctr, { label: 'Contribution (share of salary)', min: 0.02, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const w0 = slider(f.ctr, { label: 'Shares when young', min: 0, max: 1, step: 0.05, value: 0.9, format: p0 }, upd);
    const w1 = slider(f.ctr, { label: 'Shares at retirement', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const R = rng(8), w = t => t < 15 ? w0.value : w0.value + (w1.value - w0.value) * (t - 15) / 25, Q = [];
      for (let i = 0; i < 300; i++) { let W = 0; for (let t = 0; t < 40; t++) W = W * (1 + w(t) * (0.055 + 0.17 * normal(R)) + (1 - w(t)) * (0.015 + 0.06 * normal(R))) + c.value * 30 * 1.02 ** t; Q.push(W); }
      Q.sort((a, b) => a - b); const fs = 30 * 1.02 ** 40, rr = q => Q[Math.floor(q * 300)] * 0.04 / fs;
      draw(f.plot, { height: 170, x: { domain: [25, 65], label: 'Age', format: n0 }, y: { domain: [0, 1.02], label: 'Weight of shares', format: p0 }, series: [{ type: 'area', data: linspace(0, 40, 40).map(t => [25 + t, w(t)]), color: C1, base: 0 }] });
      f.out.innerHTML = `<span>Pension as a share of final salary (4% of the savings): weak <b>${p0(rr(0.1))}</b> · median <b>${p0(rr(0.5))}</b> · lucky <b>${p0(rr(0.9))}</b></span>`;
      explain(f.calc, [
        ['Median savings at 65:', T`${F(Q[150], 0)}\ \Rightarrow\ \frac{0.04\cdot ${F(Q[150], 0)}}{${F(fs, 1)}} = ${P(rr(0.5), 0)}`],
        ['The contribution moves all results in proportion; the glide path changes their spread. Same behaviour, same contributions, and one receives several times as much as another: that is the investment risk an employer bore in a defined benefit plan.', null],
      ]);
    }
    upd();
  }

  function vizLife(root) {
    const f = frame(root, 'How long will the money last?', 'Withdrawals rise with inflation; the return is real, after fees.');
    const A = slider(f.ctr, { label: 'Savings (thousand)', min: 200, max: 3000, step: 50, value: 900, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'First yearly withdrawal (thousand)', min: 10, max: 150, step: 2, value: 54, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Real return', min: -0.03, max: 0.07, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const L = R => R === 0 ? A.value / p.value : p.value > R * A.value ? Math.log(p.value / (p.value - R * A.value)) / Math.log(1 + R) : Infinity, l = L(r.value), X = linspace(-0.03, 0.07, 100).map(x => Math.abs(x) < 1e-9 ? 0 : x);
      draw(f.plot, { height: 190, x: { domain: [-0.03, 0.07], label: 'Real return', format: p0 }, y: { domain: [0, 60], label: 'Years', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, Math.min(60, L(x))]), color: C1, width: 3 }, { type: 'hline', value: 30, color: C2, dash: true }, { type: 'points', data: [[r.value, Math.min(60, l)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Expected life of the savings: <b>${isFinite(l) ? n1(l) + ' years' : 'for ever'}</b></span><span>Withdrawal rate: <b>${p1(p.value / A.value)}</b></span>`;
      explain(f.calc, [
        isFinite(l) && r.value !== 0 ? ['Economic life:', T`\frac{\ln\frac{${p.value}}{${p.value} - ${F(r.value, 3)}\cdot ${A.value}}}{\ln ${F(1 + r.value, 3)}} = ${F(l, 1)}`] : isFinite(l) ? ['Without return:', T`${A.value}/${p.value} = ${F(l, 1)}`] : ['The return covers the withdrawal:', T`${F(r.value, 3)}\cdot ${A.value} = ${F(r.value * A.value, 1)} \ge ${p.value}`],
        ['The formula uses a constant return. In reality the order matters as well: a crash in the first years of retirement hurts far more than one at the end (sequence risk).', null],
      ]);
    }
    upd();
  }

  function vizAnn(root) {
    const f = frame(root, 'Three annuities', 'Yearly payment of 10 thousand at the start; retirement at 65.');
    const r = slider(f.ctr, { label: 'Interest rate', min: 0.005, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Growth of the payment', min: 0, max: 0.05, step: 0.005, value: 0.02, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Payments until the age of', min: 75, max: 105, step: 1, value: 87, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Deferred annuity starts at', min: 66, max: 90, step: 1, value: 80, format: n0 }, upd);
    function upd() {
      const N = n.value - 65, a = 10 * ann(r.value, N), b = 10 * ann(r.value, N, g.value), M = Math.max(0, n.value - d.value), c = 10 * ann(r.value, M) / (1 + r.value) ** (d.value - 65), mx = Math.max(a, b, c, 1);
      f.plot.innerHTML = bars([['Level, immediate', a, C1], ['Growing, immediate', b, C4], ['Level, deferred', c, C3]].map(([l, v, k]) => ({ label: l, off: 0, w: v / mx * 85, color: k, text: n0(v) })));
      f.out.innerHTML = `<span>Price of the level annuity for payments up to ${n.value}: <b>${n0(a)} thousand</b></span>`;
      explain(f.calc, [
        ['Level:', T`\frac{10}{${F(r.value, 3)}}\left(1 - \frac{1}{${F(1 + r.value, 3)}^{${N}}}\right) = ${F(a, 1)}`],
        ['Growing:', Math.abs(r.value - g.value) < 1e-9 ? T`\frac{10\cdot ${N}}{${F(1 + r.value, 3)}} = ${F(b, 1)}` : T`\frac{10}{${F(r.value - g.value, 3)}}\left(1 - \left(\frac{${F(1 + g.value, 3)}}{${F(1 + r.value, 3)}}\right)^{${N}}\right) = ${F(b, 1)}`],
        ['Deferred:', T`\frac{${F(10 * ann(r.value, M), 1)}}{${F(1 + r.value, 3)}^{${d.value - 65}}} = ${F(c, 1)}`],
        ['The deferred annuity insures only old age, so it is cheap: the rest of the savings need only last until it starts. A life insurer also prices in that some buyers die earlier.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2in/pension', level: 'C2',
    kicker: 'CAIA Level II · Institutional Investors',
    title: 'Pension Fund Portfolio Management',
    lead: 'A pension fund does not win when it beats an index, but when it can pay. Its real benchmark is a list of promises decades long, the value of which changes every day with interest rates. And where nobody promises anything any more, each employee has become the manager of a small pension fund.',
    tex: T`\text{surplus} = \htmlClass{c-prem}{A_t} - \htmlClass{c-beta}{L_t}`,
    legend: [['c-prem', 'the assets'], ['c-beta', 'the promises']],
    story: [
      ['pn-type', '<path d="M60 8 V50 M24 18 H96" stroke="currentColor" stroke-width="4"/><path d="M10 38 H38 L24 18 Z" fill="currentColor"/><path d="M82 38 H110 L96 18 Z" fill="var(--hero-accent)"/>', 'DB and DC', 'Whose risk?'],
      ['pn-obl', '<rect x="16" y="30" width="26" height="26" fill="currentColor"/><rect x="48" y="18" width="26" height="38" fill="currentColor" opacity=".6"/><rect x="80" y="6" width="26" height="50" fill="var(--hero-accent)"/>', 'Obligations', 'ABO, PBO, surplus'],
      ['pn-ldi', '<path d="M8 20 Q40 4 60 24 T112 20" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 32 Q40 16 60 36 T112 32" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'LDI', 'Hedge and growth'],
      ['pn-ann', '<path d="M10 54 H110" stroke="currentColor" stroke-width="4"/><path d="M20 54 V34 M36 54 V34 M52 54 V34 M68 54 V34 M84 54 V34 M100 54 V34" stroke="var(--hero-accent)" stroke-width="8"/><circle cx="20" cy="16" r="9" fill="currentColor"/>', 'Annuities', 'Income for life'],
    ],
    secs: [
      ['pn-theory', 'Theory', 'Theory: the benchmark is a promise', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Defined benefit (DB)</b><p>The pension is promised by formula; the employer bears the risk.</p></div>
<div><b>Defined contribution (DC)</b><p>The payment into the account is fixed; the result depends on returns.</p></div>
<div><b>Funded ratio</b><p>Assets / liabilities.</p></div>
<div><b>Surplus</b><p>Assets − liabilities. If negative: deficit.</p></div>
<div><b>ABO</b><p>Accumulated benefit obligation: benefits earned so far, at present salary.</p></div>
<div><b>PBO</b><p>Projected benefit obligation: with expected salary growth.</p></div>
<div><b>Longevity risk</b><p>People live longer than the money was planned for.</p></div>
<div><b>LDI</b><p>Liability-driven investing: assets that move together with the liabilities.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1963 the carmaker Studebaker closed its plant in South Bend. The pension fund held only a fraction of what had been promised: those over 60 received their full pension, workers between 40 and 59 with ten years of service about 15% of what they had earned, the rest nothing. The case became the symbol of the campaign that led to the American pension act (ERISA) in 1974, with funding rules and a guarantee fund. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: cash may be the riskiest investment</h3>
<p>For someone who watches only the volatility of assets, cash is riskless. A pension fund with liabilities of 15 years’ duration, however, loses 15% of its funded position on a one-point fall in rates if it holds cash. Riskless for the fund is what moves together with the promises: long bonds, for indexed pensions long inflation-linked ones.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The discount rate is appropriate.</b> Corporate plans use high-quality bond yields; American public ones their expected return, which makes the liability appear smaller.</p>
<p><b>2. Mortality tables are correct.</b> For large groups fairly accurate; a systematic lengthening of life is not diversified away.</p>
<p><b>3. The sponsor will exist.</b> The promise is worth as much as the one who makes it up if assets are missing.</p>
<p><b>4. Members decide sensibly.</b> In defined contribution plans often not: hence good default options.</p>
</div>`],
      ['pn-type', 'DB and DC', 'Kinds of pension plan', T`
<viz who>
<table class="t"><tr><th></th><th>Defined benefit</th><th>Defined contribution</th><th>Social security</th></tr>
<tr><td>Investment risk</td><td>employer</td><td>employee</td><td>state, taxpayers</td></tr>
<tr><td>Longevity risk</td><td>employer</td><td>employee</td><td>state</td></tr>
<tr><td>Who decides on investment?</td><td>sponsor, professionals</td><td>employee from a menu</td><td>state, partly reserve fund</td></tr>
<tr><td>Portable?</td><td>hardly</td><td>yes, after vesting</td><td>yes</td></tr>
<tr><td>Left to heirs</td><td>at most a widow’s pension</td><td>remaining balance</td><td>survivors’ benefits</td></tr>
<tr><td>Illiquid alternatives</td><td>often 20–30%</td><td>rare, mainly inside target-date funds</td><td>in some reserve funds</td></tr></table>
<viz move>
<h3>Defined contribution: the employee as investment manager</h3>
<p>Typical mistakes: everything in one fund, equal shares in all funds offered, no rebalancing, too much of the employer’s own shares, early withdrawal. Automatic enrolment, automatic increase of contributions, and <b>target-date funds</b> as the default help against them.</p>
<viz glide>`],
      ['pn-obl', 'Obligations', 'Liabilities and funded status', T`
<viz obl>
<div class="fgrid"><div class="fcard"><span class="flabel">Change of the liability</span>$$\frac{\Delta L}{L} \approx -D^*\,\Delta y$$</div>
<div class="fcard"><span class="flabel">Risk of the surplus</span>$$\small \sqrt{\sigma_A^2 + \sigma_L^2 - 2\rho\,\sigma_A\sigma_L}$$</div></div>
<viz shock>
<h3>Three ways of looking at risk</h3>
<ol><li><b>Assets only:</b> volatility of the return; cash is riskless.</li>
<li><b>Assets and liabilities:</b> volatility of $A - L$; long bonds are riskless.</li>
<li><b>Integrated:</b> with the sponsor’s operations: $E = OA - OL + (A - L)$. A car manufacturer should not hold car shares in its pension fund: when they do badly, the deficit would come precisely when the firm cannot pay either.</li></ol>
<table class="t"><tr><th>Four drivers of the liability</th><th>Five factors of the sponsor’s risk tolerance</th></tr>
<tr><td>interest rates (the most important)</td><td>funded status</td></tr>
<tr><td>inflation, salaries, indexation (COLA)</td><td>size of the plan relative to the sponsor</td></tr>
<tr><td>retirements, turnover</td><td>contributions relative to free cash flow</td></tr>
<tr><td>mortality</td><td>financial strength of the sponsor; age of employees</td></tr></table>
<p>A deficit lowers the <i>ability</i> to bear risk, but often raises the <i>temptation</i>: hoping for high returns is easier than paying in. Moreover, high expected returns make the contribution required appear smaller. This conflict is one reason why private employers close their plans: <b>closed</b> (no new members), <b>frozen</b> (no new claims), or a <b>buyout</b>, in which an insurer takes over liabilities and assets.</p>`],
      ['pn-ldi', 'LDI', 'Liability-driven investing', T`
<p>The assets are split in two: a <b>hedging portfolio</b> follows the liabilities, a <b>growth portfolio</b> should reduce future contributions.</p>
<table class="t"><tr><th>Method</th><th>What it does</th><th>Weakness</th></tr>
<tr><td>Duration matching</td><td>equal sensitivity to rates</td><td>rebalancing; twists of the curve</td></tr>
<tr><td>Cash flow matching</td><td>bond payments equal pensions due</td><td>expensive, less choice, hardly any for 40 years</td></tr>
<tr><td>Overlay with derivatives</td><td>swaps supply duration; money remains in growth assets</td><td>leverage, collateral, counterparties</td></tr></table>
<viz ldi>
<p>Inflation matters according to who is owed: the pensions of people who left earlier are often fixed in nominal terms (nominal bonds), claims of the active depend on salaries (shares, real assets), and indexed pensions on prices (inflation-linked bonds). A <b>glide path</b> prescribes beforehand: the better the funded ratio, the more hedging.</p>
<p>More detail: <a href="#/cfa3pc/fixed">Liability-Based Mandates (CFA)</a>, <a href="#/cfa3pc/institutional">Institutional Investors (CFA)</a>.</p>`],
      ['pn-ann', 'Annuities', 'Retirement: longevity and annuities', T`
<p>In the <b>accumulation</b> phase we save, in the <b>decumulation</b> phase we use up savings. Three risks arise: longevity, market, and inflation.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Economic life of savings</span>$$EL = \frac{\ln\!\left(\frac{C}{C - R\,W}\right)}{\ln(1+R)}$$</div>
<div class="fcard"><span class="flabel">Growing annuity</span>$$\small PV = \frac{C}{r-g}\left[1 - \left(\frac{1+g}{1+r}\right)^n\right]$$</div></div>
<viz life>
<viz ann>
<table class="t"><tr><th>Annuity</th><th>Advantage</th><th>Drawback</th></tr>
<tr><td>Immediate, for life</td><td>income as long as we live</td><td>capital is given up; nothing for heirs; insurer’s default risk</td></tr>
<tr><td>Deferred (longevity insurance)</td><td>cheap; planning until a fixed date</td><td>nothing is paid if we die before it</td></tr>
<tr><td>Growing or indexed</td><td>keeps purchasing power</td><td>starts much lower</td></tr></table>`],
      ['pn-prac', 'In practice', 'How is it done in practice? A machine manufacturer’s closed plan', T`
<ol class="steps">
<li><b>Situation</b><span class="who">sponsor</span><p>Liabilities 640, assets 530: funded 83%. Duration 14. Closed to new members for eight years.</p></li>
<li><b>Risk measured properly</b><span class="who">actuary, adviser</span><p>65% shares and private assets: volatility of the surplus 78 a year. Of that, half comes from rates that nobody intended to bet on.</p></li>
<li><b>Agreement</b><p>The firm pays in 18 a year for six years; in return the trustees lower the risk step by step.</p></li>
<li><b>Hedging portfolio</b><p>35% in long corporate and government bonds, plus swaps: hedge ratio 40% → 65%.</p></li>
<li><b>Collateral</b><p>Test: rates +3 points in a month. The buffer is raised to 45 of cash and short bonds, with a list of what is sold next.</p></li>
<li><b>Glide path</b><p>At 90%, 95%, 100% funding: 5 points at a time from growth to hedging. No new private equity commitments over 7 years.</p></li>
<li><b>Three years later</b><p>Rates +1.5 points, shares +9%: funded 98%.</p></li>
<li><b>Exit</b><p>Quotation of an insurer for a buyout: 104% of the liability. Goal: in four years.</p></li>
</ol>`],
    ],
    viz: { who: vizWho, shock: vizShock, obl: vizObl, move: vizMove, ldi: vizLdi, glide: vizGlide, life: vizLife, ann: vizAnn },
    qa: [
      ['Compare defined benefit and defined contribution plans with regard to risk, portability and investment decisions.', 'In a defined benefit plan the employer promises a pension by formula, so it bears investment and longevity risk and decides on investment; the plan is hardly portable, and changing jobs lowers the pension. In a defined contribution plan only the contribution is fixed: the employee chooses the investments, bears both risks, and takes the vested balance along or leaves it to heirs.', ['who bears risk', 'portability', 'who decides']],
      ['Explain the difference between ABO and PBO.', 'The ABO is the present value of benefits earned to date at present salaries. The PBO uses projected salaries at retirement, so for active employees it is at least as large. The two approach each other as employees near retirement, and coincide in a frozen plan where salaries no longer count.', ['present salary', 'projected salary', 'converge']],
      ['Why is cash risky for a pension fund?', 'The fund’s risk is the volatility of the surplus. The value of liabilities moves against rates with a long duration, while cash does not move. If rates fall, liabilities rise and assets do not follow. Long bonds, whose value moves with the liabilities, are lower risk from this point of view.', ['surplus risk', 'long duration', 'long bonds']],
      ['Name three ways of building the hedging portfolio and a drawback of each.', 'Duration matching: needs rebalancing and protects only against parallel shifts. Cash flow matching: expensive and restricts the choice of bonds. Derivative overlay: leaves money for growth assets but creates leverage, collateral needs and counterparty risk.', ['duration', 'cash flows', 'overlay']],
      ['What is longevity insurance, and whom does it suit?', 'A deferred annuity: a lump sum is paid at retirement, and payments start only at an advanced age, e.g. 80 or 85. It is cheap, since many payments fall away or are far in the future. It suits people who want to manage their savings themselves up to a known date but fear outliving them.', ['deferred annuity', 'cheap', 'known horizon']],
    ],
    probs: [
      ['Surplus after a shock (3 points)', 'Assets 760, liabilities 800 (duration 13). The discount rate falls by 0.8 points; assets return −6%. New funded ratio?', [
        ['Liabilities', T`$$800\,(1 + 13\cdot 0.008) = 883.2$$`],
        ['Assets', T`$$760\cdot 0.94 = 714.4$$`],
        ['Result', T`$$714.4 - 883.2 = -168.8;\quad 80.9\%$$`]]],
      ['Risk of the surplus (3 points)', 'Volatility of assets 9%, of liabilities 11%, correlation 0.3 (both amount to 100). Volatility of the surplus? And if the correlation is raised to 0.8 by LDI?', [
        ['0.3', T`$$\sqrt{81 + 121 - 2\cdot 0.3\cdot 9\cdot 11} = 11.94$$`],
        ['0.8', T`$$\sqrt{202 - 158.4} = 6.60$$`],
        ['Meaning', 'Risk nearly halved without any change in the volatility of assets.']]],
      ['Changing jobs (4 points)', 'Benefit 1.5% · years · last salary. Salary 24 at 25, growing at 3%; retirement at 65. Pension with one employer, and with a move after 20 years?', [
        ['Final salary', T`$$24\cdot 1.03^{40} = 78.29;\quad 60\%\cdot 78.29 = 46.97$$`],
        ['First job', T`$$24\cdot 1.03^{20} = 43.35;\quad 30\%\cdot 43.35 = 13.00$$`],
        ['Second', T`$$30\%\cdot 78.29 = 23.49$$`],
        ['Total', T`$$36.49:\ -22\%$$`]]],
      ['Economic life (3 points)', 'Savings of 800,000; first withdrawal 48,000, rising with inflation; real return 2.5%. How long does it last? At what real return would it last for ever?', [
        ['Life', T`$$\frac{\ln\frac{48}{48 - 20}}{\ln 1.025} = \frac{0.5390}{0.02469} = 21.8\ \text{years}$$`],
        ['For ever', T`$$48/800 = 6\%$$`]]],
      ['Level or growing? (3 points)', 'Choice: 50 a year level, or 38 at first growing by 3%. Interest 5%, 22 payments. Which is worth more? And if payments last for 30 years?', [
        ['22 payments', T`$$50\cdot 13.163 = 658.2;\quad 38\cdot \frac{1-(1.03/1.05)^{22}}{0.02} = 38\cdot 17.25 = 655.5$$`],
        ['30 payments', T`$$50\cdot 15.372 = 768.6;\quad 38\cdot 21.92 = 832.9$$`],
        ['Meaning', 'Roughly equal at first; for those who live long the growing one is clearly better.']]],
    ],
    vignette: '<p><b>Case.</b> Ferrand Shipyards has a defined benefit plan with assets of 1,140 million and liabilities of 1,200 million (duration 15). The portfolio: 65% global shares, 10% shares of shipping companies, 25% bonds with a duration of 5. The firm’s debts are high, its free cash flow is modest, and the average member is 56 years old.</p><p>Finance director Ines Valbrook proposes: “We should close the gap with more private equity.” Actuary Tomas Reddy asks what happens if rates fall by 1 point while the assets lose 8%. New employees enter a defined contribution plan, the default option of which is a money market fund.</p>',
    mcq: [
      ['The funded ratio:', ['95%', '105%', '60%', '88%'], 0, '1,140 / 1,200.'],
      ['Liabilities in Reddy’s scenario:', ['1,380 million', '1,020 million', '1,212 million', '1,260 million'], 0, '1,200 · (1 + 15 · 0.01).'],
      ['Deficit in the scenario:', ['331 million', '60 million', '180 million', '91 million'], 0, '1,140 · 0.92 = 1,048.8; 1,380 − 1,048.8.'],
      ['The 10% of shipping shares is a mistake above all:', ['from the integrated viewpoint: they fall when the sponsor is weak too', 'because shares are forbidden', 'because of low volatility', 'because they have no duration'], 0, 'If shipping gets into a crisis, contributions fail at the very moment when the plan’s shares lose value.'],
      ['The sponsor’s tolerance for risk is:', ['low: high debt, weak cash flow, older members, deficit', 'high, because of the deficit', 'high, because of the age of the members', 'independent of its finances'], 0, 'It could hardly pay additional contributions if investments failed. A deficit creates a need for return, but not the ability to bear risk.'],
      ['Valbrook’s proposal is an example of:', ['raising risk precisely when the ability to bear it is low', 'immunisation', 'cash flow matching', 'a buyout'], 0, 'Hope for recovery through risk is tempting with a deficit. If it goes wrong, neither the plan nor the firm has reserves.'],
      ['The change which reduces the volatility of the surplus most:', ['bonds with a much longer duration', 'money market instead of bonds', 'more shipping shares', 'shorter bonds'], 0, 'Bonds have a duration of only 5 and liabilities 15. Longer bonds rise along with liabilities if interest rates fall.'],
      ['With an interest rate swap overlay the fund should:', ['receive the fixed rate', 'pay the fixed rate', 'pay both', 'not post collateral'], 0, 'Receiving fixed has positive duration, as the bonds have.'],
      ['The better default option for new employees:', ['a target-date fund', 'the money market fund', 'the employer’s shares', 'no enrolment'], 0, 'It starts with many shares and becomes safer towards retirement. Money market funds hardly preserve purchasing power over 40 years.'],
      ['Who bears longevity risk in the new plan?', ['the employee', 'the shipyard', 'the state guarantee fund', 'the fund manager'], 0, 'In a defined contribution plan nobody promises a pension. Whoever lives longer than their money lasts bears it alone.'],
      ['The PBO exceeds the ABO because of:', ['expected salary growth', 'a higher discount rate', 'investment returns', 'fees'], 0, 'The accumulated benefit obligation counts today’s salaries, the projected one those expected at retirement.'],
      ['Pensions indexed to prices are best hedged with:', ['long inflation-linked bonds', 'money market instruments', 'long nominal bonds', 'shares'], 0, 'Their payments rise with the same index as the pensions. Nominal bonds lose if inflation surprises.'],
    ],
    sum: {
      formulas: [['funded ratio', '$A/L$', ''], ['liability', T`$\Delta L/L \approx -D^*\Delta y$`, ''], ['surplus risk', T`$\sqrt{\sigma_A^2+\sigma_L^2-2\rho\sigma_A\sigma_L}$`, 'for equal sizes'], ['economic life', T`$\ln\frac{C}{C-RW}/\ln(1+R)$`, 'real return'], ['annuity', T`$\frac{C}{r}\left(1-(1+r)^{-n}\right)$`, '']],
      mistakes: [['Cash is riskless.', 'Not relative to liabilities.'], ['A deficit is cured by more risk.', 'The ability to bear it is lowest then.'], ['A higher discount rate improves the fund.', 'It makes only the figure better, unless markets moved.'], ['LDI removes all risk.', 'Collateral, credit, longevity remain.']],
      terms: [['vesting', 'the point from which a claim is unconditional'], ['COLA', 'cost of living adjustment'], ['buyout', 'insurer takes over liabilities'], ['overlay', 'derivatives on top of a portfolio'], ['decumulation', 'phase of using savings up'], ['actuary', 'mathematician of insurance and pensions']],
      goals: [['DB and DC', '<a href="#pn-type">Part 1</a>, T1, P3'], ['Obligations', '<a href="#pn-obl">Part 2</a>, T2–T3, P1–P2'], ['LDI', '<a href="#pn-ldi">Part 3</a>, T4'], ['Annuities', '<a href="#pn-ann">Part 4</a>, T5, P4–P5']],
      note: 'Previous: <a href="#/caia2in/endowment">Foundations and the Endowment Model</a>. Next: <a href="#/caia2in/swf">Sovereign Wealth Funds</a>.',
    },
    defs: { A: ['Assets of the plan', ''], L: ['Liabilities of the plan', ''], D: ['Modified duration', ''], y: ['Discount rate', ''], sA: ['Volatility of assets', ''], sL: ['Volatility of liabilities', ''], rho: ['Correlation', ''], C: ['First payment', ''], W: ['Savings', ''], R: ['Real return', 'after inflation and fees'], r: ['Interest rate', ''], g: ['Growth of the payment', ''], n: ['Number of payments', ''], E: ['Equity of the sponsor', ''], OA: ['Operating assets', ''], OL: ['Operating liabilities', ''] },
    symbols: [['A_t', 'A'], ['L_t', 'L'], ['A', 'A'], ['L', 'L'], ['D^*', 'D'], ['y', 'y'], [T`\sigma_A`, 'sA'], [T`\sigma_L`, 'sL'], [T`\sigma_A^2`, 'sA'], [T`\sigma_L^2`, 'sL'], [T`\rho`, 'rho'], ['C', 'C'], ['W', 'W'], ['R', 'R'], ['r', 'r'], ['g', 'g'], ['n', 'n'], ['E', 'E'], ['OA', 'OA'], ['OL', 'OL']],
    terms: [['vesting', 'Waiting period after which the claim belongs to the employee.'], ['actuary', 'Mathematician who values pension and insurance liabilities.'], ['buyout', 'An insurer takes over the pensions for a premium.'], ['collateral', 'Security posted for a loan or derivative.'], ['overlay', 'Derivative positions added to an existing portfolio.'], ['gilts', 'British government bonds.'], ['glide path', 'Plan of how the allocation changes over time or with funding.'], ['mortality tables', 'Probabilities of death by age.']],
  });
})();
