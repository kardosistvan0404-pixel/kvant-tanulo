/* CAIA Level I · Structured Products · CDO Structuring of Credit Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, normCdf, normInv, normPdf, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1), s2 = sp(n2);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const cond = (p, r, m) => normCdf((normInv(p) - Math.sqrt(r) * m) / Math.sqrt(1 - r));
  const GR = linspace(-6, 6, 240), TL = (x, a, d) => Math.min(Math.max(x - a, 0), d - a) / (d - a);
  const EL = (p, r, lgd, a, d) => { let s = 0, w = 0; GR.forEach(m => { const q = normPdf(m); s += q * TL(cond(p, r, m) * lgd, a, d); w += q; }); return s / w; };

  function vizCop(root) {
    const f = frame(root, 'Correlation decides who loses', 'Large pool of similar loans, one-factor (Gaussian copula) model. Expected loss of each tranche over the whole life.');
    const p = slider(f.ctr, { label: 'Default probability of a loan', min: 0.01, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0.01, max: 0.9, step: 0.01, value: 0.2, format: p0 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const TR = [['Equity 0–6%', 0, 0.06, C2], ['Mezzanine 6–20%', 0.06, 0.2, C4], ['Senior 20–100%', 0.2, 1, C1]];
    function upd() {
      const l = 1 - R.value, X = linspace(0.02, 0.9, 30), E = TR.map(t => EL(p.value, r.value, l, t[1], t[2])), cu = TR.map(t => X.map(q => [q, EL(p.value, q, l, t[1], t[2])]));
      draw(f.plot, { height: 230, x: { domain: [0, 0.9], label: 'Correlation', format: p0 }, y: { domain: [0, 1.02], label: 'Expected loss of the tranche', format: p0 }, legend: TR.map(t => ({ label: t[0], color: t[3] })), series: [...cu.map((d, i) => ({ type: 'line', data: d, color: TR[i][3], width: 3 })), { type: 'vline', value: r.value, color: MUTED, dash: true }] });
      f.out.innerHTML = TR.map((t, i) => `<span>${t[0].split(' ')[0]}: <b>${E[i] < 0.01 ? p2(E[i]) : p1(E[i])}</b></span>`).join('') + `<span>Whole pool: ${p1(p.value * l)}</span>`;
      explain(f.calc, [
        ['Default rate if the market factor is M:', T`p(M) = \Phi\left(\frac{\Phi^{-1}(${F(p.value, 2)}) - \sqrt{${F(r.value, 2)}}\,M}{\sqrt{1 - ${F(r.value, 2)}}}\right)`],
        ['In an average year (M = 0) and in a bad one (M = −2.33, one in a hundred):', T`${P(cond(p.value, r.value, 0), 1)}\quad\text{and}\quad ${P(cond(p.value, r.value, -2.33), 1)}`],
        ['Loss of the pool in the bad year:', T`${P(cond(p.value, r.value, -2.33), 1)}\cdot ${F(l, 2)} = ${P(cond(p.value, r.value, -2.33) * l, 1)}`],
        ['Check, weighted with the sizes of the tranches:', T`0.06\cdot ${P(E[0], 1)} + 0.14\cdot ${P(E[1], 1)} + 0.80\cdot ${P(E[2], 2)} = ${P(0.06 * E[0] + 0.14 * E[1] + 0.8 * E[2], 1)}`],
        ['The expected loss of the pool does not depend on correlation; only its distribution does. High correlation: usually nothing happens (good for equity), rarely everything (bad for senior).', null],
      ]);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'Arbitrage CDO: where does the income of equity come from?', 'Pool of 400 million. Senior 320 million at 5%, mezzanine 48 million at 8%, equity 32 million.');
    const y = slider(f.ctr, { label: 'Yield of the pool', min: 0.05, max: 0.12, step: 0.0025, value: 0.08, format: p2 }, upd);
    const f0 = slider(f.ctr, { label: 'Fees and costs', min: 0, max: 0.015, step: 0.0005, value: 0.006, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Yearly default rate', min: 0, max: 0.1, step: 0.0025, value: 0.02, format: p2 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.9, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const L = 400 * d.value * (1 - R.value), inc = (400 - 400 * d.value) * y.value, fee = 400 * f0.value, res = inc - fee - 16 - 3.84, net = res - L, X = linspace(0, 0.1, 30), g = q => ((400 - 400 * q) * y.value - fee - 19.84 - 400 * q * (1 - R.value)) / 32;
      draw(f.plot, { height: 200, x: { domain: [0, 0.1], label: 'Yearly default rate', format: p0 }, y: { domain: [Math.min(-0.05, g(0.1)) * 1.05, Math.max(0.1, g(0)) * 1.08], label: 'Return of equity in the first year', format: h0 }, series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: X.map(q => [q, g(q)]), color: C1, width: 3 }, { type: 'points', data: [[d.value, net / 32]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Residual cash: <b>${n1(res)} million</b></span><span>After credit losses: <b>${s1(net)} million</b></span><span>Return on 32 million: <b>${h1(net / 32)}</b></span>`;
      explain(f.calc, [
        ['Income of the pool:', T`400\cdot(1 - ${F(d.value, 4)})\cdot ${P(y.value, 2)} = ${F(inc, 2)}`],
        ['Less fees, senior and mezzanine coupons:', T`${F(inc, 2)} - ${F(fee, 2)} - 16.00 - 3.84 = ${F(res, 2)}`],
        ['Loss of principal:', T`400\cdot ${F(d.value, 4)}\cdot ${F(1 - R.value, 2)} = ${F(L, 2)}`],
        ['Result:', T`${F(res, 2)} - ${F(L, 2)} = ${F(net, 2)};\quad ${F(net, 2)}/32 = ${P(net / 32, 1)}`],
        ['Not arbitrage in the strict sense: a leveraged credit investment. Real arbitrage exists only if buyers of the senior tranche accept too low a coupon, e.g. because of regulation.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Balance sheet CDO: how much capital is freed?', 'A bank transfers its loans to a CDO; it must keep an equity piece itself.');
    const L = slider(f.ctr, { label: 'Loans transferred (million)', min: 100, max: 1000, step: 20, value: 600, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Capital requirement', min: 0.04, max: 0.13, step: 0.005, value: 0.08, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Equity piece retained (million)', min: 0, max: 80, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const A = L.value * c.value, B = Math.min(A, e.value), S = A - B;
      f.plot.innerHTML = bars([['Capital before', A, MUTED], ['Capital for the piece retained', B, C2], ['Capital freed', S, C3]].map(([x, v, cc]) => ({ label: x, off: 0, w: 95 * v / A, color: cc, text: n1(v) + ' m' })));
      f.out.innerHTML = `<span>Freed: <b>${n1(S)} million</b></span><span>New loans that this capital can support: <b>${n0(S / c.value)} million</b></span>`;
      explain(f.calc, [
        ['Before:', T`${L.value}\cdot ${P(c.value, 1)} = ${F(A, 1)}`],
        ['The first-loss piece must be fully covered by capital:', T`\min(${e.value};\ ${F(A, 1)}) = ${F(B, 1)}`],
        ['Freed:', T`${F(A, 1)} - ${F(B, 1)} = ${F(S, 1)}`],
        ['If the bank retains the first loss, it has kept most of the risk. Today’s rules require at least 5% to be retained (“skin in the game”).', null],
      ]);
    }
    upd();
  }

  function vizOC(root) {
    const f = frame(root, 'Overcollateralisation test', 'Senior 70, mezzanine 20, equity 10 million at the start. If a test fails, the interest due to equity repays the senior tranche.');
    const V = slider(f.ctr, { label: 'Value of the pool’s assets (million)', min: 60, max: 110, step: 1, value: 97, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Limit for senior', min: 1.1, max: 1.5, step: 0.01, value: 1.3, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Limit for mezzanine', min: 1, max: 1.2, step: 0.01, value: 1.06, format: p0 }, upd);
    function upd() {
      const x = V.value / 70, y = V.value / 90, ok = x >= a.value && y >= b.value;
      const need = Math.max(0, (x < a.value ? 70 - V.value / a.value : 0), (y < b.value ? 90 - V.value / b.value : 0));
      f.plot.innerHTML = bars([['Senior ratio', x, x >= a.value ? C3 : C2], ['Limit', a.value, MUTED], ['Mezzanine ratio', y, y >= b.value ? C3 : C2], ['Limit', b.value, MUTED]].map(([l, v, c]) => ({ label: l, off: 0, w: 60 * v, color: c, text: p0(v) })));
      f.out.innerHTML = `<span>Tests: <b>${ok ? 'both passed, equity receives its income' : 'failed, equity receives nothing'}</b></span>${ok ? '' : `<span>To be repaid from interest: <b>${n1(need)} million</b></span>`}`;
      explain(f.calc, [
        ['Senior:', T`\frac{${V.value}}{70} = ${P(x, 0)}\quad(\text{limit } ${P(a.value, 0)})`],
        ['Mezzanine (including the more senior ones):', T`\frac{${V.value}}{70 + 20} = ${P(y, 0)}\quad(\text{limit } ${P(b.value, 0)})`],
        ['The test is an automatic brake: when the pool deteriorates, cash is redirected from equity to repaying the senior tranche. (Here cash used for repayment comes from interest income, the assets remain.)', null],
      ]);
    }
    upd();
  }

  function vizDiv(root) {
    const f = frame(root, 'Diversity score', 'How many independent loans are equivalent to our pool, if every pair has the same correlation?');
    const n = slider(f.ctr, { label: 'Number of loans', min: 5, max: 200, step: 5, value: 100, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation between defaults', min: 0, max: 0.4, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const g = k => k / (1 + (k - 1) * r.value), X = linspace(1, 200, 100), D = g(n.value), sd = Math.sqrt(0.05 * 0.95 / D);
      draw(f.plot, { height: 200, x: { domain: [0, 200], label: 'Number of loans', format: n0 }, y: { domain: [0, Math.max(5, g(200)) * 1.08], label: 'Equivalent independent loans', format: n0 }, series: [{ type: 'line', data: X.map(k => [k, g(k)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, D]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Equivalent independent loans: <b>${n1(D)}</b></span><span>Standard deviation of the default rate (at PD 5%): <b>${p1(sd)}</b></span>`;
      explain(f.calc, [
        ['Equivalent number:', T`\frac{n}{1 + (n-1)\rho} = \frac{${n.value}}{1 + ${n.value - 1}\cdot ${F(r.value, 2)}} = ${F(D, 1)}`],
        ['Standard deviation of the default rate:', T`\sqrt{\frac{0.05\cdot 0.95}{${F(D, 1)}}} = ${P(sd, 1)}`],
        r.value > 0 ? ['However many loans there are, the number cannot exceed:', T`1/\rho = 1/${F(r.value, 2)} = ${F(1 / r.value, 0)}`] : ['Without correlation every loan counts fully.', null],
        ['(Rating agencies use a table by industry; the idea is the same.)', null],
      ]);
    }
    upd();
  }

  function vizSyn(root) {
    const f = frame(root, 'Synthetic CDO: exposure without buying the loans', 'Investors pay 100 million, which is invested in government bonds; the SPV sells protection on loans worth 100 million.');
    const g = slider(f.ctr, { label: 'Yield of government bonds', min: 0.005, max: 0.07, step: 0.0025, value: 0.035, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Premium received for the CDS', min: 0.005, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Yield of a similar loan pool (cash)', min: 0.02, max: 0.14, step: 0.0025, value: 0.0675, format: p2 }, upd);
    const L = slider(f.ctr, { label: 'Yearly credit loss', min: 0, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const a = g.value + s.value - L.value, b = c.value - L.value;
      f.plot.innerHTML = bars([['Synthetic: bond', g.value, C4], ['Synthetic: CDS premium', s.value, C1], ['Synthetic after losses', a, C3], ['Cash CDO after losses', b, MUTED]].map(([x, v, cc]) => ({ label: x, off: 0, w: Math.max(0, Math.min(100, 700 * v)), color: cc, text: p2(v) })));
      f.out.innerHTML = `<span>Difference (basis): <b>${sp(p2)(a - b)}</b></span>`;
      explain(f.calc, [
        ['Synthetic:', T`${P(g.value, 2)} + ${P(s.value, 2)} - ${P(L.value, 2)} = ${P(a, 2)}`],
        ['Cash:', T`${P(c.value, 2)} - ${P(L.value, 2)} = ${P(b, 2)}`],
        ['The two should be about equal. The synthetic one is quicker and discreet (the borrower does not have to be told), but there is counterparty risk: the SPV depends on whether the protection buyer pays the premium.', null],
      ]);
    }
    upd();
  }

  function vizBE(root) {
    const f = frame(root, 'How wrong may the estimate be?', 'The rating is based on an estimated default and recovery rate. How large may cumulative default be before a tranche loses its first unit, and all of it?');
    const a = slider(f.ctr, { label: 'Attachment point', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Width of the tranche', min: 0.02, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Estimated recovery', min: 0.1, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const z = slider(f.ctr, { label: 'Actual recovery', min: 0, max: 0.8, step: 0.05, value: 0.35, format: p0 }, upd);
    const D = slider(f.ctr, { label: 'Actual cumulative default rate', min: 0, max: 0.8, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const b1 = a.value / (1 - e.value), b2 = a.value / (1 - z.value), b3 = (a.value + w.value) / (1 - z.value), l = TL(D.value * (1 - z.value), a.value, a.value + w.value), X = linspace(0, 0.8, 80);
      draw(f.plot, { height: 200, x: { domain: [0, 0.8], label: 'Cumulative default rate', format: p0 }, y: { domain: [0, 1.03], label: 'Loss of the tranche', format: p0 }, legend: [{ label: 'according to the model', color: MUTED }, { label: 'actual', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, TL(x * (1 - e.value), a.value, a.value + w.value)]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => [x, TL(x * (1 - z.value), a.value, a.value + w.value)]), color: C2, width: 3 }, { type: 'points', data: [[D.value, l]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>First loss at a default rate of: <b>${p0(b2)}</b> (planned: ${p0(b1)})</span><span>Loss of the tranche: <b>${p0(l)}</b></span>`;
      explain(f.calc, [
        ['Loss begins (as planned):', T`\frac{${P(a.value, 0)}}{1 - ${F(e.value, 2)}} = ${P(b1, 0)}`],
        ['In reality:', T`\frac{${P(a.value, 0)}}{1 - ${F(z.value, 2)}} = ${P(b2, 0)}`],
        ['Everything is lost at:', T`\frac{${P(a.value + w.value, 0)}}{1 - ${F(z.value, 2)}} = ${P(b3, 0)}`],
        ['A narrow tranche goes from zero to total loss within a narrow interval: small estimation errors have huge effects. This is financial engineering risk.', null],
      ]);
    }
    upd();
  }

  const vizWho = root => caseLab(root, 'Who gains, who loses?', 'The total value of the pool does not change. What happens to the value of the equity and the senior tranche?', [
    ['The manager replaces BB loans by CCC loans of the same value.', 0, '', 'Higher risk: value passes from senior to equity (call option).'],
    ['The pool becomes more diversified: 40 more industries.', 1, '', 'Lower dispersion: good for senior, bad for equity.'],
    ['The correlation between loans rises.', 0, '', 'More extreme outcomes: equity gains.'],
    ['The volatility of the pool’s assets falls.', 1, '', 'The option value of equity falls.'],
    ['An insurer guarantees the senior tranche for a premium.', 2, '', 'External enhancement: the senior tranche gains, the premium reduces the income of equity.'],
    ['The average rating of the pool worsens: WARF rises from 2,700 to 3,400.', 0, '', 'Riskier pool.'],
  ], ['Equity gains, senior loses', 'Senior gains, equity loses', 'Senior gains for a fee']);

  KT.chapter({
    id: 'caia1sp/cdo', level: 'C1',
    kicker: 'CAIA Level I · Structured Products',
    title: 'CDO Structuring of Credit Risk',
    lead: 'How does a triple-A security come out of a hundred speculative loans, and when does the trick fail? We build a CDO: tests, enhancements, correlation, and see why owners of the first loss are fond of risk.',
    tex: T`p(M) = \Phi\!\left(\frac{\Phi^{-1}(p) - \sqrt{\htmlClass{c-beta}{\rho}}\,\htmlClass{c-prem}{M}}{\sqrt{1 - \htmlClass{c-beta}{\rho}}}\right)`,
    legend: [['c-beta', 'correlation'], ['c-prem', 'state of the economy']],
    story: [
      ['co-types', '<rect x="8" y="10" width="42" height="44" fill="none" stroke="currentColor" stroke-width="4"/><path d="M54 32 H72 L64 24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M78 10 H112 V34 H78 Z M78 38 H112 V46 H78 Z" fill="currentColor"/><path d="M78 50 H112 V56 H78 Z" fill="var(--hero-accent)"/>', 'Balance sheet and arbitrage', 'Why do they make it?'],
      ['co-cash', '<path d="M12 12 H52 V52 H12 Z" fill="currentColor"/><path d="M68 12 H108 V52 H68 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="7 5"/>', 'Cash and synthetic', 'Purchase or derivative'],
      ['co-enh', '<path d="M12 56 H108 V46 H12 Z" fill="var(--hero-accent)"/><path d="M12 42 H108 V8 H12 Z" fill="none" stroke="currentColor" stroke-width="5"/>', 'Credit enhancement', 'Subordination, tests, insurance'],
      ['co-risk', '<path d="M8 56 C30 54 36 10 52 10 S74 50 112 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 40 C26 60 92 60 112 36" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Risks', 'Correlation, models, conflicts'],
    ],
    secs: [
      ['co-theory', 'Theory', 'Theory: safety made by diversification and rank', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>CDO, CBO, CLO</b><p>Tranched pool of debt; of bonds; of loans.</p></div>
<div><b>SPV</b><p>Bankruptcy-remote company holding the pool.</p></div>
<div><b>Equity tranche</b><p>First loss, last income.</p></div>
<div><b>Tranche width</b><p>Detachment − attachment point.</p></div>
<div><b>WARF</b><p>Weighted average rating factor: from 1 (Aaa) to 10,000.</p></div>
<div><b>WAS</b><p>Weighted average spread of the pool.</p></div>
<div><b>Diversity score</b><p>Number of equivalent independent loans.</p></div>
<div><b>Correlation</b><p>How much loans default together.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1987 bankers at Drexel Burnham Lambert, the home of junk bonds, created the first CDO. Its mathematics was made popular by an actuary: David X. Li in 2000 borrowed a method from life insurance, where it was known that the death of one spouse often hastens that of the other (“broken heart”). He used the same formula for companies: when one defaults, how much sooner does the other? The Gaussian copula fitted into a single number, correlation, what nobody could observe. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>If loans default independently, about the same number fail each year; a small first-loss piece absorbs this, and what lies above it is really very safe. If they default <b>together</b>, then usually nothing happens, but sometimes a disaster strikes the senior tranche. So the safety of the senior tranche does not come from the quality of loans but from <b>diversification</b>, and correlation is its Achilles heel. The CDO does not reduce the risk of the pool: it only distributes it.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Correlation is known and constant.</b> In reality it jumps in a crisis.</p>
<p><b>2. Default and recovery rates of the past are valid.</b> In 2007 the statistics on new types of loans came only from good years.</p>
<p><b>3. The rating of a tranche means the same as that of a company.</b> A narrow tranche is far more sensitive to the economy.</p>
<p><b>4. The one who selects the loans is interested in their quality.</b> If they are immediately sold on, they are not.</p>
</div>`],
      ['co-types', 'Two purposes', 'Balance sheet and arbitrage CDOs', T`
<p><b>Life of a CDO:</b> <i>ramp-up</i> (raising money, buying) → <i>revolving period</i> (manager may trade, reinvest) → <i>amortisation</i> (tranches repaid in order of rank).</p>
<table class="t"><tr><th></th><th>Balance sheet CDO</th><th>Arbitrage CDO</th></tr>
<tr><td>Initiator</td><td>bank, insurer</td><td>asset manager</td></tr>
<tr><td>Purpose</td><td>less credit exposure, fresh money, freed capital</td><td>spread between pool and tranches, management fee</td></tr>
<tr><td>Assets</td><td>own loans</td><td>purchased in the market</td></tr></table>
<viz arb>
<viz cap>
<p><b>Investors’ motives:</b> risk and return to measure, plus diversification with a single purchase, indirect access to high-yield debt for those who are not allowed to hold it directly, and trust in the manager’s skills.</p>`],
      ['co-cash', 'Cash, synthetic', 'Cash and synthetic, cash flow and market value', T`
<deal syn>
<viz syn>
<table class="t"><tr><th></th><th>Cash-funded</th><th>Synthetic</th></tr>
<tr><td>How is exposure obtained?</td><td>purchase of loans</td><td>CDS or total return swap</td></tr>
<tr><td>Consent of borrowers</td><td>often necessary</td><td>not necessary</td></tr>
<tr><td>Speed, cost</td><td>slow</td><td>quick, flexible</td></tr>
<tr><td>Counterparty risk</td><td>small</td><td>yes; weaker bankruptcy remoteness</td></tr>
<tr><td>Capital, financing</td><td>money comes in, capital is freed</td><td>only risk is transferred</td></tr></table>
<p><b>Cash flow CDO:</b> maturities of assets and tranches match, repayment from interest and principal; may be static. <b>Market value CDO:</b> the manager trades, repayment comes from sales; what matters is total return and price volatility.</p>
<p><b>Relatives:</b> distressed debt CDO · <b>CFO</b> (collateralised fund obligation: hedge funds in the pool) · <b>single-tranche</b> (bespoke) CDO: only one slice is sold, tailored to the investor, and the bank hedges the rest.</p>`],
      ['co-enh', 'Credit enhancement', 'Risk measures and credit enhancement', T`
<viz div>
<div class="fgrid"><div class="fcard"><span class="flabel">Overcollateralisation</span>$$\frac{\text{assets}}{\text{tranche} + \text{more senior ones}}$$</div><div class="fcard"><span class="flabel">Equivalent independent loans</span>$$\frac{n}{1 + (n-1)\rho}$$</div></div>
<viz oc>
<table class="t"><tr><th>Internal enhancement</th><th>External enhancement</th></tr>
<tr><td>subordination · overcollateralisation · excess spread · reserve account (cash)</td><td>insurance · guarantee · put or CDS purchased from a third party</td></tr></table>
<p>The indenture prescribes limits: maximum WARF, minimum WAS, minimum diversity score. The three pull in different directions: safer loans lower the WARF but the spread as well. External enhancement is worth only as much as the guarantor: in 2008 the downgrading of bond insurers dragged the insured securities with it.</p>`],
      ['co-risk', 'Risks', 'Risks: correlation, models, conflicts of interest', T`
<viz cop>
<viz who>
<viz be>
<table class="t"><tr><th>Risk</th><th>What is it about?</th></tr>
<tr><td>Quality of the pool</td><td>by far the largest: default and recovery rates</td></tr>
<tr><td>Correlation</td><td>joint defaults reach the senior tranche</td></tr>
<tr><td>Financial engineering</td><td>complex structure, misunderstood risk (1994, 2007)</td></tr>
<tr><td>Risk shifting</td><td>the issuer puts riskier assets in the pool: value moves to equity</td></tr>
<tr><td>Timing, basis</td><td>income and payments differ in date, frequency or reference rate; swap as a remedy</td></tr>
<tr><td>Spread compression, yield curve</td><td>lower reinvestment income, while coupons are fixed</td></tr></table>
<p><b>Copula model:</b> each loan’s fate depends on a common (market) and an individual factor, both normally distributed; the weight of the common factor is the correlation. The simulated number of defaults is run through the waterfall. In 2007–2008 the debate was about whether the model, its parameters or its use was wrong; in any case over 160 billion was written off within a year by three large banks alone.</p>
<p><b>CLOs</b>, in contrast, survived 2008 well: diversified corporate loans, automatic tests, long-term financing. Today this is the largest segment.</p>`],
      ['co-prac', 'In practice', 'How is it done in practice? Launching a CLO', T`
<ol class="steps">
<li><b>Warehouse</b><span class="who">manager and bank</span><p>In five months loans worth 250 million are collected with bank financing.</p></li>
<li><b>Structure</b><span class="who">structuring bank</span><p>500 million: AAA 62%, AA–BBB 24%, BB 5%, equity 9%.</p></li>
<li><b>Rating</b><span class="who">agency</span><p>WARF 2,750, diversity score 78, recovery assumption 45%. Limits fixed.</p></li>
<li><b>Sale</b><p>AAA to Japanese banks and insurers, BB to credit funds, equity to a hedge fund and the manager.</p></li>
<li><b>Reinvestment</b><span class="who">portfolio manager</span><p>For four years repaid loans are replaced; at most 7.5% may be rated CCC.</p></li>
<li><b>Stress</b><p>In a recession CCC reaches 11%: the overcollateralisation test fails for two quarters, equity receives nothing, AAA is repaid.</p></li>
<li><b>Recovery</b><p>The manager buys at 85–90 with repaid cash; tests pass again.</p></li>
<li><b>Call</b><p>In year seven equity decides on repayment. Equity IRR 13%, AAA has lost nothing.</p></li>
</ol>`],
    ],
    deals: {
      syn: { w: 740, h: 270, aria: 'Synthetic CDO', nodes: { B: { x: 95, y: 65, label: 'Bank', sub: 'protection buyer', kind: 'mkt', w: 150 }, S: { x: 370, y: 65, label: 'SPV', sub: 'protection seller', kind: 'me', w: 150 }, G: { x: 370, y: 205, label: 'Government bonds', sub: 'collateral', kind: 'bank', w: 160 }, T: { x: 645, y: 65, label: 'Tranches', sub: 'investors', kind: 'mkt', w: 150 } }, edges: [{ from: 'B', to: 'S', label: 'premium', color: 'c3', lane: 1 }, { from: 'S', to: 'B', label: 'credit loss', color: 'c2', lane: 1 }, { from: 'T', to: 'S', label: 'cash', color: 'c1', lane: 1 }, { from: 'S', to: 'T', label: 'coupons', color: 'c3', lane: 1 }, { from: 'S', to: 'G', label: 'invests', color: 'c4' }], caption: 'The loans remain with the bank; only their risk has moved. Coupons = interest on government bonds + premium.' },
    },
    viz: { arb: vizArb, cap: vizCap, syn: vizSyn, div: vizDiv, oc: vizOC, cop: vizCop, who: vizWho, be: vizBE },
    qa: [
      ['Why can most of the securities issued against speculative-grade loans be rated investment grade?', 'For three reasons: the senior tranches are first in line and are protected by the subordinated ones; the pool is diversified, so losses are more predictable; and there are additional enhancements such as overcollateralisation or insurance. The condition is that correlation and recovery are close to the assumed values.', ['seniority', 'diversification', 'enhancement']],
      ['Compare balance sheet and arbitrage CDOs.', 'Balance sheet CDOs are initiated by banks and insurers to remove assets or their risk from the balance sheet: less exposure, new money, lower capital requirement. Arbitrage CDOs are initiated by asset managers, who buy assets in the market, to earn the difference between the yield of the pool and the cost of the tranches, plus fees.', ['divest vs profit', 'own vs purchased assets', 'capital vs spread and fees']],
      ['What are the advantages and drawbacks of synthetic CDOs?', 'Advantages: no transfer of ownership is needed, so neither consent nor notification of borrowers; quick, cheap, and it is possible to transfer only part of the risk. Drawbacks: counterparty risk through the derivative, weaker bankruptcy remoteness; and the bank does not receive money for new loans.', ['no transfer', 'speed, flexibility', 'counterparty risk']],
      ['How does higher default correlation affect the tranches?', 'The expected loss of the pool does not change, but its distribution becomes wider: more years with hardly any loss and more disasters. The equity tranche, like a call option, gains from dispersion. The senior tranche, which has in effect sold a put, loses. The effect on the mezzanine depends on its position.', ['same expected loss', 'equity gains', 'senior loses']],
      ['Explain risk shifting in a CDO.', 'The issuer or manager, who often holds the equity, may put riskier or less diversified assets into the pool. With an unchanged value of the pool this raises the value of equity at the expense of senior holders. Protection: limits on WARF, diversity, share of CCC loans, tests, and retention of risk by the issuer.', ['conflict of interest', 'value moves to equity', 'limits, tests']],
    ],
    probs: [
      ['Residual income', 'Pool of 250 million at 7.5%, senior 200 million at 4.5%, mezzanine 30 million at 7%, equity 20 million, costs 1.5 million. Income of equity without defaults? With 2% defaults and 50% recovery?', [
        ['Without defaults', T`$$18.75 - 1.5 - 9.0 - 2.1 = 6.15\ (30.8\%)$$`],
        ['Interest lost', T`$$2\%\cdot 250\cdot 7.5\% = 0.375$$`],
        ['Principal lost', T`$$5\cdot 0.5 = 2.5$$`],
        ['Result', T`$$6.15 - 0.375 - 2.5 = 3.275\ (16.4\%)$$`]]],
      ['Capital freed', 'A bank transfers loans of 700 million, 8% capital requirement, and keeps an equity piece of 20 million. Freed capital?', [
        ['Before', T`$$56\text{ million}$$`],
        ['After', T`$$20\text{ million (one for one)}$$`],
        ['Freed', T`$$36\text{ million}$$`]]],
      ['Overcollateralisation', 'Assets 180 million; tranches 120, 35, and equity. Ratio for the two debt tranches? What if assets fall to 160 and the limit of the mezzanine is 105%?', [
        ['Senior', T`$$180/120 = 150\%$$`],
        ['Mezzanine', T`$$180/155 = 116\%$$`],
        ['After the fall', T`$$160/155 = 103\% < 105\%:\ \text{test failed}$$`]]],
      ['Break-even default rate', 'Tranche of 12%–18%, recovery 40%. At what default rate does the loss begin, and when is it total? Loss at 25%?', [
        ['Begins', T`$$12\%/0.6 = 20\%$$`],
        ['Total', T`$$18\%/0.6 = 30\%$$`],
        ['At 25%', T`$$(15\% - 12\%)/6\% = 50\%$$`]]],
      ['Diversity', '80 loans with 3% pairwise correlation. Equivalent number of independent loans? And the upper limit?', [
        ['Number', T`$$\frac{80}{1 + 79\cdot 0.03} = 23.7$$`],
        ['Limit', T`$$1/0.03 = 33.3$$`]]],
    ],
    mcq: [
      ['The main purpose of a balance sheet CDO is:', ['removing assets or risk from the balance sheet', 'earning a management fee', 'speculating on interest rates', 'buying shares'], 0, 'The bank frees up capital and reduces risk. An arbitrage CDO, by contrast, is made to earn from the spread.'],
      ['In a synthetic CDO the exposure is obtained through:', ['credit derivatives', 'purchase of loans', 'issue of shares', 'real estate'], 0, 'Credit default swaps pass the risk on without the loans changing hands.'],
      ['Attachment 5%, detachment 12%. Tranche width:', ['7%', '17%', '12%', '5%'], 0, 'Detachment minus attachment: 12% − 5% = 7%.'],
      ['WARF rises if:', ['the average credit quality of the pool deteriorates', 'the pool becomes more diversified', 'the spread falls', 'the equity tranche is sold'], 0, 'The weighted average rating factor is higher for worse ratings. Diversification is measured by the diversity score.'],
      ['Subordination is:', ['internal credit enhancement', 'external credit enhancement', 'a derivative', 'a type of rating'], 0, 'Protection comes from the structure itself: junior tranches bear losses first. External would be, for example, an insurer’s guarantee.'],
      ['With rising correlation the senior tranche:', ['loses value', 'gains value', 'is unaffected', 'becomes equity'], 0, 'If loans fail together, losses may reach the top. Equity, on the other hand, benefits, since it also becomes likelier that none fails.'],
      ['If the overcollateralisation test fails:', ['cash is redirected from equity to senior tranches', 'the CDO is immediately bankrupt', 'the manager receives a bonus', 'the coupon of equity rises'], 0, 'The structure protects itself: senior tranches are repaid until the ratio is met again.'],
      ['Assets 120, senior 80, mezzanine 25. Overcollateralisation of the mezzanine:', ['114%', '150%', '480%', '105%'], 0, '120/105.'],
      ['A bespoke CDO is another name for:', ['a single-tranche CDO', 'a CMO', 'a distressed debt CDO', 'a market value CDO'], 0, 'It is made to order for one investor, without the bank placing the other tranches.'],
      ['In the copula model each loan depends on:', ['a common and an individual factor', 'only on the interest rate', 'only on the manager', 'the price of gold'], 0, 'The common factor describes the economy, the individual one the borrower. Its weight determines the correlation.'],
      ['A CFO has in its pool:', ['hedge funds', 'mortgages', 'government bonds', 'credit card debt'], 0, 'A collateralised fund obligation securitises shares in funds. Mortgages would be the pool of a CMO.'],
      ['In which phase may the manager reinvest the proceeds?', ['revolving period', 'amortisation', 'after liquidation', 'never'], 0, 'Afterwards, in the amortisation phase, proceeds are used to repay the tranches.'],
    ],
    sum: {
      formulas: [['income of equity', 'interest of the pool − fees − coupons', 'before losses'], ['overcollateralisation', 'assets / (tranche + more senior ones)', ''], ['equivalent independent loans', T`$n/(1+(n-1)\rho)$`, T`limit $1/\rho$`], ['start of loss', T`$a/(1-RR)$`, 'default rate'], ['conditional default rate', T`$\Phi\left(\frac{\Phi^{-1}(p)-\sqrt\rho M}{\sqrt{1-\rho}}\right)$`, '']],
      mistakes: [['A CDO reduces the risk of loans.', 'It distributes it.'], ['More correlation is worse for everyone.', 'Equity gains.'], ['Arbitrage CDO = riskless profit.', 'Leveraged credit risk.'], ['AAA tranche = AAA company.', 'Much more sensitive to the economy.']],
      terms: [['ramp-up', 'initial period of collecting assets'], ['indenture', 'contract with the rules of the CDO'], ['excess spread', 'income above coupons and costs'], ['warehouse', 'temporary bank financing of the loans collected'], ['copula', 'function linking the distributions of several variables'], ['reference portfolio', 'loans to which the derivative is tied']],
      goals: [['Purposes', '<a href="#co-types">Part 1</a>, T1–T2, P1–P2'], ['Cash and synthetic', '<a href="#co-cash">Part 2</a>, T3'], ['Credit enhancement', '<a href="#co-enh">Part 3</a>, P3, P5'], ['Risks', '<a href="#co-risk">Part 4</a>, T4–T5, P4']],
      note: 'Previous: <a href="#/caia1sp/credit">Credit Risk and Credit Derivatives</a>. Next: <a href="#/caia1sp/equitylinked">Equity-Linked Structured Products</a>.',
    },
    defs: { p: ['Default probability of a loan', ''], pM: ['Default rate in a given state of the economy', ''], M: ['Market factor', 'Standard normal; low values mean a bad economy.'], rho: ['Correlation', ''], Phi: ['Standard normal distribution function', ''], n: ['Number of loans', ''], a: ['Attachment point', ''], RR: ['Recovery rate', ''] },
    symbols: [['p', 'p'], ['M', 'M'], [T`\rho`, 'rho'], [T`\Phi`, 'Phi'], ['n', 'n'], ['a', 'a'], ['RR', 'RR']],
    terms: [['bankruptcy remoteness', 'The originator’s failure does not affect the assets.'], ['skin in the game', 'The issuer also bears part of the risk.'], ['spread compression', 'Decrease of credit spreads.'], ['static', 'Its assets are not changed.'], ['monolines', 'Insurers specialising in guaranteeing bonds.'], ['CMO', 'Collateralised mortgage obligation.']],
  });
})();
