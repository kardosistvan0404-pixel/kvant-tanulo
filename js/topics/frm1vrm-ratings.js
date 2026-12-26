/* FRM Part I · Valuation and Risk Models · External and Internal Credit Ratings
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizHaz(root) {
    const f = frame(root, 'Hazard rate and default probability', 'The hazard rate may differ between the first years and later.');
    const a = slider(f.ctr, { label: 'Hazard rate, years 1 to 3', min: 0, max: 0.15, step: 0.0025, value: 0.02, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Hazard rate from year 4', min: 0, max: 0.15, step: 0.0025, value: 0.035, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Year considered', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const H = x => a.value * Math.min(x, 3) + b.value * Math.max(0, x - 3), S = x => Math.exp(-H(x)), X = linspace(0, 10, 60), k = t.value, u = S(k - 1) - S(k);
      draw(f.plot, { height: 200, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [0, 1.02], label: 'Probability', format: p0 }, legend: [{ label: 'survival', color: C1 }, { label: 'cumulative default', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, S(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, 1 - S(x)]), color: C2, width: 3 }, { type: 'vline', value: k, color: MUTED }] });
      f.out.innerHTML = `<span>Default by the end of year ${k}: <b>${p2(1 - S(k))}</b></span><span>In year ${k}, seen from today (unconditional): <b>${p2(u)}</b></span><span>In year ${k} if it survives until then (conditional): <b>${p2(u / S(k - 1))}</b></span>`;
      explain(f.calc, [
        ['Survival:', T`e^{-\bar h t} = e^{-${F(H(k), 4)}} = ${F(S(k), 4)}`],
        ['Unconditional probability for year k:', T`${F(S(k - 1), 4)} - ${F(S(k), 4)} = ${P(u, 2)}`],
        ['Conditional:', T`\frac{${F(u, 4)}}{${F(S(k - 1), 4)}} = ${P(u / S(k - 1), 2)}`],
      ]);
    }
    upd();
  }

  const M0 = [[90.8, 8.3, 0.7, 0.1, 0.1, 0, 0, 0], [0.6, 90.6, 7.9, 0.6, 0.1, 0.1, 0.1, 0], [0, 2.1, 91.6, 5.6, 0.4, 0.2, 0, 0.1], [0, 0.2, 4.2, 89.6, 4.7, 0.9, 0.2, 0.2], [0, 0, 0.2, 5.8, 83.8, 8.2, 1.1, 0.9], [0, 0, 0.1, 0.3, 6.2, 82.6, 6.4, 4.4], [0, 0, 0.2, 0.4, 1.2, 14.2, 55.5, 28.5], [0, 0, 0, 0, 0, 0, 0, 100]].map(r => r.map(x => x / 100)), NM = ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'D'];
  const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  function vizTr(root) {
    const f = frame(root, 'Transition matrix over several years', 'Stylised one-year matrix; for several years it is multiplied by itself.');
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 20, step: 1, value: 1, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Rating today', min: 0, max: 6, step: 1, value: 3, format: x => NM[x] }, upd);
    function upd() {
      let M = M0; for (let i = 1; i < n.value; i++) M = mul(M, M0); const v = M[r.value];
      f.plot.innerHTML = '<div class="a"></div><div class="b" style="margin-top:12px"></div>';
      f.plot.querySelector('.a').innerHTML = bars(v.map((x, i) => ({ label: NM[i], w: x * 100, color: i === 7 ? C2 : i === r.value ? C1 : MUTED, text: p2(x) })));
      f.out.innerHTML = `<span>Still ${NM[r.value]}: <b>${p1(v[r.value])}</b></span><span>Defaulted: <b>${p2(v[7])}</b></span><span>Investment grade: <b>${p1(v[0] + v[1] + v[2] + v[3])}</b></span>`;
      explain(f.calc, [
        ['Matrix power:', T`P_{${F(n.value, 0)}} = P_1^{${F(n.value, 0)}}`],
        ['This assumes that the past does not matter. In reality there is <b>momentum</b>: a company that has just been downgraded is more likely to be downgraded again. In a recession the entire matrix shifts to the right.', null],
      ]);
    }
    upd();
  }

  function vizEl(root) {
    const f = frame(root, 'Expected loss of a loan', '');
    const E = slider(f.ctr, { label: 'Exposure (million)', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Hazard rate', min: 0, max: 0.1, step: 0.001, value: 0.015, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const p = 1 - Math.exp(-h.value * t.value), l = E.value * p * (1 - r.value), s = h.value * (1 - r.value);
      f.plot.innerHTML = bars([{ label: 'Default probability', w: p * 150, color: C1, text: p2(p) }, { label: 'Loss given default', w: (1 - r.value) * 90, color: C2, text: p0(1 - r.value) }, { label: 'Expected loss rate', w: p * (1 - r.value) * 150, color: C4, text: p2(p * (1 - r.value)) }]);
      f.out.innerHTML = `<span>Expected loss over ${n0(t.value)} years: <b>${n3(l)} million</b></span><span>Spread needed to cover it: about <b>${n0(s * 1e4)} basis points</b> a year</span>`;
      explain(f.calc, [
        ['Default probability:', T`1 - e^{-${F(h.value, 3)}\cdot ${F(t.value, 0)}} = ${P(p, 2)}`],
        ['Expected loss:', T`${F(E.value, 0)}\cdot ${F(p, 4)}\cdot(1 - ${F(r.value, 2)}) = ${F(l, 3)}`],
        ['Rule of thumb: average hazard rate ≈ spread ÷ (1 − recovery rate).', T`${F(s * 1e4, 0)}\text{ bp} \div ${F(1 - r.value, 2)}`],
      ].filter((x, i) => i < 2 || r.value < 1));
    }
    upd();
  }

  function vizPit(root) {
    const f = frame(root, 'Through the cycle or point in time?', 'Default probability of the same company over 12 years with two recessions.');
    const a = slider(f.ctr, { label: 'Strength of the cycle', min: 0, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Margin of the bank’s loan pricing: average PD', min: 0.005, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const g = t => k.value * Math.exp(a.value * 1.6 * Math.sin(2 * Math.PI * t / 6) - a.value * a.value * 0.64), X = linspace(0, 12, 120), Y = X.map(g), m = mean(Y);
      draw(f.plot, { height: 200, x: { domain: [0, 12], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...Y, m) * 1.15], label: 'One-year default probability', format: p1 }, legend: [{ label: 'point in time', color: C1 }, { label: 'through the cycle', color: C2 }], series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'hline', value: m, color: C2 }] });
      f.out.innerHTML = `<span>Lowest: <b>${p2(Math.min(...Y))}</b></span><span>Highest: <b>${p2(Math.max(...Y))}</b></span><span>Average: <b>${p2(m)}</b></span>`;
      explain(f.calc, [
        ['Rating agencies rate through the cycle: stable, but slow. Models based on share prices and many internal ratings of banks rate at the point in time: up to date, but restless.', null],
        ['Danger of the second: in a recession PDs rise, capital requirements rise, banks lend less, and the recession deepens (procyclicality).', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'What does it say?', 'Interpret the sentence correctly.', [
    ['“2% of BB companies default in year 3, measured on all that existed at the start.”', 0, 'Part 2', ''], ['“2.2% of those that have survived two years default in year 3.”', 1, 'Part 2', ''], ['“The instantaneous default intensity is 0.022 a year.”', 2, 'Part 2', ''], ['Rating remains unchanged although profits collapse in a recession.', 3, 'Part 1', ''], ['KMV-type default probability rises within days after a share price fall.', 4, 'Part 1', ''], ['Basis for the price of a one-year loan granted today.', 4, 'Part 1', ''],
  ], ['Unconditional', 'Conditional', 'Hazard rate', 'Through the cycle', 'Point in time']);

  KT.chapter({
    id: 'frm1vrm/ratings', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 4',
    title: 'External and Internal Credit Ratings',
    lead: 'Three letters decide who may buy a bond, how much capital a bank needs and what a state pays for its debt. This chapter shows how ratings come about, how reliable they were, and how probabilities can be calculated with them, year by year.',
    tex: T`Q(t) = 1 - e^{-\htmlClass{c-beta}{\bar h}\,t}\qquad EL = EAD\cdot PD\cdot(1 - \htmlClass{c-prem}{RR})`,
    legend: [['c-beta', 'average hazard rate'], ['c-prem', 'recovery rate']],
    story: [
      ['ra-proc', '<path d="M14 54 V44 H34 V34 H54 V24 H74 V14 H106" fill="none" stroke="currentColor" stroke-width="5"/><text x="88" y="48" font-size="20" text-anchor="middle" fill="var(--hero-accent)" font-weight="700">AAA</text>', 'Rating process', 'From the numbers to the letter'],
      ['ra-haz', '<path d="M12 10 C30 30 60 44 108 50" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 54 C30 34 60 20 108 14" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Hazard rates', 'Survival year by year'],
      ['ra-rec', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 32 V8 A24 24 0 0 1 81 44 Z" fill="var(--hero-accent)"/>', 'Recovery', 'What comes back'],
      ['ra-trans', '<path d="M16 12 H104 V54 H16 Z M16 26 H104 M16 40 H104 M45 12 V54 M75 12 V54" stroke="currentColor" stroke-width="4" fill="none"/><rect x="18" y="14" width="25" height="10" fill="var(--hero-accent)"/><rect x="47" y="28" width="26" height="10" fill="var(--hero-accent)"/><rect x="77" y="42" width="25" height="10" fill="var(--hero-accent)"/>', 'Transition matrices', 'From letter to letter'],
    ],
    secs: [
      ['ra-theory', '0. Theory', 'Letters for probabilities', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Rating</b><p>Opinion on creditworthiness, not a recommendation to buy.</p></div>
<div><b>Investment grade</b><p>BBB−/Baa3 or better.</p></div>
<div><b>Outlook, watchlist</b><p>Hint at the likely direction in the medium / short term.</p></div>
<div><b>PD</b><p>Probability of default.</p></div>
<div><b>LGD</b><p>Loss given default = 1 − recovery rate.</p></div>
<div><b>EAD</b><p>Exposure at default.</p></div>
<div><b>Hazard rate</b><p>Conditional default intensity.</p></div>
<div><b>Transition</b><p>Change from one rating to another.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>John Moody rated railway bonds in 1909 and sold the book to investors. When photocopiers made copying easy in the 1970s, agencies switched to payment by issuers, and since 1975 US regulation has referred to their ratings. In 2008 more than 70% of the AAA tranches of subprime securities issued in 2006 were downgraded to junk. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: order first, probability second</h3>
<p>A rating arranges issuers from good to bad. Only statistics of decades show how many of each class defaulted. The order has proved right over the years, the level fluctuates strongly with the economy.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The past default rate applies to the future.</b> Wrong for new products without a history.</p>
<p><b>2. The transition matrix is constant and without memory.</b> Both are only approximately right.</p>
<p><b>3. The agency is independent.</b> But it is paid by the issuer: conflict of interest.</p>
</div>`],
      ['ra-proc', '1. Rating process', 'From the numbers to the letter', T`
<table class="t"><thead><tr><th>S&amp;P, Fitch</th><th>Moody’s</th><th>Meaning</th></tr></thead><tbody>
<tr><td>AAA, AA, A, BBB</td><td>Aaa, Aa, A, Baa</td><td>investment grade; subdivided + / − or 1, 2, 3</td></tr>
<tr><td>BB, B, CCC, CC, C</td><td>Ba, B, Caa, Ca, C</td><td>speculative</td></tr>
<tr><td>D</td><td>–</td><td>default</td></tr>
<tr><td>A-1, A-2, A-3 …</td><td>P-1, P-2, P-3</td><td>short-term</td></tr>
</tbody></table>
<ol>
<li>Issuer commissions and pays; analysts examine figures, industry, management, also in talks.</li>
<li>Analyst proposes, committee decides; the issuer may comment before publication.</li>
<li>Ongoing monitoring; outlook and watchlist announce changes.</li>
</ol>
<viz vizPit>
<table class="t"><thead><tr><th>Alternative</th><th>Basis</th></tr></thead><tbody>
<tr><td>Structural models (KMV, Kamakura)</td><td>share price, its volatility and debt: distance to default</td></tr>
<tr><td>Internal ratings of banks</td><td>own data; scores like Altman’s Z: profitability, liquidity, leverage</td></tr>
<tr><td>Market</td><td>credit spreads and CDS</td></tr>
</tbody></table>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Altman’s Z-score (listed manufacturers; below 1.8 danger, above 3 unlikely to default)</span>$$Z = 1.2X_1 + 1.4X_2 + 3.3X_3 + 0.6X_4 + 0.999X_5$$</div></div>
<p>X₁ working capital, X₂ retained earnings, X₃ EBIT, each to total assets; X₄ market value of equity to liabilities; X₅ sales to total assets. Internal ratings must be tested: a minimum of history, stable results, separation of those who sell loans from those who rate.</p>
<h3>Reaction of markets</h3>
<p>Downgrades move share and bond prices, upgrades hardly: companies like to announce good news themselves. A large part has already been anticipated by prices, and CDS spreads widen weeks before a downgrade, above all before watchlist entries.</p>`],
      ['ra-haz', '2. Hazard rates', 'Survival year by year', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Survival</span>$$V(t) = e^{-\bar h t}$$</div><div class="fcard"><span class="flabel">Default by time t</span>$$Q(t) = 1 - e^{-\bar h t}$$</div><div class="fcard"><span class="flabel">Between t₁ and t₂, seen from today</span>$$e^{-\bar h_1t_1} - e^{-\bar h_2t_2}$$</div></div>
<viz vizHaz>
<table class="t"><thead><tr><th>Average cumulative default rates, stylised (%)</th><th>1 year</th><th>3 years</th><th>5 years</th><th>10 years</th></tr></thead><tbody>
<tr><td>AA</td><td>0.02</td><td>0.1</td><td>0.3</td><td>0.8</td></tr>
<tr><td>BBB</td><td>0.2</td><td>0.8</td><td>1.6</td><td>3.7</td></tr>
<tr><td>B</td><td>3.5</td><td>12</td><td>18</td><td>26</td></tr>
<tr><td>CCC</td><td>27</td><td>41</td><td>46</td><td>50</td></tr>
</tbody></table>
<p>For good ratings the yearly probability rises with time, since quality can only get worse; for bad ones it falls, because whoever survives the first years is over the worst.</p>
<viz vizCase>`],
      ['ra-rec', '3. Recovery', 'What comes back', T`
<viz vizEl>
<p>Recovery is measured as the market price of the bond about 30 days after default, in percent of the principal. It depends on rank and collateral and is lower in years with many defaults.</p>`],
      ['ra-trans', '4. Transition matrices', 'From letter to letter', T`
<viz vizTr>
<table class="t"><thead><tr><th>Use</th><th></th></tr></thead><tbody>
<tr><td>Loss from downgrades</td><td>CreditMetrics, see <a href="#/frm1vrm/credit">Measuring credit risk</a></td></tr>
<tr><td>Default probabilities over several years</td><td>powers of the matrix</td></tr>
<tr><td>Stress</td><td>matrix of a recession instead of the average</td></tr>
</tbody></table>
<h3>Failures and criticism</h3>
<table class="t"><thead><tr><th>Problem</th><th>Example</th></tr></thead><tbody>
<tr><td>Conflict of interest</td><td>issuer pays and may choose the agency (rating shopping)</td></tr>
<tr><td>Late reaction</td><td>Enron and Lehman were investment grade until shortly before the end</td></tr>
<tr><td>Wrong models</td><td>subprime tranches: correlation and house prices underestimated</td></tr>
<tr><td>Mechanical use</td><td>forced sales after a downgrade deepen the crisis; the Dodd–Frank Act removed references to ratings from US rules</td></tr>
</tbody></table>`],
      ['ra-prac', 'In practice', 'A bank rates a machine builder', T`
<ol class="steps">
<li><b>Collect figures</b><span class="who">credit analyst</span><p>Three annual accounts, current orders, budget.</p></li>
<li><b>Calculate the score</b><span class="who">model</span><p>Leverage, interest cover, liquidity: PD 1.4%.</p></li>
<li><b>Assess qualitatively</b><span class="who">credit analyst</span><p>Dependence on two customers: one notch lower.</p></li>
<li><b>Compare externally</b><span class="who">credit analyst</span><p>No agency rating; competitors are rated BB.</p></li>
<li><b>Assign the class</b><span class="who">credit committee</span><p>Independent of sales; reasons for overrides in writing.</p></li>
<li><b>Determine LGD</b><span class="who">credit analyst</span><p>Machines as collateral: 35%.</p></li>
<li><b>Price</b><span class="who">account manager</span><p>Expected loss 0.49% + capital cost + expenses.</p></li>
<li><b>Monitor</b><span class="who">credit analyst</span><p>Yearly, at once if payment is delayed.</p></li>
</ol>`],
    ],
    viz: { vizPit, vizHaz, vizCase, vizEl, vizTr },
    qa: [
      ['Describe the rating process of an agency and the meaning of outlook and watchlist.', 'The issuer commissions the rating. Analysts evaluate business and financial risk, using published and confidential information, and speak with management. A committee decides on their proposal; the issuer is informed and can comment. Then the rating is published and monitored. The outlook indicates the probable direction over one to two years, the watchlist a possible change within about three months.', ['commission, analysis, committee', 'monitoring', 'outlook / watchlist']],
      ['Distinguish conditional from unconditional default probability, and define the hazard rate.', 'The unconditional probability for a year is seen from today, i.e. the difference between two cumulative probabilities. The conditional one refers only to those who have survived until then, and is therefore greater. The hazard rate is the conditional intensity over a very short interval. From its average follows survival probability e^{−h̄t}.', ['seen from today', 'given survival', 'short interval']],
      ['Compare through-the-cycle with point-in-time ratings.', 'Through-the-cycle ratings look at an average economic situation, stay stable and avoid frequent changes; this is how agencies work. Point-in-time ratings reflect the current state; they predict the next year better but fluctuate and make capital requirements rise in recessions. Banks need the second type for pricing and provisions, and the first for capital.', ['stable, average', 'current, restless', 'procyclicality']],
      ['Explain transition matrices, their use and limits.', 'Rows contain today’s ratings, columns those in a year, and cells the probabilities; each row adds up to one. They are used to estimate losses from downgrades and default probabilities for several years, by multiplying the matrix by itself. This presupposes independence of successive years; in fact downgrades have momentum, and the matrix depends on the economy.', ['rows sum to one', 'matrix power', 'momentum, cycle']],
      ['What failures of ratings are known, and what lessons were drawn?', 'Structured products received top ratings on the basis of short, favourable data and underestimated correlation; companies such as Enron were downgraded only days before failure. Reasons are the issuer-pays model, competition among agencies, and lack of data. Lessons: stricter supervision, disclosure of methods, removal of automatic references from regulation, and one’s own analysis by investors.', ['structured products', 'issuer pays', 'own analysis, supervision']],
    ],
    probs: [
      ['Hazard rate (3 points)', 'Constant hazard rate 1.5% a year. Default probability within five years? In the fourth year, unconditional and conditional?', [
        ['Five years', T`$$1 - e^{-0.075} = 7.23\%$$`],
        ['Year 4', T`$$e^{-0.045} - e^{-0.06} = 1.423\%$$`],
        ['Conditional', T`$$1 - e^{-0.015} = 1.489\%$$`]]],
      ['Table (3 points)', 'Cumulative default rates: 3.5% (1 year), 8.0% (2 years), 12.0% (3 years). Unconditional and conditional probability in year 3? Average hazard rate over three years?', [
        ['Unconditional', T`$$4.0\%$$`],
        ['Conditional', T`$$4.0/92.0 = 4.35\%$$`],
        ['Hazard rate', T`$$-\ln(0.88)/3 = 4.26\%$$`]]],
      ['Expected loss (2 points)', 'Loan 20 million, five years, hazard rate 1.5%, recovery 40%. Expected loss?', [
        ['Loss', T`$$20\cdot 0.0723\cdot 0.6 = 0.867\ \text{million}$$`]]],
      ['Transition (4 points)', 'Three classes A, B, D. A: 90%, 8%, 2%. B: 10%, 80%, 10%. Probability that an A company has defaulted after two years?', [
        ['Paths', T`$$A\to D: 2\%;\quad A\to A\to D: 90\%\cdot 2\%;\quad A\to B\to D: 8\%\cdot 10\%$$`],
        ['Sum', T`$$2.0 + 1.8 + 0.8 = 4.6\%$$`]]],
      ['Spread (2 points)', 'Bond spread 180 basis points, recovery 40%. Implied average hazard rate?', [
        ['Rate', T`$$1.8\%/0.6 = 3.0\%$$`],
        ['Remark', 'Risk-neutral: usually well above historical default rates.']]],
    ],
    mcq: [
      ['The lowest investment-grade rating of Moody’s is:', ['Baa3', 'Ba1', 'BBB−', 'Baa1'], 0, 'Ba1 is the highest speculative class. BBB− is the corresponding designation of S&P and Fitch.'],
      ['Cumulative default rates: 5% after two years, 9% after three. Conditional probability in year 3:', ['4.21%', '4.00%', '9.00%', '4.40%'], 0, '(9% − 5%) / (100% − 5%). The 4% is unconditional.'],
      ['Hazard rate 2% a year. Survival probability for ten years:', ['81.9%', '80.0%', '98.0%', '18.1%'], 0, 'e^(−0.2) = 0.8187.'],
      ['Agencies’ ratings are typically:', ['through the cycle', 'point in time', 'changed daily', 'derived from share prices'], 0, 'They aim at stability. Point-in-time estimates come from models with market data.'],
      ['For CCC-rated issuers the marginal default probability in later years is typically:', ['falling', 'rising', 'constant', 'zero'], 0, 'The weakest fail first; whoever survives has often recovered. For AAA it is the other way round.'],
      ['The stock price reaction is strongest to:', ['downgrades', 'upgrades', 'confirmations', 'positive outlooks'], 0, 'Companies publish good news themselves but tend to hide bad news, so that an upgrade tells the market little.'],
      ['Loan 5 million, PD 2%, recovery 30%. Expected loss:', ['70,000', '30,000', '100,000', '1.4 million'], 0, '5,000,000 · 0.02 · 0.70.'],
      ['Multiplying a one-year transition matrix by itself to obtain a two-year matrix assumes:', ['independence of successive years', 'momentum of ratings', 'zero defaults', 'a recession'], 0, 'The probabilities of the second year must not depend on how a company came to its rating. Momentum contradicts this.'],
      ['The rating of a structured product differs from that of a corporate bond mainly because it:', ['rests on a model of the pool', 'is given by the state', 'is always AAA', 'is never revised'], 0, 'There are no decades of statistics on the individual product. Whoever makes a mistake in the correlation in the model is wrong for all products at once.'],
      ['A structural (KMV) default probability uses:', ['share price, its volatility and debt', 'only the rating', 'dividend policy', 'the opinion of a committee'], 0, 'Equity is regarded as a call option on the company’s assets with debt as the exercise price.'],
      ['Placement on the watchlist means:', ['a change is being examined in the short term', 'default has occurred', 'the rating is guaranteed for a year', 'the issuer has not paid the agency'], 0, 'Usually a decision follows within three months. The outlook looks further ahead.'],
      ['In the “issuer pays” model the main concern is:', ['a conflict of interest in favour of good ratings', 'that investors pay too much', 'the lack of data', 'too frequent downgrades'], 0, 'Whoever is dissatisfied may go to a competitor. This is countered by separation of sales and analysis and by supervision.'],
    ],
    sum: {
      formulas: [['default', T`$Q(t)=1-e^{-\bar ht}$`, ''], ['conditional', T`$\frac{Q(t_2)-Q(t_1)}{1-Q(t_1)}$`, ''], ['expected loss', T`$EAD\cdot PD\cdot LGD$`, ''], ['from spreads', T`$\bar h\approx\frac{s}{1-RR}$`, 'risk-neutral']],
      mistakes: [['Conditional = unconditional.', 'Divide by survival.'], ['Rating = probability.', 'An order; the level depends on the year.'], ['Adding yearly PDs.', 'Multiply survival probabilities.'], ['Rating = recommendation to buy.', 'Only creditworthiness.']],
      terms: [['notch', 'one step on the scale'], ['momentum', 'downgrades follow downgrades'], ['Z-score', 'default score from accounts'], ['override', 'reasoned deviation from the model'], ['rating shopping', 'choosing the most favourable agency']],
      goals: [['Scales, process, TTC/PIT, alternatives, internal ratings, market reaction', '<a href="#ra-proc">Part 1</a>, T1, T3'], ['Default probabilities, hazard rate', '<a href="#ra-haz">Part 2</a>, T2, P1, P2'], ['Recovery, expected loss', '<a href="#ra-rec">Part 3</a>, P3, P5'], ['Transition matrix, failures', '<a href="#ra-trans">Part 4</a>, T4, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/volatility">Measuring and Monitoring Volatility</a>. Next: <a href="#/frm1vrm/country">Country Risk</a>.',
    },
    defs: { Q: ['Probability of default by time t', ''], h: ['Average hazard rate', ''], t: ['Time in years', ''], EL: ['Expected loss', ''], EAD: ['Exposure at default', ''], PD: ['Probability of default', ''], LGD: ['Loss given default', ''], RR: ['Recovery rate', ''], V: ['Probability of survival', ''], Z: ['Z-score', ''] },
    symbols: [['Q(t)', 'Q'], [T`\bar h`, 'h'], ['EL', 'EL'], ['EAD', 'EAD'], ['PD', 'PD'], ['LGD', 'LGD'], ['RR', 'RR'], ['V(t)', 'V'], ['Z', 'Z']],
    terms: [['CDS', 'Credit default swap: insurance against default.'], ['procyclicality', 'Amplification of the economic cycle.'], ['Dodd–Frank Act', 'US financial reform of 2010.']],
  });
})();
