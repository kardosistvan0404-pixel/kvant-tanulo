/* FRM Part I · Valuation and Risk Models · Operational Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const pois = (R, l) => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= R(); } while (p > L); return k - 1; };
  function vizCap(root) {
    const f = frame(root, 'Three ways to operational risk capital', 'Gross income in billions, by business line.');
    const a = slider(f.ctr, { label: 'Trading and corporate finance', min: 0, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Commercial banking', min: 0, max: 20, step: 0.5, value: 8, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Retail and asset management', min: 0, max: 20, step: 0.5, value: 10, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'Average yearly operational losses', min: 0, max: 3, step: 0.05, value: 0.4, format: n2 }, upd);
    function upd() {
      const g = a.value + b.value + c.value, bia = 0.15 * g, sa = 0.18 * a.value + 0.15 * b.value + 0.12 * c.value, bi = g, bic = 0.12 * Math.min(bi, 1) + 0.15 * Math.max(0, Math.min(bi, 30) - 1) + 0.18 * Math.max(0, bi - 30), lc = 15 * l.value, ilm = bic > 0 ? Math.log(Math.E - 1 + (lc / bic) ** 0.8) : 0, sma = bic * ilm, k = 90 / Math.max(bia, sa, sma, 0.1);
      f.plot.innerHTML = bars([{ label: 'Basic indicator approach', w: bia * k, color: C1, text: n3(bia) }, { label: 'Standardised approach', w: sa * k, color: C2, text: n3(sa) }, { label: 'SMA (since Basel III final)', w: sma * k, color: C4, text: n3(sma) }]);
      f.out.innerHTML = `<span>Internal loss multiplier: <b>${n3(ilm)}</b></span><span>Capital under SMA: <b>${n3(sma)} billion</b></span>`;
      explain(f.calc, [
        ['Basic:', T`0.15\cdot ${F(g, 1)} = ${F(bia, 3)}`],
        ['Standardised:', T`0.18\cdot ${F(a.value, 1)} + 0.15\cdot ${F(b.value, 1)} + 0.12\cdot ${F(c.value, 1)} = ${F(sa, 3)}`],
        ['SMA, business indicator taken as equal to income:', T`BIC = ${F(bic, 3)},\quad LC = 15\cdot ${F(l.value, 2)} = ${F(lc, 2)}`],
        ['Multiplier:', T`ILM = \ln\!\left(e - 1 + \left(\frac{LC}{BIC}\right)^{0.8}\right) = ${F(ilm, 3)}`],
        ['If the loss component equals the business indicator component, the multiplier is exactly 1.', null],
      ]);
    }
    upd();
  }

  function vizLda(root) {
    const f = frame(root, 'Loss distribution: frequency times severity', '5,000 simulated years (losses in million).');
    const l = slider(f.ctr, { label: 'Average number of losses a year', min: 0.5, max: 30, step: 0.5, value: 4, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Average size of a loss', min: 0.5, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation of a loss', min: 0.5, max: 30, step: 0.5, value: 5, format: n1 }, upd);
    function upd() {
      const R = rng(12), w = Math.log(1 + (s.value / m.value) ** 2), mu = Math.log(m.value) - w / 2, sg = Math.sqrt(w), L = Float64Array.from({ length: 5000 }, () => { let n = pois(R, l.value), t = 0; while (n-- > 0) t += Math.exp(mu + sg * normal(R)); return t; }).sort(), q = x => L[Math.min(4999, Math.ceil(5000 * x) - 1)], e = mean([...L]), hi = q(0.99) * 1.1 + 0.1, h = hist([...L].filter(x => x <= hi), 0, hi, 40);
      draw(f.plot, { height: 200, x: { domain: [0, hi], label: 'Loss of the year (million)', format: n0 }, y: { domain: [0, h.max * 1.1], label: 'Simulated years', format: n0 }, series: [{ type: 'area', data: h.pts, color: C1 }, { type: 'vline', value: e, color: C4 }, { type: 'vline', value: q(0.99), color: C2 }] });
      f.out.innerHTML = `<span>Mean: <b>${n2(e)}</b></span><span>99%: <b>${n1(q(0.99))}</b></span><span>99.9%: <b>${n1(q(0.999))}</b> (only five years lie above it)</span>`;
      explain(f.calc, [
        ['Lognormal parameters:', T`\sigma^2 = \ln\!\left(1 + \left(\tfrac{${F(s.value, 1)}}{${F(m.value, 1)}}\right)^2\right) = ${F(w, 3)},\quad \mu = \ln ${F(m.value, 1)} - \tfrac{${F(w, 3)}}{2} = ${F(mu, 3)}`],
        ['For each year: (1) number from the Poisson distribution, (2) as many sizes from the lognormal one, (3) add up.', null],
        ['Check of the mean:', T`${F(l.value, 1)}\cdot ${F(m.value, 1)} = ${F(l.value * m.value, 2)}`],
        ['Tail losses are determined by severity, not by frequency.', null],
      ]);
    }
    upd();
  }

  function vizPow(root) {
    const f = frame(root, 'Power law for large losses', 'With 1% probability the yearly loss exceeds 50 million (adjustable).');
    const p = slider(f.ctr, { label: 'Probability of a loss above 50 million', min: 0.002, max: 0.1, step: 0.002, value: 0.01, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Exponent α', min: 0.5, max: 4, step: 0.1, value: 1.2, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Confidence', min: 0.99, max: 0.9999, step: 0.0001, value: 0.999, format: p2 }, upd);
    function upd() {
      const K = p.value * 50 ** a.value, v = (K / (1 - x.value)) ** (1 / a.value), X = linspace(0, 4, 60);
      draw(f.plot, { height: 200, x: { domain: [0, 4], label: 'log₁₀ of the loss (million)', format: n0 }, y: { domain: [-6, 0], label: 'log₁₀ of the probability', format: n0 }, series: [{ type: 'line', data: X.map(z => [z, Math.log10(Math.min(1, K * 10 ** (-a.value * z)))]).filter(z => z[1] >= -6), color: C1, width: 3 }, { type: 'points', data: [[Math.log10(50), Math.log10(p.value)]], color: C4, r: 7 }, ...(v < 10000 ? [{ type: 'points', data: [[Math.log10(v), Math.log10(1 - x.value)]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Loss at ${p2(x.value)}: <b>${n0(v)} million</b></span>`;
      explain(f.calc, [
        ['Constant:', T`K = P(v \gt 50)\cdot 50^{\alpha} = ${F(p.value, 3)}\cdot 50^{${F(a.value, 1)}} = ${F(K, 3)}`],
        ['Quantile:', T`x = \left(\frac{K}{1 - X}\right)^{1/\alpha} = ${F(v, 0)}`],
        ['A small α means fat tails. Below 1 the mean does not even exist. When several types of loss are combined, the one with the smallest α dominates the tail.', null],
      ]);
    }
    upd();
  }

  function vizScale(root) {
    const f = frame(root, 'Using losses of other banks', 'A bank with revenue of 30 billion lost 8 million in a similar case. What does this mean for you?');
    const r = slider(f.ctr, { label: 'Your revenue (billion)', min: 1, max: 60, step: 1, value: 10, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Exponent of scaling', min: 0, max: 1, step: 0.01, value: 0.23, format: n2 }, upd);
    function upd() {
      const g = x => 8 * (x / 30) ** b.value, X = linspace(1, 60, 60);
      draw(f.plot, { height: 180, x: { domain: [0, 60], label: 'Revenue (billion)', format: n0 }, y: { domain: [0, 12], label: 'Scaled loss (million)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, 8 * (x / 30)]).filter(z => z[1] <= 12), color: MUTED, dash: true }, { type: 'line', data: X.map(x => [x, Math.min(12, g(x))]), color: C1, width: 3 }, { type: 'points', data: [[r.value, g(r.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Scaled: <b>${n2(g(r.value))} million</b></span><span>In proportion it would be ${n2(8 * r.value / 30)} million</span>`;
      explain(f.calc, [
        ['Scaling:', T`8\cdot\left(\frac{${F(r.value, 0)}}{30}\right)^{${F(b.value, 2)}} = ${F(g(r.value), 2)}`],
        ['Losses grow much more slowly than size. External data are used for severity, not for frequency; and there is a bias, because large losses are published more often than small ones.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which of the seven Basel categories?', 'Assign the case.', [
    ['A trader hides losses with invented counter-trades.', 0, 'Part 1', ''], ['Hackers steal customer funds.', 1, 'Part 1', ''], ['Wage discrimination leads to a class action.', 2, 'Part 1', ''], ['Unsuitable products were sold to pensioners.', 3, 'Part 1', ''], ['A flood destroys the computer centre.', 4, 'Part 1', ''], ['Cards do not work for two days after a software update.', 5, 'Part 1', ''], ['900 million is transferred by mistake instead of 7.8 million interest.', 6, 'Part 1', 'It happened to Citibank in 2020.'],
  ], ['Internal fraud', 'External fraud', 'Employment practices', 'Clients, products, practices', 'Damage to physical assets', 'Disruption and system failure', 'Execution, delivery, process']);

  KT.chapter({
    id: 'frm1vrm/operational', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 7',
    title: 'Operational Risk',
    lead: 'Neither prices nor customers, but the bank itself is the danger here: a trader who cheats, software that fails, a fine for money laundering. These losses are rare, sometimes gigantic, and there is hardly any data. This is why this chapter is about both statistics and good organisation.',
    tex: T`P(v \gt x) = \htmlClass{c-beta}{K}\,x^{-\htmlClass{c-prem}{\alpha}}`,
    legend: [['c-beta', 'scale'], ['c-prem', 'exponent: small means fat tails']],
    story: [
      ['oo-cat', '<rect x="10" y="10" width="30" height="20" fill="currentColor"/><rect x="45" y="10" width="30" height="20" fill="var(--hero-accent)"/><rect x="80" y="10" width="30" height="20" fill="currentColor"/><rect x="26" y="36" width="30" height="20" fill="currentColor"/><rect x="62" y="36" width="30" height="20" fill="currentColor"/>', 'Categories', 'Seven kinds of mishap'],
      ['oo-cap', '<path d="M18 26 L60 8 L102 26 Z M28 30 V48 M50 30 V48 M70 30 V48 M92 30 V48 M16 54 H104" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="19" r="4" fill="var(--hero-accent)"/>', 'Capital', 'From a flat rate to the SMA'],
      ['oo-lda', '<path d="M10 54 V14 C24 14 26 44 44 48 C64 52 90 53 110 54 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M78 52 L110 53" stroke="var(--hero-accent)" stroke-width="8"/>', 'Loss distributions', 'Frequency and severity'],
      ['oo-mit', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 34 L55 46 L80 22" stroke="var(--hero-accent)" stroke-width="6" fill="none"/>', 'Mitigation', 'RCSA, KRI, insurance'],
    ],
    secs: [
      ['oo-theory', '0. Theory', 'The danger from within', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Operational risk</b><p>Loss from inadequate or failed internal processes, people and systems, or external events. Includes legal risk, not strategic or reputational risk.</p></div>
<div><b>Frequency</b><p>Number of losses a year.</p></div>
<div><b>Severity</b><p>Size of a single loss.</p></div>
<div><b>High frequency, low severity</b><p>Card fraud: calculable, a cost item.</p></div>
<div><b>Low frequency, high severity</b><p>Rogue trader: determines capital.</p></div>
<div><b>RCSA</b><p>Risk and control self-assessment.</p></div>
<div><b>KRI</b><p>Key risk indicator: early warning sign.</p></div>
<div><b>Scenario analysis</b><p>Expert estimate of rare cases.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Operational risk was for a long time simply “everything else”. After Barings (1995), Daiwa (1995) and Allied Irish (2002) the Basel Committee gave it a definition and a capital charge of its own in Basel II. The largest losses since then were neither traders nor hackers, but fines: BNP Paribas paid 8.9 billion dollars in 2014 for violating sanctions. <span class="small">(Extra background, not exam material. The cases: <a href="#/frm1fd/disasters">Financial disasters</a>.)</span></p>
<h3>The key idea: divide into two questions</h3>
<p>How often, and how much? Frequency can be estimated from one’s own data. For severity they are not enough, since the worst has fortunately not happened yet; one borrows from others and from experts.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Frequency and severity are independent.</b> After a system conversion both rise at the same time.</p>
<p><b>2. Losses occur independently (Poisson).</b> Fraud waves contradict this.</p>
<p><b>3. The past tells something about the future.</b> After every large loss controls change, and new risks such as cyber attacks have no history.</p>
</div>`],
      ['oo-cat', '1. Categories', 'Seven kinds of mishap', T`
<viz vizCase>
<table class="t"><thead><tr><th>Large topics today</th><th>Peculiarity</th></tr></thead><tbody>
<tr><td>Cyber risk</td><td>attack from outside, internal defence; damage from data theft, extortion, failure</td></tr>
<tr><td>Compliance risk</td><td>money laundering, terrorism financing, tax evasion, sanctions; fines often larger than profits</td></tr>
<tr><td>Rogue trader</td><td>defence: front and back office strictly separate, large gains must arouse suspicion too</td></tr>
</tbody></table>`],
      ['oo-cap', '2. Capital', 'From a flat rate to the SMA', T`
<table class="t"><thead><tr><th>Approach</th><th>Rule</th><th>Criticism</th></tr></thead><tbody>
<tr><td>Basic indicator (Basel II)</td><td>15% of the average positive gross income of three years</td><td>no link to actual risk</td></tr>
<tr><td>Standardised (Basel II)</td><td>eight business lines with 12%, 15% or 18%</td><td>only slightly better</td></tr>
<tr><td>AMA (Basel II)</td><td>own model, 99.9%, one year</td><td>banks with the same risk arrived at very different figures</td></tr>
<tr><td>SMA (final Basel III)</td><td>business indicator × history of losses; replaces all three</td><td>looks backwards</td></tr>
</tbody></table>
<viz vizCap>
<p>Details of the SMA: <a href="#/frm2or/sma">SMA in Part II</a>.</p>`],
      ['oo-lda', '3. Loss distributions', 'Frequency and severity', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Frequency (Poisson)</span>$$P(n) = e^{-\lambda}\frac{\lambda^n}{n!}$$</div><div class="fcard"><span class="flabel">Severity (lognormal)</span>$$\ln v \sim \phi(\mu,\sigma^2)$$</div><div class="fcard"><span class="flabel">Power law for the tail</span>$$P(v \gt x) = Kx^{-\alpha}$$</div></div>
<viz vizLda>
<table class="t"><thead><tr><th>Source of data</th><th>Problem</th></tr></thead><tbody>
<tr><td>Own losses</td><td>few large ones; threshold for reporting; credit losses with operational causes are recorded elsewhere</td></tr>
<tr><td>Consortium (exchanged between banks)</td><td>different controls and size</td></tr>
<tr><td>Published cases</td><td>only large and spectacular ones: relative, not absolute frequency</td></tr>
<tr><td>Scenario analysis</td><td>subjective, but looks forward; experts estimate frequency in classes such as once in 1, 10, 50, 100, 1,000 years</td></tr>
</tbody></table>
<viz vizScale>
<viz vizPow>`],
      ['oo-mit', '4. Mitigation', 'RCSA, KRI, insurance', T`
<table class="t"><thead><tr><th>Instrument</th><th>What it does</th></tr></thead><tbody>
<tr><td>Causal analysis</td><td>Is there a connection between losses and system age, training, turnover? Then investment can be justified by calculation</td></tr>
<tr><td>RCSA</td><td>managers assess risks and controls of their own unit</td></tr>
<tr><td>KRI</td><td>staff turnover, unfilled positions, failed transactions, number of temporary staff</td></tr>
<tr><td>Education, e-mail rules</td><td>awareness; “do not write anything you would not like to read in the newspaper”</td></tr>
<tr><td>Allocation of capital</td><td>business units with fewer losses receive less capital: incentive to improve</td></tr>
<tr><td>Insurance</td><td>transfers part of severity</td></tr>
</tbody></table>
<h3>Two problems with insurance</h3>
<table class="t"><thead><tr><th></th><th>Moral hazard</th><th>Adverse selection</th></tr></thead><tbody>
<tr><td>What?</td><td>the insured behave more carelessly</td><td>above all those with high risk want insurance</td></tr>
<tr><td>When?</td><td>after conclusion</td><td>before conclusion</td></tr>
<tr><td>Remedy</td><td>deductible, coinsurance, limit; rogue trader policies are only paid with proof of controls</td><td>examination before conclusion, premium according to loss history</td></tr>
</tbody></table>`],
      ['oo-prac', 'In practice', 'Annual scenario workshop', T`
<ol class="steps">
<li><b>Choose topics</b><span class="who">operational risk</span><p>From loss database, press and audit reports: ten scenarios.</p></li>
<li><b>Invite experts</b><span class="who">operational risk</span><p>IT, law, payments; no hierarchy in the room.</p></li>
<li><b>Describe the case</b><span class="who">moderator</span><p>Payment system fails for three days at the end of the month.</p></li>
<li><b>Estimate frequency</b><span class="who">experts</span><p>Anonymous first, then discussion: once in 20 years.</p></li>
<li><b>Estimate severity</b><span class="who">experts</span><p>Typical 15 million, bad case 120 million.</p></li>
<li><b>Compare</b><span class="who">operational risk</span><p>Similar cases of other banks, scaled.</p></li>
<li><b>Name controls</b><span class="who">IT</span><p>Second computer centre, twice-yearly test.</p></li>
<li><b>Follow up</b><span class="who">internal audit</span><p>Have the measures been completed after six months?</p></li>
</ol>`],
    ],
    viz: { vizCase, vizCap, vizLda, vizScale, vizPow },
    qa: [
      ['Define operational risk and name the seven categories.', 'It is the risk of loss from inadequate or failed internal processes, people and systems or from external events; legal risk is included, strategic and reputational risk are not. Categories: internal fraud; external fraud; employment practices and workplace safety; clients, products and business practices; damage to physical assets; business disruption and system failures; execution, delivery and process management.', ['process, people, systems, external', 'legal yes, strategy no', 'seven categories']],
      ['Compare the approaches to regulatory capital and explain why the SMA was introduced.', 'The basic indicator approach takes 15% of gross income, the standardised one different percentages per business line, and the AMA an internal model at 99.9%. AMA results for similar banks differed widely and could hardly be verified. The SMA replaces all of them with one formula based on the size of business and ten years of the bank’s own losses.', ['15%, 12–18%, model', 'not comparable', 'business indicator × losses']],
      ['How is a loss distribution created with Monte Carlo simulation?', 'One determines a frequency distribution, mostly Poisson, from own data, and a severity distribution, mostly lognormal, from own and external data. In each trial one draws the number of losses, then a size for each, and adds them up. After many thousands of trials one has the distribution of yearly losses and reads the 99.9% percentile.', ['Poisson, lognormal', 'draw number, then sizes', 'sum, percentile']],
      ['Which problems arise with data, and what does scenario analysis contribute?', 'Own large losses are rare; small ones fall below reporting thresholds. External data are biased towards large publicised cases and must be adjusted for size; one uses them for severity only. Scenario analysis lets experts estimate the frequency and extent of cases that have not yet occurred. It looks forward, but is subjective.', ['few own, biased external', 'scaling', 'expert judgement']],
      ['Explain moral hazard and adverse selection in insurance against operational risk.', 'Moral hazard: with insurance, the bank has less incentive to prevent losses. Insurers counter this with deductibles, limits and conditions regarding controls. Adverse selection: insurers cannot distinguish banks well, so that poorly controlled ones demand insurance at average premiums. They therefore examine controls before conclusion and adjust premiums to loss experience.', ['behaviour after conclusion', 'selection before', 'deductible, examination']],
    ],
    probs: [
      ['Capital (3 points)', 'Gross income (billion): trading 6, commercial banking 8, retail 10. Basic indicator and standardised approach?', [
        ['Basic', T`$$0.15\cdot 24 = 3.6$$`],
        ['Standardised', T`$$0.18\cdot 6 + 0.15\cdot 8 + 0.12\cdot 10 = 3.48$$`]]],
      ['SMA (4 points)', 'Business indicator 24 billion; average yearly losses 0.4 billion. Capital?', [
        ['BIC', T`$$0.12\cdot 1 + 0.15\cdot 23 = 3.57$$`],
        ['LC', T`$$15\cdot 0.4 = 6.0$$`],
        ['ILM', T`$$\ln\!\left(1.7183 + (6.0/3.57)^{0.8}\right) = \ln 3.233 = 1.173$$`],
        ['Capital', T`$$4.19\ \text{billion}$$`]]],
      ['Power law (3 points)', 'Losses above 50 million occur with 1% a year; α = 1.2. Probability above 200 million? Loss at 99.9%?', [
        ['K', T`$$0.01\cdot 50^{1.2} = 1.093$$`],
        ['200', T`$$1.093\cdot 200^{-1.2} = 0.19\%$$`],
        ['99.9%', T`$$(1.093/0.001)^{1/1.2} = 341\ \text{million}$$`]]],
      ['Lognormal parameters (3 points)', 'Average loss 2 million, standard deviation 5 million. Parameters of the lognormal distribution?', [
        ['σ²', T`$$\ln(1 + 6.25) = 1.981$$`],
        ['μ', T`$$\ln 2 - 0.9905 = -0.297$$`]]],
      ['Scaling (2 points)', 'Another bank (revenue 30 billion) lost 8 million; exponent 0.23. Your revenue is 10 billion. Scaled loss?', [
        ['Loss', T`$$8\cdot(1/3)^{0.23} = 6.21\ \text{million}$$`]]],
    ],
    mcq: [
      ['Which is NOT included in the Basel definition of operational risk?', ['strategic risk', 'legal risk', 'external fraud', 'system failure'], 0, 'Wrong business decisions are not a process failure. Legal risk is expressly included.'],
      ['Frequency of operational losses is commonly modelled by:', ['a Poisson distribution', 'a normal distribution', 'a uniform distribution', 'a lognormal distribution'], 0, 'It counts independent events in a period. The lognormal distribution is used for their size.'],
      ['Basic indicator approach: gross income of 10, 12 and −4 billion. Capital:', ['1.65 billion', '0.90 billion', '1.10 billion', '3.30 billion'], 0, 'Negative years are left out in numerator and denominator: 15% · (10 + 12)/2.'],
      ['The SMA replaced the AMA above all because:', ['results of internal models differed too much', 'it is more risk-sensitive', 'banks did not want capital', 'the AMA was too low everywhere'], 0, 'Banks with similar portfolios reported very different capital, and supervisors could hardly check it.'],
      ['The tail of the yearly loss distribution is determined mainly by:', ['severity', 'frequency', 'the number of staff', 'gross income'], 0, 'One gigantic loss outweighs many small ones. Frequency mainly shifts the mean.'],
      ['External loss data should be used primarily to estimate:', ['severity', 'frequency at one’s own bank', 'gross income', 'the business indicator'], 0, 'How often something happens depends on one’s own controls. How bad it can get may be learnt from others, after adjusting for size.'],
      ['A key risk indicator could be:', ['staff turnover in settlement', 'the share price of competitors', 'the VaR of trading', 'the dividend'], 0, 'High turnover announces errors before they occur. It is measurable and leads the losses.'],
      ['Moral hazard with insurance is reduced by:', ['a deductible', 'a lower premium for all', 'giving up controls', 'secrecy'], 0, 'If the bank bears part of the loss itself, it remains interested in prevention.'],
      ['A bank with weak controls is especially keen to insure itself. This is:', ['adverse selection', 'moral hazard', 'diversification', 'a power law'], 0, 'The problem arises before conclusion, from the choice of customers. Moral hazard would be careless behaviour afterwards.'],
      ['Power law with α = 0.8 implies that:', ['the mean of the losses does not exist', 'the tail is thin', 'losses are normally distributed', 'large losses are impossible'], 0, 'For α ≤ 1 the expected value diverges: a single observation can exceed all previous ones together.'],
      ['Yearly probability of a loss above 20 million is 2%, α = 1. Above 100 million:', ['0.4%', '0.08%', '1%', '2%'], 0, 'With α = 1 five times the size means a fifth of the probability.'],
      ['RCSA means that:', ['business units assess their own risks and controls', 'supervisors assess the bank', 'insurers set the premium', 'only external auditors judge'], 0, 'Those who know the process name the weaknesses. Independent functions then check the result.'],
    ],
    sum: {
      formulas: [['basic', T`$0.15\cdot\overline{GI}$`, 'positive years only'], ['Poisson', T`$e^{-\lambda}\lambda^n/n!$`, 'mean = variance = λ'], ['lognormal', T`$\sigma^2=\ln(1+s^2/m^2),\ \mu=\ln m-\sigma^2/2$`, ''], ['power law', T`$P(v>x)=Kx^{-\alpha}$`, 'largest losses']],
      mistakes: [['Reputation is part of it.', 'Not in the definition.'], ['Scale losses in proportion to size.', 'They grow more slowly.'], ['External data for frequency.', 'Only for severity.'], ['More small losses mean more capital.', 'Large ones decide.']],
      terms: [['AMA', 'internal models under Basel II'], ['ILM', 'internal loss multiplier'], ['consortium data', 'losses exchanged between banks'], ['rogue trader', 'trader outside the limits'], ['deductible', 'part borne by the insured']],
      goals: [['Categories', '<a href="#oo-cat">Part 1</a>, T1'], ['Basic, standardised, AMA, SMA', '<a href="#oo-cap">Part 2</a>, T2, P1, P2'], ['Frequency, severity, data, scenarios, power law', '<a href="#oo-lda">Part 3</a>, T3, T4, P3 to P5'], ['Causes, RCSA, KRI, allocation, insurance', '<a href="#oo-mit">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/credit">Measuring Credit Risk</a>. Next: <a href="#/frm1vrm/stress">Stress Testing</a>.',
    },
    defs: { lam: ['Average number of losses a year', ''], v: ['Size of a loss', ''], a: ['Exponent of the power law', ''], K: ['Constant of the power law', ''], mu: ['Mean of ln v', ''], s: ['Standard deviation of ln v', ''], n: ['Number of losses', ''] },
    symbols: [[T`\lambda`, 'lam'], ['v', 'v'], [T`\alpha`, 'a'], ['K', 'K'], [T`\mu`, 'mu'], [T`\sigma^2`, 's'], ['n', 'n']],
    terms: [['gross income', 'Net interest plus non-interest income.'], ['back office', 'Department that settles and confirms trades.'], ['class action', 'Joint lawsuit of many plaintiffs.']],
  });
})();
