/* CAIA Level I · Introduction and Tools · Quantitative Foundations
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), yr = v => n0(v) + ' years', mult = v => n1(v) + '×', mln = v => n0(v) + ' m';
  const npv = (cf, r) => cf.reduce((s, c, t) => s + c / (1 + r) ** t, 0);
  const irr = cf => { let a = -0.95, b = 5, fa = npv(cf, a); if (fa * npv(cf, b) > 0) return NaN; for (let i = 0; i < 100; i++) { const m = (a + b) / 2, fm = npv(cf, m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } return (a + b) / 2; };

  function vizLog(root) {
    const f = frame(root, 'Simple return against log return', 'Two periods. Simple returns have to be multiplied, log returns only added.');
    const a = slider(f.ctr, { label: 'First period', min: -0.6, max: 1, step: 0.05, value: 0.5, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Second period', min: -0.6, max: 1, step: 0.05, value: -0.4, format: h0 }, upd);
    function upd() {
      const X = linspace(-0.6, 1, 100), la = Math.log(1 + a.value), lb = Math.log(1 + b.value), R = (1 + a.value) * (1 + b.value) - 1, g = Math.sqrt(1 + R) - 1;
      draw(f.plot, { height: 210, x: { domain: [-0.6, 1], label: 'Simple return', format: p0 }, y: { domain: [-1, 1.05], label: 'Return', format: p0 }, legend: [{ label: 'log return', color: C1 }, { label: 'simple return', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, x]), color: MUTED, dash: true }, { type: 'line', data: X.map(x => [x, Math.log(1 + x)]), color: C1, width: 3 }, { type: 'points', data: [[a.value, la], [b.value, lb]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Arithmetic mean: <b>${h1((a.value + b.value) / 2)}</b></span><span>Geometric mean: <b>${h1(g)}</b></span><span>Total: <b>${h1(R)}</b></span>`;
      explain(f.calc, [
        ['Simple returns are multiplied:', T`${F(1 + a.value, 2)}\cdot ${F(1 + b.value, 2)} - 1 = ${P(R, 1)}`],
        ['Log returns are added:', T`\ln ${F(1 + a.value, 2)} + \ln ${F(1 + b.value, 2)} = ${F(la, 3)} ${lb < 0 ? '-' : '+'} ${F(Math.abs(lb), 3)} = ${F(la + lb, 3)}`],
        ['Back to a simple return:', T`e^{${F(la + lb, 3)}} - 1 = ${P(R, 1)}`],
        ['Geometric mean:', T`\sqrt{${F(1 + R, 3)}} - 1 = ${P(g, 1)}`],
      ]);
    }
    upd();
  }

  function vizColl(root) {
    const f = frame(root, 'What is the return if we invested nothing?', 'A futures position. Return is calculated on the capital set aside, on which we also earn the riskless rate.');
    const r = slider(f.ctr, { label: 'Change of the futures price', min: -0.2, max: 0.2, step: 0.01, value: 0.04, format: h0 }, upd);
    const l = slider(f.ctr, { label: 'Notional / collateral', min: 1, max: 15, step: 0.5, value: 5, format: mult }, upd);
    const q = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const X = linspace(-0.2, 0.2, 60), g = (x, k) => Math.max(-1, k * x + q.value), R = l.value * r.value + q.value, lg = 1 + l.value * r.value > 0 ? Math.log(1 + l.value * r.value) + Math.log(1 + q.value) : NaN;
      draw(f.plot, { height: 200, x: { domain: [-0.2, 0.2], label: 'Change of the futures price', format: p0 }, y: { domain: [Math.min(-0.3, g(-0.2, l.value)) * 1.05, Math.max(0.3, g(0.2, l.value)) * 1.05], label: 'Return on collateral', format: p0 }, legend: [{ label: 'fully collateralised', color: C4 }, { label: `${n1(l.value)}× leverage`, color: C1 }], series: [{ type: 'line', data: X.map(x => [x, g(x, 1)]), color: C4, width: 2.5 }, { type: 'line', data: X.map(x => [x, g(x, l.value)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, Math.max(-1, R)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Fully collateralised: <b>${h1(r.value + q.value)}</b></span><span>With leverage: <b>${h1(R)}</b></span>${R <= -1 ? '<span><b>More than the collateral is lost</b></span>' : ''}`;
      explain(f.calc, [
        ['Simple return on the collateral:', T`${F(l.value, 1)}\cdot(${P(r.value, 0)}) + ${P(q.value, 1)} = ${P(R, 1)}`],
        isFinite(lg) ? ['In log form:', T`\ln(1 + ${F(l.value, 1)}\cdot(${F(r.value, 2)})) + \ln ${F(1 + q.value, 3)} = ${F(lg, 3)}`] : ['A log return does not exist here: the wealth ratio is not positive.', null],
        ['On notional, without interest, it would be just the change of the price: a number which nobody earned on any capital.', null],
      ]);
    }
    upd();
  }

  function vizIrr(root) {
    const f = frame(root, 'Where does net present value cross zero?', 'Investment 100, inflow after one year, and a third cash flow after two years, which may also be negative (for example clean-up costs).');
    const a = slider(f.ctr, { label: 'After year 1', min: 20, max: 260, step: 5, value: 240, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'After year 2', min: -160, max: 160, step: 5, value: -140, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Cost of capital', min: 0, max: 0.8, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const cf = [-100, a.value, b.value], D = a.value ** 2 + 400 * b.value, x = D >= 0 && b.value ? [1, -1].map(s => (a.value + s * Math.sqrt(D)) / 200 - 1).filter(v => v > -0.999) : b.value === 0 ? [a.value / 100 - 1] : [], u = [...new Set(x.map(v => +v.toFixed(6)))], X = linspace(-0.2, 1, 120), Y = X.map(v => [v, npv(cf, v)]), ys = Y.map(q => q[1]);
      draw(f.plot, { height: 210, x: { domain: [-0.2, 1], label: 'Discount rate', format: p0 }, y: { domain: [Math.min(-10, ...ys) * 1.1, Math.max(10, ...ys) * 1.1], label: 'Net present value', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: u.filter(v => v >= -0.2 && v <= 1).map(v => [v, 0]), color: C2, r: 6 }, { type: 'points', data: [[k.value, npv(cf, k.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>IRR: <b>${u.length ? u.map(v => h1(v)).join(' and ') : 'none'}</b></span><span>NPV at ${p0(k.value)}: <b>${n1(npv(cf, k.value))}</b></span><span>Sign changes: <b>${b.value < 0 ? 2 : 1}</b></span>`;
      explain(f.calc, [
        ['The equation:', T`-100 + \frac{${a.value}}{1 + r} + \frac{${b.value}}{(1 + r)^2} = 0`],
        ['With x = 1 + r it is quadratic:', T`100x^2 - ${a.value}x ${b.value > 0 ? '-' : '+'} ${Math.abs(b.value)} = 0,\quad \text{discriminant: } ${F(D, 0)}`],
        [u.length > 1 ? 'Two solutions: neither is usable. NPV has to decide.' : u.length ? 'One meaningful solution.' : 'No real solution: IRR does not exist, NPV does.', null],
        ['NPV:', T`-100 + \frac{${a.value}}{${F(1 + k.value, 2)}} + \frac{${b.value}}{${F((1 + k.value) ** 2, 3)}} = ${F(npv(cf, k.value), 1)}`],
      ]);
    }
    upd();
  }

  function vizTwr(root) {
    const f = frame(root, 'Money-weighted or time-weighted?', 'Two years. 100 is invested at the start, and more is added or withdrawn after the first year.');
    const a = slider(f.ctr, { label: 'Return in year 1', min: -0.4, max: 0.6, step: 0.01, value: 0.3, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Return in year 2', min: -0.4, max: 0.6, step: 0.01, value: -0.1, format: h0 }, upd);
    const c = slider(f.ctr, { label: 'Added after year 1', min: -50, max: 500, step: 10, value: 200, format: n0 }, upd);
    function upd() {
      const m = 100 * (1 + a.value), M = m + c.value, e = M * (1 + b.value), t = Math.sqrt((1 + a.value) * (1 + b.value)) - 1, i = irr([-100, -c.value, e]);
      f.plot.innerHTML = bars([['Year 1', a.value, MUTED], ['Year 2', b.value, MUTED], ['Time-weighted', t, C4], ['Money-weighted', i, C1]].map(([q, v, col]) => ({ label: q, off: v < 0 ? Math.max(0, 50 + v * 80) : 50, w: Math.min(50, Math.abs(v) * 80), color: col, text: h1(v) })));
      f.out.innerHTML = `<span>Final wealth: <b>${n0(e)}</b></span><span>${Math.abs(i - t) < 0.0005 ? 'No difference: timing did not matter' : i < t ? 'The cash flow came at a <b>bad time</b>' : 'The cash flow came at a <b>good time</b>'}</span>`;
      explain(f.calc, [
        ['Time-weighted: independent of cash flows', T`\sqrt{${F(1 + a.value, 2)}\cdot ${F(1 + b.value, 2)}} - 1 = ${P(t, 1)}`],
        ['Money-weighted: the IRR of the cash flows', T`-100 ${c.value < 0 ? '+' : '-'} \frac{${Math.abs(c.value)}}{1 + r} + \frac{${F(e, 1)}}{(1 + r)^2} = 0 \;\Rightarrow\; r = ${P(i, 1)}`],
        ['If the investor decides on the cash flows, the manager should be judged by the time-weighted figure. If the manager decides on them (private equity), by the money-weighted one.', null],
      ]);
    }
    upd();
  }

  function vizMirr(root) {
    const f = frame(root, 'Modified IRR and multiples', 'Contributions: 60 now, 40 after a year. Distributions: 90 after year 2, 40 after year 4; residual value 30 at year 6.');
    const e = slider(f.ctr, { label: 'First distribution', min: 0, max: 200, step: 10, value: 90, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Reinvestment rate', min: 0, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Financing rate', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const pv = 60 + 40 / (1 + c.value), fv = e.value * (1 + q.value) ** 4 + 40 * (1 + q.value) ** 2 + 30, m = (fv / pv) ** (1 / 6) - 1, i = irr([-60, -40, e.value, 0, 40, 0, 30]), dpi = (e.value + 40) / 100;
      f.plot.innerHTML = table(['Measure', 'Value', 'What does it say?'], [['DPI', mult(dpi).replace('×', '') === '' ? '' : n2(dpi), 'already paid out / paid in'], ['RVPI', n2(0.3), 'still inside / paid in'], ['TVPI', n2(dpi + 0.3), 'the two together'], ['IRR', h1(i), 'assumes reinvestment at IRR'], ['Modified IRR', h1(m), `assumes reinvestment at ${p0(q.value)}`]]);
      f.out.innerHTML = `<span>Difference between IRR and modified IRR: <b>${p1(Math.abs(i - m))}</b></span>`;
      explain(f.calc, [
        ['Present value of contributions:', T`60 + \frac{40}{${F(1 + c.value, 2)}} = ${F(pv, 1)}`],
        ['Distributions compounded to year 6:', T`${e.value}\cdot ${F(1 + q.value, 2)}^4 + 40\cdot ${F(1 + q.value, 2)}^2 + 30 = ${F(fv, 1)}`],
        ['Modified IRR:', T`\left(\frac{${F(fv, 1)}}{${F(pv, 1)}}\right)^{1/6} - 1 = ${P(m, 1)}`],
        ['Multiples ignore time; IRR ignores size. That is why both are reported.', null],
      ]);
    }
    upd();
  }

  function vizJ(root) {
    const f = frame(root, 'The J-curve', 'A fund calls 20 a year for five years, with a yearly fee on commitments of 100. Growth becomes visible only later; distributions from year 5.');
    const m = slider(f.ctr, { label: 'Management fee', min: 0, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Growth of investments', min: 0, max: 0.3, step: 0.01, value: 0.17, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Recognised with a delay of', min: 0, max: 4, step: 1, value: 2, format: yr }, upd);
    function upd() {
      const cf = [], vals = []; let tr = 0, Y = [];
      let A = [];
      for (let t = 0; t <= 10; t++) {
        A = A.map(([v, a]) => [v * (1 + g.value), a + 1]);
        let c = 0; if (t < 5) { c = -20; A.push([20 - 100 * m.value, 0]); } else c = 0;
        let dis = 0; if (t >= 5) { const s = t === 10 ? 1 : 1 / (11 - t); A = A.map(([v, a]) => { dis += v * s; return [v * (1 - s), a]; }); if (t < 10) dis -= 0; }
        cf.push(c + dis);
        const nav = A.reduce((s, [v, a]) => s + v / (1 + g.value) ** Math.min(a, a >= 5 ? 0 : d.value), 0);
        if (t > 0) { const x = cf.slice(); x[t] += nav; Y.push([t, irr(x)]); }
      }
      Y = Y.filter(q => isFinite(q[1])); const lo = Math.min(...Y.map(q => q[1])), last = Y[Y.length - 1][1];
      draw(f.plot, { height: 210, x: { domain: [0, 10], label: 'Years since inception', format: n0 }, y: { domain: [Math.min(-0.05, lo * 1.1), Math.max(0.05, ...Y.map(q => q[1])) * 1.15], label: 'IRR since inception', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: Y, color: C4, r: 4 }] });
      f.out.innerHTML = `<span>Lowest interim IRR: <b>${h1(lo)}</b></span><span>Final IRR: <b>${h1(last)}</b></span>`;
      explain(f.calc, [
        ['Of each call of 20, the fee takes:', T`100\cdot ${P(m.value, 2)} = ${F(100 * m.value, 2)}`],
        ['Invested therefore:', T`20 - ${F(100 * m.value, 2)} = ${F(20 - 100 * m.value, 2)}`],
        ['Early on, costs are booked at once and gains only later. This is caution of accounting, not a loss of value: with a delay of 0 and no fee the curve is flat from the first year.', null],
      ]);
    }
    upd();
  }

  function vizPme(root) {
    const f = frame(root, 'Public market equivalent', 'Fund: 100 paid in now, 60 after one year, 70 received after three years. The same amounts at the same times in a share index.');
    const g = slider(f.ctr, { label: 'Yearly return of the index', min: -0.05, max: 0.2, step: 0.01, value: 0.09, format: h0 }, upd);
    const v = slider(f.ctr, { label: 'Value of the fund in year 5', min: 40, max: 320, step: 5, value: 190, format: n0 }, upd);
    function upd() {
      const G = 1 + g.value, st = [0, 1, 2, 3, 4, 5], ix = []; let a = 0; st.forEach(t => { a *= t ? G : 0; if (t === 0) a = 100; if (t === 1) a += 60; if (t === 3) a -= 70; ix.push([t, a]); });
      const i = irr([-100, -60, 0, 70, 0, v.value]);
      draw(f.plot, { height: 200, x: { domain: [0, 5], label: 'Years', format: n0 }, y: { domain: [0, Math.max(v.value, ...ix.map(q => q[1])) * 1.1], label: 'Value of the index account', format: n0 }, legend: [{ label: 'same money in the index', color: C4 }, { label: 'value of the fund', color: C3 }], series: [{ type: 'line', data: ix, color: C4, width: 3 }, { type: 'points', data: [[5, v.value]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Fund IRR <b>${h1(i)}</b>, index <b>${h1(g.value)}</b></span><span>Difference: <b>${h1(i - g.value)}</b> a year, <b>${n0(v.value - a)}</b> at the end</span>`;
      explain(f.calc, [
        ['Value of the index account in year 5:', T`100\cdot ${F(G, 2)}^5 + 60\cdot ${F(G, 2)}^4 - 70\cdot ${F(G, 2)}^2 = ${F(a, 1)}`],
        ['IRR of the fund, from its own cash flows:', T`${P(i, 1)}`],
        ['Added value:', T`${P(i, 1)} - (${P(g.value, 1)}) = ${P(i - g.value, 1)}`],
        ['Good IRR in a good market is not yet skill. The comparison removes the market.', null],
      ]);
    }
    upd();
  }

  const split = (X, H, c, u) => { if (X <= H) return [0, 0]; const z = u > c ? c * H / (u - c) : Infinity, k = Math.min(X - H, z); return [k * u + Math.max(0, X - H - z) * c, z]; };
  function vizWf(root) {
    const f = frame(root, 'Distribution waterfall', 'Capital 100 million, one year. Who receives how much of the profit?');
    const x = slider(f.ctr, { label: 'Profit', min: 0, max: 60, step: 1, value: 18, format: mln }, upd);
    const h = slider(f.ctr, { label: 'Hurdle rate', min: 0, max: 0.15, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Carried interest', min: 0.05, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const u = slider(f.ctr, { label: 'Catch-up', min: 0.35, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const H = 100 * h.value, soft = X => split(X, H, c.value, u.value)[0], hard = X => c.value * Math.max(0, X - H), z = c.value * H / (u.value - c.value), X = linspace(0, 60, 240), g = soft(x.value);
      draw(f.plot, { height: 210, x: { domain: [0, 60], label: 'Profit (million)', format: n0 }, y: { domain: [0, 60 * c.value * 1.05], label: 'Share of the manager', format: n0 }, legend: [{ label: 'soft hurdle, with catch-up', color: C1 }, { label: 'hard hurdle', color: C4 }, { label: 'no hurdle', color: MUTED }], series: [{ type: 'line', data: X.map(q => [q, c.value * q]), color: MUTED, dash: true }, { type: 'line', data: X.map(q => [q, hard(q)]), color: C4, width: 2.5 }, { type: 'line', data: X.map(q => [q, soft(q)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, g]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Manager: <b>${n2(g)} m</b> (with hard hurdle ${n2(hard(x.value))})</span><span>Investors: <b>${n2(x.value - g)} m</b></span><span>${x.value <= H ? 'Below the hurdle' : x.value < H + z ? '<b>In the catch-up zone</b>' : 'Fully caught up'}</span>`;
      explain(f.calc, [
        ['First to investors:', T`100\cdot ${P(h.value, 0)} = ${F(H, 1)}`],
        ['Length of the catch-up zone:', T`z = \frac{${F(c.value, 2)}\cdot ${F(H, 1)}}{${F(u.value, 2)} - ${F(c.value, 2)}} = ${F(z, 2)}`],
        x.value <= H ? ['Profit does not exceed the hurdle: the manager gets nothing.', null] : x.value < H + z ? ['Within the zone:', T`${F(u.value, 2)}\cdot(${x.value} - ${F(H, 1)}) = ${F(g, 2)}`] : ['Beyond the zone it is as if there had been no hurdle:', T`${F(c.value, 2)}\cdot ${x.value} = ${F(g, 2)}`],
        ['Hard hurdle:', T`${F(c.value, 2)}\cdot\max(0,\; ${x.value} - ${F(H, 1)}) = ${F(hard(x.value), 2)}`],
      ]);
    }
    upd();
  }

  function vizClaw(root) {
    const f = frame(root, 'Whole fund or deal by deal?', 'Two investments of 50 million; the first is closed in year 3, the second in year 6. Carried interest 20%, no hurdle.');
    const a = slider(f.ctr, { label: 'Result of the first', min: -50, max: 100, step: 5, value: 40, format: sp(n0) }, upd);
    const b = slider(f.ctr, { label: 'Result of the second', min: -50, max: 100, step: 5, value: -25, format: sp(n0) }, upd);
    const w = slider(f.ctr, { label: 'Part recoverable in a clawback', min: 0, max: 1, step: 0.1, value: 0.7, format: p0 }, upd);
    function upd() {
      const c = x => 0.2 * Math.max(0, x), due = c(a.value + b.value), early = c(a.value), noc = Math.max(early, due), over = Math.max(0, early - due), cl = due > early ? due : early - over * w.value, dd = c(a.value) + c(b.value), tot = a.value + b.value, sh = v => tot > 0 ? p0(v / tot) : v > 0 ? 'profit is not positive' : 'none';
      f.plot.innerHTML = table(['Method', 'Carry paid', 'Share of total profit'], [['Whole fund, at the end', n1(due), sh(due)], ['Early payment, no clawback', n1(noc), sh(noc)], ['Early payment, with clawback', n1(cl), sh(cl)], ['Deal by deal', n1(dd), sh(dd)]], [0]);
      f.out.innerHTML = `<span>Total profit: <b>${n0(tot)} m</b></span><span>Overpaid deal by deal: <b>${n1(dd - due)} m</b></span>`;
      explain(f.calc, [
        ['On the whole fund:', T`0.2\cdot\max(0,\; ${a.value} + (${b.value})) = ${F(due, 1)}`],
        ['Deal by deal losses do not count:', T`0.2\cdot ${Math.max(0, a.value)} + 0.2\cdot ${Math.max(0, b.value)} = ${F(dd, 1)}`],
        ['To be returned under a clawback:', T`${F(early, 1)} - ${F(due, 1)} = ${F(early - due, 1)}${over ? T`,\ \text{really recovered: } ${F(over * w.value, 1)}` : T`\ \Rightarrow\ \text{nothing}`}`],
        ['A clawback is worth only as much as the ability to pay of those who promised it. Hence escrow accounts and personal guarantees.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1in/quant', level: 'C1',
    kicker: 'CAIA Level I · Introduction and Tools',
    title: 'Quantitative Foundations',
    lead: 'What is the return of something that costs nothing at the start, or has no price for ten years? We go from log returns through the internal rate of return and its traps to the division of profit between manager and investors.',
    tex: T`\sum_{t=0}^{T}\frac{CF_t}{(1 + \htmlClass{c-beta}{IRR})^t} = 0`,
    legend: [['c-beta', 'the rate at which net present value is zero']],
    story: [
      ['qf-ret', '<path d="M8 56 C40 50 80 36 112 8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 56 C40 34 80 26 112 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Returns', 'Log, notional, collateralised'],
      ['qf-irr', '<path d="M8 36 H112" stroke="currentColor" stroke-width="3"/><path d="M10 10 C36 12 62 40 112 54" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="58" cy="36" r="7" fill="var(--hero-accent)"/>', 'Internal rate of return', 'And when it misleads'],
      ['qf-meas', '<path d="M8 26 C20 26 24 54 38 54 C58 54 72 14 112 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 26 H112" stroke="currentColor" stroke-width="3"/>', 'Other measures', 'MIRR, multiples, PME, J-curve'],
      ['qf-wf', '<rect x="12" y="8" width="30" height="14" fill="currentColor"/><rect x="32" y="26" width="40" height="14" fill="currentColor"/><rect x="58" y="44" width="50" height="14" fill="var(--hero-accent)"/>', 'Waterfall', 'Hurdle, catch-up, clawback'],
    ],
    secs: [
      ['qf-theory', 'Theory', 'Theory: what is a return divided by?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Log return</b><p>Return with continuous compounding.</p></div>
<div><b>Notional principal</b><p>Value of the asset to which a derivative refers.</p></div>
<div><b>Collateral</b><p>Capital set aside behind the position.</p></div>
<div><b>IRR</b><p>Discount rate at which net present value is zero.</p></div>
<div><b>Capital call</b><p>The manager asks for part of the promised capital.</p></div>
<div><b>Distribution</b><p>Money returned to investors.</p></div>
<div><b>Carried interest</b><p>The manager’s share of profit.</p></div>
<div><b>Hurdle rate</b><p>Return due to investors before the manager shares.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The idea of a rate of return equal to the discount rate became well known in the 1930s, when <b>Irving Fisher</b> (“rate of return over cost”) and <b>John Maynard Keynes</b> (“marginal efficiency of capital”) both used it. Its weaknesses were described in 1955 by <b>James Lorie</b> and <b>Leonard Savage</b>, among others with the example of an oil pump that has two internal rates of return. The word “carry” goes back to seafaring: captains received a share of the value of goods they carried. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>With a listed share return is simple: price tomorrow over price today. With alternatives one of the two is often missing. Then we must decide <b>on what capital, over what time, and with what reinvestment</b> we calculate. The number obtained is only as good as these three choices.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Cash flows received can be reinvested at the IRR.</b> With an IRR of 60% this is absurd.</p>
<p><b>2. The last value is right.</b> The IRR of a running fund contains an appraisal.</p>
<p><b>3. Cash flows change sign once.</b> Otherwise there may be several IRRs, or none.</p>
<p><b>4. The profit split is final.</b> Without a clawback early gains and late losses distort it.</p>
</div>`],
      ['qf-ret', 'Returns', 'Compounding, and returns without a starting value', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Log return</span>$$R^{m=\infty} = \ln(1 + R)$$</div><div class="fcard"><span class="flabel">Aggregation</span>$$\small \ln(1 + R_{0,T}) = \sum_{t} R_t^{m=\infty}$$</div><div class="fcard"><span class="flabel">Geometric mean</span>$$\small (1 + R_{0,T})^{1/T} - 1$$</div></div>
<viz log>
<p>For small returns the two hardly differ; for large ones a lot. Log returns are symmetrical: +0.405 and −0.405 cancel out, while +50% and −50% leave 75% of the money.</p>
<h3>The return of a derivative</h3>
<p>A forward contract is worth zero at the start, and zero cannot be a divisor. Three solutions: divide by the <b>notional principal</b>; assume <b>full collateral</b>; or calculate on the <b>collateral really posted</b>.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Fully collateralised, log</span>$$\small \ln(1 + R) + \ln(1 + R_f)$$</div><div class="fcard"><span class="flabel">Partly, log ($l$: leverage)</span>$$\small \ln(1 + lR) + \ln(1 + R_f)$$</div></div>
<viz coll>`],
      ['qf-irr', 'IRR', 'Internal rate of return and its problems', T`
<deal pe>
<p><b>By time interval:</b> <i>lifetime</i> IRR contains every cash flow until termination; <i>since-inception</i> (interim) IRR treats the present net asset value as the last cash flow; <i>point-to-point</i> measures a selected period, with an initial and a final appraisal.</p>
<viz irr>
<table class="t"><tr><th>Problem</th><th>What happens?</th><th>Solution</th></tr>
<tr><td>Borrowing pattern</td><td>inflow first, outflow later: a high IRR is an expensive loan</td><td>look at the signs</td></tr>
<tr><td>Several sign changes</td><td>at most as many IRRs as sign changes</td><td>NPV, modified IRR</td></tr>
<tr><td>Different scale</td><td>100% on 10 euros is less than 20% on 10,000</td><td>NPV</td></tr>
<tr><td>Aggregation</td><td>the IRR of a portfolio is not the average of IRRs</td><td>combine cash flows</td></tr>
<tr><td>Reinvestment</td><td>ranking is right only if we can reinvest at the IRR</td><td>modified IRR</td></tr></table>
<h3>Money-weighted and time-weighted</h3>
<viz twr>`],
      ['qf-meas', 'Other measures', 'Modified IRR, multiples, PME, J-curve', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Modified IRR</span>$$\small \left(\frac{FV(\text{distributions})}{PV(\text{contributions})}\right)^{1/T} - 1$$</div><div class="fcard"><span class="flabel">Multiples</span>$$\small TVPI = DPI + RVPI$$</div></div>
<viz mirr>
<table class="t"><tr><th>Multiple</th><th>Numerator</th><th>Denominator</th></tr>
<tr><td>DPI (distributed to paid-in)</td><td>distributions so far</td><td rowspan="3">capital paid in so far</td></tr>
<tr><td>RVPI (residual value to paid-in)</td><td>net asset value of what is still held</td></tr>
<tr><td>TVPI (total value to paid-in)</td><td>both together</td></tr></table>
<p>DPI is a fact, RVPI an opinion. In an old fund, a high RVPI beside a low DPI is a reason for asking questions.</p>
<viz pme>
<viz j>
<p>Three causes of the <b>J-curve</b>: early expenses, early recognition of losses (weak companies fail quickly), and delayed recognition of gains. It does not mean that value has really been lost, only that caution precedes success.</p>`],
      ['qf-wf', 'Waterfall', 'Distribution of profit: the waterfall', T`
<deal wfd>
<viz wf>
<table class="t"><tr><th>Concept</th><th>Meaning</th></tr>
<tr><td>Hard hurdle</td><td>the manager shares only in profit above the hurdle</td></tr>
<tr><td>Soft hurdle</td><td>once the hurdle is reached, in the entire profit</td></tr>
<tr><td>Catch-up</td><td>temporarily the manager receives the larger part, until the agreed share is reached</td></tr>
<tr><td>Clawback</td><td>return of overpaid carry</td></tr>
<tr><td>Vesting</td><td>gradual acquisition of the right to carry</td></tr>
<tr><td>Management fee</td><td>on size, independently of profit</td></tr>
<tr><td>Fee offset</td><td>fees received from portfolio companies reduce the management fee</td></tr></table>
<viz claw>
<p><b>Is the profit given net or gross?</b> If investors received a profit of 36 net and the carry is 20%, total profit was 36/0.8 = 45, and the manager received 9, not 7.2. The manager usually puts in at least 1% of the fund as well: this is a loss they would feel, unlike carried interest, which is only a right to gains (an option, see <a href="#/caia1hf/industry">Structure of the Hedge Fund Industry</a>).</p>
<p>The CFA view of fees: <a href="#/cfa1alt/performance">Alternative Investment Performance and Returns</a>.</p>`],
      ['qf-prac', 'In practice', 'How is it done in practice? Comparing two funds', T`
<ol class="steps">
<li><b>Request</b><span class="who">investment committee</span><p>Fund Alder shows an IRR of 31%, Fund Birch one of 18%. Which manager should receive money again?</p></li>
<li><b>Cash flows</b><span class="who">analyst</span><p>Every call and distribution with its date, not only the summary.</p></li>
<li><b>Multiples</b><p>Alder: TVPI 1.4; Birch: 2.1. Alder returned a small deal very quickly.</p></li>
<li><b>Fact or appraisal?</b><p>Alder: DPI 0.6, that is, more than half of the value is still an estimate.</p></li>
<li><b>Modified IRR</b><p>With 8% reinvestment: Alder 9%, Birch 13%.</p></li>
<li><b>Market</b><p>Same money in the share index: Alder is ahead by only 4% of paid-in capital, Birch by 45%.</p></li>
<li><b>Contract</b><span class="who">lawyer</span><p>Alder: deal by deal, without a guarantee behind the clawback.</p></li>
<li><b>Decision</b><p>Birch, despite its lower IRR.</p></li>
</ol>`],
    ],
    deals: {
      pe: { type: 'cf', n: 5, ticks: ['0', '1', '2', '3', '4', '5'], rowH: 74, left: 150, right: 60, aria: 'Cash flows of a fund', rows: [{ name: 'Investor', sub: 'Example: IRR 17.9%', flows: [{ t: 0, v: -50, text: '−50', color: 'c2' }, { t: 1, v: -50, text: '−50', color: 'c2' }, { t: 3, v: 60, text: '+60', color: 'c3' }, { t: 4, v: 40, text: '+40', color: 'c3' }, { t: 5, v: 80, text: '+80', color: 'c3' }] }], caption: 'Capital calls first, distributions later: the usual pattern, with a single sign change.' },
      wfd: { w: 740, h: 250, aria: 'Four levels of the waterfall', nodes: { A: { x: 90, y: 60, label: '1. Capital', sub: '100% investors', kind: 'me', w: 130 }, B: { x: 285, y: 95, label: '2. Hurdle', sub: '100% investors', kind: 'me', w: 130 }, C: { x: 470, y: 135, label: '3. Catch-up', sub: 'mostly manager', kind: 'bank', w: 130 }, D: { x: 655, y: 180, label: '4. Split', sub: '80% / 20%', kind: 'mkt', w: 120 } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'B', to: 'C', color: 'c1' }, { from: 'C', to: 'D', color: 'c1' }], caption: 'Money flows to the next level only when the previous one is full.' },
    },
    viz: { log: vizLog, coll: vizColl, irr: vizIrr, twr: vizTwr, mirr: vizMirr, j: vizJ, pme: vizPme, wf: vizWf, claw: vizClaw },
    qa: [
      ['Why are log returns convenient, and when may they not be used in place of simple returns?', 'They can be added over time, so the average of log returns corresponds to the geometric mean, and they fit models with continuous time. For small returns the two are almost equal. For large ones they differ, and across assets of a portfolio log returns cannot be weighted: there simple returns are needed.', ['additive over time', 'geometric mean', 'not across assets']],
      ['How can the return of a futures position with zero starting value be calculated?', 'By dividing the gain by the notional principal, which has no economic meaning as a return on capital; by assuming full collateral, when interest on the collateral is added; or on the partial collateral really posted, when price changes are multiplied by leverage. The assumption must be stated.', ['notional', 'fully collateralised', 'leverage']],
      ['Name four problems of the internal rate of return.', 'With several sign changes there may be more than one IRR, or none. It is insensitive to scale: a small, quick deal may have a high IRR and little profit. The IRR of a portfolio cannot be obtained from the IRRs of its parts. Ranking assumes reinvestment at the IRR. For a borrowing pattern a high IRR is actually bad.', ['multiple or none', 'scale', 'aggregation', 'reinvestment']],
      ['What causes the J-curve, and is it a sign of poor management?', 'Early expenses are booked immediately, weak investments are written down early, while gains are recognised cautiously, often only at a sale. So interim IRR is negative at first and rises later. It is a regular consequence of accounting conservatism and illiquidity, and not in itself a sign of poor management.', ['expenses at once', 'early losses, late gains', 'not poor management']],
      ['Compare hard and soft hurdles and the role of catch-up.', 'With a hard hurdle the manager shares only in profit above the hurdle, permanently. With a soft one, once it is passed, the manager receives the larger share of further profit (catch-up) until their share of the entire profit reaches the agreed rate; after that, as if there had been no hurdle. The latter weakens protection, and gives an incentive for more risk near the hurdle.', ['only above the hurdle', 'entire profit', 'incentive near the hurdle']],
    ],
    probs: [
      ['Aggregation', 'Returns of three months: +8%, −12%, +6%. Total return and monthly geometric mean, also from log returns?', [
        ['Multiplication', T`$$1.08\cdot 0.88\cdot 1.06 - 1 = 0.74\%$$`],
        ['Logarithms', T`$$0.0770 - 0.1278 + 0.0583 = 0.0074$$`],
        ['Mean', T`$$1.0074^{1/3} - 1 = 0.25\%$$`]]],
      ['Collateralised futures', 'A futures price falls by 3%, collateral is 20% of the notional principal, the riskless rate in the period is 1%. Return on the collateral, simple and log?', [
        ['Leverage', T`$$l = 1/0.20 = 5$$`],
        ['Simple', T`$$5\cdot(-3\%) + 1\% = -14\%$$`],
        ['Log', T`$$\ln(1 - 0.15) + \ln(1.01) = -0.1525$$`]]],
      ['Modified IRR', 'Contribution of 80 now, distributions of 30 after 2 years and 110 after 5 years. Reinvestment rate 7%. Modified IRR and TVPI?', [
        ['Future value', T`$$30\cdot 1.07^3 + 110 = 146.8$$`],
        ['Modified IRR', T`$$\left(\frac{146.8}{80}\right)^{1/5} - 1 = 12.9\%$$`],
        ['Multiple', T`$$TVPI = \frac{30 + 110}{80} = 1.75$$`]]],
      ['Waterfall', 'A fund of 40 million makes a profit of 7 million in a year. Hurdle 10%, carry 20%, catch-up 60%. Manager’s share with hard and with soft hurdle?', [
        ['Hard', T`$$0.2\cdot(7 - 4) = 0.6$$`],
        ['Catch-up zone', T`$$z = \frac{0.2\cdot 4}{0.6 - 0.2} = 2$$`],
        ['Soft', T`$$0.6\cdot 2 + 0.2\cdot(7 - 4 - 2) = 1.4 = 0.2\cdot 7$$`]]],
      ['Clawback', 'A fund earns 24 million on its first deal, and pays 20% carry on it. The second loses 15 million. How much has to be returned? How much would the manager keep deal by deal?', [
        ['Paid', T`$$0.2\cdot 24 = 4.8$$`],
        ['Due on the whole', T`$$0.2\cdot(24 - 15) = 1.8$$`],
        ['Result', T`$$4.8 - 1.8 = 3.0\ \text{to be returned; deal by deal } 4.8 \text{ is kept}$$`]]],
    ],
    mcq: [
      ['A log return of 0.25 corresponds to a simple return of:', ['28.4%', '25.0%', '22.3%', '12.5%'], 0, 'e^0.25 − 1.'],
      ['Notional 500, collateral 50, futures price +2%, riskless 1%. Return on collateral:', ['21%', '20%', '3%', '2%'], 0, '10 · 2% + 1%.'],
      ['Cash flows −, +, − : how many IRRs may exist at most?', ['two', 'one', 'three', 'none in any case'], 0, 'As many as sign changes.'],
      ['Cash inflow now, outflows later. A high IRR here means:', ['expensive borrowing', 'an excellent investment', 'a calculation error', 'low risk'], 0, 'Whoever first receives and later pays has taken out a loan. The IRR is its cost.'],
      ['When is the money-weighted return the fairer measure of the manager?', ['when the manager decides on cash flows', 'when the investor decides on them', 'when there are no cash flows', 'never'], 0, 'As in private equity.'],
      ['DPI 0.9, RVPI 0.7. TVPI:', ['1.6', '0.63', '0.2', '1.29'], 0, 'Sum of the two.'],
      ['Which one relies on an appraisal?', ['RVPI', 'DPI', 'capital paid in', 'distributions'], 0, 'RVPI contains the residual value, which the manager estimates. Distributions and capital paid in are actual cash flows.'],
      ['Which does NOT cause the J-curve?', ['clawback', 'early expenses', 'early write-downs', 'delayed recognition of gains'], 0, 'Clawback corrects carry at the end. The J arises at the beginning, from costs and late recognition of gains.'],
      ['Fund IRR 14%, index with the same cash flows 11%. By the PME method:', ['the fund beat the market by 3% a year', 'the fund was worse by 3%', 'the two cannot be compared', 'only the multiple counts'], 0, 'The index is invested with the same dates and amounts, so the difference of 14% − 11% shows the advantage.'],
      ['Investors received a net profit of 48 million, carry 20%, no hurdle. Carried interest:', ['12 million', '9.6 million', '8 million', '60 million'], 0, '48/0.8 · 0.2.'],
      ['Capital 100, profit 12, hard hurdle 8%, carry 20%. The manager gets:', ['0.8', '2.4', '1.6', '4.0'], 0, '0.2 · (12 − 8).'],
      ['Deal-by-deal carry is mainly dangerous for:', ['the investors', 'the manager', 'the auditor', 'the state'], 0, 'Losses are not offset against gains.'],
    ],
    sum: {
      formulas: [['log return', T`$\ln(1 + R)$`, 'additive over time'], ['collateralised position', T`$lR + R_f$`, 'l: notional / collateral'], ['IRR', T`$\sum CF_t/(1 + IRR)^t = 0$`, ''], ['modified IRR', T`$(FV/PV)^{1/T} - 1$`, ''], ['catch-up zone', T`$z = \frac{cH}{u - c}$`, 'c: carry, u: catch-up, H: hurdle amount']],
      mistakes: [['Higher IRR = more profit.', 'Size and duration count as well.'], ['Average of IRRs = IRR of the portfolio.', 'Cash flows must be combined.'], ['Carry = 20% of the investors’ net profit.', 'Of the total profit: net · 0.2/0.8.'], ['Clawback = certainty.', 'Only if there is money behind it.']],
      terms: [['since-inception IRR', 'from start to today, with present net asset value'], ['point-to-point IRR', 'for a selected period'], ['PME', 'public market equivalent'], ['escrow', 'money held by a third party as security'], ['vesting', 'gradual acquisition of a right'], ['wealth ratio', 'final value / starting value']],
      goals: [['Compounding and collateralised returns', '<a href="#qf-ret">Part 1</a>, T1–T2, P1–P2'], ['IRR and its problems', '<a href="#qf-irr">Part 2</a>, T3'], ['Modified IRR, multiples, PME, J-curve', '<a href="#qf-meas">Part 3</a>, T4, P3'], ['Distribution of cash flows', '<a href="#qf-wf">Part 4</a>, T5, P4–P5']],
      note: 'Belongs to the introductory topic of CAIA Level I, in 2026 and 2027 alike. Previous: <a href="#/caia1in/environment">The Environment of Alternative Investments</a>. Next: <a href="#/caia1in/stats">Statistical Foundations</a>.',
    },
    defs: { R: ['Return', 'Simple, for the period.'], Rl: ['Log return', 'With continuous compounding.'], RT: ['Return over the whole period', ''], l: ['Leverage', 'Notional principal / collateral.'], Rf: ['Riskless return', 'For the period.'], IRR: ['Internal rate of return', ''], CF: ['Cash flow at time t', 'Negative: paid in; positive: received.'], T: ['Last period', ''], H: ['Hurdle amount', 'Capital · hurdle rate.'], c: ['Carried interest rate', ''], u: ['Catch-up rate', ''], z: ['Catch-up zone', 'Profit above the hurdle until the manager has caught up.'], FV: ['Future value of distributions', ''], PV: ['Present value of contributions', ''], M: ['Multiple of capital paid in', 'DPI: distributed, RVPI: residual, TVPI: total.'] },
    symbols: [['R', 'R'], ['R^{m=\\infty}', 'Rl'], ['R_t^{m=\\infty}', 'Rl'], ['R_{0,T}', 'RT'], ['l', 'l'], ['R_f', 'Rf'], ['CF_t', 'CF'], ['T', 'T'], ['H', 'H'], ['c', 'c'], ['u', 'u'], ['z', 'z'], ['FV', 'FV'], ['PV', 'PV']],
    terms: [['net asset value', 'Value of assets minus debts.'], ['Net present value', 'NPV', 'Discounted cash flows added up.'], ['conservatism', 'Losses are booked early, gains only when they are certain.'], ['write-downs', 'Reductions of the book value of an asset.'], ['portfolio companies', 'Companies owned by the fund.']],
  });
})();
