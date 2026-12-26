/* CAIA Level II · Due Diligence, Manager Selection · Selection of a Fund Manager (chapter 32)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normInv, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizTrans(root) {
    const f = frame(root, 'Transition matrix: does the winner win again?', 'Rows: quartile of the previous fund. Columns: quartile of the next fund of the same manager.');
    const r = slider(f.ctr, { label: 'Correlation between consecutive funds', min: 0, max: 0.9, step: 0.05, value: 0.2, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Pairs of funds in the study', min: 40, max: 2000, step: 40, value: 2000, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Sample', min: 1, max: 20, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const R = rng(60 + s.value), D = Array.from({ length: n.value }, () => { const a = normal(R); return [a, r.value * a + Math.sqrt(1 - r.value ** 2) * normal(R)]; }), rk = j => { const o = D.map((d, i) => [d[j], i]).sort((x, y) => y[0] - x[0]), q = []; o.forEach((x, i) => { q[x[1]] = Math.floor(4 * i / D.length); }); return q; }, a = rk(0), b = rk(1), M = Array.from({ length: 4 }, () => [0, 0, 0, 0]); a.forEach((q, i) => M[q][b[i]]++); const L = ['1 (best)', '2', '3', '4 (worst)'], pc = M.map(x => x.map(v => v / (D.length / 4))), se = Math.sqrt(0.25 * 0.75 / (n.value / 4));
      f.plot.innerHTML = table(['Previous \\ next', ...L], M.map((x, i) => [L[i], ...pc[i].map(p0)]), []);
      f.out.innerHTML = `<span>Stays at the top: <b>${p0(pc[0][0])}</b></span><span>Stays at the bottom: <b>${p0(pc[3][3])}</b></span><span>Pure chance: 25% ± ${n0(200 * se)} points</span>`;
      explain(f.calc, [
        ['Test for the top cell:', T`z = \frac{${F(pc[0][0], 3)} - 0.25}{\sqrt{0.25\cdot 0.75/${n.value / 4}}} = ${F((pc[0][0] - 0.25) / se, 1)}`],
        ['Persistence is visible on the diagonal. Set the correlation to zero and the number of pairs to 40: matrices with 50% and more on the diagonal arise again and again by chance. Many studies have similarly small samples.', null],
      ]);
    }
    upd();
  }

  function vizLuck(root) {
    const f = frame(root, 'Top quartile three times in a row', 'How many of the managers achieve this without skill?');
    const m = slider(f.ctr, { label: 'Number of managers', min: 50, max: 2000, step: 50, value: 400, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Consecutive funds', min: 1, max: 6, step: 1, value: 3, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Share of truly good managers', min: 0, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of a good one being in the top quartile', min: 0.25, max: 0.9, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const q = (0.25 - g.value * p.value) / (1 - g.value), qq = Math.max(0, q), l = m.value * (1 - g.value) * qq ** k.value, s = m.value * g.value * p.value ** k.value;
      f.plot.innerHTML = bars([{ label: 'By chance', off: 0, w: 100 * l / Math.max(1e-9, l + s), color: C2, text: n1(l) }, { label: 'By skill', off: 0, w: 100 * s / Math.max(1e-9, l + s), color: C1, text: n1(s) }]);
      f.out.innerHTML = `<span>Managers with this record: <b>${n1(l + s)}</b></span><span>Probability that such a manager is truly good: <b>${p0(s / Math.max(1e-9, l + s))}</b></span>`;
      explain(f.calc, [
        ['Good ones:', T`${m.value}\cdot ${F(g.value, 2)}\cdot ${F(p.value, 2)}^{${k.value}} = ${F(s, 1)}`],
        ['All others:', T`${m.value}\cdot ${F(1 - g.value, 2)}\cdot ${F(qq, 3)}^{${k.value}} = ${F(l, 1)}`],
        ['A series of successes is informative only if good managers are not too rare and are clearly better. A manager has a handful of funds in an entire career: too few to prove skill statistically.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'When does one know how good a fund is?', 'Correlation of the interim result with the final one, by age of the fund.');
    const t = slider(f.ctr, { label: 'Age of the last fund when the next is raised (years)', min: 1, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    const u = slider(f.ctr, { label: 'Uncertainty in the valuation of unsold companies', min: 0.5, max: 4, step: 0.25, value: 2, format: n2 }, upd);
    function upd() {
      const real = x => 1 / (1 + Math.exp(-(x - 6) / 1.1)), c = x => 1 / Math.sqrt(1 + (u.value * (1 - real(x))) ** 2), X = linspace(0.5, 12, 80);
      draw(f.plot, { height: 200, x: { domain: [0, 12], label: 'Age of the fund', format: n0 }, y: { domain: [0, 1.05], label: 'Share, correlation', format: n1 }, legend: [{ label: 'share realised', color: C4 }, { label: 'correlation with the final result', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, real(x)]), color: C4, width: 2.2, dash: true }, { type: 'line', data: X.map(x => [x, c(x)]), color: C1, width: 3 }, { type: 'points', data: [[t.value, c(t.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Realised: <b>${p0(real(t.value))}</b></span><span>Correlation with the final result: <b>${n2(c(t.value))}</b></span>`;
      explain(f.calc, [
        ['Model assumption:', T`\rho = \frac{1}{\sqrt{1 + (${F(u.value, 2)}\cdot(1 - ${F(real(t.value), 2)}))^2}} = ${F(c(t.value), 2)}`],
        ['Managers raise the next fund after about three years, when hardly anything has been sold. The last fund whose result is known is often already eight or ten years old, from another market and perhaps with other people. Persistence may exist and still not be exploitable.', null],
      ]);
    }
    upd();
  }

  function vizSize(root) {
    const f = frame(root, 'Fund size: whose optimum?', 'With growing size good deals become rarer. Profit over the life of the fund.');
    const a = slider(f.ctr, { label: 'Gross profit of the first billion', min: 0.4, max: 2, step: 0.05, value: 1.1, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Decline in average profit per further billion', min: 0.02, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Yearly management fee (10 years)', min: 0, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Size of the fund (billion)', min: 0.2, max: 8, step: 0.2, value: 3, format: n1 }, upd);
    function upd() {
      const g = x => a.value - b.value * Math.max(0, x - 1), fee = x => x * m.value * 10, car = x => 0.2 * Math.max(0, x * g(x) - fee(x)), gp = x => fee(x) + car(x), lp = x => x * g(x) - gp(x), X = linspace(0.2, 8, 78), Lp = X.map(lp), Gp = X.map(gp), iR = X.map(x => lp(x) / x), oL = X[Lp.indexOf(Math.max(...Lp))], oG = X[Gp.indexOf(Math.max(...Gp))];
      draw(f.plot, { height: 210, x: { domain: [0, 8], label: 'Fund size in billions', format: n0 }, y: { domain: [Math.min(0, ...Lp) - 0.1, Math.max(...Lp, ...Gp) + 0.2], label: 'Profit in billions', format: n1 }, legend: [{ label: 'investors', color: C1 }, { label: 'manager', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Lp[i]]), color: C1, width: 3 }, { type: 'line', data: X.map((x, i) => [x, Gp[i]]), color: C2, width: 3 }, { type: 'vline', value: s.value, color: MUTED }] });
      f.out.innerHTML = `<span>Net return on capital: <b>${p0(lp(s.value) / s.value)}</b></span><span>Manager: <b>${n2(gp(s.value))}</b> billion, of which fee ${n2(fee(s.value))}</span><span>Most profit for investors: <b>${n1(oL)}</b>, for the manager: <b>${n1(oG)}</b> billion</span>`;
      explain(f.calc, [
        ['Gross profit:', T`${F(s.value, 1)}\cdot ${P(g(s.value), 0)} = ${F(s.value * g(s.value), 2)}`],
        ['Manager: fee plus 20% of the profit after fees:', T`${F(fee(s.value), 2)} + ${F(car(s.value), 2)} = ${F(gp(s.value), 2)}`],
        ['The manager’s optimum lies further to the right: the fee grows with size, whatever the return. This is moral hazard without any fraud. Remedies: a cap on fund size, a decreasing fee rate, a substantial own contribution.', null],
      ]);
    }
    upd();
  }

  function vizHold(root) {
    const f = frame(root, 'The holdup problem', 'An investor invests time and money in a relationship; afterwards the manager can change the terms.');
    const v = slider(f.ctr, { label: 'Joint advantage of a close relationship (million)', min: 0, max: 20, step: 1, value: 12, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Investor’s advance effort (million)', min: 0, max: 12, step: 0.5, value: 4, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Share the manager can take afterwards', min: 0, max: 1, step: 0.05, value: 0.75, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Contractual limit on this share', min: 0.2, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const o = (1 - g.value) * v.value - c.value, q = (1 - Math.min(g.value, p.value)) * v.value - c.value;
      f.plot.innerHTML = table(['', 'Investor', 'Manager', 'Together'], [['Relationship without protection', s1(o), s1(g.value * v.value), s1(v.value - c.value)], ['… does it come about?', o >= 0 ? 'yes' : 'no', '', o >= 0 ? s1(v.value - c.value) : '0'], ['Relationship with contractual limit', s1(q), s1(Math.min(g.value, p.value) * v.value), s1(v.value - c.value)], ['… does it come about?', q >= 0 ? 'yes' : 'no', '', q >= 0 ? s1(v.value - c.value) : '0']], [1, 3]);
      f.out.innerHTML = `<span>${v.value - c.value > 0 && o < 0 ? 'Worthwhile for both, but it fails out of distrust' : o >= 0 ? 'Comes about even without protection' : 'Not worthwhile at all'}</span>${o < 0 && q >= 0 ? '<span><b>The limit helps both sides</b></span>' : ''}`;
      explain(f.calc, [
        ['Investor without protection:', T`(1 - ${F(g.value, 2)})\cdot ${v.value} - ${F(c.value, 1)} = ${F(o, 1)}`],
        ['The effort is spent and cannot be recovered; so the other side has the power afterwards. The investor anticipates this and stays passive. Commitments (rights to participate in the next fund, fixed terms, reputation) limit power, and are thus in the manager’s own interest.', null],
      ]);
    }
    upd();
  }

  function vizAuto(root) {
    const f = frame(root, 'Volatility over longer periods', 'From monthly to yearly volatility if returns are autocorrelated.');
    const s = slider(f.ctr, { label: 'Reported monthly volatility', min: 0.002, max: 0.06, step: 0.001, value: 0.015, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Autocorrelation from month to month', min: -0.4, max: 0.9, step: 0.05, value: 0.5, format: n2 }, upd);
    function upd() {
      const m = t => { let v = t; for (let k = 1; k < t; k++) v += 2 * (t - k) * a.value ** k; return Math.sqrt(v); }, X = Array.from({ length: 12 }, (_, i) => i + 1);
      draw(f.plot, { height: 190, x: { domain: [1, 12], label: 'Months', format: n0 }, y: { domain: [0, s.value * Math.max(12 * 0.62, m(12)) * 1.05], label: 'Volatility', format: p0 }, legend: [{ label: 'root-of-time rule', color: MUTED }, { label: 'with autocorrelation', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, s.value * Math.sqrt(t)]), color: MUTED, width: 2.2, dash: true }, { type: 'line', data: X.map(t => [t, s.value * m(t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Root rule: <b>${p1(s.value * Math.sqrt(12))}</b></span><span>Correct: <b>${p1(s.value * m(12))}</b></span><span>Extreme case of perfect autocorrelation: ${p0(12 * s.value)}</span>`;
      explain(f.calc, [
        ['Variance over T months:', T`\sigma_T^2 = \sigma_1^2\left(T + 2\sum_{k=1}^{T-1}(T - k)\rho^k\right)\ \Rightarrow\ ${F(m(12), 2)}\cdot ${P(s.value, 1)} = ${P(s.value * m(12), 1)}`],
        ['Smoothed valuations and trends create positive autocorrelation. Then short-term volatility looks harmless, and the Sharpe ratio is too high. In the late 1990s technology funds received good risk ratings because their daily fluctuations were moderate, although they were rising and later falling for years.', null],
      ]);
    }
    upd();
  }

  const vizProb = root => caseLab(root, 'Which problem is it?', 'Adverse selection, moral hazard or holdup?', [
    ['Before signing the manager conceals the loss of two important employees.', 0, '', 'Hidden information before the contract.'],
    ['After closing the manager raises a second fund and works mostly for it.', 1, '', 'Changed behaviour after the contract.'],
    ['An investor refrains from building up expertise in the manager’s field for fear of worse terms in the next fund.', 2, '', 'Fear of being exploited after an advance effort.'],
    ['Only managers without a track record accept the inexperienced investor’s money.', 0, '', 'The remaining offer is the weaker one.'],
    ['Shortly before the end of the investment period anything is bought in order to keep the fee.', 1, '', ''],
    ['The manager invests in reporting for an investor who then demands a discount.', 2, '', 'Holdup works in both directions.'],
  ], ['Adverse selection', 'Moral hazard', 'Holdup']);

  const vizTeam = root => caseLab(root, 'Which category does the team belong to?', 'Assign the manager.', [
    ['Four funds in 14 years, every one in the top quartile.', 0, '', 'All funds, at least two cycles.'],
    ['Six funds in 18 years, four of them in the top quartile.', 1, '', 'Most, not all.'],
    ['Three partners from a well-known house, first own fund with convincing concept.', 2, '', 'Limited joint history.'],
    ['Once excellent, two poor funds, now new leadership and first successes.', 3, '', 'Restructured.'],
    ['Five funds, always between median and lower quartile.', 4, '', 'Not on the wish list.'],
  ], ['Blue chip', 'Established', 'Emerging', 'Re-emerging', 'None of these']);

  KT.chapter({
    id: 'caia2dd/manager', level: 'C2',
    kicker: 'CAIA Level II · Due Diligence, Manager Selection · Chapter 32',
    title: 'Selection of a Fund Manager',
    lead: 'In private markets the choice of manager decides more than the choice of asset class: between good and bad funds lie ten points of return and more. But are good managers recognisable in advance, or only in retrospect? And would they take your money at all?',
    tex: T`P(\text{top}\,|\,\htmlClass{c-beta}{\text{top}}) \gt \htmlClass{c-prem}{25\%}\ ?`,
    legend: [['c-beta', 'previous fund'], ['c-prem', 'pure chance']],
    story: [
      ['mg-life', '<path d="M8 54 C24 54 28 38 40 26 S70 8 82 14 S100 40 112 48" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="66" cy="12" r="6" fill="var(--hero-accent)"/>', 'Life cycle', 'Marriage and divorce'],
      ['mg-pers', '<rect x="20" y="8" width="22" height="14" fill="var(--hero-accent)"/><rect x="46" y="8" width="22" height="14" fill="currentColor" opacity=".35"/><rect x="72" y="8" width="22" height="14" fill="currentColor" opacity=".2"/><rect x="20" y="26" width="22" height="14" fill="currentColor" opacity=".35"/><rect x="46" y="26" width="22" height="14" fill="var(--hero-accent)" opacity=".8"/><rect x="72" y="26" width="22" height="14" fill="currentColor" opacity=".35"/><rect x="20" y="44" width="22" height="14" fill="currentColor" opacity=".2"/><rect x="46" y="44" width="22" height="14" fill="currentColor" opacity=".35"/><rect x="72" y="44" width="22" height="14" fill="var(--hero-accent)"/>', 'Persistence', 'Does the winner win again?'],
      ['mg-haz', '<circle cx="30" cy="22" r="10" fill="currentColor"/><circle cx="90" cy="22" r="10" fill="var(--hero-accent)"/><path d="M16 54 C16 38 44 38 44 54 M76 54 C76 38 104 38 104 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M52 14 L68 50" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/>', 'Moral hazard and holdup', 'What contracts protect against'],
      ['mg-scr', '<path d="M14 10 H106 L72 36 V56 H48 V36 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="50" r="5" fill="var(--hero-accent)"/>', 'Screening', 'From hundreds to a few'],
    ],
    secs: [
      ['mg-theory', 'Theory', 'Theory: dispersion makes selection important', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Dispersion</b><p>Distance between good and poor funds, often between quartiles.</p></div>
<div><b>Performance persistence</b><p>Good results are followed by good ones, more often than by chance.</p></div>
<div><b>Transition matrix</b><p>Table: from which group to which group?</p></div>
<div><b>Adverse selection</b><p>Hidden information before the contract.</p></div>
<div><b>Moral hazard</b><p>Changed behaviour after the contract.</p></div>
<div><b>Holdup problem</b><p>Cooperation fails for fear of exploitation after an advance effort.</p></div>
<div><b>Gatekeeper</b><p>Adviser, fund of funds or agent providing access to managers.</p></div>
<div><b>Oversubscribed</b><p>More money is offered than the fund accepts.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Michael Jensen showed in 1968 that 115 US mutual funds on average did not beat the market, and that past winners were not future winners. In 2005 Steven Kaplan and Antoinette Schoar found the opposite in private equity: whoever had been good with one fund was often good with the next. The study became the foundation of an entire industry of advisers promising “access to the top quartile”. Nine years later Kaplan was co-author of another study with a telling title: “Has Persistence Persisted in Private Equity?” The answer was: less so with buyouts. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: selection needs three things at once</h3>
<p><b>Differences</b> between managers, <b>recognisability</b> in advance, and <b>access</b>. If one is missing, the effort is in vain. In liquid markets recognisability is usually lacking, in private markets access.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Track records are comparable.</b> Same year, same type of fund, same measure.</p>
<p><b>2. The team remains the same.</b> The firm’s name does not earn a return.</p>
<p><b>3. Success does not change the manager.</b> Larger funds, more wealth, less hunger.</p>
<p><b>4. The investor is attractive, too.</b> Good managers also choose.</p>
</div>`],
      ['mg-life', 'Life cycle', 'The life cycle of a relationship', T`
<table class="t"><tr><th></th><th>Entry</th><th>Build and harvest</th><th>Decline or exit</th></tr>
<tr><td>Track record</td><td>none or from elsewhere</td><td>good, growing</td><td>deteriorating</td></tr>
<tr><td>Fund size</td><td>too small</td><td>rising</td><td>falling, or too large</td></tr>
<tr><td>Raising money</td><td>laborious</td><td>easy, oversubscribed</td><td>difficult again</td></tr>
<tr><td>Strategy</td><td>differentiated, specialised</td><td>expanded</td><td>copied by competitors</td></tr>
<tr><td>Investors</td><td>pioneers, public programmes</td><td>loyal long-term ones</td><td>leave; secondary buyers and newcomers enter</td></tr>
<tr><td>Danger</td><td>team breaks up</td><td>complacency</td><td>succession, spin-off of the best</td></tr></table>
<p>Both sides benefit from staying together: the manager saves time in raising money, the investor saves the search and keeps a place in later funds. New entrants on both sides are at a disadvantage: <b>inexperienced investors meet unproven managers</b>, because the best of both groups already have partners. This is adverse selection in the market as a whole. It is not a law: some newcomers with patience and expertise succeed.</p>
<viz size>
<p>Relationships end like marriages: gradually, by habituation and wealth of the senior partners, or abruptly, by the departure of a few people. A <b>spin-off</b> may be the best opportunity of all: known people with new hunger.</p>`],
      ['mg-pers', 'Persistence', 'Does performance persist?', T`
<p><b>Why it might:</b> networks and exclusive deals, sector knowledge, the ability to improve companies. <b>Why it should not:</b> if everybody knew who is good, these managers would raise fees or size until investors’ advantage vanishes. That they do not may be due to long-term relationships and the desire for reliable investors.</p>
<viz trans>
<table class="t"><tr><th>Finding</th><th>Order of magnitude</th></tr>
<tr><td>Older data, terciles: repeat share on the diagonal</td><td>41–43% instead of 33%</td></tr>
<tr><td>Venture capital, quartiles, 1984–2011: top stays top</td><td>nearly 50% instead of 25%</td></tr>
<tr><td>Buyouts before 2001</td><td>clear persistence at the top</td></tr>
<tr><td>Buyouts since 2001</td><td>little at the top, clearer at the bottom</td></tr></table>
<viz luck>
<viz time>
<h4>Six objections</h4>
<ol>
<li><b>“Top” is undefined:</b> IRR or multiple, realised or total, gross or net, which peer group, which date? See the experiment in <a href="#/caia2rm/benchmark">Benchmarking of Funds and Real Assets</a>.</li>
<li><b>Groups are heterogeneous</b> and different in each year.</li>
<li><b>Luck or skill?</b> Too few funds per manager.</li>
<li><b>Fund size changes:</b> first improving, then declining with excessive size.</li>
<li><b>Trends of entire sectors:</b> around 1999 every technology investor was a genius.</li>
<li><b>Dispersion differs by manager:</b> whoever takes extreme risks is often at the very top, and at the very bottom.</li></ol>`],
      ['mg-haz', 'Moral hazard and holdup', 'What contracts protect against', T`
<viz prob>
<viz hold>
<table class="t"><tr><th>Clauses for investor protection</th><th>Economic clauses</th></tr>
<tr><td>investment strategy and limits</td><td>management fee and expenses</td></tr>
<tr><td>key persons</td><td>own contribution of the manager</td></tr>
<tr><td>termination with and without cause</td><td>distribution waterfall</td></tr>
<tr><td>committees, conflicts of interest, exclusivity</td><td>clawback</td></tr></table>
<p>Details of the contract: <a href="#/caia2ac/private">Access through Private Structures</a> and <a href="#/caia2dd/terms">Due Diligence of Terms and Business</a>.</p>`],
      ['mg-scr', 'Screening', 'Screening: from many to a few', T`
<h4>Three fundamental questions</h4>
<table class="t"><tr><th>Question</th><th>Good answer contains</th></tr>
<tr><td>1. What is the <b>objective</b>?</td><td>markets and instruments; strategy; benchmark. “Capital growth in all markets by all means” is no answer</td></tr>
<tr><td>2. What is the <b>process</b>?</td><td>who decides, who are the key persons, how are decisions made, how are positions monitored? A black box makes this harder: ask about its developers and tests</td></tr>
<tr><td>3. What creates the <b>value</b>?</td><td>better information (<b>gathering</b>) or better analysis (<b>filtering</b>), and why should this last? Those unable to name the source of their return do not have one</td></tr></table>
<p><b>Investment process risk:</b> loss because the declared process is not adhered to; not measurable, but visible by events such as the departure of a key person.</p>
<h4>Judging past performance: late, and with caution</h4>
<p>Look at the numbers <b>last</b>. Whoever begins with a brilliant record afterwards seeks only confirmation (<b>confirmation bias</b>), follows the crowd (<b>herd behaviour</b>), and does not notice it (<b>bias blind spot</b>).</p>
<ul>
<li><b>All</b> funds and accounts, also closed ones; how thinly is the manager spread, how are trades allocated?</li>
<li><b>Track record</b> of at least five years, consistent across funds.</li>
<li><b>Drawdowns:</b> size, duration, cause, consequences drawn.</li></ul>
<table class="t"><tr><th>Five questions for each figure</th><th>What can go wrong?</th></tr>
<tr><td>Accurate?</td><td>fraud, data or calculation errors</td></tr>
<tr><td>Representative?</td><td>cherry-picked period, account or fund</td></tr>
<tr><td>Stationary?</td><td>success attracts competition and money</td></tr>
<tr><td>Manipulated?</td><td>profits shifted into poor months, optimistic valuation</td></tr>
<tr><td>Appropriate?</td><td>Sharpe ratio for option-like or smoothed returns</td></tr></table>
<viz auto>
<h4>From wish list to commitment</h4>
<ol>
<li><b>Wish list:</b> strategy, region, size, following from the portfolio plan.</li>
<li><b>Market map:</b> all teams by attractiveness.</li>
<li><b>Active search:</b> calendar of coming funds, conversations with investors, entrepreneurs, conferences. Reacting to incoming documents only is inefficient: the best do not write.</li>
<li><b>Access:</b> old investors take priority; newcomers offer reliability, knowledge, deals, or a long horizon.</li>
<li><b>Culture:</b> how are mistakes treated, how does the firm speak about rules? A culture of honesty is the best protection against operational risk.</li>
<li><b>Due diligence:</b> process, operations, terms (next chapters). It gathers information; the decision is a separate step.</li></ol>
<viz team>
<deal mkt>`],
      ['mg-prac', 'In practice', 'How is it done in practice? One year, three commitments', T`
<ol class="steps">
<li><b>Plan</b><span class="who">insurance company</span><p>120 million a year for mid-sized European buyouts, three to four funds.</p></li>
<li><b>Map</b><span class="who">two analysts</span><p>164 teams, of which 71 will raise money within 18 months.</p></li>
<li><b>First sieve</b><p>Size 300 million to 1.5 billion, at least two funds, stable team: 26 remain.</p></li>
<li><b>Conversations</b><p>One hour each; first question always: “Which deal went wrong, and why?” 11 remain.</p></li>
<li><b>References</b><p>For each team four calls to people not on its list. 6 remain.</p></li>
<li><b>Numbers</b><span class="who">quantitative team</span><p>Deal by deal: two teams owe 70% of the gain to a single company. 5 remain.</p></li>
<li><b>Access</b><p>One fund is closed to newcomers. The company offers to commit early to the following fund and receives 15 of 30 million requested.</p></li>
<li><b>Result</b><p>Three commitments, 95 million. The remaining 25 million are not forced into the fourth-best.</p></li>
</ol>`],
    ],
    deals: {
      mkt: { w: 740, h: 170, aria: 'Matching of investors and managers', nodes: { L: { x: 95, y: 75, label: 'Investor', sub: 'wish list', kind: 'mkt', w: 120 }, G: { x: 370, y: 75, label: 'Gatekeeper', sub: 'adviser, agent', kind: 'bank', w: 140 }, M: { x: 645, y: 75, label: 'Manager', sub: 'next fund', kind: 'me', w: 120 } }, edges: [{ from: 'L', to: 'G', label: 'mandate, fee', color: 'c1', lane: 1 }, { from: 'G', to: 'L', label: 'selection', color: 'c2', lane: 1 }, { from: 'G', to: 'M', label: 'access request', color: 'c1', lane: 1 }, { from: 'M', to: 'G', label: 'documents', color: 'c2', lane: 1 }], caption: 'Placement agents are paid by the manager, advisers by the investor: ask who pays before listening to the recommendation.' },
    },
    viz: { trans: vizTrans, luck: vizLuck, time: vizTime, size: vizSize, prob: vizProb, hold: vizHold, auto: vizAuto, team: vizTeam },
    qa: [
      ['Describe the three phases of the life cycle of the relationship between manager and investor.', 'Entry: no track record, laborious fund raising, differentiated strategy, pioneers as investors. Build and harvest: good results, growing funds, loyal investors, oversubscription, best for both sides. Decline or exit: falling motivation, competition, succession problems, investors leave and are replaced by newcomers or secondary buyers, or a spin-off is formed.', ['entry', 'build and harvest', 'decline or exit']],
      ['What does a transition matrix show, and how is persistence identified?', 'It shows the share of managers from each performance group of the previous fund that reach each group with the next one. Persistence exists if the frequencies on the diagonal are significantly above those expected by chance, 25% for quartiles or 33% for terciles. With few observations deviations may be random, so a test is needed.', ['rows and columns', 'diagonal', 'chance and significance']],
      ['State four objections to the hypothesis of performance persistence.', 'The definition of “top quartile” can be chosen to suit; peer groups differ from year to year; a manager has too few funds to separate luck and skill; and fund size changes with success. Further: sector trends lift all managers, and dispersion differs. In practice the result of the last fund is not known when the next is raised.', ['definition', 'luck', 'size, timing']],
      ['Distinguish adverse selection, moral hazard and holdup with an example each from private equity.', 'Adverse selection: before the contract; weak managers and inexperienced investors find each other, as the good ones already have partners. Moral hazard: after the contract; the manager increases fund size for higher fees. Holdup: a party refrains from a worthwhile advance effort, fearing the other will exploit it later through worse terms.', ['before', 'after', 'advance effort']],
      ['Why should past performance be examined late in due diligence, and which five questions should be asked about the figures?', 'An impressive record creates a prejudice; subsequent checks merely look for confirmation. So strategy, structure and operations are examined first, and serious defects end the process whatever the numbers. The five questions: Are the figures accurate, representative, stationary, manipulated, and appropriate for this strategy?', ['confirmation bias', 'order', 'five questions']],
    ],
    probs: [
      ['Luck (3 points)', '400 managers, three funds each. How many are three times in the top quartile by pure chance? In fact 15 are observed. What can be said about the probability that one of them has skill?', [
        ['By chance', T`$$400\cdot 0.25^3 = 6.25$$`],
        ['Share', T`$$1 - 6.25/15 = 58\%$$`],
        ['Interpretation', 'Even with a perfect record more than 40% may owe it to luck.']]],
      ['Transition matrix (4 points)', 'Of 120 pairs of funds 40 previously belonged to the top tercile, of which 17 did so again. Share? Significant?', [
        ['Share', T`$$17/40 = 42.5\%\ \text{against } 33.3\%$$`],
        ['Standard error', T`$$\sqrt{\tfrac13\cdot\tfrac23/40} = 7.45\%$$`],
        ['Statistic', T`$$z = 9.2/7.45 = 1.23 \lt 1.96$$`],
        ['Result', 'Indication, but no proof.']]],
      ['Fund size (5 points)', 'Fund of 1 billion: gross profit 100%. Fund of 3 billion: 60%. Fee 2% a year for 10 years, carry 20% on profit after fees. Income of the manager and net profit of the investors in both cases?', [
        ['1 billion', T`$$\text{fee } 200,\ \text{carry } 0.2\cdot 800 = 160:\ 360$$`],
        ['Investors', T`$$1000 - 360 = 640\ (64\%)$$`],
        ['3 billion', T`$$\text{fee } 600,\ \text{carry } 0.2\cdot 1200 = 240:\ 840$$`],
        ['Investors', T`$$1800 - 840 = 960\ (32\%)$$`],
        ['Interpretation', 'Manager earns 2.3 times as much, investors’ return halves.']]],
      ['Smoothing (4 points)', 'True yearly returns: +30, −10, +20, −8%. Reported: +14, +2, +12, +4%. Riskless rate 2%. Sharpe ratios (sample standard deviation)?', [
        ['Means', T`$$8\%\ \text{in both cases}$$`],
        ['Standard deviations', T`$$20.1\%\ \text{and } 5.9\%$$`],
        ['Sharpe ratios', T`$$6/20.1 = 0.30;\quad 6/5.9 = 1.02$$`],
        ['Interpretation', 'Same wealth, more than triple the measure.']]],
      ['Time scaling (3 points)', 'Monthly volatility 2%. Yearly volatility without autocorrelation, and with an autocorrelation of 0.4 (variance factor 25.8 instead of 12)?', [
        ['Without', T`$$2\%\cdot\sqrt{12} = 6.9\%$$`],
        ['With', T`$$2\%\cdot\sqrt{25.8} = 10.2\%$$`],
        ['Understated by', T`$$\text{about a third}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Yasmin Okonjo builds a private equity programme for the Lakeside Employees’ Plan, which has no previous experience. <b>Manager Alder</b> has had three funds, all “top quartile”; Fund III is three years old and has sold no company. The new Fund IV shall be 3.2 billion after 0.9 billion for Fund III. <b>Manager Birch</b>: three partners formerly with a known house, first own fund, 250 million.</p><p>A database with 240 pairs of consecutive funds shows: of 60 funds in the top quartile, 21 were in the top quartile again. <b>Hedge fund Cedar</b> reports monthly volatility of 1% with autocorrelation of 0.5, invests in assets without market prices, and states its objective as “capital growth by all suitable means”. A colleague suggests: “First look at the returns, that saves us work.”</p>',
    mcq: [
      ['The share of repeaters at the top in the database is:', ['35%', '21%', '25%', '8.75%'], 0, '21 / 60.'],
      ['Test statistic against 25%:', ['1.79', '0.40', '3.10', '10.0'], 0, '0.10 / √(0.25 · 0.75 / 60).'],
      ['Conclusion at the 5% level (two-sided):', ['not significant', 'significant', 'persistence refuted', 'persistence proven'], 0, '15 of 60 would be expected by chance. The difference of 6 is about 1.8 standard deviations, less than the required 1.96.'],
      ['The greatest weakness of Alder’s record:', ['Fund III consists only of estimates', 'too many funds', 'the funds are too old', 'its size was too small'], 0, 'Without a single sale, the values come from the manager itself, and at the start of fundraising at that.'],
      ['The increase in size to 3.2 billion raises above all the danger of:', ['moral hazard: higher fees, lower returns', 'holdup', 'instant history', 'survivorship bias'], 0, '2% of 3.2 billion is a large income even without success. In addition, such a sum forces the manager into larger, unfamiliar deals.'],
      ['Birch belongs to the category:', ['emerging', 'blue chip', 'established', 're-emerging'], 0, 'It is the first independent fund, but the partners are experienced. Established managers have several own funds behind them.'],
      ['That Lakeside is approached mainly by unproven managers is an example of:', ['adverse selection', 'moral hazard', 'confirmation bias', 'style drift'], 0, 'Good managers have enough investors and do not need new ones. Those who ask are precisely those rejected elsewhere.'],
      ['Which behaviour makes Lakeside attractive to good managers?', ['reliable long-term commitments', 'demand for daily liquidity', 'publication of all documents', 'commitment to only one fund'], 0, 'Managers want investors who pay on call and invest again in the next fund, even in bad years.'],
      ['Cedar’s objective statement does not answer the question about:', ['markets, strategy and benchmark', 'the legal form', 'the fee', 'the administrator'], 0, 'Almost anything fits “all suitable means”. It is impossible to say later whether the manager has kept to it.'],
      ['Cedar’s yearly volatility is:', ['higher than 3.5%', 'exactly 3.5%', 'lower than 3.5%', '1%'], 0, 'Positive autocorrelation.'],
      ['Cedar’s autocorrelation most probably results from:', ['smoothed valuations', 'high leverage', 'currency hedges', 'a short track record'], 0, 'Without market prices, values are adjusted gradually, so that this month resembles the last one.'],
      ['What is wrong with the colleague’s suggestion?', ['it encourages confirmation bias', 'returns are secret', 'it takes too long', 'returns are irrelevant for risk'], 0, 'Whoever sees good returns first then looks for reasons to invest and overlooks warnings.'],
    ],
    sum: {
      formulas: [['luck', T`$M\cdot 0.25^{n}$`, 'managers with n top funds by chance'], ['test', T`$z = \dfrac{\hat p - p_0}{\sqrt{p_0(1-p_0)/n}}$`, T`$p_0$: 25% or 33%`], ['uncorrelated', T`$\sigma_T = \sigma_1\sqrt T$`, ''], ['perfect autocorrelation', T`$\sigma_T = T\,\sigma_1$`, ''], ['manager’s income', 'fee · size · years + carry', '']],
      mistakes: [['Top quartile = skill.', 'Definition, luck, date.'], ['Bigger fund = more success.', 'Mainly more fees.'], ['Returns first.', 'Returns last.'], ['Good fund = access.', 'The best choose.']],
      terms: [['spin-off', 'team leaves and founds its own firm'], ['deal flow', 'stream of investment opportunities'], ['track record', 'documented past results'], ['cherry-picking', 'showing only the best results'], ['mosaic approach', 'insight from many small public pieces of information'], ['peer group', 'comparable funds']],
      goals: [['Life cycle', '<a href="#mg-life">Part 1</a>, T1, P3'], ['Persistence', '<a href="#mg-pers">Part 2</a>, T2–T3, P1–P2'], ['Moral hazard and holdup', '<a href="#mg-haz">Part 3</a>, T4'], ['Screening', '<a href="#mg-scr">Part 4</a>, T5, P4–P5']],
      note: 'Previous: <a href="#/caia2dd/active">Active Management and New Investments</a>. Next: <a href="#/caia2dd/process">Investment Process Due Diligence</a>.',
    },
    defs: { sT: ['Volatility over T periods', ''], s1: ['Volatility of one period', ''], T: ['Number of periods', ''], k: ['Distance in periods', ''], rho: ['Correlation', 'here: autocorrelation or with the final result'], M: ['Number of managers', ''], n: ['Number of funds or observations', ''], ph: ['Observed share', ''], p0: ['Share expected by chance', ''], z: ['Test statistic', ''] },
    symbols: [[T`\sigma_T`, 'sT'], [T`\sigma_1`, 's1'], ['T', 'T'], ['k', 'k'], [T`\rho`, 'rho'], ['M', 'M'], ['n', 'n'], [T`\hat p`, 'ph'], ['p_0', 'p0'], ['z', 'z']],
    terms: [['carry', 'Profit share of the manager.'], ['clawback', 'Repayment of excess profit share.'], ['Sharpe ratio', 'Return above the riskless rate per unit of volatility.'], ['autocorrelation', 'Correlation of a series with its own past.'], ['spin-off', 'Team leaves a firm and founds its own.'], ['drawdown', 'Loss since the highest value.'], ['buyout', 'Purchase of a company with much borrowed money.']],
  });
})();
