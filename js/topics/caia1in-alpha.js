/* CAIA Level I · Introduction and Tools · Alpha, Beta, and Hypothesis Testing
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normPdf, normCdf, normInv, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s2 = sp(n2), mo = v => n0(v) + ' months', yr = v => n0(v) + ' years';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizAttr(root) {
    const f = frame(root, 'Skill or luck? If we knew the truth', 'Riskless rate 3%, expected market return 9%. The fund’s true beta and true expected return are known here.');
    const b = slider(f.ctr, { label: 'Beta', min: 0, max: 2, step: 0.05, value: 0.6, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Expected return of the fund', min: 0, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Realised market return', min: -0.3, max: 0.3, step: 0.01, value: 0.14, format: h0 }, upd);
    const r = slider(f.ctr, { label: 'Realised return of the fund', min: -0.3, max: 0.3, step: 0.01, value: 0.13, format: h0 }, upd);
    function upd() {
      const ea = e.value - 0.03 - b.value * 0.06, ep = r.value - 0.03 - b.value * (m.value - 0.03), k = ep - ea;
      f.plot.innerHTML = bars([['Riskless rate', 0.03, MUTED], ['Beta · market', b.value * (m.value - 0.03), C1], ['Skill (ex ante α)', ea, C3], ['Luck', k, C5], ['Realised return', r.value, C4]].map(([t, v, c]) => ({ label: t, ...mid(v, 150), color: c, text: h1(v) })));
      f.out.innerHTML = `<span>Ex ante alpha: <b>${h1(ea)}</b></span><span>Ex post alpha: <b>${h1(ep)}</b></span><span>Luck: <b>${h1(k)}</b></span>`;
      explain(f.calc, [
        ['Required return for this beta:', T`3\% + ${F(b.value, 2)}\cdot 6\% = ${P(0.03 + b.value * 0.06, 1)}`],
        ['Ex ante alpha:', T`${P(e.value, 1)} - ${P(0.03 + b.value * 0.06, 1)} = ${P(ea, 1)}`],
        ['Ex post alpha, with the realised market return:', T`${P(r.value, 0)} - [3\% + ${F(b.value, 2)}\cdot(${P(m.value, 0)} - 3\%)] = ${P(ep, 1)}`],
        ['The difference is luck:', T`${P(ep, 1)} - (${P(ea, 1)}) = ${P(k, 1)}`],
        ['In reality we see only the ex post alpha, and that with an estimated beta, too.', null],
      ]);
    }
    upd();
  }

  function vizReg(root) {
    const f = frame(root, 'Regression, and what a single month does', '48 simulated monthly excess returns; true beta 0.5. We may add an extra shock to the worst month of the market.');
    const a = slider(f.ctr, { label: 'True monthly alpha', min: -0.005, max: 0.015, step: 0.001, value: 0.003, format: h1 }, upd);
    const o = slider(f.ctr, { label: 'Extra shock in the worst month', min: -0.25, max: 0.1, step: 0.01, value: -0.12, format: h0 }, upd);
    let seed = 4; button(f, 'New random run', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), x = Array.from({ length: 48 }, () => 0.005 + 0.045 * normal(R)), e = x.map(() => 0.018 * normal(R)), w = x.indexOf(Math.min(...x)), y = x.map((v, i) => a.value + 0.5 * v + e[i] + (i === w ? o.value : 0));
      const ols = (x, y) => { const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n, sxx = x.reduce((s, v) => s + (v - mx) ** 2, 0), b = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / sxx, A = my - b * mx, sse = x.reduce((s, v, i) => s + (y[i] - A - b * v) ** 2, 0), syy = y.reduce((s, v) => s + (v - my) ** 2, 0), s2e = sse / (n - 2); return { a: A, b, r2: 1 - sse / syy, sa: Math.sqrt(s2e * (1 / n + mx * mx / sxx)), sb: Math.sqrt(s2e / sxx) }; };
      const q = ols(x, y), z = ols(x.filter((_, i) => i !== w), y.filter((_, i) => i !== w)), lo = Math.min(-0.12, ...x) - 0.01, hi = Math.max(0.12, ...x) + 0.01, L = s => [[lo, s.a + s.b * lo], [hi, s.a + s.b * hi]], ys = [...y, ...L(q).map(p => p[1]), ...L(z).map(p => p[1])];
      draw(f.plot, { height: 230, x: { domain: [lo, hi], label: 'Market excess return', format: p0 }, y: { domain: [Math.min(...ys) - 0.01, Math.max(...ys) + 0.01], label: 'Fund excess return', format: p0 }, legend: [{ label: 'with every month', color: C1 }, { label: 'without the worst month', color: C4 }], series: [{ type: 'points', data: x.map((v, i) => [v, y[i]]).filter((_, i) => i !== w), color: MUTED, r: 4 }, { type: 'points', data: [[x[w], y[w]]], color: C2, r: 7 }, { type: 'line', data: L(z), color: C4, dash: true, width: 2.5 }, { type: 'line', data: L(q), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Alpha <b>${h2(q.a)}</b> (t = ${n2(q.a / q.sa)})</span><span>Beta <b>${n2(q.b)}</b> (t = ${n2(q.b / q.sb)})</span><span>R² <b>${p0(q.r2)}</b></span><span>Without that month: beta ${n2(z.b)}, alpha ${h2(z.a)}</span>`;
      explain(f.calc, [
        ['Fitted line:', T`R_t - R_f = ${P(q.a, 2)} ${q.b < 0 ? '-' : '+'} ${F(Math.abs(q.b), 2)}\cdot(R_{m,t} - R_f) + e_t`],
        ['t-statistic of alpha:', T`\frac{${P(q.a, 2)}}{${P(q.sa, 2)}} = ${F(q.a / q.sa, 2)}\quad(${Math.abs(q.a / q.sa) > 1.96 ? '\\gt' : '\\lt'}\ 1.96)`],
        ['Share of idiosyncratic risk in the variance:', T`1 - R^2 = ${P(1 - q.r2, 0)}`],
        ['Least squares squares the errors, so one extreme month pulls the line towards itself. Always look at the chart, and repeat without the outlier.', null],
      ]);
    }
    upd();
  }

  function vizMiss(root) {
    const f = frame(root, 'Alpha made of a forgotten factor', 'The true model has two factors; the analyst knows only the market. The two factors are independent.');
    const a = slider(f.ctr, { label: 'True alpha', min: -0.04, max: 0.04, step: 0.0025, value: -0.01, format: h2 }, upd);
    const b = slider(f.ctr, { label: 'Beta to the second factor', min: 0, max: 1.5, step: 0.05, value: 0.8, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Its premium', min: -0.02, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const u = slider(f.ctr, { label: 'Market beta underestimated by', min: 0, max: 0.5, step: 0.05, value: 0.1, format: n2 }, upd);
    function upd() {
      const x = b.value * p.value, y = u.value * 0.05, e = a.value + x + y;
      f.plot.innerHTML = bars([['True alpha', a.value, C3], ['Forgotten factor', x, C2], ['Beta error', y, C5], ['Estimated alpha', e, C4]].map(([t, v, c]) => ({ label: t, ...mid(v, 400), color: c, text: h2(v) })));
      f.out.innerHTML = `<span>Estimated alpha: <b>${h2(e)}</b></span><span>${a.value <= 0 && e > 0 ? '<b>No skill, still a positive alpha</b>' : ''}</span>`;
      explain(f.calc, [
        ['Reward of the omitted factor:', T`${F(b.value, 2)}\cdot ${P(p.value, 1)} = ${P(x, 2)}`],
        ['Error of market beta, with a premium of 5%:', T`${F(u.value, 2)}\cdot 5\% = ${P(y, 2)}`],
        ['The analyst sees:', T`${P(a.value, 2)} + ${P(x, 2)} + ${P(y, 2)} = ${P(e, 2)}`],
        ['Because risk premia are usually positive, model errors typically <b>overstate</b> skill.', null],
      ]);
    }
    upd();
  }

  const vizSrc = root => caseLab(root, 'What has happened to beta?', 'Or is it really alpha?', [
    ['As more and more money flows in, a hedge fund gradually keeps more long exposure.', 0, '', 'Beta creep: gradual, together with the growth of the sector.', ['Beta creep', 'Beta expansion', 'Market timing']],
    ['In a panic the beta of every fund rises, although nobody has changed positions.', 1, '', 'Beta expansion: because of market conditions.', ['Beta creep', 'Beta expansion', 'Market timing']],
    ['The manager deliberately raises beta to 1.2 before rises, and reduces it to 0.2 before falls.', 2, '', 'Market timing: intentional.', ['Beta creep', 'Beta expansion', 'Market timing']],
    ['A fund that sells options has a fine linear alpha in calm years.', 1, '', 'The relation is not linear; the linear model turns the option premium into alpha.', ['Skill proved', 'Nonlinear risk misread', 'Beta creep']],
    ['A successful market timer had exactly the return belonging to beta in every month. In which case is there an alpha?', 0, '', 'By sub-periods there is none; over a full market cycle, with an average beta, there is.', ['Measured over a full cycle', 'Measured by month', 'In neither case']],
    ['An index fund with very low costs.', 2, '', 'Pure beta driver.', ['Alpha driver', 'Mixture', 'Beta driver']],
  ], ['', '', '']);

  function vizPers(root) {
    const f = frame(root, 'Does success repeat itself?', '200 funds in two consecutive periods of the same length. True alpha differs a little between funds; the rest is luck.');
    const s = slider(f.ctr, { label: 'Dispersion of true skill (yearly)', min: 0, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Idiosyncratic volatility (yearly)', min: 0.02, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Length of a period', min: 1, max: 10, step: 1, value: 3, format: yr }, upd);
    let seed = 9; button(f, 'New random run', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), k = e.value / Math.sqrt(n.value), D = Array.from({ length: 200 }, () => { const a = s.value * normal(R); return [a + k * normal(R), a + k * normal(R)]; }), M = Math.max(...D.flat().map(Math.abs)) * 1.05, th = s.value ** 2 / (s.value ** 2 + k * k);
      const c = [...D].sort((a, b) => b[0] - a[0]).slice(0, 50), med = [...D].map(d => d[1]).sort((a, b) => b - a)[50], rep = c.filter(d => d[1] > med).length, mx = D.reduce((t, d) => t + d[0], 0) / 200, my = D.reduce((t, d) => t + d[1], 0) / 200, cr = D.reduce((t, d) => t + (d[0] - mx) * (d[1] - my), 0) / Math.sqrt(D.reduce((t, d) => t + (d[0] - mx) ** 2, 0) * D.reduce((t, d) => t + (d[1] - my) ** 2, 0));
      draw(f.plot, { height: 230, x: { domain: [-M, M], label: 'Ex post alpha, first period', format: p0 }, y: { domain: [-M, M], label: 'Second period', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'points', data: D, color: C1, r: 3 }, { type: 'line', data: [[-M, -M * th], [M, M * th]], color: C3, width: 3 }] });
      f.out.innerHTML = `<span>Correlation: <b>${s2(cr)}</b> (theoretical ${n2(th)})</span><span>Of the best 50, again among the best 50: <b>${rep}</b> (by pure luck about 13)</span>`;
      explain(f.calc, [
        ['Luck in the average of the period:', T`\frac{${P(e.value, 0)}}{\sqrt{${n.value}}} = ${P(k, 1)}`],
        ['Share of skill in the dispersion = persistence:', T`\frac{${F(s.value * 100, 2)}^2}{${F(s.value * 100, 2)}^2 + ${F(k * 100, 2)}^2} = ${F(th, 2)}`],
        ['The best estimate of true alpha is therefore only this part of the past alpha. If it is 0.1, then from a past 10% one may expect 1%.', null],
      ]);
    }
    upd();
  }

  function vizTrick(root) {
    const f = frame(root, 'A “secret” strategy', 'Every month the fund earns a little more than its index by selling far options; with small probability it loses a lot. The expected gain is zero.');
    const g = slider(f.ctr, { label: 'Monthly extra gain', min: 0.001, max: 0.02, step: 0.001, value: 0.005, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Monthly probability of loss', min: 0.002, max: 0.05, step: 0.002, value: 0.01, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Months elapsed', min: 1, max: 240, step: 1, value: 48, format: n0 }, upd);
    function upd() {
      const L = g.value * (1 - p.value) / p.value, S = x => (1 - p.value) ** x, X = linspace(0, 240, 80);
      draw(f.plot, { height: 200, x: { domain: [0, 240], label: 'Months', format: n0 }, y: { domain: [0, 1.02], label: 'Probability of a spotless record', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, S(x)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, S(n.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Beats its index in every month so far with probability <b>${p0(S(n.value))}</b></span><span>Loss, when it comes: <b>${p0(L)}</b></span>`;
      explain(f.calc, [
        ['No loss for the whole time:', T`(1 - ${F(p.value, 3)})^{${n.value}} = ${P(S(n.value), 1)}`],
        ['Size of the fair loss:', T`\frac{${F(1 - p.value, 3)}\cdot ${P(g.value, 1)}}{${F(p.value, 3)}} = ${P(L, 1)}`],
        ['In such a record there are no extreme values, so a test finds a tiny standard error and an enormous t-statistic. The distribution assumed by the test is not true.', null],
      ]);
    }
    upd();
  }

  function vizT(root) {
    const f = frame(root, 'How many years prove skill?', 'True yearly alpha and idiosyncratic volatility are given; expected t-statistic and probability of recognition.');
    const a = slider(f.ctr, { label: 'True alpha', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Idiosyncratic volatility', min: 0.01, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Length of track record', min: 1, max: 40, step: 1, value: 5, format: yr }, upd);
    const c = slider(f.ctr, { label: 'Significance level', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const z = normInv(1 - c.value / 2), t = x => a.value / (s.value / Math.sqrt(x)), pw = x => 1 - normCdf(z - t(x)) + normCdf(-z - t(x)), X = linspace(1, 40, 80), need = a.value ? (z * s.value / a.value) ** 2 : Infinity;
      draw(f.plot, { height: 200, x: { domain: [0, 40], label: 'Years', format: n0 }, y: { domain: [0, 1.02], label: 'Probability of a significant result', format: p0 }, series: [{ type: 'hline', value: c.value, color: MUTED }, { type: 'line', data: X.map(x => [x, pw(x)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, pw(n.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Expected t-statistic: <b>${n2(t(n.value))}</b></span><span>${a.value ? 'Power' : 'Type I error'}: <b>${p0(pw(n.value))}</b></span><span>t reaches ${n2(z)} on average after <b>${isFinite(need) ? n0(Math.ceil(need)) + ' years' : 'never'}</b></span>`;
      explain(f.calc, [
        ['Standard error of alpha:', T`\frac{${P(s.value, 0)}}{\sqrt{${n.value}}} = ${P(s.value / Math.sqrt(n.value), 2)}`],
        ['t-statistic:', T`\frac{${P(a.value, 1)}}{${P(s.value / Math.sqrt(n.value), 2)}} = ${F(t(n.value), 2)}`],
        isFinite(need) ? ['Years needed:', T`\left(\frac{${F(z, 2)}\cdot ${P(s.value, 0)}}{${P(a.value, 1)}}\right)^2 = ${F(need, 1)}`] : ['Without alpha every significant result is an error, with exactly the chosen probability.', null],
        ['Most managers change, or close, before their skill could be proved. That is why numbers alone are not enough: the process must be understood.', null],
      ]);
    }
    upd();
  }

  function vizBayes(root) {
    const f = frame(root, 'A significant result: how probable is it that it is true?', '1,000 funds are tested, of which only a part has real skill.');
    const q = slider(f.ctr, { label: 'Share of skilled funds', min: 0, max: 0.5, step: 0.01, value: 0.05, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Significance level (type I error)', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Power (1 − type II error)', min: 0.05, max: 0.95, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const S = 1000 * q.value, U = 1000 - S, tp = S * w.value, fp = U * a.value, pr = tp / (tp + fp);
      f.plot.innerHTML = table(['', 'Significant', 'Not significant', 'Total'], [['Skilled', n1(tp), n1(S - tp) + ' (type II error)', n0(S)], ['Unskilled', n1(fp) + ' (type I error)', n1(U - fp), n0(U)], ['Together', n1(tp + fp), n1(1000 - tp - fp), '1000']]);
      f.out.innerHTML = `<span>If the result is significant, skill is real with probability <b>${p0(pr)}</b></span><span>and not ${p0(1 - a.value)}</span>`;
      explain(f.calc, [
        ['Truly recognised:', T`1000\cdot ${F(q.value, 2)}\cdot ${F(w.value, 2)} = ${F(tp, 1)}`],
        ['False alarm:', T`1000\cdot ${F(1 - q.value, 2)}\cdot ${F(a.value, 2)} = ${F(fp, 1)}`],
        ['Share of truly skilled among the significant:', T`\frac{${F(tp, 1)}}{${F(tp, 1)} + ${F(fp, 1)}} = ${P(pr, 0)}`],
        ['A p-value says how rare such a result would be <b>if there were no skill</b>. It does not say how probable skill is.', null],
      ]);
    }
    upd();
  }

  function vizDredge(root) {
    const f = frame(root, 'Try long enough and you will find something', 'None of the tested strategies has any true alpha.');
    const n = slider(f.ctr, { label: 'Number of strategies tested', min: 1, max: 200, step: 1, value: 30, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Significance level', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'Consecutive correct forecasts', min: 1, max: 12, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const g = x => 1 - (1 - a.value) ** x, X = linspace(1, 200, 80);
      draw(f.plot, { height: 200, x: { domain: [0, 200], label: 'Number of strategies tested', format: n0 }, y: { domain: [0, 1.02], label: 'At least one “significant”', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, g(n.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>At least one false success: <b>${p0(g(n.value))}</b></span><span>Strict threshold for one test: <b>${p2(a.value / n.value)}</b></span><span>Chumming: of 10,000 letters <b>${n0(1e4 / 2 ** y.value)}</b> recipients saw only correct forecasts</span>`;
      explain(f.calc, [
        ['Probability of at least one:', T`1 - (1 - ${F(a.value, 2)})^{${n.value}} = ${P(g(n.value), 0)}`],
        ['Correction: the threshold is divided by the number of tests', T`${F(a.value, 2)}/${n.value} = ${P(a.value / n.value, 2)}`],
        ['Letter trick: half receive “up”, half “down”, and only those with correct ones get the next letter:', T`\frac{10\,000}{2^{${y.value}}} = ${F(1e4 / 2 ** y.value, 0)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1in/alpha', level: 'C1',
    kicker: 'CAIA Level I · Introduction and Tools',
    title: 'Alpha, Beta, and Hypothesis Testing',
    lead: 'Investors in alternatives pay for alpha, but nobody has ever seen it directly. How can skill be separated from risk and luck, how do we estimate it with regression, and in how many ways can statistics mislead us?',
    tex: T`R_{it} - R_f = \htmlClass{c-prem}{\alpha_i} + \htmlClass{c-beta}{\beta_i}(R_{mt} - R_f) + \varepsilon_{it}`,
    legend: [['c-prem', 'skill'], ['c-beta', 'reward for bearing risk']],
    story: [
      ['al-two', '<rect x="14" y="36" width="24" height="22" fill="currentColor"/><rect x="48" y="24" width="24" height="34" fill="currentColor"/><rect x="82" y="24" width="24" height="34" fill="currentColor"/><rect x="82" y="8" width="24" height="14" fill="var(--hero-accent)"/>', 'Alpha and beta', 'Ex ante, ex post, drivers'],
      ['al-reg', '<path d="M10 52 L110 14" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="26" cy="40" r="4" fill="currentColor"/><circle cx="44" cy="46" r="4" fill="currentColor"/><circle cx="60" cy="26" r="4" fill="currentColor"/><circle cx="80" cy="32" r="4" fill="currentColor"/><circle cx="98" cy="12" r="4" fill="currentColor"/>', 'Regression', 'Estimation and its problems'],
      ['al-luck', '<circle cx="36" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="84" cy="32" r="22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Skill or luck', 'Misspecification, persistence'],
      ['al-test', '<path d="M8 56 C40 56 46 10 60 10 C74 10 80 56 112 56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M92 6 V58" stroke="var(--hero-accent)" stroke-width="5"/>', 'Hypothesis testing', 'Errors and traps'],
    ],
    secs: [
      ['al-theory', 'Theory', 'Theory: skill is invisible', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Beta</b><p>Exposure to a common risk for which one is rewarded.</p></div>
<div><b>Alpha</b><p>Return beyond the riskless rate and the reward for beta.</p></div>
<div><b>Ex ante alpha</b><p>Expected extra return: skill.</p></div>
<div><b>Ex post alpha</b><p>Realised extra return: skill + luck.</p></div>
<div><b>Null hypothesis</b><p>What we try to refute, for example “alpha is zero”.</p></div>
<div><b>p-value</b><p>Probability of such a result if the null hypothesis is true.</p></div>
<div><b>Persistence</b><p>Extra return continues in the next period.</p></div>
<div><b>Data dredging</b><p>Searching until something seems significant.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1968 <b>Michael Jensen</b> examined 115 mutual funds with the intercept of a regression, and found that on average they did not even earn back their costs. That intercept, denoted by the first Greek letter, gave the word “alpha” to the trade. The logic of testing goes back to <b>Ronald Fisher</b>, and to <b>Jerzy Neyman</b> and <b>Egon Pearson</b>, while the philosopher <b>Karl Popper</b> taught that knowledge grows by refutation, not by confirmation. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Imagine a fair roulette wheel and a thousand players. In the evening some have won a lot. If we write a book about <i>their</i> method, we have confused luck with skill. The same happens if we choose from a thousand funds the best of the last five years. <b>The question is never “how much did it win?”, but “how many tried, and what would we see without skill?”</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The model contains every rewarded risk.</b> Whatever is left out will appear as alpha.</p>
<p><b>2. The relation is linear and beta is constant.</b> With option-like and actively traded strategies it is not.</p>
<p><b>3. Errors are normal, independent, with constant variance.</b> The t-test needs it; alternatives often violate it.</p>
<p><b>4. The fund was selected before looking at the results.</b> Otherwise significance has no meaning.</p>
</div>`],
      ['al-two', 'Alpha, beta', 'Two Greek letters, several meanings', T`
<viz attr>
<table class="t"><tr><th></th><th>Ex ante alpha</th><th>Ex post alpha</th></tr>
<tr><td>What is it?</td><td>expected idiosyncratic return</td><td>realised idiosyncratic return</td></tr>
<tr><td>Source</td><td>skill (or costs, if negative)</td><td>skill and luck</td></tr>
<tr><td>Can it be observed?</td><td>no</td><td>yes, if the model is right</td></tr></table>
<p>An unskilled manager with a cost of 1% has an ex ante alpha of −1%, although a lucky year may show +3% ex post. When someone says “alpha was 5%”, ask: does it mean that it was so, or that it will be so?</p>
<h3>Alpha drivers and beta drivers</h3>
<deal drivers>
<p>A <b>passive beta driver</b> follows its market linearly and cheaply (<i>asset gatherers</i>). An <b>alpha driver</b> looks for extra return, often independent of the market (<i>product innovators</i>). Between them stand <b>process drivers</b>, for example sector or factor funds with a finely shaped beta. The worst purchase is beta at the price of alpha.</p>
<p><b>Equity risk premium:</b> the extra expected return of shares over the riskless asset. In the past, mainly in the United States, it was larger than usual risk aversion would justify: this is the <i>equity premium puzzle</i>.</p>`],
      ['al-reg', 'Regression', 'Estimation with regression', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Estimated line</span>$$\small R_{it} - R_f = a_i + b_i(R_{mt} - R_f) + e_{it}$$</div><div class="fcard"><span class="flabel">t-statistic</span>$$t = \frac{\text{estimate}}{\text{standard error}}$$</div></div>
<viz reg>
<table class="t"><tr><th>Problem</th><th>Why typical of alternatives?</th><th>What to do?</th></tr>
<tr><td>Outliers</td><td>fat tails</td><td>plot the residuals, repeat without them</td></tr>
<tr><td>Autocorrelation</td><td>smoothed values</td><td>Durbin-Watson, adjusted regression</td></tr>
<tr><td>Heteroskedasticity</td><td>changing leverage and markets</td><td>plot, transformation, weighting</td></tr></table>
<p><b>R²</b> is the part of variance explained by the model. For a long-only share fund 90% is usual; for a market-neutral hedge fund 5% may be good news: there is little market risk in it. High R² is not an aim in itself.</p>
<p>More: <a href="#/cfa1/regression">Introduction to Linear Regression</a> and <a href="#/cfa2q/diagnostics">regression diagnostics</a>.</p>`],
      ['al-luck', 'Skill or luck', 'Inferring skill from the past', T`
<p>Two steps: (1) with a model we divide past return into reward for risk and ex post alpha; (2) with statistics we decide whether the latter can be luck.</p>
<h3>First step: three errors of the model</h3>
<viz miss>
<p>(a) A <b>systematic factor is omitted</b>; (b) <b>beta is misestimated</b>; (c) the <b>relation is not linear</b>. In addition, beta may change over time:</p>
<viz source>
<p>Solution for changing betas: evaluate over a <b>full market cycle</b>, with rises and falls in it.</p>
<h3>Second step: persistence</h3>
<viz pers>
<p>Procedure: estimate average alpha of every fund in the first and in the second period, then test whether the two are correlated. A significant positive correlation suggests skill, provided that the model is right. Negative persistence is also information, for example about high fees.</p>
<viz trick>`],
      ['al-test', 'Testing', 'Hypothesis testing and its traps', T`
<ol class="steps">
<li><b>Hypotheses</b><p>Null: alpha is zero. Alternative: it is not zero (or positive).</p></li>
<li><b>Plan</b><p>Model, sample, significance level, fixed <i>beforehand</i>.</p></li>
<li><b>Calculation</b><p>t = (estimate − assumed value) / standard error, then p-value.</p></li>
<li><b>Decision</b><p>p below the level: we reject. Otherwise we <i>fail to reject</i>; we do not accept.</p></li>
</ol>
<viz tstat>
<viz bayes>
<table class="t"><tr><th>Misinterpretation of p</th><th>The truth</th></tr>
<tr><td>smaller p = stronger relation</td><td>only more certainty that it is not zero</td></tr>
<tr><td>significant = important</td><td>economic significance is another question: 0.1% a year may be significant and worthless</td></tr>
<tr><td>valid for any data</td><td>only with the assumed distribution</td></tr>
<tr><td>1 − p = probability of skill</td><td>depends on how frequent skill is</td></tr></table>
<h3>Traps of sampling</h3>
<viz dredge>
<table class="t"><tr><th>Trap</th><th>What happens?</th></tr>
<tr><td>Selection bias</td><td>the sample does not represent the population</td></tr>
<tr><td>Self-selection bias</td><td>only those report who want to (the successful)</td></tr>
<tr><td>Survivorship bias</td><td>closed funds are missing</td></tr>
<tr><td>Data dredging</td><td>very many tests, only the successful one is reported</td></tr>
<tr><td>Backtesting, overfitting</td><td>rule fitted to the past, not valid for the future</td></tr>
<tr><td>Backfilling</td><td>a new fund enters the database with its favourable past</td></tr>
<tr><td>Cherry-picking</td><td>only the good results are shown</td></tr>
<tr><td>Chumming</td><td>many different forecasts are sent out, the wrong ones are kept silent about</td></tr></table>
<p><b>Data mining</b>, that is, careful examination of large data sets, is not in itself wrong; it turns into dredging if the number of attempts is concealed. For beta one more trap: a <b>spurious</b> correlation is only coincidence, and even a <b>true</b> one is not necessarily <b>causal</b>. That is why extreme estimated betas are usually moved towards 1 in forecasts.</p>`],
      ['al-prac', 'In practice', 'How is it done in practice? Judging an alpha claim', T`
<ol class="steps">
<li><b>Claim</b><span class="who">sales</span><p>“Alpha of 6% a year for five years, t-statistic 2.4.”</p></li>
<li><b>Where did we find it?</b><span class="who">analyst</span><p>On a “top 10” list out of 900 funds: by pure luck about 22 would have t above 1.96.</p></li>
<li><b>Model</b><p>Only the share index was in the regression. With credit spreads and small companies: alpha 2.1%, t = 0.9.</p></li>
<li><b>Beta over time</b><p>From 0.2 to 0.6 in five years: beta creep.</p></li>
<li><b>Distribution</b><p>Skewness −2: hidden option selling?</p></li>
<li><b>Data</b><p>The first two years were backfilled. Without them alpha is 0.8%.</p></li>
<li><b>Process</b><span class="who">due diligence</span><p>What edge do they have, and why has nobody copied it?</p></li>
<li><b>Decision</b><p>No investment. The fee of 2 + 20 would be paid for beta.</p></li>
</ol>`],
    ],
    deals: {
      drivers: { w: 740, h: 150, aria: 'Beta drivers and alpha drivers', nodes: { A: { x: 110, y: 65, label: 'Beta drivers', sub: 'index fund, few bp', kind: 'mkt', w: 160 }, B: { x: 370, y: 65, label: 'Process drivers', sub: 'sector, factor funds', kind: 'bank', w: 160 }, C: { x: 630, y: 65, label: 'Alpha drivers', sub: 'hedge fund, 2 + 20', kind: 'me', w: 160 } }, edges: [{ from: 'A', to: 'B', label: 'finer beta', color: 'c1' }, { from: 'B', to: 'C', label: 'more skill', color: 'c4' }], caption: 'Investors increasingly buy the two ends separately: cheap beta and expensive but true alpha. The mixtures in the middle lose ground.' },
    },
    viz: { attr: vizAttr, reg: vizReg, miss: vizMiss, source: vizSrc, pers: vizPers, trick: vizTrick, tstat: vizT, bayes: vizBayes, dredge: vizDredge },
    qa: [
      ['What is the difference between ex ante and ex post alpha? Which one is evidence of skill?', 'Ex ante alpha is the expected extra return beyond the reward for risk: it comes from skill (or from costs, if negative), and cannot be observed. Ex post alpha is realised idiosyncratic return, which contains both skill and luck. Ex post alpha is therefore only a sign, from which ex ante alpha is inferred with statistics and by examining the process.', ['expected, skill', 'realised, skill + luck', 'inference']],
      ['Name three errors of model specification, and their usual direction in estimating alpha.', 'Omission of a systematic factor, misestimation of beta, and treating a nonlinear relation as linear. Since systematic risk generally earns a positive premium, an omitted factor or an underestimated beta increases measured alpha, that is, overstates skill. Overestimated beta has the opposite effect.', ['omitted factor', 'wrong beta', 'nonlinearity', 'overstated alpha']],
      ['What do beta creep, beta expansion and market timing mean?', 'All three are changes of beta over time. Beta creep: managers gradually take on more market risk, for example because of growing assets. Beta expansion: in stress the betas of funds rise by themselves, because of market conditions. Market timing: the manager changes exposure intentionally. Evaluation over a full cycle helps.', ['gradual', 'in stress', 'intentional']],
      ['Why is “p = 0.01, so the manager is skilled with 99% probability” a false statement?', 'The p-value is the probability of such an extreme result if there is no skill; the statement reverses the condition. The probability of skill also depends on how frequent it is and on the power of the test. If few managers are skilled, a large part of significant results are false alarms.', ['conditional on no skill', 'prior frequency', 'power']],
      ['Distinguish data mining, data dredging, backfilling and chumming.', 'Data mining is the systematic examination of large data sets; dredging is when many tests are run without disclosing their number, and accidental successes are reported as discoveries. Backfilling adds past, typically favourable returns of a fund when it enters a database. Chumming: different forecasts are sent to different people, and only those who received the lucky ones are approached further.', ['number of tests', 'favourable past', 'different forecasts']],
    ],
    probs: [
      ['Skill and luck', 'Riskless rate 2%, expected market return 8%. A fund has beta 1.2 and an expected return of 10%. In the year the market earned 4%, the fund 6%. Ex ante alpha, ex post alpha, luck?', [
        ['Ex ante', T`$$10\% - [2\% + 1.2\cdot 6\%] = 0.8\%$$`],
        ['Ex post', T`$$6\% - [2\% + 1.2\cdot 2\%] = 1.6\%$$`],
        ['Luck', T`$$1.6\% - 0.8\% = 0.8\%$$`]]],
      ['t-test', 'Estimated monthly alpha 0.40%, standard error 0.22%. Estimated beta 0.35, standard error 0.12. Which is significant at 5% (critical value 1.96)?', [
        ['Alpha', T`$$t = 0.40/0.22 = 1.82 \lt 1.96$$`],
        ['Beta', T`$$t = 0.35/0.12 = 2.92 \gt 1.96$$`],
        ['Conclusion', 'Alpha cannot be distinguished from zero, though 4.8% a year would be large: lack of proof is not proof of its absence. Market exposure is certain.']]],
      ['Omitted factor', 'Alpha estimated with a one-factor model is 3.5%. It turns out that the fund also has a beta of 0.7 to a credit factor with a premium of 3% and 0.4 to illiquidity with 2.5%. Alpha with the full model (independent factors)?', [
        ['Credit', T`$$0.7\cdot 3\% = 2.1\%$$`],
        ['Illiquidity', T`$$0.4\cdot 2.5\% = 1.0\%$$`],
        ['Alpha', T`$$3.5\% - 3.1\% = 0.4\%$$`]]],
      ['Many tests', '40 independent strategies without alpha are tested at 5%. How many significant ones are expected? Probability of at least one?', [
        ['Expected', T`$$40\cdot 0.05 = 2$$`],
        ['At least one', T`$$1 - 0.95^{40} = 87\%$$`],
        ['Lesson', 'If somebody shows only that one, without mentioning the other 39, their p-value is worthless.']]],
      ['Reversing the condition', '10% of managers are skilled. A test recognises the skilled with a probability of 60%, and gives a false alarm for the unskilled with 5%. A result is significant: probability of skill?', [
        ['Significant skilled', T`$$0.10\cdot 0.60 = 0.060$$`],
        ['Significant unskilled', T`$$0.90\cdot 0.05 = 0.045$$`],
        ['Probability', T`$$\frac{0.060}{0.105} = 57\%$$`]]],
    ],
    mcq: [
      ['Ex post alpha is:', ['skill and luck together', 'always skill only', 'the market premium', 'expected return'], 0, 'The past shows the result, not its cause. Only expected (ex ante) alpha would be pure skill.'],
      ['An unskilled index fund with a yearly cost of 0.5% has an ex ante alpha of about:', ['−0.5%', '0', '+0.5%', 'unknown, as it depends on luck'], 0, 'Without skill nothing can offset the costs, so on average exactly these are lost.'],
      ['Riskless 3%, realised market 13%, beta 0.5, fund 10%. Ex post alpha:', ['2%', '−3%', '7%', '5%'], 0, '10 − 3 − 0.5 · 10.'],
      ['Omitting a factor with a positive premium and positive beta makes estimated alpha:', ['too high', 'too low', 'correct', 'zero'], 0, 'The reward for the missing factor is attributed to the manager. What looks like skill is unrecognised beta.'],
      ['Which one means intentional changes of systematic risk?', ['market timing', 'beta creep', 'beta expansion', 'heteroskedasticity'], 0, 'Timing is a decision. Beta creep and expansion happen unintentionally or as a by-product.'],
      ['Outliers in a regression:', ['have a disproportionate effect because of squaring', 'are ignored by least squares', 'only affect R²', 'always increase alpha'], 0, 'An error twice as large counts four times. A single month can thus turn the regression line.'],
      ['R² of a hedge fund regressed on the share market is 0.08. This means:', ['the market explains 8% of the variance of returns', 'alpha is 8%', 'beta is 0.08', 'the fund lost 8%'], 0, 'R² is the explained share of variance. It says nothing about the amount of alpha or beta.'],
      ['p = 0.08, the significance level is 5%. Correct wording:', ['we fail to reject the null hypothesis', 'we accept the null hypothesis', 'we reject the null hypothesis', 'the alternative is proved'], 0, '0.08 is above 0.05, so the evidence is not sufficient. This does not prove that the hypothesis is true.'],
      ['Rejecting a true null hypothesis is:', ['a type I error', 'a type II error', 'power', 'economic significance'], 0, 'One sees an effect where there is none, for example skill that is only luck.'],
      ['Reducing the significance level from 5% to 1%, with the same sample:', ['increases the probability of a type II error', 'reduces the probability of a type II error', 'has no effect on errors', 'increases type I errors'], 0, 'The higher hurdle rejects less often, so genuine effects are more often overlooked.'],
      ['A fund enters a database, and its good returns of the past three years are also added:', ['backfilling', 'chumming', 'beta creep', 'persistence'], 0, 'Only funds with a good past ask to be admitted. Chumming means sending different forecasts to different people.'],
      ['Which one is a passive beta driver?', ['a low-cost index fund', 'a merger arbitrage fund', 'a market-neutral fund', 'a macro fund'], 0, 'It delivers the market premium at low cost and without a claim to skill.'],
    ],
    sum: {
      formulas: [['ex ante alpha', T`$E(R_i) - R_f - \beta_i[E(R_m) - R_f]$`, ''], ['ex post alpha', T`$R_{it} - R_f - \beta_i(R_{mt} - R_f)$`, 'skill + luck'], ['t-statistic', T`$t = \frac{\text{estimate}}{\text{standard error}}$`, 'critical at 5%: 1.96'], ['many tests', T`$1 - (1 - p)^n$`, 'at least one false success']],
      mistakes: [['High past alpha = skill.', 'First ask how many tried.'], ['1 − p = probability of truth.', 'It also depends on prior frequency.'], ['Fail to reject = accept.', 'Perhaps the sample is too small.'], ['Correlation = causality.', 'It may be common cause or coincidence.']],
      terms: [['return driver', 'source of return and risk'], ['full market cycle', 'period with rises and falls'], ['residual', 'actual minus fitted value'], ['confidence interval', 'range containing the parameter with given probability'], ['economic significance', 'size that matters in practice'], ['misspecification', 'wrong form or missing variable in the model']],
      goals: [['Alpha, beta, drivers', '<a href="#al-two">Part 1</a>, T1, P1'], ['Regression', '<a href="#al-reg">Part 2</a>, P2'], ['Attribution, persistence', '<a href="#al-luck">Part 3</a>, T2–T3, P3'], ['Testing, sampling problems', '<a href="#al-test">Part 4</a>, T4–T5, P4–P5']],
      note: 'Closes the introductory topic of CAIA Level I, in 2026 and 2027 alike. Previous: <a href="#/caia1in/measures">Measures of Risk and Performance</a>. Next: <a href="#/caia1ra/natural">Natural Resources and Land</a>.',
    },
    defs: { al: ['Alpha', 'Extra return beyond the reward for risk.'], beta: ['Beta', 'Exposure to the market.'], Ri: ['Return of the fund in period t', ''], Rm: ['Return of the market in period t', ''], Rf: ['Riskless rate', ''], e: ['Idiosyncratic return', ''], ei: ['Residual of the regression', ''], a: ['Estimated alpha', 'Intercept.'], b: ['Estimated beta', 'Slope.'], t: ['t-statistic', ''], ERi: ['Expected return of the fund', ''], ERm: ['Expected return of the market', ''], R2: ['R-squared', 'Explained part of the variance.'], p: ['Significance level', ''], n: ['Number of tests', ''] },
    symbols: [['\\alpha_i', 'al'], ['\\beta_i', 'beta'], ['R_{it}', 'Ri'], ['R_{mt}', 'Rm'], ['R_{m,t}', 'Rm'], ['R_f', 'Rf'], ['\\varepsilon_{it}', 'e'], ['e_{it}', 'ei'], ['e_t', 'ei'], ['a_i', 'a'], ['b_i', 'b'], ['t', 't'], ['E(R_i)', 'ERi'], ['E(R_m)', 'ERm'], ['R^2', 'R2'], ['p', 'p'], ['n', 'n']],
    terms: [['standard error', 'Uncertainty of an estimate.'], ['idiosyncratic', 'Specific to the investment, independent of common factors.'], ['type II error', 'Failing to reject a false null hypothesis.'], ['Power', 'power of a test', 'Probability of recognising a real effect.'], ['overfitting', 'A model fitted to the noise of the past.'], ['credit spreads', 'Extra yield of corporate over government bonds.']],
  });
})();
