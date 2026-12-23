/* CFA Level II · Corporate Issuers · Cost of Capital: Advanced Topics
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace, rng, normal, mean, sdev } = KT.tools;

  function vizW(root) {
    const f = frame(root, 'Weighted average cost of capital', 'The price of every unit of money used by the company.');
    const w = slider(f.ctr, { label: 'Debt, % of capital (market value)', min: 0, max: 0.8, step: 0.01, value: 0.3, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Cost of debt before tax', min: 0.01, max: 0.14, step: 0.0025, value: 0.06, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Cost of equity', min: 0.04, max: 0.25, step: 0.0025, value: 0.11, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const a = w.value * d.value * (1 - t.value), b = (1 - w.value) * e.value, W = a + b, z = v => Math.min(100, v / 0.25 * 100);
      f.plot.innerHTML = bars([{ label: 'From debt', w: z(a), color: C1, text: p2(a) }, { label: 'From equity', off: z(a), w: z(b), color: C2, text: p2(b) }, { label: 'WACC', w: z(W), color: C4, text: p2(W) }]);
      f.out.innerHTML = `<span>WACC: <b>${p2(W)}</b></span><span>Value of 100 a year for ever: <b>${n0(100 / W)}</b></span><span>With a WACC higher by 0.5 point: <b>${n0(100 / (W + 0.005))}</b></span>`;
      explain(f.calc, [
        ['Debt is cheaper after tax, because interest can be deducted:', T`${P(d.value, 2)}\cdot(1 - ${P(t.value, 0)}) = ${P(d.value * (1 - t.value), 2)}`],
        ['Weighted average with market values:', T`WACC = ${F(w.value, 2)}\cdot ${P(d.value * (1 - t.value), 2)} + ${F(1 - w.value, 2)}\cdot ${P(e.value, 2)} = ${P(W, 2)}`],
        ['Do not believe the slider entirely: in reality, if we raise debt, both the cost of debt and that of equity grow. That is why there is no company with 100% debt.', null],
      ]);
    }
    upd();
  }

  function vizKd(root) {
    const f = frame(root, 'What would the bank ask for?', 'Our company has no traded bond. Similar bonds with a BBB rating: 4 years, 5.10%; 8 years, 5.90%. Government bond at the same maturity: 3.2% and 3.6%.');
    const n = slider(f.ctr, { label: 'Maturity of our debt, years', min: 4, max: 8, step: 0.5, value: 6, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Difference in rating (notches worse)', min: -2, max: 4, step: 1, value: 0, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Country risk premium', min: 0, max: 0.06, step: 0.0025, value: 0, format: p2 }, upd);
    function upd() {
      const y = 0.051 + (n.value - 4) / 4 * 0.008, k = y + r.value * 0.0035 + c.value, X = linspace(4, 8, 20);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [3.5, 8.5], label: 'Maturity, years', format: n0 }, y: { domain: [0.03, Math.max(0.075, k + 0.005)], label: 'Yield', format: p1 }, legend: [{ label: 'similar bonds', color: C1 }, { label: 'government bond', color: MUTED }, { label: 'our cost of debt', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, 0.032 + (x - 4) / 4 * 0.004]), color: MUTED, width: 2 }, { type: 'line', data: X.map(x => [x, 0.051 + (x - 4) / 4 * 0.008]), color: C1, width: 3 }, { type: 'points', data: [[4, 0.051], [8, 0.059]], color: C1, r: 6 }, { type: 'points', data: [[n.value, k]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Estimated cost of debt: <b>${p2(k)}</b></span><span>Spread above the government bond: <b>${n0((k - 0.032 - (n.value - 4) / 4 * 0.004) * 10000)} bp</b></span>`;
      explain(f.calc, [
        ['Matrix pricing: linear interpolation between similar bonds.', T`5.10\% + (5.90\% - 5.10\%)\cdot\frac{${F(n.value, 1)} - 4}{8 - 4} = ${P(y, 2)}`],
        ['Correction for rating (here 0.35 point for each notch) and country:', T`${P(y, 2)} + ${FP(r.value, 0)}\cdot 0.35\% + ${P(c.value, 2)} = ${P(k, 2)}`],
        ['If there is not even a rating, we estimate one from interest coverage and leverage, compared with rated companies.', null],
      ]);
    }
    upd();
  }

  function vizLease(root) {
    const f = frame(root, 'Interest hidden in a lease', 'A ship worth 100 million is leased. What rate is behind the payments?');
    const p = slider(f.ctr, { label: 'Yearly payment, million', min: 8, max: 25, step: 0.5, value: 13, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 5, max: 20, step: 1, value: 10, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Residual value, million', min: 0, max: 60, step: 5, value: 20, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Initial costs of the lessor, million', min: 0, max: 10, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const pv = r => Math.abs(r) < 1e-9 ? p.value * n.value + v.value : p.value * (1 - (1 + r) ** -n.value) / r + v.value * (1 + r) ** -n.value, tgt = 100 + c.value; let a = -0.2, b = 0.6; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; pv(m) > tgt ? a = m : b = m; } const r = (a + b) / 2, X = linspace(0.001, 0.25, 60), Y = X.map(x => [x, pv(x)]);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 0.25], label: 'Rate', format: p0 }, y: { domain: [0, Math.max(...Y.map(q => q[1])) * 1.05], label: 'Present value, million', format: n0 }, legend: [{ label: 'value of the payments', color: C1 }, { label: 'price of the ship + costs', color: C4 }], series: [{ type: 'hline', value: tgt, color: C4 }, { type: 'line', data: Y, color: C1, width: 3 }, ...(r > 0 && r < 0.25 ? [{ type: 'points', data: [[r, tgt]], color: C2, r: 8 }] : [])] });
      f.out.innerHTML = `<span>Rate implicit in the lease: <b>${p2(r)}</b></span><span>${r < 0 ? 'The lessor would lose money: such a contract would not exist' : ''}</span>`;
      explain(f.calc, [
        ['The rate at which the value of what the lessor receives equals what it spends:', T`\sum_{t=1}^{${n.value}}\frac{${F(p.value, 1)}}{(1 + r)^t} + \frac{${v.value}}{(1 + r)^{${n.value}}} = 100 + ${c.value}`],
        ['By trial (internal rate of return):', T`r = ${P(r, 2)}`],
        ['If the terms of the lease are not known, the incremental borrowing rate is used: what the company would pay for a secured loan with the same maturity.', null],
      ]);
    }
    upd();
  }

  function vizHist(root) {
    const f = frame(root, 'What does the past say about the premium?', 'Simulated market: the real yearly premium is 5%, the standard deviation 18%. How close does an investor get from the data?');
    const n = slider(f.ctr, { label: 'Years of data', min: 10, max: 200, step: 5, value: 50, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Another world (seed)', min: 1, max: 30, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const r = rng(s.value * 77 + 5), X = Array.from({ length: 200 }, () => 0.05 + 0.18 * normal(r)), D = []; let sum = 0; for (let i = 0; i < 200; i++) { sum += X[i]; if (i > 3) D.push([i + 1, sum / (i + 1)]); }
      const S = X.slice(0, n.value), m = mean(S), sd = sdev(S), g = Math.exp(mean(S.map(x => Math.log(Math.max(0.05, 1 + x))))) - 1, se = sd / Math.sqrt(n.value);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [5, 200], label: 'Years of data', format: n0 }, y: { domain: [-0.1, 0.2], label: 'Average premium', format: p0 }, legend: [{ label: 'estimate', color: C1 }, { label: 'true premium', color: C4 }], series: [KT.tools.band(linspace(5, 200, 80), x => 0.05 - 2 * 0.18 / Math.sqrt(x), x => 0.05 + 2 * 0.18 / Math.sqrt(x), MUTED, 0.2), { type: 'hline', value: 0.05, color: C4 }, { type: 'line', data: D.map(q => [q[0], Math.max(-0.1, Math.min(0.2, q[1]))]), color: C1, width: 3 }, { type: 'vline', value: n.value, color: C2 }] });
      f.out.innerHTML = `<span>Arithmetic mean: <b>${p1(m)}</b></span><span>Geometric mean: <b>${p1(g)}</b></span><span>Standard error: <b>±${p1(se)}</b></span>`;
      explain(f.calc, [
        ['Standard error of the average:', T`\frac{${P(sd, 1)}}{\sqrt{${n.value}}} = ${P(se, 1)}`],
        ['The 95% interval:', T`${P(m, 1)} \pm 2\cdot ${P(se, 1)} = ${P(m - 2 * se, 1)}\ \text{to}\ ${P(m + 2 * se, 1)}`],
        ['The geometric mean is lower, by about half of the variance. It estimates final wealth better; the arithmetic one the expected return of the next year.', T`${P(m, 1)} - \frac{${F(sd, 3)}^2}{2} \approx ${P(m - sd * sd / 2, 1)}`],
        ['More years mean a more accurate average, but old years may be of a different world. This is the choice we always face.', null],
      ]);
    }
    upd();
  }

  function vizGK(root) {
    const f = frame(root, 'Grinold–Kroner: the premium from building blocks', 'What can an equity market give in the next ten years?');
    const d = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Yearly change in the number of shares', min: -0.03, max: 0.03, step: 0.0025, value: -0.005, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Inflation', min: 0, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Real growth of earnings (GDP)', min: -0.01, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Yearly change of P/E', min: -0.04, max: 0.04, step: 0.0025, value: -0.005, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.07, step: 0.0025, value: 0.03, format: p2 }, upd);
    function upd() {
      const inc = d.value - s.value, nom = i.value + g.value, tot = inc + nom + p.value, z = v => ({ off: v < 0 ? 25 + Math.max(-25, v / 0.16 * 75) : 25, w: Math.min(v < 0 ? 25 : 75, Math.abs(v) / 0.16 * 75) });
      f.plot.innerHTML = bars([{ label: 'Income: dividends + net buybacks', ...z(inc), color: C1, text: p2(inc) }, { label: 'Growth: inflation + real', ...z(nom), color: C3, text: p2(nom) }, { label: 'Revaluation: P/E', ...z(p.value), color: C4, text: p2(p.value) }, { label: 'Expected return', ...z(tot), color: MUTED, text: p2(tot) }, { label: 'Equity risk premium', ...z(tot - r.value), color: C2, text: p2(tot - r.value) }]);
      f.out.innerHTML = `<span>Expected equity return: <b>${p2(tot)}</b></span><span>Equity risk premium: <b>${p2(tot - r.value)}</b></span>`;
      explain(f.calc, [
        ['Income: a falling number of shares is a gain for those who stay.', T`${P(d.value, 2)} - ${PP(s.value, 2)} = ${P(inc, 2)}`],
        ['Growth of earnings in nominal terms:', T`${P(i.value, 2)} + ${PP(g.value, 2)} = ${P(nom, 2)}`],
        ['Together with the change in P/E:', T`${P(inc, 2)} + ${P(nom, 2)} + ${PP(p.value, 2)} = ${P(tot, 2)}`],
        ['Minus the risk-free rate:', T`ERP = ${P(tot, 2)} - ${P(r.value, 2)} = ${P(tot - r.value, 2)}`],
        ['The P/E member can only be non-zero for a while. Whoever counts with rising P/E for ever is dreaming.', null],
      ]);
    }
    upd();
  }

  function vizKe(root) {
    const f = frame(root, 'Five answers to one question', 'Required return on the equity of a company, risk-free rate 3%, equity risk premium 5%.');
    const b = slider(f.ctr, { label: 'Beta', min: 0.2, max: 2.5, step: 0.05, value: 1.1, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Size sensitivity (SMB, premium 2%)', min: -0.5, max: 1.5, step: 0.1, value: 0.5, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Value sensitivity (HML, premium 3%)', min: -1, max: 1.5, step: 0.1, value: 0.3, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Yield on the company’s own bond', min: 0.03, max: 0.12, step: 0.0025, value: 0.055, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Private company: size + specific premium', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const k = 0.03 + b.value * 0.05, ff = k + s.value * 0.02 + h.value * 0.03, by = y.value + 0.035, ex = k + c.value, bu = 0.03 + 0.05 + c.value, ddm = 0.03 + 0.06, R = [['CAPM', k, C1], ['Fama–French, three factors', ff, C3], ['Bond yield + 3.5% premium', by, C4], ['Dividend yield 3% + growth 6%', ddm, MUTED], ['Expanded CAPM (private)', ex, C2], ['Build-up (private)', bu, C2]];
      f.plot.innerHTML = bars(R.map(r => ({ label: r[0], w: Math.max(0, Math.min(100, r[1] / 0.28 * 100)), color: r[2], text: p2(r[1]) })));
      const pub = R.slice(0, 4).map(r => r[1]);
      f.out.innerHTML = `<span>Range for a listed company: <b>${p1(Math.min(...pub))}–${p1(Math.max(...pub))}</b></span>`;
      explain(f.calc, [
        ['CAPM:', T`3\% + ${F(b.value, 2)}\cdot 5\% = ${P(k, 2)}`],
        ['Fama–French:', T`${P(k, 2)} + ${FP(s.value, 1)}\cdot 2\% + ${FP(h.value, 1)}\cdot 3\% = ${P(ff, 2)}`],
        ['Bond yield plus risk premium: shareholders want more than the lenders of the same company.', T`${P(y.value, 2)} + 3.5\% = ${P(by, 2)}`],
        ['Private company, expanded CAPM (with the beta of similar listed ones):', T`${P(k, 2)} + ${P(c.value, 1)} = ${P(ex, 2)}`],
        ['Build-up: there is no beta, only the sum of premiums.', T`3\% + 5\% + ${P(c.value, 1)} = ${P(bu, 2)}`],
        ['The methods differ by 2 to 3 points as a rule. A careful analyst therefore gives a range, not one number.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2corp/costcapital', level: 'II',
    kicker: 'CFA Level II · Corporate Issuers',
    title: 'Cost of Capital: Advanced Topics',
    lead: 'The cost of capital is not written on any invoice. Yet it decides which factory is built, and how much a company is worth: half a percentage point up or down changes value by a tenth. This chapter collects the ways in which it can be estimated, even if the company is not listed, has no bonds, and is in a country where we have never been.',
    tex: T`WACC = \htmlClass{c-beta}{w_d\,r_d(1 - t)} + w_p\,r_p + \htmlClass{c-prem}{w_e\,r_e}`,
    legend: [['c-beta', 'debt, cheaper because of tax'], ['c-prem', 'equity: the expensive and uncertain part']],
    story: [
      ['co-fac', '<path d="M16 54 H104 M28 54 V34 H44 V54 M52 54 V22 H68 V54 M76 54 V10 H92 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 26 L60 6" stroke="var(--hero-accent)" stroke-width="4"/>', 'What does it depend on?', 'World and company'],
      ['co-debt', '<rect x="26" y="8" width="68" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M38 22 H82 M38 32 H82 M38 42 H62" stroke="var(--hero-accent)" stroke-width="4"/>', 'Cost of debt', 'Bond, bank, lease'],
      ['co-erp', '<path d="M12 48 C40 46 70 34 108 12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 50 H108" stroke="currentColor" stroke-width="3"/><path d="M88 24 V48" stroke="currentColor" stroke-width="3" stroke-dasharray="4 3"/>', 'Equity risk premium', 'Past and future'],
      ['co-eq', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 L60 8 A24 24 0 0 1 83 38 Z" fill="var(--hero-accent)"/>', 'Cost of equity', 'Listed and private'],
    ],
    secs: [
      ['co-theory', 'Theory', 'Theory: the return expected elsewhere', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Cost of capital</b><p>The return that investors could earn elsewhere at the same risk.</p></div>
<div><b>WACC</b><p>Weighted average of the cost of debt, preferred shares and equity.</p></div>
<div><b>Marginal cost</b><p>The price of the next unit of money, not that of old loans.</p></div>
<div><b>Equity risk premium (ERP)</b><p>What investors expect from shares above the risk-free rate.</p></div>
<div><b>Beta</b><p>Sensitivity to the market.</p></div>
<div><b>Credit spread</b><p>Yield above the government bond because of default risk.</p></div>
<div><b>Rate implicit in the lease</b><p>Interest rate hidden in lease payments.</p></div>
<div><b>Country risk premium</b><p>Extra yield for the risks of a country.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1985 <b>Mehra and Prescott</b> compared the returns of shares and government bonds over ninety years. Shares had earned about 6 percentage points more a year. By their model of reasonable people, 0.35 would have been enough. This is the <b>equity premium puzzle</b>, and to this day there is no generally accepted solution. Which means that the most important number of corporate finance is one that nobody can explain. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: it belongs to the use, not the source</h3>
<p>The cost of capital depends on the risk of what the money is spent on. A bank that finances a casino from cheap deposits still has to require a casino-type return on it. It is therefore not “how much did the money cost us”, but “how much would others ask for this risk”.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Market values are the weights.</b> Not book values. If the target structure is known, that is better.</p>
<p><b>2. The past is similar to the future</b> (historical premium). This is questionable after every crisis.</p>
<p><b>3. Similar companies have similar costs.</b> All matrix pricing and beta estimates are based on this.</p>
<p><b>4. Premiums can be added up.</b> For private companies they often overlap: size, liquidity and specific risk partly mean the same.</p>
</div>`],
      ['co-fac', 'What does it depend on?', 'Factors of the cost of capital', T`
<viz w>
<div class="compare">
<div><h4>From above (macro)</h4><p><b>Availability of capital:</b> deep, liquid markets make it cheaper.<br><b>Market conditions:</b> level of interest rates, spreads, inflation, exchange rate.<br><b>Law and regulation:</b> common-law countries, with stronger protection of investors, are usually cheaper.<br><b>Tax:</b> the higher the rate, the more valuable the deduction of interest.</p></div>
<div><h4>From below (company)</h4><p><b>Business risk:</b> stable revenue (subscription), few large customers, governance, ESG.<br><b>Assets:</b> tangible, saleable collateral makes it cheaper.<br><b>Financial strength:</b> profitability, leverage, coverage.<br><b>Features of securities:</b> callability is dearer for the issuer, put and conversion rights cheaper; cumulative preferred shares cheaper than non-cumulative.</p></div>
</div>`],
      ['co-debt', 'Cost of debt', 'Cost of debt', T`
<table class="t"><tr><th>Situation</th><th>Method</th></tr>
<tr><td>traded straight bond</td><td>yield to maturity of the longest (liquid) bond</td></tr>
<tr><td>rated, but not traded</td><td>matrix pricing: yield of bonds with the same rating and maturity</td></tr>
<tr><td>no rating</td><td>inferred (synthetic) rating from coverage and leverage</td></tr>
<tr><td>bank loan</td><td>rate of a <i>new</i> loan; the old one is no guide</td></tr>
<tr><td>lease</td><td>rate implicit in the lease, or incremental borrowing rate</td></tr>
<tr><td>foreign company</td><td>+ country risk premium</td></tr></table>
<viz kd>
<viz lease>`],
      ['co-erp', 'Equity risk premium', 'Equity risk premium: from the past or from the future?', T`
<h3>From the past</h3>
<viz hist>
<table class="t"><tr><th>Decision</th><th>Consideration</th></tr>
<tr><td>which index?</td><td>broad, market-value weighted; beware of <b>survivorship bias</b>, which overstates the premium</td></tr>
<tr><td>how long a period?</td><td>long: more accurate; short: more relevant. Changes in volatility make the series <b>non-stationary</b>.</td></tr>
<tr><td>arithmetic or geometric?</td><td>next year: arithmetic; long term, final wealth: geometric (lower)</td></tr>
<tr><td>short bill or long bond?</td><td>shares are long-lived, therefore usually the long bond (lower premium). The one used here has to be used in the CAPM too.</td></tr></table>
<h3>From the future</h3>
<table class="t"><tr><th>Method</th><th>Weakness</th></tr>
<tr><td><b>Survey</b> of experts</td><td>recency: after good years everyone expects good ones</td></tr>
<tr><td><b>Dividend discount model:</b> dividend yield + growth − risk-free rate</td><td>stable growth is assumed; in fast-growing markets a multi-stage version is needed</td></tr>
<tr><td><b>Macroeconomic model</b> (Grinold–Kroner)</td><td>errors in the forecasts</td></tr></table>
<div class="fcard"><span class="flabel">Grinold–Kroner</span>$$ERP = \left[DY - \Delta S + i + g + \Delta(P/E)\right] - r_f$$</div>
<viz gk>`],
      ['co-eq', 'Cost of equity', 'Cost of equity: listed and private companies', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">CAPM</span>$$\footnotesize r_e = r_f + \beta\,ERP$$</div>
<div class="fcard"><span class="flabel">Fama–French, three factors</span>$$\scriptsize r_f + \beta_1 ERP + \beta_2 SMB + \beta_3 HML$$<p>Five factors: + RMW + CMA.</p></div>
<div class="fcard"><span class="flabel">Dividend discount</span>$$\footnotesize r_e = \frac{D_1}{P_0} + g$$</div>
</div>
<viz ke>
<table class="t"><tr><th>Private company</th><th>What is added?</th></tr>
<tr><td><b>Expanded CAPM</b></td><td>CAPM with the beta of listed peers + size premium + specific company premium</td></tr>
<tr><td><b>Build-up</b></td><td>risk-free + ERP + size + industry + specific; no beta</td></tr>
<tr><td><b>International</b></td><td>country spread model: + yield spread of government bonds, scaled by the ratio of volatility of shares and bonds; or global CAPM, extended with an exchange rate factor</td></tr></table>
<p><b>Specific risk:</b> small customer base, dependence on one manager, poor reporting, limited access to capital, shares that cannot be sold.</p>`],
      ['co-prac', 'In practice', 'How is it done in practice? A family brewery', T`
<ol class="steps">
<li><b>Order</b><span class="who">valuer</span><p>The family wants to sell 40%. What should the discount rate be?</p></li>
<li><b>Peers</b><p>Five listed breweries: unlevered beta 0.62 on average. With the debt ratio of the family company 0.80.</p></li>
<li><b>CAPM</b><p>3.2% + 0.80 · 5.5% = 7.6%.</p></li>
<li><b>Premiums</b><p>Size 3%, dependence on the owner and on one supermarket chain 2.5%. Total 13.1%.</p></li>
<li><b>Debt</b><p>The bank offers 6.9% for a new loan, though the old one is at 3.1%. The new one counts.</p></li>
<li><b>WACC</b><p>25% debt: 0.25 · 6.9 · 0.75 + 0.75 · 13.1 = 11.1%.</p></li>
<li><b>Opponent</b><span class="who">buyer’s valuer</span><p>15%. They argue for two hours about the specific premium. They agree on 12%.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { w: vizW, kd: vizKd, lease: vizLease, hist: vizHist, gk: vizGK, ke: vizKe },
    qa: [
      ['What factors affect the cost of capital?', 'Top-down: availability of capital, market conditions (interest rates, spreads, inflation), law and regulation, and tax. Bottom-up: business risk, such as stability of revenue and customer concentration; nature and liquidity of assets as collateral; financial strength; and features of securities, such as call, put or conversion options. With riskier and less protected investors the required return rises.', ['macro factors', 'company factors', 'security features']],
      ['How can the cost of debt be estimated if the bond is not traded?', 'With matrix pricing: yields of traded bonds with the same rating and similar maturity, with interpolation. If there is no rating, one can be inferred from ratios such as interest coverage and leverage. For bank loans the rate of a new loan is relevant. For leases the rate implicit in the lease, or the incremental borrowing rate. For foreign issuers a country risk premium is added.', ['matrix pricing', 'synthetic rating', 'marginal rate']],
      ['Compare historical and forward-looking estimates of the equity risk premium.', 'The historical one is objective and simple, but its result depends on the index, the period, the type of average and the risk-free rate, and it may be distorted by survivorship bias and by non-stationarity. The forward-looking one uses current expectations by survey, dividend discount model or macroeconomic model; it is not distorted by the past, but contains errors of forecasts and models, and behavioural biases.', ['objective but biased', 'survey, DDM, macro', 'forecast errors']],
      ['Explain the Grinold–Kroner model.', 'It builds the expected return of equities from parts: dividend yield, minus the change in the number of shares (net buybacks increase return), plus inflation, plus real growth of earnings, plus the change in the P/E ratio. Subtracting the risk-free rate gives the equity risk premium. Its advantage is transparency: every assumption can be discussed separately.', ['income, growth, revaluation', 'buybacks', 'minus risk-free rate']],
      ['How is the required return for a private company estimated?', 'With the expanded CAPM: the beta of listed peers, relevered for the company’s own structure, plus a size premium and a specific company premium. Or with the build-up method, which contains no beta, but adds an industry premium to the risk-free rate, the equity risk premium and the size premium. Specific factors are for example dependence on one person, few customers or weak reporting.', ['expanded CAPM', 'build-up', 'specific risks']],
    ],
    probs: [
      ['Matrix pricing', 'BB bonds: 5 years, yields 6.4% and 6.8%; 10 years, 7.5% and 7.9%. Yield of a 7-year BB bond? After-tax cost at 25%?', [
        ['Averages', T`$$6.6\%\ \text{and}\ 7.7\%$$`],
        ['Interpolation', T`$$6.6 + (7.7 - 6.6)\cdot\frac{2}{5} = 7.04\%$$`],
        ['After tax', T`$$7.04\cdot 0.75 = 5.28\%$$`]]],
      ['Lease', 'A machine is worth 50, the initial cost of the lessor is 1. Payment 12 a year for 5 years, residual value 5. What is the rate implicit in the lease? (Start with 9%.)', [
        ['At 9%', T`$$12\cdot 3.8897 + \frac{5}{1.09^5} = 46.68 + 3.25 = 49.93$$`],
        ['Needed', T`$$51$$ So the rate is lower.`],
        ['At 8.2%', T`$$12\cdot 3.9721 + \frac{5}{1.082^5} = 47.67 + 3.37 = 51.04$$ The rate is about 8.2%.`]]],
      ['Equity risk premium', 'Dividend yield 2.4%, net buybacks 1.0% a year, inflation 2.2%, real growth 1.8%, P/E falls by 0.6% a year, long bond 3.6%. Premium?', [
        ['Return', T`$$2.4 + 1.0 + 2.2 + 1.8 - 0.6 = 6.8\%$$`],
        ['Premium', T`$$6.8 - 3.6 = 3.2\%$$`]]],
      ['Fama–French', 'Risk-free 2.5%, ERP 5.5%, SMB 2.1%, HML 3.4%, RMW 3.0%, CMA 2.4%. Coefficients: 1.05, −0.20, 0.60, 0.40, 0.10. CAPM beta 1.15. Returns by the models?', [
        ['CAPM', T`$$2.5 + 1.15\cdot 5.5 = 8.8\%$$`],
        ['Three factors', T`$$2.5 + 5.78 - 0.42 + 2.04 = 9.9\%$$`],
        ['Five factors', T`$$9.9 + 1.20 + 0.24 = 11.3\%$$`]]],
      ['WACC of a private company', 'Risk-free 3%, ERP 5%, peers’ unlevered beta 0.9, target debt/equity 0.5, tax 20%, size premium 3%, specific 2%, cost of debt 7%. WACC?', [
        ['Relevered beta', T`$$0.9\cdot(1 + 0.8\cdot 0.5) = 1.26$$`],
        ['Cost of equity', T`$$3 + 1.26\cdot 5 + 3 + 2 = 14.3\%$$`],
        ['WACC', T`$$\tfrac13\cdot 7\cdot 0.8 + \tfrac23\cdot 14.3 = 1.87 + 9.53 = 11.4\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Kofi Mensah estimates the cost of capital of Lumen, a listed maker of lamps. Data: long government bond yield 3.5%; beta 1.2; historical equity risk premium 5.8% (arithmetic, against long bonds). Forecasts for the market: dividend yield 2.1%, number of shares falling by 0.4% a year, inflation 2.3%, real growth 1.9%, P/E unchanged. Lumen’s 7-year BBB bond is hardly traded; similar 5-year bonds yield 5.0%, 10-year ones 5.9%. Tax rate 21%; market value of debt 400 million, of equity 1,200 million. Fama–French sensitivities for Lumen: market 1.1, SMB 0.4, HML −0.2; premiums SMB 1.8%, HML 3.0%.</p>',
    mcq: [
      ['Equity risk premium by the Grinold–Kroner model:', ['2.4%', '3.2%', '6.7%'], 1, '2.1 + 0.4 + 2.3 + 1.9 − 3.5.'],
      ['Cost of equity by the CAPM with the historical premium:', ['10.5%', '9.3%', '7.3%'], 0, '3.5 + 1.2·5.8.'],
      ['Cost of equity by Fama–French (historical premium):', ['10.0%', '9.6%', '10.5%'], 0, '3.5 + 6.38 + 0.72 − 0.60.'],
      ['Estimated yield of Lumen’s bond:', ['5.36%', '5.45%', '5.54%'], 0, '5.0 + 0.9·2/5.'],
      ['WACC with the CAPM cost of equity:', ['8.9%', '9.2%', '7.9%'], 0, '0.25·5.36·0.79 + 0.75·10.46.'],
      ['Had he used the geometric mean, the premium would be:', ['higher', 'lower', 'the same'], 1, 'The geometric mean is always below the arithmetic mean if returns fluctuate, by approximately half the variance.'],
      ['An index that leaves out bankrupt companies makes the historical premium:', ['too high', 'too low', 'unbiased'], 0, 'Survivorship bias.'],
      ['If the bond had an embedded call option, its yield would be:', ['a good estimate of the cost of straight debt', 'higher than the cost of straight debt', 'lower'], 1, 'Holders of a callable bond want a compensation for the right of the issuer to repay. Its yield therefore overstates the cost of straight debt.'],
      ['For a private competitor of Lumen, one should add:', ['size and specific premiums', 'nothing', 'HML'], 0, 'Smaller private companies are riskier and less liquid than listed ones. The build-up method takes this into account with additional premiums.'],
      ['The interest rate on Lumen’s 2019 loan is 2.1%. For the WACC it is:', ['the best estimate', 'irrelevant, since the marginal cost is needed', 'averaged with the bond yield'], 1, 'New projects are financed at today’s terms. What the company once agreed is a sunk condition, not the price of new money.'],
      ['Compared with short bills, using long bonds as the risk-free rate gives an ERP that is:', ['higher', 'lower', 'equal'], 1, 'Equity risk premium = market return minus risk-free rate. Long bonds normally yield more than bills, so less remains as premium.'],
      ['A company with specialised, hard-to-sell assets has a cost of debt that is:', ['higher', 'lower', 'unaffected'], 0, 'Lenders look at what they could recover on default. Assets which nobody else can use are poor collateral.'],
    ],
    sum: {
      formulas: [['WACC', T`$w_d r_d(1-t) + w_p r_p + w_e r_e$`, 'market or target weights'], ['Grinold–Kroner', T`$DY - \Delta S + i + g + \Delta(P/E) - r_f$`, 'ERP'], ['CAPM', T`$r_f + \beta\,ERP$`, ''], ['Fama–French', T`$r_f + \beta_1 ERP + \beta_2 SMB + \beta_3 HML$`, '+ RMW + CMA'], ['bond yield plus premium', T`$r_d + RP$`, 'usually 3–4%'], ['private', T`CAPM + size + specific; or $r_f$ + ERP + size + industry + specific`, 'expanded CAPM; build-up']],
      mistakes: [['Interest on the old loan is the cost of debt.', 'The marginal rate is.'], ['Beta in the build-up method.', 'There is none.'], ['Fewer shares: minus.', 'A falling number increases return.'], ['ERP against bills, CAPM with the bond.', 'Consistently the same.']],
      terms: [['matrix pricing', 'estimate from similar bonds'], ['survivorship bias', 'only winners are in the sample'], ['non-stationary', 'properties of the series change'], ['SMB, HML, RMW, CMA', 'size, value, profitability, investment'], ['implicit rate', 'IRR of the lessor'], ['specific premium', 'own risk of a private company']],
      goals: [['Top-down and bottom-up factors', '<a href="#co-fac">Part 1</a>, T1'], ['Cost of debt', '<a href="#co-debt">Part 2</a>, T2, P1–P2'], ['Historical and forward-looking premium', '<a href="#co-erp">Part 3</a>, T3–T4, P3'], ['Cost of equity, private companies', '<a href="#co-eq">Part 4</a>, T5, P4–P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2corp/esg">ESG Considerations</a>, next: <a href="#/cfa2corp/restructuring">Corporate Restructuring</a>.',
    },
    defs: { W: ['Weighted average cost of capital', ''], w: ['Weights of debt, preferred shares and equity', ''], rd: ['Cost of debt', ''], rp: ['Cost of preferred shares', ''], re: ['Cost of equity', ''], rf: ['Risk-free rate', ''], t: ['Tax rate', ''], E: ['Equity risk premium', ''], b: ['Sensitivity (beta)', ''], S: ['Size factor', 'Small minus big.'], H: ['Value factor', 'High minus low book-to-market.'], DY: ['Dividend yield', ''], dS: ['Change in the number of shares', 'Negative if they are bought back.'], i: ['Inflation', ''], g: ['Growth', ''] },
    symbols: [['WACC', 'W'], [/w_[dpe]/, 'w'], ['r_d', 'rd'], ['r_p', 'rp'], ['r_e', 're'], ['r_f', 'rf'], ['ERP', 'E'], [/\\beta(_\d)?/, 'b'], ['SMB', 'S'], ['HML', 'H'], ['DY', 'DY'], [T`\Delta S`, 'dS'], ['g', 'g'], ['i', 'i']],
    terms: [['CAPM', 'Capital asset pricing model.'], ['yield to maturity', 'Return of a bond held to maturity.'], ['unlevered beta', 'Beta without the effect of debt.'], ['callability', 'The issuer may repay earlier.'], ['cumulative preferred shares', 'Missed dividends have to be paid later.'], ['ERP', 'Equity risk premium.'], ['Specific risk', 'Risk that belongs only to this company.']],
  });
})();
