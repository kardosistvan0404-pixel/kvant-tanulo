/* CFA Level III · Performance Measurement · Portfolio Performance Evaluation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, normCdf } = KT.tools;
  const sg = (x, d = 2) => x < 0 ? `(${F(x, d)})` : F(x, d), sp = (x, d = 1) => x < 0 ? `(${P(x, d)})` : P(x, d);
  const dbar = (rows, f) => { const M = Math.max(...rows.map(r => Math.abs(r[1])), 1e-9); return bars(rows.map(([n, v, c]) => ({ label: n, off: v < 0 ? 45 - Math.abs(v) / M * 45 : 45, w: Math.abs(v) / M * (v < 0 ? 45 : 55), color: c || (v < 0 ? C2 : C3), text: f(v) }))); };

  const vizQ = root => caseLab(root, 'Measurement, attribution or appraisal?', '', [
    ['The fund returned 7.4%, its benchmark 6.9%.', 0, '', 'What was the performance?'],
    ['Of the 0.5% excess, 0.7% came from selection, −0.2% from allocation.', 1, '', 'How was it achieved?'],
    ['The information ratio over ten years is 0.6: it can hardly be luck.', 2, '', 'Skill or luck?'],
    ['60% of the tracking risk came from the position in energy.', 1, '', 'Attribution of risk.'],
    ['The largest fall in five years was 18%.', 0, '', 'Measuring of risk.'],
  ], ['Measurement', 'Attribution', 'Appraisal']);

  function vizBf(root) {
    const f = frame(root, 'Brinson–Fachler attribution with three sectors', 'Benchmark: technology 40%, health 35%, energy 25%, with returns of 9%, 4% and −3%. Change the fund.');
    const w1 = slider(f.ctr, { label: 'Fund: weight of technology', min: 0, max: 0.8, step: 0.05, value: 0.5, format: p0 }, upd);
    const w2 = slider(f.ctr, { label: 'Fund: weight of health', min: 0, max: 0.8, step: 0.05, value: 0.35, format: p0 }, upd);
    const r1 = slider(f.ctr, { label: 'Fund: return in technology', min: -0.1, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const r2 = slider(f.ctr, { label: 'Fund: return in health', min: -0.1, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd);
    const r3 = slider(f.ctr, { label: 'Fund: return in energy', min: -0.15, max: 0.15, step: 0.005, value: -0.02, format: p1 }, upd);
    function upd() {
      const w = [w1.value, w2.value, 1 - w1.value - w2.value], r = [r1.value, r2.value, r3.value], W = [0.4, 0.35, 0.25], B = [0.09, 0.04, -0.03], N = ['Technology', 'Health', 'Energy'], b = W.reduce((s, x, i) => s + x * B[i], 0), R = w.reduce((s, x, i) => s + x * r[i], 0), A = w.map((x, i) => (x - W[i]) * (B[i] - b)), S = W.map((x, i) => x * (r[i] - B[i])), I = w.map((x, i) => (x - W[i]) * (r[i] - B[i])), s = a => a.reduce((x, y) => x + y, 0);
      f.plot.innerHTML = table(['', 'Fund weight', 'Allocation', 'Selection', 'Interaction'], N.map((n, i) => [n, p0(w[i]), p2(A[i]), p2(S[i]), p2(I[i])]).concat([['<b>Total</b>', '', `<b>${p2(s(A))}</b>`, `<b>${p2(s(S))}</b>`, `<b>${p2(s(I))}</b>`]]));
      f.out.innerHTML = `<span>Fund <b>${p2(R)}</b>, benchmark <b>${p2(b)}</b>, excess return <b>${p2(R - b)}</b></span>${w[2] < 0 ? '<span>Energy is negative: short position</span>' : ''}`;
      explain(f.calc, [
        ['Benchmark:', T`0.40\cdot 9\% + 0.35\cdot 4\% + 0.25\cdot(-3\%) = ${P(b, 2)}`],
        ['Allocation in technology: weight difference × advantage of the sector over the whole benchmark:', T`(${F(w[0], 2)} - 0.40)\cdot(9\% - ${P(b, 2)}) = ${P(A[0], 2)}`],
        ['Selection in technology: benchmark weight × better or worse picking:', T`0.40\cdot(${P(r[0], 1)} - 9\%) = ${P(S[0], 2)}`],
        ['Interaction: both together:', T`(${F(w[0], 2)} - 0.40)\cdot(${P(r[0], 1)} - 9\%) = ${P(I[0], 2)}`],
        ['The three totals give the excess return:', T`${P(s(A), 2)} + ${sp(s(S), 2)} + ${sp(s(I), 2)} = ${P(R - b, 2)}`],
        ['In the older Brinson–Hood–Beebower version the allocation uses only the sector’s return, without subtracting the benchmark. The total is the same, but by sector it may mislead: whoever overweights energy with −3% there loses “only” 3%, although compared with the whole more.', null],
      ]);
    }
    upd();
  }

  function vizFac(root) {
    const f = frame(root, 'Factor attribution (Carhart)', 'Factor returns this year: market 6%, size −2%, value 4%, momentum 5%. Fund’s excess return over the benchmark: 2.0%.');
    const m = slider(f.ctr, { label: 'Difference in market sensitivity', min: -0.3, max: 0.3, step: 0.05, value: -0.05, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'In size (small companies)', min: -0.5, max: 0.5, step: 0.05, value: 0.1, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'In value', min: -0.5, max: 0.8, step: 0.05, value: 0.5, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'In momentum', min: -0.5, max: 0.5, step: 0.05, value: 0.05, format: n2 }, upd);
    function upd() {
      const D = [m.value, s.value, h.value, w.value], R = [0.06, -0.02, 0.04, 0.05], c = D.map((d, i) => d * R[i]), t = c.reduce((a, b) => a + b, 0), sel = 0.02 - t;
      f.plot.innerHTML = dbar([['Market', c[0]], ['Size', c[1]], ['Value', c[2]], ['Momentum', c[3]], ['Selection (rest)', sel, C1]], p2);
      f.out.innerHTML = `<span>From factor tilts: <b>${p2(t)}</b></span><span>Selection: <b>${p2(sel)}</b></span>`;
      explain(f.calc, [
        ['Contribution = difference in sensitivity × factor return:', T`${D.map((d, i) => T`${sg(d)}\cdot ${sp(R[i], 0)}`).join('+')} = ${P(t, 2)}`],
        ['What remains is selection:', T`2.0\% - ${sp(t, 2)} = ${P(sel, 2)}`],
        [Math.abs(t) > Math.abs(sel) ? 'Most of the result is from tilts that a cheap factor fund could also deliver.' : 'Most of the result is from picking individual shares.', null],
      ]);
    }
    upd();
  }

  function vizBond(root) {
    const f = frame(root, 'Reading a bond attribution', 'Benchmark: duration 6, 30% corporate bonds with a spread duration of 5. On the exam only interpretation is required, not calculation.');
    const d = slider(f.ctr, { label: 'Duration of the fund', min: 2, max: 10, step: 0.25, value: 7, format: n2 }, upd);
    const y = slider(f.ctr, { label: 'Parallel change of yields', min: -0.02, max: 0.02, step: 0.001, value: 0.005, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Curve: long positions gain (+) or lose (−)', min: -0.01, max: 0.01, step: 0.001, value: 0.003, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Fund’s weight of corporate bonds', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Change of spreads', min: -0.01, max: 0.02, step: 0.001, value: -0.002, format: p1 }, upd);
    function upd() {
      const a = -(d.value - 6) * y.value, b = t.value, e = -(c.value - 0.3) * 5 * s.value, sel = 0.0007, tot = a + b + e + sel;
      f.plot.innerHTML = dbar([['Duration', a], ['Curve', b], ['Sector', e], ['Bond selection', sel], ['Total', tot, C1]], p2);
      f.out.innerHTML = `<span>${d.value > 6 ? 'Longer than the benchmark: bet on falling yields.' : d.value < 6 ? 'Shorter than the benchmark: bet on rising yields.' : 'No bet on the level of yields.'} ${(d.value - 6) * y.value > 0 ? 'It did not work.' : (d.value - 6) * y.value < 0 ? 'It worked.' : ''}</span>`;
      explain(f.calc, [
        ['Duration effect:', T`-(${F(d.value, 2)} - 6)\cdot ${sp(y.value, 1)} = ${P(a, 2)}`],
        ['Sector effect:', T`-(${F(c.value, 2)} - 0.30)\cdot 5\cdot ${sp(s.value, 1)} = ${P(e, 2)}`],
        ['The curve effect comes from the distribution of duration, selection from individual bonds.', null],
      ]);
    }
    upd();
  }

  function vizMacro(root) {
    const f = frame(root, 'Macro attribution: sponsor and managers', 'Strategic weights: shares 60%, bonds 40%. Benchmarks: shares 8%, bonds 3%.');
    const w = slider(f.ctr, { label: 'Actual weight of shares (sponsor)', min: 0.3, max: 0.9, step: 0.01, value: 0.66, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Return of the share manager', min: -0.05, max: 0.2, step: 0.005, value: 0.07, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Return of the bond manager', min: -0.05, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const B = 0.06, R = w.value * a.value + (1 - w.value) * b.value, al = (w.value - 0.6) * (0.08 - B) + (0.6 - w.value) * (0.03 - B), s1 = w.value * (a.value - 0.08), s2 = (1 - w.value) * (b.value - 0.03);
      f.plot.innerHTML = dbar([['Tactical allocation', al], ['Share manager', s1], ['Bond manager', s2], ['Total', R - B, C1]], p2);
      f.out.innerHTML = `<span>Fund: <b>${p2(R)}</b>, strategic benchmark: <b>${p2(B)}</b></span>`;
      explain(f.calc, [
        ['Strategic benchmark:', T`0.6\cdot 8\% + 0.4\cdot 3\% = 6\%`],
        ['Allocation (decision of the sponsor):', T`(${F(w.value, 2)} - 0.6)\cdot(8\% - 6\%) + (${F(1 - w.value, 2)} - 0.4)\cdot(3\% - 6\%) = ${P(al, 2)}`],
        ['Share manager, interaction included:', T`${F(w.value, 2)}\cdot(${P(a.value, 1)} - 8\%) = ${P(s1, 2)}`],
        ['The share manager is not responsible for the 66%, the sponsor is not responsible for picking shares. Micro attribution goes on inside each manager.', null],
      ]);
    }
    upd();
  }

  function vizBen(root) {
    const f = frame(root, 'Return = market + style + active management', 'The same value fund, three possible yardsticks.');
    const p = slider(f.ctr, { label: 'Fund', min: -0.1, max: 0.25, step: 0.005, value: 0.12, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Value index (the fund’s real field)', min: -0.1, max: 0.25, step: 0.005, value: 0.14, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Broad market', min: -0.1, max: 0.25, step: 0.005, value: 0.09, format: p1 }, upd);
    function upd() {
      const S = b.value - m.value, A = p.value - b.value;
      f.plot.innerHTML = dbar([['Market', m.value, MUTED], ['Style', S], ['Active management', A], ['Fund', p.value, C1]], p1);
      f.out.innerHTML = `<span>True active return: <b>${p1(A)}</b></span><span>Measured against the broad market it would be <b>${p1(p.value - m.value)}</b></span>${(A < 0) !== (p.value - m.value < 0) ? '<span>The wrong benchmark reverses the verdict.</span>' : ''}`;
      explain(f.calc, [
        ['Style:', T`S = B - M = ${P(b.value, 1)} - ${sp(m.value, 1)} = ${P(S, 1)}`],
        ['Active management:', T`A = P - B = ${P(p.value, 1)} - ${sp(b.value, 1)} = ${P(A, 1)}`],
        ['Together:', T`M + S + A = ${P(m.value, 1)} + ${sp(S, 1)} + ${sp(A, 1)} = ${P(p.value, 1)}`],
        ['Quality test: with a good benchmark S and A are uncorrelated over time, and the fund’s beta to it is close to 1.', null],
      ]);
    }
    upd();
  }

  const vizTest = root => caseLab(root, 'Which requirement does the benchmark violate?', 'A valid benchmark is: unambiguous, investable, measurable, appropriate, reflective of current opinion, specified in advance, accountable.', [
    ['“The median of similar managers” (known only at the end of the year).', 0, '', 'It cannot be bought, and its members are unknown.', ['Investable, specified in advance', 'Measurable', 'Accountable']],
    ['A large-company index for a manager of small companies.', 1, '', '', ['Measurable', 'Appropriate', 'Unambiguous']],
    ['At the end of the year, the manager chooses the index most favourable to them.', 2, '', '', ['Investable', 'Measurable', 'Specified in advance']],
    ['“A mixture of good quality shares.”', 0, '', 'Members and weights are not known.', ['Unambiguous', 'Appropriate', 'Accountable']],
    ['Private real estate index, whose value is published yearly from appraisals.', 1, '', '', ['Accountable', 'Measurable, investable', 'Unambiguous']],
    ['Manager: “I never accepted this index.”', 2, '', '', ['Measurable', 'Investable', 'Accountable']],
  ], ['', '', '']);

  function vizRat(root) {
    const f = frame(root, 'Five ratios for the same fund', 'Risk-free 2%, benchmark 7% with a volatility of 14%.');
    const r = slider(f.ctr, { label: 'Return of the fund', min: -0.05, max: 0.2, step: 0.0025, value: 0.085, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.05, max: 0.35, step: 0.005, value: 0.16, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Beta', min: 0.1, max: 2, step: 0.05, value: 1.05, format: n2 }, upd);
    function upd() {
      const sh = (r.value - 0.02) / s.value, sm = 0.05 / 0.14, al = r.value - 0.02 - b.value * 0.05, v = s.value ** 2 - b.value ** 2 * 0.14 ** 2, ok = v > 0, e = ok ? Math.sqrt(v) : NaN, te = ok ? Math.sqrt(v + (b.value - 1) ** 2 * 0.14 ** 2) : NaN;
      f.plot.innerHTML = table(['Ratio', 'Fund', 'Benchmark', 'Question'], [['Sharpe', n2(sh), n2(sm), 'is this my whole wealth?'], ['Treynor', p1((r.value - 0.02) / b.value), '5.0%', 'is it a part of a diversified whole?'], ['Alpha', p2(al), '0', ''], ['Information ratio', ok ? n2((r.value - 0.07) / te) : '–', '–', 'how consistently does it beat the benchmark?'], ['Appraisal ratio', ok ? n2(al / e) : '–', '–', 'how much alpha for its own risk?']]);
      f.out.innerHTML = ok ? `<span>Tracking risk: <b>${p1(te)}</b></span><span>Own (non-systematic) risk: <b>${p1(e)}</b></span>` : '<span>Such a high beta is not possible with such low volatility</span>';
      explain(f.calc, [
        ['Sharpe ratio:', T`\frac{${P(r.value, 2)} - 2\%}{${P(s.value, 1)}} = ${F(sh, 2)}`],
        ['Alpha:', T`${P(r.value, 2)} - [2\% + ${F(b.value, 2)}\cdot(7\% - 2\%)] = ${P(al, 2)}`],
        ...(ok ? [['Non-systematic risk:', T`\sqrt{${F(s.value, 3)}^2 - ${F(b.value, 2)}^2\cdot 0.14^2} = ${P(e, 1)}`], ['Appraisal ratio:', T`\frac{${P(al, 2)}}{${P(e, 1)}} = ${F(al / e, 2)}`], ['Information ratio:', T`\frac{${P(r.value, 2)} - 7\%}{${P(te, 1)}} = ${F((r.value - 0.07) / te, 2)}`]] : []),
      ]);
    }
    upd();
  }

  const FR = [4.2, -3.1, 2.8, -6.5, -4.0, 5.1, 3.3, -1.2, 6.0, 1.9, -2.4, 3.7], BR = [3.5, -4.0, 2.5, -7.8, -3.2, 4.4, 2.9, -2.0, 4.8, 2.2, -3.0, 3.1];
  function vizDraw(root) {
    const f = frame(root, 'Twelve months: Sortino, capture ratio, drawdown', 'Strengthen the bad months, and watch what the measures say.');
    const k = slider(f.ctr, { label: 'Multiplier of the negative months of the fund', min: 0, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Minimum acceptable return, monthly', min: 0, max: 0.01, step: 0.001, value: 0.002, format: p1 }, upd);
    function upd() {
      const r = FR.map(x => (x < 0 ? x * k.value : x) / 100), b = BR.map(x => x / 100), mu = r.reduce((a, c) => a + c, 0) / 12, tsd = Math.sqrt(r.reduce((a, c) => a + Math.min(c - m.value, 0) ** 2, 0) / 12), cap = t => { const I = b.map((x, i) => i).filter(i => t * b[i] > 0), g = z => I.reduce((a, i) => a * (1 + z[i]), 1) ** (1 / I.length) - 1; return g(r) / g(b); }, U = cap(1), D = cap(-1);
      let v = 1, pk = 1, dd = 0, st = 0, dur = 0; const W = [[0, 1]], Z = [[0, 0]]; r.forEach((x, i) => { v *= 1 + x; if (v >= pk) { pk = v; st = i + 1; } else dur = Math.max(dur, i + 1 - st); dd = Math.min(dd, v / pk - 1); W.push([i + 1, v]); Z.push([i + 1, v / pk - 1]); });
      draw(f.plot, { height: 210, x: { domain: [0, 12], label: 'Month', format: n0 }, y: { domain: [Math.min(...Z.map(z => z[1])) * 1.15 - 0.005, 0.005], label: 'Drawdown', format: p0 }, series: [{ type: 'area', data: Z, color: C2, opacity: 0.25 }, { type: 'line', data: Z, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Largest drawdown: <b>${p1(dd)}</b>, longest time below the peak: <b>${dur} months</b></span><span>Upside capture <b>${p0(U)}</b>, downside capture <b>${p0(D)}</b>, ratio <b>${D ? n2(U / D) : '–'}</b></span><span>Sortino: <b>${tsd ? n2((mu - m.value) / tsd) : '–'}</b></span>`;
      explain(f.calc, [
        ['Average month, target semideviation (only what is below the minimum counts):', T`${P(mu, 2)},\qquad ${P(tsd, 2)}`],
        ['Sortino ratio (monthly):', tsd ? T`\frac{${P(mu, 2)} - ${P(m.value, 1)}}{${P(tsd, 2)}} = ${F((mu - m.value) / tsd, 2)}` : T`-`],
        ['Capture: average return of the fund / of the benchmark, separately in rising and falling months:', T`${P(U, 0)},\quad ${P(D, 0)}`],
        ['To get back from the lowest point the needed gain is:', T`\frac{1}{1 - ${F(-dd, 3)}} - 1 = ${P(1 / (1 + dd) - 1, 1)}`],
      ]);
    }
    upd();
  }

  function vizSkill(root) {
    const f = frame(root, 'Skill or luck?', 'How many years of data are needed?');
    const i = slider(f.ctr, { label: 'True information ratio', min: 0, max: 1.5, step: 0.05, value: 0.4, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Years observed', min: 1, max: 40, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const t = i.value * Math.sqrt(n.value), pw = N => 1 - normCdf(1.645 - i.value * Math.sqrt(N)), X = linspace(1, 40, 60), need = i.value ? (1.645 / i.value) ** 2 : Infinity;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [1, 40], label: 'Years', format: n0 }, y: { domain: [0, 1], label: 'Chance to prove skill', format: p0 }, series: [{ type: 'hline', value: 0.05, color: MUTED }, { type: 'line', data: X.map(x => [x, pw(x)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, pw(n.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Expected t-statistic: <b>${n2(t)}</b></span><span>Probability of a significant result: <b>${p0(pw(n.value))}</b></span><span>${isFinite(need) ? `On average <b>${n0(need)} years</b> are needed` : 'Without skill only luck can be significant (5%)'}</span>`;
      explain(f.calc, [
        ['t-statistic:', T`t = IR\cdot\sqrt{T} = ${F(i.value, 2)}\cdot\sqrt{${n.value}} = ${F(t, 2)}`],
        ['The critical value (one-sided, 5%) is 1.645. Years needed for this:', i.value ? T`\left(\frac{1.645}{${F(i.value, 2)}}\right)^2 = ${F(need, 1)}` : null],
        ['Numbers alone rarely decide. That is why process, people and attribution have to be examined, too.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3perf/evaluation', level: 'III',
    kicker: 'CFA Level III · Performance Measurement',
    title: 'Portfolio Performance Evaluation',
    lead: 'The fund returned 9%. Good? Compared with what? Where did it come from? Will it happen again? Three questions, three tools: measurement, attribution, appraisal. And one trap in front of all three: the wrong benchmark.',
    tex: T`R - B = \sum_i \htmlClass{c-beta}{(w_i - W_i)(B_i - B)} + \sum_i \htmlClass{c-prem}{w_i\,(R_i - B_i)}`,
    legend: [['c-beta', 'allocation: were we in the good sectors?'], ['c-prem', 'selection (with interaction): did we pick well inside?']],
    story: [
      ['pe-attr', '<path d="M14 54 V34 H34 V54 Z" fill="currentColor"/><path d="M42 34 V20 H62 V34 Z" fill="var(--hero-accent)"/><path d="M70 20 V28 H90 V20 Z" fill="currentColor" opacity=".5"/><path d="M34 34 H42 M62 20 H70 M90 28 H106" stroke="currentColor" stroke-width="2"/>', 'Attribution', 'Where did it come from?'],
      ['pe-other', '<path d="M16 50 C34 20 60 14 106 12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 54 C34 34 60 30 106 24" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Factors, bonds, risk', 'Sponsor and manager'],
      ['pe-ben', '<rect x="14" y="26" width="92" height="14" fill="none" stroke="currentColor" stroke-width="3"/><path d="M26 26 V34 M40 26 V32 M54 26 V34 M68 26 V32 M82 26 V34 M96 26 V32" stroke="var(--hero-accent)" stroke-width="3"/>', 'Benchmark', 'What makes a good yardstick?'],
      ['pe-app', '<path d="M12 44 L30 30 L46 48 L66 18 L84 34 L108 8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M30 30 V48 H46" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Appraisal', 'Ratios, drawdown, skill'],
    ],
    secs: [
      ['pe-theory', 'Theory', 'Theory: three questions about a result', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Performance measurement</b><p>What was the return and the risk?</p></div>
<div><b>Performance attribution</b><p>Which decisions did it come from?</p></div>
<div><b>Performance appraisal</b><p>Was it skill or luck?</p></div>
<div><b>Excess (active) return</b><p>Return above the benchmark.</p></div>
<div><b>Benchmark</b><p>Yardstick that corresponds to the investment process.</p></div>
<div><b>Tracking risk</b><p>Standard deviation of the active return.</p></div>
<div><b>Alpha</b><p>What remains above the reward for systematic risk.</p></div>
<div><b>Drawdown</b><p>Fall from the previous peak.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1986 <b>Gary Brinson</b>, <b>Randolph Hood</b> and <b>Gilbert Beebower</b> examined large American pension plans, and split their results into policy, timing and selection. A year earlier, in 1985, Brinson had already published with <b>Nimrod Fachler</b> the version which compares each sector with the whole benchmark. This is the one that spread in practice, because it does not reward somebody for overweighting a sector that rose, but less than the average. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Attribution has to follow the actual decision process. If the manager decides by country, but we split by sector, the numbers will add up and still say nothing about the manager.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The benchmark is right.</b> Everything else is built on it. A wrong one gives wrong alpha, wrong attribution and wrong pay.</p>
<p><b>2. Weights are constant within the period.</b> Holdings-based attribution does not see trades, and leaves a residual.</p>
<p><b>3. Effects add up.</b> In one period, yes. Over several periods arithmetic effects need smoothing, geometric ones compound.</p>
<p><b>4. The past informs about the future.</b> Only if the team, process and size of the fund have not changed.</p>
</div>`],
      ['pe-attr', 'Attribution', 'Return attribution: allocation, selection, interaction', T`
<viz q>
<p><b>A good attribution</b> explains the whole return (or risk), follows the investment process, measures the active decisions, and helps to understand the result.</p>
<table class="t"><tr><th>Input</th><th>When?</th><th>Accuracy</th></tr>
<tr><td>returns-based</td><td>holdings are unknown (hedge funds)</td><td>lowest</td></tr>
<tr><td>holdings-based</td><td>low turnover</td><td>medium: a timing residual remains</td></tr>
<tr><td>transactions-based</td><td>all data available</td><td>highest, but expensive</td></tr></table>
<viz bf>
<div class="fgrid">
<div class="fcard"><span class="flabel">Allocation</span>$$\footnotesize (w_i - W_i)(B_i - B)$$</div>
<div class="fcard"><span class="flabel">Selection</span>$$\footnotesize W_i(R_i - B_i)$$</div>
<div class="fcard"><span class="flabel">Interaction</span>$$\footnotesize (w_i - W_i)(R_i - B_i)$$</div>
</div>
<p><b>Arithmetic or geometric?</b> Arithmetic: $R - B$, easier for clients. Geometric: $\frac{1+R}{1+B} - 1$, compounds exactly over several periods.</p>`],
      ['pe-other', 'Factors, bonds, risk', 'Factor, bond, macro and risk attribution', T`
<viz fac>
<viz bond>
<table class="t"><tr><th>Bond attribution approach</th><th>Characteristic</th></tr>
<tr><td>exposure decomposition (duration based)</td><td>from top to bottom: duration, curve, sector; simple, understandable for clients</td></tr>
<tr><td>yield curve decomposition (duration based)</td><td>from yield changes for fund and benchmark alike; more transparent, more data</td></tr>
<tr><td>yield curve decomposition (full repricing)</td><td>prices every bond again; most accurate, most complex</td></tr></table>
<viz macro>
<h3>Risk attribution</h3>
<table class="t"><tr><th>Process</th><th>Absolute mandate</th><th>Relative mandate</th></tr>
<tr><td>bottom-up</td><td>marginal contribution of each position to total risk</td><td>marginal contribution to tracking risk</td></tr>
<tr><td>top-down</td><td>factor contributions to total risk</td><td>allocation and selection contributions to tracking risk</td></tr>
<tr><td>factor-based</td><td>factor and specific risk</td><td>active factor and specific risk</td></tr></table>
<p>Return attribution shows what it earned, risk attribution shows what was risked for it. Only together do they give a picture.</p>`],
      ['pe-ben', 'Benchmark', 'Benchmarks', T`
<table class="t"><tr><th>Type</th><th>Example, note</th></tr>
<tr><td>liability-based</td><td>pension plan: cash flows of promises</td></tr>
<tr><td>absolute return</td><td>“cash + 4%”; not investable</td></tr>
<tr><td>peer group (universe)</td><td>median manager; not known in advance, survivorship bias</td></tr>
<tr><td>broad market index</td><td>simple, but often not the manager’s style</td></tr>
<tr><td>style index</td><td>value, growth, small companies</td></tr>
<tr><td>factor model-based, returns-based</td><td>from regression; may contain unexpected factors</td></tr>
<tr><td>custom security-based</td><td>from the manager’s own field; best fitting, most expensive</td></tr></table>
<viz test>
<viz ben>
<p><b>Alternative investments:</b> hedge funds: “cash + spread” ignores systematic risk; peer groups suffer from bias. Real estate: appraised values, not investable, different leverage. Private equity: internal rate of return depends on timing, so it is compared with vintage-year peers or with a public market equivalent. Commodities: futures-based, investable indexes.</p>`],
      ['pe-app', 'Appraisal', 'Performance appraisal: ratios, drawdowns, skill', T`
<viz rat>
<div class="fgrid">
<div class="fcard"><span class="flabel">Appraisal ratio</span>$$\frac{\alpha}{\sigma_\varepsilon}$$</div>
<div class="fcard"><span class="flabel">Sortino ratio</span>$$\footnotesize \frac{\bar r - MAR}{\sqrt{\frac{1}{N}\sum \min(r_t - MAR, 0)^2}}$$</div>
<div class="fcard"><span class="flabel">Capture ratio</span>$$\frac{\text{upside capture}}{\text{downside capture}}$$</div>
</div>
<viz draw>
<table class="t"><tr><th>Return profile</th><th>Upside</th><th>Downside</th></tr>
<tr><td>convex (e.g. trend follower)</td><td colspan="2">upside capture higher than downside: ratio above 1</td></tr>
<tr><td>concave (e.g. option writer)</td><td colspan="2">ratio below 1</td></tr></table>
<viz skill>
<p><b>Limits:</b> ratios depend on the period, on the benchmark and on the assumption of a normal distribution; smoothed prices improve them; high past return attracts money, and then becomes harder to repeat.</p>`],
      ['pe-prac', 'In practice', 'How is it done in practice? Yearly evaluation of a manager', T`
<ol class="steps">
<li><b>Data</b><span class="who">performance team</span><p>Reconciled returns, holdings, trades; before and after fees.</p></li>
<li><b>Benchmark check</b><p>Beta to the benchmark 0.98, 85% of holdings are members.</p></li>
<li><b>Measurement</b><p>+1.2% this year, tracking risk 3%.</p></li>
<li><b>Attribution</b><p>Selection +1.6, allocation −0.4. The process promises selection: consistent.</p></li>
<li><b>Risk attribution</b><p>70% of tracking risk from single shares: also consistent.</p></li>
<li><b>Appraisal</b><p>Seven years: information ratio 0.45, t = 1.2. Promising, not proof.</p></li>
<li><b>Conversation</b><span class="who">manager</span><p>What went wrong, what have you learned? Team changes?</p></li>
<li><b>Decision</b><p>Keep; review again if the process or team changes.</p></li>
</ol>`],
    ],
    viz: { q: vizQ, bf: vizBf, fac: vizFac, bond: vizBond, macro: vizMacro, ben: vizBen, test: vizTest, rat: vizRat, draw: vizDraw, skill: vizSkill },
    qa: [
      ['Explain the connection between measurement, attribution and appraisal.', 'Measurement calculates the return and risk of the portfolio and its benchmark. Attribution explains which decisions the difference came from. Appraisal draws conclusions from both about the quality of performance: whether it is skill or luck. Each step is built on the previous one.', ['what?', 'how?', 'skill or luck?']],
      ['What is the difference between the two Brinson models?', 'Only in the allocation by sector. The Brinson–Hood–Beebower model multiplies the weight difference by the sector’s return, so overweighting any rising sector is rewarded. Brinson–Fachler multiplies it by the difference between the sector and the whole benchmark, so only sectors better than the benchmark deserve reward. The total allocation is the same.', ['sector return', 'sector minus benchmark', 'same total']],
      ['Which are the properties of a valid benchmark?', 'Unambiguous, investable, measurable, appropriate to the style, reflective of current investment opinions, specified in advance, and accountable, that is, accepted by the manager. The median of a peer group, for example, is not investable and not known in advance.', ['seven properties', 'peer group fails']],
      ['When do you use the Sharpe, the Treynor, the information and the appraisal ratio?', 'Sharpe uses total risk: when the fund is the investor’s whole wealth. Treynor uses beta: when it is a part of a diversified portfolio. The information ratio measures active return per unit of tracking risk, the consistency of beating the benchmark. The appraisal ratio measures alpha per unit of non-systematic risk, the reward of selection.', ['total risk', 'beta', 'active risk', 'specific risk']],
      ['Why is it difficult to distinguish skill from luck?', 'Active returns are noisy, and the t-statistic is the information ratio times the square root of time. With an information ratio of 0.4 about 17 years are needed for significance, and by then the team and the market will have changed. So qualitative examination is also needed.', ['noise', 't = IR·√T', 'change of circumstances']],
    ],
    probs: [
      ['Calculate the attribution effects (6 points)', 'Sector X: fund weight 30%, return 6%; benchmark weight 20%, return 5%. The benchmark’s total return is 8%. Calculate the allocation in both models, the selection and the interaction.', [
        ['Brinson–Hood–Beebower', T`$$(0.3 - 0.2)\cdot 5\% = +0.50\%$$`],
        ['Brinson–Fachler', T`$$0.1\cdot(5\% - 8\%) = -0.30\%$$`],
        ['Selection', T`$$0.2\cdot(6\% - 5\%) = 0.20\%$$`],
        ['Interaction', T`$$0.1\cdot 1\% = 0.10\%$$`],
        ['Interpretation', 'Overweighting a sector weaker than the benchmark was a mistake; the older model hides this.']]],
      ['Separate the return (3 points)', 'Fund −4%, value index −6%, broad market −3%. Calculate the return of style and of active management, and interpret.', [
        ['Style', T`$$-6 - (-3) = -3\%$$`],
        ['Active', T`$$-4 - (-6) = +2\%$$`],
        ['Interpretation', 'Value was out of favour, but the manager was good within it.']]],
      ['Calculate the appraisal ratio (4 points)', 'Fund: return 11%, volatility 18%, beta 1.1. Market 9%, volatility 15%. Risk-free 2%.', [
        ['Alpha', T`$$11 - (2 + 1.1\cdot 7) = 1.3\%$$`],
        ['Non-systematic risk', T`$$\sqrt{0.0324 - 1.21\cdot 0.0225} = \sqrt{0.005175} = 7.2\%$$`],
        ['Ratio', T`$$1.3/7.2 = 0.18$$`]]],
      ['Calculate the Sortino ratio (4 points)', 'Returns: 8%, −2%, 5%, 1%. Minimum acceptable return: 2%.', [
        ['Average', T`$$3\%$$`],
        ['Below the target', T`$$(-4)^2 + (-1)^2 = 17$$`],
        ['Target semideviation', T`$$\sqrt{17/4} = 2.06\%$$`],
        ['Sortino', T`$$(3 - 2)/2.06 = 0.49$$`]]],
      ['Choose and justify (4 points)', 'Fund A: maximum drawdown −12%, capture ratio 1.3. Fund B: −35%, 0.8. Average returns are the same. Which one do you recommend for a pensioner who withdraws money monthly?', [
        ['Choice', 'Fund A.'],
        ['Reason 1', 'It keeps more from rises than from falls.'],
        ['Reason 2', T`After −35% a gain of 54% is needed; with withdrawals from the low level even more.`]]],
    ],
    vignette: '<p><b>Case.</b> Noor Fairbanks evaluates the managers of a foundation. Manager Delta invests in European value shares. This year: Delta 10%, European value index 12%, broad European index 8%. Delta’s report compares itself with the latter.</p><p>Manager Kappa has two sectors. Industry: weight 60% (benchmark 50%), return 7% (benchmark 6%). Consumer: weight 40% (50%), return 9% (10%).</p><p>Bond manager Sigma had a duration of 8 against 6; yields rose. The share of corporate bonds was above the benchmark, and spreads narrowed.</p><p>Manager Omega over nine years: active return 1.5%, tracking risk 5%. The committee would like to compare Omega with the median of similar managers. Its largest drawdown was 40%.</p>',
    mcq: [
      ['Delta’s true active return:', ['−2%', '+2%', '+4%'], 0, '10 − 12: the value index is the valid benchmark.'],
      ['The return attributable to Delta’s style:', ['+4%', '−2%', '+2%'], 0, '12 − 8.'],
      ['The return of Kappa’s benchmark:', ['8.0%', '7.8%', '7.6%'], 0, '0.5·6 + 0.5·10.'],
      ['Kappa’s allocation effect in industry (Brinson–Fachler):', ['−0.20%', '+0.60%', '+0.10%'], 0, '0.1·(6 − 8).'],
      ['Kappa’s total allocation effect:', ['−0.40%', '−0.20%', '0.00%'], 0, '−0.2 + (−0.1)·(10 − 8).'],
      ['Kappa’s selection effect without interaction:', ['0.00%', '0.20%', '1.00%'], 0, '0.5·1 + 0.5·(−1).'],
      ['Sigma’s duration effect was:', ['negative', 'positive', 'zero'], 0, 'Longer duration, rising yields.'],
      ['Sigma’s sector effect was:', ['positive', 'negative', 'cannot be judged at all'], 0, 'More corporate bonds, narrowing spreads.'],
      ['Omega’s information ratio and t-statistic:', ['0.30 and 0.9', '0.30 and 2.7', '3.3 and 9.9'], 0, '0.3·√9.'],
      ['The conclusion about Omega’s skill:', ['not proven statistically', 'proven at 5%', 'proven that there is none'], 0, '0.9 < 1.645.'],
      ['The median of similar managers as a benchmark is not:', ['investable and specified in advance', 'measurable at all', 'widespread'], 0, 'Who the median manager is only becomes known afterwards, so nobody could have invested in them. In addition, failed managers disappear from the group.'],
      ['After Omega’s largest drawdown, the gain needed to reach the peak again was:', ['67%', '40%', '60%'], 0, '1/0.6 − 1.'],
    ],
    sum: {
      formulas: [['allocation', T`$(w_i - W_i)(B_i - B)$`, 'Brinson–Fachler'], ['selection', T`$W_i(R_i - B_i)$`, ''], ['interaction', T`$(w_i - W_i)(R_i - B_i)$`, ''], ['parts of return', T`$P = M + S + A$`, 'S = B − M, A = P − B'], ['appraisal ratio', T`$\alpha/\sigma_\varepsilon$`, ''], ['information ratio', T`$\frac{R - B}{\sigma_{R-B}}$`, T`$t = IR\sqrt T$`], ['Sortino', T`$\frac{\bar r - MAR}{\text{target semideviation}}$`, ''], ['recovery', T`$\frac{1}{1 - d} - 1$`, 'd: drawdown']],
      mistakes: [['Overweight in a rising sector is always a merit.', 'Only if it rose more than the benchmark.'], ['The market index is a good benchmark for everyone.', 'Style and field have to match.'], ['Five good years prove skill.', 'Usually not.'], ['Semideviation is averaged over the bad months only.', 'Divided by all months.']],
      terms: [['macro attribution', 'decisions of the sponsor'], ['micro attribution', 'decisions of the managers'], ['residual', 'unexplained part'], ['normal portfolio', 'typical portfolio of the manager'], ['survivorship bias', 'failed funds are missing from the data'], ['vintage year', 'starting year of a private fund']],
      goals: [['Components, attribution, approaches', '<a href="#pe-attr">Part 1</a>, T1–T2, P1'], ['Factor, bond, macro, risk attribution', '<a href="#pe-other">Part 2</a>'], ['Benchmarks and their quality', '<a href="#pe-ben">Part 3</a>, T3, P2'], ['Ratios, drawdown, skill', '<a href="#pe-app">Part 4</a>, T4–T5, P3–P5']],
      note: 'The same in 2026 and in 2027. Next: <a href="#/cfa3perf/manager">Investment Manager Selection</a>.',
    },
    defs: { R: ['Return of the fund', 'i: in the sector.'], B: ['Return of the benchmark', 'i: in the sector.'], w: ['Weight in the fund', ''], W: ['Weight in the benchmark', ''], P: ['Return of the portfolio', ''], M: ['Return of the broad market', ''], S: ['Return of style', ''], A: ['Active return', ''], a: ['Alpha', ''], e: ['Non-systematic risk', ''], r: ['Return in a period', ''], m: ['Minimum acceptable return', ''], N: ['Number of periods', ''], I: ['Information ratio', ''], T: ['Years', ''], d: ['Drawdown', ''], t: ['t-statistic', ''], v: ['Tracking risk', ''] },
    symbols: [['R', 'R'], ['R_i', 'R'], ['B', 'B'], ['B_i', 'B'], ['w_i', 'w'], ['W_i', 'W'], ['P', 'P'], ['M', 'M'], ['S', 'S'], ['A', 'A'], [T`\alpha`, 'a'], [T`\sigma_\varepsilon`, 'e'], [T`\sigma_{R-B}`, 'v'], ['r_t', 'r'], [T`\bar r`, 'r'], ['MAR', 'm'], ['N', 'N'], ['IR', 'I'], [T`\sqrt T`, 'T'], ['d', 'd'], ['t', 't']],
    terms: [['momentum', 'Shares that have been rising lately.'], ['peer group', 'Managers with a similar style.'], ['sponsor', 'Owner of the money who chooses the managers.'], ['turnover', 'How much of the portfolio is exchanged in a year.'], ['spreads', 'Yields above government bonds.'], ['public market equivalent', 'What would have come from the same cash flows in an index.']],
  });
})();
