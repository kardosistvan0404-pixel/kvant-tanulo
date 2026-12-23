/* CFA Level I · Alternative Investments · Reading 78: Investments in Private Capital: Equity and Debt
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, PP, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, table, linspace, rng, normal, button, hist } = KT.tools;

  function vizLbo(root) {
    const f = frame(root, 'Where does the profit of a buyout come from?', 'A company with EBITDA of 50 is bought. Five years later it is sold. The free cash flow repays the loan.');
    const m0 = slider(f.ctr, { label: 'Purchase price (times EBITDA)', min: 5, max: 14, step: 0.5, value: 8, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Share of debt', min: 0, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of EBITDA', min: -0.05, max: 0.15, step: 0.01, value: 0.06, format: p0 }, upd);
    const m1 = slider(f.ctr, { label: 'Sale price (times EBITDA)', min: 4, max: 15, step: 0.5, value: 8, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'EBITDA used for repayment', min: 0, max: 0.5, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const E0 = 50, V0 = E0 * m0.value, D0 = V0 * d.value, K = V0 - D0; let E = E0, D = D0;
      for (let t = 0; t < 5; t++) { E *= 1 + g.value; D = Math.max(0, D - q.value * E); }
      const V1 = E * m1.value, X = Math.max(0, V1 - D), A = (E - E0) * m0.value, B = (m1.value - m0.value) * E, C = D0 - D, moic = X / K, irr = moic > 0 ? moic ** 0.2 - 1 : -1, k = 78 / Math.max(X, K, Math.abs(A), Math.abs(B), C, 1);
      f.plot.innerHTML = bars([{ label: 'Own money invested', w: K * k, color: MUTED, text: n0(K) }, { label: 'EBITDA growth', w: Math.abs(A) * k, color: A >= 0 ? C3 : C2, text: n0(A) }, { label: 'Change of multiple', w: Math.abs(B) * k, color: B >= 0 ? C4 : C2, text: n0(B) }, { label: 'Debt repaid', w: C * k, color: C5, text: n0(C) }, { label: 'Own money at exit', w: X * k, color: C1, text: n0(X) }]);
      f.out.innerHTML = `<span>MOIC: <b>${n2(moic)}×</b></span><span>IRR: <b>${p1(irr)}</b></span><span>Debt: <b>${n0(D0)}</b> → <b>${n0(D)}</b></span>`;
      explain(f.calc, [
        ['Purchase price, and how much of it is own money:', T`50\cdot ${F(m0.value, 1)} = ${F(V0, 0)},\qquad ${F(V0, 0)}\cdot(1 - ${P(d.value, 0)}) = ${F(K, 0)}`],
        ['EBITDA after five years, and the value of the company at sale:', T`50\cdot(1 + ${PP(g.value, 0)})^5 = ${F(E, 1)},\qquad ${F(E, 1)}\cdot ${F(m1.value, 1)} = ${F(V1, 0)}`],
        ['After repaying the remaining debt, this is left for the owners:', T`${F(V1, 0)} - ${F(D, 0)} = ${F(V1 - D, 0)}${V1 < D ? '\\ \\rightarrow\\ 0' : ''}`],
        ['Return:', T`\left(\frac{${F(X, 0)}}{${F(K, 0)}}\right)^{1/5} - 1 = ${P(irr, 1)}`],
        ['Three sources: the company earns more, it is sold at a higher multiple, or the debt is repaid from its cash flow.', null],
      ]);
    }
    upd();
  }

  function vizVc(root) {
    const f = frame(root, 'Venture capital: the winner pays for all', 'A fund invests 1 in each of its companies. What does it get back?');
    const n = slider(f.ctr, { label: 'Number of companies', min: 5, max: 60, step: 1, value: 25, format: n0 }, upd);
    const z = slider(f.ctr, { label: 'Probability of failure', min: 0.3, max: 0.9, step: 0.05, value: 0.6, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Probability of a big success (20×)', min: 0, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    let seed = 7; button(f, 'New fund', () => { seed++; upd(); });
    function upd() {
      const zz = z.value, bb = Math.min(b.value, 1 - zz), one = r => { const u = r(); return u < zz ? 0 : u > 1 - bb ? 20 : 2; }, r = rng(seed), X = Array.from({ length: n.value }, () => one(r)), tot = X.reduce((a, c) => a + c, 0), mo = tot / n.value, exp = (1 - zz - bb) * 2 + bb * 20, best = Math.max(...X), R2 = rng(99), sims = Array.from({ length: 2000 }, () => { let s = 0; for (let i = 0; i < n.value; i++) s += one(R2); return s / n.value; }), loss = sims.filter(s => s < 1).length / 2000;
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0.3, n.value + 0.7], label: 'Company', format: n0 }, y: { domain: [0, 21], label: 'Money multiple', format: n0 }, legend: [{ label: 'failed', color: C2 }, { label: 'survived (2×)', color: C4 }, { label: 'big success (20×)', color: C3 }], series: [{ type: 'hline', value: 1, color: MUTED }, ...X.map((v, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, Math.max(v, 0.25)], color: v === 0 ? C2 : v === 2 ? C4 : C3, width: Math.max(4, 260 / n.value) }))] });
      f.out.innerHTML = `<span>This fund: <b>${n2(mo)}×</b></span><span>Expected: <b>${n2(exp)}×</b></span><span>Funds that lose money: <b>${p0(loss)}</b></span>`;
      explain(f.calc, [
        ['Expected multiple of one company:', T`${P(zz, 0)}\cdot 0 + ${P(1 - zz - bb, 0)}\cdot 2 + ${P(bb, 0)}\cdot 20 = ${F(exp)}`],
        ['The companies of this fund returned in total:', T`\frac{${tot}}{${n.value}} = ${F(mo)}`],
        [tot ? 'The share of the single best company in this:' : 'This fund lost everything.', tot ? T`\frac{${best}}{${tot}} = ${P(best / tot, 0)}` : null],
        ['We drew 2000 funds like this. The more companies there are, the more certain it is that a big success will be among them.', T`P(\text{no big success}) = (1 - ${P(bb, 0)})^{${n.value}} = ${P((1 - bb) ** n.value, 0)}`],
      ]);
    }
    upd();
  }

  function vizDebt(root) {
    const f = frame(root, 'Who gets how much if things go wrong?', 'A company with 100 of debt: senior loan 60, mezzanine 25, the rest is owner’s equity. How much is it worth when it is sold?');
    const v = slider(f.ctr, { label: 'Value of the company', min: 0, max: 200, step: 5, value: 75, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Warrant of the mezzanine lender', min: 0, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const S = x => Math.min(x, 60), M = x => Math.min(Math.max(0, x - 60), 25) + w.value * Math.max(0, x - 85), E = x => (1 - w.value) * Math.max(0, x - 85), X = linspace(0, 200, 201);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 200], label: 'Value of the company', format: n0 }, y: { domain: [0, 120], label: 'Payment', format: n0 }, legend: [{ label: 'senior loan', color: C1 }, { label: 'mezzanine + warrant', color: C4 }, { label: 'equity', color: C3 }], series: [{ type: 'vline', value: v.value, color: MUTED }, { type: 'line', data: X.map(x => [x, S(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, M(x)]), color: C4, width: 3 }, { type: 'line', data: X.map(x => [x, E(x)]), color: C3, width: 3 }, { type: 'points', data: [[v.value, S(v.value)], [v.value, M(v.value)], [v.value, E(v.value)]], color: C2, r: 5 }] });
      const x = v.value;
      f.out.innerHTML = `<span>Senior: <b>${p0(S(x) / 60)}</b></span><span>Mezzanine: <b>${p0(M(x) / 25)}</b></span><span>Equity gets: <b>${n1(E(x))}</b></span>`;
      explain(f.calc, [
        ['The senior lender is first in the queue:', T`\min(${x};\ 60) = ${F(S(x), 0)}`],
        ['The mezzanine lender comes next, and with the warrant they also share in the success:', T`\min(\max(0;\ ${x} - 60);\ 25) + ${P(w.value, 0)}\cdot\max(0;\ ${x} - 85) = ${F(M(x), 1)}`],
        ['The rest belongs to the owners:', T`(1 - ${P(w.value, 0)})\cdot\max(0;\ ${x} - 85) = ${F(E(x), 1)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1alt/private',
    kicker: 'CFA Level I · Alternative Investments · Reading 78',
    title: 'Private Capital: Equity and Debt',
    lead: 'Most companies in the world are not listed on any exchange. They need money too: the start-up for its first product, the family business for expansion, the ageing giant for a new beginning. This money is private capital. The investor does not merely buy a paper here: they sit on the board, replace the managers, reorganize the company, and after about five years sell it.',
    story: [
      ['av-lbo', '<rect x="14" y="14" width="30" height="40" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 38 H44" stroke="currentColor" stroke-width="3"/><path d="M52 34 H72 M66 28 L72 34 L66 40" stroke="currentColor" stroke-width="3" fill="none"/><rect x="78" y="14" width="30" height="40" rx="3" fill="var(--hero-accent)"/>', 'Buyout', 'With mostly borrowed money'],
      ['av-vc', '<path d="M14 54 H106" stroke="currentColor" stroke-width="2.5"/><path d="M24 54 V48 M40 54 V46 M56 54 V50 M88 54 V47" stroke="currentColor" stroke-width="7"/><path d="M72 54 V10" stroke="var(--hero-accent)" stroke-width="8"/>', 'Venture', 'One winner pays for all'],
      ['av-exit', '<path d="M20 12 H62 V54 H20 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 33 H104 M92 22 L104 33 L92 44" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Exit', 'Trade sale, IPO, SPAC'],
      ['av-debt', '<rect x="24" y="40" width="72" height="14" fill="currentColor"/><rect x="24" y="25" width="72" height="12" fill="var(--hero-accent)"/><rect x="24" y="10" width="72" height="12" fill="none" stroke="currentColor" stroke-width="2.5"/>', 'Private debt', 'Senior, mezzanine, distressed'],
    ],
    secs: [
      ['av-theory', 'Theory', 'Theory: why private?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Private capital</b><p>Money obtained outside public markets: private equity and private debt.</p></div>
<div><b>Portfolio company</b><p>A company in which the fund has invested.</p></div>
<div><b>LBO</b><p>Leveraged buyout: purchase mostly from borrowed money.</p></div>
<div><b>Venture capital (VC)</b><p>Capital for young companies.</p></div>
<div><b>EBITDA multiple</b><p>Price of the company divided by its profit before interest, tax and depreciation.</p></div>
<div><b>Exit</b><p>Sale of the investment.</p></div>
<div><b>Mezzanine</b><p>“Middle floor”: between senior debt and equity.</p></div>
<div><b>Vintage year</b><p>Year of the first investment of the fund.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1957 the American <b>Georges Doriot</b>, a professor of French origin, invested 70 thousand dollars through his firm in a start-up of two young engineers, Digital Equipment Corporation. When the company went public eleven years later, the stake was worth more than 38 million, that is more than 500 times as much. Doriot used to say he would rather finance a first-class man with a second-class idea than the reverse. This one investment gave most of the profit of his firm over a quarter of a century: exactly the pattern shown by the second chart. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: active owner, limited time</h3>
<p>The shareholder of a listed company buys and hopes. The private equity fund buys and <b>changes things</b>. It has control, it ties the managers to success, and there is a deadline: the company has to be sold after about five years. The return comes from three sources: higher earnings, higher multiple, less debt.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The company has stable cash flow.</b> For an LBO this is indispensable, otherwise it cannot bear the debt.</p>
<p><b>2. There will be a buyer in five years.</b> If markets are closed, exit is delayed, and the IRR falls.</p>
<p><b>3. The investor is able to diversify.</b> Most start-ups fail, so one investment is a lottery ticket. Many of them together may be an investment.</p>
<p><b>4. Reported data are complete.</b> They are not: reporting is voluntary, valuations are rare. True risk is higher.</p>
</div>`],
      ['av-lbo', 'Buyout', 'Leveraged buyouts', T`
<deal lbo>
<table class="t"><tr><th>Type</th><th>Who will manage the company?</th></tr>
<tr><td><b>Management buyout (MBO)</b></td><td>the existing managers, who also buy a stake</td></tr>
<tr><td><b>Management buy-in (MBI)</b></td><td>a new team brought by the fund</td></tr></table>
<p>If the target was listed, its shares disappear from the exchange: the company <b>goes private</b>.</p>
<viz lbo>
<h3>Minority investment</h3>
<p>A fund may also buy a stake that gives no control in a listed company that needs capital. Its typical form is the <b>PIPE</b> (private investment in public equity): a private issue for institutions. It is faster and cheaper than a public one, with less disclosure.</p>`],
      ['av-vc', 'Venture', 'Venture capital', T`
<table class="t"><tr><th>Stage</th><th>What is the money for?</th><th>From whom?</th></tr>
<tr><td><b>Pre-seed</b> (formative)</td><td>an idea: business plan, market potential</td><td>angel investors, family</td></tr>
<tr><td><b>Seed</b> (formative)</td><td>product development, market research</td><td>first VC funds</td></tr>
<tr><td><b>Early stage, start-up</b> (formative)</td><td>preparing production and sales</td><td>VC funds</td></tr>
<tr><td><b>Later stage, expansion</b></td><td>there are already sales: growth, marketing, better product</td><td>VC funds, often obtaining control</td></tr>
<tr><td><b>Mezzanine stage</b></td><td>preparing for the IPO</td><td>equity, short-term debt</td></tr></table>
<div class="box warn"><p><b>The word mezzanine means two things.</b> <i>Mezzanine stage</i>: the last step before the IPO, a question of timing. <i>Mezzanine debt</i>: subordinated debt with equity features, a question of form.</p></div>
<p>VC funds usually get common shares, but also like <b>convertible preferred shares</b> or convertible debt. If the company fails, they are ahead of the founders, if it succeeds, they convert.</p>
<viz vc>`],
      ['av-exit', 'Exit', 'Exit strategies', T`
<table class="t"><tr><th>Route</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td><b>Trade sale</b> to a strategic buyer</td><td>premium for synergies, fast, cheaper than an IPO</td><td>few buyers, resistance of managers and employees</td></tr>
<tr><td><b>IPO</b></td><td>often the highest price, reputation, a stake can be kept</td><td>expensive, slow, depends on market mood; for large, growing, stable firms</td></tr>
<tr><td><b>Direct listing</b></td><td>no underwriter, cheap</td><td>the company raises no new capital</td></tr>
<tr><td><b>SPAC</b>: merging into a listed shell company</td><td>flexible, the price is agreed in advance</td><td>dilution by warrants, uncertain deal, share sales afterwards, stricter supervision</td></tr>
<tr><td><b>Recapitalization</b></td><td>dividend from new debt, control remains</td><td>not a real exit, more debt in the company</td></tr>
<tr><td><b>Secondary sale</b> to another fund</td><td>fast, knowledgeable buyer</td><td>no synergy, so no premium</td></tr>
<tr><td><b>Write-off, liquidation</b></td><td>it ends, attention is freed</td><td>loss</td></tr></table>
<deal spac>`],
      ['av-debt', 'Private debt', 'Private debt', T`
<table class="t"><tr><th>Form</th><th>What is it?</th></tr>
<tr><td><b>Direct lending</b></td><td>senior, secured loan with covenants, without an intermediary</td></tr>
<tr><td><b>Leveraged loan</b></td><td>the fund lends borrowed money, that is the lender itself is leveraged</td></tr>
<tr><td><b>Venture debt</b></td><td>loan to a start-up that has no profit yet, often with a warrant or conversion; founders keep their ownership</td></tr>
<tr><td><b>Mezzanine debt</b></td><td>ranks behind senior debt, in return for higher interest and a warrant</td></tr>
<tr><td><b>Distressed debt</b></td><td>debt of companies in trouble bought cheaply; often with active restructuring</td></tr>
<tr><td><b>Unitranche debt</b></td><td>senior and subordinated debt in one loan, with a blended interest rate</td></tr></table>
<viz debt>
<p>Interest is mostly <b>floating</b>: a reference rate (such as SOFR) plus a spread. So there is hardly any interest rate risk, but the burden of the borrower grows when rates go up.</p>
<div class="box key"><p>The order of risk and expected return from highest to lowest: <b>private equity, mezzanine, unitranche, senior direct lending, senior real estate debt, infrastructure debt</b>.</p></div>`],
      ['av-div', 'Diversification', 'Diversification and vintage year', T`
<p>The correlation of private capital indexes with listed shares is somewhere between 0.6 and 0.85, so there is some benefit, but not a miracle. And part of the low figure comes from rare valuations.</p>
<div class="compare">
<div><b>Fund started in an expansion</b><p>Good for those investing in <b>early-stage companies</b>: markets grow, exits are easy.</p></div>
<div><b>Fund started in a recession</b><p>Good for those investing in <b>distressed companies</b>: they can buy cheaply.</p></div>
</div>
<p>Since nobody knows the cycle in advance, commitments should be spread over <b>several vintage years</b>, for example the same amount each year.</p>`],
      ['av-prac', 'In practice', 'How is it done in practice? Buyout of a bakery chain', T`
<p>“Kestrel Partners” buys a family bakery chain: EBITDA 20 million, price 8 times that, 160 million.</p>
<ol class="steps">
<li><b>Finding and examination</b><span class="who">fund</span><p>Stable sales, little debt, outdated logistics. The founder would like to retire.</p></li>
<li><b>Financing</b><span class="who">bank, debt fund</span><p>70 senior loan, 20 mezzanine, 70 own money.</p></li>
<li><b>Managers</b><p>The founder’s deputy becomes CEO, and buys 5% of the shares from their own money. It is a management buyout.</p></li>
<li><b>Years 1–4</b><p>One central bakery instead of three, 25 new shops. EBITDA rises to 29. Debt falls from 90 to 45.</p></li>
<li><b>Exit</b><p>An IPO would be possible, but a food group offers 9 times EBITDA, because it can supply its own products to the shops: $9\cdot 29 = 261$ million.</p></li>
<li><b>Result</b><p>$261 - 45 = 216$ million for 70. MOIC: 3.1×. In four years this is an IRR of 32.5%.</p></li>
<li><b>Where did it come from?</b><p>EBITDA growth: $9\cdot 8 = 72$. Multiple: $1\cdot 29 = 29$. Debt repaid: $45$. Together: $146 = 216 - 70$.</p></li>
</ol>`],
    ],
    deals: {
      lbo: { w: 720, h: 270, aria: 'Leveraged buyout', nodes: { F: { x: 110, y: 60, label: 'Private equity fund', sub: 'own money 40', kind: 'me', w: 170 }, B: { x: 110, y: 200, label: 'Banks, debt funds', sub: 'loan 60', kind: 'bank', w: 170 }, N: { x: 390, y: 130, label: 'Acquisition company', sub: 'buys for 100', kind: 'mkt', w: 170 }, O: { x: 625, y: 130, label: 'Old owners', sub: 'get 100', kind: 'mkt', w: 130 } }, edges: [{ from: 'F', to: 'N', label: 'equity 40', color: 'c1' }, { from: 'B', to: 'N', label: 'loan 60', color: 'c4' }, { from: 'N', to: 'O', label: '100', color: 'c3' }], caption: 'The loan is then repaid by the acquired company from its own cash flow, not by the fund. This is the point of the deal, and also its risk.' },
      spac: { w: 720, h: 230, aria: 'SPAC', nodes: { I: { x: 90, y: 60, label: 'Investors', sub: 'IPO of the shell', kind: 'mkt', w: 130 }, S: { x: 355, y: 60, label: 'SPAC', sub: 'listed, empty', kind: 'bank', w: 130 }, P: { x: 620, y: 60, label: 'Private company', sub: 'becomes listed', kind: 'me', w: 150 }, V: { x: 620, y: 175, label: 'PE fund', sub: 'exit', kind: 'mkt', w: 130 } }, edges: [{ from: 'I', to: 'S', label: '1. money', color: 'c1' }, { from: 'S', to: 'P', label: '2. merger', color: 'c4' }, { from: 'P', to: 'V', label: '3. shares, cash', color: 'c3' }], caption: 'If the SPAC does not find a target within the deadline, investors get back their money. When they buy, they do not yet know what company it will be.' },
    },
    viz: { lbo: vizLbo, vc: vizVc, debt: vizDebt },
    qa: [
      ['How does a leveraged buyout create value?', 'The fund buys an established company with stable cash flow, mostly from borrowed money. It improves its operation, sales and profit, and uses the cash flow of the company to repay the debt. The value of equity grows by higher EBITDA, possibly by a higher multiple at the sale, and by the repaid debt. Leverage magnifies the return, but also the danger of bankruptcy.', ['established company', 'operational improvement', 'debt repaid from cash flow', 'three sources']],
      ['Describe the stages of venture capital financing.', 'In the formative stage pre-seed or angel money supports the idea, seed capital supports product development and market research, early-stage money supports the preparation of production and sales. Later-stage or expansion capital comes when sales have already started, and serves growth; the founders often give up control. Mezzanine-stage financing prepares the company for its IPO.', ['pre-seed, seed, early', 'later stage', 'mezzanine stage', 'risk decreases']],
      ['Compare a trade sale and an IPO as exit routes.', 'In a trade sale a strategic buyer may pay a premium for synergies, the process is faster and cheaper, but there are few potential buyers, and managers and employees may oppose it. An IPO often gives a higher price, raises the reputation of the company, and the fund can keep a stake, but it is expensive, brings disclosure requirements, and depends on market mood. It suits large, growing companies with stable finances.', ['synergy premium', 'speed and cost', 'IPO price and visibility', 'market conditions']],
      ['Compare the main types of private debt by risk.', 'Senior direct lending is secured, with covenants, so it is the least risky. Unitranche debt blends senior and junior claims, so its rank and interest are between them. Mezzanine debt is subordinated and is compensated by higher interest, warrants or conversion rights. Venture debt finances companies without profit. Distressed debt is bought at a deep discount, and its return depends on the success of the restructuring.', ['direct lending', 'unitranche', 'mezzanine', 'distressed, venture']],
      ['Why should an investor diversify across vintage years?', 'The performance of a fund depends strongly on the phase of the business cycle in which it starts investing. Funds investing in early-stage companies do better if they started in an expansion, funds investing in distressed companies if they started in a contraction. Since the cycle cannot be predicted, commitments spread over years reduce the risk that everything was bought at the top.', ['business cycle', 'early-stage in expansion', 'distressed in contraction', 'spread commitments']],
    ],
    probs: [
      ['Return on an LBO', 'A fund buys a company for 300 million: 180 debt, 120 own money. After 5 years EBITDA has risen from 40 to 52, and the company is sold at the same multiple. By then debt has fallen to 110. How much are the MOIC and the IRR?', [
        ['Multiple', T`$$\frac{300}{40} = 7.5$$`],
        ['Sale price', T`$$52\cdot 7.5 = 390$$`],
        ['Equity', T`$$390 - 110 = 280$$`],
        ['Return', T`$$MOIC = \frac{280}{120} = 2.33,\qquad IRR = 2.33^{1/5} - 1 = 18.5\%$$`]]],
      ['Sources of the gain', 'Divide the gain of the previous example into parts.', [
        ['Growth of EBITDA', T`$$(52 - 40)\cdot 7.5 = 90$$`],
        ['Multiple', 'No change: 0.'],
        ['Debt repaid', T`$$180 - 110 = 70$$`],
        ['Check', T`$$90 + 70 = 160 = 280 - 120$$`]]],
      ['Without leverage', 'How much would the IRR have been if the fund had bought the company entirely from own money, and it had received the 70 spent on repayment at the end? (Ignore interest.)', [
        ['Money at the end', T`$$390 + 70 = 460$$`],
        ['IRR', T`$$\left(\frac{460}{300}\right)^{1/5} - 1 = 8.9\%$$`],
        ['Remark', 'Leverage doubled the return. In reality interest would have reduced this advantage, and if the business had gone badly, the loss would have been doubled as well.']]],
      ['Venture portfolio', 'Of 20 investments of 2 million each, 12 fail, 6 return their double, 1 returns 6 times, 1 returns 25 times its price. How much is the MOIC of the fund? How much would it be without the best one?', [
        ['Money back', T`$$2\cdot(6\cdot 2 + 6 + 25) = 86$$`],
        ['MOIC', T`$$\frac{86}{40} = 2.15$$`],
        ['Without the best one', T`$$\frac{86 - 50}{38} = 0.95$$ The fund would have made a loss.`]]],
    ],
    mcq: [
      ['Which company is the most suitable for an LBO?', ['A start-up without sales', 'A mature company with stable cash flow', 'A highly indebted company with falling sales'], 1, 'It has to bear the debt.'],
      ['In a management buy-in:', ['the current managers stay', 'a new management team arrives', 'the company goes public'], 1, 'With an MBO the current managers stay.'],
      ['Angel investors typically provide:', ['pre-seed capital', 'mezzanine-stage capital', 'capital for a buyout'], 0, 'At the idea stage.'],
      ['Mezzanine-stage financing refers to:', ['money before the IPO', 'subordinated debt', 'the first stage'], 0, 'Timing. Mezzanine debt is a form.'],
      ['Which exit raises no new capital for the company and has no underwriter?', ['IPO', 'Direct listing', 'SPAC'], 1, 'Therefore it is cheap.'],
      ['A strategic buyer often pays a premium because of:', ['synergies', 'diversification', 'regulation'], 0, 'This is the advantage of a trade sale.'],
      ['Dividend paid from new debt of the portfolio company:', ['secondary sale', 'write-off', 'recapitalization'], 2, 'The fund retains control.'],
      ['A single loan that blends senior and subordinated debt:', ['unitranche', 'mezzanine', 'venture debt'], 0, 'With a blended interest rate.'],
      ['Compared with senior private debt, mezzanine debt has:', ['lower risk and return', 'higher risk and return', 'priority in bankruptcy'], 1, 'Because it is subordinated.'],
      ['A fund that starts at the beginning of a recession is likely to do best if it buys:', ['early-stage companies', 'distressed companies', 'listed growth shares'], 1, 'They are cheap at that time.'],
      ['The volatility reported by private equity indexes is probably:', ['biased downward', 'biased upward', 'unbiased'], 0, 'Assets are rarely revalued.'],
      ['A PIPE is:', ['a private issue of shares by a listed company', 'the sale of a company to its managers', 'a type of distressed debt'], 0, 'Private investment in public equity.'],
    ],
    sum: {
      formulas: [
        ['equity at exit', T`$\text{EBITDA}\cdot\text{multiple} - \text{debt}$`, ''],
        ['MOIC', T`$\dfrac{\text{equity at exit}}{\text{equity invested}}$`, ''],
        ['IRR with two cash flows', T`$MOIC^{1/n} - 1$`, 'nothing in between'],
        ['sources of LBO gain', T`$\Delta\text{EBITDA}\cdot m_0 + \Delta m\cdot\text{EBITDA}_1 + \text{debt repaid}$`, ''],
      ],
      mistakes: [['Mixing up mezzanine stage and mezzanine debt.', 'One is a time, the other a form.'], ['Mixing up MBO and MBI.', 'In: new people come in.'], ['Calling a recapitalization an exit.', 'The fund remains the owner.'], ['Believing in low reported volatility.', 'Rare valuations hide the risk.']],
      terms: [['LBO', 'leveraged buyout'], ['MBO / MBI', 'existing / new managers'], ['PIPE', 'private issue of a listed company'], ['SPAC', 'listed shell company looking for a target'], ['trade sale', 'sale to a strategic buyer'], ['unitranche', 'blended loan'], ['distressed debt', 'debt of a company in trouble'], ['vintage year', 'year of the first investment']],
      goals: [['Features of private equity', '<a href="#av-lbo">Part 1</a>, <a href="#av-vc">Part 2</a>, <a href="#av-exit">Part 3</a>, T1, T2, T3, P1–P4'], ['Features of private debt', '<a href="#av-debt">Part 4</a>, T4'], ['Diversification benefits', '<a href="#av-div">Part 5</a>, T5']],
      note: '<b>Which year is your exam?</b> The Alternative Investments readings are the same in 2026 and 2027.',
    },
    defs: { M: ['Multiple of invested capital', 'Money back divided by money invested.'], I: ['Internal rate of return', 'Yearly return that takes timing into account.'], m0: ['EBITDA multiple at purchase', ''], dm: ['Change of the multiple', ''] },
    symbols: [['MOIC', 'M'], ['IRR', 'I'], ['m_0', 'm0'], [/\\Delta m/, 'dm']],
    terms: [['covenants', 'Obligations of the borrower in the contract.'], ['warrant', 'Long-term right to buy new shares at a fixed price.'], ['synergies', 'The two companies together are worth more than separately.'], ['SOFR', 'American overnight reference rate based on secured loans.'], ['underwriter', 'Bank that organizes and guarantees the issue.'], ['subordinated', 'Paid only after senior claims.'], ['EBITDA', 'Profit before interest, tax, depreciation and amortization.'], ['dilution', 'Old owners have a smaller share after new shares are issued.']],
  });
})();
