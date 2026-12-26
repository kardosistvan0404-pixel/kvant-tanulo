/* CFA Level I · Quantitative Methods · Reading 9: Parametric and Non-Parametric Tests of Independence
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, table, tCdf, tInv, chiPdf, chiCdf, chiInv, band, mean } = KT.tools;
  const zero = () => 0;
  const corr = (a, b) => { const A = mean(a), B = mean(b); let u = 0, v = 0, w = 0; a.forEach((x, i) => { u += (x - A) * (b[i] - B); v += (x - A) ** 2; w += (b[i] - B) ** 2; }); return u / Math.sqrt(v * w); };
  const ranks = a => { const s = [...a].sort((x, y) => x - y); return a.map(v => (s.indexOf(v) + s.lastIndexOf(v)) / 2 + 1); };

  function vizR(root) {
    const f = frame(root, 'How large must a correlation be to count?', 'Between the two pink curves a sample correlation is not significant at the 5% level.');
    const r = slider(f.ctr, { label: 'Sample correlation r', min: -0.95, max: 0.95, step: 0.01, value: 0.4, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Sample size n', min: 5, max: 150, step: 1, value: 38, format: n0 }, upd);
    const edge = N => { const c = tInv(0.975, N - 2); return c / Math.sqrt(N - 2 + c * c); }, xs = linspace(5, 150, 145), E = new Map(xs.map(x => [x, edge(x)]));
    function upd() {
      const R = r.value, N = n.value, t = R * Math.sqrt(N - 2) / Math.sqrt(1 - R * R), c = tInv(0.975, N - 2), pv = 2 * (1 - tCdf(Math.abs(t), N - 2)), sig = Math.abs(t) > c, e = x => E.get(x);
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [0, 150], label: 'Sample size n', format: an, ticks: 8 }, y: { domain: [-1, 1], label: 'Sample correlation', format: an, ticks: 8 }, legend: [{ label: 'Border of significance', color: C2 }, { label: 'Our sample', color: C4 }],
        series: [band(xs, x => -e(x), e, MUTED, 0.15), { type: 'line', data: xs.map(x => [x, e(x)]), color: C2, width: 2.5, name: 'Border' }, { type: 'line', data: xs.map(x => [x, -e(x)]), color: C2, width: 2.5, name: 'Border' }, { type: 'hline', value: 0 }, { type: 'points', data: [[N, R]], color: C4, r: 8, name: 'Our sample' }] });
      f.out.innerHTML = `<span>t-statistic: <b>${n2(t)}</b></span><span>Critical value: <b>±${n3(c)}</b></span><span>p-value: <b>${p1(pv)}</b></span><span><b>${sig ? 'Reject ρ = 0' : 'Do not reject ρ = 0'}</b></span>`;
      explain(f.calc, [
        ['The correlation is turned into a t-statistic:', T`t = \frac{${F(R)}\cdot\sqrt{${N} - 2}}{\sqrt{1 - ${FP(R)}^2}} = \frac{${F(R * Math.sqrt(N - 2), 3)}}{${F(Math.sqrt(1 - R * R), 3)}} = ${F(t)}`],
        ['Two parameters (two means) had to be estimated, so the degrees of freedom are:', T`${N} - 2 = ${N - 2}, \qquad \text{critical value } \pm ${F(c, 3)}`],
        ['The smallest correlation that is significant with this sample size:', T`\frac{${F(c, 3)}}{\sqrt{${N - 2} + ${F(c, 3)}^2}} = ${F(edge(N))}`],
        ['In a small sample even a strong correlation may be chance. In a large one a weak correlation can already be significant.', null],
      ]);
    }
    upd();
  }

  const X = [2.1, 3.4, 4.0, 5.2, 6.1, 7.3, 8.0, 9.1, 10.2, 11.0], Y0 = [1.8, 1.2, 3.6, 2.9, 3.2, 6.1, 4.4, 7.2, 5.3, 5.9];
  function vizSp(root) {
    const f = frame(root, 'Values or ranks? The effect of one outlier', 'Ten fund managers, returns in two years. The slider moves the second-year result of the best manager.');
    const o = slider(f.ctr, { label: 'Second-year return of the last manager', min: -30, max: 30, step: 0.1, value: 5.9, format: v => n1(v) + '%' }, upd);
    function upd() {
      const Y = [...Y0]; Y[9] = o.value; const p = corr(X, Y), rx = ranks(X), ry = ranks(Y), s = corr(rx, ry), d2 = rx.reduce((a, v, i) => a + (v - ry[i]) ** 2, 0), t = v => v * Math.sqrt(8) / Math.sqrt(1 - v * v), whole = ry.every(v => v % 1 === 0);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 12], label: 'Return in year 1 (%)', format: an, ticks: 7 }, y: { domain: [Math.min(-1, o.value - 3), Math.max(9, o.value + 3)], label: 'Return in year 2 (%)', format: an, ticks: 7 },
        series: [{ type: 'points', data: X.slice(0, 9).map((x, i) => [x, Y[i]]), color: C1, r: 6, name: 'Manager' }, { type: 'points', data: [[X[9], Y[9]]], color: C4, r: 8, name: 'The moved one' }] });
      f.out.innerHTML = `<span>Pearson correlation: <b>${n2(p)}</b></span><span>Spearman rank correlation: <b>${n2(s)}</b></span>`;
      explain(f.calc, [
        ['The ranks in the two years, from the lowest to the highest:', T`\begin{array}{l|${'c'.repeat(10)}} \text{year 1} & ${rx.join('&')} \\ \text{year 2} & ${ry.join('&')} \end{array}`],
        ['The sum of the squared rank differences:', T`\textstyle\sum d_i^2 = ${F(d2, whole ? 0 : 1)}`],
        ['The Spearman rank correlation:', T`r_s = 1 - \frac{6\cdot ${F(d2, whole ? 0 : 1)}}{10\cdot(10^2 - 1)} = ${F(1 - 6 * d2 / 990, 3)}`],
        ['Push the slider to +30. Above 7.2% this manager is the best, with rank 10. From there on only the Pearson correlation changes, because for it the distance counts. The Spearman value stays the same.', null],
      ]);
    }
    upd();
  }

  const O = [[30, 20, 10], [25, 40, 25], [5, 20, 25]], RT = [60, 90, 50], CT = [60, 80, 60], E = RT.map(r => CT.map(c => r * c / 200)), RN = ['Low growth', 'Medium growth', 'High growth'], CN = ['Low debt', 'Medium debt', 'High debt'];
  function vizCt(root) {
    const f = frame(root, 'Observed against expected', '200 firms by sales growth and level of debt. Each cell: observed number, expected number under independence, contribution to the statistic.');
    const s = slider(f.ctr, { label: 'Strength of the relationship', min: 0, max: 1, step: 0.1, value: 1, format: p0 }, upd);
    function upd() {
      const k = s.value, Q = O.map((r, i) => r.map((o, j) => E[i][j] + k * (o - E[i][j]))), con = Q.map((r, i) => r.map((q, j) => (q - E[i][j]) ** 2 / E[i][j])), x = con.flat().reduce((a, b) => a + b, 0), c = chiInv(0.95, 4), t = document.createElement('div'), d = document.createElement('div'), g = u => chiPdf(u, 4);
      t.innerHTML = table(['', ...CN, 'Total'], [...Q.map((r, i) => [`<b>${RN[i]}</b>`, ...r.map((q, j) => `<b>${an(Math.round(q * 10) / 10)}</b> <span class="small">/ ${n0(E[i][j])} / ${n2(con[i][j])}</span>`), RT[i]]), ['<b>Total</b>', ...CT, 200]]);
      f.plot.innerHTML = ''; f.plot.append(t, d);
      draw(d, { height: 260, autoFit: false, x: { domain: [0, 28], label: 'Chi-square statistic', format: an, ticks: 8 }, y: { domain: [0, 0.21], label: 'Density', format: () => '' }, legend: [{ label: 'If the two features are independent', color: C1 }, { label: 'Rejection region, 5%', color: C2 }, { label: 'Our result', color: C4 }], series: [band(linspace(c, 28, 60), zero, g, C2, 0.5), { type: 'line', data: linspace(0.01, 28, 220).map(u => [u, g(u)]), color: C1, width: 3 }, { type: 'segment', from: [x, 0], to: [x, 0.19], color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Chi-square: <b>${n2(x)}</b></span><span>Critical value: <b>${n2(c)}</b></span><span><b>${x > c ? 'Reject independence' : 'Do not reject independence'}</b></span>`;
      explain(f.calc, [
        ['The expected number in the first cell. If growth and debt were unrelated, low-debt firms would make up the same 30% in each row:', T`E_{11} = \frac{60\cdot 60}{200} = 18`],
        ['The contribution of this cell:', T`\frac{(${F(Q[0][0], 1)} - 18)^2}{18} = ${F(con[0][0])}`],
        ['The sum over all nine cells:', T`\chi^2 = ${con.flat().map(v => F(v)).join('+')} = ${F(x)}`],
        ['Degrees of freedom and decision:', T`(3-1)(3-1) = 4, \qquad ${F(x)} ${x > c ? '>' : T`\le`} ${F(c)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1/independence',
    kicker: 'CFA Level I · Quantitative Methods · Reading 9',
    title: 'Parametric and Non-Parametric Tests of Independence',
    lead: 'In our sample two things seem to move together. Is this a real relationship, or did the sample just happen to turn out that way? This chapter has three answers for three kinds of data: measured values (the t-test of the correlation), ranks (Spearman), and categories (the contingency table).',
    tex: T`t = \frac{\htmlClass{c-beta}{r}\sqrt{\htmlClass{c-prem}{n-2}}}{\sqrt{1 - r^2}}, \qquad \chi^2 = \sum\frac{(O_{ij} - E_{ij})^2}{E_{ij}}`,
    legend: [['c-beta', 'strength of the relationship'], ['c-prem', 'amount of evidence']],
    story: [
      ['in-r', '<g fill="currentColor"><circle cx="16" cy="48" r="5"/><circle cx="34" cy="38" r="5"/><circle cx="50" cy="42" r="5"/><circle cx="66" cy="24" r="5"/><circle cx="84" cy="28" r="5"/><circle cx="102" cy="12" r="5"/></g><path d="M10 54 L110 8" stroke="var(--hero-accent)" stroke-width="3"/>', 'Correlation test', 'For measured values'],
      ['in-sp', '<rect x="14" y="34" width="26" height="22" fill="currentColor"/><rect x="47" y="12" width="26" height="44" fill="var(--hero-accent)"/><rect x="80" y="24" width="26" height="32" fill="currentColor"/>', 'Spearman', 'For ranks'],
      ['in-ct', '<g fill="none" stroke="currentColor" stroke-width="3"><rect x="20" y="6" width="80" height="50"/><path d="M47 6 V56 M73 6 V56 M20 31 H100"/></g><rect x="22" y="8" width="23" height="21" fill="var(--hero-accent)"/>', 'Contingency table', 'For categories'],
      ['in-prac', '<path d="M60 8 V26 M60 26 L24 46 M60 26 V46 M60 26 L96 46" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="50" r="7" fill="currentColor"/><circle cx="60" cy="50" r="7" fill="var(--hero-accent)"/><circle cx="96" cy="50" r="7" fill="currentColor"/>', 'Which one?', 'Choosing and using'],
    ],
    secs: [
      ['in-theory', 'Theory', 'Theory: when is a relationship real?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Independence</b><p>Knowing one variable tells us nothing about the other.</p></div>
<div><b>Correlation coefficient</b><i>r in the sample, ρ in the population</i><p>Strength and direction of the <i>linear</i> relationship, between −1 and +1. This is the Pearson correlation.</p></div>
<div><b>Rank</b><p>The place of a value in the ordered list: 1st, 2nd, 3rd and so on.</p></div>
<div><b>Contingency table</b><i>two-way table</i><p>Counts how many items have each combination of two features.</p></div>
<div><b>Observed frequency</b><i>O</i><p>The number of items actually found in a cell.</p></div>
<div><b>Expected frequency</b><i>E</i><p>The number we would find on average if the two features were independent.</p></div>
<div><b>Parametric test</b><p>Is about a parameter and assumes a distribution. Here: both variables are normal.</p></div>
<div><b>Nonparametric test</b><p>Does without such assumptions. Suitable for ranks and categories.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Karl Pearson</b> gave us both the usual correlation coefficient and, in 1900, the chi-square test, one of the most important inventions in statistics. The psychologist <b>Charles Spearman</b> introduced the rank correlation in 1904. He wanted to compare school results in different subjects, where only the order of the pupils was reliable. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: how large would the coincidence have to be?</h3>
<p>Take two completely unrelated variables and draw a small sample. The sample correlation will almost never be exactly zero. So a correlation of 0.3 proves nothing by itself. The question is always: <b>how often would unrelated variables produce something like this?</b> In all three tests the null hypothesis says “no relationship”, and we look for enough evidence against it.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The pairs are independent of each other.</b> Two unrelated series that both rise over time, such as the number of mobile phones and the price of gold, will be highly correlated. The test then “proves” a relationship that does not exist. This is why we use returns and not prices.</p>
<p><b>2. For the t-test of the correlation both variables are normal.</b> One extreme month can create or destroy the correlation. If this is a danger, we use ranks.</p>
<p><b>3. The relationship is linear (Pearson).</b> With $Y = X^2$ the two are perfectly related, yet the correlation can be zero.</p>
<p><b>4. The expected frequencies are not too small (contingency table).</b> As a rule of thumb at least 5 in each cell. Otherwise the statistic does not follow the chi-square distribution, and we have to merge categories.</p>
</div>
<div class="box warn"><p><b>Correlation is not causation.</b> A significant test says that the relationship is probably not chance. It does not say which variable affects the other, or whether a third one moves both.</p></div>`],
      ['in-r', 'Correlation test', 'Is the correlation zero? The parametric t-test', T`
$$H_0: \rho = 0, \qquad H_a: \rho \ne 0$$
$$t = \frac{r\sqrt{n-2}}{\sqrt{1-r^2}}, \qquad df = n - 2$$
<p>The statistic grows in two ways: with a stronger correlation and with a larger sample.</p>
<p><b>Example.</b> Over 38 months the correlation between a share’s return and the change in the oil price was 0.40.</p>
$$t = \frac{0.40\cdot\sqrt{36}}{\sqrt{1 - 0.16}} = \frac{2.4}{0.917} = 2.62$$
<p>The critical value for 36 degrees of freedom is 2.028, so we reject the null hypothesis. The relationship is significant.</p>
<viz r>
<details class="derive"><summary>Why n − 2 degrees of freedom?</summary>
<p>The correlation measures how closely the points lie to a straight line. A straight line has two parameters, an intercept and a slope. Two points always lie exactly on a line, so with $n = 2$ the correlation is always +1 or −1 and says nothing. Real information begins only with the third point. We will meet the same number again in <a href="#/cfa1/regression">Reading 10</a>, where the t-test of the slope gives exactly the same result.</p></details>`],
      ['in-sp', 'Rank correlation', 'The Spearman rank correlation', T`
<p>If the data are ranks, or if they are far from normal, we replace each value with its rank and calculate the correlation of the ranks. If all ranks are whole numbers (no ties), there is a short formula:</p>
$$r_s = 1 - \frac{6\sum_{i=1}^{n} d_i^2}{n(n^2-1)}$$
<p>where $d_i$ is the difference between the two ranks of item $i$.</p>
<ol class="steps">
<li><b>Rank both series separately</b><p>If several values are equal, they share the average of their places. Two values in 2nd and 3rd place both get $(2+3)/2 = 2.5$.</p></li>
<li><b>Take the difference of the ranks for each item and square it</b></li>
<li><b>Add them up and use the formula</b><p>Identical order: $\sum d_i^2 = 0$ and $r_s = 1$. Opposite order: $r_s = -1$.</p></li>
<li><b>Test the result</b><p>With the same formula as before, $t = \frac{r_s\sqrt{n-2}}{\sqrt{1-r_s^2}}$. For samples larger than 30 this follows a t-distribution with $n-2$ degrees of freedom. For smaller samples a special table is needed.</p></li>
</ol>
<viz sp>
<table class="t"><tr><th></th><th>Pearson</th><th>Spearman</th></tr>
<tr><td>Uses</td><td>values</td><td>ranks</td></tr><tr><td>Measures</td><td>linear relationship</td><td>any relationship that always goes in one direction</td></tr><tr><td>Outliers</td><td>very sensitive</td><td>hardly sensitive</td></tr><tr><td>Test</td><td>parametric, normal variables</td><td>nonparametric</td></tr></table>`],
      ['in-ct', 'Contingency table', 'Categories: the chi-square test of independence', T`
<p>Can we tell from a company’s growth how much debt it has? Here we have no measured pairs but classes: low, medium, high. We count how many of the 200 firms fall into each combination.</p>
$$\chi^2 = \sum_{i=1}^{r}\sum_{j=1}^{c}\frac{(O_{ij} - E_{ij})^2}{E_{ij}}, \qquad E_{ij} = \frac{(\text{total of row } i)(\text{total of column } j)}{\text{overall total}}$$
$$df = (r-1)(c-1)$$
<viz ct>
<details class="derive"><summary>Where does the formula of the expected frequency come from?</summary>
<p>For independent events the probabilities are multiplied. The share of low-growth firms is $60/200 = 30\%$, and the share of low-debt firms is also $60/200 = 30\%$. If the two are independent, the share of firms with both is $30\%\cdot 30\% = 9\%$, and 9% of 200 firms is 18. In general:</p>
$$200\cdot\frac{60}{200}\cdot\frac{60}{200} = \frac{60\cdot 60}{200} = 18$$</details>
<details class="derive"><summary>Why (r − 1)(c − 1) degrees of freedom?</summary>
<p>The row and column totals are given. In a $3\times 3$ table we may fill in only four cells freely. The others then follow from the totals.</p></details>
<div class="box key"><p><b>Always one-tailed.</b> Deviations are squared, so any relationship, in whatever direction, makes the statistic larger. We reject only for large values, and the whole 5% lies in the right tail. The test does not show the direction. For that we have to look at the cells: here low growth goes together with low debt more often than expected (30 against 18).</p></div>`],
      ['in-prac', 'In practice', 'Which test, and how is it used?', T`
<table class="t"><tr><th>Data</th><th>Test</th><th>Degrees of freedom</th></tr>
<tr><td>Measured values, approximately normal</td><td>t-test of the Pearson correlation</td><td>$n-2$</td></tr>
<tr><td>Ranks, or values with outliers</td><td>t-test of the Spearman correlation</td><td>$n-2$</td></tr>
<tr><td>Categories</td><td>chi-square test of a contingency table</td><td>$(r-1)(c-1)$</td></tr></table>
<h3>Do good funds stay good?</h3>
<ol class="steps">
<li><b>The question</b><span class="who">pension fund</span><p>Should we choose managers by last year’s ranking?</p></li>
<li><b>The data</b><span class="who">analyst</span><p>62 funds with their ranks in two consecutive years. Closed funds must stay in the sample.</p></li>
<li><b>The choice of test</b><span class="who">analyst</span><p>Ranks, so Spearman. The result is $r_s = 0.30$.</p></li>
<li><b>The test</b><span class="who">analyst</span><p>$t = \frac{0.30\sqrt{60}}{\sqrt{1 - 0.09}} = 2.44$, and the critical value is 2.00. The relationship is significant.</p></li>
<li><b>The meaning</b><span class="who">investment committee</span><p>There is some persistence, but it is weak. A first look at the details often shows that it comes from the bottom of the list: expensive funds stay bad. This is an argument against the worst funds and not for the best ones.</p></li>
</ol>
<div class="tiles"><div class="tile"><b>Significant</b><p>Probably not chance.</p></div><div class="tile"><b>Strong</b><p>A separate question: how large is r?</p></div><div class="tile"><b>Useful</b><p>Can money be made from it after costs?</p></div></div>`],
    ],
    viz: { r: vizR, sp: vizSp, ct: vizCt },
    qa: [
      ['How do we test whether a correlation is significantly different from zero?', T`The null hypothesis is $\rho = 0$. The test statistic is $t = r\sqrt{n-2}/\sqrt{1-r^2}$, which follows a t-distribution with $n-2$ degrees of freedom if both variables are normally distributed. If its absolute value is greater than the critical value, we reject the null hypothesis. The statistic increases both with the correlation and with the sample size, so the same $r = 0.3$ may be insignificant with 27 observations and significant with 62. Significance does not mean that the relationship is strong, and it does not prove a cause.`, [T`$H_0: \rho = 0$`, T`$df = n-2$`, 'depends on r and n', 'not a proof of cause']],
      ['When would you use the Spearman rank correlation instead of the Pearson correlation?', 'When the data are ranks to begin with, when they are far from normal, when there are outliers, or when the relationship always goes in one direction but is not linear. Spearman uses only the order, so an extreme value counts no more than any other first place. It is a nonparametric measure and needs fewer assumptions. The price is that it ignores the size of the differences, which is a loss of information if the data really are normal. For samples above 30 it is tested with the same t-statistic as the Pearson correlation.', ['ranks', 'outliers, non-normality', 'one-directional but not linear', 'same t-formula for n > 30']],
      ['Describe the chi-square test of independence with a contingency table.', T`The items are classified by two features, and we count them in a table with $r$ rows and $c$ columns. For each cell we calculate the number expected under independence: row total times column total, divided by the overall total. The statistic is the sum of the squared differences between observed and expected numbers, each divided by the expected number. Under independence it follows a chi-square distribution with $(r-1)(c-1)$ degrees of freedom. We reject for large values only. The test shows that there is a relationship, but not its direction or strength.`, ['observed and expected', 'row × column / total', T`$(r-1)(c-1)$`, 'right tail only']],
      ['Why is a large value of the chi-square statistic evidence against independence, but a small one is not evidence for a relationship in the opposite direction?', 'Because each deviation is squared. If a cell has more items than expected or fewer, both increase the statistic. A value near zero means that the observed table is almost exactly the expected one, which is what independence predicts. So there is no “opposite direction” on the left side. That is why the whole significance level is placed in the right tail. The nature of the relationship can be seen from the sign of the differences in the single cells.', ['squared deviations', 'near zero means a good fit', 'one-tailed test', 'look at the cells']],
      ['An analyst finds a correlation of 0.92 between the level of a share index and a country’s consumption of cheese over 40 years. The t-test is highly significant. What is your comment?', 'The test assumes that the observations are independent of each other. Two series that both grow over time do not meet this: each year’s value is close to the last one. The common trend creates a high correlation between things that have nothing to do with each other. The right comparison is between yearly changes or returns, and the correlation will probably disappear. Even if it did not, a significant correlation would not show a cause, and an economic reason would be needed.', ['trend', 'observations not independent', 'use changes, not levels', 'spurious correlation']],
    ],
    probs: [
      ['Test of a correlation', 'The sample correlation of two funds is 0.30. Is it significant at the 5% level with 27 observations, and with 62? The critical values are 2.060 and 2.000.', [
        ['With 27 observations', T`$$t = \frac{0.30\cdot\sqrt{25}}{\sqrt{1 - 0.09}} = \frac{1.5}{0.954} = 1.57$$<p>Below 2.060: not significant.</p>`],
        ['With 62 observations', T`$$t = \frac{0.30\cdot\sqrt{60}}{\sqrt{0.91}} = \frac{2.324}{0.954} = 2.44$$<p>Above 2.000: significant.</p>`],
        ['Interpretation', 'The strength of the relationship is the same. Only the amount of evidence is different.']]],
      ['Spearman rank correlation', 'Ten analysts were ranked in two years. Ranks in year 1: 1, 2, …, 10. The same people in year 2: 2, 1, 5, 3, 4, 9, 6, 10, 7, 8. Calculate the rank correlation.', [
        ['Rank differences', T`$$-1,\ 1,\ -2,\ 1,\ 1,\ -3,\ 1,\ -2,\ 2,\ 2$$`],
        ['Sum of squares', T`$$1 + 1 + 4 + 1 + 1 + 9 + 1 + 4 + 4 + 4 = 30$$`],
        ['Rank correlation', T`$$r_s = 1 - \frac{6\cdot 30}{10\cdot 99} = 1 - 0.182 = 0.818$$`],
        ['Interpretation', 'A strong, positive relationship: the good ones stayed near the top. With only 10 people the t-table may not be used. The special table of critical values gives 0.648 at the 5% level, so the result is significant.']]],
      ['Contingency table, 2 × 2', 'Of 120 firms, 60 were taken over and 60 were not. Of those taken over, 45 were small and 15 large. Of the others, 35 were small and 25 large. Is size independent of being taken over? (5% level, critical value 3.841)', [
        ['Totals', 'Small: 45 + 35 = 80. Large: 15 + 25 = 40. Altogether 120.'],
        ['Expected numbers', T`$$E_{\text{small}} = \frac{60\cdot 80}{120} = 40, \qquad E_{\text{large}} = \frac{60\cdot 40}{120} = 20$$<p>in both rows.</p>`],
        ['Statistic', T`$$\frac{(45-40)^2}{40} + \frac{(15-20)^2}{20} + \frac{(35-40)^2}{40} + \frac{(25-20)^2}{20}$$$$= 0.625 + 1.25 + 0.625 + 1.25 = 3.75$$`],
        ['Decision', T`<p>$df = (2-1)(2-1) = 1$. Because $3.75 \lt 3.841$, we do not reject independence, but only just. A larger sample would be worth collecting.</p>`]]],
      ['Contingency table, 2 × 3', '100 domestic funds and 100 foreign funds have been rated. Domestic: 50 good, 30 average, 20 poor. Foreign: 30 good, 40 average, 30 poor. Is the rating independent of the type of fund? (critical value 5.991)', [
        ['Expected numbers', T`$$\frac{100\cdot 80}{200} = 40,\quad \frac{100\cdot 70}{200} = 35,\quad \frac{100\cdot 50}{200} = 25$$<p>in both rows.</p>`],
        ['Contributions in one row', T`$$\frac{10^2}{40} = 2.5,\quad \frac{5^2}{35} = 0.714,\quad \frac{5^2}{25} = 1.0$$`],
        ['Statistic', T`$$2\cdot(2.5 + 0.714 + 1.0) = 8.43$$`],
        ['Decision', T`<p>$df = (2-1)(3-1) = 2$. Because $8.43 \gt 5.991$, we reject independence. The largest contribution comes from the good ratings: there are more of them among domestic funds than expected.</p>`]]],
    ],
    mcq: [
      ['The test statistic for a zero population correlation has:', [T`$n$ degrees of freedom`, T`$n-1$ degrees of freedom`, T`$n-2$ degrees of freedom`], 2, 'Two parameters have to be estimated.'],
      ['The sample correlation is 0.45 with 36 observations. The t-statistic is closest to:', ['0.50', '2.70', '2.94'], 2, T`$0.45\sqrt{34}/\sqrt{1-0.2025} = 2.624/0.893 = 2.94$.`],
      ['With an unchanged sample correlation the sample size grows. The t-statistic:', ['decreases', 'increases in absolute value', 'does not change'], 1, T`$\sqrt{n-2}$ is in the numerator.`],
      ['The Spearman rank correlation is a:', ['parametric measure of the linear relationship', 'nonparametric measure based on ranks', 'test of the equality of two variances'], 1, 'It needs only the order of the data.'],
      ['Two funds share the 4th and 5th place. In the Spearman calculation both get the rank:', ['4', '4.5', '5'], 1, 'Equal values share the average of their places.'],
      ['Two rankings are exactly opposite. The Spearman correlation is:', ['−1', '0', '+1'], 0, 'The relationship is perfect and negative.'],
      ['A table has 4 rows and 3 columns. The chi-square test of independence has:', ['6 degrees of freedom', '7 degrees of freedom', '12 degrees of freedom'], 0, T`$(4-1)(3-1) = 6$.`],
      ['A row total is 80, a column total 50, the overall total 400. The expected number in the cell is:', ['10', '13', '32.5'], 0, T`$80\cdot 50/400 = 10$.`],
      ['In a cell 24 firms were observed and 16 were expected. The contribution to the chi-square statistic is:', ['2.67', '4.00', '8.00'], 1, T`$(24-16)^2/16 = 4$.`],
      ['The null hypothesis of the contingency table test is that the two characteristics:', ['are independent', 'are positively correlated', 'have the same variance'], 0, 'Large values of the statistic speak against it.'],
      ['The chi-square test of independence rejects the null hypothesis if the statistic is:', ['below the lower critical value', 'above the critical value', 'outside two critical values'], 1, 'It is a right-tailed test.'],
      ['Which data call most clearly for a nonparametric test?', ['Monthly returns that are approximately normal', 'Rankings of managers', 'A sample of 500 interest rate changes'], 1, 'Ranks are ordinal data.'],
    ],
    sum: {
      formulas: [
        ['is a correlation significant?', T`$t = \dfrac{r\sqrt{n-2}}{\sqrt{1-r^2}}$`, T`$df = n-2$, normal variables`],
        ['rank correlation', T`$r_s = 1 - \dfrac{6\sum d_i^2}{n(n^2-1)}$`, 'exact only without ties'],
        ['expected frequency', T`$E_{ij} = \dfrac{\text{row total}\cdot\text{column total}}{\text{overall total}}$`, 'under independence'],
        ['are two features independent?', T`$\chi^2 = \sum\dfrac{(O-E)^2}{E}$`, T`$df = (r-1)(c-1)$, right tail`],
      ],
      mistakes: [['Dividing by the observed number.', 'The squared difference is divided by the expected number.'], ['Two-tailed critical value for the contingency table.', 'The test is right-tailed: 5% in the upper tail.'], ['“Significant, so strong.”', 'A weak correlation can be significant in a large sample.'], ['Counting the “total” row and column in the degrees of freedom.', 'Only the real categories count.']],
      terms: [['Pearson correlation', 'the usual measure of a linear relationship'], ['Spearman rank correlation', 'the correlation of the ranks'], ['contingency table', 'a table of frequencies by two features'], ['observed frequency', 'the number actually counted'], ['expected frequency', 'the number under independence'], ['spurious correlation', 'a correlation without a real relationship']],
      goals: [['Explain parametric and nonparametric tests of a zero correlation and decide on its rejection', '<a href="#in-r">Parts 1 and 2</a>, T1, T2, T5, P1, P2'], ['Explain tests of independence based on contingency tables', '<a href="#in-ct">Part 3</a>, T3, T4, P3, P4']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. The 2027 curriculum rebuilds the quantitative modules, and the new ones get their own chapters.',
    },
    defs: { rho: ['Population correlation (ρ)', 'The true, unknown correlation.'], r: ['Sample correlation (r)', 'Calculated from the observed pairs.'], rs: ['Spearman rank correlation', 'The correlation of the ranks.'], di: ['Rank difference', 'The difference between the two ranks of the same item.'], O: ['Observed frequency', 'The number counted in row i and column j.'], E: ['Expected frequency', 'The number in row i and column j if the features were independent.'], chi: ['Chi-square statistic (χ²)', 'The total distance between the observed and expected table.'], df: ['Degrees of freedom', 'The number of independent pieces of information.'], H0: ['Null hypothesis', 'No relationship.'], Ha: ['Alternative hypothesis', 'There is a relationship.'] },
    symbols: [[T`\rho`, 'rho'], ['r_s', 'rs'], ['d_i', 'di'], [/O_\{ij\}/, 'O'], [/E_\{(?:ij|11)\}/, 'E'], [T`\chi^2`, 'chi'], ['df', 'df'], ['H_0', 'H0'], ['H_a', 'Ha']],
    terms: [['outlier', 'A value far away from all the others.'], ['degrees of freedom', 'The number of independent pieces of information left after estimation.'], ['nonparametric', 'Nonparametric method', 'Makes few assumptions about the distribution of the population.'], ['critical value', 'The border of the rejection region.'], ['persistence', 'The tendency of good or bad results to continue.'], ['ordinal data', 'Data that can be ordered, but whose distances have no meaning.'], ['significant', 'Statistically significant', 'Unlikely to be the result of chance at the chosen significance level.']],
  });
})();
