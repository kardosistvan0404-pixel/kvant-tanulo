/* CFA Level II · Equity Valuation · Private Company Valuation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace, normCdf } = KT.tools;

  function vizNorm(root) {
    const f = frame(root, 'What would the company earn without the family?', 'Furniture factory, reported EBIT 900 thousand. The accounts mix the company’s and the owner’s life.');
    const s = slider(f.ctr, { label: 'Pay of the owner (market pay: 150)', min: 0, max: 600, step: 10, value: 380, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Rent paid to the owner (market rent: 200)', min: 0, max: 400, step: 10, value: 90, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Boat, holidays, relatives on the payroll', min: 0, max: 300, step: 10, value: 70, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'One-off cost (flood damage)', min: 0, max: 400, step: 10, value: 120, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Synergies of a strategic buyer', min: 0, max: 500, step: 10, value: 200, format: n0 }, upd);
    function upd() {
      const a = s.value - 150, b = r.value - 200, N = 900 + a + b + p.value + o.value, S = N + y.value; let q = 900; const M = Math.max(S, 900, 900 + a) * 1.02, z = x => x / M * 100;
      const st = (l, v) => { const off = Math.min(q, q + v); q += v; return { label: l, off: z(off), w: z(Math.abs(v)), color: v < 0 ? C2 : C3, text: (v > 0 ? '+' : '') + n0(v) }; };
      f.plot.innerHTML = bars([{ label: 'Reported EBIT', w: z(900), color: MUTED, text: '900' }, st('Pay', a), st('Rent', b), st('Personal expenses', p.value), st('One-off', o.value), { label: 'Normalised EBIT (financial buyer)', w: z(N), color: C1, text: n0(N) }, st('Synergies', y.value), { label: 'For a strategic buyer', w: z(S), color: C4, text: n0(S) }]);
      f.out.innerHTML = `<span>Normalised EBIT: <b>${n0(N)}</b> (${p0(N / 900 - 1)})</span><span>At 7 times EBIT: <b>${n0(N * 7)}</b>, for the strategic buyer at most <b>${n0(S * 7)}</b></span>`;
      explain(f.calc, [
        ['Pay above the market rate is really profit:', T`${s.value} - 150 = ${F(a, 0)}`],
        ['Rent below the market rate makes profit look too good:', T`${r.value} - 200 = ${F(b, 0)}`],
        ['Together:', T`900 + ${FP(a, 0)} + ${FP(b, 0)} + ${p.value} + ${o.value} = ${F(N, 0)}`],
        ['If the property is not needed for operation, or is leased from the owner, it is better valued separately.', null],
      ]);
    }
    upd();
  }

  function vizRate(root) {
    const f = frame(root, 'Build-up of the discount rate', 'Risk-free rate 4%, equity risk premium 5%.');
    const b = slider(f.ctr, { label: 'Beta of listed peers (expanded CAPM)', min: 0.5, max: 2, step: 0.05, value: 1.2, format: n2 }, upd);
    const i = slider(f.ctr, { label: 'Industry premium (build-up)', min: -0.02, max: 0.04, step: 0.0025, value: 0.01, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Size premium', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Company-specific premium', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Long-run growth of cash flow', min: 0, max: 0.05, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const K = [['CAPM', 0.04 + b.value * 0.05], ['Expanded CAPM', 0.04 + b.value * 0.05 + s.value + c.value], ['Build-up', 0.09 + i.value + s.value + c.value]], z = x => Math.max(0, Math.min(100, x / 0.35 * 100));
      f.plot.innerHTML = bars([{ label: 'Risk-free', w: z(0.04), color: MUTED, text: '4.0%' }, { label: 'Equity risk premium', off: z(0.04), w: z(0.05), color: C1, text: '5.0%' }, { label: 'Industry', off: z(Math.min(0.09, 0.09 + i.value)), w: z(Math.abs(i.value)), color: C3, text: p2(i.value) }, { label: 'Size', off: z(0.09 + i.value), w: z(s.value), color: C4, text: p1(s.value) }, { label: 'Specific', off: z(0.09 + i.value + s.value), w: z(c.value), color: C2, text: p1(c.value) }]) + table(['', 'Required return', 'Capitalisation rate', 'Value of 1,000 next year'], K.map(k => [k[0], p1(k[1]), p1(k[1] - g.value), n0(1000 / (k[1] - g.value))]));
      f.out.innerHTML = `<span>The CAPM alone would give a value higher by <b>${p0((K[1][1] - g.value) / (K[0][1] - g.value) - 1)}</b> than the expanded one</span>`;
      explain(f.calc, [
        ['Expanded CAPM:', T`4\% + ${F(b.value, 2)}\cdot 5\% + ${P(s.value, 1)} + ${P(c.value, 1)} = ${P(K[1][1], 1)}`],
        ['Build-up (beta of 1, with the industry premium instead):', T`4\% + 5\% + ${PP(i.value, 2)} + ${P(s.value, 1)} + ${P(c.value, 1)} = ${P(K[2][1], 1)}`],
        ['The capitalisation rate is required return minus growth. This is the denominator of the capitalised cash flow method.', T`${P(K[1][1], 1)} - ${P(g.value, 1)} = ${P(K[1][1] - g.value, 1)}`],
        ['Size premiums measured on small listed companies may contain a distress premium: for a healthy private company this is too much.', null],
      ]);
    }
    upd();
  }

  function vizExc(root) {
    const f = frame(root, 'Excess earnings method', 'Consulting company: working capital 400, fixed assets 1,000. Normalised free cash flow to the firm 260 a year. What are the client list and the name worth?');
    const w = slider(f.ctr, { label: 'Required return on working capital', min: 0.02, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Required return on fixed assets', min: 0.04, max: 0.16, step: 0.005, value: 0.1, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Required return on intangibles', min: 0.1, max: 0.3, step: 0.01, value: 0.18, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Growth of the excess', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const a = 400 * w.value, b = 1000 * k.value, e = 260 - a - b, V = e * (1 + g.value) / (i.value - g.value), M = 1400 + Math.max(0, V), z = x => x / M * 100;
      f.plot.innerHTML = bars([{ label: 'Working capital', w: z(400), color: C1, text: '400' }, { label: 'Fixed assets', off: z(400), w: z(1000), color: C4, text: '1000' }, { label: 'Intangibles', off: z(1400), w: z(V), color: C3, text: n0(V) }, { label: 'Whole company', w: 100, color: MUTED, text: n0(1400 + V) }]);
      f.out.innerHTML = `<span>Excess earnings: <b>${n0(e)}</b></span><span>Intangibles: <b>${n0(V)}</b>, ${p0(V / (1400 + V))} of the value</span>`;
      explain(f.calc, [
        ['What do tangible assets “deserve”?', T`400\cdot ${P(w.value, 1)} + 1000\cdot ${P(k.value, 1)} = ${F(a + b, 0)}`],
        ['The rest is produced by something we do not see in the balance sheet:', T`260 - ${F(a + b, 0)} = ${F(e, 0)}`],
        ['Value of this as a growing perpetuity:', T`\frac{${F(e, 0)}\cdot ${F(1 + g.value, 3)}}{${P(i.value, 0)} - ${P(g.value, 1)}} = ${F(V, 0)}`],
        ['Riskier assets have a higher required return: working capital the lowest, intangibles the highest.', null],
      ]);
    }
    upd();
  }

  function vizDisc(root) {
    const f = frame(root, 'What is a share worth if we cannot say anything, nor sell it?', 'Whole company, with control, normalised: 10 million. We are buying a stake.');
    const s = slider(f.ctr, { label: 'Our stake', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Control premium in similar deals', min: 0, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Discount for lack of marketability (DLOM)', min: 0, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const dl = 1 - 1 / (1 + c.value), V = 10 * s.value, a = V * (1 - dl), b = a * (1 - m.value), t = 1 - (1 - dl) * (1 - m.value), z = x => x / V * 100;
      f.plot.innerHTML = bars([{ label: 'Proportional part of the whole', w: 100, color: MUTED, text: n2(V) }, { label: 'Lack of control (DLOC)', off: z(a), w: z(V - a), color: C4, text: n2(a - V) }, { label: 'Lack of marketability', off: z(b), w: z(a - b), color: C2, text: n2(b - a) }, { label: 'Value of the stake', w: z(b), color: C3, text: n2(b) }]);
      f.out.innerHTML = `<span>DLOC: <b>${p1(dl)}</b></span><span>Total discount: <b>${p1(t)}</b> (not the sum: ${p1(dl + m.value)})</span><span>Value: <b>${n2(b)} million</b></span>`;
      explain(f.calc, [
        ['The discount from the control premium:', T`DLOC = 1 - \frac{1}{1 + ${F(c.value, 2)}} = ${P(dl, 1)}`],
        ['Together, one after the other:', T`1 - (1 - ${F(dl, 3)})(1 - ${F(m.value, 2)}) = ${P(t, 1)}`],
        ['Value of the stake:', T`10\cdot ${P(s.value, 0)}\cdot(1 - ${F(t, 3)}) = ${F(b, 2)}`],
        ['For a controlling owner neither discount, or only a small DLOM applies: they can put the whole company up for sale.', null],
      ]);
    }
    upd();
  }

  function vizPut(root) {
    const f = frame(root, 'How much is it worth to be able to sell?', 'One estimate of DLOM: the price of a put option at the money, as a proportion of the share price. Whoever has a put does not suffer if the price falls while they cannot sell.');
    const v = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.9, step: 0.05, value: 0.45, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Expected time to sale (IPO), years', min: 0.5, max: 6, step: 0.5, value: 2, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const put = (s, T0, rr) => { const q = s * Math.sqrt(T0), d = (rr + s * s / 2) * T0 / q; return Math.exp(-rr * T0) * normCdf(-(d - q)) - normCdf(-d); };
    function upd() {
      const X = linspace(0.1, 6, 60), D = put(v.value, t.value, r.value);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 6.2], label: 'Years to sale', format: n0 }, y: { domain: [0, 0.6], label: 'Discount', format: p0 }, legend: [{ label: 'set volatility', color: C1 }, { label: 'volatility 25%', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, put(0.25, x, r.value)]), color: MUTED, width: 2 }, { type: 'line', data: X.map(x => [x, put(v.value, x, r.value)]), color: C1, width: 3 }, { type: 'points', data: [[t.value, D]], color: C2, r: 8 }] });
      const q = v.value * Math.sqrt(t.value), d1 = (r.value + v.value ** 2 / 2) * t.value / q;
      f.out.innerHTML = `<span>Estimated DLOM: <b>${p1(D)}</b></span>`;
      explain(f.calc, [
        ['Black–Scholes–Merton, with strike = price:', T`d_1 = \frac{(${P(r.value, 1)} + \frac{${F(v.value, 2)}^2}{2})\cdot ${F(t.value, 1)}}{${F(v.value, 2)}\sqrt{${F(t.value, 1)}}} = ${F(d1, 2)},\quad d_2 = ${F(d1 - q, 2)}`],
        ['Price of the put in proportion to the share:', T`e^{-${F(r.value, 3)}\cdot ${F(t.value, 1)}}N(${F(q - d1, 2)}) - N(${F(-d1, 2)}) = ${P(D, 1)}`],
        ['Other estimates: price of restricted shares compared with freely traded ones; prices before and after an IPO. All three are uncertain: the put only protects against losses, while illiquidity also takes away the sale at a high price.', null],
      ]);
    }
    upd();
  }

  const O = ['Income', 'Market', 'Asset-based'];
  const vizApp = root => caseLab(root, 'Which approach?', 'Income, market or asset-based?', [
    ['Dental laboratory chain, growing steadily, no similar company has been sold in the country.', 0, '', 'Free cash flow method.'],
    ['A holding whose only assets are flats let out and government bonds.', 2, '', 'The sum of the values of its assets.'],
    ['Pharmacy: 40 pharmacies changed owners last year, with published prices.', 1, '', 'Guideline transactions method.'],
    ['Large private brewery; six similar breweries are listed.', 1, '', 'Guideline public company method.'],
    ['Company at the beginning of exploration for ore, without revenue.', 2, '', 'Early stage: asset-based, cost of assets.'],
    ['The same company sold 10% of its shares to an independent investor half a year ago.', 1, '', 'Prior transaction method.'],
    ['Small law firm: chairs, computers, and a client list.', 0, '', 'Excess earnings method.'],
  ], O);

  KT.chapter({
    id: 'cfa2eq/private', level: 'II',
    kicker: 'CFA Level II · Equity Valuation',
    title: 'Private Company Valuation',
    lead: 'The price of a listed company can be read off a screen every second. More than 99% of companies, however, have no price: only owners, tax authorities, heirs and quarrelling partners who want to know one. Here the accounts contain a boat, the beta does not exist, and even if we know what the whole is worth, a fifth of it is worth less than a fifth.',
    tex: T`V = \text{share}\cdot V_{\text{whole}}\cdot\htmlClass{c-beta}{(1 - DLOC)}\,\htmlClass{c-prem}{(1 - DLOM)}`,
    legend: [['c-beta', 'cannot decide'], ['c-prem', 'cannot sell']],
    story: [
      ['pv-norm', '<rect x="20" y="10" width="44" height="46" fill="none" stroke="currentColor" stroke-width="3"/><path d="M28 24 H56 M28 34 H56 M28 44 H56" stroke="currentColor" stroke-width="3"/><path d="M78 20 L100 42 M100 20 L78 42" stroke="var(--hero-accent)" stroke-width="5"/>', 'Cleaning the accounts', 'Normalised earnings'],
      ['pv-rate', '<path d="M30 54 V42 H90 V54 M36 42 V30 H84 V42 M44 30 V18 H76 V30" fill="none" stroke="currentColor" stroke-width="3"/><rect x="50" y="6" width="20" height="12" fill="var(--hero-accent)"/>', 'Discount rate', 'Building block by block'],
      ['pv-meth', '<circle cx="28" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="92" cy="32" r="14" fill="var(--hero-accent)"/>', 'Three approaches', 'Income, market, assets'],
      ['pv-disc', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 V8 A24 24 0 0 1 84 32 Z" fill="var(--hero-accent)"/><path d="M94 50 L108 36" stroke="var(--hero-accent)" stroke-width="4"/>', 'Discounts', 'Control and marketability'],
    ],
    secs: [
      ['pv-theory', 'Theory', 'Theory: a value without a price', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Private company</b><p>Its shares are not traded on an exchange.</p></div>
<div><b>Normalised earnings</b><p>What it would earn in ordinary circumstances, at market prices.</p></div>
<div><b>Strategic buyer</b><p>Has synergies with the company.</p></div>
<div><b>Financial buyer</b><p>Only looks at return: a fund, for example.</p></div>
<div><b>Capitalisation rate</b><p>Required return minus growth.</p></div>
<div><b>Control premium</b><p>Extra for the right to decide.</p></div>
<div><b>DLOC</b><p>Discount for lack of control.</p></div>
<div><b>DLOM</b><p>Discount for lack of marketability.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1920 <b>Prohibition</b> began in the United States, and breweries claimed compensation: their brand had become worthless. The tax authority had to say what a brand is worth: this is how the <b>excess earnings method</b> was born, still called the “Treasury method” by some. In <b>Revenue Ruling 59-60</b> of 1959 the authority wrote down what a valuer has to consider in the case of a family company, and this list is used in courts to this day. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: value depends on who asks, and why</h3>
<p>The valuation of a private company always has a purpose, and the purpose determines the definition of value. Different numbers are right for a sale, for tax and for a divorce.</p>
<table class="t"><tr><th>Reason</th><th>Examples</th></tr>
<tr><td><b>Transaction</b></td><td>venture capital, IPO, sale, bankruptcy, share-based pay</td></tr>
<tr><td><b>Compliance</b></td><td>goodwill impairment test, tax, inheritance</td></tr>
<tr><td><b>Litigation</b></td><td>divorce, damages, shareholder disputes</td></tr></table>
<div class="compare">
<div><h4>Company-specific differences</h4><p>Earlier stage, smaller, thin management, long horizon (fewer quarterly expectations), less information, tax-driven accounts. Partly good, partly bad.</p></div>
<div><h4>Share-specific differences</h4><p>Few potential buyers, restrictions on sale, concentrated control that may harm minority owners. Almost always reduce value.</p></div>
</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The definition of value is clear:</b> fair market value, investment value, fair value under accounting, or in litigation.</p>
<p><b>2. The normalised figures are repeatable</b> even without the owner. If customers follow the owner, they are not.</p>
<p><b>3. Listed peers are comparable</b> after correction for size and risk.</p>
<p><b>4. Discounts match the starting value.</b> Whoever begins with a minority price must not subtract DLOC again.</p>
</div>`],
      ['pv-norm', 'Cleaning the accounts', 'Normalised earnings and cash flow', T`
<viz norm>
<table class="t"><tr><th>What to look for</th><th>Correction</th></tr>
<tr><td>pay of the owner and relatives</td><td>to the market level</td></tr>
<tr><td>personal expenses</td><td>out</td></tr>
<tr><td>real estate</td><td>market rent as cost, value of property separately</td></tr>
<tr><td>one-off items</td><td>out</td></tr>
<tr><td>inventory method, depreciation</td><td>comparable with peers</td></tr></table>
<p><b>Cash flow forecasts:</b> several scenarios (an early-stage company may even fail), managers’ forecasts are biased, and FCFF is better than FCFE when the capital structure is changing, because the WACC is less sensitive to it.</p>`],
      ['pv-rate', 'Discount rate', 'The discount rate', T`
<viz rate>
<table class="t"><tr><th>Question</th><th>Answer</th></tr>
<tr><td>CAPM?</td><td>rarely alone: beta cannot be measured; for a company that will never be listed it is questionable</td></tr>
<tr><td>Size premium?</td><td>yes, but without the distress premium contained in small listed companies</td></tr>
<tr><td>Debt?</td><td>a private company gets less, and dearer: higher equity weight, higher WACC</td></tr>
<tr><td>Whose WACC?</td><td>the <b>target’s</b>, not the acquirer’s</td></tr>
<tr><td>Uncertain forecasts?</td><td>risk premium, or better: scenarios</td></tr></table>`],
      ['pv-meth', 'Three approaches', 'Three approaches to value', T`
<viz app>
<h3>Income approach</h3>
<table class="t"><tr><th>Method</th><th>Substance</th></tr>
<tr><td><b>Free cash flow</b></td><td>year-by-year forecast + terminal value</td></tr>
<tr><td><b>Capitalised cash flow</b></td><td>one stage: FCFF₁/(WACC − g); if growth is stable and there is no forecast</td></tr>
<tr><td><b>Excess earnings</b></td><td>tangible assets + value of intangibles; for small companies</td></tr></table>
<viz exc>
<h3>Market approach</h3>
<table class="t"><tr><th>Method</th><th>Source</th><th>Watch out</th></tr>
<tr><td><b>Guideline public companies (GPCM)</b></td><td>multiples of listed companies</td><td>minority price: a control premium has to be added; many data</td></tr>
<tr><td><b>Guideline transactions (GTM)</b></td><td>sales of whole companies</td><td>control is included; synergies, contingent payment, payment in shares, old data</td></tr>
<tr><td><b>Prior transactions (PTM)</b></td><td>earlier sales of the company’s own shares</td><td>good if recent and between independent parties</td></tr></table>
<h3>Asset-based approach</h3>
<p>Value of assets minus liabilities. Usually the lowest value for a going concern. Suitable for: natural resources, holding companies, very small or very early-stage companies, and in financial distress.</p>`],
      ['pv-disc', 'Discounts', 'Discounts and premiums', T`
<viz disc>
<table class="t"><tr><th>Starting value</th><th>We want: control</th><th>We want: minority, not marketable</th></tr>
<tr><td>whole company sold (GTM)</td><td>nothing</td><td>DLOC, DLOM</td></tr>
<tr><td>listed shares (GPCM)</td><td>+ control premium</td><td>only DLOM</td></tr>
<tr><td>cash flow with control</td><td>nothing</td><td>DLOC, DLOM</td></tr></table>
<viz put>
<p>DLOM is larger: if a sale is a long way off, if there is no dividend, if risk is high, if the articles of association restrict the sale.</p>`],
      ['pv-prac', 'In practice', 'How is it done in practice? Three children, one bakery', T`
<ol class="steps">
<li><b>Task</b><span class="who">valuer</span><p>The founder has died. Tax has to be paid on inheritance, and one of the children wants to be bought out. Fair market value.</p></li>
<li><b>Normalising</b><p>EBITDA 1.10 million reported. Founder’s pay above market 0.14, grandchildren 0.05, new oven moved to costs 0.06: 1.35 million.</p></li>
<li><b>Income approach</b><p>WACC 14%, growth 2.5%: 6.9 million.</p></li>
<li><b>Market approach</b><p>Four bakeries sold: 4.8 to 5.6 times EBITDA. 5.2 · 1.35 = 7.0 million.</p></li>
<li><b>Whole</b><p>7.0 million, minus debt of 1.0: 6.0 million.</p></li>
<li><b>One third</b><p>For the tax authority: 2.0 · 0.83 · 0.78 = 1.29 million. A minority stake that cannot be sold.</p></li>
<li><b>Dispute</b><span class="who">the child selling</span><p>“For the other two this gives a majority!” They agree on 1.7. The authority accepts 1.4.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { norm: vizNorm, rate: vizRate, app: vizApp, exc: vizExc, disc: vizDisc, put: vizPut },
    qa: [
      ['How do private and public companies differ from the point of view of valuation?', 'Company-specific: the private one is usually smaller, at an earlier stage, with thinner management, owners often manage it, reports are less detailed and motivated by tax, but the horizon may be longer. Share-specific: it has no liquid market, sale may be restricted, and control is concentrated. The latter mostly reduce value.', ['company-specific', 'share-specific', 'liquidity and control']],
      ['Why and how are earnings normalised?', 'Because the accounts reflect the decisions of the owner, not the ability of the company to earn. We adjust owner’s pay, personal expenses, rents and transactions with related parties to market level, remove non-recurring items, and treat real estate separately. For a strategic buyer synergies can also be added, for a financial buyer not.', ['market levels', 'non-recurring', 'strategic vs financial']],
      ['Compare the three approaches.', 'The income approach discounts future cash flow: free cash flow, capitalised cash flow or excess earnings method. The market approach uses multiples: of listed companies, of acquisitions or of the company’s own earlier transactions. The asset-based one takes the value of assets minus liabilities; it usually gives the lowest value for a going concern, and suits holding companies, resource companies and early or distressed companies.', ['income: FCF, CCF, EEM', 'market: GPCM, GTM, PTM', 'asset-based']],
      ['How is the discount rate determined for a private company?', 'With the expanded CAPM, i.e. peers’ beta plus size and company-specific premiums, or with the build-up method, which uses an industry premium instead of beta. The capital structure and WACC of the target are needed, not of the acquirer. Private companies obtain less and more expensive debt, so their WACC is higher.', ['expanded CAPM', 'build-up', 'target’s WACC']],
      ['Explain DLOC and DLOM, and how to combine them.', 'DLOC is applied if the starting value contains control but we value a minority stake; it can be derived from the control premium: 1 − 1/(1 + premium). DLOM reflects that the stake cannot be sold quickly; it can be estimated from restricted shares, prices before IPOs and put options. They are applied one after the other: total = 1 − (1 − DLOC)(1 − DLOM).', ['1 − 1/(1 + CP)', 'restricted stock, pre-IPO, put', 'multiplicative']],
    ],
    probs: [
      ['Normalised free cash flow', 'EBIT 500, owner’s pay 260 (market 160), rent paid to the owner 40 (market 70), lawsuit 50 (one-off). Depreciation 80, investment 90, working capital 10, tax 25%. FCFF?', [
        ['EBIT', T`$$500 + 100 - 30 + 50 = 620$$`],
        ['FCFF', T`$$620\cdot 0.75 + 80 - 90 - 10 = 445$$`]]],
      ['Capitalised cash flow', 'FCFF 445 (last year), growth 3%, WACC 15%, debt 700. Equity?', [
        ['Firm', T`$$\frac{445\cdot 1.03}{0.12} = 3820$$`],
        ['Equity', T`$$3820 - 700 = 3120$$`]]],
      ['Excess earnings', 'Working capital 300 (5%), fixed assets 900 (11%), normalised earnings 170, required return on intangibles 20%, growth 4%. Value of the firm?', [
        ['Excess', T`$$170 - 15 - 99 = 56$$`],
        ['Intangibles', T`$$\frac{56\cdot 1.04}{0.16} = 364$$`],
        ['Firm', T`$$300 + 900 + 364 = 1564$$`]]],
      ['Guideline public companies', 'Peers’ EV/EBITDA 9; because of size and risk we use 25% less. Usual control premium 20% on equity. EBITDA 4 million, debt 6 million. Value of 100% of equity with control? And with the simplification that the premium applies to the multiple?', [
        ['Adjusted multiple', T`$$9\cdot 0.75 = 6.75 \Rightarrow \text{firm: } 27.0$$`],
        ['Equity, with premium', T`$$(27 - 6)\cdot 1.2 = 25.2$$`],
        ['Premium on the multiple', T`$$27\cdot 1.2 - 6 = 26.4$$ They differ: it always has to be clarified what the premium refers to.`]]],
      ['Discounts', 'Equity with control 8 million. 15% stake, control premium 30%, DLOM 20%. Value?', [
        ['DLOC', T`$$1 - \frac{1}{1.3} = 23.1\%$$`],
        ['Total', T`$$1 - 0.769\cdot 0.80 = 38.5\%$$`],
        ['Stake', T`$$8\cdot 0.15\cdot 0.615 = 0.74\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Valeria Kone values Montrose Dairy, a family company. Reported EBITDA is 6.0 million; the owner’s pay is 0.9 million (market level 0.4), a one-off fire damage of 0.3 is among the costs, and the plant is rented from the owner for 0.2 million below the market rent. Data: risk-free rate 4%, equity risk premium 5%, peers’ beta 0.9, industry premium −0.5%, size premium 4%, company-specific premium 2%. Similar listed dairies are valued at 8.0 times EBITDA; Valeria reduces this by 20% for risk and growth. Montrose has debt of 8 million. The control premium in the industry is 25%. The first task is to value the whole company for a competitor, the second to value a 10% stake for a cousin; DLOM is 30%.</p>',
    mcq: [
      ['Normalised EBITDA:', ['6.6 million', '7.0 million', '6.8 million'], 0, '6.0 + 0.5 + 0.3 − 0.2.'],
      ['Cost of equity by the expanded CAPM:', ['14.5%', '8.5%', '15.0%'], 0, '4 + 4.5 + 4 + 2.'],
      ['By the build-up method:', ['14.5%', '15.0%', '13.5%'], 0, '4 + 5 − 0.5 + 4 + 2.'],
      ['Firm value by listed peers, without the control premium:', ['42.2 million', '52.8 million', '33.8 million'], 0, '8·0.8·6.6.'],
      ['Equity with control, if the premium is applied to equity:', ['42.8 million', '34.2 million', '52.8 million'], 0, '(42.24 − 8)·1.25.'],
      ['DLOC implied by the control premium:', ['20%', '25%', '15%'], 0, '1 − 1/1.25.'],
      ['Value of the cousin’s 10% stake:', ['2.4 million', '3.4 million', '3.0 million'], 0, '42.8·0.1·0.8·0.7.'],
      ['For the competitor the highest price may be determined by:', ['investment value with synergies', 'liquidation value', 'DLOM'], 0, 'A competitor can achieve savings that others cannot. For this buyer Montrose may therefore be worth more than its fair market value.'],
      ['Which method already contains control?', ['guideline public companies', 'guideline transactions', 'neither'], 1, 'In guideline transactions entire companies were bought, so the control premium is contained in the price. Prices of listed companies are for minority stakes.'],
      ['The discount rate in the acquisition should be based on the risk of:', ['the competitor', 'Montrose', 'the average of both'], 1, 'The rate follows the risk of the cash flows being bought. If the buyer used its own rate, it would make a risky target look too valuable.'],
      ['The method in which working capital, fixed assets and intangibles are valued separately:', ['excess earnings', 'capitalised cash flow', 'prior transactions'], 0, 'First, the normal returns on working capital and fixed assets are deducted. What remains is attributed to the intangibles and capitalised.'],
      ['The least suitable approach for a profitable, growing dairy:', ['income', 'market', 'asset-based'], 2, 'The value of a growing dairy lies in its future earnings. The asset approach suits holding companies, small firms or those in liquidation.'],
    ],
    sum: {
      formulas: [['capitalised cash flow', T`$\dfrac{FCFF_1}{WACC - g}$`, ''], ['expanded CAPM', T`$r_f + \beta\,ERP + SP + CSP$`, 'peers’ beta'], ['build-up', T`$r_f + ERP + IP + SP + CSP$`, 'without beta'], ['excess earnings', T`$WC + FA + \dfrac{(E - r_w WC - r_a FA)(1+g)}{r_i - g}$`, 'r: required return on each group'], ['DLOC', T`$1 - \dfrac{1}{1 + CP}$`, 'from the control premium'], ['total discount', T`$1 - (1-DLOC)(1-DLOM)$`, 'not a sum']],
      mistakes: [['Adding the discounts.', 'Multiplicatively.'], ['WACC of the acquirer.', 'Of the target.'], ['DLOC on a price of listed shares.', 'That is already a minority price.'], ['Lower rent than market: no correction.', 'Earnings are overstated by it.']],
      terms: [['normalised earnings', 'at market prices, without one-offs'], ['GPCM, GTM, PTM', 'listed peers, transactions, own earlier sales'], ['DLOC, DLOM', 'lack of control, marketability'], ['fair market value', 'informed, willing, unforced parties'], ['strategic buyer', 'with synergies'], ['capitalisation rate', 'r − g']],
      goals: [['Differences, purposes, definitions', '<a href="#pv-theory">Theory</a>, T1'], ['Normalising, cash flow', '<a href="#pv-norm">Part 1</a>, T2, P1'], ['Discount rate', '<a href="#pv-rate">Part 2</a>, T4'], ['Three approaches, methods', '<a href="#pv-meth">Part 3</a>, T3, P2–P4'], ['Discounts and premiums', '<a href="#pv-disc">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2eq/residual">Residual Income Valuation</a>.',
    },
    defs: { C: ['Discount for lack of control', ''], M: ['Discount for lack of marketability', ''], V: ['Value', 'Of the stake, and of the whole company.'], w: ['Weighted average cost of capital', ''], F: ['Free cash flow to the firm', ''], g: ['Growth', ''], r: ['Risk-free rate', ''], b: ['Beta of peers', ''], E: ['Equity risk premium', ''], S: ['Size premium', ''], I: ['Industry premium', ''], K: ['Company-specific premium', ''], P: ['Control premium', ''], W: ['Working capital', ''], A: ['Fixed assets', ''], q: ['Required return on the asset group', 'w: working capital, a: fixed assets, i: intangibles.'], e: ['Normalised earnings', ''] },
    symbols: [['DLOC', 'C'], ['DLOM', 'M'], [T`V_{\text{whole}}`, 'V'], ['V', 'V'], ['WACC', 'w'], ['FCFF_1', 'F'], ['ERP', 'E'], ['CSP', 'K'], ['SP', 'S'], ['IP', 'I'], ['CP', 'P'], ['WC', 'W'], ['FA', 'A'], ['r_w', 'q'], ['r_i', 'q'], ['r_a', 'q'], ['r_f', 'r'], [T`\beta`, 'b'], ['g', 'g']],
    terms: [['EBITDA', 'Earnings before interest, taxes, depreciation and amortisation.'], ['EBIT', 'Earnings before interest and taxes.'], ['FCFF', 'Free cash flow to the firm.'], ['CAPM', 'Capital asset pricing model.'], ['synergies', 'Extra value of combining two companies.'], ['restricted shares', 'Shares that cannot be sold for a time.'], ['IPO', 'First sale of shares to the public.'], ['put option', 'Right to sell at a fixed price.']],
  });
})();
