/* CAIA Level I · Real Assets · Infrastructure and Infrastructure Debt (separate new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normCdf, normInv, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const ann = (r, n) => (1 - (1 + r) ** -n) / r;
  const irr = c => { let a = -0.9, b = 1; const v = r => c.reduce((s, x, t) => s + x / (1 + r) ** t, 0); if (v(a) * v(b) > 0) return NaN; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (v(a) * v(m) <= 0) b = m; else a = m; } return (a + b) / 2; };

  const vizModel = root => caseLab(root, 'Who bears the risk of demand?', 'The revenue model tells more about the risk than the type of the building.', [
    ['The state pays a fixed yearly amount for a motorway, as long as its lanes are open.', 0, '', 'Availability payment: traffic does not matter to the investor.'],
    ['The regulator allows a water company a return of 5% on its asset base.', 1, '', 'Consumers pay through the regulated tariff.'],
    ['A wind farm has sold its electricity to a car factory for 15 years at a fixed price.', 2, '', 'Long contract (power purchase agreement): the risk is the partner and the time after expiry.'],
    ['A bridge collects a toll from every car.', 3, '', 'Demand risk is the owner’s.'],
    ['A gas power plant sells every hour at the current market price.', 4, '', 'Merchant plant: the greatest risk, hardly any debt.'],
    ['A hospital building: deduction from the fee if the operating rooms are not usable.', 0, '', 'Availability-based, social infrastructure.'],
  ], ['Availability payment', 'Regulated', 'Long contract', 'Traffic-based', 'Merchant']);

  function vizLife(root) {
    const f = frame(root, 'Greenfield or brownfield?', 'The same toll road: built from the beginning (3 years, 100 million), or bought when it already operates. Year 1 of operation yields 9 million, then grows; 30 years of operation, no resale value.');
    const o = slider(f.ctr, { label: 'Cost overrun', min: 0, max: 0.6, step: 0.05, value: 0.1, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Traffic compared with the forecast', min: 0.4, max: 1.3, step: 0.05, value: 1, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of income', min: 0, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Purchase price of the operating road', min: 90, max: 220, step: 5, value: 150, format: n0 }, upd);
    function upd() {
      const inc = t => 9 * d.value * (1 + g.value) ** t, k = 100 * (1 + o.value) / 3, G = [-k, -k, -k, ...Array.from({ length: 30 }, (_, i) => inc(i) * (i === 0 ? 0.5 : i === 1 ? 0.75 : 1))], B = [-p.value, ...Array.from({ length: 28 }, (_, i) => inc(i + 2))], cum = c => { let s = 0; return c.map((x, t) => [t, s += x]); }, a = cum(G), b = cum(B), ys = [...a, ...b].map(q => q[1]), ig = irr(G), ib = irr(B);
      draw(f.plot, { height: 230, x: { domain: [0, 33], label: 'Year', format: n0 }, y: { domain: [Math.min(...ys) * 1.05, Math.max(...ys) * 1.05], label: 'Accumulated cash flow (million)', format: n0 }, legend: [{ label: 'greenfield', color: C2 }, { label: 'brownfield, bought in operation', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: a, color: C2, width: 3 }, { type: 'line', data: b.map(q => [q[0] + 5, q[1]]).filter(q => q[0] <= 33), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Greenfield IRR: <b>${p1(ig)}</b></span><span>Brownfield IRR: <b>${p1(ib)}</b></span>`;
      explain(f.calc, [
        ['Construction cost:', T`100\cdot(1 + ${F(o.value, 2)}) = ${F(100 * (1 + o.value), 0)}\text{ in three years}`],
        ['Income in the first full years (after a ramp-up at 50% and 75%):', T`9\cdot ${F(d.value, 2)}\cdot(1 + ${F(g.value, 4)})^2 = ${F(inc(2), 1)}`],
        ['Current yield of the operating road:', T`\frac{${F(inc(2), 1)}}{${p.value}} = ${P(inc(2) / p.value, 1)}`],
        ['The developer earns the difference between construction cost and the price of the operating asset; in return it bears construction, permission and traffic risk.', null],
      ]);
    }
    upd();
  }

  function vizRAB(root) {
    const f = frame(root, 'Regulated asset base with inflation', 'Asset base 500 million, depreciation 20 a year, operating cost 15. The base is indexed by actual inflation, investment equals depreciation.');
    const r = slider(f.ctr, { label: 'Allowed real return', min: 0.01, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Inflation', min: -0.01, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const z = slider(f.ctr, { label: 'Years for which the tariff is frozen', min: 0, max: 10, step: 1, value: 0, format: n0 }, upd);
    function upd() {
      const base = t => 500 * (1 + i.value) ** t, cost = t => 35 * (1 + i.value) ** t, rev = t => r.value * base(t) + cost(t), act = t => t <= z.value ? rev(0) : rev(t), X = Array.from({ length: 11 }, (_, t) => t), pr = X.map(t => [t, act(t) - cost(t)]), re = X.map(t => [t, r.value * base(t)]), ys = [...pr, ...re].map(q => q[1]);
      draw(f.plot, { height: 210, x: { domain: [0, 10], label: 'Year', format: n0 }, y: { domain: [Math.min(0, ...ys) - 1, Math.max(...ys) * 1.1 + 1], label: 'Profit (million)', format: n0 }, legend: [{ label: 'indexed, as promised', color: C4 }, { label: 'actual', color: C1 }], series: [{ type: 'line', data: re, color: C4, dash: true, width: 2.5 }, { type: 'line', data: pr, color: C1, width: 3 }] });
      const lost = X.reduce((s, t) => s + re[t][1] - pr[t][1], 0);
      f.out.innerHTML = `<span>Revenue in year 0: <b>${n1(rev(0))}</b></span><span>Profit in year 5: <b>${n1(pr[5][1])}</b> instead of ${n1(re[5][1])}</span><span>Lost in ten years: <b>${n0(lost)}</b> million</span>`;
      explain(f.calc, [
        ['Allowed revenue:', T`500\cdot ${P(r.value, 2)} + 20 + 15 = ${F(rev(0), 1)}`],
        ['Asset base after five years:', T`500\cdot(1 + ${F(i.value, 3)})^5 = ${F(base(5), 0)}`],
        ['Profit of year 5 if everything is indexed:', T`${F(base(5), 0)}\cdot ${P(r.value, 2)} = ${F(re[5][1], 1)}`],
        ['Because the base also grows with prices, the owner receives a real return. This holds only as long as politicians do not freeze the tariff, and high inflation is precisely when they tend to do so.', null],
      ]);
    }
    upd();
  }

  function vizSize(root) {
    const f = frame(root, 'How much debt can a project carry?', 'CFADS: cash flow available for debt service, 20 million a year. Equal yearly instalments. Project cost 220 million.');
    const d = slider(f.ctr, { label: 'Required DSCR', min: 1.05, max: 2.5, step: 0.05, value: 1.3, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate of the loan', min: 0.02, max: 0.12, step: 0.0025, value: 0.06, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Term (years)', min: 5, max: 30, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const s = 20 / d.value, L = Math.min(s * ann(r.value, n.value), 220), X = linspace(1.05, 2.5, 60), y = x => 20 / x * ann(r.value, n.value);
      draw(f.plot, { height: 210, x: { domain: [1, 2.5], label: 'Required DSCR', format: n1 }, y: { domain: [0, Math.max(y(1.05) * 1.05, 240)], label: 'Loan (million)', format: n0 }, series: [{ type: 'hline', value: 220, color: MUTED }, { type: 'line', data: X.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'points', data: [[d.value, y(d.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Loan: <b>${n1(L)} million</b></span><span>Leverage: <b>${p0(L / 220)}</b></span><span>Cash flow may fall by <b>${p0(1 - 1 / d.value)}</b></span>`;
      explain(f.calc, [
        ['Permitted yearly debt service:', T`\frac{20}{${F(d.value, 2)}} = ${F(s, 2)}`],
        ['Annuity factor:', T`\frac{1 - (1 + ${F(r.value, 4)})^{-${n.value}}}{${F(r.value, 4)}} = ${F(ann(r.value, n.value), 2)}`],
        ['Loan:', T`${F(s, 2)}\cdot ${F(ann(r.value, n.value), 2)} = ${F(y(d.value), 1)}${y(d.value) > 220 ? '\\ \\to\\ \\text{at most the cost, } 220' : ''}`],
        ['A single number, the required DSCR, decides leverage. With availability payment 1.15–1.25 is enough; for a toll road 1.5 or more, for a merchant plant 2 or more is usual.', null],
      ]);
    }
    upd();
  }

  function vizLock(root) {
    const f = frame(root, 'The waterfall in a bad year', 'Yearly debt service 15 million; reserve account of 7.5 million at the start. Lock-up below a DSCR of 1.15, default below 1.05. Millions.');
    const c = slider(f.ctr, { label: 'CFADS in a normal year', min: 15, max: 30, step: 0.5, value: 20, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Fall in years 3–5', min: 0, max: 0.6, step: 0.02, value: 0.2, format: p0 }, upd);
    function upd() {
      let R = 7.5, lock = 0, tot = 0, miss = 0; const rows = [];
      for (let t = 1; t <= 7; t++) { const x = c.value * (t >= 3 && t <= 5 ? 1 - s.value : 1), ds = x / 15; let av = x - 15, st = '', div = 0; if (av < 0) { const u = Math.min(R, -av); R -= u; av += u; if (av < -1e-9) { miss += -av; st = 'payment missed'; } else st = 'reserve used'; av = 0; } else { const fill = Math.min(7.5 - R, av); R += fill; av -= fill; if (ds < 1.15) { lock += av; st = 'lock-up'; } else { div = av + lock; lock = 0; st = 'dividend paid'; } } if (ds < 1.05 && !st.includes('missed')) st = 'technical default'; tot += div; rows.push([t, n1(x), n2(ds), n1(R), n1(div), st]); }
      f.plot.innerHTML = table(['Year', 'CFADS', 'DSCR', 'Reserve', 'To the owners', ''], rows);
      f.out.innerHTML = `<span>Paid to owners in 7 years: <b>${n1(tot)}</b></span><span>Unpaid debt service: <b>${n1(miss)}</b></span>`;
      const x = c.value * (1 - s.value);
      explain(f.calc, [
        ['Normal year:', T`DSCR = \frac{${F(c.value, 1)}}{15} = ${F(c.value / 15, 2)}`],
        ['Bad year:', T`\frac{${F(x, 1)}}{15} = ${F(x / 15, 2)}`],
        [x >= 17.25 ? 'Above 1.15 the owners receive their money even in the bad year.' : x >= 15.75 ? 'Between 1.05 and 1.15 the loan is paid, but money stays in the project (lock-up).' : 'Below 1.05 lenders may intervene, although they have perhaps not lost a single instalment.', null],
        ['Order: operating costs, senior debt, reserve account, junior debt, owners. Early intervention is one reason why recovery is higher than for ordinary corporate loans.', null],
      ]);
    }
    upd();
  }

  function vizEL(root) {
    const f = frame(root, 'Spread and expected loss', 'Infrastructure loan against a corporate loan. Default probabilities are cumulative for five years; simplified: yearly expected loss = PD · (1 − recovery) / 5.');
    const p = slider(f.ctr, { label: 'Five-year default probability, project', min: 0, max: 0.1, step: 0.001, value: 0.01, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Recovery, project', min: 0.2, max: 0.95, step: 0.01, value: 0.7, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Spread, project', min: 0, max: 0.04, step: 0.001, value: 0.018, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Spread, corporate (PD 3%, recovery 55%)', min: 0, max: 0.04, step: 0.001, value: 0.014, format: p1 }, upd);
    function upd() {
      const a = p.value * (1 - r.value) / 5, b = 0.03 * 0.45 / 5;
      f.plot.innerHTML = bars([['Project: spread', s.value, C1], ['Project: expected loss', a, C2], ['Project: remains', s.value - a, C3], ['Corporate: spread', c.value, C1], ['Corporate: expected loss', b, C2], ['Corporate: remains', c.value - b, C3]].map(([t, v, k]) => ({ label: t, ...mid(v, 1200), color: k, text: h2(v) })));
      f.out.innerHTML = `<span>Remaining premium: project <b>${h2(s.value - a)}</b>, corporate <b>${h2(c.value - b)}</b></span>`;
      explain(f.calc, [
        ['Project, per year:', T`\frac{${P(p.value, 1)}\cdot(1 - ${F(r.value, 2)})}{5} = ${P(a, 3)}`],
        ['Corporate, per year:', T`\frac{3\%\cdot(1 - 0.55)}{5} = ${P(b, 3)}`],
        ['What remains for the project loan:', T`${P(s.value, 1)} - ${P(a, 3)} = ${P(s.value - a, 2)}`],
        ['The remainder pays for illiquidity, complexity and long maturity. It is not a gift: the loan cannot be sold quickly and requires a specialised team.', null],
      ]);
    }
    upd();
  }

  function vizMatch(root) {
    const f = frame(root, 'Whose liabilities does it suit?', 'Insurer with a liability of duration 15; assets partly infrastructure debt (duration 12), the rest short bonds (duration 3). Assets and liabilities are both 100.');
    const w = slider(f.ctr, { label: 'Share of infrastructure debt', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Change in interest rates', min: -0.03, max: 0.03, step: 0.0025, value: -0.01, format: h2 }, upd);
    const s = slider(f.ctr, { label: 'Change in infrastructure spread', min: -0.01, max: 0.03, step: 0.0025, value: 0, format: h2 }, upd);
    function upd() {
      const D = w.value * 12 + (1 - w.value) * 3, A = -D * d.value - w.value * 12 * s.value, L = -15 * d.value, S = 100 * (A - L);
      f.plot.innerHTML = bars([['Assets', 100 * A, C1], ['Liabilities', 100 * L, C2], ['Surplus', S, C3]].map(([t, v, k]) => ({ label: t, ...mid(v, 1.1), color: k, text: s1(v) })));
      f.out.innerHTML = `<span>Duration of assets: <b>${n1(D)}</b>, of liabilities 15</span><span>Change of surplus: <b>${s1(S)}</b></span>`;
      explain(f.calc, [
        ['Duration of assets:', T`${F(w.value, 2)}\cdot 12 + ${F(1 - w.value, 2)}\cdot 3 = ${F(D, 1)}`],
        ['Assets:', T`-${F(D, 1)}\cdot(${P(d.value, 2)}) - ${F(w.value, 2)}\cdot 12\cdot(${P(s.value, 2)}) = ${P(A, 1)}`],
        ['Liabilities:', T`-15\cdot(${P(d.value, 2)}) = ${P(L, 1)}`],
        ['Long, predictable cash flow brings assets closer to liabilities. For liabilities linked to inflation, infrastructure equity or index-linked debt suits better than nominal debt.', null],
      ]);
    }
    upd();
  }

  const vizStyle = root => caseLab(root, 'Core, core-plus, value-add or opportunistic?', 'The names are taken from real estate.', [
    ['Regulated electricity grid in a stable country, high current yield.', 0, '', 'Core.'],
    ['Operating airport where the terminal is slightly enlarged.', 1, '', 'Mostly income with a little growth: core-plus.'],
    ['Old port bought, doubled in capacity and digitalised.', 2, '', 'Value-add: active development of an existing asset.'],
    ['Solar farm to be built in an emerging market, selling at market price.', 3, '', 'Greenfield, merchant and country risk: opportunistic.'],
    ['School building with an availability fee from a town of good rating.', 0, '', 'Core, similar to a bond.'],
    ['Undersea cable with 40% of its capacity not yet contracted.', 2, '', 'Value-add: return depends on finding customers.'],
  ], ['Core', 'Core-plus', 'Value-add', 'Opportunistic']);

  function vizBarg(root) {
    const f = frame(root, 'The obsolescing bargain', 'A power plant of 100 million is planned in a country. Promised yearly return 14 for 20 years. After construction the government may cut the tariff; the plant cannot be taken away.');
    const c = slider(f.ctr, { label: 'Tariff cut', min: 0, max: 0.8, step: 0.05, value: 0.35, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Yearly probability of the cut', min: 0, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Required return without political risk', min: 0.05, max: 0.13, step: 0.005, value: 0.09, format: p1 }, upd);
    function upd() {
      let v = 0; const X = []; for (let t = 1; t <= 20; t++) { const ok = (1 - q.value) ** t, e = 14 * (ok + (1 - ok) * (1 - c.value)); v += e / (1 + r.value) ** t; X.push([t, e]); }
      const full = 14 * ann(r.value, 20); let k = 14; k = 100 / (v / 14);
      draw(f.plot, { height: 200, x: { domain: [1, 20], label: 'Year', format: n0 }, y: { domain: [0, 15.5], label: 'Expected cash flow', format: n0 }, legend: [{ label: 'promised', color: C4 }, { label: 'expected', color: C1 }], series: [{ type: 'line', data: [[1, 14], [20, 14]], color: C4, dash: true, width: 2 }, { type: 'line', data: X, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Value as promised: <b>${n1(full)}</b></span><span>With political risk: <b>${n1(v)}</b></span><span><b>${v > 100 ? 'It is built' : 'Nobody builds it'}</b></span><span>Tariff needed for it to be built: <b>${n1(k)}</b></span>`;
      explain(f.calc, [
        ['As promised:', T`14\cdot ${F(ann(r.value, 20), 2)} = ${F(full, 1)}`],
        ['Probability that the tariff is still intact in year 10:', T`(1 - ${F(q.value, 2)})^{10} = ${P((1 - q.value) ** 10, 0)}`],
        ['Tariff at which value would be 100:', T`14\cdot\frac{100}{${F(v, 1)}} = ${F(k, 1)}`],
        ['Before construction the investor is in the stronger position, afterwards the state. Whoever breaks promises pays for it in advance, through higher tariffs. Protection: investment treaties, political risk insurance, local partners, development banks as co-lenders.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1ra/infra', level: 'C1',
    kicker: 'CAIA Level I · Real Assets · New chapter',
    title: 'Infrastructure and Infrastructure Debt',
    lead: 'A bridge cannot go bankrupt in the way a shop does, but its owner can. This chapter takes infrastructure further: who bears the risk of demand, how a project’s debt is sized, what happens in a bad year, and why the greatest danger is often not traffic but a government.',
    tex: T`DSCR = \frac{\htmlClass{c-beta}{CFADS}}{\htmlClass{c-prem}{\text{interest} + \text{principal}}}`,
    legend: [['c-beta', 'cash flow available for debt'], ['c-prem', 'yearly debt service']],
    story: [
      ['nf-what', '<path d="M6 46 C30 8 90 8 114 46" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M4 48 H116 M34 26 V48 M60 18 V48 M86 26 V48" stroke="currentColor" stroke-width="4"/>', 'Defensive, but why?', 'Revenue models'],
      ['nf-life', '<path d="M8 40 C24 62 34 60 48 40 C64 16 84 12 112 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 40 H112" stroke="currentColor" stroke-width="3"/>', 'Life cycle and styles', 'Greenfield, brownfield'],
      ['nf-fin', '<rect x="26" y="8" width="68" height="34" fill="currentColor"/><rect x="26" y="44" width="68" height="14" fill="var(--hero-accent)"/>', 'Project finance', 'DSCR, reserves, lock-up'],
      ['nf-debt', '<path d="M60 6 L104 22 V34 C104 50 82 58 60 60 C38 58 16 50 16 34 V22 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M40 32 L56 46 L84 20" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Infrastructure debt', 'Recovery, duration, politics'],
    ],
    secs: [
      ['nf-theory', 'Theory', 'Theory: a long contract made of concrete', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>CFADS</b><p>Cash flow available for debt service.</p></div>
<div><b>DSCR</b><p>Debt service coverage ratio.</p></div>
<div><b>RAB</b><p>Regulated asset base, on which a return is allowed.</p></div>
<div><b>Availability payment</b><p>Fee for the facility being usable, regardless of traffic.</p></div>
<div><b>Non-recourse loan</b><p>The lender gets money only from the project, not from its owners.</p></div>
<div><b>Concession</b><p>Right to operate for a limited period.</p></div>
<div><b>Lock-up</b><p>Dividends are held back until coverage recovers.</p></div>
<div><b>Obsolescing bargain</b><p>The investor’s position weakens after construction.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Private infrastructure is older than public: English <b>turnpike trusts</b> maintained toll roads from 1706, and nineteenth-century railways were built from shares and bonds. The modern asset class was born in Australia in the 1990s, when pension funds with compulsory contributions bought airports and toll roads. The expression “obsolescing bargain” comes from the economist <b>Raymond Vernon</b> (1971), who observed it at mines and oil fields. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Think of a water pipe. Everybody needs it, nobody will build another next to it, it lasts for fifty years, and the authority sets its price. Its owner therefore has something like an inflation-linked bond with a small share in it. <b>But only like: a bond is not repaired, does not wait for permission, and its coupon is not reduced before an election.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The link to inflation really works.</b> A price cap or a freeze can cut it.</p>
<p><b>2. The forecast of cash flow is careful.</b> Traffic forecasts are usually too optimistic, so higher coverage is demanded.</p>
<p><b>3. The state honours its contract.</b> This is worth the most precisely where it is the least certain.</p>
<p><b>4. Reported volatility is true.</b> With unlisted funds it comes from appraisals, and is probably understated.</p>
</div>`],
      ['nf-what', 'Revenue models', 'What makes infrastructure defensive?', T`
<p>Essential service, monopoly or high barrier to entry, inelastic demand, long life, stable and often inflation-linked income, regulation or long contracts. <b>Economic</b> infrastructure (transport, energy, utilities, telecommunications) lives mainly on user fees, <b>social</b> infrastructure (hospital, school) on payments of the state. The definition and the seven identifying marks are in <a href="#/caia1ra/other">Other Real Assets</a>.</p>
<viz model>
<table class="t"><tr><th>Revenue model</th><th>Who bears demand risk?</th><th>Risk</th><th>Usual DSCR</th></tr>
<tr><td>Availability payment</td><td>state</td><td>low</td><td>1.15–1.25</td></tr>
<tr><td>Regulated (RAB)</td><td>consumers, through the regulator</td><td>low to medium</td><td>1.2–1.4</td></tr>
<tr><td>Long contract</td><td>buyer, until expiry</td><td>medium</td><td>1.3–1.5</td></tr>
<tr><td>Traffic-based</td><td>owner</td><td>high</td><td>1.5–2.0</td></tr>
<tr><td>Merchant (market price)</td><td>owner</td><td>highest</td><td>2.0 or more</td></tr></table>
<p class="small">DSCR values are typical orders of magnitude, not rules.</p>
<viz rab>`],
      ['nf-life', 'Life cycle, styles', 'Life cycle and investment styles', T`
<deal life>
<viz life>
<viz style>
<table class="t"><tr><th>Style</th><th>What is it?</th><th>Return comes from</th></tr>
<tr><td>Core</td><td>mature, regulated or with availability payment</td><td>current income</td></tr>
<tr><td>Core-plus</td><td>mature with a small growth element</td><td>mostly income</td></tr>
<tr><td>Value-add</td><td>expansion, development, new contracts</td><td>income and growth</td></tr>
<tr><td>Opportunistic</td><td>greenfield, market price, emerging countries</td><td>capital gain</td></tr></table>
<h3>What do the data say?</h3>
<p>According to the 2024 report of the Global Infrastructure Hub, listed infrastructure returned about 10–11% a year over 25 years, against 7–8% for all shares, though in the last decade other shares did better. Unlisted infrastructure showed a return of about 12%, with a dividend yield of listed companies around 3.6% against 1.9%. Volatility of unlisted funds is based on appraisals, so <a href="#/caia1ra/natural">smoothing</a> must be corrected for.</p>`],
      ['nf-fin', 'Project finance', 'Project finance: the loan of a single building', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Coverage</span>$$DSCR = \frac{CFADS}{\text{interest} + \text{principal}}$$</div><div class="fcard"><span class="flabel">Size of the loan</span>$$L = \frac{CFADS}{DSCR}\cdot\frac{1 - (1+r)^{-n}}{r}$$</div></div>
<deal spv>
<viz size>
<p><b>Why does it bear so much debt?</b> Stable cash flow, limited competition, a separate company that may do nothing else, contracts passing every risk to whoever can handle it most cheaply, a strict waterfall, reserve accounts and lock-up.</p>
<viz lock>`],
      ['nf-debt', 'Debt and politics', 'Infrastructure debt and political risk', T`
<viz el>
<table class="t"><tr><th>Recovery (measured by market prices)</th><th>Infrastructure</th><th>Corporate</th></tr>
<tr><td>Senior secured</td><td>about 70%</td><td>about 55%</td></tr>
<tr><td>Senior unsecured</td><td>about 61%</td><td>about 38%</td></tr></table>
<p>Five-year cumulative default was 0.7% for projects with resilient revenue and 5.4% for others: it is therefore not the word “infrastructure” that protects, but the revenue model.</p>
<viz match>
<h3>Political and regulatory risk</h3>
<viz barg>
<p><b>Other risks:</b> construction, demand, refinancing, interest rate, climate, obsolescence (a coal-fired plant may become a stranded asset). <b>Equity or debt?</b> Debt suits long nominal liabilities: predictable, high recovery, favourable capital requirement. Equity suits inflation-linked liabilities and long horizons, with greater valuation and political risk.</p>
<p>More depth: <a href="#/cfa3mp/infra">infrastructure at CFA Level III</a>.</p>`],
      ['nf-prac', 'In practice', 'How is it done in practice? Lending to a wind farm', T`
<ol class="steps">
<li><b>Project</b><span class="who">sponsor</span><p>Wind farm for 180 million, with a fixed-price contract for 15 years covering 70% of its output.</p></li>
<li><b>Wind study</b><span class="who">engineer</span><p>Two estimates: output exceeded in half of the years (P50), and in nine out of ten (P90, 14% lower).</p></li>
<li><b>Sizing</b><span class="who">lender</span><p>DSCR of 1.30 with P50 and 1.15 with P90; the smaller loan is chosen: 118 million.</p></li>
<li><b>Contracts</b><span class="who">lawyers</span><p>Turnkey builder with a penalty for delay; maintenance for 15 years; pledge over the shares and accounts of the project company.</p></li>
<li><b>Direct agreement</b><p>If the sponsor fails, the lender may step into its place, so that the turbines keep turning.</p></li>
<li><b>Syndication</b><span class="who">bank</span><p>70 million sold to two insurers, with a fixed rate and a term of 17 years.</p></li>
<li><b>Fourth year</b><p>Weak wind: DSCR 1.12. Dividends are locked up for a year, the loan is paid.</p></li>
<li><b>End</b><p>Loan repaid by year 14; the last year of the contract and the free-market years belong to the owners.</p></li>
</ol>`],
    ],
    deals: {
      life: { type: 'cf', n: 6, ticks: ['Year 0', '1', '2', '3', '5', '10', '30'], rowH: 78, left: 150, right: 60, aria: 'Cash flows of greenfield and brownfield investments', rows: [{ name: 'Greenfield', sub: 'built from zero', flows: [{ t: 0, v: -3, text: '−33', color: 'c2' }, { t: 1, v: -3, text: '−33', color: 'c2' }, { t: 2, v: -3, text: '−33', color: 'c2' }, { t: 3, v: 0.8, text: '+4', color: 'c3' }, { t: 4, v: 1.6, text: '+9', color: 'c3' }, { t: 5, v: 2, text: '+11', color: 'c3' }, { t: 6, v: 2.8, text: '+17', color: 'c3' }] }, { name: 'Brownfield', sub: 'bought in operation', flows: [{ t: 4, v: -4, text: '−150', color: 'c2' }, { t: 5, v: 2, text: '+11', color: 'c3' }, { t: 6, v: 2.8, text: '+17', color: 'c3' }] }], caption: 'Schematic cash flows. The builder pays earlier and gets more at the end if everything succeeds; the buyer of the finished road receives income from the first year.' },
      spv: { w: 740, h: 310, aria: 'Project company and its partners', nodes: { V: { x: 370, y: 140, label: 'Project company', sub: 'only this one asset', kind: 'me', w: 150 }, U: { x: 370, y: 38, label: 'State or users', sub: 'fee, toll', kind: 'mkt', w: 160 }, L: { x: 90, y: 140, label: 'Lenders', sub: 'first claim on cash', kind: 'bank', w: 140 }, S: { x: 650, y: 140, label: 'Sponsors', sub: 'equity, last claim', kind: 'bank', w: 140 }, R: { x: 370, y: 242, label: 'Reserve account', sub: 'half a year of debt service', kind: 'mkt', w: 200 } }, edges: [{ from: 'U', to: 'V', label: 'revenue', color: 'c3' }, { from: 'V', to: 'L', label: '1. debt service', color: 'c1' }, { from: 'V', to: 'R', label: '2. filling up', color: 'c4' }, { from: 'V', to: 'S', label: '3. the rest', color: 'c2' }], caption: 'The numbers show the order of payment. Below a certain coverage the third stream is stopped.' },
    },
    viz: { model: vizModel, rab: vizRAB, life: vizLife, style: vizStyle, size: vizSize, lock: vizLock, el: vizEL, match: vizMatch, barg: vizBarg },
    qa: [
      ['Would you recommend infrastructure equity or infrastructure debt to an insurer?', 'For long liabilities fixed in nominal terms rather debt: long maturity, predictable cash flow, high recovery and usually lower capital requirement. For inflation-linked liabilities and a long horizon, equity is also suitable, because its income is often indexed, but its valuation, political and liquidity risk is greater. The type of liability therefore decides.', ['nature of the liability', 'recovery', 'inflation link', 'risks of equity']],
      ['Compare greenfield and brownfield infrastructure.', 'Greenfield has not been built yet: construction, permitting and demand risk, no income at first, higher expected return. Brownfield operates, has a history and current income, with lower risk and return. The first suits investors looking for growth and able to wait, the second those seeking income.', ['construction and demand risk', 'history', 'income vs growth']],
      ['Rank the revenue models by risk, and explain how this appears in the required DSCR.', 'Availability payment (state bears demand) is the least risky, followed by regulated tariffs, long-term contracts, traffic-based and finally merchant income. The more uncertain the cash flow, the larger the cushion lenders require, that is, a higher DSCR, which means less debt for the same cash flow.', ['who bears demand', 'order', 'larger cushion, less debt']],
      ['What is the obsolescing bargain, and how can one protect oneself?', 'Before construction the state needs capital, so it offers good terms; after it, the investor’s money is sunk in an immovable asset, so the state can renegotiate or change the rules. Protection: international investment treaties and arbitration, political risk insurance, development banks as co-lenders, local partners, moderate returns that are politically tolerable, and diversification among countries.', ['bargaining power shifts', 'immovable asset', 'protection']],
      ['Why is recovery on infrastructure loans higher than on corporate loans?', 'The asset is essential and continues to operate even in default, so it produces cash flow; its competition is limited. The loan is secured by the shares and contracts of a separate project company, reserve accounts and lock-up provide early warning, and lenders may step in before value is destroyed. Stable tariffs also allow restructuring over a longer term.', ['essential, continues to operate', 'early intervention', 'ring-fenced']],
    ],
    probs: [
      ['Sizing of a loan', 'CFADS 20 million a year, required DSCR 1.35, rate 7%, 18 years, equal instalments. Loan? What if DSCR of 1.20 is enough?', [
        ['Debt service', T`$$20/1.35 = 14.81$$`],
        ['Loan', T`$$14.81\cdot\frac{1 - 1.07^{-18}}{0.07} = 14.81\cdot 10.059 = 149.0$$`],
        ['With 1.20', T`$$16.67\cdot 10.059 = 167.7$$`],
        ['Lesson', '12.5% more debt because of a single number.']]],
      ['Regulated revenue', 'RAB 600, allowed nominal return 5.5%, depreciation 25, operating cost 18. Allowed revenue? If RAB is indexed by 3% inflation and the allowed real return is 3%, what will the return part be next year?', [
        ['Revenue', T`$$33 + 25 + 18 = 76$$`],
        ['Indexed base', T`$$600\cdot 1.03 = 618$$`],
        ['Return part', T`$$618\cdot 3\% = 18.5$$`],
        ['Note', 'It is lower at first than the nominal 33, but the base itself has grown by 18: the two together are 36.5.']]],
      ['Expected loss', 'Five-year default probability is 0.7% for a resilient project and 5.4% for a non-resilient one; recovery is 70%. Expected loss for five years and per year? The spread is 1.6% and 2.2% a year.', [
        ['Resilient', T`$$0.7\%\cdot 30\% = 0.21\%\ \Rightarrow\ 0.04\%\text{ a year}$$`],
        ['Non-resilient', T`$$5.4\%\cdot 30\% = 1.62\%\ \Rightarrow\ 0.32\%\text{ a year}$$`],
        ['Remaining', T`$$1.6 - 0.04 = 1.56\%;\qquad 2.2 - 0.32 = 1.88\%$$`]]],
      ['Buffer', 'CFADS 26, debt service 20, lock-up below 1.15, default below 1.05. By how much may cash flow fall until lock-up, until default, and until the first missed payment (without reserve)?', [
        ['DSCR now', T`$$26/20 = 1.30$$`],
        ['Lock-up', T`$$1 - 1.15/1.30 = 11.5\%$$`],
        ['Default covenant', T`$$1 - 1.05/1.30 = 19.2\%$$`],
        ['Missed payment', T`$$1 - 1/1.30 = 23.1\%$$`]]],
      ['Political risk', 'A plant would bring 12 a year forever, required return 8%. It is expected that from year 6 onwards the tariff will be reduced by 30%. Value with and without the cut?', [
        ['Without', T`$$12/0.08 = 150$$`],
        ['Lost part from year 6', T`$$\frac{3.6/0.08}{1.08^5} = \frac{45}{1.469} = 30.6$$`],
        ['With the cut', T`$$150 - 30.6 = 119.4$$`],
        ['Decision', 'If construction costs 130, it is built only when the promise is credible.']]],
    ],
    mcq: [
      ['Which revenue model exposes the investor least to demand?', ['availability payment', 'toll', 'merchant price', 'fee per passenger'], 0, 'The state pays for being ready for use, whether many or few use it. Tolls and market prices depend on demand.'],
      ['CFADS 30, interest 12, principal 8. DSCR:', ['1.50', '2.50', '3.75', '0.67'], 0, '30 / 20.'],
      ['If lenders raise the required DSCR, with unchanged cash flow the loan:', ['becomes smaller', 'becomes larger', 'does not change', 'gets a longer term'], 0, 'Loan capacity is cash flow divided by DSCR. A larger safety margin leaves less for interest and repayment.'],
      ['Non-recourse means that:', ['lenders are paid only from the project, not from other assets of its owners', 'the loan cannot be prepaid', 'the state guarantees the loan', 'the loan is unsecured'], 0, 'If the project fails, lenders cannot reach the sponsors’ other assets. Therefore they examine contracts particularly thoroughly.'],
      ['During lock-up:', ['the loan is paid, dividends are retained', 'the loan is not paid', 'the owners must repay the entire loan', 'the state takes over the project'], 0, 'The loan is served, but the ratio is too low for payments to owners. This is an early warning, not a default.'],
      ['Which one is a core infrastructure investment?', ['a regulated electricity grid', 'a merchant power plant', 'a greenfield mine railway', 'a start-up charging network'], 0, 'It has a monopoly, regulated income and long experience. The other three bear price, construction or market risk.'],
      ['A greenfield project compared with a brownfield one typically has:', ['later income and higher expected return', 'earlier income and lower risk', 'no construction risk', 'a longer operating history'], 0, 'It must first be built and find users. This risk is rewarded.'],
      ['RAB 400, allowed return 6%, depreciation 16, operating cost 10. Allowed revenue:', ['50', '24', '40', '26'], 0, '24 + 16 + 10.'],
      ['After completion a government demands a lower tariff from a foreign investor. This is an example of:', ['the obsolescing bargain', 'ramp-up risk', 'a lock-up', 'the liquidity premium'], 0, 'Before construction the investor has the choice, afterwards the money is in the ground and bargaining power passes to the state.'],
      ['Recovery on senior secured infrastructure loans, compared with corporate ones, was historically:', ['higher', 'lower', 'the same', 'zero'], 0, 'The assets are essential and continue to be needed in a restructuring, and contracts provide security.'],
      ['The low reported volatility of unlisted infrastructure funds is partly due to:', ['appraisal-based smoothing', 'daily trading', 'higher leverage', 'foreign exchange hedging'], 0, 'Appraisers change values only slowly. The economic fluctuation is greater than the reported one.'],
      ['For a pension fund with inflation-indexed liabilities which one is the most natural match?', ['infrastructure with inflation-linked income', 'nominal fixed-rate infrastructure loan', 'short-term commercial paper', 'merchant power plant with high debt'], 0, 'Income rises along with the obligations. With nominal income the gap would widen if inflation rises.'],
    ],
    sum: {
      formulas: [['coverage', T`$DSCR = CFADS/(\text{interest} + \text{principal})$`, ''], ['size of the loan', T`$\frac{CFADS}{DSCR}\cdot\frac{1 - (1+r)^{-n}}{r}$`, 'equal instalments'], ['allowed revenue', T`$RAB\cdot r_a + \text{depreciation} + \text{cost}$`, ''], ['buffer', T`$1 - 1/DSCR$`, 'fall until coverage is 1'], ['expected loss', T`$PD\cdot(1 - RR)$`, '']],
      mistakes: [['Infrastructure is always bond-like.', 'The revenue model decides.'], ['High DSCR is good for the owner.', 'It is good for the lender: it means less leverage.'], ['Technical default = loss.', 'It is a right to intervene.'], ['Inflation-linked on paper is enough.', 'Tariffs may be frozen.']],
      terms: [['P50, P90', 'output exceeded with 50% or 90% probability'], ['step-in right', 'the lender may take over the project'], ['stranded asset', 'loses its value before the end of its life'], ['power purchase agreement', 'long-term sale of electricity'], ['turnkey contract', 'finished delivery at a fixed price'], ['ring-fencing', 'legal separation of the project']],
      goals: [['Defensive features, revenue models', '<a href="#nf-what">Part 1</a>, T3, P2'], ['Life cycle, styles', '<a href="#nf-life">Part 2</a>, T2'], ['Project finance', '<a href="#nf-fin">Part 3</a>, P1, P4'], ['Infrastructure debt, political risk', '<a href="#nf-debt">Part 4</a>, T1, T4–T5, P3, P5']],
      note: 'Separate new chapter: infrastructure is extended in the 2027 CAIA Level I curriculum. The official 2027 objectives were not available to us, so the content is based on the 2026 objectives, public sources and general literature. Previous: <a href="#/caia1ra/property">Real Estate Equity</a>. Next: <a href="#/caia1hf/industry">Structure of the Hedge Fund Industry</a>.',
    },
    defs: { D: ['Debt service coverage ratio', ''], C: ['Cash flow available for debt service', ''], L: ['Size of the loan', ''], r: ['Interest rate of the loan', ''], n: ['Term in years', ''], RAB: ['Regulated asset base', ''], ra: ['Allowed return', ''], PD: ['Probability of default', ''], RR: ['Recovery rate', ''] },
    symbols: [['DSCR', 'D'], ['CFADS', 'C'], ['L', 'L'], ['r', 'r'], ['n', 'n'], ['RAB', 'RAB'], ['r_a', 'ra'], ['PD', 'PD'], ['RR', 'RR']],
    terms: [['ramp-up', 'Initial period in which use reaches its normal level.'], ['Merchant', 'merchant', 'Selling at the current market price, without a contract.'], ['waterfall', 'Order in which cash is distributed.'], ['Syndication', 'syndication', 'Distribution of a loan among several lenders.'], ['duration', 'Sensitivity of value to a change in rates, in years.'], ['Recovery', 'recovery', 'Part of the claim obtained after default.']],
  });
})();
