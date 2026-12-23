/* CAIA Level II · Ethics, Regulation, ESG · 5. ESG Analysis and Application
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, mean, sdev, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2);

  function vizRate(root) {
    let seed = 4;
    const f = frame(root, 'Two raters, one company', '60 companies; two agencies measure the same quality, with different weights and methods.');
    const r = slider(f.ctr, { label: 'Correlation between raters', min: 0, max: 0.99, step: 0.01, value: 0.5, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'We buy the best …%', min: 0.1, max: 0.5, step: 0.05, value: 0.3, format: p0 }, upd);
    button(f, 'New companies', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed * 13), a = Math.sqrt(r.value), b = Math.sqrt(1 - r.value), D = Array.from({ length: 60 }, () => { const q = normal(R); return [a * q + b * normal(R), a * q + b * normal(R)]; }), n = Math.round(60 * k.value), top = i => { const s = D.map(d => d[i]).sort((x, y) => y - x)[n - 1]; return D.map(d => d[i] >= s); }, A = top(0), B = top(1), both = D.filter((d, i) => A[i] && B[i]), one = D.filter((d, i) => A[i] !== B[i]), no = D.filter((d, i) => !A[i] && !B[i]);
      draw(f.plot, { height: 230, x: { domain: [-3.2, 3.2], label: 'Score of agency A', format: n1 }, y: { domain: [-3.2, 3.2], label: 'Score of agency B', format: n1 }, legend: [{ label: 'good for both', color: C1 }, { label: 'good for only one', color: C2 }, { label: 'neither', color: MUTED }], series: [{ type: 'points', data: no, color: MUTED, r: 4 }, { type: 'points', data: one, color: C2, r: 5 }, { type: 'points', data: both, color: C1, r: 5 }] });
      f.out.innerHTML = `<span>Of our ${n} purchases based on A, B also approves: <b>${both.length}</b> (${p0(both.length / n)})</span>`;
      explain(f.calc, [
        ['Overlap:', T`\frac{${both.length}}{${n}} = ${P(both.length / n, 0)}`],
        ['By pure chance it would be:', T`${P(k.value, 0)}`],
        ['The correlation between ESG raters is typically around 0.4–0.6, that of credit raters is above 0.95. Credit ratings predict an event (default) which can be checked; what would refute an ESG score?', null],
      ]);
    }
    upd();
  }

  function vizMat(root) {
    const I = [['Water use', 0.35, 4], ['Accident', 0.12, 25], ['Data breach', 0.2, 12], ['Board diversity', 0.5, 1], ['Bribery case', 0.03, 60]];
    const f = frame(root, 'Materiality = likelihood × loss', 'Five issues at a company worth 200 million. Move the bribery case, and watch the order.');
    const p = slider(f.ctr, { label: 'Probability of a bribery case', min: 0.01, max: 0.3, step: 0.01, value: 0.03, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Its loss (million)', min: 5, max: 120, step: 5, value: 60, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Threshold of materiality (million)', min: 0.5, max: 5, step: 0.25, value: 1.5, format: n2 }, upd);
    function upd() {
      const D = I.map((q, i) => i === 4 ? [q[0], p.value, l.value] : q).map(q => [...q, q[1] * q[2]]).sort((a, b) => b[3] - a[3]);
      f.plot.innerHTML = bars(D.map(([x, a, b, e]) => ({ label: x, off: 0, w: Math.min(100, 12 * e), color: e >= t.value ? C2 : MUTED, text: n2(e) + ' m' })));
      f.out.innerHTML = `<span>Material: <b>${D.filter(q => q[3] >= t.value).map(q => q[0].toLowerCase()).join(', ') || 'none'}</b></span>`;
      explain(f.calc, [
        ['Bribery case:', T`${P(p.value, 0)}\cdot ${l.value} = ${F(p.value * l.value, 2)}\ \text{million}`],
        ['First in order:', T`${P(D[0][1], 0)}\cdot ${D[0][2]} = ${F(D[0][3], 2)}`],
        ['Expected value hides rare but fatal issues: a loss of 60 out of 200 deserves attention even at a small probability. Therefore a matrix (two axes) is drawn, not just a list.', null],
      ]);
    }
    upd();
  }

  function vizScr(root) {
    const f = frame(root, 'What does exclusion cost?', 'Excluded industries are missing from the portfolio: tracking error, and perhaps lost return.');
    const w = slider(f.ctr, { label: 'Excluded share of the index', min: 0, max: 0.5, step: 0.01, value: 0.12, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of excluded industries relative to the rest', min: 0.05, max: 0.4, step: 0.01, value: 0.18, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Their extra return', min: -0.03, max: 0.05, step: 0.0025, value: 0.02, format: sp(p2) }, upd);
    const r = slider(f.ctr, { label: 'Risk aversion', min: 1, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const te = w.value * s.value, lr = w.value * a.value, X = linspace(0, 0.5, 40), ce = lr + r.value / 2 * te * te;
      draw(f.plot, { height: 190, x: { domain: [0, 0.5], label: 'Excluded share of the index', format: p0 }, y: { domain: [0, 0.2], label: 'Tracking error', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, x * s.value]), color: C1, width: 3 }, { type: 'points', data: [[w.value, te]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Tracking error: <b>${p1(te)}</b></span><span>Expected difference in return: <b>${h2(-lr)}</b></span><span>Total cost for an investor thinking in index terms: <b>${p2(ce)}</b></span>`;
      explain(f.calc, [
        ['Tracking error:', T`${P(w.value, 0)}\cdot ${P(s.value, 0)} = ${P(te, 2)}`],
        ['Lost return:', T`${P(w.value, 0)}\cdot ${a.value < 0 ? `(${P(a.value, 2)})` : P(a.value, 2)} = ${P(lr, 2)}`],
        ['With the penalty for risk:', T`${P(lr, 2)} + \frac{${F(r.value, 1)}}{2}\cdot ${F(te, 4)}^2 = ${P(ce, 2)}`],
        ['The best documented finding of research: so-called sin stocks earned an extra return. In part because many exclude them, and so they are cheap.', null],
      ]);
    }
    upd();
  }

  function vizIRR(root) {
    const f = frame(root, 'How much return do we give up for impact?', 'Private equity fund of 100. A well-known study found impact funds’ IRR 4.7 points lower, and a willingness to give up about 3.4 points.');
    const r = slider(f.ctr, { label: 'IRR of a traditional fund', min: 0.04, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Return given up', min: 0, max: 0.1, step: 0.001, value: 0.047, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 3, max: 15, step: 1, value: 10, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Units of impact (e.g. pupils taught)', min: 100, max: 10000, step: 100, value: 2000, format: n0 }, upd);
    function upd() {
      const A = 100 * (1 + r.value) ** n.value, B = 100 * (1 + r.value - d.value) ** n.value, pv = (A - B) / (1 + r.value) ** n.value;
      f.plot.innerHTML = bars([['Traditional', A, C4], ['Impact fund', B, C1], ['Given up, present value', pv, C2]].map(([l, v, c]) => ({ label: l, off: 0, w: Math.min(100, 100 * v / A), color: c, text: n0(v) })));
      f.out.innerHTML = `<span>Price of the impact: <b>${n1(pv)}</b> today, that is <b>${n2(1e6 * pv / u.value / 1000)} thousand per unit</b> (fund of 100 million)</span>`;
      explain(f.calc, [
        ['Traditional:', T`100\cdot ${F(1 + r.value, 2)}^{${n.value}} = ${F(A, 1)}`],
        ['Impact fund:', T`100\cdot ${F(1 + r.value - d.value, 3)}^{${n.value}} = ${F(B, 1)}`],
        ['Difference at present value:', T`\frac{${F(A, 1)} - ${F(B, 1)}}{${F(1 + r.value, 2)}^{${n.value}}} = ${F(pv, 1)}`],
        ['Now it can be compared with a donation: would the same unit cost less if we gave the money directly? This is an honest question to any impact fund.', null],
      ]);
    }
    upd();
  }

  function vizCoase(root) {
    const f = frame(root, 'Coase: does it matter who is right?', 'A joiner’s workshop is noisy, a hotel stands beside it. Costs in millions.');
    const d = slider(f.ctr, { label: 'Damage of the hotel', min: 0, max: 6, step: 0.25, value: 2.5, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Soundproofing the hotel', min: 0.25, max: 6, step: 0.25, value: 1.5, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Soundproofing the workshop', min: 0.25, max: 6, step: 0.25, value: 2, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Cost of the negotiation', min: 0, max: 3, step: 0.25, value: 0, format: n2 }, upd);
    function upd() {
      const o = [['Nobody does anything', d.value], ['Hotel is soundproofed', h.value], ['Workshop is soundproofed', w.value]], b = o.reduce((a, x) => x[1] < a[1] ? x : a), hOwn = Math.min(d.value, h.value), wOwn = Math.min(d.value, w.value), l1 = b[1] + t.value < hOwn ? b[1] + t.value : hOwn, l2 = b[1] + t.value < wOwn ? b[1] + t.value : wOwn;
      f.plot.innerHTML = bars(o.map(([x, v]) => ({ label: x, off: 0, w: Math.min(100, 16 * v), color: x === b[0] ? C1 : MUTED, text: n2(v) })));
      f.out.innerHTML = `<span>Cheapest for society: <b>${b[0].toLowerCase()}</b> (${n2(b[1])})</span><span>Total cost if the workshop is entitled to noise: <b>${n2(l1)}</b>; if the hotel is entitled to silence: <b>${n2(l2)}</b></span>`;
      explain(f.calc, [
        ['The cheapest solution:', T`\min(${F(d.value, 2)};\ ${F(h.value, 2)};\ ${F(w.value, 2)}) = ${F(b[1], 2)}`],
        ['If bargaining costs nothing, the parties reach this under both legal rules; the law decides only who pays.', null],
        ['With a cost of bargaining they agree only if the gain exceeds it:', T`${F(l1, 2)}\ \text{and}\ ${F(l2, 2)}`],
        ['With two neighbours it works. With eight billion people affected by climate change the cost of bargaining is infinite: hence taxes and emission trading.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Emission trading: the reduction where it is cheapest', 'Two plants emit 100 each. Marginal cost of reduction grows linearly.');
    const c = slider(f.ctr, { label: 'Required total reduction', min: 10, max: 150, step: 5, value: 80, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Plant A: marginal cost per unit of reduction', min: 0.2, max: 3, step: 0.1, value: 0.5, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Plant B: the same', min: 0.2, max: 3, step: 0.1, value: 1.5, format: n1 }, upd);
    function upd() {
      let x = c.value * b.value / (a.value + b.value); x = Math.max(c.value - 100, Math.min(100, x)); const y = c.value - x, price = Math.min(a.value * x, b.value * y) === 0 ? Math.max(a.value * x, b.value * y) : (x >= 100 ? b.value * y : y >= 100 ? a.value * x : a.value * x), q = c.value / 2, eq = a.value * q * q / 2 + b.value * q * q / 2, tr = a.value * x * x / 2 + b.value * y * y / 2;
      f.plot.innerHTML = bars([['A reduces', x, C1, n1(x)], ['B reduces', y, C4, n1(y)], ['Cost with equal reduction', 100 * eq / Math.max(eq, 1), MUTED, n0(eq)], ['Cost with trading', 100 * tr / Math.max(eq, 1), C3, n0(tr)]].map(([l, v, k, t]) => ({ label: l, off: 0, w: Math.min(100, v), color: k, text: t })));
      f.out.innerHTML = `<span>Price of a permit: <b>${n1(price)}</b></span><span>Saving: <b>${p0(1 - tr / eq)}</b></span><span>${x > q ? 'A sells' : 'B sells'} <b>${n1(Math.abs(x - q))}</b> permits</span>`;
      explain(f.calc, [
        ['In the optimum marginal costs are equal:', T`${F(a.value, 1)}\cdot ${F(x, 1)} = ${F(a.value * x, 1)},\qquad ${F(b.value, 1)}\cdot ${F(y, 1)} = ${F(b.value * y, 1)}`],
        ['Cost with trading:', T`\frac{${F(a.value, 1)}\cdot ${F(x, 1)}^2 + ${F(b.value, 1)}\cdot ${F(y, 1)}^2}{2} = ${F(tr, 0)}`],
        ['Cost if both had to reduce equally:', T`\frac{(${F(a.value, 1)} + ${F(b.value, 1)})\cdot ${F(q, 1)}^2}{2} = ${F(eq, 0)}`],
        ['The authority does not have to know who can do it cheaply: the price reveals it. (No plant can reduce by more than 100.)', null],
      ]);
    }
    upd();
  }

  const vizMethod = root => caseLab(root, 'Which approach is it?', '', [
    ['No shares of tobacco and arms companies.', 0, '', 'Negative screening.'],
    ['The best third of each industry by score.', 1, '', 'Positive screening, best in class.'],
    ['The fund, as a shareholder, votes against the pay policy and negotiates with the board.', 2, '', 'Engagement, proxy voting.'],
    ['Loan to a water supplier in Kenya: return of 4%, with a yearly report on households connected.', 3, '', 'Impact: intention, return, measurement.'],
    ['Donation to a hospital.', 4, '', 'Philanthropy: no financial return.'],
    ['Public campaign to replace two members of an oil company’s board.', 2, '', 'Engagement, in its combative form.'],
  ], ['Negative screening', 'Positive screening', 'Engagement', 'Impact investing', 'Philanthropy']);

  const vizFid = root => caseLab(root, 'Permissible for an American trustee?', 'According to the traditional reading of fiduciary duty described in the curriculum.', [
    ['Climate risk of coastal properties reduces the estimated cash flow, and therefore we pay less.', 0, '', 'It concerns risk and return: even obligatory.'],
    ['We accept 1% lower return because the board members like solar energy, and beneficiaries did not consent.', 1, '', 'Sacrificing return for own preferences.'],
    ['Two funds are equally good financially; we choose the one with better labour practice.', 0, '', 'Tie-breaker: allowed as a secondary consideration.'],
    ['The foundation’s founding document orders the exclusion of alcohol.', 0, '', 'Authorisation by the client or the statutes.'],
    ['The brochure calls the fund “green” because one of its forty holdings makes wind turbines.', 1, '', 'Greenwashing: misleading.'],
  ], ['Permissible', 'Not permissible']);

  KT.chapter({
    id: 'caia2reg/esg', level: 'C2',
    kicker: 'CAIA Level II · Ethics, Regulation, ESG',
    title: 'ESG Analysis and Application',
    lead: 'Two raters disagree, a trustee may not give away money that belongs to others, and a noisy workshop can agree with the hotel next door. We measure materiality, the cost of exclusion and the price of impact, and place ESG where economics puts it: among externalities.',
    tex: T`\text{materiality} = \htmlClass{c-beta}{P(\text{event})}\cdot\htmlClass{c-prem}{E[\text{loss}]}`,
    legend: [['c-beta', 'how likely'], ['c-prem', 'how much it costs']],
    story: [
      ['es-rate', '<path d="M12 54 V44 H28 V54 M38 54 V34 H54 V54 M64 54 V24 H80 V54 M90 54 V12 H106 V54" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="72" cy="14" r="6" fill="var(--hero-accent)"/>', 'Ratings, materiality', 'What do we measure?'],
      ['es-fid', '<path d="M60 8 V54 M24 18 H96 M24 18 L12 40 H36 Z M96 18 L84 40 H108 Z M44 56 H76" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="12" r="5" fill="var(--hero-accent)"/>', 'Fiduciary duty', 'Whose money, whose values?'],
      ['es-app', '<path d="M60 6 L108 56 H12 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="66" cy="40" r="7" fill="var(--hero-accent)"/>', 'Screening and impact', 'Return, risk, impact'],
      ['es-ext', '<rect x="10" y="28" width="34" height="28" fill="currentColor"/><path d="M18 28 V10 H28 V28" fill="currentColor"/><path d="M50 14 Q64 4 76 14 T108 14 M50 28 Q64 18 76 28 T108 28" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Externalities', 'Coase, permits'],
    ],
    secs: [
      ['es-theory', 'Theory', 'Theory: information, value or a common good?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Materiality</b><p>What would influence the decision of a reasonable user.</p></div>
<div><b>GRI, SASB, TCFD</b><p>Reporting frameworks: for all stakeholders, for investors by industry, on climate risk.</p></div>
<div><b>Greenwashing</b><p>Exaggerated claim about sustainability.</p></div>
<div><b>Impact investing</b><p>Measurable social effect as an intention, with a financial return.</p></div>
<div><b>MRI, PRI</b><p>Mission-related and programme-related investments of foundations.</p></div>
<div><b>Externality</b><p>Effect on people who are not parties to the transaction.</p></div>
<div><b>Tragedy of the commons</b><p>Common goods are overused.</p></div>
<div><b>Property right</b><p>Who may decide on a resource, and sell this right?</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1960 Ronald Coase published a study on radio frequencies and stray cattle. Twenty Chicago economists invited him to dinner to prove he was wrong; the vote at the beginning was 20 to 1 against him, by the end of the evening 21 to 0 for him. His thesis: if rights are clear and bargaining is free, the parties themselves find the efficient solution. The practical lesson is the reverse: <b>where bargaining is not free, institutions are needed</b>. Emission trading, which halved acid rain in America in the 1990s, is the child of this thought. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three different questions</h3>
<table class="t"><tr><th>Question</th><th>Answer belongs to</th></tr>
<tr><td>Does it influence cash flow or risk?</td><td>analysis: must be considered, like everything else</td></tr>
<tr><td>Do we accept a lower return for it?</td><td>the owner of the money: values, authorisation</td></tr>
<tr><td>How will the world really be better?</td><td>externalities: price, regulation, engagement</td></tr></table>
<p>Whoever answers the second question with the arguments of the first misleads others, or themselves.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Studies measure the right thing.</b> With one-factor risk adjustment ESG often seems better; with several factors (quality, low volatility) the advantage usually disappears.</p>
<p><b>2. Ratings are comparable.</b> They are not.</p>
<p><b>3. The intention is genuine.</b> Some impact funds may only be labelled so.</p>
<p><b>4. Whoever sells causes harm to the company.</b> Hardly: somebody else buys.</p>
</div>`],
      ['es-rate', 'Ratings, materiality', 'Ratings and materiality', T`
<viz rate>
<p><b>Relative or absolute?</b> An oil company may be bad compared with a software firm, and yet the best in its own industry. The first view serves exclusion, the second best-in-class selection.</p>
<viz mat>
<table class="t"><tr><th>Framework</th><th>For whom?</th><th>What?</th></tr>
<tr><td>GRI</td><td>all stakeholders</td><td>the company’s effect on the economy, environment and society</td></tr>
<tr><td>SASB</td><td>investors</td><td>financially material issues by industry: a map of 5 categories and 25+ topics</td></tr>
<tr><td>TCFD</td><td>investors, lenders</td><td>climate risk: governance, strategy, risk management, measures</td></tr></table>
<p><b>Steps of a materiality assessment:</b> identify → assess and plan → implement → monitor → report, have it verified → revise; with a structured questionnaire among stakeholders. <b>Life cycle of an issue:</b> emerging (pre-financial) → rising awareness, first losses → fully priced in or regulated. The gain lies in recognising the first phase.</p>`],
      ['es-fid', 'Fiduciary duty', 'Fiduciary duty and evidence', T`
<viz fid>
<table class="t"><tr><th>Region</th><th>Emphasis (according to the curriculum)</th></tr>
<tr><td>United States</td><td>the financial interest of beneficiaries comes first; ESG if it concerns risk and return, or as a secondary consideration; action against greenwashing</td></tr>
<tr><td>Europe</td><td>compulsory disclosure, sustainability risks must be taken into account</td></tr>
<tr><td>Asia</td><td>few formal rules, developing; Hong Kong and Singapore in the lead</td></tr></table>
<p>The current legal state: <a href="#/caia2reg/regulation27">Global Regulation Today</a>.</p>
<table class="t"><tr><th>For special consideration</th><th>Against</th></tr>
<tr><td>returns adjusted by one factor are at least as good</td><td>adjusted by several factors there is no extra return</td></tr>
<tr><td>protects from lawsuits, penalties, scandals</td><td>without authorisation only the financial interest may count</td></tr>
<tr><td>a better world is a non-cash benefit for investors, too</td><td>the manager spends others’ money on own causes</td></tr></table>
<p><b>Discount rate:</b> ESG belongs in the cash flows (and in the discount rate to the extent of systematic risk). A lower rate “as a reward” is already a preference, which must be admitted.</p>
<p><b>Compliance tasks:</b> check marketing for greenwashing · policy tailored to the fund · controls that the portfolio meets promises · tests over time · a log of exceptions.</p>`],
      ['es-app', 'Screening, impact', 'Screening, engagement, impact', T`
<viz method>
<viz scr>
<table class="t"><tr><th>Three features of impact investing</th><th>Distinguishes from</th></tr>
<tr><td>Intention</td><td>screening and integration</td></tr>
<tr><td>Financial return (below or at market rate)</td><td>philanthropy</td></tr>
<tr><td>Measurement of impact</td><td>good wishes</td></tr></table>
<p><b>Foundations in the United States:</b> <b>MRI</b>: market return and mission; <b>PRI</b>: the primary purpose is the mission, return is not a significant purpose, no political activity; it counts towards the compulsory yearly distribution.</p>
<viz irr>
<p><b>Five steps:</b> 1 mission and values → 2 themes → 3 investment policy (target triangle of return, risk, impact) → 4 finding and evaluating deals → 5 building and managing the portfolio.</p>`],
      ['es-ext', 'Externalities', 'Externalities and market solutions', T`
<viz coase>
<viz cap>
<div class="fgrid"><div class="fcard"><span class="flabel">Condition of the optimum</span>$$MC_A(x_A) = MC_B(x_B) = P$$</div><div class="fcard"><span class="flabel">Reduction required</span>$$x_A + x_B = R$$</div></div>
<table class="t"><tr><th>Tool</th><th>Fixed</th><th>Uncertain</th></tr>
<tr><td>tax</td><td>price</td><td>quantity</td></tr>
<tr><td>permits</td><td>quantity</td><td>price (may collapse if the reduction is easy)</td></tr>
<tr><td>prohibition, standard</td><td>technology</td><td>cost</td></tr>
<tr><td>property right, lawsuit</td><td>who decides</td><td>works only with few parties</td></tr></table>
<p><b>Hayek:</b> knowledge is dispersed, no authority can gather it; prices convey it. <b>Tragedy of the commons:</b> the gain is mine, the damage is shared by all, so each uses too much. The two together explain why good solutions create a price where there was none.</p>`],
      ['es-prac', 'In practice', 'How is it done in practice? An honest ESG policy', T`
<ol class="steps">
<li><b>Dispute</b><span class="who">board of a university endowment</span><p>Students demand divestment from fossil fuels; the investment head is afraid of losing return.</p></li>
<li><b>Separate the questions</b><p>What is risk, what is values, what is impact? Three separate agenda items.</p></li>
<li><b>Risk</b><span class="who">staff</span><p>Holding: 6% of the portfolio. Stress test with a carbon price of 100: −0.7% on the whole portfolio. Goes into every valuation from now on.</p></li>
<li><b>Values</b><p>Cost of exclusion: tracking error 1.1%, expected difference between −0.1% and 0. The board votes: coal is excluded, oil is not.</p></li>
<li><b>Impact</b><p>Exclusion does not reduce emissions: so engagement at the 12 largest emitters, and 2% for impact investments.</p></li>
<li><b>Measurement</b><p>Three indicators, two raters; if they differ by more than two classes, own analysis.</p></li>
<li><b>Wording</b><p>“Coal-free” and not “sustainable”: only what can be checked.</p></li>
<li><b>After a year</b><p>Report with failures as well: four of twelve companies did not even answer.</p></li>
</ol>`],
    ],
    viz: { rate: vizRate, mat: vizMat, fid: vizFid, method: vizMethod, scr: vizScr, irr: vizIRR, coase: vizCoase, cap: vizCap },
    qa: [
      ['Why is the correlation between ESG ratings low, and what follows for an investor?', 'Agencies choose different topics, weights and measures, and there is no observable event against which a score could be tested, unlike default for credit ratings. One rating is therefore an opinion. An investor should know the methodology, use several sources, focus on material issues and carry out own analysis where scores diverge.', ['topics, weights, measures', 'no testable event', 'own analysis']],
      ['Present the arguments for and against giving special consideration to ESG in valuation.', 'For: one-factor-adjusted returns are not worse; protection from litigation and scandals; non-financial benefits. Against: with several factors no extra return remains; without the client’s consent the fiduciary may serve only financial interests; lower discount rates redirect clients’ wealth to the manager’s own causes. Effects on cash flow and risk must be considered in either case.', ['for: three', 'against: three', 'cash flow in any case']],
      ['What distinguishes impact investing from screening and from philanthropy?', 'Intentionality: a social or environmental effect is a goal in itself, unlike in screening. Financial return: capital is expected back, below or at the market rate, unlike a donation. Measurement: the effect is measured and reported.', ['intention', 'return', 'measurement']],
      ['Explain the Coase theorem and its limits for climate change.', 'If property rights are clear and transaction costs are zero, the parties bargain their way to the efficient outcome whichever side the law favours; the law determines only distribution. With climate change billions are affected, rights are unclear, future generations cannot negotiate, so transaction costs are prohibitive. Hence taxes, caps with trading or regulation.', ['clear rights, no costs', 'outcome same, distribution differs', 'many parties']],
      ['Why do sin stocks tend to earn higher returns?', 'Many investors avoid them, so demand and prices are lower, and expected returns higher; those who hold them are paid for litigation, regulatory and social risk. Part of the excess return is explained by exposure to factors such as profitability and low investment. The implication: exclusion based on values may have a cost.', ['lower demand', 'risk', 'factor exposure']],
    ],
    probs: [
      ['Rank by materiality (3 points)', 'A: probability 40%, loss 5 million; B: 10%, 30 million; C: 2%, 120 million. Company value 250 million. Order? What does the order hide?', [
        ['Expected loss', T`$$A = 2.0;\ B = 3.0;\ C = 2.4$$`],
        ['Order', 'B, C, A'],
        ['Hidden', 'C may take nearly half of the company: it deserves separate treatment (insurance, control).']]],
      ['Cost of exclusion (3 points)', 'We exclude 9% of the index; its relative volatility is 20%, its extra return 1.5%. Tracking error and expected difference?', [
        ['Tracking error', T`$$9\%\cdot 20\% = 1.8\%$$`],
        ['Return', T`$$-9\%\cdot 1.5\% = -0.135\%$$`]]],
      ['Price of impact (4 points)', 'Impact fund: 8% IRR for 8 years instead of 12%, 20 million invested. Final difference and its present value at 12%?', [
        ['Values', T`$$20\cdot 1.12^8 = 49.5;\quad 20\cdot 1.08^8 = 37.0$$`],
        ['Difference', T`$$12.5\ \text{million}$$`],
        ['Present value', T`$$12.5/1.12^8 = 5.1\ \text{million}$$`]]],
      ['Coase (4 points)', 'A mill causes damage of 4 million to a fish farm. Filter at the mill 3 million, own water treatment at the farm 5 million. What happens, and who pays, if (a) the mill may pollute, (b) the farm is entitled to clean water?', [
        ['Efficient', T`$$\min(4, 3, 5) = 3:\ \text{filter}$$`],
        ['(a)', 'The farm pays the mill between 3 and 4 million for the filter.'],
        ['(b)', 'The mill installs it at its own cost.'],
        ['Condition', 'Cost of bargaining below 1 million in case (a).']]],
      ['Emission trading (4 points)', 'Reduction of 60 is required. Marginal costs: A: 1·x, B: 2·x. Distribution, price, saving compared with 30–30?', [
        ['Equality', T`$$x_A = 2x_B;\ x_A = 40,\ x_B = 20$$`],
        ['Price', T`$$40$$`],
        ['Cost', T`$$\tfrac12\cdot 40^2 + 20^2 = 800 + 400 = 1200$$`],
        ['Compared', T`$$\tfrac12\cdot 30^2 + 30^2 = 1350:\ \text{saving } 11\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Trustee Ignacy Wren manages the pension fund of a transport company (2 billion). Members have not been asked about ESG. Consultant Saoirse Lund presents the following:</p><p>(1) “Agency X rates Pelgar Oil among the best in its industry, agency Y rejects it altogether.” (2) “We should exclude 10% of the index, energy; its relative volatility is 22%, and its extra return 1%.” (3) “An impact fund offers 7% instead of 11%; the difference is our contribution to society.” (4) “Flood risk of the logistics portfolio is missing from the valuation: probability 6% a year, loss 15 million.” (5) “Studies with a single market factor show that ESG portfolios are better.” The brochure drafted by the consultant is titled “Our fully sustainable fund”.</p>',
    mcq: [
      ['The most likely explanation of (1):', ['X rates relative to the industry, Y in absolute terms', 'one of them made an arithmetic error', 'credit ratings differ, too', 'Pelgar has defaulted'], 0, 'Within the oil industry a company may be exemplary, whereas in absolute terms oil is excluded. The agencies measure different things.'],
      ['Tracking error of proposal (2):', ['2.2%', '22%', '0.1%', '12%'], 0, '10% · 22%.'],
      ['Expected loss of return in (2):', ['0.10%', '1.0%', '2.2%', '0%'], 0, '10% weight · 1% extra return = 0.10%.'],
      ['Proposal (3) for this fund:', ['is problematic without the members’ authorisation', 'is obligatory', 'is acceptable because of the good cause', 'is a programme-related investment'], 0, 'A sacrifice of 4 points.'],
      ['Issue (4) must be:', ['built into the valuation as a financial risk', 'ignored, because it concerns the environment', 'left to the voters', 'handled by exclusion of transport shares'], 0, 'It is an expected loss like any other. Leaving it out would overstate the value and violate the duty of care.'],
      ['Expected yearly loss in (4):', ['0.9 million', '15 million', '0.09 million', '2.5 million'], 0, '6% · 15 million = 0.9 million a year.'],
      ['The weakness of (5):', ['with several factors the advantage usually disappears', 'market factors do not exist', 'returns cannot be measured', 'it proves the opposite'], 0, 'ESG portfolios often contain more large, high-quality companies. If this is taken into account, little alpha remains.'],
      ['The title of the brochure:', ['may be greenwashing', 'is required', 'is proof of impact', 'is acceptable below 5 billion'], 0, '“Fully” can hardly be proved, and disagreement among the agencies shows this. Unsupported claims mislead investors.'],
      ['Which framework is made for investors by industry?', ['SASB', 'GRI', 'the Coase theorem', 'the Kyoto Protocol'], 0, 'SASB describes, industry by industry, what is financially material. GRI is aimed at all stakeholders.'],
      ['An investment whose primary purpose is a foundation’s mission, and return is not significant:', ['PRI', 'MRI', 'best in class', 'sin stock'], 0, 'A programme-related investment serves the purpose and may count towards the required distribution. A mission-related one is expected to bring a market return.'],
      ['In emission trading, permits are sold by the one that:', ['can reduce emissions more cheaply', 'has higher reduction costs', 'is larger', 'pollutes more'], 0, 'For them avoiding a tonne costs less than the permit brings. The reduction thus takes place where it is cheapest.'],
      ['The Coase theorem fails for climate change mainly because:', ['transaction costs are prohibitive with so many parties', 'there is no damage', 'law always favours producers', 'prices are fixed'], 0, 'Billions of people and future generations cannot negotiate a contract with each other.'],
    ],
    sum: {
      formTitle: 'Key ideas', formHead: ['Topic', 'Content', 'Note'],
      formulas: [['Materiality', 'probability × expected loss', 'watch the rare, large ones'], ['Four approaches', 'negative, positive screening, engagement, impact', ''], ['Impact', 'intention, return, measurement', ''], ['Exclusion', 'share × relative volatility', 'tracking error'], ['Coase', 'efficient outcome under any rule', 'without transaction costs'], ['Trading', T`$MC_A = MC_B = P$`, '']],
      mistakes: [['ESG always raises (or always reduces) return.', 'Evidence is mixed; depends on factors.'], ['Selling a share punishes the company.', 'Somebody else buys.'], ['ESG score = objective measure.', 'An opinion with a method.'], ['Lower discount rate for good companies.', 'That is a preference, not analysis.']],
      terms: [['proxy voting', 'voting at the shareholders’ meeting'], ['best in class', 'the best of each industry'], ['cap and trade', 'ceiling + tradable permits'], ['stewardship', 'responsible ownership'], ['enviropreneur', 'entrepreneur solving environmental problems'], ['divestment', 'selling for ethical reasons']],
      goals: [['Ratings and materiality', '<a href="#es-rate">Part 1</a>, T1, P1'], ['Fiduciary duty', '<a href="#es-fid">Part 2</a>, T2'], ['Screening and impact', '<a href="#es-app">Part 3</a>, T3, T5, P2–P3'], ['Externalities', '<a href="#es-ext">Part 4</a>, T4, P4–P5']],
      note: 'Previous: <a href="#/caia2reg/esgalts">ESG and Alternative Investments</a>. Recent developments: <a href="#/caia2reg/sustain">Sustainability in Practice</a>. Next: <a href="#/caia2mod/rates">Modeling Overview and Interest Rate Models</a>.',
    },
    defs: { MA: ['Marginal cost of reduction at A', ''], MB: ['Marginal cost at B', ''], xa: ['Reduction at A', ''], xb: ['Reduction at B', ''], P: ['Price of a permit', ''], R: ['Required total reduction', ''] },
    symbols: [['MC_A', 'MA'], ['MC_B', 'MB'], ['x_A', 'xa'], ['x_B', 'xb'], ['P', 'P'], ['R', 'R']],
    terms: [['Tracking error', 'Volatility of the difference from the index.'], ['transaction costs', 'Cost of finding, negotiating and enforcing an agreement.'], ['stakeholders', 'Everybody affected by the company.'], ['tie-breaker', 'Aspect that decides between otherwise equal options.'], ['best-in-class', 'Selecting the best of each industry.'], ['permits', 'Tradable rights to emit.']],
  });
})();
