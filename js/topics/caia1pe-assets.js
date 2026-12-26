/* CAIA Level I · Private Equity · Private Equity Assets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, mean, sdev, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  const vizType = root => caseLab(root, 'Venture, growth or buyout?', 'Watch the revenue, the control and the debt.', [
    ['Three engineers with a prototype; no revenue; 2 million for product development.', 0, '', 'Seed stage of venture capital.'],
    ['Company with a revenue of 45 million growing by 40% a year; 30 million for a 20% stake, no loan.', 1, '', 'Proven model, minority stake, no debt.'],
    ['A packaging manufacturer with stable cash flow; 100% purchased, 60% from loans.', 2, '', 'Mature company, control, leverage.'],
    ['A listed retail chain is delisted by its new owner and its management.', 2, '', 'Public-to-private, management buyout.'],
    ['First clinical trial of a drug company, financed in phases.', 0, '', 'Technological risk, no revenue.'],
    ['Preferred shares with redemption rights in a software company that will soon go public.', 1, '', 'Redemption rights and protective provisions are typical of growth equity.'],
  ], ['Venture capital', 'Growth equity', 'Buyout']);

  function vizVC(root) {
    const f = frame(root, 'Value of a venture from its exit', 'Projected exit value = EBITDA × multiple, discounted at a very high required return.');
    const e = slider(f.ctr, { label: 'EBITDA at exit (million)', min: 5, max: 80, step: 1, value: 30, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'EBITDA multiple', min: 4, max: 15, step: 0.5, value: 9, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Required return (IRR)', min: 0.15, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years until exit', min: 2, max: 10, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const V = e.value * m.value, v = y => V / (1 + y) ** t.value, X = linspace(0.1, 0.9, 60), q = (1.15 / (1 + r.value)) ** t.value;
      draw(f.plot, { height: 210, x: { domain: [0.1, 0.9], label: 'Required return', format: p0 }, y: { domain: [0, v(0.1) * 1.05], label: 'Present value (million)', format: n0 }, series: [{ type: 'line', data: X.map(y => [y, v(y)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, v(r.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Exit value: <b>${n0(V)} million</b></span><span>Present value: <b>${n1(v(r.value))} million</b></span><span>Success probability implied by a true cost of capital of 15%: <b>${p0(q)}</b></span>`;
      explain(f.calc, [
        ['Exit value:', T`${e.value}\cdot ${F(m.value, 1)} = ${F(V, 0)}`],
        ['Present value:', T`\frac{${F(V, 0)}}{(1 + ${F(r.value, 2)})^{${t.value}}} = ${F(v(r.value), 1)}`],
        ['The projected value is that of <b>success</b>. The high rate replaces the probability of failure:', T`\left(\frac{1.15}{1 + ${F(r.value, 2)}}\right)^{${t.value}} = ${P(q, 0)}`],
        ['The venture capitalist still has to deduct debts, later dilution and own costs before deciding on the size of the stake.', null],
      ]);
    }
    upd();
  }

  function vizComp(root) {
    const f = frame(root, 'Venture capital as an option on an option', 'Four stages: 0.5, 3, 10 and 30 million. After each stage we continue only if the milestone has been reached. On success the stake is worth 300 million.');
    const q = slider(f.ctr, { label: 'Chance of passing a stage', min: 0.2, max: 0.95, step: 0.05, value: 0.5, format: p0 }, upd);
    const V = slider(f.ctr, { label: 'Value on success (million)', min: 50, max: 1000, step: 10, value: 300, format: n0 }, upd);
    function upd() {
      const I = [0.5, 3, 10, 30], p = q.value, st = I.map((x, k) => p ** k), exp = I.reduce((s, x, k) => s + x * p ** k, 0), g = p ** 4 * V.value, A = p ** 4 * V.value - 43.5;
      f.plot.innerHTML = table(['Stage', 'Investment', 'Chance of getting there', 'Expected spending'], ['Angel', 'Seed', 'Early stage', 'Expansion'].map((s, k) => [s, n1(I[k]), p0(st[k]), n2(I[k] * st[k])])) + bars([['Staged', g - exp, C3], ['All at once', A, C2]].map(([a, v, c]) => ({ label: a, ...mid(v, 0.8), color: c, text: s1(v) })));
      f.out.innerHTML = `<span>Staged: <b>${s1(g - exp)} million</b></span><span>If everything were paid in advance: <b>${s1(A)}</b></span><span>Value of waiting: <b>${n1(g - exp - A)}</b></span>`;
      explain(f.calc, [
        ['Expected value of success:', T`${F(p, 2)}^4\cdot ${V.value} = ${F(g, 2)}`],
        ['Expected spending with stages:', T`0.5 + ${F(p, 2)}\cdot 3 + ${F(p * p, 3)}\cdot 10 + ${F(p ** 3, 3)}\cdot 30 = ${F(exp, 2)}`],
        ['Difference:', T`${F(g, 2)} - ${F(exp, 2)} = ${F(g - exp, 2)}\quad\text{instead of}\quad ${F(A, 2)}`],
        ['Each investment buys an option on the next one: the price is the present amount, the strike price is the next one. (Discounting is ignored.)', null],
      ]);
    }
    upd();
  }

  function vizJ(root) {
    const f = frame(root, 'The J-curve of a start-up', 'Yearly cash flow: development first, then revenue. Accounting shows a loss even if value is growing.');
    const b = slider(f.ctr, { label: 'Yearly cash burn at first (million)', min: 1, max: 15, step: 0.5, value: 5, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Years until break-even', min: 1, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Yearly improvement after that (million)', min: 0.5, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      let c = 0; const D = [[0, 0]], A = []; for (let y = 1; y <= 12; y++) { const x = y <= t.value ? -b.value * (1 - 0.5 * ((y - 1) / t.value)) : g.value * (y - t.value); c += x; A.push(x); D.push([y, c]); }
      const lo = Math.min(...D.map(d => d[1])), hi = Math.max(...D.map(d => d[1]), 5), k = D.find(d => d[0] > 0 && d[1] >= 0), at = D.find(d => d[1] === lo)[0];
      draw(f.plot, { height: 220, x: { domain: [0, 12], label: 'Year', format: n0 }, y: { domain: [lo * 1.2 - 1, hi * 1.05], label: 'Cumulative cash flow (million)', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: [[at, lo]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Deepest point: <b>${n1(lo)} million</b> in year ${at}</span><span>Recovered: <b>${k ? 'year ' + k[0] : 'not within 12 years'}</b></span>`;
      explain(f.calc, [
        ['First year:', T`-${F(b.value, 1)}`],
        ['Total capital needed until the turning point:', T`${A.slice(0, at).map(x => F(x, 1)).join(' ').replace(/ -/g, ' - ')} = ${F(lo, 1)}`],
        ['<b>Burn rate</b> shows how long the money lasts: 10 million of cash at this pace is enough for ' + n1(10 / b.value) + ' years. New rounds must be arranged before that, preferably after reaching a milestone.', null],
      ]);
    }
    upd();
  }

  function vizRed(root) {
    const f = frame(root, 'Redemption right of a growth investor', '40 million invested for 25% of the company. After five years the investor may demand the largest of three amounts.');
    const r = slider(f.ctr, { label: 'Preferred return a year', min: 0, max: 0.15, step: 0.01, value: 0.08, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Multiple of the original price', min: 1, max: 3, step: 0.1, value: 1.5, format: v => n1(v) + '×' }, upd);
    const V = slider(f.ctr, { label: 'Value of the company’s equity (million)', min: 0, max: 600, step: 10, value: 200, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Money the company can really raise', min: 0, max: 150, step: 5, value: 45, format: n0 }, upd);
    function upd() {
      const A = [40 * (1 + r.value) ** 5, 40 * m.value, 0.25 * V.value], X = Math.max(...A), g = Math.min(X, c.value);
      f.plot.innerHTML = bars([['Price + preferred return', A[0], C1], ['Multiple', A[1], C4], ['Market value of 25%', A[2], C5], ['Redemption value', X, C3], ['Actually payable', g, C2]].map(([a, v, k]) => ({ label: a, off: 0, w: Math.min(100, v / 1.5), color: k, text: n1(v) })));
      f.out.innerHTML = `<span>Claim: <b>${n1(X)} million</b></span><span>${g < X - 0.05 ? `The company cannot pay <b>${n1(X - g)}</b>: remedies follow` : 'The company can pay'}</span>`;
      explain(f.calc, [
        ['The three amounts:', T`40\cdot ${F(1 + r.value, 2)}^5 = ${F(A[0], 1)},\quad 40\cdot ${F(m.value, 1)} = ${F(A[1], 1)},\quad 25\%\cdot ${V.value} = ${F(A[2], 1)}`],
        ['Redemption value:', T`\max(\dots) = ${F(X, 1)}`],
        ['The right is worth only as much as the company is able to pay. In case of default the contract may give the investor the majority of the board (<b>springing board</b>), or enforce the sale of the company (<b>forced sale</b>).', null],
      ]);
    }
    upd();
  }

  function vizLBO(root) {
    const f = frame(root, 'A simplified leveraged buyout', 'Purchase price 800 million. All free cash flow (after interest) repays the loan; we sell at the end.');
    const D = slider(f.ctr, { label: 'Loan / purchase price', min: 0, max: 0.9, step: 0.05, value: 0.7, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Yearly cash flow before interest (million)', min: 40, max: 160, step: 5, value: 100, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0.03, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Selling price (million)', min: 300, max: 1500, step: 25, value: 900, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 3, max: 10, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      let d = 800 * D.value; const E = 800 - d, S = [[0, d]], cash = []; let acc = 0;
      for (let t = 1; t <= n.value; t++) { const a = c.value - d * r.value, pay = Math.min(Math.max(a, 0), d); acc += Math.max(a - pay, 0); d = a >= 0 ? d - pay : d - a; S.push([t, d]); }
      const V = Math.max(x.value - d, 0) + acc, I = V > 0 ? (V / E) ** (1 / n.value) - 1 : -1, U = ((x.value + c.value * n.value) / 800) ** (1 / n.value) - 1;
      draw(f.plot, { height: 200, x: { domain: [0, n.value], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...S.map(q => q[1]), 100) * 1.1], label: 'Remaining loan (million)', format: n0 }, series: [{ type: 'line', data: S, color: C2, width: 3 }, { type: 'points', data: S, color: C2, r: 4 }] });
      f.out.innerHTML = `<span>Equity in: <b>${n0(E)}</b>, out: <b>${n0(V)}</b></span><span>Yearly return: <b>${I <= -1 ? 'total loss' : h1(I)}</b></span><span>Without a loan: ${h1(U)}</span>`;
      explain(f.calc, [
        ['Own capital:', T`800 - ${F(800 * D.value, 0)} = ${F(E, 0)}`],
        ['Repayment in the first year:', T`${c.value} - ${P(r.value, 1)}\cdot ${F(800 * D.value, 0)} = ${F(c.value - r.value * 800 * D.value, 1)}`],
        ['Equity at the end (sale − remaining loan + cash left over):', T`${x.value} - ${F(d, 0)} + ${F(acc, 0)}${x.value < d ? T`\ \to\ ` : ' = '}${F(V, 0)}`],
        ['Yearly return:', V > 0 ? T`\left(\frac{${F(V, 0)}}{${F(E, 0)}}\right)^{1/${n.value}} - 1 = ${P(I, 1)}` : T`-100\%`],
        ['Cash flows remaining after repayment are collected without interest, as are those without a loan: a simplification. Leverage helps as long as the company earns more than the interest.', null],
      ]);
    }
    upd();
  }

  const vizBuy = root => caseLab(root, 'Which kind of buyout?', '', [
    ['The present managers buy the company with a loan and a fund.', 0, '', 'Management buyout (MBO): danger of conflict of interest.'],
    ['An outside team buys, the old managers leave.', 1, '', 'Management buy-in (MBI).'],
    ['One private equity fund sells the company to another.', 2, '', 'Secondary buyout (SBO), buyout-to-buyout.'],
    ['A fund merges a veterinary practice with 60 others purchased later.', 3, '', 'Synergy, higher multiple for a larger company.'],
    ['A subsidiary neglected by its conglomerate gets a free hand.', 4, '', 'An unwanted division unleashed.'],
    ['A company near bankruptcy gets new capital at a discount and a new strategy.', 5, '', 'Turnaround.'],
  ], ['MBO', 'MBI', 'Secondary buyout', 'Buy-and-build', 'Entrepreneurship stimulator', 'Turnaround']);

  function vizGrow(root) {
    const f = frame(root, 'Growth equity valued from revenue', 'Exit value = revenue × multiple, discounted at the required return.');
    const s = slider(f.ctr, { label: 'Present revenue (million)', min: 10, max: 150, step: 5, value: 50, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth', min: 0, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'EV / revenue at exit', min: 1, max: 10, step: 0.25, value: 4, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const R = s.value * (1 + g.value) ** 4, V = R * m.value, v = V / (1 + r.value) ** 4;
      f.plot.innerHTML = table(['Multiple ↓ / growth →', ...[-0.1, 0, 0.1].map(d => p0(Math.max(g.value + d, 0)))], [-1, 0, 1].map(d => ['<b>' + n2(Math.max(m.value + d, 0.25)) + '</b>', ...[-0.1, 0, 0.1].map(q => n0(s.value * (1 + Math.max(g.value + q, 0)) ** 4 * Math.max(m.value + d, 0.25) / (1 + r.value) ** 4))]), [1]);
      f.out.innerHTML = `<span>Revenue in year 4: <b>${n1(R)} million</b></span><span>Present value of the enterprise: <b>${n0(v)} million</b></span>`;
      explain(f.calc, [
        ['Revenue at exit:', T`${s.value}\cdot ${F(1 + g.value, 2)}^4 = ${F(R, 1)}`],
        ['Exit value:', T`${F(R, 1)}\cdot ${F(m.value, 2)} = ${F(V, 0)}`],
        ['Present value:', T`\frac{${F(V, 0)}}{${F(1 + r.value, 2)}^4} = ${F(v, 0)}`],
        ['Revenue is used because profit is still small or distorted by growth. The table shows how sensitive the result is to the two estimates.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1pe/assets', level: 'C1',
    kicker: 'CAIA Level I · Private Equity',
    title: 'Private Equity Assets',
    lead: 'From the idea in a garage to a listed company bought back with a loan: private equity accompanies the whole life of companies. We learn the three main types (venture capital, growth equity, buyout), how each is valued, and what makes their payoff similar to an option.',
    tex: T`V_0 = \frac{\htmlClass{c-beta}{EBITDA_T\cdot \text{multiple}}}{\htmlClass{c-prem}{(1 + IRR)^T}}`,
    legend: [['c-beta', 'projected exit value'], ['c-prem', 'very high required return']],
    story: [
      ['pa-map', '<path d="M8 54 C30 54 34 44 48 34 S78 10 114 10" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="26" cy="51" r="6" fill="var(--hero-accent)"/><circle cx="58" cy="26" r="6" fill="var(--hero-accent)"/><circle cx="96" cy="11" r="6" fill="var(--hero-accent)"/>', 'The map', 'Terms and three stages of life'],
      ['pa-vc', '<path d="M8 48 H60 L112 6" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 58 H112" stroke="currentColor" stroke-width="3"/>', 'Venture capital', 'Stages, J-curve, compound option'],
      ['pa-gr', '<path d="M14 58 V44 M38 58 V34 M62 58 V22 M86 58 V10" stroke="currentColor" stroke-width="12"/><path d="M8 40 L92 4" stroke="var(--hero-accent)" stroke-width="4"/>', 'Growth equity', 'Protection for a minority'],
      ['pa-lbo', '<rect x="20" y="6" width="80" height="38" fill="currentColor"/><rect x="20" y="46" width="80" height="12" fill="var(--hero-accent)"/>', 'Buyouts', 'Leverage, value creation, exits'],
    ],
    secs: [
      ['pa-theory', 'Theory', 'Theory: ownership without a stock exchange', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Private equity</b><p>Ownership stake in companies not listed on an exchange.</p></div>
<div><b>Venture capital (VC)</b><p>Early financing of young companies with high potential.</p></div>
<div><b>Growth equity</b><p>Minority capital for expansion of a proven business.</p></div>
<div><b>Buyout</b><p>Purchase of a whole company, continuing to operate it independently.</p></div>
<div><b>LBO</b><p>Leveraged buyout: mostly with loans, secured by the company itself.</p></div>
<div><b>Mezzanine</b><p>Subordinated loan with a share in the profit.</p></div>
<div><b>Exit</b><p>How the investor gets back the money: IPO, sale.</p></div>
<div><b>Enterprise value</b><p>Value of equity and net debt together.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1946 General Georges Doriot, a professor at Harvard, founded the first venture capital firm open to outside investors, the American Research and Development Corporation. In 1957 it bought 70% of a company started by two engineers, Digital Equipment, for 70,000 dollars. When Digital went public the stake was worth several hundred times as much, and provided the majority of the firm’s total profit over a quarter of a century. The basic pattern of the industry was visible at once: one investment out of a hundred carries the rest. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Venture capital plants seeds: most do not sprout, one becomes a giant tree. Growth equity waters a young tree already bearing fruit. The buyout purchases an overgrown orchard on credit, prunes it, and sells it. <b>All three create value by ownership that is active, patient and concentrated; but the risk is technological in the first, one of execution in the second, and financial in the third.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. There will be an exit.</b> Every valuation starts from an exit value, though its time and price depend on markets.</p>
<p><b>2. The owner can add something.</b> Knowledge, contacts, discipline; otherwise only leverage remains.</p>
<p><b>3. Multiples are comparable.</b> They come from listed or earlier transactions, which may be expensive or cheap.</p>
<p><b>4. The interests of managers and owners can be aligned.</b> Mainly through their own stake.</p>
</div>`],
      ['pa-map', 'The map', 'The map of private equity', T`
<deal life>
<viz type>
<table class="t"><tr><th></th><th>Venture capital</th><th>Growth equity</th><th>Buyout</th></tr>
<tr><td>Company</td><td>new, no or small revenue</td><td>proven model, growing revenue</td><td>mature, stable cash flow</td></tr>
<tr><td>Control</td><td>team approach, active help</td><td>minority, no change of control</td><td>buyer has control</td></tr>
<tr><td>Debt</td><td>none</td><td>little or none</td><td>a lot</td></tr>
<tr><td>Source of value</td><td>launching the product</td><td>growing revenue</td><td>higher profit, repaying debt</td></tr>
<tr><td>Typical target</td><td>10–20×</td><td>3–7×</td><td>2–3×</td></tr>
<tr><td>Losses</td><td>most investments</td><td>some</td><td>few</td></tr></table>
<p><b>Related debt-like investments</b> (detailed in private credit): <b>mezzanine debt</b> with an equity kicker, <b>distressed debt</b>, <b>leveraged loans</b>. Though legally debts, their risk can be similar to equity.</p>
<p><b>Merchant banking:</b> a bank buys stakes in non-financial companies on its own account. The aim is not only profit: underwriting, lending and advisory fees follow.</p>`],
      ['pa-vc', 'Venture capital', 'Venture capital', T`
<table class="t"><tr><th>Stage</th><th>What happens?</th><th>Typical amount</th></tr>
<tr><td>Angel</td><td>idea, business plan; family, friends, wealthy individuals</td><td>50–500 thousand</td></tr>
<tr><td>Seed</td><td>prototype, testing (beta test)</td><td>1–5 million</td></tr>
<tr><td>Early stage (first, start-up)</td><td>production, first marketing, on the way to break-even</td><td>above 2 million</td></tr>
<tr><td>Later stage, expansion</td><td>growing sales, but money tied up in receivables and stocks</td><td>5–25 million</td></tr>
<tr><td>Mezzanine (pre-IPO)</td><td>bridge to the exit; early investors may be paid out</td><td>varying</td></tr></table>
<viz j>
<viz comp>
<div class="fgrid"><div class="fcard"><span class="flabel">Value from profit (VC)</span>$$V_0 = \frac{EBITDA_T\cdot M_E}{(1 + IRR)^T}$$</div><div class="fcard"><span class="flabel">Value from revenue (growth)</span>$$V_0 = \frac{Rev_T\cdot M_R}{(1 + IRR)^T}$$</div></div>
<viz vc>
<p><b>Security:</b> mostly <b>convertible preferred stock</b>: priority downwards, conversion upwards. <b>Business plan:</b> market, product, intellectual property, team, operations, finances, exit plan. <b>Prudent person rule:</b> since the 1979 clarification in the US, investments of pension funds have been judged as parts of the whole portfolio, not one by one; this opened the way for institutional money.</p>
<p>Rounds, dilution, preference: <a href="#/caia1pe/venture">Venture and Growth Capital</a>.</p>`],
      ['pa-gr', 'Growth equity', 'Growth equity', T`
<p>Last financing before an IPO or a sale. The investor has a minority stake, therefore it needs contractual protection:</p>
<ul><li><b>Protective provisions:</b> consent is needed for new capital, large assets, accounting policy, key people.</li>
<li><b>Redemption right:</b> the company must buy back the stake if triggered by <i>time</i> (typically after 5 years), <i>performance</i> or <i>violation of covenants</i>.</li></ul>
<viz red>
<viz grow>
<h3>Trends</h3>
<p><b>Winner-take-all markets:</b> a slight advantage in quality or time may bring almost the whole market; <b>unicorns</b> are private companies worth more than a billion. Consequence: more, smaller investments, or only the best managers. <b>Longer time to exit</b> and <b>fewer listed companies</b> (mergers, buyouts, fewer IPOs, cost of being public): a larger share of growth takes place in private ownership.</p>`],
      ['pa-lbo', 'Buyouts', 'Buyouts', T`
<deal lbo>
<viz lbo>
<viz buy>
<p><b>Five categories of value creation:</b> efficiency · entrepreneurship stimulator · “overstuffed” conglomerate cut up · buy-and-build · turnaround.</p>
<table class="t"><tr><th>Exit</th><th>Note</th></tr>
<tr><td>Sale to a strategic buyer</td><td>the most common; synergy may be paid for</td></tr>
<tr><td>IPO</td><td>depends on market mood, gradual</td></tr>
<tr><td>Another LBO</td><td>the present owners leverage it again</td></tr>
<tr><td>Refinancing</td><td>new loan, dividend; the company stays</td></tr>
<tr><td>Buyout-to-buyout</td><td>sale to another fund; more and more common</td></tr></table>
<h3>Conflicts of interest</h3>
<ul><li><b>MBO:</b> managers know the company best, and now they are on the buyer’s side: are they telling shareholders its true value? Independent directors and valuations are needed.</li>
<li><b>MBI and golden parachutes:</b> a generous severance package may make managers accept a poor offer; its absence may make them resist a good one.</li></ul>
<p><b>Effect on public companies:</b> the threat of a buyout disciplines managers, and good governance may remain after the return to the exchange. Buyouts are cyclical: they depend on credit spreads. The market has become more efficient: companies are sold in auctions, and bargains are rare.</p>
<p>See also: <a href="#/caia1hf/event">Event-Driven Hedge Funds</a> (activists), <a href="#/caia1pe/buyout">Buyouts: fees, long holds, value creation</a>.</p>`],
      ['pa-prac', 'In practice', 'How is it done in practice? A buyout from idea to closing', T`
<ol class="steps">
<li><b>Idea</b><span class="who">associate</span><p>A family company producing laboratory equipment; EBITDA 18 million, no debt; the founder is 67.</p></li>
<li><b>Auction</b><span class="who">seller’s bank</span><p>40 funds receive the information, 9 bid. Price: 9.5 × 18 = 171 million.</p></li>
<li><b>Due diligence</b><span class="who">lawyers, accountants, consultants</span><p>EBITDA is only 16.5 without a one-off order: the price is reduced to 160.</p></li>
<li><b>Financing</b><span class="who">banks, credit fund</span><p>Senior loan 66, mezzanine 16, equity 78 (of which the managers 5).</p></li>
<li><b>First 100 days</b><p>New chief financial officer, price increase in two products, purchasing jointly with another portfolio company.</p></li>
<li><b>Years 2–4</b><span class="who">board</span><p>Two smaller competitors acquired at 6×. EBITDA: 29 million.</p></li>
<li><b>Watching covenants</b><p>Debt / EBITDA may not exceed 5.5; at worst it was 4.9.</p></li>
<li><b>Exit</b><p>Sold to a Swiss group for 10× = 290 million. After 70 million of debt, equity gets 220: 2.8× in five years, 23% a year.</p></li>
</ol>`],
    ],
    deals: {
      life: { w: 740, h: 160, aria: 'Life cycle of a company and its investors', nodes: { V: { x: 95, y: 65, label: 'Venture capital', sub: 'idea, product', kind: 'mkt', w: 150 }, G: { x: 345, y: 65, label: 'Growth equity', sub: 'expansion', kind: 'mkt', w: 140 }, E: { x: 625, y: 65, label: 'Exit', sub: 'IPO, sale or buyout', kind: 'me', w: 170 } }, edges: [{ from: 'V', to: 'G', label: 'revenue', color: 'c1' }, { from: 'G', to: 'E', label: 'profit', color: 'c3' }], caption: 'The buyout may be an exit for the venture capitalist, and a starting point for the next owner.' },
      lbo: { w: 740, h: 250, aria: 'Structure of a leveraged buyout', nodes: { P: { x: 110, y: 50, label: 'PE fund', sub: 'equity 10–50%', kind: 'mkt', w: 140 }, B: { x: 110, y: 185, label: 'Lenders', sub: 'senior, mezzanine', kind: 'bank', w: 160 }, C: { x: 385, y: 118, label: 'New company', sub: 'takes on the debt', kind: 'me', w: 160 }, S: { x: 645, y: 118, label: 'Old owners', kind: 'mkt', w: 140 } }, edges: [{ from: 'P', to: 'C', label: 'equity', color: 'c1' }, { from: 'B', to: 'C', label: 'loan', color: 'c4' }, { from: 'C', to: 'S', label: 'price', color: 'c2' }], caption: 'The loan is repaid from the cash flow of the acquired company; the fund is liable only with its equity.' },
    },
    viz: { type: vizType, j: vizJ, comp: vizComp, vc: vizVC, red: vizRed, grow: vizGrow, lbo: vizLBO, buy: vizBuy },
    qa: [
      ['Compare venture capital, growth equity and buyouts by control, leverage and source of value.', 'Venture capital finances young companies without significant revenue; investors work with the founders, there is no debt, and value is created by the successful launch of the product. Growth equity finances an already proven model through a minority stake, almost without debt; value comes from growth in revenue. In buyouts the investor acquires control of a mature company with substantial leverage; value comes from improving operations and repaying debt.', ['team vs minority vs control', 'no debt vs leverage', 'launch, growth, efficiency']],
      ['Why is venture capital regarded as a compound option?', 'Financing takes place in stages. At each stage the investor pays an amount, in return for which they obtain the right, but not the obligation, to finance the next stage once new information (a milestone) is known. So each investment is a call option on another option. The value comes from the possibility of abandoning weak projects cheaply, and it is increased by uncertainty.', ['stages', 'right, not obligation', 'milestones', 'abandonment']],
      ['Why do venture capitalists discount at rates of 40 to 70%?', 'The discounted amount is not an expected value but the value in case of success. The high rate contains the probability of failure, illiquidity, later dilution, and compensation for active help. The expected return of the portfolio is therefore much lower.', ['success scenario', 'failure', 'illiquidity', 'dilution']],
      ['Name the four main considerations of redemption rights in growth equity.', 'Triggers: time, performance or breach of covenants. Redemption value: usually the largest of the original price with a preferred return, a multiple of it, and market value. Sources of funds: what the company must do to raise the money. Remedies in case of default: for example taking over the majority of the board, or a forced sale.', ['trigger', 'value', 'source', 'remedies']],
      ['What conflicts of interest arise in management buyouts and buy-ins?', 'In an MBO, managers who owe a duty to shareholders buy from them, while having better information about the value of the company, so they are interested in a low price. In an MBI, outgoing managers may be influenced by their compensation: with a golden parachute they may support an unfavourable offer; without it they may obstruct a favourable one.', ['fiduciary duty', 'information advantage', 'golden parachute']],
    ],
    probs: [
      ['Valuing a venture', 'Projected EBITDA is 24 million in 5 years, multiple 8, required return 55%. Present value? By how much would it change with 7 years?', [
        ['Exit value', T`$$24\cdot 8 = 192$$`],
        ['5 years', T`$$192/1.55^5 = 21.5\text{ million}$$`],
        ['7 years', T`$$192/1.55^7 = 8.9\text{ million}$$`]]],
      ['Growth equity', 'Revenue 70 million, growing by 25% a year, exit in 4 years at an EV/revenue of 3, required return 28%. Value today?', [
        ['Revenue', T`$$70\cdot 1.25^4 = 170.9$$`],
        ['Exit', T`$$170.9\cdot 3 = 512.7$$`],
        ['Today', T`$$512.7/1.28^4 = 191.0\text{ million}$$`]]],
      ['LBO', 'Purchase at 500 million: 400 loan, 100 equity. After 6 years the loan is fully repaid. Cash flow in year 7 will be 66 million, growth 2%, discount rate 13%. Equity value and yearly return?', [
        ['Value in year 6', T`$$66/(0.13 - 0.02) = 600$$`],
        ['Return on equity', T`$$(600/100)^{1/6} - 1 = 34.8\%$$`],
        ['If cash flow of 66 belongs to year 6', T`$$66\cdot 1.02/0.11 = 612$$`]]],
      ['Staging', 'Three stages: 1, 4 and 15 million; probability of passing each is 40%; value on success 400 million. Expected net value with staging and without?', [
        ['Success', T`$$0.4^3\cdot 400 = 25.6$$`],
        ['Staged spending', T`$$1 + 0.4\cdot 4 + 0.16\cdot 15 = 5.0\ \Rightarrow\ +20.6$$`],
        ['Everything in advance', T`$$25.6 - 20 = +5.6$$`]]],
      ['Redemption', 'Investment 25 million, preferred return 9%, multiple 1.4, stake 15%, equity worth 210 million after 5 years. Redemption value?', [
        ['Preferred return', T`$$25\cdot 1.09^5 = 38.5$$`],
        ['Multiple', T`$$25\cdot 1.4 = 35.0$$`],
        ['Market value', T`$$15\%\cdot 210 = 31.5$$`],
        ['Maximum', T`$$38.5\text{ million}$$`]]],
    ],
    mcq: [
      ['Which one typically acquires control with a large amount of debt?', ['buyout', 'seed investment', 'growth equity', 'angel investment'], 0, 'Mature companies with stable cash flow can carry the debt that finances the purchase. Venture and growth investors mostly take minority stakes without much debt.'],
      ['The typical security of venture capital:', ['convertible preferred stock', 'senior secured loan', 'common shares on an exchange', 'treasury bill'], 0, 'It gives priority if the company is sold cheaply, and through conversion a share in the success.'],
      ['EBITDA in 4 years 10 million, multiple 7, required return 50%. Present value:', ['13.8 million', '70 million', '46.7 million', '9.2 million'], 0, '70/1.5⁴.'],
      ['The stage right before an IPO is called:', ['mezzanine (pre-IPO) financing', 'angel financing', 'seed financing', 'beta test'], 0, 'It bridges the last months before the offering. Seed and angel money comes at the very beginning.'],
      ['In the initial part of the J-curve:', ['reported results are negative', 'returns are the highest', 'exits take place', 'the company pays dividends'], 0, 'Fees and early write-downs come first, whereas gains only become visible on exit.'],
      ['A trigger for redemption that is not typical:', ['rise of the stock index', 'passage of time', 'failure to reach revenue targets', 'breach of covenants'], 0, 'Redemption rights depend on agreed dates or the company’s own results. The general market level has nothing to do with this.'],
      ['An outside management team leads the purchase and replaces the old one:', ['MBI', 'MBO', 'SBO', 'P2P only'], 0, 'Management buys in from outside. In an MBO the existing managers are the buyers.'],
      ['Which is the most common exit of LBO funds?', ['sale to a strategic buyer', 'IPO', 'refinancing', 'liquidation'], 0, 'A company of the same industry pays for synergies and takes over everything at once. IPOs depend on good markets.'],
      ['Buying several companies of an industry and merging them into the first:', ['buy-and-build', 'turnaround', 'split-off', 'merchant banking'], 0, 'The platform company grows through acquisitions, often at lower multiples than its own.'],
      ['Equity of 80 million becomes 320 million in 5 years. Yearly return:', ['32.0%', '60%', '300%', '25%'], 0, '4^(1/5) − 1.'],
      ['Merchant banking means:', ['banks buying stakes in non-financial companies', 'banks merging with banks', 'retail lending', 'trade finance only'], 0, 'The bank itself becomes a shareholder with its own money, instead of only lending or advising.'],
      ['What makes the staged financing of a start-up valuable?', ['the right to stop after new information', 'lower total investment on success', 'guaranteed return', 'tax advantage of debt'], 0, 'After every stage one knows more. Having to invest only if the news is good is a real option.'],
    ],
    sum: {
      formulas: [['VC value', T`$EBITDA_T\cdot M/(1+IRR)^T$`, 'success scenario'], ['growth value', T`$Rev_T\cdot M_R/(1+IRR)^T$`, ''], ['exit by growth model', T`$CF_{T+1}/(r-g)$`, 'cash flow of the next year!'], ['LBO return', T`$(E_T/E_0)^{1/T} - 1$`, 'no payments in between']],
      mistakes: [['50% required return = 50% expected return.', 'It refers to the success scenario.'], ['Growth equity = small buyout.', 'Minority, almost no debt.'], ['Leverage creates value.', 'It magnifies; value comes from operations.'], ['MBO is always good, managers know the firm.', 'That is just why there is a conflict.']],
      terms: [['burn rate', 'speed at which cash is used up'], ['milestone', 'goal that must be reached before the next round'], ['20-bagger', 'investment multiplying twentyfold'], ['golden parachute', 'large severance payment to managers'], ['junk bond', 'bond with low credit rating'], ['public-to-private (P2P)', 'listed company taken private']],
      goals: [['Terminology', '<a href="#pa-map">Part 1</a>, T1'], ['Venture capital', '<a href="#pa-vc">Part 2</a>, T2–T3, P1, P4'], ['Growth equity', '<a href="#pa-gr">Part 3</a>, T4, P2, P5'], ['Buyouts, merchant banking', '<a href="#pa-lbo">Part 4</a>, T5, P3']],
      note: 'Typical amounts and multiples are approximate, and change over time. Previous: <a href="#/caia1hf/funds">Funds of Hedge Funds</a>. Next: <a href="#/caia1pe/funds">Private Equity Funds</a>.',
    },
    defs: { V0: ['Present value of the company', ''], EB: ['EBITDA in the year of exit', 'Earnings before interest, taxes, depreciation and amortisation.'], ME: ['EBITDA multiple', ''], MR: ['Revenue multiple', ''], Rev: ['Revenue in the year of exit', ''], IRR: ['Required return', 'Internal rate of return demanded.'], T: ['Years until exit', ''], CF: ['Cash flow in the year after the valuation date', ''], r: ['Discount rate', ''], g: ['Growth rate', ''], E: ['Equity at exit and at purchase', ''] },
    symbols: [['V_0', 'V0'], ['EBITDA_T', 'EB'], ['M_E', 'ME'], ['M', 'ME'], ['M_R', 'MR'], ['Rev_T', 'Rev'], ['IRR', 'IRR'], ['T', 'T'], ['CF_{T+1}', 'CF'], ['r', 'r'], ['g', 'g'], ['E_T', 'E'], ['E_0', 'E']],
    terms: [['equity kicker', 'Option or warrant attached to a loan for a share in the upside.'], ['covenants', 'Conditions in the contract that the company must keep.'], ['IPO', 'Initial public offering: first sale of shares on an exchange.'], ['synergy', 'Extra value of two companies together.'], ['preferred return', 'Minimum return due to the investor first.'], ['strategic buyer', 'Company from the same or a related industry.']],
  });
})();
